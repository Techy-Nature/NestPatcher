# In-memory loader and the patch engine in JavaScript

- **The desktop loader** (`loader.js`) runs inside TiTS's own Electron process. It shows a mod
  list in the game window, builds the chosen mods in memory, and starts the game with them. The
  game folder is never changed. Design: `DESIGN.md`.
- **The Android loader** (`android/`) does the same inside the APK's WebView. `make_apk.js` puts
  it, with your mods, into a copy of the official APK and signs it.
- **The engine** (`engine.js`) is a port of the patch-building part of `src/engine.py`. The loader
  uses it, and it can also write patched files where the game can't be patched in place (Android,
  macOS). It reads the same `nestmods` folder (`enabled.txt`, `.mod`, `.js`, `backup/`) and
  produces byte-identical output to the Python patcher.

## Using the loader (desktop)

```
node loader/install.js <game folder> [--mods <nestmods folder>] [--absolute]    # default: <game folder>/nestmods
node loader/install.js <game folder> --uninstall
```

The install writes `resources/app/tn-loader/config.json`. Its paths may be relative and resolve
against `resources/app`: the mods folder is stored that way by default (`"mods": "../../nestmods"`),
so the install keeps working when the game folder is moved or mounted somewhere else (e.g. over
sshfs at `/tmp/mnt/...`). `--absolute` stores the full path instead; `TN_LOADER_MODS=<folder>`
overrides it for one start (relative to `resources/app` as well).

Then start the game as usual:
- The mod list appears in the game window, ticked as in `enabled.txt` (later: as you last chose).
- "Play with selected mods" builds the selection once, in about 20 s, and caches it. After that it
  starts instantly.
- "Play without mods" runs the clean game.
- **Import mods** (on the list) adds `.mod`/`.js` files, an `enabled.txt`, or a mod-pack `.zip`
  from anywhere, through the system's file picker. They are copied into
  `<user data>/tn-loader/imports/`, so this works where the game's own folder can't be written or
  reached: the AppImage, the Mac app, or a game on a read-only drive. Imported files replace ones
  with the same name in the mods folder, an imported `enabled.txt` decides the ticks, and the
  list marks them "(imported)". From a `.zip`, files in `backup/`, `logs/`, `guides/` and
  `__MACOSX/` are skipped. **Remove imported mods** deletes those copies only; the mods folder is
  never changed.

- "Start with these mods directly next time" skips the list while that selection's build is
  cached. **Ctrl+Shift+M** in the game brings the list back (after asking, since unsaved progress
  is lost), with or without that option. Starting the game with `--tn-mods` also shows the list.

How it handles your files:
- Mods are applied in `enabled.txt` order, whatever you tick.
- The cache keeps the last 4 builds in `<user data>/tn-loader/`. Imported mods are in
  `<user data>/tn-loader/imports/` (the list shows the full path).
- An already patched game folder is fine while the patcher's clean backups are in `nestmods/backup`:
  the loader starts from them. Without them (a patched folder zipped and shared without its
  `nestmods/backup`), every mod is built into the game's files, so the list could only show them all
  on. `install.js` refuses such a folder, and the list says so if one turns up anyway. Build players'
  copies from an untouched TiTS download.
- With no mod files at all, the list says "No mods found" and points at the mods folder and Import mods.
- A game update replaces `package.json`, so run `install.js` again afterwards.
- `install.js` warns when the game folder can't start: `v8_context_snapshot.bin` or `snapshot_blob.bin`
  missing next to the game's program (the game closes at once; `debug.log` says "Error loading V8
  startup snapshot file"), or only `resources/` with no program at all. Fix the folder from an untouched
  TiTS download of the same version before sharing it with players.

## Using the loader (Android)

On a PC, or in Termux with `nodejs`, `openjdk-17` and `apksigner` installed:

```
node loader/android/make_apk.js TiTS-backer-0.9.169-android.apk --mods <nestmods folder>
# writes TiTS-backer-0.9.169-android-mods.apk next to the original
```

- **What changes in the APK:** every original file stays byte for byte. `index.html` starts the
  loader instead of the game, and `assets/www/tn-loader/` holds the loader, the engine, and the
  mods from `--mods` (`.mod`/`.js` files plus `enabled.txt`). Uncompressed entries are aligned
  as zipalign does, and the APK is signed.
- **Signing:** `apksigner` on PATH (Android build-tools; Termux: `pkg install apksigner`), or
  `--uber-apk-signer uber-apk-signer.jar`, or `--no-sign` to sign it yourself. The key is made on
  first use in `~/.nestpatcher/android.keystore`. **Keep it:** later builds must use the same key
  to install over this one.
- **Installing:** the package name stays the official one, so the official app must be
  uninstalled first, and **that deletes its saves**. Save your games to files first (in the
  game: Data, then save to file), install, then load them back.

In the app:
- **The list:** it shows over the loading screen, ticked as in `enabled.txt`.
- **Import mods:** adds `.mod`/`.js` files, an `enabled.txt`, or a mod-pack `.zip`, for example
  from Downloads. Imported files replace bundled ones with the same name. An imported
  `enabled.txt` decides the ticks.
- **Building:** a new selection is built once, in a background worker. That takes about 25 s on a
  PC, longer on a phone. The build is cached (the last 2), so later starts are quick.
- **Start directly:** "Start with these mods directly next time" starts after a 3-second
  countdown; tap "Change mods" during it to get the list.
- **Desktop-only mods** (Launcher Fixes, the DevTools `.mod`) don't apply on Android. Leave them
  unticked, as the shipped `enabled.txt` does, or the build stops with a MISS.

## Files

| File | What it is |
|---|---|
| `loader.js` | The in-memory loader (installed as `resources/app/tn-loader/loader.js`). |
| `build-worker.js` | Runs a build in a worker thread and stores it in the cache, so the game window stays responsive. |
| `ui.js` | The mod list page, shared by the desktop loader (served as a page) and the Android loader (an overlay). |
| `install.js` | Installs/uninstalls the loader in a game folder (changes only package.json `"main"`). |
| `engine.js` | `build({app, mods, modPath?})` works out every patched file in memory (no writes; `modPath(name)` can point a mod at another folder, as the desktop loader does for imported mods); `buildCore(...)` is the same from plain data (browser/WebView worker); `writeToDisk(result)` writes like the Python patcher (backups, rollback). Loads with `require()` or `importScripts()`. |
| `android/make_apk.js` | Puts the Android loader and your mods into a copy of the official APK, aligns and signs it. Node.js only (plus Java to sign). |
| `android/android-loader.js` | The Android loader: mod list, import, build cache (IndexedDB), starting the game with patched scripts. |
| `android/build-worker.js` | The Android build, in a Web Worker. |
| `android/compare-android.js` | Parity check against the Python Android patcher. |
| `cli.js` | `node loader/cli.js --app <resources/app> --mods <nestmods> [--dry-run \| --out <dir> \| --write] [--no-validate]` |
| `compare.js` | Parity check against a game folder the Python patcher patched: `node loader/compare.js <vanilla app> <mods> <python-patched app>` |
| `DESIGN.md` | How the loader works, decisions, status. |
| `difftest.js` | Runs the Python engine functions and the JS ones on awkward inputs (CRLF, BOM, comments, odd headers, Unicode spaces, wildcards, `enabled.txt` capitalisation) and compares. `node loader/difftest.js` |

## Port notes

- Text is read as Python does: invalid UTF-8 becomes U+FFFD, `\r\n`/`\r` become `\n`, and BOMs
  are kept except where Python uses `utf-8-sig` (`.mod` files, `enabled.txt`).
- `strip()`, `\s` and the header regexes use Python's whitespace set, not JavaScript's.
- `@@name@@` wildcards become named groups and `\k<name>` back-references.
- Syntax validation uses `vm.compileFunction` with the CommonJS wrapper (what `node --check`
  does), in process, without a temp file.
- Not ported: game/process detection, AppImage/asar unpacking, exports, the GUI. Those stay
  in the Python tools.

## Speed

The Python patcher takes about 2 minutes for the full pack (975 replacements). The JS build takes
about 16 s:
- Each replacement scans its file once, not three times.
- Wildcard needles are found from their longest fixed text, with the regex tried only at the few
  positions a match can start (`scanAnchored`). `NEST_SCAN_CHECK=1` checks every such scan
  against the plain regex scan.
- The remaining time is mostly V8 copying the 42 MB main bundle after each edit.

## Verified (TiTS 0.9.169)

- `main`'s mod list: 919 replacements and 72 files, all byte-identical to the Python patcher.
- `local`'s mod list: 975 replacements and 72 files, all byte-identical.
- `--write` output was identical to the Python patcher's.
- `difftest.js` passed all 8 groups.
- `NEST_SCAN_CHECK` found no mismatch.
- Android 0.9.169 APK, `main`'s mod list: 919 replacements and 71 files, byte-identical to the
  Python Android patcher (v1.6). That holds both from Node (`compare-android.js`) and from the
  actual browser worker build.
