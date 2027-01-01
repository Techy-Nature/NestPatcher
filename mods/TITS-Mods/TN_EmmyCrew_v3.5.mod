Name: Emmy Crew
Author: Claude for Neston
# TN_EmmyCrew - NestPatcher mod (TiTS 0.9.169 and 0.9.171), Modv3.5
# Needs TN_EmmyCrew_v3.5.js (the scenes). Load this .mod first, then the .js.
# Emmy, the KihaCorp rep on Myrellion, can join Steele's crew once the two of you are lovers
# (the game's own boyfriend/girlfriend or polyamorous choice when you gave her the flower).
# This file adds the hooks the .js needs:
#   - a "Join Crew?" / "Come Aboard" button at the end of Emmy's shop menu in Kressia
#   - the crew count and the crew list (she counts as crew while aboard)
# Emmy's counter itself (the room text and her Emmy button) is handled by the .js at runtime.
# Every hook does nothing when the .js is off or missing.
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

Replace [content_myrellion.js]:
addButton(14,"Leave",mainGameMenu)}function @@h@@(){clearOutput(),emmy.showAll(),void 0!==flags.MET_EMMY?output("Emmy")
With:
addButton(14,"Leave",mainGameMenu),window.tnEmmyCrew&&window.tnEmmyCrew.shopButton()}function @@h@@(){clearOutput(),emmy.showAll(),void 0!==flags.MET_EMMY?output("Emmy")

Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnEmmyCrew&&(@@s@@+=window.tnEmmyCrew.crewCount());

Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnEmmyCrew&&window.tnEmmyCrew.crewCount()&&(@@i@@+=window.tnEmmyCrew.crewBlurb(@@o@@++));
