# Porting NestPatcher from Python to Node.js

Goal: every patcher, bundle and the Android app run on Node.js (or, in the app, the shared
JavaScript engine), so Python is no longer needed. Work happens on branch `node-port`, stacked on
`loader` (PR #135), and becomes its own pull request.

## Decisions

- **One engine.** `loader/engine.js` (already byte-identical to the Python engine) builds the
  patched files everywhere: in-game loader, Android loader, and now every patcher. No second copy.
- **Downloads are native programs**, one self-contained file per system with Node.js built in
  (Node's single executable applications, `node --build-sea`), all built from Linux:
  - Windows: `NestPatcher_vX.exe`
  - Linux: `NestPatcher_vX-x86_64.AppImage` (the program inside an AppImage, for the icon and
    desktop entry)
  - macOS: `NestPatcher_vX.app` (zipped), a universal binary, ad-hoc signed by our own Mach-O
    signer (from `src/export.js`)
- **One program per system:** started with no arguments (a double-click) it opens the GUI in the
  browser; with flags in a terminal it is the command-line patcher (same flags as before; `--menu`
  for the numbered menu). On a Mac it also has the Mac patcher's options.
- **Termux keeps a plain `.js` patcher** (`NestPatcher_TiTS_Android_vX.js`), since Android can't
  run those programs.
- `src/build.js` still bundles the modules into one script; that script is what goes into each
  program (and is the Termux download).
- **Settings files:** the old names (`NestPatcher_TiTS_Linux/Windows/GUI/Mac.settings.json`) are
  still read, so saved folders carry over.
- **No npm packages.** Only Node's own modules; Node 18 or newer.
- **The Python code moves to `reference/python/`** (sources, built patchers, tests, the app's
  Python) for comparison, not deleted.
- **The Android app** (`android/`) stops embedding Python (Chaquopy) and runs the JavaScript engine.
- **Parity first.** Each port is checked against the Python version's output on the same inputs:
  identical files where the Python output is deterministic, identical messages where practical.

## Layout

| File | Port of | What it is |
|---|---|---|
| `src/config.js` | `build.py` constants | Name, version, settings file per download (`KIND`). |
| `src/patcher.js` | `engine.py` (minus the build core) | Settings, finding the game, "is TiTS running", apply/restore, asar, search, bug report. |
| `src/zip.js` | `zipfile` use | Zip reading/writing (raw entry copy, zipalign padding, zip64). |
| `src/args.js` | `argparse` | Flags, abbreviations, `--help`. |
| `src/cli.js` | `cli.py` | Command line and `--menu`. |
| `src/export.js` | `export.py` | Mac app and AppImage export, squashfs, Mach-O signing, icons. |
| `src/plist.js` | `plistlib` | Info.plist / CodeResources, XML written exactly as Python does. |
| `src/gui.js`, `src/gui-page.js` | `gui.py` | Browser control panel (the page is unchanged). Jobs run this program again in command-line mode as a child process. Folder picker: PowerShell / osascript / zenity or kdialog. |
| `src/main.js` | (new) | Entry of the native programs: no arguments = GUI, flags = command line. |
| (in `src/cli.js`) | `mac.py` | Mac patcher: `--app`, `--no-resign`, `--no-export`; patches a TiTS.app (and re-signs it) or a Windows game (then makes TiTS.app). `mac.py` duplicated the engine; only these differences remain. |
| `src/android.js` | `NestPatcher_TiTS_Android_v1.6.py` | Termux patcher. |
| `src/build.js` | `build.py` | Generates the single-file patchers. |

## Status

- [x] Engine changes for reuse (live log, Python's message order, hooks before DONE).
- [x] `patcher.js`, `zip.js`, `args.js`, `cli.js`, `config.js`, `build.js`.
  - Full pack (975 replacements): output byte-identical to the Python patcher on all 2,587 game
    files; 21 s instead of 1 min 52 s.
  - `--find` reports byte-identical (offsets counted in code points, as Python does).
  - `--unpack-asar`: identical trees on a test asar (nested, executable, unpacked entries).
  - `--restore`, `--bug-report`, `--show`, `--version`, abbreviations, argument errors.
- [x] `export.js` + `plist.js` (Electron 17.4.7, the 0.9.169 game):
  - Built-in squashfs packer: image byte-identical to the Python one (254 MB, 11-16 s).
  - AppImage: same contents with mksquashfs and with the built-in packer.
  - Mac export zip: same 3,016 entries in the same order with the same contents; the only
    difference is the version line in HOW-TO-OPEN.txt (2.0 vs 1.13).
  - Mac ad-hoc signatures: `macsign_check.js` and the Python `macsign_check.py` both pass on
    the JS export (17 signed programs/libraries, 9 bundles). Not run on a real Mac
    (`tests/mac_real_check.sh` does that in CI, now with the Node patcher).
  - `tests/test_export.js` passes.
- [x] `gui.js` + `main.js`: page, key check, mod list and `enabled.txt` rewrite identical to the
      Python GUI's; dry-run job streamed from a child process; bug report, theme, quit. Also
      checked as a native Linux program built with `--build-sea`.
- [x] Mac patcher (the `mac` build of `src/main.js`): Mac checks in `test_export.js` pass (Windows
      game turned into TiTS.app with the patched game), smoke/CLI/Mac-running tests pass with the
      Mac build, a TiTS.app is patched without an export, the Python Mac settings (`"app"`) load.
- [x] `android.js` (Termux): on the 0.9.169 APK's files with `main`'s mod list, 919 replacements and
      all 2,611 files byte-identical to the Python Android patcher's output (26 s vs about 2 min);
      `tests/test_android_patcher.js` passes.
- [x] `loader/android/make_apk.js`: on the 0.9.169 APK with 121 mods, the unsigned APK is
      byte-identical to `make_apk.py`'s (185 MB, compressed entries included); signed with a new
      key it passes zipalign and v1/v2/v3 signature checks. `make_apk.py` moves to the reference
      folder with the rest of the Python.
- [x] Android app 1.0 without Chaquopy (`docs/Guide_Android_App_v1.0.md`): a WebView page running
      `loader/engine.js` and `loader/android/apk-plan.js` (copied in by Gradle, no second copy). Two
      modes: **Game APK** builds the modded TiTS APK on the phone (entries copied unchanged, signed v1 +
      v2 + v3 with `apksig`, key in the same PKCS12 format as `make_apk.js`) and installs it;
      **Game folder** patches an unpacked game through the folders picked in Android's picker (no
      file permission). 1.5 MB instead of the Python app's size. Tested on an Android 14 emulator:
  - the APK built on the phone passes `apksigner verify` and `zipalign -c`, and its 3,088
    non-signature entries are identical to `make_apk.js`'s; installed (after removing the official
    app from the app), the game starts with the mod list (121 mods, 118 ticked) and runs with them
    (TITSI title, Changelog, Wiki); rebuilding and installing again updates it;
  - game folder: Patch writes all 2,611 files and the 14 backups byte-identical to the Termux
    patcher; Restore gives back the original; Check only, saving ticks to enabled.txt, the
    TITS-Modding layout and a second patch all work;
  - the phone's key opens in Java's keytool (same fingerprint); a key made by keytool imports.
  - Moved the backup checks (`setAsideOldBackup` etc.), `restoreBackups`, and the GUI's
    enabled.txt logic (`modRows`, `rewriteEnabled`) into the engine so the app uses them too; the
    file operations are pluggable (`opts.fs`, see `nodeFs`). The Python glue is in
    `reference/python/android/`.
- [x] Native programs: `node packaging/build_native.js` (73 s; downloads a pinned Node 26.14.0 per
      system, checked by SHA-256) writes to `dist/`:
  - `NestPatcher_v2.0.exe` (100 MB): dry run, patch, restore and `--install-loader` checked under
    Wine.
  - `NestPatcher_v2.0-x86_64.AppImage` (52 MB): smoke, command-line and GUI tests pass; settings and
    `nestmods/` sit next to the `.AppImage`.
  - `NestPatcher_v2.0_macOS.zip` (94 MB): `NestPatcher.app` with a universal binary (x64 + arm64,
    joined by our own `lipo`), ad-hoc signed by `src/export.js`; `macsign_check.js` (now checks
    each slice of a universal file) passes both slices. Not run on a real Mac. Its `nestmods/` sits
    next to the `.app`.
  - `NestPatcher_TiTS_Android_v2.0.js` for Termux.
  - The `.exe` has NestPatcher's icon and version info: `packaging/pe_resources.js` rewrites
    `node.exe`'s resource table into a new section (no rcedit/windres) before `--build-sea` adds the
    patcher. Node's manifest is kept byte for byte; Node's Authenticode signature is dropped (it no
    longer matched). 7-Zip reads back all 7 icon sizes and the version block; it runs under Wine.
- [x] In-game loader from the patcher: `--install-loader`, `--uninstall-loader`, `--absolute`, run
      through `loader/install.js` (now a module with the same command line: output and files
      identical to before in every case). The loader files are embedded in the bundle.
  - Found while testing: an AppImage can't start when `TMPDIR` is on an NTFS drive (FUSE refuses to
    mount there); run with `TMPDIR=/tmp`. That's the machine, not the AppImage.
- [x] CI on Node.js: tests on Windows and Linux against the built scripts, `build_native.js` for the
      downloads (AppImage tested unpacked, the Mac zip's signatures checked), the `.exe` tested on
      real Windows, releases named from `src/config.js`. Python only for `loader/difftest.js`.
- [x] Python moved to `reference/python/` (patchers, sources, tests, bundle script, C launcher,
      `make_apk.py`); README updated.
- [x] User guides for 2.0: `Guide_Windows_v2.0.md`, `Guide_Linux_v2.0.md`, `Guide_Mac_v2.0.md`, `Guide_GUI_v2.0.md`
      (the control panel, plus `--install-loader`), `Guide_Export_Mac_AppImage_v2.0.md`, and the Termux
      guides `EXTRACTING_/BUILDING_TITS_ANDROID_*_v2.0.md` (`node` instead of `python`). The 1.x guides
      stay in git history.

## Native programs: findings (Node 26.14.0)

- `node --build-sea config.json` with `"executable": "<another platform's node binary>"` builds
  for that platform from Linux. Checked: Windows `.exe` (runs under Wine: `process.platform` win32,
  arguments and `process.execPath` right), macOS arm64 and x64 Mach-O (not run: no Mac).
- In the program, `__filename` and `process.execPath` are the program file itself, so the tool
  folder (mods next to it) is its folder. For the `.app` it must be the folder holding the `.app`.
- The building Node's version must match the target binaries: pin one Node version (checked by
  SHA-256 from nodejs.org's SHASUMS256.txt).
- Mac: injecting breaks Node's signature, so each slice is ad-hoc signed again, then joined into
  one universal binary.
- Wine quirk: with stdout on a pipe, Node's console throws (plain `node.exe` too); to a file it
  works. Tests under Wine redirect to files.
