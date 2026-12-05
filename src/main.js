// The NestPatcher program (Windows .exe, Linux AppImage, macOS .app): started without arguments,
// for example by a double-click, it opens the control panel in the browser; with flags it is the
// command-line patcher. --gui (with --no-browser / --port=N) opens the panel explicitly.
"use strict";

// macOS used to pass -psn_<n> to programs started from Finder.
const GUI_FLAGS = /^(--gui|--no-browser|--port=\d+|-psn_.*)$/;

function wantsGui(argv) {
    return argv.length === 0 || argv.every((a) => GUI_FLAGS.test(a));
}

async function main(argv) {
    if (wantsGui(argv)) return require("./gui.js").main(argv);
    return require("./cli.js").main(argv);
}

module.exports = { main, wantsGui };

if (require.main === module) {
    main(process.argv.slice(2)).then((code) => { process.exitCode = code; },
        (err) => { process.stderr.write((err && err.stack || String(err)) + "\n"); process.exitCode = 1; });
}
