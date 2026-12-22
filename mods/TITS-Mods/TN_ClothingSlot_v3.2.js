/* TN Clothing Slot for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Gives Steele a Clothing slot next to the Armor slot, so clothes can be worn with armor:
   a dress, suit or jumpsuit goes under the armor, and a coat or jacket goes over it.

   TN_ClothingSlot_v3.2.mod adds the slot (equippedItems.tnClothing) and points the game's
   stat totals, nudity checks, gear descriptions and clothing removal at it. This file
   holds the logic those blocks call:

   - tnClothSwap:      routes an item you equip from the inventory into the right slot.
   - tnClothOff:       takes an item out of the Clothing slot (not the Armor slot).
   - tnClothPanelOff:  the inventory's Unequip: when the armor comes off, the clothes
                       stay on and move into the Armor slot.
   - tnClothCovers:    true when the Clothing slot covers your chest, crotch or butt.
   - tnClothWorn:      true when something is in the Clothing slot.
   - tnClothStat / tnClothDmg: the slot's attack, crit, sexiness and bonus damage.
   - tnClothGear / tnClothGear2: gear and clothes descriptions, in layer order.
   - tnClothRow:       the Clothing box in the Current Equipment panel.

   Which items fit: the game's own clothing items (item type Clothing: outfits, dresses,
   uniforms, suits, coats). Armor stays in the Armor slot. Coats and jackets count as worn
   over the armor and everything else under it; you can flip any item in the settings.

   Settings: Options > Android Mods / TN Mod Settings > "Clothing Slot". Saved on this device.
   Console: tnClothingSlot.settings(), tnClothingSlot.list(). */
(function () {
    "use strict";
    if (window.tnClothingSlot) return;

    var MOD_ID = "TN_ClothingSlot";
    var STORE = "tn.clothingSlot.v1";
    var KEY = "tnClothing";

    // Worn over armor unless the player flips them in the settings.
    var OVER_DEFAULT = ["FederalGreatcoat", "SleekParka", "ThermalJacket", "KhansLabCoat", "WarlocksCoat", "WitchsRobe"];
    // Items with their own equip rules in the game: never moved between slots by this mod.
    var SPECIAL = ["Omnisuit", "OmnisuitCollar", "StrangeCollar", "GooArmor", "GooeyCoverings",
        "HardlightTaurSuit", "HardlightNagaSuit"];

    function load() {
        var d = { keepUnder: true, layers: {} };
        try {
            var s = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (s.keepUnder === false) d.keepUnder = false;
            if (s.layers && typeof s.layers === "object") d.layers = s.layers;
        } catch (err) {}
        return d;
    }
    var cfg = load();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(cfg)); } catch (err) {} }

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function G() { return window.GLOBAL || {}; }
    function cls(item) { try { return item.getClassName(); } catch (err) { return ""; } }
    function real(item) { return !!item && !item.emptySlot; }
    function player() { try { return typeof pc !== "undefined" && pc ? pc : null; } catch (err) { return null; } }
    function slots(inv) { return inv && inv.equippedItems ? inv.equippedItems : null; }
    function worn(inv) { var it = slots(inv); return it && real(it[KEY]) ? it[KEY] : null; }
    function inv(c) { return c && c.inventory ? c.inventory : null; }

    // "armor", "over", "under" or null (not something this slot cares about).
    function layer(item) {
        if (!real(item)) return null;
        if (item.type === G().ARMOR) return "armor";
        if (item.type !== G().CLOTHING) return null;
        var name = cls(item), set = cfg.layers[name];
        if (set === "over" || set === "under") return set;
        return OVER_DEFAULT.indexOf(name) >= 0 ? "over" : "under";
    }
    function special(item) { return real(item) && SPECIAL.indexOf(cls(item)) >= 0; }

    // Where an item equipped from the inventory goes. null = the game's own handling.
    //   "extra": into the Clothing slot (whatever was there comes off).
    //   "down":  what's in the Armor slot moves to the Clothing slot and stays on, and the
    //            new item goes into the Armor slot.
    function plan(item) {
        var p = player(), it = slots(inv(p));
        if (!it || !modOn()) return null;
        var lx = layer(item), a = real(it.armor) ? it.armor : null, c = worn(inv(p));
        if (!lx || special(item) || special(a)) return null;
        var la = layer(a);
        if (lx === "armor") return a && la !== "armor" && la && !c && cfg.keepUnder ? "down" : null;
        if (!a || !la) return null;
        if (la === "armor") return "extra";
        if (la === "under" && lx === "over") return "extra";
        if (la === "over" && lx === "under" && !c) return "down";
        return null;
    }

    function antigrav(item) {
        try { if (item && item.hasFlag(G().ITEM_FLAG_ANTIGRAV)) pc.createImmobileCheck(); } catch (err) {}
    }

    // ---------------------------------------------------------------------------
    // Equipping from the inventory
    // ---------------------------------------------------------------------------
    // The inventory asks window.equipItemLimits first, then calls swapItem with the item
    // it returned. The limits check looks at the Armor slot (cursed outfits, the
    // omnisuit...). When the item goes into the Clothing slot, it checks that slot instead.
    var pending = null;
    function wrapLimits() {
        var orig = window.equipItemLimits;
        if (typeof orig !== "function" || orig.__tnCloth) return;
        var wrapped = function (item) {
            var how = null;
            try { how = plan(item); } catch (err) { how = null; }
            var it = how === "extra" ? slots(inv(player())) : null, keep = it ? it.armor : null, out;
            if (it) it.armor = it[KEY] || null;
            try { out = orig.apply(this, arguments); }
            finally { if (it) it.armor = keep; }
            pending = how && out && out[1] ? { item: out[1], how: how } : null;
            if (pending) setTimeout(function () { pending = null; }, 0);
            return out;
        };
        wrapped.__tnCloth = true;
        window.equipItemLimits = wrapped;
    }

    window.tnClothSwap = function (iv, item, quiet) {
        var p = player();
        if (!pending || pending.item !== item || !p || iv !== p.inventory) return undefined;
        var how = pending.how, it = slots(iv);
        pending = null;
        if (!it) return undefined;
        if (how === "extra") {
            var old = it[KEY] || null;
            if (old) { old.onRemove(p, quiet); it[KEY] = null; }
            if (item.quantity < 1) item.quantity = 1;
            if (iv.storage.indexOf(item) !== -1) iv.removeItemByRef(item);
            it[KEY] = item;
            item.onEquip(p, quiet);
            antigrav(old); antigrav(item);
            return old;
        }
        if (how === "down") {
            if (!it.armor || it[KEY]) return undefined;
            it[KEY] = it.armor;     // stays on: no remove/equip effects
            it.armor = null;
            iv.equipItem(item, quiet);
            return null;
        }
        return undefined;
    };

    // ---------------------------------------------------------------------------
    // Taking things off
    // ---------------------------------------------------------------------------
    window.tnClothOff = function (iv, item, quiet) {
        var it = slots(iv);
        if (item.quantity < 1) item.quantity = 1;
        item.onRemove(iv.owner, quiet);
        if (it) it[KEY] = null;
        try { if ("PlayerCharacter" === iv.owner.getClassName()) antigrav(item); } catch (err) {}
        return item;
    };

    // The inventory's Unequip button. Taking off the armor leaves the clothes on: they
    // move up into the Armor slot, so scenes see them as your outfit.
    function promote(iv) {
        var it = slots(iv);
        if (it && !it.armor && real(it[KEY])) { it.armor = it[KEY]; it[KEY] = null; }
    }
    window.tnClothPanelOff = function (item) {
        var iv = pc.inventory, it = slots(iv), wasArmor = !!it && it.armor === item;
        var out = iv.unequipItem(item);
        if (wasArmor) promote(iv);
        return out;
    };

    // ---------------------------------------------------------------------------
    // Coverage, stats and descriptions
    // ---------------------------------------------------------------------------
    var PART_FLAG = { chest: "ITEM_FLAG_EXPOSE_CHEST", crotch: "ITEM_FLAG_EXPOSE_GROIN", ass: "ITEM_FLAG_EXPOSE_ASS" };
    window.tnClothCovers = function (c, part, skinTightShows) {
        var item = worn(inv(c)), g = G();
        if (!item) return false;
        if (skinTightShows && item.hasFlag(g.ITEM_FLAG_SKIN_TIGHT)) return false;
        if (item.hasFlag(g.ITEM_FLAG_EXPOSE_FULL) || item.hasFlag(g[PART_FLAG[part]])) return false;
        return true;
    };
    window.tnClothWorn = function (c) { return !!worn(inv(c)); };
    window.tnClothStat = function (c, stat) {
        var item = worn(inv(c));
        return item && typeof item[stat] === "number" ? item[stat] : 0;
    };
    window.tnClothDmg = function (c, dmg) {
        var item = worn(inv(c));
        if (item && item.baseDamage) { try { dmg.add(item.baseDamage); } catch (err) {} }
    };

    // Layer order, outermost first: a coat over the armor, then the armor, then clothes
    // under it. HIDE is the game's own list of items its descriptions leave out.
    var HIDE = ["HardlightTaurSuit", "HardlightNagaSuit"];
    function layered(c) {
        var iv = inv(c), item = worn(iv), list = [];
        var armor = iv ? iv.armor : null;
        var over = item && layer(item) === "over";
        if (over) list.push(item);
        if (real(armor)) list.push(armor);
        if (item && !over) list.push(item);
        return list;
    }
    // gearDescript: armor, then underwear.
    window.tnClothGear = function (c, out) {
        var iv = inv(c);
        if (!worn(iv)) { out.push(iv.armor, iv.upperUndergarment, iv.lowerUndergarment); return; }
        layered(c).forEach(function (x) { out.push(x); });
        out.push(iv.upperUndergarment, iv.lowerUndergarment);
    };
    // clothesDescript: the outer layers only (underwear is added by the game if nothing else is worn).
    window.tnClothGear2 = function (c, out) {
        var iv = inv(c);
        if (!worn(iv)) { if (!iv.armor.emptySlot) out.push(iv.armor); return; }
        layered(c).forEach(function (x) { if (HIDE.indexOf(cls(x)) < 0) out.push(x); });
    };

    // ---------------------------------------------------------------------------
    // The Clothing box in the Current Equipment panel (left side, under Tent)
    // ---------------------------------------------------------------------------
    var acc2Row = null;
    function hookSecondAccessory() {
        // The Second Accessory mod draws its own row. Share one row with it instead: the
        // Clothing box on the left, Accessory 2 on the right.
        if (typeof window.tnAcc2Row === "function" && !window.tnAcc2Row.__tnCloth) {
            acc2Row = window.tnAcc2Row;
            var none = function () { return null; };
            none.__tnCloth = true;
            window.tnAcc2Row = none;
        }
    }
    function boxTitle(item) {
        if (!item) return "Clothing (worn with armor)";
        return layer(item) === "over" ? "Clothing: " + item.longName + " (over armor)" : "Clothing: " + item.longName + " (under armor)";
    }
    window.tnClothRow = function (React, panel) {
        try {
            var p = player();
            if (!panel || !p || panel.character !== p || !p.inventory) return null;
            var shown = p.inventory[KEY];            // the slot's item, or the game's empty-slot item
            if (!shown) return null;
            var item = worn(p.inventory);
            var box = React.createElement("div", {
                    key: "tnCloth",
                    onClick: function () { return panel.onEquipmentSelected(p.inventory[KEY], "armor"); },
                    className: panel.slotClasses(shown, "armor") + " tnClothSlot",
                    title: boxTitle(item)
                },
                React.createElement("div", { className: "box" },
                    React.createElement("div", { className: "content" },
                        React.createElement("span", { className: "svgContainer", dangerouslySetInnerHTML: { __html: window.svgIcon(shown.iconDisplay) } }))),
                React.createElement("span", { className: "focusBorder", tabIndex: "-1" }));
            var kids = [box];
            if (acc2Row) {
                var other = null;
                try { other = acc2Row(React, panel); } catch (err) { other = null; }
                if (other && other.props && other.props.children) kids.push(React.cloneElement(other.props.children, { key: "tnAcc2" }));
            }
            return React.createElement("div", { className: "equipmentRow tnClothRow", style: { justifyContent: kids.length > 1 ? "space-between" : "flex-start" } }, kids);
        } catch (err) {
            try { console.warn("[TN] Clothing Slot: panel", err); } catch (e2) {}
            return null;
        }
    };
    // The .mod puts the Clothing row first inside equipmentContent, so the game's own slot rules
    // size it; order:1 shows it last, under Tent / Accessory (and under Accessory 2 if that's on).
    // The row above it already has the game's 4% last-row gap, so this one needs no top margin.
    function addCss() {
        if (document.getElementById("tn-clothing-slot-css")) return;
        var st = document.createElement("style");
        st.id = "tn-clothing-slot-css";
        st.textContent = ".equipmentCard .equipmentContent .equipmentRow.tnClothRow{order:1;margin-top:0;margin-bottom:4%}";
        (document.head || document.documentElement).appendChild(st);
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastMsg = "";
    function unequipSlot() {
        var p = player(), iv = inv(p), item = worn(iv);
        if (!item) return "The Clothing slot is already empty.";
        if (item.hasFlag(G().ITEM_FLAG_NO_REMOVE)) return "That can’t be taken off.";
        if (!iv.hasSpaceForItem(item)) return "No room in your inventory for it.";
        iv.unequipItem(item);
        iv.insertItem(item);
        return "Moved your " + item.longName + " to your inventory.";
    }
    function flipLayer() {
        var item = worn(inv(player()));
        if (!item) return "Nothing is in the Clothing slot.";
        var name = cls(item), now = layer(item), next = now === "over" ? "under" : "over";
        var dflt = OVER_DEFAULT.indexOf(name) >= 0 ? "over" : "under";
        if (next === dflt) delete cfg.layers[name]; else cfg.layers[name] = next;
        save();
        return "Your " + item.longName + " now goes " + next + " your armor.";
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var p = player(), iv = inv(p);
        if (!iv || typeof flags === "undefined" || !flags) return "Load a save first.";
        var armor = real(iv.armor) ? iv.armor.longName : "(empty)";
        var item = worn(iv);
        var html = "Wear clothes with your armor: a dress, suit or jumpsuit goes under it, and a coat or jacket goes over it.";
        html += MK.status("Armor slot: <b>" + armor + "</b><br>Clothing slot: <b>" + (item ? item.longName + "</b> (" + layer(item) + " the armor)" : "(empty)</b>"));
        html += "Equip clothes from your inventory while you wear armor and they go in the Clothing slot. The Clothing box is on the left of the inventory’s Current Equipment panel, under Tent.";
        html += MK.check("keep", cfg.keepUnder, "Keep clothes on under new armor", cfg.keepUnder ? "Equip armor while you wear clothes and the clothes stay on." : "Equip armor while you wear clothes and they go back to your inventory.");
        if (lastMsg) html += "<br><i>" + lastMsg + "</i>";
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "keep") { cfg.keepUnder = !!v; save(); lastMsg = ""; }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var p = player(), iv = inv(p);
        if (!iv || typeof flags === "undefined" || !flags) return "Load a save first.";
        var armor = real(iv.armor) ? iv.armor.longName : "(empty)";
        var item = worn(iv);
        var html = "Wear clothes with your armor: a dress, suit or jumpsuit goes under it, and a coat or jacket goes over it." +
            "\n\nArmor slot: <b>" + armor + "</b>" +
            "\nClothing slot: <b>" + (item ? item.longName + "</b> (" + layer(item) + " the armor)" : "(empty)</b>") +
            "\n\nEquip clothes from your inventory while you wear armor and they go in the Clothing slot. Equip armor while you wear clothes and the clothes stay on" +
            (cfg.keepUnder ? "" : " <i>(off: they go back to your inventory)</i>") + "." +
            "\nThe Clothing box is on the left of the inventory’s Current Equipment panel, under Tent.";
        if (lastMsg) html += "\n\n<i>" + lastMsg + "</i>";
        if (item) html += '<button type="button" data-mod-act="flip">Wear it ' + (layer(item) === "over" ? "under" : "over") + " the armor</button>";
        html += '<button type="button" data-mod-act="keep">Keep clothes on under new armor: ' + (cfg.keepUnder ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="unequip">Unequip the Clothing slot</button>';
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Clothing Slot",
            author: "TN",
            description: "Wear clothes with your armor: under it, or a coat over it.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "flip") { lastMsg = flipLayer(); return true; }
                if (act === "keep") { cfg.keepUnder = !cfg.keepUnder; save(); lastMsg = ""; return true; }
                if (act === "unequip") { lastMsg = unequipSlot(); return true; }
                return false;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    function tick() {
        try { wrapLimits(); } catch (err) {}
        try { hookSecondAccessory(); } catch (err) {}
        try { addCss(); } catch (err) {}
    }
    tick();
    setInterval(tick, 1000);

    window.tnClothingSlot = {
        settings: function () { return { on: modOn(), keepUnder: cfg.keepUnder, layers: cfg.layers }; },
        list: function () {
            var iv = inv(player()), item = worn(iv);
            return { armor: iv && real(iv.armor) ? cls(iv.armor) : null, clothing: item ? cls(item) : null, layer: item ? layer(item) : null };
        },
        layerOf: layer,
        planFor: plan
    };
})();
