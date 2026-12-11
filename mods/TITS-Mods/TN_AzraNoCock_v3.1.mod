Name: Azra No Cock
Author: TN
# TN_AzraNoCock (Modv3.1) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Once Steele is Azra's stud, Azra can give up her cock (and her balls) for good, and grow
# them back later if you both change your minds.
# Needs TN_AzraNoCock_v3.3.js (or the older v3.2.js or v3.1.js) (the scenes, the text rewrites and the settings).
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Where it shows up: Azra's crew menu on your ship, a "Her Cock" button (slot 9), once she's
# your stud, not in professional mode, and you've had sex with her at least once.
#   Her Cock -> she talks it over -> Do It (she shrinks it away overnight in her lab) or Not Now.
#   Afterwards the same button reads "Regrow It", and she can grow both back from the sample
#   she kept in stasis. Regrowing gives back the exact cock and balls she had before.
#
# While she has no cock:
#   - Her appearance, her "Her Sex" talk, the shower and tribbing scenes, Rawdogging,
#     Get Pampered and the bed scene describe her without one.
#   - Hyper Docking, Mom-Dom and shower Thighs & Frot are greyed out (they're written
#     around her cock). "Eat Her Out" takes the Give Blowjob slot.
#   - She skips the tentacle-feeder event on your ship.
#   - The bed scene (when she climbs into your bed after you neglect her) is rewritten so
#     she rides you instead.
# Pre-stud scenes (expeditions, combat) are left alone: she still has her cock then.
#
# Saves: her body is stored in your save. Regrow her cock before removing this mod, or she
# stays without one and the game's own scenes will describe a cock she doesn't have.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# AzraNoCock part 1 of 7: lets the mod return to Azra's crew menu
Replace [content_follower.js]:
function @@na@@(){clearMenu(),addButton(0,"Appearance",@@ha@@),addButton(1,"Talk",@@pa@@),addButton(2,"Expeditions",
With:
function @@na@@(){window.tnAzraNCMenu=@@na@@;clearMenu(),addButton(0,"Appearance",@@ha@@),addButton(1,"Talk",@@pa@@),addButton(2,"Expeditions",

# AzraNoCock part 2 of 7: the Her Cock / Regrow It button in her crew menu
Replace [content_follower.js]:
"Ask Azra to wrap her curves in a SteeleTech jumpsuit instead of her armor."))),addButton(13,"Leave Crew",
With:
"Ask Azra to wrap her curves in a SteeleTech jumpsuit instead of her armor."))),window.tnAzraNC&&window.tnAzraNC.crewSlot(8),addButton(13,"Leave Crew",

# AzraNoCock part 3 of 7: her sex menu (Eat Her Out, cock scenes greyed out)
Replace [content_follower.js]:
addButton(14,"Back",(function(){return @@pa@@(!0)}))}function @@hi@@(){if(clearOutput(),azra.showAll(!0),pc.isBimbo()?output("<i>“Let’s bang!”</i>
With:
addButton(14,"Back",(function(){return @@pa@@(!0)})),window.tnAzraNC&&window.tnAzraNC.afterSexMenu()}function @@hi@@(){if(clearOutput(),azra.showAll(!0),pc.isBimbo()?output("<i>“Let’s bang!”</i>

# AzraNoCock part 4 of 7: the shower menu (Thighs & Frot greyed out)
Replace [content_follower.js]:
addDisabledButton(1,"Tribbing","Tribbing","You need a vagina to rub against hers for this.")}
With:
addDisabledButton(1,"Tribbing","Tribbing","You need a vagina to rub against hers for this."),window.tnAzraNC&&window.tnAzraNC.afterShowerMenu()}

# AzraNoCock part 5 of 7: the bed scene, rewritten for her without a cock
Replace [content_follower.js]:
function @@yi@@(){clearOutput(),azra.showAll(!0);var @@e@@=pc.cockThatFits(azra.vaginalCapacity(0));
With:
function @@yi@@(){if(window.tnAzraNC&&window.tnAzraNC.bed())return;clearOutput(),azra.showAll(!0);var @@e@@=pc.cockThatFits(azra.vaginalCapacity(0));

# AzraNoCock part 6 of 7: a size comparison in the shower that would crash without her cock
Replace [content_follower.js]:
pc.cocks[@@e@@].cLength()>=azra.cocks[0].cLength()?output("so big,”</i>
With:
pc.cocks[@@e@@].cLength()>=(azra.cocks[0]?azra.cocks[0].cLength():20.4)?output("so big,”</i>

# AzraNoCock part 7 of 7: she skips the tentacle-feeder event while she has no cock
Replace [main.js]:
&&0===window.totalTentacleFeeders()&&0===rand(4))return @@o@@+=
With:
&&0===window.totalTentacleFeeders()&&!(window.tnAzraNC&&window.tnAzraNC.on())&&0===rand(4))return @@o@@+=
