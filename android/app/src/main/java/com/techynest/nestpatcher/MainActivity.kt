package com.techynest.nestpatcher

import android.annotation.SuppressLint
import android.app.Activity
import android.app.PendingIntent
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.DocumentsContract
import android.provider.OpenableColumns
import android.provider.Settings
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import com.techynest.nestpatcher.desktop.BytesSrc
import com.techynest.nestpatcher.desktop.Cancelled
import com.techynest.nestpatcher.desktop.DesktopBuild
import com.techynest.nestpatcher.desktop.Src
import com.techynest.nestpatcher.desktop.Stop
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile
import java.security.MessageDigest
import kotlin.concurrent.thread

// The whole app is a web page (assets/www) in a WebView. It runs the same patch engine as the PC
// patchers (loader/engine.js) and the APK plan (loader/android/apk-plan.js). This activity only
// gives the page what a page can't do: the folders and APK the user picked, building and signing
// the modded APK, installing it, and the Mac app and AppImage builds (desktop/DesktopBuild.kt).
// The page calls window.NestAndroid (Bridge below); answers to
// slow work come back as NestApp.onEvent({...}).
class MainActivity : Activity() {
    private lateinit var web: WebView
    private val prefs by lazy { getSharedPreferences("nest", Context.MODE_PRIVATE) }
    val fs by lazy { SafFs(this) { roots() } }
    private var pickKind = ""

    companion object {
        const val PICK_FOLDER = 1
        const val PICK_APK = 2
        const val SAVE_APK = 3
        const val EXPORT_KEY = 4
        const val IMPORT_KEY = 5
        const val PICK_WINGAME = 6
        const val SAVE_DESKTOP = 7
        const val INSTALL_ACTION = "com.techynest.nestpatcher.INSTALLED"
        const val GAME_PACKAGE = "com.fenoxo.tits"
        var current: MainActivity? = null
    }

    fun roots(): Map<String, Uri> =
        listOf("game", "mods", "out").mapNotNull { k -> prefs.getString("tree:$k", null)?.let { k to Uri.parse(it) } }.toMap()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        current = this
        // Debug builds: the page can be inspected from a PC (chrome://inspect), for testing.
        if (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0) WebView.setWebContentsDebuggingEnabled(true)
        // The page is served from https://appassets.androidplatform.net/assets/..., a normal web
        // origin: Web Workers work, and nothing leaves the phone.
        val assets = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = false
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                assets.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                if (url.host == "appassets.androidplatform.net") return false
                try { startActivity(Intent(Intent.ACTION_VIEW, url)) } catch (e: Exception) { /* no browser */ }
                return true
            }
        }
        web.addJavascriptInterface(Bridge(), "NestAndroid")
        // Without a WebChromeClient the page's confirm() always answers "no".
        web.webChromeClient = android.webkit.WebChromeClient()
        setContentView(web)
        if (savedInstanceState != null) web.restoreState(savedInstanceState)
        else web.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
    }

    override fun onSaveInstanceState(outState: Bundle) { super.onSaveInstanceState(outState); web.saveState(outState) }
    override fun onDestroy() { if (current === this) current = null; super.onDestroy() }
    override fun onResume() { super.onResume(); event(JSONObject().put("type", "resume")) }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("window.NestApp && NestApp.back ? NestApp.back() : false") { handled ->
            if (handled != "true") finish()
        }
    }

    // Tell the page something (from any thread).
    fun event(obj: JSONObject) = runOnUiThread {
        if (::web.isInitialized) web.evaluateJavascript("window.NestApp && NestApp.onEvent($obj)", null)
    }

    private fun displayName(uri: Uri): String = try {
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
            if (c.moveToFirst()) c.getString(0) else null
        } ?: uri.lastPathSegment ?: "?"
    } catch (e: Exception) { uri.lastPathSegment ?: "?" }

    // A readable form of a picked folder, e.g. "Download/TITS-Modding".
    private fun treeLabel(uri: Uri): String {
        val id = DocumentsContract.getTreeDocumentId(uri)
        val parts = id.split(":", limit = 2)
        val volume = parts[0]
        val path = parts.getOrElse(1) { "" }
        return (if (volume == "primary") "" else "$volume: ") + path.ifEmpty { "(top of the storage)" }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        val uri = data?.data
        if (resultCode != RESULT_OK || uri == null) { event(JSONObject().put("type", "cancelled").put("what", requestCode)); return }
        try {
            when (requestCode) {
                PICK_FOLDER -> {
                    contentResolver.takePersistableUriPermission(uri,
                        Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                    prefs.edit().putString("tree:$pickKind", uri.toString()).putString("label:$pickKind", treeLabel(uri)).apply()
                    fs.forgetAll()
                    event(JSONObject().put("type", "picked").put("kind", pickKind))
                }
                PICK_APK -> {
                    try { contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION) }
                    catch (e: SecurityException) { /* still readable until the app restarts */ }
                    prefs.edit().putString("apk", uri.toString()).putString("label:apk", displayName(uri)).apply()
                    apkCache().delete()
                    event(JSONObject().put("type", "picked").put("kind", "apk"))
                }
                SAVE_APK -> thread {
                    try {
                        contentResolver.openOutputStream(uri, "wt")!!.use { ApkBuilder.copyFile(builtApk(), it) }
                        event(JSONObject().put("type", "saved").put("name", displayName(uri)))
                    } catch (e: Exception) { event(JSONObject().put("type", "error").put("message", "Saving failed: " + e.message)) }
                }
                EXPORT_KEY -> {
                    contentResolver.openOutputStream(uri, "wt")!!.use { it.write(ApkBuilder.keystoreFile(this).readBytes()) }
                    event(JSONObject().put("type", "keyExported").put("name", displayName(uri)))
                }
                PICK_WINGAME -> {
                    contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    prefs.edit().putString("tree:wingame", uri.toString()).putString("label:wingame", treeLabel(uri)).apply()
                    event(JSONObject().put("type", "picked").put("kind", "wingame"))
                }
                SAVE_DESKTOP -> thread {
                    try {
                        val path = prefs.getString("desktopPath", null) ?: throw IllegalStateException("there is no finished build")
                        event(JSONObject().put("type", "progress").put("text", "Saving a copy as ${displayName(uri)}..."))
                        contentResolver.openOutputStream(uri, "wt")!!.use { o -> fs.openRead(path).use { it.copyTo(o, 1 shl 20) } }
                        event(JSONObject().put("type", "saved").put("name", displayName(uri)))
                    } catch (e: Exception) { event(JSONObject().put("type", "error").put("message", "Saving failed: " + e.message)) }
                }
                IMPORT_KEY -> {
                    val bytes = contentResolver.openInputStream(uri)!!.use { it.readBytes() }
                    ApkBuilder.importKeystore(this, bytes)
                    event(JSONObject().put("type", "keyImported").put("fingerprint", ApkBuilder.keyFingerprint(this)))
                }
            }
        } catch (e: Exception) {
            event(JSONObject().put("type", "error").put("message", e.message ?: e.toString()))
        }
    }

    private fun apkCache() = File(cacheDir, "original.apk")
    fun builtApk() = File(cacheDir, "TiTS-mods.apk")

    // The picked APK, copied once into the app's cache (the zip needs random access).
    private fun originalApk(): File {
        val f = apkCache()
        if (!f.exists()) {
            val uri = Uri.parse(prefs.getString("apk", null) ?: throw IllegalStateException("pick the TiTS APK first"))
            val part = File(cacheDir, "original.apk.part")
            contentResolver.openInputStream(uri)!!.use { input -> part.outputStream().use { input.copyTo(it, 1 shl 20) } }
            part.renameTo(f)
        }
        return f
    }

    // ---------- desktop builds ----------

    // Builds are made in the app's cache, then copied to the picked output folder ("/out"), or to
    // NestPatched/ in the mods folder when none is picked.
    @Volatile private var desktopStopAsked = false
    @Volatile private var desktopRunning = false

    // Where finished builds go, in words.
    private fun outLabel() = prefs.getString("label:out", null) ?: "your mods folder, in NestPatched"

    // The last finished build, if it is still where it was saved: {name, size, kind, folder, where}.
    private fun desktopBuilt(): JSONObject? {
        val path = prefs.getString("desktopPath", null) ?: return null
        if (!fs.isFile(path)) return null
        return JSONObject().put("name", path.substringAfterLast('/')).put("size", prefs.getLong("desktopSize", 0))
            .put("kind", prefs.getString("desktopKind", "")).put("folder", path.substringBeforeLast('/'))
            .put("where", prefs.getString("desktopWhere", null) ?: "your mods folder, in NestPatched")
    }

    // mods: the mods folder as the page sees it ("/mods" or "/mods/mods"); its files were read already.
    private fun runDesktopBuild(kind: String, arch: String, modsPath: String, mods: List<Pair<String, Src>>, loader: Map<String, ByteArray>) {
        val say: (String) -> Unit = { event(JSONObject().put("type", "progress").put("text", it)) }
        val work = File(cacheDir, "desktop-work")
        val out = File(cacheDir, "desktop")
        try {
            work.deleteRecursively(); work.mkdirs()
            out.deleteRecursively(); out.mkdirs()
            val tree = Uri.parse(prefs.getString("tree:wingame", null) ?: throw Stop("Pick the Windows TiTS folder first."))
            val stop = { if (desktopStopAsked) throw Cancelled() }
            say("Reading the TiTS folder...")
            val picked = SafGame.read(this, tree, prefs.getString("label:wingame", null) ?: "the TiTS folder", stop)
            val game = picked.folder
            val version = packageManager.getPackageInfo(packageName, 0).versionName ?: "?"
            val build = DesktopBuild(game, picked.name, mods, loader, File(filesDir, "downloads"), work, version, say, stop)
            val name = when (kind) {
                "windows" -> build.windowsName()
                "mac" -> build.macName(arch)
                else -> build.appimageName(arch)
            }
            val file = File(out, name)
            when (kind) {
                "windows" -> build.windows(file)
                "mac" -> build.mac(file, arch)
                else -> build.appimage(file, arch)
            }
            // Into the picked output folder, or the mods folder's NestPatched (an older file of the same name is replaced).
            val outPicked = prefs.getString("tree:out", null) != null
            val folder = if (outPicked) "/out" else "$modsPath/NestPatched"
            val where = outLabel()
            val dest = "$folder/$name"
            say("Saving $name in $where ...")
            if (!outPicked) fs.mkdirs(folder)
            val part = "$folder/$name.part"
            fs.remove(part)
            try {
                fs.openWrite(part).use { o -> file.inputStream().use { i -> i.copyTo(o, 1 shl 20) } }
                fs.remove(dest)
                fs.rename(part, dest)
            } catch (e: Exception) {
                try { fs.remove(part) } catch (x: Exception) {}
                throw IllegalStateException("couldn't save it in $where (${e.message}). Is there room on the phone, and is the folder still there?")
            }
            val size = file.length()
            file.delete()
            prefs.edit().putString("desktopPath", dest).putLong("desktopSize", size).putString("desktopKind", kind)
                .putString("desktopWhere", where).apply()
            event(JSONObject().put("type", "desktopBuilt").put("name", name).put("size", size).put("kind", kind).put("where", where))
        } catch (e: Cancelled) {
            event(JSONObject().put("type", "desktopStopped").put("message", "Stopped. Nothing was made."))
        } catch (e: Stop) {
            event(JSONObject().put("type", "desktopStopped").put("message", e.message))
        } catch (e: Throwable) {
            val why = if (e is OutOfMemoryError) "the phone ran out of memory" else (e.message ?: e.toString())
            event(JSONObject().put("type", "error").put("message", "The desktop build failed: $why"))
        } finally {
            work.deleteRecursively()
            out.deleteRecursively()
            desktopRunning = false
        }
    }

    private fun startPicker(intent: Intent, code: Int) = runOnUiThread {
        try { startActivityForResult(intent, code) }
        catch (e: Exception) { event(JSONObject().put("type", "error").put("message", "No file picker on this phone: " + e.message)) }
    }

    private fun pendingFlags() = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)

    fun installed(pkg: String) = try {
        @Suppress("DEPRECATION") packageManager.getPackageInfo(pkg, 0); true
    } catch (e: PackageManager.NameNotFoundException) { false }

    // The signing certificates of an installed package or of an APK file.
    @Suppress("DEPRECATION")
    private fun certs(info: android.content.pm.PackageInfo?): Set<String>? = if (Build.VERSION.SDK_INT >= 28)
        info?.signingInfo?.apkContentsSigners?.map { it.toCharsString() }?.toSet()
    else info?.signatures?.map { it.toCharsString() }?.toSet()
    @Suppress("DEPRECATION")
    private val certFlag = if (Build.VERSION.SDK_INT >= 28) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES
    @Suppress("DEPRECATION")
    private fun installedCerts(pkg: String) = try { certs(packageManager.getPackageInfo(pkg, certFlag)) } catch (e: Exception) { null }

    // Whether the installed copy of pkg is signed with another key than the APK at apk.
    @Suppress("DEPRECATION")
    private fun otherKey(pkg: String, apk: File): Boolean {
        if (!installed(pkg)) return false
        val mine = certs(packageManager.getPackageArchiveInfo(apk.path, certFlag))
        val theirs = installedCerts(pkg)
        return mine == null || theirs == null || mine != theirs
    }

    // Whether the installed game was signed with this app's key (a modded game made here).
    private fun gameSignedByUs(): Boolean {
        if (!installed(GAME_PACKAGE) || !ApkBuilder.keystoreFile(this).exists()) return false
        val ours = android.content.pm.Signature(ApkBuilder.signingKey(this).second.encoded).toCharsString()
        return installedCerts(GAME_PACKAGE)?.contains(ours) == true
    }

    // ------------------------------------------------------------------------------------------
    // What the page can call. Every method answers {"v": value} or {"e": "message"}.
    // ------------------------------------------------------------------------------------------
    inner class Bridge {
        private fun ok(v: Any?) = JSONObject().put("v", v ?: JSONObject.NULL).toString()
        private fun fail(e: Throwable) = JSONObject().put("e", e.message ?: e.toString()).toString()
        private inline fun answer(f: () -> Any?): String = try { ok(f()) } catch (e: Throwable) { fail(e) }

        @JavascriptInterface fun appVersion(): String = answer { packageManager.getPackageInfo(packageName, 0).versionName }

        @JavascriptInterface fun state(): String = answer {
            val o = JSONObject()
            for (k in listOf("game", "mods", "apk", "wingame", "out")) o.put(k, prefs.getString("label:$k", null) ?: JSONObject.NULL)
            o.put("key", ApkBuilder.keyFingerprint(this@MainActivity) ?: JSONObject.NULL)
            o.put("built", if (builtApk().exists()) builtApk().length() else JSONObject.NULL)
            o.put("gameInstalled", installed(GAME_PACKAGE))
            o.put("gameOurs", gameSignedByUs())
            o.put("desktopBuilt", (if (desktopRunning) null else try { desktopBuilt() } catch (e: Exception) { null }) ?: JSONObject.NULL)
            o.put("desktopRunning", desktopRunning)
            o
        }

        @JavascriptInterface fun pickFolder(kind: String): String = answer {
            require(kind == "game" || kind == "mods" || kind == "out") { "unknown folder $kind" }
            check(kind != "out" || !desktopRunning) { "Wait for the build to finish." }
            pickKind = kind
            startPicker(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or
                Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), PICK_FOLDER)
        }

        @JavascriptInterface fun pickApk(): String = answer {
            startPicker(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), PICK_APK)
        }

        // File operations on the picked folders (paths "/game/..." and "/mods/..."). Bytes travel as base64.
        @JavascriptInterface fun fs(op: String, a: String, b: String): String = answer {
            when (op) {
                "exists" -> fs.exists(a)
                "isFile" -> fs.isFile(a)
                "isDir" -> fs.isDir(a)
                "list" -> JSONArray(fs.list(a))
                "read" -> Base64.encodeToString(fs.read(a), Base64.NO_WRAP)
                "write" -> { fs.write(a, Base64.decode(b, Base64.DEFAULT)); null }
                "writeText" -> { fs.write(a, b.toByteArray(Charsets.UTF_8)); null }
                "remove" -> { fs.remove(a); null }
                "mkdirs" -> { fs.mkdirs(a); null }
                "copy" -> { fs.copy(a, b); null }
                "rename" -> { fs.rename(a, b); null }
                "forget" -> { fs.forgetAll(); null }
                else -> throw IllegalArgumentException("unknown file operation $op")
            }
        }

        // The picked APK: its entry names, index.html (base64), package name and version.
        @JavascriptInterface fun apkInfo(): String = answer {
            val f = originalApk()
            RandomAccessFile(f, "r").use { apk ->
                val entries = ApkBuilder.readEntries(apk)
                val index = entries.firstOrNull { it.name == "assets/www/index.html" }
                @Suppress("DEPRECATION") val info = packageManager.getPackageArchiveInfo(f.path, 0)
                JSONObject().put("names", JSONArray(entries.map { it.name }))
                    .put("index", index?.let { Base64.encodeToString(ApkBuilder.readEntry(apk, it), Base64.NO_WRAP) } ?: JSONObject.NULL)
                    .put("file", prefs.getString("label:apk", "TiTS.apk"))
                    .put("package", info?.packageName ?: JSONObject.NULL).put("version", info?.versionName ?: JSONObject.NULL)
                    .put("size", f.length())
            }
        }

        // SHA-256 (first 16 hex digits) of APK entries, as game.json records them.
        @JavascriptInterface fun apkHashes(namesJson: String): String = answer {
            val names = JSONArray(namesJson)
            RandomAccessFile(originalApk(), "r").use { apk ->
                val byName = ApkBuilder.readEntries(apk).associateBy { it.name }
                val out = JSONObject()
                for (i in 0 until names.length()) {
                    val n = names.getString(i)
                    val e = byName[n] ?: throw IllegalArgumentException("$n is not in the APK")
                    out.put(n, MessageDigest.getInstance("SHA-256").digest(ApkBuilder.readEntry(apk, e))
                        .joinToString("") { "%02x".format(it) }.substring(0, 16))
                }
                out
            }
        }

        // Build the modded APK from a plan made by apk-plan.js. Answers at once; progress and the
        // result come as the events "progress" and "built" (or "error").
        @JavascriptInterface fun buildApk(planJson: String): String = answer {
            val plan = JSONObject(planJson)
            thread(name = "build-apk") {
                try {
                    val src = originalApk()
                    RandomAccessFile(src, "r").use { apkFile ->
                        val byName = ApkBuilder.readEntries(apkFile).associateBy { it.name }
                        val files = plan.getJSONArray("files")
                        val added = ArrayList<ApkBuilder.Added>()
                        for (i in 0 until files.length()) {
                            val f = files.getJSONObject(i)
                            val name = f.getString("name")
                            val read: () -> ByteArray = when (f.getString("from")) {
                                "text" -> { val t = f.getString("text"); { t.toByteArray(Charsets.UTF_8) } }
                                "loader" -> { val p = "www/tn-loader/" + f.getString("path").substringAfterLast('/'); { assets.open(p).use { it.readBytes() } } }
                                "path" -> { val p = f.getString("path"); { fs.read(p) } }
                                "apk" -> { val e = byName[f.getString("entry")] ?: throw IllegalArgumentException("no ${f.getString("entry")}"); { ApkBuilder.readEntry(apkFile, e) } }
                                else -> throw IllegalArgumentException("unknown source for $name")
                            }
                            added += ApkBuilder.Added(name, read)
                        }
                        val out = builtApk()
                        out.delete()
                        val schemes = ApkBuilder.build(this@MainActivity, src, plan.getString("index").toByteArray(Charsets.UTF_8),
                            added, out) { event(JSONObject().put("type", "progress").put("text", it)) }
                        event(JSONObject().put("type", "built").put("size", out.length()).put("schemes", schemes))
                    }
                } catch (e: Throwable) {
                    builtApk().delete()
                    event(JSONObject().put("type", "error").put("message", "Building the APK failed: " + (e.message ?: e.toString())))
                }
            }
            null
        }

        // Install the built APK. Answers "needsPermission" (Android's setting was opened),
        // "conflict" (the installed game has another key: it must be removed first) or "started".
        @JavascriptInterface fun installApk(): String = answer {
            val apk = builtApk()
            if (!apk.exists()) throw IllegalStateException("build the APK first")
            if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
                runOnUiThread { startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName"))) }
                return@answer "needsPermission"
            }
            @Suppress("DEPRECATION") val pkg = packageManager.getPackageArchiveInfo(apk.path, 0)?.packageName ?: GAME_PACKAGE
            if (otherKey(pkg, apk)) return@answer "conflict"
            thread(name = "install") {
                try {
                    val installer = packageManager.packageInstaller
                    val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
                    params.setAppPackageName(pkg)
                    val id = installer.createSession(params)
                    installer.openSession(id).use { s ->
                        s.openWrite("base.apk", 0, apk.length()).use { out -> ApkBuilder.copyFile(apk, out); s.fsync(out) }
                        val intent = Intent(this@MainActivity, InstallReceiver::class.java).setAction(INSTALL_ACTION)
                        s.commit(PendingIntent.getBroadcast(this@MainActivity, id, intent, pendingFlags()).intentSender)
                    }
                } catch (e: Exception) {
                    event(JSONObject().put("type", "error").put("message", "Installing failed: " + e.message))
                }
            }
            "started"
        }

        // Ask Android to remove the official game (it shows its own confirmation).
        @JavascriptInterface fun uninstallGame(): String = answer {
            runOnUiThread { startActivity(Intent(Intent.ACTION_DELETE, Uri.parse("package:$GAME_PACKAGE"))) }
            null
        }

        @JavascriptInterface fun launchGame(): String = answer {
            val intent = packageManager.getLaunchIntentForPackage(GAME_PACKAGE) ?: throw IllegalStateException("the game is not installed")
            runOnUiThread { startActivity(intent) }
            null
        }

        @JavascriptInterface fun saveApk(name: String): String = answer {
            if (!builtApk().exists()) throw IllegalStateException("build the APK first")
            startPicker(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/vnd.android.package-archive").putExtra(Intent.EXTRA_TITLE, name), SAVE_APK)
            null
        }

        @JavascriptInterface fun exportKey(): String = answer {
            ApkBuilder.signingKey(this@MainActivity)          // makes one if there is none yet
            startPicker(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, "android.keystore"), EXPORT_KEY)
            null
        }

        @JavascriptInterface fun importKey(): String = answer {
            startPicker(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT_KEY)
            null
        }

        // ---------- Game Mac App and Game AppImage tabs ----------

        // The unzipped Windows TiTS folder (both desktop tabs use it).
        @JavascriptInterface fun pickWindowsGame(): String = answer {
            startPicker(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or
                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION), PICK_WINGAME)
            null
        }

        // Make a desktop build: kind "windows", "mac" or "appimage"; arch "x64" or "arm64"; mods is the
        // mods folder as the page sees it ("/mods" or "/mods/mods"); the result goes in the picked output folder, or the mods folder's NestPatched. Answers at once; the log comes as
        // "progress" events, the end as "desktopBuilt", "desktopStopped" or "error".
        @JavascriptInterface fun desktopBuild(kind: String, arch: String, mods: String): String = answer {
            require(kind in listOf("windows", "mac", "appimage")) { "unknown build $kind" }
            require(arch in listOf("x64", "arm64")) { "unknown system $arch" }
            check(!desktopRunning) { "A desktop build is already running." }
            if (prefs.getString("tree:wingame", null) == null) throw IllegalStateException("Pick the Windows TiTS folder first.")
            // The mods are read here, before the build starts (the folder reader is not shared between threads).
            val files = fs.list(mods).filter { n ->
                val l = n.lowercase()
                !n.startsWith("._") && (l == "enabled.txt" || l.endsWith(".mod") || l.endsWith(".js")) && fs.isFile("$mods/$n")
            }
            // The CORE folder's mod files go along as CORE/<name> (the game-start list reads them there).
            val coreDir = fs.list(mods).firstOrNull { it.equals("CORE", ignoreCase = true) && fs.isDir("$mods/$it") }
            val coreFiles = if (coreDir == null) emptyList() else fs.list("$mods/$coreDir").filter { n ->
                val l = n.lowercase()
                !n.startsWith("._") && (l.endsWith(".mod") || l.endsWith(".js")) && fs.isFile("$mods/$coreDir/$n")
            }.map { "$coreDir/$it" }
            val modSrcs = (files + coreFiles).map { it to (BytesSrc(fs.read("$mods/$it")) as Src) }
            val loader = DesktopBuild.LOADER_FILES.associateWith { n -> assets.open("www/tn-loader-desktop/$n").use { it.readBytes() } }
            desktopStopAsked = false
            desktopRunning = true
            thread(name = "desktop-build") { runDesktopBuild(kind, arch, mods, modSrcs, loader) }
            files.size + coreFiles.size
        }

        @JavascriptInterface fun desktopCancel(): String = answer { desktopStopAsked = true; null }

        // Finished builds go to the mods folder's NestPatched again (forgets the picked output folder).
        @JavascriptInterface fun resetOutFolder(): String = answer {
            check(!desktopRunning) { "Wait for the build to finish." }
            // Keep access when the same folder is also the game, mods or TiTS folder.
            prefs.getString("tree:out", null)?.takeIf { u -> listOf("game", "mods", "wingame").none { prefs.getString("tree:$it", null) == u } }?.let { u ->
                try { contentResolver.releasePersistableUriPermission(Uri.parse(u),
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION) } catch (e: Exception) {}
            }
            prefs.edit().remove("tree:out").remove("label:out").apply()
            fs.forgetAll()
            null
        }

        // Save a copy of the last finished build wherever the person picks (Android's save screen).
        @JavascriptInterface fun saveDesktop(): String = answer {
            check(!desktopRunning) { "Wait for the build to finish." }
            val built = desktopBuilt() ?: throw IllegalStateException("The finished build isn't there any more. Build it again.")
            val name = built.getString("name")
            val type = if (name.endsWith(".zip", ignoreCase = true)) "application/zip" else "application/octet-stream"
            startPicker(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(type).putExtra(Intent.EXTRA_TITLE, name), SAVE_DESKTOP)
            null
        }

        @JavascriptInterface fun copyText(text: String): String = answer {
            (getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("NestPatcher", text))
            null
        }

        @JavascriptInterface fun toast(text: String): String = answer {
            runOnUiThread { Toast.makeText(this@MainActivity, text, Toast.LENGTH_SHORT).show() }
            null
        }
    }

    // From InstallReceiver: Android's answer to an install.
    fun installStatus(intent: Intent) {
        when (val status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                @Suppress("DEPRECATION") val confirm = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)
                if (confirm != null) startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            PackageInstaller.STATUS_SUCCESS -> event(JSONObject().put("type", "installed"))
            else -> event(JSONObject().put("type", "installFailed").put("status", status)
                .put("message", intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: ""))
        }
    }
}
