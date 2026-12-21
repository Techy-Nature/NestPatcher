# TN Events (Modv3.3, checked against 0.9.169)
# Shared game hooks for TN_Events_v3.3.js (window.tnEvents). Library mods (TN_BodyTF, TN_Items,
# TN_Mind) and content mods listen to these events instead of patching the same spots of the game
# themselves (two mods patching one needle make the second one miss). Every hook checks that the
# .js is loaded ("function"==typeof window.tnEvents...), so without it the game runs unchanged.
#  1. Appearance: text after the face paragraph          -> tnEventsAppearance(creature, isPc)
#  2. Jade's Buy list (Tavros)                           -> tnEventsShopList("jade", list)
#  3. Jade's menu: one reserved slot next to Buy         -> tnEventsVendorMenu("jade", slot, back)
#  4. Combat start (round 1, after the intro)            -> tnEventsEmit("combatStart", combatOutput)
#  5. Combat victory                                     -> tnEventsEmit("combatWin")
#  6-7. Combat defeat (both loss paths)                  -> tnEventsEmit("combatLoss")
#  8. Sleep: start of sleepHeal() (every sleep path)     -> tnEventsSleep()  (deduped per night)
#  9. Start of mainGameMenu(): queued wake-up scenes     -> tnEventsWake()   (true = took the screen)
# 10. Flying the ship, on arrival                        -> tnEventsEmit("fly")
# 11. ui.addButton: listeners may disable or replace a button -> tnEventsButton(slot, caption, fn)

Rep [main.js]:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+".",@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),
W:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+"."+("function"==typeof window.tnEventsAppearance?window.tnEventsAppearance(@@c@@,@@o@@):""),@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),

Rep [content_tavros.js]:
pc.level>=4&&t.push(@@ff@@.B);zhengCoordinatesUnlocked()
W:
pc.level>=4&&t.push(@@ff@@.B);"function"==typeof window.tnEventsShopList&&window.tnEventsShopList("jade",t);zhengCoordinatesUnlocked()

Rep [content_tavros.js]:
"Buy","Buy some animal-themed transformation items."),addButton(t++,"Talk"
W:
"Buy","Buy some animal-themed transformation items."),"function"==typeof window.tnEventsVendorMenu&&window.tnEventsVendorMenu("jade",t++,e),addButton(t++,"Talk"

Rep [main.js]:
this.combatIntro&&combatOutput(this.combatIntro)),
W:
this.combatIntro&&combatOutput(this.combatIntro),"function"==typeof window.tnEventsEmit&&window.tnEventsEmit("combatStart",combatOutput)),

Rep [main.js]:
@@a@@.showMainUI(),clearOutput(),@@a@@.victoryFunction()}))
W:
@@a@@.showMainUI(),clearOutput(),@@a@@.victoryFunction(),"function"==typeof window.tnEventsEmit&&window.tnEventsEmit("combatWin")}))

Rep [main.js]:
window.enemy=@@o@@,@@n@@.showMainUI(),clearOutput(),@@a@@()}))
W:
window.enemy=@@o@@,@@n@@.showMainUI(),clearOutput(),@@a@@(),"function"==typeof window.tnEventsEmit&&window.tnEventsEmit("combatLoss")}))

Rep [main.js]:
window.enemy=@@e@@,@@n@@.showMainUI(),clearOutput(),@@t@@()}}(@@t@@,this.lossFunction))
W:
window.enemy=@@e@@,@@n@@.showMainUI(),clearOutput(),@@t@@(),"function"==typeof window.tnEventsEmit&&window.tnEventsEmit("combatLoss")}}(@@t@@,this.lossFunction))

Rep [main.js]:
(){var e=1,t=1;if(pc.inventory.accessory.is(
W:
(){"function"==typeof window.tnEventsSleep&&window.tnEventsSleep();var e=1,t=1;if(pc.inventory.accessory.is(

Rep [main.js]:
(){var e,t,o=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;if((0,@@ml@@.TS)(),
W:
(){if("function"==typeof window.tnEventsWake&&window.tnEventsWake())return;var e,t,o=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;if((0,@@ml@@.TS)(),

Rep [main.js]:
@@h@@.s.track("movement/time flown",@@a@@),processTime(@@a@@),
W:
@@h@@.s.track("movement/time flown",@@a@@),processTime(@@a@@),"function"==typeof window.tnEventsEmit&&window.tnEventsEmit("fly"),

Rep [main.js]:
{key:"addButton",value:function(e,t,o,a,n,i,s){
W:
{key:"addButton",value:function(e,t,o,a,n,i,s){if("function"==typeof window.tnEventsButton){var tnEB=window.tnEventsButton(e,t,o);if(tnEB){if("function"!=typeof tnEB.fn)return this.addDisabledButton(e,t,tnEB.title,tnEB.text);t=tnEB.caption||t,o=tnEB.fn}}
