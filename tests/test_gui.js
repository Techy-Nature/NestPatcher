// The GUI's web server on a tiny fake game (no browser needed). Port of test_gui.py.
//   node tests/test_gui.js patchers/NestPatcher_Linux_v2.0.js       (or a native program)
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");

async function main() {
    const patcher = path.resolve(process.argv[2]);
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-gui-");
    let proc = null;
    try {
        smoke.build(root, "nestmods");
        fs.renameSync(path.join(root, "game"), path.join(root, "TiTS-test"));
        const tool = path.join(root, "tool");
        const local = T.install(patcher, tool);
        const isJs = local.endsWith(".js");
        // Output to a pipe: the GUI must still print its address straight away.
        proc = cp.spawn(isJs ? process.execPath : local, (isJs ? [local] : []).concat(["--no-browser"]),
            { cwd: tool, stdio: ["ignore", "pipe", "pipe"] });
        let seen = "";
        proc.stdout.on("data", (c) => { seen += c; });
        proc.stderr.on("data", (c) => { seen += c; });
        let url = "";
        for (let i = 0; i < 300 && !url; i++) {
            const m = seen.match(/into it:\s*(\S+#k=\S+)/);
            if (m) url = m[1];
            else await sleep(100);
        }
        check("GUI prints its address", !!url, seen);
        if (!url) return 1;
        const [base, key] = url.split("/#k=");
        const call = async (p, body) => {
            const r = await fetch(base + p, { method: body === undefined ? "GET" : "POST",
                headers: { "X-Nest-Key": key, "Content-Type": "application/json" },
                body: body === undefined ? undefined : JSON.stringify(body) });
            const text = await r.text();
            let data = {};
            try { data = JSON.parse(text || "{}"); } catch (e) { data = { text }; }
            return [r.status, data];
        };
        const waitJob = async () => {
            let log;
            for (let i = 0; i < 1200; i++) {
                [, log] = await call("/api/log?since=0");
                if (!log.running) return log;
                await sleep(100);
            }
            return log;
        };

        let [code, st] = await call("/api/state");
        check("state finds the game", code === 200 && st.gameOk && st.modsOk, JSON.stringify(st));
        const goodGame = st.game;
        [code, st] = await call("/api/configure", { game: path.join(root, "no such folder"), mods: st.mods });
        check("a game folder that doesn't exist is refused", code === 200 && !!st.error && !st.ok, JSON.stringify(st));
        [code, st] = await call("/api/state");
        check("  ... and the saved folder is kept", st.game === goodGame, JSON.stringify(st));

        const results = (await Promise.all([0, 1, 2, 3].map(() => call("/api/run", { action: "dry" })))).map((r) => r[0]);
        check("four quick clicks start one job", JSON.stringify(results.sort()) === "[200,409,409,409]", results);
        let log = await waitJob();
        check("dry run finishes OK", log.result === 0, log.lines.slice(-10).join("\n"));

        await call("/api/clear", {});
        await call("/api/run", { action: "find", terms: 5 });
        log = await waitJob();
        let lines = log.lines.join("\n");
        check("a crash is reported, not hung", log.result === 1 && lines.includes("CRASH:"), lines);
        check("  ... with where it happened", lines.includes("  at "), lines);
        check("  ... and goes into the patch log for bug reports",
            T.read(path.join(st.mods, "logs", "ModPatchLog.txt")).includes("CRASH:"));

        let mods;
        [code, mods] = await call("/api/mods");
        check("mods list", code === 200 && JSON.stringify(mods.mods.map((m) => m.name).slice(0, 2)) === '["Smoke.mod","Extra.js"]', JSON.stringify(mods));
        [code, mods] = await call("/api/mods", { on: ["Smoke.mod"] });
        check("turning a mod off comments it out", T.read(path.join(st.mods, "enabled.txt")).includes("# Extra.js"));

        await call("/api/run", { action: "patch" });
        log = await waitJob();
        check("patch OK", log.result === 0, log.lines.slice(-10).join("\n"));
        await call("/api/run", { action: "restore" });
        log = await waitJob();
        check("restore OK", log.result === 0, log.lines.slice(-10).join("\n"));

        let bug;
        [code, bug] = await call("/api/bug", { description: "test", steps: "", contact: "" });
        check("bug report zip", code === 200 && fs.existsSync(bug.zip || ""), JSON.stringify(bug));

        const noKey = await fetch(base + "/api/state");
        check("no key, no answer", noKey.status === 403);

        const exited = new Promise((resolve) => proc.on("exit", resolve));
        await call("/api/quit", {});
        await Promise.race([exited, sleep(20000)]);
        check("quit stops the server", proc.exitCode !== null || proc.signalCode !== null);
    } finally {
        if (proc && proc.exitCode === null && proc.signalCode === null) proc.kill();
        fs.rmSync(root, { recursive: true, force: true });
    }
    return finish("plain");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
main().then((code) => { process.exitCode = code; }, (err) => { console.error(err); process.exitCode = 1; });
