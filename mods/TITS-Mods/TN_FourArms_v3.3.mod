Name: Four Arms (Look screen)
Author: TN
# TN_FourArms (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Adds one sentence to the Look screen about Steele's second pair of arms (or the arm buds),
# right before the game's own sentence about Steele's hands.
# Needs TN_FourArms_v3.3.js. Without the .js file this block adds nothing, so the Look screen
# reads as usual.
# @@x@@ is a NestPatcher wildcard, so the block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.

# FourArms part 1 of 1: the second pair of arms on the Look screen
Replace [main.js]:
@@t@@+=function(){var @@u@@="";switch(@@e@@.armType){
With:
@@t@@+="function"==typeof window.tnFourArmsLook?window.tnFourArmsLook(@@e@@):"",@@t@@+=function(){var @@u@@="";switch(@@e@@.armType){
