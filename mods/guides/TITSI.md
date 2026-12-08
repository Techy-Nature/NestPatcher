# TITSI (TITS Improvements)

TITSI is the name of Trials in Tainted Space with the TN mod pack. Three files do the renaming:

- `TN_TITSI_v3.2.mod` (desktop and Android): the title screen, the window title and the credits.
- `TN_AppName_v3.2.cjs` (Android only): the app's name and icon.
- `TN_ExeIcon_v3.1.py` (Windows only): the icon of the game's `.exe`.

The icon is Nest's: the game's own picture with a green and blue cursive **I** drawn on it. It
lives in the `TITSI-icon` folder, ready-made in every size the tools need.

Saves aren't touched. The game keeps storing them under its own name, so your saves, autosaves
and save imports work exactly as before.

## What changes

- **Title screen:** **TITSI** and *TITS Improvements* show under the game's logo. The logo,
  Fenoxo's credit line, the game version and the age warning stay as they are.
- **Window title (desktop):** TITSI (TITS Improvements).
- **Credits:** a **TITSI (TITS Improvements)** section after the game's own Core Developers,
  Guest Writers, Guest Artists, Guest Coders and Notable Mentions, with three cards:
  - **Nest (Techy-Nest)**: made TITSI, the TN mod pack and NestPatcher, with a link to
    NestPatcher on GitHub.
  - **NoahGoody**: worked on the patcher and tested TITSI on desktop.
  - **Claude (Anthropic)**: helped write, fix and test the mods and NestPatcher.

  The picture frames on these cards stay square, like the game's own cards. Every original credit and both backer lists stay exactly as they were.
- **Android app name and icon:** the name and picture in the app drawer, on the home screen, in
  recent apps and in the installer become **TITSI** and the TITSI icon.
- **Windows icon:** the game's `.exe` shows the TITSI icon in File Explorer, on its window and in
  the taskbar.

## Desktop and Android: the mod

`TN_TITSI_v3.2.mod` is in `enabled.txt`, so it's on with the rest of the pack. Copy the pack
into your mods folder, then **Test my mods** and **Patch the game** as usual. To turn it off,
put `#` in front of its line in `enabled.txt` and patch again.

## Android: the app name and icon

The app's name and icon aren't in the game's JavaScript, so NestPatcher can't change them. They
live in the APK's `AndroidManifest.xml` and `resources.arsc`. `TN_AppName_v3.2.cjs` changes both.
It's a tool, not a mod: it ends in `.cjs`, which the patcher skips, so it doesn't matter that it
sits in `mods`. It runs on Node.js, which you already have for NestPatcher (`pkg install nodejs`),
and needs the `TITSI-icon` folder next to it in `mods`.

In Termux, from your `TITS-Modding` folder, after patching:

1. Rename the app and give it the icon:

   ```bash
   node mods/TN_AppName_v3.2.cjs
   ```

   It reads your untouched APK in `original/`, so running it again is safe. It ends with
   `App name: <old name> -> TITSI`, `App icon: the TITSI picture` and the list it wrote to
   `extracted/apk/TITSI-files.txt`.
2. Pack the APK as in step 9 of `BUILDING_TITS_ANDROID_MODDED_v2.0.md`. The new line there adds
   every file on that list:

   ```bash
   zip -q -0 ../../output/TiTS-Nest-unsigned.apk -@ < TITSI-files.txt
   ```

   Keep the `-0`. Android won't install an APK whose `resources.arsc` is compressed.
3. Align, sign and install as usual (steps 10 to 16).

The icon pictures go into the APK as new files under `res/titsi/`; the game's own icon files stay
in it, unused. On Android 8 and up, where the game has an adaptive icon, its shape and
background stay and the TITSI picture becomes its front layer, so the phone can still round it
off. The package id stays the same, so the TITSI build installs as an update over your earlier
modded build (signed with the same key) and keeps its saves. Your launcher may keep showing the
old icon for a little while; restarting the phone clears that.

Other choices:

- Another name: `node mods/TN_AppName_v3.2.cjs "TITSI (TITS Improvements)"`. Long names get
  cut short under the icon, which is why the default is just TITSI.
- Only the name: add `--keep-icon`. Only the icon: add `--keep-name`.
- See what it would do: add `--dry-run`.
- Back to the original name and icon: `node mods/TN_AppName_v3.2.cjs --undo`, then pack again.
- After you unpack a new TiTS APK, run it again: unpacking puts the original files back.

## Windows: the .exe icon

The icon of the game's `.exe` lives inside the `.exe`, so NestPatcher can't change it either.
`TN_ExeIcon_v3.1.py` does. Close the game first, then from your NestPatcher folder:

```bat
py mods\TN_ExeIcon_v3.1.py "C:\path\to\Trials in Tainted Space"
```

Give it the game folder (the one with the game's `.exe` in it) or the `.exe` itself. It keeps
the untouched `.exe` next to it as `<name>.exe.titsi-original` and always builds from that copy,
so running it again is safe. Nothing else in the `.exe` changes.

- Back to the game's own icon: add `--undo`.
- See what it would do: add `--dry-run`.
- A shortcut still shows the old picture: Windows keeps old icons in a cache. Signing out and
  back in clears it, or delete the shortcut and make a new one.
- After a game update replaces the `.exe`, delete the old `.titsi-original` file and run the
  tool again.

## Mac app and AppImage exports

The export buttons and commands take an icon too. Give them `--icon` with
`mods/TITSI-icon/titsi-icon-512.png` (or pick that picture in the app) to get a TITSI Mac app or
AppImage.

## If something goes wrong

- `STOP: put exactly one untouched TiTS APK in .../original`: keep one APK in `original/`, or
  name it with `--apk path/to/TiTS.apk`.
- `STOP: ... doesn't exist`: unpack the APK first (step 3 of the build guide).
- Any other `STOP`: nothing was written. Send the message to Nest.
- Android says the app isn't installed, or the package is invalid: check the `zip` line has
  `-0`, then run `zipalign` and sign again.
- `STOP: the TITSI icon folder is missing`: copy the `TITSI-icon` folder into `mods` too.
- Windows: `STOP: ... Close the game and try again`: the game (or something else) has the `.exe`
  open. Close it and run the tool again.
- Windows: `STOP: more than one .exe`: give the tool the game's `.exe` itself.
