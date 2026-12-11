Name: Dryad Seed (Kelly's Shop button)
Author: TN
# TN_DryadSeed (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Kelly greys out her Shop button at the Xenogen outpost on Mhen'ga while she has nothing of
# her own to sell. This keeps the button open while TN_DryadSeed_v3.3.js is selling the
# Dryad Seed, so you can buy one from your first visit.
# Needs TN_DryadSeed_v3.3.js. Without the .js file (or with the mod switched off) the block
# below does nothing, so the button works as the game wrote it.
# @@x@@ is a NestPatcher wildcard, so the block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# DryadSeed part 1 of 1: Kelly's Shop button stays open while she sells the seed
Replace [content_mhenga.js]:
0===@@o@@().length?addDisabledButton(@@e@@++,"Shop","Shop","Kelly does not currently have anything to sell you.")
With:
0===@@o@@().length&&!(window.tnDryadSeed&&window.tnDryadSeed.kellySells())?addDisabledButton(@@e@@++,"Shop","Shop","Kelly does not currently have anything to sell you.")
