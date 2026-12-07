// Builds one mod selection with engine.js and stores the result in the loader's cache.
// Runs in a worker thread so the Electron main process (and the game window) stays responsive.
"use strict";
const fs = require("fs");
const path = require("path");
const { parentPort, workerData } = require("worker_threads");
const engine = require("./engine");

const { app, mods, names, dir, modPaths } = workerData;
const t0 = Date.now();
// modPaths: { name: full path } for mods that aren't in the mods folder (imported ones).
const paths = modPaths || {};
const r = engine.build({ app, mods, names,
    modPath: (n) => (Object.prototype.hasOwnProperty.call(paths, n) ? paths[n] : null) });
if (!r.ok) {
    parentPort.postMessage({ ok: false, log: r.log });
} else {
    const tmp = dir + ".tmp-" + process.pid + "-" + Date.now();
    fs.mkdirSync(path.join(tmp, "bundles"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "nest"), { recursive: true });
    for (const n of r.writeBundles) fs.writeFileSync(path.join(tmp, "bundles", n), r.files[n], "utf8");
    for (const [n, s] of Object.entries(r.runtimeJs)) fs.writeFileSync(path.join(tmp, "nest", n), s, "utf8");
    fs.writeFileSync(path.join(tmp, "index.html"), r.index, "utf8");
    const meta = { names, applied: r.applied, bundles: r.writeBundles, nest: Object.keys(r.runtimeJs),
        ms: Date.now() - t0, created: new Date().toISOString() };
    fs.writeFileSync(path.join(tmp, "meta.json"), JSON.stringify(meta, null, 1));
    fs.rmSync(dir, { recursive: true, force: true });
    fs.renameSync(tmp, dir);                   // a cache entry appears complete or not at all
    parentPort.postMessage({ ok: true, applied: r.applied, ms: meta.ms });
}
