// NestPatcher engine, JavaScript port of src/engine.py (patch building only).
// One file for every place it runs:
//   - Node.js / Electron (require): build() reads a game folder and a nestmods folder, and
//     writeToDisk() writes like the Python patcher;
//   - a browser or Android WebView worker (importScripts, as self.NestEngine): buildCore()
//     takes the same inputs as plain data.
// Output must stay byte-identical to the Python engine: see loader/compare.js and difftest.js.
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory();
    else root.NestEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";
const IS_NODE = typeof process === "object" && !!(process.versions && process.versions.node) && typeof require === "function";
const fs = IS_NODE ? require("fs") : null;
const path = IS_NODE ? require("path") : null;
// Python's os.path.basename on POSIX: everything after the last "/".
const baseName = (p) => p.slice(p.lastIndexOf("/") + 1);

const RUNTIME_NAME = "nest-inline.js";
// Generated with every build and loaded before every mod script (see nestGuard below).
const GUARD_NAME = "nest-guard.js";

// Python's str.isspace() / re \s set. JavaScript's \s and trim() differ (U+FEFF in, U+001C-1F
// and U+0085 out), so the port spells the set out.
const WS = "\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
const LEAD_WS = new RegExp("^[" + WS + "]+");
const TRAIL_WS = new RegExp("[" + WS + "]+$");
const strip = (s) => s.replace(LEAD_WS, "").replace(TRAIL_WS, "");
const lstrip = (s) => s.replace(LEAD_WS, "");

const HEADER = new RegExp(
    "^(Add Javascript|Add Content|Add Boot|Add Item|Item JS|Replace|Add JS|Rep|Add C|Add B)" +
    "(?:[" + WS + "]+\\[([^\\]]*)\\])?[" + WS + "]*:?[" + WS + "]*(?:#[^\\n]*)?$");
const WITH_LINE = new RegExp("^[" + WS + "]*(?:With:|W:)[" + WS + "]*$");
const HASHED = /^([^\n]+)\.[a-fA-F0-9]{8,}\.(js|css)$/;
const VERSION_TAG = /_v\p{Nd}+(?:[._]\p{Nd}+)*(?=\.[^.]+$)/giu;
const WILDCARD = /@@([A-Za-z_][A-Za-z0-9_]*)@@/g;
const HAS_WILDCARD = /@@[A-Za-z_][A-Za-z0-9_]*@@/;
const CLEAN_INDEX = new RegExp(
    '<script\\b(?=[^>]*\\bsrc="mods/(?:kitty|nest)/[^"<>]+\\.js")[^>]*></script>[' + WS + "]*", "gi");

// ---------------------------------------------------------------------------------------
// Reading text the way Python's open(..., errors="replace") does: invalid UTF-8 becomes
// U+FFFD, and universal newlines turn \r\n and lone \r into \n. "sig" also drops a BOM.
// ---------------------------------------------------------------------------------------
const DECODER = new TextDecoder("utf-8", { fatal: false, ignoreBOM: true });
function decode(buf, { sig = false } = {}) {
    let text = DECODER.decode(buf);
    if (sig && text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    return text.replace(/\r\n?/g, "\n");
}
const readText = (p, opts) => decode(fs.readFileSync(p), opts);
const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch (e) { return false; } };
const listDir = (p) => fs.readdirSync(p).sort();   // Python's listdir order is arbitrary; sort for repeatability

// Python sorted() on str compares code points; JS < compares UTF-16 units. Same for the BMP.
const byCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function basenameKey(p) {
    const name = baseName(strip(p.replace(/\\/g, "/")));
    const m = HASHED.exec(name);
    return m ? m[1] + "." + m[2] : name;
}

function sameModTwice(names) {
    const groups = new Map();
    for (const name of names) {
        const key = baseName(name).replace(VERSION_TAG, "").toLowerCase();
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(name);
    }
    return [...groups.values()].filter((g) => g.length > 1);
}

// ---------------------------------------------------------------------------------------
// Needles. @@name@@ matches one JavaScript identifier; repeating a name means the same
// identifier, and @@name@@ in the With text puts the matched name back.
// ---------------------------------------------------------------------------------------
const reEscape = (s) => s.replace(/[\\^$.*+?()[\]{}|\/]/g, "\\$&");

function needlePattern(old) {
    if (!HAS_WILDCARD.test(old)) return null;
    const parts = [];
    const seen = new Set();
    let pos = 0;
    for (const m of old.matchAll(WILDCARD)) {
        parts.push(reEscape(old.slice(pos, m.index)));
        const name = m[1];
        parts.push(seen.has(name) ? "\\k<" + name + ">" : "(?<" + name + ">[A-Za-z_$][A-Za-z0-9_$]*)");
        seen.add(name);
        pos = m.index + m[0].length;
    }
    parts.push(reEscape(old.slice(pos)));
    return new RegExp(parts.join(""), "g");
}

// Where a wildcard needle can be found quickly: its longest fixed text ("lit"), the shortest
// text that can come before it (prefixMin), and how many characters that can't be part of an
// identifier the part before it contains (k). Wildcards only match identifier characters.
const IDENT = /[A-Za-z0-9_$]/;
function needleAnchor(old) {
    const pieces = old.split(/@@[A-Za-z_][A-Za-z0-9_]*@@/);
    let best = 0;
    for (let i = 1; i < pieces.length; i++) if (pieces[i].length > pieces[best].length) best = i;
    if (!pieces[best]) return null;
    const before = pieces.slice(0, best);
    return {
        lit: pieces[best],
        prefixMin: before.join("").length + best,          // fixed text + one character per wildcard
        k: [...before.join("")].filter((c) => !IDENT.test(c)).length,
    };
}

const isIdent = (c) => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;

// Same result as counting text.matchAll(block.pattern), without trying the regex at every
// position. A match that starts at or after `cursor` contains `lit` at its first occurrence i
// at or after cursor+prefixMin, or later. Between the match start and that occurrence there
// are at most k non-identifier characters, which bounds the start from below; every start
// from there up to i-prefixMin is tried with a sticky copy of the regex.
function scanAnchored(text, block) {
    const { lit, prefixMin, k } = block.anchor;
    const sticky = block.sticky || (block.sticky = new RegExp(block.pattern.source, "y"));
    let count = 0, first = null, cursor = 0;
    let i = text.indexOf(lit, prefixMin);
    while (i !== -1) {
        let s = i, seen = 0;
        while (s > cursor) {
            if (!isIdent(text.charCodeAt(s - 1))) { if (seen === k) break; seen++; }
            s--;
        }
        let m = null;
        for (let t = s; t <= i - prefixMin; t++) {
            sticky.lastIndex = t;
            m = sticky.exec(text);
            if (m) break;
        }
        if (m) {
            if (!count) first = m;
            count++;
            cursor = m.index + m[0].length;
        } else {
            cursor = i - prefixMin + 1;
        }
        i = text.indexOf(lit, cursor + prefixMin);
    }
    return { count, first };
}

function needleIn(text, block) {
    const p = block.pattern;
    if (!p) return text.includes(block.old);
    p.lastIndex = 0;
    return p.test(text);
}

function needleCount(text, block) {
    const p = block.pattern;
    if (p) { let n = 0; p.lastIndex = 0; for (const _ of text.matchAll(p)) n++; return n; }
    // str.count: non-overlapping occurrences
    let n = 0;
    for (let i = text.indexOf(block.old); i !== -1; i = text.indexOf(block.old, i + block.old.length)) n++;
    return n;
}

// One pass over the text: how many times the needle occurs, and where the first one is.
// Same answers as needleIn / needleCount / replaceFirst, which each scan the whole text again.
function scan(text, block) {
    const p = block.pattern;
    let count = 0, first = null;
    if (p && block.anchor) {
        const r = scanAnchored(text, block);
        if (IS_NODE && process.env.NEST_SCAN_CHECK) {        // self-test: compare with the plain regex scan
            let n = 0, f = null; p.lastIndex = 0;
            for (const m of text.matchAll(p)) { if (!n) f = m; n++; }
            if (n !== r.count || (f && (f.index !== r.first.index || f[0] !== r.first[0])))
                throw new Error("scanAnchored mismatch for " + block.mod + ": " + block.old.slice(0, 80));
        }
        return r;
    }
    if (p) {
        p.lastIndex = 0;
        for (const m of text.matchAll(p)) { if (!count) first = m; count++; }
    } else {
        const len = block.old.length;
        for (let i = text.indexOf(block.old); i !== -1; i = text.indexOf(block.old, i + len)) {
            if (!count) first = i;
            count++;
        }
    }
    return { count, first };
}

function replaceAt(text, block, first) {
    if (!block.pattern) return text.slice(0, first) + block.new + text.slice(first + block.old.length);
    const found = first.groups || {};
    const replacement = block.new.replace(WILDCARD, (w, name) =>
        Object.prototype.hasOwnProperty.call(found, name) ? found[name] : w);
    return text.slice(0, first.index) + replacement + text.slice(first.index + first[0].length);
}

function replaceFirst(text, block) {
    const p = block.pattern;
    if (!p) {
        const i = text.indexOf(block.old);
        return i === -1 ? text : text.slice(0, i) + block.new + text.slice(i + block.old.length);
    }
    p.lastIndex = 0;
    const m = p.exec(text);
    const found = m.groups || {};
    const replacement = block.new.replace(WILDCARD, (w, name) =>
        Object.prototype.hasOwnProperty.call(found, name) ? found[name] : w);
    return text.slice(0, m.index) + replacement + text.slice(m.index + m[0].length);
}

// ---------------------------------------------------------------------------------------
// .mod files
// ---------------------------------------------------------------------------------------
function parseModText(text, modName) {
    // Standalone # lines are .mod annotations, never replacement JavaScript.
    const lines = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => !lstrip(l).startsWith("#"));
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
        const m = HEADER.exec(lines[i]);
        if (!m) { i++; continue; }
        const kind = m[1];
        const target = strip(m[2] || "");
        i++;
        if (kind === "Replace" || kind === "Rep") {
            const oldLines = [];
            while (i < lines.length && !WITH_LINE.test(lines[i])) oldLines.push(lines[i++]);
            if (i >= lines.length) break;
            i++;
            const newLines = [];
            while (i < lines.length && !HEADER.test(lines[i])) newLines.push(lines[i++]);
            const block = { kind: "Replace", target, old: strip(oldLines.join("\n")),
                new: strip(newLines.join("\n")), mod: modName };
            block.pattern = needlePattern(block.old);
            if (block.pattern) block.anchor = needleAnchor(block.old);
            blocks.push(block);
        } else {
            const body = [];
            while (i < lines.length && !HEADER.test(lines[i])) body.push(lines[i++]);
            blocks.push({ kind: "Add Javascript", target, old: "", new: strip(body.join("\n")), mod: modName });
        }
    }
    return blocks;
}

const parseMod = (p) => parseModText(readText(p, { sig: true }), baseName(p));

// ---------------------------------------------------------------------------------------
// Core mods: Noah's mod libraries (mods/guides/MOD-LIBRARIES.md) and the TN Mod Settings search
// bar. Whenever their files are in the mods folder they are always on and always first, in this
// order, whatever enabled.txt or a selection says: content mods depend on them. The lists show
// them ticked, greyed out, "Core". Any _vX.Y version counts; with two versions of one, only the
// newest is core.
// ---------------------------------------------------------------------------------------
const CORE_LIBS = ["TN_Events.mod", "TN_Events.js", "TN_MenuKit.js", "TN_Items.js", "TN_BodyTF.js", "TN_Mind.js", "TN_ModSettingsSearch.js"];
const CORE_NAME = /^(TN_[A-Za-z]+)_v(\d+(?:\.\d+)*)\.(mod|js)$/i;
function coreRank(name) {
    const m = CORE_NAME.exec(String(name));
    if (!m) return -1;
    const key = (m[1] + "." + m[3]).toLowerCase();
    return CORE_LIBS.findIndex((c) => c.toLowerCase() === key);
}
const versionOf = (name) => CORE_NAME.exec(name)[2].split(".").map(Number);
function newerVersion(a, b) {
    const x = versionOf(a), y = versionOf(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return a > b;
}
// The core mod files among `files` (names in a mods folder), in load order.
function coreFiles(files) {
    const best = [];
    for (const f of files || []) {
        const r = coreRank(f);
        if (r >= 0 && (!best[r] || newerVersion(f, best[r]))) best[r] = f;
    }
    return best.filter(Boolean);
}
// `names` with every core file of `files` on, as one block at the front in core order.
function withCore(names, files) {
    const core = coreFiles(files);
    if (!core.length) return names.slice();
    const set = new Set(core);
    return core.concat(names.filter((n) => !set.has(n)));
}

// The CORE folder: core mods can live in a folder named CORE inside the mods folder, so copying
// mods into the mods folder never leaves two copies of one. Its files count as mod files with
// their own names. When CORE holds a core mod, copies of that core mod in the mods folder itself
// are left out (and reported), and so is a copy-named core file anywhere ("TN_Events_v3.3 (1).js").
const CORE_DIR = "CORE";
const isModFile = (n) => /\.(mod|js)$/i.test(n) && !String(n).startsWith("._");
const coreKey = (name) => { const r = coreRank(name); return r < 0 ? "" : CORE_LIBS[r].toLowerCase(); };
// "TN_Events_v3.3 (1).js", "TN_Events_v3.3 - Copy.js", "Copy of TN_Events_v3.3.js" -> "TN_Events_v3.3.js".
function copyBase(name) {
    const m = /^(.*?)(\.(?:mod|js))$/i.exec(String(name));
    if (!m) return String(name);
    const stem = m[1].replace(/^copy of\s+/i, "").replace(/(?:\s*-\s*copy(?:\s*\(\d+\))?|\s+copy(?:\s*\d+)?|\s*\(\d+\))+$/i, "");
    return stem + m[2];
}
// The CORE folder's real name in `mods` (any capitalisation), or null.
function coreDirIn(mods, F = nodeFs()) {
    let names;
    try { names = F.list(mods); } catch (e) { return null; }
    return names.find((n) => n.toLowerCase() === CORE_DIR.toLowerCase() && F.isDir(F.join(mods, n))) || null;
}
// Every mod file of a mods folder and its CORE folder.
//   -> { files: [names], paths: { name: full path }, strays: [{ name, path, why }], coreDir }
//   why: "copy" (a copy-named core file) or "core" (the CORE folder has this core mod).
function modSet(mods, F = nodeFs()) {
    const list = (dir) => {
        try { return F.list(dir).filter((n) => isModFile(n) && F.isFile(F.join(dir, n))).sort(byCodePoint); }
        catch (e) { return []; }
    };
    const coreDir = coreDirIn(mods, F);
    const files = [], strays = [];
    const paths = Object.create(null);
    const inCore = coreDir ? list(F.join(mods, coreDir)) : [];
    const keys = new Set();
    for (const n of inCore) {
        const p = F.join(mods, coreDir, n);
        if (copyBase(n) !== n && coreKey(copyBase(n))) { strays.push({ name: coreDir + "/" + n, path: p, why: "copy" }); continue; }
        files.push(n);
        paths[n] = p;
        if (coreKey(n)) keys.add(coreKey(n));
    }
    for (const n of list(mods)) {
        const p = F.join(mods, n);
        const key = coreKey(copyBase(n));
        if (key && copyBase(n) !== n) { strays.push({ name: n, path: p, why: "copy" }); continue; }
        if (n in paths || (key && keys.has(key))) { strays.push({ name: n, path: p, why: "core" }); continue; }
        files.push(n);
        paths[n] = p;
    }
    return { files, paths, strays, coreDir };
}
// One line per left-out file, for logs and the mod lists.
function strayLines(strays) {
    return (strays || []).map((s) => s.why === "copy"
        ? "Left out " + s.name + ": it's a copy of a Core mod. You can delete it."
        : "Left out " + s.name + ": the " + CORE_DIR + " folder has this Core mod, so you can delete this copy.");
}

// Names in enabled.txt, with Windows-style capitalisation fixed to the real file names.
function enabledNames(modsDir, caseFixed = {}) {
    const enabled = path.join(modsDir, "enabled.txt");
    const files = modFilesIn(modsDir);
    if (isFile(enabled)) {
        const names = enabledNamesFromText(readText(enabled, { sig: true }), files, caseFixed);
        return withCore(names, files);
    }
    return withCore(files.slice().sort(byCodePoint), files);
}
function modFilesIn(dir) { return modSet(dir).files; }

// enabledNames() on the text of an enabled.txt (BOM already dropped), for callers without a
// folder: `files` lists the mod files that exist.
function enabledNamesFromText(text, files, caseFixed = {}) {
    const have = new Set(files);
    const names = [];
    for (const line of text.replace(/\r\n?/g, "\n").split(/(?<=\n)/)) {
        const entry = strip(line.split("#")[0]);
        if (!entry) continue;
        if (have.has(entry)) { names.push(entry); continue; }
        const matches = files.filter((f) => f.toLowerCase() === entry.toLowerCase());
        if (matches.length === 1) { caseFixed[entry] = matches[0]; names.push(matches[0]); }
        else names.push(entry);
    }
    return names;
}

// The mod list the GUIs show: every mod file plus every name enabled.txt asks for, in
// enabled.txt's order (including mods switched off with "# X.mod"), then the rest.
//   enabledText: the file's text (BOM dropped) or null; files: the mod file names there.
//   -> [{ name, on, missing }]
const COMMENTED = /^#\s*([^\s#]+\.(?:mod|js))\s*$/i;
const textLines = (text) => {
    const lines = text.split(/\r\n|\r|\n/);
    if (lines.length && lines[lines.length - 1] === "") lines.pop();
    return lines;
};
function modRows(enabledText, files) {
    const hasList = enabledText !== null && enabledText !== undefined;
    const on = new Set(hasList ? enabledNamesFromText(enabledText, files) : []);
    const listed = [];
    if (hasList) {
        const fix = {};
        for (const raw of textLines(enabledText)) {
            const stripped = strip(raw);
            const active = strip(stripped.split("#")[0]);
            const commented = stripped.match(COMMENTED);
            const name = active ? enabledNamesFromText(active, files, fix)[0] || active : commented ? commented[1] : "";
            if (name && !listed.includes(name) && (active || files.includes(name))) listed.push(name);
        }
    }
    const core = new Set(coreFiles(files));
    const order = withCore(listed.concat(files.filter((n) => !listed.includes(n))), files);
    return order.map((name) => ({ name, on: on.has(name) || core.has(name), missing: !files.includes(name),
        core: core.has(name) }));
}

// enabled.txt's new text for a set of ticked mods: keeps its order and notes, comments out mods
// turned off ("# X.mod"), turns commented ones back on, adds newly ticked mods at the end.
function rewriteEnabled(enabledText, turnOn) {
    turnOn = turnOn.filter(Boolean);
    const wanted = new Set(turnOn);
    const out = [], seen = new Set();
    for (const raw of enabledText === null || enabledText === undefined ? [] : textLines(enabledText)) {
        const stripped = strip(raw);
        const active = strip(stripped.split("#")[0]);
        const commented = stripped.match(COMMENTED);
        if (active) {
            seen.add(active);
            out.push(wanted.has(active) ? raw : "# " + active);
        } else if (commented && !seen.has(commented[1])) {
            const name = commented[1];
            seen.add(name);
            out.push(wanted.has(name) ? name : raw);
        } else out.push(raw);
    }
    for (const name of turnOn) if (!seen.has(name)) out.push(name);
    return out.join("\n") + "\n";
}

// The order mods are applied in for any selection: enabled.txt order, including the places of
// commented-out entries ("# X.mod"), then mods it doesn't list, alphabetically. Replacement order
// matters (mods can depend on each other's edits), so ticking a mod off and on again must not
// move it.
function modOrder(files, enabledText) {
    const sorted = files.slice().sort(byCodePoint);
    const have = new Set(sorted);
    const order = [];
    const seen = new Set();
    for (const line of (enabledText || "").replace(/\r\n?/g, "\n").split("\n")) {
        const entry = line.replace(/^[\s#]+/, "").split("#")[0].trim();
        if (!entry) continue;
        const real = [entry, entry.split(/\s+/)[0]].map((name) => have.has(name) ? name
            : sorted.find((f) => f.toLowerCase() === name.toLowerCase())).find(Boolean);
        if (real && !seen.has(real)) { seen.add(real); order.push(real); }
    }
    for (const f of sorted) if (!seen.has(f)) order.push(f);
    return withCore(order, files);
}

// The game's top-level .js files, taking the clean backup copy where one exists.
function loadGameFiles(app, backupDir, F = nodeFs()) {
    const found = {};
    for (const name of F.list(app).sort()) {
        if (!name.endsWith(".js") || name.startsWith("._")) continue;
        const backup = backupDir ? F.join(backupDir, name) : null;
        const p = backup && F.isFile(backup) ? backup : F.join(app, name);
        if (!F.isFile(p)) continue;
        found[name] = decode(F.read(p));
    }
    return found;
}

function locate(files, target, block) {
    const key = target ? basenameKey(target) : "";
    const byKey = {};
    for (const name of Object.keys(files)) {
        const k = basenameKey(name);
        if (!(k in byKey)) byKey[k] = name;
    }
    if (key && key in byKey && needleIn(files[byKey[key]], block)) return [byKey[key], "named"];
    const hits = Object.keys(files).filter((name) => block.old && needleIn(files[name], block));
    if (hits.length === 1) return [hits[0], "searched"];
    if (key) {
        const hashed = hits.filter((name) => basenameKey(name) === key);
        if (hashed.length === 1) return [hashed[0], "searched"];
    }
    return [null, hits];
}

const cleanIndex = (source) => source.replace(CLEAN_INDEX, "");

// Game files (sorted) that already hold the replacement text of a missed block: the change is
// already there. Short replacements (under 20 characters) are left out, since they can turn up
// in a clean game by chance.
function alreadyModded(files, missed) {
    const found = new Set();
    for (const block of missed) {
        const text = block.new || "";
        if (text.length < 20 || text === block.old) continue;
        for (const name of Object.keys(files)) if (files[name].includes(text)) found.add(name);
    }
    return [...found].sort(byCodePoint);
}

function makeRuntime(blocks) {
    const parts = ["/* NestPatcher runtime: generated; do not edit. */"];
    for (const b of blocks) {
        parts.push("try {", "/* " + b.mod.split("*/").join("* /") + " */", b.new,
            "} catch (err) { console.error('[NestPatcher runtime]', err); }");
    }
    return parts.join("\n") + "\n";
}

// ---------------------------------------------------------------------------------------
// Wrap guard: nest-guard.js, written with every build and loaded before any mod script.
//
// .js mods often wrap a game function (window.output, showShop, a ui method) and re-check every
// few seconds that their wrapper is still there, because another mod may have wrapped on top.
// If a mod only looks at the top function, two such mods wrap each other on every tick: the
// chain grows by a layer a second until one call overflows the stack ("Maximum call stack size
// exceeded"), usually half an hour or more into a session. nest-guard.js prevents that:
//   - window.tnWrap(owner, key, mark, make) wraps owner[key] once per mark: it walks the
//     __tnOriginal chain, so it never wraps twice however many mods sit on top. make(orig)
//     returns the wrapper; tnWrap sets wrapper[mark] and wrapper.__tnOriginal.
//     window.tnWrapped(fn, mark) is the check on its own.
//   - A watchdog for mods that don't use it: every 2 s it looks at the functions on window, ui
//     (and its prototype) and pc's prototypes. A function replaced 15 times within a minute is
//     a wrap loop; its current value is kept for the rest of the session and later assignments
//     are ignored, which stops the growth. It logs which marks are in the chain (console and
//     the TN debug log); window.tnWrapGuard has the details.
// nestGuard is never called here; its source text becomes nest-guard.js.
function nestGuard(root) {
    "use strict";
    if (!root || root.tnWrapGuard) return;
    var MAX_CHAIN = 500, SCAN_MS = 2000, WINDOW_MS = 60000, LIMIT = 15;

    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; typeof f === "function" && i < MAX_CHAIN; f = f.__tnOriginal, i++) {
            if (f[mark]) return true;
        }
        return false;
    }
    function tnWrap(owner, key, mark, make) {
        var orig = owner ? owner[key] : undefined;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, mark)) return true;
        var fn = make(orig);
        if (typeof fn !== "function") return false;
        fn[mark] = true;
        if (!fn.__tnOriginal) fn.__tnOriginal = orig;
        owner[key] = fn;
        return true;
    }
    function marks(fn) {
        var out = [];
        for (var f = fn, i = 0; typeof f === "function" && i < MAX_CHAIN; f = f.__tnOriginal, i++) {
            Object.keys(f).forEach(function (k) {
                if (k.indexOf("__tn") === 0 && k !== "__tnOriginal" && out.indexOf(k) < 0) out.push(k);
            });
        }
        return out;
    }

    var state = { frozen: [], scans: 0, lastScanMs: 0 };
    var seen = typeof WeakMap === "function" ? new WeakMap() : null;
    function say(msg) {
        try { console.warn("[NestPatcher] " + msg); } catch (e) {}
        try { if (typeof root.tnDebugLog === "function") root.tnDebugLog("[NestPatcher] " + msg); } catch (e) {}
    }
    function targets() {
        var t = [[root, "window"]];
        try {
            if (root.ui && typeof root.ui === "object") {
                t.push([root.ui, "ui"]);
                var up = Object.getPrototypeOf(root.ui);
                if (up && up !== Object.prototype) t.push([up, "ui (prototype)"]);
            }
        } catch (e) {}
        try {
            for (var p = root.pc && Object.getPrototypeOf(root.pc); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
                t.push([p, (p.constructor && p.constructor.name || "pc") + ".prototype"]);
            }
        } catch (e) {}
        return t;
    }
    function freeze(owner, label, key, desc, now) {
        var current = desc.value, blocked = 0;
        try {
            Object.defineProperty(owner, key, {
                configurable: true, enumerable: desc.enumerable,
                get: function () { return current; },
                set: function () { blocked++; entry.blocked = blocked; }
            });
        } catch (e) { return; }
        var entry = { name: label + "." + key, marks: marks(current), blocked: 0, at: now };
        state.frozen.push(entry);
        say(label + "." + key + " was replaced " + LIMIT + " times in a minute: mods are wrapping each other" +
            " in a loop (marks in the chain: " + (entry.marks.join(", ") || "none") + "). Its current version is kept" +
            " and later replacements are ignored for this session. Mod authors: use window.tnWrap() or check" +
            " the whole __tnOriginal chain before wrapping again.");
    }
    function scan() {
        if (!seen) return;
        var t0 = Date.now();
        targets().forEach(function (pair) {
            var owner = pair[0], label = pair[1], recs = seen.get(owner);
            if (!recs) { recs = Object.create(null); seen.set(owner, recs); }
            var names;
            try { names = Object.getOwnPropertyNames(owner); } catch (e) { return; }
            for (var i = 0; i < names.length; i++) {
                var key = names[i], d;
                try { d = Object.getOwnPropertyDescriptor(owner, key); } catch (e) { continue; }
                if (!d || typeof d.value !== "function") continue;
                var r = recs[key];
                if (!r) { recs[key] = { fn: d.value, times: [] }; continue; }
                if (r.fn === d.value) continue;
                r.fn = d.value;
                r.times.push(t0);
                while (r.times.length && t0 - r.times[0] > WINDOW_MS) r.times.shift();
                if (r.times.length >= LIMIT && d.configurable) freeze(owner, label, key, d, t0);
            }
        });
        state.scans++;
        state.lastScanMs = Date.now() - t0;
    }

    root.tnWrapped = tnWrapped;
    root.tnWrap = tnWrap;
    state.scan = scan;
    root.tnWrapGuard = state;
    scan();
    root.setInterval(function () { try { scan(); } catch (e) {} }, SCAN_MS);
}
const makeGuard = () => "/* NestPatcher wrap guard: generated; do not edit. Source: nestGuard() in loader/engine.js. */\n" +
    "(" + nestGuard.toString() + ")(typeof window !== \"undefined\" ? window : this);\n";

// Same check as `node --check file.js` (CommonJS wrapper), without a temp file or a process.
// Outside Node the Function constructor parses the same function body.
function checkJs(source, filename) {
    try {
        if (IS_NODE) require("vm").compileFunction(source, ["exports", "require", "module", "__filename", "__dirname"],
            { filename });
        else new Function("exports", "require", "module", "__filename", "__dirname", source);
        return null;
    } catch (err) {
        return String(err && err.message || err);
    }
}

// ---------------------------------------------------------------------------------------
// buildCore(): everything apply() works out before it touches the disk, from plain data.
//   input.index       { app: text of index.html or null, backup: text of the clean backup or null }
//   input.loadFiles() { name: text } of the game's top-level .js files (clean backups preferred)
//   input.backupNames names of the files in the backup folder ([] if none)
//   input.names       mod file names in order (enabled.txt or a selection)
//   input.caseFixed   { listed: real } capitalisation fixes made while reading enabled.txt
//   input.hasMod(n)   does mod file n exist
//   input.readMod(n, sig) its text (sig: drop a BOM, as Python's utf-8-sig)
//   input.validate    syntax-check patched bundles and runtime scripts (default true)
// Returns { ok, log, applied, files, touched, restoreOnly, runtimeJs, index, writeBundles, ... }.
// ---------------------------------------------------------------------------------------
function buildCore(input) {
    const validate = input.validate !== false;
    const log = input.log || [];        // anything with push(): a caller can show lines as they come
    const out = { ok: false, log, applied: 0 };
    const stop = (msg) => { log.push(msg); return out; };

    // Already modded game files and no clean backup: patching would MISS or apply mods twice.
    if (input.index.backup === null && input.index.app !== null && cleanIndex(input.index.app) !== input.index.app)
        return stop("STOP: this game copy was already patched, but " + (input.backupLabel || "the mods folder") +
            " has no clean backup of it.");
    const files = input.loadFiles();
    const loaded = Object.assign({}, files);   // the texts as read, for the MISS check below
    log.push("Loaded " + Object.keys(files).length + " game scripts (using available backups)");

    const caseFixed = input.caseFixed || {};
    const names = input.names.slice();
    for (const listed of Object.keys(caseFixed).sort(byCodePoint))
        log.push("Note: enabled.txt says " + listed + "; using " + caseFixed[listed] + " (only capital letters differ).");
    // Same order and wording as the Python apply(): read every mod that exists, then stop on
    // missing files or on two versions of one mod.
    const missing = names.filter((n) => !input.hasMod(n));
    for (const n of missing) log.push("Missing mod listed in enabled.txt: " + n);
    const replacements = [], scripts = [], copyJs = [];
    for (const name of names) {
        if (!input.hasMod(name)) continue;
        if (name.toLowerCase().endsWith(".js")) { copyJs.push(name); log.push("Runtime script " + baseName(name)); continue; }
        for (const block of parseModText(input.readMod(name, true), baseName(name))) {
            if (block.kind === "Add Javascript") {
                if (block.new) { scripts.push(block); log.push("Add Javascript from " + block.mod); }
            } else if (block.old && block.new) replacements.push(block);
            else log.push("Skip empty Replace in " + block.mod);
        }
    }
    if (missing.length) {
        log.push("STOP: Missing enabled files: " + missing.join(", "));
        return stop("Remove missing entries from enabled.txt or restore the missing files. No changes made.");
    }
    const twice = sameModTwice(names.map(baseName));
    if (twice.length) {
        for (const g of twice) log.push("STOP: two versions of the same mod are turned on: " + g.join(", "));
        return stop("Keep only the newest version of each in enabled.txt (put # in front of the others). No changes made.");
    }

    // The file a target name points at (first file with that hash-less name), as in locate().
    const byKey = {};
    for (const name of Object.keys(files)) { const k = basenameKey(name); if (!(k in byKey)) byKey[k] = name; }

    let pending = replacements.slice();
    for (let wave = 0; wave < 4 && pending.length; wave++) {
        const next = [];
        for (const block of pending) {
            // Fast path = locate()'s "named" case, sharing one scan with the count and the replace.
            const key = block.target ? basenameKey(block.target) : "";
            let real = null, hit = null;
            if (key && key in byKey) {
                hit = scan(files[byKey[key]], block);
                if (hit.count) real = byKey[key];
            }
            if (!real) {
                [real] = locate(files, block.target, block);
                if (real) hit = scan(files[real], block);
            }
            if (!real) { next.push(block); continue; }
            const label = block.mod + " -> " + (block.target || "(any)");
            const n = hit.count;
            if (n > 8) return stop("STOP: unsafe needle (" + n + ") " + label);
            files[real] = replaceAt(files[real], block, hit.first);
            block.real = real;
            out.applied++;
            log.push("OK " + block.mod + " in " + real);
        }
        pending = next;
        if (pending.length && wave === 0) log.push("Retrying " + pending.length + " dependent replacements");
    }
    out.misses = pending.map((b) => b.mod + " -> " + (b.target || "(any)"));
    if (pending.length) {
        for (const m of out.misses) log.push("MISS " + m);
        // A missed change that is already in a game file as it was read: that file was modded
        // before and there is no clean copy of it, so the mods can't go in again. Say so, since
        // the MISS lines alone read as a broken mod.
        out.alreadyModded = alreadyModded(loaded, pending);
        if (out.alreadyModded.length) {
            log.push("These game files already have some of these changes in them: " + out.alreadyModded.join(", ") + ".");
            log.push("  They were modded before, and there is no clean copy of them in " +
                (input.backupLabel || "the backup folder") + ", so the mods can't be added again.");
            log.push("  Fix: put a clean copy of the game back (unzip or install it again into a new, empty folder),");
            log.push("  then patch or start it again. Your mods folder can stay as it is.");
        }
        return stop("STOP: Some replacements were not found. No game files modified.");
    }

    const touched = [...new Set(replacements.filter((b) => b.real).map((b) => b.real))].sort(byCodePoint);
    // A disabled mod's former edits must disappear too: every backed-up bundle is rewritten.
    const restoreOnly = input.backupNames.slice().sort(byCodePoint)
        .filter((n) => n.endsWith(".js") && n in files && !touched.includes(n));
    const runtimeJs = {};
    for (const n of copyJs) runtimeJs[baseName(n)] = input.readMod(n, false);
    for (const reserved of [RUNTIME_NAME, GUARD_NAME])
        if (reserved in runtimeJs) return stop("STOP: " + reserved + " is reserved for generated content");
    runtimeJs[RUNTIME_NAME] = makeRuntime(scripts);
    runtimeJs[GUARD_NAME] = makeGuard();

    if (input.index.app === null) return stop("STOP: index.html was not found");
    const indexClean = cleanIndex(input.index.backup !== null ? input.index.backup : input.index.app);
    if (!indexClean.includes("</head>")) return stop("STOP: index.html lacks </head>. No changes made.");
    // Deferred, so the game's deferred webpack bundles run first. The wrap guard goes before
    // every mod script so tnWrap() is there when they load.
    const tags = [GUARD_NAME].concat(Object.keys(runtimeJs).filter((n) => n !== GUARD_NAME).sort(byCodePoint))
        .map((n) => '<script defer src="mods/nest/' + n + '"></script>').join("\n");
    const at = indexClean.indexOf("</head>");
    const index = indexClean.slice(0, at) + tags + "\n" + indexClean.slice(at);

    if (validate) {
        for (const name of touched) {
            const err = checkJs(files[name], name);
            if (err) { log.push("INVALID JavaScript in " + name + ":\n" + err); return stop("STOP: patched game bundle failed syntax checking. No changes made."); }
            log.push("VALID " + name);
        }
        for (const name of Object.keys(runtimeJs)) {
            const err = checkJs(runtimeJs[name], "runtime/" + name);
            if (err) { log.push("INVALID JavaScript in runtime/" + name + ":\n" + err); return stop("STOP: invalid runtime script. No changes made."); }
            log.push("VALID runtime/" + name);
        }
    }
    Object.assign(out, { ok: true, validate, files, touched, restoreOnly, runtimeJs, index,
        names, writeBundles: [...new Set([...touched, ...restoreOnly])].sort(byCodePoint) });
    log.push("BUILT: " + out.applied + " replacements, " + Object.keys(runtimeJs).length + " runtime files" +
        (validate ? "; validation passed" : "; validation skipped"));
    return out;
}

// ---------------------------------------------------------------------------------------
// build(): buildCore() on a game folder and a nestmods folder (Node.js / Electron).
//   opts.app      folder with index.html and main.<hash>.js (resources/app or assets/www)
//   opts.mods     the nestmods folder (enabled.txt, .mod/.js files, backup/)
//   opts.names    optional list of mod file names to use instead of enabled.txt
//   opts.validate syntax-check patched bundles and runtime scripts (default true)
//   opts.modPath  optional (name) -> full path of a mod file, or null for <mods>/<name>
// ---------------------------------------------------------------------------------------
// opts: { app, mods, names?, validate, log?, fs? (see nodeFs), modPath? }
function build(opts) {
    const F = opts.fs || nodeFs();
    const app = opts.app;
    const mods = opts.mods;
    const backup = F.join(mods, "backup");
    // Where a mod file is read from: the mods folder, unless opts.modPath says otherwise (the
    // desktop loader's imported mods live in its user data folder).
    // Core mods may sit in the CORE folder (see modSet).
    const set = modSet(mods, F);
    const modPath = (n) => (opts.modPath && opts.modPath(n)) || set.paths[n] || F.join(mods, n);
    const caseFixed = {};
    const textIf = (p) => (F.isFile(p) ? decode(F.read(p)) : null);
    let names = opts.names ? opts.names.slice() : null;
    if (!names) {
        if (!opts.fs) names = enabledNames(mods, caseFixed);
        else {
            const enabled = F.join(mods, "enabled.txt");
            names = withCore(F.isFile(enabled) ? enabledNamesFromText(decode(F.read(enabled), { sig: true }), set.files, caseFixed)
                : set.files.slice().sort(byCodePoint), set.files);
        }
    }
    const out = buildCore({
        log: opts.log,
        index: { app: textIf(F.join(app, "index.html")), backup: textIf(F.join(backup, "index.html")) },
        loadFiles: () => loadGameFiles(app, backup, F),
        backupNames: F.isDir(backup) ? F.list(backup).sort() : [],
        names,
        caseFixed,
        hasMod: (n) => F.isFile(modPath(n)),
        readMod: (n, sig) => decode(F.read(modPath(n)), { sig }),
        validate: opts.validate,
        backupLabel: backup,
    });
    out.app = app;
    out.mods = mods;
    out.strays = set.strays;
    return out;
}

// Put the clean backups back: every .js and index.html in the backup folder, then remove the
// mods' runtime folders (mods/nest, and KittyPatcher's mods/kitty). Returns how many files.
function restoreBackups(app, backup, F = nodeFs()) {
    let count = 0;
    for (const name of F.list(backup).sort()) {
        const source = F.join(backup, name);
        if (F.isFile(source) && (name.endsWith(".js") || name === "index.html")) {
            F.copy(source, F.join(app, name));
            count++;
        }
    }
    for (const dir of ["nest", "kitty"]) {
        const p = F.join(app, "mods", dir);
        if (F.isDir(p)) F.removeTree(p);
    }
    return count;
}

// ---------------------------------------------------------------------------------------
// writeToDisk(): what the Python apply() does after building. Backs up originals the first
// time (never overwrites a backup), writes bundles/runtime/index.html, removes runtime files
// of mods that were turned off, and rolls everything back if a write fails.
// ---------------------------------------------------------------------------------------
// Python's shutil.copy2: the copy keeps the file times.
function copyFile(src, dest) {
    fs.copyFileSync(src, dest);
    try { const st = fs.statSync(src); fs.utimesSync(dest, st.atime, st.mtime); } catch (e) { /* times are a nicety */ }
}

// The file operations writeToDisk and the backup checks need. Node's fs by default; the Android
// app passes one backed by the folders the user picked (paths there are "/game/..." and "/mods/...").
//   exists, isFile, isDir, list(dir) -> names, read(p) -> bytes, write(p, text or bytes),
//   remove(p), removeTree(p), mkdirs(p), copy(src, dest), rename(src, dest), join(...parts), dirname(p)
function nodeFs() {
    return {
        exists: (p) => fs.existsSync(p), isFile, isDir, list: (p) => fs.readdirSync(p), read: (p) => fs.readFileSync(p),
        write: (p, data) => (typeof data === "string" ? fs.writeFileSync(p, data, "utf8") : fs.writeFileSync(p, data)),
        remove: (p) => fs.unlinkSync(p), mkdirs: (p) => fs.mkdirSync(p, { recursive: true }), copy: copyFile,
        removeTree: (p) => fs.rmSync(p, { recursive: true, force: true }),
        rename: (a, b) => fs.renameSync(a, b), join: (...a) => path.join(...a), dirname: (p) => path.dirname(p),
    };
}

// opts.beforeDone(): runs after a successful write, before the DONE line (Python's after_build).
// opts.fs: the file operations to use (see nodeFs).
function writeToDisk(result, opts = {}) {
    if (!result.ok) throw new Error("writeToDisk: build failed");
    const F = opts.fs || nodeFs();
    const { app, mods, files, touched, writeBundles, runtimeJs, index, log } = result;
    const backup = F.join(mods, "backup");
    const runtimeDir = F.join(app, "mods", "nest");
    const indexPath = F.join(app, "index.html");
    const indexBackup = F.join(backup, "index.html");
    const previous = F.isDir(runtimeDir) ? F.list(runtimeDir).filter((n) => n.endsWith(".js")) : [];
    const stale = previous.filter((n) => !(n in runtimeJs));

    const targets = writeBundles.map((n) => F.join(app, n)).concat([indexPath],
        [...new Set([...Object.keys(runtimeJs), ...stale])].map((n) => F.join(runtimeDir, n)));
    const original = new Map(targets.map((p) => [p, F.isFile(p) ? F.read(p) : null]));
    try {
        F.mkdirs(backup);
        for (const name of touched) {
            const b = F.join(backup, name);
            if (!F.exists(b)) { F.copy(F.join(app, name), b); log.push("Captured original bundle backup " + name); }
        }
        if (!F.isFile(indexBackup)) { F.copy(indexPath, indexBackup); log.push("Captured original index.html backup"); }
        F.mkdirs(runtimeDir);
        for (const name of writeBundles) F.write(F.join(app, name), files[name]);
        for (const name of stale) F.remove(F.join(runtimeDir, name));
        for (const [name, src] of Object.entries(runtimeJs)) F.write(F.join(runtimeDir, name), src);
        F.write(indexPath, index);
    } catch (err) {
        result.writeError = err;
        if (opts.onWriteError) opts.onWriteError(err);
        log.push("WRITE FAILURE: " + err.message + "; rolling back game files");
        for (const [p, data] of original) {
            try {
                if (data === null) { if (F.exists(p)) F.remove(p); }
                else { F.mkdirs(F.dirname(p)); F.write(p, data); }
            } catch (e) { log.push("ROLLBACK FAILED for " + p + ": " + e.message); }
        }
        return false;
    }
    if (opts.beforeDone) opts.beforeDone();
    log.push("DONE: " + result.applied + " replacements; " + Object.keys(runtimeJs).length + " runtime scripts; validation " +
        (result.validate === false ? "skipped" : "passed"));
    return true;
}

// ---------------------------------------------------------------------------------------------
// Backup checks before a patch (shared by the patchers and the Android app). F: see nodeFs.
// ---------------------------------------------------------------------------------------------

const readTextF = (F, p) => decode(F.read(p));

// True when index.html already loads NestPatcher or KittyPatcher scripts but the mods folder has
// no clean index.html backup: the game's .js files are already modded with no clean copy to patch
// from, so patching again would MISS (or apply mods twice), and the modded files would be saved
// as the "original" backup.
function patchedWithoutBackup(app, backup, F = nodeFs()) {
    const indexPath = F.join(app, "index.html");
    if (!F.isFile(indexPath) || F.isFile(F.join(backup, "index.html"))) return false;
    const source = readTextF(F, indexPath);
    return cleanIndex(source) !== source;
}

// The game's own <script src> files in an index.html (NestPatcher/KittyPatcher tags left out).
function gameScriptNames(source) {
    const names = new Set();
    for (const m of source.matchAll(/<script\b[^>]*\bsrc=["']?([^"'\s>]+)/gi)) {
        const low = m[1].toLowerCase();
        if (!low.startsWith("mods/kitty/") && !low.startsWith("mods/nest/")) names.add(m[1]);
    }
    return names;
}

// True when the clean index.html backup belongs to another TiTS version than the game. After an
// update main.<hash>.js gets a new name, so the old backup would point the game at files that no
// longer exist (black screen), and Restore would put the old game's page back.
function backupFromOtherGameVersion(app, backup, F = nodeFs()) {
    const indexPath = F.join(app, "index.html"), backupPath = F.join(backup, "index.html");
    if (!(F.isFile(indexPath) && F.isFile(backupPath))) return false;
    const current = gameScriptNames(readTextF(F, indexPath));
    const saved = gameScriptNames(readTextF(F, backupPath));
    return current.size > 0 && saved.size > 0 && !(current.size === saved.size && [...current].every((n) => saved.has(n)));
}

// time.strftime("%Y-%m-%d_%H-%M-%S"), local time
function stamp() {
    const d = new Date(), z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "_" + z(d.getHours()) + "-" +
        z(d.getMinutes()) + "-" + z(d.getSeconds());
}

// Move a backup made for another TiTS version out of the way. Returns true when it did.
function setAsideOldBackup(app, backup, log, dryRun = false, F = nodeFs()) {
    if (!backupFromOtherGameVersion(app, backup, F)) return false;
    if (dryRun) {
        log("NOTE: the backups in " + backup + " are from a different TiTS version than the game.");
        log("  A real patch will move them aside (to backup-old-...) and make fresh ones from this game.");
        return false;
    }
    const target = backup.replace(/[\\/]+$/, "") + "-old-" + stamp();
    F.rename(backup, target);
    // Bundles the update didn't change keep their file name (it is a hash of the content), so
    // their clean copies are still right: keep using those.
    let kept = 0;
    for (const name of F.list(target)) {
        if (name.endsWith(".js") && F.isFile(F.join(app, name))) {
            F.mkdirs(backup);
            F.copy(F.join(target, name), F.join(backup, name));
            kept++;
        }
    }
    log("NOTE: the backups were made for a different TiTS version (the game was updated).");
    if (kept) log("  Kept the clean copies of " + kept + " game file(s) the update didn't change.");
    log("  Moved them to " + target + " and will make fresh ones from this game.");
    log("  You can delete that folder once the game works.");
    return true;
}

return {
    RUNTIME_NAME, GUARD_NAME, makeGuard, nestGuard, build, buildCore, writeToDisk, parseMod, parseModText, enabledNames, enabledNamesFromText, modOrder,
    loadGameFiles, locate, alreadyModded,
    needlePattern, needleIn, needleCount, replaceFirst, scan, replaceAt, cleanIndex, makeRuntime, checkJs, basenameKey,
    sameModTwice, decode, copyFile, readText, strip, nodeFs, restoreBackups, modRows, rewriteEnabled, patchedWithoutBackup, gameScriptNames,
    backupFromOtherGameVersion, setAsideOldBackup, stamp, CORE_LIBS, coreFiles, withCore,
    CORE_DIR, modSet, strayLines, copyBase, coreDirIn, modFilesIn,
};
});
