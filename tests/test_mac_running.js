// The Mac "is TiTS running?" check with fake `ps` output. Port of test_mac_running.py.
//   node tests/test_mac_running.js patchers/NestPatcher_Mac_v2.1.js
//   node tests/test_mac_running.js patchers/NestPatcher_Linux_v2.1.js
"use strict";
const T = require("./lib.js");

const nest = T.load(process.argv[2], "src/patcher.js");
const { check, finish } = T.checker();
const app = "/Users/me/Games/TiTS.app";
const win = "/Users/me/Games/TiTS-backer-0.9.168-win";
const me = 300;
const ps = (...rows) => rows.map((r) => r[0] + " " + r[1] + " " + r[2]).join("\n") + "\n";
const base = [[1, 0, "/sbin/launchd"], [200, 1, "/bin/zsh -l"], [me, 200, "/Users/me/NestPatcher.app/Contents/MacOS/NestPatcher"]];
const running = (out, game) => nest.macRunningFromGame(out, game, me);

check("nothing running", !running(ps(...base), app));
let found = running(ps(...base, [400, 1, app + "/Contents/MacOS/TiTS"]), app);
check("TiTS.app from this folder is the game", !!found && found.includes("400"));
check("a TiTS.app from another folder is not this game",
    !running(ps(...base, [400, 1, "/Applications/TiTS.app/Contents/MacOS/TiTS"]), app));
check("an exported TiTS.app in NestExports is not this game",
    !running(ps(...base, [400, 1, "/Users/me/nestmods/NestExports/TiTS.app/Contents/MacOS/TiTS"]), app));
check("the patcher inside the game folder is not the game",
    !running(ps(base[0], base[1], [me, 200, win + "/NestPatcher.app/Contents/MacOS/NestPatcher"]), win));
check("the patcher's parent (a launcher in the game folder) is not the game",
    !running(ps(base[0], [200, 1, win + "/NestPatcher_v2.1"], [me, 200, "node x.js"]), win));
check("a NestPatcher in the game folder started by something else is not the game",
    !running(ps(...base, [500, 1, win + "/NestPatcher_v2.1 --dry-run"]), win));
found = running(ps(...base, [500, 1, "wine64-preloader Z:" + win.replace(/\//g, "\\") + "\\TiTS.exe"]), win);
check("TiTS.exe through Wine/CrossOver is the game", !!found && found.includes("500"));
process.exitCode = finish("plain");
