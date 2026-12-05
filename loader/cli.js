#!/usr/bin/env node
// NestPatcher engine (JavaScript) command line.
//   node loader/cli.js --app <resources/app or www> --mods <nestmods> [mode] [--no-validate]
// Modes:
//   --dry-run (default)  build in memory, print the log, change nothing
//   --out <dir>          write the patched files (bundles, mods/nest/*, index.html) to <dir>
//   --write              patch the game folder itself, like the Python patcher (backups in
//                        <mods>/backup, rollback on failure). Close the game first.
"use strict";
const fs = require("fs");
const path = require("path");
const engine = require("./engine");

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i === -1 ? null : args[i + 1]; };
const app = opt("--app"), mods = opt("--mods"), out = opt("--out");
if (!app || !mods) { console.error(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 9).join("\n")); process.exit(2); }

const t0 = Date.now();
const r = engine.build({ app: path.resolve(app), mods: path.resolve(mods), validate: !args.includes("--no-validate") });
for (const line of r.log) if (!/^(OK|VALID|Runtime script|Add Javascript)/.test(line) || args.includes("-v")) console.log(line);
if (!r.ok) process.exit(1);
console.log("built in " + ((Date.now() - t0) / 1000).toFixed(1) + " s");

if (out) {
    const dest = path.resolve(out);
    fs.mkdirSync(path.join(dest, "mods", "nest"), { recursive: true });
    for (const n of r.writeBundles) fs.writeFileSync(path.join(dest, n), r.files[n], "utf8");
    for (const [n, s] of Object.entries(r.runtimeJs)) fs.writeFileSync(path.join(dest, "mods", "nest", n), s, "utf8");
    fs.writeFileSync(path.join(dest, "index.html"), r.index, "utf8");
    console.log("wrote " + (r.writeBundles.length + Object.keys(r.runtimeJs).length + 1) + " files to " + dest);
} else if (args.includes("--write")) {
    const ok = engine.writeToDisk(r);
    console.log(r.log[r.log.length - 1]);
    process.exit(ok ? 0 : 1);
} else {
    console.log("DRY RUN: no changes made.");
}
