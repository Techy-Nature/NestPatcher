Name: Preferences Addition
Author: Neston
# TN_PreferencesAddition - NestPatcher mod (TiTS 0.9.169 and 0.9.170), Modv3.4
# Goes with TN_PreferencesAddition_v3.4.js, which decides everything; these patches only give it a
# say at three places in the game's own code. Without the .js the game runs as before.
# Dane is into women only (no cock, a pussy, A-cup or more, femininity 62+). While Steele isn't
# his type:
#   1. Zheng Shi, Aquarius bar: the .js takes slot 1 (Flirt / Please Him) for Dane's friendly no
#      and his Wingman scene. The patch also gives the .js a way back to the bar menu.
#   2. Mhen'ga probe fight: if Dane beats Steele, the .js shows its own no-sex loss scene.
#   3. Halloween centaur party, herm costume: "Your Vagina" (the Dane scene) greys out.
# Dane Crew, Spar and Dane's Pups buttons are gated in the .js through TN_Events (no patch needed).
# Settings: Options -> TN Mod Settings / Android Mods -> "Preferences Addition".
# In-game author: Neston.

Replace [content_zhengshi.js]:
function @@oo@@(){clearMenu(),addButton(0,"Talk",@@zo@@),1!==flags.DANE_NO_SEX?void 0===flags.DANE_SEXED?addButton(1,"Flirt",@@do@@):addButton(1,"Please Him",@@do@@,"Please Him","Dane’s going to take charge if you want to sleep with him, but that’s what you want, isn’t it?")
With:
window.tnPrefDaneBarMenu=function(){return @@oo@@()};function @@oo@@(){clearMenu(),addButton(0,"Talk",@@zo@@),1!==flags.DANE_NO_SEX?void 0===flags.DANE_SEXED?(addButton(1,"Flirt",@@do@@),window.tnPrefDaneBarButton&&window.tnPrefDaneBarButton()):(addButton(1,"Please Him",@@do@@,"Please Him","Dane’s going to take charge if you want to sleep with him, but that’s what you want, isn’t it?"),window.tnPrefDaneBarButton&&window.tnPrefDaneBarButton())

Replace [main.js]:
function @@cb@@(){if(clearOutput(),dane.showAll(!0),pc.HP()<=0?output("You slump down, unable to fight anymore. Dane chuckles,
With:
function @@cb@@(){if(window.tnPrefDaneMhengaLoss&&window.tnPrefDaneMhengaLoss())return;if(clearOutput(),dane.showAll(!0),pc.HP()<=0?output("You slump down, unable to fight anymore. Dane chuckles,

Replace [main.js]:
addButton(0,"Your Penis",@@pi@@),addButton(1,"Your Vagina",@@vn@@))}clearOutput(),clearBust(),clearName(),output(blockHeader("Out On The Town"))
With:
addButton(0,"Your Penis",@@pi@@),(window.tnPrefDaneHalloween&&window.tnPrefDaneHalloween())||addButton(1,"Your Vagina",@@vn@@))}clearOutput(),clearBust(),clearName(),output(blockHeader("Out On The Town"))
