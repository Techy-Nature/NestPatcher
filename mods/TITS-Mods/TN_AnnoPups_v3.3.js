/* TN Anno's Pups for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. No .mod file: everything hooks in at runtime.

   In the game Anno is on Sterilex ("No heat, no pups, and all the creampies I want!").
   This mod lets Steele and Anno talk about having pups together.

   - Pups? talk: Anno's crew menu on your ship (first free slot from 7 to 10), once you've had
     sex with her. She talks about her family (her dad dropping hints, Syri as an aunt), her
     job, the Steele Tech nursery on Tavros, and what coming off Sterilex means for an ausar.
     "Yes, Let’s" = she stops taking her Sterilex. "Not Yet" = ask again any time.
   - Anno carries: once she's off Sterilex, any scene where Steele's cock finishes in her
     pussy can get her pregnant. That's every scene that calls the game's anno.loadInCunt(pc):
     Suck & Fuck, her Walkies knot ending, the Syri and Shekka threesomes, and Anno & Bianca's
     scenes when it's Steele's cock in her. Chance: 20% + 15% per point of Steele's cum quality,
     up to 85%, none if Steele can't sire (cum quality 0). One roll per act.
     Litter: 2 to 4 pups (the game's ausar pregnancies have 2 to 6), 180 days by default.
     She runs a test in her lab and tells you about two weeks in, the next time you open her
     crew menu. Her belly shows in her crew menu text from a third of the way along.
     Birth: at term she takes a shuttle to the Steele Tech nursery on Tavros. The pups join the
     game's nursery (ausar children, the game's "sired" and "day care" stats count them), a
     log line tells you, and she shows you pictures the next time you see her.
     After a birth she waits 30 days before she can conceive again.
   - Steele carries (Both ways): while Anno has her dick from Anno's Dick
     (TN_AnnoDick_v3.3), her loads in Steele's pussy can get Steele pregnant once she's agreed,
     through the game's own ausar pregnancy (Steele's belly, the game's birth and nursery).
     The game's text calls the father "that one ausar"; while Steele carries Anno's pups this
     mod names her instead.
   - Family button (same slot, once she's agreed): how she's doing, The Pups (once there are
     some), and Take a Break / Try Again (back on, or off, her Sterilex).
   - Pregnancy list mod (Pregnancy_v2.9.js) lists her pregnancy too, with pause and advance.
   - Settings: Options > TN Mod Settings (Android Mods) > "Anno’s Pups": status, pregnancy
     length, Steele carries on/off, and test buttons. Switched off: no new pregnancies and no
     buttons. A pregnancy under way waits; if its due date passed meanwhile, she gives birth
     within a second of switching it back on.
   - Save-load: the game gives each loaded character its own copy of its functions, so this mod
     wraps the live Anno's and Steele's loadInCunt and checks again every second.
   Flags (saved with the game): TN_AP_OK, TN_AP_PAUSED, TN_AP_PREG_START, TN_AP_PREG_TERM,
   TN_AP_PREG_COUNT, TN_AP_PREG_HOLD, TN_AP_TOLD, TN_AP_PUPS, TN_AP_DAUGHTERS, TN_AP_SONS,
   TN_AP_LAST_BIRTH, TN_AP_LAST_COUNT, TN_AP_LAST_GIRLS, TN_AP_BIRTH_NEWS, TN_AP_ROLL_TS,
   TN_AP_PC_PREG (Steele is carrying Anno's pups), TN_AP_PC_PUPS (pups Steele had by Anno). */
(function () {
    "use strict";
    if (window.tnAnnoPups) return;

    var MOD_ID = "TN_AnnoPups";
    var NAME = "Anno’s Pups";
    var MARK = "__tnAnnoPups";
    var DAY = 1440;
    var STORE = "tn.annoPups.v1";
    var TERMS = [90, 120, 180, 270];
    var SLOTS = [7, 8, 9, 10];
    // Webpack modules in main.js (0.9.169): 36956 = ChildManager (kd), 66376 = Child (U), 31317 = StatTracking (s).
    var MOD_CHILDREN = 36956, MOD_CHILD = 66376, MOD_STATS = 31317;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [AnnoPups] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[AnnoPups] " + msg); } catch (e) {}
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
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function sexedAnno() { return num("ANNO_SEXED") > 0; }
    function annoCrew() { return num("ANNO_CREWMEMBER") === 1 && f("ANNO_AWAY") === undefined; }
    function huskar() { return P(function () { return anno.isHuskar(); }, false); }
    function annoDick() { return P(function () { return !!window.tnAnnoDick && window.tnAnnoDick.on(); }, false) || P(function () { return anno.hasCock(); }, false); }
    function boss() { return P(function () { return pc.mf("boss", "boss"); }, "boss"); }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-anno-pups-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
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
    var settings = { termDays: 180, steele: true };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (TERMS.indexOf(Number(raw.termDays)) >= 0) settings.termDays = Number(raw.termDays);
        if (raw.steele === false) settings.steele = false;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Anno's pregnancy ---------- */
    function agreed() { return num("TN_AP_OK") === 1; }
    function paused() { return num("TN_AP_PAUSED") === 1; }
    function pregnant() { return f("TN_AP_PREG_START") !== undefined; }
    function term() { return num("TN_AP_PREG_TERM") || settings.termDays * DAY; }
    function held() { return f("TN_AP_PREG_HOLD") !== undefined; }
    function clock() { return held() ? num("TN_AP_PREG_HOLD") : now(); }
    function elapsed() { return pregnant() ? Math.max(0, clock() - num("TN_AP_PREG_START")) : 0; }
    function progress() { return pregnant() ? Math.min(1, elapsed() / term()) : 0; }
    function pregDay() { return pregnant() ? Math.floor(elapsed() / DAY) + 1 : 0; }
    function knows() { return pregnant() && elapsed() >= 14 * DAY; }
    function told() { return pregnant() && num("TN_AP_TOLD") === 1; }
    function count() { return num("TN_AP_PREG_COUNT") || 2; }
    function pups() { return num("TN_AP_PUPS"); }
    function sinceBirth() { return f("TN_AP_LAST_BIRTH") === undefined ? Infinity : now() - num("TN_AP_LAST_BIRTH"); }
    function canConceive() { return on() && agreed() && !paused() && !pregnant() && sinceBirth() >= 30 * DAY; }
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six"][n] || String(n); }

    function litter() {
        // Ausar litters in the game run 2 to 6; Anno's run 2 to 4, mostly 2 or 3.
        var n = 2;
        if (rnd(100) < 45) n++;
        if (n === 3 && rnd(100) < 30) n++;
        return n;
    }
    function conceive(n) {
        setF("TN_AP_PREG_START", now());
        setF("TN_AP_PREG_TERM", settings.termDays * DAY);
        setF("TN_AP_PREG_COUNT", n || litter());
        setF("TN_AP_PREG_HOLD", undefined);
        setF("TN_AP_TOLD", undefined);
        dbg("Anno conceived (" + count() + ").");
    }
    function clearPreg() {
        ["TN_AP_PREG_START", "TN_AP_PREG_TERM", "TN_AP_PREG_COUNT", "TN_AP_PREG_HOLD", "TN_AP_TOLD"].forEach(function (k) { setF(k, undefined); });
    }

    // One roll per act: a scene can call loadInCunt more than once for the same finish.
    function creampie(from, why) {
        try {
            if (!canConceive()) return false;
            if (!from || from !== window.pc) return false;
            if (!P(function () { return pc.hasCock(); }, false)) return false;
            var t = now();
            if (f("TN_AP_ROLL_TS") !== undefined && num("TN_AP_ROLL_TS") === t) return false;
            setF("TN_AP_ROLL_TS", t);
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

    function addToNursery(n, girls, born) {
        var added = false;
        P(function () {
            var cm = gameModule(MOD_CHILDREN), cl = gameModule(MOD_CHILD);
            if (!(cm && cm.kd && cl && cl.U && typeof cl.U.NewChild === "function")) return;
            var race = (window.GLOBAL && GLOBAL.TYPE_CANINE !== undefined) ? GLOBAL.TYPE_CANINE : 0;
            // One nursery entry for the girls and one for the boys, the way the game does litters.
            [[girls, 0, 100], [n - girls, 100, 0]].forEach(function (g) {
                if (g[0] <= 0) return;
                var c = cl.U.NewChild(race, 1, g[0], g[1], g[2], 0, 0);
                c.BornTimestamp = born;
                P(function () { c.originalRace = c.hybridizeRace(c.originalRace, pc.originalRace, true); });
                P(function () { c.furColor = huskar() ? "white" : anno.furColor; });
                P(function () { if (anno.eyeColor) c.eyeColor = anno.eyeColor; });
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
        var born = held() ? now() : Math.min(now(), num("TN_AP_PREG_START") + term());
        setF("TN_AP_PUPS", pups() + n);
        setF("TN_AP_DAUGHTERS", num("TN_AP_DAUGHTERS") + girls);
        setF("TN_AP_SONS", num("TN_AP_SONS") + (n - girls));
        setF("TN_AP_LAST_BIRTH", born);
        setF("TN_AP_LAST_COUNT", n);
        setF("TN_AP_LAST_GIRLS", girls);
        setF("TN_AP_BIRTH_NEWS", 1);
        clearPreg();
        addToNursery(n, girls, born);
        track("pregnancy/anno sired", n);
        track("pregnancy/total sired", n);
        track("pregnancy/total day care", n);
        P(function () { AddLogEvent("Anno has given birth to your " + numWord(n) + " pups at the Steele Tech nursery on Tavros! She’ll tell you all about it next time you see her.", "good"); });
        dbg("Anno gave birth to " + n + ".");
    }

    function tick() {
        try {
            if (!on() || !pregnant() || held()) return;
            if (P(function () { return inCombat(); }, false)) return;
            if (now() >= num("TN_AP_PREG_START") + term()) giveBirth();
        } catch (err) {}
    }

    /* ---------- Steele carries (the game's own ausar pregnancy) ---------- */
    function steeleOn() { return on() && settings.steele && agreed() && !paused(); }
    function pcCarrying() {
        return P(function () {
            if (f("TN_AP_PC_PREG") === undefined) return false;
            var pd = pc.pregnancyData || [];
            for (var i = 0; i < pd.length; i++) if (pd[i] && pd[i].pregnancyType === "AusarPregnancy") return true;
            return false;
        }, false);
    }
    function ausarSlots() {
        return P(function () {
            var out = [], pd = pc.pregnancyData || [];
            for (var i = 0; i < pd.length; i++) if (pd[i] && pd[i].pregnancyType === "AusarPregnancy") out.push(i);
            return out;
        }, []);
    }
    // Anno's own impregnationType is "" in the game (she never had a cock), so her loads do
    // nothing. While she has her dick and you're trying, her load counts as an ausar's.
    function pcLoadFromAnno(orig, self, args) {
        var from = args[0];
        if (!from || from !== window.anno || !steeleOn() || !annoDick()) return orig.apply(self, args);
        var before = ausarSlots().length, old = from.impregnationType, r;
        try {
            from.impregnationType = "AusarPregnancy";
            r = orig.apply(self, args);
        } finally {
            from.impregnationType = old;
        }
        if (ausarSlots().length > before) {
            setF("TN_AP_PC_PREG", 1);
            dbg("Steele conceived Anno's pups.");
        }
        return r;
    }

    /* ---------- Text ---------- */
    function pupsTalkText() {
        return para(
            "You lean against the edge of Anno’s desk and ask her, a little more carefully than you meant to, whether she’s ever thought about pups. Hers. Yours. <i>Yours together.</i>",
            "Anno’s ears shoot straight up. She opens her mouth, closes it again, and then laughs, a little too loud. " + say("Wow, okay, Boss, warn a girl.") + " But her tail has started wagging behind her chair, and she can’t seem to stop it. " + say("Wait. You’re serious. You mean, like, </i>pups<i> pups. Ours."),
            "When you nod, she lets out a long breath and spins her chair to face you properly. " + say("I mean... yeah. I’ve thought about it. Who hasn’t? My dad’s been dropping hints since I graduated. ‘The house is so quiet, Anno.’ ‘Your cousin Rhea just had her third, Anno.’ Like I’m gonna pop out grandpups so he has someone new to throw a charity ball for.") + " She grins. " + say("He would, too. He’d throw them a ball every year."),
            say("Here’s the thing, though. I’m on Sterilex. Have been since school. No heat, no pups, remember?") + " She taps her own belly. " + say("If I come off it, my heats come back, and ausar heats are... a lot. Like, a </i>lot<i> a lot. You’d be on call, " + boss() + ". Frequently."),
            say("And I’m not quitting. I like my job, and I like this ship, and I like you.") + " She ticks it off on her fingers. " + say("But Steele Tech has that nursery on Tavros, right? I’ve read the specs. It’s honestly better than the creche I grew up in. The pups could stay there with the staff, and we could visit every time we dock. And I’d go there for the birth. No way I’m having a litter in the middle of a warp jump."),
            "Then something occurs to her, and she snorts. " + say("Oh, stars. Syri would be an aunt. </i>Auntie Syri.<i> She’d pretend to hate it for about a week and then teach them all to shoot."),
            "Anno’s voice goes quieter, and she reaches out to take your hand. " + say("So... you’re really asking? Because if you’re sure, I’ll skip my next dose.")
        );
    }
    function yesText() {
        return para(
            "You squeeze her hand and tell her yes.",
            "Anno lets out a delighted yip and launches herself out of the chair, nearly bowling you over as she wraps you up in a hug. Her tail is going so hard it thumps against the desk. " + say("Okay. Okay! No more Sterilex. Give it a few days to clear out of my system and then...") + " She waggles her eyebrows at you. " + say("Then you’re gonna be busy."),
            "She pulls back just far enough to kiss you, and then her scientist brain catches up. " + say("I’ll run a test in the lab every week, so I’ll know before you do. Don’t ask me every morning, okay? I’ll tell you. Promise.")
        );
    }
    function notYetText() {
        return para(
            "You tell her you need a little more time to think about it.",
            "Anno nods, and if she’s disappointed, she hides it well behind a smile. " + say("Hey, no rush. It’s a big question. I’m not going anywhere.") + " She bumps your shoulder with hers. " + say("Ask me again whenever you’re ready. I’ll still be here, still on my Sterilex, still very much into you.")
        );
    }
    function announceText() {
        var n = count();
        return para(
            "Anno is practically vibrating when you find her, her ears pinned straight up and her tail a white blur behind her. Before you can say a word she grabs you by both arms. " + say("Boss! Boss. Okay. Don’t freak out. Actually, no, you can freak out. I did."),
            "She holds up a scanner, its screen glowing with a readout you can’t make much sense of. " + say("I ran the test this morning. Then I ran it four more times, because I’m a scientist.") + " Her voice cracks. " + say("Positive. About two weeks along."),
            say("And there are " + numWord(n) + " heartbeats.") + " She laughs, half a sob and half a giggle, and buries her face in your shoulder. " + say("" + (n >= 4 ? "Four! Four, " + boss() + "! I’m gonna be enormous." : n === 3 ? "Three. A real ausar litter. Dad’s going to cry." : "Twins. Just like me and Syri. Stars help us.") + "")
        );
    }
    function birthNewsText() {
        var n = num("TN_AP_LAST_COUNT") || 2, girls = num("TN_AP_LAST_GIRLS"), boys = n - girls;
        var who = (girls ? numWord(girls) + (girls === 1 ? " girl" : " girls") : "") + (girls && boys ? " and " : "") + (boys ? numWord(boys) + (boys === 1 ? " boy" : " boys") : "");
        return para(
            "Anno is back aboard, looking tired, very proud and a good deal slimmer around the middle. She waves you over before you’ve taken two steps. " + say("You missed it! It’s fine, it was quick, and the nursery staff were amazing. Look, look.") + " She shoves her codex at you, and it’s full of pictures: " + who + ", tiny and pink-nosed and fuzzy, all ears and tiny white-tipped tails, curled up together under a heat lamp.",
            say("They’re at the nursery on Tavros. They’ve got the whole team doting on them.") + " She scrolls to another picture, and another. " + say("I already sent these to my folks. Dad called me crying. Mom asked about schools.") + " She grins up at you. " + say("Come see them when we’re docked, okay? They should get to meet their other parent.")
        );
    }
    function bellyLine() {
        if (!told() || progress() < 0.33) return "";
        var p = progress(), n = count();
        if (p < 0.6) return "Anno’s belly has begun to round out under her uniform, a soft swell she keeps resting a hand on without noticing. When she catches you looking, she grins and pats it. " + say("Yep. Still in there. All " + numWord(n) + " of them.");
        if (p < 0.85) return "Anno is heavily pregnant now, her belly round and full with your litter, and her uniform has given up all pretense of fitting. " + say("I had to let it out </i>again<i>,") + " she complains, not sounding sorry at all.";
        return "Anno is very close to term, her belly huge and taut, and you can see the pups shifting when she sits down. " + say("Any day now. I’ve got a shuttle on standby for Tavros. If I start howling, that’s my cue.");
    }
    function pupsText() {
        var n = pups(), age = sinceBirth(), girls = num("TN_AP_DAUGHTERS"), boys = num("TN_AP_SONS");
        var names = (girls ? girls + (girls === 1 ? " daughter" : " daughters") : "") + (girls && boys ? " and " : "") + (boys ? boys + (boys === 1 ? " son" : " sons") : "");
        var stage;
        if (age < 60 * DAY) stage = "The newest ones are still tiny, Anno says, all ears and paws, and they sleep in one big fuzzy pile. She shows you a video of one of them yawning so wide it falls over.";
        else if (age < 365 * DAY) stage = "They’re crawling now, Anno tells you, and the nursery staff have already had to pup-proof the play room twice. She shows you a clip of one chasing its own tail with deadly seriousness.";
        else stage = "They’re walking and yapping, and the nursery sends Anno a little report every week. She reads you the latest one, beaming: one of them took apart a toy just to see how it worked.";
        return para(
            "You have " + n + " " + (n === 1 ? "pup" : "pups") + " with Anno: " + names + ", growing up in the Steele Tech nursery on Tavros.",
            stage,
            say("They’ve got your " + (P(function () { return pc.hasHair(); }, true) ? "hair" : "look") + " around the eyes,") + " she says softly. " + say("I can’t believe we made them.")
        );
    }

    /* ---------- Menus ---------- */
    function showAnno() { P(function () { anno.showAll(); }); }
    function scene(text, back) {
        clearMenu();
        clearOutput();
        showAnno();
        P(function () { author("TN"); });
        output(text);
        addButton(0, "Next", back);
    }
    function pupsTalk(back) {
        clearMenu();
        clearOutput();
        showAnno();
        P(function () { author("TN"); });
        P(function () { processTime(10 + rnd(5)); });
        output(pupsTalkText());
        addButton(0, "Yes, Let’s", function () {
            setF("TN_AP_OK", 1);
            setF("TN_AP_PAUSED", undefined);
            scene(yesText(), back);
        }, "Yes, Let’s", "Tell her you want pups with her. She’ll stop taking her Sterilex.");
        addButton(1, "Not Yet", function () { scene(notYetText(), back); }, "Not Yet", "Tell her you need more time. You can ask again whenever you like.");
    }
    function familyMenu(back) {
        clearMenu();
        clearOutput();
        showAnno();
        P(function () { author("TN"); });
        var lines = [];
        if (told()) {
            var p = progress();
            lines.push("Anno is " + (p < 0.33 ? "in her first trimester" : p < 0.66 ? "in her second trimester" : "in her third trimester") + " with your " + numWord(count()) + " pups, and she is insufferably smug about it. " + say("Eating for " + numWord(count() + 1) + ", " + boss() + ". Hand over the snacks."));
        } else if (paused()) {
            lines.push("You talk about the pups you might have someday. For now Anno is back on her Sterilex, as you agreed. " + say("Whenever you’re ready, " + boss() + ",") + " she says.");
        } else {
            lines.push("You talk about the pups you’re hoping for. Anno stopped taking her Sterilex " + (pups() ? "again after the last litter" : "the morning after you decided") + ". " + say("Science says these things take time,") + " she says, then grins. " + say("Science also says practice helps."));
        }
        if (pcCarrying()) lines.push("She can’t keep her hands off your belly, either. " + say("I still can’t believe I did that,") + " she says, sounding very pleased with herself.");
        if (pups() || num("TN_AP_PC_PUPS")) lines.push("You have " + (pups() + num("TN_AP_PC_PUPS")) + " " + (pups() + num("TN_AP_PC_PUPS") === 1 ? "pup" : "pups") + " together at the Steele Tech nursery on Tavros.");
        output(para.apply(null, lines));
        var b = 0;
        if (pups()) addButton(b++, "The Pups", function () { scene(pupsText(), function () { familyMenu(back); }); }, "The Pups", "Ask Anno how your pups are doing.");
        if (!pregnant()) {
            if (paused()) addButton(b++, "Try Again", function () {
                setF("TN_AP_PAUSED", undefined);
                scene(para("You tell Anno you’d like to try for pups again.", "Her ears perk up. " + say("Then I’m skipping my Sterilex tomorrow.") + " She leans in and kisses you, slow and warm, and her tail won’t stop wagging. " + say("Get ready, " + boss() + ".")), function () { familyMenu(back); });
            }, "Try Again", "She stops taking her Sterilex again.");
            else addButton(b++, "Take a Break", function () {
                setF("TN_AP_PAUSED", 1);
                scene(para("You tell Anno you’d like to wait a while before trying for " + (pups() ? "another litter" : "pups") + ".", "She nods. " + say("Sure thing. I’ll start my Sterilex again in the morning.") + " She bumps her nose against yours. " + say("Doesn’t mean we have to stop practicing, though.")), function () { familyMenu(back); });
            }, "Take a Break", "Ask her to go back on her Sterilex for now.");
        }
        addButton(14, "Back", back);
    }
    // The news she has to tell you, once: shown in her crew menu the next time you open it.
    function news() {
        if (!on()) return "";
        if (num("TN_AP_BIRTH_NEWS") === 1) { setF("TN_AP_BIRTH_NEWS", undefined); return birthNewsText(); }
        if (knows() && !told()) { setF("TN_AP_TOLD", 1); return announceText(); }
        return "";
    }
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) if (!P(function () { return window.hasButton(SLOTS[i]); }, false)) return SLOTS[i];
        return -1;
    }
    // The game's crew menu (annoFollowerMenu) doesn't clear the text, so give it a fresh line first.
    function backToCrew() {
        clearOutput();
        showAnno();
        output("Anno flops back down on the edge of her bed and smiles up at you. " + say("Anything else, " + boss() + "?"));
        P(function () { window.annoFollowerMenu(); });
    }
    function addCrewButton() {
        if (!on() || !sexedAnno()) return;
        var slot = firstFree();
        if (slot < 0) return;
        if (!agreed()) addButton(slot, "Pups?", function () { pupsTalk(backToCrew); }, "Pups?", "Ask Anno whether she’d ever want pups. With you.");
        else addButton(slot, "Family", function () { familyMenu(backToCrew); }, "Family", told() ? "Talk with Anno about the litter." : pups() ? "Talk with Anno about your pups." : "Talk with Anno about the pups you’re hoping for.");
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
    // Anno's crew menu: the game adds "Sex" (tooltip "Have some sexy fun with Anno.") and ends
    // with Back in slot 14. Once Back is in, the other mods' buttons are in too, so ours takes
    // the first free slot from 7 to 10, and her news goes under the menu text.
    var inCrewMenu = false;
    function hookGlobals() {
        wrap(window, "clearMenu", function (orig) {
            return function () { inCrewMenu = false; return orig.apply(this, arguments); };
        });
        wrap(window, "addButton", function (orig) {
            return function (slot, label, fn, ttH, ttB) {
                var r = orig.apply(this, arguments);
                if (label === "Sex" && typeof ttB === "string" && ttB === "Have some sexy fun with Anno.") inCrewMenu = true;
                else if (inCrewMenu && slot === 14 && label === "Back") {
                    inCrewMenu = false;
                    P(function () {
                        if (!on()) return;
                        var t = news();
                        var b = bellyLine();
                        if (t) output("\n\n" + t);
                        else if (b) output("\n\n" + b);
                        addCrewButton();
                    });
                }
                return r;
            };
        });
        // The game's ausar birth and its Codex log call the father "that one ausar".
        wrap(window, "AddLogEvent", function (orig) {
            return function (text) {
                var args = Array.prototype.slice.call(arguments);
                if (typeof text === "string" && f("TN_AP_PC_PREG") !== undefined && text.indexOf("that one ausar") >= 0) args[0] = text.split("that one ausar").join("Anno");
                return orig.apply(this, args);
            };
        });
    }
    function hookChars() {
        var a = P(function () { return window.anno; }, null);
        if (a && typeof a.loadInCunt === "function") {
            wrap(a, "loadInCunt", function (orig) {
                return function (from) {
                    P(function () { creampie(from, "loadInCunt"); });
                    return orig.apply(this, arguments);
                };
            });
        }
        var p = P(function () { return window.pc; }, null);
        if (p && typeof p.loadInCunt === "function") {
            wrap(p, "loadInCunt", function (orig) {
                return function () { return pcLoadFromAnno(orig, this, arguments); };
            });
        }
    }
    // Steele's litter by Anno: the game's birth clears pregnancyData; count the pups then.
    var lastPcPups = -1;
    function watchPc() {
        if (f("TN_AP_PC_PREG") === undefined) { lastPcPups = -1; return; }
        var slots = ausarSlots();
        if (slots.length) {
            lastPcPups = P(function () { return slots.reduce(function (s, i) { return s + (pc.pregnancyData[i].pregnancyQuantity || 0); }, 0); }, 0);
            return;
        }
        if (lastPcPups > 0) setF("TN_AP_PC_PUPS", num("TN_AP_PC_PUPS") + lastPcPups);
        setF("TN_AP_PC_PREG", undefined);
        lastPcPups = -1;
    }

    /* ---------- Pregnancy list (Pregnancy_v2.9.js) ---------- */
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "tn-anno-pups",
        list: function () {
            if (!on() || !pregnant()) return [];
            return [{
                id: "Anno",
                label: "Anno",
                type: "Anno (your " + numWord(count()) + " pups)",
                quantity: count(),
                total: term(),
                left: Math.max(0, term() - elapsed()),
                paused: held(),
                advance: function (m) {
                    setF("TN_AP_PREG_START", num("TN_AP_PREG_START") - Math.max(0, Number(m) || 0));
                    tick();
                },
                birth: function () { giveBirth(); },
                setPaused: function (yes) {
                    if (yes && !held()) setF("TN_AP_PREG_HOLD", now());
                    else if (!yes && held()) { setF("TN_AP_PREG_START", num("TN_AP_PREG_START") + (now() - num("TN_AP_PREG_HOLD"))); setF("TN_AP_PREG_HOLD", undefined); }
                },
                clear: function () { clearPreg(); }
            }];
        }
    });

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see how Anno is doing.";
        var L = [];
        L.push("Once you’ve slept with Anno, ask her Pups? in her crew menu on your ship. If she agrees, she comes off her Sterilex and can get pregnant when your cock finishes in her pussy (Suck & Fuck, her Walkies knot ending, the Syri, Shekka and Anno & Bianca threesomes). Her pups are born at the Steele Tech nursery on Tavros.");
        L.push("<b>Agreed to pups:</b> " + (agreed() ? (paused() ? "Yes, taking a break (back on Sterilex)" : "Yes, off her Sterilex") : "Not yet"));
        L.push("<b>Anno pregnant:</b> " + (pregnant() ? "Yes, day " + pregDay() + " of " + Math.round(term() / DAY) + ", " + numWord(count()) + " pups" + (held() ? " (paused)" : "") + (told() ? "" : " (she hasn’t told you yet)") : "No"));
        L.push("<b>Pups with Anno:</b> " + pups() + (num("TN_AP_PC_PUPS") ? " (and " + num("TN_AP_PC_PUPS") + " you carried)" : ""));
        L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for her next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Steele carries:</b> " + (settings.steele ? "On" : "Off") + " (with Anno’s Dick, her loads in your pussy can get you pregnant once she’s agreed; the game’s own ausar pregnancy)<button data-mod-act=\"steele\">" + (settings.steele ? "Turn Off" : "Turn On") + "</button>" + (pcCarrying() ? " You’re carrying her pups now." : ""));
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: She Agrees</button><button data-mod-act=\"conceive\">Make Her Pregnant</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Birth Now</button>");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Anno can have Steele’s pups once she agrees to come off her Sterilex, and with Anno’s Dick she can get Steele pregnant too. Off = no new pregnancies and no Pups?/Family buttons; a pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (act === "steele") { settings.steele = !settings.steele; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_AP_OK", 1); setF("TN_AP_PAUSED", undefined); }
                if (act === "conceive" && !pregnant()) conceive();
                if (act === "skip" && pregnant()) setF("TN_AP_PREG_START", num("TN_AP_PREG_START") - 14 * DAY);
                if (act === "birth" && pregnant()) giveBirth();
                return true;
            }
        });
        return true;
    }

    window.tnAnnoPups = {
        pregnant: function () { return on() && pregnant(); },
        told: function () { return on() && told(); },
        progress: function () { return on() ? progress() : 0; },
        pups: pups,
        pcCarrying: pcCarrying,
        creampie: creampie,
        settings: settings,
        _test: { conceive: conceive, giveBirth: giveBirth, tick: tick, news: news, pupsTalk: pupsTalk, familyMenu: familyMenu, bellyLine: bellyLine, hookGlobals: hookGlobals, hookChars: hookChars, watchPc: watchPc, pageHtml: pageHtml }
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
