# Modv3.1: TiTS 0.9.169

The pack now works on **TiTS 0.9.169**, and still works on 0.9.168. The game update renamed its
hidden internal names, so 23 patches in nine mods couldn't find their spot (MISS). They now find
those names by themselves.

## What changed

| File | Why |
|---|---|
| `Drakongarune_Lessau_v2.4.mod`, `DrakoHornitol_v2.4.mod`, `DragoHornitol_v2.5.mod` | Lessau's shop on Uveto was renamed. |
| `ShellyCabinReturns_v2.9.mod` | The egg reward scene was renamed. |
| `Stella_v2.7.mod` | Her beach and menu were renamed. |
| `StephIrson_v2.7.mod` | The Merchant Deck scene was renamed. |
| `Zheniya_v2.7.mod` | Her call-girl hall scenes were renamed. |
| `TN_TattooParlor_v2.6.mod` | The Tavros tattoo parlor was renamed. |
| `TN_HoloChastity_v2.6.mod` | The game's penis router was renamed. |
| `TN_TeaseRestore_v3.1.mod`, `TN_TeaseRestore_v3.1.js` | New: Tease Restore gives your teases back their old Flash-game strength. |
| `TN_ImplantSlots_v3.1.mod`, `TN_ImplantSlots_v3.1.js` | New: Implant Slots lets Sabrae on Dhaal install three combat and three utility implants at once. See `IMPLANT-SLOTS.md`. |
| `TN_SnakeCollars_v3.1.mod`, `TN_SnakeCollars_v3.1.js` | New: Snake Collars lets you collar the Blue Viper with Urbolg's slave collar, buy her as crew, and breed her or your slavebreaker for eggs that go to the Tavros nursery. |
| `TN_AnyxineLeads_v3.1.mod`, `TN_AnyxineLeads_v3.1.js` | New: Steele Leads (Anyxine) adds a dominant-Steele version of each of Anyxine's scenes as an extra button beside the original. |
| `TN_OlympiaLoyalty_v3.1.mod`, `TN_OlympiaLoyalty_v3.1.js` | New: Olympia's Loyalty lets you help Olympia rewrite Teyaal's reward lock so she's loyal to you and follows you to any ship. |
| `TN_AnnoBianca_v3.1.mod`, `TN_AnnoBianca_v3.1.js` | New: Anno & Bianca adds two threesomes with Anno and Bianca and a foursome with Kase (Kase's **Threesome?** becomes **Group sex?**). |
| `TN_BiancaExtras_v3.1.js` | Replaces `TN_BiancaExtras_v3.0.js` (delete the old one): apartment dinners, and Anno & Bianca's threesomes when Anno stays the night. `TN_BiancaExtras_v3.0.mod` is unchanged. |
| `TN_NudePlayerImage_v3.1.js` | New: Nude Player Image shows your custom nude image of Steele during sex scenes (set it in your Gallery under Gallery (Nude) > Custom), and your normal image everywhere else. |
| `TN_HeatRutCycle_v3.1.js` | New: HeatRutCycle, a J'ejune pill that gives Steele or a crew member the behemoths' natural heat and rut cycle. See `HEAT-RUT-CYCLE.md`. |
| `TN_CleanWipes_v3.1.js` | New: CleanWipes, a J'ejune pack of five wipes that takes cum, girlcum, milk, sweat and slime off Steele. See `CLEAN-WIPES.md`. |
| `TN_ClothingSlot_v3.1.mod`, `TN_ClothingSlot_v3.1.js` | New: Clothing Slot adds a Clothing box under Tent so clothes can be worn under armor, or a coat over it. See `CLOTHING-SLOT.md`. Take off what's in the slot before removing it. |
| `TN_AzraNoCock_v3.1.mod`, `TN_AzraNoCock_v3.1.js`, `TN_AzraNoCockBusts.js` | New: Azra No Cock lets Azra give up her cock and balls once Steele is her stud, and grow them back later. The busts file holds Nest's edited nude art of her without a cock (plain and pregnant). See `AZRA-NO-COCK.md`. Regrow it before removing the mod. |
| `TN_TITSI_v3.1.mod` | New: TITSI (TITS Improvements). The title screen shows TITSI under the logo, the desktop window title is TITSI (TITS Improvements), and Credits gets a TITSI section with Nest and Claude after the game's own credits. Saves aren't touched. See `TITSI.md`. |
| `TN_AppName_v3.1.py` | New, Android only: a small tool (not a mod, the patcher skips it) that gives the app the TITSI name and Nest's TITSI icon before you pack the APK. See `TITSI.md`. |
| `TN_ExeIcon_v3.1.py` | New, Windows only: a small tool (not a mod) that gives the game's `.exe` the TITSI icon, keeping an untouched copy for `--undo`. See `TITSI.md`. |
| `TITSI-icon` folder | New: Nest's TITSI icon in the sizes the two tools use (`titsi.ico` for Windows, `android-*.png` for Android, `titsi-icon-512.png` for anything else). Copy the whole folder with the pack. |
| `TN_GameFixes_v3.0.mod`, `TN_LauncherFixes_v3.0.mod` | Renamed from `_v1.0` / `_v1.1` so every file name shows its pack version. Nothing inside changed; delete the old copies. |
| `TN_Changelog_v3.1.js` | Shows Modv3.1. Replaces `TN_Changelog_v3.0.js` (delete the old one). |

Every other file is the same as Modv3.0. `TN_GameFixes_v3.0.mod` stays: all six bugs it fixes are
still in 0.9.169.

## Updating

1. Back up your `nestmods` folder.
2. Install the 0.9.169 game (desktop: unzip it over a fresh folder, as with any update).
3. Delete every `.mod` and `.js` file and `enabled.txt` in `nestmods`. Keep `logs`. Delete
   `backup` too, because it holds the 0.9.168 files. (NestPatcher CLI 1.12, GUI 0.14, Mac 1.9,
   Android patcher 1.6 and Android app 0.10 or newer set an old `backup` aside by themselves.)
4. Copy everything from `TITS-Mods/` into `nestmods`.
5. **Windows, Linux and Mac only:** remove the `#` at the start of the
   `TN_LauncherFixes_v3.0.mod` line in `enabled.txt` if you want the launcher fixes.
6. Run NestPatcher: **Test my mods**, then **Patch the game**. The test should end with
   `881 replacements` and no `MISS` lines (891 on desktop with the launcher fixes on).
7. Restart TiTS. The in-game **Changelog** should say `Installed: Modv3.1`.

On Android you can update the pack before you have the 0.9.169 APK: these files work on
0.9.168 too.

## What the game update changed (for modders)

- The penis router now sorts a hardlight strap-on (`-1`) apart from other strap-ons (`-2`), and
  has a new `hermRouterSyntax` option. Holo-Lock Chastity's hook still runs before it.
- Aliss's shop on Tavros builds its stock in a list and adds new maebari items. Holo-Lock
  Chastity still adds its belt and cage to that list.
- New: a lockpicking minigame, Dulcie, and a new image manifest. The desktop launcher's
  `main.js` is the same as 0.9.168's.

## How it was tested

- NestPatcher (Linux 1.13) dry run: 656 replacements, no MISS, on both 0.9.169 and 0.9.168.
  With Tease Restore added: 659 replacements, no MISS, on 0.9.169. With Implant Slots added: 801
  replacements, no MISS, on 0.9.169 (desktop and Android patcher 1.6). With Bianca's apartment
  dinners added: 802 replacements, no MISS, on 0.9.169 (desktop and Android patcher 1.6).
  With Snake Collars added: 812 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs).
  With the Overqueen's talks added: 831 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs).
  With Steele Leads (Anyxine) added: 843 replacements, no MISS, on 0.9.169 (a real Linux 1.13 patch and an Android 1.6 dry run).
  With Olympia's Loyalty added: 851 replacements, no MISS, on 0.9.169 and 0.9.168 (a real Linux 1.13 patch on both, and an Android 1.6 dry run on 0.9.169).
  With Nude Player Image added: 851 replacements, no MISS, on 0.9.169 (a real Android 1.6 patch of the uploaded Android files; the new file has no patches, only a runtime script). Its scene logic was checked in a mock game, not in the running game.
  With the Overqueen's Sleep With and breeding added: 857 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs).
  With HeatRutCycle added: 857 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs; the new file has no patches, only a runtime script). Its logic was checked in a mock game, not in the running game.
  With TITSI added: 860 replacements, no MISS, on 0.9.169 (a real Linux 1.13 patch and an Android 1.6 dry run). `TN_AppName_v3.1.py` was checked on a real APK (the NestPatcher Android app's) for both kinds of app name, read back with androguard; not on the TiTS APK, and not installed on a phone.
  With CleanWipes added: 860 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs; the new file has no patches, only a runtime script). Its logic was checked in a mock game, not in the running game.
  With Clothing Slot added: 881 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs; 895 with Second Accessory also on, in either order). Its logic was checked in a mock game, not in the running game.
  With Azra No Cock added: 888 replacements, no MISS, on 0.9.169 (Linux 1.13 and Android 1.6 dry runs; `TN_AzraNoCockBusts.js` has no patches, only the two pictures). Its menus, scenes, busts and remove/regrow were checked in a mock game, not in the running game.
- A real desktop patch of 0.9.169 with the launcher fixes on: 666 replacements, every patched
  file passed the syntax check, and each renamed spot was checked by hand in the patched files.
- Android patcher 1.6 dry run on the 0.9.169 game files: 656 replacements, no MISS.
- `tests/smoke_test.py`: all passed.
- **Not tested inside the running game.** Check Lessau's shop, Shelly's egg gift, Stella,
  Steph Irson, Zheniya, the tattoo parlor and the Holo-Lock Chastity once.
