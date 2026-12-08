# Reputation

Codex > Log gets a **Reputation** button (above the Quest Helper mod's **Companions** button). It opens one
page with every reputation the game keeps, a **Steele Tech** reputation of the mod's own, and the
last 40 changes. File: `TN_Reputation_v3.2.js` (no `.mod`, so it can't miss a patch).

## What it shows

| Group | Where | What moves it |
|---|---|---|
| **Steele Tech** | New, this mod | See below. Starts at 0. |
| **KihaCorp** | Phaedra | The game's own reputation: helping or crossing KihaCorp. Never below 0. Friendlier talk from 1, Heal from 5, more from 10. |
| **Dhaal zaibatsu** | Dhaal | Your favor with Bright Water LLC., Paragon Inc. and Utopian Skies at the Zaibatsu Shindig. |
| **Orryx** | Myrellion | The honey deal. |
| **Stormguard** | Uveto | Honor: 0 Inferior, 1 Equal, 2 Superior. Winning fights raises it. |
| **Cousin** | Anywhere | No number in the game: **Friend** once you've danced with them at the Dhaal party *and* saved them in the Gyre (friendlier on the Shineglass train, Recruit Cuz on Shineglass), **Rival** until then. Also shows whether you've kissed or slept together, and the Taivra or Shineglass endings. |

A group shows up once the game has a value for it.

### Familiarity & Affection

Below the groups, one line per character for every affection, familiarity or trust value your
save has. The game keeps these for: Bianca (familiarity; Bianca Extras' own value when that mod
is in), Saendra, Pippa, Penny, Bess, Brandy, Ellie, Busky, Willow, Tuuva, Rivet, Chaurmine and
the male naleen (affection), Kiro, Fisianna, Tessa, Sam and Velika (trust), Kelly (attraction)
and Krym (respect). Shelly's affection and trust come from the Shelly Cure Quest mod. Anno, Kase,
Azra and most other crew have no such value in the game, so they aren't listed.
Someone only shows up once Steele has met them, by the game's own "met" flag for that
character, since the game gives some of these a starting value before you meet them (Kiro's
trust starts at 40).

## Steele Tech reputation

How your father's company sees its new owner.

- **+5** when Anno joins your crew, and **+5** when Kase does (once each). A save that already has
  them aboard gets both the first time it loads with the mod.
- **−1** each time Steele turns **Hard** in a scene with an employee: anyone recruited to your
  crew, Anno and Kase (Steele Tech staff) anywhere, and Milly, the Steele Tech courier who
  picks up the probe on Mhen'ga (also when she answers your Codex call to Steele Tech).
- **+1** each time Steele turns **Kind** in a scene with an employee.
- **+1** each time Steele turns **Kind** or **Mischievous** in a scene with your cousin, for
  keeping your patience with them.
- **−5** each time you send someone off the crew, and **−10** for Azra once Steele is her stud.
  Anno and Kase don't count, since they go back to working for Steele Tech. Crew who stay
  with you as a follower (or as armor) don't count either. Hiring someone back doesn't undo it.

"In a scene with" means the person's picture or name is on screen when your personality changes.
Ranks: Disgraced (−25 or less), Distrusted, Doubted, Unproven (0 to 4), Respected (5+),
Admired (15+), Beloved (30+). Range −100 to 100.

## Notes in scenes

The game's own option **Display Reputation Changes** (Options) announces KihaCorp and the
zaibatsu already. With it on, this mod adds the same kind of note for **Orryx**, the
**Stormguard** and **Steele Tech**. With it off, nothing is announced, but the page still logs
every change.

## Turning it off

Android: switch **Reputation** off in **Android Mods**. Desktop: put `#` in front of
`TN_Reputation_v3.2.js` in `enabled.txt` and patch again. The mod stores `TN_REP_STEELETECH`,
`TN_REP_ST_ANNO`, `TN_REP_ST_KASE`, `TN_REP_LAST` and `TN_REP_LOG` in your save; the game ignores
them, so removing the mod is safe.
