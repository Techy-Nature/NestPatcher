#!/usr/bin/env node
// loader/engine.js: when a change misses because the game file already has it (modded before,
// no clean backup), the log says so and how to fix it. A plain miss gets no such note.
"use strict";
const assert = require("assert");
const E = require("../loader/engine.js");

const MOD = "Replace [content_myrellion.js]\n" +
    "pc.isTaur()&&pc.cumQ()>=1e4\n" +
    "With:\n" +
    "(window.tnBB&&window.tnBB(pc)?!1:pc.isTaur())&&pc.cumQ()>=1e4\n";
const CLEAN = 'function a(){if(pc.isTaur()&&pc.cumQ()>=1e4)output("x")}';
const MODDED = 'function a(){if((window.tnBB&&window.tnBB(pc)?!1:pc.isTaur())&&pc.cumQ()>=1e4)output("x")}';
const OTHER = 'function a(){if(pc.isNaga())output("x")}';

function run(gameText) {
    return E.buildCore({
        index: { app: '<html><head><script src="content_myrellion.abc123.js"></script></head><body></body></html>', backup: null },
        loadFiles: () => ({ "content_myrellion.abc123.js": gameText }),
        backupNames: [], names: ["TN_test_gates.mod"], hasMod: () => true,
        readMod: () => MOD, validate: false, backupLabel: "nestmods/backup",
    });
}

const fine = run(CLEAN);
assert.ok(fine.ok, fine.log.join("\n"));
assert.strictEqual(fine.applied, 1);

const premodded = run(MODDED);
assert.ok(!premodded.ok);
const text = premodded.log.join("\n");
assert.match(text, /MISS TN_test_gates\.mod -> content_myrellion\.js/);
assert.match(text, /already have some of these changes in them: content_myrellion\.abc123\.js\./);
assert.match(text, /no clean copy of them in nestmods\/backup/);
assert.match(text, /put a clean copy of the game back/);
assert.deepStrictEqual(premodded.alreadyModded, ["content_myrellion.abc123.js"]);

const missing = run(OTHER);
assert.ok(!missing.ok);
assert.match(missing.log.join("\n"), /MISS TN_test_gates\.mod/);
assert.doesNotMatch(missing.log.join("\n"), /already have/);
assert.deepStrictEqual(missing.alreadyModded, []);

console.log("OK: engine names game files that were modded before when a change misses");
