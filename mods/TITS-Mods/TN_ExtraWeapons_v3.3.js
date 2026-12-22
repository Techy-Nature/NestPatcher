/*
 * TN_ExtraWeapons_v3.3.js - NestPatcher runtime mod (TiTS 0.9.169 / 0.9.170), Modv3.3.
 * Goes with TN_ExtraWeapons_v3.3.mod. Needs TN_CombatHooks.mod for the extra hits in fights.
 *
 * Extra Weapon Slots: once Steele has four arms (the "Four Arms" perk from the four-arms
 * pill, TN_FourArms), one three-quarter-size Melee box appears beside Steele's own Melee
 * slot and one Ranged box beside the Ranged slot (four weapon boxes in all, Nest's ask), in
 * the inventory's Current Equipment panel. Without four arms the boxes don't show (Nest's rule), and any weapons in them go
 * back to the inventory.
 *   - Tap a box to put a weapon from your inventory in it, swap it, or take it back.
 *   - In fights, a filled box makes one more strike right after Steele's own melee
 *     attack or shot, with that weapon (like Dane's second sword in Crew Party).
 *     TN Mod Settings > Extra Weapon Slots can turn the extra strikes off.
 * The weapons are kept in flags.TN_EXTRA_WEAPONS as saved items, so they stay in the save
 * even if this mod is removed, and come back if it is put back. Before removing the mod,
 * use Put weapons back on its settings page so they return to your inventory.
 */
(function () {
    "use strict";
    if (window.__tnExtraWeapons) return;
    window.__tnExtraWeapons = true;

    var MOD_ID = "tn-extra-weapons", NAME = "Extra Weapon Slots", KEY = "TN_EXTRA_WEAPONS";
    var KINDS = {
        melee: { key: "m", slot: "meleeWeapon", type: "MELEE_WEAPON", label: "Melee", impl: "SingleMeleeAttackImpl" },
        ranged: { key: "r", slot: "rangedWeapon", type: "RANGED_WEAPON", label: "Ranged", impl: "SingleRangedAttackImpl" }
    };
    var TYPE_OF = { MELEE_WEAPON: 3, RANGED_WEAPON: 4 };
    var SLOTS = 1; // one extra box per weapon slot

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(m) { try { if (window.tnDebug) window.tnDebug("[Extra Weapons] " + m); } catch (e) {} }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function modOn() { return P(function () { return !window.isModEnabled || window.isModEnabled(MOD_ID) !== false; }, true); }
    function gType(name) { return P(function () { var g = window.GLOBAL[name]; return typeof g === "number" ? g : TYPE_OF[name]; }, TYPE_OF[name]); }
    function itemFrom(obj) { return P(function () { return window.Serialization.loadSaveObject(JSON.parse(JSON.stringify(obj))); }, null); }
    function isEmptyItem(it) {
        if (!it) return true;
        return P(function () {
            var cn = it.getClassName();
            return /Empty|Rock/i.test(cn) || !it.longName || it.longName === "Item Name" || it.longName === "Long Name";
        }, true);
    }

    // ---------------------------------------------------------------------------
    // Four arms (shared with the four-arms pill: its "Four Arms" perk, or window.tnFourArms).
    // Checked every time, never remembered, because the pill's settings page can take the arms away.
    // ---------------------------------------------------------------------------
    function hasFourArms(c) {
        c = c || window.pc;
        if (!c) return false;
        if (P(function () { return window.tnFourArms && typeof window.tnFourArms.has === "function" && window.tnFourArms.has(c); }, false)) return true;
        return !!P(function () { return c.hasPerk("Four Arms"); }, false);
    }

    // ---------------------------------------------------------------------------
    // Saved data (per save, in flags)
    // ---------------------------------------------------------------------------
    var cache = null, cacheFlags = null, cacheRaw = null;
    function blank() { return { v: 1, m: [null], r: [null], opts: { strikes: true } }; }
    function idx() { var a = []; for (var i = 0; i < SLOTS; i++) a.push(i); return a; }
    var spill = []; // weapons from boxes past SLOTS (an earlier test build had two per slot)
    function data() {
        var f = window.flags;
        if (!f) return blank();
        var raw = f[KEY];
        if (cache && cacheFlags === f && cacheRaw === raw) return cache;
        var d = null;
        if (typeof raw === "string") d = P(function () { return JSON.parse(raw); }, null);
        if (!d || typeof d !== "object") d = blank();
        ["m", "r"].forEach(function (k) {
            if (!Array.isArray(d[k])) d[k] = [];
            while (d[k].length > SLOTS) { var o = d[k].pop(); if (o) spill.push(o); }
            while (d[k].length < SLOTS) d[k].push(null);
        });
        d.opts = d.opts || {};
        if (d.opts.strikes === undefined) d.opts.strikes = true;
        cache = d; cacheFlags = f; cacheRaw = raw;
        return d;
    }
    function save() {
        var f = window.flags; if (!f || !cache) return;
        cacheRaw = JSON.stringify(cache);
        f[KEY] = cacheRaw;
    }
    function stored(kind, i) { var o = data()[KINDS[kind].key][i]; return o ? itemFrom(o) : null; }
    function anyStored() { var d = data(); return d.m.concat(d.r).some(function (o) { return !!o; }); }
    // Weapons from extra boxes that no longer exist go back to the inventory (kept if no room).
    function returnSpill() {
        var pc = window.pc; if (!pc || !spill.length) return;
        var keep = [];
        spill.forEach(function (o) {
            var it = itemFrom(o);
            if (!it || isEmptyItem(it)) return;
            if (P(function () { return pc.inventory.hasSpaceForItem(it); }, false)) P(function () { pc.inventory.insertItem(it); });
            else keep.push(o);
        });
        spill = keep;
        save();
    }

    function fits(it, kind) {
        if (!it || isEmptyItem(it)) return false;
        return P(function () { return it.type; }, -1) === gType(KINDS[kind].type);
    }
    function nameOf(it) { return P(function () { return it.longName; }, "weapon"); }

    // Put a weapon from the inventory into a box. Returns a message.
    function equip(kind, i, it) {
        var pc = window.pc, d = data(), k = KINDS[kind].key;
        if (!(i >= 0 && i < SLOTS)) return "There's no such extra slot.";
        if (!hasFourArms(pc)) return "You need four arms to hold more weapons.";
        if (!fits(it, kind)) return "That doesn’t fit a " + KINDS[kind].label.toLowerCase() + " slot.";
        if (d[k][i] && !unequip(kind, i)) return "No room in your inventory for the weapon already in that slot.";
        var one = itemFrom(it.getSaveObject());
        if (!one) return "That weapon can’t be put in the slot.";
        P(function () { one.quantity = 1; });
        d[k][i] = one.getSaveObject();
        P(function () { pc.inventory.removeItemByRef(it, 1); });
        save();
        return "You ready your " + nameOf(one) + " in your extra " + (kind === "melee" ? "hand." : "hand for shooting.");
    }
    // Take a weapon out of a box and back into the inventory. False if there's no room.
    function unequip(kind, i) {
        if (!(i >= 0 && i < SLOTS)) return true;
        var pc = window.pc, d = data(), k = KINDS[kind].key, obj = d[k][i];
        if (!obj) return true;
        var it = itemFrom(obj);
        if (it && !isEmptyItem(it)) {
            if (!P(function () { return pc.inventory.hasSpaceForItem(it); }, false)) return false;
            P(function () { pc.inventory.insertItem(it); });
        }
        d[k][i] = null;
        save();
        return true;
    }
    function returnAll() {
        var n = 0, stuck = 0;
        ["melee", "ranged"].forEach(function (kind) {
            idx().forEach(function (i) {
                if (!data()[KINDS[kind].key][i]) return;
                if (unequip(kind, i)) n++; else stuck++;
            });
        });
        return { back: n, stuck: stuck };
    }
    // Without four arms the weapons go back to the inventory (as many as fit).
    var lastNote = "";
    function checkArms() {
        if (!window.pc || !window.flags || hasFourArms() || !anyStored()) return;
        var r = returnAll();
        if (r.back || r.stuck) {
            lastNote = r.back + " weapon" + (r.back === 1 ? "" : "s") + " from your extra hands went back to your inventory." + (r.stuck ? " " + r.stuck + " didn’t fit and are kept until you have room." : "");
            dbg(lastNote);
        }
    }

    // ---------------------------------------------------------------------------
    // Extra strikes in fights. Each filled box makes one more strike right after Steele's
    // own melee attack or shot, with that weapon (the weapon is swapped in for that one
    // strike only, without equip or unequip effects, and put straight back).
    // ---------------------------------------------------------------------------
    function alive(c) { return c && !P(function () { return c.isDefeated(); }, false); }
    var striking = false;
    function extraStrikes(CA, kind, attacker, target) {
        if (striking || !modOn() || attacker !== window.pc || !data().opts.strikes || !hasFourArms(attacker)) return;
        var info = KINDS[kind], list = data()[info.key];
        if (!list.some(function (o) { return !!o; })) return;
        if (kind === "melee" && P(function () { return attacker.isMeleeDisarmed(); }, false)) return;
        if (kind === "ranged" && P(function () { return attacker.isRangedDisarmed(); }, false)) return;
        var eq = attacker.inventory.equippedItems, orig = eq[info.slot];
        striking = true;
        try {
            for (var i = 0; i < list.length; i++) {
                if (!list[i] || !alive(target) || !alive(attacker)) continue;
                var w = itemFrom(list[i]);
                if (!w || isEmptyItem(w)) continue;
                P(function () { window.combatAppend("\n" + (kind === "melee" ? "Your extra arm swings your " : "Your extra arm brings up your ") + nameOf(w) + (kind === "melee" ? " right behind it!" : " for another shot!")); });
                eq[info.slot] = w;
                try { CA[info.impl]({ attacker: attacker, target: target, asFlurry: false, append: true }); }
                catch (err) { dbg("strike: " + err); }
                finally { eq[info.slot] = orig; }
            }
        } finally {
            eq[info.slot] = orig;
            striking = false;
        }
    }
    function hookCombat() {
        var CA = window.TnCombatAttacks;
        if (!CA || typeof CA.MeleeAttack !== "function" || typeof CA.RangedAttack !== "function") return false;
        if (CA.MeleeAttack.__tnExtraW && CA.RangedAttack.__tnExtraW) return true;
        [["MeleeAttack", "melee"], ["RangedAttack", "ranged"]].forEach(function (p) {
            var orig = CA[p[0]];
            if (orig.__tnExtraW) return;
            var w = function (attacker, target) {
                var res = orig.apply(this, arguments);
                P(function () { extraStrikes(CA, p[1], attacker, target); });
                return res;
            };
            w.__tnExtraW = true;
            w.__tnOrig = orig;
            CA[p[0]] = w;
        });
        return true;
    }

    // ---------------------------------------------------------------------------
    // Boxes in the inventory's Current Equipment panel. The .mod calls
    // window.tnExtraWeaponBoxes(React, panel, "melee") right after the Melee box and
    // (..., "ranged") right before the Ranged box.
    // ---------------------------------------------------------------------------
    var activePanel = null;
    function forPlayer(panel) { return !!(modOn() && panel && window.pc && panel.character === window.pc); }
    function iconFor(it) { return it ? P(function () { return window.svgIcon(it.iconDisplay); }, "") : ""; }
    function box(React, panel, kind, i) {
        var it = stored(kind, i), label = "Extra " + KINDS[kind].label + (SLOTS > 1 ? " " + (i + 1) : "");
        return React.createElement("div", {
                key: "tnXW" + kind + i,
                onClick: function () { openPicker(kind, i); },
                className: "equipmentSlot selectable tnXWSlot" + (it ? " tnXWFull" : " tnXWEmpty"),
                title: label + ": " + (it ? nameOf(it) : "empty")
            },
            React.createElement("div", { className: "box" },
                React.createElement("div", { className: "content" },
                    React.createElement("span", { className: "svgContainer" + (it ? "" : " tnXWPlus"), dangerouslySetInnerHTML: { __html: it ? iconFor(it) : "+" } }))),
            React.createElement("span", { className: "focusBorder", tabIndex: "-1" }));
    }
    window.tnExtraWeaponBoxes = function (React, panel, kind) {
        try {
            if (!forPlayer(panel) || !KINDS[kind]) return null;
            activePanel = panel;
            addCss();
            if (spill.length) returnSpill();
            if (!hasFourArms()) { checkArms(); return null; }
            return React.createElement("div", { key: "tnXW" + kind, className: "tnXWPair tnXW_" + kind },
                idx().map(function (i) { return box(React, panel, kind, i); }));
        } catch (err) {
            dbg("boxes: " + err);
            return null;
        }
    };
    function refresh() {
        P(function () { if (activePanel) activePanel.forceUpdate(); });
        // The item list beside the panel changes too, so have the inventory screen redraw.
        // (showInventory would close it, since it toggles when the inventory is already open.)
        P(function () {
            var u = window.ui;
            if (!u || !document.querySelector(".equipmentCard")) return;
            if (typeof u.prepareInventory === "function") u.prepareInventory();
            if (typeof u.render === "function") u.render(); else if (typeof u.forceUpdate === "function") u.forceUpdate();
        });
    }

    // Picker: a small dark window over the inventory, like Crew Party's.
    function closePicker() { var el = document.getElementById("tn-xw-picker"); if (el) el.remove(); }
    function openPicker(kind, i) {
        closePicker();
        if (!hasFourArms() || !(i >= 0 && i < SLOTS)) return;
        var info = KINDS[kind], cur = stored(kind, i);
        var items = P(function () { return window.pc.inventory.storage.filter(function (it) { return fits(it, kind); }); }, []) || [];
        var el = document.createElement("div");
        el.id = "tn-xw-picker";
        var html = '<div class="tnxw-box"><div class="tnxw-head">Extra ' + info.label + (SLOTS > 1 ? " " + (i + 1) : "") + '<button type="button" data-tnxw="close" class="tnxw-x" title="Close">×</button></div>';
        html += '<div class="tnxw-now">Holding: ' + (cur ? "<b>" + esc(nameOf(cur)) + "</b>" : "nothing") + "</div>";
        if (!items.length) html += '<div class="tnxw-none">You aren’t carrying any ' + info.label.toLowerCase() + " weapons to hold here.</div>";
        items.forEach(function (it, n) {
            html += '<button type="button" class="tnxw-row" data-tnxw="' + n + '"><span class="tnxw-icon">' + iconFor(it) + '</span><span class="tnxw-text"><b>' + esc(nameOf(it)) + "</b></span></button>";
        });
        if (cur) html += '<button type="button" class="tnxw-row tnxw-back" data-tnxw="back"><span class="tnxw-icon">↩</span><span class="tnxw-text">Take it back</span></button>';
        html += '<div class="tnxw-foot">A filled slot strikes once more right after your own ' + (kind === "melee" ? "melee attack" : "shot") + ".</div>";
        html += '<div class="tnxw-msg"></div></div>';
        el.innerHTML = html;
        el.addEventListener("click", function (ev) {
            var b = ev.target.closest ? ev.target.closest("[data-tnxw]") : null;
            if (!b) { if (ev.target === el) closePicker(); return; }
            var v = b.getAttribute("data-tnxw"), msg = "";
            if (v === "close") { closePicker(); return; }
            if (v === "back") {
                if (!unequip(kind, i)) msg = "No room in your inventory for it.";
            } else {
                var it = items[Number(v)];
                if (it) { msg = equip(kind, i, it); if (/^You ready/.test(msg)) msg = ""; }
            }
            if (msg) { var m = el.querySelector(".tnxw-msg"); if (m) m.textContent = msg; return; }
            closePicker();
            refresh();
        });
        document.body.appendChild(el);
    }

    function addCss() {
        if (document.getElementById("tn-extra-weapons-css")) return;
        var st = document.createElement("style");
        st.id = "tn-extra-weapons-css";
        // A normal slot is 13% of the row. The extra box is 25% smaller (9.75% of the row).
        // The melee box sits just inside the Melee box and the ranged box just inside the
        // Ranged box; the auto margin keeps them apart over the picture.
        st.textContent =
            ".equipmentCard .equipmentContent .equipmentRow .tnXWPair{display:flex;flex-direction:row;align-self:center;width:9.75%;pointer-events:none}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnXWPair.tnXW_melee{margin-right:auto}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnXWPair.tnXW_ranged{margin-left:auto}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnXWPair .equipmentSlot.tnXWSlot{width:100%;margin:0}" +
            ".tnXWSlot .box .content .svgContainer{padding:6%}" +
            ".tnXWSlot .svgContainer.tnXWPlus{display:flex;align-items:center;justify-content:center;font-size:1.4em;opacity:.45}" +
            "#tn-xw-picker{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:inherit}" +
            "#tn-xw-picker .tnxw-box{background:#16181d;color:#e4e6eb;border:1px solid #3a3f4b;border-radius:10px;padding:12px;width:min(420px,92vw);max-height:86vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.6)}" +
            "#tn-xw-picker .tnxw-head{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:1.1em;margin-bottom:8px}" +
            "#tn-xw-picker .tnxw-x{background:none;border:none;color:#e4e6eb;font-size:1.4em;cursor:pointer}" +
            "#tn-xw-picker .tnxw-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#20232a;color:#e4e6eb;border:1px solid #2f3440;border-radius:8px;padding:6px 8px;margin:4px 0;cursor:pointer}" +
            "#tn-xw-picker .tnxw-row:hover{background:#2a2e37}" +
            "#tn-xw-picker .tnxw-icon{width:36px;height:36px;flex:0 0 36px;color:#9fd0ff;display:flex;align-items:center;justify-content:center}" +
            "#tn-xw-picker .tnxw-icon svg{width:100%;height:100%}" +
            "#tn-xw-picker .tnxw-now,#tn-xw-picker .tnxw-none,#tn-xw-picker .tnxw-foot{opacity:.8;font-size:.9em;margin:4px 0 6px}" +
            "#tn-xw-picker .tnxw-msg{color:#ffb4a8;font-size:.9em;margin-top:6px}";
        (document.head || document.documentElement).appendChild(st);
    }

    // ---------------------------------------------------------------------------
    // TN Mod Settings page
    // ---------------------------------------------------------------------------
    var lastMsg = "";
    function listText() {
        var d = data(), out = [];
        ["melee", "ranged"].forEach(function (kind) {
            idx().forEach(function (i) {
                var o = d[KINDS[kind].key][i];
                if (o) { var it = itemFrom(o); out.push("Extra " + KINDS[kind].label + (SLOTS > 1 ? " " + (i + 1) : "") + ": " + (it ? nameOf(it) : "a weapon")); }
            });
        });
        return out.length ? out.join("\n") : "Both extra slots are empty.";
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var d = data();
        var html = "With four arms (the Four Arms perk from the four-arms pill), Steele gets one extra Melee box beside the Melee slot and one extra Ranged box beside the Ranged slot in the inventory's Current Equipment panel. Tap a box to put a weapon in it. Without four arms the boxes don't show, and weapons in them go back to your inventory.";
        html += MK.status("Four arms now: " + (hasFourArms() ? "Yes" : "No") + "<br>" + MK.text(esc(listText())));
        html += MK.check("strikes", d.opts.strikes, "Extra strikes", d.opts.strikes ? "A filled box strikes once more right after your own melee attack or shot." : "The extra weapons are only carried; they don't strike in fights.");
        html += MK.heading("Before removing this mod") + "Use Put weapons back so the weapons in the extra boxes return to your inventory." + (lastMsg ? "<br><br>" + esc(lastMsg) : (lastNote ? "<br><br>" + esc(lastNote) : ""));
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "strikes") { var d = data(); d.opts.strikes = !!v; save(); lastMsg = ""; }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var d = data();
        var html = "With four arms (the Four Arms perk from the four-arms pill), Steele gets one extra Melee box beside the Melee slot and one extra Ranged box beside the Ranged slot in the inventory's Current Equipment panel. Tap a box to put a weapon in it. Without four arms the boxes don't show, and weapons in them go back to your inventory." +
            "\n\nFour arms now: " + (hasFourArms() ? "Yes" : "No") + "\n" + esc(listText()) +
            "\n\n<b>Extra strikes: " + (d.opts.strikes ? "On" : "Off") + "</b>\n" + (d.opts.strikes ? "A filled box strikes once more right after your own melee attack or shot." : "The extra weapons are only carried; they don't strike in fights.") +
            "\n\nBefore removing this mod, use Put weapons back so the weapons in the extra boxes return to your inventory." + (lastMsg ? "\n\n" + esc(lastMsg) : (lastNote ? "\n\n" + esc(lastNote) : ""));
        html += '<button type="button" data-mod-act="strikes">Extra strikes: ' + (d.opts.strikes ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="back">Put weapons back</button>';
        return html;
    }
    function registerMenu() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "One extra melee and one extra ranged slot beside Steele's weapon slots once Steele has four arms. A filled slot strikes once more after your own attack.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                var d = data();
                if (act === "strikes") { d.opts.strikes = !d.opts.strikes; save(); lastMsg = ""; return true; }
                if (act === "back") {
                    var r = returnAll();
                    lastMsg = r.back + " weapon" + (r.back === 1 ? "" : "s") + " went back to your inventory." + (r.stuck ? " " + r.stuck + " didn’t fit; make room and try again." : "");
                    P(function () { if (activePanel) activePanel.forceUpdate(); });
                    return true;
                }
                return false;
            }
        });
        return true;
    }

    // ---------------------------------------------------------------------------
    // Start-up. Arms are checked again after every save load.
    // ---------------------------------------------------------------------------
    function hookLoad() {
        var g = window.game;
        if (!g || typeof g.loadGame !== "function") return false;
        if (g.loadGame.__tnExtraW) return true;
        var orig = g.loadGame;
        var w = function () {
            var res = orig.apply(this, arguments);
            setTimeout(function () { P(returnSpill); P(checkArms); }, 3000);
            return res;
        };
        w.__tnExtraW = true;
        g.loadGame = w;
        return true;
    }
    var done = { combat: false, mod: false, load: false };
    function installStep() {
        if (!done.combat) done.combat = !!P(hookCombat, false);
        if (!done.mod) done.mod = !!P(registerMenu, false);
        if (!done.load) done.load = !!P(hookLoad, false);
        P(addCss);
        return done.combat && done.load && (done.mod || window.tnModMenuActive === false);
    }
    (function loop(tries) {
        if (installStep()) { dbg("Extra Weapon Slots ready"); return; }
        if (tries < 240) setTimeout(function () { loop(tries + 1); }, 500);
        else dbg("Extra Weapon Slots: some parts didn't load " + JSON.stringify(done));
    })(0);

    window.tnExtraWeapons = {
        data: data, save: save, hasFourArms: hasFourArms, equip: equip, unequip: unequip, returnAll: returnAll,
        checkArms: checkArms, extraStrikes: extraStrikes, hookCombat: hookCombat, openPicker: openPicker, closePicker: closePicker,
        stored: stored, pageHtml: pageHtml, installed: function () { return done; }
    };
})();
