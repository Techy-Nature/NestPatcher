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
        ["SHEKKA", function (c) { return c.hasCock(); }]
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
        if (!anyToyTarget()) return null;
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
        out(paras(t.role === "top" ? toyTopText(t) : toyRideText(t)));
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
            KIRO: { top: "Relax, babe. I’ve done this before. Lots.", ride: "Oh, you’re cute. Keep going, cutie." },
            SYRI: { top: "Damn, Steele. Where do you even find these guys?", ride: "Hell yes. Don’t you dare slow down." },
            ANNO: { top: "Hold still, I’m running an experiment.", ride: "Oh, wow. Okay. That is a lot of horse." },
            RAMIS: { top: "Aw, look at you squirm! You’re adorable.", ride: "C’mon, big boy, give it to me!" },
            WULFE: { top: "You will hold still for me.", ride: "Harder. You may go harder." },
            PAIGE: { top: "Easy. I’ve got you. Breathe.", ride: "Mm. Just like that, nice and slow." }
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
            T.push(N + " pulls almost all the way out, so you can see every inch of " + p.his + " " + C + " shining wet, then sinks back into L.D.C. in one long, slow push. The laquine’s ears fold flat and then shoot straight up again, and he moans into his arm. " + q("Oh, babe. Babe. You’re gonna split me in half."));
            T.push(q(userLine(t, "top")) + " " + N + " tells him, and picks up the pace. L.D.C. just whines and pushes back to meet every thrust, his big laquine horsecock swinging heavy and hard beneath him and drooling a long string of pre onto the " + { galley: "deck", bunk: "sheets", shower: "tiles", hold: "deck" }[t.place] + ".");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("L.D.C. catches sight of you watching, and of course he can’t help himself. He grins over his shoulder at you, tongue hanging out, gold rings swinging in his ears with every thrust. " + q("Hey, babe. Enjoying the show? Your crew’s, ah! Your crew’s got stamina.") + " " + N + " shoves his face back down, and he laughs, breathless and happy.");
            T.push(N + " leans in harder, " + (t.taur ? "rocking " + p.his + " whole weight down into every stroke" : "both hands on L.D.C.’s hips now, pulling him back onto " + p.his + " " + C + " as hard as " + p.he + " pushes forward") + ". The slap of it fills the room. L.D.C. stops talking altogether. His fingers scrabble for something to hold, and his ears are trembling.");
            T.push("He comes first, completely untouched. His horsecock flares and jerks under him, and he paints the " + { galley: "deck under the table", bunk: "sheets", shower: "tiles", hold: "deck" }[t.place] + " white with a long, shaking moan, clenching down hard around " + N + " the whole time.");
            T.push("That’s all it takes. " + N + " " + (t.key === "EITAN" ? "lets out a low, rough growl" : "gasps") + " and hilts " + p.him + "self one last time, and you watch " + p.him + " shudder as " + p.he + " empties " + p.him + "self into the laquine. When " + p.he + " finally pulls out, a thick trickle of cum follows, running down the inside of L.D.C.’s thigh.");
            T.push("L.D.C. doesn’t even try to stand up. He just lies there, " + (t.place === "bunk" ? "sprawled across his bunk" : "draped over whatever is closest") + ", tail limp, collar glowing blue, grinning like he just won the lottery. " + q("Best. Job. Ever,") + " he tells the ceiling.");
            T.push(N + " gives his rump a friendly slap on the way past you. " + q(pick(["Thanks for sharing, Captain.", "Same time tomorrow, Captain?", "You should keep these two forever."])) + " Then " + p.he + " is gone, and it’s just you and one very satisfied laquine, who waves at you without opening his eyes.");
        } else if (t.pet === "hound") {
            T.push(t.taur
                ? "The Forgehound has his front legs braced wide and his head low, and " + N + " is reared right up over his armored back, " + p.his + " forelegs hooked over the plates of his shoulders and " + p.his + " belly pressed against the hot scales of his back."
                : "The Forgehound has his front legs braced wide and his head hung low, like a draft beast taking a heavy load. " + N + " has to stand on an upturned crate to reach him, and " + p.he + " has both hands spread over the thick armored plates of his rump.");
            T.push(N + " draws back and sinks " + p.his + " " + C + " into him again, slow and deep. The Forgehound’s whole body shudders, all six legs at once, and he lets out a rumble so low you feel it through the deck plating. " + q("Mm,") + " is all he says, but his tail curls up and over, out of the way, and stays there.");
            T.push(q(userLine(t, "top")) + " " + N + " grunts, and starts to really fuck him. It’s like trying to move a mountain. The leithan barely shifts with each thrust, so " + N + " has to work twice as hard, sweat running down " + p.his + " back, and you can tell " + p.he + " is loving every second of it.");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("Under his belly, the Forgehound’s cock has slid all the way out of its slit, thick and ridged and dark, and so hot it steams faintly in the air. It bobs with every one of " + N + "’s thrusts and drips a steady stream of pre onto the deck. The big smith’s eyes are half closed. He looks almost peaceful.");
            T.push("He catches you watching. He doesn’t grin, the way L.D.C. would. He just holds your gaze for a long moment, steady, and then nods to you, once, like a soldier at his post. " + q("Boss.") + " Then " + N + " hits something deep inside him, and the nod turns into a full-body shudder.");
            T.push(N + " can’t hold out much longer. " + p.His + " thrusts turn short and ragged and desperate, and then " + p.he + " " + (t.taur ? "presses " + p.his + " whole weight down onto the leithan’s back" : "grabs two fistfuls of his armor plating") + " and comes with a cry, pumping " + p.his + " load deep into the Forgehound’s tailhole.");
            T.push("The Forgehound follows a heartbeat later, with a long, shaking roar that rattles the tools on their hooks. His cock jerks under him and floods the deck with steaming leithan seed, so much that it spreads in a wide puddle under all six of his feet, and he has to lock his knees to keep from going down in it.");
            T.push(N + " climbs down off " + (t.taur ? "his back" : "the crate") + " on shaky legs and pats the Forgehound’s flank, the way you’d pat a good horse. The leithan rumbles, low and pleased, and the end of his tail twitches. His collar is glowing bright blue.");
            T.push(q(pick(["Thanks for sharing, Captain.", "Your smith’s a lot of fun, Captain. Who knew?", "I’m going to need a nap. And a shower. Mostly a nap."])) + " " + N + " tells you on the way out. The Forgehound just looks at the puddle under him, sighs, and goes to get a mop. " + q("Worth it,") + " he grumbles, to nobody in particular.");
        } else {
            T.push("The Forgehound is standing with his front legs spread and his head low, and L.D.C. is on his knees in front of him with both hands wrapped around the leithan’s thick, ridged cock and his lips stretched around the head of it. " + N + " is " + (t.taur ? "mounted over the laquine’s back" : "kneeling behind L.D.C.") + ", buried in him to the hilt.");
            T.push("Every time " + N + " thrusts, it pushes L.D.C. forward onto the Forgehound’s cock, and every time " + p.he + " pulls back, the laquine slides off it again with a wet, choked noise. " + q(userLine(t, "top")) + " " + N + " says, and L.D.C. moans around his mouthful in what might be agreement.");
            T.push("The Forgehound rumbles, deep enough to rattle your teeth. He has his huge clawed hand resting lightly on top of L.D.C.’s head, between his long ears. He isn’t pushing. Just keeping him steady.");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("L.D.C. manages to roll his eyes toward you, his mouth still very full, and somehow, impossibly, he winks. The Forgehound sees you too, and nods once. " + q("Boss."));
            T.push(N + " finds a rhythm and keeps it, and the three of them rock together like one big machine: " + N + " driving into L.D.C., L.D.C. bobbing on the Forgehound, the Forgehound’s six legs shifting and his tail lashing. L.D.C.’s own horsecock bounces untouched beneath him, rock hard and dripping.");
            T.push("The Forgehound goes first. He lets out a long, shaking roar, and L.D.C.’s cheeks bulge as the leithan’s seed floods into his mouth. Most of it doesn’t stay there. It spills down his chin and his chest in thick, hot ropes.");
            T.push("L.D.C. comes right after, with a muffled yelp, untouched, splattering the deck. The clench of it drags " + N + " over the edge too, and " + p.he + " hilts " + p.him + "self in the laquine and empties " + p.him + "self into him with a groan you hear clear across the room.");
            T.push("For a while nobody moves. Then " + N + " pulls free, and L.D.C. slides off the Forgehound’s softening cock and flops onto his back on the deck, dripping from both ends, grinning up at the ceiling. " + q("Teamwork,") + " he wheezes. The Forgehound snorts, and nudges him gently with one big foot.");
            T.push(q(pick(["Thanks for sharing, Captain.", "Best crew perk ever, Captain.", "Same time tomorrow?"])) + " " + N + " says as " + p.he + " heads out. Both collars glow bright blue behind " + p.him + ".");
        }
        return T;
    }

    function toyRideText(t) {
        var T = [], N = t.n, p = t.p, V = t.vag;
        if (t.pet === "ldc") {
            T.push(t.taur
                ? "L.D.C. is standing on a crate behind " + N + "’s hindquarters, his suit unzipped and bunched around his ankles, both hands sunk into " + p.his + " flanks. " + N + " is the one setting the pace, rocking back onto him, and he’s just trying to hang on."
                : N + " has L.D.C. flat on his back with his suit unzipped and shoved down to his knees, and " + p.he + " is sitting astride his hips with both hands planted on his lean, black-furred chest. The laquine is holding onto " + p.his + " thighs like he’s afraid of falling off.");
            T.push(N + " lifts up until only the flared head of his horsecock is still inside " + p.him + ", holds there for a long, mean second while L.D.C. whines, and then sinks all the way back down. You can see it stretching " + p.his + " " + V + " wide. " + q("Oh, babe,") + " L.D.C. gasps. " + q("Babe, babe, babe."));
            T.push(q(userLine(t, "ride")) + " " + N + " tells him, and starts to really ride him, hard and fast, grinding down every time " + p.he + " bottoms out. L.D.C.’s ears flop back and forth with every bounce, and his gold rings jingle like little bells.");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("L.D.C. tips his head back and catches sight of you upside down, and grins. " + q("Hey, babe! Your crew’s, ah, your crew’s amazing. Ten out of ten. Would get used again.") + " " + N + " reaches down and covers his mouth with " + p.his + " hand, without missing a beat, and he laughs into " + p.his + " palm.");
            T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench and flutter around that big laquine cock, from the way " + p.he + " starts to swear under " + p.his + " breath. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " slaps against L.D.C.’s belly with every bounce, leaking all over his fur." : "L.D.C. gets a thumb on " + p.his + " clit, and that’s the end of " + N + "’s rhythm altogether."));
            T.push(N + " comes with a cry, grinding down hard, " + p.his + " whole body shaking. L.D.C. lasts maybe two more seconds. His horsecock flares wide inside " + p.him + " and he comes with a yelp, so much that it spills out around his shaft and runs down his balls.");
            T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A thick rope of laquine cum follows " + p.him + ", and L.D.C. watches it go with enormous pride.");
            T.push("The laquine doesn’t get up. He just lies there with his suit around his ankles and his collar glowing blue, grinning at nothing. " + q("I love this ship,") + " he tells you. " + q("I love this ship so much."));
            T.push(N + " pats his cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Seriously, Captain, never get rid of him.", "I’m going to be walking funny all shift. Worth it."])));
        } else if (t.pet === "hound") {
            T.push(t.taur
                ? N + " is braced against the cargo racks with " + p.his + " hind legs spread, and the Forgehound has mounted " + p.him + " the way one taur mounts another, his forelegs hooked over " + p.his + " flanks and his armored chest resting on " + p.his + " back."
                : N + " is on " + p.his + " back on a heap of moving blankets with " + p.his + " legs wrapped as far around the Forgehound as they’ll go, and the big leithan is standing over " + p.him + ", his armored belly a hand’s width above " + p.him + ", like a roof of hot scales.");
            T.push("He moves the way he does everything, slow and careful and impossibly patient. An inch at a time, each ridge on his shaft popping past " + N + "’s entrance one by one. Every ridge makes " + N + " gasp. You can see " + p.his + " " + V + " stretched almost obscenely wide around him.");
            T.push(q(userLine(t, "ride")) + " " + N + " pants. The Forgehound rumbles something that might be a laugh and gives " + p.him + " exactly what " + p.he + " asked for: one long, deep stroke, all the way to the hilt, until his heavy balls rest against " + p.him + ".");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("Then he starts to fuck " + p.him + " the way he used to work his hammer: the same steady rhythm, over and over, never faster and never slower. " + N + " hangs on for dear life. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " is trapped against the leithan’s belly plates, rubbed raw and wonderful with every stroke." : "The noises " + p.he + " makes get higher and more desperate with every stroke."));
            T.push("The Forgehound glances up and sees you watching. He doesn’t stop and he doesn’t speed up. He just holds your gaze for a long moment, steady, and nods to you, once. " + q("Boss.") + " Then he goes back to his work.");
            T.push(N + " comes first, and loudly, clenching down around that ridged shaft so hard you can see the leithan’s legs tremble. The Forgehound grunts, buries himself to the hilt, and the knotty base of his cock swells inside " + p.him + ".");
            T.push("His roar rattles the tools on their hooks. He floods " + N + " with heat, more and more of it, until " + p.his + " belly is round and tight with leithan seed and the overflow is running out around his cock onto the blankets.");
            T.push("They stay locked together for a long time, " + N + " limp and panting, the Forgehound holding perfectly still above " + p.him + " so he won’t hurt " + p.him + ". When he finally slides free, he lies down beside " + p.him + " and, after a moment’s hesitation, curls his long tail over " + p.his + " " + (t.taur ? "flank" : "legs") + ". His collar is glowing bright blue.");
            T.push(q(pick(["Thanks for sharing, Captain.", "I can’t feel my legs. Thanks, Captain.", "He’s a big softie, you know that, Captain?"])) + " " + N + " calls to you weakly. The Forgehound doesn’t say anything, but his tail stays right where it is.");
        } else {
            T.push(t.taur
                ? N + " is braced against the cargo racks with the Forgehound mounted over " + p.his + " hindquarters, and L.D.C. is standing on a crate in front of " + p.him + " with his suit unzipped and his big horsecock in " + p.his + " mouth."
                : N + " is bent over a crate with the Forgehound mounted over " + p.his + " back, the leithan’s armored chest resting on " + p.his + " shoulders and his forelegs planted on either side of " + p.him + ". L.D.C. is sitting on the crate in front of " + p.him + " with his suit unzipped and his big horsecock in " + p.his + " mouth.");
            T.push("Every slow stroke of the Forgehound’s ridged cock rocks " + N + " forward onto L.D.C.’s, and every time he draws back, " + N + " slides off the laquine with a wet gasp. They’ve clearly done this before. It’s like watching a machine.");
            T.push("L.D.C. has his hands on either side of " + N + "’s head, petting " + p.him + " like you’d pet a cat. " + q("Oh, you’re good at that. You’re so good at that. Babe, your crew is so good at that.") + " " + N + " pulls off long enough to say " + q(userLine(t, "ride")) + " and then goes right back to work.");
            T.push(ambient(t.place));
            T.push(watchLine(t));
            T.push("The Forgehound sees you watching and nods to you, once, over " + N + "’s shoulder, never breaking his rhythm. " + q("Boss.") + " L.D.C. just waves.");
            T.push(N + " comes first, moaning around L.D.C.’s cock, " + p.his + " " + V + " clenching hard around the Forgehound’s ridged shaft. " + (P(function () { return t.c.hasCock(); }, false) ? p.His + " own " + t.cock + " spurts untouched against the side of the crate." : p.His + " whole body shakes with it."));
            T.push("That sets off L.D.C., who yelps and floods " + N + "’s mouth. " + N + " swallows what " + p.he + " can, and the rest spills down " + p.his + " chin. The Forgehound is last, with a roar that rattles the tools on their hooks, his knotty base swelling as he pumps " + N + " full of steaming leithan seed.");
            T.push("For a long time nobody moves. The Forgehound holds still so he won’t crush anybody, and L.D.C. strokes " + N + "’s hair and hums to " + p.him + ". When the leithan finally slides free, " + N + " just slumps over the crate, dripping from both ends, and grins.");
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
            seeOral: "The Blue Viper rolls her eyes toward you without stopping, and her hood fans out in greeting. Somehow she manages to look smug with her mouth full.",
            climax: "Her coils clench and ripple from her hips all the way to the tip of her tail, her hood flares wide, and she cries out in a voice so rich and sweet that the hair on your arms stands up",
            tongueCock: function (t) { return "Her long, forked tongue is wrapped around " + t.n + "’s " + t.cock + ", coiling and squeezing along the shaft while her lips work the head."; },
            tonguePussy: function (t) { return "Her long, forked tongue is buried deep in " + t.n + "’s " + t.vag + ", and whatever its two tips are doing in there makes " + t.n + " gasp every few seconds."; },
            pet: "rests a hand on her hood",
            work: "Her tail tip curls up and around " + "%N%" + "’s ankle and squeezes in time with her mouth.",
            clean: "She licks " + "%N%" + " clean with long, slow, thorough strokes of that forked tongue, and takes her time about it.",
            after: function () { return "She stretches out across her cushions afterwards, coils loose and glittering, your collar warm at her throat, and gives you a slow, satisfied smile. " + q("Your crew are very sweet, Master. Do tell them to come back."); }
        },
        SLYV: {
            n: "your slavebreaker", N: "Your slavebreaker", naga: true,
            bed: "her bunk", head: "your slavebreaker’s head", loop: "the bunk’s leg",
            roomFind: "The door to your slavebreaker’s cabin is open a hand’s width, and through it you can hear her bunk creaking and a low, breathless hiss.",
            pos: { room: "on her back on her own bunk", galley: "bent over the galley table, her black coils trailing across the deck", shower: "pinned against the tiles under the spray" },
            hold: function (t) { return "Her black tail is curled around " + t.n + "’s " + (t.taur ? "hind leg" : "ankle") + ", the tip flicking against " + t.p.his + " skin."; },
            first: function (t) { return "Your slavebreaker hisses through her teeth, and her claws scrape the " + { room: "bunk’s frame", galley: "table", shower: "tiles" }[t.place] + ". " + q("More. Please. I can take more.") + " " + t.n + " gives her exactly that."; },
            ripple: "Every thrust ripples down her black coils like a wave, all the way to the tip of her tail.",
            seeTop: function (t) { return "Your slavebreaker’s eyes find you in the doorway, and for a second she looks almost proud. " + q("[slyv.pcTitle]. They said you allowed it. I’m being good.") + " Then " + t.n + " thrusts again, and whatever she meant to say next is lost in a hiss."; },
            seeOral: "Your slavebreaker’s eyes flick to you and stay there, as if she wants to be sure you’re watching her do it well.",
            climax: "Her whole length shudders, her tail lashes against the deck hard enough to leave a mark, and she hisses out something that might have been your title",
            tongueCock: function (t) { return "Her long, forked tongue is wrapped around " + t.n + "’s " + t.cock + " like one of her own coils, squeezing and stroking, while she takes the head between her lips."; },
            tonguePussy: function (t) { return "Her long, forked tongue is buried in " + t.n + "’s " + t.vag + ", and she works it in and out with the kind of patience that only comes from practice."; },
            pet: "wraps a hand around her collar",
            work: "Her tail tip finds %N%’s ankle, winds around it and pulls, gently, as if she could drag more out of %HIM% that way.",
            clean: "She cleans %N% with her tongue, carefully, every last drop, the way she might clean her own claws after a meal.",
            after: function () { return "She curls up where she lies afterwards, coils piled around her and your collar glinting at her throat, and looks up at you to make sure you saw. " + q("Was I good, [slyv.pcTitle]?"); }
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
            seeOral: "Reaha waves at you without stopping, a little milk-wet waggle of her fingers, and her tail swishes happily behind her.",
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
            seeOral: "Vanika’s eyes flick toward you without her mouth leaving its work, and she flips you off with one hand. Her other hand doesn’t stop.",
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
                T.push("It’s enormous: two feet of pink horseflesh, and " + N + " has taken most of it. A long bulge shows through " + (t.taur ? p.his + " tauric belly" : p.his + " stomach") + " every time " + p.he + " sinks down. Vanika’s ears are pinned flat and her purple eyes are wide. " + q("Fuck. You’re actually takin’ it. Nobody actually takes it."));
                T.push(qc(otherUserLine(t, "ride")) + " " + N + " tells her, and starts to really ride her, hard and fast, " + p.his + " " + V + " squeezing around the flared shaft on every rise. Vanika’s breasts bounce, and her big balls slap against " + (t.taur ? p.his + " hind legs" : p.his + " backside") + ".");
                T.push(otherAmbient(t));
                T.push(otherWatchLine(t));
                T.push(OF.VANIKA.seeTop(t));
                T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench around Vanika’s cock, and from the way Vanika’s flare swells inside " + p.him + ", wider and wider, until " + p.he + " gasps at the stretch.");
                T.push(N + " comes with a cry, grinding down hard on the whole length of her, " + p.his + " whole body shaking, and the squeeze of it is more than Vanika can take.");
                T.push("Vanika howls. Her flare blooms deep inside " + N + ", and she floods " + p.him + " in thick, hot gouts, so much and so fast that " + p.his + " belly swells with it and it squirts back out around her shaft on every pulse. She keeps pumping long after " + N + " thinks she must be empty.");
                T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A small flood follows " + p.him + ", and Vanika watches it go with a dazed look she will deny ever having.");
                T.push(OF.VANIKA.after());
                T.push(N + " pats Vanika’s cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Captain, I take back everything I said about her.", "I’m going to be walking funny all shift. Worth it."])));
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
        out(paras(t.role === "top" ? otherTopText(t) : t.role === "oral" ? otherOralText(t) : otherRideText(t)));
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
        if (L) return L[role];
        return pick(role === "top" ? ["You’re a lot quieter with something in you, you know that?", "Good girl. Just take it.", "Steele said we could borrow you. Didn’t say we had to be gentle."]
            : ["Oh, that’s the stuff.", "Don’t you dare stop before I do.", "Steele really does collect the nicest things."]);
    }
    function otherTopText(t) {
        var T = [], N = t.n, p = t.p, F = t.F, C = t.cock;
        T.push(N + " has " + F.n + " " + F.pos[t.place] + ", " + (t.taur ? "and " + p.he + " is mounted over her, " + p.his + " forelegs braced on either side of her and " + p.his + " body a warm roof above her." : "and " + p.he + " is right up against her, " + p.his + " " + C + " buried in her " + t.hole + ".") + " " + F.hold(t));
        T.push(N + " pulls almost all the way out, so you can see every inch of " + p.his + " " + C + " shining wet, then sinks back in, slow and deep. " + F.first(t));
        T.push(qc(otherUserLine(t, "top")) + " " + N + " tells her, and picks up the pace. " + F.ripple);
        T.push(otherAmbient(t));
        T.push(otherWatchLine(t));
        T.push(F.seeTop(t));
        T.push(N + " leans in harder, " + (t.taur ? "rocking " + p.his + " whole weight down into every stroke" : "both hands on her hips now, pulling her back onto " + p.his + " " + C + " as hard as " + p.he + " pushes forward") + ". The slap of it fills the room. " + F.N + " stops talking altogether. Her hands scrabble for something to hold onto, and her breath comes in short, sharp gasps.");
        T.push(F.N + " comes first. " + F.climax + ", clenching down so hard around " + N + " that " + p.he + " has to stop moving and just hold on.");
        T.push("That’s all it takes. " + N + " " + (t.key === "EITAN" ? "lets out a low, rough growl" : "gasps") + " and hilts " + p.him + "self one last time, and you watch " + p.him + " shudder as " + p.he + " empties " + p.him + "self into her. When " + p.he + " finally pulls out, a thick trickle of cum follows " + p.him + ".");
        T.push(F.after());
        T.push(N + " gives her a friendly pat on the way past you. " + q(pick(["Thanks for sharing, Captain.", "Same time tomorrow, Captain?", "You should keep her forever."])) + " Then " + p.he + " is gone, and it’s just you and one very satisfied " + (F.species || (F.naga ? "slyveren" : "cow-girl")) + ".");
        return T;
    }
    function otherOralText(t) {
        var T = [], N = t.n, p = t.p, F = t.F;
        T.push(t.taur
            ? N + " is standing with " + p.his + " legs braced wide, and " + F.n + " is " + (t.uck ? (F.naga ? "coiled up under " + p.his + " belly, reaching up" : "on her knees under " + p.his + " belly") : (F.naga ? "coiled up behind " + p.his + " hindquarters" : "kneeling behind " + p.his + " hindquarters")) + ", where " + p.he + " can’t see her but can very much feel her."
            : N + " is " + { room: "sitting on the edge of " + F.bed, galley: "sitting on the galley table with " + p.his + " legs spread", shower: "leaning back against the tiles under the spray" }[t.place] + ", and " + F.n + " is " + (F.naga ? "coiled up between " + p.his + " knees, her tail looped around " + { room: F.loop, galley: "a table leg", shower: "the drain grate" }[t.place] : "kneeling between " + p.his + " knees, her big breasts resting heavy on " + p.his + " thighs") + ".");
        T.push(t.uck ? F.tongueCock(t) : F.tonguePussy(t));
        T.push(qc(otherUserLine(t, "oral")) + " " + N + " sighs, and " + (t.taur ? "shifts " + p.his + " weight from leg to leg" : F.pet) + ". " + F.N + " only hums in answer, and goes on.");
        T.push(otherAmbient(t));
        T.push(otherWatchLine(t));
        T.push(F.seeOral);
        T.push(N + "’s breathing gets ragged. " + p.His + " hips start to rock on their own, chasing her mouth, and " + p.he + " has to grab " + { room: F.bed === "her bed" ? "the bedsheets" : "the edge of " + F.bed, galley: "the edge of the table", shower: "the grab rail" }[t.place] + " to keep " + p.his + " balance. " + sub(F.work, t));
        T.push(t.uck
            ? N + " comes with a groan that starts somewhere around " + p.his + " knees, " + p.his + " " + t.cock + " pulsing in " + F.n + "’s mouth, and she takes every drop of it without spilling any, her throat working as she swallows."
            : N + " comes with a cry, " + (t.taur ? "every one of " + p.his + " legs trembling" : p.his + " thighs clamping tight around " + F.n + "’s head") + ", and " + F.n + " keeps right on licking through it until " + p.he + " has to push her away.");
        T.push(sub(F.clean, t));
        T.push(F.after());
        T.push(N + " " + (t.taur ? "steps away on shaky legs" : "gets up on shaky legs") + " and heads for the door. " + q(pick(["Thanks for sharing, Captain.", "Captain, never get rid of her.", "I need a nap. And maybe another turn later."])) + " " + p.he.charAt(0).toUpperCase() + p.he.slice(1) + " gives " + F.n + " one last look on the way out, and grins.");
        return T;
    }
    function otherRideText(t) {
        if (t.F && typeof t.F.rideText === "function") return t.F.rideText(t);
        var T = [], N = t.n, p = t.p, V = t.vag, RC = t.tcock;
        T.push(t.taur
            ? "Reaha is standing behind " + N + "’s hindquarters, both hands sunk into " + p.his + " flanks, and " + N + " is backing onto her " + RC + " one slow inch at a time while she bites her lip and tries very hard to hold still."
            : "Reaha is on her back " + { room: "on her bed", galley: "across the galley table", shower: "on the shower floor" }[t.place] + ", and " + N + " is sitting astride her hips with both hands planted on her soft belly and her " + RC + " buried deep in " + p.his + " " + V + ".");
        T.push(N + " lifts up until only the head of it is still inside " + p.him + ", holds there for a long, mean second while Reaha whines, and then sinks all the way back down. Reaha moos, long and helpless. " + q("Oh, you feel so good. Is this okay? Is this okay?"));
        T.push(qc(otherUserLine(t, "ride")) + " " + N + " tells her, and starts to really ride her, hard and fast. Reaha’s huge breasts bounce with every stroke, spraying thin white arcs of milk across " + (t.taur ? p.his + " flanks" : p.his + " belly") + ".");
        T.push(otherAmbient(t));
        T.push(otherWatchLine(t));
        T.push(OF.REAHA.seeTop(t));
        T.push(N + " is getting close. You can tell from the way " + p.his + " rhythm breaks up and " + p.his + " " + V + " starts to clench around Reaha’s cock, and from the way Reaha’s eyes go wide and her hands tighten on " + p.his + (t.taur ? " flanks." : " hips."));
        T.push(N + " comes with a cry, grinding down hard, " + p.his + " whole body shaking, and the squeeze of it is more than Reaha can take.");
        T.push("Reaha moos, loud and long and completely unembarrassed, and floods " + N + " with cum so thick and so much of it that it spills back out around her shaft. Her breasts let go at the same time, squirting milk all over both of them.");
        T.push(N + " stays put for a while, catching " + p.his + " breath, before " + p.he + " finally climbs off. A thick rope of cum follows " + p.him + ", and Reaha watches it go with a dazed, happy smile.");
        T.push(OF.REAHA.after());
        T.push(N + " pats Reaha’s cheek on the way past and gives you a satisfied little wave. " + q(pick(["Thanks for sharing, Captain.", "Seriously, Captain, never let her pay that off.", "I’m going to be walking funny all shift. Worth it."])));
        return T;
    }

    /* ---------- Install (bounded boot, then on events, no polling) ---------- */
    var done = {};
    function installAll() {
        if (!done.ev && window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("button", function (slot, caption, fn) { return P(function () { return toyButtonEvent(slot, caption, fn); }, null); }, { owner: MOD_ID });
            window.tnEvents.on("wake", function () { return P(toyWake, false) === true; }, { owner: MOD_ID });
            done.ev = true;
        }
        return !!done.ev;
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
            description: "Share your collared pets, the slyverens and Reaha (while she owes you) with the crewmates who use your Crew Toy, and walk in on them now and then. Off = no sharing and no scenes.",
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
            pageHtml: pageHtml, onAct: onAct, register: register, settings: settings, installAll: installAll, done: done, modOn: modOn }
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
