// Reads Electron's app.asar (the game's files packed into one file), for a TiTS download that
// ships the game that way. Files marked "unpacked" live in app.asar.unpacked next to it.
package com.techynest.nestpatcher.desktop

import org.json.JSONObject
import java.io.File
import java.io.IOException
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder

object Asar {
    class Item(val rel: String, val size: Long, val offset: Long, val unpacked: Boolean, val executable: Boolean, val link: String?,
               val isDir: Boolean = false)

    /** Every file, link and folder in the archive, and where the files' data starts. */
    fun list(file: File): Pair<List<Item>, Long> {
        RandomAccessFile(file, "r").use { f ->
            val head = ByteArray(16); f.readFully(head)
            val b = ByteBuffer.wrap(head).order(ByteOrder.LITTLE_ENDIAN)
            if (b.getInt(0) != 4) throw IOException("app.asar has an unknown layout")
            val headerSize = b.getInt(4).toLong() and 0xFFFFFFFFL
            val jsonLen = b.getInt(12)
            if (jsonLen <= 0 || jsonLen > headerSize) throw IOException("app.asar has an unknown layout")
            val json = ByteArray(jsonLen); f.seek(16); f.readFully(json)
            val root = JSONObject(String(json, Charsets.UTF_8))
            val out = ArrayList<Item>()
            fun walk(node: JSONObject, prefix: String) {
                val files = node.optJSONObject("files") ?: return
                for (name in files.keys()) {
                    val child = files.getJSONObject(name)
                    val rel = prefix + name
                    when {
                        child.has("files") -> { out.add(Item(rel, 0, 0, false, false, null, true)); walk(child, "$rel/") }
                        child.has("link") -> out.add(Item(rel, 0, 0, false, false, child.getString("link")))
                        else -> out.add(Item(rel, child.optLong("size"), child.optString("offset", "0").toLongOrNull() ?: 0L,
                            child.optBoolean("unpacked"), child.optBoolean("executable"), null))
                    }
                }
            }
            walk(root, "")
            return Pair(out, 8 + headerSize)
        }
    }
}
