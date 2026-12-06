// Checks --export-mac and --export-appimage on a tiny fake game, with no internet. Port of
// test_export.py.
//   node tests/test_export.js patchers/NestPatcher_Linux_v2.1.js
// Fake Electron zips are built here with the same layout as the real ones (Electron.app with
// framework symlinks and helper apps for macOS; a top-level "electron" program for Linux). The
// AppImage part needs mksquashfs and unsquashfs (squashfs-tools); it is skipped when they are
// missing, or on Windows. Checks of internals (which Electron the game uses, the ARM default)
// load src/ from this repo in a separate Node.js, with the patcher's folder as its home.
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");
const zip = require("../src/zip.js");
const plist = require("../src/plist.js");

const SRC = path.join(__dirname, "..", "src");
const GAME_MAIN = "require(\"electron\");\n";
const HELPERS = ["Electron Helper", "Electron Helper (GPU)", "Electron Helper (Renderer)", "Electron Helper (Plugin)"];
const FAKE_LINUX_ELECTRON = `#!/bin/sh
# Stands in for Electron: proves AppRun starts it next to resources/app.
HERE="$(dirname "$(readlink -f "$0")")"
[ -f "$HERE/resources/app/mods/nest/nest-inline.js" ] && echo "FAKE-ELECTRON-OK $*"
`;
const OLD_DATE = [1980, 1, 1, 0, 0, 0];

function fakeZip(file, entries) {
    const w = new zip.ZipWriter(file);
    for (const [name, mode, data] of entries) w.add(name, Buffer.from(data), { mode, dateTime: OLD_DATE });
    w.close();
}

function fakeMacZip(file) {
    const fw = "Electron.app/Contents/Frameworks/Electron Framework.framework/";
    const entries = [
        ["LICENSE", 0o100644, "MIT"],
        ["version", 0o100644, "28.3.3"],
        ["Electron.app/", 0o40755, ""],
        ["Electron.app/Contents/Info.plist", 0o100644, plist.dumps({
            CFBundleName: "Electron", CFBundleDisplayName: "Electron", CFBundleExecutable: "Electron",
            CFBundleIdentifier: "com.github.Electron", CFBundleIconFile: "electron.icns",
            ElectronAsarIntegrity: { "Resources/default_app.asar": { algorithm: "SHA256", hash: "x" } } })],
        ["Electron.app/Contents/MacOS/Electron", 0o100755, Buffer.from("\xcf\xfa\xed\xfe fake", "latin1")],
        ["Electron.app/Contents/Resources/electron.icns", 0o100644, "icns"],
        ["Electron.app/Contents/Resources/default_app.asar", 0o100644, "asar"],
        [fw + "Versions/A/Electron Framework", 0o100755, "lib"],
        [fw + "Versions/A/Resources/Info.plist", 0o100644, plist.dumps({ CFBundleVersion: "28.3.3" })],
        [fw + "Versions/Current", 0o120755, "A"],
        [fw + "Electron Framework", 0o120755, "Versions/Current/Electron Framework"],
    ];
    for (const helper of HELPERS) {
        const base = "Electron.app/Contents/Frameworks/" + helper + ".app/Contents/";
        entries.push([base + "Info.plist", 0o100644, plist.dumps({ CFBundleName: helper, CFBundleIdentifier: "com.github.Electron.helper" })]);
        entries.push([base + "MacOS/" + helper, 0o100755, "helper"]);
    }
    fakeZip(file, entries);
}

function fakeLinuxZip(file) {
    fakeZip(file, [
        ["electron", 0o100755, FAKE_LINUX_ELECTRON],
        ["chrome-sandbox", 0o104755, "sandbox"],
        ["resources/default_app.asar", 0o100644, "asar"],
        ["locales/en-US.pak", 0o100644, "pak"],
        ["version", 0o100644, "28.3.3"],
    ]);
}

// Run a script that loads src/ from this repo, with `home` as the patcher's folder.
function probe(script, args, home) {
    const r = cp.spawnSync(process.execPath, ["-e", script, "--", SRC].concat(args), {
        cwd: home, encoding: "utf8", maxBuffer: 64 << 20,
        env: Object.assign({}, process.env, { NESTPATCHER_HOME: home }),
    });
    const out = String(r.stdout || "") + String(r.stderr || "");
    console.log(out.slice(-1500));
    return out;
}

// Every file, folder and link under top: rel -> [mode bits, contents or "dir" or "->target"].
function tree(top) {
    const found = {};
    const visit = (dir) => {
        for (const name of fs.readdirSync(dir)) {
            const full = path.join(dir, name);
            const st = fs.lstatSync(full);
            const rel = path.relative(top, full);
            if (st.isSymbolicLink()) found[rel] = [st.mode & 0o7777, "->" + fs.readlinkSync(full)];
            else if (st.isDirectory()) { found[rel] = [st.mode & 0o7777, "dir"]; visit(full); }
            else found[rel] = [st.mode & 0o7777, fs.readFileSync(full).toString("base64")];
        }
    };
    visit(top);
    return found;
}

const which = (name) => cp.spawnSync("sh", ["-c", "command -v " + name], { encoding: "utf8" }).status === 0;
const isLinkEntry = (e) => (e.mode & 0o170000) === 0o120000;

async function main(argv) {
    const patcher = path.resolve(argv[0]);
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-export-");
    try {
        const app = smoke.build(root, "nestmods");
        fs.writeFileSync(path.join(app, "package.json"), "{\"name\": \"tits\", \"main\": \"electron-main.js\"}\n");
        fs.writeFileSync(path.join(app, "electron-main.js"), GAME_MAIN);
        const game = path.join(root, "game");
        // A Windows-style game folder whose .exe names its Electron version (21 MB, mostly a hole).
        const exe = fs.openSync(path.join(game, "TiTS.exe"), "w");
        fs.writeSync(exe, Buffer.from("...Chrome/120.0 Electron/27.1.2 Safari..."), 0, 41, 21 * 1024 * 1024);
        fs.closeSync(exe);
        const tool = path.join(root, "tool");
        const local = T.install(patcher, tool);
        const macZip = path.join(root, "electron-mac.zip");
        const linuxZip = path.join(root, "electron-linux.zip");
        fakeMacZip(macZip);
        fakeLinuxZip(linuxZip);

        const run = (extra, where = game, env = {}) => {
            const r = T.run(local, ["--game", where].concat(extra), { cwd: tool, env });
            console.log(r.out.slice(-2500));
            return r;
        };

        check("patch before export", run([]).code === 0);

        // --- which Electron the game uses (read from TiTS.exe) ---
        let out = probe(`const [src, game] = process.argv.slice(1);
            const P = require(src + "/patcher.js"), X = require(src + "/export.js");
            P.configure(game, null, false, false);
            console.log("VER " + JSON.stringify(X.electronVersion()));`, [game], tool);
        check("Electron version read from TiTS.exe", out.includes("VER [\"27.1.2\",\"TiTS.exe\"]"));

        // --- macOS ---
        let r = run(["--export-mac", "--electron-zip", macZip, "--arch", "arm64"]);
        check("export output tells Mac players to press Open Anyway", r.out.includes("Open Anyway"));
        let target = path.join(tool, "nestmods", "NestExports", "TiTS_v0.9.999_NestPatched_macOS-arm64.zip");
        check("mac export exits 0", r.code === 0 && fs.existsSync(target));
        if (fs.existsSync(target)) {
            const z = zip.open(target);
            try {
                const names = new Set(z.entries.map((e) => e.name));
                const top = "TiTS_v0.9.999_NestPatched_macOS-arm64/TiTS.app/Contents/";
                check("app executable renamed", names.has(top + "MacOS/TiTS"));
                check("helpers renamed", HELPERS.every((h) => names.has(top + "Frameworks/" + h.replace("Electron", "TiTS") +
                    ".app/Contents/MacOS/" + h.replace("Electron", "TiTS"))));
                check("default_app.asar left out", !names.has(top + "Resources/default_app.asar"));
                check("patched game inside", z.read(top + "Resources/app/main.1a2b3c4d.js").toString().includes("return \"nest\""));
                check("mod runtime inside", names.has(top + "Resources/app/mods/nest/nest-inline.js"));
                check("game's own start script kept", z.read(top + "Resources/app/electron-main.js").toString() === GAME_MAIN);
                check("Windows TiTS.exe not copied", ![...names].some((n) => n.endsWith("TiTS.exe")));
                const info = plist.loads(z.read(top + "Info.plist"));
                check("Info.plist renamed", info.CFBundleName === "TiTS" && info.CFBundleExecutable === "TiTS" &&
                    info.CFBundleVersion === "0.9.999" && !("ElectronAsarIntegrity" in info));
                const helper = plist.loads(z.read(top + "Frameworks/TiTS Helper (GPU).app/Contents/Info.plist"));
                check("helper Info.plist renamed", helper.CFBundleName === "TiTS Helper (GPU)");
                const link = z.byName.get(top + "Frameworks/Electron Framework.framework/Versions/Current");
                check("framework symlinks kept", !!link && isLinkEntry(link) && z.read(link).toString() === "A");
                const exeEntry = z.byName.get(top + "MacOS/TiTS");
                check("app executable stays executable", !!exeEntry && (exeEntry.mode & 0o111) !== 0);
                check("how-to-open note included", names.has("TiTS_v0.9.999_NestPatched_macOS-arm64/HOW-TO-OPEN.txt"));
                check("how-to-open note says Open Anyway", names.has("TiTS_v0.9.999_NestPatched_macOS-arm64/HOW-TO-OPEN.txt") &&
                    z.read("TiTS_v0.9.999_NestPatched_macOS-arm64/HOW-TO-OPEN.txt").toString().includes("Open Anyway"));
            } finally { z.close(); }
        }

        // A Mac game exported to a zip keeps its own Electron.
        const macGame = path.join(root, "mac", "TiTS.app");
        const res = path.join(macGame, "Contents", "Resources");
        fs.cpSync(app, path.join(res, "app"), { recursive: true });
        fs.mkdirSync(path.join(macGame, "Contents", "MacOS"), { recursive: true });
        fs.writeFileSync(path.join(macGame, "Contents", "MacOS", "TiTS"), "bin");
        if (process.platform !== "win32") fs.symlinkSync("A", path.join(macGame, "Contents", "Current"));
        r = run(["--export-mac"], macGame);
        target = path.join(tool, "nestmods", "NestExports", "TiTS_v0.9.999_NestPatched_macOS.zip");
        check("Mac game exports with its own Electron", r.code === 0 && fs.existsSync(target) && r.out.includes("already a Mac game"));
        if (fs.existsSync(target) && process.platform !== "win32") {
            const z = zip.open(target);
            const link = z.byName.get("TiTS_v0.9.999_NestPatched_macOS/TiTS.app/Contents/Current");
            check("own-app symlink kept", !!link && isLinkEntry(link));
            z.close();
        }

        // A bare www folder (from the APK) gets NestPatcher's small start script.
        const www = path.join(root, "www");
        fs.cpSync(app, www, { recursive: true, filter: (src) => !["package.json", "electron-main.js"].includes(path.basename(src)) });
        r = run(["--export-mac", "--electron-zip", macZip, "--arch", "x64", "--out", path.join(root, "webout")], www);
        target = path.join(root, "webout", "TiTS_v0.9.999_NestPatched_macOS-x64.zip");
        check("www folder exports", r.code === 0 && fs.existsSync(target));
        if (fs.existsSync(target)) {
            const z = zip.open(target);
            const base = "TiTS_v0.9.999_NestPatched_macOS-x64/TiTS.app/Contents/Resources/app/";
            check("start script added for www", z.byName.has(base + "nest-electron-main.js") &&
                z.read(base + "package.json").toString().includes("\"main\": \"nest-electron-main.js\""));
            z.close();
        }

        // --- Linux AppImage ---
        if (process.platform === "win32" || !which("mksquashfs") || !which("unsquashfs")) {
            console.log("SKIP AppImage checks (needs Linux with squashfs-tools)");
        } else {
            const runtime = path.join(root, "runtime");
            const runtimeBytes = Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46]), Buffer.alloc(8188)]);
            fs.writeFileSync(runtime, runtimeBytes);
            r = run(["--export-appimage", "--electron-zip", linuxZip, "--appimage-runtime", runtime, "--arch", "x64"]);
            target = path.join(tool, "nestmods", "NestExports", "TiTS_v0.9.999_NestPatched-x86_64.AppImage");
            check("AppImage export exits 0", r.code === 0 && fs.existsSync(target));
            if (fs.existsSync(target)) {
                let executable = true;
                try { fs.accessSync(target, fs.constants.X_OK); } catch (e) { executable = false; }
                check("AppImage is executable", executable);
                const data = fs.readFileSync(target).subarray(0, 8192 + 4);
                check("runtime then squashfs", data.subarray(0, 8192).equals(runtimeBytes) && data.toString("latin1", 8192) === "hsqs");
                const unpacked = path.join(root, "unpacked");
                cp.spawnSync("unsquashfs", ["-q", "-n", "-o", "8192", "-d", unpacked, target]);
                check("AppRun, .desktop and icon at the top", ["AppRun", "tits.desktop", ".DirIcon"]
                    .every((n) => fs.existsSync(path.join(unpacked, n))));
                check("default_app.asar left out", !fs.existsSync(path.join(unpacked, "resources", "default_app.asar")));
                const mainJs = path.join(unpacked, "resources", "app", "main.1a2b3c4d.js");
                check("patched game inside", fs.existsSync(mainJs) && T.read(mainJs).includes("return \"nest\""));
                let started = cp.spawnSync(path.join(unpacked, "AppRun"), ["--hello"], { encoding: "utf8",
                    env: Object.assign({}, process.env, { NEST_NO_SANDBOX: "1" }) });
                check("AppRun starts Electron with the game", String(started.stdout).includes("FAKE-ELECTRON-OK --no-sandbox --hello"));
                const modes = Object.values(tree(unpacked)).filter(([, body]) => body !== "dir" && !String(body).startsWith("->"))
                    .map(([mode]) => mode);
                check("every file readable by everyone", modes.every((m) => m & 0o004));

                // The built-in packer (used on phones, Windows and Macs without mksquashfs) must
                // make an image with the same files, modes and links.
                r = run(["--export-appimage", "--electron-zip", linuxZip, "--appimage-runtime", runtime, "--arch", "x64",
                    "--out", path.join(root, "builtin")], game, { NESTPATCHER_BUILTIN_SQUASHFS: "1" });
                const own = path.join(root, "builtin", "TiTS_v0.9.999_NestPatched-x86_64.AppImage");
                check("built-in packer exports", r.code === 0 && fs.existsSync(own) && r.out.includes("own packer"));
                if (fs.existsSync(own)) {
                    const again = path.join(root, "unpacked-builtin");
                    const listing = cp.spawnSync("unsquashfs", ["-o", "8192", "-d", again, own], { encoding: "utf8" });
                    check("unsquashfs reads the built-in image", listing.status === 0);
                    check("built-in image has the same files as mksquashfs",
                        JSON.stringify(sortedTree(again)) === JSON.stringify(sortedTree(unpacked)));
                    started = cp.spawnSync(path.join(again, "AppRun"), ["--hello"], { encoding: "utf8",
                        env: Object.assign({}, process.env, { NEST_NO_SANDBOX: "1" }) });
                    check("built-in image starts", String(started.stdout).includes("FAKE-ELECTRON-OK --no-sandbox --hello"));
                }
            }

            // Made on an ARM phone, tablet or Mac with no --arch, the AppImage is still x86_64,
            // which is what almost every Linux PC runs.
            out = probe(`const [src, game, out, electronZip, runtime] = process.argv.slice(1);
                require("os").machine = () => "aarch64";
                const P = require(src + "/patcher.js"), X = require(src + "/export.js");
                P.configure(game, null, false, false);
                console.log("HOST " + X.hostArch());
                X.exportAppimage({ out, electronZipPath: electronZip, runtime }).then((code) => console.log("RESULT " + code));`,
            [game, path.join(root, "armhost"), linuxZip, runtime], tool);
            const armOut = path.join(root, "armhost");
            check("ARM host still makes an x86_64 AppImage by default", out.includes("HOST arm64") && out.includes("RESULT 0") &&
                fs.existsSync(armOut) && JSON.stringify(fs.readdirSync(armOut)) === JSON.stringify(["TiTS_v0.9.999_NestPatched-x86_64.AppImage"]));

            // --arch both makes one AppImage for each kind of PC.
            r = run(["--export-appimage", "--electron-zip", linuxZip, "--appimage-runtime", runtime, "--arch", "both",
                "--out", path.join(root, "both")]);
            const both = path.join(root, "both");
            check("--arch both makes x86_64 and aarch64 AppImages", r.code === 0 && fs.existsSync(both) &&
                JSON.stringify(fs.readdirSync(both).sort()) === JSON.stringify(["TiTS_v0.9.999_NestPatched-aarch64.AppImage",
                    "TiTS_v0.9.999_NestPatched-x86_64.AppImage"]));

            // A Linux game folder keeps its own Electron.
            const linuxGame = path.join(root, "linuxgame");
            fs.mkdirSync(path.join(linuxGame, "resources"), { recursive: true });
            fs.cpSync(app, path.join(linuxGame, "resources", "app"), { recursive: true });
            // A fake ELF program (x86-64) stands in for the game's own Electron.
            fs.writeFileSync(path.join(linuxGame, "TiTS-bin"), Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46, 2, 1]),
                Buffer.alloc(12), Buffer.from([0x3e, 0]), Buffer.alloc(100)]));
            fs.writeFileSync(path.join(linuxGame, "libffmpeg.so"), Buffer.from([0x7f, 0x45, 0x4c, 0x46]));
            r = run(["--export-appimage", "--appimage-runtime", runtime, "--out", path.join(root, "linout")], linuxGame);
            check("Linux game exports with its own Electron", r.code === 0 && r.out.includes("already a Linux game") &&
                r.out.includes("(TiTS-bin)") && fs.existsSync(path.join(root, "linout", "TiTS_v0.9.999_NestPatched-x86_64.AppImage")));

            r = run(["--export-appimage", "--appimage-runtime", runtime, "--out", path.join(root, "x")], path.join(root, "nowhere"));
            check("export without a game stops", r.code !== 0);
        }

        // The Mac patcher takes the Windows game folder, patches it and makes TiTS.app.
        const macs = fs.readdirSync(path.dirname(patcher)).filter((n) => /^NestPatcher_(TiTS_)?Mac_v.*\.js$/.test(n)).sort();
        if (!macs.length) console.log("SKIP Mac patcher check (no NestPatcher_Mac_v*.js next to " + path.basename(patcher) + ")");
        else {
            const second = path.join(root, "second");
            fs.mkdirSync(second);
            smoke.build(second, "nestmods");
            const win = path.join(second, "game");
            fs.writeFileSync(path.join(win, "TiTS.exe"), "MZ");
            const macTool = path.join(root, "mactool");
            const macLocal = T.install(path.join(path.dirname(patcher), macs[macs.length - 1]), macTool);
            const mods = path.join(second, "tool", "nestmods");
            r = T.run(macLocal, ["--app", win, "--mods", mods, "--electron-zip", macZip, "--arch", "x64"], { cwd: macTool });
            console.log(r.out.slice(-2500));
            target = path.join(mods, "NestExports", "TiTS_v0.9.999_NestPatched_macOS-x64.zip");
            check("Mac patcher turns the Windows game into TiTS.app", r.code === 0 && fs.existsSync(target));
            if (fs.existsSync(target)) {
                const z = zip.open(target);
                const inside = z.read("TiTS_v0.9.999_NestPatched_macOS-x64/TiTS.app/Contents/Resources/app/main.1a2b3c4d.js");
                z.close();
                check("Mac patcher's app has the patched game", inside.toString().includes("return \"nest\""));
            }
        }
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
    return finish();
}

// tree() with its keys in one order, so two trees compare as JSON.
const sortedTree = (top) => Object.fromEntries(Object.entries(tree(top)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

module.exports = { fakeMacZip, fakeLinuxZip, HELPERS };

if (require.main === module) {
    main(process.argv.slice(2)).then((code) => { process.exitCode = code; },
        (err) => { console.error(err && err.stack || err); process.exitCode = 1; });
}
