# Inventory Size

Crew Size, but for Steele's own pack: more inventory slots. Files: `TN_InventorySize_v3.2.mod` + `TN_InventorySize_v3.2.js`.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Inventory Size**.

- **x1 / x2 / x5 / x10**: multiplies your slot count. x1 leaves it as the game has it.
- **No inventory limit**: 999 slots, whatever the multiplier says.

The page shows your slots now and the game's own number. The setting is saved in your save file
(flags `TN_INV_MULT` and `TN_INV_UNLIMITED`), so each save keeps its own choice. Save the game after
you change it.

## What counts

The multiplier applies to the whole slot count, bonuses included: the base 10, the Hidden Loot perk,
backpack upgrades and armor or accessories that add slots. 14 slots at x5 is 70.

Everything that checks your space uses the new number: picking up loot, buying in shops, trading,
the **Inventory Full** warning and **Inventory Slots Used** on the inventory screen.

Not changed: NPC inventories, ship storage, ship gadget and weapon slots, and how many of an item
fit in one stack.

## Lowering it

If you lower the multiplier (or untick No inventory limit) while carrying more than fits, the
game's normal **Inventory Full** screen asks you to use, drop or store the extra, the same as when
you lose a backpack. Nothing is deleted on its own.

## Turning it off

Android: switch **Inventory Size** off and the slot count goes back to the game's own number.
Desktop: put `#` in front of both `TN_InventorySize_v3.2` lines in `enabled.txt` and patch again. Either
way, carry no more than the game's own number first, or you'll get the Inventory Full screen.
