Name: Fisianna's Heat Cycle
Author: TN
# TN_FisiHeatCycle (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Once you've bred Fisianna with Breeder's Bliss, the game has her dose herself with it (a double
# dose) before you visit, and she jumps you on the residential deck. This mod lets Steele talk to
# her about it and offer her a HeatRutCycle pill instead: a natural heat that comes on its own
# schedule, so she can stop taking the Bliss. While she's on the cycle, she only jumps you during
# her heat (once per heat), Breed Her works during her heat with no Bliss, and the scene text
# says it's her own heat instead of pills.
# Needs TN_FisiHeatCycle_v3.3.js, and TN_HeatRutCycle_v3.3.js for the pill itself. Without the
# .js file the blocks below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
#   Fisianna's menu (residential deck, North-East Plaza): Her Pills / Her Cycle (slot 7).
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# FisiHeatCycle part 1 of 12: hand the mod Fisianna's own menu, so it can come back to it
Replace [content_tavros.js]:
processTime(1),function @@o@@(){var @@a@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(clearMenu(),addButton(0,"Appearance"
With:
processTime(1),function @@o@@(){var @@a@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(clearMenu(),window.tnFisiHeat&&window.tnFisiHeat.hook(@@o@@),addButton(0,"Appearance"

# FisiHeatCycle part 2 of 12: the mod's button at the end of Fisianna's menu
Replace [content_tavros.js]:
addButton(0,"Next",mainGameMenu)}))}()}),"Fisianna","See if the nekomata would like some company.")
With:
addButton(0,"Next",mainGameMenu)})),window.tnFisiHeat&&window.tnFisiHeat.menu()}()}),"Fisianna","See if the nekomata would like some company.")

# FisiHeatCycle part 3 of 12: on the cycle, she jumps you only during her heat, once per heat
Replace [content_tavros.js]:
if(@@e@@>=0&&flags.FISI_TIMES_BREED>0&&flags.FISI_LAST_SEXED+1440<GetGameTimestamp()&&!pc.hasStatusEffect("Fisi Breeding Cooldown")){if(rand(5)<=Math.floor((GetGameTimestamp()-flags.FISI_LAST_SEXED)/4320))return void @@t@@();
With:
if(window.tnFisiHeat&&window.tnFisiHeat.cycle()){if(@@e@@>=0&&window.tnFisiHeat.ambush())return void @@t@@()}else if(@@e@@>=0&&flags.FISI_TIMES_BREED>0&&flags.FISI_LAST_SEXED+1440<GetGameTimestamp()&&!pc.hasStatusEffect("Fisi Breeding Cooldown")){if(rand(5)<=Math.floor((GetGameTimestamp()-flags.FISI_LAST_SEXED)/4320))return void @@t@@();

# FisiHeatCycle part 4 of 12: Sex > Breed Her follows her heat while she's on the cycle
Replace [content_tavros.js]:
void 0!==flags.FISI_TIMES_BREED||pc.inventory.hasItem("BreedersBliss",2)?@@n@@>=0?addButton(9,"Breed Her",(function(){return @@t@@(!0)}),"Breed Her","Breed the kitten with some help with Breeder’s Bliss!")
With:
window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.breedButton(@@n@@,(function(){return @@t@@(!0)})):void 0!==flags.FISI_TIMES_BREED||pc.inventory.hasItem("BreedersBliss",2)?@@n@@>=0?addButton(9,"Breed Her",(function(){return @@t@@(!0)}),"Breed Her","Breed the kitten with some help with Breeder’s Bliss!")

# FisiHeatCycle part 5 of 12: when she jumps you, it's her own heat, not a double dose
Replace [content_tavros.js]:
though you can only surmise that she took a double dose of Breeder’s Bliss "),flags.FISI_LAST_SEXED+18720<GetGameTimestamp()?output("a long while"):output("sometime"),output(" before your arrival. Naughty girl...")
With:
"+(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("jumpWhy"):"though you can only surmise that she took a double dose of Breeder’s Bliss ")),window.tnFisiHeat&&window.tnFisiHeat.cycle()||(flags.FISI_LAST_SEXED+18720<GetGameTimestamp()?output("a long while"):output("sometime"),output(" before your arrival. Naughty girl..."))

# FisiHeatCycle part 6 of 12: what she says when she jumps you
Replace [content_tavros.js]:
I... hng... I took some of those... pills. This heat...
With:
"+(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("jumpSay"):"I... hng... I took some of those... pills. This heat...")+"

# FisiHeatCycle part 7 of 12: Breed Her (shy Fisi), asking her
Replace [content_tavros.js]:
"Remembering how comparatively uninhibited Fisianna becomes when she goes into heat, you decide it would be fun if she tried it once more. <i>“Hey, Fisi. What would you say to going into heat again?”</i>"
With:
window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("shyAsk"):"Remembering how comparatively uninhibited Fisianna becomes when she goes into heat, you decide it would be fun if she tried it once more. <i>“Hey, Fisi. What would you say to going into heat again?”</i>"

# FisiHeatCycle part 8 of 12: Breed Her (shy Fisi), no pills from the cabinet
Replace [content_tavros.js]:
"\n\nThe cute girl’s eyes go wide and her face blushes brightly when she hears your question, but she looks just a little excited. She nods her head and rubs her arm shyly while averting her gaze, muttering her reply where you can barely hear it, <i>“U-um, I have some pills on hand already. If you wanted to... do that again.”</i> She doesn’t make eye contact with you, but you follow her gaze to a cabinet in the room. Before you can move to grab the pills for her, Fisianna jumps up and speeds across the floor almost comically quickly. She produces two doses of Breeder’s Bliss in mere moments before scurrying back to you."
With:
window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("shyAnswer"):"\n\nThe cute girl’s eyes go wide and her face blushes brightly when she hears your question, but she looks just a little excited. She nods her head and rubs her arm shyly while averting her gaze, muttering her reply where you can barely hear it, <i>“U-um, I have some pills on hand already. If you wanted to... do that again.”</i> She doesn’t make eye contact with you, but you follow her gaze to a cabinet in the room. Before you can move to grab the pills for her, Fisianna jumps up and speeds across the floor almost comically quickly. She produces two doses of Breeder’s Bliss in mere moments before scurrying back to you."

# FisiHeatCycle part 9 of 12: Breed Her (shy Fisi), she doesn't swallow any pills
Replace [content_tavros.js]:
"\n\nFisianna shyly pops the two pills into her mouth, surprising you by swallowing them dry. Just a few seconds later,
With:
(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("shyTake"):"\n\nFisianna shyly pops the two pills into her mouth, surprising you by swallowing them dry. Just a few seconds later,")+"

# FisiHeatCycle part 10 of 12: Breed Her (bold Fisi), asking her
Replace [content_tavros.js]:
"Remembering how utterly uninhibited Fisianna becomes when she goes into heat, you decide it would be fun if she tried it once more. <i>“Hey, Fisi. What would you say to going into heat again?”</i>"),output("\n\nFisianna blushes darkly, but she gamely faces you down. <i>“I’m down for it if you are, [pc.name]. Just give me a minute to get what I need.”</i>"
With:
window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("boldAsk"):"Remembering how utterly uninhibited Fisianna becomes when she goes into heat, you decide it would be fun if she tried it once more. <i>“Hey, Fisi. What would you say to going into heat again?”</i>"),output(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("boldAnswer"):"\n\nFisianna blushes darkly, but she gamely faces you down. <i>“I’m down for it if you are, [pc.name]. Just give me a minute to get what I need.”</i>"

# FisiHeatCycle part 11 of 12: Breed Her (bold Fisi), no Bliss in her pawhand
Replace [content_tavros.js]:
For whatever reason, she’s still carrying the Breeder’s Bliss in her pawhand.
With:
"+(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("boldHands"):"For whatever reason, she’s still carrying the Breeder’s Bliss in her pawhand.")+"

# FisiHeatCycle part 12 of 12: Breed Her (bold Fisi), she doesn't swallow any pills
Replace [content_tavros.js]:
the blushing nekomata surprises you by swallowing the pills dry. Seconds later,
With:
"+(window.tnFisiHeat&&window.tnFisiHeat.cycle()?window.tnFisiHeat.text("boldTake"):"the blushing nekomata surprises you by swallowing the pills dry. Seconds later,")+"
