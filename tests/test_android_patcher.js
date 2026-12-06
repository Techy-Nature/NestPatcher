// Edge cases for the Termux (Android) patcher on a fake game (no TiTS files). Port of
// test_android_patcher.py.
//   node tests/test_android_patcher.js patchers/NestPatcher_TiTS_Android_v2.0.js
// Layout it expects: TITS-Modding/<patcher folder>/script.js, TITS-Modding/mods,
// TITS-Modding/extracted/apk/assets/www.
"use strict";
const fs = require("fs");
const path = require("path");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");

const patcher = path.resolve(process.argv[2]);
const { check, finish } = T.checker();
const project = T.tempDir("nest-android-patcher-");
try {
    const www = path.join(project, "extracted", "apk", "assets", "www");
    const mods = path.join(project, "mods");
    const tool = path.join(project, "TITS-Patcher");
    T.write(path.join(www, "index.html"), smoke.CLEAN_INDEX);
    T.write(path.join(www, "main.1a2b3c4d.js"), smoke.MAIN);
    T.write(path.join(www, "content_test.5e6f7a8b.js"), smoke.CONTENT);
    T.write(path.join(mods, "Smoke.mod"), smoke.MOD);
    T.write(path.join(mods, "Extra.js"), "window.extra = 1;\n");
    const local = T.install(patcher, tool);
    const run = (...args) => { const r = T.run(local, args, { cwd: tool, timeout: 120000 }); return [r.code, r.out]; };
    const read = (p) => T.read(p);

    T.write(path.join(mods, "enabled.txt"), Buffer.from("\xef\xbb\xbfSmoke.mod\r\nExtra.js\r\n", "latin1"));
    let [code, out] = run("--dry-run");
    check("enabled.txt with a BOM and CRLF works", code === 0 && out.includes("3 replacements"), out);

    T.write(path.join(mods, "enabled.txt"), "smoke.MOD\nextra.js\n");
    [code, out] = run("--dry-run");
    check("names with other capital letters find their files", code === 0 && out.includes("3 replacements"), out);
    if (!fs.existsSync(path.join(mods, "SMOKE.MOD"))) check("  ... and say so", out.includes("using Smoke.mod"), out);

    T.write(path.join(mods, "Smoke.mod"), Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]),
        Buffer.from(smoke.MOD.slice(smoke.MOD.indexOf("\n") + 1))]));
    T.write(path.join(mods, "enabled.txt"), "Smoke.mod\nExtra.js\n");
    [code, out] = run("--dry-run");
    check(".mod saved with a BOM works", code === 0 && out.includes("3 replacements"), out);

    [code, out] = run();
    check("patch exits 0", code === 0 && out.includes("DONE"), out);

    // A TiTS update: new main bundle name and a fresh index.html; the content bundle didn't change
    // (same name), but its copy in the game is still the patched one.
    fs.unlinkSync(path.join(www, "main.1a2b3c4d.js"));
    T.write(path.join(www, "main.9f9f9f9f.js"), smoke.MAIN.replace("0.9.999", "0.9.1000"));
    T.write(path.join(www, "index.html"), smoke.CLEAN_INDEX.replace("main.1a2b3c4d.js", "main.9f9f9f9f.js"));
    [code, out] = run("--dry-run");
    check("dry run notes the old backups", code === 0 && out.includes("different TiTS version"), out);
    [code, out] = run();
    check("patch after an update exits 0", code === 0 && out.includes("Moved them to"), out);
    check("  ... unchanged bundle's clean copy kept", out.includes("Kept the clean copies of 1"), out);
    const index = read(path.join(www, "index.html"));
    check("  ... index loads the new main bundle", index.includes("main.9f9f9f9f.js") && !index.includes("main.1a2b3c4d.js"), index);
    check("  ... old backups set aside", fs.readdirSync(mods).some((n) => n.startsWith("backup-old-")));
    check("  ... fresh index backup is from the new game", read(path.join(mods, "backup", "index.html")).includes("main.9f9f9f9f.js"));
    [code, out] = run();
    check("patching again is quiet about backups", code === 0 && !out.includes("different TiTS version"), out);

    // The user deletes mods/backup after a patch: the extracted game is modded and has no clean copy.
    fs.rmSync(path.join(mods, "backup"), { recursive: true });
    const patchedMain = read(path.join(www, "main.9f9f9f9f.js"));
    [code, out] = run("--dry-run");
    check("already-patched game without backups stops",
        code === 1 && out.includes("already patched") && out.includes("unzip -q original/*.apk"), out);
    check("  ... before searching for any replacement", !out.includes("Retrying") && !out.includes("MISS"), out);
    [code, out] = run();
    check("  ... and changes nothing", code === 1 && read(path.join(www, "main.9f9f9f9f.js")) === patchedMain &&
        !fs.existsSync(path.join(mods, "backup")), out);

    [code, out] = run("--find", "greet");
    check("--find writes its report", code === 0 && fs.existsSync(path.join(mods, "logs", "SourceSearch.txt")), out);
} finally {
    fs.rmSync(project, { recursive: true, force: true });
}
process.exitCode = finish("plain");
