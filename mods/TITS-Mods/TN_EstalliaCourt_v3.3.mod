Name: Estallia's Court
Author: Claude for Neston
# TN_EstalliaCourt - NestPatcher mod (TiTS 0.9.170), Modv3.3
# Needs TN_EstalliaCourt_v3.3.js (the scenes). Load this .mod first, then the .js.
# Four new rooms around Queen Estallia's Audience Chamber in Esbeth on Mhen'ga (only once her
# colony has moved there, the game's own myrOnMhenga()), laid out the way Neston drew them:
#   - Royal Nursery (north of the Audience Chamber) and Nursery Stores (north of the Gold Myr
#     Embassy, east of the Royal Nursery): eggs, hatchlings and kids up to ten years old, the
#     honey stores and the food bins for the babies.
#   - Brood Fields (south of the Audience Chamber) and Field Farmhouse (east of the fields, with
#     a gate east onto West Esbeth): the cleared farm where the older kids learn to farm and
#     help feed the hive.
# The doors in from the chamber, the embassy and West Esbeth stay shut if the .js mod is off or
# missing, or while the colony isn't on Mhen'ga.
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

Replace [content_mhenga.js]:
@@R@@.east=@@E@@,@@E@@.west=@@R@@,@@R@@.runOnEnter=function(){if(myrOnMhenga())return window.myrMhengaChamber()},@@R@@.addFlags(@@r@@.tb.INDOOR,@@r@@.tb.PUBLIC),@@R@@.addVariableFlag(@@r@@.tb.NPC,(function(){return myrOnMhenga()||flags.FEDERATION_QUEST>=7})),@@t@@.addRoom(@@R@@);var @@D@@=new @@G@@.du;@@D@@.index="PUMPKING_MAIN_GATE"
With:
@@R@@.east=@@E@@,@@E@@.west=@@R@@,@@R@@.runOnEnter=function(){if(myrOnMhenga())return window.myrMhengaChamber()},@@R@@.addFlags(@@r@@.tb.INDOOR,@@r@@.tb.PUBLIC),@@R@@.addVariableFlag(@@r@@.tb.NPC,(function(){return myrOnMhenga()||flags.FEDERATION_QUEST>=7})),@@t@@.addRoom(@@R@@);var tnEcN=new @@G@@.du;tnEcN.index="GOLD MYR NURSERY",tnEcN.name="Royal Nursery",tnEcN.moveMinutes=1,tnEcN.runOnEnter=function(){return window.tnEstalliaRoom?window.tnEstalliaRoom("nursery"):(output("A warm, quiet room, shut up for now."),!1)},tnEcN.addFlags(@@r@@.tb.INDOOR,@@r@@.tb.NPC);var tnEcS=new @@G@@.du;tnEcS.index="GOLD MYR NURSERY STORES",tnEcS.name="Nursery Stores",tnEcS.moveMinutes=1,tnEcS.runOnEnter=function(){return window.tnEstalliaRoom?window.tnEstalliaRoom("stores"):(output("A warm, quiet room, shut up for now."),!1)},tnEcS.addFlags(@@r@@.tb.INDOOR,@@r@@.tb.NPC);var tnEcF=new @@G@@.du;tnEcF.index="GOLD MYR FIELDS",tnEcF.name="Brood Fields",tnEcF.moveMinutes=2,tnEcF.runOnEnter=function(){return window.tnEstalliaRoom?window.tnEstalliaRoom("fields"):(output("A cleared field, empty for now."),!1)},tnEcF.addFlags(@@r@@.tb.OUTDOOR,@@r@@.tb.NPC);var tnEcH=new @@G@@.du;tnEcH.index="GOLD MYR FARMHOUSE",tnEcH.name="Field Farmhouse",tnEcH.moveMinutes=2,tnEcH.runOnEnter=function(){return window.tnEstalliaRoom?window.tnEstalliaRoom("farmhouse"):(output("A cleared field, empty for now."),!1)},tnEcH.addFlags(@@r@@.tb.OUTDOOR,@@r@@.tb.NPC);tnEcN.south=@@R@@,@@R@@.north=tnEcN,@@R@@.northLockedCondition=function(){return!(window.tnEstalliaDoorsOpen&&window.tnEstalliaDoorsOpen())&&"GOLD MYR NURSERY"!==getCurrentLocation()},tnEcN.east=tnEcS,tnEcS.west=tnEcN,tnEcS.south=@@E@@,@@E@@.north=tnEcS,@@E@@.northLockedCondition=function(){return!(window.tnEstalliaDoorsOpen&&window.tnEstalliaDoorsOpen())&&"GOLD MYR NURSERY STORES"!==getCurrentLocation()},tnEcF.north=@@R@@,@@R@@.south=tnEcF,@@R@@.southLockedCondition=function(){return!(window.tnEstalliaDoorsOpen&&window.tnEstalliaDoorsOpen())&&"GOLD MYR FIELDS"!==getCurrentLocation()},tnEcF.east=tnEcH,tnEcH.west=tnEcF;var tnEcW=@@t@@.getRoom("WEST ESBETH 2");tnEcW&&!tnEcW.west&&(tnEcH.east=tnEcW,tnEcW.west=tnEcH,tnEcW.westLockedCondition=function(){return!(window.tnEstalliaDoorsOpen&&window.tnEstalliaDoorsOpen())&&"GOLD MYR FARMHOUSE"!==getCurrentLocation()});@@t@@.addRoom(tnEcN),@@t@@.addRoom(tnEcS),@@t@@.addRoom(tnEcF),@@t@@.addRoom(tnEcH);var @@D@@=new @@G@@.du;@@D@@.index="PUMPKING_MAIN_GATE"
