#!/usr/bin/env node
// TN_AppName (Modv3.2) - gives the TiTS Android app the TITSI name and icon: the name
// and picture in the app drawer, on the home screen, in recent apps and in the
// installer. Part of TITSI (TITS Improvements).
//
// The app's name and icon aren't in the game's JavaScript, so NestPatcher can't change
// them. They live in the APK's AndroidManifest.xml and resources.arsc. This tool reads
// both from your untouched APK in original/, renames the app, points its icon at the
// TITSI pictures in TITSI-icon/, and writes everything into extracted/apk/ with a list
// in extracted/apk/TITSI-files.txt. Step 9 of the Android build guide then puts those
// files into the APK. The game's own icon files stay in the APK unused.
// The package id stays the same, so the modded app still updates your earlier modded
// install and keeps its saves.
//
// Use (in Termux, from your TITS-Modding folder):
//     node mods/TN_AppName_v3.2.cjs               (TITSI name and icon)
//     node mods/TN_AppName_v3.2.cjs "Other name"  (any name you like, TITSI icon)
//     node mods/TN_AppName_v3.2.cjs --keep-icon   (only the name)
//     node mods/TN_AppName_v3.2.cjs --keep-name   (only the icon)
//     node mods/TN_AppName_v3.2.cjs --undo        (back to the original files)
// Then pack with step 9 of BUILDING_TITS_ANDROID_MODDED (it adds the listed files with
// "zip -0 -@ < TITSI-files.txt").
//
// Plain Node.js (the same Node.js NestPatcher uses), nothing else to install. It always
// starts from the APK in original/, so running it again (or with other options) is safe.
// It ends in .cjs, not .js, so NestPatcher never mistakes it for a mod.
// Port of TN_AppName_v3.1.py (same results, byte for byte).
// Icon picture by Nest. Written by Claude at TechyNest's behest.
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const DEFAULT_NAME = "TITSI";

const RES_STRING_POOL = 0x0001;
const RES_TABLE = 0x0002;
const RES_XML = 0x0003;
const RES_XML_START_ELEMENT = 0x0102;
const RES_XML_RESOURCE_MAP = 0x0180;
const RES_TABLE_PACKAGE = 0x0200;
const RES_TABLE_TYPE = 0x0201;

const TYPE_REFERENCE = 0x01;
const TYPE_STRING = 0x03;
const ATTR_LABEL = 0x01010001;        // android:label
const ATTR_ICON = 0x01010002;         // android:icon
const ATTR_ROUND_ICON = 0x0101052C;   // android:roundIcon
const ATTR_DRAWABLE = 0x01010199;     // android:drawable (the layers of an adaptive icon)

const UTF8_FLAG = 0x100;
const SORTED_FLAG = 0x1;
const NO_ENTRY = 0xFFFFFFFF;

class ApkError extends Error {}

// ---------------------------------------------------------------------------
// String pools (the same layout in AndroidManifest.xml and resources.arsc)
// ---------------------------------------------------------------------------

function chunkHeader(data, offset) {
    if (offset + 8 > data.length) throw new ApkError("file ends inside a chunk header");
    const kind = data.readUInt16LE(offset), headerSize = data.readUInt16LE(offset + 2), size = data.readUInt32LE(offset + 4);
    if (size < 8 || offset + size > data.length) throw new ApkError("bad chunk size at " + offset);
    return [kind, headerSize, size];
}

function utf8Length(data, pos) {
    const value = data[pos];
    if (value & 0x80) return [((value & 0x7F) << 8) | data[pos + 1], pos + 2];
    return [value, pos + 1];
}

function utf16Length(data, pos) {
    const value = data.readUInt16LE(pos);
    if (value & 0x8000) return [((value & 0x7FFF) << 16) | data.readUInt16LE(pos + 2), pos + 4];
    return [value, pos + 2];
}

// A ResStringPool chunk that can point any of its strings at new text.
class StringPool {
    constructor(data, offset) {
        const [kind, headerSize, size] = chunkHeader(data, offset);
        if (kind !== RES_STRING_POOL) throw new ApkError("expected a string pool at " + offset);
        this.count = data.readUInt32LE(offset + 8);
        this.styleCount = data.readUInt32LE(offset + 12);
        this.flags = data.readUInt32LE(offset + 16);
        this.stringsStart = data.readUInt32LE(offset + 20);
        this.stylesStart = data.readUInt32LE(offset + 24);
        this.offset = offset; this.headerSize = headerSize; this.size = size;
        this.data = data.subarray(offset, offset + size);
        this.utf8 = !!(this.flags & UTF8_FLAG);
        const indexAt = headerSize;
        if (indexAt + 4 * (this.count + this.styleCount) > size) throw new ApkError("string pool index runs past its chunk");
        this.stringOffsets = [];
        for (let i = 0; i < this.count; i++) this.stringOffsets.push(this.data.readUInt32LE(indexAt + 4 * i));
        this.styleOffsets = [];
        for (let i = 0; i < this.styleCount; i++) this.styleOffsets.push(this.data.readUInt32LE(indexAt + 4 * (this.count + i)));
        const stringsEnd = this.styleCount ? this.stylesStart : size;
        this.stringData = Buffer.from(this.data.subarray(this.stringsStart, stringsEnd));
        this.styleData = this.styleCount ? Buffer.from(this.data.subarray(this.stylesStart, size)) : Buffer.alloc(0);
        this.changed = false;
    }

    get(index) {
        let pos = this.stringOffsets[index];
        if (pos === undefined) throw new ApkError("string " + index + " is not in the pool");
        const data = this.stringData;
        if (this.utf8) {
            [, pos] = utf8Length(data, pos);
            let length;
            [length, pos] = utf8Length(data, pos);
            return data.subarray(pos, pos + length).toString("utf8");
        }
        let length;
        [length, pos] = utf16Length(data, pos);
        return data.subarray(pos, pos + 2 * length).toString("utf16le");
    }

    // Point string number `index` at new text. The old bytes stay unused, so every other
    // string, and every place that refers to a string by number, is unchanged.
    set(index, text) {
        let encoded;
        if (this.utf8) {
            const raw = Buffer.from(text, "utf8");
            const chars = Buffer.byteLength(text, "utf16le") / 2;
            if (chars > 0x7FFF || raw.length > 0x7FFF) throw new ApkError("name is too long");
            const parts = [];
            for (const value of [chars, raw.length])
                parts.push(value < 0x80 ? Buffer.from([value]) : Buffer.from([0x80 | (value >> 8), value & 0xFF]));
            encoded = Buffer.concat([...parts, raw, Buffer.from([0])]);
        } else {
            const raw = Buffer.from(text, "utf16le");
            const chars = raw.length / 2;
            if (chars > 0x7FFF) throw new ApkError("name is too long");
            const head = Buffer.alloc(2);
            head.writeUInt16LE(chars);
            encoded = Buffer.concat([head, raw, Buffer.alloc(2)]);
        }
        this.stringOffsets[index] = this.stringData.length;
        this.stringData = Buffer.concat([this.stringData, encoded]);
        this.changed = true;
    }

    // Add a new string at the end and return its number.
    add(text) {
        const index = this.count;
        this.stringOffsets.push(0);
        this.count += 1;
        this.set(index, text);
        return index;
    }

    build() {
        const stringData = Buffer.concat([this.stringData, Buffer.alloc((4 - (this.stringData.length % 4)) % 4)]);
        const stringsStart = this.headerSize + 4 * (this.count + this.styleCount);
        const stylesStart = this.styleCount ? stringsStart + stringData.length : 0;
        const size = stringsStart + stringData.length + this.styleData.length;
        // A changed string may no longer be in sorted order, so drop the "sorted" mark.
        const flags = this.changed ? (this.flags & ~SORTED_FLAG) >>> 0 : this.flags;
        const header = Buffer.from(this.data.subarray(0, this.headerSize));
        header.writeUInt16LE(RES_STRING_POOL, 0);
        header.writeUInt16LE(this.headerSize, 2);
        header.writeUInt32LE(size, 4);
        header.writeUInt32LE(this.count, 8);
        header.writeUInt32LE(this.styleCount, 12);
        header.writeUInt32LE(flags, 16);
        header.writeUInt32LE(stringsStart, 20);
        header.writeUInt32LE(stylesStart, 24);
        const offsets = Buffer.alloc(4 * (this.count + this.styleCount));
        this.stringOffsets.forEach((v, i) => offsets.writeUInt32LE(v, 4 * i));
        this.styleOffsets.forEach((v, i) => offsets.writeUInt32LE(v, 4 * (this.count + i)));
        return Buffer.concat([header, offsets, stringData, this.styleData]);
    }
}

// Swap a child chunk and grow the file's outer chunk to match.
function replaceChunk(data, offset, oldSize, newChunk) {
    const out = Buffer.concat([data.subarray(0, offset), newChunk, data.subarray(offset + oldSize)]);
    out.writeUInt32LE(out.length, 4);
    return out;
}

// ---------------------------------------------------------------------------
// Compiled XML (AndroidManifest.xml, adaptive icons)
// ---------------------------------------------------------------------------

// Walks a compiled XML file: calls onElement(element, depth, ext, chunkHeaderSize) for each
// start tag, with the string pool and resource-id map read so far. Returns the pool.
function walkXml(data, what, onElement) {
    const [kind, headerSize, size] = chunkHeader(data, 0);
    if (kind !== RES_XML) throw new ApkError(what);
    let pool = null, resourceIds = [], depth = 0, offset = headerSize;
    while (offset < size) {
        const [ckind, chunkHeaderSize, chunkSize] = chunkHeader(data, offset);
        if (ckind === RES_STRING_POOL && pool === null) pool = new StringPool(data, offset);
        else if (ckind === RES_XML_RESOURCE_MAP) {
            const count = Math.floor((chunkSize - chunkHeaderSize) / 4);
            resourceIds = [];
            for (let i = 0; i < count; i++) resourceIds.push(data.readUInt32LE(offset + chunkHeaderSize + 4 * i));
        } else if (ckind === RES_XML_START_ELEMENT && pool !== null) {
            depth += 1;
            const ext = offset + chunkHeaderSize;
            const nameIndex = data.readUInt32LE(ext + 4);
            const element = nameIndex !== NO_ENTRY ? pool.get(nameIndex) : "";
            const attrStart = data.readUInt16LE(ext + 8), attrSize = data.readUInt16LE(ext + 10), attrCount = data.readUInt16LE(ext + 12);
            const attrs = [];
            for (let n = 0; n < attrCount; n++) {
                const at = ext + attrStart + n * attrSize;
                attrs.push({ at, name: data.readUInt32LE(at + 4), type: data[at + 15], value: data.readUInt32LE(at + 16) });
            }
            onElement(element, depth, attrs, pool, resourceIds);
        } else if (ckind === RES_XML_START_ELEMENT + 1) depth -= 1;   // end element
        offset += chunkSize;
    }
    return pool;
}

// Labels of <application>, <activity> and <activity-alias>, as [element, value type, value, offset].
function manifestLabels(data) {
    const labels = [];
    const pool = walkXml(data, "AndroidManifest.xml isn't a compiled Android manifest", (element, depth, attrs, pool, ids) => {
        if (!["application", "activity", "activity-alias"].includes(element)) return;
        for (const a of attrs) {
            let isLabel = a.name < ids.length && ids[a.name] === ATTR_LABEL;
            if (!isLabel && !ids.length && pool.get(a.name) === "label") isLabel = true;
            if (isLabel) labels.push([element, a.type, a.value, a.at]);
        }
    });
    if (pool === null) throw new ApkError("AndroidManifest.xml has no string pool");
    return [pool, labels];
}

// Every attribute in a compiled XML file, as [element, depth, attribute id or name, type, value]
// (one [element, depth, null, null, null] row per element first).
function xmlAttributes(data) {
    const found = [];
    walkXml(data, "not a compiled Android XML file", (element, depth, attrs, pool, ids) => {
        found.push([element, depth, null, null, null]);
        for (const a of attrs) found.push([element, depth, a.name < ids.length ? ids[a.name] : pool.get(a.name), a.type, a.value]);
    });
    return found;
}

// ---------------------------------------------------------------------------
// resources.arsc
// ---------------------------------------------------------------------------

const FLAG_SPARSE = 0x01;
const FLAG_OFFSET16 = 0x02;
const ENTRY_FLAG_COMPLEX = 0x0001;
const ENTRY_FLAG_COMPACT = 0x0008;

// [value type, value, where the value's 4 data bytes are] for one entry of a ResTable_type, or null.
function entryValueAt(data, offset, headerSize, entryId) {
    const flags = data[offset + 9];
    const entryCount = data.readUInt32LE(offset + 12), entriesStart = data.readUInt32LE(offset + 16);
    const indexAt = offset + headerSize;
    let entryOffset = null;
    if (flags & FLAG_SPARSE) {
        for (let n = 0; n < entryCount; n++) {
            const idx = data.readUInt16LE(indexAt + 4 * n), half = data.readUInt16LE(indexAt + 4 * n + 2);
            if (idx === entryId) { entryOffset = half * 4; break; }
            if (idx > entryId) break;
        }
    } else if (entryId < entryCount) {
        if (flags & FLAG_OFFSET16) {
            const half = data.readUInt16LE(indexAt + 2 * entryId);
            entryOffset = half === 0xFFFF ? null : half * 4;
        } else {
            const value = data.readUInt32LE(indexAt + 4 * entryId);
            entryOffset = value === NO_ENTRY ? null : value;
        }
    }
    if (entryOffset === null) return null;
    const at = offset + entriesStart + entryOffset;
    const entrySize = data.readUInt16LE(at), entryFlags = data.readUInt16LE(at + 2);
    // Compact entry: the key sits in the size field, the type in the flags' top byte.
    if (entryFlags & ENTRY_FLAG_COMPACT) return [entryFlags >> 8, data.readUInt32LE(at + 4), at + 4];
    if (entryFlags & ENTRY_FLAG_COMPLEX) return null;
    const valueAt = at + entrySize;
    return [data[valueAt + 3], data.readUInt32LE(valueAt + 4), valueAt + 4];
}

// Calls fn(typeChunkOffset, headerSize) for every ResTable_type chunk of resourceId's package and type.
function eachTypeChunk(data, resourceId, fn) {
    const [kind, headerSize, size] = chunkHeader(data, 0);
    if (kind !== RES_TABLE) throw new ApkError("resources.arsc isn't a compiled resource table");
    const packageId = resourceId >>> 24, typeId = (resourceId >>> 16) & 0xFF;
    let offset = headerSize;
    while (offset < size) {
        const [ckind, chunkHeaderSize, chunkSize] = chunkHeader(data, offset);
        if (ckind === RES_TABLE_PACKAGE && data.readUInt32LE(offset + 8) === packageId) {
            let inner = offset + chunkHeaderSize;
            while (inner < offset + chunkSize) {
                const [ikind, iheader, isize] = chunkHeader(data, inner);
                if (ikind === RES_TABLE_TYPE && data[inner + 8] === typeId) fn(inner, iheader);
                inner += isize;
            }
        }
        offset += chunkSize;
    }
}

function entryValues(data, resourceId) {
    const found = [];
    eachTypeChunk(data, resourceId, (at, header) => {
        const v = entryValueAt(data, at, header, resourceId & 0xFFFF);
        if (v !== null) found.push([v[0], v[1]]);
    });
    return found;
}

// Every string-pool index holding a string value for resourceId, across all languages and
// screen sizes. Follows one level of reference.
function tableStringValues(data, resourceId) {
    const results = [];
    for (const [type, value] of entryValues(data, resourceId)) {
        if (type === TYPE_STRING) results.push(value);
        else if (type === TYPE_REFERENCE && value !== resourceId)
            for (const [otherType, other] of entryValues(data, value)) if (otherType === TYPE_STRING) results.push(other);
    }
    return results;
}

// Every config of a resource as [screen density, value type, value, value offset]. A config
// that points at another resource is followed (a few levels at most).
function tableEntries(data, resourceId, depth = 0) {
    const results = [];
    eachTypeChunk(data, resourceId, (at, header) => {
        const found = entryValueAt(data, at, header, resourceId & 0xFFFF);
        if (found === null) return;
        const density = data.readUInt16LE(at + 20 + 14);
        const [type, value, valueAt] = found;
        if (type === TYPE_REFERENCE && depth < 4 && value !== resourceId) results.push(...tableEntries(data, value, depth + 1));
        else results.push([density, type, value, valueAt]);
    });
    return results;
}

function tablePool(data) {
    const [kind, headerSize] = chunkHeader(data, 0);
    if (kind !== RES_TABLE) throw new ApkError("resources.arsc isn't a compiled resource table");
    return new StringPool(data, headerSize);
}

const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------------------
// The rename
// ---------------------------------------------------------------------------

// Returns [manifest, table, old names] with every app/activity label renamed.
function rename(manifest, table, newName, log = console.log) {
    const [mpool, labels] = manifestLabels(manifest);
    if (!labels.length) throw new ApkError("the manifest has no app name (android:label) to change");
    const tpool = tablePool(table);
    const oldNames = [];
    const manifestIndexes = new Set(), tableIndexes = new Set();
    for (const [element, type, value] of labels) {
        if (type === TYPE_STRING) manifestIndexes.add(value);
        else if (type === TYPE_REFERENCE) {
            const indexes = tableStringValues(table, value);
            if (!indexes.length) log("  note: the " + element + " label points at a resource with no plain text; left as it is");
            for (const i of indexes) tableIndexes.add(i);
        }
    }
    for (const index of [...manifestIndexes].sort((a, b) => a - b)) { oldNames.push(mpool.get(index)); mpool.set(index, newName); }
    for (const index of [...tableIndexes].sort((a, b) => a - b)) {
        if (index < tpool.count) { oldNames.push(tpool.get(index)); tpool.set(index, newName); }
    }
    if (mpool.changed) manifest = replaceChunk(manifest, mpool.offset, mpool.size, mpool.build());
    if (tpool.changed) table = replaceChunk(table, tpool.offset, tpool.size, tpool.build());
    if (!oldNames.length) throw new ApkError("found the app's label but no text to change");
    return [manifest, table, oldNames];
}

// The current labels, for checking a result.
function appNames(manifest, table) {
    const [mpool, labels] = manifestLabels(manifest);
    const tpool = tablePool(table);
    const names = [];
    for (const [element, type, value] of labels) {
        if (type === TYPE_STRING) names.push([element, mpool.get(value)]);
        else if (type === TYPE_REFERENCE) for (const i of tableStringValues(table, value)) names.push([element, tpool.get(i)]);
    }
    return names;
}

// ---------------------------------------------------------------------------
// The icon
// ---------------------------------------------------------------------------
// The TITSI pictures ship ready-made in TITSI-icon/ next to this file, so nothing needs
// resizing here. The original icon files stay in the APK untouched: the new pictures go in
// as new files under res/titsi/, and only the icon's entries in resources.arsc are pointed at
// them. An adaptive icon (Android 8 and up) keeps its shape and background; only its front
// layer becomes the TITSI picture.

const ICON_DIR_NAME = "TITSI-icon";
const ICON_FILES_LIST = "TITSI-files.txt";
const NEW_ICON_FOLDER = "res/titsi/";

// Resource ids of the app's icons: [[resource id, isRound]].
function manifestIcons(manifest) {
    const icons = [];
    for (const [element, , attr, type, value] of xmlAttributes(manifest)) {
        if (["application", "activity", "activity-alias"].includes(element) && type === TYPE_REFERENCE) {
            if (attr === ATTR_ICON || attr === "icon") icons.push([value, false]);
            else if (attr === ATTR_ROUND_ICON || attr === "roundIcon") icons.push([value, true]);
        }
    }
    const seen = new Set();
    return icons.filter(([id, round]) => { const k = id + ":" + round; if (seen.has(k)) return false; seen.add(k); return true; });
}

// {kind: {pixel size: file}} for the ready-made TITSI pictures.
function iconFiles(iconDir) {
    const files = { legacy: {}, round: {}, foreground: {} };
    let names;
    try { names = fs.readdirSync(iconDir); } catch (e) { throw new ApkError("the TITSI icon folder is missing: " + iconDir); }
    for (const name of names) {
        const parts = name.startsWith("android-") && name.endsWith(".png") ? name.slice(0, -4).split("-") : [];
        if (parts.length === 3 && parts[1] in files && /^\d+$/.test(parts[2])) files[parts[1]][Number(parts[2])] = path.join(iconDir, name);
    }
    for (const [kind, sizes] of Object.entries(files))
        if (!Object.keys(sizes).length) throw new ApkError("no android-" + kind + "-*.png pictures in " + iconDir);
    return files;
}

// The picture for a screen density: the smallest one at least as big as needed. Configs
// without a density (default, any, none) get the biggest picture.
function pickSize(sizes, density, base) {
    const all = Object.keys(sizes).map(Number);
    if ([0, 0xFFFE, 0xFFFF].includes(density)) return Math.max(...all);
    const wanted = base * density / 160.0;
    const bigger = all.filter((s) => s >= wanted - 0.5);
    return bigger.length ? Math.min(...bigger) : Math.max(...all);
}

// Work out the icon change: [[value offset in table, new path, picture file]].
function planIcon(manifest, table, readApkFile, pictures, log = console.log) {
    const icons = manifestIcons(manifest);
    if (!icons.length) throw new ApkError("the manifest has no app icon (android:icon) to change");
    const pool = tablePool(table);
    const plan = new Map();
    const use = (valueAt, kind, density, base) => {
        if (plan.has(valueAt)) return;   // the same file serves both icon and roundIcon: keep the square one
        const size = pickSize(pictures[kind], density, base);
        plan.set(valueAt, [NEW_ICON_FOLDER + kind + "-" + size + ".png", pictures[kind][size]]);
    };
    // Square icons first (Python's stable sort on is_round).
    const ordered = icons.filter((i) => !i[1]).concat(icons.filter((i) => i[1]));
    for (const [resourceId, isRound] of ordered) {
        const entries = tableEntries(table, resourceId);
        if (!entries.length) log("  note: icon resource 0x" + resourceId.toString(16).padStart(8, "0") + " has no files; left as it is");
        for (const [density, type, value, valueAt] of entries) {
            if (type !== TYPE_STRING) { log("  note: one config of the icon isn't a file; left as it is"); continue; }
            const p = pool.get(value);
            let layers = null;
            if (p.toLowerCase().endsWith(".xml")) {
                let found;
                try { found = xmlAttributes(readApkFile(p)); } catch (e) { found = []; }
                if (found.length && found[0][0] === "adaptive-icon") {
                    layers = found.filter(([element, depth, attr, t]) => element === "foreground" && depth === 2 &&
                        (attr === ATTR_DRAWABLE || attr === "drawable") && t === TYPE_REFERENCE).map((r) => r[4]);
                    if (found.some((r) => r[0] === "monochrome")) log("  note: the themed (one-colour) icon layer is left as it is");
                }
            }
            if (layers && layers.length) {
                for (const layer of layers)
                    for (const [layerDensity, layerType, , layerAt] of tableEntries(table, layer))
                        if (layerType === TYPE_STRING) use(layerAt, "foreground", layerDensity, 108);
            } else use(valueAt, isRound ? "round" : "legacy", density, 48);
        }
    }
    if (!plan.size) throw new ApkError("found the app's icon but no picture files to change");
    const kinds = [...plan.values()].map(([p]) => p.split("/").pop().split("-")[0]);
    const fg = kinds.filter((k) => k === "foreground").length;
    log("  icon: " + fg + " front layer(s) of an adaptive icon, " + (kinds.length - fg) + " plain icon file(s)");
    return [...plan.entries()].sort((a, b) => a[0] - b[0]).map(([valueAt, [p, source]]) => [valueAt, p, source]);
}

// Point each planned icon config at its new file. Returns the new table.
function applyIcon(table, plan) {
    const pool = tablePool(table);
    const out = Buffer.from(table);
    const numbers = new Map();
    for (const [valueAt, p] of plan) {
        if (!numbers.has(p)) numbers.set(p, pool.add(p));
        out.writeUInt32LE(numbers.get(p), valueAt);
    }
    return replaceChunk(out, pool.offset, pool.size, pool.build());
}

// True when every icon config in the table now points at a TITSI picture.
function checkIcon(manifest, table, readApkFile, pictures) {
    const pool = tablePool(table);
    for (const [valueAt, p] of planIcon(manifest, table, readApkFile, pictures, () => {}))
        if (pool.get(table.readUInt32LE(valueAt)) !== p) return false;
    return true;
}

// ---------------------------------------------------------------------------
// Reading the APK (a zip)
// ---------------------------------------------------------------------------

function openZip(file) {
    const data = fs.readFileSync(file);
    let eocd = -1;
    for (let i = data.length - 22; i >= Math.max(0, data.length - 65557); i--)
        if (data.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new ApkError("not a zip file");
    const count = data.readUInt16LE(eocd + 10);
    let p = data.readUInt32LE(eocd + 16);
    const entries = new Map();
    for (let i = 0; i < count; i++) {
        if (data.readUInt32LE(p) !== 0x02014b50) throw new ApkError("broken zip directory");
        const method = data.readUInt16LE(p + 10), csize = data.readUInt32LE(p + 20), usize = data.readUInt32LE(p + 24);
        const nameLen = data.readUInt16LE(p + 28), extraLen = data.readUInt16LE(p + 30), commentLen = data.readUInt16LE(p + 32);
        const local = data.readUInt32LE(p + 42);
        entries.set(data.toString("utf8", p + 46, p + 46 + nameLen), { method, csize, usize, local });
        p += 46 + nameLen + extraLen + commentLen;
    }
    return (name) => {
        const e = entries.get(name);
        if (!e) { const err = new ApkError("'There is no item named " + JSON.stringify(name).slice(1, -1) + " in the archive'"); err.missing = true; throw err; }
        const start = e.local + 30 + data.readUInt16LE(e.local + 26) + data.readUInt16LE(e.local + 28);
        const raw = data.subarray(start, start + e.csize);
        if (e.method === 0) return Buffer.from(raw);
        if (e.method === 8) return zlib.inflateRawSync(raw);
        throw new ApkError(name + ": unknown compression " + e.method);
    };
}

// ---------------------------------------------------------------------------
// Command line
// ---------------------------------------------------------------------------

const HELP = `usage: TN_AppName_v3.2.cjs [-h] [--project PROJECT] [--apk APK] [--keep-icon] [--keep-name]
                            [--icons ICONS] [--undo] [--dry-run] [name]

Rename the TiTS Android app and give it the TITSI icon.

positional arguments:
  name               new app name (default: TITSI)

options:
  -h, --help         show this help message and exit
  --project PROJECT  your TITS-Modding folder (default: the folder above this file)
  --apk APK          the untouched TiTS APK (default: the one in original/)
  --keep-icon        only rename; keep the game's own icon
  --keep-name        only change the icon; keep the game's name
  --icons ICONS      folder with the android-*.png pictures (default: TITSI-icon next to this file)
  --undo             put the original name and icon back in extracted/apk
  --dry-run          show what would change, write nothing`;

function parseArgs(argv) {
    const here = __dirname;
    const args = { name: DEFAULT_NAME, project: path.dirname(here), apk: null, keepIcon: false, keepName: false,
        icons: path.join(here, ICON_DIR_NAME), undo: false, dryRun: false };
    let named = false;
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        const value = () => { if (i + 1 >= argv.length) throw new Error("argument " + a + ": expected one argument"); return argv[++i]; };
        if (a === "-h" || a === "--help") { console.log(HELP); process.exit(0); }
        else if (a === "--project") args.project = value();
        else if (a === "--apk") args.apk = value();
        else if (a === "--icons") args.icons = value();
        else if (a === "--keep-icon") args.keepIcon = true;
        else if (a === "--keep-name") args.keepName = true;
        else if (a === "--undo") args.undo = true;
        else if (a === "--dry-run") args.dryRun = true;
        else if (a.startsWith("--") && a.includes("=") && ["--project", "--apk", "--icons"].includes(a.split("=")[0])) {
            args[a.slice(2, a.indexOf("="))] = a.slice(a.indexOf("=") + 1);
        } else if (a.startsWith("-") && a !== "-") throw new Error("unrecognized arguments: " + a);
        else if (!named) { args.name = a; named = true; }
        else throw new Error("unrecognized arguments: " + a);
    }
    return args;
}

function main(argv) {
    let args;
    try { args = parseArgs(argv); }
    catch (e) { console.error(HELP.split("\n\n")[0] + "\nTN_AppName_v3.2.cjs: error: " + e.message); return 2; }

    if (args.keepIcon && args.keepName && !args.undo) { console.log("STOP: --keep-icon and --keep-name together leave nothing to do."); return 1; }
    const project = path.resolve(args.project);
    let apk = args.apk;
    if (!apk) {
        const dir = path.join(project, "original");
        let apks = [];
        try { apks = fs.readdirSync(dir).filter((n) => n.endsWith(".apk")).sort(byCodePoint).map((n) => path.join(dir, n)); } catch (e) { /* none */ }
        if (apks.length !== 1) {
            console.log("STOP: put exactly one untouched TiTS APK in " + dir + " (found " + apks.length + "), or name it with --apk.");
            return 1;
        }
        apk = apks[0];
    }
    const target = path.join(project, "extracted", "apk");
    if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) {
        console.log("STOP: " + target + " doesn't exist. Unpack the APK first (step 3 of the build guide).");
        return 1;
    }
    const name = args.name.trim();
    if (!name) { console.log("STOP: the name is empty."); return 1; }

    let read, manifest, table;
    try {
        read = openZip(apk);
        manifest = read("AndroidManifest.xml");
        table = read("resources.arsc");
    } catch (e) {
        console.log("STOP: couldn't read " + apk + ": " + e.message);
        return 1;
    }
    let plan = [], newManifest = manifest, newTable = table, old = [];
    try {
        if (!args.undo && !args.keepName) {
            [newManifest, newTable, old] = rename(manifest, table, name);
            const check = appNames(newManifest, newTable);
            if (!check.length || check.some(([, label]) => label !== name)) throw new ApkError("the renamed files don't read back as '" + name + "'");
        }
        if (!args.undo && !args.keepIcon) {
            const pictures = iconFiles(path.resolve(args.icons));
            plan = planIcon(newManifest, newTable, read, pictures);
            newTable = applyIcon(newTable, plan);
            if (!checkIcon(newManifest, newTable, read, pictures)) throw new ApkError("the new icon doesn't read back from resources.arsc");
        }
    } catch (e) {
        if (!(e instanceof ApkError || e instanceof RangeError)) throw e;
        console.log("STOP: " + e.message + ". Nothing was changed.");
        return 1;
    }

    if (args.undo) console.log("Putting back the original app name and icon from " + path.basename(apk));
    else {
        if (old.length) console.log("App name: " + [...new Set(old)].sort(byCodePoint).join(", ") + " -> " + name);
        if (plan.length) console.log("App icon: the TITSI picture (" + new Set(plan.map((p) => p[1])).size + " sizes)");
    }
    if (args.dryRun) { console.log("DRY RUN: nothing written."); return 0; }
    fs.writeFileSync(path.join(target, "AndroidManifest.xml"), newManifest);
    fs.writeFileSync(path.join(target, "resources.arsc"), newTable);
    const folder = path.join(target, ...NEW_ICON_FOLDER.replace(/^\/+|\/+$/g, "").split("/"));
    fs.rmSync(folder, { recursive: true, force: true });
    const listed = ["AndroidManifest.xml", "resources.arsc"];
    const files = [...new Map(plan.map(([, p, source]) => [p + "\0" + source, [p, source]])).values()]
        .sort((a, b) => byCodePoint(a[0], b[0]) || byCodePoint(a[1], b[1]));
    for (const [p, source] of files) {
        const destination = path.join(target, ...p.split("/"));
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.copyFileSync(source, destination);
        listed.push(p);
    }
    fs.writeFileSync(path.join(target, ICON_FILES_LIST), listed.join("\n") + "\n", "utf8");
    console.log("Wrote " + listed.length + " files to " + target + " (listed in " + ICON_FILES_LIST + ")");
    console.log("Now pack the APK (step 9): it adds them with zip -0 -@ < " + ICON_FILES_LIST + ".");
    return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { main, rename, appNames, planIcon, applyIcon, checkIcon, iconFiles, StringPool, ApkError };
