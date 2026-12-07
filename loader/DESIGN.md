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
- **Disk output:** kept, for macOS and for sharing (`cli.js`).
- **Android:** a script injects the loader into a copy of the official APK, keeping the package
  name. The WebView can't open Android's folder picker without native code, so mods are bundled
  into the APK by the script, and an in-app Import button adds `.mod`/`.js` files or a `.zip`.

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
   - serves the patched bundles, the runtime scripts as `mods/nest/*` and the patched `index.html`
     (`nest-guard.js`, the wrap guard from `nestGuard()` in `engine.js`, loads before every mod script);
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
- [x] **Import mods (desktop).** The list's **Import mods** opens the system file picker
  (`dialog.showOpenDialog`, from the main process, so it needs no page privileges) and copies
  `.mod`/`.js` files, an `enabled.txt`, or a mod-pack `.zip` (its `backup/`, `logs/`, `guides/` and
  `__MACOSX/` skipped) into `<userData>/tn-loader/imports/`, like the Android loader's Import. Those
  files join the mods folder's and replace any with the same name; an imported `enabled.txt` wins
  over the folder's. The worker gets their paths through `engine.build({ modPath })`, and the cache
  key hashes whichever copy is used, so a changed import gets a fresh build. This is what lets the
  AppImage and the Mac app, whose own `resources/nestmods` is read-only, take new mods. **Remove
  imported mods** deletes only that folder (after a confirmation).
- [x] **Mod order** follows `enabled.txt`, including commented-out entries' places; unlisted mods
  come after, alphabetically.
- [x] **Installer (`install.js`).** It changes only package.json `"main"` and restores it
  byte-identical on uninstall.
- [x] **Skip option.** Desktop: start directly; Ctrl+Shift+M (main-process `before-input-event`,
  with `will-prevent-unload` overridden after a confirmation) or `--tn-mods` brings the list back.
  Android: a 3-second countdown with "Change mods".
- [x] **Android (`android/`).** See "Android design" below.
- [ ] **Android on a real device.** Tested so far in a desktop browser with a Cordova stand-in.
- [ ] macOS: test the loader inside `TiTS.app`. Checked in the 0.9.166 Universal build: the app
  is not code-signed (no `_CodeSignature`), `Resources/app` is a plain folder (no asar), and
  `ElectronAsarIntegrity` is empty. `install.js <TiTS.app>` finds `Contents/Resources/app`. Install/uninstall
  were checked on the extracted files. Editing `package.json` breaks no signature. Not run on a
  Mac: nobody here has one.
- [ ] The `protocol.handle` path for Electron 25+ (written, untested; TiTS ships Electron 17).

## Android design (0.9.169 APK, cordova-android 13)

The game runs in a WebView from `assets/www`, served at `https://localhost`. Plugins: file,
save-dialog, screen-orientation. There's no main process to hook, so everything happens in the
page:

- **The APK (`make_apk.js`):**
  - It copies every entry raw (same compressed bytes) and drops the old signature files.
  - It replaces `index.html`: the game's `<script src>` tags are removed and recorded in
    `tn-loader/game.json`, and `ui.js`, `engine.js` and `android-loader.js` load after
    `cordova.js`.
  - It adds `tn-loader/`: the original `index.html` as `index.orig.html` (the engine's clean
    baseline), `game.json` (scripts, top-level `.js` files, hashes), and the bundled mods.
  - It aligns stored entries with zipalign's `0xD935` extra field, then signs with `apksigner` or
    uber-apk-signer.
- **Start:** `android-loader.js` shows the list as an overlay over the game's loading screen, or
  with skip on, a countdown.
- **Build:** the build runs in a Web Worker (`build-worker.js`):
  - it fetches the APK's own files and runs `engine.buildCore`;
  - it returns the patched files as Blobs, stored in IndexedDB;
  - the cache key covers the engine, the game file hashes and the selected mods' bytes.
- **Play:**
  - It parses the built `index.html` and adds its scripts in order (`async=false`), patched ones
    as blob URLs, skipping `cordova.js`, which is already running.
  - Webpack loads `content_*.js` later by setting `script.src`; a `src` setter on
    `HTMLScriptElement.prototype` swaps in the patched blob. The publicPath is `""`, so blob URLs
    don't break chunk paths.
  - The game itself doesn't depend on `DOMContentLoaded`, and the TN menus check `readyState`.
- **Storage:** imported mods live in IndexedDB; the selection and skip setting in `localStorage`
  (`tn-loader.state`).
- **Saves:** the game keeps them in `cordova.file.dataDirectory`, which the loader doesn't touch.
  But re-signing means the official app must be uninstalled first, so saves must be exported
  before switching.

## Tested: Android (0.9.169 APK)

Test setup: the APK built by `make_apk.py` (`make_apk.js` writes the same bytes), its `www` served on `localhost` in an Electron 45
window at phone size. Cordova's native side was replaced by a test-only stub that answers
`cordova.js`'s bridge, fires `deviceready`, and fakes the data folder. The unmodified APK files
needed that stub too to get past "Loading modules...". The stub is never put in an APK.

- **APK:** signature verified (v1/v2/v3) and zipalign verified. All 2,684 stored entries are
  4-byte aligned. 2,922 of the 2,923 original entries (signature files aside) are byte-identical;
  the other is `index.html`, which is replaced on purpose.
- **List:** 121 bundled mods, 118 ticked as in `enabled.txt`.
- **Play:** built in about 26 s, game started with the mods: 58 scripts from the build, TN menus,
  "TITSI" title.
- **Build output:** all 71 files byte-identical to the Python Android patcher's.
- **Lazy loading:** the content code that ran contained the mods' patches.
- **Cache:** a cached start took about 2 s.
- **Import:** a `.zip` with a mod plus `enabled.txt` (its `backup/` skipped); the ticks followed it,
  and the game ran with only that mod. A broken single `.mod` gave the error page with its MISS
  line. "Remove imported mods" restored the bundled list.
- **Skip:** the countdown started the mods; "Change mods" opened the list.
- **"Play without mods":** the original scripts, nothing from the build.

## Tested: desktop (0.9.169, Linux, Electron 17.4.7, on a copy of a game folder already patched by the Python patcher)

- **Skip:** started straight into the game (about 1 s from the cache).
- **`--tn-mods`:** showed the list despite skip.
- **Ctrl+Shift+M:** not verified yet. The key press reaches the game, but the headless test
  display can't show or answer the native confirmation dialog.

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
