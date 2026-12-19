Name: Crew Party
Author: TN
# TN_CrewParty_v3.3 - NestPatcher mod (TiTS 0.9.169 / 0.9.170), Modv3.3. Desktop and Android.
# Goes with TN_CrewParty_v3.3.js (the .js does all the work; this file only opens three doors).
#   1. Two half-size "Party" boxes in the inventory's Current Equipment panel, beside Accessory.
#   2. Steele's level cap goes from 13 to 15, so the new level 14 and 15 perks can be picked.
#   3. The game's perk table is shared as window.TnPerkData, so the .js can add the new perks.
# Needs NestPatcher 1.4+ / Android patcher 1.3+ (@@x@@ wildcards) and TN_CombatHooks.mod.
# Removing it: empty both Party boxes first (TN Mod Settings > Crew Party > Send everyone home),
# so any gear you handed to your crew comes back to Steele. A level 14 or 15 Steele stays that
# level, the game just won't let them level further, and the new perks stop doing anything.

# ---------------------------------------------------------------------------
# 1. Half-size party boxes in the Current Equipment panel, on the inside of the Accessory box
#    (Nest's ask). With Second Accessory on, the .js puts the second box beside Accessory 2.
#    The needle ends where Second Accessory's needle starts, so either can be patched first.
# ---------------------------------------------------------------------------
Rep [main.js]:
@@l@@.createElement("span",{className:"focusBorder",tabIndex:"-1"})),@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.accessory,"accessory")}
W:
@@l@@.createElement("span",{className:"focusBorder",tabIndex:"-1"})),window.tnPartyBoxes?window.tnPartyBoxes(@@l@@,this):null,@@l@@.createElement("div",{onClick:function(){return @@t@@.onEquipmentSelected(@@t@@.accessory,"accessory")}

# ---------------------------------------------------------------------------
# 2. Level cap 13 -> 15 (the .js can put it back to 13 from its settings page).
# ---------------------------------------------------------------------------
Rep [main.js]:
{key:"levelMax",value:function(){return 13}}
W:
{key:"levelMax",value:function(){return window.tnCrewPartyLevelMax?window.tnCrewPartyLevelMax():13}}

# ---------------------------------------------------------------------------
# 3. Share the perk table.
# ---------------------------------------------------------------------------
Rep [main.js]:
this.insertPerkData(@@P@@)}const @@fm@@=new @@cm@@;
W:
this.insertPerkData(@@P@@)}const @@fm@@=new @@cm@@;window.TnPerkData=@@fm@@;
