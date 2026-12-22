/*
 * TN_Changelog_v3.4.js — in-game changelog for the TN mod pack (TiTS Android build)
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
 * INSTALL: this file must be listed in mods/enabled.txt (after WikiBrowser_v3.3.js is
 * fine; load order doesn't matter). If it isn't listed, the patcher skips it and
 * the Changelog button never appears in the Info section.
 */
(function () {
  "use strict";
  if (window.TnChangelog) return;

  // ===========================================================================
  //  EDIT HERE
  // ===========================================================================
  var MOD_VERSION = "3.4";   // the version of THIS build (shown as Modv3.4)

  // Optional: a hosted Markdown (or JSON) changelog, e.g.
  //   "https://raw.githubusercontent.com/<you>/<repo>/main/changelog.md"
  // A normal github.com/<you>/<repo>/blob/... link works too (it's turned into
  // the raw link). Leave empty to use only the bundled list below.
  var REMOTE_URL = "https://raw.githubusercontent.com/Techy-Nature/NestPatcher/main/changelog.md";

  var CHANGELOG = [
    {
      version: "3.4",
      date: "2026-12-22",
      title: "Mod libraries, Jade's Specials, Insanity & Plurapack and a Core folder",
      changes: [
        { mod: "Mod libraries", text: "New, for modders. Five library mods hold machinery that content mods keep re-building: **TN_Events** (one `.mod` that owns common game hooks, offered as events: Appearance text, combat start/win/loss, sleep (once a night), wake-up scenes queued for the next main menu, flight arrival, Jade's Buy list and one reserved button in her menu, and button locks), **TN_Items** (save-safe custom consumables and wearables, plus a vendor catalog: series, then entry, then a small shop), **TN_BodyTF** (body transformation from data: 19 part kinds through the game's own TF locks, a few changes per step, snapshot and revert, fur and scale markings), **TN_Mind** (a per-save meter with milestones and push-back, an inner voice that comments by stage, choice locks that never block exits, and end states: a warning scene, a final form with exact undo, a takeover bad end) and **TN_MenuKit** (settings rows that stay next to their labels). They have no menu entries and do nothing until a mod uses them; every name, flag and line of text comes from that mod. Guide: `MOD-LIBRARIES.md`. Files: `TN_Events_v3.4.mod` + `TN_Events_v3.4.js`, `TN_MenuKit_v3.4.js`, `TN_Items_v3.4.js`, `TN_BodyTF_v3.4.js`, `TN_Mind_v3.4.js`, plus `enabled.txt`." },
        { mod: "Jade's Specials", text: "New. Jade on Tavros gets a **Specials** button beside **Buy**, and the transformatives from our mods move there out of her Buy list: pick a series (Mammals, Birds, Dragons, Extra limbs), then an item, then buy it from a small shop. That covers the items from Badger, Chocolate Bear Cake, Four Arms, Nighthawk, Phoenix & Thunderbird, Draconilum, Gryphonix and the three Quad pop mods; their prices and effects don't change. Without TN_Events and TN_Items they go back into her Buy list. File: `TN_JadeCatalog_v3.3.js`. Now `TN_PhoenixThunderbird_v3.3.js` (delete `v3.2.js`), `TN_Draconilum_v3.3.mod`, `TN_Gryphonix_v3.3.mod` and `TN_QuadWingPop_v3.3.mod` (delete their `v2.4.mod`), `TN_QuadBatPop_v3.3.mod` and `TN_QuadDracoPop_v3.3.mod` (delete their `v2.8.mod`); Badger, Bear Cake, Four Arms and Nighthawk keep their names." },
        { mod: "Mod items", text: "The items our mods add (19 kinds, among them FreshStart wipes, the Femme Former, Virine, the Chimerune pill, Cumpressionine, the Dryad Seed and Heloith Honeyfruit) now save through TN_Items, so saves holding them load as before. Where they're sold doesn't change. Now `TN_CleanWipes_v3.3.js` (delete `v3.1.js`), `TN_FemmeFormer_v3.3.js` (delete `v3.0.js`), `TN_Virine_v3.3.mod` and `TN_Chimerune_v3.3.mod` (delete their `v2.4.mod`); the others keep their names." },
        { mod: "Settings pages", text: "42 settings pages in Options > **Android Mods** / **TN Mod Settings** show checkboxes and drop-downs next to their labels, in place of On/Off buttons that all landed in one row at the bottom. Your settings stay as they were. Buttons that do something (testing buttons, **Send everyone home**, **Make dzaan pussies human** and the like) stay buttons. Without TN_MenuKit the old buttons come back. Copy the updated files (same names)." },
        { mod: "Mod hooks", text: "Goopleroozer, Wild Double Dick, Nude Player Image, Nursery IVF, Scene Text Saver and Flashback Visor hook menus and fights through TN_Events instead of each wrapping the game's code on its own. Nothing looks different. Now `TN_Goopleroozer_v3.3.js` and `TN_WildDoubleDick_v3.3.js` (delete their `v3.2.js`)." },
        { mod: "Insanity & Plurapack", text: "New. An insanity meter (0 to 100) built on TN_Mind. Lost fights, losing the Phoenix, pregnancies from lost fights, the ZilTraps on Penny's Oxonium job, Azra's captors, Tarkus and the Myrellion nuke raise it. Mitch's **Coping** sessions on Canadia Station (venting, 5-5-7 and box breathing, grounding, visualization, CBT, then DBT), real food, sex with aftercare before a long sleep and two weeks of maternity leave with Briget lower it. At 50 PTSD flashbacks, at 70 depression, sleep paralysis and the Dark PTSD Brain (crewmates notice), at 88 a headmate forms, at 95 DID lost time on the ship. **Plurapack** in Codex > Extras lists headmates by role, with logos, colours, names, fun and triggers, and lets you request where the next front goes. Up to ten headmates; the eleventh is a bad end. An **INS** bar sits beside TAINT in the left stat panel, paired like PHY | INT. Headmate names come from Neston's lists. Settings for the stat row, headmate names, voices, flashbacks, lost time, colours and testing. Guide: INSANITY.md." },
        { mod: "Preferences Addition", text: "New. Dane is into women only: Steele with no cock, a pussy, breasts of A-cup or more and femininity 62 or higher. Anyone else is a friend to him, never a lover. At the Zheng Shi bar, **Flirt** and **Please Him** get a friendly no from Dane and then **Wingman**, where he helps Steele pick up somebody else. On your ship, crew **Sex** gets his no once and then greys out, **Changed Mind** gets \"you did us both a favor\", **Bet** in Spar greys out and Dane's Pups' **Pups?** greys out. Losing to him in the Mhen'ga probe fight ends without sex (the quest log reads \"Did not engage\"), and at Halloween a herm's **Your Vagina** greys out. Sex, flags and pregnancies you already have with him stay as they are. When Steele's body changes to his type, everything opens again. Settings (switch, Mhen'ga and Halloween): Options > **Android Mods** / **TN Mod Settings** > **Preferences Addition**. Crew gates need TN_Events. Guide: `PREFERENCES-ADDITION.md`. Files: `TN_PreferencesAddition_v3.4.mod` + `TN_PreferencesAddition_v3.4.js`, plus `enabled.txt`." },
        { mod: "Kaede Watches", text: "New, from a player's suggestion. **Like to Watch?** joins Fuck Them, Service Kaede and Watch wherever Anno and Kaede offer a threesome (Steele Tech on Tarkus, Anon's bar on Tavros, Kaede's room on Canadia Station): Steele fucks Anno while Kaede watches from a chair. The scene changes with Steele's personality (nice, mischievous or hard), with Huskar Anno, and with Anno pregnant (Anno's Pups, where the pups are Steele's). Needs a cock that fits Anno, or a hardlight strap-on. With a cock Steele finishes in her, so Anno's Pups can get her pregnant if she's off Sterilex. Settings (button, Steele's tone, strap-on): Options > **Android Mods** / **TN Mod Settings** > **Kaede Watches**. Guide: `KAEDE-WATCHES.md`. Files: `TN_KaedeWatches_v3.4.mod` + `TN_KaedeWatches_v3.4.js`, plus `enabled.txt`." },
        { mod: "Mod lists", text: "The five mod libraries (TN_Events, TN_MenuKit, TN_Items, TN_BodyTF, TN_Mind) and Mod Settings Search are now **Core**: always on and always loaded first, in their set order. In the mod list when the game starts, the patcher's **Mods** tab and the Android app's Mods tab they show ticked and greyed out with a **Core** tag, so they can't be unticked by mistake, and an `enabled.txt` that leaves them out or puts `#` in front of them still loads them. The list when the game starts also gets a search box like the one in TN Mod Settings (every word you type has to match a mod's name or the description at the top of its files; matches are highlighted), and a **Show unticked** button (also on the patcher's and the Android app's Mods tabs) that shows only the mods that aren't ticked. No mod files change: it comes with the next NestPatcher build (rebuild the game or reinstall the mod list with it)." },
        { mod: "Longer scenes", text: "Short sex scenes in our own mods are now at least seven paragraphs on every branch, with more build-up, touch and afterglow, and each one keeps its taur, naga, herm, personality and pregnancy variations. **Overqueen** (Let Her in the morning, Breed Her, Double Dick), **Steele Leads** (Have Her Kneel in the shower), **Bianca Extras** (anal on the ship), **Estallia's Court** (Her Tongue), **Goopleroozer** (Play), **Olympia's Loyalty** (Test It), **Roo** (oral, quickie, nursing, shower, milky titfuck, boob play, Roo Rider, both 69s, both wall scenes, Help Her, and the Fetina cowgirl and trib), **Syri's Pussy** (Fuck Her Pussy, She Rides You, Scissor), **Snake Collars** (the Blue Viper's Her Tongue, Breed Her and Double Dick), **Self Clone** (coil and seed), **Wild Double Dick**, **Dane** (Saendra's first futa night on the Dicksprout, and losing a spar bet) and **Shelly's Cure** (Make Love, She Rides, Eat Her Out, Her Mouth, Grind, Double Dick). Same file names: copy the changed files over and repatch." },
        { mod: "Core folder", text: "The six Core mods (the five mod libraries and Mod Settings Search) now live in their own **CORE** folder inside the mods folder, so copying mods over can't leave two copies of one side by side. Any copy of a Core mod still in the main folder (the same file, an older version, or a name like `TN_Events_v3.3 (1).js`) is left out, and the patcher's log, its **Mods** tab, the Android app's Mods tab and the mod list when the game starts each name it so you can delete it. Desktop builds carry the folder as `nestmods/CORE`. `enabled.txt` no longer lists the Core mods, since they always load first. Comes with NestPatcher 2.6, the Android app 1.6 and the Termux script 2.1 (now `NestPatcher_TiTS_Android_v2.1.js`). In `nestmods`, delete `TN_Events_v3.3.mod`, `TN_Events_v3.3.js`, `TN_MenuKit_v3.3.js`, `TN_Items_v3.3.js`, `TN_BodyTF_v3.3.js`, `TN_Mind_v3.3.js` and `TN_ModSettingsSearch_v3.3.js`, then copy the `CORE` folder and `enabled.txt`." },
        { mod: "Steph Irson", text: "Steph's Mutations talk and looks now follow the picture the game shows for her. From her second picture (after the Gray Goo episode on Tarkus) she has only her cat ears. From her fourth (after the Nyrea episode on Myrellion) she has gray lips and eyes and a silver-gray pussy. The cockvine tail shows from her fifth picture: it latches on at the end of the Nyrea episode, but you first see it in the Uveto one. With Gats' art in the Gallery her picture stops at the fourth, so the tail doesn't show there. Her bigger, milky chest comes only from the New Texas episode, and only if Steele watched it, since that episode is optional; before, the Myrellion and Uveto episodes gave her the New Texas chest too, and the gray came with the ears. The Mutations talk lists only what she has and tells where each change came from, and her Tribbing and 69 scenes, Snake & Vine, Appearance and Crew Party lines follow the same rules. Files: `StephIrson_v3.3.js` and `TN_CrewParty_v3.3.js` (same names)." },
        { mod: "Changelog", text: "Shows Modv3.4 as installed. Now `TN_Changelog_v3.4.js`; delete `TN_Changelog_v3.3.js`. The seven Core files are now `_v3.4` too (`TN_Events_v3.4.mod`, `TN_Events_v3.4.js`, `TN_MenuKit_v3.4.js`, `TN_Items_v3.4.js`, `TN_BodyTF_v3.4.js`, `TN_Mind_v3.4.js` and `TN_ModSettingsSearch_v3.4.js`): in `nestmods/CORE`, delete their `_v3.3` files, then copy the `CORE` folder and `enabled.txt`. Insanity & Plurapack, Preferences Addition and Kaede Watches are `_v3.4` too: in `nestmods`, delete `TN_Insanity_v3.3.mod`, `TN_Insanity_v3.3.js`, `TN_InsanityText_v3.3.js`, `TN_InsanityNames_v3.3.js`, `TN_PreferencesAddition_v3.3.mod`, `TN_PreferencesAddition_v3.3.js`, `TN_KaedeWatches_v3.3.mod` and `TN_KaedeWatches_v3.3.js`, then copy their `_v3.4` files." }
      ]
    },
    {
      version: "3.3",
      date: "2026-12-13",
      title: "Anno's Dick, crew families, Estallia's Court, new transformations and save-load fixes",
      changes: [
        { mod: "Anno's Dick", text: "New. Once you've slept with Anno, **Add a Dick?** in her crew menu has her brew an ausar-spec treatment, and she comes back with a red, tapered, knotted cock and balls. Her Sex menu gets **Her Dick**, with **Give Bone** (she gives Steele a \"bone\", first orally, then knotting Steele's pussy or ass) and a **Walk Me** shortcut into the game's own petplay, which already had lines for her having one. Three edited pictures (uniform with a bulge, nude, and collar and leash) show while she has it, or pick **Game art** on its settings page. The collar picture only shows while Anno is the only one on screen, so Kase's Anno threesome shows her plain nude picture. **Remove Dick** in her crew menu undoes it; press it before you remove the mod. Settings: Options > **Android Mods** / **TN Mod Settings** > **Anno's Dick**. Guide: `ANNO-DICK.md`. Files: `TN_AnnoDick_v3.3.mod` + `TN_AnnoDick_v3.3.js`." },
        { mod: "Anno & Bianca", text: "Anno's dick in all four scenes while she has one (Anno's Dick). In **Fluff Sandwich** she feeds it to Steele, and when Steele has no cock she fucks Steele's pussy on her turn. In **Stack 'Em** and **Double Stack** it's trapped between her belly and Bianca's, or with no cock on Steele she takes turns with both pussies. In **Daisy Chain** Kase sucks it, or she takes Steele's ass while Steele rides Kase. Bianca and Kase each react the first time. Without Anno's Dick the scenes read as before. Now `TN_AnnoBianca_v3.3.js`; delete `TN_AnnoBianca_v3.2.js`." },
        { mod: "Dryad Seed", text: "New. Kelly at the Xenogen outpost on Mhen'ga sells the **Dryad Seed** (1,500 credits), and her Shop button is open from your first visit. Like the Amber Seed, each seed makes 1 to 4 changes, a stage at a time, toward the look of the femme Venus Pitchers. Stage 1: smooth pale-green plant skin, leaf hair, green eyes and a softer face. Stage 2: wider hips, breasts up to E, dark green nipples, viridian lips, and a pussy if Steele has none. Stage 3: an orchid in the hair, sap milk and cum, nectar girlcum and Venus Pitcher cocks. Stage 4: flowering vines on the arms, flower pussies, fruity girlcum and cum, and sap-amber eyes. Stage 4 also sheds other races' parts: wings, horns, tails, antennae and gills drop away, taloned, hooved, taur and naga lower bodies become two human-shaped legs, and the face, ears and tongue become human-shaped, so Steele reads as a **dryad** at the end. It never adds or removes a cock. **Grow a pussy** and **Venus Pitcher cocks** are on to start. Settings: Options > **Android Mods** / **TN Mod Settings** > **Dryad Seed**. Guide: `DRYAD-SEED.md`. Files: `TN_DryadSeed_v3.3.mod` + `TN_DryadSeed_v3.3.js`." },
        { mod: "Reaha's Nursery Job", text: "New. Once Reaha is cured and you've visited your Tavros nursery, **Nursery Job** in her crew menu sends her to run the nursery's milk bank, storing her milk for Steele's babies, instead of cooking in the cafeteria. From 9 AM to 5 PM she's in the cafeteria (**Her Work**, **Help Feed** to bottle-feed one of your babies with her, **Roommate** and **Rejoin Crew**); the rest of the day she's in the foyer (**Her Work** and **Her Place**). **Nursery Cook** in Yammi's crew menu has Yammi leave the crew (her pexiga goes with her) and move in with Reaha. She runs the nursery kitchen from 7 AM to 7 PM (**Her Kitchen**, **Grab a Bite** for some energy once a day, **Roommate** and **Rejoin Crew**), and the Nursery Computer lists her as Head Chef. The nursery scenes are caregiving only: pumped milk, bottles and cooking. Switch it off on the Android mod list to bring back the game's cooking scene and Yammi at Iced Teats. Guide: `REAHA-NURSERY.md`. Files: `TN_ReahaNursery_v3.3.mod` + `TN_ReahaNursery_v3.3.js`." },
        { mod: "Tlako's Contract", text: "New. Once Tlako, the tove at the Office of the Camarilla on Uveto Station, has thanked you for the Welcome Baskets, **Her Contract** explains her service contract, and **Buy It** (20,000 credits) signs it over to her, so she owns herself. She keeps running the office as a freelancer, by her own choice. Then **Feel Good?**: she asks for a sensory graft so she can feel pleasure too. **Pay for It** (4,000 credits) and it's fitted overnight. **Her Graft** has her settings: **Turn It Up** (once she has climaxed), **Turn It Down**, **Switch Off** (back to the game as it was) and **Switch On**. While it's on, **Flork Her** becomes a scene where she feels it, and **Pet Her** (any body) has you preen her head and finger her. Her Codex entry (Log > Roaming Encounters > Tlako) shows the buyout and the graft. Switch it off on the Android mod list for the game's own menu. Guide: `TLAKO-CONTRACT.md`. Files: `TN_TlakoContract_v3.3.mod` + `TN_TlakoContract_v3.3.js`." },
        { mod: "Bianca's Family", text: "New. Once you're lovers, **Children?** in her bar booth menu, and at her apartment after dinner, opens a talk about having kids together. Say **Yes, Let's** and she stops her contraceptive. From then on Steele's cock can get her pregnant in her ship scenes (Missionary, Doggystyle, Cowgirl and Int. Doggy), at her apartment (Missionary and Foxxy-Style), in Double Dick and in the Anno and Kase threesomes. She tells you after about two weeks, her belly shows in those scenes from a third of the way along, and she gives birth at term (120 days to start). The kits live with her at #156; they count toward the game's sired stats but stay out of the Tavros nursery. **Family** then shows how she's doing, **The Kits**, and **Take a Break** / **Try Again**. Her pregnancy shows in the **Pregnancy** list. Settings (pregnancy length 60 to 270 days, test buttons, switch): Options > **Android Mods** / **TN Mod Settings** > **Bianca's Family**. Needs Bianca Extras. Guide: `BIANCA-FAMILY.md`. File: `TN_BiancaFamily_v3.3.js`." },
        { mod: "Nighthawk", text: "New. Jade on Tavros sells the **Moonseed** (1,500 credits). A few Moonseeds turn Steele into a four-winged avian nighthawk: dark brown feathers mottled with black and speckled with white, big dark eyes, a short wide-gaped beak, feathered ears and arms, taloned legs, a white-banded tail, and two pairs of long, pointed wings. Every cock and pussy turns avian and dark teal; none are added or removed. With the full look the game calls Steele a **nighthawkrian** (**nighthawk** for short). The third stage teaches **Echolocation**, a 10-energy special attack: blindness, smoke and darkness stop counting against Steele for the rest of the fight. A nighthawkrian who knows it also sees in the dark all the time, so Pitch Black (Saendra's dark hangar fight) no longer lowers their aim and reflexes. Bat-morphs get Echolocation and dark sight too, with no Moonseed: a train of loud, high clicks that ausar and other sharp-eared races can hear. Settings: Options > **Android Mods** / **TN Mod Settings** > **Nighthawk** (it shows Steele's race too). Guide: `NIGHTHAWK.md`. File: `TN_Nighthawk_v3.3.js`." },
        { mod: "Fisianna's Heat Cycle", text: "New. Once you've bred Fisianna, **Her Pills** in her menu has Steele bring up her Breeder's Bliss double dosing, and suggest a HeatRutCycle pill instead. **Give It** uses one HeatRutCycle pack from your inventory (1,500 credits at the J'ejune vending machines). She bins her Bliss, and her first heat starts right away. Her heat follows HeatRutCycle's pace setting (Behemoth: every 20 days, 3 days each). She only jumps you at the plaza during her heat, once per heat, and **Breed Her** works during her heat with no pills; outside it, the button says when her next heat is due. **Her Cycle** shows how she's doing, and **Stop It** has her take the blue pill, which puts her back the way the game has her. Needs HeatRutCycle. Switch it off on the Android mod list for the game's own Fisianna. Files: `TN_FisiHeatCycle_v3.3.mod` + `TN_FisiHeatCycle_v3.3.js`." },
        { mod: "Reaha's Family", text: "New. Once Reaha is cured and free of her debt to you, **Children?** in her Talk menu opens a talk about having a family together. Say **Yes, Let's** and she skips her next contraceptive shot. From then on, Milk Reaha (when your cock fits her) and Amazon Reaha's **Plow the Cow** can get her pregnant, and Amazon Reaha's **Get Fucked** can get Steele pregnant. She tells you about two weeks in, her belly shows from a third of the way along, and at term (120 days to start) she gives birth at the Tavros nursery, where each baby gets its own record. Steele's side is a real game pregnancy, with Steele's own birth scene and Reaha's reactions. Edited pregnant pictures of Reaha (nude, milking, cow bikini and Steele suit) show once her belly does. **Our Family** then has **Our Kids** and **Take a Break** / **Try Again**, and with Reaha's Nursery Job it's in her milk bank menu too. Both pregnancies show in the **Pregnancy** list. Settings (pictures, test buttons, **End Steele's Pregnancy**): Options > **Android Mods** / **TN Mod Settings** > **Reaha's Family**. Press End Steele's Pregnancy before you remove the mod while Steele carries her kids. Guide: `REAHA-FAMILY.md`. Files: `TN_ReahaFamily_v3.3.mod` + `TN_ReahaFamily_v3.3.js`." },
        { mod: "Anno's Pups", text: "New. **Pups?** in Anno's crew menu opens a talk about pups: her dad wants grandpups, her heats, and keeping her job. Say **Yes, Let's** and she comes off Sterilex. Any scene where Steele finishes in her can then get her pregnant: 2 to 4 pups, 180 days to start. She tells you about two weeks in, her belly shows in her crew menu, and she gives birth off screen at the Tavros nursery, then waits 30 days before she can conceive again. With Anno's Dick, her loads in Steele's pussy can get Steele pregnant too, as the game's own ausar pregnancy (a switch on the settings page). Eight edited pregnant pictures (uniform, casual, nude, collar and leash, nude with her dick, and huskar uniform, casual and nude) show once her belly does, or pick **Game art**. **Family** then has **The Pups** and **Take a Break** / **Try Again**, and her pregnancy shows in the **Pregnancy** list. Settings: Options > **Android Mods** / **TN Mod Settings** > **Anno's Pups**. Guide: `ANNO-PUPS.md`. File: `TN_AnnoPups_v3.3.js`." },
        { mod: "Syri's Family", text: "New. Once Syri is your lover, **Pups?** (her Talk menu on your ship and at the Freezer, her menu at Burt's) lets you pick **I'll Carry**, **She Carries**, **Both** or **Not Yet**. When Steele carries, she stops her Sterilex, and her loads in Steele's pussy can start the game's own ausar pregnancy. When she carries (needs her pussy from Syri's Pussy), Steele BioMed switches its fertility on, with no heat, ready the next day, and **Her First Time**, **Fuck Her Pussy** and **She Rides You** can get her pregnant: 2 to 4 pups, 180 days to start, birth at the Tavros nursery, then 30 days' rest. **Go Back?** is locked while she's pregnant. Edited pregnant pictures of her ausar and hellhound looks show once her belly does (a setting turns them off). The button then reads **Pups**, with **The Pups**, **Sterilex Back** / **Off Sterilex** and **Switch It Off** / **Switch It On**, and her pregnancy shows in the **Pregnancy** list. Settings: Options > **Android Mods** / **TN Mod Settings** > **Syri's Family**. Guide: `SYRI-FAMILY.md`. Files: `TN_SyriFamily_v3.3.mod` + `TN_SyriFamily_v3.3.js`." },
        { mod: "Feruze's Family", text: "New. Once you've slept with Feruze aboard, **Kids?** in her ship menu has her take out her contraceptive implant. **Fuck Her Puss** and **Double Dick** can then get her pregnant: one baby (now and then twins), 180 days to start. She carries it herself, stays on bodyguard duty, and gives birth at the Tavros nursery. Edited pregnant pictures (suit and nude) show once her belly does, or pick **Use Game Pictures**. The game's MaxCorp baby with Briget stays as it is. **Family** then has **The Kids** and **Take a Break** / **Try Again**, and her pregnancy shows in the **Pregnancy** list. Needs Feruze Crew. Settings: Options > **Android Mods** / **TN Mod Settings** > **Feruze's Family**. Guide: `FERUZE-FAMILY.md`. File: `TN_FeruzeFamily_v3.3.js`." },
        { mod: "Dane's Pups", text: "New. **Pups?** in Dane's crew Talk menu: pick **Let's Try** and he comes off his Sterilex. From the next day, any scene where he finishes in Steele's pussy can get Steele pregnant, as the game's own ausar pregnancy, so it stays a normal pregnancy if you remove the mod. Only Steele carries. He finds out about two weeks in, has a line for the belly as it grows, and reacts after the birth at the Tavros nursery. **Pups** then shows how things stand, with **Back on Sterilex** / **Off Sterilex**. Needs Dane Crew. Settings: Options > **Android Mods** / **TN Mod Settings** > **Dane's Pups**. Guide: `DANE-PUPS.md`. File: `TN_DanePups_v3.3.js`." },
        { mod: "Pup Visits", text: "New. The Tavros nursery's **Children** room gets a **Pups** button for the pups you have with Anno, Syri and Dane. Pick a litter and spend time with them, with three scenes for each age from newborn to five and up: holding and feeding them, bath time, first steps and first words, blanket forts, play pretend, school prep and more. Anno, Syri or Dane joins in about half the time when they're aboard, or answers a picture or a call when they aren't. Family scenes only, kept apart from every adult scene. Litters born before the mod can be added on its settings page, which also has **Show all ages**. Settings: Options > **Android Mods** / **TN Mod Settings** > **Pup Visits**. Guide: `PUP-VISITS.md`. File: `TN_PupVisits_v3.3.js`." },
        { mod: "Estallia's Court", text: "New. Once Queen Estallia's colony is on Mhen'ga, her Audience Chamber gets **Sex** (**Breed Her**, **Honey Tits** and **Her Tongue**) and **Myr Orgy**: about ten hours with Dane, and Syri too if she's dating Dane, ending with everyone breeding the queen. She lays a clutch a week later. Four new rooms: the **Royal Nursery** and **Nursery Stores** north of the chamber and embassy, and the **Brood Fields** and **Field Farmhouse** south of them, with a gate onto West Esbeth. Visit the kids from eggs to ten years old in the nursery, then farming in the fields. The kids call Steele by the game's parent title, so Steele Pronouns' **Always they** carries through. The family scenes have no adult content. Breed Her needs a cock; Myr Orgy needs a cock and Dane on your crew. Settings (clutch ages, growth speed, show all ages): Options > **Android Mods** / **TN Mod Settings** > **Estallia's Court**. Guide: `ESTALLIA-COURT.md`. Files: `TN_EstalliaCourt_v3.3.mod` + `TN_EstalliaCourt_v3.3.js`." },
        { mod: "Nursery IVF", text: "New. Briget's new **Upgrades** button sells a storage freezer (20,000 credits) and an IUI suite (50,000), or fits the cordless freezer you dig out from under the dead roots in Tarkus's Scything Glade for free. The freezer opens the nursery's **Bio-Sciences** room, which stores cum bubbles and eggs, and the IUI suite does IUI for Steele or a crew lover. Bianca's clinic gets a **Fertility** button: egg harvests with PreVF and ExtraVF (8,000), embryo transfers (5,000) and gene tailoring with Dr. Rewell (25,000). Without Bianca, hire Tika and Zero Plus from the crew into the lab: Tika harvests eggs (4,000), makes and transfers embryos (2,000), heals and sells healing items; Zero Plus takes samples, heals and sells Sterilex, Bubble Buddy, Fertite+ and Virine. Dr. Lessau on Uveto has **Gene Edit** (15,000) for babies already on the way. Each crew lover's menu gets **Harvest?**: a free sample, or eggs with a 4,000 kit. Any lover's eggs can go with any lover's sample, carried by Steele, or by Briget when she isn't already with child. The Blue Viper and the slavebreaker count as lovers: their slyveren eggs grow in a womb (14 days, then laid) or in the new **egg incubator** on the nursery's Specialist Deck, and hatch at 28 days. Term is 180 days to start. The clinic part needs Bianca Extras and Bianca's Clinic. Settings: Options > **Android Mods** / **TN Mod Settings** > **Nursery IVF**. Guide: `NURSERY-IVF.md`. Files: `TN_NurseryIVF_v3.3.mod` + `TN_NurseryIVF_v3.3.js`." },
        { mod: "Jasvalla at Anon's", text: "New. Jasvalla, the dzaan in blue-black armor, waits in Anon's Bar and Board on Tavros instead of in every Tavros lift. Her first scene is the game's own, rewritten for the bar: she leads you into Anon's back room, and you end up in Anon's Back End. The game's rules for meeting her stay the same, and the rest of her storyline is untouched. Its settings page puts her in Anon's Bar, back in the lift, or nowhere: Options > **Android Mods** / **TN Mod Settings** > **Jasvalla at Anon's**. Guide: `JASVALLA-ANONS.md`. File: `TN_JasvallaAnonsBar_v3.3.js`." },
        { mod: "Badger Jerky", text: "New. Jade on Tavros sells **Badger Jerky** (1,500 credits a stick), a food item. Like the Amber Seed, each stick makes 1 to 4 changes in three stages, using the game's own badger parts, so the game calls Steele a **badger**. Stage 1: grizzled silver-gray fur with white stripes, white-streaked black hair, small black eyes and round ears. Stage 2: a badger muzzle, clawed arms, two plantigrade legs (taur and naga bodies become two legs), a short fluffy tail, and new badger cocks (sheathed and knotted, with a **Curved Tip**) and canine-like badger pussies. Stage 3: the **Badger's Grit** perk, and horns, antennae, gills and wings drop away (**Shed wings** Off keeps the wings). **Badger Fury** is a 15-energy special: two claw swipes, three below half health. It never changes breasts or size. Before you remove the mod, press **Make badger parts canine** on its settings page. Settings: Options > **Android Mods** / **TN Mod Settings** > **Badger**. Guide: `BADGER.md`. File: `TN_Badger_v3.3.js`." },
        { mod: "Chocolate Bear Cake", text: "New. Jade on Tavros sells the **Chocolate Bear Cake** (1,500 credits), a food item that also gives back 10 energy. Each cake makes 1 to 4 changes in three stages and turns Steele into a big, shaggy brown **bear-morph**: bear fur, ears and eyes; then a bear muzzle, clawed arms, plantigrade legs, a short tail and some bulk; then the **Bear Hug** perk, and wings, horns, antennae and gills drop away. The game's panda parts are already bear-shaped, so the cake uses them, and with a bear coat the game calls them bear, not panda. A black-and-white panda stays a panda. **Bear Hug** is a 15-energy special that crushes a foe for physique-based damage, with a chance to stun. Settings: Options > **Android Mods** / **TN Mod Settings** > **Bear (Chocolate Bear Cake)**. Guide: `BEAR-CAKE.md`. File: `TN_BearCake_v3.3.js`." },
        { mod: "Perma-Stretched", text: "New. Six Easy Fit jars on the same kind of hole within 4 game hours give a perk: **Perma-Stretched Hole** (pussy), **Perma-Stretched Star** (ass), or **Perma-Stretched** for both. Those holes hold 20% more, stretching wears off at half the speed, and each stretch locks in a little more looseness for good. The 4th and 5th jar warn you, and the jar's description hints at it. Use **Remove** on its settings page before you remove the mod, to take the perk and the locked-in looseness away. Settings: Options > **Android Mods** / **TN Mod Settings** > **Perma-Stretched**. Guide: `PERMA-STRETCHED.md`. File: `TN_PermaStretched_v3.3.js`." },
        { mod: "Quest Helper", text: "New. Thanks to Noah, we've got three Quest Helper pages in Codex > **Log**. **Companions**: each crew companion you've met, their quest entries, and the next step of their questline with a hint (also at the bottom of the quest log and in its **Jump to** list). **Next Steps**: everything open in one list, from the main mission and side quests in progress to each companion's next step. **Search**: unlocked Codex entries, quests that have started, and the hints. There are full steps for Kiro, Reaha, Paige, Kase, Syri, Azra, Penny, Amber, Anno and Shekka, plus Ula's questline (the Warg'ii Hold siege, then Eitan), and the status of 21 other crew-capable characters. Hints are vague to start, light on spoilers; **Hints: Exact** shows the real requirements and every step. Each save keeps its own setting. Settings: Options > **Android Mods** / **TN Mod Settings** > **Quest Helper**. Guide: `QUEST-HELPER.md`. Files: `TN_QuestHelper_v3.2.mod` + `TN_QuestHelper_v3.2.js`." },
        { mod: "Anus as Vagina", text: "New. Thanks to Noah, we've got Steele's anus standing in for a vagina when Steele has none: every scene, sex option and check that needs a vagina accepts it, pregnancy and birth included. Stretching and virginity go to the anus, gender, pronouns and femininity stay as they are, and NPCs are unaffected. A vagina TF still grows a real one. Per-save settings: **Anus as vagina**, **Womb pregnancy** (off: cum goes to an anal fill instead), **Also with real vaginas** (with one or two real ones, the ass joins them as one more, and a pregnancy follows the ass if that count changes), **Heat** (heat, the Heat Cycle perk, Breeder's Bliss, Soak and Laquine Ears work with it), **Describe it as your asshole**, the word (asshole, boipussy, tailhole, back-pussy, ass-pussy or your own) and **Natural lube** (off to start). Settings: Options > **Android Mods** / **TN Mod Settings** > **Anus as Vagina**. Guide: `ANUS-AS-VAGINA.md`. Files: `TN_AnusAsVagina_v3.2.mod` + `TN_AnusAsVagina_v3.2.js`." },
        { mod: "Mod loader", text: "Thanks to Noah, a player's game no longer stops with **Maximum call stack size exceeded** about half an hour in. Goopleroozer, Sex Gallery, HeatRutCycle and Clean Wipes kept wrapping the game's text and shop code on top of each other every second. They now wrap once, and every build has a guard (`nest-guard.js`) that stops that kind of loop even when a mod gets it wrong, and gives modders `tnWrap()`. Guide: `MAKING-MODS.md`. Goopleroozer and Clean Wipes keep their file names." },
        { mod: "Azra No Cock", text: "Fixed her edited nude pictures (plain and pregnant) staying the game's own on a save you had just loaded. The game gives each loaded character its own copy of its picture code, and the mod only hooked the shared one. Now `TN_AzraNoCock_v3.3.js`; delete `TN_AzraNoCock_v3.2.js`." },
        { mod: "Haptics Plus", text: "Thanks to Noah, fixed Haptics Plus and Anno's Dick wrapping the game's picture code on top of each other every second until the game froze it (\"mods are wrapping each other in a loop\" in the log). Now `TN_HapticsPlus_v3.3.js`; delete `TN_HapticsPlus_v3.0.js`." },
        { mod: "HeatRutCycle", text: "Steele's rut from the pill starts the way Breeder's Bliss's does, whenever Steele's seed can breed, so birth control in the womb (like a Synthetic Womb set to birth control) no longer holds it back, and rut scenes like Roxy's first meeting on Uveto show up. It still waits while Sterilex works without Priapin, as Breeder's Bliss does. Heat is unchanged. It also keeps its Sterilex pause and crew cycles after a second save load or a new game. Now `TN_HeatRutCycle_v3.3.js`; delete `TN_HeatRutCycle_v3.2.js`." },
        { mod: "Taur/Naga Text", text: "Roxy's rut scene for taurs: with the Taur/Naga Scene Bypass on, a taur Steele in rut gets her rut intro (**Yes** / **No**) when you first meet her on Uveto, and the breeding scene reads right for a taur body, from ducking under your barrel to a tauric mating press on the bench. With the switch off, taurs get the game's normal meeting. Now `TN_taur-naga_text_v3.3.mod`; delete `TN_taur-naga_text_v3.2.mod`." },
        { mod: "Scene Text Saver", text: "Thanks to Noah, it saves your scenes into the save on the desktop game too, where it failed every time, and saves and Scene Backup codes open on both desktop and Android. It also hooks the characters of a save you just loaded, so it no longer misses orgasms and loads, and it no longer crashes reading a save's scenes where the browser has no TextDecoder. Now `TN_SceneText_v3.3.js`; delete `TN_SceneText_v2.9.js`." },
        { mod: "Flashback Visor", text: "Hooks the characters of a save you just loaded, so it no longer misses orgasms and loads until a restart. Now `TN_FlashbackVisor_v3.3.mod`; delete `TN_FlashbackVisor_v2.9.mod`." },
        { mod: "Sex Gallery", text: "Hooks the characters of a save you just loaded, so it no longer misses orgasms and loads, and it wraps the game's text once instead of every second (Mod loader). Now `TN_SexGallery_v3.3.js`; delete `TN_SexGallery_v2.9.js`." },
        { mod: "Steele Pronouns", text: "Steele's pronouns apply on a save you just loaded, and the \"they is\" to \"they are\" fix now reaches the game's text, with no hidden markers left behind. Now `TN_SteelePronouns_v3.3.js`; delete `TN_SteelePronouns_v2.9.js`." },
        { mod: "Real Beaks", text: "Beaks stay real beaks on a save you just loaded, not muzzles. Now `TN_RealBeaks_v3.3.js`; delete `TN_RealBeaks_v3.2.js`. `TN_RealBeaks_v3.2.mod` keeps its name but changed, so copy it too." },
        { mod: "Bust Gender Filter", text: "Knows whose picture it's judging on a save you just loaded. Now `TN_BustGenderFilter_v3.3.js`; delete `TN_BustGenderFilter_v3.0.js`." },
        { mod: "Nude Player Image", text: "Starts on cumming or stretching on a save you just loaded. Now `TN_NudePlayerImage_v3.3.js`; delete `TN_NudePlayerImage_v3.1.js`." },
        { mod: "Bimbo-Sub Siegwulfe", text: "Uses the name you picked for her on a save you just loaded, not Steele's. Now `TN_SiegwulfeSub_v3.3.mod`; delete `TN_SiegwulfeSub_v3.0.mod`." },
        { mod: "Stella D'Amore", text: "Fixed her text swap (beach lines changed to the ship while she's aboard) never running, because the mod gave up before the game was ready. Now `Stella_v3.3.js`; delete `Stella_v2.5.js`." },
        { mod: "TiTS 0.9.170", text: "The pack now works on TiTS 0.9.170 as well as 0.9.169. Two mods needed changes; everything else applies as it is." },
        { mod: "Implant Slots", text: "The Phallus Tuner app works with TiTS 0.9.170, which changed its code. Now `TN_ImplantSlots_v3.3.mod`; delete `TN_ImplantSlots_v3.1.mod`. The .js keeps its name." },
        { mod: "Game Fixes", text: "Dropped the Ceria's salon \"You already have undefined\" fix, because TiTS 0.9.170 fixes it itself. Now `TN_GameFixes_v3.3.mod`; delete `TN_GameFixes_v3.0.mod`." },
        { mod: "Implant-tastic Fix", text: "New. Fixes a base-game bug: with Implant-tastic and Buttslut or Hips Don't Lie, Steele's butt or hips grew every day without end, or lost up to 18 sizes when turned to silicone, depending on the game version. Now Implant-tastic leaves the perk's 18 natural points alone and only turns what's above them into silicone. Without either perk nothing changes, and a butt or hips that already grew keep their size. Nothing is saved, so it's safe to remove. File: `TN_ImplantTasticFix_v3.3.js`." },
        { mod: "Zheniya", text: "A crew Zheniya who gets pregnant now tells you in her cabin, with the game's own choices (**So?** / **Mine?**), her pregnant picture shows, and at term the game's own birth runs into the Tavros nursery; she tells you about it on your next visit. A second pregnancy uses the game's own scene. Only Zheniya carries. Guide: `ZHENIYA-FAMILY.md`. Now `Zheniya_v3.3.mod` + `Zheniya_v3.3.js`; delete `Zheniya_v2.7.mod` and `Zheniya.js`." },
        { mod: "Crew Party (3.3.2)", text: "New. Two party slots under your accessory and clothing slots in the Inventory take crewmates (Anno, Dane, Feruze, the Overqueen, Penny, Tika, Zero Plus, Syri, Shekka, Paige, Paulette, Eitan, Kiro, Amber, the Slyveren slave, Olympia, Sam, Wulfe, Gianna, Kase, your varmint, Ramis, Azra) out on adventures. They fight beside Steele on their own or on your orders, comment on where you are and who you fight, carry gear you hand them and level up with perks you pick from their career tree (**Change Perks** lets you pick again). Tika and Zero Plus get a 15-level healer tree. Kase mixes Tech Specialist and Mercenary, and stays home until his arm heals. Your varmint's gender (male, female, they/them or neutral) is a drop-down in TN Mod Settings once it's aboard. Tika earns half XP while worn in your Accessory slot. Steele's level cap goes to 15 with two new perks per level for each class. Eitan says 'my mate' only once you two are together, and a drop-down in its settings picks what he calls Steele. Guide: `CREW-PARTY.md`. Files: `TN_CrewParty_v3.3.mod`, `TN_CrewParty_v3.3.js`." },
        { mod: "Self-Clone (3.3.2)", text: "New. Needs Nursery IVF. A Steele with a cock and a pussy can get pregnant from their own seed: Masturbate > **Coil Inside** (with a prehensile, tentacle or cockvine cock) or **Self-Seed** (any herm). The baby is a clone of Steele, born at the Tavros nursery, filed under \"Steele (Clone)\", and you can name them at the birth. Your fertility and cum quality set the chance (about 20% at 1 and 1), and birth control or Sterilex stops it. 1 in 10 is identical twins. The clone is born the same sex as you are at conception; a setting lets nature decide. Guide: `SELF-CLONE.md`. Files: `TN_SelfClone_v3.3.mod` + `TN_SelfClone_v3.3.js`." },
        { mod: "Nursery IVF (3.3.2)", text: "The IUI suite lets you carry your own sample now, which makes a clone of you (same as Self-Clone's pregnancy, works without Self-Clone). Copy the updated `TN_NurseryIVF_v3.3.js` (same name)." },
        { mod: "Nursery IVF (3.3.2)", text: "Dr. Lessau's **Gene Edit** works on any pregnancy now, not only this mod's IVF babies: Steele's or a character's game pregnancies (sex, Steele's race or nature's, eyes, hair, skin), laid over the babies when the game files them with the nursery. Rahn eggs from Breedwell can't be changed: TamaniCorp's surrogacy contract forbids any change to them, colour included, and Quaelle (or the doh'rahn) now says so in the Breedwell induction. Copy the updated `TN_NurseryIVF_v3.3.js` and `TN_NurseryIVF_v3.3.mod` (same names)." },
        { mod: "Save Slot Pages (3.3.2)", text: "New. The Save Game and Load Game menus get a second page of 14 slots: press **Next Page** in the menu's left column (under Save Slot Notice) for Slots 15-28, and **Previous Page** to go back; a line under them shows which page you're on. The player preview in that column no longer shows the minimap, which spilled over the buttons at the bottom and jumped when a save loaded. Your old saves stay in Slots 1-14, where they were. Removing the mod is safe: the menus then list all 28 slots in one long list. An early copy of the `.mod` could stop the build with **MISS TN_SaveSlotPages_v3.3.mod**; the current one doesn't. Guide: `SAVE-SLOT-PAGES.md`. Files: `TN_SaveSlotPages_v3.3.mod` + `TN_SaveSlotPages_v3.3.js`." },
        { mod: "Pregnant Player Bust (3.3.2)", text: "New. Steele's Gallery gets two more pages, **Pregnant** and **Pregnant, Nude**. Upload your own pictures there (Custom), and they show once Steele's belly shows, from a pregnancy or from cumflation. With cumflation they show once the game starts calling the belly cum-bloated (500 mL inside and a belly of 10, about 10 litres for a fit Steele) and go away as the cum leaks out; a setting can wait until the belly looks pregnant (over 20) or leave cumflation out. A page with no picture keeps your normal one. Setting: Options > **Android Mods** / **TN Mod Settings** > **Pregnant Player Bust**. Guide: `PREGNANT-PLAYER-BUST.md`. Files: `TN_PregnantPlayerBust_v3.3.mod` + `TN_PregnantPlayerBust_v3.3.js`." },
        { mod: "Bimbo Penny Fox (3.3.2)", text: "New. Dr. Badger's bimbo raygun always gives Penny a fox cock now (the game gave her a horse cock 1 zap in 5). A horse cock she already had turns into a fox cock when you zap her, and a save where bimbo Penny already has one is fixed when you load it. Her later scenes and pictures already have fox versions. Guide: `BIMBO-PENNY-FOX.md`. File: `TN_BimboPennyFox_v3.3.js`." },
        { mod: "Dzaan (3.3.2)", text: "New. Nevrie sells **Heloith Honeyfruit** (1,500 credits) at the Xenogen store on Myrellion, a food item. Like the Amber Seed, each fruit makes 1 to 4 changes in three stages, using the game's own dzaan parts, so the game calls Steele a **dzaan**. Stage 1: smooth dark skin, colorful hair with matching eyes, long triangular dzaan ears, and some height, up to 6' 2\". Stage 2: the dzaan face, arms and tiptoeing legs (taur and naga bodies become two legs), no tail, wider hips, and every cock and pussy turns dzaan: the game's own nubbed dzaan cock (at least 9 inches, with balls if Steele had none) and new **dzaan pussies**. Stage 3: the **Dzaan Allure** perk, horns for an alpha (Steele has a cock) or spots and stripes for a beta, and antennae, gills and wings drop away (**Shed wings** Off keeps the wings). **Dzaan Allure** is a 10-energy pheromone tease; an alpha's seed counts as addictive and adds a drug kick, unless Cumpressionine is working. It never changes breasts, and never adds or removes a cock or pussy. Before you remove the mod, press **Make dzaan pussies human** on its settings page. Settings: Options > **Android Mods** / **TN Mod Settings** > **Dzaan**. Guide: `DZAAN.md`. File: `TN_Dzaan_v3.3.js`." },
        { mod: "Cumpressionine (3.3.2)", text: "New. A once-a-day J'ejune pill, taken like Sterilex (250 credits), sold wherever Sterilex is (Dr. Lash, Narc, the XXX vending machines and modded shops like Zero Plus's) and in every J'ejune vending machine. For 24 hours, Ardia's and Jasvalla's cum can't start or feed their dzaan addictions; the scenes play as written. It doesn't cure or pause an addiction you already have, so that wears off on the game's own schedule, and Anno's Dzaan Addiction Cure still works. A second pill while one is working tops it back up to 24 hours and costs 10 energy. Settings (time left, log lines): Options > **Android Mods** / **TN Mod Settings** > **Cumpressionine**. Guide: `CUMPRESSIONINE.md`. File: `TN_Cumpressionine_v3.3.js`." },
        { mod: "Estallia's Hangar Pickup (3.3.2)", text: "New. Fixes the Federation Quest dead end in TiTS 0.9.170 after you offer Estallia a ride: the game's **Remnants** button never showed, so her colony never reached Mhen'ga. Now her daughters wait by the embassy hangar beside your ship at Gildenmere's airfield on Myrellion (**Airfield South**, where Megrez works), from a day after your debrief with Lieve. Press **Remnants** there for the game's own pickup scene, rewritten for the airfield. The flight and landing on Mhen'ga are the game's own, so the Gold Myr Embassy in West Esbeth opens two days after you land, and **Estallia's Court** opens with it. Already at that step? Patch and walk to Airfield South. Settings: Options > **Android Mods** / **TN Mod Settings** > **Estallia's Hangar Pickup**. Guide: `ESTALLIA-HANGAR.md`. File: `TN_EstalliaHangar_v3.3.js`." },
        { mod: "Wiki Browser (3.3.2)", text: "Pages from the wiki can now be kept on your device, so they still open when the wiki is busy or down. In the Wiki Browser, **Save** keeps the page you're on (or any page name you type), with its pictures when the wiki allows it. **Saved** lists your saved pages with **Open**, **Update** and **Delete**, plus **Update all** and **Import file** for a page saved as HTML from a normal browser. Saved pages open inside the Wiki Browser in a dark reader view, and their links go to your other saved pages. When the wiki doesn't answer, the browser shows your saved copy of that page on its own, and **Saved copy** opens it any time. Saved pages live in the game's own storage on this device and stay through repatches. Guide: `WIKI-OFFLINE.md`. File: `WikiBrowser_v3.3.js` (delete `WikiBrowser_v3.2.js`)." },
        { mod: "Holo-Lock Chastity (3.3.2)", text: "The locked belt now keeps your pussy out of sex scenes. Most scenes never checked the game's chastity effect, so a partner could still take it (Liamme's **Ride Cock** took Steele's virginity). With the belt locked, scenes see no pussy: they run their anal or no-pussy version, and pussy-only options close. Any scene that still goes for the pussy stretches and fills your ass instead, so the hymen and vaginal virginity stay. Scenes that skip all of that are caught too: a pregnancy started straight in the pussy goes to the ass, a scene that writes the hymen, virginity or looseness itself is ignored, and a scene that would give you a pussy because it can't see yours doesn't grow a second one. With the rear shield on, neither hole can be stretched, filled or knocked up. Gender, Appearance, saves and transformations still see the real pussy. Unlock the belt before giving birth. Needs Anus as Vagina for the scene part. Now `TN_HoloChastity_v3.3.mod`; delete `TN_HoloChastity_v2.6.mod`. Copy the updated `TN_AnusAsVagina_v3.2.js` too (same name)." },
        { mod: "Anus as Vagina (3.3.2)", text: "Sex menus now name Steele's ass by its own descriptor instead of calling it a vagina. In the \"Which of your holes will you use?\" menu, the stand-in is listed and buttoned as **Asshole**, or the word you picked (Boipussy, Tailhole...), instead of **Vagina** / **Second Vagina**; its line shows the game's own description of your asshole with your word, not a vagina type like \"Human\", and **Virgin** there means anal virginity. While your ass is your only pussy, partners' sex buttons about Steele's own pussy change too: **Use Vagina** becomes **Use Asshole**, **Get Licked**'s \"your pussy\" becomes your asshole's description, and so on. Buttons about the partner's pussy, and item, perk and transformation menus, keep their words. A real pussy keeps its \"Vagina\" name. Now `TN_AnusAsVagina_v3.3.mod` + `TN_AnusAsVagina_v3.3.js`; delete `TN_AnusAsVagina_v3.2.mod` and `TN_AnusAsVagina_v3.2.js`." },
        { mod: "Dane Crew (3.3.2)", text: "Updated. When you talk Dane into loaning the Sonata to Saendra, a mercenary Steele now hears *Shit, Steele, glad you're a merc, for sure. You think like one.* instead of *you should've been a merc*. Every other class keeps his old line. Dane Crew checks this itself now, so delete `TN_DaneMercLine_v3.3.js` if you copied it. Now `TN_DaneCrew_v3.3.mod`; delete `TN_DaneCrew_v2.8.mod`." },
        { mod: "Sleep Places (3.3.2)", text: "New. Steele's sleeping text changes with where they sleep, in place of the game's one line for every bed. **On your ship:** lines about your bunk and the ship around you, and lines with your bed partner beside you when someone is set to Sleep With. **In a hardlight tent (Tent Sleep):** lines about setting it up, often with a line for your tent's brand (JoyCo, KihaCorp, Reaper Armaments, Steele Tech) or the planet outside. **In your Bedroom at the Tavros nursery:** lines about your old room from home and the quiet nursery, and about your children when some live there. **With Crew Party followers in your party:** they come into the tent with you, usually with a line about one of them, and bunk down in your nursery apartment's living room. **Sleep With anywhere:** while your Sleep With crewmate is in your Crew Party, their bed scenes and morning scenes play in any bed (nursery, hotels, partners' homes) and in your hardlight tent, not only on the ship. **Goodnight kisses:** lovers in your party kiss you goodnight before the sleeping line, in any bed or tent. A pregnant Steele sometimes gets a line about settling the belly. Sleep scenes (bed partners, dreams, wake-ups) still play first; other beds keep the game's line. Setting: Options > **Android Mods** / **TN Mod Settings** > **Sleep Places**. Guide: `SLEEP-PLACES.md`. Files: `TN_SleepPlaces_v3.3.mod` + `TN_SleepPlaces_v3.3.js`." },
        { mod: "Steph Irson (3.3.2)", text: "On your ship, Steph's Sex menu no longer jerks a thumb toward the Merchant Deck lift and the foot traffic. She has three lines of her own for the ship (one at random), the buttons say she takes you to your bunk instead of back to the ship, her Back button leaves her to her kit instead of by the lift, and Double Dick starts in your quarters instead of \"Back aboard\". Off the ship she keeps her old lines. Now `StephIrson_v3.3.js`; delete `StephIrson_v3.2.js`. `StephIrson_v2.7.mod` keeps its name and didn't change." },
        { mod: "Crew Party (3.3.2)", text: "Fixed: tapping a crewmate in **Party** asked \"Who should take slot NaN?\" Their menu now opens with **Gear**, **Perks**, **Behavior** (Orders or Own Thing) and **Switch Out**. Their Gear screen shows their own picture in the middle, like yours. Nobody can join the party while you're off the ship, and anyone left behind stays behind. Each fight's report now lists the XP every party member got. Selecting a party box in your Inventory turns **Inspect** into **Look**, which opens that crewmate's Appearance page, with the game's own description (Penny, the Overqueen, Steph and your varmint get one written for them, and Steph's follows her mutations). New: **Steph** joins as a Huntress + Mercenary with bow moves by level (Poisoned and Aphrodisiac Arrows, Opening Shot at 6, Ambush, Volley, Explosive Arrows at 15). With Unlocked Perks' Both abilities on, followers get both perks at each level too: levels where they only got one open again, and **Take Both** takes both at once. The Overqueen now starts at Steele's level when she first joins and then earns her own XP, instead of always matching Steele." },
        { mod: "Steph Irson (3.3.2)", text: "Steph's looks now follow her show. Before her first episode ends she has no mutations, so her Mutations talk and every mention of her ears, gray lips and eyes, bigger chest and tail wait until the episode that gives them. Her Mutations talk grows with each episode, ending on the old full version. **Snake & Vine** waits for her tail." },
        { mod: "Fly (3.3.2)", text: "New keyboard shortcut: press **F** to fly. On the game screen F opens the big map in Fly mode, on the big map opened the usual way it switches to Fly mode, and in Fly mode it takes off for the spot you picked (or tells you why it can't). The game's own F still wins when it has a 14th button at the bottom of the screen, or Cheat Teleport on the big map, except in Fly mode, where F always takes off. F does nothing while you type in a text box, and Ctrl+F, Shift+F and a held-down F do nothing. Now `TN_Fly_v3.3.js`; delete `TN_Fly_v3.0.js`. `TN_Fly_v3.0.mod` keeps its name and didn't change." },
        { mod: "Beth's Slaves (3.3.2)", text: "New. A slave can work a Turn Tricks shift at Beth's Busty Broads beside you, and the shift pays double. Once a slave other than Reaha lives aboard your ship (the slyveren slavebreaker, the Blue Viper with Snake Collars, Sera once she's your slave, or any other slave), the **How much are you putting on offer?** menu (freelance or licensed) gets a **Bring Slave** button. Pick who works with you, or **Nobody**; the pick stays for later shifts and the button shows their name. At the end of the shift a paragraph tells how they worked the floor, then they hand over a take that matches yours: the same house cut, Kat's rate and Turning Tricks Bonus, times two. Reaha never counts. Setting: Options > **Android Mods** / **TN Mod Settings** > **Beth's Slaves**. Guide: `BETHS-SLAVES.md`. Files: `TN_BethsSlaves_v3.3.mod` + `TN_BethsSlaves_v3.3.js`." },
        { mod: "Steph Irson (3.3.2)", text: "Two longer scenes in her Sex menu. **Tribbing** (needs a pussy) has the two of you grinding your pussies together, with her milky chest, ears and cockvine tail joining in once she has them, and its own versions for naga and taur bodies. **69** (needs a cock, a pussy or both) has her straddle your face while she goes down on you; it is off for taurs, since a taur's mouth and crotch are at opposite ends. When Steele has a beak, her scenes say so: you kiss her with your beak, and the kiss in Blowjob lands on your beak. File: `StephIrson_v3.3.js` (same name)." },
        { mod: "Real Beaks (3.3.2)", text: "Every scene line about Steele's lips now says beak when Steele has one, not only `[pc.lips]`: \"you bite your lip\" reads \"you bite the lower edge of your beak\", \"a moan escapes your lips\" reads \"a moan escapes your beak\", and \"her lips against yours\" reads \"her lips against your beak\". The game writes Steele's lips by hand in about 4,700 places, so the mod rewrites each page as it is shown. Pussy lips stay lips (lower lips, nether lips, and \"your lips\" in a sentence about Steele's pussy), and so do other people's lips and \"your lips\" when Steele is the one talking. Switch: **Beak text in scenes** on its settings page. Lipstick and lip gloss can't be used with a beak: you can still buy them, and using one just says your beak has nothing to color and leaves it in your inventory (Lip Tease still works). File: `TN_RealBeaks_v3.3.js` (same name)." },
        { mod: "Steph Irson (3.3.2)", text: "Steph's cat ears now show from her second episode (the Gray Goo on Tarkus), the one where the game first shows them, together with her gray lips and eyes. After only her first episode she has no visible changes yet, so her talk, scenes, Appearance and Crew Party lines don't mention ears, and her **Mutations** talk waits for the second episode too. Files: `StephIrson_v3.3.js` and `TN_CrewParty_v3.3.js` (same names)." },
        { mod: "Qailla's Custom Ranged (3.3.2)", text: "New. Qailla in Gabtown on Dhaal can now build custom hardlight ranged weapons too: a **Custom Ranged** button sits next to her Custom Weapon, for the same 10,000 credits and 3 gems. Pick a Pistol (accuracy), Rifle (critical hit, armor-piercing), Shotgun (defense, crushing) or Bow (evasion), then the focus, resonance and trick gems, just like her melee order. **Smugglers get her best work:** x1.25 quality and Custom rarity (other classes get x1.15 and Rare), half the trick gem's usual power loss, and one free Smuggler's Touch: Smoke-Sight (aim isn't spoiled by blindness), Quickdraw (Flurry Bonus) or Lucky Shot (+5 critical hit). Guide: `QAILLA-RANGED.md`. File: `TN_QaillaRanged_v3.3.js`." },
        { mod: "Crew Party (3.3.2)", text: "New: **Tease** in a crewmate's fight orders (**Party** > their name, next to Guard). They put on a show for the foe you pick, using the game's own tease rules: more libido and sexier gear hit harder, a strong-willed foe can shrug it off, lust-immune foes don't care, and a tease that maxes out leaves the foe Charmed, like yours. It uses their move for the round, not Steele's. Tika and your varmint can't tease. With the Tease Restore mod on, crewmates' teases follow its Classic hit chance and Ignore enemy lust defense switches too (practice damage stays Steele's only); turn that off with **Crew use Tease Restore** on Crew Party's settings page. Copy the updated `TN_CrewParty_v3.3.js` (same name)." },
        { mod: "Game Fixes (3.3.2)", text: "Putting on your goo armor (Nova, or whatever you named her) no longer strips Steele. Before, her Inventory equip sent your outfit to the bag, so asking her to **Stay** on the ship as crew left Steele with nothing but underwear. Now, with **Clothing Slot** on and its slot empty, the outfit moves into the Clothing slot and stays on under her, and when she stays on the ship it goes back up into the Armor slot. Without Clothing Slot, or with something already in that slot, the outfit still goes to the bag (the game has one slot for it), and **Stay** puts it back on. The same goes for **Take** and for when she rejoins you on her own. The omnisuit, gooey coverings, the TamaniCorp collar and the hardlight taur and naga suits keep the game's rules. File: `TN_GameFixes_v3.3.mod` (same name)." },
        { mod: "Game Fixes (3.3.2)", text: "Fixed today's goo armor change stopping the patcher with \"MISS TN_SecondAccessory_v3.2.mod\" when **Second Accessory Slot** is on. Both mods edited the same line of the game's Equip button; Game Fixes now hooks in just before that line, so the two patch together in any order, with old or new Second Accessory files. Nothing changes in game. File: `TN_GameFixes_v3.3.mod` (same name)." },
        { mod: "Crew Party (3.3.2)", text: "Fixed: the **Swap** button in a crewmate's menu could stop the game with \"Button config for a button called Swap may have an erroneous argument left over from Actionscript!\". That button is now **Switch Out** (since the menu fix above), and every Crew Party button is set up the game's way. The **Again** button after **Interact** on the Party screen also shows its own tooltip now (\"Back to the party.\"). Copy the updated `TN_CrewParty_v3.3.js` (same name)." },
        { mod: "Extra Weapon Slots (3.3.2)", text: "New. Once Steele has four arms (the **Four Arms** perk from the four-arms pill), one extra **Melee** box shows beside the Melee slot and one extra **Ranged** box beside the Ranged slot in the inventory's Current Equipment panel (four weapon boxes in all), each 25% smaller than a normal slot. Tap a box to hold a weapon from your inventory in it, swap it or take it back. In fights, a filled box strikes once more right after your own melee attack or shot, with that weapon (turn this off with **Extra strikes** on its settings page). Without four arms the boxes don't show, and weapons in them go back to your inventory. Before removing the mod, use **Put weapons back** on its settings page. Guide: `EXTRA-WEAPONS.md`. Files: `TN_ExtraWeapons_v3.3.mod` and `TN_ExtraWeapons_v3.3.js`, plus `enabled.txt`." },
        { mod: "Four Arms (3.3.2)", text: "New. Jade on Tavros sells **Quadrarm**, a pill that grows Steele a second pair of arms (1,500 credits). The first pill grows two arm buds on Steele's sides, a second pill grows them into full arms with hands, and Steele gets the **Four Arms** perk. Legs stay as they are. The new arms always match the first pair, and the Look screen describes them. A four-armed bear-morph (from **Chocolate Bear Cake**) reads as a **roravan**, Bhakar's race; losing the arms or the bear coat puts the old race name back. **Lose the extra arms** on its settings page takes them away again (use it before removing the mod). Guide: `FOUR-ARMS.md`. Files: `TN_FourArms_v3.3.js` and `TN_FourArms_v3.3.mod`, both in `enabled.txt`." },
        { mod: "Changelog", text: "Shows Modv3.3 as installed. Now `TN_Changelog_v3.3.js`; delete `TN_Changelog_v3.2.js`." }
      ]
    },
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
