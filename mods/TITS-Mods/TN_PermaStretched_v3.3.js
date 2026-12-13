/* TN Perma-Stretched for Trials in Tainted Space (Modv3.3, checked against 0.9.170).
   Overdoing Easy Fit cream makes your stretching stick.

   - How to get it: apply 6 jars of Easy Fit cream to the same kind of hole within 4 hours
     (game time). Doses only count toward the hole they went on:
       6 on your pussy (or tail cunt)  ->  Perma-Stretched Hole   (your pussies)
       6 on your ass                   ->  Perma-Stretched Star   (your asshole)
       both                            ->  the two merge into one Perma-Stretched perk (all of them)
     The 4th and 5th dose warn you that your holes are starting to hold on to the cream.
     Every Easy Fit application counts, including the ones a scene gives you (Ellie's on
     New Texas uses two).
   - The jar's own description now says so, so players who want it know where to find it.
   - What the perk does to the holes it covers:
       * 20% more capacity.
       * Stretching wears off at half the speed (the game's own recovery timers, halved).
       * Every time one of them gets stretched (the game's own stretch, when something too big
         goes in), half a step of that stretch stays for good: the hole's minimum looseness
         goes up by 0.5 (never past how loose it is right now, or the game's max of 5). It stacks,
         so the bigger the things you keep taking, the looser you stay. The event log says so.
   - Settings (Android Mods / TN Mod Settings > "Perma-Stretched"): your doses in the last 4 hours,
     which perk you have, how much looseness each hole has locked in, and "Remove the perk",
     which takes the perk away and gives back the looseness it locked in (use it before you
     remove this mod, or the perk and the locked-in looseness stay in your save doing nothing
     more).
   - Turned off (Android switch): no dose counting, no effects, and the jar's warning goes away.
     Your perk and what it locked in stay in the save.
   - Flags: TN_PS_VDOSES / TN_PS_ADOSES (dose times in game minutes, "," between them),
     TN_PS_LOCKED (looseness locked in per hole, "a:1.5;v0:0.5").

   No .mod file: everything hooks in at runtime. */
(function () {
    "use strict";
    if (window.tnPermaStretched) return;

    var MOD_ID = "TN_PermaStretched";
    var NAME = "Perma-Stretched";
    var PERK_HOLE = "Perma-Stretched Hole";
    var PERK_STAR = "Perma-Stretched Star";
    var PERK_BOTH = "Perma-Stretched";
    var DOSES = 6;
    var WINDOW = 240;           // game minutes
    var CAPACITY = 1.2;
    var RECOVERY = 0.5;         // share of the normal recovery speed
    var LOCK_STEP = 0.5;        // minimum looseness gained per stretch
    var MAX_LOOSE = 5;

    var TIP_HOLE = "Your pussies hold on to every stretch. They take 20% more, recover from stretching at half speed, and each time one gets stretched, half of that stretch stays for good.";
    var TIP_STAR = "Your asshole holds on to every stretch. It takes 20% more, recovers from stretching at half speed, and each time it gets stretched, half of that stretch stays for good.";
    var TIP_BOTH = "Your pussies and asshole hold on to every stretch. They take 20% more, recover from stretching at half speed, and each time one gets stretched, half of that stretch stays for good.";
    var WARNING = "\n\n<b>Warning:</b> do not exceed the recommended dose. Six or more applications to the same orifice within four hours may make stretching permanent. <i>(Perma-Stretched perk.)</i>";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [PermaStretched] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[PermaStretched] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function has(c, name) { return P(function () { return !!c.hasPerk(name); }, false); }

    // ---------------------------------------------------------------------------
    // Which holes the perk covers
    // ---------------------------------------------------------------------------
    function coversPussy(c) { return has(c, PERK_BOTH) || has(c, PERK_HOLE); }
    function coversAss(c) { return has(c, PERK_BOTH) || has(c, PERK_STAR); }
    function perkName(c) {
        if (has(c, PERK_BOTH)) return PERK_BOTH;
        if (has(c, PERK_HOLE)) return PERK_HOLE;
        if (has(c, PERK_STAR)) return PERK_STAR;
        return "";
    }
    function active(c, ass) { return c === PC() && modOn() && (ass ? coversAss(c) : coversPussy(c)); }

    // ---------------------------------------------------------------------------
    // Looseness locked in, per hole ("a" = ass, "v0".."vN" = pussies)
    // ---------------------------------------------------------------------------
    function readLocked() {
        var out = {};
        String(F().TN_PS_LOCKED || "").split(";").forEach(function (part) {
            var bits = part.split(":");
            var v = parseFloat(bits[1]);
            if (bits[0] && isFinite(v) && v > 0) out[bits[0]] = v;
        });
        return out;
    }
    function writeLocked(map) {
        var parts = Object.keys(map).filter(function (k) { return map[k] > 0; })
            .map(function (k) { return k + ":" + Math.round(map[k] * 1000) / 1000; });
        if (parts.length) F().TN_PS_LOCKED = parts.join(";");
        else delete F().TN_PS_LOCKED;
    }

    // ---------------------------------------------------------------------------
    // Doses
    // ---------------------------------------------------------------------------
    function doseKey(ass) { return ass ? "TN_PS_ADOSES" : "TN_PS_VDOSES"; }
    function readDoses(ass) {
        var t = now();
        return String(F()[doseKey(ass)] || "").split(",").map(Number)
            .filter(function (v) { return isFinite(v) && v > 0 && t - v <= WINDOW && v <= t; });
    }
    function writeDoses(ass, list) {
        if (list.length) F()[doseKey(ass)] = list.join(",");
        else delete F()[doseKey(ass)];
    }

    var inItemUse = false;
    function say(text) {
        if (inItemUse) P(function () { window.output(text); });
        else P(function () { window.AddLogEvent(text.replace(/^\n+/, ""), "passive"); });
    }

    function grant(c, ass) {
        var hadHole = has(c, PERK_HOLE), hadStar = has(c, PERK_STAR);
        var merge = (ass && hadHole) || (!ass && hadStar);
        if (merge) {
            P(function () { c.removePerk(PERK_HOLE); });
            P(function () { c.removePerk(PERK_STAR); });
            c.createPerk(PERK_BOTH, 0, 0, 0, 0, TIP_BOTH);
            say("\n\nThe tingle settles in deep and stays there. Your " + (ass ? "asshole" : "pussy") + " has learned the same trick the rest of you already knows: nothing that stretches it ever quite lets go again." +
                "\n\n(<b>Perk Gained: " + PERK_BOTH + "</b> - " + TIP_BOTH + " It replaces " + PERK_HOLE + " and " + PERK_STAR + ".)");
        } else if (ass) {
            c.createPerk(PERK_STAR, 0, 0, 0, 0, TIP_STAR);
            say("\n\nThe tingle in your [pc.asshole] settles in deep and stays there. That was one jar too many: the cream has soaked all the way through, and you just know nothing that stretches you there will ever quite let go again." +
                "\n\n(<b>Perk Gained: " + PERK_STAR + "</b> - " + TIP_STAR + ")");
        } else {
            c.createPerk(PERK_HOLE, 0, 0, 0, 0, TIP_HOLE);
            say("\n\nThe tingle in your [pc.vaginas] settles in deep and stays there. That was one jar too many: the cream has soaked all the way through, and you just know nothing that stretches you there will ever quite let go again." +
                "\n\n(<b>Perk Gained: " + PERK_HOLE + "</b> - " + TIP_HOLE + ")");
        }
        dbg("granted " + perkName(c));
    }

    function addDose(c, target) {
        if (!modOn() || !c || c !== PC()) return;
        var ass = target === 3;
        if (!(target >= 0 || target === -2)) return;
        if (ass ? coversAss(c) : coversPussy(c)) return;
        var list = readDoses(ass);
        list.push(now());
        writeDoses(ass, list);
        if (list.length >= DOSES) {
            writeDoses(ass, []);
            grant(c, ass);
        } else if (list.length === DOSES - 2) {
            say("\n\nThe cream doesn’t fade the way it should. A stubborn tingle lingers in your " + (ass ? "[pc.asshole]" : "[pc.vaginas]") + ", like it’s soaking in instead of wearing off. Maybe ease off the jars for a few hours?");
        } else if (list.length === DOSES - 1) {
            say("\n\nThat tingle is still there, deeper now. Your " + (ass ? "[pc.asshole] feels" : "[pc.vaginas] feel") + " like " + (ass ? "it’s" : "they’re") + " one more jar away from staying this way.");
        }
    }

    // ---------------------------------------------------------------------------
    // Easy Fit hooks: count every application, and add the warning to the jar
    // ---------------------------------------------------------------------------
    function classes() { return P(function () { return window.Serialization.RegisteredClasses; }, null); }
    function easyFit() { var c = classes(); return c && typeof c.EasyFit === "function" ? c.EasyFit : null; }

    function hookEasyFit() {
        var C = easyFit();
        if (!C) return false;
        if (C.__tnPs) return true;
        var origApply = C.ItemTargetChoice;
        if (typeof origApply !== "function") return false;
        C.ItemTargetChoice = function (c, target) {
            var r = origApply.apply(this, arguments);
            try { addDose(c, target); } catch (err) { dbg("dose failed: " + (err && err.message || err)); }
            return r;
        };
        var proto = C.prototype;
        var origUse = proto.useItemTargetChoice;
        if (typeof origUse === "function") {
            proto.useItemTargetChoice = function () {
                inItemUse = true;
                try { return origUse.apply(this, arguments); }
                finally { inItemUse = false; }
            };
        }
        // The jar's description: the game sets this.tooltip in the constructor. An accessor on
        // the prototype catches that, so every jar (new, bought or loaded) shows the warning
        // while the mod is on.
        if (!Object.prototype.hasOwnProperty.call(proto, "tooltip")) {
            Object.defineProperty(proto, "tooltip", {
                configurable: true,
                get: function () { var base = this.__tnPsTip || ""; return modOn() && base ? base + WARNING : base; },
                set: function (v) { this.__tnPsTip = String(v || "").split(WARNING).join(""); }
            });
        }
        P(function () {
            var probe = new C();
            var names = window.tnPsNames;
            if (names) names.addTooltip(probe.shortName, probe.tooltip);
        });
        // Jars made before the hook (already in the inventory) keep their own tooltip: move it over.
        fixJars();
        C.__tnPs = true;
        dbg("Easy Fit hooked");
        return true;
    }
    function fixJars() {
        var C = easyFit();
        if (!C) return;
        var lists = [];
        P(function () { lists.push(PC().inventory.storage); });
        P(function () { lists.push(PC().inventory.shipStorage || []); });
        lists.forEach(function (arr) {
            (arr || []).forEach(function (it) {
                if (!(it instanceof C) || !Object.prototype.hasOwnProperty.call(it, "tooltip")) return;
                var base = it.tooltip; delete it.tooltip; it.tooltip = base;
            });
        });
    }

    // ---------------------------------------------------------------------------
    // Player hooks: capacity, recovery, and the stretch that stays. The game gives each Steele
    // its own copy of these methods, so every new Steele (a loaded save, a new game) gets hooked.
    // ---------------------------------------------------------------------------
    var hookedPc = null;
    function ownerOf(obj, key) {
        var p = obj;
        while (p && !Object.prototype.hasOwnProperty.call(p, key)) p = Object.getPrototypeOf(p);
        return p || null;
    }
    function wrap(pc, key, make) {
        var owner = ownerOf(pc, key);
        if (!owner || typeof owner[key] !== "function") return false;
        if (owner[key].__tnPs) return true;
        var w = make(owner[key]);
        w.__tnPs = true;
        owner[key] = w;
        return true;
    }
    function trueDoll(c) { return has(c, "True Doll") ? 24 : 1; }

    function lockIn(c, idx) {
        var ass = idx < 0;
        var hole = ass ? c.ass : c.vaginas[idx];
        if (!hole) return;
        var room = Math.min(hole.loosenessRaw, MAX_LOOSE) - hole.minLooseness;
        var add = Math.min(LOCK_STEP, room);
        if (!(add > 0)) return;
        hole.minLooseness = Math.round((hole.minLooseness + add) * 1000) / 1000;
        var locked = readLocked(), key = ass ? "a" : "v" + idx;
        locked[key] = (locked[key] || 0) + add;
        writeLocked(locked);
        var name = P(function () { return ass ? c.assholeDescript() : c.vaginaDescript(idx); }, ass ? "asshole" : "pussy");
        P(function () {
            window.AddLogEvent("<b>Your " + (!ass && c.vaginas.length > 1 ? P(function () { return window.tnPsOrdinal(idx + 1) + " "; }, "") : "") + name +
                " keeps some of that stretch for good.</b> <i>(" + perkName(c) + ")</i>", "passive");
        });
        dbg("locked in " + add + " on " + key + " (min now " + hole.minLooseness + ")");
    }

    function hook() {
        var pc = PC();
        if (!pc || typeof pc.holeChange !== "function" || typeof pc.updateVaginaStretch !== "function") return false;
        if (pc === hookedPc) return true;
        var ok = true;
        ok = wrap(pc, "vaginalCapacity", function (orig) {
            return function () {
                var v = orig.apply(this, arguments);
                return active(this, false) && typeof v === "number" ? v * CAPACITY : v;
            };
        }) && ok;
        ok = wrap(pc, "analCapacity", function (orig) {
            return function () {
                var v = orig.apply(this, arguments);
                return active(this, true) && typeof v === "number" ? v * CAPACITY : v;
            };
        }) && ok;
        ok = wrap(pc, "holeChange", function (orig) {
            return function (idx) {
                var c = this, ass = idx === -1;
                var hole = P(function () { return ass ? c.ass : c.vaginas[idx]; }, null);
                var before = hole ? hole.loosenessRaw : null;
                var r = orig.apply(this, arguments);
                try {
                    if (hole && active(c, ass) && hole.loosenessRaw > before) lockIn(c, ass ? -1 : idx);
                } catch (err) { dbg("lock-in failed: " + (err && err.message || err)); }
                return r;
            };
        }) && ok;
        // Recovery: the game adds the hours passed to each stretched hole's shrinkCounter and
        // tightens it once the counter is high enough. Taking half of that back first halves
        // the speed.
        ok = wrap(pc, "updateVaginaStretch", function (orig) {
            return function (mins) {
                var c = this;
                try {
                    if (active(c, false)) {
                        var hours = (window.game.gamestate.minutes + mins) / 60;
                        if (hours >= 1) c.vaginas.forEach(function (v) {
                            if (v.loosenessRaw > v.minLooseness) v.shrinkCounter -= hours * trueDoll(c) * (1 - RECOVERY);
                        });
                    }
                } catch (err) { dbg("recovery failed: " + (err && err.message || err)); }
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrap(pc, "updateButtStretch", function (orig) {
            return function (mins) {
                var c = this;
                try {
                    if (active(c, true)) {
                        var hours = (window.game.gamestate.minutes + mins) / 60;
                        if (hours >= 1 && c.ass.loosenessRaw > c.ass.minLooseness) c.ass.shrinkCounter -= hours * trueDoll(c) * (1 - RECOVERY);
                    }
                } catch (err) { dbg("recovery failed: " + (err && err.message || err)); }
                return orig.apply(this, arguments);
            };
        }) && ok;
        if (!ok) return false;
        hookedPc = pc;
        fixJars();
        dbg("hooked the player's holes");
        return true;
    }
    (function waitForPlayer() {
        try { hookEasyFit(); } catch (err) { dbg("Easy Fit hook failed: " + (err && err.message || err)); }
        try { hook(); } catch (err) { dbg("hook failed: " + (err && err.message || err)); }
        setTimeout(waitForPlayer, 1000);
    })();

    // Game helpers (text and tooltip registries) from its own modules, as the other TN mods do.
    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits || window.webpackChunkTiTS || window.webpackChunk;
        if (!chunks) Object.keys(window).some(function (k) { if (/^webpackChunk/.test(k)) { chunks = window[k]; return true; } return false; });
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-perma-stretch-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    (function findHelpers(tries) {
        var req = gameRequire();
        var names = P(function () { return req(18366).g; }, null);
        var text = P(function () { return req(69289).m; }, null);
        if (names && typeof names.addTooltip === "function") window.tnPsNames = names;
        if (text && typeof text.numToOrdinal === "function") window.tnPsOrdinal = function (n) { return text.numToOrdinal(n); };
        if (window.tnPsNames && window.tnPsOrdinal) {
            var C = easyFit();
            if (C) P(function () { var probe = new C(); names.addTooltip(probe.shortName, probe.tooltip); });
            return;
        }
        if (tries < 120) setTimeout(function () { findHelpers(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Removing the perk (settings page)
    // ---------------------------------------------------------------------------
    function removePerk() {
        var c = PC();
        if (!c) return false;
        var locked = readLocked();
        Object.keys(locked).forEach(function (k) {
            var hole = k === "a" ? c.ass : P(function () { return c.vaginas[Number(k.slice(1))]; }, null);
            if (!hole) return;
            hole.minLooseness = Math.max(0, Math.round((hole.minLooseness - locked[k]) * 1000) / 1000);
        });
        writeLocked({});
        [PERK_BOTH, PERK_HOLE, PERK_STAR].forEach(function (n) { P(function () { if (c.hasPerk(n)) c.removePerk(n); }); });
        writeDoses(false, []); writeDoses(true, []);
        dbg("perk removed");
        return true;
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function fmt(n) { return String(Math.round(n * 100) / 100); }
    function pageHtml() {
        var c = PC();
        var html = "Apply " + DOSES + " jars of Easy Fit cream to your pussy within 4 hours for <b>" + PERK_HOLE + "</b>, or to your ass for <b>" + PERK_STAR + "</b>. Both merge into <b>" + PERK_BOTH + "</b>." +
            "\n\nCovered holes take 20% more, recover from stretching at half speed, and keep half a step of looseness for good each time they get stretched.";
        if (!c) return html;
        var name = perkName(c);
        html += "\n\n<b>Your perk: " + (name || "none yet") + "</b>";
        html += "\nEasy Fit doses in the last 4 hours: pussy " + readDoses(false).length + "/" + DOSES + ", ass " + readDoses(true).length + "/" + DOSES;
        var locked = readLocked(), rows = [];
        Object.keys(locked).sort().forEach(function (k) {
            var hole = k === "a" ? c.ass : P(function () { return c.vaginas[Number(k.slice(1))]; }, null);
            rows.push((k === "a" ? "Asshole" : "Pussy " + (Number(k.slice(1)) + 1)) + ": +" + fmt(locked[k]) + " locked in" + (hole ? " (minimum looseness now " + fmt(hole.minLooseness) + ")" : ""));
        });
        if (rows.length) html += "\n\n<b>Locked in</b>\n" + rows.join("\n");
        if (name) {
            html += "\n\n<b>Remove the perk</b>\nTakes " + name + " away and gives back the looseness it locked in. Your holes then tighten up at the normal speed. Use this before you remove the mod.";
            html += '<button type="button" data-mod-act="remove">Remove ' + name + "</button>";
        }
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Six jars of Easy Fit cream on the same hole within 4 hours makes your stretching stick: Perma-Stretched Hole, Star, or both.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "remove") { removePerk(); return true; }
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

    window.tnPermaStretched = {
        on: modOn,
        perk: function () { return perkName(PC()); },
        coversPussy: function () { return coversPussy(PC()); },
        coversAss: function () { return coversAss(PC()); },
        // for testing from the console
        _hook: hook,
        _hookEasyFit: hookEasyFit,
        _doses: readDoses,
        _locked: readLocked,
        _remove: removePerk,
        _page: pageHtml
    };
})();
