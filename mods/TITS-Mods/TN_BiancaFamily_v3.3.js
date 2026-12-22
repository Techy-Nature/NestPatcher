/* TN Bianca's Family for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Needs Bianca Extras (TN_BiancaExtras_v3.0.mod + v3.2.js).

   Once Bianca is Steele's lover (the game's own BIANCA_LOVER flag, which Bianca Extras' Confess
   sets), she can have Steele's children.

   - Children? talk: at the bar (Bianca's booth menu, first free slot from 9 to 13) or at her
     apartment after dinner (slot 5). She talks about Dian, Caleb, Aiden and Cecily, remembers
     what you told her when she asked whether you wanted kids, and you decide together.
     "Yes, Let’s" = she stops taking her contraceptive. "Not Yet" = ask again any time.
   - Conception: only from Steele's own cock, only in scenes that finish inside her pussy:
     Missionary, Doggystyle, Cowgirl and Int. Doggy on your ship, Missionary and Foxxy-Style at
     her apartment, Double Dick, and the Anno/Kase threesomes when it's your cock in her. Chance
     is the same as Azra's Family: 20% + 15% per point of Steele's cum quality, up to 85%, and
     none at all if Steele is infertile, on Sterilex-style blanks, or in a hardlight taur/naga suit.
     15% chance of twins. One roll per act.
   - She's a doctor, so she knows about two weeks in, and tells you the next time you see her:
     at the bar, in the wild (Spend Time) or at her apartment. From a third of the way along, her
     belly shows in the bedroom scenes.
   - Birth: off-screen at term (120 days by default, change it on the settings page). A log
     line tells you, and she tells you the news the next time you meet. The kits live with her
     at her apartment (#156, Residential Deck, Tavros); she raises them herself, the way she
     raised Caleb, Aiden and Cecily. They count toward the game's "sired" pregnancy stats, but
     they aren't put in the Tavros nursery.
   - Family button (same places as Children?, once she's agreed): how she's doing, The Kits
     (once there are some), and Take a Break / Try Again (she goes back on, or off, her pills).
   - Pregnancy list mod (Pregnancy_v2.9.js) lists her pregnancy too, with pause and advance.
   - Settings: Options > TN Mod Settings (Android Mods) > "Bianca’s Family": status, pregnancy
     length, and test buttons. Switched off: no new pregnancies and no buttons. A pregnancy
     already under way isn't checked while it's off; if its due date passed meanwhile, she gives
     birth within a second of switching it back on.
   - After a birth she waits 30 days before she can conceive again.
   - Save-load: the game gives each loaded character its own copy of its functions, so this mod
     wraps the live Bianca's loadInCunt and checks again every second, the way PRs 165 to 168 do.
   Flags (saved with the game): TN_BF_OK, TN_BF_PAUSED, TN_BF_PREG_START, TN_BF_PREG_TERM,
   TN_BF_PREG_COUNT, TN_BF_PREG_HOLD, TN_BF_TOLD, TN_BF_KIDS, TN_BF_DAUGHTERS, TN_BF_SONS,
   TN_BF_LAST_BIRTH, TN_BF_LAST_COUNT, TN_BF_BIRTH_NEWS, TN_BF_ROLL_TS. */
(function () {
    "use strict";
    if (window.tnBiancaFamily) return;

    var MOD_ID = "TN_BiancaFamily";
    var NAME = "Bianca’s Family";
    var MARK = "__tnBiancaFamily";
    var DAY = 1440;
    var STORE = "tn.biancaFamily.v1";
    var TERMS = [60, 90, 120, 180, 270];
    // Bianca Extras scenes that end with Steele's cock inside her pussy.
    var SCENES = ["ship_missionary", "ship_doggy", "ship_cowgirl", "ship_intdoggy", "apt_missionary", "apt_foxxy"];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [BiancaFamily] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BiancaFamily] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function bxOn() { return P(function () { return !!window.tnBiancaExtras && (typeof window.tnBiancaExtrasEnabled !== "function" || window.tnBiancaExtrasEnabled()); }, false); }
    function on() { return modOn() && bxOn() && !!window.flags; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function lover() { return num("BIANCA_LOVER") === 1 || P(function () { return bianca.isLover(); }, false); }
    function C() { return window.tnBiancaC || {}; }
    function cTest(name) { return P(function () { return !!C()[name](); }, false); }

    /* ---------- Settings (this device) ---------- */
    var settings = { termDays: 120 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (TERMS.indexOf(Number(raw.termDays)) >= 0) settings.termDays = Number(raw.termDays);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Pregnancy state ---------- */
    function agreed() { return num("TN_BF_OK") === 1; }
    function paused() { return num("TN_BF_PAUSED") === 1; }
    function pregnant() { return f("TN_BF_PREG_START") !== undefined; }
    function term() { return num("TN_BF_PREG_TERM") || settings.termDays * DAY; }
    function held() { return f("TN_BF_PREG_HOLD") !== undefined; }
    function clock() { return held() ? num("TN_BF_PREG_HOLD") : now(); }
    function elapsed() { return pregnant() ? Math.max(0, clock() - num("TN_BF_PREG_START")) : 0; }
    function progress() { return pregnant() ? Math.min(1, elapsed() / term()) : 0; }
    function pregDay() { return pregnant() ? Math.floor(elapsed() / DAY) + 1 : 0; }
    function knows() { return pregnant() && elapsed() >= 14 * DAY; }
    function told() { return pregnant() && num("TN_BF_TOLD") === 1; }
    function count() { return num("TN_BF_PREG_COUNT") || 1; }
    function kids() { return num("TN_BF_KIDS"); }
    function kitWord(n) { return n === 1 ? "kit" : (n === 2 ? "twins" : "kits"); }
    function sinceBirth() { return f("TN_BF_LAST_BIRTH") === undefined ? Infinity : now() - num("TN_BF_LAST_BIRTH"); }
    function canConceive() { return on() && lover() && agreed() && !paused() && !pregnant() && sinceBirth() >= 30 * DAY; }

    function conceive(n) {
        setF("TN_BF_PREG_START", now());
        setF("TN_BF_PREG_TERM", settings.termDays * DAY);
        setF("TN_BF_PREG_COUNT", n || (rnd(100) < 15 ? 2 : 1));
        setF("TN_BF_PREG_HOLD", undefined);
        setF("TN_BF_TOLD", undefined);
        dbg("Bianca conceived (" + count() + ").");
    }
    function clearPreg() {
        ["TN_BF_PREG_START", "TN_BF_PREG_TERM", "TN_BF_PREG_COUNT", "TN_BF_PREG_HOLD", "TN_BF_TOLD"].forEach(function (k) { setF(k, undefined); });
    }

    // One roll per act: scenes and loadInCunt can both fire for the same finish.
    function creampie(from, why) {
        try {
            if (!canConceive()) return false;
            if (!from || from !== window.pc) return false;
            if (!P(function () { return pc.hasCock(); }, false)) return false;
            var t = now();
            if (f("TN_BF_ROLL_TS") !== undefined && num("TN_BF_ROLL_TS") === t) return false;
            setF("TN_BF_ROLL_TS", t);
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

    function track(n) {
        try {
            var chunks = self.webpackChunktits_html, req = null;
            if (!chunks || typeof chunks.push !== "function") return;
            chunks.push([["tn-bianca-family-" + Date.now()], {}, function (r) { req = r; }]);
            var st = req && req(31317);
            if (st && st.s && typeof st.s.track === "function") {
                st.s.track("pregnancy/bianca sired", n);
                st.s.track("pregnancy/total sired", n);
            }
        } catch (err) { dbg("stat tracking failed: " + err); }
    }

    function giveBirth() {
        if (!pregnant()) return;
        var n = count(), girls = 0;
        for (var i = 0; i < n; i++) if (rnd(2) === 0) girls++;
        var born = held() ? now() : Math.min(now(), num("TN_BF_PREG_START") + term());
        setF("TN_BF_KIDS", kids() + n);
        setF("TN_BF_DAUGHTERS", num("TN_BF_DAUGHTERS") + girls);
        setF("TN_BF_SONS", num("TN_BF_SONS") + (n - girls));
        setF("TN_BF_LAST_BIRTH", born);
        setF("TN_BF_LAST_COUNT", n);
        setF("TN_BF_LAST_GIRLS", girls);
        setF("TN_BF_BIRTH_NEWS", 1);
        clearPreg();
        track(n);
        P(function () { AddLogEvent("Bianca has given birth to your " + (n === 1 ? (girls ? "daughter" : "son") : kitWord(n)) + " on Tavros! She’ll tell you all about it next time you see her.", "good"); });
        dbg("Bianca gave birth to " + n + ".");
    }

    function tick() {
        try {
            if (!on() || !pregnant() || held()) return;
            if (P(function () { return inCombat(); }, false)) return;
            if (now() >= num("TN_BF_PREG_START") + term()) giveBirth();
        } catch (err) {}
    }

    /* ---------- Text ---------- */
    function kidsAnswerLine() {
        switch (f("BIANCA_PC_KIDS_ANSWER")) {
            case 4: return say("You told me once that you already have children of your own,") + " she says. " + say("I remember thinking how lucky they were.");
            case 3: return say("When I asked you, all that time ago, whether you wanted children someday, you said yes,") + " she says. " + say("I’ve thought about that answer more than I should admit.");
            case 2: return say("When I asked you whether you wanted children, you said ‘later’,") + " she says, and smiles. " + say("Is it later now?");
            case 1: return say("When I asked you whether you wanted children, you weren’t sure,") + " she says. " + say("That was an honest answer. I liked you for it.");
            case 0: return say("You told me once that you couldn’t have children,") + " she says gently. " + say("If that’s changed, I’m glad. And if it hasn’t, I still want to hear what you’re thinking.");
            default: return "";
        }
    }
    function childrenTalkText() {
        return para(
            "You wait until the moment is quiet, and then you ask her, as simply as you can, whether she would ever want children again. With you.",
            "Bianca goes very still. Her tails stop moving. For a long moment she looks down at her hands, and you wonder if you’ve said something terrible.",
            "Then she lets out a slow breath. " + say("I wondered if you would ask,") + " she says. " + say("I didn’t know what I would say if you did."),
            kidsAnswerLine(),
            say("I had a family, [pc.name]. Dian, and Caleb, and Aiden, and my Cecily. I watched them take their first steps. I taught them their letters. And then they were gone, and for a very long time I believed that part of my life was over. That it </i>should<i> be over.") + " She presses a hand to her belly, the way she did when she first told you about them. " + say("I’ve been taking my contraceptive every morning since. Out of habit, more than anything. I never had a reason to stop."),
            say("They would want me to be happy. Dian would have liked you, I think.") + " Her ears twitch, and a small, wet laugh escapes her. " + say("He would have challenged you to arm-wrestle, and lost, and been delighted about it."),
            say("If we do this, I won’t give our children to a nursery or a creche. I’ll raise them myself, at home, the way I raised my first three. You can be as much a part of their lives as you want to be, and I know your life takes you all over the frontier. But they will have a home, and a mother who is there.") + " She looks up at you, golden eyes shining. " + say("So. Do you still want to?")
        );
    }
    function yesText() {
        return para(
            "You take her hands and tell her yes.",
            "Bianca’s face crumples and then lights up all at once, and she pulls you into a hug so tight it squeezes the breath out of you. Her tails wrap around the both of you. " + say("Okay,") + " she whispers into your shoulder. " + say("Okay. Then tomorrow morning, I won’t take my pill."),
            "She pulls back far enough to wipe her eyes, and her doctor’s voice comes back, a little shaky. " + say("It may take time. It may take a lot of time. I’m not as young as I was, and these things happen when they happen. And I’ll know before you do, so don’t ask me every morning.") + " She kisses you. " + say("But I hope it’s soon.")
        );
    }
    function notYetText() {
        return para(
            "You tell her you want to think about it a little longer.",
            "Bianca nods, and if she’s disappointed, she hides it well. " + say("That’s wise. It’s not a small thing.") + " She squeezes your hand. " + say("I’m not going anywhere, [pc.name]. Ask me again whenever you’re ready.")
        );
    }
    function announceText() {
        var twins = count() > 1;
        return para(
            "Bianca is fidgeting. It takes you a moment to notice, because she hides it well, but her tails won’t stay still and she keeps smoothing her coat over her stomach.",
            "When you ask her what’s wrong, she laughs, too high. " + say("Nothing is wrong. Nothing at all. I ran the test three times, and then I had Charles run it a fourth, and he gave me a very strange look.") + " She takes your hands and presses them to her belly. " + say("[pc.name]. I’m pregnant."),
            twins ? say("And... there are two heartbeats.") + " Her voice breaks on it, half a sob and half a laugh. " + say("Two. I’ve been carrying that around all morning and I didn’t know who to tell first, and then I realised there was only ever one person I wanted to tell.") :
                say("About two weeks along. Everything looks perfect. I’ve been carrying it around all morning and I didn’t know who to tell first, and then I realised there was only ever one person I wanted to tell."),
            "Whatever you say next, she doesn’t hear half of it, because she’s kissing you, and crying a little, and grinning so hard her ears are pinned flat with joy."
        );
    }
    function birthNewsText() {
        var n = num("TN_BF_LAST_COUNT") || 1, girls = num("TN_BF_LAST_GIRLS");
        var who = n === 1 ? (girls ? "a daughter" : "a son") : (girls === n ? (n === 2 ? "twin girls" : "daughters") : (girls === 0 ? (n === 2 ? "twin boys" : "sons") : "a girl and a boy"));
        return para(
            "Bianca looks tired in the way only new parents look tired, and happier than you have ever seen her.",
            say("You missed it,") + " she says, and before you can apologise she shakes her head. " + say("No, no. I know where you were. It was quick, and Charles was there, and everything went perfectly. Look.") + " She holds out her codex. On the screen, swaddled in a blanket in her little apartment, is " + who + ": tiny, fox-eared, and fast asleep, " + (n === 1 ? "with a fluffy tail tucked over " + (girls ? "her" : "his") + " nose." : "tails tucked over their noses."),
            say("They have your " + (P(function () { return pc.hasHair(); }, true) ? "hair" : "look") + " around the eyes, I think,") + " she says softly. " + say("Come and meet them when you’re on Tavros. Our home is just down the West Walkway."),
            "She leans her head against your shoulder for a while, and neither of you says anything at all."
        );
    }
    function bellyLine() {
        if (!told() || progress() < 0.33) return "";
        var p = progress(), twins = count() > 1;
        if (p < 0.6) return "Bianca’s belly has begun to round, a soft swell under her golden fur that she can’t stop touching. When she catches you looking, she smiles and guides your hand to it first.";
        if (p < 0.85) return "Bianca is heavily pregnant now" + (twins ? " with your twins" : "") + ", her belly round and full, and she moves carefully, laughing at herself. " + say("Gently,") + " she reminds you, then pulls you closer anyway. " + say("Gently, not </i>stop<i>.");
        return "Bianca is very close to term" + (twins ? ", carrying your twins" : "") + ", her belly huge and taut, and you can feel the little kicks when she presses against you. " + say("Doctor’s orders,") + " she says, settling onto her side with a sigh. " + say("Slow, and on our sides, and lots of kissing.");
    }
    function wildLine() {
        if (!told() || progress() < 0.5) return "";
        return "Even this far along, Bianca is still making her rounds out here, if a little slower than before. She laughs off your worry. " + say("I’m pregnant, not made of glass. And I have a very good doctor.");
    }
    function kitsText() {
        var n = kids(), age = sinceBirth(), girls = num("TN_BF_DAUGHTERS"), boys = num("TN_BF_SONS");
        var names = (girls ? girls + (girls === 1 ? " daughter" : " daughters") : "") + (girls && boys ? " and " : "") + (boys ? boys + (boys === 1 ? " son" : " sons") : "");
        var stage;
        if (age < 60 * DAY) stage = "The newest " + (num("TN_BF_LAST_COUNT") > 1 ? "ones are" : "one is") + " still so small, all ears and tail and sleepy little yawns. Bianca says " + (num("TN_BF_LAST_COUNT") > 1 ? "they" : "it") + " take after you when " + (num("TN_BF_LAST_COUNT") > 1 ? "they" : "it") + " fuss and after her when " + (num("TN_BF_LAST_COUNT") > 1 ? "they" : "it") + " sleep.";
        else if (age < 365 * DAY) stage = "They’re crawling now, and getting into everything. Bianca shows you a video of one of them trying very seriously to catch " + (P(function () { return bianca.tailCount; }, 3)) + " tails at once.";
        else stage = "They’re walking and babbling, and Bianca has started teaching them their letters at the kitchen table, the way she once taught Caleb, Aiden and Cecily.";
        return para(
            "You ask about the kits, and Bianca lights up at once. Out comes her codex, and the pictures follow: " + names + ", fox-eared and fluffy-tailed, at home in her little apartment on the Residential Deck.",
            stage,
            say("Thank you,") + " she says, when she’s shown you every single picture twice. " + say("For giving me this again. I didn’t think I ever would.")
        );
    }

    /* ---------- Menus ---------- */
    function scene(text, back, bust) {
        clearMenu();
        clearOutput();
        P(function () { showBianca(bust || "CASUAL"); });
        P(function () { author("TN"); });
        output(text);
        addButton(0, "Next", back);
    }
    function childrenTalk(back) {
        clearMenu();
        clearOutput();
        P(function () { showBianca("CASUAL"); });
        P(function () { author("TN"); });
        P(function () { processTime(10 + rnd(5)); });
        output(childrenTalkText());
        addButton(0, "Yes, Let’s", function () {
            setF("TN_BF_OK", 1);
            setF("TN_BF_PAUSED", undefined);
            P(function () { bianca.familiarity(2); });
            scene(yesText(), back);
        }, "Yes, Let’s", "Tell her you want children with her. She’ll stop taking her contraceptive.");
        addButton(1, "Not Yet", function () { scene(notYetText(), back); }, "Not Yet", "Tell her you need more time. You can ask again whenever you like.");
    }
    function familyMenu(back) {
        clearMenu();
        clearOutput();
        P(function () { showBianca("CASUAL"); });
        P(function () { author("TN"); });
        var lines = [];
        if (told()) {
            var p = progress();
            lines.push("Bianca is " + (p < 0.33 ? "in her first trimester" : p < 0.66 ? "in her second trimester" : "in her third trimester") + (count() > 1 ? " with your twins" : "") + ", and she’s glowing. " + say("Everything looks exactly as it should,") + " she tells you, in her very best doctor’s voice, and then ruins it by grinning.");
        } else if (paused()) {
            lines.push("You talk about the family you might have someday. For now Bianca is back on her contraceptive, as you agreed. " + say("Whenever you’re ready,") + " she says.");
        } else {
            lines.push("You talk about the family you’re hoping for. Bianca stopped taking her contraceptive " + (kids() ? "again after the last birth" : "the morning after you decided") + ". " + say("These things happen when they happen,") + " she reminds you, and kisses your nose. " + say("I’ll know before you do."));
        }
        if (kids()) lines.push("You have " + kids() + " " + (kids() === 1 ? "child" : "children") + " together, living with her at home on Tavros.");
        output(para.apply(null, lines));
        var b = 0;
        if (kids()) addButton(b++, "The Kits", function () { scene(kitsText(), function () { familyMenu(back); }); }, "The Kits", "Ask Bianca how your children are doing.");
        if (!pregnant()) {
            if (paused()) addButton(b++, "Try Again", function () {
                setF("TN_BF_PAUSED", undefined);
                scene(para("You tell Bianca you’d like to try for a baby again.", "Her tails swish. " + say("Then I’ll leave my pills in the drawer tomorrow.") + " She leans in and kisses you, slow and warm. " + say("Thank you, love.")), function () { familyMenu(back); });
            }, "Try Again", "She stops taking her contraceptive again.");
            else addButton(b++, "Take a Break", function () {
                setF("TN_BF_PAUSED", 1);
                scene(para("You tell Bianca you’d like to wait a while before trying for " + (kids() ? "another" : "a baby") + ".", "She nods. " + say("Of course. I’ll start taking them again in the morning.") + " She squeezes your hand. " + say("Tell me when you’re ready. There’s no hurry.")), function () { familyMenu(back); });
            }, "Take a Break", "Ask her to go back on her contraceptive for now.");
        }
        addButton(14, "Back", back);
    }

    // Slots: the bar menu uses 0 to 8 and 14; the apartment menu uses 0 to 4.
    function firstFree(list) {
        for (var i = 0; i < list.length; i++) if (!P(function () { return window.hasButton(list[i]); }, false)) return list[i];
        return -1;
    }
    function addFamilyButton(slot, back) {
        if (slot < 0 || !on() || !lover()) return;
        if (!agreed()) addButton(slot, "Children?", function () { childrenTalk(back); }, "Children?", "Ask Bianca whether she would ever want children again. With you.");
        else addButton(slot, "Family", function () { familyMenu(back); }, "Family", told() ? "Talk with Bianca about the baby." : kids() ? "Talk with Bianca about your family." : "Talk with Bianca about the family you’re hoping for.");
    }
    // The news she has to tell you, once: shown wherever you meet her next.
    function news() {
        if (!on()) return "";
        if (num("TN_BF_BIRTH_NEWS") === 1) { setF("TN_BF_BIRTH_NEWS", undefined); return birthNewsText(); }
        if (knows() && !told()) { setF("TN_BF_TOLD", 1); return announceText(); }
        return "";
    }
    function backToBar() { clearMenu(); clearOutput(); P(function () { showBianca("CASUAL"); }); P(function () { window.biancaBarMenu(); }); }
    function backToApt() { P(function () { window.tnBiancaApt.menu(); }); }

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
        // Bar: news first, then Children?/Family in the first free slot from 9 to 13.
        wrap(window, "tnBiancaBarMenu", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(function () {
                    if (!on() || !lover()) return;
                    var t = news();
                    if (t) output("\n\n" + t);
                    addFamilyButton(firstFree([9, 10, 11, 12, 13]), backToBar);
                });
                return r;
            };
        });
        // In the wild (Spend Time): news and a line about her pregnancy, no buttons.
        wrap(window, "tnBiancaSpendTime", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(function () {
                    if (!on() || !lover()) return;
                    var t = news() || wildLine();
                    if (t) output("\n\n" + t);
                });
                return r;
            };
        });
        // Apartment: Bianca Extras' bedroom menu calls its own aptMenu directly, so watch for its
        // Sleep button (slot 0) and add ours in slot 5 right after.
        wrap(window, "addButton", function (orig) {
            return function (slot, label, fn, ttH, ttB) {
                var r = orig.apply(this, arguments);
                if (slot === 0 && label === "Sleep" && typeof ttB === "string" && ttB.indexOf("She’s had a long day") === 0) {
                    P(function () {
                        if (!on() || !lover()) return;
                        var t = news();
                        if (t) output("\n\n" + t);
                        addFamilyButton(5, backToApt);
                    });
                }
                return r;
            };
        });
        // The bedroom scenes: belly line at the top, conception roll.
        var S = P(function () { return window.tnBiancaExtras.S; }, null);
        if (S) SCENES.forEach(function (key) {
            wrap(S, key, function (orig) {
                return function () {
                    var t = orig.apply(this, arguments);
                    var b = P(function () { return on() && lover() ? bellyLine() : ""; }, "");
                    P(function () { if (window.pc && pc.hasCock()) creampie(pc, key); });
                    return b ? b + "\n\n" + t : t;
                };
            });
        });
    }
    // Double Dick and the Anno/Kase threesomes call bianca.loadInCunt(pc, 0) when Steele's cock
    // finishes in her. Wrapped on the live Bianca, checked every second (save load swaps her).
    function hookBianca() {
        var b = P(function () { return window.bianca; }, null);
        if (!b || typeof b.loadInCunt !== "function") return;
        wrap(b, "loadInCunt", function (orig) {
            // Roll first: the game's own loadInCunt throws for Bianca (her body data has no
            // vagina), and Bianca Extras catches that, so anything after it would never run.
            return function (from) {
                P(function () { creampie(from, "loadInCunt"); });
                return orig.apply(this, arguments);
            };
        });
    }

    /* ---------- Codex line (Log > Roaming Encounters > Bianca) ---------- */
    function codexLines(cS) {
        if (!on() || !lover()) return "";
        var s;
        if (!agreed()) s = "Not talked about yet (Children? at the bar or at her apartment)";
        else if (told()) s = "Pregnant" + (count() > 1 ? " with twins" : "") + ", day " + pregDay() + " of " + Math.round(term() / DAY);
        else if (paused()) s = "Taking a break (she’s back on her contraceptive; Family > Try Again)";
        else s = "Trying for a baby";
        var out = cS("Family", s);
        if (kids()) out += cS("Children with her", String(kids()));
        return out;
    }
    function hookCodex() {
        wrap(window, "tnBiancaCodexLog", function (orig) {
            return function (cS) {
                var r = orig.apply(this, arguments);
                return r + P(function () { return typeof cS === "function" ? codexLines(cS) : ""; }, "");
            };
        });
    }

    /* ---------- Pregnancy list (Pregnancy_v2.9.js) ---------- */
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "tn-bianca-family",
        list: function () {
            if (!on() || !pregnant()) return [];
            return [{
                id: "Bianca",
                label: "Bianca",
                type: "Bianca (your " + (count() > 1 ? "twins" : "kit") + ")",
                quantity: count(),
                total: term(),
                left: Math.max(0, term() - elapsed()),
                paused: held(),
                advance: function (m) {
                    setF("TN_BF_PREG_START", num("TN_BF_PREG_START") - Math.max(0, Number(m) || 0));
                    if (elapsed() >= 14 * DAY && num("TN_BF_TOLD") !== 1) dbg("She knows now; she tells you next time you meet.");
                    tick();
                },
                birth: function () { giveBirth(); },
                setPaused: function (yes) {
                    if (yes && !held()) setF("TN_BF_PREG_HOLD", now());
                    else if (!yes && held()) { setF("TN_BF_PREG_START", num("TN_BF_PREG_START") + (now() - num("TN_BF_PREG_HOLD"))); setF("TN_BF_PREG_HOLD", undefined); }
                },
                clear: function () { clearPreg(); }
            }];
        }
    });

    /* ---------- Settings page ---------- */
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
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
            if (key === "term") MK.cycleTo(function () { mod.onAct("term"); }, function () { return String(settings.termDays); }, String(v), TERMS.length);
            
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see how Bianca is doing.";
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("Once Bianca is your lover, ask her Children? at the bar (her booth) or at her apartment after dinner. If she agrees, she can get pregnant from your cock in her bedroom scenes on your ship and at her apartment, Double Dick and the threesomes. She tells you about two weeks in, gives birth at term, and raises the kits at home on Tavros.");
        L.push("<b>Bianca Extras:</b> " + (bxOn() ? "On" : "Off or missing (this mod needs it)"));
        L.push("<b>Lovers:</b> " + (lover() ? "Yes" : "Not yet (Confess in Bianca Extras)"));
        L.push("<b>Agreed to children:</b> " + (agreed() ? (paused() ? "Yes, taking a break" : "Yes") : "Not yet"));
        L.push("<b>Pregnant:</b> " + (pregnant() ? "Yes, day " + pregDay() + " of " + Math.round(term() / DAY) + (count() > 1 ? ", twins" : "") + (held() ? " (paused)" : "") + (told() ? "" : " (she hasn’t told you yet)") : "No"));
        L.push("<b>Children with Bianca:</b> " + kids());
        if (MK) L.push({ mk: MK.choose("term", "<b>Pregnancy length</b>", TERMS.map(function (d) { return [String(d), d + " days"]; }), String(settings.termDays), "For the next pregnancy.") });
        else L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for the next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: She Agrees</button><button data-mod-act=\"conceive\">Make Her Pregnant</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Give Birth Now</button>");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Bianca can have Steele’s children once you’re lovers and she agrees. Off = no new pregnancies and no Children?/Family buttons; a pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_BF_OK", 1); setF("TN_BF_PAUSED", undefined); }
                if (act === "conceive" && !pregnant()) conceive();
                if (act === "skip" && pregnant()) setF("TN_BF_PREG_START", num("TN_BF_PREG_START") - 14 * DAY);
                if (act === "birth" && pregnant()) giveBirth();
                return true;
            }
        });
        return true;
    }

    window.tnBiancaFamily = {
        pregnant: function () { return on() && pregnant(); },
        told: function () { return on() && told(); },
        progress: function () { return on() ? progress() : 0; },
        kids: kids,
        creampie: creampie,
        _test: { conceive: conceive, giveBirth: giveBirth, tick: tick, news: news, childrenTalk: childrenTalk, familyMenu: familyMenu, bellyLine: bellyLine, codexLines: codexLines, hookGlobals: hookGlobals, hookBianca: hookBianca }
    };

    var tries = 0;
    function boot() {
        hookGlobals();
        hookCodex();
        hookBianca();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { hookGlobals(); hookCodex(); hookBianca(); tick(); }, 1000);
    dbg("loaded");
})();
