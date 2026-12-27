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
        T.push("He stops talking after that, which might be a first. His fingers curl white around " + (st.kind === "mines" ? "the cart’s rusted lip" : "the railing") + ", his long ears flop forward over his face, and every breath comes out of him as a soft, broken little " + q("hah") + ". When you slow down to tease him, he pushes back onto you, impatient, chasing it. " + q("Don’t you dare stop, babe. Don’t you fuckin’ dare."));
        T.push(byGen("You reach around and wrap a hand around his cock, and it’s so thick your fingers barely meet. You stroke him in time with your hips, and he swears at you, high and desperate, in three different languages.",
            "",
            "You reach around and wrap a hand around his cock, and it’s so thick your fingers barely meet. You stroke him in time with your hips, and he swears at you, high and desperate, in three different languages.",
            "").replace(/^$/, "You grab a fistful of the gold chains around his neck and pull, just enough to arch his back, and he swears at you, high and desperate, in three different languages.") + " " + q("Fuck, fuck, okay, I get it,") + " he gasps. " + q("I get why they all keep comin’ back for this."));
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
        T.push("You lean down over him as you ride, close enough to smell the expensive cologne he wears over the musk, and he reaches up and catches one of " + byBody("your thighs", "your forelegs", "your coils", "your arms") + " to steady you. For a laquine who brags this much, he’s strangely careful with his hands. " + q("Easy, easy,") + " he murmurs, half to you and half to himself. " + q("Don’t wanna break the rusher. Then who’d I fight?"));
        T.push("It builds slowly and then all at once. His hips start to stutter, his big ears flatten back, and you can feel the flare starting to swell at the end of every stroke, catching on the way out. " + byPers("You tell him it’s okay, he can let go.", "You grin down at him and tell him he’d better not finish first.", "You tell him he comes when you say so, and he whines.") + " " + q("Babe,") + " he gasps. " + q("Babe, babe, I’m—"));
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
            T.push("It takes a while for him to stop fighting it. Every few strokes his pride comes back and he tries to stand, and every time you sink in to the hilt and grind, and his legs fold again. By the fifth or sixth time he’s stopped trying, and he just rocks back onto you with a low, steady rumble deep in his chest that you can feel through your " + byBody("hips", "forelegs", "coils", "whole body") + ".");
            T.push("You run a hand down the ridge of his spine, over the hot plates of his armor and the soot-streaked scales between them. He’s burning up under your palm, a living forge. " + q("Faster,") + " he grunts, and then, like it costs him something, " + q("...please.") + " You give him faster.");
            T.push(byGen("Your [pc.cocks] are slick with his heat now, and every thrust drags a fresh shudder out of all six of his legs.", "", "Your [pc.cocks] are slick with his heat now, and your [pc.vagina 0] drips down your thighs every time your hips slap against him.", "").replace(/^$/, "You can feel your own peak building, low and heavy, every time your hips slap against his scales.") + " The deck rings under his claws. His tail has wrapped itself around your " + byBody("waist", "barrel", "coils", "middle") + " without either of you noticing, holding you to him.");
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
            T.push("He learns fast. Within a minute he’s stopped licking like he’s being punished and started licking like he means it: slow, wide strokes from bottom to top, then the very tip of his tongue flicking in quick, maddening circles. " + byGen("", "He finds your [pc.clit] and stays there.", "He finds your [pc.clit] and stays there, while his tongue keeps coiling around your [pc.cockBiggest].", "He finds the spot that makes you jump and stays there.").replace(/^$/, "He finds the spot that makes you jump and stays there."));
            T.push("You can feel his breath, hot as an open furnace, washing over you with every exhale. His huge forefoot comes up and settles against your " + byBody("back", "flank", "coils", "back") + ", not pinning you, just holding you there, as if he’s worried you’ll leave before he’s done. You aren’t going anywhere.");
            T.push(q("Look at you, big guy,") + " L.D.C. calls from the side. " + q("You’re purrin’. Are leithans s’posed to purr?") + " The Forgehound lifts his muzzle just long enough to growl " + q("Shut up,") + " and then goes straight back to work, deeper and harder than before, as if to prove something.");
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
        T.push("When you try to crawl away, he just catches you by the " + byBody("hips", "base of your tail", "coils", "middle") + " and drags you back onto his cock, and the long slide back in knocks every thought out of your head. " + q("Nah, nah,") + " he says, almost kindly. " + q("We ain’t done. You don’t get to leave till I say.") + " You stop trying to crawl after that.");
        T.push("He changes his pace whenever he feels like it: slow and deep until you’re squirming, then hard and fast until you can’t breathe, then slow again, laughing every time you whimper at the change. Every so often he leans down and bites the back of your neck, just hard enough to sting, right where a collar would sit.");
        T.push(q("You feel that, babe?") + " he whispers. " + q("That’s where it’s gonna go. Right there. And then you ain’t never gonna have to think again. No probes, no cousin, no company. Just this.") + " His flare is swelling now, stretching you wider with every stroke, and you hate how good it sounds.");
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
            if (!modOn() || stage() < 3 || f("TN_ZR_FREED") || aboardPets()) return r;
            if (num("TN_ZR_WITH_BIZZY") === 1) { output("\n\nL.D.C. and the Forgehound’s corner of the Foundry is empty. They’re on Tavros, living with Bizzy."); return r; }
            output("\n\nL.D.C. and the Forgehound are here, waiting for you as you told them to. The blue lights on their collars glow softly in the foundry’s gloom.");
            var slot = freeSlot(0, 13);
            if (slot >= 0) addButton(slot, "Your Pets", petsMenu, "Your Pets", "Check on L.D.C. and the Forgehound.");
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        room.runOnEnter = w;
        return true;
    }
    function petsMenu(who) {
        clearOutput(); petBust(who);
        bump("TN_ZR_PET_VISITS");
        var n = num("TN_ZR_PET_VISITS");
        var T = [];
        if (aboardPets()) {
            T.push(who === "hound" ? "You find the Forgehound at his scrap-built forge in the cargo hold, with L.D.C. perched on a crate nearby, handing him the wrong tools." : who === "ldc" ? "You find L.D.C. sprawled on his bunk, admiring his reflection in a stolen gold plate. The Forgehound is lying on the floor beside the bunk, half asleep." : "You find them both in the cargo hold, by the Forgehound’s little forge.");
            T.push(pick([q("Hey, babe!") + " L.D.C. says, brightening. " + q("This ship’s great. Your galley’s got real coffee. Do you know how long it’s been since I had real coffee?"),
                q("Babe,") + " L.D.C. says, " + q("I counted. You got eleven kinds of hot sauce in the galley. Eleven. I’m gonna try every one.") + " The Forgehound groans like a man who has already tasted several.",
                "L.D.C. waves. The Forgehound nods to you and goes back to his work: he’s been quietly fixing things all over the ship that you didn’t even know were broken."]));
            T.push(q("Boss,") + " the Forgehound rumbles, and this time there’s no doubt who he means.");
            out(paras(T));
            petButtons();
            return;
        }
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
        petButtons();
    }
    /* ---------- The pets: sex, and coming aboard ---------- */
    function aboardPets() { return modOn() && stage() >= 3 && !f("TN_ZR_FREED") && num("TN_ZR_ABOARD") === 1; }
    var probe = false;
    function crewCount() { if (!aboardPets()) return 0; return probe ? 1 : 2; }
    var lastSlots = 0;
    function crewBlurb(slot) {
        lastSlots = 0;
        if (!aboardPets() || slot > 13) return "";
        addButton(slot, "L.D.C.", function () { petsMenu("ldc"); }, "L.D.C.", "Your collared laquine.");
        lastSlots = 1;
        if (slot + 1 <= 13) { addButton(slot + 1, "Forgehound", function () { petsMenu("hound"); }, "The Forgehound", "Your collared leithan smith."); lastSlots = 2; }
        return "\n\n" + pick([
            "The Forgehound has claimed a corner of the cargo hold and built himself a little forge out of scrap and a portable heater. The ring of his hammer carries all through the ship, and L.D.C. sits on a crate nearby, feet swinging, collar glowing blue, handing him the wrong tools.",
            "L.D.C. has taken over a bunk in the crew quarters and decorated it with every shiny thing he could find. The Forgehound sleeps on the floor beside it, because no bunk aboard will hold him, and doesn’t seem to mind.",
            "You can hear L.D.C. somewhere aboard, telling a long story that is probably a lie, and the Forgehound’s low rumble answering him now and then. Their collars glow blue in the dim corridors."]);
    }
    function crewSlots() { return lastSlots; }
    function shipRoomFor2() {
        if (P(function () { return flags.INFINITE_CREW; }, false)) return true;
        var was = num("TN_ZR_ABOARD");
        setF("TN_ZR_ABOARD", 1); probe = true;
        var full = P(function () { return window.fullCrew(); }, true);
        probe = false; setF("TN_ZR_ABOARD", was || undefined);
        return !full;
    }
    function at(foundry, ship) { return aboardPets() ? ship : foundry; }
    function shipMate() {
        if (!aboardPets()) return "";
        var ids = P(function () { return window.crewOnboard(); }, []) || [];
        var names = ids.map(function (k) { return P(function () { return window.chars[k].short; }, ""); }).filter(Boolean);
        return names.length ? pick(names) : "";
    }
    function watchers() {
        if (aboardPets()) { var m = shipMate(); return m ? [m] : []; }
        return partyNames();
    }
    function lustOk() { return P(function () { return pc.lust(); }, 50) >= 33; }
    function petBust(who) {
        P(function () {
            if (who === "ldc") { showBust("LDC"); showName("L.D.C."); }
            else if (who === "hound") { showBust("FORGEHOUND"); showName("THE\nFORGEHOUND"); }
            else { showBust("LDC", "FORGEHOUND"); showName("YOUR\nPETS"); }
            author("Claude for Neston");
        });
    }
    function petCreature(which) { return P(function () { return which === "ldc" ? makeLdc("pet") : makeHound("pet"); }, null); }
    function petAfter(mins, load) {
        P(function () { processTime(mins); });
        P(load);
        P(function () { pc.orgasm(); });
        clearMenu();
        addButton(0, "Next", function () { petsMenu(); });
    }
    function petButtons() {
        clearMenu();
        var lo = lustOk(), why = "You aren’t in the mood right now.";
        addGatedButton(0, "Fuck L.D.C.", petFuckLdc, "Fuck L.D.C.", "Bend your laquine over and take him.", lo && hasCock(), 0, hasCock() ? why : "You need a cock for this.");
        addGatedButton(1, "Ride L.D.C.", petRideLdc, "Ride L.D.C.", "Climb on top of that big laquine horsecock.", lo, 0, why);
        addGatedButton(2, "Mount Hound", petMountHound, "Mount the Forgehound", "Take the Forgehound from behind.", lo && hasCock(), 0, hasCock() ? why : "You need a cock for this.");
        addGatedButton(3, "Under Hound", petUnderHound, "Under the Forgehound", "Let the Forgehound finally get you on your back.", lo, 0, why);
        addGatedButton(4, "Both", petBoth, "Both of Them", "Have both of them at once.", lo, 0, why);
        if (aboardPets()) addButton(5, "Send Back", petSendBack, "Send Them Back", "Send them back to their corner of the Foundry on Zhèng Shi. They’ll wait there.");
        else if (shipRoomFor2()) addButton(5, "Come Aboard", petComeAboard, "Come Aboard", "Bring them both onto your ship as crew.");
        else addDisabledButton(5, "Come Aboard", "Come Aboard", "Your ship needs room for two more crew.");
        addButton(6, "Free Them", freeAsk, "Free Them", "Take their collars off. They’ll leave Zhèng Shi for good.");
        addButton(14, aboardPets() ? "Back" : "Leave", window.mainGameMenu);
    }
    function petComeAboard() {
        clearOutput(); petBust();
        var T = [];
        T.push("You tell them to pack up. They’re coming with you. L.D.C. stares at you for a full second before it lands, and then his ears shoot straight up. " + q("On your ship? Like, crew? For real?"));
        T.push("The Forgehound doesn’t say anything. He just looks around their corner of the Foundry, the bedrolls and the crate and the cold cauldron where he stood guard for years, and then he starts rolling up his tools. It takes him less than five minutes. He doesn’t own much.");
        T.push("L.D.C. owns a great deal, and all of it is shiny. You end up compromising on two bags and one very ugly gold statuette he swears is lucky.");
        T.push("Getting the Forgehound through your airlock is an adventure. He has to duck, then turn sideways, then back up and try again with his tail tucked. Once he’s in, he stands in your corridor for a long moment, looking at the bulkheads with a smith’s eye. " + q("Good welds,") + " he decides. " + q("I can make them better."));
        T.push(byPers("You tell them both to make themselves at home.", "You tell L.D.C. that if anything goes missing from the galley, you’ll know who.", "You tell them where they sleep and what they don’t touch.") + " <b>L.D.C. and the Forgehound have joined your crew.</b>");
        setF("TN_ZR_ABOARD", 1);
        out(paras(T));
        P(function () { processTime(30); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }
    function petSendBack() {
        clearOutput(); petBust();
        out("You tell them you need the space for a while. L.D.C. sighs dramatically and starts packing. " + q("Back to the old corner, big guy. Guess we’ll keep the bedrolls warm.") + " The Forgehound only nods and unbolts his little forge from your cargo deck.");
        out("\n\nThey’ll be waiting in the Foundry on Zhèng Shi when you want them back.");
        setF("TN_ZR_ABOARD", undefined);
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    function petFuckLdc() {
        clearOutput(); petBust("ldc");
        var W = watchers(), T = [];
        T.push(at("You catch L.D.C. by the wrist as he’s dealing out another hand of cards on the crate and tug him to his feet. He goes easily. The Forgehound doesn’t even look up from his cards; he just sighs and gathers the deck.",
            "You find L.D.C. sprawled on his bunk in the crew quarters, polishing one of his ear rings and humming to himself. When you lean in the doorway he looks up, and the ring goes very still in his fingers."));
        T.push(q("Oh,") + " he says, and the collar at his throat pulses a soft, warm blue. " + q("Oh, it’s that kinda visit. Hi, babe.") + " He’s already reaching for the zip of his suit. He never did bother zipping it more than halfway, and it doesn’t take much to peel the rest of it down off his lean black-furred body.");
        T.push(at("You bend him over the crate, scattering the cards. The cold, rough edge of the cauldron is right in front of him, and he grabs its lip with both hands. The Foundry’s distant machinery thumps away below the floor like a heartbeat, and somewhere far off a pour of molten metal hisses.",
            "You push him down onto his own bunk, face-first into a pile of pillows he’s stolen from all over the ship, and he laughs into them. The hum of your ship’s engines thrums up through the mattress, and his shiny treasures jingle on the shelf above him every time the bunk rocks."));
        T.push(byBody("You step in behind him, [pc.eachCock] stiff and throbbing as you drag it up through the cleft of his ass.",
            at("You rear up over him and plant your forelegs on the cauldron’s lip, caging him in under your tauric body, and the weight of your [pc.cocks] settles between his cheeks.",
                "There’s no fitting a taur onto a bunk with him, so you haul him off it onto the deck and rear up over him, forelegs braced against the bulkhead, and the weight of your [pc.cocks] settles between his cheeks."),
            "You wind your coils around his legs and lift his rump where you want it, drawing [pc.eachCock] up along the cleft of his ass.",
            "You flow over his back and hips, wrapping him in warm goo, and press [pc.eachCock] against the cleft of his ass."));
        T.push(byPers(q("Still good?") + " you ask, and he nods quickly. " + q("Better than good, babe. I been thinkin’ about this since last time."),
            q("Look at you,") + " you tease him. " + q("Biggest mouth on Zhèng Shi, and you’re wagging your tail.") + " He flicks it at you. " + q("It’s a cottontail, babe. It don’t wag. It <i>bounces</i>."),
            q("You used to make people beg for this,") + " you tell him. " + q("Your turn.") + " He shivers, and the collar flickers. " + q("...Please, babe. C’mon. Please.")));
        T.push("You slick yourself up and push into him. He opens up for you so much easier than he did in the field. The collar has taken the fight out of his body as well as his mouth, and he melts back onto your [pc.cockBiggest] with a long, happy groan, ears flopping forward over his eyes. Under him, his own huge horsecock swells and drips onto " + at("the scattered cards", "his blanket") + ".");
        T.push("You take your time. Long, deep strokes, all the way out and all the way back in, until he’s shaking and gripping " + at("the cauldron", "the pillows") + " so hard his knuckles stand out under his fur. Every time you bottom out, he lets out the same small, broken sound, and every time it’s a little higher.");
        T.push(W.length
            ? at(listNames(W) + (W.length > 1 ? " have" : " has") + " wandered over from the far side of the Foundry, drawn by the noise, and " + (W.length > 1 ? "are" : "is") + " watching with open interest. L.D.C. notices, and instead of being embarrassed, he arches his back and shows off.",
                W[0] + " walks past the open door of the crew quarters, stops, backs up, and looks in. L.D.C. waves at them with one hand, still bent over, and they walk away shaking their head.")
            : at("The Forgehound has given up on pretending to play cards. He’s watching over his shoulder, tail lashing slow, and when L.D.C. catches his eye, the laquine grins at him, wrecked and shameless.",
                "From somewhere down the corridor you can hear the Forgehound’s hammer stop, then start again, much harder."));
        T.push(byGen("You reach around and wrap your fingers around his cock. You can barely close them. You stroke him to your rhythm and he loses all his words at once.",
            "", "You reach around and wrap your fingers around his cock. You can barely close them. You stroke him to your rhythm, while your own [pc.vagina 0] drips down your thighs, and he loses all his words at once.", "")
            .replace(/^$/, "You grab the gold chains at his throat, right above the collar, and pull until he arches, and he loses all his words at once."));
        T.push("He comes first, completely untouched or nearly so, his whole body seizing around you, rope after rope of thick laquine seed " + at("splashing the side of the cold cauldron", "soaking his own blankets") + ". His ass squeezes you so hard and so rhythmically that you can’t hold back. You bury yourself to the hilt and flood him, " + (P(function () { return pc.cockTotal() > 1; }, false) ? "your other [pc.cocksLight] painting his back," : "") + " groaning into the back of his neck.");
        T.push("Afterward he lies there in the mess with his ears splayed, panting, and reaches back to pat your " + byBody("hip", "foreleg", "coils", "side") + " clumsily. " + q("Good,") + " he says, and then, sounding faintly surprised at himself, " + q("I mean it. That was good. You’re good to me, babe.") + " The collar glows steady and blue under your hand.");
        T.push(at("When you leave, the Forgehound is quietly picking up the cards.", "When you leave, he’s already asleep, curled around his favorite pillow, a little smile on his face."));
        out(paras(T));
        petAfter(40, function () { pc.orgasm(); });
    }

    function petRideLdc() {
        clearOutput(); petBust("ldc");
        var W = watchers(), T = [];
        var v = hasVag();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push(at("L.D.C. is lying on his bedroll with his hands behind his head, staring up at the Foundry’s soot-black ceiling, when you stand over him. He looks up at you, upside down, and grins. " + q("Hey, babe. Come to sit on me?"),
            "L.D.C. is lounging in the ship’s galley with his boots up on the table and a stolen snack in his hand when you walk in. He looks up at you, takes one look at your face, and grins. " + q("Hey, babe. You come to sit on me?")));
        T.push(byPers("You tell him that’s exactly what you came for.", "You tell him he’s a mind reader.", "You don’t answer. You just point at the floor, and he lies down.") + " " + at("You push him flat on the bedroll", "You clear the table with one sweep of your arm and push him flat on his back across it") + ", and his suit is already open. His long black horsecock is stiffening before you even touch it.");
        T.push(byBody((nude() ? "" : "You strip off what you need to and ") + "straddle his hips, lining his flared head up with your " + hole + ".",
            at("A taur needs room, so you back over him there on the Foundry floor and have him hold his cock straight up while you lower your hindquarters onto it, guiding by feel.",
                "A taur on a galley table isn’t happening, so you drag him down onto the deck and back over him, having him hold his cock straight up while you lower your hindquarters onto it."),
            "You coil up over him, lift your lower body and lower your " + (v ? "slit" : "[pc.asshole]") + " onto the flared tip, your coils tightening around his legs.",
            "You settle your gooey body down over his hips and let your " + hole + " swallow the head of his cock."));
        T.push("He’s just as big as you remember. You sink down slowly, and the flare spreads you wide on the way in, then the long veined shaft behind it fills you inch by inch. " + (v ? "[pc.cuntChange 0 600]" : "[pc.buttChange 600]") + " L.D.C. doesn’t hiss or grab this time. He just lies there with his eyes half shut, breathing through his mouth, letting you take every inch at whatever pace you like.");
        T.push(q("Fuck, babe,") + " he breathes. " + q("I used to make people do this for me. Never felt like this.") + " The collar at his throat glows warm and steady. " + q("Feels like... like I’m doin’ somethin’ right, for once."));
        T.push(byPers("You lace your fingers through his and start to rock, slow and gentle, and he follows your lead.",
            "You start bouncing on him like it’s a game, and he laughs, breathless, and tries to keep up.",
            "You set the pace and keep it. When he tries to buck up into you, you sit down hard and he whimpers and stays still."));
        T.push(at("The Foundry’s heat makes it worse and better at once. Sweat runs down your back, and the distant glow of the pour lines turns his black fur bronze. Every slap of skin echoes off the old iron walls and comes back to you twice.",
            "The galley table creaks under you with every downstroke, and somewhere behind you the coffee machine finishes a cycle and beeps, ignored. The ship’s quiet hum makes every sound you two make seem much too loud."));
        T.push(byGen("Your [pc.cocks] bob against his belly as you ride, leaking all over his fur.",
            "Your [pc.clits] grinds against the root of his cock on every downstroke.",
            "Your [pc.cocks] slaps his belly and your [pc.clits] grinds his root on every downstroke.",
            "Every downstroke drives a gasp out of you.") + " " + (W.length
            ? at(listNames(W) + (W.length > 1 ? " are" : " is") + " watching from the shadows by the old crucibles, and L.D.C. waves lazily at them without stopping.",
                W[0] + " walks into the galley, freezes, and walks right back out again. L.D.C. calls " + q("Sorry!") + " after them, not sorry at all.")
            : at("The Forgehound watches from his bedroll, saying nothing, his eyes glowing in the dark.", "Through the deck, you can feel the Forgehound’s hammer working away in the cargo hold, as steady as a metronome.")));
        T.push("His flare starts to bloom at the end of each stroke, catching and tugging on the way up, and you know he’s close. " + q("Can I?") + " he asks. He actually asks. " + byPers("You tell him yes.", "You make him wait two more strokes, just to hear him whine, and then tell him yes.", "You tell him to hold it. He shakes. Then you tell him yes."));
        T.push("He floods you with a groan that comes all the way up from his toes, his flare swelling wide and locking him inside you, pumping hot laquine cum deep into your " + hole + ". You come with him, " + byGen("[pc.eachCock] spraying across his chest", "your [pc.vagina 0] squeezing him through every pulse", "your [pc.cocks] spraying his chest while your [pc.vagina 0] squeezes him", "your whole body shaking") + ".");
        T.push("You stay on him until the flare goes down enough to let you go, and when you finally climb off, a river of white runs down " + byBody("your thighs", "your hind legs", "your coils", "you") + " " + at("onto his bedroll", "onto your galley floor") + ". L.D.C. doesn’t move. He just looks up at you with a lazy, sated smile. " + q("Come back soon, yeah?") + " he says. " + q("I’ll be right here."));
        out(paras(T));
        petAfter(40, function () { var c = petCreature("ldc"); if (v) pc.loadInCunt(c, 0); else pc.loadInAss(c); });
    }

    function petMountHound() {
        clearOutput(); petBust("hound");
        var W = watchers(), T = [];
        T.push(at("The Forgehound is standing at the cold cauldron, hammering a dent out of a scrap of plate, when you walk up behind him and lay a hand on the base of his tail. The hammer stops in mid-air.",
            "The Forgehound is at his little scrap-built forge in your cargo hold, working a glowing bar of metal on an anvil he made out of a spare hull plate, when you walk up behind him and lay a hand on the base of his tail. The hammer stops in mid-air."));
        T.push(q("Boss,") + " he rumbles. He sets the hammer down very carefully. The collar on his thick neck pulses blue, and you watch the fight go out of his shoulders. When it’s gone, what’s left looks a lot like relief. " + q("...Yes."));
        T.push(at("He folds his front legs down, there in the dust and soot of his old post, and lifts his tail without being asked.",
            "He sets the hot bar back in the coals so it won’t cool wrong, then folds his front legs down on your cargo deck and lifts his tail without being asked.") + " His armored hindquarters stand as tall as your chest, and under that thick, heavy tail his hole is a tight, dark, muscled pucker, already twitching.");
        T.push(byBody(at("You drag an empty ingot crate over to stand on and line [pc.eachCock] up with him.", "You stand on a cargo crate to reach, and line [pc.eachCock] up with him."),
            "You’re a taur too, and for once you’re built just right. You rear up and plant your forelegs on his armored rump, and your [pc.cocks] drag up between his hind legs to that tight pucker.",
            "You coil up one of his hind legs to lift yourself and draw [pc.eachCock] up to that tight pucker.",
            "You flow up his hind legs and settle across his rump, pressing [pc.eachCock] to that tight pucker."));
        T.push("He’s still tight, but he doesn’t grunt like you’ve hit him this time. He groans, long and low, and pushes back to meet you, and you sink all the way in on the first stroke. His insides are scorching hot. Even the leithan’s blood runs like it came out of a furnace.");
        T.push(byPers("You run a hand down the long ridge of his spine and tell him he’s doing well. His ears flick, and he groans again.",
            "You slap his armored rump just to hear it ring like a bell, and he snorts something that might be a laugh.",
            "You grab the base of his tail like a handle and start to use him, and he takes every stroke with his claws " + at("gouging the old stone floor", "scraping your deck plates") + "."));
        T.push(at("The noise carries in the Foundry. Every thrust slaps against his hide, and every slap rings off the iron walls and the hanging chains and comes back from three directions at once. Somewhere far below, the pour lines roar and glow, and the heat rises up through the floor into both of you.",
            "His little forge glows next to you, filling the cargo hold with heat and the smell of hot iron, and sweat runs down your back as you work. The coals pop and spit. Every time your hips slap against him, his anvil rings faintly in sympathy."));
        T.push("Under him, his own cock has slid out of its slit and hangs heavy and dripping, a thick, ridged leithan shaft as long as your forearm, leaving a growing puddle " + at("in the soot", "on your deck") + ". He doesn’t touch it. He doesn’t need to.");
        T.push(W.length
            ? at(listNames(W) + (W.length > 1 ? " have" : " has") + " come to watch. L.D.C. too, sitting cross-legged on his bedroll, chin in his hand. " + q("Damn, big guy,") + " he says. " + q("You never take it like that for me."),
                W[0] + " pokes their head into the cargo hold, takes one look and says, " + q("I’ll come back later.") + " L.D.C., perched on a crate nearby, says, " + q("Stay! He likes an audience!") + " The Forgehound growls at both of them.")
            : at("L.D.C. watches from his bedroll, chin in his hand. " + q("Damn, big guy,") + " he says. " + q("You never take it like that for me."),
                "L.D.C. is perched on a crate nearby, swinging his feet and offering commentary. " + q("Harder, babe. He likes it harder. He told me.") + " The Forgehound growls, but doesn’t deny it."));
        T.push(byGen("Your [pc.cocks] are slick with his heat, and you can feel yourself getting close.",
            "", "Your [pc.cocks] are slick with his heat, your [pc.vagina 0] drips down your thighs, and you can feel yourself getting close.", "").replace(/^$/, "You can feel yourself getting close.") + " His tail wraps around your " + byBody("waist", "barrel", "coils", "middle") + ", pulling you into him, holding you there. " + q("Boss,") + " he grunts. " + q("Boss. Don’t pull out."));
        T.push("You don’t. You come buried to the root, flooding his scorching insides, and his whole huge body clenches around you so hard it almost hurts. He bellows, a sound that " + at("echoes through the whole Foundry", "makes your ship’s bulkheads hum") + ", and spills all over the floor in thick, heavy gushes.");
        T.push("Afterward he stays down for a long time, head on his forelegs, tail lying limp. When he finally speaks, it’s barely a rumble. " + q("I hated you, before.") + " A pause. " + q("I don’t remember why.") + " He touches his collar, then lets his hand fall. " + q("I don’t think I want to."));
        out(paras(T));
        petAfter(40, function () { });
    }

    function petUnderHound() {
        clearOutput(); petBust("hound");
        var W = watchers(), T = [];
        var v = hasVag();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push(at("You find the Forgehound sitting by the cold cauldron, his six legs folded under him, eyes half closed in the heat. You walk up and stand right in front of his muzzle until he opens them.",
            "You find the Forgehound in the cargo hold, banking his forge for the night. You walk up and stand right in front of his muzzle until he looks at you."));
        T.push(q("Last time you said I’d be on my back,") + " you remind him. The collar at his throat flares a little brighter. Slowly, his lips pull back from his teeth, and it isn’t quite a snarl. " + q("I remember,") + " he rumbles. " + q("Boss.") + " His cock is already sliding out of its slit, heavy and ridged and hot.");
        T.push(at("He spreads his old work apron over the bedrolls so you won’t lie in the soot, and", "He drags a couple of moving blankets off the cargo racks and spreads them on the deck so you won’t lie on cold metal, and") + " " + byBody("you lie back on it, " + (nude() ? "" : "stripping as you go, ") + "and spread your legs for him.",
            "because there’s no putting a taur on their back, you lie down on your side with your hind legs parted for him instead.",
            "you sprawl out on it, your coils loose and your " + (v ? "slit" : "[pc.asshole]") + " lifted for him.",
            "you spread out across it in a gleaming puddle, shaping your " + hole + " just for him."));
        T.push(byBody("He steps over you, all six legs and all that weight, and lowers himself until his armored belly is a hand’s width above you, like a roof of hot scales.",
            "He steps over your tauric body, his front legs on one side and his middle and hind legs on the other, and lowers his armored belly until it’s just above your flank.",
            "He steps over your coils, careful where he puts his claws, and lowers himself until his armored belly is a hand’s width above you.",
            "He steps over you and lowers himself until his armored belly is a hand’s width above you, like a roof of hot scales.") + " The thick head of his cock finds your " + hole + " and presses. It is much, much bigger than L.D.C.’s.");
        T.push("He goes so slowly it’s almost torture: an inch, a pause while you breathe, another inch. Each ridge on his shaft pops past your entrance one by one, and each one makes you gasp. " + (v ? "[pc.cuntChange 0 900]" : "[pc.buttChange 900]") + " By the time his hips meet yours, you feel full all the way up to your ribs.");
        T.push(byPers(q("Okay?") + " he asks, gruff. You nod, and he lets out a breath like a bellows.",
            "You crack a joke about him needing a bigger warning label, and he snorts so hard he almost slips out.",
            "You tell him to move, and he moves."));
        T.push("He starts to fuck you, slow and heavy and relentless, the way he used to work his hammer: the same steady rhythm, over and over, never faster and never slower, until the rhythm is the only thing in the world. " + byGen("Your [pc.cocks] are trapped between you and his belly plates, rubbed raw and wonderful with every stroke.",
            "Your [pc.vagina 0] clenches and flutters around every ridge.", "Your [pc.cocks] are trapped against his belly plates while your [pc.vagina 0] flutters around every ridge.", "Every stroke presses a breathless sound out of you."));
        T.push(at("The Foundry is roaring below you somewhere, and the heat of it soaks up through the floor and the apron and into your back while the heat of him bears down from above. You’re sandwiched between two furnaces. Sweat beads all over your " + "[pc.skinFurScales]" + ".",
            "The forge is still glowing beside you, and the heat of it and the heat of him wrap around you like a blanket. The cargo hold smells like iron and sweat and leithan musk, and the blankets under you are soaked through."));
        T.push(W.length
            ? at(listNames(W) + (W.length > 1 ? " stand" : " stands") + " guard at the edge of the light with L.D.C., who has a hand stuffed down his suit and isn’t even pretending not to.",
                W[0] + " comes down the ladder into the cargo hold looking for a spare part, sees the Forgehound’s huge tail lashing, and decides the part can wait. L.D.C., watching from the top of a crate stack, gives them a thumbs up.")
            : at("L.D.C. watches from his bedroll with a hand stuffed down his suit, not even pretending not to.", "L.D.C. has climbed up onto a stack of crates to watch, chin on his knees, and every so often he whistles."));
        T.push("When the Forgehound finally comes, the knotty base of his cock swells inside you and he lets out a low, shaking roar " + at("that sends dust sifting down from the rafters", "that rattles the tools on their hooks") + ". The heat of it floods you, more and more of it, until your belly is round and tight with leithan seed. You come apart underneath him, " + byGen("[pc.eachCock] spurting between you", "your [pc.vagina 0] squeezing every ridge", "cock and pussy both", "shaking all over") + ".");
        T.push("He stays over you for a long time, careful not to let his weight down, until his cock finally softens and slides free. Then he lies down next to you and, after a moment’s hesitation, curls his long tail over your " + byBody("legs", "flank", "coils", "body") + ". " + q("Told you,") + " he rumbles. " + q("On your back.") + " There’s something almost like a smile on his scarred face.");
        out(paras(T));
        petAfter(50, function () { var c = petCreature("hound"); if (v) pc.loadInCunt(c, 0); else pc.loadInAss(c); });
    }

    function petBoth() {
        clearOutput(); petBust();
        var W = watchers(), T = [];
        var v = hasVag(), ck = hasCock();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        T.push(at("You call them both over to the bedrolls. L.D.C. drops his cards; the Forgehound sets down his hammer. They exchange a look, the kind of look you only get from two people who have been through a lot together, and then they both look at you.",
            "You call them both down to the cargo hold, where the Forgehound’s forge keeps it warm and the blankets are already spread out on the deck. They exchange a look, the kind of look you only get from two people who have been through a lot together, and then they both look at you."));
        T.push(q("Both of us?") + " L.D.C. says. His collar flickers. " + q("Oh, babe. You sure you can handle that?") + " The Forgehound only rumbles low in his chest, and his cock is already sliding out of its slit.");
        var mode = ck ? "cock" : v ? "dp" : "roast";
        T.push(mode === "cock"
            ? "You put L.D.C. down on his hands and knees in front of you, and the Forgehound plants himself behind you. You can feel the leithan’s heat on your back like an open oven door."
            : mode === "dp"
            ? "You put L.D.C. on his back in front of you, and the Forgehound plants himself behind you. You can feel the leithan’s heat on your back like an open oven door."
            : "You have L.D.C. kneel in front of you with his suit open and his horsecock jutting at your face, while the Forgehound plants himself behind you. You can feel the leithan’s heat on your back like an open oven door.");
        T.push(mode === "cock"
            ? byBody("You push into L.D.C. first, and he moans and pushes back.", "You rear up over L.D.C. and slide into him, and he moans and pushes back, while the Forgehound rears up over your own hindquarters.", "You wind your coils around L.D.C.’s waist and slide into him, and he moans and pushes back.", "You flow over L.D.C. and slide into him, and he moans and pushes back.") + " Then the Forgehound’s cock finds your " + hole + " and pushes, and you’re caught between them."
            : mode === "dp"
            ? byBody("You lower yourself onto L.D.C.’s horsecock, and he moans and grabs your hips.", "You back your hindquarters down onto L.D.C.’s horsecock, and he moans and grabs your flanks, while the Forgehound rears up behind you.", "You coil down onto L.D.C.’s horsecock, and he moans and grabs your coils.", "You settle down onto L.D.C.’s horsecock, and he moans and grabs handfuls of your goo.") + " Then you lean forward over him, and the Forgehound’s cock finds your [pc.asshole] and pushes, and you’re caught between them."
            : byBody("You lean down and take L.D.C.’s flared head into your mouth, and he groans and cups the back of your head.", "You lower your human half and take L.D.C.’s flared head into your mouth, and he groans and cups the back of your head, while the Forgehound rears up over your hindquarters.", "You bend your upper body down and take L.D.C.’s flared head into your mouth, and he groans and cups the back of your head.", "You lean down and take L.D.C.’s flared head into your mouth, and he groans and sinks his fingers into your goo.") + " Then the Forgehound’s cock finds your [pc.asshole] and pushes, and you’re caught between them.");
        T.push((mode === "cock" ? (v ? "[pc.cuntChange 0 900]" : "[pc.buttChange 900]") : mode === "dp" ? "[pc.cuntChange 0 600] [pc.buttChange 900]" : "[pc.buttChange 900]") + " For a moment it’s too much: too hot, too big, too full, the leithan’s ridges dragging inside you while " + (mode === "cock" ? "L.D.C. clenches around you" : mode === "dp" ? "L.D.C.’s flare presses up against him through the thin wall between them" : "L.D.C.’s flare fills your mouth") + ". You can’t do anything but breathe and hold on. Then your body gives, and it isn’t too much anymore. It’s exactly enough.");
        T.push("They find a rhythm together faster than you’d expect. L.D.C. talks the whole time, a stream of breathless filth and praise, while the Forgehound says nothing at all, just works you with his steady hammer-stroke pace. Every thrust from behind drives you forward " + (ck ? "into L.D.C." : "down onto L.D.C.") + ", and every time you move, all three of you move.");
        T.push(byPers("You reach out and find L.D.C.’s hand, and he squeezes yours tight.", "You laugh breathlessly at how ridiculous this is, and L.D.C. laughs too, and the Forgehound growls at you both to concentrate.", "You tell them both to keep going, and they do."));
        T.push(at("The Foundry’s heat rises around the three of you. The cold cauldron looms over the bedrolls like a watching idol, and every sound you make bounces off it. Somewhere below, the pour lines roar, and the light of them turns all three of you gold.",
            "The forge crackles and pops beside you, and its orange light flickers over all three of you. The ship’s deck hums under the blankets, and somewhere above, the life support kicks on and off, and you lose all sense of time."));
        T.push(W.length
            ? at(listNames(W) + (W.length > 1 ? " watch" : " watches") + " the whole thing from the edge of the firelight, and nobody minds.",
                W[0] + " finds out exactly what’s going on in the cargo hold, from the noise alone, and the ship’s intercom stays tactfully silent for the rest of the hour.")
            : at("Nobody comes. The Foundry is yours.", "The rest of the ship stays tactfully quiet."));
        T.push(mode === "cock"
            ? "L.D.C. goes first, spilling all over the blankets under him with a yelp. That squeeze takes you over the edge, and you flood him, and that sets the Forgehound off. He roars, and his knot swells, and he fills you so full your belly swells against L.D.C.’s back."
            : mode === "dp"
            ? "L.D.C. goes first, his flare locking inside you and pumping you full. That sets you off, and your clench sets the Forgehound off. He roars, and his knot swells, and he fills you so full your belly swells round between you and L.D.C."
            : "L.D.C. goes first, his flare swelling on your tongue as he floods your mouth and you swallow and swallow. The Forgehound follows him with a roar, his knot swelling, filling you from behind until your belly is round and tight. You come with them, shaking all over.");
        T.push("The three of you end up in a heap: L.D.C. on the bottom, you in the middle, and the Forgehound curled around you both like a scaled, burning wall. Nobody moves for a long time. Eventually L.D.C. says, muffled, " + q("We should do that again.") + " The Forgehound grunts. You decide that’s a yes.");
        out(paras(T));
        petAfter(60, function () {
            var l = petCreature("ldc"), h = petCreature("hound");
            if (!ck && v) { pc.loadInCunt(l, 0); pc.loadInAss(h); }
            else if (!ck) { pc.loadInMouth(l); pc.loadInAss(h); }
            else if (v) pc.loadInCunt(h, 0); else pc.loadInAss(h);
        });
    }

    function freeAsk() {
        clearOutput();
        out("Take the collars off them? They’ll leave Zhèng Shi for good, and you won’t see them again. You can’t undo this.");
        clearMenu();
        addButton(0, "Free Them", freeThem);
        addButton(1, "Not Now", function () { petsMenu(); });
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
        setF("TN_ZR_ABOARD", undefined);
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

    /* ---------- Bizzy's shows: your pets on her stream ---------- */
    function bizzyOwned() { return num("BIZZY_PORN_STUDIO") >= 1 || num("BIZZY_FLAT") >= 2; }
    function petsCollared() { return modOn() && stage() >= 3 && !f("TN_ZR_FREED"); }
    function withBizzy() { return petsCollared() && num("TN_ZR_WITH_BIZZY") === 1; }
    function bizTier() {
        if (num("BIZZY_FLAT") >= 2) return "flat";
        var s = num("BIZZY_PORN_STUDIO");
        return s >= 6 ? "hyper" : s === 5 ? "studio" : s === 4 ? "huge" : s >= 2 ? "growing" : "fresh";
    }
    function byTier(o) { var t = bizTier(); return o[t] !== undefined ? o[t] : o.other; }
    function inStudio() { var t = bizTier(); return t === "studio" || t === "hyper"; }
    function studioName() { return P(function () { return flags.BIZZY_PORN_STUDIO_NAME; }, "") || "Smutosaur.us"; }
    function channel() { return inStudio() ? studioName() : "Bitch.tv"; }
    function bizMark() {
        var c = num("BIZZY_SLAVER_CHOICE");
        return c === 3 ? "the collar and the tattoo you gave her" : c === 2 ? "the collar you put on her" : c === 1 ? "the tattoo you gave her" : "";
    }
    function doses() { var s = num("BIZZY_PORN_STUDIO"); return s <= 1 ? 0 : s === 2 ? 1 : s === 3 ? 2 : s === 4 ? 3 : 4; }
    function bizBust(who) {
        P(function () {
            var b = window.bizzyBustDisplay ? window.bizzyBustDisplay(true) : "BIZZY";
            if (who === "ldc") showBust(b, "LDC"); else if (who === "hound") showBust(b, "FORGEHOUND"); else showBust(b, "LDC", "FORGEHOUND");
            showName(who === "ldc" ? "BIZZY &\nL.D.C." : who === "hound" ? "BIZZY &\nFORGEHOUND" : "BIZZY &\nYOUR PETS");
            author("Claude for Neston");
        });
    }
    function bizSource() { return withBizzy() ? "stay" : aboardPets() ? "ship" : "foundry"; }
    function bySource(foundry, ship, stay) { var s = bizSource(); return s === "stay" ? stay : s === "ship" ? ship : foundry; }
    function bizWatchers() {
        if (inStudio()) return [];
        var p = partyNames();
        if (p.length) return p;
        if (bizSource() === "ship") { var m = shipMate(); return m ? [m] : []; }
        return [];
    }
    function viewers(peak) {
        var t = bizTier(), s = num("BIZZY_PORN_STUDIO");
        if (!peak) return byTier({ fresh: "a few thousand", growing: s === 2 ? "about twenty thousand" : "a few hundred thousand", huge: "a couple of million", studio: "tens of millions", hyper: "nearly twenty billion", flat: num("BIZZY_FLAT") >= 5 ? "a couple of million" : "a few hundred thousand" });
        return byTier({ fresh: "a hundred and forty thousand", growing: s === 2 ? "nearly a million" : "four million", huge: "forty million", studio: "half a billion", hyper: "over thirty billion", flat: num("BIZZY_FLAT") >= 5 ? "thirty million" : "five million" });
    }
    function chatLines() {
        return pick(["“IS THAT L.D.C.???”", "“the Shock Hopper got COLLARED lmaooo”", "“wait Steele did that??”", "“no way thats the real Forgehound”", "“my cousin got jumped by that rabbit, this is justice”", "“BIZZY YOU ABSOLUTE LEGEND”", "“tipping 500 for the collar alone”"]) + " " +
            pick(["“first time i ever subbed”", "“somebody clip this”", "“the leithan is BIG big”", "“that collar glow tho”", "“Zheng Shi is in SHAMBLES rn”", "“i owe Steele money now apparently”"]);
    }
    var bizMenuSaved = null, bizCap = null, bizCapOpen = false, bizLast0 = null;
    function bizButtonEvent(slot, caption, fn) {
        if (bizCapOpen) { if (slot >= 0 && slot <= 14) bizCap[slot] = { caption: caption, fn: fn }; return null; }
        if (slot === 0) { bizLast0 = { caption: caption, fn: fn }; return null; }
        if (slot === 1 && caption === "Camshow" && bizLast0 && bizLast0.caption === "Appearance") {
            bizCap = {}; bizCap[0] = bizLast0; bizCap[1] = { caption: caption, fn: fn };
            bizCapOpen = true;
            Promise.resolve().then(function () { P(bizCapDone); });
        }
        return null;
    }
    function bizCapDone() {
        bizCapOpen = false;
        if (!petsCollared() || !bizzyOwned()) return;
        bizMenuSaved = bizCap;
        var slot = freeSlot(2, 13);
        if (slot < 0) return;
        addButton(slot, "Pet Show", bizzyShowMenu, "Pet Show", withBizzy() ? "L.D.C. and the Forgehound are staying here with Bizzy. Put on another show, or take them back." : "Put L.D.C., the Forgehound or both of them on Bizzy’s stream, with Bizzy doing the work.");
    }
    function bizzyBack() {
        clearOutput(); P(function () { showBust(window.bizzyBustDisplay ? window.bizzyBustDisplay() : "BIZZY"); showName("Bizzy"); author("Nonesuch"); });
        out("Bizzy stretches, both tails curling, and looks to you to see what you want next.");
        var m = bizMenuSaved;
        if (!m) { clearMenu(); addButton(0, "Next", window.mainGameMenu); return; }
        clearMenu();
        Object.keys(m).forEach(function (k) { var b = m[k]; P(function () { addButton(Number(k), b.caption, b.fn); }); });
        if (!m[14]) addButton(14, "Leave", window.mainGameMenu);
    }
    function bizzyShowMenu() {
        clearOutput(); bizBust("both");
        var T = [];
        if (withBizzy()) {
            T.push(byTier({ studio: "L.D.C. and the Forgehound are in the studio’s green room, where they’ve been living since you left them with Bizzy.", hyper: "L.D.C. and the Forgehound are in the studio’s green room, where they’ve been living since you left them with Bizzy.", other: "L.D.C. and the Forgehound have taken over the far end of Bizzy’s apartment since you left them here." }) + " L.D.C. has a cot covered in gold junk. The Forgehound sleeps on the floor, because nothing here will hold him, and has already fixed the shower, the door and the grav-lift.");
            T.push("Their collars glow blue. " + q("Hey, babe,") + " L.D.C. calls. " + q("Your girl’s makin’ us famous. We gonna do another one?"));
        } else {
            T.push("You tell Bizzy you have an idea for a show, and who you’d put in it. " + byTier({ fresh: "Her ears shoot straight up. " + q("The Shock Hopper? <i>The</i> Shock Hopper? [pc.Mr] Steele, he’s on, like, three wanted lists. He’s on the news.") + " She chews her lip. " + q("...That’s why it would work, isn’t it?"),
                growing: "Bizzy’s eyes go wide, and then sharp. " + q("L.D.C.? From Zhèng Shi? Everyone on the extranet knows who he is. And the leithan... oh, the viewers would go <i>insane</i>."),
                huge: "Bizzy leans forward, her enormous chest heaving on the table. " + q("L.D.C. and the Forgehound. On my stream. Collared.") + " A slow, wicked grin. " + q("[pc.Mr] Steele, you spoil me."),
                studio: "Bizzy is already pulling up the studio schedule on her codex. " + q("A Zhèng Shi special. Collared pirates. We’d bump everything else for that."),
                hyper: "From where she lies cradled on her colossal breasts, Bizzy laughs, a bright, delighted sound. " + q("Twenty billion people watch me, [pc.Mr] Steele. Let’s show them what you caught."),
                flat: "Bizzy, halfway through a stretch, freezes in a perfect split. " + q("The Shock Hopper and the Forgehound? Oh, I could do <i>things</i> with a leithan. The angles!") }));
            T.push(bySource("Your pets are back on Zhèng Shi, in their corner of the Foundry, so you’ll have to send for them and pay their passage. They’ll come; the collars see to that.", "Your pets are aboard your ship. It won’t take long to fetch them.", ""));
        }
        var cool = num("TN_ZR_BIZZY_NEXT") > now();
        T.push(cool ? "<b>Bizzy needs a rest before another show.</b>" : "Who goes on camera?");
        out(paras(T));
        clearMenu();
        var why = "Bizzy needs a rest before another show.";
        addGatedButton(0, "L.D.C.", function () { bizShow("ldc"); }, "L.D.C. Show", "Put L.D.C. on Bizzy’s stream.", !cool, 0, why);
        addGatedButton(1, "Forgehound", function () { bizShow("hound"); }, "Forgehound Show", "Put the Forgehound on Bizzy’s stream.", !cool, 0, why);
        addGatedButton(2, "Both", function () { bizShow("both"); }, "Both of Them", "Put both of your pets on Bizzy’s stream at once.", !cool, 0, why);
        if (withBizzy()) addButton(5, "Take Back", bizTakeBackMenu, "Take Them Back", "Take L.D.C. and the Forgehound away from Bizzy’s. Bizzy’s pay goes back to normal.");
        addButton(14, "Back", bizzyBack);
    }
    function bizShow(who) {
        P(function () { setF("TN_ZR_BIZZY_NEXT", now() + 120); });
        bump("TN_ZR_BIZZY_SHOWS");
        if (who === "ldc") bizShowLdc(); else if (who === "hound") bizShowHound(); else bizShowBoth();
    }
    function bizSteele() {
        var g = byGen(nude() ? "Your [pc.cocks] stand hard and bare" : "Your [pc.cocks] strain against your [pc.lowerGarments]", "Your [pc.vaginas] are slick and aching", "Your [pc.cocks] strain and your [pc.vaginas] drip", "Heat pools low in your belly");
        return byBody("You watch from behind the camera, leaning against the wall. " + g + ", and you don’t bother to hide it.",
            "You’ve folded your legs under you behind the camera, your tauric body taking up a good part of the " + (inStudio() ? "studio floor" : "room") + ". " + g + ", and every shift of your flanks gives you away.",
            "You’re coiled up behind the camera, your tail wound in slow, restless loops. " + g + ", and your coils won’t keep still.",
            "You’ve settled into a soft heap behind the camera, your goo shivering in waves. " + g + ", and your whole body pulses with it.");
    }
    function bizSteeleEnd(what) {
        if (!lustOk()) { P(function () { pc.changeLust(20); }); return "You don’t touch yourself. You just watch, and the heat of it stays with you long after the camera light goes dark."; }
        P(function () { pc.orgasm(); });
        return byGen("You don’t last. You get a hand around [pc.oneCock] and stroke in time with " + what + ", and you come with them, off camera, splattering the floor.",
            "You don’t last. You slip your fingers into your [pc.vagina 0] and work yourself in time with " + what + ", and you come with them, off camera, biting your lip to keep quiet.",
            "You don’t last. One hand on [pc.oneCock], the other buried in your [pc.vagina 0], you come with them, off camera, shaking.",
            "You don’t last. You rub yourself through it until you shudder and come with them, off camera, quiet and hard.");
    }
    function bizArrive(who) {
        var whoName = who === "ldc" ? "L.D.C." : who === "hound" ? "The Forgehound" : "Your pets";
        return bySource(
            "You call Zhèng Shi on your codex and send for them. A few hours later there’s a knock at Bizzy’s door: " + (who === "hound" ? "the Forgehound, alone, ducking under the frame" : who === "ldc" ? "L.D.C. in a borrowed coat, with the Forgehound filling the corridor behind him" : "L.D.C. in a borrowed coat, and the Forgehound filling the corridor behind him") + ". The whole trip, Tavros security never once looked twice at the two most wanted pirates on Zhèng Shi.",
            "You fetch them from your ship. " + whoName + (who === "both" ? " follow" : " follows") + " you down the docks and through the station, collars glowing, and people get out of the way without knowing why.",
            whoName + (who === "both" ? " are" : " is") + " already here, of course. " + (who === "hound" ? "The Forgehound comes out of the back with a wrench still in his hand." : "L.D.C. comes out of the back eating Bizzy’s cereal straight from the box."));
    }
    function bizSet() {
        return byTier({
            fresh: "Bizzy’s apartment isn’t built for this. You shove the couch against the wall and hang a sheet over the window, and Bizzy sets her little camera drone hovering over the rug. It’s the same rug she’s done every show on. " + q("It’s lucky,") + " she says.",
            growing: "Bizzy has upgraded since the early days: two camera drones now, a ring light and a bed bought just for the stream. You push the rest of the furniture into the kitchen to make room.",
            huge: "Bizzy’s apartment has more lights than furniture these days. The camera drones circle the bed, and she arranges herself on it with some care, because her enormous breasts have to be arranged too.",
            studio: "The " + studioName() + " studio hums around you: a lighting rig, half a dozen camera drones, a crew of two who get one look at the leithan and go very quiet. The set is a huge round bed under a hard white light.",
            hyper: "The " + studioName() + " studio has been rebuilt around Bizzy and her breasts. She lies propped on them in the middle of the set like a queen on a throne made of herself, with the drones circling and the counter over the stage already ticking past twenty billion.",
            flat: "Bizzy clears the floor of her apartment down to the mats. Her gymnast’s rings hang from the ceiling, and the camera drones are set low to catch every angle of her lean, flexible body."
        });
    }
    function bizTitle(who) {
        var n = who === "ldc" ? "THE SHOCK HOPPER, COLLARED" : who === "hound" ? "THE FORGEHOUND, COLLARED" : "ZHÈNG SHI’S WORST, COLLARED";
        return "The stream title goes up on " + channel() + ": <b>" + n + " - LIVE WITH BIZZY</b>. Before she even turns the camera on, " + viewers(false) + " people are waiting.";
    }
    function bizDirect() {
        return byPers("You tell everyone the same thing before the light goes on: anybody can stop whenever they want. Bizzy rolls her eyes fondly. L.D.C. looks at you like you’ve grown another head.",
            "You announce that you’re the director, and that the director’s word is law. Bizzy salutes. L.D.C. salutes. The Forgehound does not salute, but he does sit up straighter.",
            "You tell them what you want and how you want it. Nobody argues. Two of them are wearing your collars, and the third " + (bizMark() ? "wears " + bizMark() : "owes you everything she has") + ".");
    }
    function bizShowLdc() {
        clearOutput(); bizBust("ldc");
        var W = bizWatchers(), T = [];
        T.push(bizArrive("ldc"));
        T.push(bizSet());
        T.push(bizTitle("ldc") + " " + bizDirect());
        T.push("L.D.C. struts out under the lights like he owns them, suit already unzipped to the navel, gold glinting in his ears. Then he sees the counter and stops. " + q("That many?") + " The collar pulses at his throat, and the strut softens into something more honest. He looks back at you once, and you nod. He peels the suit the rest of the way off, and his laquine horsecock swings free, black and thick and already half hard.");
        T.push(byTier({
            fresh: "Bizzy is nervous. You can see it in the twitch of her tails. But the moment the light goes red, she changes. " + q("Hi everyone,") + " she purrs to the drone. " + q("Look who [pc.Mr] Steele brought me.") + " She sinks to her knees on her lucky rug, small breasts bare, and takes him in both hands like a prize.",
            growing: "Bizzy kneels on the stream bed, her new breasts full and bouncing, the Tittyblossom still taking hold in her. " + q("You know him,") + " she tells the camera. " + q("Everyone knows him. He used to put collars on girls like me.") + " She runs a finger along L.D.C.’s collar. " + q("Not anymore.") + " Then she wraps her hands around his cock.",
            huge: "Bizzy doesn’t kneel. She can’t, not easily, not with breasts that size. She lies back on the bed instead, lifts those enormous tits in both hands and lets them fall apart, and L.D.C. stares at the valley between them like a man finding water.",
            studio: "Bizzy works the set like the professional she’s become. She circles L.D.C. slowly, letting the drones catch her from every side, talking to the viewers the whole time. " + q("The Shock Hopper. The big, bad laquine of Zhèng Shi.") + " She cups his heavy balls, and his knees nearly give. " + q("Doesn’t look so scary now, does he?"),
            hyper: "Bizzy can barely move, and doesn’t need to. L.D.C. climbs up onto her colossal breasts like a man climbing a hill, and sinks into them up to his waist. His cock vanishes into the softest, warmest place he’s ever been, and he lets out a sound you didn’t know he could make.",
            flat: "Bizzy grabs the gymnast’s rings and lifts herself off the floor, then opens her legs in a perfect, impossible split, held in the air right at the height of L.D.C.’s hips. " + q("Come here, Shock Hopper,") + " she says, and he does."
        }));
        T.push(byTier({
            fresh: "She sucks him like she’s trying to prove something, sloppy and eager, gagging on the flared head and coming back for more. L.D.C. holds very still, ears back, hands hovering near her head and not daring to land.",
            growing: "She works him with her mouth and her new chest together, his length sliding between her breasts and into her lips, over and over. He groans, and the chat goes wild.",
            huge: "He kneels over her and pushes his cock into her cleavage, and it disappears completely. Even a laquine’s horsecock is nothing next to those tits. Bizzy squeezes them together around him and grins up at the camera as he starts to thrust.",
            studio: "She bends him over the edge of the round bed, which he plainly didn’t expect, and works his cock from behind with one hand while she spreads him with the other. The drones swoop in close. The Shock Hopper, getting milked like a prize stud, on " + studioName() + ".",
            hyper: "Bizzy’s breasts swallow him to the chest, and she rocks them, slowly, with her whole body. Each roll drags L.D.C. along in the soft heat, his cock buried in a valley of flesh as wide as a bed. He clings on with both arms.",
            flat: "He takes her there, in the air, her body hanging from the rings and his hands on her hips, and she uses the swing of the rings to fuck herself back onto him, her flexibility putting her at angles no one else could manage."
        }));
        T.push("The chat scrolls so fast it’s a blur. " + chatLines() + " The tip alerts chime one on top of another, until Bizzy mutes them just to hear herself think.");
        T.push(bizSteele());
        T.push(W.length ? listNames(W) + (W.length > 1 ? " are" : " is") + " watching from the kitchen doorway, well out of the camera’s view, and nobody says a word." : bySource("The Forgehound watches from the corridor, a looming shadow just out of frame, arms folded.", "The Forgehound watches from out of frame, arms folded.", "The Forgehound watches from out of frame, arms folded, wearing an apron Bizzy bought him."));
        T.push("L.D.C. lasts longer than you’d bet on, but not by much. " + byTier({
            fresh: "He pulls out of her mouth with a gasp and comes across her face and her small breasts in long, thick ropes, and Bizzy holds still for the camera, licking her lips.",
            growing: "He comes between her breasts, painting her neck and chin, and she laughs and rubs it into her skin for the viewers.",
            huge: "He comes buried in her cleavage, and for a moment nothing shows. Then it wells up between her breasts in a white pool, and Bizzy lets it run down for the drones.",
            studio: "She turns him around at the last moment and takes it on her tongue, then turns to the nearest drone and shows them all.",
            hyper: "He comes somewhere deep in her breasts, and Bizzy moans like she felt every drop. When he finally climbs down, he leaves a white trail behind him.",
            flat: "He comes inside her, still holding her in the air, and she hangs there from the rings afterward, legs still split, dripping for the camera."
        }));
        T.push(bizSteeleEnd("the laquine’s thrusts"));
        T.push("The counter peaks at " + viewers(true) + ". It’s the biggest show Bizzy has ever had, and she stares at the number for a long moment before she remembers to sign off. " + q("Thank you, [pc.Mr] Steele,") + " she says after, softly, when the light is dark. L.D.C., sprawled on the bed, only asks, " + q("Babe. How many people saw my dick?"));
        out(paras(T));
        bizAfter(60);
    }
    function bizShowHound() {
        clearOutput(); bizBust("hound");
        var W = bizWatchers(), T = [];
        T.push(bizArrive("hound"));
        T.push(inStudio() ? bizSet() + " For once, there’s room for him." : bizSet() + " The Forgehound still barely fits. He has to tuck his tail in and fold all six legs to get through to the bedroom, and when he stands up again, his armored back scrapes the ceiling.");
        T.push(bizTitle("hound") + " " + bizDirect());
        T.push("He doesn’t strut like L.D.C. He just walks under the lights and stands there, huge, armored, soot still in the cracks of his plates, and the counter jumps by a hundred thousand in a second. People know what a leithan is. Most of them have never seen one this big up close.");
        T.push("Bizzy walks all the way around him once, very slowly, one hand trailing along his flank. Under his belly, his slit has already begun to part, and his cock slides free: a thick, ridged leithan shaft as long as her forearm, so hot it steams faintly in the cool " + (inStudio() ? "studio" : "apartment") + " air.");
        T.push(byTier({
            fresh: "Bizzy swallows. " + q("Okay,") + " she whispers, off-mic. " + q("Okay. I can do this.") + " She lies down on her rug under him, between his six legs, and takes that burning shaft in both hands. It’s too big for her mouth, so she worships it instead, licking up the ridges, kissing the hot, blunt tip.",
            growing: "Bizzy slides under him on her back, between his forelegs, and wraps her growing breasts around his cock. They aren’t big enough to hold all of it, not yet, so she licks what sticks out, and the Forgehound’s claws dig into the floor.",
            huge: "Bizzy lies under him and lifts her enormous breasts up around his shaft, and they finally meet their match: her tits swallow nearly all of him, ridges and all. He shudders from his shoulders all the way back to his tail.",
            studio: "Bizzy has him stand over the round bed and slides beneath him with a practiced roll. She takes the tip in her mouth and both hands on the shaft, and as the drones sweep under his belly, she starts to suck.",
            hyper: "The Forgehound has to climb onto the set, all six legs, and lower himself over her. His cock disappears into Bizzy’s breasts, all of it, every hot ridged inch, and she sighs like she just sank into a warm bath. The leithan’s whole body shakes.",
            flat: "Bizzy bends backward into a bridge, belly up, beneath him, then lifts one leg straight up past her head. She’s just the right height. When he sinks his hips down, she’s waiting for him, and his cock slides into her inch by burning inch."
        }));
        T.push(byTier({
            fresh: "She ends up taking just the head of him inside her, on her back on her rug under his belly with her tails thrashing, as much as she can and no more, and the chat counts every inch.",
            growing: "He fucks her breasts and her mouth together, slow and careful, his huge body moving over her like a machine. Bizzy moans around him and the chat screams.",
            huge: "He fucks her tits like he’s working a bellows, slow and heavy and strong, and her whole body rocks with each thrust. Every time he pushes through, the tip of him pops out against her chin, and she catches it with her tongue.",
            studio: "Then she has him crouch over the round bed, and she wraps her legs around his foreleg and takes him inside, as much as she can fit, and rides the heat of it, crying out every time a ridge goes in. The crew doesn’t breathe.",
            hyper: "He fucks her breasts the only way a leithan can, with his whole body. The set creaks. The drones have to pull back to fit them both in frame. Bizzy coos at him the whole time, stroking his armored chest.",
            flat: "He fucks her bent in that bridge, her body bowed under him like a bow string, and she holds the pose through every thrust. The viewers who came for the leithan stay for the gymnast."
        }));
        T.push("The chat is pure noise. " + chatLines() + " Someone sends a tip big enough that Bizzy stops for a second and reads it twice.");
        T.push(bizSteele());
        T.push(W.length ? listNames(W) + (W.length > 1 ? " watch" : " watches") + " from the far wall, out of the camera’s view." : "L.D.C. watches from out of frame, sitting on the floor with his knees pulled up. " + q("Show-off,") + " he mutters, but he doesn’t look away once.");
        T.push("The Forgehound comes with a bellow that rattles the " + (inStudio() ? "lighting rig" : "windows") + ". " + byTier({
            fresh: "He floods over Bizzy in thick, scalding ropes, and she squeals and laughs at the heat of it, soaked from her face to her knees.",
            growing: "He erupts between her breasts and over her face, and there’s so much of it that it runs off the bed onto the floor.",
            huge: "He comes inside her cleavage, and it gushes out of her tits like a hot spring. Bizzy throws her head back and lets it pour.",
            studio: "He comes inside her, and her belly swells with it, and when he finally pulls free it floods out over the round bed.",
            hyper: "He comes deep in her breasts, so much that it bubbles up between them in a white, steaming fountain, and Bizzy giggles and lets the drones zoom in.",
            flat: "He comes inside her as she holds the bridge, and her arms finally give out. She collapses onto the mats laughing, dripping, completely spent."
        }));
        T.push(bizSteeleEnd("the leithan’s slow, heavy rhythm"));
        T.push("The counter peaks at " + viewers(true) + ". Bizzy has to lie still for a long time afterward, catching her breath. The Forgehound lowers his head and nudges her, very gently, to see if she’s all right. " + q("Good,") + " Bizzy murmurs. " + q("So good, big guy.") + " He rumbles, and you’re almost sure it’s pride.");
        out(paras(T));
        bizAfter(60);
    }
    function bizShowBoth() {
        clearOutput(); bizBust("both");
        var W = bizWatchers(), T = [];
        T.push(bizArrive("both"));
        T.push(bizSet());
        T.push(bizTitle("both") + " " + bizDirect());
        T.push("They walk out under the lights together: the laquine who ran the Jumpers and the leithan who guarded the Foundry, both wearing your collars, both naked. The counter doesn’t climb. It jumps. By the time Bizzy says hello, it’s doubled.");
        T.push(byTier({
            fresh: "Bizzy is shaking a little, and she grins at the camera to hide it. " + q("This is the biggest thing I’ve ever done,") + " she tells the viewers. " + q("In every way.") + " She takes L.D.C. in her mouth first, kneeling on her lucky rug, with the Forgehound standing over her like a wall.",
            growing: "Bizzy kneels between them, one hand on each cock, her new breasts heaving. " + q("Who wants to see me take both?") + " The answer comes in so many tips the alerts can’t keep up.",
            huge: "Bizzy lies back on the bed and pushes her enormous breasts together, and L.D.C. straddles her chest to slide into her cleavage while the Forgehound lowers himself over her legs.",
            studio: "Bizzy directs them herself, like the star she is: L.D.C. on his back on the round bed, the Forgehound behind, and Bizzy between them. " + q("Lights. Drones. Go.") + " The crew obeys.",
            hyper: "Bizzy lies on her colossal breasts in the middle of the set, and they each take one: L.D.C. sinks into the left, the Forgehound mounts the right, and between them Bizzy laughs and laughs.",
            flat: "Bizzy goes up into the rings, legs split, and they take her from both ends: L.D.C. in her mouth, the Forgehound beneath her, his heat rising into her from below."
        }));
        T.push(byTier({
            fresh: "Then she sinks down onto L.D.C.’s cock on the rug, and the Forgehound lays the hot tip of his against her lips, and she does her best with both. Her best is very good.",
            growing: "She rides L.D.C. and sucks the Forgehound, and when she can’t fit the leithan’s shaft in her mouth anymore she rubs it against her new breasts instead, smearing herself with his heat.",
            huge: "L.D.C. fucks her tits and the Forgehound fucks her pussy, slow and enormous, and Bizzy lies between them like a ship in a storm, rocked by both, her breasts rolling in waves.",
            studio: "She takes L.D.C. in her pussy and the Forgehound’s tip in her ass, a little at a time, crying out at the heat, and the drones circle like they can’t get enough.",
            hyper: "They fuck her breasts in rhythm, one side then the other, and she sways between them like a hammock. Every thrust sends a ripple through her body all the way to her toes.",
            flat: "She hangs between them on the rings, spitroasted in the air, and every time they thrust she swings, and the swing drives her back onto both of them at once."
        }));
        T.push("L.D.C. and the Forgehound look at each other across her, and for a moment there’s something old in it: the boss and the muscle. Then L.D.C. grins, and the Forgehound snorts, and they find a rhythm together, as if they’d practiced. Maybe they have.");
        T.push("The chat can’t keep up with itself. " + chatLines() + " " + chatLines());
        T.push(bizSteele());
        T.push(W.length ? listNames(W) + (W.length > 1 ? " have" : " has") + " given up pretending not to watch and " + (W.length > 1 ? "are" : "is") + " sitting on the kitchen counter, out of frame, staring." : "With both of them on camera, you’re the only audience in the room. That makes it feel like the show is for you.");
        T.push("They come almost together. L.D.C. first, with a yelp, " + byTier({ huge: "into her cleavage", hyper: "deep in her breast", other: "inside her" }) + "; then the Forgehound, with a bellow that rattles the " + (inStudio() ? "lighting rig" : "walls") + ", flooding her with so much scalding heat that she " + byTier({ hyper: "giggles helplessly into the white steam rising off her breasts", other: "screams, and then laughs, and then can’t stop shaking" }) + ".");
        T.push(bizSteeleEnd("the three of them"));
        T.push("The counter peaks at " + viewers(true) + ", and then the number does something Bizzy has never seen it do: it keeps going after the stream ends, as the clips spread. Bizzy lies between your two pets, soaked and glowing, and holds up her codex so you can see. " + q("[pc.Mr] Steele,") + " she says. " + q("I think they could stay. I think they <i>should</i> stay."));
        out(paras(T));
        bizAfter(90);
    }
    function bizAfter(mins) {
        P(function () { processTime(mins); });
        clearMenu();
        addButton(0, "Next", bizStayChoice);
    }
    function bizStayChoice() {
        clearOutput(); bizBust("both");
        if (withBizzy()) {
            out("L.D.C. and the Forgehound head back to their corner of " + (inStudio() ? "the studio" : "Bizzy’s apartment") + " to clean up. They live here now, and Bizzy’s channel has never earned more.");
            clearMenu();
            addButton(0, "Keep Them", bizzyBack, "Keep Them Here", "Leave them where they are.");
            addButton(1, "Take Back", bizTakeBackMenu, "Take Them Back", "Take them away from Bizzy’s. Bizzy’s pay goes back to normal.");
            return;
        }
        var T = [];
        T.push("Afterward, Bizzy runs the numbers, and then runs them again. " + q("[pc.Mr] Steele, if they stayed here with me, if we did this every week...") + " She shows you. With L.D.C. and the Forgehound on the channel, she could bring in three times what she does now.");
        T.push("L.D.C. shrugs. " + q("Beats the Foundry, babe. Her shower’s got hot water.") + " The Forgehound only looks at you, waiting. Whatever you decide, the collars will make them do it.");
        T.push("<b>If they stay, your monthly pay from Bizzy triples.</b> You can take them back whenever you like.");
        out(paras(T));
        clearMenu();
        addButton(0, "Let Them Stay", bizLetStay, "Let Them Stay", "Leave L.D.C. and the Forgehound with Bizzy. Her monthly pay to you triples while they’re here.");
        addButton(1, "Take Home", bizTakeHome, "Take Them Home", bizSource() === "ship" ? "Bring them back to your ship." : "Send them back to their corner of the Foundry on Zhèng Shi.");
    }
    function bizLetStay() {
        clearOutput(); bizBust("both");
        setF("TN_ZR_WITH_BIZZY", 1);
        setF("TN_ZR_ABOARD", undefined);
        out(paras([
            "You tell them they’re staying. Bizzy squeals and throws her arms around you. L.D.C. starts claiming furniture immediately. The Forgehound looks around " + (inStudio() ? "the studio" : "the apartment") + ", sighs, and goes to find out what’s wrong with the plumbing.",
            "<b>L.D.C. and the Forgehound now live with Bizzy. Her monthly pay to you triples while they stay. Take them back any time from Bizzy’s Pet Show menu.</b>"]));
        clearMenu();
        addButton(0, "Next", bizzyBack);
    }
    function bizTakeHome() {
        clearOutput(); bizBust("both");
        out(bizSource() === "ship"
            ? "You tell them to get dressed; they’re coming home with you. L.D.C. steals a box of Bizzy’s cereal on the way out. The Forgehound fixes her door hinge first."
            : "You send them back to Zhèng Shi. L.D.C. steals a box of Bizzy’s cereal on the way out. The Forgehound fixes her door hinge first. They’ll be in their corner of the Foundry when you want them.");
        clearMenu();
        addButton(0, "Next", bizzyBack);
    }
    function bizTakeBackMenu() {
        clearOutput(); bizBust("both");
        out("Take L.D.C. and the Forgehound away from Bizzy’s? Her pay goes back to normal, and you can bring them back for another show any time.");
        clearMenu();
        if (shipRoomFor2()) addButton(0, "To Ship", function () { bizTakeBack(true); }, "To Your Ship", "Bring them aboard as crew.");
        else addDisabledButton(0, "To Ship", "To Your Ship", "Your ship needs room for two more crew.");
        addButton(1, "To Foundry", function () { bizTakeBack(false); }, "To the Foundry", "Send them back to their corner of the Foundry on Zhèng Shi.");
        addButton(14, "Back", bizzyShowMenu);
    }
    function bizTakeBack(ship) {
        clearOutput(); bizBust("both");
        setF("TN_ZR_WITH_BIZZY", undefined);
        setF("TN_ZR_ABOARD", ship ? 1 : undefined);
        out(paras([
            "Bizzy pouts, but she doesn’t argue. " + q("Come back and do another show sometime,") + " she tells them. L.D.C. kisses her cheek. The Forgehound leaves her a toolbox.",
            ship ? "<b>L.D.C. and the Forgehound are back aboard your ship.</b>" : "<b>L.D.C. and the Forgehound are back in their corner of the Foundry on Zhèng Shi.</b>"]));
        clearMenu();
        addButton(0, "Next", bizzyBack);
    }
    function bizzyPay(r) {
        if (!withBizzy() || !bizzyOwned()) return r;
        var n = Number(r);
        return isNaN(n) ? r : n * 3;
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
        if (!done.bizEv && window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("button", function (slot, caption, fn) { return P(function () { return bizButtonEvent(slot, caption, fn); }, null); }, { owner: MOD_ID + "_bizzy" });
            done.bizEv = true;
        }
        return allDone();
    }
    function allDone() { return !!(done.items && done.shop && done.foundry && done.procs && done.icpt && done.ev && done.bizEv); }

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
        L.push("Once they’re collared, Bizzy (if she’s yours) gets a <b>Pet Show</b> button: put L.D.C., the Forgehound or both on her stream. After a show you can let them stay with her, which triples Bizzy’s monthly pay to you, and take them back whenever you like.");
        if (window.flags && window.pc) L.push("<b>This save:</b> " + (STAGES[stage()] || "?") + ". Won upstairs " + num("TN_ZR_WON_UP") + ", in the mines " + num("TN_ZR_WON_MINES") + ", lost " + num("TN_ZR_LOST") + ". Programmed collars: " + qty("ob") + ", blank: " + qty("blank") + "." + (num("TN_ZR_BIZZY_SHOWS") ? " Bizzy shows: " + num("TN_ZR_BIZZY_SHOWS") + (num("TN_ZR_WITH_BIZZY") === 1 ? "; they live with Bizzy now." : ".") : ""));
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
            description: "L.D.C. and the Forgehound come back for revenge on Zhèng Shi: scaffold and mine fights, Urbolg’s collars to end it, a bad end if you keep losing, Vanika’s fight for the Jumpers with Sophora, and shows on Bizzy’s stream once they’re collared. Off = they never come back.",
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
        crewCount: function () { return P(crewCount, 0); },
        crewBlurb: function (slot) { return P(function () { return crewBlurb(slot); }, ""); },
        crewSlots: function () { return lastSlots; },
        bizzyPay: function (r) { return P(function () { return bizzyPay(r); }, r); },
        _test: { foundryEncounter: foundryEncounter, minesEncounter: minesEncounter, startFight: startFight, victory: victory, loss: loss, badEnd: badEnd,
            fuckLdc: fuckLdc, rideLdc: rideLdc, useHound: useHound,
            petFuckLdc: petFuckLdc, petRideLdc: petRideLdc, petMountHound: petMountHound, petUnderHound: petUnderHound, petBoth: petBoth,
            bizzyShowMenu: bizzyShowMenu, bizShow: bizShow, bizStayChoice: bizStayChoice, bizLetStay: bizLetStay, bizTakeHome: bizTakeHome, bizTakeBack: bizTakeBack, bizzyPay: bizzyPay, bizTier: bizTier, withBizzy: withBizzy, bizButtonEvent: bizButtonEvent, bizzyBack: bizzyBack,
            petComeAboard: petComeAboard, petSendBack: petSendBack, aboardPets: aboardPets, crewCount: crewCount, crewBlurb: crewBlurb, shipRoomFor2: shipRoomFor2, collarThem: collarThem, petsMenu: petsMenu, freeThem: freeThem,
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
