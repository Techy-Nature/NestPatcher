#!/usr/bin/env node
// loader/install.js warns when a game folder can't start (missing V8 snapshot files or no program).
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const install = require("../loader/install.js");

const work = fs.mkdtempSync(path.join(os.tmpdir(), "tn-runtime-"));
function game(name, files) {
    const g = path.join(work, name), app = path.join(g, "resources", "app");
    fs.mkdirSync(app, { recursive: true });
    fs.writeFileSync(path.join(app, "package.json"), '{"name":"tits","main":"main.js"}');
    fs.writeFileSync(path.join(app, "main.js"), "");
    for (const f of files) fs.writeFileSync(path.join(g, f), "");
    fs.mkdirSync(path.join(g, "nestmods"));
    return g;
}
function warnings(g) {
    const out = [];
    assert.strictEqual(install.run(g, { say() {}, warn: (l) => out.push(l) }), 0);
    return out.join("\n");
}
try {
    assert.strictEqual(warnings(game("whole", ["TiTS.exe", ...install.RUNTIME_FILES])), "");
    const noBins = warnings(game("nobins", ["TiTS.exe", "icudtl.dat", "resources.pak"]));
    assert.match(noBins, /v8_context_snapshot\.bin, snapshot_blob\.bin/);
    assert.match(noBins, /Error loading V8 startup snapshot file/);
    assert.match(warnings(game("onlyres", [])), /not the game program/);
    assert.strictEqual(install.checkRuntime(path.join(work, "onlyres")).program, null);
    console.log("OK: loader install warns about game folders that can't start");
} finally {
    fs.rmSync(work, { recursive: true, force: true });
}
