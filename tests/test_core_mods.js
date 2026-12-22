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

const html = UI.pageHtml({ files, selected: ["A.mod"], order: E.modOrder(files, ""), core: E.coreFiles(files) });
const coreBoxes = (html.match(/disabled data-core="1"/g) || []).length;
check("game-start list greys out one box per core file", coreBoxes === core.length, String(coreBoxes));
check("game-start list shows the Core tag", html.includes("core-tag"));
check("game-start list sends core even though the box is disabled", (html.match(/type="hidden" name="m"/g) || []).length === core.length);
check("game-start list has Show unticked and the search box", html.includes('id="tn-unticked"') && html.includes('id="tn-q"'));

console.log(failed ? `${failed} FAILED, ${passed} passed` : `OK: ${passed} passed, 0 failed`);
process.exit(failed ? 1 : 0);
