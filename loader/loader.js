// NestPatcher in-memory loader for TiTS (Electron). See loader/DESIGN.md.
//
// Installed as resources/app/tn-loader/ with package.json "main": "tn-loader/loader.js"
// (node loader/install.js does that). On start it:
//   1. hooks the game's tits:// file handler,
//   2. runs the game's main.js (from the cached build of the last selection, else the clean copy),
//   3. shows a mod selection page in the game window,
//   4. builds the selection with engine.js in a worker (cached by content), and
//   5. serves the patched files from that build; everything else comes from the game folder.
// No file in the game folder is changed. The cache lives in <userData>/tn-loader/.
"use strict";
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const Module = require("module");
const { Readable } = require("stream");
const { Worker } = require("worker_threads");
const { app, session, dialog } = require("electron");
const engine = require("./engine");
const UI = require("./ui");

const HERE = __dirname;
const APP = path.join(HERE, "..");                                   // resources/app
const CONFIG = readJson(path.join(HERE, "config.json")) || {};
const GAME_MAIN = path.join(APP, CONFIG.originalMain || "main.js");
// Paths in config.json (and TN_LOADER_MODS) may be relative: they resolve against resources/app, like
// originalMain. install.js writes a relative mods path when it can, so the game folder keeps working
// when it is moved or mounted somewhere else (e.g. over sshfs at a different path).
const MODS = path.resolve(APP, process.env.TN_LOADER_MODS || CONFIG.mods || path.join("..", "..", "nestmods"));
const BACKUP = path.join(MODS, "backup");
const DATA = path.join(app.getPath("userData"), "tn-loader");
const CACHE = path.join(DATA, "cache");
const STATE_FILE = path.join(DATA, "state.json");
const KEEP_BUILDS = 4;
const ENGINE_ID = sha(fs.readFileSync(path.join(HERE, "engine.js")) + fs.readFileSync(path.join(HERE, "build-worker.js")));   // ui.js is not part of a build

const MIME = { ".html": "text/html", ".htm": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
    ".json": "application/json", ".css": "text/css", ".txt": "text/plain", ".xml": "application/xml",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
    ".svg": "image/svg+xml", ".ico": "image/x-icon", ".bmp": "image/bmp", ".avif": "image/avif",
    ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".oga": "audio/ogg", ".opus": "audio/ogg", ".wav": "audio/wav",
    ".m4a": "audio/mp4", ".flac": "audio/flac", ".mp4": "video/mp4", ".webm": "video/webm",
    ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".wasm": "application/wasm" };
const mime = (p) => MIME[path.extname(p).toLowerCase()] || "application/octet-stream";

function readJson(p) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return null; } }
function sha(data) { return crypto.createHash("sha256").update(data).digest("hex"); }
const esc = UI.esc;
const exists = (p) => { try { fs.statSync(p); return true; } catch (e) { return false; } };

// ---------------------------------------------------------------------------------------
// Mods, selection and cache keys
// ---------------------------------------------------------------------------------------
function modFiles() {
    try {
        return fs.readdirSync(MODS).filter((n) => /\.(mod|js)$/i.test(n) && !n.startsWith("._")
            && fs.statSync(path.join(MODS, n)).isFile()).sort();
    } catch (e) { return []; }
}

function loadState() { return readJson(STATE_FILE) || {}; }
function saveState(s) { fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(STATE_FILE, JSON.stringify(s, null, 1)); }

// The order mods are applied in (enabled.txt order; see engine.modOrder).
function canonicalOrder() {
    let text = "";
    try { text = engine.decode(fs.readFileSync(path.join(MODS, "enabled.txt")), { sig: true }); } catch (e) { /* none */ }
    return engine.modOrder(modFiles(), text);
}

// The selected files, in canonical order: the last selection made here, else enabled.txt.
function initialSelection() {
    const st = loadState();
    let chosen;
    if (Array.isArray(st.names)) chosen = new Set(st.names);
    else { try { chosen = new Set(engine.enabledNames(MODS)); } catch (e) { chosen = new Set(); } }
    return canonicalOrder().filter((n) => chosen.has(n));
}

// The clean file the engine would start from for a game file: the patcher's backup if any.
const baseline = (name) => (exists(path.join(BACKUP, name)) ? path.join(BACKUP, name) : path.join(APP, name));

// Content key of a build: engine version, game files (name/size/time of the clean copies),
// and the selected mod files' contents in order.
function cacheKey(names) {
    const h = crypto.createHash("sha256");
    h.update("engine " + ENGINE_ID + "\n");
    const gameFiles = fs.readdirSync(APP).filter((n) => n.endsWith(".js") && !n.startsWith("._")).sort();
    for (const n of gameFiles.concat(["index.html"])) {
        const p = baseline(n);
        try { const st = fs.statSync(p); h.update("game " + n + " " + st.size + " " + st.mtimeMs + "\n"); }
        catch (e) { h.update("game " + n + " missing\n"); }
    }
    for (const n of names) { h.update("mod " + n + "\n"); h.update(fs.readFileSync(path.join(MODS, n))); }
    return h.digest("hex").slice(0, 24);
}

const cacheDir = (key) => path.join(CACHE, key);
const cached = (key) => exists(path.join(cacheDir(key), "meta.json"));

function pruneCache(keep) {
    let dirs;
    try { dirs = fs.readdirSync(CACHE); } catch (e) { return; }
    const entries = dirs.map((d) => {
        const meta = path.join(CACHE, d, "meta.json");
        return { d, t: exists(meta) ? fs.statSync(meta).mtimeMs : 0 };
    }).sort((a, b) => b.t - a.t);
    for (const { d } of entries.slice(KEEP_BUILDS)) if (d !== keep) fs.rmSync(path.join(CACHE, d), { recursive: true, force: true });
}

const building = new Map();          // key -> Promise of the worker's result
function buildSelection(names, key) {
    if (cached(key)) return Promise.resolve({ ok: true, cached: true });
    if (building.has(key)) return building.get(key);
    fs.mkdirSync(CACHE, { recursive: true });
    const job = new Promise((resolve) => {
        const w = new Worker(path.join(HERE, "build-worker.js"),
            { workerData: { app: APP, mods: MODS, names, dir: cacheDir(key) } });
        w.once("message", resolve);
        w.once("error", (err) => resolve({ ok: false, log: ["Build crashed: " + (err && err.stack || err)] }));
        w.once("exit", (code) => resolve({ ok: false, log: ["Build stopped (exit " + code + ")"] }));
    }).finally(() => building.delete(key));
    building.set(key, job);
    return job;
}

// ---------------------------------------------------------------------------------------
// What gets served
// ---------------------------------------------------------------------------------------
const state = { selected: false, mode: null, key: null, served: new Map(), mainFrom: "", mainKey: null, startedKey: null };

function useBuild(key) {
    const dir = cacheDir(key);
    const meta = readJson(path.join(dir, "meta.json"));
    const served = new Map();
    for (const n of meta.bundles) served.set("/" + n, path.join(dir, "bundles", n));
    for (const n of meta.nest) served.set("/mods/nest/" + n, path.join(dir, "nest", n));
    served.set("/index.html", path.join(dir, "index.html"));
    state.served = served;
    state.key = key;
    state.selected = true;
    fs.utimesSync(path.join(dir, "meta.json"), new Date(), new Date());   // most recently used
    return meta;
}

function hdr(req, name) {
    const h = req.headers || {};
    for (const k of Object.keys(h)) if (k.toLowerCase() === name) return h[k];
    return undefined;
}

// A file response with Range support (audio/video seeking).
function fileResponse(fp, rangeHeader, done) {
    fs.stat(fp, (err, st) => {
        if (err || !st.isFile()) return done({ statusCode: 404, data: Readable.from([]) });
        const type = mime(fp);
        const m = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader || "");
        if (m && (m[1] || m[2])) {
            let start, end;
            if (m[1] === "") { start = Math.max(0, st.size - Number(m[2])); end = st.size - 1; }
            else { start = Number(m[1]); end = m[2] === "" ? st.size - 1 : Math.min(Number(m[2]), st.size - 1); }
            if (start > end || start >= st.size)
                return done({ statusCode: 416, headers: { "Content-Range": "bytes */" + st.size }, data: Readable.from([]) });
            return done({ statusCode: 206, data: fs.createReadStream(fp, { start, end }), headers: {
                "Content-Type": type, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes",
                "Content-Range": "bytes " + start + "-" + end + "/" + st.size } });
        }
        done({ statusCode: 200, data: fs.createReadStream(fp), headers: {
            "Content-Type": type, "Content-Length": String(st.size), "Accept-Ranges": "bytes" } });
    });
}

const html = (body) => ({ statusCode: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    data: Readable.from([Buffer.from(body, "utf8")]) });
const jsonRes = (obj) => ({ statusCode: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    data: Readable.from([Buffer.from(JSON.stringify(obj), "utf8")]) });
const toGame = () => html('<!doctype html><meta charset="utf-8"><body style="background:#2C3649">' +
    '<script>location.replace("/index.html")</script>');

// The mod list again, from inside the game (Ctrl+Shift+M). The game blocks leaving its page;
// the loader lets this one navigation through after asking, since unsaved progress is lost.
const LIST_KEY = { control: true, shift: true, key: "m" };
const LIST_KEY_LABEL = "Ctrl+Shift+M";
function openListFrom(wc) {
    const win = require("electron").BrowserWindow.fromWebContents(wc);
    dialog.showMessageBox(win, { type: "question", buttons: ["Open the mod list", "Cancel"], defaultId: 1, cancelId: 1,
        title: "Mods", message: "Open the mod list?", detail: "Anything not saved in the game is lost." })
        .then(({ response }) => {
            if (response !== 0 || wc.isDestroyed()) return;
            const allow = (e) => e.preventDefault();
            wc.on("will-prevent-unload", allow);
            state.selected = false;
            wc.loadURL("tits://titsapp/__loader/select").finally(() => wc.removeListener("will-prevent-unload", allow));
        });
}
app.on("web-contents-created", (e, wc) => {
    wc.on("before-input-event", (ev, input) => {
        if (input.type === "keyDown" && !!input.control === LIST_KEY.control && !!input.shift === LIST_KEY.shift
            && String(input.key).toLowerCase() === LIST_KEY.key && !input.alt && !input.meta) {
            ev.preventDefault();
            if (state.selected) openListFrom(wc);
        }
    });
});

// Routes owned by the loader. Returns a response object, or null to let the game handle it.
async function route(p, u, req) {
    if (p === "/__loader/status") return jsonRes({ selected: state.selected, mode: state.mode, key: state.key,
        mainFrom: state.mainFrom, mainKey: state.mainKey, mods: MODS, cache: CACHE, served: [...state.served.keys()] });
    if (p === "/__loader/play") {
        const vanilla = u.searchParams.has("vanilla");
        const names = vanilla ? [] : u.searchParams.getAll("m");
        const have = new Set(modFiles());
        const missing = names.filter((n) => !have.has(n));
        if (missing.length) return html(errorPage(["STOP: Missing mod files: " + missing.join(", ")]));
        const pos = new Map(canonicalOrder().map((n, i) => [n, i]));
        names.sort((a, b) => pos.get(a) - pos.get(b));
        const key = cacheKey(names);
        const res = await buildSelection(names, key);
        if (!res.ok) return html(errorPage(res.log || []));
        useBuild(key);
        state.mode = vanilla ? "vanilla" : "mods";
        if (!vanilla) saveState(Object.assign(loadState(), { names, key, skip: u.searchParams.get("skip") === "1" }));
        pruneCache(key);
        return toGame();
    }
    if (p === "/__loader/reset") { const s = loadState(); delete s.names; delete s.key; delete s.skip; saveState(s); return html(selectPage()); }
    if (p === "/__loader/select" || (!state.selected && p === "/index.html")) {
        state.selected = false;
        return html(selectPage());
    }
    if (state.served.has(p)) return { file: state.served.get(p) };
    return null;
}

// ---------------------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------------------
function selectPage() {
    const files = modFiles();
    const selected = initialSelection();
    const lastKey = selected.length ? cacheKey(selected) : null;
    const ready = lastKey && cached(lastKey);
    const mainNote = state.mainFrom === "cache"
        ? "This start runs main.js from your last selection's build."
        : "This start runs the clean main.js (no build of your last selection yet).";
    const body = UI.pageHtml({
        files, selected, order: canonicalOrder(), skip: !!loadState().skip,
        skipHelp: "Next time the game starts with this selection without showing this list. " + LIST_KEY_LABEL +
            " in the game brings the list back.",
        extraButtons: '<a class="btn" href="/__loader/reset">Reset to enabled.txt</a>',
        notes: [
            "Mods are applied in memory; the game folder is not changed. Mods folder: " + esc(MODS),
            files.length + " mod files, " + selected.length + " selected. " + (ready
                ? "Your last selection is built and starts instantly."
                : "A new selection takes about 20 seconds to build the first time; after that it starts instantly."),
            esc(mainNote) + " Changes to mods that patch main.js (the launcher part, e.g. DevTools) take effect on the next start.",
            "In the game, " + LIST_KEY_LABEL + " brings this list back (unsaved progress is lost).",
        ],
    });
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TiTS - mods</title><style>body{margin:0;background:#2C3649}${UI.STYLE}</style></head><body>
<div id="tn-loader"><form action="/__loader/play" method="get">${body}</form></div>
<script>(${UI.wire.toString()})(document, {});</script></body></html>`;
}

function errorPage(log) {
    const important = log.filter((l) => /STOP|MISS|INVALID|Missing|crash|stopped/i.test(l));
    return `<!doctype html><html><head><meta charset="utf-8"><title>TiTS - mods</title>
<style>body{margin:0;background:#2C3649}${UI.STYLE}</style></head><body><div id="tn-loader"><main>
<h1>These mods could not be applied</h1>
<p class="note">Nothing was changed. Usually a mod is for another game version, or two mods change the same code.</p>
<pre>${esc((important.length ? important : log.slice(-30)).join("\n"))}</pre>
<a class="btn" href="/__loader/select">Back to the mod list</a></main></div></body></html>`;
}

// ---------------------------------------------------------------------------------------
// Hook the game's tits:// handler. electron.protocol is a proxy onto
// session.defaultSession.protocol, which exists only once the app is ready; this whenReady
// callback is registered before the game's own, so it runs first.
// ---------------------------------------------------------------------------------------
app.whenReady().then(() => {
    const sp = session.defaultSession.protocol;
    const realRegisterFile = sp.registerFileProtocol;
    sp.registerFileProtocol = function (scheme, gameHandler) {
        if (scheme !== "tits") return realRegisterFile.call(sp, scheme, gameHandler);
        return sp.registerStreamProtocol(scheme, (req, cb) => {
            const u = new URL(req.url);
            let p = path.posix.normalize(decodeURIComponent(u.pathname));
            if (p === "/") p = "/index.html";
            route(p, u, req).then((res) => {
                if (res && res.file) return fileResponse(res.file, hdr(req, "range"), cb);
                if (res) return cb(res);
                gameHandler(req, (r) => {
                    const fp = typeof r === "string" ? r : r && r.path;
                    fileResponse(fp || "", hdr(req, "range"), cb);
                });
            }, (err) => cb(html("<pre>" + esc(err && err.stack || err) + "</pre>")));
        });
    };
    // Electron 25+ games register with protocol.handle(scheme, request => Response). Not tested
    // (TiTS ships Electron 17); kept so a game update doesn't silently bypass the loader.
    if (typeof sp.handle === "function") {
        const realHandle = sp.handle;
        sp.handle = function (scheme, gameHandler) {
            if (scheme !== "tits") return realHandle.call(sp, scheme, gameHandler);
            return realHandle.call(sp, scheme, async (request) => {
                const u = new URL(request.url);
                let p = path.posix.normalize(decodeURIComponent(u.pathname));
                if (p === "/") p = "/index.html";
                const res = await route(p, u, { headers: Object.fromEntries(request.headers) });
                if (!res) return gameHandler(request);
                if (res.file) return new Response(fs.readFileSync(res.file), { headers: { "Content-Type": mime(res.file) } });
                const chunks = []; for await (const c of res.data) chunks.push(c);
                return new Response(Buffer.concat(chunks), { status: res.statusCode, headers: res.headers });
            });
        };
    }
});

// ---------------------------------------------------------------------------------------
// Run the game's main.js: from the cached build of the last selection when it is current
// (mods can patch main.js), else the clean copy. Run as the real module so __dirname etc. hold.
// ---------------------------------------------------------------------------------------
let mainSource = null;
try {
    const names = initialSelection();
    const key = names.length ? cacheKey(names) : null;
    const built = key && path.join(cacheDir(key), "bundles", path.basename(GAME_MAIN));
    if (built && cached(key) && exists(built)) {
        mainSource = fs.readFileSync(built, "utf8");
        state.mainFrom = "cache";
        state.mainKey = key;
    }
} catch (e) { console.error("[tn-loader] could not use the cached main.js:", e); }
if (mainSource === null) {
    mainSource = fs.readFileSync(baseline(path.basename(GAME_MAIN)), "utf8");
    state.mainFrom = "clean";
}
// "Start directly": the last selection is built and current, so serve it from the start.
// --tn-mods on the command line shows the list anyway.
try {
    const st = loadState();
    if (st.skip && state.mainFrom === "cache" && !app.commandLine.hasSwitch("tn-mods")) {
        useBuild(state.mainKey);
        state.mode = "mods";
    }
} catch (e) { console.error("[tn-loader] could not start the last selection directly:", e); }

const gameModule = new Module(GAME_MAIN, module);
gameModule.filename = GAME_MAIN;
gameModule.paths = Module._nodeModulePaths(APP);
require.cache[GAME_MAIN] = gameModule;
gameModule._compile(mainSource, GAME_MAIN);
