# Jezzy on the Streets

Nest's idea. After Narc's quest on Dhaal, **Jezzy**, the gabilani from Dr. Blanc's facility, turns up
again in the Mean Streets around Narc's corner.

## Where and when

- Narc's quest has to be finished (you've been through Dr. Blanc's facility).
- She can appear when you step into one of the streets next to Narc's corner in the Stacks
  (the two squares north of Narc, the one south of her and the one west of that). Not on Narc's own
  square.
- At most once a day. **How often** in settings: Rare (8%), Normal (18%) or Common (35%) each time you
  step into one of those streets.

## How she greets you

It depends on what happened to her boss, Dr. Blanc:

- **You made Blanc's deal** (he's alive and you're his business partner): a friendly meeting. She's
  on her break and offers you a quick one. Pick a scene or **Leave**.
- **Blanc is dead**: she blames you for losing her job and her supply, and jumps you. **Fight**.
  - Win: she gives in and gets into it. Pick a scene, or **Leave** her in the street.
  - Lose: she takes some of your credits (10%, at most 500) and runs off.

Her lines also change with whether you **let her go** or **tied her up** in the facility.

## Her menu

- **Fuck Her** (needs a cock and some lust): her pussy, tucked behind her balls.
- **Ride Her** (needs some lust): her horsecock, in your pussy, or your ass if you don't have one.
- **Suck Her**: oral, with a very big finish.
- **Gene Sample**: only with [Mitzi's Cure](MITZI-CURE.md), while Dr. Lessau still needs a sample.

Other mods can add buttons to her menu through `window.tnJezzyExtras`: push a function
`(slot, back, ctx)` that adds its button in `slot` and calls `back()` to return to her menu.

## Settings

Options > TN Mod Settings > **Jezzy on the Streets**:

- On/off switch.
- **How often**.
- **Meet Her Next Step** (testing; changes your save): she turns up the next time you step into one
  of those streets.

## Saved flags

`TN_JZ_MET`, `TN_JZ_LAST`, `TN_JZ_WINS`, `TN_JZ_LOSSES`, `TN_JZ_SEX`, `TN_JZ_NEXT`. Removing the mod
leaves them in the save harmlessly.
