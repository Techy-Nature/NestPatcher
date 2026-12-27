/* TN Zheng Shi Rematch for Trials in Tainted Space (Modv3.4, checked against 0.9.169 and 0.9.170).
   Written by Claude for Neston. Needs TN_ZhengRematch_v3.4.mod (the hooks in Zheng Shi's foundry
   scaffold and mine encounter lists, and the slot in Urbolg's menu).

   L.D.C. lost the Jumpers' prize ship to Steele, and the Forgehound lost his foundry. Once you've
   beaten both of them the first time (the Shock Hopper fight aboard the Sidewinder, and the
   Forgehound in the Foundry), they team up and come after you:
   - Foundry scaffold (the catwalks around the Sidewinder's berth): L.D.C. and the Forgehound fight
     you together. Beat them there enough times (3 by default) and they fall back to the mines.
   - Mines: the pair again, with 2 to 4 bored Jumpers jumping in to help.
   - Collars: Inessa (Happy Tails, Tavros) sells blank restraint collars once the rematch has
     started (1,500 credits). Urbolg (Zheng Shi hangar) programs them (2,000 credits each, "Collar
     Work" in his menu). Beat the pair in the mines with two programmed collars and you can collar
     them both. With a whip (any whip or lash) and a net launcher equipped, you get the capture
     scene: the whip knots up the Forgehound's legs, the net pins L.D.C. to the floor.
   - Lose to them enough times (3 by default) and they collar you and every companion fighting
     beside you (Crew Party): a bad end.
   - Collared, they wait in the Foundry ("Your Pets").
   - With L.D.C. gone, Vanika takes the Jumpers for herself and sets them all on you. Challenge her
     at the Jumper HQ (needs Sophora's Voice, with Sophora's voice restored). You can only take the
     gang from her with Sophora fighting beside you (Crew Party): Sophora takes the Jumpers back
     and orders them never to attack you again. From then on bored Jumpers in the mines and
     foundry leave you alone, and Jumper interceptors stop hunting your ship.
   Settings: Options > TN Mod Settings > "Zheng Shi Rematch": on/off, how often, wins before the
   mines, losses before the bad end.
   Flags (saved): TN_ZR_STAGE (1 foundry, 2 mines, 3 collared, 4 truce), TN_ZR_MET, TN_ZR_WON_UP,
   TN_ZR_WON_MINES, TN_ZR_LOST, TN_ZR_LAST, TN_ZR_CAPTURE, TN_ZR_PET_VISITS, TN_ZR_VANIKA. */
(function () {
    "use strict";
    if (window.tnZhengRematch) return;

    var MOD_ID = "TN_ZhengRematch";
    var NAME = "Zheng Shi Rematch";
    var STORE = "tn.zhengRematch.v1";
    var MARK = "__tnZhengRematch";
    var BLANK_CLASS = "TnZRBlankCollar", OB_CLASS = "TnZRObedienceCollar";
    var BLANK_PRICE = 1500, PROGRAM_PRICE = 2000;
    var WAIT_MIN = 12 * 60;           // in-game minutes between rematch fights
    var FOUNDRY_ROOM = "HERISIOD.ZHENG SHI STATION.ZSF I8", FOUNDRY_IDX = "ZSF I8";

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [ZhengRematch] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[ZhengRematch] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function bump(k) { setF(k, num(k) + 1); }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function R(n) { return Math.floor(Math.random() * n); }
    function pick(a) { return a[R(a.length)]; }
    function CM() { return window.CombatManager; }
    function out(t) { output(t); }
    function paras(list) { return list.filter(function (x) { return x; }).join("\n\n"); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, P(function () { return c.short; }, "someone")); }
    function alive(c) { return !!c && !P(function () { return c.isDefeated(); }, false); }
    function isPC(c) { return c === window.pc || P(function () { return c.getClassName() === "PlayerCharacter"; }, false); }
    function nice() { return P(function () { return pc.isNice(); }, false); }
    function mischief() { return P(function () { return pc.isMischievous(); }, false); }
    function byPers(k, m, h) { return nice() ? k : mischief() ? m : h; }
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function naga() { return P(function () { return pc.isNaga(); }, false); }
    function goo() { return P(function () { return pc.isGoo(); }, false); }
    function byBody(b, t, n, g) { return taur() ? t : naga() ? n : goo() ? g : b; }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function byGen(cock, pussy, both, neither) { return hasCock() && hasVag() ? both : hasCock() ? cock : hasVag() ? pussy : neither; }
    function nude() { return P(function () { return pc.isNude(); }, false); }
    function credits() { return P(function () { return pc.credits; }, 0); }
    function listNames(a) {
        if (!a.length) return "";
        if (a.length === 1) return a[0];
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function dmg(type, n, attacker, target) {
        var TC = window.TnTypeCollection || P(function () { return pc.getHPResistances().constructor; }, null);
        if (!TC || typeof window.applyDamage !== "function") return;
        var o = {}; o[type] = Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3)));
        window.applyDamage({ baseDamage: new TC(o), attacker: attacker, target: target, outputMinimal: true });
    }
    function missed(att, tgt) {
        if (typeof window.rangedCombatMiss === "function") return P(function () { return !!window.rangedCombatMiss(att, tgt); }, false);
        return R(100) < 15;
    }
    function stage() { return num("TN_ZR_STAGE"); }
    function setStage(n) { if (stage() < n) setF("TN_ZR_STAGE", n); }
    function firstFightsDone() { return f("SHOCK_HOPPER_DEFEATED") !== undefined && f("FORGEHOUND_WREKT") !== undefined; }
    function sophoraHealed() { return num("TN_SOPH_STEP") >= 4 && !P(function () { return window.tnSophora && window.tnSophora._gameOff(); }, false); }
    function truce() { return stage() >= 4; }

    /* ---------- Settings (device-wide) ---------- */
    var FREQ = { rare: [3, 1], normal: [6, 2], common: [12, 4] };   // [foundry weight, mines weight]
    var WINS = [2, 3, 5], LOSSES = [2, 3, 5, 0];
    var settings = { freq: "normal", wins: 3, losses: 3 };
    function loadSettings() {
        P(function () {
            var s = JSON.parse(localStorage.getItem(STORE) || "{}");
            if (FREQ[s.freq]) settings.freq = s.freq;
            if (WINS.indexOf(s.wins) >= 0) settings.wins = s.wins;
            if (LOSSES.indexOf(s.losses) >= 0) settings.losses = s.losses;
        });
    }
    function saveSettings() { P(function () { localStorage.setItem(STORE, JSON.stringify(settings)); }); }
    loadSettings();

    /* ---------- Items: Inessa's blank collar, Urbolg's programmed one ---------- */
    var classes = {};
    function ensureItems() {
        var I = window.tnItems;
        if (!I || typeof I.defineConsumable !== "function") return false;
        if (!classes.blank) classes.blank = I.get(BLANK_CLASS) || I.defineConsumable({
            className: BLANK_CLASS, shortName: "HT.Collar", longName: "Happy Tails restraint collar", description: "a blank restraint collar",
            tooltip: "A heavy restraint collar from Inessa’s shop, Happy Tails: black leather over a steel core, with a locking clasp and an empty electronics housing at the back. Inessa says it’s meant to be fitted with whatever control unit the owner likes. On its own it’s just a very sturdy collar.\n\nUrbolg on Zheng Shi could program it.",
            price: BLANK_PRICE, stackSize: 5, type: "GADGET",
            refuse: "It’s a collar, not a snack.",
            use: function () {
                window.clearOutput();
                window.output("You turn the collar over in your hands. The electronics housing at the back is empty; until someone fits it with a control unit, it’s just very sturdy leather. Urbolg, down in Zhèng Shi’s hangar, is the sort who could program it.");
                return false;
            }
        });
        if (!classes.ob) classes.ob = I.get(OB_CLASS) || I.defineConsumable({
            className: OB_CLASS, shortName: "Ob.Collar", longName: "programmed obedience collar", description: "a programmed obedience collar",
            tooltip: "One of Inessa’s restraint collars with an obedience unit Urbolg built into the back, keyed to you. Snapped around a neck, it locks, links up, and makes its wearer very, very agreeable to whatever you say.\n\nTwo of these could settle things with L.D.C. and the Forgehound for good.",
            price: PROGRAM_PRICE, stackSize: 5, type: "GADGET",
            refuse: "This is for someone else’s neck.",
            use: function () {
                window.clearOutput();
                window.output("The status light on the back of the collar blinks a patient green. It’s keyed to you and ready to close around someone else’s neck. Better save it for L.D.C. or the Forgehound.");
                return false;
            }
        });
        return !!(classes.blank && classes.ob);
    }
    function qty(which) { ensureItems(); var C = classes[which]; return C ? P(function () { return pc.inventory.itemQuantity(C); }, 0) : 0; }
    function take(which, n) { var C = classes[which]; if (C) P(function () { pc.inventory.removeItemByClass(C, n); }); }
    function give(which) {
        ensureItems();
        var C = classes[which];
        if (!C) return false;
        return P(function () {
            var it = new C();
            if (!pc.inventory.hasSpaceForItem(it)) return false;
            pc.inventory.insertItem(it);
            return true;
        }, false);
    }
    function collarsReady() { return qty("ob") >= 2; }

    // Inessa's shop: add the blank collar once the rematch has started.
    function isInessa(k) { return !!k && (k === window.inessa || P(function () { return k.getClassName(); }, "") === "Inessa"); }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        for (var o = orig, n = 0; o && n < 20; o = o.__tnOriginal, n++) if (o[MARK]) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isInessa(opts.shopkeeper) && modOn() && stage() >= 1 && stage() < 3 && ensureItems() && opts.items && typeof opts.items.push === "function") {
                    if (opts.items.indexOf(classes.blank) < 0) opts.items.push(classes.blank);
                }
            } catch (err) { dbg("shop: " + err); }
            return orig.apply(this, arguments);
        };
        wrapped[MARK] = true; wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        return true;
    }

    /* ---------- The enemies ---------- */
    var LDC_LONG = "L.D.C. has traded the lounging robe for a fitted black Jumper suit, unzipped to the navel. He’s a tall, lean laquine with jet-black fur, long ears pierced in a row of gold hoops, and the easy, too-wide smile of a man who has been obeyed for a long time and has not liked the last few weeks. A shock remote the size of a pen hangs on a lanyard around his neck, and a hooked prod sparks at his hip. The bulge in his suit doesn’t leave much to the imagination.";
    var HOUND_LONG = "The Forgehound towers over you: a monster of a leithan in scorched orange work armor, his scaled hide streaked with soot, his keratin plates gleaming like they’ve been freshly oiled for the occasion. His plasma gatling hangs from a heavy harness, and he’s holding it like a man who has been waiting a very long time to point it at you. His tail lashes back and forth behind him.";
    var VANIKA_LONG = "Vanika, the Shock Hopper, in her orange latex catsuit and her own crown now: a stolen gold chain looped twice around one ear. Her blue fur is bristling, her lightning cannon is humming, and every Jumper in the room is watching to see if she can keep what she just took.";
    var st = { kind: "", ldc: null, hound: null, jumpers: [], vanika: null, guards: [], sophoraSpoke: false };

    function lvlFor(extra) { return Math.max(12 + extra, P(function () { return pc.level; }, 10) + extra); }
    function overrideBust(c, bust) { P(function () { Object.defineProperty(c, "bustDisplay", { get: function () { return bust; }, configurable: true }); }); }
    function makeLdc(where) {
        var C = window.tnItems.get("ShockHopper");
        var c = new C();
        var lv = lvlFor(where === "mines" ? 1 : 0);
        c.short = "L.D.C."; c.a = ""; c.capitalA = ""; c.btnTargetText = "L.D.C."; c.originalRace = "laquine";
        c.long = LDC_LONG;
        P(function () { c.removeVaginas(); });
        P(function () { c.breastRows[0].breastRatingRaw = 0; });
        P(function () { c.femininity = 25; c.furColor = "black"; c.hairColor = "black"; });
        P(function () { c.cocks[0].cLengthRaw = 11; c.cocks[0].cThicknessRatioRaw = 1.2; });
        P(function () { c.statusEffects = []; });
        c.level = lv;
        c.physiqueRaw = 20 + lv * 2; c.reflexesRaw = 24 + lv * 2; c.aimRaw = 22 + lv * 2; c.intelligenceRaw = 18 + lv; c.willpowerRaw = 20 + lv;
        c.libidoRaw = 60; c.lustRaw = 20;
        c.HPMod = 80 + lv * 10;
        P(function () { if (typeof c.normalXP === "function") c.XPRaw = c.normalXP(); });
        P(function () { c.HPRaw = c.HPMax(); });
        c.credits = 600 + R(400);
        overrideBust(c, "LDC");
        c[MARK] = "ldc";
        c.CombatAI = function (allies, foes) { P(function () { ldcAI(c, allies, foes); }); };
        return c;
    }
    function makeHound(where) {
        var C = window.tnItems.get("ForgeHound");
        var c = new C();
        var lv = lvlFor(where === "mines" ? 1 : 0);
        c.level = lv;
        c.HPMod = (c.HPMod || 0) + lv * 12;
        P(function () { c.long = HOUND_LONG; });
        P(function () { if (typeof c.normalXP === "function") c.XPRaw = c.normalXP(); });
        P(function () { c.HPRaw = c.HPMax(); });
        c[MARK] = "hound";
        return c;
    }
    function makeJumper() {
        var C = window.tnItems.get("JumperBored");
        var c = new C();
        c.level = Math.max(9, lvlFor(-3));
        P(function () { c.HPRaw = c.HPMax(); });
        c[MARK] = "jumper";
        return c;
    }
    function makeVanika() {
        var C = window.tnItems.get("ShockHopper");
        var c = new C();
        var lv = lvlFor(2);
        c.level = lv;
        c.HPMod = (c.HPMod || 0) + lv * 12;
        P(function () { c.long = VANIKA_LONG; });
        P(function () { if (typeof c.normalXP === "function") c.XPRaw = c.normalXP(); });
        P(function () { c.HPRaw = c.HPMax(); });
        c[MARK] = "vanika";
        var base = c.CombatAI;
        c.CombatAI = function (allies, foes) { P(function () { vanikaAI(c, base, allies, foes); }); };
        return c;
    }
    function hostiles() { return P(function () { return CM().getHostileActors() || []; }, []); }
    function friends() { return P(function () { return (CM().getFriendlyActors() || []).filter(alive); }, []); }
    function round() { return P(function () { return CM().getRoundCount(); }, 0); }
    function target(me, foes) {
        var t = P(function () { return me.selectTarget(foes); }, null);
        if (t) return t;
        var a = (foes || []).filter(alive);
        return a.length ? a[R(a.length)] : null;
    }
    function tname(t) { return isPC(t) ? "you" : nameOf(t); }

    // L.D.C. fights with his shock prod, his feet and his swagger.
    function ldcAI(me, allies, foes) {
        if (!alive(me)) return;
        var t = target(me, foes);
        if (!t) return;
        var hp = P(function () { return me.HP() / me.HPMax(); }, 1);
        if (hp <= 0.4 && !me.__tnZRHealed) {
            me.__tnZRHealed = true;
            combatOutput("L.D.C. bounces back out of reach, cracks a stim-pen with his teeth and jams it into his thigh. He shudders, ears snapping upright, and grins at you through bared teeth. " + q("Not yet, babe."), null, me);
            P(function () { me.HPRaw = Math.min(me.HPMax(), me.HP() + Math.round(me.HPMax() * 0.25)); });
            return;
        }
        var houndUp = hostiles().some(function (c) { return c[MARK] === "hound" && alive(c); });
        var moves = [prod, kick, kick, strut];
        if (houndUp && R(4) === 0) moves.push(setup);
        pick(moves)(me, t);
    }
    function prod(me, t) {
        combatOutput("L.D.C. thumbs a switch on his hooked prod and lunges, the tip crackling blue.", null, me);
        if (missed(me, t)) { combatAppend(" " + (isPC(t) ? "You twist" : cap(tname(t)) + " twists") + " away from the spark!"); return; }
        combatAppend(" The prod catches " + tname(t) + " and the current " + (isPC(t) ? "locks every muscle in your body for one long, ugly second." : "rattles through " + P(function () { return t.mfn("him", "her", "them"); }, "them") + "."));
        dmg("electric", 18 + me.level * 2, me, t);
    }
    function kick(me, t) {
        combatOutput("L.D.C. springs off his powerful hind legs and snaps a two-footed kick at " + tname(t) + ", the way only a laquine can.", null, me);
        if (missed(me, t)) { combatAppend(" It whistles past!"); return; }
        combatAppend(" It lands like a sledgehammer!");
        dmg("kinetic", 16 + me.level * 2, me, t);
        if (R(5) === 0 && isPC(t)) P(function () {
            if (!t.hasStatusEffect("Stunned") && t.physique() + R(20) < 30 + me.level) {
                t.createStatusEffect("Stunned", 1, 0, 0, 0, false, "Stun", "You’re stunned and can’t move!", true, 0, 0xFF0000);
                combatAppend(" <b>You’re stunned!</b>");
            }
        });
    }
    function strut(me, t) {
        combatOutput("L.D.C. peels his suit open a little further and strolls toward " + tname(t) + " with his hips rolling, letting the heavy shape of his cock swing in plain view. " + q("You could just kneel, babe. I’ve got a spot picked out for you and everything."), null, me);
        dmg("tease", 10 + me.level, me, t);
    }
    function setup(me, t) {
        combatOutput("L.D.C. whistles sharply and points at " + tname(t) + ". " + q("Big guy, there!") + " The Forgehound swings his gatling around without a word and sprays a burst of plasma where L.D.C. pointed.", null, me);
        if (missed(me, t)) { combatAppend(" The burst scorches the deck behind " + tname(t) + "!"); return; }
        combatAppend(" It connects!");
        dmg("burning", 14 + me.level * 2, me, t);
    }
    // Vanika: the game's Shock Hopper, but Sophora's voice breaks her guards.
    function vanikaAI(me, base, allies, foes) {
        if (!alive(me)) return;
        var soph = friends().filter(function (c) { return c.__tnParty === "SOPHORA"; })[0];
        if (soph && !st.sophoraSpoke && round() >= 2) {
            st.sophoraSpoke = true;
            combatOutput("Sophora steps out of the fight, plants her cryo-foil point-down on the deck, and speaks. Her new voice is low and rough, and it carries to every corner of the room.\n\n" + q("Enough.") + "\n\nThe Jumpers flanking Vanika freeze. Every ear in the room swivels toward the black laquine they spent years tiptoeing around. " + q("You followed her because I couldn’t say a word,") + " Sophora says. " + q("I can now. Stand down.") + "\n\nThey do. One after the other, Vanika’s guards lower their guns and step back against the wall. Vanika’s eyes go wide. " + q("Fuckin’... cowards!") + " she spits, and she’s on her own.", null, me);
            st.guards.forEach(function (g) { P(function () { g.HPRaw = 0; g.__tnZRStoodDown = true; }); });
            return;
        }
        var ok = typeof base === "function" && P(function () { base.call(me, allies, foes); return true; }, false);
        if (!ok) { var t = target(me, foes); if (t) pick([prod, kick, strut])(me, t); }
    }

    /* ---------- Encounters ---------- */
    function eligible(where) {
        if (!modOn() || !window.pc || !window.flags) return false;
        if (!firstFightsDone()) return false;
        if (where === "foundry" && stage() > 1) return false;
        if (where === "mines" && stage() !== 2) return false;
        if (f("TN_ZR_LAST") !== undefined && now() - num("TN_ZR_LAST") < WAIT_MIN) return false;
        if (!P(function () { return window.tnItems.get("ShockHopper") && window.tnItems.get("ForgeHound"); }, null)) return false;
        return true;
    }
    function push(list, where) {
        if (!list || typeof list.push !== "function" || !eligible(where)) return;
        var w = FREQ[settings.freq][where === "mines" ? 1 : 0];
        list.push({ v: where === "mines" ? minesEncounter : foundryEncounter, w: w });
    }
    function busts(withJumpers) {
        P(function () { if (withJumpers) showBust("LDC", "FORGEHOUND", "BORED_JUMPER_CANINE"); else showBust("LDC", "FORGEHOUND"); });
        P(function () { showName("L.D.C. &\nFORGEHOUND"); });
        P(function () { author("Claude for Neston"); });
    }
    function partyNames() {
        return P(function () {
            var ids = window.tnCrewParty && typeof window.tnCrewParty.partyIds === "function" ? window.tnCrewParty.partyIds() : [];
            return ids.map(function (id) {
                var c = P(function () { return id === "OVERQUEEN" ? null : window.chars[id]; }, null);
                return P(function () { return c.short; }, null) || cap(String(id).toLowerCase());
            });
        }, []) || [];
    }
    function fightNames() {
        var a = P(function () { return (CM().getFriendlyActors() || []).filter(function (c) { return c && !isPC(c); }).map(function (c) { return cap(P(function () { return c.short; }, nameOf(c))); }); }, []) || [];
        return a.length ? a : partyNames();
    }
    function houndGrudge() {
        if (num("FORGEHOUND_PEGGED") > 0) return q("You fucked me in my own foundry, in front of my own crew,") + " the Forgehound rumbles. " + q("They still laugh about it when they think I can’t hear. I hear.");
        if (num("FORGEHOUND_FISTED") > 0) return q("I can still feel your arm,") + " the Forgehound rumbles, and his tail lashes. " + q("Every morning. I’m going to return the favor.");
        if (f("FORGEHOUND_INSULTED")) return q("You laughed at me,") + " the Forgehound rumbles. " + q("Nobody laughs at me twice.");
        if (f("FORGEHOUND_APOLIFUCKED")) return q("You were sorry, last time,") + " the Forgehound rumbles. " + q("Said it real pretty. Then you left me lying in my own foundry. You’re going to be sorry again.");
        return q("You took my foundry,") + " the Forgehound rumbles. " + q("I don’t have a job, I don’t have a crew, and I don’t have anything better to do than this.");
    }
    function foundryEncounter() {
        clearOutput(); busts(false);
        setStage(1); bump("TN_ZR_MET"); setF("TN_ZR_LAST", now());
        var first = num("TN_ZR_MET") === 1;
        var crew = partyNames();
        var L = [];
        if (first) {
            L.push("The scaffold shivers under your " + byBody("[pc.feet]", "hooves", "coils", "body") + ". Not the usual hum of the repulsor boxes: something heavy is walking toward you, and each step makes the catwalk ring like a struck bell. Then a lighter sound, a quick double tap of padded feet, comes from the other side. You stop between two support pylons and let them come.");
            L.push("From the east comes the Forgehound, armored, harnessed, plasma gatling in his arms, every one of his six legs planted with care on a deck that wasn’t built for him. From the west, hopping lightly down from a higher catwalk, comes L.D.C.: the black laquine who used to lounge on a captain’s bed aboard the ship docked a hundred feet away, back when the Jumpers still thought it was theirs.");
            L.push(q("Steele,") + " L.D.C. says, as warmly as if you were old friends. " + q("You know what you cost me, babe? That ship. My cabin. My girls. Half my crew went over to Vanika the minute word got around that some rusher walked into my bedroom and walked out with my lieutenant’s gun.") + " His ears tip back. " + q("She runs the HQ now and lets me sit in the booth like a pet. So I went looking for somebody else with a grudge."));
            L.push(houndGrudge() + " He racks the gatling with one hand. It whines up to speed and settles into a low, hungry hum.");
            L.push(byPers("You try to talk it down: they both lost a fight, and nobody has to lose another one. L.D.C. laughs like you told a very good joke.",
                "You ask if this is a date. L.D.C. laughs. The Forgehound doesn’t.",
                "You tell them they should have stayed beaten. L.D.C.’s smile doesn’t move, but the Forgehound’s claws dig grooves into the deck."));
            L.push(crew.length ? "His eyes flick over " + listNames(crew) + ". " + q("And you brought friends. Good. I’ve got a collar for every one of you, and room on the bed.") : q("I’ve got a collar with your name on it,") + " L.D.C. says. " + q("Engraved and everything. You’ll look real cute in it."));
            L.push("He pulls a hooked prod from his hip and thumbs it on. Blue sparks crawl over the tip. Behind you the Forgehound’s gatling spins up to a scream. There’s no room on a catwalk to run.");
        } else {
            L.push(pick([
                "The catwalk rings under heavy, careful steps. You know that rhythm by now: six legs, one leithan, too much plasma.",
                "A gold earring glints on the walkway ahead of you, and above it a pair of long black ears. L.D.C. is leaning on the railing like he’s been waiting for a bus.",
                "The repulsor boxes flare and the scaffold sways as something enormous drops onto the deck behind you. You don’t have to turn around to know who it is."]));
            L.push("L.D.C. and the Forgehound close in from either side, the way they did last time and the time before. They’re getting good at this: the laquine stays light and loose, always moving, while the leithan plants himself and makes the catwalk his.");
            var won = num("TN_ZR_WON_UP"), lost = num("TN_ZR_LOST");
            L.push(won > lost
                ? q("Steele! Babe!") + " L.D.C. calls. " + q("You keep winning, and I keep coming back. One of us is gonna get bored first, and I got all the time in the world.")
                : q("Back for more?") + " L.D.C. grins. " + q("Last time you looked real good on your knees. Let’s see if you remember the way down."));
            L.push(houndGrudge());
            L.push(byBody("You set your feet on the deck.", "You plant your hooves and lower your tauric body, ready to charge.", "You coil low, ready to strike.", "You shift your weight and pull yourself into a tighter, firmer shape.")
                + " " + byPers("You tell them, one more time, that you’d rather not do this.", "You tell L.D.C. he’s getting predictable.", "You tell them you’ll put them down as many times as it takes."));
            L.push(crew.length ? listNames(crew) + (crew.length > 1 ? " spread out" : " moves") + " beside you, and L.D.C.’s smile gets a little wider, like he’s counting necks." : "You’re alone up here, and L.D.C. knows it. He keeps glancing at your throat.");
            L.push("The prod sparks. The gatling spins up. Here they come.");
        }
        out(paras(L));
        clearMenu();
        addButton(0, "Fight", function () { startFight("foundry"); }, "Fight", "Fight L.D.C. and the Forgehound.");
        return true;
    }
    function minesEncounter() {
        clearOutput(); busts(true);
        bump("TN_ZR_MET"); setF("TN_ZR_LAST", now());
        var crew = partyNames();
        var L = [];
        L.push("The mine tunnel opens into a wide chamber full of abandoned ore carts and dripping pipes, and the first thing you notice is that the slaves who usually work this seam are gone. The second thing is the laughter: a lot of it, bouncy and bored and coming from the dark at the edges of the room.");
        L.push("L.D.C. steps out from behind a rusted cart with his prod over one shoulder. The Forgehound is already there, hunkered down in the shadow of a support column with his gatling resting on a cart’s lip. " + q("Welcome to the low road, Steele,") + " L.D.C. calls. " + q("You chased us off the catwalks. Fine. Down here I’ve still got friends."));
        L.push("Jumpers drop from the pipes and pop up from behind the carts, black-and-yellow suits, long ears, too many teeth. Not all of them came for L.D.C., you think: some of them just look bored. But they’re all grinning at you, and they all have darts.");
        L.push(houndGrudge());
        L.push(num("TN_ZR_WON_MINES") > 0
            ? q("You got lucky last time,") + " L.D.C. says. " + q("We’re still breathing, ain’t we? Still free. You don’t got anything that can hold us.")
            : q("Bet you thought you were done with us,") + " L.D.C. says. " + q("Bunnies don’t stay down, babe. We just bounce."));
        L.push((collarsReady() ? "The two collars Urbolg programmed for you sit heavy in your pack. If you can beat them here, you won’t have to do this again. " : "")
            + (crew.length ? listNames(crew) + (crew.length > 1 ? " take" : " takes") + " up a position beside you, counting Jumpers." : "You count Jumpers and don’t like the number."));
        L.push(q("Get ’em!") + " L.D.C. yells, and the whole chamber jumps at once.");
        out(paras(L));
        clearMenu();
        addButton(0, "Fight", function () { startFight("mines"); }, "Fight", "Fight L.D.C., the Forgehound and their Jumpers.");
        return true;
    }
    function startFight(where) {
        st = { kind: where, ldc: makeLdc(where), hound: makeHound(where), jumpers: [], vanika: null, guards: [], sophoraSpoke: false };
        var foes = [st.ldc, st.hound];
        if (where === "mines") { var n = 2 + R(3); for (var i = 0; i < n; i++) st.jumpers.push(makeJumper()); foes = foes.concat(st.jumpers); }
        var cm = CM();
        cm.newGroundCombat();
        cm.setFriendlyActors(pc);
        cm.setHostileActors(foes);
        cm.victoryScene(victory);
        cm.lossScene(loss);
        cm.displayLocation(where === "mines" ? "MINES" : "SCAFFOLD");
        cm.encounterTextGenerator(function () {
            var up = hostiles().filter(alive).length;
            return (where === "mines" ? "L.D.C. and the Forgehound fight you in the mines, their Jumpers bouncing around the edges of the chamber. " : "L.D.C. and the Forgehound have you pinned between them on the foundry scaffold. ")
                + (up === 1 ? "One enemy is" : up + " enemies are") + " still standing.";
        });
        cm.beginCombat();
    }

    /* ---------- Gear checks ---------- */
    function hasWhip() {
        return P(function () {
            var w = pc.inventory.meleeWeapon;
            var s = (w.getClassName ? w.getClassName() : "") + " " + w.longName + " " + w.shortName;
            return /whip|lash/i.test(s);
        }, false);
    }
    function hasNet() {
        return P(function () {
            var w = pc.inventory.rangedWeapon;
            var s = (w.getClassName ? w.getClassName() : "") + " " + w.longName + " " + w.shortName;
            return /RPRNetLauncher|net launcher|net-launcher|netlauncher/i.test(s);
        }, false);
    }
    function whipName() { return P(function () { return pc.inventory.meleeWeapon.longName; }, "whip"); }
    function netName() { return P(function () { return pc.inventory.rangedWeapon.longName; }, "net launcher"); }

    /* ---------- Victory ---------- */
    function victory() {
        clearOutput(); busts(st.kind === "mines");
        if (st.kind === "vanika") return vanikaWin();
        var crew = fightNames();
        var L = [];
        var mines = st.kind === "mines";
        if (mines) bump("TN_ZR_WON_MINES"); else bump("TN_ZR_WON_UP");
        L.push(mines
            ? "The last Jumper takes one look at the pile of her friends groaning among the ore carts, says something very rude, and bounds off into the dark. The chamber goes quiet except for the drip of the pipes and two sets of ragged breathing."
            : "The catwalk stops shaking. L.D.C. is down on one knee with his prod lying a few feet away, still sparking, and the Forgehound has sagged onto his haunches against the railing, his gatling cooling in a slow tick-tick-tick beside him.");
        L.push("L.D.C. wipes his mouth on the back of his wrist and looks at the blood there like it’s a personal insult. " + q("Okay,") + " he says. " + q("Okay. You hit hard, babe. I’ll give you that.") + " He tries to stand, thinks better of it, and stays down.");
        L.push("The Forgehound says nothing for a long moment. Then he lifts his huge head and looks at you, and there’s no shame in it, only a slow, banked anger. " + q("Again,") + " he rumbles. It isn’t a request. It’s a promise.");
        L.push(crew.length
            ? listNames(crew) + (crew.length > 1 ? " keep" : " keeps") + " a weapon on them while you catch your breath. " + byPers("You make sure nobody is hurt worse than they have to be.", "You can’t help grinning at the sight of the two of them sulking side by side.", "You let them sit in their defeat for a while before you say anything.")
            : byPers("You keep your distance and check that neither of them is badly hurt. They aren’t: just beaten.", "You stroll a slow circle around them, enjoying the view a little more than you should.", "You stand over them and let them feel how badly they lost."));
        L.push(byBody("Your " + "[pc.legs] are shaking from the fight, but you stay on your feet.", "Your flanks are heaving, and your hooves leave scuff marks on the deck as you circle them.", "You coil around them at a safe distance, your tail twitching.", "Your body is still rippling from the blows you took, but you pull yourself back into shape."));
        if (!mines && num("TN_ZR_WON_UP") >= settings.wins) {
            setStage(2);
            L.push("L.D.C. finally drags himself up by the railing and spits over the side. " + q("Fine. Fine! You own the catwalks, rusher. Enjoy ’em.") + " He looks at the Forgehound, and something passes between them. " + q("We’re going down where I still got friends. You want us, come find us in the mines. Bring a lot of friends of your own."));
            L.push("They limp off toward the cargo elevator together. The last you see of them is the Forgehound’s tail vanishing as the doors slide shut, and L.D.C. waving at you, cheerful as ever, with only his middle finger. <b>They’ve moved down to Zhèng Shi’s mines.</b>");
        } else if (mines && !collarsReady()) {
            L.push("You know they’ll be back. You could beat them like this every week for the rest of your life and they’d still be back. If you want this to end, you need something that holds. A collar, maybe two. Inessa’s shop on Tavros sells restraint collars, and Urbolg in the hangar could make them do a lot more than look pretty.");
            L.push("L.D.C. catches you looking at his neck and laughs, a little shakily. " + q("Don’t even think about it, babe. Nothin’ you got can hold a bunny.") + " The Forgehound grunts in what might be agreement. Then, while you’re deciding what to do with them, they make a break for it, and the dark swallows them both.");
        } else if (mines) {
            L.push("You feel the weight of Urbolg’s two collars in your pack. Their little status lights are blinking green. L.D.C. sees your hand drift toward them, and for the first time since you met him, his smile slips.");
            L.push(q("Babe. Hey. Let’s talk about this.") + " He glances at the Forgehound. The Forgehound is already measuring the distance to the tunnel mouth. " + q("You’re not that kind of rusher. Right?"));
        } else {
            L.push(q("This ain’t over,") + " L.D.C. promises, as the two of them drag themselves upright. " + q("You won this round. I’m gonna keep count."));
            L.push("You could let them go. Or you could take what a winner takes on Zhèng Shi.");
        }
        out(paras(L));
        victoryMenu();
    }
    function victoryMenu() {
        clearMenu();
        var mines = st.kind === "mines";
        var canSex = P(function () { return pc.lust() >= 33; }, true);
        var sexTip = "You aren’t aroused enough for this.";
        if (mines && collarsReady()) {
            addButton(0, "Collar Them", collarThem, "Collar Them", hasWhip() && hasNet()
                ? "End this for good. You have a whip and a net launcher ready, too."
                : "End this for good with Urbolg’s two programmed collars.");
        }
        if (hasCock()) addGatedButton(1, "Fuck L.D.C.", fuckLdc, "Fuck L.D.C.", "Bend the bunny-boss over and fuck him.", canSex, "", sexTip);
        else addDisabledButton(1, "Fuck L.D.C.", "Fuck L.D.C.", "You need a cock for this.");
        addGatedButton(2, "Ride L.D.C.", rideLdc, "Ride L.D.C.", "He’s been showing off that cock all fight. Put it to use.", canSex, "", sexTip);
        addGatedButton(3, "Forgehound", useHound, "Use the Forgehound", hasCock() ? "Mount the big leithan’s tailhole and remind him who won." : "Sit on the big leithan’s face and let his tongue apologize.", canSex, "", sexTip);
        addButton(14, "Leave", function () {
            clearOutput();
            out(mines && !collarsReady() ? "By the time you’ve caught your breath, they’re long gone. You head on." : "You leave them where they fell and move on.");
            CM().genericVictory();
        });
    }
    function addGatedButton(slot, label, fn, tt, tip, ok, a, no) {
        if (ok) addButton(slot, label, fn, tt, tip); else addDisabledButton(slot, label, tt, no);
    }
    function after(mins) {
        P(function () { processTime(mins); });
        P(function () { pc.orgasm(); });
        out("\n\n");
        var mines = st.kind === "mines";
        if (mines && collarsReady()) {
            clearMenu();
            addButton(0, "Collar Them", collarThem, "Collar Them", "They’re still too spent to run. End this.");
            addButton(14, "Leave", function () { clearOutput(); out("You leave them where they lie. They’ll be back."); CM().genericVictory(); });
            return;
        }
        CM().genericVictory();
    }

    function fuckLdc() {
        clearOutput(); P(function () { showBust("LDC"); showName("L.D.C."); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        T.push("You reach down, grab L.D.C. by one gold-ringed ear, and haul him up onto his knees. He yelps, more from surprise than pain, then laughs. " + q("Oh, it’s like that? Babe, you coulda just asked.") + " His suit is already half open; it doesn’t take much to peel it the rest of the way down his lean black-furred body and leave it bunched around his knees.");
        T.push(byBody("You push him forward over " + (st.kind === "mines" ? "the lip of an ore cart" : "the catwalk railing") + " and step in behind him, " + "[pc.eachCock] already stiff and throbbing against the cleft of his ass.",
            "He’s much shorter than your tauric body, so you make him brace himself against " + (st.kind === "mines" ? "an ore cart" : "the railing") + " and rear up over him, your forelegs planted on either side and the weight of your [pc.cocks] settling heavily between his cheeks.",
            "You wind your coils around his legs and waist, lifting his rump where you want it, and draw [pc.eachCock] up along the cleft of his ass.",
            "You flow up against his back, wrapping him in warm goo from the hips down, and press [pc.eachCock] against the cleft of his ass."));
        T.push(byPers(q("Tell me if it’s too much,") + " you tell him, and he laughs, honestly startled. " + q("Babe, I’m a laquine. Nothin’s too much."),
            q("All that talk about collars,") + " you murmur in his ear, " + q("and here you are with your tail up.") + " He snorts. " + q("Bunnies bounce, babe. Shut up and fuck me."),
            q("You lost,") + " you tell him. " + q("Losers bend.") + " He bares his teeth over his shoulder at you, but his tail flicks up and out of your way all the same."));
        T.push("You spit into your hand, slick yourself, and push into him. He’s tight, a hot, clenching ring that grips your [pc.cockHead] and then gives all at once, and L.D.C. lets out a long, shaky groan that echoes off " + (st.kind === "mines" ? "the stone" : "the steel") + ". Under him, his own enormous horsecock is swinging free, half-hard and growing with every inch you feed him.");
        T.push("You find a rhythm, slow at first, then faster as his body learns yours. Every thrust makes his huge cock slap against his belly. The little gasps he makes don’t fit the swagger at all, and you start chasing them deliberately, angling your hips until you find the spot that makes his ears jerk straight up and his toes curl in his boots.");
        T.push(crew.length
            ? listNames(crew) + (crew.length > 1 ? " watch" : " watches") + " from a few paces away, keeping one eye on the Forgehound, who watches too, his tail lashing. " + q("Enjoying the show, big guy?") + " L.D.C. pants at him, and the leithan only growls."
            : "The Forgehound watches from where he slumped, saying nothing, tail lashing. " + q("Enjoying the show, big guy?") + " L.D.C. pants at him, and the leithan only growls.");
        T.push("L.D.C. comes first, without a hand on him: one long shudder and then rope after rope of thick laquine seed splattering " + (st.kind === "mines" ? "the side of the cart" : "the deck through the grating") + ". His ass milks you through it, rhythmic and greedy, and you " + (P(function () { return pc.cockTotal() > 1; }, false) ? "bury your [pc.cockBiggest] deep and let your other " + "[pc.cocksLight] paint his back" : "bury yourself deep") + " as you unload into him with a groan.");
        T.push("When you pull out, he stays bent over for a while, breathing hard, cum dripping down the backs of his thighs. Then he laughs, low and wrecked. " + q("Okay,") + " he says, " + q("okay. That one I’m countin’ as a draw.") + " You leave him to pull his suit back up on his own.");
        out(paras(T));
        after(30);
    }
    function rideLdc() {
        clearOutput(); P(function () { showBust("LDC"); showName("L.D.C."); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        var v = hasVag();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push("L.D.C.’s suit has been hanging open at the crotch since the fight started, and the bulge in it hasn’t gone down one bit. You push him flat on his back with " + byBody("a foot on his chest", "one heavy forehoof on his chest", "a loop of your tail across his chest", "a heavy hand of goo on his chest") + ", reach down, and pull it out: a long, flared slab of black laquine horsecock, already thickening in your hand.");
        T.push(q("Oh, now <i>this</i> I can work with,") + " he grins up at you, ears flopping back against the " + (st.kind === "mines" ? "stone" : "deck") + ". " + q("You wanna ride the bunny, babe? Go on. I won’t even charge you."));
        T.push(byBody("You strip off what you need to and straddle his hips, lining that flared head up with your " + hole + ".",
            "Getting a taur over him takes some doing. In the end you back over him and have him hold his cock straight up while you lower your hindquarters, guiding your " + hole + " down onto his flare by feel alone.",
            "You coil up over him, lift your lower body and lower your " + (v ? "slit" : "[pc.asshole]") + " onto the flared tip, your coils tightening around his legs.",
            "You settle your gooey body down over his hips, letting your " + hole + " swallow up the head of his cock."));
        T.push("He’s big. Very big. You sink down slowly, letting your " + hole + " stretch around the flare and the long, veined shaft behind it, and L.D.C. hisses through his teeth and grips " + byBody("your thighs", "the fur of your flanks", "your coils", "handfuls of your goo") + " hard enough to leave marks. " + (v ? "[pc.cuntChange 0 600]" : "[pc.buttChange 600]"));
        T.push(byPers("You give him a moment. He gives you a look that might be surprise, then gratitude, then he rolls his hips up into you, slow and careful.",
            "You start bouncing on him like it’s a game, just to watch his face, and he laughs and groans and tries to keep up.",
            "You set the pace and don’t let him change it. Every time he tries to thrust up, you sit down hard and pin him."));
        T.push(byGen("Your [pc.cocks] bob" + " against his chest as you ride him, leaking precum into his black fur.",
            "Your [pc.clits] grinds against the root of his cock on every downstroke, sending sparks up your spine.",
            "Your [pc.cocks] slaps his chest and your [pc.clits] grinds against his root on every downstroke.",
            "Every downstroke drives a gasp out of you.") + " " + (crew.length ? "Off to the side, " + listNames(crew) + (crew.length > 1 ? " are" : " is") + " watching the Forgehound, and the Forgehound is watching you." : "The Forgehound, still sprawled where he fell, watches with an unreadable look."));
        T.push("L.D.C. goes over the edge with a strangled sound, his flare blooming wide inside you and pinning you in place as he floods your " + hole + " with hot laquine cum. You come with him, " + byGen("[pc.eachCock] spraying across his chest", "your [pc.vagina 0] clenching around him", "your [pc.cocks] spraying his chest as your [pc.vagina 0] clenches around him", "your whole body shaking") + ".");
        T.push("You climb off when his flare finally softens, and a flood of white runs down the inside of your " + byBody("thighs", "hind legs", "coils", "body") + ". L.D.C. lies there with his arms thrown out and his ears splayed. " + q("Fuck. Okay. Remind me why we’re fightin’ again?") + " You leave him to work it out.");
        out(paras(T));
        P(function () { if (v) pc.loadInCunt(st.ldc, 0); else pc.loadInAss(st.ldc); });
        after(35);
    }
    function useHound() {
        clearOutput(); P(function () { showBust("FORGEHOUND"); showName("THE\nFORGEHOUND"); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        var pegged = num("FORGEHOUND_PEGGED") > 0;
        if (hasCock()) {
            T.push("The Forgehound is still sprawled where he collapsed, six legs folded under him, chest heaving. You walk around behind him, past that long, thick, lashing tail, and put one hand flat on the base of it. He goes very still.");
            T.push(pegged ? q("Not again,") + " he rumbles, but his tail lifts under your hand anyway, slowly, as if it has a mind of its own. " + q("...Stars damn you.") : q("Don’t you even,") + " he rumbles, but he doesn’t move, and after a long, tense moment his tail lifts out of your way.");
            T.push(byBody("He’s far too tall for you to reach from the ground, so you climb onto a crate behind him and line [pc.eachCock] up with his tailhole: a tight, dark, muscular pucker under the base of that heavy tail.",
                "You’re tauric too; for once you’re built for this. You rear up and plant your forelegs on his armored hindquarters, letting the weight of your [pc.cocks] drag up between his rear legs to that tight, dark pucker.",
                "You coil up around one of his rear legs to lift yourself and draw [pc.eachCock] up to that tight, dark pucker under the base of his tail.",
                "You flow up his hind legs and settle against his rump, pressing [pc.eachCock] to that tight, dark pucker under his tail."));
            T.push("He’s tight as a vise, and he grunts like you’ve punched him when you push in. But then his whole body shudders, and his front legs fold so that his head goes down and his ass comes up, and the noise he makes next is not anger at all.");
            T.push(byPers("You stroke his flank and tell him he’s doing fine, and he growls at you for it, but he pushes back onto you.", "You slap his armored rump just to hear it ring, and he snarls something filthy in reply and pushes back onto you.", "You grab the base of his tail like a handle and use it, and he takes every thrust with his claws gouging the deck."));
            T.push("Under him, his own massive leithan cock has slid out of its slit and is drooling a puddle onto the " + (st.kind === "mines" ? "stone" : "deck") + ". " + (crew.length ? listNames(crew) + (crew.length > 1 ? " have" : " has") + " gone quiet, watching. " : "") + "L.D.C. whistles. " + q("Damn, big guy. You never take it like that for me."));
            T.push("You come buried to the hilt, flooding him, and the clench of his ass around you is so strong it nearly hurts. The Forgehound bellows and spills too, a hot, heavy gush that soaks the ground under his belly. He stays down for a long time after you pull out, head on his forelegs, tail lying limp and crooked to one side.");
            T.push(q("Next time,") + " he says finally, without lifting his head, " + q("I win.") + " It doesn’t sound like a threat anymore. It sounds like he’s thinking about what he’d do with you.");
        } else {
            T.push("The Forgehound is still sprawled where he collapsed. You walk up to his head, which is level with your " + byBody("waist", "chest", "coils", "middle") + " even with him lying down, and look him in his burning eyes.");
            T.push(q("You lost,") + " you tell him. " + q("You know what losers do on this station.") + " He bares his teeth. Then he looks down at your " + (nude() ? "bare crotch" : "[pc.lowerGarments]") + ", and slowly, very slowly, his long tongue slides out between them.");
            T.push(byBody("You " + (nude() ? "" : "strip and ") + "straddle his huge snout, bracing yourself on the scaled plates over his eyes.",
                "There’s no straddling anything with a taur body. Instead you turn around and back your hindquarters up over his muzzle, and he has to lift his head to reach.",
                "You coil up, lifting your lower body over his snout.",
                "You slide over his muzzle and settle there."));
            T.push(byGen("", "His tongue is long, hot and rough, and the first stroke of it up your [pc.vagina 0] makes your knees go weak.", "His tongue is long, hot and rough. It drags up your [pc.vagina 0], then curls around [pc.eachCock] like a hand.", "His tongue is long, hot and rough, and it drags slowly over your [pc.asshole] and up your taint in a way that makes you shiver.").replace(/^$/, "His tongue is long, hot and rough."));
            T.push(byPers("You stroke the plates of his skull as he works, telling him he’s good at this, and his ears flick in embarrassment.", "You hum and squirm and give him directions like a nav-computer: left, harder, no, other left. He growls into you, and you laugh.", "You grind down on his face and keep him there, and every time he slows you press down harder."));
            T.push((crew.length ? listNames(crew) + (crew.length > 1 ? " stand guard" : " stands guard") + " over L.D.C., who watches with his ears perked. " : "L.D.C. watches from where he sits, ears perked. ") + q("Damn, big guy,") + " he says. " + q("Didn’t know you could do that with your mouth."));
            T.push("You come hard against his muzzle, " + byGen("", "your [pc.vagina 0] gushing over his scales", "your [pc.cocks] spraying his plates while your pussy gushes", "shaking from head to tail") + ". When you step away, he licks his lips once, slowly, and won’t meet your eyes. " + q("Next time,") + " he mutters, " + q("you’re on your back."));
        }
        out(paras(T));
        after(35);
    }

    /* ---------- Collaring ---------- */
    function collarThem() {
        clearOutput(); P(function () { showBust("LDC", "FORGEHOUND"); showName("COLLARED"); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        var special = hasWhip() && hasNet();
        take("ob", 2);
        setF("TN_ZR_CAPTURE", special ? 2 : 1);
        if (special) {
            T.push("They make their break at the same moment, the way you knew they would: L.D.C. springs for the pipes overhead, and the Forgehound wheels on his six legs and charges for the tunnel mouth.");
            T.push("Your " + whipName() + " is already in your hand. You crack it low, along the floor, and it snakes out and wraps around the Forgehound’s two front legs mid-stride. You yank. It loops back on itself, then again, and the more he fights it, the tighter it knots. All that bulk was charging forward on legs that can’t move anymore. He hits the ground like a cargo hauler coming in without landing struts, ploughs a furrow through the gravel, and ends up on his side with his legs knotted in a hopeless tangle.");
            T.push("L.D.C. is still in the air. You " + byBody("drop to one knee", "plant your hooves", "rear up on your coils", "brace yourself") + ", bring up your " + netName() + " and fire. The net opens in a wide, glittering web, catches him at the top of his jump and wraps him from ears to ankles. Its anchor weights slam into the stone and bite deep, and the laquine comes down pinned flat to the floor, swearing a blue streak through the mesh.");
            T.push(q("That’s—hey!—that ain’t fair!") + " L.D.C. howls, wriggling. " + q("Who the fuck brings a net to a bunny fight?") + " A few yards away the Forgehound has stopped struggling with the whip and is just lying there, breathing hard, staring at the ceiling like he can’t believe it either.");
        } else {
            T.push("They make their break at the same moment, the way you knew they would. But they’re too slow and too hurt. " + (crew.length ? listNames(crew) + (crew.length > 1 ? " cut" : " cuts") + " off the tunnel mouth, " : "") + "You catch L.D.C. by the ankle in mid-hop and drag him back down, and the Forgehound gets three steps before his wounded leg folds and he goes down on his side in the gravel.");
            T.push("It still takes everything you have. L.D.C. kicks and bites, and you end up kneeling on his back with one arm twisted up between his shoulder blades. The Forgehound has to be held down by " + (crew.length ? listNames(crew) : "your full weight across his neck") + ", snarling the whole time.");
            T.push(q("Babe,") + " L.D.C. pants into the ground, " + q("babe, listen. We can work somethin’ out. I got credits. I got girls. I got—") + " You don’t listen.");
        }
        T.push("Urbolg’s collars click open in your hand. The first goes around L.D.C.’s throat, over the black fur and under the gold chains, and snaps shut with a sound you feel in your teeth. The status light on the back flickers, then glows a calm, steady blue. L.D.C. goes slack all at once, like somebody cut his strings.");
        T.push("The second is harder: the Forgehound’s neck is thick as a tree trunk under his armor plates. Urbolg must have known; the collar unfolds an extra hinged segment you didn’t even notice was there, and then it clicks shut, glows blue, and the huge leithan lets out a long, shaky breath and lays his head down on the ground.");
        T.push(q("...Huh,") + " L.D.C. says, very quietly, after a moment. " + q("So that’s what it feels like.") + " He laughs, small and dazed. " + q("I did this to a lotta people, didn’t I, babe?") + " It’s the first honest thing you’ve heard him say. " + byPers("You tell him it’s over now. Nobody else gets collared.", "You tell him turnabout is fair play, and he laughs again, weakly.", "You tell him yes. He did. And now it’s his turn."));
        T.push("You tell them where to go: back up to the Foundry, to the Forgehound’s old post, and wait there for you. They both say " + q("yes,") + " at the same time, and they go. You can find them there whenever you want. <b>L.D.C. and the Forgehound are collared.</b>");
        T.push("The Jumpers who were watching from the shadows have all vanished. You know where they’re going: up to the HQ, to tell Vanika. With L.D.C. gone, nobody’s going to stop her from taking the whole gang. You have a feeling she’s going to want to talk to you about that.");
        setStage(3);
        setF("TN_ZR_PET_VISITS", 0);
        out(paras(T));
        P(function () { processTime(20); });
        clearMenu();
        addButton(0, "Next", function () { CM().genericVictory(); });
    }

    /* ---------- Loss and the bad end ---------- */
    function loss() {
        clearOutput(); busts(st.kind === "mines");
        if (st.kind === "vanika") return vanikaLoss();
        bump("TN_ZR_LOST");
        var lost = num("TN_ZR_LOST");
        if (settings.losses > 0 && lost >= settings.losses) return badEnd();
        var crew = fightNames(), T = [];
        var hp = P(function () { return pc.HP() <= 0; }, false);
        var v = hasVag();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push(hp
            ? "You go down, and you stay down. The " + (st.kind === "mines" ? "stone" : "deck") + " is cold under your cheek, and you can hear the Forgehound’s gatling spinning down somewhere behind you, slow and satisfied."
            : "You can’t think straight. L.D.C.’s musk is everywhere, and every time he struts past, the heavy sway of his cock pulls your eyes after it. When your " + byBody("[pc.legs]", "forelegs", "coils", "body") + " finally give out, it isn’t from the beating.");
        if (crew.length) T.push(listNames(crew) + (crew.length > 1 ? " are" : " is") + " down too, pinned under " + (st.kind === "mines" ? "a pile of giggling Jumpers" : "the Forgehound’s huge forefoot") + ".");
        T.push("L.D.C. crouches next to your head and ruffles your [pc.hair] like you’re a pet that did a trick. " + q("There you are,") + " he says, beaming. " + q("Took you long enough to figure out who’s in charge, babe."));
        T.push("He pulls something out of a thigh pocket: a strip of black metal with a clasp, not quite finished. " + q("See this? Big guy’s been makin’ it for you. One more link every time you lose.") + " He holds it up against your throat, measuring. " + q("It’s almost done. " + (settings.losses > 0 && lost === settings.losses - 1 ? "Real close now. Next time, babe. Next time." : "Couple more times and it’ll fit just right.")));
        T.push("Then he unzips his suit and shows you what you’ve been staring at all fight. " + byBody("He rolls you onto your belly and hauls your hips up, " + (nude() ? "" : "tearing your [pc.lowerGarments] out of the way, ") + "and the flared head of his huge cock pushes against your " + hole + ".",
            "He walks around to your hindquarters, swatting your flank as he goes, and climbs up behind you on a crate to reach. The flared head of his huge cock pushes against your " + hole + ".",
            "He drags your coils straight and finds your " + (v ? "slit" : "[pc.asshole]") + " by feel, and the flared head of his huge cock pushes against it.",
            "He sinks his hands into your goo and pulls you into shape, and the flared head of his huge cock pushes against your " + hole + "."));
        T.push("He doesn’t rush, and he doesn’t need to. He fucks you with long, lazy strokes, his heavy balls slapping against you, talking the whole time about how good you’ll look in that collar. " + (v ? "[pc.cuntChange 0 600]" : "[pc.buttChange 600]") + " The worst part is that some of it gets through, and " + byGen("your [pc.cocks] throbs against the ground every time he says <i>pet</i>.", "your pussy clenches every time he says <i>pet</i>.", "both your cock and your pussy throb every time he says <i>pet</i>.", "your whole body shivers every time he says <i>pet</i>."));
        T.push("The Forgehound doesn’t join in. He just watches, a dark shape at the edge of your vision, working something small and metal between his huge fingers with a tiny hand torch. Every so often you hear it hiss.");
        T.push("L.D.C. flares inside you and floods you with cum, and you come with him, helplessly. He pats your head when he’s done. " + q("Good. See you real soon.") + " When you finally get up, they’re gone, and you’re dripping, and your neck feels strangely bare.");
        out(paras(T));
        P(function () { if (v) pc.loadInCunt(st.ldc, 0); else pc.loadInAss(st.ldc); });
        P(function () { processTime(45); });
        P(function () { pc.orgasm(); });
        clearMenu();
        addButton(0, "Next", function () { CM().genericLoss(); });
    }
    function badEnd() {
        clearOutput(); P(function () { showBust("LDC", "FORGEHOUND"); showName("BAD\nEND"); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        var v = hasVag();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push("This time, when you go down, L.D.C. doesn’t make a speech. He just holds out his hand, and the Forgehound puts the finished collar in it: black metal, a row of hinged links, a little status light glowing a soft, patient blue at the back.");
        T.push("You try to get up. The Forgehound puts one huge forefoot on your back and you can’t. " + q("Shh, shh,") + " L.D.C. says, kneeling down. " + q("Babe. You fought real good. Nobody’s ever gonna say you didn’t.") + " The collar closes around your throat. It snaps shut, and the world goes very quiet.");
        if (crew.length) T.push("It isn’t the only collar. The Forgehound made one for " + (crew.length > 1 ? "each of your friends" : "your friend") + ", too. You watch " + listNames(crew) + " fight it, and then stop fighting it, one after another, and you can’t remember why that should bother you. They look so peaceful afterward.");
        T.push("The first thing that happens is that you stop being afraid. The second thing is that you start to want things, very much, all of a sudden: to be close to him, to please him, to hear him call you <i>babe</i> again. You crawl to him without being told. He laughs, delighted, and scratches you behind the " + P(function () { return pc.hasEmoteEars() ? "[pc.ears]" : "ear"; }, "ear") + ".");
        T.push("<i>Weeks pass. Maybe months.</i>");
        T.push("L.D.C. has a new place now, down in the mines where nobody from Vanika’s crew comes looking: a cave lined with stolen cushions and blankets, a working holo-screen, and a bed big enough for a laquine and all his pets. You sleep at the foot of it, curled up " + (crew.length ? "with " + listNames(crew) + " in a warm pile, " : "") + "with your collar humming softly against your throat.");
        T.push("The Forgehound lives there too. He goes up to the foundry every day, comes back smelling of hot metal, and sometimes, when L.D.C. is busy, he looks at you for a long time with something like regret. Then the collar hums, and you smile at him, and whatever he was going to say, he never does. On the bad nights he lets you sleep curled against his warm, armored side, and those are good nights.");
        T.push(q("Look at you,") + " L.D.C. says one evening, lounging on his bed while a pair of his old harem girls feed him fruit. " + q("Steele! The rusher! Heir to the big fancy company!") + " He snorts. " + q("And here you are, wagging for me. You know what, babe? I think you’re happier this way.") + " You’re not sure what he means. Of course you’re happy. He’s right here.");
        T.push("He pats the bed, and you climb up eagerly. " + byBody("He pushes you onto your hands and knees", "He has you stand at the foot of the bed, bracing your forelegs on it", "He has you coil up beside him with your tail across his lap", "He pulls you into his lap") + " and slides his huge flared cock into your " + hole + " like it belongs there. It does. He presses the little button on his remote, and pleasure crashes through the collar and into you, and you moan his name like a prayer.");
        T.push("Somewhere far above you, a company with your name on it is being run by your cousin. Somewhere above that, a probe sits waiting for someone to find the next coordinate. You don’t think about any of that anymore. You think about the next time he’ll call you a good pet.");
        T.push("You love him.");
        T.push("You’ll always be there for him, too.");
        out(paras(T));
        P(function () { pc.orgasm(); });
        P(function () { badEnd2(); });
    }
    function badEnd2() {
        if (typeof window.badEnd === "function") window.badEnd();
        else { clearMenu(); addButton(0, "Game Over", window.mainGameMenu); }
    }

    /* ---------- The pets, in the Foundry ---------- */
    function foundryRoom() {
        return P(function () { return window.findRoomByName ? window.findRoomByName(FOUNDRY_ROOM) : null; }, null) || P(function () { return window.rooms[FOUNDRY_IDX]; }, null);
    }
    function freeSlot(from, to) {
        for (var i = from; i <= to; i++) if (!P(function () { return window.hasButton(i); }, false)) return i;
        return -1;
    }
    function hookFoundry() {
        var room = foundryRoom();
        if (!room) return false;
        if (room.runOnEnter && room.runOnEnter[MARK]) return true;
        var orig = room.runOnEnter;
        var w = function () {
            var r = typeof orig === "function" ? orig.apply(this, arguments) : false;
            if (r) return r;
            if (!modOn() || stage() < 3 || f("TN_ZR_FREED")) return r;
            output("\n\nL.D.C. and the Forgehound are here, waiting for you as you told them to. The blue lights on their collars glow softly in the foundry’s gloom.");
            var slot = freeSlot(0, 13);
            if (slot >= 0) addButton(slot, "Your Pets", petsMenu, "Your Pets", "Check on L.D.C. and the Forgehound.");
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        room.runOnEnter = w;
        return true;
    }
    function petsMenu() {
        clearOutput(); P(function () { showBust("LDC", "FORGEHOUND"); showName("YOUR\nPETS"); author("Claude for Neston"); });
        bump("TN_ZR_PET_VISITS");
        var n = num("TN_ZR_PET_VISITS");
        var T = [];
        T.push(n === 1
            ? "They’ve made themselves a corner of the Foundry, beside the cracked cauldron where the Forgehound used to stand guard: two bedrolls, a crate for a table, a hot plate, and a deck of cards so worn the faces have rubbed off. They both stand up when you come in."
            : pick(["They’re playing cards on the crate when you come in. The Forgehound is losing, and isn’t happy about it.",
                "L.D.C. is asleep on the Forgehound’s back, sprawled across his armored shoulders like a cat on a warm engine. The leithan doesn’t dare move.",
                "The Forgehound is hammering something out on a scrap of plate on the cold cauldron lip. L.D.C. is watching and offering advice, all of it bad."]));
        T.push("L.D.C. is still L.D.C.: suit unzipped, ears full of gold, smile too wide. But the collar has sanded the edge off him. He doesn’t posture, doesn’t threaten. " + q("Hey, babe,") + " he says, and it sounds almost shy. " + q("Didn’t think you’d come back to look at us."));
        T.push("The Forgehound just nods to you. His collar sits heavy on his huge neck, and every so often his claws drift up to it, then stop before they touch it. " + q("Boss,") + " he rumbles. You aren’t sure whether he means you or the laquine.");
        T.push(byPers("You ask how they’re holding up, and you mean it.", "You ask if they’re behaving themselves.", "You tell them you’re checking up on your property."));
        T.push(q("Food’s okay,") + " L.D.C. says. " + q("The big guy can cook, if you can believe it. Vanika ain’t been down. Nobody has.") + " He hesitates. " + q("It’s weird, babe. I keep waiting to be mad at you. I know I should be. It just... doesn’t come.") + " He touches the collar, frowning. " + q("Guess that’s the point."));
        T.push("The Forgehound says, " + q("He talks in his sleep. About the girls he collared.") + " L.D.C. glares at him, and the leithan shrugs, unbothered. " + q("Thought you should know."));
        T.push(stage() >= 4
            ? q("Heard Sophora’s runnin’ things now,") + " L.D.C. adds. " + q("Heard she said nobody touches you.") + " He laughs a little. " + q("Kinda wish I’d had her voice back when she was mine to boss around. Would’ve been a lot quieter around here.")
            : q("Vanika took the gang,") + " L.D.C. adds, ears drooping. " + q("All of it. Every Jumper on the station’s hers now, and she’s pissed at you, babe. Real pissed. Watch your back up there."));
        out(paras(T));
        clearMenu();
        addButton(0, "Free Them", freeAsk, "Free Them", "Take their collars off. They’ll leave Zhèng Shi for good.");
        addButton(14, "Leave", window.mainGameMenu);
    }
    function freeAsk() {
        clearOutput();
        out("Take the collars off them? They’ll leave Zhèng Shi for good, and you won’t see them again. You can’t undo this.");
        clearMenu();
        addButton(0, "Free Them", freeThem);
        addButton(1, "Not Now", petsMenu);
    }
    function freeThem() {
        clearOutput(); P(function () { showBust("LDC", "FORGEHOUND"); showName("FREE"); author("Claude for Neston"); });
        var T = [];
        T.push("You thumb the release on L.D.C.’s collar first. It clicks, and the light goes dark, and the laquine sucks in a breath like a man coming up from deep water. Then the Forgehound’s. The heavy collar falls off his neck and clangs on the deckplates.");
        T.push("For a long moment, nobody moves. You watch it come back into their faces: the anger, the pride, everything the collars were holding down. L.D.C.’s hand twitches toward his empty hip where the prod used to hang.");
        T.push("Then he lets it drop. " + q("Why?") + " he asks.");
        T.push(byPers("You tell him nobody should live in one of those. Not even him.", "You tell him it was getting boring, watching him be polite.", "You tell him you’re done with him. Collared or not, he isn’t worth the trouble."));
        T.push("The Forgehound picks up his collar, turns it over in his huge hands, and then crushes it, very slowly, until the metal screams and folds in on itself. He drops the lump. " + q("We’re leaving,") + " he says. " + q("This station. Both of us. There’s a mining hauler out of the hangar tomorrow that needs a smith.") + " He looks at L.D.C. " + q("And a deckhand."));
        T.push(q("A deckhand?") + " L.D.C. says, outraged, then laughs. It’s a real laugh, the first one you’ve heard from him in a while. " + q("Fine. Fine! Gotta start somewhere.") + " He looks at you. " + q("We’re square, babe. Don’t come looking for us."));
        T.push("They’re gone by the next shift. You never see either of them on Zhèng Shi again.");
        setF("TN_ZR_FREED", 1);
        out(paras(T));
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    /* ---------- Vanika ---------- */
    function hqButtons(b) {
        if (!modOn() || stage() !== 3) return b;
        if (typeof b !== "number" || b > 13) return b;
        if (sophoraHealed()) addButton(b++, "Challenge Her", vanikaChallenge, "Challenge Vanika", "Vanika took L.D.C.’s gang. Take it back for Sophora. You’ll need Sophora fighting beside you.");
        else addDisabledButton(b++, "Challenge Her", "Challenge Vanika", "Vanika took L.D.C.’s gang. Only someone the Jumpers would follow could take it from her, and that person needs her voice back first.");
        return b;
    }
    function ldcHqLine() {
        if (!modOn() || stage() < 1) return "";
        if (stage() >= 4) return "Sophora sits in the booth at the back now, cryo-foil across her knees. Vanika is nowhere to be seen.";
        if (stage() >= 3) return "Vanika holds court in the booth at the back, alone. L.D.C.’s side of the booth is empty, and she’s put her boots up on it.";
        return "Vanika holds court in the booth at the back. L.D.C.’s side of the booth is empty these days; word is he’s out hunting you with the Forgehound.";
    }
    function sophoraInParty() {
        return P(function () {
            var ids = window.tnCrewParty && typeof window.tnCrewParty.partyIds === "function" ? window.tnCrewParty.partyIds() : [];
            return ids.indexOf("SOPHORA") >= 0;
        }, false);
    }
    function vanikaChallenge() {
        clearOutput(); P(function () { showBust("SHOCK_HOPPER"); showName("VANIKA"); author("Claude for Neston"); });
        bump("TN_ZR_VANIKA");
        var withSoph = sophoraInParty();
        var T = [];
        T.push("Vanika sees you coming and doesn’t get up. She has a crown now, or near enough: a gold chain that used to hang around L.D.C.’s neck, wound twice around one long blue ear. " + q("Steele,") + " she says. " + q("Come to collar me too? Go on. Try it."));
        T.push("Every Jumper in the HQ has stopped what they’re doing. Some of them are watching you; more of them are watching her, to see what she does. She’s held the gang for a few weeks now, and you can tell from the way they look at her that it isn’t quite settled.");
        T.push(q("You did me a favor, you know,") + " Vanika goes on. " + q("Took out my competition. I oughta thank you. Instead I put a bounty on you. Every Jumper on this rock knows your face.") + " She smiles. " + q("They ain’t gonna stop comin’ for you. Not while I’m in charge."));
        T.push(byPers("You tell her you aren’t here for her. You’re here to end it.", "You tell her the crown’s crooked.", "You tell her she won’t be in charge much longer."));
        T.push(withSoph
            ? "Then Sophora steps out from behind you. The room goes so quiet you can hear the screens buzzing on the far wall. Vanika’s eyes go to the tall black laquine with the scar from ear to throat, and you watch her face go through everything at once: surprise, fear, hate, and something like grief."
            : "You’re alone, or as good as. Vanika looks past you, checks the door, and relaxes a little. Whatever she was afraid you’d bring, you didn’t bring it.");
        T.push(withSoph
            ? q("Vanika,") + " Sophora says, in her low new voice. Vanika flinches like she’s been slapped. " + q("You can step down. Or you can fight. I’d rather you stepped down.")
            : q("Thought so,") + " Vanika says, and stands up, lightning cannon in hand. " + q("Boys! Girls! Show Steele out."));
        T.push(withSoph
            ? q("Over my dead fuckin’ body,") + " Vanika snarls, and she’s up and out of the booth with her lightning cannon humming, and two of her Jumpers step up on either side of her, guns raised, because they don’t know what else to do."
            : "Two Jumpers step up on either side of her, guns raised, and Vanika smiles. It’s her gang now, and she knows it.");
        out(paras(T));
        clearMenu();
        addButton(0, "Fight", startVanika, "Fight", "Fight Vanika and her guards.");
        addButton(14, "Back Off", function () { clearOutput(); out("You raise your hands and back out of the HQ. Vanika laughs at you all the way to the door."); clearMenu(); addButton(0, "Next", window.mainGameMenu); });
    }
    function startVanika() {
        st = { kind: "vanika", ldc: null, hound: null, jumpers: [], vanika: makeVanika(), guards: [makeJumper(), makeJumper()], sophoraSpoke: false };
        var cm = CM();
        cm.newGroundCombat();
        cm.setFriendlyActors(pc);
        cm.setHostileActors([st.vanika].concat(st.guards));
        cm.victoryScene(victory);
        cm.lossScene(loss);
        cm.displayLocation("JUMPER HQ");
        cm.encounterTextGenerator(function () { return "Vanika, the Shock Hopper, fights you in the middle of the Jumper HQ, with every Jumper on the deck watching to see who wins."; });
        cm.beginCombat();
    }
    function vanikaWin() {
        P(function () { showBust("SHOCK_HOPPER", "SOPHORA"); showName("VANIKA"); author("Claude for Neston"); });
        var withSoph = P(function () { return (CM().getFriendlyActors() || []).some(function (c) { return c && c.__tnParty === "SOPHORA"; }); }, false) || sophoraInParty();
        var T = [];
        T.push("Vanika goes down on one knee in the middle of the HQ with her lightning cannon smoking on the floor beside her. Her stolen crown has slipped off her ear. She doesn’t pick it up.");
        if (withSoph) {
            T.push("Sophora walks past you, past Vanika, and picks up the gold chain. She looks at it for a long moment, then drops it in the nearest trash bin. Then she turns around, looks out over the room, and speaks. She doesn’t have to raise her voice. Nobody in the room is breathing.");
            T.push(q("I lost this gang once,") + " she says. " + q("I couldn’t talk, and you all decided I couldn’t lead. Fine. I can talk now. So listen.") + " She points at you without looking at you. " + q("This is Steele. Nobody in this gang touches Steele. Nobody hunts Steele’s ship. Nobody collars Steele’s people. If I hear about it, I deal with it myself.") + " Her ears flatten. " + q("And you all remember how I deal with things."));
            T.push("Nobody argues. One by one, the Jumpers duck their heads, or salute, or just say " + q("yes, boss,") + " and go back to what they were doing, and you realize it’s over. Just like that, the gang is hers again.");
            T.push("Vanika gets up slowly. She looks at Sophora, and for a moment you think she’s going to go for her cannon. Then she just laughs, bitter and tired. " + q("Should’ve let you drown back then,") + " she says. " + q("I kept thinkin’ it.") + " Sophora looks at her. " + q("I know,") + " she says. " + q("Go. Take a ship. Don’t come back.") + " And Vanika goes.");
            T.push("Afterward, Sophora finds you at the door. " + q("Thank you,") + " she says, a little awkwardly. Talking is still new to her. " + q("For the voice. For this.") + " She touches your arm. " + q("I meant it. They won’t touch you. And if they do, you tell me."));
            T.push(byPers("You tell her she earned it.", "You tell her it suits her.", "You tell her not to make you regret it.") + " She smiles, a real one, scar and all. <b>The Jumpers will leave you alone from now on.</b>");
            setStage(4);
            setF("TN_ZR_VANIKA_GONE", 1);
        } else {
            T.push("The Jumpers watch her. They watch you. Nobody moves to help either of you.");
            T.push("Then a couple of them step forward, haul Vanika up by the arms, and drag her toward the back of the HQ. " + q("Get off me! I’m the boss! I’m—") + " A door hisses shut on her voice.");
            T.push("One of the Jumpers who carried her out comes back and looks at you, half amused, half sorry. " + q("You beat her, rusher. Cool. But we ain’t followin’ <i>you</i>. You ain’t a Jumper.") + " She shrugs. " + q("She’ll be back on her feet by tomorrow, and still the boss, unless somebody we’d actually follow shows up."));
            T.push("You look around the room. They all agree with her. There’s only one person on this station they’d follow, and she isn’t standing next to you.");
            T.push("Sophora. If she were here, fighting at your side, with her voice back, they might listen to her.");
            T.push("<b>Bring Sophora with you in your party next time.</b>");
        }
        out(paras(T));
        P(function () { processTime(20); });
        clearMenu();
        addButton(0, "Next", function () { CM().genericVictory(); });
    }
    function vanikaLoss() {
        P(function () { showBust("SHOCK_HOPPER"); showName("VANIKA"); author("Claude for Neston"); });
        var crew = fightNames(), T = [];
        T.push("Lightning crackles through you one last time and you hit the floor of the HQ with your " + byBody("[pc.legs]", "legs", "coils", "body") + " twitching. The room bursts into whoops and catcalls.");
        T.push("Vanika plants a boot on your chest and leans over you, her crown dangling from her ear. " + q("That’s why I’m the boss,") + " she says, loud enough for the whole room. " + q("You hear me? That’s why!"));
        if (crew.length) T.push(listNames(crew) + (crew.length > 1 ? " are" : " is") + " dragged up and shoved toward the door, too.");
        T.push("She leans in closer, so only you can hear. " + q("I ain’t L.D.C.,") + " she says quietly. " + q("I don’t need a collar to keep you down. I just need you to keep comin’ back and losin’ in front of my people. Every time you do, they love me a little more."));
        T.push("Then her Jumpers haul you up and throw you out of the HQ, and the door slams behind you, and the laughter carries on for a long time.");
        T.push("You pick yourself up off the corridor floor. Your whole body aches, and your pride aches worse.");
        T.push("You’re not going to win this alone. You need the one person the Jumpers would follow instead of Vanika.");
        out(paras(T));
        P(function () { processTime(30); });
        clearMenu();
        addButton(0, "Next", function () { CM().genericLoss(); });
    }

    /* ---------- Urbolg programs the collars ---------- */
    function urbolgButton(slot) {
        if (!modOn() || stage() < 1 || stage() >= 3) return;
        if (P(function () { return window.hasButton(slot); }, false)) slot = freeSlot(0, 13);
        if (slot < 0) return;
        if (qty("blank") > 0) addButton(slot, "Collar Work", urbolgCollar, "Collar Work", "Ask Urbolg to program one of Inessa’s collars. <b>Price:</b> " + PROGRAM_PRICE.toLocaleString() + " credits.");
        else addDisabledButton(slot, "Collar Work", "Collar Work", "You need a blank restraint collar first. Inessa’s shop on Tavros sells them.");
    }
    function urbolgCollar() {
        clearOutput(); P(function () { window.urbolg.showAll(); }); P(function () { author("Claude for Neston"); });
        var first = !f("TN_ZR_URBOLG");
        var T = [];
        if (first) {
            T.push("You put one of Inessa’s restraint collars on Urbolg’s workbench. The korgonne picks it up, turns it over, raps the empty housing at the back with a knuckle, and grunts. " + q("Hrm. Tavros leather. Good stitching. Nothing inside."));
            T.push("You explain what you need: a control unit, an obedience lock, something that will make a very angry laquine and a very angry leithan stop coming after you. Urbolg’s ears go flat as you talk.");
            T.push(q("L.D.C.,") + " he says. " + q("Bunny who collars slaves. Hrm.") + " He looks at the collar a long time. " + q("Know what he did with collars like this. Made them myself, once, before I knew. Wish I hadn’t."));
            T.push(q("You want to put one on him.") + " His lip curls back from his teeth, and it takes you a moment to realize he’s smiling. " + q("Good. Fair. Will do it."));
            T.push(q("For leithan, need bigger,") + " he adds, tapping the clasp. " + q("Will put extra segment in. Hinged. Fits any neck."));
            T.push(q("Two thousand credits each. Parts are not cheap. Programming is not cheap.") + " He sets the collar down. " + q("Keyed to you. Only you can open them. Only you can give orders."));
            T.push("You ask how long it will take. He snorts. " + q("Now. Sit. Don’t touch anything."));
            setF("TN_ZR_URBOLG", 1);
        } else {
            T.push("Urbolg sees the collar in your hand and holds out his own without a word. " + q("Another. Hrm. Two thousand.") + " He’s already reaching for his tools.");
        }
        out(paras(T));
        clearMenu();
        if (credits() >= PROGRAM_PRICE) addButton(0, "Pay", urbolgPay, "Pay", "Pay Urbolg " + PROGRAM_PRICE.toLocaleString() + " credits to program one collar.");
        else addDisabledButton(0, "Pay", "Pay", "You can’t afford " + PROGRAM_PRICE.toLocaleString() + " credits.");
        addButton(14, "Back", window.mainGameMenu);
    }
    function urbolgPay() {
        clearOutput(); P(function () { window.urbolg.showAll(); }); P(function () { author("Claude for Neston"); });
        if (qty("blank") < 1 || credits() < PROGRAM_PRICE) { out("Something’s missing. You check your pack and your credit chit and step back."); clearMenu(); addButton(0, "Next", window.mainGameMenu); return; }
        P(function () { pc.credits -= PROGRAM_PRICE; });
        take("blank", 1);
        var ok = give("ob");
        var T = [];
        T.push("Urbolg works fast, hunched over the bench with a magnifier strapped over one eye, muttering in his own language. Sparks spit from his tiny soldering iron. He pries open the housing, fits a tiny black chip, a coil, a power cell no bigger than your thumbnail, and seals it back up.");
        T.push("Then he holds it up to your face. The status light on the back blinks once, red, then settles into a slow green pulse. " + q("Keyed. Yours.") + " He drops it in your palm. " + q("Close it on a neck, it locks. Light goes blue. Then it listens to you."));
        T.push(qty("ob") >= 2 ? "That’s two. Enough for both of them." : "That’s one. You’ll need another for the second neck.");
        if (!ok) T.push("<b>Your pack is full, so Urbolg sets the collar on the bench for you and you make room for it later.</b> (Make room and ask him again; you haven’t lost it.)");
        if (!ok) { P(function () { pc.credits += PROGRAM_PRICE; }); give("blank"); }
        out(paras(T));
        P(function () { processTime(40); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    /* ---------- The truce: Jumpers leave Steele alone ---------- */
    var TRUCE_PROCS = ["boredJumperAttackProc", "boredJumperGangbangProc", "boredJumperSlaveSuitAttackProc"];
    function wrapProc(name) {
        var orig = window[name];
        if (typeof orig !== "function" || orig[MARK]) return !!orig;
        var w = function () {
            if (modOn() && truce()) {
                if (R(3) === 0) output("\n\n" + pick([
                    "A pair of Jumpers bounce past you on the far side of the passage. One of them starts toward you, and the other grabs her arm and hisses something. They both give you a little wave and keep going.",
                    "A bored Jumper sizes you up from a ledge, then recognizes you and pretends very hard to be looking at something else.",
                    "Somewhere nearby, a Jumper whispers, <i>“That’s Sophora’s friend,”</i> and the footsteps that were following you fade away."]));
                return false;
            }
            return orig.apply(this, arguments);
        };
        w[MARK] = true; w.__tnOriginal = orig;
        window[name] = w;
        return true;
    }
    function wrapInterceptors() {
        var orig = window.interceptorsAvailable;
        if (typeof orig !== "function" || orig[MARK]) return !!orig;
        var w = function () { if (modOn() && truce()) return false; return orig.apply(this, arguments); };
        w[MARK] = true; w.__tnOriginal = orig;
        window.interceptorsAvailable = w;
        return true;
    }

    /* ---------- Install (bounded boot, then on button events, no polling) ---------- */
    var done = {};
    function installAll() {
        if (!done.items) done.items = P(ensureItems, false);
        if (!done.shop) done.shop = P(hookShop, false);
        if (!done.foundry) done.foundry = P(hookFoundry, false);
        if (!done.procs) done.procs = TRUCE_PROCS.map(function (n) { return P(function () { return wrapProc(n); }, false); }).every(Boolean);
        if (!done.icpt) done.icpt = P(wrapInterceptors, false);
        if (!done.ev && window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("button", function () { if (!allDone()) P(installAll); return null; }, { owner: MOD_ID });
            done.ev = true;
        }
        return allDone();
    }
    function allDone() { return !!(done.items && done.shop && done.foundry && done.procs && done.icpt && done.ev); }

    /* ---------- Settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk) { if (buf.length) { o += MK.text(buf.join("\n")); buf = []; } o += x.mk; }
            else buf.push(x);
        });
        if (buf.length) o += MK.text(buf.join("\n"));
        return MK.page(o);
    }
    var STAGES = ["Not started (beat L.D.C. aboard the Sidewinder and the Forgehound in the Foundry first)", "Hunting you on the foundry scaffold", "Hiding in the mines with Jumper help", "Collared; Vanika holds the gang", "Sophora holds the gang; Jumpers leave you alone"];
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("After you’ve beaten them once, L.D.C. and the Forgehound team up and hunt you on Zhèng Shi’s foundry scaffold. Beat them enough times and they fall back to the mines, where 2 to 4 Jumpers help them. Beat them there with two of Urbolg’s programmed collars (blank ones from Inessa’s shop on Tavros) and you can collar them both. Lose to them enough times and they collar you and your party: a bad end. Then Vanika takes the gang, and only Sophora (Sophora’s Voice, in your party) can take it back.");
        if (window.flags && window.pc) L.push("<b>This save:</b> " + (STAGES[stage()] || "?") + ". Won upstairs " + num("TN_ZR_WON_UP") + ", in the mines " + num("TN_ZR_WON_MINES") + ", lost " + num("TN_ZR_LOST") + ". Programmed collars: " + qty("ob") + ", blank: " + qty("blank") + ".");
        if (MK) {
            L.push({ mk: MK.choose("freq", "<b>How often</b>", [["rare", "Rare"], ["normal", "Normal"], ["common", "Common"]], settings.freq, "How often they show up on the scaffold or in the mines.") });
            L.push({ mk: MK.choose("wins", "<b>Wins before the mines</b>", WINS.map(function (n) { return [String(n), String(n)]; }), String(settings.wins), "How many times you beat them on the scaffold before they fall back.") });
            L.push({ mk: MK.choose("losses", "<b>Losses before the bad end</b>", LOSSES.map(function (n) { return [String(n), n ? String(n) : "Never"]; }), String(settings.losses), "Counted across all your fights with them. Never = they never finish the collar.") });
        } else {
            L.push("<b>How often:</b> " + cap(settings.freq) + "<button data-mod-act=\"freq\">Change</button>");
            L.push("<b>Wins before the mines:</b> " + settings.wins + "<button data-mod-act=\"wins\">Change</button>");
            L.push("<b>Losses before the bad end:</b> " + (settings.losses || "Never") + "<button data-mod-act=\"losses\">Change</button>");
        }
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "freq" && FREQ[v]) settings.freq = v;
            else if (key === "wins" && WINS.indexOf(Number(v)) >= 0) settings.wins = Number(v);
            else if (key === "losses" && LOSSES.indexOf(Number(v)) >= 0) settings.losses = Number(v);
            saveSettings();
        });
    }
    function onAct(act) {
        if (act === "freq") { var k = ["rare", "normal", "common"]; settings.freq = k[(k.indexOf(settings.freq) + 1) % 3]; }
        if (act === "wins") settings.wins = WINS[(WINS.indexOf(settings.wins) + 1) % WINS.length];
        if (act === "losses") settings.losses = LOSSES[(LOSSES.indexOf(settings.losses) + 1) % LOSSES.length];
        saveSettings();
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "L.D.C. and the Forgehound come back for revenge on Zhèng Shi: scaffold and mine fights, Urbolg’s collars to end it, a bad end if you keep losing, and Vanika’s fight for the Jumpers with Sophora. Off = they never come back.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnZhengRematch = {
        version: "3.4",
        push: function (list, where) { P(function () { installAll(); push(list, where); }); },
        urbolgButton: function (slot) { P(function () { installAll(); urbolgButton(slot); }); },
        hqButtons: function (b) { return P(function () { return hqButtons(b); }, b); },
        hqLine: function () { return P(ldcHqLine, ""); },
        _test: { foundryEncounter: foundryEncounter, minesEncounter: minesEncounter, startFight: startFight, victory: victory, loss: loss, badEnd: badEnd,
            fuckLdc: fuckLdc, rideLdc: rideLdc, useHound: useHound, collarThem: collarThem, petsMenu: petsMenu, freeThem: freeThem,
            vanikaChallenge: vanikaChallenge, startVanika: startVanika, vanikaWin: vanikaWin, vanikaLoss: vanikaLoss,
            urbolgCollar: urbolgCollar, urbolgPay: urbolgPay, eligible: eligible, installAll: installAll, done: done, qty: qty, give: give,
            hasWhip: hasWhip, hasNet: hasNet, settings: settings, state: function () { return st; }, makeLdc: makeLdc, ldcAI: ldcAI,
            pageHtml: pageHtml, onAct: onAct, register: register, classes: classes }
    };

    var tries = 0, regDone = false;
    function boot() {
        if (!regDone) regDone = register();
        var ok = installAll();
        if ((!regDone || !ok) && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    dbg("loaded");
})();
