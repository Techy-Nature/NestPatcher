/* TN Breast Boobily Crew for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Recruit Breast Boobily, star of the bar-screen legal drama "Breast Boobily: Attorney at Law",
   after she shoots the last episode of her show.

   - When: once you've watched Episode 4 on a bar screen (the last episode the game has) and
     the day after it aired has passed. Setting: "Any time" lets you meet her without the
     episodes.
   - Where: Tavros, Residential Deck, North-East Plaza (the palms). She sits on the edge of
     the wishing fountain from TN_ResDeckFountain, staring into the water and wondering where
     to go next. With the fountain turned off she sits on a bench under the palms instead.
     Her button is in slot 3 ("Breast" if you've seen the show, "Blonde" if you haven't).
   - Offer a Berth (needs a free crew slot): she joins your crew. Before you leave the plaza,
     Steele asks her real name: Jennifer "Jenna" Alexander. "Breast Boobily" was the part,
     "Hailey Harum" is the name on the credits, and both exist because her real name is so
     common. On the ship she goes by Jenna.
   - On the ship: a "Jenna" button in the crew list, with Talk (seven topics), Titfuck (needs a
     cock), Nap on Her Pillows (anyone), Double Dick (two or more cocks, needs
     TN_MultiDick_v3.2.js), and Send Away (she waits on her bench by the fountain, where
     "Come Aboard" brings her back). She counts toward your crew capacity.
   - Flags (in your save): TN_BB_MET (1), TN_BB_CREW (1 = aboard, 0 = waiting on Tavros),
     TN_BB_RECRUITED_TS, TN_BB_TALKS, TN_BB_TITFUCK, TN_BB_PILLOW, TN_BB_DD.
     Setting (this device): tn.breastBoobily.v1.

   Needs TN_BreastBoobily_v3.2.mod (the plaza hook, the crew count and the crew list button).
   Toggle: Android Mods / TN Mod Settings > "Breast Boobily Crew". Turned off, she isn't in
   the plaza or on the ship and doesn't count as crew; every flag is kept for later.

   Written by Claude at TechyNest's behest. In-game author: Neston. */
(function () {
    "use strict";
    if (window.tnBreastBoobily) return;

    var MOD_ID = "TN_BreastBoobily";
    var NAME = "Breast Boobily Crew";
    var STORE = "tn.breastBoobily.v1";
    var SLOT = 3;

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [BreastBoobily] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BreastBoobily] " + msg); } catch (e) {}
    }
    function on() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function q(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }
    function para(text) { window.output("\n\n" + text); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function bump(key) { try { window.IncrementFlag(key); } catch (err) { F()[key] = num(F()[key]) + 1; } }
    function next() {
        window.clearMenu();
        window.addButton(0, "Next", window.mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { meet: "finale" };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.meet === "anytime") s.meet = "anytime";
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // State
    // ---------------------------------------------------------------------------
    function sawShow() { return F().BREAST_BOOBILY_WATCHED !== undefined; }
    function sawFinale() { return F().BREAST_BOOBILY_FOURTH_EP_WATCH_TOTAL !== undefined; }
    function finaleCooling() { return P(function () { return PC().hasStatusEffect("Breasting Boobily CD"); }, false); }
    function met() { return F().TN_BB_MET === 1; }
    function recruited() { return F().TN_BB_CREW === 0 || F().TN_BB_CREW === 1; }
    function aboard() { return on() && F().TN_BB_CREW === 1; }
    function waiting() { return on() && F().TN_BB_CREW === 0; }
    function shipFull() { return P(function () { return window.fullCrew(); }, false); }
    function fountainOn() { return P(function () { return typeof window.tnFountainOn === "function" && window.tnFountainOn(); }, false); }
    // She's at the plaza once the last episode has aired and a day has passed since you saw
    // it (the game's own 24-hour "Breasting Boobily CD"), or right away with "Any time".
    // Once you've met her she stays until she joins you.
    function atPlaza() {
        if (!on() || recruited()) return false;
        if (met() || settings.meet === "anytime") return true;
        return sawFinale() && !finaleCooling();
    }

    function body(o) {
        var pc = PC();
        if (P(function () { return pc.isTaur(); }, false)) return o.taur !== undefined ? o.taur : o.biped;
        if (P(function () { return pc.isNaga(); }, false)) return o.naga !== undefined ? o.naga : o.biped;
        return o.biped;
    }
    // "the fountain" when the Wishing Fountain mod is on, "the bench" when it isn't.
    function spot(fountain, bench) { return fountainOn() ? fountain : bench; }

    function show(name) {
        P(function () { window.clearBust(); });
        P(function () { window.showBust("BREAST_BOOBILY"); });
        P(function () { window.showName(name || (recruited() ? "Jenna" : "Breast\nBoobily")); });
        window.author("Neston");
    }
    function scene(name) { window.clearOutput(); show(name); }

    // ---------------------------------------------------------------------------
    // The plaza (North-East Plaza, Residential Deck)
    // ---------------------------------------------------------------------------
    function plazaRoom() {
        if (typeof window.flags === "undefined") return;
        try {
            if (waiting()) {
                para(spot(
                    "Jenna is back on her favorite spot on the fountain’s rim, legs crossed and sunglasses pushed up into her platinum hair, idly trailing her fingers in the water for the koi. Every few minutes someone does a double take at her silhouette. She waves at you the second she sees you.",
                    "Jenna has claimed the bench under the tallest palm, legs crossed and sunglasses pushed up into her platinum hair. Every few minutes someone does a double take at her silhouette. She waves at you the second she sees you."));
                window.addButton(SLOT, "Jenna", waitingApproach, "Jenna", "Your crewmate is waiting for you here.");
                return;
            }
            if (!atPlaza()) return;
            var who = sawShow()
                ? " There’s no mistaking that silhouette, even in a hoodie big enough to sleep three: it’s Breast Boobily, Attorney at Law, without the purple suit."
                : " Even in a hoodie big enough to sleep three, the woman’s chest is impossible to miss: it pushes the fabric out halfway to her knees.";
            if (!met()) {
                para(spot(
                    "A platinum blonde is sitting alone on the rim of the wishing fountain, her elbows on her knees and her chin in her hands, staring down into the water like it might have an answer for her. A battered rolling suitcase leans against her shin." + who,
                    "A platinum blonde is sitting alone on a bench under the palms, her elbows on her knees and her chin in her hands, staring at nothing at all. A battered rolling suitcase leans against her shin." + who));
            } else {
                para(spot(
                    "Breast Boobily is still sitting on the rim of the fountain with her suitcase, watching the koi chase each other around the coins on the bottom.",
                    "Breast Boobily is still sitting on her bench under the palms with her suitcase, watching people walk by without really seeing them."));
            }
            window.addButton(SLOT, sawShow() || met() ? "Breast" : "Blonde", met() ? approachAgain : approach,
                sawShow() || met() ? "Breast Boobily" : "Blonde",
                met() ? "Go and see how she’s doing." : "She looks like she could use somebody to talk to.");
        } catch (err) { console.warn("[TN] Breast Boobily (plaza)", err); }
    }

    function approach() {
        scene(sawShow() ? "Breast\nBoobily" : "Blonde");
        F().TN_BB_MET = 1;
        out(body({
            biped: "You wander over and take a seat beside her",
            taur: "You wander over and fold your legs beneath you beside her",
            naga: "You slither over and settle your coils beside her"
        }) + spot(" on the fountain’s rough stone rim. The koi drift over to inspect you, decide you’re not food either, and drift away again.", " on the bench. A palm frond sways overhead in the breeze from the air vents."));
        para("Up close she’s even more striking. Long platinum hair is pulled back in a messy knot, a pair of oversized sunglasses pushed up into it, and her amber eyes are a little red around the edges. The hoodie is plain grey and enormous, and it’s still losing a war against her chest: two gravity-defying slopes of fabric that start at her collarbones and don’t end until somewhere around her hips. She’s got her arms folded under them like she’s used to the weight and long past tired of it.");
        para("She doesn’t look up. " + q("If you want a holo, I’ve got a pen in here somewhere,") + " she says to the water, already reaching for her suitcase. " + q("Just don’t ask me to say the catchphrase. I’m off the clock. Permanently, as of this morning."));
        if (sawShow()) {
            para("You tell her you don’t need an autograph, though you’ve caught a few episodes. Pretty good ones, actually.");
            para("That gets her to look at you. She studies your face for a long second, like a lawyer sizing up a witness, and then something in her shoulders lets go. " + q("Huh. You mean that.") + " A tired smile. " + q("Which ones?"));
            para("You tell her. When you get to the fourth one, with the new case and Detective Trixie, she winces.");
            para(q("Yeah. Enjoy that cliffhanger, because it’s staying a cliffhanger.") + " She tips her head back and squints at the lights. " + q("We wrapped it last night. Last scene on the call sheet, last take, and then the producer came out and told everyone the network passed. No second season. They’re airing what’s in the can and that’s it. Six years of Breast Boobily, Attorney at Law, and she just... stops. Mid-case."));
        } else {
            para("You admit you don’t know who she is. That gets her to look at you, and then, of all things, to laugh: a short, surprised bark that shakes everything under the hoodie.");
            para(q("Oh, thank the stars. Somebody on this station doesn’t know my boobs by name.") + " She holds out a hand. " + q("Breast Boobily. Attorney at Law. Or I was, on the holo, every week for six years. Legal drama. Lots of objecting. Lots of... wardrobe malfunctions.") + " She waves at her chest as if it explains everything, which, to be fair, it mostly does.");
            para(q("We wrapped last night. Last scene, last take, and then the producer came out and told us the network passed. No second season. They’re airing what’s already shot and that’s it."));
        }
        para("She looks back down at " + spot("the water. A koi noses at the spot where her reflection is, then flicks away.", "her hands.") + " " + q("I walked out of the studio this morning with this suitcase and the shoes I came in with. Handed back the blazer. They’re going to cut it up for the next show’s costumes, you know? And I just kept walking until I found " + spot("water", "somewhere to sit") + ". Six years, I always knew exactly where to stand. There were little marks taped on the floor.") + " She shrugs, and the hoodie shrugs a good second later. " + q("Now there’s no marks."));
        para(q("Sorry. You came over here to be nice and I’m dumping my whole existential crisis on you.") + " She wipes under one eye with the back of her wrist, careful of mascara that isn’t there. " + q("I’m an actress. We do this. Ignore me."));
        window.processTime(15);
        plazaMenu();
    }

    function approachAgain() {
        scene("Breast\nBoobily");
        out("She spots you coming and scoots over to make room. " + q("You came back! Either you’re very kind or I’m very interesting. I’ll take either."));
        para(pick([
            "She’s been feeding the koi bits of a protein bar. " + q("Don’t tell the centaur. There’s a sign."),
            "She’s scrolling through a casting extranet on her codex, and she shuts it off with a grimace. " + q("Forty auditions for ‘busty receptionist,’ one for ‘busty corpse.’ I’m weighing my options."),
            "Her suitcase has a fresh sticker on it now: an ad for a Tavros noodle place. " + q("Somebody slapped it on while I wasn’t looking. Honestly, it’s the best offer I’ve had all week.")
        ]));
        window.processTime(5);
        plazaMenu();
    }

    function plazaMenu() {
        window.clearMenu();
        window.addButton(0, "Her Plans", herPlans, "Her Plans", "Ask what she’s going to do now.");
        if (shipFull()) window.addDisabledButton(1, "Offer Berth", "Offer a Berth", "Your ship doesn’t have room for another crewmember right now.");
        else window.addButton(1, "Offer Berth", offerBerth, "Offer a Berth", "Offer her a place on your ship.");
        window.addButton(14, "Leave", leave, "Leave", "Leave her to her thoughts for now.");
    }

    function herPlans() {
        scene("Breast\nBoobily");
        out("You ask her what she wants to do now that the show’s over.");
        para(q("That’s the question, isn’t it?") + " She pulls her knees up as far as her chest will allow, which isn’t far. " + q("My agent wants me to do a reboot pitch. ‘Breast Boobily: Space Lawyer.’ Same suit, same jokes, just with a starship in the background."));
        para(q("And the thing is... the whole time we were shooting, the show was set on old Earth. Pre-warpgate. A city nobody could decide was supposed to be in Japan or California. Every park, every beach, every ‘outdoor’ scene was a set or a green wall. I’ve played a woman who went everywhere, and I’ve never actually <i>been</i> anywhere. I was born on a station, I trained on a station, I worked on a station.") + " She looks up at the plaza’s artificial sky. " + q("Six years of fake parks. I think I want to see a real one."));
        para(q("Which is a lovely dream for somebody with a suitcase, no job and a monthly bra budget higher than most people’s rent."));
        window.processTime(10);
        plazaMenu();
    }

    function leave() {
        scene("Breast\nBoobily");
        out("You tell her you’ve got places to be, but that it was nice to meet her.");
        para(q("You too. Really.") + " She gives you a little two-fingered salute, then goes back to " + spot("watching the koi", "watching the crowd") + ". " + q("I’ll probably still be here. Turns out it’s a good spot for having no idea what you’re doing."));
        window.processTime(2);
        next();
    }

    function offerBerth() {
        scene("Breast\nBoobily");
        out("You tell her you’ve got a ship, a lot of real planets on the route, and a spare bunk. If she wants to see something that isn’t a set, she’s welcome aboard.");
        para("She stares at you. Then she laughs, and then she stops laughing when she realizes you aren’t. " + q("You’re offering a <i>job</i> to a woman whose only professional skill is pointing dramatically at people?"));
        para("You point out that she’s great at reading people, she’s clearly brave enough to stand up in front of a whole galaxy, and you’ve seen what she can keep in that bra. That’s more than half your crew could put on a résumé.");
        para("Breast opens her mouth, closes it, and for a long moment just looks at " + spot("the water", "the palms") + ". When she looks back at you, she’s smiling for real.");
        para(q("Objection,") + " she says softly. " + q("Overruled.") + " She stands, grabs the handle of her suitcase, and offers you her free hand. " + q("Okay, Captain. I’m in. I don’t have a clue what I’m doing, but I’ve been faking it in front of a camera for six years. How hard can space be?"));
        para("(<b>Breast Boobily has joined your crew!</b>)");
        F().TN_BB_CREW = 1;
        F().TN_BB_MET = 1;
        F().TN_BB_RECRUITED_TS = now();
        window.processTime(5);
        dbg("recruited");
        window.clearMenu();
        window.addButton(0, "Her Name", realName, "Her Name", "Before you go, ask what you should actually call her.");
    }

    function realName() {
        scene("Breast\nBoobily");
        out("Before you head for the elevators, you ask her the question that’s been bugging you since you sat down. Is Breast Boobily her real name?");
        para("She snorts so hard she nearly drops the suitcase. " + q("Stars, no. Can you imagine? No. ‘Breast Boobily’ is the part. The credits say Hailey Harum, and that’s fake too. My agent came up with it in about four seconds."));
        para(q("My real name is Jennifer Alexander.") + " She says it like a confession. " + q("Jenna. And do you know how many Jennifer Alexanders there are in the UGC? I looked it up once. When I went to my first casting call there were <i>three</i> of us in the waiting room. Three! One of them got the part. So my agent said nobody remembers a Jennifer Alexander, and the next week I was Hailey Harum. Then the show happened, and now even my landlord calls me Breast."));
        para("She tilts her head, considering you. " + q("But on your ship... I think I’d like to be Jenna. If that’s okay. She hasn’t gotten out much."));
        para("You tell her it’s more than okay. Jenna Alexander beams, and it’s a very different smile from the one on the holo: smaller, a little crooked, and entirely hers.");
        para(q("Okay. Jenna it is. Lead the way, Captain."));
        para("(<b>Jenna will be waiting for you aboard your ship.</b>)");
        window.processTime(20);
        next();
    }

    // Waiting on Tavros after Send Away.
    function waitingApproach() {
        scene("Jenna");
        out(q("Captain!") + " Jenna hops up " + spot("off the rim of the fountain", "off the bench") + " the moment you get close. " + q("Are you here to rescue me? Because a man just asked me to sign his forearm, and I think he’s going to get it tattooed."));
        window.processTime(2);
        window.clearMenu();
        if (shipFull()) window.addDisabledButton(0, "Come Aboard", "Come Aboard", "Your ship doesn’t have room for her right now.");
        else window.addButton(0, "Come Aboard", comeAboard, "Come Aboard", "Bring her back to the ship.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function comeAboard() {
        scene("Jenna");
        F().TN_BB_CREW = 1;
        out("You tell her to grab her suitcase. She already has it in hand.");
        para(q("Oh, thank goodness. I was starting to run out of things to say to the fish."));
        window.processTime(10);
        dbg("back aboard");
        next();
    }

    // ---------------------------------------------------------------------------
    // Crew: the crew list, her menu, Talk
    // ---------------------------------------------------------------------------
    function crewCount() { return aboard() ? 1 : 0; }
    function crewBlurb(slot) {
        if (!aboard()) return "";
        window.addButton(slot, "Jenna", crewApproach, "Jenna", "Visit Jenna Alexander, better known to the galaxy as Breast Boobily.");
        return "\n\n" + pick([
            "Jenna Alexander has taken over a corner of the common area with a stack of datapads and a cup of tea. She’s teaching herself astrogation, very slowly, and narrating every step under her breath like it’s a closing argument.",
            "You can hear Jenna before you see her, running lines out loud in her cabin. There’s no script any more, so she seems to be making up her own. They’re surprisingly good.",
            "Jenna is pressed up against the nearest viewport, as much of her as fits, watching the stars like she still can’t believe they’re real."
        ]);
    }
    function crewApproach() {
        scene("Jenna");
        out(pick([
            "Jenna looks up from a datapad full of star charts and lights up. " + q("Captain! Perfect timing. I need someone to tell me what a ‘gravity well’ is, and I need them to say it slowly."),
            "You find Jenna in her bunk with her feet up, a holo of a real, live alien beach playing on the wall. " + q("Look at it,") + " she says. " + q("No green screen. Somebody actually stood there.") + " She pats the bunk beside her. " + q("What can I do for you?"),
            "Jenna is in the middle of wrestling a sports bra the size of a hammock over her head. She gets it down with a heroic tug and a wobble that seems to go on for a full second after she stops moving. " + q("Hi! You saw nothing. What’s up?")
        ]));
        window.processTime(1);
        crewMenu();
    }
    function crewMenu() {
        var pc = PC();
        window.clearMenu();
        window.addButton(0, "Talk", talkMenu, "Talk", "Chat with Jenna.");
        if (P(function () { return pc.hasCock(); }, false)) window.addButton(1, "Titfuck", titfuck, "Titfuck", "Six years of the galaxy wondering what it’d be like. Find out.");
        else window.addDisabledButton(1, "Titfuck", "Titfuck", "You need a cock for this.");
        window.addButton(2, "Nap on Her Pillows", pillow, "Nap on Her Pillows", "Rest your head on her chest and doze off. She helps you unwind first. Restores some HP and energy.");
        P(function () {
            if (window.tnMultiDick) window.tnMultiDick.offer(3, "Double Dick", doubleDick, "Two of you, and she’s got two holes. Then there’s the chest.");
            return true;
        });
        window.addButton(10, "Send Away", sendAway, "Send Away", "Ask her to wait for you on Tavros, by the " + spot("fountain", "palms") + " on the Residential Deck. You can pick her up there later.");
        window.addButton(14, "Back", window.mainGameMenu);
    }

    var TOPICS = [
        { id: "show", label: "The Show", tip: "Ask how Breast Boobily: Attorney at Law got made." },
        { id: "chest", label: "Her Chest", tip: "The forums never settled it. Are they real?" },
        { id: "mace", label: "Cocksure", tip: "Ask about the man who played Prosecutor Mace Cocksure." },
        { id: "dick", label: "Det. Trixie", tip: "Ask about the woman who played Detective Richelle “Dick” Trixie." },
        { id: "cliff", label: "Cliffhanger", tip: "What would have happened after the last episode?" },
        { id: "name", label: "Her Name", tip: "Ask how she feels about being Jenna again." },
        { id: "ship", label: "Ship Life", tip: "Ask how she’s settling in." }
    ];
    function talkMenu() {
        scene("Jenna");
        out("You ask if she’s got time to talk.");
        para(q("For you? I have nothing but time. That’s sort of my whole situation right now.") + " She pats the spot beside her.");
        talkButtons();
    }
    function talkButtons() {
        window.clearMenu();
        for (var i = 0; i < TOPICS.length; i++) {
            (function (t, slot) {
                window.addButton(slot, t.label, function () { talk(t.id); }, t.label, t.tip);
            })(TOPICS[i], i);
        }
        window.addButton(14, "Back", crewApproach);
    }
    function talk(id) {
        scene("Jenna");
        bump("TN_BB_TALKS");
        var t = {
            show: function () {
                out("You ask how a show called <i>Breast Boobily: Attorney at Law</i> ever got made.");
                para(q("Honestly? It was supposed to be a parody.") + " Jenna grins. " + q("The writers wanted to make fun of every old-Earth legal drama ever made. Big dramatic pointing, evidence that shows up out of nowhere, everyone secretly in love with their rival. Then they cast me, and somebody at the network saw the first fitting and said, ‘What if it was also porn?’"));
                para(q("So it was both. Every week. We’d do a real, honest-to-stars courtroom scene, and then the camera would cut to me getting ‘accidentally’ soaked in a bathroom.") + " She rolls her eyes, but she’s smiling. " + q("The funny part is the mysteries were good. The writers worked really hard on those cases. People came for the boobs and stayed for the forensics. And then went back for the boobs."));
                para(q("Oh, and the evidence in the bra? That was real. Props would hand me a baggie before the take and I’d tuck it in. I once lost a fake murder weapon in there for a whole afternoon."));
            },
            chest: function () {
                out("You admit the extranet forums never did agree on whether her chest is prosthetic, implants, mods or the real thing.");
                para("Jenna laughs so hard she has to brace them with both arms. " + q("I know! There are threads about it that are longer than our scripts. Someone did math. With diagrams."));
                para(q("They’re real. Grew into them, the old-fashioned way, plus a little help from a bottle of something when I was twenty and broke and a casting director told me to ‘think bigger.’") + " She hefts them, a gesture that takes visible effort. " + q("I thought bigger. And then they just kept going. The studio had to build me a special chair. And a special bra. And a special everything."));
                para(q("The ones in the flashbacks were fake. The actress who played young Breast wore prosthetics so heavy she had to sit down between takes.") + " She shakes her head. " + q("I sent her flowers every week."));
            },
            mace: function () {
                out("You ask about her co-star, Prosecutor Mace Cocksure, the man with the slicked-back red crest and the smirk.");
                para(q("Desmond!") + " Jenna’s whole face softens. " + q("Desmond Pell. You would not believe it, but he is the shyest man in the galaxy. He’d do the whole ‘Objection, Ms. Boobily’ thing, swagger over, pin me to a sink, and the second the director yelled cut he’d go bright red and ask if I was okay. Every single time. Six years."));
                para(q("He’s married to one of our lighting techs. They have two kids and a very fat cat. He showed me pictures of the cat between takes.") + " She sighs. " + q("He called me this morning to say he’s going to do dinner theater. He sounded happy. I hope he is."));
            },
            dick: function () {
                out("You ask about Detective Richelle “Dick” Trixie, the seven-foot detective in the trenchcoat.");
                para(q("Oh, Gretchen. Gretchen Oakes. She’s exactly like Dick, only smarter and meaner at cards.") + " Jenna snorts. " + q("She hated the trenchcoat. Hated it. It was this ugly yellow thing they’d had made for some old detective show, and she said it smelled like a dead man’s regrets. She set it on fire at the wrap party."));
                para(q("And yes, before you ask, that’s all her, too. She used to joke that she was the only person on set who didn’t need a stunt double for anything.") + " Jenna’s cheeks go a little pink. " + q("I didn’t need much acting in that last episode, let’s put it that way."));
            },
            cliff: function () {
                out("You ask her what would have happened after the last episode. The new case, the crime scene, Detective Trixie. You never got to see any of it.");
                para("Jenna lights up like you just handed her a script. " + q("Okay. Okay! So. The victim was a celebrity chef, and everybody thinks it was his sous chef, right? Because she inherits the restaurant. But Breast notices the walk-in freezer was set two degrees warmer than it should’ve been."));
                para("For the next twenty minutes she walks you through the whole case: three suspects, a forged recipe book, a dramatic courtroom reveal involving an ice sculpture, and one scene in the walk-in freezer that she describes in such loving detail you’re pretty sure it would have needed its own content warning. She acts out every part, including the judge, and when she gets to the big " + q("OBJECTION!") + " she points at you so hard you flinch.");
                para(q("And then Cocksure proposes. In court. On one knee. And she says...") + " She stops, and grins. " + q("Nobody knows. They never wrote it. We were going to find out in season seven."));
                para("You tell her that’s cruel. She looks delighted.");
                window.processTime(20);
            },
            name: function () {
                out("You ask how it feels being Jenna again after all this time.");
                para("She thinks about it for a while, fingers drumming on her knee. " + q("Weird. Good weird. For six years, the second I walked into a room, people already knew who I was. They knew my catchphrase. They knew my bra size, give or take. They didn’t know anything that was <i>me</i>."));
                para(q("Jenna Alexander doesn’t have a catchphrase. She likes tea with too much sugar in it, and old-Earth jigsaw puzzles, and she’s terrible at cards. She wanted to be a marine biologist when she was little, which is funny, because she’s never seen an ocean.") + " She smiles at you. " + q("I’m still getting to know her. She’s nice. I think you’d like her."));
                para("You tell her you already do.");
            },
            ship: function () {
                out("You ask how she’s settling in aboard.");
                para(q("I love it. I love it so much it’s embarrassing.") + " Jenna ticks things off on her fingers. " + q("Real windows. Real stars. Real planets that don’t wobble when somebody bumps them. I went outside last week and the ground was <i>uneven</i>, Captain. I almost cried."));
                para(q("There have been some... adjustments.") + " She gestures at the narrow doorway of her cabin. " + q("I have to turn sideways. And bulkheads are a lot less forgiving than studio flats. And nobody warned me what happens to my center of gravity when the ship changes course. I walked into a wall. Twice. The same wall."));
                para(q("But nobody here wants a holo. Nobody asks me to say the catchphrase. They just ask if I want more tea.") + " She leans her head on your shoulder for a second. " + q("Thank you. For asking me, at the fountain."));
            }
        }[id];
        if (t) t();
        window.processTime(10);
        talkButtons();
    }

    function sendAway() {
        scene("Jenna");
        F().TN_BB_CREW = 0;
        out("You tell Jenna you need her bunk for a while, and ask if she’d mind waiting for you on Tavros.");
        para(q("I know exactly where I’ll be.") + " She’s already packing the suitcase, which takes about thirty seconds because she still barely owns anything. " + q("Residential Deck, by the " + spot("fountain", "palms") + ". Come get me when you want me back, Captain. Don’t forget about me, or I’ll start a fan club for the koi."));
        window.processTime(5);
        dbg("waiting on Tavros");
        next();
    }

    // ---------------------------------------------------------------------------
    // Sex
    // ---------------------------------------------------------------------------
    function titfuck() {
        scene("Jenna");
        var pc = PC();
        var c = P(function () { return pc.biggestCockIndex(); }, 0);
        var big = P(function () { return pc.cocks[c].cLength(); }, 8) >= 18;
        out("You tell her you’ve been wondering about something since the first time you saw her on a bar screen.");
        out(" Jenna’s eyebrow goes up. " + q("Only since then? Captain, half the galaxy has been wondering about the same thing for six years.") + " She’s already pulling the hoodie off over her head. It takes a while; there’s a lot of hoodie, and a lot more of her, and when she finally gets free her chest drops back into place with a deep, heavy <i>whump</i> that you swear you can feel through the deck plating.");
        para("Out of the bra she’s even more ridiculous: two vast, pale, freckle-dusted mounds that spill out across her lap and onto the bunk, nipples as wide as your palm. She looks very pleased with your reaction. She pats the edge of the bunk. " + body({
            biped: q("Sit. Let me do the work. I’ve had a lot of practice making these look good on camera."),
            taur: q("Okay, you’re going to have to stand right there and let me get underneath you. Hold still, Captain."),
            naga: q("Get comfortable, scales. Let me do the work.")
        }));
        para(body({
            biped: "You sit, and she sinks to her knees between your legs",
            taur: "You stand over the bunk, and she wriggles underneath your lower body on her knees",
            naga: "You coil up on the edge of the bunk, and she kneels in front of you"
        }) + ", " + (P(function () { return pc.isCrotchExposed(); }, false) ? "your [pc.cock " + c + "] already stiffening in front of her face." : "tugging your gear aside until your [pc.cock " + c + "] springs free right in front of her face.") + " She gives it an appraising look. " + q("Oh, I like you. Hold on to something.") + " Her breath is warm on your skin, and she’s clearly enjoying taking her time.");
        para("She lifts one breast in both arms, then the other, and lets them fall closed around you. You vanish. " + (big ? "Even your [pc.cock " + c + "], which has made more than one partner give up halfway, is swallowed whole; only your [pc.cockHead " + c + "] peeks out of the top of her cleavage, and only when she pushes down hard." : "Your [pc.cock " + c + "] is simply gone, lost somewhere deep in a world of hot, soft, impossibly heavy flesh.") + " It’s like being hugged by a warm, living mattress. Then she squeezes.");
        para("Jenna presses them together with her arms and starts to move, slow at first, then faster, the whole vast weight of her chest rolling up and down your shaft in great heavy waves. She works her tits like a professional, because she is one: little twists and rolls you didn’t know were possible, a squeeze at the bottom, a slick drag at the top. Every time she drops, her breasts slap against " + body({ biped: "your thighs", taur: "your belly", naga: "your coils" }) + " with a wet clap that echoes off the cabin walls. You grab whatever you can reach and hold on.");
        para(q("You know,") + " she pants, grinning up at you over the top of her cleavage, " + q("they had a body double. For the close-ups. Can you believe that? Some poor woman with fake ones, and me sitting in my chair eating a sandwich.") + " She squeezes harder, and you groan. " + q("This is so much better. This is <i>mine</i>."));
        para("She changes things up as she goes, the way only a professional would. Sometimes she holds perfectly still and lets you fuck her cleavage yourself, watching your face the whole time. Sometimes she bounces in quick little pulses that send ripples all through her chest. Once she leans down and licks your tip when it peeks out of the top, and you nearly lose it right there. She laughs at the noise you make.");
        para("She drools down into her cleavage to make it slicker and keeps going until your hips are bucking up into her with no rhythm left at all. When you tell her you’re close she just smiles and wraps her arms around her chest as tight as she can, burying you in a pressure so total it feels like your whole body is inside her. Your toes curl. Every breath you take is full of the warm, sweet smell of her skin.");
        if (P(function () { return pc.cumQ(); }, 0) >= 2000) para("You cum with a shout. [pc.Cum] erupts up out of her cleavage like a geyser, splattering her chin, her cheeks, her hair, and pooling between her breasts until it starts to overflow down her stomach. She just keeps squeezing, milking out every last pulse, laughing in delight as you paint her. It takes a long time.");
        else para("You cum with a groan, pumping your [pc.cum] deep into her cleavage, where it vanishes with the rest of you. When she finally lets you slide free, a slick white string still links you to her chest. Her nipples are hard against your thighs, and she shivers as the last pulse fades. She looks enormously pleased with herself.");
        para("Jenna sits back on her heels, flushed and grinning, and spreads her cleavage open with two fingers to inspect the mess. " + q("Okay. That’s going in the reel.") + " You point out that there is no reel any more. She shrugs, very slowly, and it’s still bouncing when she answers. " + q("My reel, Captain. The private one."));
        bump("TN_BB_TITFUCK");
        window.processTime(30);
        P(function () { pc.orgasm(); });
        next();
    }

    // Double Dick (needs TN_MultiDick_v3.2.js and two or more cocks): her pussy and her ass,
    // with any extra cocks between her breasts.
    function doubleDick() {
        scene("Jenna");
        var pc = PC(), MD = window.tnMultiDick;
        var d = MD.pick(500, 300), a = d.a, b = d.b, extra = MD.extraCount(d), first = !num(F().TN_BB_DD);
        var knot = P(function () { return pc.hasKnot(a); }, false);
        if (first) {
            out("Jenna catches you undressing and does a slow double take, like someone in one of her own courtroom scenes spotting a surprise witness. " + q("Objection,") + " she says. " + q("Counsel didn’t disclose there " + (MD.n() > 2 ? "were " + MD.word(MD.n()) : "were two") + " of those."));
            para("You ask if the objection is sustained.");
            out(" She considers your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " for a long moment, then starts pulling her hoodie off. " + q("Overruled. Obviously. I want to see where this is going.") + " You’ve never seen anyone get undressed that fast.");
        } else {
            out("Jenna sees your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " and grins, already wrestling her hoodie over her head. " + q("The defense calls both witnesses again, Captain.") + " She’s clearly been thinking about the last time. The hoodie hits the floor before you’ve even finished undressing.");
        }
        para("She lies back on the bunk, and her chest settles over her like a pair of pale, freckled pillows, so vast you have to lift them out of the way to get a look at the rest of her. " + q("Yeah, sorry, they do that,") + " she says. " + q("You’ll have to work around them. Everyone does.") + " She hooks her knees up and spreads them, and you find her pussy already wet and the tight pink ring of her ass just below it.");
        para(body({
            biped: "You kneel between her thighs and line up both: your " + MD.ck(a) + " against her pussy, your " + MD.ck(b) + " against her ass.",
            taur: "She scoots down until her hips hang off the edge of the bunk, and you rear up and plant your forelegs on either side of her. It takes some patient shuffling, and her hands guiding you from underneath, before you’ve got both lined up: your " + MD.ck(a) + " against her pussy, your " + MD.ck(b) + " against her ass.",
            naga: "You wind your coils under her hips and lift her right where you want her, and line up both: your " + MD.ck(a) + " against her pussy, your " + MD.ck(b) + " against her ass."
        }) + " She watches you over the swell of her chest, biting her lip. You take a moment to enjoy the sight of her spread out and waiting. Then you press forward.");
        para(q("Slow,") + " she says, breathless. " + q("Really slow for the second one. I’ve never done this off camera. Or on camera. At all.") + " You go slow. Her pussy takes your " + MD.ckh(a) + " in one long, slippery slide, and her ass takes a lot more coaxing, but it gives at last, and you sink into both of her together. Jenna’s mouth falls open. Her whole chest heaves, and you feel it all the way down.");
        if (!d.fitA || !d.fitB) para("It’s a lot more than she’s used to, and she says so, in a thin, wobbly voice. Then she grabs your " + body({ biped: "[pc.butt]", taur: "forelegs", naga: "coils" }) + " and holds you there. " + q("Don’t you dare pull out. I’m a professional. I can take a note."));
        if (extra) para("That still leaves " + MD.others(d) + ", and Jenna has the obvious answer right there on her chest. She hefts her breasts in both arms and lets them close around " + MD.s(d, "your spare shaft", "the rest of you") + ", burying " + MD.s(d, "it", "them") + " in warm, soft, impossibly heavy cleavage. " + q("Nobody,") + " she says firmly, " + q("gets left out in my courtroom."));
        para("Then you start to move. It takes a few strokes to find a rhythm for two shafts at once, and then it doesn’t matter anymore, because she’s rocking back to meet you and both of her holes are squeezing you in time. Her chest rolls in great heavy waves with every thrust, slapping against " + body({ biped: "your arms", taur: "your belly", naga: "your coils" }) + ", and she laughs and moans and swears in a way she was definitely never allowed to on air. The bunk creaks in protest under both of you.");
        para("You keep it slow for a while, long strokes that drag all the way out and push all the way back in. Jenna’s hands can’t decide where to go: your arms, the sheets, her own chest. She keeps trying to say something and losing it halfway. Every time both of your shafts bottom out together, she makes a small, high noise, like she’s surprised all over again.");
        if (knot) para("Your knot swells at the base of your " + MD.ck(a) + ". Jenna feels it press against her lips and her eyes go huge. " + q("Is that... oh. Oh, it’s going in. Okay. Okay!"));
        para("She cums first, with a wail that rattles the bulkhead, both of her holes clamping down on you at once. You don’t last much longer. You bury yourself in her to the hilt and flood her pussy and her ass with [pc.cum] at the same time" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "erupts", "erupt") + " up out of her cleavage, splattering her chin" : "") + ". Her whole body keeps shaking long after, chest and all. She takes every drop with a blissful, dazed smile.");
        para("For a while neither of you moves. Jenna’s chest rises and falls in slow, heavy swells, and you rest your head against the softness of it. She strokes your hair with sticky fingers and hums something that sounds like the theme song of her old show. It’s absurd and sweet, and you can’t stop smiling.");
        para("Afterwards she lies there in a sweaty, sticky heap " + (knot ? "with you still tied inside her, " : "") + "and stares at the ceiling. " + q("You know what this is?") + " she says at last. " + q("Season five. That’s what this is. That’s the cliffhanger they never let me shoot."));
        bump("TN_BB_DD");
        window.processTime(40);
        P(function () { pc.orgasm(); });
        next();
    }

    function pillow() {
        scene("Jenna");
        var pc = PC();
        out("You tell her you’ve had a long day, and that you’ve been staring at her chest for the last five minutes thinking it looks like the most comfortable place in the galaxy.");
        para("Jenna laughs. " + q("You’re not the first one to say that. You might be the first one who meant it as a compliment.") + " She lies back across her bunk, kicks off her shoes and opens her arms. " + q("Come here. Doctor Boobily is in."));
        para(body({
            biped: "You climb on and let her pull you down",
            taur: "You fold yourself down alongside the bunk as best you can, and she hauls your upper body onto it and pulls you down",
            naga: "You let your coils spill over the side of the bunk as she pulls you down"
        }) + ", face first, into her chest. It’s like sinking into warm dough. Her breasts close over your ears and the whole ship goes quiet; all you can hear is her heartbeat, slow and steady and very, very far away under all that softness. She smells like vanilla soap and sleep.");
        para("For a while she just holds you there, one hand stroking the back of your head. Then her hand drifts lower.");
        if (P(function () { return pc.hasCock(); }, false)) {
            var c = P(function () { return pc.biggestCockIndex(); }, 0);
            para("She finds your [pc.cock " + c + "] without looking and starts to stroke it, lazy and slow, while you lie buried in her tits. Every time you come up for air, she pulls you back down. " + q("No, no. Stay. You’re not done relaxing.") + " By the time she speeds up, you’re dizzy and boneless and so hard it aches, and when you cum, you do it with a muffled groan into her cleavage, spilling [pc.cum] across her soft stomach and the sheets while she hums to you like a lullaby.");
        } else if (P(function () { return pc.hasVagina(); }, false)) {
            para("Her fingers find your [pc.pussy] and slip inside, lazy and slow, her thumb rolling over your [pc.clit] while you lie buried in her tits. Every time you come up for air, she pulls you back down. " + q("No, no. Stay. You’re not done relaxing.") + " By the time she curls her fingers just right, you’re dizzy and boneless and shaking, and when you cum, you do it with a muffled cry into her cleavage, soaking her hand while she hums to you like a lullaby.");
        } else {
            para("She rubs slow circles into your back and over your [pc.butt] while you lie buried in her tits, and every time you come up for air, she pulls you back down. " + q("No, no. Stay. You’re not done relaxing.") + " Eventually she finds a spot at the base of your spine that makes your whole body go limp, and the next thing you know, you’re waking up.");
        }
        para("You doze off like that, face down in the softest pillows on the ship. When you wake up, she hasn’t moved an inch. She’s reading a star chart over the top of your head.");
        para(q("Morning, Captain. Feeling better?") + " She ruffles your hair. " + q("Same time tomorrow?"));
        bump("TN_BB_PILLOW");
        window.processTime(90);
        P(function () { pc.changeHP(Math.round(pc.HPMax() * 0.25)); });
        P(function () { pc.changeEnergy(25); });
        if (P(function () { return pc.hasCock() || pc.hasVagina(); }, false)) P(function () { pc.orgasm(); });
        else P(function () { pc.changeLust(-20); });
        next();
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = "Recruit Breast Boobily, the star of the bar-screen legal drama, after she shoots the last episode of her show. She waits on Tavros, Residential Deck, North-East Plaza, " + (fountainOn() ? "on the rim of the wishing fountain" : "on a bench under the palms (turn on the Wishing Fountain mod to put her on its rim)") + ". Offer her a berth and she joins your crew as Jenna.";
        var now = "";
        if (recruited()) now = "She’s on your crew" + (F().TN_BB_CREW === 1 ? " and aboard your ship." : ", waiting for you on Tavros.");
        else if (met()) now = "You’ve met her. She’s still in the plaza.";
        else if (settings.meet === "finale") now = sawFinale() ? (finaleCooling() ? "You’ve seen the last episode. She’ll be in the plaza once a day has passed." : "You’ve seen the last episode. She’s in the plaza now.") : "She shows up a day after you watch Episode 4 on a bar screen.";
        if (now) html += MK.status(now);
        html += MK.choose("meet", "<b>Meet her</b>", [["finale", "After the last episode"], ["anytime", "Any time"]], settings.meet === "anytime" ? "anytime" : "finale",
            settings.meet === "anytime" ? "She’s in the plaza right away, even if you’ve never seen the show." : "She’s in the plaza a day after you watch Episode 4 of her show on a bar screen.");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "meet") { settings.meet = v === "anytime" ? "anytime" : "finale"; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var html = "Recruit Breast Boobily, the star of the bar-screen legal drama, after she shoots the last episode of her show. She waits on Tavros, Residential Deck, North-East Plaza, " + (fountainOn() ? "on the rim of the wishing fountain" : "on a bench under the palms (turn on the Wishing Fountain mod to put her on its rim)") + ". Offer her a berth and she joins your crew as Jenna.";
        if (recruited()) html += "\n\nShe’s on your crew" + (F().TN_BB_CREW === 1 ? " and aboard your ship." : ", waiting for you on Tavros.");
        else if (met()) html += "\n\nYou’ve met her. She’s still in the plaza.";
        else if (settings.meet === "finale") html += "\n\n" + (sawFinale() ? (finaleCooling() ? "You’ve seen the last episode. She’ll be in the plaza once a day has passed." : "You’ve seen the last episode. She’s in the plaza now.") : "She shows up a day after you watch Episode 4 on a bar screen.");
        html += "\n\n<b>Meet her: " + (settings.meet === "anytime" ? "Any time" : "After the last episode") + "</b>\n" +
            (settings.meet === "anytime" ? "She’s in the plaza right away, even if you’ve never seen the show." :
                "She’s in the plaza a day after you watch Episode 4 of her show on a bar screen.");
        html += '<button type="button" data-mod-act="meet">Meet her: ' + (settings.meet === "anytime" ? "Any time" : "After the last episode") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Recruit Breast Boobily after her show’s last episode. She’s on Tavros by the wishing fountain on the Residential Deck.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "meet") { settings.meet = settings.meet === "anytime" ? "finale" : "anytime"; save(); return true; }
                return false;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnBreastRoom = plazaRoom;
    window.tnBreastBoobily = {
        version: "1.0",
        on: on,
        aboard: aboard,
        crewCount: crewCount,
        crewBlurb: crewBlurb,
        plazaRoom: plazaRoom,
        settings: function () { return { meet: settings.meet }; },
        // for testing from the console
        _approach: approach,
        _offerBerth: offerBerth,
        _realName: realName,
        _crewApproach: crewApproach,
        _talk: talk,
        _titfuck: titfuck,
        _doubleDick: doubleDick,
        _pillow: pillow,
        _page: pageHtml
    };
    dbg("loaded");
})();
