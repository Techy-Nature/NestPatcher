// Builds the mods into a game folder snapshot, off the page's thread (the engine's build() on an
// in-memory copy of the files the page read from the picked folders).
// In:  { app, mods, validate, files: { path: Uint8Array }, dirs: { path: [names] } }
// Out: { ok, result } (the engine's build result) or { ok: false, log }
"use strict";
importScripts("tn-loader/engine.js");
const E = self.NestEngine;

function memFs(files, dirs) {
    const join = (...parts) => parts.join("/").replace(/\/+/g, "/");
    const nope = () => { throw new Error("read-only snapshot"); };
    return {
        exists: (p) => p in files || p in dirs, isFile: (p) => p in files, isDir: (p) => p in dirs,
        list: (p) => { if (!(p in dirs)) throw new Error(p + ": no such folder"); return dirs[p].slice(); },
        read: (p) => { if (!(p in files)) throw new Error(p + ": not found"); return files[p]; },
        write: nope, remove: nope, removeTree: nope, mkdirs: nope, copy: nope, rename: nope,
        join, dirname: (p) => p.replace(/\/[^/]*$/, "") || "/",
    };
}

self.onmessage = (e) => {
    const { app, mods, validate, files, dirs } = e.data;
    const log = [];
    try {
        const result = E.build({ app, mods, validate, log, fs: memFs(files, dirs) });
        self.postMessage({ ok: true, result });
    } catch (err) {
        log.push("Build crashed: " + (err && err.stack || err));
        self.postMessage({ ok: false, log });
    }
};
