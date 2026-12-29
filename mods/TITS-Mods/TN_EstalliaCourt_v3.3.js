/* TN Estallia's Court for Trials in Tainted Space (Modv3.3, checked against 0.9.170).
   Written by Claude for Neston. Needs TN_EstalliaCourt_v3.3.mod (the two new rooms).

   Once Queen Estallia's gold myr colony has moved to Mhen'ga (the game's own myrOnMhenga(): the
   Federation quest ends with her leaving Myrellion), her Audience Chamber west of West Esbeth
   gets more to do.

   Audience Chamber (after you've spoken with her once):
   - "Sex": three scenes with the War Queen.
       Breed Her (needs a cock): take her plush abdomen and its rear quim. Puts your eggs in her.
       Honey Tits: drink from her four breasts while four hands go to work on you.
       Her Tongue: she pulls you up onto the throne and puts her mouth on you.
   - "Myr Orgy" (needs a cock, and Dane or Syri: Dane on your crew from the Dane Crew mod, or Syri
     on your crew or back at Burt's): about ten hours with her handmaidens, mostly dicking the myr.
     Bring Dane, Syri, or both once they're dating (Dane's Wingman mod). Dane gets his say about his
     memories of Mhen'ga. Zheng Shi Rematch pets: when two or more of L.D.C., the Forgehound and
     Vanika (the game's Shock Hopper) are aboard your ship, you can bring them (L.D.C. and the
     Forgehound always come as a pair); they get their own two-hour part, so it runs about twelve
     hours. Everyone gets a turn at the queen at the end, and she keeps eggs from each of you
     (Vanika only while she has her cock).
   - Estallia lays a clutch a week after she's bred. The chamber tells you when your eggs are
     carried up to the nursery.

   Royal Nursery (north of the chamber) and Brood Fields (south of it):
   - Family visits with your hybrid daughters, by age, from eggs to ten years old in the nursery
     (Eggs, Hatchlings to five months, Little Ones, Small Kids, Big Kids), then out in the Brood
     Fields learning to farm and help feed the hive. Wholesome family scenes only; none of the
     adult scenes above are reachable from these rooms.
   - The kids call Steele by the game's parent title for Steele, so the Steele Pronouns mod's
     choice (they/them when androgynous or set to "Always they") carries through.

   Settings: Options > TN Mod Settings (Android Mods) > "Estallia's Court": your clutches and their
   ages, growth speed (normal, a year a month, a year a week), and "Show all ages" (adds an All Ages
   button so you can read every stage's scenes, for testing).
   Flags (saved with the game): TN_EC_CLUTCHES (JSON list), TN_EC_SEXED, TN_EC_ORGIES. */
(function () {
    "use strict";
    if (window.tnEstalliaCourt) return;

    var MOD_ID = "TN_EstalliaCourt";
    var NAME = "Estallia's Court";
    var MARK = "__tnEstalliaCourt";
    var STORE = "tn.estalliaCourt.v1";
    var HOUR = 60, DAY = 1440, MONTH = 43200, YEAR = 525600;
    var LAY = 7 * DAY;
    var MENU_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [EstalliaCourt] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[EstalliaCourt] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function pick(list) { return list[rnd(list.length)]; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    // para("", a, b) starts with a paragraph break, so it can follow text already on the page.
    function para() {
        var a = Array.prototype.slice.call(arguments), lead = a.length > 1 && a[0] === "";
        var t = a.filter(function (x) { return !!x; }).join("\n\n");
        return lead && t ? "\n\n" + t : t;
    }
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n); }
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function colonyHere() { return P(function () { return typeof window.myrOnMhenga === "function" && !!window.myrOnMhenga(); }, false); }
    function met() { return f("MET_ESTALLIA_MHENGA") !== undefined; }

    /* ---------- Steele ---------- */
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasCunt() { return P(function () { return pc.hasVagina(); }, false); }
    function multi() { return P(function () { return pc.cockTotal() > 1; }, false); }
    function cocks() { return multi() ? "[pc.cocks]" : "[pc.cock]"; }
    function isTaur() { return P(function () { return pc.isTaur(); }, false); }
    function isNaga() { return P(function () { return pc.isNaga(); }, false); }
    function body(biped, taur, naga) { return isTaur() ? taur : isNaga() ? naga : biped; }
    // Pronouns the kids and staff use for Steele. The Steele Pronouns mod decides them when it
    // is on (they/them when Steele is androgynous or it's set to "Always they"); the game's own
    // choice otherwise. pc.mf() goes through that mod too, so titles follow it.
    function theyMode() {
        return P(function () { var sp = window.tnSteelePronouns; return !!(sp && typeof sp.pick === "function" && sp.pick(window.pc) === "n"); }, false);
    }
    function pro() {
        var t = theyMode();
        var s = t ? "they" : P(function () { return pc.mf("he", "she"); }, "they");
        var o = t ? "them" : P(function () { return pc.mf("him", "her"); }, "them");
        var p = t ? "their" : P(function () { return pc.mf("his", "her"); }, "their");
        return {
            they: t, s: s, S: cap(s), o: o, p: p, P: cap(p),
            v: function (one, many) { return t ? many : one; }
        };
    }
    function littleTitle() { return P(function () { return pc.mf("Daddy", "Mommy"); }, "Daddy"); }
    function bigTitle() { return P(function () { return pc.mf("Dad", "Mom"); }, "Dad"); }
    function hair() { return P(function () { return pc.hairColor || "dark"; }, "dark"); }
    function eyes() { return P(function () { return pc.eyeColor || "bright"; }, "bright"); }

    /* ---------- Crew ---------- */
    function daneCrew() { return num("TN_DANE_CREW") === 1; }
    function syriCrew() { return num("SYRI_CREWMEMBER") === 1; }
    function syriWithDane() { return num("TN_DDATE_SYRI") === 1; }
    // Syri can open the orgy too: on your crew, or back at Burt's on Mhen'ga (the game's SYRI_CREWMEMBER 0).
    function syriAtBurts() { return f("SYRI_CREWMEMBER") === 0; }
    function syriAround() { return syriCrew() || syriAtBurts(); }
    // Nest's rule: Syri comes only once she and Steele are at least friends with benefits (or lovers).
    function syriFWB() {
        return P(function () { return window.syri && typeof syri.friendsWithBenefits === "function" && syri.friendsWithBenefits(); }, false)
            || f("SYRI_TALKS") !== undefined || num("SYRIQUEST_POST_GAME_TALK_LOVE") === 1;
    }
    function syriKey() { return syriAround() && syriFWB(); }
    function syriCanJoin() { return daneCrew() && syriKey() && syriWithDane(); }
    function orgyKey() { return daneCrew() || syriKey(); }
    // The Zheng Shi Rematch pets (TN_ZhengRematch). L.D.C. and the Forgehound always move together;
    // Vanika (the game's Shock Hopper) on her own. They join the orgy when two or more are aboard your ship.
    function zr() { return P(function () { return window.tnZhengRematch || null; }, null); }
    function petsAboard() { var z = zr(); return !!z && !!P(function () { return z.pets.on() && z.pets.aboard(); }, false); }
    function vanAboardZR() { var z = zr(); return !!z && !!P(function () { return z.vanika.on() && z.vanika.aboard(); }, false); }
    function vanCock() { var z = zr(); return !!z && P(function () { return z.vanika.hasCock(); }, true) !== false; }
    function petCount() { return (petsAboard() ? 2 : 0) + (vanAboardZR() ? 1 : 0); }
    function petsCanJoin() { return petCount() >= 2; }
    function petPic(who) { var z = zr(); return P(function () { return z.pets.pic(who); }, who === "ldc" ? "LDC" : "FORGEHOUND") || (who === "ldc" ? "LDC" : "FORGEHOUND"); }
    function vanPic() { var z = zr(); return P(function () { return z.vanika.pic(); }, "SHOCK_HOPPER") || "SHOCK_HOPPER"; }
    function daneBust() { return "DANE_NUDE"; }
    function syriBust() { return P(function () { return syri.bustString(true); }, "SYRI_NUDE") || "SYRI_NUDE"; }

    /* ---------- Settings (this device) ---------- */
    var settings = { preview: false, speed: 1 };
    var SPEEDS = [1, 12, 52];
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.preview === true) settings.preview = true;
        if (SPEEDS.indexOf(raw.speed) >= 0) settings.speed = raw.speed;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Clutches ---------- */
    // Each clutch: { c: bred (timestamp), L: laid (timestamp), s: Steele's eggs, d: Dane's, y: Syri's,
    //                l: L.D.C.'s, h: the Forgehound's, v: Vanika's (older clutches have no l/h/v),
    //                a: 1 once the chamber has told you they were laid }
    function clutches() {
        var r = f("TN_EC_CLUTCHES");
        if (!r) return [];
        try { var l = JSON.parse(r); return Array.isArray(l) ? l.filter(function (x) { return x && x.L > 0 && total(x) > 0; }) : []; } catch (err) { return []; }
    }
    function saveClutches(list) { setF("TN_EC_CLUTCHES", JSON.stringify(list)); }
    function addEggs(s, d, y, l, h, v) {
        l = l || 0; h = h || 0; v = v || 0;
        var list = clutches(), t = now();
        var open = list.filter(function (x) { return x.L > t; })[0];
        var add = function (k, n) { open[k] = Math.min(24, (open[k] || 0) + n); };
        if (open) {
            add("s", s); add("d", d); add("y", y);
            if (l) add("l", l); if (h) add("h", h); if (v) add("v", v);
        } else {
            open = { c: t, L: t + LAY, s: s, d: d, y: y, a: 0 };
            if (l) open.l = l; if (h) open.h = h; if (v) open.v = v;
            list.push(open);
        }
        saveClutches(list);
        dbg("Eggs: +" + s + " Steele, +" + d + " Dane, +" + y + " Syri, +" + l + " L.D.C., +" + h + " Forgehound, +" + v + " Vanika; lays at " + open.L);
        return open;
    }
    function laid(list) { var t = now(); return (list || clutches()).filter(function (x) { return x.L <= t; }); }
    function carrying() { var t = now(); return clutches().filter(function (x) { return x.L > t; })[0] || null; }
    function total(x) { return (x.s || 0) + (x.d || 0) + (x.y || 0) + (x.l || 0) + (x.h || 0) + (x.v || 0); }
    function ageMin(x) { return Math.max(0, now() - x.L) * settings.speed; }
    var STAGES = [
        { name: "Eggs", max: 60 * DAY },
        { name: "Hatchlings", max: 5 * MONTH },
        { name: "Little Ones", max: 2 * YEAR },
        { name: "Small Kids", max: 5 * YEAR },
        { name: "Big Kids", max: 10 * YEAR },
        { name: "In the Fields", max: Infinity }
    ];
    var FIELDS = 5;
    function stageOf(x) {
        var m = ageMin(x);
        for (var i = 0; i < STAGES.length; i++) if (m < STAGES[i].max) return i;
        return STAGES.length - 1;
    }
    function ageText(x) {
        var m = ageMin(x);
        if (m < 60 * DAY) { var d = Math.floor(m / DAY); return d < 1 ? "laid today" : d === 1 ? "laid yesterday" : "laid " + (d < 14 ? numWord(d) + " days" : Math.floor(d / 7) + " weeks") + " ago"; }
        var h = m - 60 * DAY;
        if (h < 14 * DAY) { var hd = Math.floor(h / DAY); return hd < 1 ? "hatched today" : "hatched " + numWord(Math.min(hd, 12)) + (hd === 1 ? " day" : " days") + " ago"; }
        if (m < 2 * YEAR) return Math.floor(m / MONTH) + " months old";
        var y = Math.floor(m / YEAR), r = Math.floor((m - y * YEAR) / MONTH);
        return numWord(y) + " years old" + (y < 10 && r >= 6 ? " and a half" : "");
    }
    function whose(x) {
        var parts = [];
        if (x.s) parts.push(x.s + " yours");
        if (x.d) parts.push(x.d + " Dane’s");
        if (x.y) parts.push(x.y + " Syri’s");
        if (x.l) parts.push(x.l + " L.D.C.’s");
        if (x.h) parts.push(x.h + " the Forgehound’s");
        if (x.v) parts.push(x.v + " Vanika’s");
        return parts.join(", ");
    }
    function clutchLabel(x, list) {
        var i = list.indexOf(x);
        return "Clutch " + (i + 1);
    }
    function clutchLine(x, list) {
        return clutchLabel(x, list) + ": " + numWord(total(x)) + " " + (total(x) === 1 ? "daughter" : "daughters") + " (" + whose(x) + "), " + ageText(x) + ".";
    }

    /* ---------- Words for a clutch ---------- */
    function ctx(x) {
        var pr = pro();
        var n = total(x);
        return {
            x: x, n: n, N: numWord(n), s: x.s, d: x.d, y: x.y, l: x.l || 0, h: x.h || 0, v: x.v || 0, pr: pr,
            kids: n === 1 ? "daughter" : "daughters", them: n === 1 ? "her" : "them",
            T: littleTitle(), B: bigTitle(), hair: hair(), eyes: eyes(),
            dane: x.d > 0 && daneCrew() && rnd(2) === 0,
            syri: x.y > 0 && syriCrew() && rnd(2) === 0
        };
    }
    // What the hybrids got from each parent.
    function looks(c) {
        var L = [];
        if (c.s) L.push((c.s === c.n ? "Every one of them" : c.s === 1 ? "Your one" : "Your " + numWord(c.s)) + " " + (c.s === 1 ? "has" : "have") + " a little of you in " + (c.s === 1 ? "her" : "them") + ": " + c.hair + " hair in place of the usual myr gold, and " + c.eyes + " eyes that don’t look anything like an insect’s");
        if (c.d) L.push((c.d === 1 ? "Dane’s one has" : "Dane’s " + numWord(c.d) + " have") + " tufts of white fluff along the edges of their chitin and his crimson eyes");
        if (c.y) L.push((c.y === 1 ? "Syri’s one has" : "Syri’s " + numWord(c.y) + " have") + " dark, fluffy ears poking out between their antennae and a stubborn set to the jaw");
        if (c.l) L.push((c.l === 1 ? "L.D.C.’s one has" : "L.D.C.’s " + numWord(c.l) + " have") + " long black ears drooping between their antennae and a habit of bouncing instead of walking");
        if (c.h) L.push((c.h === 1 ? "The Forgehound’s one has" : "The Forgehound’s " + numWord(c.h) + " have") + " thick, dark plating over their chitin and a long tail, and " + (c.h === 1 ? "she’s" : "they’re") + " already bigger than their sisters");
        if (c.v) L.push((c.v === 1 ? "Vanika’s one has" : "Vanika’s " + numWord(c.v) + " have") + " blue fuzz along the edges of their chitin and long, twitchy ears");
        return L.length ? L.join(". ") + "." : "";
    }

    /* ======================================================================
       ADULT SCENES (Audience Chamber only)
       ====================================================================== */
    function estalliaBust() { P(function () { showBust("ESTALLIA_NUDE"); }); P(function () { showName("Queen\nEstallia"); }); }
    function sceneStart() { P(function () { clearOutput(); }); P(function () { clearMenu(); }); estalliaBust(); P(function () { author("Claude"); }); }
    function backToCourt() { P(function () { clearMenu(); }); P(function () { addButton(0, "Next", mainGameMenu); }); }
    function out(t) { P(function () { output(t); }); }
    function cum() { P(function () { pc.orgasm(); }); }
    function steeleEggs() { return 3 + rnd(4); }

    function sexMenu() {
        sceneStart();
        out(para(
            "You step up onto the gold carpet and catch the War Queen’s eye, then let your gaze wander lower, across the four tank-tread-bound breasts and the zil boys busy at her backside, and back up again.",
            "Estallia’s one dark eye narrows with amusement. She shoos the nearest drone off her armrest with a flick of a lower hand. " + q("You wear your hungers on your face, Steele. Good. A queen should never have to guess.") + " She leans back into the cushions, and the throne groans under her. " + q("You gave my daughters a world. Name what you want of me, and I’ll give it.")
        ));
        P(function () { addButton(0, "Breed Her", hasCock() ? breedHer : null, "Breed Her", "Take her plush abdomen and give the queen some eggs of your own."); });
        if (!hasCock()) P(function () { addDisabledButton(0, "Breed Her", "Breed Her", "You need a cock to breed her."); });
        P(function () { addButton(1, "Honey Tits", honeyTits, "Honey Tits", "Drink from her four honey-heavy breasts while her four hands go to work on you."); });
        P(function () { addButton(2, "Her Tongue", herTongue, "Her Tongue", "Let her pull you up onto the throne and put her mouth on you."); });
        P(function () { addButton(14, "Back", mainGameMenu); });
    }

    function breedHer() {
        sceneStart();
        var first = num("TN_EC_BRED") === 0;
        out(para(
            "You tell her plainly: you want her abdomen.",
            first
                ? "For a heartbeat the whole court goes quiet. Then Estallia throws her head back and laughs, a big barracks laugh that makes the zil boys jump. " + q("The Steele heir wants to breed a queen. Ha! Do you know how long it’s been since anyone asked me that to my face? Every drone and soldier on Myrellion was too afraid.") + " She claps two of her hands. " + q("Out of the way, boys. Make room for our guest.")
                : q("Back for more, are you?") + " Estallia grins and claps two hands, and the zil boys scatter from her backside like startled birds. " + q("Good. My girls have been asking when the alien eggs would come."),
            "She shifts on the throne, chitin creaking, and the huge, plush globe of her abdomen slides further out through the gap in the backrest. It’s bigger than you are, warm gold and soft as a cushion where it isn’t plated, and the rear-mounted slit at its tip is already puffy and glistening from the zil’s attentions."
        ));
        out("\n\n" + body(
            "You walk around the throne and lay both hands on that warm curve. It gives under your palms like a heated mattress. You climb up onto the lip of the throne, " + cocks() + " already stiff and aching, and line yourself up with the queen’s slit.",
            "You trot around the back of the throne, and it turns out a myr queen’s abdomen sits at the perfect height for a tauric body. You rear up and plant your forelegs on either side of her plush golden bulk, your weight settling across it, and your " + cocks() + " slide" + (multi() ? "" : "s") + " along the soft underside until " + (multi() ? "they find" : "it finds") + " her slit.",
            "You slither around the back of the throne and coil the length of your tail around the base of her abdomen, hauling yourself up until your hips are level with her slit. She shivers at the squeeze of your coils. " + q("Oh, that is a nice embrace,") + " she purrs over her shoulder."
        ));
        out(para("",
            "You push in. Estallia’s quim is hot and slick and impossibly deep, and it swallows " + (multi() ? "your cocks" : "your cock") + " in one long, slow slide that pulls a groan out of both of you. Inner walls ripple along your length, flexing with a muscle control no human could manage.",
            q("Oh, yes,") + " the queen sighs from the other side of her throne. All four of her hands grip the armrests. " + q("That is no zil prick. Harder, Steele. I won’t break. I have taken a whole battlefield’s worth of soldiers’ pride and I never broke."),
            "So you give it to her harder. Your hips slap against her soft abdomen, sending ripples across its surface, and every thrust sloshes the honey-scented slick out around your " + (multi() ? "cocks" : "cock") + ". The zil boys watch from the steps with open envy. One of them gets brave and crawls up to suckle at one of her breasts, and Estallia pulls his head in close and lets him.",
            "She cums first, with a roar fit for a battlefield. Her whole abdomen clenches around you in waves, milking you from root to tip, and that’s all it takes. You bury yourself as deep as you can go and flood the War Queen’s egg-chamber with [pc.cum], pulse after pulse of it, until it’s leaking out around you and running down her golden sides.",
            "When you finally pull out, Estallia is slumped in her throne, breathing hard and grinning. She pats the curve of her belly with one hand like a satisfied general. " + q("There. Those will take. A queen knows.") + " She waves a lazy hand at you. " + q("They’ll come out in a week or so and go up to the nursery with the rest of my brood. Come and see them, Steele. They’re yours as much as mine.")
        ));
        cum();
        P(function () { processTime(35 + rnd(15)); });
        addEggs(steeleEggs(), 0, 0);
        setF("TN_EC_BRED", num("TN_EC_BRED") + 1);
        setF("TN_EC_SEXED", 1);
        backToCourt();
    }

    function honeyTits() {
        sceneStart();
        var reach = body(
            "She doesn’t wait for an answer. Two of her hands scoop you up under the arms like you weigh nothing and set you on her lap, and the other two unclasp the tank treads across her chest.",
            "Your tauric body is far too big for her lap, so she leans down to you instead. Her lower hands brace on the armrests while her upper hands unclasp the tank treads across her chest.",
            "You coil up the steps and drape yourself across the cushions beside her. Two of her hands guide your head to her chest while the other two unclasp the tank treads binding it."
        );
        out(para(
            "Your eyes keep drifting to her chest. Estallia notices, of course. " + q("Thirsty?") + " she asks, and doesn’t wait for an answer.",
            reach,
            "Four enormous breasts tumble free, each one bigger than your head, bronze-skinned and capped with thick, dark nipples that are already beading with gold. The smell of honey hits you like a warm wave. She presses the nearest one to your lips. " + q("Drink. That’s royal honey. My daughters would fight each other bloody for a taste of it."),
            "You latch on and suck, and your mouth floods with sweetness. It’s thicker than any honey you’ve had before, rich and floral, and it goes straight to your head. Warmth blooms in your chest and spreads down to your groin. Estallia strokes your hair with one hand while you drink, humming a low, rumbling myrish tune."
        ));
        var hands = [];
        if (hasCock()) hands.push("One of her lower hands wraps around " + (multi() ? "your [pc.cocks], then a second hand joins it, and between them she somehow keeps every one of them busy" : "your [pc.cock], her grip strong and warm and sticky with spilled honey") + ".");
        if (hasCunt()) hands.push("Another hand slips between your legs and finds your [pc.vagina], two thick fingers sliding inside while her thumb rolls over your [pc.clit].");
        if (!hasCock() && !hasCunt()) hands.push("Her lower hands knead your [pc.butt], then one slick finger finds your [pc.asshole] and presses slowly in.");
        hands.push("Her fourth hand keeps tugging her other breasts toward you, one after another, so that you never run dry.");
        out(para("",
            "Then her other hands go to work.",
            hands.join(" "),
            "The honey has you burning up, and she knows exactly what she’s doing. She switches you from breast to breast every time you get close, so that you’re drinking, gasping and squirming in her lap all at once, until your belly is round with honey and you can’t think about anything but her hands. Only then does she let you finish.",
            hasCock()
                ? "You cum hard, shooting [pc.cum] all over her fist and up across her tight, bronze stomach while you whimper around her nipple."
                : hasCunt() ? "You cum hard, clenching around her fingers and shaking in her arms while honey spills down your chin." : "You cum hard, shaking in her arms around that one thick finger while honey spills down your chin.",
            "Estallia laughs softly and lets you rest against her chest until you can breathe again. " + q("There. Now you know why my soldiers fought so hard to come home.") + " She wipes your face with the corner of a golden blanket, which might be the most maternal thing you’ve ever seen her do."
        ));
        cum();
        P(function () { pc.energy(30); });
        P(function () { processTime(30 + rnd(15)); });
        setF("TN_EC_SEXED", 1);
        backToCourt();
    }

    function herTongue() {
        sceneStart();
        out(para(
            "You ask whether that royal mouth of hers is good for anything besides giving orders.",
            "Estallia’s eye glints. " + q("Insolent. I like it.") + " " + body(
                "Two of her hands grab you by the hips and lift you right up onto the throne, standing on the cushions in front of her with your crotch level with her face.",
                "She has a pair of zil boys drag a heavy bench in front of the throne, and you climb up onto it so that your hindquarters are level with her face when she leans forward.",
                "She hooks two hands under your coils and lifts you up onto the throne, propping you against the backrest with your hips level with her face."
            ) + " " + q("Hold still,") + " she says. " + q("Or don’t. Squirming suits you."),
            "She takes her time about it. One of her upper hands strips your [pc.gear] away piece by piece and drops each one over the arm of the throne, while the other trails a thick bronze finger down your [pc.chest] and over your [pc.belly], tracing every line of you like a general reading a map before a battle. Her breath is warm and smells of honey. She leans in and presses her lips to the inside of your [pc.thigh], then the other one, and then just breathes against your [pc.crotch] until you’re trembling and the zil boys at her abdomen have all stopped pretending not to watch."
        ));
        if (hasCock()) {
            out(para("",
                "She takes " + (multi() ? "the biggest of your [pc.cocks]" : "your [pc.cock]") + " into her mouth in one long slide, then keeps going. A queen’s throat is apparently built to the same scale as the rest of her, because she swallows you to the root without a hint of effort and looks up at you with one smug, dark eye while she does it.",
                multi() ? "Her four hands find the rest of your cocks and stroke them in time with her bobbing head, so that every one of them is in a warm, tight grip at once." : "Two of her hands squeeze your [pc.butt] and pull you deeper into her throat, while the other two " + (P(function () { return pc.balls > 0; }, false) ? "play with your [pc.balls] and the base of your shaft." : "stroke the base of your shaft."),
                hasCunt() ? "One finger slips lower and teases your [pc.vagina] as well, until you don’t know which part of you to pay attention to." : "",
                "She works you like she’s savouring a fine wine, slow and deep and thorough. Every so often she pulls all the way back, lets you slide out of her lips with a wet pop, and licks a long, broad stripe up your underside just to watch you jerk, before she swallows you down again. Her hum vibrates up through your shaft each time she bottoms out, and her single dark eye never leaves your face. She wants to see exactly what she’s doing to you.",
                "When you finally cum, you grab two of her antennae and hold on, and she drinks down every drop of [pc.cum] with a satisfied hum that you can feel in your spine. She doesn’t let go until the last twitch is wrung out of you, and then she lets you slip free and licks her lips like a soldier finishing her rations."
            ));
        } else if (hasCunt()) {
            out(para("",
                "She buries her face between your legs and runs a long, broad tongue up the length of your [pc.vagina] in one slow lick. Then she does it again. Then she slides that tongue inside you, and it keeps going, deeper and thicker than you were ready for, curling against places you didn’t know you had.",
                "Her four hands hold you open and steady while she eats you out with the same total, single-minded focus she must have brought to a battlefield. Her lips close on your [pc.clit] and she sucks, and you grab her antennae for something to hold on to. She lets you.",
                "Then she starts to fuck you with it. That long tongue curls and thrusts and drags slowly back out, over and over, while her lips work your [pc.clit] in between. She keeps you right on the edge for a long time, easing off whenever your thighs start to shake and diving back in once they settle, and the court around you has gone so quiet that every wet sound echoes off the chamber walls.",
                "You cum on her tongue with a cry that echoes off the chamber walls, [pc.girlCum] spilling down her chin. She keeps going through it, lapping gently, until you’re twitching and begging her to stop."
            ));
        } else {
            out(para("",
                "She turns you around, spreads your [pc.butt] with two of her hands and presses her face between your cheeks. Her long tongue circles your [pc.asshole] once, twice, then pushes inside, slow and thick and warm.",
                "She rims you with royal thoroughness until your legs shake, while her other two hands rub soothing circles into your back and [pc.thighs]. Every time you push back against her face she hums her approval, and every time you sag she slows down and makes you wait for it.",
                "Then she presses deeper, that thick tongue curling inside you and dragging slowly back out, again and again, until your whole body is clenching around it. When you finally cum, it hits you like a wave, and she holds you up through every bit of it."
            ));
        }
        out(para("",
            "When your legs give out, she catches you in two of her hands and lowers you into her lap, between her enormous breasts, and lets you lie there against warm bronze skin while your heart slows down. One hand strokes your [pc.hair]. Another rests possessively on your hip. Nobody in the court says a word until you can stand again.",
            "Afterward, she licks her lips and settles back into her cushions as if nothing happened. The zil boys return to her abdomen at once. " + q("Come back whenever you’re hungry, Steele,") + " she says. " + q("My court’s doors are open to you. All of them.")
        ));
        cum();
        P(function () { processTime(25 + rnd(15)); });
        setF("TN_EC_SEXED", 1);
        backToCourt();
    }

    /* ---------- The orgy ---------- */
    // Who comes: pt = { dane, syri, pets (L.D.C. + the Forgehound), van (Vanika), vc (Vanika has her cock) }.
    // Dane or Syri opens it. The Zheng Shi Rematch pets join when two or more of them are aboard your ship.
    function normParty(a) {
        if (a && typeof a === "object") return { dane: !!a.dane, syri: !!a.syri, pets: !!a.pets, van: !!a.van, vc: !!a.vc };
        return { dane: true, syri: !!a, pets: false, van: false, vc: false };
    }
    function hoursWord(pt) { return pt.pets || pt.van ? "twelve" : "ten"; }
    function orgyHead(names) {
        P(function () { clearOutput(); }); P(function () { clearMenu(); }); P(function () { author("Claude"); });
        P(function () { showName("Myr\nOrgy"); });
        P(function () { showBust.apply(null, names.slice(0, 4)); });
    }
    function crewBusts(pt) {
        var b = [];
        if (pt.dane) b.push(daneBust());
        if (pt.syri) b.push(syriBust());
        return b;
    }
    function petBusts(pt) {
        var b = [];
        if (pt.pets) { b.push(petPic("ldc")); b.push(petPic("hound")); }
        if (pt.van) b.push(vanPic());
        return b;
    }
    function crewNames(pt) {
        var n = [];
        if (pt.dane) n.push("Dane");
        if (pt.syri) n.push("Syri");
        if (pt.pets) { n.push("L.D.C."); n.push("the Forgehound"); }
        if (pt.van) n.push("Vanika");
        return n;
    }
    function andList(l) { return l.length < 2 ? (l[0] || "") : l.slice(0, -1).join(", ") + (l.length > 2 ? "," : "") + " and " + l[l.length - 1]; }
    function headCount(pt) { return 1 + crewNames(pt).length; }
    // What Estallia wants from each of them.
    function traits(pt) {
        var t = ["Steele blood"];
        if (pt.dane) t.push("Dane’s strength");
        if (pt.syri) t.push("Syri’s wits");
        if (pt.pets) { t.push("the laquine’s quickness"); t.push("the smith’s patience"); }
        if (pt.van && pt.vc) t.push("Vanika’s fire");
        return t;
    }

    function orgyStart() {
        orgyHead(["ESTALLIA_NUDE"]);
        var both = daneCrew() && syriKey();
        out(para(
            "You tell Estallia you’ve been thinking about her people, and about how many of them she has to remake. Her one dark eye lights up. " + q("Go on."),
            "You suggest a party. A proper one, with her handmaidens, and some of your own people to help with the work.",
            q("Then bring them,") + " she says. Two of her hands are already waving the zil boys away from her abdomen. " + q("Who do you have in mind?")
        ));
        var after = function (pt) { if (petsCanJoin()) orgyPetsAsk(pt); else orgyIntro(pt); };
        if (daneCrew()) P(function () { addButton(0, "Dane", function () { after({ dane: true }); }, "Dane", "Call Dane down from the ship."); });
        if (syriAround() && !syriFWB()) P(function () { addDisabledButton(1, "Syri", "Syri", "Syri’s not that close to you yet. She’d come once you two are at least friends with benefits."); });
        if (syriKey()) P(function () { addButton(1, "Syri", function () { after({ syri: true }); }, "Syri", syriCrew() ? "Call Syri down from the ship." : "Syri’s just across town at Burt’s. Go and get her."); });
        if (both && syriWithDane()) P(function () { addButton(2, "Dane & Syri", function () { after({ dane: true, syri: true }); }, "Dane & Syri", "Syri’s been seeing Dane. Bring them both."); });
        else if (both) P(function () { addDisabledButton(2, "Dane & Syri", "Dane & Syri", "They’d come together if Syri and Dane were seeing each other (Dane’s Wingman)."); });
        P(function () { addButton(14, "Never Mind", mainGameMenu); });
    }

    function orgyPetsAsk(pt) {
        pt = normParty(pt);
        orgyHead(["ESTALLIA_NUDE"].concat(petBusts({ pets: petsAboard(), van: vanAboardZR() })));
        var van = vanAboardZR();
        out(para(
            "Then there are your pets. " + (van ? "L.D.C., the Forgehound and Vanika are" : "L.D.C. and the Forgehound are") + " all aboard your ship right now, collars glowing blue, with nothing much to do tonight.",
            "Estallia would love the look of them: beaten Jumpers and a leithan smith, kept on a leash by the one who beat them. And " + (van ? "the three of them" : "the two of them") + " could probably use a night off it."
        ));
        P(function () { addButton(0, "Bring Them", function () { pt.pets = true; pt.van = van; pt.vc = van && vanCock(); orgyIntro(pt); }, "Bring Them", "Bring " + (van ? "L.D.C., the Forgehound and Vanika" : "L.D.C. and the Forgehound") + " along. Everyone gets a turn, and the night runs about two hours longer."); });
        P(function () { addButton(1, "Leave Them", function () { orgyIntro(pt); }, "Leave Them", "Leave your pets on the ship."); });
        if (van && vanCock()) P(function () { addButton(3, "Just Vanika", function () { pt.pets = false; pt.van = true; pt.vc = true; orgyIntro(pt); }, "Just Vanika", "Bring Vanika and leave L.D.C. and the Forgehound on the ship. She gets her own part with the handmaidens (and with you), and the night runs about two hours longer."); });
        if (van) P(function () { addButton(2, "Leave Vanika", function () { pt.pets = true; pt.van = false; pt.vc = false; orgyIntro(pt); }, "Leave Vanika", "Bring L.D.C. and the Forgehound, and leave Vanika on the ship. The night still runs about two hours longer."); });
        P(function () { addButton(14, "Never Mind", mainGameMenu); });
    }

    function orgyIntro(arg) {
        var pt = normParty(arg);
        orgyHead(["ESTALLIA_NUDE"].concat(crewBusts(pt)));
        var lost = num("LOST_TO_DANE_ON_MHENGA") === 1, fought = num("FOUGHT_DANE_ON_MHENGA") === 1;
        var H = hoursWord(pt);
        var arrive = [];
        if (pt.dane) arrive.push("You call Dane down from the ship, and he’s at the embassy door in twenty minutes, four arms folded, looking around the lavish audience chamber like he’s checking sight lines. " + q("You said ‘bring your appetite’, boss. That a dinner thing, or...?"));
        if (pt.syri && pt.dane) arrive.push("Syri tags along, hands in her jacket pockets, tail swishing. " + q("If this turns out to be a diplomatic function I’m leaving,") + " she warns, and bumps her shoulder into Dane’s side anyway.");
        else if (pt.syri && syriCrew()) arrive.push("You call Syri down from the ship. She turns up twenty minutes later in her jacket, hands in her pockets, tail swishing, and stops dead in the doorway at the sight of the War Queen’s four bare breasts. " + q("Okay,") + " she says. " + q("You said ‘party’. You did not say ‘naked bug queen’. Not complaining. Just noting."));
        else if (pt.syri) arrive.push("You find Syri where you’d expect, in her corner of Burt’s with a drink and a handheld, and tell her what’s on offer across town. She’s off the stool before you finish. " + q("A myr orgy. With the War Queen. And you came all the way over here to get me.") + " She grabs her jacket. " + q("Best night on this rock. Ever. Already.") + " Twenty minutes later she’s standing in the audience chamber, staring at the queen’s four bare breasts with open appreciation.");
        if (!pt.pets && pt.van) arrive.push("Vanika comes in behind " + (pt.dane && pt.syri ? "them" : pt.dane ? "him" : "her") + ", collar glowing a soft blue, arms crossed, ears flat, checking the exits. " + q("If this is a trap,") + " she mutters, " + q("I’m shootin’ the queen first.") + " Then she gets a proper look at the room, all that gold and all those bare myr, and her ears come up a little in spite of her.");
        if (pt.pets) arrive.push("L.D.C. and the Forgehound come in behind " + (pt.dane && pt.syri ? "them" : pt.dane ? "him" : "her") + ", collars glowing a soft blue. L.D.C. takes one look at the throne room and whistles. " + q("Babe. You didn’t say we were goin’ to see royalty. I’d have worn the good earrings.") + " The Forgehound ducks under the doorframe, six legs picking their way carefully over the gold carpet, and settles at the back of the room with his arms folded, watching everything." + (pt.van ? " Vanika comes in last, arms crossed, ears flat, checking the exits. " + q("If this is a trap,") + " she mutters, " + q("I’m shootin’ the queen first.") : ""));

        var study;
        if (pt.dane) study = "The queen sits forward. For a moment she studies Dane the way she might study a new recruit: the broad white-furred shoulders, the four arms, the crimson eyes, the scars." + (pt.syri ? " Then her gaze moves to Syri, who stares right back at her without blinking." : "");
        else study = "The queen sits forward. For a moment she studies Syri the way she might study a new recruit: the dark fur, the sharp ears, the bulge in her pants and the scowl she wears like armor. Syri stares right back at her without blinking.";
        if (pt.pets || pt.van) study += " Then her eye moves past " + (pt.dane && pt.syri ? "them" : pt.dane ? "him" : "her") + " to " + (pt.pets ? "the collared ones at the back" : "the collared Jumper by the door") + ", and narrows with something like approval.";
        study += (pt.pets || pt.van ? " At last" : " Then") + " she smiles, slow and hungry.";

        var speech = q("Do you know what I lost, leaving Myrellion?") + " she asks. " + q("Half my daughters. My cities. My whole bloodline’s stores of honey. I have to remake my entire people on this world, Steele, and I won’t do it with zil alone.");
        if (pt.dane) speech += " She points one finger at Dane. " + q("This one is strong, and he thinks before he swings. I saw it the moment he walked in.");
        if (pt.syri && pt.dane) speech += " The finger moves to Syri. " + q("And this one is clever. She hides it under that scowl, but she’s clever.") + " Syri’s ears twitch. " + q("Mostly,") + " Estallia adds, and Dane snorts.";
        else if (pt.syri) speech += " She points one finger at Syri. " + q("This one is clever. She hides it under that scowl, but she’s clever.") + " Syri’s ears twitch. " + q("Mostly,") + " Estallia adds, and Syri flips her off, which only makes the queen laugh.";
        if (pt.pets) speech += " " + q("And those.") + " A lower hand waves at your pets. " + q("Beaten warriors, collared and kept. On Myrellion we called that the best kind of soldier: one who has learned what losing costs.") + " She points at L.D.C. " + q("Quick.") + " At the Forgehound. " + q("Patient. Good hands. A maker.") + (pt.van ? " At Vanika. " + q("And fire.") + " Vanika bares her teeth, and the queen only smiles wider." : "");
        if (!pt.pets && pt.van) speech += " " + q("And that one.") + " A lower hand points at Vanika. " + q("Beaten, collared and kept. On Myrellion we called that the best kind of soldier: one who has learned what losing costs. And she still has fire.") + " Vanika bares her teeth, and the queen only smiles wider.";
        speech += " " + q("Put that with the Steele blood, and my daughters will be the strongest brood this planet has ever seen. Yes. Yes, we’ll do this.");

        var danePart = !pt.dane ? "" : "Dane lets out a long, low whistle and starts unbuckling his harness. " + (fought
            ? lost
                ? q("Mhen’ga, huh,") + " he rumbles to you, grinning. " + q("Last time I was on this rock I pinned you in the mud and had my way with you. Best part of that whole shitty job.") + " He tosses the harness on a cushion and cracks his knuckles. " + q("Good memories. Let’s make some more.")
                : q("Mhen’ga, huh,") + " he rumbles to you, rubbing his jaw. " + q("Last time I was on this rock you knocked my teeth loose in front of a swamp full of zil. And I still count that as a good day.") + " He tosses the harness on a cushion and cracks his knuckles. " + q("Let’s make some better memories here, boss.")
            : q("Mhen’ga, huh,") + " he rumbles to you. " + q("Spent a month on this rock with your cuz in my ear and zil all over me, and I couldn’t touch a single one. Got some good memories here anyway.") + " He tosses the harness on a cushion and cracks his knuckles. " + q("Let’s make better ones."));
        var syriPart = !pt.syri ? "" : pt.dane
            ? "Syri is already half out of her clothes, her own cock bobbing free. " + q(cap(H) + " hours, huh? I’ve done longer raids than that,") + " she says. " + q("Granted, with fewer naked ant-girls.")
            : "Syri is already kicking her pants off, her knotted cock bobbing free. " + q("Mhen’ga,") + " she says, shaking her head. " + q("I’ve been stuck on this rock more times than I can count, and this is the first time it ever threw me a party.") + " She grins at you. " + q(cap(H) + " hours, huh? I’ve done longer raids than that. Granted, with fewer naked ant-girls.");
        var petPart = !pt.pets ? (pt.van ? "You tell Vanika she’s off the leash for the night. She rolls her eyes, says this is stupid, and peels her catsuit down to her ankles anyway, letting her huge pink horsecock flop free. It’s already half hard." : "") : "You tell your pets they’re off the leash for the night. L.D.C. is out of his suit before you finish the sentence. The Forgehound unbuckles his harness slowly and sets his tools aside in a neat pile, the way he does everything." + (pt.van ? " Vanika rolls her eyes, says this is stupid, and peels her catsuit down to her ankles anyway, " + (pt.vc ? "letting her huge pink horsecock flop free." : "baring her slick pussy now that her cock is gone.") : "");

        out(para(
            arrive.join(" "),
            "You lay it out for Estallia: " + andList(["you"].concat(crewNames(pt))) + " with her handmaidens, for as long as everyone can keep going.",
            study,
            speech,
            "She claps all four hands together, and the chamber fills with gold myr: handmaidens and workers who came with her from Myrellion, every one of them grown and broad-hipped and bare-chested, their plush abdomens swaying behind them. They’ve clearly been waiting for this sort of thing.",
            danePart, syriPart, petPart
        ));
        P(function () { pc.changeLust(40); });
        P(function () { processTime(20); });
        P(function () { addButton(0, "Next", function () { orgyHandmaidens(pt); }); });
    }

    function orgyHandmaidens(arg) {
        var pt = normParty(arg);
        orgyHead(["MYR_GOLD_BATHERS"].concat(crewBusts(pt)));
        out(para(
            "The handmaidens don’t need instructions. They drag cushions and blankets into a great golden nest in front of the throne, then line up along it on their hands and knees, abdomens raised and swaying, their rear slits puffy and wet and pointed right at you.",
            body(
                "You take the first one in line by the hips and sink into her. A gold myr’s quim is snug and hot and drips honey-scented slick, and she moans into the cushions and pushes back against you as you start to thrust.",
                "You rear up over the first one in line and drop your weight across her abdomen, and she squeals happily as your " + cocks() + " find" + (multi() ? "" : "s") + " her slit. She’s snug and hot and drips honey-scented slick, and she braces her four arms and pushes back into every thrust.",
                "You wrap your coils around the first one in line, pinning her abdomen in place, and sink into her. She’s snug and hot and drips honey-scented slick, and she moans into the cushions as you squeeze and thrust."
            ) + (multi() ? " The rest of your cocks don’t go to waste: the handmaidens on either side shuffle over so that you’re never without a slit to fill." : ""),
            pt.dane ? "Next to you, Dane has a myr in each of his upper hands and a third pinned under his lower ones, and he’s fucking them in turn with the patience of a man who has done this before. Whenever he sinks into one, she gives a startled little squeak at his size, and then he knots her and the squeak becomes a long, wobbly moan." : "",
            pt.syri ? (pt.dane
                ? "Syri has claimed the far end of the line, where two handmaidens are fighting over who gets her first. She solves it by fucking one and making the other kiss her, and she looks incredibly pleased with herself about it."
                : "Next to you, Syri has two handmaidens fighting over who gets her first. She solves it by fucking one and making the other kiss her, and she looks incredibly pleased with herself about it. When she knots the first one, the myr lets out a squeal that turns every head in the chamber, and Syri just grins and keeps rocking her hips.") : "",
            !pt.pets && pt.van ? "Vanika waits at the edge of the nest for now, arms folded, pretending not to look at any of it, and failing. Every time a handmaiden moans, one of her long ears twitches toward the sound." :
            pt.pets ? "Your pets wait at the edge of the nest for now, watching. L.D.C. keeps leaning over to tell you how you’re doing. The Forgehound tells him to be quiet. " + (pt.van ? "Vanika pretends not to look at all, and fails." : "") : "",
            "It’s loud and sweaty and sticky, and it doesn’t stop. You lose count of the slits and the moans and the orgasms, theirs and yours. The handmaidens keep rotating through, and every one that’s been filled waddles off happily to sit on the cushions and drink honey wine with her sisters while the next one takes her place."
        ));
        cum(); cum();
        P(function () { processTime(180); });
        P(function () { addButton(0, "Next", function () { if (pt.pets) orgyPets(pt); else if (pt.van) orgyVanika(pt); else orgyLater(pt); }); });
    }

    // The pets' turn: about two more hours. Ten paragraphs or more (Nest's rule for sex scenes).
    function orgyPets(arg) {
        var pt = normParty(arg);
        orgyHead(["MYR_GOLD_BATHERS"].concat(petBusts(pt)));
        var vanPara, vanSteele;
        if (!pt.van) {
            vanPara = "";
            vanSteele = "";
        } else if (pt.vc) {
            vanPara = "Vanika holds out the longest. She sits on a cushion at the edge of it all with her arms folded and her ears flat, glaring at anyone who comes near, while her horsecock stands up stiff and flared between her thighs and gives her away completely. Then a handmaiden crawls up between her knees and closes her mouth around the flare, and Vanika’s resolve lasts about four seconds. She grabs the myr by the antennae, flips her onto her front and drives into her slit to the hilt, and the handmaiden’s happy wail fills the chamber.";
            vanSteele = "Then Vanika looks up at you over her handmaiden’s back, lips peeled from her teeth, still pounding away. " + q("Race you, rusher,") + " she says. You take the myr beside hers, and the two of you go at it side by side, hip to hip, each of you trying to make your own myr cum first. Vanika plays dirty. She reaches over and pinches your myr’s antenna, which makes her clench like a fist, and then she laughs right in your face. You call it a draw. She calls it a win. Her collar glows a happy blue either way.";
        } else {
            vanPara = "Vanika holds out the longest. She sits on a cushion at the edge of it all with her arms folded and her ears flat, glaring at anyone who comes near, and pretending her thighs aren’t pressed together. Then two handmaidens crawl over to her at once. One kisses her neck right above the collar, and the other pushes her knees apart and puts her mouth on Vanika’s slick pussy, and Vanika’s resolve lasts about four seconds. She grabs the myr by the antennae and grinds against her face, swearing under her breath.";
            vanSteele = "Then Vanika crooks a finger at you. She lies back on the cushions and pulls a handmaiden down on top of her, face to face, and tells you to get behind the myr. You do. Every thrust into the handmaiden’s slit grinds the myr down onto Vanika’s pussy, and between the two of them they’re moaning in two languages. Vanika reaches up past the myr’s shoulder, hooks a hand behind your neck and pulls you down into a hard, biting kiss. Her own collar glows a happy blue.";
        }
        var steeleLdc = body(
            "You walk over to L.D.C.’s handmaiden and kneel in front of her, and she opens her mouth for you without being asked. Now she’s getting it from both ends, L.D.C.’s quick strokes shoving her forward onto your " + cocks() + " and your thrusts shoving her back onto him, and she hums around you happily the whole time.",
            "You step over L.D.C.’s handmaiden from the front, your tauric body arching over her head, and she ducks under you and takes your " + cocks() + " into her mouth. L.D.C.’s quick strokes rock her forward onto you and back again, and every bounce of his hips sends her a little deeper down your shaft.",
            "You slither over to L.D.C.’s handmaiden and coil up in front of her, and she leans into your coils and takes your " + cocks() + " into her mouth. L.D.C.’s quick strokes rock her forward onto you and back again, and every bounce of his hips sends her a little deeper."
        );
        out(para(
            "When the first round winds down, the handmaidens notice your pets.",
            "Half a dozen of them crowd around L.D.C. at once, touching his long black ears and the gold hoops in them, and he looks like a man who has died and gone to the right place. " + q("Ladies. Ladies, please, one at a time. I’ve got all night.") + " He picks the broadest-hipped of them, bends her over a cushion and sinks his long laquine cock into her slit with a happy groan, ears flopping. He fucks fast and bouncy, exactly the way you’d expect from a bunny, and keeps up a running commentary the whole time. " + q("Oh, she’s squeezin’. Babe, she’s squeezin’ me. Steele, are you seein’ this?"),
            "The Forgehound takes longer to choose. He walks the line once, slowly, looking each myr over like a lump of ore, and then nudges one forward with a gentle hand. She lies back across a heap of cushions, and he steps over her, all six legs bracketing her body, and lowers his hindquarters until the thick, ridged shaft from his slit slides into her. She shrieks with delight. He fucks her the way he works a forge: steady, heavy strokes that never speed up and never let up, until she’s sobbing in myrish and clawing at the cushions.",
            vanPara,
            "You can’t just watch. " + steeleLdc,
            q("Teamwork, babe,") + " L.D.C. pants at you over her back, grinning, ears bouncing in time. " + q("Me and you. Who’d’ve thought.") + " He cums first, with a yelp, and the handmaiden moans around you as he fills her. You aren’t far behind. You pull back and paint her face and her heaving breasts with [pc.cum], and she licks her lips and thanks you, very politely, in myrish.",
            "When you’ve caught your breath, you go to see the Forgehound. He has his myr pinned and trembling under him, and two more have climbed up onto his armored back to watch from the best seat in the house. He looks at you, then at the handmaiden waiting beside him, and makes room without a word. " + body(
                "So you take her right there beside him, matching his slow, heavy rhythm stroke for stroke, until the two myr under you are holding hands across the cushions and cumming together.",
                "So you rear up over her right beside him, two tauric bodies side by side over two squirming myr, and match his slow, heavy rhythm stroke for stroke until the two of them are holding hands across the cushions and cumming together.",
                "So you coil around her right beside him and take her in time with his slow, heavy rhythm, stroke for stroke, until the two myr are holding hands across the cushions and cumming together."
            ),
            "The Forgehound grunts when he cums, one low note, and his whole huge frame shudders. Leithan seed pours out of his myr in a flood, and the two handmaidens on his back cheer like he’s just won a race. It’s the closest thing to a smile you’ve ever seen on him.",
            vanSteele,
            "You cum again, and again after that. The pets have the stamina of people who were locked in a foundry for a long time, and the handmaidens can’t get enough of them. Every time you look up, L.D.C. is in a different myr and the Forgehound has a few more riders on his back.",
            "When it finally calms down, your pets are sprawled across the nest with you. L.D.C. is flat on his back with honey in his ears and a handmaiden asleep on each arm. The Forgehound is lying down at last, three myr curled up against his warm flank" + (pt.van ? ", and Vanika is lying on her front with her chin on her arms, pretending she didn’t enjoy a single second of it. Her collar gives her away" : "") + ".",
            "Up on the throne, Estallia has watched every minute of it. " + q("Those " + (pt.van ? "three" : "two") + ",") + " she says, pointing with two fingers at once. " + q("Where did you find them?") + " You tell her: Zhèng Shi. She nods slowly, like a general taking notes. " + q("Bring me more prisoners like that, Steele, and I’ll build you a kingdom."),
            pt.dane ? "Dane has been watching the Forgehound work with something like professional respect. " + q("Big guy knows what he’s doing,") + " he tells you, which from Dane is high praise." : "",
            pt.syri ? "Syri has spent the whole time trying to talk L.D.C. into a game of cards for his earrings. He keeps saying yes, and she keeps losing track of the cards." : ""
        ));
        cum(); cum();
        P(function () { processTime(120); });
        P(function () { addButton(0, "Next", function () { orgyLater(pt); }); });
    }

    // Vanika's turn when she comes alone (only with her cock): about two more hours, ten paragraphs or more.
    function orgyVanika(arg) {
        var pt = normParty(arg);
        orgyHead(["MYR_GOLD_BATHERS", vanPic()]);
        var crewNow = pt.dane && pt.syri ? "Dane and Syri" : pt.dane ? "Dane" : "Syri";
        out(para(
            "When the first round winds down, the handmaidens notice Vanika.",
            "She’s still at the edge of the nest with her arms folded and her ears flat, glaring at anyone who comes near, while her horsecock stands up stiff and flared between her thighs and gives her away completely. Three handmaidens creep up on her at once, curious, antennae waving. One of them reaches out and runs a finger down the length of it, from flare to sheath, and Vanika’s whole body jerks. " + q("Hands off, bug,") + " she snaps. The myr does it again. Vanika doesn’t stop her.",
            "Her resolve lasts about four more seconds. Then a handmaiden crawls up between her knees and closes her mouth around the flare, and Vanika grabs the myr by the antennae, flips her onto her front and drives into her slit to the hilt. The handmaiden’s happy wail fills the chamber, and Vanika fucks her hard and fast and angry, like the myr owes her money, her tail lashing behind her.",
            "You can’t just watch. " + body(
                "You walk around to the front of Vanika’s handmaiden and kneel, and the myr opens her mouth for you without being asked. Now she’s caught between the two of you, Vanika’s thrusts shoving her forward onto your " + cocks() + " and yours shoving her back onto that horsecock, and she hums around you the whole time.",
                "You step over Vanika’s handmaiden from the front, your tauric body arching over her head, and she ducks under you and takes your " + cocks() + " into her mouth. Every thrust of Vanika’s hips rocks her forward onto you and back again, a little deeper each time.",
                "You slither around to the front of Vanika’s handmaiden and coil up in front of her, and she leans into your coils and takes your " + cocks() + " into her mouth. Every thrust of Vanika’s hips rocks her forward onto you and back again, a little deeper each time."
            ),
            "Vanika looks at you over the myr’s back, panting, lips peeled from her teeth. " + q("Don’t get any ideas, rusher,") + " she says. " + q("This ain’t teamwork. You’re just in the way.") + " Then she grabs your shoulder to steady herself, picks up the pace, and doesn’t let go. Her flare swells first; she cums with a growl that turns into a whine halfway through, and the handmaiden moans around you as Vanika floods her. You aren’t far behind. You pull back and paint the myr’s face and her heaving breasts with [pc.cum], and she licks her lips and thanks you both, very politely, in myrish.",
            "After that, the handmaidens won’t leave Vanika alone. They take turns on her lap and on their knees in front of her, two and three at a time, stroking her blue fuzz and playing with her long ears, and every time she says she’s done, one of them finds a way to change her mind. Her collar has gone from a wary glow to a steady, happy blue.",
            q("Race you,") + " she says the next time you look over, and tips her head at the two myr bent over the cushions beside her. You take one. She takes the other. " + body(
                "The two of you go at it side by side, hip to hip,",
                "You rear up over yours while Vanika plants her knees behind hers, side by side,",
                "You coil around yours while Vanika plants her knees behind hers, side by side,"
            ) + " each of you trying to make your own myr cum first. Vanika plays dirty. She reaches over and pinches your myr’s antenna, which makes her clench like a fist, and then she laughs right in your face. You call it a draw. She calls it a win.",
            pt.dane || pt.syri ? crewNow + (pt.dane && pt.syri ? " drift" : " drifts") + " over for a look partway through. " + (pt.syri ? "Syri watches Vanika with open professional interest. " + q("Okay, I take back everything I said about Jumpers,") + " she says. " + q("Some of it. A little.") + " Vanika tells her where she can stick it, and Syri laughs so hard she has to sit down." : "Dane watches Vanika with a soldier’s eye and a slow grin. " + q("She fights like that too?") + " he asks you. " + q("Worse,") + " you tell him, and Vanika flips you both off without missing a stroke.") : "",
            "Then Vanika crooks a finger at you. She lies back on the cushions and pulls a handmaiden down on top of her, face to face, and slides into the myr from below. " + q("Get behind her,") + " she orders. You do. With the two of you inside her at once, the handmaiden stops managing words in any language, and Vanika grins up at you past the myr’s shoulder like she’s won something. When you both cum, the myr collapses on top of her, and Vanika lets her stay there.",
            "When it finally calms down, Vanika is sprawled on her front in the middle of the nest with her chin on her arms and a handmaiden asleep across her back, pretending she didn’t enjoy a single second of it. Her collar gives her away.",
            "Up on the throne, Estallia has watched every minute of it. " + q("That one,") + " she says, pointing at Vanika. " + q("Where did you find her?") + " You tell her: Zhèng Shi. She nods slowly, like a general taking notes. " + q("Bring me more prisoners like that, Steele, and I’ll build you a kingdom.") + " Vanika says something rude about kingdoms, but she says it quietly."
        ));
        cum(); cum(); cum();
        P(function () { processTime(120); });
        P(function () { addButton(0, "Next", function () { orgyLater(pt); }); });
    }

    function orgyLater(arg) {
        var pt = normParty(arg);
        orgyHead(["MYR_GOLD_BATHERS"].concat(crewBusts(pt)));
        out(para(
            "Some hours later, the zil boys bring out trays of honey wine and fruit, and everyone takes a break that isn’t much of a break at all. A handmaiden settles in your lap and feeds you honey straight from her own breast, and you’re hard again before she’s halfway done.",
            pt.dane ? "Dane is sprawled on a pile of cushions with a myr riding him, two more licking his knot clean and a cup of wine in his fourth hand. " + q("This,") + " he announces to nobody in particular, " + q("is why I took the job.") + " Then he looks at you. " + q("Not the job with your cuz. This job. Your job. Just so we’re clear.") : "",
            pt.syri ? (pt.dane
                ? "Syri flops down next to him with her fur sticking up in every direction and steals his wine. " + q("I’ve been keeping score,") + " she says. " + q("I’m winning.") + " Dane points out that it isn’t a competition. Syri says that’s exactly what a loser would say, and goes straight back to the line of handmaidens to prove it."
                : "Syri flops down next to you with her fur sticking up in every direction and steals your wine. " + q("I’ve been keeping score,") + " she says. " + q("I’m winning.") + " You point out that it isn’t a competition. Syri says that’s exactly what a loser would say, and goes straight back to the line of handmaidens to prove it.") : "",
            !pt.pets && pt.van ? "Vanika is sitting cross-legged in the nest with a handmaiden braiding the fur on her ears, drinking honey wine like it might be taken away from her. When she catches you looking, she flips you off, but she doesn’t make the myr stop." :
            pt.pets ? "L.D.C. falls asleep for exactly ten minutes and wakes up ready to go again. The Forgehound eats a whole tray of fruit by himself, very neatly." + (pt.van ? " Vanika drinks the honey wine like it might be taken away from her." : "") : "",
            "Then it’s back to it. You fuck your way down the line of eager myr again, and again after that. The handmaidens are tireless and endlessly delighted with their alien guests, and between the honey and the wine and the musk hanging over the chamber, you never quite run out of steam.",
            "Through all of it, Estallia watches from her throne. The zil boys are still busy at her abdomen, but they aren’t enough for her any more, and you can see it. She shifts and squirms and drums her fingers on the armrests, and her one dark eye follows every thrust."
        ));
        cum(); cum();
        P(function () { processTime(240); });
        P(function () { addButton(0, "Next", function () { orgyQueen(pt); }); });
    }

    function orgyQueen(arg) {
        var pt = normParty(arg);
        orgyHead(["ESTALLIA_NUDE"].concat(crewBusts(pt)));
        var n = headCount(pt);
        var turns = [];
        if (pt.dane) turns.push("Dane goes next. He takes her abdomen in all four hands like it’s something precious and sinks in with a deep groan. Estallia makes a noise you’ve never heard from a War Queen before when his knot swells inside her, and the two of them stay locked together for a long time while he grinds and pours into her. " + q("Strong,") + " she pants. " + q("I knew it. Strong."));
        if (pt.syri) turns.push((pt.dane ? "Then it’s Syri’s turn. " : "Syri goes next. ") + "She climbs up with a grin, her cock throbbing and her knot already swelling. " + q("Hope you like gamers,") + " she says. " + q("We’ve got great stamina.") + " She does too: she ties with the queen and keeps rocking her hips long after anyone else would have stopped, until Estallia is shaking and laughing and cursing in myrish all at once.");
        if (pt.pets) {
            turns.push("L.D.C. hops up after that, ears swinging, and fucks the War Queen with quick, bouncing strokes while telling her she’s the most beautiful thing he’s ever seen. Estallia laughs at him. Then she stops laughing, because he turns out to be very good at this, and by the time he cums in her with a yelp she has two hands wrapped around his ears.");
            turns.push("The Forgehound has to work for his turn. He rears up and plants his forelegs on the back of the throne, and the whole dais creaks as he settles his weight over her abdomen and finds her slit with that thick, ridged shaft. He takes the queen slow and heavy, the way he takes everything, and she holds onto the armrests and lets him, eye half-closed. When he finishes, she pats his armored foreleg like a general patting a good warhorse.");
        }
        if (pt.van) turns.push(pt.vc
            ? "Vanika goes last. She doesn’t ask; she just climbs up, grabs two of the queen’s antennae for handholds and shoves her horsecock in to the flare. " + q("This is for every time somebody told me to bow,") + " she growls, and fucks the War Queen like she’s trying to win a fight. Estallia loves it. When Vanika’s flare swells and she floods the queen’s egg chamber, they’re both yelling."
            : "Vanika has nothing to give the queen’s eggs now, so Estallia pulls her up onto the throne instead and settles her in her lap. Two of the queen’s hands slide between Vanika’s legs while the others take their turns, and Vanika cums on those thick bronze fingers, cursing, with her face buried between two enormous breasts.");
        out(para(
            "At last the queen loses her patience. " + q("Enough!") + " she bellows, and the whole court freezes. She sweeps the zil boys aside with two hands and pushes her vast abdomen all the way out through the back of the throne, so that its dripping slit faces the " + numWord(n) + " of you. " + q("My handmaidens can’t carry eggs. I can. All of you. Now."),
            "You go first. " + body(
                "You climb up onto the throne’s lip and sink into her, and her abdomen swallows " + (multi() ? "your cocks" : "you") + " to the root with a wet, eager squelch.",
                "You rear up over her abdomen and settle your weight across it, and her quim swallows " + (multi() ? "your cocks" : "you") + " to the root with a wet, eager squelch.",
                "You coil around the base of her abdomen and pull yourself into her, and her quim swallows " + (multi() ? "your cocks" : "you") + " to the root with a wet, eager squelch."
            ) + " " + q("There you are,") + " she sighs. You fuck her slow and deep, with the stamina of somebody who has been doing nothing else all day, and when you cum it’s a long, heavy load right into her egg chamber.",
            turns.join("\n\n"),
            "By the end of it, the queen’s abdomen is visibly swollen and drooling a mixture of cum and honey down the back of her throne. Estallia slumps in her cushions with all four arms hanging limp, utterly content.",
            q("Good,") + " she murmurs, patting her belly. " + q("Very good. Those will take, every one of them. In a week I’ll lay them, and they’ll go up to the nursery with the rest of my brood.") + " She looks at the " + numWord(n) + " of you with naked fondness. " + q(andList(traits(pt)) + ". My people will be remade stronger than they ever were.")
        ));
        cum();
        P(function () { processTime(120); });
        P(function () { addButton(0, "Next", function () { orgyEnd(pt); }); });
    }

    function orgyEnd(arg) {
        var pt = normParty(arg);
        orgyHead(crewBusts(pt).concat(petBusts(pt)));
        var leave;
        if (pt.dane) leave = "Dane is already up and buckling his harness back on, moving a little stiffly. He catches your eye and smirks. " + q("Good memories, boss. Told you.") + (pt.syri ? " Syri is still asleep face-down in a pile of cushions behind him, snoring. He scoops her up in his lower arms without waking her and heads for the door. " + q("I’ve got her. See you on the ship.") : " He gives your shoulder a squeeze on his way out. " + q("See you on the ship."));
        else leave = "Syri is still asleep face-down in a pile of cushions, snoring, with a handmaiden using her tail as a pillow. When she finally wakes up she stretches until her spine pops, looks around at the wreckage, and grins at you. " + q("Okay. New high score.") + " She finds her jacket under a sleeping myr and heads for the door. " + q(syriCrew() ? "See you on the ship." : "You know where to find me. Burt’s. Same stool.");
        out(para(
            "When it’s finally over, about " + hoursWord(pt) + " hours after it started, you wake up in a heap of cushions, sticky with honey and sore in the best way. A handmaiden is asleep on your legs. The chamber smells like a bakery that also hosted a very loud party.",
            leave,
            !pt.pets && pt.van ? "Vanika is already dressed, sitting on the steps of the dais with her collar glowing a sleepy blue. She waits for you without being told to, falls in beside you on the way out, and only looks back at the throne once." :
            pt.pets ? "L.D.C. is asleep on the Forgehound’s back, and the Forgehound carries him out like that, very carefully, collars glowing blue in the half-light." + (pt.van ? " Vanika follows them, yawning, and only looks back at the throne once." : "") + " They’ll be on the ship when you get there." : "",
            "Up on the throne, Estallia is fast asleep, both pairs of hands folded over her swollen abdomen, smiling."
        ));
        var s = 4 + rnd(4), d = pt.dane ? 3 + rnd(4) : 0, y = pt.syri ? 3 + rnd(3) : 0;
        var l = pt.pets ? 2 + rnd(3) : 0, h = pt.pets ? 2 + rnd(3) : 0, v = pt.van && pt.vc ? 2 + rnd(3) : 0;
        addEggs(s, d, y, l, h, v);
        setF("TN_EC_ORGIES", num("TN_EC_ORGIES") + 1);
        setF("TN_EC_SEXED", 1);
        P(function () { processTime(40); });
        P(function () { pc.energy(-30); });
        P(function () { addButton(0, "Next", mainGameMenu); });
    }

    /* ---------- The chamber ---------- */
    function chamberLine() {
        var list = clutches(), t = now();
        var fresh = list.filter(function (x) { return x.L <= t && !x.a; });
        var lines = [];
        if (fresh.length) {
            var n = 0; fresh.forEach(function (x) { n += total(x); x.a = 1; });
            saveClutches(list);
            lines.push("When she sees you, Estallia raises a hand. " + q("Steele! Your eggs came out this week, all " + numWord(n) + " of them, fat and healthy. My girls carried them up to the nursery. Go and see them."));
        } else if (carrying()) {
            lines.push("Estallia keeps one hand resting on the curve of her abdomen, where your eggs are still growing.");
        }
        lines.push("Behind the throne, a short ramp leads north up to the royal nursery, and a wide doorway to the south opens onto the cleared fields where the older kids help farm.");
        return lines.join(" ");
    }
    function firstFree() {
        for (var i = 0; i < MENU_SLOTS.length; i++) if (!P(function () { return window.hasButton(MENU_SLOTS[i]); }, false)) return MENU_SLOTS[i];
        return -1;
    }
    function inChamber() {
        if (!on() || !colonyHere()) return;
        out("\n\n" + chamberLine());
        if (!met()) return;
        var a = firstFree();
        if (a >= 0) P(function () { addButton(a, "Sex", sexMenu, "Sex", "See what the War Queen wants from her savior."); });
        var b = firstFree();
        if (b < 0) return;
        if (!orgyKey()) P(function () { addDisabledButton(b, "Myr Orgy", "Myr Orgy", "You’d want Dane or Syri along for this one. Recruit Dane (Dane Crew), or recruit Syri and become at least friends with benefits with her."); });
        else if (!hasCock()) P(function () { addDisabledButton(b, "Myr Orgy", "Myr Orgy", "This one is all about dicking the myr. You need a cock."); });
        else P(function () { addButton(b, "Myr Orgy", orgyStart, "Myr Orgy", "Bring Dane or Syri (or both), maybe your pets from Zhèng Shi, and spend about ten hours with the queen and her handmaidens (twelve with the pets)."); });
    }
    function hookChamber() {
        if (typeof window.myrMhengaChamber !== "function") return false;
        var make = function (orig) {
            var w = function () {
                var r = orig.apply(this, arguments);
                if (r) return r;
                try { inChamber(); } catch (err) { dbg("Chamber hook failed: " + err); }
                return r;
            };
            return w;
        };
        if (typeof window.tnWrap === "function") return window.tnWrap(window, "myrMhengaChamber", MARK, make);
        var cur = window.myrMhengaChamber, c = cur;
        while (c) { if (c[MARK]) return true; c = c.__tnOriginal; }
        var w = make(cur); w[MARK] = true; w.__tnOriginal = cur;
        window.myrMhengaChamber = w;
        return true;
    }

    /* ======================================================================
       FAMILY SCENES (Royal Nursery and Brood Fields only). Wholesome, nothing adult.
       ====================================================================== */
    function famStart(title) {
        P(function () { clearOutput(); }); P(function () { clearMenu(); });
        P(function () { showBust(""); }); P(function () { showName(title); }); P(function () { author("Claude"); });
    }
    function nurse(c) {
        var pr = c.pr;
        return pick([
            "The nursemaid on duty, a soft-spoken worker with flour on her lower hands, beams at you. " + q("Look, little ones! Your " + c.T.toLowerCase() + " came all the way down from the stars to see you, didn’t " + pr.s + "?"),
            "The head nursemaid gives you a four-armed bow. " + q("They always settle better when their " + c.T.toLowerCase() + " has been by. " + pr.S + " " + pr.v("has", "have") + " the right smell, the queen says."),
            "A young nursemaid waves you in. " + q("Oh good, it’s you. I was hoping their " + c.T.toLowerCase() + " would come. " + pr.v("Is", "Are") + " " + pr.s + " staying long?") + " she asks the room at large, and then blushes and corrects herself. " + q("Are you, I mean. Sorry. I talk to the little ones all day.")
        ]);
    }
    function crewLine(c, stage) {
        var L = [];
        if (c.dane) L.push([
            "Dane came down with you. He stands by the egg racks with his arms folded and pretends he isn’t counting his, but you catch him resting one huge hand on the warm shell of each in turn. " + q("Tough little shells,") + " he mutters. " + q("Good."),
            "Dane came along too. Within a minute he has a hatchling asleep in each of his four hands and an expression of total, terrified concentration. " + q("Nobody talk,") + " he whispers.",
            "Dane came along too, and he gets down on the rug on all fours so the little ones can climb him like a mountain. They do. He lets them.",
            "Dane came along too. He sits cross-legged with his kids and shows them how to make a fist properly, thumb outside, and the nursemaids pretend not to see.",
            "Dane came along. His daughters drag him off to see a fort they built, and he inspects it like a drill sergeant, and they’ve clearly never been prouder.",
            "Dane came along and he’s already out between the rows, swinging a hoe in each of his four hands and losing a race against two of his girls. He insists he’s letting them win. He isn’t."
        ][stage]);
        if (c.syri) L.push([
            "Syri came too. She crouches by the racks with her nose almost touching a shell. " + q("You think they can hear us in there? Hey. Hey, it’s your mom. Kind of. Long story.") + " The egg doesn’t answer, which she seems to take as a good sign.",
            "Syri came too, and she’s holding one of her hatchlings at arm’s length like it might explode. It sneezes on her. " + q("Okay,") + " she says. " + q("Okay. We’re cool now. Right?"),
            "Syri came too. She teaches the little ones to growl, which the nursemaids definitely did not ask for.",
            "Syri came too. She is losing a tickle fight with three of her daughters and making no real effort to win it.",
            "Syri came too. Her girls want to know about her games, and within ten minutes she’s drawing maps on a slate and explaining a dungeon raid to an audience that hangs on every word.",
            "Syri came too. She is lying in the shade at the end of a row, supervising, which she insists is a real job. Her daughters bring her water anyway."
        ][stage]);
        return L.join("\n\n");
    }

    var FAM = [
        // 0: Eggs (0 to 2 months)
        [
            { label: "See the Eggs", tip: "Visit the egg racks.", run: function (c) {
                return para(
                    "The nursery’s brood room is warm and quiet and dim, lit by soft amber lamps. Rows of wax-lined racks run along the walls, each one cradling eggs the size of melons, and a pair of nursemaids walk slowly between them turning each egg a little every hour.",
                    nurse(c),
                    "They show you yours: " + c.N + " pale golden " + (c.n === 1 ? "egg" : "eggs") + " in their own rack, with a little tag in myrish glyphs. When you hold your hand close to a shell you can feel the warmth coming off it, and very faintly, if you’re patient, something inside shifts.",
                    crewLine(c, 0),
                    "You stay a while, just watching them. It’s strangely peaceful."
                );
            } },
            { label: "Talk to Them", tip: "The nursemaids say the eggs can hear. Tell them about the stars.", run: function (c) {
                return para(
                    "The nursemaids swear the eggs can hear voices by now, so you pull a stool up to the rack and talk.",
                    "You tell them about your ship, and about the stars between here and the core worlds, and about their grandfather, Victor Steele, who made a career out of going places nobody had been. You tell them that their mother is the bravest queen on two worlds. You tell them Mhen’ga is a good place to grow up: warm, green, and full of things to climb.",
                    "One of the eggs rocks very slightly in its cradle. The nursemaid at your shoulder smiles. " + q("That one likes your voice."),
                    crewLine(c, 0),
                    "When you get up to go, you find you’ve been talking for most of an hour."
                );
            } },
            { label: "Candle Them", tip: "Help the nursemaids hold a lamp to the shells.", run: function (c) {
                return para(
                    "It’s candling day. The nursemaids hand you a small, bright lamp and show you how to hold it against a shell so the light glows through.",
                    "Inside each egg is a dark little shape, curled up tight. You can make out the bump of a head, the thin lines of what will be antennae, and if you watch long enough, the tiniest flutter of movement.",
                    c.n > 1 ? "The nursemaids note each one in a ledger. " + q("Strong,") + " one of them says, " + q("strong, strong, oh, this one is kicking, strong.") : "The nursemaid notes it in her ledger. " + q("Strong,") + " she says. " + q("Very strong."),
                    crewLine(c, 0),
                    "You hand the lamp back carefully, as though it might break, and the nursemaid pats your arm."
                );
            } }
        ],
        // 1: Hatchlings (2 to 5 months)
        [
            { label: "Hold Them", tip: "Sit with your hatchlings.", run: function (c) {
                return para(
                    "The hatchlings live in a round, cushioned room off the brood room, where they sleep in a big golden pile under a warming lamp. Myr hatch small: a newborn fits in the crook of your arm, with soft, still-pale chitin, a round little abdomen and two pairs of stubby arms that grab at everything.",
                    nurse(c),
                    "The nursemaid passes your " + c.kids + " to you one at a time. " + looks(c) + " The first one grabs your finger with all four hands at once and won’t let go.",
                    crewLine(c, 1),
                    "You hold them until they’re all asleep again, then lay them back in the pile, where they wriggle together into a warm, buzzing heap."
                );
            } },
            { label: "Feeding Time", tip: "Help feed them from the honey stores.", run: function (c) {
                return para(
                    "It’s feeding time, and the nursery smells wonderful. Along one wall stand the honey stores: big waxed vats sealed with wooden lids, and next to them a row of food bins full of mashed fruit and soft, sweet grain that the older kids grow in the fields.",
                    "A nursemaid ladles honey and mash into little wooden bowls, and you sit on the floor with your hatchlings and feed them with a small spoon. They are not neat about it. They are very enthusiastic about it. Within five minutes there is honey in their antennae, honey in your hair and honey somewhere you’ll be finding it for days.",
                    "One of them figures out how to hold her own spoon with her lower hands while she grabs yours with her upper hands, and looks so proud of herself that the nursemaids clap.",
                    crewLine(c, 1),
                    "When they’re done, they’re round-bellied and sleepy, and the nursemaids wipe everyone down with warm cloths, you included."
                );
            } },
            { label: "Nap Time", tip: "Stay through nap time.", run: function (c) {
                var pr = c.pr;
                return para(
                    "You arrive just as the nursemaids are dimming the lamps for nap time. The hatchlings have other ideas, and one of yours is buzzing her tiny wings and crawling over everyone else in the pile.",
                    "You sit down on the cushions and pick her up, and she settles against your chest almost at once, listening to your heartbeat. Then the rest of your " + c.kids + " crawl over to see what she’s found, and before long you have a lapful of warm, dozing hatchlings and can’t move at all.",
                    "The head nursemaid tiptoes past and smiles. " + q("Their " + c.T.toLowerCase() + " is the best nap spot in the nursery,") + " she whispers to a younger nursemaid. " + q("Don’t wake " + pr.o + "."),
                    crewLine(c, 1),
                    "You don’t mind. You stay there until the nap is over."
                );
            } }
        ],
        // 2: Little Ones (5 months to 2 years)
        [
            { label: "First Steps", tip: "Watch them toddle about the play room.", run: function (c) {
                return para(
                    "Your " + c.kids + " have moved into the play room, where the floor is padded and the furniture is low. Myr children get onto their feet faster than humans do, and right now they are wobbling around on two legs with all four arms out for balance, falling over, laughing, and getting up again.",
                    looks(c),
                    "One of them sees you come in and makes a beeline for you, stumbling the whole way, shouting " + q(c.T + "! " + c.T + "!") + " She doesn’t quite make it, but she lands on your feet, which seems to count.",
                    crewLine(c, 2),
                    "You spend the afternoon on the floor, being climbed on."
                );
            } },
            { label: "Block Tower", tip: "Build a tower with them in the play room.", run: function (c) {
                return para(
                    "The play room has a big basket of wooden blocks, carved and polished by the colony’s carpenters, and your " + c.kids + " have decided that today the two of you are building the tallest tower in the whole hive.",
                    "It goes about how you’d expect. You stack, they stack, someone knocks it over with an elbow, and everyone shrieks with laughter and starts again. Four hands each turn out to be very useful for building and even more useful for knocking things down.",
                    "On the fifth try the tower gets taller than the smallest one, who stands next to it on her tiptoes and announces to the nursemaids that " + q("my " + c.T.toLowerCase() + " is the best at towers."),
                    crewLine(c, 2),
                    "Then it falls over again. Nobody minds."
                );
            } },
            { label: "Antenna Games", tip: "Play the myr kids’ game with them.", run: function (c) {
                return para(
                    "The little ones are playing a game you’ve never seen before: they touch antennae, wiggle them, and then shriek with laughter. A nursemaid explains that myr talk a little with their antennae, by touch and scent, and the little ones are learning by making silly faces with them.",
                    "You don’t have antennae, but your " + c.kids + " decide that doesn’t matter. They make you hold two fingers up on top of your head and copy their wiggles, and every time you get one wrong they laugh until they fall over.",
                    "Then one of them puts her forehead against yours, very seriously, and wiggles her antennae against your fingers. The nursemaid smiles. " + q("That one means ‘mine’,") + " she says. " + q("As in, my family."),
                    crewLine(c, 2),
                    "You keep your fingers up for the rest of the visit."
                );
            } }
        ],
        // 3: Small Kids (2 to 5 years)
        [
            { label: "Story Time", tip: "Tell them a story at bedtime.", run: function (c) {
                return para(
                    "You arrive at bedtime, and the nursemaids are happy to hand the story over to you. Your " + c.kids + " pile onto a big floor cushion in their sleeping clothes, eyes wide.",
                    "You tell them about the time you landed on a world covered in jungle, with a ship full of strange things, and met a queen with two big swords who decided not to fight you after all. They know who it’s about by the halfway point, and they all shout it out at once.",
                    q("Mama’s the queen!") + " " + q("Mama’s got the swords!") + " " + q("Did you win, " + c.T + "?"),
                    "You tell them nobody had to win. That was the best part.",
                    crewLine(c, 3),
                    "By the end, half of them are asleep and the other half are pretending not to be. You help the nursemaids tuck them in."
                );
            } },
            { label: "Bug Hunt", tip: "Take them out to the nursery garden to look at Mhen’ga’s critters.", run: function (c) {
                return para(
                    "Behind the nursery there’s a small walled garden, safe and shady, where the little ones are allowed to dig and explore. Today your " + c.kids + " are on a bug hunt, and they’ve decided you’re in charge.",
                    "Mhen’ga has plenty to find. They turn over stones and peer under leaves and bring you every beetle and shiny-winged thing they can catch in cupped hands, for your inspection, and then let them go again because the nursemaids say so. One of them finds a tiny frog and is convinced it’s a dragon.",
                    "On the way back in, the smallest one takes your hand and keeps it. " + q("When I’m big I’m going to have a garden,") + " she tells you. " + q("A huge one. For the whole hive."),
                    crewLine(c, 3),
                    "You tell her that sounds like a good plan."
                );
            } },
            { label: "Big Questions", tip: "Answer whatever they want to know.", run: function (c) {
                var pr = c.pr;
                return para(
                    "Your " + c.kids + " have reached the age of questions, and they have saved them all up for you.",
                    q("Why is the sky blue?") + " " + q("Do you have a house in space?") + " " + q("Is your ship faster than a zil?") + " " + q("Why don’t you have four arms?") + " " + q("Can I come in your ship?") + " " + q("Do stars have honey?"),
                    "You answer every one as best you can. When they ask why you don’t live here all the time, one of the nursemaids answers for you. " + q("Your " + c.T.toLowerCase() + " has very important work out in the stars,") + " she says, " + q("and " + pr.s + " always " + pr.v("comes", "come") + " back to see you. That’s what matters."),
                    crewLine(c, 3),
                    "That seems to satisfy them. Then the smallest one asks whether stars have honey again, because you didn’t answer that one properly."
                );
            } }
        ],
        // 4: Big Kids (5 to 10 years)
        [
            { label: "Lessons", tip: "Sit in on their lessons.", run: function (c) {
                return para(
                    "Your " + c.kids + " are in the nursery’s schoolroom now: a bright room full of slates and low desks, where an old soldier-turned-teacher drills them on numbers, myrish letters and the common language the colonists speak.",
                    "They’re thrilled to have you there. Every hand goes up for every question, all four of each child’s hands in some cases, and they keep looking over at you to make sure you saw. When the teacher asks about other worlds, one of yours stands up and gives a short, very confident speech about your ship that is only about half true.",
                    "At the end of the lesson, they each show you a slate with their name written on it in two alphabets.",
                    crewLine(c, 4),
                    "You tell them all their handwriting is excellent. Some of it even is."
                );
            } },
            { label: "Garden Boxes", tip: "Help them get their first seedlings started.", run: function (c) {
                return para(
                    "The older nursery kids each get a wooden garden box on the sunny side of the building, to learn on before they go down to the real fields. Your " + c.kids + " are planting today, and they want your help.",
                    "You kneel with them in the dirt and show them how to make the hole with a finger, drop in the seed and pat the soil down without squashing it. They’re very serious about it. One of them labels each row with a little painted stick. Another one names each seed.",
                    q("When I go down to the fields,") + " one of them tells you, " + q("I’m going to grow the most food. More than anyone. So nobody in the hive is ever hungry."),
                    crewLine(c, 4),
                    "You both have dirt up to your elbows when you’re done. The nursemaids send you to wash."
                );
            } },
            { label: "Show and Tell", tip: "They’ve got something to show you.", run: function (c) {
                var pr = c.pr;
                return para(
                    "Your " + c.kids + " have been waiting for you all week. They’ve made you things.",
                    "There’s a drawing of your ship, with the queen standing on top of it holding both swords. There’s a carved wooden zil, slightly lopsided. There’s a jar of honey with a ribbon on it, and a very long poem about the jungle that rhymes most of the time.",
                    "The head nursemaid watches from the doorway. " + q("They’ve been asking every day when their " + c.T.toLowerCase() + " was coming,") + " she tells you quietly. " + q("Every day. They were so worried " + pr.s + " " + pr.v("would", "would") + " miss it."),
                    crewLine(c, 4),
                    "You take everything they give you, and you mean it when you say you’ll keep it all."
                );
            } }
        ],
        // 5: In the Fields (ten and up)
        [
            { label: "Help Farm", tip: "Spend the morning working the fields with them.", run: function (c) {
                return para(
                    "Out in the Brood Fields, your " + c.kids + " are hard at work. They’ve shot up since the nursery, all long limbs and gleaming chitin, and the farm hands treat them as part of the crew now.",
                    looks(c),
                    "They hand you a hoe and put you to work between the rows of sweet tubers. Working with four arms, they clear a row twice as fast as you, and they’re very kind about it. They explain everything as they go: which plants feed the hive, which ones go to the honey makers, which ones the zil traders want, and how to tell when the berry vines are ready.",
                    crewLine(c, 5),
                    "By noon you’re sunburnt and sore, and you have learned more about farming on Mhen’ga than you ever thought you would."
                );
            } },
            { label: "Lunch Break", tip: "Share a meal with them in the shade.", run: function (c) {
                return para(
                    "The farm hands break for lunch in the shade of a big, broad-leafed tree at the edge of the field, and your " + c.kids + " drag you along.",
                    "Lunch is flatbread, cold sweet tubers and a jug of honey water, passed from hand to hand to hand to hand. Your " + c.kids + " argue about who grew the best tuber, argue about which zil trader tells the best stories, and ask you what the food is like on other worlds. When you describe a burger, they are horrified.",
                    q("Mama says we’ll feed the whole colony one day,") + " one of them tells you. " + q("Like the old hives on Myrellion. But better, because nobody’s fighting."),
                    crewLine(c, 5),
                    "You stay until the bell calls them back to work."
                );
            } },
            { label: "Their Plans", tip: "Ask what they want to do with their lives.", run: function (c) {
                var pr = c.pr;
                return para(
                    "You walk the edge of the fields with your " + c.kids + " in the late afternoon and ask what they want to do when they’re grown.",
                    "They all have answers. One wants to run the fields one day. One wants to learn to fly a ship like you. One wants to be a soldier like the queen’s guard, and one wants to be a teacher at the nursery. One of them says she just wants to stay right here, where things grow, and the others don’t tease her for it.",
                    q("You can do any of it,") + " you tell them. They look at each other.",
                    q("We know,") + " the eldest says. " + q("Mama says so too. She says our " + c.B.toLowerCase() + " gave us a whole world to grow up on, and " + pr.s + " " + pr.v("doesn’t", "don’t") + " give anything small."),
                    crewLine(c, 5),
                    "You walk them back to the farmhouse as the sun goes down."
                );
            } }
        ]
    ];

    function famMenu(where) {
        var list = clutches(), L = laid(list), t = now();
        var fields = where === "fields";
        famStart(fields ? "Brood\nFields" : "Royal\nNursery");
        var mine = L.filter(function (x) { return fields ? stageOf(x) === FIELDS : stageOf(x) < FIELDS; });
        if (!mine.length) {
            out(fields ? "None of your kids are old enough for the fields yet. They come down here when they’re ten." : "None of your clutches are in the nursery right now.");
            P(function () { addButton(14, "Back", mainGameMenu); });
            return;
        }
        out((fields ? "Your kids in the fields:" : "Your clutches in the nursery:") + "\n" + mine.map(function (x) { return "\n" + clutchLine(x, list); }).join(""));
        mine.slice(0, 13).forEach(function (x, i) {
            P(function () { addButton(i, clutchLabel(x, list), function () { clutchMenu(x, where); }, clutchLabel(x, list), cap(ageText(x)) + ". " + STAGES[stageOf(x)].name + "."); });
        });
        P(function () { addButton(14, "Back", mainGameMenu); });
    }
    function clutchMenu(x, where, stageOverride) {
        var list = clutches();
        var s = stageOverride === undefined ? stageOf(x) : stageOverride;
        famStart(where === "fields" ? "Brood\nFields" : "Royal\nNursery");
        out(clutchLine(x, list) + " " + STAGES[s].name + "." + (stageOverride !== undefined ? " (All Ages: reading the " + STAGES[s].name + " scenes.)" : ""));
        FAM[s].forEach(function (sc, i) {
            P(function () { addButton(i, sc.label, function () { runFam(x, where, s, i, stageOverride !== undefined); }, sc.label, sc.tip); });
        });
        if (settings.preview) P(function () { addButton(5, "All Ages", function () { previewMenu(x, where); }, "All Ages", "Testing: read the scenes for any age."); });
        P(function () { addButton(14, "Back", function () { famMenu(where); }); });
    }
    function previewMenu(x, where) {
        famStart("All\nAges");
        out("Pick a stage to read its scenes. Time doesn’t pass.");
        STAGES.forEach(function (st, i) { P(function () { addButton(i, st.name, function () { clutchMenu(x, where, i); }); }); });
        P(function () { addButton(14, "Back", function () { clutchMenu(x, where); }); });
    }
    function runFam(x, where, s, i, preview) {
        var c = ctx(x);
        famStart(where === "fields" ? "Brood\nFields" : "Royal\nNursery");
        out(FAM[s][i].run(c));
        if (!preview) P(function () { processTime(40 + rnd(30)); });
        P(function () { addButton(0, "Next", function () { clutchMenu(x, where, preview ? s : undefined); }); });
    }

    /* ---------- The four rooms ---------- */
    function doorsOpen() { return on() && colonyHere(); }
    function nurseryKids() { return laid().filter(function (x) { return stageOf(x) < FIELDS; }); }
    function fieldKids() { return laid().filter(function (x) { return stageOf(x) === FIELDS; }); }
    function broodButton() {
        if (nurseryKids().length) P(function () { addButton(0, "Your Brood", function () { famMenu("nursery"); }, "Your Brood", "Spend some time with your daughters."); });
    }
    function kidsButton() {
        if (fieldKids().length) P(function () { addButton(0, "Your Kids", function () { famMenu("fields"); }, "Your Kids", "Spend some time with your daughters in the fields."); });
    }
    function nurseryRoom() {
        var inN = nurseryKids();
        out("The royal nursery fills the floor above the throne room, up a short ramp behind Estallia’s throne. It’s warm and calm and smells of honey and clean linen. Amber lamps glow over rows of wax-lined egg racks, and through a round doorway you can see a cushioned room where the hatchlings sleep in a big golden pile.");
        out("\n\nNursemaids move quietly between the racks, turning eggs and checking on the little ones. Most of the brood here is Estallia’s zil hybrids, tiny winged things buzzing in their sleep" + (inN.length ? ", but your own " + (inN.length === 1 ? "clutch has its" : "clutches have their") + " own corner, marked with a little painted star." : ". There’s an empty rack in the corner with a little painted star on it, waiting."));
        if (carrying() && !inN.length) out(" A nursemaid tells you the queen is still carrying your eggs.");
        out("\n\nThe nursery stores are through an archway to the east.");
        broodButton();
        return false;
    }
    function storesRoom() {
        out("This end of the nursery sits above the embassy hall. Along one wall stand the honey stores: big waxed vats sealed with wooden lids, and next to them a row of food bins full of mashed fruit and soft, sweet grain from the fields, all of it for the babies. A nursemaid is ladling the day’s portions into little wooden bowls.");
        out("\n\nPast the stores are the bright play room, with its padded floor and low furniture, and a schoolroom full of slates and small desks for the older kids. Stairs lead down to the embassy, and the egg racks of the royal nursery are through the archway to the west.");
        broodButton();
        return false;
    }
    function fieldsRoom() {
        var inF = fieldKids();
        out("South of the throne room, the colony has cleared a broad stretch of jungle and turned it into farmland. Neat rows of sweet tubers, berry vines and tall, honey-scented ferns run all the way to the treeline, watered by little channels dug from a stream.");
        out("\n\nYoung myr work the rows in groups, learning the trade from older farm hands: the kids who have grown out of the nursery and come down here to help feed the hive.");
        out(inF.length ? " A few of them wave to you from the rows: yours." : " None of yours are old enough to work out here yet.");
        out(" The farmhouse is to the east.");
        kidsButton();
        return false;
    }
    function farmhouseRoom() {
        var inF = fieldKids();
        out("A long farmhouse with a thatched roof stands at the east end of the Brood Fields. Out front are drying racks hung with tubers and herbs, and stacks of storage bins waiting to go up to the hive. Young farm hands carry baskets in from the rows, sort them, and haul the best of it off toward the nursery stores.");
        out("\n\nThe fields stretch away to the west. To the east, a new gate in Esbeth’s palisade lets the farm hands bring their harvest straight into town.");
        if (inF.length) out(" Some of your daughters are sorting the day’s harvest on the porch.");
        kidsButton();
        return false;
    }
    var ROOMS = { nursery: nurseryRoom, stores: storesRoom, fields: fieldsRoom, farmhouse: farmhouseRoom };

    // Lines for the game's own rooms next to the new doors.
    var EXTRA = {
        "GOLD MYR EMBASSY": "A wide set of stairs at the back of the hall leads up to the nursery stores.",
        "WEST ESBETH 2": "A new gate in the palisade to the west opens onto the gold myr’s farm."
    };
    function findRoom(idx) { return P(function () { return findRoomByName("ARA ARA.MHEN’GA." + idx); }, null); }
    function hookRooms() {
        Object.keys(EXTRA).forEach(function (idx) {
            var r = findRoom(idx);
            if (!r || typeof r.runOnEnter !== "function" || r.runOnEnter[MARK]) return;
            var orig = r.runOnEnter;
            var w = function () {
                var res = orig.apply(this, arguments);
                if (!res && doorsOpen() && P(function () { return getCurrentLocation() === idx; }, false)) out("\n\n" + EXTRA[idx]);
                return res;
            };
            w[MARK] = true; w.__tnOriginal = orig;
            r.runOnEnter = w;
        });
    }

    /* ---------- Settings page ---------- */
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    var SPEED_TEXT = { 1: "Normal (game time)", 12: "Fast (a year passes in a month)", 52: "Fastest (a year passes in a week)" };
    // Mod libraries: with TN_MenuKit loaded, settings lines become checkbox and dropdown rows.
    function kitPage(MK, L) {
        var out = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk != null) { if (buf.length) { out += MK.text(buf.join("\n")); buf = []; } out += x.mk; }
            else buf.push(x);
        });
        if (buf.length) out += MK.text(buf.join("\n"));
        return MK.page(out);
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "speed") act("speed:" + v);
            else if (key === "preview" && !!settings.preview !== !!v) act("preview");
            MK.redraw(root, pageHtml(), pageBind);
        });
    }
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see Estallia’s court.";
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("Once Queen Estallia’s colony is on Mhen’ga, her Audience Chamber (west of West Esbeth) has Sex and Myr Orgy buttons. The Royal Nursery is north of the chamber and the Brood Fields are south of it.");
        L.push("<b>Colony on Mhen’ga:</b> " + (colonyHere() ? "yes" : "not yet") + (colonyHere() && !met() ? " (talk to Estallia once to unlock the scenes)" : ""));
        L.push("<b>Myr Orgy:</b> " + (orgyKey() ? "you can bring " + [daneCrew() ? "Dane" : "", syriKey() ? "Syri" : ""].filter(Boolean).join(" or ") + (syriCanJoin() ? ", or both" : daneCrew() && syriKey() ? " (both together once Syri and Dane are seeing each other)" : "") : "needs Dane or Syri on your crew (or Syri back at Burt’s)")
            + "; your Zhèng Shi pets " + (petsCanJoin() ? "can come (" + petCount() + " aboard)" : "come along when two or more of them are aboard your ship (" + petCount() + " now)") + ".");
        var list = clutches(), t = now();
        L.push("<b>Your clutches:</b>" + (list.length ? "" : " none yet"));
        list.forEach(function (x) {
            L.push("&nbsp;&nbsp;" + (x.L > t ? esc(clutchLabel(x, list) + ": " + total(x) + " eggs (" + whose(x) + "), still inside Estallia, laid in " + Math.max(1, Math.ceil((x.L - t) / DAY)) + " days.") : esc(clutchLine(x, list) + " " + STAGES[stageOf(x)].name + ".")));
        });
        if (MK) L.push({ mk: MK.choose("speed", "<b>Growth speed</b>", SPEEDS.map(function (s) { return [String(s), SPEED_TEXT[s]]; }), String(settings.speed), "Applies to every clutch, past and future; this device.") });
        else L.push("<b>Growth speed:</b> " + SPEED_TEXT[settings.speed] + " (applies to every clutch, past and future; this device)" + SPEEDS.map(function (s) { return "<button data-mod-act=\"speed:" + s + "\">" + SPEED_TEXT[s].split(" (")[0] + "</button>"; }).join(""));
        if (MK) L.push({ mk: MK.check("preview", settings.preview, "<b>Show all ages</b>", "Adds an All Ages button to each clutch, to read the scenes for any age; for testing.") });
        else L.push("<b>Show all ages:</b> " + (settings.preview ? "On" : "Off") + " (adds an All Ages button to each clutch, to read the scenes for any age; for testing)<button data-mod-act=\"preview\">" + (settings.preview ? "Turn Off" : "Turn On") + "</button>");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function act(a) {
        if (a === "preview") { settings.preview = !settings.preview; saveSettings(); return true; }
        var m = /^speed:(\d+)$/.exec(a);
        if (m && SPEEDS.indexOf(Number(m[1])) >= 0) { settings.speed = Number(m[1]); saveSettings(); }
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Sex scenes with Queen Estallia on Mhen’ga, a myr orgy with Dane or Syri (and your Zhèng Shi pets when two are aboard), and a royal nursery and farm to visit the kids you have with her. Off = no new buttons, nursery and fields shut.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: act
        });
        return true;
    }

    window.tnEstalliaDoorsOpen = doorsOpen;
    window.tnEstalliaRoom = function (which) { var f = ROOMS[which]; return f ? f() : false; };
    window.tnEstalliaCourt = {
        version: "3.3",
        clutches: clutches,
        settings: settings,
        _test: {
            addEggs: addEggs, stageOf: stageOf, ageText: ageText, STAGES: STAGES, FAM: FAM, ctx: ctx, pro: pro,
            sexMenu: sexMenu, breedHer: breedHer, honeyTits: honeyTits, herTongue: herTongue,
            orgyStart: orgyStart, orgyPetsAsk: orgyPetsAsk, orgyPets: orgyPets, orgyVanika: orgyVanika, orgyIntro: orgyIntro, orgyHandmaidens: orgyHandmaidens, orgyLater: orgyLater, orgyQueen: orgyQueen, orgyEnd: orgyEnd,
            inChamber: inChamber, hookChamber: hookChamber, famMenu: famMenu, clutchMenu: clutchMenu, runFam: runFam,
            nurseryRoom: nurseryRoom, storesRoom: storesRoom, fieldsRoom: fieldsRoom, farmhouseRoom: farmhouseRoom, hookRooms: hookRooms, pageHtml: pageHtml, act: act, syriCanJoin: syriCanJoin, syriKey: syriKey, syriFWB: syriFWB, orgyKey: orgyKey, petsCanJoin: petsCanJoin, petCount: petCount, whose: whose, looks: looks, total: total
        }
    };

    var tries = 0;
    function boot() {
        hookChamber(); hookRooms();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { try { hookChamber(); hookRooms(); } catch (err) { dbg("tick failed: " + err); } }, 1000);
    dbg("loaded");
})();
