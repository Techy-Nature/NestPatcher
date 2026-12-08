Name: Azra's Stud Goodbye
Author: TN
# TN_AzraStudLeave (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Once Steele is Azra's stud, sending her off the crew is no longer a shrug and a pat on the
# shoulder. She takes it the way a suula takes being sent away by her stud for life.
# Needs TN_AzraStudLeave_v3.2.js (the scenes and the switch). Without the .js file the blocks
# below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Only for a stud Steele (azra.stud(), not in professional mode). Everyone else gets the
# game's own scenes, unchanged.
#   Leave Crew -> she asks if this is about the two of you (she brings up the baby or the
#     kids in the nursery if there are any) -> Just the Berth, Some Distance or Never Mind.
#     The first two send her to Mhen'ga like the game does; Never Mind keeps her aboard.
#   Esbeth (Mhen'ga): a new line in the room for her, a reunion the first time you find her,
#     shorter greetings after that, and Come Home (she rejoins) or Not Yet.
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# AzraStudLeave part 1 of 3: Leave Crew in her crew menu
Replace [content_follower.js]:
function @@lv@@(){clearOutput(),azra.showAll(),output("<i>“I’m going to need to free up some space on the ship. Do you have somewhere you can stay?”</i>")
With:
function @@lv@@(){if(window.tnAzraStudLeave&&window.tnAzraStudLeave.leave())return;clearOutput(),azra.showAll(),output("<i>“I’m going to need to free up some space on the ship. Do you have somewhere you can stay?”</i>")

# AzraStudLeave part 2 of 3: her line in the Esbeth room on Mhen'ga
Replace [content_follower.js]:
Azra the suula xenobiologist is here, studying a clipping from a Mhen’gan vine with a bored look on her face.")
With:
"+(window.tnAzraStudLeave&&window.tnAzraStudLeave.blurb()||"Azra the suula xenobiologist is here, studying a clipping from a Mhen’gan vine with a bored look on her face."))

# AzraStudLeave part 3 of 3: talking to her in Esbeth (Come Home / Not Yet)
Replace [content_follower.js]:
function @@gr@@(){clearOutput(),azra.showAll(),output("You greet Azra.")
With:
function @@gr@@(){if(window.tnAzraStudLeave&&window.tnAzraStudLeave.greet())return;clearOutput(),azra.showAll(),output("You greet Azra.")
