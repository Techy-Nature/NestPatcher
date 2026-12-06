// Replace the icon and version information of a Windows program (PE file), for the NestPatcher
// .exe: node.exe carries Node's own. No tools needed (rcedit, windres): the resource table is
// read into a tree, the icon and version entries are swapped, and the whole table is written to
// a new section at the end of the file, which the resource directory then points to. The old
// table stays in the file unused. The program's Authenticode signature (Node's) no longer
// matches, so it is removed.
//   setIconAndVersion(exeBuffer, icoBuffer, { version: "2.0", strings: {...} }) -> new Buffer
//   readResources(exeBuffer) -> the resource tree, for checks
"use strict";

const RT_ICON = 3, RT_GROUP_ICON = 14, RT_VERSION = 16;
const align = (n, a) => Math.ceil(n / a) * a;

function headers(d) {
    if (d.toString("latin1", 0, 2) !== "MZ") throw new Error("not a Windows program");
    const pe = d.readUInt32LE(0x3c);
    if (d.toString("latin1", pe, pe + 4) !== "PE\0\0") throw new Error("not a PE file");
    const count = d.readUInt16LE(pe + 6), optSize = d.readUInt16LE(pe + 20), opt = pe + 24;
    const is64 = d.readUInt16LE(opt) === 0x20b;
    const dirs = opt + (is64 ? 112 : 96);
    const sections = [];
    for (let i = 0; i < count; i++) {
        const at = opt + optSize + 40 * i;
        sections.push({ at, name: d.toString("latin1", at, at + 8).replace(/\0+$/, ""), vsize: d.readUInt32LE(at + 8),
            va: d.readUInt32LE(at + 12), rsize: d.readUInt32LE(at + 16), raw: d.readUInt32LE(at + 20) });
    }
    return { pe, opt, dirs, sections, sectionTable: opt + optSize,
        fileAlign: d.readUInt32LE(opt + 36), sectionAlign: d.readUInt32LE(opt + 32) };
}

function rvaToOffset(h, rva) {
    for (const s of h.sections) if (rva >= s.va && rva < s.va + Math.max(s.vsize, s.rsize)) return s.raw + rva - s.va;
    throw new Error("address " + rva.toString(16) + " is in no section");
}

// The tree: { entries: [{ key: number | string, dir?: tree, data?: Buffer, codePage? }], attrs }.
function readResources(d) {
    const h = headers(d);
    const rva = d.readUInt32LE(h.dirs + 16);
    if (!rva) return { attrs: Buffer.alloc(12), entries: [] };
    const base = rvaToOffset(h, rva);
    const readDir = (off, depth) => {
        if (depth > 3) throw new Error("resource table nested too deep");
        const at = base + off;
        const n = d.readUInt16LE(at + 12) + d.readUInt16LE(at + 14);
        const node = { attrs: Buffer.from(d.subarray(at, at + 12)), entries: [] };
        for (let i = 0; i < n; i++) {
            const e = at + 16 + 8 * i;
            const nameField = d.readUInt32LE(e), target = d.readUInt32LE(e + 4);
            let key;
            if (nameField & 0x80000000) {
                const s = base + (nameField & 0x7fffffff);
                key = d.toString("utf16le", s + 2, s + 2 + 2 * d.readUInt16LE(s));
            } else key = nameField;
            if (target & 0x80000000) node.entries.push({ key, dir: readDir(target & 0x7fffffff, depth + 1) });
            else {
                const de = base + target;
                const dataOff = rvaToOffset(h, d.readUInt32LE(de));
                node.entries.push({ key, data: Buffer.from(d.subarray(dataOff, dataOff + d.readUInt32LE(de + 4))),
                    codePage: d.readUInt32LE(de + 8) });
            }
        }
        return node;
    };
    return readDir(0, 0);
}

// Named entries first (sorted case-insensitively by Windows' rules, here plain upper-case), then
// numbered ones, sorted: what the loader's binary search expects.
function sortEntries(entries) {
    const named = entries.filter((e) => typeof e.key === "string").sort((a, b) => {
        const x = a.key.toUpperCase(), y = b.key.toUpperCase();
        return x < y ? -1 : x > y ? 1 : 0;
    });
    const ids = entries.filter((e) => typeof e.key === "number").sort((a, b) => a.key - b.key);
    return [named, ids];
}

// The tree as resource table bytes for a section at virtual address `rva`.
function writeResources(tree, rva) {
    // Pass 1: lay out directories (breadth first), then name strings, then data entries, then data.
    const dirs = [], strings = new Map(), leaves = [];
    const queue = [tree];
    while (queue.length) {
        const node = queue.shift();
        dirs.push(node);
        const [named, ids] = sortEntries(node.entries);
        node.sorted = named.concat(ids);
        node.namedCount = named.length;
        for (const e of node.sorted) {
            if (typeof e.key === "string" && !strings.has(e.key)) strings.set(e.key, 0);
            if (e.dir) queue.push(e.dir); else leaves.push(e);
        }
    }
    let pos = 0;
    for (const node of dirs) { node.off = pos; pos += 16 + 8 * node.sorted.length; }
    for (const key of strings.keys()) { strings.set(key, pos); pos += 2 + 2 * key.length; }
    pos = align(pos, 4);
    for (const leaf of leaves) { leaf.entryOff = pos; pos += 16; }
    for (const leaf of leaves) { pos = align(pos, 8); leaf.dataOff = pos; pos += leaf.data.length; }
    const out = Buffer.alloc(align(pos, 8));
    // Pass 2: write.
    for (const node of dirs) {
        node.attrs.copy(out, node.off, 0, 12);
        out.writeUInt16LE(node.namedCount, node.off + 12);
        out.writeUInt16LE(node.sorted.length - node.namedCount, node.off + 14);
        node.sorted.forEach((e, i) => {
            const at = node.off + 16 + 8 * i;
            out.writeUInt32LE(typeof e.key === "string" ? (0x80000000 | strings.get(e.key)) >>> 0 : e.key, at);
            out.writeUInt32LE(e.dir ? (0x80000000 | e.dir.off) >>> 0 : e.entryOff, at + 4);
        });
    }
    for (const [key, at] of strings) { out.writeUInt16LE(key.length, at); out.write(key, at + 2, "utf16le"); }
    for (const leaf of leaves) {
        out.writeUInt32LE(rva + leaf.dataOff, leaf.entryOff);
        out.writeUInt32LE(leaf.data.length, leaf.entryOff + 4);
        out.writeUInt32LE(leaf.codePage || 0, leaf.entryOff + 8);
        leaf.data.copy(out, leaf.dataOff);
    }
    for (const node of dirs) { delete node.sorted; delete node.namedCount; delete node.off; }
    for (const leaf of leaves) { delete leaf.entryOff; delete leaf.dataOff; }
    return out;
}

// .ico file -> [{ width, height, planes, bits, data }].
function readIco(ico) {
    if (ico.readUInt16LE(0) !== 0 || ico.readUInt16LE(2) !== 1) throw new Error("not an .ico file");
    const out = [];
    for (let i = 0; i < ico.readUInt16LE(4); i++) {
        const at = 6 + 16 * i;
        const size = ico.readUInt32LE(at + 8), offset = ico.readUInt32LE(at + 12);
        out.push({ width: ico[at], height: ico[at + 1], colors: ico[at + 2], planes: ico.readUInt16LE(at + 4) || 1,
            bits: ico.readUInt16LE(at + 6) || 32, data: Buffer.from(ico.subarray(offset, offset + size)) });
    }
    return out;
}

// GRPICONDIR: the .ico directory with resource ids in place of file offsets.
function groupIcon(images, firstId) {
    const g = Buffer.alloc(6 + 14 * images.length);
    g.writeUInt16LE(1, 2);
    g.writeUInt16LE(images.length, 4);
    images.forEach((img, i) => {
        const at = 6 + 14 * i;
        g[at] = img.width; g[at + 1] = img.height; g[at + 2] = img.colors;
        g.writeUInt16LE(img.planes, at + 4); g.writeUInt16LE(img.bits, at + 6);
        g.writeUInt32LE(img.data.length, at + 8); g.writeUInt16LE(firstId + i, at + 12);
    });
    return g;
}

// One VS_VERSIONINFO-style block: wLength, wValueLength, wType, key, padding, value, children.
function block(key, value, children = [], text = false) {
    const keyBuf = Buffer.from(key + "\0", "utf16le");
    const head = 6 + keyBuf.length;
    const valueAt = align(head, 4);
    const valueBuf = value || Buffer.alloc(0);
    let size = valueAt + valueBuf.length;
    const parts = [];
    for (const c of children) { const start = align(size, 4); parts.push([start, c]); size = start + c.length; }
    const out = Buffer.alloc(size);
    out.writeUInt16LE(size, 0);
    out.writeUInt16LE(text ? valueBuf.length / 2 : valueBuf.length, 2);
    out.writeUInt16LE(text ? 1 : 0, 4);
    keyBuf.copy(out, 6);
    valueBuf.copy(out, valueAt);
    for (const [start, c] of parts) c.copy(out, start);
    return out;
}

function versionInfo(version, strings) {
    const nums = (version + ".0.0.0").split(".").slice(0, 4).map((n) => parseInt(n, 10) || 0);
    const fixed = Buffer.alloc(52);
    fixed.writeUInt32LE(0xfeef04bd, 0);
    fixed.writeUInt32LE(0x00010000, 4);
    fixed.writeUInt32LE((nums[0] << 16 | nums[1]) >>> 0, 8); fixed.writeUInt32LE((nums[2] << 16 | nums[3]) >>> 0, 12);
    fixed.writeUInt32LE((nums[0] << 16 | nums[1]) >>> 0, 16); fixed.writeUInt32LE((nums[2] << 16 | nums[3]) >>> 0, 20);
    fixed.writeUInt32LE(0x3f, 24);         // flags mask
    fixed.writeUInt32LE(0x40004, 32);      // VOS_NT_WINDOWS32
    fixed.writeUInt32LE(1, 36);            // VFT_APP
    const table = block("040904b0", null, Object.entries(strings).map(([k, v]) =>
        block(k, Buffer.from(v + "\0", "utf16le"), [], true)), true);
    const translation = Buffer.alloc(4);
    translation.writeUInt16LE(0x0409, 0); translation.writeUInt16LE(1200, 2);
    return block("VS_VERSION_INFO", fixed, [
        block("StringFileInfo", null, [table], true),
        block("VarFileInfo", null, [block("Translation", translation)], true),
    ]);
}

// The language entries under a type's first name (e.g. RT_VERSION/1/1033), or a default.
function firstLeafPath(tree, type) {
    const t = tree.entries.find((e) => e.key === type && e.dir);
    if (!t || !t.dir.entries.length) return { name: 1, lang: 1033 };
    const name = t.dir.entries[0];
    const lang = name.dir && name.dir.entries.length ? name.dir.entries[0].key : 1033;
    return { name: name.key, lang };
}

function setIconAndVersion(exe, ico, opts) {
    const d = Buffer.from(exe);
    const h = headers(d);
    const tree = readResources(d);
    const group = firstLeafPath(tree, RT_GROUP_ICON), ver = firstLeafPath(tree, RT_VERSION);
    const attrs = () => Buffer.alloc(12);
    const leaf = (key, data) => ({ key, data, codePage: 0 });
    const typeDir = (type, entries) => ({ key: type, dir: { attrs: attrs(), entries } });
    const images = readIco(ico);
    tree.entries = tree.entries.filter((e) => ![RT_ICON, RT_GROUP_ICON, RT_VERSION].includes(e.key));
    tree.entries.push(typeDir(RT_ICON, images.map((img, i) =>
        ({ key: i + 1, dir: { attrs: attrs(), entries: [leaf(group.lang, img.data)] } }))));
    tree.entries.push(typeDir(RT_GROUP_ICON, [{ key: group.name, dir: { attrs: attrs(), entries: [leaf(group.lang, groupIcon(images, 1))] } }]));
    tree.entries.push(typeDir(RT_VERSION, [{ key: ver.name, dir: { attrs: attrs(), entries: [leaf(ver.lang, versionInfo(opts.version, opts.strings))] } }]));

    // The new section goes after the last one, in memory and in the file.
    const last = h.sections.reduce((a, b) => (b.va > a.va ? b : a));
    const rawEnd = h.sections.reduce((m, s) => Math.max(m, s.raw + s.rsize), 0);
    const va = align(last.va + Math.max(last.vsize, last.rsize), h.sectionAlign);
    const table = writeResources(tree, va);
    const rawSize = align(table.length, h.fileAlign);
    const headerAt = h.sectionTable + 40 * h.sections.length;
    const firstRaw = Math.min(...h.sections.map((s) => s.raw));
    if (headerAt + 40 > firstRaw) throw new Error("no room for another section header");

    // Drop the Authenticode signature (it sits after the sections) and anything after them.
    const out = Buffer.alloc(rawEnd + rawSize);
    d.copy(out, 0, 0, rawEnd);
    table.copy(out, rawEnd);
    // The old table becomes ".rsrco"; the new one is ".rsrc".
    for (const s of h.sections) if (s.name === ".rsrc") out.write(".rsrco\0\0", s.at, "latin1");
    out.fill(0, headerAt, headerAt + 40);
    out.write(".rsrc", headerAt, "latin1");
    out.writeUInt32LE(table.length, headerAt + 8);
    out.writeUInt32LE(va, headerAt + 12);
    out.writeUInt32LE(rawSize, headerAt + 16);
    out.writeUInt32LE(rawEnd, headerAt + 20);
    out.writeUInt32LE(0x40000040, headerAt + 36);    // initialized data, readable
    out.writeUInt16LE(h.sections.length + 1, h.pe + 6);
    out.writeUInt32LE(align(va + table.length, h.sectionAlign), h.opt + 56);    // SizeOfImage
    out.writeUInt32LE(va, h.dirs + 16);              // resource directory
    out.writeUInt32LE(table.length, h.dirs + 20);
    out.writeUInt32LE(0, h.dirs + 32);               // security directory (the old signature)
    out.writeUInt32LE(0, h.dirs + 36);
    out.writeUInt32LE(checksum(out, h.opt + 64), h.opt + 64);
    return out;
}

// The PE header checksum (what Windows' CheckSumMappedFile computes).
function checksum(d, at) {
    let sum = 0;
    for (let i = 0; i + 1 < d.length; i += 2) {
        if (i === at || i === at + 2) continue;
        sum += d.readUInt16LE(i);
        sum = (sum & 0xffff) + (sum >>> 16);
    }
    if (d.length & 1) { sum += d[d.length - 1]; sum = (sum & 0xffff) + (sum >>> 16); }
    sum = (sum & 0xffff) + (sum >>> 16);
    return (sum + d.length) >>> 0;
}

module.exports = { setIconAndVersion, readResources, writeResources, readIco, versionInfo, RT_ICON, RT_GROUP_ICON, RT_VERSION };
