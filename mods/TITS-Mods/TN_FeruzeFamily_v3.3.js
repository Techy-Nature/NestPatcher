/* TN Feruze's Family for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. No .mod file: everything hooks in at runtime.
   Needs TN_FeruzeCrew_v3.2.js (Feruze aboard your ship), loaded before this file.

   In the game Feruze can have one baby with Steele, from the Zheng Shi sex scenes. MaxCorp's
   "combat readiness" rules make her hand it to Briget, who carries it on Tavros. This mod lets
   Feruze carry Steele's kids herself, now that she works for Steele and not MaxCorp.

   - Kids? talk: Feruze's menu on your ship (first free slot from 2 to 12), once you've had sex
     with her. She talks about MaxCorp taking the first baby (if you had one), her merc
     contraceptive implant, and still being your bodyguard while she's pregnant.
     "Yes" = the medbay takes her implant out. "Not Yet" = ask again any time.
   - Feruze carries: once her implant is out, Fuck Her Puss and Double Dick (the Feruze Crew
     scenes where Steele's cock finishes in her pussy) can get her pregnant, on your ship or at
     the Crash Landing. Chance: 20% + 15% per point of Steele's cum quality, up to 85%, none if
     Steele can't sire (cum quality 0). One roll per act.
     Babies: one, 15% twins. 180 days by default, like the game's own Feruze baby.
     She tells you about two weeks in, the next time you visit her on the ship. Her belly shows
     in her cabin text from a third of the way along.
     Birth: at term she flies to the Steele Tech nursery on Tavros. The babies join the game's
     nursery as Feruze's children (suula hybrids, her colors), the game's "Total Kids" count for
     Feruze and its "sired" and "day care" stats count them, a log line tells you, and she
     shows you pictures the next time you see her. She waits 30 days after a birth.
   - Family button (same slot, once she's agreed): how she's doing, The Kids (once there are
     some), and Take a Break / Try Again (implant back in, or out).
   - The Kid talk (Feruze Crew) is about the game's MaxCorp baby. If your only kids with her
     are from this mod, that button shows this mod's kids instead.
   - Pregnancy list mod (Pregnancy_v2.9.js) lists her pregnancy too, with pause and advance.
   - Settings: Options > TN Mod Settings (Android Mods) > "Feruze’s Family": status, pregnancy
     length, and test buttons. Switched off: no new pregnancies and no buttons. A pregnancy under
     way waits; if its due date passed meanwhile, she gives birth within a second of switching
     it back on.
   Flags (saved with the game): TN_FF_OK, TN_FF_PAUSED, TN_FF_PREG_START, TN_FF_PREG_TERM,
   TN_FF_PREG_COUNT, TN_FF_PREG_HOLD, TN_FF_TOLD, TN_FF_KIDS, TN_FF_GIRLS, TN_FF_BOYS,
   TN_FF_HERMS, TN_FF_LAST_BIRTH, TN_FF_LAST_COUNT, TN_FF_LAST_WHO, TN_FF_BIRTH_NEWS,
   TN_FF_ROLL_TS. It also adds to the game's FERUZE_TOTAL_KIDS. */
(function () {
    "use strict";
    if (window.tnFeruzeFamily) return;

    var MOD_ID = "TN_FeruzeFamily";
    var NAME = "Feruze’s Family";
    var MARK = "__tnFeruzeFamily";
    var DAY = 1440;
    var STORE = "tn.feruzeFamily.v1";
    var TERMS = [90, 120, 180, 270];
    var SLOTS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    // Webpack modules in main.js (0.9.169): 36956 = ChildManager (kd), 66376 = Child (U),
    // 31317 = StatTracking (s), 54014 = class registry (yq; content_dhaal registers FeruzeUniqueChild).
    var MOD_CHILDREN = 36956, MOD_CHILD = 66376, MOD_STATS = 31317, MOD_CLASSES = 54014;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [FeruzeFamily] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[FeruzeFamily] " + msg); } catch (e) {}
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
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six"][n] || String(n); }
    function sexed() { return num("FERUZE_SEXED") > 0; }
    function aboard() { return P(function () { return typeof window.tnFeruzeAboard === "function" ? !!window.tnFeruzeAboard() : num("TN_FERUZE_CREW") === 1; }, false); }
    // The game's own baby with Feruze (the one Briget carried for her).
    function maxcorpKid() { return num("FERUZE_PREG_EMAIL1") === 1; }
    function brigetCarrying() { return f("FERUZE_PREG_TIMER") !== undefined; }
    function boss() { return "Steele"; }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-feruze-family-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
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

    /* ---------- Feruze's pregnancy ---------- */
    function agreed() { return num("TN_FF_OK") === 1; }
    function paused() { return num("TN_FF_PAUSED") === 1; }
    function pregnant() { return f("TN_FF_PREG_START") !== undefined; }
    function term() { return num("TN_FF_PREG_TERM") || settings.termDays * DAY; }
    function held() { return f("TN_FF_PREG_HOLD") !== undefined; }
    function clock() { return held() ? num("TN_FF_PREG_HOLD") : now(); }
    function elapsed() { return pregnant() ? Math.max(0, clock() - num("TN_FF_PREG_START")) : 0; }
    function progress() { return pregnant() ? Math.min(1, elapsed() / term()) : 0; }
    function pregDay() { return pregnant() ? Math.floor(elapsed() / DAY) + 1 : 0; }
    function knows() { return pregnant() && elapsed() >= 14 * DAY; }
    function told() { return pregnant() && num("TN_FF_TOLD") === 1; }
    function count() { return num("TN_FF_PREG_COUNT") || 1; }
    function kids() { return num("TN_FF_KIDS"); }
    function sinceBirth() { return f("TN_FF_LAST_BIRTH") === undefined ? Infinity : now() - num("TN_FF_LAST_BIRTH"); }
    function canConceive() { return on() && agreed() && !paused() && !pregnant() && sinceBirth() >= 30 * DAY; }

    function babies() { return rnd(100) < 15 ? 2 : 1; }
    function conceive(n) {
        setF("TN_FF_PREG_START", now());
        setF("TN_FF_PREG_TERM", settings.termDays * DAY);
        setF("TN_FF_PREG_COUNT", n || babies());
        setF("TN_FF_PREG_HOLD", undefined);
        setF("TN_FF_TOLD", undefined);
        dbg("Feruze conceived (" + count() + ").");
    }
    function clearPreg() {
        ["TN_FF_PREG_START", "TN_FF_PREG_TERM", "TN_FF_PREG_COUNT", "TN_FF_PREG_HOLD", "TN_FF_TOLD"].forEach(function (k) { setF(k, undefined); });
    }

    // One roll per act.
    function creampie(why) {
        try {
            if (!canConceive()) return false;
            if (!P(function () { return pc.hasCock(); }, false)) return false;
            var t = now();
            if (f("TN_FF_ROLL_TS") !== undefined && num("TN_FF_ROLL_TS") === t) return false;
            setF("TN_FF_ROLL_TS", t);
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

    // Each baby: 40% girl, 30% herm (like the game's Feruze baby), 30% boy.
    function sexOf() { var r = rnd(100); return r < 40 ? "girl" : r < 70 ? "herm" : "boy"; }

    function feruzeChildClass() {
        return P(function () {
            var reg = gameModule(MOD_CLASSES);
            var yq = reg && reg.yq;
            var list = yq && yq.RegisteredClasses;
            if (list && Object.prototype.hasOwnProperty.call(list, "FeruzeUniqueChild")) return list.FeruzeUniqueChild;
            return null;
        }, null);
    }
    function addToNursery(list, born) {
        var added = 0;
        P(function () {
            var cm = gameModule(MOD_CHILDREN);
            if (!(cm && cm.kd)) return;
            var race = (window.GLOBAL && GLOBAL.TYPE_SUULA !== undefined) ? GLOBAL.TYPE_SUULA : 0;
            var K = feruzeChildClass(), cl = gameModule(MOD_CHILD);
            list.forEach(function (sex) {
                var c = null;
                if (K) {
                    // The game's own Feruze baby class: her colors, and "Feruze" as the parent.
                    P(function () {
                        c = new K();
                        c.RaceType = race;
                        if (sex === "girl") c.NumFemale += 1; else if (sex === "boy") c.NumMale += 1; else c.NumIntersex += 1;
                        c.MaturationRate = 1;
                    });
                }
                if (!c && cl && cl.U && typeof cl.U.NewChild === "function") {
                    c = cl.U.NewChild(race, 1, 1, sex === "boy" ? 100 : 0, sex === "girl" ? 100 : 0, sex === "herm" ? 100 : 0, 0);
                    P(function () { c.eyeColor = "orange"; c.hairColor = "purple"; c.scaleColor = "yellow"; c.skinTone = "yellow"; });
                }
                if (!c) return;
                c.BornTimestamp = born;
                P(function () { c.originalRace = c.hybridizeRace(c.originalRace, pc.originalRace, true); });
                cm.kd.addChild(c);
                added++;
            });
        });
        if (!added) dbg("Could not add the babies to the nursery (game modules not found).");
        return added;
    }

    function giveBirth() {
        if (!pregnant()) return;
        var n = count(), list = [];
        for (var i = 0; i < n; i++) list.push(sexOf());
        var born = held() ? now() : Math.min(now(), num("TN_FF_PREG_START") + term());
        setF("TN_FF_KIDS", kids() + n);
        list.forEach(function (s) {
            var k = s === "girl" ? "TN_FF_GIRLS" : s === "boy" ? "TN_FF_BOYS" : "TN_FF_HERMS";
            setF(k, num(k) + 1);
        });
        setF("TN_FF_LAST_BIRTH", born);
        setF("TN_FF_LAST_COUNT", n);
        setF("TN_FF_LAST_WHO", list.join(","));
        setF("TN_FF_BIRTH_NEWS", 1);
        setF("FERUZE_TOTAL_KIDS", num("FERUZE_TOTAL_KIDS") + n);
        clearPreg();
        addToNursery(list, born);
        track("pregnancy/feruze sired", n);
        track("pregnancy/total sired", n);
        track("pregnancy/total day care", n);
        P(function () { AddLogEvent("Feruze has given birth to " + (n === 1 ? "your baby" : "your twins") + " at the Steele Tech nursery on Tavros! She’ll tell you all about it next time you see her.", "good"); });
        dbg("Feruze gave birth to " + n + ".");
    }

    function tick() {
        try {
            if (!on() || !pregnant() || held()) return;
            if (P(function () { return inCombat(); }, false)) return;
            if (now() >= num("TN_FF_PREG_START") + term()) giveBirth();
        } catch (err) {}
    }

    /* ---------- Text ---------- */
    function whoText(list) {
        var g = 0, b = 0, h = 0;
        list.forEach(function (s) { if (s === "girl") g++; else if (s === "boy") b++; else h++; });
        var parts = [];
        if (g) parts.push(g === 1 ? "a girl" : numWord(g) + " girls");
        if (h) parts.push(h === 1 ? "a little herm" : numWord(h) + " little herms");
        if (b) parts.push(b === 1 ? "a boy" : numWord(b) + " boys");
        return parts.join(" and ");
    }
    function kidsTalkText() {
        var first = maxcorpKid();
        return para(
            "You sit down on the end of Feruze’s bunk, which creaks under the two of you, and ask her whether she’d ever want " + (first ? "another kid. One she gets to carry herself, this time." : "kids. With you."),
            first
                ? "Feruze goes very still. Then she sets her pistol down on the blanket, slowly, the way you’d put down something that might go off. " + say("You’re asking that,") + " she says, " + say("to the girl who got her baby yanked out by a MaxCorp medic and shipped to a robot nanny. Because of a </i>combat readiness clause<i>.") + " Her tail thumps against the wall. " + say("You know what I did after that? Cried in a bathroom on Dhaal for twenty minutes. Then I punched a vending machine. Then I let their medics put this in me.") + " She taps a hard little lump under the scales of her upper arm. " + say("Merc-grade implant. No surprises, no clauses.")
                : "Feruze looks at you like you’ve grown a second head. Then she barks out a laugh that rattles the bulkhead. " + say("Kids? Me? Steele, I shoot people for money.") + " But she doesn’t say no. She sets her pistol down on the blanket and rubs at a hard little lump under the scales of her upper arm. " + say("Merc-grade implant,") + " she says. " + say("Every gun for hire has one. You do </i>not<i> want to find out you’re knocked up halfway through a boarding action."),
            say("Here’s the thing, though.") + " She turns to face you, and her wings shift and settle behind her. " + say("You’re not MaxCorp. Nobody on this tub has a clause. If I had one now...") + " She trails off, then starts again, rougher. " + say("I’d carry it. Me. The whole way. And I’d still be on the door, so don’t even start. Suula girls fly cargo runs till the day they pop. I can stand behind you and look scary for six months."),
            say("And when it’s time, I fly to that nursery of yours on Tavros, I have it, and it stays there with the staff where nobody can shoot at it.") + " Her mouth twists. " + say((first ? "With its big sister. " : "") + "Then I come back to work. Deal?"),
            "She holds out a clawed hand, and you realize she’s waiting for your answer. " + say("So. You want the implant out, or not?")
        );
    }
    function yesText() {
        return para(
            "You take her hand and tell her yes.",
            "Feruze grins, all teeth, and hauls you into a hug that pops something in your back. Her wings fold around you both. " + say("Hell yeah. Okay. Medbay. Now, before I get smart and change my mind.") + " Five minutes later the autodoc has the implant out, and she’s holding a dab of gel over the cut with a smug look on her face.",
            say("Give it a couple days to wear off,") + " she says, and waggles her eyebrows. " + say("Then you’d better be ready to work, " + boss() + ".")
        );
    }
    function notYetText() {
        return para(
            "You tell her you want to think about it a little longer.",
            "Feruze shrugs a wing, but she picks the pistol back up a little faster than she needs to. " + say("Yeah. Fair. It’s a big ask.") + " She snaps the slide back into place. " + say("Implant’s not going anywhere. Neither am I. Ask me again when you’re sure.")
        );
    }
    function announceText() {
        var n = count();
        return para(
            "Feruze is waiting for you when you come in, sitting bolt upright on the edge of her bunk with her wings pulled in tight and a medical scanner gripped in both hands like it might try to escape. " + say("Steele. Shut the door."),
            "You do. She holds the scanner out at arm’s length. " + say("Ran it twice. Then I made the autodoc run it, ‘cause I don’t trust anything I can’t punch.") + " Her voice cracks on the last word. " + say("I’m pregnant. Two weeks, give or take."),
            n > 1
                ? say("And there’s two of ‘em in there.") + " She laughs, half a snarl and half a sob, and drags you down into her lap. " + say("Twins. Fuck. I’m gonna be the size of a cargo pod.")
                : say("Just one. That’s normal, for suula.") + " She laughs, half a snarl and half a sob, and drags you down into her lap. " + say(maxcorpKid() ? "Mine, this time. Nobody’s taking this one." : "Just one little shark. Fuck, Steele."),
            "She keeps one hand flat on her belly the whole time, like she’s guarding it already."
        );
    }
    function birthNewsText() {
        var n = num("TN_FF_LAST_COUNT") || 1;
        var list = String(f("TN_FF_LAST_WHO") || "girl").split(",");
        return para(
            "Feruze is back aboard, tired, smug and a good deal slimmer around the middle. She catches you by the collar before you’re two steps into her cabin. " + say("You missed it. Don’t sweat it, it was fast. I only broke one thing.") + " She shoves her Codex at you, and the screen is full of pictures: " + whoText(list) + ", " + (n > 1 ? "tiny and gold-scaled, with matching" : "tiny and gold-scaled, with a") + " fluff of purple feathers and a stubby little tail" + (n > 1 ? "s" : "") + ", scowling up at the nursery lights.",
            say("They’re at the nursery on Tavros. Briget wanted to keep me overnight. I told her I had a job.") + " She scrolls to the next picture, and the next, and doesn’t stop. " + say((n > 1 ? "Look at ‘em. Already fighting over the same blanket." : "Look at that face. Already mad at the whole galaxy.") + " That’s my kid.") + " She glances up at you, and for once there’s nothing sharp in it at all. " + say("Ours. Come see when we dock, okay?")
        );
    }
    function bellyLine() {
        if (!told() || progress() < 0.33) return "";
        var p = progress(), twins = count() > 1;
        if (p < 0.6) return "Feruze’s belly has started to round out under her armor, a hard little swell between her hips. She caught you staring at it once and threatened to shoot you, then let you put your hand on it anyway.";
        if (p < 0.85) return "Feruze is heavily pregnant now, her belly big and round with " + (twins ? "your twins" : "your baby") + ", and she’s given up on her armor’s chest plate entirely. " + say("Still on the door,") + " she reminds you, patting the pistol on her hip. " + say("Pregnant’s not dead.");
        return "Feruze is very close to term, her belly huge and taut, and she walks with her wings half open now for balance. " + say("Any day,") + " she grunts, shifting on her bunk. " + say("Shuttle’s on standby for Tavros. If I start swearing in suula, that’s your cue.");
    }
    function kidsText() {
        var n = kids(), age = sinceBirth();
        var parts = [];
        if (num("TN_FF_GIRLS")) parts.push(num("TN_FF_GIRLS") + (num("TN_FF_GIRLS") === 1 ? " daughter" : " daughters"));
        if (num("TN_FF_HERMS")) parts.push(num("TN_FF_HERMS") + (num("TN_FF_HERMS") === 1 ? " little herm" : " little herms"));
        if (num("TN_FF_BOYS")) parts.push(num("TN_FF_BOYS") + (num("TN_FF_BOYS") === 1 ? " son" : " sons"));
        var stage;
        if (age < 60 * DAY) stage = "The newest " + (num("TN_FF_LAST_COUNT") > 1 ? "ones are" : "one is") + " still tiny, Feruze says, all claws and feathers and lungs. She plays you a clip of a screaming gold-scaled bundle and listens to the whole thing with her eyes closed, grinning.";
        else if (age < 365 * DAY) stage = "They’re crawling now, Feruze tells you, and trying to fly off the furniture before their wings can hold them up. The nursery staff have put pads on every corner. She thinks this is hilarious.";
        else stage = "They’re walking and talking, Feruze says, and the nursery sends her a report every week. She reads you the latest one, beaming: one of them bit a staff member for taking away a toy.";
        return para(
            "You have " + n + " " + (n === 1 ? "kid" : "kids") + " with Feruze from her own pregnancies: " + parts.join(" and ") + ", growing up in the Steele Tech nursery on Tavros" + (maxcorpKid() ? ", along with the daughter Briget carried for her." : "."),
            stage,
            say("Got your eyes,") + " she says, then shrugs, embarrassed. " + say("Some of ‘em. The rest is all me. Poor little bastards.")
        );
    }

    /* ---------- Menus ---------- */
    function showHer() {
        P(function () {
            if (typeof feruze !== "undefined" && feruze && typeof feruze.showAll === "function") { feruze.showAll(false); return; }
            showBust("FERUZE"); showName("Feruze");
        });
    }
    function writer() { P(function () { author("TN"); }); }
    function backToHer() {
        clearOutput();
        showHer();
        writer();
        output("Feruze stretches until her spine pops, wings brushing both walls of the cabin. " + say("Anything else, " + boss() + "?"));
        P(function () { window.tnFeruzeShipMenu(); });
    }
    function scene(text, back) {
        clearMenu();
        clearOutput();
        showHer();
        writer();
        output(text);
        addButton(0, "Next", back);
    }
    function kidsTalk(back) {
        clearMenu();
        clearOutput();
        showHer();
        writer();
        P(function () { processTime(10 + rnd(5)); });
        output(kidsTalkText());
        addButton(0, "Yes", function () {
            setF("TN_FF_OK", 1);
            setF("TN_FF_PAUSED", undefined);
            scene(yesText(), back);
        }, "Yes", "Tell her you want kids with her. The medbay takes her implant out.");
        addButton(1, "Not Yet", function () { scene(notYetText(), back); }, "Not Yet", "Tell her you need more time. You can ask again whenever you like.");
    }
    function familyMenu(back) {
        clearMenu();
        clearOutput();
        showHer();
        writer();
        var lines = [];
        if (told()) {
            var p = progress();
            lines.push("Feruze is " + (p < 0.33 ? "in her first trimester" : p < 0.66 ? "in her second trimester" : "in her third trimester") + " with " + (count() > 1 ? "your twins" : "your baby") + ", and she’s eating everything on the ship that isn’t bolted down. " + say("Don’t look at me like that. I’m feeding a shark."));
        } else if (paused()) {
            lines.push("You talk about the kids you might have someday. For now Feruze’s implant is back in, as you agreed. " + say("Say the word and it comes out again,") + " she says.");
        } else {
            lines.push("You talk about the kids you’re hoping for. Feruze’s implant came out " + (kids() ? "again after the last baby" : "the day you decided") + ". " + say("Takes as long as it takes,") + " she says, then smirks. " + say("Doesn’t mean we can’t practice."));
        }
        if (kids()) lines.push("You have " + kids() + " " + (kids() === 1 ? "kid" : "kids") + " with her at the Steele Tech nursery on Tavros.");
        output(para.apply(null, lines));
        var b = 0;
        if (kids()) addButton(b++, "The Kids", function () { scene(kidsText(), function () { familyMenu(back); }); }, "The Kids", "Ask Feruze how your kids are doing.");
        if (!pregnant()) {
            if (paused()) addButton(b++, "Try Again", function () {
                setF("TN_FF_PAUSED", undefined);
                scene(para("You tell Feruze you’d like to try again.", "She’s on her feet before you finish the sentence. " + say("Medbay. Now.") + " The implant is out in five minutes, and she’s got you pinned against the wall in six. " + say("Get ready, " + boss() + ".")), function () { familyMenu(back); });
            }, "Try Again", "The medbay takes her implant out again.");
            else addButton(b++, "Take a Break", function () {
                setF("TN_FF_PAUSED", 1);
                scene(para("You tell Feruze you’d like to wait a while before trying for " + (kids() ? "another" : "a baby") + ".", "She shrugs a wing. " + say("Sure. I’ll have the autodoc stick a fresh implant in tonight.") + " She knocks her forehead against yours. " + say("Still gonna fuck you stupid, though.")), function () { familyMenu(back); });
            }, "Take a Break", "Ask her to get a new implant for now.");
        }
        addButton(14, "Back", back);
    }
    // The news she has to tell you, once: shown in her cabin the next time you visit.
    function news() {
        if (!on()) return "";
        if (num("TN_FF_BIRTH_NEWS") === 1) { setF("TN_FF_BIRTH_NEWS", undefined); return birthNewsText(); }
        if (knows() && !told()) { setF("TN_FF_TOLD", 1); return announceText(); }
        return "";
    }
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) if (!P(function () { return window.hasButton(SLOTS[i]); }, false)) return SLOTS[i];
        return -1;
    }
    function addShipButton() {
        if (!on() || !sexed() || !aboard()) return;
        var slot = firstFree();
        if (slot < 0) return;
        if (!agreed()) addButton(slot, "Kids?", function () { kidsTalk(backToHer); }, "Kids?", maxcorpKid() ? "Ask Feruze about having another kid. One she carries herself." : "Ask Feruze whether she’d ever want kids. With you.");
        else addButton(slot, "Family", function () { familyMenu(backToHer); }, "Family", told() ? "Talk with Feruze about the baby on the way." : kids() ? "Talk with Feruze about your kids." : "Talk with Feruze about the kids you’re hoping for.");
    }

    /* ---------- Hooks on Feruze Crew ---------- */
    function wrap(owner, key, make) {
        if (!owner || typeof owner[key] !== "function") return false;
        if (typeof window.tnWrap === "function") return window.tnWrap(owner, key, MARK, make);
        for (var fn = owner[key], i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var orig = owner[key], w = make(orig);
        w[MARK] = true; w.__tnOriginal = orig;
        owner[key] = w;
        return true;
    }
    function hookCrew() {
        // Her cabin: news, or her belly, under the cabin text.
        wrap(window, "tnFeruzeCabin", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(function () {
                    if (!on()) return;
                    var t = news(), b = bellyLine();
                    if (t) output("\n\n" + t);
                    else if (b) output("\n\n" + b);
                });
                return r;
            };
        });
        // Her ship menu: Kids? / Family.
        wrap(window, "tnFeruzeShipMenu", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(addShipButton);
                return r;
            };
        });
        // The two Feruze Crew scenes that finish in her pussy count TN_FERUZE_CREAMPIES.
        ["tnFeruzeFuck", "tnFeruzeDoubleDick"].forEach(function (k) {
            wrap(window, k, function (orig) {
                return function () {
                    var before = num("TN_FERUZE_CREAMPIES");
                    var r = orig.apply(this, arguments);
                    if (num("TN_FERUZE_CREAMPIES") > before) P(function () { creampie(k); });
                    return r;
                };
            });
        });
        // The Kid (Feruze Crew) is about the game's MaxCorp baby. If that baby never happened but
        // this mod's did, FERUZE_TOTAL_KIDS still shows the button: point it at ours.
        wrap(window, "tnFeruzeTalkMenu", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(function () {
                    if (!on() || maxcorpKid() || !kids()) return;
                    addButton(4, "The Kids", function () { scene(kidsText(), window.tnFeruzeTalkMenu); }, "The Kids", "Ask about your kids.");
                });
                return r;
            };
        });
    }

    /* ---------- Pregnancy list (Pregnancy_v2.9.js) ---------- */
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "tn-feruze-family",
        list: function () {
            if (!on() || !pregnant()) return [];
            return [{
                id: "Feruze",
                label: "Feruze",
                type: "Feruze (" + (count() > 1 ? "your twins" : "your baby") + ")",
                quantity: count(),
                total: term(),
                left: Math.max(0, term() - elapsed()),
                paused: held(),
                advance: function (m) {
                    setF("TN_FF_PREG_START", num("TN_FF_PREG_START") - Math.max(0, Number(m) || 0));
                    tick();
                },
                birth: function () { giveBirth(); },
                setPaused: function (yes) {
                    if (yes && !held()) setF("TN_FF_PREG_HOLD", now());
                    else if (!yes && held()) { setF("TN_FF_PREG_START", num("TN_FF_PREG_START") + (now() - num("TN_FF_PREG_HOLD"))); setF("TN_FF_PREG_HOLD", undefined); }
                },
                clear: function () { clearPreg(); }
            }];
        }
    });

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see how Feruze is doing.";
        var L = [];
        L.push("Once Feruze is on your crew (Feruze Crew mod) and you’ve slept with her, ask her Kids? in her menu on your ship. If she agrees, the medbay takes out her implant, and Fuck Her Puss or Double Dick can get her pregnant. Her babies are born at the Steele Tech nursery on Tavros.");
        L.push("<b>Agreed to kids:</b> " + (agreed() ? (paused() ? "Yes, taking a break (implant back in)" : "Yes, implant out") : "Not yet"));
        L.push("<b>Feruze pregnant:</b> " + (pregnant() ? "Yes, day " + pregDay() + " of " + Math.round(term() / DAY) + (count() > 1 ? ", twins" : "") + (held() ? " (paused)" : "") + (told() ? "" : " (she hasn’t told you yet)") : "No"));
        L.push("<b>Kids from her own pregnancies:</b> " + kids() + (maxcorpKid() ? " (plus the daughter Briget carried for her" + (brigetCarrying() ? ", not born yet" : "") + ")" : ""));
        L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for her next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: She Agrees</button><button data-mod-act=\"conceive\">Make Her Pregnant</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Birth Now</button>");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Feruze can carry Steele’s kids herself once she agrees to have her implant taken out. Needs Feruze Crew. Off = no new pregnancies and no Kids?/Family buttons; a pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_FF_OK", 1); setF("TN_FF_PAUSED", undefined); }
                if (act === "conceive" && !pregnant()) conceive();
                if (act === "skip" && pregnant()) setF("TN_FF_PREG_START", num("TN_FF_PREG_START") - 14 * DAY);
                if (act === "birth" && pregnant()) giveBirth();
                return true;
            }
        });
        return true;
    }

    window.tnFeruzeFamily = {
        version: "3.3",
        pregnant: function () { return on() && pregnant(); },
        told: function () { return on() && told(); },
        progress: function () { return on() ? progress() : 0; },
        kids: kids,
        creampie: creampie,
        settings: settings,
        _test: { conceive: conceive, giveBirth: giveBirth, tick: tick, news: news, kidsTalk: kidsTalk, familyMenu: familyMenu, bellyLine: bellyLine, hookCrew: hookCrew, pageHtml: pageHtml, feruzeChildClass: feruzeChildClass }
    };

    var tries = 0;
    function boot() {
        hookCrew();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { hookCrew(); tick(); }, 1000);
    dbg("loaded");
})();
