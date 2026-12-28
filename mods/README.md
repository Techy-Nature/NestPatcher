# TN mod pack (Modv3.2)

Neston's mods for **Trials in Tainted Space 0.9.169**. Play them with **Noah's mod loader** (pick mods from a list when the game starts; the game's files stay untouched), or patch them in with NestPatcher 1.4 (PC), the Android patcher 1.3, GUI 0.5 or the Android app 0.3, or newer. Older patchers can't read the `@@name@@` wildcards in `TN_TattooParlor_v3.2.mod` and `TN_HoloChastity_v3.3.mod`.

| Folder | What's in it |
|---|---|
| [`TITS-Mods/`](TITS-Mods/) | Every mod in the pack, plus `enabled.txt` (the load list). Copy everything in this folder into your `nestmods` folder. |
| [`guides/`](guides/) | Install guides and notes. Start with [`INSTALL-Modv3.2.md`](guides/INSTALL-Modv3.2.md) to play, or [`MAKING-MODS.md`](guides/MAKING-MODS.md) to write a mod and make a new build. |
| [`tools/`](tools/) | `taur_gate_scan.js`, which writes `TN_taur-naga_gates.mod` for the Taur/Naga Scene Bypass mod, `sex_scene_scan_v2.9.js`, which writes `TN_SexGalleryScenes_v2.9.js` (the Sex Scene Gallery's scene list), and `build_save_editor_page.js`, which builds start-5's save editor into `TN_SaveEditorPage_v3.5.js` (the Save Editor's offline copy). The scans are only needed after a game update; the editor page after start-5 updates the editor. |

The notes for every version are in [`changelog.md`](../changelog.md) at the top of the repo. That's also the file the in-game Changelog downloads.

## Quick install

**With the mod loader:** Android: the NestPatcher app's **Game APK** tab builds and installs a modded TiTS (or `node loader/android/make_apk.js` in Termux). Windows and Linux: copy everything from `TITS-Mods/` into a `nestmods` folder in the game folder, then run NestPatcher 2.3 with `--install-loader --game "<game folder>" --mods "<game folder>/nestmods"`. The full steps are in [`guides/INSTALL-Modv3.2.md`](guides/INSTALL-Modv3.2.md).

**With NestPatcher:**

1. Back up your `nestmods` folder.
2. Delete every `.mod` and `.js` file and `enabled.txt` in it. Keep the `logs` folder. Keep `backup` too, unless the game was updated (for example 0.9.168 to 0.9.169): then delete it. (NestPatcher CLI 1.12, GUI 0.14, Mac 1.9, Android patcher 1.6 and Android app 0.10 notice an old-version `backup` and set it aside by themselves.)
3. Copy everything from `TITS-Mods/` into `nestmods`.
4. Patch with NestPatcher: run Test my mods, then Patch the game.

Windows, Linux and Mac: remove the `#` in front of `TN_LauncherFixes_v3.0.mod` in `enabled.txt` if you want the launcher fixes. More in [`guides/INSTALL-Modv3.2.md`](guides/INSTALL-Modv3.2.md).

## Which menu do I get?

- **Android:** Options > **Android Mods** (`AndroidModMenu_v2.9.js`), with on/off switches and every mod's settings.
- **Windows, Linux, Mac:** Options > **TN Mod Settings** (`TN_Desktop_Menu_v2.9.js`), with the same settings and no switches. To turn a mod off on desktop, untick it in the mod loader's list, or (with NestPatcher) put `#` in front of it in `enabled.txt` and patch again.

Both files can stay in `enabled.txt`. Each one only starts on its own system.

## File names

A file's name ends in the pack version from the last time it changed. For example, `Stella_v2.5.js` last changed in Modv2.5. Files with no version haven't changed since the pack started using version numbers.
