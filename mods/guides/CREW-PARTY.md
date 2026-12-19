# Crew Party

Two party slots let Steele take combat-ready crewmates out on adventures. They fight beside you,
talk about where you are and who you're fighting, carry gear you give them, and level up with
perks you pick for them. The mod also raises Steele's level cap from 13 to 15, with two new perks
per level for each class.

Files: `TN_CrewParty_v3.3.mod` and `TN_CrewParty_v3.3.js` (both go at the end of `enabled.txt`).

## The two slots

Open your **Inventory**. Two new boxes sit beside your accessory slots:

- **No Clothing Slot or Second Accessory:** two three-quarter-size boxes just inside **Accessory**.
- **Clothing Slot only:** on the far side of the Clothing row, party 1 full size in the corner and
  party 2 at three-quarter size beside it.
- **Second Accessory only:** the same, mirrored, on the far side of the Accessory 2 row.
- **Both:** one half-size box just inside each accessory.

Tap a box to pick who goes in it, or **Leave the slot empty**. Only crewmates who are on your ship
right now show up in the list.

Tap a filled box once to select it, like any equipment slot. Then press **Interact** in the
inventory's bottom row of buttons to hear what that crewmate thinks of where you are. Tap the
selected box again to swap them or leave the slot empty.

For everything else, press **Party** in the Codex:
- **Codex > Log > Companions:** bottom row, when Quest Helper is on.
- **Codex main page:** the empty bottom-left spot, when Quest Helper is off.
- **Any other Codex page:** in the left bar under **Wiki**, whether Quest Helper is on or off.

Rooms don't get a Party button. On your ship, Party shows whenever a crewmate can come along. Once you
leave the ship, it only shows while someone is in your party. It shows who's with you, and for each slot: **Gear**, **Perks**, **Orders / Own Thing**, **Swap** and
**Leave Aboard**. **Interact** has them comment on where you are.

## Who can come along

| Crewmate | Career | Joins at |
|---|---|---|
| Anno | Tech Specialist | 4 |
| Dane | Mercenary | 8 |
| Feruze | Mercenary | 10 |
| Overqueen | Smuggler | Steele's level, and keeps matching it |
| Penny | Smuggler + Mercenary | 3 |
| Tika | Tech Specialist + Healer | 3 |
| Zero Plus | Tech Specialist + Healer | halfway through 9 |
| Syri | Mercenary | 3 |
| Shekka | Tech Specialist | 4 |
| Paige | Mercenary | Steele's level when she first comes along |
| Paulette | Mercenary | 4 |
| Eitan | Mercenary | 9 |
| Kiro | Smuggler | 5 |
| Amber | Mercenary | 4 |
| Slyveren slave | Smuggler | 10 |
| Olympia | Tech Specialist | 10 |
| Sam | Smuggler | 5 |
| Wulfe | Tech Specialist | 5 |
| Gianna | Tech Specialist | 4 |
| Kase | Tech Specialist + Mercenary | 3, once his broken arm has healed |
| Your varmint | Mercenary | 6, fights with claws |
| Ramis | Mercenary | Steele's level when she first comes along |
| Azra | Smuggler | Steele's level when she first comes along |

The Overqueen needs Kitty's `OverqueenRecruit` mod and must be on your crew.

## Tika in your Accessory slot

The game's **Tika nurse droid** accessory still works as before. While Tika rides along there she
earns half the XP from your fights. She can't take a party slot while you're wearing her.

## In a fight

Your party joins any ground fight Steele is in. A **Party** button appears on the combat menu
(slot 12, or 13, 11, 10 if taken):

- **Party Talk:** everyone comments on the enemy.
- Pick a crewmate for **Attack**, **Shoot**, **Guard**, their healer moves and specials, and
  **Orders / Own Thing**. Giving orders doesn't use Steele's turn.

On **Own Thing** they fight on their own. A crewmate who can't reach a flying foe with melee uses
their gun, or swings at someone on the ground instead.

## Gear

**Party > Gear** gives a crewmate a melee weapon, gun, armor, shield or accessory from your
inventory. **Take Back** returns it. Dane gets an **Offhand** slot for a second electrified blade.

## Levels and perks

Party crewmates earn the same XP Steele does from fights you win. Each level opens a perk pick
from their career tree (two picks if Unlocked Perks has Both abilities on). Pick them in
**Party > Perks**. **Change Perks** clears their picks so you can choose every level again.

## Healer perks (Tika and Zero Plus)

Healing moves don't work on robots unless they say so.

| Level | Move | What it does |
|---|---|---|
| 1 | Healing Mist | 10 HP a turn to every non-robot ally for 3 turns, +5 a level |
| 2 | Healer's Touch | 20 HP to one ally (robots too), +10 a level |
| 3 | Arousing Mist | 15 lust to every foe, +10 a level |
| 4 | Power Point Poke | Foe can only use plain weapon attacks for 3 turns, +1 a level. Not robots |
| 5 | Poison Mist | 20 poison now, then 3 a turn for 3 turns. +1 to each a level. Not robots |
| 6 | LustPoison Mist | Arousing + Poison Mist: 32 lust and 30 poison, then 5 and 5 a turn for 5 turns |
| 7 | Regen Field | 8% max HP a turn for 4 turns, +1% a level |
| 8 | Antidote Mist | Clears poison, burning, bleeding, blindness and stuns, heals 10 HP |
| 9 | Calming Mist | Every ally loses 15 lust, +5 a level |
| 10 | Drowsy Mist | 50% chance each foe sleeps a turn, +5% a level. Not robots |
| 11 | Second Chance | Once a fight, a downed ally gets up with 25% HP |
| 12 | Repair Nanites | 20 HP to every robot ally, 15 shield to everyone |
| 13 | Barrier Mist | 25 shield to every ally, +8 a level |
| 14 | Adrenaline Mist | 20 energy to every ally, clears staggers and trips |
| 15 | Grand Remedy | Once a fight, 40% max HP, shields and cures to every ally |

## Steele's levels 14 and 15

| Class | Level 14 | Level 15 |
|---|---|---|
| Mercenary | Rampage / Suppressing Fire | Executioner / Unbreakable |
| Smuggler | Smoke and Mirrors / Ricochet | Dirty Fighting / Double Tap |
| Tech Specialist | Overcharge Grid / Repair Swarm | Gravity Well / EMP Cascade |
| Psionic | Mind Spike / Psychic Ward | Mass Suggestion / Telekinetic Crush |

## Settings

**Options > TN Mod Settings > Crew Party:** Join fights On/Off, Level cap 15 On/Off, Send everyone
home (empties both slots and gives back all gear).

## Removing the mod

Use **Send everyone home** first so the gear comes back to your inventory. Turn **Level cap 15**
off before removing the mod if Steele is above 13.

## What Eitan calls Steele

TN Mod Settings > Crew Party has a drop-down for this. Automatic has him say "my mate" only once you two have slept together (the game's EITAN_SEXED flag), and "buddy" before that. You can also pick: my mate, buddy, my friend, partner, friendo, bud, pal, chum, comrade, ally, packmate, captain, boss, chief, champ, sport, or Steele's own name.

## Your varmint's gender

Once a varmint is aboard your ship, TN Mod Settings > Crew Party has a drop-down for it: Not chosen (the game's default, which reads as "he" in fight text), Male (he/him), Female (she/her), They/them, or Neutral (it/its). The game itself only knows plural "they", so while your varmint is They/them and in your party, the mod fixes the verbs in fight text: "they dodge", "they are", "they have", while lines with the name stay "Tia connects with their claws". It changes the pronouns the game uses for your varmint in fights and anywhere else the game asks for them. Pick Not chosen before removing the mod.
