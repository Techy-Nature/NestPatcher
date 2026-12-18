Name: Sleep Places (sleeping text for the ship, tent and nursery)
Author: TN
# TN_SleepPlaces (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Gives Steele different sleeping text on the ship, in a hardlight tent (Tent Sleep) and in
# their Bedroom at the Tavros nursery, in place of the game's one line for every bed.
# Needs TN_SleepPlaces_v3.3.js, which holds the text. Without the .js file (or with the mod
# switched off) both patches fall back to the game's own line, so nothing changes.
# Every other bed in the game (hotels, partners' homes, scenes) keeps the game's own line,
# and every sleep scene (crew bed partners, dreams, wake-ups) still plays first as before.
# @@x@@ is a NestPatcher wildcard, so the blocks match the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.

# SleepPlaces part 1 of 2: the "You lie down and sleep for about ... hours." line asks the mod first
Replace [main.js]:
clearBust(),output("You lie down and sleep for about "+@@re@@.@@m@@.numToText(Math.round(@@o@@/60))+" hours.")}
With:
clearBust(),"function"==typeof window.tnSleepPlaces&&window.tnSleepPlaces("bed",@@o@@)||output("You lie down and sleep for about "+@@re@@.@@m@@.numToText(Math.round(@@o@@/60))+" hours.")}

# SleepPlaces part 2 of 2: Tent Sleep's "You find a relatively clear patch..." line asks the mod first
Replace [main.js]:
output("You find a relatively clear patch to deploy your ".concat(this.longName," and bunker down for a solid eight hours...")),
With:
"function"==typeof window.tnSleepPlaces&&window.tnSleepPlaces("tent",480,this)||output("You find a relatively clear patch to deploy your ".concat(this.longName," and bunker down for a solid eight hours...")),
