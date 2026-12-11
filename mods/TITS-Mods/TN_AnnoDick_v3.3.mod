Name: Anno's Dick
Author: TN
# TN_AnnoDick (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Anno can grow a dick: a red, tapered, knotted ausar cock and a pair of balls. Her body
# really changes (it's saved in your save), and she can take it away again.
# Needs TN_AnnoDick_v3.3.js (the scenes, the text, the pictures and the settings).
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Where it shows up:
#   - Anno's crew menu on your ship: "Add a Dick?" (slot 12), once you've had sex with her.
#     She talks it over -> Do It (an hour in her lab) or Not Now. Afterwards the same slot
#     reads "Remove Dick", the undo.
#   - Anno's Sex menu: "Her Dick" (slot 12) while she has it: Give Bone (new scene) and
#     Walk Me (the game's own petplay, which already has her dick written in).
#
# Saves: her body is stored in your save. Use Remove Dick before removing this mod, or she
# keeps her dick and the game's own Walk Me scenes will keep describing it.
# Works alongside Anno & Bianca ("Bianca?", slot 13 of her Sex menu) and Roo Crew (slot 11 of
# her crew menu): these patches don't touch the text those mods look for.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# AnnoDick part 1 of 2: Add a Dick? / Remove Dick in her crew menu (and hands the mod her Sex menu)
Replace [content_follower.js]:
addButton(@@e@@++,"Sex",@@mo@@,"Sex","Have some sexy fun with Anno."),
With:
addButton(@@e@@++,"Sex",@@mo@@,"Sex","Have some sexy fun with Anno."),window.tnAnnoDick&&window.tnAnnoDick.crewSlot(12,@@mo@@),

# AnnoDick part 2 of 2: Her Dick in her Sex menu (and hands the mod the game's Walk Me scene)
Replace [content_follower.js]:
}}),ui.addGatedButtonObj({idx:@@t@@++,text:flags.ANNO_WALKIES_YOU?"Walk Me":"Walkies?",f:@@xo@@,ttB:
With:
}}),window.tnAnnoDick&&window.tnAnnoDick.sexSlot(12,@@xo@@),ui.addGatedButtonObj({idx:@@t@@++,text:flags.ANNO_WALKIES_YOU?"Walk Me":"Walkies?",f:@@xo@@,ttB:
