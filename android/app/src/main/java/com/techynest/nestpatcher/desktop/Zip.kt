// Zip reading and writing for the desktop builds (Windows zip, Mac app zip, Electron downloads).
// Plain JVM code (no Android classes), so it is tested on a PC too (see android/desktop-test).
// Works like src/zip.js: unix modes in the external attributes, symlinks stored with their
// target as data, zip64 read and written only when needed.
package com.techynest.nestpatcher.desktop

import java.io.EOFException
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.channels.FileChannel
import java.util.zip.CRC32
import java.util.zip.Deflater
import java.util.zip.Inflater
import java.util.zip.InflaterInputStream

const val S_IFMT = 0xF000
const val S_IFDIR = 0x4000
const val S_IFREG = 0x8000
const val S_IFLNK = 0xA000

private const val LOCAL = 0x04034b50
private const val CENTRAL = 0x02014b50
private const val END = 0x06054b50
private const val END64 = 0x06064b50
private const val LOC64 = 0x07064b50
const val STORED = 0
const val DEFLATED = 8

class ZipEntryInfo(
    val name: String, val flags: Int, val method: Int, val time: Int, val date: Int, val crc: Long,
    val csize: Long, val usize: Long, val externalAttr: Long, val madeBy: Int, val offset: Long,
) {
    val mode: Int get() = ((externalAttr ushr 16) and 0xFFFF).toInt()
    val isDir: Boolean get() = name.endsWith("/")
    val isLink: Boolean get() = (mode and S_IFMT) == S_IFLNK
}

/** A positional InputStream over part of a channel. */
private class ChannelSlice(private val ch: FileChannel, private var pos: Long, private var left: Long) : InputStream() {
    override fun read(): Int {
        val one = ByteArray(1)
        return if (read(one, 0, 1) <= 0) -1 else one[0].toInt() and 0xFF
    }

    override fun read(b: ByteArray, off: Int, len: Int): Int {
        if (left <= 0) return -1
        val n = ch.read(ByteBuffer.wrap(b, off, minOf(len.toLong(), left).toInt()), pos)
        if (n <= 0) throw EOFException("zip ended early")
        pos += n; left -= n
        return n
    }
}

/** Reads a zip from a seekable channel (a file, or an Android document opened read-only). */
/** Files listed like a zip's entries: a zip (ZipIn) or a folder (GameFolder). */
interface EntrySource : AutoCloseable {
    val entries: List<ZipEntryInfo>
    val byName: Map<String, ZipEntryInfo>
    /** The entry's contents, as a stream. */
    fun open(e: ZipEntryInfo): InputStream
    fun read(e: ZipEntryInfo): ByteArray
}

class ZipIn(private val ch: FileChannel) : EntrySource {
    override val entries = ArrayList<ZipEntryInfo>()
    override val byName = HashMap<String, ZipEntryInfo>()

    constructor(file: File) : this(RandomAccessFile(file, "r").channel)

    init { readDirectory() }

    private fun bytes(pos: Long, len: Int): ByteBuffer {
        val b = ByteBuffer.allocate(len).order(ByteOrder.LITTLE_ENDIAN)
        var at = pos
        while (b.hasRemaining()) {
            val n = ch.read(b, at)
            if (n <= 0) throw IOException("zip ended early")
            at += n
        }
        b.flip()
        return b
    }

    private fun u16(b: ByteBuffer, at: Int) = b.getShort(at).toInt() and 0xFFFF
    private fun u32(b: ByteBuffer, at: Int) = b.getInt(at).toLong() and 0xFFFFFFFFL

    private fun readDirectory() {
        val size = ch.size()
        val tailLen = minOf(size, 65557L).toInt()
        val tail = bytes(size - tailLen, tailLen)
        var at = -1
        for (i in tailLen - 22 downTo 0) if (tail.getInt(i) == END) { at = i; break }
        if (at < 0) throw IOException("not a zip file")
        var count = u16(tail, at + 10).toLong()
        var cdSize = u32(tail, at + 12)
        var cdStart = u32(tail, at + 16)
        val endPos = size - tailLen + at
        if ((count == 0xFFFFL || cdStart == 0xFFFFFFFFL) && endPos >= 20) {
            val loc = bytes(endPos - 20, 20)
            if (loc.getInt(0) == LOC64) {
                val e64 = bytes(loc.getLong(8), 56)
                if (e64.getInt(0) == END64) { count = e64.getLong(32); cdSize = e64.getLong(40); cdStart = e64.getLong(48) }
            }
        }
        if (cdSize > Int.MAX_VALUE) throw IOException("zip directory too big")
        val cd = bytes(cdStart, cdSize.toInt())
        var p = 0
        for (i in 0 until count) {
            if (cd.getInt(p) != CENTRAL) throw IOException("bad zip directory")
            val flags = u16(cd, p + 8)
            val nameLen = u16(cd, p + 28); val extraLen = u16(cd, p + 30); val commentLen = u16(cd, p + 32)
            val nameBytes = ByteArray(nameLen).also { cd.position(p + 46); cd.get(it) }
            var usize = u32(cd, p + 24); var csize = u32(cd, p + 20); var offset = u32(cd, p + 42)
            var x = p + 46 + nameLen
            val extraEnd = x + extraLen
            while (x + 4 <= extraEnd) {
                val id = u16(cd, x); val len = u16(cd, x + 2)
                if (id == 1) {
                    var q = x + 4
                    if (usize == 0xFFFFFFFFL) { usize = cd.getLong(q); q += 8 }
                    if (csize == 0xFFFFFFFFL) { csize = cd.getLong(q); q += 8 }
                    if (offset == 0xFFFFFFFFL) { offset = cd.getLong(q) }
                }
                x += 4 + len
            }
            val name = if (flags and 0x800 != 0) String(nameBytes, Charsets.UTF_8) else String(nameBytes, Charsets.ISO_8859_1)
            val e = ZipEntryInfo(name, flags, u16(cd, p + 10), u16(cd, p + 12), u16(cd, p + 14), u32(cd, p + 16),
                csize, usize, u32(cd, p + 38), u16(cd, p + 4), offset)
            entries.add(e)
            byName[name] = e
            p += 46 + nameLen + extraLen + commentLen
        }
    }

    fun dataStart(e: ZipEntryInfo): Long {
        val h = bytes(e.offset, 30)
        if (h.getInt(0) != LOCAL) throw IOException("bad local header for ${e.name}")
        return e.offset + 30 + u16(h, 26) + u16(h, 28)
    }

    /** The entry's stored (maybe compressed) bytes, as a stream. */
    fun rawStream(e: ZipEntryInfo): InputStream = ChannelSlice(ch, dataStart(e), e.csize)

    /** The entry's contents, as a stream. */
    override fun open(e: ZipEntryInfo): InputStream = when (e.method) {
        STORED -> rawStream(e)
        DEFLATED -> object : InflaterInputStream(rawStream(e), Inflater(true), 65536) {
            override fun close() { super.close(); inf.end() }
        }
        else -> throw IOException("unsupported compression ${e.method} for ${e.name}")
    }

    override fun read(e: ZipEntryInfo): ByteArray {
        if (e.usize > Int.MAX_VALUE - 16) throw IOException("${e.name} is too big to read at once")
        val out = ByteArray(e.usize.toInt())
        open(e).use { s ->
            var got = 0
            while (got < out.size) { val n = s.read(out, got, out.size - got); if (n < 0) break; got += n }
            if (got != out.size || s.read() != -1) throw IOException("damaged zip entry: ${e.name}")
        }
        val crc = CRC32().apply { update(out) }.value
        if (crc != e.crc) throw IOException("damaged zip entry: ${e.name}")
        return out
    }

    fun read(name: String): ByteArray = read(byName[name] ?: throw IOException("no $name in the zip"))

    override fun close() = ch.close()
}

/** [year, month, day, hour, minute, second] as DOS (time, date). */
fun dosTime(dt: IntArray): Pair<Int, Int> =
    Pair((dt[3] shl 11) or (dt[4] shl 5) or (dt[5] shr 1), ((maxOf(dt[0], 1980) - 1980) shl 9) or (dt[1] shl 5) or dt[2])

/** Writes a zip file. Entries are deflated at level 6 unless stored. */
class ZipOut(file: File) : AutoCloseable {
    private val raf = RandomAccessFile(file, "rw").also { it.setLength(0) }
    private var pos = 0L
    private class Central(val name: ByteArray, val flags: Int, val method: Int, val t: Int, val d: Int, val crc: Long,
                          val csize: Long, val usize: Long, val externalAttr: Long, val madeBy: Int, val offset: Long)
    private val central = ArrayList<Central>()
    private val buf = ByteArray(1 shl 16)
    val count get() = central.size

    private fun write(b: ByteArray, off: Int = 0, len: Int = b.size) { raf.write(b, off, len); pos += len }

    private fun le(size: Int) = ByteBuffer.allocate(size).order(ByteOrder.LITTLE_ENDIAN)

    private fun localHeader(name: ByteArray, flags: Int, method: Int, t: Int, d: Int, crc: Long, csize: Long, usize: Long): ByteArray {
        val h = le(30)
        h.putInt(LOCAL).putShort(20).putShort(flags.toShort()).putShort(method.toShort()).putShort(t.toShort()).putShort(d.toShort())
        h.putInt(crc.toInt()).putInt(csize.toInt()).putInt(usize.toInt()).putShort(name.size.toShort()).putShort(0)
        return h.array()
    }

    private fun begin(name: String): Triple<ByteArray, Int, Long> {
        val nameBytes = name.toByteArray(Charsets.UTF_8)
        val flags = if (name.any { it.code > 0x7F }) 0x800 else 0
        return Triple(nameBytes, flags, pos)
    }

    private fun externalAttr(name: String, mode: Int): Long {
        var attr = (mode.toLong() and 0xFFFF) shl 16
        if (name.endsWith("/")) attr = attr or 0x10
        return attr
    }

    /** Adds an entry from a stream. mode: unix mode (default file 0644, "dir/" 0755). */
    fun add(name: String, input: InputStream?, mode: Int? = null, dateTime: IntArray = ZIP_DATE, store: Boolean = false) {
        val isDirName = name.endsWith("/")
        val m = mode ?: if (isDirName) S_IFDIR or 0x1ED else S_IFREG or 0x1A4
        val isLink = (m and S_IFMT) == S_IFLNK
        val (nameBytes, flags, offset) = begin(name)
        val (t, d) = dosTime(dateTime)
        write(localHeader(nameBytes, flags, STORED, t, d, 0, 0, 0))
        write(nameBytes)
        val crc = CRC32()
        var usize = 0L
        var csize = 0L
        var method = STORED
        if (input != null) {
            if (store || isDirName || isLink) {
                while (true) {
                    val n = input.read(buf); if (n < 0) break
                    crc.update(buf, 0, n); write(buf, 0, n); usize += n; csize += n
                }
            } else {
                val deflater = Deflater(6, true)
                val out = ByteArray(1 shl 16)
                try {
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        if (n == 0) continue
                        crc.update(buf, 0, n); usize += n
                        deflater.setInput(buf, 0, n)
                        while (!deflater.needsInput()) { val k = deflater.deflate(out); write(out, 0, k); csize += k }
                    }
                    deflater.finish()
                    while (!deflater.finished()) { val k = deflater.deflate(out); write(out, 0, k); csize += k }
                } finally { deflater.end() }
                method = DEFLATED
                if (usize == 0L) {
                    // An empty file is stored, as Python and src/zip.js do.
                    raf.seek(offset + 30 + nameBytes.size); pos = offset + 30 + nameBytes.size; csize = 0
                    raf.setLength(pos)
                    method = STORED
                }
            }
        }
        if (usize >= 0xFFFFFFFFL || csize >= 0xFFFFFFFFL) throw IOException("$name is too big for this zip writer")
        val end = pos
        raf.seek(offset)
        raf.write(localHeader(nameBytes, flags, method, t, d, crc.value, csize, usize))
        raf.seek(end)
        central.add(Central(nameBytes, flags, method, t, d, crc.value, csize, usize, externalAttr(name, m), 0x0314, offset))
    }

    fun add(name: String, data: ByteArray, mode: Int? = null, dateTime: IntArray = ZIP_DATE) =
        add(name, data.inputStream(), mode, dateTime)

    /** Copies an entry of another zip as it is (compressed bytes untouched). */
    fun addRaw(source: ZipIn, e: ZipEntryInfo) {
        val nameBytes = e.name.toByteArray(if (e.flags and 0x800 != 0) Charsets.UTF_8 else Charsets.ISO_8859_1)
        val offset = pos
        val flags = e.flags and 0x8.inv()
        if (e.csize >= 0xFFFFFFFFL || e.usize >= 0xFFFFFFFFL) throw IOException("${e.name} is too big for this zip writer")
        write(localHeader(nameBytes, flags, e.method, e.time, e.date, e.crc, e.csize, e.usize))
        write(nameBytes)
        source.rawStream(e).use { s -> while (true) { val n = s.read(buf); if (n < 0) break; write(buf, 0, n) } }
        central.add(Central(nameBytes, flags, e.method, e.time, e.date, e.crc, e.csize, e.usize, e.externalAttr, e.madeBy, offset))
    }

    override fun close() {
        val start = pos
        for (c in central) {
            val big = c.offset >= 0xFFFFFFFFL
            val h = le(46)
            h.putInt(CENTRAL).putShort(c.madeBy.toShort()).putShort((if (big) 45 else 20).toShort()).putShort(c.flags.toShort())
            h.putShort(c.method.toShort()).putShort(c.t.toShort()).putShort(c.d.toShort()).putInt(c.crc.toInt())
            h.putInt(c.csize.toInt()).putInt(c.usize.toInt()).putShort(c.name.size.toShort())
            h.putShort((if (big) 12 else 0).toShort()).putShort(0).putShort(0).putShort(0)
            h.putInt(c.externalAttr.toInt()).putInt(if (big) -1 else c.offset.toInt())
            write(h.array()); write(c.name)
            if (big) write(le(12).putShort(1).putShort(8).putLong(c.offset).array())
        }
        val size = pos - start
        val n = central.size.toLong()
        if (n >= 0xFFFF || start >= 0xFFFFFFFFL || size >= 0xFFFFFFFFL) {
            val at64 = pos
            write(le(56).putInt(END64).putLong(44).putShort(45).putShort(45).putInt(0).putInt(0)
                .putLong(n).putLong(n).putLong(size).putLong(start).array())
            write(le(20).putInt(LOC64).putInt(0).putLong(at64).putInt(1).array())
        }
        write(le(22).putInt(END).putShort(0).putShort(0).putShort(minOf(n, 0xFFFF).toInt().toShort())
            .putShort(minOf(n, 0xFFFF).toInt().toShort()).putInt(minOf(size, 0xFFFFFFFFL).toInt())
            .putInt(minOf(start, 0xFFFFFFFFL).toInt()).putShort(0).array())
        raf.close()
    }
}

/** Every entry of an exported zip gets this date, so two builds of the same game are the same. */
val ZIP_DATE = intArrayOf(2026, 1, 1, 0, 0, 0)
