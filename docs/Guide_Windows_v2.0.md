# NestPatcher 2.0 on Windows 10 / 11: step by step

> **NestPatcher is not KittyPatcher.** Don't use both on one game. NestPatcher reads only a `nestmods` folder; if it finds an old `kitty-mods` folder it renames it for you (backups included) and cleans KittyPatcher's leftovers out of the game. Based on KittyPatcher by LibraKitty.

## What you need

- Trials in Tainted Space for Windows (the folder with `TiTS.exe` and a `resources` folder inside)
- `NestPatcher_v2.0.exe` from the Releases page. **Nothing else to install**: no Python, no Node.js.
- Your mods folder (for example `TITS-Mods` from the TN pack)

## Step 1: put the game somewhere Windows lets you change it

If TiTS is inside `C:\Program Files`, Windows will block the patcher. Move or copy the whole game folder to somewhere like `C:\Games\TiTS`. Your Desktop, Documents or Downloads also work.

## Step 2: set up the NestPatcher folder

1. Make a folder, for example `C:\Games\NestPatcher`.
2. Put `NestPatcher_v2.0.exe` in it.
3. Copy your mods folder in next to it and **rename it to `nestmods`**. Inside it you should see `enabled.txt` and lots of `.mod` and `.js` files.

```
C:\Games\NestPatcher\
    NestPatcher_v2.0.exe
    nestmods\
        enabled.txt
        TN_Changelog_v3.2.js
        ...
```

> Tip: you can also put the `.exe` (and `nestmods`) straight into the game folder, next to `TiTS.exe`. Then it finds the game by itself.

## Step 3: open it

1. **Close TiTS** if it is open.
2. Double-click **`NestPatcher_v2.0.exe`**.
3. If SmartScreen says "Windows protected your PC": click **More info**, then **Run anyway**. (The `.exe` isn't signed with a paid certificate.)
4. A black window opens, and the control panel opens in your browser. Keep the black window open while you use the panel.

## Step 4: test, then patch

1. **1. Setup** tab: click your game folder in the list (or **Browse…**), then **Save folders**.
2. **2. Patch** tab: **Test my mods**. The log should end with **`DRY RUN: ... no changes made.`**
3. If it's clean, **Patch the game**. The log ends with **`DONE: ... validation passed`**.
4. Start TiTS as usual.

If you see **STOP**, **MISS** or **INVALID**, nothing was changed. Read the line just above it, or make a bug report (**Report a bug** tab).

Everything else the panel does (mods on/off, search, bug reports, text size) is in [Guide_GUI_v2.0.md](Guide_GUI_v2.0.md).

## Turning mods on and off

Use the **Mods on/off** tab and **Save**, then **Patch the game** again. (Or edit `nestmods\enabled.txt` in Notepad: a `#` at the start of a line turns that mod off.)

To turn **every** mod off: **Turn all mods off**. It copies the clean game files back.

## Using the command line instead

Started with options, the same `.exe` works without the panel. Open PowerShell in the NestPatcher folder (in File Explorer: **File > Open Windows PowerShell**, or Shift + right-click > **Open PowerShell window here**):

```
.\NestPatcher_v2.0.exe --dry-run          # test my mods
.\NestPatcher_v2.0.exe --patch            # patch the game
.\NestPatcher_v2.0.exe --restore          # turn all mods off
.\NestPatcher_v2.0.exe --menu             # a numbered menu instead
.\NestPatcher_v2.0.exe --help             # every option
```

If it can't find the game, tell it once (paste your own path between the quotes):

```
.\NestPatcher_v2.0.exe --game "C:\Games\TiTS" --dry-run
```

It remembers that path, in the panel too. `--mods "D:\somewhere\TITS-Mods"` works the same way if your mods live somewhere else. `--forget` clears both, `--show` prints what it's using.

## Problems

| You see | Do this |
|---|---|
| `PERMISSION DENIED` | Step 1: move the game out of Program Files. |
| `TiTS is running` | Close the game, also check the taskbar tray. The `Found:` line names the program it saw. |
| `packed as app.asar` | **Unpack app.asar** on the Setup tab (or `--unpack-asar`) once, then patch. |
| `Missing enabled files` | A name in `enabled.txt` has no file. Fix the spelling or turn it off. |
| `MISS SomeMod.mod` | That mod doesn't fit this TiTS version, or needs another mod that is turned off. |
| `this game copy was already patched` | The game folder already has mods in it and no clean backup (often a pre-patched copy someone shared). Unzip a fresh TiTS into a new folder and patch that. |
| Hundreds of `MISS` lines | Usually an already-patched game or an old mod pack. Use a fresh game and the newest mod pack. |
| The browser doesn't open | The black window prints the address: copy it into your browser. |
| Windows Defender pops up | NestPatcher is allowed to edit the game. Click **Allow**. |

## Making a Mac app from your patched game

After patching, NestPatcher can pack the game as a macOS app for a friend's Mac (or your own): **Make Mac app** on the Patch tab, or `.\NestPatcher_v2.0.exe --export-mac`. The zip lands in `NestExports\` inside your mods folder. Unzip it **on the Mac**, not on Windows. Full steps: [Guide_Export_Mac_AppImage_v2.0.md](Guide_Export_Mac_AppImage_v2.0.md).

## After a TiTS update

1. Install the new TiTS (into the same folder, or a new one; pick a new one on the Setup tab).
2. **Test my mods**, then **Patch the game**. NestPatcher sees that `nestmods\backup` holds the old version's files, moves it to `nestmods\backup-old-<date>` and makes fresh backups. Delete the old folder once the game works.

## Coming from NestPatcher 1.x (the `.py` + `.bat`) or the GUI zip

1. Put `NestPatcher_v2.0.exe` next to your existing `nestmods` folder.
2. Delete the old `NestPatcher_TiTS_Windows_v*.py`, `NestPatcher_Windows_v*.bat`, or the old GUI folder (after moving `nestmods` out of it).
3. Your mods, backups and saved folders carry over. You can uninstall Python and Node.js if nothing else needs them.
