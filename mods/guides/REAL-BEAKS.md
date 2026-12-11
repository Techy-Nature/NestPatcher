# Real Beaks

Makes a beak a **real beak**, not a muzzle shaped like one. Files: `TN_RealBeaks_v3.2.mod` +
`TN_RealBeaks_v3.3.js` (delete an older `TN_RealBeaks_v3.2.js`). `TN_PhoenixThunderbird_v3.2.js` replaces
`TN_PhoenixThunderbird_v2.5.js` (delete the old one) so its beak change uses the new text too.

## What the game does without it

Every beak in TiTS 0.9.169 (the avian face change, and our Ember/Storm Seed and Gryphonix beaks)
gives you two face flags: *muzzled* and *beak*. So the game treats your beak as a muzzle first:

- Appearance: "rather it looks like a beak, but is more like a muzzle in structure, retaining lips
  and teeth instead of sharp beak edges".
- The transformation: "you're left with a... beak? Except it doesn't feel like one at all...
  You now have a beak-like muzzle!"
- Sex scenes call it your *snout* or *muzzle*, and `[pc.lips]` are still "pouty lips".

## What it looks like with the mod

The upper and lower **tips are hard**, smooth keratin that close to a firm point. The **inner
edges stay soft** and flexible, so you can still purse and seal them. No teeth, just your tongue.

| Where | Before | After |
|---|---|---|
| Appearance | "...an ivory beak - rather it looks like a beak, but is more like a muzzle..." | "...an ivory beak. Its upper and lower tips are hard, smooth keratin... There are no teeth behind it, only your nimble tongue." |
| Transformation | "You now have a beak-like muzzle!" | "...you're left with a beak - a real one... You now have a beak!" |
| `[pc.lips]` | "pouty lips" | "supple beak edges", "ivory beak edges", "soft inner beak edges" |
| `[pc.mouth]` | "mouth", sometimes "beak" | mostly "beak" ("hard-tipped beak", "hooked beak") |
| Scenes that check for a muzzle | "your muzzle slips inside", "lick your chops" | the scene's normal face text (nose, face, mouth, lips) |

The game's own beak lines (for example "fills your beak" or Pippa's Get Sat On being greyed out
for beaks) still work. Your save isn't changed: switch the mod off and the game's beak is back.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Real Beaks**:

- **Real beaks** (on/off).
- **NPC beaks too** (on by default): NPCs with a beak get the same treatment.

## Install

1. Copy `TN_RealBeaks_v3.2.mod`, `TN_RealBeaks_v3.3.js` and `TN_PhoenixThunderbird_v3.2.js` into
   your `nestmods` folder (Android: `TITS-Modding/mods`).
2. Delete `TN_PhoenixThunderbird_v2.5.js`.
3. Use the pack's `enabled.txt`, or add the two RealBeaks lines and change the Phoenix line.
4. Patch as usual.

Checked on the TiTS 0.9.169 Android files: 890 replacements, no MISS, validation passed.

## Also in Modv3.2: Treetop Tattoo and bird-like arms

`TN_TattooParlor_v3.2.mod` replaces `TN_TattooParlor_v2.6.mod` (delete the old one). Bird-like
(avian) arms only have a feathery fringe down to the elbows, and the hands stay bare, so Catalina
can now ink **Hand**, **Right/Left Lower Arm** and **Right/Left Wrist** on them. Upper arms, Middle
Arm and the sleeves stay greyed out because they're feathered. If the fringe reaches your wrists
(fluffy), only **Hand** opens up. **Right/Left Palm** were already open.
