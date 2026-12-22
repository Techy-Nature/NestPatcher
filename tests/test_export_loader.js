// Checks that a Mac app or AppImage made from a game with the in-game mod list (mod loader) carries
// the mods inside it, with no internet:
//   node tests/test_export_loader.js patchers/NestPatcher_Linux_v2.4.js
// The mods go to resources/nestmods and tn-loader/config.json points at "../nestmods", the same
// place in TiTS.app and in the AppImage. Clean backups go in only when the game itself is patched.
// Also runs the export as it runs in Termux (TERMUX_VERSION set), and checks the control panel's
// mod-list buttons and state. The AppImage part needs squashfs-tools (skipped without them).
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");
const E = require("./test_export.js");
const zip = require("../src/zip.js");

const SRC_MAIN = path.join(__dirname, "..", "src", "main.js");
const GAME_MAIN = "require(\"electron\");\n";
const which = (name) => cp.spawnSync("sh", ["-c", "command -v " + name], { encoding: "utf8" }).status === 0;

async function main(argv) {
    const patcher = path.resolve(argv[0]);
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-exportloader-");
    try {
        const app = smoke.build(root, "nestmods");
        fs.writeFileSync(path.join(app, "package.json"), "{\"name\": \"tits\", \"main\": \"electron-main.js\"}\n");
        fs.writeFileSync(path.join(app, "electron-main.js"), GAME_MAIN);
        const game = path.join(root, "game");
        const exe = fs.openSync(path.join(game, "TiTS.exe"), "w");
        fs.writeSync(exe, Buffer.from("...Chrome/98.0 Electron/17.4.7 Safari..."), 0, 40, 21 * 1024 * 1024);
        fs.closeSync(exe);
        // The mods live next to the game, as on a player's PC, with old exports and downloads in
        // the same folder that must stay out of the app.
        const mods = path.join(game, "nestmods");
        fs.cpSync(path.join(root, "tool", "nestmods"), mods, { recursive: true });
        T.write(path.join(mods, "NestExports", "old.AppImage"), "old export");
        T.write(path.join(mods, "downloads", "electron.zip"), "zip");
        T.write(path.join(mods, "logs", "ModPatchLog.txt"), "log");
        // A Core mod in the CORE folder goes in as nestmods/CORE; a stray copy of it stays out.
        T.write(path.join(mods, "CORE", "TN_Mind_v3.3.js"), "/* core */");
        T.write(path.join(mods, "TN_Mind_v3.3 (1).js"), "/* stray copy */");
        const tool = path.join(root, "tool");
        const local = T.install(patcher, tool);
        const macZip = path.join(root, "electron-mac.zip");
        const linuxZip = path.join(root, "electron-linux.zip");
        E.fakeMacZip(macZip);
        E.fakeLinuxZip(linuxZip);
        const out = path.join(root, "out");
        const run = (extra, env = {}) => {
            const r = T.run(local, ["--game", game, "--mods", mods].concat(extra), { cwd: tool, env });
            console.log(r.out.slice(-2500));
            return r;
        };

        let r = run(["--install-loader"]);
        check("mod list installs", r.code === 0 && T.read(path.join(app, "package.json")).includes("tn-loader/loader.js"));

        // --- Mac app from the untouched game with the mod list ---
        r = run(["--export-mac", "--electron-zip", macZip, "--arch", "x64", "--out", out]);
        let target = path.join(out, "TiTS_v0.9.999_NestPatched_macOS-x64.zip");
        check("Mac export with the mod list exits 0", r.code === 0 && fs.existsSync(target));
        check("export says the mods go inside", r.out.includes("in-game mod list") && r.out.includes("3 mod files and enabled.txt"));
        if (fs.existsSync(target)) {
            const z = zip.open(target);
            try {
                const base = "TiTS_v0.9.999_NestPatched_macOS-x64/TiTS.app/Contents/Resources/";
                const names = new Set(z.entries.map((e) => e.name));
                check("mods inside the Mac app", ["Smoke.mod", "Extra.js", "enabled.txt"].every((n) => names.has(base + "nestmods/" + n)));
                check("CORE folder inside the Mac app, stray copy left out", names.has(base + "nestmods/CORE/TN_Mind_v3.3.js") &&
                    ![...names].some((n) => n.includes("TN_Mind_v3.3 (1)")));
                check("mod file copied as is", z.read(base + "nestmods/Smoke.mod").equals(fs.readFileSync(path.join(mods, "Smoke.mod"))));
                const config = JSON.parse(z.read(base + "app/tn-loader/config.json").toString());
                check("loader points at the mods inside the app", config.mods === "../nestmods" && config.originalMain === "electron-main.js");
                check("loader start kept", z.read(base + "app/package.json").toString().includes("tn-loader/loader.js") &&
                    names.has(base + "app/tn-loader/loader.js"));
                check("no backups, logs, exports or downloads from an untouched game", ![...names].some((n) =>
                    /nestmods\/(backup|logs|NestExports|downloads)\//.test(n)));
                const seal = "TiTS_v0.9.999_NestPatched_macOS-x64/TiTS.app/Contents/_CodeSignature/CodeResources";
                // The fake Electron here isn't a real Mach-O program, so the built-in signing only runs
                // with a real one (CI's native job checks that with macsign_check.js).
                if (r.out.includes("Signed ")) check("Mac app signed with the mods sealed", names.has(seal) && z.read(seal).toString().includes("nestmods/Smoke.mod"));
                else console.log("SKIP seal check (fake Electron can't be signed)");
            } finally { z.close(); }
        }
        check("the game itself is unchanged by the export", T.read(path.join(app, "tn-loader", "config.json")).includes("../../nestmods"));

        // --- --simple-shell skips the loader and says so ---
        r = run(["--export-mac", "--electron-zip", macZip, "--arch", "x64", "--simple-shell", "--out", path.join(root, "simple")]);
        check("--simple-shell warns that the mod list is left out", r.code === 0 && r.out.includes("without the in-game mod list"));

        // --- AppImage, the way it runs in Termux (built-in packer, private work folder) ---
        if (process.platform === "win32" || !which("unsquashfs")) {
            console.log("SKIP AppImage checks (needs Linux with squashfs-tools)");
        } else {
            const runtime = path.join(root, "runtime");
            fs.writeFileSync(runtime, Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46]), Buffer.alloc(8188)]));
            r = run(["--export-appimage", "--electron-zip", linuxZip, "--appimage-runtime", runtime, "--arch", "x64", "--out", out],
                { TERMUX_VERSION: "0.118", NESTPATCHER_BUILTIN_SQUASHFS: "1" });
            target = path.join(out, "TiTS_v0.9.999_NestPatched-x86_64.AppImage");
            check("AppImage with the mod list exits 0 (as in Termux)", r.code === 0 && fs.existsSync(target) && r.out.includes("own packer"));
            if (fs.existsSync(target)) {
                const unpacked = path.join(root, "unpacked");
                cp.spawnSync("unsquashfs", ["-q", "-n", "-o", "8192", "-d", unpacked, target]);
                const res = path.join(unpacked, "resources");
                check("mods inside the AppImage", ["Smoke.mod", "Extra.js", "enabled.txt"].every((n) => fs.existsSync(path.join(res, "nestmods", n))));
                check("AppImage loader points at them", JSON.parse(T.read(path.join(res, "app", "tn-loader", "config.json"))).mods === "../nestmods");
                check("no exports or downloads inside the AppImage", !fs.existsSync(path.join(res, "nestmods", "NestExports")) &&
                    !fs.existsSync(path.join(res, "nestmods", "downloads")));
            }

            // A Linux game folder with the mod list keeps its own Electron, and its own nestmods
            // folder (with old exports in it) stays out; the mods go to resources/nestmods.
            const linuxGame = path.join(root, "linuxgame");
            fs.cpSync(path.join(game, "resources"), path.join(linuxGame, "resources"), { recursive: true });
            fs.cpSync(mods, path.join(linuxGame, "nestmods"), { recursive: true });
            fs.writeFileSync(path.join(linuxGame, "TiTS-bin"), Buffer.concat([Buffer.from([0x7f, 0x45, 0x4c, 0x46, 2, 1]),
                Buffer.alloc(12), Buffer.from([0x3e, 0]), Buffer.alloc(100)]));
            r = T.run(local, ["--game", linuxGame, "--mods", path.join(linuxGame, "nestmods"), "--export-appimage",
                "--appimage-runtime", runtime, "--out", path.join(root, "linout")], { cwd: tool });
            console.log(r.out.slice(-1500));
            target = path.join(root, "linout", "TiTS_v0.9.999_NestPatched-x86_64.AppImage");
            check("Linux game with the mod list exports with its own Electron", r.code === 0 && r.out.includes("already a Linux game") && fs.existsSync(target));
            if (fs.existsSync(target)) {
                const again = path.join(root, "unpacked-linux");
                cp.spawnSync("unsquashfs", ["-q", "-n", "-o", "8192", "-d", again, target]);
                check("Linux game: mods in resources/nestmods, old nestmods left out",
                    fs.existsSync(path.join(again, "resources", "nestmods", "Smoke.mod")) && !fs.existsSync(path.join(again, "nestmods")));
            }
        }

        // --- a patched game with the mod list: its clean backups go in too ---
        r = run(["--patch"]);
        check("patch the game too", r.code === 0);
        r = run(["--export-mac", "--electron-zip", macZip, "--arch", "x64", "--out", path.join(root, "patched")]);
        target = path.join(root, "patched", "TiTS_v0.9.999_NestPatched_macOS-x64.zip");
        if (fs.existsSync(target)) {
            const z = zip.open(target);
            const names = new Set(z.entries.map((e) => e.name));
            z.close();
            check("patched game: clean backups inside", r.code === 0 &&
                [...names].some((n) => n.endsWith("Contents/Resources/nestmods/backup/index.html")));
        } else check("patched game: clean backups inside", false, r.out);

        // --- the control panel: state and the mod-list buttons ---
        const gui = T.load(patcher, "src/gui.js");
        const page = T.load(patcher, "src/gui-page.js");
        check("panel has the mod-list buttons", page.includes("id=\"loaderon\"") && page.includes("run(\"install_loader\")") &&
            page.includes("run(\"uninstall_loader\")"));
        check("panel install button runs --install-loader", JSON.stringify(gui.jobArgs("install_loader", {})).includes("--install-loader"));
        const probe = cp.spawnSync(process.execPath, ["-e", `const p = require(process.argv[1]);
            const P = p.__nestLoad ? p.__nestLoad("src/patcher.js") : null;
            P.configure(process.argv[2], process.argv[3], false, false);
            console.log("STATE " + JSON.stringify(p.__nestLoad("src/gui.js").state().loader));`, local, game, mods],
        { cwd: tool, encoding: "utf8", env: Object.assign({}, process.env, { NESTPATCHER_HOME: tool }) });
        const st = /STATE (.*)/.exec(String(probe.stdout));
        const loader = st ? JSON.parse(st[1]) : {};
        check("panel state shows the mod list and its mods", loader.on === true && loader.mods === 3, String(probe.stdout) + String(probe.stderr));

        // --- Termux start script: syntax, and it refuses a folder that isn't the repo ---
        const script = path.join(__dirname, "..", "termux", "start-panel.sh");
        if (process.platform !== "win32" && which("bash")) {
            check("termux/start-panel.sh parses", cp.spawnSync("bash", ["-n", script]).status === 0);
            check("src/main.js is what it starts", fs.existsSync(SRC_MAIN) && T.read(script).includes("src/main.js\" --gui"));
        }
    } finally {
        T.removeDir(root);
    }
    return finish();
}

if (require.main === module) {
    main(process.argv.slice(2)).then((code) => { process.exitCode = code; },
        (err) => { console.error(err && err.stack || err); process.exitCode = 1; });
}
