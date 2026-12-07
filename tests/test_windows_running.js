// The Windows "is TiTS running?" check without Windows, using fake tasklist/PowerShell output.
// Port of test_windows_running.py.
//   node tests/test_windows_running.js patchers/NestPatcher_Windows_v2.3.js
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const T = require("./lib.js");

const nest = T.load(process.argv[2], "src/patcher.js");
const { check, finish } = T.checker();
const game = T.tempDir("nest_win_");
const realSpawn = cp.spawnSync;
const realRealpath = fs.realpathSync.native;
try {
    fs.mkdirSync(path.join(game, "resources"));
    for (const name of ["TiTS.exe", "NestPatcher_v2.3.exe", "NestPatcher_GUI_v0.12.exe", "unins000.exe", "KittyPatcher TiTS.exe"])
        fs.writeFileSync(path.join(game, name), "");
    Object.assign(nest.S, { GAME: game, RESOURCES: path.join(game, "resources"), PLATFORM: "windows" });

    const running = (tasklist, powershell) => {
        cp.spawnSync = (cmd) => ({ status: cmd === "tasklist" || cmd === "powershell" ? 0 : 1,
            stdout: cmd === "tasklist" ? tasklist : cmd === "powershell" ? powershell : "", stderr: "" });
        try { return nest.gameRunning(); } finally { cp.spawnSync = realSpawn; }
    };
    check("only TiTS.exe counts as the game", JSON.stringify(nest.gameExecutables().sort()) === JSON.stringify(["TiTS.exe"]));
    const launcher = '"NestPatcher_v2.3.exe","' + process.ppid + '","Console","1","5,000 K"\n';
    const tits = '"TiTS.exe","4321","Console","1","100,000 K"\n';
    check("patcher started from inside the game folder is not the game", !running(launcher, ""));
    check("a TiTS.exe from another folder is not this game", !running(tits, "4321|C:\\Other\\TiTS.exe\n"));
    check("TiTS.exe from the game folder is the game", !!running(tits, "4321|" + path.join(game, "TiTS.exe") + "\n"));
    check("hidden path plays safe", !!running(tits, ""));
    check("nothing running", !running('"explorer.exe","1","Console","1","5 K"\n', ""));
    // Wine (Windows build on Linux): realpath can fail on Z:\ drives.
    fs.realpathSync.native = () => { const e = new Error("Element not found"); e.code = "EINVAL"; throw e; };
    try {
        check("Wine realpath error doesn't crash (game running)", !!running(tits, "4321|" + path.join(game, "TiTS.exe") + "\n"));
        check("Wine realpath error doesn't crash (other folder)", !running(tits, "4321|C:\\Other\\TiTS.exe\n"));
    } finally { fs.realpathSync.native = realRealpath; }
    cp.spawnSync = () => ({ status: 1, stdout: "", stderr: "ERROR: The system was unable to find the specified registry key" });
    try { check("not Wine on this machine", nest.runningUnderWine() === false); } finally { cp.spawnSync = realSpawn; }
} finally {
    fs.rmSync(game, { recursive: true, force: true });
}
process.exitCode = finish("plain");
