/* TN Sleep Places for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Steele's sleeping text changes with where they sleep.

   The game: every bed ends with the same line, "You lie down and sleep for about seven hours.",
   and Tent Sleep always says "You find a relatively clear patch to deploy your tent and bunker
   down for a solid eight hours...".

   What this does (while the mod is on):
   - On your ship: one of several lines about your bunk and the ship around you. With a crewmate
     set as your bed partner (Sleep With), you get lines with them beside you instead.
   - In a hardlight tent (Tent Sleep): one of several lines about setting up the tent, and often
     a line about the tent you own (JoyCo, KihaCorp, Reaper Armaments, Steele Tech) or the planet
     outside (Mhen'ga, Tarkus, Myrellion, Uveto, Zheng Shi, and a general line elsewhere).
   - In your Bedroom at the Tavros nursery: lines about your old room from home, the quiet
     nursery, and your children there when you have some.
   - With Crew Party followers in your party slots (TN_CrewParty), the tent lines bring them along
     (and usually add a line about one of them), and the nursery lines put them in your apartment's
     living room. On the ship they're just crew, so the ship lines stay as they are.
   - With Crew Party, a Sleep With partner in your party brings their bed and morning scenes to any
     bed or hardlight tent, and lovers in your party kiss you goodnight before bed.
   - Pregnant Steele sometimes gets an extra line about settling the belly.
   - The same line doesn't show twice in a row in one place.
   Every sleep scene the game or other mods have (bed partners, dreams, wake-ups, Penny, Anno...)
   still plays first; this only swaps the plain line that shows when no scene does. Other beds
   (hotels, partners' homes) keep the game's line.

   Turned off (Android switch, or the mod menu): the game's own lines come back. Safe to remove:
   it saves nothing.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnSleepPlaces && window.tnSleepPlaces.loaded) return;

    var MOD_ID = "TN_SleepPlaces";
    var NAME = "Sleep Places";
    var NURSERY_BEDROOM = "NURSERYG4";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [SleepPlaces] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SleepPlaces] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
                window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function F() { return window.flags || {}; }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function chance(n) { return rnd(n) === 0; }

    var WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
    function hoursWord(minutes) {
        var h = Math.round(Number(minutes) / 60);
        if (!isFinite(h) || h < 0) h = 8;
        return WORDS[h] || String(h);
    }

    // Pick a line, never the same one twice in a row for the same place.
    var last = {};
    function pick(place, list) {
        if (!list.length) return "";
        var i = rnd(list.length);
        if (list.length > 1 && i === last[place]) i = (i + 1 + rnd(list.length - 1)) % list.length;
        last[place] = i;
        return list[i];
    }
    function join() {
        return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join(" ");
    }

    /* ---------- Who and where ---------- */
    function onShip() { return P(function () { return InShipInterior() === true; }, false); }
    function room() { return P(function () { return getCurrentLocation(); }, ""); }
    function inNurseryBedroom() { return room() === NURSERY_BEDROOM; }

    // The crewmate set as Steele's bed partner, by name, only while they're aboard.
    var PARTNER_GLOBAL = { KIRO_BIMBO: "kiro" };
    var PARTNER_NAME = { "SHEKKA AND ANNO": "Shekka and Anno", YSOLTE: "Ysolte", ROO: "Roo" };
    function partnerName() {
        var key = P(function () { return hasCrewSleepWith() ? getCrewSleepWith() : undefined; }, undefined);
        if (!key || typeof key !== "string") return "";
        if (key === "SHEKKA AND ANNO") {
            var both = P(function () { return shekka.isCrew() && anno.isCrew(); }, false);
            return both ? PARTNER_NAME[key] : "";
        }
        var g = window[PARTNER_GLOBAL[key] || key.toLowerCase()];
        if (g && typeof g === "object" && typeof g.isCrew === "function") {
            if (!P(function () { return g.isCrew(); }, false)) return "";
            if (key === "RAMIS" && P(function () { return g.outDrinking(); }, false)) return "";
            var n = P(function () { return g.short; }, "");
            if (n && typeof n === "string") return n;
        }
        return PARTNER_NAME[key] || "";
    }

    function pregnantLine() {
        var preg = P(function () { return pc.isPregnant() && pc.bellyRating() >= 10; }, false);
        if (!preg || !chance(2)) return "";
        return pick("preg", [
            "It takes some shuffling and a pillow or two to get your belly comfortable, and a little stir from inside follows you down into sleep.",
            "You rest a hand on your rounded belly as you settle in, rubbing slow circles until your eyes won’t stay open."
        ]);
    }

    // The game's ChildManager (webpack module 36956, ".kd", in 0.9.169 and 0.9.170).
    var childMgr = null;
    function kidsAtNursery() {
        if (!childMgr) {
            var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
            if (!chunks || typeof chunks.push !== "function") return 0;
            var req = null;
            P(function () { chunks.push([["tn-sleep-places-" + Date.now()], {}, function (r) { req = r; }]); });
            if (typeof req !== "function") return 0;
            var mod = P(function () { return req(36956); }, null);
            if (mod && mod.kd && typeof mod.kd.numChildrenAtNursery === "function") childMgr = mod.kd;
        }
        if (!childMgr) return 0;
        var n = P(function () { return childMgr.numChildrenAtNursery(); }, 0);
        return typeof n === "number" && n > 0 ? n : 0;
    }

    /* ---------- Crew Party followers ---------- */
    // Who is in Steele's party slots (TN_CrewParty), while that mod is on.
    var FOLLOWER_NAME = {
        ANNO: "Anno", DANE: "Dane", FERUZE: "Feruze", OVERQUEEN: "the Overqueen", PENNY: "Penny", TIKA: "Tika",
        ZEROPLUS: "Zero Plus", SYRI: "Syri", SHEKKA: "Shekka", PAIGE: "Paige", PAULETTE: "Paulette", EITAN: "Eitan",
        KIRO: "Kiro", AMBER: "Amber", SLYV: "the Slyveren slave", OLYMPIA: "Olympia", SAM: "Sam", WULFE: "Wulfe",
        GIANNA: "Gianna", KASE: "Kase", RAMIS: "Ramis", AZRA: "Azra"
    };
    function followerName(id) {
        if (id === "VARMINTPET") return P(function () { return window.chars.VARMINTPET.short; }, "") || "your varmint";
        return FOLLOWER_NAME[id] || "";
    }
    function partyOn() {
        return P(function () { return !window.isModEnabled || window.isModEnabled("tn-crew-party") !== false; }, true);
    }
    function followers() {
        var cp = window.tnCrewParty;
        if (!cp || typeof cp.partyIds !== "function" || !partyOn()) return [];
        var ids = P(function () { return cp.partyIds(); }, []);
        if (!Array.isArray(ids)) return [];
        return ids.filter(function (id) { return !!followerName(id); });
    }
    function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
    function nameList(ids) {
        var n = ids.map(followerName);
        if (n.length <= 1) return n[0] || "";
        return n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
    }
    // One line about one follower in the tent (names only, so nobody gets the wrong pronoun).
    var TENT_FOLLOWER = {
        ANNO: "Anno insists on checking the tent’s power readouts twice before settling in. Some things never change.",
        DANE: "Dane takes the spot nearest the entrance without being asked, and somehow still looks ready for a fight while snoring.",
        FERUZE: "Feruze claims far more than a fair share of the floor and dares you to say something about it.",
        OVERQUEEN: "The Overqueen settles by the entrance as if the tent were a throne room, and keeps watch long after you’ve closed your eyes.",
        PENNY: "Penny curls up close, and you fall asleep to the soft swish of a fluffy tail.",
        TIKA: "Tika powers down to standby beside your bedroll, a tiny status light blinking steadily all night.",
        ZEROPLUS: "Zero Plus has no need for sleep, so Zero Plus keeps watch by the entrance, sensors humming quietly until morning.",
        SYRI: "Syri grumbles about the hard floor for all of a minute before dozing off on your shoulder.",
        SHEKKA: "Shekka tinkers with the tent’s power core “just to tune it up” before finally curling up beside you.",
        PAIGE: "Paige runs a hand along the hardlight wall to get a feel for the space, then settles in like it’s home.",
        PAULETTE: "Paulette is asleep almost before the seals lock, out cold the way only a seasoned merc can manage.",
        EITAN: "Eitan settles in nearest the entrance, a big, warm presence between you and the rest of the night.",
        KIRO: "Kiro produces a flask from somewhere, offers you a nightcap, and is snoring before you can answer.",
        AMBER: "Amber stretches out with a contented sigh, taking up more room than seems entirely fair.",
        SLYV: "The Slyveren slave curls up at the foot of your bedroll and stays close all night.",
        OLYMPIA: "Olympia takes the corner by the entrance and, true to form, is the last one to drift off.",
        SAM: "Sam murmurs a quiet goodnight and is out in moments.",
        WULFE: "Wulfe settles in by the entrance and is the last to drift off, listening to every sound outside.",
        GIANNA: "Gianna dims down to a low-power mode beside you, warm to the touch all night.",
        KASE: "Kase dozes off sitting up against the wall, so you drape a spare blanket over Kase’s shoulders.",
        VARMINTPET: "{N} curls up at your feet, lets out a contented little noise, and is asleep before you are.",
        RAMIS: "Ramis claims the middle of the floor, stretches out like a big cat, and is snoring in seconds.",
        AZRA: "Azra fusses over the tent’s air filters, muttering about spores, before finally settling in."
    };
    function tentFollowerLine(ids) {
        var id = ids[rnd(ids.length)];
        var t = TENT_FOLLOWER[id] || "";
        return t.replace("{N}", cap(followerName(id)));
    }

    /* ---------- The ship ---------- */
    function shipText(H) {
        var who = partnerName();
        var lines;
        if (who) {
            lines = [
                "You crawl into bed beside " + who + ". Tangled up together under the covers, close enough to hear a heartbeat that isn’t yours, you drift off and sleep for about " + H + " hours.",
                who + "’s warmth is already waiting under the covers when you slide in. You settle in close, let the ship’s hum and the slow breathing beside you blur together, and sleep for about " + H + " hours.",
                "With " + who + " curled up against you, the bunk feels a lot smaller and a lot cozier. Somewhere between one breath and the next, you fall asleep, and stay that way for about " + H + " hours.",
                "You dim the lights and slip under the covers with " + who + ". A sleepy mumble of goodnight, a little shuffling over who gets the good pillow, and you’re out for about " + H + " hours."
            ];
        } else {
            lines = [
                "You kick off your gear and sink into your bunk. The ship’s systems hum their low, familiar lullaby, and the steady thrum of the reactor through the hull carries you off for about " + H + " hours.",
                "You dim the cabin lights and crawl under the covers. Somewhere aft, the life support cycles with a soft whoosh, and the next thing you know, you’ve slept for about " + H + " hours.",
                "Your bed has never felt so good. You flop face-first into the pillows, set your Codex to silent, and sleep for about " + H + " hours.",
                "You lie back and stare up at the cabin ceiling, tracing the familiar seams in the metal while the ship ticks and settles around you. Sleep sneaks up on you, and you’re out for about " + H + " hours.",
                "Home sweet home, or as close as you get out here. You strip down, wrap yourself up in your blanket, and let the faint vibration of the deck plates rock you to sleep for about " + H + " hours.",
                "You set an alarm, think better of it, and turn it off. The galaxy can wait. You burrow into your bunk and sleep for about " + H + " hours."
            ];
        }
        return join(pick(who ? "shipWith" : "ship", lines), pregnantLine());
    }

    /* ---------- The nursery Bedroom ---------- */
    function nurseryText(H) {
        var lines = [
            "You flop down on a bed that feels exactly like the one you grew up in, because it practically is. The old posters keep watch from the walls as you pull the familiar bedspread up to your chin and sleep for about " + H + " hours.",
            "Your suite is blissfully quiet. You kick off your boots, wriggle under the covers, and drift off to the faint, distant hum of Tavros Station for about " + H + " hours.",
            "Lying in this room, you could almost believe you’re a kid again, back home with Dad just down the hall. It’s a bittersweet thought, but a warm one, and it carries you to sleep for about " + H + " hours.",
            "The nursery staff keep busy around the clock, but their soft footsteps in the corridor never get loud enough to wake you. You sleep soundly for about " + H + " hours.",
            "You set your Codex on the nightstand next to a few of your old knickknacks and burrow into bed. Sleep comes easy here, and you’re out for about " + H + " hours."
        ];
        var party = followers();
        if (party.length) {
            var who = nameList(party);
            lines = [
                "With " + who + " bunking down in the apartment’s living room, you take your old bed for yourself. The familiar bedspread is just as soft as you remember, and you sleep for about " + H + " hours.",
                "There’s plenty of room in your apartment for " + who + " out front, so you shut the bedroom door, flop onto your childhood bed, and sleep for about " + H + " hours.",
                "You leave " + who + " to the kitchen and couches and turn in early. Through the door, the murmur of voices fades away, and you’re out for about " + H + " hours."
            ];
        }
        var kids = kidsAtNursery();
        if (kids > 0) {
            var them = kids === 1 ? "your little one is" : "your children are";
            lines.push(
                "Before you turn in, you can’t help peeking down toward the children’s wing. All quiet. Satisfied, you slip into bed and sleep for about " + H + " hours.",
                "Knowing " + them + " tucked in safe somewhere in this very building makes the bed feel even cozier. You fall asleep smiling and stay that way for about " + H + " hours."
            );
        }
        if (F().BRIGET_MET !== undefined) {
            lines.push("Through the wall, you catch the faint sounds of Briget’s suite going quiet for the night. You roll over, hug your pillow, and sleep for about " + H + " hours.");
        }
        return join(pick("nursery", lines), pregnantLine());
    }

    /* ---------- The tent ---------- */
    var BRANDS = [
        ["JoyCo", "The JoyCo logo glows cheerfully in one corner of the ceiling no matter how you try to dim it. You end up using it as a nightlight."],
        ["KihaCorp", "The KihaCorp model’s climate control kicks on with a prim little chime and holds the air inside at a perfectly regulated temperature all night."],
        ["Reaper Armaments", "Before you even lie down, the Reaper Armaments tent runs a quiet perimeter scan, and its status light settles to a reassuring green. Military spec, indeed."],
        ["Steele Tech", "The Steele Tech logo stamped on the frame gives you a little pang of pride. Dad’s company makes a good tent."]
    ];
    var PLANETS = [
        [/mhen/i, [
            "Outside, the jungle never really goes quiet. Bugs chirp, and something big rustles through the undergrowth now and then, but none of it gets past the walls.",
            "Warm rain patters against the hardlight roof for a while, and the steady sound lulls you right to sleep."
        ]],
        [/tarkus/i, [
            "The wind outside smells of oil and rust, and now and then the crash of scrap settling in some far-off junk pile echoes across the wastes.",
            "Through the faintly glowing walls, the broken planet’s sky smolders orange, but inside it’s calm and still."
        ]],
        [/myrellion/i, [
            "Somewhere far off, something rumbles. It might be artillery, or it might just be the earth settling. The tent’s seals keep the dust out either way.",
            "The air outside is dry and dusty, but once the seals lock, every breath inside the tent is clean and cool."
        ]],
        [/uveto/i, [
            "The wind howls outside and throws snow against the walls all night, but the tent’s heater keeps you toasty.",
            "It’s bitterly cold out there, so you’re very grateful for the thermal seal as you burrow deep into your bedroll."
        ]],
        [/zheng/i, [
            "The distant clank of mining machinery carries through the rock around you, slow and steady as a heartbeat.",
            "Pirates or not, the asteroid goes still eventually, and the only sound left is the soft buzz of the hardlight."
        ]]
    ];
    var ANYWHERE = [
        "Whatever’s out there tonight, it’s on the other side of a sealed wall, and that’s good enough for you.",
        "The alien night presses in around the tent, strange noises and all, but the hardlight holds."
    ];

    function tentText(H, tent) {
        var name = P(function () { return tent.longName; }, "") || "tent";
        var openers = [
            "You find a relatively clear patch and thumb your " + name + " to life. Hardlight walls unfold around you in seconds, the seals hiss shut, and you bunker down for a solid " + H + " hours.",
            "Finding a spot that looks safe enough, you set down your " + name + ". It blooms into a softly glowing dome just big enough to stretch out in, and once the seals lock, the world outside feels very far away. You sleep for a solid " + H + " hours.",
            "You clear away a few rocks, deploy your " + name + " and crawl inside. The hardlight floor is firmer than a real bed, but after the day you’ve had, you’re out like a light for a solid " + H + " hours.",
            "Your " + name + " snaps open with a soft electric whine. You seal yourself in, keep your gear within reach just in case, and doze off to the faint glow of the walls for a solid " + H + " hours."
        ];
        var party = followers();
        if (party.length) {
            var who = nameList(party);
            openers = [
                "You find a relatively clear patch and thumb your " + name + " to life. The hardlight walls unfold into a dome just roomy enough for you and " + who + ", and once the seals hiss shut, everyone bunks down for a solid " + H + " hours.",
                "With " + who + " watching your back, you set up your " + name + " and crawl inside. It’s a tight squeeze with company, but the extra warmth doesn’t hurt, and you sleep for a solid " + H + " hours.",
                "You deploy your " + name + " and wave " + who + " in after you. A little jostling over who gets which side, a few muttered goodnights, and you’re out for a solid " + H + " hours."
            ];
            // Mostly a line about one of them; sometimes the brand or planet line instead.
            if (rnd(3) !== 0) return join(pick("tentParty", openers), tentFollowerLine(party));
        }
        var extra = "";
        var roll = rnd(3); // 0: brand, 1: planet, 2: nothing more
        if (roll === 0) {
            for (var i = 0; i < BRANDS.length; i++) if (name.indexOf(BRANDS[i][0]) === 0) { extra = BRANDS[i][1]; break; }
        }
        if (!extra && roll !== 2) {
            var planet = P(function () { return String(getPlanetName()); }, "");
            var found = null;
            for (var j = 0; j < PLANETS.length; j++) if (PLANETS[j][0].test(planet)) { found = PLANETS[j][1]; break; }
            extra = pick("tentPlanet", found || ANYWHERE);
        }
        return join(pick("tent", openers), extra);
    }

    /* ---------- Sleep With partners and lovers in the party ---------- */
    // Nest's ask: a Sleep With partner who's in your party brings their bed scenes along wherever
    // you sleep, and any lover in your party kisses you goodnight.
    // getCrewSleepWith() key -> the party ids that have to be with you.
    var SLEEP_WITH_PARTY = {
        KIRO_BIMBO: ["KIRO"], PENNY: ["PENNY"], "SHEKKA AND ANNO": ["SHEKKA", "ANNO"], ANNO: ["ANNO"],
        SYRI: ["SYRI"], GIANNA: ["GIANNA"], SHEKKA: ["SHEKKA"], KASE: ["KASE"], PAIGE: ["PAIGE"],
        RAMIS: ["RAMIS"], AMBER: ["AMBER"], SAM: ["SAM"], EITAN: ["EITAN"], PAULETTE: ["PAULETTE"],
        YSOLTE: ["OVERQUEEN"]
    };
    function sleepWithKey() { return P(function () { return String(getCrewSleepWith() || ""); }, ""); }
    // True off the ship when your Sleep With partner is in your party, so the game plays the
    // same bed scenes (and morning scenes) it plays on the ship.
    function sleepWithAway() {
        if (!modOn() || onShip()) return false;
        var need = SLEEP_WITH_PARTY[sleepWithKey()];
        if (!need) return false;
        var party = followers();
        return need.every(function (id) { return party.indexOf(id) >= 0; });
    }
    // Tent Sleep with your Sleep With partner along: run the whole bed sleep so their scenes can
    // play. When no scene plays, the bed line becomes the tent text.
    var tentNow = null;
    function sleepTentRun(tent) {
        if (!sleepWithAway()) return false;
        tentNow = tent || {};
        try { sleep(true); } finally { tentNow = null; }
        return true;
    }

    // Who counts as a lover: the game's own sex and romance flags (same list Nursery IVF uses),
    // the Slyveren slave (Nest's ask), or anyone the game says Steele has had sex with.
    var LOVER_FLAGS = {
        ANNO: ["ANNO_SEXED"], AZRA: ["AZRA_BOYFRIEND", "AZRA_SEXED"], KASE: ["KASE_SEXED"],
        KIRO: ["KIRO_FUCKED_PC", "KIRO_VAG_FUCKED", "KIRO_SEXED_NOVA"], PAIGE: ["PAIGE_SEXED", "SEXED_PAIGE"],
        PENNY: ["SEXED_PENNY"], SAM: ["SAM_SHOWER_SEX", "SAM_TOTAL_KIDS"], SHEKKA: ["TIMES_SEXED_SHEKKA"],
        SYRI: ["SYRI_STEELE", "SYRI_SLEEPWITH_COUNT", "SYRIQUEST_POST_GAME_TALK_LOVE"],
        AMBER: ["AMBER_RECRUIT_FUCK", "AMBER_CREW_SEX", "AMBER_TOTAL_KIDS"], EITAN: ["EITAN_SEXED"],
        FERUZE: ["FERUZE_SEXED"], PAULETTE: ["PAULETTE_PRINCESS_ANAL", "PAULETTE_ONAHOLE", "PAULETTE_UVETO_DATE"],
        RAMIS: ["RAMIS_SEXED"], ZEROPLUS: ["ZERO_PLUS_TAILFUCK", "ZERO_PLUS_TENTACLE_FEEDINGS"], OVERQUEEN: ["YSOLTE_SEXED"]
    };
    function isLover(id) {
        if (id === "VARMINTPET") return false;
        if (id === "SLYV") return true;
        if ((LOVER_FLAGS[id] || []).some(function (fl) { return Number(F()[fl]) > 0; })) return true;
        var key = id === "OVERQUEEN" ? "YSOLTE" : id;
        return P(function () { var c = window.chars[key]; return typeof c.sexed === "function" && Number(c.sexed(0)) > 0; }, false);
    }
    function loversInParty() { return followers().filter(isLover); }
    var KISS_ONE = [
        "Before you settle in, {N} leans over and presses a soft goodnight kiss to your lips.",
        "{N} catches your chin, kisses you goodnight, and lingers there a moment longer than strictly necessary.",
        "You don’t get to close your eyes until {N} has kissed you goodnight, slow and warm.",
        "{N} steals one last kiss before bed and murmurs a sleepy “sweet dreams” against your lips."
    ];
    var KISS_MANY = [
        "{W} each take a turn kissing you goodnight before you settle in.",
        "You don’t get to close your eyes until {W} have all kissed you goodnight.",
        "Goodnight kisses come from {W} in turn, and you drift off with a smile still on your lips."
    ];
    function kissLine() {
        var lovers = loversInParty();
        if (!lovers.length) return "";
        if (lovers.length === 1) return pick("kiss", KISS_ONE).replace("{N}", cap(followerName(lovers[0])));
        return pick("kissMany", KISS_MANY).replace("{W}", cap(nameList(lovers)));
    }

    /* ---------- What the patches call ---------- */
    // Returns true when it printed the text, false to let the game print its own line.
    function sleepText(kind, minutes, tent) {
        if (!modOn()) return false;
        var text = "", kiss = "";
        try {
            var H = hoursWord(minutes);
            // A bed sleep that Tent Sleep started (Sleep With partner along) still gets the tent text.
            if (kind === "bed" && tentNow) { kind = "tent"; tent = tentNow; tentNow = null; }
            if (kind === "tent") text = tentText(H, tent);
            else if (kind === "bed") {
                if (onShip()) text = shipText(H);
                else if (inNurseryBedroom()) text = nurseryText(H);
            }
            kiss = kissLine();
        } catch (err) { dbg("text failed: " + err); text = ""; kiss = ""; }
        // Any other bed: the goodnight kiss, then the game's own line.
        if (!text) {
            if (kiss) P(function () { output(kiss + " "); });
            return false;
        }
        try { output(join(kiss, text)); } catch (err) { dbg("output failed: " + err); return false; }
        return true;
    }

    /* ---------- Mod menu ---------- */
    function pageHtml() {
        var state = modOn() ? "On: the ship, tent and nursery Bedroom have their own sleeping text." : "Off: the game's own sleep lines show.";
        return "Steele's sleeping text changes with where they sleep: on the ship (with lines for your bed partner, if you have one), in a hardlight tent (with lines for the tent's brand and the planet outside), and in your Bedroom at the Tavros nursery (with lines about your children there). Sleep scenes still play first; this only changes the plain sleeping line.\n\n<b>Now</b>\n" + state;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Different sleeping text on the ship, in a hardlight tent and in the nursery Bedroom.",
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

    sleepText.loaded = true;
    sleepText._ship = shipText;
    sleepText._nursery = nurseryText;
    sleepText._tent = tentText;
    sleepText._kids = kidsAtNursery;
    sleepText._partner = partnerName;
    sleepText._followers = followers;
    sleepText._tentFollower = tentFollowerLine;
    sleepText._lovers = loversInParty;
    sleepText._kiss = kissLine;
    window.tnSleepWithAway = sleepWithAway;
    window.tnSleepTentRun = sleepTentRun;
    window.tnSleepPlaces = sleepText;
})();
