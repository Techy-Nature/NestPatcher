Name: Zheng Shi Rematch
Author: Neston
# TN_ZhengRematch - NestPatcher mod (TiTS 0.9.169 / 0.9.170 / 0.9.171), Modv3.5
# L.D.C. and the Forgehound come back for revenge on Zheng Shi after you beat them the first time.
# The fights and scenes are in TN_ZhengRematch_v3.5.js; this file only adds them to the foundry
# scaffold's and the mines' random encounter lists, and adds "Collar Work" to Urbolg's menu.
# It also counts the collared pair as crew aboard your ship and puts their buttons in the crew list,
# and triples Bizzy's monthly pay while the pair stay with her.
# Toggle: Options -> Android Mods / TN Mod Settings -> "Zheng Shi Rematch".
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.

# --- Foundry scaffold (the catwalks around the Sidewinder's berth) ---
Replace [content_zhengshi.js]:
IncrementFlag("ZS_FOUNDRY_ENCOUNTERS"),@@e@@.push({v:window.encounterPunkSecOp,w:8}),
With:
IncrementFlag("ZS_FOUNDRY_ENCOUNTERS"),@@e@@.push({v:window.encounterPunkSecOp,w:8}),window.tnZhengRematch&&window.tnZhengRematch.push(@@e@@,"foundry"),

# --- Mines ---
Replace [content_zhengshi.js]:
IncrementFlag("ZS_MINE_ENCOUNTERS"),flags.ZS_MINE_ENCOUNTERS>7&&!pc.hasStatusEffect("DisabledRoz")&&void 0===flags.ROZ_ARMOR_STOLEN&&void 0===flags.ROZ_CORED_4_GUD&&@@e@@.push(
With:
IncrementFlag("ZS_MINE_ENCOUNTERS"),window.tnZhengRematch&&window.tnZhengRematch.push(@@e@@,"mines"),flags.ZS_MINE_ENCOUNTERS>7&&!pc.hasStatusEffect("DisabledRoz")&&void 0===flags.ROZ_ARMOR_STOLEN&&void 0===flags.ROZ_CORED_4_GUD&&@@e@@.push(

# --- Urbolg's menu: "Collar Work" (slot 11; Snake Collars uses 10) ---
Replace [content_zhengshi.js]:
it’s probably not ready yet.")),
With:
it’s probably not ready yet.")),window.tnZhengRematch&&window.tnZhengRematch.urbolgButton(11),

# --- Crew count: collared L.D.C. and the Forgehound count as two crew aboard
Replace [main.js]:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}
With:
@@h@@.freeRent?@@r@@++:@@s@@++,@@u@@.push(@@l@@))}window.tnZhengRematch&&(@@s@@+=window.tnZhengRematch.crewCount());

# --- Crew list: their buttons in the ship's crew list
Replace [main.js]:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}
With:
@@i@@+=@@r@@.crewBlurb(@@o@@++,@@n@@.includes(@@s@@))}}catch(@@e@@){@@a@@.e(@@e@@)}finally{@@a@@.f()}@@o@@<14&&window.tnZhengRematch&&window.tnZhengRematch.crewCount()&&(@@i@@+=window.tnZhengRematch.crewBlurb(@@o@@),@@o@@+=window.tnZhengRematch.crewSlots());

# --- Bizzy's monthly pay: triples while L.D.C. and the Forgehound stay with her
Replace [main.js]:
window.diz.atStudio()&&(@@r@@*=1.75),@@r@@=Math.round(@@r@@),
With:
window.diz.atStudio()&&(@@r@@*=1.75),window.tnZhengRematch&&(@@r@@=window.tnZhengRematch.bizzyPay(@@r@@)),@@r@@=Math.round(@@r@@),
