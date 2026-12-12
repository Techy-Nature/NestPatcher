/* TN TlakoContract for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Buy out Tlako the tove's Camarilla service contract on Uveto Station and sign it over to her,
   so she owns herself. Then, if she wants it, pay for a sensory graft so her implant can feel
   pleasure, with settings she controls.

   In the game, Tlako is a "third child": the Camarilla raised her, so it owns her labor and
   assigned her to Sub-Madam Xotchi Tzall. Xotchi made her take a graft to work off a loan, and
   toves aren't wired to feel sexual pleasure, so florking her feels good for you but not for her.

   - Her Contract (slot 6, once she has thanked you for the Welcome Baskets): ask what it would
     take to free her. Buy It (20,000 credits, PRICE_CONTRACT below) signs the contract over to
     her. She keeps working the office as a freelancer, by her own choice.
   - Self-Held (slot 6 afterwards): how her new life is going.
   - Feel Good? (slot 7, after the buyout): she has researched a sensory weave for her graft.
     Pay for It (4,000 credits, PRICE_GRAFT below). It's fitted overnight; come back a day later.
   - Her Graft (slot 7 once fitted): how it feels, and her settings: Turn It Up (very sensitive,
     her own idea, offered after she has climaxed once), Turn It Down, Switch Off, Switch On.
     Switch Off puts everything back as the game has it.
   - Flork Her (slot 5, the game's button) becomes the scene where she feels it while the graft is
     on. Same body needs as the game (a cock, not a taur, unless the taur bypass mod allows it).
   - Pet Her (slot 8, graft on): preen her and finger her. Any body.
   - Codex: Log > Roaming Encounters > Tlako notes the buyout and the graft.
   - Flags (in your save): TN_TLAKO_CONTRACT (1 talked, 2 bought), TN_TLAKO_GRAFT (1 being fitted,
     2 fitted), TN_TLAKO_GRAFT_AT (game minute it's ready), TN_TLAKO_GRAFT_SEEN,
     TN_TLAKO_SENSE (0 off, 1 normal, 2 very sensitive), TN_TLAKO_CUMS (her climaxes),
     TN_TLAKO_FREE_DAY (day you bought the contract).
   - Turned off (Android switch): her menu is the game's own again. Flags stay in the save.
   - Save-load: needs nothing hooked on a character. The .mod part hands this file Tlako's menu
     function each time the game builds it, and the office greeting is wrapped by name (the room
     looks it up on window every time you walk in).
   Needs TN_TlakoContract_v3.3.mod. Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnTlako) return;

    var MOD_ID = "TN_TlakoContract";
    var NAME = "Tlako's Contract";
    var PRICE_CONTRACT = 20000;
    var PRICE_GRAFT = 4000;
    var FIT_MINUTES = 24 * 60;

    /* ---------- Mod menu switch ---------- */
    function on() {
        try { return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID); }
        catch (err) { return true; }
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Buy out Tlako's Camarilla contract on Uveto Station so she owns herself, and pay for a graft so she can feel pleasure, with settings she controls.",
            supportsToggle: true
        });
        return true;
    }
    if (!register()) {
        var regTries = 0;
        var regTimer = setInterval(function () { if (register() || ++regTries >= 150) clearInterval(regTimer); }, 200);
    }

    /* ---------- Helpers ---------- */
    function safe(f, d) { try { return f(); } catch (err) { return d; } }
    function hasFlags() { return typeof flags !== "undefined" && !!flags; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function say(list) {
        var first = true;
        for (var i = 0; i < list.length; i++) {
            if (list[i] === null || list[i] === undefined || list[i] === "") continue;
            output((first ? "" : "\n\n") + list[i]);
            first = false;
        }
    }
    function log(msg) { safe(function () { if (typeof window.tnDebugLog === "function") window.tnDebugLog("TlakoContract: " + msg); }); }
    function now() { return safe(function () { return GetGameTimestamp(); }, 0); }
    function today() { return safe(function () { return days; }, 0); }
    function credits() { return safe(function () { return pc.credits; }, 0); }
    function num(n) { return safe(function () { return n.toLocaleString(); }, String(n)); }
    function pcNice() { return safe(function () { return pc.isNice(); }, true); }
    function pcMischief() { return safe(function () { return pc.isMischievous(); }, false); }
    function tall() { return safe(function () { return pc.tallness > 48; }, true); }
    function hugSpot() { return tall() ? "your [pc.legOrLegs]" : "your midsection"; }
    function start() {
        clearOutput();
        safe(function () { showBust("TLAKO"); });
        safe(function () { showName("Tlako"); });
        author("TN");
    }

    /* ---------- State ---------- */
    function thanked() { return hasFlags() && flags.TLAKO_THANKED !== undefined; }
    function talked() { return hasFlags() && (flags.TN_TLAKO_CONTRACT === 1 || flags.TN_TLAKO_CONTRACT === 2); }
    function bought() { return hasFlags() && flags.TN_TLAKO_CONTRACT === 2; }
    function graftOrdered() { return hasFlags() && flags.TN_TLAKO_GRAFT === 1; }
    function graftFitted() { return hasFlags() && flags.TN_TLAKO_GRAFT === 2; }
    function sense() {
        if (!graftFitted()) return 0;
        if (flags.TN_TLAKO_SENSE === undefined) flags.TN_TLAKO_SENSE = 1;
        return flags.TN_TLAKO_SENSE;
    }
    function graftOn() { return sense() > 0; }
    function very() { return sense() === 2; }
    function cums() { return hasFlags() && flags.TN_TLAKO_CUMS ? flags.TN_TLAKO_CUMS : 0; }
    function addCums(n) { flags.TN_TLAKO_CUMS = cums() + n; }
    // The weave settles overnight. Called whenever her menu or office is shown.
    function settle() {
        if (!hasFlags() || !graftOrdered()) return;
        var at = flags.TN_TLAKO_GRAFT_AT;
        if (at === undefined || now() >= at) {
            flags.TN_TLAKO_GRAFT = 2;
            if (flags.TN_TLAKO_SENSE === undefined) flags.TN_TLAKO_SENSE = 1;
            log("graft fitted");
        }
    }
    function canFlork() {
        return safe(function () {
            var taur = (window.tnBB && window.tnBB(pc)) ? false : pc.isTaur();
            return pc.hasCock() && !taur;
        }, false);
    }

    /* ---------- Tlako's own menu (handed over by the .mod) ---------- */
    var gameMenu = null;
    var menuShown = false;
    function hook(fn) { if (typeof fn === "function") gameMenu = fn; }
    function back() {
        if (gameMenu) { gameMenu(); return; }
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    }
    function leaveOffice() {
        clearMenu();
        addButton(0, "Next", function () {
            safe(function () { moveToRoom(getCurrentRoom().west); });
            mainGameMenu();
        });
    }

    function menu() {
        menuShown = true;
        if (!on() || !hasFlags()) return;
        settle();

        // Slot 6: her contract.
        if (!bought()) {
            if (thanked()) addButton(6, "Her Contract", contractTalk, "Her Contract", "Ask Tlako what it would take to get her out from under Sub-Madam Xotchi Tzall for good.");
            else addDisabledButton(6, "Her Contract", "Her Contract", "Tlako isn’t comfortable enough with you to discuss this yet. Maybe if she weren’t so buried in debt.");
        } else {
            addButton(6, "Self-Held", freeTalk, "Self-Held", "Ask Tlako how life is treating her now that she owns her own contract.");
        }

        // Slot 7: the graft.
        if (bought()) {
            if (graftFitted()) addButton(7, "Her Graft", graftTalk, "Her Graft", "Ask Tlako how her sensory graft is treating her, and about its settings.");
            else if (graftOrdered()) addDisabledButton(7, "Her Graft", "Her Graft", "The parlor is still fitting her graft. Come back tomorrow.");
            else addButton(7, "Feel Good?", feelTalk, "Feel Good?", "Ask Tlako if she still wishes she could feel good when you flork her.");
        }

        // Slot 5 (the game's Flork Her) and slot 8, while the graft is on.
        if (graftOn()) {
            if (canFlork()) addButton(5, "Flork Her", florkFeel, "Flork Her", very() ? "Flork your very sensitive little tove. She’ll feel every inch." : "Flork Tlako, now that she can feel it too.");
            addButton(8, "Pet Her", petHer, "Pet Her", very() ? "Preen her and play with her graft. With her setting where it is, it won’t take much." : "Preen Tlako and play with her graft with your fingers.");
        }
    }

    /* ---------- Office greeting (wrapped by name) ---------- */
    function greetingLine() {
        if (!bought()) return;
        if (graftFitted() && flags.TN_TLAKO_GRAFT_SEEN === undefined) {
            flags.TN_TLAKO_GRAFT_SEEN = 1;
            say(["", "Tlako is practically vibrating as she reaches you. Every feather on her body is fluffed out, and when she catches you glancing at her tail, she squeaks and sits on it.",
                q("It’s in! The mesh settled this morning, and I tested it, very scientifically, and I fell off my chair,") + " she blurts, then covers her beak with two of her hands. " + q("I think it works. I think it works <i>a lot</i>.")]);
            return;
        }
        if (very()) {
            output("\n\nA little shiver runs through Tlako’s feathers when she sees you, and she squirms on her haunches, her tail swishing over the grass. The neat placard on her desk reads <i>TLAKO, SELF-HELD: FREELANCE ACCOMMODATIONS.</i>");
            return;
        }
        output("\n\nA neat new placard sits on her desk: <i>TLAKO, SELF-HELD: FREELANCE ACCOMMODATIONS.</i>");
    }
    var wrapped = null;
    function wrapOffice() {
        var cur = window.officeOfTheCamarillaButtsBonus;
        if (typeof cur !== "function" || cur === wrapped) return;
        var orig = cur;
        wrapped = function () {
            menuShown = false;
            safe(settle);
            var r = orig.apply(this, arguments);
            if (menuShown && on()) safe(greetingLine);
            return r;
        };
        window.officeOfTheCamarillaButtsBonus = wrapped;
        log("office greeting wrapped");
    }
    wrapOffice();
    setInterval(wrapOffice, 1000);

    /* ---------- Codex log line ---------- */
    function logLine() {
        if (!on() || !hasFlags() || !bought()) return "";
        var s = ", Bought out her contract and signed it over to her";
        if (graftFitted()) s += ", Paid for her pleasure graft" + (sense() === 0 ? " (switched off)" : very() ? " (very sensitive)" : "");
        else if (graftOrdered()) s += ", Paid for her pleasure graft (being fitted)";
        return s;
    }

    /* ================================================================
       Her Contract
       ================================================================ */
    function contractTalk() {
        start();
        var first = !talked();
        if (first) {
            say(["You take a seat on one of the benches and ask Tlako what it would take to get her out from under Sub-Madam Xotchi Tzall for good.",
                q("Out from under? Oh, I’m not under her anymore! I paid off the Welcome Basket loan, remember? That was all you!") + " she chirps.",
                "You clarify: not the loan. The job. The assignment that keeps her filing the sub-madam’s paperwork whether she likes it or not.",
                "She goes still, which for a tove means only two of her hands keep fidgeting. " + q("Oh. You mean my Service Contract.") + " She fishes her white compact out of her bustier and taps it, and a long document scrolls past, dense with seals and stamps. " + q("Every third child gets one. The Camarilla raised me, so the Camarilla owns my labor until I’m... um, amortized. Fully depreciated. It’s about thirty more years, give or take an audit."),
                "You ask if anyone has ever bought one out.",
                q("Bought...?") + " Her four eyes blink out of sync. " + q("Well, technically, under the Charter, any party may acquire a Camarilla asset at its assessed value. That’s section four hundred and twelve, sub-clause... sorry, sorry, you don’t need the sub-clause.") + " She scrolls, and her beak drops open. " + q("Oh! I’m assessed at " + num(PRICE_CONTRACT) + " credits! That’s a frabjous valuation for an Assistant Fourth Grade! I’m putting that in my quarterly self-review!"),
                "Then she looks up at you, and you can practically watch the pieces click together. Her feathers poof out until her bustier creaks.",
                q("Wait. You’re asking because you would... [pc.name], that’s a <i>terrible</i> investment! You’d pay all that and get nothing back! No dividends, no labor, no resale value, nothing!"),
                pcNice() ? "You tell her that seeing her free sounds like a pretty good return to you." : pcMischief() ? "You tell her you’ve made worse investments, and at least this one chirps." : "You shrug and tell her that what you do with your credits is your own business.",
                q("If you did,") + " she says slowly, holding the compact against her chest with all four hands, " + q("I wouldn’t want you to hold it. I mean, not that you’d be a bad holder! You’d be the best holder! But if it were up to me... I’d want it signed over to me. A tove who owns her own contract is called self-held.") + " Her voice goes very small. " + q("Third children aren’t supposed to want that. We all want it anyway."),
                "She means it. If you buy her contract, it goes straight into her four hands."]);
            flags.TN_TLAKO_CONTRACT = 1;
            processTime(10);
        } else {
            say(["You bring up her Service Contract again.",
                "Tlako pulls the document up on her compact without being asked, as if she’s had it open in another window this whole time. " + q("Still " + num(PRICE_CONTRACT) + " credits,") + " she says, trying very hard to sound like a bureaucrat and not at all like someone hoping. " + q("Assessed value. Signed over to me, if you... if you ever wanted to. No pressure! Pressure is terrible customer relations.")]);
            processTime(3);
        }
        clearMenu();
        if (credits() >= PRICE_CONTRACT) addButton(0, "Buy It", buyContract, "Buy It", "Buy out Tlako’s contract for " + num(PRICE_CONTRACT) + " credits and sign it over to her.");
        else addDisabledButton(0, "Buy It", "Buy It", "You need " + num(PRICE_CONTRACT) + " credits to buy out Tlako’s contract.");
        addButton(14, "Not Now", function () {
            start();
            output(q("That’s okay!") + " Tlako says brightly, tucking the compact back into her bustier. " + q("It’s a lot of credits. I’m flattered you even asked."));
            back();
        });
    }

    function buyContract() {
        start();
        pc.credits -= PRICE_CONTRACT;
        flags.TN_TLAKO_CONTRACT = 2;
        flags.TN_TLAKO_FREE_DAY = today();
        log("contract bought");
        var metX = flags.MET_XOTCHI !== undefined;
        say(["You tell Tlako to draw up the paperwork.",
            q("Right now? Really, really now?") + " she squeaks, and she’s scurrying to the low desk before you can answer, all four hands flying across her compact. Forms bloom across the desk’s surface one after another. You thumb your Codex to authorize the transfer of " + num(PRICE_CONTRACT) + " credits, and when she sees the payment clear she lets out a whistle so high it makes your ears ring.",
            "Then a speaker in the wall crackles to life, and " + (metX ? "Sub-Madam Xotchi Tzall’s" : "a sharp, furious") + " voice squawks out of it. " + q("TLAKO. Why is my console telling me my assistant has been <b>acquired</b>?"),
            q("It’s all within the Charter, Sub-Madam!") + " Tlako calls back, ears flat. " + q("Section four hundred and twelve! The buyer paid full assessed value!"),
            q("Full assessed...") + " The speaker goes quiet. You can practically hear the sub-madam doing math. " + q("...And the supervising sub-madam’s eight percent processing fee?"),
            q("Already routed to your account, Sub-Madam."),
            "A long pause. " + q("Hmph. Process it at once, then. Good riddance.") + " Another pause. " + q("And you still owe me today’s filing.") + " The speaker clicks off.",
            q("I don’t, actually,") + " Tlako tells the dead speaker, very quietly. Then she giggles.",
            "The contract finishes processing with a chime. At the bottom, a new line glows: the holder field, filled in with your name. Tlako holds the compact up to you with all four hands, as carefully as if it were an egg. You take it, clear the holder field, and type in the only name that belongs there.",
            "<b>HOLDER: TLAKO (SELF-HELD)</b>",
            "Tlako stares at it for a long, long moment. Her ears droop, then rise, then droop again. When she finally speaks, it comes out as a trill.",
            q("Tlako, self-held,") + " she whispers. " + q("Self-held Tlako. Oh, callooh, callay...")]);
        say(["", "And then she’s hugging you, all four arms wrapped tight around " + hugSpot() + ". This time there’s nothing awkward about it at all.",
            q("I’ve been practicing,") + " she mumbles into you. " + q("On a pillow. Don’t tell anyone."),
            "When she finally lets go, you ask what she’s going to do now.",
            q("Keep working here, I think!") + " she says, wiping her outer eyes with the backs of two hands. " + q("I like this office. I like the baskets. I like meeting people when they come in cold and confused. But now I’ll do it as a freelance contractor, and I am going to invoice Sub-Madam Xotchi Tzall for <i>everything</i>. By the minute. With a surcharge for yelling.") + " Her tail swishes happily over the grass.",
            "Then she hesitates, glancing back toward her tail. " + q("And my... um. My implant. That’s mine now too, isn’t it? Nobody gets to say I have to use it to pay anybody back."),
            "You tell her it’s hers, to do whatever she likes with.",
            q("Good.") + " She smooths her bustier with two hands, and her feathers settle. " + q("Because I still like it when you flork me. That part was always my idea. I like making you make that face.") + " She tilts her head. " + q("I just wish I knew what it felt like from your side.")]);
        processTime(25);
        clearMenu();
        addButton(0, "Next", back);
    }

    function freeTalk() {
        start();
        var lines = ["You ask Tlako how self-held life is treating her.",
            q("Splendiferously!") + " she chirps, and shows you her compact. It’s an invoice addressed to Sub-Madam Xotchi Tzall. You scroll past forty line items before you find one that reads <i>Being squawked at (unscheduled), 0.25 hours, double rate.</i>",
            q("She paid it! She complained the whole time, but she paid it! Toves always pay an itemized invoice. It’s a cultural weakness.") + " She puffs up proudly. " + q("And the Department of Intraorganization sent me a very confused letter. They don’t have a form for a third child who owns herself. So I made them one. Form TK-1. It’s going to be famous.")];
        if (!graftFitted() && !graftOrdered()) lines.push("She sneaks a glance at you, then at her tail, then back at her compact. " + q("I’ve also been reading about pleasure-nerve grafting. Just, um. Research. For later."));
        else if (graftOrdered()) lines.push(q("And the parlor says my graft is settling nicely!") + " she adds, wiggling on her haunches. " + q("Tomorrow. Tomorrow tomorrow tomorrow."));
        else if (sense() === 0) lines.push(q("I switched the graft off for now,") + " she adds. " + q("It’s nice knowing I can turn it back on whenever I like. That’s the best part of owning everything: deciding."));
        else lines.push("She ruffles, a little pinker than usual under her feathers. " + q("And the... other thing is going very, <i>very</i> well."));
        say(lines);
        processTime(5);
        back();
    }

    /* ================================================================
       The graft
       ================================================================ */
    function feelTalk() {
        start();
        say(["You remind Tlako of what she said the first time you florked: that she was sad she didn’t get to feel good too. You ask if she still wishes she could.",
            "Her feathers poof out. " + q("Do I? I made a <i>folder!</i>") + " She opens it on her compact and turns it toward you. At the top is an advertisement in very cheerful fonts: <i>SENSORY WEAVE: TOVE-COMPATIBLE PLEASURE NETWORKING. Integrate any graft with your native preening nerves!</i>",
            q("There’s a biotech parlor down in the engineering levels. It’s Camarilla-licensed and everything,") + " she says, talking faster and faster. " + q("They thread a little mesh from the implant up into the nerves that light up when someone preens me. So a florking would feel like... like preening, but everywhere, and more, and... I don’t actually know. Nobody I know has done it. That’s the whole point!"),
            "You ask what it costs.",
            q(num(PRICE_GRAFT) + " credits,") + " she sighs. " + q("Which is a lot less than I’m worth now, but a lot more than I have, since I only just started invoicing. I was going to save up."),
            "You offer to pay for it.",
            q("A gift?") + " Her head tilts so far it’s nearly sideways. " + q("Toves don’t do gifts. We do pre-paid favors with flexible redemption terms.") + " Then, softer: " + q("...But I think I’d like one gift. Just this once."),
            "She’s quiet for a second, all four eyes searching your face. " + q("I want it. I really, truly do. I want to know what you feel when you make that face. And the parlor says it comes with settings on my compact, so I can turn it up, or down, or off whenever I want. So it isn’t scary. It’s just new.")]);
        processTime(8);
        clearMenu();
        if (credits() >= PRICE_GRAFT) addButton(0, "Pay for It", payGraft, "Pay for It", "Pay the parlor " + num(PRICE_GRAFT) + " credits for Tlako’s sensory graft.");
        else addDisabledButton(0, "Pay for It", "Pay for It", "You need " + num(PRICE_GRAFT) + " credits for Tlako’s sensory graft.");
        addButton(14, "Not Yet", function () {
            start();
            output(q("That’s okay! I still have my folder,") + " Tlako says, patting her compact. " + q("Folders are very patient."));
            back();
        });
    }

    function payGraft() {
        start();
        pc.credits -= PRICE_GRAFT;
        flags.TN_TLAKO_GRAFT = 1;
        flags.TN_TLAKO_GRAFT_AT = now() + FIT_MINUTES;
        log("graft paid, ready at " + flags.TN_TLAKO_GRAFT_AT);
        say(["You send the credits to the parlor before she can talk herself out of it.",
            "Tlako watches the confirmation pop up and makes a noise you’ve never heard from her before, somewhere between a chirp and a kettle. " + q("They have an opening this evening! The mesh takes a day to settle, they said, so...") + " She bounces on her haunches. " + q("Come back tomorrow! Or the day after! Or whenever you like! But tomorrow would be very, very good."),
            "She hugs " + hugSpot() + " with all four arms, then scurries off to rearrange her entire schedule."]);
        processTime(5);
        clearMenu();
        addButton(0, "Next", back);
    }

    function graftTalk() {
        start();
        var s = sense();
        var lines = ["You ask Tlako how her graft is treating her."];
        if (s === 0) lines.push(q("It’s switched off right now,") + " she says, smoothing her feathers. " + q("Everything’s just like it was before the parlor. I can turn it back on whenever I like."));
        else if (s === 2) lines.push("A ripple runs through her feathers just from you asking. " + q("Everything is wonderful! Do you know how many textures there are in this office? I didn’t. I do now.") + " She squirms on the bench, tail flicking. " + q("I have to sit very carefully."));
        else if (cums() === 0) lines.push(q("I haven’t, um, tried it with anyone yet,") + " she admits, ears pink. " + q("Just a little bit of poking, to check it works. It works. I was waiting for you."));
        else lines.push(q("It’s wonderful,") + " she sighs, and her eyes go a little unfocused. " + q("Sometimes I sit on my chair wrong and have to take a minute."));
        var offerUp = s === 1 && cums() >= 1;
        if (offerUp) lines.push("She hesitates, then fishes out her compact. " + q("There’s, um, one more setting. The parlor called it ‘Devotional.’ I’ve been thinking about it a lot."));
        say(lines);
        processTime(4);
        clearMenu();
        if (s === 1) {
            if (offerUp) addButton(0, "Turn It Up", turnUpTalk, "Turn It Up", "Hear Tlako out about the most sensitive setting.");
            else addDisabledButton(0, "Turn It Up", "Turn It Up", "Tlako wants to get used to her graft before she tries anything stronger.");
        }
        if (s === 2) addButton(1, "Turn It Down", turnDown, "Turn It Down", "Ask Tlako to set her graft back to its normal sensitivity.");
        if (s > 0) addButton(2, "Switch Off", switchOff, "Switch Off", "Ask Tlako to switch her graft off, putting her back the way she was.");
        else addButton(3, "Switch On", switchOn, "Switch On", "Ask Tlako if she’d like her graft switched back on.");
        addButton(14, "Back", back);
    }

    function turnUpTalk() {
        start();
        say([q("So. ‘Devotional,’") + " Tlako says, holding the compact very close to her beak. " + q("It’s for people who want to be really, really, <i>really</i> sensitive. Like, if you preen my head, I might... you know. And my hole would squeeze and flutter all by itself whenever I’m excited. The brochure says it’s very popular with species who like being someone’s...") + " She lowers her voice. " + q("...toy."),
            "Her feathers have fluffed out until she’s nearly spherical. " + q("I want to try it. With you. I want to be your squeezy, squeaky little pleasure toy when you visit. Only yours, and only when I say so, and I can switch it back whenever I like.") + " She peeks up at you. " + q("Is that weird? Is it weird for a self-held tove to want to be somebody’s toy?")]);
        processTime(3);
        clearMenu();
        addButton(0, "Turn It Up", turnUp, "Turn It Up", "Tell her it isn’t weird, and let her set her graft to its most sensitive.");
        addButton(1, "Leave It", function () {
            start();
            say(["You tell her you like her just the way she is for now.",
                q("Okay!") + " she chirps, and if she’s disappointed, she hides it well behind a happy tail-swish. " + q("It’ll still be there. Settings are very patient too.")]);
            back();
        }, "Leave It", "Keep her graft where it is for now.");
    }

    function turnUp() {
        start();
        flags.TN_TLAKO_SENSE = 2;
        log("sense very");
        say([pcNice() ? "You tell her it isn’t weird at all. She owns herself now. Who she wants to be, and for whom, is entirely her call." : pcMischief() ? "You tell her it isn’t weird at all, and that you’re already looking forward to finding out how squeaky." : "You tell her it isn’t weird. She knows what she wants, and so do you.",
            "Tlako beams, then taps her compact with one very deliberate finger.",
            "The effect is immediate. A shiver runs from her ears to the tip of her tail, and she lets out a long, wobbly " + q("Ooooooh...") + " as all four hands grab the edge of the bench. Her tail lashes once, twice. When she shifts her weight, there’s a small, glistening wet spot on the bench under her.",
            q("Okay,") + " she squeaks. " + q("Okay. That’s... yes. That’s on. Wow. I can feel the <i>air conditioning</i>.") + " She looks up at you with all four eyes very wide. " + q("Please don’t pat my head right now or I won’t be able to finish my filing.")]);
        processTime(3);
        clearMenu();
        addButton(0, "Next", back);
    }

    function turnDown() {
        start();
        flags.TN_TLAKO_SENSE = 1;
        log("sense normal");
        say(["You ask Tlako to dial her graft back down.",
            q("Sure!") + " She taps her compact, and her feathers smooth out with a long, contented sigh. " + q("Normal setting. It’s nice to have a break. It’s also nice to know it’s just one tap away.")]);
        processTime(1);
        back();
    }

    function switchOff() {
        start();
        flags.TN_TLAKO_SENSE = 0;
        log("graft off");
        say(["You ask Tlako to switch her graft off.",
            q("Okay!") + " She taps her compact, and her feathers settle all at once. She wiggles experimentally on the bench, then nods. " + q("Off. Just like it was before. My implant’s still there for florking, it just doesn’t feel like anything special for me. Tell me if you want it back on. Or I might just switch it back on myself. It’s mine!")]);
        processTime(1);
        back();
    }

    function switchOn() {
        start();
        flags.TN_TLAKO_SENSE = 1;
        log("graft on");
        say(["You ask Tlako if she’d like her graft switched back on.",
            q("Yes please!") + " she chirps, tapping her compact. A little shiver runs through her feathers. " + q("Hello again, nerves. I missed you.")]);
        processTime(1);
        back();
    }

    /* ================================================================
       Flork Her (she feels it)
       ================================================================ */
    function florkFeel() {
        start();
        var x = safe(function () { var i = pc.cockThatFits(500); return i < 0 ? pc.smallestCockIndex() : i; }, 0);
        var firstFeel = cums() === 0;
        var v = very();
        var c = "[pc.cock " + x + "]";
        var lines = [];
        if (v) lines.push("The moment you ask if she wants to flork, Tlako’s feathers burst out into a pink ball. " + q("Yes! Yes yes yes,") + " she chirps, already shivering, and she nearly drops her compact twice locking the front entrance.");
        else if (firstFeel) lines.push("You ask Tlako if she’d like to flork, now that she can feel it.", q("Oh my goshness. Yes,") + " she breathes, locking the front entrance with a trembling tap. " + q("But go slow, okay? I don’t know what’s going to happen. That’s the exciting part. And also the scary part. Mostly the exciting part."));
        else lines.push("You ask Tlako if she’d like to flork.", q("I was hoping you’d ask,") + " she says with a happy trill, locking the front entrance with a tap.");
        lines.push("You lead her to the bench and " + (tall() ? "pick up" : "heft") + " the round fluffball off the artificial grass, setting her beside you" + (safe(function () { return pc.isCrotchExposed(); }, true) ? "" : " while you undo the front of your [pc.lowerGarments]") + ". You pull out [pc.oneCock], and she reaches for it with all four hands, stroking you to hardness with the confidence of practice.");
        if (v) lines.push("You slide a hand under her tail to find the little bud there, and you barely brush it before Tlako’s whole body locks up. " + q("Eep! Ee-ee-eeeep!") + " She clutches the bench, quivering, as her hole flutters against your fingertip and a gush of slick runs down your wrist. She just came from one touch. " + q("S-sorry! That one doesn’t count! That was a warm-up!") + " she gasps, already pushing her haunches back for more.");
        else if (firstFeel) lines.push("You slide a hand under her tail and find the little bud at its base. Before, she’d only ever puffed up at your touch. This time she gasps. " + q("Oh! Oh, that’s... that’s not weird anymore! That’s <i>nice!</i> Do that again!") + " You do, circling the slick rim with a fingertip, and she lets out a long, warbling churr you’ve never heard from her, her tail curling over her back.");
        else lines.push("You slide a hand under her tail and find her slick little bud. She churrs the moment you touch it, rocking back against your fingers with her tail curled over her back. " + q("Mmm. Yes. That. More of that."));
        lines.push("By the time you lift her over your " + c + ", her hole is dripping. " + (firstFeel && !v ? q("Okay. Okay. I’m ready. I think. Do it.") : q("Please,") + " she whimpers.") + " You lower her down slowly.");
        if (safe(function () { return pc.cocks[x].cLength() > 8; }, false)) lines.push("Inch by inch, she takes you, until you can see the bulge of your cock pushing out her fluffy belly. She presses one hand to it, and her whole body shudders. " + q("I can feel you <i>there</i>. I can feel you everywhere!"));
        else lines.push("Inch by inch, she sinks down until her fluffy rump rests against your hips. She wiggles, and her whole body shudders. " + q("I can feel you! I can feel <i>all</i> of you!"));
        say(lines);
        safe(function () { pc.cockChange(); });

        lines = [""];
        if (v) {
            lines.push("You barely have to move. The graft has turned her hole into the galaxy’s most devoted onahole: it squeezes and ripples along your length all on its own, fluttering faster every time she squeals. You start to bounce her, and she comes on the second stroke, then again on the fifth, her feathers ruffling in waves.",
                q("I’m your toy! I’m your squeezy little toy! Use me, [pc.name], use me, use me!") + " she babbles, all four hands clutching at your wrists. Her eyes have gone glassy and adoring. Every thrust wrings another squeak out of her, and every squeak comes with another clench, until you’re not sure who’s using whom.");
            addCums(4 + safe(function () { return rand(3); }, 0));
        } else if (firstFeel) {
            lines.push("You hold her by her waist and start to slide her up and down your length, slowly. Her squeaks change pitch with every stroke, climbing higher and higher, her feathers rising with them.",
                q("Something’s... something’s happening,") + " she pants, eyes wide. " + q("Is this it? Is this the thing? Oh bankruptcy, oh bankruptcy, oh <i>bankruptcy</i>...!"),
                "Tlako comes for the first time in her life with a long, warbling trill, all four arms flung around your wrists and her whole body clenching down on you in quivering waves. Her feathers fluff out so far that only her bustier keeps her from becoming a perfect sphere.");
            addCums(1);
        } else {
            lines.push("You bounce her up and down your length, and she meets every stroke, squeezing down on you as she’s learned to, except now she moans with it. Her chirps go breathy and broken, and her hole gets slicker by the second.",
                q("Don’t stop, don’t stop, don’t...!") + " Tlako comes with a warbling cry, clenching down on you in quivering waves, her tail lashing against your thigh.");
            addCums(1 + (safe(function () { return rand(3); }, 0) === 0 ? 1 : 0));
        }
        var cq = safe(function () { return pc.cumQ(); }, 100);
        lines.push("That pulsing grip is more than you can take. You slam her down as far as she’ll go and fire " + (cq >= 1000 ? "a torrent of [pc.cum] into her. Most of it spurts back out around your cock, spattering her pink rump" : cq >= 50 ? "jet after jet of [pc.cum] into her, a warm dribble oozing out around your shaft" : "a spurt of [pc.cum] deep inside her") + ". " + (v ? "Feeling you cum sets her off again, and she squeals through one more shuddering peak, milking you dry." : "She gasps at the warmth of it, shivering on your cock."));
        if (safe(function () { return pc.hasKnot(x); }, false)) lines.push("Your knot swells inside her, locking the two of you together. This time Tlako doesn’t panic. She just wiggles, feels it tug, and trills happily. " + q("Ooh. That’s nice. Stay."));
        lines.push("When you finally slip free, you set her down on your lap, and she flops against you, boneless and blissful, feathers sticking out in every direction.");
        if (firstFeel && !v) lines.push(q("So <i>that’s</i> why you all make such a fuss,") + " she murmurs, dazed. " + q("I need to re-evaluate... everything. All my margins. All of them.") + " She burrows her beak against you. " + q("Thank you. Thank you, thank you, thank you."));
        else if (v) lines.push(q("Best... setting...") + " she mumbles, twitching every time your hand brushes her feathers. " + q("Five stars. I’m leaving a review.") + " She nuzzles you with her beak. " + q("Come back soon. Your toy will be waiting."));
        else lines.push(q("Mmmm. I love that I can feel that now,") + " she sighs, nuzzling you. " + q("Best gift. Best pre-paid favor. Best everything."));
        lines.push("You preen her head for a while as she comes down, then get dressed. She unlocks the front entrance with a lazy, satisfied tap.");
        say(lines);
        safe(function () { IncrementFlag("FLORKED_TLAKO"); });
        processTime(v ? 45 : 40);
        safe(function () { if (pc.hasKnot(x)) processTime(20); });
        safe(function () { pc.orgasm(); });
        leaveOffice();
    }

    /* ================================================================
       Pet Her (any body)
       ================================================================ */
    function petHer() {
        start();
        var v = very();
        var first = cums() === 0;
        var lines = ["You take a seat on one of the benches and pat your lap. Tlako lights up, locks the front entrance with a tap, and clambers up, settling her round, fluffy rump against you" + (tall() ? "" : ", which on you takes a little more climbing") + ".",
            "She slips off her headband and leans back into you as you start to preen her, running your fingers from her beak up between her long ears and down the back of her neck. She hums, eyes closing."];
        if (v) {
            lines.push("She doesn’t hum for long. Three strokes in, her hum climbs into a squeak, and on the fourth stroke between her ears, she comes, just from that, clutching your knee with all four hands as her tail thrashes. " + q("Head pats!") + " she wails. " + q("I came from <i>head pats!</i>"),
                "You slip your other hand under her tail while she’s still shaking. Her little bud is soaked and fluttering, and it practically sucks in your fingers, squeezing and rippling around them like a toy made just for your hand. You keep preening her with one hand and pumping her with the other, and Tlako dissolves into a squealing, squirming puffball that comes again, and again, every few strokes.",
                q("Your toy,") + " she gasps between peaks. " + q("I’m your squeaky toy. Squeeze me some more. Please, please, please."),
                "By the time you finally ease your fingers out, she’s lost count, and so have you. She lies sprawled across your lap with all four arms limp, chest heaving, a dopey smile on her beak.");
            addCums(5 + safe(function () { return rand(4); }, 0));
        } else {
            lines.push("You slip your other hand under her tail and find the slick little bud there. " + (first ? "She gasps at the first touch, eyes flying open. " + q("Oh! Oh, that’s what it feels like? That’s what it’s <i>supposed</i> to feel like?") : "She shivers at the first touch and spreads her haunches for you with a happy churr.") + " You keep one hand preening her head and work two fingers into her, slow and steady, curling them as you go.",
                "Tlako’s hum turns into a warble. Her four hands grab at your knees and your wrist, and her hips rock back against your fingers faster and faster until she comes with a long, trilling cry, clenching down around your fingers in quivering waves." + (first ? " It’s the first time she’s ever felt it, and for a long moment she just shakes, eyes wide, beak open." : ""),
                first ? q("I need,") + " she says weakly, " + q("to re-evaluate all of my margins.") : q("Mmm. Best freelance perk,") + " she sighs, melting back against you.");
            addCums(1);
        }
        lines.push("You keep petting her until her feathers smooth back down. Eventually, she slips her headband back on, hops off your lap, and unlocks the door, still a little wobbly on her feet.");
        say(lines);
        processTime(v ? 30 : 25);
        safe(function () { pc.changeLust(v ? 20 : 12); });
        clearMenu();
        addButton(0, "Next", back);
    }

    window.tnTlako = {
        hook: hook,
        menu: function () { safe(menu); },
        logLine: function () { return safe(logLine, ""); },
        on: on
    };
})();
