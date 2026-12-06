// Reading and writing zip files with Node's own zlib (no npm packages). Used for bug reports,
// the Mac/AppImage exports (Electron zips) and the Android APK builder.
//   const z = zip.open(file);  z.entries -> [{ name, method, crc, csize, usize, mode, ... }]
//   z.read(entry) -> Buffer (uncompressed); z.raw(entry) -> the stored compressed bytes
//   const w = new zip.ZipWriter(file); w.add(name, data, opts); w.addRaw(entry, raw, opts); w.close()
// Writes zip64 only when it has to (an entry or the archive past 4 GiB, or 65535+ entries).
"use strict";
const fs = require("fs");
const zlib = require("zlib");

const LOCAL = 0x04034b50, CENTRAL = 0x02014b50, END = 0x06054b50, END64 = 0x06064b50, LOC64 = 0x07064b50;
const STORED = 0, DEFLATED = 8;

let CRC_TABLE = null;
function crc32(buf, crc = 0) {
    if (zlib.crc32) return zlib.crc32(buf, crc);      // Node 22.2+
    if (!CRC_TABLE) {
        CRC_TABLE = new Int32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            CRC_TABLE[n] = c;
        }
    }
    let c = ~crc;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return ~c >>> 0;
}

// [year, month, day, hour, minute, second] <-> DOS time/date words.
function dosTime(dt) {
    const [y, mo, d, h, mi, s] = dt;
    return [(h << 11) | (mi << 5) | (s >> 1), ((Math.max(y, 1980) - 1980) << 9) | (mo << 5) | d];
}
function fromDos(time, date) {
    return [(date >> 9) + 1980, (date >> 5) & 15, date & 31, time >> 11, (time >> 5) & 63, (time & 31) * 2];
}
function nowDateTime() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()];
}

// ---------------------------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------------------------

class ZipReader {
    constructor(file) {
        this.file = file;
        this.fd = fs.openSync(file, "r");
        this.size = fs.fstatSync(this.fd).size;
        this.entries = [];
        this._readDirectory();
    }

    _bytes(pos, len) {
        const b = Buffer.alloc(len);
        let got = 0;
        while (got < len) {
            const n = fs.readSync(this.fd, b, got, len - got, pos + got);
            if (!n) throw new Error("zip ended early: " + this.file);
            got += n;
        }
        return b;
    }

    _readDirectory() {
        const tailLen = Math.min(this.size, 65557);
        const tail = this._bytes(this.size - tailLen, tailLen);
        let at = -1;
        for (let i = tail.length - 22; i >= 0; i--) if (tail.readUInt32LE(i) === END) { at = i; break; }
        if (at < 0) throw new Error("not a zip file: " + this.file);
        let count = tail.readUInt16LE(at + 10);
        let cdSize = tail.readUInt32LE(at + 12);
        let cdStart = tail.readUInt32LE(at + 16);
        const endPos = this.size - tailLen + at;
        if ((count === 0xffff || cdStart === 0xffffffff) && endPos >= 20) {
            const loc = this._bytes(endPos - 20, 20);
            if (loc.readUInt32LE(0) === LOC64) {
                const e64 = this._bytes(Number(loc.readBigUInt64LE(8)), 56);
                if (e64.readUInt32LE(0) === END64) {
                    count = Number(e64.readBigUInt64LE(32));
                    cdSize = Number(e64.readBigUInt64LE(40));
                    cdStart = Number(e64.readBigUInt64LE(48));
                }
            }
        }
        const cd = this._bytes(cdStart, cdSize);
        let p = 0;
        for (let i = 0; i < count; i++) {
            if (cd.readUInt32LE(p) !== CENTRAL) throw new Error("bad zip directory: " + this.file);
            const flags = cd.readUInt16LE(p + 8);
            const nameLen = cd.readUInt16LE(p + 28), extraLen = cd.readUInt16LE(p + 30), commentLen = cd.readUInt16LE(p + 32);
            const nameBuf = cd.subarray(p + 46, p + 46 + nameLen);
            const extra = cd.subarray(p + 46 + nameLen, p + 46 + nameLen + extraLen);
            const e = {
                madeBy: cd.readUInt16LE(p + 4), flags, method: cd.readUInt16LE(p + 10),
                time: cd.readUInt16LE(p + 12), date: cd.readUInt16LE(p + 14), crc: cd.readUInt32LE(p + 16),
                csize: cd.readUInt32LE(p + 20), usize: cd.readUInt32LE(p + 24),
                internalAttr: cd.readUInt16LE(p + 36), externalAttr: cd.readUInt32LE(p + 38),
                offset: cd.readUInt32LE(p + 42),
                // bit 11: UTF-8 name; otherwise cp437, which is ASCII for every name we meet
                name: flags & 0x800 ? nameBuf.toString("utf8") : nameBuf.toString("latin1"),
            };
            // zip64 sizes/offset, in this order, for the fields that are 0xFFFFFFFF
            for (let x = 0; x + 4 <= extra.length;) {
                const id = extra.readUInt16LE(x), len = extra.readUInt16LE(x + 2);
                if (id === 1) {
                    let q = x + 4;
                    if (e.usize === 0xffffffff) { e.usize = Number(extra.readBigUInt64LE(q)); q += 8; }
                    if (e.csize === 0xffffffff) { e.csize = Number(extra.readBigUInt64LE(q)); q += 8; }
                    if (e.offset === 0xffffffff) { e.offset = Number(extra.readBigUInt64LE(q)); q += 8; }
                }
                x += 4 + len;
            }
            e.mode = e.externalAttr >>> 16;
            e.isDir = e.name.endsWith("/");
            e.isSymlink = (e.mode & 0o170000) === 0o120000;
            e.dateTime = fromDos(e.time, e.date);
            this.entries.push(e);
            p += 46 + nameLen + extraLen + commentLen;
        }
        this.byName = new Map(this.entries.map((e) => [e.name, e]));
    }

    // Where an entry's data starts (after its local header).
    dataStart(e) {
        const h = this._bytes(e.offset, 30);
        if (h.readUInt32LE(0) !== LOCAL) throw new Error("bad local header for " + e.name);
        return e.offset + 30 + h.readUInt16LE(26) + h.readUInt16LE(28);
    }

    raw(e) { return this._bytes(this.dataStart(e), e.csize); }

    read(e) {
        if (typeof e === "string") e = this.byName.get(e);
        const raw = this.raw(e);
        let data;
        if (e.method === STORED) data = raw;
        else if (e.method === DEFLATED) data = zlib.inflateRawSync(raw);
        else throw new Error("unsupported compression " + e.method + " for " + e.name);
        if (data.length !== e.usize || crc32(data) !== e.crc) throw new Error("damaged zip entry: " + e.name);
        return data;
    }

    close() { if (this.fd !== null) { fs.closeSync(this.fd); this.fd = null; } }
}

const open = (file) => new ZipReader(file);

function isZip(file) {
    try { open(file).close(); return true; } catch (e) { return false; }
}

// ---------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------

class ZipWriter {
    // opts.utf8Names: set the UTF-8 flag on every name (as the APK builder always has);
    // opts.madeBy: the "made by" field for every entry instead of each entry's own.
    constructor(file, opts = {}) {
        this.opts = opts;
        this.fd = fs.openSync(file, "w");
        this.pos = 0;
        this.central = [];
    }

    _write(buf) {
        let done = 0;
        while (done < buf.length) done += fs.writeSync(this.fd, buf, done, buf.length - done, this.pos + done);
        this.pos += buf.length;
    }

    // One entry from its final (stored or compressed) bytes.
    //   o: { name, method, crc, csize, usize, dateTime, flags, externalAttr, madeBy, align }
    // align: pad stored data to this boundary with zipalign's 0xD935 extra field.
    _entry(o, data) {
        const nameBuf = Buffer.from(o.name, "utf8");
        let flags = (o.flags || 0) & ~0x8;        // sizes are in the header, no data descriptor
        if (this.opts.utf8Names || /[^\x00-\x7f]/.test(o.name)) flags |= 0x800;
        const [t, d] = dosTime(o.dateTime || [1980, 1, 1, 0, 0, 0]);
        const offset = this.pos;
        const big = o.csize >= 0xffffffff || o.usize >= 0xffffffff;
        let extra = Buffer.alloc(0);
        if (big) {
            extra = Buffer.alloc(20);
            extra.writeUInt16LE(1, 0); extra.writeUInt16LE(16, 2);
            extra.writeBigUInt64LE(BigInt(o.usize), 4); extra.writeBigUInt64LE(BigInt(o.csize), 12);
        } else if (o.method === STORED && o.align) {
            const dataAt = offset + 30 + nameBuf.length + 6;
            const pad = (o.align - (dataAt % o.align)) % o.align;
            extra = Buffer.alloc(6 + pad);
            extra.writeUInt16LE(0xd935, 0); extra.writeUInt16LE(2 + pad, 2); extra.writeUInt16LE(o.align, 4);
        }
        const h = Buffer.alloc(30);
        h.writeUInt32LE(LOCAL, 0); h.writeUInt16LE(big ? 45 : 20, 4); h.writeUInt16LE(flags, 6);
        h.writeUInt16LE(o.method, 8); h.writeUInt16LE(t, 10); h.writeUInt16LE(d, 12); h.writeUInt32LE(o.crc >>> 0, 14);
        h.writeUInt32LE(big ? 0xffffffff : o.csize, 18); h.writeUInt32LE(big ? 0xffffffff : o.usize, 22);
        h.writeUInt16LE(nameBuf.length, 26); h.writeUInt16LE(extra.length, 28);
        this._write(h); this._write(nameBuf); this._write(extra); this._write(data);
        this.central.push({ nameBuf, flags, method: o.method, t, d, crc: o.crc >>> 0, csize: o.csize, usize: o.usize,
            externalAttr: o.externalAttr >>> 0, madeBy: this.opts.madeBy || o.madeBy || 0x0314, offset });
    }

    // data: Buffer. opts: { mode (unix, default 0o100644; 0o40755 for "dir/"), store, dateTime, align, level }
    add(name, data, opts = {}) {
        data = Buffer.isBuffer(data) ? data : Buffer.from(data);
        const isDirName = name.endsWith("/");
        const mode = opts.mode !== undefined ? opts.mode : isDirName ? 0o40755 : 0o100644;
        let externalAttr = ((mode & 0xffff) << 16) >>> 0;
        if (isDirName) externalAttr |= 0x10;
        const isLink = (mode & 0o170000) === 0o120000;
        const crc = crc32(data);
        let method = STORED, body = data;
        if (!opts.store && !isDirName && !isLink && data.length) {
            const packed = zlib.deflateRawSync(data, { level: opts.level === undefined ? 6 : opts.level });
            method = DEFLATED; body = packed;
        }
        this._entry({ name, method, crc, csize: body.length, usize: data.length, externalAttr,
            dateTime: opts.dateTime || nowDateTime(), align: opts.align }, body);
    }

    // An entry copied as it is (its compressed bytes untouched), e.g. from an APK.
    addRaw(entry, raw, opts = {}) {
        this._entry({ name: opts.name || entry.name, method: entry.method, crc: entry.crc, csize: entry.csize,
            usize: entry.usize, flags: entry.flags, externalAttr: entry.externalAttr, madeBy: entry.madeBy,
            dateTime: entry.dateTime, align: opts.align }, raw);
    }

    close() {
        const start = this.pos;
        for (const c of this.central) {
            const big = c.csize >= 0xffffffff || c.usize >= 0xffffffff || c.offset >= 0xffffffff;
            let extra = Buffer.alloc(0);
            if (big) {
                extra = Buffer.alloc(28);
                extra.writeUInt16LE(1, 0); extra.writeUInt16LE(24, 2);
                extra.writeBigUInt64LE(BigInt(c.usize), 4); extra.writeBigUInt64LE(BigInt(c.csize), 12);
                extra.writeBigUInt64LE(BigInt(c.offset), 20);
            }
            const h = Buffer.alloc(46);
            h.writeUInt32LE(CENTRAL, 0); h.writeUInt16LE(c.madeBy, 4); h.writeUInt16LE(big ? 45 : 20, 6);
            h.writeUInt16LE(c.flags, 8); h.writeUInt16LE(c.method, 10); h.writeUInt16LE(c.t, 12); h.writeUInt16LE(c.d, 14);
            h.writeUInt32LE(c.crc, 16);
            h.writeUInt32LE(big ? 0xffffffff : c.csize, 20); h.writeUInt32LE(big ? 0xffffffff : c.usize, 24);
            h.writeUInt16LE(c.nameBuf.length, 28); h.writeUInt16LE(extra.length, 30);
            h.writeUInt32LE(c.externalAttr, 38); h.writeUInt32LE(big ? 0xffffffff : c.offset, 42);
            this._write(h); this._write(c.nameBuf); this._write(extra);
        }
        const size = this.pos - start, n = this.central.length;
        if (n >= 0xffff || start >= 0xffffffff || size >= 0xffffffff) {
            const at64 = this.pos;
            const e = Buffer.alloc(56);
            e.writeUInt32LE(END64, 0); e.writeBigUInt64LE(44n, 4); e.writeUInt16LE(45, 12); e.writeUInt16LE(45, 14);
            e.writeBigUInt64LE(BigInt(n), 24); e.writeBigUInt64LE(BigInt(n), 32);
            e.writeBigUInt64LE(BigInt(size), 40); e.writeBigUInt64LE(BigInt(start), 48);
            const l = Buffer.alloc(20);
            l.writeUInt32LE(LOC64, 0); l.writeBigUInt64LE(BigInt(at64), 8); l.writeUInt32LE(1, 16);
            this._write(e); this._write(l);
        }
        const end = Buffer.alloc(22);
        end.writeUInt32LE(END, 0);
        end.writeUInt16LE(Math.min(n, 0xffff), 8); end.writeUInt16LE(Math.min(n, 0xffff), 10);
        end.writeUInt32LE(Math.min(size, 0xffffffff), 12); end.writeUInt32LE(Math.min(start, 0xffffffff), 16);
        this._write(end);
        fs.closeSync(this.fd);
        this.fd = null;
    }
}

module.exports = { open, isZip, ZipReader, ZipWriter, crc32, dosTime, fromDos, STORED, DEFLATED };
