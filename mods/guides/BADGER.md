# Badger

A transformative that **Jade** sells on Tavros. It turns Steele into a badger, using the game's
own badger parts (the same ones Dr. Badger's ray uses): thick, grizzled silver-gray fur with white
stripes, a black-and-white badger muzzle, round badger ears, clawed badger arms, flat-footed badger
legs and a short, fluffy badger tail. It also adds badger cocks and pussies, which the game
doesn't have on its own.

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
| 2 | The badger fur | Badger muzzle (the game's own text draws the white nose and the white stripe up the brow), clawed badger arms, two plantigrade badger legs (taur and naga bodies become two legs), one short, fluffy badger tail, badger cocks and pussies (below) |
| 3 | The badger muzzle | The **Badger's Grit** perk, and it sheds horns, antennae, gills and wings (wings only while **Shed wings** is On) |

When nothing is left, the jerky says so and does nothing else. It never touches breasts or size.

## Badger cocks and pussies

The game has no badger genitals, so this mod adds them. One stage 2 change turns every cock and
pussy at once:

- **Badger cock:** dusky pink, in a furry sheath, with a knot at the base (knot size like a
  canine cock's) and a new **Curved Tip** flag: the head hooks up and over at the end like a
  little scoop. Sizes stay the same.
- **Badger pussy:** works like the game's canine pussy (dusky pink, one clit, at least fairly wet
  and fairly loose).

The game describes them in its own scenes as badger or mustelid ("knotted mustelid shaft",
"curve-headed badger prick", "scooped tip", "badger cunt"), and the Look screen adds "It ends in a
curved tip that hooks up and over like a little scoop." to each badger cock. Synthetic parts and a
Goo Crotch are left alone, the same as the game's own transformatives.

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
- **Make badger parts canine:** turns any badger cocks and pussies into the game's canine ones.
  Use it before removing the mod. The page shows how many badger parts Steele has.

The Android switch turns the mod off: Jade stops selling Badger Jerky and the Badger Fury
button hides. Jerky you already have still works.

## Removing the mod

1. Open TN Mod Settings > **Badger** and press **Make badger parts canine**. Without the mod, the
   game doesn't know how to describe a badger cock or pussy.
2. Sell or eat any Badger Jerky in your inventory.
3. Remove the mod. Everything else the jerky changed is the game's own body data, so it stays, and
   the game keeps calling Steele a badger.

## Testing

Tested headless (a 0.9.169 copy with the full NestPatcher build and the player's save, 76 checks):
Jade's shop gets Badger Jerky and other shops don't, it's a food item, a stick survives a save round trip,
every stage applies with clean text, the race reads badger, the appearance screen shows the badger
muzzle and stripes, all 6 cocks and 3 pussies on the save become badger ones with the same sizes,
their names say badger or mustelid (never dog), the Look screen shows the curved tip on every cock,
a badger cock survives a save round trip, canine cocks are still made the game's way, a synthetic
cock and a Goo Crotch are left alone, Make badger parts canine works, breasts stay the same, Badger Fury hits two or three times and a
very quick foe dodges, Shed wings Off keeps wings, a taur body becomes two legs, and turning the mod
off stops sales and hides the button. Not tried in the real game yet.
