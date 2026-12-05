// Edge cases for a NestPatcher on a fake game (no TiTS files). Port of test_cli_extras.py.
//   node tests/test_cli_extras.js patchers/NestPatcher_Linux_v2.0.js
// - enabled.txt saved with a BOM (Notepad) and with Windows line endings
// - enabled.txt names with different capital letters (written on Windows, used on Linux)
// - a .mod file saved with a BOM
// - backups left from an older TiTS version (main.<hash>.js renamed by an update)
// - --menu shows the menu again after a job and says so when a number is wrong
"use strict";
const fs = require("fs");
const path = require("path");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");

const patcher = path.resolve(process.argv[2]);
const { check, finish } = T.checker();

const root = T.tempDir("nest-extra-");
smoke.build(root, "nestmods");
fs.renameSync(path.join(root, "game"), path.join(root, "TiTS-test"));
const tool = path.join(root, "tool");
const local = T.install(patcher, tool);
const mods = path.join(tool, "nestmods");
const app = path.join(root, "TiTS-test", "resources", "app");
const run = (args, input = "") => { const r = T.run(local, args, { cwd: tool, input, timeout: 120000 }); return [r.code, r.out]; };

try {
    fs.writeFileSync(path.join(mods, "enabled.txt"), Buffer.from("\xef\xbb\xbfSmoke.mod\r\nExtra.js\r\n", "latin1"));
    let [code, out] = run(["--dry-run"]);
    check("enabled.txt with a BOM and CRLF works", code === 0 && out.includes("3 replacements"), out);

    fs.writeFileSync(path.join(mods, "enabled.txt"), "smoke.MOD\nextra.js\n");
    [code, out] = run(["--dry-run"]);
    check("names with other capital letters find their files", code === 0 && out.includes("3 replacements"), out);
    const caseSensitive = !fs.existsSync(path.join(mods, "SMOKE.MOD"));   // Linux yes; Windows/Mac no
    if (caseSensitive) check("  ... and say so", out.includes("using Smoke.mod"), out);

    let body = fs.readFileSync(path.join(mods, "Smoke.mod"), "latin1");
    body = body.replace(/^#+/, "").replace(" Smoke test mod\n", "");
    fs.writeFileSync(path.join(mods, "Smoke.mod"), Buffer.from("\xef\xbb\xbf" + body, "latin1"));
    fs.writeFileSync(path.join(mods, "enabled.txt"), "Smoke.mod\nExtra.js\n");
    [code, out] = run(["--dry-run"]);
    check(".mod saved with a BOM works", code === 0 && out.includes("3 replacements"), out);

    // Patch, then "update" the game: new main bundle name, fresh index.html.
    [code, out] = run(["--patch"]);
    check("patch exits 0", code === 0, out);
    fs.unlinkSync(path.join(app, "main.1a2b3c4d.js"));
    fs.writeFileSync(path.join(app, "main.9f9f9f9f.js"), smoke.MAIN.replace("0.9.999", "0.9.1000"));
    fs.writeFileSync(path.join(app, "index.html"), smoke.CLEAN_INDEX.replace("main.1a2b3c4d.js", "main.9f9f9f9f.js"));
    // The update didn't change the content bundle (same name), but its copy in the game is still
    // the patched one: only the kept clean backup lets the patch find its text.
    [code, out] = run(["--restore"]);
    check("restore refuses backups from another TiTS version", code === 1 && out.includes("different TiTS version"), out);
    check("  ... and leaves index.html alone", T.read(path.join(app, "index.html")).includes("main.9f9f9f9f.js"));
    [code, out] = run(["--dry-run"]);
    check("dry run notes the old backups", code === 0 && out.includes("different TiTS version"), out);
    [code, out] = run(["--patch"]);
    check("patch after an update exits 0", code === 0 && out.includes("Moved them to"), out);
    check("  ... unchanged bundle's clean copy kept", out.includes("Kept the clean copies of 1"), out);
    const index = T.read(path.join(app, "index.html"));
    check("  ... index loads the new main bundle", index.includes("main.9f9f9f9f.js") && !index.includes("main.1a2b3c4d.js"), index);
    check("  ... old backups set aside", fs.readdirSync(mods).some((n) => n.startsWith("backup-old-")));
    check("  ... fresh index backup is from the new game", T.read(path.join(mods, "backup", "index.html")).includes("main.9f9f9f9f.js"));
    [code, out] = run(["--restore"]);
    check("restore works again after that", code === 0 && out.includes("RESTORED"), out);

    [code, out] = run(["--menu"], "9\n5\n0\n");
    check("menu: a wrong number is explained", out.includes("is not on the list"), out);
    check("menu: shows again after a job", out.split("0) Quit").length - 1 >= 2 && out.includes("Settings file:"), out);
    check("menu: 0 quits", code === 0, out);
} finally {
    fs.rmSync(root, { recursive: true, force: true });
}
process.exitCode = finish("plain");
