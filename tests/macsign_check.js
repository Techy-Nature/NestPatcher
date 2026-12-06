// Checks the ad-hoc signatures in a NestPatcher Mac export, without a Mac. Port of
// macsign_check.py.
//   node tests/macsign_check.js NestExports/TiTS_..._macOS-arm64.zip
// It unpacks the zip and, for every Mach-O program and library, re-reads the code signature and
// checks: the page hashes, the Info.plist / requirements / CodeResources hashes, that the
// signature is the last thing in the file. For every .app and .framework it checks that
// _CodeSignature/CodeResources lists each file with the right hash and each nested bundle with
// its cdhash. On a real Mac, `codesign --verify --deep --strict` is the final word; this is the
// same idea for Linux, Windows and Android.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const T = require("./lib.js");
const zip = require("../src/zip.js");
const plist = require("../src/plist.js");

const failures = [];
function fail(message) {
    failures.push(message);
    console.log("FAIL " + message);
}

const sha256 = (data) => crypto.createHash("sha256").update(data).digest();
const same = (a, b) => Buffer.isBuffer(a) && Buffer.isBuffer(b) && a.equals(b);
const isLink = (p) => { try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch (e) { return false; } };

function unpack(zipPath, dest) {
    const archive = zip.open(zipPath);
    try {
        for (const info of archive.entries) {
            const target = path.join(dest, ...info.name.replace(/\/+$/, "").split("/"));
            if (info.name.endsWith("/")) fs.mkdirSync(target, { recursive: true });
            else if ((info.mode & 0o170000) === 0o120000) {
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.symlinkSync(archive.read(info).toString("utf8"), target);
            } else {
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.writeFileSync(target, archive.read(info));
            }
        }
    } finally { archive.close(); }
}

// null (not a 64-bit Mach-O), "unsigned", or the signature's parts of a thin Mach-O.
function signatureOf(data) {
    if (data.length < 32) return null;
    if (data.readUInt32LE(0) !== 0xfeedfacf) return null;
    const filetype = data.readUInt32LE(12), ncmds = data.readUInt32LE(16);
    let pos = 32, sig = null, linkedit = null;
    for (let i = 0; i < ncmds; i++) {
        const cmd = data.readUInt32LE(pos), size = data.readUInt32LE(pos + 4);
        if (cmd === 0x1d) sig = [data.readUInt32LE(pos + 8), data.readUInt32LE(pos + 12)];
        else if (cmd === 0x19 && data.toString("latin1", pos + 8, pos + 24).replace(/\0+$/, "") === "__LINKEDIT")
            linkedit = [0, 1, 2, 3].map((k) => Number(data.readBigUInt64LE(pos + 24 + 8 * k)));
        pos += size;
    }
    if (!sig) return "unsigned";
    const [off, size] = sig;
    const count = data.readUInt32BE(off + 8);
    const blobs = {};
    for (let i = 0; i < count; i++) {
        const kind = data.readUInt32BE(off + 12 + 8 * i), where = data.readUInt32BE(off + 16 + 8 * i);
        const blobLen = data.readUInt32BE(off + where + 4);
        blobs[kind] = data.subarray(off + where, off + where + blobLen);
    }
    const cd = blobs[0];
    const flags = cd.readUInt32BE(12), hashOff = cd.readUInt32BE(16), identOff = cd.readUInt32BE(20);
    const nSpecial = cd.readUInt32BE(24), nCode = cd.readUInt32BE(28), codeLimit = cd.readUInt32BE(32);
    const ident = cd.toString("utf8", identOff, cd.indexOf(0, identOff));
    const special = {};
    for (let k = 1; k <= nSpecial; k++) special[k] = cd.subarray(hashOff - 32 * k, hashOff - 32 * (k - 1));
    const code = [];
    for (let i = 0; i < nCode; i++) code.push(cd.subarray(hashOff + 32 * i, hashOff + 32 * (i + 1)));
    const fields = { flags, codeLimit, hashSize: cd[36], hashType: cd[37], pageShift: cd[39], ident, filetype, linkedit,
        requirements: blobs[2] || null };
    return { off, size, cd, special, code, fields };
}

// The architecture slices of a universal (fat) file, or [the file] for a thin one.
function slicesOf(data) {
    if (!(data.length >= 8 && data.readUInt32BE(0) === 0xcafebabe && data.readUInt32BE(4) > 0 && data.readUInt32BE(4) < 16)) return [data];
    const out = [];
    for (let i = 0; i < data.readUInt32BE(4); i++) {
        const at = 8 + 20 * i;
        out.push(data.subarray(data.readUInt32BE(at + 8), data.readUInt32BE(at + 8) + data.readUInt32BE(at + 12)));
    }
    return out;
}

// A universal (fat) file: check each architecture's slice as its own program (the cdhash returned
// is the first slice's, which is the one bundles list).
function checkMacho(p, rel, infoData = null, resources = null) {
    const data = fs.readFileSync(p);
    const slices = slicesOf(data);
    if (slices.length > 1 || slices[0] !== data) {
        let first = null;
        for (const [i, slice] of slices.entries()) {
            const hash = checkSlice(slice, rel + " [slice " + i + "]", infoData, resources);
            if (hash === null && signatureOf(slice) === null) fail(rel + " [slice " + i + "]: not a 64-bit Mach-O");
            first = first || hash;
        }
        return first;
    }
    return checkSlice(data, rel, infoData, resources);
}

function checkSlice(data, rel, infoData, resources) {
    const found = signatureOf(data);
    if (found === null) return null;
    if (found === "unsigned") {
        fail(rel + ": no signature");
        return null;
    }
    const { off, size, cd, special, code, fields } = found;
    if (off + size !== data.length) fail(rel + ": signature is not at the end of the file");
    const le = fields.linkedit;
    if (!le || le[2] + le[3] !== data.length || le[1] < le[3]) fail(rel + ": __LINKEDIT does not cover the signature");
    if ((fields.flags & 0x2) === 0 || fields.flags & 0x20000) fail(rel + ": not an ad-hoc signature (flags " + fields.flags.toString(16) + ")");
    if (fields.codeLimit !== off || fields.hashType !== 2 || fields.pageShift !== 12) fail(rel + ": code limit / hash type / page size wrong");
    const pages = [];
    for (let i = 0; i < off; i += 4096) pages.push(sha256(data.subarray(i, Math.min(i + 4096, off))));
    if (pages.length !== code.length || pages.some((h, i) => !h.equals(code[i]))) fail(rel + ": page hashes do not match");
    if (fields.requirements === null || !same(special[2], sha256(fields.requirements))) fail(rel + ": requirements hash wrong");
    if (infoData !== null && !same(special[1], sha256(infoData))) fail(rel + ": Info.plist hash wrong");
    if (resources !== null && !same(special[3], sha256(resources))) fail(rel + ": CodeResources hash wrong");
    return sha256(cd).subarray(0, 20);
}

// Every folder, file and link under top as [rel with "/", full path] (links not followed), like
// os.walk's dirnames + filenames.
function walk(top) {
    const out = [];
    const visit = (dir) => {
        for (const name of fs.readdirSync(dir)) {
            const full = path.join(dir, name);
            out.push([path.relative(top, full).split(path.sep).join("/"), full]);
            if (!isLink(full) && isDir(full)) visit(full);
        }
    };
    visit(top);
    return out;
}

// Folders under top (links included, not followed) whose name passes test.
function findDirs(top, test) {
    return walk(top).filter(([, full]) => isDir(full) && test(path.basename(full))).map(([, full]) => full);
}

function main(argv) {
    const zipPath = argv[0];
    const root = fs.realpathSync(T.tempDir("nest-macsign-"));
    try {
        unpack(zipPath, root);
        const app = findDirs(root, (n) => n.endsWith(".app")).sort((a, b) => a.length - b.length)[0];
        console.log("Checking " + path.relative(root, app));
        const depth = (p) => p.split(path.sep).length;
        const bundles = [...new Set(findDirs(app, (n) => n.endsWith(".app") || n.endsWith(".framework")).concat([app]))]
            .sort((a, b) => depth(b) - depth(a));
        const cdhash = new Map();
        let checked = 0;
        for (const bundle of bundles) {
            const framework = bundle.endsWith(".framework");
            const base = framework ? fs.realpathSync(path.join(bundle, "Versions", "Current")) : path.join(bundle, "Contents");
            const infoData = fs.readFileSync(framework ? path.join(base, "Resources", "Info.plist") : path.join(base, "Info.plist"));
            const info = plist.loads(infoData);
            const last = path.basename(bundle);
            const exe = info.CFBundleExecutable || last.slice(0, last.lastIndexOf("."));
            const mainExe = framework ? path.join(base, exe) : path.join(base, "MacOS", exe);
            const crPath = path.join(base, "_CodeSignature", "CodeResources");
            if (!fs.existsSync(crPath)) {
                fail(path.relative(root, bundle) + ": no CodeResources");
                continue;
            }
            const resources = fs.readFileSync(crPath);
            const seal = plist.loads(resources).files2;
            const inner = bundles.filter((b) => b !== bundle && b.startsWith(base + path.sep));
            const listed = new Set();
            for (const [rel, full] of walk(base)) {
                if (rel.startsWith("_CodeSignature") || full === mainExe) continue;
                if (inner.some((b) => full === b || full.startsWith(b + path.sep))) {
                    if (inner.includes(full) && !inner.some((o) => full.startsWith(o + path.sep))) {
                        listed.add(rel);
                        const entry = seal[rel];
                        if (!entry || !same(entry.cdhash, cdhash.get(full))) fail(path.relative(root, full) + ": nested cdhash missing or wrong");
                    }
                    continue;
                }
                if (isDir(full) && !isLink(full)) continue;
                if (/^Info\.plist$|^PkgInfo$/.test(rel)) continue;
                listed.add(rel);
                const entry = seal[rel];
                if (entry === undefined) {
                    fail(path.relative(root, full) + ": not sealed in CodeResources");
                    continue;
                }
                if (isLink(full)) {
                    if (entry.symlink !== fs.readlinkSync(full)) fail(path.relative(root, full) + ": symlink seal wrong");
                    continue;
                }
                const own = checkMacho(full, path.relative(root, full));
                if (own) {
                    checked++;
                    cdhash.set(full, own);
                }
                if ("cdhash" in entry) {
                    if (!same(entry.cdhash, own)) fail(path.relative(root, full) + ": nested cdhash wrong");
                } else if (!same(entry.hash2, sha256(fs.readFileSync(full)))) {
                    fail(path.relative(root, full) + ": file hash wrong");
                }
            }
            const extra = Object.keys(seal).filter((k) => !listed.has(k)).sort();
            if (extra.length) fail(path.relative(root, bundle) + ": CodeResources lists missing files: " + extra.slice(0, 5).join(", "));
            const own = checkMacho(mainExe, path.relative(root, mainExe), infoData, resources);
            if (own) {
                checked++;
                cdhash.set(bundle, own);
                for (const slice of slicesOf(fs.readFileSync(mainExe)))
                    if (signatureOf(slice).fields.ident !== info.CFBundleIdentifier)
                        fail(path.relative(root, mainExe) + ": identifier is not the bundle id");
            }
        }
        console.log("Checked " + checked + " signed programs and libraries in " + bundles.length + " bundles.");
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
    console.log(failures.length ? failures.length + " FAILED" : "ALL PASSED");
    return failures.length ? 1 : 0;
}

module.exports = { signatureOf, checkMacho };

if (require.main === module) process.exitCode = main(process.argv.slice(2));
