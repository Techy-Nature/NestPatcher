// NestPatcher on the command line (Windows, Linux, Termux): flags, or --menu for a numbered menu.
// Port of the Python src/cli.py; the flags and their meaning are unchanged.
"use strict";
const fs = require("fs");
const P = require("./patcher.js");
const { ArgParser } = require("./args.js");
const { S, C, say } = P;

// What this patcher needs, for the NestPatcher Android app, which reads it from this file
// without running it. Keep it (valid JSON between the markers) when you edit or rename this file.
// NEST_NEEDS-BEGIN
const NEST_NEEDS = [
    {"key": "game", "label": "Game folder", "check": "game", "flag": "--game",
     "default": "extracted/apk/assets/www",
     "help": "The unpacked game: the folder with index.html and main.<something>.js in it. A folder above it also works (an extracted APK, or a PC game folder with resources/app)."},
    {"key": "mods", "label": "Mods folder", "check": "mods", "flag": "--mods", "default": "mods",
     "help": "Holds enabled.txt and your .mod / .js files. On a PC this is the nestmods folder. Clean backups of the game files are kept in its backup folder."}
];
// NEST_NEEDS-END

const MENU = [
    ["Test my mods (dry run, changes nothing)", ["--dry-run"]],
    ["Patch the game with my mods", ["--patch"]],
    ["Turn all mods off (restore the original game files)", ["--restore"]],
    ["Make a bug report zip", ["--bug-report"]],
    ["Show the folders and tools in use", ["--show"]],
    ["Unpack app.asar (only if the patcher asked for it)", ["--unpack-asar"]],
    ["Make a macOS app (zip) from the patched game", ["--export-mac"]],
    ["Make a Linux AppImage from the patched game", ["--export-appimage"]],
];

function menu() {
    say("");
    say("NestPatcher " + C.TOOL_VERSION + " for " + C.PLATFORM_LABEL);
    say(C.CREDIT);
    MENU.forEach(([label], i) => say("  " + (i + 1) + ") " + label));
    say("  0) Quit");
    for (;;) {
        const line = P.input("Type a number and press Enter: ");
        if (line === null) return null;
        const answer = line.trim();
        if (answer === "0" || answer === "q" || answer === "Q") return null;
        if (!answer) continue;
        if (/^\d+$/.test(answer) && Number(answer) >= 1 && Number(answer) <= MENU.length) return MENU[Number(answer) - 1][1];
        say("'" + answer + "' is not on the list. Type a number from 0 to " + MENU.length + ".");
    }
}

function parser() {
    const p = new ArgParser("NestPatcher " + C.TOOL_VERSION + " (" + C.PLATFORM_LABEL + "): validated, reversible game-file patching");
    p.add(["--patch"], { flag: true, help: "patch the game with your mods (also what happens when no other job is given; started with no arguments at all, NestPatcher opens its control panel instead)" });
    p.add(["--dry-run"], { flag: true, help: "validate and preview without writing game files" });
    p.add(["--fresh"], { flag: true, help: "regenerate from saved baselines; clear obsolete NestPatcher runtime files (also default)" });
    p.add(["--skip-validation"], { flag: true, help: "dangerous: skip JavaScript syntax validation" });
    p.add(["--find"], { nargs: "+", metavar: "TERM", help: "search game JavaScript and save excerpts to nestmods/logs/SourceSearch.txt (read-only)" });
    const mac = C.PLATFORM_DEFAULT === "mac";
    p.add(mac ? ["--app", "--game"] : ["--game", "--app"], { dest: "game", metavar: "PATH", help: mac
        ? "TiTS.app, or the Windows game folder (patched, then turned into TiTS.app); remembered"
        : "the TiTS game folder (remembered for later runs)" });
    p.add(["--mods"], { metavar: "PATH", help: "mods folder (default: nestmods next to this script; remembered)" });
    p.add(["--unpack-asar"], { flag: true, help: "extract resources/app.asar to resources/app so it can be patched" });
    if (C.PLATFORM_DEFAULT === "linux")
        p.add(["--extract-appimage"], { metavar: "FILE", help: "unpack a TiTS .AppImage into a folder that can be patched" });
    if (mac) {
        p.add(["--no-resign"], { flag: true, help: "do not clear quarantine or ad-hoc re-sign TiTS.app after patching" });
        p.add(["--no-export"], { flag: true, help: "Windows game: patch it but don't make the Mac app" });
    }
    p.add(["--export-mac"], { flag: true, help: mac ? "also pack a TiTS.app as a zip you can copy to another Mac"
        : "pack the patched game as a macOS TiTS.app (zip; on a Mac also unpacked and signed)" });
    p.add(["--export-appimage"], { flag: true, help: "pack the patched game as one Linux .AppImage file (uses mksquashfs if installed, else a built-in packer)" });
    p.add(["--out"], { metavar: "FOLDER", help: "with --export-*: where to save it (default: NestExports inside the mods folder)" });
    p.add(["--arch"], { choices: ["x64", "arm64", "both"],
        help: "with --export-*: x64 (Intel/AMD, the default: runs on almost every PC), arm64 (Apple Silicon, ARM Linux) or both (one file each)" });
    p.add(["--electron"], { metavar: "VERSION", help: "with --export-*: use this Electron version instead of the game's own" });
    p.add(["--electron-zip"], { metavar: "FILE", help: "with --export-*: an Electron zip you downloaded yourself (no internet needed)" });
    p.add(["--appimage-runtime"], { metavar: "FILE", help: "with --export-appimage: an AppImage runtime file you downloaded yourself" });
    p.add(["--icon"], { metavar: "FILE", help: "with --export-*: a .png (square), .icns or .svg icon instead of the game's" });
    p.add(["--simple-shell"], { flag: true, help: "with --export-*: start the game with NestPatcher's small starter instead of the game's own" });
    p.add(["--restore"], { flag: true, help: "put the clean original game files back (turns every mod off)" });
    if (C.PLATFORM_DEFAULT !== "android") {
        p.add(["--install-loader"], { flag: true, help: "install the in-game mod list instead: the game shows your mods when it starts and applies them in memory (game files stay unpatched)" });
        p.add(["--uninstall-loader"], { flag: true, help: "remove the in-game mod list again" });
        p.add(["--absolute"], { flag: true, help: "with --install-loader: store the mods folder as a full path (default: relative to the game, so the folder can move)" });
    }
    p.add(["--bug-report"], { flag: true, help: "save a zip with your log, enabled.txt and system info to send to the mod author" });
    p.add(["--note"], { metavar: "TEXT", default: "", help: "with --bug-report: what went wrong, in your own words" });
    p.add(["--menu"], { flag: true, help: "show a numbered menu instead of using flags" });
    p.add(["--show"], { flag: true, help: "print the paths in use and exit" });
    p.add(["--forget"], { flag: true, help: "delete saved --game/--mods settings and exit" });
    p.add(["--version"], { version: "NestPatcher " + C.TOOL_VERSION + ". " + C.CREDIT });
    return p;
}

// Returns the exit code.
async function main(argv) {
    let args;
    try { args = parser().parse(argv); } catch (e) { if (e.exitCode !== undefined) return e.exitCode; throw e; }

    if (args.menu) {
        // Show the menu again after each job, so one window can test, patch and make a bug report
        // without being started again. 0 quits.
        const keep = [];
        if (args.game) keep.push("--game", args.game);
        if (args.mods) keep.push("--mods", args.mods);
        let result = 0;
        for (;;) {
            const picked = menu();
            if (picked === null) return result;
            try { result = await main(keep.concat(picked)); }
            catch (err) {
                say("CRASH: " + (err && err.name || "Error") + ": " + (err && err.message || err));
                say("Please make a bug report (menu option 4).");
                result = 1;
            }
            say("[finished: " + (result === 0 ? "OK" : "stopped, see the lines above") + "]");
        }
    }

    // termux/start-panel.sh runs the desktop panel in Termux on purpose (to make Mac apps and
    // AppImages there), so no note then.
    if (S.PLATFORM !== C.PLATFORM_DEFAULT && !process.env.NESTPATCHER_TERMUX_PANEL) {
        say("Note: this is the " + C.PLATFORM_LABEL + " patcher but you seem to be on " + S.PLATFORM + ".");
        say("It will still try, but the matching patcher for your system gives better help messages.");
    }
    P.warnWine();

    if (args.forget) {
        if (P.isFile(S.SETTINGS)) fs.unlinkSync(S.SETTINGS);
        say("Saved settings cleared.");
        return 0;
    }
    if (C.PLATFORM_DEFAULT === "linux" && args.extract_appimage) {
        const target = P.extractAppimage(args.extract_appimage);
        if (!target) return 1;
        args.game = target;
    }
    if (!P.configure(args.game, args.mods)) return 1;
    if (args.show) return P.showPaths();
    if (args.unpack_asar) return P.unpackAsar();
    // The Mac patcher patches first, then makes the Mac app (always for a Windows game, on request
    // for a TiTS.app), as the Python Mac patcher did.
    const macFlow = C.PLATFORM_DEFAULT === "mac" && !args.export_appimage;
    if (!macFlow && (args.export_mac || args.export_appimage)) {
        const X = require("./export.js");
        const options = { out: args.out, version: args.electron, electronZipPath: args.electron_zip, icon: args.icon,
            simpleShell: args.simple_shell };
        let result = 0;
        if (args.export_mac) result = await X.exportEach(X.exportMac, args.arch, options);
        if (args.export_appimage && result === 0)
            result = await X.exportEach(X.exportAppimage, args.arch, Object.assign({ runtime: args.appimage_runtime }, options));
        return result;
    }
    if (args.install_loader || args.uninstall_loader) {
        const L = require("../loader/install.js");
        if (!args.uninstall_loader && P.patchedWithoutBackup())
            say("Note: this game's files are patched; the in-game mod list starts from the clean backups in " + S.BACKUP + ".");
        return L.run(S.GAME, { mods: S.MODS, absolute: args.absolute, uninstall: args.uninstall_loader, say, warn: say });
    }
    if (args.restore) return P.restoreOriginals();
    if (args.find) return P.findSources(args.find);
    if (args.bug_report) { P.bugReport(args.note); return 0; }
    const result = P.apply({ dryRun: args.dry_run, fresh: args.fresh, validate: !args.skip_validation,
        afterBuild: (macFlow ? !args.no_resign : S.PLATFORM === "mac") ? P.resignBundle : null });
    if (!macFlow || result || args.dry_run) return result;
    if ((!S.GAME.endsWith(".app") && !args.no_export) || args.export_mac) {
        P.log("");
        P.log("Making the Mac app...");
        const X = require("./export.js");
        return X.exportEach(X.exportMac, args.arch, { out: args.out, version: args.electron,
            electronZipPath: args.electron_zip, icon: args.icon, simpleShell: args.simple_shell });
    }
    return result;
}

module.exports = { main, NEST_NEEDS, MENU, parser };

if (require.main === module) {
    main(process.argv.slice(2)).then((code) => { process.exitCode = code; },
        (err) => { process.stderr.write((err && err.stack || String(err)) + "\n"); process.exitCode = 1; });
}
