// Proof of concept, see loader/DESIGN.md. To try it on a COPY of the game: copy this file to
// resources/app/tn-loader/loader.js and set "main": "tn-loader/loader.js" in resources/app/package.json.
// It applies one test replacement; the real loader will use engine.js.
// TN in-memory loader — proof of concept.
// package.json "main" points here. Runs the game's own main.js (patched in memory),
// takes over the game's tits:// handler, shows a selection page in the game window,
// then serves patched game files from memory. Nothing in the game folder is modified.
"use strict";
const path = require("path");
const fs = require("fs");
const Module = require("module");
const { app, session } = require("electron");

const APP = path.join(__dirname, "..");            // resources/app
const GAME_MAIN = path.join(APP, "main.js");
const state = { selected: false, mode: null, patched: new Map(), report: [], mainPatched: false };

const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp",
    ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".woff": "font/woff",
    ".woff2": "font/woff2", ".ttf": "font/ttf", ".ico": "image/x-icon" };
const mime = (p) => MIME[path.extname(p).toLowerCase()] || "application/octet-stream";

// --- the one known patch for the PoC (stands in for the .mod engine) --------------------
function replaceOnce(text, find, repl, file) {
    const n = text.split(find).length - 1;
    state.report.push({ file, find, count: n, ok: n === 1 });
    return n === 1 ? text.replace(find, () => repl) : text;
}
function buildPatched() {
    const t0 = Date.now();
    const bundle = fs.readdirSync(APP).find((f) => /^main\.[0-9a-f]+\.js$/.test(f));
    let src = fs.readFileSync(path.join(APP, bundle), "utf8");
    src = replaceOnce(src, "window.appearance=",
        'window.__tnLoaderPoC={by:"tn-loader",bundle:"' + bundle + '"},window.appearance=', bundle);
    state.patched.set("/" + bundle, Buffer.from(src, "utf8"));
    return Date.now() - t0;
}

// --- selection page, served as tits://titsapp/index.html until a choice is made -----------
// No fetch(): the game registers tits:// without supportFetchAPI, and the loader leaves the game's
// settings alone. The page navigates instead; the loader fills in the status when serving it.
function selectHtml() {
    const esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
    return `<!doctype html><html><head><meta charset="utf-8"><title>TiTS - mod loader</title>
<style>body{background:#2C3649;color:#eee;font:16px sans-serif;margin:3em}
a.b{display:inline-block;font-size:18px;padding:.6em 1.4em;margin-right:1em;background:#8d31b0;color:#fff;text-decoration:none;border-radius:4px}
#st{margin-top:1.5em;opacity:.8}</style></head>
<body><h1>TiTS mod loader (proof of concept)</h1>
<p>Patches are applied in memory; the game folder is not modified.</p>
<a class="b" id="patched" href="/__loader/play?mode=patched">Play with patches</a>
<a class="b" id="vanilla" href="/__loader/play?mode=vanilla">Play vanilla</a>
<div id="st">Electron ${esc(process.versions.electron)}, game main.js patched in memory: ${state.mainPatched}</div>
</body></html>`;
}

function json(cb, obj) { sendBuf(cb, "application/json", Buffer.from(JSON.stringify(obj))); }
function sendBuf(cb, type, buf) {
    const { Readable } = require("stream");
    cb({ statusCode: 200, headers: { "Content-Type": type, "Cache-Control": "no-store" }, data: Readable.from([buf]) });
}
function api(p, u, cb) {
    if (p === "/__loader/status") return json(cb, { selected: state.selected, mode: state.mode,
        mainPatched: state.mainPatched, electron: process.versions.electron, ms: state.ms, report: state.report });
    if (p === "/__loader/play") {
        const mode = u.searchParams.get("mode") === "vanilla" ? "vanilla" : "patched";
        const ms = mode === "patched" ? buildPatched() : 0;
        state.selected = true; state.mode = mode; state.ms = ms;
        // hand the window over to the game
        return sendBuf(cb, "text/html", Buffer.from('<!doctype html><meta charset="utf-8"><body style="background:#2C3649">' +
            '<script>location.replace("/index.html")</script>'));
    }
    cb({ statusCode: 404, data: require("stream").Readable.from([]) });
}

// --- take over the game's tits:// handler -----------------------------------------------
// electron.protocol is a proxy onto session.defaultSession.protocol, which only exists once the
// app is ready. This whenReady callback is registered before the game's own, so it runs first.
app.whenReady().then(() => {
    const sp = session.defaultSession.protocol;
    const realRegisterFile = sp.registerFileProtocol;
    sp.registerFileProtocol = function (scheme, gameHandler) {
        if (scheme !== "tits") return realRegisterFile.call(sp, scheme, gameHandler);
        return sp.registerStreamProtocol(scheme, (req, cb) => {
            const u = new URL(req.url);
            let p = path.posix.normalize(decodeURIComponent(u.pathname));
            if (p === "/") p = "/index.html";
            if (p.startsWith("/__loader/")) return api(p, u, cb);
            if (!state.selected && p === "/index.html") return sendBuf(cb, "text/html", Buffer.from(selectHtml()));
            if (state.patched.has(p)) return sendBuf(cb, mime(p), state.patched.get(p));
            // everything else: the game's own handler resolves the path, the loader streams the file
            gameHandler(req, (r) => {
                const fp = typeof r === "string" ? r : r && r.path;
                fs.stat(fp || "", (err, st) => {
                    if (err || !st.isFile()) return cb({ statusCode: 404, data: require("stream").Readable.from([]) });
                    cb({ statusCode: 200, headers: { "Content-Type": mime(fp), "Content-Length": String(st.size) },
                        data: fs.createReadStream(fp) });
                });
            });
        });
    };
});

// --- run the game's main.js, patched in memory, as its own module -------------------------
let mainSrc = fs.readFileSync(GAME_MAIN, "utf8");
mainSrc = replaceOnce(mainSrc, 'const PROTO_SCHEME = "tits";',
    'const PROTO_SCHEME = "tits"; global.__tnLoaderMainPatched = true;', "main.js");
const m = new Module(GAME_MAIN, module);
m.filename = GAME_MAIN;
m.paths = Module._nodeModulePaths(APP);
require.cache[GAME_MAIN] = m;
m._compile(mainSrc, GAME_MAIN);
state.mainPatched = global.__tnLoaderMainPatched === true;
