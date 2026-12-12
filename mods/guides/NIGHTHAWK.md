# Nighthawk

A transformative that **Jade** sells on Tavros. It turns Steele into a four-winged avian
nighthawk: dark brown feathers mottled with black and speckled with white, big dark eyes, a short,
wide-gaped beak, feathered ears, avian arms, taloned legs, a notched tail with a white band, and
two pairs of long, pointed wings with a white bar near each tip.

File: `TN_Nighthawk_v3.3.js` (one file, in `enabled.txt`). The Echolocation button also needs
`TN_CombatHooks.mod`, which is already in `enabled.txt`.

## Getting it

Open Jade's shop on Tavros. The **Moonseed** (inventory name
`Moonseed`) is 1,500 credits.

## What it does

Eat it from your inventory. Like the game's Amber Seed, one Moonseed makes 1 to 4 changes, picked
at random from what's still left for you:

| Stage | Needs | Changes |
|---|---|---|
| 1 | Nothing | Dark brown feathers mottled with black, white speckles, dark brown feather hair, big dark avian eyes |
| 2 | The nighthawk plumage | Short, wide-gaped avian beak, feathered avian ears, feathered avian arms, two taloned avian legs (taur and naga bodies become two legs), one avian tail, a first pair of avian wings (wings you already have turn avian), and every cock and pussy turns avian and dark teal |
| 3 | Avian wings | The second pair of wings (more than four drop to exactly four), the **Echolocation** perk, and it sheds horns, antennae and gills |

When nothing is left, the Moonseed says so and does nothing else. It never adds or removes cocks or
pussies, and leaves synthetic parts and a Goo Crotch alone.
With TN Real Beaks on, the beak is a real beak.

**Race name:** with the full look (an avian body, exactly four avian wings and the nighthawk
plumage), the game calls Steele a **nighthawkrian**. Short forms, like `[pc.raceShort]`, say
**nighthawk**. The avian perks (Hollow Bones, Oviposition) aren't needed. A two-winged avian with
the plumage is still avian (or whatever the game picks), and a plain avian stays avian. New cocks
grown later come out avian.

## Echolocation

A special attack in combat, 10 energy, for a Steele with the Echolocation perk. Steele gives a
sharp nighthawk *peent!* and a string of high clicks, and the echoes paint the fight in their
head. For the rest of the fight, blindness doesn't count against Steele: Blinded, smoke, Lust Smoke
and pitch darkness no longer cause blind misses or the blind tease penalty. The Blinded status
itself stays on the status bar and wears off as usual. The button greys out while it's active.

## Seeing in the dark

A nighthawkrian who knows Echolocation (four avian wings, the nighthawk plumage and the perk) sees
in the dark all the time, no button needed. The game's only darkness effect is **Pitch Black**, in
Saendra's dark hangar fight: it lowers aim and reflexes by a third and counts as blindness. It no
longer touches such a Steele. Darkness outside of fights is only story text in the game, with no
penalty, so there's nothing there to change.

## Bat-morphs

Bat-morphs get both gifts too, with no Moonseed or perk needed: the **Echolocation** button in
combat and seeing in the dark. A bat-morph is any Steele the game itself calls a bat race:
vampire batfolk, fruit batfolk, flying fox-morph or vampire bat-morph (a "half-" in front counts).
A bat's Echolocation is a train of loud, high clicks: too high for most humans to hear, but
ausar and other sharp-eared races hear them clearly. Turning the mod off
takes both away from bats as well.

## Settings

Android Mods / TN Mod Settings > **Nighthawk** shows what the mod does and Steele's race right
now. The Android switch turns the mod off: Jade stops selling the Moonseed, the race name goes back
to the game's own pick, the Echolocation button hides, and pitch darkness counts again. Moonseeds you already have still
work.

## Removing the mod

Everything the Moonseed changes is the game's own body data, so the changes stay. The game will
call Steele avian (or a near match) again. Sell or eat any Moonseeds in your inventory first.

## Testing

Tested headless (a 0.9.169 copy with the full NestPatcher build and a player's save): Jade's shop
gets the Moonseed and other shops don't, every stage applies with clean text, the appearance screen
shows four wings and white speckles, the race reads nighthawkrian / nighthawk, Echolocation removes
blindness while active, a nighthawkrian and a batfolk Steele ignore Pitch Black, a batfolk Steele gets the Echolocation button, and genitals turn avian and dark teal, and a save round trip keeps Moonseeds. Not tried in the real game yet.
