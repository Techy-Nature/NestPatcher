Name: Tlako's Contract
Author: TN
# TN_TlakoContract (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Buy out Tlako the tove's Camarilla service contract on Uveto Station and hand it to her, so she
# owns herself. Then, if she wants it, pay for a sensory graft so her implant can finally feel
# pleasure, with settings she controls (normal, very sensitive, or switched off).
# Needs TN_TlakoContract_v3.3.js (the scenes and the switch). Without the .js file the blocks
# below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
#   Tlako's menu (Camarilla office, Uveto Station): Her Contract (slot 6), Feel Good? / Her Graft
#   (slot 7), Pet Her (slot 8). Flork Her (slot 5) becomes the version where she feels it.
#   Codex Log > Roaming Encounters > Tlako notes the buyout and the graft.
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# TlakoContract part 1 of 3: let the mod call Tlako's own menu again after its scenes
Replace [content_uveto.js]:
function @@rH@@(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:void 0;clearMenu(),@@e@@===@@uH@@?addDisabledButton(0,"History"
With:
function @@rH@@(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:void 0;clearMenu(),window.tnTlako&&window.tnTlako.hook(@@rH@@),@@e@@===@@uH@@?addDisabledButton(0,"History"

# TlakoContract part 2 of 3: the mod's buttons at the end of Tlako's menu
Replace [content_uveto.js]:
addDisabledButton(5,"Flork Her","Flork Her","You don’t even know what florking is."),addButton(14,"Leave",@@gH@@)}
With:
addDisabledButton(5,"Flork Her","Flork Her","You don’t even know what florking is."),addButton(14,"Leave",@@gH@@),window.tnTlako&&window.tnTlako.menu()}

# TlakoContract part 3 of 3: Codex log line for Tlako
Replace [main.js]:
void 0!==flags.FLORKED_TLAKO&&(@@Rs@@+=@@wS@@("Times Florked",flags.FLORKED_TLAKO)),
With:
void 0!==flags.FLORKED_TLAKO&&(@@Rs@@+=@@wS@@("Times Florked",flags.FLORKED_TLAKO)),window.tnTlako&&(@@Rs@@+=window.tnTlako.logLine()),
