# Four Arms

A transformative pill that **Jade** sells on Tavros. It grows Steele a second pair of arms, just
below the first, with hands to match. Legs stay as they are.

Files: `TN_FourArms_v3.3.js` and `TN_FourArms_v3.3.mod` (both in `enabled.txt`). The `.mod` adds the
second pair to the Look screen. Without it the pill still works, but Look only describes two arms.

## Getting it

Open Jade's shop on Tavros. **Quadrarm** is 1,500 credits a pill.

## What it does

Take it from your inventory.

| Pill | Changes |
|---|---|
| First | Two firm buds grow on Steele's sides, just below the arms. They don't count as arms yet. |
| Second | The buds grow into a full second pair of arms with hands. Steele gets the **Four Arms** perk. |
| Later pills | Nothing. The pill says Steele already has all the arms it can give. |

The second pair always matches the first. If another transformation changes Steele's arms (fur,
scales, claws), the Look screen describes all four that way.

## Roravan

A four-armed bear reads as a **roravan**, the race of Bhakar on Tavros. That needs the full bear
look from **Chocolate Bear Cake** (the game already calls Steele a "bear-morph") plus the Four Arms
perk. Half-races and taur bodies follow the game's usual rules, so you might read as an
"amazonian roravan", for example. Losing the second pair of arms or the bear coat puts the old
race name back, and so does turning this mod off.

## For other mods

Check for the **Four Arms** perk: `pc.hasPerk("Four Arms")`, or `window.tnFourArms.has(pc)`.
The buds don't count. Check each time rather than remembering it, because the perk can be taken away.

## Settings

**Options > TN Mod Settings > Four Arms** shows how many arms Steele has now.

- **Lose the extra arms** takes the second pair (or the buds) away again. Use it before removing
  this mod, or the Four Arms perk stays on the Perks screen.
- Turning the mod off there stops Jade from selling Quadrarm.
