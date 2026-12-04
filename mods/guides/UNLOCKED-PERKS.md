# Unlocked Perks

Lifts the level-up limits, like the old Flash save-editor days. Files: `TN_UnlockedPerks_v3.2.mod` +
`TN_UnlockedPerks_v3.2.js`.

## Switches

Options > **Android Mods** / **TN Mod Settings** > **Unlocked Perks**. The switches are saved on
this device, not in your save file, so they apply to every save and to a new game, and you don't need a
game loaded to change them. **Both abilities** is on to start; **All classes** and **Class
attacks** are off until you switch them on. Switches set in an older version (inside a save)
aren't read any more.

| Switch | What it does |
|---|---|
| **Both abilities** | Take both Special Abilities at every level instead of one of the two. Tap a picked one again to un-pick it before you Accept. |
| **All classes** | The Abilities tab lists every class's abilities (your own class first) and the Perks tab every class's perks. Tap **Accept** on the level-up screen and you get every class's perks up to your level. Perks several classes share (Second Attack, Second Shot, Second Striker, Specialized Combatant, Heroic Reserves, Boundless Reserves) show once. |
| **Class attacks** | The class-locked attacks for every class: Headbutt (Mercenary), Paralyzing Shock (Tech Specialist), Flash Grenade and Pocket Sand (Smuggler; Pocket Sand needs silly mode), Force Darts (Psionic). Desperation and Die Another Day (Smuggler) and Unnatural Reserves (Psionic) trigger for any class that has them. |

Stats > Perks always lists the perks you own from other classes (the game only listed your own
class's).

## Notes

- Level requirements stay: an ability or perk unlocks at its level, as usual.
- Turning a switch off later keeps what you already took.
- Console: `tnUP.settings()` shows the switches, `tnUP.set("both" | "all" | "attacks", true | false)`
  changes one.
- Picks beyond the game's one-per-level don't push your class perk count below zero.
- Class traits that aren't perks stay with your class: the Mercenary's extra HP per level, and
  quest/scene text that checks your class.
