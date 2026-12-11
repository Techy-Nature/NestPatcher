Name: Reaha's Nursery Job
Author: TN
# TN_ReahaNursery (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Cured Reaha runs the milk bank at your Tavros nursery, storing her milk for your babies, in
# place of the game's cooking job there. Yammi can move to the nursery to cook and live with her.
# Needs TN_ReahaNursery_v3.3.js (the scenes and the switch). Without the .js file the blocks
# below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
#   Reaha's crew menu: Nursery Job (slot 10) sends her to the nursery (the game's own state).
#   Nursery Cafeteria: Reaha's milk bank replaces her cooking scene; Yammi runs the kitchen.
#   Nursery foyer: Her Work and Her Place (the quarters she shares with Yammi).
#   Yammi's crew menu: Nursery Cook (slot 12) sends her to the nursery.
#   Yammi isn't at Iced Teats while she lives at the nursery, and her Codex entry says so.
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# ReahaNursery part 1 of 8: Nursery Job in cured Reaha's crew menu
Replace [content_tavros.js]:
"Kick Reaha off the ship. You can send her to hang out on Tavros Station."),addButton(14,"Back",mainGameMenu)}function @@kb@@(){clearMenu();var @@e@@=0;
With:
"Kick Reaha off the ship. You can send her to hang out on Tavros Station."),window.tnReahaNursery&&window.tnReahaNursery.crewButton(10),addButton(14,"Back",mainGameMenu)}function @@kb@@(){clearMenu();var @@e@@=0;

# ReahaNursery part 2 of 8: the milk bank in place of her cooking scene in the cafeteria
Replace [content_tavros.js]:
window.reahaNurseryCafeteriaBonus=function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;
With:
window.reahaNurseryCafeteriaBonus=function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;if(window.tnReahaNursery&&window.tnReahaNursery.cafeteria(@@e@@))return;

# ReahaNursery part 3 of 8: Yammi's line in the cafeteria (only while she really lives there)
Replace [content_tavros.js]:
yammi.isRecruited()&&!yammi.isCrew()&&output(" Yammi’s hanging out in the kitchen, too, overseeing things while she’s not assigned to your ship’s crew."),
With:
(window.tnReahaNursery&&window.tnReahaNursery.yammiKitchenLine()||yammi.isRecruited()&&!yammi.isCrew()&&output(" Yammi’s hanging out in the kitchen, too, overseeing things while she’s not assigned to your ship’s crew.")),

# ReahaNursery part 4 of 8: Yammi's button in the cafeteria
Replace [content_tavros.js]:
reaha.atNurseryCafeteria()&&window.reahaNurseryCafeteriaBonus(@@e@@++),
With:
reaha.atNurseryCafeteria()&&window.reahaNurseryCafeteriaBonus(@@e@@++),window.tnReahaNursery&&window.tnReahaNursery.yammiCafeteria(@@e@@)&&@@e@@++,

# ReahaNursery part 5 of 8: Her Work and Her Place in Reaha's foyer menu
Replace [content_tavros.js]:
clearMenu(),addButton(0,"Rejoin Crew",@@fw@@),addButton(14,"Leave",mainGameMenu)}function @@fw@@(){
With:
clearMenu(),addButton(0,"Rejoin Crew",@@fw@@),window.tnReahaNursery&&window.tnReahaNursery.foyerButtons(1),addButton(14,"Leave",mainGameMenu)}function @@fw@@(){

# ReahaNursery part 6 of 8: Nursery Cook in Yammi's crew menu
Replace [content_follower.js]:
"Evict","Potentially kick Yammi off your ship for the time being."),addButton(14,"Back",mainGameMenu)}
With:
"Evict","Potentially kick Yammi off your ship for the time being."),window.tnReahaNursery&&window.tnReahaNursery.yammiCrewButton(12),addButton(14,"Back",mainGameMenu)}

# ReahaNursery part 7 of 8: Yammi isn't at Iced Teats while she lives at the nursery
Replace [content_follower.js]:
yammi.isRecruited()&&!yammi.isCrew()&&(output(
With:
yammi.isRecruited()&&!yammi.isCrew()&&!(window.tnReahaNursery&&window.tnReahaNursery.yammiAtNursery())&&(output(

# ReahaNursery part 8 of 8: Yammi's nursery check (Nursery Computer staff list) and her Codex entry
Replace [main.js]:
{key:"atNursery",value:function(){return!1}}],[{key:"getClassName",value:function(){return"Yammi"}}]
With:
{key:"atNursery",value:function(){return!!(window.tnReahaNursery&&window.tnReahaNursery.yammiAtNursery())}}],[{key:"getClassName",value:function(){return"Yammi"}}]
Replace [main.js]:
yammi.isCrew()&&(@@de@@+=" (Onboard Ship)")
With:
(yammi.isCrew()&&(@@de@@+=" (Onboard Ship)"),window.tnReahaNursery&&window.tnReahaNursery.yammiAtNursery()&&(@@de@@+=" (At Tavros Station)"))
