/* TN Implant Slots for Trials in Tainted Space (Modv3.1, checked against 0.9.169 and 0.9.171).
   Sabrae on Dhaal can install up to three combat implants and three utility (sex)
   implants at once, instead of one of each.

   The game keeps each implant in a named slot: combatImplant and utilityImplant.
   TN_ImplantSlots_v3.3.mod adds combatImplant2/3 and utilityImplant2/3, and points
   every "is this implant installed?" check at all six. This file holds the slot
   logic those blocks call:

   - tnISlot:      the first free slot of an implant's type (a new install goes there).
   - tnIFind:      the slot that holds a given implant (removal takes it from there).
   - tnICompact:   after a removal, implants move down so slot 1 is used first.
   - tnImplantRoom:  true when the switch is on and a slot of that type is free, so
                   Sabrae installs without swapping out your first implant.
   - tnImplantBlock: the reason an implant is greyed out in Sabrae's list: one of the
                   same is already installed, a second tail implant, or full slots.
   - tnImplantOn:  the switch, for Sabrae's line about how many fit.
   - Inseminator Pro and Phallus Tuner checks that 0.9.171 added (cum, virility,
     male birth control, losing your first cock) work from any slot too.

   Settings: Options > Android Mods / TN Mod Settings > "Implant Slots". The switch
   is saved on this device. With it off, Sabrae goes back to one of each and swaps
   like the base game. Implants already in slots 2 and 3 keep working until she
   removes them.
   Console: tnImplantSlots.settings(), tnImplantSlots.set(true|false), tnImplantSlots.list(). */
(function () {
    "use strict";
    if (window.tnImplantSlots) return;

    var MOD_ID = "TN_ImplantSlots";
    var STORE = "tn.implantSlots.v1";
    var SLOTS = {
        combatImplant: ["combatImplant", "combatImplant2", "combatImplant3"],
        utilityImplant: ["utilityImplant", "utilityImplant2", "utilityImplant3"]
    };
    var ALL = SLOTS.combatImplant.concat(SLOTS.utilityImplant);
    // Two implants that each give you a tail. Only one of them can go in.
    var TAILS = ["CombatTail", "ArmoredTail"];

    function load() {
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            return saved.extraSlots !== false;
        } catch (err) { return true; }
    }
    var extraSlots = load();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify({ extraSlots: extraSlots })); } catch (err) {} }

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function on() { return extraSlots && modOn(); }

    function className(item) { try { return item.getClassName(); } catch (err) { return ""; } }
    function holder(inv) { return inv && inv.equippedImplants ? inv.equippedImplants : null; }
    // The slot list for an implant: by its base slot name, or by its type.
    function slotsFor(item) {
        var G = window.GLOBAL || {};
        if (!item) return null;
        if (item.type === G.COMBAT_IMPLANT) return SLOTS.combatImplant;
        if (item.type === G.UTILITY_IMPLANT) return SLOTS.utilityImplant;
        return null;
    }
    function installed(ei) {
        var out = [];
        if (!ei) return out;
        ALL.forEach(function (k) { if (ei[k]) out.push(ei[k]); });
        return out;
    }

    // equipImplant: the first free slot of this type. The switch doesn't matter here:
    // Sabrae only installs into a used slot after swapping one out.
    function slot(ei, key) {
        var list = SLOTS[key];
        if (!ei || !list) return key;
        for (var i = 0; i < list.length; i++) if (!ei[list[i]]) return list[i];
        return key;
    }

    // unequipImplant: the slot that holds this exact implant.
    function find(ei, item, dflt) {
        if (ei && item) for (var i = 0; i < ALL.length; i++) if (ei[ALL[i]] === item) return ALL[i];
        return dflt;
    }

    // After a removal, move implants down so the base slot is filled first. The base
    // game only looks at slot 1 to decide whether you have an implant of that type.
    function compact(ei) {
        if (!ei) return;
        Object.keys(SLOTS).forEach(function (key) {
            var list = SLOTS[key], kept = [];
            list.forEach(function (k) { if (ei[k]) kept.push(ei[k]); });
            list.forEach(function (k, i) { ei[k] = i < kept.length ? kept[i] : null; });
        });
    }

    function room(inv, item) {
        var ei = holder(inv), list = slotsFor(item);
        if (!on() || !ei || !list) return false;
        for (var i = 0; i < list.length; i++) if (!ei[list[i]]) return true;
        return false;
    }

    function block(inv, item) {
        var ei = holder(inv), list = slotsFor(item);
        if (!on() || !ei || !list) return "";
        var name = className(item);
        var have = installed(ei).map(className);
        if (have.indexOf(name) >= 0) return "You already have this implant installed.";
        if (TAILS.indexOf(name) >= 0 && have.some(function (n) { return TAILS.indexOf(n) >= 0; }))
            return "You already have a tail implant installed.";
        if (!room(inv, item)) {
            var kind = list === SLOTS.combatImplant ? "combat" : "utility";
            return "All three " + kind + " implant slots are full. Have Sabrae remove one first.";
        }
        return "";
    }

    window.tnISlot = slot;
    window.tnIFind = find;
    window.tnICompact = compact;
    window.tnImplantRoom = room;
    window.tnImplantBlock = block;
    window.tnImplantOn = on;

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function listHtml() {
        var ei = holder(window.pc && window.pc.inventory);
        if (!ei) return "";
        var rows = [];
        [["Combat", SLOTS.combatImplant], ["Utility", SLOTS.utilityImplant]].forEach(function (pair) {
            pair[1].forEach(function (k, i) {
                var it = ei[k];
                rows.push(pair[0] + " " + (i + 1) + ": " + (it ? (it.longName || className(it)) : "empty"));
            });
        });
        return "\n\n<b>Installed now</b>\n" + rows.join("\n");
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = "Sabrae on Dhaal can install up to three combat implants and three utility (sex) implants at once." +
            " Each implant works from any slot. You can't install two of the same one, or both tail implants.";
        html += MK.check("slots", extraSlots, "Extra slots", "With this off, Sabrae goes back to one of each and swaps like the base game. Implants you already have in slots 2 and 3 keep working until she removes them.");
        html += MK.text(listHtml());
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "slots") { extraSlots = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var html = "Sabrae on Dhaal can install up to three combat implants and three utility (sex) implants at once." +
            " Each implant works from any slot. You can't install two of the same one, or both tail implants." +
            "\n\n<b>Extra slots: " + (extraSlots ? "On" : "Off") + "</b>\n" +
            "With this off, Sabrae goes back to one of each and swaps like the base game. Implants you already have in slots 2 and 3 keep working until she removes them.";
        html += listHtml();
        html += '<button type="button" data-mod-act="slots">Extra slots: ' + (extraSlots ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Implant Slots",
            author: "TN",
            description: "Three combat and three utility implants at once from Sabrae on Dhaal.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act !== "slots") return false;
                extraSlots = !extraSlots;
                save();
                return true;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Checks the .mod file can't reach on every game version
    // ---------------------------------------------------------------------------
    // TiTS 0.9.171 added Inseminator Pro checks to cumQ, maxCum, cumQuality (virility)
    // and hasMaleBirthControl, and a Phallus Tuner check to removeJunk (losing your
    // first cock). They only look at utility slot 1. 0.9.169 doesn't have them, so a
    // .mod block for them would stop the patch there. Instead, while one of these runs,
    // slot 1 reads as that implant when it sits in slot 2 or 3. So a Synthetic Womb in
    // slot 1 and an Inseminator Pro in slot 2 both work: the womb for your fertility,
    // the Inseminator Pro for your cum, virility and male birth control.
    var LOOKS = [
        ["cumQ", "InseminatorPro"],
        ["maxCum", "InseminatorPro"],
        ["cumQuality", "InseminatorPro"],
        ["hasMaleBirthControl", "InseminatorPro"],
        ["removeJunk", "PhallusTuner"]
    ];
    var WRAPPED = "__tnImplantSlotsLook";
    // The implant with this class name when it is in utility slot 2 or 3 (not slot 1).
    function laterSlot(inv, name) {
        var ei = holder(inv);
        if (!ei) return null;
        if (ei.utilityImplant && className(ei.utilityImplant) === name) return null;
        for (var i = 1; i < SLOTS.utilityImplant.length; i++) {
            var it = ei[SLOTS.utilityImplant[i]];
            if (it && className(it) === name) return it;
        }
        return null;
    }
    function lookFn(fn, name) {
        var look = function () {
            var inv = this && this.inventory, it = null;
            try {
                if (inv && !Object.prototype.hasOwnProperty.call(inv, "utilityImplant")) it = laterSlot(inv, name);
            } catch (err) { it = null; }
            if (!it) return fn.apply(this, arguments);
            Object.defineProperty(inv, "utilityImplant", { get: function () { return it; }, configurable: true, enumerable: false });
            try { return fn.apply(this, arguments); }
            finally { delete inv.utilityImplant; }
        };
        look[WRAPPED] = true;
        return look;
    }
    // The game gives every character its own bound copy of each method (window.autobind),
    // so the copy on the character is the one that runs. Wrap that copy.
    function lookOn(creature) {
        if (!creature || typeof creature !== "object") return 0;
        var count = 0;
        LOOKS.forEach(function (pair) {
            var fn = creature[pair[0]];
            if (typeof fn !== "function") return;
            if (!fn[WRAPPED]) {
                var own = Object.prototype.hasOwnProperty.call(creature, pair[0]);
                creature[pair[0]] = lookFn(own ? fn : function () { return fn.apply(this, arguments); }, pair[1]);
            }
            count++;
        });
        return count;
    }
    // New characters (every save load makes a new player): wrap them as the game binds them.
    if (typeof window.autobind === "function" && !window.autobind[WRAPPED]) {
        var origAutobind = window.autobind;
        var autobindLook = function (creature) {
            var result = origAutobind.apply(this, arguments);
            try { if (creature && typeof creature.cumQuality === "function") lookOn(creature); } catch (err) {}
            return result;
        };
        autobindLook[WRAPPED] = true;
        window.autobind = autobindLook;
    }
    // A player that already exists when this file loads.
    function installLooks() { return lookOn(window.pc) > 0; }
    try { installLooks(); } catch (err) {}

    window.tnImplantSlots = {
        settings: function () { return { extraSlots: extraSlots, active: on() }; },
        set: function (value) { extraSlots = !!value; save(); return extraSlots; },
        looks: function () { return installLooks(); },
        list: function () {
            var ei = holder(window.pc && window.pc.inventory), out = {};
            ALL.forEach(function (k) { out[k] = ei && ei[k] ? className(ei[k]) : null; });
            return out;
        }
    };
})();
