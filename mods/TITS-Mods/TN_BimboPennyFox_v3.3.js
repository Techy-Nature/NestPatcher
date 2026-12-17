/* TN Bimbo Penny Fox for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Bimbo Penny only ever has a fox cock.

   The game: when you zap Penny with Dr. Badger's bimbo raygun (Penny.bimbofy), a Penny with no
   cock grows one, and 1 zap in 5 makes it a horse cock instead of a fox cock. A Penny who
   already had a cock keeps hers and it grows, so a horse cock from the SynthSheath stays a
   horse cock too.

   What this does (while the mod is on):
   - The zap always gives her a fox cock. A new cock is made exactly like the game's own fox
     roll (same length, balls and everything else); only the horse roll is gone.
   - If she already had a horse cock when you zap her, it turns into a fox cock (bright red,
     tapered, knotted, sheathed, the game's own fox shape), same length.
   - Saves where bimbo Penny already has a horse cock: it turns into a fox cock 3 seconds after the
     save is loaded. Same length, so her pictures pick the matching fox-cock art size.
   - Her later scenes need nothing else: every line in the game that talks about her horse
     cock checks for one first and has its fox (pointed tip, knot) version, and her pictures
     pick the vixen art for a fox cock.
   - Penny who isn't bimbofied is left alone (the SynthSheath still works on her as the game
     has it). Only bimbo Penny is held to a fox cock.

   Turned off (Android switch, or the mod menu): the game's own roll comes back, and nothing
   already changed is undone. Safe to remove: it saves nothing of its own, and the fox cock is
   a normal game cock.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnBimboPennyFox) return;

    var MOD_ID = "TN_BimboPennyFox";
    var NAME = "Bimbo Penny Fox";
    var MARK = "__tnBimboPennyFox";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [BimboPennyFox] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BimboPennyFox] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PN() { return window.penny; }
    function T(name) { return P(function () { return GLOBAL[name]; }, undefined); }
    function isBimbo() { return F().PENNY_BADGER_BIMBO !== undefined; }

    // One cock to fox. A cock with no flags is one the raygun made (createCock + a type, like
    // the game's own fox roll), so only its type changes. Any other horse cock (SynthSheath)
    // gets the game's full fox shape.
    function toFox(owner, c) {
        var fox = T("TYPE_VULPINE");
        if (!c || fox === undefined) return false;
        var flagsEmpty = !Array.isArray(c.flags) || c.flags.length === 0;
        if (flagsEmpty) c.cType = fox;
        else if (typeof owner.shiftAnyCock === "function") owner.shiftAnyCock(c, fox);
        else c.cType = fox;
        return true;
    }
    // Turn every horse cock bimbo Penny has into a fox cock. Returns how many changed.
    function fixPenny(force) {
        var p = PN(), horse = T("TYPE_EQUINE");
        if (!p || horse === undefined || !Array.isArray(p.cocks)) return 0;
        if (!force && (!modOn() || !isBimbo())) return 0;
        var n = 0;
        p.cocks.forEach(function (c) { if (c && c.cType === horse && toFox(p, c)) n++; });
        if (n) dbg("turned " + n + " horse cock" + (n === 1 ? "" : "s") + " into a fox cock");
        return n;
    }

    // The raygun. Let the game do everything, then undo the horse roll.
    function wrapBimbofy(orig, self) {
        var w = function () {
            var t = self || this;
            var r = orig.apply(t, arguments);
            if (modOn()) P(function () { return fixPenny(true); }, 0);
            return r;
        };
        w[MARK] = true;
        w.__tnOriginal = orig;
        return w;
    }
    function ours(fn) { return !!fn && fn[MARK] === true; }

    // Two places to hook, like the other TN character mods: the Penny class (every Penny the
    // game makes from now on), and the Penny already loaded (window.autobind gave her her own
    // bound copy, which never looks at the class again). A loaded save makes a new Penny, so
    // this runs 3 seconds after each load and once more at 5 seconds in case the first try was
    // too early (Nest's timing). Each run also fixes a bimbo Penny who already has a horse cock.
    var hookedPenny = null;
    function hook() {
        var p = PN();
        if (!p) return false;
        var proto = Object.getPrototypeOf(p);
        if (proto && typeof proto.bimbofy === "function" && !ours(proto.bimbofy)) {
            proto.bimbofy = wrapBimbofy(proto.bimbofy, null);
            dbg("raygun hook in");
        }
        if (hookedPenny !== p) {
            if (Object.prototype.hasOwnProperty.call(p, "bimbofy") && typeof p.bimbofy === "function" && !ours(p.bimbofy)) {
                p.bimbofy = wrapBimbofy(p.bimbofy, p);
                dbg("raygun hook in (loaded Penny)");
            }
            hookedPenny = p;
        }
        fixPenny(false);
        return true;
    }

    // After a load: hook at 3 seconds, and again at 5 seconds. A second load before then starts
    // the count again, so there are never more than these two runs waiting.
    var DELAYS = [3000, 5000];
    var timers = [];
    function afterLoad() {
        timers.forEach(clearTimeout);
        timers = DELAYS.map(function (ms) { return setTimeout(function () { P(hook, false); }, ms); });
    }

    // Every way a save comes in ends in the game's own GameState.postLoad: a slot or a file
    // (through game.loadGame), a new game (game.newGame) and Undo. loadGame and newGame are
    // hooked on the game, so the first load is caught too; postLoad is hooked on the game state
    // as soon as there is one, which catches Undo.
    var LOAD_MARK = "__tnBimboPennyFoxLoad";
    function wrapLoad(obj, key) {
        var orig = obj && obj[key];
        if (typeof orig !== "function" || orig[LOAD_MARK]) return;
        var w = function () {
            var r = orig.apply(this, arguments);
            P(hookGameState, false);
            afterLoad();
            return r;
        };
        w[LOAD_MARK] = true;
        w.__tnOriginal = orig;
        obj[key] = w;
    }
    function hookGameState() {
        var gs = P(function () { return window.game.gamestate; }, null);
        if (gs) wrapLoad(Object.getPrototypeOf(gs), "postLoad");
        return !!gs;
    }
    (function waitForGame(tries) {
        var g = window.game;
        if (g && typeof g === "object") {
            var gp = Object.getPrototypeOf(g);
            wrapLoad(gp, "loadGame");
            wrapLoad(gp, "newGame");
            hookGameState();
            afterLoad();   // the game is up; hook Penny if one is already there
            return;
        }
        if (tries < 240) setTimeout(function () { waitForGame(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu page
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var p = PN(), state;
        if (!p) state = "Load a save to see Penny.";
        else if (!isBimbo()) state = "Penny isn't bimbofied in this save.";
        else if (!P(function () { return p.hasCock(); }, false)) state = "Bimbo Penny has no cock right now.";
        else state = "Bimbo Penny has a " + (P(function () { return p.hasCock(T("TYPE_EQUINE")); }, false) ? "horse" : "fox") + " cock.";
        return "When you zap Penny with Dr. Badger's bimbo raygun, she always grows a fox cock (the game gives a horse cock 1 time in 5). " +
            "A horse cock she already had turns into a fox cock, and so does one a save already has.\n\n<b>Now</b>\n" + state;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Bimbo Penny only gets a fox cock from Dr. Badger's raygun, never a horse cock.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function () { return false; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnBimboPennyFox = {
        loaded: true,
        fix: function () { return fixPenny(false); },
        _hook: hook,
        _afterLoad: afterLoad,
        _toFox: toFox
    };
})();
