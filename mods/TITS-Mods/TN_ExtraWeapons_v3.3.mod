Name: Extra Weapon Slots
Author: TN
# TN_ExtraWeapons_v3.3 - NestPatcher mod (TiTS 0.9.169 / 0.9.170), Modv3.3. Desktop and Android.
# Goes with TN_ExtraWeapons_v3.3.js (the .js does all the work; this file only opens one door).
# Once Steele has four arms (the Four Arms perk from the four-arms pill), two three-quarter-size
# Melee boxes show beside the Melee slot and two Ranged boxes beside the Ranged slot in the
# inventory's Current Equipment panel. Needs NestPatcher 1.4+ / Android patcher 1.3+ (@@x@@
# wildcards) and TN_CombatHooks.mod for the extra strikes.
# Removing it: TN Mod Settings > Extra Weapon Slots > Put weapons back first, so the weapons in
# the extra boxes come back to your inventory. (They stay in the save's flags either way, and
# come back if the mod is put back.)

# ---------------------------------------------------------------------------
# Extra boxes between the Melee box and the Ranged box (first row of the equipment card).
# No other mod patches this spot.
# ---------------------------------------------------------------------------
Rep [main.js]:
@@l@@.createElement("span",{className:"focusBorder",tabIndex:"-1"})),@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.rangedWeapon,"rangedWeapon")}
W:
@@l@@.createElement("span",{className:"focusBorder",tabIndex:"-1"})),window.tnExtraWeaponBoxes?window.tnExtraWeaponBoxes(@@l@@,this,"melee"):null,window.tnExtraWeaponBoxes?window.tnExtraWeaponBoxes(@@l@@,this,"ranged"):null,@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.rangedWeapon,"rangedWeapon")}
