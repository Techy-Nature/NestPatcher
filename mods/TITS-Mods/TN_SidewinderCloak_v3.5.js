/* TN Sidewinder Cloak for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Needs TN_SidewinderCloak_v3.5.mod (the hooks in the Fly menu and
   in the flight itself).

   While Steele flies the Sidewinder, the ship's Fly menu (Choose Destination) has a Cloak button
   (slot 6): "Cloak: OFF" / "Cloak: ON". It stays on for later flights until you switch it off.
   - The game rolls 1 in 10 on each flight (not to Tavros) for a hostile ship. With the cloak on,
     that ship is picked the same way, then has to find you: a ship whose sensors AND systems are
     both at the "sees through" level (50 by default) finds you as usual. Every other ship only
     finds you on a slip (1 in 50 by default); otherwise it drifts past and you fly on.
   - Rescue requests and distress calls (Fall of the Phoenix, Kiro, the Ice Queen, Kashima, the
     Event Whorizon and the rest of the game's travel messages) are rolled after this, exactly as
     the game does, so they still come in while cloaked. A ship that drifts past never takes a
     message's place.
   - Hunt still finds pirates: hunting means you go looking for them. Scripted fights (the first
     Pyrotech attack on Tarkus and the like) and Paige's navigation are left alone.
   - Ships in 0.9.169 random encounters (sensors / systems): Gabilani pirate Gruss 10/40, Slyveren
     Star Viper 50/35, Cyberpunk K7 55/75, Jumper Interceptor Ova'LEK 60/20, Dahnahys' Crimson
     Tide 60/20, the space leviathan 55/35, the Pyrotech Z7 20/15. Tyros' race has no ship stats.
     At the default level only the Cyberpunk K7 sees through. Stats are read from the game when
     it can make the ship, so a game update that changes them is picked up.
   Settings: Options > TN Mod Settings (Android Mods) > "Sidewinder Cloak": on/off, the sees-
   through level, the slip chance, the ship list, and the cloak's state in this save.
   The cloak's state is saved in the save (flag TN_SIDEWINDER_CLOAK). Turning the mod off turns
   the cloak off; removing the mod leaves only that flag, which nothing reads. */
(function () {
    "use strict";
    if (window.tnSidewinderCloak && window.tnSidewinderCloak.version) return;

    var MOD_ID = "tn-sidewinder-cloak";
    var NAME = "Sidewinder Cloak";
    var STORE = "tn.sidewinderCloak.v1";
    var FLAG = "TN_SIDEWINDER_CLOAK";
    var LEVELS = [30, 40, 50, 60, 70, 80];
    var SLIPS = [[0, "Never"], [100, "1 in 100"], [50, "1 in 50"], [20, "1 in 20"], [10, "1 in 10"]];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [SidewinderCloak] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SidewinderCloak] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }

    /* ---------- Settings (this device) ---------- */
    var settings = { level: 50, slip: 50 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (LEVELS.indexOf(Number(raw.level)) >= 0) settings.level = Number(raw.level);
        if (SLIPS.some(function (s) { return s[0] === Number(raw.slip); })) settings.slip = Number(raw.slip);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- The ship ---------- */
    function isSidewinder() { return P(function () { return window.pc_ship.getClassName() === "Sidewinder"; }, false); }
    function cloakFlag() { return P(function () { return flags[FLAG] === 1; }, false); }
    function setCloak(on) { if (!window.flags) return; if (on) flags[FLAG] = 1; else delete flags[FLAG]; }
    // The cloak works only with the mod on, while flying the Sidewinder.
    function cloaked() { return modOn() && isSidewinder() && cloakFlag(); }

    /* ---------- Enemy ships ----------
       Each random encounter the game can pick (window.<fn>) and the ship class it fights.
       Fallback stats are 0.9.169's, used when the class can't be made. */
    var SHIPS = [
        { fn: "encounterGabilaniPirate", cls: "GobassGruss", name: "Gabilani pirate (Gruss)", sensors: 10, systems: 40 },
        { fn: "encounterSlyverenPirate", cls: "SlyverenKihaCorpSpearheadSS", name: "Slyveren pirate (Star Viper)", sensors: 50, systems: 35 },
        { fn: "cyberpunkRandoSpaceBattle", cls: "CyberdaleK7", name: "Cyberpunk pirate (K7)", sensors: 55, systems: 75 },
        { fn: "jumperInterceptorEncounter", cls: "JumperInterceptorOvalek", name: "Jumper Interceptor (Ova'LEK)", sensors: 60, systems: 20 },
        { fn: "dahnahysEncounter", cls: "CrimsomTide", name: "Dahnahys (Crimson Tide)", sensors: 60, systems: 20 },
        { fn: "leviathanShipBattleEncounter", cls: "SpaceLeviathan", name: "Space leviathan", sensors: 55, systems: 35 },
        { fn: "encounterPyrotechZ7", cls: "Pyrotech", name: "Pyrotech (modified Z7)", sensors: 20, systems: 15 },
        { fn: "tyrosEncounter", cls: null, name: "Tyros (space race)", sensors: null, systems: null }
    ];
    var statCache = {};
    function shipStats(s) {
        if (statCache[s.fn]) return statCache[s.fn];
        var st = { sensors: s.sensors, systems: s.systems, live: false };
        if (s.cls) P(function () {
            var C = window.Serialization && window.Serialization.RegisteredClasses && window.Serialization.RegisteredClasses[s.cls];
            if (!C) return;
            var o = new C();
            var se = Number(o.sensors()), sy = Number(o.systems());
            if (!isNaN(se) && !isNaN(sy)) { st.sensors = se; st.systems = sy; st.live = true; }
        });
        statCache[s.fn] = st;
        return st;
    }
    function shipFor(fn) {
        for (var i = 0; i < SHIPS.length; i++) if (P(function () { return window[SHIPS[i].fn]; }) === fn) return SHIPS[i];
        return null;
    }
    // A ship sees through the cloak when its sensors and systems are both at the level.
    function seesThrough(ship) {
        if (!ship) return false;
        var st = shipStats(ship);
        return st.sensors != null && st.systems != null && st.sensors >= settings.level && st.systems >= settings.level;
    }

    /* ---------- Hooks ---------- */
    var lastDodged = null;
    var stats = { rolls: 0, detected: 0, slipped: 0, dodged: 0 };

    // Called by the .mod on the game's 1-in-10 roll, with the game's encounter list.
    // null = no cloak, the game rolls as usual. A function = this ship found you.
    // false = no one found you; the flight goes on to the game's travel messages.
    function cloakRoll(list) {
        if (!cloaked()) return null;
        if (!list || !list.length) return null;
        var pickFn = P(function () { return weightedRand(list); }, null);
        if (typeof pickFn !== "function") return null;
        var ship = shipFor(pickFn);
        stats.rolls++;
        if (seesThrough(ship)) { stats.detected++; dbg((ship ? ship.name : "?") + " saw through the cloak"); return pickFn; }
        if (settings.slip > 0 && rnd(settings.slip) === 0) { stats.slipped++; dbg((ship ? ship.name : "?") + " caught a slip in the cloak"); return pickFn; }
        stats.dodged++;
        lastDodged = ship || { name: "a ship" };
        dbg((ship ? ship.name : "unknown ship") + " drifted past the cloak");
        return false;
    }

    // Called by the .mod at the start of the arrival text. One line, only after a ship was dodged.
    function travelLine() {
        if (!lastDodged) return;
        var ship = lastDodged;
        lastDodged = null;
        P(function () {
            var who = ship.fn === "leviathanShipBattleEncounter" ? "Something vast and slow" : ship.fn === "tyrosEncounter" ? "A familiar racing ship" : "A ship";
            output("Halfway through the trip, the Sidewinder’s scanners mark a contact running across your path. " + who + " sweeps the space you’re crossing, lingers a moment, and moves on: your cloak held. You keep it quiet until the signal fades, then carry on.\n\n");
        });
    }

    // Called by the .mod in the Fly menu.
    function flyButton(slot) {
        if (!modOn() || !isSidewinder()) return;
        var on = cloakFlag();
        addButton(slot, on ? "Cloak: ON" : "Cloak: OFF", toggle, "Cloak",
            on ? "The Sidewinder’s cloak is on. Most ships won’t find you on your way; ones with high sensors and high systems still can. Turn it off."
               : "Turn on the Sidewinder’s cloak, so most ships won’t find you on your way. Ships with high sensors and high systems still can. Rescue and distress messages still come in.");
        if (on) output("\n\n<b>Your cloak is on.</b> The Sidewinder’s hull reads as empty space to most scanners.");
    }
    function toggle() {
        var on = !cloakFlag();
        setCloak(on);
        dbg("cloak " + (on ? "on" : "off"));
        P(function () { window.flyMenu(); });
        P(function () {
            output("\n\n" + (on
                ? "You bring the cloak up. The lights on the bridge dim as the Sidewinder bends what scanners see around its hull."
                : "You drop the cloak, and the Sidewinder shows up on every scanner around again."));
        });
    }

    /* ---------- Settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk != null) { if (buf.length) { o += MK.text(buf.join("\n")); buf = []; } o += x.mk; }
            else buf.push(x);
        });
        if (buf.length) o += MK.text(buf.join("\n"));
        return MK.page(o);
    }
    function shipLines() {
        return SHIPS.map(function (s) {
            var st = shipStats(s);
            if (st.sensors == null) return "<b>" + s.name + ":</b> no ship stats, never sees through";
            return "<b>" + s.name + ":</b> sensors " + st.sensors + ", systems " + st.systems + ", " + (seesThrough(s) ? "sees through" : "doesn’t see through");
        }).join("\n");
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("A Cloak button in the ship’s Fly menu while Steele flies the Sidewinder. Cloaked, a hostile ship only finds you if its sensors and systems are both high; other ships only on a slip. Rescue and distress messages still come in. Hunt still finds pirates.");
        if (window.flags && window.pc_ship) {
            var me = P(function () { return "sensors " + pc_ship.sensors() + ", systems " + pc_ship.systems(); }, "");
            L.push("<b>This save:</b> " + (isSidewinder() ? "flying the Sidewinder (" + me + ")" : "not flying the Sidewinder, so no Cloak button") + ". Cloak " + (cloakFlag() ? "on" : "off") + "." + (cloakFlag() ? "<button data-mod-act=\"off\">Turn Cloak Off</button>" : ""));
        }
        if (MK) {
            L.push({ mk: MK.choose("level", "<b>Ships that see through</b>", LEVELS.map(function (n) { return [String(n), "Sensors and systems " + n + "+"]; }), String(settings.level), "Both have to be at this level. At 50, only the Cyberpunk K7 sees through.") });
            L.push({ mk: MK.choose("slip", "<b>Other ships find you</b>", SLIPS.map(function (s) { return [String(s[0]), s[1]]; }), String(settings.slip), "How often a ship that can’t see through still finds you, out of the flights it would have found you uncloaked.") });
        } else {
            L.push("<b>Ships that see through:</b> sensors and systems " + settings.level + "+<button data-mod-act=\"level\">Change</button>");
            L.push("<b>Other ships find you:</b> " + SLIPS.filter(function (s) { return s[0] === settings.slip; })[0][1] + "<button data-mod-act=\"slip\">Change</button>");
        }
        L.push("<b>Ships:</b>\n" + shipLines());
        if (stats.rolls) L.push("<b>Since the game loaded:</b> " + stats.rolls + " ship" + (stats.rolls === 1 ? "" : "s") + " looked, " + stats.detected + " saw through, " + stats.slipped + " caught a slip, " + stats.dodged + " drifted past.");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
            var n = Number(v);
            if (key === "level" && LEVELS.indexOf(n) >= 0) { settings.level = n; saveSettings(); }
            if (key === "slip" && SLIPS.some(function (s) { return s[0] === n; })) { settings.slip = n; saveSettings(); }
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function onAct(act) {
        if (act === "off") setCloak(false);
        if (act === "level") { settings.level = LEVELS[(LEVELS.indexOf(settings.level) + 1) % LEVELS.length]; saveSettings(); }
        if (act === "slip") {
            var i = 0; SLIPS.forEach(function (s, j) { if (s[0] === settings.slip) i = j; });
            settings.slip = SLIPS[(i + 1) % SLIPS.length][0]; saveSettings();
        }
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "A Cloak button in the Sidewinder’s Fly menu. Cloaked, only ships with high sensors and high systems find you on the way; rescue and distress messages still come in. Off = no button and no cloak.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnCloakFlyButton = function (slot) { P(function () { flyButton(slot); }); };
    window.tnCloakRoll = function (list) { return P(function () { return cloakRoll(list); }, null); };
    window.tnCloakTravel = function () { P(travelLine); };
    window.tnSidewinderCloak = {
        version: "3.5",
        cloaked: cloaked,
        setCloak: setCloak,
        _test: { settings: settings, SHIPS: SHIPS, shipStats: shipStats, seesThrough: seesThrough, shipFor: shipFor, cloakRoll: cloakRoll, pageHtml: pageHtml, onAct: onAct, stats: stats, toggle: toggle, register: register, saveSettings: saveSettings }
    };

    // The mod menu may load after this file: try for up to a minute, then stop.
    var tries = 0;
    function boot() { if (!register() && tries++ < 120) setTimeout(boot, 500); }
    boot();
    dbg("loaded");
})();
