# NestPatcher Android app v1.0 — step by step

The NestPatcher app puts your TiTS mods on your phone, without Termux and without a PC. It is **not KittyPatcher**. It is based on KittyPatcher by LibraKitty.

It does two things:

- **Game APK:** it turns the official TiTS APK into a modded TiTS app and installs it. The modded game shows a mod list when it starts, where you tick mods on and off; the game files themselves are never changed. This is the easy way.
- **Game folder:** it patches an unpacked copy of the game (the APK's `assets/www` folder), the way the PC patchers do. Use this if you already work with an unpacked game, for example from Termux.

Both use the same patch engine as the PC patchers, so a mod that works on a PC works here.

## What you need

- An Android phone or tablet with Android 7 or newer.
- Your mods: a folder with your `.mod` and `.js` files and `enabled.txt` (on a PC this is the `nestmods` folder).
- For **Game APK**: the TiTS APK from the TiTS download (`TiTS-backer-<version>-android.apk`), the original, not a modded one.
- For **Game folder**: the unpacked game, with `index.html` in it. A `TITS-Modding` folder from the Termux guides works as it is:

```
TITS-Modding/
├── extracted/apk/assets/www/   ← the unpacked game (index.html is in here)
└── mods/
    ├── enabled.txt             ← your load order
    └── *.mod / *.js            ← your mods
```

## 1. Install the app

1. Get `NestPatcher_Android_App_v1.0.apk` from the repo's **Releases**, or from the newest green **Test and build** run in **Actions** (download **nestpatcher-android-apk** and unzip it).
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

To play a patched game folder you still pack and sign it into an APK yourself (steps 9 to 16 of [BUILDING_TITS_ANDROID_MODDED_v1.6.md](BUILDING_TITS_ANDROID_MODDED_v1.6.md)). The **Game APK** tab does all of that for you, so most people won't need this tab.

## 5. Log tab

Every check, patch and build writes here. **Copy log** copies it, for a bug report.

## Updating the app

Install the new APK over the old one. Your folder choices and signing key stay.

## After a TiTS update

- **Game APK:** pick the new TiTS APK, build and install. Your mods and saves stay.
- **Game folder:** unpack the new game into the folder, then patch. The app notices the old backups belong to the old TiTS, moves them to `backup-old-<date>` (keeping clean copies of files the update didn't change) and makes fresh ones. Delete that folder once the game works.
- A `MISS` line after an update means that mod doesn't fit the new TiTS yet. Turn it off, or get a newer version of it.

## What changed from app 0.10

- The app no longer carries Python or the patcher scripts. It runs the shared JavaScript engine (the same one as the PC patchers and the in-game loader), so it is much smaller (about 1.5 MB).
- New: it builds, signs and installs a modded TiTS APK by itself (the **Game APK** tab), so you don't need Termux at all.
- Folders are chosen in Android's picker; the app no longer asks for access to all files.
- Running your own patcher script (`.py`) is gone. Mods are `.mod` and `.js` files.
- Text size and theme follow your phone's settings.

## How it works

- The app is a web page inside the app (a WebView). The page runs the patch engine, `loader/engine.js`, and works out what goes into the modded APK with `loader/android/apk-plan.js`, the same files the PC tools use.
- The app's Kotlin side only does what a page can't: read and write the folders you picked, copy the APK's entries unchanged into the new APK, sign it (with Android's own `apksig` library) and install it.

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
