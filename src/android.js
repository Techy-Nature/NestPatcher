// NestPatcher for Termux on Android. Port of NestPatcher_TiTS_Android_v1.6.py: it works inside one
// project folder (TITS-Modding), with this script in a subfolder of it:
//   TITS-Modding/<patcher folder>/NestPatcher_TiTS_Android_v2.0.js
//   TITS-Modding/mods                      enabled.txt and your .mod / .js files
//   TITS-Modding/extracted/apk/assets/www  the unpacked game
// Flags: --dry-run, --fresh, --skip-validation, --find TERM...
// The NestPatcher app and the APK loader (loader/android/) are the other ways to mod on Android.
"use strict";
const path = require("path");
const P = require("./patcher.js");
const { ArgParser } = require("./args.js");
const { S, C } = P;

// What this patcher needs, for the NestPatcher Android app (see src/cli.js).
// NEST_NEEDS-BEGIN
const NEST_NEEDS = [
    {"key": "project", "label": "Your TITS-Modding folder", "check": "android-project", "flag": "",
     "default": "",
     "help": "The Android patcher works inside one folder. It needs extracted/apk/assets/www (the unpacked game) and mods (enabled.txt plus your .mod / .js files) in it."}
];
// NEST_NEEDS-END

// The project layout, from where this script sits (NESTPATCHER_HOME can point elsewhere).
function useProject(project) {
    P.setMods(path.join(project, "mods"));
    S.GAME = project;
    S.RESOURCES = "";
    S.APP = path.join(project, "extracted", "apk", "assets", "www");
    S.RUNTIME_DIR = path.join(S.APP, "mods", "nest");
}

function alreadyPatchedHelp() {
    const project = S.GAME;
    P.log("STOP: the extracted game was already patched, but " + S.BACKUP + " has no clean backup of it.");
    P.log("The game's files already contain mods, so the patcher can't find the text it looks for.");
    P.log("This happens when mods/backup was deleted or replaced after a patch.");
    P.log("Fix: unpack the clean game from the APK again, then patch:");
    P.log("  cd " + project);
    P.log("  rm -rf extracted/apk");
    P.log("  mkdir -p extracted/apk");
    P.log("  unzip -q original/*.apk -d extracted/apk");
    P.log("The patcher then makes a fresh mods/backup from the clean files on its own.");
    P.log("Nothing was changed.");
}

function parser() {
    const p = new ArgParser("NestPatcher " + C.TOOL_VERSION + " (" + C.PLATFORM_LABEL + "): validated, reversible game-file patching");
    p.add(["--find"], { nargs: "+", metavar: "TERM", help: "search extracted JavaScript and save excerpts to mods/logs/SourceSearch.txt (read-only)" });
    p.add(["--dry-run"], { flag: true, help: "validate and preview without writing game files" });
    p.add(["--fresh"], { flag: true, help: "regenerate from saved baselines; clear obsolete NestPatcher runtime files (also default)" });
    p.add(["--skip-validation"], { flag: true, help: "dangerous: skip JavaScript syntax validation" });
    p.add(["--version"], { version: "NestPatcher " + C.TOOL_VERSION + ". " + C.CREDIT });
    return p;
}

async function main(argv) {
    let args;
    try { args = parser().parse(argv); } catch (e) { if (e.exitCode !== undefined) return e.exitCode; throw e; }
    useProject(path.dirname(S.ROOT));
    S.ALREADY_PATCHED_HELP = alreadyPatchedHelp;
    if (args.find) return P.findSources(args.find);
    return P.apply({ dryRun: args.dry_run, fresh: args.fresh, validate: !args.skip_validation });
}

module.exports = { main, NEST_NEEDS, useProject };

if (require.main === module) {
    main(process.argv.slice(2)).then((code) => { process.exitCode = code; },
        (err) => { process.stderr.write((err && err.stack || String(err)) + "\n"); process.exitCode = 1; });
}
