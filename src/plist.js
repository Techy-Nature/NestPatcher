// Apple property lists (Info.plist, CodeResources) for the Mac export and Mac signing.
//   loads(buffer) reads XML or binary (bplist00) plists.
//   dumps(value) writes XML exactly as Python's plistlib.dumps(value, fmt=FMT_XML) does (sorted
//   keys, tabs, same base64 line length), so signatures and files match the Python patcher's.
// Types: string, true/false, integer -> number (BigInt when too big for a number), real -> Real
// (so 1000.0 stays a real number when written back), data -> Buffer, date -> Date (UTC),
// array -> Array, dict -> plain object.
"use strict";

// A plist <real>. JavaScript has one number type, so reals are wrapped to be written back as
// <real> and not <integer>. +real (valueOf) gives the number.
class Real {
    constructor(value) { this.value = Number(value); }
    valueOf() { return this.value; }
}

// Python's repr(float): shortest round-trip digits, exponent below 1e-4 and from 1e16.
function pyFloatRepr(n) {
    if (Number.isNaN(n)) return "nan";
    if (!Number.isFinite(n)) return n > 0 ? "inf" : "-inf";
    if (n === 0) return Object.is(n, -0) ? "-0.0" : "0.0";
    const [mant, expText] = n.toExponential().split("e");
    const exp = Number(expText);
    const sign = mant.startsWith("-") ? "-" : "";
    const digits = mant.replace("-", "").replace(".", "");
    if (exp >= -4 && exp < 16) {
        if (exp < 0) return sign + "0." + "0".repeat(-exp - 1) + digits;
        const whole = digits.length > exp + 1 ? digits.slice(0, exp + 1) : digits + "0".repeat(exp + 1 - digits.length);
        const frac = digits.slice(exp + 1);
        return sign + whole + "." + (frac || "0");
    }
    const e = (exp < 0 ? "-" : "+") + String(Math.abs(exp)).padStart(2, "0");
    return sign + digits[0] + (digits.length > 1 ? "." + digits.slice(1) : "") + "e" + e;
}

// Python compares str keys by code point; UTF-8 byte order is the same order.
const keyCompare = (a, b) => Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));

// ---------------------------------------------------------------------------------------------
// Writing (XML)
// ---------------------------------------------------------------------------------------------

const HEADER = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
    "<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">\n";

function escape(text) {
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text))
        throw new Error("strings can't contain control characters; use bytes instead");
    return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const pad2 = (n) => String(n).padStart(2, "0");

function dumps(value) {
    const out = [HEADER];
    let level = 0;
    const line = (text) => { out.push("\t".repeat(level) + text + "\n"); };
    const simple = (el, text) => line(text === undefined ? "<" + el + "/>" : "<" + el + ">" + escape(text) + "</" + el + ">");
    const write = (v) => {
        if (typeof v === "string") simple("string", v);
        else if (v === true) simple("true");
        else if (v === false) simple("false");
        else if (typeof v === "bigint") simple("integer", v.toString());
        else if (typeof v === "number") {
            if (!Number.isInteger(v)) throw new TypeError("plist integers must be whole numbers: " + v);
            simple("integer", BigInt(v).toString());
        } else if (v instanceof Real) simple("real", pyFloatRepr(v.value));
        else if (Buffer.isBuffer(v) || v instanceof Uint8Array) {
            line("<data>");
            // Same line length as plistlib: 76 columns minus the indent (a tab counts as 8).
            const max = Math.max(16, 76 - 8 * level);
            const size = Math.floor(max / 4) * 3;
            const buf = Buffer.from(v);
            for (let i = 0; i < buf.length; i += size) line(buf.subarray(i, i + size).toString("base64"));
            line("</data>");
        } else if (v instanceof Date) {
            simple("date", v.getUTCFullYear().toString().padStart(4, "0") + "-" + pad2(v.getUTCMonth() + 1) + "-" +
                pad2(v.getUTCDate()) + "T" + pad2(v.getUTCHours()) + ":" + pad2(v.getUTCMinutes()) + ":" +
                pad2(v.getUTCSeconds()) + "Z");
        } else if (Array.isArray(v)) {
            if (!v.length) { simple("array"); return; }
            line("<array>"); level++;
            for (const item of v) write(item);
            level--; line("</array>");
        } else if (v && typeof v === "object") {
            const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort(keyCompare);
            if (!keys.length) { simple("dict"); return; }
            line("<dict>"); level++;
            for (const k of keys) { simple("key", k); write(v[k]); }
            level--; line("</dict>");
        } else throw new TypeError("unsupported type: " + typeof v);
    };
    line("<plist version=\"1.0\">");
    write(value);
    line("</plist>");
    return Buffer.from(out.join(""), "utf8");
}

// ---------------------------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------------------------

function decodeEntities(text) {
    return text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (m, e) => {
        if (e[0] === "#") return String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
        return { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" }[e];
    });
}

function parseInteger(raw) {
    // Like Python's int(): decimal, or hexadecimal after 0x.
    const t = raw.trim();
    const m = /^([+-]?)0[xX]([0-9a-fA-F]+)$/.exec(t);
    const big = m ? (m[1] === "-" ? -1n : 1n) * BigInt("0x" + m[2]) : BigInt(t);
    return big >= BigInt(Number.MIN_SAFE_INTEGER) && big <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(big) : big;
}

function parseDate(raw) {
    const m = /^(\d\d\d\d)(?:-(\d\d)(?:-(\d\d)(?:T(\d\d)(?::(\d\d)(?::(\d\d))?)?)?)?)?Z/.exec(raw);
    if (!m) throw new Error("bad plist date: " + raw);
    const n = (i, d) => (m[i] === undefined ? d : Number(m[i]));
    return new Date(Date.UTC(n(1, 1), n(2, 1) - 1, n(3, 1), n(4, 0), n(5, 0), n(6, 0)));
}

function loadsXml(text) {
    // A small tokenizer: tags, text, comments, CDATA, the <?xml?> and <!DOCTYPE> lines.
    const stack = [];          // open containers: { kind: "dict"|"array", value, key }
    let root, hasRoot = false, data = "";
    const add = (value) => {
        const top = stack[stack.length - 1];
        if (!top) { root = value; hasRoot = true; return; }
        if (top.kind === "dict") {
            if (top.key === null) throw new Error("missing key in plist dict");
            top.value[top.key] = value; top.key = null;
        } else top.value.push(value);
    };
    const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([A-Za-z_][\w.-]*)[^>]*?(\/?)>|([^<]+)/g;
    let m;
    while ((m = re.exec(text))) {
        if (m[1] !== undefined) { data += m[1]; continue; }
        if (m[5] !== undefined) { data += decodeEntities(m[5]); continue; }
        if (!m[3]) continue;          // comment, <?xml?>, DOCTYPE
        const closing = m[2] === "/", el = m[3], empty = m[4] === "/";
        if (!closing) {
            data = "";
            if (el === "dict" || el === "array") {
                const value = el === "dict" ? {} : [];
                if (empty) { add(value); continue; }
                add(value);
                stack.push({ kind: el, value, key: null });
                continue;
            }
            if (!empty) continue;
        }
        // An end tag (or an empty <x/> element).
        const body = data;
        data = "";
        switch (el) {
            case "plist": break;
            case "dict": case "array": stack.pop(); break;
            case "key": {
                const top = stack[stack.length - 1];
                if (!top || top.kind !== "dict") throw new Error("unexpected key in plist");
                top.key = body;
                break;
            }
            case "string": add(body); break;
            case "true": add(true); break;
            case "false": add(false); break;
            case "integer": add(parseInteger(body)); break;
            case "real": add(new Real(parseFloat(body))); break;
            case "data": add(Buffer.from(body.replace(/\s+/g, ""), "base64")); break;
            case "date": add(parseDate(body)); break;
            default: break;
        }
    }
    if (!hasRoot) throw new Error("not a plist");
    return root;
}

function loadsBinary(buf) {
    const trailer = buf.subarray(buf.length - 32);
    const offSize = trailer[6], refSize = trailer[7];
    const numObjects = Number(trailer.readBigUInt64BE(8));
    const top = Number(trailer.readBigUInt64BE(16));
    const tableAt = Number(trailer.readBigUInt64BE(24));
    const uint = (at, size) => { let v = 0; for (let i = 0; i < size; i++) v = v * 256 + buf[at + i]; return v; };
    const offsets = [];
    for (let i = 0; i < numObjects; i++) offsets.push(uint(tableAt + i * offSize, offSize));
    const seen = new Set();
    const read = (ref) => {
        if (seen.has(ref)) throw new Error("recursive binary plist");
        seen.add(ref);
        try { return readAt(offsets[ref]); } finally { seen.delete(ref); }
    };
    const length = (at, info) => {
        if (info !== 0xf) return [info, at + 1];
        const marker = buf[at + 1];
        const size = 1 << (marker & 0xf);
        return [uint(at + 2, size), at + 2 + size];
    };
    const readAt = (at) => {
        const marker = buf[at], kind = marker >> 4, info = marker & 0xf;
        if (marker === 0x08) return false;
        if (marker === 0x09) return true;
        if (marker === 0x00) return null;
        if (kind === 0x1) {
            const size = 1 << info;
            if (size === 8) { const v = buf.readBigInt64BE(at + 1); return v >= -(2n ** 53n) && v <= 2n ** 53n ? Number(v) : v; }
            if (size === 16) return BigInt("0x" + buf.subarray(at + 1, at + 17).toString("hex"));
            return uint(at + 1, size);
        }
        if (kind === 0x2) return new Real(info === 2 ? buf.readFloatBE(at + 1) : buf.readDoubleBE(at + 1));
        if (marker === 0x33) return new Date(Date.UTC(2001, 0, 1) + buf.readDoubleBE(at + 1) * 1000);
        const [n, start] = length(at, info);
        if (kind === 0x4) return Buffer.from(buf.subarray(start, start + n));
        if (kind === 0x5) return buf.subarray(start, start + n).toString("latin1");
        if (kind === 0x6) {
            const s = Buffer.from(buf.subarray(start, start + 2 * n));
            return s.swap16().toString("utf16le");
        }
        if (kind === 0x8) return uint(at + 1, info + 1);
        if (kind === 0xa) {
            const out = [];
            for (let i = 0; i < n; i++) out.push(read(uint(start + i * refSize, refSize)));
            return out;
        }
        if (kind === 0xd) {
            const out = {};
            for (let i = 0; i < n; i++) {
                const k = read(uint(start + i * refSize, refSize));
                out[k] = read(uint(start + (n + i) * refSize, refSize));
            }
            return out;
        }
        throw new Error("unknown binary plist object 0x" + marker.toString(16));
    };
    return read(top);
}

function loads(data) {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
    if (buf.subarray(0, 8).toString("latin1") === "bplist00") return loadsBinary(buf);
    let text = buf.toString("utf8");
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    return loadsXml(text);
}

module.exports = { loads, dumps, Real, pyFloatRepr };
