// NestPatcher GUI: a small web server on 127.0.0.1 and a control panel page in the browser.
// Port of the Python src/gui.py. Each job (test, patch, restore, export, ...) runs this same
// program again in command-line mode as a child process, so the panel stays responsive while a
// patch takes its 20 seconds, and the job's output streams into the panel line by line.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const cp = require("child_process");
const P = require("./patcher.js");
const zip = require("./zip.js");
const PAGE = require("./gui-page.js");
const { S, C, say } = P;

// What this program needs, for the NestPatcher Android app (see src/cli.js).
// NEST_NEEDS-BEGIN
const NEST_NEEDS = [
    {"key": "game", "label": "Game folder", "check": "game", "flag": "",
     "default": "extracted/apk/assets/www",
     "help": "The unpacked game: the folder with index.html and main.<something>.js in it. A folder above it also works (an extracted APK, or a PC game folder with resources/app)."},
    {"key": "mods", "label": "Mods folder", "check": "mods", "flag": "", "default": "mods",
     "help": "Holds enabled.txt and your .mod / .js files. On a PC this is the nestmods folder. Clean backups of the game files are kept in its backup folder."}
];
// NEST_NEEDS-END

// Where bug reports go. Fill these in before you share a build, or leave them empty and players
// are told to send the zip to whoever gave them the mods.
//   REPORT_URL: a page that takes reports, e.g. https://github.com/OWNER/REPO/issues/new
//   REPORT_EMAIL: an address; the player's mail app opens with the text filled in.
const REPORT_URL = "";
const REPORT_EMAIL = "";

const KEY = crypto.randomBytes(18).toString("base64url");
const JOB = { running: false, action: "", result: null, child: null };
let LINES = [];
let LINES_BASE = 0;          // lines dropped from the front, so "since" positions stay valid
let LAST_PING = null;        // set when the browser first opens the panel
let PICKING = false;         // only one folder picker window at a time
let SERVER = null;

function rememberLine(message) {
    LINES.push(...String(message).split("\n"));
    if (LINES.length > 20000) { LINES = LINES.slice(5000); LINES_BASE += 5000; }
}
S.LOG_HOOKS.push(rememberLine);

const COMMENTED = /^#\s*([^\s#]+\.(?:mod|js))\s*$/i;
const enabledLines = () => P.E.decode(fs.readFileSync(S.ENABLED), { sig: true }).split(/\r\n|\r|\n/);

// Every mod file in the mods folder plus every name enabled.txt asks for.
function modRows() {
    if (!P.isDir(S.MODS)) return [];
    const hasList = P.isFile(S.ENABLED);
    const on = new Set(hasList ? P.enabledNames() : []);
    const files = P.sorted(fs.readdirSync(S.MODS).filter((n) => /\.(mod|js)$/i.test(n) && !n.startsWith("._") &&
        P.isFile(path.join(S.MODS, n))));
    // Keep enabled.txt's order, including mods that are switched off with #.
    const listed = [];
    if (hasList) {
        const lines = enabledLines();
        if (lines.length && lines[lines.length - 1] === "") lines.pop();
        const fix = {};
        for (const raw of lines) {
            const stripped = P.E.strip(raw);
            const active = P.E.strip(stripped.split("#")[0]);
            const commented = stripped.match(COMMENTED);
            const name = active ? P.E.enabledNamesFromText(active, files, fix)[0] || active : commented ? commented[1] : "";
            if (name && !listed.includes(name) && (active || files.includes(name))) listed.push(name);
        }
    }
    const order = listed.concat(files.filter((n) => !listed.includes(n)));
    return order.map((name) => {
        const p = path.join(S.MODS, name);
        const isF = P.isFile(p);
        return { name, on: on.has(name), missing: !isF, kind: name.toLowerCase().endsWith(".js") ? "script" : "patch",
            size: isF ? fs.statSync(p).size : 0 };
    });
}

// Rewrite enabled.txt: keep its order and notes, comment out mods turned off, add newly ticked
// mods at the end. The old file is kept as enabled.txt.bak.
function writeEnabled(turnOn) {
    turnOn = turnOn.filter(Boolean);
    const wanted = new Set(turnOn);
    let lines = [];
    if (P.isFile(S.ENABLED)) {
        lines = enabledLines();
        if (lines.length && lines[lines.length - 1] === "") lines.pop();
        P.E.copyFile(S.ENABLED, S.ENABLED + ".bak");
    }
    const out = [], seen = new Set();
    for (const raw of lines) {
        const stripped = P.E.strip(raw);
        const active = P.E.strip(stripped.split("#")[0]);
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
    P.writeText(S.ENABLED, out.join("\n") + "\n");
    say("Saved enabled.txt (" + wanted.size + " mods on). Old copy: enabled.txt.bak");
}

function launch(cmd, args) {
    try {
        const child = cp.spawn(cmd, args, { detached: true, stdio: "ignore", windowsHide: true });
        child.on("error", () => {});
        child.unref();
        return true;
    } catch (e) { return false; }
}

function openFolder(p) {
    if (!p || !P.exists(p)) return false;
    if (S.PLATFORM === "windows") return launch("explorer", [p]);
    if (S.PLATFORM === "mac") return launch("open", [p]);
    if (S.PLATFORM === "android") return launch("termux-open", [p]);
    return launch("xdg-open", [p]);
}

function openUrl(url) {
    if (S.PLATFORM === "android") { const t = P.whichTool("termux-open-url"); return t ? launch(t, [url]) : false; }
    if (S.PLATFORM === "windows") return launch("rundll32", ["url.dll,FileProtocolHandler", url]);
    if (S.PLATFORM === "mac") return launch("open", [url]);
    return launch("xdg-open", [url]);
}

// Run a dialog program; resolves { code, out } (code null when it couldn't start).
function dialog(cmd, args) {
    return new Promise((resolve) => {
        cp.execFile(cmd, args, { windowsHide: false, encoding: "utf8", maxBuffer: 1 << 20 }, (err, stdout) => {
            if (err && (err.code === "ENOENT" || typeof err.code === "string")) resolve({ code: null, out: "" });
            else resolve({ code: err ? err.code : 0, out: String(stdout || "") });
        });
    });
}

// The system's own folder chooser. "" when cancelled, null when there is none (the page then
// asks for a pasted path).
async function pickFolder(title) {
    if (PICKING) return "";           // a picker window is already open
    PICKING = true;
    try {
        let r;
        if (S.PLATFORM === "mac") {
            r = await dialog("osascript", ["-e", 'POSIX path of (choose folder with prompt "' + title.replace(/"/g, "'") + '")']);
            return r.code === null ? null : r.code === 0 ? r.out.trim().replace(/\/+$/, "") : "";
        }
        if (S.PLATFORM === "windows") {
            const script = "Add-Type -AssemblyName System.Windows.Forms;" +
                "$o=New-Object System.Windows.Forms.Form -Property @{TopMost=$true};" +
                "$d=New-Object System.Windows.Forms.FolderBrowserDialog;$d.Description='" + title.replace(/'/g, "''") + "';" +
                "if($d.ShowDialog($o) -eq 'OK'){[Console]::OutputEncoding=[Text.Encoding]::UTF8;$d.SelectedPath}";
            r = await dialog("powershell", ["-NoProfile", "-STA", "-Command", script]);
            return r.code === null ? null : r.out.trim();
        }
        for (const [cmd, args] of [["zenity", ["--file-selection", "--directory", "--title=" + title]],
            ["kdialog", ["--getexistingdirectory", os.homedir(), "--title", title]]]) {
            if (!P.whichTool(cmd)) continue;
            r = await dialog(cmd, args);
            if (r.code === null) continue;
            return r.code === 0 ? r.out.trim() : "";
        }
        return null;
    } finally { PICKING = false; }
}

function hostArch() {
    try { const X = require("./export.js"); if (X.hostArch) return X.hostArch(); } catch (e) { /* not available */ }
    return os.arch() === "arm64" ? "arm64" : "x64";
}

function state() {
    return {
        version: C.TOOL_VERSION, platform: S.PLATFORM, game: S.GAME, app: S.APP, mods: S.MODS,
        gameOk: !!S.APP && P.isFile(path.join(S.APP, "index.html")),
        asar: !!S.RESOURCES && P.isFile(path.join(S.RESOURCES, "app.asar")),
        // JavaScript is checked by the Node.js this program runs on, so it is always there.
        modsOk: P.isDir(S.MODS), node: process.version, nodeHint: "",
        titsVersion: S.APP && P.isDir(S.APP) ? P.gameVersion() : "",
        found: P.findGames(), patched: P.isDir(S.BACKUP) && fs.readdirSync(S.BACKUP).length > 0,
        running: JOB.running, reportUrl: REPORT_URL, reportEmail: REPORT_EMAIL,
        problem: S.GAME ? P.preflight() : "Pick your game folder first.",
        kitty: P.kittyFound(),
        wine: P.runningUnderWine(),
        canAppImage: true,          // mksquashfs if installed, else the built-in packer
        squashHint: "",
        hostArch: hostArch(),
        ui: P.loadSettings().ui || {},
    };
}

// How to start this program again in command-line mode.
function selfCommand() {
    let sea = false;
    try { sea = require("node:sea").isSea(); } catch (e) { /* older Node: not a single executable */ }
    return sea ? [process.execPath, []] : [process.execPath, [process.argv[1]]];
}

// Command-line flags for a panel action.
function jobArgs(action, payload) {
    const folders = (withGame) => (withGame && S.GAME ? ["--game", S.GAME] : []).concat(S.MODS ? ["--mods", S.MODS] : []);
    const arch = ["x64", "arm64", "both"].includes(payload.arch) ? ["--arch", payload.arch] : [];
    switch (action) {
    case "dry": return folders(true).concat(["--dry-run"]);
    case "patch": return folders(true).concat(["--patch"]);
    case "restore": return folders(true).concat(["--restore"]);
    case "unpack": return folders(true).concat(["--unpack-asar"]);
    case "find": {
        const terms = (payload.terms || []).filter(Boolean);
        return terms.length ? folders(true).concat(["--find"], terms) : null;
    }
    case "export_mac": return folders(true).concat(["--export-mac"], arch);
    case "export_appimage": return folders(true).concat(["--export-appimage"], arch);
    case "appimage": return payload.path ? folders(false).concat(["--extract-appimage", payload.path]) : null;
    case "install_loader": return folders(true).concat(["--install-loader"], payload.absolute ? ["--absolute"] : []);
    case "uninstall_loader": return folders(true).concat(["--uninstall-loader"]);
    default: return undefined;
    }
}

function finishJob(action, result) {
    JOB.result = result;
    JOB.running = false;
    JOB.child = null;
    if (action === "find" && result === 0) {
        const p = path.join(S.LOGS, "SourceSearch.txt");
        if (P.isFile(p)) {
            const text = P.readText(p);
            say(text.slice(0, 200000) + (text.length > 200000 ? "\n... (cut; open the full file from the logs folder)" : ""));
        }
    }
    // A job can change the saved folders (an unpacked AppImage becomes the game): read them again.
    if (result === 0 && action === "appimage") P.configure(null, null, false, false);
    say("[finished: " + (result === 0 ? "OK" : "stopped, see the lines above") + "]");
}

// A job that fails inside the panel itself: say so (with where), into the patch log too, so a bug
// report carries it.
function reportCrash(err) {
    crashLog("CRASH: " + (err && err.name || "Error") + ": " + (err && err.message || err));
    const frames = String(err && err.stack || "").split("\n").slice(1)
        .map((l) => l.match(/\(?([^()\s]+):(\d+):\d+\)?$/)).filter(Boolean).slice(0, 4);
    for (const m of frames) crashLog("  at " + path.basename(m[1]) + " line " + m[2]);
    say("Please make a bug report from the Report a bug tab.");
}

function runJob(action, payload) {
    let args;
    try { args = jobArgs(action, payload); } catch (err) { reportCrash(err); finishJob(action, 1); return; }
    if (args === undefined) { say("Unknown action: " + action); finishJob(action, 1); return; }
    if (args === null) { finishJob(action, 1); return; }
    const [cmd, pre] = selfCommand();
    let child;
    try {
        child = cp.spawn(cmd, pre.concat(args), {
            windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
            env: Object.assign({}, process.env, { NESTPATCHER_HOME: S.ROOT, NESTPATCHER_JOB: "1" }),
        });
    } catch (err) {
        reportCrash(err);
        finishJob(action, 1);
        return;
    }
    JOB.child = child;
    const reader = (stream) => {
        let rest = "";
        stream.setEncoding("utf8");
        stream.on("data", (chunk) => {
            rest += chunk;
            const parts = rest.split(/\r?\n/);
            rest = parts.pop();
            for (const line of parts) rememberLine(line);
        });
        stream.on("end", () => { if (rest) rememberLine(rest); rest = ""; });
    };
    reader(child.stdout);
    reader(child.stderr);
    child.on("error", (err) => reportCrash(err));
    child.on("close", (code) => {
        if (code === null) say("The job was stopped.");
        else if (code > 1) say("Please make a bug report from the Report a bug tab.");
        finishJob(action, code === 0 ? 0 : 1);
    });
}

function crashLog(message) {
    try { P.log(message); } catch (e) { say(message); }
}

function bodyJson(req, limit) {
    return new Promise((resolve) => {
        const chunks = [];
        let size = 0;
        req.on("data", (c) => { size += c.length; if (size <= limit) chunks.push(c); });
        req.on("end", () => {
            try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); } catch (e) { resolve(undefined); }
        });
        req.on("error", () => resolve(undefined));
    });
}

const clean = (v) => String(v || "").trim().replace(/^["']+|["']+$/g, "").trim() || null;

async function handle(req, res) {
    const send = (code, body, kind = "application/json") => {
        const data = Buffer.isBuffer(body) ? body : Buffer.from(body, "utf8");
        res.writeHead(code, { "Content-Type": kind + "; charset=utf-8", "Content-Length": data.length,
            "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", Server: "NestPatcher" });
        res.end(data);
    };
    const reply = (obj, code = 200) => send(code, JSON.stringify(obj));
    const url = new URL(req.url, "http://127.0.0.1");
    // Only this computer, and (beyond the page itself) only with this run's key.
    const host = String(req.headers.host || "").split(":")[0];
    let allowed = host === "127.0.0.1" || host === "localhost";
    if (allowed && !["/", "/index.html", "/favicon.ico"].includes(url.pathname)) {
        const given = Buffer.from(String(req.headers["x-nest-key"] || ""));
        const want = Buffer.from(KEY);
        allowed = given.length === want.length && crypto.timingSafeEqual(given, want);
    }
    if (!allowed) return send(403, "forbidden", "text/plain");
    LAST_PING = Date.now();

    if (req.method === "GET") {
        if (url.pathname === "/" || url.pathname === "/index.html") return send(200, PAGE, "text/html");
        if (url.pathname === "/favicon.ico") return send(204, Buffer.alloc(0), "image/x-icon");
        if (url.pathname === "/api/state") return reply(state());
        if (url.pathname === "/api/log") {
            let since = Number.parseInt(url.searchParams.get("since") || "0", 10) || 0;
            since = Math.max(Math.min(since, LINES_BASE + LINES.length), LINES_BASE);
            const lines = LINES.slice(since - LINES_BASE, since - LINES_BASE + 4000);
            return reply({ lines, next: since + lines.length, running: JOB.running, result: JOB.result });
        }
        if (url.pathname === "/api/mods") return reply({ mods: modRows(), hasList: P.isFile(S.ENABLED) });
        return send(404, "not found", "text/plain");
    }
    if (req.method !== "POST") return send(404, "not found", "text/plain");
    const payload = await bodyJson(req, 2 * 1024 * 1024);
    if (payload === undefined || typeof payload !== "object" || payload === null) return reply({ error: "bad request" }, 400);

    switch (url.pathname) {
    case "/api/configure": {
        if (JOB.running) return reply({ error: "Wait for the current job to finish." }, 409);
        const game = clean(payload.game), mods = clean(payload.mods);
        if (game && !P.isDir(P.expandUser(game)))
            // Don't swap a working saved folder for a typo.
            return reply(Object.assign(state(), { ok: false, error: "That game folder doesn't exist: " + game +
                "\nCheck the spelling, or use Browse..." }));
        const ok = P.configure(game, mods, true, false);
        return reply(Object.assign(state(), { ok }));
    }
    case "/api/pick": {
        const chosen = await pickFolder(payload.title || "Choose a folder");
        return reply({ path: chosen, unavailable: chosen === null });
    }
    case "/api/run": {
        const action = String(payload.action || "");
        if (JOB.running) return reply({ error: "A job is already running." }, 409);
        Object.assign(JOB, { running: true, action, result: null });
        setImmediate(() => runJob(action, payload));
        return reply({ started: action });
    }
    case "/api/mods":
        if (JOB.running) return reply({ error: "Wait for the current job to finish." }, 409);
        if (!P.isDir(S.MODS)) return reply({ error: "Mods folder not found." }, 400);
        writeEnabled(Array.isArray(payload.on) ? payload.on.map(String) : []);
        return reply({ mods: modRows(), hasList: true });
    case "/api/bug": {
        let zipPath, text;
        try {
            zipPath = P.bugReport(String(payload.description || ""), String(payload.steps || ""), String(payload.contact || ""));
            const z = zip.open(zipPath);
            try { text = z.read("REPORT.txt").toString("utf8"); } finally { z.close(); }
        } catch (err) { return reply({ error: err.message }, 500); }
        return reply({ zip: zipPath, text });
    }
    case "/api/open": {
        const what = payload.what;
        const target = { mods: S.MODS, logs: S.LOGS, game: S.GAME, exports: path.join(S.MODS, "NestExports") }[what] || "";
        if (what === "logs" || what === "exports") fs.mkdirSync(target, { recursive: true });
        return reply({ ok: openFolder(target) });
    }
    case "/api/link": {
        const link = String(payload.url || "");
        const ok = (link.startsWith("https://") || link.startsWith("mailto:")) && openUrl(link);
        return reply({ ok: !!ok });
    }
    case "/api/ui": {
        // Text size and theme are kept in the settings file, because the panel's address (and so
        // the browser's own storage) changes every run.
        const settings = P.loadSettings();
        let scale = Number(payload.scale === undefined ? 1 : payload.scale);
        scale = Number.isFinite(scale) ? Math.min(2.5, Math.max(0.8, scale)) : 1.0;
        const theme = ["auto", "dark", "light"].includes(payload.theme) ? payload.theme : "auto";
        settings.ui = { scale, theme };
        P.writeText(S.SETTINGS, JSON.stringify(settings, null, 2));
        return reply({ ok: true });
    }
    case "/api/clear":
        LINES = [];
        LINES_BASE = 0;
        return reply({ ok: true });
    case "/api/quit":
        reply({ ok: true });
        setImmediate(stop);
        return undefined;
    default:
        return send(404, "not found", "text/plain");
    }
}

function stop() {
    if (JOB.child) { try { JOB.child.kill(); } catch (e) { /* already gone */ } }
    if (SERVER) SERVER.close();
    SERVER = null;
    // Open keep-alive connections would hold the program open.
    setTimeout(() => process.exit(0), 300).unref();
}

// Returns a promise of the exit code. argv: --no-browser, --port=N (as the Python GUI).
function main(argv) {
    const noBrowser = argv.includes("--no-browser");
    let port = 0;
    for (const a of argv) if (a.startsWith("--port=")) port = Number(a.slice(7)) || 0;
    P.configure(null, null, true, false);
    return new Promise((resolve) => {
        SERVER = http.createServer((req, res) => {
            handle(req, res).catch((err) => {
                crashLog("CRASH: " + err.name + ": " + err.message);
                try { res.writeHead(500); res.end(); } catch (e) { /* closed */ }
            });
        });
        SERVER.on("error", (err) => { say("Could not start the panel: " + err.message); resolve(1); });
        SERVER.listen(port, "127.0.0.1", () => {
            const url = "http://127.0.0.1:" + SERVER.address().port + "/#k=" + KEY;
            say("NestPatcher GUI " + C.TOOL_VERSION + " is running.");
            P.warnWine();
            say("If your browser did not open, copy this into it:  " + url);
            say("Keep this window open while you use it. Close the browser tab or press Ctrl+C to stop.");
            if (!noBrowser) setTimeout(() => openUrl(url), 600);
            // Close a while after the browser tab is closed (a double-clicked program has no
            // window of its own to close).
            setInterval(() => {
                if (LAST_PING && !JOB.running && Date.now() - LAST_PING > 120000) {
                    say("Browser tab closed; stopping NestPatcher.");
                    stop();
                }
            }, 15000).unref();
        });
        SERVER.on("close", () => resolve(0));
        process.on("SIGINT", stop);
    });
}

module.exports = { main, NEST_NEEDS, modRows, writeEnabled, state, jobArgs };
