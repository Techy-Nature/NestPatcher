// Apple property lists (Info.plist, CodeResources), like src/plist.js: XML read, XML written the way
// Python's plistlib writes it (sorted keys, tabs, same base64 lines), so the Mac app matches the
// one the PC patcher makes. Types: String, Boolean, Long, BigInteger, Real, ByteArray, PlistDate,
// List, Map (insertion order kept, written sorted).
package com.techynest.nestpatcher.desktop

import java.math.BigDecimal
import java.math.BigInteger
import java.util.Base64

class Real(val value: Double) {
    override fun equals(other: Any?) = other is Real && other.value == value
    override fun hashCode() = value.hashCode()
}

class PlistDate(val text: String)

object Plist {
    private const val HEADER = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
        "<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n"

    /** Python's sort order for str keys (code points), which is UTF-8 byte order. */
    val keyOrder = Comparator<String> { a, b -> compareUtf8(a, b) }

    fun compareUtf8(a: String, b: String): Int {
        val x = a.toByteArray(Charsets.UTF_8); val y = b.toByteArray(Charsets.UTF_8)
        for (i in 0 until minOf(x.size, y.size)) {
            val c = (x[i].toInt() and 0xFF) - (y[i].toInt() and 0xFF)
            if (c != 0) return c
        }
        return x.size - y.size
    }

    /** Python's repr(float). */
    fun pyFloatRepr(n: Double): String {
        if (n.isNaN()) return "nan"
        if (n.isInfinite()) return if (n > 0) "inf" else "-inf"
        if (n == 0.0) return if (1.0 / n < 0) "-0.0" else "0.0"
        val d = BigDecimal(java.lang.Double.toString(n)).stripTrailingZeros()
        val exp = d.precision() - d.scale() - 1
        if (exp in -4..15) {
            val plain = d.toPlainString()
            return if (plain.contains('.')) plain else "$plain.0"
        }
        val digits = d.unscaledValue().abs().toString()
        val sign = if (d.signum() < 0) "-" else ""
        val e = (if (exp < 0) "-" else "+") + Math.abs(exp).toString().padStart(2, '0')
        return sign + digits[0] + (if (digits.length > 1) "." + digits.substring(1) else "") + "e" + e
    }

    private fun escape(text: String): String {
        if (text.any { it.code < 0x20 && it != '\t' && it != '\n' && it != '\r' })
            throw IllegalArgumentException("strings can't contain control characters")
        return text.replace("\r\n", "\n").replace("\r", "\n").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    }

    fun dumps(value: Any?): ByteArray {
        val out = StringBuilder(HEADER)
        var level = 0
        fun line(text: String) { repeat(level) { out.append('\t') }; out.append(text).append('\n') }
        fun simple(el: String, text: String?) = line(if (text == null) "<$el/>" else "<$el>${escape(text)}</$el>")
        fun write(v: Any?) {
            when (v) {
                is String -> simple("string", v)
                is Boolean -> simple(if (v) "true" else "false", null)
                is Int -> simple("integer", v.toString())
                is Long -> simple("integer", v.toString())
                is BigInteger -> simple("integer", v.toString())
                is Real -> simple("real", pyFloatRepr(v.value))
                is ByteArray -> {
                    line("<data>")
                    val max = maxOf(16, 76 - 8 * level)
                    val size = max / 4 * 3
                    var i = 0
                    while (i < v.size) {
                        line(Base64.getEncoder().encodeToString(v.copyOfRange(i, minOf(v.size, i + size))))
                        i += size
                    }
                    line("</data>")
                }
                is PlistDate -> simple("date", v.text)
                is List<*> -> {
                    if (v.isEmpty()) { simple("array", null); return }
                    line("<array>"); level++
                    for (item in v) write(item)
                    level--; line("</array>")
                }
                is Map<*, *> -> {
                    val keys = v.keys.map { it as String }.filter { v[it] != null }.sortedWith(keyOrder)
                    if (keys.isEmpty()) { simple("dict", null); return }
                    line("<dict>"); level++
                    for (k in keys) { simple("key", k); write(v[k]) }
                    level--; line("</dict>")
                }
                else -> throw IllegalArgumentException("unsupported plist value: $v")
            }
        }
        line("<plist version=\"1.0\">")
        write(value)
        line("</plist>")
        return out.toString().toByteArray(Charsets.UTF_8)
    }

    private val ENTITY = Regex("&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);")
    private fun decode(text: String) = ENTITY.replace(text) { m ->
        val e = m.groupValues[1]
        when {
            e.startsWith("#x") -> String(Character.toChars(e.substring(2).toInt(16)))
            e.startsWith("#") -> String(Character.toChars(e.substring(1).toInt()))
            else -> mapOf("amp" to "&", "lt" to "<", "gt" to ">", "quot" to "\"", "apos" to "'")[e]!!
        }
    }

    private val TOKEN = Regex("<!--[\\s\\S]*?-->|<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|<\\?[\\s\\S]*?\\?>|<!DOCTYPE[^>]*>|" +
        "<(/?)([A-Za-z_][\\w.-]*)[^>]*?(/?)>|([^<]+)")

    private class Open(val dict: MutableMap<String, Any?>?, val list: MutableList<Any?>?) { var key: String? = null }

    /** Reads an XML plist (Electron's Info.plist files are XML). */
    fun loads(data: ByteArray): Any? {
        if (data.size >= 8 && String(data, 0, 8, Charsets.ISO_8859_1) == "bplist00")
            throw IllegalArgumentException("binary plists are not supported here")
        var text = String(data, Charsets.UTF_8)
        if (text.startsWith("﻿")) text = text.substring(1)
        val stack = ArrayList<Open>()
        var root: Any? = null
        var hasRoot = false
        val body = StringBuilder()
        fun add(value: Any?) {
            val top = stack.lastOrNull()
            if (top == null) { root = value; hasRoot = true; return }
            if (top.dict != null) {
                val k = top.key ?: throw IllegalArgumentException("missing key in plist dict")
                top.dict[k] = value; top.key = null
            } else top.list!!.add(value)
        }
        for (m in TOKEN.findAll(text)) {
            val g = m.groups
            if (g[1] != null) { body.append(g[1]!!.value); continue }
            if (g[5] != null) { body.append(decode(g[5]!!.value)); continue }
            if (g[3] == null) continue
            val closing = g[2]!!.value == "/"; val el = g[3]!!.value; val empty = g[4]!!.value == "/"
            if (!closing) {
                body.setLength(0)
                if (el == "dict" || el == "array") {
                    val open = if (el == "dict") Open(LinkedHashMap(), null) else Open(null, ArrayList())
                    add(open.dict ?: open.list)
                    if (!empty) stack.add(open)
                    continue
                }
                if (!empty) continue
            }
            val t = body.toString()
            body.setLength(0)
            when (el) {
                "dict", "array" -> stack.removeAt(stack.size - 1)
                "key" -> {
                    val top = stack.lastOrNull()
                    if (top?.dict == null) throw IllegalArgumentException("unexpected key in plist")
                    top.key = t
                }
                "string" -> add(t)
                "true" -> add(true)
                "false" -> add(false)
                "integer" -> {
                    val s = t.trim()
                    val big = if (s.lowercase().removePrefix("-").removePrefix("+").startsWith("0x"))
                        BigInteger(s.replace(Regex("0[xX]"), ""), 16) else BigInteger(s)
                    add(if (big.bitLength() < 63) big.toLong() else big)
                }
                "real" -> add(Real(t.trim().toDouble()))
                "data" -> add(Base64.getDecoder().decode(t.replace(Regex("\\s+"), "")))
                "date" -> add(PlistDate(t.trim()))
            }
        }
        if (!hasRoot) throw IllegalArgumentException("not a plist")
        return root
    }
}
