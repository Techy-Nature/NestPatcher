Name: Zil Hunting Party
Author: Neston
# TN_ZilHunt - NestPatcher mod (TiTS 0.9.169 / 0.9.170 / 0.9.171), Modv3.5
# From level 9, a male zil hunting party can show up in Mhen'ga's deep jungle (and the middle
# jungle too, if you turn that on): three tough zil, then 3 to 6 more out of the trees when the
# leader blows his wooden whistle. Every zil can poison and musk your whole party.
# The fight and scenes are in TN_ZilHunt_v3.5.js; this file only adds the party to the jungle's
# random encounter lists. Toggle: Options -> Android Mods / TN Mod Settings -> "Zil Hunting Party".
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.

# --- Deep jungle (Deep Jungle, Vined Jungle, Overgrown Rock, Giant Leaves, Purple Flowers) ---
Replace [content_mhenga.js]:
@@o@@.push(window.encounterMimbrane),@@o@@.push(window.encounterMimbrane),window.dryadIsActive()
With:
@@o@@.push(window.encounterMimbrane),@@o@@.push(window.encounterMimbrane),window.tnZilHunt&&window.tnZilHunt.push(@@o@@,"deep"),window.dryadIsActive()

# --- Middle jungle (only adds the party when "Also hunt the middle jungle" is on) ---
Replace [content_mhenga.js]:
@@o@@.push(window.encounterRegularTentaclePitcherYouGay),void 0===flags.ZODEE_GALOQUEST
With:
@@o@@.push(window.encounterRegularTentaclePitcherYouGay),window.tnZilHunt&&window.tnZilHunt.push(@@o@@,"middle"),void 0===flags.ZODEE_GALOQUEST
