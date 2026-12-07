// Checks the Android app's desktop builds (Game Mac App and Game AppImage tabs; android/app/src/main/java/.../desktop, run on a PC
// through android/desktop-test) against the PC tools, with no internet:
//   node tests/test_android_desktop.js patchers/NestPatcher_Linux_v2.4.js
// * Windows build: the Windows zip with the mod loader and the mods added, nothing else changed.
// * Mac app: the same zip as the Linux patcher's --export-mac (made from the game with the mod
//   loader installed), apart from the credit line in HOW-TO-OPEN.txt; same signatures.
// * AppImage: the same files and modes as --export-appimage (needs squashfs-tools; skipped without).
// Needs Java 17 or newer and Gradle (the app's own build tools).
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const crypto = require("crypto");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");
const E = require("./test_export.js");
const zip = require("../src/zip.js");

const REPO = path.join(__dirname, "..");
const TEST_PROJECT = path.join(REPO, "android", "desktop-test");
const which = (name) => cp.spawnSync("sh", ["-c", "command -v " + name], { encoding: "utf8" }).status === 0;
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

// A folder as a zip, under top/ (like the official download), folders first in each folder.
function zipFolder(folder, top, out) {
    const w = new zip.ZipWriter(out);
    const dt = [2026, 1, 1, 0, 0, 0];
    w.add(top + "/", Buffer.alloc(0), { dateTime: dt });
    const walk = (dir, rel) => {
        for (const name of fs.readdirSync(dir).sort()) {
            const p = path.join(dir, name), r = rel + name;
            if (fs.statSync(p).isDirectory()) { w.add(top + "/" + r + "/", Buffer.alloc(0), { dateTime: dt }); walk(p, r + "/"); }
            else w.add(top + "/" + r, fs.readFileSync(p), { dateTime: dt });
        }
    };
    walk(folder, "");
    w.close();
}

// Every file of an unpacked squashfs: path -> mode and content (or link target).
function tree(dir) {
    const out = new Map();
    const walk = (d, rel) => {
        for (const name of fs.readdirSync(d).sort()) {
            const p = path.join(d, name), r = rel + name, st = fs.lstatSync(p);
            if (st.isSymbolicLink()) out.set(r, "link " + fs.readlinkSync(p));
            else if (st.isDirectory()) { out.set(r + "/", "dir " + (st.mode & 0o7777).toString(8)); walk(p, r + "/"); }
            else out.set(r, (st.mode & 0o7777).toString(8) + " " + crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex"));
        }
    };
    walk(dir, "");
    return out;
}

function main(argv) {
    const patcher = path.resolve(argv[0]);
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-appdesktop-");
    try {
        // --- the Kotlin builder ---
        const gradle = cp.spawnSync("gradle", ["-q", "--no-daemon", "-p", TEST_PROJECT, "installDist"],
            { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
        const builder = path.join(TEST_PROJECT, "build", "install", "desktop-test", "bin", "desktop-test");
        check("the app's desktop builder compiles", gradle.status === 0 && fs.existsSync(builder), (gradle.stdout || "") + (gradle.stderr || ""));
        if (!fs.existsSync(builder)) return finish();

        // --- a fake Windows TiTS download (as in test_export_loader.js) ---
        const app = smoke.build(root, "nestmods");
        fs.writeFileSync(path.join(app, "package.json"), "{\"name\": \"tits\", \"main\": \"electron-main.js\"}\n");
        fs.writeFileSync(path.join(app, "electron-main.js"), "require(\"electron\");\n");
        const game = path.join(root, "game");
        const exe = fs.openSync(path.join(game, "TiTS.exe"), "w");
        fs.writeSync(exe, Buffer.from("...Chrome/98.0 Electron/17.4.7 Safari..."), 0, 40, 21 * 1024 * 1024);
        fs.closeSync(exe);
        for (const f of ["snapshot_blob.bin", "v8_context_snapshot.bin", "icudtl.dat", "resources.pak"])
            fs.writeFileSync(path.join(game, f), f);
        const mods = path.join(root, "tool", "nestmods");
        const gameZip = path.join(root, "TiTS-0.9.999-win.zip");
        zipFolder(game, "TiTS-0.9.999-win", gameZip);

        // Electron and the AppImage runtime as the app keeps them after downloading them once.
        const downloads = path.join(root, "downloads");
        fs.mkdirSync(downloads);
        const macZip = path.join(downloads, "electron-v17.4.7-darwin-x64.zip");
        const linuxZip = path.join(downloads, "electron-v17.4.7-linux-x64.zip");
        E.fakeMacZip(macZip);
        E.fakeLinuxZip(linuxZip);
        fs.writeFileSync(path.join(downloads, "SHASUMS256-v17.4.7.txt"),
            sha256(macZip) + " *electron-v17.4.7-darwin-x64.zip\n" + sha256(linuxZip) + " *electron-v17.4.7-linux-x64.zip\n");
        const runtime = path.join(downloads, "runtime-x86_64");
        const rt = Buffer.alloc(8192);
        Buffer.from([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0, 0x41, 0x49, 2]).copy(rt);
        fs.writeFileSync(runtime, rt);

        const out = path.join(root, "kt");
        fs.mkdirSync(out);
        const kt = (kind, file, from) => {
            const r = cp.spawnSync(builder, [kind, "x64", from || gameZip, mods, path.join(REPO, "loader"), downloads, path.join(out, file)],
                { encoding: "utf8", maxBuffer: 64 << 20 });
            const text = (r.stdout || "") + (r.stderr || "");
            console.log(text.slice(-1500));
            return { code: r.status, out: text, file: path.join(out, file) };
        };

        // --- Windows build ---
        let r = kt("windows", "win.zip");
        check("Windows build", r.code === 0 && fs.existsSync(r.file), r.out);
        if (r.code === 0) {
            const src = zip.open(gameZip), z = zip.open(r.file);
            const base = "TiTS-0.9.999-win/resources/app/";
            const kept = src.entries.filter((e) => e.name !== base + "package.json")
                .every((e) => z.byName.has(e.name) && z.read(z.byName.get(e.name)).equals(src.read(e)));
            check("Windows build keeps the game's files", kept);
            check("Windows build starts the mod loader",
                JSON.parse(z.read(base + "package.json").toString()).main === "tn-loader/loader.js");
            const config = JSON.parse(z.read(base + "tn-loader/config.json").toString());
            check("Windows build's loader finds the game and the mods",
                config.originalMain === "electron-main.js" && config.mods === "../../nestmods", JSON.stringify(config));
            for (const f of ["loader.js", "engine.js", "ui.js", "build-worker.js"])
                check("Windows build has tn-loader/" + f,
                    z.byName.has(base + "tn-loader/" + f) && z.read(base + "tn-loader/" + f).equals(fs.readFileSync(path.join(REPO, "loader", f))));
            const modNames = fs.readdirSync(mods).filter((n) => /\.(mod|js)$/i.test(n) || n === "enabled.txt");
            check("Windows build carries the mods", modNames.length > 0 &&
                modNames.every((n) => z.byName.has("TiTS-0.9.999-win/nestmods/" + n)));
            check("Windows build has the player's note", z.byName.has("TiTS-0.9.999-win/HOW-TO-PLAY-WITH-MODS.txt"));
        }

        // The app's picked folder: the same game unzipped (before the Linux patcher below adds its loader).
        const plainFolder = path.join(root, "picked", "TiTS-0.9.999-win");
        fs.cpSync(game, plainFolder, { recursive: true });
        // And a Windows build someone already made (the app's own, unzipped), mod loader and all.
        const builtFolder = path.join(root, "built");
        if (fs.existsSync(path.join(out, "win.zip"))) {
            const z = zip.open(path.join(out, "win.zip"));
            for (const e of z.entries) {
                const p = path.join(builtFolder, e.name);
                if (e.name.endsWith("/")) fs.mkdirSync(p, { recursive: true });
                else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, z.read(e)); }
            }
        }

        // --- stops with a clear message ---
        // A game NestPatcher already patched (mods built into its own files): every desktop build refuses it.
        const premodded = path.join(root, "premodded");
        fs.cpSync(game, premodded, { recursive: true });
        const pmApp = path.join(premodded, "resources", "app");
        fs.mkdirSync(path.join(pmApp, "mods", "nest"), { recursive: true });
        fs.writeFileSync(path.join(pmApp, "mods", "nest", "nest-inline.js"), "/* NestPatcher runtime */\n");
        fs.writeFileSync(path.join(pmApp, "index.html"),
            fs.readFileSync(path.join(pmApp, "index.html"), "utf8").replace("</body>", '<script src="mods/nest/nest-inline.js"></script></body>'));
        const pmZip = path.join(root, "TiTS-premodded-win.zip");
        zipFolder(premodded, "TiTS-premodded-win", pmZip);
        for (const kind of ["windows", "mac", "appimage"]) {
            const pm = cp.spawnSync(builder, [kind, "x64", pmZip, mods, path.join(REPO, "loader"), downloads, path.join(out, "pm-" + kind)],
                { encoding: "utf8" });
            check(kind + " build refuses a game that already has mods built in",
                pm.status === 3 && /STOP: .*already has mods built into its files/.test(pm.stdout) && !fs.existsSync(path.join(out, "pm-" + kind)),
                pm.stdout + pm.stderr);
        }

        const badZip = path.join(root, "TiTS-mac.zip");
        zipFolder(path.join(app), "TiTS.app/Contents/Resources/app", badZip);
        const bad = cp.spawnSync(builder, ["windows", "x64", badZip, mods, path.join(REPO, "loader"), downloads, path.join(out, "bad.zip")],
            { encoding: "utf8" });
        check("a zip without TiTS.exe stops with a message", bad.status === 3 && /STOP: .*TiTS/.test(bad.stdout), bad.stdout + bad.stderr);

        // --- the Linux patcher's exports, from the same game with the mod loader installed ---
        const tool = path.join(root, "tool");
        const local = T.install(patcher, tool);
        const js = path.join(root, "js");
        const env = { NESTPATCHER_BUILTIN_SQUASHFS: "1" };
        const run = (extra) => {
            const res = T.run(local, ["--game", game, "--mods", mods].concat(extra), { cwd: tool, env, timeout: 600000 });
            console.log(res.out.slice(-1500));
            return res;
        };
        r = run(["--install-loader"]);
        check("Linux patcher installs the mod list (for the reference)", r.code === 0);

        // --- Mac app ---
        r = kt("mac", "TiTS_mac.zip");
        check("Mac build", r.code === 0 && fs.existsSync(r.file), r.out);
        const jsMac = run(["--export-mac", "--electron-zip", macZip, "--arch", "x64", "--out", js]);
        const jsMacFile = path.join(js, "TiTS_v0.9.999_NestPatched_macOS-x64.zip");
        check("Linux patcher's Mac export (reference)", jsMac.code === 0 && fs.existsSync(jsMacFile));
        if (r.code === 0 && fs.existsSync(jsMacFile)) {
            const a = zip.open(r.file), b = zip.open(jsMacFile);
            const na = a.entries.map((e) => e.name), nb = b.entries.map((e) => e.name);
            check("Mac build has the same files in the same order as the PC export", JSON.stringify(na) === JSON.stringify(nb),
                "only in the app's: " + na.filter((n) => !b.byName.has(n)).slice(0, 10) + "\nonly in the PC's: " + nb.filter((n) => !a.byName.has(n)).slice(0, 10));
            const differ = a.entries.filter((e) => {
                const f = b.byName.get(e.name);
                return f && !e.name.endsWith("HOW-TO-OPEN.txt") && (e.mode !== f.mode || !a.read(e).equals(b.read(f)));
            }).map((e) => e.name);
            check("Mac build's files, modes and signatures match the PC export (but the credit line)", differ.length === 0, differ.slice(0, 15).join("\n"));
            const note = a.entries.find((e) => e.name.endsWith("HOW-TO-OPEN.txt"));
            check("Mac build tells players to press Open Anyway", note && a.read(note).toString().includes("Open Anyway"));
        }

        // --- the Mac app from a picked folder: the same as from the zip ---
        const sameZip = (fa, fb) => {
            const a = zip.open(fa), b = zip.open(fb);
            const na = a.entries.map((e) => e.name), nb = b.entries.map((e) => e.name);
            if (JSON.stringify(na) !== JSON.stringify(nb))
                return "only in the first: " + na.filter((n) => !b.byName.has(n)).slice(0, 10) + "\nonly in the second: " + nb.filter((n) => !a.byName.has(n)).slice(0, 10);
            return a.entries.filter((e) => { const f = b.byName.get(e.name); return e.mode !== f.mode || !a.read(e).equals(b.read(f)); })
                .map((e) => e.name).slice(0, 15).join("\n");
        };
        if (fs.existsSync(path.join(out, "TiTS_mac.zip"))) {
            for (const [what, from] of [["the unzipped game folder", path.dirname(plainFolder)], ["a Windows build with the mod loader", builtFolder]]) {
                r = kt("mac", "mac-from-folder.zip", from);
                check("Mac build from " + what, r.code === 0 && fs.existsSync(r.file), r.out);
                if (r.code === 0) {
                    const d = sameZip(r.file, path.join(out, "TiTS_mac.zip"));
                    check("Mac build from " + what + " matches the one from the zip", d === "", d);
                }
            }
        }
        const empty = path.join(root, "empty");
        fs.mkdirSync(path.join(empty, "Pictures"), { recursive: true });
        const none = cp.spawnSync(builder, ["mac", "x64", empty, mods, path.join(REPO, "loader"), downloads, path.join(out, "none.zip")], { encoding: "utf8" });
        check("a folder without TiTS stops with a message", none.status === 3 && /STOP: .*TiTS/.test(none.stdout), none.stdout + none.stderr);

        // --- AppImage ---
        r = kt("appimage", "TiTS.AppImage");
        check("AppImage build", r.code === 0 && fs.existsSync(r.file), r.out);
        if (process.platform === "win32" || !which("unsquashfs")) console.log("SKIP AppImage comparison (needs squashfs-tools)");
        else {
            const jsApp = run(["--export-appimage", "--electron-zip", linuxZip, "--appimage-runtime", runtime, "--arch", "x64", "--out", js]);
            const jsAppFile = fs.readdirSync(js).filter((n) => n.endsWith(".AppImage")).map((n) => path.join(js, n))[0];
            check("Linux patcher's AppImage export (reference)", jsApp.code === 0 && !!jsAppFile);
            if (r.code === 0 && jsAppFile) {
                check("AppImage starts with the runtime", fs.readFileSync(r.file).subarray(0, 8192).equals(rt));
                const ua = path.join(root, "ua"), ub = path.join(root, "ub");
                cp.spawnSync("unsquashfs", ["-q", "-n", "-o", "8192", "-d", ua, r.file]);
                cp.spawnSync("unsquashfs", ["-q", "-n", "-o", "8192", "-d", ub, jsAppFile]);
                const ta = tree(ua), tb = tree(ub);
                const differ = [...new Set([...ta.keys(), ...tb.keys()])].filter((k) => ta.get(k) !== tb.get(k));
                check("AppImage unpacks to the same files and modes as the PC export", ta.size > 5 && differ.length === 0,
                    differ.slice(0, 15).map((k) => k + ": " + ta.get(k) + " / " + tb.get(k)).join("\n"));
            }
        }
    } finally {
        T.removeDir(root);
    }
    return finish();
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
