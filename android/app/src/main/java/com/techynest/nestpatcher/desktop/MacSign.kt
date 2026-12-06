// Ad-hoc signing of a Mac app inside a Tree, as `codesign --force --deep --sign -` does: every
// program and library gets a code signature (SHA-256 CodeDirectory), every bundle a
// _CodeSignature/CodeResources seal. A port of signThin / machoSign / signTree in src/export.js,
// working on files instead of whole buffers so a big Electron Framework fits in a phone's memory.
package com.techynest.nestpatcher.desktop

import java.io.File
import java.io.IOException
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.security.MessageDigest

object MacSign {
    private const val CS_MAGIC_SUPERBLOB = 0xfade0cc0.toInt()
    private const val CS_MAGIC_CODEDIRECTORY = 0xfade0c02.toInt()
    private const val CS_MAGIC_REQUIREMENTS = 0xfade0c01.toInt()
    private const val CS_MAGIC_BLOBWRAPPER = 0xfade0b01.toInt()
    private const val CS_PAGE = 4096
    private const val MH_MAGIC_64 = 0xfeedfacf.toInt()
    private const val FAT_MAGIC = 0xcafebabe.toInt()
    private const val LC_SEGMENT_64 = 0x19
    private const val LC_CODE_SIGNATURE = 0x1d

    private fun R(v: Double) = Real(v)
    private fun rule(vararg pairs: Pair<String, Any>): Map<String, Any> = linkedMapOf(*pairs)

    val RULES: Map<String, Any> = linkedMapOf(
        "^Resources/" to true,
        "^Resources/.*\\.lproj/" to rule("optional" to true, "weight" to R(1000.0)),
        "^Resources/.*\\.lproj/locversion.plist$" to rule("omit" to true, "weight" to R(1100.0)),
        "^Resources/Base\\.lproj/" to rule("weight" to R(1010.0)),
        "^version.plist$" to true,
    )
    val RULES2: Map<String, Any> = linkedMapOf(
        ".*\\.dSYM($|/)" to rule("weight" to R(11.0)),
        "^(.*/)?\\.DS_Store$" to rule("omit" to true, "weight" to R(2000.0)),
        "^(Frameworks|SharedFrameworks|PlugIns|Plug-ins|XPCServices|Helpers|MacOS|Library/(Automator|Spotlight|LoginItems))/" to
            rule("nested" to true, "weight" to R(10.0)),
        "^.*" to true,
        "^Info\\.plist$" to rule("omit" to true, "weight" to R(20.0)),
        "^PkgInfo$" to rule("omit" to true, "weight" to R(20.0)),
        "^Resources/" to rule("weight" to R(20.0)),
        "^Resources/.*\\.lproj/" to rule("optional" to true, "weight" to R(1000.0)),
        "^Resources/.*\\.lproj/locversion.plist$" to rule("omit" to true, "weight" to R(1100.0)),
        "^Resources/Base\\.lproj/" to rule("weight" to R(1010.0)),
        "^[^/]+$" to rule("nested" to true, "weight" to R(10.0)),
        "^embedded\\.provisionprofile$" to rule("nested" to true, "weight" to R(20.0)),
        "^version\\.plist$" to rule("weight" to R(20.0)),
    )
    private val regex = HashMap<String, Regex>()

    /** The matching rule with the highest weight (an empty map for `true`), or null. */
    fun ruleFor(rules: Map<String, Any>, rel: String): Map<*, *>? {
        var best: Map<*, *>? = null
        var bestWeight = -1.0
        for ((pattern, value) in rules) {
            if (!regex.getOrPut(pattern) { Regex(pattern) }.containsMatchIn(rel)) continue
            val r = if (value == true) emptyMap<String, Any>() else value as Map<*, *>
            val weight = (r["weight"] as Real?)?.value ?: 1.0
            if (weight > bestWeight) { best = r; bestWeight = weight }
        }
        return best
    }

    fun sha256(b: ByteArray): ByteArray = MessageDigest.getInstance("SHA-256").digest(b)

    /** "thin", "fat" or null from a file's first 8 bytes. */
    fun kind(head: ByteArray): String? {
        if (head.size < 8) return null
        val le = ByteBuffer.wrap(head).order(ByteOrder.LITTLE_ENDIAN)
        val be = ByteBuffer.wrap(head)
        if (le.getInt(0) == MH_MAGIC_64) return "thin"
        val count = be.getInt(4)
        if (be.getInt(0) == FAT_MAGIC && count in 1..15) return "fat"
        return null
    }

    private fun roundUp(v: Long, step: Long) = (v + step - 1) / step * step

    /** One 64-bit Mach-O (a whole file or a slice of a universal one) and how it will be signed. */
    private class Thin(val src: RandomAccessFile, val base: Long, val len: Long, ident: String, hasRes: Boolean) {
        val head: ByteArray      // the new header + load commands
        val sigOff: Long
        val datasize: Long
        val identBytes = (ident + "\u0000").toByteArray(Charsets.UTF_8)
        val nSpecial = if (hasRes) 3 else 2
        val nCode: Int
        val cdLen: Int
        val superLen: Int
        val textFileoff: Long
        val textFilesize: Long
        val filetype: Int
        val outSize get() = sigOff + datasize

        init {
            val h = ByteArray(32); src.seek(base); src.readFully(h)
            val hb = ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN)
            if (hb.getInt(0) != MH_MAGIC_64) throw IOException("not a 64-bit Mach-O program")
            filetype = hb.getInt(12)
            var ncmds = hb.getInt(16)
            var sizeofcmds = hb.getInt(20)
            val raw = ByteArray(sizeofcmds); src.readFully(raw)
            var cmds = ByteBuffer.wrap(raw).order(ByteOrder.LITTLE_ENDIAN)
            var linkedit = -1; var text = -1; var signature = -1
            var firstSection = len
            var pos = 0
            for (i in 0 until ncmds) {
                val cmd = cmds.getInt(pos); val size = cmds.getInt(pos + 4)
                if (cmd == LC_SEGMENT_64) {
                    val name = String(raw, pos + 8, 16, Charsets.ISO_8859_1).trimEnd('\u0000')
                    if (name == "__LINKEDIT") linkedit = pos else if (name == "__TEXT") text = pos
                    val nsects = cmds.getInt(pos + 64)
                    for (s in 0 until nsects) {
                        val offset = cmds.getInt(pos + 72 + s * 80 + 48).toLong() and 0xFFFFFFFFL
                        if (offset != 0L) firstSection = minOf(firstSection, offset)
                    }
                } else if (cmd == LC_CODE_SIGNATURE) signature = pos
                pos += size
            }
            if (linkedit < 0 || text < 0) throw IOException("no __LINKEDIT/__TEXT segment")
            val leVmaddr = cmds.getLong(linkedit + 24); val leVmsize = cmds.getLong(linkedit + 32)
            val leFileoff = cmds.getLong(linkedit + 40); val leFilesize = cmds.getLong(linkedit + 48)
            val off: Long
            if (signature >= 0) off = cmds.getInt(signature + 8).toLong() and 0xFFFFFFFFL
            else {
                if (32L + sizeofcmds + 16 > firstSection) throw IOException("no room in the header for a signature")
                off = roundUp(leFileoff + leFilesize, 16)
                signature = raw.size
                val grown = ByteBuffer.allocate(raw.size + 16).order(ByteOrder.LITTLE_ENDIAN)
                grown.put(raw).putInt(LC_CODE_SIGNATURE).putInt(16).putInt(off.toInt()).putInt(0)
                cmds = grown
                ncmds += 1; sizeofcmds += 16
            }
            sigOff = off
            textFileoff = cmds.getLong(text + 40); textFilesize = cmds.getLong(text + 48)
            nCode = ((sigOff + CS_PAGE - 1) / CS_PAGE).toInt()
            cdLen = 88 + identBytes.size + 32 * (nSpecial + nCode)
            superLen = 12 + 8 * 3 + cdLen + 12 + 8
            datasize = roundUp(superLen.toLong(), 16)
            cmds.putInt(signature + 8, sigOff.toInt()); cmds.putInt(signature + 12, datasize.toInt())
            val newFilesize = sigOff + datasize - leFileoff
            val vmsize = roundUp(newFilesize, 0x4000)
            cmds.putLong(linkedit + 24, leVmaddr)
            cmds.putLong(linkedit + 32, if (java.lang.Long.compareUnsigned(leVmsize, vmsize) > 0) leVmsize else vmsize)
            cmds.putLong(linkedit + 40, leFileoff)
            cmds.putLong(linkedit + 48, newFilesize)
            hb.putInt(16, ncmds); hb.putInt(20, sizeofcmds)
            head = h + cmds.array()
        }

        /** Writes the signed slice at out's position. Returns its cdhash (20 bytes). */
        fun write(out: RandomAccessFile, infoHash: ByteArray?, resHash: ByteArray?): ByteArray {
            val start = out.filePointer
            val page = ByteArray(CS_PAGE)
            val hashes = ByteArray(32 * nCode)
            val md = MessageDigest.getInstance("SHA-256")
            val codeEnd = minOf(len, sigOff)
            var at = 0L
            var n = 0
            while (at < sigOff) {
                val size = minOf(CS_PAGE.toLong(), sigOff - at).toInt()
                java.util.Arrays.fill(page, 0.toByte())
                // The code, zero-filled past its old end, with the new header on top.
                if (at < codeEnd) { src.seek(base + at); src.readFully(page, 0, minOf(size.toLong(), codeEnd - at).toInt()) }
                if (at < head.size) System.arraycopy(head, at.toInt(), page, 0, minOf(size, head.size - at.toInt()))
                out.write(page, 0, size)
                md.update(page, 0, size)
                System.arraycopy(md.digest(), 0, hashes, 32 * n, 32)
                at += size; n++
            }
            val requirements = ByteBuffer.allocate(12).putInt(CS_MAGIC_REQUIREMENTS).putInt(12).putInt(0).array()
            val cms = ByteBuffer.allocate(8).putInt(CS_MAGIC_BLOBWRAPPER).putInt(8).array()
            val special = Array(nSpecial) { ByteArray(32) }
            special[0] = infoHash ?: ByteArray(32)
            special[1] = sha256(requirements)
            if (resHash != null) special[2] = resHash
            val hashOffset = 88 + identBytes.size + 32 * nSpecial
            val cd = ByteBuffer.allocate(cdLen)
            for (v in intArrayOf(CS_MAGIC_CODEDIRECTORY, cdLen, 0x20400, 0x2, hashOffset, 88, nSpecial, nCode, sigOff.toInt())) cd.putInt(v)
            cd.put(32).put(2).put(0).put(12)
            cd.putInt(0).putInt(0).putInt(0).putInt(0).putLong(0)    // spare2, scatter, team, spare3, codeLimit64
            cd.putLong(textFileoff).putLong(textFilesize).putLong(if (filetype == 2) 1L else 0L)
            cd.put(identBytes)
            for (s in special.reversed()) cd.put(s)
            cd.put(hashes)
            if (cd.position() != cdLen) throw IOException("CodeDirectory has the wrong size")
            val directory = cd.array()
            val sb = ByteBuffer.allocate(datasize.toInt())
            sb.putInt(CS_MAGIC_SUPERBLOB).putInt(superLen).putInt(3)
            var offset = 12 + 8 * 3
            for ((slot, blob) in listOf(0 to directory, 2 to requirements, 0x10000 to cms)) {
                sb.putInt(slot).putInt(offset); offset += blob.size
            }
            sb.put(directory).put(requirements).put(cms)
            out.write(sb.array())
            if (out.filePointer - start != outSize) throw IOException("signed program has the wrong size")
            return sha256(directory).copyOf(20)
        }
    }

    /** Signs a Mach-O file (thin or universal) into a new file. Returns the cdhash (of the first slice). */
    fun signFile(input: File, output: File, ident: String, infoHash: ByteArray? = null, resHash: ByteArray? = null): ByteArray {
        RandomAccessFile(input, "r").use { src ->
            val head = ByteArray(8); src.readFully(head)
            RandomAccessFile(output, "rw").use { out ->
                out.setLength(0)
                when (kind(head)) {
                    "thin" -> return Thin(src, 0, src.length(), ident, resHash != null).write(out, infoHash, resHash)
                    "fat" -> {
                        val count = ByteBuffer.wrap(head).getInt(4)
                        val table = ByteArray(20 * count); src.readFully(table)
                        val tb = ByteBuffer.wrap(table)
                        val arches = (0 until count).map { i ->
                            intArrayOf(tb.getInt(20 * i), tb.getInt(20 * i + 4), tb.getInt(20 * i + 8), tb.getInt(20 * i + 12), tb.getInt(20 * i + 16))
                        }
                        val thins = arches.map { Thin(src, it[2].toLong() and 0xFFFFFFFFL, it[3].toLong() and 0xFFFFFFFFL, ident, resHash != null) }
                        // The slices keep their order and alignment; they grew, so later ones move.
                        var offset = arches[0][2].toLong() and 0xFFFFFFFFL
                        val where = thins.mapIndexed { i, t ->
                            offset = roundUp(offset, 1L shl arches[i][4]); val w = offset; offset += t.outSize; w
                        }
                        val fat = ByteBuffer.allocate(8 + 20 * count).putInt(FAT_MAGIC).putInt(count)
                        arches.forEachIndexed { i, a ->
                            fat.putInt(a[0]).putInt(a[1]).putInt(where[i].toInt()).putInt(thins[i].outSize.toInt()).putInt(a[4])
                        }
                        out.write(fat.array())
                        var cdhash: ByteArray? = null
                        thins.forEachIndexed { i, t ->
                            out.seek(where[i])
                            val h = t.write(out, infoHash, resHash)
                            if (cdhash == null) cdhash = h
                        }
                        out.setLength(maxOf(8L + 20 * count, offset))
                        return cdhash!!
                    }
                    else -> throw IOException("not a Mach-O file")
                }
            }
        }
    }

    /** The folder a bundle's signature lives in: Foo.app/Contents or Foo.framework/Versions/A. */
    private fun bundleBase(tree: Tree, bundle: String): String {
        if (bundle.endsWith(".framework")) {
            val current = "$bundle/Versions/Current"
            return if (tree.items.containsKey(current)) tree.resolve(current) else bundle
        }
        return "$bundle/Contents"
    }

    private fun bundleInfo(tree: Tree, bundle: String, base: String): Pair<ByteArray?, Map<*, *>> {
        val file = base + if (bundle.endsWith(".framework")) "/Resources/Info.plist" else "/Info.plist"
        val item = tree.items[file]
        if (item == null || item.kind != Tree.Kind.FILE) return Pair(null, emptyMap<String, Any>())
        val data = tree.read(file)
        return try { Pair(data, Plist.loads(data) as? Map<*, *> ?: emptyMap<String, Any>()) } catch (e: Exception) { Pair(data, emptyMap<String, Any>()) }
    }

    private fun hashes(src: Src): Pair<ByteArray, ByteArray> {
        val s1 = MessageDigest.getInstance("SHA-1"); val s2 = MessageDigest.getInstance("SHA-256")
        val buf = ByteArray(1 shl 16)
        src.open().use { s -> while (true) { val n = s.read(buf); if (n < 0) break; s1.update(buf, 0, n); s2.update(buf, 0, n) } }
        return Pair(s1.digest(), s2.digest())
    }

    private fun hex(b: ByteArray) = b.joinToString("") { "%02x".format(it.toInt() and 0xFF) }

    /** Ad-hoc signs the .app at `app` inside the tree, nested code first. Returns how many were signed. */
    fun signTree(tree: Tree, app: String, stop: () -> Unit = {}): Int {
        val allDirs = tree.dirs()
        val bundles = allDirs.filter { (it == app || it.startsWith("$app/")) && (it.endsWith(".app") || it.endsWith(".framework")) }
        val depth = bundles.associateWith { bundleBase(tree, it).split("/").size - 1 }
        val ordered = bundles.sortedWith(compareBy<String> { -depth[it]!! }.then(Plist.keyOrder))
        val cdhashes = HashMap<String, ByteArray>()
        val signedFiles = HashSet<String>()
        var signed = 0

        fun signOne(rel: String, ident: String, infoHash: ByteArray?, resHash: ByteArray?): ByteArray {
            val input = tree.materialize(rel)
            val output = tree.workFile()
            val cdhash = signFile(input, output, ident, infoHash, resHash)
            input.delete()
            tree.items[rel]!!.src = FileSrc(output)
            return cdhash
        }
        fun signLoose(rel: String) {
            if (rel in signedFiles) return
            if (kind(tree.items[rel]!!.src!!.head(8)) == null) return
            stop()
            val last = rel.substringAfterLast('/')
            cdhashes[rel] = signOne(rel, last.substringBefore('.').ifEmpty { last }, null, null)
            signedFiles.add(rel)
            signed++
        }
        fun sealOf(hash: ByteArray) = linkedMapOf("cdhash" to hash, "requirement" to "cdhash H\"${hex(hash)}\"")

        for (bundle in ordered) {
            val base = bundleBase(tree, bundle)
            val (infoData, info) = bundleInfo(tree, bundle, base)
            val last = bundle.substringAfterLast('/')
            val executable = (info["CFBundleExecutable"] as? String)?.takeIf { it.isNotEmpty() }
                ?: if (last.contains('.')) last.substring(0, last.lastIndexOf('.')) else last
            val main = base + (if (bundle.endsWith(".framework")) "/" else "/MacOS/") + executable
            val inner = ordered.filter { it != bundle && it.startsWith("$base/") }
            fun insideInner(rel: String) = inner.any { rel == it || rel.startsWith("$it/") }

            val files = LinkedHashMap<String, Any>(); val files2 = LinkedHashMap<String, Any>()
            val members = tree.items.keys.filter { it.startsWith("$base/") }.sortedWith(Plist.keyOrder)
            for (rel in members) {
                if (tree.items[rel]!!.kind == Tree.Kind.FILE && rel != main && !insideInner(rel) && !rel.contains("/_CodeSignature/"))
                    signLoose(rel)
            }
            for (rel in members) {
                val sub = rel.substring(base.length + 1)
                val item = tree.items[rel]!!
                if (item.kind == Tree.Kind.DIR || rel == main || insideInner(rel) || sub.startsWith("_CodeSignature/")) continue
                val rule2 = ruleFor(RULES2, sub) ?: emptyMap<String, Any>()
                if (rule2["omit"] == true) continue
                if (item.kind == Tree.Kind.LINK) { files2[sub] = linkedMapOf("symlink" to item.target!!); continue }
                if (rule2["nested"] == true && cdhashes.containsKey(rel)) { files2[sub] = sealOf(cdhashes[rel]!!); continue }
                stop()
                val (hash, hash2) = hashes(item.src!!)
                val entry = linkedMapOf<String, Any>("hash" to hash, "hash2" to hash2)
                if (rule2["optional"] == true) entry["optional"] = true
                files2[sub] = entry
                val rule1 = ruleFor(RULES, sub)
                if (rule1 != null && rule1["omit"] != true)
                    files[sub] = if (rule1["optional"] == true) linkedMapOf("hash" to hash, "optional" to true) else hash
            }
            for (nested in inner) {
                if (inner.any { other -> nested != other && nested.startsWith("$other/") }) continue
                cdhashes[nested]?.let { files2[nested.substring(base.length + 1)] = sealOf(it) }
            }
            val resources = Plist.dumps(linkedMapOf("files" to files, "files2" to files2, "rules" to RULES, "rules2" to RULES2))
            tree.addFile("$base/_CodeSignature/CodeResources", 0x1A4, BytesSrc(resources))
            val mainItem = tree.items[main]
            if (mainItem == null || mainItem.kind != Tree.Kind.FILE) throw IOException("missing program $main")
            val ident = (info["CFBundleIdentifier"] as? String)?.takeIf { it.isNotEmpty() } ?: executable
            stop()
            val h = signOne(main, ident, infoData?.let { sha256(it) }, sha256(resources))
            cdhashes[bundle] = h; cdhashes[main] = h
            signedFiles.add(main)
            signed++
        }
        return signed
    }
}
