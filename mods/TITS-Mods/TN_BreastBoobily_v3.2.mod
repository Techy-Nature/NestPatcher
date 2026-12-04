Name: Breast Boobily Crew
Author: TN
# TN_BreastBoobily (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Recruit Breast Boobily, star of the bar-screen legal drama, after she shoots the last
# episode of her show.
#   - She's on Tavros, Residential Deck, North-East Plaza (the palms), sitting on the rim of
#     the wishing fountain from TN_ResDeckFountain and staring into the water. With the
#     fountain turned off, she's on a bench under the palms. Button in slot 3.
#   - She shows up a day after you watch Episode 4 on a bar screen (the last episode).
#     Setting "Meet her: Any time" skips that.
#   - Offer a Berth: she joins your crew. Steele asks her real name: Jennifer "Jenna"
#     Alexander. On the ship she's "Jenna": Talk (7 topics), Titfuck, Pillow, Send Away.
#   - She counts toward crew capacity and shows in the crew list.
# Needs TN_BreastBoobily_v3.2.js (the scenes, the menus and the settings). Without the .js
# file the blocks below do nothing, so the game plays as usual.
# Parts 2 and 3 sit next to TN_RooCrew's and TN_SnakeCollars' crew-list hooks and work with
# or without them. @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# BreastBoobily part 1 of 3: Breast in the North-East Plaza (after the wishing fountain, before Fisianna)
Replace [content_tavros.js]:
window.fisiAtResDeckAddendum(0),!1}
With:
window.tnBreastRoom&&window.tnBreastRoom(),window.fisiAtResDeckAddendum(0),!1}

# BreastBoobily part 2 of 3: Jenna counts as crew (crew count and crew capacity)
Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnBreastBoobily&&(@@s@@+=window.tnBreastBoobily.crewCount());

# BreastBoobily part 3 of 3: her button in the ship's crew list
Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnBreastBoobily&&window.tnBreastBoobily.crewCount()&&(@@i@@+=window.tnBreastBoobily.crewBlurb(@@o@@++));
