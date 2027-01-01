/* TN Crew Toys for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Runtime only, no .mod file. Needs TN_Events (Core).

   The game's own Crew Toy option (in your ship's menu) lets the crew use Steele. This mod adds
   buttons to that menu so the same crewmates can use others aboard too, whether or not Steele is
   a toy:
   - "Share Pets": L.D.C. and the Forgehound, once they're collared and aboard (needs Zheng Shi
     Rematch; "Crew Toys" in the pets' own menu does the same).
   - "Share Viper": the Blue Viper, once she's bought and aboard (needs Snake Collars).
   - "Share Slave": the slavebreaker, while she's aboard.
   - "Share Reaha": Reaha, only while she still owes you her debt; it ends once she's paid it off.
   - "Share Vanika": Vanika, once she's collared and aboard (needs Zheng Shi Rematch; "Crew Toys"
     in her own menu does the same).
   Each turns off with "Keep ...". Now and then, moving around the ship, you walk in on a crewmate
   using one of them: Watch (10+ paragraphs) or Leave Them.
   Dane and Feruze (Nest's ask; with Dane Crew / Feruze Crew, while aboard) use the toys too, only
   ever as the dominants, with their own scenes, and use Steele while Steele is the game's Crew
   Toy (Dane in the quarters, Feruze in the shower). The Crew Toy button shows for them even when
   the game lists nobody else. Flags TN_CT_STEELE_DANE / TN_CT_STEELE_FERUZE count those.
   Settings: Options > TN Mod Settings > "Crew Toys": on/off and how often.
   Flags (saved; named TN_ZR_ because this started inside Zheng Shi Rematch, so saves from then
   keep their choices): TN_ZR_PET_TOY, TN_ZR_TOY_BV, TN_ZR_TOY_SLYV, TN_ZR_TOY_REAHA, TN_ZR_TOY_VANIKA (1 = shared),
   TN_ZR_PET_TOY_LAST (game time of the last scene), TN_ZR_PET_TOY_N, TN_ZR_PT_<crewmate>. */
(function () {
    "use strict";
    if (window.tnCrewToys) return;

    var MOD_ID = "TN_CrewToys";
    var NAME = "Crew Toys";
    var STORE = "tn.crewToys.v1";

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [CrewToys] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[CrewToys] " + msg); } catch (e) {}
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
    function out(t) { output(t); }
    function paras(list) { return list.filter(function (x) { return x; }).join("\n\n"); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function byGen(cock, pussy, both, neither) { return hasCock() && hasVag() ? both : hasCock() ? cock : hasVag() ? pussy : neither; }
    function nude() { return P(function () { return pc.isNude(); }, false); }
    function freeSlot(from, to) {
        for (var i = from; i <= to; i++) if (!P(function () { return window.hasButton(i); }, false)) return i;
        return -1;
    }
    // Zheng Shi Rematch's collared pets, through its own API.
    function ZP() { return P(function () { return window.tnZhengRematch.pets; }, null); }
    function ZV() { return P(function () { return window.tnZhengRematch.vanika; }, null); }
    // Zheng Shi Rematch can take Vanika's horsecock off; her scene text follows.
    function vnc() { return !P(function () { return OTHER_TOYS.VANIKA.cock(); }, true); }
    function vc(withCock, without) { return vnc() ? without : withCock; }
    function zrCollared() { var Z = ZP(); return !!Z && P(Z.collared, false); }
    function zrAboard() { var Z = ZP(); return !!Z && P(Z.aboard, false); }
    function zrBust(who) { var Z = ZP(); if (Z) P(function () { Z.bust(who); }); }
    function zrPic(who) { var Z = ZP(); return Z ? P(function () { return Z.pic(who); }, who === "ldc" ? "LDC" : "FORGEHOUND") : (who === "ldc" ? "LDC" : "FORGEHOUND"); }
    function zrButtons() { var Z = ZP(); if (Z) P(Z.menu); else { clearMenu(); addButton(14, "Back", window.mainGameMenu); } }

    /* ---------- Settings (device-wide) ---------- */
    var TOY_FREQ = { rare: [24 * 60, 10], normal: [12 * 60, 6], often: [6 * 60, 3] };   // [min game minutes between scenes, 1-in-N chance per ship menu]
    var settings = { freq: "normal" };
    function loadSettings() {
        P(function () {
            var raw = localStorage.getItem(STORE);
            if (raw === null) {
                // First run: keep the how-often choice made when this lived inside Zheng Shi Rematch.
                var old = JSON.parse(localStorage.getItem("tn.zhengRematch.v1") || "{}");
                if (TOY_FREQ[old.toy]) settings.freq = old.toy;
                return;
            }
            var s = JSON.parse(raw || "{}");
            if (TOY_FREQ[s.freq]) settings.freq = s.freq;
        });
    }
    function saveSettings() { P(function () { localStorage.setItem(STORE, JSON.stringify(settings)); }); }
    loadSettings();

    /* ---------- The pets: L.D.C. and the Forgehound (Zheng Shi Rematch) ---------- */
    // The game's own Crew Toy option lets the crew use Steele. "Share Pets" in that menu (or "Crew
    // Toys" in the pets' menu) lets the same crewmates use L.D.C. and the Forgehound instead, while
    // they're collared and aboard. It works whether or not Steele is a crew toy. Saved per save:
    // TN_ZR_PET_TOY (1 = on), TN_ZR_PET_TOY_LAST (game time of the last scene), TN_ZR_PET_TOY_N.
    // How often is a device-wide setting (settings.freq): minimum game time between scenes and the
    // chance each time you move around the ship after that.
    // The crewmates the game lets use its crew toy, with the same conditions.
    var TOY_CREW = [
        ["EITAN"], ["PAIGE"], ["RAMIS"], ["DEZIERE"], ["ANNO"], ["OLYMPIA"], ["SYRI"], ["PIPPA"], ["KIRO"], ["ZEROPLUS"],
        ["WULFE", function (c) { return c.isDom(); }],
        ["PAULETTE", function (c) { return c.hasBelt(); }],
        ["REAHA", function (c) { return c.isAmazon(); }],
        ["SHEKKA", function (c) { return c.hasCock(); }],
        // Nest's ask: Dane and Feruze use the toys too, as the dominants (with Dane Crew and Feruze Crew).
        ["DANE", function () { return dfAboard("DANE"); }],
        ["FERUZE", function () { return dfAboard("FERUZE"); }]
    ];
    function petToyOn() { return num("TN_ZR_PET_TOY") === 1; }
    function toyUsers() {
        var C = window.chars || {}, outList = [];
        TOY_CREW.forEach(function (e) {
            var c = C[e[0]];
            if (!c || !P(function () { return c.isCrew(); }, false)) return;
            if (e[1] && !P(function () { return e[1](c); }, false)) return;
            if (!P(function () { return c.hasCock() || c.hasVagina(); }, false)) return;
            outList.push(e[0]);
        });
        return outList;
    }
    function toyStatus() {
        if (!modOn() || !zrCollared()) return "none";
        if (!zrAboard()) return "away";
        return petToyOn() ? "on" : "off";
    }
    function toyToggle() {
        if (petToyOn()) setF("TN_ZR_PET_TOY", undefined);
        else { setF("TN_ZR_PET_TOY", 1); setF("TN_ZR_PET_TOY_LAST", now()); }
    }
    function toyTip() {
        var s = toyStatus();
        if (s === "away") return "L.D.C. and the Forgehound have to be aboard your ship before the crew can play with them.";
        if (s === "on") return "Your crew are allowed to use L.D.C. and the Forgehound. Keep them to yourself again.";
        return "Let your crew use L.D.C. and the Forgehound whenever they like, the same crewmates who would use you as their toy.";
    }

    // Nest's second ask: the two slyverens (the Blue Viper from Snake Collars and the game's
    // slavebreaker) and Reaha, while she still owes you her debt, can be shared the same way.
    // Saved per save: TN_ZR_TOY_BV, TN_ZR_TOY_SLYV, TN_ZR_TOY_REAHA (1 = shared).
    var OTHER_TOYS = {
        BV: {
            flag: "TN_ZR_TOY_BV", btn: "Viper", name: "the Blue Viper", Name: "The Blue Viper", tag: "BLUE\nVIPER",
            owned: function () { var S = window.tnSnakeCollar; return !!S && P(function () { return S.on(); }, false) && num("TN_VIPER_BOUGHT") === 1; },
            aboard: function () { var S = window.tnSnakeCollar; return !!S && P(function () { return S.crewCount() === 1; }, false); },
            // Nest's own pictures of her out of the wall, from Snake Collars when it has them.
            bust: function () { var S = window.tnSnakeCollar; return S && typeof S.viperBust === "function" ? P(S.viperBust, "WALL_SLYVEREN") : "WALL_SLYVEREN"; },
            cock: function () { return false; }, vag: function () { return true; }
        },
        SLYV: {
            flag: "TN_ZR_TOY_SLYV", btn: "Slave", name: "your slavebreaker", Name: "Your slavebreaker", tag: "SLYVEREN\nSLAVE",
            owned: function () { return f("SLAVEBREAKER_CREW") !== undefined && !!P(function () { return window.chars.SLYV; }, null); },
            aboard: function () { return P(function () { return window.chars.SLYV.isCrew(); }, num("SLAVEBREAKER_CREW") === 1); },
            bust: function () { return P(function () { var c = window.chars.SLYV; return typeof c.bustString === "function" ? c.bustString() : c.bustDisplay; }, "SLAVEBREAKER_CREW"); },
            cock: function () { return P(function () { return window.chars.SLYV.hasCock(); }, false); },
            vag: function () { return P(function () { return window.chars.SLYV.hasVagina(); }, true); }
        },
        REAHA: {
            flag: "TN_ZR_TOY_REAHA", btn: "Reaha", name: "Reaha", Name: "Reaha", tag: "REAHA",
            // Before she pays it all off: the game sets REAHA_DEBT_FREED to 1 once she's free.
            owned: function () {
                var c = P(function () { return window.chars.REAHA; }, null);
                if (!c || num("REAHA_DEBT_FREED") === 1) return false;
                return P(function () { return c.recruited(); }, f("REAHA_IS_CREW") !== undefined);
            },
            aboard: function () { return P(function () { return window.chars.REAHA.isCrew(); }, num("REAHA_IS_CREW") === 1); },
            bust: function () { return P(function () { return window.chars.REAHA.bustDisplay; }, "REAHA"); },
            cock: function () { return P(function () { return window.chars.REAHA.hasCock(); }, false); },
            vag: function () { return P(function () { return window.chars.REAHA.hasVagina(); }, true); }
        },
        // Vanika, once Zheng Shi Rematch has her collared.
        VANIKA: {
            flag: "TN_ZR_TOY_VANIKA", btn: "Vanika", name: "Vanika", Name: "Vanika", tag: "VANIKA",
            owned: function () { var V = ZV(); return !!V && P(V.collared, false); },
            aboard: function () { var V = ZV(); return !!V && P(V.aboard, false); },
            bust: function () { var V = ZV(); return V && V.pic ? P(V.pic, "SHOCK_HOPPER") : "SHOCK_HOPPER"; },
            cock: function () { var V = ZV(); return !V || typeof V.hasCock !== "function" || P(V.hasCock, true); }, vag: function () { return true; },
            cockDescript: function () { var V = ZV(); return V ? P(V.cockDescript, "horsecock") : "horsecock"; },
            vaginaDescript: function () { var V = ZV(); return V ? P(V.vaginaDescript, "pussy") : "pussy"; }
        }
    };
    var OTHER_KEYS = ["BV", "SLYV", "REAHA", "VANIKA"];
    function toyDesc(k, which) {
        var T = OTHER_TOYS[k];
        if (T && typeof T[which] === "function") return T[which]();
        return window.chars[k][which](0);
    }
    function otherOn(k) { return num(OTHER_TOYS[k].flag) === 1; }
    function otherStatus(k) {
        var T = OTHER_TOYS[k];
        if (!modOn() || !P(T.owned, false)) return "none";
        if (!P(T.aboard, false)) return "away";
        return otherOn(k) ? "on" : "off";
    }
    function otherToggle(k) {
        var T = OTHER_TOYS[k];
        if (otherOn(k)) setF(T.flag, undefined);
        else { setF(T.flag, 1); if (!anyToyOn(k)) setF("TN_ZR_PET_TOY_LAST", now()); }
    }
    function otherTip(k) {
        var T = OTHER_TOYS[k], s = otherStatus(k);
        if (s === "away") return T.Name + " has to be aboard your ship before the crew can play with her.";
        if (s === "on") return "Your crew are allowed to use " + T.name + ". Keep her to yourself again.";
        return "Let your crew use " + T.name + " whenever they like, the same crewmates who would use you as their toy.";
    }
    function anyToyOn(except) {
        if (except !== "PETS" && petToyOn() && toyStatus() === "on") return true;
        return OTHER_KEYS.some(function (k) { return k !== except && otherStatus(k) === "on"; });
    }
    function anyToyTarget() { return toyStatus() !== "none" || OTHER_KEYS.some(function (k) { return otherStatus(k) !== "none"; }); }

    // Extra lines and buttons in the game's Crew Toy menu.
    function crewToyMenuExtra(orig) {
        P(orig);
        if (dfAny()) out("\n\n" + (dfAboard("DANE") && dfAboard("FERUZE") ? "Dane and Feruze are on the list, too, and neither of them has ever asked permission for anything."
            : dfAboard("DANE") ? "Dane is on the list, too. He doesn’t take orders in the bedroom, and he won’t be asking first."
            : "Feruze is on the list, too. She’s already called the best seat on the ship."));
        var s = toyStatus();
        if (s !== "none") {
            var slot = freeSlot(2, 13);
            if (slot >= 0) {
                out("\n\n" + (s === "on" ? "Your crew are allowed to use L.D.C. and the Forgehound, too. Their collars glow a little brighter whenever somebody walks past their corner."
                    : s === "away" ? "If L.D.C. and the Forgehound were aboard, you could share them with the crew, too."
                    : "You could share L.D.C. and the Forgehound with the crew, too. They’re collared, after all, and your crew have needs."));
                if (s === "away") addDisabledButton(slot, "Share Pets", "Share Pets", toyTip());
                else addButton(slot, s === "on" ? "Keep Pets" : "Share Pets", function () { toyToggle(); crewToyMenuExtra(orig); }, s === "on" ? "Keep Pets" : "Share Pets", toyTip());
            }
        }
        OTHER_KEYS.forEach(function (k) {
            var T = OTHER_TOYS[k], st = otherStatus(k);
            if (st === "none") return;
            var sl = freeSlot(2, 13);
            if (sl < 0) return;
            out("\n\n" + {
                BV: { on: "The Blue Viper is shared with the crew, too. She seems to think it’s her due.", away: "If the Blue Viper were aboard, you could share her with the crew, too.", off: "You could share the Blue Viper with the crew, too. She’d probably take it as a compliment." },
                SLYV: { on: "Your slavebreaker is shared with the crew, too, and she knows it.", away: "If your slavebreaker were aboard, you could share her with the crew, too.", off: "You could share your slavebreaker with the crew, too. She wears your collar, after all." },
                REAHA: { on: "Reaha is shared with the crew, too, for as long as she owes you.", away: "If Reaha were aboard, you could share her with the crew, too.", off: "You could share Reaha with the crew, too, while she’s still working off her debt. She’s never once complained about being popular." },
                VANIKA: { on: "Vanika is shared with the crew, too. She complains about it constantly, and never once says no.", away: "If Vanika were aboard, you could share her with the crew, too.", off: "You could share Vanika with the crew, too. The Shock Hopper used to make other people do this. It might do her good." }
            }[k][st]);
            if (st === "away") addDisabledButton(sl, "Share " + T.btn, "Share " + T.btn, otherTip(k));
            else addButton(sl, (st === "on" ? "Keep " : "Share ") + T.btn, function () { otherToggle(k); crewToyMenuExtra(orig); }, (st === "on" ? "Keep " : "Share ") + T.btn, otherTip(k));
        });
    }
    function toyButtonEvent(slot, caption, fn) {
        if (caption !== "Crew Toy" || typeof fn !== "function" || fn.__tnZRToy) return null;
        if (!anyToyTarget() && !dfAny()) return null;
        var w = function () { return crewToyMenuExtra(fn); };
        w.__tnZRToy = true;
        return { caption: caption, fn: w };
    }
    // Toggle in another collared toy's own menu (Zheng Shi Rematch's Vanika).
    function otherButton(k, slot, back) {
        if (!OTHER_TOYS[k]) return;
        var st = otherStatus(k);
        if (st !== "on" && st !== "off") return;
        var T = OTHER_TOYS[k];
        addButton(slot, st === "on" ? "No Sharing" : "Crew Toys", function () {
            otherToggle(k);
            clearOutput(); P(function () { showBust(P(T.bust, "")); showName(T.tag); author("Claude for Neston"); });
            out(otherOn(k)
                ? (k === "VANIKA" ? "You tell Vanika the crew are allowed to use her now, whenever they like. Her ears shoot straight up. " + q("The <i>crew</i>? All of ’em?") + " The collar hums, and her protest dies in her throat. " + q("...Fine. Whatever. Tell ’em to knock first.") : "You tell " + T.name + " the crew are allowed to use her now, whenever they like.")
                : (k === "VANIKA" ? "You tell Vanika she’s yours alone again. " + q("Thank fuck,") + " she says, and then, a little too quickly, " + q("Not that I cared.") : "You tell " + T.name + " she’s yours alone again."));
            clearMenu();
            addButton(0, "Next", typeof back === "function" ? back : window.mainGameMenu);
        }, st === "on" ? "Stop Sharing Her" : "Crew Toys", otherTip(k));
    }
    // Toggle in the pets' own menu.
    function petsToyButton(slot) {
        var s = toyStatus();
        if (s !== "on" && s !== "off") return;
        addButton(slot, s === "on" ? "No Sharing" : "Crew Toys", function () { toyToggle(); petsToyScreen(); }, s === "on" ? "Stop Sharing Them" : "Crew Toys", toyTip());
    }
    function petsToyScreen() {
        clearOutput(); zrBust();
        if (petToyOn()) out("You tell L.D.C. and the Forgehound that the crew are allowed to use them now, whenever they like. L.D.C.’s ears go straight up. " + q("Whenever they like? Babe. You spoil me.") + " The Forgehound just grunts, but the end of his tail twitches, and his collar glows a little brighter.");
        else out("You tell L.D.C. and the Forgehound that they’re yours alone again, and the crew will have to find other toys. L.D.C. pouts. " + q("Aw. I was getting popular.") + " The Forgehound only nods, and goes back to his work.");
        zrButtons();
    }

    // The trigger: moving around the ship while sharing is on.
    function toyTargets() {
        var L = [];
        if (modOn() && petToyOn() && zrAboard() && toyUsers().length) L.push("PETS");
        OTHER_KEYS.forEach(function (k) { if (otherStatus(k) === "on" && otherUsers(k).length) L.push(k); });
        return L;
    }
    function toyWake() {
        if (!modOn()) return false;
        if (!P(function () { return window.InPCShipInterior(); }, false)) return false;
        if (P(function () { return window.inCombat(); }, false)) return false;
        var targets = toyTargets();
        if (!targets.length) return false;
        var fq = TOY_FREQ[settings.freq] || TOY_FREQ.normal;
        if (now() - num("TN_ZR_PET_TOY_LAST") < fq[0]) return false;
        if (R(fq[1]) !== 0) return false;
        var k = pick(targets);
        P(function () { if (k === "PETS") toyEvent(); else otherEvent(k); });
        return true;
    }

    // Who, what and where.
    function pro(c) {
        var m = P(function () { return c.mf("m", "f"); }, "f");
        return m === "m" ? { he: "he", him: "him", his: "his", He: "He", His: "His", s: "s" } : { he: "she", him: "her", his: "her", He: "She", His: "Her", s: "s" };
    }
    var TOY_PLACES = { galley: 1, bunk: 1, shower: 1, hold: 1 };
    function toyPick(forced) {
        forced = forced || {};
        var users = toyUsers();
        var key = forced.who && users.indexOf(forced.who) >= 0 ? forced.who : forced.who && window.chars[forced.who] ? forced.who : pick(users);
        var c = window.chars[key];
        var ck = P(function () { return c.hasCock(); }, false), vg = P(function () { return c.hasVagina(); }, false);
        var role = forced.role === "top" && ck ? "top" : forced.role === "ride" && vg ? "ride" : ck && vg ? pick(["top", "ride"]) : ck ? "top" : "ride";
        var pet = forced.pet || pick(["ldc", "ldc", "hound", "hound", "both"]);
        var place = TOY_PLACES[forced.place] ? forced.place : pet === "ldc" ? pick(["galley", "bunk", "shower"]) : "hold";
        var p = pro(c);
        return { key: key, c: c, n: P(function () { return c.short; }, "Your crewmate"), p: p, role: role, pet: pet, place: place,
            taur: P(function () { return c.isTaur(); }, false),
            cock: P(function () { return c.cockDescript(0); }, "cock"), vag: P(function () { return c.vaginaDescript(0); }, "pussy"),
            again: num("TN_ZR_PT_" + key) > 0 };
    }
    function toyBust(t) {
        var bust = P(function () { return t.c.bustDisplay; }, "");
        P(function () {
            if (t.pet === "both") showBust(zrPic("ldc"), zrPic("hound"));
            else if (bust) showBust(zrPic(t.pet), bust);
            else showBust(zrPic(t.pet));
            showName(t.pet === "both" ? "YOUR\nPETS" : t.pet === "ldc" ? "L.D.C." : "THE\nFORGEHOUND");
            author("Claude for Neston");
        });
    }
    var toyCur = null;
    function toyEvent(forced) {
        var t = toyPick(forced);
        toyCur = t;
        setF("TN_ZR_PET_TOY_LAST", now());
        bump("TN_ZR_PET_TOY_N"); bump("TN_ZR_PT_" + t.key);
        clearOutput(); toyBust(t);
        out(paras(toyFind(t)));
        clearMenu();
        addButton(0, "Watch", function () { toyWatch(t); }, "Watch", "Stay and watch " + t.n + " use " + petsName(t.pet) + ".");
        addButton(1, "Leave Them", function () { toyLeave(t); }, "Leave Them", "Let them get on with it.");
    }
    function petsName(pet) { return pet === "ldc" ? "L.D.C." : pet === "hound" ? "the Forgehound" : "both of your pets"; }
    function PetName(pet) { return pet === "ldc" ? "L.D.C." : pet === "hound" ? "The Forgehound" : "Your pets"; }
    function collarLine(pet) { return pet === "both" ? "Both of their collars glow a steady blue." : "The collar around " + (pet === "ldc" ? "L.D.C.’s" : "the Forgehound’s") + " throat glows a steady blue."; }

    function toyFind(t) {
        if (isDF(t.key)) return dfToyFind(t);
        var T = [], N = t.n, p = t.p, top = t.role === "top";
        T.push({
            galley: "You’re on your way to the galley for a snack when you hear the table creaking, steady and insistent, and a breathless laugh you know.",
            bunk: "Passing the crew quarters, you notice the curtain on L.D.C.’s bunk is pulled halfway open, and the whole bunk is rocking on its bolts.",
            shower: "Steam rolls out to meet you when you open the door to the shower, along with the slap of wet skin and a voice you know.",
            hold: "The ring of the Forgehound’s hammer has stopped. In its place, from down in the cargo hold, comes a low, rumbling groan and the scrape of claws on the deck plating."
        }[t.place]);
        var what;
        if (t.pet === "ldc") what = top
            ? N + " has L.D.C. " + (t.taur ? "down on all fours " + { galley: "on the galley floor", bunk: "in the aisle by his bunk", shower: "on the shower floor", hold: "on the deck" }[t.place] + ", mounted over him with " + p.his + " " + t.cock + " buried under his tail." : { galley: "bent over the galley table", bunk: "face down on his own bunk among all his shiny things", shower: "pinned against the tiles", hold: "bent over a crate" }[t.place] + ", " + p.his + " hands on the laquine’s narrow hips and " + p.his + " " + t.cock + " buried under his tail.")
            : N + " is " + (t.taur ? "backed up against L.D.C., who is standing on a crate behind " + p.his + " hindquarters" : "straddling L.D.C. " + { galley: "on the galley table", bunk: "on his bunk", shower: "on the shower floor", hold: "on a crate" }[t.place]) + ", that big laquine horsecock of his buried in " + p.his + " " + t.vag + ".";
        else if (t.pet === "hound") what = top
            ? N + " is " + (t.taur ? "reared up over the Forgehound’s armored back" : "standing on an upturned crate behind the Forgehound") + ", " + p.his + " " + t.cock + " buried under the leithan’s heavy tail while all six of his legs brace against the deck."
            : N + " is " + (t.taur ? "braced against the cargo racks with the Forgehound mounted over " + p.his + " hindquarters" : "on " + p.his + " back on a pile of moving blankets with the Forgehound standing over " + p.him) + ", his thick, ridged shaft working into " + p.his + " " + t.vag + " one slow inch at a time.";
        else what = top
            ? N + " has L.D.C. on his knees in front of the Forgehound with his mouth full of leithan cock, and " + p.he + " is " + (t.taur ? "mounted over the laquine’s back" : "kneeling behind him") + ", " + p.his + " " + t.cock + " buried under L.D.C.’s tail."
            : N + " is " + (t.taur ? "braced against the cargo racks with the Forgehound mounted over " + p.his + " hindquarters" : "bent over a crate with the Forgehound mounted over " + p.his + " back") + ", while L.D.C. sits on " + (t.taur ? "a crate" : "another crate") + " in front of " + p.him + " with his horsecock in " + p.his + " mouth.";
        T.push(what + " " + collarLine(t.pet));
        T.push(t.pet === "both" && !top
            ? N + " can’t exactly talk right now, but " + p.he + " spots you and waves, and L.D.C. grins at you over " + p.his + " head. " + q("Hey, babe! You can watch, it’s cool.")
            : N + " spots you and doesn’t stop for a second. " + q(pick(t.again ? ["Oh, hey, Captain. Back for another look?", "Captain. Pull up a crate, we’re not done.", "Don’t mind us, Captain. Just borrowing your pets again."] : ["Oh, hey, Captain. Hope you don’t mind. You did say we could borrow them.", "Captain! Your pets are the best thing you ever brought aboard.", "Don’t mind us, Captain. Just enjoying the crew perks."])));
        return T;
    }

    function toyLeave(t) {
        clearOutput(); toyBust(t);
        out(paras([
            "You leave them to it. They don’t need you for this, and from the sound of things, nobody in there is complaining.",
            "The noises follow you a long way down the corridor anyway: " + (t.pet === "hound" ? "the Forgehound’s low rumble, and " + t.n + " swearing happily." : t.pet === "ldc" ? "L.D.C.’s yelps and giggles, and " + t.n + " laughing at him." : "L.D.C.’s muffled yelps, the Forgehound’s low rumble and " + t.n + " cheering them both on.") + " You aren’t sure whether you feel proud or a little jealous."
        ]));
        P(function () { pc.lust(5); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    function toyWatch(t) {
        clearOutput(); toyBust(t);
        out(paras(isDF(t.key) ? dfToyWatch(t) : t.role === "top" ? toyTopText(t) : toyRideText(t)));
        P(function () { processTime(25 + R(15)); });
        P(function () { pc.lust(20); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }
    function ambient(place) {
        return {
            galley: "The galley table was never built for this. It bangs against its bolts with every thrust, and a stack of plates rattles itself slowly toward the edge until you reach out and save it.",
            bunk: "The bunk was never built for this, either. It creaks and rocks on its bolts, and every so often one of L.D.C.’s shiny trinkets tumbles off the shelf above and bounces off somebody’s head.",
            shower: "The shower is still running, hot water drumming over both of them and steam curling up around the light. Every slap of wet skin echoes off the tiles, twice as loud as it should be.",
            hold: "The little forge the Forgehound built in the corner of the cargo hold is still glowing, and the hold smells like hot iron and sweat and musk. Tools rattle on their hooks every time those six legs shift."
        }[place];
    }
    function ambientLong(place) {
        return ambient(place) + " " + {
            galley: "The whole room smells of sweat and sex over the faint ghost of this morning’s coffee. Neither of them seems to care one bit that anyone could walk in.",
            bunk: "The curtain hangs half open, forgotten, and anyone walking by could see everything. Neither of them seems to care one bit.",
            shower: "The mirror is fogged over completely, and water runs in little rivers across the deck toward the drain. Neither of them seems to care that they’re wasting the ship’s hot water.",
            hold: "Sparks still drift up from the coals now and then and wink out in the dark above the racks. Nobody is paying the forge any attention right now."
        }[place];
    }
    function watchLineLong(t) {
        return watchLine(t) + " You could join in, but somehow it feels right to just let them have this.";
    }
    function watchLine(t) {
        return "You lean against the " + { galley: "doorframe", bunk: "bunk across the aisle", shower: "doorframe", hold: "ladder" }[t.place] + " and watch. " + byGen(
            "Your [pc.cocks] stiffen" + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "" : "s") + (nude() ? "" : " in your [pc.lowerGarments]") + " without asking your permission.",
            "Heat pools between your legs, and you have to press your thighs together.",
            "Your [pc.cocks] stiffen" + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "" : "s") + " and your [pc.vagina 0] grows slick at the sight of it.",
            "A warm flush crawls over your [pc.skinFurScales], and you can’t look away.") + " This is your crew, and these are your pets, and it’s hard not to feel a certain pride in how well they all get along.";
    }
    function userLine(t, role) {
        var L = {
            EITAN: { top: "Hold still.", ride: "Good. Like that." },
            KIRO: { top: "Relax, babe, I’ve done this before. Lots.", ride: "Oh, you’re cute. Keep going, cutie." },
            SYRI: { top: "Damn, Steele. Where do you even find these guys?", ride: "Hell yes. Don’t you dare slow down." },
            ANNO: { top: "Hold still, I’m running an experiment.", ride: "Oh, wow, okay. That is a lot of horse." },
            RAMIS: { top: "Aw, look at you squirm! You’re adorable.", ride: "C’mon, big boy, give it to me!" },
            WULFE: { top: "You will hold still for me.", ride: "Harder. You may go harder." },
            PAIGE: { top: "Easy, I’ve got you. Breathe.", ride: "Mm. Just like that, nice and slow." }
        }[t.key];
        if (L) return L[role];
        return pick(role === "top" ? ["You’re a lot quieter with something in you, you know that?", "Good boy. Just take it.", "Steele said we could borrow you. Didn’t say we had to be gentle."]
            : ["Oh, that’s the stuff.", "Don’t you dare come before I do.", "Steele really does collect the nicest things."]);
    }

    function toyTopText(t) {
        var T = [], N = t.n, p = t.p, C = t.cock;
        if (t.pet === "ldc") {
            T.push(t.taur
                ? "L.D.C. is down on all fours with his suit peeled down to his knees, and " + N + " is mounted over him, " + p.his + " forelegs planted on either side of his shoulders and " + p.his + " body a warm roof over his lean, black-furred back."
                : "L.D.C.’s suit is unzipped all the way down and shoved off his shoulders, bunched around his ankles. " + N + " has one hand on the small of his back and the other wrapped around the base of his twitching tail, holding it out of the way.");
            T[T.length - 1] += (t.taur ? " All you can see of the laquine under there is a pair of long black ears and his hands clutching at the " + { galley: "deck", bunk: "mattress", shower: "tiles", hold: "deck" }[t.place] + "." : "") + " His ears are flat, his eyes are squeezed shut and his mouth hangs open. Every so often his tail gives a helpless little flick.";
            T.push(N + " pulls almost all the way out, so you can see every inch of " + p.his + " " + C + " shining wet, then sinks back into L.D.C. in one long, slow push. The laquine’s ears fold flat and then shoot straight up again, and he moans into his arm. " + q("Oh, babe. Babe. You’re gonna split me in half."));
            T.push(q(userLine(t, "top")) + " " + N + " tells him, and picks up the pace. L.D.C. just whines and pushes back to meet every thrust, his big laquine horsecock swinging heavy and hard beneath him and drooling a long string of pre onto the " + { galley: "deck", bunk: "sheets", shower: "tiles", hold: "deck" }[t.place] + ". His gold rings jingle in his ears with every stroke, a bright little sound under all the heavier ones.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("L.D.C. catches sight of you watching, and of course he can’t help himself. He grins over his shoulder at you, tongue hanging out, gold rings swinging in his ears with every thrust. " + q("Hey, babe. Enjoying the show? Your crew’s, ah, your crew’s got stamina.") + " " + N + " shoves his face back down, and he laughs, breathless and happy.");
            T.push(N + " leans in harder, " + (t.taur ? "rocking " + p.his + " whole weight down into every stroke" : "both hands on L.D.C.’s hips now, pulling him back onto " + p.his + " " + C + " as hard as " + p.he + " pushes forward") + ". The slap of it fills the room. L.D.C. stops talking altogether. His fingers scrabble for something to hold, and his ears are trembling.");
            T.push("He comes first, completely untouched. His horsecock flares and jerks under him, and he paints the " + { galley: "deck under the table", bunk: "sheets", shower: "tiles", hold: "deck" }[t.place] + " white with a long, shaking moan, clenching down hard around " + N + " the whole time. Rope after rope of it spills out of him, far more than anyone his size should be able to make. His legs shake so badly that " + N + " has to hold him up by the hips.");
            T.push("That’s all it takes. " + N + " " + (t.key === "EITAN" ? "lets out a low, rough growl" : "gasps") + " and hilts " + p.him + "self one last time, and you watch " + p.him + " shudder as " + p.he + " empties " + p.him + "self into the laquine. When " + p.he + " finally pulls out, a thick trickle of cum follows, running down the inside of L.D.C.’s thigh. L.D.C. whimpers at the sudden emptiness.");
            T.push("L.D.C. doesn’t even try to stand up. He just lies there, " + (t.place === "bunk" ? "sprawled across his bunk" : "draped over whatever is closest") + ", tail limp, collar glowing blue, grinning like he just won the lottery. " + q("Best. Job. Ever,") + " he tells the ceiling.");
            T.push(N + " gives his rump a friendly slap on the way past you. " + q(pick(["Thanks for sharing, Captain.", "Same time tomorrow, Captain?", "You should keep these two forever."])) + " Then " + p.he + " is gone, and it’s just you and one very satisfied laquine, who waves at you without opening his eyes. You leave him there to enjoy it.");
        } else if (t.pet === "hound") {
            T.push(t.taur
                ? "The Forgehound has his front legs braced wide and his head low, and " + N + " is reared right up over his armored back, " + p.his + " forelegs hooked over the plates of his shoulders and " + p.his + " belly pressed against the hot scales of his back."
                : "The Forgehound has his front legs braced wide and his head hung low, like a draft beast taking a heavy load. " + N + " has to stand on an upturned crate to reach him, and " + p.he + " has both hands spread over the thick armored plates of his rump.");
            T[T.length - 1] += (t.taur ? " It takes a taur to mount a leithan properly, and " + N + " makes it look easy." : "") + " His scales are hot to the touch, the way they always are after a shift at the forge. His long tail lies draped over " + N + "’s " + (t.taur ? "flank" : "shoulder") + ", twitching.";
            T.push(N + " draws back and sinks " + p.his + " " + C + " into him again, slow and deep. " + p.He + " has to lean into it with " + p.his + " whole weight. The Forgehound’s whole body shudders, all six legs at once, and he lets out a rumble so low you feel it through the deck plating. " + q("Mm,") + " is all he says, but his tail curls up and over, out of the way, and stays there.");
            T.push(q(userLine(t, "top")) + " " + N + " grunts, and starts to really fuck him. It’s like trying to move a mountain. The leithan barely shifts with each thrust, so " + N + " has to work twice as hard, sweat running down " + p.his + " back, and you can tell " + p.he + " is loving every second of it. The Forgehound just breathes, slow and deep, and takes it.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("Under his belly, the Forgehound’s cock has slid all the way out of its slit, thick and ridged and dark, and so hot it steams faintly in the air. It bobs with every one of " + N + "’s thrusts and drips a steady stream of pre onto the deck. The big smith’s eyes are half closed. He looks almost peaceful.");
            T.push("He catches you watching. He doesn’t grin, the way L.D.C. would. He just holds your gaze for a long moment, steady, and then nods to you, once, like a soldier at his post. " + q("Boss.") + " Then " + N + " hits something deep inside him, and the nod turns into a full-body shudder.");
            T.push(N + " can’t hold out much longer. " + p.His + " thrusts turn short and ragged and desperate, and then " + p.he + " " + (t.taur ? "presses " + p.his + " whole weight down onto the leithan’s back" : "grabs two fistfuls of his armor plating") + " and comes with a cry, pumping " + p.his + " load deep into the Forgehound’s tailhole. " + p.He + " stays buried in him through every pulse. The leithan’s tail curls tight around " + p.his + " " + (t.taur ? "flank" : "waist") + " and holds " + p.him + " there.");
            T.push("The Forgehound follows a heartbeat later, with a long, shaking roar that rattles the tools on their hooks. His cock jerks under him and floods the deck with steaming leithan seed, so much that it spreads in a wide puddle under all six of his feet, and he has to lock his knees to keep from going down in it. For a moment the only sound in the hold is his heavy breathing. Then the forge coals pop, and he lets out a long, shuddering sigh.");
            T.push(N + " climbs down off " + (t.taur ? "his back" : "the crate") + " on shaky legs and pats the Forgehound’s flank, the way you’d pat a good horse. The leithan rumbles, low and pleased, and the end of his tail twitches. His collar is glowing bright blue. He looks like he could sleep for a week.");
            T.push(q(pick(["Thanks for sharing, Captain.", "Your smith’s a lot of fun, Captain. Who knew?", "I’m going to need a nap, and a shower. Mostly a nap."])) + " " + N + " tells you on the way out. The Forgehound just looks at the puddle under him, sighs, and goes to get a mop. " + q("Worth it,") + " he grumbles, to nobody in particular. You’re fairly sure he’s smiling.");
        } else {
            T.push("The Forgehound is standing with his front legs spread and his head low, and L.D.C. is on his knees in front of him with both hands wrapped around the leithan’s thick, ridged cock and his lips stretched around the head of it. " + N + " is " + (t.taur ? "mounted over the laquine’s back" : "kneeling behind L.D.C.") + ", buried in him to the hilt. The three of them are wedged together between the crates like pieces of one machine. Both collars glow a steady blue.");
            T.push("Every time " + N + " thrusts, it pushes L.D.C. forward onto the Forgehound’s cock, and every time " + p.he + " pulls back, the laquine slides off it again with a wet, choked noise. " + q(userLine(t, "top")) + " " + N + " says, and L.D.C. moans around his mouthful in what might be agreement. His ears are flopping with every push. Strings of spit and pre hang from his chin.");
            T.push("The Forgehound rumbles, deep enough to rattle your teeth. He has his huge clawed hand resting lightly on top of L.D.C.’s head, between his long ears. He isn’t pushing. He’s just keeping him steady, the way he might hold a piece of metal still under the hammer.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("L.D.C. manages to roll his eyes toward you, his mouth still very full, and somehow, impossibly, he winks. The Forgehound sees you too, and nods once. " + q("Boss.") + " Then he goes back to watching L.D.C. work.");
            T.push(N + " finds a rhythm and keeps it, and the three of them rock together like one big machine: " + N + " driving into L.D.C., L.D.C. bobbing on the Forgehound, the Forgehound’s six legs shifting and his tail lashing. L.D.C.’s own horsecock bounces untouched beneath him, rock hard and dripping. Nobody is in any hurry. It’s the kind of teamwork you wish you saw on the bridge.");
            T.push("The Forgehound goes first. He lets out a long, shaking roar, and L.D.C.’s cheeks bulge as the leithan’s seed floods into his mouth. Most of it doesn’t stay there. It spills down his chin and his chest in thick, hot ropes. He keeps swallowing anyway, eyes watering, ears straight up.");
            T.push("L.D.C. comes right after, with a muffled yelp, untouched, splattering the deck. The clench of it drags " + N + " over the edge too, and " + p.he + " hilts " + p.him + "self in the laquine and empties " + p.him + "self into him with a groan you hear clear across the room. All three of them shake with it. For a few seconds the hold is full of nothing but panting.");
            T.push("For a while nobody moves. Then " + N + " pulls free, and L.D.C. slides off the Forgehound’s softening cock and flops onto his back on the deck, dripping from both ends, grinning up at the ceiling. " + q("Teamwork,") + " he wheezes. The Forgehound snorts, and nudges him gently with one big foot.");
            T.push(q(pick(["Thanks for sharing, Captain.", "Best crew perk ever, Captain.", "Same time tomorrow?"])) + " " + N + " says as " + p.he + " heads out. Both collars glow bright blue behind " + p.him + ". L.D.C. gives you a lazy thumbs up from the deck. The Forgehound is already looking around for a mop.");
        }
        return T;
    }

    function toyRideText(t) {
        var T = [], N = t.n, p = t.p, V = t.vag;
        if (t.pet === "ldc") {
            T.push(t.taur
                ? "L.D.C. is standing on a crate behind " + N + "’s hindquarters, his suit unzipped and bunched around his ankles, both hands sunk into " + p.his + " flanks. " + N + " is the one setting the pace, rocking back onto him, and he’s just trying to hang on."
                : N + " has L.D.C. flat on his back with his suit unzipped and shoved down to his knees, and " + p.he + " is sitting astride his hips with both hands planted on his lean, black-furred chest. The laquine is holding onto " + p.his + " thighs like he’s afraid of falling off.");
            T[T.length - 1] += " His long ears are splayed out on either side of his head, and his tongue is hanging out. He looks like the happiest laquine in the galaxy.";
            T.push(N + " lifts up until only the flared head of his horsecock is still inside " + p.him + ", holds there for a long, mean second while L.D.C. whines, and then sinks all the way back down. You can see it stretching " + p.his + " " + V + " wide. " + q("Oh, babe,") + " L.D.C. gasps. " + q("Babe, babe, babe."));
            T.push(q(userLine(t, "ride")) + " " + N + " tells him, and starts to really ride him, hard and fast, grinding down every time " + p.he + " bottoms out. L.D.C.’s ears flop back and forth with every bounce, and his gold rings jingle like little bells. He can’t keep his eyes open. He keeps trying, and they keep sliding shut.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("L.D.C. tips his head back and catches sight of you upside down, and grins. " + q("Hey, babe! Your crew’s, ah, your crew’s amazing. Ten out of ten. Would get used again.") + " " + N + " reaches down and covers his mouth with " + p.his + " hand, without missing a beat, and he laughs into " + p.his + " palm.");
            T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench and flutter around that big laquine cock, from the way " + p.he + " starts to swear under " + p.his + " breath. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " slaps against L.D.C.’s belly with every bounce, leaking all over his fur." : "L.D.C. gets a thumb on " + p.his + " clit, and that’s the end of " + N + "’s rhythm altogether.") + " L.D.C. is panting now too, his hips bucking up off the " + { galley: "table", bunk: "mattress", shower: "tiles", hold: "crate" }[t.place] + " to meet " + p.him + ".");
            T.push(N + " comes with a cry, grinding down hard, " + p.his + " whole body shaking. L.D.C. lasts maybe two more seconds. His horsecock flares wide inside " + p.him + " and he comes with a yelp, so much that it spills out around his shaft and runs down his balls. He keeps twitching inside " + p.him + " long after the last spurt.");
            T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A thick rope of laquine cum follows " + p.him + ", and L.D.C. watches it go with enormous pride. " + N + " wipes " + p.his + " thighs on his discarded suit. He doesn’t seem to mind in the least.");
            T.push("The laquine doesn’t get up. He just lies there with his suit around his ankles and his collar glowing blue, grinning at nothing. " + q("I love this ship,") + " he tells you. " + q("I love this ship so much."));
            T.push(N + " pats his cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Seriously, Captain, never get rid of him.", "I’m going to be walking funny all shift. Worth it."])) + " " + p.He + " is still grinning as " + p.he + " disappears down the corridor. Behind you, L.D.C. has started humming to himself.");
        } else if (t.pet === "hound") {
            T.push(t.taur
                ? N + " is braced against the cargo racks with " + p.his + " hind legs spread, and the Forgehound has mounted " + p.him + " the way one taur mounts another, his forelegs hooked over " + p.his + " flanks and his armored chest resting on " + p.his + " back."
                : N + " is on " + p.his + " back on a heap of moving blankets with " + p.his + " legs wrapped as far around the Forgehound as they’ll go, and the big leithan is standing over " + p.him + ", his armored belly a hand’s width above " + p.him + ", like a roof of hot scales.");
            T[T.length - 1] += " His six legs are planted like pillars around " + p.him + ". His head is bowed low, and he is watching " + N + "’s face very carefully. Whatever he does next, he means to do it right.";
            T.push("He moves the way he does everything, slow and careful and impossibly patient. An inch at a time, each ridge on his shaft popping past " + N + "’s entrance one by one. Every ridge makes " + N + " gasp. You can see " + p.his + " " + V + " stretched almost obscenely wide around him.");
            T.push(q(userLine(t, "ride")) + " " + N + " pants. The Forgehound rumbles something that might be a laugh and gives " + p.him + " exactly what " + p.he + " asked for: one long, deep stroke, all the way to the hilt, until his heavy balls rest against " + p.him + ". Then he does it again. " + N + " moans so loudly it echoes.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("Then he starts to fuck " + p.him + " the way he used to work his hammer: the same steady rhythm, over and over, never faster and never slower. " + N + " hangs on for dear life. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " is trapped against the leithan’s belly plates, rubbed raw and wonderful with every stroke." : "The noises " + p.he + " makes get higher and more desperate with every stroke.") + " The blankets under " + p.him + " have bunched up into a twisted heap.");
            T.push("The Forgehound glances up and sees you watching. He doesn’t stop and he doesn’t speed up. He just holds your gaze for a long moment, steady, and nods to you, once. " + q("Boss.") + " Then he goes back to his work.");
            T.push(N + " comes first, and loudly, clenching down around that ridged shaft so hard you can see the leithan’s legs tremble. The Forgehound grunts, buries himself to the hilt, and the knotty base of his cock swells inside " + p.him + ". " + N + "’s eyes fly open at the stretch. " + p.He + " grabs at his armor plates and hangs on.");
            T.push("His roar rattles the tools on their hooks. He floods " + N + " with heat, more and more of it, until " + p.his + " belly is round and tight with leithan seed and the overflow is running out around his cock onto the blankets. It just keeps coming, pulse after heavy pulse. " + N + " can only lie there and moan.");
            T.push("They stay locked together for a long time, " + N + " limp and panting, the Forgehound holding perfectly still above " + p.him + " so he won’t hurt " + p.him + ". When he finally slides free, he lies down beside " + p.him + " and, after a moment’s hesitation, curls his long tail over " + p.his + " " + (t.taur ? "flank" : "legs") + ". His collar is glowing bright blue. Neither of them seems in any hurry to move.");
            T.push(q(pick(["Thanks for sharing, Captain.", "I can’t feel my legs. Thanks, Captain.", "He’s a big softie, you know that, Captain?"])) + " " + N + " calls to you weakly. The Forgehound doesn’t say anything, but his tail stays right where it is. You leave them to their rest.");
        } else {
            T.push(t.taur
                ? N + " is braced against the cargo racks with the Forgehound mounted over " + p.his + " hindquarters, and L.D.C. is standing on a crate in front of " + p.him + " with his suit unzipped and his big horsecock in " + p.his + " mouth. It takes both of them to keep that much taur steady."
                : N + " is bent over a crate with the Forgehound mounted over " + p.his + " back, the leithan’s armored chest resting on " + p.his + " shoulders and his forelegs planted on either side of " + p.him + ". L.D.C. is sitting on the crate in front of " + p.him + " with his suit unzipped and his big horsecock in " + p.his + " mouth.");
            T[T.length - 1] += " Both collars glow a steady blue. " + N + "’s eyes are closed, and " + p.he + " looks blissfully, completely full.";
            T.push("Every slow stroke of the Forgehound’s ridged cock rocks " + N + " forward onto L.D.C.’s, and every time he draws back, " + N + " slides off the laquine with a wet gasp. They’ve clearly done this before. It’s like watching a machine. " + N + " doesn’t have to do a thing but hold on.");
            T.push("L.D.C. has his hands on either side of " + N + "’s head, petting " + p.him + " like you’d pet a cat. " + q("Oh, you’re good at that, you’re so good at that. Babe, your crew is so good at that.") + " " + N + " pulls off long enough to say " + q(userLine(t, "ride")) + " and then goes right back to work.");
            T.push(ambientLong(t.place));
            T.push(watchLineLong(t));
            T.push("The Forgehound sees you watching and nods to you, once, over " + N + "’s shoulder, never breaking his rhythm. " + q("Boss.") + " L.D.C. just waves. He doesn’t stop petting " + N + " for a second.");
            T.push(N + " comes first, moaning around L.D.C.’s cock, " + p.his + " " + V + " clenching hard around the Forgehound’s ridged shaft. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " spurts untouched against the side of the crate." : p.His + " whole body shakes with it.") + " " + p.He + " nearly loses L.D.C.’s cock from " + p.his + " mouth. The Forgehound keeps right on going through all of it.");
            T.push("That sets off L.D.C., who yelps and floods " + N + "’s mouth. " + N + " swallows what " + p.he + " can, and the rest spills down " + p.his + " chin. The Forgehound is last, with a roar that rattles the tools on their hooks, his knotty base swelling as he pumps " + N + " full of steaming leithan seed. " + N + " can feel every pulse of it.");
            T.push("For a long time nobody moves. The Forgehound holds still so he won’t crush anybody, and L.D.C. strokes " + N + "’s hair and hums to " + p.him + ". When the leithan finally slides free, " + N + " just slumps over the crate, dripping from both ends, and grins. It takes " + p.him + " a while to find " + p.his + " legs again.");
            T.push(q(pick(["Thanks for sharing, Captain.", "Best crew perk ever. I mean it.", "Same time tomorrow, boys?"])) + " " + N + " says hoarsely. L.D.C. gives you a thumbs up. Both of their collars glow bright blue.");
        }
        return T;
    }

    /* ---------- The slyverens and Reaha ---------- */
    function otherUsers(k) { return toyUsers().filter(function (u) { return u !== k; }); }
    var OTHER_PLACES = { room: 1, galley: 1, shower: 1 };
    // Toy-specific words for the scenes.
    var OF = {
        BV: {
            n: "the Blue Viper", N: "The Blue Viper", naga: true,
            bed: "her nest of cushions", head: "the Blue Viper’s hood", loop: "a stray cushion",
            roomFind: "The heat lamp in the Blue Viper’s corner is on, and from the nest of cushions under it comes a low, musical purr that isn’t quite a hiss.",
            pos: { room: "sprawled on her back across her nest of cushions", galley: "bent forward over the galley table with her coils spilling off the end of it", shower: "pressed against the tiles with her coils looped around the grab rail" },
            hold: function (t) { return "Her long sapphire coils have wound themselves around " + t.n + "’s " + (t.taur ? "hind legs" : "legs") + ", loosely, the way she might hold onto something she liked."; },
            first: function (t) { return "The Blue Viper arches under " + t.n + " with a purr that has a hum buried in it, and for a moment " + t.n + "’s eyes go a little glassy. " + q("Oh, yes. Deeper, darling. I’m not made of glass.") + " " + t.n + " blinks, shakes it off and grins down at her."; },
            ripple: "Every thrust ripples down the length of her tail, scale by scale, all the way to the tip.",
            seeTop: function (t) { return "The Blue Viper spots you over " + t.n + "’s shoulder, and her hood flares in delight. " + q("Master! Have you come to watch? I’m being ever so good for them.") + " " + t.n + (t.taur ? " settles more of " + t.p.his + " weight onto her" : " pins her wrists to the " + { room: "cushions", galley: "table", shower: "tiles" }[t.place]) + ", and she laughs, low and musical."; },
            seeOral: "The Blue Viper rolls her eyes toward you without stopping, and her hood fans out in greeting. Somehow she manages to look smug with her mouth full. Her tail tip gives a little wave from the far end of the room. She’s clearly showing off for you.",
            climax: "Her coils clench and ripple from her hips all the way to the tip of her tail, her hood flares wide, and she cries out in a voice so rich and sweet that the hair on your arms stands up",
            tongueCock: function (t) { return "Her long, forked tongue is wrapped around " + t.n + "’s " + t.cock + ", coiling and squeezing along the shaft while her lips work the head."; },
            tonguePussy: function (t) { return "Her long, forked tongue is buried deep in " + t.n + "’s " + t.vag + ", and whatever its two tips are doing in there makes " + t.n + " gasp every few seconds."; },
            pet: "rests a hand on her hood",
            work: "Her tail tip curls up and around " + "%N%" + "’s ankle and squeezes in time with her mouth.",
            clean: "She licks " + "%N%" + " clean with long, slow, thorough strokes of that forked tongue, and takes her time about it.",
            after: function () { return "She stretches out across her cushions afterwards, coils loose and glittering, your collar warm at her throat, and gives you a slow, satisfied smile. " + q("Your crew are very sweet, Master. Do tell them to come back.") + " Then she yawns, tongue flickering, and settles in for a nap."; }
        },
        SLYV: {
            n: "your slavebreaker", N: "Your slavebreaker", naga: true,
            bed: "her bunk", head: "your slavebreaker’s head", loop: "the bunk’s leg",
            roomFind: "The door to your slavebreaker’s cabin is open a hand’s width, and through it you can hear her bunk creaking and a low, breathless hiss.",
            pos: { room: "on her back on her own bunk", galley: "bent over the galley table, her black coils trailing across the deck", shower: "pinned against the tiles under the spray" },
            hold: function (t) { return "Her black tail is curled around " + t.n + "’s " + (t.taur ? "hind leg" : "ankle") + ", the tip flicking against " + t.p.his + " skin."; },
            first: function (t) { return "Your slavebreaker hisses through her teeth, and her claws scrape the " + { room: "bunk’s frame", galley: "table", shower: "tiles" }[t.place] + ". " + q("More. Please. I can take more.") + " " + t.n + " gives her exactly that."; },
            ripple: "Every thrust ripples down her black coils like a wave, all the way to the tip of her tail.",
            seeTop: function (t) { return "Your slavebreaker’s eyes find you in the doorway, and for a second she looks almost proud. " + q("They said you allowed it, [slyv.pcTitle]. I’m being good.") + " Then " + t.n + " thrusts again, and whatever she meant to say next is lost in a hiss."; },
            seeOral: "Your slavebreaker’s eyes flick to you and stay there, as if she wants to be sure you’re watching her do it well. She doesn’t slow down for a second. If anything, she works harder. It’s a performance, and you are the only audience that matters.",
            climax: "Her whole length shudders, her tail lashes against the deck hard enough to leave a mark, and she hisses out something that might have been your title",
            tongueCock: function (t) { return "Her long, forked tongue is wrapped around " + t.n + "’s " + t.cock + " like one of her own coils, squeezing and stroking, while she takes the head between her lips."; },
            tonguePussy: function (t) { return "Her long, forked tongue is buried in " + t.n + "’s " + t.vag + ", and she works it in and out with the kind of patience that only comes from practice."; },
            pet: "wraps a hand around her collar",
            work: "Her tail tip finds %N%’s ankle, winds around it and pulls, gently, as if she could drag more out of %HIM% that way.",
            clean: "She cleans %N% with her tongue, carefully, every last drop, the way she might clean her own claws after a meal.",
            after: function () { return "She curls up where she lies afterwards, coils piled around her and your collar glinting at her throat, and looks up at you to make sure you saw. " + q("Was I good, [slyv.pcTitle]?") + " You nod, and some of the tension goes out of her shoulders. She rests her chin on her coils and closes her eyes."; },
            rideText: function (t) {
                var T = [], N = t.n, p = t.p, V = t.vag, RC = t.tcock;
                T.push((t.taur
                    ? "Your slavebreaker has reared up behind " + N + "’s hindquarters, her black coils wound around " + p.his + " hind legs, and " + N + " is backing onto her " + RC + " one slow inch at a time while she holds perfectly still."
                    : "Your slavebreaker is on her back " + { room: "on her own bunk", galley: "across the galley table", shower: "on the shower floor" }[t.place] + ", her black coils spilling off onto the deck, and " + N + " is sitting astride her hips with both hands braced on her scaled stomach and her " + RC + " buried deep in " + p.his + " " + V + ".")
                    + " Her claws rest on " + p.his + (t.taur ? " flanks" : " thighs") + ", light and careful, as if she’s afraid of getting it wrong. Her forked tongue flickers out to taste the air between them. Her eyes never leave " + N + "’s face.");
                T.push("It’s long and tapered, slick and ridged, and " + N + " has taken nearly all of it. Each time " + p.he + " sinks down, your slavebreaker’s whole length tightens and then slowly lets go. Her breath leaves her in a long, thin hiss. " + q("Is this right? Tell me if this is right."));
                T.push(qc(otherUserLine(t, "ride")) + " " + N + " tells her, and starts to really ride her, hard and fast, " + p.his + " " + V + " squeezing around her on every rise. Her coils ripple with every stroke, scale by scale, all the way to the tip of her tail. She doesn’t dare move her hips on her own. She just holds still and takes it, the way she’s been taught.");
                T.push(otherAmbientLong(t));
                T.push(otherWatchLineLong(t));
                T.push("Your slavebreaker’s eyes find you in the doorway, and for a second she looks almost proud. " + q("They said you allowed it, [slyv.pcTitle]. I’m being good.") + " Then " + N + " drops down hard on her, and whatever she meant to say next is lost in a hiss.");
                T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench around her, and from the way her claws dig in, just a little, at " + p.his + (t.taur ? " flanks." : " hips.") + " Her tongue flickers faster and faster. " + q("Please,") + " she hisses. " + q("May I? Please, [slyv.pcTitle], may I?"));
                T.push("You tell her yes from the doorway. " + N + " comes with a cry a heartbeat later, grinding down hard, " + p.his + " whole body shaking, and the squeeze of it is all your slavebreaker needs. " + p.His + " head tips back and " + p.his + " mouth falls open. For a long moment " + p.he + " can’t make a sound at all.");
                T.push("Your slavebreaker comes with a long, shuddering hiss, and fills " + N + " in thick, hot pulses that spill back out around her on every one. " + OF.SLYV.climax + ". She keeps pumping until there’s nothing left. When she finally goes still, she’s panting through her open jaws.");
                T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A thick trickle of cum follows " + p.him + ", and your slavebreaker watches it go without a word. Then she reaches out and wipes the drip from " + p.his + (t.taur ? " flank" : " thigh") + " with one careful claw. She licks it clean, watching you the whole time.");
                T.push(OF.SLYV.after());
                T.push(N + " pats her scaled cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "She’s so well behaved, Captain. It’s almost spooky.", "I’m going to be walking funny all shift. Worth it."])) + " Then " + p.he + " is gone. Your slavebreaker doesn’t move from where " + p.he + " left her.");
                return T;
            }
        },
        REAHA: {
            n: "Reaha", N: "Reaha", naga: false,
            bed: "her bed", head: "her head, between her horns",
            roomFind: "Reaha’s cabin smells like milk and sweat, and from inside you can hear the soft clank of a cowbell keeping time.",
            pos: { room: "on her back on her bed, her thick thighs spread wide", galley: "bent over the galley table, her huge breasts squashed flat against it", shower: "braced against the tiles with one foot up on the bench" },
            hold: function (t) { return "Her cowbell clanks with every thrust, and her heavy breasts sway and leak milk in thin white streams."; },
            first: function (t) { return "Reaha moos, a long, happy, rumbling sound that comes right up from her belly. " + q("Oh, that’s so good. Don’t stop, don’t stop, don’t stop.") + " " + t.n + " doesn’t."; },
            ripple: "Every thrust shakes her whole body, and milk dribbles from both of her nipples and runs down her sides.",
            seeTop: function (t) { return "Reaha spots you and waves, beaming, her whole body still rocking. " + q("Hi! Don’t mind us! Your crew’s so, mmh, so nice!") + " She giggles, and the giggle turns into a moo."; },
            seeOral: "Reaha waves at you without stopping, a little milk-wet waggle of her fingers, and her tail swishes happily behind her. Her cowbell gives a soft clank. She looks completely at home down there. You’ve rarely seen her so relaxed.",
            climax: "She moos, loud and long and completely unembarrassed, and her breasts squirt milk in thick, hot streams",
            tongueCock: function (t) { return "Reaha has her lips stretched around " + t.n + "’s " + t.cock + ", bobbing slowly, with both of her hands busy squeezing her own breasts so they leak all over her belly."; },
            tonguePussy: function (t) { return "Reaha is licking " + t.n + "’s " + t.vag + " in long, slow, broad strokes, humming happily, like she has all the time in the world."; },
            pet: "scratches her between the horns",
            work: "Milk keeps running from her nipples the whole time, until there’s a little white puddle on the deck under her knees.",
            clean: "She licks %N% clean, slowly and contentedly, and sighs like she’s just had a really good meal.",
            after: function () { return "She flops back afterwards, glowing and dripping milk in two slow rivers down her belly. " + q("Best. Shift. Ever,") + " she sighs, and her tail thumps the deck."; }
        },
        VANIKA: {
            n: "Vanika", N: "Vanika", naga: false, species: "bunny",
            bed: "her bunk", head: "her head, between her long ears", hair: "Vanika’s pink mohawk",
            mark: "The collar at her throat glows a soft, steady blue.",
            roomFind: "The hatch to Vanika’s bunk by the airlock is open a crack, and from inside you can hear a headboard banging and somebody swearing in a voice you know very well.",
            get pos() { return { room: "on her back on her bunk, her long legs spread wide and hooked up high", galley: vc("bent over the galley table, her heavy breasts squashed flat against it and her huge horsecock trapped hard against the table’s edge", "bent over the galley table, her heavy breasts squashed flat against it and her bare pussy dripping onto the deck"), shower: "pinned against the tiles with one long leg hitched up high" }; },
            hold: function (t) { return vc("Her huge pink horsecock is trapped between them, rock hard, smearing precum across " + (t.taur ? "the deck" : t.n + "’s belly") + " with every thrust, and her ears are pinned flat with embarrassment.", "Her bare pussy is soaked and clinging, her clit stiff and swollen, and her ears are pinned flat with embarrassment."); },
            first: function (t) { return "Vanika bites down on a moan and loses. " + q("Fuck. Fuck, don’t you dare tell Steele I liked—") + " She spots you in the doorway, and her ears go even flatter. " + q("...Oh, for fuck’s sake."); },
            get ripple() { return vc("Her heavy breasts bounce with every stroke, and her horsecock slaps against her stomach, drooling a long string of precum onto her fur.", "Her heavy breasts bounce with every stroke, and her pussy squelches around every thrust, so wet it drips down onto the sheets."); },
            seeTop: function (t) { return "Vanika glares at you over " + t.n + "’s shoulder, red to the tips of her ears. " + q("Happy now, boss?") + " The collar pulses. She stops glaring. " + q("...Yeah. Yeah, okay. Don’t stop, " + t.n + "."); },
            seeOral: "Vanika’s eyes flick toward you without her mouth leaving its work, and she flips you off with one hand. Her other hand doesn’t stop. Her ears, though, are bright red to the tips. The collar at her throat pulses blue, and the middle finger slowly curls back down.",
            get climax() { return vc("She howls, loud enough to carry halfway down the ship, and her huge horsecock jerks untouched, painting her own breasts and collar in thick white ropes", "She howls, loud enough to carry halfway down the ship, and squirts, soaking her thighs and the sheets beneath her"); },
            tongueCock: function (t) { return "Vanika has her long, soft laquine tongue wrapped around " + t.n + "’s " + t.cock + ", bobbing deep without a hint of a gag, while " + vc("her own horsecock stands up hard and ignored between her knees.", "her own bare pussy drips, untouched, between her knees."); },
            tonguePussy: function (t) { return "Vanika has her long, flat laquine tongue buried deep in " + t.n + "’s " + t.vag + ", curling it and pressing it in places that make " + t.n + "’s toes curl, while " + vc("her own horsecock stands up hard between her knees.", "her own pussy drips between her knees."); },
            pet: "scratches the base of her ears",
            get work() { return vc("Vanika’s own horsecock bobs between her knees the whole time, drooling a little puddle onto the deck. Nobody has told her she can touch it.", "Vanika’s own pussy drips between her knees the whole time, leaving a little wet puddle on the deck. Nobody has told her she can touch it."); },
            clean: "She licks %N% clean afterwards, quick and thorough, and then wipes her mouth on her wrist like she’s daring anyone to say something.",
            after: function () { return vc("Vanika lies there afterwards in a mess of her own making, chest heaving, collar glowing through a glaze of cum. ", "Vanika lies there afterwards in a wet patch of her own making, chest heaving, thighs soaked, collar glowing. ") + q("I was the Shock Hopper,") + " she tells the ceiling. " + q("People were scared of me.") + " Her tail is wagging. She doesn’t notice."; },
            rideText: function (t) {
                var T = [], N = t.n, p = t.p, V = t.vag, RC = t.tcock;
                T.push(t.taur
                    ? "Vanika is standing behind " + N + "’s hindquarters, both hands sunk into " + p.his + " flanks, and " + N + " is backing onto her " + RC + " one slow inch at a time while she grits her teeth and tries very hard to look like she isn’t enjoying it."
                    : "Vanika is on her back " + { room: "on her bunk", galley: "across the galley table", shower: "on the shower floor" }[t.place] + ", and " + N + " is sitting astride her hips with both hands on her heavy breasts and her " + RC + " stretching " + p.his + " " + V + " wide.");
        T[T.length - 1] += " Her ears keep twitching toward the door, as if someone might catch her enjoying this. Her tail, though, gives her away completely. It won’t stop thumping.";
                T.push("It’s enormous: two feet of pink horseflesh, and " + N + " has taken most of it. A long bulge shows through " + (t.taur ? p.his + " tauric belly" : p.his + " stomach") + " every time " + p.he + " sinks down. Vanika’s ears are pinned flat and her purple eyes are wide. " + q("Fuck. You’re actually takin’ it. Nobody actually takes it."));
                T.push(qc(otherUserLine(t, "ride")) + " " + N + " tells her, and starts to really ride her, hard and fast, " + p.his + " " + V + " squeezing around the flared shaft on every rise. Vanika’s breasts bounce, and her big balls slap against " + (t.taur ? p.his + " hind legs" : p.his + " backside") + ". Her jaw is clenched tight. It doesn’t stop a string of breathy little grunts from escaping.");
                T.push(otherAmbientLong(t));
                T.push(otherWatchLineLong(t));
                T.push(OF.VANIKA.seeTop(t));
                T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench around Vanika’s cock, and from the way Vanika’s flare swells inside " + p.him + ", wider and wider, until " + p.he + " gasps at the stretch. Vanika’s hands find " + p.his + (t.taur ? " flanks" : " hips") + " and hold on. " + q("Don’t you dare stop now,") + " she growls.");
                T.push(N + " comes with a cry, grinding down hard on the whole length of her, " + p.his + " whole body shaking, and the squeeze of it is more than Vanika can take. " + p.His + " thighs clamp down around her. " + p.His + " head drops forward. For a second or two " + p.he + " forgets to breathe.");
                T.push("Vanika howls. Her flare blooms deep inside " + N + ", and she floods " + p.him + " in thick, hot gouts, so much and so fast that " + p.his + " belly swells with it and it squirts back out around her shaft on every pulse. She keeps pumping long after " + N + " thinks she must be empty. Her whole body shakes with it. When it finally stops, she lets her head fall back with a thunk.");
                T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A small flood follows " + p.him + ", and Vanika watches it go with a dazed look she will deny ever having. " + N + " stretches, groans and rubs " + p.his + " stretched-out belly. Vanika snorts, but her ears stay pink.");
                T.push(OF.VANIKA.after());
                T.push(N + " pats Vanika’s cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Captain, I take back everything I said about her.", "I’m going to be walking funny all shift. Worth it."])) + " Then " + p.he + " is gone. Vanika pulls the blanket over her face.");
                return T;
            }
        }
    };
    function otherPick(k, forced) {
        forced = forced || {};
        var users = otherUsers(k);
        var key = forced.who && window.chars && window.chars[forced.who] && forced.who !== k ? forced.who : pick(users);
        var c = window.chars[key];
        var ck = P(function () { return c.hasCock(); }, false), vg = P(function () { return c.hasVagina(); }, false);
        var T = OTHER_TOYS[k], tck = P(T.cock, false), tvg = P(T.vag, true);
        var roles = [];
        if (ck) roles.push("top");
        roles.push("oral");
        if (vg && tck) roles.push("ride");
        var role = roles.indexOf(forced.role) >= 0 ? forced.role : pick(roles);
        var place = OTHER_PLACES[forced.place] ? forced.place : pick(["room", "room", "galley", "shower"]);
        var hole = k === "BV" ? "slit" : tvg ? P(function () { return toyDesc(k, "vaginaDescript"); }, "pussy") : "ass";
        return { key: key, c: c, n: P(function () { return c.short; }, "Your crewmate"), p: pro(c), role: role, toy: k, place: place, F: OF[k], T: T,
            taur: P(function () { return c.isTaur(); }, false), uck: ck, uvg: vg,
            cock: P(function () { return c.cockDescript(0); }, "cock"), vag: P(function () { return c.vaginaDescript(0); }, "pussy"),
            hole: hole, tcock: tck ? P(function () { return toyDesc(k, "cockDescript"); }, "cock") : "",
            again: num("TN_ZR_PT_" + key) > 0 };
    }
    function otherBust(t) {
        var bust = P(function () { return t.c.bustDisplay; }, "");
        P(function () {
            var tb = P(t.T.bust, "");
            if (bust) showBust(tb, bust); else showBust(tb);
            showName(t.T.tag);
            author("Claude for Neston");
        });
    }
    var otherCur = null;
    function otherEvent(k, forced) {
        var t = otherPick(k, forced);
        otherCur = t;
        setF("TN_ZR_PET_TOY_LAST", now());
        bump("TN_ZR_PET_TOY_N"); bump("TN_ZR_PT_" + t.key);
        clearOutput(); otherBust(t);
        out(paras(otherFind(t)));
        clearMenu();
        addButton(0, "Watch", function () { otherWatch(t); }, "Watch", "Stay and watch " + t.n + " with " + t.F.n + ".");
        addButton(1, "Leave Them", function () { otherLeave(t); }, "Leave Them", "Let them get on with it.");
    }
    function qc(s) { return q(s.replace(/\.$/, ",")); }
    function sub(s, t) { return s.replace(/%N%/g, t.n).replace(/%HIM%/g, t.p.him); }
    function otherFind(t) {
        if (isDF(t.key)) return dfOtherFind(t);
        var T = [], N = t.n, p = t.p, F = t.F;
        T.push({
            room: F.roomFind,
            galley: "You’re on your way to the galley for a snack when you hear the table creaking, steady and insistent, and a breathless voice you know.",
            shower: "Steam rolls out to meet you when you open the door to the shower, along with wet, eager noises and a voice you know."
        }[t.place]);
        var what;
        if (t.role === "top") what = N + " has " + F.n + " " + F.pos[t.place] + ", and " + p.he + " is " + (t.taur ? "mounted over her, forelegs braced on either side of her, " : "") + "buried in her " + t.hole + " with " + p.his + " " + t.cock + ".";
        else if (t.role === "oral") what = (t.taur
            ? N + " is standing with " + p.his + " legs spread, and " + F.n + " is " + (t.uck ? "under " + p.his + " belly" : "behind " + p.his + " hindquarters") + " with her face buried in " + p.his + " " + (t.uck ? t.cock : t.vag) + "."
            : N + " is " + { room: "sitting on the edge of " + F.bed, galley: "sitting on the galley table", shower: "leaning back against the tiles" }[t.place] + ", and " + F.n + " is " + (F.naga ? "coiled up between " + p.his + " knees" : "kneeling between " + p.his + " knees") + " with her face buried in " + p.his + " " + (t.uck ? t.cock : t.vag) + ".");
        else what = (t.taur
            ? F.N + " is standing behind " + N + "’s hindquarters with her hands sunk into " + p.his + " flanks, and " + N + " is backing onto her " + t.tcock + "."
            : F.N + " is on her back " + { room: "on " + F.bed, galley: "on the galley table", shower: "on the shower floor" }[t.place] + ", and " + N + " is straddling her hips, riding her " + t.tcock + ".");
        T.push(what + " " + (F.mark || (F.naga ? "The collar at her throat glows a soft, steady blue." : "Her cowbell clanks in time.")));
        T.push(t.role === "top" || t.role === "ride"
            ? N + " spots you and doesn’t stop for a second. " + q(pick(t.again ? ["Oh, hey, Captain. Back for another look?", "Captain. Pull up a crate, we’re not done.", "Don’t mind us, Captain. Just borrowing her again."] : ["Oh, hey, Captain. Hope you don’t mind. You did say we could borrow her.", "Captain! Best crew perk on the ship.", "Don’t mind us, Captain. Just enjoying the perks."]))
            : N + " spots you and grins, " + (t.taur ? "glancing back over " + p.his + " shoulder" : p.his + " fingers " + (F.naga ? "resting on " + F.head : "buried in " + (F.hair || "Reaha’s hair"))) + ". " + q(pick(t.again ? ["Captain. You keep showing up at the best part.", "Hey, Captain. Don’t mind us. Again."] : ["Hey, Captain. You did say we could borrow her.", "Captain! Your crew perks are amazing."])));
        return T;
    }
    function otherLeave(t) {
        clearOutput(); otherBust(t);
        out(paras([
            "You leave them to it. They don’t need you for this, and from the sound of things, nobody in there is complaining.",
            "The noises follow you a long way down the corridor anyway: " + (t.toy === "REAHA" ? "the clank of Reaha’s cowbell, a happy moo and " + t.n + " laughing." : t.toy === "VANIKA" ? "Vanika cursing a blue streak in between moans, and " + t.n + " laughing at her." : t.toy === "BV" ? "the Blue Viper’s low, musical purring and " + t.n + " swearing happily." : "your slavebreaker’s breathless hissing and " + t.n + " groaning her name.") + " You aren’t sure whether you feel proud or a little jealous."
        ]));
        P(function () { pc.lust(5); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }
    function otherWatch(t) {
        clearOutput(); otherBust(t);
        out(paras(isDF(t.key) ? dfOtherWatch(t) : t.role === "top" ? otherTopText(t) : t.role === "oral" ? otherOralText(t) : otherRideText(t)));
        P(function () { processTime(25 + R(15)); });
        P(function () { pc.lust(20); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }
    function otherAmbient(t) {
        if (t.place === "galley") return "The galley table was never built for this. It creaks and shudders on its bolts, and a stack of plates rattles itself slowly toward the edge until you reach out and save it.";
        if (t.place === "shower") return "The shower is still running, hot water drumming over both of them and steam curling up around the light. Every wet sound echoes off the tiles, twice as loud as it should be.";
        return {
            BV: "The heat lamp over the Blue Viper’s nest hums away, and the cushions slide off one at a time as they move, until there’s barely any nest left at all.",
            SLYV: "Your slavebreaker’s bunk was built for one, and it complains about it with every movement, creaking and knocking against the bulkhead.",
            REAHA: "The milking machine beside Reaha’s bed hums quietly to itself, forgotten, and the whole cabin smells sweet and warm, like fresh cream.",
            VANIKA: "Vanika’s bunk by the airlock was never meant for two. It bangs against the bulkhead with every stroke, and her bag of stolen junk slides off the end and spills gold chains across the deck."
        }[t.toy];
    }
    function otherAmbientLong(t) {
        var x = t.place === "galley" ? "The whole room smells of sweat and sex. Neither of them seems to care that anyone could walk in."
            : t.place === "shower" ? "The mirror is fogged over completely, and water runs across the deck toward the drain. Neither of them seems to care about the ship’s hot water."
            : {
                BV: "The air under the lamp is warm and close and smells faintly of spice. A few loose scales glitter on the deck like dropped sequins. Neither of them seems to care about the mess.",
                SLYV: "The cabin is bare and tidy, the way she keeps everything, or it was until a few minutes ago. Now her blanket is on the deck and the pillow is nowhere to be seen. Neither of them has noticed.",
                REAHA: "A half-full bottle of milk sits on the shelf, sweating in the warmth. Her blankets have been kicked into a heap at the foot of the bed. Nobody seems to have noticed.",
                VANIKA: "She doesn’t even notice. Neither of them would care if the whole bag went out the airlock right now."
            }[t.toy];
        return otherAmbient(t) + " " + x;
    }
    function otherWatchLineLong(t) {
        return otherWatchLine(t) + " You could join in, but somehow it feels right to just let them have this.";
    }
    function otherWatchLine(t) {
        return "You lean against the doorframe and watch. " + byGen(
            "Your [pc.cocks] stiffen" + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "" : "s") + (nude() ? "" : " in your [pc.lowerGarments]") + " without asking your permission.",
            "Heat pools between your legs, and you have to press your thighs together.",
            "Your [pc.cocks] stiffen" + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "" : "s") + " and your [pc.vagina 0] grows slick at the sight of it.",
            "A warm flush crawls over your [pc.skinFurScales], and you can’t look away.") + " This is your crew, and " + t.F.n + " is yours, and it’s hard not to feel a certain pride in how well they all get along.";
    }
    function otherUserLine(t, role) {
        var L = {
            EITAN: { top: "Hold still.", oral: "Good. Like that.", ride: "Good. Like that." },
            KIRO: { top: "Relax, sweetie. I’ve got you.", oral: "Ooh, that tongue. Steele, you lucky bastard.", ride: "Oh, wow. Okay, you can keep me." },
            SYRI: { top: "Damn, Steele. Where do you even find these girls?", oral: "Hell yes. Don’t you dare slow down.", ride: "Hell yes. Don’t you dare slow down." },
            ANNO: { top: "Hold still, I’m running an experiment.", oral: "Oh, wow. Okay. That is a talented mouth.", ride: "Oh, wow. Okay. That is a lot of cow." },
            RAMIS: { top: "Aw, look at you squirm! You’re adorable.", oral: "C’mon, gorgeous, don’t stop now!", ride: "C’mon, gorgeous, give it to me!" },
            WULFE: { top: "You will hold still for me.", oral: "Deeper. You may go deeper.", ride: "Harder. You may go harder." },
            PAIGE: { top: "Easy. I’ve got you. Breathe.", oral: "Mm. Just like that, nice and slow.", ride: "Mm. You’re doing so well, sweetheart." }
        }[t.key];
        if (L) return role === "ride" ? L[role].replace("a lot of cow", "a lot of " + ({ SLYV: "snake", VANIKA: "bunny" }[t.toy] || "cow")) : L[role];
        return pick(role === "top" ? ["You’re a lot quieter with something in you, you know that?", "Good girl. Just take it.", "Steele said we could borrow you. Didn’t say we had to be gentle."]
            : ["Oh, that’s the stuff.", "Don’t you dare stop before I do.", "Steele really does collect the nicest things."]);
    }
    function otherTopText(t) {
        var T = [], N = t.n, p = t.p, F = t.F, C = t.cock;
        T.push(N + " has " + F.n + " " + F.pos[t.place] + ", " + (t.taur ? "and " + p.he + " is mounted over her, " + p.his + " forelegs braced on either side of her and " + p.his + " body a warm roof above her." : "and " + p.he + " is right up against her, " + p.his + " " + C + " buried in her " + t.hole + ".") + " " + F.hold(t) + " Her eyes are half closed and her lips are parted. Every slow push draws a soft little sound out of her.");
        T.push(N + " pulls almost all the way out, so you can see every inch of " + p.his + " " + C + " shining wet, then sinks back in, slow and deep. " + F.first(t));
        T.push(qc(otherUserLine(t, "top")) + " " + N + " tells her, and picks up the pace. " + F.ripple + " " + N + " grins down at her and keeps going. " + (t.taur ? p.His + " hooves" : p.His + " feet") + " shift for a better grip on the " + { room: "deck", galley: "deck", shower: "wet tiles" }[t.place] + ".");
        T.push(otherAmbientLong(t));
        T.push(otherWatchLineLong(t));
        T.push(F.seeTop(t));
        T.push(N + " leans in harder, " + (t.taur ? "rocking " + p.his + " whole weight down into every stroke" : "both hands on her hips now, pulling her back onto " + p.his + " " + C + " as hard as " + p.he + " pushes forward") + ". The slap of it fills the room. " + F.N + " stops talking altogether. Her hands scrabble for something to hold onto, and her breath comes in short, sharp gasps.");
        T.push(F.N + " comes first. " + F.climax + ", clenching down so hard around " + N + " that " + p.he + " has to stop moving and just hold on. Her whole body goes tight, and then all at once it goes loose. " + N + " holds her through every last shudder of it.");
        T.push("That’s all it takes. " + N + " " + (t.key === "EITAN" ? "lets out a low, rough growl" : "gasps") + " and hilts " + p.him + "self one last time, and you watch " + p.him + " shudder as " + p.he + " empties " + p.him + "self into her. When " + p.he + " finally pulls out, a thick trickle of cum follows " + p.him + ". " + F.N + " shivers at the loss.");
        T.push(F.after());
        T.push(N + " gives her a friendly pat on the way past you. " + q(pick(["Thanks for sharing, Captain.", "Same time tomorrow, Captain?", "You should keep her forever."])) + " Then " + p.he + " is gone, and it’s just you and one very satisfied " + (F.species || (F.naga ? "slyveren" : "cow-girl")) + ". You leave her to rest.");
        return T;
    }
    function otherOralText(t) {
        var T = [], N = t.n, p = t.p, F = t.F;
        T.push(t.taur
            ? N + " is standing with " + p.his + " legs braced wide, and " + F.n + " is " + (t.uck ? (F.naga ? "coiled up under " + p.his + " belly, reaching up" : "on her knees under " + p.his + " belly") : (F.naga ? "coiled up behind " + p.his + " hindquarters" : "kneeling behind " + p.his + " hindquarters")) + ", where " + p.he + " can’t see her but can very much feel her."
            : N + " is " + { room: "sitting on the edge of " + F.bed, galley: "sitting on the galley table with " + p.his + " legs spread", shower: "leaning back against the tiles under the spray" }[t.place] + ", and " + F.n + " is " + (F.naga ? "coiled up between " + p.his + " knees, her tail looped around " + { room: F.loop, galley: "a table leg", shower: "the drain grate" }[t.place] : "kneeling between " + p.his + " knees, her big breasts resting heavy on " + p.his + " thighs") + ".");
        T[T.length - 1] += " " + N + " is already flushed and breathing hard. " + F.N + " takes her time getting started. She seems to enjoy making " + p.him + " wait for it.";
        T.push((t.uck ? F.tongueCock(t) : F.tonguePussy(t)) + " " + N + " lets out a long, shaky breath. Every so often " + F.n + " pulls back just far enough to look up at " + p.him + ". Then she goes right back to work, slower than before.");
        T.push(qc(otherUserLine(t, "oral")) + " " + N + " sighs, and " + (t.taur ? "shifts " + p.his + " weight from leg to leg" : F.pet) + ". " + F.N + " only hums in answer, and goes on. " + N + " feels that hum all the way " + (t.uck ? "down " + p.his + " shaft" : "up " + p.his + " spine") + ". " + p.His + " head tips back against " + { room: "the wall", galley: "the cabinet", shower: "the tiles" }[t.place] + ".");
        T.push(otherAmbientLong(t));
        T.push(otherWatchLineLong(t));
        T.push(F.seeOral);
        T.push(N + "’s breathing gets ragged. " + p.His + " hips start to rock on their own, chasing her mouth, and " + p.he + " has to grab " + { room: F.bed === "her bed" ? "the bedsheets" : "the edge of " + F.bed, galley: "the edge of the table", shower: "the grab rail" }[t.place] + " to keep " + p.his + " balance. " + sub(F.work, t) + " " + p.His + " breath catches every time her tongue moves.");
        T.push(t.uck
            ? N + " comes with a groan that starts somewhere around " + p.his + " knees, " + p.his + " " + t.cock + " pulsing in " + F.n + "’s mouth, and she takes every drop of it without spilling any, her throat working as she swallows. " + p.His + " hips jerk with every pulse. " + F.N + " just holds on and keeps swallowing. She doesn’t pull off until " + p.he + " is completely spent."
            : N + " comes with a cry, " + (t.taur ? "every one of " + p.his + " legs trembling" : p.his + " thighs clamping tight around " + F.n + "’s head") + ", and " + F.n + " keeps right on licking through it until " + p.he + " has to push her away. " + p.He + " rides it out with " + p.his + " eyes squeezed shut. The aftershocks go on for a long time. " + F.N + " looks very pleased with herself.");
        T.push(sub(F.clean, t) + " " + N + " shivers at every pass of her tongue, oversensitive now. " + p.He + " doesn’t ask her to stop. When she’s done, she sits back and licks her lips.");
        T.push(F.after());
        T.push(N + " " + (t.taur ? "steps away on shaky legs" : "gets up on shaky legs") + " and heads for the door. " + q(pick(["Thanks for sharing, Captain.", "Captain, never get rid of her.", "I need a nap. And maybe another turn later."])) + " " + p.he.charAt(0).toUpperCase() + p.he.slice(1) + " gives " + F.n + " one last look on the way out, and grins. You leave her to rest.");
        return T;
    }
    function otherRideText(t) {
        if (t.F && typeof t.F.rideText === "function") return t.F.rideText(t);
        var T = [], N = t.n, p = t.p, V = t.vag, RC = t.tcock;
        T.push(t.taur
            ? "Reaha is standing behind " + N + "’s hindquarters, both hands sunk into " + p.his + " flanks, and " + N + " is backing onto her " + RC + " one slow inch at a time while she bites her lip and tries very hard to hold still."
            : "Reaha is on her back " + { room: "on her bed", galley: "across the galley table", shower: "on the shower floor" }[t.place] + ", and " + N + " is sitting astride her hips with both hands planted on her soft belly and her " + RC + " buried deep in " + p.his + " " + V + ".");
        T[T.length - 1] += " " + p.His + " cheeks are flushed and " + p.his + " thighs are already trembling. Reaha’s tail thumps against the " + { room: "mattress", galley: "table", shower: "tiles" }[t.place] + " in a happy, restless rhythm. She can’t seem to decide where to look first.";
        T.push(N + " lifts up until only the head of it is still inside " + p.him + ", holds there for a long, mean second while Reaha whines, and then sinks all the way back down. Reaha moos, long and helpless. " + q("Oh, you feel so good. Is this okay? Is this okay?"));
        T.push(qc(otherUserLine(t, "ride")) + " " + N + " tells her, and starts to really ride her, hard and fast. Reaha’s huge breasts bounce with every stroke, spraying thin white arcs of milk across " + (t.taur ? p.his + " flanks" : p.his + " belly") + ". The wet slap of skin on skin fills the room. Reaha doesn’t even try to be quiet about it.");
        T.push(otherAmbientLong(t));
        T.push(otherWatchLineLong(t));
        T.push(OF.REAHA.seeTop(t));
        T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench around Reaha’s cock, and from the way Reaha’s eyes go wide and her hands tighten on " + p.his + (t.taur ? " flanks." : " hips.") + " Reaha’s breath comes in short, needy little huffs. " + q("Please,") + " she whispers. " + q("Please, please, please."));
        T.push(N + " comes with a cry, grinding down hard, " + p.his + " whole body shaking, and the squeeze of it is more than Reaha can take. " + p.His + " head tips back and " + p.his + " mouth falls open. For a long moment " + p.he + " can’t make a sound at all. Then it all comes out of " + p.him + " at once.");
        T.push("Reaha moos, loud and long and completely unembarrassed, and floods " + N + " with cum so thick and so much of it that it spills back out around her shaft. Her breasts let go at the same time, squirting milk all over both of them. She bucks up into " + p.him + " again and again. It’s a long while before she goes still.");
        T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A thick rope of cum follows " + p.him + ", and Reaha watches it go with a dazed, happy smile. " + N + " wipes a streak of milk off " + p.his + " " + (t.taur ? "flank" : "chest") + " and laughs. Reaha laughs with " + p.him + ", a little giddy.");
        T.push(OF.REAHA.after());
        T.push(N + " pats Reaha’s cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Seriously, Captain, never let her pay that off.", "I’m going to be walking funny all shift. Worth it."])) + " Then " + p.he + " heads out, a little bowlegged. Reaha is already half asleep.");
        return T;
    }

    /* ---------- Dane and Feruze (Nest's ask: they use the crew's toys, as the dominants) ---------- */
    // With Dane Crew and Feruze Crew, both can use the shared toys (pets, the slyverens, Reaha,
    // Vanika) with their own scenes, and Steele too while Steele is the game's Crew Toy: Dane in
    // your quarters, Feruze in the shower. Neither is ever a toy.
    function isDF(k) { return k === "DANE" || k === "FERUZE"; }
    function dfAboard(k) {
        if (!modOn()) return false;
        var fn = k === "DANE" ? window.tnDaneAboard : window.tnFeruzeAboard;
        if (typeof fn === "function") return P(fn, false) === true;
        return P(function () { return window.chars[k].isCrew(); }, false) === true;
    }
    function dfAny() { return dfAboard("DANE") || dfAboard("FERUZE"); }
    function dfNames() {
        var L = [];
        if (dfAboard("DANE")) L.push("Dane");
        if (dfAboard("FERUZE")) L.push("Feruze");
        return L.join(" and ");
    }
    var DF_FLOOR = { galley: "the deck", bunk: "his own sheets", shower: "the tiles", hold: "the deck", room: "the sheets" };
    var DF_SHELF = { galley: "the counter", bunk: "the shelf above the bunk", shower: "the soap rack", room: "the shelf", hold: "a crate" };
    var DF_SURF = { galley: "the table", bunk: "the mattress", shower: "the tiles", room: "the bed", hold: "the blankets" };

    // Walking in on them with the pets.
    function dfToyFind(t) {
        var T = [], D = t.key === "DANE";
        T.push({
            galley: "You’re on your way to the galley for a snack when you hear the table creaking, steady and insistent, and a voice you know.",
            bunk: "Passing the crew quarters, you notice the curtain on L.D.C.’s bunk is pulled halfway open, and the whole bunk is rocking on its bolts.",
            shower: "Steam rolls out to meet you when you open the door to the shower, along with the slap of wet skin and a voice you know.",
            hold: "The ring of the Forgehound’s hammer has stopped. In its place, from down in the cargo hold, comes a low, rumbling groan and the scrape of claws on the deck plating."
        }[t.place]);
        var what;
        if (D) what = t.pet === "ldc"
            ? "Dane has L.D.C. " + { galley: "bent over the galley table", bunk: "face down on his own bunk among all his shiny things", shower: "pinned against the tiles" }[t.place] + ", two of his four white-furred hands on the laquine’s narrow hips and his huge horse cock buried under that black tail."
            : t.pet === "hound"
            ? "Dane is standing on an upturned crate behind the Forgehound, his huge horse cock buried under the leithan’s heavy tail, all four of his arms hauling those armored hindquarters back onto him."
            : "Dane has L.D.C. on his knees on a crate with his mouth full of the Forgehound’s cock, and he’s standing behind the laquine with his own huge horse cock buried under that black tail.";
        else what = t.pet === "ldc"
            ? "Feruze has L.D.C. flat on his back " + { galley: "on the galley table", bunk: "on his own bunk", shower: "on the shower floor" }[t.place] + ", riding his big laquine horsecock with her broad dark wings half spread for balance."
            : t.pet === "hound"
            ? "Feruze has the Forgehound on his back in a nest of moving blankets, all six legs in the air, and she’s riding his ridged leithan cock like she’s breaking in a new bike."
            : "Feruze is riding L.D.C. on a pile of moving blankets with the Forgehound mounted over her from behind, one of them in each hole.";
        T.push(what + " " + collarLine(t.pet));
        T.push(D
            ? "Dane glances at you over his shoulder and doesn’t stop. " + q(t.again ? "Boss. Back again? Pull up a crate." : "Boss. You said the crew could use them. I’m crew.")
            : "Feruze spots you and doesn’t slow down one bit. " + q(t.again ? "Steele. Again? Get your own." : "Steele. Don’t look at me like that, you said the crew could borrow them."));
        return T;
    }
    function dfToyWatch(t) {
        if (t.key === "DANE") return t.pet === "ldc" ? dfDaneLdc(t) : t.pet === "hound" ? dfDaneHound(t) : dfDaneBoth(t);
        return t.pet === "ldc" ? dfFeruzeLdc(t) : t.pet === "hound" ? dfFeruzeHound(t) : dfFeruzeBoth(t);
    }
    function dfDaneWatchLine(t) { return watchLine(t); }

    function dfDaneLdc(t) {
        var T = [], pl = t.place, fl = DF_FLOOR[pl];
        T.push("Dane has L.D.C. " + { galley: "bent over the galley table, the laquine’s suit peeled down around his ankles", bunk: "face down across his own bunk, among all his shiny things, with the laquine’s suit shoved down around his knees", shower: "pinned against the shower tiles under the spray, the laquine’s suit kicked into a soggy heap by the drain" }[pl] + ". Two of Dane’s four hands are planted " + { galley: "on the table on either side of L.D.C.’s shoulders", bunk: "on the bunk’s frame on either side of L.D.C.’s ears", shower: "flat against the wet tiles on either side of L.D.C.’s head" }[pl] + ", and the lower pair are wrapped around those narrow hips, holding him exactly where Dane wants him. The big ausar hasn’t bothered with much more than shoving his cargo pants down his thighs. His white fur is bristling all along his shoulders, and the pale scar above his elbow stands out against muscle drawn as tight as a cable. L.D.C.’s black-furred tail is pinned flat against his back under one of those big hands, and he’s making small, breathless, delighted noises into his arm.");
        T.push("Dane is in no hurry at all. He draws his hips back until the fat, flared head of his horse cock is all that’s left inside, and you can see every vein of the pale shaft shining wet. Then he sinks back in with one slow, unstoppable push, until the swell of his knot is pressed right up against L.D.C.’s rim. L.D.C.’s long ears fold flat and then shoot straight up again. " + q("Oh, fuck, babe, that is so much horse."));
        T.push(q("Quiet,") + " Dane tells him, and the word comes out as a low growl. " + q("You talk too much. Take it.") + " He sets a rhythm after that, deep and heavy and completely even, like he’s got all shift and nowhere better to be. L.D.C. tries to push back to meet him and gets nowhere, because two of those big white hands have his hips and they don’t move an inch unless Dane wants them to. His own horsecock swings hard and heavy under him, drooling a long string of pre onto " + fl + ".");
        T.push(ambient(pl) + " Dane doesn’t seem to notice any of it. His crimson eyes are fixed on the laquine under him, narrowed, watching every twitch and shiver like a fighter reading an opponent. Every so often his ivory ponytail swings forward over his shoulder, and he flicks it back without missing a stroke.");
        T.push(watchLine(t) + " Dane spots you over his shoulder and doesn’t slow down for a second. " + q("Boss.") + " He nods at you once, the way he might if you’d walked in on him cleaning his gun, and goes right back to work.");
        T.push("L.D.C. isn’t quiet for long, because he never is. " + q("Babe, your guy’s a machine,") + " he pants up at you, grinning, ears flopping with every thrust. " + q("Tell him to go faster. No, wait, don’t, I’ll die.") + " Dane’s answer is to reach around with his lower left hand and wrap it around L.D.C.’s horsecock, stroking him in time with his hips. The laquine stops talking at once, which you suspect was the whole point.");
        T.push("Dane finally picks up the pace. His hips start to slam forward in short, brutal strokes, and every one of them drives that fat knot a little harder against L.D.C.’s hole. The laquine’s eyes go wide when he realizes what’s coming, and he lets out a yelp that turns into a long, wobbling moan halfway through. " + q("Breathe out,") + " Dane tells him, and then pushes, and the knot pops inside with a wet, obscene sound.");
        T.push("That does it for L.D.C. He comes all over " + fl + ", his whole lean body shaking, his horsecock jerking in Dane’s fist and painting thick ropes of white everywhere. His collar flares bright blue with it, and his tail thrashes under Dane’s palm. Dane milks him through it with slow, firm strokes, and doesn’t let go until the laquine is whimpering.");
        T.push("Dane isn’t far behind. He plants all four hands, lowers his head and growls, low and long, and you watch his heavy balls draw up tight as he empties himself into L.D.C. It goes on for a long time, pulse after pulse, with the knot keeping every drop right where Dane put it. L.D.C.’s belly actually starts to round out under him, and the laquine makes a dazed, happy little noise about it. " + q("Oh, wow, I’m so full."));
        T.push("Tied together, there’s nowhere for either of them to go, so they stay where they are. Dane leans his weight on his upper arms and lets his breathing settle, his white fur damp and spiky with sweat. He absently scratches L.D.C. behind one long ear with his free hand, which turns the laquine to putty. " + q("Good,") + " Dane says, and that seems to be the highest praise he has.");
        T.push("When the knot finally goes down, Dane pulls out in one long slide, and a thick flood of cum follows him down the backs of L.D.C.’s thighs. He tucks himself back into his cargo pants, still half hard, and gives the laquine’s rump a slap that makes him squeak. Then he walks past you toward the door, rolling his shoulders like he’s just come off a good workout. " + q("Thanks for the loaner, boss. Same time tomorrow.") + " Behind him, L.D.C. doesn’t even try to get up.");
        return T;
    }
    function dfDaneHound(t) {
        var T = [];
        T.push("Dane has the Forgehound braced against the cargo racks, all six of the big leithan’s legs spread wide and planted on the deck plating. Dane stands on an upturned crate behind those armored hindquarters, which brings his hips to just the right height. Two of his four hands are sunk into the thick plates at the base of the Forgehound’s tail, holding it up and out of the way, and the other two grip the leithan’s flanks. His horse cock is buried deep under that heavy tail, right down to the swell of his knot. The Forgehound’s head hangs low between his shoulders, and the sound coming out of him is a rumble you can feel through your boots.");
        T.push("Dane pulls back slow and pushes in slower, and the whole leithan shudders from his horns to the tip of his tail. The Forgehound is not a small creature, and Dane is not small either, and every inch of that thick white shaft disappears into him anyway. Dane grunts at the heat of it. " + q("Tight for a big guy,") + " he says, and it sounds almost like a compliment. The Forgehound only rumbles again, lower, and shifts his back legs a little wider.");
        T.push("Then Dane starts to fuck him properly, the same way he does everything, with no wasted motion at all. His hips hit those armored plates hard enough to ring, a dull metallic thud on every stroke. The Forgehound takes it without complaint, the way he might take the heat of his own forge, steady and patient. His tail, pinned up under Dane’s hands, twitches harder each time Dane bottoms out. Down under his belly, his own thick, ridged shaft has slid free and hangs heavy and hard, dripping onto the deck.");
        T.push(ambient("hold") + " The smell of hot iron mixes with the heavier musk of two big males going at it, and it’s strong enough to make your head swim a little. Dane’s ivory ponytail has come halfway loose, and the fur along his back is dark with sweat.");
        T.push(watchLine(t) + " Dane glances back at you and jerks his chin at a crate by the wall without breaking his stroke. " + q("Sit if you’re staying, boss."));
        T.push("The Forgehound is quiet for most of it, but not all of it. When Dane reaches under him with his lower right hand and wraps his fingers around that ridged leithan shaft, the Forgehound lifts his head and lets out a groan that echoes off the hull. Dane strokes him slow, twisting over every ridge, in no rush to let him finish. " + q("You’ll wait,") + " Dane tells him. The big leithan lowers his head again and waits.");
        T.push("Dane’s rhythm finally breaks. He drives in harder, faster, all four arms working to haul those armored hindquarters back onto him, and his breath comes in harsh, short growls. You can see his knot swelling, fat and red at the base of his shaft, and every thrust grinds it against the leithan’s hole. The Forgehound plants all six legs and pushes back into it. With one last shove and a snarl, Dane forces it in, and the two of them lock together.");
        T.push("The Forgehound comes the moment he feels it, with a rumbling roar that rattles the tools on their hooks. His ridged shaft pulses in Dane’s fist and splashes thick streams across the deck, more than seems possible, until there’s a puddle spreading under his belly. His collar glows bright enough to throw blue light across the hold. His legs tremble, all six of them, but he doesn’t fall.");
        T.push("Dane follows him over with a long, low growl that’s almost a howl, his muzzle turned up at the ceiling. His hips grind forward in short jerks as he fills the Forgehound up, pump after pump, held in tight by the knot. It takes a long time, long enough that his growl fades into heavy breathing and then into something close to a sigh. He leans forward and rests his upper arms across the leithan’s broad back, catching his breath.");
        T.push("They stay tied for a good while, neither of them in any hurry. Dane idly runs a hand over the heat-scarred plates of the Forgehound’s back, tracing old burns with his thumb. " + q("Good work,") + " he says, gruff and quiet. The Forgehound answers with a short grunt that might be the same thing in leithan. It’s the most either of them has said all day.");
        T.push("When his knot finally goes down, Dane pulls free, steps off the crate and tugs his cargo pants back up over his hips. A thick stream of cum runs down the Forgehound’s hind legs, and the leithan just stands there, steaming, before he ambles back to his forge. Dane passes you on his way to the ladder and claps one big hand on your shoulder. " + q("Your smith’s got a spot on my sparring mat. Same time tomorrow.") + " Then he’s gone, and the ring of the hammer starts up again behind you.");
        return T;
    }
    function dfDaneBoth(t) {
        var T = [];
        T.push("Dane has arranged things the way he likes them. L.D.C. is on his knees on a crate with his suit around his ankles and his mouth stretched around the Forgehound’s thick, ridged leithan cock, and Dane is standing behind the laquine with his own horse cock buried under that black-furred tail. The Forgehound stands braced over the next crate with all six legs planted, his head low, rumbling. Dane has one upper hand fisted in L.D.C.’s hair, steering him, and the other planted on the Forgehound’s armored shoulder for balance. His lower hands are on L.D.C.’s hips, and that’s where they stay. Both collars glow a steady blue, a little brighter every time Dane moves.");
        T.push("Dane pushes forward, slow, and the push travels right through the laquine. It drives L.D.C. further down onto the Forgehound’s shaft, until his nose is pressed against leithan plates and his throat bulges. Then Dane pulls back, and L.D.C. slides back with him, gasping around the cock in his mouth, and then Dane pushes again. It’s a rhythm, and Dane is in charge of it. The two pets are just along for the ride.");
        T.push(q("Breathe through your nose,") + " Dane tells L.D.C., not unkindly. " + q("You’re fine.") + " L.D.C. makes a muffled sound that might be agreement and might be a moan, and his ears flop with every stroke. The Forgehound rumbles down at him, one heavy hand coming to rest on the laquine’s head beside Dane’s. For a moment the two big males just look at each other over L.D.C.’s back, and the Forgehound gives a short nod.");
        T.push(ambient("hold") + " Between the three of them, the crates creak and shift across the deck an inch at a time, and nobody seems to care. L.D.C.’s own horsecock is hard and swinging under him, dripping onto the crate.");
        T.push(watchLine(t) + " Dane catches your eye and tilts his head at the scene in front of him, as if to say he’s got this handled. " + q("Your pets are well behaved, boss."));
        T.push("Dane starts to pick up the pace, and the rhythm gets rougher. Each thrust slams L.D.C. forward onto the Forgehound’s cock, and each pullback drags him off it again, spit stringing from his lips. The Forgehound begins to move his own hips to meet him, just a little, the same steady beat he uses at his anvil. L.D.C. is caught right in the middle of it, pinned between two big males, and his eyes have gone glassy and happy. His hands are braced on the crate, fingers curled, and he isn’t even trying to hold himself up anymore.");
        T.push("The Forgehound goes first. He plants all six legs, rumbles deep in his chest, and holds L.D.C.’s head down with that heavy hand while he comes. You watch the laquine’s throat work and work, swallowing as fast as he can, until some of it spills from the corners of his mouth. His collar flares bright. When the leithan finally lets him up, L.D.C. comes off his cock coughing and grinning, his chin shining.");
        T.push(q("Oh, fuck, babe,") + " L.D.C. wheezes over his shoulder, and then Dane’s knot catches on his rim and his voice cracks into a yelp. Dane growls, holds his hips with all four hands, and pushes it in. L.D.C. comes the moment it pops inside him, his horsecock jerking untouched and painting the crate under him white. He shakes and whimpers through it, tail thrashing. Dane holds him still and lets him ride it out.");
        T.push("Then it’s Dane’s turn. He leans over the laquine’s back, braces his upper hands on the Forgehound’s shoulders, and empties himself into L.D.C. with a long, rough growl. His hips twitch forward with every pulse, and the knot keeps all of it inside, until L.D.C.’s flat belly rounds out and he moans about it. The Forgehound watches the whole thing with his head tilted, heavy-lidded and patient. Dane finally lets out a breath and stays where he is.");
        T.push("For a while the three of them just stay like that, tied and tangled. Dane scratches L.D.C. behind the ears with one hand, idly, and the laquine melts into a puddle of satisfied giggles. The Forgehound wanders back toward his forge once it’s clear he isn’t needed, and starts banking the coals. " + q("Good,") + " Dane rumbles, to nobody in particular.");
        T.push("When the knot goes down, Dane pulls out and hauls his cargo pants back up over his hips, leaving L.D.C. slumped over the crate in a happy, dripping heap. He walks over to you, still breathing hard, his white fur damp and spiky. " + q("You’ve got good pets, boss,") + " he says, and jerks a thumb over his shoulder. " + q("Same time tomorrow.") + " Behind him, L.D.C. lifts one hand and gives you a wobbly thumbs up.");
        return T;
    }
    function dfFeruzeLdc(t) {
        var T = [], pl = t.place;
        T.push("Feruze has L.D.C. flat on his back " + { galley: "on the galley table", bunk: "on his own bunk, among all his shiny things", shower: "on the shower floor, with the spray drumming down on both of them" }[pl] + ", his suit unzipped all the way down and his long ears spread out under his head. She’s straddling his hips, all eight feet of her, broad dark wings half spread for balance and her thick golden thighs clamped around his narrow waist. His big laquine horsecock is buried inside her right to the base, and she’s sitting on it like she owns it. Her tail curls lazily around one of his ankles. L.D.C. is staring up at her with the expression of a man who can’t believe his luck.");
        T.push("Feruze rises up slow, until just the flared head of him is still inside her, and holds there. L.D.C. whines and tries to lift his hips to follow her. She puts one clawed hand flat on his chest and pushes him right back down. " + q("Flat. Good,") + " she tells him, and only then sinks all the way back down onto him.");
        T.push("After that she rides him properly, hard and fast, her wings flaring wider with every drop of her hips. The slap of her thighs against his is loud enough to hear from the corridor. L.D.C. grabs at her hips with both hands and she lets him, for now. " + q("Yeah, right there, don’t you dare stop,") + " she growls down at him, baring a mouthful of sharp teeth. Nothing about L.D.C.’s face suggests he’s planning to stop.");
        T.push(ambient(pl) + " Feruze’s crest feathers have puffed up and out around her head, and every time she tosses it, a faint sweet haze drifts off them. L.D.C. has been breathing that in for a while now, and it shows.");
        T.push(watchLine(t) + " Feruze notices you in the doorway and doesn’t stop for a second. " + q("Steele. Your rabbit’s got a nice dick, so don’t make it weird."));
        T.push("L.D.C. tries to flip them over once, with a cheeky grin and a twist of his hips. It doesn’t work. Feruze catches both his wrists in one big hand, pins them above his head, and leans down until her orange eyes are inches from his. " + q("Nice try,") + " she says, and bites him, not hard, right at the join of his neck and shoulder. L.D.C. melts.");
        T.push("She picks up the pace after that, grinding down on him in hard, rolling circles, taking every inch of that big laquine cock and working it in a way that makes his eyes roll back. Her venom is doing its job, and he’s panting and whimpering, his hips twitching up helplessly under her. Feruze’s own breathing has gone rough. Her wings tremble and flare, and she throws her head back.");
        T.push("Feruze comes first, because she wasn’t going to allow it any other way. She slams down on him one last time and locks her thighs, and a long, snarling moan tears out of her as she clenches around him. Her wings snap out to their full span and knock something off " + DF_SHELF[pl] + ". Her claws dig into L.D.C.’s chest just hard enough to leave marks.");
        T.push("That’s more than L.D.C. can take. He yelps her name and comes hard, hips jerking up off " + DF_SURF[pl] + ", pumping load after load of laquine cum deep inside her. Feruze rides him right through it, slow and grinding, milking him dry with little rolls of her hips. His collar flares bright blue. By the time he’s done, cum is leaking out around his shaft and down over his balls.");
        T.push("Feruze stays where she is for a while, sitting on him, catching her breath and looking very pleased with herself. L.D.C. just lies there under her, grinning stupidly up at the ceiling, ears flopped out to either side. " + q("You can sit on me any time,") + " he tells her. Feruze snorts and pats his cheek. " + q("I know."));
        T.push("When she finally climbs off, a thick rope of cum follows her and splatters across L.D.C.’s thighs. She stretches, wings and all, enough to brush both walls, and then steps over him and heads for the door. On her way past you she pauses and gives you a long look from those orange eyes. " + q("Best seat on the ship after yours, Steele. Reserving it.") + " Then she’s gone, tail swaying.");
        return T;
    }
    function dfFeruzeHound(t) {
        var T = [];
        T.push("Feruze has the Forgehound on his back in a nest of moving blankets, all six legs folded up and out of the way like some huge armored beetle, which is not a position you ever expected to see him in. She’s straddling his lower body with her thick golden thighs spread wide and her broad dark wings braced against two stacks of crates for balance. His thick, ridged leithan cock is buried inside her, and she’s already working her hips on it. Her claws are hooked under the edge of one of the plates on his chest. The Forgehound’s head is tipped back against the deck, and the sound he’s making is a long, low rumble that doesn’t stop.");
        T.push("Feruze rides him slow at first, feeling out every ridge of that shaft as it drags in and out of her. You can see her work out what she likes, a roll of her hips here, a harder drop there. Each ridge that catches at her entrance makes her breath hitch, and her tail lashes. " + q("Hah. Yeah. This I like,") + " she mutters, mostly to herself.");
        T.push("Once she has it figured out, she stops being gentle. She slams down on him, hard, over and over, her wings flaring out every time she rises and snapping in every time she falls. The Forgehound’s huge hands come up to grip her hips. Feruze lets him, for about three strokes, and then knocks them away and pins them to the blankets with her own. " + q("My pace,") + " she says. The leithan rumbles something that sounds like agreement.");
        T.push(ambient("hold") + " Down here, Feruze’s venom has nowhere to go, and the sweet haze coming off her crest feathers hangs in the warm air like smoke. Even the Forgehound, who never seems to feel much of anything, is panting.");
        T.push(watchLine(t) + " Feruze tips her head back and finds you on the ladder. " + q("Steele, your blacksmith’s got ridges. Nobody told me about the ridges."));
        T.push("The Forgehound is stronger than he looks, and he looks very strong. He plants his legs and starts to thrust up into her, meeting every drop of her hips with the same steady rhythm he uses at his anvil. Feruze’s eyes go wide. " + q("Oh, you fucker,") + " she gasps, and then she’s laughing, and then she isn’t laughing anymore, just moaning.");
        T.push("She leans forward over him, wings spreading to cover them both, and sinks her teeth into the leathery skin of his neck between two plates. The Forgehound shudders, rumbles louder, and pounds up into her faster. Her thighs are trembling now, and her tail has wrapped itself tight around one of his legs. You can hear the wet sound of it from across the hold.");
        T.push("Feruze comes with a snarl muffled against his neck, her whole body going rigid and her wings snapping out so hard they knock a stack of crates flat. She clenches around him, grinding down, riding it out in long, shaking rolls of her hips. The Forgehound holds still for her through all of it. His collar glows a steady, patient blue.");
        T.push("Then he comes too, with a roar that rattles every tool on its hooks. His hips lift her clean off the blankets as he buries himself to the hilt and unloads, thick hot pulses that flood her and spill out around his ridged shaft in a steady stream. Feruze groans and grinds down through every pulse. It goes on for a long time. By the end of it, the blankets under them are soaked.");
        T.push("Feruze sits up on him afterwards, slick and sweaty and breathing hard, and looks down at the big leithan with something like respect. She knocks a knuckle against one of his chest plates. " + q("Not bad, smith,") + " she tells him. The Forgehound rumbles once and closes his eyes. You’re fairly sure that’s the happiest you’ve ever seen him.");
        T.push("She climbs off him at last, wincing a little as the last of him slides out, and a thick stream of leithan cum runs down her golden thighs. She doesn’t bother to wipe it off. On the way up the ladder, she stops beside you and jerks her head back at the Forgehound. " + q("I’m borrowing him again, Steele. Don’t argue.") + " Then she climbs past you, wings folded tight, and leaves a trail of sweet haze behind her.");
        return T;
    }
    function dfFeruzeBoth(t) {
        var T = [];
        T.push("Feruze has both of your pets at once, and from the look on her face, that was the plan all along. L.D.C. is flat on his back on a pile of moving blankets with his suit shoved down to his knees, and Feruze is straddling him, his big laquine horsecock buried in her pussy. Behind her, the Forgehound looms with his front legs braced on either side of her, his thick, ridged shaft buried in her ass. Feruze has her broad dark wings folded tight against her back to make room for him, and her claws are dug into the blankets on either side of L.D.C.’s head. Both collars glow a steady blue.");
        T.push("For a moment none of them move, and you can see Feruze adjusting to it, her jaw tight and her crest feathers puffed out all the way. Then she lets out a long breath through her teeth. " + q("Okay. Move,") + " she orders. Both of them do, at once, and her eyes roll back.");
        T.push("They find a rhythm between them, or rather Feruze finds one for them. L.D.C. thrusts up when the Forgehound pulls back, and the Forgehound drives in when L.D.C. pulls out, so she’s never empty for a second. Feruze rocks between them with her tail lashing. " + q("Good. Keep it like that. You, rabbit, faster,") + " she growls.");
        T.push(ambient("hold") + " Feruze’s venom hangs thick in the air, sweet and heavy, and both of your pets are breathing it in with every stroke. L.D.C.’s eyes have gone glassy, and even the Forgehound is panting.");
        T.push(watchLine(t) + " Feruze turns her head and fixes you with one orange eye. " + q("Steele. Stop staring and enjoy the show."));
        T.push("L.D.C. can’t help himself, and starts to babble. " + q("Oh, fuck, I can feel him through you, babe, this is so weird, this is amazing,") + " he gasps. Feruze reaches down and shoves three fingers in his mouth to shut him up, and he sucks on them gratefully. The Forgehound rumbles something that might be a laugh. He puts one big hand on the back of Feruze’s neck and pushes in deeper.");
        T.push("The pace gets rougher after that. The Forgehound drives into her harder, his armored hips thudding against her ass, and every thrust pushes her down onto L.D.C. until the laquine squeaks. Feruze takes all of it, moaning now, her wings trembling where they’re folded. Her thighs shake around L.D.C.’s waist. She’s close, and all three of them know it.");
        T.push("Feruze comes with a snarl that turns into a howl, her wings snapping halfway open before she remembers the Forgehound and pins them shut again. She clenches down on both of them at once, hard, and that’s all L.D.C. can take. He yelps and floods her pussy, hips jerking up off the blankets, his collar flaring bright. She rides him through it, still shaking.");
        T.push("The Forgehound is last. He holds her hips still with both of his huge hands, drives himself all the way in, and unloads with a roar that rattles the tools on their hooks. Feruze groans as he fills her ass, pulse after heavy pulse, until it overflows and runs down the backs of her thighs. She hangs there between them, pinned and stuffed and trembling. When he finally pulls out, she slumps forward onto L.D.C.’s chest.");
        T.push("For a while nobody moves. L.D.C. lies under her, grinning up at the ceiling, one hand idly stroking the feathers of her wing. Feruze lets him, which might be the strangest thing you’ve seen all day. The Forgehound goes back to his forge and starts banking the coals, as if nothing happened. " + q("Don’t tell anybody I let you pet me,") + " Feruze mutters into L.D.C.’s chest.");
        T.push("At last she peels herself off him and stands, wobbling a little, dripping from two holes and not the least bit embarrassed about it. She stretches, wings and all, and cracks her neck. On her way out, she stops beside you and gives you a long look. " + q("Your pets are good, Steele, both of them.") + " Then she heads for the ladder, leaving a trail of sweet haze and cum behind her.");
        return T;
    }

    // Walking in on them with the slyverens, Reaha or Vanika.
    var DF_BRACE = { room: "on either side of her", galley: "on the table", shower: "flat on the wet tiles" };
    var DF_WHERE = function (F) { return { room: "on " + F.bed, galley: "across the galley table", shower: "on the shower floor" }; };
    function dfOtherFind(t) {
        var T = [], F = t.F, D = t.key === "DANE", pl = t.place;
        T.push({
            room: F.roomFind,
            galley: "You’re on your way to the galley for a snack when you hear the table creaking, steady and insistent, and a voice you know.",
            shower: "Steam rolls out to meet you when you open the door to the shower, along with wet, eager noises and a voice you know."
        }[pl]);
        var what;
        if (D && t.role === "top") what = "Dane has " + F.n + " " + F.pos[pl] + ", and he’s buried in her " + t.hole + " with his huge horse cock, two of his four hands on her hips.";
        else if (D) what = "Dane is " + { room: "sitting on the edge of " + F.bed, galley: "sitting on the galley table", shower: "sitting on the shower bench" }[pl] + " with his cargo pants around his knees, and " + F.n + " is " + (F.naga ? "coiled up" : "kneeling") + " between his knees with her lips stretched around his huge horse cock.";
        else if (t.role === "oral") what = "Feruze is sitting on " + F.n + "’s face " + DF_WHERE(F)[pl] + ", her thick golden thighs clamped around her head and her wings half spread.";
        else what = "Feruze has " + F.n + " on her back " + DF_WHERE(F)[pl] + " and is riding her " + t.tcock + ", wings half spread for balance.";
        T.push(what + " " + (F.mark || (F.naga ? "The collar at her throat glows a soft, steady blue." : "Her cowbell clanks in time.")));
        T.push(D
            ? "Dane glances at you and doesn’t stop. " + q(t.again ? "Boss. Back again? Pull up a crate." : "Boss. You said the crew could use her. I’m crew.")
            : "Feruze spots you and doesn’t slow down one bit. " + q(t.again ? "Steele. Again? Get your own." : "Steele. Don’t look at me like that, you said the crew could borrow her."));
        return T;
    }
    function dfOtherWatch(t) {
        if (t.key === "DANE") return t.role === "top" ? dfDaneTop(t) : dfDaneOral(t);
        return t.role === "ride" ? dfFeruzeRide(t) : dfFeruzeOral(t);
    }
    // Per toy lines for Dane on top: react, tease, see, came, after (each a set number of sentences).
    var DK_TOP = {
        BV: {
            react: function () { return "The Blue Viper is taking every inch of him, purring like she was made for it."; },
            tease: function () { return q("Oh, you’re a big one, darling. Do try not to break me."); },
            see: function () { return "The Blue Viper spots you over Dane’s shoulder, and her hood flares in delight. " + q("Master, your hound is ever so strong!"); },
            came: function () { return "The tip of her tail lashes once across the deck and then curls tight around his ankle."; },
            after: function () { return "The Blue Viper curls her tail around his leg and hums, pleased. " + q("Such a good dog,") + " she croons, and Dane only snorts."; }
        },
        SLYV: {
            react: function (t) { return "Your slavebreaker is taking every inch of him, her claws dug into " + { room: "the bunk", galley: "the table", shower: "the tiles" }[t.place] + "."; },
            tease: function () { return "Your slavebreaker hisses back at him, half outrage and half delight. " + q("Yes, yes, fine, just move."); },
            see: function () { return "Your slavebreaker’s eyes find you in the doorway. " + q("I’m taking all of it, [slyv.pcTitle]."); },
            came: function () { return "Her claws leave long white scratches where she’s holding on."; },
            after: function () { return "Your slavebreaker twists to look past him to you. " + q("Was I good, [slyv.pcTitle]?"); }
        },
        REAHA: {
            react: function () { return "Reaha is taking every inch of him and mooing happily about it, her eyes wide."; },
            tease: function () { return q("Oh my gosh, you’re so big! Is it all going in?"); },
            see: function () { return "Reaha spots you and waves, beaming, her whole body still rocking. " + q("Hi, he’s so strong!"); },
            came: function (t) { return "Milk splashes across " + { room: "the sheets", galley: "the table", shower: "the tiles" }[t.place] + " in thick white streams."; },
            after: function () { return "Reaha giggles up at him, dazed and dripping milk. " + q("You’re like a big, fluffy bull,") + " she tells him, and Dane looks mildly offended."; }
        },
        VANIKA: {
            react: function () { return "Vanika is taking every inch of him, and cursing him out the whole time."; },
            tease: function () { return q("Fuck, you’re huge, you fucking giant,") + " she snarls, and then moans right after it and ruins the effect. Her ears go red."; },
            see: function () { return "Vanika glares at you over her shoulder, red to the tips of her ears. " + q("Happy now, boss?"); },
            came: function () { return "Her long ears stand straight up and then flop, and her collar flares bright blue."; },
            after: function () { return "Vanika glares back at him over her shoulder, flushed and panting. " + q("You’re a dick,") + " she tells him, and then pushes back against his knot anyway."; }
        }
    };
    function dfDaneTop(t) {
        var T = [], F = t.F, K = DK_TOP[t.toy], pl = t.place;
        T.push("Dane has " + F.n + " " + F.pos[pl] + ", and he’s right up against her with his huge horse cock buried in her " + t.hole + ", right down to the swell of his knot. Two of his four white-furred hands are braced " + DF_BRACE[pl] + ", and the lower pair have her hips. " + F.hold(t) + " " + K.react(t) + " Dane hasn’t taken off anything but his cargo pants, and he doesn’t look like he plans to.");
        T.push("Dane draws back slow, until only the fat, flared head of him is still inside her, and you can see just how much of that pale shaft she’s been holding. Then he pushes back in with one long, steady, unstoppable stroke, and doesn’t stop until his knot is pressed against her. " + K.tease(t) + " Dane doesn’t answer, beyond a low rumble in his chest.");
        T.push(q("Hold still,") + " Dane tells her, and it isn’t a request. He sets a rhythm after that, deep and heavy and completely even, the way he hits a heavy bag. " + F.N + " tries to move with him and gets nowhere, because those big white hands on her hips don’t let her go anywhere Dane doesn’t want her. " + F.ripple + " The wet slap of it fills the room.");
        T.push(otherAmbient(t) + " Dane’s ivory ponytail swings with every stroke, and the white fur along his shoulders has gone dark and spiky with sweat. His crimson eyes never leave her, narrowed and watchful, reading every twitch and shiver like a fighter reading an opponent. He doesn’t even seem to be breathing hard yet.");
        T.push(otherWatchLine(t) + " Dane glances over at you and nods once, without breaking stroke. " + q("Boss."));
        T.push(K.see(t) + " Dane just reaches up with one of his upper hands, wraps it around her collar and pulls, just enough to arch her back. That shuts her up nicely. Her breath goes short and sharp after that, and her hands scrabble for something to hold on to.");
        T.push("Dane finally lets himself go. His hips start to slam forward in short, brutal strokes, and every one drives that fat knot harder against her. " + F.N + " realizes what’s coming a second before it happens, and her eyes go wide. " + q("Breathe out,") + " Dane growls, and pushes, and the knot pops inside her with a wet, obscene sound.");
        T.push(F.N + " comes the moment it’s in. " + F.climax + ", clenching down so hard around him that Dane has to stop and hold on. " + K.came(t) + " Dane holds her there through all of it, four hands keeping her still.");
        T.push("Dane isn’t far behind her. He lowers his head, plants his hands and growls, long and low, and you watch his heavy balls draw up tight as he empties himself into her. It goes on for a long time, pulse after pulse, and with the knot holding it in, there’s nowhere for any of it to go. Her belly swells a little under him, round and taut. Dane lets out a long breath through his teeth.");
        T.push("Tied together, neither of them is going anywhere for a while, and Dane doesn’t seem to mind. He leans his weight on his upper arms and lets his breathing settle, and after a moment he " + F.pet + ". " + K.after(t) + " " + q("Good,") + " Dane says, which seems to be the highest praise he has.");
        T.push("When the knot finally goes down, Dane pulls out in one long slide, and a thick flood of cum follows him. He tucks himself back into his cargo pants, still half hard, and gives her hip a pat on his way past. Then he stops beside you in the doorway, rolling his shoulders like he’s just come off a good workout. " + q("Thanks for the loaner, boss. Same time tomorrow.") + " Behind him, " + F.n + " doesn’t even try to get up.");
        return T;
    }
    var DK_ORAL = {
        BV: {
            react: function () { return "The Blue Viper’s eyes are half closed, and she’s humming around the head of him, pleased as anything."; },
            tongue: function () { return "Her long, forked tongue is wrapped around his shaft, coiling and squeezing along it while her lips work the flared head."; },
            see: function () { return "The Blue Viper rolls her eyes toward you without stopping, and her hood fans out in greeting. Somehow she manages to look smug with her mouth full."; },
            after: function () { return "The Blue Viper licks her lips and purrs up at him. " + q("What a lovely big dog you are,") + " she tells him, and Dane snorts."; }
        },
        SLYV: {
            react: function () { return "Your slavebreaker’s eyes are fixed on his, wide and intent, and her tail is lashing slowly behind her."; },
            tongue: function () { return "Her long, forked tongue is wrapped around his shaft like one of her own coils, squeezing and stroking while she works the flared head with her lips."; },
            see: function () { return "Your slavebreaker’s eyes slide toward you and then back to Dane, and her tail tip flicks. She doesn’t stop for a second."; },
            after: function () { return "Your slavebreaker looks past him to you. " + q("Was that good, [slyv.pcTitle]?"); }
        },
        REAHA: {
            react: function () { return "Reaha’s eyes are wide and delighted, and her heavy breasts are resting on his thighs, leaking milk into his fur."; },
            tongue: function () { return "She’s licking him in long, slow, broad strokes, humming happily around the flared head, like she has all the time in the world."; },
            see: function () { return "Reaha spots you and waves with her free hand, beaming around a mouthful of horse cock. Her cowbell clanks cheerfully."; },
            after: function () { return "Reaha licks her lips and beams up at him. " + q("You taste like a protein shake,") + " she tells him, and Dane looks like he doesn’t know what to do with that."; }
        },
        VANIKA: {
            react: function () { return "Vanika’s ears are pinned flat with embarrassment, but her eyes are fixed on that cock like she’s starving."; },
            tongue: function () { return "Her long, soft laquine tongue is wrapped around his shaft, and she’s bobbing on the flared head without a hint of a gag."; },
            see: function () { return "Vanika spots you and goes red to the tips of her ears. She flips you off with her free hand without taking her mouth off him."; },
            after: function () { return "Vanika wipes her mouth on her wrist and glares up at him. " + q("That was too much, you asshole,") + " she says, and then licks a drop off her knuckle."; }
        }
    };
    function dfDaneOral(t) {
        var T = [], F = t.F, K = DK_ORAL[t.toy], pl = t.place;
        T.push("Dane is " + { room: "sitting on the edge of " + F.bed, galley: "sitting on the galley table with his legs spread", shower: "sitting on the shower bench with his back against the tiles" }[pl] + ", his cargo pants shoved down around his knees, and " + F.n + " is " + (F.naga ? "coiled up between his knees" : "kneeling between his knees") + ". His huge horse cock stands up out of his white fur like a fencepost, and she has both hands wrapped around it and her lips stretched around the flared head. Dane has his upper arms folded behind his head, easy as you please. His lower hands are resting on his thighs, and one of them keeps drifting over to the back of her head. " + K.react(t));
        T.push(K.tongue(t) + " She works her way lower an inch at a time, but there’s a lot of him, and she can only get so far. Every time she pulls back up, her lips drag over the ridge of that flared head, and Dane’s breath catches. " + q("Slower,") + " he tells her, and she slows down.");
        T.push("She wraps her hand around the thick swell of his knot and squeezes, and Dane’s hips twitch up off his seat. " + q("Good,") + " he growls. " + q("Keep doing that.") + " She keeps doing that, and his huge balls draw up a little. The fur along his belly bristles.");
        T.push(otherAmbient(t) + " Dane doesn’t seem to notice any of it. His crimson eyes are half lidded and fixed on her, watching her work like he’s grading it. Now and then his ivory ponytail slips forward over his shoulder, and he shrugs it back without looking. He looks completely at ease.");
        T.push(otherWatchLine(t) + " Dane notices you and lifts his chin in a lazy greeting. " + q("Boss. Come to check on the help?"));
        T.push(K.see(t) + " Dane’s hand settles on the back of her head, not pushing yet, just letting her know it’s there. " + q("Eyes on me,") + " he tells her, and she looks up at him.");
        T.push("Then the hand does push, slow and steady, and she takes him deeper. You watch her throat bulge around the head of him as Dane works her down onto his cock, an inch, then another. He holds her there for a long second, then lets her up, and she comes off him gasping with a string of spit still joining them. Dane gives her a moment to breathe. Then he does it again.");
        T.push("Dane’s breathing gets rough. His lower hands grip his knees, and his hips start to rock up into her mouth in short, heavy thrusts. His knot swells in her fist, fat and red and twitching. " + q("Here it comes,") + " he warns her, gruff and low, which is more courtesy than most people would get from him.");
        T.push("Dane comes with a long, rumbling growl, his head tipped back and all four hands clenched. He pulls her off just far enough to get the head of it on her tongue, and fills her mouth with thick, heavy pulses, more than she can swallow. It spills from the corners of her lips and runs down her chin and over her knuckles. " + F.N + " swallows as fast as she can and doesn’t stop until he does.");
        T.push(sub(F.clean, t) + " Dane lets her, one hand resting on her head, his breathing slowly settling. " + K.after(t));
        T.push("Finally he tucks himself back into his cargo pants and stands, all eight feet of him, and stretches until his joints crack. He gives " + F.n + " a pat on the head on his way past. At the door he stops beside you and jerks a thumb back at her. " + q("Good mouth. Same time tomorrow, boss.") + " Then he’s gone down the corridor, rolling his shoulders.");
        return T;
    }
    var FK_ORAL = {
        BV: {
            react: function () { return "The Blue Viper’s long sapphire coils are curling and uncurling across the deck, twitching with every roll of Feruze’s hips."; },
            tongue: function () { return "Her long, forked tongue is buried deep in Feruze’s pussy, and whatever its two tips are doing in there makes Feruze’s wings twitch every few seconds."; },
            see: function () { return "The Blue Viper tries to say something, muffled and musical, and Feruze feels the hum of it right through her pussy. Her wings shiver."; },
            came: function () { return "The Blue Viper’s coils thrash and then go still."; },
            after: function () { return q("Good tongue, snake,") + " she tells her. " + q("Thank you, darling,") + " the Blue Viper manages, dreamy and breathless."; }
        },
        SLYV: {
            react: function () { return "Your slavebreaker’s black coils are curling and lashing across the deck, and her claws are dug into Feruze’s golden thighs."; },
            tongue: function () { return "Her long, forked tongue is buried in Feruze’s pussy, working in and out with the kind of patience that only comes from practice."; },
            see: function () { return "Your slavebreaker makes a muffled hissing sound underneath her, and her tail lashes against the deck. It might be a protest, or it might be a compliment."; },
            came: function () { return "Your slavebreaker’s claws leave long white scratches down Feruze’s thighs."; },
            after: function () { return q("Good tongue,") + " she tells her. " + q("Thank you,") + " your slavebreaker rasps, and licks her lips."; }
        },
        REAHA: {
            react: function () { return "Reaha’s heavy breasts are heaving under Feruze’s weight, leaking milk in thin white streams down her sides."; },
            tongue: function () { return "She’s licking Feruze in long, slow, broad strokes, humming happily, like she has all the time in the world."; },
            see: function () { return "Reaha tries to say something cheerful, and it comes out as a muffled, happy moo right into Feruze’s pussy. Feruze shudders at the vibration."; },
            came: function (t) { return "Reaha moos happily underneath her, and her breasts squirt milk across " + DF_SURF[t.place] + "."; },
            after: function () { return q("Good cow,") + " she tells her, and Reaha beams up at her. Milk is still running down her sides."; }
        },
        VANIKA: {
            react: function () { return "Vanika’s ears are flopped out on either side of her head, and " + vc("her big pink horsecock is standing straight up and twitching", "her thighs are pressed together and squirming") + "."; },
            tongue: function () { return "Her long, flat laquine tongue is buried deep in Feruze’s pussy, curling and pressing in places that make Feruze’s wings twitch."; },
            see: function () { return "Vanika says something muffled and furious underneath her that’s probably a curse. Feruze just grinds down harder, and the curse turns into a moan."; },
            came: function () { return vc("Vanika’s horsecock jerks untouched and splashes cum across her own stomach.", "Vanika squirms and squeals under her, thighs clamped tight."); },
            after: function () { return q("Good rabbit,") + " she tells her. " + q("Fuck you,") + " Vanika wheezes, and licks her lips anyway."; }
        }
    };
    function dfFeruzeOral(t) {
        var T = [], F = t.F, K = FK_ORAL[t.toy], pl = t.place;
        T.push("Feruze has " + F.n + " on her back " + DF_WHERE(F)[pl] + ", and she’s sitting on her face. Her thick golden thighs are clamped on either side of her head, her broad dark wings are half spread for balance, and her tail is curled lazily around her own ankle. " + K.react(t) + " Feruze has one clawed hand braced on " + DF_SURF[pl] + " and the other resting on " + F.head + ". She looks extremely comfortable.");
        T.push(K.tongue(t) + " Feruze rolls her hips slowly against it, grinding down, and lets out a long, contented breath through her teeth. " + q("Lie still. There. Good,") + " she tells her, and settles her weight down a little more.");
        T.push("After that she rides her face properly, rocking forward and back in slow, heavy rolls, taking exactly what she wants. Every so often she lifts up just enough to let " + F.n + " breathe, and then sits right back down. " + q("Deeper. Yeah, right there, don’t you dare stop,") + " she growls, baring a mouthful of sharp teeth. " + F.N + " doesn’t stop.");
        T.push(otherAmbient(t) + " Feruze’s crest feathers have puffed up all the way, and a faint sweet haze drifts off them with every toss of her head. " + F.N + " has been breathing it in the whole time, and it shows in how eagerly she’s working. Feruze’s tail thumps against the deck in slow, pleased beats.");
        T.push(otherWatchLine(t) + " Feruze notices you and doesn’t stop grinding for a second. " + q("Steele. Don’t just stand there looking at me like that."));
        T.push(K.see(t) + " Feruze just tightens her thighs around her head until she goes quiet. " + q("Less talking, more licking,") + " she says.");
        T.push("Feruze’s breathing goes ragged. Her hips start to move faster and less evenly, grinding down hard, chasing that tongue, and her wings tremble and flare wider. Her tail lashes against " + DF_SURF[pl] + ". She throws her head back, crest flared, and a low growl builds in her chest.");
        T.push("Feruze comes with a snarling moan, thighs locking tight around " + F.n + "’s head, her wings snapping out to their full span and knocking something off " + DF_SHELF[pl] + ". She grinds down through every shudder, riding it out on that tongue until she’s gasping. " + K.came(t) + " Feruze doesn’t let her up until she’s completely done.");
        T.push("Then, because she’s Feruze, she doesn’t climb off. She shifts her weight, settles back down and starts to grind again, slower this time. " + q("Again,") + " she orders. " + F.N + " makes a muffled sound underneath her and gets back to work. The second one comes faster, and Feruze shudders through it with a long, satisfied groan.");
        T.push("When she finally lifts herself off, " + F.n + "’s face is soaked, and she’s gasping for air with a dazed, glassy look. Feruze looks down at her, breathing hard, and pats her cheek. " + K.after(t) + " Feruze snorts.");
        T.push("She stands and stretches, wings and all, enough to brush both walls, and then steps over " + F.n + " and heads for the door. On her way past you she stops and gives you a long look from those orange eyes. " + q("Best seat on the ship after yours, Steele. Reserving it.") + " Then she’s gone, tail swaying, leaving a trail of sweet haze behind her.");
        return T;
    }
    var FK_RIDE = {
        SLYV: {
            react: function (t) { return "Your slavebreaker’s black coils are lashing across the deck, and her claws are dug into " + DF_SURF[t.place] + "."; },
            tease: function () { return "Your slavebreaker hisses up at her, half outrage and half delight. " + q("Yes, fine, just move."); },
            see: function () { return "Your slavebreaker’s eyes slide toward you, wide and dazed. She looks like she wants to say something to you, and can’t remember what."; },
            came: function () { return "Your slavebreaker hisses out something that might have been your title and comes hard, her hips jerking up, pumping load after load deep inside her."; },
            after: function () { return "Your slavebreaker lies under her in a dazed heap, coils twitching. " + q("Was I good?"); }
        },
        REAHA: {
            react: function () { return "Reaha is mooing softly under her, eyes wide, her heavy breasts leaking milk down her sides."; },
            tease: function () { return "Reaha moos, long and helpless. " + q("Oh, you’re so strong, is this okay?"); },
            see: function () { return "Reaha spots you and waves, beaming, her whole body rocking with Feruze’s. Her cowbell clanks cheerfully."; },
            came: function () { return "Reaha moos, loud and long and completely unembarrassed, and floods Feruze with cum so thick it spills back out around her shaft."; },
            after: function () { return "Reaha lies under her, glowing and dripping milk. " + q("That was the best,") + " she sighs happily."; }
        },
        VANIKA: {
            react: function () { return "Vanika’s ears are pinned flat with embarrassment, and she’s glaring up at Feruze like she’d bite her if she dared."; },
            tease: function () { return "Vanika bites down on a moan and loses. " + q("Fuck, you’re heavy, you giant bird,") + " she snarls."; },
            see: function () { return "Vanika spots you in the doorway and goes red to the tips of her ears. She covers her face with both hands."; },
            came: function () { return "Vanika howls, loud enough to carry halfway down the ship, and her huge horsecock pumps load after load deep inside Feruze."; },
            after: function () { return "Vanika lies there glaring up at her, chest heaving, collar glowing. " + q("I hate you,") + " she wheezes, and her tail is wagging."; }
        }
    };
    FK_RIDE.BV = FK_RIDE.SLYV;
    function dfFeruzeRide(t) {
        var T = [], F = t.F, K = FK_RIDE[t.toy], pl = t.place;
        T.push(F.N + " is on her back " + DF_WHERE(F)[pl] + ", and Feruze is straddling her hips, all eight feet of her, with that " + t.tcock + " buried deep in her pussy. Feruze’s broad dark wings are half spread for balance, and her thick golden thighs are clamped tight around " + F.n + "’s waist. Her tail curls lazily around " + (F.naga ? "a loop of coils" : "one of " + F.n + "’s ankles") + ". " + K.react(t) + " Feruze is sitting on that cock like she owns it.");
        T.push("Feruze rises up slow, until just the head of it is still inside her, and holds there while " + F.n + " whines. Then she sinks all the way back down, taking every inch, and lets out a long breath through her teeth. " + K.tease(t) + " Feruze only smirks.");
        T.push("After that she rides her properly, hard and fast, her wings flaring wider with every drop of her hips. The slap of her thighs is loud enough to hear from the corridor. " + F.N + " grabs at her hips with both hands, and Feruze knocks them away and pins them down. " + q("My pace,") + " she growls, baring a mouthful of sharp teeth. Nobody argues with her.");
        T.push(otherAmbient(t) + " Feruze’s crest feathers have puffed up all the way, and a faint sweet haze drifts off them with every toss of her head. " + F.N + " is breathing it in, and her cock is throbbing inside Feruze because of it. Feruze’s tail thumps against the deck in slow, pleased beats.");
        T.push(otherWatchLine(t) + " Feruze notices you and doesn’t slow down one bit. " + q("Steele. Your toy’s got a nice dick, so don’t make it weird."));
        T.push(K.see(t) + " Feruze leans down over her, wings spreading to cover them both, and bites her, not hard, at the join of her neck and shoulder. " + F.N + " melts under her.");
        T.push("Feruze picks up the pace, grinding down in hard, rolling circles, taking every inch and working it in a way that makes " + F.n + "’s eyes roll back. Her own breathing has gone rough. " + q("Good. Deeper. Don’t you dare come before I do,") + " she warns.");
        T.push("Feruze comes first, because she wasn’t going to allow it any other way. She slams down one last time and locks her thighs, and a long, snarling moan tears out of her as she clenches around that cock. Her wings snap out to their full span and knock something off " + DF_SHELF[pl] + ". Her claws dig into " + F.n + "’s shoulders just hard enough to leave marks.");
        T.push("That’s more than " + F.n + " can take. " + K.came(t) + " Feruze rides her right through it, slow and grinding, milking her dry with little rolls of her hips. By the time she’s done, cum is leaking out around the shaft and dripping onto " + DF_SURF[pl] + ".");
        T.push("Feruze stays where she is for a while, sitting on her, catching her breath and looking very pleased with herself. " + K.after(t) + " Feruze snorts and pats her cheek.");
        T.push("When she finally climbs off, a thick rope of cum follows her and splatters across " + F.n + "’s belly. She stretches, wings and all, and then steps over her and heads for the door. On her way past you she pauses and gives you a long look from those orange eyes. " + q("I’m borrowing her again, Steele. Don’t argue.") + " Then she’s gone, tail swaying.");
        return T;
    }

    /* Steele, while Steele is the game's Crew Toy. */
    function dfBust(k) {
        P(function () {
            var c = window.chars[k];
            showBust(P(function () { return c.bustDisplay; }, k));
            showName(k === "DANE" ? "\nDANE" : "\nFERUZE");
            author("Claude for Neston");
        });
    }
    function pcIs(fn) { return P(function () { return pc[fn](); }, false) === true; }
    function dfDaneSteele() {
        var T = [], taur = pcIs("isTaur"), naga = pcIs("isNaga"), pussy = hasVag();
        var H = pussy ? "[pc.vagina 0]" : "[pc.asshole]";
        clearOutput(); dfBust("DANE");
        T.push("You’re stretched out on your bunk, halfway through " + pick(["a supply report", "your messages", "absolutely nothing"]) + ", when the door to your quarters slides open without a knock. Dane has to duck under the frame to get in, and he doesn’t bother saying hello. He just stands there for a second, all eight feet of him, white fur and cargo pants and four arms, looking down at you with those crimson eyes. Then he reaches back and thumbs the door shut. " + q("Heard you’re the crew toy now, boss."));
        T.push(q("That’s right,") + " you tell him, and he nods once, like you’ve confirmed a shipping order. " + q("Good. Strip.") + " He doesn’t wait to see whether you will. His lower hands are already working his belt open while his upper hands reach for whatever you’re wearing, and between the four of them, you’re naked before you’ve finished deciding whether to help. His cargo pants hit the floor a moment later, and his horse cock swings free, thick and pale and already half hard.");
        T.push(taur
            ? "Dane looks at your tauric body, looks at the bunk, and grunts, and then he simply turns you around so your hindquarters face him. He climbs up onto the foot of the bunk behind you, which brings his hips to just the right height. Two of his hands grab your flanks, and the other two haul your tail out of the way. You feel the heat of him against your " + H + " before you feel anything else, the fat, flared head of him nudging against you. " + q("Breathe out,") + " he tells you."
            : naga
            ? "Dane looks over your long coils, grunts, and simply takes hold of them, two hands looping a length of you over his shoulder while the other two hold your hips right where he wants them. He pins you against the bunk with his weight. One of his hands finds your " + H + " and spreads you open. You feel the heat of him against you before you feel anything else, the fat, flared head of him nudging in. " + q("Breathe out,") + " he tells you."
            : "Dane takes hold of you with all four hands and flips you onto your front like you weigh nothing, then hauls your hips up until you’re on your knees with your face in the pillow. One big hand settles between your shoulder blades and pushes you down. Another grabs your [pc.ass] and spreads you open. You feel the heat of him against your " + H + " before you feel anything else, the fat, flared head of him nudging against you. " + q("Breathe out,") + " he tells you.");
        T.push("You do, and he pushes, and the flared head of his horse cock forces its way into your " + H + " with a stretch that steals what’s left of your breath. He doesn’t stop. He feeds you inch after inch in one long, slow, unstoppable push, until you’re sure there can’t be any more, and then there’s more. Your " + H + " clenches helplessly around him, stretched wide around his girth. When he finally bottoms out, his knot is pressed right against you, and he holds himself there while you shake.");
        T.push(q("Good,") + " Dane rumbles behind you. " + q("Crew toy. Fits.") + " Then he starts to move, and there’s no more talking for a while. He fucks you the same way he does everything, steady and heavy and with no wasted motion, every stroke dragging that flared head out to your entrance and driving it back in to the knot. Two of his hands hold you " + (naga ? "in place" : "by the hips") + ", and the other two keep you pinned, one on your back and one on the back of your neck.");
        T.push("Underneath you, " + byGen("your [pc.cocks] bob and drip with every thrust, aching and untouched", "your [pc.clits] throb with every thrust, and you can feel yourself dripping", "your [pc.cocks] bob and drip with every thrust, and your [pc.vaginas] drip down your thighs", "your whole body throbs with every thrust") + ". Dane notices, of course. " + (hasCock()
            ? "One of his lower hands lets go of you and wraps around your [pc.cock], and he strokes you in time with his hips, rough and firm."
            : "One of his lower hands lets go of you and slips around in front, rough fingertips finding your most sensitive spot and rubbing in time with his hips.") + " " + q("Don’t you come yet,") + " he warns, and somehow you hold on.");
        T.push("He picks up the pace. His hips start to slam into you in short, brutal strokes that rock the whole bunk, and every one grinds that fat knot a little harder against your stretched " + H + ". You know exactly what’s coming. You couldn’t stop it if you wanted to, and you’re not sure you want to. Dane leans over you until his breath is hot against your ear. " + q("Breathe out, cumdump."));
        T.push("You do, and he shoves, and the knot pops into you with a stretch that whites out your vision. You come on the spot, " + byGen("your [pc.cocks] spurting [pc.cum] across the sheets", "your [pc.vaginas] clenching and squirting around him", "your [pc.cocks] spurting across the sheets while your [pc.vaginas] clench around him", "your whole body clenching around him") + ", your cry muffled in " + (taur ? "the mattress" : "the pillow") + ". Dane holds you through it with all four hands. He doesn’t stop moving, either, just grinds that knot deeper in short, heavy jerks. It’s far too much, and it’s perfect.");
        T.push("Then he growls, low and long, right against the back of your neck, and you feel him start to pump his load into you. It’s hot and thick and there’s so much of it, pulse after pulse, and with his knot sealing you up, there’s nowhere for any of it to go. Your belly swells a little with it. He keeps going long after you think he must be done. When he finally stops, he stays right where he is, buried to the knot, breathing hard.");
        T.push("Tied together, there’s nothing to do but lie there and wait. Dane settles his weight over you, warm and heavy, his white fur damp against your [pc.skinFurScales], and his upper arms fold around you like a cage. It’s not quite a cuddle. It’s also not quite not one. You can feel his heart thudding against your back, slowing, bit by bit.");
        T.push("When his knot finally goes down, he pulls out in one long slide, and a thick flood of cum follows him down your thighs. He stands, pulls his cargo pants back up and cinches his belt. Then he looks down at you, a dripping mess on your own bunk, and nods once, satisfied. " + q("Same time tomorrow, boss.") + " The door slides shut behind him before you’ve managed to sit up.");
        out(paras(T));
        var dane = P(function () { return window.chars.DANE; }, null);
        if (pussy) {
            P(function () { pc.cuntChange(0, 250); });
            P(function () { pc.loadInCunt(dane, 0); });
            P(function () { IncrementFlag("DANE_VAGFUCKS"); });
        } else {
            P(function () { pc.buttChange(250); });
            P(function () { pc.loadInAss(dane); });
            setF("DANE_BUTTFUCKED_U", 1);
        }
        P(function () { IncrementFlag("DANE_SEXED"); });
        bump("TN_CT_STEELE_DANE");
        P(function () { processTime(30 + R(15)); });
        P(function () { pc.orgasm(); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
        return true;
    }
    function dfFeruzeSteele() {
        var T = [], taur = pcIs("isTaur"), naga = pcIs("isNaga"), ck = hasCock();
        clearOutput(); dfBust("FERUZE");
        T.push("The shower is exactly as hot as you like it, and you’ve just closed your eyes under the spray when the door slides open behind you. You turn around to find Feruze ducking in, all eight feet of her, broad dark wings folded tight against her back so they’ll fit. She’s already naked. Her orange eyes travel over you, slow and appraising, like she’s picking something off a menu. " + q("Steele. Heard you’re the crew toy now."));
        T.push("You start to answer, and she puts one clawed hand flat on your chest and pushes. " + (naga ? "Your coils slide out from under you on the wet tiles" : taur ? "Your legs fold under you on the wet tiles" : "Your feet go out from under you on the wet tiles") + ", and then you’re down on the shower floor with the spray drumming on you and eight feet of suula standing over you. " + q("Good. Lie down. There. Flat,") + " she says, and gives you another push until you do.");
        if (ck) {
            T.push("Feruze steps over your hips and looks down at your [pc.cock] with the air of someone inspecting a rental. Apparently it passes. She sinks down onto it in one long, slow slide, her thick golden thighs spreading wide around you, until she’s sitting right on your hips with every inch of you buried inside her. She’s hot and tight and slick, and she squeezes you on purpose, just to watch your face. Her wings shake off the water and half spread for balance.");
            T.push("Then she rides you. It’s hard and fast and entirely for her, her hips slamming down onto yours with a wet slap that echoes off the tiles, and all you can do is lie there and take it. Her crest feathers puff up in the steam, and a faint sweet haze drifts off them. You breathe it in without meaning to, and heat floods through you until your [pc.cock] is throbbing inside her. " + q("Deeper, yeah, right there,") + " she growls.");
            T.push("You reach up to grab her hips, and she catches both your wrists in one big hand and pins them to the tiles above your head. " + q("My pace,") + " she tells you, leaning down until her sharp teeth are an inch from your nose. " + q("You’re the toy, remember?") + " She grinds down on you in a slow, deep roll that makes you arch, and smirks when you moan.");
            T.push("The water keeps drumming down on both of you, running in rivers over her golden skin and dripping from the tips of her feathers onto your chest. Feruze’s tail curls around " + (naga ? "your coils" : taur ? "one of your legs" : "your ankle") + " and squeezes in time with her hips. " + (hasVag() ? "Every roll of her hips grinds against your [pc.vaginas] too, until you’re dripping for her as much as from the water." : "Every roll of her hips squeezes you a little tighter, until you can barely think.") + " Her breath is coming rough and quick now. She’s close, and she isn’t bothering to hide it.");
            T.push(q("Don’t you dare come before I do,") + " she warns you, and you try, you really do. She makes it very hard. Her pace turns ragged and desperate, her wings flaring and snapping in, her claws tightening on your wrists. Then she slams down one last time and locks her thighs around you.");
            T.push("Feruze comes with a snarling moan that echoes off every tile, her whole body going rigid and her wings snapping out so far they smack both walls. She clenches around your [pc.cock] so hard it almost hurts. That’s it for you. You come with a cry, hips jerking up into her, and pump your [pc.cum] deep inside her while she grinds down and milks you through every pulse. She doesn’t let you go until you’re completely spent.");
            T.push("For a while she just sits there on you, breathing hard, the water running over both of you. Then she leans down and licks a stripe up your neck, slow and warm, and bites down on your shoulder hard enough to leave a mark. " + q("Mine,") + " she says against your skin. " + q("The crew’s, but mine first.") + " She doesn’t sound like she’s joking.");
            T.push("She climbs off you at last, and a thick rope of your cum follows her and gets washed away by the spray. She stands under the water and rinses off, taking her time, stretching her wings as far as the shower will let her. You stay where you are on the floor, because your body has other ideas about getting up. She watches you try, and smirks.");
        } else {
            T.push("Feruze steps over you, one golden foot on either side of your head, and looks down at you between her thick thighs with a wicked little smile. Then she lowers herself, slowly, until her pussy is hovering an inch above your mouth. She’s already wet, and it isn’t the shower. " + q("Tongue out, Steele,") + " she orders, and then she sits down on your face. You don’t get a say.");
            T.push("You get to work, because there’s nothing else to do. She tastes hot and sweet and sharp, and she grinds down against your tongue in slow, heavy rolls, taking exactly what she wants. Her thighs clamp on either side of your head, muffling the drum of the water. Above you, her crest feathers puff up in the steam, and a faint sweet haze drifts down over you. You breathe it in without meaning to, and heat floods through your whole body.");
            T.push(q("Good. Deeper. Yeah, right there, don’t you dare stop,") + " she growls down at you. You don’t dare stop. You push your tongue into her as deep as it will go, and she rewards you with a low, rough groan and a harder grind. One of her clawed hands comes down and takes hold of your head, holding you right where she wants you.");
            T.push("Her venom is working on you now, and you can feel it everywhere. " + (hasVag() ? "Your [pc.vaginas] ache and drip onto the tiles." : "Your whole body aches and tingles.") + " Feruze glances back over her shoulder and laughs at you. " + q("Look at you. Gonna come just from eating me out?") + " It’s starting to look like you might.");
            T.push("Her hips start to move faster and less evenly, chasing your tongue, and her wings tremble and flare against the shower walls. Her tail lashes at the water. You can hear her breathing go ragged above you. Then she grinds down hard and holds herself there.");
            T.push("Feruze comes with a snarling moan that echoes off every tile, thighs locking tight around your head, her whole body shuddering on top of you. She grinds down through every wave of it, riding your face until you’re gasping for air underneath her. The venom and the taste of her do the rest, and you come with her, " + (hasVag() ? "your [pc.vaginas] clenching around nothing" : "your whole body shaking") + ", your cry muffled against her. She doesn’t let you up until she’s done.");
            T.push("Then, because she’s Feruze, she doesn’t climb off. She shifts her weight, settles back down and starts to grind again, slower this time. " + q("Again,") + " she orders. You make a muffled sound underneath her and get back to work. The second one comes faster, and she shudders through it with a long, satisfied groan.");
            T.push("When she finally lifts herself off you, your face is soaked, and not from the shower. Feruze looks down at you, breathing hard, and pats your cheek with one clawed hand. " + q("Good tongue,") + " she says, which from her is practically a love letter. She stands under the water and rinses off, taking her time.");
        }
        T.push("When she’s done, she steps out and grabs your towel off the rack, because of course she does. She dries her feathers with it, drops it on the floor next to you, and heads for the door. On her way out she looks back over her shoulder. " + q("Best seat on the ship, Steele. Same time tomorrow.") + " The door slides shut, and you’re left on the shower floor with the water still running and a sweet haze still hanging in the steam.");
        out(paras(T));
        P(function () { IncrementFlag("FERUZE_SEXED"); });
        bump("TN_CT_STEELE_FERUZE");
        if (ck) {
            setF("TN_FERUZE_CREAMPIES", num("TN_FERUZE_CREAMPIES") + 1);
            P(function () { if (window.tnFeruzeFamily && typeof window.tnFeruzeFamily.creampie === "function") window.tnFeruzeFamily.creampie("Crew Toy shower"); });
        }
        P(function () { processTime(25 + R(15)); });
        P(function () { pc.orgasm(); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
        return true;
    }
    // Their own Crew Toy button when the game lists nobody else (the game hides it then).
    function dfCrewToyScreen() {
        clearOutput();
        P(function () { showBust(""); author("Claude for Neston"); });
        var names = dfNames();
        if (!f("CREW_TOY")) {
            out(paras([
                "A thought has passed through your mind more than once while watching " + names + " go about their business around the ship. It <i>is</i> the captain’s duty to see to their crew’s needs. So why not do that in a more personal manner?",
                "You could hit the intercom and tell the crew you’re theirs to use, whenever they feel the urge, no questions asked. " + names + " would take you up on it, and neither of them is the type to ask nicely.",
                "<b>Warning: If you pick this option, crew members will take advantage of you around the ship, with no warning or way to back out. You can come back to this choice and toggle it on or off at any time.</b>",
                "<b>Eligible crew members: " + names + "</b>"
            ]));
            clearMenu();
            addButton(0, "Let’s Do It", function () {
                setF("CREW_TOY", 1);
                clearOutput(); P(function () { author("Claude for Neston"); });
                out("You hit the intercom and tell the ship you’re the crew toy now, free for anyone to use. Somewhere down the corridor, someone laughs, low and pleased.");
                clearMenu(); addButton(0, "Next", window.mainGameMenu);
            }, "Let’s Do It", "Be the crew’s toy.");
            addButton(1, "Maybe Not", function () { setF("CREW_TOY", 0); window.mainGameMenu(); }, "Maybe Not", "");
        } else {
            out("You’re the crew toy right now, and " + names + " know it.");
            clearMenu();
            addButton(0, "Take a Break", function () {
                setF("CREW_TOY", 0);
                clearOutput(); P(function () { author("Claude for Neston"); });
                out("You hit the intercom and let the crew know you’re taking a break from being their toy. Somebody groans.");
                clearMenu(); addButton(0, "Next", window.mainGameMenu);
            }, "Take a Break", "Perhaps you’ve been a toy long enough.");
        }
        addButton(14, "Back", window.mainGameMenu);
    }
    function dfInstallCrewToy() {
        if (typeof window.crewToyRoomEvents !== "function" || typeof window.crewToyShowerEvents !== "function" || typeof window.crewToyButton !== "function") return false;
        if (!window.crewToyRoomEvents.__tnCT) {
            var oR = window.crewToyRoomEvents;
            window.crewToyRoomEvents = function () {
                var L = oR.apply(this, arguments);
                if (Array.isArray(L) && dfAboard("DANE")) L.push(dfDaneSteele);
                return L;
            };
            window.crewToyRoomEvents.__tnCT = true;
        }
        if (!window.crewToyShowerEvents.__tnCT) {
            var oS = window.crewToyShowerEvents;
            window.crewToyShowerEvents = function () {
                var L = oS.apply(this, arguments);
                if (Array.isArray(L) && dfAboard("FERUZE")) L.push(dfFeruzeSteele);
                return L;
            };
            window.crewToyShowerEvents.__tnCT = true;
        }
        if (!window.crewToyButton.__tnCT) {
            var oB = window.crewToyButton;
            window.crewToyButton = function (slot) {
                slot = slot || 0;
                var r = oB.apply(this, arguments);
                var got = P(function () { var b = ui.state.buttons[slot]; return !!b && b.title === "Crew Toy"; }, false);
                if (!got && dfAny()) addButton(slot, "Crew Toy", dfCrewToyScreen, "Crew Toy", f("CREW_TOY") ? "Perhaps you’ve been a toy long enough." : "Should you offer the crew a toy to play with?");
                return r;
            };
            window.crewToyButton.__tnCT = true;
        }
        return true;
    }

    /* ---------- Install (bounded boot, then on events, no polling) ---------- */
    var done = {};
    function installAll() {
        if (!done.ev && window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("button", function (slot, caption, fn) { return P(function () { return toyButtonEvent(slot, caption, fn); }, null); }, { owner: MOD_ID });
            window.tnEvents.on("wake", function () { return P(toyWake, false) === true; }, { owner: MOD_ID });
            done.ev = true;
        }
        if (!done.ct) done.ct = P(dfInstallCrewToy, false) === true;
        return !!done.ev && !!done.ct;
    }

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
    var STATUS_WORDS = { none: "not available", away: "not aboard", on: "shared", off: "not shared" };
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("The game’s own <b>Crew Toy</b> menu (in your ship’s menu) lets the crew use you. This mod adds buttons there so the same crewmates can use others aboard, whether or not you’re a toy yourself: <b>Share Pets</b> for L.D.C. and the Forgehound (with Zheng Shi Rematch, once they’re collared and aboard), <b>Share Viper</b> for the Blue Viper (with Snake Collars), <b>Share Slave</b> for your slavebreaker, and <b>Share Reaha</b> for Reaha while she still owes you her debt, and <b>Share Vanika</b> for Vanika (with Zheng Shi Rematch, once she’s collared and aboard). <b>Keep ...</b> turns each off again.");
        L.push("Now and then, moving around your ship, you walk in on a crewmate using one of them, and can watch or leave them to it.");
        L.push("<b>Dane and Feruze</b> (with Dane Crew and Feruze Crew, while they’re aboard) use the toys too, always as the dominants, with their own scenes. They also use Steele while Steele is the game’s Crew Toy: Dane in your quarters, Feruze in the shower. If they’re the only ones who can, the Crew Toy button shows up anyway.");
        if (window.flags && window.pc) {
            var parts = ["L.D.C. and the Forgehound: " + STATUS_WORDS[toyStatus()]];
            OTHER_KEYS.forEach(function (k) { parts.push(cap(OTHER_TOYS[k].name) + ": " + STATUS_WORDS[otherStatus(k)]); });
            L.push("<b>This save:</b> " + parts.join(". ") + ". Crewmates who can join in: " + (toyUsers().length || "none") + ".");
        }
        if (MK) {
            L.push({ mk: MK.choose("freq", "<b>How often</b>", [["rare", "Rare (a day apart)"], ["normal", "Normal (half a day apart)"], ["often", "Often (6 hours apart)"]], settings.freq, "How often you catch a crewmate at it on the ship, in game time.") });
        } else {
            L.push("<b>How often:</b> " + cap(settings.freq) + "<button data-mod-act=\"freq\">Change</button>");
        }
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "freq" && TOY_FREQ[v]) settings.freq = v;
            saveSettings();
        });
    }
    function onAct(act) {
        if (act === "freq") { var k = ["rare", "normal", "often"]; settings.freq = k[(k.indexOf(settings.freq) + 1) % 3]; }
        saveSettings();
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Share your collared pets, the slyverens and Reaha (while she owes you) with the crewmates who use your Crew Toy, and walk in on them now and then. Dane and Feruze join in as dominants, with you too. Off = no sharing and no scenes.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnCrewToys = {
        version: "3.5",
        petsButton: function (slot) { P(function () { petsToyButton(slot); }); },
        otherButton: function (k, slot, back) { P(function () { otherButton(k, slot, back); }); },
        _test: { toyUsers: toyUsers, toyStatus: toyStatus, toyToggle: toyToggle, toyWake: toyWake, toyEvent: toyEvent, toyWatch: toyWatch, toyLeave: toyLeave, toyPick: toyPick,
            toyButtonEvent: toyButtonEvent, crewToyMenuExtra: crewToyMenuExtra, toyCur: function () { return toyCur; },
            otherStatus: otherStatus, otherToggle: otherToggle, otherEvent: otherEvent, otherWatch: otherWatch, otherLeave: otherLeave, otherPick: otherPick, otherUsers: otherUsers, toyTargets: toyTargets, otherCur: function () { return otherCur; },
            pageHtml: pageHtml, onAct: onAct, register: register, settings: settings, installAll: installAll, done: done, modOn: modOn,
            isDF: isDF, dfAboard: dfAboard, dfDaneSteele: dfDaneSteele, dfFeruzeSteele: dfFeruzeSteele, dfCrewToyScreen: dfCrewToyScreen, dfInstallCrewToy: dfInstallCrewToy }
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
