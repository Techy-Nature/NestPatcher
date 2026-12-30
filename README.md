<img src="https://raw.githubusercontent.com/Techy-Nature/NestPatcher/main/docs/images/nestpatcher-logo.png" width="96" alt="NestPatcher logo: a nest with a barred brown feather">
[Nest's ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/U6I1235HQM)

# NestPatcher

NestPatcher puts mods (`.mod` patch files and `.js` scripts) into **Trials in Tainted Space**. It runs on Windows, Linux, macOS and Android (as an app or in Termux), and it has a browser-based GUI for people who'd rather not use the command line.

> **NestPatcher is not KittyPatcher.** It is based on **KittyPatcher by LibraKitty**, the original Windows patcher. The `.mod` format is hers, and the way mods are found and applied comes from her patcher. Don't use both patchers on the same game, because each one undoes the other's changes. To keep them apart, NestPatcher uses different names for everything:
>
> | | KittyPatcher (LibraKitty) | NestPatcher |
> |---|---|---|
> | Mods folder | `kitty-mods` | `nestmods` |
> | Files it puts in the game | `mods/kitty/`, `kitty-inline.js` | `mods/nest/`, `nest-inline.js` |
> | Systems | Windows | Windows, Linux, macOS, Android (app or Termux), GUI |
>
> If NestPatcher finds an old `kitty-mods` folder, it renames it to `nestmods` for you, and your clean backups move with it. It also removes anything KittyPatcher left in the game, and warns you if KittyPatcher is sitting in the same folder.

## Which one do I use?

| You are on | Use | Guide |
|---|---|---|
| Windows 10/11 | `NestPatcher_v2.8.exe` from [Releases](../../releases): double-click for the panel, or run it with flags in a terminal | [Guide_GUI_v2.0.md](docs/Guide_GUI_v2.0.md), [Guide_Windows_v2.0.md](docs/Guide_Windows_v2.0.md) |
| Linux, Steam Deck | `NestPatcher_v2.8-x86_64.AppImage` from [Releases](../../releases) (same: panel without flags, command line with them) | [Guide_GUI_v2.0.md](docs/Guide_GUI_v2.0.md), [Guide_Linux_v2.0.md](docs/Guide_Linux_v2.0.md) |
| macOS (TiTS.app, or only the Windows game) | `NestPatcher_v2.3_macOS.zip` from [Releases](../../releases): unzip, open `NestPatcher.app` | [Guide_Mac_v2.0.md](docs/Guide_Mac_v2.0.md) |
| Make a **Mac app** or **Linux AppImage** of the patched game, or of a game with the mod list (mods go inside) | **Make Mac app** / **Make AppImage** in the panel, or `--export-mac` / `--export-appimage`. On an Android tablet: the same panel in Termux, `bash termux/start-panel.sh` | [Guide_Export_Mac_AppImage_v2.0.md](docs/Guide_Export_Mac_AppImage_v2.0.md) |
| Android, no Termux (app) | `NestPatcher_Android_App_v1.8.apk` from [Actions](../../actions) or [Releases](../../releases) | [Guide_Android_App_v1.0.md](docs/Guide_Android_App_v1.0.md) |
| Android (Termux, extracted APK) | `NestPatcher_TiTS_Android_v2.2.js` from [Releases](../../releases) (`pkg install nodejs`) | [BUILDING_TITS_ANDROID_MODDED_v2.0.md](docs/BUILDING_TITS_ANDROID_MODDED_v2.0.md) |
| Android: unpack the TiTS APK, then pack, sign and install the modded one | `unzip`, `zip`, `zipalign`, `apksigner` in Termux | [EXTRACTING_TITS_ANDROID_APK_v2.0.md](docs/EXTRACTING_TITS_ANDROID_APK_v2.0.md), then [BUILDING_TITS_ANDROID_MODDED_v2.0.md](docs/BUILDING_TITS_ANDROID_MODDED_v2.0.md) |
| Play with mods picked from a list when the game starts, game files untouched (**mod loader**) | Windows/Linux: `NestPatcher_v2.8` with `--install-loader`. Android: the app's **Game APK** tab, or `node loader/android/make_apk.js` in Termux | [INSTALL-Modv3.2.md](mods/guides/INSTALL-Modv3.2.md), details in [loader/README.md](loader/README.md) |

Newest versions: **NestPatcher 2.8** (one program for Windows, Linux and macOS), the Termux script **2.2** and the **Android app 1.8**. See [What's new](#whats-new) and [Updating](#updating).

Nothing to install: the Windows, Linux and macOS programs have Node.js built in. The Termux script needs `pkg install nodejs`. (Versions before 2.0 were Python scripts; they are kept in `reference/python/`.)

## Updating

### To a new NestPatcher version

Your mods and settings are kept. You don't have to patch again after updating NestPatcher, but patching again with the new version is safe.

1. **Windows, Linux, macOS:** put the new `.exe`, `.AppImage` (make it runnable: `chmod +x`) or `NestPatcher.app` where the old program was, next to your `nestmods` folder, and delete the old one. Settings file names have no version number, so they carry over (2.0 also reads the 1.x and GUI settings files).
2. **Android app:** install the new APK over the old one. Your folder choices stay.
3. **Android patcher in Termux:** put the new `NestPatcher_TiTS_Android_v<version>.js` in your patcher folder (for example `TITS-Modding/TITS-Patcher`) and delete the old one. `mods` and `extracted` stay as they are.

If you used the Windows zip **through Wine/Proton on Linux**, switch to the Linux AppImage. It patches the Windows copy of TiTS (the `-win` folder) too.

### After a TiTS update

1. Install the new TiTS (into the same folder, or a new one). If you use a new folder, pick it on the Setup tab (or with `--game`).
2. **Test my mods**, then **Patch the game** (CLI: options 1 then 2).
3. Since CLI 1.12, GUI 0.14, Mac 1.9, Android patcher 1.6 and Android app 0.10, the patcher notices that `nestmods/backup` belongs to the old TiTS. It moves it to `nestmods/backup-old-<date>` and makes fresh backups by itself. Delete that old folder once the game works. (On older versions, delete `nestmods/backup` yourself before patching.)
4. A `MISS` line after an update means that mod doesn't fit the new TiTS yet. Turn it off, or get a newer version of it.

### To a new mod pack

1. Copy the new pack's `.mod` / `.js` files, its `CORE` folder and its `enabled.txt` into `nestmods`, replacing what is there. Core mods belong only in `nestmods/CORE`: delete any loose copies of them in `nestmods` itself (the patcher names them).
2. Delete the older versions of each mod (for example `TN_Holoboard_v2.8.mod` once you have `_v2.9`). If two versions of one mod are both turned on, the patcher stops and names them.
3. **Test my mods**, then **Patch the game**. `nestmods/backup` stays as it is: it holds the game's clean files, not the mods.

## What's new

**NestPatcher 2.8, Android app 1.8 (Termux script stays 2.2):**
- **Android app sees folder changes:** the app now reads your mods folder again each time you come back to it and before each build, so a `CORE` folder (or any mod) copied in with a file manager while the app was open is picked up. Before, it kept using the folder list from when it was opened, and an APK could be built without the Core mods.
- The **Mods** tab says when the mods folder has no `CORE` folder, and the **Game APK** log says how many Core files came from it.
- NestPatcher 2.8 for Windows, Linux and macOS works the same as 2.7.

**NestPatcher 2.7, Android app 1.7, Termux script 2.2:**
- **Clearer stop when a game was modded before:** when a mod's change isn't found because that game file already has the mod in it, and there is no clean copy of it in `nestmods/backup`, the log now names those game files after the `MISS` lines and says what to do: put a clean copy of the game back (unzip or install it again into a new, empty folder), then patch again. Your mods folder can stay as it is.
- The Termux script is now `NestPatcher_TiTS_Android_v2.2.js` (delete `v2.1.js`).

**NestPatcher 2.6, Android app 1.6, Termux script 2.1:**
- **CORE folder:** the Core mods live in their own `CORE` folder inside the mods folder (`nestmods/CORE`), so copying mods in can't leave two copies of one. Every patcher and mod list reads it. A copy of a Core mod left in the main folder (the same file, an older version, or a name like `TN_Events_v3.3 (1).js`) is skipped and named in the log, on the **Mods** tabs and above the mod list when the game starts, so you can delete it.
- Desktop builds carry the folder as `nestmods/CORE`; APK builds bundle the Core files with the other mods.
- The Termux script is now `NestPatcher_TiTS_Android_v2.1.js` (delete `v2.0.js`). From now on each patcher's file name changes whenever it does something new.

**NestPatcher 2.5, Android app 1.5:**
- **Core mods:** Noah's five mod libraries (TN_Events, TN_MenuKit, TN_Items, TN_BodyTF, TN_Mind) and Mod Settings Search always load, first and in their set order, even when `enabled.txt` leaves them out or puts `#` in front of them. Every mod list (the **Mods** tab here and in the Android app, and the mod list when the game starts) shows them ticked, greyed out and tagged **Core**.
- **Show unticked** on those mod lists shows only the mods that are off. The mod list when the game starts also gets a search box like the one in TN Mod Settings. Games get the new mod list when you patch them again, rebuild the APK, or run `--install-loader`.
- The Termux script stays `NestPatcher_TiTS_Android_v2.0.js` (same name), and also always loads the core mods.

**NestPatcher 2.4, Android app 1.4:**
- Android app: a **Game Windows** tab builds the Windows zip with the mod list for players (what `make-desktop-zip.sh` did in Termux). It and the Mac/AppImage tabs refuse a TiTS already patched with mods.
- `--install-loader` stops on a game whose own files were already patched and has no clean backup in the mods folder (for example a patched copy that was zipped and shared). With the mod list on top of it, every mod stayed on and the list showed nothing to pick. Install it into an untouched TiTS download instead.
- The mod list says when the game it runs in already has mods built into its files, and says "No mods found" (with the mods folder and Import mods) when there are no mod files.

**NestPatcher 2.3, Android app 1.3:**
- **Import mods** on the desktop mod list (Windows, Linux, and the Mac apps and AppImages made with **Make Mac app** / **Make AppImage**): pick `.mod` / `.js` files, an `enabled.txt`, or a mod pack `.zip`, and they join the list, replacing files with the same name. They are kept in the game's user data folder, so this works where the game's own mods folder can't be changed (the AppImage, the Mac app). **Remove imported mods** takes them out again. Same as the Android loader's Import mods.
- Installing the mod list with NestPatcher 2.3, and Game Mac App / Game AppImage in Android app 1.3, put in the mod list with Import mods. A game whose mod list came from 2.2 or older needs `--install-loader` again (or a new build) to get it.

**NestPatcher 2.2, Android app 1.2:**
- **Game Mac App** and **Game AppImage** have **Save builds in**: pick the folder finished builds go to (**Default** goes back to `NestPatched` in your mods folder), and **Save a copy** saves the finished build anywhere else.
- The 2.2 programs and the Termux script work the same as 2.1; this release is to put app 1.2 on the Releases page.

**NestPatcher 2.1, Android app 1.1:**
- **Make Mac app** / **Make AppImage** pack the mod list and your mods inside when the game has the mod list installed.
- The control panel also runs in Termux (`bash termux/start-panel.sh`), so a phone or tablet can make the signed Mac app and the AppImage.
- Mac apps come with a `HOW-TO-OPEN.txt`: Mac players press **Open Anyway** the first time.
- Android app 1.1 has **Game Mac App** and **Game AppImage** tabs: pick the unzipped Windows TiTS folder (or a Windows build you already made) and the app makes the Mac app or AppImage with your mods inside, saved in your mods folder's `NestPatched` folder. No Termux.
- The Termux patcher stays `NestPatcher_TiTS_Android_v2.0.js` (unchanged).

**NestPatcher 2.0, Android app 1.0:**
- No more Python or Node.js to install. Windows, Linux and macOS each get one program (`.exe`, AppImage, `NestPatcher.app`) with Node.js built in: double-click it for the control panel, or run it with options for the command line. The Mac app is new and runs on Intel and Apple Silicon.
- New `--install-loader`: a mod list inside the game itself, which applies your mods in memory without changing the game files. The panel has **Install mod list** / **Remove mod list** buttons.
- The Termux patcher is now `NestPatcher_TiTS_Android_v2.0.js` (`node` instead of `python`).
- Android app 1.0 builds, signs and installs a modded TiTS from the original APK on the phone, with no Termux.
- Same `.mod` format, `nestmods` folder, backups and settings as before: just put the new program where the old one was.

**CLI 1.13, GUI 0.15:**
- **Make AppImage** now makes an x86_64 (Intel or AMD) AppImage by default, which runs on almost every Linux PC and the Steam Deck, even when you make it on an ARM tablet, phone or Mac. Before, it made an ARM AppImage there that normal PCs couldn't open.
- New **Both** choice (`--arch both`): makes one x86_64 and one ARM (aarch64) file in one go.

**CLI 1.12, GUI 0.14, Mac 1.9, Android patcher 1.6, Android app 0.10:**
- The Windows GUI no longer crashes with `[WinError 1168] Element not found` when it runs through Wine/Proton, and it suggests the Linux AppImage when it sees Wine.
- "TiTS is running" no longer shows up by mistake when the AppImage sits inside the game folder (Linux), or for a TiTS.app in another folder (Mac). It now also notices TiTS.exe running through Wine, and it names the program it found.
- After a TiTS update, old backups are moved aside by themselves (see above). Restore won't put an old version's files back.
- An `enabled.txt` or `.mod` saved by Notepad with a hidden BOM mark works. Mod names whose capital letters differ from the file name work on Linux and Android too.
- The Android patcher and app get the same TiTS-update, BOM and capital-letter fixes.
- GUI: a quick double click can't start two jobs. A crash can't leave the panel stuck, and it goes into the bug report. A mistyped game folder doesn't replace the saved one. On a Mac, Browse... uses Finder's chooser.
- CLI menu: shows again after each job (type 0 to quit), and says so when a number isn't on the list.

## What the GUI has

- **Setup:** finds your game by itself, or you pick the folder.
- **Patch:** *Test my mods* (changes nothing), *Patch the game*, and *Turn all mods off*.
- **Mods on/off:** tick boxes instead of editing `enabled.txt` by hand.
- **Search game code:** for people writing mods.
- **Report a bug:** makes a zip with the patch log and system info. Your user name and home folder are blanked out.
- **Make an app:** packs the patched game as a macOS `TiTS.app` (zip) or a single Linux `.AppImage`, to play on another computer.
- **Comfort settings:** A−/A+ text size (80–250%), Auto/Dark/Light theme, and large scrollbars.

## Writing mods

A `.mod` file is a list of blocks. `Replace [file.js]:` (or `Rep`) is followed by the exact game text to find, then `With:` (or `W:`) and the new text. `Add Javascript:` adds code that runs in the game. Lines starting with `#` are notes. The file name in brackets can leave out the hash: `[main.js]` finds `main.0077a16c.js`.

The PC and Android builds of TiTS give the same minified function different short names (for example `mN` on Android and something else on PC). To match both, write `@@name@@` in place of the function name. It matches any one JavaScript name, and the same `@@name@@` in the `With:` text puts the game's own name back:

```
Rep [main.js]:
function @@fapList@@(){var e,t=arguments.length>0
W:
function @@fapList@@(){var tnR=tnFapsOrig.apply(this,arguments);return tnR}function tnFapsOrig(){var e,t=arguments.length>0
```

Using the same `@@name@@` twice in one needle means the same function both times. Wildcards need NestPatcher 1.4, the Android patcher 1.3, GUI 0.5 or the Android app 0.3, or newer.

`.js` mods that wrap a game function (`output`, `showShop`, ...) should use `window.tnWrap(owner, key, mark, make)`, or set `__tnOriginal` on the wrapper and check the whole chain before wrapping again. Two mods that only check the top function wrap each other every few seconds until the game stops with "Maximum call stack size exceeded"; every build also loads `mods/nest/nest-guard.js` first, which stops such a loop and logs it. Details: [`MAKING-MODS.md`](mods/guides/MAKING-MODS.md#wrapping-a-game-function).

Step by step, with `.js` scripts, settings pages, testing and making a new build with the mod loader: [`mods/guides/MAKING-MODS.md`](mods/guides/MAKING-MODS.md).

## Safety rules (every version)

- **Test first.** If anything says STOP, MISS or INVALID, nothing in the game was changed.
- The first real patch saves clean copies of the game files in `nestmods/backup`. Every later patch starts from those clean copies, so turning a mod off really removes it.
- If a write fails partway through, the game files are put back the way they were.
- After a TiTS update, install the fresh game and patch again. The patcher moves the old backups aside by itself (CLI 1.12, GUI 0.14, Mac 1.9, Android patcher 1.6, Android app 0.10 or newer; on older versions delete the `backup` folder first).
- Always patch a fresh, unmodded game. A game folder someone already patched (and shared or copied) has no clean copies, so the patcher stops and says so instead of piling mods on top of mods. Unzip a fresh TiTS and patch that.

## The TN mods

The newest TN mod pack (Modv3.2, for TiTS 0.9.169) is in [`mods/`](mods/): the mods and `enabled.txt` are in [`mods/TITS-Mods/`](mods/TITS-Mods/), and the guides are in [`mods/guides/`](mods/guides/). Start with [`INSTALL-Modv3.2.md`](mods/guides/INSTALL-Modv3.2.md) to play (with the mod loader or NestPatcher), or [`MAKING-MODS.md`](mods/guides/MAKING-MODS.md) to write a mod. See [`mods/README.md`](mods/README.md) for a quick install.

## For developers

- Everything runs on Node.js 18+ with no npm packages. `loader/engine.js` is the one patch engine (patchers, in-game loader, Android). `src/` holds the patcher (`patcher.js`), its front ends (`cli.js`, `gui.js`, `mac.js`, `android.js`) and the Mac app / AppImage export (`export.js`). `node src/build.js` glues them into the single-file scripts in `patchers/` (built, not committed). **Edit `src/`.** Plan and status: [docs/NODE_PORT.md](docs/NODE_PORT.md).
- `loader/` is the mod loader (desktop and Android) and `loader/engine.js`, a JavaScript port of the patch engine that gives byte-identical results. See [`loader/README.md`](loader/README.md) and [`loader/DESIGN.md`](loader/DESIGN.md).
- `node packaging/build_native.js` builds the downloads into `dist/` from Linux: the `.exe` (icon and version info by `packaging/pe_resources.js`), the AppImage, the universal, ad-hoc signed `NestPatcher.app`, and the Termux script. It downloads a pinned, checksum-checked Node.js for each system.
- Tests run on a tiny fake game, so no TiTS files are needed, against a built script or a native program: `node tests/smoke_test.js patchers/NestPatcher_Linux_v2.8.js` (or `dist/NestPatcher_v2.8.exe`). Also `test_cli_extras.js`, `test_gui.js`, `test_android_patcher.js`, `test_export.js`, `test_windows_running.js` / `test_linux_running.js` / `test_mac_running.js`, and `macsign_check.js` for the Mac signatures; `tests/mac_real_check.sh` checks them on a real Mac. `loader/difftest.js` compares the engine with the old Python one.
- GitHub Actions runs the tests on Windows and Linux for every push, builds the downloads, checks the `.exe` on real Windows, builds the Android app, and publishes a release by itself (tag `v<version>`, named `Patchers_v<version>`) the first time a new version from `src/config.js` reaches main.
- `reference/python/` is the old Python code (patchers, sources, tests, bundles), kept for comparison. Nothing there is built or shipped.
- `android/` is the Android app: a web page (`android/app/src/main/assets/www`) in a WebView, running the shared engine (`loader/engine.js`) and APK plan (`loader/android/apk-plan.js`), which Gradle copies in at build time. The Kotlin side reads and writes the folders picked in Android's picker, builds and signs the modded TiTS APK (`apksig`) and installs it. CI builds it with `gradle assembleRelease`.
- Version numbers go in file names (for example `_v1.13`), so it's always clear which copy is newer.

### Making a new NestPatcher version

1. Change the code in `src/` (or `loader/engine.js`).
2. Bump `VERSION` (and `ANDROID_VERSION` for the Termux script) in `src/config.js`. Releases follow `VERSION`.
3. Rename the guides in `docs/` to the new version numbers and update this README: "Which one do I use?", "Newest versions" and "What's new".
4. Update the version in the tests' usage lines, then run them (the commands are in `.github/workflows/build.yml`).
5. Open a pull request. When it is merged, CI publishes `Patchers_v<VERSION>` by itself.
6. The Android app has its own version in `android/app/build.gradle.kts`.

## Credits

- **LibraKitty:** the original KittyPatcher and the `.mod` format.
- **Neston (TechyNest):** NestPatcher, the TN mods, and the Android, Linux, macOS and GUI versions.
- **Noah (jfmherokiller):** the mod loader and its JavaScript engine, DevTools, and the Inventory Size, Unlocked Perks and live Save Editor work in Modv3.2.
