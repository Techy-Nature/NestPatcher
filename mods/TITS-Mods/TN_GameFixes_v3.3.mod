# TN_GameFixes (Modv3.3) - NestPatcher mod
# (Was TN_GameFixes_v3.0.mod: delete that file when you add this one.)
# Fixes bugs in the base game (TiTS 0.9.168) itself, not in any mod.
# Each block below fixes one bug. @@x@@ is a NestPatcher wildcard, so the same
# block matches the PC and Android builds even where their short names differ.
# Needs NestPatcher 1.4+, Android patcher 1.3+, GUI 0.5+ or Android app 0.3+.

# ---------------------------------------------------------------------------
# 1. Shop hotkeys crash.
# The "Select Shop Mode Buy" and "Select Shop Mode Sell" key bindings call
# window.shopSelectType(), which doesn't exist (the real one is setShopBuySell).
# Pressing either key threw "window.shopSelectType is not a function".
# ---------------------------------------------------------------------------
Rep [main.js]:
function(){return window.shopSelectType("buy")},function(){return window.shopSelectType("sell")}
W:
function(){return window.setShopBuySell("buy")},function(){return window.setShopBuySell("sell")}

# ---------------------------------------------------------------------------
# 2. Crackle Jelly ignores locked skin colour.
# Every other TF checks skinToneUnlocked() first, so Gel Body (goo) and plant
# skin keep their colour. Crackle Jelly's "palette" result recoloured them anyway,
# and its locked-skin message could never show.
# ---------------------------------------------------------------------------
Rep [main.js]:
!1===this.paleColors.includes(@@pc@@.skinTone)&&(@@pc@@.skinTone=@@col@@,output(" Each jolt turns your body a little more "+@@col@@.split(" ").pop()),@@chg@@=!0)
W:
!1===this.paleColors.includes(@@pc@@.skinTone)&&(@@pc@@.skinToneUnlocked(@@col@@)?(@@pc@@.skinTone=@@col@@,output(" Each jolt turns your body a little more "+@@col@@.split(" ").pop()),@@chg@@=!0):output(" "+@@pc@@.skinToneLockedMessage()))

Rep [main.js]:
(@@chg@@=!0)||@@pc@@.skinToneLockedMessage()}},{key:"eyeChange"
W:
@@chg@@=!0}},{key:"eyeChange"

# ---------------------------------------------------------------------------
# 3. Pregnancy handler warning could never fire.
# "null === !handler.handlesType" is always false, so a pregnancy handler with no
# type was never reported. Logging only; gameplay is unchanged.
# ---------------------------------------------------------------------------
Rep [main.js]:
null===!@@h@@.handlesType&&
W:
null==@@h@@.handlesType&&

# ---------------------------------------------------------------------------
# 4. (Removed in Modv3.3.) Ceria's salon "You already have undefined" is fixed
# in the game itself from TiTS 0.9.170, and the old block stopped the patch there.
# ---------------------------------------------------------------------------

# ---------------------------------------------------------------------------
# 5. Lund (Uveto) drains lust twice as fast as meant.
# After one of the submission scenes the game lowers lust in steps of 10 until it
# is 40 or less, stopping early if it can't go lower. The check called
# pc.lust(-10) twice per step, so each step took 20 off and lust could end as low
# as 21 instead of 31 to 40.
# ---------------------------------------------------------------------------
Rep [content_uveto.js]:
if(pc.lust(-10)===pc.lust(-10))break
W:
var tnLustBefore=pc.lust();if(pc.lust(-10)===tnLustBefore)break

# ---------------------------------------------------------------------------
# 6. Phaedra behemoth fight leaves a leftover global.
# The fight stores the two behemoths as window.beheA and window.beheB, but the
# clean-up deletes window.behaB (typo), so beheB was never cleared.
# The same typo is in three places, so this block is repeated three times.
# ---------------------------------------------------------------------------
Rep [content_phaedra.js]:
delete window.beheA,delete window.behaB
W:
delete window.beheA,delete window.beheB

Rep [content_phaedra.js]:
delete window.beheA,delete window.behaB
W:
delete window.beheA,delete window.beheB

Rep [content_phaedra.js]:
delete window.beheA,delete window.behaB
W:
delete window.beheA,delete window.beheB

# ---------------------------------------------------------------------------
# 7. Goo armor takes Steele's outfit off.
# Putting on your goo armor (Nova, or whatever you named her) sent the outfit you
# were wearing to your inventory, and asking her to Stay on the ship as crew then
# left Steele in underwear. She's a living goo that wraps around you, not a set of
# clothes, so now the outfit stays on:
#  - With Clothing Slot (TN_ClothingSlot) on and its slot empty, the outfit moves
#    into the Clothing slot and stays on under her; she takes the Armor slot. When
#    she stays on the ship, it moves back up into the Armor slot.
#  - Otherwise (no Clothing Slot, or that slot already holds something) the game
#    has one slot, so the outfit goes to your inventory as before, and its kind is
#    kept in flags.TN_NOVA_OUTFIT. When she stays on the ship, the first item of
#    that kind in your inventory goes back on (if you still have it).
# The omnisuit, gooey coverings, the TamaniCorp collar and the hardlight taur and
# naga suits keep the game's own rules. window.tnGfNovaOn is defined by whichever
# block runs first (each carries the same copy). (Modv3.3)
# ---------------------------------------------------------------------------

# 7a. Inventory > Equip: putting her on over an outfit.
# Hooked in just before the game's equip line, not inside it, so Second Accessory's
# patch of that line still finds it whichever runs first. (3.3.2)
Rep [main.js]:
){window.equipItemSideEffects(@@e@@,@@o@@),pc.inventory.removeItemByRef(@@a@@);
W:
){(window.tnGfNovaOn||(window.tnGfNovaOn=function(tnN){var tnP=pc.inventory,tnQ=tnP.equippedItems,tnA=tnQ.armor,tnK=tnA&&!tnA.emptySlot?tnA.getClassName():"",tnC=tnQ.tnClothing;if(!tnN||"GooArmor"!==tnN.getClassName())return!1;if(!tnK||"GooArmor"===tnK)return flags.TN_NOVA_OUTFIT=void 0,!1;if("tnClothing"in tnQ&&!(tnC&&!tnC.emptySlot)&&(!window.tnClothingSlot||!1!==window.tnClothingSlot.settings().on)&&["Omnisuit","OmnisuitCollar","StrangeCollar","GooeyCoverings","HardlightTaurSuit","HardlightNagaSuit"].indexOf(tnK)<0)return tnQ.tnClothing=tnA,tnQ.armor=null,flags.TN_NOVA_OUTFIT=void 0,!0;return flags.TN_NOVA_OUTFIT=tnK,!1}))(@@e@@),window.equipItemSideEffects(@@e@@,@@o@@),pc.inventory.removeItemByRef(@@a@@);

# 7b. She rejoins you after roaming the ship while you wear an outfit.
Rep [main.js]:
pc.inventory.hasArmor?(@@t@@+=ParseText(" have swapped your [pc.armor] and"),getEventQueue().addEvent(@@f@@._.ItemObtainedArmorSwap,@@e@@)):pc.inventory.equipItem(@@e@@)
W:
(window.tnGfNovaOn||(window.tnGfNovaOn=function(tnN){var tnP=pc.inventory,tnQ=tnP.equippedItems,tnA=tnQ.armor,tnK=tnA&&!tnA.emptySlot?tnA.getClassName():"",tnC=tnQ.tnClothing;if(!tnN||"GooArmor"!==tnN.getClassName())return!1;if(!tnK||"GooArmor"===tnK)return flags.TN_NOVA_OUTFIT=void 0,!1;if("tnClothing"in tnQ&&!(tnC&&!tnC.emptySlot)&&(!window.tnClothingSlot||!1!==window.tnClothingSlot.settings().on)&&["Omnisuit","OmnisuitCollar","StrangeCollar","GooeyCoverings","HardlightTaurSuit","HardlightNagaSuit"].indexOf(tnK)<0)return tnQ.tnClothing=tnA,tnQ.armor=null,flags.TN_NOVA_OUTFIT=void 0,!0;return flags.TN_NOVA_OUTFIT=tnK,!1}))(@@e@@)?pc.inventory.equipItem(@@e@@):pc.inventory.hasArmor?(@@t@@+=ParseText(" have swapped your [pc.armor] and"),getEventQueue().addEvent(@@f@@._.ItemObtainedArmorSwap,@@e@@)):pc.inventory.equipItem(@@e@@)

# 7c. Take (her crew menu) with nothing in the Armor slot: she goes straight on.
Rep [content_tarkus.js]:
pc.inventory.hasArmor?itemCollect(mainGameMenu,[@@m@@]):pc.inventory.equipItem(@@m@@),flags.GOO_ARMOR_ON_SHIP=void 0
W:
pc.inventory.hasArmor?itemCollect(mainGameMenu,[@@m@@]):((window.tnGfNovaOn||(window.tnGfNovaOn=function(tnN){var tnP=pc.inventory,tnQ=tnP.equippedItems,tnA=tnQ.armor,tnK=tnA&&!tnA.emptySlot?tnA.getClassName():"",tnC=tnQ.tnClothing;if(!tnN||"GooArmor"!==tnN.getClassName())return!1;if(!tnK||"GooArmor"===tnK)return flags.TN_NOVA_OUTFIT=void 0,!1;if("tnClothing"in tnQ&&!(tnC&&!tnC.emptySlot)&&(!window.tnClothingSlot||!1!==window.tnClothingSlot.settings().on)&&["Omnisuit","OmnisuitCollar","StrangeCollar","GooeyCoverings","HardlightTaurSuit","HardlightNagaSuit"].indexOf(tnK)<0)return tnQ.tnClothing=tnA,tnQ.armor=null,flags.TN_NOVA_OUTFIT=void 0,!0;return flags.TN_NOVA_OUTFIT=tnK,!1}))(@@m@@),pc.inventory.equipItem(@@m@@)),flags.GOO_ARMOR_ON_SHIP=void 0

# 7d. Stay: after the game takes her off, the outfit is back in the Armor slot.
Rep [content_tarkus.js]:
gooarmor.inventory.armor=pc.inventory.unequipItem(pc.inventory.armor),gooarmor.inventory.armor.quantity=1;else{
W:
gooarmor.inventory.armor=pc.inventory.unequipItem(pc.inventory.armor),gooarmor.inventory.armor.quantity=1,function(){var tnP=pc.inventory,tnQ=tnP.equippedItems,tnK=flags.TN_NOVA_OUTFIT,tnC=tnQ.tnClothing;if(flags.TN_NOVA_OUTFIT=void 0,!tnP.hasArmor){if(tnK)for(var tnS=tnP.storage,tnI=0;tnI<tnS.length;tnI++)if(tnS[tnI]&&tnS[tnI].getClassName()===tnK){var tnX=tnS[tnI];return tnP.removeItemByRef(tnX),void tnP.equipItem(tnX,!0)}tnC&&!tnC.emptySlot&&(tnQ.armor=tnC,tnQ.tnClothing=null)}}();else{
