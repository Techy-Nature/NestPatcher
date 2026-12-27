Name: Gastigoth Sires
Author: Neston
# TN_GastigothSires - NestPatcher mod (TiTS 0.9.169 / 0.9.170 / 0.9.171), Modv3.5
# Prisoners at the Penal Station Gastigoth who have a cock can get Steele pregnant.
#   - Kaska: "Take Her Cock" (slot 2) in her visit menu. Her own pregnancy (dzaan kids).
#   - Dr. Badger: the terminal's Visit button works (1,000 credits), "Get Bred". Her own
#     pregnancy (badger kids).
#   - Zaalt: the terminal's Visit button works (1,000 credits), "Get Bred". The game's own
#     milodan pregnancy (ZaaltPregnancy).
#   - R.K. Lah already could (game's Ride Him / Power Bottom), so he's left alone.
# The scenes and pregnancies are in TN_GastigothSires_v3.5.js.
# Toggle: Options -> Android Mods / TN Mod Settings -> "Gastigoth Sires".
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.

# --- Kaska's cell: a line when Steele carries her kid, then the new button ---
Replace [content_gastigoth.js]:
var @@cap@@=kaska.vaginalCapacity(0);pc.hasCock()&&pc.cockThatFits(@@cap@@)>=0?addButton(0,"Dick Fuck"
With:
window.tnGastSires&&window.tnGastSires.kaskaIntro();var @@cap@@=kaska.vaginalCapacity(0);pc.hasCock()&&pc.cockThatFits(@@cap@@)>=0?addButton(0,"Dick Fuck"

Replace [content_gastigoth.js]:
addDisabledButton(1,"Cunnilingus","Cunnilingus","This scene requires you to have a vagina.");addButton(14,"Never Mind",@@nevermind@@)}();
With:
addDisabledButton(1,"Cunnilingus","Cunnilingus","This scene requires you to have a vagina.");window.tnGastSires&&window.tnGastSires.kaskaButton(@@nevermind@@);addButton(14,"Never Mind",@@nevermind@@)}();

# --- The terminal: Dr. Badger and Zaalt can be visited (same 1,000 credits as the others).
#     The pay screen, the cell and Never Mind (with the refund) are in the .js. ---
Replace [content_gastigoth.js]:
addDisabledButton(0,"Visit","Dr. Badger","You cannot visit this prisoner at the moment.");break;case"Zaalt"
With:
window.tnGastSires&&window.tnGastSires.visitButton("Badger")||addDisabledButton(0,"Visit","Dr. Badger","You cannot visit this prisoner at the moment.");break;case"Zaalt"

Replace [content_gastigoth.js]:
addDisabledButton(0,"Visit","Captain Zaalt","You cannot visit this prisoner at the moment."),@@open@@=!1;break;case"Lah"
With:
window.tnGastSires&&window.tnGastSires.visitButton("Zaalt")||addDisabledButton(0,"Visit","Captain Zaalt","You cannot visit this prisoner at the moment."),@@open@@=!1;break;case"Lah"
