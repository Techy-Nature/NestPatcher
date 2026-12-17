# Estallia's Hangar Pickup

Fixes the Federation Quest dead end after you offer Estallia a ride on your ship. Her colony meets
you at **Gildenmere's airfield on Myrellion**, by the embassy hangar next to your ship, instead of
at an old airbase in the desert.

File: `TN_EstalliaHangar_v3.3.js` (last line of `enabled.txt`). No `.mod` file, nothing to delete.
Checked against TiTS 0.9.170.

## The problem in the game

When you tell the War Queen "I can take you" (Federation Quest stage 8), the game means the
pickup to show up a day after your debrief with Lieve, as a **Remnants** button under
**Ship > Fly > Extra Loc.** That button also checks whether you own a capital ship, and in 0.9.170
that check always says no. So the button never shows, the colony never reaches Mhen'ga, and the
Gold Myr Embassy west of Esbeth stays locked.

## What the mod does

- When you offer the ride, Estallia tells you her daughters will wait in the embassy hangar
  beside your ship at Gildenmere's airfield. Gold myr are welcome in gold territory, outlaws or not.
- From the time the game would have shown its button (a day after your debrief with Lieve), a few
  cloaked gold myr wait by the embassy hangar whenever you're at your ship on Myrellion
  (**Airfield South**, where Megrez works). Press **Remnants** there.
- The pickup is the game's own scene with the desert parts rewritten for the airfield: the remnants
  come to your ship out of the embassy hangar, Megrez watches them go by, Estallia walks across the
  tarmac, and they all board your ship. About an hour passes.
- The flight to Mhen'ga and the landing at Esbeth after it are the game's own, word for word. They
  set Federation Quest stage 10 and the arrival timer, so the Gold Myr Embassy in West Esbeth opens
  two days after you land, and **Estallia's Court** opens with it.

## Already at stage 8?

Nothing to do. Patch with the mod, fly to Myrellion and walk to Airfield South. If a day has passed
since your debrief with Lieve, the **Remnants** button is there.

## Works with

- **Estallia's Court**: the court opens as soon as the game opens the embassy.
- The game's own airbase pickup is left alone. If a later game version brings its Remnants button
  back, both need stage 8, so whichever you use first is the only pickup.

## Turning it off

**Options > TN Mod Settings** (desktop) or **Android Mods** (Android) > **Estallia's Hangar Pickup**.
Off puts the game's own lines back (and with them the dead end in 0.9.170). The mod saves nothing of
its own; it only uses the game's quest flags.
