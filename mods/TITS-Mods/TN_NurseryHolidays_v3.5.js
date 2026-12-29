/* TN Nursery Holidays for Trials in Tainted Space (Modv3.5, checked against 0.9.169 and 0.9.171).
   Written by Claude for Neston. Runtime only, no .mod file. Wholesome: no sex in any of it.

   Two family holidays at the nurseries where your kids live:

   - Christmas at the Tavros nursery. During the game's Christmas season (real date, about Dec 17 to
     Jan 2, or whenever the game's own holiday switch says it's Christmas), walking into the Tavros
     nursery has a 75% chance (once a day) of a surprise party in the cafeteria, if you have kids
     there. The kids' other parents come (crew or not); Aina comes if you have kids with her, Amber
     too, but only if she was ever on your crew. Inmates and pirates send a holo-message instead.
     Yuletide dinner, a simulated fireplace, a stuffing-eating contest (anyone with a cock, Steele
     too if they like: 60% win, 40% if already stuffed from Bhakar's, Yammi's or any home cooking),
     a carol contest (anyone who isn't male or nonbinary; Steele too if femininity is over 61 and
     they have a pussy, so a herm over 61 can do both), opening presents with the kids, and gifts
     for your paramours from your own bags. Gear given to a Crew Party crewmate gets equipped and
     goes into fights with them. Two Crew Party crewmates with you react to the surprise, and if one
     of them can work tech (Anno, Kase, Shekka, Tika, Zero Plus, Olympia, Wulfe, Gianna) they call
     the rest of your crew lovers in.
     On Dec 25 to 28, until you've seen the party that year, a "Christmas Party!" button waits in the
     nursery cafeteria and the common area (north of Briget's desk).
   - The harvest feast at the Royal Nursery on Mhen'ga (needs Estallia's Court and some of your
     myr kids laid). Nov 29 to Dec 5 (real date), same 75% chance once a day on walking into the
     nursery, the stores, the Brood Fields or the farmhouse. Harvest with the kids, a
     Thanksgiving-style feast, a pie-eating contest (same 60/40 rule), a corn
     shucking contest (60/40, then 50, 40 or 30% when Steele is Sore, Very Sore or Worn Out) and
     giving thanks.
     On Nov 30 to Dec 3, until you've had the feast that year, a "Harvest Party!" button waits in
     the Brood Fields.

   Settings: Options > TN Mod Settings > "Nursery Holidays": each holiday on/off, the chance, and the
   two party buttons.
   Flags (saved): TN_NH_XMAS_SEEN / TN_NH_HARV_SEEN (year last seen), TN_NH_XMAS_ROLL /
   TN_NH_HARV_ROLL (real day last rolled), TN_NH_GIFTS (JSON: gifts given, by person),
   TN_NH_STUFF_WINS, TN_NH_CAROL_WINS, TN_NH_PIE_WINS, TN_NH_CORN_WINS. */
(function () {
    "use strict";
    if (window.tnNurseryHolidays) return;

    var MOD_ID = "TN_NurseryHolidays";
    var NAME = "Nursery Holidays";
    var STORE = "tn.nurseryHolidays.v1";
    var MARK = "__tnNurseryHolidays";

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [NurseryHolidays] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[NurseryHolidays] " + msg); } catch (e) {}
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
    function R(n) { return Math.floor(Math.random() * n); }
    function pick(a) { return a[R(a.length)]; }
    function out(t) { P(function () { output(t); }); }
    function paras(list) { return list.filter(function (x) { return x; }).join("\n\n"); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    var WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
        "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
    function numWord(n) { return n >= 0 && n < WORDS.length ? WORDS[n] : String(n); }
    function list(names) {
        names = names.filter(function (x) { return x; });
        if (names.length < 2) return names.join("");
        if (names.length === 2) return names[0] + " and " + names[1];
        return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function fem() { return P(function () { return Number(pc.femininity) || 0; }, 0); }
    function theyMode() {
        return P(function () { var sp = window.tnSteelePronouns; return !!(sp && typeof sp.pick === "function" && sp.pick(window.pc) === "n"); }, false);
    }
    function kidTitle() { return theyMode() ? "[pc.name]" : P(function () { return pc.mf("Daddy", "Mommy"); }, "Daddy"); }
    function wait(min) { P(function () { processTime(min); }); }
    function clear() { P(function () { clearOutput(); }); P(function () { clearMenu(); }); }
    function btn(slot, label, fn, tipTitle, tip) { P(function () { addButton(slot, label, fn, tipTitle, tip); }); }
    function dis(slot, label, tipTitle, tip) { P(function () { addDisabledButton(slot, label, tipTitle, tip); }); }
    function stuffed() {
        // Bhakar's and Yammi's meals (and any other home cooking) leave Steele with the game's "Home Cooking" status.
        return P(function () { return pc.hasStatusEffect("Home Cooking") || pc.hasStatusEffect("Full Stomach"); }, false);
    }

    /* ---------- Settings (device-wide) ---------- */
    var CHANCES = [25, 50, 75, 100];
    var settings = { xmas: true, harvest: true, chance: 75, button: true };
    function loadSettings() {
        P(function () {
            var s = JSON.parse(localStorage.getItem(STORE) || "{}");
            if (typeof s.xmas === "boolean") settings.xmas = s.xmas;
            if (typeof s.harvest === "boolean") settings.harvest = s.harvest;
            if (CHANCES.indexOf(s.chance) >= 0) settings.chance = s.chance;
            if (typeof s.button === "boolean") settings.button = s.button;
        });
    }
    function saveSettings() { P(function () { localStorage.setItem(STORE, JSON.stringify(settings)); }); }
    loadSettings();

    /* ---------- Dates (real date, like the game's own holidays) ---------- */
    var dateOverride = null;   // tests only
    function realDate() { return dateOverride ? new Date(dateOverride) : new Date(); }
    function md() { var d = realDate(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }
    function dayKey() { var t = md(); return t.y * 10000 + t.m * 100 + t.d; }
    function xmasSeason() {
        // The game's own check (Dec 17 to Jan 2, or its holiday switch). Tests pass a date instead.
        if (dateOverride === null && typeof window.isChristmas === "function") return P(function () { return !!window.isChristmas(); }, false);
        var t = md();
        return (t.m === 12 && t.d >= 17) || (t.m === 1 && t.d <= 2);
    }
    function xmasYear() { var t = md(); return t.m === 1 ? t.y - 1 : t.y; }
    function buttonDays() { var t = md(); return t.m === 12 && t.d >= 25 && t.d <= 28; }
    function harvestSeason() { var t = md(); return (t.m === 11 && t.d >= 29) || (t.m === 12 && t.d <= 5); }
    function harvestButtonDays() { var t = md(); return (t.m === 11 && t.d >= 30) || (t.m === 12 && t.d <= 3); }
    function harvestYear() { return md().y; }
    function xmasSeen() { return num("TN_NH_XMAS_SEEN") === xmasYear(); }
    function harvestSeen() { return num("TN_NH_HARV_SEEN") === harvestYear(); }

    /* ---------- Kids ---------- */
    var childMgr = null;
    function CM() {
        if (childMgr) return childMgr;
        P(function () {
            var req = null;
            window.webpackChunktits_html.push([["tnNH" + Date.now()], {}, function (r) { req = r; }]);
            childMgr = req(36956).kd;
        });
        return childMgr;
    }
    function kidRecords() { return P(function () { return game.gamestate.childState.children || []; }, []); }
    function recCount(k) { return (Number(k.NumMale) || 0) + (Number(k.NumFemale) || 0) + (Number(k.NumIntersex) || 0) + (Number(k.NumNeuter) || 0); }
    function tavrosKids() {
        var c = CM();
        var n = c ? P(function () { return c.numChildrenAtNursery(); }, -1) : -1;
        if (n >= 0) return n;
        return kidRecords().reduce(function (a, k) { return a + recCount(k); }, 0);
    }
    function EC() { return P(function () { return window.tnEstalliaCourt || null; }, null); }
    function nowT() { return P(function () { return GetGameTimestamp(); }, 0); }
    function myrClutches() {
        var E = EC(); if (!E) return [];
        var t = nowT();
        return P(function () { return E.clutches().filter(function (x) { return x.L <= t; }); }, []);
    }
    function myrStage(x) { var E = EC(); return P(function () { return E._test.stageOf(x); }, 1); }
    function myrKids() { return myrClutches().reduce(function (a, x) { return a + (x.s || 0) + (x.d || 0) + (x.y || 0) + (x.l || 0) + (x.h || 0) + (x.v || 0); }, 0); }
    function myrOpen() { return P(function () { return !!window.tnEstalliaDoorsOpen && !!window.tnEstalliaDoorsOpen(); }, false); }

    /* ---------- People ---------- */
    // Crew Party's roster: only these can carry gear into fights.
    var CP_ROSTER = ["ANNO", "DANE", "FERUZE", "OVERQUEEN", "PENNY", "TIKA", "ZEROPLUS", "SYRI", "SHEKKA", "PAIGE", "PAULETTE", "EITAN", "KIRO",
        "AMBER", "SLYV", "OLYMPIA", "SAM", "WULFE", "GIANNA", "KASE", "VARMINTPET", "RAMIS", "AZRA", "STEPH", "SOPHORA"];
    // Crewmates who can work tech well enough to call everyone (Crew Party's tech careers, plus Anno and Kase by name).
    var TECH = ["ANNO", "KASE", "SHEKKA", "TIKA", "ZEROPLUS", "OLYMPIA", "WULFE", "GIANNA"];
    // Not paramours: the varmint is a pet.
    var NOT_LOVERS = ["VARMINTPET"];
    // Parents who can't come in person (prisoners, pirates): they send a holo-message.
    var HOLO = ["KHORGAN", "LAH", "ZAALT", "KASKA", "BORED JUMPER", "SHOCK HOPPER"];
    var PRETTY = { "TAMTAM": "Tam-Tam", "L. D. C.": "L.D.C.", "LDC": "L.D.C.", "KHORGAN": "Captain Khorgan", "ZEROPLUS": "Zero Plus", "BESS": "Bess", "GOOARMOR": "Petra" };
    // Body types for visitors who aren't characters this save can look at.
    var KNOWN_GEN = { DANE: "male", KASE: "male", SYRI: "herm", KIRO: "herm", AINA: "herm", ELLIE: "herm", SERA: "herm", RIYA: "herm", NUSHA: "female", BIANCA: "female", BRIHA: "female", SYLVIE: "female", HALEY: "female", MIRRIN: "female", JANA: "female" };
    // When a crewmate's character can't be looked at (Steph is built by her own mod).
    var CREW_GEN = { STEPH: "female", SOPHORA: "female", OVERQUEEN: "female" };

    function key(s) { s = String(s || "").replace(/\(.*$/, "").trim().toUpperCase(); return s; }
    function ch(id) { return P(function () { return window.chars[id] || null; }, null); }
    function isCrew(id) {
        if (id === "AMBER") return num("AMBER_CREWMEMBER") === 1 || P(function () { return ch("AMBER").isCrew(); }, false);
        var c = ch(id);
        return !!c && P(function () { return typeof c.isCrew === "function" && !!c.isCrew(); }, false);
    }
    function crewIds() {
        var ids = P(function () { return Object.keys(window.chars).filter(function (k) { return k !== "PC" && isCrew(k); }); }, []);
        if (num("AMBER_CREWMEMBER") === 1 && ids.indexOf("AMBER") < 0) ids.push("AMBER");
        return ids;
    }
    function nameOf(id) {
        if (id === "KHORGAN") return PRETTY[id];
        var s = P(function () { return ch(id).short; }, "");
        if (s) return s;
        if (PRETTY[id]) return PRETTY[id];
        return String(id).toLowerCase().split(/\s+/).map(cap).join(" ");
    }
    function genderOf(id) {
        var c = ch(id);
        var hc = c ? P(function () { return c.hasCock(); }, null) : null;
        var hv = c ? P(function () { return c.hasVagina(); }, null) : null;
        if (hc === null || hv === null) return CREW_GEN[id] || KNOWN_GEN[id] || "unknown";
        if (hc && hv) return P(function () { return Number(c.femininity); }, 50) < 50 ? "maleherm" : "herm";
        if (hc) return "male";
        if (hv) return "female";
        return "enby";
    }
    function hisHer(id) { var g = genderOf(id); return g === "male" || g === "maleherm" ? "his" : g === "female" || g === "herm" ? "her" : "their"; }
    function cocked(g) { return g === "male" || g === "herm" || g === "maleherm"; }
    function carolGen(g) { return g === "female" || g === "herm" || g === "maleherm"; }
    function gearGen(g) { return g === "male" || g === "maleherm"; }

    // Everyone this save has kids with, as upper-case ids or names.
    function parentKeys() {
        var set = {};
        function add(k) { k = key(k); if (k && k !== "PC" && k !== "STEELE") set[k] = 1; }
        kidRecords().forEach(function (k) { if (k.UniqueParent) add(k.UniqueParent); });
        var crewByName = {};
        crewIds().forEach(function (id) { crewByName[nameOf(id).toLowerCase()] = id; crewByName[id.toLowerCase()] = id; });
        var preg = P(function () { return game.gamestate.statStorage.pregnancy || {}; }, {});
        Object.keys(preg).forEach(function (s) {
            var m = /^(.+) (sired|births)$/.exec(s);
            if (!m) return;
            var v = preg[s]; v = typeof v === "object" ? Number(v && v.total) : Number(v);
            if (v > 0 && crewByName[m[1]]) add(crewByName[m[1]]);
        });
        var MODS = { ANNO: ["TN_AP_PUPS", "TN_AP_PC_PUPS"], SYRI: ["TN_SF_PUPS", "TN_SF_PC_PUPS"], DANE: ["TN_DP_PC_PUPS"], FERUZE: ["TN_FF_KIDS", "FERUZE_TOTAL_KIDS"],
            BIANCA: ["TN_BF_KIDS"], AZRA: ["TN_AZRA_KIDS"], REAHA: ["TN_RF_KIDS", "TN_RF_PC_KIDS"], AINA: ["AINA_TOTAL_KIDS"], AMBER: ["AMBER_TOTAL_KIDS", "AMBER_NUM_BABIES"] };
        Object.keys(MODS).forEach(function (id) { if (MODS[id].some(function (k) { return num(k) > 0; })) add(id); });
        return Object.keys(set);
    }
    function amberWasCrew() { return f("AMBER_CREWMEMBER") !== undefined || f("AMBER_CREWMEMBER_INITIALSCENE") !== undefined; }
    function followers() {
        return P(function () { return window.tnCrewParty.partyIds().slice(0, 2); }, []);
    }

    // Who's at the party. kind: "xmas" or "harvest".
    function guestList(kind) {
        var crew = crewIds(), byName = {};
        crew.forEach(function (id) { byName[key(nameOf(id))] = id; byName[id] = id; });
        var parents = kind === "xmas" ? parentKeys() : [];
        var g = { crewParents: [], visitors: [], holo: [], followers: followers(), caller: null, lovers: [], present: [] };
        parents.forEach(function (p) {
            var id = byName[p];
            if (id) { if (g.crewParents.indexOf(id) < 0) g.crewParents.push(id); return; }
            if (HOLO.indexOf(p) >= 0) { g.holo.push(p); return; }
            if (p === "AMBER" && !amberWasCrew()) return;
            g.visitors.push(p);
        });
        if (kind === "harvest") {
            // Dane and Syri come down if they're crew and have eggs in your clutches.
            var cl = myrClutches();
            if (isCrew("DANE") && cl.some(function (x) { return x.d > 0; })) g.crewParents.push("DANE");
            if (isCrew("SYRI") && cl.some(function (x) { return x.y > 0; })) g.crewParents.push("SYRI");
        }
        g.caller = g.followers.filter(function (id) { return TECH.indexOf(id) >= 0; })[0] || null;
        var here = {};
        g.crewParents.concat(g.followers).forEach(function (id) { here[id] = 1; });
        if (g.caller) crew.forEach(function (id) { if (NOT_LOVERS.indexOf(id) < 0) here[id] = 1; });
        g.present = Object.keys(here).filter(function (id) { return NOT_LOVERS.indexOf(id) < 0; });
        g.called = g.caller ? g.present.filter(function (id) { return g.crewParents.indexOf(id) < 0 && g.followers.indexOf(id) < 0; }) : [];
        g.lovers = g.present.concat(g.visitors);
        return g;
    }

    /* ---------- Party state ---------- */
    var party = null;   // { kind, g, done: {}, how }
    function newParty(kind, how) { party = { kind: kind, g: guestList(kind), done: {}, how: how }; return party; }

    var FOLLOW_LINES = {
        ANNO: ["Anno’s ears shoot straight up and her tail starts going like a fan. " + q("Oh, you have <i>got</i> to be kidding me. A real tree? With tinsel? I am taking so many pictures."),
            "Anno bumps her hip into yours, grinning ear to ear. " + q("Okay, I’ll admit it. They got us. They got us good.")],
        KASE: ["Kase goes stiff for half a second, then breaks into the biggest smile you’ve seen on him. " + q("Wow. Wow, okay. This is... this is really nice, [pc.name]."),
            "Kase’s ears go pink at the tips. " + q("Did you know about this? You didn’t, did you? Oh, this is great.")],
        SYRI: ["Syri barks out a laugh and throws an arm around your shoulders. " + q("Ha! Ambush! I respect it."),
            "Syri whistles low. " + q("Somebody went all out. Is that a <i>fireplace</i>? On a space station?")],
        DANE: ["Dane stops dead in the doorway, all four arms half-raised like it’s a fight, then slowly lowers them. " + q("...Huh. A party."),
            "Dane grunts, but you catch the corner of his mouth twitching up. " + q("Fine. I’ll stay for the food.")],
        PENNY: ["Penny gasps and claps her paws together. " + q("Oh my gosh, it’s like the holo-specials! Look at the lights!"),
            "Penny’s tail wags so hard her whole back end sways. " + q("Surprise party! I love a surprise party!")],
        AZRA: ["Azra puts a hand to her chest, all six feet of scientist completely charmed. " + q("Oh, Captain, look at all the little decorations. They made these themselves."),
            "Azra’s wings rustle as she ducks under a garland. " + q("I had no idea Terran midwinter festivals were so... sparkly.")],
        SHEKKA: ["Shekka bounces on her toes. " + q("Ooh, ooh, who did the wiring on those lights? That’s a nice pattern. Very festive. Very efficient."),
            "Shekka’s ears flick back and forth, taking in everything. " + q("This is the best ambush I’ve ever walked into!")],
        FERUZE: ["Feruze sweeps into the room like she owns it, then stops to stare at the tree. " + q("Well. I suppose I can tolerate a little sparkle."),
            "Feruze’s goo shimmers green and red for just a moment, matching the decorations, before she notices and pretends she didn’t."],
        TIKA: ["Tika chirps, delighted. " + q("Oh! Festive decorations detected. My, how lovely."),
            "Tika smooths her uniform. " + q("A celebration! I do hope there’s a cleanup crew afterward, but my, how lovely.")],
        ZEROPLUS: ["Zero Plus hums thoughtfully. " + q("Holiday gathering identified. Mood: very positive. I approve."),
            "Zero Plus tilts her head at the fireplace. " + q("That heat output is perfectly safe for small children. Somebody did their homework.")],
        AMBER: ["Amber grins wide enough to show every fang. " + q("Well, I’ll be. Y’all went and got us good."),
            "Amber stamps a hind foot, laughing. " + q("A party! Shoot, I didn’t even bring a gift.")],
        KIRO: ["Kiro’s tail fluffs right out in surprise before she laughs. " + q("Oh, you sneaky things. Somebody’s getting a hug."),
            "Kiro sniffs the air. " + q("Is that roast I smell? Oh, I’m staying.")],
        STEPH: ["Steph lets out a happy little yip. " + q("Crikey, would ya look at that! It’s gorgeous!"),
            "Steph is already crouching down to wave at the nearest toddler. " + q("G’day, little mate!")]
    };
    var GENERIC_LINES = [
        function (n) { return n + " lets out a surprised laugh and looks around at all the lights."; },
        function (n) { return n + " blinks, then breaks into a wide smile. " + q("Oh, this is wonderful."); },
        function (n) { return n + " leans over to you. " + q("Did you plan this? No? Well, somebody did, and they did a good job."); }
    ];
    var lineOff = 0;
    function followLine(id, i) {
        var L = FOLLOW_LINES[id];
        if (L) return L[i % L.length];
        return GENERIC_LINES[(i + lineOff) % GENERIC_LINES.length](nameOf(id));
    }
    var HARVEST_LINES = [
        function (n) { return n + " lets out a delighted laugh at the sight of the long tables running between the rows."; },
        function (n) { return n + " breathes in the smell of roasting roots and honey and grins. " + q("Oh, I could get used to this."); },
        function (n) { return n + " leans over to you. " + q("A harvest festival? On Mhen’ga? I didn’t know the myr did this. This is lovely."); }
    ];
    function followersBlock(g, xmas) {
        var F = g.followers;
        if (!F.length) return "";
        lineOff = R(3);
        var line = xmas ? followLine : function (id, i) { return HARVEST_LINES[(i + lineOff) % HARVEST_LINES.length](nameOf(id)); };
        if (F.length === 1) return line(F[0], 0);
        return "Flanking you, " + nameOf(F[0]) + " and " + nameOf(F[1]) + " both stop short. " + line(F[0], 0) + "\n\n" + line(F[1], 1);
    }
    function callerBlock(g) {
        if (!g.caller || !g.called.length) return "";
        var c = nameOf(g.caller);
        return c + " already has a codex out, " + (g.caller === "ANNO" ? "tail wagging as she" : g.caller === "KASE" ? "ears up as he" : "grinning as they") +
            " taps through the ship’s comms. " + q("Hang on, hang on, everybody else needs to see this. I’m calling the rest of the crew.") +
            " Within the hour, " + list(g.called.map(nameOf)) + " come" + (g.called.length === 1 ? "s" : "") + " through the nursery doors, shaking off the cold of the station’s corridors and laughing at the sight.";
    }

    /* ---------- Kids, described ---------- */
    function ageYears(k) {
        var born = Number(k.BornTimestamp) || 0, rate = Number(k.MaturationRate) || 1;
        return Math.max(0, (nowT() - born) * rate) / (60 * 24 * 365);
    }
    function kidGroups() {
        var g = {};
        kidRecords().forEach(function (k) {
            var n = recCount(k); if (!n) return;
            var uniq = !!k.UniqueParent;
            var race = k.originalRace || P(function () { return GLOBAL.TYPE_NAMES[k.RaceType]; }, "") || "little";
            var who = uniq ? nameOf(key(k.UniqueParent)) : String(race).toLowerCase();
            var label = (uniq ? "u:" : "r:") + who;
            if (!g[label]) g[label] = { n: 0, uniq: uniq, who: who };
            g[label].n += n;
        });
        return Object.keys(g).map(function (k) { return g[k]; });
    }
    function groupSubj(gr) {
        if (gr.uniq) return gr.n > 1 ? gr.who + "’s " + numWord(gr.n) : gr.who + "’s little one";
        return gr.n > 1 ? "the " + numWord(gr.n) + " " + gr.who + " kids" : "your little " + gr.who + " kid";
    }
    function ageRange() {
        var a = kidRecords().filter(function (k) { return recCount(k) > 0; }).map(ageYears);
        if (!a.length) return "";
        var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
        function w(y) { return y < 1 ? "babies in arms" : y < 3 ? "toddlers" : y < 6 ? "little ones" : y < 13 ? "big kids" : "teens"; }
        return w(lo) === w(hi) ? w(lo) : w(lo) + " to " + w(hi);
    }

    // Picks text by how old your oldest kid at the nursery is: babies (under a year and a half), little kids (under five), or big kids.
    function oldestYears() { var a = kidRecords().filter(function (k) { return recCount(k) > 0; }).map(ageYears); return a.length ? Math.max.apply(null, a) : 0; }
    function kk(baby, little, big) { var y = oldestYears(); return y < 1.5 ? baby : y < 5 ? little : (big === undefined ? little : big); }

    /* ---------- Christmas at the Tavros nursery ---------- */
    function xmasHeader() { P(function () { showName("CHRISTMAS\nPARTY"); }); P(function () { showBust("BRIGET"); }); P(function () { author("Claude"); }); }
    function xmasStart(how) {
        newParty("xmas", how);
        setF("TN_NH_XMAS_SEEN", xmasYear());
        clear(); xmasHeader();
        var g = party.g, n = tavrosKids(), T = kidTitle();
        var open = how === "button"
            ? "Someone has taped a paper sign to the wall in big, wobbly crayon letters, <b>CHRISTMAS PARTY!</b>, with an arrow pointing toward the cafeteria and a lopsided star drawn underneath. You follow the arrow, and then another one, and then a whole trail of paper snowflakes stuck to the floor."
            : "You barely make it three steps into the nursery before Briget appears at your elbow, smiling the particular smile of someone who has been waiting for you. " + q("Oh, good, you’re here. No, don’t go that way. This way. Come along, Captain.") + " She steers you firmly toward the cafeteria with a hand between your shoulder blades.";
        var room = "The cafeteria doesn’t look like a cafeteria anymore. Garlands of real-looking pine run along every wall, wound through with strings of warm white lights. Paper chains in red and green loop from the ceiling, " + kk("dotted with tiny painted handprints", "clearly made by small hands") + ", and every server bot has a bit of tinsel wrapped around its chassis or a little felt hat perched on top. A tree taller than you stands in the corner, hung with glass baubles, popcorn strings and a hundred handmade ornaments, and the air smells of cinnamon, pine and something roasting.";
        var fire = "Against the far wall, somebody has brought in a simulated fireplace: a big stone hearth with a holographic fire crackling inside it. It even puts out real, gentle heat, just enough to warm your hands, and the safety field around it means the littlest kids can sit right up close and stick their toes out at it. Stockings with each child’s name hang from the mantel. It’s a full-on old Earth Christmas, the kind of decadent, over-the-top celebration of human culture you only see in old holo-specials, and somebody clearly had a wonderful time putting it together.";
        var many = n === 1 ? "your kid" : (numWord(n) === String(n) ? n : numWord(n)) + " kids";
        var surprise = kk("<b>" + q("SURPRISE!") + "</b>\n\nThe shout goes up from the staff at once, and then the nursery workers come out carrying " + (n === 1 ? "your baby" : "your babies, one in each arm and more in wheeled bassinets") + ", all in tiny paper crowns and holiday sweaters. " + (n === 1 ? "Your little one spots you and kicks and squeals until they’re in your arms." : "The ones who can crawl make a beeline for you across the floor, babbling at the top of their lungs, and you end up sitting on the floor in the middle of " + many + " grabbing at your clothes like you might disappear."),
            null) || "<b>" + q("SURPRISE!") + "</b>\n\nThe shout goes up from every corner of the room at once, and then " + (n === 1 ? "your little one comes" : "your kids come") + " running, a happy stampede of " + (ageRange() || "children") + " in paper crowns and holiday sweaters, all of them yelling " + q(T + "!") + " as loud as they can. You end up on your knees in the middle of " + (n === 1 ? "a hug" : "a pile of hugs") + ", " + (n === 1 ? "your kid" : numWord(n) === String(n) ? n + " kids" : numWord(n) + " kids") + " clinging to you like you might disappear.";
        var L = [open, room, fire, surprise];
        var fb = followersBlock(g, true); if (fb) L.push(fb);
        var cb = callerBlock(g); if (cb) L.push(cb);
        L.push(parentsBlock(g));
        var holo = holoBlock(g); if (holo) L.push(holo);
        L.push("Briget claps her hands once to get everyone’s attention. " + q("Dinner will be out shortly, there are presents under the tree, and I’m told there are going to be contests. Merry Christmas, everyone. Captain, this is your family’s night. Enjoy it."));
        out(paras(L));
        xmasMenu();
    }
    function parentsBlock(g) {
        var L = [];
        var crewP = g.crewParents.filter(function (id) { return g.followers.indexOf(id) < 0; });
        if (crewP.length) L.push(list(crewP.map(nameOf)) + (crewP.length === 1 ? " is" : " are") + " already here, of course, " + (crewP.length === 1 ? "sitting" : "sitting together") + " near the tree with kids in their laps. Of course they were in on it.");
        var vis = g.visitors.slice();
        if (vis.indexOf("AINA") >= 0) {
            L.push("A familiar clatter of hooves announces Aina before you see her. The centaur ducks under the doorway with a big sack of presents slung over her back and a red ribbon tied in her tail. " + q("Oh! [pc.name]! I hope I’m not late. Briget sent me the most adorable invitation, I couldn’t say no.") + " She gives you a warm, slightly shy hug and then is immediately swarmed by kids.");
            vis.splice(vis.indexOf("AINA"), 1);
        }
        if (vis.indexOf("AMBER") >= 0) {
            L.push("Amber turns up not long after, a wrapped box under one arm and snow from the docks still melting on her scales. " + q("Couldn’t miss this, sugar. Not for anything.") + " She hugs you, then " + kk("lies down by the fire so the babies can grab fistfuls of her mane and giggle.", "gets down low so the kids can climb on her back like she’s the best ride in the whole nursery.") + "");
            vis.splice(vis.indexOf("AMBER"), 1);
        }
        if (vis.length === 1) L.push(nameOf(vis[0]) + " has come too, to spend Christmas with " + hisHer(vis[0]) + " kids, and greets you with a warm hug and a " + q("Merry Christmas") + ".");
        else if (vis.length) L.push(list(vis.map(nameOf)) + " have come too, every one of them another parent of a kid in this room, and each of them greets you with a hug or a warm handshake and a " + q("Merry Christmas") + ".");
        if (!L.length) L.push("Briget’s whole staff is here, from the nurses to the security guards, but tonight the guests of honor are clearly you and your children.");
        return L.join("\n\n");
    }
    function holoBlock(g) {
        if (!g.holo.length) return "";
        return "A holo-screen near the tree flickers on with a short recorded message from " + list(g.holo.map(nameOf)) + ", who can’t be here in person but still wanted to say Merry Christmas to the kids. The little ones wave at the screen anyway.";
    }

    function xmasMenu() {
        P(function () { clearMenu(); });
        var d = party.done, g = party.g;
        if (d.dinner) dis(0, "Dinner", "Dinner", "You’ve already eaten. Several times over."); else btn(0, "Dinner", xmasDinner, "Yuletide Dinner", "Sit down to the big holiday dinner with your family.");
        if (d.presents) dis(1, "Presents", "Presents", "Every present has been opened."); else btn(1, "Presents", xmasPresents, "Presents", "Help the kids open their presents.");
        var sc = stuffers(), cc = carolers();
        if (d.stuffing) dis(2, "Stuffing!", "Stuffing Contest", "The stuffing contest is over.");
        else if (!sc.length && !hasCock()) dis(2, "Stuffing!", "Stuffing Contest", "Nobody here can enter the stuffing contest (it’s for the guys and futas).");
        else btn(2, "Stuffing!", xmasStuffing, "Stuffing-Eating Contest", "Two hours of the men and futas trying to out-eat each other." + (hasCock() ? " You can join in." : ""));
        if (d.carols) dis(3, "Carols", "Carol Contest", "The caroling is over.");
        else if (!cc.length && !steeleCarols()) dis(3, "Carols", "Carol Contest", "Nobody here can enter the carol contest.");
        else btn(3, "Carols", xmasCarols, "Carol Singing Contest", "Two hours of carols." + (steeleCarols() ? " You can join in." : ""));
        if (g.lovers.length) btn(4, "Give Gifts", function () { giftMenu(0); }, "Give Gifts", "Give your paramours presents from your own bags.");
        else dis(4, "Give Gifts", "Give Gifts", "None of your lovers are here.");
        btn(14, "Fireside", xmasEnd, "Fireside", "Settle down by the fire with the kids and let the night wind down. This ends the party.");
    }
    function xmasDinner() {
        party.done.dinner = 1;
        clear(); xmasHeader();
        var g = party.g, T = kidTitle();
        var L = [
            "The server bots roll out the Yuletide dinner on long tables pushed together down the middle of the room, and it’s enough food to feed a small army. A huge roast bird sits glistening at one end, a honey-glazed ham at the other, and between them run bowls of buttery mashed potatoes, gravy boats, roasted carrots and parsnips, green beans, cranberry sauce, sweet potatoes topped with toasted marshmallows, warm bread rolls and a whole tray of Yorkshire puddings. A silver tureen of stuffing is being very conspicuously saved for later.",
            kk("The babies get a row of high chairs pulled right up to the big table, so everyone is eating together. You end up with one of them in your lap who wants to gum on your bread roll and nothing else, and somewhere down the table you hear ", "The kids get their own little tables pushed right up against the big one, so everyone is eating together. You end up with a toddler in your lap who wants to eat off your plate and nothing else, and somewhere down the table you hear ") + (g.lovers.length ? nameOf(pick(g.lovers.filter(function (x) { return typeof x === "string"; }))) : "Briget") + " trying to explain to a very serious " + kk("baby", "toddler", "five-year-old") + " that no, gravy is not a drink.",
            "Briget stands to carve, and there’s a little cheer when the first slice comes off. The adults pass dishes up and down the table and swap stories about the kids: first words, first steps, who bit who at nap time. " + kk("The babies, for their part, babble along loudly, as if they have stories of their own to tell. Maybe they do.", "The kids, for their part, swap stories about you, most of them wildly exaggerated. Apparently you once fought a whole pirate fleet with one hand. You don’t correct them."),
            kk("There’s eggnog for the grown-ups and warm bottles for the babies, and at least three of them are now wearing milk mustaches. Briget raises her glass. " + q("To " + T + ", for coming home for Christmas!") + " The whole room raises their cups.", "There’s eggnog for the grown-ups and hot cocoa with tiny marshmallows for the kids, and at least three of the kids are now wearing cocoa mustaches with great pride. Somebody starts a toast. " + q("To " + T + ", for coming home for Christmas!") + " says one of the older kids, and the whole room raises their cups."),
            "Dessert is a flaming Christmas pudding that Briget lights with real ceremony, which gets " + kk("a room full of wide baby eyes", "an " + q("Ooooh") + " from every kid in the room") + ", followed by gingerbread people, mince pies, a yule log cake rolled with chocolate cream, and a plate of sugar cookies " + kk("the staff decorated, each one stamped with a tiny frosting handprint", "the kids decorated themselves, with more sprinkles than cookie") + ".",
            "By the end of it you’re pleasantly full, a little sticky from " + kk("baby", "cocoa-covered") + " hugs, and completely content." + (stuffed() ? " Considering you were already full of home cooking before you walked in, that’s saying something." : "")
        ];
        out(paras(L));
        wait(60);
        xmasMenu();
    }
    function xmasPresents() {
        party.done.presents = 1;
        clear(); xmasHeader();
        var groups = kidGroups(), T = kidTitle();
        var baby = kk(true, false);
        var L = [baby ? "Finally Briget gives the nod, and the staff bring the babies over to the mountain of presents under the tree. The babies don’t really understand presents yet, but they understand crinkly paper very well, and soon the cafeteria fills with the sound of it." : "The kids have been eyeing the mountain of presents under the tree all night, and finally Briget gives the nod. There’s a rush of small feet, and then the cafeteria fills with the sound of tearing paper."];
        L.push(baby ? "You sit cross-legged on the floor by the tree and help, which mostly means tearing the first strip of paper so they can grab it, rescuing bows before they get eaten, and getting buried in crumpled wrapping paper. Every few seconds a baby holds something up to you and babbles very seriously about it." : "You sit cross-legged on the floor by the tree and help, which mostly means holding things, untying the tight knots, reading the name tags out loud for the ones who can’t read yet, and getting buried in crumpled wrapping paper. Every few seconds somebody holds something up for you to see. " + q(T + ", look! LOOK!"));
        if (groups.length) {
            // Each group gets a different present, so two groups never read the same.
            var MANY = [
                " tear into theirs together and come up with a toy starship each and a shared box of holo-blocks, which they immediately turn into a space station",
                " get matching sweaters with their names knitted on and pull them on right over the sweaters they’re already wearing",
                " find a toy cargo ship big enough to sit in, and spend the next ten minutes arguing over who gets to be captain",
                " unwrap a set of walkie-talkies and scatter to opposite corners of the room to test them, shouting loud enough that they don’t need them",
                " get a giant box of art supplies and have a mural half-started on a roll of paper before anyone can find the tape"
            ], ONE = [
                " tears into a plush ausar almost as big as they are and won’t let go of it",
                " gets a set of glow-in-the-dark star stickers and asks if you’ll put them on the ceiling above their bed",
                " unwraps a little toy codex that beeps and talks, and immediately starts scanning everyone",
                " gets a wind-up drone that buzzes in circles around the tree, and chases it with a delighted shriek",
                " opens a picture book about the stars and climbs into your lap so you can read the first page right now"
            ];
            if (baby) {
                MANY = [
                    " get soft plush starships each and immediately try to chew on the wings",
                    " get matching sweaters with their names knitted on, which the staff wrestle them into one wriggling arm at a time",
                    " get a set of stacking rings and knock the tower over with enormous joy every time you build it",
                    " get jingle-bell rattles and make the most of them",
                    " get a crinkly cloth book each and are much more interested in the crinkle than the pictures"
                ];
                ONE = [
                    " gets a plush ausar almost as big as they are and falls asleep on it",
                    " gets a jingle-bell rattle and shakes it at you with a gummy grin",
                    " gets a soft plush starship and tries to fit the whole thing in their mouth",
                    " gets a little knitted hat with ears and refuses to let anyone take it off",
                    " gets a crinkly cloth book and grabs your finger to turn the pages with you"
                ];
            }
            var off = R(5);
            var bits = groups.slice(0, 5).map(function (gr, i) {
                return groupSubj(gr) + (gr.n > 1 ? MANY : ONE)[(off + i) % 5];
            });
            L.push(cap(bits[0]) + "." + bits.slice(1).map(function (b, i) { return " " + ["Meanwhile, ", "Over by the fire, ", "Next to you, ", "Behind the tree, "][i % 4] + b + "."; }).join(""));
        }
        L.push("The littlest ones are more interested in the boxes and the paper than whatever came in them, which is exactly how it should be. One of them falls asleep inside an empty box with a bow stuck to their head, and nobody has the heart to move them.");
        var title = theyMode() ? "CAPTAIN" : P(function () { return pc.mf("DAD", "MOM"); }, "CAPTAIN");
        L.push(baby ? "When the last present is open, Briget hands you one more: a card made of heavy paper, covered in tiny painted handprints and footprints in every color, one for each of your babies. Across the top, in Briget’s neat writing, it says <b>OUR " + title + "</b>. You hold it for a long moment, then tuck it away somewhere very safe."
            : "When the last present is open, there’s a little gift left under the tree with your name on it in crayon. Inside is a drawing: you, a tall stick figure in a starship, with a whole row of smaller stick figures holding hands with you. Across the top, in big letters, it says <b>OUR " + title + "</b>. You fold it very carefully and tuck it away somewhere safe.");
        out(paras(L));
        wait(45);
        xmasMenu();
    }

    /* ---------- Contests ---------- */
    function everyone() { return party ? party.g.present.concat(party.g.visitors) : []; }
    function stuffers() { return everyone().filter(function (id) { return cocked(genderOf(id)); }); }
    function carolers() { return everyone().filter(function (id) { return carolGen(genderOf(id)); }); }
    function steeleCarols() { return hasVag() && fem() > 61; }
    function stuffChance() { return stuffed() ? 40 : 60; }
    // How tired Steele is, from the game's own soreness: Sore 1, Very Sore 2, Worn Out 3.
    function tiredLevel() {
        return P(function () {
            if (pc.hasStatusEffect("Worn Out")) return 3;
            if (pc.hasStatusEffect("Very Sore")) return 2;
            if (pc.hasStatusEffect("Sore")) return 1;
            return 0;
        }, 0);
    }
    function cornChance() { return [60, 50, 40, 30][tiredLevel()]; }

    // One contest, two hours. o: { flag, header, join, others, chance, fill, intro(names), steeleWin(o), steeleLose(w), plain(w), done }
    function runContest(o) {
        clear(); o.header();
        var names = o.others.map(nameOf);
        // A contest needs at least two in it: fill in with nursery staff when there aren't enough.
        var field = names.length >= 2 || (o.join && names.length) ? names : names.concat(o.fill);
        var L = [o.intro(field, o.join)];
        var winner;
        if (o.join) {
            var won = R(100) < o.chance;
            if (won) { L.push(o.steeleWin(field)); bump(o.flag); winner = "you"; }
            else { winner = names.length ? pick(names) : o.fillWinner; L.push(o.steeleLose(winner)); }
        } else {
            winner = names.length ? pick(names) : o.fillWinner;
            L.push(o.plain(winner));
        }
        out(paras(L));
        wait(120);
        o.done();
        return winner;
    }
    function joinOrWatch(title, text, joinLabel, watchLabel, fn) {
        clear(); if (party.kind === "xmas") xmasHeader(); else harvestHeader();
        out(text);
        btn(0, joinLabel, function () { fn(true); }, title, "Get in there yourself.");
        btn(1, watchLabel, function () { fn(false); }, title, "Watch and cheer from the sidelines.");
        btn(14, "Back", party.kind === "xmas" ? xmasMenu : harvestMenu);
    }

    function xmasStuffing() {
        var others = stuffers();
        var pitch = "Briget sets the silver tureen of stuffing in the middle of a cleared table, along with a stack of bowls and a ladle, and the server bots start dragging chairs into a line. " + q("The stuffing-eating contest!") + " she announces. " + q("Gentlemen and futas only, two hours on the clock, and " + kk("the staff are keeping score", "the kids are the judges") + ". Whoever eats the most wins the Golden Gravy Boat.") +
            "\n\n" + (others.length ? list(others.map(nameOf)) + (others.length === 1 ? " is" : " are") + " already pulling up a chair." : "So far nobody has stepped up.") +
            (stuffed() ? "\n\nYou can still feel the home cooking from earlier sitting heavy in your stomach. Joining in might be a bit of a struggle." : "");
        if (!hasCock()) { stuffRun(false); return; }
        joinOrWatch("Stuffing Contest", pitch, "Join In", "Cheer", stuffRun);
    }
    function stuffRun(join) {
        party.done.stuffing = 1;
        runContest({
            flag: "TN_NH_STUFF_WINS", header: xmasHeader, join: join, others: stuffers(), chance: stuffChance(),
            fill: ["a couple of the nursery’s security guards", "a very determined maintenance tech"], fillWinner: "one of the security guards",
            intro: function (field, j) {
                return "The chairs fill up" + (j ? ", with you right in the middle of the line" : "") + ": " + list(field) + ". " + kk("The nursery staff keep score on napkins, and the babies watch from their bouncers with wide, fascinated eyes.", "The kids crowd around the table with scorecards they made out of napkins, and one of the older ones is in charge of the timer, which they take extremely seriously.") + " " + q("Ready... set... STUFF!") +
                    "\n\nThe first hour is all bravado: big spoonfuls, trash talk, " + (j ? "you and " : "") + "the contestants grinning at each other across the table while " + kk("the staff chant names and the babies squeal along", "the kids chant names") + ". The second hour gets quiet and grim. Belts get loosened. Somebody switches to tiny bites. The tureen gets refilled twice, and every time a contestant pushes a bowl away " + kk("the staff let out a huge groan of sympathy, and the babies copy them.", "the kids let out a huge groan of sympathy.") + "";
            },
            steeleWin: function () {
                return (stuffed() ? "You were already full before this started, and you are not sure how you pulled it off. " : "") + "When the timer finally goes off, you’re the last one still eating, slowly working through one more spoonful while everyone else is slumped in their chairs. " + kk("The babies shriek along with the cheering without the faintest idea why, and Briget puts the Golden Gravy Boat", "The kids go wild. One of them climbs up on the table to put the Golden Gravy Boat") + " (a gravy boat spray-painted gold, with glitter) into your hands, and you hold it up over your head to a roar of cheers.\n\nYou’re going to need to lie down. Possibly for a week. It was worth it.";
            },
            steeleLose: function (w) {
                return (stuffed() ? "All the home cooking from earlier catches up with you about forty minutes in. You hang on as long as you can, but " : "You give it everything you’ve got, but ") + w + " just keeps going, spoonful after steady spoonful, until you finally have to push your bowl away and admit defeat. " + kk("Briget hands " + w + " the Golden Gravy Boat (a gravy boat spray-painted gold, with glitter) to huge cheers, and one of your babies, plopped in your lap, pats your very full stomach with a sticky little hand.", "The kids hand " + w + " the Golden Gravy Boat (a gravy boat spray-painted gold, with glitter) to huge cheers, and one of your own kids pats your very full stomach sympathetically. " + q("You did good, " + kidTitle() + ". You did really good."));
            },
            plain: function (w) {
                return "You cheer from the sidelines with " + kk("a baby on your hip", "a kid on your shoulders") + ". In the end it’s " + w + " who outlasts everyone, still calmly eating when the timer runs out, and " + kk("Briget crowns", "the kids crown") + " them with the Golden Gravy Boat (a gravy boat spray-painted gold, with glitter) to thunderous applause.";
            },
            done: xmasMenu
        });
    }

    function xmasCarols() {
        var others = carolers();
        var pitch = kk("Briget hands out song sheets and dims", "The older kids hand out song sheets they’ve printed themselves, a few of them misspelled in very charming ways, and Briget dims") + " the lights so the fireplace glows warmer. " + q("And now, the carol singing contest! Two hours, as many carols as you like, " + kk("and the winner is whoever gets the babies giggling loudest.", "and the kids pick the winner by how loud they cheer.") + "") +
            "\n\n" + (others.length ? list(others.map(nameOf)) + (others.length === 1 ? " is" : " are") + " already gathering by the tree, warming up." : "So far nobody has stepped up.");
        if (!steeleCarols()) { carolRun(false); return; }
        joinOrWatch("Carol Contest", pitch, "Join In", "Listen", carolRun);
    }
    function carolRun(join) {
        party.done.carols = 1;
        runContest({
            flag: "TN_NH_CAROL_WINS", header: xmasHeader, join: join, others: carolers(), chance: 50,
            fill: ["two of the nursery staff", "one of the night nurses, who has a surprisingly big voice"], fillWinner: "one of the nursery staff",
            intro: function (field, j) {
                return "The singers line up in front of the tree" + (j ? ", you among them" : "") + ": " + list(field) + ". They take turns, and then trade off, and then sing together, working through every carol on the sheet: " + pick(["Silent Night", "Deck the Halls", "Jingle Bells"]) + ", " + pick(["O Holy Night", "Hark! The Herald Angels Sing", "The First Noel"]) + ", " + pick(["Let It Snow", "Winter Wonderland", "Rudolph the Red-Nosed Reindeer"]) + " (with " + kk("the staff", "the kids") + " shouting every extra line), and a dozen more." +
                    "\n\n" + kk("The babies bounce in laps and coo along, and a few of them try very hard to clap. Somebody hits a high note that rattles the baubles on the tree. One by one the littlest ones fall asleep somewhere in the second hour, warm and heavy in whoever’s arms they’re in.", "The kids sit in a big half-circle on the floor, swaying, clapping along, and singing the parts they know, which is mostly " + q("fa la la") + ". Somebody hits a high note that rattles the baubles on the tree. The littlest ones start falling asleep against each other somewhere in the second hour, cocoa mugs still in their hands.");
            },
            steeleWin: function () {
                return kk("When it’s time to judge, Briget walks down the line with a baby on her hip, and it’s your verse that gets the biggest, gummiest belly laugh out of every baby in the room. You’ve won. Briget plops", "When it’s time to judge, Briget points at each singer in turn, and the kids cheer. They cheer for everyone, loudly, but when she points at you the noise nearly shakes the garlands down. You’ve won. One of your kids runs up and plops") + " a crown of tinsel on your head, and you sing one last verse of " + q("We Wish You a Merry Christmas") + " for an encore while the whole room joins in.";
            },
            steeleLose: function (w) {
                return kk("When it’s time to judge, it’s close, but " + w + " gets the biggest giggles out of the babies, and Briget crowns them with a ring of tinsel. A baby in your lap grabs your nose as a consolation prize, which honestly feels like winning anyway.", "When it’s time to judge, Briget points at each singer in turn and the kids cheer for every one of them. It’s close, but " + w + " gets the loudest cheer of the night, and one of the kids crowns them with a ring of tinsel. You get a very enthusiastic consolation hug from three different kids at once, which honestly feels like winning anyway.");
            },
            plain: function (w) {
                return "You listen from the floor with " + kk("babies", "kids") + " piled in your lap, singing along with the parts you know. When Briget " + kk("checks which singer gets the most giggles", "asks the kids to cheer for their favorite") + ", " + w + " gets the loudest cheer of the night and a crown of tinsel to go with it.";
            },
            done: xmasMenu
        });
    }

    /* ---------- Gifts for your paramours ---------- */
    function G(k) { return P(function () { return GLOBAL[k]; }, undefined); }
    function femmeTypes() { return [G("SEXTOY"), G("GEM"), G("ACCESSORY"), G("PIERCING")].filter(function (x) { return x !== undefined; }); }
    function gearTypes() { return [G("MELEE_WEAPON"), G("RANGED_WEAPON"), G("ARMOR"), G("SHIELD")].filter(function (x) { return x !== undefined; }); }
    function giftTypes(id) { return gearGen(genderOf(id)) ? femmeTypes().concat(gearTypes()) : femmeTypes(); }
    function bag() {
        var s = P(function () { return pc.inventory.storage; }, null);
        var a = [];
        if (s) for (var i = 0; i < s.length; i++) { var it = s[i]; if (it && P(function () { return it.quantity > 0 && it.getClassName() !== "EmptySlot"; }, false)) a.push(it); }
        return a;
    }
    function giftsFor(id) { var T = giftTypes(id); return bag().filter(function (it) { return T.indexOf(it.type) >= 0; }); }
    function itemName(it) { return P(function () { return it.longName; }, "") || P(function () { return it.shortName; }, "gift"); }
    function giftLog() { var r = f("TN_NH_GIFTS"); if (!r) return {}; try { var o = JSON.parse(r); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
    function logGift(id, name) {
        var o = giftLog(); if (!o[id]) o[id] = [];
        o[id].push(name); if (o[id].length > 20) o[id] = o[id].slice(-20);
        setF("TN_NH_GIFTS", JSON.stringify(o));
    }
    function cpOn() { return P(function () { return !!window.tnCrewParty && typeof window.tnCrewParty.giveItem === "function" && (!window.isModEnabled || window.isModEnabled("tn-crew-party") !== false); }, false); }
    function gearSlotFor(id, it) {
        var CP = window.tnCrewParty;
        var slots = P(function () { return CP.gearSlots(id); }, []).filter(function (s) { return G(s.type) === it.type; });
        if (!slots.length) return null;
        var gear = P(function () { return CP.fol(id).gear || {}; }, {});
        return slots.filter(function (s) { return !gear[s.key]; })[0] || slots[0];
    }

    var giftPage = 0;
    function giftMenu(page) {
        giftPage = page || 0;
        clear(); if (party.kind === "xmas") xmasHeader(); else harvestHeader();
        var who = party.g.lovers;
        out("You slip off to where you stashed your bags and look over what you’ve got. Who gets a present from you?");
        var log = giftLog();
        var shown = who.slice(giftPage * 12, giftPage * 12 + 12);
        shown.forEach(function (id, i) {
            var n = giftsFor(id).length, nm = nameOf(id), had = (log[id] || []).length;
            if (n) btn(i, nm, function () { itemMenu(id, 0); }, nm, "Give " + nm + " something from your bags (" + n + " thing" + (n === 1 ? "" : "s") + " would suit them)." + (had ? " You’ve given them " + had + " gift" + (had === 1 ? "" : "s") + " so far." : ""));
            else dis(i, nm, nm, "You don’t have anything in your bags that would suit " + nm + ".");
        });
        if (who.length > 12) btn(12, "More", function () { giftMenu((giftPage + 1) % Math.ceil(who.length / 12)); });
        btn(14, "Back", party.kind === "xmas" ? xmasMenu : harvestMenu);
    }
    function itemMenu(id, page) {
        clear(); if (party.kind === "xmas") xmasHeader(); else harvestHeader();
        var items = giftsFor(id), nm = nameOf(id);
        out("What do you give " + nm + "?" + (gearGen(genderOf(id)) ? "" : " (Weapons, armor and shield belts are for the guys and maleherms; for " + nm + " it’s toys, gems, jewelry and piercings.)"));
        var shown = items.slice(page * 12, page * 12 + 12);
        shown.forEach(function (it, i) { btn(i, cap(P(function () { return it.shortName; }, "Gift")), function () { giveGift(id, it); }, cap(itemName(it)), P(function () { return it.tooltip; }, "")); });
        if (items.length > 12) btn(12, "More", function () { itemMenu(id, (page + 1) % Math.ceil(items.length / 12)); });
        btn(14, "Back", function () { giftMenu(giftPage); });
    }
    function giveGift(id, it) {
        clear(); if (party.kind === "xmas") xmasHeader(); else harvestHeader();
        var nm = nameOf(id), name = itemName(it), t = it.type, L = [];
        var gearKinds = gearTypes().concat([G("ACCESSORY")]);
        var equipped = false, given = false;
        if (gearKinds.indexOf(t) >= 0 && CP_ROSTER.indexOf(id) >= 0 && isCrew(id) && cpOn()) {
            var slot = gearSlotFor(id, it);
            if (slot) {
                var msg = P(function () { return window.tnCrewParty.giveItem(id, slot, it); }, "");
                if (/^You hand/.test(msg)) {
                    equipped = given = true;
                    L.push("You hand " + nm + " a box wrapped in shiny paper. Inside is your " + name + ". " + nm + " turns it over in " + hisHer(id) + " hands, grinning, and puts it on right away.");
                    L.push(q("This is going with me next time we get into trouble,") + " " + nm + " says, and means it.");
                    L.push("<b>" + nm + " now has your " + name + " in " + hisHer(id) + " " + slot.label + " slot (Crew Party) and will use it in fights.</b>");
                } else if (msg) {
                    L.push(msg);
                }
            }
        }
        if (!equipped && !L.length) {
            P(function () { pc.inventory.removeItemByRef(it, 1); });
            given = true;
            if (t === G("SEXTOY")) {
                L.push("This one isn’t for little eyes, so you wait until the kids are busy with the tree and pull " + nm + " out into the corridor. The plain-wrapped package gets a curious look, then a peek inside, and then " + nm + " goes pink to the ears and tucks your " + name + " away out of sight. " + q("You’re terrible,") + " " + nm + " whispers, delighted, and kisses you before slipping back into the party like nothing happened.");
            } else if (t === G("GEM")) {
                L.push("You press a little velvet pouch into " + nm + "’s hand. Inside, your " + name + " catches the light of the fireplace and scatters it everywhere. " + nm + " holds it up and just looks at it for a long moment. " + q("It’s beautiful. Thank you."));
            } else if (t === G("PIERCING")) {
                L.push("You give " + nm + " a tiny box with your " + name + " nestled inside. " + nm + " laughs and holds it up to " + hisHer(id) + " ear, then somewhere else, considering. " + q("I know exactly where this is going. Later, though."));
            } else if (t === G("ACCESSORY")) {
                L.push("You fasten your " + name + " on " + nm + " yourself, fingers brushing warm skin. " + nm + " admires it in the reflection of a glass bauble and doesn’t stop smiling for the rest of the night.");
            } else {
                L.push("You hand " + nm + " your " + name + ", wrapped as neatly as you could manage, and " + nm + " lights up and promises to put it to good use.");
            }
        }
        if (given) logGift(id, name);
        out(paras(L));
        btn(0, "Next", function () { giftMenu(giftPage); });
    }

    function xmasEnd() {
        clear(); xmasHeader();
        var T = kidTitle(), g = party.g;
        var L = [
            "It gets late the way it always does at a good party: slowly, then all at once. The server bots start clearing plates, somebody turns the lights down, and " + kk("the staff bring the babies over to the fireplace, bundled up in their new blankets.", "the kids drift toward the fireplace one by one, dragging their new toys and blankets with them."),
            kk("You settle down on the rug in front of the holo-fire with a baby on your chest, another in the crook of each arm, and a few more on the blankets around you, warm and heavy and smelling of milk and gingerbread crumbs. The fire crackles. The heat is just right.", "You settle down on the rug in front of the holo-fire and almost immediately disappear under children. One curls up against your side, one claims your lap, and a couple more pile on wherever there’s room, warm and heavy and smelling of cocoa and gingerbread. The fire crackles. The heat is just right."),
            (g.lovers.length ? list(g.lovers.slice(0, 4).map(nameOf)) + (g.lovers.length > 4 ? " and the others" : "") + (g.lovers.length === 1 ? " settles" : " settle") + " in around you, sharing blankets and leftover cookies and quiet conversation, " : "The other parents settle in around you, ") + "and for a while nobody says much of anything. It doesn’t need saying.",
            kk("The baby on your chest lets out a tiny, contented sigh and settles deeper into sleep. Their first Christmas. You tell them, very quietly, that it was the best one you’ve ever had, and you mean it.", "One of the older kids, half asleep, mumbles into your shoulder. " + q("This was the best Christmas ever, " + T + ".") + " You tell them it was yours too, and you mean it."),
            "Eventually Briget and the nurses come around to carry the sleeping ones off to bed, a few at a time. You help, tucking blankets under small chins and setting " + kk("a stocking at the foot of each crib", "stockings full of candy at the foot of each bed") + ", until the cafeteria is quiet and the fire is the only light left. Merry Christmas, Captain."
        ];
        out(paras(L));
        wait(60);
        party = null;
        P(function () { clearMenu(); });
        btn(0, "Next", function () { P(function () { mainGameMenu(); }); });
    }

    /* ---------- Harvest feast at the Royal Nursery on Mhen'ga ---------- */
    function harvestHeader() { P(function () { showName("HARVEST\nFEAST"); }); P(function () { showBust("ESTALLIA"); }); P(function () { author("Claude"); }); }
    function myrBreakdown() {
        var by = [0, 0, 0, 0, 0, 0];
        myrClutches().forEach(function (x) { var st = Math.max(0, Math.min(5, myrStage(x))); by[st] += (x.s || 0) + (x.d || 0) + (x.y || 0) + (x.l || 0) + (x.h || 0) + (x.v || 0); });
        var bits = [];
        if (by[5]) bits.push(numWord(by[5]) + " grown farm hand" + (by[5] === 1 ? "" : "s") + " from the fields");
        if (by[4]) bits.push(numWord(by[4]) + " big kid" + (by[4] === 1 ? "" : "s"));
        if (by[3]) bits.push(numWord(by[3]) + " small kid" + (by[3] === 1 ? "" : "s"));
        if (by[2]) bits.push(numWord(by[2]) + " little one" + (by[2] === 1 ? "" : "s") + " toddling about");
        if (by[1]) bits.push(numWord(by[1]) + " hatchling" + (by[1] === 1 ? "" : "s") + " in the nursemaids’ arms");
        var oldest = 0; for (var i = 5; i >= 0; i--) if (by[i]) { oldest = i; break; }
        return { text: list(bits), eggs: by[0], walking: by[2] + by[3] + by[4] + by[5], talking: by[3] + by[4] + by[5], any: by[1] + by[2] + by[3] + by[4] + by[5], oldest: oldest };
    }
    function inFields() { return P(function () { var l = getCurrentLocation(); return l === "GOLD MYR FIELDS" || l === "GOLD MYR FARMHOUSE"; }, false); }
    function harvestIntro(b, T) {
        var there = inFields() ? " Then you look past them and see what they’ve done to the Brood Fields." : " They lead you out to the Brood Fields.";
        if (b.oldest >= 3)
            return "A pair of your daughters catch you before you’ve gone two steps, one by each hand, and start tugging. " + q(T + "! " + T + ", come on, it’s the feast, you have to come, Mother said!") + " There’s no arguing with them." +
                (inFields() ? " They pull you around the farmhouse, and then you see what they’ve done to the Brood Fields." : " They drag you down the ramp, out through the throne room and into the Brood Fields.");
        if (b.oldest === 2)
            return "One of the nursemaids is waiting for you with a toddler on her hip, one of your daughters, who sees you, squeals, and reaches out with all four little arms until you take her. " + q("The queen asks for you, " + T + ",") + " the nursemaid says with a smile. " + q("It is the feast. The little ones have been waiting all morning.") + there;
        return "One of Estallia’s handmaidens finds you and bows. " + q("Her Majesty asks that you join the colony, " + T + ". It is the feast, and you are family.") + there;
    }
    function harvestStart(how) {
        newParty("harvest", how || "proc");
        setF("TN_NH_HARV_SEEN", harvestYear());
        clear(); harvestHeader();
        var g = party.g, b = myrBreakdown(), T = kidTitle();
        var L = [
            harvestIntro(b, T),
            "The colony has turned the fields into a harvest festival. Long wooden tables run right down between the rows, covered in woven cloths and piled with the season’s harvest: baskets of sweet tubers, ropes of drying peppers, honey-ferns bundled like bouquets, gourds as big as a myr’s head and bowls of bright jungle berries. Lanterns of golden wax hang on poles over the tables, and the whole place smells of roasting roots, fresh bread and honey.",
            "Queen Estallia presides from the head of the longest table, wearing a crown woven from grain stalks and fern fronds instead of her usual gold. She rises when she sees you. " + q("Ah, there you are. Your people have a festival at this time of year, I am told, for giving thanks for a good harvest. Thanksgiving, yes? It seemed a fine tradition for a hive that eats because its children work the fields. So, this year, we give thanks together.")
        ];
        if (b.any) L.push("Your kids are everywhere: " + b.text + ", all of them in little harvest wreaths, all of them " + (b.walking ? "running between the tables helping to carry things that are too heavy for them" : "being passed from lap to lap") + "." + (b.eggs ? " Even the eggs still in the racks get to come: a nursemaid brings " + (b.eggs === 1 ? "the one warm egg" : "all " + numWord(b.eggs) + " warm eggs") + " down in a blanketed basket, so they can be at the feast too." : ""));
        else L.push("Your clutch is still in the egg racks, but the nursemaids have carried the racks down in warming baskets and set them in a place of honor right beside the queen. Your daughters will be at the feast in spirit, if not in fact.");
        var crewP = g.crewParents.filter(function (id) { return g.followers.indexOf(id) < 0; });
        if (crewP.length) L.push(list(crewP.map(nameOf)) + (crewP.length === 1 ? " is" : " are") + " already here, sleeves rolled up, helping the farm hands haul baskets. " + (crewP.indexOf("DANE") >= 0 ? "Dane has a kid on each shoulder and another hanging off one of his lower arms. " : "") + (crewP.indexOf("SYRI") >= 0 ? "Syri waves a drumstick at you from across the field. " : ""));
        var fb = followersBlock(g, false); if (fb) L.push(fb.replace(/Flanking you, (.+?) both stop short\./, "Flanking you, $1 both stop at the edge of the field and stare."));
        var cb = callerBlock(g); if (cb) L.push(cb.replace("through the nursery doors, shaking off the cold of the station’s corridors", "out of the jungle to the fields, brushing off leaves"));
        L.push("Estallia lifts a wooden cup. " + q("Eat, drink, and be glad. There is enough for everyone, and more."));
        out(paras(L));
        harvestMenu();
    }
    function harvestMenu() {
        P(function () { clearMenu(); });
        var d = party.done;
        if (d.harvest) dis(0, "Harvest", "Harvest", "The last baskets are in."); else btn(0, "Harvest", harvestPick, "Bring in the Harvest", "Help the kids bring in the last of the harvest.");
        if (d.feast) dis(1, "Feast", "Feast", "You couldn’t eat another bite."); else btn(1, "Feast", harvestFeast, "Harvest Feast", "Sit down to the feast.");
        if (d.corn) dis(3, "Corn Shucking", "Corn Shucking Contest", "The corn shucking is over.");
        else btn(3, "Corn Shucking", harvestCorn, "Corn Shucking Contest", "Two hours at the corn piles. Whoever has the most shucked ears at the end wins. Anyone can enter.");
        if (d.pie) dis(2, "Pie Contest", "Pie-Eating Contest", "The pie contest is over."); else btn(2, "Pie Contest", harvestPie, "Pie-Eating Contest", "Two hours of honey-berry pie. Anyone can enter.");
        btn(14, "Give Thanks", harvestEnd, "Give Thanks", "Join the thanks circle as the sun goes down. This ends the feast.");
    }
    function harvestPick() {
        party.done.harvest = 1;
        clear(); harvestHeader();
        var T = kidTitle(), b = myrBreakdown();
        var L = [
            "There’s one row of sweet tubers still in the ground, saved on purpose, and the farm hands hand you a digging fork and a basket. " + q("The last row is for family,") + " one of the older ones explains. " + q("For luck."),
            (b.talking ? "Your daughters swarm the row with you. The big ones dig with proper little tools, the small ones pull tubers out with both hands and fall over backwards when they come loose, and the littlest ones mostly sit in the dirt and hand you things, very seriously, one at a time. Every tuber that comes up gets held up for you to admire. " + q(T + ", look how big this one is!") :
             b.walking ? "Your little ones toddle down the row after you. They can’t dig yet, but they can pat the dirt very hard, and every time a tuber comes up they shriek with delight and try to hug it. One of them sits down in your basket and refuses to leave, so she gets carried back along with the harvest." : "The nursemaids bring the hatchlings out in a basket and set them at the end of the row so they can watch, and the farm hands show you how to ease each tuber loose without bruising it."),
            "It’s warm, honest work. The sun is low and golden, the soil is soft and smells sweet, and by the time the basket is full you have dirt to your elbows and a small myr asleep on your back, arms around your neck.",
            "When the last tuber is in, the whole field cheers and the basket is carried up to the head table in a little procession, your kids marching in front of it like a royal guard."
        ];
        out(paras(L));
        wait(60);
        harvestMenu();
    }
    function harvestFeast() {
        party.done.feast = 1;
        clear(); harvestHeader();
        var b = myrBreakdown();
        var L = [
            "The feast is the hive’s idea of Thanksgiving, and it’s magnificent. There are whole roasted tubers glazed in honey until they crack, a stuffed jungle fowl the size of a small dog, flatbreads still hot from the ovens, a stew of beans and peppers, bowls of mashed sweet-root with butter, and baskets of berries piled so high they keep rolling off onto the table. Instead of cranberry sauce there’s a tart red berry jam the myr make every fall, and instead of gravy there’s a thick, savory honey sauce that goes on absolutely everything.",
            (b.talking ? "The kids eat at the same tables as everyone else, kneeling on benches to reach" : b.any ? "Your little ones get passed down the table from lap to lap, gumming on soft bread" : "The basket of eggs sits on a cushion at the end of the table, where everyone can see it") + ", and Estallia insists that you sit at her right hand. She asks about Earth’s version of the holiday, and you do your best to explain pilgrims and parades and football, which she finds very funny.",
            "Up and down the tables, the farm hands, nursemaids and handmaidens pass dishes and trade stories about the harvest: the year the stream flooded, the year the berry vines went wild, the year one of the little ones fell asleep in a hay pile and the whole hive turned out to find her." + (b.talking ? " Your kids interrupt constantly to tell you about their own favorite rows." : " The nursemaids keep leaning over to tell you how your daughters are doing, in loving detail."),
            "Dessert is pie, of course: honey-berry pies with lattice crusts, a spiced tuber pie that tastes a lot like pumpkin, and little hand pies the farm children helped crimp themselves, with tiny fingerprints pressed into every edge. You eat far too much and don’t regret any of it." + (stuffed() ? " Especially considering how full you already were when you got here."
                : "")
        ];
        out(paras(L));
        wait(60);
        harvestMenu();
    }
    function harvestPie() {
        var others = everyone();
        var pitch = "A farm hand bangs a pot with a wooden spoon and the tables go quiet. " + q("Pie-eating contest! Two hours, honey-berry pies, no hands! The kids are judging!") + " Benches get dragged into a line, and a whole cart of pies rolls up behind them." +
            "\n\n" + (others.length ? list(others.map(nameOf)) + (others.length === 1 ? " is" : " are") + " already rolling up their sleeves." : "A handful of farm hands are already rolling up their sleeves.") +
            (stuffed() ? "\n\nYou can still feel the home cooking from earlier. Joining in might be a struggle." : "");
        joinOrWatch("Pie-Eating Contest", pitch, "Join In", "Cheer", pieRun);
    }
    function pieRun(join) {
        party.done.pie = 1;
        var kt = myrBreakdown().talking > 0;
        runContest({
            flag: "TN_NH_PIE_WINS", header: harvestHeader, join: join, others: everyone(), chance: stuffChance(),
            fill: ["three very confident farm hands", "a nursemaid who swears she’s done this before"], fillWinner: "one of the farm hands",
            intro: function (field, j) {
                return "The contestants line up" + (j ? ", you among them," : "") + " hands behind their backs: " + list(field) + ". " + (kt ? "Your kids stand" : "The hive’s older children stand") + " on the bench opposite with the score slates, and one of them shouts " + q("GO!") + " before anybody is quite ready." +
                    "\n\nThere’s berry juice everywhere within about thirty seconds. The first hour is loud and messy and full of laughing; the second hour is slow and determined, faces purple to the eyebrows, the crowd chanting names. The pie cart gets refilled twice.";
            },
            steeleWin: function () {
                return "When the last call comes, you’re the one still going, face buried in your last honey-berry pie while everyone else has given up. " + (kt ? "Your daughters scream themselves hoarse." : "The whole hive roars.") + " Estallia herself sets a crown of woven wheat on your sticky head, laughing. " + q("The champion of the harvest!");
            },
            steeleLose: function (w) {
                return (stuffed() ? "All the home cooking from earlier catches up with you halfway through, and " : "You give it everything, but ") + w + " just keeps going, steady and unstoppable, until you have to come up for air and concede. " + cap(w) + " gets the crown of woven wheat, and " + (kt ? "your kids wipe your face with a napkin and tell you that you were the best one anyway." : "a nursemaid hands you a napkin and tells you, very kindly, that you were the best one anyway.");
            },
            plain: function (w) {
                return "You cheer from the sidelines with a little one on your hip. " + cap(w) + " takes it in the end, the last face still in a pie, and Estallia crowns them with woven wheat to roaring applause.";
            },
            done: harvestMenu
        });
    }
    var TIRED_LINES = ["", "Your muscles are still a little sore from earlier. You might be slower than usual.", "You’re very sore from earlier, and your hands already ache just looking at the pile. You’ll be slow.", "You’re worn out from earlier. Your hands feel like lead, and you’ll be lucky to keep up at all."];
    function harvestCorn() {
        var pitch = "Down at the end of the fields, the farm hands have dumped the last of the corn harvest into a row of tall, rustling piles, one for each contestant, each with an empty basket beside it. A farm hand climbs up on a crate. " + q("Corn shucking contest! Two hours! Strip the husks and the silk clean, and whoever has the most ears in their basket at the end wins!") +
            "\n\n" + (everyone().length ? list(everyone().map(nameOf)) + (everyone().length === 1 ? " is" : " are") + " already picking out a pile." : "A handful of farm hands are already picking out their piles.") +
            (tiredLevel() ? "\n\n" + TIRED_LINES[tiredLevel()] : "");
        joinOrWatch("Corn Shucking Contest", pitch, "Join In", "Cheer", cornRun);
    }
    function cornRun(join) {
        party.done.corn = 1;
        var b = myrBreakdown(), kt = b.talking > 0, tl = tiredLevel();
        runContest({
            flag: "TN_NH_CORN_WINS", header: harvestHeader, join: join, others: everyone(), chance: cornChance(),
            fill: ["two farm hands who have clearly done this every year of their lives", "a nursemaid with very fast hands"], fillWinner: "one of the farm hands",
            intro: function (field, j) {
                return "Everyone takes a pile" + (j ? ", you included" : "") + ": " + list(field) + ". " + (kt ? "Your kids are the counters, one to a basket, slates in hand and deadly serious about it." : "The hive’s older children are the counters, one to a basket, with slates and chalk.") + " " + q("Ready... SHUCK!") +
                    "\n\nThe first hour is a blizzard of green husks and golden silk. Everyone gets the knack at a different speed: grab the ear, snap the stalk end, peel the husk back in two big pulls and strip the silk with your thumb. Corn silk ends up in everyone’s hair. " + (b.any && !kt ? "The littlest ones sit in a basket of loose husks nearby, happily throwing silk in the air." : "") +
                    "\n\nThe second hour is slower and quieter, hands sticky and aching, the piles shrinking and the baskets filling. The counters run up and down the line calling out numbers, and the crowd cheers every time a basket fills and a fresh one gets swapped in.";
            },
            steeleWin: function () {
                return (tl ? "You start slow, " + ["", "stiff and sore,", "aching all over,", "so tired your fingers barely want to close,"][tl] + " but you settle into a rhythm and just keep going. " : "You find a rhythm early and never lose it. ") + "When the farm hand bangs the pot to call time, the counters tally up, argue, and tally up again, and then " + (kt ? "your daughters scream your name: " : "the head counter shouts it out: ") + "you have the most ears in your basket by a clear margin. Estallia hangs a braided string of golden corn around your neck like a medal. " + q("The fastest hands in the hive!");
            },
            steeleLose: function (w) {
                return (tl ? ["", "Your sore arms slow you down in the second hour, and ", "Your aching hands slow you down more and more, and ", "You’re just too worn out to keep pace, and "][tl] : "You keep a good pace the whole way, but ") + w + " is faster, a steady blur of husks. When the counters tally up, " + w + " has the most ears in their basket and gets the braided string of golden corn, and " + (kt ? "your kids pick the silk out of your hair and tell you your basket was the prettiest one." : "a nursemaid hands you a cup of cool water and tells you it was a very respectable basket.");
            },
            plain: function (w) {
                return "You cheer from the sidelines, picking corn silk out of " + (b.any ? "a little one’s hair" : "your own hair") + ". When time is called and the counters tally up, " + w + " has the most ears in their basket, and Estallia hangs a braided string of golden corn around their neck to roaring applause.";
            },
            done: harvestMenu
        });
    }
    function harvestEnd() {
        clear(); harvestHeader();
        var T = kidTitle(), g = party.g, b = myrBreakdown();
        var L = [
            "As the sun goes down, the whole hive gathers at the edge of the fields in a big circle, myr and kids and guests all together, lanterns glowing overhead. It’s a new custom, Estallia explains, borrowed from yours: everyone says one thing they’re thankful for.",
            "It goes around the circle slowly. A farm hand is thankful for the rain. A nursemaid is thankful that nobody got stung this year. One of the " + (b.talking ? "little ones" : "farm hands’ children") + ", when it’s her turn, just holds up her harvest wreath and says " + q("this!") + " and everyone laughs.",
            (g.lovers.length ? list(g.lovers.slice(0, 4).map(nameOf)) + " each say something, and somehow all of it comes back around to you and the kids. " : "") + "When it’s your turn, you look at " + (b.talking ? "your daughters, sticky and sleepy and bright-eyed in the lantern light," : b.any ? "your little ones, drowsy in the nursemaids’ arms in the lantern light," : "the warm basket of eggs beside the queen,") + " and say the only thing there is to say.",
            "Estallia says she’s thankful for the bond between your people and hers, and for the children who will grow up knowing both. " + (b.talking ? "Then the kids drag you down onto the grass to watch the stars come out, and you stay until the last of them has fallen asleep on you. " + q("Thank you, " + T + ",") + " one of them mumbles, and drifts off." : b.any ? "Then the nursemaids settle your little ones in your lap on the grass, and you watch the stars come out together until every one of them is asleep." : "Then you sit on the grass beside the egg basket, one hand resting on the blanket, and watch the stars come out.")
        ];
        out(paras(L));
        wait(60);
        party = null;
        P(function () { clearMenu(); });
        btn(0, "Next", function () { P(function () { mainGameMenu(); }); });
    }

    /* ---------- When it happens ---------- */
    function rollToday(flag) {
        var k = dayKey();
        if (num(flag) === k) return false;
        setF(flag, k);
        return R(100) < settings.chance;
    }
    function xmasCan() { return modOn() && !!window.flags && settings.xmas && xmasSeason() && !xmasSeen() && tavrosKids() > 0; }
    function xmasButtonShows() { return modOn() && !!window.flags && settings.xmas && settings.button && buttonDays() && !xmasSeen() && tavrosKids() > 0; }
    function harvestCan() { return modOn() && !!window.flags && settings.harvest && harvestSeason() && !harvestSeen() && myrOpen() && myrClutches().length > 0; }
    function harvestButtonShows() { return modOn() && !!window.flags && settings.harvest && settings.button && harvestButtonDays() && !harvestSeen() && myrOpen() && myrClutches().length > 0; }

    var TAVROS = ["NURSERYC6", "NURSERYE4", "NURSERYE6", "NURSERYE8", "NURSERYE12", "NURSERYE14", "NURSERYG4", "NURSERYG6", "NURSERYG8", "NURSERYG12", "NURSERYG14",
        "NURSERYG16", "NURSERYG18", "NURSERYI6", "NURSERYI14", "NURSERYI16", "NURSERYI18", "NURSERYI20", "NURSERYK14", "NURSERYK16", "NURSERYK18"];
    // The food areas: the cafeteria, and the common area just north of Briget's desk in the foyer.
    var BUTTON_ROOMS = ["NURSERYG12", "NURSERYE12"];
    var MYR = ["GOLD MYR NURSERY", "GOLD MYR NURSERY STORES", "GOLD MYR FIELDS", "GOLD MYR FARMHOUSE"];

    function freeSlot() {
        for (var i = 0; i <= 13; i++) if (!P(function () { return window.hasButton(i); }, false)) return i;
        return -1;
    }
    function tavrosEnter(idx) {
        if (xmasCan() && rollToday("TN_NH_XMAS_ROLL")) { xmasStart("proc"); return true; }
        if (BUTTON_ROOMS.indexOf(idx) >= 0 && xmasButtonShows()) {
            var s = freeSlot();
            if (s >= 0) {
                out("\n\nSomeone has taped a paper sign to the wall in big crayon letters: <b>CHRISTMAS PARTY!</b> An arrow points the way, with a lopsided star drawn underneath.");
                btn(s, "Christmas Party!", function () { xmasStart("button"); }, "Christmas Party!", "Follow the arrow. Somebody’s been waiting for you.");
            }
        }
        return false;
    }
    function myrEnter(idx) {
        if (harvestCan() && rollToday("TN_NH_HARV_ROLL")) { harvestStart("proc"); return true; }
        // Nov 30 to Dec 3: a button in the Brood Fields for anyone who missed it.
        if (idx === "GOLD MYR FIELDS" && harvestButtonShows()) {
            var s = freeSlot();
            if (s >= 0) {
                out("\n\nThe far end of the fields is strung with garlands of dried peppers and grain, and someone has stood a hand-painted board at the end of the nearest row: <b>HARVEST PARTY!</b> in bright, careful letters, with a little myr handprint pressed in paint beneath it.");
                btn(s, "Harvest Party!", function () { harvestStart("button"); }, "Harvest Party!", "The colony’s harvest feast is waiting for you.");
            }
        }
        return false;
    }
    function findRoom(idx, names) {
        for (var i = 0; i < names.length; i++) {
            var r = P(function () { return typeof window.findRoomByName === "function" ? window.findRoomByName(names[i]) : null; }, null);
            if (r && r.index === idx) return r;
        }
        return null;
    }
    var depth = 0;
    function wrap(room, fn) {
        if (!room) return false;
        if (room.runOnEnter && room.runOnEnter[MARK]) return true;
        // Some nursery rooms have no enter function of their own; give them one that does nothing.
        var orig = typeof room.runOnEnter === "function" ? room.runOnEnter : function () { return false; }, idx = room.index;
        var w = function () {
            // If another mod wrapped this room after us and we wrapped it again, only the outermost copy acts.
            depth++;
            try {
                var r = orig.apply(this, arguments);
                if (r || depth > 1) return r;
                return P(function () { return fn(idx) === true; }, false) || r;
            } finally { depth--; }
        };
        w[MARK] = true; w.__tnOriginal = orig;
        room.runOnEnter = w;
        return true;
    }
    var hooked = { tavros: 0, myr: 0 };
    function hookRooms() {
        var t = 0, m = 0;
        TAVROS.forEach(function (idx) { if (wrap(findRoom(idx, [idx, "KALAS.TAVROS STATION." + idx]), tavrosEnter)) t++; });
        MYR.forEach(function (idx) { if (wrap(findRoom(idx, ["ARA ARA.MHEN’GA." + idx, idx]), myrEnter)) m++; });
        hooked.tavros = t; hooked.myr = m;
        return t > 0;
    }

    /* ---------- Settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk) { if (buf.length) { o += MK.text ? MK.text(buf.join("\n")) : "<p>" + buf.join("</p><p>") + "</p>"; buf = []; } o += x.mk; }
            else buf.push(x);
        });
        if (buf.length) o += MK.text ? MK.text(buf.join("\n")) : "<p>" + buf.join("</p><p>") + "</p>";
        return MK.page(o);
    }
    function onOff(v) { return v ? "on" : "off"; }
    function saveStatus() {
        if (!window.flags || !window.pc) return "";
        var bits = [];
        bits.push("Kids at the Tavros nursery: " + tavrosKids() + ".");
        bits.push("Christmas party this season: " + (xmasSeen() ? "seen" : xmasSeason() ? "not yet" : "not Christmas season") + ".");
        if (EC()) bits.push("Myr kids at the Royal Nursery: " + myrKids() + ". Harvest feast this year: " + (harvestSeen() ? "seen" : harvestSeason() ? "not yet" : "outside Nov 29 to Dec 5") + ".");
        return "<b>This save:</b> " + bits.join(" ");
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.page === "function" ? window.tnMenuKit : null;
        if (MK && MK.ensureStyle) MK.ensureStyle();
        var L = [];
        L.push("A Christmas party at the Tavros nursery (Dec 17 to Jan 2, the game’s Christmas season) and a harvest feast at the Royal Nursery on Mhen’ga (Nov 29 to Dec 5, needs Estallia’s Court), each with a chance once a day when you walk into the nursery, if you have kids there. Once a year each. From Dec 25 to 28 a <b>Christmas Party!</b> button waits in the Tavros nursery cafeteria and common area until you’ve seen the party.");
        var st = saveStatus(); if (st) L.push(st);
        if (MK) {
            L.push({ mk: MK.choose("xmas", "<b>Christmas party</b>", [["on", "On"], ["off", "Off"]], onOff(settings.xmas), "The Tavros nursery party.") });
            L.push({ mk: MK.choose("harvest", "<b>Harvest feast</b>", [["on", "On"], ["off", "Off"]], onOff(settings.harvest), "The Mhen’ga Royal Nursery feast.") });
            L.push({ mk: MK.choose("chance", "<b>Chance</b>", CHANCES.map(function (c) { return [String(c), c + "% a day"]; }), String(settings.chance), "The chance of the party when you walk into the nursery, once a day.") });
            L.push({ mk: MK.choose("button", "<b>Party buttons</b>", [["on", "On"], ["off", "Off"]], onOff(settings.button), "Christmas Party! in the nursery Dec 25 to 28, Harvest Party! in the Brood Fields Nov 30 to Dec 3, until you’ve had that party.") });
            return kitPage(MK, L);
        }
        L.push("<b>Christmas party:</b> " + onOff(settings.xmas) + " <button data-mod-act=\"xmas\">Change</button>");
        L.push("<b>Harvest feast:</b> " + onOff(settings.harvest) + " <button data-mod-act=\"harvest\">Change</button>");
        L.push("<b>Chance:</b> " + settings.chance + "% <button data-mod-act=\"chance\">Change</button>");
        L.push("<b>Party buttons:</b> " + onOff(settings.button) + " <button data-mod-act=\"button\">Change</button>");
        return L.join("\n");
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (k, v) {
            if (k === "xmas" || k === "harvest" || k === "button") settings[k] = v === "on" || v === true;
            if (k === "chance" && CHANCES.indexOf(Number(v)) >= 0) settings.chance = Number(v);
            saveSettings();
        });
    }
    function onAct(act) {
        if (act === "xmas" || act === "harvest" || act === "button") settings[act] = !settings[act];
        if (act === "chance") settings.chance = CHANCES[(CHANCES.indexOf(settings.chance) + 1) % CHANCES.length];
        saveSettings();
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "A Christmas party at the Tavros nursery and a harvest feast at the Royal Nursery on Mhen’ga, with your kids, their other parents and your lovers. Off = no parties.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnNurseryHolidays = {
        version: "3.5",
        settings: settings,
        _test: {
            setDate: function (d) { dateOverride = d; }, xmasSeason: xmasSeason, buttonDays: buttonDays, harvestSeason: harvestSeason, xmasYear: xmasYear,
            xmasCan: xmasCan, xmasButtonShows: xmasButtonShows, harvestCan: harvestCan, tavrosEnter: tavrosEnter, myrEnter: myrEnter,
            tavrosKids: tavrosKids, myrKids: myrKids, myrClutches: myrClutches, kidGroups: kidGroups, parentKeys: parentKeys, guestList: guestList, genderOf: genderOf, nameOf: nameOf,
            stuffers: stuffers, carolers: carolers, steeleCarols: steeleCarols, stuffChance: stuffChance, stuffed: stuffed, giftsFor: giftsFor, giftTypes: giftTypes, giftLog: giftLog,
            xmasStart: xmasStart, xmasMenu: xmasMenu, xmasDinner: xmasDinner, xmasPresents: xmasPresents, xmasStuffing: xmasStuffing, stuffRun: stuffRun, xmasCarols: xmasCarols, carolRun: carolRun,
            giftMenu: giftMenu, itemMenu: itemMenu, giveGift: giveGift, xmasEnd: xmasEnd,
            harvestStart: harvestStart, harvestButtonDays: harvestButtonDays, harvestButtonShows: harvestButtonShows, harvestMenu: harvestMenu, harvestPick: harvestPick, harvestFeast: harvestFeast, harvestPie: harvestPie, pieRun: pieRun, harvestCorn: harvestCorn, cornRun: cornRun, tiredLevel: tiredLevel, cornChance: cornChance, harvestEnd: harvestEnd,
            party: function () { return party; }, hookRooms: hookRooms, hooked: hooked, pageHtml: pageHtml, onAct: onAct, register: register, modOn: modOn
        }
    };

    // Keep checking for a minute: other mods load after this one and can put their own enter function on a nursery
    // room, so this wraps whatever is there last. Each room is wrapped once (the mark stops doubling up).
    var tries = 0, regDone = false;
    function boot() {
        if (!regDone) regDone = register();
        P(hookRooms);
        if (tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    dbg("loaded");
})();
