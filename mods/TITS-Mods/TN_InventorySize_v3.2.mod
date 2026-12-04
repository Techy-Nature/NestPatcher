# TN_InventorySize (Modv3.2) - NestPatcher mod (TiTS 0.9.166 to 0.9.169). Desktop and Android.
# Crew Size, but for Steele's pack: multiplies the player's inventory slots by 2, 5 or 10,
# or gives 999 slots with "No inventory limit". Needs TN_InventorySize_v3.2.js (the
# settings and the math). Without the .js file this block returns the game's own number,
# so nothing changes.
# @@x@@ is a NestPatcher wildcard, so the block matches the PC and Android builds.
#
#   1. The inventory's maxSlots getter (base 10, +Hidden Loot, +Backpack Upgrade, +slot
#      gear) hands its total to window.tnInvSlots, which scales it for the player only.
#      Everything that reads maxSlots or maxSlotsForType follows: loot pickup, shops,
#      trades, the Inventory Full warning and Slots Used.
# Written by Claude at TechyNest's behest. Checked against the 0.9.166 desktop files.

# InventorySize part 1 of 1: the player's slot count
Rep [main.js]:
this.owner.hasPerk("Hidden Loot")&&(@@e@@+=2),@@e@@+=this.owner.statusEffectv1("Backpack Upgrade")}}
W:
this.owner.hasPerk("Hidden Loot")&&(@@e@@+=2),@@e@@+=this.owner.statusEffectv1("Backpack Upgrade"),window.tnInvSlots?window.tnInvSlots(this,@@e@@):@@e@@}}
