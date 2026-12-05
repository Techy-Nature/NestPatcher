/* TN Unlocked Perks for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Lifts the level-up limits, like the old Flash save-editor days. Three switches, saved on
   this device (localStorage "tn.unlockedPerks.v1"), so they apply to every save and to a new
   game. Both abilities is on to start; All classes and Class attacks are off.
   - Both abilities: take both Special Abilities at every level. A second tap on a picked
     ability un-picks it.
   - All classes: the Abilities tab lists every class's abilities (your own class
     first), the Perks tab every class's perks, and Accept grants every class's perks at
     their level. Perks several classes share (Second Attack, Heroic Reserves...) show once.
   - Class attacks: Headbutt, Paralyzing Shock, Flash Grenade, Pocket Sand
     and Force Darts for every class, and Desperation, Die Another Day and Unnatural Reserves
     trigger for any class that has them.
   Stats > Perks always lists the perks you own from other classes.
   Level requirements stay: an ability unlocks at its level, as usual.
   Turning a switch off later keeps what you already took.
   Old saves' TN_UP_BOTH / TN_UP_ALL / TN_UP_ATTACKS flags are no longer read.
   Needs TN_UnlockedPerks_v3.2.mod (the hooks in the game). Settings: TN Mod Settings /
   Android Mods > "Unlocked Perks".
   Console: tnUP.settings(), tnUP.set("both" | "all" | "attacks", true | false). */
(function () {
    "use strict";
    if (window.tnUP) return;

    var MOD_ID = "TN_UnlockedPerks";
    var STORE = "tn.unlockedPerks.v1";
    var SWITCHES = [
        { key: "both", label: "Both abilities", text: "Take both Special Abilities at every level." },
        { key: "all", label: "All classes", text: "Every class's abilities and perks; perks are granted at their level when you tap Accept." },
        { key: "attacks", label: "Class attacks", text: "Headbutt, Paralyzing Shock, Flash Grenade, Pocket Sand and Force Darts for every class; Desperation, Die Another Day and Unnatural Reserves work for any class that has them." }
    ];

    // Device-wide, not per save: Both abilities on, the rest off until switched on.
    var settings = { both: true, all: false, attacks: false };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        SWITCHES.forEach(function (s) { if (saved && typeof saved[s.key] === "boolean") settings[s.key] = saved[s.key]; });
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function on(key) { return modOn() && settings[key] === true; }
    function isPC(c) { try { return !!c && c === window.pc; } catch (err) { return false; } }

    // The record that stands for a perk name: your own class's, else the first in the game's list.
    function canonical(t, cls, list) {
        var first = null;
        for (var i = 0; i < list.length; i++) {
            var p = list[i];
            if (p.perkName !== t.perkName || p.autoGained !== t.autoGained) continue;
            if (p.classLimit === cls) return p;
            if (!first) first = p;
        }
        return first;
    }

    var api = {
        both: function () { return on("both"); },
        // Choosable abilities shown on the Abilities tab.
        abilities: function (list, cls) {
            if (!on("all")) return list.filter(function (t) { return !t.autoGained && t.classLimit === cls; });
            var picked = list.filter(function (t) {
                return !t.autoGained && t.classLimit !== -1 && canonical(t, cls, list) === t;
            });
            var own = picked.filter(function (t) { return t.classLimit === cls; });
            return own.concat(picked.filter(function (t) { return t.classLimit !== cls; }));
        },
        // Auto perks: does this record count for the character?
        classOk: function (t, character, list) {
            var cls = character && character.characterClass;
            if (t.classLimit === cls) return true;
            if (!isPC(character) || !on("all") || t.classLimit === -1) return false;
            return canonical(t, cls, list) === t;
        },
        // Stats > Perks: own class, plus one record of every other class's perk (the list is
        // already narrowed to perks the character has).
        sheetOk: function (t, cls, list) {
            if (t.classLimit === cls) return true;
            if (!modOn() || t.classLimit === -1) return false;
            return canonical(t, cls, list) === t;
        },
        // Add or remove an ability from the pending picks.
        toggle: function (picks, e) {
            var has = picks.some(function (t) { return t.perkName === e.perkName; });
            return has ? picks.filter(function (t) { return t.perkName !== e.perkName; }) : picks.concat([e]);
        },
        attacks: function (c) { return isPC(c) && on("attacks"); },
        isClass: function (c, cls) {
            try { if (c.characterClass === cls) return true; } catch (err) { return false; }
            return isPC(c) && on("attacks");
        },
        settings: function () { return { both: settings.both, all: settings.all, attacks: settings.attacks }; },
        set: function (key, value) {
            if (!Object.prototype.hasOwnProperty.call(settings, key)) return false;
            settings[key] = !!value;
            save();
            return settings[key];
        }
    };
    window.tnUP = api;

    function ensureStyle() {
        if (document.getElementById("tnUPStyle")) return;
        var style = document.createElement("style");
        style.id = "tnUPStyle";
        style.textContent = ".tnUPCheck{display:flex;align-items:center;gap:0.7em;margin:0.9em 0 0.2em;max-width:560px;font-weight:bold;cursor:pointer;}"
            + ".tnUPCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;box-shadow:0 0.15em 0.3em 0 var(--shadowColor,#202735);}"
            + ".tnUPCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
            + ".tnUPCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}"
            + ".tnUPNote{margin:0 0 0 1.9em;max-width:560px;opacity:0.85;}";
        document.head.appendChild(style);
    }

    // The level-up lists were built for 2-3 buttons per level (fixed row height, one line).
    // With every class there are 4-8, so those rows wrap two per line. Vanilla rows (<= 3)
    // aren't touched.
    function ensureRowStyle() {
        if (document.getElementById("tnUPRowStyle") || !document.head) return;
        var rows = [];
        for (var n = 4; n <= 24; n++) rows.push('.listRow[data-buttoncount="' + n + '"]');
        function each(suffix) { return rows.map(function (r) { return r + suffix; }).join(","); }
        var style = document.createElement("style");
        style.id = "tnUPRowStyle";
        style.textContent = each("") + "{height:auto!important;min-height:7.2em;}"
            + each(" .buttonContainer") + "{flex-wrap:wrap!important;height:auto!important;align-content:center;padding:0.4em 0 0.6em;}"
            + each(" .buttonContainer > *") + "{flex:0 0 calc(50% - 1em)!important;max-width:calc(50% - 1em);margin:0.15em 0.5em!important;box-sizing:border-box;}"
            + each(" .buttonContainer button") + "{height:2.6em!important;min-height:2.6em;width:100%!important;}";
        document.head.appendChild(style);
    }

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        if (window.registerModMenu.__tnUP) return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Unlocked Perks",
            author: "Techy-Nest",
            description: "Take both abilities at every level, every class's abilities and perks, and class attacks for everyone.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                ensureStyle();
                var html = "Changes the level-up screen (Level Up / your level in the sidebar). New picks need Accept. Switching something off later keeps what you already took. These switches are saved on this device and apply to every save.";
                SWITCHES.forEach(function (s) {
                    html += '<label class="tnUPCheck"><input type="checkbox" data-tn-up="' + s.key + '"' + (settings[s.key] ? " checked" : "") + "><span>" + s.label + "</span></label>"
                        + '<div class="tnUPNote">' + s.text + "</div>";
                });
                return html;
            },
            onBind: function (root) {
                if (!root || !root.querySelectorAll) return;
                Array.prototype.forEach.call(root.querySelectorAll("[data-tn-up]"), function (box) {
                    var key = box.getAttribute("data-tn-up");
                    if (!Object.prototype.hasOwnProperty.call(settings, key)) return;
                    box.checked = settings[key];
                    box.addEventListener("change", function () { api.set(key, box.checked); });
                });
            }
        });
        window.registerModMenu.__tnUP = true;
    }

    var timer = setInterval(function () {
        try { register(); } catch (err) {}
        if (window.registerModMenu && window.registerModMenu.__tnUP) clearInterval(timer);
    }, 1000);
    try { register(); } catch (err) {}
    try { ensureRowStyle(); } catch (err) {}
    document.addEventListener("DOMContentLoaded", function () { try { ensureRowStyle(); } catch (err) {} });
})();
