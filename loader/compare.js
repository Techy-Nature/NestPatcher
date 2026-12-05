// Parity check: does loader/engine.js produce exactly what the Python patcher writes?
//   node loader/compare.js <vanilla app dir> <mods dir> <app dir patched by the Python patcher>
// Builds in memory with the JS engine from the same inputs, then compares every file the
// Python patcher wrote (bundles, mods/nest/*.js, index.html) byte for byte.
"use strict";
const fs = require("fs");
const path = require("path");
const engine = require("./engine");

const [vanillaApp, mods, pyApp] = process.argv.slice(2);
if (!pyApp) { console.error("usage: node compare.js <vanilla app> <mods> <python-patched app>"); process.exit(2); }

const t0 = Date.now();
const r = engine.build({ app: vanillaApp, mods });
const ms = Date.now() - t0;
if (!r.ok) { console.log(r.log.join("\n")); process.exit(1); }
console.log("JS build: " + r.applied + " replacements, " + Object.keys(r.runtimeJs).length + " runtime files, " + ms + " ms");

const mine = new Map();
for (const n of r.writeBundles) mine.set(n, Buffer.from(r.files[n], "utf8"));
for (const [n, s] of Object.entries(r.runtimeJs)) mine.set("mods/nest/" + n, Buffer.from(s, "utf8"));
mine.set("index.html", Buffer.from(r.index, "utf8"));

let bad = 0;
for (const [rel, buf] of mine) {
    const p = path.join(pyApp, rel);
    if (!fs.existsSync(p)) { console.log("ONLY JS     " + rel); bad++; continue; }
    const py = fs.readFileSync(p);
    if (Buffer.compare(py, buf) === 0) continue;
    let i = 0; while (i < py.length && i < buf.length && py[i] === buf[i]) i++;
    console.log("DIFFERENT   " + rel + " at byte " + i + " (py " + py.length + " / js " + buf.length + ")");
    console.log("  py: " + JSON.stringify(py.slice(Math.max(0, i - 60), i + 60).toString()));
    console.log("  js: " + JSON.stringify(buf.slice(Math.max(0, i - 60), i + 60).toString()));
    bad++;
}
// anything the Python run wrote that the JS build didn't produce
for (const n of fs.readdirSync(path.join(pyApp, "mods", "nest")))
    if (!mine.has("mods/nest/" + n)) { console.log("ONLY PYTHON mods/nest/" + n); bad++; }
for (const n of fs.readdirSync(pyApp)) {
    if (!n.endsWith(".js") || mine.has(n)) continue;
    if (Buffer.compare(fs.readFileSync(path.join(pyApp, n)), fs.readFileSync(path.join(vanillaApp, n))) !== 0) {
        console.log("ONLY PYTHON " + n + " (changed by Python, untouched by JS)"); bad++;
    }
}
console.log(bad ? "PARITY FAILED: " + bad + " file(s) differ" : "PARITY OK: " + mine.size + " files byte-identical");
process.exit(bad ? 1 : 0);
