# Dzaan

A transformative that **Nevrie** sells at the Xenogen store on Myrellion. It turns Steele into a
dzaan, using the game's own dzaan parts (the ones Jasvalla, Ardia, Kaska and Nevrie have): smooth
dark skin, colorful hair with matching eyes, long triangular dzaan ears, the dzaan face, arms and
tiptoeing legs, and the game's own keratin-nubbed dzaan cock. It also adds dzaan pussies, which
the game doesn't have on its own.

File: `TN_Dzaan_v3.3.js` (one file, in `enabled.txt`). The Dzaan Allure button also needs
`TN_CombatHooks.mod`, which is already in `enabled.txt`.

## Getting it

Open Nevrie's shop at the Xenogen store on Myrellion. **Heloith Honeyfruit** ("Honeyfruit" in
your inventory) is 1,500 credits each. It's a food item: a sweet, dusky purple fruit from the
dzaan homeworld, Heloith IV.

## What it does

Eat it from your inventory. Like the game's Amber Seed, one Honeyfruit makes 1 to 4 changes,
picked at random from what's still left for you:

| Stage | Needs | Changes |
|---|---|---|
| 1 | Nothing | Smooth dark skin (brown, bronze, caramel or chocolate) and no beard, colorful hair, round eyes in a color that matches the hair, long triangular dzaan ears, and 2 to 4 inches of height a change until you're 6' 2" (it never shrinks you) |
| 2 | The dark skin and the ears | Dzaan face (keratin spots on the forehead and cheekbones), dzaan arms, two tiptoeing dzaan legs (taur and naga bodies become two legs), no tail, wider hips, and the genitals (below) |
| 3 | The dzaan face | The **Dzaan Allure** perk; horns or markings (below); and it sheds antennae, gills and wings (wings only while **Shed wings** is On) |

When nothing is left, the fruit says so and does nothing else. It never touches breasts.

### Alpha or beta

Dzaan come as alphas (hermaphrodites) and betas (women). The fruit goes by whether Steele has a
cock when a stage 3 change comes up:

- **Alpha (has a cock):** two keratin dzaan horns, which grow an inch a fruit up to four inches.
  Other horns are replaced.
- **Beta (no cock):** no horns (it sheds any), and dark brown spots or stripes instead.

It doesn't add or remove a cock or a pussy.

## Genitals

One stage 2 change turns every cock and pussy at once:

- **Cocks** become the game's own dzaan cock (smooth, with darker keratin nubs). Any shorter than
  9 inches grow to 9. A Steele with a cock and no balls gets two plump ones.
- **Pussies** become **dzaan pussies**, new to the game and added by this mod: a long canal
  (+50 bonus capacity), at least a little wet, one clit at least an inch long, the same color the
  game gives a dzaan cock. The game describes them as dzaan ("dzaan cunny", "dzaan vagina").

Synthetic parts and a Goo Crotch are left alone.

## Addictive seed and Cumpressionine

A dzaan alpha's cum carries the race's mildly addictive compounds. With Dzaan Allure and a cock,
Steele's seed counts as addictive, and the Look screen says so. A suppressant turns it off: a
**Cumpressionine** status effect on Steele (the daily pill from the Cumpressionine mod), or
`window.tnCumpressionine.active(c)` returning true. The Look screen then says the suppressant is
keeping it harmless.

The game has no way for other characters to get addicted to Steele's cum, so this only changes
the Look screen and the Dzaan Allure move.

For other mods: `tnDzaan.isAlpha(c)` and `tnDzaan.seedAddictive(c)`.

## Dzaan Allure

A special in combat for a Steele with the perk, **10 energy**. Steele sways and lets their scent
do the work: pheromone lust damage based on level and libido. An alpha whose seed isn't
suppressed adds drug lust damage on top.

## Race

The game already has a dzaan race (face, ears, arms, legs, horns, no tail, 6' tall, dzaan cock).
With enough of the look, the game calls you a dzaan ("dzaan-morph") on its own. This mod adds
nothing to the race list. A beta Steele, with no horns or cock, still reads as a dzaan.

## Settings

TN Mod Settings > **Dzaan**:

- **Shed wings: On/Off** (default On). Off keeps your wings.
- **Make dzaan pussies human**: use this **before removing the mod**, or the game won't know how
  to describe them. Dzaan cocks are the game's own, so they stay as they are.

Turned off with the Android switch, Nevrie stops selling it and the Dzaan Allure button hides.
Fruit and changes stay.

## Removing it

1. TN Mod Settings > Dzaan > **Make dzaan pussies human**.
2. Sell or drop any Honeyfruit.
3. Remove `TN_Dzaan_v3.3.js` from `enabled.txt` and repatch.

Everything else it changed is the game's own body data and stays.

Console: `tnDzaan._eat(n)`, `tnDzaan._available()`, `tnDzaan._stage()`, `tnDzaan.status()`,
`tnDzaan.seedAddictive()`.
