// Shared bits for the tests: run a NestPatcher (a bundled .js, run with this Node, or a native
// program, run directly), make temp folders, and count passes/failures.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const cp = require("child_process");

// Copy the patcher into a folder (its folder is where it keeps nestmods/ and its settings).
function install(patcher, folder) {
    fs.mkdirSync(folder, { recursive: true });
    const local = path.join(folder, path.basename(patcher));
    fs.copyFileSync(patcher, local);
    fs.chmodSync(local, 0o755);
    return local;
}

// Run it; returns { code, out } (stdout + stderr).
function run(patcher, args, opts = {}) {
    const isJs = patcher.endsWith(".js");
    const cmd = isJs ? process.execPath : patcher;
    const r = cp.spawnSync(cmd, (isJs ? [patcher] : []).concat(args), {
        cwd: opts.cwd || path.dirname(patcher), input: opts.input || "", encoding: "utf8",
        timeout: opts.timeout || 180000, env: Object.assign({}, process.env, opts.env || {}), maxBuffer: 64 << 20,
    });
    return { code: r.status === null ? -1 : r.status, out: String(r.stdout || "") + String(r.stderr || ""), error: r.error };
}

function tempDir(prefix) {
    // Tests write under TMPDIR when set (keeps them off a small /tmp), else the system temp folder.
    return fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), prefix));
}

function removeDir(dir) {
    // Windows can keep a program that just ran locked for a moment (antivirus, exit timing),
    // so retry, and only warn if it is still locked: cleanup must not fail a test that passed.
    try {
        fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
    } catch (e) {
        console.log("WARN could not remove " + dir + ": " + e.code);
    }
}

function checker() {
    const failed = [];
    const check = (label, ok, detail = "") => {
        console.log((ok ? "PASS " : "FAIL ") + label);
        if (!ok) { failed.push(label); if (detail) console.log(String(detail).slice(-3000)); }
    };
    const finish = (summaryStyle = "count") => {
        if (summaryStyle === "count")
            console.log("\n" + (failed.length ? failed.length + " FAILED: " + failed.join(", ") : "ALL PASSED"));
        else console.log(failed.length ? "\nFAILED: " + failed.join(", ") : "\nALL PASSED");
        return failed.length ? 1 : 0;
    };
    return { check, finish, failed };
}

const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, text) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };

// A module from inside a bundled patcher (.js), e.g. load(patcher, "src/patcher.js"), so tests check
// the code that ships. A path to a source file works too.
function load(patcher, id) {
    const bundle = require(path.resolve(patcher));
    return bundle.__nestLoad ? bundle.__nestLoad(id) : require(path.resolve(path.dirname(patcher), "..", id));
}

module.exports = { install, run, tempDir, removeDir, checker, read, write, load };
