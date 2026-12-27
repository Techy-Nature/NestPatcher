#!/usr/bin/env node
// Core mods (CORE_LIBS in loader/engine.js): Noah's five libraries and Mod Settings Search are
// always on and always first, whatever enabled.txt or a selection says, and the game-start mod
// list (loader/ui.js) shows them ticked, greyed out and "Core".
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const E = require("../loader/engine.js");
const UI = require("../loader/ui.js");

let passed = 0, failed = 0;
function check(name, ok, extra) {
    if (ok) { passed++; console.log("OK " + name); } else { failed++; console.log("FAIL " + name + (extra ? "\n   " + extra : "")); }
}

const core = ["TN_Events_v3.3.mod", "TN_Events_v3.3.js", "TN_MenuKit_v3.3.js", "TN_Items_v3.3.js",
    "TN_BodyTF_v3.3.js", "TN_Mind_v3.3.js", "TN_ModSettingsSearch_v3.3.js"];
const files = ["A.mod", "B.js", "TN_Mind_v3.2.js"].concat(core.slice().reverse());

check("coreFiles lists every core file in core order", JSON.stringify(E.coreFiles(files)) === JSON.stringify(core), E.coreFiles(files).join(","));
check("only the newest version of a library is core", !E.coreFiles(files).includes("TN_Mind_v3.2.js"));
check("withCore puts core first and keeps the rest in order",
    JSON.stringify(E.withCore(["B.js", "A.mod", "TN_Mind_v3.3.js"], files)) === JSON.stringify(core.concat(["B.js", "A.mod"])));
check("withCore without core files changes nothing", JSON.stringify(E.withCore(["B.js", "A.mod"], ["A.mod", "B.js"])) === JSON.stringify(["B.js", "A.mod"]));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tn-core-"));
try {
    for (const f of files) fs.writeFileSync(path.join(dir, f), f.endsWith(".mod") ? "Name: x\n" : "// x\n");
    fs.writeFileSync(path.join(dir, "enabled.txt"), "A.mod\n# TN_Mind_v3.3.js\n#TN_Events_v3.3.mod\nB.js\n");
    const names = E.enabledNames(dir);
    check("enabled.txt with core left out or commented still loads all core, first", JSON.stringify(names) === JSON.stringify(core.concat(["A.mod", "B.js"])), names.join(","));
    const rows = E.modRows(fs.readFileSync(path.join(dir, "enabled.txt"), "utf8"), fs.readdirSync(dir).filter((f) => f !== "enabled.txt"));
    const mind = rows.find((r) => r.name === "TN_Mind_v3.3.js");
    check("modRows marks core rows on and core", mind && mind.on && mind.core);
    check("modRows leaves other rows alone", rows.some((r) => r.name === "A.mod" && r.on && !r.core));
} finally { fs.rmSync(dir, { recursive: true, force: true }); }

// The CORE folder: core files load from it, copies of them in the mods folder are left out.
const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), "tn-core-dir-"));
try {
    const coreDir = path.join(dir2, "CORE");
    fs.mkdirSync(coreDir);
    for (const f of core) fs.writeFileSync(path.join(coreDir, f), "// core " + f + "\n");
    // Nest's case: the same files copied into the mods folder too, plus a copy-named one and an old version.
    for (const f of ["A.mod", "B.js", "TN_Events_v3.3.js", "TN_Mind_v3.2.js", "TN_Items_v3.3 (1).js", "TN_MenuKit_v3.3 - Copy.js"])
        fs.writeFileSync(path.join(dir2, f), f.endsWith(".mod") ? "Name: x\n" : "// main " + f + "\n");
    fs.writeFileSync(path.join(dir2, "enabled.txt"), "A.mod\nTN_Events_v3.3.js\nB.js\n");
    const set = E.modSet(dir2);
    check("modSet takes core files from CORE", core.every((f) => set.paths[f] === path.join(coreDir, f)), JSON.stringify(set.paths));
    check("modSet leaves out every copy in the mods folder",
        JSON.stringify(set.strays.map((s) => s.name).sort()) === JSON.stringify(["TN_Events_v3.3.js", "TN_Items_v3.3 (1).js", "TN_MenuKit_v3.3 - Copy.js", "TN_Mind_v3.2.js"]),
        set.strays.map((s) => s.name).join(","));
    check("modSet keeps ordinary mods", set.files.includes("A.mod") && set.files.includes("B.js") && set.files.length === core.length + 2, set.files.join(","));
    check("strayLines says each copy can go", E.strayLines(set.strays).length === 4 && E.strayLines(set.strays).every((l) => /delete/.test(l)));
    const names = E.enabledNames(dir2);
    check("enabled.txt with a CORE folder loads core first, once", JSON.stringify(names) === JSON.stringify(core.concat(["A.mod", "B.js"])), names.join(","));
    check("copyBase strips copy marks", E.copyBase("TN_Events_v3.3 (2).js") === "TN_Events_v3.3.js" && E.copyBase("Copy of TN_Mind_v3.3.js") === "TN_Mind_v3.3.js" &&
        E.copyBase("TN_Events_v3.3.js") === "TN_Events_v3.3.js");
    // No CORE folder: the old layout still works, copy-named core files are still left out.
    fs.rmSync(coreDir, { recursive: true });
    const old = E.modSet(dir2);
    check("without CORE the mods folder's own core files count", old.files.includes("TN_Events_v3.3.js") && old.strays.length === 2, old.strays.map((s) => s.name).join(","));
} finally { fs.rmSync(dir2, { recursive: true, force: true }); }

const html = UI.pageHtml({ files, selected: ["A.mod"], order: E.modOrder(files, ""), core: E.coreFiles(files) });
const coreBoxes = (html.match(/disabled data-core="1"/g) || []).length;
check("game-start list greys out one box per core file", coreBoxes === core.length, String(coreBoxes));
check("game-start list shows the Core tag", html.includes("core-tag"));
check("game-start list sends core even though the box is disabled", (html.match(/type="hidden" name="m"/g) || []).length === core.length);
check("game-start list has Show unticked and the search box", html.includes('id="tn-unticked"') && html.includes('id="tn-q"'));

// Mod Settings Search gives each loaded Core mod a "Core: ..." page, so searching finds them.
{
    const vm = require("vm");
    const src = fs.readFileSync(path.join(__dirname, "..", "mods", "TITS-Mods", "CORE", "TN_ModSettingsSearch_v3.4.js"), "utf8");
    const menus = [];
    const timers = [];
    const cleared = [];
    const win = {
        tnEvents: { version: "3.4" }, tnMenuKit: { version: "3.4" }, tnItems: { version: "3.4" },
        tnBodyTF: { version: "3.4" }, tnMind: { version: "3.4" },
        registerModMenu: (spec) => menus.push(spec),
        setInterval: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
        setTimeout: () => 0, clearInterval: (id) => { cleared.push(id); }, clearTimeout: () => {},
        console: { info() {}, log() {}, warn() {} },
        MutationObserver: function () { this.observe = () => {}; }
    };
    win.window = win;
    win.document = { readyState: "complete", body: {}, getElementById: () => null, querySelector: () => null,
        querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, appendChild() {}, setAttribute() {} }), head: { appendChild() {} } };
    try { vm.runInNewContext(src, win); } catch (err) { check("Mod Settings Search runs on its own", false, String(err)); }
    const names = menus.map((m) => m.name);
    check("Mod Settings Search adds a Core page for each loaded Core mod",
        ["Core: TN Events", "Core: TN MenuKit", "Core: TN Items", "Core: TN BodyTF", "Core: TN Mind", "Core: Mod Settings Search"].every((n) => names.includes(n)), names.join(","));
    check("Core pages have a page and say they're Core", menus.every((m) => typeof m.getHtml === "function" && /Core library/.test(m.description) && /always on/.test(m.getHtml())));
    check("Core pages show the version that loaded", menus.some((m) => /version 3\.4/.test(m.getHtml())));
    let runs = 0;
    while (runs < 20 && !cleared.includes(1)) { timers[0].fn(); runs++; }
    check("Core pages are added once", menus.length === 6, String(menus.length));
    check("Mod Settings Search looks for the panel 10 times, 5 seconds apart, then stops",
        timers.length === 1 && timers[0].ms === 5000 && runs === 10 && cleared.includes(1), "runs " + runs + ", ms " + (timers[0] && timers[0].ms));
}

console.log(failed ? `${failed} FAILED, ${passed} passed` : `OK: ${passed} passed, 0 failed`);
process.exit(failed ? 1 : 0);
