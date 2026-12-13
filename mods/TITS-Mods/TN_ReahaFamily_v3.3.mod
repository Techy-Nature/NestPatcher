Name: Reaha's Family
Author: TN
# TN_ReahaFamily (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Cured Reaha can have Steele's children once she's free of her debt and agrees (Children? in her
# Talk menu), and Amazon Reaha can get Steele pregnant. The kids go to the Tavros nursery.
# Needs TN_ReahaFamily_v3.3.js (the scenes, the pregnancy and the switch). Without the .js file
# the blocks below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
#   Milk Reaha and Amazon Reaha's Plow the Cow: a conception roll when Steele cums inside her.
#   Reaha's Talk menu: Children? / Our Family (slot 7).
#   Her quarters' greeting: her news (pregnant, or the birth), or a line about her belly.
#   Her Appearance (cured and Amazon): a line about her pregnancy once it shows.
#   The ship's crew list: a few words about her belly once it shows.
#   Amazon Reaha's Get Fucked: a conception roll for Steele (the game's own pregnancy roll).
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# ReahaFamily part 1 of 8: conception roll at the end of Milk Reaha
Replace [content_tavros.js]:
processTime(25),pc.orgasm(),pc.milkInMouth(reaha),reaha.orgasm(),reaha.milked(100),incrementFlag("SEXED_REAHA"),
With:
processTime(25),pc.orgasm(),pc.milkInMouth(reaha),reaha.orgasm(),reaha.milked(100),incrementFlag("SEXED_REAHA"),window.tnReahaFamily&&window.tnReahaFamily.afterSex("milk"),

# ReahaFamily part 2 of 8: conception roll at the end of Amazon Reaha's Plow the Cow
Replace [content_tavros.js]:
processTime(35),pc.orgasm(),reaha.orgasm(),incrementFlag("SEXED_REAHA");var @@e@@=0;pc.PQ()<80
With:
processTime(35),pc.orgasm(),reaha.orgasm(),incrementFlag("SEXED_REAHA"),window.tnReahaFamily&&window.tnReahaFamily.afterSex("plow");var @@e@@=0;pc.PQ()<80

# ReahaFamily part 3 of 8: Children? / Our Family in Reaha's Talk menu (slot 7)
Replace [content_tavros.js]:
now you just need to convince Reaha to take it."),addButton(14,"Back",@@ub@@)}clearMenu(),addButton(0,"Milk Reaha"
With:
now you just need to convince Reaha to take it."),window.tnReahaFamily&&window.tnReahaFamily.talkButton(7),addButton(14,"Back",@@ub@@)}clearMenu(),addButton(0,"Milk Reaha"

# ReahaFamily part 4 of 8: her news, or her belly, when you visit her quarters
Replace [content_tavros.js]:
smile, tail swishing. <i>“Hey, [pc.name]. What’s up?”</i>"),@@vb@@()}function @@vb@@(){
With:
smile, tail swishing. <i>“Hey, [pc.name]. What’s up?”</i>"),window.tnReahaFamily&&window.tnReahaFamily.approach(),@@vb@@()}function @@vb@@(){

# ReahaFamily part 5 of 8: her pregnancy in cured Reaha's Appearance
Replace [content_tavros.js]:
right where it belongs."),@@vb@@(),addDisabledButton(1,"Appearance"
With:
right where it belongs."),window.tnReahaFamily&&window.tnReahaFamily.appearance(),@@vb@@(),addDisabledButton(1,"Appearance"

# ReahaFamily part 6 of 8: her pregnancy in Amazon Reaha's Appearance
Replace [content_tavros.js]:
processTime(5),@@vb@@(),void addDisabledButton(1,"Appearance"
With:
processTime(5),window.tnReahaFamily&&window.tnReahaFamily.appearance(),@@vb@@(),void addDisabledButton(1,"Appearance"

# ReahaFamily part 7 of 8: a few words about her belly on the ship's crew list
Replace [main.js]:
@@o@@+=RandomInCollection(@@a@@),addButton(@@e@@,"Reaha",window.curedReahaApproach)),@@t@@?@@o@@:""}
With:
@@o@@+=RandomInCollection(@@a@@),window.tnReahaFamily&&(@@o@@+=window.tnReahaFamily.crewBlurb()),addButton(@@e@@,"Reaha",window.curedReahaApproach)),@@t@@?@@o@@:""}

# ReahaFamily part 8 of 8: Steele's conception roll at the end of Amazon Reaha's Get Fucked
Replace [content_tavros.js]:
processTime(45),pc.orgasm(),pc.addVaginalFill(reaha.cumQ()),reaha.orgasm(),incrementFlag("SEXED_REAHA");var @@e@@=0;
With:
processTime(45),pc.orgasm(),pc.addVaginalFill(reaha.cumQ()),reaha.orgasm(),incrementFlag("SEXED_REAHA"),window.tnReahaFamily&&window.tnReahaFamily.afterFucked();var @@e@@=0;
