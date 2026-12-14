# Badger

A transformative that **Jade** sells on Tavros. It turns Steele into a badger, using the game's
own badger parts (the same ones Dr. Badger's ray uses): thick, grizzled silver-gray fur with white
stripes, a black-and-white badger muzzle, round badger ears, clawed badger arms, flat-footed badger
legs and a short, fluffy badger tail.

File: `TN_Badger_v3.3.js` (one file, in `enabled.txt`). The Badger Fury button also needs
`TN_CombatHooks.mod`, which is already in `enabled.txt`.

## Getting it

Open Jade's shop on Tavros. **Badger Jerky** is 1,500 credits a stick. It's a food item: a long stick of smoky, honey-glazed jerky.

## What it does

Eat it from your inventory. Like the game's Amber Seed, one stick of Badger Jerky makes 1 to 4 changes,
picked at random from what's still left for you:

| Stage | Needs | Changes |
|---|---|---|
| 1 | Nothing | Thick grizzled silver-gray fur, white stripes, white-streaked black hair, small black eyes, round badger ears |
| 2 | The badger fur | Badger muzzle (the game's own text draws the white nose and the white stripe up the brow), clawed badger arms, two plantigrade badger legs (taur and naga bodies become two legs), one short, fluffy badger tail |
| 3 | The badger muzzle | The **Badger's Grit** perk, and it sheds horns, antennae, gills and wings (wings only while **Shed wings** is On) |

When nothing is left, the jerky says so and does nothing else. It never touches cocks, pussies,
breasts or size. The game has no badger genitals, so they stay as they are.

**Race name:** the game already has a badger race. With the full look (fur, badger face with
muzzle, ears, arms, legs and tail), the game calls Steele a **badger** on its own, with its usual
prefixes like "amazonian". Short forms, like `[pc.raceShort]`, say **badger**. This mod adds
nothing to the race list.

## Badger Fury

A special attack in combat, 15 energy, for a Steele with Badger's Grit. Steele snarls and tears
into one foe with their claws: two swipes of kinetic damage based on level and physique, or three
swipes when Steele is below half health. Each swipe can miss a foe with quick enough reflexes.

## Settings

Android Mods / TN Mod Settings > **Badger** shows what the mod does and Steele's race right now.

- **Shed wings: On / Off** (default On). Off: the jerky leaves your wings alone. The game still
  calls you a badger with wings.

The Android switch turns the mod off: Jade stops selling Badger Jerky and the Badger Fury
button hides. Jerky you already have still works.

## Removing the mod

Everything the jerky changes is the game's own body data, so the changes stay, and the game keeps
calling Steele a badger. Sell or eat any Badger Jerky in your inventory first.

## Testing

Tested headless (a 0.9.169 copy with the full NestPatcher build and the player's save, 57 checks):
Jade's shop gets Badger Jerky and other shops don't, it's a food item, a stick survives a save round trip,
every stage applies with clean text, the race reads badger, the appearance screen shows the badger
muzzle and stripes, genitals and breasts stay the same, Badger Fury hits two or three times and a
very quick foe dodges, Shed wings Off keeps wings, a taur body becomes two legs, and turning the mod
off stops sales and hides the button. Not tried in the real game yet.
