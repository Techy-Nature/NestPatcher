#!/usr/bin/env node
// Install or remove the NestPatcher in-memory loader in a TiTS (Electron) game folder.
//   node loader/install.js <game folder | TiTS.app | resources/app> [--mods <nestmods folder>] [--absolute]
//   node loader/install.js <game folder | TiTS.app | resources/app> --uninstall
// Installing copies the loader to resources/app/tn-loader/ and points package.json "main" at
// it (the rest of package.json is left byte for byte). Nothing else in the game is touched.
// A game update replaces package.json: run this again afterwards.
// config.json stores the mods folder relative to resources/app (e.g. "../../nestmods"), so the game
// folder still works when moved or mounted at another path; --absolute stores the full path instead.
// Other tools can require() this file and call run() (the NestPatcher program does).
"use strict";
const fs = require("fs");
const path = require("path");

const FILES = ["loader.js", "engine.js", "ui.js", "build-worker.js"];
const LOADER_MAIN = "tn-loader/loader.js";
const MAIN_RE = /("main"\s*:\s*)"((?:[^"\\]|\\.)*)"/;
// A tool that bundles this file (one file, no loader folder next to it) puts the loader files'
// text here, name -> text.
const EMBEDDED = /* @EMBED-LOADER@ */ null;

const loaderFile = (name) => (EMBEDDED ? Buffer.from(EMBEDDED[name], "utf8") : fs.readFileSync(path.join(__dirname, name)));

// Files the game's Electron program needs next to it. Without the two .bin files the game closes at
// once and debug.log says "Error loading V8 startup snapshot file". A copy assembled by hand (for
// example on a phone, where only resources/ is at hand) easily leaves them out.
const RUNTIME_FILES = ["v8_context_snapshot.bin", "snapshot_blob.bin", "icudtl.dat", "resources.pak"];

// For a Windows or Linux game folder: { program, missing }. program is the game's program file
// (an .exe, or the Linux binary next to icudtl.dat) or null; missing lists RUNTIME_FILES not there.
// A TiTS.app (macOS keeps these files inside the bundle's Frameworks) returns null: nothing to check.
function checkRuntime(game) {
    if (fs.existsSync(path.join(game, "Contents"))) return null;
    let names = [];
    try { names = fs.readdirSync(game); } catch (e) { return null; }
    const lower = new Map(names.map((n) => [n.toLowerCase(), n]));
    const exe = names.find((n) => n.toLowerCase().endsWith(".exe") && !/^(unins|uninstall|elevate|squirrel|update\.exe|notification_helper|crashpad)/i.test(n));
    const missing = RUNTIME_FILES.filter((f) => !lower.has(f));
    const program = exe || (missing.length < RUNTIME_FILES.length ? "(Linux program)" : null);
    return { program, missing };
}

// Say clearly when the game folder can't start, so a broken copy isn't zipped and shared.
function warnRuntime(game, warn) {
    const r = checkRuntime(game);
    if (!r || !r.missing.length) return true;
    warn("WARNING: this game folder can't start as it is: " + game);
    if (!r.program) {
        warn("  It has the game's resources folder but not the game program next to it (TiTS.exe and its files).");
        warn("  Unzip the whole untouched TiTS download (same version) and install the loader into that folder.");
    } else {
        warn("  Missing next to " + r.program + ": " + r.missing.join(", "));
        warn("  The game would close at launch (debug.log: \"Error loading V8 startup snapshot file\").");
        warn("  Copy these files from an untouched TiTS download of the same version into this folder.");
    }
    warn("  Don't share this copy with players until it's whole.");
    return false;
}

// resources/app (the folder with package.json) for a game folder, TiTS.app or resources/app itself.
function findApp(target) {
    const root = path.resolve(target);
    return [path.join(root, "resources", "app"), path.join(root, "Contents", "Resources", "app"), root]
        .find((p) => fs.existsSync(path.join(p, "package.json"))) || null;
}

// True when the game's own files already have mods in them (index.html loads NestPatcher or
// KittyPatcher scripts) and the mods folder has no clean backup to build from. The loader then runs
// those modded files as they are: every mod is on and the list can't turn one off or add one.
function premodded(app, modsAbs) {
    const engine = EMBEDDED ? null : (() => { try { return require("./engine"); } catch (e) { return null; } })();
    if (engine) return engine.patchedWithoutBackup(app, path.join(modsAbs, "backup"));
    let index = "";
    try { index = fs.readFileSync(path.join(app, "index.html"), "utf8"); } catch (e) { return false; }
    if (fs.existsSync(path.join(modsAbs, "backup", "index.html"))) return false;
    return /<script\b[^>]*\bsrc=["']?mods\/(nest|kitty)\//i.test(index);
}

// opts: { mods (folder or null), absolute, uninstall, say(line), warn(line) }. Returns an exit code.
function run(target, opts = {}) {
    const say = opts.say || console.log, warn = opts.warn || console.error;
    const root = path.resolve(target);
    const app = findApp(root);
    if (!app) { warn("No resources/app/package.json under " + root); return 1; }
    const game = path.basename(app) === "app" ? path.join(app, "..", "..") : root;
    const pkgPath = path.join(app, "package.json");
    const dest = path.join(app, "tn-loader");

    const pkgText = fs.readFileSync(pkgPath, "utf8");
    const m = MAIN_RE.exec(pkgText);
    const currentMain = m ? JSON.parse('"' + m[2] + '"') : "index.js";
    const oldConfig = (() => { try { return JSON.parse(fs.readFileSync(path.join(dest, "config.json"), "utf8")); } catch (e) { return {}; } })();

    if (opts.uninstall) {
        const original = oldConfig.originalMain || "main.js";
        if (currentMain === LOADER_MAIN) {
            if (!m) { warn("package.json has no \"main\" entry to restore"); return 1; }
            fs.writeFileSync(pkgPath, pkgText.replace(MAIN_RE, (all, pre) => pre + JSON.stringify(original)));
            say('package.json "main" restored to ' + original);
        }
        fs.rmSync(dest, { recursive: true, force: true });
        say("Removed " + dest + ". The loader's build cache stays in the game's user data folder (tn-loader/).");
        return 0;
    }

    const originalMain = currentMain === LOADER_MAIN ? (oldConfig.originalMain || "main.js") : currentMain;
    if (!fs.existsSync(path.join(app, originalMain))) { warn("The game's main file " + originalMain + " is missing"); return 1; }
    // The mods folder as an absolute path; a relative config entry is relative to resources/app.
    const modsAbs = opts.mods ? path.resolve(opts.mods) : (oldConfig.mods ? path.resolve(app, oldConfig.mods) : path.join(game, "nestmods"));
    if (!fs.existsSync(modsAbs)) warn("Warning: mods folder " + modsAbs + " does not exist (yet).");
    if (premodded(app, modsAbs)) {
        warn("STOP: this game copy's files were already patched with mods, and " + path.join(modsAbs, "backup") +
            " has no clean copy of them.");
        warn("  With the loader on top, every mod would stay on and the mod list couldn't pick or add any.");
        warn("  Install the loader into an untouched TiTS download instead (unzip it into a new folder), and");
        warn("  put the mods in " + modsAbs + ". Nothing was changed.");
        return 1;
    }
    // Stored relative to resources/app unless --absolute (or no relative path exists, e.g. another drive).
    const rel = path.relative(app, modsAbs);
    const mods = opts.absolute || !rel || path.isAbsolute(rel) ? modsAbs : rel.split(path.sep).join("/");

    fs.mkdirSync(dest, { recursive: true });
    for (const f of FILES) fs.writeFileSync(path.join(dest, f), loaderFile(f));
    fs.writeFileSync(path.join(dest, "config.json"), JSON.stringify({ originalMain, mods }, null, 1) + "\n");
    if (currentMain !== LOADER_MAIN) {
        const text = m ? pkgText.replace(MAIN_RE, (all, pre) => pre + JSON.stringify(LOADER_MAIN))
            : pkgText.replace(/^\s*\{/, (b) => b + '\n  "main": "' + LOADER_MAIN + '",');
        fs.writeFileSync(pkgPath, text);
    }
    say("Installed the loader in " + dest);
    say('  package.json "main": ' + LOADER_MAIN + " (game's own: " + originalMain + ")");
    say("  mods folder: " + mods + (mods === modsAbs ? "" : " (relative to resources/app: " + modsAbs + ")"));
    say("Start the game as usual; the mod list shows in the game window.");
    warnRuntime(game, warn);
    return 0;
}

module.exports = { run, findApp, checkRuntime, FILES, LOADER_MAIN, RUNTIME_FILES };

if (require.main === module) {
    const args = process.argv.slice(2);
    const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--mods");
    const modsArg = args.includes("--mods") ? args[args.indexOf("--mods") + 1] : null;
    if (!target) { console.error(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 7).join("\n")); process.exit(2); }
    process.exitCode = run(target, { mods: modsArg, absolute: args.includes("--absolute"), uninstall: args.includes("--uninstall") });
}
