# Pup Visits

Spend time with the pups you have with Anno, Syri and Dane at the Steele Tech nursery on Tavros,
from newborn to five years old. Family scenes only: feeding, play, first words, naps, stories and
getting ready for school. Nothing here touches the game's adult scenes.

File: `TN_PupVisits_v3.3.js` (last line of `enabled.txt`). No `.mod` file. It goes with
Anno's Pups (`TN_AnnoPups_v3.3.js`), Syri's Family (`TN_SyriFamily_v3.3.js`) and Dane's Pups
(`TN_DanePups_v3.3.js`). It works with any of them and does nothing without them.

## Where

1. Go to the nursery on Tavros.
2. Walk into the **Children** room (the hub where the game lists your kids by species).
3. A line tells you what your pups are up to, and a **Pups** button shows (first free slot from 0).
4. Pick a litter, for example **Anno’s Pups**. With more than one litter by the same parent they
   show as **Anno’s 1st**, **Anno’s 2nd** and so on.
5. Pick a scene. Each takes about an hour of game time. **Next** brings you back to the litter.

## Ages and scenes

The pups grow on the game's own nursery clock, so the scenes change as they get older.

| Age | Stage | Scenes |
|---|---|---|
| Under 3 months | Newborns | Hold Them, Feed Them (bottles), Lullaby |
| 3 to 8 months | Little Pups | Tummy Time, Bath Time, Teething |
| 9 to 17 months | First Steps | First Steps, First Words, Peekaboo |
| 18 months to 2 years | Toddlers | Blanket Fort, Snack Time, Bedtime Story |
| 3 and 4 years | Preschool | Play Pretend, Big Questions, Drawings |
| 5 and up | Five and Up | School Prep, Show and Tell, Learn a Skill |

The other parent joins in about half the time when they're on your crew (Anno, Syri or Dane),
each with their own part in every scene. When they aren't there, you send them a picture or a
video, or the pups call them, and they answer.

## Which pups are whose

The mod keeps its own list of litters (saved with the game):

- **Anno or Syri gives birth:** picked up right away.
- **Steele gives birth** to pups by Anno, Syri or Dane: picked up when the mod sees the birth, and
  matched to that litter's nursery record.
- **Litters from before you installed this mod:** Anno's and Syri's latest litter is found by
  itself. For older litters, and every Steele-carried litter, open the settings page: it lists the
  nursery's ausar litters nobody has claimed, with a button for each parent. Only mark the ones
  that really are theirs; other ausar litters in the nursery can show there too.

## Settings

Options > TN Mod Settings (Android: Android Mods) > **Pup Visits**:

- Your litters, their ages and stage, with **Remove from List**.
- Unclaimed ausar litters, with **Anno’s / Syri’s / Dane’s** buttons.
- **Show all ages** (off by default): adds an **All Ages** button to each litter so you can read
  every stage's scenes without waiting. No time passes in a preview.
- The mod's own on/off switch hides the Pups button.

## Removing it

Delete `TN_PupVisits_v3.3.js` and its line in `enabled.txt`, then repatch. Your pups stay in the
nursery; only this mod's list (`TN_PV_LITTERS`, `TN_PV_SEEN` flags) is left unused in the save.
