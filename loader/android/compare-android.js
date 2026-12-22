// Android parity check: build like the phone's build worker does (buildCore on the APK's own
// files, index.html as the clean baseline, no backups), then compare with an APK www folder
// patched by the Python Android patcher.
//   node loader/android/compare-android.js <original www> <mods dir> <python-patched www>
"use strict";
const fs = require("fs");
const path = require("path");
const E = require("../engine");

const [www, mods, pyWww] = process.argv.slice(2);
if (!pyWww) { console.error("usage: node compare-android.js <original www> <mods> <python-patched www>"); process.exit(2); }
const top = fs.readdirSync(www).filter((n) => n.endsWith(".js") && fs.statSync(path.join(www, n)).isFile()).sort();
const dec = (p, sig) => E.decode(fs.readFileSync(p), { sig });
const files = {};
for (const n of top) files[n] = dec(path.join(www, n));
const index = dec(path.join(www, "index.html"));
const modFiles = fs.readdirSync(mods).filter((n) => /\.(mod|js)$/i.test(n));
const enabledText = fs.existsSync(path.join(mods, "enabled.txt")) ? dec(path.join(mods, "enabled.txt"), true) : "";
// The phone's default ticks: enabled.txt (case-fixed) plus the core libraries, applied in engine.modOrder order.
const chosen = new Set(E.withCore(E.enabledNamesFromText(enabledText, modFiles), modFiles));
const names = E.modOrder(modFiles, enabledText).filter((n) => chosen.has(n));
const t0 = Date.now();
const r = E.buildCore({ index: { app: index, backup: index }, loadFiles: () => files, backupNames: [], names,
    hasMod: (n) => modFiles.includes(n), readMod: (n, sig) => dec(path.join(mods, n), sig) });
if (!r.ok) { console.log(r.log.filter((l) => /STOP|MISS|INVALID/.test(l)).join("\n")); process.exit(1); }
console.log("JS build: " + r.applied + " replacements, " + Object.keys(r.runtimeJs).length + " runtime files, " + (Date.now() - t0) + " ms");
const mine = new Map();
for (const n of r.writeBundles) mine.set(n, Buffer.from(r.files[n], "utf8"));
for (const [n, s] of Object.entries(r.runtimeJs)) mine.set("mods/nest/" + n, Buffer.from(s, "utf8"));
mine.set("index.html", Buffer.from(r.index, "utf8"));
let bad = 0;
for (const [rel, buf] of mine) {
    const p = path.join(pyWww, rel);
    if (!fs.existsSync(p)) { console.log("ONLY JS     " + rel); bad++; continue; }
    if (Buffer.compare(fs.readFileSync(p), buf) !== 0) { console.log("DIFFERENT   " + rel); bad++; }
}
for (const n of fs.readdirSync(path.join(pyWww, "mods", "nest")))
    if (!mine.has("mods/nest/" + n)) { console.log("ONLY PYTHON mods/nest/" + n); bad++; }
for (const n of top) if (!mine.has(n) && Buffer.compare(fs.readFileSync(path.join(pyWww, n)), fs.readFileSync(path.join(www, n))) !== 0) {
    console.log("ONLY PYTHON " + n); bad++;
}
console.log(bad ? "PARITY FAILED: " + bad + " file(s) differ" : "PARITY OK: " + mine.size + " files byte-identical");
process.exit(bad ? 1 : 0);
