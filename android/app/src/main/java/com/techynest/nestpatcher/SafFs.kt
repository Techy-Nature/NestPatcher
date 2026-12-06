package com.techynest.nestpatcher

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import java.io.FileNotFoundException

// The folders the user picked (Android's folder picker), as one small file system with paths like
// "/game/index.html" and "/mods/backup/main.js": the first part names the picked folder.
// This is what the engine's file operations (engine.js nodeFs) run on in the app.
class SafFs(private val context: Context, private val roots: () -> Map<String, Uri>) {
    private data class Entry(val id: String, val dir: Boolean)
    private class Where(val tree: Uri, val entry: Entry?, val parent: Entry?, val name: String)

    // Folder listings, by tree + folder id. Dropped for a folder whenever something in it changes.
    private val listings = HashMap<String, Map<String, Entry>>()

    private fun key(tree: Uri, id: String) = "$tree|$id"
    private fun docUri(tree: Uri, id: String): Uri = DocumentsContract.buildDocumentUriUsingTree(tree, id)

    // Synchronized: the desktop build saves its result from its own thread.
    @Synchronized private fun children(tree: Uri, dirId: String): Map<String, Entry> = listings.getOrPut(key(tree, dirId)) {
        val out = LinkedHashMap<String, Entry>()
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(tree, dirId)
        context.contentResolver.query(uri, arrayOf(Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME,
            Document.COLUMN_MIME_TYPE), null, null, null)?.use { c ->
            while (c.moveToNext()) out[c.getString(1)] = Entry(c.getString(0), c.getString(2) == Document.MIME_TYPE_DIR)
        } ?: throw FileNotFoundException("can't read the folder (pick it again)")
        out
    }

    @Synchronized private fun forget(tree: Uri, dir: Entry?) { if (dir != null) listings.remove(key(tree, dir.id)) }
    @Synchronized fun forgetAll() = listings.clear()

    private fun parts(path: String) = path.split('/').filter { it.isNotEmpty() && it != "." }

    private fun where(path: String): Where {
        val p = parts(path)
        require(p.isNotEmpty()) { "bad path: $path" }
        val tree = roots()[p[0]] ?: throw FileNotFoundException("no ${p[0]} folder picked")
        var entry: Entry? = Entry(DocumentsContract.getTreeDocumentId(tree), true)
        var parent: Entry? = null
        for (name in p.drop(1)) {
            parent = entry
            entry = if (entry != null && entry.dir) children(tree, entry.id)[name] else null
        }
        return Where(tree, entry, parent, p.last())
    }

    fun exists(path: String) = try { where(path).entry != null } catch (e: FileNotFoundException) { false }
    fun isFile(path: String) = try { where(path).entry?.let { !it.dir } ?: false } catch (e: FileNotFoundException) { false }
    fun isDir(path: String) = try { where(path).entry?.dir ?: false } catch (e: FileNotFoundException) { false }

    fun list(path: String): List<String> {
        val w = where(path)
        val e = w.entry ?: throw FileNotFoundException("$path: not found")
        if (!e.dir) throw FileNotFoundException("$path: not a folder")
        return children(w.tree, e.id).keys.toList()
    }

    fun read(path: String): ByteArray {
        val w = where(path)
        val e = w.entry ?: throw FileNotFoundException("$path: not found")
        return context.contentResolver.openInputStream(docUri(w.tree, e.id))?.use { it.readBytes() }
            ?: throw FileNotFoundException("$path: can't open")
    }

    fun write(path: String, data: ByteArray) = openWrite(path).use { it.write(data) }

    // A file to read as a stream: for big files.
    fun openRead(path: String): java.io.InputStream {
        val w = where(path)
        val e = w.entry ?: throw FileNotFoundException("$path: not found")
        if (e.dir) throw FileNotFoundException("$path: is a folder")
        return context.contentResolver.openInputStream(docUri(w.tree, e.id)) ?: throw FileNotFoundException("$path: can't open")
    }

    // A file to write from the start (made if it isn't there), as a stream: for big files.
    fun openWrite(path: String): java.io.OutputStream {
        val w = where(path)
        var e = w.entry
        if (e == null) {
            val parent = w.parent ?: throw FileNotFoundException("$path: no folder")
            if (!parent.dir) throw FileNotFoundException("$path: parent is not a folder")
            // application/octet-stream: the provider keeps the name exactly (no extension added).
            val made = DocumentsContract.createDocument(context.contentResolver, docUri(w.tree, parent.id),
                "application/octet-stream", w.name) ?: throw FileNotFoundException("$path: can't create")
            forget(w.tree, parent)
            e = Entry(DocumentsContract.getDocumentId(made), false)
        }
        if (e.dir) throw FileNotFoundException("$path: is a folder")
        // "wt": write from the start and cut off what was there.
        return context.contentResolver.openOutputStream(docUri(w.tree, e.id), "wt")
            ?: throw FileNotFoundException("$path: can't write")
    }

    fun remove(path: String) {
        val w = where(path)
        val e = w.entry ?: return
        DocumentsContract.deleteDocument(context.contentResolver, docUri(w.tree, e.id))
        forget(w.tree, w.parent)
        if (e.dir) synchronized(this) { listings.keys.removeAll { it.startsWith(w.tree.toString() + "|") } }
    }

    fun mkdirs(path: String) {
        val p = parts(path)
        for (i in 2..p.size) {
            val sub = "/" + p.take(i).joinToString("/")
            val w = where(sub)
            if (w.entry != null) { if (!w.entry.dir) throw FileNotFoundException("$sub: is a file"); continue }
            val parent = w.parent ?: throw FileNotFoundException("$sub: no folder")
            DocumentsContract.createDocument(context.contentResolver, docUri(w.tree, parent.id), Document.MIME_TYPE_DIR, w.name)
                ?: throw FileNotFoundException("$sub: can't create the folder")
            forget(w.tree, parent)
        }
    }

    fun copy(src: String, dest: String) = write(dest, read(src))

    // Renames within one folder (all the engine needs: backup -> backup-old-<time>).
    fun rename(src: String, dest: String) {
        val a = where(src)
        val b = where(dest)
        val e = a.entry ?: throw FileNotFoundException("$src: not found")
        if (b.entry != null) throw FileNotFoundException("$dest: already exists")
        if (a.tree != b.tree || a.parent?.id != b.parent?.id) throw FileNotFoundException("can only rename within a folder")
        DocumentsContract.renameDocument(context.contentResolver, docUri(a.tree, e.id), b.name)
            ?: throw FileNotFoundException("$src: can't rename")
        forget(a.tree, a.parent)
    }
}
