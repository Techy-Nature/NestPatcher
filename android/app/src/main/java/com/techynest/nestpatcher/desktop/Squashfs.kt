// A SquashFS 4.0 image (gzip, 128 KiB blocks, no fragments, no xattrs, all owned by root), which
// is what an AppImage's runtime mounts. A port of packSquashfs in src/export.js that packs a Tree
// instead of a folder, so symlinks and program permissions survive on Android storage.
package com.techynest.nestpatcher.desktop

import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.zip.Deflater

object Squashfs {
    private const val BLOCK = 128 * 1024
    private const val META = 8192

    /** Python's zlib.compress(data, level) (zlib header included). */
    fun zlibCompress(data: ByteArray, off: Int, len: Int, level: Int): ByteArray {
        val d = Deflater(level)
        try {
            d.setInput(data, off, len)
            d.finish()
            val out = ByteArrayOutputStream(maxOf(64, len / 2))
            val buf = ByteArray(32 * 1024)
            while (!d.finished()) { val n = d.deflate(buf); out.write(buf, 0, n) }
            return out.toByteArray()
        } finally { d.end() }
    }

    private class Meta {
        val out = ByteArrayOutputStream()
        var pending = ByteArrayOutputStream()
        fun position() = Pair(out.size().toLong(), pending.size())
        fun write(data: ByteArray) {
            pending.write(data)
            while (pending.size() >= META) {
                val all = pending.toByteArray()
                flush(all, 0, META)
                pending = ByteArrayOutputStream().also { it.write(all, META, all.size - META) }
            }
        }
        private fun flush(b: ByteArray, off: Int, len: Int) {
            val packed = zlibCompress(b, off, len, 9)
            val head = if (packed.size < len) packed.size else len or 0x8000
            out.write(head and 0xFF); out.write((head shr 8) and 0xFF)
            if (packed.size < len) out.write(packed) else out.write(b, off, len)
        }
        fun finish(): ByteArray {
            if (pending.size() > 0) { val all = pending.toByteArray(); flush(all, 0, all.size); pending = ByteArrayOutputStream() }
            return out.toByteArray()
        }
    }

    private class Entry(val rel: String, val name: ByteArray, val kind: Tree.Kind, val mode: Int, val parent: Int?) {
        val children = ArrayList<Int>()
    }

    private fun le(n: Int) = ByteBuffer.allocate(n).order(ByteOrder.LITTLE_ENDIAN)

    private fun compareBytes(x: ByteArray, y: ByteArray): Int {
        for (i in 0 until minOf(x.size, y.size)) {
            val c = (x[i].toInt() and 0xFF) - (y[i].toInt() and 0xFF)
            if (c != 0) return c
        }
        return x.size - y.size
    }

    /**
     * Packs the tree into dest. executables: names that get mode 755 whatever their mode.
     * report(line): progress. stop(): throws to cancel.
     */
    fun pack(tree: Tree, dest: File, executables: Set<String>, mtime: Long = 1767225600L,
             report: (String) -> Unit = {}, stop: () -> Unit = {}) {
        // The folder structure, every name's children sorted by bytes.
        val childNames = HashMap<String, MutableList<String>>()
        for (rel in tree.dirs()) if (rel.isNotEmpty()) childNames.getOrPut(rel.substringBeforeLast('/', "")) { ArrayList() }.add(rel)
        for ((rel, item) in tree.items) if (item.kind != Tree.Kind.DIR) childNames.getOrPut(rel.substringBeforeLast('/', "")) { ArrayList() }.add(rel)
        val dirSet = tree.dirs()
        val entries = ArrayList<Entry>()
        fun visit(rel: String, parent: Int?): Int {
            val index = entries.size
            val e = Entry(rel, rel.substringAfterLast('/').toByteArray(Charsets.UTF_8), Tree.Kind.DIR, 0x1ED, parent)
            entries.add(e)
            val kids = (childNames[rel] ?: emptyList<String>()).sortedWith { a, b ->
                compareBytes(a.substringAfterLast('/').toByteArray(Charsets.UTF_8), b.substringAfterLast('/').toByteArray(Charsets.UTF_8))
            }
            for (child in kids) {
                val name = child.substringAfterLast('/')
                if (child in dirSet) { e.children.add(visit(child, index)); continue }
                val item = tree.items[child]!!
                e.children.add(entries.size)
                if (item.kind == Tree.Kind.LINK) entries.add(Entry(child, name.toByteArray(Charsets.UTF_8), Tree.Kind.LINK, 0x1FF, index))
                else {
                    val mode = if (name in executables || item.mode and 0x49 != 0) 0x1ED else 0x1A4
                    entries.add(Entry(child, name.toByteArray(Charsets.UTF_8), Tree.Kind.FILE, mode, index))
                }
            }
            return index
        }
        visit("", null)

        val count = entries.size
        fun number(i: Int) = i + 1
        val inodes = Meta(); val dirs = Meta()
        val refs = HashMap<Int, Long>()
        fun refBlock(ref: Long) = ref / 65536
        RandomAccessFile(dest, "rw").use { out ->
            out.setLength(0)
            out.write(ByteArray(96))
            var dataPos = 96L
            fun write(b: ByteArray, off: Int = 0, len: Int = b.size) { out.write(b, off, len); dataPos += len }
            val order = ArrayList<Int>()
            fun post(i: Int) {
                for (c in entries[i].children) if (entries[c].kind == Tree.Kind.DIR) post(c) else order.add(c)
                order.add(i)
            }
            post(0)
            val chunk = ByteArray(BLOCK)
            var readTotal = 0L
            var nextReport = 25L shl 20
            for (index in order) {
                val e = entries[index]
                val (block, offset) = inodes.position()
                refs[index] = block * 65536 + offset
                fun head(type: Int) = le(16).putShort(type.toShort()).putShort(e.mode.toShort()).putShort(0).putShort(0)
                    .putInt(mtime.toInt()).putInt(number(index)).array()
                when (e.kind) {
                    Tree.Kind.FILE -> {
                        stop()
                        val start = dataPos
                        val sizes = ArrayList<Int>()
                        var size = 0L
                        tree.items[e.rel]!!.src!!.open().use { s ->
                            while (true) {
                                var got = 0
                                while (got < BLOCK) { val n = s.read(chunk, got, BLOCK - got); if (n < 0) break; got += n }
                                if (got == 0) break
                                size += got; readTotal += got
                                if (readTotal >= nextReport) { report("  packed ${readTotal shr 20} MB..."); nextReport += 25L shl 20 }
                                val packed = zlibCompress(chunk, 0, got, 6)
                                if (packed.size < got) { write(packed); sizes.add(packed.size) }
                                else { write(chunk, 0, got); sizes.add(got or 0x1000000) }
                                if (got < BLOCK) break
                            }
                        }
                        if (size >= 1L shl 32 || start >= 1L shl 32) throw IOException("file too big for the built-in packer: ${e.rel}")
                        val b = le(16 + 16 + 4 * sizes.size)
                        b.put(head(2)).putInt(start.toInt()).putInt(-1).putInt(0).putInt(size.toInt())
                        for (s in sizes) b.putInt(s)
                        inodes.write(b.array())
                    }
                    Tree.Kind.LINK -> {
                        val target = tree.items[e.rel]!!.target!!.toByteArray(Charsets.UTF_8)
                        inodes.write(le(24 + target.size).put(head(3)).putInt(1).putInt(target.size).put(target).array())
                    }
                    Tree.Kind.DIR -> {
                        val (listingBlock, listingOffset) = dirs.position()
                        val listing = ByteArrayOutputStream()
                        var run = ArrayList<Int>()
                        fun flushRun() {
                            if (run.isEmpty()) return
                            val baseNumber = number(run[0])
                            listing.write(le(12).putInt(run.size - 1).putInt(refBlock(refs[run[0]]!!).toInt()).putInt(baseNumber).array())
                            for (child in run) {
                                val c = entries[child]
                                val kind = when (c.kind) { Tree.Kind.DIR -> 1; Tree.Kind.FILE -> 2; Tree.Kind.LINK -> 3 }
                                listing.write(le(8).putShort((refs[child]!! % 65536).toInt().toShort())
                                    .putShort((number(child) - baseNumber).toShort()).putShort(kind.toShort())
                                    .putShort((c.name.size - 1).toShort()).array())
                                listing.write(c.name)
                            }
                            run = ArrayList()
                        }
                        for (child in e.children) {
                            if (run.isNotEmpty() && (run.size == 256 || refBlock(refs[child]!!) != refBlock(refs[run[0]]!!) ||
                                    Math.abs(number(child) - number(run[0])) > 32767)) flushRun()
                            run.add(child)
                        }
                        flushRun()
                        val listingBytes = listing.toByteArray()
                        dirs.write(listingBytes)
                        val subdirs = e.children.count { entries[it].kind == Tree.Kind.DIR }
                        val parentNumber = if (e.parent != null) number(e.parent) else count + 1
                        if (listingBytes.size + 3 > 0xFFFF) throw IOException("folder too big for the built-in packer: ${e.rel}")
                        inodes.write(le(32).put(head(1)).putInt(listingBlock.toInt()).putInt(2 + subdirs)
                            .putShort((listingBytes.size + 3).toShort()).putShort(listingOffset.toShort()).putInt(parentNumber).array())
                    }
                }
            }
            val inodeTable = inodes.finish()
            val dirTable = dirs.finish()
            val inodeStart = dataPos
            write(inodeTable)
            val dirStart = inodeStart + inodeTable.size
            write(dirTable)
            val ids = Meta(); ids.write(le(4).putInt(0).array())
            val idBlockStart = dirStart + dirTable.size
            write(ids.finish())
            val idTableStart = dataPos
            write(le(8).putLong(idBlockStart).array())
            val used = dataPos
            write(ByteArray(((4096 - used % 4096) % 4096).toInt()))
            val sb = le(96)
            sb.putInt(0x73717368).putInt(count).putInt(mtime.toInt()).putInt(BLOCK).putInt(0)
            sb.putShort(1).putShort(17).putShort((0x0010 or 0x0200).toShort()).putShort(1).putShort(4).putShort(0)
            for (v in longArrayOf(refs[0]!!, used, idTableStart, -1L, inodeStart, dirStart, -1L, -1L)) sb.putLong(v)
            out.seek(0)
            out.write(sb.array())
        }
    }
}
