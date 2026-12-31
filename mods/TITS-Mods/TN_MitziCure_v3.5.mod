Name: Mitzi's Cure
Author: Claude for Neston
# TN_MitziCure - NestPatcher mod (TiTS 0.9.169 and 0.9.171), Modv3.5
# Needs TN_MitziCure_v3.5.js (the scenes). Load this .mod first, then the .js.
# An optional cure for Mitzi's Dumbfuck, Soak and Gush addictions (Dr. Lessau on Uveto and gene
# samples from two gabilani women on Dhaal or Tarkus), her backstory, kids with Steele, and what happened
# to the pirates who drugged her. This file adds the hooks the .js needs:
#   - Mitzi's crew greeting: once she's cured, the .js shows its own greeting
#   - Mitzi's crew menu: Cure, Make Love and Family buttons; Give Gush / Give Soak grey out once cured
#   - Mitzi's Talk menu: A Cure?, then Her Past, Kids?, Pirates?
#   - Dr. Lessau's menu on Uveto: Mitzi's Cure
# Every hook does nothing when the .js is off or missing.
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

Replace [content_follower.js]:
if(clearOutput(),mitzi.showAll(),@@e@@)return output("Mitzi watches you adoringly. <i>“So, you wanna fuck now or something?”</i>"),void @@I@@();
With:
if(clearOutput(),mitzi.showAll(),window.tnMitziGreet&&window.tnMitziGreet(@@e@@,@@I@@))return;if(@@e@@)return output("Mitzi watches you adoringly. <i>“So, you wanna fuck now or something?”</i>"),void @@I@@();

Replace [content_follower.js]:
addButton(14,"Back",mainGameMenu)}function @@S@@(){clearOutput(),mitzi.showAll(),author("Wsan")
With:
window.tnMitziCrewMenu&&window.tnMitziCrewMenu(),addButton(14,"Back",mainGameMenu)}function @@S@@(){clearOutput(),mitzi.showAll(),author("Wsan")

Replace [content_follower.js]:
function @@j@@(){clearOutput(),mitzi.showAll(),output("The little goblin seems more interested in fucking than talking
With:
function @@j@@(){window.tnMitziTalkFn=@@j@@;clearOutput(),mitzi.showAll(),output("The little goblin seems more interested in fucking than talking

Replace [content_follower.js]:
dttB:"You’d need to know about Mitzi’s drug usage first."}),addButton(14,"Back",(function(){return @@v@@(!0)}))}
With:
dttB:"You’d need to know about Mitzi’s drug usage first."}),window.tnMitziTalkMenu&&window.tnMitziTalkMenu(),addButton(14,"Back",(function(){return @@v@@(!0)}))}

Replace [content_uveto.js]:
addButton(14,"Leave",mainGameMenu)}function @@M@@(){var e=[@@a@@.$,@@b@@.z,@@c@@.i,
With:
window.tnMitziLessau&&window.tnMitziLessau(),addButton(14,"Leave",mainGameMenu)}function @@M@@(){var e=[@@a@@.$,@@b@@.z,@@c@@.i,
