# TN Insanity (Modv3.4, checked against 0.9.169 and 0.9.170)
# Game hooks for TN_Insanity_v3.4.js (window.tnInsanity). Every hook checks that the .js is loaded,
# so without it the game runs unchanged.
#  1. Mitch's menu on Canadia Station: a Coping button before Touch Fluffy -> tnInsanityMitch(slot, menuFn)
#  2. The end of Azra's Myrellion expedition, the captive path            -> tnInsanityEvent("azraCaptive")
#  3. Walking from room to room: extra minutes (depression, the headache)  -> tnInsanityStep(minutes)
#  4. The left stat panel: INSANITY beside TAINT, paired like PHY | INT     -> tnInsanityRow(React, StatBar, taintRow, condensed)
#  5. Tarkus: the gabilani vacationers' LG-BT hood ornament loss (every time) -> tnInsanityEvent("hoodOrnament")

Rep [content_vesperia.js]:
addButton(e++,"Touch Fluffy",
W:
"function"==typeof window.tnInsanityMitch&&window.tnInsanityMitch(e,t)&&e++,addButton(e++,"Touch Fluffy",

Rep [content_follower.js]:
pc.libido(5),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),clearMenu(),addButton(0,"Next",
W:
pc.libido(5),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),window.imbibeVenomEffects(!0),"function"==typeof window.tnInsanityEvent&&window.tnInsanityEvent("azraCaptive"),clearMenu(),addButton(0,"Next",

Rep [main.js]:
@@w@@<1&&(@@w@@=1),@@f@@.s.track("movement/time travelled",@@w@@),processTime(@@w@@)
W:
@@w@@<1&&(@@w@@=1),"function"==typeof window.tnInsanityStep&&(@@w@@+=Number(window.tnInsanityStep(@@w@@))||0),@@f@@.s.track("movement/time travelled",@@w@@),processTime(@@w@@)

Rep [main.js]:
@@l@@.createElement(@@l@@.Fragment,null,this.colL(@@e@@,@@t@@),this.colR(@@e@@,@@t@@)),@@T@@.dI.entryViewed("Taint")?@@l@@.createElement(@@I@@,{statName:"TAINT",statTitle:"Taint",smallBar:!0,highBad:!0,barMinValue:@@e@@.taintMin(),barMaxValue:@@e@@.taintMax(),barValue:@@e@@.taint(),rawValue:@@e@@.taintRaw,modValue:@@e@@.taintMod,canToggleAltText:!0}):@@l@@.createElement(@@I@@,{statName:" ",smallBar:!0,forceValue:" "})
W:
@@l@@.createElement(@@l@@.Fragment,null,this.colL(@@e@@,@@t@@),this.colR(@@e@@,@@t@@)),(function(x){return"function"==typeof window.tnInsanityRow?window.tnInsanityRow(@@l@@,@@I@@,x,@@t@@):x})(@@T@@.dI.entryViewed("Taint")?@@l@@.createElement(@@I@@,{statName:"TAINT",statTitle:"Taint",smallBar:!0,highBad:!0,barMinValue:@@e@@.taintMin(),barMaxValue:@@e@@.taintMax(),barValue:@@e@@.taint(),rawValue:@@e@@.taintRaw,modValue:@@e@@.taintMod,canToggleAltText:!0}):@@l@@.createElement(@@I@@,{statName:" ",smallBar:!0,forceValue:" "}))

Rep [content_tarkus.js]:
IncrementFlag("HOOD_ORNAMENTED")
W:
IncrementFlag("HOOD_ORNAMENTED"),"function"==typeof window.tnInsanityEvent&&window.tnInsanityEvent("hoodOrnament")
