/* TN Inventory Size for Trials in Tainted Space (Modv3.2, checked against 0.9.166 and 0.9.169).
   Crew Size, but for Steele's own pack: multiplies how many inventory slots you have.

   - Settings: Options > Android Mods / TN Mod Settings > "Inventory Size".
     Pick x1, x2, x5 or x10, or tick "No inventory limit" (999 slots).
   - The multiplier applies to your whole slot count, bonuses included: the base 10, the
     Hidden Loot perk, backpack upgrades and slot-giving armor/accessories. So 14 slots at x5
     is 70. Every place the game checks your space uses it (picking up loot, shops, trades,
     the "Inventory Full" warning, the inventory screen's "Slots Used").
   - Saved in the save file (flags TN_INV_MULT and TN_INV_UNLIMITED), like Crew Size, so each
     save keeps its own choice. Save the game after you change it.
   - Lowering it with a full pack is safe: the game's normal "Inventory Full" screen asks you
     to drop or store what no longer fits, the same as losing a backpack.
   - Only Steele's pack changes. NPC inventories, ship storage and ship gadget/weapon slots are
     untouched. Stack sizes are untouched.
   - Android: switching the mod off puts the slot count back to the game's own number.

   Needs TN_InventorySize_v3.2.mod, which makes the game's maxSlots getter call
   window.tnInvSlots(inventory, gameTotal). This file holds the settings and the math. */
(function () {
    "use strict";
    if (window.tnInventorySize) return;

    var MOD_ID = "TN_InventorySize";
    var CHOICES = [1, 2, 5, 10];
    var UNLIMITED = 999;

    function dbg(msg) {
        try { console.info("[TN] [Inventory Size] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Inventory Size] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags; }

    function multiplier() {
        var n = 1;
        try { n = Number(F() && F().TN_INV_MULT); } catch (err) {}
        return CHOICES.indexOf(n) > 0 ? n : 1;
    }
    function unlimited() {
        try { return !!(F() && F().TN_INV_UNLIMITED); } catch (err) { return false; }
    }
    function setUnlimited(on) {
        var f = F();
        if (!f) return;
        if (on) f.TN_INV_UNLIMITED = 1;
        else delete f.TN_INV_UNLIMITED;
    }

    // Steele's slot count after the mod. base = the game's own number.
    function scale(base) {
        var n = Number(base);
        if (!isFinite(n) || !modOn()) return base;
        if (unlimited()) return Math.max(n, UNLIMITED);
        var mult = multiplier();
        return mult > 1 ? Math.floor(n * mult) : n;
    }

    function isPlayerInventory(inv) {
        try { return !!window.pc && inv === window.pc.inventory; } catch (err) { return false; }
    }

    // Called by TN_InventorySize_v3.2.mod at the end of the inventory's maxSlots getter,
    // with the game's own total. Only the player's pack is scaled.
    var lastBase = null;
    function invSlots(inv, base) {
        if (!isPlayerInventory(inv)) return base;
        lastBase = base;
        try { return scale(base); } catch (err) { return base; }
    }
    window.tnInvSlots = invSlots;

    // The game's own number, or null when the .mod isn't patched in.
    function baseSlots() {
        lastBase = null;
        try { void window.pc.inventory.maxSlots; } catch (err) {}
        return lastBase;
    }

    function ensureStyle() {
        if (document.getElementById("tnInvSizeStyle")) return;
        var style = document.createElement("style");
        style.id = "tnInvSizeStyle";
        style.textContent = ".tnInvCheck{display:flex;align-items:center;gap:0.7em;margin:0.9em 0 0.4em;max-width:520px;font-weight:bold;cursor:pointer;}"
            + ".tnInvCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;box-shadow:0 0.15em 0.3em 0 var(--shadowColor,#202735);}"
            + ".tnInvCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
            + ".tnInvCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}";
        document.head.appendChild(style);
    }

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        if (window.registerModMenu.__tnInvSize) return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Inventory Size",
            author: "Techy-Nest",
            description: "Multiply Steele's inventory slots by 2, 5 or 10, or remove the limit.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                ensureStyle();
                if (!F()) return "Load a game first: the setting is saved in your save file.";
                var base = baseSlots();
                if (base == null) return "TN_InventorySize_v3.2.mod isn't patched in, so the slot count can't change. Add it to enabled.txt next to the .js file and patch again.";
                var now = null;
                try { now = window.pc.inventory.maxSlots; } catch (err) {}
                var html = "Scales how many inventory slots Steele has, bonuses from perks, backpacks and gear included. x1 leaves it as the game has it. Saved in this save file: save the game after you change it."
                    + "\n\nCurrent multiplier: x" + multiplier() + "."
                    + (base != null && now != null ? "\nSlots: " + now + " (the game's own number is " + base + ")." : "");
                html += '<label class="tnInvCheck"><input type="checkbox" data-tn-inv-unlimited="1"' + (unlimited() ? " checked" : "") + '><span>No inventory limit</span></label>';
                html += "\nWhen this is on you have " + UNLIMITED + " slots, whatever the multiplier says. If you lower the limit while carrying more than fits, the game asks you to drop or store the extra, as usual.";
                var MK = window.tnMenuKit;
                if (MK && typeof MK.choose === "function") {
                    MK.ensureStyle();
                    return html + MK.choose("mult", "<b>Inventory multiplier</b>", CHOICES.map(function (n) { return [String(n), "x" + n]; }), String(multiplier()));
                }
                for (var i = 0; i < CHOICES.length; i++) {
                    html += '<button type="button" data-mod-act="' + CHOICES[i] + '">x' + CHOICES[i] + "</button>";
                }
                return html;
            },
            onBind: function (root, mod) {
                if (!root || !root.querySelector) return;
                var MK = window.tnMenuKit;
                if (MK && typeof MK.bind === "function" && mod && mod.onAct) MK.bind(root, function (key, v) { if (key === "mult") mod.onAct(v); });
                var box = root.querySelector("[data-tn-inv-unlimited]");
                if (!box) return;
                box.checked = unlimited();
                box.addEventListener("change", function () { setUnlimited(box.checked); });
            },
            onAct: function (act) {
                var f = F();
                if (!f) return false;
                var n = Number(act);
                if (CHOICES.indexOf(n) > 0) f.TN_INV_MULT = n;
                else delete f.TN_INV_MULT;
                return true;
            }
        });
        window.registerModMenu.__tnInvSize = true;
    }

    window.tnInventorySize = { multiplier: multiplier, unlimited: unlimited, baseSlots: baseSlots };

    function tick() {
        try { register(); } catch (err) { dbg("menu: " + (err && err.message || err)); }
    }
    var timer = setInterval(function () { tick(); if (window.registerModMenu && window.registerModMenu.__tnInvSize) clearInterval(timer); }, 1000);
    tick();
})();
