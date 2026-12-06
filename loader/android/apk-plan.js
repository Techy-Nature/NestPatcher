// What goes into a modded TiTS APK, worked out from plain data. Shared by make_apk.js (desktop)
// and the NestPatcher Android app (WebView), which do the zip and signing work themselves.
// Load with require() or as a plain <script> (window.NestApkPlan).
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory();
    else root.NestApkPlan = factory();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

const WWW = "assets/www/";
const LOADER_DIR = WWW + "tn-loader/";
// The old signature; the new APK gets its own.
const SIGNATURE_FILES = /^META-INF\/([^/]+\.(SF|RSA|DSA|EC)|MANIFEST\.MF)$/i;
// The loader's own files: [name inside tn-loader/, folder in the repository (loader/...)].
const LOADER_FILES = [["engine.js", ""], ["ui.js", ""], ["android-loader.js", "android/"], ["build-worker.js", "android/"]];

class PlanError extends Error {}
const die = (msg) => { throw new PlanError(msg); };

const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// The game: which scripts index.html starts, and the new index.html
const SCRIPT_TAG = /<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/gi;

function topName(src) {
    const s = src.startsWith("./") ? src.slice(2) : src;
    return !s.includes("/") && s.endsWith(".js") ? s : null;
}

// Remove the game's own <script src> tags (the loader starts them later) and load the loader
// right after cordova.js. Returns [new index, the removed scripts' src values in order].
function rewriteIndex(index, topFiles) {
    const removed = [];
    let html = index.replace(SCRIPT_TAG, (tag, src) => {
        const name = topName(src);
        if (name && name !== "cordova.js" && topFiles.has(name)) { removed.push(src); return ""; }
        return tag;
    });
    if (!removed.length) die("index.html loads none of the game's scripts; is this a TiTS APK?");
    const tags = ["ui.js", "engine.js", "android-loader.js"].map((n) => '<script src="tn-loader/' + n + '"></script>').join("");
    const m = /<script\b[^>]*\bsrc="(?:\.\/)?cordova\.js"[^>]*>\s*<\/script>/i.exec(html);
    if (m) html = html.slice(0, m.index + m[0].length) + tags + html.slice(m.index + m[0].length);
    else html = html.replace("</head>", tags + "</head>");
    return [html, removed];
}

// Python's json.dumps(value, indent=1): the format game.json and mods.json have always had.
function pyJson(value, indent = 1, level = 0) {
    const pad = (n) => "\n" + " ".repeat(indent * n);
    if (Array.isArray(value)) {
        if (!value.length) return "[]";
        return "[" + value.map((v) => pad(level + 1) + pyJson(v, indent, level + 1)).join(",") + pad(level) + "]";
    }
    if (value && typeof value === "object") {
        const keys = Object.keys(value);
        if (!keys.length) return "{}";
        return "{" + keys.map((k) => pad(level + 1) + pyStr(k) + ": " + pyJson(value[k], indent, level + 1)).join(",") + pad(level) + "}";
    }
    return typeof value === "string" ? pyStr(value) : JSON.stringify(value);
}
// json.dumps escapes everything outside ASCII (ensure_ascii).
const pyStr = (s) => JSON.stringify(s).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));

// Stops on an APK that isn't the original TiTS one. names: every entry name; index: its index.html.
function checkApk(names, index, label = "this APK") {
    if (!names.has(WWW + "index.html")) die(label + " has no assets/www/index.html; is it the TiTS Android APK?");
    if ([...names].some((n) => n.startsWith(LOADER_DIR))) die("this APK already has the loader; use the original APK from the TiTS download");
    if (/src="mods\/(nest|kitty)\//.test(index)) die("this APK was already patched (index.html loads mods/nest); use the original APK");
}

// The game's top-level .js files in the APK (names inside assets/www/), sorted.
const topFiles = (names) => [...names].filter((n) => n.startsWith(WWW) && n.endsWith(".js") && !n.slice(WWW.length).includes("/"))
    .map((n) => n.slice(WWW.length)).sort(byCodePoint);

// The mods folder's files worth bundling: .mod/.js files (sorted) and whether enabled.txt is there.
// Returns { modFiles, enabled: real name of enabled.txt or null }.
function pickMods(names) {
    const modFiles = [];
    let enabled = null;
    for (const n of names.slice().sort(byCodePoint)) {
        if (n.startsWith("._")) continue;
        if (/\.(mod|js)$/i.test(n)) modFiles.push(n);
        else if (n.toLowerCase() === "enabled.txt") enabled = n;
    }
    return { modFiles, enabled };
}

// Everything the new APK needs besides the original's entries.
//   in:  { names (Set of entry names), index (text), hashes ({ topFile or "index.html": sha256 hex[:16] }),
//          apkName, modFiles, enabled (name or null) }
//   out: { index (new index.html), scripts, files: [{ name (in the APK), from: "text" | "loader" | "mods" | "apk", ... }] }
//        "text": .text; "loader": .path in the repository's loader/ folder; "mods": .file in the mods
//        folder; "apk": .entry of the original APK. files is in the order to write them.
function plan(input) {
    const tops = topFiles(input.names);
    const [index, scripts] = rewriteIndex(input.index, new Set(tops));
    const files = [];
    const add = (name, spec) => files.push(Object.assign({ name: LOADER_DIR + name }, spec));
    for (const [name, dir] of LOADER_FILES) add(name, { from: "loader", path: dir + name });
    add("index.orig.html", { from: "apk", entry: WWW + "index.html" });
    add("game.json", { from: "text", text: pyJson({ scripts, files: tops, hashes: input.hashes, apk: input.apkName }) });
    for (const n of input.modFiles) add("mods/" + n, { from: "mods", file: n });
    if (input.enabled) add("mods/enabled.txt", { from: "mods", file: input.enabled });
    add("mods/mods.json", { from: "text", text: pyJson({ files: input.modFiles, enabled: !!input.enabled }) });
    files.sort((a, b) => byCodePoint(a.name, b.name));
    return { index, scripts, files };
}

return { WWW, LOADER_DIR, SIGNATURE_FILES, LOADER_FILES, PlanError, topName, rewriteIndex, pyJson, checkApk, topFiles, pickMods, plan };
});
