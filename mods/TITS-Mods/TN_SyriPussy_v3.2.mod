Name: Syri's Pussy
Author: TN
# TN_SyriPussy (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Once Syri is Steele's lover, Steele can talk to her about getting a pussy as well as her cock.
# She says no at first (she likes her dick as it is), and only gets one if Steele hears her out
# and talks her round. If she agrees, Steele BioMed fits one (no heat, no pups), and she can
# have it taken out again later.
# Needs TN_SyriPussy_v3.2.js (the scenes and the settings). Without the .js file the blocks
# below do nothing, so the game plays as usual.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Where it shows up, once she's your lover (Love? talk after her quest, Love Her Too):
#   On your ship: Syri > Talk > "A Pussy?".   The Freezer (Uveto): Syri > Talk > "A Pussy?".
#   Burt's (Mhen'ga): Syri's menu > "A Pussy?".
#   A Pussy? -> she says no -> Hear Her Out (or Drop It) -> ease her three worries:
#     As Well As, No Heat, Not Forever -> Encourage Her -> she says yes -> Book It or Not Yet.
#   Afterwards the same button reads "Her Pussy": How Is It? or Go Back? (Remove It / Keep It).
# Her Appearance (ship, Burt's and the Freezer) mentions her pussy while she has one.
# Sex (her sex menus on your ship, at Burt's and at the Freezer), from the day after it's fitted:
#   Eat Her Out (anyone), Her First Time (takes her virginity; needs a cock that fits), then
#   Fuck Her Pussy and She Rides You, and Scissor (needs a pussy of your own).
# Written by Claude at TechyNest's behest. Checked against the 0.9.169, 0.9.170 and 0.9.171 desktop files.

# SyriPussy part 1 of 8: the A Pussy? / Her Pussy button in her Talk menu on your ship
Replace [content_follower.js]:
"Hellhound","You wonder if you could convince this version of Syri to become the demon queen..."),addButton(14,"Back",@@a@@,"Back","")}()})
With:
"Hellhound","You wonder if you could convince this version of Syri to become the demon queen..."),window.tnSyriPussy&&window.tnSyriPussy.crewTalk(@@a@@),addButton(14,"Back",@@a@@,"Back","")}()})

# SyriPussy part 2 of 8: her Appearance on your ship mentions her pussy while she has one
Replace [content_follower.js]:
rests between Syri’s legs where her cunt ought to be, hanging over a pair of cum-filled testicles. She keeps herself nicely trimmed down there.
With:
rests between Syri’s legs [syri.hasVagina|in front of her new pussy|where her cunt ought to be], hanging over a pair of cum-filled testicles. She keeps herself nicely trimmed down there. [syri.hasVagina|Tucked just behind her balls, where for years there was nothing at all, is the newest part of her: a plump little pussy with soft, dusky lips and a peek of pink between them, crowned by a small clit that perks up whenever she catches you looking.]

# SyriPussy part 3 of 8: the button in her Talk menu at the Freezer on Uveto
Replace [content_uveto.js]:
addButton(5,"Books",window.syriTalkThree,"Books","What is she reading these days?"),addButton(14,"Back",(function(){return @@g@@(!1)}))}
With:
addButton(5,"Books",window.syriTalkThree,"Books","What is she reading these days?"),window.tnSyriPussy&&window.tnSyriPussy.freezerTalk(@@g@@),addButton(14,"Back",(function(){return @@g@@(!1)}))}

# SyriPussy part 4 of 8: lets the mod go back to her menu at Burt's
Replace [content_mhenga.js]:
function @@m@@(){if("UVI R32"===getCurrentRoom().index&&syri.atFreeezer())window.syriFreezerMenu(!1);else{
With:
function @@m@@(){window.tnSyriBurtsMenu=@@m@@;if("UVI R32"===getCurrentRoom().index&&syri.atFreeezer())window.syriFreezerMenu(!1);else{

# SyriPussy part 5 of 8: the button in her menu at Burt's on Mhen'ga
Replace [content_mhenga.js]:
void 0!==flags.UNLOCK_SYRI_ANNO_TALK&&addButton(@@e@@++,"Anno",@@p@@),addButton(14,"Leave",
With:
void 0!==flags.UNLOCK_SYRI_ANNO_TALK&&addButton(@@e@@++,"Anno",@@p@@),window.tnSyriPussy&&window.tnSyriPussy.burtsSlot(),addButton(14,"Leave",

# SyriPussy part 6 of 8: her Appearance at Burt's and the Freezer mentions her pussy
Replace [content_mhenga.js]:
rests between Syri’s legs where her cunt ought to be, hanging over a pair of cum-filled testicles, surrounded by a nicely trimmed bush of downy pubes.
With:
rests between Syri’s legs "+(window.tnSyriPussy?window.tnSyriPussy.burtsCrotch():"where her cunt ought to be, hanging over a pair of cum-filled testicles, surrounded by a nicely trimmed bush of downy pubes.")+"

# SyriPussy part 7 of 8: her pussy scenes at the end of her sex menu on your ship
# Two blocks: 0.9.171 changed the middle of this line (the Bubble Buddy check now looks in the
# toy drawer), so the first block notes the next free button and the second adds her scenes.
Replace [content_follower.js]:
addGatedButton(@@e@@++,"Milk (Tentacles)",@@c@@,"Milk For Tentacles","Help Syri fill up a ".concat(
With:
addGatedButton((window.tnSyriCrewSlot=@@e@@+1,@@e@@++),"Milk (Tentacles)",@@c@@,"Milk For Tentacles","Help Syri fill up a ".concat(

Replace [content_follower.js]:
," to toss to Azra’s tentacles."),!pc.hasStatusEffect("Syri Tenta Milk Cooldown"),"","Syri just filled one for the tentacles. Give her a little while to recharge.")}function
With:
," to toss to Azra’s tentacles."),!pc.hasStatusEffect("Syri Tenta Milk Cooldown"),"","Syri just filled one for the tentacles. Give her a little while to recharge."),window.tnSyriPussy&&window.tnSyriPussy.crewSex(window.tnSyriCrewSlot)}function

# SyriPussy part 8 of 8: her pussy scenes at the end of her sex menu at Burt's and the Freezer
# (@@b@@ is the game's wake-up scene that follows her other scenes there)
Replace [content_mhenga.js]:
clearMenu(),addButton(0,"Next",@@b@@)}),"Tailcock","Use your tailcock on Syri’s ass while she sucks you off."):pc.hasCock()?addDisabledButton(@@t@@++,"Tailcock","Tailcock","You don’t have a tailcock, silly!"):addDisabledButton(@@t@@++,"Tailcock","Tailcock","You also need a cock for this!"),pc.isTaur()||addButton(@@t@@++,"Hard Facefuck",@@q@@,"Hard Facefuck","Syri rides your face like a bitch in heat. She’s gonna fuck your face so hard she knots it."),2===flags.SYRIQUEST_SYRI_ONAHOLE&&(pc.hasCock()&&pc.cockThatFits(syri.vaginalCapacity())>=0?addButton(@@t@@++,"BionaHole",window.bionaHoleSyri,"BionaHole","Ask Syri if you can borrow her perfectly packaged pussy for a little playtime."):pc.hasCock()?addDisabledButton(@@t@@++,"BionaHole","BionaHole","You are too big to fuck her perfectly packaged pussy!"):addDisabledButton(@@t@@++,"BionaHole","BionaHole","You will need a cock to fuck her perfectly packaged pussy!"))}
With:
clearMenu(),addButton(0,"Next",@@b@@)}),"Tailcock","Use your tailcock on Syri’s ass while she sucks you off."):pc.hasCock()?addDisabledButton(@@t@@++,"Tailcock","Tailcock","You don’t have a tailcock, silly!"):addDisabledButton(@@t@@++,"Tailcock","Tailcock","You also need a cock for this!"),pc.isTaur()||addButton(@@t@@++,"Hard Facefuck",@@q@@,"Hard Facefuck","Syri rides your face like a bitch in heat. She’s gonna fuck your face so hard she knots it."),2===flags.SYRIQUEST_SYRI_ONAHOLE&&(pc.hasCock()&&pc.cockThatFits(syri.vaginalCapacity())>=0?addButton(@@t@@++,"BionaHole",window.bionaHoleSyri,"BionaHole","Ask Syri if you can borrow her perfectly packaged pussy for a little playtime."):pc.hasCock()?addDisabledButton(@@t@@++,"BionaHole","BionaHole","You are too big to fuck her perfectly packaged pussy!"):addDisabledButton(@@t@@++,"BionaHole","BionaHole","You will need a cock to fuck her perfectly packaged pussy!")),window.tnSyriPussy&&window.tnSyriPussy.burtsSex(@@t@@,@@b@@)}
