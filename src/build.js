#!/usr/bin/env node
// Builds the single-file patchers users download from src/ (and the shared engine in
// loader/engine.js):
//   node src/build.js [out folder] [linux windows gui mac android ...]
// Default out folder: patchers/. Each file is plain Node.js with no npm packages: the modules it
// uses are wrapped in one file with a small require(), and config.js gets the download's KIND.
"use strict";
const fs = require("fs");
const path = require("path");

const HERE = __dirname;
const REPO = path.dirname(HERE);
const config = require("./config.js");

// Front end (entry module) of each download, and the comment at the top of the file.
// Windows, Linux and macOS: one program (GUI without arguments, command line with flags).
const ENTRY = { linux: "src/main.js", windows: "src/main.js", mac: "src/main.js", android: "src/android.js" };
const HEADERS = {
    linux: `NestPatcher for Trials in Tainted Space, Linux edition (Debian, Ubuntu, Mint, Fedora,
Nobara and friends). Inside the NestPatcher AppImage; with no arguments it opens the control panel
in your browser, with flags (--help) it works on the command line.
Based on KittyPatcher by LibraKitty (the original Windows patcher).
Same .mod format, flags and safety rules as the Desktop, Android and Mac patchers: Replace / With
still swaps exact text. Hashed bundles such as content_first14.<hash>.js are found from the plain
name content_first14.js. Add Javascript blocks load from mods/nest/nest-inline.js.

Linux differences:
  * The game folder can live anywhere (~/Games/TiTS is a good spot). The patcher looks next to
    itself, in ~/Games, ~/Downloads, ~/Desktop and /opt, or you point at it once with --game and
    it is remembered.
  * A TiTS .AppImage is unpacked once with --extract-appimage into a normal folder; you then
    start the game from that folder's AppRun.
  * If the game ships packed as resources/app.asar, --unpack-asar extracts it (no npm needed) and
    keeps the original as app.asar.nest-original.
  * --export-appimage packs the patched game into one .AppImage file, and --export-mac makes a
    macOS TiTS.app (as a zip) from the same game.
  * Mods live in nestmods/ next to this script, outside the game, so a game update cannot wipe
    them.`,
    windows: `NestPatcher for Trials in Tainted Space, Windows 10/11 edition. Inside NestPatcher.exe; with no
arguments it opens the control panel in your browser, with flags (--help) it works on the command
line.
Based on KittyPatcher by LibraKitty (the original Windows patcher).
Same .mod format, flags and safety rules as the Desktop, Android and Mac patchers: Replace / With
still swaps exact text. Hashed bundles such as content_first14.<hash>.js are found from the plain
name content_first14.js. Add Javascript blocks load from mods/nest/nest-inline.js.

Windows differences:
  * The game folder (the one with TiTS.exe and resources\\) can live anywhere. The patcher looks
    next to itself, on the Desktop, in Downloads, Documents, C:\\Games and Program Files, or you
    point at it once with --game.
  * Program Files is write-protected, so the patcher explains how to move the game to C:\\Games if
    Windows blocks it.
  * NestPatcher.exe --menu shows a numbered menu.
  * --export-mac makes a macOS TiTS.app (as a zip) from the patched game.
  * Mods live in nestmods\\ next to this script, outside the game, so a game update cannot wipe
    them.`,
    mac: `NestPatcher for Trials in Tainted Space, macOS edition. Inside NestPatcher.app; opened from Finder
it shows the control panel in your browser, with flags (--help) it works on the command line.
Based on KittyPatcher by LibraKitty (the original Windows patcher).`,
    android: `NestPatcher for Trials in Tainted Space, Android edition (Termux, or the NestPatcher app).
Needs Node.js 18 or newer (Termux: pkg install nodejs):
  node NestPatcher_TiTS_Android_v@VER@.js --help
Based on KittyPatcher by LibraKitty (the original Windows patcher).`,
};

// Every module the entry needs, found by following require("./...") calls (relative paths only;
// Node's own modules stay require()s).
function collect(entry) {
    const mods = new Map();
    const visit = (abs) => {
        const id = path.relative(REPO, abs).split(path.sep).join("/");
        if (mods.has(id)) return id;
        let source = fs.readFileSync(abs, "utf8");
        if (source.startsWith("#!")) source = source.slice(source.indexOf("\n") + 1);
        mods.set(id, null);
        const deps = {};
        for (const m of source.matchAll(/\brequire\((["'])(\.{1,2}\/[^"']+)\1\)/g)) {
            let dep = path.resolve(path.dirname(abs), m[2]);
            if (!dep.endsWith(".js")) dep += ".js";
            deps[m[2]] = visit(dep);
        }
        mods.set(id, { source, deps });
        return id;
    };
    const main = visit(path.join(REPO, entry));
    return { main, mods };
}

function build(kind, outDir) {
    const v = config.VARIANTS[kind];
    const { main, mods } = collect(ENTRY[kind]);
    const header = HEADERS[kind].replace(/@VER@/g, v.version).split("\n").map((l) => ("// " + l).trimEnd()).join("\n");
    const parts = [
        "#!/usr/bin/env node",
        header,
        "//",
        "// Generated by src/build.js from src/ and loader/engine.js; edit those, not this file.",
        '"use strict";',
        "(function () {",
        "const __nestModules = {};",
    ];
    for (const [id, m] of mods) {
        let source = m.source;
        if (id === "loader/install.js") {
            // The loader files it installs travel inside the patcher (a native program has no
            // loader folder next to it).
            const files = {};
            for (const f of ["loader.js", "engine.js", "ui.js", "build-worker.js"])
                files[f] = fs.readFileSync(path.join(REPO, "loader", f), "utf8");
            if (!source.includes("/* @EMBED-LOADER@ */ null")) throw new Error("loader/install.js lost its @EMBED-LOADER@ marker");
            source = source.replace("/* @EMBED-LOADER@ */ null", () => JSON.stringify(files));
        }
        if (id === "src/config.js")
            source = source.replace(/^const KIND = .*$/m, "const KIND = " + JSON.stringify(kind) + ";");
        parts.push("__nestModules[" + JSON.stringify(id) + "] = { deps: " + JSON.stringify(m.deps) +
            ", fn: function (module, exports, require, __filename, __dirname) {\n" + source + "\n} };");
    }
    parts.push(`const __nestCache = {};
const __bundleModule = module;
function __nestLoad(id) {
    if (__nestCache[id]) return __nestCache[id].exports;
    const m = __nestModules[id];
    const module = { exports: {}, id, filename: __filename };
    __nestCache[id] = module;
    const req = (name) => (name in m.deps ? __nestLoad(m.deps[name]) : require(name));
    // "require.main === module" in the entry module is true when this file is the one being run.
    req.main = m.isMain && require.main === __bundleModule ? module : require.main;
    m.fn.call(module.exports, module, module.exports, req, __filename, __dirname);
    return module.exports;
}
// The entry module sees itself as the main module, as when run from src/.
__nestModules[${JSON.stringify(main)}].isMain = true;
module.exports = __nestLoad(${JSON.stringify(main)});
// For the tests: require(thisFile).__nestLoad("src/patcher.js") gives the bundled module itself.
Object.defineProperty(module.exports, "__nestLoad", { value: __nestLoad });
})();`);
    const text = parts.join("\n") + "\n";
    const out = path.join(outDir, v.file);
    fs.writeFileSync(out, text, "utf8");
    if (kind !== "windows") fs.chmodSync(out, 0o755);
    console.log("built " + out);
    return out;
}

if (require.main === module) {
    const args = process.argv.slice(2);
    const outDir = args[0] && !(args[0] in ENTRY) ? path.resolve(args.shift()) : path.join(REPO, "patchers");
    fs.mkdirSync(outDir, { recursive: true });
    for (const kind of args.length ? args : ["linux", "windows", "mac", "android"]) {
        if (!(kind in ENTRY)) { console.error("unknown kind " + kind); process.exit(2); }
        if (!fs.existsSync(path.join(REPO, ENTRY[kind]))) { console.log("skipped " + kind + " (" + ENTRY[kind] + " not written yet)"); continue; }
        build(kind, outDir);
    }
}

module.exports = { build, collect, ENTRY };
