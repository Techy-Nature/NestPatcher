/* TN Syri's Family for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Goes with TN_SyriFamily_v3.3.mod (three button hooks).

   In the game Syri gets a Sterilex prescription once Dr. Lessau fixes her genes ("you can say
   goodbye to the rubbers"), and Syri's Pussy (TN_SyriPussy_v3.2) builds her pussy "with the heat
   and the fertility switched off ... no pups unless she ever decides otherwise". This mod is
   her deciding otherwise. Both ways:

   - Pups? talk, once Syri is your lover: Talk on your ship, Talk at the Freezer on Uveto, or her
     menu at Burt's. She talks about her parents wanting grandpups, the nursery your dad built,
     and her Sterilex. Choices:
       I’ll Carry: she stops taking her Sterilex, so her loads in your pussy can get you pregnant.
       She Carries: Steele BioMed switches the fertility in her new pussy on (heat stays off),
         ready the next day. Needs her pussy from Syri's Pussy (A Pussy? in the same Talk menu).
       Both, or Not Yet (ask again any time).
   - Steele carries: any scene where Syri finishes in your pussy (the game's own
     pc.loadInCunt(syri)) rolls 20% + 15% per point of your fertility, up to 85%, one roll per
     act, none while you're on birth control. A hit is the game's own ausar pregnancy (your belly,
     the game's birth, its nursery), so it stays a normal pregnancy if this mod is removed. The
     game's text calls the father "that one ausar"; while you carry Syri's pups this mod says Syri.
   - Syri carries: once her fertility is on, Her First Time, Fuck Her Pussy and She Rides You
     (Syri's Pussy scenes) roll 20% + 15% per point of your cum quality, up to 85%, one roll per
     act. Litter of 2 to 4, 180 days by default. A log line tells you two weeks in; she tells you
     the news under Pups. At term she gives birth at the Steele Tech nursery on Tavros: the pups
     join the game's nursery as ausar children, and the game's "sired" stats count them. She
     waits 30 days after a birth before she can conceive again. While she's carrying, Go Back?
     (taking her pussy out) is locked.
   - Pups button (same place, once she's agreed): how it's going, The Pups, Back on Sterilex /
     Off Sterilex (your side), Switch It Off / Switch It On (her side).
   - Pregnancy list mod (Pregnancy_v2.9.js) lists her pregnancy too, with pause and advance.
   - Settings: Options > TN Mod Settings (Android Mods) > "Syri’s Family": status, pregnancy length,
     test buttons. Switched off: no new pregnancies and no buttons; a pregnancy under way waits.
   - Save-load: the game gives each loaded character its own copy of its functions, so this mod
     wraps the live Syri's and Steele's loadInCunt and checks again every second.
   Flags (saved with the game): TN_SF_ASKED, TN_SF_STEELE (1 off Sterilex, 2 back on),
   TN_SF_HER (1 fertility on, 2 switched off), TN_SF_HER_DAY, TN_SF_PREG_START, TN_SF_PREG_TERM,
   TN_SF_PREG_COUNT, TN_SF_PREG_HOLD, TN_SF_TOLD, TN_SF_LOGGED, TN_SF_PUPS, TN_SF_DAUGHTERS,
   TN_SF_SONS, TN_SF_LAST_BIRTH, TN_SF_LAST_COUNT, TN_SF_LAST_GIRLS, TN_SF_BIRTH_NEWS,
   TN_SF_ROLL_TS, TN_SF_PC_ROLL_TS, TN_SF_PC_PREG, TN_SF_PC_SLOT, TN_SF_PC_COUNT, TN_SF_PC_PUPS,
   TN_SF_PC_NEWS. */
(function () {
    "use strict";
    if (window.tnSyriFamily) return;

    var MOD_ID = "TN_SyriFamily";
    var NAME = "Syri’s Family";
    var MARK = "__tnSyriFamily";
    var DAY = 1440;
    var STORE = "tn.syriFamily.v1";
    var TERMS = [90, 120, 180, 270];
    // Webpack modules in main.js (0.9.169): 36956 = ChildManager (kd), 66376 = Child (U),
    // 31317 = StatTracking (s), 5262 = PregnancyManager (f).
    var MOD_CHILDREN = 36956, MOD_CHILD = 66376, MOD_STATS = 31317, MOD_PREG = 5262;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [SyriFamily] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SyriFamily] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags && !!window.syri; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function today() { return P(function () { return window.days; }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six"][n] || String(n); }
    function lover() { return P(function () { return syri.isLover(); }, num("SYRIQUEST_POST_GAME_TALK_LOVE") === 1); }
    function hell() { return P(function () { return syri.isHellhound(); }, false); }
    function sp() { return window.tnSyriPussy || null; }
    function hasPussy() { return P(function () { return !!sp() && sp().on(); }, false); }
    function pcCock() { return P(function () { return pc.hasCock(); }, false); }
    function pcCunt() { return P(function () { return pc.hasVagina(); }, false); }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-syri-family-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { gameModules[id] = req(id); } catch (err) { return null; }
        return gameModules[id];
    }
    function track(key, n) {
        P(function () {
            var st = gameModule(MOD_STATS);
            if (st && st.s && typeof st.s.track === "function") st.s.track(key, n);
        });
    }

    /* ---------- Settings (this device) ---------- */
    var settings = { termDays: 180 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (TERMS.indexOf(Number(raw.termDays)) >= 0) settings.termDays = Number(raw.termDays);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Where things stand ---------- */
    function asked() { return f("TN_SF_ASKED") !== undefined; }
    function steeleSide() { return num("TN_SF_STEELE"); }   // 0 never, 1 off Sterilex, 2 back on
    function herSide() { return num("TN_SF_HER"); }         // 0 never, 1 fertility on, 2 switched off
    function agreed() { return steeleSide() > 0 || herSide() > 0; }
    function steeleOn() { return on() && steeleSide() === 1; }
    function herReady() { return herSide() === 1 && hasPussy() && today() > num("TN_SF_HER_DAY"); }

    // Syri's own pregnancy
    function pregnant() { return f("TN_SF_PREG_START") !== undefined; }
    function term() { return num("TN_SF_PREG_TERM") || settings.termDays * DAY; }
    function held() { return f("TN_SF_PREG_HOLD") !== undefined; }
    function clock() { return held() ? num("TN_SF_PREG_HOLD") : now(); }
    function elapsed() { return pregnant() ? Math.max(0, clock() - num("TN_SF_PREG_START")) : 0; }
    function progress() { return pregnant() ? Math.min(1, elapsed() / term()) : 0; }
    function pregDay() { return pregnant() ? Math.floor(elapsed() / DAY) + 1 : 0; }
    function knows() { return pregnant() && elapsed() >= 14 * DAY; }
    function told() { return pregnant() && num("TN_SF_TOLD") === 1; }
    function count() { return num("TN_SF_PREG_COUNT") || 2; }
    function pups() { return num("TN_SF_PUPS"); }
    function pcPups() { return num("TN_SF_PC_PUPS"); }
    function sinceBirth() { return f("TN_SF_LAST_BIRTH") === undefined ? Infinity : now() - num("TN_SF_LAST_BIRTH"); }
    function canConceive() { return on() && herReady() && !pregnant() && sinceBirth() >= 30 * DAY; }

    function litter() {
        // Ausar litters in the game run 2 to 6. Syri's run 2 to 4, mostly 2 or 3 (she and Anno are twins).
        var n = 2;
        if (rnd(100) < 45) n++;
        if (n === 3 && rnd(100) < 30) n++;
        return n;
    }
    function conceive(n) {
        setF("TN_SF_PREG_START", now());
        setF("TN_SF_PREG_TERM", settings.termDays * DAY);
        setF("TN_SF_PREG_COUNT", n || litter());
        ["TN_SF_PREG_HOLD", "TN_SF_TOLD", "TN_SF_LOGGED"].forEach(function (k) { setF(k, undefined); });
        dbg("Syri conceived (" + count() + ").");
    }
    function clearPreg() {
        ["TN_SF_PREG_START", "TN_SF_PREG_TERM", "TN_SF_PREG_COUNT", "TN_SF_PREG_HOLD", "TN_SF_TOLD", "TN_SF_LOGGED"].forEach(function (k) { setF(k, undefined); });
    }

    // One roll per act: Steele's cock finished in Syri's pussy.
    function creampie(from, why) {
        try {
            if (!canConceive()) return false;
            if (from && from !== window.pc) return false;
            if (!pcCock()) return false;
            var t = now();
            if (f("TN_SF_ROLL_TS") !== undefined && num("TN_SF_ROLL_TS") === t) return false;
            setF("TN_SF_ROLL_TS", t);
            var q = Number(P(function () { return pc.cumQuality(); }, 0)) || 0;
            if (q <= 0) return false;
            var chance = Math.min(0.85, 0.2 + 0.15 * q);
            var hit = Math.random() < chance;
            dbg("Roll from " + why + ": " + Math.round(chance * 100) + "% -> " + (hit ? "conceived" : "no"));
            if (hit) conceive();
            return hit;
        } catch (err) { dbg("creampie check failed: " + err); }
        return false;
    }

    /* ---------- Syri's birth, at the Steele Tech nursery ---------- */
    function addToNursery(n, girls, born) {
        var added = false;
        P(function () {
            var cm = gameModule(MOD_CHILDREN), cl = gameModule(MOD_CHILD);
            if (!(cm && cm.kd && cl && cl.U && typeof cl.U.NewChild === "function")) return;
            var race = (window.GLOBAL && GLOBAL.TYPE_CANINE !== undefined) ? GLOBAL.TYPE_CANINE : 0;
            // One nursery entry for the girls and one for the boys: ausar children, the same
            // record the game makes for its own ausar litters ("Generic" in the nursery stats).
            [[girls, 0, 100], [n - girls, 100, 0]].forEach(function (g) {
                if (g[0] <= 0) return;
                var c = cl.U.NewChild(race, 1, g[0], g[1], g[2], 0, 0);
                c.BornTimestamp = born;
                cm.kd.addChild(c);
                added = true;
            });
        });
        if (!added) dbg("Could not add the pups to the nursery (game modules not found).");
        return added;
    }
    function giveBirth() {
        if (!pregnant()) return;
        var n = count(), girls = 0;
        for (var i = 0; i < n; i++) if (rnd(2) === 0) girls++;
        var born = held() ? now() : Math.min(now(), num("TN_SF_PREG_START") + term());
        setF("TN_SF_PUPS", pups() + n);
        setF("TN_SF_DAUGHTERS", num("TN_SF_DAUGHTERS") + girls);
        setF("TN_SF_SONS", num("TN_SF_SONS") + (n - girls));
        setF("TN_SF_LAST_BIRTH", born);
        setF("TN_SF_LAST_COUNT", n);
        setF("TN_SF_LAST_GIRLS", girls);
        setF("TN_SF_BIRTH_NEWS", 1);
        clearPreg();
        addToNursery(n, girls, born);
        track("pregnancy/syri sired", n);
        track("pregnancy/total sired", n);
        track("pregnancy/total day care", n);
        P(function () { AddLogEvent("Syri has given birth to your " + numWord(n) + " pups at the Steele Tech nursery on Tavros! Ask her about the pups next time you see her.", "good"); });
        dbg("Syri gave birth to " + n + ".");
    }
    function tick() {
        try {
            if (!on() || !pregnant() || held()) return;
            if (P(function () { return inCombat(); }, false)) return;
            if (knows() && f("TN_SF_LOGGED") === undefined && !told()) {
                setF("TN_SF_LOGGED", 1);
                P(function () { AddLogEvent("Syri has been grinning at you like she knows something you don’t. She has news, and she wants to tell you herself. <b>Ask her about the pups.</b>", "good"); });
            }
            if (now() >= num("TN_SF_PREG_START") + term()) giveBirth();
        } catch (err) {}
    }

    /* ---------- Steele carries (the game's own ausar pregnancy) ---------- */
    function ausarSlots() {
        return P(function () {
            var out = [], pd = pc.pregnancyData || [];
            for (var i = 0; i < pd.length; i++) if (pd[i] && pd[i].pregnancyType === "AusarPregnancy") out.push(i);
            return out;
        }, []);
    }
    function pcCarrying() {
        if (f("TN_SF_PC_PREG") === undefined) return false;
        var s = num("TN_SF_PC_SLOT");
        return P(function () { return pc.pregnancyData[s].pregnancyType === "AusarPregnancy"; }, false);
    }
    function ausarHandler() {
        return P(function () { return gameModule(MOD_PREG).f.findHandler("AusarPregnancy"); }, null);
    }
    // Syri's impregnationType is "" in the game (her Sterilex), so her loads do nothing. Once
    // she's off it, roll here; on a hit her load counts as an ausar's and the game's handler
    // skips its own roll.
    function pcLoadFromSyri(orig, self, args) {
        var from = args[0];
        if (!from || from !== window.syri || !steeleOn()) return orig.apply(self, args);
        var hit = false;
        P(function () {
            var t = now();
            if (f("TN_SF_PC_ROLL_TS") !== undefined && num("TN_SF_PC_ROLL_TS") === t) return;
            setF("TN_SF_PC_ROLL_TS", t);
            var fert = Number(pc.fertility()) || 0;
            if (fert <= 0) { dbg("Steele can't conceive right now (fertility 0)."); return; }
            var chance = Math.min(0.85, 0.2 + 0.15 * fert);
            hit = Math.random() < chance;
            dbg("Steele roll: " + Math.round(chance * 100) + "% -> " + (hit ? "yes" : "no"));
        });
        if (!hit) return orig.apply(self, args);
        var before = ausarSlots(), h = ausarHandler(), oldType = from.impregnationType, oldAlways = h ? h._alwaysImpregnate : false, r;
        try {
            from.impregnationType = "AusarPregnancy";
            if (h) h._alwaysImpregnate = true;
            r = orig.apply(self, args);
        } finally {
            from.impregnationType = oldType;
            if (h) h._alwaysImpregnate = oldAlways;
        }
        var after = ausarSlots();
        for (var i = 0; i < after.length; i++) {
            if (before.indexOf(after[i]) < 0) {
                setF("TN_SF_PC_PREG", 1);
                setF("TN_SF_PC_SLOT", after[i]);
                setF("TN_SF_PC_COUNT", P(function () { return pc.pregnancyData[after[i]].pregnancyQuantity || 0; }, 0));
                dbg("Steele conceived Syri's pups (slot " + after[i] + ").");
                break;
            }
        }
        return r;
    }
    // Steele's litter by Syri: the game's birth clears that slot; count the pups then.
    function watchPc() {
        if (f("TN_SF_PC_PREG") === undefined || !window.pc || !pc.pregnancyData) return;
        if (pcCarrying()) {
            var q = P(function () { return pc.pregnancyData[num("TN_SF_PC_SLOT")].pregnancyQuantity || 0; }, 0);
            if (q > 0) setF("TN_SF_PC_COUNT", q);
            return;
        }
        var n = num("TN_SF_PC_COUNT");
        if (n > 0) {
            setF("TN_SF_PC_PUPS", pcPups() + n);
            setF("TN_SF_PC_NEWS", n);
        }
        ["TN_SF_PC_PREG", "TN_SF_PC_SLOT", "TN_SF_PC_COUNT"].forEach(function (k) { setF(k, undefined); });
    }

    /* ---------- Text ---------- */
    function pupsTalkText() {
        return para(
            "You pull up a seat next to Syri and ask her, a little more carefully than you meant to, whether she’s ever thought about pups. Hers. Yours. <i>Yours together.</i>",
            "Syri chokes on her drink. She coughs, thumps her own chest, and stares at you with watering eyes. " + say("Dude. Warn a girl.") + " But her ears have come up, and her tail is doing a slow, thoughtful sweep behind her. " + say("Wait. You’re serious."),
            "When you nod, she lets out a long breath and slumps back. " + say("Okay. Real talk? My mom asks every single call. ‘Your sister’s not getting any younger, and neither are you.’ Like Anno and I are some kind of breeding program for the family name.") + " She snorts. " + say("Fancy family, no heirs on the horizon. They’d throw a party. A </i>big<i> one."),
            say("And don’t think I didn’t notice that nursery your dad built on Tavros. That’s not a nursery, that’s a statement of intent.") + " She grins, crooked. " + say("Pretty sure he was looking right at you, Steele."),
            "Her grin fades a little. " + say("Thing is, I’m on Sterilex. Have been since the doc fixed my genes. First time in my life I haven’t had to sweat a broken condom or a heat or some poor bastard turning up pregnant.") + " She drums her claws on her knee. " + say("That was kind of the whole point."),
            hasPussy() ?
                say("And the new hardware’s built with the fertility switched off. Your fancy doctors could flip it back on, I guess. Heat stays off, though. I am </i>not<i> going back to being a walking hormone grenade.") :
                say("And before you ask, no, I’m not carrying anybody’s pups. Don’t exactly have the plumbing for it."),
            "She looks at you sidelong. " + say("So what are you actually asking? Me knocking </i>you<i> up?") + (hasPussy() ? " Her tail flicks. " + say("Or the other way round?") : "")
        );
    }
    function steeleYesText() {
        return para(
            "You tell her you want to carry her pups.",
            "Syri goes very still for a second. Then she lets out a whoop loud enough to rattle the walls and grabs you into a hug that lifts you off your " + P(function () { return pc.isNaga() ? "tail" : "feet"; }, "feet") + ". " + say("Okay! Okay. No more Sterilex. That stuff wears off fast.") + " She sets you down and grins, all teeth. " + say("And then I’m gonna fill you up every chance I get. For science."),
            P(function () { return pc.fertility() > 0; }, true) ? "" : "She taps your belly, then frowns. " + say("Uh, you’re on birth control right now, right? Gonna have to sort that out on your end, Steele.")
        );
    }
    function herYesText() {
        return para(
            "You tell her you’d like her to carry yours.",
            "Syri puffs out a breath and laughs, a little shaky. " + say("Oh man. Me. Pregnant.") + " She looks down at herself, then back up at you. " + say("...Yeah. Yeah, okay. I think I want that. Don’t make it weird."),
            "You call " + clinic() + " together. The doctor who fitted her new pussy is delighted: switching its fertility on is a single shot and a scan, no heat, no hormone grenade. Syri is in and out in under an hour, grumbling about needles the whole way back.",
            say("Doc says give it a day to take.") + " She bumps her shoulder into yours. " + say("Then you’d better bring your A-game, Steele.")
        );
    }
    function bothText() {
        return para(
            "You tell her you want both: her pups in you, and yours in her.",
            "Syri stares at you, then bursts out laughing. " + say("Of course you do. Greedy.") + " But she’s already nodding. " + say("Okay. Fine. Yes. Sterilex is going in the trash, and your doctors can flip my switch."),
            "You call " + clinic() + " together. Switching on the fertility in her new pussy turns out to be a single shot and a scan, no heat. Syri spends the whole visit complaining about needles and the whole trip back grinning.",
            say("Mom is going to lose her </i>mind<i>,") + " she says happily. " + say("Doc says give the shot a day. The Sterilex wears off way faster than that.")
        );
    }
    function notYetText() {
        return para(
            "You tell her you need a little more time to think about it.",
            "Syri shrugs, easy. " + say("Hey, no pressure. I’ve got Sterilex and a backlog of games. I’m good.") + " She knocks her knee against yours. " + say("Ask me again whenever. I’ll still be here.")
        );
    }
    function clinic() { return P(function () { return num("MET_DR_LESSAU") > 0 || f("MET_DR_LESSAU") !== undefined; }, false) ? "Dr. Lessau’s clinic" : "Steele BioMed"; }
    function announceText() {
        var n = count();
        return para(
            "Syri grabs your arm before you can say anything, ears pinned straight up and tail going like a fan. " + say("Steele. Okay. Don’t freak out.") + " She shoves a scanner at you, its screen covered in a readout you can’t make head or tail of. " + say("I took the test this morning. Then I took it like four more times, because what the hell."),
            say("Positive. About two weeks.") + " Her voice cracks, and she laughs at herself for it. " + say("And the doc says there are " + numWord(n) + " heartbeats in there."),
            n >= 4 ? say("Four! </i>Four<i>, Steele! I’m gonna be the size of a cargo hauler.") : n === 3 ? say("Three. A proper ausar litter. My mom is going to cry so hard.") : say("Twins. Just like me and Anno. Stars help these poor kids."),
            "She buries her face in your shoulder, and for a moment you just hold her while her tail thumps against your " + P(function () { return pc.isNaga() ? "coils" : "legs"; }, "legs") + ". " + say("Anno’s gonna be an aunt,") + " she mumbles. " + say("She’s gonna be </i>so<i> annoying about it.")
        );
    }
    function birthNewsText() {
        var n = num("TN_SF_LAST_COUNT") || 2, girls = num("TN_SF_LAST_GIRLS"), boys = n - girls;
        var who = (girls ? numWord(girls) + (girls === 1 ? " girl" : " girls") : "") + (girls && boys ? " and " : "") + (boys ? numWord(boys) + (boys === 1 ? " boy" : " boys") : "");
        return para(
            "Syri is looking tired, very smug and a good deal slimmer around the middle. She waves you over before you’ve taken two steps. " + say("You missed it! It’s fine, it was quick, and the nursery staff were great. Look, look.") + " She shoves her codex at you, and it’s full of pictures: " + who + ", tiny and fuzzy, all ears and paws and " + (hell() ? "faint dark hellhound markings" : "little curled tails") + ", piled up together under a heat lamp.",
            say("They’re at the nursery on Tavros. Whole team’s already wrapped around their tiny paws.") + " She scrolls to another picture, and another. " + say("Sent these to Mom. She called me crying. Then she called Anno crying. Then she started planning a party."),
            say("Come see them when we’re docked, okay?") + " She nudges you. " + say("They should meet their other parent.")
        );
    }
    function pcBirthText() {
        var n = num("TN_SF_PC_NEWS");
        return para(
            "Syri has clearly been waiting for you. She pulls you into a careful hug, mindful of how sore you must be, and then a much less careful one. " + say("You did it. " + (n ? numWord(n).charAt(0).toUpperCase() + numWord(n).slice(1) + (n === 1 ? " pup" : " pups") : "Our pups") + ", Steele. </i>Ours.<i>"),
            say("I’ve been down to the nursery twice already.") + " She swipes through a dozen pictures on her codex: little ausar faces, fuzzy ears, tiny clenched paws. " + say("They’ve got your eyes. Pretty sure they’ve got my attitude. The staff already hate me."),
            say("Mom wants a picture of all of us. Like, a formal one. With outfits.") + " She grimaces. " + say("I told her you’d say yes. You’re saying yes.")
        );
    }
    function bellyLine() {
        if (!told()) return "";
        var p = progress(), n = count();
        if (p < 0.33) return "Syri isn’t showing yet, but she keeps resting a hand on her stomach without noticing. When she catches you looking, she flips you off, grinning.";
        if (p < 0.6) return "Syri’s belly has rounded out, a soft swell under her shirt that she pats like a prized pet. " + say("Still in there. All " + numWord(n) + " of them. Still kicking my bladder for fun.");
        if (p < 0.85) return "Syri is heavily pregnant now, her belly round and full with your litter. She’s given up on her jeans entirely. " + say("Don’t look at me. I’m a tank. A very cute tank.");
        return "Syri is very close to term, her belly huge and taut, and you can see the pups shifting when she sits down. " + say("Any day now. I’ve got a shuttle to Tavros on standby. If I start howling, that’s my cue.");
    }
    function pcLine() {
        if (!pcCarrying()) return "";
        return "She can’t keep her hands off your belly, either. " + say("I still can’t believe I did that,") + " she says, sounding very pleased with herself. " + say("Okay, maybe I can believe it a little.");
    }
    function pupsText() {
        var n = pups() + pcPups(), age = sinceBirth();
        var stage;
        if (!pups() || age < 60 * DAY) stage = "The newest ones are still tiny, Syri says, all ears and paws, and they sleep in one big fuzzy pile. She shows you a video of one sneezing so hard it falls over, and replays it three times.";
        else if (age < 365 * DAY) stage = "They’re crawling now, Syri tells you, and the nursery staff have already had to pup-proof the play room twice. She shows you a clip of one gnawing on a toy controller with deadly seriousness. " + say("That’s my kid.");
        else stage = "They’re walking and yapping, and the nursery sends Syri a little report every week. She reads you the latest one, beaming: one of them bit another kid for cheating at a game. " + say("Honestly? Proud.");
        return para(
            "You have " + n + " " + (n === 1 ? "pup" : "pups") + " with Syri" + (pcPups() && pups() ? " (" + pups() + " she carried and " + pcPups() + " you carried)" : pcPups() ? ", all ones you carried" : "") + ", growing up in the Steele Tech nursery on Tavros.",
            stage
        );
    }

    /* ---------- Menus ---------- */
    function showSyri() { P(function () { syri.showAll(); }); }
    function start() {
        clearMenu();
        clearOutput();
        showSyri();
        P(function () { author("TN"); });
    }
    function scene(text, back) {
        start();
        output(text);
        addButton(0, "Next", back);
    }
    function pupsTalk(back) {
        start();
        setF("TN_SF_ASKED", 1);
        P(function () { processTime(10 + rnd(5)); });
        output(pupsTalkText());
        addButton(0, "I’ll Carry", function () {
            setF("TN_SF_STEELE", 1);
            scene(steeleYesText(), back);
        }, "I’ll Carry", "She stops taking her Sterilex, so her loads in your pussy can get you pregnant." + (pcCunt() ? "" : " (You’ll need a pussy of your own for this.)"));
        if (hasPussy()) {
            addButton(1, "She Carries", function () { switchHerOn(); scene(herYesText(), back); }, "She Carries", "Steele BioMed switches on the fertility in her new pussy (no heat). Ready tomorrow.");
            addButton(2, "Both", function () {
                setF("TN_SF_STEELE", 1);
                switchHerOn();
                scene(bothText(), back);
            }, "Both", "Off her Sterilex, and her pussy’s fertility switched on.");
        } else {
            addDisabledButton(1, "She Carries", "She Carries", "She’d need a pussy for that. Syri’s Pussy: ask her A Pussy? in this menu.");
            addDisabledButton(2, "Both", "Both", "She’d need a pussy for that. Syri’s Pussy: ask her A Pussy? in this menu.");
        }
        addButton(4, "Not Yet", function () { scene(notYetText(), back); }, "Not Yet", "Tell her you need more time. You can ask again whenever you like.");
    }
    function switchHerOn() {
        setF("TN_SF_HER", 1);
        setF("TN_SF_HER_DAY", today());
        P(function () { processTime(60); });
    }
    function familyMenu(back) {
        start();
        var lines = [];
        if (told()) lines.push("Syri is " + (progress() < 0.33 ? "in her first trimester" : progress() < 0.66 ? "in her second trimester" : "in her third trimester") + " with your " + numWord(count()) + " pups, and she is insufferable about it. " + say("Eating for " + numWord(count() + 1) + ", Steele. Hand over the snacks."), bellyLine());
        else {
            var bits = [];
            if (steeleSide() === 1) bits.push("she’s off her Sterilex");
            else if (steeleSide() === 2) bits.push("she’s back on her Sterilex for now");
            if (herSide() === 1) bits.push(today() > num("TN_SF_HER_DAY") ? "her pussy’s fertility is switched on" : "her fertility shot is still taking (tomorrow)");
            else if (herSide() === 2) bits.push("her pussy’s fertility is switched off for now");
            lines.push("You talk about the pups you’re hoping for. " + (bits.length ? "Right now " + bits.join(", and ") + "." : "") + " " + say("These things take time, apparently,") + " Syri says, then smirks. " + say("Lucky me."));
        }
        lines.push(pcLine());
        if (pups() || pcPups()) lines.push("You have " + (pups() + pcPups()) + " " + (pups() + pcPups() === 1 ? "pup" : "pups") + " together at the Steele Tech nursery on Tavros.");
        output(para.apply(null, lines));
        var again = function () { familyMenu(back); };
        if (pups() || pcPups()) addButton(0, "The Pups", function () { scene(pupsText(), again); }, "The Pups", "Ask Syri how your pups are doing.");
        if (steeleSide() === 1) addButton(1, "Sterilex Back", function () {
            setF("TN_SF_STEELE", 2);
            scene(para("You tell Syri you’d like to wait a while before she knocks you up.", "She shrugs. " + say("Sure. Back on the Sterilex tomorrow.") + " She grins and hooks a finger in your waistband. " + say("Doesn’t mean we stop practicing.")), again);
        }, "Sterilex Back", "She goes back on her Sterilex, so she can’t get you pregnant for now.");
        else addButton(1, "Off Sterilex", function () {
            setF("TN_SF_STEELE", 1);
            scene(para("You tell Syri you want her pups in you.", "Her ears shoot up. " + say("Yeah? Then the Sterilex is going in the trash.") + " She kisses you hard. " + say("That stuff wears off fast, so watch yourself, Steele.")), again);
        }, "Off Sterilex", "She stops taking her Sterilex, so her loads in your pussy can get you pregnant.");
        if (herSide() === 1) {
            if (pregnant()) addDisabledButton(2, "Switch It Off", "Switch It Off", "She’s already carrying.");
            else addButton(2, "Switch It Off", function () {
                setF("TN_SF_HER", 2);
                scene(para("You tell Syri you’d like to wait before she carries again.", "She nods. " + say("Cool. I’ll get the doc to flip it back off. One shot, no big deal.") + " She snorts. " + say("I’m starting to think they just like stabbing me.")), again);
            }, "Switch It Off", "Steele BioMed switches the fertility in her pussy back off.");
        } else if (hasPussy()) addButton(2, "Switch It On", function () {
            switchHerOn();
            scene(para("You tell Syri you’d like her to carry your pups.", "She grins. " + say("Yeah? Okay. Let’s go get me stabbed.") + " A quick trip to " + clinic() + " later, the fertility in her pussy is switched on, heat still off. " + say("Doc says tomorrow. Bring your A-game.")), again);
        }, "Switch It On", "Steele BioMed switches on the fertility in her pussy (no heat). Ready tomorrow.");
        else addDisabledButton(2, "Switch It On", "Switch It On", "She’d need a pussy for that. Syri’s Pussy: ask her A Pussy? in her Talk menu.");
        addButton(14, "Back", back);
    }
    function news() {
        if (!on()) return "";
        if (num("TN_SF_BIRTH_NEWS") === 1) { setF("TN_SF_BIRTH_NEWS", undefined); return birthNewsText(); }
        if (knows() && !told()) { setF("TN_SF_TOLD", 1); return announceText(); }
        if (f("TN_SF_PC_NEWS") !== undefined && !pcCarrying()) { var t = pcBirthText(); setF("TN_SF_PC_NEWS", undefined); return t; }
        return "";
    }
    function hasNews() {
        return on() && (num("TN_SF_BIRTH_NEWS") === 1 || (knows() && !told()) || (f("TN_SF_PC_NEWS") !== undefined && !pcCarrying()));
    }
    function openPups(back) {
        var t = news();
        if (t) {
            P(function () { processTime(5); });
            scene(t, function () { familyMenu(back); });
        } else familyMenu(back);
    }
    function firstFree(slots) {
        for (var i = 0; i < slots.length; i++) if (!P(function () { return window.hasButton(slots[i]); }, false)) return slots[i];
        return -1;
    }
    function addTalkButton(slots, back) {
        if (!on() || !lover()) return;
        var slot = firstFree(slots);
        if (slot < 0) { dbg("No free button for Pups."); return; }
        if (!agreed()) addButton(slot, "Pups?", function () { pupsTalk(back); }, "Pups?", asked() ? "Ask Syri about having pups again." : "Ask Syri whether she’d ever want pups. With you.");
        else addButton(slot, "Pups", function () { openPups(back); }, "Pups", hasNews() ? "Syri has news for you." : told() ? "Talk with Syri about the litter." : (pups() || pcPups()) ? "Talk with Syri about your pups." : "Talk with Syri about the pups you’re hoping for.");
    }

    // Called from TN_SyriFamily_v3.3.mod. Syri's Pussy (if on) took slot 11 on the ship,
    // 6 at the Freezer (added after ours) and 10 at Burt's (added after ours).
    function crewTalk(backTo) {
        P(function () { addTalkButton([12, 13, 10, 9, 8, 7], function () { backTo(); }); });
    }
    var freezerBack = null, wantFreezerBack = false;
    function freezerTalk() {
        // The Freezer's Back button comes right after this; catch it so Next returns there.
        wantFreezerBack = true;
        P(function () {
            addTalkButton([7, 8, 9, 10, 11, 12, 13], function () {
                if (typeof freezerBack === "function") freezerBack();
                else window.mainGameMenu();
            });
        });
    }
    function burtsSlot() {
        P(function () {
            addTalkButton([11, 12, 13], function () {
                if (typeof window.tnSyriBurtsMenu === "function") window.tnSyriBurtsMenu();
                else { clearMenu(); addButton(0, "Next", window.mainGameMenu); }
            });
        });
    }

    /* ---------- Hooks ---------- */
    function wrap(owner, key, make) {
        if (!owner || typeof owner[key] !== "function") return false;
        if (typeof window.tnWrap === "function") return window.tnWrap(owner, key, MARK, make);
        for (var fn = owner[key], i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var orig = owner[key], w = make(orig);
        w[MARK] = true; w.__tnOriginal = orig;
        owner[key] = w;
        return true;
    }
    // Syri's Pussy's scenes where Steele's cock finishes in her pussy. They don't call
    // syri.loadInCunt, so roll once the scene has played.
    function isCreampieScene(fn) {
        var s = sp();
        return !!s && !!fn && (fn === s._first || fn === s._fuck || fn === s._ride);
    }
    function hookGlobals() {
        wrap(window, "addButton", function (orig) {
            return function (slot, label, fn) {
                var args = Array.prototype.slice.call(arguments);
                try {
                    if (wantFreezerBack && slot === 14 && label === "Back") { wantFreezerBack = false; freezerBack = fn; }
                    if (typeof fn === "function" && isCreampieScene(fn)) {
                        var scene = fn;
                        args[2] = function () {
                            var r = scene.apply(this, arguments);
                            P(function () { creampie(window.pc, label); });
                            return r;
                        };
                    }
                    // Syri's Pussy: no taking it out while she's carrying.
                    if (label === "Go Back?" && sp() && on() && pregnant()) {
                        return window.addDisabledButton(slot, "Go Back?", "Go Back?", "Not while she’s carrying your pups.");
                    }
                } catch (err) {}
                return orig.apply(this, args);
            };
        });
        // The game's ausar pregnancy calls the father "that one ausar".
        wrap(window, "AddLogEvent", function (orig) {
            return function (text) {
                var args = Array.prototype.slice.call(arguments);
                if (typeof text === "string" && text.indexOf("that one ausar") >= 0 && pcCarrying() && f("TN_AP_PC_PREG") === undefined) args[0] = text.split("that one ausar").join("Syri");
                return orig.apply(this, args);
            };
        });
    }
    function hookChars() {
        var s = P(function () { return window.syri; }, null);
        if (s && typeof s.loadInCunt === "function") {
            wrap(s, "loadInCunt", function (orig) {
                return function (from) {
                    var r = orig.apply(this, arguments);
                    P(function () { if (from === window.pc) creampie(from, "loadInCunt"); });
                    return r;
                };
            });
        }
        var p = P(function () { return window.pc; }, null);
        if (p && typeof p.loadInCunt === "function") {
            wrap(p, "loadInCunt", function (orig) {
                return function () { return pcLoadFromSyri(orig, this, arguments); };
            });
        }
    }

    /* ---------- Pregnancy list (Pregnancy_v2.9.js) ---------- */
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "tn-syri-family",
        list: function () {
            if (!on() || !pregnant()) return [];
            return [{
                id: "Syri",
                label: "Syri",
                type: "Syri (your " + numWord(count()) + " pups)",
                quantity: count(),
                total: term(),
                left: Math.max(0, term() - elapsed()),
                paused: held(),
                advance: function (m) {
                    setF("TN_SF_PREG_START", num("TN_SF_PREG_START") - Math.max(0, Number(m) || 0));
                    tick();
                },
                birth: function () { giveBirth(); },
                setPaused: function (yes) {
                    if (yes && !held()) setF("TN_SF_PREG_HOLD", now());
                    else if (!yes && held()) { setF("TN_SF_PREG_START", num("TN_SF_PREG_START") + (now() - num("TN_SF_PREG_HOLD"))); setF("TN_SF_PREG_HOLD", undefined); }
                },
                clear: function () { clearPreg(); }
            }];
        }
    });

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc || !window.syri) return "Load a save to see how Syri is doing.";
        var L = [];
        L.push("Once Syri is your lover, ask her Pups? in her Talk menu (on your ship or at the Freezer) or her menu at Burt's. I’ll Carry: she stops her Sterilex and can get you pregnant (the game’s own ausar pregnancy). She Carries: her pussy from Syri’s Pussy gets its fertility switched on, and your cock in her pussy (Her First Time, Fuck Her Pussy, She Rides You) can get her pregnant. Her pups are born at the Steele Tech nursery on Tavros.");
        L.push("<b>Lover:</b> " + (lover() ? "Yes" : "Not yet") + " · <b>Her pussy (Syri’s Pussy):</b> " + (hasPussy() ? "Yes" : "No"));
        L.push("<b>You carry:</b> " + (steeleSide() === 1 ? "Yes, she’s off her Sterilex" : steeleSide() === 2 ? "Paused, back on her Sterilex" : "Not agreed") + (pcCarrying() ? " (you’re carrying her pups now)" : ""));
        L.push("<b>She carries:</b> " + (herSide() === 1 ? (today() > num("TN_SF_HER_DAY") ? "Yes, fertility on" : "Yes, ready tomorrow") + (hasPussy() ? "" : " (but she has no pussy right now)") : herSide() === 2 ? "Paused, fertility off" : "Not agreed"));
        L.push("<b>Syri pregnant:</b> " + (pregnant() ? "Yes, day " + pregDay() + " of " + Math.round(term() / DAY) + ", " + numWord(count()) + " pups" + (held() ? " (paused)" : "") + (told() ? "" : " (she hasn’t told you yet)") : "No"));
        L.push("<b>Pups with Syri:</b> " + pups() + (pcPups() ? " (and " + pcPups() + " you carried)" : ""));
        L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for her next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: Both Ways</button><button data-mod-act=\"conceive\">Make Her Pregnant</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Birth Now</button>");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Syri can come off her Sterilex and get Steele pregnant, and with Syri’s Pussy she can carry Steele’s pups too. Off = no new pregnancies and no Pups buttons; a pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_SF_ASKED", 1); setF("TN_SF_STEELE", 1); setF("TN_SF_HER", 1); setF("TN_SF_HER_DAY", today() - 1); }
                if (act === "conceive" && !pregnant()) conceive();
                if (act === "skip" && pregnant()) setF("TN_SF_PREG_START", num("TN_SF_PREG_START") - 14 * DAY);
                if (act === "birth" && pregnant()) giveBirth();
                return true;
            }
        });
        return true;
    }

    window.tnSyriFamily = {
        crewTalk: crewTalk,
        freezerTalk: freezerTalk,
        burtsSlot: burtsSlot,
        pregnant: function () { return on() && pregnant(); },
        told: function () { return on() && told(); },
        progress: function () { return on() ? progress() : 0; },
        pups: pups,
        pcCarrying: pcCarrying,
        creampie: creampie,
        settings: settings,
        _test: { conceive: conceive, giveBirth: giveBirth, tick: tick, news: news, pupsTalk: pupsTalk, familyMenu: familyMenu, hookGlobals: hookGlobals, hookChars: hookChars, watchPc: watchPc, pageHtml: pageHtml, register: register }
    };

    var tries = 0;
    function boot() {
        hookGlobals();
        hookChars();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { hookGlobals(); hookChars(); tick(); watchPc(); }, 1000);
    dbg("loaded");
})();
