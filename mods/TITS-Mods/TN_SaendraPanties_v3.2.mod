Name: Saendra's Panties
Author: TN
# TN_SaendraPanties (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Saendra's panties without making her a futa: once her affection is at its max, she finally
# lets Steele have her pussy, and gives you her panties the morning after.
# Needs TN_SaendraPanties_v3.2.js (the scenes and the settings). Without the .js file the
# blocks below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Where it shows up: Saendra's Sex menu (Sex at the bar, then the "how do you want me, hero?" menu),
# a "Her Pussy" button in slot 12.
#   - Before her affection is at 100% it's greyed out, with her affection in the tooltip.
#   - The first time, she tells Steele why she always steers them to her ass, then asks if
#     you want it: Make Love, or Back Off (her normal Sex menu, and you can ask again later).
#   - Make Love: with a cock you have sex with her, without one you eat her out. Taur and naga
#     versions, and lines for her cock if she has one.
#   - The morning after the first time, she gives you her panties (the same key item the
#     futa scene gives). After that, Her Pussy stays in her Sex menu as a normal scene.
# The game's own futa scene still gives the panties too; nothing in it changed.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# SaendraPanties part 1 of 2: lets the mod go back to Saendra's Sex menu (for Back Off)
Replace [content_tavros.js]:
function @@q@@(){clearMenu(),saendra.hasCock()?addButton(0,"Get Buttfuck’d",
With:
function @@q@@(){window.tnSaenSexMenu=@@q@@;clearMenu(),saendra.hasCock()?addButton(0,"Get Buttfuck’d",

# SaendraPanties part 2 of 2: the Her Pussy button in her Sex menu
Replace [content_tavros.js]:
addButton(14,"Leave",@@l@@,"Leave Her","Leave Saendra hanging; she’ll probably be a little offended...")}
With:
addButton(14,"Leave",@@l@@,"Leave Her","Leave Saendra hanging; she’ll probably be a little offended..."),window.tnSaenPussy&&window.tnSaenPussy.sexMenu()}
