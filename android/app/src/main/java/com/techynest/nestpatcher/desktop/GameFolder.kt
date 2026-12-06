// The unzipped Windows game as an EntrySource, so the builds read it like the zip. Folders are named
// with a trailing "/", files get mode 0644 and folders 0755 (a picked folder has no unix modes).
// The app fills it from Android's folder picker (SafGame.kt); fromDir() is for a folder on a PC.
package com.techynest.nestpatcher.desktop

import java.io.File
import java.io.IOException
import java.io.InputStream

class GameFolder(items: List<Item>) : EntrySource {
    /** name: path inside the picked folder, with "/" between parts (no trailing "/" for folders). */
    class Item(val name: String, val isDir: Boolean, val size: Long, val open: () -> InputStream)

    override val entries = ArrayList<ZipEntryInfo>()
    override val byName = HashMap<String, ZipEntryInfo>()
    private val openers = java.util.IdentityHashMap<ZipEntryInfo, () -> InputStream>()

    init {
        for (it in items.sortedWith { a, b -> Plist.compareUtf8(a.name, b.name) }) {
            val mode = if (it.isDir) S_IFDIR or 0x1ED else S_IFREG or 0x1A4
            val name = if (it.isDir) it.name.trimEnd('/') + "/" else it.name
            val e = ZipEntryInfo(name, 0x800, STORED, 0, 0, 0, it.size, it.size, mode.toLong() shl 16, 0x0314, -1)
            entries.add(e)
            byName[name] = e
            openers[e] = it.open
        }
    }

    override fun open(e: ZipEntryInfo): InputStream =
        (openers[e] ?: throw IOException("${e.name} is not in the game folder"))()

    override fun read(e: ZipEntryInfo): ByteArray = open(e).use { it.readBytes() }

    override fun close() {}

    companion object {
        /** Every file and folder under dir (a folder on a PC). */
        fun fromDir(dir: File): GameFolder {
            val items = ArrayList<Item>()
            fun walk(d: File, rel: String) {
                for (f in d.listFiles() ?: emptyArray()) {
                    val r = rel + f.name
                    if (f.isDirectory) { items.add(Item(r, true, 0) { throw IOException("$r is a folder") }); walk(f, "$r/") }
                    else items.add(Item(r, false, f.length()) { f.inputStream().buffered(1 shl 16) })
                }
            }
            walk(dir, "")
            return GameFolder(items)
        }
    }
}
