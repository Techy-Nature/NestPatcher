/* TN Reaha's Family for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Needs TN_ReahaFamily_v3.3.mod (the hooks in the game's scenes).

   Once Reaha is cured, on your crew and free of her debt to you, she can have Steele's children.

   - Children? talk: Reaha's Talk menu (slot 7). She talks about her mother, the "brood mare" of
     Tee's ranch, and the sisters who never knew their fathers, and about why she'd still like a
     family with you: one where the kids know who their parents are. "Yes, Let’s" = she skips
     her next contraceptive shot (Beth had all her girls on them, and she never stopped).
     "Not Yet" = ask again any time.
   - Conception: only from Steele's own cock, only in her scenes that finish inside her pussy:
     Milk Reaha (when your cock fits her) and Amazon Reaha's Plow the Cow. Chance is the same as
     Bianca's Family: 20% + 15% per point of Steele's cum quality, up to 85%, and none at all if
     Steele's cum quality is 0 (infertile, Sterilex and the like). 15% chance of twins. One roll
     per act.
   - She finds out about two weeks in and tells you the next time you visit her quarters (or at
     the nursery, if she works there with Reaha's Nursery Job). From a third of the way along
     her belly shows: in her quarters, on the ship's crew list and in her Appearance.
   - Birth: off-screen at term (120 days by default, change it on the settings page), in the
     Tavros nursery. The kids go into the game's own nursery (the Nursery Computer lists them,
     one record per baby, human crossed with Steele's race, like Roxy's) and count toward the game's
     "sired" and "day care" stats. A log line tells you, and she tells you the news next time.
   - Our Family button (Talk menu slot 7 once she's agreed, and at the nursery milk bank, slot 4):
     how she's doing, Our Kids (once there are some), and Take a Break / Try Again (she goes
     back on, or off, her shots).
   - Pregnancy list mod (Pregnancy_v2.9.js) lists her pregnancy too, with pause and advance.
   - Settings: Options > TN Mod Settings (Android Mods) > "Reaha’s Family": status, pregnancy
     length, and test buttons. Switched off: no new pregnancies and no buttons. A pregnancy
     already under way isn't checked while it's off; if its due date passed meanwhile, she gives
     birth within a second of switching it back on.
   - After a birth she waits 30 days before she can conceive again.
   - Only Steele fathering Reaha's children. Amazon Reaha's own cock (Get Fucked) doesn't make
     Steele pregnant here.
   Flags (saved with the game): TN_RF_OK, TN_RF_PAUSED, TN_RF_PREG_START, TN_RF_PREG_TERM,
   TN_RF_PREG_COUNT, TN_RF_PREG_HOLD, TN_RF_TOLD, TN_RF_KIDS, TN_RF_DAUGHTERS, TN_RF_SONS,
   TN_RF_LAST_BIRTH, TN_RF_LAST_COUNT, TN_RF_LAST_GIRLS, TN_RF_BIRTH_NEWS, TN_RF_ROLL_TS. */
(function () {
    "use strict";
    if (window.tnReahaFamily) return;

    var MOD_ID = "TN_ReahaFamily";
    var NAME = "Reaha’s Family";
    var MARK = "__tnReahaFamily";
    var DAY = 1440;
    var STORE = "tn.reahaFamily.v1";
    var TERMS = [60, 90, 120, 180, 270];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [ReahaFamily] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[ReahaFamily] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags && !!window.reaha; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function cured() { return P(function () { return reaha.isCured(); }, f("REAHA_ADDICTION_CURED") !== undefined); }
    function debtFree() { return num("REAHA_DEBT_FREED") === 1; }
    function amazon() { return P(function () { return reaha.isAmazon(); }, !!f("REAHA_AMAZON")); }
    function onShip() { return P(function () { return reaha.isCrew(); }, num("REAHA_IS_CREW") === 1); }
    function atNursery() { return num("REAHA_IS_CREW") === 4; }
    // She can talk about it once she's cured and owes you nothing: a choice, not a debt.
    function eligible() { return cured() && debtFree(); }
    function nurseryJobOn() { return P(function () { return !!window.tnReahaNursery; }, false); }

    /* ---------- Settings (this device) ---------- */
    var settings = { termDays: 120 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (TERMS.indexOf(Number(raw.termDays)) >= 0) settings.termDays = Number(raw.termDays);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Pregnancy state ---------- */
    function agreed() { return num("TN_RF_OK") === 1; }
    function paused() { return num("TN_RF_PAUSED") === 1; }
    function pregnant() { return f("TN_RF_PREG_START") !== undefined; }
    function term() { return num("TN_RF_PREG_TERM") || settings.termDays * DAY; }
    function held() { return f("TN_RF_PREG_HOLD") !== undefined; }
    function clock() { return held() ? num("TN_RF_PREG_HOLD") : now(); }
    function elapsed() { return pregnant() ? Math.max(0, clock() - num("TN_RF_PREG_START")) : 0; }
    function progress() { return pregnant() ? Math.min(1, elapsed() / term()) : 0; }
    function pregDay() { return pregnant() ? Math.floor(elapsed() / DAY) + 1 : 0; }
    function knows() { return pregnant() && elapsed() >= 14 * DAY; }
    function told() { return pregnant() && num("TN_RF_TOLD") === 1; }
    function count() { return num("TN_RF_PREG_COUNT") || 1; }
    function kids() { return num("TN_RF_KIDS"); }
    function sinceBirth() { return f("TN_RF_LAST_BIRTH") === undefined ? Infinity : now() - num("TN_RF_LAST_BIRTH"); }
    function canConceive() { return on() && eligible() && agreed() && !paused() && !pregnant() && sinceBirth() >= 30 * DAY; }

    function conceive(n) {
        setF("TN_RF_PREG_START", now());
        setF("TN_RF_PREG_TERM", settings.termDays * DAY);
        setF("TN_RF_PREG_COUNT", n || (rnd(100) < 15 ? 2 : 1));
        setF("TN_RF_PREG_HOLD", undefined);
        setF("TN_RF_TOLD", undefined);
        dbg("Reaha conceived (" + count() + ").");
    }
    function clearPreg() {
        ["TN_RF_PREG_START", "TN_RF_PREG_TERM", "TN_RF_PREG_COUNT", "TN_RF_PREG_HOLD", "TN_RF_TOLD"].forEach(function (k) { setF(k, undefined); });
    }

    // Called by the .mod at the end of Milk Reaha ("milk") and Plow the Cow ("plow").
    function afterSex(why) {
        try {
            if (!canConceive()) return false;
            if (!P(function () { return pc.hasCock(); }, false)) return false;
            // Milk Reaha only goes inside her when one of Steele's cocks fits (the scene's own check).
            if (why === "milk" && P(function () { return pc.cockThatFits(reaha.vaginalCapacity(0)); }, -1) < 0) return false;
            var t = now();
            if (f("TN_RF_ROLL_TS") !== undefined && num("TN_RF_ROLL_TS") === t) return false;
            setF("TN_RF_ROLL_TS", t);
            var q = Number(P(function () { return pc.cumQuality(); }, 0)) || 0;
            if (q <= 0) return false;
            var chance = Math.min(0.85, 0.2 + 0.15 * q);
            var hit = Math.random() < chance;
            dbg("Roll from " + why + ": " + Math.round(chance * 100) + "% -> " + (hit ? "conceived" : "no"));
            if (hit) conceive();
            return hit;
        } catch (err) { dbg("conception check failed: " + err); }
        return false;
    }

    /* ---------- The game's nursery (same way as Shelly's Family) ---------- */
    var modules = {};
    function gameModule(id) {
        if (modules[id]) return modules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([[9915600 + (id % 1000)], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { modules[id] = req(id); } catch (err) { return null; }
        return modules[id];
    }
    function pick(mine, theirs, d) {
        var ok = function (v) { return v !== undefined && v !== null && v !== "" && v !== "NOT SET"; };
        if (ok(mine) && (rnd(2) === 0 || !ok(theirs))) return mine;
        return ok(theirs) ? theirs : d;
    }
    // One record per baby, the way the game does Roxy's and Feruze's: each with a parent name,
    // a race (human crossed with Steele's), a gender and colours from both parents.
    function addNurseryKids(n, girls, born) {
        var added = 0;
        try {
            var cm = gameModule(36956), uc = gameModule(7417), cl = gameModule(66376);
            if (!cm || !cm.kd || typeof cm.kd.addChild !== "function") throw new Error("no ChildManager");
            var race = P(function () { return GLOBAL.TYPE_HUMAN; }, 0);
            var r = window.reaha, p = window.pc;
            for (var i = 0; i < n; i++) {
                var c;
                if (uc && typeof uc.I === "function") {
                    c = new uc.I();
                    c.RaceType = race;
                    if (i < girls) c.NumFemale += 1; else c.NumMale += 1;
                    c.UniqueParent = "Reaha";
                    P(function () { c.originalRace = c.hybridizeRace("human", p.originalRace, true) || "human"; });
                    P(function () {
                        c.skinTone = pick(r.skinTone, p.skinTone, "pale");
                        c.lipColor = pick(r.lipColor, p.lipColor, "pink");
                        c.nippleColor = pick(r.nippleColor, p.nippleColor, "pink");
                        c.eyeColor = pick(r.eyeColor || "brown", p.eyeColor, "brown");
                        // Her own hair is strawberry blonde; Amazon Reaha's crimson came out of a bottle of mods.
                        c.hairColor = pick("strawberry blonde", P(function () { return p.hasHair() ? p.hairColor : ""; }, ""), "strawberry blonde");
                    });
                } else if (cl && cl.U && typeof cl.U.NewChild === "function") {
                    c = cl.U.NewChild(race, 1, 1, i < girls ? 0 : 100, i < girls ? 100 : 0, 0, 0);
                } else throw new Error("no child class");
                c.MaturationRate = 1;
                c.BornTimestamp = born;
                cm.kd.addChild(c);
                added++;
            }
        } catch (err) { dbg("could not add nursery kids: " + err); }
        try {
            var st = gameModule(31317);
            if (st && st.s && typeof st.s.track === "function") {
                st.s.track("pregnancy/reaha sired", n);
                st.s.track("pregnancy/total sired", n);
                st.s.track("pregnancy/total day care", n);
            }
        } catch (err) {}
        return added === n;
    }

    function giveBirth() {
        if (!pregnant()) return;
        var n = count(), girls = 0;
        for (var i = 0; i < n; i++) if (rnd(2) === 0) girls++;
        var born = held() ? now() : Math.min(now(), num("TN_RF_PREG_START") + term());
        var added = addNurseryKids(n, girls, born);
        setF("TN_RF_KIDS", kids() + n);
        setF("TN_RF_DAUGHTERS", num("TN_RF_DAUGHTERS") + girls);
        setF("TN_RF_SONS", num("TN_RF_SONS") + (n - girls));
        setF("TN_RF_LAST_BIRTH", born);
        setF("TN_RF_LAST_COUNT", n);
        setF("TN_RF_LAST_GIRLS", girls);
        setF("TN_RF_BIRTH_NEWS", 1);
        clearPreg();
        P(function () { AddLogEvent("Reaha has given birth to your " + babyWord(n, girls) + " in the Tavros nursery! She’ll tell you all about it next time you see her.", "good"); });
        dbg("Reaha gave birth to " + n + (added ? "" : " (nursery add failed)") + ".");
    }

    function tick() {
        try {
            if (!on() || !pregnant() || held()) return;
            if (P(function () { return inCombat(); }, false)) return;
            if (now() >= num("TN_RF_PREG_START") + term()) giveBirth();
        } catch (err) {}
    }

    /* ---------- Text ---------- */
    function babyWord(n, girls) {
        if (n === 1) return girls ? "daughter" : "son";
        if (girls === n) return n === 2 ? "twin girls" : "daughters";
        if (girls === 0) return n === 2 ? "twin boys" : "sons";
        return n === 2 ? "twins, a girl and a boy" : "children";
    }
    function childrenTalkText() {
        return para(
            "You sit down on the edge of Reaha’s bed and, when she’s done fussing with her milker, ask her something you’ve been wondering about for a while: whether she ever thinks about having kids. Maybe even with you.",
            "Reaha freezes with one hand on the hose. " + say("Kids?") + " she squeaks. Her tail swishes once, hard, and then goes very still. " + say("Like, </i>babies<i>? Mine? With </i>you<i>?"),
            "She sets the milker down and folds her hands in her lap, chewing on her lower lip. For a while she doesn’t say anything at all.",
            say("You know what my mom was like,") + " she says at last. " + say("Tee’s best dairy girl. Bull after bull after bull, and a new baby every time the water board slipped up on the birth control. Six of us, and I don’t think she could’ve told you which bull was whose daddy if you’d paid her. I swore up and down I’d never end up like that. Just a big, dumb, happy cow pumping out calves for whoever was handy.") + " She laughs, small and a little bitter. " + say("And then look where I ended up anyway, right? Beth had all of us girls on the monthly shot, and I still get it at the med bay every month out of habit. Never had a reason to stop."),
            "She glances up at you, and then down again, cheeks going pink.",
            say("But... that’s the thing. It wasn’t the babies I hated. It was that nobody ever </i>stayed<i>. My sisters and me, we grew up with a hundred uncles and no dads. If I had a kid... I’d want them to know exactly who their mom and dad are. I’d want them to know their mom chose to have them. Sober. Not in debt to anybody. Not because some patch told her to.") + " Her voice wobbles. " + say("And I’d want it to be with somebody who pulled me out of the gutter when they didn’t have to."),
            nurseryJobOn() && atNursery() ? say("I’m already at the nursery every day anyway. I’d get to see them grow up right there.") :
                say("There’s that nursery of yours on Tavros. Real nice one. The kids would be safe there, and I could see them whenever we’re docked. Maybe more, if you ever wanted me working there.") + " She tugs at a lock of hair. " + say("I’ve thought about it. Just a little."),
            say("So, um.") + " Reaha takes a deep breath and looks you right in the eye, as brave as you’ve ever seen her. " + say("Do you actually mean it? ‘Cause if you do... I think I’d like that. A lot.")
        );
    }
    function yesText() {
        return para(
            "You take her hands and tell her yes. You mean it.",
            "Reaha lets out a happy little moo before she can stop herself, then claps a hand over her mouth, mortified, and then she’s laughing and crying at the same time and hugging you so hard her enormous chest squashes flat against you. " + say("Okay! Okay. Wow. I’m skipping my shot, then. The last one’s about worn off anyway."),
            "She pulls back to wipe her eyes on her wrist. " + say("It might take a while, you know. I don’t want you counting days or anything.") + " A wicked little grin creeps onto her face. " + say("But I bet we can have a lot of fun trying.")
        );
    }
    function notYetText() {
        return para(
            "You tell her you want to think about it a little longer before either of you decides.",
            "Reaha nods quickly, and if she’s disappointed, she hides it under a smile. " + say("No, that’s good. That’s smart. It’s a big deal.") + " She bumps her shoulder against yours. " + say("I’m not going anywhere. Ask me again whenever you want, okay?")
        );
    }
    function announceText() {
        var twins = count() > 1;
        return para(
            "Reaha’s practically vibrating when you find her. She’s holding a little medical readout in both hands like it might bite her, and she’s been crying, but she’s grinning so wide it has to hurt.",
            say("I went in for my checkup,") + " she blurts out before you can say a word. " + say("Like, my regular one. And the med-bot did the scan, and then it did the scan again, and then it said congratulations, and I said for </i>what<i>, and...") + " She shoves the readout into your hands. " + say("[pc.name]. I’m pregnant."),
            twins ? say("And it’s twins.") + " She half-laughs, half-sobs. " + say("Two! Mom would be so proud. Ugh. Don’t tell her I said that.") :
                say("About two weeks along. Everything’s totally normal, the bot said. Totally normal!") + " She laughs, high and giddy. " + say("I’ve never been totally normal at anything in my life."),
            "She throws her arms around you, and whatever you say next gets lost somewhere in a long, happy, slightly milky hug."
        );
    }
    function birthNewsText() {
        var n = num("TN_RF_LAST_COUNT") || 1, girls = num("TN_RF_LAST_GIRLS");
        var who = n === 1 ? (girls ? "a little girl" : "a little boy") : babyWord(n, girls);
        return para(
            "Reaha looks exhausted, a little deflated, and happier than you have ever seen her.",
            say("You missed it!") + " she says, then waves both hands before you can apologise. " + say("No, no, I’m not mad. It all happened super fast at the nursery. The nurse droids were amazing. And look, look.") + " She holds out her codex. On the screen, swaddled in a nursery blanket, " + (n === 1 ? "is" : "are") + " " + who + ", pink and wrinkly and fast asleep" + (n === 1 ? "." : ", curled up together."),
            say("They know who their mom is,") + " Reaha says softly, tracing the screen with her thumb. " + say("And they’re gonna know who their " + P(function () { return pc.mf("dad", "mom"); }, "other parent") + " is, too. Every single day.") + " She sniffles. " + say("Come see them when we’re on Tavros, okay? The nursery’s got them all set up."),
            "She leans into you for a long while, and neither of you says much of anything."
        );
    }
    function bellyLine() {
        if (!told() || progress() < 0.33) return "";
        var p = progress(), twins = count() > 1;
        if (p < 0.6) return "Reaha’s belly has started to round out, a soft little swell under her massive breasts that she keeps patting absently. Her milk’s been coming in heavier than ever, too.";
        if (p < 0.85) return "Reaha is very obviously pregnant now" + (twins ? " with your twins" : "") + ", her belly round and full under her swollen, leaking breasts. She’s taken to waddling, and pretends to be annoyed when you notice.";
        return "Reaha is close to term" + (twins ? " with your twins" : "") + ", her belly huge and taut, and she spends most of her time propped up on pillows with a hand on the bump, feeling for kicks. " + say("Any day now,") + " she keeps telling you, half excited and half terrified.";
    }
    function appearanceLine() {
        if (!told() || progress() < 0.33) return "";
        var p = progress(), twins = count() > 1;
        return "<b>She’s pregnant with your " + (twins ? "twins" : "child") + "</b>, " + (p < 0.6 ? "and her belly has just started to show." : p < 0.85 ? "and her belly is round and heavy with it." : "and her belly is huge and taut; she’s due any day now.");
    }
    function crewLine() {
        if (!told() || progress() < 0.33) return "";
        return progress() < 0.85 ? " She’s rubbing her pregnant belly, humming to herself." : " She’s moving slowly these days, one hand always on her big, pregnant belly.";
    }
    function kidsText() {
        var n = kids(), age = sinceBirth(), girls = num("TN_RF_DAUGHTERS"), boys = num("TN_RF_SONS");
        var names = (girls ? girls + (girls === 1 ? " daughter" : " daughters") : "") + (girls && boys ? " and " : "") + (boys ? boys + (boys === 1 ? " son" : " sons") : "");
        var last = num("TN_RF_LAST_COUNT") || 1;
        var stage;
        if (age < 60 * DAY) stage = "The newest " + (last > 1 ? "ones are" : "one is") + " still tiny. Reaha says the nurse droids keep trying to give " + (last > 1 ? "them" : "the baby") + " formula and she keeps telling them " + say("absolutely not, I’ve got this covered") + ", and then laughs until she snorts.";
        else if (age < 365 * DAY) stage = "They’re crawling now and getting into everything. Reaha shows you a video of one of them pulling a nurse droid’s sensor stalk with great determination.";
        else stage = "They’re walking and babbling and growing like weeds. Reaha has started reading to them at bedtime whenever she can, and shows you a picture of " + (n > 1 ? "them" : "your little one") + " in a pair of tiny cowboy boots she swears she didn’t buy.";
        return para(
            "You ask about the kids, and Reaha lights up at once. Out comes her codex, and the pictures follow: " + names + ", safe and sound in the Tavros nursery.",
            stage,
            say("I used to be so scared I’d turn into my mom,") + " she says quietly, when she’s shown you every picture twice. " + say("Turns out I just turned into a mom. That’s different. That’s really different.")
        );
    }

    /* ---------- Menus ---------- */
    var backTo = null;
    function goBack() {
        if (typeof backTo === "function") return backTo();
        P(function () { window.curedReahaApproach(); });
    }
    function scene(text, back) {
        clearMenu();
        clearOutput();
        P(function () { reaha.header(); });
        P(function () { author("TN"); });
        output(text);
        addButton(0, "Next", back || goBack);
    }
    function childrenTalk() {
        clearMenu();
        clearOutput();
        P(function () { reaha.header(); });
        P(function () { author("TN"); });
        P(function () { processTime(10 + rnd(5)); });
        output(childrenTalkText());
        addButton(0, "Yes, Let’s", function () {
            setF("TN_RF_OK", 1);
            setF("TN_RF_PAUSED", undefined);
            scene(yesText());
        }, "Yes, Let’s", "Tell her you want children with her. She’ll stop getting her contraceptive shots.");
        addButton(1, "Not Yet", function () { scene(notYetText()); }, "Not Yet", "Tell her you need more time. You can ask again whenever you like.");
    }
    function familyMenu() {
        clearMenu();
        clearOutput();
        P(function () { reaha.header(); });
        P(function () { author("TN"); });
        var lines = [];
        if (told()) {
            var p = progress();
            lines.push("Reaha is " + (p < 0.33 ? "in her first trimester" : p < 0.66 ? "in her second trimester" : "in her third trimester") + (count() > 1 ? " with your twins" : "") + ". " + say("The bot says everything’s perfect,") + " she tells you proudly, then wrinkles her nose. " + say("It also says I have to stop eating pickles with ice cream. Which, rude."));
        } else if (pregnant()) {
            lines.push("You talk about the family you’re hoping for. Reaha’s due for a checkup soon, she says, and gives you a look you can’t quite read.");
        } else if (paused()) {
            lines.push("You talk about the family you might have someday. For now Reaha’s back on her shots, like you agreed. " + say("Whenever you’re ready,") + " she says, and means it.");
        } else {
            lines.push("You talk about the family you’re hoping for. Reaha stopped getting her shots " + (kids() ? "again after the last birth" : "after you decided") + ". " + say("No pressure,") + " she says, then grins. " + say("Okay, maybe a little pressure. The fun kind."));
        }
        if (kids()) lines.push("You have " + kids() + " " + (kids() === 1 ? "child" : "children") + " together in the Tavros nursery.");
        output(para.apply(null, lines));
        var b = 0;
        if (kids()) addButton(b++, "Our Kids", function () { scene(kidsText(), familyMenu); }, "Our Kids", "Ask Reaha how your children are doing.");
        if (!pregnant()) {
            if (paused()) addButton(b++, "Try Again", function () {
                setF("TN_RF_PAUSED", undefined);
                scene(para("You tell Reaha you’d like to try for a baby again.", "Her tail swishes so hard it thumps the bed. " + say("Then I’m skipping my next shot.") + " She leans in and kisses you, slow and warm. " + say("Thanks, [pc.name].")), familyMenu);
            }, "Try Again", "She stops getting her contraceptive shots again.");
            else addButton(b++, "Take a Break", function () {
                setF("TN_RF_PAUSED", 1);
                scene(para("You tell Reaha you’d like to wait a while before trying for " + (kids() ? "another" : "a baby") + ".", "She nods. " + say("Sure thing. I’ll swing by the med bay for a shot.") + " She squeezes your hand. " + say("Just tell me when you’re ready. No rush.")), familyMenu);
            }, "Take a Break", "Ask her to go back on her contraceptive shots for now.");
        }
        addButton(14, "Back", goBack);
    }
    // The news she has to tell you, once: wherever you meet her next.
    function news() {
        if (!on() || !eligible()) return "";
        if (num("TN_RF_BIRTH_NEWS") === 1) { setF("TN_RF_BIRTH_NEWS", undefined); return birthNewsText(); }
        if (knows() && !told()) { setF("TN_RF_TOLD", 1); return announceText(); }
        return "";
    }
    function familyButton(slot, back) {
        if (!on() || !eligible()) return;
        backTo = back || null;
        if (!agreed()) addButton(slot, "Children?", childrenTalk, "Children?", "Ask Reaha whether she’d ever want to have kids. With you.");
        else addButton(slot, "Our Family", familyMenu, "Our Family", told() ? "Talk with Reaha about the baby." : kids() ? "Talk with Reaha about your family." : "Talk with Reaha about the family you’re hoping for.");
    }

    /* ---------- Hooks called by the .mod ---------- */
    // End of her quarters' greeting: news first, otherwise her belly.
    function approach() {
        if (!on() || !eligible()) return;
        var t = news() || bellyLine();
        if (t) output("\n\n" + t);
    }
    function appearance() {
        if (!on() || !eligible()) return;
        var t = appearanceLine();
        if (t) output("\n\n" + t);
    }
    function crewBlurb() {
        return P(function () { return on() && eligible() ? crewLine() : ""; }, "");
    }
    function talkButton(slot) {
        familyButton(slot, function () { P(function () { window.curedReahaApproach(); }); });
    }

    /* ---------- At the nursery (Reaha's Nursery Job): news and the Family button in her milk bank menu ---------- */
    function hookNursery() {
        if (typeof window.addButton !== "function") return;
        var mk = function (orig) {
            return function (slot, label, fn, ttH, ttB) {
                var r = orig.apply(this, arguments);
                if (slot === 0 && label === "Her Work" && typeof ttB === "string" && ttB.indexOf("Ask Reaha how the job") === 0 && atNursery()) {
                    P(function () {
                        if (!on() || !eligible()) return;
                        var t = news() || bellyLine();
                        if (t) output("\n\n" + t);
                        familyButton(4, function () { P(function () { mainGameMenu(); }); });
                    });
                }
                return r;
            };
        };
        if (typeof window.tnWrap === "function") window.tnWrap(window, "addButton", MARK, mk);
        else {
            for (var g = window.addButton, i = 0; g && i < 500; g = g.__tnOriginal, i++) if (g[MARK]) return;
            var orig = window.addButton, w = mk(orig);
            w[MARK] = true; w.__tnOriginal = orig;
            window.addButton = w;
        }
    }

    /* ---------- Pregnancy list (Pregnancy_v2.9.js) ---------- */
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "tn-reaha-family",
        list: function () {
            if (!on() || !pregnant()) return [];
            return [{
                id: "Reaha",
                label: "Reaha",
                type: "Reaha (your " + (count() > 1 ? "twins" : "baby") + ")",
                quantity: count(),
                total: term(),
                left: Math.max(0, term() - elapsed()),
                paused: held(),
                advance: function (m) {
                    setF("TN_RF_PREG_START", num("TN_RF_PREG_START") - Math.max(0, Number(m) || 0));
                    tick();
                },
                birth: function () { giveBirth(); },
                setPaused: function (yes) {
                    if (yes && !held()) setF("TN_RF_PREG_HOLD", now());
                    else if (!yes && held()) { setF("TN_RF_PREG_START", num("TN_RF_PREG_START") + (now() - num("TN_RF_PREG_HOLD"))); setF("TN_RF_PREG_HOLD", undefined); }
                },
                clear: function () { clearPreg(); }
            }];
        }
    });

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see how Reaha is doing.";
        var L = [];
        L.push("Once Reaha is cured and free of her debt to you, ask her Children? in her Talk menu. If she agrees, she can get pregnant from your cock in Milk Reaha (when you fit her) and Amazon Reaha’s Plow the Cow. She tells you about two weeks in, gives birth at term in the Tavros nursery, and the kids stay there.");
        L.push("<b>Cured:</b> " + (cured() ? "Yes" : "Not yet"));
        L.push("<b>Debt freed:</b> " + (debtFree() ? "Yes" : "Not yet (she needs to be free of her debt to you)"));
        L.push("<b>Where she is:</b> " + (onShip() ? "On your ship" : atNursery() ? "Working at the Tavros nursery" : "Not on your crew"));
        L.push("<b>Agreed to children:</b> " + (agreed() ? (paused() ? "Yes, taking a break" : "Yes") : "Not yet"));
        L.push("<b>Pregnant:</b> " + (pregnant() ? "Yes, day " + pregDay() + " of " + Math.round(term() / DAY) + (count() > 1 ? ", twins" : "") + (held() ? " (paused)" : "") + (told() ? "" : " (she hasn’t told you yet)") : "No"));
        L.push("<b>Children with Reaha:</b> " + kids());
        L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for the next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"agree\">Skip Talk: She Agrees</button><button data-mod-act=\"conceive\">Make Her Pregnant</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Give Birth Now</button>");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Cured Reaha can have Steele’s children once she’s free of her debt and agrees. Off = no new pregnancies and no Children?/Our Family buttons; a pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "agree") { setF("TN_RF_OK", 1); setF("TN_RF_PAUSED", undefined); }
                if (act === "conceive" && !pregnant()) conceive();
                if (act === "skip" && pregnant()) setF("TN_RF_PREG_START", num("TN_RF_PREG_START") - 14 * DAY);
                if (act === "birth" && pregnant()) giveBirth();
                return true;
            }
        });
        return true;
    }

    window.tnReahaFamily = {
        version: "3.3",
        afterSex: function (why) { return P(function () { return afterSex(why); }, false); },
        approach: function () { P(approach); },
        appearance: function () { P(appearance); },
        crewBlurb: crewBlurb,
        talkButton: function (slot) { P(function () { talkButton(slot); }); },
        pregnant: function () { return on() && pregnant(); },
        told: function () { return on() && told(); },
        progress: function () { return on() ? progress() : 0; },
        kids: kids,
        _test: { conceive: conceive, giveBirth: giveBirth, tick: tick, news: news, childrenTalk: childrenTalk, familyMenu: familyMenu, bellyLine: bellyLine, settings: settings, pageHtml: pageHtml }
    };

    var tries = 0;
    function boot() {
        hookNursery();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { hookNursery(); tick(); }, 1000);
    dbg("loaded");
})();
