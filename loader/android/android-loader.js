// NestPatcher loader for the Android (Cordova) build of TiTS. See loader/DESIGN.md.
//
// make_apk.py puts this in assets/www/tn-loader/ and changes index.html so that, after cordova.js,
// it loads ui.js, engine.js and this file instead of the game's own scripts. This file then:
//   1. shows the mod list over the game's loading screen (mods bundled in the APK + imported ones),
//   2. builds the selection with engine.js in a Web Worker (cached in IndexedDB), and
//   3. starts the game: the game's scripts in their original order, patched ones from the build,
//      and lazily loaded area files (content_*.js) swapped for their patched copies too.
// "Play without mods" starts the original scripts. Nothing in the APK is changed at runtime.
(function () {
"use strict";
const BASE = "tn-loader/";
const STATE_KEY = "tn-loader.state";
const DB_NAME = "tn-loader";
const KEEP_BUILDS = 2;
const SKIP_SECONDS = 3;
const E = window.NestEngine;
const UI = window.NestUI;

// ---------------------------------------------------------------------------------------
// Storage: small state in localStorage, imported mods and builds in IndexedDB.
// ---------------------------------------------------------------------------------------
const loadState = () => { try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {}; } catch (e) { return {}; } };
const saveState = (s) => localStorage.setItem(STATE_KEY, JSON.stringify(s));

let dbPromise = null;
function db() {
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
            req.result.createObjectStore("imports", { keyPath: "name" });
            req.result.createObjectStore("builds", { keyPath: "key" });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    return dbPromise;
}
async function idb(store, mode, fn) {
    const d = await db();
    return new Promise((resolve, reject) => {
        const tx = d.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
}
const idbGet = (store, key) => idb(store, "readonly", (s) => s.get(key));
const idbAll = (store) => idb(store, "readonly", (s) => s.getAll());
const idbPut = (store, value) => idb(store, "readwrite", (s) => s.put(value));
const idbDelete = (store, key) => idb(store, "readwrite", (s) => s.delete(key));
const idbClear = (store) => idb(store, "readwrite", (s) => s.clear());

// ---------------------------------------------------------------------------------------
// Game and mods
// ---------------------------------------------------------------------------------------
let game = null;       // game.json written by make_apk.py: scripts, files, hashes
let bundled = null;    // mods/mods.json: { files: [...], enabled: bool }

async function fetchBytes(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ": HTTP " + r.status);
    return r.arrayBuffer();
}
const fetchText = async (url) => E.decode(new Uint8Array(await fetchBytes(url)));

const isModName = (n) => /\.(mod|js)$/i.test(n) && !n.startsWith("._");

// All mods: imported ones replace bundled ones with the same name.
async function modSources() {
    const imported = await idbAll("imports");
    const src = {};
    for (const n of bundled.files) src[n] = "in APK";
    let enabledText = null;
    for (const rec of imported) {
        if (rec.name.toLowerCase() === "enabled.txt") enabledText = E.decode(new Uint8Array(rec.data), { sig: true });
        else src[rec.name] = "imported";
    }
    if (enabledText === null && bundled.enabled) enabledText = E.decode(new Uint8Array(await fetchBytes(BASE + "mods/enabled.txt")), { sig: true });
    const files = Object.keys(src).filter(isModName).sort();
    return { files, src, enabledText: enabledText || "", imported: new Map(imported.map((r) => [r.name, r.data])) };
}

async function modBytes(mods, name) {
    if (mods.imported.has(name)) return mods.imported.get(name);
    return fetchBytes(BASE + "mods/" + encodeURIComponent(name));
}

function currentSelection(mods) {
    const st = loadState();
    const order = E.modOrder(mods.files, mods.enabledText);
    let chosen;
    if (Array.isArray(st.names)) chosen = new Set(st.names);
    else chosen = new Set(E.enabledNamesFromText(mods.enabledText, mods.files));
    // Core libraries are always on, even in a selection saved before they were locked.
    for (const n of E.coreFiles(mods.files)) chosen.add(n);
    return { order, selected: order.filter((n) => chosen.has(n)) };
}

async function sha256Hex(parts) {
    const enc = new TextEncoder();
    const bufs = parts.map((p) => (typeof p === "string" ? enc.encode(p) : new Uint8Array(p)));
    const all = new Uint8Array(bufs.reduce((n, b) => n + b.length, 0));
    let o = 0;
    for (const b of bufs) { all.set(b, o); o += b.length; }
    const d = new Uint8Array(await crypto.subtle.digest("SHA-256", all));
    return Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

let engineText = null;
async function cacheKey(mods, names) {
    if (engineText === null) engineText = await fetchText(BASE + "engine.js") + await fetchText(BASE + "build-worker.js");
    const parts = ["engine\n", engineText, "\ngame\n", JSON.stringify(game.hashes), "\n"];
    for (const n of names) { parts.push("mod " + n + "\n"); parts.push(await modBytes(mods, n)); }
    return sha256Hex(parts);
}

// ---------------------------------------------------------------------------------------
// Building (Web Worker) and the build cache
// ---------------------------------------------------------------------------------------
async function buildSelection(mods, names, key) {
    const have = await idbGet("builds", key);
    if (have) return have;
    const payload = {};
    for (const n of names) payload[n] = await modBytes(mods, n);
    const res = await new Promise((resolve) => {
        const w = new Worker(BASE + "build-worker.js");
        w.onmessage = (e) => { resolve(e.data); w.terminate(); };
        w.onerror = (e) => { resolve({ ok: false, log: ["Build crashed: " + (e.message || e)] }); w.terminate(); };
        w.postMessage({ names, mods: payload, game });
    });
    if (!res.ok) return res;
    const rec = { key, ok: true, names, applied: res.applied, files: res.files, nest: res.nest, index: res.index, used: Date.now() };
    await idbPut("builds", rec);
    // keep the newest few builds
    const all = (await idbAll("builds")).sort((a, b) => b.used - a.used);
    for (const old of all.slice(KEEP_BUILDS)) if (old.key !== key) await idbDelete("builds", old.key);
    return rec;
}

// ---------------------------------------------------------------------------------------
// Starting the game
// ---------------------------------------------------------------------------------------
const wwwBase = new URL(".", document.baseURI);
// "main.ee8ec2fc.js" for a top-level game file URL, else null.
function topName(url) {
    try {
        const u = new URL(url, document.baseURI);
        if (u.origin !== wwwBase.origin || !u.pathname.startsWith(wwwBase.pathname)) return null;
        const rest = decodeURIComponent(u.pathname.slice(wwwBase.pathname.length));
        return rest.includes("/") ? null : rest;
    } catch (e) { return null; }
}

// Webpack loads area files later by setting script.src: hand it the patched copy instead.
function hookLazyScripts(blobFor) {
    const desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, "src");
    Object.defineProperty(HTMLScriptElement.prototype, "src", {
        configurable: true, enumerable: desc.enumerable,
        get() { return desc.get.call(this); },
        set(v) { const n = topName(v); desc.set.call(this, (n && blobFor[n]) || v); },
    });
}

function loadScriptsInOrder(srcs) {
    for (const src of srcs) {
        const s = document.createElement("script");
        s.async = false;            // dynamic scripts with async=false run in insertion order
        s.src = src;
        document.head.appendChild(s);
    }
}

function play(build) {
    const overlay = document.getElementById("tn-loader");
    if (overlay) overlay.remove();
    const bar = document.getElementById("tn-skipbar");
    if (bar) bar.remove();
    if (!build) { loadScriptsInOrder(game.scripts); return; }
    const blobFor = {};
    for (const [n, blob] of Object.entries(build.files)) blobFor[n] = URL.createObjectURL(blob);
    const nestFor = {};
    for (const [n, blob] of Object.entries(build.nest)) nestFor[n] = URL.createObjectURL(blob);
    hookLazyScripts(blobFor);
    const doc = new DOMParser().parseFromString(build.index, "text/html");
    const srcs = [];
    for (const s of doc.querySelectorAll("script[src]")) {
        const src = s.getAttribute("src");
        const top = topName(src);
        if (top === "cordova.js") continue;                    // already running
        const nest = /^(?:\.\/)?mods\/nest\/([^/]+)$/.exec(src);
        srcs.push(nest ? nestFor[nest[1]] : (top && blobFor[top]) || src);
    }
    loadScriptsInOrder(srcs);
    idbPut("builds", Object.assign({}, build, { used: Date.now() })).catch(() => {});
}

// ---------------------------------------------------------------------------------------
// Importing mods: .mod / .js / enabled.txt files, or a .zip holding them
// ---------------------------------------------------------------------------------------
async function unzip(buf) {
    const dv = new DataView(buf);
    let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--)
        if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error("not a zip file");
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const out = [];
    const dec = new TextDecoder();
    for (let k = 0; k < count; k++) {
        if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("broken zip directory");
        const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
        const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
        const local = dv.getUint32(p + 42, true);
        const name = dec.decode(new Uint8Array(buf, p + 46, nlen));
        p += 46 + nlen + xlen + clen;
        if (name.endsWith("/")) continue;
        const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
        const data = new Uint8Array(buf, start, csize);
        out.push({ name, method, data });
    }
    const files = [];
    for (const f of out) {
        let bytes;
        if (f.method === 0) bytes = f.data.slice().buffer;
        else if (f.method === 8) bytes = await new Response(new Blob([f.data]).stream()
            .pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();
        else continue;
        files.push({ name: f.name, data: bytes });
    }
    return files;
}

async function importFiles(fileList) {
    const found = [];
    for (const file of fileList) {
        const buf = await file.arrayBuffer();
        if (/\.zip$/i.test(file.name)) {
            for (const f of await unzip(buf)) {
                if (/(^|\/)(backup|logs|guides|__MACOSX)\//i.test(f.name)) continue;
                found.push({ name: f.name.slice(f.name.lastIndexOf("/") + 1), data: f.data });
            }
        } else found.push({ name: file.name, data: buf });
    }
    const keep = found.filter((f) => isModName(f.name) || f.name.toLowerCase() === "enabled.txt");
    const seen = new Set();
    const st = loadState();
    let enabled = false;
    for (const f of keep) {
        if (seen.has(f.name)) continue;
        seen.add(f.name);
        if (f.name.toLowerCase() === "enabled.txt") { enabled = true; await idbPut("imports", { name: "enabled.txt", data: f.data }); continue; }
        await idbPut("imports", { name: f.name, data: f.data, added: Date.now() });
    }
    if (enabled) delete st.names;                       // a new enabled.txt decides the ticks
    else if (Array.isArray(st.names)) st.names = Array.from(new Set(st.names.concat([...seen])));
    saveState(st);
    return { count: seen.size, enabled };
}

// ---------------------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------------------
function overlay(html) {
    let el = document.getElementById("tn-loader");
    if (!el) {
        const style = document.createElement("style");
        style.textContent = UI.STYLE;
        document.head.appendChild(style);
        el = document.createElement("div");
        el.id = "tn-loader";
        document.body.appendChild(el);
    }
    el.innerHTML = html;
    return el;
}

// The descriptions the search box also matches (the top of each mod file), read after the list is
// up so it shows at once; the search re-runs when they arrive.
let aboutRun = 0;
async function fillAbout(mods, el) {
    const run = ++aboutRun;
    const live = () => run === aboutRun && el.isConnected;
    const queue = mods.files.slice();
    const about = {};
    const worker = async () => {
        while (queue.length && live()) {
            const n = queue.shift();
            try {
                const bytes = new Uint8Array(await modBytes(mods, n));
                about[n] = UI.aboutOf(n, E.decode(bytes.subarray(0, 4000), { sig: true }));
            } catch (e) { about[n] = ""; }
        }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (!live()) return;
    const base = (n) => n.replace(/\.(mod|js)$/i, "");
    el.querySelectorAll("tr[data-b]").forEach((tr) => {
        tr.dataset.about = mods.files.filter((n) => base(n) === tr.dataset.b).map((n) => about[n]).filter(Boolean).join(" ");
    });
    el.dispatchEvent(new Event("tn-about"));
}

async function showList(message) {
    const mods = await modSources();
    const { order, selected } = currentSelection(mods);
    const nImported = [...mods.imported.keys()].length;
    const body = UI.pageHtml({
        files: mods.files, selected, order, skip: !!loadState().skip, core: E.coreFiles(mods.files),
        sources: Object.fromEntries(Object.entries(mods.src).filter(([, v]) => v === "imported")),
        skipHelp: "Next time the game starts with this selection after a " + SKIP_SECONDS + "-second countdown you can tap to come back here.",
        extraButtons: '<button type="button" id="tn-import">Import mods</button>' +
            (nImported ? '<button type="button" id="tn-clear">Remove imported mods (' + nImported + ")</button>" : "") +
            '<button type="button" id="tn-reset">Reset ticks</button>' +
            '<input type="file" id="tn-file" multiple style="display:none">',
        notes: [
            (message ? "<b>" + UI.esc(message) + "</b>" : ""),
            "Mods are applied when the game starts; the app itself is not changed. " + mods.files.length + " mod files (" +
                bundled.files.length + " came with this APK" + (nImported ? ", " + nImported + " imported" : "") + "), " +
                selected.length + " selected.",
            "Import mods adds .mod and .js files, an enabled.txt, or a mod pack .zip (for example from Downloads). Imported files replace ones with the same name.",
            "A new selection takes a minute or two to build the first time on a phone; after that it starts quickly.",
        ].filter(Boolean),
    });
    const el = overlay('<form>' + body + "</form>");
    UI.wire(document, { onPlay: (choice) => onPlay(mods, choice) });
    fillAbout(mods, el);
    const fileInput = el.querySelector("#tn-file");
    el.querySelector("#tn-import").onclick = () => fileInput.click();
    fileInput.onchange = async () => {
        try {
            const r = await importFiles(fileInput.files);
            showList("Imported " + r.count + " file(s)" + (r.enabled ? ", including enabled.txt" : "") + ".");
        } catch (err) { showList("Import failed: " + (err && err.message || err)); }
    };
    const clear = el.querySelector("#tn-clear");
    if (clear) clear.onclick = async () => { await idbClear("imports"); const s = loadState(); delete s.names; saveState(s); showList("Imported mods removed."); };
    el.querySelector("#tn-reset").onclick = () => { const s = loadState(); delete s.names; saveState(s); showList("Ticks reset to enabled.txt."); };
}

function showError(log) {
    const important = log.filter((l) => /STOP|MISS|INVALID|Missing|crash/i.test(l));
    overlay("<main><h1>These mods could not be applied</h1>" +
        '<p class="note">Nothing was changed. Usually a mod is for another game version, or two mods change the same code.</p>' +
        "<pre>" + UI.esc((important.length ? important : log.slice(-30)).join("\n")) + "</pre>" +
        '<button type="button" id="tn-back">Back to the mod list</button></main>');
    document.getElementById("tn-back").onclick = () => showList();
}

async function onPlay(mods, choice) {
    const st = loadState();
    if (choice.vanilla) { play(null); return; }
    const order = E.modOrder(mods.files, mods.enabledText);
    const pos = new Map(order.map((n, i) => [n, i]));
    const names = E.withCore([...new Set(choice.names)], mods.files).sort((a, b) => pos.get(a) - pos.get(b));
    saveState(Object.assign(st, { names, skip: choice.skip }));
    const t0 = Date.now();
    const note = document.getElementById("tn-busy-note");
    const tick = setInterval(() => { if (note) note.textContent = Math.round((Date.now() - t0) / 1000) + " s"; }, 1000);
    let build;
    try {
        build = await buildSelection(mods, names, await cacheKey(mods, names));
    } catch (err) {
        build = { ok: false, log: ["Build crashed: " + (err && err.stack || err)] };
    } finally { clearInterval(tick); }
    if (!build.ok) return showError(build.log || []);
    play(build);
}

// "Start directly": a short countdown that can be tapped to show the list instead.
function countdown(build) {
    const style = document.createElement("style");
    style.textContent = UI.STYLE;
    document.head.appendChild(style);
    const bar = document.createElement("div");
    bar.id = "tn-skipbar";
    bar.innerHTML = '<span id="tn-skiptext"></span><button type="button">Change mods</button>';
    document.body.appendChild(bar);
    let left = SKIP_SECONDS;
    const text = bar.querySelector("#tn-skiptext");
    const show = () => { text.textContent = "Starting with your mods in " + left + "..."; };
    show();
    const timer = setInterval(() => { left--; if (left <= 0) { clearInterval(timer); play(build); } else show(); }, 1000);
    bar.querySelector("button").onclick = () => { clearInterval(timer); bar.remove(); showList(); };
}

async function start() {
    try {
        game = JSON.parse(await fetchText(BASE + "game.json"));
        bundled = JSON.parse(await fetchText(BASE + "mods/mods.json"));
        const st = loadState();
        if (st.skip) {
            const mods = await modSources();
            const { selected } = currentSelection(mods);
            const build = selected.length && await idbGet("builds", await cacheKey(mods, selected));
            if (build) return countdown(build);
        }
        await showList();
    } catch (err) {
        console.error("[tn-loader]", err);
        overlay('<main><h1>The mod loader could not start</h1><pre>' + UI.esc(err && err.stack || err) + "</pre>" +
            '<button type="button" id="tn-plain">Play without mods</button></main>');
        document.getElementById("tn-plain").onclick = () => play(null);
    }
}

window.NestLoader = { start, play, showList, importFiles, unzip };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
else start();
})();
