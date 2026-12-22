#!/usr/bin/env node
// The desktop mod loader's Import mods (loader/loader.js), with Electron stubbed out:
//   node tests/test_loader_import.js
// Imports a mod-pack .zip (skipping backup/, guides/ and __MACOSX/), loose files and an
// enabled.txt into <user data>/tn-loader/imports, checks the list shows them, that a build uses
// the imported copy over the mods folder's, that changing an imported file makes a new build,
// and Remove imported mods. A second run has no mods folder at all, as in an AppImage or Mac app
// whose own folder holds no mods: imported mods alone still build. Each run is its own process,
// since the loader runs once per Electron start. A third run is a game whose own files were already
// patched and shared without the clean backup: install.js refuses it, and the list says why.
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const Module = require("module");
const T = require("./lib.js");
const smoke = require("./smoke_test.js");
const install = require("../loader/install.js");
const zip = require("../src/zip.js");

const GAME_MAIN = "require(\"electron\");\n";
const IMPORTED_MOD = smoke.MOD.replace('return "nest"', 'return "imported"');
const NEW_JS = "window.newMod = 1;\n";

function makeZip(file, entries) {
    const w = new zip.ZipWriter(file);
    for (const [name, data] of entries) w.add(name, Buffer.from(data));
    w.close();
}

// A fake Electron: records the protocol handler the loader installs, and answers dialogs.
function fakeElectron(userData) {
    const reg = {};
    const answers = { open: [], box: [] };
    const sp = {
        registerFileProtocol(scheme, h) { reg.file = h; },
        registerStreamProtocol(scheme, h) { reg.stream = h; },
    };
    const electron = {
        app: {
            getPath: () => userData, whenReady: () => Promise.resolve(), on() {},
            commandLine: { hasSwitch: () => false },
        },
        session: { defaultSession: { protocol: sp } },
        dialog: {
            showOpenDialog: async (...a) => { reg.openOpts = a[a.length - 1]; return answers.open.shift() || { canceled: true, filePaths: [] }; },
            showMessageBox: async () => answers.box.shift() || { response: 1 },
        },
        BrowserWindow: { getFocusedWindow: () => null, getAllWindows: () => [] },
    };
    return { electron, reg, answers, sp };
}

// One request through the tits:// handler the loader installed: { status, body }.
function get(reg, url) {
    return new Promise((resolve, reject) => {
        reg.stream({ url: "tits://titsapp" + url, headers: {} }, (res) => {
            const chunks = [];
            res.data.on("data", (c) => chunks.push(Buffer.from(c)));
            res.data.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString("utf8") }));
            res.data.on("error", reject);
        });
    });
}
const status = async (reg) => JSON.parse((await get(reg, "/__loader/status")).body);

async function scenario(name) {
    const { check, finish } = T.checker();
    const root = T.tempDir("nest-loaderimport-");
    try {
        const app = smoke.build(root, "nestmods");
        const game = path.join(root, "game");
        fs.writeFileSync(path.join(app, "package.json"), "{\"name\": \"tits\", \"main\": \"electron-main.js\"}\n");
        fs.writeFileSync(path.join(app, "electron-main.js"), GAME_MAIN);
        let mods = path.join(root, "tool", "nestmods");
        if (name === "nomods") {
            // An AppImage or Mac app made from an untouched game, with no mods inside.
            fs.writeFileSync(path.join(app, "index.html"), smoke.CLEAN_INDEX);
            fs.rmSync(path.join(app, "mods"), { recursive: true, force: true });
            mods = path.join(root, "no-such-folder");
        }
        if (name === "folder") {
            // The game's files have mods in them and this mods folder has no clean backup: refused.
            const empty = path.join(root, "empty-mods");
            fs.mkdirSync(empty);
            const pkg = fs.readFileSync(path.join(app, "package.json"), "utf8");
            const said = [];
            const refused = install.run(game, { mods: empty, say() {}, warn: (l) => said.push(l) });
            check("install refuses a game whose files already have mods", refused === 1 &&
                said.join("\n").includes("already patched with mods") && !fs.existsSync(path.join(app, "tn-loader")) &&
                fs.readFileSync(path.join(app, "package.json"), "utf8") === pkg);
        }
        const code = install.run(game, { mods, say() {}, warn() {} });
        check("loader installs", code === 0);
        if (name === "premodded") {
            // Installed while the clean backup was there, then shared without it (as a player gets it).
            fs.rmSync(path.join(mods, "backup"), { recursive: true, force: true });
        }

        const userData = path.join(root, "userData");
        const fake = fakeElectron(userData);
        const resolve = Module._resolveFilename;
        Module._resolveFilename = function (request, ...rest) {
            return request === "electron" ? "electron" : resolve.call(this, request, ...rest);
        };
        require.cache.electron = { id: "electron", filename: "electron", loaded: true, exports: fake.electron };
        require(path.join(app, "tn-loader", "loader.js"));
        await new Promise((r) => setImmediate(r));
        // The game registers its file handler once ready; the loader wraps it.
        fake.sp.registerFileProtocol("tits", (req, cb) => cb({ path: path.join(app, new URL(req.url).pathname) }));
        check("loader hooks the game's tits:// handler", typeof fake.reg.stream === "function");
        const reg = fake.reg;
        const imports = path.join(userData, "tn-loader", "imports");

        let page = (await get(reg, "/__loader/select")).body;
        if (name === "premodded") {
            check("list says the game already has mods built in", page.includes("already has mods built into its files"));
            return finish("count");
        }
        check("no built-in mods note on a clean game", !page.includes("already has mods built into its files"));
        check("an empty mods folder says so", page.includes("No mods found") === (name === "nomods"));
        check("list has Import mods", page.includes('href="/__loader/import"') && page.includes(">Import mods<"));
        check("no Remove imported mods before an import", !page.includes("Remove imported mods"));

        // Cancelling the picker changes nothing.
        let r = await get(reg, "/__loader/import");
        check("cancelled import goes back to the list", r.body.includes('location.replace("/__loader/select")') && !fs.existsSync(imports));
        check("picker takes mods, zips and enabled.txt",
            JSON.stringify(reg.openOpts.filters[0].extensions) === JSON.stringify(["mod", "js", "zip", "txt"]) &&
            reg.openOpts.properties.includes("multiSelections"));

        // A mod pack zip: a new Smoke.mod, a new .js, and folders that must be skipped.
        const pack = path.join(root, "pack.zip");
        makeZip(pack, [
            ["TITS-Mods/Smoke.mod", IMPORTED_MOD],
            ["TITS-Mods/New.js", NEW_JS],
            ["TITS-Mods/backup/main.1a2b3c4d.js", "backup"],
            ["TITS-Mods/guides/README.md", "guide"],
            ["TITS-Mods/guides/Guide.mod", "not a mod"],
            ["__MACOSX/TITS-Mods/._Smoke.mod", "resource fork"],
            ["TITS-Mods/logs/Old.js", "log"],
            ["TITS-Mods/notes.txt", "notes"],
        ]);
        fake.answers.open.push({ canceled: false, filePaths: [pack] });
        r = await get(reg, "/__loader/import");
        const imported = fs.existsSync(imports) ? fs.readdirSync(imports).sort() : [];
        check("zip import keeps only the mods", JSON.stringify(imported) === JSON.stringify(["New.js", "Smoke.mod"]), imported.join(", "));
        check("imported Smoke.mod is the zip's", fs.existsSync(path.join(imports, "Smoke.mod")) &&
            fs.readFileSync(path.join(imports, "Smoke.mod"), "utf8") === IMPORTED_MOD);
        const msg = decodeURIComponent((/msg=([^"]*)"/.exec(r.body) || ["", ""])[1]);
        check("import says what came in", msg.startsWith("Imported 2 files") &&
            (name === "nomods" ? !msg.includes("replace") : msg.includes("1 of them replace files in the mods folder")), msg);

        page = (await get(reg, "/__loader/select?msg=" + encodeURIComponent(msg))).body;
        check("list shows the message", page.includes("<b>" + msg + "</b>"));
        check("list marks imported mods", page.includes(">Smoke</span> <span class=\"src\">(imported)</span>") && page.includes(">New</span> <span"));
        check("list offers Remove imported mods (2)", page.includes("Remove imported mods (2)"));
        check("list escapes a message", (await get(reg, "/__loader/select?msg=%3Cscript%3E")).body.includes("<b>&lt;script&gt;</b>"));
        const st = await status(reg);
        check("status lists the imports", JSON.stringify(st.imported) === JSON.stringify(["New.js", "Smoke.mod"]) && st.imports === imports);

        // Play with the imported copy.
        r = await get(reg, "/__loader/play?m=Smoke.mod&m=New.js");
        check("play with imported mods builds", r.body.includes('location.replace("/index.html")'), r.body.slice(0, 600));
        const key1 = (await status(reg)).key;
        let main = (await get(reg, "/main.1a2b3c4d.js")).body;
        check("the build uses the imported Smoke.mod", main.includes('return "imported"') && !main.includes('return "nest"'));
        const index = (await get(reg, "/index.html")).body;
        check("the build loads the imported .js", index.includes("mods/nest/"));

        // Changing an imported file makes a new build (the cache key follows its contents).
        fake.answers.open.push({ canceled: false, filePaths: [writeLoose(root, "Smoke.mod", IMPORTED_MOD.replace('"imported"', '"imported2"'))] });
        await get(reg, "/__loader/import");
        r = await get(reg, "/__loader/play?m=Smoke.mod&m=New.js");
        const key2 = (await status(reg)).key;
        main = (await get(reg, "/main.1a2b3c4d.js")).body;
        check("a changed import makes a new build", key2 && key2 !== key1 && main.includes('return "imported2"'));

        // An imported enabled.txt decides the ticks.
        fake.answers.open.push({ canceled: false, filePaths: [writeLoose(root, "enabled.txt", "New.js\n")] });
        r = await get(reg, "/__loader/import");
        check("enabled.txt imports", fs.existsSync(path.join(imports, "enabled.txt")) && r.body.includes("including%20enabled.txt"));
        page = (await get(reg, "/__loader/select")).body;
        check("imported enabled.txt decides the ticks", /value="New\.js" checked/.test(page) && !/value="Smoke\.mod" checked/.test(page));
        check("Remove imported mods counts enabled.txt", page.includes("Remove imported mods (3)"));

        // Nothing usable, and a broken zip.
        fake.answers.open.push({ canceled: false, filePaths: [writeLoose(root, "readme.md", "hi")] });
        r = await get(reg, "/__loader/import");
        check("nothing to import says so", decodeURIComponent(r.body).includes("Nothing imported"));
        fake.answers.open.push({ canceled: false, filePaths: [writeLoose(root, "broken.zip", "this is not a zip")] });
        r = await get(reg, "/__loader/import");
        check("a broken zip says the import failed", decodeURIComponent(r.body).includes("Import failed: not a zip file"));

        // Remove imported mods: Cancel keeps them, Remove deletes only the imports.
        fake.answers.box.push({ response: 1 });
        await get(reg, "/__loader/remove-imports");
        check("Cancel keeps the imports", fs.existsSync(path.join(imports, "Smoke.mod")));
        fake.answers.box.push({ response: 0 });
        r = await get(reg, "/__loader/remove-imports");
        check("Remove deletes the imports", !fs.existsSync(imports) && r.body.includes("Imported%20mods%20removed"));
        if (name !== "nomods") check("the mods folder is untouched", fs.readFileSync(path.join(mods, "Smoke.mod"), "utf8") === smoke.MOD);
        page = (await get(reg, "/__loader/select")).body;
        check("list has no imports after removing them", !page.includes("(imported)") && !page.includes("Remove imported mods"));
    } catch (e) {
        check("no exception", false, e && e.stack || String(e));
    } finally {
        T.removeDir(root);
    }
    return finish("count");
}

function writeLoose(root, name, text) {
    const dir = path.join(root, "picked-" + Math.random().toString(36).slice(2));
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, name), text);
    return path.join(dir, name);
}

async function main(argv) {
    if (argv[0] === "--scenario") {
        const failed = await scenario(argv[1]);
        process.exit(failed ? 1 : 0);
    }
    let bad = 0;
    const titles = { folder: "mods folder next to the game", nomods: "no mods folder (AppImage / Mac app)",
        premodded: "game files already patched, shared without their backup" };
    for (const name of Object.keys(titles)) {
        console.log("--- " + titles[name] + " ---");
        const r = cp.spawnSync(process.execPath, [__filename, "--scenario", name], { stdio: "inherit", timeout: 300000 });
        if (r.status !== 0) bad++;
    }
    console.log(bad ? "FAILED: loader import" : "OK: loader import");
    return bad ? 1 : 0;
}

if (require.main === module) main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
