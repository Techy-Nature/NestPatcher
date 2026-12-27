Name: Zheng Shi Rematch
Author: Neston
# TN_ZhengRematch - NestPatcher mod (TiTS 0.9.169 / 0.9.170), Modv3.4
# L.D.C. and the Forgehound come back for revenge on Zheng Shi after you beat them the first time.
# The fights and scenes are in TN_ZhengRematch_v3.4.js; this file only adds them to the foundry
# scaffold's and the mines' random encounter lists, and adds "Collar Work" to Urbolg's menu.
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
