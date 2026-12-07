Name: Clothing Slot
Author: TN
# TN_ClothingSlot (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Gives Steele a Clothing slot next to the Armor slot, so clothes can be worn with armor:
# a dress, suit, uniform or jumpsuit goes under the armor, and a coat or jacket goes over it.
# Needs TN_ClothingSlot_v3.2.js (the slot logic, the panel box and the settings).
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
# Which items fit: the game's own clothing items (item type Clothing, 75 of them in 0.9.169:
# outfits, dresses, uniforms, suits, swimwear, coats). Armor stays in the Armor slot.
# The greatcoat, sleek parka, thermal jacket, bare lab coat, warlock coat and witch's robe
# count as worn over the armor; everything else under it. Flip any item in the settings.
#
# Equipping from the inventory:
#   - Clothes while you wear armor             -> the Clothing slot.
#   - A coat while you wear a dress (no armor) -> the Clothing slot, over the dress.
#   - Armor while you wear clothes             -> the clothes stay on, in the Clothing slot
#                                                 (setting: Keep clothes on under new armor).
#   - Anything else                            -> the game's own handling.
#   The omnisuit, goo armor, the TamaniCorp PregSuit and the hardlight taur/naga suits keep
#   the game's own rules and are never moved between slots.
# Unequipping: the Clothing box is on the left of the Current Equipment panel, under Tent.
#   Click it and Unequip. Taking the armor off leaves the clothes on: they move up into the
#   Armor slot. The mod menu also has an Unequip button.
#
# What the slot counts for: defense, shields, evasion, resistances and everything else the
# game totals over all equipment, plus attack, crit, bonus damage and sexiness, and the
# item's own equip effects. It covers your chest, crotch and butt like the Armor slot does
# (unless the item leaves them exposed), so you aren't counted as nude in it.
# Clothing removal: whenever a scene takes your armor (takeArmor, takeClothing, losing your
# gear), the Clothing slot comes off with it, and it comes back when the armor does.
# Gear descriptions ([pc.gear], clothes) list it in layer order, e.g.
# "Federal greatcoat, armor, panties" or "armor, little black dress, bra, panties".
#
# Saves: the Clothing slot is stored in your save. Take the item off before removing this
# mod, or it's lost when you load without the mod.
# Works with the Second Accessory Slot mod: the two boxes share one row.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# ===== The slot =====

# ClothingSlot part 1 of 21: the slot itself
Rep [main.js]:
(@@e@@=@@t@@.call(this)).meleeWeapon=null,@@e@@.rangedWeapon=null,@@e@@.armor=null,
W:
(@@e@@=@@t@@.call(this)).meleeWeapon=null,@@e@@.rangedWeapon=null,@@e@@.armor=null,@@e@@.tnClothing=null,

# ClothingSlot part 2 of 21: the list of equipped items (defense, evasion, shields, item flags...)
Rep [main.js]:
{key:"asList",get:function(){return[this.meleeWeapon,this.rangedWeapon,this.armor,
W:
{key:"asList",get:function(){return[this.meleeWeapon,this.rangedWeapon,this.armor,this.tnClothing,

# ClothingSlot part 3 of 21: inventory.tnClothing (the item, or the game's empty-slot item)
Rep [main.js]:
{key:"armor",get:function(){var @@e@@;return null!==(@@e@@=this.equippedItems.armor)&&void 0!==@@e@@?@@e@@:@@o@@.EmptySlotItem},set:function(@@e@@){!1===[GLOBAL.ARMOR,GLOBAL.CLOTHING]
W:
{key:"tnClothing",get:function(){var @@e@@;return null!==(@@e@@=this.equippedItems.tnClothing)&&void 0!==@@e@@?@@e@@:@@o@@.EmptySlotItem}},{key:"armor",get:function(){var @@e@@;return null!==(@@e@@=this.equippedItems.armor)&&void 0!==@@e@@?@@e@@:@@o@@.EmptySlotItem},set:function(@@e@@){!1===[GLOBAL.ARMOR,GLOBAL.CLOTHING]

# ClothingSlot part 4 of 21: unequipping the item in the Clothing slot takes it out of that slot
Rep [main.js]:
{key:"unequipItem",value:function(@@e@@){var @@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(@@e@@.quantity<1&&(@@e@@.quantity=1),
W:
{key:"unequipItem",value:function(@@e@@){var @@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(window.tnClothOff&&this.equippedItems&&@@e@@&&this.equippedItems.tnClothing===@@e@@)return window.tnClothOff(this,@@e@@,@@t@@);if(@@e@@.quantity<1&&(@@e@@.quantity=1),

# ClothingSlot part 5 of 21: equipping from the inventory picks the slot
Rep [main.js]:
{key:"swapItem",value:function(@@e@@){var @@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(@@e@@ instanceof @@w@@.@@u@@){var @@o@@=this.equippedTent;
W:
{key:"swapItem",value:function(@@e@@){var @@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(window.tnClothSwap){var tnClothR=window.tnClothSwap(this,@@e@@,@@t@@);if(void 0!==tnClothR)return tnClothR}if(@@e@@ instanceof @@w@@.@@u@@){var @@o@@=this.equippedTent;

# ===== Clothing removal =====

# ClothingSlot part 6 of 21: taking the armor (takeArmor, takeClothing, takeAllItems) takes the
# Clothing slot too, and giving the armor back (giveArmor, giveClothing, returnAllItems) returns it.
Rep [main.js]:
{key:"takeArmor",value:function(){this.Internal_TakeEquipment("armor")}},{key:"giveArmor",value:function(){this.Internal_GiveEquipment("armor")}}
W:
{key:"takeArmor",value:function(){this.Internal_TakeEquipment("armor"),this.Internal_TakeEquipment("tnClothing")}},{key:"giveArmor",value:function(){this.Internal_GiveEquipment("armor"),this.Internal_GiveEquipment("tnClothing")}},{key:"takeTnClothing",value:function(){this.Internal_TakeEquipment("tnClothing")}},{key:"giveTnClothing",value:function(){this.Internal_GiveEquipment("tnClothing")}}

# ===== Coverage (nudity checks) =====

# ClothingSlot part 7 of 21: chest
Rep [main.js]:
{key:"isChestExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];return
W:
{key:"isChestExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(window.tnClothCovers&&window.tnClothCovers(this,"chest",@@e@@))return!1;return

# ClothingSlot part 8 of 21: crotch
Rep [main.js]:
{key:"isCrotchExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];return
W:
{key:"isCrotchExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(window.tnClothCovers&&window.tnClothCovers(this,"crotch",@@e@@))return!1;return

# ClothingSlot part 9 of 21: butt
Rep [main.js]:
{key:"isAssExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];return
W:
{key:"isAssExposedByArmor",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(window.tnClothCovers&&window.tnClothCovers(this,"ass",@@e@@))return!1;return

# ClothingSlot part 10 of 21: "is the chest dressed at all" (fully nude check)
Rep [main.js]:
key:"isChestGarbed",value:function(){return!this.hasStatusEffect("Temporary Nudity Cheat")&&(!this.inventory.armor.emptySlot||
W:
key:"isChestGarbed",value:function(){return!this.hasStatusEffect("Temporary Nudity Cheat")&&(!this.inventory.armor.emptySlot||!(!window.tnClothWorn||!window.tnClothWorn(this))||

# ClothingSlot part 11 of 21: "is the crotch dressed at all" (fully nude check)
Rep [main.js]:
key:"isCrotchGarbed",value:function(){return!this.hasStatusEffect("Temporary Nudity Cheat")&&(!this.inventory.armor.emptySlot||
W:
key:"isCrotchGarbed",value:function(){return!this.hasStatusEffect("Temporary Nudity Cheat")&&(!this.inventory.armor.emptySlot||!(!window.tnClothWorn||!window.tnClothWorn(this))||

# ===== Stats the game adds up slot by slot =====

# ClothingSlot part 12 of 21: attack (ranged)
Rep [main.js]:
,this.hasStatusEffect("Hypnotized")&&(@@e@@*=.9),@@e@@)}},{key:"psiAttack"
W:
,@@e@@+=window.tnClothStat?window.tnClothStat(this,"attack"):0,this.hasStatusEffect("Hypnotized")&&(@@e@@*=.9),@@e@@)}},{key:"psiAttack"

# ClothingSlot part 13 of 21: attack (melee)
Rep [main.js]:
,this.hasStatusEffect("Hypnotized")&&(@@e@@*=.9),@@e@@)}},{key:"meleeDamage"
W:
,@@e@@+=window.tnClothStat?window.tnClothStat(this,"attack"):0,this.hasStatusEffect("Hypnotized")&&(@@e@@*=.9),@@e@@)}},{key:"meleeDamage"

# ClothingSlot part 14 of 21: crit chance (still capped at 50)
Rep [main.js]:
)>50&&(@@t@@=50),@@t@@}},{key:"evasion"
W:
)>50&&(@@t@@=50),@@t@@+=window.tnClothStat?window.tnClothStat(this,"critBonus"):0,@@t@@>50&&(@@t@@=50),@@t@@}},{key:"evasion"

# ClothingSlot part 15 of 21: bonus damage
Rep [main.js]:
@@e@@.add(this.inventory.armor.baseDamage),@@e@@.add(this.inventory.upperUndergarment.baseDamage),
W:
@@e@@.add(this.inventory.armor.baseDamage),window.tnClothDmg&&window.tnClothDmg(this,@@e@@),@@e@@.add(this.inventory.upperUndergarment.baseDamage),

# ClothingSlot part 16 of 21: sexiness of your outfit
Rep [main.js]:
{key:"outfitSexiness",value:function(){var @@e@@=this.inventory.armor.emptySlot?5:this.inventory.armor.sexiness;return @@e@@+=
W:
{key:"outfitSexiness",value:function(){var @@e@@=this.inventory.armor.emptySlot?5:this.inventory.armor.sexiness;return @@e@@+=window.tnClothStat?window.tnClothStat(this,"sexiness"):0,@@e@@+=

# ===== Descriptions =====

# ClothingSlot part 17 of 21: [pc.gear] lists the layers in order (coat, armor, clothes, underwear)
Rep [main.js]:
@@t@@.push(this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment),@@t@@=@@t@@.filter(
W:
(window.tnClothGear?window.tnClothGear(this,@@t@@):@@t@@.push(this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment)),@@t@@=@@t@@.filter(

# ClothingSlot part 18 of 21: the clothes description lists the layers in order
Rep [main.js]:
this.inventory.armor.emptySlot||@@o@@.push(this.inventory.armor),@@o@@.length<=0&&(
W:
(window.tnClothGear2?window.tnClothGear2(this,@@o@@):this.inventory.armor.emptySlot||@@o@@.push(this.inventory.armor)),@@o@@.length<=0&&(

# ===== Inventory screen =====

# ClothingSlot part 19 of 21: the Clothing box (left side, under Tent). Its row goes inside the
# panel's equipmentContent block, the one that holds the other slot rows, so it gets the game's
# slot size and look. (Modv3.1 put it after the "Current Equipment" title, outside that block,
# where nothing sized it: the empty slot's icon, a no sign, filled the whole panel.)
# It goes in first, before the Melee / Ranged row, and the .js's CSS (order:1) shows it last,
# under Tent. That keeps clear of the end of the block, where Second Accessory adds its row, so
# any Second Accessory file works with it (TN_SecondAccessory_v3.2.mod or the old v1.0).
Rep [main.js]:
{className:"imageContainer".concat(@@o@@>1.425?" gradient_mask_wide":"")},this.imageElement),@@l@@.createElement("div",{className:"equipmentRow"},@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.meleeWeapon,"meleeWeapon")}
W:
{className:"imageContainer".concat(@@o@@>1.425?" gradient_mask_wide":"")},this.imageElement),window.tnClothRow?window.tnClothRow(@@l@@,this):null,@@l@@.createElement("div",{className:"equipmentRow"},@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.meleeWeapon,"meleeWeapon")}

# ClothingSlot part 20 of 21: taking off the armor leaves the clothes on (they move into the Armor slot)
Rep [main.js]:
{key:"unequipItem",value:function(){if(!this.keyItemFilterEnabled){var @@e@@,@@t@@=pc.inventory.unequipItem(this.selectedItem),
W:
{key:"unequipItem",value:function(){if(!this.keyItemFilterEnabled){var @@e@@,@@t@@=(window.tnClothPanelOff?window.tnClothPanelOff(this.selectedItem):pc.inventory.unequipItem(this.selectedItem)),

# ClothingSlot part 21 of 21: resistances (the game adds up armor and underwear only)
Rep [main.js]:
{key:"hpDefensiveEquipment",get:function(){var @@e@@=[];return this.equippedItems.armor&&@@e@@.push(this.equippedItems.armor),
W:
{key:"hpDefensiveEquipment",get:function(){var @@e@@=[];return this.equippedItems.armor&&@@e@@.push(this.equippedItems.armor),this.equippedItems.tnClothing&&@@e@@.push(this.equippedItems.tnClothing),
