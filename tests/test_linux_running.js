// The Linux "is TiTS running?" check with a fake /proc folder. Port of test_linux_running.py.
//   node tests/test_linux_running.js patchers/NestPatcher_Linux_v2.3.js
"use strict";
const fs = require("fs");
const path = require("path");
const T = require("./lib.js");

const nest = T.load(process.argv[2], "src/patcher.js");
const { check, finish } = T.checker();
const base = T.tempDir("nest_linux_");
try {
    const game = path.join(base, "TiTS-backer-0.9.168-win");
    fs.mkdirSync(path.join(game, "resources"), { recursive: true });
    const appimage = path.join(game, "NestPatcher_v2.3-x86_64.AppImage");
    const titsExe = path.join(game, "TiTS.exe");
    const titsBin = path.join(game, "TiTS");
    for (const p of [appimage, titsExe, titsBin]) fs.writeFileSync(p, "");
    nest.S.GAME = game;
    nest.S.RESOURCES = path.join(game, "resources");

    // processes: { pid: [exe, argv0, parentPid] }
    const fakeProc = (processes) => {
        const root = fs.mkdtempSync(path.join(base, "proc_"));
        for (const [pid, [exe, argv0, parent]] of Object.entries(processes)) {
            const folder = path.join(root, String(pid));
            fs.mkdirSync(folder);
            fs.symlinkSync(exe, path.join(folder, "exe"));
            fs.writeFileSync(path.join(folder, "cmdline"), Buffer.concat([Buffer.from(argv0), Buffer.from("\0--flag\0")]));
            fs.writeFileSync(path.join(folder, "stat"), pid + " (x y) S " + parent + " 0 0\n");
        }
        return root;
    };
    const me = process.pid;
    const runtime = 5000;   // the AppImage runtime, which stays as the patcher's parent
    const self = "/tmp/.mount_Nest/usr/bin/NestPatcher";
    // Our own process isn't in a fake /proc, so put the real one in by its real id.
    let root = fakeProc({ [me]: [self, self, runtime], [runtime]: [appimage, appimage, 1] });
    check("AppImage inside the game folder is not the game", !nest.linuxRunningFromGame(root));
    root = fakeProc({ [me]: [self, self, 1], 6000: [appimage, appimage, 1] });
    check("another NestPatcher copy is not the game", !nest.linuxRunningFromGame(root));
    root = fakeProc({ [me]: [self, self, 1], 7000: [titsBin, titsBin, 1] });
    let found = nest.linuxRunningFromGame(root);
    check("native TiTS from the game folder is the game", !!found && found.includes("7000"));
    const winePath = "Z:" + titsExe.replace(/\//g, "\\");
    root = fakeProc({ [me]: [self, self, 1], 8000: ["/usr/bin/wine64-preloader", winePath, 1] });
    found = nest.linuxRunningFromGame(root);
    check("TiTS.exe under Wine is the game", !!found && found.includes("8000"));
    root = fakeProc({ [me]: [self, self, 1], 9000: ["/usr/bin/wine64-preloader", "Z:\\other\\TiTS.exe", 1],
        9001: ["/usr/bin/bash", "bash", 1] });
    check("nothing from this game running", !nest.linuxRunningFromGame(root));
} finally {
    fs.rmSync(base, { recursive: true, force: true });
}
process.exitCode = finish("plain");
