# Reindeer

A reindeer-morph transformation. The game has deer (Deerium makes a deertaur, Deerium Lite a
two-legged deer-morph) but no reindeer, so this builds on the game's own deer parts and adds what
makes a reindeer: a thick gray-brown winter coat with a creamy white ruff and rump, broad snow
hooves, blue winter eyes, and antlers for every Steele, not just ones with a cock.

File: `TN_Reindeer_v3.4.js` (in `enabled.txt`). It uses the Core libraries in `CORE`
(TN_BodyTF, TN_Items, TN_Events, TN_MenuKit) and Jade's Specials (`TN_JadeCatalog_v3.3.js`).

## Getting it

Open Jade's shop on Tavros, press **Specials**, pick **Mammals**, then **Rangiferin**: 1,500 credits
a medipen. Without the mod libraries it sits in her normal Buy list.

## What it does

Use it from your inventory. Each pen makes one to three changes, picked at random from the stage
Steele is in.

| Stage | Changes |
|---|---|
| 1 | Thick fur, colored gray-brown. Furred deer ears. Deep blue deer eyes. |
| 2 | A long reindeer muzzle, furred to the tip of the nose. Two digitigrade legs on broad cloven hooves that click as you walk. A short, fluffy tail. Creamy white fur on the throat, chest and rump. With **Change genitals** on, every cock becomes the game's deer cock and every pussy the game's deer pussy, one per change. |
| 3 | Antlers: 8 points and 10 inches (small) or 14 points and 20 inches (large). |
| Then | The **Winter Coat** perk. |
| Later pens | Nothing. The pen says there's nothing left to change. |

Parts the game won't let change (a parasite tail, for example) are skipped.

## Winter Coat

While Steele is furred, the cold can't hurt them: Uveto's cold and anything else that checks the
game's cold damage. It works like the game's Wooly perk does for a woolly coat. The Look screen gets
a line about the coat. Lose the fur and the perk stays, but does nothing until the fur comes back.

## Race

With the full deer look and Winter Coat, the game calls Steele a **reindeer**. Half-races follow the
game's usual rules, so a Steele with other strong parts might read as an "amazonian reindeer".

## For other mods

Check for the **Winter Coat** perk: `pc.hasPerk("Winter Coat")`, or `window.tnReindeer.has(pc)`.
`window.tnReindeer.stage(pc)` gives 1 to 3 while changing, 4 when every part is in place and 5
with the perk.

## Settings

**Options > TN Mod Settings > Reindeer** shows Steele's race and stage.

- **Antler size:** By your look (default: small for a feminine Steele, large otherwise, picked when
  the antlers grow), Small or Large.
- **Change genitals:** on by default. Off leaves cocks and pussies alone.
- **Lose the reindeer look** puts back Steele's body from before the first pen and takes Winter
  Coat away. Anything else changed on those parts since then goes back too. Use it before removing
  this mod.
- Turning the mod off there stops Jade from selling Rangiferin, Winter Coat stops keeping out the
  cold and the race reads as deer again. Pens and body parts stay.
