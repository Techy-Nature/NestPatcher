/* TN HeatRutCycle for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   v3.3: after you load a second save (or start a new game) in the same session, the
   Sterilex pause and the crew cycles keep working. Before, they stopped until a restart.
   Also v3.3: Steele's rut now starts the way Breeder's Bliss's does, whenever your seed can
   breed (the game's cumQuality). Before, any birth control held it back, so a Synthetic Womb
   set to birth control blocked the rut, and with it the rut scenes like meeting Roxy on Uveto.
   A J'ejune Pharmaceutical pill that gives Steele, or one of your crew, the natural heat and
   rut cycle that the Dreadscale Behemoths on Phaedra have.

   - Where: every J'ejune vending machine (Tavros merchant deck, Flahne's office on Mhen'ga,
     the Myrellion bar, Ellie's shop on New Texas, Uveto) sells the
     "HeatRutCycle pill" (inventory name "HeatRut"), 1,500 credits each.
     Since Modv3.5 (Nest's ask) Lerris's TamaniCorp shop on Tavros and every adult ("XXX")
     vending machine sell it too. Each shop prices it the way it prices the rest of its stock:
     1,500 at the J'ejune machines, 1,800 at Lerris's (her 20% markup) and 1,875 at the XXX
     machines (their 25% markup).
   - Use it from your inventory. Each pack holds a pink pill that starts a cycle and a blue
     one that ends it, so using a pack does one of these:
       Take It        Steele gets the game's own Heat Cycle perk (with a pussy) and/or Rut Cycle
                      perk (with a cock), the same perks the behemoth crystal gives, and goes
                      into heat and/or rut right away. From then on the game runs the cycle:
                      a 3-day heat every 20 days and a 3-day rut every 24 days (Behemoth pace,
                      the default; Monthly and Weekly are in the settings). No heat while every
                      womb is full, and a heat that comes while you're still in heat deepens it,
                      exactly as the game does it for the behemoth perks.
       Give <name>    (aboard your ship) gives it to a crew member with a pussy and/or a cock.
                      They go into heat/rut now and then on the same schedule. Their heat is the
                      game's own "Heat" status, so it raises their fertility wherever the game
                      checks it (your chance of knocking them up); their rut is the game's own
                      "Rut" status, which raises their virility (their chance of knocking you up).
                      The event log tells you when it starts and ends.
                      Not offered to Bess-13 / Ben-14 (a robot) or Gianna (a grown AI).
       Stop Mine / Stop <name>  takes the blue pill: the cycle and any heat or rut it caused end.
   - Sterilex: in the base game, a Sterilex dose makes the behemoth Heat Cycle perk vanish for
     good the next day. With "Sterilex pauses the cycle" on (the default), a cycle this pill
     started just waits while Sterilex works (the game's Infertile status), then carries on.
     Your rut half goes by your seed instead of birth control, like Breeder's Bliss: it waits
     while your seed can't breed (Sterilex without Priapin), and a womb implant set to birth
     control doesn't touch it.
     Sterilex still ends a heat or rut you're in, like it always does. Crew on birth control
     skip their heat the same way.
   - Losing your pussy or your cock still ends that half of your cycle, as the game says in the
     perk's own text. Take another pill if you grow one back.
   - Flags: TN_HRC_HEAT / TN_HRC_RUT (1 = Steele's Heat / Rut Cycle perk is the pill's, so the
     Sterilex pause and the pace setting apply to it; this also covers a behemoth perk you
     already had when you took the pill), TN_HRC_TAKEN, TN_HRC_CREW (each crew member's cycle,
     as text: key:nextHeat:heatEnd:nextRut:rutEnd times in game minutes, ";" between them).
   - Settings (Android Mods / TN Mod Settings > "HeatRutCycle", saved on this device): the pace,
     the Sterilex pause, and a list of who's cycling and when the next heat/rut comes.
   - Turned off (Android switch): the shops and vending machines stop selling it, crew cycles stop
     ticking (they pick up again when it's back on), and Steele's perks act as the game wrote
     them. Steele's perks are the game's own, so they also stay if you ever remove this mod.

   No .mod file: the pill joins those shops' stock at runtime, so there's nothing for a
   game update to break. */
(function () {
    "use strict";
    if (window.tnHeatRut) return;

    var MOD_ID = "TN_HeatRutCycle";
    var NAME = "HeatRutCycle";
    var ITEM_CLASS = "TnHeatRutCycle";
    var SHORT = "HeatRut";
    var LONG = "HeatRutCycle pill";
    var PRICE = 1500;
    var STORE = "tn.heatRutCycle.v1";
    var HOUR = 60, DAY = 1440;
    var VENDORS = ["J'ejune", "J’ejune"];
    // Modv3.5, Nest's ask: also the adult ("XXX") vending machines and Lerris's TamaniCorp shop.
    var ADULT_MACHINES = ["XXX"];

    // Behemoth = the game's own numbers for the crystal (createHeatPerk(20, 72), createRutPerk(24, 72)).
    var PACES = {
        behemoth: { label: "Behemoth", heatDays: 20, rutDays: 24, hours: 72, text: "heat every 20 days, rut every 24 days, 3 days each (the Dreadscale Behemoths' own pace)" },
        monthly: { label: "Monthly", heatDays: 28, rutDays: 28, hours: 72, text: "heat and rut every 28 days, 3 days each" },
        weekly: { label: "Weekly", heatDays: 7, rutDays: 7, hours: 48, text: "heat and rut every 7 days, 2 days each" }
    };
    var PACE_ORDER = ["behemoth", "monthly", "weekly"];

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [HeatRutCycle] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[HeatRutCycle] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function out(text) { window.output(text); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { pace: "behemoth", sterilexPause: true };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && PACES[saved.pace]) s.pace = saved.pace;
            if (saved && saved.sterilexPause === false) s.sterilexPause = false;
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }
    function pace() { return PACES[settings.pace] || PACES.behemoth; }

    // ---------------------------------------------------------------------------
    // Steele: the game's own Heat Cycle / Rut Cycle perks
    // ---------------------------------------------------------------------------
    function hasHeatCycle(c) { return P(function () { return !!c.hasPerk("Heat Cycle"); }, false); }
    function hasRutCycle(c) { return P(function () { return !!c.hasPerk("Rut Cycle"); }, false); }
    function pillHeat() { return F().TN_HRC_HEAT === 1 && hasHeatCycle(PC()); }
    function pillRut() { return F().TN_HRC_RUT === 1 && hasRutCycle(PC()); }
    function onBirthControl(c) { return P(function () { return !!c.hasBirthControl(); }, false); }
    function hasPussy(c) { return P(function () { return !!c.hasVagina(); }, false); }
    function hasCock(c) { return P(function () { return !!c.hasCock(); }, false); }
    function anyWombFree(c) {
        return P(function () {
            if (!c.vaginas || !c.vaginas.length) return false;
            for (var i = 0; i < c.vaginas.length; i++) if (!c.isPregnant(i)) return true;
            return false;
        }, true);
    }
    function fertile(c) { return P(function () { return c.fertility() > 0; }, false); }
    function canCum(c) { return P(function () { return c.cumQ() > 0; }, true); }
    // Can Steele's seed breed right now? The same test Breeder's Bliss uses for its rut
    // (cumQuality: 0 on Sterilex without Priapin, Infertile, Firing Blanks and the like).
    // Birth control for the womb (a Synthetic Womb's setting) doesn't change it.
    function virile(c) { return P(function () { return c.cumQuality() > 0; }, true); }
    function onSterilex(c) { return P(function () { return !!c.hasStatusEffect("Infertile"); }, false); }

    // Can this half of the cycle start (or keep going) for Steele? "" = yes, else why not.
    function heatBlock(c) {
        if (!hasPussy(c)) return "no pussy";
        if (!fertile(c) && !(settings.sterilexPause && onBirthControl(c))) return "sterile";
        return "";
    }
    function rutBlock(c) {
        if (!hasCock(c)) return "no cock";
        if (!canCum(c)) return "no cum";
        return "";
    }

    function applyPaceToPerks() {
        var pc = PC(), pz = pace();
        if (!pc) return;
        if (pillHeat()) P(function () {
            var e = pc.getPerkEffect("Heat Cycle");
            e.value2 = pz.heatDays; e.value3 = pz.hours;
            pc.setPerkTooltip("Heat Cycle", "Your body will periodically go into heat once every " + pz.heatDays + " days.");
        });
        if (pillRut()) P(function () {
            var e = pc.getPerkEffect("Rut Cycle");
            e.value2 = pz.rutDays; e.value3 = pz.hours;
            pc.setPerkTooltip("Rut Cycle", "Your body will periodically go into rut once every " + pz.rutDays + " days.");
        });
    }

    // Wrap the player's own perk updates, so a pill cycle waits out Sterilex instead of
    // being lost to it. The game gives each Steele its own copy of these, so every new Steele
    // (a loaded save, a new game) gets hooked again.
    var hookedPc = null;
    function ownerOf(obj, key) {
        var p = obj;
        while (p && !Object.prototype.hasOwnProperty.call(p, key)) p = Object.getPrototypeOf(p);
        return p || null;
    }
    function hook() {
        var pc = PC();
        if (!pc || typeof pc.updateHeatPerk !== "function" || typeof pc.updateRutPerk !== "function") return false;
        if (pc === hookedPc) return true;
        var heatOwner = ownerOf(pc, "updateHeatPerk"), rutOwner = ownerOf(pc, "updateRutPerk"), timeOwner = ownerOf(pc, "processTime");
        if (!heatOwner || !rutOwner || !timeOwner) return false;
        if (heatOwner.updateHeatPerk.__tnHrc) { hookedPc = pc; return true; }
        var origHeat = heatOwner.updateHeatPerk, origRut = rutOwner.updateRutPerk, origTime = timeOwner.processTime;
        var heat = function (days, minutes) {
            if (this === window.pc && modOn() && settings.sterilexPause && F().TN_HRC_HEAT === 1 &&
                hasHeatCycle(this) && hasPussy(this) && onBirthControl(this)) return;   // paused
            return origHeat.apply(this, arguments);
        };
        var rut = function (days, minutes) {
            if (this === window.pc && modOn() && settings.sterilexPause && F().TN_HRC_RUT === 1 &&
                hasRutCycle(this) && hasCock(this) && !virile(this)) return;            // paused
            return origRut.apply(this, arguments);
        };
        var time = function () {
            var r = origTime.apply(this, arguments);
            if (this === window.pc) { try { tickCrew(); } catch (err) { dbg("crew tick failed: " + (err && err.message || err)); } }
            return r;
        };
        heat.__tnHrc = rut.__tnHrc = time.__tnHrc = true;
        heatOwner.updateHeatPerk = heat;
        rutOwner.updateRutPerk = rut;
        if (!origTime.__tnHrc) timeOwner.processTime = time;
        hookedPc = pc;
        dbg("hooked the player's heat/rut cycle and time");
        return true;
    }
    // Checked every second for good: cheap while Steele stays the same.
    (function waitForPlayer() {
        try { hook(); } catch (err) { dbg("hook failed: " + (err && err.message || err)); }
        setTimeout(waitForPlayer, 1000);
    })();

    // ---------------------------------------------------------------------------
    // Crew: a cycle the mod runs, using the game's own Heat and Rut statuses
    // ---------------------------------------------------------------------------
    function chars() { return window.chars || P(function () { return window.game.gamestate.characters; }, {}) || {}; }
    function crewName(c) {
        var n = P(function () { return typeof c.nameDisplay === "function" ? c.nameDisplay() : c.short; }, "") || P(function () { return c.short; }, "");
        n = String(n || "Your crewmate");
        return n.charAt(0).toUpperCase() + n.slice(1);
    }
    function isCrew(c) { return P(function () { return !!(c && c.isCrew && c.isCrew()); }, false); }
    // Crew the pill can't work on, by the game's own chars key: Bess-13 / Ben-14 is a robot
    // (one character, "BESS", whichever body and name you picked) and Gianna is a grown AI.
    var NO_PILL = { BESS: 1, GIANNA: 1 };
    function noPill(key) { return NO_PILL.hasOwnProperty(String(key).toUpperCase()); }
    function crewList() {
        var all = chars(), list = [];
        Object.keys(all).forEach(function (k) {
            var c = all[k];
            if (!c || c === PC() || !isCrew(c)) return;
            if (noPill(k)) return;
            if (!hasPussy(c) && !hasCock(c)) return;
            list.push(k);
        });
        list.sort(function (a, b) { return crewName(all[a]).localeCompare(crewName(all[b])); });
        return list;
    }
    function readCrew() {
        var s = F().TN_HRC_CREW, data = {};
        if (!s) return data;
        String(s).split(";").forEach(function (part) {
            var bits = part.split(":");
            if (bits.length < 5 || !bits[0]) return;
            var n = bits.slice(1).map(Number);
            if (n.some(function (v) { return !isFinite(v); })) return;
            data[bits[0]] = { nh: n[0], he: n[1], nr: n[2], re: n[3] };
        });
        return data;
    }
    function writeCrew(data) {
        var parts = Object.keys(data).map(function (k) {
            var d = data[k];
            return [k, d.nh, d.he, d.nr, d.re].map(function (v) { return typeof v === "number" ? Math.round(v) : v; }).join(":");
        });
        if (parts.length) F().TN_HRC_CREW = parts.join(";");
        else delete F().TN_HRC_CREW;
    }
    function crewCycling(key) { return !!readCrew()[key]; }

    function startCrewHeat(c, d, t) {
        var pz = pace();
        P(function () { if (c.inHeat()) c.extendHeat(pz.hours * HOUR); else c.createHeatStatus(pz.hours * HOUR, 5, 25, 10, 3); });
        d.he = t + pz.hours * HOUR;
    }
    function startCrewRut(c, d, t) {
        var pz = pace();
        P(function () { if (c.inRut()) c.extendRut(pz.hours * HOUR); else c.createRutStatus(pz.hours * HOUR, 5, 25, 1000, 4); });
        d.re = t + pz.hours * HOUR;
    }
    function log(text) { P(function () { window.AddLogEvent(text, "passive"); }); }

    // Called after each of the player's time steps.
    function tickCrew() {
        if (!modOn() || !F().TN_HRC_CREW) return;
        var data = readCrew(), all = chars(), t = now(), pz = pace(), changed = false;
        Object.keys(data).forEach(function (key) {
            var d = data[key], c = all[key];
            // Given the pill before 3.2 left them out: quietly end it (no pack used).
            if (noPill(key)) { endCrew(key, c, data); changed = true; return; }
            if (!c) return;                              // not in this save (yet); keep the data
            var name = crewName(c);
            // Heat ends
            if (d.he > 0 && t >= d.he) {
                d.he = 0; changed = true;
                if (P(function () { return c.inHeat(); }, false)) { P(function () { c.clearHeat(false); }); log(name + "’s heat has passed for now."); }
            }
            if (d.re > 0 && t >= d.re) {
                d.re = 0; changed = true;
                if (P(function () { return c.inRut(); }, false)) { P(function () { c.clearRut(false); }); log(name + "’s rut has calmed down for now."); }
            }
            if (!isCrew(c)) return;                      // away from the ship: the cycle waits
            // Heat starts
            if (d.nh > 0 && t >= d.nh) {
                changed = true;
                if (!hasPussy(c)) { d.nh = 0; log(name + "’s heat cycle has stopped: there’s no pussy left to feel it."); }
                else if (!anyWombFree(c) || !fertile(c)) d.nh = t + DAY;     // pregnant or on birth control: try again tomorrow
                else {
                    startCrewHeat(c, d, t);
                    d.nh = t + pz.heatDays * DAY;
                    log(name + " is flushed and restless, sneaking looks at every crotch aboard. <b>" + name + " is in heat!</b>");
                }
            }
            // Rut starts
            if (d.nr > 0 && t >= d.nr) {
                changed = true;
                if (!hasCock(c)) { d.nr = 0; log(name + "’s rut cycle has stopped: there’s no cock left to drive it."); }
                else {
                    startCrewRut(c, d, t);
                    d.nr = t + pz.rutDays * DAY;
                    log(name + " has been half-hard and pent-up all day, and smells it. <b>" + name + " is in rut!</b>");
                }
            }
            if (!d.nh && !d.nr && !d.he && !d.re) delete data[key];
        });
        if (changed) writeCrew(data);
    }

    // ---------------------------------------------------------------------------
    // The item
    // ---------------------------------------------------------------------------
    function itemClass() { return window.TnHeatRutCycleItem || ensureItem(); }
    function carried() {
        var C = itemClass();
        return C ? P(function () { return PC().inventory.itemQuantity(C); }, 0) : 0;
    }
    function usePack() {
        var inv = P(function () { return PC().inventory; }, null);
        if (!inv) return;
        try { inv.removeItemByClass(itemClass(), 1); }
        catch (err) { try { inv.removeItemByClass(ITEM_CLASS, 1); } catch (e) { dbg("couldn't take the pack: " + (e && e.message || e)); } }
    }

    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-heat-rut-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    function mod(req, id) { return P(function () { return req(id); }, null); }
    function itemParts() {
        // Mod libraries: TN_Items finds the same parts once the game is ready.
        var lib = window.tnItems;
        if (lib && typeof lib.ready === "function" && lib.ready()) return lib.parts();
        var req = gameRequire();
        var reg = window.Serialization || P(function () { return mod(req, 54014).yq; }, null);
        var classes = P(function () { return reg.RegisteredClasses; }, null);
        var Base = P(function () { return mod(req, 95164).Jo; }, null);
        if (typeof Base !== "function" && classes) {
            ["Sterilex", "AmberSeed", "DongDesigner", "Kirkite"].some(function (n) {
                var C = classes[n];
                if (typeof C !== "function") return false;
                Base = Object.getPrototypeOf(C);
                return typeof Base === "function";
            });
        }
        return {
            Base: typeof Base === "function" ? Base : null,
            reg: reg,
            names: P(function () { return mod(req, 18366).g; }, null),
            text: P(function () { return mod(req, 69289).m; }, null)
        };
    }
    var lastError = null;
    function ensureItem() {
        if (window.TnHeatRutCycleItem) return window.TnHeatRutCycleItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] HeatRutCycle item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnHeatRutCycleItem || null;
    }
    var TOOLTIP = "A pastel J’ejune Pharmaceutical blister pack holding two pills: a pink one stamped with a little flame and a blue one stamped with a snowflake. Whenever you look at it for too long, a tiny holo of Milly Bayes pops up: <i>“Why let those big Phaedran Behemoths have all the fun? New HeatRutCycle gives you a natural heat and rut cycle, just like theirs! Take the pink pill to start, and the blue pill whenever you’ve had enough!”</i>\n\nThe small print says the pink pill brings on <b>heat</b> if you have a pussy and <b>rut</b> if you have a cock, right away and then every few weeks, and that Sterilex holds the cycle off for as long as it lasts. It can be shared with a partner aboard your ship. One pack does one person, once.";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnHeatRutCycleItem = existing; return; }
        class TnHeatRutCycle extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a J’ejune HeatRutCycle blister pack";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.addFlag(g.NOT_CONSUMED_BY_DEFAULT);
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returns true: the pack sets up its own buttons. (On false the game clears the menu
            // and puts up a lone Next button, which hid Take It, Give and Stop.)
            useFunction(target) {
                if (!target || P(function () { return target.getClassName(); }, "") !== "PlayerCharacter") {
                    window.clearOutput();
                    out("Better to hand the pack over aboard your ship, where you can explain what it does. (<i>Use it yourself and pick <b>Give</b>.</i>)");
                    window.clearMenu();
                    window.addButton(0, "Next", window.mainGameMenu);
                    return true;
                }
                packMenu(0);
                return true;
            }
        }
        Object.defineProperty(TnHeatRutCycle, "name", { value: ITEM_CLASS });
        new TnHeatRutCycle();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnHeatRutCycle);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnHeatRutCycle);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnHeatRutCycle;
        window.TnHeatRutCycleItem = TnHeatRutCycle;
    }
    // Register at start-up, so saves that hold the pill load it. Tries for about a minute.
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Shops that sell the pill: J'ejune vending machines, the adult ("XXX") vending machines
    // and Lerris's TamaniCorp shop on Tavros (Modv3.5, Nest's ask)
    // ---------------------------------------------------------------------------
    function isTamaniShop(keeper) {
        if (!keeper) return false;
        if (window.lerris && keeper === window.lerris) return true;
        return P(function () { return String(keeper.short) === "Lerris"; }, false);
    }
    function sellsPill(keeper) {
        if (!keeper) return false;
        var race = P(function () { return String(keeper.originalRace || ""); }, "");
        return VENDORS.indexOf(race) >= 0 || ADULT_MACHINES.indexOf(race) >= 0 || isTamaniShop(keeper);
    }
    // True if fn, or any wrapper below it (followed through __tnOriginal), carries this mod's
    // mark. Several mods wrap the same game function and re-check every few seconds; checking
    // only the top one made them wrap each other forever (stack overflow after a long session).
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnHrc")) return true;
        var wrapped = function (opts) {
            try {
                var keeper = opts && opts.shopkeeper;
                if (modOn() && sellsPill(keeper) && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("vending hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnHrc = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    // The game can rebuild its window functions on a new game or a load; keep the hook on.
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnHrc")) hookShop(); }, 5000);

    // ---------------------------------------------------------------------------
    // The pack's menu
    // ---------------------------------------------------------------------------
    function head() {
        window.clearOutput();
        P(function () { window.showName("HEATRUT\nCYCLE"); });
        P(function () { window.clearBust(); });
    }
    function back() { P(function () { window.clearMenu(); window.addButton(0, "Next", window.mainGameMenu); }); }
    function mineState() {
        var pc = PC(), parts = [];
        if (pillHeat()) parts.push(P(function () { return pc.inHeat(); }, false) ? "in heat now" : "heat cycle running");
        if (pillRut()) parts.push(P(function () { return pc.inRut(); }, false) ? "in rut now" : "rut cycle running");
        return parts.join(", ");
    }
    function takeReason() {
        var pc = PC();
        var heatOk = !pillHeat() && !heatBlock(pc), rutOk = !pillRut() && !rutBlock(pc);
        if (heatOk || rutOk) return "";
        if (pillHeat() || pillRut()) {
            var missing = [];
            if (!pillHeat() && hasPussy(pc)) missing.push(heatBlock(pc) === "sterile" ? "heat (you’re sterile)" : "heat");
            if (!pillRut() && hasCock(pc)) missing.push("rut");
            return missing.length ? "The pink pill can’t add " + missing.join(" or ") + " right now." : "You’re already on the cycle. The blue pill ends it.";
        }
        if (!hasPussy(pc) && !hasCock(pc)) return "The pink pill needs a pussy (for heat) or a cock (for rut) to work on.";
        if (hasPussy(pc) && heatBlock(pc) === "sterile" && !hasCock(pc)) return "You’re sterile, so there’s nothing for a heat to work on.";
        if (hasCock(pc) && rutBlock(pc) === "no cum" && !hasPussy(pc)) return "Your balls aren’t making anything, so there’s nothing for a rut to work on.";
        return "The pink pill can’t do anything for you right now.";
    }

    var PAGE = 9;
    function packMenu(page) {
        if (!hook()) dbg("menu opened before the player's class hooked");
        head();
        var pc = PC(), pz = pace(), onShip = P(function () { return window.InShipInterior(); }, false);
        out("You turn the J’ejune blister pack over in your hands: one pink pill with a little flame on it, one blue pill with a snowflake. Milly Bayes flickers up from the foil to remind you, at full volume, that the pink one starts a <b>natural heat and rut cycle</b> (" + pz.text + ") and the blue one stops it.");
        var mine = mineState();
        if (mine) out("\n\n<b>You:</b> " + mine + ".");
        var crew = crewList(), cyc = readCrew(), all = chars();
        var cycling = crew.filter(function (k) { return !!cyc[k]; });
        if (cycling.length) out("\n\n<b>Crew on the cycle:</b> " + cycling.map(function (k) { return crewName(all[k]); }).join(", ") + ".");
        if (!onShip && crew.length) out("\n\nYou could share it with someone in your crew once you’re back aboard your ship.");
        out("\n\nWhat do you do with it?");

        window.clearMenu();
        var why = takeReason();
        if (!why) window.addButton(0, "Take It", takeIt, "Take the pink pill", "Start your own heat" + (hasPussy(pc) && hasCock(pc) ? " and rut" : "") + " cycle. " + (hasCock(pc) && !hasPussy(pc) ? "You go into rut right away." : "You go into heat right away" + (hasCock(pc) ? ", and into rut." : ".")));
        else window.addDisabledButton(0, "Take It", "Take the pink pill", why);
        if (pillHeat() || pillRut()) window.addButton(1, "Stop Mine", stopMine, "Take the blue pill", "End your heat and rut cycle, and any heat or rut you’re in right now. Uses up the pack.");
        else window.addDisabledButton(1, "Stop Mine", "Take the blue pill", "You’re not on a HeatRutCycle cycle.");

        // Crew buttons, slots 2 to 10, paged
        var start = page * PAGE, slot = 2;
        crew.slice(start, start + PAGE).forEach(function (key) {
            var c = all[key], name = crewName(c);
            var label = name.length > 12 ? name.slice(0, 12) : name;
            if (!onShip) { window.addDisabledButton(slot++, label, name, "You’d have to be aboard your ship with " + name + "."); return; }
            if (cyc[key]) window.addButton(slot++, "Stop " + label.slice(0, 7), function () { stopCrew(key); }, "Stop " + name + "’s cycle", "Give " + name + " the blue pill: their cycle, and any heat or rut it caused, ends. Uses up the pack.");
            else window.addButton(slot++, "Give " + label.slice(0, 7), function () { giveCrew(key); }, "Give " + name + " the pink pill", "Start " + name + "’s " + (hasPussy(c) && hasCock(c) ? "heat and rut" : hasCock(c) ? "rut" : "heat") + " cycle. Uses up the pack.");
        });
        if (start + PAGE < crew.length) window.addButton(11, "More Crew", function () { packMenu(page + 1); }, "More crew", "Show the rest of your crew.");
        if (page > 0) window.addButton(12, "Prev Crew", function () { packMenu(page - 1); }, "Previous crew", "Go back a page.");
        window.addButton(14, "Back", function () { P(function () { window.mainGameMenu(); }); }, "Back", "Put the pack away.");
    }

    function takeIt() {
        head();
        var pc = PC(), pz = pace(), f = F();
        var doHeat = !pillHeat() && !heatBlock(pc), doRut = !pillRut() && !rutBlock(pc);
        if (!doHeat && !doRut) { out(takeReason()); back(); return; }
        usePack();
        f.TN_HRC_TAKEN = (Number(f.TN_HRC_TAKEN) || 0) + 1;
        out("You pop the pink pill out of the foil and swallow it. It tastes faintly of strawberries and goes down warm, and the warmth doesn’t stop at your stomach. It spreads low and slow through your belly");
        var started = [];
        if (doHeat) {
            if (hasHeatCycle(pc)) P(function () { pc.getPerkEffect("Heat Cycle").value1 = 0; });
            else pc.createHeatPerk(pz.heatDays, pz.hours);
            f.TN_HRC_HEAT = 1;
            out(", settling in your [pc.vaginas] until every heartbeat seems to pulse there");
            if (onBirthControl(pc)) out("\n\nThe Sterilex in your system holds it at bay for now, but you can feel the cycle waiting underneath, patient as the tide.");
            else if (!anyWombFree(pc)) out("\n\nWith a little one already on the way, your body files the feeling away for later. Your heat will come once your womb is free again.");
            else {
                P(function () {
                    if (pc.inHeat()) { pc.updateHeatStatus(10, 35, 25, 5); pc.extendHeat(pz.hours * HOUR); }
                    else pc.createHeatStatus(pz.hours * HOUR, 5, 25, 10, 3);
                });
                started.push("heat");
            }
        }
        if (doRut) {
            if (hasRutCycle(pc)) P(function () { pc.getPerkEffect("Rut Cycle").value1 = 0; });
            else pc.createRutPerk(pz.rutDays, pz.hours);
            f.TN_HRC_RUT = 1;
            out(doHeat ? " and" : ", and");
            out(" swelling your [pc.cocks] to a stubborn half-mast" + (P(function () { return pc.balls > 0; }, false) ? " while your [pc.balls] tighten, already heavier" : ""));
            if (!virile(pc)) out(onSterilex(pc) ? "\n\nThe Sterilex in your system dulls the urge for now, but it’s only waiting." : "\n\nYour seed can’t take right now, so the urge settles in to wait until it can.");
            else {
                P(function () {
                    if (pc.inRut()) pc.extendRut(pz.hours * HOUR);
                    else pc.createRutStatus(pz.hours * HOUR, 5, 25, 1000, 4);
                });
                started.push("rut");
            }
        }
        out(".");
        if (started.length) {
            P(function () { pc.changeLust(50); });
            out("\n\nBy the time you’ve tucked the foil away, you can’t stop noticing everyone around you: how they smell, how they move, how good it would feel to " + (started.indexOf("heat") >= 0 ? "be bred" : "breed someone") + ". Just like the Behemoths of Phaedra, <b>you’re in " + started.join(" and ") + "</b>, and it’s going to come back on its own.");
        }
        out("\n\n(<b>Perk" + (doHeat && doRut ? "s" : "") + " Gained:</b> " + [doHeat ? "Heat Cycle (every " + pz.heatDays + " days)" : "", doRut ? "Rut Cycle (every " + pz.rutDays + " days)" : ""].filter(Boolean).join(", ") + ". The blue pill in a HeatRutCycle pack ends it.)");
        P(function () { window.processTime(2); });
        back();
    }

    function stopMine() {
        head();
        var pc = PC(), f = F();
        if (!pillHeat() && !pillRut()) { out("You’re not on a HeatRutCycle cycle."); back(); return; }
        usePack();
        out("You press the blue pill out of the foil and swallow it. It’s cool as mint all the way down, and a calm, heavy quiet settles over your body as the need drains out of it.");
        if (pillHeat()) { P(function () { pc.removePerk("Heat Cycle"); }); P(function () { pc.clearHeat(false); }); }
        if (pillRut()) { P(function () { pc.removePerk("Rut Cycle"); }); P(function () { pc.clearRut(false); }); }
        delete f.TN_HRC_HEAT;
        delete f.TN_HRC_RUT;
        out("\n\n(<b>Perk Lost:</b> your heat and rut cycle. Any heat or rut you were in has ended.)");
        P(function () { window.processTime(2); });
        back();
    }

    function giveCrew(key) {
        head();
        var c = chars()[key], pz = pace();
        if (!c || !isCrew(c)) { out("They’re not aboard right now."); back(); return; }
        if (noPill(key)) { out("The pill is made for living bodies. It would do nothing for " + crewName(c) + "."); back(); return; }
        var name = crewName(c), data = readCrew(), d = data[key] || { nh: 0, he: 0, nr: 0, re: 0 }, t = now();
        var heat = hasPussy(c), rut = hasCock(c);
        if (!heat && !rut) { out(name + " has nothing for the pill to work on."); back(); return; }
        usePack();
        P(function () { window.showBust(c.bustDisplay || ""); });
        out("You find " + name + " aboard and hold out the pack. Milly Bayes pops up from the foil before you can say a word and explains it at the top of her lungs. " + name + " gives you a long look, takes the pink pill and swallows it.");
        var started = [];
        if (heat) {
            if (anyWombFree(c) && fertile(c)) { startCrewHeat(c, d, t); started.push("heat"); d.nh = t + pz.heatDays * DAY; }
            else d.nh = t + DAY;
        }
        if (rut) { startCrewRut(c, d, t); started.push("rut"); d.nr = t + pz.rutDays * DAY; }
        data[key] = d;
        writeCrew(data);
        if (started.length) out("\n\nIt doesn’t take long. A flush creeps up " + name + "’s neck, their breathing gets heavier, and their eyes keep sliding down your body. <b>" + name + " is in " + started.join(" and ") + "!</b> It’ll come back on its own every few weeks (" + pz.text + ").");
        else out("\n\nNothing happens yet: their body isn’t ready for a heat right now (already expecting, or on birth control). It’ll start once it can, then come back every few weeks.");
        P(function () { window.processTime(5); });
        back();
    }

    function stopCrew(key) {
        head();
        var c = chars()[key], data = readCrew();
        if (!c || !data[key]) { out("They’re not on the cycle."); back(); return; }
        var name = crewName(c);
        usePack();
        P(function () { window.showBust(c.bustDisplay || ""); });
        out("You hand " + name + " the blue pill. They swallow it, and you watch their shoulders loosen as the restless edge leaves them. <b>" + name + "’s heat and rut cycle has ended.</b>");
        endCrew(key, c, data);
        writeCrew(data);
        P(function () { window.processTime(2); });
        back();
    }
    function endCrew(key, c, data) {
        if (c) {
            P(function () { if (c.inHeat()) c.clearHeat(false); });
            P(function () { if (c.inRut()) c.clearRut(false); });
        }
        delete data[key];
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function days(mins) { var d = mins / DAY; return d < 1 ? Math.max(1, Math.round(mins / HOUR)) + " h" : (Math.round(d * 10) / 10) + " d"; }
    function statusHtml() {
        var pc = PC(), rows = [], t = now();
        if (!pc) return "";
        if (pillHeat()) P(function () {
            var e = pc.getPerkEffect("Heat Cycle");
            rows.push("You: heat " + (pc.inHeat() ? "now" : "in about " + Math.max(0, e.value2 - e.value1) + " d") + (settings.sterilexPause && onBirthControl(pc) ? " (paused by Sterilex)" : ""));
        });
        if (pillRut()) P(function () {
            var e = pc.getPerkEffect("Rut Cycle");
            rows.push("You: rut " + (pc.inRut() ? "now" : "in about " + Math.max(0, e.value2 - e.value1) + " d") + (settings.sterilexPause && !virile(pc) ? (onSterilex(pc) ? " (paused by Sterilex)" : " (waiting until your seed can breed)") : ""));
        });
        var data = readCrew(), all = chars();
        Object.keys(data).forEach(function (k) {
            var d = data[k], c = all[k], name = c ? crewName(c) : k, bits = [];
            if (d.he > t) bits.push("in heat (" + days(d.he - t) + " left)");
            else if (d.nh) bits.push("heat in " + days(Math.max(0, d.nh - t)));
            if (d.re > t) bits.push("in rut (" + days(d.re - t) + " left)");
            else if (d.nr) bits.push("rut in " + days(Math.max(0, d.nr - t)));
            rows.push(name + ": " + (bits.join(", ") || "waiting") + (c && !isCrew(c) ? " (not aboard, waiting)" : ""));
        });
        return rows.length ? "\n\n<b>On the cycle</b>\n" + rows.join("\n") : "\n\nNobody is on the cycle right now.";
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = "J’ejune vending machines sell the HeatRutCycle pill (" + PRICE.toLocaleString() + " credits). Use it from your inventory to start a natural heat and rut cycle for yourself or a crew member aboard your ship, or to stop one.";
        html += MK.choose("pace", "<b>Pace</b>", PACE_ORDER.map(function (k) { return [k, PACES[k].label]; }), PACES[settings.pace] ? settings.pace : "behemoth", pace().text + ". Changing it applies to everyone at their next heat or rut.");
        html += MK.check("sterilex", settings.sterilexPause, "Sterilex pauses the cycle", settings.sterilexPause ? "A cycle from the pill waits while Sterilex works, then carries on." : "The game's own rule: a Sterilex dose ends your heat cycle for good the next day.");
        html += MK.text(statusHtml());
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "pace" && PACES[v]) { settings.pace = v; save(); applyPaceToPerks(); }
            if (key === "sterilex") { settings.sterilexPause = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var html = "J’ejune vending machines sell the HeatRutCycle pill (" + PRICE.toLocaleString() + " credits). Use it from your inventory to start a natural heat and rut cycle for yourself or a crew member aboard your ship, or to stop one." +
            "\n\n<b>Pace: " + pace().label + "</b>\n" + pace().text + ". Changing it applies to everyone at their next heat or rut." +
            "\n\n<b>Sterilex pauses the cycle: " + (settings.sterilexPause ? "On" : "Off") + "</b>\n" +
            (settings.sterilexPause ? "A cycle from the pill waits while Sterilex works, then carries on." : "The game's own rule: a Sterilex dose ends your heat cycle for good the next day.");
        html += statusHtml();
        html += '<button type="button" data-mod-act="pace">Pace: ' + pace().label + "</button>";
        html += '<button type="button" data-mod-act="sterilex">Sterilex pause: ' + (settings.sterilexPause ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A J'ejune pill (from their vending machines) that gives Steele or a crew member a natural heat and rut cycle, like the Behemoths on Phaedra.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "pace") {
                    var i = PACE_ORDER.indexOf(settings.pace);
                    settings.pace = PACE_ORDER[(i + 1) % PACE_ORDER.length];
                    save();
                    applyPaceToPerks();
                    return true;
                }
                if (act === "sterilex") { settings.sterilexPause = !settings.sterilexPause; save(); return true; }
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

    window.tnHeatRut = {
        on: modOn,
        // For other mods: is this crew member (a chars key) in heat / rut from the pill or anything else?
        inHeat: function (key) { var c = chars()[key]; return !!c && P(function () { return c.inHeat(); }, false); },
        inRut: function (key) { var c = chars()[key]; return !!c && P(function () { return c.inRut(); }, false); },
        crewCycling: crewCycling,
        settings: function () { return { pace: settings.pace, sterilexPause: settings.sterilexPause }; },
        // for testing from the console
        _tick: tickCrew,
        _hook: hook,
        _hookShop: hookShop,
        _menu: packMenu,
        _take: takeIt,
        _stop: stopMine,
        _give: giveCrew,
        _stopCrew: stopCrew,
        _readCrew: readCrew,
        _setPace: function (p) { if (PACES[p]) { settings.pace = p; save(); applyPaceToPerks(); } return settings.pace; },
        _setSterilexPause: function (v) { settings.sterilexPause = !!v; save(); return settings.sterilexPause; },
        _page: pageHtml
    };
})();
