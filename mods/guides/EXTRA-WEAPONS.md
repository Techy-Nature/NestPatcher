# Extra Weapon Slots (Modv3.3, patch 3.3.2)

Files: `TN_ExtraWeapons_v3.3.mod` and `TN_ExtraWeapons_v3.3.js` (both listed in `enabled.txt`).
Works on TiTS 0.9.169 and 0.9.170. Needs `TN_CombatHooks.mod` for the extra strikes, and the
four-arms pill mod for Steele's four arms.

## What it does

Once Steele has four arms (the **Four Arms** perk from the four-arms pill), the inventory's
Current Equipment panel shows:

- one extra **Melee** box just inside Steele's Melee slot, and
- one extra **Ranged** box just inside Steele's Ranged slot.

That makes four weapon boxes in all. Each extra box is 25% smaller than a normal slot (the same three-quarter size as Crew Party's
boxes). Without four arms the boxes don't show at all.

## Using the boxes

1. Open your inventory.
2. Tap an extra box. A small window lists the melee (or ranged) weapons you're carrying.
3. Tap a weapon to hold it in that box. Tap the box again to swap it or pick **Take it back**.

## In fights

A filled extra box strikes once more right after Steele's own melee attack (Swing) or shot,
with that weapon: one extra melee strike and one extra shot at most. The weapon is only swapped in for its own strike, so Steele's main weapon, stats and gear don't
change. The extra strike is skipped if the foe goes down. Foes and crewmates don't get them.

To only carry the weapons without the extra strikes: **Options > TN Mod Settings > Extra Weapon
Slots > Extra strikes: Off**.

## Losing the arms, and removing the mod

- If Steele loses the four arms, the weapons in the extra boxes go back to the inventory (the
  next time the inventory opens or a save loads). Any that don't fit stay in the boxes until
  there's room, and they don't strike.
- The weapons are kept in the save (`flags.TN_EXTRA_WEAPONS`), so removing the mod doesn't
  delete them; they come back if the mod is put back. To get them into the inventory before
  removing the mod, use **TN Mod Settings > Extra Weapon Slots > Put weapons back**.
