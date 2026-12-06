# Making a Mac app or a Linux AppImage from the patched game (NestPatcher 2.2): step by step

> For **NestPatcher 2.2** (Windows, Linux and macOS). Older versions (1.6 or newer, GUI 0.7 or newer) work the same way. Based on KittyPatcher by LibraKitty.

Normally NestPatcher changes the game where it sits. **Export** goes one step further: it takes the patched game and packs it into something you can copy to another computer and just open:

| You get | File | Opens on |
|---|---|---|
| **Mac app** | `TiTS_v0.9.167_NestPatched_macOS-x64.zip` (with `TiTS.app` inside) | macOS 10.15 or newer |
| **Linux AppImage** | `TiTS_v0.9.167_NestPatched-x86_64.AppImage` (one file) | Most Linux systems (Debian, Ubuntu, Mint, Fedora, Nobara, Steam Deck) |

The TiTS version in the name comes from the game itself, so you can always tell which game a file has in it.

## How it works (short version)

TiTS is a web game inside a program called **Electron**. The part NestPatcher patches (`resources/app`) is the same on every system. Only Electron is different on Windows, Mac and Linux. So an export:

1. takes your patched `resources/app` folder,
2. puts it inside an Electron for the system you picked,
3. renames everything to TiTS and packs it.

If your game already is that system's version (a `TiTS.app`, or a Linux game folder or unpacked AppImage), its own Electron is kept. Otherwise NestPatcher reads which Electron your game uses (from `TiTS.exe`) and downloads that same one from Electron's official GitHub page. The download is about 100 MB, is checked against Electron's own checksum list, and is saved in `nestmods/downloads`, so the next export doesn't download it again.

Your mods are inside the export, exactly as they were when you made it. **Patch first, then export.** If you change your mods later, patch and export again.

---

## Which one can I make where?

| Made on | Mac app | AppImage |
|---|---|---|
| Windows | ✅ | ✅ |
| Linux | ✅ | ✅ (faster with `squashfs-tools`) |
| Mac | ✅ (unpacked and signed for you) | ✅ |
| Android tablet or phone (Termux, the panel from `termux/start-panel.sh`) | ✅ (signed) | ✅ |

The AppImage is packed with `mksquashfs` when it's installed. Everywhere else (Windows, Mac, Termux) NestPatcher uses its own built-in packer, which makes the same kind of file, just more slowly (a few minutes on a phone).

---

## Using the GUI (easiest)

1. Open NestPatcher (double-click it) and check the **Setup** tab: game found, mods found.
2. Go to **2. Patch** and press **Patch the game**. Wait for `DONE`.
3. In the card **Make an app to play on another computer**, choose **Computer it is for**:
   - **Intel or AMD (x64)**: works on every Mac (Apple Silicon runs it through Rosetta) and on normal Linux PCs.
   - **Apple Silicon M1–M4 / ARM Linux (arm64)**: faster on newer Macs, but won't open on an Intel Mac or a normal Linux PC.
   - **Both (one file for each)**: makes an x64 file and an arm64 file. One AppImage can only hold one kind of program, so this is how you cover every Linux computer.
4. Press **Make Mac app** or **Make AppImage**.
5. When the log says `DONE`, press **Open NestExports folder**. Your file is there.

## With the mod list inside the game (mod loader)

The mod list (`--install-loader`, or **Install mod list** in the panel) leaves the game files untouched and keeps your mods in a `nestmods` folder next to the game. An export carries them along by itself:

1. Start from an **untouched** game (no patching needed).
2. Panel: **2. Patch** tab, card **Mod list inside the game**, press **Install mod list**. It uses the mods folder from the **Setup** tab.
3. Press **Make Mac app** or **Make AppImage**.

The log says `The game has the in-game mod list (mod loader), so your mods go inside the app with it`, with how many mod files. Inside the app they sit in `resources/nestmods` (in `TiTS.app`: `Contents/Resources/nestmods`), and the loader is pointed there, so players get the mod list with your mods and need nothing else. Only `enabled.txt` and the `.mod` / `.js` files go in: never `logs`, `NestExports`, `downloads`, or the `backup` folder of another game copy. (The clean backups go in only if this game's own files are patched too.) The Mac app is signed with the mods inside.

Changed your mods? Make the export again. On a player's computer the AppImage and the Mac app can't be changed, so a player who wants other mods ticks or unticks them in the list.

## On an Android tablet or phone (Termux)

> **Without Termux:** the NestPatcher Android app 1.1 or newer makes the same Mac app and AppImage on its **Game Mac App** and **Game AppImage** tabs, from the unzipped Windows TiTS folder (or a Windows build you already made), with the mod list and your mods inside, and saves it in your mods folder's `NestPatched` folder or a folder you pick. See [Guide_Android_App_v1.0.md](Guide_Android_App_v1.0.md), section 5. The Termux panel below still works too.

No computer needed: the same panel runs in Termux and opens in your tablet's browser. The Mac app is signed there too (built-in ad-hoc signing), and the AppImage is packed with the built-in packer.

First time: `pkg install nodejs unzip git`, and have the NestPatcher repo in Termux (`git clone`, or `git pull` in your copy).

1. Put the **untouched** desktop TiTS zip (the Windows one is fine) in your Download folder.
2. In Termux, start the panel and unzip the game in one go (use your zip's real name and your repo's folder):

   ```
   bash ~/NestPatcher/termux/start-panel.sh ~/storage/downloads/TiTS-0.9.169-win.zip
   ```

   It unzips the game into Termux's own home folder (never shared storage or an SD card: those drop `snapshot_blob.bin` and `v8_context_snapshot.bin`) and prints the game folder. Next time, start it without the zip: `bash ~/NestPatcher/termux/start-panel.sh`.
3. The panel opens in your browser. If it doesn't, copy the `http://127.0.0.1:...` line from Termux into the browser.
4. **1. Setup:** tap the game folder chip (or paste the folder Termux printed), put your mods folder in **Mods folder** (for example `/storage/emulated/0/TITSModding/mods`), **Save folders**.
5. If the Check card says the game is packed as app.asar, press **Unpack app.asar**.
6. **2. Patch:** press **Install mod list** (or patch the game, if you'd rather). Then **Make Mac app** and/or **Make AppImage** with **Intel or AMD (x64)**. The first time it downloads Electron for each (about 80 MB each) and the AppImage runtime.
7. When the log says `DONE`, the files are in `NestExports` inside your mods folder. Share them from there.
8. Keep Termux open while it works. To stop the panel, press **Close** in it, or Ctrl+C in Termux.

Settings and the panel's own default `nestmods` folder are kept in `~/NestPatcher-panel`. An AppImage copied off the tablet needs `chmod +x` (or Properties > allow running) on the Linux PC, as any download does.

## On a Mac with only the Windows game

NestPatcher for Mac takes the Windows game folder (the one with `TiTS.exe`) directly: it patches it and makes TiTS.app in one go. Steps are in [Guide_Mac_v2.0.md](Guide_Mac_v2.0.md), section "Only have the Windows game".

## Using the command line

Open a terminal in your NestPatcher folder (where `nestmods` is).

**Linux:**
```bash
# 1. Patch
./NestPatcher_v2.2-x86_64.AppImage --patch
# 2a. Make the AppImage
./NestPatcher_v2.2-x86_64.AppImage --export-appimage
# 2b. Make the Mac app
./NestPatcher_v2.2-x86_64.AppImage --export-mac
```

**Windows (PowerShell):**
```
.\NestPatcher_v2.2.exe --patch
.\NestPatcher_v2.2.exe --export-mac
```

Or use the menu (`--menu`): option **7** makes the Mac app, option **8** the AppImage.

Without `--arch` the AppImage is always **x86_64** (Intel or AMD), the kind nearly every Linux PC and the Steam Deck run, even when you make it on an ARM phone, tablet or Mac. The one exception is a game that is already an ARM Linux build: then its own Electron is kept.

The file goes into `NestExports` inside your mods folder (for example `nestmods/NestExports`). Extra options:

| Option | What it does |
|---|---|
| `--arch arm64` | Build for Apple Silicon Macs or ARM Linux instead of x64. |
| `--arch both` | Make two files, one x64 and one arm64. |
| `--out FOLDER` | Save somewhere else. |
| `--electron 28.3.3` | Use this Electron version instead of the game's own. |
| `--electron-zip FILE` | Use an Electron zip you downloaded yourself (no internet needed). |
| `--appimage-runtime FILE` | Use an AppImage runtime file you downloaded yourself. |
| `--icon FILE` | Use your own icon (`.png` square, `.icns` or `.svg`). Normally the icon is taken from `TiTS.exe`. |
| `--simple-shell` | Start the game with NestPatcher's small starter instead of the game's own. Try this if the export opens to a blank window. |

---

## Linux: optional, faster AppImage packing

NestPatcher can pack the AppImage by itself, but `mksquashfs` is faster. To use it, install it once:

**Debian / Ubuntu / Mint / Pop!_OS**
```bash
sudo apt install squashfs-tools
```

**Fedora / Nobara**
```bash
sudo dnf install squashfs-tools
```

## Opening the AppImage

1. Copy `TiTS_v..._NestPatched-x86_64.AppImage` wherever you like, e.g. `~/Games`.
2. Make it runnable: right-click > **Properties** > **Permissions** > tick **Allow executing file as program**. Or in a terminal:
   ```bash
   chmod +x ~/Games/TiTS_v*_NestPatched-x86_64.AppImage
   ```
3. Double-click it.

If nothing happens, run it from a terminal to see why:

| You see | Do this |
|---|---|
| `FUSE` / `fusermount` errors | `sudo apt install fuse3` (or `sudo dnf install fuse3`), or run it with `--appimage-extract-and-run`. |
| `The SUID sandbox helper binary was found, but is not configured correctly` | Start it with `NEST_NO_SANDBOX=1 ./TiTS_...AppImage`. (The AppImage already does this by itself on Ubuntu 24.04 and other systems that need it.) |
| Blank white window | Export again with `--simple-shell`. |

## Opening the Mac app

**If you made it on a Mac:** it's already unpacked and signed in `NestExports/TiTS_v..._NestPatched_macOS-.../TiTS.app`. Drag it to **Applications** and double-click it.

**If you made it on Windows, Linux or an Android tablet:** NestPatcher has already signed the app (built-in ad-hoc signing, the same kind `codesign --sign -` makes). No Terminal needed:

1. Copy the zip to the Mac (USB stick, AirDrop, cloud drive...).
2. Double-click the zip on the Mac to unzip it. **Unzip on the Mac, not on Windows**: Windows loses the links inside the app and it won't open.
3. In the unzipped folder, double-click **Open TiTS.command**. It clears the "downloaded from the internet" flag on TiTS.app and opens the game.
4. Next time, just double-click **TiTS.app**. You can move it to **Applications**. The opener also finds it there.

**The first time only**, macOS blocks it, and the player has to press **Open Anyway**. Tell your Mac players this when you send them the zip (it's also in `HOW-TO-OPEN.txt` inside it). It happens to every file that was downloaded and isn't signed with a paid Apple Developer ID:

- **macOS 15 (Sequoia) or newer:** click **Done**, open **System Settings > Privacy & Security**, scroll down, click **Open Anyway** next to "Open TiTS.command", and confirm.
- **Older macOS:** right-click the file, choose **Open**, then **Open** again.

Copying the zip with a USB stick skips that message, because the file isn't marked as downloaded.

<details><summary>Rather use Terminal?</summary>

`cd` into the unzipped folder, then:

```bash
xattr -cr TiTS.app
open TiTS.app
```
</details>

The same steps are in the zip as `HOW-TO-OPEN.txt`.

---

## Saves

Each copy of the game keeps its saves inside itself, so the Mac app and the AppImage start with no saves. To move a save across, use the game's own **Save to File** on the old computer and **Load from File** on the new one. Exporting again with the same name keeps the saves of the copy you already use.

## About signing

- **Mac app:** signed ad-hoc, the same kind of signature `codesign --sign -` makes, on every system, Termux included. Macs with Apple Silicon need at least that to start an app, and it's enough to open it after **Open Anyway** (or the opener). Getting rid of that first-time question entirely needs a paid Apple Developer ID and Apple's notarization, which only Apple's own tools on a Mac can do; NestPatcher doesn't.
- **AppImage:** Linux doesn't ask for signed AppImages, so there is nothing to sign. Players only make it runnable (`chmod +x`).

## Licenses

Electron is MIT licensed. The Mac zip carries Electron's license files in `licenses/`; the AppImage has them next to the program inside it.
