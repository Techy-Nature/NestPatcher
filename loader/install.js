#!/usr/bin/env node
// Install or remove the NestPatcher in-memory loader in a TiTS (Electron) game folder.
//   node loader/install.js <game folder | TiTS.app | resources/app> [--mods <nestmods folder>] [--absolute]
//   node loader/install.js <game folder | TiTS.app | resources/app> --uninstall
// Installing copies the loader to resources/app/tn-loader/ and points package.json "main" at
// it (the rest of package.json is left byte for byte). Nothing else in the game is touched.
// A game update replaces package.json: run this again afterwards.
// config.json stores the mods folder relative to resources/app (e.g. "../../nestmods"), so the game
// folder still works when moved or mounted at another path; --absolute stores the full path instead.
"use strict";
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const target = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--mods");
const modsArg = args.includes("--mods") ? args[args.indexOf("--mods") + 1] : null;
if (!target) { console.error(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 7).join("\n")); process.exit(2); }

const root = path.resolve(target);
const app = [path.join(root, "resources", "app"), path.join(root, "Contents", "Resources", "app"), root].find((p) => fs.existsSync(path.join(p, "package.json")));
if (!app) { console.error("No resources/app/package.json under " + root); process.exit(1); }
const game = path.basename(app) === "app" ? path.join(app, "..", "..") : root;
const pkgPath = path.join(app, "package.json");
const dest = path.join(app, "tn-loader");
const LOADER_MAIN = "tn-loader/loader.js";
const MAIN_RE = /("main"\s*:\s*)"((?:[^"\\]|\\.)*)"/;

const pkgText = fs.readFileSync(pkgPath, "utf8");
const m = MAIN_RE.exec(pkgText);
const currentMain = m ? JSON.parse('"' + m[2] + '"') : "index.js";
const oldConfig = (() => { try { return JSON.parse(fs.readFileSync(path.join(dest, "config.json"), "utf8")); } catch (e) { return {}; } })();

if (args.includes("--uninstall")) {
    const original = oldConfig.originalMain || "main.js";
    if (currentMain === LOADER_MAIN) {
        if (!m) { console.error("package.json has no \"main\" entry to restore"); process.exit(1); }
        fs.writeFileSync(pkgPath, pkgText.replace(MAIN_RE, (all, pre) => pre + JSON.stringify(original)));
        console.log('package.json "main" restored to ' + original);
    }
    fs.rmSync(dest, { recursive: true, force: true });
    console.log("Removed " + dest + ". The loader's build cache stays in the game's user data folder (tn-loader/).");
    process.exit(0);
}

const originalMain = currentMain === LOADER_MAIN ? (oldConfig.originalMain || "main.js") : currentMain;
if (!fs.existsSync(path.join(app, originalMain))) { console.error("The game's main file " + originalMain + " is missing"); process.exit(1); }
// The mods folder as an absolute path; a relative config entry is relative to resources/app.
const modsAbs = modsArg ? path.resolve(modsArg) : (oldConfig.mods ? path.resolve(app, oldConfig.mods) : path.join(game, "nestmods"));
if (!fs.existsSync(modsAbs)) console.warn("Warning: mods folder " + modsAbs + " does not exist (yet).");
// Stored relative to resources/app unless --absolute (or no relative path exists, e.g. another drive).
const rel = path.relative(app, modsAbs);
const mods = args.includes("--absolute") || !rel || path.isAbsolute(rel) ? modsAbs : rel.split(path.sep).join("/");

fs.mkdirSync(dest, { recursive: true });
for (const f of ["loader.js", "engine.js", "ui.js", "build-worker.js"]) fs.copyFileSync(path.join(__dirname, f), path.join(dest, f));
fs.writeFileSync(path.join(dest, "config.json"), JSON.stringify({ originalMain, mods }, null, 1) + "\n");
if (currentMain !== LOADER_MAIN) {
    const text = m ? pkgText.replace(MAIN_RE, (all, pre) => pre + JSON.stringify(LOADER_MAIN))
        : pkgText.replace(/^\s*\{/, (b) => b + '\n  "main": "' + LOADER_MAIN + '",');
    fs.writeFileSync(pkgPath, text);
}
console.log("Installed the loader in " + dest);
console.log('  package.json "main": ' + LOADER_MAIN + " (game's own: " + originalMain + ")");
console.log("  mods folder: " + mods + (mods === modsAbs ? "" : " (relative to resources/app: " + modsAbs + ")"));
console.log("Start the game as usual; the mod list shows in the game window.");
