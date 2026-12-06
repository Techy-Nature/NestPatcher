# Modv3.2: install and play with the mod loader

Modv3.2 is for **TiTS 0.9.169**, and it's the first pack you can play with **Noah's mod loader**
(by Noah, jfmherokiller, NestPatcher PR 135). When the game starts it shows a list of mods. You
tick the ones you want, and they're applied in memory. The game's own files stay untouched, so
there's nothing to patch and nothing to undo.

The old way (NestPatcher: **Test my mods**, then **Patch the game**) still works too. Use one way
per game copy.

What's new in the pack is in the Modv3.2 part of [`changelog.md`](../../changelog.md), and in the
game's **Changelog**.

## Before you start

1. **Save your games to files.** In the game: **Data**, then save to a file. The Android steps
   delete the old app's saves, so do this first.
2. **Get a clean TiTS 0.9.169** from the official download page. Not a copy someone already
   patched or shared.
3. **Get this repo:** on GitHub, **Code > Download ZIP** and unzip it, or `git clone` it. The mods
   are in `mods/TITS-Mods/` (every `.mod` and `.js` file plus `enabled.txt`). The loader is in
   `loader/`.

## Android

You need the untouched TiTS 0.9.169 Android APK and Termux (from F-Droid).

1. In Termux, let it see your phone's storage (tap **Allow**):

   ```
   termux-setup-storage
   ```

2. Install the tools (skip any you already have):

   ```
   pkg install python openjdk-17 apksigner git
   ```

3. Get the repo, or update it if you have it:

   ```
   git clone https://github.com/Techy-Nature/NestPatcher ~/NestPatcher
   ```

   (Already have it: `cd ~/NestPatcher && git pull`.)

4. Put the APK in your **Download** folder, then build the modded APK. Use your APK's real name:

   ```
   cd ~/NestPatcher
   python3 loader/android/make_apk.py ~/storage/downloads/TiTS-backer-0.9.169-android.apk --mods mods/TITS-Mods
   ```

   It writes `TiTS-backer-0.9.169-android-mods.apk` next to the original. If it stops with
   `STOP:`, read that line. "already has the loader" or "already patched" means you gave it a
   modded APK: use the untouched one.

5. **Keep the signing key.** The first build makes `~/.nestpatcher/android.keystore`. Later builds
   must use the same key to install over this one, and uninstalling Termux deletes it. Keep a
   copy:

   ```
   cp ~/.nestpatcher/android.keystore ~/storage/downloads/
   ```

6. **First time only:** uninstall the official TiTS app. This deletes its saves (step 1 of
   "Before you start" kept them).
7. Open **Download** in your file app and install the `-mods.apk`.
8. Start it. The mod list shows over the loading screen (see [Playing](#playing)).
9. Load your saves from the files.

Don't unzip the APK and zip it again by hand. That's what dropped files and made builds close
straight after the TiTS logo. `make_apk.py` copies every original file exactly as it was.

**Leave these unticked on Android:** `TN_LauncherFixes_v3.0.mod` and `TN_DevTools_v3.2.mod`. They
are desktop only, and the build stops with a `MISS` if they're on. The shipped `enabled.txt`
already leaves them off.

**New or updated mods later:** you don't need a new APK. On the mod list, tap **Import mods** and
pick the `.mod` / `.js` files, an `enabled.txt`, or a mod pack `.zip` (for example from
Download). Imported files replace the ones with the same name. **Remove imported mods** takes
them out again.

## Windows and Linux

If Nest gave you a ready-made zip that ends in `-ModLoader.zip`, unzip the **whole** zip into a
new, empty folder, start the game, and skip to [Playing](#playing). Otherwise set it up yourself:

You need [Node.js](https://nodejs.org) (the LTS version) once, for step 3.

1. **Unzip TiTS 0.9.169 into a new, empty folder** on the computer's own drive. Unzip the whole
   zip. The game needs `snapshot_blob.bin`, `v8_context_snapshot.bin` and `resources.pak` next to
   its program, or it closes at once ("Error loading V8 startup snapshot file").
2. **Make a folder called `nestmods`** inside the game folder (next to the TiTS program), and copy
   everything from `mods/TITS-Mods/` into it.
3. **Install the loader.** Open a terminal in the NestPatcher folder (Windows: click the folder's
   address bar, type `cmd`, press Enter) and run, with your game folder's real path:

   Windows:
   ```
   node loader\install.js "C:\Games\TiTS-0.9.169"
   ```

   Linux:
   ```
   node loader/install.js ~/Games/TiTS-0.9.169
   ```

   It should end with `Start the game as usual; the mod list shows in the game window.` It only
   changes one line in `resources/app/package.json` and adds `resources/app/tn-loader/`. If your
   mods are somewhere else, add `--mods "<that folder>"` at the end.
4. Start the game as usual.

A game folder you already patched with NestPatcher works too, as long as its
`nestmods/backup` folder is still there: the loader starts from those clean copies.

**Mac:** not tried with the loader yet. Keep using `NestPatcher_TiTS_Mac_v1.9.py` for now.

**To remove the loader:** `node loader/install.js "<game folder>" --uninstall`.

## Playing

1. The list is ticked as in `enabled.txt` the first time. After that it remembers your last
   choice (desktop: **Reset to enabled.txt** goes back).
2. Tick or untick mods. The filter box finds a mod by name. **All** and **None** tick everything
   shown, or nothing.
3. **Play with selected mods.** A new selection is built once: about 20 seconds on a PC, longer
   on a phone. After that it starts at once.
4. **Play without mods** starts the plain game.
5. **Start with these mods directly next time** skips the list.
   - Desktop: **Ctrl+Shift+M** in the game brings the list back. It asks first, because unsaved
     progress is lost.
   - Android: there's a 3-second countdown. Tap **Change mods** during it.
6. The game's **Changelog** should say `Installed: Modv3.2`. Mod settings are in Options >
   **TN Mod Settings** (desktop) or **Android Mods** (Android).

Mods are always applied in `enabled.txt` order, whatever you tick.

## Updating from Modv3.1

- **To the loader:** follow Android or Windows and Linux above, with a fresh copy of the pack.
- **Staying with NestPatcher:** in `nestmods`, delete every `.mod` and `.js` file and
  `enabled.txt` (keep `logs` and `backup`, since the game is still 0.9.169). Copy everything from
  `mods/TITS-Mods/` in, then **Test my mods** and **Patch the game**. Desktop: remove the `#` in
  front of `TN_LauncherFixes_v3.0.mod` in `enabled.txt` if you want the launcher fixes.

## If something goes wrong

- **"These mods could not be applied", with a `MISS` or `STOP` line:** it names the mod. Tap
  **Back to the mod list**, untick that mod and play again. Tell Nest the line.
- **"STOP: two versions of the same mod are turned on":** delete or untick the older file it names.
- **Desktop game closes at once:** unzip the whole TiTS zip again into a new, empty folder on the
  computer (step 1), not on a phone, SD card or shared drive.
- **Android game closes after the TiTS logo:** build again with `make_apk.py` from the untouched
  APK.
- **Android says "App not installed":** the official app, or a build signed with another key, is
  still installed. Save to a file, uninstall it, then install again.
- **`No resources/app/package.json under ...`:** pick the folder that has the TiTS program in it.
- **After a TiTS update (desktop):** an update replaces `package.json`, so the list stops showing.
  The mods are made for 0.9.169, so wait for the next pack before updating.
