Name: Myr Deserters
Author: Claude for Neston
# TN_MyrDeserters - NestPatcher mod (TiTS 0.9.169 and 0.9.171), Modv3.5
# Needs TN_MyrDeserters_v3.5.js (the scenes). Load this .mod first, then the .js.
# Lys (the gold myr deserter) and Briha (the red myr deserter) can leave No Myr's Land:
#   - They come to your ship when you pick up Queen Estallia and her daughters (Federation Quest).
#   - If the colony is already on Mhen'ga, their No Myr's Land menu gets "Mhen'ga?": Steele offers
#     to fly them both there to begin a new life.
# This file adds the hooks the .js needs:
#   - Briha's house west of Southwest Esbeth on Mhen'ga ("Briha's House"; its room id is still
#     SYDRANA COTTAGE so older saves keep their place), shut until she lives there
#   - the Mhen'ga ship hangar lets the .js show their landing scene when they ride with you
#   - the "Mhen'ga?" button on the deserters' friendly menu
#   - No Myr's Land stops rolling the deserter encounter once both have left
#   - the crew count and the crew list (they count as crew when aboard)
# Every hook does nothing when the .js is off or missing.
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

Replace [content_mhenga.js]:
@@d@@.moveMinutes=2,@@d@@.addFlags(@@r@@.tb.OUTDOOR,@@r@@.tb.PUBLIC),@@t@@.addRoom(@@d@@);var @@c@@=new @@G@@.du;@@c@@.index="SOUTH ESBETH 1"
With:
@@d@@.moveMinutes=2,@@d@@.addFlags(@@r@@.tb.OUTDOOR,@@r@@.tb.PUBLIC),@@t@@.addRoom(@@d@@);var tnMdC=new @@G@@.du;tnMdC.index="SYDRANA COTTAGE",tnMdC.name="Briha’s House",tnMdC.moveMinutes=1,tnMdC.runOnEnter=function(){return window.tnMyrDesCottage?window.tnMyrDesCottage():(output("A little house with its shutters closed."),!1)},tnMdC.addFlags(@@r@@.tb.OUTDOOR,@@r@@.tb.NPC),@@d@@.west||(tnMdC.east=@@d@@,@@d@@.west=tnMdC,@@d@@.westLockedCondition=function(){return!(window.tnMyrDesCottageOpen&&window.tnMyrDesCottageOpen())&&"SYDRANA COTTAGE"!==getCurrentLocation()}),@@t@@.addRoom(tnMdC);var @@c@@=new @@G@@.du;@@c@@.index="SOUTH ESBETH 1"

Replace [content_mhenga.js]:
@@o@@.index="SHIP HANGAR",@@o@@.name="Ship Hangar",@@o@@.runOnEnter=function(){return output(
With:
@@o@@.index="SHIP HANGAR",@@o@@.name="Ship Hangar",@@o@@.runOnEnter=function(){if(window.tnMyrDesHangar&&window.tnMyrDesHangar())return!0;return output(

Replace [content_myrellion.js]:
addDisabledButton(4,"Locked","Locked","You don’t know her well enough for this."));function @@o@@(){clearOutput(),@@x@@(@@e@@,!1)
With:
addDisabledButton(4,"Locked","Locked","You don’t know her well enough for this."));window.tnMyrDesFriendly&&window.tnMyrDesFriendly(@@e@@);function @@o@@(){clearOutput(),@@x@@(@@e@@,!1)

Replace [content_myrellion.js]:
@@e@@.push(window.approachMyrDeserters),@@e@@.push(window.approachMyrDeserters),
With:
window.tnMyrDesBothGone&&window.tnMyrDesBothGone()||(@@e@@.push(window.approachMyrDeserters),@@e@@.push(window.approachMyrDeserters)),

Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnMyrDeserters&&(@@s@@+=window.tnMyrDeserters.crewCount());

Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnMyrDeserters&&window.tnMyrDeserters.crewShown()&&(@@i@@+=window.tnMyrDeserters.crewBlurb(@@o@@),@@o@@+=window.tnMyrDeserters.crewSlots());
