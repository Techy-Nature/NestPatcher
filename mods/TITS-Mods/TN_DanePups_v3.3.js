/* TN Dane's Pups for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Needs TN_DaneCrew_v2.8.mod (Dane on your crew).

   In the game Dane's loads land in Steele but can never take (he has no pregnancy type). This
   mod gives him a reason (he's been on Sterilex since his harem days) and a way off it.
   Steele carries; Dane doesn't.

   - Pups? in Dane's crew Talk menu (slot 11). He talks about his old harem's "no kits until we
     settle down" rule and his Sterilex. Let's Try: he stops taking it, and from the next day his
     loads in your pussy can get you pregnant. Not Yet: ask again any time.
   - Any scene where Dane finishes in your pussy (his crew Sex scenes and the game's own Zheng Shi
     scenes, all through the game's pc.loadInCunt(dane)) rolls 20% + 15% per point of your
     fertility, up to 85%, one roll per act, none while you're on birth control or already
     carrying his pups. A hit is the game's own ausar pregnancy (your belly, the game's birth, its
     nursery), so it stays a normal pregnancy if this mod is removed. The game's text calls the
     father "that one ausar"; while you carry Dane's pups this mod says Dane.
   - Pups (same slot once he's agreed): how he's taking it, the pups you've had together, Back on
     Sterilex / Off Sterilex.
   - His crew greeting gets a line about your belly while you carry his pups (once you're two
     weeks along, or a fifth of the way if your pregnancies run fast), and he reacts once when they're born.
   - Settings: Options > TN Mod Settings (Android Mods) > "Dane’s Pups": status and test buttons.
     Switched off: no new pregnancies and no Pups button; a pregnancy under way carries on as
     the game's own.
   - Save-load: the game gives each loaded character its own copy of its functions, so this mod
     wraps the live Steele's loadInCunt and checks again every second.
   Flags (saved with the game): TN_DP_ASKED, TN_DP_ON (1 off Sterilex, 2 back on), TN_DP_DAY,
   TN_DP_ROLL_TS, TN_DP_PC_PREG, TN_DP_PC_SLOT, TN_DP_PC_COUNT, TN_DP_PC_START, TN_DP_PC_INC0,
   TN_DP_PC_TOLD, TN_DP_PC_PUPS, TN_DP_PC_NEWS, TN_DP_LITTERS. */
(function () {
    "use strict";
    if (window.tnDanePups) return;

    var MOD_ID = "TN_DanePups";
    var NAME = "Dane’s Pups";
    var MARK = "__tnDanePups";
    var DAY = 1440;
    var TALK_SLOT = 11;
    // Webpack module in main.js (0.9.169): 5262 = PregnancyManager (f).
    var MOD_PREG = 5262;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [DanePups] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[DanePups] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags && !!window.dane && !!window.pc; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function today() { return P(function () { return window.days; }, 0); }
    function rnd(list) { return list[P(function () { return rand(list.length); }, Math.floor(Math.random() * list.length))]; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n); }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function pcCunt() { return P(function () { return pc.hasVagina(); }, false); }
    function crew() { return P(function () { return flags.TN_DANE_CREW === 1; }, false); }
    function show() { P(function () { clearOutput(); dane.showAll(); author("Claude"); return true; }); }
    function next(fn, tip) { clearMenu(); addButton(0, "Next", fn, "Next", tip || "Talk about something else."); }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-dane-pups-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { gameModules[id] = req(id); } catch (err) { return null; }
        return gameModules[id];
    }

    /* ---------- Where things stand ---------- */
    function asked() { return f("TN_DP_ASKED") !== undefined; }
    function side() { return num("TN_DP_ON"); }              // 0 never, 1 off Sterilex, 2 back on
    function agreed() { return side() > 0; }
    function ready() { return on() && side() === 1 && today() > num("TN_DP_DAY"); }
    function pcPups() { return num("TN_DP_PC_PUPS"); }

    /* ---------- Steele carries (the game's own ausar pregnancy) ---------- */
    function ausarSlots() {
        return P(function () {
            var out = [], pd = pc.pregnancyData || [];
            for (var i = 0; i < pd.length; i++) if (pd[i] && pd[i].pregnancyType === "AusarPregnancy") out.push(i);
            return out;
        }, []);
    }
    function pcCarrying() {
        if (f("TN_DP_PC_PREG") === undefined) return false;
        var s = num("TN_DP_PC_SLOT");
        return P(function () { return pc.pregnancyData[s].pregnancyType === "AusarPregnancy"; }, false);
    }
    function ausarHandler() {
        return P(function () { return gameModule(MOD_PREG).f.findHandler("AusarPregnancy"); }, null);
    }
    function elapsed() { return pcCarrying() ? Math.max(0, now() - num("TN_DP_PC_START")) : 0; }
    function progress() {
        if (!pcCarrying()) return 0;
        var inc0 = num("TN_DP_PC_INC0");
        var left = P(function () { return pc.pregnancyData[num("TN_DP_PC_SLOT")].pregnancyIncubation; }, 0);
        if (!(inc0 > 0)) return 0;
        return Math.max(0, Math.min(1, 1 - left / inc0));
    }
    function knows() { return pcCarrying() && (elapsed() >= 14 * DAY || progress() >= 0.2); }
    function litterNow() { return P(function () { return pc.pregnancyData[num("TN_DP_PC_SLOT")].pregnancyQuantity || 0; }, 0); }

    function markSlot(slot) {
        setF("TN_DP_PC_PREG", 1);
        setF("TN_DP_PC_SLOT", slot);
        setF("TN_DP_PC_START", now());
        setF("TN_DP_PC_COUNT", P(function () { return pc.pregnancyData[slot].pregnancyQuantity || 0; }, 0));
        setF("TN_DP_PC_INC0", P(function () { return pc.pregnancyData[slot].pregnancyIncubation || 0; }, 0));
        setF("TN_DP_PC_TOLD", undefined);
        dbg("Steele conceived Dane's pups (slot " + slot + ", " + num("TN_DP_PC_COUNT") + ").");
    }
    // Run the game's own loadInCunt with Dane's load counting as an ausar's, and the game's
    // handler skipping its own roll (this mod already rolled).
    function impregnate(orig, self, args) {
        var from = args[0];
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
            if (before.indexOf(after[i]) < 0) { markSlot(after[i]); break; }
        }
        return r;
    }
    function pcLoadFromDane(orig, self, args) {
        var from = args[0];
        if (!from || from !== window.dane || !ready() || pcCarrying()) return orig.apply(self, args);
        var hit = false;
        P(function () {
            var t = now();
            if (f("TN_DP_ROLL_TS") !== undefined && num("TN_DP_ROLL_TS") === t) return;
            setF("TN_DP_ROLL_TS", t);
            var fert = Number(pc.fertility()) || 0;
            if (fert <= 0) { dbg("Steele can't conceive right now (fertility 0)."); return; }
            var chance = Math.min(0.85, 0.2 + 0.15 * fert);
            hit = Math.random() < chance;
            dbg("Steele roll: " + Math.round(chance * 100) + "% -> " + (hit ? "yes" : "no"));
        });
        if (!hit) return orig.apply(self, args);
        return impregnate(orig, self, args);
    }
    // Test button: a pregnancy by Dane right now, in the first free womb.
    function forcePregnant() {
        if (!on() || pcCarrying()) return false;
        var slot = P(function () {
            var n = pc.vaginaTotal();
            for (var i = 0; i < n; i++) if (!pc.isPregnant(i)) return i;
            return -1;
        }, -1);
        if (slot < 0) return false;
        var orig = P(function () {
            var fn = pc.loadInCunt;
            for (var i = 0; fn && fn[MARK] && i < 50; i++) fn = fn.__tnOriginal;
            return fn;
        }, null);
        if (typeof orig !== "function") return false;
        var oldFert = pc.fertilityRaw;
        try {
            if (!(Number(pc.fertility()) > 0)) pc.fertilityRaw = Math.max(1, Number(pc.fertilityRaw) || 0);
            impregnate(orig, pc, [dane, slot]);
        } finally { pc.fertilityRaw = oldFert; }
        return pcCarrying();
    }
    // The game's birth clears that slot; count the pups then.
    function watchPc() {
        if (f("TN_DP_PC_PREG") === undefined || !window.pc || !pc.pregnancyData) return;
        if (pcCarrying()) {
            var q0 = litterNow();
            if (q0 > 0) setF("TN_DP_PC_COUNT", q0);
            return;
        }
        var n = num("TN_DP_PC_COUNT");
        if (n > 0) {
            setF("TN_DP_PC_PUPS", pcPups() + n);
            setF("TN_DP_PC_NEWS", n);
            setF("TN_DP_LITTERS", num("TN_DP_LITTERS") + 1);
        }
        ["TN_DP_PC_PREG", "TN_DP_PC_SLOT", "TN_DP_PC_COUNT", "TN_DP_PC_START", "TN_DP_PC_INC0", "TN_DP_PC_TOLD"].forEach(function (k) { setF(k, undefined); });
    }

    /* ---------- Text ---------- */
    function bellyLine() {
        if (!knows()) return "";
        var p = progress();
        if (p < 0.33) return "Dane’s eyes keep drifting to your middle, where there’s nothing to see yet. When he catches you catching him, he scowls and pretends he was looking at your gear. His tail gives him away, wagging hard enough to thump the bulkhead.";
        if (p < 0.6) return "Dane rests one of his lower hands on the swell of your belly before he says anything else, like he’s checking a weapon’s still loaded. " + q("Still in there. Good.");
        if (p < 0.85) return "Dane has started hovering. He’ll deny it, but he takes anything heavier than a mug out of your hands before you can lift it, and he’s rearranged the galley so you never have to reach. " + q("Don’t look at me like that, boss. Bodyguard’s job.");
        return "Dane looks at your huge, taut belly like it might go off at any moment. " + q("You feel anything, you tell me. Anything. I’ve got a medbay on speed dial and a pistol for anyone who gets between us and it.");
    }
    function toldText() {
        return para(
            "Dane is waiting for you with his arms crossed, all four of them, which is never a good sign. " + q("Codex pinged me. Something about ausar DNA in your bloodwork.") + " His crimson eyes drop to your stomach and stay there. " + q("That’s mine, isn’t it."),
            "It isn’t a question. Before you can answer, his tail is going like a fan and a grin splits his face, the kind he usually saves for a fight he knows he’s winning. " + q("Hah! Took one look at the odds and said ‘sure, boss, why not.’ And here we are.") + " He pulls you into a hug with his upper arms and very carefully keeps his lower hands on your hips, well away from your belly, like it might bruise.",
            q("Right. Rules. No more sparring with real hits. You need anything lifted, you call me. And if your cousin comes within a parsec of you, I’m putting them through a wall.") + " He pauses. " + q("More than I already was.")
        );
    }
    function birthText(n) {
        return para(
            "Dane meets you at the airlock, which he never does. He looks like he hasn’t slept, his white fur sticking out in tufts and his ponytail half undone. " + q("You okay? You look okay. Sit down anyway.") + " He steers you to the nearest bench with all four hands.",
            q("I went down to the nursery,") + " he says, and his voice does something you’ve never heard it do before. " + q(cap(numWord(n)) + (n === 1 ? " pup" : " pups") + ", Steele. White fur, every one. Little red eyes. ") + (n > 1 ? q("One of them’s got four arms, swear to the void. Already grabbing everything in reach with all of ‘em.") + " " : "") + q("Nurse said they’re healthy. Loud. Mean little biters."),
            "He scrubs a hand over his face, then another, then a third. " + q("I never thought I’d get this. Not after the harem walked. Thought I was done.") + " His tail thumps the bench. " + q("Thanks, boss. For real.")
        );
    }
    function pupsText() {
        var n = pcPups();
        if (!n) return "";
        return "You have " + n + " " + (n === 1 ? "pup" : "pups") + " with Dane, growing up in the Steele Tech nursery on Tavros. " + rnd([
            "He visits whenever you dock at Tavros and comes back with new bite marks on his fingers and a stupid grin.",
            "He keeps a picture of them taped inside his gun locker, where he thinks nobody will see it.",
            "He’s already teaching them to arm-wrestle. The nursery staff have asked him to stop. He hasn’t."
        ]);
    }

    /* ---------- Talk ---------- */
    function askTalk() {
        show();
        output(para(
            "You ask Dane if he’s ever thought about pups.",
            "He chokes on his whiskey. It takes two hands thumping his own chest and a third flapping in the air before he gets his breath back. " + q("Pups? Me?"),
            "He sets the glass down and actually thinks about it, which you weren’t expecting. " + q("Thought about it, sure. Back when I had the harem, we had a deal: no kits till we settled somewhere that wasn’t a merc contract. I’ve been on Sterilex since before I took your cousin’s money. Never came off it.") + " He snorts. " + q("Then the harem walked. Kind of a moot point after that."),
            "His crimson eyes settle on you, curious now. " + q("Why? You asking for real, boss?") + (pcCunt() ? "" : " He looks you up and down. " + q("‘Cause you’d need the right equipment first. Not that I’m complaining about what you’ve got."))
        ));
        setF("TN_DP_ASKED", 1);
        P(function () { processTime(10); return true; });
        clearMenu();
        addButton(0, "Let’s Try", letsTry, "Let’s Try", "Ask him to come off his Sterilex. You’d carry.");
        addButton(1, "Not Yet", notYet, "Not Yet", "Just curious. You can bring it up again any time.");
    }
    function letsTry() {
        show();
        output(para(
            "You tell him you’re asking for real.",
            "For a long moment Dane just looks at you. Then his tail starts going, and he clearly notices, and he clearly can’t stop it. " + q("Huh. Okay. Yeah.") + " He clears his throat. " + q("Yeah, boss. Let’s do it."),
            q("Sterilex takes a day to clear out. I’ll toss the rest of the pack tonight.") + " He leans in, grinning. " + q("And just so we’re clear, this doesn’t change who’s on top. You’re carrying. I’m doing the work.")
        ));
        setF("TN_DP_ON", 1);
        setF("TN_DP_DAY", today());
        next(window.tnDaneTalkMenu);
    }
    function notYet() {
        show();
        output(para(
            "You tell him you were just curious.",
            "Dane shrugs with all four shoulders. " + q("Fair enough. Offer’s open, boss. You change your mind, you know where I sleep.")
        ));
        next(window.tnDaneTalkMenu);
    }
    function pupsMenu() {
        show();
        var L = [];
        if (pcCarrying() && knows()) L.push("You ask Dane how he’s taking all this. He looks at your belly, then at you, then back at your belly. " + q("Taking it fine. Taking it great.") + " " + bellyLine());
        else if (pcCarrying()) L.push("You ask Dane how he’s holding up. " + q("Holding up fine,") + " he says, sniffing the air near you with a puzzled frown. " + q("You smell different, boss. Good different. Can’t place it."));
        else if (side() === 1 && !ready()) L.push("You ask Dane how it’s going. " + q("Tossed the Sterilex. Give it till tomorrow to clear out,") + " he says. " + q("Then it’s open season."));
        else if (side() === 1) L.push("You ask Dane how it’s going. He grins. " + q("Off the Sterilex and ready when you are, boss.") + (pcCunt() ? "" : " " + q("You’re the one missing a pussy, not me.")));
        else L.push("You ask Dane about pups again. " + q("I’m back on the Sterilex for now, like you asked,") + " he says. " + q("Say the word and I’ll toss it."));
        L.push(pupsText());
        output(para.apply(null, L));
        clearMenu();
        if (side() === 1) addButton(0, "Back on Sterilex", function () {
            setF("TN_DP_ON", 2);
            show();
            output(para("You ask Dane to go back on his Sterilex for a while.", "He nods. " + q("Sure thing, boss. Popping one tonight.") + (pcCarrying() ? " He glances at your belly. " + q("Bit late for this lot, mind.") : "")));
            next(pupsMenu, "Back to talking about pups.");
        }, "Back on Sterilex", "Ask him to start taking it again. No new pregnancies until you say otherwise.");
        else addButton(0, "Off Sterilex", function () {
            setF("TN_DP_ON", 1);
            setF("TN_DP_DAY", today());
            show();
            output(para("You tell Dane he can toss his Sterilex again.", "His tail thumps the bench. " + q("Done. Give it a day.")));
            next(pupsMenu, "Back to talking about pups.");
        }, "Off Sterilex", "Ask him to stop taking it again. He’s ready the next day.");
        addButton(14, "Back", window.tnDaneTalkMenu, "Back", "Talk about something else.");
    }
    function talkButton() {
        if (!on()) return;
        if (!agreed()) addButton(TALK_SLOT, "Pups?", askTalk, "Pups?", "Ask Dane if he’s ever thought about having pups.");
        else addButton(TALK_SLOT, "Pups", pupsMenu, "Pups", "Talk about your pups with Dane.");
    }

    /* ---------- Crew greeting ---------- */
    function greetingExtra() {
        if (!on()) return;
        var news = num("TN_DP_PC_NEWS");
        if (news > 0) {
            setF("TN_DP_PC_NEWS", undefined);
            output("\n\n" + birthText(news));
            return;
        }
        if (knows() && num("TN_DP_PC_TOLD") !== 1) {
            setF("TN_DP_PC_TOLD", 1);
            output("\n\n" + toldText());
            return;
        }
        var b = bellyLine();
        if (b) output("\n\n" + b);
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
    function hookGlobals() {
        wrap(window, "tnDaneTalkMenu", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                try { talkButton(); } catch (err) { dbg("talk button: " + err); }
                return r;
            };
        });
        wrap(window, "tnDaneCrewMenu", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                try { if (crew()) greetingExtra(); } catch (err) { dbg("greeting: " + err); }
                return r;
            };
        });
        // The game's ausar pregnancy calls the father "that one ausar". Syri's Family and Anno's
        // Pups do the same swap for their own pregnancies, so leave it to them when theirs is on.
        wrap(window, "AddLogEvent", function (orig) {
            return function (text) {
                var args = Array.prototype.slice.call(arguments);
                if (typeof text === "string" && text.indexOf("that one ausar") >= 0 && pcCarrying() && f("TN_SF_PC_PREG") === undefined && f("TN_AP_PC_PREG") === undefined) args[0] = text.split("that one ausar").join("Dane");
                return orig.apply(this, args);
            };
        });
    }
    function hookChars() {
        var p = P(function () { return window.pc; }, null);
        if (p && typeof p.loadInCunt === "function") {
            wrap(p, "loadInCunt", function (orig) {
                return function () { return pcLoadFromDane(orig, this, arguments); };
            });
        }
    }

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc || !window.dane) return "Load a save to see how things stand with Dane.";
        var L = [];
        L.push("With Dane on your crew (Dane Crew mod), ask him Pups? in his Talk menu. Let’s Try: he stops his Sterilex, and from the next day his loads in your pussy can get you pregnant (the game’s own ausar pregnancy, born at the Steele Tech nursery on Tavros). Steele carries; Dane doesn’t.");
        L.push("<b>Dane on your crew:</b> " + (crew() ? "Yes" : "No"));
        L.push("<b>Off Sterilex:</b> " + (side() === 1 ? (ready() ? "Yes" : "Yes, ready tomorrow") : side() === 2 ? "No, back on it" : "Not asked yet"));
        L.push("<b>Carrying his pups:</b> " + (pcCarrying() ? "Yes, " + numWord(litterNow() || num("TN_DP_PC_COUNT")) + ", " + Math.round(progress() * 100) + "% of the way" : "No"));
        L.push("<b>Pups with Dane:</b> " + pcPups());
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: Off Sterilex</button><button data-mod-act=\"conceive\">Make Steele Pregnant</button>");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Dane can come off his Sterilex and get Steele pregnant (the game’s own ausar pregnancy). Needs the Dane Crew mod. Off = no new pregnancies and no Pups button; a pregnancy under way carries on as the game’s own.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_DP_ASKED", 1); setF("TN_DP_ON", 1); setF("TN_DP_DAY", today() - 1); }
                if (act === "conceive") forcePregnant();
                return true;
            }
        });
        return true;
    }

    window.tnDanePups = {
        version: "3.3",
        pcCarrying: pcCarrying,
        ready: ready,
        progress: progress,
        knows: knows,
        pups: pcPups,
        _test: { askTalk: askTalk, pupsMenu: pupsMenu, watchPc: watchPc, hookGlobals: hookGlobals, hookChars: hookChars, forcePregnant: forcePregnant, pageHtml: pageHtml, bellyLine: bellyLine, register: register }
    };

    var tries = 0;
    function boot() {
        hookGlobals();
        hookChars();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { hookGlobals(); hookChars(); watchPc(); }, 1000);
    dbg("loaded");
})();
