// NestPatcher's desktop patcher (Windows, Linux, Mac, Termux): finding the game, settings,
// patching, restoring, app.asar, source search and bug reports. Port of the Python
// src/engine.py (now in reference/python/). Building the patched files is the shared engine,
// loader/engine.js, which the in-game loader and the Android loader use too.
//
// State lives in S (Python's module globals): S.GAME, S.APP, S.MODS, ... Front ends (cli.js,
// gui.js, mac.js) read and set it through the functions below.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");
const E = require("../loader/engine.js");
const C = require("./config.js");
const zip = require("./zip.js");

// --------------------------------------------------------------------------------------------
// Where things live
// --------------------------------------------------------------------------------------------

// The folder that holds this tool: for a bundled .exe or AppImage, the folder the user sees.
function toolRoot() {
    if (process.env.NESTPATCHER_HOME) return path.resolve(process.env.NESTPATCHER_HOME);
    if (process.env.APPIMAGE) return path.dirname(path.resolve(process.env.APPIMAGE));
    // In a single-file patcher __filename is that file (in a native program, the program itself);
    // run from src/ it is src/patcher.js. Inside NestPatcher.app it is .../NestPatcher.app/
    // Contents/MacOS/NestPatcher: the folder that holds the .app is the user's.
    const here = path.dirname(path.resolve(__filename));
    const app = here.match(/^(.*)[\/\\][^\/\\]+\.app[\/\\]Contents[\/\\]MacOS$/);
    return app ? app[1] : here;
}

function detectPlatform() {
    if (process.env.TERMUX_VERSION || isDir("/data/data/com.termux")) return "android";
    if (process.platform === "win32") return "windows";
    if (process.platform === "darwin") return "mac";
    return "linux";
}

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch (e) { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch (e) { return false; } };
const exists = (p) => { try { fs.lstatSync(p); return true; } catch (e) { return false; } };
const listDir = (p) => fs.readdirSync(p);
const sorted = (a) => a.slice().sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
const home = () => os.homedir();
const expandUser = (p) => (p === "~" || p.startsWith("~/") || p.startsWith("~\\") ? path.join(home(), p.slice(1)) : p);
const readText = (p) => E.decode(fs.readFileSync(p));
const writeText = (p, text) => fs.writeFileSync(p, text, "utf8");
const rmTree = (p) => fs.rmSync(p, { recursive: true, force: true });
// time.strftime("%Y-%m-%d_%H-%M-%S"), local time
function stamp() {
    const d = new Date(), z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "_" + z(d.getHours()) + "-" +
        z(d.getMinutes()) + "-" + z(d.getSeconds());
}
// Python's repr() of a str, for the source-search report.
function pyRepr(s) {
    const q = s.includes("'") && !s.includes('"') ? '"' : "'";
    let out = q;
    for (const ch of s) {
        const c = ch.codePointAt(0);
        if (ch === "\\") out += "\\\\";
        else if (ch === q) out += "\\" + q;
        else if (ch === "\n") out += "\\n";
        else if (ch === "\r") out += "\\r";
        else if (ch === "\t") out += "\\t";
        else if (c < 0x20 || c === 0x7f) out += "\\x" + c.toString(16).padStart(2, "0");
        else out += ch;
    }
    return out + q;
}

const S = {
    ROOT: toolRoot(),
    PLATFORM: detectPlatform(),
    MODS: "", GAME: "", RESOURCES: "", APP: "",
    BACKUP: "", LOGS: "", RUNTIME_DIR: "", ENABLED: "", LOG_PATH: "",
    LOG_HOOKS: [],        // the GUI adds a function here to see every log line as it happens
    ALREADY_PATCHED_HELP: null,   // a front end with its own fix-it steps (Termux) sets this
};
S.SETTINGS = path.join(S.ROOT, C.SETTINGS_NAME);
// NestPatcher keeps its own names everywhere so it can never be mixed up with LibraKitty's
// KittyPatcher: nestmods/ for mods, mods/nest/ inside the game.
const MODS_DIR_NAME = "nestmods";
const OLD_MODS_DIR_NAME = "kitty-mods";
const RUNTIME_NAME = E.RUNTIME_NAME;

function setMods(p) {
    S.MODS = path.resolve(expandUser(p));
    S.BACKUP = path.join(S.MODS, "backup");
    S.LOGS = path.join(S.MODS, "logs");
    S.ENABLED = path.join(S.MODS, "enabled.txt");
    S.LOG_PATH = path.join(S.LOGS, "ModPatchLog.txt");
}
setMods(path.join(S.ROOT, MODS_DIR_NAME));

// A folder that holds the game's web files directly.
function isWww(folder) {
    if (!isFile(path.join(folder, "index.html"))) return false;
    try { return listDir(folder).some((n) => n.startsWith("main.") && n.endsWith(".js")); } catch (e) { return false; }
}

// Turn whatever the user pointed at into [game, resources, app]: the game folder, its resources
// folder, resources/app, the .exe or Linux binary in the game folder, a TiTS.app bundle, or a
// bare www folder (an extracted APK's assets/www or the browser build).
function resolveGame(p) {
    p = p.trim().replace(/^["']+|["']+$/g, "");
    p = path.resolve(expandUser(p));
    p = p.replace(/[\/\\]+$/, "") || p;
    if (isFile(p)) p = path.dirname(p);
    if (p.endsWith(".app") && isDir(path.join(p, "Contents", "Resources"))) {
        const resources = path.join(p, "Contents", "Resources");
        return [p, resources, path.join(resources, "app")];
    }
    const base = path.basename(p).toLowerCase();
    if (base === "app" && path.basename(path.dirname(p)).toLowerCase() === "resources") {
        const resources = path.dirname(p);
        return [path.dirname(resources), resources, p];
    }
    if (base === "resources" && (isDir(path.join(p, "app")) || isFile(path.join(p, "app.asar"))))
        return [path.dirname(p), p, path.join(p, "app")];
    const resources = path.join(p, "resources");
    if (isDir(path.join(resources, "app")) || isFile(path.join(resources, "app.asar")))
        return [p, resources, path.join(resources, "app")];
    for (const inner of [path.join(p, "assets", "www"), path.join(p, "www"), p])
        if (isWww(inner)) return [p, "", inner];
    // Unknown layout: assume an Electron folder so error messages name resources/app.
    return [p, resources, path.join(resources, "app")];
}

function setGame(p) {
    [S.GAME, S.RESOURCES, S.APP] = resolveGame(p);
    S.RUNTIME_DIR = path.join(S.APP, "mods", "nest");
}

function loadSettings() {
    // Fall back to the file saved under the old KittyPatcher name, so nobody has to pick their
    // folders again after the rename.
    const older = [C.SETTINGS_NAME.replace("NestPatcher", "KittyPatcher")].concat(C.OLD_SETTINGS || []);
    for (const p of [S.SETTINGS].concat(older.map((n) => path.join(S.ROOT, n)))) {
        try {
            const data = JSON.parse(E.decode(fs.readFileSync(p), { sig: true }));
            if (data && typeof data === "object" && !Array.isArray(data)) return data;
        } catch (e) { /* try the next */ }
    }
    return {};
}

function saveSettings(data) {
    writeText(S.SETTINGS, JSON.stringify(data, null, 2));
    say("Saved settings to " + S.SETTINGS);
}

function looksLikeGame(folder) {
    const [, resources, app] = resolveGame(folder);
    return isFile(path.join(app, "index.html")) || (!!resources && isFile(path.join(resources, "app.asar")));
}

function searchPlaces() {
    const h = home();
    let places = [S.ROOT, path.dirname(S.ROOT)];
    const env = process.env;
    if (S.PLATFORM === "windows") {
        const base = env.USERPROFILE || h;
        places.push(...["Desktop", "Downloads", "Documents", "Games"].map((sub) => path.join(base, sub)));
        places.push(path.join(base, "OneDrive", "Desktop"));
        places.push(env.ProgramFiles || "C:\\Program Files", env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
            path.join(env.LOCALAPPDATA || "", "Programs"), "C:\\Games");
    } else if (S.PLATFORM === "mac") {
        places.push("/Applications", path.join(h, "Applications"), path.join(h, "Downloads"), path.join(h, "Desktop"));
    } else if (S.PLATFORM === "android") {
        const shared = path.join(h, "storage", "shared");
        places.push(path.join(shared, "git.gay-repos", "TITS-Modding", "extracted", "apk"), path.join(shared, "Download"));
    } else {
        places.push(...["Games", "games", "Downloads", "Desktop", "Applications", "Documents"].map((sub) => path.join(h, sub)));
        places.push(path.join(h, ".local", "share"), "/opt");
    }
    return places.filter((p) => p && isDir(p));
}

// Look two folders deep for TiTS-looking game folders.
function findGames() {
    const found = [];
    for (const place of searchPlaces()) {
        if (looksLikeGame(place) && !found.includes(place) && place !== S.ROOT) found.push(place);
        let names;
        try { names = sorted(listDir(place)); } catch (e) { continue; }
        for (const name of names) {
            const low = name.toLowerCase();
            if (!low.includes("tits") && !low.includes("tainted") && !low.includes("trials")) continue;
            const first = path.join(place, name);
            const candidates = [first];
            if (isDir(first)) {
                try { candidates.push(...sorted(listDir(first)).map((sub) => path.join(first, sub))); } catch (e) { /* skip */ }
            }
            for (const c of candidates) {
                if (isDir(c) && looksLikeGame(c)) {
                    const game = resolveGame(c)[0];
                    if (!found.includes(game)) found.push(game);
                }
            }
        }
    }
    if (looksLikeGame(S.ROOT) && !found.includes(S.ROOT)) found.unshift(S.ROOT);
    return found;
}

// A program on PATH (or in a usual place that is not always on PATH).
function whichTool(...names) {
    const extra = S.PLATFORM === "windows" ? [] : ["/usr/local/bin", "/usr/bin", "/opt/homebrew/bin",
        path.join(home(), ".volta", "bin"), path.join(home(), ".local", "bin"), "/data/data/com.termux/files/usr/bin"];
    const dirs = (process.env.PATH || "").split(path.delimiter).filter(Boolean).concat(extra);
    const exts = S.PLATFORM === "windows" ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";").concat([""]) : [""];
    for (const name of names) {
        for (const dir of dirs) {
            for (const ext of exts) {
                const candidate = path.join(dir, name + ext.toLowerCase());
                try { fs.accessSync(candidate, fs.constants.X_OK); if (isFile(candidate)) return candidate; } catch (e) { /* next */ }
            }
        }
    }
    return null;
}

const OS_RELEASE = "/etc/os-release";
function osRelease() {
    const info = {};
    try {
        for (const line of fs.readFileSync(OS_RELEASE, "utf8").split("\n")) {
            const at = line.indexOf("=");
            if (at > 0) info[line.slice(0, at)] = line.slice(at + 1).trim().replace(/^"+|"+$/g, "");
        }
    } catch (e) { /* none */ }
    return info;
}

// debian, fedora, arch, suse or "" from /etc/os-release. Nobara counts as fedora.
function distroFamily() {
    const info = osRelease();
    const ids = ((info.ID || "") + " " + (info.ID_LIKE || "")).toLowerCase().split(/\s+/).filter(Boolean);
    const families = [
        ["fedora", ["fedora", "nobara", "rhel", "centos", "ultramarine", "bazzite"]],
        ["debian", ["debian", "ubuntu", "linuxmint", "pop", "elementary", "zorin", "raspbian"]],
        ["arch", ["arch", "manjaro", "endeavouros", "cachyos", "steamos"]],
        ["suse", ["suse", "opensuse", "opensuse-tumbleweed", "opensuse-leap"]],
    ];
    for (const [family, names] of families) if (ids.some((id) => names.includes(id))) return family;
    return "";
}

// How to get a newer Node.js, for a patcher started with one that is too old.
function nodeInstallHint() {
    if (S.PLATFORM === "windows")
        return "Install Node.js LTS: open PowerShell and run  winget install OpenJS.NodeJS.LTS\n" +
            "(or download the Windows installer from https://nodejs.org). Then close and reopen this window.";
    if (S.PLATFORM === "mac") return "Install Node.js with: brew install node   (or the macOS installer from nodejs.org)";
    if (S.PLATFORM === "android") return "Install Node.js in Termux with: pkg install nodejs";
    const family = distroFamily();
    if (family === "fedora") return "Install Node.js with: sudo dnf install nodejs";
    if (family === "debian") return "Install Node.js with: sudo apt update && sudo apt install nodejs";
    if (family === "arch") return "Install Node.js with: sudo pacman -S nodejs";
    if (family === "suse") return "Install Node.js with: sudo zypper install nodejs";
    return "Install Node.js from your package manager (the package is usually called nodejs).";
}

// --------------------------------------------------------------------------------------------
// Output
// --------------------------------------------------------------------------------------------

// A closed output (piped into `head`, a GUI that went away) must not crash a patch half-way.
for (const stream of [process.stdout, process.stderr]) stream.on("error", (err) => { if (err.code !== "EPIPE") throw err; });

function say(message) {
    try { process.stdout.write(message + "\n"); } catch (err) { if (err.code !== "EPIPE") throw err; }
    for (const hook of S.LOG_HOOKS) hook(message);
}

function log(message) {
    say(message);
    fs.mkdirSync(S.LOGS, { recursive: true });
    fs.appendFileSync(S.LOG_PATH, message + "\n", "utf8");
}

// A log list for the engine: every line it adds is shown and saved straight away.
function liveLog() {
    const lines = [];
    lines.push = (...items) => { for (const m of items) { Array.prototype.push.call(lines, m); log(m); } return lines.length; };
    return lines;
}

// --------------------------------------------------------------------------------------------
// Mods
// --------------------------------------------------------------------------------------------

const CASE_FIXED = {};
function enabledNames() {
    for (const k of Object.keys(CASE_FIXED)) delete CASE_FIXED[k];
    return E.enabledNames(S.MODS, CASE_FIXED);
}

function loadGameFiles() { return E.loadGameFiles(S.APP, S.BACKUP); }

// True when index.html already loads NestPatcher or KittyPatcher scripts but the mods folder
// has no clean index.html backup: the game's .js files are already modded with no clean copy to
// patch from, so patching again would MISS (or apply mods twice), and the modded files would be
// saved as the "original" backup.
function patchedWithoutBackup() {
    const indexPath = path.join(S.APP, "index.html");
    if (!isFile(indexPath) || isFile(path.join(S.BACKUP, "index.html"))) return false;
    const source = readText(indexPath);
    return E.cleanIndex(source) !== source;
}

// The game's own <script src> files in an index.html (NestPatcher/KittyPatcher tags left out).
function gameScriptNames(source) {
    const names = new Set();
    for (const m of source.matchAll(/<script\b[^>]*\bsrc=["']?([^"'\s>]+)/gi)) {
        const src = m[1];
        const low = src.toLowerCase();
        if (!low.startsWith("mods/kitty/") && !low.startsWith("mods/nest/")) names.add(src);
    }
    return names;
}

// True when the clean index.html backup belongs to another TiTS version than the game. After an
// update main.<hash>.js gets a new name, so the old backup would point the game at files that no
// longer exist (black screen), and Restore would put the old game's page back.
function backupFromOtherGameVersion() {
    const indexPath = path.join(S.APP, "index.html");
    const backupPath = path.join(S.BACKUP, "index.html");
    if (!(isFile(indexPath) && isFile(backupPath))) return false;
    const current = gameScriptNames(readText(indexPath));
    const saved = gameScriptNames(readText(backupPath));
    return current.size > 0 && saved.size > 0 && !(current.size === saved.size && [...current].every((n) => saved.has(n)));
}

// Move a backup made for another TiTS version out of the way. Returns true when it did.
function setAsideOldBackup(dryRun = false) {
    if (!backupFromOtherGameVersion()) return false;
    if (dryRun) {
        log("NOTE: the backups in " + S.BACKUP + " are from a different TiTS version than the game.");
        log("  A real patch will move them aside (to backup-old-...) and make fresh ones from this game.");
        return false;
    }
    const target = S.BACKUP.replace(/[\\/]+$/, "") + "-old-" + stamp();
    fs.renameSync(S.BACKUP, target);
    // Bundles the update didn't change keep their file name (it is a hash of the content), so
    // their clean copies are still right: keep using those.
    let kept = 0;
    for (const name of listDir(target)) {
        if (name.endsWith(".js") && isFile(path.join(S.APP, name))) {
            fs.mkdirSync(S.BACKUP, { recursive: true });
            E.copyFile(path.join(target, name), path.join(S.BACKUP, name));
            kept++;
        }
    }
    log("NOTE: the backups were made for a different TiTS version (the game was updated).");
    if (kept) log("  Kept the clean copies of " + kept + " game file(s) the update didn't change.");
    log("  Moved them to " + target + " and will make fresh ones from this game.");
    log("  You can delete that folder once the game works.");
    return true;
}

function alreadyPatchedHelp() {
    log("STOP: this game copy was already patched, but " + S.BACKUP + " has no clean backup of it.");
    log("The game's files already contain mods, so the patcher can't find the text it looks for.");
    log("This happens with a game folder that was patched somewhere else and then shared or");
    log("copied, or when the nestmods folder (with its backup folder) was replaced.");
    log("Fix:");
    log("  1. Unzip a fresh copy of TiTS into a new folder.");
    log("  2. Delete this backup folder if it exists: " + S.BACKUP);
    log("  3. Point the patcher at the fresh game and patch again.");
    log("If this copy already has the mods you want, you can also just play it as it is.");
    log("Nothing was changed.");
}

// --------------------------------------------------------------------------------------------
// Is the game running?
// --------------------------------------------------------------------------------------------

// Programs that can sit in the game folder but are not the game. Our own launcher and
// LibraKitty's patcher are here so running the patcher from inside the game folder doesn't look
// like "TiTS is running".
const NOT_GAME_EXES = ["unins", "notification_helper", "crashpad", "nestpatcher", "kittypatcher",
    "python", "py.exe", "pyw.exe", "node.exe", "node"];
const notGame = (low) => NOT_GAME_EXES.some((p) => low.startsWith(p));

// Executables in the game folder, used to tell whether the game is open.
function gameExecutables() {
    const names = [];
    try {
        for (const name of listDir(S.GAME)) {
            const p = path.join(S.GAME, name);
            if (!isFile(p)) continue;
            const low = name.toLowerCase();
            if (S.PLATFORM === "windows") {
                if (low.endsWith(".exe") && !notGame(low)) names.push(name);
            } else {
                let x = false;
                try { fs.accessSync(p, fs.constants.X_OK); x = true; } catch (e) { /* not executable */ }
                if (x && !name.includes(".") && !low.startsWith("chrome")) names.push(name);
            }
        }
    } catch (e) { /* none */ }
    return names;
}

// realpath that never throws (Wine drive letters can make it fail).
function safeRealpath(p) {
    try { return fs.realpathSync.native(p); } catch (e) { return path.resolve(p); }
}

const hidden = { windowsHide: true };
function run(cmd, args, opts = {}) {
    try {
        return cp.spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 64 << 20 }, hidden, opts));
    } catch (e) {
        return { error: e, status: null, stdout: "", stderr: String(e.message) };
    }
}

let WINE = null;
// True when this runs on Linux or a Mac through Wine/Proton/CrossOver (Windows Node.js there).
function runningUnderWine() {
    if (WINE === null) {
        WINE = false;
        if (S.PLATFORM === "windows") {
            const r = run("reg", ["query", "HKLM\\Software\\Wine"]);
            WINE = r.status === 0;
        }
    }
    return WINE;
}

// Tell Wine users the native Linux build is the better fit (it is what we test).
function warnWine() {
    if (!runningUnderWine()) return false;
    say("NOTE: This is the Windows build running through Wine/Proton on Linux or Mac.");
    say("  It should still work, but on Linux the Linux AppImage (NestPatcher_GUI_..._x86_64.AppImage)");
    say("  or the Linux patcher script is the better choice. It patches the Windows copy of");
    say("  TiTS too. Either way, close TiTS before you patch.");
    return true;
}

// Full program paths for these Windows process ids. A path that can't be read is null.
function windowsProcessPaths(pids) {
    const paths = new Map(pids.map((pid) => [pid, null]));
    if (!pids.length) return paths;
    const script = "Get-Process -Id " + pids.join(",") +
        " -ErrorAction SilentlyContinue | ForEach-Object { \"$($_.Id)|$($_.Path)\" }";
    const r = run("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], { timeout: 20000 });
    for (const line of String(r.stdout || "").split(/\r?\n/)) {
        const t = line.trim();
        const at = t.indexOf("|");
        if (at < 0) continue;
        const pid = t.slice(0, at), p = t.slice(at + 1).trim();
        if (/^\d+$/.test(pid) && paths.has(Number(pid)) && p) paths.set(Number(pid), p);
    }
    return paths;
}

// A small CSV reader for `tasklist /FO CSV /NH` (quoted fields, "" escapes).
function csvRows(text) {
    const rows = [];
    for (const line of text.split(/\r?\n/)) {
        if (!line) continue;
        const row = [];
        let i = 0;
        while (i <= line.length) {
            if (line[i] === '"') {
                let v = "";
                i++;
                while (i < line.length) {
                    if (line[i] === '"' && line[i + 1] === '"') { v += '"'; i += 2; }
                    else if (line[i] === '"') { i++; break; }
                    else v += line[i++];
                }
                row.push(v);
                i++;        // the comma
            } else {
                const at = line.indexOf(",", i);
                const end = at < 0 ? line.length : at;
                row.push(line.slice(i, end));
                i = end + 1;
            }
            if (i > line.length) break;
        }
        rows.push(row);
    }
    return rows;
}

// Process ids from `tasklist /FO CSV /NH` output whose program name is one of the game's.
function windowsGamePids(tasklistCsv, exes, skipPids) {
    const pids = [];
    for (const row of csvRows(tasklistCsv)) {
        if (row.length < 2 || !exes.has(row[0].trim().toLowerCase())) continue;
        const t = row[1].trim();
        if (!/^\d+$/.test(t)) continue;
        const pid = Number(t);
        if (!skipPids.has(pid)) pids.push(pid);
    }
    return pids;
}

// Which process (truthy) runs from the game folder. A same-named program elsewhere doesn't
// count. When Windows hides a path we can't tell, so we play safe and count it.
function windowsRunningFromGame(paths) {
    const gameReal = safeRealpath(S.GAME).toLowerCase().replace(/[\\/]+$/, "") + path.sep;
    for (const pid of [...paths.keys()].sort((a, b) => a - b)) {
        const p = paths.get(pid);
        if (p === null) return "process " + pid + " (Windows didn't say where it runs from)";
        if (safeRealpath(p).toLowerCase().startsWith(gameReal)) return p + " (process " + pid + ")";
    }
    return "";
}

// Which process (truthy) runs from this game, from `ps -axww -o pid=,ppid=,command=` output.
// Matches the game's full path (TiTS.app/Contents/MacOS/..., or a TiTS.exe run through
// Wine/CrossOver), so a TiTS.app elsewhere doesn't count, and the patcher itself and whatever
// started it never count.
function macRunningFromGame(psOutput, game, myPid) {
    let root = game ? safeRealpath(game).replace(/\/+$/, "") : "";
    if (!root) return false;
    const wanted = [root + "/"];
    if (root.startsWith("/")) wanted.push("z:" + root.replace(/\//g, "\\").toLowerCase() + "\\");
    const rows = [], parents = new Map();
    for (const line of psOutput.split("\n")) {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 3 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) continue;
        const m = line.trim().match(/^\S+\s+\S+\s+(.*)$/);
        rows.push([Number(parts[0]), m[1]]);
        parents.set(Number(parts[0]), Number(parts[1]));
    }
    const skip = new Set();
    let pid = myPid;
    while (pid && !skip.has(pid) && skip.size < 64) { skip.add(pid); pid = parents.get(pid) || 0; }
    for (const [p, command] of rows) {
        if (skip.has(p)) continue;
        const low = command.toLowerCase();
        for (const want of wanted) {
            const spot = low.indexOf(want.toLowerCase());
            if (spot < 0) continue;
            const program = command.slice(spot + want.length).split(/[\/\\]/)[0].toLowerCase();
            if (["nestpatcher", "kittypatcher", "python", "node", "open tits.command"].some((x) => program.startsWith(x))) continue;
            return command + " (process " + p + ")";
        }
    }
    return false;
}

function macGameRunning(game) {
    const r = run("ps", ["-axww", "-o", "pid=,ppid=,command="]);
    if (r.error) return false;
    return macRunningFromGame(String(r.stdout || ""), game, process.pid);
}

function gameRunning() {
    if (!S.GAME || !S.RESOURCES) return false;
    if (S.PLATFORM === "windows") {
        const exes = new Set(gameExecutables().map((n) => n.toLowerCase()));
        if (!exes.size) return false;
        const r = run("tasklist", ["/FO", "CSV", "/NH"]);
        if (r.error) return false;
        // Never count the patcher itself or the launcher that started it.
        const skip = new Set([process.pid, process.ppid]);
        const pids = windowsGamePids(String(r.stdout || ""), exes, skip);
        if (!pids.length) return false;
        return windowsRunningFromGame(windowsProcessPaths(pids));
    }
    if (S.PLATFORM === "mac") return macGameRunning(S.GAME);
    return linuxRunningFromGame("/proc");
}

// Our own process id and every parent above it (AppImage runtime, shell, launcher).
function linuxAncestors(procRoot) {
    const found = new Set([String(process.pid)]);
    let pid = String(process.pid);
    for (let i = 0; i < 64; i++) {
        let parent;
        try {
            const stat = fs.readFileSync(path.join(procRoot, pid, "stat"), "utf8");
            parent = stat.slice(stat.lastIndexOf(")") + 1).trim().split(/\s+/)[1];
        } catch (e) { break; }
        if (!parent || parent === "0" || parent === "1" || found.has(parent)) break;
        found.add(parent);
        pid = parent;
    }
    return found;
}

// The program file of a process, plus its first argument when Wine runs a Windows .exe (Wine
// processes show wine's own file as their program, so the game .exe is only in argv).
function linuxProgramPaths(procRoot, pid) {
    const paths = [];
    try { paths.push(fs.readlinkSync(path.join(procRoot, pid, "exe"))); } catch (e) { /* hidden */ }
    let first = "";
    try {
        const raw = fs.readFileSync(path.join(procRoot, pid, "cmdline"));
        const end = raw.indexOf(0);
        first = E.decode(end < 0 ? raw : raw.subarray(0, end));
    } catch (e) { first = ""; }
    if (/^z:[\\/]/i.test(first)) first = "/" + first.slice(3).replace(/\\/g, "/");
    if (first.startsWith("/") && first.toLowerCase().endsWith(".exe")) paths.push(first);
    return paths;
}

// Which process (truthy) from the game folder is running. The patcher itself (and the AppImage
// or script that started it) never counts, even when it sits inside the game folder.
function linuxRunningFromGame(procRoot) {
    const gameReal = safeRealpath(S.GAME).replace(/\/+$/, "") + "/";
    let pids;
    try { pids = listDir(procRoot).filter((p) => /^\d+$/.test(p)).sort((a, b) => a - b); } catch (e) { return false; }
    const skip = linuxAncestors(procRoot);
    for (const pid of pids) {
        if (skip.has(pid)) continue;
        for (const p of linuxProgramPaths(procRoot, pid)) {
            const real = safeRealpath(p);
            if (!real.startsWith(gameReal)) continue;
            if (notGame(path.basename(real).toLowerCase())) continue;
            return real + " (process " + pid + ")";
        }
    }
    return false;
}

function quitHint() {
    if (S.PLATFORM === "windows") return "Close the game window (or end it in Task Manager).";
    if (S.PLATFORM === "mac") return "Quit it (Cmd+Q).";
    return "Close the game window.";
}

const isPermissionError = (err) => !!err && (err.code === "EACCES" || err.code === "EPERM");

function permissionHint(err) {
    log("PERMISSION DENIED: " + err.message);
    if (S.PLATFORM === "windows") {
        log("Windows blocked writing inside " + S.GAME + ". Fix one of these, then run again:");
        log("  1. Best: copy the whole game folder out of Program Files, e.g. to C:\\Games\\TiTS,");
        log("     and point the patcher at the copy (--game \"C:\\Games\\TiTS\").");
        log("  2. Or right-click the launcher and choose Run as administrator.");
        log("  3. If Windows Security says Controlled folder access blocked it, allow Node.js in");
        log("     Windows Security > Virus & threat protection > Ransomware protection.");
    } else if (S.PLATFORM === "mac") {
        log("macOS blocked writing inside " + S.GAME + ". Fix one of these, then run again:");
        log("  1. System Settings > Privacy & Security > App Management: turn on Terminal.");
        log("  2. Or copy TiTS.app out of /Applications (e.g. to ~/Games) and use --app on the copy.");
        log("  3. If the app belongs to another user, run: sudo chown -R $(whoami) \"" + S.GAME + "\"");
    } else {
        log("Linux blocked writing inside " + S.GAME + ". Fix one of these, then run again:");
        log("  1. Best: copy the game folder somewhere you own, e.g. ~/Games/TiTS, and use --game on it.");
        log("  2. Or take ownership: sudo chown -R \"$USER\" \"" + S.GAME + "\"");
        log("  (A game from a Flatpak or a read-only AppImage cannot be patched in place; see the guide.)");
    }
}

// --------------------------------------------------------------------------------------------
// Patch and restore
// --------------------------------------------------------------------------------------------

// A problem description, or "" when the game and mods folders look usable.
function preflight() {
    if (!isDir(S.MODS))
        return "Mods folder not found: " + S.MODS + "\nCreate it and put enabled.txt plus your .mod/.js files inside.";
    if (!isDir(S.APP)) {
        if (S.RESOURCES && isFile(path.join(S.RESOURCES, "app.asar")))
            return "This game is packed as app.asar. Run once with --unpack-asar (GUI: Unpack app.asar), then patch.";
        return "Game folder not found: " + S.APP;
    }
    if (S.RESOURCES && isFile(path.join(S.RESOURCES, "app.asar")))
        return "STOP: both app/ and app.asar exist. Electron loads app.asar first, so patches would be ignored.\n" +
            "Run --unpack-asar again (it moves app.asar aside) or rename app.asar yourself.";
    return "";
}

// Build the enabled mods into the game. Returns 0 on success, 1 when it stopped.
// opts: { dryRun, fresh, validate (default true), afterBuild() }
function apply(opts = {}) {
    const dryRun = !!opts.dryRun, fresh = !!opts.fresh, validate = opts.validate !== false;
    if (isFile(S.LOG_PATH) && !dryRun) fs.unlinkSync(S.LOG_PATH);
    const problem = preflight();
    if (problem) {
        if (isDir(S.MODS)) log(problem); else say(problem);
        return 1;
    }
    const running = dryRun ? false : gameRunning();
    if (running) {
        log("STOP: TiTS is running. " + quitHint() + " Then run the patcher again.");
        if (typeof running === "string") log("  Found: " + running);
        return 1;
    }
    log("NestPatcher " + C.TOOL_VERSION + " (" + S.PLATFORM + ")");
    log("Game: " + S.APP);
    log("Mods: " + S.MODS);
    if (isDir(S.BACKUP)) setAsideOldBackup(dryRun);
    if (patchedWithoutBackup()) { (S.ALREADY_PATCHED_HELP || alreadyPatchedHelp)(); return 1; }

    const lines = liveLog();
    const textIf = (p) => (isFile(p) ? readText(p) : null);
    const names = enabledNames();
    const result = E.buildCore({
        log: lines,
        index: { app: textIf(path.join(S.APP, "index.html")), backup: textIf(path.join(S.BACKUP, "index.html")) },
        loadFiles: loadGameFiles,      // backups, if present, are the clean baseline
        backupNames: isDir(S.BACKUP) ? listDir(S.BACKUP) : [],
        names, caseFixed: CASE_FIXED,
        hasMod: (n) => isFile(path.join(S.MODS, n)),
        readMod: (n, sig) => E.decode(fs.readFileSync(path.join(S.MODS, n)), { sig }),
        validate, backupLabel: S.BACKUP,
    });
    if (!result.ok) return 1;
    result.app = S.APP;
    result.mods = S.MODS;

    const previous = isDir(S.RUNTIME_DIR) ? listDir(S.RUNTIME_DIR).filter((n) => n.endsWith(".js")) : [];
    const stale = sorted(previous.filter((n) => !(n in result.runtimeJs)));
    log("Fresh rebuild baseline: " + (fresh ? "explicit --fresh" : "automatic backup-based regeneration"));
    log("Old runtime scripts to remove: " + (stale.join(", ") || "none"));
    log("Previously patched bundles to restore: " + (result.restoreOnly.join(", ") || "none"));
    if (dryRun) {
        log("DRY RUN: " + result.applied + " replacements, " + Object.keys(result.runtimeJs).length +
            " runtime files; no changes made.");
        return 0;
    }
    const ok = E.writeToDisk(result, {
        onWriteError: (err) => { if (isPermissionError(err)) permissionHint(err); },
        beforeDone: () => { removeKittyRuntime(); if (opts.afterBuild) opts.afterBuild(); },
    });
    return ok ? 0 : 1;
}

// Put the clean backups back (turns every mod off).
function restoreOriginals() {
    const problem = preflight();
    if (problem) { say(problem); return 1; }
    if (backupFromOtherGameVersion()) {
        say("The backups in " + S.BACKUP + " are from a different TiTS version than this game");
        say("(the game was updated since they were made). Putting them back would break it.");
        say("Nothing was changed. To turn mods off, unzip a fresh copy of this TiTS version,");
        say("or turn every mod off on the Mods tab (or in enabled.txt) and patch again.");
        return 1;
    }
    if (patchedWithoutBackup()) {
        say("This game copy was patched, but " + S.BACKUP + " has no clean backup to put back.");
        say("To get an unmodded game, unzip a fresh copy of TiTS. Nothing was changed.");
        return 1;
    }
    if (!isDir(S.BACKUP)) {
        say("No backups yet, so the game has never been patched by NestPatcher. Nothing to restore.");
        return 0;
    }
    const running = gameRunning();
    if (running) {
        log("STOP: TiTS is running. " + quitHint() + " Then try again.");
        if (typeof running === "string") log("  Found: " + running);
        return 1;
    }
    let count = 0;
    for (const name of sorted(listDir(S.BACKUP))) {
        const source = path.join(S.BACKUP, name);
        if (isFile(source) && (name.endsWith(".js") || name === "index.html")) {
            E.copyFile(source, path.join(S.APP, name));
            count++;
        }
    }
    if (isDir(S.RUNTIME_DIR)) rmTree(S.RUNTIME_DIR);
    removeKittyRuntime();
    log("RESTORED " + count + " original files and removed mods/nest. Backups were kept.");
    return 0;
}

// --------------------------------------------------------------------------------------------
// app.asar (no npm needed)
// --------------------------------------------------------------------------------------------

function readAsarHeader(p) {
    const fd = fs.openSync(p, "r");
    try {
        const head = Buffer.alloc(16);
        if (fs.readSync(fd, head, 0, 16, 0) < 16) throw new Error("app.asar is too small");
        // Chromium pickle: [4][header pickle size][payload size][json length][json]
        const headerSize = head.readUInt32LE(4);
        const jsonLen = head.readUInt32LE(12);
        const json = Buffer.alloc(jsonLen);
        fs.readSync(fd, json, 0, jsonLen, 16);
        return [JSON.parse(json.toString("utf8")), 8 + headerSize];
    } finally { fs.closeSync(fd); }
}

function extractAsar(asarPath, dest) {
    const [header, base] = readAsarHeader(asarPath);
    const unpackedRoot = asarPath + ".unpacked";
    let count = 0;
    const fd = fs.openSync(asarPath, "r");
    try {
        const stack = [[header, dest, unpackedRoot]];
        while (stack.length) {
            const [node, outDir, unpackedDir] = stack.pop();
            fs.mkdirSync(outDir, { recursive: true });
            for (const [name, entry] of Object.entries(node.files || {})) {
                if (name.includes("/") || name.includes("\\") || name === ".." || name === "." || name.includes(":"))
                    throw new Error("unsafe path in app.asar: " + name);
                const out = path.join(outDir, name);
                if (entry.files) stack.push([entry, out, path.join(unpackedDir, name)]);
                else if ("link" in entry) continue;
                else if (entry.unpacked) { E.copyFile(path.join(unpackedDir, name), out); count++; }
                else {
                    let pos = base + Number(entry.offset);
                    let remaining = Number(entry.size);
                    const target = fs.openSync(out, "w");
                    try {
                        const chunk = Buffer.alloc(Math.min(Math.max(remaining, 1), 1 << 20));
                        while (remaining) {
                            const got = fs.readSync(fd, chunk, 0, Math.min(remaining, chunk.length), pos);
                            if (!got) throw new Error("app.asar ended early at " + name);
                            fs.writeSync(target, chunk, 0, got);
                            remaining -= got;
                            pos += got;
                        }
                    } finally { fs.closeSync(target); }
                    if (entry.executable && S.PLATFORM !== "windows") fs.chmodSync(out, 0o755);
                    count++;
                }
            }
        }
    } finally { fs.closeSync(fd); }
    return count;
}

function unpackAsar() {
    if (!S.RESOURCES) { say("This game folder is a plain web folder, so there is no app.asar to unpack."); return 0; }
    const asarPath = path.join(S.RESOURCES, "app.asar");
    if (!isFile(asarPath)) {
        say("No app.asar in " + S.RESOURCES + ". Nothing to unpack (the game is already a plain folder).");
        return 0;
    }
    if (isDir(S.APP)) { say("STOP: " + S.APP + " already exists. Move it aside before unpacking again."); return 1; }
    const staging = S.APP + ".nest-unpacking";
    if (isDir(staging)) rmTree(staging);
    let count;
    try {
        count = extractAsar(asarPath, staging);
        if (!isFile(path.join(staging, "index.html"))) {
            rmTree(staging);
            say("STOP: app.asar has no index.html at its top level, so this is not the expected TiTS layout.");
            return 1;
        }
        fs.renameSync(staging, S.APP);
        fs.renameSync(asarPath, asarPath + ".nest-original");
        if (isDir(asarPath + ".unpacked")) fs.renameSync(asarPath + ".unpacked", asarPath + ".unpacked.nest-original");
    } catch (err) {
        if (isDir(staging)) rmTree(staging);
        if (isPermissionError(err)) { fs.mkdirSync(S.LOGS, { recursive: true }); permissionHint(err); return 1; }
        say("STOP: could not unpack app.asar: " + err.message);
        return 1;
    }
    say("Unpacked " + count + " files to " + S.APP);
    say("Original kept as app.asar.nest-original. Electron now loads the app/ folder.");
    return 0;
}

// --------------------------------------------------------------------------------------------
// Linux: AppImage games
// --------------------------------------------------------------------------------------------

// Unpack a TiTS AppImage into a normal folder next to it, which can be patched.
function extractAppimage(p) {
    p = path.resolve(expandUser(p));
    if (!isFile(p)) { say("AppImage not found: " + p); return null; }
    const target = p.slice(0, p.length - path.extname(p).length) + "-nest";
    if (isDir(target)) { say("Already unpacked: " + target); return target; }
    const work = fs.mkdtempSync(path.join(path.dirname(p), "nest-appimage-"));
    try {
        fs.chmodSync(p, fs.statSync(p).mode | 0o111);
        const r = run(p, ["--appimage-extract"], { cwd: work });
        const extracted = path.join(work, "squashfs-root");
        if (r.error || r.status || !isDir(extracted)) {
            say("STOP: could not unpack the AppImage:\n" + String(r.stderr || r.stdout || (r.error && r.error.message) || "").trim());
            return null;
        }
        fs.renameSync(extracted, target);
    } catch (err) {
        say("STOP: could not unpack the AppImage: " + err.message);
        return null;
    } finally { rmTree(work); }
    require("./export.js").saveGameRuntime(p);
    say("Unpacked to " + target);
    say("From now on start the game with: \"" + path.join(target, "AppRun") + "\"");
    say("After patching you can pack it back into one file with --export-appimage.");
    return target;
}

// --------------------------------------------------------------------------------------------
// Read-only source search (same as Android --find)
// --------------------------------------------------------------------------------------------

// Code-point helpers for findSources (a surrogate pair is one character to Python).
const isHigh = (c) => c >= 0xd800 && c <= 0xdbff;
const isLow = (c) => c >= 0xdc00 && c <= 0xdfff;
function surrogatePairs(s, from, to) {
    let n = 0;
    for (let i = from; i < to; i++) if (isHigh(s.charCodeAt(i)) && isLow(s.charCodeAt(i + 1))) n++;
    return n;
}
function backCodePoints(s, at, n) {
    let i = at;
    while (n-- > 0 && i > 0) { i--; if (i > 0 && isLow(s.charCodeAt(i)) && isHigh(s.charCodeAt(i - 1))) i--; }
    return i;
}
function forwardCodePoints(s, at, n) {
    let i = at;
    while (n-- > 0 && i < s.length) { i += isHigh(s.charCodeAt(i)) && isLow(s.charCodeAt(i + 1)) ? 2 : 1; }
    return i;
}

// Search game JavaScript without modifying game files. Hashed/minified bundles are reported as
// short excerpts rather than whole multi-megabyte lines. Untouched backup copies are preferred.
function findSources(terms, context = 150, maxHits = 30) {
    if (!isDir(S.APP)) { say("Game folder not found: " + S.APP); return 1; }
    fs.mkdirSync(S.LOGS, { recursive: true });
    const reportPath = path.join(S.LOGS, "SourceSearch.txt");
    terms = terms.filter(Boolean);
    const results = ["NestPatcher source search (read-only)", "Game directory: " + S.APP,
        "Terms: " + terms.map(pyRepr).join(", "), ""];
    let fileCount = 0, totalMatches = 0;
    const walk = (dir) => {
        let entries;
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
        const files = sorted(entries.filter((e) => !e.isDirectory()).map((e) => e.name));
        const dirs = sorted(entries.filter((e) => e.isDirectory()).map((e) => e.name));
        for (const filename of files) {
            if (!filename.toLowerCase().endsWith(".js") || filename.startsWith("._")) continue;
            const live = path.join(dir, filename);
            const rel = path.relative(S.APP, live);
            // Use the original backup for top-level game bundles, not a patched copy.
            const backupPath = dir === S.APP ? path.join(S.BACKUP, filename) : null;
            const p = backupPath && isFile(backupPath) ? backupPath : live;
            let source;
            try { source = readText(p); } catch (err) { results.push("READ ERROR " + rel + ": " + err.message); continue; }
            const hits = [];
            for (const term of terms) {
                const count = source.split(term).length - 1;
                if (!count) continue;
                totalMatches += count;
                const excerpts = [];
                let start = 0;
                // Offsets and excerpt widths count characters as Python does (code points, not
                // UTF-16 units), so reports match the Python patcher's.
                let pairs = 0, pairsAt = 0;
                for (let i = 0; i < Math.min(count, maxHits); i++) {
                    const at = source.indexOf(term, start);
                    if (at < 0) break;
                    pairs += surrogatePairs(source, pairsAt, at);
                    pairsAt = at;
                    const lo = backCodePoints(source, at, context);
                    const hi = forwardCodePoints(source, at + term.length, context);
                    const snippet = source.slice(lo, hi).replace(/\r/g, " ").replace(/\n/g, "\n    ");
                    excerpts.push("  offset " + (at - pairs) + ": ..." + snippet + "...");
                    start = at + term.length;
                }
                hits.push("  " + pyRepr(term) + ": " + count + " match(es)" + (count > maxHits ? "; first " + maxHits + " shown" : ""));
                hits.push(...excerpts);
            }
            if (hits.length) {
                fileCount++;
                results.push("FILE: " + rel + (p !== live ? " [clean backup]" : ""));
                results.push(...hits, "");
            }
        }
        for (const d of dirs) walk(path.join(dir, d));
    };
    walk(S.APP);
    results.push("SUMMARY: " + totalMatches + " match(es) across " + fileCount + " JavaScript file(s).");
    writeText(reportPath, results.join("\n") + "\n");
    say(results[results.length - 1]);
    say("Report saved to: " + reportPath);
    return 0;
}

// --------------------------------------------------------------------------------------------
// Info, bug reports
// --------------------------------------------------------------------------------------------

// TiTS keeps its version in main.<hash>.js as e.exports={i8:"x.y.z"}.
function gameVersion() {
    try {
        for (const name of sorted(listDir(S.APP))) {
            if (!(name.startsWith("main.") && name.endsWith(".js"))) continue;
            let p = path.join(S.BACKUP, name);
            if (!isFile(p)) p = path.join(S.APP, name);
            const m = readText(p).match(/\{i8:"(\d+\.\d+\.\d+)"\}/);
            if (m) return m[1];
        }
    } catch (e) { /* unknown */ }
    return "unknown";
}

function systemSummary() {
    const lines = ["NestPatcher: " + C.TOOL_VERSION + " (" + C.TOOL_NAME + "), " + C.CREDIT,
        "Platform: " + S.PLATFORM + " / " + os.type() + "-" + os.release() + "-" + os.arch(),
        "Node.js: " + process.version + (process.env.NESTPATCHER_BUNDLED ? " (bundled)" : "")];
    if (S.PLATFORM === "linux" || S.PLATFORM === "android") {
        const info = osRelease();
        if (Object.keys(info).length) {
            const fam = distroFamily();
            lines.push("Distro: " + (info.PRETTY_NAME || info.ID || "?") + (fam ? " [" + fam + " family]" : ""));
        }
    }
    lines.push("TiTS version: " + gameVersion());
    return lines;
}

function showPaths() {
    say("Settings file: " + S.SETTINGS);
    say("Game folder:   " + S.GAME);
    say("Game files:    " + S.APP + (isDir(S.APP) ? "" : "  (missing)"));
    say("Mods folder:   " + S.MODS + (isDir(S.MODS) ? "" : "  (missing)"));
    say("Backups:       " + S.BACKUP);
    say("Log:           " + S.LOG_PATH);
    for (const line of systemSummary()) say(line);
    return 0;
}

// Swap the home folder and user name out of a report before it is shared.
function privateText(text) {
    const h = home();
    if (h && h.length > 3) text = text.split(h).join("~");
    const user = process.env.USERNAME || process.env.USER || "";
    if (user.length > 2) {
        const esc = user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        text = text.replace(new RegExp("([\\\\/])" + esc + "(?=[\\\\/])", "gi"), "$1<user>");
    }
    return text;
}

function modListing() {
    const rows = [];
    const enabled = new Set(isDir(S.MODS) ? enabledNames() : []);
    let names;
    try { names = sorted(listDir(S.MODS)); } catch (e) { return ["(mods folder missing)"]; }
    for (const name of names) {
        const p = path.join(S.MODS, name);
        const low = name.toLowerCase();
        if (!isFile(p) || !(low.endsWith(".mod") || low.endsWith(".js"))) continue;
        const data = fs.readFileSync(p);
        const digest = crypto.createHash("sha1").update(data).digest("hex").slice(0, 10);
        rows.push((enabled.has(name) ? "ON  " : "off ") + name + "  " + data.length + " bytes  sha1 " + digest);
    }
    for (const name of sorted([...enabled])) if (!isFile(path.join(S.MODS, name))) rows.push("MISSING " + name);
    return rows;
}

// Write a zip a player can send to the mod author. Returns its path.
function bugReport(description = "", steps = "", contact = "") {
    fs.mkdirSync(S.LOGS, { recursive: true });
    const when = stamp();
    const zipPath = path.join(S.LOGS, "NestBugReport_" + when + ".zip");
    let summary = ["NestPatcher bug report  " + when, ""];
    summary.push("What went wrong:", description.trim() || "(not filled in)", "");
    summary.push("What I was doing:", steps.trim() || "(not filled in)", "");
    if (contact.trim()) summary.push("Contact: " + contact.trim(), "");
    summary.push("--- System ---", ...systemSummary());
    summary.push("", "--- Paths ---", "Game files: " + S.APP, "Mods: " + S.MODS, "",
        "--- Mods (ON = in enabled.txt) ---", ...modListing());
    const report = privateText(summary.join("\n") + "\n");
    const w = new zip.ZipWriter(zipPath);
    try {
        w.add("REPORT.txt", Buffer.from(report, "utf8"));
        for (const [p, name] of [[S.LOG_PATH, "ModPatchLog.txt"], [S.ENABLED, "enabled.txt"],
            [path.join(S.LOGS, "SourceSearch.txt"), "SourceSearch.txt"]]) {
            if (isFile(p)) w.add(name, Buffer.from(privateText(readText(p)), "utf8"));
        }
        const indexPath = path.join(S.APP, "index.html");
        if (isFile(indexPath)) w.add("index.html", Buffer.from(readText(indexPath), "utf8"));
    } finally { w.close(); }
    say("Bug report saved: " + zipPath);
    say("Send this zip to the mod author. It has your patch log, enabled.txt and system info,");
    say("with your user name and home folder blanked out. It has no save files.");
    return zipPath;
}

// NestPatcher reads nestmods/, never kitty-mods/. If only a kitty-mods folder exists, rename it
// once (backups and logs move with it) and say so.
function migrateModsFolder(p) {
    p = path.resolve(expandUser(p));
    const trimmed = p.replace(/[\/\\]+$/, "");
    const parent = path.dirname(trimmed);
    let name = path.basename(trimmed);
    if (name.toLowerCase() === OLD_MODS_DIR_NAME) { p = path.join(parent, MODS_DIR_NAME); name = MODS_DIR_NAME; }
    if (name !== MODS_DIR_NAME) return p;
    const old = path.join(parent, OLD_MODS_DIR_NAME);
    if (isDir(old) && !exists(p)) {
        try {
            fs.renameSync(old, p);
            say("Renamed " + old + " to " + p);
            say("NestPatcher uses its own nestmods folder, so it can't be mixed up with KittyPatcher.");
        } catch (err) {
            say("Could not rename " + old + " to " + MODS_DIR_NAME + ": " + err.message);
            say("Rename that folder to " + MODS_DIR_NAME + " yourself, then run NestPatcher again.");
        }
    } else if (isDir(old) && isDir(p)) {
        say("Note: both " + MODS_DIR_NAME + " and " + OLD_MODS_DIR_NAME + " exist in " + parent + ".");
        say("NestPatcher only reads " + MODS_DIR_NAME + ". " + OLD_MODS_DIR_NAME + " belongs to KittyPatcher.");
    }
    return p;
}

let KITTY_FOUND = "";
// KittyPatcher and NestPatcher must not both patch one game: say so if KittyPatcher is beside us.
function warnKittypatcherNearby() {
    KITTY_FOUND = "";
    const places = new Set([S.ROOT, path.dirname(S.MODS)]);
    if (S.GAME) places.add(S.GAME);
    for (const place of sorted([...places])) {
        let names;
        try { names = listDir(place); } catch (e) { continue; }
        for (const name of names) {
            if (/^kittypatcher.*\.(exe|py)$/i.test(name)) {
                KITTY_FOUND = path.join(place, name);
                say("WARNING: KittyPatcher (LibraKitty's patcher) is here: " + KITTY_FOUND);
                say("  NestPatcher is a different program. Use only one of them on a game,");
                say("  or each will undo the other's changes. Move KittyPatcher somewhere else.");
                return;
            }
        }
    }
}
const kittyFound = () => KITTY_FOUND;

// Drop a mods/kitty folder left by KittyPatcher; its script tags were already removed.
function removeKittyRuntime() {
    const old = path.join(S.APP, "mods", "kitty");
    if (!isDir(old)) return;
    try {
        fs.rmSync(old, { recursive: true });
        log("Removed leftover KittyPatcher files (mods/kitty). NestPatcher uses mods/nest.");
    } catch (err) { log("WARNING: could not remove old mods/kitty: " + err.message); }
}

// One line typed by the user (synchronous, like Python's input()).
function input(prompt) {
    process.stdout.write(prompt);
    const buf = Buffer.alloc(1);
    const bytes = [];
    for (;;) {
        let n;
        try { n = fs.readSync(0, buf, 0, 1, null); }
        catch (err) { if (err.code === "EAGAIN") continue; if (err.code === "EOF") break; throw err; }
        if (!n) { if (!bytes.length) return null; break; }
        if (buf[0] === 10) break;
        bytes.push(buf[0]);
    }
    return Buffer.from(bytes).toString("utf8").replace(/\r$/, "");
}

// Pick the game and mods folders from arguments, saved settings, or a search.
function configure(game = null, mods = null, remember = true, interactive = true) {
    const settings = loadSettings();
    setMods(migrateModsFolder(mods || settings.mods || path.join(S.ROOT, MODS_DIR_NAME)));
    if (settings.mods && settings.mods !== S.MODS) {
        settings.mods = S.MODS;
        if (settings.game) saveSettings(settings);
    }
    // The Python Mac patcher saved the game as "app".
    let chosen = game || settings.game || settings.app;
    if (chosen && !game && !looksLikeGame(chosen)) {
        say("The saved game folder is gone: " + chosen + "  (searching again)");
        chosen = null;
    }
    if (!chosen) {
        const games = findGames();
        if (games.length === 1) {
            chosen = game = games[0];
            say("Found game: " + chosen);
        } else if (games.length > 1) {
            say("Several TiTS folders were found:");
            games.forEach((folder, i) => say("  " + (i + 1) + ") " + folder));
            if (interactive && process.stdin.isTTY) {
                const answer = (input("Type the number to use: ") || "").trim();
                if (/^\d+$/.test(answer) && Number(answer) >= 1 && Number(answer) <= games.length)
                    chosen = game = games[Number(answer) - 1];
            }
            if (!chosen) {
                say(interactive ? "Run again with --game \"PATH TO THE GAME FOLDER\"." : "Pick one of them on the Setup tab.");
                return false;
            }
        } else {
            if (interactive) {
                say("Could not find the game. Run again with --game \"PATH TO THE GAME FOLDER\"");
                say("(tip: type --game then drag the game folder into this window).");
            } else say("Could not find the game by itself. Pick the game folder on the Setup tab.");
            return false;
        }
    }
    setGame(chosen);
    if (C.PLATFORM_DEFAULT === "mac" && !S.GAME.endsWith(".app"))
        say("This is not a Mac app, so after patching it is turned into one (TiTS.app in NestExports).");
    warnKittypatcherNearby();
    if (remember && (game || mods)) {
        settings.game = S.GAME;
        settings.mods = S.MODS;
        saveSettings(settings);
    }
    return true;
}

// macOS only: editing files inside TiTS.app breaks its signature seal, so clear quarantine and
// apply a local ad-hoc signature.
function resignBundle() {
    if (!S.GAME.endsWith(".app")) return;
    if (S.PLATFORM !== "mac") { log("Not on macOS: skipped quarantine removal and re-signing"); return; }
    const xattr = whichTool("xattr");
    if (xattr) {
        run(xattr, ["-dr", "com.apple.quarantine", S.GAME]);
        log("Cleared quarantine flag on " + path.basename(S.GAME));
    }
    const codesign = whichTool("codesign");
    if (!codesign) { log("WARNING: codesign not found. If macOS says the app is damaged, run: xcode-select --install"); return; }
    const r = run(codesign, ["--force", "--deep", "--sign", "-", S.GAME]);
    if (r.status) log("WARNING: ad-hoc re-sign failed:\n" + String(r.stderr || r.stdout || "").trim());
    else log("Ad-hoc re-signed " + path.basename(S.GAME));
}

module.exports = {
    S, C, E, MODS_DIR_NAME, OLD_MODS_DIR_NAME, RUNTIME_NAME,
    // helpers other modules share
    isFile, isDir, exists, sorted, expandUser, readText, writeText, rmTree, stamp, run, pyRepr, input,
    toolRoot, detectPlatform, setMods, isWww, resolveGame, setGame, loadSettings, saveSettings, looksLikeGame,
    searchPlaces, findGames, whichTool, osRelease, distroFamily, nodeInstallHint, say, log, liveLog,
    enabledNames, loadGameFiles, patchedWithoutBackup, gameScriptNames, backupFromOtherGameVersion,
    setAsideOldBackup, alreadyPatchedHelp, gameExecutables, safeRealpath, runningUnderWine, warnWine,
    windowsProcessPaths, csvRows, windowsGamePids, windowsRunningFromGame, macRunningFromGame, macGameRunning,
    gameRunning, linuxAncestors, linuxProgramPaths, linuxRunningFromGame, quitHint, isPermissionError,
    permissionHint, preflight, apply, restoreOriginals, readAsarHeader, extractAsar, unpackAsar, extractAppimage,
    findSources, gameVersion, systemSummary, showPaths, privateText, modListing, bugReport, migrateModsFolder,
    warnKittypatcherNearby, kittyFound, removeKittyRuntime, configure, resignBundle,
};
