# NestPatcher 2.1 control panel: step by step

> **NestPatcher is not KittyPatcher.** Don't use both on one game. NestPatcher reads only a `nestmods` folder; if it finds an old `kitty-mods` folder it renames it for you (backups included) and cleans KittyPatcher's leftovers out of the game. Based on KittyPatcher by LibraKitty.

NestPatcher 2.1 is one program per system. **Open it with a double-click and you get the control panel**: a dark page in your web browser with buttons for everything. Start it with options in a terminal and it works as a command-line tool instead (see the guide for your system).

Nothing goes online: the panel only answers this computer, and it uses a secret key made fresh every time it starts. Nothing to install either: Node.js is built into the program.

| You are on | Download (from the Releases page) | Setting it up |
|---|---|---|
| Windows 10/11 | `NestPatcher_v2.1.exe` | [Guide_Windows_v2.0.md](Guide_Windows_v2.0.md) |
| Linux, Steam Deck | `NestPatcher_v2.1-x86_64.AppImage` | [Guide_Linux_v2.0.md](Guide_Linux_v2.0.md) |
| macOS | `NestPatcher_v2.1_macOS.zip` (holds `NestPatcher.app`) | [Guide_Mac_v2.0.md](Guide_Mac_v2.0.md) |
| Android | the NestPatcher app | [Guide_Android_App_v1.0.md](Guide_Android_App_v1.0.md) |
| Android tablet or phone, to make a Mac app or AppImage | this panel in Termux: `bash termux/start-panel.sh` from the repo | [Guide_Export_Mac_AppImage_v2.0.md](Guide_Export_Mac_AppImage_v2.0.md) |

## The folder layout

Put the program in a folder of its own, with your mods next to it in a folder called **`nestmods`** (it holds `enabled.txt` and the `.mod` / `.js` files):

```
NestPatcher/
    NestPatcher_v2.1.exe      (or the .AppImage, or NestPatcher.app)
    nestmods/
        enabled.txt
        TN_Changelog_v3.2.js
        ...
```

NestPatcher keeps its settings file and, after the first patch, clean copies of the game files (`nestmods/backup`) here too.

## The tabs

| Tab | What it does |
|---|---|
| **1. Setup** | Pick the game folder (it lists the ones it found; click one, or **Browse…**) and the mods folder, then **Save folders**. A checklist shows: game found, TiTS version, mods found. |
| **2. Patch** | **Test my mods** (changes nothing), **Patch the game**, **Turn all mods off**. The log shows live, green for OK and red for problems. |
| **Mods on/off** | Tick boxes for every mod. **Save** rewrites `enabled.txt` in the same order and keeps the old one as `enabled.txt.bak`. |
| **Search game code** | Read-only search of the game's JavaScript, for people writing mods. |
| **Report a bug** | Type what went wrong. It makes a zip with the log, `enabled.txt`, the mod list and system info. Your user name and home folder are blanked out, and no save files are included. **Copy report text** puts the summary on your clipboard. |

The usual round: **Setup** once, then **Test my mods**, then **Patch the game**, then start TiTS as usual.

If you see **STOP**, **MISS** or **INVALID**, nothing in the game was changed. The line above it names the mod; turn it off on **Mods on/off**, or make a bug report.

## Seeing it comfortably

At the top of the panel:
- **A− / A+** make all the text smaller or bigger (80% to 250%). **Reset** goes back to 100%. Keyboard: **Alt + =** and **Alt + -**.
- **Theme:** Auto (follows your system), Dark or Light.
- Both are remembered for next time.
- Long lists and the log have big, visible scrollbars. You can drag the log box's bottom corner to make it taller.
- **Back to the top:** once you scroll down, a round **▲ Top** button shows in the bottom corner. Keyboard: **Up arrow** (or **Home**), unless you're typing in a box.

## Making a Mac app or an AppImage

On the **2. Patch** tab, after patching, the card **Make an app to play on another computer** packs the patched game as a **Mac app** (zip with `TiTS.app`) or a single **AppImage** file. Pick **Intel or AMD (x64)**, **Apple Silicon / ARM (arm64)** or **Both** first. x64 is right for almost every Linux PC. Files go into `NestExports` inside your mods folder (**Open NestExports folder** button). Full steps: [Guide_Export_Mac_AppImage_v2.0.md](Guide_Export_Mac_AppImage_v2.0.md).

## Another way: the mod list inside the game (desktop)

Instead of patching the game files, NestPatcher can install a small **mod list into the game itself**: TiTS then shows your mods when it starts, you tick what you want, and the mods are applied in memory. The game files stay unpatched. This is for the Windows and Linux game. In the panel: **2. Patch** tab, card **Mod list inside the game**, **Install mod list** (and **Remove mod list**). **Make Mac app** and **Make AppImage** then pack your mods inside with it. On the command line:

```
NestPatcher_v2.1.exe --install-loader          (Windows)
./NestPatcher_v2.1-x86_64.AppImage --install-loader      (Linux)
```

In the game: **Play with selected mods** builds your choice once (about 20 seconds) and starts quickly after that; **Play without mods** runs the clean game; **Ctrl+Shift+M** brings the list back. `--uninstall-loader` removes it again. The mods folder is stored relative to the game, so the game folder can move; add `--absolute` to store the full path instead.

## After a TiTS update

1. Install the new TiTS. If it's in a new folder, pick it on the **Setup** tab.
2. **Test my mods**, then **Patch the game**.
3. NestPatcher notices that `nestmods/backup` is from the old TiTS, moves it to `nestmods/backup-old-<date>`, and makes fresh backups. Delete that folder once the game works.
4. **Turn all mods off** won't put an old version's backups back. It says so instead.

## Updating NestPatcher

Put the new program where the old one was (next to `nestmods`) and delete the old one. Your mods, backups and saved folders stay. NestPatcher 2.1 also reads the settings of the 1.x patchers and the old GUI, so your saved folders carry over from those too.

You don't have to patch again after updating NestPatcher, but it's safe to.

## Good to know

- The panel closes itself about 2 minutes after you close the browser tab. The **Close** button stops it right away.
- If your browser doesn't open by itself, the program prints the address to copy into it.
- Your game is a single TiTS `.AppImage` (Linux)? Press **My game is an .AppImage…** on the Setup tab: it unpacks it once into a folder that can be patched.
- The game is packed as `app.asar`? The Setup tab offers **Unpack app.asar**. Press it once, then patch.
