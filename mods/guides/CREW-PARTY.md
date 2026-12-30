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
right now show up in the list, and only while you're aboard: once you leave the ship, nobody new
can join, and anyone you left behind stays behind until you're back.

Tap a filled box once to select it, like any equipment slot. The inventory's **Inspect** button turns into **Look**
while a party box is selected; press it to open that crewmate's Appearance page (the game's own description; Penny, the Overqueen, Steph and your
varmint get one written for them), or **Interact** in the inventory's bottom row of buttons to
hear what that crewmate thinks of where you are. Tap the selected box again to swap them or
leave the slot empty.

For everything else, press **Party** in the Codex:
- **Codex > Log > Companions:** bottom row, when Quest Helper is on.
- **Codex main page:** the empty bottom-left spot, when Quest Helper is off.
- **Any other Codex page:** in the left bar under **Wiki**, whether Quest Helper is on or off.

Rooms don't get a Party button. On your ship, Party shows whenever a crewmate can come along. Once you
leave the ship, it only shows while someone is in your party. It shows who's with you, and for each slot: **Gear**, **Perks**, **Orders / Own Thing**, **Swap** and
**Leave Aboard**. **Interact** has them comment on where you are.

## A crewmate's menu

**Party** on the Codex, then a crewmate's name, opens their menu:

- **Gear:** their equipment screen, with their own picture in the middle, the way yours shows in
  the Inventory. Tap a box beside it, or the buttons below, to give or take back an item.
- **Perks:** their level-up picks.
- **Behavior:** **Orders** (they wait for yours each round) or **Own Thing** (they fight on their own).
- **Switch Out:** swap them for another crewmate, or leave them aboard. Aboard your ship only.

## Who can come along

| Crewmate | Career | Joins at |
|---|---|---|
| Anno | Tech Specialist | 4 |
| Dane | Mercenary | 8 |
| Feruze | Mercenary | 10 |
| Overqueen | Smuggler | Steele's level when she first joins |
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
| Azra | Tech Specialist (or Smuggler, see [Azra's career](#azras-career)) | Steele's level when she first comes along |
| Steph | Huntress + Mercenary | Steele's level when she first comes along |
| Sophora | Assassin + Mercenary | Steele's level when she first comes along |

The Overqueen needs Kitty's `OverqueenRecruit` mod and must be on your crew. Steph needs the
`StephIrson` mod and must be on your crew. Sophora needs the `TN_Sophora` mod and must be on your
crew.

## Steph, the Huntress

Steph gets her Huntress moves by level, with no picks; her level-up picks come from the
Mercenary tree. Every Huntress move needs a bow in her Ranged slot. If you don't give her one, she
brings a primitive bow and a knife.

| Level | Move | What it does |
|---|---|---|
| 1 | Bow Proficiency | +3 Aim, bow shots 10% harder |
| 2 | Poisoned Arrows | Bow shot plus poison for 3 turns (not robots) |
| 3 | Bow Proficiency II | +3 Aim, another 10% |
| 4 | Aphrodisiac Arrows | Bow shot plus lust now and for 3 turns |
| 5 | Hunter's Hide | Her next shot comes from hiding, 50% harder |
| 6 | Opening Shot | A free arrow at the start of every fight |
| 7 | Ambush | Double damage from hiding, at blinded foes, and on the Opening Shot |
| 8 | Pinning Shot | Staggers and trips the target |
| 9 | Bow Proficiency III | +3 Aim, another 10% |
| 10 | Flash Arrow | Blinds the target for 2 turns or more |
| 11 | Volley | A shot at every foe for 70% damage |
| 12 | Bow Proficiency IV | +3 Aim, another 10% |
| 13 | Hunter's Mark | Her shots at one foe hit 30% harder for the fight |
| 14 | Barbed Heads | Poison and aphrodisiac last 2 turns longer and hit 50% harder |
| 15 | Explosive Arrows | 150% damage to the target, half to every other foe, and a burn |

Aim from Bow Proficiency stays within the game's usual cap of 5 per level. What she says on
adventures follows her show: no talk of mutations before her first episode's ending, then her
ears, lips and eyes, chest and tail as each episode adds them.

## Sophora, the Assassin

Sophora gets the moves she uses on Steele, by level, with no picks; her level-up picks come from
the Mercenary tree.

| Level | Move | What it does |
|---|---|---|
| 1 | Tri-Dart | Three light hits, plus poison for 3 turns (not robots) |
| 2 | Double Tap | Two pistol shots at one foe, 70% each |
| 3 | Rend | 120% blade hit that leaves the foe bleeding for 3 turns |
| 4 | Haymaker | 130% punch that knocks the foe down |
| 5 | Cross Strike | Two crossing blade strikes, 90% each |
| 6 | Leg Sweep | A light hit on every foe, tripping each one she connects with |
| 7 | Charge Shot | 160% pistol round that stuns on a hit |
| 8 | Head Cracker | 110% headbutt: stunned 1 turn, staggered 2 |
| 9 | Grapnel Dart | 80% hit, then tripped and staggered for 2 turns |
| 10 | Flurry | Four blade strikes, 55% each |
| 11 | Take Flight | Out of reach for a turn, then a 175% dive |
| 12 | Mag Dump | 60% shot at every foe, each one hit is staggered |
| 13 | Garrote | Stunned 2 turns, losing 8% of max HP each turn (not robots) |
| 14 | Battle Fervor | Passive: below half HP her Assassin moves hit 25% harder |
| 15 | Subdue | Once a fight: finishes a foe under 35% HP, or a 200% blow |


## Tika in your Accessory slot

The game's **Tika nurse droid** accessory still works as before. While Tika rides along there she
earns half the XP from your fights. She can't take a party slot while you're wearing her.

## In a fight

Your party joins any ground fight Steele is in. A **Party** button appears on the combat menu
(slot 12, or 13, 11, 10 if taken):

- **Party Talk:** everyone comments on the enemy.
- Pick a crewmate for **Attack**, **Shoot**, **Guard**, **Tease**, their healer moves and
  specials, and **Orders / Own Thing**. Giving orders doesn't use Steele's turn.
- **Tease:** they put on a show for the foe you pick, for lust damage. It follows the game's own
  tease rules (libido and sexiness raise it, willpower resists it, lust-immune foes ignore it, a
  maxed-out tease leaves the foe Charmed). Tika and your varmint can't tease.
  With **Tease Restore** on, their teases also follow its Classic hit chance and Ignore enemy
  lust defense switches (practice damage is Steele's only). **Crew use Tease Restore** on Crew
  Party's settings page turns that off for the crew.

On **Own Thing** they fight on their own. A crewmate who can't reach a flying foe with melee uses
their gun, or swings at someone on the ground instead.

## Gear

**Party > Gear** gives a crewmate a melee weapon, gun, armor, shield or accessory from your
inventory. **Take Back** returns it. Dane gets an **Offhand** slot for a second electrified blade.

## Levels and perks

Party crewmates earn the same XP Steele does from fights you win. The fight's report shows a line
for each of them under yours, with the XP they got and any level they reached. Each level opens a perk pick
from their career tree. With Unlocked Perks' Both abilities on, they get both perks at each level,
like Steele: levels where they only got one pick before open again, and **Take Both** takes both
at once. Pick them in **Party > Perks**. **Change Perks** clears their picks so you can choose every level again.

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

**Options > TN Mod Settings > Crew Party:** Join fights On/Off, Level cap 15 On/Off, Azra's career
(Tech Specialist or Smuggler), Send everyone home (empties both slots and gives back all gear).

## Removing the mod

Use **Send everyone home** first so the gear comes back to your inventory. Turn **Level cap 15**
off before removing the mod if Steele is above 13.

## Azra's career

Azra fights as a **Tech Specialist** (Nest's ask, Modv3.5). Before that she was a Smuggler.

1. Her fighting copy takes the game's Tech Specialist class, so the game's own Tech code treats her
   as one.
2. Tech perks come by level with no pick: Shield Tweaks (2), Static Burst (3), Armor Tweaks (4),
   Enhanced Dampeners (5), Shield Regen (6), Fight Smarter (7), Heroic Reserves (8), Advanced
   Shielding (9) and on up the tree.
3. Her picks come from the Tech tree: **Attack Drone** at level 2 gives her the game's combat drone,
   which zaps a foe every round while she has shields. Shield Booster, Power Surge, Gravidic
   Disruptor, Charge Shield, Overclock and the rest are there too, and she uses those moves on her
   own (or when you order her to).
4. Guns: Overcharge, Charge Weapon and the other gun moves need a gun in her Ranged slot. Give her
   one in **Party > Gear**.

**Switching careers:** TN Mod Settings > Crew Party > **Azra's career** picks Tech Specialist or
Smuggler. The perks you picked for each career are kept apart. Switching brings back the picks you
made for that career, and any level with no pick for it opens in **Party > Perks**.

**Old saves:** the first time she's loaded, her Smuggler picks are put away and every level she has
reached opens for Tech picks. Switch her to Smuggler to get the old picks back.

## What Eitan calls Steele

TN Mod Settings > Crew Party has a drop-down for this. Automatic has him say "my mate" only once you two have slept together (the game's EITAN_SEXED flag), and "buddy" before that. You can also pick: my mate, buddy, my friend, partner, friendo, bud, pal, chum, comrade, ally, packmate, captain, boss, chief, champ, sport, or Steele's own name.

## Your varmint's gender

Once a varmint is aboard your ship, TN Mod Settings > Crew Party has a drop-down for it: Not chosen (the game's default, which reads as "he" in fight text), Male (he/him), Female (she/her), They/them, or Neutral (it/its). The game itself only knows plural "they", so while your varmint is They/them and in your party, the mod fixes the verbs in fight text: "they dodge", "they are", "they have", while lines with the name stay "Tia connects with their claws". It changes the pronouns the game uses for your varmint in fights and anywhere else the game asks for them. Pick Not chosen before removing the mod.
