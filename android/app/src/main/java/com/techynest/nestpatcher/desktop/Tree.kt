// The files of an export before they are zipped or packed: relative path -> folder, file (with
// its unix mode and where its bytes come from) or symlink. Like StagedTree in src/export.js, but
// a file's bytes stay where they are (in a zip, in app.asar, in memory) until they are written.
package com.techynest.nestpatcher.desktop

import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.RandomAccessFile

/** Where a file's bytes come from. */
abstract class Src {
    abstract fun open(): InputStream
    /** The first n bytes (fewer when the file is shorter). */
    fun head(n: Int): ByteArray = open().use { s ->
        val b = ByteArray(n); var got = 0
        while (got < n) { val k = s.read(b, got, n - got); if (k < 0) break; got += k }
        b.copyOf(got)
    }
    fun readAll(): ByteArray = open().use { it.readBytes() }
}

class BytesSrc(val data: ByteArray) : Src() { override fun open(): InputStream = data.inputStream() }
class FileSrc(val file: File) : Src() { override fun open(): InputStream = file.inputStream().buffered(1 shl 16) }
class ZipSrc(val zip: EntrySource, val entry: ZipEntryInfo) : Src() { override fun open(): InputStream = zip.open(entry) }

/** Part of a file (a file inside app.asar). */
class SliceSrc(val file: File, val offset: Long, val size: Long) : Src() {
    override fun open(): InputStream {
        val raf = RandomAccessFile(file, "r")
        raf.seek(offset)
        return object : InputStream() {
            var left = size
            override fun read(): Int = if (left <= 0) -1 else raf.read().also { if (it >= 0) left-- }
            override fun read(b: ByteArray, off: Int, len: Int): Int {
                if (left <= 0) return -1
                val n = raf.read(b, off, minOf(len.toLong(), left).toInt())
                if (n < 0) throw IOException("app.asar ended early")
                left -= n
                return n
            }
            override fun close() = raf.close()
        }.buffered(1 shl 16)
    }
}

class Tree(val work: File) {
    enum class Kind { DIR, FILE, LINK }
    class Item(val kind: Kind, val mode: Int, var src: Src? = null, val target: String? = null)

    val items = LinkedHashMap<String, Item>()
    private var count = 0

    fun addDir(rel: String, mode: Int = S_IFDIR or 0x1ED) { items[rel.trimEnd('/')] = Item(Kind.DIR, mode) }
    fun addLink(rel: String, target: String) { items[rel] = Item(Kind.LINK, S_IFLNK or 0x1ED, target = target) }
    fun addFile(rel: String, mode: Int, src: Src) {
        items[rel] = Item(Kind.FILE, S_IFREG or ((mode and 0xFFF).takeIf { it != 0 } ?: 0x1A4), src)
    }

    /** A new file in the work folder. */
    fun workFile(): File { count++; return File(work, count.toString()) }

    /** The item's bytes as a file of its own (copied out once), for random access. */
    fun materialize(rel: String): File {
        val item = items[rel] ?: throw IOException("missing $rel")
        (item.src as? FileSrc)?.let { if (it.file.parentFile == work) return it.file }
        val f = workFile()
        item.src!!.open().use { s -> f.outputStream().use { s.copyTo(it, 1 shl 16) } }
        item.src = FileSrc(f)
        return f
    }

    fun read(rel: String): ByteArray = items[rel]!!.src!!.readAll()

    fun dirs(): Set<String> {
        val found = HashSet<String>()
        for ((rel, item) in items) if (item.kind == Kind.DIR) found.add(rel)
        for (rel in items.keys) {
            var at = rel.indexOf('/')
            while (at >= 0) { found.add(rel.substring(0, at)); at = rel.indexOf('/', at + 1) }
        }
        return found
    }

    /** Follows symlinks inside the tree (e.g. Versions/Current -> A). */
    fun resolve(rel: String): String {
        var parts = ArrayDeque(rel.split("/"))
        var done = ArrayList<String>()
        var hops = 0
        while (parts.isNotEmpty()) {
            done.add(parts.removeFirst())
            val item = items[done.joinToString("/")]
            if (item != null && item.kind == Kind.LINK) {
                if (++hops > 40) throw IOException("symlink loop at $rel")
                val target = item.target!!
                val base = if (target.startsWith("/")) emptyList() else done.dropLast(1)
                val joined = (base + target).joinToString("/").split("/").filter { it.isNotEmpty() && it != "." } + parts
                val cleaned = ArrayList<String>()
                for (part in joined) {
                    if (part != "..") cleaned.add(part)
                    else if (cleaned.isNotEmpty()) cleaned.removeAt(cleaned.size - 1)
                    else throw IOException("symlink leaves the app at $rel")
                }
                parts = ArrayDeque(cleaned)
                done = ArrayList()
            }
        }
        return done.joinToString("/")
    }

    /** All folders first, then every file and link, each sorted by name (as src/export.js writes). */
    fun writeZip(w: ZipOut, prefix: String, stop: () -> Unit = {}) {
        for (rel in dirs().sortedWith(Plist.keyOrder)) w.add("$prefix$rel/", null, S_IFDIR or 0x1ED)
        for (rel in items.keys.sortedWith(Plist.keyOrder)) {
            stop()
            val item = items[rel]!!
            when (item.kind) {
                Kind.LINK -> w.add(prefix + rel, item.target!!.toByteArray(Charsets.UTF_8), item.mode)
                Kind.FILE -> item.src!!.open().use { w.add(prefix + rel, it, item.mode) }
                Kind.DIR -> {}
            }
        }
    }
}
