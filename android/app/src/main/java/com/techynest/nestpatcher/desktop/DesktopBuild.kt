// Desktop builds from the official Windows TiTS zip, with the in-game mod list (mod loader) and
// the mods inside:
//   * windows(): the same zip with the loader installed (what make-desktop-zip.sh makes in Termux);
//   * mac(): a Mac app zip, ad-hoc signed (players press "Open Anyway" the first time);
//   * appimage(): a Linux AppImage.
// The game's files are the same on every system; the Mac and Linux builds wrap them in the matching
// Electron, downloaded from github.com/electron/electron and checked against Electron's
// SHASUMS256.txt. A port of the export in src/export.js and loader/install.js, as plain JVM code so it
// is tested on a PC too (android/desktop-test).
package com.techynest.nestpatcher.desktop

import java.io.File
import java.io.IOException
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/** A build that can't go on; the message says why, for the player's log. */
class Stop(message: String) : Exception(message)

/** Thrown by stop() when the build is cancelled. */
class Cancelled : Exception("Cancelled")

class DesktopBuild(
    /** The Windows game: its zip, or the unzipped folder (GameFolder). */
    private val game: EntrySource,
    /** The game zip's or folder's name, e.g. TiTS-0.9.169-win.zip. */
    private val gameZipName: String,
    /** The files at the top of the mods folder (name -> bytes); only .mod, .js and enabled.txt are used. */
    mods: List<Pair<String, Src>>,
    /** loader.js, engine.js, ui.js, build-worker.js (loader/ in the repository). */
    private val loaderFiles: Map<String, ByteArray>,
    /** Where Electron and AppImage runtime downloads are kept between builds. */
    private val downloads: File,
    /** An empty folder for temporary files. */
    private val work: File,
    private val toolVersion: String,
    private val say: (String) -> Unit,
    /** Throws to cancel. */
    private val stop: () -> Unit = {},
) {
    companion object {
        const val DEFAULT_ELECTRON = "28.3.3"
        const val NAME = "TiTS"
        const val TITLE = "Trials in Tainted Space"
        const val BUNDLE_ID = "com.techynest.nestpatched.tits"
        const val LOADER_MAIN = "tn-loader/loader.js"
        const val CREDIT = "Based on KittyPatcher by LibraKitty (the original Windows patcher)."
        val LOADER_FILES = listOf("loader.js", "engine.js", "ui.js", "build-worker.js")
        val RUNTIME_FILES = listOf("v8_context_snapshot.bin", "snapshot_blob.bin", "icudtl.dat", "resources.pak")
        val BACKUP_NAMES = setOf("app.asar.nest-original", "app.asar.unpacked.nest-original", "app.asar.kitty-original")
        val SKIP_RESOURCES = BACKUP_NAMES + setOf("default_app.asar", "elevate.exe", "electron.icns", "app.asar", "app.asar.unpacked", "nestmods")
        val MAIN_RE = Regex("(\"main\"\\s*:\\s*)\"((?:[^\"\\\\]|\\\\.)*)\"")
        fun electronUrl(ver: String, file: String) = "https://github.com/electron/electron/releases/download/v$ver/$file"
        fun runtimeUrl(arch: String) = "https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-$arch"
        val FALLBACK_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
<rect width="256" height="256" rx="48" fill="#17121f"/>
<circle cx="128" cy="128" r="92" fill="none" stroke="#c48cff" stroke-width="10"/>
<text x="128" y="150" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" font-weight="700"
 text-anchor="middle" fill="#efe6ff">TiTS</text></svg>
"""

        fun jsonString(s: String): String {
            val b = StringBuilder("\"")
            for (c in s) when {
                c == '"' -> b.append("\\\""); c == '\\' -> b.append("\\\\")
                c == '\n' -> b.append("\\n"); c == '\r' -> b.append("\\r"); c == '\t' -> b.append("\\t")
                c.code < 0x20 -> b.append("\\u%04x".format(c.code))
                else -> b.append(c)
            }
            return b.append('"').toString()
        }

        fun plainVersion(text: String?) = Regex("\\d+\\.\\d+\\.\\d+").find(text ?: "")?.value ?: ""
    }

    private val modFiles = mods.filter { (n, _) ->
        !n.startsWith("._") && (n == "enabled.txt" || n.lowercase().endsWith(".mod") || n.lowercase().endsWith(".js"))
    }.sortedWith { a, b -> Plist.compareUtf8(a.first, b.first) }

    // ---------- the game in the zip ----------

    /** The folder in the zip that holds resources/ ("" or e.g. "TiTS-0.9.169-win/"). */
    val root: String
    /** Entries of the game folder by path inside it. */
    private val files = LinkedHashMap<String, ZipEntryInfo>()
    private var asarItems: List<Asar.Item>? = null
    private var asarFile: File? = null
    private var asarDataStart = 0L
    private val asarDirs = ArrayList<String>()
    /** The game's files under resources/app/ (path inside app/ -> bytes). */
    private val app = LinkedHashMap<String, Src>()
    private val appLinks = LinkedHashMap<String, String>()
    val gameVersion: String
    private var exeEntry: ZipEntryInfo? = null
    private var exeFile: File? = null

    init {
        val roots = game.entries.mapNotNull { e ->
            when {
                e.name.endsWith("resources/app/package.json") -> e.name.removeSuffix("resources/app/package.json")
                e.name.endsWith("resources/app.asar") -> e.name.removeSuffix("resources/app.asar")
                else -> null
            }
        }.filter { it.count { c -> c == '/' } <= 2 && !it.contains("__MACOSX") }.distinct()
        if (roots.isEmpty()) throw Stop("No TiTS game in $gameZipName (no resources/app or resources/app.asar). " +
            "Pick the Windows TiTS game: the unzipped folder with TiTS.exe in it.")
        if (roots.size > 1) throw Stop("$gameZipName has more than one TiTS game in it. Pick the folder of just one (the one with TiTS.exe in it).")
        root = roots[0]
        for (e in game.entries) if (e.name.startsWith(root) && e.name.length > root.length) files[e.name.substring(root.length)] = e
        if (files.keys.none { it.lowercase().endsWith(".exe") && !it.contains('/') }) {
            if (files.containsKey("Contents/Info.plist") || root.endsWith(".app/"))
                throw Stop("This is a Mac TiTS. Pick the Windows TiTS game (the folder with TiTS.exe in it).")
            throw Stop("There is no TiTS.exe next to resources/ in $gameZipName, so it isn't the Windows TiTS game.")
        }
        for ((rel, e) in files) {
            if (!rel.startsWith("resources/app/") || e.isDir) continue
            val inside = rel.removePrefix("resources/app/")
            if (e.isLink) appLinks[inside] = String(game.read(e), Charsets.UTF_8) else app[inside] = ZipSrc(game, e)
        }
        if (app.isEmpty() && files.containsKey("resources/app.asar")) readAsar()
        if (!app.containsKey("package.json")) throw Stop("The game has no resources/app/package.json, so the mod loader can't be added.")
        if (!app.containsKey("index.html")) throw Stop("The game has no index.html in resources/app, so this isn't a TiTS game.")
        // A game NestPatcher already patched: its mods are in the game's own files, so in the build every
        // mod would stay on and the mod list couldn't pick any (the clean backups don't go into builds).
        val index = String(app["index.html"]!!.readAll(), Charsets.UTF_8)
        if (app.containsKey("mods/nest/nest-inline.js") || Regex("<script\\b[^>]*\\bsrc=[\"']?mods/nest/", RegexOption.IGNORE_CASE).containsMatchIn(index))
            throw Stop("This TiTS already has mods built into its files (it was patched with NestPatcher), so in a build " +
                "every mod would stay on and the mod list couldn't pick any. Pick an untouched Windows TiTS: unzip the " +
                "download from the official page into a new, empty folder.")
        gameVersion = findGameVersion()
        say("TiTS ${gameVersion.ifEmpty { "(version not found)" }} in $gameZipName" + if (root.isEmpty()) "" else " (folder ${root.trimEnd('/')})")
    }

    private fun readAsar() {
        say("The game is packed as app.asar, so it is unpacked for the build.")
        val f = File(work, "app.asar")
        game.open(files["resources/app.asar"]!!).use { s -> f.outputStream().use { s.copyTo(it, 1 shl 16) } }
        val (items, start) = Asar.list(f)
        asarFile = f; asarItems = items; asarDataStart = start
        for (item in items) {
            when {
                item.isDir -> asarDirs.add(item.rel)
                item.link != null -> appLinks[item.rel] = item.link
                item.unpacked -> {
                    val e = files["resources/app.asar.unpacked/${item.rel}"] ?: throw Stop("app.asar.unpacked is missing ${item.rel}")
                    app[item.rel] = ZipSrc(game, e)
                }
                else -> app[item.rel] = SliceSrc(f, start + item.offset, item.size)
            }
        }
    }

    private fun findGameVersion(): String {
        for (name in app.keys.filter { !it.contains('/') && it.startsWith("main.") && it.endsWith(".js") }.sortedWith(Plist.keyOrder)) {
            val m = Regex("\\{i8:\"(\\d+\\.\\d+\\.\\d+)\"\\}").find(String(app[name]!!.readAll(), Charsets.UTF_8))
            if (m != null) return m.groupValues[1]
        }
        return plainVersion(gameZipName)
    }

    /** The game's own TiTS.exe (the biggest .exe at the top). */
    private fun exe(): ZipEntryInfo? {
        if (exeEntry == null) exeEntry = files.filter { (rel, e) -> !rel.contains('/') && rel.lowercase().endsWith(".exe") && !e.isDir }
            .values.maxByOrNull { it.usize }
        return exeEntry
    }

    private fun exeAsFile(): File? {
        exeFile?.let { return it }
        val e = exe() ?: return null
        val f = File(work, "game.exe")
        game.open(e).use { s -> f.outputStream().use { s.copyTo(it, 1 shl 16) } }
        exeFile = f
        return f
    }

    /** The Electron version the game uses (its version file, or TiTS.exe), else the default. */
    fun electronVersion(): String {
        files["version"]?.let { e ->
            if (!e.isDir && e.usize < 256) plainVersion(String(game.read(e), Charsets.UTF_8)).takeIf { it.isNotEmpty() }?.let {
                say("The game uses Electron $it (read from the game's version file), so the build uses it too.")
                return it
            }
        }
        val e = exe()
        if (e != null && e.usize > 20L * 1024 * 1024) {
            stop()
            val found = scanForElectron(game.open(e))
            if (found.isNotEmpty()) {
                say("The game uses Electron $found (read from ${e.name.substringAfterLast('/')}), so the build uses it too.")
                return found
            }
        }
        say("Could not tell which Electron the game uses, so using Electron $DEFAULT_ELECTRON.")
        return DEFAULT_ELECTRON
    }

    private fun scanForElectron(input: InputStream): String {
        val re = Regex("Electron/(\\d{1,3}\\.\\d{1,3}\\.\\d{1,3})")
        input.use { s ->
            val buf = ByteArray(8 shl 20)
            var tail = ""
            while (true) {
                var got = 0
                while (got < buf.size) { val n = s.read(buf, got, buf.size - got); if (n < 0) break; got += n }
                if (got == 0) return ""
                val text = tail + String(buf, 0, got, Charsets.ISO_8859_1)
                re.find(text)?.let { return it.groupValues[1] }
                tail = text.takeLast(64)
                if (got < buf.size) return ""
            }
        }
    }

    // ---------- the mod loader ----------

    /** package.json with "main" pointing at the loader, and the game's own main file. */
    private fun loaderPackage(): Pair<ByteArray, String> {
        val text = String(app["package.json"]!!.readAll(), Charsets.UTF_8)
        val m = MAIN_RE.find(text)
        val current = m?.let { org.json.JSONArray("[\"" + it.groupValues[2] + "\"]").getString(0) } ?: "index.js"
        var original = current
        if (current == LOADER_MAIN) {
            original = try {
                org.json.JSONObject(String(app["tn-loader/config.json"]!!.readAll(), Charsets.UTF_8)).optString("originalMain", "main.js")
            } catch (e: Exception) { "main.js" }
        }
        if (!app.containsKey(original)) throw Stop("The game's start file $original is missing, so the mod loader can't be added.")
        val newText = if (current == LOADER_MAIN) text
            else if (m != null) text.substring(0, m.range.first) + m.groupValues[1] + jsonString(LOADER_MAIN) + text.substring(m.range.last + 1)
            else Regex("^\\s*\\{").find(text)?.let { b -> text.substring(0, b.range.last + 1) + "\n  \"main\": \"$LOADER_MAIN\"," + text.substring(b.range.last + 1) }
                ?: throw Stop("The game's package.json can't be read, so the mod loader can't be added.")
        return Pair(newText.toByteArray(Charsets.UTF_8), original)
    }

    /** The loader's files inside app/ (tn-loader/...), with its config pointing at modsRel. */
    private fun loaderFiles(modsRel: String): List<Pair<String, ByteArray>> {
        val (pkg, original) = loaderPackage()
        val out = ArrayList<Pair<String, ByteArray>>()
        out.add("package.json" to pkg)
        for (f in LOADER_FILES) out.add("tn-loader/$f" to (loaderFiles[f] ?: throw IOException("the app is missing loader file $f")))
        val config = "{\n \"originalMain\": ${jsonString(original)},\n \"mods\": ${jsonString(modsRel)}\n}\n"
        out.add("tn-loader/config.json" to config.toByteArray(Charsets.UTF_8))
        return out
    }

    private fun reportMods() {
        val count = modFiles.count { it.first != "enabled.txt" }
        val enabled = modFiles.any { it.first == "enabled.txt" }
        say("Your mods go in with the mod list: $count mod files" + (if (enabled) " and enabled.txt" else "") + ".")
        if (count == 0) say("WARNING: the mods folder has no .mod or .js files, so the mod list will be empty.")
        if (!enabled) say("Note: there is no enabled.txt, so no mod is ticked at the start.")
    }

    // ---------- Windows ----------

    fun windowsName() = gameZipName.replace(Regex("(?i)\\.zip$"), "") + "-ModLoader.zip"

    /** The Windows game with the mod loader and the mods in nestmods/. Returns the file name. */
    fun windows(out: File): String {
        for (f in listOf("snapshot_blob.bin", "v8_context_snapshot.bin")) {
            val e = files[f]
            if (e == null || e.usize == 0L) {
                val other = files.keys.firstOrNull { !it.contains('/') && it.equals(f, ignoreCase = true) }
                if (other != null) throw Stop("The download has $other instead of $f (wrong capitals). The game needs exactly $f. Download TiTS again.")
                throw Stop("The download has no $f next to TiTS.exe, so the game can't start. Download TiTS again from the official page and pick that zip.")
            }
        }
        val missing = RUNTIME_FILES.filter { !files.containsKey(it) }
        if (missing.isNotEmpty()) say("WARNING: the download is missing ${missing.joinToString(", ")} next to TiTS.exe; the game may not start.")
        reportMods()
        val loader = loaderFiles("../../nestmods")
        val replaced = loader.map { "resources/app/" + it.first }.toSet()
        val note = playerNote()
        val asar = asarItems != null
        say("Writing ${windowsName()}...")
        ZipOut(out).use { w ->
            for (e in game.entries) {
                stop()
                val rel = if (e.name.startsWith(root)) e.name.substring(root.length) else null
                if (rel != null) {
                    if (rel in replaced || rel.startsWith("resources/app/tn-loader/") || rel == "nestmods/" ||
                        rel.startsWith("nestmods/") || rel == "HOW-TO-PLAY-WITH-MODS.txt") continue
                    if (asar && (rel == "resources/app.asar" || rel.startsWith("resources/app.asar.unpacked"))) continue
                }
                if (game is ZipIn) w.addRaw(game, e)
                else if (e.isDir) w.add(e.name, null, e.mode)
                else game.open(e).use { w.add(e.name, it, e.mode) }
            }
            val base = root + "resources/app/"
            if (asar) {
                say("Adding the game's files from app.asar...")
                val dirs = (app.keys + appLinks.keys).flatMap { rel ->
                    val parts = rel.split("/"); (1 until parts.size).map { parts.take(it).joinToString("/") }
                }.toSortedSet(Plist.keyOrder).apply { addAll(asarDirs) }
                w.add(base, null, S_IFDIR or 0x1ED)
                for (d in dirs) w.add("$base$d/", null, S_IFDIR or 0x1ED)
                for ((rel, src) in app) {
                    if ("resources/app/$rel" in replaced) continue
                    stop()
                    src.open().use { w.add(base + rel, it, S_IFREG or 0x1A4) }
                }
                for ((rel, target) in appLinks) w.add(base + rel, target.toByteArray(Charsets.UTF_8), S_IFLNK or 0x1ED)
            }
            if (!game.byName.containsKey(base + "tn-loader/")) w.add(base + "tn-loader/", null, S_IFDIR or 0x1ED)
            for ((rel, data) in loader) w.add(base + rel, data)
            w.add(root + "nestmods/", null, S_IFDIR or 0x1ED)
            for (dir in modFiles.map { it.first }.filter { '/' in it }.map { it.substringBefore('/') }.distinct())
                w.add(root + "nestmods/" + dir + "/", null, S_IFDIR or 0x1ED)
            for ((name, src) in modFiles) src.open().use { w.add(root + "nestmods/" + name, it) }
            w.add(root + "HOW-TO-PLAY-WITH-MODS.txt", note.toByteArray(Charsets.UTF_8))
        }
        say("DONE: ${windowsName()} (${out.length() shr 20} MB).")
        say("Players unzip the whole zip into a new, empty folder and start TiTS.exe; the mod list shows in the game window.")
        return windowsName()
    }

    private fun playerNote(): String {
        val ver = gameVersion.ifEmpty { "(this version)" }
        return """TiTS with the TN mods (NestPatcher mod loader)
==============================================

This is the normal Trials in Tainted Space $ver with a mod list added in front of it.
No game file was changed except one line in resources/app/package.json. The mods are in the
"nestmods" folder.


FIRST TIME
----------
1. Unzip the WHOLE zip into a new, empty folder. Don't run the game from inside the zip,
   and don't unzip it over another TiTS folder.
2. Before you play, back up your saves from your usual TiTS: in the game, Data, then save to
   a file. This copy should see the same saves as a normal TiTS on the same PC, but a file
   backup is safe either way.
3. Start the game: double-click the TiTS program in the folder.


PICKING MODS
------------
1. The mod list shows in the game window. The usual set is already ticked.
2. Tick or untick what you want. The filter box finds a mod by name.
3. Press "Play with selected mods". The first time takes about 20 seconds. After that the
   same selection starts at once.
4. "Play without mods" starts the plain game.
5. "Start with these mods directly next time" skips the list on later starts.

To get the list back while playing: press Ctrl+Shift+M (it asks first, because unsaved
progress is lost). Save before you do it.


IF SOMETHING GOES WRONG
-----------------------
- An error page with a MISS or STOP line: it names the mod that didn't fit. Go back,
  untick that mod and press Play again. Then tell whoever shared this zip which mod it was.
- The game won't open at all: unzip the zip again into a new empty folder (step 1) and try
  once more before reporting it.


WHEN TITS UPDATES
-----------------
- Don't install a TiTS update over this folder. An update replaces package.json, so the mod
  list stops showing, and the mods are made for $ver.
- Wait for a new zip for the new version, then unzip it into a new folder. Save to a file
  first, as in step 2, so your saves come along whatever happens.

Made with the NestPatcher app $toolVersion.
"""
    }

    // ---------- the game files that go into a Mac app or AppImage ----------

    /** [path inside resources/, bytes] for the game with the loader and mods (config mods "../nestmods"). */
    private fun payload(): List<Pair<String, Src>> {
        val items = ArrayList<Pair<String, Src>>()
        val loader = loaderFiles("../nestmods")
        val replaced = loader.map { it.first }.toSet()
        for ((rel, e) in files) {
            if (!rel.startsWith("resources/") || e.isDir || e.isLink) continue
            val inside = rel.removePrefix("resources/")
            val top = inside.substringBefore('/')
            val isDir = inside.contains('/')
            if (top in SKIP_RESOURCES || (isDir && top.endsWith(".lproj")) || (!isDir && top.endsWith(".icns"))) continue
            if (top == "app") continue
            items.add(inside to ZipSrc(game, e))
        }
        for ((rel, src) in app) {
            if (rel in replaced || rel.startsWith("tn-loader/")) continue
            items.add("app/$rel" to src)
        }
        for ((rel, data) in loader) items.add("app/$rel" to BytesSrc(data))
        for ((name, src) in modFiles) items.add("nestmods/$name" to src)
        if (appLinks.isNotEmpty()) say("Note: ${appLinks.size} links inside the game's files are left out.")
        return items
    }

    private fun icon(): ByteArray? {
        val f = exeAsFile() ?: return null
        return Icons.exeIconPng(f)
    }

    // ---------- downloads ----------

    private fun download(url: String, dest: File): Boolean {
        val part = File(dest.path + ".part")
        say("Downloading $url")
        try {
            var target = URL(url)
            var conn: HttpURLConnection
            var hops = 0
            while (true) {
                conn = target.openConnection() as HttpURLConnection
                conn.instanceFollowRedirects = false
                conn.connectTimeout = 30000; conn.readTimeout = 60000
                conn.setRequestProperty("User-Agent", "NestPatcher-Android/$toolVersion")
                val code = conn.responseCode
                if (code in listOf(301, 302, 303, 307, 308)) {
                    val loc = conn.getHeaderField("Location") ?: throw IOException("redirect without an address")
                    conn.disconnect()
                    if (++hops > 10) throw IOException("too many redirects")
                    target = URL(target, loc)
                    continue
                }
                if (code >= 400) throw IOException("HTTP $code")
                break
            }
            val total = conn.contentLengthLong
            var done = 0L
            var shown = -1
            conn.inputStream.use { s ->
                part.outputStream().use { o ->
                    val buf = ByteArray(1 shl 16)
                    while (true) {
                        stop()
                        val n = s.read(buf); if (n < 0) break
                        o.write(buf, 0, n); done += n
                        if (total > (4 shl 20) && (done * 10 / total).toInt() != shown) {
                            shown = (done * 10 / total).toInt()
                            say("  ${shown * 10}% of ${total shr 20} MB")
                        }
                    }
                }
            }
            if (total > 0 && done != total) throw IOException("download cut off")
            if (!part.renameTo(dest)) throw IOException("could not save $dest")
            return true
        } catch (e: Stop) { part.delete(); throw e
        } catch (e: Cancelled) { part.delete(); throw e
        } catch (e: Exception) {
            part.delete()
            say("Download failed: ${e.message ?: e}")
            return false
        }
    }

    private fun sha256Of(f: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { s -> val buf = ByteArray(1 shl 16); while (true) { val n = s.read(buf); if (n < 0) break; md.update(buf, 0, n) } }
        return md.digest().joinToString("") { "%02x".format(it.toInt() and 0xFF) }
    }

    /** electron-v<version>-<system>-<arch>.zip, downloaded once and checked against SHASUMS256.txt. */
    private fun electronZip(version: String, system: String, arch: String): File {
        downloads.mkdirs()
        val name = "electron-v$version-$system-$arch.zip"
        val sumsFile = File(downloads, "SHASUMS256-v$version.txt")
        if (!sumsFile.isFile && !download(electronUrl(version, "SHASUMS256.txt"), sumsFile))
            throw Stop("Could not get the checksum list for Electron $version. Check your internet connection and try again.")
        val sums = HashMap<String, String>()
        for (line in sumsFile.readText().lines()) {
            val parts = line.trim().split(Regex("\\s+"))
            if (parts.size == 2) sums[parts[1].trimStart('*')] = parts[0].lowercase()
        }
        val want = sums[name] ?: throw Stop("Electron $version has no $system-$arch download." +
            if (arch == "arm64") " Pick Intel instead (Apple Silicon Macs run it too)." else "")
        val f = File(downloads, name)
        if (f.isFile && sha256Of(f) == want) { say("Using the saved $name"); return f }
        if (!download(electronUrl(version, name), f)) throw Stop("Could not download $name. Check your internet connection and try again.")
        if (sha256Of(f) != want) { f.delete(); throw Stop("$name did not match Electron's checksum, so it was deleted. Try again.") }
        say("Checked $name against Electron's SHASUMS256.txt.")
        // Older Electron downloads of other versions are not needed any more.
        downloads.listFiles()?.filter { it.name.startsWith("electron-v") && it.name.endsWith("-$system-$arch.zip") && it.name != name }?.forEach { it.delete() }
        return f
    }

    private fun appimageRuntime(machine: String): File {
        downloads.mkdirs()
        val f = File(downloads, "runtime-$machine")
        if (f.isFile && f.length() > 4096) return f
        if (download(runtimeUrl(machine), f)) {
            val head = f.inputStream().use { s -> ByteArray(11).also { s.read(it) } }
            if (head[0] == 0x7f.toByte() && head[1] == 'E'.code.toByte() && head[2] == 'L'.code.toByte() && head[3] == 'F'.code.toByte() &&
                head[8] == 'A'.code.toByte() && head[9] == 'I'.code.toByte() && head[10] == 2.toByte()) return f
            f.delete()
            say("The downloaded AppImage runtime did not look right, so it was deleted.")
        }
        throw Stop("Could not get the AppImage runtime (${runtimeUrl(machine)}). Check your internet connection and try again.")
    }

    // ---------- macOS ----------

    private fun macRename(rel: String): String {
        if (rel == "Contents/MacOS/Electron") return "Contents/MacOS/$NAME"
        if (rel.startsWith("Contents/Frameworks/Electron Helper"))
            return rel.split("/").joinToString("/") { if (it.startsWith("Electron Helper")) it.replaceFirst("Electron Helper", "$NAME Helper") else it }
        return rel
    }

    @Suppress("UNCHECKED_CAST")
    private fun macPlist(data: ByteArray, version: String, iconFile: String, helper: String?): ByteArray {
        val info = Plist.loads(data) as MutableMap<String, Any?>
        if (helper != null) {
            for (key in listOf("CFBundleName", "CFBundleDisplayName", "CFBundleExecutable")) {
                (info[key] as? String)?.let { info[key] = it.replaceFirst("Electron Helper", "$NAME Helper") }
            }
            if (!info.containsKey("CFBundleExecutable")) info["CFBundleExecutable"] = helper
            if (!info.containsKey("CFBundleName")) info["CFBundleName"] = helper
            (info["CFBundleIdentifier"] as? String)?.let { info["CFBundleIdentifier"] = it.replaceFirst("com.github.Electron", BUNDLE_ID) }
        } else {
            info["CFBundleName"] = NAME; info["CFBundleDisplayName"] = NAME; info["CFBundleExecutable"] = NAME
            info["CFBundleIdentifier"] = BUNDLE_ID
            info["LSApplicationCategoryType"] = "public.app-category.role-playing-games"
            info["NSHumanReadableCopyright"] = "$TITLE, patched by NestPatcher ($CREDIT)"
            if (version.isNotEmpty()) { info["CFBundleShortVersionString"] = version; info["CFBundleVersion"] = version }
            if (iconFile.isNotEmpty()) info["CFBundleIconFile"] = iconFile
            info.remove("ElectronAsarIntegrity")
        }
        return Plist.dumps(info)
    }

    private fun macOpener() = """#!/bin/bash
# Double-click this file to open $NAME (patched by NestPatcher).
# It clears the "downloaded from the internet" flag on $NAME.app, which
# macOS puts on everything that came in a zip, and then opens the game.
cd "${'$'}(dirname "${'$'}0")" || exit 1
APP="$NAME.app"
[ -d "${'$'}APP" ] || APP="/Applications/$NAME.app"
if [ ! -d "${'$'}APP" ]; then
  echo "Can't find $NAME.app. Keep this file in the same folder as $NAME.app."
  read -r -p "Press Enter to close." _
  exit 1
fi
xattr -cr "${'$'}APP" 2>/dev/null
# NestPatcher already signed the app. If macOS disagrees, sign it again here.
if ! /usr/bin/codesign --verify --deep "${'$'}APP" >/dev/null 2>&1; then
  /usr/bin/codesign --force --deep --sign - "${'$'}APP" >/dev/null 2>&1
fi
open "${'$'}APP"
echo "Opening $NAME... You can close this window."
exit 0
"""

    private fun macReadme(signed: Boolean) = """How to open $NAME.app (patched by NestPatcher)
================================================

IMPORTANT: the first time, macOS blocks the game and you have to press
"Open Anyway". That's normal for a modded game: it isn't signed with a paid
Apple Developer ID. Steps:

1. Double-click this zip on your Mac to unzip it.
2. Double-click "Open $NAME.command" (in the same folder as $NAME.app).
3. macOS says it can't check the file (or that it "can't be opened"):
   * macOS 15 or newer: click Done, open System Settings > Privacy & Security,
     scroll down and click "Open Anyway" next to it, then confirm (type your
     Mac password if it asks).
   * older macOS: right-click the file, choose Open, then Open again.
4. The game opens. Next time you can double-click $NAME.app itself.

If you double-clicked $NAME.app first and macOS blocked it, do the same
"Open Anyway" steps for $NAME.app.
Copying the zip with a USB stick usually skips the question.

You can move $NAME.app to Applications. If you do, move
"Open $NAME.command" too, or keep it: it also finds the app there.
""" + (if (signed) "" else """
NestPatcher could not sign every part of this app. The opener signs it on the
Mac instead (that needs Apple's codesign tool, which macOS includes).
""") + """
If you'd rather use Terminal: cd into this folder, then run
       xattr -cr $NAME.app
       open $NAME.app

Your saves are kept inside the game. They are not shared with the Windows game,
so use the game's own Save to File / Load from File to move a save across.

Made by the NestPatcher app $toolVersion ($CREDIT)
Electron (the program around the game) is MIT licensed.
"""

    fun macName(arch: String) = "${NAME}_v${gameVersion.ifEmpty { "unknown" }}_NestPatched_macOS-$arch.zip"

    /** A Mac app zip for arch ("x64" or "arm64"). Returns the file name. */
    fun mac(out: File, arch: String): String {
        reportMods()
        val version = electronVersion()
        say("Electron $version for macOS $arch" + if (arch == "x64") " (Intel; Apple Silicon Macs run it too)" else " (Apple Silicon)")
        val source = electronZip(version, "darwin", arch)
        val items = payload()
        val png = icon()
        val icns = png?.let { Icons.icnsFromPng(it) }
        if (png != null && icns == null) say("The game's icon is not a square 16-1024 px PNG, so the app keeps Electron's icon.")
        val iconFile = if (icns != null) "$NAME.icns" else ""
        val tree = Tree(work)
        val app = "$NAME.app"
        val licenses = java.util.TreeMap<String, ByteArray>(Plist.keyOrder)
        val electron = ZipIn(source)
        var signed = false
        try {
            if (electron.entries.none { it.name.startsWith("Electron.app/Contents/MacOS/") })
                throw Stop("That Electron zip has no Electron.app inside, so it is not a macOS Electron.")
            for (info in electron.entries) {
                val entry = info.name
                if (!entry.startsWith("Electron.app/")) {
                    if (entry == "LICENSE" || entry == "LICENSES.chromium.html") licenses[entry] = electron.read(info)
                    continue
                }
                val rel = entry.removePrefix("Electron.app/")
                if (rel.isEmpty() || rel == "Contents/Resources/default_app.asar" || "/$rel".contains("/_CodeSignature/")) continue
                if (rel == "Contents/Resources/electron.icns" && icns != null) continue
                val mode = info.mode.takeIf { it != 0 } ?: if (entry.endsWith("/")) S_IFDIR or 0x1ED else S_IFREG or 0x1A4
                val renamed = "$app/" + macRename(rel.trimEnd('/'))
                val isHelperPlist = rel.startsWith("Contents/Frameworks/Electron Helper") && rel.endsWith(".app/Contents/Info.plist")
                when {
                    rel == "Contents/Info.plist" || isHelperPlist -> {
                        var helper: String? = null
                        if (isHelperPlist) {
                            val sep = "/Contents/Frameworks/"
                            val at = renamed.indexOf(sep)
                            val after = if (at < 0) renamed else renamed.substring(at + sep.length)
                            val end = after.indexOf(".app/")
                            helper = if (end < 0) after else after.substring(0, end)
                        }
                        tree.addFile(renamed, mode, BytesSrc(macPlist(electron.read(info), gameVersion, iconFile, helper)))
                    }
                    (mode and S_IFMT) == S_IFLNK -> tree.addLink(renamed, String(electron.read(info), Charsets.UTF_8))
                    (mode and S_IFMT) == S_IFDIR || entry.endsWith("/") -> tree.addDir(renamed)
                    else -> tree.addFile(renamed, mode, ZipSrc(electron, info))
                }
            }
            if (icns != null) tree.addFile("$app/Contents/Resources/$iconFile", 0x1A4, BytesSrc(icns))
            for ((rel, src) in items) tree.addFile("$app/Contents/Resources/$rel", 0x1A4, src)
            say("Added ${items.size} game files.")
            say("Signing the app (built-in ad-hoc signing)...")
            try {
                val count = MacSign.signTree(tree, app, stop)
                signed = true
                say("Signed $count programs and libraries.")
            } catch (e: Stop) { throw e
            } catch (e: Cancelled) { throw e
            } catch (e: Exception) {
                say("WARNING: the built-in signing did not work (${e.message}). The opener in the zip signs the app on the Mac instead.")
            }
            say("Writing ${macName(arch)}...")
            val top = macName(arch).removeSuffix(".zip") + "/"
            ZipOut(out).use { w ->
                w.add(top, null, S_IFDIR or 0x1ED)
                tree.writeZip(w, top, stop)
                for ((entry, data) in licenses) w.add(top + "licenses/Electron-" + entry, data, S_IFREG or 0x1A4)
                w.add(top + "Open $NAME.command", macOpener().toByteArray(Charsets.UTF_8), S_IFREG or 0x1ED)
                w.add(top + "HOW-TO-OPEN.txt", macReadme(signed).toByteArray(Charsets.UTF_8), S_IFREG or 0x1A4)
            }
        } finally { electron.close() }
        say("DONE: ${macName(arch)} (${out.length() shr 20} MB).")
        say("Copy the zip to the Mac and unzip it there. Then double-click \"Open $NAME.command\".")
        say("Tell Mac players: the first time, macOS blocks the game. On macOS 15 or newer they open")
        say("System Settings > Privacy & Security and press \"Open Anyway\"; on older macOS they")
        say("right-click it and choose Open. HOW-TO-OPEN.txt in the zip says the same.")
        return macName(arch)
    }

    // ---------- Linux AppImage ----------

    fun appimageName(arch: String) =
        "${NAME}_v${gameVersion.ifEmpty { "unknown" }}_NestPatched-${if (arch == "arm64") "aarch64" else "x86_64"}.AppImage"

    /** An AppImage for arch ("x64" or "arm64"). Returns the file name. */
    fun appimage(out: File, arch: String): String {
        reportMods()
        val machine = if (arch == "arm64") "aarch64" else "x86_64"
        val runtime = appimageRuntime(machine)
        val version = electronVersion()
        say("Electron $version for Linux $arch")
        val source = electronZip(version, "linux", arch)
        val items = payload()
        val png = icon()
        val tree = Tree(work)
        val binary = NAME
        val electron = ZipIn(source)
        try {
            if (!electron.byName.containsKey("electron")) throw Stop("That Electron zip has no 'electron' program inside, so it is not a Linux Electron.")
            for (info in electron.entries) {
                if (info.name.endsWith("/") || info.name == "resources/default_app.asar") continue
                val rel = if (info.name == "electron") binary else info.name
                if (info.isLink) { tree.addLink(rel, String(electron.read(info), Charsets.UTF_8)); continue }
                val mode = (info.mode and 0x1FF).takeIf { it != 0 } ?: if (rel == binary) 0x1ED else 0x1A4
                tree.addFile(rel, mode, ZipSrc(electron, info))
            }
            for ((rel, src) in items) tree.addFile("resources/$rel", 0x1A4, src)
            say("Added ${items.size} game files.")
            tree.addFile("AppRun", 0x1ED, BytesSrc(appRun(binary).toByteArray(Charsets.UTF_8)))
            val iconName = NAME.lowercase()
            val (iconPath, iconData) = if (png != null) Pair("$iconName.png", png) else Pair("$iconName.svg", FALLBACK_SVG.toByteArray(Charsets.UTF_8))
            tree.addFile(iconPath, 0x1A4, BytesSrc(iconData))
            tree.addLink(".DirIcon", iconPath)
            tree.addFile("$iconName.desktop", 0x1A4, BytesSrc(desktopFile(binary, iconName).toByteArray(Charsets.UTF_8)))
            // Everyone must be able to read the AppImage's files (it is mounted as root).
            for ((rel, item) in tree.items.entries.toList()) if (item.kind == Tree.Kind.FILE)
                tree.items[rel] = Tree.Item(Tree.Kind.FILE, S_IFREG or if (item.mode and 0x40 != 0) 0x1ED else 0x1A4, item.src)
            val squash = File(work, "game.squashfs")
            say("Packing (this takes a few minutes on a phone)...")
            Squashfs.pack(tree, squash, setOf("AppRun", binary, "chrome-sandbox", "chrome_crashpad_handler"), report = say, stop = stop)
            out.outputStream().use { o ->
                for (piece in listOf(runtime, squash)) piece.inputStream().use { it.copyTo(o, 1 shl 16) }
            }
            squash.delete()
        } finally { electron.close() }
        say("DONE: ${appimageName(arch)} (${out.length() shr 20} MB).")
        say("On the Linux PC, make it runnable once (right-click > Properties > allow running as a program,")
        say("or chmod +x on it in a terminal), then double-click it.")
        return appimageName(arch)
    }

    private fun appRun(binary: String) = """#!/bin/sh
# $TITLE, patched by NestPatcher and packed as an AppImage.
HERE="${'$'}(dirname "${'$'}(readlink -f "${'$'}0")")"
# Chromium's sandbox needs user namespaces. Some systems (Ubuntu 24.04+, hardened
# kernels) turn them off for unpacked programs, and Electron then refuses to start.
# In that case start without the sandbox. NEST_NO_SANDBOX=1 forces it.
# Electron also refuses to run as root with the sandbox on.
if [ -n "${'$'}NEST_NO_SANDBOX" ] || [ "${'$'}(id -u)" = "0" ] \
   || [ "${'$'}(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = "1" ] \
   || [ "${'$'}(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null)" = "0" ]; then
  set -- --no-sandbox "${'$'}@"
fi
exec "${'$'}HERE/$binary" "${'$'}@"
"""

    private fun desktopFile(binary: String, icon: String) = """[Desktop Entry]
Type=Application
Name=$TITLE (NestPatched)
Comment=$TITLE, patched by NestPatcher
Exec=$binary
Icon=$icon
Terminal=false
Categories=Game;RolePlaying;
"""
}
