Name: Syri's Family
Author: Claude for Neston
# TN_SyriFamily (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Syri pregnancy, both ways. Once Syri is Steele's lover, a Pups? button in her Talk menu lets
# Steele ask about pups: I'll Carry (she stops her Sterilex and can get Steele pregnant),
# She Carries (Steele BioMed switches on the fertility in the pussy from Syri's Pussy; no heat),
# Both, or Not Yet. Afterwards the same button reads Pups.
# Needs TN_SyriFamily_v3.3.js (everything else, plus the settings). Without the .js file the
# blocks below do nothing, so the game plays as usual.
# Load after TN_SyriPussy_v3.2.mod: these blocks still match with or without it.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude for Neston. Checked against the 0.9.169 desktop files.

# SyriFamily part 1 of 3: the Pups? / Pups button in her Talk menu on your ship
Replace [content_follower.js]:
addButton(14,"Back",@@a@@,"Back","")}()})
With:
window.tnSyriFamily&&window.tnSyriFamily.crewTalk(@@a@@),addButton(14,"Back",@@a@@,"Back","")}()})

# SyriFamily part 2 of 3: the button in her Talk menu at the Freezer on Uveto
Replace [content_uveto.js]:
addButton(5,"Books",window.syriTalkThree,"Books","What is she reading these days?"),
With:
addButton(5,"Books",window.syriTalkThree,"Books","What is she reading these days?"),window.tnSyriFamily&&window.tnSyriFamily.freezerTalk(),

# SyriFamily part 3 of 3: the button in Syri's menu at Burt's on Mhen'ga
Replace [content_mhenga.js]:
void 0!==flags.UNLOCK_SYRI_ANNO_TALK&&addButton(@@e@@++,"Anno",@@p@@),
With:
void 0!==flags.UNLOCK_SYRI_ANNO_TALK&&addButton(@@e@@++,"Anno",@@p@@),window.tnSyriFamily&&window.tnSyriFamily.burtsSlot(),
