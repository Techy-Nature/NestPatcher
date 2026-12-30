// NestPatcher for Android: the page. Runs the shared patch engine (tn-loader/engine.js) and APK
// plan (tn-loader/apk-plan.js); asks the app (window.NestAndroid, MainActivity.kt) for files,
// building/signing the APK and installing it.
"use strict";
(function () {
const E = window.NestEngine;
const PLAN = window.NestApkPlan;
const A = window.NestAndroid;
const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------------------------
// The app's side
// ---------------------------------------------------------------------------------------------
function call(name, ...args) {
    if (!A) throw new Error("NestAndroid is missing (this page only works inside the NestPatcher app)");
    const r = JSON.parse(A[name](...args));
    if ("e" in r) throw new Error(r.e);
    return r.v;
}
function fromB64(s) {
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}
function toB64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
}
const utf8 = (bytes) => new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes);

// The picked folders as the engine's file operations (see engine.js nodeFs). Paths: "/game/...", "/mods/...".
const F = {
    exists: (p) => call("fs", "exists", p, ""),
    isFile: (p) => call("fs", "isFile", p, ""),
    isDir: (p) => call("fs", "isDir", p, ""),
    list: (p) => call("fs", "list", p, ""),
    read: (p) => fromB64(call("fs", "read", p, "")),
    write: (p, data) => (typeof data === "string" ? call("fs", "writeText", p, data) : call("fs", "write", p, toB64(data))),
    remove: (p) => call("fs", "remove", p, ""),
    removeTree: (p) => call("fs", "remove", p, ""),
    mkdirs: (p) => call("fs", "mkdirs", p, ""),
    copy: (a, b) => call("fs", "copy", a, b),
    rename: (a, b) => call("fs", "rename", a, b),
    // Drop the app's remembered folder listings, so files added or removed in another app (a file
    // manager, Termux) since the last look are seen.
    forget: () => call("fs", "forget", "", ""),
    join: (...parts) => parts.join("/").replace(/\/+/g, "/"),
    dirname: (p) => p.replace(/\/[^/]*$/, "") || "/",
};

// ---------------------------------------------------------------------------------------------
// Screen helpers
// ---------------------------------------------------------------------------------------------
let busyNow = false;
function busy(text) {
    busyNow = text !== false;
    $("busy").hidden = !busyNow;
    if (busyNow) $("busy-text").textContent = text;
    else $("busy-stop").hidden = true;
}
// Let the screen draw (the busy overlay) before slow synchronous work.
const paint = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
function message(text) { $("message-text").textContent = text; $("message").hidden = false; }
$("message-ok").onclick = () => { $("message").hidden = true; };

const logLines = [];
function log(line) {
    logLines.push(line);
    $("log").textContent = logLines.join("\n");
    if (currentTab !== "log") $("log-badge").textContent = "•";
}
const logger = { push: (line) => log(line) };

let currentTab = "mods";
function tab(name) {
    currentTab = name;
    for (const b of document.querySelectorAll("nav button")) b.classList.toggle("on", b.dataset.tab === name);
    for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== "tab-" + name;
    if (name === "log") $("log-badge").textContent = "";
    window.scrollTo(0, 0);
}
for (const b of document.querySelectorAll("nav button")) b.onclick = () => tab(b.dataset.tab);

// Run an action, showing errors instead of losing them.
const guard = (fn) => async () => {
    try { await fn(); }
    catch (err) { busy(false); log("ERROR: " + (err && err.message || err)); message(String(err && err.message || err)); }
};

// ---------------------------------------------------------------------------------------------
// Folders
// ---------------------------------------------------------------------------------------------
let state = {};
function refreshState() {
    state = call("state");
    $("mods-label").textContent = state.mods || "not picked yet";
    $("game-label").textContent = state.game ? state.game + (gameBase() && gameBase() !== "/game" ? "  →  " + gameBase().slice(6) : "") : "not picked yet";
    $("apk-label").textContent = state.apk || "not picked yet";
    $("key-info").textContent = state.key ? "Key fingerprint (SHA-256): " + state.key : "No key yet: one is made on the first build.";
    $("apk-built").hidden = !state.built;
    if (state.built) $("apk-built-info").textContent = "TiTS with mods, " + (state.built / 1048576).toFixed(1) + " MB.";
    // A TiTS signed with another key (the official app, or one modded with another key) blocks the install.
    $("apk-conflict").hidden = !(state.gameInstalled && !state.gameOurs);
    $("launch-game").hidden = !state.gameInstalled;
    for (const el of document.querySelectorAll(".desktop-label")) el.textContent = state.wingame || "not picked yet";
    for (const el of document.querySelectorAll(".desktop-out-label")) el.textContent = state.out || "your mods folder, in NestPatched";
    for (const el of document.querySelectorAll(".reset-out")) el.hidden = !state.out;
    // One finished desktop build is kept at a time; it shows on its own tab.
    const d = state.desktopBuilt;
    for (const kind of ["windows", "mac", "appimage"]) {
        $(kind + "-built").hidden = !(d && d.kind === kind);
        if (d && d.kind === kind) {
            $(kind + "-built-info").textContent = d.name + ", " + (d.size / 1048576).toFixed(1) + " MB.";
            for (const el of document.querySelectorAll("." + kind + "-built-where")) el.textContent = d.where;
        }
    }
}

// The game's www folder inside the picked folder: the folder itself, or the usual places below it.
let gameBaseCache = null;
function gameBase() {
    if (!state.game) return null;
    if (gameBaseCache) return gameBaseCache;
    for (const sub of ["", "/assets/www", "/extracted/apk/assets/www", "/apk/assets/www", "/www"])
        if (F.isFile("/game" + sub + "/index.html")) return (gameBaseCache = "/game" + sub);
    return null;
}

// The mods folder: the picked one, or its "mods" folder when it is a TITS-Modding project folder.
function modsBase() {
    if (!state.mods) return null;
    const names = F.list("/mods");
    const looksLikeMods = names.some((n) => /\.(mod|js)$/i.test(n) || n.toLowerCase() === "enabled.txt");
    return !looksLikeMods && names.includes("mods") && F.isDir("/mods/mods") ? "/mods/mods" : "/mods";
}

function needMods() {
    F.forget();
    const m = modsBase();
    if (!m) { tab("mods"); throw new Error("Pick your mods folder first (Mods tab)."); }
    return m;
}

// ---------------------------------------------------------------------------------------------
// Mods tab: tick mods on and off (writes enabled.txt, like the PC GUI)
// ---------------------------------------------------------------------------------------------
let rows = [], ticked = new Set(), savedTicked = new Set();
// "Show unticked": the mods unticked when it was pressed (kept still while you tick them), or null.
let untickedView = null;
function loadMods() {
    const mods = modsBase();
    untickedView = null;
    $("mods-unticked").textContent = "Show unticked";
    $("mods-unticked").setAttribute("aria-pressed", "false");
    $("mods-tools").hidden = !mods;
    if (!mods) { $("mods-list").innerHTML = ""; $("mods-notes").hidden = true; return; }
    const set = E.modSet(mods, F);
    const files = set.files.slice().sort();
    const notes = $("mods-notes");
    const lines = E.strayLines(set.strays);
    if (!set.coreDir) lines.unshift("No " + E.CORE_DIR + " folder in this mods folder, so the Core mods won't load. Put the " + E.CORE_DIR + " folder inside it (" + mods.replace(/^\/mods/, state.mods || "your mods folder") + "/" + E.CORE_DIR + ").");
    notes.textContent = lines.join("\n");
    notes.hidden = !lines.length;
    const enabled = F.join(mods, "enabled.txt");
    const text = F.isFile(enabled) ? E.decode(F.read(enabled), { sig: true }) : null;
    rows = E.modRows(text, files);
    savedTicked = new Set(rows.filter((r) => r.on).map((r) => r.name));
    ticked = new Set(savedTicked);
    drawMods();
}

function drawMods() {
    const filter = $("mods-filter").value.trim().toLowerCase();
    const list = $("mods-list");
    list.textContent = "";
    let shown = 0;
    for (const r of rows) {
        if (filter && !r.name.toLowerCase().includes(filter)) continue;
        if (untickedView && !untickedView.has(r.name)) continue;
        shown++;
        const label = document.createElement("label");
        label.className = "mod" + (ticked.has(r.name) ? "" : " off") + (r.missing ? " missing" : "") + (r.core ? " core" : "");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = ticked.has(r.name) || r.core;
        box.disabled = !!r.core;            // core libraries: always on
        box.onchange = () => { if (box.checked) ticked.add(r.name); else ticked.delete(r.name); drawMods(); };
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = r.name.replace(/\.(mod|js)$/i, "");
        const kind = document.createElement("span");
        kind.className = "kind";
        kind.textContent = r.missing ? "missing file" : r.name.toLowerCase().endsWith(".js") ? "script" : "patch";
        label.append(box, name);
        if (r.core) {
            const tag = document.createElement("span");
            tag.className = "core-tag";
            tag.textContent = "Core";
            label.title = "Core: always on";
            label.append(tag);
        }
        label.append(kind);
        list.append(label);
    }
    $("mods-count").textContent = ticked.size + " of " + rows.length + " on" + (filter || untickedView ? ", " + shown + " shown" : "");
    const changed = ticked.size !== savedTicked.size || [...ticked].some((n) => !savedTicked.has(n));
    $("mods-save").hidden = !changed;
}
$("mods-filter").oninput = drawMods;
$("mods-unticked").onclick = () => {
    untickedView = untickedView ? null : new Set(rows.filter((r) => !r.core && !ticked.has(r.name)).map((r) => r.name));
    $("mods-unticked").textContent = untickedView ? "Show all" : "Show unticked";
    $("mods-unticked").setAttribute("aria-pressed", String(!!untickedView));
    drawMods();
};
$("undo-mods").onclick = () => { ticked = new Set(savedTicked); drawMods(); };
$("save-mods").onclick = guard(async () => {
    const mods = needMods();
    const enabled = F.join(mods, "enabled.txt");
    const old = F.isFile(enabled) ? E.decode(F.read(enabled), { sig: true }) : null;
    if (old !== null) F.copy(enabled, enabled + ".bak");
    // enabled.txt order: the list's order (which follows enabled.txt).
    F.write(enabled, E.rewriteEnabled(old, rows.filter((r) => ticked.has(r.name) || r.core).map((r) => r.name)));
    log("Saved enabled.txt (" + ticked.size + " mods on). Old copy: enabled.txt.bak");
    call("toast", "Saved enabled.txt");
    loadMods();
});
$("pick-mods").onclick = guard(() => call("pickFolder", "mods"));

// ---------------------------------------------------------------------------------------------
// Game folder tab: patch / check / restore, like the PC patchers
// ---------------------------------------------------------------------------------------------
$("pick-game").onclick = guard(() => call("pickFolder", "game"));

function needGame() {
    if (!state.game) throw new Error("Pick the game folder first.");
    const app = gameBase();
    if (!app) throw new Error("No index.html in " + state.game + " (or its assets/www or extracted/apk/assets/www). " +
        "Pick the folder of the unpacked game.");
    return app;
}

// The files the engine's build() reads, copied out of the picked folders for the worker.
function snapshot(app, mods) {
    const backup = F.join(mods, "backup");
    const files = {}, dirs = {};
    dirs[app] = F.list(app);
    dirs[mods] = F.list(mods);
    const hasBackup = F.isDir(backup);
    if (hasBackup) dirs[backup] = F.list(backup);
    const take = (p) => { files[p] = F.read(p); };
    if (hasBackup) for (const n of dirs[backup]) if (n.endsWith(".js") || n === "index.html") take(F.join(backup, n));
    for (const n of dirs[app]) {
        if (n === "index.html" || (n.endsWith(".js") && !n.startsWith("._") && !(hasBackup && dirs[backup].includes(n)))) {
            const p = F.join(app, n);
            if (F.isFile(p)) take(p);
        }
    }
    for (const n of dirs[mods]) if (/\.(mod|js)$/i.test(n) || n.toLowerCase() === "enabled.txt") {
        const p = F.join(mods, n);
        if (F.isFile(p)) take(p);
    }
    // The CORE folder (engine.modSet): its listing and its mod files.
    const coreDir = E.coreDirIn(mods, F);
    if (coreDir) {
        const core = F.join(mods, coreDir);
        dirs[core] = F.list(core);
        for (const n of dirs[core]) if (/\.(mod|js)$/i.test(n) && F.isFile(F.join(core, n))) take(F.join(core, n));
    }
    return { files, dirs };
}

function buildInWorker(job) {
    return new Promise((resolve) => {
        const w = new Worker("patch-worker.js");
        w.onmessage = (e) => { w.terminate(); resolve(e.data); };
        w.onerror = (e) => { w.terminate(); resolve({ ok: false, log: ["Build crashed: " + e.message] }); };
        w.postMessage(job);
    });
}

const alreadyPatchedHelp = (backup) => [
    "STOP: this game folder was already patched, but " + backup + " has no clean backup of it.",
    "The game's files already contain mods, so the patcher can't find the text it looks for.",
    "Fix: put a clean copy of the game in the folder again (unpack it from the APK), then patch.",
    "The patcher then makes a fresh backup from the clean files on its own. Nothing was changed.",
];

async function patch(dryRun) {
    const app = needGame(), mods = needMods(), backup = F.join(mods, "backup");
    tab("log");
    log("");
    log("NestPatcher app " + call("appVersion") + (dryRun ? " (check only)" : ""));
    log("Game: " + state.game + " " + app.slice(5));
    log("Mods: " + state.mods + " " + mods.slice(5));
    busy("Reading the game and your mods…");
    await paint();
    if (F.isDir(backup)) E.setAsideOldBackup(app, backup, log, dryRun, F);
    if (E.patchedWithoutBackup(app, backup, F)) { alreadyPatchedHelp(backup).forEach(log); busy(false); return; }
    for (const line of E.strayLines(E.modSet(mods, F).strays)) log("NOTE: " + line);
    const snap = snapshot(app, mods);
    busy("Building " + Object.keys(snap.files).length + " files… (this takes up to a minute)");
    const answer = await buildInWorker({ app, mods, validate: true, files: snap.files, dirs: snap.dirs });
    if (!answer.ok) { answer.log.forEach(log); busy(false); message("The build crashed; see the log."); return; }
    const result = answer.result;
    result.log.forEach(log);
    if (!result.ok) { busy(false); message("Stopped: see the log. Nothing was changed."); return; }
    const runtimeDir = F.join(app, "mods", "nest");
    const previous = F.isDir(runtimeDir) ? F.list(runtimeDir).filter((n) => n.endsWith(".js")) : [];
    const stale = previous.filter((n) => !(n in result.runtimeJs)).sort();
    log("Old runtime scripts to remove: " + (stale.join(", ") || "none"));
    log("Previously patched bundles to restore: " + (result.restoreOnly.join(", ") || "none"));
    if (dryRun) {
        log("DRY RUN: " + result.applied + " replacements, " + Object.keys(result.runtimeJs).length + " runtime files; no changes made.");
        busy(false);
        message("Check passed: " + result.applied + " replacements. Nothing was changed.");
        return;
    }
    busy("Writing the game files…");
    await paint();
    result.log = logger;
    const ok = E.writeToDisk(result, {
        fs: F,
        beforeDone: () => {
            const kitty = F.join(app, "mods", "kitty");
            if (F.isDir(kitty)) { F.removeTree(kitty); log("Removed leftover KittyPatcher files (mods/kitty). NestPatcher uses mods/nest."); }
        },
    });
    busy(false);
    message(ok ? "Done: " + result.applied + " replacements. Start the game to play with your mods." : "Writing failed; the game files were put back. See the log.");
}
$("patch").onclick = guard(() => patch(false));
$("dry-run").onclick = guard(() => patch(true));

$("restore").onclick = guard(async () => {
    const app = needGame(), mods = needMods(), backup = F.join(mods, "backup");
    tab("log");
    log("");
    busy("Restoring…");
    await paint();
    let text;
    if (E.backupFromOtherGameVersion(app, backup, F))
        text = "The backups in " + backup + " are from a different TiTS version than this game (the game was updated since " +
            "they were made). Putting them back would break it. Nothing was changed. To turn mods off, unpack a fresh copy " +
            "of this TiTS version, or turn every mod off on the Mods tab and patch again.";
    else if (E.patchedWithoutBackup(app, backup, F))
        text = "This game folder was patched, but " + backup + " has no clean backup to put back. To get an unmodded game, " +
            "unpack a fresh copy of TiTS. Nothing was changed.";
    else if (!F.isDir(backup)) text = "No backups yet, so the game has never been patched by NestPatcher. Nothing to restore.";
    else {
        const count = E.restoreBackups(app, backup, F);
        text = "RESTORED " + count + " original files and removed mods/nest. Backups were kept.";
    }
    log(text);
    busy(false);
    message(text);
});

// ---------------------------------------------------------------------------------------------
// Game APK tab
// ---------------------------------------------------------------------------------------------
$("pick-apk").onclick = guard(() => call("pickApk"));

let building = false;
$("build-apk").onclick = guard(async () => {
    const mods = needMods();
    if (!state.apk) throw new Error("Pick the official TiTS APK first.");
    tab("log");
    log("");
    busy("Reading the APK… (the first time copies it into the app, about 200 MB)");
    await paint();
    const info = call("apkInfo");
    const names = new Set(info.names);
    const index = info.index === null ? "" : utf8(fromB64(info.index));
    log("APK: " + info.file + " (" + (info.package || "?") + " " + (info.version || "") + ")");
    PLAN.checkApk(names, index, info.file);
    if (info.package && info.package !== "com.fenoxo.tits")
        log("Note: this APK's package is " + info.package + ", not com.fenoxo.tits (the official TiTS app).");
    const tops = PLAN.topFiles(names);
    const full = tops.map((n) => PLAN.WWW + n).concat([PLAN.WWW + "index.html"]);
    const got = call("apkHashes", JSON.stringify(full));
    const hashes = {};
    for (const n of tops) hashes[n] = got[PLAN.WWW + n];
    hashes["index.html"] = got[PLAN.WWW + "index.html"];
    const modSet = E.modSet(mods, F);
    const modNames = modSet.files.concat(F.list(mods).filter((n) => n.toLowerCase() === "enabled.txt" && F.isFile(F.join(mods, n))));
    const picked = PLAN.pickMods(modNames);
    const plan = PLAN.plan({ names, index, hashes, apkName: info.file, modFiles: picked.modFiles, enabled: picked.enabled });
    log("Game scripts started by the loader: " + plan.scripts.join(", "));
    log("Bundled mods: " + picked.modFiles.length + " files" + (picked.enabled ? " + enabled.txt" : ""));
    const coreCount = modSet.coreDir ? Object.keys(modSet.paths).filter((n) => modSet.paths[n].startsWith(F.join(mods, modSet.coreDir) + "/")).length : 0;
    log(modSet.coreDir ? "Core mods from the " + modSet.coreDir + " folder: " + coreCount + " files (in the count above)"
        : "No " + E.CORE_DIR + " folder in the mods folder: the Core mods aren't in this build.");
    for (const line of E.strayLines(modSet.strays)) log("NOTE: " + line);
    const files = plan.files.map((f) => (f.from === "mods" ? { name: f.name, from: "path", path: modSet.paths[f.file] || F.join(mods, f.file) } : f));
    building = true;
    busy("Building the APK…");
    call("buildApk", JSON.stringify({ index: plan.index, files }));
});

$("install-apk").onclick = guard(async () => {
    const r = call("installApk");
    if (r === "needsPermission") message("Allow NestPatcher to install apps in the settings screen that opened, then come back and tap Install again.");
    else if (r === "conflict") {
        $("apk-conflict").hidden = false;
        message("The official TiTS app is still installed. Save your characters to files in it first, remove it, then tap Install again.");
    } else busy("Installing…");
});
$("save-apk").onclick = guard(() => call("saveApk", "TiTS-mods.apk"));
$("open-game").onclick = guard(() => call("launchGame"));
$("launch-game").onclick = guard(() => call("launchGame"));
$("uninstall-game").onclick = guard(() => call("uninstallGame"));
$("export-key").onclick = guard(() => call("exportKey"));
$("import-key").onclick = guard(() => {
    if (state.key && !confirm("Replace this app's signing key? Games signed with the current key can then only be updated after removing them."))
        return;
    call("importKey");
});

// ---------------------------------------------------------------------------------------------
// Game Windows, Game Mac App and Game AppImage tabs: made from the unzipped Windows TiTS folder, saved in the picked
// output folder (or the mods folder's NestPatched); MainActivity.kt and desktop/DesktopBuild.kt do the work
// ---------------------------------------------------------------------------------------------
for (const b of document.querySelectorAll(".pick-desktop")) b.onclick = guard(() => call("pickWindowsGame"));
for (const b of document.querySelectorAll(".pick-out")) b.onclick = guard(() => call("pickFolder", "out"));
for (const b of document.querySelectorAll(".reset-out")) b.onclick = guard(() => { call("resetOutFolder"); refresh(); });
for (const b of document.querySelectorAll(".save-desktop")) b.onclick = guard(() => call("saveDesktop"));

const DESKTOP_KINDS = {
    windows: () => ["Windows zip", "x64"],
    mac: () => ["Mac app (" + ($("mac-arch").value === "arm64" ? "Apple Silicon" : "Intel") + ")", $("mac-arch").value],
    appimage: () => ["AppImage (" + ($("appimage-arch").value === "arm64" ? "ARM64" : "x86_64") + ")", $("appimage-arch").value],
};
function desktopBusy(text) { busy(text); $("busy-stop").hidden = false; $("busy-stop").disabled = false; }

function makeDesktop(kind) {
    return guard(async () => {
        const mods = needMods();
        if (!state.wingame) throw new Error("Pick the unzipped Windows TiTS folder first.");
        const [what, arch] = DESKTOP_KINDS[kind]();
        tab("log");
        log("");
        log("NestPatcher app " + call("appVersion") + ": " + what);
        log("TiTS folder: " + state.wingame);
        log("Mods: " + state.mods + " " + mods.slice(5));
        busy("Reading your mods…");
        await paint();
        const count = call("desktopBuild", kind, arch, mods);
        log("Mod files taken along: " + count);
        desktopBusy("Making the " + what + "…");
    });
}
$("make-windows").onclick = makeDesktop("windows");
$("make-mac").onclick = makeDesktop("mac");
$("make-appimage").onclick = makeDesktop("appimage");
$("busy-stop").onclick = guard(() => {
    call("desktopCancel");
    $("busy-stop").disabled = true;
    $("busy-text").textContent = "Stopping…";
});

// ---------------------------------------------------------------------------------------------
// Log tab
// ---------------------------------------------------------------------------------------------
$("copy-log").onclick = guard(() => { call("copyText", logLines.join("\n")); call("toast", "Log copied"); });
$("clear-log").onclick = () => { logLines.length = 0; $("log").textContent = ""; };

// ---------------------------------------------------------------------------------------------
// Answers from the app
// ---------------------------------------------------------------------------------------------
function refresh() {
    try { F.forget(); refreshState(); loadMods(); }
    catch (err) { log("ERROR: " + err.message); }
}

window.NestApp = {
    onEvent(ev) {
        switch (ev.type) {
            case "picked":
                if (ev.kind === "game") gameBaseCache = null;
                refresh();
                if (ev.kind === "game" && !gameBase())
                    message("There is no index.html in that folder (or in assets/www or extracted/apk/assets/www below it). Pick the folder of the unpacked game.");
                break;
            case "progress":
                log(ev.text);
                // During a desktop build the Stop button stays; after Stop is pressed the text stays "Stopping…".
                if ($("busy-stop").hidden) busy(ev.text);
                else if (!$("busy-stop").disabled) $("busy-text").textContent = ev.text;
                break;
            case "desktopBuilt":
                log("DONE: " + ev.name + " (" + (ev.size / 1048576).toFixed(1) + " MB), saved in " + ev.where + ".");
                busy(false);
                refresh();
                tab(["windows", "mac", "appimage"].includes(ev.kind) ? ev.kind : "mac");
                break;
            case "desktopStopped":
                log("STOPPED: " + ev.message);
                busy(false);
                refresh();
                message(ev.message);
                break;
            case "built":
                building = false;
                log("Built TiTS with mods: " + (ev.size / 1048576).toFixed(1) + " MB, signed (" + ev.schemes + ").");
                busy(false);
                refresh();
                tab("apk");
                break;
            case "installed":
                busy(false); log("Installed."); refresh(); message("Installed. Open TiTS: the mod list shows when it starts.");
                break;
            case "installFailed":
                busy(false);
                log("Install failed (" + ev.status + "): " + ev.message);
                if (ev.status !== 3) message("Android did not install it: " + (ev.message || "status " + ev.status) +
                    "\nIf the official TiTS app is installed, it must be removed first (save your characters to files before).");
                break;
            case "saved": busy(false); message("Saved " + ev.name + "."); break;
            case "keyExported": message("Exported the key as " + ev.name + ". Keep it safe."); refresh(); break;
            case "keyImported": message("Imported the key.\n" + ev.fingerprint); refresh(); break;
            case "cancelled": if (!building) busy(false); break;
            case "error": building = false; busy(false); log("ERROR: " + ev.message); message(ev.message); break;
            case "resume": if (!busyNow) refresh(); break;
        }
    },
    back() {
        if (busyNow) return true;
        if (!$("message").hidden) { $("message").hidden = true; return true; }
        if (currentTab !== "mods") { tab("mods"); return true; }
        return false;
    },
};

try { $("version").textContent = "app " + call("appVersion"); } catch (e) { /* outside the app */ }
refresh();
// The page was reloaded while a desktop build runs (the app keeps building): show it again.
if (state.desktopRunning) { tab("log"); desktopBusy("A desktop build is running…"); }
})();
