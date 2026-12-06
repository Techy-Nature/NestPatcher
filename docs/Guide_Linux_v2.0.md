# NestPatcher 2.0 on Linux (Debian, Ubuntu, Mint, Fedora, Nobara, Steam Deck): step by step

> **NestPatcher is not KittyPatcher.** Don't use both on one game. NestPatcher reads only a `nestmods` folder; if it finds an old `kitty-mods` folder it renames it for you (backups included) and cleans KittyPatcher's leftovers out of the game. Based on KittyPatcher by LibraKitty.

## What you need

- Trials in Tainted Space for Linux (a folder with the game program and a `resources` folder, **or** a single `.AppImage` file). The Windows copy of TiTS (the `-win` folder) works too.
- `NestPatcher_v2.0-x86_64.AppImage` from the Releases page. **Nothing else to install**: no Python, no Node.js.
- Your mods folder (for example `TITS-Mods` from the TN pack)

## Step 1: put the game somewhere you own

`~/Games/TiTS` is a good place. If the game is somewhere like `/opt` that needs root, copy it into your home folder.

## Step 2: set up the NestPatcher folder

```bash
mkdir -p ~/Games/NestPatcher
```

Put in it the AppImage, and your mods folder **renamed to `nestmods`** (it holds `enabled.txt` and the `.mod` / `.js` files):

```
~/Games/NestPatcher/
    NestPatcher_v2.0-x86_64.AppImage
    nestmods/
        enabled.txt
        TN_Changelog_v3.2.js
        ...
```

Make it runnable: right-click > **Properties** > **Permissions** > **Allow executing file as program**, or:

```bash
chmod +x ~/Games/NestPatcher/NestPatcher_v2.0-x86_64.AppImage
```

## Step 3: open it

1. Close TiTS.
2. Double-click the AppImage (or run it from a terminal to see its messages). The control panel opens in your browser.
3. **1. Setup** tab: click your game folder in the list (it looks in `~/Games`, `~/Downloads`, `~/Desktop` and `/opt`), or **Browse…**, then **Save folders**.
4. **2. Patch** tab: **Test my mods**. The log should end with **`DRY RUN: ... no changes made.`**
5. If it's clean, **Patch the game**. The log ends with **`DONE: ... validation passed`**. Start TiTS as usual.

If you see **STOP**, **MISS** or **INVALID**, nothing was changed. Everything else the panel does is in [Guide_GUI_v2.0.md](Guide_GUI_v2.0.md).

**If your TiTS is a single `.AppImage` file**, it can't be patched as it is. Press **My game is an .AppImage…** on the Setup tab (or run `--extract-appimage ~/Games/TiTS.AppImage`). It unpacks it once into `~/Games/TiTS-nest/`; from then on, start the game with `~/Games/TiTS-nest/AppRun` (you can make a desktop shortcut to it).

## Using the command line instead

Started with options, the same AppImage works without the panel:

```bash
cd ~/Games/NestPatcher
./NestPatcher_v2.0-x86_64.AppImage --dry-run      # test my mods
./NestPatcher_v2.0-x86_64.AppImage --patch        # patch the game
./NestPatcher_v2.0-x86_64.AppImage --restore      # turn all mods off
./NestPatcher_v2.0-x86_64.AppImage --menu         # a numbered menu instead
./NestPatcher_v2.0-x86_64.AppImage --help         # every option
```

If it can't find the game, tell it once (you can drag the folder into the terminal to paste its path):

```bash
./NestPatcher_v2.0-x86_64.AppImage --game ~/Games/TiTS --dry-run
```

It remembers the path, in the panel too. `--mods PATH` works the same way. `--forget` clears both. `--show` prints what it's using, plus your distro and TiTS version.

## Turning mods on and off

Use the **Mods on/off** tab and **Save**, then patch again. (Or edit `nestmods/enabled.txt`: a `#` at the start of a line turns that mod off.) Turn **every** mod off with **Turn all mods off** (`--restore`).

## Problems

| You see | Do this |
|---|---|
| The AppImage doesn't start, `FUSE` / `fusermount` errors | Install FUSE: `sudo apt install fuse3` (or `sudo dnf install fuse3`). Or unpack it once and run what's inside: `./NestPatcher_v2.0-x86_64.AppImage --appimage-extract`, then `squashfs-root/AppRun` (keep `nestmods` next to `squashfs-root`). |
| `PERMISSION DENIED` | Copy the game into your home folder, or `sudo chown -R "$USER" /path/to/game`. |
| `TiTS is running` | Close the game (also a copy running through Wine). The `Found:` line under it names the program. |
| `packed as app.asar` | **Unpack app.asar** on the Setup tab (`--unpack-asar`) once, then patch. |
| `Missing enabled files` | A name in `enabled.txt` has no file. Fix it or turn the mod off. |
| `MISS SomeMod.mod` | That mod doesn't fit this TiTS version, or needs another mod that is off. |
| `this game copy was already patched` | The game folder already has mods in it and no clean backup (often a pre-patched copy someone shared). Unpack a fresh TiTS into a new folder and patch that. |
| Something else | **Report a bug** (or `--bug-report`) makes a zip in `nestmods/logs/`. Send it to the mod author. |

**Use the Linux AppImage, not the Windows `.exe` through Wine/Proton.** It patches the Windows copy of TiTS just fine.

**Nobara / Fedora note:** Flatpak and Steam copies of games live in sandboxed folders. If TiTS came as a Flatpak, copy its game files out to `~/Games/TiTS` and patch that copy.

## Turning the patched game into one AppImage (or a Mac app)

After patching, **Make AppImage** or **Make Mac app** on the Patch tab (or `--export-appimage` / `--export-mac`) packs the game into a single `.AppImage` to copy to another PC, or a Mac app. `sudo apt install squashfs-tools` (or `dnf`) makes the AppImage faster but isn't needed. The file lands in `NestExports/` inside your mods folder. Full steps: [Guide_Export_Mac_AppImage_v2.0.md](Guide_Export_Mac_AppImage_v2.0.md).

## After a TiTS update

1. Install the new TiTS.
2. **Test my mods**, then **Patch the game**. NestPatcher sees that `nestmods/backup` is from the old version, moves it to `nestmods/backup-old-<date>` and makes fresh backups (delete the old folder once the game works).

## Coming from NestPatcher 1.x (the `.py` + `.sh`) or the GUI AppImage

1. Put `NestPatcher_v2.0-x86_64.AppImage` next to your existing `nestmods` folder and `chmod +x` it.
2. Delete the old `NestPatcher_TiTS_Linux_v*.py`, `nestpatcher_linux_v*.sh` and `NestPatcher_GUI_v*.AppImage`.
3. Your mods, backups and saved folders carry over. Python and Node.js are no longer needed.
