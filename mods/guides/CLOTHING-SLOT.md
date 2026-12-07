# Clothing Slot

Lets Steele wear clothes with armor: a dress, suit or jumpsuit under it, or a coat or jacket over
it. Files: `TN_ClothingSlot_v3.2.mod` and `TN_ClothingSlot_v3.2.js` (both go in `enabled.txt`).

## Where it is

Open your inventory. The **Current Equipment** panel gets a new box on the left, under **Tent**.
That's the Clothing slot. Hover it (or tap it) to see what's in it and whether it's over or under
your armor. Click it to show your clothing items in the list, the same as clicking **Armor**.

## What fits

Any item the game calls clothing (the outfits, dresses, uniforms, suits and coats that normally go
in the Armor slot). Armor itself always stays in the Armor slot.

| Layer | Items |
|---|---|
| **Over** the armor | Federal greatcoat, sleek parka, thermal jacket, Khan's lab coat, warlock's coat, witch's robe |
| **Under** the armor | every other clothing item |

You can flip any item between over and under in the settings (below).

These keep the game's own rules and never go in the Clothing slot: the Omnisuit and its collar,
the TamaniCorp collar, goo armor, gooey coverings and the hardlight taur and naga suits.

## Wearing clothes with armor

1. Wear your armor as usual.
2. Open your inventory, pick a clothing item and press **Equip**.
3. It goes in the Clothing slot. Anything already there goes back to your inventory.

The other way round works too:

1. Wear a dress (or any clothing) as usual. It sits in the Armor slot.
2. Equip a piece of armor.
3. The dress moves down to the Clothing slot and stays on; the armor goes in the Armor slot.

A coat works the same: equip a coat over a dress and the dress moves to the Clothing slot with the
coat in the Armor slot.

## Taking things off

- Select the Clothing box and press **Unequip** to take the clothes off.
- Select the Armor box and press **Unequip** to take the armor off. The clothes stay on and move
  up into the Armor slot, so the game sees them as your outfit.
- Scenes that strip or take your gear (taking your armor, taking your clothes, losing all your
  items) take the Clothing slot too, and give it back when they give back your armor.

## What it counts for

- **Cover**: an open or revealing armor over a dress doesn't leave you naked. Clothes that show
  your chest, crotch or butt themselves still do.
- **Stats**: attack, crit, bonus damage, defense, evasion, resistances and sexiness from the
  clothes all count.
- **Descriptions**: your gear reads in layer order, like "Federal greatcoat, armor, panties" or
  "armor, little black dress, bra, panties".

Scenes written for a single outfit only look at the Armor slot, so a scene may describe your armor
and not mention the dress under it.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Clothing Slot**:

- **Wear it over / under the armor**: flips the item in the Clothing slot to the other layer.
  It remembers this for that kind of item.
- **Keep clothes on under new armor**: On (the default) keeps your clothes on when you equip
  armor. Off sends them back to your inventory, the game's normal behaviour.
- **Unequip the Clothing slot**: moves the item to your inventory.

Settings are saved on this device. Switching the mod off stops new items going into the Clothing
slot; anything already in it stays on until you take it off.

## Second Accessory

If you use the Second Accessory mod too, the Clothing box and the Accessory 2 box share one row:
Clothing on the left, Accessory 2 on the right. Either order in `enabled.txt` works.
Clothing Slot v3.2 works with `TN_SecondAccessory_v3.2.mod` and with the older
`TN_SecondAccessory_v1.0.mod`.

## Before you remove the mod

Take off whatever is in the Clothing slot first (Unequip, or the button in the settings). A save
made with something in the slot keeps it there, and without the mod the game can't see that slot,
so the item is lost.

## For modders

- The slot is `pc.inventory.equippedItems.tnClothing`; read it with `pc.inventory.tnClothing`
  (the game's empty-slot item when nothing's there). `takeTnClothing()` / `giveTnClothing()` take
  and return just that slot.
- Console: `tnClothingSlot.settings()`, `tnClothingSlot.list()`,
  `tnClothingSlot.planFor(item)` (where an item would go).
