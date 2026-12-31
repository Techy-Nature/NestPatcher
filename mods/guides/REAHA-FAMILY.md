# Reaha’s Family (TN_ReahaFamily_v3.3)

Cured Reaha (filed as a cow-girl while the mod is on; the game itself calls her human) can have Steele’s calves once she’s free of her debt to you and agrees, and Amazon
Reaha can get Steele pregnant too. The calves go to the Tavros nursery. Checked against TiTS 0.9.169. Works with or without Reaha’s
Nursery Job (`TN_ReahaNursery_v3.3`).

## Files

- Copy `TN_ReahaFamily_v3.3.mod` and `TN_ReahaFamily_v3.3.js` into `nestmods`.
- Copy `enabled.txt` (it adds both lines at the end).
- Nothing to delete. Repatch.

## How it works

1. **Cure her and free her.** She has to be cured (the game’s own cure) and free of her debt to
   you (the game’s own `REAHA_DEBT_FREED`). A choice, not something she owes you.
2. **Ask her: Calves?** In her quarters, Talk, slot 7. She talks about her mother, the
   “brood mare” of Tee’s ranch, and the sisters who never knew their fathers, and why she’d still
   like a family with you: one where the calves know who their parents are.
   - **Yes, Let’s**: she skips her next contraceptive shot (Beth kept all her girls on them, and
     she never stopped).
   - **Not Yet**: nothing changes. Ask again any time.
3. **Trying.** She can get pregnant only from Steele’s own cock finishing inside her pussy:
   - **Milk Reaha**, when one of your cocks fits her (the scene’s own check)
   - **Plow the Cow** (Amazon Reaha’s Sex menu)
   The chance is the same as Bianca’s Family: 20% plus 15% per point of cum quality, up to 85%.
   Nothing happens if Steele is infertile or firing blanks (the game’s own cum quality is 0 then).
   15% chance of twins. Not possible for 30 days after a birth.
4. **Her news.** About two weeks in, the med bay’s scan tells her, and she tells you the next
   time you visit her quarters (or her milk bank at the nursery, with Reaha’s Nursery Job).
5. **Pregnant.** From a third of the way along her belly shows: when you visit her quarters, in
   her Appearance, and on the ship’s crew list.
6. **Birth.** Off-screen at term (120 days unless you change it), in the Tavros nursery. A log
   line tells you, and she tells you all about it next time. Each calf gets its own nursery
   record (parent Reaha, half-bovine, hair and eyes from either of you),
   the way the game does Roxy’s and Feruze’s kids. They count toward the game’s “sired” and
   “day care” stats.
7. **Our Family** (replaces Calves? once she’s agreed): how she’s doing, **Our Calves** once you
   have some, and **Take a Break** / **Try Again** (she goes back on, or off, her shots).
   With Reaha’s Nursery Job it’s also in her milk bank menu at the nursery (slot 4).
8. **The other way round: Steele carrying hers.** Same agreement, same Take a Break. Amazon
   Reaha can get Steele pregnant in **Get Fucked** (her cock in your pussy). This is a normal
   game pregnancy, so the game rolls it: Steele’s fertility and Reaha’s cum count, and Sterilex,
   birth control and the like stop it. 15% chance of twins.
   - Same length as hers (the setting), sped up by Steele’s own pregnancy speed perks like any
     game pregnancy.
   - A log line tells you when you find out, and Reaha reacts the next time you see her. Your
     belly grows at a third, 60% and 85% of the way (milk comes in at 60% if you have breasts),
     and the game’s own Appearance text and pregnancy list show it.
   - At term you give birth in a scene of its own. The calves go to the Tavros nursery (same
     kind of records, parent Reaha) and count toward the game’s “total births” and “day care”
     stats. Reaha has something to say next time.

Also:
- The Pregnancy list mod (`Pregnancy_v2.9.js`) lists her pregnancy, with pause, advance and birth.
- There’s no pregnant picture of Reaha in the game, so her picture stays the same.

## Settings

Options > TN Mod Settings (Android Mods) > **Reaha’s Family**:
- Status for the loaded save.
- **Pregnancy length**: 60, 90, 120, 180 or 270 days (this device; applies to the next pregnancy).
- **Testing** (changes your save): Skip Talk: She Agrees, Make Her Pregnant, Skip 14 Days,
  Give Birth Now, and for Steele: Make Steele Pregnant, Steele: Skip 14 Days, Steele Gives
  Birth Now.
- **End Steele’s Pregnancy** (shows while you’re carrying hers).
- Switch it off: no new pregnancies and no Calves?/Our Family buttons. A pregnancy under way
  isn’t checked while it’s off; if its due date passed meanwhile, she gives birth right after you
  switch it back on. Steele’s pregnancy waits while it’s off too.

## Saves

Everything is saved in flags starting `TN_RF_`, plus the calves in the game’s own nursery list.
Removing the mod leaves the flags in the save, harmless, and the calves stay in the nursery.
**If Steele is carrying Reaha’s calves, use End Steele’s Pregnancy first.** The game can’t
handle a pregnancy type that no mod looks after.
