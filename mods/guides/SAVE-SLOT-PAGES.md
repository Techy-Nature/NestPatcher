# Save Slot Pages

A second page of save slots: Slots 15-28, next to the game's own Slots 1-14.

## What the game does

The Save Game and Load Game menus have 14 slots, and that number is fixed in the game's code.

## What this mod changes

- The Save Game and Load Game menus get **Previous Page** and **Next Page** in the left column, under **Save Slot Notice** and above **Export Global Data**. **Next Page** shows Slots 15-28, **Previous Page** goes back to Slots 1-14. The one you can't use right now is greyed out, and a line under them says which page and slots are shown (for example *Page 2 of 2: Slots 15-28*).
- The player preview in that column (your character, stats, System and Planet) leaves out the minimap. It spilled over the buttons at the bottom of the column and jumped when a save loaded. Switched off, the game's minimap is back.
- Earlier copies put these buttons in the button bar under the slots, where the game only shows 5 buttons, so they never appeared.
- Slots 15-28 work like the game's own: Save To Slot, Load From Slot, the bin to delete, save notes, the overwrite and load prompts, and keyboard or controller browsing.
- The menu remembers the page you picked until you close the game.
- Autosaves and cloud saves keep the game's 14 slots, and the page buttons hide there.

## Where the saves go

Your old saves stay in Slots 1-14, exactly where they were. Nothing is moved or renamed.

Slots 15-28 are stored the same way and in the same place as the game's own slots:

- Desktop: the game's `GameData` folder, as `TITS_Slot_14.json` (slot 15) up to `TITS_Slot_27.json` (slot 28), next to `TITS_Slot_0.json` to `TITS_Slot_13.json`.
- Android and browser: the game's own storage, under the same names.

The game's slot list (`TITS_Summary`) gets 14 more entries.

## Install

1. Copy `TN_SaveSlotPages_v3.3.mod`, `TN_SaveSlotPages_v3.3.js`, `enabled.txt` and `TN_Changelog_v3.3.js` into `nestmods`.
2. Repatch.

## Turning it off or removing it

Safe. Switched off (TN Mod Settings or the Android switch), or removed, the menus list all 28 slots in one long list, and every slot still saves and loads. Nothing is lost.
