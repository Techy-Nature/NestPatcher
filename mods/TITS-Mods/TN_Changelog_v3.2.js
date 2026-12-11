/*
 * TN_Changelog_v3.2.js — in-game changelog for the TN mod pack (TiTS Android build)
 * ---------------------------------------------------------------------------
 * Adds a "Changelog" button to the Info section of the main menu sidebar (the same
 * section as Wiki), showing the installed mod version as Modv#.# and what changed.
 *
 * HOW TO UPDATE IT
 *  1. Bundled changelog (needs a rebuild): edit MOD_VERSION and CHANGELOG just below.
 *     Newest version goes first.
 *  2. Online changelog (no rebuild): set REMOTE_URL to a Markdown (.md) or JSON
 *     file you host, for example a raw GitHub link. The game downloads it at
 *     startup, keeps a copy for offline use, shows those notes, and tells players
 *     when the latest version is newer than their installed build. If the download
 *     fails, the last downloaded copy is used, then the bundled CHANGELOG.
 *
 *     Markdown layout (changelog_v2.5.md is a full example):
 *        Latest: 2.3                       <- optional; else the first version
 *        ## Modv2.3 - Title (2026-10-31)   <- one ## heading per version
 *        - **Mod name:** what changed      <- one bullet per change
 *          indented lines continue the bullet; "  - " makes a sub-point
 *        ### Mod name                      <- optional: tags the untagged bullets under it
 *     Plain paragraphs under a version heading show above its bullets.
 *     Keep a Changelog style headings ("## [2.3] - 2026-10-31") work too.
 *
 *     JSON still works: { "latest": "2.3", "versions": [ { "version": "2.3", ... } ] }
 *
 * Each entry: { version, date, title (optional), changes: [ { mod, text }, ... ] }
 * Text (bundled, JSON or Markdown) can use basic Markdown: **bold**, *italics*,
 * ~~strikethrough~~, `code` and [links](https://...). Line breaks are kept.
 * Raw HTML is shown as plain text, never run.
 *
 * INSTALL: this file must be listed in mods/enabled.txt (after WikiBrowser_v3.2.js is
 * fine; load order doesn't matter). If it isn't listed, the patcher skips it and
 * the Changelog button never appears in the Info section.
 */
(function () {
  "use strict";
  if (window.TnChangelog) return;

  // ===========================================================================
  //  EDIT HERE
  // ===========================================================================
  var MOD_VERSION = "3.2";   // the version of THIS build (shown as Modv3.2)

  // Optional: a hosted Markdown (or JSON) changelog, e.g.
  //   "https://raw.githubusercontent.com/<you>/<repo>/main/changelog.md"
  // A normal github.com/<you>/<repo>/blob/... link works too (it's turned into
  // the raw link). Leave empty to use only the bundled list below.
  var REMOTE_URL = "https://raw.githubusercontent.com/Techy-Nature/NestPatcher/main/changelog.md";

  var CHANGELOG = [
    {
      version: "3.2",
      date: "2026-12-04",
      title: "New crew, Multi-Dick scenes and Noah's tools",
      changes: [
        { mod: "Real Beaks", text: "New. A beak is now a real beak, not a muzzle shaped like one. The game gives every beak the muzzle flag too, so scenes called it a snout or muzzle, your lips stayed \"pouty lips\", and the appearance screen said it was \"more like a muzzle, retaining lips and teeth\". Now its upper and lower tips are hard, smooth keratin, its inner edges stay soft, and there are no teeth behind it, just your tongue: on the appearance screen, in the avian face transformation and in scene text about your lips and mouth. **NPC beaks too** (on to start) does the same for NPCs. Nothing in your save changes, so switching it off brings the game's beak back. Switches: Options > **Android Mods** / **TN Mod Settings** > **Real Beaks**. Guide: `REAL-BEAKS.md`. Files: `TN_RealBeaks_v3.2.mod` + `TN_RealBeaks_v3.2.js`." },
        { mod: "TITSI app name (Android)", text: "The tool that gives the Android app the TITSI name and icon now runs on Node.js, which you already have for NestPatcher, so Termux no longer needs Python: `node mods/TN_AppName_v3.2.cjs`. Same options and the same result as before. It ends in `.cjs` so NestPatcher never takes it for a mod. Delete `TN_AppName_v3.1.py`. Guide: `TITSI.md`." },
        { mod: "Phoenix/Thunderbird", text: "Its beak change uses Real Beaks' text. Now `TN_PhoenixThunderbird_v3.2.js`; delete `TN_PhoenixThunderbird_v2.5.js`." },
        { mod: "Treetop Tattoo", text: "Bird-like (avian) arms only have a feathery fringe down to the elbows, and the hands stay bare, so Catalina can now ink **Hand**, **Right/Left Lower Arm** and **Right/Left Wrist** on them. If the fringe reaches your wrists (fluffy), only **Hand** opens up. Upper arms, Middle Arm and the sleeves stay greyed out. Now `TN_TattooParlor_v3.2.mod`; delete `TN_TattooParlor_v2.6.mod`." },
        { mod: "Wishing Fountain", text: "Fixed **Make a Wish** showing an empty scene with only a Next button. Make a Wish and Aina's Cache now clear the name and picture an earlier scene left on screen and show a **WISHING FOUNTAIN** header. Now `TN_ResDeckFountain_v3.2.mod`; delete `TN_ResDeckFountain_v2.9.mod`." },
        { mod: "Saendra's Panties", text: "New. Once Saendra trusts Steele completely (100% affection), **Her Pussy** shows in her Sex menu. The first time, she tells you why she always steers you to her back door, then asks if you want it (**Make Love** or **Back Off**). With a cock you make love to her; without one you eat her out. The morning after, she gives you her panties, the same key item as the game's own scene, so no futa scene is needed. After that it's a scene you can repeat. Her affection can't pass 69% until her ship is sorted out, so **Unlocks at: Her max** in the settings unlocks it at whatever her cap is now. Settings: Options > **Android Mods** / **TN Mod Settings** > **Saendra's Panties**. Guide: `SAENDRA-PANTIES.md`. Files: `TN_SaendraPanties_v3.2.mod` + `TN_SaendraPanties_v3.2.js`." },
        { mod: "Goopleroozer", text: "New. If the Goopleroozer (the ball of goo Corellah Dova traps Feruze in) is still standing when Corellah falls, it rolls off into the Gyre on Dhaal with Feruze still inside, instead of falling apart. It's a street encounter in the Gyre: weak to teases, likes to roll over you, and while Feruze is inside, her fist sometimes swings out at you (she apologises). Beat it, then **Free Feruze** (she offers to join your crew for free with **Hire Her**, now or later at the Crash Landing), **Recruit It** (the goo joins your crew) or **Leave It**. On your ship the goo has **Talk**, **Play** (taur, naga and goo versions, and one where Feruze gets dragged in), **Free Feruze** while she's still inside, and **Send Away**. Saves already past the fight: TN Mod Settings > **Goopleroozer** has buttons to let it loose, with Feruze inside or empty. Free Feruze before you remove the mod. Guide: `GOOPLEROOZER.md`. Files: `TN_Goopleroozer_v3.2.mod` + `TN_Goopleroozer_v3.2.js`." },
        { mod: "Feruze Crew", text: "Knows what happened to her in the goo, and joins for free once you rescue her. Now `TN_FeruzeCrew_v3.2.js`; delete `TN_FeruzeCrew_v2.8.js` (`TN_FeruzeCrew_v2.8.mod` stays)." },
        { mod: "Breast Boobily Crew", text: "New. Recruit Breast Boobily, star of the bar-screen legal drama, after she shoots the show's last episode. A day after you watch Episode 4, she's sitting on the wishing fountain in Tavros Residential Deck's North-East Plaza (on a bench under the palms without the fountain mod). Hear her plans, **Offer Berth**, and learn her real name: Jennifer \"Jenna\" Alexander (\"Hailey Harum\" is the name on the credits). On your ship, **Jenna** has seven talks, **Titfuck** (taur and naga versions), **Nap on Her Pillows** (rest your head on her chest; restores some HP and energy) and **Send Away** (she waits at the plaza). **Meet her: Any time** skips the episodes. Settings: Options > **Android Mods** / **TN Mod Settings** > **Breast Boobily Crew**. Guide: `BREAST-BOOBILY.md`. Files: `TN_BreastBoobily_v3.2.mod` + `TN_BreastBoobily_v3.2.js`." },
        { mod: "Syri's Pussy", text: "New. Once Syri is your lover, **A Pussy?** (her Talk menu on your ship and at the Freezer, her menu at Burt's) asks her about getting a pussy as well as her cock. She says no at first: she likes her dick. **Hear Her Out**, ease her three worries (**As Well As**, **No Heat**, **Not Forever**), then **Encourage Her**, and Steele BioMed fits one for free (no heat, no pups). From the next day her sex menus get **Eat Her Out**, **Her First Time** (then **Fuck Her Pussy** and **She Rides You**) and **Scissor**. **Her Pussy > Go Back?** has it taken out again; do that before you remove the mod. Switch: Options > **Android Mods** / **TN Mod Settings** > **Syri's Pussy**. Guide: `SYRI-PUSSY.md`. Files: `TN_SyriPussy_v3.2.mod` + `TN_SyriPussy_v3.2.js`." },
        { mod: "Multi-Dick Scenes", text: "New. A **Double Dick** button (**Double Stack** for Anno & Bianca) for a Steele with two or more cocks, next to the other scenes in 15 TN mods: Saendra's Panties, Bianca Extras, Anno & Bianca, Steele Leads (Anyxine), Azra No Cock, Olympia's Loyalty, Steph Irson, Breast Boobily Crew, Feruze Crew, Snake Collars (the Blue Viper and your slavebreaker), Roo Crew, Shekka's Eggs (it can give her an egg like Try for Eggs), Overqueen Recruit, Shelly Cure Quest and Bimbo-Sub Siegwulfe. A third cock and more get their own lines. All have taur and naga versions. Without two cocks the buttons show greyed out, or set **Without two cocks** to **Hidden**. Settings: Options > **Android Mods** / **TN Mod Settings** > **Multi-Dick Scenes**. Guide: `MULTI-DICK.md`. File: `TN_MultiDick_v3.2.js`, which every Double Dick scene needs. These mods have new files with the scenes: `TN_BiancaExtras_v3.2.js`, `TN_AnnoBianca_v3.2.js`, `TN_AnyxineLeads_v3.2.js`, `TN_AzraNoCock_v3.2.js` and `TN_OlympiaLoyalty_v3.2.js` (delete their `_v3.1.js`), `StephIrson_v3.2.js` and `TN_RooCrew_v3.2.js` (delete their `_v2.9.js`), `TN_SnakeCollars_v3.2.js` (delete `_v3.1.js`) and `TN_ShekkaEggs_v3.2.js` (delete `_v3.0.js`). `OverqueenRecruit_v2.5.mod`, `TN_ShellyCureQuest_v2.9.mod` and `TN_SiegwulfeSub_v3.0.mod` keep their names." },
        { mod: "Wild Double Dick", text: "New. A **Double Dick** button on the victory menu after you beat a lone female enemy on any planet, where the game offers sex and has no multi-cock scene of its own (lust 33 or more). Goo, taur and naga versions; it ends with the usual loot and XP. It has its own switch under **Multi-Dick Scenes**. File: `TN_WildDoubleDick_v3.2.js`." },
        { mod: "Stack 'Em Any Cocks", text: "New. The Rat's Raiders' **Stack 'Em** on Zheng Shi takes any three cocks instead of three over 12 inches, with its text to match. Delete it and re-patch to bring back the 12-inch rule. File: `TN_StackEmAnyCocks_v3.2.mod`." },
        { mod: "Inventory Size", text: "New. Thanks to Noah, we've got Crew Size for Steele's own pack: **x2**, **x5** or **x10** inventory slots, or **No inventory limit** (999). It multiplies the whole count (the base 10, Hidden Loot, backpack upgrades and gear that adds slots), and loot pickup, shops, trades and the Inventory Full warning all use the new number. NPC inventories and ship storage don't change. Each save keeps its own setting. Options > **Android Mods** / **TN Mod Settings** > **Inventory Size**. Guide: `INVENTORY-SIZE.md`. Files: `TN_InventorySize_v3.2.mod` + `TN_InventorySize_v3.2.js`." },
        { mod: "Unlocked Perks", text: "New. Thanks to Noah, we've got the level-up limits lifted, like the old Flash save-editor days. **Both abilities** takes both Special Abilities at every level. **All classes** lists every class's abilities and perks, and Accept gives you every class's perks up to your level. **Class attacks** gives every class the class-locked attacks (Headbutt, Paralyzing Shock, Flash Grenade, Pocket Sand and Force Darts). Level-up rows with four or more buttons wrap two to a line, so none get cut off, and Stats > Perks lists the perks you own from other classes. The switches are saved on the device, so they cover every save and a new game; only **Both abilities** is on to start. Options > **Android Mods** / **TN Mod Settings** > **Unlocked Perks**. Guide: `UNLOCKED-PERKS.md`. Files: `TN_UnlockedPerks_v3.2.mod` + `TN_UnlockedPerks_v3.2.js`." },
        { mod: "Save Editor", text: "Thanks to Noah, we've got live editing. Opening the editor loads the running game, with no Save To File and Load File round trip. **Apply to Game** loads your edits through the game's own loader (it warns you if the game clock moved), **Undo Apply** puts back what you had, and **Load from Game** reads the game again. On desktop the editor shows with its styles now. Now `TN_Save_Editor_v3.2.js`; delete `TN_Save_Editor_v2.9.js`." },
        { mod: "Crew Size", text: "Thanks to Noah, the **Bypass crew limit** checkbox shows its tick on desktop. It always worked, but looked like it did nothing. Now `CrewSize_v3.2.js`; delete `CrewSize_v2.4.js`." },
        { mod: "DevTools", text: "New, for modders. Thanks to Noah, we've got Chromium's DevTools on desktop: they open in their own window when the game starts, and **F12** closes or opens them. That part, `TN_DevTools_v3.2.mod`, is desktop only, so it ships with a `#` in front of it in `enabled.txt`: remove the `#` on Windows, Linux and Mac, and leave it on Android. On Android, `DEVToolsAndroid_v3.2.js` adds a **DEV** button in the top left corner, across from **TN DEBUG**: every console message and error since the game started, a box to run JavaScript, and **Clear**, **Copy** and **Close**. Both only work while **Debug Mode** is on. Guide: `DEVTOOLS.md`." },
        { mod: "TN Desktop Menu", text: "**Debug Mode** at the top of Options > **TN Mod Settings**, like the one in Android Mods: off to start and saved on the computer. While it's on, a floating **TN DEBUG** button shows the TN mods' log lines, with **Copy log** for a bug report. Same file name." },
        { mod: "Hide Nude Pictures", text: "New, and off until you turn it on. One switch that hides nude pictures, for playing where other people can see the screen. Nude character pictures show the clothed picture of the same character, your Steele stays clothed (Nude Player Image and a custom nude picture included), and scene pictures and videos show the game's plain default picture. Mod pictures, like Azra No Cock's art, are covered too. Scene text doesn't change. Turn it on from the **Hide Nude Pictures** row under Debug Mode in Options > **TN Mod Settings** / **Android Mods**, or with **Ctrl+Shift+H** on a computer. Its settings page can hide every character picture, or any of the last 12 pictures shown. The Squirrel Girl and Steele Tech posters keep their own art (no nudity), the other ship posters are hidden unless you show them on its settings page, and Amber's model of your ship is never hidden. Saved on the device, for every save. Guide: `HIDE-NUDITY.md`. File: `TN_HideNudity_v3.2.js`. TN Desktop Menu and Android Mods get the quick switch row it uses; same file names." },
        { mod: "Azra No Cock", text: "Fixed her edited nude pictures (plain and pregnant) not showing when a save was loaded more than 10 minutes after the game opened: the game's own picture, or Azra Family's pregnant one with her cock, showed instead for the rest of that session. Same file name, `TN_AzraNoCock_v3.2.js`." },
        { mod: "Azra's Stud Goodbye", text: "New. Once Steele is Azra's stud, sending her off the crew gets a proper reaction instead of a shrug and a trip to the garden. **Leave Crew** in her menu has her ask whether it's about the berth or about the two of you (she brings up the baby, or the kids in the Tavros nursery, if you have any). **Just the Berth** reassures her, and she sets her conditions as your stud before she goes; **Some Distance** stings, but she takes it with suula honesty; **Never Mind** keeps her aboard. In Esbeth on Mhen'ga she has her own line in the room, a reunion the first time you find her, greetings that notice how long you've been gone, and **Come Home** or **Not Yet**. Without a stud, the game's own scenes play. Switch: Options > **Android Mods** / **TN Mod Settings** > **Azra's Stud Goodbye**. Guide: `AZRA-STUD-GOODBYE.md`. Files: `TN_AzraStudLeave_v3.2.mod` + `TN_AzraStudLeave_v3.2.js`." },
        { mod: "Clothing Slot", text: "Fixed a big black no sign over Steele's picture on the inventory screen, covering **Inspect**, **Use** and **Interact**. That was the empty Clothing box's icon: it sat outside the equipment panel, so nothing sized it. The Clothing box is back where it belongs, a normal-size box on the left under Tent. Now `TN_ClothingSlot_v3.2.mod` and `TN_ClothingSlot_v3.2.js`; delete `TN_ClothingSlot_v3.1.mod` and `TN_ClothingSlot_v3.1.js`. Works with Second Accessory Slot in either order, old file or new." },
        { mod: "Second Accessory Slot", text: "Now `TN_SecondAccessory_v3.2.mod`; delete `TN_SecondAccessory_v1.0.mod`. Same slot, with one patch made sturdier so it still applies when Clothing Slot is on." },
        { mod: "DevTools", text: "The Android **DEV** button moved from the bottom right, where it sat on top of the **TN DEBUG** log, to the top left corner, in the empty strip above the stats sidebar. Its console opens just right of the sidebar, so it covers neither the stats, the minimap and Z X C V nor the TN DEBUG log. Same file name, `DEVToolsAndroid_v3.2.js`." },
        { mod: "Wiki Browser", text: "Fixed the search box only taking one letter at a time. Every key you pressed in the wiki also reached the game's own keyboard shortcuts, which pulled the box out of focus, so you had to tap the box again for each letter. Typing now stays in the wiki, on Android's on-screen keyboard and on a computer, and **Enter** searches and **Escape** closes the wiki like before. Now `WikiBrowser_v3.2.js`; delete `WikiBrowser_v2.8.js` and change its line in `enabled.txt` to the new name." },
        { mod: "Reputation", text: "New. Codex > Log gets a **Reputation** button: one page with every reputation the game keeps (KihaCorp on Phaedra, the three Dhaal zaibatsu, Orryx on Myrellion and the Stormguard on Uveto), whether your cousin counts as a friend or a rival, the familiarity, affection or trust of everyone Steele has met (Bianca, Shelly, Saendra, Pippa, Kiro and more), and the last 40 changes. It also adds a **Steele Tech** reputation: +5 when Anno joins your crew and +5 when Kase does, \u22121 each time Steele turns Hard with a crew member or Steele Tech staff (including Milly, who picks up the probe on Mhen’ga) and +1 when Steele is Kind to them, +1 each time Steele turns Kind or Mischievous with your cousin, and \u22125 for sending someone off the crew (\u221210 for Azra once Steele is her stud; Anno and Kase don't count, since they go back to Steele Tech). With the game's **Display Reputation Changes** option on, Orryx, Stormguard and Steele Tech changes get a note in the scene too. Guide: `REPUTATION.md`. File: `TN_Reputation_v3.2.js`." },
        { mod: "HeatRutCycle", text: "No more **Give** button for Bess-13 / Ben-14 (a robot) or Gianna (a grown AI). If one of them already took the pill, their cycle and any heat or rut it caused end on their own, and no pack is used. Now `TN_HeatRutCycle_v3.2.js`; delete `TN_HeatRutCycle_v3.1.js`." },
        { mod: "Taur/Naga Text", text: "Flahne's **Get Stuffed** reads right for taurs all the way through: you back your hindquarters up to her chair, she strokes your cock from underneath instead of a titfuck, and you finish with your forelegs up on her desk, with her last load across your back. Bipeds and nagas see the game's text. Now `TN_taur-naga_text_v3.2.mod`; delete `TN_taur-naga_text_v2.8.mod`." },
        { mod: "Taur/Naga Scene Bypass", text: "6-legged taurs count as taurs now, the same as the game's own check, so the buttons the bypass opens (Flahne's **Get Stuffed** among them) open for them too. Now `TN_taur_naga_bypass_toggle_v3.2.mod`; delete `TN_taur_naga_bypass_toggle_v2.9.mod`." },
        { mod: "TITSI (TITS Improvements)", text: "Credits now has a card for **NoahGoody**, for his work on the patcher and for testing TITSI on desktop. It sits in the **TITSI (TITS Improvements)** section between Nest and Claude. The purple picture frames on the TITSI cards stay square now, like the game's own cards, instead of stretching down the whole card. Now `TN_TITSI_v3.2.mod`; delete `TN_TITSI_v3.1.mod`." },
        { mod: "Changelog", text: "Shows Modv3.2 as installed. Now `TN_Changelog_v3.2.js`; delete `TN_Changelog_v3.1.js`." }
      ]
    },
    {
      version: "3.1",
      date: "2026-11-27",
      title: "TiTS 0.9.169",
      changes: [
        { mod: "TiTS 0.9.169", text: "The pack now works on TiTS 0.9.169, and still works on 0.9.168. The update renamed the game's hidden internal names, so 23 patches in nine mods stopped finding their spot: Lessau's shop items (Drakongaru, Drako Hornitol and Drago Hornitol), Shelly Cabin Returns, Stella D'Amore, Steph Irson, Zheniya, Treetop Tattoo Clarity and Holo-Lock Chastity. They now find those names by themselves, so the next game update is less likely to break them. Same file names. Everything Game Fixes fixes is still broken in 0.9.169, so it stays." },
        { mod: "Tease Restore", text: "New. Gives your Tease attacks back the strength they had in the old Flash game. The 0.9.169 update didn't change Tease; it got weaker when the game moved from Flash. Three parts, each with its own switch under Options > **Android Mods** / **TN Mod Settings** > **Tease Restore**, all on to start: **Hit chance** (a missed tease also gets the old roll, which counts your level, sexiness and practice), **Practice** (each body part teased up to 100 times adds up to +10 base damage again) and **No lust defense** (your teases skip the enemy's lust defense). Enemies' teases on you are unchanged. Files: `TN_TeaseRestore_v3.1.mod` + `TN_TeaseRestore_v3.1.js`." },
        { mod: "Bianca Extras", text: "New: dinner at her apartment. Once she's your lover-to-be (the 51% steps) and her clinic is open, press **Dinner** at Ketria Clinic while she's in (9 AM to 2 PM, every third day). That evening after 6 PM, go to the west end of the Residential Deck's West Walkway, next to Aina's apartment, and **Knock West** on door 156. She cooks you a candlelit dinner after her long day, then asks you to stay: **Sleep** (just hold her), **Missionary**, **Foxxy-Style** (her barracks name for doggy style) or **Entwined** (pussy to pussy, for Steeles without a cock). Gentle, loving scenes with taur and naga versions, and an \"I love you\" once she's your lover. You wake up there to breakfast. The taur/naga bypass applies as in her other scenes; goos can stay the night but not have sex. Her codex entry lists the dinner as an optional step. During the holidays, once a season, the **Dinner** button becomes **Thanksgiving** (October and November) or **Christmas** (December): come over at 3 PM and cook the whole feast together with her (turkey and all the sides and pumpkin pie, or a goose with red cabbage, roast potatoes, mulled wine and cookies, plus a gift from her), sit down to the spread, then the same night options and holiday leftovers for breakfast. When Anno stays the night, Anno & Bianca adds its threesomes. Files: `TN_BiancaExtras_v3.0.mod` (same) + `TN_BiancaExtras_v3.1.js`; delete `TN_BiancaExtras_v3.0.js`." },
        { mod: "Bianca's Clinic", text: "Adds the **Dinner** button. Same file names." },
        { mod: "Implant Slots", text: "New. Sabrae on Dhaal can install up to three combat implants and three utility (sex) implants at once, instead of one of each. Each implant works from any slot. You can't install two of the same one, or both tail implants, and when all three slots of a type are full she asks you to remove one first. Her removal menu has a button for each implant plus **All**, and the stats page and equipment screen show the extra slots. Cybernetic Synchronization and the cyborg check count every implant. Switch it off under Options > **Android Mods** / **TN Mod Settings** > **Implant Slots** to go back to one of each. If you ever remove the mod, implants in slots 2 and 3 are lost, so have Sabrae take them out first. Files: `TN_ImplantSlots_v3.1.mod` + `TN_ImplantSlots_v3.1.js`." },
        { mod: "Snake Collars", text: "New. Collar the Blue Viper, the blue slyveren in the wall at Cherry's Tap-Hall on Zhèng Shi, with Urbolg's slave collar. Once you've met her, Urbolg in the hangar has a **Viper Collar** button: he sells you the one-of-a-kind slave collar on his workstation and moves it from his name to yours (100,000 credits). In her booth, **Collar Her** snaps it on, and it does to her what it would do to you: she calls you Master from then on. Her hypnosis can't reach you any more and she serves you for free (**Suck Me** and **Tongue**). Once she's collared, **Buy Her** gets her contract from Cherry (50,000 credits) and she joins your crew, with **Talk**, **Suck Me**, **Tongue**, **Breed Her** and **Send Away** on the ship. **Breed Her** (also in your slavebreaker's crew menu, obedience 33+) can give either viper your egg: she lays it 14 days later and it goes to the Tavros nursery, where it hatches 14 days after that, with emails from Briget. If that collar is gone and someone still needs one, **Another Collar** has Urbolg build another slave collar just like it (ready in 10 hours, 150,000 credits). The slavebreaker's own collar scene is unchanged and takes Urbolg's slave collars too, so she can have the next one if the Blue Viper got the first. Switch: Options > **Android Mods** / **TN Mod Settings** > **Snake Collars**. Guide: `SNAKE-COLLARS.md`. Files: `TN_SnakeCollars_v3.1.mod` + `TN_SnakeCollars_v3.1.js`." },
        { mod: "Pregnancy", text: "Mods can now add their own pregnancies to the list. The Blue Viper and your slavebreaker (Snake Collars) and Shekka (Shekka's Eggs) show up while they carry your egg, with the same progress bar, time left and **+1 Hour**, **+1 Day**, **+3 Days**, **Birth**, **Pause** and **Clear** buttons. **Birth** has her lay the egg right away, on her own, and it goes to the Tavros nursery. **Pause** stops her clock until you resume it. Same file names." },
        { mod: "Shekka's Eggs", text: "Uses the game's own fertility check now, since the old one is retired in 0.9.169. No eggs while Steele is sterile or on Sterilex, and a surprise egg from her own sex scenes is 25% times your cum quality, up to 80%. Same file names." },
        { mod: "Overqueen Recruit", text: "Mel’Ysolte, the Overqueen you can recruit on FIRST-14, now has a **Talk** button in her cabin. She tells you about her clan and how she became its queen, the crews she led before you, how she ended up on the abandoned Steele Tech station, and why she stays with you. Under **The Crew** she shares what she thinks of Anno, Syri, the Blue Viper, your slavebreaker, Shekka and Dane, plus a line on everyone else aboard; anyone who isn't on your ship is greyed out, and she notices eggs and who gets along with whom. Her four sex scenes also read as finished on the ship now: they open and close in her cabin instead of the station farewell, Body (Cock) gets a proper ending, and about a dozen typos and double spaces are fixed. Taurs still use the Mouth scenes (and can't breed her) unless the taur/naga bypass is on. **Sleep With** in her cabin makes her your bed partner (the same slot as Anno or Shekka): she curls around you at night, and sometimes wakes you in the morning. **Breed Her** (needs a cock) can give her a clutch of heirs: the same catch chance as the vipers and Shekka (50% at normal fertility, up to 75%, none while you're sterile or on Sterilex), one to three eggs depending on your fertility, laid two weeks later (**Laying!** in her cabin, or on her own a day after) and sent to the Tavros nursery, where they hatch two weeks after that, with emails from Briget. Her clutch shows in the **Pregnancy** list with the progress bar, time left, **Birth**, **Pause** and **Clear**. Same file name." },
        { mod: "Steele Leads (Anyxine)", text: "New. A dominant-Steele version of each of Anyxine's scenes, as an extra button beside the original, which stays as it was. She keeps her teasing, foul-mouthed self and is an eager partner; Steele asks first and she can say stop. **Take Charge** in her office once Sex is unlocked (Desk Duty, Oil Her Down, Over the Desk, In Her Chair or On the Rug for taurs, and Against the Glass after a date), in the sauna the first time, on her sweaty after-workout visit, and when she wants to milk you. **Yes, Switch** answers her question after the sauna and unlocks Sex like Yes does. **You Lead** for the Kaede threesome, **Claim It** for the A.I. Cores reward (you still hand over the cores), **Pin Her** on the dinner date and **Have Her Kneel** at her place. Kiss Her's Prone Bone and Cowgirl Her were already yours to lead. Switch: Options > **Android Mods** / **TN Mod Settings** > **Steele Leads (Anyxine)**. Files: `TN_AnyxineLeads_v3.1.mod` + `TN_AnyxineLeads_v3.1.js`." },
        { mod: "Olympia's Loyalty", text: "New. Dr. Teyaal wired Olympia's reward loop to the *Sidewinder*, which is why she won't leave it, and her **Current Work** talk says she'd rewrite it if she could. Once you've heard that talk, **Your Code** in her Talk menu lets you open Teyaal's lock: Tech Specialists always can, Smugglers and Kineticists need 20+ Intelligence, and Mercenaries can't. You only open the lock; she writes her new parameters herself, and she picks you, not a ship. Not Yet is fine, and you can ask again. Afterwards there's an optional **Test It** sex scene (biped, taur and naga versions). From then on she follows you to any ship you fly. **Posting** in her menu lets you tell her to stay with the ship you're on, or with another ship you own (the *Sidewinder* too), or to follow you again. You can store, swap or sell the *Sidewinder* like any other ship, but not the ship she's living on while she's there. Switch: Options > **Android Mods** / **TN Mod Settings** > **Olympia's Loyalty** (off hides Your Code; a finished reprogram stays). Files: `TN_OlympiaLoyalty_v3.1.mod` + `TN_OlympiaLoyalty_v3.1.js`." },
        { mod: "Anno & Bianca", text: "New. Two threesomes with Anno and Bianca and a foursome with Kase too, all with taur and naga versions. **Fluff Sandwich**: you lie back while the girls take turns riding you (or licking you) and sitting on your face. **Stack 'Em**: Anno on top of Bianca, and you take turns with both (without a cock, you grind on Bianca while Anno licks you both). **Anno & Bianca** with Kase: Kase in Bianca, Anno on Bianca's face, and you in Kase (or Anno) or riding Kase. Where: on Bianca's night aboard when Anno stays (next to **Sleep**), from Anno's crew Sex menu (**Bianca?**: you call her over), and from Kase's Sex menu, where **Threesome?** is now **Group sex?**. The first call introduces Anno and Bianca (**Just Meet** if you only want them to meet), and Kase's menu has **Meet Bianca** until those two have met. Calls work while docked at Tavros from 6 PM to midnight, with Bianca on her love track. Each one ends with a night aboard, which counts toward Confess. Huskar Anno gets her own lines in every one of these scenes: once she's eaten the huskar treats, the text follows her bigger breasts, thick mane, soft belly, wide hips, huge ass and puffy pussy, and her normal form reads as before. Switch: Options > **Android Mods** / **TN Mod Settings** > **Anno & Bianca**. Files: `TN_AnnoBianca_v3.1.mod` + `TN_AnnoBianca_v3.1.js`." },
        { mod: "Nude Player Image", text: "New. Your own custom **nude** image of Steele now shows during sex scenes, and your normal image everywhere else. The game already has two portrait slots: tap Steele's portrait to open your Gallery, use the arrows to get to **Gallery (Nude)**, pick **Custom** and upload a picture. Until now the game only showed that one when Steele was really naked. A scene counts as sex from a sex button (Sex, Fuck, Ride, Suck, Lick, 69, Breed and so on) or when Steele cums or gets stretched, and it ends back on the map, at Leave, Back or Talk, when a fight starts, or one page after the last climax. With no nude image set you keep your normal image. Your images stay in your save on this device; nothing is uploaded. Switch: Options > **Android Mods** / **TN Mod Settings** > **Nude Player Image**. File: `TN_NudePlayerImage_v3.1.js`." },
        { mod: "HeatRutCycle", text: "New. A J'ejune Pharmaceutical pill that gives Steele, or someone in your crew, the natural heat and rut cycle the Dreadscale Behemoths have on Phaedra. Buy it from any J'ejune vending machine (on the Tavros merchant deck, in Flahne's office on Mhen'ga, at the Myrellion bar, in Ellie's shop on New Texas, on Uveto) for 1,500 credits, then use it from your inventory. **Take It** gives you the game's own **Heat Cycle** perk if you have a pussy and **Rut Cycle** perk if you have a cock (both for herms), the same ones the behemoth crystal gives, and you go into heat and rut right away. After that it comes back on its own: a 3-day heat every 20 days and a 3-day rut every 24 days, or pick **Monthly** (every 28 days) or **Weekly** (2 days every 7) in the settings. No heat while you're pregnant. Aboard your ship, **Give** hands it to a crew member with a pussy and/or a cock: they go into heat or rut now and on the same schedule, which raises their fertility (or their virility) wherever the game checks it, and the event log tells you when it starts and ends. **Stop Mine** and **Stop** (the pack's blue pill) end a cycle and any heat or rut it caused. Each pack does one of these. With **Sterilex pauses the cycle** on (the default), Sterilex holds the cycle off while it works instead of ending it for good the way the game does for the behemoth perk; Sterilex still ends a heat or rut you're in. Losing your pussy or cock still ends that half of the cycle. Switch and settings: Options > **Android Mods** / **TN Mod Settings** > **HeatRutCycle**. Guide: `HEAT-RUT-CYCLE.md`. File: `TN_HeatRutCycle_v3.1.js`. Fixed since the first upload: using the pack now shows **Take It**, **Give** and **Stop** (it only showed **Next** before). Same file name." },
        { mod: "CleanWipes", text: "New. **FreshStart wipes**, a J'ejune Pharmaceutical pack of five cleaning wipes, 150 credits a pack from any J'ejune vending machine (on the Tavros merchant deck, in Flahne's office on Mhen'ga, at the Myrellion bar, in Ellie's shop on New Texas, on Uveto). Use **Wipes** from your inventory, outside a fight, and one wipe takes off every bit of mess the game's shower does: **Cum Soaked**, **Pussy Drenched**, **Milk Bathed**, **Sweaty**, **Roehm Slimed** and **Mare Musk** (Mare Musk can be turned off in the settings). It leaves massage oils, perfume, pheromones, Liferoot pollen, candy stripes, body paint and lipstick alone. With nothing to wipe off, you keep the wipe. The text says what came off and how many wipes are left, and the pack goes once its fifth wipe is used. Switch and settings: Options > **Android Mods** / **TN Mod Settings** > **CleanWipes**. Guide: `CLEAN-WIPES.md`. File: `TN_CleanWipes_v3.1.js`." },
        { mod: "Clothing Slot", text: "New. A **Clothing** slot in the inventory's Current Equipment panel, on the left under Tent, so Steele can wear clothes with armor. Dresses, suits, uniforms and jumpsuits go **under** the armor; coats and jackets (Federal greatcoat, sleek parka, thermal jacket, Khan's lab coat, warlock's coat, witch's robe) go **over** it. Equip clothes while you wear armor and they go in the new slot; equip armor while you wear clothes and the clothes stay on underneath. Taking the armor off with **Unequip** leaves the clothes on. The slot counts for cover (you aren't naked with an open-chested armor over a dress), stats, sexiness and your gear description, and scenes that take or give back your armor or clothes (takeClothing, losing your gear) take and give it too. Omnisuits, goo armor, hardlight suits and cursed collars keep the game's own rules. Flip any item between over and under, or turn off keeping clothes on under new armor, in Options > **Android Mods** / **TN Mod Settings** > **Clothing Slot**. Works with Second Accessory (they share a row). Take off what's in the slot before removing the mod, or it's lost. Guide: `CLOTHING-SLOT.md`. Files: `TN_ClothingSlot_v3.1.mod`, `TN_ClothingSlot_v3.1.js`." },
        { mod: "Azra No Cock", text: "New. Once Steele is Azra's stud, **Her Cock** in her crew menu lets you ask her to give up her cock. She talks it over first (**Do It** or **Not Now**), then shrinks it and her balls away overnight in her lab; her pussy stays. **Regrow It** in the same spot grows back the exact cock and balls she had. While she has none, her appearance, Her Sex talk, the shower and tribbing scenes, Rawdogging, Get Pampered and the bed scene describe her without one, **Eat Her Out** takes the Give Blowjob spot, Hyper Docking, Mom-Dom and shower Thighs & Frot are greyed out, and she skips the tentacle-feeder event. Scenes from before she's your stud aren't changed. While she has none, her nude pictures are Nest's edited art of her without a cock, with a pregnant, lactating version once she's showing. Switch, and clothed pictures instead: Options > **Android Mods** / **TN Mod Settings** > **Azra No Cock**. Regrow it before removing the mod. Guide: `AZRA-NO-COCK.md`. Files: `TN_AzraNoCock_v3.1.mod`, `TN_AzraNoCock_v3.1.js`." },
        { mod: "File names", text: "Every file name now ends in the pack version it last changed in, like the rest of the pack. The seven files that had their own v1.x numbers are renamed: `TN_TeaseRestore_v3.1`, `TN_ImplantSlots_v3.1`, `TN_SnakeCollars_v3.1`, `TN_AnyxineLeads_v3.1` and `TN_OlympiaLoyalty_v3.1` (.mod + .js), plus `TN_GameFixes_v3.0.mod` and `TN_LauncherFixes_v3.0.mod`. Nothing inside them changed, and your saves are fine. Delete the old `_v1.0` / `_v1.1` copies from your mods folder when you update." },
        { mod: "TITSI (TITS Improvements)", text: "The modded game now goes by TITSI. The title screen shows **TITSI** and *TITS Improvements* under the logo, the desktop window title is TITSI (TITS Improvements), and the **Credits** screen has a TITSI section after the game's own developers, writers, artists, coders and mentions, crediting Nest (Techy-Nest) and Claude (Anthropic). Every original credit and backer list stays as it was, and your saves aren't touched. The app and the game's `.exe` also get Nest's TITSI icon: the game's own picture with a green and blue cursive I. On Android, `TN_AppName_v3.1.py` gives the app the TITSI name and icon before you pack the APK (it keeps the package id, so it still updates your modded install and keeps your saves; an adaptive icon keeps its shape). On Windows, `TN_ExeIcon_v3.1.py` gives the game's `.exe` the icon and keeps an untouched copy for `--undo`. Guide: `TITSI.md`. Files: `TN_TITSI_v3.1.mod`, `TN_AppName_v3.1.py`, `TN_ExeIcon_v3.1.py` and the `TITSI-icon` folder." },
        { mod: "NestPatcher", text: "The Android patcher now stops right away, with the steps to fix it, when the extracted game was already patched but `mods/backup` is gone, like the PC patchers do. It used to grind for a long time at \"Retrying dependent replacements\" and end in MISS. That retry now also shows its progress, only searches files that changed, and stops as soon as a pass finds nothing new. Same file name." },
        { mod: "Changelog", text: "Shows Modv3.1 as installed. Now `TN_Changelog_v3.1.js`; delete `TN_Changelog_v3.0.js`." }
      ]
    },
    {
      version: "3.0",
      date: "2026-11-24",
      title: "Bianca's lover, flying, the Femme Former, haptics and full scene text",
      changes: [
        { mod: "Bianca Extras", text: "Confess now really makes her your lover, unlocking **Intimate**, **Int. Doggy** and the bar **Cuddle** (saves that already confessed unlock right away). Her bar Stealth Sex scene no longer loops: answer **Yes** or **Not Tonight**. Scene variants for knots, two cocks, taurs, nagas, no balls and herms are fixed, along with about 130 typos. Her codex entry shows a relationship meter, her stage and your nights aboard toward Confess. Her familiarity now has its own flag, `TN_BIANCA_FAMILIARITY` (up to 50 before the Confront scene, 100 after), copied once from the game's value, so save edits stick. With the taur/naga bypass on, taurs can have sex with her; goos are still refused. Files: `TN_BiancaExtras_v3.0.mod` + `TN_BiancaExtras_v3.0.js`; delete the v2.9 copies. The bar talk's **Family** topic no longer waits on her rescue event in the wild. Her codex entry is now a full guide: at every stage it lists each step left (the bar evenings, topics and talks, sex, cuddles, Confront, her week away, the Tavros meeting, Ketria Clinic and when she's in, the 51% unlocks, nights on your ship and Confess) with Done or Not yet and where and when to do it." },
        { mod: "Bianca's Clinic", text: "Fix: quotes in her directions, the \"already on her list\" line shows only while she's in, **Checkup** is greyed out when you can't pay, and the email's apostrophes are fixed. The receptionist is now Arian, and old saves remember meeting them. Same file names." },
        { mod: "Haptics Plus", text: "New. More control over the game's buttplug.io haptics (Options > **Haptics**): separate max intensity for Manual and Auto, a 0 to 10 second ramp-up, how long an orgasm buzzes, which events start Auto (nude busts, orgasms in sex scenes, outside scenes, fights), and **Test** and **Stop** buttons. Guide: `HAPTICS-PLUS.md`. File: `TN_HapticsPlus_v3.0.js`." },
        { mod: "Fly", text: "New. With wings (any kind) or any hoverboard (the pink one, Anno's Holoboard or a modded board), a tiny wings button on the minimap opens the big map in Fly mode: pick an outdoor spot you've found on this planet, then press the floating wings button over the map to fly there. With two or more hoverboards, each flight picks one at random. Wings cost 5 energy; the hoverboard is free. With both, pick **Use Wings** (spring off the hoverboard and fly) or **Use Hoverboard** under the map. Not allowed on Dhaal (air traffic) or Phaedra (anti-air guns). Guide: `FLY.md`. Files: `TN_Fly_v3.0.mod` + `TN_Fly_v3.0.js`." },
        { mod: "Femme Former", text: "New. A TamaniCorp machine like the Dong Designer and the Muff Modeler, but for breasts **and** pussies in one session. Find one on Tarkus, lying on the Oil Sea Beach three squares south of the Polluted Beach, or buy one at a booth in the TamaniCorp shop on Tavros, where Lerris works (50,500 credits). Install it from your inventory while you're on your ship, like the Dong Designer, then use it from **Masturbate > Installed**. Lie on it stomach-first while its cups seal around your breasts. Plan cup sizes and nipple types for each row (and grow a new row), nipple length, count and color, and for each pussy its type (25 kinds), wetness, tightness, clits and color (and grow a new pussy, or remove extra ones down to one), plus clit size. Then press **Start**. The game's own locks still apply. Guide: `FEMME-FORMER.md`. Files: `TN_FemmeFormer_v3.0.mod` + `TN_FemmeFormer_v3.0.js`." },
        { mod: "Sex Gallery Full Text", text: "New and optional. Every unlocked scene in the Sex Gallery gets a **Read scene** button with the whole scene, written out for your current Steele. Flashback Visor **Older** memories show the full text too. For a lite pack, leave it out of `enabled.txt`. Guide: `SEX-GALLERY-FULL-TEXT.md`. File: `TN_SexGalleryText_v3.0.js`." },
        { mod: "Siegwulfe Sub", text: "A sub Siegwulfe no longer gets the game's scene where she collars Steele. Instead, Steele has a custom collar made for her, picking the material and the tag engraving (biped, taur and naga text). Now `TN_SiegwulfeSub_v3.0.mod`; delete `TN_SiegwulfeSub_v2.9.mod`." },
        { mod: "Shekka's Gene Talk", text: "Dr. McAllister in the Xenogen lab on Myrellion can now do Shekka's treatment too. If you know both doctors, you choose. Now `TN_ShekkaGeneTalk_v3.0.mod` + `.js` and `TN_ShekkaEggs_v3.0.js`; delete the v2.9 copies." },
        { mod: "Bust Gender Filter", text: "Battle busts now reliably hide. The **Battle busts** setting is now **Filtered**, **Hide all** or **Always show**, and the settings page shows whether the battle hook is on. Now `TN_BustGenderFilter_v3.0.js`; delete `TN_BustGenderFilter_v2.9.js`." },
        { mod: "Game Fixes", text: "New. Fixes six bugs in the game itself: the shop's buy and sell hotkeys, Crackle Jelly ignoring locked skin colour, a pregnancy warning that never fired, \"You already have undefined\" at Ceria's salon, Lund draining lust twice as fast as meant, and a leftover from Phaedra's behemoth fight. File: `TN_GameFixes_v3.0.mod`." },
        { mod: "Launcher Fixes", text: "New, desktop only and off by default. Fixes the desktop launcher: **Reset game data** failing once you had saves, and image pack downloads that saved error pages, left broken files or kept failing after a dropped connection. Image pack downloads now use plain HTTPS instead of one HTTP/2 connection, which kept failing with `ERR_HTTP2_ERROR`; up to 6 files download at a time, and a download that sends nothing for 60 seconds is retried. Patch the game's original `main.js`, not a hand-patched copy. On Windows, Linux and Mac, remove the `#` before its line in `enabled.txt`; leave it off on Android. Now `TN_LauncherFixes_v3.0.mod`; delete `TN_LauncherFixes_v1.0.mod`." },
        { mod: "Save Editor", text: "Fix: the editor's **Save File** button did nothing on Android. It now opens a pop-up: name the file and tap **Save**, and the game's own save window keeps it (on PC, a download). Load it with **Load From File**. Same file name." },
        { mod: "Changelog", text: "Shows Modv3.0 as installed. Now `TN_Changelog_v3.0.js`; delete `TN_Changelog_v2.9.js`." }
      ]
    },
    {
      version: "2.9",
      date: "2026-11-11",
      title: "Crew stories and new faces",
      changes: [
        { mod: "Hand So's Redemption", text: "New. Hand So (flying Dane's Sonata, or plugged in from her data bead at your pilot's chair) asks why people make new life. Hear your crew's reasons, give her yours, then visit Briget's nursery on Tavros or build a moth bot in your workshop, and free her old sexbots in the Tarkus factory. In the end she designs and builds her own body. Their Gift takes the sexbots out of Tarkus encounters. File: `TN_HandSoRedemption_v2.9.mod`." },
        { mod: "Wishing Fountain", text: "New. A rock wishing fountain with koi and dwarf banana plants on Tavros Residential Deck 5. It's Aina's: ask her about Astrocaching to hear why she built it. Make a Wish, or check Amber's Cache. File: `TN_ResDeckFountain_v2.9.mod`." },
        { mod: "Siegwulfe Sub", text: "New. At Dr. Badger's first upgrade, choose a bimbo domme or a bimbo sub Siegwulfe devoted to you. Switch later with **Sub Code** at Badger's, or hack her from **Codex > Extra** if you're a Tech Specialist or have 15+ Intelligence. Same stats either way; the sub gets her own talks and sex scenes (with taur and naga versions). File: `TN_SiegwulfeSub_v2.9.mod`." },
        { mod: "Flashback Visor", text: "New. A VR visor sold by Zenn on Dhaal and Luca on Canadia Station (5,000 credits). From **Codex > Extra**, relive sex scenes and fights recorded since you installed it; each memory takes an hour. Battle flashbacks put you back at the level, weapons and specials you had in that fight. **Older** brings back sex scenes your save went through before the visor was installed (title, summary and how it began; needs the Sex Gallery). Crew members check in about it after 48 hours aboard. File: `TN_FlashbackVisor_v2.9.mod`." },
        { mod: "Dane's Wingman", text: "New. Dane's **Asking Out** talk: find out what holds him back from asking Syri and Anno out, then be his wingman. The longer you've been out in the galaxy, the better his odds. File: `TN_DaneDating_v2.9.js`." },
        { mod: "Bianca Extras", text: "New. Bianca's love story from William's Part 2 docs, plus missing Part 1 scenes: cuddles, a confrontation, a meeting under the trees on the Residential Deck, then hugs, kisses, bar dates, nights on your ship and a confession. Taur and naga versions throughout. Files: `TN_BiancaExtras_v2.9.mod` + `TN_BiancaExtras_v2.9.js`." },
        { mod: "Bianca's Clinic", text: "New. Bianca's clinic opens on the Tavros Merchant Deck, west of the Thoroughfare (8 AM to 6 PM). Arian runs the front desk, and Dr. Charles Rewell, the geneticist who helped design you, shares the office with talks, a kids consult and free prenatal scans. Files: `TN_BiancaClinic_v2.9.mod` + `TN_BiancaClinic_v2.9.js`." },
        { mod: "Steele Pronouns", text: "New. Steele is he, they or she by femininity (1-30, 31-60, 61+), with verbs fixed for they. Neutral titles (mir, Mx., enby and more) are editable in the mod menu, along with the ranges. File: `TN_SteelePronouns_v2.9.js`." },
        { mod: "Shekka's Gene Talk", text: "New. Crew Shekka's **Gene Plans** talk: she asks if Dr. Rewell could change her like the Cure changed the kids. After a consult and three treatments she's fertile again. He fixes her body, not her mind. Files: `TN_ShekkaGeneTalk_v2.9.mod` + `TN_ShekkaGeneTalk_v2.9.js`." },
        { mod: "Shekka's Eggs", text: "New. Once Shekka is fertile, try for eggs with her (taur and naga versions). She carries for 14 days aboard, lays the egg, and it goes to Briget's nursery on Tavros, with emails when it arrives and hatches. File: `TN_ShekkaEggs_v2.9.js`." },
        { mod: "Roo Crew", text: "New. William's Roo crew expansion: once you've won big at her blackjack table and have her panties, recruit her for 50,000 credits. Crew talks, plus a full Sex menu with taur and naga versions. Files: `TN_RooCrew_v2.9.mod` + `TN_RooCrew_v2.9.js`." },
        { mod: "Steele's Body", text: "New. Steele's own body shows up in sex scenes. A **prehensile** cock goes looking for her g-spot and her clit (or both clits, or all of them) on purpose. A **tentacle-lined** cock (suula or anemone, or stingers) on a Steele with any suula in them, like a half-suula mother or suula parts, pumps suula aphrodisiac venom into her and doubles her pleasure. Biped, taur and naga versions. In Roo, Bianca, Shelly, Steph and Shekka's scenes, and in the game's own scenes whenever you cum inside a woman (Azra, Feruze, zil, myr and the rest): the line goes in right after you enter her, so her reactions answer it, with a short closing line at the end. Two switches in the mod menu. `TN_SteeleBody_v2.9.js`." },
        { mod: "Roo, Bianca, Shelly, Steph, Shekka", text: "Their sex scenes use Steele's Body. Now `TN_ShellyCureQuest_v2.9.mod` and `StephIrson_v2.9.js`; delete `TN_ShellyCureQuest_v2.8.mod` and `StephIrson_v2.7.js`." },
        { mod: "Shelly Cabin Returns", text: "With Shelly on your crew, her Assist scene happens at her bunk aboard your ship. Now `ShellyCabinReturns_v2.9.mod`; delete `ShellyCabinReturns_v2.8.mod`." },
        { mod: "Sex Scene Gallery", text: "Fix: the gallery couldn't be reached with a save loaded. **Sex Gallery** is now on the main menu. New: a **Character** drop-down shows a character's portrait and only their scenes, and in the game's own **Gallery** you can double-tap (or double-click) a character's portrait to open their sex scenes. A single tap works as before. Now `TN_SexGallery_v2.9.js` + `TN_SexGalleryScenes_v2.9.js`; delete `TN_SexGallery_v2.8.js` and `TN_SexGalleryScenes_v2.8.js`. The scene list tool is now `tools/sex_scene_scan_v2.9.js`. Fix (2026-11-12): some scenes never unlocked. A scene that climaxes and then turns the page now still counts, every scene has more of its own text to match (Anno's Tarkus scenes had only one or two bits left because her crew scenes use almost the same words), scenes that only record the sex with `anno.sexed(1)` count too (Anno's **Vibrator** scene wasn't in the list at all), 34 scenes that couldn't be recognised before now can (3,043 in all), and a scene that leaves a flag in your save unlocks from that flag even if the text match misses it. New: loading a save unlocks the scenes its flags show you played, even before the gallery was installed (920 of 3,043 scenes leave such a flag; turn **Unlock shared counters** off in the mod menu to count only a scene's own flag). Fix: **Search** now finds characters by name (and their Gallery name), shows matching characters as buttons you can tap, takes several words in any order, and treats curly and straight quotes and accents the same." },
        { mod: "Scene Text Saver", text: "New. Keeps the full text of every sex scene and fight you see, per save, titled by the button that started it. The Flashback Visor uses it to show the whole scene, export it as an .rtf, or **Save All** as a .zip with a folder per character. Scenes also ride along inside your save (compressed, newest kept), so moving a save to another device brings them; **Scene Backup** in the visor copies or pastes them as a code. Own switch in Android Mods. File: `TN_SceneText_v2.9.js`." },
        { mod: "Offline Guard", text: "New. Keeps the modded game from talking to the game's servers: automatic error reporting is always off, online cloud save slots are off (normal slots and Save To File still work), and the update checker is off. The error screen's button is now **Report Error**: it copies the error and opens the NestPatcher Error Reports channel on Neston's Stoat server (https://stt.gg/Fqfsc3bR), where you paste it. No switch. File: `TN_OfflineGuard_v2.9.mod`." },
        { mod: "Bust Gender Filter", text: "Now hides NPC busts in fights too (the **Battle busts** setting). **By gender** now sorts NPCs by the gender the game gives them first, then herm, pronouns, genitals and chest; **Sort by genitals only** keeps the old way. Your own bust is never hidden. Now `TN_BustGenderFilter_v2.9.js`; delete `TN_BustGenderFilter_v2.4.js`." },
        { mod: "Bug and typo comb", text: "Roo Crew: the Hire Her scene showed only Anno's portrait instead of Anno and Roo; ship scenes showed a raw `[pc.ship]` tag; a stray web link, broken italics and bold, and a few typos are fixed in her scenes (her siblings are Cosey and Chezzy everywhere now). DragoHornitol and Bianca Extras: typo fixes. Same file names, no extra steps." },
        { mod: "Mod menus", text: "**Android Mods**, **TN Mod Settings**, the **Sex Gallery** (and its pop-ups), the Scene Text windows, the **Save Editor** bar, the Pregnancy bars and the taur/naga debug note now use the game's **Color Scheme** from Options, **Custom Theme** included. Pick another scheme and they change with it right away. Now `AndroidModMenu_v2.9.js`, `TN_Desktop_Menu_v2.9.js`, `TN_Save_Editor_v2.9.js`, `Pregnancy_v2.9.js` and `TN_taur_naga_bypass_toggle_v2.9.mod`; delete the old `_v2.5` and `_v2.4` copies." },
        { mod: "Changelog", text: "Shows Modv2.9 as installed. Now `TN_Changelog_v2.9.js`; delete `TN_Changelog_v2.8.js`." }
      ]
    },
    {
      version: "2.8",
      date: "2026-11-02",
      title: "Taurs and nagas in the 0.9.168 scenes",
      changes: [
        { mod: "Taur/Naga Text", text: "Taur and naga wording for scenes added in TiTS 0.9.168: Dulcie the zil baker in Esbeth (all four of her sex scenes), Giallo's Paizuri on New Texas, Mags in Bay 12b on Canadia, and the gray goo bad end on Tarkus. Bipeds see the original text, and all the older wording still applies. Now `TN_taur-naga_text_v2.8.mod`; delete the old `TN_taur-naga_text.mod`." },
        { mod: "Sex Scene Gallery", text: "New. **Info > Sex Gallery** in the main menu sidebar opens a gallery of every sex scene in the game (3,009 in TiTS 0.9.168), each with who it's with, where, the writer, tags like Anal or Oral, a short summary and how it starts. Scenes fill in as you play: when someone in a scene climaxes, the gallery checks that page's text and marks the scene as seen in this save. Summaries of scenes you haven't seen stay hidden unless you tap **Show summary** (or turn spoilers on in the mod menu). Search, filter by place and seen/not seen, and A-/A+ text size. Four achievements for filling it: **Sex Hound** (25%), **The Law of Sexual Exchange** (50%), **Nymphomaniac** (75%) and **Sexy Salacious Steele** (100%). Only scenes you see after installing it count. Files: `TN_SexGallery_v2.8.js` + `TN_SexGalleryScenes_v2.8.js` (both in `enabled.txt`). After a game update, make a new scene list with `tools/sex_scene_scan_v2.8.js` (needs acorn.js, like the taur gate scanner)." },
        { mod: "Feruze Crew", text: "New. After the Farrow job on Dhaal, Feruze (your cousin's ex-bodyguard, fired after Dhaal) drinks in the back booth of the Crash Landing, the underground milk bar off the Mean Streets. Talk to her (getting fired, Zheng Shi, Dhaal, suula venom, your kid if you have one), buy a round, hook up on the old station platform, or hire her for a 5000 credit retainer (2500 if you've slept with her). On the ship she has talk, sex and Send Away (she goes back to the bar and rejoins for free). Four sex scenes, each with taur and naga versions: Fuck Her Puss, Scissor, Titfuck and Shark Seat. Files: `TN_FeruzeCrew_v2.8.mod` + `TN_FeruzeCrew_v2.8.js` (both in `enabled.txt`)." },
        { mod: "Dane Crew", text: "New. Recruit Dane at the Aquarius bar on Zheng Shi after asking him about your cousin and how he got his start. His fee is 6,000 credits, minus 2,000 if you freed him on Myrellion and 2,000 if you gave his blade back. Hand So flies his ship if you kept her data bead (talk to her from your pilot’s chair or Codex > Extra); if not, Saendra borrows it while she fixes the Phoenix, and flies jobs in it during the day (her Anon’s bar button is greyed out from 8 AM to 6 PM, and How’s Work has new lines). Once it’s paid off, ask her “Treasure?” or “Plans?”, and she starts roaming other bars on the rim in the afternoons (with Talk and Sex), with the Phoenix in that world’s Hangar list. Out there, bring Dicksprout or Throbb and her Futafication talk happens on her ship instead of at the Dark Chrysalis. He has a crew talk menu, a top-only sex menu with taur and naga versions of every scene, and weapon-free sparring with bets (bring Grav-Cuffs if you want to be on top). File: `TN_DaneCrew_v2.8.mod`." },
        { mod: "Quad-Bat Pop", text: "New. **Quad-Bat Pop**, a black cherry lollipop shaped like a plus sign with a candy bat wing at each tip, sold by Jade on Tavros for 1200 credits. It always leaves you with two pairs of large bat wings, one under the other: it grows them if you have none, grows small bat wings to full size and adds a second pair, and turns any other wings (or back tentacles and shark fins) into bat wings. Bat wings you already had keep their look, furred backs included; new ones match your skin tone. Taurs and nagas get their own lines about what four wings can lift. File: `TN_QuadBatPop_v2.8.mod`." },
        { mod: "Quad-Draco Pop", text: "New. **Quad-Draco Pop**, a red-hot cinnamon lollipop shaped like a plus sign with a scaled candy dragon wing at each tip, sold by Jade on Tavros for 1200 credits. It always leaves you with two pairs of large draconic wings, one under the other: it grows them if you have none, grows small dragon wings to full size and adds a second pair (frostwyrm and gryvain wings become draconic and keep their look), and turns any other wings (or back tentacles and shark fins) draconic. New ones match your scale color. Taurs and nagas get their own lines about what four wings can lift. File: `TN_QuadDracoPop_v2.8.mod`." },
        { mod: "Shelly Cure Quest", text: "Fix: Dr. Lessau on Uveto now accepts Shelly's eggs. **Give Eggs** stayed greyed out even with one of each small egg (brightly-colored, pink, blue and white) in your pack, because the mod looked for them in the wrong place in your inventory. The same fix makes healing poultices and Bianca's medkits show up for Shelly's blood draw. Now `TN_ShellyCureQuest_v2.8.mod`; delete `TN_ShellyCureQuest_v2.4.mod`. Fix: after Dr. Lessau hands over the cures (Pay Now or Pay Later, then Continue), or after Dr. Lash\'s cure, you were moved to your ship but the scene stayed on screen with no way to move. Continue now takes you to your ship\'s dock with the normal menu. Saves caught in this are fine: load them, or tap Continue again, and play on (Shelly still needs her 48 hours to decide). Fix: Shelly\'s blood draw could use up any medipen. It now only takes a healing poultice, a field surgeon\'s kit (Bianca sells them) or a bandaid. Fix: players with only a tail-cock no longer see a broken size tag after the knot scene. Fixed typos and wording across the quest. New: you can change your mind. If Shelly turned down Dr. Lessau\'s cures, her **Lessau Cures?** talk option (2 days later) takes you back to him, and this time she says yes. He kept the cures. If she turned down Dr. Lash, **Lash Again?** (3 days later) lets her think it over once more." },
        { mod: "Shelly Cabin Returns", text: "Fix: patching stopped with two MISS lines for `content_tavros.js`, because TiTS 0.9.168 renamed the Assist egg reward function and the 0.9.168 update for this mod never made it into the pack. With Shelly on your crew, Next after her scenes takes you back to her cabin again. It's now in `enabled.txt`. Now `ShellyCabinReturns_v2.8.mod`; delete the old `ShellyCabinReturns.mod`." },
        { mod: "Anno's Holoboard", text: "Back in the pack. The mod's file had gone missing, so Anno never stocked it and the cheat menu never listed it. It's rebuilt for TiTS 0.9.168 and sold in Anno's shop (the Tarkus outpost, or your ship once she's crew) for what Shekka charges for a pink board. It's also in Options > Cheats > Items (search \"holo\"). Anno shows it off the next time you talk to her, even if you met her long ago. File: `TN_Holoboard_v2.8.mod`." },
        { mod: "Wiki Browser", text: "Fix: the Codex **Wiki** button (added in 2.7) never showed, because it was a separate file, `TN_CodexWiki_v2.7.js`, that often didn't get loaded. It's now built into the Wiki Browser, so there's one file. **Wiki** sits under the Codex header in the left sidebar, and while you read an entry (like Gabilani) **Look up: Gabilani** searches the wiki for it. The Info > Wiki button on the main menu is still there. One Android Mods switch (Wiki Browser) turns both on and off. Now `WikiBrowser_v2.8.js`; delete `WikiBrowser_v2.7.js` and `TN_CodexWiki_v2.7.js`." },
        { mod: "Save Fixer", text: "New. When a save slot fails to load, you no longer sit on \"Loading your save from slot N...\" forever. If the save holds an item, character or other object under an old name (for example an old Kitty name), it is updated to the name the mod uses now and the save loads. If there's no match, it keeps retrying for a minute in case a mod is still starting up, and only then asks whether to **Load Without It**, naming the mod, and lists what it changed or left out. A slot still reading after a minute gets a Close button. Save to a new slot afterwards. Toggle in Options > Android Mods. File: `TN_SaveFixer_v2.8.js` (in `enabled.txt`)." },
        { mod: "Editor", text: "Removed from the pack. It wrote changes straight into the running game and broke things nearly every time it was used. Use the **Save Editor** (Load Game sidebar) instead, which edits a save file. Delete `TitsEditor.js` from your mods folder and patch again." },
        { mod: "Changelog", text: "Shows Modv2.8 as installed. Now `TN_Changelog_v2.8.js`; delete `TN_Changelog_v2.7.js`." }
      ]
    },
    {
      version: "2.7",
      date: "2026-11-01",
      title: "TiTS 0.9.168",
      changes: [
        { mod: "All mods", text: "Checked against TiTS 0.9.168: 508 of 508 patches apply. Every other mod works on 0.9.168 as it is." },
        { mod: "Stella D'Amore", text: "Updated for 0.9.168 (the game renamed her scene functions). Now `Stella_v2.7.mod`." },
        { mod: "Steph Irson", text: "Updated for 0.9.168. Now `StephIrson_v2.7.mod`." },
        { mod: "Steph Irson", text: "Dialogue rewrite: no more \"Oi, mate!\" every other line. Her New Brisbane voice now shows in her word choice and in how she talks (drawls, purrs, teases), and the two sex scenes lost their repeated paragraphs. New scene: **Snake & Vine** in her Sex menu, for a Steele with a cunt tail to pair with her cockvine tail. All three of her sex scenes now have taur and naga versions. Now `StephIrson_v2.7.js`; delete the old `StephIrson.js`." },
        { mod: "Zheniya", text: "Updated for 0.9.168. Now `Zheniya_v2.7.mod`." },
        { mod: "Codex Wiki Button", text: "New: the Codex sidebar has a **Wiki** button under the Codex header. It opens the TiTS wiki, and while you read an entry (like Gabilani) a **Look up: Gabilani** button searches the wiki for it. It opens in the Wiki Browser over the game; without the Wiki Browser it opens in your browser, or in a small wiki window. Works on Android and desktop, and has its own switch in Android Mods. File: `TN_CodexWiki_v2.7.js`." },
        { mod: "Wiki Browser", text: "Other mods can now open it on a search or a page (the Codex button uses this). Now `WikiBrowser_v2.7.js`." },
        { mod: "Changelog", text: "Shows Modv2.7 as installed. Now `TN_Changelog_v2.7.js`." }
      ]
    },
    {
      version: "2.6",
      date: "2026-10-31",
      title: "Tattoos and chastity on PC",
      changes: [
        { mod: "Treetop Tattoo Clarity", text: "Now patches the Windows, Linux and Mac game too. Before, two of its patches only matched the Android game, so patching on PC stopped with MISS." },
        { mod: "Holo-Lock Chastity", text: "Same fix: it now patches the PC game as well as Android." },
        { mod: "Changelog", text: "Shows Modv2.6 as installed (it still said Modv2.5)." }
      ]
    },
    {
      version: "2.5",
      date: "2026-10-31",
      title: "Desktop settings menu",
      changes: [
        { mod: "TN Desktop Menu", text: "New, for Windows, Linux and Mac: **Options > TN Mod Settings** opens every TN mod's settings page (Crew Size, Clock Format, Bust Gender Filter, Shelly's cure quest and more). It has no on/off switches: on desktop every mod in `enabled.txt` is on. It does nothing on Android, where Android Mods is still the menu." },
        { mod: "All mods", text: "Settings changed in either menu are the same settings, so they carry over between the two." }
      ]
    },
    {
      version: "2.4",
      date: "2026-10-31",
      title: "Android menu stays on Android",
      changes: [
        { mod: "Android Mods", text: "The Android mod menu now only starts on Android. On Windows, Linux and Mac it switches itself off instead of adding its Options panel and TN DEBUG button, which could mess up desktop installs. Old save flags still carry over on every system." },
        { mod: "All mods", text: "Every TN mod now uses the Android mod menu only when it's installed **and** the game is running on Android. On desktop, or without the menu, they work with their default settings and don't error." },
        { mod: "All mods", text: "Changed files now have the pack version in their name (for example `AndroidModMenu_v2.4.js`), and `enabled.txt` lists the new names." }
      ]
    },
    {
      version: "2.3",
      date: "2026-10-31",
      title: "Markdown changelog",
      changes: [
        { mod: "Changelog", text: "The online changelog can now be a plain **Markdown** file (JSON still works), and every note can use **bold**, *italics*, `code` and links." }
      ]
    },
    {
      version: "2.2",
      date: "2026-10-30",
      title: "Kitty\'s pack",
      changes: [
        { mod: "Zheniya", text: "New, from Kitty\'s other pack: the zil call girl waits in the hall north of Anon\'s bar without Saendra\'s mission, and you can recruit her onto the ship." },
        { mod: "Pregnancy", text: "New, from Kitty\'s other pack: the mod menu shows a progress bar for each pregnancy, with +1 Hour, +1 Day, +3 Days, Birth, Pause and Clear. Fixed so the bars and Pause actually work on 0.9.167." },
        { mod: "Editor", text: "New, from Kitty\'s other pack: an Editor button on the main menu (after a game is loaded) for your character, stats, body, ships, perks, flags, the clock and Debug Mode." },
        { mod: "Steph Irson", text: "Steph now actually shows up east of the Merchant Deck lift, with her talk menu, recruiting and ship scenes (her scenes come from Kitty\'s other pack)." },
        { mod: "Crew Size", text: "New Bypass crew limit checkbox, so Fly stays available even when the crew doesn\'t fit." }
      ]
    },
    {
      version: "2.1",
      date: "2026-10-30",
      title: "Holo-Lock Chastity",
      changes: [
        { mod: "Holo-Lock Chastity", text: "New: Holo-Lock chastity belt and Holo-Lock chastity cage, sold by Aliss at Mi Amour on Tavros (3500 credits each). Wear one, then Inventory -> the device -> Interact to recolor it with holopaint, set a Codex PIN, cut a physical key (Key Items), or both." },
        { mod: "Holo-Lock Chastity", text: "Locked, the belt gives the game\'s own Vaginal Chastity effect (plus Anal Chastity with the optional rear shield), and the cage takes cock options out of the Masturbate menu. Locked devices can\'t be taken off. Forgot the PIN or lost the key? Aliss can release it, and the mod menu has an emergency release." },
        { mod: "Holo-Lock Chastity", text: "Cage update: while it\'s locked, the game\'s cock picker marks caged cocks as LOCKED IN CHASTITY (like a chastity-blocked pussy), \"a cock that fits\" checks find none, and a scene checker greys out other scene buttons that use your cock. Tail cocks and cockvines aren\'t caged, and a setting lets them stand in for generic cock scenes." }
      ]
    },
    {
      version: "2.0",
      date: "2026-10-30",
      title: "Virine",
      changes: [
        { mod: "Virine", text: "New: Virine medipen, a TamaniCorp virility booster sold by Lerris on Tavros next to Fertite+ (500 credits). Each shot raises your base virility by +0.5 (below 2.0), +0.25 (up to 5.0) or +0.1 (after that). It doesn\'t touch female fertility." },
        { mod: "Virine", text: "It also cures Firing Blanks and temporary infertility, like Fertite+. It needs a cock or tail cock; without one you keep the pen. Your current virility shows on its page in the mod menu." }
      ]
    },
    {
      version: "1.9",
      date: "2026-10-29",
      title: "TN Rename",
      changes: [
        { mod: "All mods", text: "Our mods now use TN names instead of KITTY ones (save flags, settings and hooks), so they no longer share save flag and setting names with Kitty\'s other mod pack." },
        { mod: "All mods", text: "Your existing saves and mod settings carry over automatically: old KITTY_ save flags and kitty settings are copied to the new names the first time they load. Nothing old is deleted." },
        { mod: "Android Mods", text: "The floating debug button is now called TN DEBUG." }
      ]
    },
    {
      version: "1.8",
      date: "2026-10-27",
      title: "Treetop Tattoo",
      changes: [
        { mod: "Treetop Tattoo Clarity", text: "Every button in Catalina's tattoo shop on Tavros now has a tooltip saying what it does, what it costs and why it's greyed out. Tattoo and Removal are now Get Tattoo and Remove Ink, and the design screen explains how to type a design and Preview it." },
        { mod: "Treetop Tattoo Clarity", text: "30 new tattoo spots (43 total): Shoulder, Right/Left Upper Arm, Right/Left Lower Arm, Right/Left Wrist, Arm Sleeves (both arms), Right/Left Arm Sleeve, Right/Left Palm, Ribs, Upper Back, Lower Back, Right/Left Thigh, Right/Left Knee, Right/Left Calf, Right/Left Ankle, Right/Left Foot, Wings, Tail, Flank (taurs), Cock and Balls. The old Arm spot is now Middle Arm (a ring around the elbow). The old Hand, Thigh, Leg and Foot spots stay, so each side can have its own design. Spots your body doesn\'t have are greyed out with the reason." },
        { mod: "Treetop Tattoo Clarity", text: "Your tattoos are now described at the end of the main Appearance text, not just in the Tattoos tab." },
        { mod: "Treetop Tattoo Clarity", text: "The spot list shows 12 spots per page with Prev Page and Next Page buttons, and the removal list does too. Feathered spots (body, arms, legs, tail, wings or balls) can't be inked, matching Catalina's own explanation that her nanobots only color skin, fur and scales. Avian legs are scaled below the knee, so their calves, ankles and feet can still be inked." },
        { mod: "Treetop Tattoo Clarity", text: "Fixes: the pubic spot no longer shows as a second Belly button (it's now Pubic Area, or Womb with a vagina), and New Ink after a removal works with exactly 1000 credits." }
      ]
    },
    {
      version: "1.7",
      date: "2026-10-26",
      title: "Shelly's family",
      changes: [
        { mod: "Shelly's Family", text: "New: once Shelly is cured (pink, red or blue), a Kids? button appears in her Talk menu (trust 10, affection 7+). She says yes as long as she can visit the kids in the Tavros nursery whenever the ship docks there, then stops taking Sterilex." },
        { mod: "Shelly's Family", text: "Make Love and She Rides can get her pregnant. She tells you at about two weeks, her sex scenes notice the bump, and she gets new pregnant busts (Lash/red and blue cures, in TN_ShellyFamilyBusts.js; pink keeps her egg-belly bust for now). Length (default 120 days) is in the mod menu." },
        { mod: "Shelly's Family", text: "She gives birth at the Tavros nursery. At Tavros her crew button is greyed out: Milking Station, Nursery Cafeteria or Educational Center every 15 minutes, and your nursery Bedroom from 22:00 to 06:00, where you can sleep with her." },
        { mod: "Azra's Family", text: "When Azra and Shelly both have kids and are in the same nursery room, you get shared scenes for the two moms, and at night they share your bed (Sleep With Them)." }
      ]
    },
    {
      version: "1.6",
      date: "2026-10-25",
      title: "Azra's family",
      changes: [
        { mod: "Azra's Family", text: "New: Azra's Children? answer (when you talk about being her stud) now says yes, as long as she can visit the kids in the Tavros nursery whenever the ship docks there. Already her stud? Ask her from the new Children? button in her menu." },
        { mod: "Azra's Family", text: "Azra can get pregnant from Rawdogging, the morning-after bed scene and her expedition creampies. She tells you at about two weeks, and her sex scenes switch to the pregnancy lines Fenoxo already wrote." },
        { mod: "Azra's Family", text: "New pregnant Azra busts in TN_AzraFamilyBusts.js: armor, SteeleTech jumpsuit and nude (edited Adjatha art). Pregnancy length (default 120 days) and a bust option are in the mod menu." },
        { mod: "Azra's Family", text: "She gives birth at the Tavros nursery and your children appear there. Her Family button shows the pregnancy, and lets you pause or resume trying." },
        { mod: "Azra's Family", text: "While the ship is docked at Tavros, her crew button is greyed out. Every 15 minutes she's in the Milking Station, the Nursery Cafeteria or the Educational Center, and from 22:00 to 06:00 she sleeps in your nursery Bedroom, where you can sleep with her." }
      ]
    },
    {
      version: "1.5",
      date: "2026-10-25",
      title: "Shelly's cure and Lessau's chimera",
      changes: [
        { mod: "Shelly Cure Quest", text: "New: cure Shelly of her endless Ovilium eggs. Start from her Cure? talk option (5+ trust), then pick a doctor: Dr. Lash on Tarkus or Dr. Lessau on Uveto." },
        { mod: "Shelly Cure Quest", text: "Dr. Lash route: convince Shelly with the right reasons (save first, you can fail), then pay 50k for a permanent cure. She may ask Steele to be sterilized too, which gives the Perma-Sterile perk." },
        { mod: "Shelly Cure Quest", text: "Dr. Lessau route: collect one of each small egg colour from Shelly's Assist (brightly-colored, pink, blue and white), gather her samples, and let her choose the pink, red or blue cure." },
        { mod: "Shelly Cure Quest", text: "New setting in the mod menu: whether Dr. Lash's sterilization also removes Steele's genitals (on by default)." },
        { mod: "Shelly Cure Quest", text: "Once she's cured, her cabin Sex menu opens: First Time, then Make Love (affection 5+), She Rides, Eat Her Out, Her Mouth and Grind, each followed by a short nap together." },
        { mod: "Shelly Cure Quest", text: "Every scene has bipedal, taur and naga versions, supports herms, cockvines and cunt-snakes, and changes with the cure she took." },
        { mod: "Shelly Cure Quest", text: "New cured busts for Shelly, normal and nude, in TN_ShellyCureBusts.js. Red uses the Lash art. Your own custom bust art for Shelly is left alone." },
        { mod: "Chimerune", text: "New: Chimerune pill, sold by Dr. Lessau on Uveto. It turns Steele into Lessau's own chimera: white fur, lion head, ears and clawed arms, a long orange mane and mantle, a second pair of arms, a black-scaled naga tail, black bull horns, white feathered wings and glowing amber feline eyes." },
        { mod: "Chimerune", text: "Below the waist: a long, flexible tongue, a flared, barb-ringed horse cock in a genital slit, and naleen pussies. Up to 3 changes per pill." },
        { mod: "Chimerune", text: "A fully changed Steele is now called a chimera, and new cocks grown later come in equine. The extra arms are the Four-Armed perk and can be skipped or removed from the mod menu." }
      ]
    },
    {
      version: "1.4",
      date: "2026-10-21",
      title: "Birds, boards and quality of life",
      changes: [
        { mod: "Phoenix & Thunderbird", text: "New: Ember Seed (phoenix) and Storm Seed (thunderbird) avian transformatives. Both are sold by Jade on Tavros; Dr. Lessau on Uveto also sells the Ember Seed." },
        { mod: "Phoenix & Thunderbird", text: "New perks: Pyre Veins (immune to Uveto's cold, +25% burning resistance) and Stormborn (+25% electric resistance)." },
        { mod: "Phoenix & Thunderbird", text: "New combat abilities: Phoenix Flare (fire damage, can set foes ablaze) and Thunderclap (electric damage, can paralyze). These need the main.js combat patch." },
        { mod: "Phoenix & Thunderbird", text: "Phoenix Rebirth: once per fight, rise from the ashes at 50% HP when your HP hits 0, in an explosion that sets every enemy ablaze." },
        { mod: "Phoenix & Thunderbird", text: "Both seeds give feathered avian ears, avian genitals (red for phoenix, blue for thunderbird) and a flat chest (pink or blue nipples). Chest changes can be switched off in the mod menu." },
        { mod: "Phoenix & Thunderbird", text: "Secret species names: with enough avian traits, the game calls you a phoenix (Pyre Veins) or a thunderbird (Stormborn), like it does for griffins." },
        { mod: "Holoboard", text: "New: Anno's Holoboard, a refurbished hoverboard coated in her own invention, holopaint. Recolor it any time with Interact; turn the projector off for bare steel. Works as a real hoverboard." },
        { mod: "Holoboard", text: "Sold in Anno's shop (outpost or crew) for the same price Shekka charges for a pink board, thanks to Steele's permanent half-off discount. Anno shows it off the first time you visit." },
        { mod: "Draconilum", text: "Now grows frilled dragon ears, and Reptilum's changes no longer turn them back into lizard ears." },
        { mod: "Gryphonix", text: "Gryphon ears are now properly feathered." },
        { mod: "Draconilum / Gryphonix", text: "Fixed: opening Jade's shop crashed with \"e is not a constructor\"." },
        { mod: "Draconilum / Gryphonix / Lane Detox Weights", text: "Fixed: their on/off switches in the mod menu now work." },
        { mod: "Android Mod Menu", text: "The mods panel can always be closed: tap outside it, tap Android Mods again, or press Back. The Close button stays visible while scrolling." },
        { mod: "Wiki Browser", text: "The Wiki button moved to a new Info section in the main menu sidebar. Android Back now closes the wiki." },
        { mod: "Changelog", text: "New: this changelog, with the mod version shown in the Info section." }
      ]
    }
  ];
  // ===========================================================================

  var TAG = "[Changelog]";
  var CACHE_KEY = "tn.changelog.remote.v1";
  var SEEN_KEY = "tn.changelog.seen.v1";
  var remote = null;   // { latest, versions } once downloaded (or from cache)

  function debug(msg) {
    try { console.log(TAG, msg); } catch (e) {}
    try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog(TAG + " " + msg); } catch (e) {}
  }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // Compares "1.4" vs "1.10" numerically. Returns >0 if a is newer.
  function compareVersions(a, b) {
    var pa = String(a).split(/[.\-]/), pb = String(b).split(/[.\-]/);
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var x = parseInt(pa[i] || "0", 10) || 0, y = parseInt(pb[i] || "0", 10) || 0;
      if (x !== y) return x - y;
    }
    return 0;
  }
  function label(v) { return "Modv" + v; }

  function versions() {
    return remote && Array.isArray(remote.versions) && remote.versions.length ? remote.versions : CHANGELOG;
  }
  function latestVersion() {
    var v = remote && remote.latest ? remote.latest : (versions()[0] && versions()[0].version);
    return v || MOD_VERSION;
  }
  function updateAvailable() {
    return compareVersions(latestVersion(), MOD_VERSION) > 0;
  }
  function unseen() {
    return load(SEEN_KEY) !== latestVersion();
  }

  // ---------------------------------------------------------------------------
  // Remote changelog (optional)
  // ---------------------------------------------------------------------------
  function validRemote(data) {
    return data && Array.isArray(data.versions) && data.versions.length > 0 && data.versions.every(function (v) {
      return v && v.version && Array.isArray(v.changes);
    });
  }

  // github.com/<you>/<repo>/blob/<branch>/<path> -> raw.githubusercontent.com/...
  function rawUrl(url) {
    var m = /^https?:\/\/github\.com\/([^\/]+)\/([^\/]+)\/blob\/(.+)$/i.exec(url);
    return m ? "https://raw.githubusercontent.com/" + m[1] + "/" + m[2] + "/" + m[3] : url;
  }

  // Strips Markdown marks from short labels (version headings, mod tags).
  function plain(s) {
    return String(s).replace(/\\([\\`*_~\[\]()#])/g, "$1").replace(/[*_`~]/g, "").replace(/\s+/g, " ").trim();
  }

  // Reads a Markdown changelog into the same shape as CHANGELOG:
  //   { latest, versions: [ { version, date, title, notes, changes: [ { mod, text } ] } ] }
  function parseMarkdown(md) {
    var VERSION_RE = /^(?:modv|version\s*|v)?\s*\[?\s*(\d+(?:\.\d+)*[a-z]?)\s*\]?(?=$|[\s\-\u2013\u2014:(|])\s*(.*)$/i;
    var DATE_RE = /\(?\s*(\d{4}-\d{2}-\d{2})\s*\)?/;
    var out = { latest: "", versions: [] };
    var cur = null, item = null, para = null, group = "", inComment = false;
    String(md).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n").forEach(function (line) {
      // HTML comments: <!-- latest: 2.3 --> sets the latest version; the rest is ignored.
      if (inComment) {
        if (line.indexOf("-->") === -1) return;
        line = line.slice(line.indexOf("-->") + 3);
        inComment = false;
      }
      line = line.replace(/<!--([\s\S]*?)-->/g, function (m, body) {
        var lm = /^\s*latest\s*:\s*(?:modv|v)?\s*([\w.\-]+)\s*$/i.exec(body);
        if (lm) out.latest = lm[1];
        return "";
      });
      if (line.indexOf("<!--") !== -1) { line = line.slice(0, line.indexOf("<!--")); inComment = true; }

      var blank = /^\s*$/.test(line);
      if (blank) { item = null; para = null; return; }

      var lm = /^\s*[*_]*\s*latest\s*[*_]*\s*:\s*[*_]*\s*(?:modv|v)?\s*(\d+(?:\.\d+)*[a-z]?)[*_]*\s*$/i.exec(line);
      if (lm) { out.latest = lm[1]; return; }

      var h = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
      if (h) {
        item = null; para = null;
        var level = h[1].length, text = plain(h[2]);
        var vm = level >= 2 && level <= 3 ? VERSION_RE.exec(text) : null;
        if (vm) {
          var rest = vm[2], dm = DATE_RE.exec(rest), date = "";
          if (dm) { date = dm[1]; rest = rest.replace(dm[0], " "); }
          cur = { version: vm[1], date: date, title: rest.replace(/^[\s\-\u2013\u2014:|]+|[\s\-\u2013\u2014:|]+$/g, ""), notes: [], changes: [] };
          out.versions.push(cur);
          group = "";
        } else if (cur && level >= 3) {
          group = text;
        }
        return;
      }
      if (!cur) return;   // intro text above the first version is not shown

      if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { item = null; para = null; return; }   // --- rule

      if (!cur.date && !cur.changes.length && !cur.notes.length) {
        var dl = /^\s*[*_]*(?:date\s*:\s*)?[*_]*\s*(\d{4}-\d{2}-\d{2})\s*[*_]*\s*$/i.exec(line);
        if (dl) { cur.date = dl[1]; return; }
      }

      var b = /^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line);
      if (b) {
        para = null;
        if (b[1].replace(/\t/g, "    ").length >= 2 && item) {   // sub-point of the current bullet
          item.text += "\n\u2022 " + b[2].trim();
          return;
        }
        var text2 = b[2].trim(), mod = group;
        var tag = /^(?:\*\*|__)([^*_\n]+?)(?::(?:\*\*|__)|(?:\*\*|__):)\s*(.*)$/.exec(text2);
        if (tag) { mod = plain(tag[1]); text2 = tag[2]; }
        item = { mod: mod, text: text2 };
        cur.changes.push(item);
        return;
      }

      var t = line.trim().replace(/^>\s?/, "");
      if (item) { item.text += "\n" + t; return; }   // continues the bullet above
      if (para !== null) { cur.notes[cur.notes.length - 1] += "\n" + t; return; }
      cur.notes.push(t);
      para = t;
    });
    out.versions.forEach(function (v) { if (!v.notes.length) delete v.notes; if (!v.title) delete v.title; if (!v.date) delete v.date; });
    if (!out.latest && out.versions[0]) out.latest = out.versions[0].version;
    return out;
  }

  // JSON if it looks like JSON, otherwise Markdown.
  function parseRemote(body) {
    var text = String(body).replace(/^\uFEFF/, "");
    if (/^\s*[{\[]/.test(text)) return JSON.parse(text);
    return parseMarkdown(text);
  }
  function loadCachedRemote() {
    try {
      var cached = JSON.parse(load(CACHE_KEY) || "null");
      if (validRemote(cached)) { remote = cached; debug("using cached online changelog"); }
    } catch (e) {}
  }
  function fetchRemote() {
    if (!REMOTE_URL || typeof fetch !== "function") return;
    var base = rawUrl(REMOTE_URL.trim());
    var url = base + (base.indexOf("?") === -1 ? "?" : "&") + "t=" + Date.now();
    fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (body) {
      var data = parseRemote(body);
      if (!validRemote(data)) throw new Error("no versions found (check the ## version headings)");
      remote = data;
      store(CACHE_KEY, JSON.stringify(data));
      debug("online changelog loaded (latest " + latestVersion() + ")");
      refreshButton();
    }).catch(function (e) {
      debug("online changelog unavailable (" + e.message + "); using " + (remote ? "cached" : "bundled") + " notes");
    });
  }

  // ---------------------------------------------------------------------------
  // Inline Markdown -> safe HTML
  // ---------------------------------------------------------------------------
  // Everything is escaped first, so HTML in the notes shows as text. Only the
  // marks below become tags, and links must be http(s).
  function emphasis(s) {
    return s
      .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^\w])__(?=\S)([\s\S]*?\S)__(?!\w)/g, "$1<strong>$2</strong>")
      .replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<del>$1</del>")
      .replace(/(^|[^\w*])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![\w*])/g, "$1<em>$2</em>")
      .replace(/(^|[^\w])_(?=[^\s_])([^_\n]*?[^\s_])_(?!\w)/g, "$1<em>$2</em>");
  }
  function linkTag(href, inner) {
    href = String(href).replace(/&amp;/g, "&");
    if (!/^https?:\/\//i.test(href)) return null;
    return '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + inner + "</a>";
  }
  function md(text) {
    var tokens = [];
    function keep(html) { tokens.push(html); return "\u0000" + (tokens.length - 1) + "\u0000"; }
    var s = esc(text);
    s = s.replace(/\\([\\`*_~\[\]()#+\-.!>])/g, function (m, c) { return keep(c); });      // \* etc.
    s = s.replace(/`([^`\n]+)`/g, function (m, c) { return keep("<code>" + c + "</code>"); });
    s = s.replace(/\[([^\]\n]+)\]\(\s*([^)\s]+)\s*\)/g, function (m, t, u) {
      var a = linkTag(u, emphasis(t));
      return a ? keep(a) : m;
    });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<()]*[^\s<().,;:!?'"])/g, function (m, pre, u) {   // bare links
      var a = linkTag(u, u);
      return a ? pre + keep(a) : m;
    });
    s = emphasis(s);
    for (var i = 0; i < 4 && s.indexOf("\u0000") !== -1; i++) {
      s = s.replace(/\u0000(\d+)\u0000/g, function (m, n) { return tokens[+n]; });
    }
    return s;
  }

  // ---------------------------------------------------------------------------
  // Viewer
  // ---------------------------------------------------------------------------
  function ensureStyle() {
    if (document.getElementById("tnChangelogStyle")) return;
    var st = document.createElement("style");
    st.id = "tnChangelogStyle";
    st.textContent =
      "#tnChangelog{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:rgba(10,14,22,.55);}" +
      "#tnChangelogPanel{width:min(92vw,760px);max-height:86vh;overflow:auto;background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);" +
      "border-radius:.5em;box-shadow:0 .4em 1.2em rgba(0,0,0,.45);font-family:Lato,sans-serif;}" +
      "#tnChangelogHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:.8em;" +
      "padding:.8em 1em;background:var(--foregroundColorB,#2C3649);border-bottom:.15em solid var(--highlightColor,#8D31B0);}" +
      "#tnChangelogHead h2{margin:0;font-size:1.3em;}" +
      "#tnChangelogHead .ver{font-size:.85em;opacity:.85;font-weight:normal;margin-left:.5em;}" +
      "#tnChangelogHead button{border:0;border-radius:.3125em;padding:.55em 1em;background:var(--highlightColor,#8D31B0);color:#fff;font:inherit;font-weight:bold;cursor:pointer;}" +
      "#tnChangelogBody{padding:.4em 1.1em 1.2em;}" +
      ".kcl-update{margin:.8em 0 0;padding:.7em .9em;border-radius:.35em;background:var(--foregroundColorA,#333E52);border-left:.3em solid var(--focusColor,#00F5EF);}" +
      ".kcl-version{margin-top:1.1em;}" +
      ".kcl-version h3{margin:0 0 .2em;font-size:1.1em;}" +
      ".kcl-version .meta{font-size:.85em;opacity:.8;margin-bottom:.5em;}" +
      ".kcl-version ul{margin:.3em 0 0;padding-left:1.2em;}" +
      ".kcl-version li{margin:.35em 0;line-height:1.35;white-space:pre-line;}" +
      ".kcl-notes{margin:.3em 0 .5em;line-height:1.4;white-space:pre-line;}" +
      "#tnChangelogBody a{color:var(--focusColor,#9fe8ff);text-decoration:underline;}" +
      "#tnChangelogBody code{font-family:monospace;font-size:.92em;padding:.05em .3em;border-radius:.25em;background:rgba(0,0,0,.25);}" +
      ".kcl-mod{font-weight:bold;color:var(--focusColor,#9fe8ff);}" +
      ".kcl-installed{font-size:.75em;padding:.1em .45em;margin-left:.4em;border-radius:.3em;background:var(--highlightColor,#8D31B0);vertical-align:middle;}" +
      ".kcl-new{color:#ffd166;font-weight:bold;}";
    document.head.appendChild(st);
  }

  function closeViewer() {
    var el = document.getElementById("tnChangelog");
    if (el) el.remove();
  }

  function openViewer() {
    ensureStyle();
    closeViewer();
    var html = '<div id="tnChangelogPanel" role="dialog" aria-label="Changelog">' +
      '<div id="tnChangelogHead"><h2>Changelog<span class="ver">Installed: ' + esc(label(MOD_VERSION)) + '</span></h2>' +
      '<button type="button" data-kcl="close">Close ✕</button></div><div id="tnChangelogBody">';
    if (updateAvailable()) {
      html += '<div class="kcl-update"><b>' + esc(label(latestVersion())) + ' is available.</b> You have ' + esc(label(MOD_VERSION)) +
        '. The notes below include changes that aren’t in your build yet.</div>';
    }
    versions().forEach(function (v) {
      var isInstalled = compareVersions(v.version, MOD_VERSION) === 0;
      html += '<section class="kcl-version"><h3>' + esc(label(v.version)) + (v.title ? " — " + esc(v.title) : "") +
        (isInstalled ? '<span class="kcl-installed">Installed</span>' : "") + "</h3>";
      if (v.date) html += '<div class="meta">' + esc(v.date) + "</div>";
      (Array.isArray(v.notes) ? v.notes : v.notes ? [v.notes] : []).forEach(function (p) {
        html += '<p class="kcl-notes">' + md(p) + "</p>";
      });
      if (v.changes && v.changes.length) {
        html += "<ul>";
        v.changes.forEach(function (c) {
          if (typeof c === "string") c = { text: c };
          html += "<li>" + (c.mod ? '<span class="kcl-mod">' + esc(c.mod) + ":</span> " : "") + md(c.text) + "</li>";
        });
        html += "</ul>";
      }
      html += "</section>";
    });
    html += "</div></div>";
    var root = document.createElement("div");
    root.id = "tnChangelog";
    root.innerHTML = html;
    // Close: button, tap outside the panel, Escape (Android Back handled below).
    root.addEventListener("click", function (e) {
      if (e.target === root || (e.target.getAttribute && e.target.getAttribute("data-kcl") === "close")) closeViewer();
    });
    root.addEventListener("keydown", function (e) { if (e.key === "Escape") closeViewer(); });
    document.body.appendChild(root);
    store(SEEN_KEY, latestVersion());
    refreshButton();
  }

  document.addEventListener("backbutton", function (e) {
    if (!document.getElementById("tnChangelog")) return;
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
    closeViewer();
  }, true);

  // ---------------------------------------------------------------------------
  // Info section button (shared with the Wiki Browser)
  // ---------------------------------------------------------------------------
  var BUTTON = {
    id: "changelog",
    order: 20,
    title: "See what changed in this mod version.",
    label: function () {
      var text = "Changelog <span style=\"opacity:.8;font-weight:normal\">(" + esc(label(MOD_VERSION)) + ")</span>";
      if (updateAvailable()) text += ' <span class="kcl-new">⬆</span>';
      else if (unseen()) text += ' <span class="kcl-new">NEW</span>';
      return text;
    },
    onClick: openViewer
  };
  function refreshButton() {
    ensureStyle();
    if (window.tnInfo && typeof window.tnInfo.refresh === "function") window.tnInfo.refresh();
  }
  function registerButton() {
    ensureStyle();
    if (window.tnInfo && typeof window.tnInfo.addButton === "function") {
      window.tnInfo.addButton(BUTTON);
    } else {
      // The Wiki Browser (which owns the Info section) hasn't loaded yet: queue it.
      window.tnInfo = window.tnInfo || {};
      (window.tnInfo.pending = window.tnInfo.pending || []).push(BUTTON);
    }
  }

  window.TnChangelog = {
    version: MOD_VERSION,
    label: label(MOD_VERSION),
    open: openViewer,
    latest: latestVersion,
    updateAvailable: updateAvailable,
    parseMarkdown: parseMarkdown,   // for testing a .md file from the console
    refreshOnline: fetchRemote
  };

  loadCachedRemote();
  registerButton();
  fetchRemote();
  debug("loaded (" + label(MOD_VERSION) + ")");
})();
