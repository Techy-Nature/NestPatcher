Name: Anno & Bianca
Author: Neston
# TN_AnnoBianca - NestPatcher mod (TiTS 0.9.168 / 0.9.169), Modv3.1
# Two Steele + Anno + Bianca threesomes (Fluff Sandwich, Stack 'Em) and a Steele + Anno + Bianca +
# Kase foursome (Daisy Chain). Biped, taur and naga versions, with Huskar Anno lines when she's
# a huskar. Needs TN_AnnoBianca_v3.3.js (or v3.2.js, v3.1.js) and
# Bianca Extras (TN_BiancaExtras_v3.0.mod + TN_BiancaExtras_v3.2.js), loaded first.
#   - Bianca's ship night, when Anno stays: the threesomes next to Sleep (Bianca Extras calls in).
#   - Anno's crew Sex menu: "Bianca?" (slot 13) - Anno and Steele call Bianca over. The first
#     call introduces them (with a "Just Meet" choice).
#   - Kase's Sex menu: "Threesome?" becomes "Group sex?". Inside: "Meet Bianca" (introduces them)
#     and then "Anno & Bianca" (the foursome), next to the game's own Anno threesome.
#   - Calls work while docked at Tavros, 6 PM to midnight, with Bianca on her love track.
# Toggle: Options -> Android Mods -> "Anno & Bianca". Off puts "Threesome?" back.
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.

# --- Kase's Sex menu: "Threesome?" -> "Group sex?" (content_follower.js) ---
Replace [content_follower.js]:
addButton(@@e@@++,"Threesome?",@@db@@,"Threesome?","Maybe Kase would be up for a threesome?")
With:
addButton(@@e@@++,window.tnGroupSexLabel?window.tnGroupSexLabel():"Threesome?",@@db@@,window.tnGroupSexLabel?window.tnGroupSexLabel():"Threesome?",window.tnGroupSexTip?window.tnGroupSexTip():"Maybe Kase would be up for a threesome?")

# --- Kase's Group sex? page: his opening line (content_follower.js) ---
Replace [content_follower.js]:
output("<i>“A third?”</i> he questions, blushing a bit harder, <i>“Well, I suppose that’s well and good depending on who it is.”</i>"),
With:
output(window.tnKaseGroupLine?window.tnKaseGroupLine():"<i>“A third?”</i> he questions, blushing a bit harder, <i>“Well, I suppose that’s well and good depending on who it is.”</i>"),

# --- Kase's Group sex? page: Meet Bianca / Anno & Bianca in slot 1 (content_follower.js) ---
Replace [content_follower.js]:
addDisabledButton(0,"Locked"),addButton(14,"Back",@@hb@@)}
With:
addDisabledButton(0,"Locked"),window.tnKaseGroupMenu&&window.tnKaseGroupMenu(),addButton(14,"Back",@@hb@@)}

# --- Anno's crew Sex menu: Bianca? in slot 13 (content_follower.js) ---
Replace [content_follower.js]:
(Use her “Talk” menu!)."}),addButton(14,"Back",@@po@@)}
With:
(Use her “Talk” menu!)."}),window.tnAnnoBiancaAnnoMenu&&window.tnAnnoBiancaAnnoMenu(@@po@@),addButton(14,"Back",@@po@@)}
