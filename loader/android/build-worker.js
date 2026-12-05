// Builds one mod selection for the Android loader, in a Web Worker so the page stays responsive.
// In:  { names, mods: { name: ArrayBuffer }, game: game.json }
// Out: { ok, log, applied, files: { name: Blob }, nest: { name: Blob }, index } or { ok: false, log }
"use strict";
importScripts("engine.js");
const E = self.NestEngine;

self.onmessage = async (e) => {
    const { names, mods, game } = e.data;
    try {
        const text = async (url) => {
            const r = await fetch(url);
            if (!r.ok) throw new Error(url + ": HTTP " + r.status);
            return E.decode(new Uint8Array(await r.arrayBuffer()));
        };
        // The game files as the APK has them, exactly the top-level .js list the Python patcher sees.
        const files = {};
        for (const n of game.files) files[n] = await text("../" + encodeURIComponent(n));
        const index = await text("index.orig.html");
        const r = E.buildCore({
            index: { app: index, backup: index },
            loadFiles: () => files,
            backupNames: [],
            names,
            hasMod: (n) => Object.prototype.hasOwnProperty.call(mods, n),
            readMod: (n, sig) => E.decode(new Uint8Array(mods[n]), { sig }),
            validate: true,
        });
        if (!r.ok) { self.postMessage({ ok: false, log: r.log }); return; }
        const out = { ok: true, applied: r.applied, log: r.log.filter((l) => !/^(OK|VALID) /.test(l)),
            files: {}, nest: {}, index: r.index };
        for (const n of r.writeBundles) out.files[n] = new Blob([r.files[n]], { type: "text/javascript" });
        for (const [n, s] of Object.entries(r.runtimeJs)) out.nest[n] = new Blob([s], { type: "text/javascript" });
        self.postMessage(out);
    } catch (err) {
        self.postMessage({ ok: false, log: ["Build crashed: " + (err && err.stack || err)] });
    }
};
