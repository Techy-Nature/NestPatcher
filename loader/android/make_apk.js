#!/usr/bin/env node
// Put the NestPatcher mod loader into a TiTS Android APK and sign it. Port of make_apk.py.
//   node loader/android/make_apk.js TiTS-backer-0.9.169-android.apk --mods nestmods [--out TiTS-mods.apk]
// What it does:
//   * copies every file of the original APK unchanged (same bytes, same compression), except
//     assets/www/index.html, which now starts the loader instead of the game;
//   * adds assets/www/tn-loader/: the loader, the patch engine, and the mods from --mods
//     (all .mod/.js files plus enabled.txt) so they are there on first start;
//   * aligns uncompressed entries the way zipalign does, then signs the APK.
// The app keeps its package name, so it replaces the official app: Android will only install it
// after the official app is removed, and removing it deletes its saves. Export your saves first
// (in the game: Data > Save to file), install this APK, then load them back.
// Signing needs Java and one of:
//   * apksigner on PATH (Android build-tools; Termux: pkg install apksigner), or
//   * --uber-apk-signer path/to/uber-apk-signer.jar (github.com/patrickfav/uber-apk-signer).
// The key is kept in --keystore (default ~/.nestpatcher/android.keystore, made on first use).
// Keep it: an APK signed with another key can't be installed over this one. --no-sign writes an
// aligned, unsigned APK for your own signing tool instead.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const cp = require("child_process");
const zip = require("../../src/zip.js");
const { ArgParser } = require("../../src/args.js");

const PLAN = require("./apk-plan.js");
const E = require("../engine.js");

const HERE = __dirname;
const LOADER = path.dirname(HERE);
const { WWW, SIGNATURE_FILES } = PLAN;
const KEY_ALIAS = "nestpatcher";
const KEY_PASS = "nestpatcher";

class Stop extends Error {}
const die = (msg) => { throw new Stop(msg); };

// Stored entries are aligned like zipalign: native libraries to 4096 bytes, the rest to 4.
const alignmentFor = (name, method) => (method !== zip.STORED ? 0 : name.endsWith(".so") ? 4096 : 4);

// ---------------------------------------------------------------------------------------------
// Signing
// ---------------------------------------------------------------------------------------------
function which(name) {
    for (const dir of (process.env.PATH || "").split(path.delimiter)) {
        for (const ext of process.platform === "win32" ? [".exe", ".bat", ".cmd", ""] : [""]) {
            const p = path.join(dir, name + ext);
            try { fs.accessSync(p, fs.constants.X_OK); if (fs.statSync(p).isFile()) return p; } catch (e) { /* next */ }
        }
    }
    return null;
}

function runChecked(cmd, args, quiet = false) {
    const r = cp.spawnSync(cmd, args, { stdio: quiet ? ["ignore", "ignore", "inherit"] : "inherit", windowsHide: true });
    if (r.error) die("could not run " + cmd + ": " + r.error.message);
    if (r.status !== 0) die(path.basename(cmd) + " failed (exit " + r.status + ")");
}

function ensureKeystore(p) {
    if (fs.existsSync(p)) return;
    const keytool = which("keytool");
    if (!keytool) die("keytool (Java) is needed to make a signing key. Termux: pkg install openjdk-17");
    fs.mkdirSync(path.dirname(path.resolve(p)), { recursive: true });
    runChecked(keytool, ["-genkeypair", "-keystore", p, "-storetype", "PKCS12", "-alias", KEY_ALIAS,
        "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=NestPatcher",
        "-storepass", KEY_PASS, "-keypass", KEY_PASS], true);
    console.log("Made a signing key: " + p + " (keep it; later builds must use the same key)");
}

function sign(unsigned, out, args) {
    ensureKeystore(args.keystore);
    if (args.uber_apk_signer) {
        const outdir = fs.mkdtempSync(path.join(path.dirname(path.resolve(out)), "nest-sign-"));
        try {
            runChecked("java", ["-jar", args.uber_apk_signer, "-a", unsigned, "-o", outdir, "--ks", args.keystore,
                "--ksAlias", KEY_ALIAS, "--ksPass", KEY_PASS, "--ksKeyPass", KEY_PASS, "--allowResign"]);
            const signed = fs.readdirSync(outdir).filter((f) => f.endsWith(".apk"));
            if (signed.length !== 1) die("uber-apk-signer did not write one APK");
            fs.renameSync(path.join(outdir, signed[0]), out);
        } finally { fs.rmSync(outdir, { recursive: true, force: true }); }
        return;
    }
    const apksigner = args.apksigner || which("apksigner");
    if (!apksigner)
        die("No signing tool. Install apksigner (Android build-tools; Termux: pkg install apksigner), " +
            "or pass --uber-apk-signer uber-apk-signer.jar, or use --no-sign.");
    const [cmd, pre] = apksigner.endsWith(".jar") ? ["java", ["-jar", apksigner]] : [apksigner, []];
    runChecked(cmd, pre.concat(["sign", "--ks", args.keystore, "--ks-key-alias", KEY_ALIAS, "--ks-pass", "pass:" + KEY_PASS,
        "--key-pass", "pass:" + KEY_PASS, "--out", out, unsigned]));
    runChecked(cmd, pre.concat(["verify", out]));
}

// ---------------------------------------------------------------------------------------------
function parser() {
    const p = new ArgParser("Put the NestPatcher mod loader into a TiTS Android APK and sign it.", "make_apk.js");
    p.add(["--mods"], { metavar: "MODS", help: "nestmods folder to bundle (its .mod/.js files and enabled.txt)" });
    p.add(["--out"], { metavar: "OUT", help: "output APK (default: <original>-mods.apk next to it)" });
    p.add(["--keystore"], { metavar: "KEYSTORE", default: path.join(os.homedir(), ".nestpatcher", "android.keystore") });
    p.add(["--apksigner"], { metavar: "APKSIGNER", help: "apksigner program or apksigner.jar (default: apksigner on PATH)" });
    p.add(["--uber-apk-signer"], { metavar: "UBER_APK_SIGNER", help: "sign with uber-apk-signer.jar instead of apksigner" });
    p.add(["--no-sign"], { flag: true, help: "write an aligned but unsigned APK" });
    return p;
}

function main(argv) {
    // The one positional argument (the APK) comes first or anywhere among the flags.
    const valueFlags = new Set(["--mods", "--out", "--keystore", "--apksigner", "--uber-apk-signer"]);
    const positional = argv.filter((a, i) => !a.startsWith("-") && !valueFlags.has(argv[i - 1]));
    let args;
    try { args = parser().parse(argv.filter((a) => !positional.includes(a))); }
    catch (e) { if (e.exitCode !== undefined) return e.exitCode; throw e; }
    if (positional.length !== 1) {
        process.stderr.write("usage: make_apk.js APK [--mods MODS] [--out OUT] [--keystore KEYSTORE] [--apksigner APKSIGNER]\n" +
            "                   [--uber-apk-signer UBER_APK_SIGNER] [--no-sign]\nmake_apk.js: error: give the original APK once\n");
        return 2;
    }
    try { return build(positional[0], args); }
    catch (e) {
        if (e instanceof Stop) { process.stderr.write("STOP: " + e.message + "\n"); return 1; }
        throw e;
    }
}

function build(apk, args) {
    const src = path.resolve(apk);
    const out = path.resolve(args.out || src.replace(/\.apk$/i, "") + "-mods.apk");
    if (out === src) die("--out must differ from the original APK");
    if (!fs.existsSync(src)) die("APK not found: " + src);

    const z = zip.open(src);
    try {
        const names = new Set(z.entries.map((e) => e.name));
        const indexBytes = names.has(WWW + "index.html") ? z.read(WWW + "index.html") : null;
        const index = indexBytes ? indexBytes.toString("utf8") : "";
        let mods = null, modSet = null, picked = { modFiles: [], enabled: null };
        if (args.mods) {
            mods = path.resolve(args.mods);
            if (!fs.existsSync(mods) || !fs.statSync(mods).isDirectory()) die("--mods folder not found: " + mods);
            // The CORE folder's files go in with the rest, under their own names (engine.modSet).
            modSet = E.modSet(mods);
            for (const line of E.strayLines(modSet.strays)) console.log("  note: " + line);
            picked = PLAN.pickMods(modSet.files.concat(fs.readdirSync(mods).filter((n) => n.toLowerCase() === "enabled.txt" &&
                fs.statSync(path.join(mods, n)).isFile())));
        }
        let plan;
        try {
            PLAN.checkApk(names, index, src);
            const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16);
            const hashes = {};
            for (const n of PLAN.topFiles(names)) hashes[n] = sha(z.read(WWW + n));
            hashes["index.html"] = sha(indexBytes);
            plan = PLAN.plan({ names, index, hashes, apkName: path.basename(src), modFiles: picked.modFiles, enabled: picked.enabled });
        } catch (e) { if (e instanceof PLAN.PlanError) die(e.message); throw e; }
        const { scripts } = plan;
        const modFiles = picked.modFiles, hasEnabled = !!picked.enabled;
        const stamp = z.byName.get(WWW + "index.html").dateTime;
        const bytesOf = (f) => (f.from === "text" ? Buffer.from(f.text, "utf8") : f.from === "loader" ? fs.readFileSync(path.join(LOADER, f.path))
            : f.from === "mods" ? fs.readFileSync(modSet.paths[f.file] || path.join(mods, f.file)) : z.read(f.entry));

        const unsigned = path.join(path.dirname(out), "nest-unsigned-" + crypto.randomBytes(4).toString("hex") + ".apk");
        try {
            const w = new zip.ZipWriter(unsigned, { utf8Names: true, madeBy: 0x0314 });
            for (const e of z.entries) {
                if (SIGNATURE_FILES.test(e.name)) continue;
                if (e.name === WWW + "index.html") {
                    w.add(e.name, Buffer.from(plan.index, "utf8"), { mode: 0o644, dateTime: e.dateTime, level: 9, align: 4 });
                    continue;
                }
                w.addRaw(e, z.raw(e), { align: alignmentFor(e.name, e.method) });
            }
            for (const f of plan.files) w.add(f.name, bytesOf(f), { mode: 0o644, dateTime: stamp, level: 9, align: 4 });
            w.close();
            // Read back: every entry intact.
            const check = zip.open(unsigned);
            try { for (const e of check.entries) if (!e.isDir) check.read(e); }
            catch (err) { die("the new APK failed its check: " + err.message); }
            finally { check.close(); }
            if (args.no_sign) {
                fs.renameSync(unsigned, out);
                console.log("Wrote unsigned (aligned) APK: " + out);
            } else {
                sign(unsigned, out, args);
                console.log("Wrote signed APK: " + out);
            }
        } finally {
            if (fs.existsSync(unsigned)) fs.unlinkSync(unsigned);
        }
        console.log("  game scripts started by the loader: " + scripts.join(", "));
        console.log("  bundled mods: " + modFiles.length + " files" + (hasEnabled ? " + enabled.txt" : ""));
        console.log("Install: uninstall the official TiTS app first (export your saves!), then install this APK.");
    } finally { z.close(); }
    return 0;
}

module.exports = { main, rewriteIndex: PLAN.rewriteIndex, pyJson: PLAN.pyJson };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
