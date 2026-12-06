package com.techynest.nestpatcher

import android.content.Context
import com.android.apksig.ApkSigner
import com.android.apksig.ApkVerifier
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.RandomAccessFile
import java.math.BigInteger
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.PrivateKey
import java.security.SecureRandom
import java.security.Signature
import java.security.cert.CertificateFactory
import java.security.cert.X509Certificate
import java.util.Calendar
import java.util.TimeZone
import java.util.zip.CRC32
import java.util.zip.Deflater

// Builds the modded game APK on the phone (what loader/android/make_apk.js does on a PC):
// every entry of the original is copied unchanged (same bytes, same compression), index.html is
// replaced, the loader and mods are added, and the result is signed (v1 + v2 + v3) with the
// app's key. What to add comes from apk-plan.js, run in the WebView.
object ApkBuilder {
    const val KEY_ALIAS = "nestpatcher"
    private val KEY_PASS = "nestpatcher".toCharArray()
    private const val WWW_INDEX = "assets/www/index.html"
    private val SIGNATURE_FILES = Regex("^META-INF/([^/]+\\.(SF|RSA|DSA|EC)|MANIFEST\\.MF)$", RegexOption.IGNORE_CASE)

    // ------------------------------------------------------------------------------------------
    // Reading the original APK (a zip): the central directory, then raw entry data.
    // ------------------------------------------------------------------------------------------
    class ZipEntryInfo(
        val name: String, val nameBytes: ByteArray, val flags: Int, val method: Int, val time: Int, val date: Int,
        val crc: Long, val csize: Long, val usize: Long, val versionNeeded: Int, val madeBy: Int,
        val internalAttr: Int, val externalAttr: Long, val localOffset: Long,
    )

    private fun ByteBuffer.u16(at: Int) = getShort(at).toInt() and 0xffff
    private fun ByteBuffer.u32(at: Int) = getInt(at).toLong() and 0xffffffffL

    fun readEntries(file: RandomAccessFile): List<ZipEntryInfo> {
        val len = file.length()
        val tailLen = minOf(len, 65557L).toInt()
        val tail = ByteArray(tailLen)
        file.seek(len - tailLen); file.readFully(tail)
        val t = ByteBuffer.wrap(tail).order(ByteOrder.LITTLE_ENDIAN)
        var eocd = -1
        for (i in tailLen - 22 downTo 0) if (t.getInt(i) == 0x06054b50) { eocd = i; break }
        if (eocd < 0) throw IllegalArgumentException("not a zip file (no end record)")
        val count = t.u16(eocd + 10)
        val cdSize = t.u32(eocd + 12).toInt()
        val cdOffset = t.u32(eocd + 16)
        if (cdOffset == 0xffffffffL || count == 0xffff) throw IllegalArgumentException("zip64 APKs are not supported")
        val cd = ByteArray(cdSize)
        file.seek(cdOffset); file.readFully(cd)
        val b = ByteBuffer.wrap(cd).order(ByteOrder.LITTLE_ENDIAN)
        val out = ArrayList<ZipEntryInfo>(count)
        var p = 0
        repeat(count) {
            if (b.getInt(p) != 0x02014b50) throw IllegalArgumentException("broken central directory")
            val nameLen = b.u16(p + 28); val extraLen = b.u16(p + 30); val commentLen = b.u16(p + 32)
            val nameBytes = cd.copyOfRange(p + 46, p + 46 + nameLen)
            out += ZipEntryInfo(String(nameBytes, Charsets.UTF_8), nameBytes, b.u16(p + 8), b.u16(p + 10), b.u16(p + 12),
                b.u16(p + 14), b.u32(p + 16), b.u32(p + 20), b.u32(p + 24), b.u16(p + 6), b.u16(p + 4), b.u16(p + 36),
                b.u32(p + 38), b.u32(p + 42))
            p += 46 + nameLen + extraLen + commentLen
        }
        return out
    }

    fun dataOffset(file: RandomAccessFile, e: ZipEntryInfo): Long {
        val h = ByteArray(30)
        file.seek(e.localOffset); file.readFully(h)
        val b = ByteBuffer.wrap(h).order(ByteOrder.LITTLE_ENDIAN)
        if (b.getInt(0) != 0x04034b50) throw IllegalArgumentException("${e.name}: broken local header")
        return e.localOffset + 30 + b.u16(26) + b.u16(28)
    }

    fun readEntry(file: RandomAccessFile, e: ZipEntryInfo): ByteArray {
        val raw = ByteArray(e.csize.toInt())
        file.seek(dataOffset(file, e)); file.readFully(raw)
        return when (e.method) {
            0 -> raw
            8 -> java.util.zip.Inflater(true).run {
                setInput(raw); val out = ByteArray(e.usize.toInt()); var n = 0
                while (n < out.size && !finished()) { val got = inflate(out, n, out.size - n); if (got == 0 && needsInput()) break; n += got }
                end(); out
            }
            else -> throw IllegalArgumentException("${e.name}: unknown compression $e.method")
        }
    }

    // ------------------------------------------------------------------------------------------
    // Writing: raw copies of the original entries, plus new deflated ones.
    // ------------------------------------------------------------------------------------------
    private class Written(val info: ZipEntryInfo, val offset: Long, val flags: Int)

    private class Writer(file: File) {
        private val out = FileOutputStream(file)
        private val ch = out.channel
        val entries = ArrayList<Written>()
        val position: Long get() = ch.position()

        private fun header(e: ZipEntryInfo, flags: Int, align: Int): ByteArray {
            val start = position + 30 + e.nameBytes.size
            val pad = if (align > 0) ((align - (start % align)) % align).toInt() else 0
            val b = ByteBuffer.allocate(30 + e.nameBytes.size + pad).order(ByteOrder.LITTLE_ENDIAN)
            b.putInt(0x04034b50).putShort(e.versionNeeded.toShort()).putShort(flags.toShort()).putShort(e.method.toShort())
                .putShort(e.time.toShort()).putShort(e.date.toShort()).putInt(e.crc.toInt()).putInt(e.csize.toInt())
                .putInt(e.usize.toInt()).putShort(e.nameBytes.size.toShort()).putShort(pad.toShort()).put(e.nameBytes)
            return b.array()
        }

        // Stored entries aligned like zipalign: native libraries to 4096 bytes, the rest to 4.
        private fun alignFor(e: ZipEntryInfo) = if (e.method != 0) 0 else if (e.name.endsWith(".so")) 4096 else 4

        fun copyRaw(src: RandomAccessFile, e: ZipEntryInfo) {
            val flags = e.flags and 0x0008.inv()        // sizes are in the header now: no data descriptor
            val offset = position
            out.write(header(e, flags, alignFor(e)))
            val from = src.channel
            var at = dataOffset(src, e)
            var left = e.csize
            while (left > 0) { val n = from.transferTo(at, left, ch); at += n; left -= n }
            entries += Written(e, offset, flags)
        }

        fun add(name: String, data: ByteArray, time: Int, date: Int) {
            val crc = CRC32().apply { update(data) }.value
            val deflater = Deflater(9, true)
            deflater.setInput(data); deflater.finish()
            val buf = ByteArrayOutputStream(data.size / 2 + 64)
            val chunk = ByteArray(65536)
            while (!deflater.finished()) buf.write(chunk, 0, deflater.deflate(chunk))
            deflater.end()
            val packed = buf.toByteArray()
            val nameBytes = name.toByteArray(Charsets.UTF_8)
            val e = ZipEntryInfo(name, nameBytes, 0x0800, 8, time, date, crc, packed.size.toLong(), data.size.toLong(), 20,
                0x0314, 0, (0x81a4L shl 16), 0)
            val offset = position
            out.write(header(e, 0x0800, 0))
            out.write(packed)
            entries += Written(e, offset, 0x0800)
        }

        fun close() {
            val cdStart = position
            for (w in entries) {
                val e = w.info
                val b = ByteBuffer.allocate(46 + e.nameBytes.size).order(ByteOrder.LITTLE_ENDIAN)
                b.putInt(0x02014b50).putShort(e.madeBy.toShort()).putShort(e.versionNeeded.toShort()).putShort(w.flags.toShort())
                    .putShort(e.method.toShort()).putShort(e.time.toShort()).putShort(e.date.toShort()).putInt(e.crc.toInt())
                    .putInt(e.csize.toInt()).putInt(e.usize.toInt()).putShort(e.nameBytes.size.toShort()).putShort(0).putShort(0)
                    .putShort(0).putShort(e.internalAttr.toShort()).putInt(e.externalAttr.toInt()).putInt(w.offset.toInt()).put(e.nameBytes)
                out.write(b.array())
            }
            val cdSize = position - cdStart
            val end = ByteBuffer.allocate(22).order(ByteOrder.LITTLE_ENDIAN)
            end.putInt(0x06054b50).putShort(0).putShort(0).putShort(entries.size.toShort()).putShort(entries.size.toShort())
                .putInt(cdSize.toInt()).putInt(cdStart.toInt()).putShort(0)
            out.write(end.array())
            out.close()
        }
    }

    // One added file: its name in the APK and where its bytes come from.
    class Added(val name: String, val bytes: () -> ByteArray)

    fun build(context: Context, src: File, newIndex: ByteArray, added: List<Added>, out: File, progress: (String) -> Unit): String {
        val unsigned = File(out.parentFile, "unsigned-" + out.name)
        RandomAccessFile(src, "r").use { apk ->
            val entries = readEntries(apk)
            val index = entries.firstOrNull { it.name == WWW_INDEX } ?: throw IllegalArgumentException("no $WWW_INDEX in the APK")
            progress("Copying the game's ${entries.size} files…")
            val w = Writer(unsigned)
            try {
                for (e in entries) {
                    if (SIGNATURE_FILES.matches(e.name)) continue
                    if (e.name == WWW_INDEX) w.add(e.name, newIndex, e.time, e.date) else w.copyRaw(apk, e)
                }
                progress("Adding the loader and ${added.size} files…")
                for (a in added) w.add(a.name, a.bytes(), index.time, index.date)
            } finally { w.close() }
        }
        progress("Signing…")
        val (key, cert) = signingKey(context)
        val signer = ApkSigner.SignerConfig.Builder("NESTPATC", key, listOf(cert)).build()
        ApkSigner.Builder(listOf(signer)).setInputApk(unsigned).setOutputApk(out)
            .setV1SigningEnabled(true).setV2SigningEnabled(true).setV3SigningEnabled(true).build().sign()
        unsigned.delete()
        progress("Checking the signature…")
        val result = ApkVerifier.Builder(out).build().verify()
        if (!result.isVerified) throw IllegalStateException("the new APK failed its signature check: " +
            result.errors.joinToString("; ") { it.toString() })
        return listOfNotNull(if (result.isVerifiedUsingV1Scheme) "v1" else null, if (result.isVerifiedUsingV2Scheme) "v2" else null,
            if (result.isVerifiedUsingV3Scheme) "v3" else null).joinToString(" + ")
    }

    // ------------------------------------------------------------------------------------------
    // The signing key: a PKCS12 file in the app's storage, the same format, alias and password as
    // make_apk.js uses on a PC (~/.nestpatcher/android.keystore), so either can be moved to the
    // other. Every build must use the same key: Android only updates an app with the same key.
    // ------------------------------------------------------------------------------------------
    fun keystoreFile(context: Context) = File(context.filesDir, "android.keystore")

    fun signingKey(context: Context): Pair<PrivateKey, X509Certificate> {
        val f = keystoreFile(context)
        if (!f.exists()) makeKeystore(f)
        val ks = loadKeystore(f.readBytes())
        val alias = if (ks.containsAlias(KEY_ALIAS)) KEY_ALIAS else ks.aliases().toList().first()
        return (ks.getKey(alias, KEY_PASS) as PrivateKey) to (ks.getCertificate(alias) as X509Certificate)
    }

    fun loadKeystore(bytes: ByteArray): KeyStore = KeyStore.getInstance("PKCS12").apply { load(bytes.inputStream(), KEY_PASS) }

    // SHA-256 of the key's certificate, to tell keys apart.
    fun keyFingerprint(context: Context): String? {
        val f = keystoreFile(context)
        if (!f.exists()) return null
        val (_, cert) = signingKey(context)
        return java.security.MessageDigest.getInstance("SHA-256").digest(cert.encoded).joinToString(":") { "%02X".format(it) }
    }

    private fun makeKeystore(f: File) {
        val pair = KeyPairGenerator.getInstance("RSA").apply { initialize(2048) }.generateKeyPair()
        val cert = selfSignedCert(pair.public.encoded, pair.private)
        val ks = KeyStore.getInstance("PKCS12").apply { load(null, null) }
        ks.setKeyEntry(KEY_ALIAS, pair.private, KEY_PASS, arrayOf(cert))
        f.parentFile?.mkdirs()
        FileOutputStream(f).use { ks.store(it, KEY_PASS) }
    }

    // A minimal self-signed X.509 v3 certificate (CN=NestPatcher, 30 years), written by hand: the
    // Android SDK has no certificate builder.
    private fun der(tag: Int, body: ByteArray): ByteArray {
        val len = body.size
        val head = when {
            len < 0x80 -> byteArrayOf(len.toByte())
            len < 0x100 -> byteArrayOf(0x81.toByte(), len.toByte())
            len < 0x10000 -> byteArrayOf(0x82.toByte(), (len shr 8).toByte(), len.toByte())
            else -> byteArrayOf(0x83.toByte(), (len shr 16).toByte(), (len shr 8).toByte(), len.toByte())
        }
        return byteArrayOf(tag.toByte()) + head + body
    }
    private fun seq(vararg parts: ByteArray) = der(0x30, parts.fold(ByteArray(0)) { a, b -> a + b })
    private fun oid(vararg arcs: Int): ByteArray {
        val out = ByteArrayOutputStream()
        out.write(arcs[0] * 40 + arcs[1])
        for (a in arcs.drop(2)) {
            val groups = ArrayList<Int>(); var v = a
            do { groups.add(0, v and 0x7f); v = v shr 7 } while (v > 0)
            groups.forEachIndexed { i, g -> out.write(if (i < groups.size - 1) g or 0x80 else g) }
        }
        return der(0x06, out.toByteArray())
    }
    private fun time(cal: Calendar): ByteArray {
        val y = cal.get(Calendar.YEAR)
        val s = "%02d%02d%02d%02d%02dZ".format(cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH),
            cal.get(Calendar.HOUR_OF_DAY), cal.get(Calendar.MINUTE), cal.get(Calendar.SECOND))
        return if (y < 2050) der(0x17, ("%02d".format(y % 100) + s).toByteArray()) else der(0x18, ("%04d".format(y) + s).toByteArray())
    }

    private fun selfSignedCert(publicKeyInfo: ByteArray, key: PrivateKey): X509Certificate {
        val algorithm = seq(oid(1, 2, 840, 113549, 1, 1, 11), byteArrayOf(0x05, 0x00))      // sha256WithRSAEncryption
        val name = seq(der(0x31, seq(oid(2, 5, 4, 3), der(0x0c, "NestPatcher".toByteArray()))))
        val start = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply { add(Calendar.DAY_OF_YEAR, -1) }
        val end = (start.clone() as Calendar).apply { add(Calendar.YEAR, 30) }
        val serial = BigInteger(63, SecureRandom()).add(BigInteger.ONE)
        val tbs = seq(der(0xa0, der(0x02, byteArrayOf(2))), der(0x02, serial.toByteArray()), algorithm, name,
            seq(time(start), time(end)), name, publicKeyInfo)
        val sig = Signature.getInstance("SHA256withRSA").run { initSign(key); update(tbs); sign() }
        val cert = seq(tbs, algorithm, der(0x03, byteArrayOf(0) + sig))
        return CertificateFactory.getInstance("X.509").generateCertificate(cert.inputStream()) as X509Certificate
    }

    // A key file chosen by the user: must hold a key under the NestPatcher password.
    fun importKeystore(context: Context, bytes: ByteArray) {
        val ks = loadKeystore(bytes)
        val alias = if (ks.containsAlias(KEY_ALIAS)) KEY_ALIAS else ks.aliases().toList().firstOrNull()
            ?: throw IllegalArgumentException("the file has no key")
        ks.getKey(alias, KEY_PASS) as? PrivateKey ?: throw IllegalArgumentException("the file has no private key")
        keystoreFile(context).writeBytes(bytes)
    }

    fun copyFile(src: File, dest: java.io.OutputStream) = FileInputStream(src).use { it.copyTo(dest, 1 shl 20) }
}
