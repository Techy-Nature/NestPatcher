Name: Second Accessory Slot
Author: Kitty
# TN_SecondAccessory_v3.2 - NestPatcher mod (TiTS 0.9.169), Modv3.2. Desktop and Android.
# (Was TN_SecondAccessory_v1.0.mod: delete that file when you add this one.)
# Gives Steele a second accessory slot ("Accessory 2").
#
# Equipping: equip accessories from the inventory as usual.
#   - Accessory slot empty            -> goes in the normal Accessory slot.
#   - Accessory full, Accessory 2 empty -> goes in Accessory 2.
#   - Both full -> replaces Accessory 2 (or Accessory 1: change it in the mod menu,
#     Android Mods / TN Mod Settings > "Second Accessory Slot").
# Unequipping: the inventory's Current Equipment panel gets an "Accessory 2" box under
# Tent / Accessory. Click it and Unequip, like any other slot. The mod menu also has an
# "Unequip Accessory 2" button.
#
# What counts from Accessory 2: defense, shields, evasion, fortification, resistances,
# attack, psionic attack, crit, bonus damage, sexiness, everything the item does when
# equipped (perks/effects it grants), and every item-flag ability (drones and turrets,
# auto-mapping, auto-milking/condom, regeneration, heat, cover, easy escape, ...).
# What doesn't: a handful of accessories the game recognises by name in the main slot only
# (Signet of Bravery stats, Goo Core, Beatrice's Scarf, the light jetpack,
# Tam-wolf, mount leashes, the bimbo hat's ditz speech, slave collar, flash goggles,
# Savicite boots). Wear those in the normal Accessory slot.
#
# Saves: Accessory 2 is stored in your save. Unequip it before removing this mod, or the
# item in it is lost when you load without the mod.
# Needs NestPatcher 1.4+ / Android patcher 1.3+ (@@x@@ wildcards).

# ---------------------------------------------------------------------------
# Equipment slots: add accessory2, count it everywhere equipment is totalled.
# ---------------------------------------------------------------------------
Rep [main.js]:
e.lowerUndergarment=null,e.accessory=null,e.shield=null,e}
W:
e.lowerUndergarment=null,e.accessory=null,e.accessory2=null,e.shield=null,e}

Rep [main.js]:
this.lowerUndergarment,this.accessory,this.shield].filter(Boolean)
W:
this.lowerUndergarment,this.accessory,this.accessory2,this.shield].filter(Boolean)

Rep [main.js]:
{key:"hasAccessory",get:function(){return this.equippedItems.accessory}}
W:
{key:"hasAccessory",get:function(){return this.equippedItems.accessory}},{key:"accessory2",get:function(){var e;return null!==(e=this.equippedItems.accessory2)&&void 0!==e?e:o.EmptySlotItem}}

# Unequipping the item in Accessory 2 takes it out of Accessory 2, not Accessory 1.
Rep [main.js]:
return this.equippedTent.onRemove(this.owner,t),this.equippedTent=null,e;var o=@@N@@[e.type];return this.equippedItems[o]&&(this.equippedItems[o].onRemove(this.owner,t),this.equippedItems[o]=null)
W:
return this.equippedTent.onRemove(this.owner,t),this.equippedTent=null,e;var o=@@N@@[e.type];"accessory"===o&&this.equippedItems.accessory2===e&&(o="accessory2");return this.equippedItems[o]&&(this.equippedItems[o].onRemove(this.owner,t),this.equippedItems[o]=null)

# Stats that list each slot by name.
Rep [main.js]:
this.inventory.accessory.sexiness,this.inventory.shield.sexiness].reduce(
W:
this.inventory.accessory.sexiness,this.inventory.accessory2?this.inventory.accessory2.sexiness:0,this.inventory.shield.sexiness].reduce(

Rep [main.js]:
0:(e+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.shield].reduce((function(e,t){return e+(t?t.attack:0)}),0)
W:
0:(e+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.accessory2,this.inventory.shield].reduce((function(e,t){return e+(t?t.attack:0)}),0)

Rep [main.js]:
0:(t+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.shield].reduce((function(e,t){return e+(t?t.attack:0)}),0)
W:
0:(t+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.accessory2,this.inventory.shield].reduce((function(e,t){return e+(t?t.attack:0)}),0)

Rep [main.js]:
(t+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.shield].reduce((function(e,t){return e+(t?t.critBonus:0)}),0))
W:
(t+=[this.inventory.armor,this.inventory.upperUndergarment,this.inventory.lowerUndergarment,this.inventory.accessory,this.inventory.accessory2,this.inventory.shield].reduce((function(e,t){return e+(t?t.critBonus:0)}),0))

Rep [main.js]:
e.add(this.inventory.accessory.baseDamage),e.add(this.inventory.shield.baseDamage)
W:
e.add(this.inventory.accessory.baseDamage),this.inventory.accessory2&&!this.inventory.accessory2.emptySlot&&e.add(this.inventory.accessory2.baseDamage),e.add(this.inventory.shield.baseDamage)

# Allure body spray works from Accessory 2 too (+20 libido and its pheromones; the game checks
# for it by name in the Accessory slot only).
Rep [main.js]:
"Allure"===this.inventory.accessory.getClassName()&&(o+=20)
W:
("Allure"===this.inventory.accessory.getClassName()||this.inventory.accessory2&&"Allure"===this.inventory.accessory2.getClassName())&&(o+=20)

Rep [main.js]:
"Allure"===this.inventory.accessory.getClassName()&&(e["Allure Accessory"]={value:1})
W:
("Allure"===this.inventory.accessory.getClassName()||this.inventory.accessory2&&"Allure"===this.inventory.accessory2.getClassName())&&(e["Allure Accessory"]={value:1})

# ---------------------------------------------------------------------------
# Inventory screen: route a new accessory to the right slot.
# ---------------------------------------------------------------------------
Rep [main.js]:
var e,t,o,a=this.selectedItem,n=null,i=window.equipItemLimits(a),
W:
var e,t,o,a=this.selectedItem,n=null,i=(window.tnAcc2Limits||window.equipItemLimits)(a),

Rep [main.js]:
window.equipItemSideEffects(e,o),pc.inventory.removeItemByRef(a);var r=pc.inventory.swapItem(e);r&&pc.inventory.insertItem(r),
W:
window.equipItemSideEffects(e,o),pc.inventory.removeItemByRef(a);var r=window.tnAcc2Swap?window.tnAcc2Swap(e):pc.inventory.swapItem(e);r&&pc.inventory.insertItem(r),

# Current Equipment panel: an "Accessory 2" box in its own row, under Accessory (inside the
# panel, so it gets the game's slot styling). The needle ends where the Tent / Accessory row
# closes, so it still matches when Clothing Slot has already added its row after it.
Rep [main.js]:
return @@c@@.onEquipmentSelected(@@c@@.accessory,"accessory")},className:this.slotClasses(this.accessory,"accessory"),title:"Accessory"},@@R@@.createElement("div",{className:"box"},@@R@@.createElement("div",{className:"content"},@@R@@.createElement("span",{className:"svgContainer",dangerouslySetInnerHTML:{__html:window.svgIcon(this.accessory.iconDisplay)}}))),@@R@@.createElement("span",{className:"focusBorder",tabIndex:"-1"})))
W:
return @@c@@.onEquipmentSelected(@@c@@.accessory,"accessory")},className:this.slotClasses(this.accessory,"accessory"),title:"Accessory"},@@R@@.createElement("div",{className:"box"},@@R@@.createElement("div",{className:"content"},@@R@@.createElement("span",{className:"svgContainer",dangerouslySetInnerHTML:{__html:window.svgIcon(this.accessory.iconDisplay)}}))),@@R@@.createElement("span",{className:"focusBorder",tabIndex:"-1"}))),window.tnAcc2Row?window.tnAcc2Row(@@R@@,@@c@@):null

Add Javascript:
(function () {
  "use strict";
  if (window.tnAcc2Swap) return;

  var MOD_ID = "TN_SecondAccessory";

  function F() { try { return typeof flags !== "undefined" && flags ? flags : null; } catch (e) { return null; } }
  function slots() { return pc.inventory.equippedItems; }
  function replaceSlot() { var f = F(); return f && f.TN_ACC2_REPLACE === 1 ? 1 : 2; }

  // Which slot a new accessory goes to: 0 = not an accessory (game's own handling).
  function targetSlot(item) {
    if (!item || item.type !== GLOBAL.ACCESSORY || !pc || !pc.inventory || !slots()) return 0;
    var it = slots();
    if (!it.accessory) return 1;
    if (!it.accessory2) return 2;
    return replaceSlot();
  }

  var pending = null;

  // The game checks special equip/unequip rules against the Accessory slot (cursed items,
  // the bimbo hat, collars...). When the item is going into Accessory 2, run those checks
  // against Accessory 2 instead, so Accessory 1 isn't treated as being replaced.
  window.tnAcc2Limits = function (item) {
    var slot = targetSlot(item);
    pending = slot ? { slot: slot } : null;
    if (slot !== 2) return window.equipItemLimits(item);
    var it = slots(), keep = it.accessory;
    it.accessory = it.accessory2 || null;
    try { return window.equipItemLimits(item); }
    finally { it.accessory = keep; }
  };

  window.tnAcc2Swap = function (item) {
    var slot = pending ? pending.slot : targetSlot(item);
    pending = null;
    if (slot !== 2) return pc.inventory.swapItem(item);
    var inv = pc.inventory, it = inv.equippedItems, old = it.accessory2 || null, antigrav = false;
    if (old) {
      old.onRemove(pc, false);
      it.accessory2 = null;
      antigrav = old.hasFlag(GLOBAL.ITEM_FLAG_ANTIGRAV);
    }
    if (item.quantity < 1) item.quantity = 1;
    if (inv.storage.indexOf(item) !== -1) inv.removeItemByRef(item);
    it.accessory2 = item;
    item.onEquip(pc, false);
    if (antigrav || item.hasFlag(GLOBAL.ITEM_FLAG_ANTIGRAV)) { try { pc.createImmobileCheck(); } catch (e) {} }
    return old;
  };

  // The "Accessory 2" box in the Current Equipment panel (player only).
  window.tnAcc2Row = function (React, panel) {
    try {
      if (!panel || panel.character !== pc || !pc.inventory || !pc.inventory.accessory2) return null;
      var item = pc.inventory.accessory2;
      return React.createElement("div", { className: "equipmentRow", style: { justifyContent: "flex-end" } },
        React.createElement("div", {
            onClick: function () { return panel.onEquipmentSelected(pc.inventory.accessory2, "accessory"); },
            className: panel.slotClasses(item, "accessory"),
            title: "Accessory 2"
          },
          React.createElement("div", { className: "box" },
            React.createElement("div", { className: "content" },
              React.createElement("span", { className: "svgContainer", dangerouslySetInnerHTML: { __html: window.svgIcon(item.iconDisplay) } }))),
          React.createElement("span", { className: "focusBorder", tabIndex: "-1" })));
    } catch (err) {
      console.warn("[TN] Second Accessory: panel", err);
      return null;
    }
  };

  // Fallback unequip from the mod menu.
  function unequipSlot2() {
    var it = slots(), item = it && it.accessory2;
    if (!item) return "Accessory 2 is already empty.";
    if (item.hasFlag(GLOBAL.ITEM_FLAG_NO_REMOVE)) return "That item can’t be removed.";
    if (!pc.inventory.hasSpaceForItem(item)) return "No room in your inventory for it.";
    pc.inventory.unequipItem(item);
    pc.inventory.insertItem(item);
    return "Moved " + item.longName + " to your inventory.";
  }

  var lastMsg = "";
  function register() {
    if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
    if (window.registerModMenu.__tnAcc2) return;
    window.registerModMenu({
      id: MOD_ID,
      name: "Second Accessory Slot",
      author: "Kitty",
      description: "A second accessory slot for Steele.",
      getHtml: function () {
        if (!F() || typeof pc === "undefined" || !pc.inventory) return "Load a save first.";
        var it = slots();
        var a1 = it.accessory ? it.accessory.longName : "(empty)";
        var a2 = it.accessory2 ? it.accessory2.longName : "(empty)";
        var html = "Accessory: <b>" + a1 + "</b>\nAccessory 2: <b>" + a2 + "</b>";
        html += "\n\nWhen both slots are full, a newly equipped accessory replaces <b>Accessory " + replaceSlot() + "</b>.";
        html += "\nUnequip Accessory 2 from the inventory’s Current Equipment panel, or with the button here.";
        if (lastMsg) html += "\n\n<i>" + lastMsg + "</i>";
        html += '<button type="button" data-mod-act="replace">' + (replaceSlot() === 2 ? "Replace Accessory 1 instead" : "Replace Accessory 2 instead") + "</button>";
        html += '<button type="button" data-mod-act="unequip">Unequip Accessory 2</button>';
        return html;
      },
      onAct: function (act) {
        var f = F(); if (!f) return false;
        if (act === "replace") { f.TN_ACC2_REPLACE = replaceSlot() === 2 ? 1 : undefined; lastMsg = ""; return true; }
        if (act === "unequip") { lastMsg = unequipSlot2(); return true; }
        return false;
      }
    });
    window.registerModMenu.__tnAcc2 = true;
  }
  setInterval(function () { try { register(); } catch (e) {} }, 1000);
  try { register(); } catch (e) {}
})();
