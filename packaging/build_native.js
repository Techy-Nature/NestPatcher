#!/usr/bin/env node
// Builds the NestPatcher downloads into dist/, from Linux (Node.js 18+, plus `tar` with xz):
//   NestPatcher_v<ver>.exe                  Windows 10/11 x64
//   NestPatcher_v<ver>-x86_64.AppImage      Linux x64
//   NestPatcher_v<ver>_macOS.zip            macOS NestPatcher.app (Intel + Apple Silicon), ad-hoc signed
//   NestPatcher_TiTS_Android_v<ver>.js      Termux (run with Node.js)
//   node packaging/build_native.js [windows] [linux] [mac] [android]     (default: all)
// Each program is the bundled patcher (src/build.js) inside a pinned, checksum-checked Node.js,
// made with Node's single executable applications (--build-sea). The pinned Node for Linux does
// the building, so the building machine's own Node version doesn't matter.
// Replaces packaging/build_bundles.sh (which bundled Python).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");

const REPO = path.dirname(__dirname);
const NODE_VER = "26.14.0";
// From https://nodejs.org/dist/v26.14.0/SHASUMS256.txt
const NODE = {
    "linux-x64": { file: "node-v" + NODE_VER + "-linux-x64.tar.xz", sha: "9d71dc178e15eb59247e7acfc863b1ad501d0c8feffbec81ff775d43cfb0e8f1" },
    "win-x64": { file: "node-v" + NODE_VER + "-win-x64.zip", sha: "3a86e25cddbf8d669289f91130c59ba6b0d4a0f4726a5a1d85f26ea50806920c" },
    "darwin-x64": { file: "node-v" + NODE_VER + "-darwin-x64.tar.gz", sha: "beb83702da2b17cef03a9b714ece776ccdc4cc424c21d6403e4f5d12d9a74ce8" },
    "darwin-arm64": { file: "node-v" + NODE_VER + "-darwin-arm64.tar.gz", sha: "1c65aaa7d4f1a86e3448f09c536ea45f6e23e2ef472390eee080e9a8deb9a1fe" },
};
// The AppImage runtime has no versioned releases; this is the "continuous" build.
const RUNTIME_URL = "https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-x86_64";
const BUNDLE_ID = "com.techynest.nestpatcher";
// Node 26's oldest supported macOS.
const MAC_MIN = "13.5";

const config = require("../src/config.js");
const builder = require("../src/build.js");
const zip = require("../src/zip.js");
const plist = require("../src/plist.js");
const X = require("../src/export.js");
const PE = require("./pe_resources.js");

const VERSION = config.VARIANTS.linux.version;
const NAME = "NestPatcher_v" + VERSION;
const WORK = path.join(REPO, "build", "native");
const DL = path.join(REPO, "build", "downloads");
const DIST = path.join(REPO, "dist");

const sha256 = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const say = (s) => console.log(s);

function sh(cmd, args, opts = {}) {
    const r = cp.spawnSync(cmd, args, Object.assign({ stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" }, opts));
    if (r.error || r.status !== 0) throw new Error(cmd + " " + args.join(" ") + " failed" + (r.error ? ": " + r.error.message : ""));
    return r.stdout;
}

async function fetchTo(url, dest) {
    if (fs.existsSync(dest)) return dest;
    say("Downloading " + url);
    const r = await fetch(url, { redirect: "follow" });
    if (!r.ok) throw new Error("download failed (" + r.status + "): " + url);
    fs.writeFileSync(dest + ".part", Buffer.from(await r.arrayBuffer()));
    fs.renameSync(dest + ".part", dest);
    return dest;
}

// The Node.js program for one system, checked against the pinned checksum.
async function nodeBinary(target) {
    const n = NODE[target];
    const archive = await fetchTo("https://nodejs.org/dist/v" + NODE_VER + "/" + n.file, path.join(DL, n.file));
    if (sha256(archive) !== n.sha) { fs.unlinkSync(archive); throw new Error("Checksum mismatch: " + n.file + " (deleted; run again)"); }
    const folder = path.join(WORK, "node-" + target);
    const inner = n.file.replace(/\.(tar\.xz|tar\.gz|zip)$/, "");
    const exe = path.join(folder, target.startsWith("win") ? "node.exe" : "node");
    if (fs.existsSync(exe)) return exe;
    fs.mkdirSync(folder, { recursive: true });
    if (n.file.endsWith(".zip")) {
        const z = zip.open(archive);
        try { fs.writeFileSync(exe, z.read(inner + "/node.exe")); } finally { z.close(); }
    } else {
        sh("tar", [n.file.endsWith(".xz") ? "-xJf" : "-xzf", archive, "-C", folder, "--strip-components=2", inner + "/bin/node"]);
    }
    fs.chmodSync(exe, 0o755);
    return exe;
}

// Bundled patcher script -> a program for the system `nodeExe` belongs to.
function seaBuild(buildNode, script, nodeExe, out) {
    const cfg = path.join(WORK, path.basename(out) + ".sea.json");
    // Code cache and snapshots are tied to the building machine, so leave them off for other systems.
    fs.writeFileSync(cfg, JSON.stringify({ main: script, output: out, executable: nodeExe,
        disableExperimentalSEAWarning: true, useCodeCache: false, useSnapshot: false }, null, 1));
    sh(buildNode, ["--build-sea", cfg]);
    fs.chmodSync(out, 0o755);
    return out;
}

// The NestPatcher icon as PNG bytes (the largest picture in the Windows .ico).
function iconPng() {
    const ico = fs.readFileSync(path.join(REPO, "src", "launcher", "nestpatcher.ico"));
    let best = null;
    for (let i = 0; i < ico.readUInt16LE(4); i++) {
        const at = 6 + 16 * i;
        const size = ico.readUInt32LE(at + 8), offset = ico.readUInt32LE(at + 12);
        const data = ico.subarray(offset, offset + size);
        const w = ico[at] || 256;
        if (data.subarray(1, 4).toString("latin1") === "PNG" && (!best || w > best.w)) best = { w, data };
    }
    if (!best) throw new Error("no PNG picture in nestpatcher.ico");
    return Buffer.from(best.data);
}

// Several thin Mach-O programs -> one universal (fat) program, like `lipo -create`.
function lipo(inputs, out) {
    const ALIGN = 14;              // 2^14 = 16 KiB pages (Apple Silicon)
    const slices = inputs.map((p) => {
        const data = fs.readFileSync(p);
        if (data.readUInt32LE(0) !== 0xfeedfacf) throw new Error(p + " is not a 64-bit Mach-O program");
        return { data, cpu: data.readInt32LE(4), sub: data.readInt32LE(8) };
    });
    const head = Buffer.alloc(8 + 20 * slices.length);
    head.writeUInt32BE(0xcafebabe, 0);
    head.writeUInt32BE(slices.length, 4);
    let offset = head.length;
    const parts = [head];
    slices.forEach((s, i) => {
        const aligned = Math.ceil(offset / (1 << ALIGN)) * (1 << ALIGN);
        parts.push(Buffer.alloc(aligned - offset));
        const at = 8 + 20 * i;
        head.writeInt32BE(s.cpu, at); head.writeInt32BE(s.sub, at + 4);
        head.writeUInt32BE(aligned, at + 8); head.writeUInt32BE(s.data.length, at + 12); head.writeUInt32BE(ALIGN, at + 16);
        parts.push(s.data);
        offset = aligned + s.data.length;
    });
    fs.writeFileSync(out, Buffer.concat(parts));
    fs.chmodSync(out, 0o755);
}

function bundle(kind) {
    const out = path.join(WORK, "scripts");
    fs.mkdirSync(out, { recursive: true });
    return builder.build(kind, out);
}

async function buildWindows(buildNode) {
    // NestPatcher's icon and version info go into node.exe first; --build-sea then adds the
    // patcher to that file's resources.
    const branded = path.join(WORK, "node-nestpatcher.exe");
    fs.writeFileSync(branded, PE.setIconAndVersion(fs.readFileSync(await nodeBinary("win-x64")),
        fs.readFileSync(path.join(REPO, "src", "launcher", "nestpatcher.ico")), {
            version: VERSION,
            strings: {
                CompanyName: "Techy-Nest", FileDescription: "NestPatcher", ProductName: "NestPatcher",
                FileVersion: VERSION, ProductVersion: VERSION, InternalName: "NestPatcher",
                OriginalFilename: NAME + ".exe", Comments: "Mods for Trials in Tainted Space. Based on KittyPatcher by LibraKitty. Runs on Node.js " + NODE_VER + ".",
            },
        }));
    const exe = seaBuild(buildNode, bundle("windows"), branded, path.join(DIST, NAME + ".exe"));
    say("built " + exe);
}

async function buildLinux(buildNode) {
    const appDir = path.join(WORK, "AppDir");
    fs.rmSync(appDir, { recursive: true, force: true });
    fs.mkdirSync(appDir, { recursive: true });
    // The program itself is AppRun; the AppImage runtime sets APPIMAGE, which the patcher uses to
    // keep nestmods/ and its settings next to the .AppImage file.
    seaBuild(buildNode, bundle("linux"), buildNode, path.join(appDir, "AppRun"));
    const svg = fs.readFileSync(path.join(REPO, "src", "launcher", "nestpatcher-icon.svg"));
    fs.writeFileSync(path.join(appDir, "nestpatcher.svg"), svg);
    fs.writeFileSync(path.join(appDir, ".DirIcon"), svg);
    fs.writeFileSync(path.join(appDir, "nestpatcher.desktop"), [
        "[Desktop Entry]", "Type=Application", "Name=NestPatcher",
        "Comment=Patch Trials in Tainted Space with mods (not KittyPatcher)", "Exec=AppRun", "Icon=nestpatcher",
        "Terminal=false", "Categories=Game;", ""].join("\n"));
    const squash = path.join(WORK, "app.squashfs");
    X.packSquashfs(appDir, squash, { executables: ["AppRun"] });
    const runtime = await fetchTo(RUNTIME_URL, path.join(DL, "runtime-x86_64"));
    const target = path.join(DIST, NAME + "-x86_64.AppImage");
    X.writeAppimage(runtime, squash, target);
    say("built " + target);
}

async function buildMac(buildNode) {
    const script = bundle("mac");
    const thin = [];
    for (const arch of ["x64", "arm64"])
        thin.push(seaBuild(buildNode, script, await nodeBinary("darwin-" + arch), path.join(WORK, "NestPatcher-" + arch)));
    const stage = path.join(WORK, "mac");
    fs.rmSync(stage, { recursive: true, force: true });
    const app = path.join(stage, "NestPatcher.app");
    const contents = path.join(app, "Contents");
    fs.mkdirSync(path.join(contents, "MacOS"), { recursive: true });
    fs.mkdirSync(path.join(contents, "Resources"), { recursive: true });
    lipo(thin, path.join(contents, "MacOS", "NestPatcher"));
    fs.writeFileSync(path.join(contents, "Resources", "NestPatcher.icns"), X.icnsFromPng(iconPng()));
    fs.writeFileSync(path.join(contents, "Info.plist"), plist.dumps({
        CFBundleDevelopmentRegion: "en", CFBundleDisplayName: "NestPatcher", CFBundleExecutable: "NestPatcher",
        CFBundleIconFile: "NestPatcher", CFBundleIdentifier: BUNDLE_ID, CFBundleInfoDictionaryVersion: "6.0",
        CFBundleName: "NestPatcher", CFBundlePackageType: "APPL", CFBundleShortVersionString: VERSION,
        CFBundleVersion: VERSION, LSMinimumSystemVersion: MAC_MIN, NSHighResolutionCapable: true,
    }));
    fs.writeFileSync(path.join(contents, "PkgInfo"), "APPL????");
    // Injecting the patcher broke Node's own signature: sign the whole app again (ad hoc).
    const count = X.adhocSignApp(app, WORK);
    const target = path.join(DIST, NAME + "_macOS.zip");
    const w = new zip.ZipWriter(target);
    const walk = (dir, rel) => {
        for (const name of fs.readdirSync(dir).sort()) {
            const p = path.join(dir, name), r = rel + name;
            const st = fs.lstatSync(p);
            if (st.isDirectory()) { w.add(r + "/", Buffer.alloc(0), { mode: 0o40755 }); walk(p, r + "/"); }
            else w.add(r, fs.readFileSync(p), { mode: st.mode & 0o111 ? 0o100755 : 0o100644 });
        }
    };
    walk(stage, "");
    w.close();
    say("built " + target + " (signed " + count + " program(s))");
}

function buildAndroid() {
    const out = builder.build("android", DIST);
    say("built " + out);
}

async function main(argv) {
    const kinds = argv.length ? argv : ["windows", "linux", "mac", "android"];
    for (const k of kinds) if (!["windows", "linux", "mac", "android"].includes(k)) { console.error("unknown: " + k); return 2; }
    for (const d of [WORK, DL, DIST]) fs.mkdirSync(d, { recursive: true });
    const buildNode = kinds.some((k) => k !== "android") ? await nodeBinary("linux-x64") : null;
    if (kinds.includes("windows")) await buildWindows(buildNode);
    if (kinds.includes("linux")) await buildLinux(buildNode);
    if (kinds.includes("mac")) await buildMac(buildNode);
    if (kinds.includes("android")) buildAndroid();
    return 0;
}

module.exports = { lipo, iconPng };
if (require.main === module) main(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.stack || e); process.exitCode = 1; });
