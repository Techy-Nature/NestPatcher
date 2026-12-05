# In-memory loader: design

Goal: patch TiTS inside its own Electron process instead of rewriting game files on disk. The
loader starts first, shows a mod selection in the game window, applies the `.mod` patches in
memory with `engine.js`, and then starts the game. Writing to disk stays available for Android
and macOS, where the game can't easily be patched in place.

## Decisions

- **Install:** `resources/app/package.json` `"main"` points to the loader. This works on every
  Electron version, whereas `app.asar` lookup order varies. A game update overwrites
  `package.json`, so the installer must be run again after updating.
- **Selection UI:** inside the game window, before the game loads.
- **Disk output:** kept, for Android (inject the loader and repack the APK with a script; patches
  go in a folder the user picks) and for macOS.

## Facts from the game (0.9.169, Electron 17.4.7)

- **Scheme and loading:**
  - `main.js` registers a privileged `tits://` scheme when it loads (`registerSchemesAsPrivileged`,
    which must happen before `ready`).
  - In `createWindow()` (run from `app.whenReady()`) it calls
    `protocol.registerFileProtocol("tits", …)` and loads `tits://titsapp/index.html`.
  - Every file the page loads goes through that handler, including the lazily loaded
    `content_*.js`. There is no service worker.
- **Paths** are relative to `__dirname`, so the game's `main.js` can be run from a loader.
- **Window settings:**
  - `nodeIntegration: true`, with `contextIsolation` left at its default.
  - `preload.js` only exposes `electronAPI`, so the page has no `require`.
- **Quitting:** the game quits on `window-all-closed`.
- **`main.js` is a patch target too:** some mods patch it (e.g. TN_DevTools).

## Flow

1. Electron starts the loader (via `package.json`).
2. The loader takes over the game's file handler, then runs the game's `main.js` (patched in
   memory) as the real module:
   - It registers an `app.whenReady()` callback before the game's, so it runs first.
   - That callback replaces `session.defaultSession.protocol.registerFileProtocol` (on Electron
     25+ it should be `protocol.handle`) so the game's `tits` handler goes through the loader.
   - `electron.protocol` itself is a proxy with no methods before `ready` and can't be assigned
     to, so the session's protocol object is what gets hooked.
   - The game's `main.js` then runs as the real module, via `Module._compile` with the original
     filename so `__dirname` stays right.
3. **Selection page.** Until a selection is made, the hooked handler serves the selection page for
   `tits://titsapp/index.html`. There is only ever one window, so `window-all-closed` never
   fires.
4. **Talking to the loader.** The page navigates to `tits://titsapp/__loader/...` and the loader
   fills state into the HTML it serves:
   - `fetch()` can't be used, because the scheme is registered without `supportFetchAPI`.
   - Navigation leaves the game's `webPreferences` and scheme privileges untouched.
5. **Play.** On "Play", the loader:
   - builds the patched files in memory with `engine.build()`;
   - serves the patched bundles, the runtime scripts as `mods/nest/*` and the patched `index.html`;
   - reloads the page into the game.
6. **Disk output** uses `engine.writeToDisk()` or `cli.js --out` instead.

## Status

- [x] **Proof of concept.** It hooked the handler, patched `main.js` in memory and served one patch
  from memory, while the game files stayed untouched.
- [x] **Engine port (`engine.js`).** Byte-identical to the Python patcher on the full pack;
  see `README.md`.
- [x] **Loader (`loader.js`).**
  - It shows the selection page in the game window and builds in a worker thread.
  - Builds are cached by content: engine, the clean game files' names/sizes/times, and the
    selected mod files' contents in order.
  - It serves the build's bundles, `mods/nest/*` and `index.html`. Everything else passes through
    the game's own handler, with Range support.
  - The game's `main.js` runs from the last selection's build when that build is current, else
    from the clean copy.
- [x] **Mod order** follows `enabled.txt`, including commented-out entries' places; unlisted mods
  come after, alphabetically.
- [x] **Installer (`install.js`).** It changes only package.json `"main"` and restores it
  byte-identical on uninstall.
- [ ] Android: a script that injects the loader and repacks the APK, with patches stored in a
  folder the user picks.
- [ ] macOS: test the loader inside `TiTS.app`. Signing may reject the edited `package.json`.
- [ ] An option to skip the selection page and start the last selection directly.
- [ ] The `protocol.handle` path for Electron 25+ (written, untested; TiTS ships Electron 17).

## Tested (0.9.169, Linux, Electron 17.4.7, on a copy of a game folder already patched by the Python patcher)

Test cases:
- **First start:** the list showed 123 mod files, 122 ticked as in `enabled.txt`.
- **First Play:** built in about 22 s; the game ran with the TN mod scripts and patched code, and a
  save loaded.
- **Cached build vs Python:** all 72 files byte-identical to the Python patcher's output for the
  same mods.
- **Restart:** the selection started from the cache in under 1 s, and `main.js` came from the
  build.
- **Unticking a mod (Anus as Vagina):** rebuilt in 25 s, and the mod and its hooks were absent.
- **Ticking it again:** the same order as `enabled.txt`, and output identical to Python's.
- **"Play without mods":** the clean game, served from the backups even though the files on disk
  are patched.
- **Errors:** a missing file, the same mod twice, and a needle that isn't found each give a clear
  error page with a way back.
- **Range requests:** passed-through and cached files return 206/416 correctly (start-end,
  suffix, out of range).
- **Game folder:** byte-identical after all runs, apart from `package.json`; uninstall restores
  that too.
