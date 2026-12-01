# TITSI (TITS Improvements)

TITSI is the name of Trials in Tainted Space with the TN mod pack. Two files do the renaming:

- `TN_TITSI_v3.1.mod` (desktop and Android): the title screen, the window title and the credits.
- `TN_AppName_v3.1.py` (Android only): the app's name under its icon.

Saves aren't touched. The game keeps storing them under its own name, so your saves, autosaves
and save imports work exactly as before.

## What changes

- **Title screen:** **TITSI** and *TITS Improvements* show under the game's logo. The logo,
  Fenoxo's credit line, the game version and the age warning stay as they are.
- **Window title (desktop):** TITSI (TITS Improvements).
- **Credits:** a **TITSI (TITS Improvements)** section after the game's own Core Developers,
  Guest Writers, Guest Artists, Guest Coders and Notable Mentions, with two cards:
  - **Nest (Techy-Nest)**: made TITSI, the TN mod pack and NestPatcher, with a link to
    NestPatcher on GitHub.
  - **Claude (Anthropic)**: helped write, fix and test the mods and NestPatcher.

  Every original credit and both backer lists stay exactly as they were.
- **Android app name:** the name under the icon, in the app drawer, in recent apps and in the
  installer becomes **TITSI**.

## Desktop and Android: the mod

`TN_TITSI_v3.1.mod` is in `enabled.txt`, so it's on with the rest of the pack. Copy the pack
into your mods folder, then **Test my mods** and **Patch the game** as usual. To turn it off,
put `#` in front of its line in `enabled.txt` and patch again.

## Android: the app name

The app name isn't in the game's JavaScript, so NestPatcher can't change it. It lives in the
APK's `AndroidManifest.xml` and `resources.arsc`. `TN_AppName_v3.1.py` renames it. It's a tool,
not a mod: the patcher skips `.py` files, so it doesn't matter that it sits in `mods`.

In Termux, from your `TITS-Modding` folder, after patching:

1. Rename the app:

   ```bash
   python mods/TN_AppName_v3.1.py
   ```

   It reads your untouched APK in `original/`, so running it again is safe. It ends with
   `App name: <old name> -> TITSI`.
2. Pack the APK as in step 9 of `BUILDING_TITS_ANDROID_MODDED_v1.6.md`. The new line there adds
   both files:

   ```bash
   zip -q -0 ../../output/TiTS-Nest-unsigned.apk resources.arsc AndroidManifest.xml
   ```

   Keep the `-0`. Android won't install an APK whose `resources.arsc` is compressed.
3. Align, sign and install as usual (steps 10 to 16).

Only the name changes. The package id stays the same, so the TITSI build installs as an update
over your earlier modded build (signed with the same key) and keeps its saves.

Other choices:

- Another name: `python mods/TN_AppName_v3.1.py "TITSI (TITS Improvements)"`. Long names get
  cut short under the icon, which is why the default is just TITSI.
- See what it would do: add `--dry-run`.
- Back to the original name: `python mods/TN_AppName_v3.1.py --undo`, then pack again.
- After you unpack a new TiTS APK, run it again: unpacking puts the original files back.

## If something goes wrong

- `STOP: put exactly one untouched TiTS APK in .../original`: keep one APK in `original/`, or
  name it with `--apk path/to/TiTS.apk`.
- `STOP: ... doesn't exist`: unpack the APK first (step 3 of the build guide).
- Any other `STOP`: nothing was written. Send the message to Nest.
- Android says the app isn't installed, or the package is invalid: check the `zip` line has
  `-0`, then run `zipalign` and sign again.
