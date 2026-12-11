# Anno's Dick

Steele can ask Anno to grow a dick: a red, tapered, knotted ausar cock with a pair of balls.
She keeps her pussy, and she can take the dick away again later. Files:
`TN_AnnoDick_v3.3.mod` and `TN_AnnoDick_v3.3.js` (both go in `enabled.txt`).

## When you can ask

All of these have to be true:

1. Anno is on your crew.
2. You've had sex with her at least once. (Before that, the button shows greyed out.)
3. The mod is switched on (it is by default).

## Giving her one

1. Go to Anno on your ship.
2. Press **Add a Dick?** in her crew menu (slot 12, next to **Evict**).
3. She talks it over with you. Your answer depends on whether Steele is nice, mischievous or hard.
4. Press **Do It** to go ahead, or **Not Now** to leave it. You can ask again any time.
5. **Do It** takes an hour in her lab. She comes back with a bulge in her uniform and offers to try
   it out right away (**Give Bone**) or **Later**.

## Her Dick (in her Sex menu)

While she has it, her Sex menu has **Her Dick** (slot 12):

- **Give Bone:** a new scene. Anno gives Steele a "bone": first in Steele's mouth, then she knots
  Steele's **Pussy** or **Ass** (you pick; **Pussy** needs a pussy). Biped, taur and naga versions,
  with lines for her huskar form.
- **Walk Me:** the game's own petplay, where Anno leashes Steele and walks them around. The game
  already has her dick written all through it, and at its best ending she lets Steele choose
  **Suck Her Cock**, **Doggystyle** or **Ride Dick**. Like the game's own **Walk Me** button, it
  needs the **Talk > Walk Me?** talk first.

## Taking it away

1. Press **Remove Dick** in her crew menu (the same spot as **Add a Dick?**).
2. Press **Remove It** to have her take her counter-dose, or **Keep It** to leave things as they are.
3. Half an hour later her dick and balls are gone. **Add a Dick?** comes back, and asking again is
   quicker the second time.

## What changes while she has it

- Her **Appearance** mentions her cock, its knot and her balls.
- The game's **Walk Me** scenes use their own "she has a cock" text, and the few lines there that
  call it "sapphire" use its real color instead.
- **Anno & Bianca** (`TN_AnnoBianca_v3.3.js`) uses it in all four of its scenes:
  - **Fluff Sandwich:** Anno feeds it to Steele instead of sitting on Steele's face. On her turn
    she fucks Steele's pussy if Steele has no cock; if Steele has one, she rides it and her own
    cock goes off on Steele's belly.
  - **Stack 'Em:** it's trapped between Anno's belly and Bianca's, and Bianca strokes it. If
    Steele has no cock, Anno takes turns with Bianca's pussy and Steele's and finishes in one.
  - **Daisy Chain** (Kase's **Group sex? > Anno & Bianca**): Kase sucks it while Anno sits on
    Bianca's face. When Steele rides Kase, Anno takes Steele's ass (a naga Steele strokes it with
    their tail instead).
  - **Double Stack:** it's trapped between the girls' bellies.
  - Bianca and Kase each say something about it the first time they see it.
- Kase's own **Anno** threesome (the game's scene) keeps its text, but now shows her plain nude
  picture next to Kase instead of the collar-and-leash one.
- Other mods' Anno scenes don't mention it.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Anno's Dick**.

- **On / Off:** off hides **Add a Dick?**. If she already has her dick, she keeps it,
  **Remove Dick** still shows, and her text and pictures keep working.
- **Pictures:** while she has it, the mod shows Nest's edited art (stored inside
  `TN_AnnoDick_v3.3.js`): her Steele Tech uniform with the bulge, nude with her dick, and a
  collar-and-leash version for the game's petplay scenes (**Pet Play** and **Walk Me**, while
  she's alone on screen). Her
  huskar form, maid outfit and casual clothes keep the game's pictures. Switch it to **Game art**
  to use the game's own pictures everywhere.

## Before you remove the mod

Press **Remove Dick** first. Her body is stored in your save, so if you remove the mod while she
has it, she keeps it and the game's own **Walk Me** scenes keep describing it.

## For modders

- `flags.TN_ANNO_DICK` is `1` while she has the dick from this mod.
- `flags.TN_ANNO_DICK_BODY` holds her balls from before, as JSON, for Remove Dick.
- `flags.TN_ANNO_DICK_TIMES` counts how many times she's grown it; `flags.TN_ANNO_BONED` counts
  Give Bone.
- `window.tnAnnoDick.on()` tells you whether she has it right now; `.color()` and `.inches()`
  give its color and length for your own text.
- Her busts become `ANNO_DICK_UNIFORM`, `ANNO_DICK_NUDE` and `ANNO_DICK_PET`, shown through the
  game's custom-bust feature (`flags.artistOverrides` / `flags.pathOverrides`). Your own custom art
  for those names wins.
- Text is rewritten through `window.output`, only while `on()` is true. The collar-and-leash
  picture follows `window.author` (HugsAlright's Pet Play and William's Walk Me) and is only used
  while Anno is the only bust on screen, checked again after every `showBust`/`addBust`.
- The `.mod` puts `window.tnAnnoDick.crewSlot(12, <Sex menu>)` after her crew menu's **Sex**
  button and `window.tnAnnoDick.sexSlot(12, <Walk Me>)` before her Sex menu's **Walkies?**
  button, so it doesn't touch the text that Anno & Bianca or Roo Crew patch.
