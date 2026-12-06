package com.techynest.nestpatcher

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import com.techynest.nestpatcher.desktop.GameFolder
import com.techynest.nestpatcher.desktop.Stop
import java.io.FileNotFoundException

// The unzipped Windows TiTS folder picked in Android's folder picker, read as a GameFolder for the
// Mac app and AppImage builds. The pick may be the game folder itself (with resources/ and TiTS.exe)
// or the folder just above it. A Windows build that already has the mod loader (and its nestmods
// folder) works too.
object SafGame {
    class Picked(val folder: GameFolder, val name: String, val root: String)

    private class Doc(val id: String, val name: String, val dir: Boolean, val size: Long)

    private fun children(context: Context, tree: Uri, id: String): List<Doc> {
        val out = ArrayList<Doc>()
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(tree, id)
        context.contentResolver.query(uri, arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME,
            Document.COLUMN_MIME_TYPE, Document.COLUMN_SIZE), null, null, null)?.use { c ->
            while (c.moveToNext()) out.add(Doc(c.getString(0), c.getString(1), c.getString(2) == Document.MIME_TYPE_DIR,
                if (c.isNull(3)) 0L else c.getLong(3)))
        } ?: throw FileNotFoundException("can't read the folder")
        return out
    }

    fun read(context: Context, tree: Uri, label: String, stop: () -> Unit): Picked {
        val top = try { children(context, tree, DocumentsContract.getTreeDocumentId(tree)) }
            catch (e: Exception) { throw Stop("Can't read the picked TiTS folder any more. Pick it again.") }
        // The game folder: the pick itself, or one folder in it, with resources/ inside.
        var rootDocs = top
        var root = ""
        if (top.none { it.dir && it.name == "resources" }) {
            val inner = top.filter { it.dir }.firstOrNull { d -> children(context, tree, d.id).any { it.dir && it.name == "resources" } }
                ?: throw Stop("No TiTS game in $label: there is no resources folder in it or in a folder just inside it. " +
                    "Pick the unzipped Windows TiTS folder, the one with TiTS.exe in it.")
            rootDocs = children(context, tree, inner.id)
            root = inner.name + "/"
        }
        val items = ArrayList<GameFolder.Item>()
        if (root.isNotEmpty()) items.add(GameFolder.Item(root.trimEnd('/'), true, 0) { throw FileNotFoundException(root) })
        fun walk(docs: List<Doc>, rel: String) {
            for (d in docs) {
                stop()
                val name = rel + d.name
                if (d.dir) {
                    items.add(GameFolder.Item(name, true, 0) { throw FileNotFoundException("$name is a folder") })
                    walk(children(context, tree, d.id), "$name/")
                } else {
                    val uri = DocumentsContract.buildDocumentUriUsingTree(tree, d.id)
                    items.add(GameFolder.Item(name, false, d.size) {
                        context.contentResolver.openInputStream(uri)?.buffered(1 shl 16) ?: throw FileNotFoundException(name)
                    })
                }
            }
        }
        walk(rootDocs, root)
        return Picked(GameFolder(items), if (root.isEmpty()) label.substringAfterLast('/') else root.trimEnd('/'), root)
    }
}
