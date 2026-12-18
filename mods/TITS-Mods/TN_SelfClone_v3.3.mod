Name: Self-Clone
Author: TN
# TN_SelfClone - NestPatcher mod (TiTS 0.9.169+), Modv3.3. Written by Claude for Neston.
# Needs TN_SelfClone_v3.3.js and Nursery IVF (TN_NurseryIVF_v3.3 .mod/.js).
# One patch on main.js: the Masturbate menu list gets the Self-Clone entries ("Coil Inside" for a
# herm with a prehensile cock, "Self-Seed" for any herm) right before the game's DicktailFuck entry.
# @@name@@ stands for a minified name, which differs between the PC and Android builds.

Rep [main.js]:
pc.hasTailCock()&&((@@e@@=new @@B@@).text="DicktailFuck",@@e@@.ttHeader="Dicktail Fuck",@@e@@.ttBody="Fuck yourself with your cock-carrying tail.",@@e@@.func=window.dickTailFuck,@@a@@.simple.push(@@e@@)),
W:
"function"==typeof window.tnSelfCloneFaps&&window.tnSelfCloneFaps(@@a@@,@@B@@),pc.hasTailCock()&&((@@e@@=new @@B@@).text="DicktailFuck",@@e@@.ttHeader="Dicktail Fuck",@@e@@.ttBody="Fuck yourself with your cock-carrying tail.",@@e@@.func=window.dickTailFuck,@@a@@.simple.push(@@e@@)),
