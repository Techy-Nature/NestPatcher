Name: Embry Crew
Author: Claude for Neston
# TN_EmbryCrew - NestPatcher mod (TiTS 0.9.169 and 0.9.171), Modv3.5
# Needs TN_EmbryCrew_v3.5.js (the scenes). Load this .mod first, then the .js.
# Embry, the simii waitress at the Myrellion bar, can join Steele's crew once she's fully female
# (third treatment, no cock kept) and Yammi is aboard as the ship's cook.
# This file adds the hooks the .js needs:
#   - "Join the Crew" at the end of Embry's bar menu
#   - while she's aboard, the bar's waitress button calls another waitress (Dishasha)
#   - while she's aboard, the Christmas bar invite doesn't send you off to find her
#   - the crew count and the crew list (she counts as crew while aboard)
# Every hook does nothing when the .js is off or missing.
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

Replace [content_myrellion.js]:
For reasons.")),addButton(14,"Leave",mainGameMenu)
With:
For reasons.")),addButton(14,"Leave",mainGameMenu),window.tnEmbryBarMenu&&window.tnEmbryBarMenu()

Replace [content_myrellion.js]:
addButton(0,embry.short,window.callWaitress,embry.short,"Call her over. Maybe you can get some food or something.")
With:
(window.tnEmbryAboard&&window.tnEmbryAboard()?addButton(0,"Waitress",window.callWaitress,"Waitress","Call a waitress over. Embry works on your ship now."):addButton(0,embry.short,window.callWaitress,embry.short,"Call her over. Maybe you can get some food or something."))

Replace [content_myrellion.js]:
window.goldenPeakBonusFunction=function(){return @@n@@.sg.isEntryUnlocked("emrby_xxxmas_invite")&&
With:
window.goldenPeakBonusFunction=function(){return @@n@@.sg.isEntryUnlocked("emrby_xxxmas_invite")&&!(window.tnEmbryAboard&&window.tnEmbryAboard())&&

Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnEmbryCrew&&(@@s@@+=window.tnEmbryCrew.crewCount());

Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnEmbryCrew&&window.tnEmbryCrew.crewShown()&&(@@i@@+=window.tnEmbryCrew.crewBlurb(@@o@@),@@o@@+=window.tnEmbryCrew.crewSlots());
