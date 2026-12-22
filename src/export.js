// Export: pack the patched game as a macOS app or a Linux AppImage. Port of the Python
// src/export.py (now in reference/python/).
//
// TiTS is a web game inside Electron. resources/app (the part NestPatcher patches) is the same on
// every system; only the Electron program around it differs. So an export takes the patched app/
// folder and wraps it in an Electron for the target system:
//   * same system as the source game (TiTS.app -> Mac zip, Linux folder or unpacked AppImage ->
//     AppImage): the game's own Electron is reused.
//   * anything else (the Windows game, an Android www folder): the matching Electron is
//     downloaded from github.com/electron/electron, checked against Electron's SHASUMS256.txt,
//     and kept in nestmods/downloads.
// The Mac export is written as a zip by src/zip.js (symlinks kept), so it can be made on Windows
// and Linux too. It is ad-hoc signed by the built-in signer below; on a Mac it is also unpacked
// and signed by codesign. The AppImage is packed with mksquashfs when it is installed, or else
// with the small built-in packer below, so it can be made on Android or anywhere else without
// squashfs-tools.
//
// The squashfs packer, the AppImage runtime helpers, the Mach-O signer and the icon helpers don't
// use the patcher's game state (S.*), so NestPatcher's own builds (Windows .exe, Linux AppImage,
// macOS .app made with node --build-sea) reuse them: packSquashfs, appimageRuntime, writeAppimage,
// adhocSignApp / signTree / machoSign, makePng, icnsFromPng.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");
const P = require("./patcher.js");
const zip = require("./zip.js");
const plist = require("./plist.js");
const { S, C, say } = P;

const DEFAULT_ELECTRON = "28.3.3";
const EXPORT_NAME = "TiTS";
const EXPORT_TITLE = "Trials in Tainted Space";
const BUNDLE_ID = "com.techynest.nestpatched.tits";
const ELECTRON_URL = (ver, file) => "https://github.com/electron/electron/releases/download/v" + ver + "/" + file;
const RUNTIME_URL = (arch) => "https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-" + arch;
const ELECTRON_IN_BINARY = /Electron\/(\d{1,3}\.\d{1,3}\.\d{1,3})/;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ELF_MAGIC = Buffer.from([0x7f, 0x45, 0x4c, 0x46]);
const APPIMAGE_ARCH = { x64: "x86_64", arm64: "aarch64" };
// Originals that NestPatcher (or KittyPatcher) moved aside; never exported.
const BACKUP_NAMES = new Set(["app.asar.nest-original", "app.asar.unpacked.nest-original", "app.asar.kitty-original"]);
// Files in resources/ that belong to the old Electron, or are backups.
const SKIP_RESOURCES = new Set([...BACKUP_NAMES, "default_app.asar", "elevate.exe", "electron.icns"]);
// Every entry of the Mac zip gets this date, so two exports of the same game are the same.
const ZIP_DATE = [2026, 1, 1, 0, 0, 0];

const SHELL_MAIN = `// Small Electron starter written by NestPatcher for exported games.
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");
app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1280, height: 820, backgroundColor: "#000000", autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  if (win.webContents.setWindowOpenHandler) {
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: "deny" };
    });
  }
  win.loadFile(path.join(__dirname, "index.html"));
});
app.on("window-all-closed", () => app.quit());
`;

const FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
<rect width="256" height="256" rx="48" fill="#17121f"/>
<circle cx="128" cy="128" r="92" fill="none" stroke="#c48cff" stroke-width="10"/>
<text x="128" y="150" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" font-weight="700"
 text-anchor="middle" fill="#efe6ff">TiTS</text></svg>
`;

// ---------- small helpers ----------

// Python sorts str by code point; UTF-8 byte order is the same order (JavaScript's own sort
// compares UTF-16 units, which differs for characters past U+FFFF).
const pyCompare = (a, b) => Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
const pySorted = (items) => items.slice().sort(pyCompare);
const absPath = (p) => path.resolve(P.expandUser(p));
const sha256 = (data) => crypto.createHash("sha256").update(data).digest();
const sha1 = (data) => crypto.createHash("sha1").update(data).digest();
const roundUp = (value, step) => Math.ceil(value / step) * step;
const isLink = (p) => { try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { return false; } };
const fileSize = (p) => fs.statSync(p).size;
const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v) && !Buffer.isBuffer(v);
const errText = (err) => String((err && err.message) || err);
const S_IFMT = 0o170000, S_IFDIR = 0o040000, S_IFREG = 0o100000, S_IFLNK = 0o120000;
const isLinkMode = (mode) => (mode & S_IFMT) === S_IFLNK;
const isDirMode = (mode) => (mode & S_IFMT) === S_IFDIR;

// The first n bytes of a file (fewer if it is shorter).
function readHead(p, n) {
    const fd = fs.openSync(p, "r");
    try {
        const buf = Buffer.alloc(n);
        let got = 0, more;
        while (got < n && (more = fs.readSync(fd, buf, got, n - got, got))) got += more;
        return buf.subarray(0, got);
    } finally { fs.closeSync(fd); }
}

// A fresh work folder, like tempfile.mkdtemp(prefix=..., dir=...).
const makeTemp = (prefix, dir) => fs.mkdtempSync(path.join(dir || os.tmpdir(), prefix));

// Exports are built in the private temp folder where the output folder can't hold symlinks or
// program permissions (Android's shared storage, Windows folders).
const privateWork = () => S.PLATFORM === "android" || S.PLATFORM === "windows" || !!process.env.ANDROID_ROOT;

// Thrown to stop an export after its STOP message was shown (Python's RuntimeError("")).
class Stop extends Error {}

function hostArch() {
    const machine = String(os.machine ? os.machine() : process.arch).toLowerCase();
    return ["arm64", "aarch64", "armv8l"].includes(machine) ? "arm64" : "x64";
}

// Run one export, or one per system when arch is "both" (x64 first, then arm64). An AppImage can
// only hold one kind of program, so "both" makes two files. Returns the exit code.
async function exportEach(make, arch = null, options = {}) {
    if (arch !== "both") return make(Object.assign({}, options, { arch }));
    if (make === exportMac && sourceKind() === "mac" && !options.version && !options.electronZipPath && !options.simpleShell) {
        // A TiTS.app keeps its own Electron, so there is only one Mac app to make.
        return make(Object.assign({}, options, { arch: null }));
    }
    let result = 0;
    for (const one of ["x64", "arm64"]) {
        say("");
        say("--- " + one + " (" + (one === "x64" ? "Intel or AMD" : "ARM") + ") ---");
        result = (await make(Object.assign({}, options, { arch: one }))) || result;
    }
    return result;
}

function exportFolder(out = null) {
    const folder = out ? absPath(out) : path.join(S.MODS, "NestExports");
    fs.mkdirSync(folder, { recursive: true });
    return folder;
}

function plainVersion(text) {
    const m = /\d+\.\d+\.\d+/.exec(text || "");
    return m ? m[0] : "";
}

// ---------- what kind of game we were given ----------

function isElf(p) {
    try { return readHead(p, 4).equals(ELF_MAGIC); } catch (e) { return false; }
}

// The main program in a Linux Electron folder (the biggest ELF file at the top).
function linuxGameBinary(folder) {
    let best = null;
    let names;
    try { names = fs.readdirSync(folder); } catch (e) { return null; }
    for (const name of names) {
        const p = path.join(folder, name);
        if (name === "chrome-sandbox" || name === "chrome_crashpad_handler" || name.includes(".so")
            || !P.isFile(p) || !isElf(p)) continue;
        const size = fileSize(p);
        if (best === null || size > best[0]) best = [size, name];
    }
    return best ? best[1] : null;
}

// mac (TiTS.app), appdir (unpacked AppImage), linux (Electron folder), windows (TiTS.exe folder)
// or web (a bare www folder, e.g. from the APK).
function sourceKind() {
    if (S.GAME.endsWith(".app")) return "mac";
    if (!S.RESOURCES) return "web";
    if (P.isFile(path.join(S.GAME, "AppRun"))) return "appdir";
    let names;
    try { names = fs.readdirSync(S.GAME); } catch (e) { names = []; }
    if (names.some((n) => n.toLowerCase().endsWith(".exe"))) return "windows";
    if (linuxGameBinary(S.GAME)) return "linux";
    return "windows";
}

// ---------- which Electron the game uses ----------

function scanForElectron(p) {
    let fd;
    try { fd = fs.openSync(p, "r"); } catch (e) { return ""; }
    try {
        const chunk = Buffer.alloc(8 << 20);
        let tail = Buffer.alloc(0), pos = 0;
        for (;;) {
            const got = fs.readSync(fd, chunk, 0, chunk.length, pos);
            if (!got) return "";
            pos += got;
            const piece = chunk.subarray(0, got);
            const m = ELECTRON_IN_BINARY.exec(Buffer.concat([tail, piece]).toString("latin1"));
            if (m) return m[1];
            // Keep the end of this chunk, in case the version string is cut in two.
            tail = Buffer.from(piece.subarray(Math.max(0, got - 64)));
        }
    } catch (e) {
        return "";
    } finally { fs.closeSync(fd); }
}

// [version, where it came from], or ["", ""] when the game does not say.
function electronVersion() {
    if (S.GAME.endsWith(".app")) {
        const framework = path.join(S.GAME, "Contents", "Frameworks", "Electron Framework.framework");
        for (const rel of [["Versions", "A", "Resources", "Info.plist"], ["Resources", "Info.plist"]]) {
            try {
                const info = plist.loads(fs.readFileSync(path.join(framework, ...rel)));
                const v = isPlainObject(info) && info.CFBundleVersion !== undefined ? info.CFBundleVersion : "";
                const found = plainVersion(String(v));
                if (found) return [found, "Electron Framework Info.plist"];
            } catch (e) { continue; }
        }
    }
    if (S.GAME && P.isFile(path.join(S.GAME, "version"))) {
        try {
            const found = plainVersion([...readHead(path.join(S.GAME, "version"), 256).toString("utf8")].slice(0, 64).join(""));
            if (found) return [found, "the game's version file"];
        } catch (e) { /* no version file */ }
    }
    const programs = [];
    if (S.GAME && P.isDir(S.GAME) && !S.GAME.endsWith(".app")) {
        for (const name of fs.readdirSync(S.GAME)) {
            const p = path.join(S.GAME, name);
            if (P.isFile(p) && (name.toLowerCase().endsWith(".exe") || isElf(p)) && fileSize(p) > 20 * 1024 * 1024)
                programs.push([fileSize(p), p]);
        }
    }
    // Biggest first (Python: sorted(..., reverse=True) on (size, path)).
    programs.sort((a, b) => b[0] - a[0] || pyCompare(b[1], a[1]));
    for (const [, p] of programs.slice(0, 3)) {
        const found = scanForElectron(p);
        if (found) return [found, path.basename(p)];
    }
    try {
        const pkg = JSON.parse(fs.readFileSync(path.join(S.APP, "package.json"), "utf8"));
        if (!isPlainObject(pkg)) return ["", ""];
        for (const section of ["devDependencies", "dependencies"]) {
            const deps = section in pkg ? pkg[section] : {};
            if (!isPlainObject(deps)) return ["", ""];
            const found = plainVersion(String("electron" in deps ? deps.electron : ""));
            if (found) return [found, "app/package.json"];
        }
    } catch (e) { /* no package.json */ }
    return ["", ""];
}

// The Electron version to download: --electron, else the game's own, else the default.
function pickElectron(version, electronZipPath) {
    if (version || electronZipPath) return version || "(from your zip)";
    const [found, where] = electronVersion();
    if (found) {
        say("The game uses Electron " + found + " (read from " + where + "), so the export uses it too.");
        return found;
    }
    say("Could not tell which Electron the game uses, so using Electron " + DEFAULT_ELECTRON + ".");
    return DEFAULT_ELECTRON;
}

// x64 or arm64 for a Linux program, or "".
function elfArch(p) {
    try {
        const head = readHead(p, 20);
        if (head.length < 20) return "";
        const machine = head[5] === 1 ? head.readUInt16LE(18) : head.readUInt16BE(18);
        return { 62: "x64", 183: "arm64" }[machine] || "";
    } catch (e) { return ""; }
}

// ---------- downloads ----------

// One GET (redirects followed). Resolves to the response; rejects on errors and HTTP errors.
function httpGet(url, ca, redirects = 0) {
    const https = require("https");
    const http = require("http");
    return new Promise((resolve, reject) => {
        const lib = url.startsWith("http:") ? http : https;
        const opts = { headers: { "User-Agent": "NestPatcher/" + C.TOOL_VERSION } };
        if (ca) opts.ca = ca;
        const req = lib.get(url, opts, (res) => {
            if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
                res.resume();
                if (redirects >= 10) { reject(new Error("too many redirects")); return; }
                resolve(httpGet(new URL(res.headers.location, url).toString(), ca, redirects + 1));
                return;
            }
            if (res.statusCode >= 400) {
                res.resume();
                reject(Object.assign(new Error("HTTP Error " + res.statusCode + ": " + (res.statusMessage || "")),
                    { code: "HTTPError" }));
                return;
            }
            resolve(res);
        });
        req.setTimeout(60000, () => req.destroy(Object.assign(new Error("timed out"), { code: "ETIMEDOUT" })));
        req.on("error", reject);
    });
}

// The response body written to dest, with progress lines for big files.
function saveResponse(res, dest) {
    return new Promise((resolve, reject) => {
        const fd = fs.openSync(dest, "w");
        const total = Number(res.headers["content-length"] || 0);
        let done = 0, shown = -1, finished = false;
        const fail = (err) => {
            if (finished) return;
            finished = true;
            try { fs.closeSync(fd); } catch (e) { /* closed */ }
            reject(err);
        };
        res.on("data", (chunk) => {
            if (finished) return;
            try { fs.writeSync(fd, chunk); } catch (err) { res.destroy(); fail(err); return; }
            done += chunk.length;
            if (total > 4 << 20 && Math.floor(done * 10 / total) !== shown) {
                shown = Math.floor(done * 10 / total);
                say("  " + shown * 10 + "% of " + Math.floor(total / (1 << 20)) + " MB");
            }
        });
        res.on("error", fail);
        res.on("aborted", () => fail(new Error("download cut off")));
        res.on("end", () => {
            if (finished) return;
            finished = true;
            fs.closeSync(fd);
            if (total && done !== total) reject(new Error("download cut off"));
            else resolve();
        });
    });
}

// Android keeps the system's certificate list in /system/etc/security/cacerts.
function systemCertificates(folder) {
    const certs = [];
    for (const name of fs.readdirSync(folder)) {
        try { certs.push(fs.readFileSync(path.join(folder, name), "utf8")); } catch (e) { /* skip */ }
    }
    return certs;
}

// Download url to dest (atomically). Falls back to curl when Node.js can't (no certificate
// list, a proxy it doesn't know about).
async function download(url, dest) {
    const part = dest + ".part";
    say("Downloading " + url);
    try {
        let res;
        try {
            res = await httpGet(url);
        } catch (err) {
            // Some Node.js builds (on Android) have no certificate list of their own.
            const systemCerts = "/system/etc/security/cacerts";
            const text = String((err && err.code) || "") + " " + errText(err);
            if (!/CERT/i.test(text) || !P.isDir(systemCerts)) throw err;
            res = await httpGet(url, systemCertificates(systemCerts));
        }
        await saveResponse(res, part);
        fs.renameSync(part, dest);
        return true;
    } catch (err) {
        if (P.exists(part)) fs.unlinkSync(part);
        const curl = P.whichTool("curl");
        if (!curl) {
            say("Download failed: " + errText(err));
            return false;
        }
        say("Node.js could not download it (" + ((err && (err.code || err.name)) || "Error") + "), trying curl...");
        const result = P.run(curl, ["-fL", "--retry", "3", "-o", part, url], { stdio: "inherit" });
        if (result.status || result.error || !P.isFile(part)) {
            if (P.exists(part)) fs.unlinkSync(part);
            say("Download failed (curl exit code " + result.status + ").");
            return false;
        }
        fs.renameSync(part, dest);
        return true;
    }
}

function sha256Of(p) {
    const digest = crypto.createHash("sha256");
    const fd = fs.openSync(p, "r");
    try {
        const buf = Buffer.alloc(1 << 20);
        let pos = 0, got;
        while ((got = fs.readSync(fd, buf, 0, buf.length, pos))) { digest.update(buf.subarray(0, got)); pos += got; }
    } finally { fs.closeSync(fd); }
    return digest.digest("hex");
}

function downloadsFolder() {
    const folder = path.join(S.MODS, "downloads");
    fs.mkdirSync(folder, { recursive: true });
    return folder;
}

// Path to electron-v<version>-<system>-<arch>.zip, downloaded and checked against Electron's
// SHASUMS256.txt, or null. folder: where downloads are kept (default nestmods/downloads).
async function electronZip(version, system, arch, given = null, folder = null) {
    if (given) {
        given = absPath(given);
        if (!zip.isZip(given)) {
            say("STOP: --electron-zip is not a zip file: " + given);
            return null;
        }
        say("Using the Electron zip you gave: " + given);
        return given;
    }
    const name = "electron-v" + version + "-" + system + "-" + arch + ".zip";
    folder = folder || downloadsFolder();
    const sumsPath = path.join(folder, "SHASUMS256-v" + version + ".txt");
    if (!P.isFile(sumsPath) && !(await download(ELECTRON_URL(version, "SHASUMS256.txt"), sumsPath))) {
        say("STOP: could not get the checksum list for Electron " + version + ".");
        say("Check your internet connection, or download " + name + " yourself and use --electron-zip FILE.");
        return null;
    }
    const sums = {};
    for (const line of fs.readFileSync(sumsPath).toString("utf8").split("\n")) {
        const parts = line.split(/\s+/).filter(Boolean);
        if (parts.length === 2) sums[parts[1].replace(/^\*+/, "")] = parts[0].toLowerCase();
    }
    if (!Object.prototype.hasOwnProperty.call(sums, name)) {
        say("STOP: Electron " + version + " has no " + system + "-" + arch + " download.");
        if (arch === "arm64") {
            say("Electron only has arm64 Mac builds from version 11. Use --arch x64 (Apple Silicon runs it through Rosetta),");
            say("or pick a newer Electron with --electron " + DEFAULT_ELECTRON + ".");
        }
        return null;
    }
    const p = path.join(folder, name);
    if (P.isFile(p) && sha256Of(p) === sums[name]) {
        say("Using saved " + name);
        return p;
    }
    if (!(await download(ELECTRON_URL(version, name), p))) {
        say("STOP: could not download " + name + ". You can download it yourself and use --electron-zip FILE.");
        return null;
    }
    if (sha256Of(p) !== sums[name]) {
        fs.unlinkSync(p);
        say("STOP: " + name + " did not match Electron's checksum, so it was deleted. Try again.");
        return null;
    }
    say("Checked " + name + " against Electron's SHASUMS256.txt.");
    return p;
}

// Length of the ELF runtime at the start of an AppImage (where its squashfs begins).
function appimageRuntimeSize(p) {
    const head = readHead(p, 64);
    if (head.length < 64 || !head.subarray(0, 4).equals(ELF_MAGIC) || head[4] !== 2) return 0;
    const le = head[5] === 1;
    const shoff = Number(le ? head.readBigUInt64LE(0x28) : head.readBigUInt64BE(0x28));
    const shentsize = le ? head.readUInt16LE(0x3a) : head.readUInt16BE(0x3a);
    const shnum = le ? head.readUInt16LE(0x3c) : head.readUInt16BE(0x3c);
    return shoff + shentsize * shnum;
}

// Keep the runtime of the player's own TiTS AppImage as a spare for exports.
// folder: where downloads are kept (default nestmods/downloads).
function saveGameRuntime(appimage, folder = null) {
    try {
        const size = appimageRuntimeSize(appimage);
        if (!(size > 4096 && size < 16 << 20)) return;
        const data = readHead(appimage, size);
        const arch = data.readUInt16LE(18) === 183 ? "aarch64" : "x86_64";
        fs.writeFileSync(path.join(folder || downloadsFolder(), "runtime-from-game-" + arch), data);
    } catch (e) { /* no spare then */ }
}

// The AppImage runtime for arch ("x86_64" or "aarch64"): the given file, a saved download, a
// fresh download, or the spare saved from the player's own AppImage. null when there is none.
// folder: where downloads are kept (default nestmods/downloads).
async function appimageRuntime(arch, given = null, folder = null) {
    if (given) {
        given = absPath(given);
        return P.isFile(given) ? given : null;
    }
    folder = folder || downloadsFolder();
    const p = path.join(folder, "runtime-" + arch);
    if (P.isFile(p) && fileSize(p) > 4096) return p;
    if (await download(RUNTIME_URL(arch), p)) {
        const head = readHead(p, 11);
        if (head.subarray(0, 4).equals(ELF_MAGIC) && head.subarray(8, 11).equals(Buffer.from([0x41, 0x49, 0x02]))) return p;
        fs.unlinkSync(p);
        say("The downloaded AppImage runtime did not look right, so it was deleted.");
    }
    const spare = path.join(folder, "runtime-from-game-" + arch);
    if (P.isFile(spare)) {
        say("Using the runtime saved from your own TiTS AppImage instead.");
        return spare;
    }
    return null;
}

// ---------- icons ----------

// [width, height] of PNG bytes, or [0, 0].
function pngSize(data) {
    if (data.length < 24 || !data.subarray(0, 8).equals(PNG_SIGNATURE) || data.toString("latin1", 12, 16) !== "IHDR") return [0, 0];
    return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

// An RGBA PNG (8 bits per channel) from rows of width * 4 bytes each.
function makePng(width, height, rgbaRows) {
    const chunk = (kind, body) => {
        const head = Buffer.alloc(4);
        head.writeUInt32BE(body.length);
        const typed = Buffer.concat([Buffer.from(kind, "latin1"), body]);
        const crc = Buffer.alloc(4);
        crc.writeUInt32BE(zip.crc32(typed) >>> 0);
        return Buffer.concat([head, typed, crc]);
    };
    const raw = Buffer.concat(rgbaRows.flatMap((row) => [Buffer.from([0]), Buffer.from(row)]));
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;          // RGBA
    return Buffer.concat([PNG_SIGNATURE, chunk("IHDR", ihdr), chunk("IDAT", zlibCompress(raw, 9)), chunk("IEND", Buffer.alloc(0))]);
}

// A 32-bit icon bitmap (BGRA, bottom-up) from an .exe, as a PNG.
function dibToPng(blob) {
    const header = blob.readUInt32LE(0), width = blob.readInt32LE(4), height2 = blob.readInt32LE(8);
    const bits = blob.readUInt16LE(14);   // (reading past the end throws, like Python's unpack)
    const height = Math.floor(height2 / 2);
    if (header < 40 || bits !== 32 || width <= 0 || height <= 0) return null;
    const stride = width * 4;
    const pixels = blob.subarray(header, header + stride * height);
    if (pixels.length < stride * height) return null;
    const rows = [];
    for (let y = height - 1; y >= 0; y--) {
        const row = Buffer.from(pixels.subarray(y * stride, (y + 1) * stride));
        for (let x = 0; x < row.length; x += 4) { const b = row[x]; row[x] = row[x + 2]; row[x + 2] = b; }
        rows.push(row);
    }
    return makePng(width, height, rows);
}

// The biggest icon inside a Windows .exe, as PNG bytes (or null).
function exeIconPng(p) {
    try {
        const data = fs.readFileSync(p);
        if (data.toString("latin1", 0, 2) !== "MZ") return null;
        const pe = data.readUInt32LE(0x3c);
        if (data.toString("latin1", pe, pe + 4) !== "PE\0\0") return null;
        const sections = data.readUInt16LE(pe + 6), optionalSize = data.readUInt16LE(pe + 20);
        const optional = pe + 24;
        const magic = data.readUInt16LE(optional);
        const directory = optional + (magic === 0x20b ? 112 : 96);
        const resourceRva = data.readUInt32LE(directory + 16);
        const table = optional + optionalSize;
        const offset = (rva) => {
            for (let i = 0; i < sections; i++) {
                const at = table + 40 * i + 8;
                const vsize = data.readUInt32LE(at), vaddr = data.readUInt32LE(at + 4);
                const rawsize = data.readUInt32LE(at + 8), rawptr = data.readUInt32LE(at + 12);
                if (vaddr <= rva && rva < vaddr + Math.max(vsize, rawsize)) return rva - vaddr + rawptr;
            }
            return null;
        };
        const base = offset(resourceRva);
        if (!resourceRva || base === null) return null;
        const entries = (at) => {
            const named = data.readUInt16LE(base + at + 12), ids = data.readUInt16LE(base + at + 14);
            const out = [];
            for (let i = 0; i < named + ids; i++)
                out.push([data.readUInt32LE(base + at + 16 + 8 * i), data.readUInt32LE(base + at + 20 + 8 * i)]);
            return out;
        };
        let best = null;
        for (const [ident, sub] of entries(0)) {
            if (ident !== 3 || !(sub & 0x80000000)) continue;      // 3 = RT_ICON
            for (const [, icon] of entries(sub & 0x7fffffff)) {
                if (!(icon & 0x80000000)) continue;
                for (const [, leaf] of entries(icon & 0x7fffffff)) {
                    if (leaf & 0x80000000) continue;
                    const rva = data.readUInt32LE(base + leaf), size = data.readUInt32LE(base + leaf + 4);
                    const start = offset(rva);
                    if (start === null) continue;
                    const blob = Buffer.from(data.subarray(start, start + size));
                    let png;
                    try {
                        png = blob.subarray(0, 8).equals(PNG_SIGNATURE) ? blob : dibToPng(blob);
                    } catch (e) { png = null; }
                    if (png && (best === null || pngSize(png)[0] > pngSize(best)[0])) best = png;
                }
            }
        }
        return best;
    } catch (e) {
        return null;
    }
}

// ["png"|"icns"|"svg", Buffer] for the exported app, or null.
function findIcon(given = null) {
    if (given) {
        const p = absPath(given);
        let data;
        try { data = fs.readFileSync(p); } catch (e) {
            say("WARNING: could not read --icon " + p);
            data = Buffer.alloc(0);
        }
        if (data.subarray(0, 8).equals(PNG_SIGNATURE)) return ["png", data];
        if (data.toString("latin1", 0, 4) === "icns") return ["icns", data];
        if (data.subarray(0, 2048).includes("<svg")) return ["svg", data];
        if (data.length) say("WARNING: --icon must be a .png, .icns or .svg file; using the game's icon instead.");
    }
    if (S.GAME.endsWith(".app")) {
        try {
            const info = plist.loads(fs.readFileSync(path.join(S.GAME, "Contents", "Info.plist")));
            let icon = isPlainObject(info) && info.CFBundleIconFile ? String(info.CFBundleIconFile) : "";
            if (icon) {
                icon = icon.endsWith(".icns") ? icon : icon + ".icns";
                return ["icns", fs.readFileSync(path.join(S.RESOURCES, icon))];
            }
        } catch (e) { /* no icon there */ }
    }
    if (S.GAME && P.isDir(S.GAME) && !S.GAME.endsWith(".app")) {
        for (const name of pySorted(fs.readdirSync(S.GAME))) {
            if (name.toLowerCase().endsWith(".exe") && !name.toLowerCase().includes("uninstall")) {
                const png = exeIconPng(path.join(S.GAME, name));
                if (png) return ["png", png];
            }
        }
    }
    for (const folder of [S.RESOURCES, S.APP, S.GAME]) {
        if (!folder || !P.isDir(folder)) continue;
        for (const name of pySorted(fs.readdirSync(folder))) {
            const low = name.toLowerCase();
            if (low.endsWith(".png") && (low.includes("icon") || low.startsWith("tits"))) {
                const data = fs.readFileSync(path.join(folder, name));
                if (pngSize(data)[0] >= 64) return ["png", data];
            }
        }
    }
    return null;
}

// A one-image .icns from a square 16-1024 px PNG, or null.
function icnsFromPng(png) {
    const kinds = { 16: "icp4", 32: "icp5", 64: "icp6", 128: "ic07", 256: "ic08", 512: "ic09", 1024: "ic10" };
    const [width, height] = pngSize(png);
    if (width !== height || !(width in kinds)) return null;
    const len = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
    const body = Buffer.concat([Buffer.from(kinds[width], "latin1"), len(8 + png.length), png]);
    return Buffer.concat([Buffer.from("icns", "latin1"), len(8 + body.length), body]);
}

// ---------- the game files that go into the export ----------

// Files under root as [path relative to root with "/", full path], like os.walk: symlinks to
// folders are not followed, symlinks to files count as files. keep(relDir, names, dir) may drop
// names in a folder (relDir "" is the top).
function walkFiles(root, keep = null) {
    const out = [];
    const visit = (dir, relDir) => {
        let names;
        try { names = fs.readdirSync(dir); } catch (e) { return; }
        if (keep) names = keep(relDir, names, dir);
        for (const name of names) {
            const full = path.join(dir, name);
            let st;
            try { st = fs.lstatSync(full); } catch (e) { continue; }
            const rel = relDir ? relDir + "/" + name : name;
            if (st.isDirectory()) visit(full, rel);
            else if (P.isFile(full)) out.push([rel, full]);
        }
    };
    visit(root, "");
    return out;
}

// ---------- the in-game mod list (loader) ----------

// When the mod list (loader/install.js) is installed in the game, its mods folder sits outside
// resources/ (normally <game folder>/nestmods), so an export would carry the loader but no mods.
// These put the mods inside the app as resources/nestmods and point the loader at it
// ("../nestmods" from resources/app). The path is the same in TiTS.app (Contents/Resources) and in
// the AppImage, and the loader only reads that folder (its build cache goes to the player's user
// data folder), so a read-only AppImage and a signed Mac app both work.
const LOADER_MAIN = "tn-loader/loader.js";
const LOADER_MODS = "nestmods";
const LOADER_MODS_FROM_APP = "../" + LOADER_MODS;

// { modsDir, config, files: [[rel inside resources/, file], ...], mods, backup } or null when the
// game doesn't start the loader. Only enabled.txt and the .mod / .js files go in, never logs,
// NestExports or the Electron downloads. The clean backups go in only when the game's own files are
// patched: the loader needs them then, and an untouched game must not get another copy's backups
// (a backup made from the Android game, say).
function loaderPack() {
    if (!S.APP) return null;
    let pkg;
    try { pkg = JSON.parse(fs.readFileSync(path.join(S.APP, "package.json"), "utf8")); } catch (e) { return null; }
    if (!isPlainObject(pkg) || pkg.main !== LOADER_MAIN || !P.isFile(path.join(S.APP, LOADER_MAIN))) return null;
    let config = {};
    try { config = JSON.parse(fs.readFileSync(path.join(S.APP, "tn-loader", "config.json"), "utf8")); } catch (e) { config = {}; }
    if (!isPlainObject(config)) config = {};
    const modsDir = process.env.TN_LOADER_MODS ? path.resolve(S.APP, process.env.TN_LOADER_MODS)
        : config.mods ? path.resolve(S.APP, String(config.mods)) : path.resolve(S.APP, "..", "..", LOADER_MODS);
    const files = [];
    let mods = 0, backup = 0;
    // The mod files, the CORE folder's included (it goes in as nestmods/CORE); left-out copies of
    // Core mods stay behind (engine.modSet).
    const set = P.E.modSet(modsDir);
    const byRel = {};
    for (const name of set.files) {
        const inCore = path.dirname(set.paths[name]) !== modsDir;
        byRel[(inCore ? P.E.CORE_DIR + "/" : "") + name] = set.paths[name];
        mods++;
    }
    if (P.isFile(path.join(modsDir, "enabled.txt"))) byRel["enabled.txt"] = path.join(modsDir, "enabled.txt");
    for (const rel of pySorted(Object.keys(byRel))) files.push([LOADER_MODS + "/" + rel, byRel[rel]]);
    const gamePatched = P.isFile(path.join(S.APP, "mods", "nest", P.RUNTIME_NAME));
    if (gamePatched && P.isDir(path.join(modsDir, "backup"))) {
        for (const [rel, full] of walkFiles(path.join(modsDir, "backup"))) {
            files.push([LOADER_MODS + "/backup/" + rel, full]);
            backup++;
        }
    }
    const newConfig = Object.assign({}, config, { originalMain: config.originalMain || "main.js", mods: LOADER_MODS_FROM_APP });
    files.push(["app/tn-loader/config.json", Buffer.from(JSON.stringify(newConfig, null, 1) + "\n", "utf8")]);
    return { modsDir, files, mods, backup, gamePatched };
}

// Say what the mod list puts into the export (once per export).
function reportLoader(pack) {
    say("The game has the in-game mod list (mod loader), so your mods go inside the app with it:");
    say("  " + pack.mods + " mod files" + (pack.files.some((f) => f[0] === LOADER_MODS + "/enabled.txt") ? " and enabled.txt" : "") +
        " from " + pack.modsDir);
    if (!pack.mods) say("WARNING: that folder has no .mod or .js files, so the mod list in the export will be empty.");
    if (pack.backup) say("  and " + pack.backup + " clean backup files (this game's own files are patched too).");
    else if (pack.gamePatched) say("WARNING: the game's files are patched but that folder has no clean backups; the mod list may stop with a MISS.");
}

// Swap the loader's files into a list of [rel inside resources/, source] (drops any old copies).
function withLoader(items, pack) {
    if (!pack) return items;
    const replaced = new Set(pack.files.map((f) => f[0]));
    return items.filter(([rel]) => !replaced.has(rel) && !rel.startsWith(LOADER_MODS + "/")).concat(pack.files);
}

// List of [path inside resources/, source file or Buffer] for the patched game.
function payload(simpleShell = false) {
    let items;
    if (simpleShell && loaderPack())
        say("WARNING: --simple-shell starts the game without the in-game mod list, so this export has no mods.");
    if (S.RESOURCES && P.isDir(path.join(S.RESOURCES, "app")) && !simpleShell) {
        items = walkFiles(S.RESOURCES, (relDir, names, dir) => (relDir ? names : names.filter((n) => {
            const full = path.join(dir, n);
            if (P.isDir(full)) return !SKIP_RESOURCES.has(n) && !n.endsWith(".lproj");
            return !SKIP_RESOURCES.has(n) && !n.endsWith(".icns") && !(n === "app.asar" && P.isDir(path.join(S.RESOURCES, "app")));
        })));
        let main;
        try {
            const pkg = JSON.parse(fs.readFileSync(path.join(S.APP, "package.json"), "utf8"));
            main = isPlainObject(pkg) ? pkg.main || "index.js" : null;
        } catch (e) { main = null; }
        if (main && P.isFile(path.join(S.APP, String(main)))) return withLoader(items, loaderPack());
        say("The game has no Electron start script of its own, so NestPatcher adds a small one.");
        items = items.filter((item) => item[0] !== "app/package.json");
    } else if (S.RESOURCES) {
        items = walkFiles(S.RESOURCES, (relDir, names, dir) => (relDir ? names
            : names.filter((n) => n === "app" && P.isDir(path.join(dir, n)))))
            .filter((item) => item[0] !== "app/package.json");
    } else {
        items = walkFiles(S.APP).map(([rel, full]) => ["app/" + rel, full]);
    }
    const version = plainVersion(P.gameVersion()) || "1.0.0";
    const pkg = { name: "tits-nestpatched", productName: EXPORT_NAME, version,
        description: EXPORT_TITLE + ", patched by NestPatcher", main: "nest-electron-main.js" };
    items.push(["app/package.json", Buffer.from(JSON.stringify(pkg, null, 2) + "\n", "utf8")]);
    items.push(["app/nest-electron-main.js", Buffer.from(SHELL_MAIN, "utf8")]);
    return items;
}

function warnNativeModules(items) {
    const native = items.map((item) => item[0]).filter((rel) => rel.endsWith(".node"));
    if (native.length) {
        say("WARNING: the game has compiled add-ons that only work on the system they were built for:");
        for (const rel of native.slice(0, 5)) say("  " + rel);
        say("If the exported game will not start, export again with --simple-shell.");
    }
}

const readItem = (source) => (Buffer.isBuffer(source) ? source : fs.readFileSync(source));

// ---------- macOS ----------

// Electron.app paths -> renamed paths, the way electron-packager does it.
function macRename(rel, name) {
    if (rel === "Contents/MacOS/Electron") return "Contents/MacOS/" + name;
    if (rel.startsWith("Contents/Frameworks/Electron Helper")) {
        return rel.split("/").map((part) => (part.startsWith("Electron Helper")
            ? part.replace("Electron Helper", name + " Helper") : part)).join("/");
    }
    return rel;
}

// An Electron Info.plist renamed for the export. helper is false, or the helper app's new name
// (e.g. "TiTS Helper (GPU)").
function macPlist(data, name, version, iconFile, helper = false) {
    const info = plist.loads(data);
    if (helper) {
        for (const key of ["CFBundleName", "CFBundleDisplayName", "CFBundleExecutable"]) {
            if (typeof info[key] === "string") info[key] = info[key].replace("Electron Helper", name + " Helper");
        }
        if (typeof helper === "string") {
            // Electron's helpers leave these out; macOS then guesses from the folder name.
            if (!("CFBundleExecutable" in info)) info.CFBundleExecutable = helper;
            if (!("CFBundleName" in info)) info.CFBundleName = helper;
        }
        if (typeof info.CFBundleIdentifier === "string")
            info.CFBundleIdentifier = info.CFBundleIdentifier.replace("com.github.Electron", BUNDLE_ID);
    } else {
        Object.assign(info, { CFBundleName: name, CFBundleDisplayName: name, CFBundleExecutable: name,
            CFBundleIdentifier: BUNDLE_ID,
            LSApplicationCategoryType: "public.app-category.role-playing-games",
            NSHumanReadableCopyright: EXPORT_TITLE + ", patched by NestPatcher (" + C.CREDIT + ")" });
        if (version) info.CFBundleShortVersionString = info.CFBundleVersion = version;
        if (iconFile) info.CFBundleIconFile = iconFile;
        delete info.ElectronAsarIntegrity;
    }
    return plist.dumps(info);
}

// ZipWriter.add options for an entry with this unix mode (Python's zip_entry): folders and
// symlinks are stored, everything else deflated, all with the same date.
const zipOptions = (mode) => ({ mode, dateTime: ZIP_DATE });

// The double-click opener next to the app (Terminal runs .command files).
function macOpener(name) {
    return `#!/bin/bash
# Double-click this file to open ${name} (patched by NestPatcher).
# It clears the "downloaded from the internet" flag on ${name}.app, which
# macOS puts on everything that came in a zip, and then opens the game.
cd "$(dirname "$0")" || exit 1
APP="${name}.app"
[ -d "$APP" ] || APP="/Applications/${name}.app"
if [ ! -d "$APP" ]; then
  echo "Can't find ${name}.app. Keep this file in the same folder as ${name}.app."
  read -r -p "Press Enter to close." _
  exit 1
fi
xattr -cr "$APP" 2>/dev/null
# NestPatcher already signed the app. If macOS disagrees, sign it again here.
if ! /usr/bin/codesign --verify --deep "$APP" >/dev/null 2>&1; then
  /usr/bin/codesign --force --deep --sign - "$APP" >/dev/null 2>&1
fi
open "$APP"
echo "Opening ${name}... You can close this window."
exit 0
`;
}

function macReadme(name, folderName, signed = true) {
    return `How to open ${name}.app (patched by NestPatcher)
================================================

IMPORTANT: the first time, macOS blocks the game and you have to press
"Open Anyway". That's normal for a modded game: it isn't signed with a paid
Apple Developer ID. Steps:

1. Double-click this zip on your Mac to unzip it.
2. Double-click "Open ${name}.command" (in the same folder as ${name}.app).
3. macOS says it can't check the file (or that it "can't be opened"):
   * macOS 15 or newer: click Done, open System Settings > Privacy & Security,
     scroll down and click "Open Anyway" next to it, then confirm (type your
     Mac password if it asks).
   * older macOS: right-click the file, choose Open, then Open again.
4. The game opens. Next time you can double-click ${name}.app itself.

If you double-clicked ${name}.app first and macOS blocked it, do the same
"Open Anyway" steps for ${name}.app.
Copying the zip with a USB stick usually skips the question.

You can move ${name}.app to Applications. If you do, move
"Open ${name}.command" too, or keep it: it also finds the app there.
` + (signed ? "" : `
NestPatcher could not sign every part of this app. The opener signs it on the
Mac instead (that needs Apple's codesign tool, which macOS includes).
`) + `
If you'd rather use Terminal: cd into this folder, then run
       xattr -cr ${name}.app
       open ${name}.app

Your saves are kept inside the game. They are not shared with the Windows game,
so use the game's own Save to File / Load from File to move a save across.

Made by NestPatcher ${C.TOOL_VERSION} (${C.CREDIT})
Electron (the program around the game) is MIT licensed.
`;
}

// Copy a ready .app into the staged tree (symlinks kept, backups left out).
function stageExistingApp(tree, appRoot, top) {
    const visit = (dir, relDir) => {
        const base = top + (relDir ? relDir + "/" : "");
        tree.addDir(base);
        const subdirs = [];
        for (const name of pySorted(fs.readdirSync(dir))) {
            if (BACKUP_NAMES.has(name)) continue;
            const full = path.join(dir, name);
            const st = fs.lstatSync(full);
            if (st.isSymbolicLink()) tree.addLink(base + name, fs.readlinkSync(full));
            else if (st.isDirectory()) subdirs.push(name);
            else if (st.isFile()) tree.addFile(base + name, st.mode, { from: full });
        }
        for (const name of subdirs) visit(path.join(dir, name), relDir ? relDir + "/" + name : name);
    };
    visit(appRoot, "");
}

// Write <name>_v<game>_NestPatched_macOS-<arch>.zip (and on a Mac, the unpacked, signed .app).
// opts: { out, arch, version, electronZipPath, icon, simpleShell }. Returns the exit code.
async function exportMac(opts = {}) {
    let { arch = null, version = null } = opts;
    const { out = null, electronZipPath = null, icon = null, simpleShell = false } = opts;
    const problem = exportPreflight();
    if (problem) {
        say(problem);
        return 1;
    }
    const kind = sourceKind();
    const gameVer = plainVersion(P.gameVersion());
    const reuse = kind === "mac" && !version && !electronZipPath && !simpleShell;
    arch = arch || (S.PLATFORM === "mac" ? hostArch() : "x64");
    const folderName = EXPORT_NAME + "_v" + (gameVer || "unknown") + "_NestPatched_macOS" + (reuse ? "" : "-" + arch);
    const outDir = exportFolder(out);
    const target = path.join(outDir, folderName + ".zip");
    const part = target + ".part";
    const name = EXPORT_NAME;
    say("Making a macOS app from: " + S.GAME);
    say("The Mac app zip will be saved in: " + outDir);
    const work = makeTemp("nest-macapp-", privateWork() ? null : outDir);
    const tree = new StagedTree(work);
    const app = name + ".app";
    let signed = false;
    try {
        const licenses = {};
        if (reuse) {
            say("This is already a Mac game, so its own Electron is kept.");
            stageExistingApp(tree, S.GAME, app + "/");
            for (const rel of [...tree.items.keys()].filter((r) => r.includes("/_CodeSignature/")))
                tree.items.delete(rel);            // old seals; new ones are made below
            const pack = loaderPack();
            if (pack) {
                const base = app + "/Contents/Resources/";
                // Old copies, and the mods folder an install inside TiTS.app leaves at Contents/nestmods
                // (a folder there would break the app's signature).
                const old = [base + LOADER_MODS, app + "/Contents/" + LOADER_MODS];
                for (const rel of [...tree.items.keys()].filter((r) => old.some((o) => r === o || r.startsWith(o + "/"))))
                    tree.items.delete(rel);
                for (const [rel, sourceItem] of pack.files)
                    tree.addFile(base + rel, 0o644, Buffer.isBuffer(sourceItem) ? { data: sourceItem } : { from: sourceItem });
            }
        } else {
            version = pickElectron(version, electronZipPath);
            say("Electron " + version + " for macOS " + arch + (arch === "x64" ? "" : " (Apple Silicon)"));
            const source = await electronZip(version, "darwin", arch, electronZipPath);
            if (!source) throw new Stop();
            const items = payload(simpleShell);
            warnNativeModules(items);
            const iconData = findIcon(icon);
            let icns = null;
            if (iconData && iconData[0] === "icns") icns = iconData[1];
            else if (iconData && iconData[0] === "png") {
                icns = icnsFromPng(iconData[1]);
                if (!icns) say("The game's icon is not a square 16-1024 px PNG, so the app keeps Electron's icon.");
            }
            const iconFile = icns ? name + ".icns" : "";
            const electron = zip.open(source);
            try {
                if (!electron.entries.some((e) => e.name.startsWith("Electron.app/Contents/MacOS/"))) {
                    say("STOP: that Electron zip has no Electron.app inside, so it is not a macOS Electron.");
                    throw new Stop();
                }
                for (const info of electron.entries) {
                    const entry = info.name;
                    if (!entry.startsWith("Electron.app/")) {
                        if (entry === "LICENSE" || entry === "LICENSES.chromium.html") licenses[entry] = electron.read(info);
                        continue;
                    }
                    const rel = entry.slice("Electron.app/".length);
                    if (!rel || rel === "Contents/Resources/default_app.asar" || ("/" + rel).includes("/_CodeSignature/")) continue;
                    if (rel === "Contents/Resources/electron.icns" && icns) continue;
                    const mode = info.mode || (entry.endsWith("/") ? 0o40755 : 0o100644);
                    const renamed = app + "/" + macRename(rel.replace(/\/+$/, ""), name);
                    const isHelperPlist = rel.startsWith("Contents/Frameworks/Electron Helper") &&
                        rel.endsWith(".app/Contents/Info.plist");
                    if (rel === "Contents/Info.plist" || isHelperPlist) {
                        let helper = false;
                        if (isHelperPlist) {
                            const sep = "/Contents/Frameworks/";
                            const at = renamed.indexOf(sep);
                            const after = at < 0 ? renamed : renamed.slice(at + sep.length);
                            const end = after.indexOf(".app/");
                            helper = end < 0 ? after : after.slice(0, end);
                        }
                        tree.addFile(renamed, mode, { data: macPlist(electron.read(info), name, gameVer, iconFile, helper) });
                    } else if (isLinkMode(mode)) {
                        tree.addLink(renamed, electron.read(info).toString("utf8"));
                    } else if (isDirMode(mode) || entry.endsWith("/")) {
                        tree.addDir(renamed);
                    } else {
                        tree.addFile(renamed, mode, { data: electron.read(info) });
                    }
                }
            } finally { electron.close(); }
            if (icns) tree.addFile(app + "/Contents/Resources/" + iconFile, 0o644, { data: icns });
            for (const [rel, sourceItem] of items) {
                tree.addFile(app + "/Contents/Resources/" + rel, 0o644,
                    Buffer.isBuffer(sourceItem) ? { data: sourceItem } : { from: sourceItem });
            }
            say("Added " + items.length + " game files.");
        }
        say("Signing the app (built-in ad-hoc signing)...");
        try {
            const count = signTree(tree, app);
            signed = true;
            say("Signed " + count + " programs and libraries.");
        } catch (err) {
            say("WARNING: the built-in signing did not work (" + errText(err) + ").");
            say("The opener in the zip signs the app on the Mac instead.");
        }
        const w = new zip.ZipWriter(part);
        try {
            const top = folderName + "/";
            w.add(top, Buffer.alloc(0), zipOptions(S_IFDIR | 0o755));
            tree.writeZip(w, top);
            if (!reuse) {
                for (const entry of pySorted(Object.keys(licenses)))
                    w.add(top + "licenses/Electron-" + entry, licenses[entry], zipOptions(0o100644));
            }
            w.add(top + "Open " + name + ".command", Buffer.from(macOpener(name), "utf8"), zipOptions(0o100755));
            w.add(top + "HOW-TO-OPEN.txt", Buffer.from(macReadme(name, folderName, signed), "utf8"), zipOptions(0o100644));
        } finally {
            if (w.fd !== null) w.close();
        }
        fs.renameSync(part, target);
    } catch (err) {
        if (P.exists(part)) fs.unlinkSync(part);
        if (!(err instanceof Stop)) say("STOP: could not make the Mac app: " + errText(err));
        return 1;
    } finally {
        P.rmTree(work);
    }
    say("DONE: Mac app zip saved to " + target);
    if (S.PLATFORM === "mac") unpackAndSignMac(target, outDir, folderName, name);
    else {
        say("Copy the zip to the Mac and unzip it there. Then double-click \"Open " + name + ".command\".");
        say("Tell Mac players: the first time, macOS blocks the game. On macOS 15 or newer they open");
        say("System Settings > Privacy & Security and press \"Open Anyway\"; on older macOS they");
        say("right-click it and choose Open. HOW-TO-OPEN.txt in the zip says the same.");
    }
    return 0;
}

// Unzip into dest, keeping symlinks and file modes (where there is no ditto).
function unzipTo(zipPath, dest) {
    const archive = zip.open(zipPath);
    try {
        for (const info of archive.entries) {
            const target = path.join(dest, ...info.name.replace(/\/+$/, "").split("/"));
            if (info.name.endsWith("/")) fs.mkdirSync(target, { recursive: true });
            else if (isLinkMode(info.mode)) {
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.symlinkSync(archive.read(info).toString("utf8"), target);
            } else {
                fs.mkdirSync(path.dirname(target), { recursive: true });
                fs.writeFileSync(target, archive.read(info));
                fs.chmodSync(target, (info.mode & 0o777) || 0o644);
            }
        }
    } finally { archive.close(); }
}

function unpackAndSignMac(zipPath, outDir, folderName, name) {
    const folder = path.join(outDir, folderName);
    if (P.isDir(folder)) P.rmTree(folder);
    const ditto = P.whichTool("ditto");
    if (ditto) {
        const result = P.run(ditto, ["-x", "-k", zipPath, outDir]);
        if (result.status || result.error) {
            say("WARNING: could not unzip the app: " + String(result.stderr || result.stdout || "").trim());
            return;
        }
    } else {
        unzipTo(zipPath, outDir);
    }
    const app = path.join(folder, name + ".app");
    if (process.env.NESTPATCHER_NO_CODESIGN) {
        // Keep NestPatcher's own signature (used by the tests to check it on a real Mac).
        const xattr = P.whichTool("xattr");
        if (xattr) P.run(xattr, ["-cr", app]);
    } else {
        signApp(app);
    }
    say("Your Mac app is ready: " + app);
    say("Drag it to Applications if you like, then double-click it.");
}

// Sign an app with Apple's codesign (on a Mac).
function signApp(app) {
    const xattr = P.whichTool("xattr");
    if (xattr) P.run(xattr, ["-cr", app]);
    const codesign = P.whichTool("codesign");
    if (!codesign) {
        say("WARNING: codesign not found. Run  xcode-select --install  once, then:");
        say("  codesign --force --deep --sign - \"" + app + "\"");
        return;
    }
    const result = P.run(codesign, ["--force", "--deep", "--sign", "-", app]);
    if (result.status || result.error) say("WARNING: ad-hoc signing failed:\n" + String(result.stderr || result.stdout || "").trim());
    else say("Ad-hoc signed " + path.basename(app) + " so macOS will open it.");
}

// ---------- built-in macOS signing (ad-hoc, no Mac needed) ----------
//
// macOS only runs an app whose code signature matches its files (Apple Silicon refuses unsigned
// code outright). Patching changes the files, so the export is signed again here, the same way
// `codesign --force --deep --sign -` would: every Mach-O program and library gets a fresh ad-hoc
// signature (SHA-256 page hashes in a CodeDirectory), and every .app / .framework gets a
// _CodeSignature/CodeResources file that seals its other files. This works on Windows, Linux and
// Android too, so no Mac command is needed afterwards. Ad-hoc means "signed, but by nobody in
// particular": macOS still asks once before opening an app that came from the internet, which
// only a paid Apple Developer ID with notarization avoids.

const CS_MAGIC_SUPERBLOB = 0xfade0cc0;
const CS_MAGIC_CODEDIRECTORY = 0xfade0c02;
const CS_MAGIC_REQUIREMENTS = 0xfade0c01;
const CS_MAGIC_BLOBWRAPPER = 0xfade0b01;
const CS_PAGE = 4096;
const MH_MAGIC_64 = 0xfeedfacf;
const FAT_MAGIC = 0xcafebabe;
const LC_SEGMENT_64 = 0x19;
const LC_CODE_SIGNATURE = 0x1d;

// The resource rules codesign writes into CodeResources. Weights are plist reals (1000.0), as
// codesign writes them; insertion order matters (the first of equal weights wins).
const R = (v) => new plist.Real(v);
const RULES = {
    "^Resources/": true,
    "^Resources/.*\\.lproj/": { optional: true, weight: R(1000) },
    "^Resources/.*\\.lproj/locversion.plist$": { omit: true, weight: R(1100) },
    "^Resources/Base\\.lproj/": { weight: R(1010) },
    "^version.plist$": true,
};
const RULES2 = {
    ".*\\.dSYM($|/)": { weight: R(11) },
    "^(.*/)?\\.DS_Store$": { omit: true, weight: R(2000) },
    "^(Frameworks|SharedFrameworks|PlugIns|Plug-ins|XPCServices|Helpers|MacOS|Library/(Automator|Spotlight|LoginItems))/":
        { nested: true, weight: R(10) },
    "^.*": true,
    "^Info\\.plist$": { omit: true, weight: R(20) },
    "^PkgInfo$": { omit: true, weight: R(20) },
    "^Resources/": { weight: R(20) },
    "^Resources/.*\\.lproj/": { optional: true, weight: R(1000) },
    "^Resources/.*\\.lproj/locversion.plist$": { omit: true, weight: R(1100) },
    "^Resources/Base\\.lproj/": { weight: R(1010) },
    "^[^/]+$": { nested: true, weight: R(10) },
    "^embedded\\.provisionprofile$": { nested: true, weight: R(20) },
    "^version\\.plist$": { weight: R(20) },
};
const RULE_REGEX = new Map();

// The matching resource rule with the highest weight, as an object (null when none matches).
function ruleFor(rules, rel) {
    let best = null, bestWeight = -1;
    for (const [pattern, value] of Object.entries(rules)) {
        if (!RULE_REGEX.has(pattern)) RULE_REGEX.set(pattern, new RegExp(pattern));
        if (!RULE_REGEX.get(pattern).test(rel)) continue;
        const rule = value === true ? {} : value;
        const weight = rule.weight === undefined ? 1 : +rule.weight;
        if (weight > bestWeight) { best = rule; bestWeight = weight; }
    }
    return best;
}

// "thin", "fat" or null (not a Mach-O file NestPatcher can sign).
function machoKind(p) {
    let head;
    try { head = readHead(p, 8); } catch (e) { return null; }
    if (head.length < 8) return null;
    if (head.readUInt32LE(0) === MH_MAGIC_64) return "thin";
    const count = head.readUInt32BE(4);
    // (Java class files share the magic but have a big second number)
    if (head.readUInt32BE(0) === FAT_MAGIC && count > 0 && count < 16) return "fat";
    return null;
}

// Sign one 64-bit Mach-O (a whole file, or one slice of a universal file) held in a Buffer.
// Returns { data: the signed bytes, cdhash }. The old signature (if any) is replaced.
function signThin(file, ident, infoHash = null, resHash = null) {
    const magic = file.readUInt32LE(0);
    const cpu = file.readInt32LE(4), sub = file.readInt32LE(8), filetype = file.readUInt32LE(12);
    let ncmds = file.readUInt32LE(16), sizeofcmds = file.readUInt32LE(20);
    const flags = file.readUInt32LE(24), reserved = file.readUInt32LE(28);
    if (magic !== MH_MAGIC_64) throw new Error("not a 64-bit Mach-O program");
    let cmds = Buffer.from(file.subarray(32, 32 + sizeofcmds));
    let linkedit = null, text = null, signature = null;
    let firstSection = file.length;
    let pos = 0;
    for (let i = 0; i < ncmds; i++) {
        const cmd = cmds.readUInt32LE(pos), size = cmds.readUInt32LE(pos + 4);
        if (cmd === LC_SEGMENT_64) {
            const name = cmds.toString("latin1", pos + 8, pos + 24).replace(/\0+$/, "");
            if (name === "__LINKEDIT") linkedit = pos;
            else if (name === "__TEXT") text = pos;
            const nsects = cmds.readUInt32LE(pos + 64);
            for (let s = 0; s < nsects; s++) {
                const offset = cmds.readUInt32LE(pos + 72 + s * 80 + 48);
                if (offset) firstSection = Math.min(firstSection, offset);
            }
        } else if (cmd === LC_CODE_SIGNATURE) signature = pos;
        pos += size;
    }
    if (linkedit === null || text === null) throw new Error("no __LINKEDIT/__TEXT segment");
    const leVmaddr = cmds.readBigUInt64LE(linkedit + 24), leVmsize = cmds.readBigUInt64LE(linkedit + 32);
    const leFileoff = Number(cmds.readBigUInt64LE(linkedit + 40)), leFilesize = Number(cmds.readBigUInt64LE(linkedit + 48));
    let sigOff;
    if (signature !== null) sigOff = cmds.readUInt32LE(signature + 8);
    else {
        // Room for one more load command before the first section?
        if (32 + sizeofcmds + 16 > firstSection) throw new Error("no room in the header for a signature");
        sigOff = roundUp(leFileoff + leFilesize, 16);
        signature = cmds.length;
        const lc = Buffer.alloc(16);
        lc.writeUInt32LE(LC_CODE_SIGNATURE, 0);
        lc.writeUInt32LE(16, 4);
        lc.writeUInt32LE(sigOff, 8);
        cmds = Buffer.concat([cmds, lc]);
        ncmds += 1;
        sizeofcmds += 16;
    }
    const textFileoff = cmds.readBigUInt64LE(text + 40), textFilesize = cmds.readBigUInt64LE(text + 48);
    const identBytes = Buffer.from(ident + "\0", "utf8");
    const nSpecial = resHash ? 3 : 2;
    const nCode = Math.ceil(sigOff / CS_PAGE);
    const cdLen = 88 + identBytes.length + 32 * (nSpecial + nCode);
    const requirements = Buffer.alloc(12);
    requirements.writeUInt32BE(CS_MAGIC_REQUIREMENTS, 0);
    requirements.writeUInt32BE(12, 4);
    const cms = Buffer.alloc(8);
    cms.writeUInt32BE(CS_MAGIC_BLOBWRAPPER, 0);
    cms.writeUInt32BE(8, 4);
    const superLen = 12 + 8 * 3 + cdLen + requirements.length + cms.length;
    const datasize = roundUp(superLen, 16);
    cmds.writeUInt32LE(sigOff, signature + 8);
    cmds.writeUInt32LE(datasize, signature + 12);
    const newFilesize = sigOff + datasize - leFileoff;
    const vmsize = BigInt(roundUp(newFilesize, 0x4000));
    cmds.writeBigUInt64LE(leVmaddr, linkedit + 24);
    cmds.writeBigUInt64LE(leVmsize > vmsize ? leVmsize : vmsize, linkedit + 32);
    cmds.writeBigUInt64LE(BigInt(leFileoff), linkedit + 40);
    cmds.writeBigUInt64LE(BigInt(newFilesize), linkedit + 48);
    const header = Buffer.alloc(32);
    header.writeUInt32LE(magic, 0); header.writeInt32LE(cpu, 4); header.writeInt32LE(sub, 8);
    header.writeUInt32LE(filetype, 12); header.writeUInt32LE(ncmds, 16); header.writeUInt32LE(sizeofcmds, 20);
    header.writeUInt32LE(flags, 24); header.writeUInt32LE(reserved, 28);
    // The signed file: the code up to the signature (zero-filled past the old end) with the new
    // header on top, then the signature (anything after the old code is dropped).
    const out = Buffer.alloc(sigOff + datasize);
    file.copy(out, 0, 0, Math.min(file.length, sigOff));
    Buffer.concat([header, cmds]).copy(out, 0);
    // Hash every 4 KiB page up to the signature.
    const hashes = [];
    for (let at = 0; at < sigOff; at += CS_PAGE) hashes.push(sha256(out.subarray(at, Math.min(at + CS_PAGE, sigOff))));
    const special = new Array(nSpecial).fill(Buffer.alloc(32));   // slot 1 Info.plist, 2 requirements, 3 resources
    special[0] = infoHash || Buffer.alloc(32);
    special[1] = sha256(requirements);
    if (resHash) special[2] = resHash;
    const hashOffset = 88 + identBytes.length + 32 * nSpecial;
    const execFlags = filetype === 2 ? 1n : 0n;       // MH_EXECUTE: main binary
    // CodeDirectory 2.4 (0x20400): magic, length, version, flags (adhoc), hashOffset, identOffset,
    // nSpecialSlots, nCodeSlots, codeLimit, hashSize, hashType (SHA-256), platform, pageSize
    // (2^12), spare2, scatterOffset, teamOffset, spare3, codeLimit64, exec segment base / limit /
    // flags.
    const cd = Buffer.alloc(88);
    [CS_MAGIC_CODEDIRECTORY, cdLen, 0x20400, 0x2, hashOffset, 88, nSpecial, nCode, sigOff]
        .forEach((v, i) => cd.writeUInt32BE(v, 4 * i));
    cd[36] = 32; cd[37] = 2; cd[38] = 0; cd[39] = 12;
    cd.writeBigUInt64BE(textFileoff, 64);
    cd.writeBigUInt64BE(textFilesize, 72);
    cd.writeBigUInt64BE(execFlags, 80);
    const directory = Buffer.concat([cd, identBytes, ...special.slice().reverse(), ...hashes]);
    if (directory.length !== cdLen) throw new Error("CodeDirectory has the wrong size");
    const blobs = [[0, directory], [2, requirements], [0x10000, cms]];
    const head = Buffer.alloc(12 + 8 * blobs.length);
    head.writeUInt32BE(CS_MAGIC_SUPERBLOB, 0);
    head.writeUInt32BE(superLen, 4);
    head.writeUInt32BE(blobs.length, 8);
    let offset = 12 + 8 * blobs.length;
    blobs.forEach(([slot, blob], i) => {
        head.writeUInt32BE(slot, 12 + 8 * i);
        head.writeUInt32BE(offset, 16 + 8 * i);
        offset += blob.length;
    });
    Buffer.concat([head, ...blobs.map((b) => b[1])]).copy(out, sigOff);
    return { data: out, cdhash: sha256(directory).subarray(0, 20) };
}

// Ad-hoc sign a Mach-O file in place (thin or universal). Returns its cdhash (20 bytes; of the
// first slice for a universal file). infoHash / resHash: SHA-256 of the bundle's Info.plist and
// CodeResources, for a bundle's main program.
function machoSign(p, ident, infoHash = null, resHash = null) {
    const kind = machoKind(p);
    if (kind === "thin") {
        const signed = signThin(fs.readFileSync(p), ident, infoHash, resHash);
        fs.writeFileSync(p, signed.data);
        return signed.cdhash;
    }
    if (kind !== "fat") throw new Error("not a Mach-O file");
    const data = fs.readFileSync(p);
    const count = data.readUInt32BE(4);
    const arches = [];          // [cputype, cpusubtype, offset, size, align]
    for (let i = 0; i < count; i++) {
        const at = 8 + 20 * i;
        arches.push([data.readInt32BE(at), data.readInt32BE(at + 4), data.readUInt32BE(at + 8),
            data.readUInt32BE(at + 12), data.readUInt32BE(at + 16)]);
    }
    let cdhash = null;
    const signed = arches.map((arch) => {
        const one = signThin(Buffer.from(data.subarray(arch[2], arch[2] + arch[3])), ident, infoHash, resHash);
        cdhash = cdhash || one.cdhash;
        return one.data;
    });
    // The slices keep their order and alignment; they grew, so later ones move.
    let offset = arches[0][2];
    const layout = arches.map((arch, i) => {
        offset = roundUp(offset, 2 ** arch[4]);
        const where = offset;
        offset += signed[i].length;
        return [arch, where, signed[i]];
    });
    const out = Buffer.alloc(Math.max(8 + 20 * count, offset));
    out.writeUInt32BE(FAT_MAGIC, 0);
    out.writeUInt32BE(count, 4);
    layout.forEach(([arch, where, slice], i) => {
        const at = 8 + 20 * i;
        out.writeInt32BE(arch[0], at); out.writeInt32BE(arch[1], at + 4); out.writeUInt32BE(where, at + 8);
        out.writeUInt32BE(slice.length, at + 12); out.writeUInt32BE(arch[4], at + 16);
        slice.copy(out, where);
    });
    fs.writeFileSync(p, out);
    return cdhash;
}

// Files for an export, kept as numbered files in a work folder so symlinks and file modes
// survive on Windows and Android storage too.
class StagedTree {
    constructor(work) {
        this.work = work;
        this.items = new Map();   // rel -> ["file", mode, path] / ["link", mode, target] / ["dir", mode, null]
        this.count = 0;
    }

    addDir(rel, mode = 0o40755) { this.items.set(rel.replace(/\/+$/, ""), ["dir", mode, null]); }

    addLink(rel, target) { this.items.set(rel, ["link", S_IFLNK | 0o755, target]); }

    // source: { data: Buffer } or { from: a file to copy }
    addFile(rel, mode, source) {
        this.count++;
        const p = path.join(this.work, String(this.count));
        if (source.from !== undefined) {
            fs.copyFileSync(source.from, p);
            fs.chmodSync(p, 0o644);
        } else fs.writeFileSync(p, source.data);
        this.items.set(rel, ["file", S_IFREG | ((mode & 0o7777) || 0o644), p]);
        return p;
    }

    read(rel) { return fs.readFileSync(this.items.get(rel)[2]); }

    dirs() {
        const found = new Set();
        for (const [rel, item] of this.items) if (item[0] === "dir") found.add(rel);
        for (const rel of this.items.keys()) {
            const parts = rel.split("/");
            for (let size = 1; size < parts.length; size++) found.add(parts.slice(0, size).join("/"));
        }
        return found;
    }

    // Follow symlinks inside the tree (e.g. Versions/Current -> A).
    resolve(rel) {
        let parts = rel.split("/");
        let done = [];
        let hops = 0;
        while (parts.length) {
            done.push(parts.shift());
            const item = this.items.get(done.join("/"));
            if (item && item[0] === "link") {
                hops++;
                if (hops > 40) throw new Error("symlink loop at " + rel);
                const target = item[2];
                const base = target.startsWith("/") ? [] : done.slice(0, -1);
                parts = base.concat([target]).join("/").split("/").filter((p) => p && p !== ".").concat(parts);
                const cleaned = [];
                for (const part of parts) {
                    if (part !== "..") cleaned.push(part);
                    else if (cleaned.length) cleaned.pop();
                    else throw new Error("symlink leaves the app at " + rel);
                }
                parts = cleaned;
                done = [];
            }
        }
        return done.join("/");
    }

    writeZip(w, prefix) {
        for (const rel of pySorted([...this.dirs()])) w.add(prefix + rel + "/", Buffer.alloc(0), zipOptions(S_IFDIR | 0o755));
        for (const rel of pySorted([...this.items.keys()])) {
            const [kind, mode, where] = this.items.get(rel);
            if (kind === "link") w.add(prefix + rel, Buffer.from(where, "utf8"), zipOptions(mode));
            else if (kind === "file") w.add(prefix + rel, fs.readFileSync(where), zipOptions(mode));
        }
    }

    // Write the tree out as real files under dest (folders, files with their modes, symlinks).
    writeFolder(dest) {
        for (const rel of pySorted([...this.dirs()])) fs.mkdirSync(path.join(dest, ...rel.split("/")), { recursive: true });
        for (const rel of pySorted([...this.items.keys()])) {
            const [kind, mode, where] = this.items.get(rel);
            if (kind === "dir") continue;
            const target = path.join(dest, ...rel.split("/"));
            fs.mkdirSync(path.dirname(target), { recursive: true });
            if (kind === "link") fs.symlinkSync(where, target);
            else {
                fs.copyFileSync(where, target);
                fs.chmodSync(target, mode & 0o7777);
            }
        }
    }
}

// The folder a bundle's signature lives in: Foo.app/Contents or Foo.framework/Versions/A.
function bundleBase(tree, bundle) {
    if (bundle.endsWith(".framework")) {
        const current = bundle + "/Versions/Current";
        if (tree.items.has(current)) return tree.resolve(current);
        return bundle;
    }
    return bundle + "/Contents";
}

// [Info.plist bytes or null, its contents ({} when unreadable)].
function bundleInfo(tree, bundle, base) {
    const file = base + (bundle.endsWith(".framework") ? "/Resources/Info.plist" : "/Info.plist");
    const item = tree.items.get(file);
    if (!item || item[0] !== "file") return [null, {}];
    const data = tree.read(file);
    try {
        const info = plist.loads(data);
        return [data, isPlainObject(info) ? info : {}];
    } catch (e) {
        return [data, {}];
    }
}

// Ad-hoc sign the .app at `app` inside the staged tree, nested code first.
// Returns the number of programs and libraries signed.
function signTree(tree, app) {
    const depth = new Map();
    const bundles = [...tree.dirs()].filter((d) => (d === app || d.startsWith(app + "/")) &&
        (d.endsWith(".app") || d.endsWith(".framework")));
    for (const d of bundles) depth.set(d, bundleBase(tree, d).split("/").length - 1);
    // Deepest signature folder first, then by name (Python: key (-depth, name)).
    bundles.sort((a, b) => depth.get(b) - depth.get(a) || pyCompare(a, b));
    const cdhashes = new Map();
    let signed = 0;
    const signedFiles = new Set();

    const signLoose = (rel) => {
        const where = tree.items.get(rel)[2];
        if (signedFiles.has(rel) || !machoKind(where)) return cdhashes.get(rel);
        const last = rel.split("/").pop();
        cdhashes.set(rel, machoSign(where, last.split(".")[0] || last));
        signedFiles.add(rel);
        signed++;
        return cdhashes.get(rel);
    };
    const sealOf = (hash) => ({ cdhash: hash, requirement: "cdhash H\"" + hash.toString("hex") + "\"" });

    for (const bundle of bundles) {
        const base = bundleBase(tree, bundle);
        const [infoData, info] = bundleInfo(tree, bundle, base);
        const last = bundle.split("/").pop();
        const executable = info.CFBundleExecutable || (last.includes(".") ? last.slice(0, last.lastIndexOf(".")) : last);
        const main = base + (bundle.endsWith(".framework") ? "/" : "/MacOS/") + executable;
        const inner = bundles.filter((b) => b !== bundle && b.startsWith(base + "/"));
        const insideInner = (rel) => inner.some((b) => rel === b || rel.startsWith(b + "/"));

        const files = {}, files2 = {};
        const members = pySorted([...tree.items.keys()].filter((rel) => rel.startsWith(base + "/")));
        for (const rel of members) {                 // loose programs and libraries first
            if (tree.items.get(rel)[0] === "file" && rel !== main && !insideInner(rel) && !rel.includes("/_CodeSignature/"))
                signLoose(rel);
        }
        for (const rel of members) {
            const sub = rel.slice(base.length + 1);
            const [kind, , where] = tree.items.get(rel);
            if (kind === "dir" || rel === main || insideInner(rel) || sub.startsWith("_CodeSignature/")) continue;
            const rule2 = ruleFor(RULES2, sub) || {};
            if (rule2.omit) continue;
            if (kind === "link") {
                files2[sub] = { symlink: where };
                continue;
            }
            if (rule2.nested && cdhashes.has(rel)) {
                files2[sub] = sealOf(cdhashes.get(rel));
                continue;
            }
            const data = fs.readFileSync(where);
            const hash = sha1(data);
            const entry = { hash, hash2: sha256(data) };
            if (rule2.optional) entry.optional = true;
            files2[sub] = entry;
            const rule1 = ruleFor(RULES, sub);
            if (rule1 !== null && !rule1.omit) files[sub] = rule1.optional ? { hash, optional: true } : hash;
        }
        for (const nested of inner) {                // each nested bundle, sealed by its cdhash
            if (inner.some((other) => nested !== other && nested.startsWith(other + "/"))) continue;
            if (cdhashes.has(nested)) files2[nested.slice(base.length + 1)] = sealOf(cdhashes.get(nested));
        }
        const resources = plist.dumps({ files, files2, rules: RULES, rules2: RULES2 });
        tree.addFile(base + "/_CodeSignature/CodeResources", 0o644, { data: resources });
        const mainItem = tree.items.get(main);
        if (!mainItem || mainItem[0] !== "file") throw new Error("missing program " + main);
        const ident = info.CFBundleIdentifier || executable;
        cdhashes.set(bundle, machoSign(mainItem[2], ident, infoData ? sha256(infoData) : null, sha256(resources)));
        cdhashes.set(main, cdhashes.get(bundle));
        signedFiles.add(main);
        signed++;
    }
    return signed;
}

// Ad-hoc sign a .app folder on disk with the built-in signer (any system, no codesign needed),
// as `codesign --force --deep --sign -` would. The signed app is built next to it and swapped
// in. work: folder for temporary files (default: the system's). Returns the number signed.
function adhocSignApp(appDir, work = null) {
    appDir = path.resolve(appDir).replace(/[\/\\]+$/, "");
    const name = path.basename(appDir);
    const temp = makeTemp("nest-sign-", work);
    const fresh = appDir + ".nest-signing";
    try {
        const tree = new StagedTree(temp);
        stageExistingApp(tree, appDir, name + "/");
        for (const rel of [...tree.items.keys()].filter((r) => r.includes("/_CodeSignature/"))) tree.items.delete(rel);
        const count = signTree(tree, name);
        P.rmTree(fresh);
        tree.writeFolder(fresh);
        P.rmTree(appDir);
        fs.renameSync(path.join(fresh, name), appDir);
        return count;
    } finally {
        P.rmTree(fresh);
        P.rmTree(temp);
    }
}

// ---------- Linux AppImage ----------

const APPRUN = ({ title, binary }) => `#!/bin/sh
# ${title}, patched by NestPatcher and packed as an AppImage.
HERE="$(dirname "$(readlink -f "$0")")"
# Chromium's sandbox needs user namespaces. Some systems (Ubuntu 24.04+, hardened
# kernels) turn them off for unpacked programs, and Electron then refuses to start.
# In that case start without the sandbox. NEST_NO_SANDBOX=1 forces it.
# Electron also refuses to run as root with the sandbox on.
if [ -n "$NEST_NO_SANDBOX" ] || [ "$(id -u)" = "0" ] \\
   || [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = "1" ] \\
   || [ "$(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null)" = "0" ]; then
  set -- --no-sandbox "$@"
fi
exec "$HERE/${binary}" "$@"
`;

const DESKTOP = ({ title, binary, icon }) => `[Desktop Entry]
Type=Application
Name=${title} (NestPatched)
Comment=${title}, patched by NestPatcher
Exec=${binary}
Icon=${icon}
Terminal=false
Categories=Game;RolePlaying;
`;

function squashfsHint() {
    const family = S.PLATFORM === "linux" ? P.distroFamily() : "";
    if (S.PLATFORM === "mac") return "brew install squashfs";
    if (family === "fedora") return "sudo dnf install squashfs-tools";
    if (family === "arch") return "sudo pacman -S squashfs-tools";
    return "sudo apt install squashfs-tools";
}

// Python's shutil.copytree(source, dest, symlinks=True, ignore=names in skip): symlinks copied
// as links, file modes and times kept.
function copyTree(source, dest, skip = new Set()) {
    const st = fs.statSync(source);
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(source)) {
        if (skip.has(name)) continue;
        const from = path.join(source, name), to = path.join(dest, name);
        const info = fs.lstatSync(from);
        if (info.isSymbolicLink()) fs.symlinkSync(fs.readlinkSync(from), to);
        else if (info.isDirectory()) copyTree(from, to, skip);
        else {
            fs.copyFileSync(from, to);
            fs.chmodSync(to, info.mode & 0o7777);
            fs.utimesSync(to, info.atime, info.mtime);
        }
    }
    fs.chmodSync(dest, st.mode & 0o7777);
    fs.utimesSync(dest, st.atime, st.mtime);
}

// Join an AppImage runtime and a squashfs image into an AppImage at target (written as
// target.part and then renamed, so a half-written file never has the final name).
function writeAppimage(runtimePath, squashPath, target) {
    const part = target + ".part";
    const fd = fs.openSync(part, "w");
    try {
        const buf = Buffer.alloc(1 << 20);
        for (const piece of [runtimePath, squashPath]) {
            const src = fs.openSync(piece, "r");
            try {
                let got;
                while ((got = fs.readSync(src, buf, 0, buf.length, null))) fs.writeSync(fd, buf, 0, got);
            } finally { fs.closeSync(src); }
        }
    } finally { fs.closeSync(fd); }
    try {
        fs.chmodSync(part, 0o755);
    } catch (e) {
        // Android's shared storage doesn't keep file modes; chmod +x it on the PC.
        say("Note: this folder can't mark the AppImage as runnable. After copying it to the PC, run: chmod +x on it.");
    }
    fs.renameSync(part, target);
}

// Write <name>_v<game>_NestPatched-<arch>.AppImage in the mods folder (mods/NestExports/).
// opts: { out, arch, version, electronZipPath, icon, simpleShell, runtime }. Returns the exit code.
// Write the loader's files into an AppDir copied from a Linux game (resources/ under it).
function addLoaderFiles(appdir, pack) {
    if (!pack) return;
    const resources = path.join(appdir, path.relative(S.GAME, S.RESOURCES || path.join(S.GAME, "resources")));
    P.rmTree(path.join(resources, LOADER_MODS));
    for (const [rel, sourceItem] of pack.files) {
        const dest = path.join(resources, ...rel.split("/"));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (Buffer.isBuffer(sourceItem)) fs.writeFileSync(dest, sourceItem);
        else fs.copyFileSync(sourceItem, dest);
        fs.chmodSync(dest, 0o644);
    }
}

async function exportAppimage(opts = {}) {
    let { arch = null, version = null } = opts;
    const { out = null, electronZipPath = null, icon = null, simpleShell = false, runtime = null } = opts;
    const problem = exportPreflight();
    if (problem) {
        say(problem);
        return 1;
    }
    // NESTPATCHER_BUILTIN_SQUASHFS=1 uses the built-in packer even when mksquashfs is there (tests).
    const mksquashfs = process.env.NESTPATCHER_BUILTIN_SQUASHFS ? null : P.whichTool("mksquashfs");
    if (!mksquashfs) say("mksquashfs is not installed, so NestPatcher's own packer is used (slower, same result).");
    const kind = sourceKind();
    const gameVer = plainVersion(P.gameVersion());
    let reuse = (kind === "linux" || kind === "appdir") && !version && !electronZipPath && !simpleShell;
    let ownArch = "";
    if (reuse) {
        const own = linuxGameBinary(S.GAME);
        ownArch = own ? elfArch(path.join(S.GAME, own)) : "";
    }
    // x64 (Intel or AMD) is what nearly every Linux PC and the Steam Deck run, so it is the
    // default everywhere, also when the export is made on an ARM phone, tablet or Mac. arm64 only
    // when asked for, or when the game itself is an ARM Linux build.
    arch = arch || ownArch || "x64";
    if (reuse && ownArch && ownArch !== arch) {
        say("The game's own Electron is " + ownArch + ", so Electron for " + arch + " is downloaded for this AppImage.");
        reuse = false;
    }
    const machine = APPIMAGE_ARCH[arch];
    const outDir = exportFolder(out);
    const target = path.join(outDir, EXPORT_NAME + "_v" + (gameVer || "unknown") + "_NestPatched-" + machine + ".AppImage");
    say("The AppImage will be saved in: " + outDir);
    // Shared storage on Android (and Windows folders) can't hold symlinks or program
    // permissions, so build the AppDir in the private temp folder there.
    const work = makeTemp("nest-appdir-", privateWork() ? null : outDir);
    const appdir = path.join(work, "AppDir");
    let binary = EXPORT_NAME;
    say("Making an AppImage from: " + S.GAME);
    try {
        const runtimePath = await appimageRuntime(machine, runtime);
        if (!runtimePath) {
            say("STOP: could not get the AppImage runtime (" + RUNTIME_URL(machine) + ").");
            say("Check your internet connection, or download that file yourself and use --appimage-runtime FILE.");
            return 1;
        }
        const iconData = findIcon(icon);
        const pack = reuse ? loaderPack() : null;
        // The game's own nestmods folder (with NestExports and downloads in it) stays out; the
        // loader's mods go into resources/nestmods instead.
        const skip = pack ? new Set([...BACKUP_NAMES, LOADER_MODS]) : BACKUP_NAMES;
        if (kind === "appdir" && reuse) {
            say("This is an unpacked AppImage, so it is packed again as it is.");
            copyTree(S.GAME, appdir, skip);
            addLoaderFiles(appdir, pack);
            if (!fs.readdirSync(appdir).some((n) => n.endsWith(".desktop")))
                writeDesktop(appdir, linuxGameBinary(appdir) || binary, iconData);
        } else {
            if (reuse) {
                binary = linuxGameBinary(S.GAME);
                say("This is already a Linux game, so its own Electron is kept (" + binary + ").");
                copyTree(S.GAME, appdir, skip);
                addLoaderFiles(appdir, pack);
            } else {
                version = pickElectron(version, electronZipPath);
                say("Electron " + version + " for Linux " + arch);
                const source = await electronZip(version, "linux", arch, electronZipPath);
                if (!source) return 1;
                const items = payload(simpleShell);
                warnNativeModules(items);
                const electron = zip.open(source);
                try {
                    if (!electron.byName.has("electron")) {
                        say("STOP: that Electron zip has no 'electron' program inside, so it is not a Linux Electron.");
                        return 1;
                    }
                    for (const info of electron.entries) {
                        if (info.name.endsWith("/") || info.name === "resources/default_app.asar") continue;
                        const rel = info.name === "electron" ? binary : info.name;
                        const dest = path.join(appdir, ...rel.split("/"));
                        fs.mkdirSync(path.dirname(dest), { recursive: true });
                        if (isLinkMode(info.mode)) {
                            fs.symlinkSync(electron.read(info).toString("utf8"), dest);
                            continue;
                        }
                        fs.writeFileSync(dest, electron.read(info));
                        fs.chmodSync(dest, (info.mode & 0o777) || (rel === binary ? 0o755 : 0o644));
                    }
                } finally { electron.close(); }
                for (const [rel, sourceItem] of items) {
                    const dest = path.join(appdir, "resources", ...rel.split("/"));
                    fs.mkdirSync(path.dirname(dest), { recursive: true });
                    if (Buffer.isBuffer(sourceItem)) fs.writeFileSync(dest, sourceItem);
                    else {
                        // A plain copy, like Python's shutil.copyfile: the file's mode is not kept.
                        fs.copyFileSync(sourceItem, dest);
                        fs.chmodSync(dest, 0o644);
                    }
                }
                say("Added " + items.length + " game files.");
            }
            const apprun = path.join(appdir, "AppRun");
            fs.writeFileSync(apprun, APPRUN({ title: EXPORT_TITLE, binary }), "utf8");
            fs.chmodSync(apprun, 0o755);
            writeDesktop(appdir, binary, iconData);
        }
        openPermissions(appdir);
        const squash = path.join(work, "game.squashfs");
        say("Packing (this takes a minute)...");
        if (mksquashfs) {
            const result = P.run(mksquashfs, [appdir, squash, "-root-owned", "-noappend", "-comp", "gzip", "-quiet"]);
            if (result.status || result.error) {
                say("STOP: mksquashfs failed:\n" + String(result.stderr || result.stdout || (result.error && result.error.message) || "").trim());
                return 1;
            }
        } else {
            packSquashfs(appdir, squash, { executables: ["AppRun", binary, "chrome-sandbox", "chrome_crashpad_handler"], report: say });
        }
        writeAppimage(runtimePath, squash, target);
    } catch (err) {
        say("STOP: could not make the AppImage: " + errText(err));
        if (P.exists(target + ".part")) fs.unlinkSync(target + ".part");
        return 1;
    } finally {
        P.rmTree(work);
    }
    say("DONE: AppImage saved to " + target);
    say("Start it by double-clicking it, or from a terminal: \"" + target + "\"");
    say("If your file manager won't run it, right-click > Properties > allow running as a program.");
    return 0;
}

// Everyone must be able to read the AppImage's files (it is mounted as root), whatever the
// user's umask was while it was built.
function openPermissions(folder) {
    fs.chmodSync(folder, 0o755);
    for (const name of fs.readdirSync(folder)) {
        const p = path.join(folder, name);
        const st = fs.lstatSync(p);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) openPermissions(p);
        else fs.chmodSync(p, st.mode & 0o100 ? 0o755 : 0o644);
    }
}

function writeDesktop(appdir, binary, iconData) {
    const iconName = EXPORT_NAME.toLowerCase();
    let iconPath, data;
    if (iconData && iconData[0] === "png") [iconPath, data] = [iconName + ".png", iconData[1]];
    else if (iconData && iconData[0] === "svg") [iconPath, data] = [iconName + ".svg", iconData[1]];
    else [iconPath, data] = [iconName + ".svg", Buffer.from(FALLBACK_SVG, "utf8")];
    for (const old of [iconName + ".png", iconName + ".svg", ".DirIcon"]) {
        if (P.exists(path.join(appdir, old))) fs.unlinkSync(path.join(appdir, old));
    }
    fs.writeFileSync(path.join(appdir, iconPath), data);
    try {
        fs.symlinkSync(iconPath, path.join(appdir, ".DirIcon"));
    } catch (e) {
        fs.writeFileSync(path.join(appdir, ".DirIcon"), data);
    }
    fs.writeFileSync(path.join(appdir, iconName + ".desktop"), DESKTOP({ title: EXPORT_TITLE, binary, icon: iconName }), "utf8");
}

// ---------- built-in squashfs packer ----------
//
// Writes a SquashFS 4.0 image (gzip, 128 KiB blocks, no fragments, no xattrs, everything owned
// by root), which is what an AppImage's runtime mounts. Used when mksquashfs is not installed
// (for example on Android), and for NestPatcher's own AppImage.

const SQUASH_BLOCK = 128 * 1024;
const SQUASH_META = 8192;

// Python's zlib.compress(data, level), byte for byte where both use the same zlib. With zlib-ng
// (the system zlib of Arch, Fedora and others, which Node.js from those systems uses too) the
// compressed bytes depend on how much output room each deflate() call gets. Python gives 32 KiB,
// then 64 KiB, 256 KiB, 1 MiB, ...; zlib.deflateSync() always gives the same chunkSize, so the
// deflate handle is driven directly with Python's sizes. Should a future Node.js change that
// internal handle, this falls back to deflateSync (still a valid stream, just not identical).
const PY_OUTPUT_BLOCKS = [32 << 10, 64 << 10, 256 << 10, 1 << 20, 4 << 20, 8 << 20, 16 << 20, 16 << 20, 32 << 20];
function zlibCompress(data, level) {
    const deflate = zlib.createDeflate({ level });
    const handle = deflate._handle, state = deflate._writeState;
    if (!handle || typeof handle.writeSync !== "function" || !state) {
        deflate.close();
        return zlib.deflateSync(data, { level });
    }
    let failed = null;
    handle.onerror = (message) => { failed = new Error("zlib: " + message); };
    try {
        const outs = [];
        let inOff = 0, availIn = data.length;
        for (let i = 0; ; i++) {
            const size = PY_OUTPUT_BLOCKS[Math.min(i, PY_OUTPUT_BLOCKS.length - 1)];
            const out = Buffer.allocUnsafe(size);
            handle.writeSync(zlib.constants.Z_FINISH, data, inOff, availIn, out, 0, size);
            if (failed) throw failed;
            const availOut = state[0], availInAfter = state[1];
            outs.push(out.subarray(0, size - availOut));
            inOff += availIn - availInAfter;
            availIn = availInAfter;
            if (availOut !== 0) break;        // all output written: Z_STREAM_END
        }
        return Buffer.concat(outs);
    } finally { deflate.close(); }
}

// Packs a metadata table (inodes or directories) into 8 KiB blocks.
class MetaWriter {
    constructor() {
        this.out = [];
        this.outLength = 0;
        this.pending = Buffer.alloc(0);
    }

    // [byte offset of the current block in the table, offset inside it]
    position() { return [this.outLength, this.pending.length]; }

    write(data) {
        this.pending = Buffer.concat([this.pending, data]);
        while (this.pending.length >= SQUASH_META) {
            this._flush(this.pending.subarray(0, SQUASH_META));
            this.pending = this.pending.subarray(SQUASH_META);
        }
    }

    _flush(chunk) {
        const packed = zlibCompress(chunk, 9);
        const body = packed.length < chunk.length ? packed : Buffer.from(chunk);
        const head = Buffer.alloc(2);
        head.writeUInt16LE(packed.length < chunk.length ? packed.length : chunk.length | 0x8000);
        this.out.push(head, body);
        this.outLength += 2 + body.length;
    }

    finish() {
        if (this.pending.length) {
            this._flush(this.pending);
            this.pending = Buffer.alloc(0);
        }
        return Buffer.concat(this.out);
    }
}

const u16 = (...values) => { const b = Buffer.alloc(2 * values.length); values.forEach((v, i) => b.writeUInt16LE(v, 2 * i)); return b; };
const u32 = (...values) => { const b = Buffer.alloc(4 * values.length); values.forEach((v, i) => b.writeUInt32LE(v, 4 * i)); return b; };

// Pack the folder source into a SquashFS image at dest. opts: { executables: file names that get
// mode 755 even when the folder lost its permissions, mtime (default 2026-01-01), report(line)
// for progress }. File names are kept as raw bytes, so any name survives.
function packSquashfs(source, dest, opts = {}) {
    const executables = new Set((opts.executables || []).map((n) => Buffer.from(n, "utf8").toString("latin1")));
    const mtime = opts.mtime === undefined ? 1767225600 : opts.mtime;
    const report = opts.report || null;
    const entries = [];          // { path (Buffer), name (Buffer), kind, mode, parent, children }
    const slash = Buffer.from("/");

    const visit = (dirPath, name, parent) => {
        const index = entries.length;
        const entry = { path: dirPath, name, kind: "dir", mode: 0o755, parent, children: [] };
        entries.push(entry);
        for (const childName of fs.readdirSync(dirPath, { encoding: "buffer" }).sort(Buffer.compare)) {
            const child = Buffer.concat([dirPath, slash, childName]);
            const st = fs.lstatSync(child);
            if (st.isSymbolicLink()) {
                entry.children.push(entries.length);
                entries.push({ path: child, name: childName, kind: "link", mode: 0o777, parent: index });
            } else if (st.isDirectory()) {
                entry.children.push(visit(child, childName, index));
            } else if (P.isFile(child)) {
                const mode = executables.has(childName.toString("latin1")) || st.mode & 0o111 ? 0o755 : 0o644;
                entry.children.push(entries.length);
                entries.push({ path: child, name: childName, kind: "file", mode, parent: index });
            }
        }
        return index;
    };
    visit(Buffer.from(path.resolve(source), "utf8"), Buffer.alloc(0), null);

    const count = entries.length;
    const number = (index) => index + 1;      // inode numbers start at 1
    const inodes = new MetaWriter(), dirs = new MetaWriter();
    // Inode references: table block * 65536 + offset in it. Plain numbers, not 32-bit bit
    // operations: the block can pass 65535 in a big image.
    const refs = new Map();
    const refBlock = (ref) => Math.floor(ref / 65536);
    const fd = fs.openSync(dest, "w");
    try {
        let dataPos = 96;
        const write = (buf) => {
            let done = 0;
            while (done < buf.length) done += fs.writeSync(fd, buf, done, buf.length - done, dataPos + done);
            dataPos += buf.length;
        };
        fs.writeSync(fd, Buffer.alloc(96), 0, 96, 0);
        let readTotal = 0, nextReport = 25 << 20;
        // Post-order: children before their folder, so a folder can list its children's inodes.
        const order = [];
        const post = (index) => {
            for (const child of entries[index].children) {
                if (entries[child].kind === "dir") post(child);
                else order.push(child);
            }
            order.push(index);
        };
        post(0);
        const chunk = Buffer.alloc(SQUASH_BLOCK);
        for (const index of order) {
            const e = entries[index];
            const [block, offset] = inodes.position();
            refs.set(index, block * 65536 + offset);
            const head = (type) => Buffer.concat([u16(type, e.mode, 0, 0), u32(mtime, number(index))]);
            if (e.kind === "file") {
                const start = dataPos;
                const sizes = [];
                let size = 0;
                const src = fs.openSync(e.path, "r");
                try {
                    for (;;) {
                        // A whole block (only the last one of a file is shorter).
                        let got = 0, n;
                        while (got < SQUASH_BLOCK && (n = fs.readSync(src, chunk, got, SQUASH_BLOCK - got, null))) got += n;
                        if (!got) break;
                        const piece = chunk.subarray(0, got);
                        size += got;
                        readTotal += got;
                        if (report && readTotal >= nextReport) {
                            report("  packed " + Math.floor(readTotal / (1 << 20)) + " MB...");
                            nextReport += 25 << 20;
                        }
                        const packed = zlibCompress(piece, 6);
                        if (packed.length < got) {
                            write(packed);
                            sizes.push(packed.length);
                        } else {
                            write(piece);
                            sizes.push(got | 0x1000000);     // stored uncompressed
                        }
                        if (got < SQUASH_BLOCK) break;
                    }
                } finally { fs.closeSync(src); }
                if (size >= 2 ** 32 || start >= 2 ** 32)
                    throw new Error("file too big for the built-in packer: " + e.path.toString("utf8"));
                inodes.write(Buffer.concat([head(2), u32(start, 0xffffffff, 0, size), u32(...sizes)]));
            } else if (e.kind === "link") {
                const target = fs.readlinkSync(e.path, { encoding: "buffer" });
                inodes.write(Buffer.concat([head(3), u32(1, target.length), target]));
            } else {
                const children = e.children;
                const [listingBlock, listingOffset] = dirs.position();
                const listing = [];
                let listingLength = 0;
                let run = [];
                const flushRun = () => {
                    if (!run.length) return;
                    const baseNumber = number(run[0]);
                    const header = u32(run.length - 1, refBlock(refs.get(run[0])), baseNumber);
                    listing.push(header);
                    listingLength += header.length;
                    for (const child of run) {
                        const name = entries[child].name;
                        const item = Buffer.alloc(8);
                        item.writeUInt16LE(refs.get(child) % 65536, 0);
                        item.writeInt16LE(number(child) - baseNumber, 2);
                        item.writeUInt16LE({ dir: 1, file: 2, link: 3 }[entries[child].kind], 4);
                        item.writeUInt16LE(name.length - 1, 6);
                        listing.push(item, name);
                        listingLength += item.length + name.length;
                    }
                    run = [];
                };
                for (const child of children) {
                    if (run.length && (run.length === 256 || refBlock(refs.get(child)) !== refBlock(refs.get(run[0]))
                        || Math.abs(number(child) - number(run[0])) > 32767)) flushRun();
                    run.push(child);
                }
                flushRun();
                dirs.write(Buffer.concat(listing));
                const subdirs = children.filter((child) => entries[child].kind === "dir").length;
                const parentNumber = e.parent !== null ? number(e.parent) : count + 1;
                if (listingLength + 3 > 0xffff) throw new Error("folder too big for the built-in packer: " + e.path.toString("utf8"));
                inodes.write(Buffer.concat([head(1), u32(listingBlock, 2 + subdirs), u16(listingLength + 3, listingOffset),
                    u32(parentNumber)]));
            }
        }
        const inodeTable = inodes.finish();
        const dirTable = dirs.finish();
        const inodeStart = dataPos;
        write(inodeTable);
        const dirStart = inodeStart + inodeTable.length;
        write(dirTable);
        const ids = new MetaWriter();
        ids.write(u32(0));                    // one id: root
        const idBlockStart = dirStart + dirTable.length;
        write(ids.finish());
        const idTableStart = dataPos;
        const idRef = Buffer.alloc(8);
        idRef.writeBigUInt64LE(BigInt(idBlockStart));
        write(idRef);
        const used = dataPos;
        write(Buffer.alloc((4096 - (used % 4096)) % 4096));
        // The superblock: magic, inode count, time, block size, fragments, gzip, block log,
        // flags (no fragments, no xattrs), id count, version 4.0, root inode, size, tables.
        const none = 0xffffffffffffffffn;
        const sb = Buffer.alloc(96);
        u32(0x73717368, count, mtime, SQUASH_BLOCK, 0).copy(sb, 0);
        u16(1, 17, 0x0010 | 0x0200, 1, 4, 0).copy(sb, 20);
        [BigInt(refs.get(0)), BigInt(used), BigInt(idTableStart), none, BigInt(inodeStart), BigInt(dirStart), none, none]
            .forEach((v, i) => sb.writeBigUInt64LE(v, 32 + 8 * i));
        fs.writeSync(fd, sb, 0, 96, 0);
    } finally { fs.closeSync(fd); }
}

function exportPreflight() {
    if (!S.APP || !P.isFile(path.join(S.APP, "index.html"))) {
        if (S.RESOURCES && P.isFile(path.join(S.RESOURCES, "app.asar")))
            return "STOP: the game is still packed as app.asar. Unpack it (--unpack-asar) and patch it first.";
        return "STOP: no game files found at " + (S.APP || "(no game folder set)") + ". Pick the game folder first.";
    }
    const pack = loaderPack();
    if (pack) {
        reportLoader(pack);
        return "";
    }
    let backups = [];
    try { backups = fs.readdirSync(S.BACKUP); } catch (e) { backups = []; }
    if (!backups.length) say("Note: this game has not been patched yet, so the export will have no mods in it." +
        " (Or install the in-game mod list first: then your mods go inside the export.)");
    else if (!P.isFile(path.join(S.RUNTIME_DIR, P.RUNTIME_NAME)))
        say("Note: no NestPatcher files are in the game right now (all mods off?), so the export will be unmodded.");
    return "";
}

module.exports = {
    DEFAULT_ELECTRON, EXPORT_NAME, EXPORT_TITLE, BUNDLE_ID, ELECTRON_URL, RUNTIME_URL, APPIMAGE_ARCH, BACKUP_NAMES,
    SKIP_RESOURCES, SHELL_MAIN, FALLBACK_SVG, RULES, RULES2,
    hostArch, exportEach, exportFolder, plainVersion, isElf, linuxGameBinary, sourceKind, scanForElectron,
    electronVersion, pickElectron, elfArch, download, sha256Of, downloadsFolder, electronZip, appimageRuntimeSize,
    saveGameRuntime, appimageRuntime, pngSize, makePng, dibToPng, exeIconPng, findIcon, icnsFromPng, payload,
    warnNativeModules, readItem, macRename, macPlist, macOpener, macReadme, stageExistingApp, exportMac,
    unzipTo, unpackAndSignMac, signApp, ruleFor, machoKind, signThin, machoSign, StagedTree, bundleBase, bundleInfo,
    signTree, adhocSignApp, squashfsHint, copyTree, writeAppimage, exportAppimage, openPermissions, writeDesktop,
    MetaWriter, zlibCompress, packSquashfs, exportPreflight, loaderPack, withLoader, addLoaderFiles, LOADER_MODS,
};
