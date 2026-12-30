# NestPatcher Android app v1.6 — step by step

The NestPatcher app puts your TiTS mods on your phone, without Termux and without a PC. It is **not KittyPatcher**. It is based on KittyPatcher by LibraKitty.

It does four things:

- **Game APK:** it turns the official TiTS APK into a modded TiTS app and installs it. The modded game shows a mod list when it starts, where you tick mods on and off; the game files themselves are never changed. This is the easy way.
- **Game folder:** it patches an unpacked copy of the game (the APK's `assets/www` folder), the way the PC patchers do. Use this if you already work with an unpacked game, for example from Termux.
- **Game Mac App** and **Game AppImage:** they make TiTS for Mac and Linux with the mod list and your mods inside, from the unzipped Windows TiTS folder, to share with players on a computer.

Both use the same patch engine as the PC patchers, so a mod that works on a PC works here.

## What you need

- An Android phone or tablet with Android 7 or newer.
- Your mods: a folder with your `.mod` and `.js` files and `enabled.txt` (on a PC this is the `nestmods` folder).
- For **Game APK**: the TiTS APK from the TiTS download (`TiTS-backer-<version>-android.apk`), the original, not a modded one.
- For **Game Mac App** and **Game AppImage**: the official Windows TiTS download, unzipped (the folder with `TiTS.exe` and `resources` in it). A Windows build you already made with the mod list works too. They also need an internet connection the first time.
- For **Game folder**: the unpacked game, with `index.html` in it. A `TITS-Modding` folder from the Termux guides works as it is:

```
TITS-Modding/
├── extracted/apk/assets/www/   ← the unpacked game (index.html is in here)
└── mods/
    ├── enabled.txt             ← your load order
    └── *.mod / *.js            ← your mods
```

## 1. Install the app

1. Get `NestPatcher_Android_App_v1.8.apk` from the repo's **Releases**, or from the newest green **Test and build** run in **Actions** (download **nestpatcher-android-apk** and unzip it).
2. Tap the APK. If Android says it can't install apps from this source, tap **Settings**, turn on **Allow from this source**, go back and tap **Install**.
3. If Play Protect warns about an unknown app, tap **More details**, then **Install anyway**. This happens because the app isn't from the Play Store.

The app needs no file permission. You choose your folders in Android's own picker, and the app can only see those.

## 2. Mods tab

1. Tap **Pick** and choose your mods folder, then **Use this folder** and **Allow**. You can also pick a `TITS-Modding` folder: the app uses its `mods` folder.
2. Your mods are listed in `enabled.txt` order. Tick them on or off, then tap **Save**. Saving rewrites `enabled.txt`: mods you turned off get a `#` in front, notes are kept, and the old file is kept as `enabled.txt.bak`.

## 3. Game APK tab: a modded TiTS app

1. Tap **Pick** and choose the TiTS APK.
2. Tap **Build the modded game**. It takes about half a minute. The first time, the app copies the APK into its own storage (about 200 MB).
3. Tap **Install**.
   - The first time, Android asks you to allow NestPatcher to install apps. Turn it on, come back and tap **Install** again.
   - If the official TiTS app is installed, the app says so. Android can't replace an app with one signed by someone else, so the official app has to go first, **and removing it deletes the saves stored in it**. Open TiTS, save every character to a file (**Data > Save to file**), then tap **Remove the installed TiTS**, then **Install**. Load your saves in the modded game.
4. Open TiTS (or tap **Play**). The mod list shows first: tick what you want and tap **Play with selected mods**. The first start with a new selection takes a minute or two to build; after that it starts quickly. You can also import more mods there, and choose to skip the list next time.

**Changing mods later:** either change them in the game's mod list, or change them in the app, build again and tap **Install**: Android updates the game and keeps your saves.

**Save a copy** stores the built APK wherever you like, for example to install it on another device.

### The signing key

The modded game is signed with a key the app makes on the first build. Android only updates an app signed with the same key, so:

- **Export key** (under **Signing key**) and keep the file somewhere safe. If you uninstall NestPatcher, its key is gone, and a game signed with it can then only be replaced by removing it (and its saves) first. **Import key** brings it back.
- The key file is the same kind `make_apk.js` uses on a PC (`~/.nestpatcher/android.keystore`, password `nestpatcher`). Copy it either way to build on both and update the same game.

## 4. Game folder tab: patch an unpacked game

1. Tap **Pick** and choose the folder with `index.html`, or your `TITS-Modding` folder (the app finds `extracted/apk/assets/www` in it).
2. **Check only** builds your mods without changing anything. Read the **Log** tab: **STOP**, **MISS** or **INVALID** lines name the mod to fix or turn off.
3. **Patch** writes the mods into the game folder. The first patch saves clean copies of the files it changes in the mods folder's `backup` folder; every later patch starts from those, so turning a mod off really removes it.
4. **Restore** puts the clean copies back and removes the mods.

To play a patched game folder you still pack and sign it into an APK yourself (steps 9 to 16 of [BUILDING_TITS_ANDROID_MODDED_v2.0.md](BUILDING_TITS_ANDROID_MODDED_v2.0.md)). The **Game APK** tab does all of that for you, so most people won't need this tab.

## 5. Game Mac App and Game AppImage tabs: TiTS for Mac and Linux

These make the desktop game for players on a Mac or a Linux PC. Like the modded APK, it has the mod list at start and your mods from the **Mods** tab inside, and the game files themselves are untouched.

1. Pick your mods folder on the **Mods** tab first, and save which mods are on.
2. On **Game Mac App** or **Game AppImage**, tap **Pick** and choose the unzipped Windows TiTS folder (for example `TiTS-0.9.169-win`, the one with `TiTS.exe` and `resources` in it). The folder just above it works too. A Windows build you already made with the mod list also works. Both tabs use the same pick.
3. Optional: under **Save builds in**, tap **Pick** to choose the folder finished builds go to. Without one, they go in your mods folder, in a folder called `NestPatched`; **Default** goes back to that.
4. Choose the type:
   - **Mac type:** **Intel** (runs on every Mac, also Apple Silicon ones) or **Apple Silicon**.
   - **PC type:** **x86_64** (most PCs) or **ARM64**.
5. Tap **Build the Mac app** or **Build the AppImage**. The **Log** tab shows the progress; **Stop** cancels.
6. When it's done, the build is in that folder (the tab shows where, and its name). **Save a copy** saves it somewhere else too, for example **Downloads**. Share that file with players.

**Mac players press Open Anyway the first time.** The app is signed for you, but not by Apple, so macOS blocks it once: they open **System Settings > Privacy & Security** and press **Open Anyway** (on older macOS: right-click the app, **Open**, then **Open** again). `HOW-TO-OPEN.txt` in the zip has the steps; pass them on.

Good to know:

- Both are built around Electron (the program that runs the game on a computer, about 100 MB). The app downloads it from GitHub the first time, checks it against Electron's own checksums, and keeps it for later builds. The AppImage also downloads the small AppImage runtime once.
- A build needs free space: about twice the size of the result while it builds. A new build of the same name replaces the old one in the same folder.
- Only the game itself (`resources/app`) is taken from the folder. Electron comes fresh from its download, so a folder unzipped on an SD card that lost `snapshot_blob.bin` and friends still makes a working Mac app and AppImage.
- These are the same builds as the PC panel's **Make Mac app** and **Make AppImage**, so you don't need Termux or a computer for them.

## 6. Log tab

Every check, patch and build writes here. **Copy log** copies it, for a bug report.

## Updating the app

Install the new APK over the old one. Your folder choices and signing key stay.

## After a TiTS update

- **Game APK:** pick the new TiTS APK, build and install. Your mods and saves stay.
- **Game folder:** unpack the new game into the folder, then patch. The app notices the old backups belong to the old TiTS, moves them to `backup-old-<date>` (keeping clean copies of files the update didn't change) and makes fresh ones. Delete that folder once the game works.
- A `MISS` line after an update means that mod doesn't fit the new TiTS yet. Turn it off, or get a newer version of it.

## What changed in app 1.8

- The app reads your folders again when you come back to it and before each build, so files you copied in with a file manager (like the `CORE` folder) show up without picking the folder again.
- The **Mods** tab says when the mods folder has no `CORE` folder, and the **Game APK** log says how many Core files came from it.

## What changed in app 1.7

- When a mod's change isn't found because the game file already has the mod in it and there's no clean copy in the backup folder, the log names those game files and says to start again from a clean game.

## What changed in app 1.6

- The Core mods load from the `CORE` folder inside your mods folder. The **Mods** tab names any copy of a Core mod left in the main folder (it's skipped), so you can delete it.
- **Game APK** bundles the Core files with the other mods, and the desktop tabs put them in `nestmods/CORE`.

## What changed in app 1.5

- Noah's five mod libraries and Mod Settings Search are **Core**: on the **Mods** tab they show ticked, greyed out and tagged **Core**, and they're always patched in first, even when `enabled.txt` leaves them out.
- **Show unticked** on the **Mods** tab shows only the mods that are off.
- APKs and desktop builds made with app 1.5 get the same Core lock and Show unticked button on their mod list, plus a search box.

## What changed in app 1.4

- New **Game Windows** tab: builds a Windows TiTS zip with the mod list and your mods (in `nestmods`) from the untouched Windows TiTS folder, ready to send to players. No Termux script needed.
- All desktop tabs refuse a TiTS that was already patched with mods, because its mods couldn't be picked in the build.
- The mod list in the Mac apps and AppImages it makes says when the game picked already had mods built into its files (so the list can't pick any), and says "No mods found" when there are none. Pick an untouched Windows TiTS folder for those builds.

## What changed in app 1.3

- The Mac apps and AppImages that **Game Mac App** and **Game AppImage** make have **Import mods** on their mod list: players there can add `.mod` / `.js` files, an `enabled.txt` or a mod pack `.zip` without a new build. Builds made with app 1.2 or older don't have it; build them again.

## What changed in app 1.2

- **Save builds in** on the Game Mac App and Game AppImage tabs: pick where finished builds go (the mods folder's `NestPatched` stays the default), and **Save a copy** saves a finished build anywhere else.

## What changed in app 1.1

- New **Game Mac App** and **Game AppImage** tabs: a Mac app and a Linux AppImage with the mod list and your mods inside, made on the phone from the unzipped Windows TiTS folder or a Windows build you already made (no Termux). Builds are saved in your mods folder, in `NestPatched`. The app now has internet access, used only to download Electron and the AppImage runtime for these builds.

## What changed from app 0.10

- The app no longer carries Python or the patcher scripts. It runs the shared JavaScript engine (the same one as the PC patchers and the in-game loader), so it is much smaller (about 1.5 MB).
- New: it builds, signs and installs a modded TiTS APK by itself (the **Game APK** tab), so you don't need Termux at all.
- Folders are chosen in Android's picker; the app no longer asks for access to all files.
- Running your own patcher script (`.py`) is gone. Mods are `.mod` and `.js` files.
- Text size and theme follow your phone's settings.

## How it works

- The app is a web page inside the app (a WebView). The page runs the patch engine, `loader/engine.js`, and works out what goes into the modded APK with `loader/android/apk-plan.js`, the same files the PC tools use.
- The app's Kotlin side only does what a page can't: read and write the folders you picked, copy the APK's entries unchanged into the new APK, sign it (with Android's own `apksig` library) and install it.
- The desktop builds are Kotlin too (`android/app/src/main/java/.../desktop`), a port of the PC export (`src/export.js`, `loader/install.js`) including the Mac signing and the AppImage packing. It is plain JVM code, so `node tests/test_android_desktop.js patchers/NestPatcher_Linux_v2.8.js` runs it on a PC (through `android/desktop-test`) and checks it makes the same Mac app and AppImage as the PC export.

## Signing (for whoever looks after the repo)

Without secrets, GitHub signs the APK with a throwaway debug key. That works, but each build has a different key, so Android may make you uninstall the old app before installing a new one. Your settings and the app's signing key are lost when you do (export the key first). To keep one key:

1. Make a **new** keystore just for this app. Don't reuse the TiTS signing key.
   `keytool -genkeypair -v -keystore nestpatcher.jks -alias nestpatcher -keyalg RSA -keysize 2048 -validity 10000`
2. Turn it into text: `base64 -w0 nestpatcher.jks > nestpatcher.jks.txt`
3. On GitHub, open **Settings → Secrets and variables → Actions** and add:
   - `NEST_KEYSTORE_BASE64`: the contents of `nestpatcher.jks.txt`
   - `NEST_KEYSTORE_PASSWORD`
   - `NEST_KEY_ALIAS`: `nestpatcher`
   - `NEST_KEY_PASSWORD`
4. Delete `nestpatcher.jks.txt`, and keep `nestpatcher.jks` somewhere safe. Never commit it.
