// End-to-end check of a NestPatcher on a tiny fake game (no TiTS files needed). Port of
// smoke_test.py.
//   node tests/smoke_test.js patchers/NestPatcher_Linux_v2.4.js
//   node tests/smoke_test.js dist/NestPatcher_v2.4.exe          (a native program)
// The fake game has an index.html, a hashed main.<hash>.js with a version string, and one
// content bundle. Other tests reuse build() and the texts below.
"use strict";
const fs = require("fs");
const path = require("path");
const T = require("./lib.js");

const MAIN = 'e.exports={i8:"0.9.999"};function greet(){return "world"}function Xq(e){return e+1}function count(){return Xq(2)}\n';
const CONTENT = 'function shop(){return ["apple"]}\n';
const INDEX = '<!doctype html><html><head><script defer src="main.1a2b3c4d.js"></script>' +
    '<script src="mods/kitty/kitty-inline.js"></script></head><body></body></html>\n';
// The same page in a fresh, never-patched game.
const CLEAN_INDEX = INDEX.replace('<script src="mods/kitty/kitty-inline.js"></script>', "");
const MOD = `# Smoke test mod
Replace [main.js]:
return "world"
With:
return "nest"

Rep [content_test.js]:
["apple"]
W:
["apple","pear"]

# @@name@@ stands for a minified function name (it differs between game builds).
Rep [main.js]:
function count(){return @@add@@(2)}
W:
function count(){return @@add@@(3)}

Add Javascript:
window.smokeTest = true;
`;

function build(root, modsName) {
    const app = path.join(root, "game", "resources", "app");
    fs.mkdirSync(app, { recursive: true });
    const files = { "index.html": INDEX, "main.1a2b3c4d.js": MAIN, "content_test.5e6f7a8b.js": CONTENT };
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(app, name), text);
    fs.mkdirSync(path.join(app, "mods", "kitty"), { recursive: true });   // leftover from KittyPatcher
    const mods = path.join(root, "tool", modsName);
    // KittyPatcher kept a clean index.html in kitty-mods/backup before adding its tag.
    fs.mkdirSync(path.join(mods, "backup"), { recursive: true });
    fs.writeFileSync(path.join(mods, "backup", "index.html"), CLEAN_INDEX);
    fs.writeFileSync(path.join(mods, "Smoke.mod"), MOD);
    fs.writeFileSync(path.join(mods, "Extra.js"), "window.extra = 1;\n");
    fs.writeFileSync(path.join(mods, "enabled.txt"), "# load list\nSmoke.mod\nExtra.js\n");
    return app;
}

function main(argv) {
    const patcher = path.resolve(argv[0]);
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-smoke-");
    try {
        const app = build(root, "kitty-mods");
        const tool = path.join(root, "tool");
        const local = T.install(patcher, tool);
        const game = path.join(root, "game");
        const run = (...extra) => {
            const r = T.run(local, ["--game", game].concat(extra), { cwd: tool });
            console.log(r.out.slice(-1500));
            return r;
        };
        const read = (name) => T.read(path.join(app, name));
        const count = (s, sub) => s.split(sub).length - 1;

        let r = run("--dry-run");
        check("dry run exits 0", r.code === 0);
        check("dry run counts 3 replacements", r.out.includes("DRY RUN: 3 replacements"));
        check("kitty-mods renamed to nestmods", fs.existsSync(path.join(tool, "nestmods")) && !fs.existsSync(path.join(tool, "kitty-mods")));
        check("dry run leaves game alone", read("main.1a2b3c4d.js") === MAIN);

        r = run();
        check("patch exits 0", r.code === 0);
        check("main bundle patched", read("main.1a2b3c4d.js").includes('return "nest"'));
        check("wildcard keeps the game's own function name", read("main.1a2b3c4d.js").includes("function count(){return Xq(3)}"));
        check("content bundle patched", read("content_test.5e6f7a8b.js").includes('["apple","pear"]'));
        const index = read("index.html");
        check("index loads mods/nest", index.includes('src="mods/nest/nest-inline.js"') && index.includes('src="mods/nest/Extra.js"'));
        check("index has no mods/kitty tags", !index.includes("mods/kitty/"));
        check("KittyPatcher leftovers removed", !fs.existsSync(path.join(app, "mods", "kitty")));
        check("runtime written", fs.existsSync(path.join(app, "mods", "nest", "nest-inline.js")));
        check("wrap guard written", fs.existsSync(path.join(app, "mods", "nest", "nest-guard.js")));
        check("wrap guard loads before every mod script", index.indexOf('src="mods/nest/nest-guard.js"') >= 0 &&
            index.indexOf('src="mods/nest/nest-guard.js"') === index.indexOf('src="mods/nest/'));

        r = run();
        check("second patch exits 0", r.code === 0);
        check("second patch does not double-apply", count(read("main.1a2b3c4d.js"), '"nest"') === 1);

        const enabled = path.join(tool, "nestmods", "enabled.txt");
        fs.appendFileSync(enabled, "Missing.mod\n");
        r = run();
        check("missing mod stops the build", r.code !== 0 && r.out.includes("Missing enabled files"));

        fs.copyFileSync(path.join(tool, "nestmods", "Smoke.mod"), path.join(tool, "nestmods", "Smoke_v2.mod"));
        fs.writeFileSync(enabled, "Smoke.mod\nSmoke_v2.mod\nExtra.js\n");
        r = run();
        check("two versions of one mod stop the build", r.code !== 0 && r.out.includes("two versions of the same mod"));
        fs.writeFileSync(enabled, "Smoke.mod\nExtra.js\n");

        r = run("--restore");
        check("restore exits 0", r.code === 0);
        check("restore brings back the original", read("main.1a2b3c4d.js") === MAIN);

        // A game folder that was patched somewhere else and shared without its backups: the
        // patcher must stop instead of patching modded files or saving them as originals.
        r = run();
        check("patch again before sharing exits 0", r.code === 0);
        fs.rmSync(path.join(tool, "nestmods", "backup"), { recursive: true });
        const patchedMain = read("main.1a2b3c4d.js");
        r = run();
        check("already-patched game without backup stops", r.code !== 0 && r.out.includes("already patched"));
        check("already-patched game is left alone", read("main.1a2b3c4d.js") === patchedMain);
        check("no modded file saved as a backup", !fs.existsSync(path.join(tool, "nestmods", "backup")));
        r = run("--restore");
        check("restore without backup explains itself", r.code !== 0 && r.out.includes("no clean backup"));

        r = run("--bug-report", "--note", "smoke");
        const logs = path.join(tool, "nestmods", "logs");
        check("bug report zip written", r.code === 0 && fs.readdirSync(logs).some((n) => n.startsWith("NestBugReport_")));
    } finally {
        T.removeDir(root);
    }
    return finish("count");
}

module.exports = { MAIN, CONTENT, INDEX, CLEAN_INDEX, MOD, build };
if (require.main === module) process.exitCode = main(process.argv.slice(2));
