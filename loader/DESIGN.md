# In-memory loader: design (work in progress)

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

- [x] **Proof of concept (`poc-loader.js`).** Tested on a vanilla 0.9.169 copy where only
  `package.json` was changed:
  - The selection page showed in the game window.
  - `main.js` was patched in memory and run.
  - One test patch to the main bundle was served from memory. The title screen, a loaded save and
    all 16 webpack chunks (including the lazily loaded ones) worked with no errors.
  - "Play vanilla" ran the unpatched game.
  - Every game file stayed byte-identical to vanilla.
- [x] **Engine port (`engine.js`).** Byte-identical to the Python patcher on the full pack;
  see `README.md`.
- [ ] Connect the engine to the loader in place of the PoC's single test patch. The game's
  `main.js` runs from the built output (`r.files["main.js"]`).
- [ ] Mod selection on the page, passed to `build({names})`; remember the last selection and
  offer a skip.
- [ ] Cache builds (about 16 s each) by a hash of game files, mod files and the mod list.
- [ ] An installer script for desktop, plus an Android APK inject-and-repack script.
- [ ] Files passed through unchanged are streamed without Range support; check audio seeking and
  the downloadable image packs.
- [ ] Patches to `main.js` only take effect on the next launch; the selection page should say so.
