# Breast Boobily Crew

Recruit Breast Boobily, star of the bar-screen legal drama, after she shoots the last episode of
her show. Files: `TN_BreastBoobily_v3.2.mod` and `TN_BreastBoobily_v3.2.js` (both go in
`enabled.txt`). Works with or without the Wishing Fountain mod (`TN_ResDeckFountain_v3.2`).

## Meeting her

1. Watch **Episode 4** of *Breast Boobily* on a bar screen. It's the last episode the game has.
2. Wait at least a day (the game's own 24-hour cooldown after an episode).
3. Go to **Tavros > Residential Deck > North-East Plaza** (the palms).
4. She's sitting on the rim of the wishing fountain with a suitcase, staring into the water. With
   the fountain mod off, she's on a bench under the palms instead.
5. Press **Breast** (or **Blonde** if you've never watched the show). It's the fourth button.

Don't want to watch the episodes? Set **Meet her** to **Any time** (see Settings) and she's there
straight away.

## Recruiting her

1. **Her Plans:** she talks about the show being cancelled and not knowing where to go next.
2. **Offer Berth:** she joins your crew. It's greyed out while your crew is full.
3. **Her Name:** before you leave the plaza, Steele asks her real name. She's **Jennifer "Jenna"
   Alexander**. "Breast Boobily" was the part and "Hailey Harum" is the name on the credits; both
   exist because her real name is so common. On your ship she goes by **Jenna**.

**Leave** walks away. She stays at the plaza until you come back.

## On your ship

Press **Jenna** in the crew list. She counts toward your crew capacity.

- **Talk:** The Show, Her Chest, Cocksure, Det. Trixie, Cliffhanger, Her Name, Ship Life.
- **Titfuck:** needs a cock. Has taur and naga versions.
- **Nap on Her Pillows:** anyone. You rest your head on her chest, she gets you off by hand (or rubs
  your back if there's nothing to get off), and you nap there. Restores some HP and energy.
- **Send Away:** she waits on Tavros at the plaza. Press **Jenna**, then **Come Aboard**, to bring
  her back (needs a free crew slot).

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Breast Boobily Crew**.

- **On / Off:** off hides her from the plaza and the ship, and she stops counting as crew. Your
  save keeps everything for when you turn it back on.
- **Meet her:** **After the finale** (default) or **Any time**. This is saved on the device, not in
  your save.

## For modders

- `flags.TN_BB_MET` is `1` once you've talked to her.
- `flags.TN_BB_CREW` is `1` while she's aboard and `0` while she waits on Tavros.
- `flags.TN_BB_RECRUITED_TS`, `TN_BB_TALKS`, `TN_BB_TITFUCK`, `TN_BB_PILLOW` track when she joined
  and how often each scene ran.
- Plaza button slot: 3 (the fountain mod uses 1 and 2, Fisianna uses 0).
