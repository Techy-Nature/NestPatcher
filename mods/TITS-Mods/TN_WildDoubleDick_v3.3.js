/*
 * TN_WildDoubleDick_v3.3.js - "Wild Double Dick" (NestPatcher runtime mod, TiTS 0.9.169), Modv3.3
 * v3.3: catches each fight through TN_Events' "combatStart" event instead of wrapping
 *       CombatManager.beginCombat itself (still does that without TN_Events).
 * v3.5 fix: leaves alone victory scenes that end the fight themselves and go on with their own
 *       story (Jezzy's "Pick her up" in Narc's facility on Dhaal). It used to put the game's loot
 *       "Next" back over that button, so winning sent you back into the room and the fight began
 *       again. Reads the menu from the game's own button list, so buttons a scene adds through
 *       ui.addButton count too, and never adds Double Dick once you're back on the map.
 * Author: Neston
 *
 * A "Double Dick" button after you win a fight against a female enemy, for a Steele with two or
 * more cocks: her pussy and her ass at once, with lines for a third cock and up.
 *   - Needs TN_MultiDick_v3.2.js (it greys the button out with fewer than two cocks, or hides it,
 *     as its setting says).
 *   - Shows when the fight had one enemy, she has a pussy, and the game's own victory menu offers
 *     sex. It goes in the first free slot of that menu.
 *   - Skipped where the game already has a multi-cock scene (Multi Fuck, Double Dick, Double-Stuff,
 *     Stack 'Em, Fuck Them and the like), so those stay the game's.
 *   - Greyed out while you aren't aroused enough (lust under 33), like the game's own scenes.
 *   - The scene uses her own body: taur, naga and goo enemies get their own lines, and so do
 *     taur and naga Steeles. It ends with the game's usual victory screen (loot and XP).
 * Flags (in your save): TN_WILD_DD (how many times).
 * Toggle: Options -> Android Mods / TN Mod Settings -> "Wild Double Dick".
 */
(function () {
    "use strict";
    if (window.__tnWildDDLoaded) return;
    window.__tnWildDDLoaded = true;

    var MOD_ID = "tn.wild-double-dick";
    // The game's own multi-cock buttons. Where one of these is on the menu, this mod stays out.
    var THEIRS = /double|multi|stack|fuck them|both|\bdp\b|three|triple/i;
    // Buttons that only move on, not sex.
    var NOT_SEX = /^(leave|next|continue|back|loot|take|don’t|don't|nope|walk away|go|run|flee|let (her|him|it) go|kill|execute|spare|appearance|talk)\b/i;

    function on() {
        try { return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID); }
        catch (err) { return true; }
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Wild Double Dick",
            author: "Neston",
            description: "A Double Dick option after you beat a female enemy, for a Steele with two or more cocks: her pussy and her ass at once. Only where the game has no multi-cock scene of its own. Needs Multi-Dick Scenes.",
            supportsToggle: true
        });
        return true;
    }
    if (!register()) {
        var regTries = 0;
        var regTimer = setInterval(function () { if (register() || ++regTries >= 150) clearInterval(regTimer); }, 200);
    }
    function dbg(msg) {
        try { console.info("[TN] [WildDoubleDick] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[WildDoubleDick] " + msg); } catch (e) {}
    }

    function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (err) { return d; } }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function say(list) {
        var first = true;
        for (var i = 0; i < list.length; i++) {
            if (!list[i]) continue;
            output((first ? "" : "\n\n") + list[i]);
            first = false;
        }
    }

    /* ---------- who she is ---------- */
    function hostilesOf(cc) {
        var h = safe(function () { return cc.hostiles; }, null);
        if (!h) return [];
        return Array.prototype.slice.call(h);
    }
    function herOf(cc) {
        var h = hostilesOf(cc);
        if (h.length !== 1) return null;
        var e = h[0];
        if (!e || !safe(function () { return e.hasVagina(); }, false)) return null;
        return e;
    }
    function nameOf(e) {
        var n = safe(function () { return e.getCombatName(); }, "");
        if (!n) n = "the " + safe(function () { return e.short; }, "girl");
        return n;
    }
    function shapeOf(e) {
        if (safe(function () { return e.isGoo(); }, false)) return "goo";
        if (safe(function () { return e.isTaur(); }, false)) return "taur";
        if (safe(function () { return e.isNaga(); }, false)) return "naga";
        return "biped";
    }
    function steeleShape() { return safe(function () { return pc.isTaur() ? "taur" : pc.isNaga() ? "naga" : "biped"; }, "biped"); }

    /* ---------- the button ---------- */
    function addDD(cc, e, used) {
        var MD = window.tnMultiDick;
        if (!MD) return false;
        var slot = -1;
        for (var i = 0; i < 14; i++) if (!used[i]) { slot = i; break; }
        if (slot < 0) return false;
        var need = safe(function () { return pc.lust() < 33; }, false) ? "You aren’t aroused enough to pursue this." : "";
        return MD.offer(slot, "Double Dick", function () { scene(e); }, "Take " + nameOf(e) + " in her pussy and her ass at once.", need);
    }

    // What the menu holds now, from the game's own button list. Victory scenes add buttons both
    // with addButton and with ui.addButton / ui.addButtonObj, and only this list sees them all.
    function menuNow() {
        var b = safe(function () { return window.ui.state.buttons; }, null);
        if (!b || typeof b.length !== "number") return null;
        var out = [];
        for (var i = 0; i < b.length; i++) {
            if (b[i] && b[i].title) out.push({ slot: i, label: String(b[i].title), on: !b[i].disabled, btn: b[i] });
        }
        return out;
    }
    // True once the fight has been wrapped up (the game's genericVictory/genericLoss ran), or it's
    // a different fight now.
    function fightOver(cc) {
        var CM = window.CombatManager;
        return !CM || CM.combatContainer !== cc;
    }

    // Run the game's victory function, then add ours if it fits.
    function watchMenu(cc, e, run, nested) {
        var realAdd = window.addButton, realDis = window.addDisabledButton, realClear = window.clearMenu;
        var realMain = window.mainGameMenu, backToMap = false;
        var used = {}, labels = [], calls = [];
        window.addButton = function (slot, label, fn) {
            used[slot] = true; labels.push(String(label || "")); calls.push({ args: Array.prototype.slice.call(arguments), on: true });
            return realAdd.apply(this, arguments);
        };
        window.addDisabledButton = function (slot, label) {
            used[slot] = true; labels.push(String(label || "")); calls.push({ args: Array.prototype.slice.call(arguments), on: false });
            return realDis.apply(this, arguments);
        };
        window.clearMenu = function () { used = {}; labels = []; calls = []; return realClear.apply(this, arguments); };
        if (typeof realMain === "function") {
            window.mainGameMenu = function () { backToMap = true; return realMain.apply(this, arguments); };
        }
        var result;
        try { result = run(); }
        finally {
            window.addButton = realAdd; window.addDisabledButton = realDis; window.clearMenu = realClear;
            if (typeof realMain === "function") window.mainGameMenu = realMain;
        }
        try {
            if (!on() || !window.tnMultiDick) return result;
            // The scene ended the fight itself and goes on with its own story (Jezzy's "Pick her up",
            // say). Our scene ends with the game's victory screen, so it doesn't belong here, and the
            // menu stays exactly as the game made it.
            if (fightOver(cc)) { dbg("the scene ended the fight itself; menu left as the game made it"); return result; }
            // Back on the map: no victory menu to add to.
            if (backToMap) { dbg("back on the map; nothing added"); return result; }
            var menu = menuNow();
            if (menu) {
                used = {}; labels = [];
                menu.forEach(function (m) { used[m.slot] = true; labels.push(m.label); });
            }
            if (labels.some(function (l) { return THEIRS.test(l); })) { dbg("the game has its own multi-cock scene here"); return result; }
            var sex = labels.filter(function (l) { return l && !NOT_SEX.test(l); });
            if (sex.length) { addDD(cc, e, used); return result; }
            // One step in: a lone Next or Continue that leads to the sex menu. Only when it's the
            // only button on the menu, so nothing a scene put there is covered up.
            if (nested) return result;
            if (menu) {
                if (menu.length !== 1 || !menu[0].on || !/^(next|continue)$/i.test(menu[0].label)) return result;
                var m = menu[0], fn = m.btn.func;
                if (typeof fn !== "function" || fn.__tnWildDD) return result;
                var wrapped = function () { var self = this, args = arguments; return watchMenu(cc, e, function () { return fn.apply(self, args); }, true); };
                wrapped.__tnWildDD = true;
                realAdd.call(window, m.slot, m.label, wrapped, m.btn.ttH, m.btn.ttB, m.btn.ttF);
                return result;
            }
            var steps = calls.filter(function (c) { return c.on && /^(next|continue)$/i.test(String(c.args[1])); });
            if (steps.length === 1 && calls.length <= 2 && typeof steps[0].args[2] === "function" && !steps[0].args[2].__tnWildDD) {
                var a = steps[0].args.slice(), orig = a[2];
                a[2] = function () { var self = this, args = arguments; return watchMenu(cc, e, function () { return orig.apply(self, args); }, true); };
                a[2].__tnWildDD = true;
                realAdd.apply(window, a);
            }
        } catch (err) { dbg("menu check failed: " + err); }
        return result;
    }

    function wrapVictory() {
        var CM = window.CombatManager;
        var cc = CM && CM.combatContainer;
        if (!cc || cc.__tnWildDD || typeof cc.victoryFunction !== "function") return;
        cc.__tnWildDD = true;
        var orig = cc.victoryFunction;
        cc.victoryFunction = function () {
            var self = this, args = arguments;
            var e = null;
            try { if (on()) e = herOf(cc); } catch (err) { e = null; }
            if (!e) return orig.apply(self, args);
            return watchMenu(cc, e, function () { return orig.apply(self, args); });
        };
    }
    var evHooked = false;
    function hookCombat() {
        // TN_Events' "combatStart" event (round 1 of every fight) wraps the victory in time.
        if (evHooked) return true;
        if (window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("combatStart", function () {
                try { wrapVictory(); } catch (err) { dbg("fight hook failed: " + err); }
            }, { owner: "TN_WildDoubleDick" });
            evHooked = true;
            return true;
        }
        var CM = window.CombatManager;
        if (!CM || CM.__tnWildDDHooked || typeof CM.beginCombat !== "function") return false;
        var orig = CM.beginCombat;
        CM.beginCombat = function () {
            try { wrapVictory(); } catch (err) { dbg("fight hook failed: " + err); }
            return orig.apply(this, arguments);
        };
        CM.__tnWildDDHooked = true;
        return true;
    }
    if (!hookCombat()) {
        var hookTries = 0;
        var hookTimer = setInterval(function () { if (hookCombat() || ++hookTries >= 300) clearInterval(hookTimer); }, 200);
    }

    /* ---------- the scene ---------- */
    function scene(e) {
        var MD = window.tnMultiDick;
        clearOutput();
        safe(function () { author("Neston"); });
        var vc = safe(function () { return Number(e.vaginalCapacity(0)); }, 0) || 200;
        var ac = safe(function () { return Number(e.analCapacity()); }, 0) || Math.round(vc * 0.6);
        var d = MD.pick(vc, ac), a = d.a, b = d.b, extra = MD.extraCount(d);
        var nm = nameOf(e), Nm = cap(nm), her = e, shape = shapeOf(e), me = steeleShape();
        var many = MD.n() > 2, tail = safe(function () { return e.hasTail(); }, false);
        var knot = safe(function () { return pc.hasKnot(a); }, false);
        var t = [];
        var undress = safe(function () { return pc.isNude(); }, false) ? "" : "You strip out of your [pc.gear], and ";
        t.push(Nm + " is in no shape to fight on, and you have more than enough to go around. " + (undress ? undress + "her" : "Her") + " eyes go wide when she sees what you’re carrying. " + q(many ? cap(MD.word(MD.n())) + "? You’ve got " + MD.word(MD.n()) + "?" : "Two? You’ve got two?") + " She doesn’t sound like she minds.");

        // How she ends up, by her shape and yours.
        if (shape === "goo") {
            t.push("You don’t even have to ask. Her gooey body ripples and shifts, and two slick, welcoming holes press up out of her " + (me === "taur" ? "as you step over her" : "lower half") + ", one in front of the other, exactly the right distance apart. You line your " + MD.ck(a) + " up with the front one and your " + MD.ck(b) + " with the back.");
        } else if (shape === "taur") {
            t.push(me === "taur"
                ? "She’s already braced on all fours, and she knows exactly what you want. You rear up and mount her, your forelegs settling over her back, and shuffle forward until your " + MD.ck(a) + " finds her [enemy.pussy] and your " + MD.ck(b) + " the tight ring above it."
                : "She’s already braced on all fours, rump toward you, tail lifted aside. " + (me === "naga" ? "You rise up on your coils to the right height" : "You step up behind her") + " and line your " + MD.ck(a) + " up with her [enemy.pussy] and your " + MD.ck(b) + " with the tight ring above it.");
        } else if (shape === "naga") {
            t.push("She sprawls back in a heap of her own coils, and you find what you’re looking for low on her long tail: her [enemy.pussy], with a second, tighter hole just below it. " + (me === "naga" ? "You wind your coils through hers until you’re locked together" : me === "taur" ? "You straddle her tail and lower your barrel over her" : "You kneel between the loops of her tail") + " and line up your " + MD.ck(a) + " and your " + MD.ck(b) + ", one with each.");
        } else {
            t.push(me === "taur"
                ? "You push her down onto her hands and knees, then step over her and lower your barrel until your " + MD.ck(a) + " nudges her [enemy.pussy] and your " + MD.ck(b) + " the tight ring between her cheeks. She reaches back under you to help."
                : me === "naga"
                    ? "You coil around her legs and hips and lift her right where you want her, ass up, and line your " + MD.ck(a) + " up with her [enemy.pussy] and your " + MD.ck(b) + " with the tight ring between her cheeks."
                    : "You push her down onto her hands and knees, grab her [enemy.hips], and line your " + MD.ck(a) + " up with her [enemy.pussy] and your " + MD.ck(b) + " with the tight ring between her cheeks.");
        }

        t[t.length - 1] += " Her breath hitches when she feels both heads pressing against her at once. Her eyes go wide, and for a moment she looks like she might change her mind. Then she bites her lip and pushes back, just a little.";
        t.push("Then you push into both at once. Her pussy gives easily, already slick" + (shape === "goo" ? " and warm as bathwater" : "") + ", but her ass fights you for a long moment before it lets go, and when you finally sink in to the hilt in both she lets out a long, shaking moan. It takes slow, steady pressure to get all the way in. Her fingers dig into the ground, and her back arches. Every inch draws another gasp out of her.");
        if (!d.fitA || !d.fitB) t.push("You’re stretching her far past what she should be able to take. She whimpers, claws at the ground, and pushes back for more anyway. Tears prick at the corners of her eyes, but she’s grinning through them. " + q("Don’t you dare stop,") + " she hisses.");
        if (extra) {
            t.push(tail
                ? "That leaves " + MD.others(d) + ". Her tail curls around " + MD.s(d, "it", "them") + " and squeezes" + (extra > 1 ? ", and her hand finds whatever her tail can’t reach." : ".")
                : "That leaves " + MD.others(d) + " slapping against her [enemy.butt], and she reaches back to wrap her fingers around " + MD.s(d, "it", "them") + " as best she can.");
            t[t.length - 1] += " The extra attention makes you throb inside her. She seems to like having something to hold on to. Her grip tightens every time you thrust.";
        }
        t.push("For a moment you just hold still, buried in both of her holes, and let her get used to it. She’s panting, her whole body trembling around you, and you can feel each of her heartbeats squeeze down along both of your shafts. Then she rocks her hips against you, just once, testing. " + q("Well?") + " she pants. " + q("Don’t just leave them in there. <i>Move.</i>"));
        t.push("You start slow, learning how she moves. Her pussy is slick and easy, while her ass grips you tight on every pullback. Every time you sink back in, she lets out a little gasp that makes you want to hear it again. Her fingers scrabble for purchase. She’s completely lost in it already.");
        t.push("You find a rhythm, both shafts pumping in and out of her together, and soon she isn’t holding anything back. She rocks against you, moaning loud enough that anyone nearby must hear, and her holes squeeze you in turn, one and then the other, until you can’t tell which feels better. Her body shakes with every stroke, and the wet sounds of it fill the air. You lose yourself in the double grip of her. She’s begging for more now, words tumbling out between moans.");
        t.push("You speed up, hips slapping into her harder with every thrust. She can barely hold herself up, and her moans have turned into a long, broken wail. Both of her holes flutter and spasm around you, right on the edge. You can feel your own climax building deep inside. Neither of you is going to last much longer.");
        if (knot) t.push("Your knot swells at the base of your " + MD.ck(a) + ", and you push it into her. She gasps as it locks you together. She squirms, testing it, and finds she can’t pull free. The realization just makes her moan louder.");
        t.push("She cums first, both holes clamping down at once, and it drags you over the edge right after her. You bury both cocks to the hilt and flood her pussy and her ass with [pc.cum]" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "paints", "paint") + " her " + (shape === "naga" ? "scales" : "back") : "") + ".");
        t[t.length - 1] += " It feels like it goes on forever, pulse after pulse filling both of her holes at once. She shudders through every one of them, twitching and gasping. By the time you’re done, you’re both shaking.";
        t.push("For a while you just stay there, catching your breath, still buried inside her. She’s limp beneath you, panting, giving a little aftershock squeeze every so often. Your [pc.cum] starts to leak out around both of your shafts. She doesn’t seem to mind in the least. When she finally looks back at you, her eyes are glazed and happy.");
        t.push((knot ? "Once your knot finally lets go, you" : "You") + " pull free and leave " + nm + " in a dripping, satisfied heap" + (shape === "goo" ? ", her body slowly sloshing back into shape" : "") + ". You gather your things and get on your way. She doesn’t even try to get up. The last thing you hear as you leave is a long, contented sigh.");
        say(t);
        safe(function () { her.loadInCunt(pc, 0); });
        safe(function () { her.loadInAss(pc); });
        safe(function () { pc.orgasm(); });
        safe(function () { her.orgasm(); });
        safe(function () { processTime(20 + rand(10)); });
        flags.TN_WILD_DD = (Number(flags.TN_WILD_DD) || 0) + 1;
        clearMenu();
        addButton(0, "Next", function () {
            if (window.CombatManager && typeof window.CombatManager.genericVictory === "function") window.CombatManager.genericVictory();
            else mainGameMenu();
        });
    }

    window.tnWildDoubleDick = { _scene: scene, _wrap: wrapVictory, _hook: hookCombat };
})();
