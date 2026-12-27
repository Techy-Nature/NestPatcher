/* TN Krissy on Canadia for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston, from a player's suggestion: meet Krissy again on Canadia Station
   after giving her a ride there in her holiday event. Runtime only, no .mod file.

   - Unlocks once the game's holiday event ended with Steele flying her to Canadia Station
     (flags.KRISSY_INTRO_RESULT 0, 1, 2 or 3). Turning her down (-1) means she never shows.
     She turns up a day after the ride (straight away if the ride was in an earlier year).
   - Where: the hallway outside the Pump House (CANADA3) from 8:00 to 16:59, and Kui Country Bar
     and Lodge (CANADA5) from 17:00 to 23:59. "Krissy" button in the first free slot.
   - The first meeting changes with how her ride went, from the game's own flag:
       0 ride only: she thanks Steele and they start out as friends; after two hangouts she asks
         about being more (Yes / Not Yet / Just Friends), or Steele can ask her first.
       1 Throbb: she had it removed for her defense but kept a vial for Steele; Throbb Again
         grows it back with both saying yes, then Her Cock.
       2 Gush: her chest never went back down; Milk Her.
       3 Ribbon: she still wears a strip as a choker; Ribbon Play, with a safeword.
     Sexed starts ask whether Steele wants to pick up where they left off or just be friends.
   - Menu: Talk (Her, Her Thesis, That Night, Juniper, Canadia, About Us, Her Cock), Hang Out
     (dinner, drinks, watching ships), Sex (Fuck Her, Eat Her Out, Her Turn, plus the extras
     above). Every sex scene is at her place and runs 7+ paragraphs.
   - Settings: Options > TN Mod Settings > "Krissy on Canadia": show her on/off, meet her any time.
   Flags (saved with the game): TN_KRISSY_HOME, TN_KRISSY_SEEN, TN_KRISSY_FIRST, TN_KRISSY_DID,
   TN_KRISSY_LOVERS, TN_KRISSY_FRIENDS, TN_KRISSY_AFF, TN_KRISSY_HANGOUTS, TN_KRISSY_ASKED,
   TN_KRISSY_SEXED, TN_KRISSY_COCK, TN_KRISSY_TALKED. */
(function () {
    "use strict";
    if (window.tnKrissyCanadia) return;

    var MOD_ID = "TN_KrissyCanadia";
    var NAME = "Krissy on Canadia";
    var STORE = "tn.krissyCanadia.v1";
    var HALL = "LIBERTERIA.CANADIA STATION.CANADA3";
    var BAR = "LIBERTERIA.CANADIA STATION.CANADA5";
    var MARK = "__tnKrissyCanadia";
    var SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [KrissyCanadia] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[KrissyCanadia] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function F(k, d) { return P(function () { var v = window.flags[k]; return v === undefined ? d : v; }, d); }
    function setF(k, v) { P(function () { window.flags[k] = v; }); }
    function N(k) { return Number(F(k, 0)) || 0; }
    // The game's addButton is (slot, label, func, arg, tooltip header, tooltip body).
    function addButton(slot, label, fn, header, body) {
        if (arguments.length <= 3) return window.addButton(slot, label, fn);
        return window.addButton(slot, label, fn, null, header, body);
    }

    var settings = { on: true, anytime: false };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.on === false) settings.on = false;
        if (raw.anytime === true) settings.anytime = true;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- State ---------- */
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function hour() { return P(function () { return window.hours; }, 12); }
    function result() { var r = F("KRISSY_INTRO_RESULT", undefined); return r === undefined ? NaN : Number(r); }
    function unlocked() { var r = result(); return r >= 0 && r <= 3 && !!F("MET_KRISSY", 0); }
    // Bits for the nights the game says they had: 2 Throbb, 4 Gush, 8 Ribbon.
    function syncDid() {
        var r = result();
        if (r >= 1 && r <= 3 && !(N("TN_KRISSY_DID") & (1 << r))) setF("TN_KRISSY_DID", N("TN_KRISSY_DID") | (1 << r));
    }
    function did(n) { return !!(N("TN_KRISSY_DID") & (1 << n)); }
    function throbbed() { return did(1); }
    function milky() { return did(2); }
    function ribbon() { return did(3); }
    function sexedEver() { return N("TN_KRISSY_DID") > 0 || N("TN_KRISSY_SEXED") > 0; }
    function met() { return N("TN_KRISSY_SEEN") > 0; }
    function lovers() { return N("TN_KRISSY_LOVERS") === 1; }
    function friends() { return N("TN_KRISSY_FRIENDS") === 1; }
    function hasCock() { return N("TN_KRISSY_COCK") === 1; }
    function aff() { return N("TN_KRISSY_AFF"); }
    function addAff(n) { setF("TN_KRISSY_AFF", Math.max(0, Math.min(100, aff() + n))); }
    function talkedOnce(key, n) {
        var list = String(F("TN_KRISSY_TALKED", ""));
        if (("," + list + ",").indexOf("," + key + ",") >= 0) return;
        setF("TN_KRISSY_TALKED", list ? list + "," + key : key);
        addAff(n || 3);
    }
    // When she got home. Set the first time the mod sees the drop-off.
    function syncHome() {
        if (!unlocked()) return;
        syncDid();
        if (F("TN_KRISSY_HOME", undefined) !== undefined) return;
        var earlierYear = P(function () { return Number(window.flags.KRISSY_YEAR) < Number(window.getWinterEventYear()); }, false);
        setF("TN_KRISSY_HOME", earlierYear ? now() - 2880 : now());
        dbg("Krissy is home on Canadia (" + (earlierYear ? "ride was in an earlier year" : "from now") + ")");
    }
    function available() {
        if (!modOn() || !settings.on || !unlocked()) return false;
        syncHome();
        if (settings.anytime) return true;
        return now() >= Number(F("TN_KRISSY_HOME", now())) + 1440;
    }
    // Where she is right now: "hall", "bar" or null.
    function spot() {
        if (settings.anytime) return "any";
        var h = hour();
        if (h >= 8 && h < 17) return "hall";
        if (h >= 17) return "bar";
        return null;
    }
    function hereIn(which) {
        var s = spot();
        return s === "any" || s === which;
    }

    /* ---------- Steele ---------- */
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function pcCock() { return P(function () { return pc.hasCock(); }, false); }
    function pcPussy() { return P(function () { return pc.hasVagina(); }, false); }
    function hardlight() { return P(function () { return pc.hasHardLightEquipped(); }, false); }
    // A cock that fits her (the game's own ribbon scene uses 250), -1 for a hardlight strap-on, null for neither.
    function tool() {
        var i = P(function () { return pc.hasCock() ? pc.cockThatFits(250) : -1; }, -1);
        if (i >= 0) return i;
        return hardlight() ? -1 : null;
    }
    function ck(i) { return i >= 0 ? "[pc.cock " + i + "]" : "hardlight strap-on"; }
    function cHead(i) { return i >= 0 ? "[pc.cockHead " + i + "]" : "glowing tip of your strap-on"; }
    function dressDesc() {
        return "a shimmery red dress trimmed in white fur" + (ribbon() ? ", the glowing red ribbon tied at her throat like a lace choker" : "");
    }

    /* ---------- Presentation ---------- */
    function show(nude) {
        var b = "KRISSY";
        if (nude) b = hasCock() ? "KRISSY_NUDE_THROBB" : milky() ? "KRISSY_NUDE_GUSH" : "KRISSY_NUDE";
        P(function () { showBust(b); });
        P(function () { showName("Krissy"); });
        P(function () { author("Claude"); });
    }
    function chest() { return milky() ? "heavy, milk-swollen tits" : "big, bouncy tits"; }

    /* ---------- Room hooks ---------- */
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) if (!P(function () { return window.hasButton(SLOTS[i]); }, false)) return SLOTS[i];
        return -1;
    }
    function roomLine(which) {
        if (which === "hall") {
            return "\n\n<b>Krissy</b> is curled up on a bench beside one of the planters, a datapad propped on her knees and a mug of something steaming next to her. The brass bells on her anklets give a little jingle every time she bounces her hoof." +
                (milky() ? " Her dress is working overtime to hold her chest in." : "") + (ribbon() ? " A glowing red ribbon circles her throat." : "");
        }
        return "\n\n<b>Krissy</b> has claimed a booth near the lodge’s big stone hearth, " + (hour() >= 21 ? "a half-finished cider in front of her and her cheeks a little pink." : "nursing a mug of mulled cider and people-watching.") +
            " She spots you and waves with her whole arm" + (milky() ? ", which makes a lot more of her wave than just the arm." : ".");
    }
    function addHere(which) {
        try {
            if (!available() || !hereIn(which)) return;
            var slot = firstFree();
            if (slot < 0) return;
            P(function () { window.output(roomLine(which)); });
            addButton(slot, "Krissy", function () { approach(which); }, "Krissy", met() ? "Go say hi to Krissy." : "That’s Krissy, the deer-girl you flew here for the holidays!");
        } catch (err) { dbg("room hook: " + (err && err.message || err)); }
    }
    function wrapRoom(orig, which) {
        var w = function () {
            var r = orig.apply(this, arguments);
            if (r) return r;
            addHere(which);
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    function hookRoom(fq, which) {
        var room = P(function () { return typeof window.findRoomByName === "function" ? window.findRoomByName(fq) : null; }, null);
        if (!room || typeof room.runOnEnter !== "function") return false;
        if (!room.runOnEnter[MARK]) room.runOnEnter = wrapRoom(room.runOnEnter, which);
        return true;
    }
    function install() { var a = hookRoom(HALL, "hall"), b = hookRoom(BAR, "bar"); return a && b; }

    /* ---------- Meeting ---------- */
    function approach(where) {
        clearOutput();
        show(false);
        syncDid();
        if (!met()) { firstMeet(where); return; }
        var g;
        if (lovers()) {
            g = "Krissy squeals when she sees you coming and hops up to throw her arms around your neck, pressing a kiss to your " + (taur() ? "cheek as she stretches up on her hooves" : "lips") + ". " + say("Heya, gorgeous! Look who it is!") + " She keeps an arm hooked around you even after she lets go, like she’s afraid you’ll fly off again.";
        } else if (friends()) {
            g = "Krissy grins and scoots over to make room for you. " + say("Hey, Captain! C’mon, sit, sit. You’re my favorite person to see around here, ya know that?");
        } else {
            g = "Krissy lights up when she spots you, waving you over. " + say("[pc.name]! Hi! I was literally just thinking about you. Sit with me?") + " She tucks her hair behind one ear and gives you a sweet, slightly shy smile.";
        }
        output(para(g, where === "hall" ? "She sets her datapad aside, which is all the invitation you need." : "She slides her mug to the side so you can lean on the table.", "She’s wearing " + dressDesc() + "."));
        menu();
    }
    function firstMeet(where) {
        var r = result();
        setF("TN_KRISSY_SEEN", 1);
        setF("TN_KRISSY_FIRST", r);
        syncDid();
        var spot = where === "hall" ? "Krissy looks up from her datapad as you walk past and does a double take so hard her mug nearly goes over." : "Krissy looks up from her cider as you walk past her booth and nearly knocks the mug over getting out of her seat.";
        var call = say("Oh my gosh. [pc.name]? <b>[pc.name]!</b>") + " She clip-clops over as fast as her hooves will carry her, the sleigh bells on her anklets jingling like crazy, and wraps you up in a hug that smushes her " + chest() + " right against you.";
        var L;
        if (r === 0) {
            L = [spot, call,
                say("I never got to thank you properly! You were the only one who’d even stop, ya know? Everybody else was all ‘busy busy busy’ and you just let me hop on like it was nuttin’.") + " She steps back, keeping hold of your hands, and looks you over like she wants to make sure you’re real. " + say("I made it home in time for everything. My presentation, my roommate’s holiday party, all of it. That was all you."),
                "She’s wearing " + dressDesc() + ", just like when you met her, and she does a cute little twirl when she catches you noticing. " + say("Juniper says it’s my ‘lucky dress’ now. Because it got me a ride with the nicest captain in the sector."),
                "Her cheeks color under her chocolate fur. " + say("Anyway! I’m around here a lot. Studying out in the hall during the day, and Kui Country’s got the best cider on the station once the sun’s ‘down,’ or whatever counts as down on a station. Come find me sometime? I’d really, really like that.")];
            output(para.apply(null, L));
            menu();
            return;
        }
        var night = r === 1
            ? "She leans in close, lowering her voice. " + say("I, um... I got rid of it. For my defense. I couldn’t exactly stand up in front of a committee with </i>that<i> tenting my dress.") + " She bites her lip and pats her purse. " + say("But I kept a vial. Just in case a certain captain came back and wanted to... take my virginity all over again.")
            : r === 2
                ? "She glances down at herself and laughs, cupping the undersides of her chest. They’re every bit as huge as when you left her, and the front of her dress has two damp little spots. " + say("Sooo, the doctor said these would ‘settle down’ in a couple months.") + " She jiggles them for emphasis. " + say("They did not settle down. They are very much still up. And still... <i>leaky</i>.") + " She giggles. " + say("Not that I’m complaining, I just keep thinking about who I’d </i>like<i> to help me with that.")
                : "She tugs at the glowing red ribbon tied around her throat. It brightens under her fingers and she shivers. " + say("Recognize this? I kept the whole spool. Juniper thinks it’s a fashion statement.") + " She flashes you a wicked little grin. " + say("It is </i>not<i> a fashion statement. Every time it tingles I think about you tying me up on that ship.");
        L = [spot, call,
            say("Hi! Hi, hi, hi. You came! I mean, you probably didn’t come for </i>me<i>, but you’re here, so I’m counting it.") + " She doesn’t let go of you. " + say("I made it home in time for everything. My presentation, the party, all of it."),
            night,
            "She’s wearing " + dressDesc() + ". You can’t help noticing she’s standing a lot closer than a friend would.",
            say("So, um.") + " She fiddles with the fur trim of her neckline, suddenly a little bashful. " + say("I had a really, really good time with you. And I’d really like to do it again. But I also know it was kind of a holiday thing, and if you’d rather we just hang out and be friends, that’s totally okay too. I mean it. What do you want?")];
        output(para.apply(null, L));
        clearMenu();
        addButton(0, "Pick It Up", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_LOVERS", 1); setF("TN_KRISSY_FRIENDS", 0); addAff(15);
            output(para("You tell her you’d like nothing more than to pick up right where you two left off.",
                "Krissy makes a happy little noise and kisses you, quick and soft and tasting faintly of cider and chocolate lipstick. " + say("Yes! Okay! Good. Great.") + " She hides her face against your shoulder for a second. " + say("Sorry, I’m just really happy. Come find me whenever you want, okay? Day or night. Well, mostly day or evening, I do sleep sometimes."),
                "She pulls back with a grin, her white tail-tuft flicking behind her."));
            menu();
        }, "Pick It Up", "Tell her you’d love to pick up where you left off.");
        addButton(1, "Just Friends", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_FRIENDS", 1); setF("TN_KRISSY_LOVERS", 0); addAff(8);
            output(para("You tell her that night was something special, but you’d like to keep things friendly from here.",
                "Krissy nods, and if she’s disappointed she hides it well. " + say("Totally fair! You’re a busy captain, you’ve got a whole galaxy to save or whatever.") + " She bumps her shoulder against yours. " + say("I still want to see you, though. Friends hang out. Friends get cider. Deal?"),
                "You shake on it. She turns it into a hug anyway."));
            menu();
        }, "Just Friends", "Tell her you’d rather just be friends. She’s fine with that.");
    }

    function menu() {
        clearMenu();
        addButton(0, "Talk", talkMenu, "Talk", "Chat with Krissy.");
        addButton(1, "Hang Out", hangMenu, "Hang Out", "Spend some time with her.");
        if (lovers()) addButton(2, "Sex", sexMenu, "Sex", "Head back to her place.");
        else if (friends()) addDisabledButton(2, "Sex", "Sex", "You told her you’d rather just be friends. Talk > About Us if you change your mind.");
        else addDisabledButton(2, "Sex", "Sex", "You two haven’t gotten there yet. Hang out with her, or ask her yourself under Talk > About Us.");
        addButton(14, "Leave", function () { mainGameMenu(); }, "Leave", "Say goodbye for now.");
    }

    /* ---------- Talk ---------- */
    function talkMenu() {
        clearOutput(); show(false);
        output("What do you want to talk to Krissy about?");
        clearMenu();
        addButton(0, "Her", talkHer, "Her", "Ask about her.");
        addButton(1, "Her Thesis", talkThesis, "Her Thesis", "Ask how her presentation went.");
        addButton(2, "That Night", talkNight, "That Night", "Bring up the ride here.");
        addButton(3, "Juniper", talkJuniper, "Juniper", "Ask about her roommate.");
        addButton(4, "Canadia", talkCanadia, "Canadia", "Ask what she thinks of the station.");
        addButton(5, "About Us", talkUs, "About Us", "Talk about where the two of you stand.");
        if (hasCock()) addButton(6, "Her Cock", talkCock, "Her Cock", "Ask how she’s liking the extra equipment.");
        addButton(14, "Back", function () { clearOutput(); show(false); output("Krissy waits for you to pick something else."); menu(); }, "Back", "");
    }
    function done(key, text) {
        clearOutput(); show(false);
        output(text);
        talkedOnce(key, 3);
        P(function () { processTime(10 + rand(10)); });
        talkMenu2();
    }
    function talkMenu2() { clearMenu(); addButton(0, "Next", talkMenu); }

    function talkHer() {
        done("her", para(
            "You ask Krissy to tell you a little about herself, now that the two of you aren’t rushing across the void to make a deadline.",
            say("Oh gosh, okay. Um.") + " She tucks her legs up under her. " + say("I grew up on a dairy colony way out past the Vesperia relay. Big family. Like, </i>big<i> big. Seven sisters, two brothers, and a whole herd of cousins. It snows eight months of the year, so you either learn to love the cold or you go nuts.") + " She grins. " + say("I learned to love the cold. And parties. When it’s dark that long, you throw a </i>lot<i> of parties."),
            say("Everybody figured I’d stay and run the creamery with my mom, but I wanted to see stuff. So I got a scholarship, packed one bag, and caught a freighter to the first school that’d take me.") + " She shrugs, bells jingling. " + say("Eight years later, here I am. Still not great at packing, though. You saw."),
            milky() ? "She glances down at her overflowing neckline and snorts. " + say("Mom would think these were </i>hilarious<i>, by the way. Runs in the family, I guess. Sorta.") : "",
            "She bumps her hoof against your " + (taur() ? "foreleg" : "[pc.foot]") + ". " + say("Your turn sometime, okay? I wanna hear about all your space adventures.")
        ));
    }
    function talkThesis() {
        done("thesis", para(
            "You ask how her presentation went. She did make it back in time, after all.",
            "Krissy sits up so fast her bells ring. " + say("I passed! I </i>passed<i>! Doctor Krissy, thank you very much.") + " She does a little seated dance. " + say("Okay, technically I have to finish some revisions before they hand me the fancy hat, but the committee signed off. One of them even cried a little. In the good way."),
            "When you ask what it was about, she lights up even more. " + say("Winter festivals! How frontier colonies make their own holidays. Like, everybody brings old Terran stuff with them, right? Lights and gifts and songs. But then a colony with three moons or no snow or a twenty-hour night has to figure out what that stuff </i>means<i> there, and they make up new stuff, and it’s all so pretty.") + " She sighs happily. " + say("I spent six years going to parties and calling it research. Best job ever."),
            say("Now I’m teaching an intro class over the extranet and trying to turn the whole thing into a book. Which means I’m back to sitting in hallways with a datapad.") + " She wrinkles her nose. " + say("But it’s a really nice hallway.")
        ));
    }
    function talkNight() {
        var f = Number(F("TN_KRISSY_FIRST", result()));
        var t;
        if (f === 0 && !sexedEver()) {
            t = para("You bring up the ride here, and Krissy groans and covers her face.",
                say("Oh no, don’t remind me. I was such a mess! Wandering up and down the docks in a party dress, asking strangers for a ride like some kinda holiday stray.") + " She peeks at you between her fingers. " + say("And then you were so nice about it. You didn’t even ask for anything."),
                "She’s quiet for a second, then smiles a little sideways at you. " + say("I did kinda wonder, though. On the way here. If you were gonna ask. I had a whole bag of party favors and everything.") + " Her ears flick. " + say("I mean, I’m not saying I </i>wanted<i> you to. I’m just saying I wondered. ...Okay, I’m a little bit saying I wanted you to."),
                lovers() ? "She leans over and kisses your cheek. " + say("Worked out anyway, huh?") : say("Anyway! Forget I said that. Unless you don’t want to forget it. Then don’t."));
        } else if (throbbed() && (f === 1 || did(1))) {
            t = para("You bring up the ride here, and Krissy’s ears go straight up.",
                say("You mean the night I grew a cock the size of my arm and lost my virginity to you all over your ship?") + " She says it a little too loudly and a couple of heads turn. She doesn’t care. " + say("Yeah, I think about it. A </i>lot<i>."),
                say("I didn’t know it’d feel like that. Like, I knew it’d feel </i>good<i>, but I didn’t know I’d get all... possessive? Every time I came I just wanted to fill you up more.") + " Her cheeks are burning under her fur. " + say("Juniper about died when I walked in the door with it. I had to explain the whole thing. Twice."),
                hasCock() ? "She shifts in her seat, and you notice the way her dress is bunched up in her lap. " + say("And now it’s back, so. Y’know. Thinking about it is a whole different thing.") : "She pats her purse with a meaningful little smile. " + say("Still got that vial, by the way. Whenever you want."));
        } else if (milky()) {
            t = para("You bring up the ride here, and Krissy laughs and hefts her chest in both hands.",
                say("You mean the night I turned myself into the galaxy’s cutest dairy cow? On purpose?") + " She shakes her head. " + say("I still can’t believe I did that. I just wanted to give you a fun surprise, and then the Gush kept going and going, and you were so </i>into<i> it."),
                say("I’ve got a pump now. Juniper keeps finding bottles in the fridge and asking if she’s allowed to have some.") + " She giggles. " + say("I always say yes. It’s really good in coffee, apparently."),
                "She leans in, her voice dropping. " + say("It’s not the same as when you did it, though. A pump doesn’t look at me like that."));
        } else {
            t = para("You bring up the ride here, and Krissy touches the glowing ribbon at her throat. It brightens instantly, and so do her cheeks.",
                say("You mean the night you tied me up in my own party ribbon and made me beg?") + " She sighs. " + say("Best holiday present ever. Nobody’s ever made me feel that... safe? And that crazy, at the same time."),
                say("The ribbon’s still doing its thing, by the way. It glows when I’m happy and it tingles when I’m, um. Thinking about stuff.") + " It pulses a soft red as she says it. " + say("So that’s embarrassing. Everybody on the station knows exactly when I’m horny now."),
                say("I bought Juniper a roll too. Like I said I would.") + " She winks. " + say("Let’s just say the walls in our place aren’t very thick."));
        }
        done("night", t);
    }
    function talkJuniper() {
        done("juniper", para(
            "You ask about the roommate she kept mentioning on the ride here.",
            say("Juniper! She’s the best. She’s a kui-tan, works maintenance on the station, so she’s always covered in grease and complaining about the air recyclers.") + " Krissy smiles fondly. " + say("We’ve lived together since my second year. She keeps me fed when I forget to eat, and I keep her from living off vending machine noodles."),
            throbbed() ? say("She took the whole ‘my roommate came home with a horse-sized dick’ thing really well, all things considered. She just said ‘nice,’ handed me a box of condoms and went back to bed.") :
                ribbon() ? say("She’s been wearing her ribbon to work. Under her coveralls. She thinks nobody notices it glowing. Everybody notices it glowing.") :
                    milky() ? say("She was really worried about my chest at first, like, ‘are you okay, do you need a doctor.’ Now she just leaves me notes on the fridge. ‘Out of milk. Please lactate.’") :
                        say("She was super worried when I was stuck out there. She had a whole search plan ready. Like, spreadsheets. When I told her a nice captain just gave me a ride, she wanted to send you a fruit basket."),
            say("You should come over sometime and meet her. She’s usually on night shift, though, so most of the time it’s just me and a lot of empty space.") + " Krissy gives you a look over the rim of her mug. " + say("Not that that’s a bad thing.")
        ));
    }
    function talkCanadia() {
        done("canadia", para(
            "You ask her what she thinks of Canadia Station.",
            say("I love it here. It’s kinda like home, honestly. All the wood and the plants, and everybody’s so friendly. And it’s cold, which, you know. Fur.") + " She ruffles the creamy fluff at her neckline. " + say("The station keeps it nice and chilly for the kui-tan, so I get to wear sweaters all year."),
            say("Kui Country’s the best place to be in the evenings. The cider’s amazing and there’s always somebody to talk to. ") + (P(function () { return !!window.flags.MALAI_QUEST_COMPONENTS_ACQUIRED; }, false) ? say("And the new diner out in the hall! Their pancakes are the size of my face.") : say("There’s a store out in the hall that’s been empty forever. I keep hoping somebody opens a diner in it.")),
            "She looks around the room with a happy little sigh. " + say("I always thought I’d leave after I finished school. But I don’t think I want to anymore. I think I’m home.")
        ));
    }
    function talkCock() {
        clearOutput(); show(false);
        output(para("You ask Krissy how she’s liking her new old cock.",
            "She flushes and squirms in her seat, and the shape under her dress twitches like it heard you. " + say("Um. A lot? Like, I don’t know if I’m supposed to like it this much. It’s gonna be a pain at my book signings."),
            say("I keep going back and forth on whether to keep it. Part of me thinks it’s a ‘special occasions’ thing, and part of me...") + " She trails off, glancing at you. " + say("What do you think? I mean, it’s my call, but I wanna know what you like."),
            "You get the feeling she’ll be happy either way."));
        clearMenu();
        addButton(0, "I Like It", function () {
            clearOutput(); show(false);
            output(para("You tell her you really like it on her.", "Krissy beams. " + say("Then it stays! Juniper’s gonna have to buy more condoms.") + " She shivers. " + say("Okay, now I’m thinking about it again. Ugh. You’re a menace.")));
            addAff(2);
            clearMenu(); addButton(0, "Next", talkMenu);
        }, "I Like It", "Tell her you like her with it. She keeps it.");
        addButton(1, "Your Call", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_COCK", 0);
            output(para("You tell her it’s her body and you’ll love it either way.",
                "Krissy smiles, soft and a little relieved. " + say("Okay. Then I think I’ll get it taken off again. For now. It’s a lot to carry around all day.") + " She pats her purse. " + say("I’ll keep another vial, though. Special occasions."),
                "<b>Krissy will get rid of her cock, and keep a Throbb vial for Throbb Again.</b>"));
            clearMenu(); addButton(0, "Next", talkMenu);
        }, "Your Call", "Tell her it’s her call. She’ll get it removed and keep a vial for next time.");
        addButton(14, "Back", talkMenu);
    }
    function talkUs() {
        clearOutput(); show(false);
        if (lovers()) {
            output(para("You bring up the two of you.", "Krissy laces her fingers through yours. " + say("I like what we’ve got. A lot.") + " She tilts her head. " + say("Is everything okay? You can tell me if you want to slow down. I won’t be mad, promise.")));
            clearMenu();
            addButton(0, "All Good", function () { clearOutput(); show(false); output(para("You tell her everything’s great.", "She kisses your knuckles. " + say("Good. Me too."))); addAff(1); clearMenu(); addButton(0, "Next", talkMenu); }, "All Good", "Reassure her.");
            addButton(1, "Just Friends", function () {
                clearOutput(); show(false);
                setF("TN_KRISSY_LOVERS", 0); setF("TN_KRISSY_FRIENDS", 1);
                output(para("You tell her, as gently as you can, that you’d like to go back to being friends.",
                    "Krissy’s ears droop for just a moment, then she nods. " + say("Okay. Thank you for telling me.") + " She squeezes your hand before she lets it go. " + say("You’re still my favorite captain. That doesn’t change."),
                    "<b>You and Krissy are friends now. You can ask her again under About Us.</b>"));
                clearMenu(); addButton(0, "Next", talkMenu);
            }, "Just Friends", "Tell her you’d like to just be friends.");
            addButton(14, "Back", talkMenu);
            return;
        }
        var opener = friends()
            ? "You bring up the two of you, and tell her you’ve been thinking about it, and you’d like to be more than friends after all."
            : "You bring up the two of you, and ask her straight out whether she’d like to be more than friends.";
        output(para(opener,
            "Krissy goes very still, and then her whole face lights up. " + say("Really? You mean it?") + " She doesn’t wait for you to answer before she grabs your hand. " + say("Yes. Yes, obviously, yes. I’ve kinda been hoping you’d ask since you walked in here the first time."),
            say("But, um, only if you’re sure. I don’t want you saying it just ‘cause I look sad and cute.") + " She bats her lashes. " + say("Even though I </i>am<i> sad and cute."),
            "She’s leaving it up to you."));
        clearMenu();
        addButton(0, "I’m Sure", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_LOVERS", 1); setF("TN_KRISSY_FRIENDS", 0); addAff(10);
            output(para("You tell her you’re sure.", "Krissy kisses you right there, cupping your face in both hands. When she finally pulls away she’s breathless and grinning. " + say("Okay. Good. My place is two decks up, by the way. Just so you know. For later. Or now.") + " She giggles. " + say("Or whenever you want."),
                "<b>You and Krissy are together. Sex is open in her menu.</b>"));
            clearMenu(); addButton(0, "Next", function () { clearOutput(); show(false); output("Krissy is still smiling at you."); menu(); });
        }, "I’m Sure", "Tell her you’re sure.");
        addButton(1, "Not Yet", function () {
            clearOutput(); show(false);
            output(para("You tell her you need a little more time to think about it.", "She nods. " + say("That’s okay. I’m not going anywhere.")));
            clearMenu(); addButton(0, "Next", talkMenu);
        }, "Not Yet", "Take a little more time.");
    }

    /* ---------- Hang out ---------- */
    function hangMenu() {
        clearOutput(); show(false);
        output("What do you want to do with Krissy?");
        clearMenu();
        var diner = P(function () { return !!window.flags.MALAI_QUEST_COMPONENTS_ACQUIRED; }, false);
        addButton(0, diner ? "Pump House" : "Noodle Cart", function () { hangout("dinner"); }, diner ? "Pump House" : "Noodle Cart", diner ? "Grab a meal at the diner in the hall." : "Grab a bowl of noodles from the cart by the transport belts.");
        addButton(1, "Cider", function () { hangout("cider"); }, "Cider", "Share a couple of mugs at Kui Country.");
        addButton(2, "Watch Ships", function () { hangout("ships"); }, "Watch Ships", "Find a window and watch the ships come and go.");
        addButton(14, "Back", function () { clearOutput(); show(false); output("Krissy waits to see what you want to do."); menu(); }, "Back", "");
    }
    function hangout(kind) {
        clearOutput(); show(false);
        var diner = P(function () { return !!window.flags.MALAI_QUEST_COMPONENTS_ACQUIRED; }, false);
        var L;
        if (kind === "dinner") {
            L = [diner
                ? "You take Krissy to the Pump House out in the hall. She orders a stack of pancakes taller than her head and a milkshake with two straws, then pushes the second straw your way without a word."
                : "You and Krissy grab a couple of steaming bowls from the noodle cart by the transport belts and find a bench under the planters. She slurps hers with zero shame and gets broth on her nose.",
                say("This is my favorite. Real food, a cute captain, nobody asking me about citation formats.") + " She points her fork" + (diner ? "" : "-shaped chopsticks") + " at you. " + say("Okay, tell me something. Anything. Where were you last week?"),
                "You tell her, and she listens like it’s the best story she’s ever heard, gasping in the right places and asking a million questions. When you get to the scary part she grabs your arm and doesn’t let go even after you get past it.",
                lovers() ? "By the end she’s scooted around to your side of the table and is eating off your plate, leaning into you with her head on your shoulder." : "By the end she’s stolen half your food and doesn’t seem the least bit sorry about it."];
        } else if (kind === "cider") {
            L = ["You and Krissy settle into her favorite booth by the hearth at Kui Country with a pitcher of the lodge’s mulled cider. It’s spiced and sweet and a lot stronger than it tastes.",
                "By the second mug she’s teaching you a drinking song from her home colony, which seems to have about forty verses, all of them about a moose. By the third she’s forgotten most of them and is making up new ones. Several are about you.",
                "A couple of kui-tan at the next table join in on the chorus. Krissy toasts them, and they toast back, and for a while the whole corner of the lodge is singing about a moose who fell in love with a starship captain.",
                lovers() ? "When the pitcher’s empty she’s warm and giggly in your lap, her nose pressed into your neck. " + say("Mmm. You smell like snow,") + " she mumbles, which doesn’t make a lot of sense, but she sounds very sure about it." : "When the pitcher’s empty she flops against your shoulder with a happy sigh. " + say("You’re the best drinking buddy,") + " she announces to nobody in particular."];
        } else {
            L = ["Krissy takes you to a quiet corner near the docks where a long window looks out over the landing pads. She says it’s her secret spot, even though there’s a bench and a little plaque, so it can’t be all that secret.",
                "You sit together and watch the traffic. Freighters lumbering in, little shuttles zipping between them, a sleek yacht that makes her go " + say("oooh") + " out loud. She makes up a story for every ship. That one’s smuggling contraband candy canes. That one’s a pair of honeymooners. That one is definitely, absolutely a space pirate.",
                "When your own ship comes into view on its pad, she nudges you. " + say("There she is. Prettiest ship in the sky.") + " She leans her head on your shoulder. " + say("I think about that ride a lot, ya know. Sitting in that cockpit, watching the stars go by, not knowing how it’d turn out."),
                lovers() ? "She tips her face up to you and kisses you, slow and sweet, with the whole sky going by behind her." : "You stay a long time, long enough that the station lights start to dim for the night cycle."];
        }
        output(para.apply(null, L));
        setF("TN_KRISSY_HANGOUTS", N("TN_KRISSY_HANGOUTS") + 1);
        addAff(6);
        P(function () { processTime(60 + rand(30)); });
        clearMenu();
        if (!lovers() && !friends() && N("TN_KRISSY_HANGOUTS") >= 2 && N("TN_KRISSY_HANGOUTS") > N("TN_KRISSY_ASKED")) {
            addButton(0, "Next", herQuestion);
        } else {
            addButton(0, "Next", function () { clearOutput(); show(false); output("Krissy gives your hand a squeeze when you’re done."); menu(); });
        }
    }
    // Not sexed on the ride: after two hangouts she asks.
    function herQuestion() {
        clearOutput(); show(false);
        setF("TN_KRISSY_ASKED", N("TN_KRISSY_HANGOUTS"));
        output(para("On the way back, Krissy gets quieter and quieter, fiddling with the fur trim on her sleeve. Finally she stops walking and turns to face you.",
            say("Okay, I’m just gonna say it, ‘cause if I don’t I’m gonna explode.") + " She takes a deep breath. " + say("I like you. Like, </i>like<i> you like you. I have since you let me on your ship. And I keep thinking about what it’d be like if we were... more."),
            say("And I’d really like to find out. Like, tonight, maybe. My place is right upstairs.") + " Her ears are flat with nerves. " + say("But only if you want to. If you don’t, that’s okay. We can still do pancakes and cider and ships. I promise I won’t be weird about it."),
            "She waits, chewing her lip."));
        clearMenu();
        addButton(0, "Yes", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_LOVERS", 1); addAff(12);
            output(para("You tell her yes. You’d like that a lot.",
                "Krissy lets out a breath that turns into a laugh, and then she’s kissing you, standing on the tips of her hooves to reach. Her lips are soft and she tastes like cider. " + say("Okay,") + " she whispers against your mouth. " + say("Okay. Good."),
                "<b>You and Krissy are together. Sex is open in her menu.</b>"));
            clearMenu();
            addButton(0, "Her Place", sexMenu, "Her Place", "Take her up on that offer.");
            addButton(1, "Later", function () { clearOutput(); show(false); output(say("Later works too,") + " she says, still grinning. " + say("I’m not going anywhere.")); menu(); }, "Later", "Another time.");
        }, "Yes", "Tell her you want that too.");
        addButton(1, "Not Yet", function () {
            clearOutput(); show(false);
            output(para("You tell her you like her too, but you’re not ready yet.", "Krissy nods quickly. " + say("Totally okay. Really.") + " She smiles, and it looks real. " + say("I’ll ask again sometime, if that’s okay. Or you can ask me. Either way.")));
            menu();
        }, "Not Yet", "Not yet. She’ll ask again after another hangout.");
        addButton(2, "Just Friends", function () {
            clearOutput(); show(false);
            setF("TN_KRISSY_FRIENDS", 1);
            output(para("You tell her, gently, that you’d rather stay friends.", "Krissy’s ears droop, but she nods. " + say("Okay. Thanks for being honest. I’d rather have you as a friend than not at all.") + " She bumps your shoulder. " + say("Still owe me pancakes, though."),
                "<b>You and Krissy are friends. Talk > About Us if you change your mind.</b>"));
            menu();
        }, "Just Friends", "Tell her you’d rather stay friends.");
    }

    /* ---------- Sex ---------- */
    function sexMenu() {
        clearOutput(); show(false);
        output(para("You ask Krissy if she’d like to head back to her place.", say("Thought you’d never ask.") + " She’s already on her hooves and tugging you toward the lift."));
        clearMenu();
        var t = tool();
        if (t !== null) addButton(0, "Fuck Her", fuckHer, "Fuck Her", "Lay her down and fuck her" + (t < 0 ? " with your hardlight strap-on." : "."));
        else addDisabledButton(0, "Fuck Her", "Fuck Her", "Requires a penis that fits her, or a hardlight strap-on.");
        addButton(1, "Eat Her Out", eatHer, "Eat Her Out", "Get your face between her thighs.");
        addButton(2, "Her Turn", herTurn, "Her Turn", "Let her spoil you with her mouth.");
        if (hasCock()) addButton(3, "Her Cock", function () { herCock(false); }, "Her Cock", "Let her fuck you with that big deer dick.");
        else if (throbbed()) addButton(3, "Throbb Again", throbbAgain, "Throbb Again", "She still has that vial. See if she wants to grow it back.");
        if (milky()) addButton(4, "Milk Her", milkHer, "Milk Her", "Help her with her ‘leaky’ problem.");
        if (ribbon()) addButton(5, "Ribbon Play", ribbonPlay, "Ribbon Play", "Tie her up in her glowing ribbon again.");
        addButton(14, "Back", function () { clearOutput(); show(false); output("Krissy pouts, but only a little."); menu(); }, "Back", "");
    }
    function arrive() {
        return "Krissy’s apartment is two decks up, a cozy little place with wood-paneled walls, a lumpy couch buried in blankets and about a hundred strings of twinkly lights she clearly never takes down. Juniper’s door is shut and the light under it is off. Krissy pulls you past it with a finger to her lips and a giggle, into her room and onto her big, soft bed.";
    }
    function firstTimeLine() {
        return (!sexedEver()) ? "She stops at the edge of the bed, suddenly shy, her hands fluttering at the laces of her dress. " + say("I’ve thought about this since the ride here, ya know. Like, a lot. I just... I want it to be really good.") + " You tell her it will be, and she laughs and stops being nervous all at once." : "";
    }
    function afterSex(mins) {
        setF("TN_KRISSY_SEXED", N("TN_KRISSY_SEXED") + 1);
        addAff(4);
        P(function () { processTime(mins + rand(20)); });
        P(function () { pc.orgasm(); });
        clearMenu();
        addButton(0, "Next", function () { mainGameMenu(); });
    }
    function strip() {
        return "She shimmies out of her dress, letting it pool at her hooves. Underneath she’s all chocolate fur and creamy patches, her " + chest() + " spilling free" + (milky() ? " with beads of milk already gathering at the dark, puffy nipples" : "") + ", her soft belly and wide hips framing a plush, dark pussy that’s already glistening." + (hasCock() ? " Above it, her thick, pink deer cock is already halfway out of its sheath." : "") + " She keeps the anklets on. " + say("The bells are part of the fun,") + " she says, and jingles them at you.";
    }

    function fuckHer() {
        clearOutput(); show(true);
        var i = tool();
        var big = i >= 0 && P(function () { return pc.cocks[i].thickness() >= 2.5; }, false);
        var L = [arrive(), firstTimeLine(), strip(),
            "You get out of your [pc.gear] while she watches with a hungry little smile, and when your " + ck(i) + " comes into view she makes a soft, wanting noise. " + say("Oh, I missed that,") + " she sighs, " + (sexedEver() ? "even if it’s only been a few days." : "even though she hasn’t had it yet.") + " She lies back across the blankets, spreads her legs and holds out her arms. " + say("C’mere. Please?"),
            taur()
                ? "She giggles when she realizes how much of you there is, then rolls onto her front and pushes her rump up into the air, white tail-tuft flagging high. You step up over her and settle your weight carefully, your forelegs on either side of her, until your " + cHead(i) + " finds her slick lips by feel. She reaches back between her legs to guide you, her fingers wrapped around you, and says " + say("Now,") + " in a voice that’s barely a breath."
                : "You crawl up over her, and she wraps her legs around your waist and her arms around your neck and pulls you down into a deep, messy kiss. Your " + cHead(i) + " finds her slick lips and she reaches down between you to guide you in, her fingers wrapped around you, and whispers " + say("Now,") + " against your mouth.",
            "You sink in slowly. She’s hot and wet and impossibly soft inside, her walls squeezing and fluttering around " + (i >= 0 ? "every inch of your [pc.cock " + i + "]" : "your strap-on, the hardlight feeding every flutter back to you") + ". " + (big ? "She has to stop you halfway and breathe, eyes squeezed shut, before she nods and pulls you the rest of the way in. " : "") + say("Ohhh, yes,") + " she moans, and her bells jingle as her hooves curl.",
            "You start to move, long, deep strokes that rock her whole body under you. Her " + chest() + " bounce with every thrust" + (milky() ? ", and every time you bottom out a little spurt of milk spatters across her chest and yours" : "") + ". The bells on her anklets keep time, jingling faster and faster as you pick up the pace, until the whole room sounds like a sleigh ride. She laughs about it between moans. " + say("Ohmygod. Ohmygod, it sounds like Christmas in here."),
            "Then she stops laughing, because you shift your angle and find the spot that makes her eyes roll back. She clutches at your " + (taur() ? "flanks" : "back") + ", her nails digging in, babbling. " + say("Right there, right there, don’t stop, please don’t stop, I’m so close, [pc.name]...") + (ribbon() ? " The ribbon at her throat is blazing red, so bright it lights the whole bed." : ""),
            "She comes with a cry that she muffles in your " + (taur() ? "blankets" : "shoulder") + ", her pussy clamping down around you in hard, rhythmic squeezes, slick and hot and milking you for everything you’ve got. " + (i >= 0
                ? "It drags you right over the edge with her. You bury yourself to the hilt and pour your [pc.cum] into her, pulse after pulse, until it’s leaking out around you and she’s whimpering happily with every throb."
                : "The hardlight sends every clench of her climax straight back through you, and it’s enough to drag you over the edge with her. You grind deep into her and shudder through it, your own release soaking your thighs."),
            "Afterward she curls up against you in a nest of blankets and twinkly lights, sweaty and glowing and completely boneless. She traces circles on your " + (taur() ? "flank" : "chest") + " with one finger. " + say("Stay a while?") + " she asks, and you do."];
        output(para.apply(null, L));
        afterSex(60);
    }

    function eatHer() {
        clearOutput(); show(true);
        var L = [arrive(), firstTimeLine(), strip(),
            "Before she can reach for you, you nudge her back onto the bed and kneel " + (taur() ? "awkwardly at its edge, front legs folded under you" : "between her knees") + ". She blinks down at you, then gets it, and her whole face goes red. " + say("Oh. Oh, you’re gonna... okay. </i>Okay.<i>") + " She spreads her thighs a little wider and props herself up on her elbows to watch.",
            "You start slow, kissing your way up the soft fur of her inner thighs while she squirms and giggles. She smells like cinnamon and warm musk. When you finally drag your [pc.tongue] up the length of her plush, dark lips she gasps and her hips jerk up off the bed, bells jingling.",
            "She tastes sweet and a little tangy, and she’s soaking wet already. You take your time with her, exploring every fold, circling her clit with the tip of your tongue and then pulling back just before she can get any real friction. She whines and paws at your [pc.hair]. " + say("Meanie. You big, mean, wonderful... oh, do that again."),
            "You do it again. And again. You slide two fingers into her while you suck her clit between your [pc.lips], curling them up to find the spongy spot inside, and she lets out a noise so loud she slaps both hands over her mouth. " + say("Juniper’s gonna hear,") + " she whispers through her fingers. She doesn’t ask you to stop." + (milky() ? " Her nipples are leaking freely now, little rivulets of milk running down the curves of her chest." : ""),
            "Her thighs clamp around your head as she gets close, her heels drumming against your back and the bells ringing wildly. " + say("[pc.name], [pc.name], I’m gonna... I’m...") + (ribbon() ? " The ribbon at her throat flares bright as a warning light." : "") + " She doesn’t finish the sentence. She arches off the bed with a long, shuddering cry, her pussy clenching around your fingers and gushing slick across your chin.",
            "You keep licking her through it, gentle now, until she’s twitching and giggling and pushing weakly at your head. " + say("Okay, okay, too much, oh gosh.") + " She drags you up the bed by your shoulders and kisses you, not caring at all that you taste like her.",
            "She snuggles into you afterward, completely limp, and drapes one leg over you so you can’t escape. " + say("That was the best present I’ve ever gotten,") + " she sighs. " + say("And I’ve gotten a lot of presents. I’m a professional.")];
        output(para.apply(null, L));
        P(function () { pc.changeLust(20); });
        afterSex(45);
    }

    function herTurn() {
        clearOutput(); show(true);
        var c = pcCock(), v = pcPussy();
        var target = c ? "[pc.cock 0]" : v ? "[pc.vagina 0]" : "[pc.asshole]";
        var L = [arrive(), firstTimeLine(),
            "Before you can get a hand on her, she puts both of hers on your chest and pushes you down onto the bed. " + say("Nope. My turn.") + " She shimmies out of her dress, her " + chest() + " bouncing free, and starts working on your [pc.gear] with an eagerness that makes her fingers clumsy. " + say("You’ve done so much for me. Let me spoil you for once, okay? Just lie back.") + " You do.",
            "She takes her time getting you bare, kissing every inch she uncovers, her soft lips leaving faint smudges of chocolate lipstick down your " + (taur() ? "flank" : "stomach") + ". When she finally gets down to your " + target + " she stops and just looks, chin propped on your thigh, eyes big and happy. " + say("Hi there,") + " she says to it, and then giggles at herself.",
            c ? "Then she wraps her lips around your [pc.cockHead 0] and slides down, slow and wet and warm. She’s not shy about it at all. She bobs her head with long, sloppy strokes, humming around you, one hand pumping what she can’t fit and the other cupping " + (P(function () { return pc.balls > 0; }, false) ? "your [pc.balls]" : "the base of your shaft") + ". Every so often she pulls off with a pop just to lick a long stripe up the underside and grin at you."
                : v ? "Then she spreads you open with her thumbs and gives you one long, slow lick from bottom to top that curls your toes. She’s not shy about it at all. She laps at you with broad, flat strokes, then narrows her focus to your [pc.clit], sucking and flicking until you’re squirming against the sheets. Every so often she pulls back just to look up at you and grin, her lips shiny with your [pc.girlCum]."
                    : "Then she rolls you onto your front, spreads your cheeks with both hands and gives your [pc.asshole] a long, wet, shameless lick. You jolt and she giggles. She’s not shy about it at all. She circles your pucker with the tip of her tongue, then pushes in, slow and teasing, until you’re pushing back against her face and gripping the sheets.",
            "She’s clearly enjoying herself. Her free hand has slipped between her own thighs and you can hear how wet she is, little slick sounds under the jingle of her bells as she grinds against her fingers. " + say("Mmm. You taste so good,") + " she mumbles, then dives right back in." + (milky() ? " Her heavy tits drag against your legs, leaving warm, milky streaks." : ""),
            "She builds you up and up, reading every twitch and gasp, slowing down when you get close and then picking it back up when you groan in frustration. " + say("Nuh-uh, not yet,") + " she teases, and then, " + say("Okay, okay, now. Come for me. I wanna feel it."),
            c ? "You don’t last another second. She takes you deep as you come, swallowing around you with her eyes closed and a blissed-out little hum, and when she finally pulls off there’s a string of [pc.cum] from her lip to your tip. She licks it up, then her lips, then looks very pleased with herself."
                : v ? "You don’t last another second. You come against her mouth with a cry, thighs shaking, and she licks you through every shudder, moaning happily as your [pc.girlCum] soaks her muzzle. When she finally lifts her head she licks her lips and looks very pleased with herself."
                    : "You don’t last another second. You come with a cry muffled in the pillows, shaking all over, and she works you through every shudder before she finally pulls back and kisses the small of your back, looking very pleased with herself.",
            "She crawls up the bed and flops down next to you, giggling and wiping her mouth on the back of her wrist. " + say("Merry everything,") + " she says, and kisses your cheek. You notice she’s still idly rubbing herself, and she shrugs when she catches you looking. " + say("What? I had a really good time.")];
        output(para.apply(null, L));
        afterSex(40);
    }

    function throbbAgain() {
        clearOutput(); show(false);
        output(para("You ask Krissy if she’s still got that vial of Throbb.",
            "Her ears shoot straight up. She digs through her purse with shaking hands and comes up with the same enormous injector you remember, still full and glowing faintly. " + say("You want me to? For real?") + " She’s already breathing faster. " + say("I want to. I’ve been carrying this around just in case. But it’s a big deal, so you have to say it."),
            "She waits, holding it up between you."));
        clearMenu();
        addButton(0, "Do It", function () {
            setF("TN_KRISSY_COCK", 1);
            herCock(true);
        }, "Do It", "Tell her yes. She’ll grow it back and keep it until she decides otherwise.");
        addButton(1, "Not Tonight", sexMenu, "Not Tonight", "Maybe another time.");
    }
    function herCock(first) {
        clearOutput(); show(true);
        var v = pcPussy();
        var hole = v ? "[pc.vagina 0]" : "[pc.asshole]";
        var L = [arrive(),
            first
                ? "She doesn’t even make it out of her dress. She sits on the edge of the bed, hikes up her skirt, pops the cap with her teeth and jams the injector into her thigh before she can lose her nerve. " + say("Oh. Oh, there it goes.") + " She falls back on the bed, panting. Under your eyes a pink tip pushes out of a brand-new sheath, then keeps going, and going, thickening and lengthening into a fat, flared deer cock that’s soon longer than her forearm and twitching against her belly. " + say("Hi, big guy,") + " she breathes. " + say("I missed you.")
                : "She hikes her dress up the moment the door closes, and her cock is already sliding out of its sheath, thick and pink and eager. " + say("It’s been thinking about you all day,") + " she says, a little breathless. " + say("Same, honestly."),
            "She gets the rest of her dress off and kneels up on the bed, stroking herself slowly, and the look she gives you is half nervous and half hungry. " + say("Can I? Please? I wanna be inside you so bad.") + " You tell her yes, and she shivers all over. She grabs a condom from the nightstand drawer, looks at it, looks at you, and raises an eyebrow. You shake your head. She tosses it over her shoulder with a giggle.",
            taur()
                ? "She lines up behind you, climbing up onto the bed to reach, her hands sliding over your flanks. You feel her thick, blunt tip nudge against your " + hole + ", hot and already drooling pre."
                : "She lays you back and settles between your legs, hooking your knees over her arms. Her fat, blunt tip nudges against your " + hole + ", hot and already drooling pre, and she looks up at you for one last nod before she pushes in.",
            "She goes slowly, inch by inch, her mouth open and her eyes wide. " + say("Oh my gosh. Oh my gosh, I forgot. I forgot how good you feel.") + " By the time she’s fully hilted inside you she’s trembling, and so are you, stretched wide around all that thick deer meat, her sheath pressed snug against your " + (v ? "lips" : "cheeks") + ".",
            "Then she starts to move, and she is not slow anymore. She fucks you hard and eager, all hips and bouncing bells, her " + chest() + " swinging" + (milky() ? " and spraying milk everywhere" : "") + ". Every stroke drags her flare along your insides and pulls a moan out of you. " + say("Mine,") + " she gasps, " + say("mine, mine, you’re mine, all mine...") + " It doesn’t sound like a claim so much as wonder.",
            pcCock() ? "She wraps one hand around your [pc.cock 0] and strokes you in time with her thrusts, clumsy and fast, and it’s enough to push you over before her. You come all over your stomach with a shout, clenching down hard around her." : pcPussy() ? "She reaches down and rubs your [pc.clit] with her thumb in clumsy, eager circles, and it’s enough to push you over before her. You come with a shout, clenching down hard around her." : "She hammers right into the spot that makes you see stars, over and over, until you come with a shout, clenching down hard around her.",
            "That does it for her. She slams in to the hilt and her cock flares wide inside you, and then she’s cumming, huge thick ropes of it, so much that you feel it filling you up and spilling out around her shaft onto the sheets. She cries your name and keeps cumming, hips twitching, until you’re both a sticky, gasping mess.",
            "When she finally slips out of you, a small flood follows. She flops down next to you, eyes glazed. " + say("Juniper’s gonna kill me about the sheets,") + " she mumbles, and then she laughs until she hiccups."];
        output(para.apply(null, L));
        if (v) P(function () { pc.cuntChange(0, 250, true); }); else P(function () { pc.buttChange(250, true); });
        P(function () { pc.changeLust(25); });
        afterSex(70);
    }

    function milkHer() {
        clearOutput(); show(true);
        var i = tool();
        var L = [arrive(),
            "She’s barely got the door shut before she’s tugging at the front of her dress, and her " + chest() + " tumble out heavy and swaying, the dark nipples already beaded with milk. " + say("Okay, real talk,") + " she says. " + say("I skipped my pump this afternoon. On purpose. So they’re really, </i>really<i> full.") + " She cups them and winces happily. " + say("Help?"),
            "She sits back against her pile of pillows and pulls you down " + (taur() ? "beside her, your forelegs folded on the bed" : "into her lap") + ", guiding your mouth to one swollen nipple. The moment your lips close around it and you give an experimental suck, warm milk floods your mouth, sweet and creamy with a hint of something like vanilla. She lets out a long, shaky sigh of relief. " + say("Ohhh, gosh, yes. That’s it."),
            "You settle in and nurse properly, slow and steady, and she strokes your [pc.hair] and hums some old carol under her breath. Her other breast leaks in sympathy, little streams running down her soft belly. When you switch sides, she gasps at the cool air on her wet nipple, then sighs all over again as you start to drink.",
            "Little by little her humming turns into soft, needy noises. Her hips are shifting under you and she’s squeezing her thighs together. " + say("It’s, um. It really does something for me. When you do that,") + " she admits, flushing to the tips of her ears. " + say("Can you...?") + " She takes your hand and guides it between her legs, where she’s soaked." + (hasCock() ? " Her cock is rock hard and dripping against her belly." : ""),
            hasCock()
                ? "You wrap your fingers around her cock and stroke her while you keep drinking, and she bucks into your hand with a whimper. Every pull of your mouth makes her twitch, every stroke makes her nipple gush harder, until it’s all one long loop of feeling and she’s babbling nonsense into your hair."
                : "You slip two fingers inside her and rub her clit with your thumb while you keep drinking, and she bucks against your hand with a whimper. Every pull of your mouth makes her clench around your fingers, every stroke makes her nipple gush harder, until it’s all one long loop of feeling and she’s babbling nonsense into your hair.",
            i !== null && i >= 0 ? "At some point she pulls you up and pushes you onto your back and climbs on top, sinking down onto your [pc.cock " + i + "] in one long, slick slide. She rides you slow and deep, her heavy tits swaying over your face, and every time you lift your head to catch a nipple she squeals and grinds down harder." : "At some point she grabs your [pc.hand] and presses it harder against herself, grinding into your palm, her whole body rocking, her heavy tits swaying and spraying with every roll of her hips.",
            "She comes with both nipples spraying, an arc of milk across your chest and face that makes her laugh in the middle of her climax, gasping and giggling and shaking all at once. " + (i !== null && i >= 0 ? "The squeeze of her pussy drags you over with her and you fill her with [pc.cum] while she’s still shuddering on top of you." : "You hold her through it, her slick dripping down your wrist."),
            "Afterward you’re both sticky and smell like warm milk, and she’s so relaxed she’s practically purring. " + say("That was so much better than the pump,") + " she mumbles into your neck. " + say("Like, a million times better. You’re hired. Full time.")];
        output(para.apply(null, L));
        P(function () { pc.changeLust(15); });
        afterSex(50);
    }

    function ribbonPlay() {
        clearOutput(); show(true);
        var i = tool();
        var L = [arrive(),
            "Krissy unties the glowing ribbon from her throat and presses it into your hands. It’s warm and silky and it pulses softly against your palms like a heartbeat. " + say("Same rules as last time?") + " she asks, already breathless. " + say("I say ‘candy cane’ and everything stops. Anything else, you don’t listen to a word I say.") + " You promise. She grins and kisses you hard. " + say("Then I’m all yours."),
            "She strips out of her dress and lies back on the bed, arms over her head, watching you with shining eyes. You take your time with the ribbon. Wrists first, crossed and bound snug to the headboard. Then a loop around each thigh, drawn up and tied off so her legs are held open, her soft, dark pussy on full display. Every knot you tie makes the ribbon glow a little brighter, and every time it brightens she shivers.",
            "The ribbon is doing its thing. You can see it on her face, the tingle spreading through her body wherever the silk touches. Her breath comes faster and faster and she’s already wet enough that it’s glistening on her thighs. " + say("Oh, it’s worse than I remembered,") + " she whimpers. " + say("Better. Worse. Both. Please touch me."),
            "You don’t, not right away. You run your fingertips along the ribbon instead, tracing it from her wrists down her arms, over the swell of her " + chest() + ", across her belly, never quite touching where she wants you. She strains against the bindings and the ribbon flares red in answer. " + say("You’re so mean,") + " she wails. " + say("Don’t stop being mean."),
            i !== null
                ? "When she’s begging in earnest, tears of frustration at the corners of her eyes, you finally give her what she wants. " + (taur() ? "You climb up over her, careful of her bound legs, and slide" : "You kneel between her bound thighs and slide") + " your " + ck(i) + " into her in one long, slow stroke, and she screams. The ribbon blazes so bright it turns the whole room red. You start to fuck her, slow and deep, and she can’t do anything but take it, pulling at her bindings with every thrust."
                : "When she’s begging in earnest, tears of frustration at the corners of her eyes, you finally give her what she wants. You slide your fingers into her and press your mouth to her clit, and she screams. The ribbon blazes so bright it turns the whole room red. You work her with your hand and tongue, slow and relentless, and she can’t do anything but take it, pulling at her bindings with every stroke.",
            "She’s gone almost right away, coming hard and clenching around you, her bells ringing as she shakes. You don’t stop. You ease her through the first one and right into a second, and then a third, until the ribbon is pulsing like a strobe light and she’s nothing but whimpers and your name." + (milky() ? " Milk is running freely from her bouncing chest, soaking the sheets." : "") + (hasCock() ? " Her own cock is jerking against her belly, untouched, painting her fur with every pulse." : ""),
            i !== null ? (i >= 0 ? "When you can’t hold back any longer you bury yourself deep and fill her with [pc.cum], groaning, and she sobs with happiness at the feel of it." : "When the hardlight’s feedback finally drags you over too, you grind deep and shudder through it, and she sobs with happiness at the feel of you coming apart over her.") : "When she finally goes slack, you kiss your way up her body and hold her while she shakes.",
            "You untie her carefully, rubbing her wrists and thighs where the ribbon pressed. The glow dims to a soft, happy pink as she curls into your arms. " + say("Thank you,") + " she whispers. " + say("For being careful with me. And for not being careful with me.") + " She wraps the ribbon back around her throat with a dreamy little sigh, and it glows like an ember."];
        output(para.apply(null, L));
        P(function () { pc.changeLust(20); });
        afterSex(75);
    }

    /* ---------- Settings page ---------- */
    function statusLine() {
        if (!unlocked()) return "Krissy isn’t on Canadia in this save. She moves there when Steele gives her a ride in her holiday event.";
        var st = lovers() ? "together" : friends() ? "friends" : met() ? "getting to know each other" : "not met on Canadia yet";
        var night = ["a ride, nothing more", "a Throbb night", "a Gush night", "a ribbon night"][Number(F("TN_KRISSY_FIRST", result()))] || "a ride";
        return "Krissy is on Canadia. Her ride: " + night + ". You two are " + st + ". Affection " + aff() + "%, hangouts " + N("TN_KRISSY_HANGOUTS") + ".";
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        var about = "Meet Krissy again on Canadia Station after flying her there in her holiday event: the hallway outside the Pump House from 8:00 to 17:00, and Kui Country Bar from 17:00 to midnight. Talk, hang out, and more, depending on how her ride went.";
        var st = P(statusLine, "");
        if (MK) {
            MK.ensureStyle();
            return MK.page(MK.text(about) + MK.status(st) +
                MK.heading("Settings") +
                MK.check("on", settings.on, "<b>Show Krissy</b>", "Off hides her from both rooms.") +
                MK.check("anytime", settings.anytime, "<b>Meet her any time</b>", "She’s in both rooms at every hour, with no day’s wait after the ride."));
        }
        return about + "\n" + st +
            "\n<b>Show Krissy:</b> " + (settings.on ? "On" : "Off") + "<button data-mod-act=\"on\">" + (settings.on ? "Hide Her" : "Show Her") + "</button>" +
            "\n<b>Meet her any time:</b> " + (settings.anytime ? "On" : "Off") + "<button data-mod-act=\"anytime\">" + (settings.anytime ? "Use Her Hours" : "Any Time") + "</button>";
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, {
            on: function (v) { settings.on = !!v; saveSettings(); },
            anytime: function (v) { settings.anytime = !!v; saveSettings(); }
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Meet Krissy again on Canadia Station after her holiday ride: talks, hangouts and sex that change with how her ride went.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "on") settings.on = !settings.on;
                if (act === "anytime") settings.anytime = !settings.anytime;
                saveSettings();
                return true;
            }
        });
        return true;
    }

    window.tnKrissyCanadia = {
        settings: settings,
        available: available,
        _test: {
            approach: approach, firstMeet: firstMeet, menu: menu, talkMenu: talkMenu, talkHer: talkHer, talkThesis: talkThesis,
            talkNight: talkNight, talkJuniper: talkJuniper, talkCanadia: talkCanadia, talkUs: talkUs, talkCock: talkCock,
            hangout: hangout, herQuestion: herQuestion, sexMenu: sexMenu, fuckHer: fuckHer, eatHer: eatHer, herTurn: herTurn,
            throbbAgain: throbbAgain, herCock: herCock, milkHer: milkHer, ribbonPlay: ribbonPlay, tool: tool, spot: spot,
            syncHome: syncHome, pageHtml: pageHtml, statusLine: statusLine, install: install
        }
    };

    if (!install()) {
        var tries = 0;
        var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
    }
    setInterval(function () { install(); P(syncHome); }, 5000);
    var rtries = 0;
    (function boot() { if (!register() && rtries++ < 120) setTimeout(boot, 500); })();
    dbg("loaded");
})();
