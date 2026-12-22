/* TN Preferences Addition for Trials in Tainted Space (Modv3.4, checked against 0.9.169 and 0.9.170).
   Written by Claude for Neston.

   Gives characters sexual preferences that the game leaves open. First one: Dane.

   Dane is into women only. He's into Steele only while Steele has
     - no cock,
     - a vagina,
     - breasts of A-cup or bigger, and
     - femininity 62 or more.
   Anyone else is a friend, not a lover: Dane turns the flirt down with a laugh and offers to be
   their wingman instead.

   Where it applies (only while Steele isn't his type):
     - Zheng Shi bar: Flirt / Please Him becomes Dane's friendly no, then Wingman (he talks
       Steele up to someone in the bar). Patch in TN_PreferencesAddition_v3.4.mod.
     - Dane Crew (TN_DaneCrew_v3.3.mod) on your ship: Sex shows his no the first time, then greys
       out. Talk > Changed Mind gets his no too. Spar > Bet greys out (he'll bet drinks, not that).
     - Dane's Pups (TN_DanePups_v3.3.js): Pups? greys out until he's into you (Pups, once agreed,
       stays as it is).
     - Mhen'ga probe fight: if Dane beats you, he leaves you in the mud instead of fucking you
       (setting "Mhen'ga fight loss", on by default). Patch in the .mod.
     - Halloween centaur party, herm costume: "Your Vagina" (the Dane scene) greys out (setting
       "Halloween party", on by default). Patch in the .mod.
   When Steele's body changes to his type, everything comes back the way it was.

   Settings: Options > TN Mod Settings / Android Mods > "Preferences Addition". Switching the mod off
   puts every Dane scene back.
   For other mods: window.tnPrefs.daneInto() (true when Steele is his type) and
   window.tnPrefs.daneBlocks() (true when this mod is gating him right now).
   Flags (saved with the game): TN_PREF_DANE_SEEN (bar no shown), TN_PREF_DANE_CREW_SEEN (crew no shown),
   TN_PREF_DANE_WINGMAN (times he's played wingman), TN_PREF_DANE_MHENGA_LOST (lost the Mhen'ga
   fight with this mod on), TN_PREF_DANE_MHENGA_OFF / TN_PREF_DANE_HALLOWEEN_OFF (1 = that part off). */
(function () {
    "use strict";
    if (window.tnPrefs && window.tnPrefs.version) return;

    var MOD_ID = "TN_PreferencesAddition";
    var NAME = "Preferences Addition";
    var MIN_FEM = 62;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [Prefs] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Prefs] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function ready() { return !!window.flags && !!window.pc; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function say(list) {
        var out = list.filter(function (x) { return !!x; });
        for (var i = 0; i < out.length; i++) output((i === 0 ? "" : "\n\n") + out[i]);
    }
    function rnd(list) { return list[P(function () { return rand(list.length); }, Math.floor(Math.random() * list.length))]; }
    function persona(o) {
        return P(function () {
            if (o.bimbo !== undefined && pc.isBimbo()) return o.bimbo;
            if (o.bro !== undefined && pc.isBro()) return o.bro;
            if (o.nice !== undefined && pc.isNice()) return o.nice;
            if (o.mis !== undefined && pc.isMischievous()) return o.mis;
            return o.hard;
        }, o.hard);
    }
    function showDane() {
        clearOutput();
        try { dane.showAll(); } catch (err) { try { showBust("DANE"); showName("DANE"); } catch (e) {} }
        author("Neston");
    }

    /* ---------- Dane's taste ---------- */
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function tits() { return P(function () { return Number(pc.biggestTitSize()) || 0; }, 0); }
    function fem() { return P(function () { return Number(pc.femininity) || 0; }, 0); }
    function daneInto() {
        if (!ready()) return true;
        return !hasCock() && hasVag() && tits() >= 1 && fem() >= MIN_FEM;
    }
    // What keeps Steele off his radar, in order of what he notices first.
    function missing() {
        var m = [];
        if (!ready()) return m;
        if (hasCock()) m.push("cock");
        if (!hasVag()) m.push("pussy");
        if (tits() < 1) m.push("tits");
        if (fem() < MIN_FEM) m.push("fem");
        return m;
    }
    function daneBlocks() { return modOn() && ready() && !daneInto(); }
    function partOn(k) { return f(k) !== 1; }
    function sexedBefore() { return num("DANE_SEXED") > 0 || num("TN_DANE_SHIP_SEX") > 0 || f("LOST_TO_DANE_ON_MHENGA") !== undefined || num("TAURFUCKED_DANE") > 0; }

    // His reason, in his own words.
    function reasonLine() {
        var m = missing()[0];
        if (m === "cock") return rnd([
            q("You’re packing, Steele,") + " he says, nodding at your crotch like it’s a sidearm he’s just noticed. " + q("Only dick I want anywhere near my bunk is my own. No offense."),
            q("Look, you’ve got a [pc.cockNoun] on you,") + " Dane says, not unkindly. " + q("I don’t do those. Never have. Mine’s the only one I want to deal with.")
        ]);
        if (m === "pussy") return q("Nothing down there I’m interested in,") + " he says with a shrug of all four shoulders. " + q("I like a woman, Steele. The whole package.");
        if (m === "tits") return q("I like something to grab,") + " he says, flexing all four hands in illustration. " + q("You’re flat as a hull plate, Steele. Not my thing.");
        return q("You’re too rugged for me, Steele,") + " he says, eyes flicking over your [pc.face]. " + q("I like ‘em soft. Pretty. Girly. You’re… not that.");
    }
    function friendLine() {
        return persona({
            hard: q("Don’t take it personal. You’re a friend. That’s rarer than a good lay out here."),
            nice: q("Hey, don’t look at me like that. You’re good people. I’d rather keep you as a friend anyway."),
            mis: q("Don’t pout. I’m a hell of a lot more useful as a wingman than a lover. Ask my ex-harem."),
            bimbo: q("Aw, don’t look so sad, sweetheart. You’re fun. Just not that kind of fun with me."),
            bro: q("Bro. You’re my bro. We don’t do that. We find you somebody else to do that with.")
        });
    }

    /* ---------- Zheng Shi bar ---------- */
    function barBack() {
        if (typeof window.tnPrefDaneBarMenu === "function") window.tnPrefDaneBarMenu();
        else mainGameMenu();
    }
    function barDecline() {
        showDane();
        var first = f("TN_PREF_DANE_SEEN") !== 1;
        setF("TN_PREF_DANE_SEEN", 1);
        var lines = [];
        if (sexedBefore()) {
            lines.push("You lean in close and let your voice drop, reminding Dane of the last time the two of you got friendly.");
            lines.push("He looks you up and down, slow, and his ears tip back. " + q("Yeah, about that. You’ve changed some since then.") + " He takes a long pull of his drink.");
        } else {
            lines.push("You slide onto the stool beside Dane and give him your best come-hither look.");
            lines.push("He catches it, blinks, then lets out a rumbling laugh that turns heads down the bar. " + q("Steele. Are you flirting with me?"));
        }
        lines.push(reasonLine());
        lines.push(friendLine());
        lines.push("He thumps you on the back with one of his lower hands, hard enough to slosh your drink. " + q("Tell you what. You want company tonight, I’ll get you some. I’m a hell of a wingman."));
        say(lines);
        if (first) output("\n\n<b>(Dane sees you as a friend, not a lover. He’s into women: no cock, a pussy, at least an A-cup and a girly look.)</b>");
        processTime(2);
        clearMenu();
        addButton(0, "Wingman", barWingman, "Wingman", "Let Dane talk you up to someone in the bar.");
        addButton(14, "Back", barBack, "Back", "Maybe another time.");
    }
    function barWingman() {
        showDane();
        var n = num("TN_PREF_DANE_WINGMAN");
        setF("TN_PREF_DANE_WINGMAN", n + 1);
        var scenes = [
            [
                "Dane drains his glass, sets it down with a click and scans the room like he’s picking targets. " + q("Pirate at the end of the bar. The one pretending she isn’t watching the door. She’s been looking at you for five minutes."),
                "Before you can argue he’s up, four arms swinging, and you watch him lean on the bar beside her. Whatever he says makes her laugh, then look straight at you. Dane jerks a thumb in your direction and mouths something that looks a lot like " + q("CEO."),
                "When he comes back he drops a fresh drink in front of you that you didn’t order. " + q("On her. She’s in the third booth when you’re done pretending to be cool.") + " He grins, all teeth. " + q("You’re welcome.")
            ],
            [
                q("Rule one,") + " Dane says, steering you toward the craps table with a hand on each of your shoulders. " + q("Never walk up alone. You walk up with the biggest guy in the room, and you let him do the talking."),
                "He does all the talking. Somewhere between a story about you headbutting a zil on Mhen’ga (you did not) and one about you outdrinking a kui-tan (you also did not), the two gamblers at the table are laughing and making room for you.",
                "Dane peels off with a wink and a little two-fingered salute from one of his lower hands. " + q("I’ll be at the bar. Don’t get cheated.")
            ],
            [
                "Dane points his chin at a cluster of off-shift miners near the jukebox. " + q("Pick one. I’ll do the rest."),
                "You pick. Dane wanders over, says three words, and then the two of them are both looking at you, the miner with a lot more interest than a minute ago.",
                q("Told ‘em you saved my life,") + " he says when he comes back. " + q("Twice. Don’t make me a liar.")
            ]
        ];
        say(scenes[n % scenes.length]);
        processTime(15 + P(function () { return rand(10); }, 5));
        P(function () { pc.changeLust(5); });
        clearMenu();
        addButton(0, "Next", barBack, "Next", "Back to Dane.");
    }
    // Called by the .mod right after the game draws Dane's bar menu: takes slot 1 while Steele
    // isn't his type.
    window.tnPrefDaneBarButton = function () {
        if (!daneBlocks()) return false;
        if (f("TN_PREF_DANE_SEEN") === 1) addButton(1, "Wingman", barWingman, "Wingman", "Dane sees you as a friend, not a lover. He’ll talk you up to someone in the bar, though.");
        else addButton(1, "Flirt", barDecline, "Flirt", "See if Dane’s interested.");
        return true;
    };

    /* ---------- Dane Crew ---------- */
    function crewBack() {
        if (typeof window.tnDaneCrewMenu === "function") window.tnDaneCrewMenu();
        else mainGameMenu();
    }
    function crewDecline() {
        showDane();
        setF("TN_PREF_DANE_CREW_SEEN", 1);
        var lines = [];
        if (sexedBefore()) {
            lines.push("You catch Dane in the galley and ask if he wants to take you back to his bunk.");
            lines.push("He looks you over, slow, from your [pc.face] down, and something in his face goes careful. " + q("You’ve changed, boss. Not the way I like."));
        } else {
            lines.push("You catch Dane in the galley and ask if he wants to take you back to his bunk.");
            lines.push("He nearly chokes on his coffee. " + q("You serious?") + " Crimson eyes drag down you and back up, and he shakes his head with a lopsided grin.");
        }
        lines.push(reasonLine());
        lines.push(friendLine());
        lines.push("He claps you on the shoulder. " + q("Next port we hit, we’ll find you somebody. I’ll even let you take the credit for my lines."));
        say(lines);
        output("\n\n<b>(While you aren’t his type, Dane’s Sex menu stays closed. He’s into women: no cock, a pussy, at least an A-cup and a girly look.)</b>");
        processTime(3);
        clearMenu();
        addButton(0, "Next", crewBack, "Next", "Back to Dane.");
    }
    function changedMindDecline() {
        showDane();
        say([
            q("About what I said back on Zheng Shi,") + " you start.",
            "Dane doesn’t even look up from the pistol he’s stripping. " + q("The ‘fat chance’ thing?") + " He snorts. " + q("Don’t sweat it. You did us both a favor."),
            reasonLine(),
            friendLine()
        ]);
        processTime(2);
        clearMenu();
        addButton(0, "Next", function () {
            if (typeof window.tnDaneTalkMenu === "function") window.tnDaneTalkMenu();
            else crewBack();
        }, "Next", "Talk about something else.");
    }
    function whyTip() {
        var m = missing(), bits = [];
        if (m.indexOf("cock") >= 0) bits.push("you have a cock");
        if (m.indexOf("pussy") >= 0) bits.push("you have no pussy");
        if (m.indexOf("tits") >= 0) bits.push("your chest is flat");
        if (m.indexOf("fem") >= 0) bits.push("you don’t look girly enough");
        return bits.length ? "Dane isn’t into you: " + bits.join(", ") + "." : "Dane isn’t into you.";
    }

    /* ---------- Button gate (TN_Events) ---------- */
    // Other mods wrap button handlers (Nude Player Image, for one), so the gate goes by which
    // Dane Crew menu is being drawn, not by the handler itself.
    var ctx = "";
    var MARK = "__tnPrefsDane";
    function wrap(owner, key, make) {
        if (!owner || typeof owner[key] !== "function") return false;
        if (typeof window.tnWrap === "function") return window.tnWrap(owner, key, MARK, make);
        for (var fn = owner[key], i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var orig = owner[key], w = make(orig);
        w[MARK] = true; w.__tnOriginal = orig;
        owner[key] = w;
        return true;
    }
    function withCtx(name) {
        return function (orig) {
            return function () {
                var prev = ctx;
                ctx = name;
                try { return orig.apply(this, arguments); } finally { ctx = prev; }
            };
        };
    }
    function hookMenus() {
        wrap(window, "tnDaneCrewMenu", withCtx("crew"));
        wrap(window, "tnDaneTalkMenu", withCtx("talk"));
        wrap(window, "tnDaneSpar", withCtx("spar"));
    }
    function buttonGate(slot, caption) {
        if (!ctx || !daneBlocks()) return null;
        // Dane Crew: Sex
        if (ctx === "crew" && slot === 1 && caption === "Sex") {
            if (f("TN_PREF_DANE_CREW_SEEN") === 1) return { title: "Sex", text: whyTip() + " He’s a friend, not a lover." };
            return { caption: "Sex", fn: crewDecline };
        }
        // Dane Crew: Talk > Changed Mind
        if (ctx === "talk" && caption === "Changed Mind") return { caption: "Changed Mind", fn: changedMindDecline };
        // Dane's Pups: Pups? (not agreed yet; Pups, once agreed, stays)
        if (ctx === "talk" && caption === "Pups?") return { title: "Pups?", text: whyTip() + " He isn’t having pups with a friend." };
        // Dane Crew: Spar > Bet (the loser bottoms)
        if (ctx === "spar" && slot === 1 && caption === "Bet") return { title: "Bet Yourselves", text: "Dane won’t bet that with a buddy. " + q("Loser buys the drinks. That’s the bet.") };
        return null;
    }

    /* ---------- Mhen'ga probe fight ---------- */
    // Called by the .mod at the top of the game's loss scene against Dane. Returns true when it
    // showed its own scene instead.
    window.tnPrefDaneMhengaLoss = function () {
        if (!daneBlocks() || !partOn("TN_PREF_DANE_MHENGA_OFF")) return false;
        clearOutput();
        try { dane.showAll(); } catch (err) {}
        author("Neston");
        var lust = P(function () { return pc.HP() > 0; }, false);
        var lines = [];
        if (!lust) lines.push("You slump down, unable to fight anymore. Dane chuckles, " + q("Well, that wasn’t too hard.") + " He holsters his weapons and scratches his chin with one hand while the other three hang loose. " + q("The boss is gonna be real disappointed this was all [rival.he] had to worry about."));
        else lines.push("You collapse in the mud, too worked up to keep fighting, squirming and panting. Dane holsters his weapons and stands over you with a bemused look. " + q("Well, look at you."));
        lines.push("He crouches, grabs your chin in one big hand and turns your face this way and that, looking you over the way a buyer looks over livestock. Then he lets go and wipes his hand on his armor.");
        lines.push(reasonLine().split("Steele").join("kid"));
        lines.push(q("Lucky you,") + " he grunts, and straightens up. He kicks your codex into the bushes, pulls the data-chit out of the probe’s guts, tosses a copy of it in the dirt next to you and walks off whistling toward [rival.name]’s gunship.");
        lines.push("You lie there a while, staring up at the canopy. By the time you can sit up, the probe is gone, leaving behind a cold, empty crater. The coordinates to the next planet are still on the chit by your hand. Maybe next time you’ll put up a better fight.\n\n");
        say(lines);
        // The game needs to know the probe fight is over. LOST_TO_DANE_ON_MHENGA means "he fucked
        // you" all over the game, so leave it unset and use the walk-away flag instead.
        setF("DIDNT_ENGAGE_RIVAL_ON_MHENGA", 1);
        setF("TN_PREF_DANE_MHENGA_LOST", 1);
        processTime(60 + P(function () { return rand(10); }, 5));
        var cm = window.CombatManager || P(function () { return window.kGAMECLASS && window.kGAMECLASS.CombatManager; }, null);
        var done = false;
        try { if (cm && typeof cm.genericLoss === "function") { cm.genericLoss(); done = true; } } catch (err) { dbg("genericLoss: " + err); }
        if (!done) { clearMenu(); addButton(0, "Next", mainGameMenu); }
        return true;
    };

    /* ---------- Halloween ---------- */
    // Called by the .mod for the herm costume's "Your Vagina" (the Dane scene). Returns true when it
    // drew the greyed-out button itself.
    window.tnPrefDaneHalloween = function () {
        if (!daneBlocks() || !partOn("TN_PREF_DANE_HALLOWEEN_OFF")) return false;
        addDisabledButton(1, "Your Vagina", "Your Vagina", "The big ausar at the bar would only want your pussy, and he isn’t into anyone packing a cock. Go with your penis.");
        return true;
    };

    /* ---------- Settings page ---------- */
    function statusHtml() {
        if (!ready()) return "Load a save to see whether Dane’s into your Steele.";
        if (!modOn()) return "The mod is off: Dane’s scenes are as the game and Dane Crew have them.";
        if (daneInto()) return "<b>Dane is into your Steele.</b> Every Dane scene is open.";
        return "<b>Dane isn’t into your Steele right now.</b> " + whyTip().replace("Dane isn’t into you: ", "Because ");
    }
    function pageHtml() {
        var MK = window.tnMenuKit;
        var intro = "Dane is into women only: no cock, a pussy, at least an A-cup and femininity " + MIN_FEM + " or more. Anyone else is his friend. He turns the flirt down and offers to be your wingman at the Zheng Shi bar; on your ship his Sex, Changed Mind, Spar Bet and Pups? stay closed. When your body changes to his type, everything opens again.";
        if (MK && typeof MK.page === "function") {
            MK.ensureStyle();
            return MK.page(
                MK.status(statusHtml()) + "<div>" + intro + "</div>" +
                MK.heading("Also") +
                MK.check("mhenga", ready() && partOn("TN_PREF_DANE_MHENGA_OFF"), "Mhen’ga fight loss", "If Dane beats you at the probe, he leaves you be instead of fucking you.") +
                MK.check("halloween", ready() && partOn("TN_PREF_DANE_HALLOWEEN_OFF"), "Halloween party", "With the herm costume, the Dane scene (Your Vagina) greys out.")
            );
        }
        var L = [statusHtml(), intro];
        if (ready()) {
            L.push("<b>Mhen’ga fight loss:</b> " + (partOn("TN_PREF_DANE_MHENGA_OFF") ? "On" : "Off") + "<button data-mod-act=\"mhenga\">Switch</button>");
            L.push("<b>Halloween party:</b> " + (partOn("TN_PREF_DANE_HALLOWEEN_OFF") ? "On" : "Off") + "<button data-mod-act=\"halloween\">Switch</button>");
        }
        return L.join("\n");
    }
    function flip(key, v) {
        if (!ready()) return;
        var k = key === "mhenga" ? "TN_PREF_DANE_MHENGA_OFF" : key === "halloween" ? "TN_PREF_DANE_HALLOWEEN_OFF" : null;
        if (!k) return;
        if (v === undefined) v = !partOn(k);
        setF(k, v ? undefined : 1);
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Characters get sexual preferences. Dane is into women only (no cock, a pussy, A-cup or more, femininity 62+); anyone else is his friend and wingman. Off = every Dane scene as before.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: function (root) {
                var MK = window.tnMenuKit;
                if (MK && typeof MK.bind === "function") MK.bind(root, function (key, v) { flip(key, v); });
            },
            onAct: function (act) { flip(act); return true; }
        });
        return true;
    }

    /* ---------- Boot ---------- */
    var hooked = false;
    function hook() {
        if (hooked || !window.tnEvents || typeof window.tnEvents.on !== "function") return hooked;
        window.tnEvents.on("button", buttonGate, { owner: MOD_ID });
        hooked = true;
        return true;
    }

    window.tnPrefs = {
        version: "3.4",
        daneInto: daneInto,
        daneBlocks: daneBlocks,
        daneMissing: missing,
        _test: { hookMenus: hookMenus, barDecline: barDecline, barWingman: barWingman, crewDecline: crewDecline, changedMindDecline: changedMindDecline, buttonGate: buttonGate, pageHtml: pageHtml, flip: flip, register: register, hook: hook }
    };

    var tries = 0, registered = false;
    function boot() {
        hook();
        hookMenus();
        if (!registered) registered = register();
        if ((!registered || !hooked) && tries++ < 120) setTimeout(boot, 500);
        else if (!hooked) dbg("TN_Events not found: crew Sex, Changed Mind, Bet and Pups? stay as they are. Add TN_Events_v3.4.mod and TN_Events_v3.4.js.");
    }
    boot();
    setInterval(hookMenus, 1000);
    dbg("loaded");
})();
