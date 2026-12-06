// The game's icon for the exports: the biggest icon inside TiTS.exe as a PNG, and a one-image .icns
// for the Mac app. A port of exeIconPng / makePng / icnsFromPng in src/export.js.
package com.techynest.nestpatcher.desktop

import java.io.ByteArrayOutputStream
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.zip.CRC32

object Icons {
    private val PNG = byteArrayOf(0x89.toByte(), 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)

    fun isPng(b: ByteArray) = b.size >= 8 && b.copyOf(8).contentEquals(PNG)

    fun pngSize(b: ByteArray): Pair<Int, Int> {
        if (b.size < 24 || !isPng(b) || String(b, 12, 4, Charsets.ISO_8859_1) != "IHDR") return Pair(0, 0)
        val bb = ByteBuffer.wrap(b)
        return Pair(bb.getInt(16), bb.getInt(20))
    }

    fun makePng(width: Int, height: Int, rows: List<ByteArray>): ByteArray {
        val out = ByteArrayOutputStream()
        out.write(PNG)
        fun chunk(kind: String, body: ByteArray) {
            val typed = kind.toByteArray(Charsets.ISO_8859_1) + body
            out.write(ByteBuffer.allocate(4).putInt(body.size).array())
            out.write(typed)
            out.write(ByteBuffer.allocate(4).putInt(CRC32().apply { update(typed) }.value.toInt()).array())
        }
        val raw = ByteArrayOutputStream()
        for (row in rows) { raw.write(0); raw.write(row) }
        val r = raw.toByteArray()
        chunk("IHDR", ByteBuffer.allocate(13).putInt(width).putInt(height).put(8).put(6).put(0).put(0).put(0).array())
        chunk("IDAT", Squashfs.zlibCompress(r, 0, r.size, 9))
        chunk("IEND", ByteArray(0))
        return out.toByteArray()
    }

    /** A 32-bit icon bitmap (BGRA, bottom-up) as a PNG, or null. */
    fun dibToPng(blob: ByteArray): ByteArray? {
        if (blob.size < 16) return null
        val b = ByteBuffer.wrap(blob).order(ByteOrder.LITTLE_ENDIAN)
        val header = b.getInt(0); val width = b.getInt(4); val height = b.getInt(8) / 2
        val bits = b.getShort(14).toInt() and 0xFFFF
        if (header < 40 || bits != 32 || width <= 0 || height <= 0) return null
        val stride = width * 4
        if (blob.size < header + stride * height) return null
        val rows = (height - 1 downTo 0).map { y ->
            val row = blob.copyOfRange(header + y * stride, header + (y + 1) * stride)
            var x = 0
            while (x < row.size) { val t = row[x]; row[x] = row[x + 2]; row[x + 2] = t; x += 4 }
            row
        }
        return makePng(width, height, rows)
    }

    /** The biggest icon inside a Windows .exe, as PNG bytes, or null. */
    fun exeIconPng(exe: File): ByteArray? = try {
        RandomAccessFile(exe, "r").use { f ->
            fun bytes(at: Long, n: Int): ByteBuffer {
                val b = ByteArray(n); f.seek(at); f.readFully(b)
                return ByteBuffer.wrap(b).order(ByteOrder.LITTLE_ENDIAN)
            }
            fun u16(at: Long) = bytes(at, 2).getShort(0).toInt() and 0xFFFF
            fun u32(at: Long) = bytes(at, 4).getInt(0).toLong() and 0xFFFFFFFFL
            if (u16(0) != 0x5A4D) return null
            val pe = u32(0x3c)
            if (u32(pe) != 0x4550L) return null
            val sections = u16(pe + 6); val optionalSize = u16(pe + 20)
            val optional = pe + 24
            val directory = optional + if (u16(optional) == 0x20b) 112 else 96
            val resourceRva = u32(directory + 16)
            val table = optional + optionalSize
            fun offset(rva: Long): Long? {
                for (i in 0 until sections) {
                    val at = table + 40L * i + 8
                    val vsize = u32(at); val vaddr = u32(at + 4); val rawsize = u32(at + 8); val rawptr = u32(at + 12)
                    if (rva >= vaddr && rva < vaddr + maxOf(vsize, rawsize)) return rva - vaddr + rawptr
                }
                return null
            }
            val base = offset(resourceRva)
            if (resourceRva == 0L || base == null) return null
            fun entries(at: Long): List<Pair<Long, Long>> {
                val n = u16(base + at + 12) + u16(base + at + 14)
                return (0 until n).map { Pair(u32(base + at + 16 + 8L * it), u32(base + at + 20 + 8L * it)) }
            }
            var best: ByteArray? = null
            for ((ident, sub) in entries(0)) {
                if (ident != 3L || sub and 0x80000000L == 0L) continue      // 3 = RT_ICON
                for ((_, icon) in entries(sub and 0x7fffffffL)) {
                    if (icon and 0x80000000L == 0L) continue
                    for ((_, leaf) in entries(icon and 0x7fffffffL)) {
                        if (leaf and 0x80000000L != 0L) continue
                        val rva = u32(base + leaf); val size = u32(base + leaf + 4)
                        val start = offset(rva) ?: continue
                        if (size <= 0 || size > (16 shl 20) || start + size > f.length()) continue
                        val blob = ByteArray(size.toInt()).also { f.seek(start); f.readFully(it) }
                        val png = try { if (isPng(blob)) blob else dibToPng(blob) } catch (e: Exception) { null }
                        if (png != null && (best == null || pngSize(png).first > pngSize(best!!).first)) best = png
                    }
                }
            }
            best
        }
    } catch (e: Exception) { null }

    /** A one-image .icns from a square 16-1024 px PNG, or null. */
    fun icnsFromPng(png: ByteArray): ByteArray? {
        val kinds = mapOf(16 to "icp4", 32 to "icp5", 64 to "icp6", 128 to "ic07", 256 to "ic08", 512 to "ic09", 1024 to "ic10")
        val (w, h) = pngSize(png)
        val kind = kinds[w] ?: return null
        if (w != h) return null
        val body = kind.toByteArray(Charsets.ISO_8859_1) + ByteBuffer.allocate(4).putInt(8 + png.size).array() + png
        return "icns".toByteArray(Charsets.ISO_8859_1) + ByteBuffer.allocate(4).putInt(8 + body.size).array() + body
    }
}
