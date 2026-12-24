Name: Sophora's Voice
Author: TN
# TN_Sophora (Modv3.4) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Sophora's story, from William's Sophora docs and his forum post about the Jumper expansion:
# heal her voice in front of Vanika and the Jumpers, hear her story, take her onto your crew,
# and (optional) cure what Vanika did to her body with a Bubble Buddy sample.
# Needs TN_Sophora_v3.4.js (scenes, menus, settings). Without the .js file the blocks below
# do nothing, so the game plays as usual.
# The Jumper HQ button, Bianca's and Dr. Rewell's buttons, running from Sophora, her third
# email and the Bubble Buddy button are all added at runtime by the .js file.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# Sophora part 1 of 3: Dr. McAllister's menu in the Xenogen lab (Myrellion), free slot from 6
Replace [content_myrellion.js]:
window.bothriocQuestActive()&&window.bothriocQuestDoctorButton(4,"McAllister"),
With:
window.bothriocQuestActive()&&window.bothriocQuestDoctorButton(4,"McAllister"),window.tnSophoraDoctor&&window.tnSophoraDoctor("byron",6,mainGameMenu),

# Sophora part 2 of 3: she counts as crew (crew count and crew capacity)
Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnSophora&&(@@s@@+=window.tnSophora.crewCount());

# Sophora part 3 of 3: her button in the ship's crew list
Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnSophora&&window.tnSophora.crewCount()&&(@@i@@+=window.tnSophora.crewBlurb(@@o@@++));
