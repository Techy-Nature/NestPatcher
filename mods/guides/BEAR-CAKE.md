# Chocolate Bear Cake (bear transformation)

A mini chocolate cake that turns Steele into a big, shaggy brown bear-morph, a few changes per cake.

## File

- `mods/TITS-Mods/TN_BearCake_v3.3.js` (runtime mod)
- One line in `mods/TITS-Mods/enabled.txt`: `TN_BearCake_v3.3.js`
- Bear Hug needs `TN_CombatHooks.mod` (already in the pack). Everything else works without it.

## Getting it

**Jade's shop on Tavros** sells the **Chocolate Bear Cake** (inventory name "Choc. Bear Cake"), **1,500 credits** each. It's a food item, like the game's snacks. Eat it from your inventory; it also gives back 10 energy.

## What it does

Each cake makes 1 to 4 changes (the same odds as Amber Seed), picked from what's left for you:

| Stage | Needs | Changes |
|---|---|---|
| 1 | nothing | thick, shaggy **chocolate brown fur**; chocolate brown hair (if you have hair); round, furry **bear ears**; small **dark brown eyes** |
| 2 | the bear coat | short **bear muzzle** with a black nose; heavy furred **arms with thick claws**; two **plantigrade bear legs** on broad paws (taur and naga bodies become two legs); one **stubby bear tail**; a heavier build (thickness up to 70) |
| 3 | the bear muzzle | the **Bear Hug** perk; sheds **wings, horns, antennae and gills** |

Cocks and pussies are left alone (the game has no bear genitals). Locked parts stay locked and the cake says so.

When there's nothing left to change, a cake is just a very good cake (and 10 energy).

## About the parts

The game has no bear body parts. Its **panda** parts are bear-shaped (round ears, short muzzle, "bear-like claws", plantigrade paws, short tail), so the cake uses those.

For anyone with panda parts and a **bear coat** (brown, chocolate brown, dark brown, light brown, golden brown, reddish brown, cinnamon, russet, black or white fur), the words say **bear** instead of **panda**: the appearance screen and the `[pc.ears]`, `[pc.face]`, `[pc.legs]`, `[pc.feet]` and `[pc.tail]` words. A panda's coat (Pandaneen's "white and black") keeps the panda words.

## Race name

With the full look, the game calls Steele a **bear-morph** (short: **bear**). It's the game's own panda checklist plus the bear coat, so a bear beats panda, and a black-and-white panda is still a panda.

## Bear Hug

A special attack in combat, **15 energy**, once you have the Bear Hug perk. Steele crushes a foe in a bear hug for physique-based kinetic damage (10 + 2 per level + physique ÷ 1.5, give or take 15%), with a chance to leave them **stunned** for a round. Foes with higher physique resist the stun more often.

## Settings

**Options > TN Mod Settings > Bear (Chocolate Bear Cake)** shows Steele's race and whether Bear Hug is loaded. On Android, the mod's switch turns it off: Jade stops selling the cake, the race name and part words go back to the game's own (panda), and the Bear Hug button hides. Cakes and changes stay.

## Removing the mod

1. Sell or use up any Chocolate Bear Cakes first (the game can't load an item it doesn't know).
2. Remove the `TN_BearCake_v3.3.js` line from `enabled.txt` and delete the file.
3. Repatch.

Your body stays as it is, because the cake only changes the game's own body data. The game will call those parts panda parts again. The Bear Hug perk stays but has no button.

## Testing

Tested headless on 0.9.169 with the player's save (49 checks, run 3 times): item type, price and save/load; Jade's shop only; every change; clean text; race and short race; bear words on the appearance screen; a black-and-white coat stays panda; switch off; Bear Hug damage and stun; energy back. Not tested in the real game yet.
