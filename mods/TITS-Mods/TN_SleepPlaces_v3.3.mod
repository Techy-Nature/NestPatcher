Name: Sleep Places (sleeping text for the ship, tent and nursery; Sleep With scenes anywhere)
Author: TN
# TN_SleepPlaces (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Gives Steele different sleeping text on the ship, in a hardlight tent (Tent Sleep) and in
# their Bedroom at the Tavros nursery, in place of the game's one line for every bed.
# Needs TN_SleepPlaces_v3.3.js, which holds the text. Without the .js file (or with the mod
# switched off) both patches fall back to the game's own line, so nothing changes.
# Every other bed in the game (hotels, partners' homes, scenes) keeps the game's own line,
# and every sleep scene (crew bed partners, dreams, wake-ups) still plays first as before.
# With Crew Party, a Sleep With partner in your party brings their bed and morning scenes to any
# bed or hardlight tent, and lovers in your party kiss you goodnight.
# @@x@@ is a NestPatcher wildcard, so the blocks match the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.

# SleepPlaces part 1 of 4: the "You lie down and sleep for about ... hours." line asks the mod first
Replace [main.js]:
clearBust(),output("You lie down and sleep for about "+@@re@@.@@m@@.numToText(Math.round(@@o@@/60))+" hours.")}
With:
clearBust(),"function"==typeof window.tnSleepPlaces&&window.tnSleepPlaces("bed",@@o@@)||output("You lie down and sleep for about "+@@re@@.@@m@@.numToText(Math.round(@@o@@/60))+" hours.")}

# SleepPlaces part 2 of 4: Tent Sleep's "You find a relatively clear patch..." line asks the mod first.
# With your Sleep With partner in your party, the tent runs a full bed sleep instead, so their
# bed scenes can play (the mod still prints the tent text when no scene plays).
Replace [main.js]:
output("You find a relatively clear patch to deploy your ".concat(this.longName," and bunker down for a solid eight hours...")),eventBufferXP(),sleep(!1),!0)
With:
"function"==typeof window.tnSleepTentRun&&window.tnSleepTentRun(this)||("function"==typeof window.tnSleepPlaces&&window.tnSleepPlaces("tent",480,this)||output("You find a relatively clear patch to deploy your ".concat(this.longName," and bunker down for a solid eight hours...")),eventBufferXP(),sleep(!1)),!0)

# SleepPlaces part 3 of 4: the Sleep With bed scenes also play off the ship while that crewmate
# is in your party. Ship-only events (Randy Claws, the Chupacabro, crew toys...) stay on the ship.
Replace [main.js]:
if(@@a@@){if(isChristmas()&&
With:
if(@@a@@||"function"==typeof window.tnSleepWithAway&&window.tnSleepWithAway()){if(@@a@@){if(isChristmas()&&

Replace [main.js]:
.crewToyBedEvents();if(@@i@@.length>0&&!rand(10))return randomInCollection(@@i@@)()}
With:
.crewToyBedEvents();if(@@i@@.length>0&&!rand(10))return randomInCollection(@@i@@)()}}

# SleepPlaces part 4 of 4: and their morning scenes. Sera's and Reaha's wake-ups stay on the ship.
Replace [main.js]:
else if(@@a@@){if(window.seraBitchImpregnateBedWakeCheck()&&@@n@@.push(window.seraBitchImpregnateBedWake),window.tryProcDommyReahaTime(
With:
else if(@@a@@||"function"==typeof window.tnSleepWithAway&&window.tnSleepWithAway()){if(@@a@@&&window.seraBitchImpregnateBedWakeCheck()&&@@n@@.push(window.seraBitchImpregnateBedWake),@@a@@&&window.tryProcDommyReahaTime(
