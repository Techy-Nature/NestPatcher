# NestPatcher 2.1 on macOS: step by step

> **NestPatcher is not KittyPatcher.** Don't use both on one game. Based on KittyPatcher by LibraKitty (the original Windows patcher).

> **Not yet tried on a real Mac.** `NestPatcher.app` is built and its signature is checked on Linux, the same way NestPatcher's TiTS.app exports are. If something below doesn't match what you see, please make a bug report.

NestPatcher does the same job on a Mac as on Windows and Linux: same `.mod` format, same `enabled.txt`, same clean backups, same checks. On top of that it handles the Mac-only parts:

- It finds `TiTS.app` for you (in `/Applications`, `~/Applications`, `~/Downloads`, `~/Desktop`, or next to NestPatcher) and remembers it.
- If the game is packed as `app.asar`, it can unpack it so it can be patched.
- After patching it clears the quarantine flag and re-signs TiTS.app, so macOS still opens it.
- Your mods live **outside** the game, so a game update can't wipe them.
- It can also take the **Windows** game folder and make a TiTS.app from it.

**Nothing to install**: no Python, no Homebrew, no Node.js. `NestPatcher.app` runs on Intel and Apple Silicon Macs.

---

## 1. Set up the folder

1. Download `NestPatcher_v2.1_macOS.zip` from the Releases page and double-click it to unzip. You get **NestPatcher.app**.
2. Make a modding folder, for example `TITS-Modding` in your home folder, and move **NestPatcher.app** into it.
3. Next to it, make a folder called **`nestmods`** and copy your mods into it (your `.mod` and `.js` files and `enabled.txt`). **Don't** copy an old `backup/` folder from Android or another computer: the Mac game needs its own.

```text
~/TITS-Modding/
├── NestPatcher.app
├── NestPatcher_TiTS_Mac.settings.json   ← made automatically, remembers your folders
└── nestmods/
    ├── enabled.txt
    ├── *.mod, *.js
    ├── backup/                          ← clean originals, made on the first patch
    └── logs/                            ← ModPatchLog.txt, bug reports
```

The game stays wherever it is, for example `/Applications/TiTS.app`.

## 2. Open NestPatcher the first time

Double-click **NestPatcher.app**. Because it was downloaded and isn't signed with a paid Apple Developer ID, macOS stops it the first time:

- **macOS 15 (Sequoia) or newer:** click **Done**, open **System Settings > Privacy & Security**, scroll down, click **Open Anyway** next to "NestPatcher", and confirm.
- **Older macOS:** right-click **NestPatcher.app**, choose **Open**, then **Open** again.

After that a double-click is enough. The control panel opens in your browser.

<details><summary>Rather use Terminal?</summary>

```bash
xattr -dr com.apple.quarantine ~/TITS-Modding/NestPatcher.app
open ~/TITS-Modding/NestPatcher.app
```
</details>

## 3. Patch

1. **Quit TiTS first** (Cmd+Q). NestPatcher refuses to write while the game is running.
2. **1. Setup** tab: click your TiTS.app in the list (or **Browse…**), then **Save folders**. If the checklist says the game is packed as `app.asar`, press **Unpack app.asar** once.
3. **2. Patch** tab: **Test my mods**. The log should end with `DRY RUN: ... no changes made.`
4. **Patch the game**. The end of the log looks like:

   ```text
   Cleared quarantine flag on TiTS.app
   Ad-hoc re-signed TiTS.app
   DONE: 919 replacements; 57 runtime scripts; validation passed
   ```

5. Open TiTS normally.

Everything else the panel does (mods on/off, search, bug reports, text size) is in [Guide_GUI_v2.0.md](Guide_GUI_v2.0.md).

## Using Terminal instead

The program inside the app takes the same options as on Windows and Linux:

```bash
NP=~/TITS-Modding/NestPatcher.app/Contents/MacOS/NestPatcher
$NP --show --app /Applications/TiTS.app    # point it at the game (remembered), check the folders
$NP --dry-run                              # test my mods
$NP --patch                                # patch the game
$NP --restore                              # turn all mods off
$NP --help                                 # every option
```

(Type `$NP --app ` and drag TiTS.app from Finder into the Terminal window to paste its path.)

| Option | What it does |
|---|---|
| `--dry-run` | Check and preview, write nothing |
| `--patch` | Patch the game (rebuilt from the clean backups) |
| `--restore` | Put the clean game files back |
| `--find TERM [TERM...]` | Read-only search of the game code; report in `nestmods/logs/SourceSearch.txt` |
| `--app PATH` (or `--game`) | Use this TiTS.app, or the Windows game folder (patched, then made into TiTS.app). Remembered |
| `--mods PATH` | Use this mods folder instead of `nestmods/` next to NestPatcher (remembered) |
| `--unpack-asar` | Turn `app.asar` into a patchable `app/` folder |
| `--no-resign` | Don't clear quarantine or re-sign after patching |
| `--no-export` | Windows game: patch it but don't make the Mac app |
| `--export-mac` | Also pack TiTS.app as a zip to copy to another Mac |
| `--arch x64` / `--arch arm64` | Intel or Apple Silicon app (default: this Mac) |
| `--out FOLDER` | Where the app goes (default: `NestExports` inside the mods folder) |
| `--show` / `--forget` | Print the folders in use / clear the remembered ones |

All the safety rules match the other systems: a missing file in `enabled.txt`, a missed replacement, or invalid JavaScript **stops with nothing changed**. Turning a mod off and patching again removes its old edits.

---

## Only have the Windows game (TiTS.exe)? Make a TiTS.app from it

NestPatcher also takes the **Windows** game folder (the one with `TiTS.exe` and a `resources` folder). It patches that folder, then turns it into a real Mac **TiTS.app**.

1. Copy the whole Windows game folder to your Mac, for example to `~/TITS-Modding/TiTS-win`. (The folder that holds `TiTS.exe`, not just the .exe.)
2. On the Setup tab, pick that folder as the game (or `$NP --app ~/TITS-Modding/TiTS-win --dry-run`).
3. **Patch the game** (or `$NP --patch`). The first time, it downloads the matching Electron for Mac (about 100 MB, checked against Electron's own checksums). It ends with `Your Mac app is ready: .../NestExports/TiTS_v..._NestPatched_macOS-arm64/TiTS.app`.
4. Open Finder > your mods folder > `NestExports`, drag **TiTS.app** to **Applications**, and double-click it. It's already signed for your Mac.

Every time you change your mods, patch again: it re-patches the Windows folder and makes a fresh TiTS.app. Your saves stay, because the app keeps the same name. More about how this works: [Guide_Export_Mac_AppImage_v2.0.md](Guide_Export_Mac_AppImage_v2.0.md).

---

## Troubleshooting

**"PERMISSION DENIED" / "Operation not permitted"**
macOS protects apps in `/Applications`. Do one of these, then patch again:
1. *System Settings > Privacy & Security > App Management*: turn on **NestPatcher** (or **Terminal**, if you use it from Terminal).
2. Or move TiTS.app somewhere else (for example `~/Games/TiTS.app`) and pick it there.
3. If the app is owned by another account: `sudo chown -R $(whoami) /Applications/TiTS.app`

**"TiTS is damaged and can't be opened" or "can't be opened because Apple cannot check it"**
Run these, then open the game again:

```bash
xattr -dr com.apple.quarantine /Applications/TiTS.app
codesign --force --deep --sign - /Applications/TiTS.app
```

If it still won't open, right-click TiTS.app > **Open** > **Open**, or go to *System Settings > Privacy & Security* and click **Open Anyway**.

**The game opens but no mods show up**
- On the Setup tab (or `--show`): if both `app/` and `app.asar` exist, NestPatcher stops and says so, because Electron would load the packed copy. Press **Unpack app.asar**.
- Open the game's DevTools (Cmd+Option+I, if the game allows it) and check the **Console** for `[NestPatcher runtime]` errors.

**After a game update**
The update replaces the app, so the old backups no longer match.
1. If the new version ships `app.asar`, unpack it again.
2. **Test my mods**, then **Patch the game**. NestPatcher sees that `nestmods/backup` is from the old version, moves it to `nestmods/backup-old-<date>`, and makes fresh backups (delete that folder once the game works).
3. Any `MISS` lines are mods that don't fit the new version yet.

**Updating NestPatcher itself**
Replace the old NestPatcher.app with the new one, next to `nestmods`. Your mods and saved folders stay; the settings of the 1.x Python patcher (`NestPatcher_TiTS_Mac.settings.json`) are read as they are. You can delete the old `NestPatcher_TiTS_Mac_v*.py`.

**Undo everything**
**Turn all mods off** (or `--restore`) puts the clean files back. Or re-download TiTS.

## Notes

- Files starting with `._` (macOS metadata from USB drives and zips) are ignored.
- The ad-hoc signature is local to your Mac. That's normal for a modded app.
- Very new Electron builds can have an "ASAR integrity" setting that refuses an unpacked `app/` folder. If the game quits instantly after unpacking, restore the original (`app.asar.nest-original` back to `app.asar`, delete `app/`) and send a bug report.
