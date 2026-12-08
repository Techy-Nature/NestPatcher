/* TN Azra's Stud Goodbye for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Once Steele is Azra's stud, sending her off the crew gets a proper reaction. In the game
   she says "I knew this day would come", pats your shoulder and goes gardening in Esbeth,
   whether or not you just signed a lifetime stud bondship with her. Now:

   - Leave Crew (her crew menu): she asks whether this is about the berth or about the two
     of you. She brings up the baby if she's pregnant and knows it, and the kids in the Tavros
     nursery if you have any (Azra's Family). Three answers:
       Just the Berth  - she's relieved, sets her conditions as your stud, and goes to Mhen'ga.
       Some Distance   - it stings, she takes it with suula honesty, and goes to Mhen'ga.
       Never Mind      - she stays aboard, and tells you never to do that to her again.
   - Esbeth (Mhen'ga): her line in the room shows how she's doing. The first time you find
     her there she greets you with a reunion; after that, a shorter greeting that notices how
     long you've been gone. Come Home brings her back aboard; Not Yet leaves her there.
   - Only while Steele is her stud and she isn't in professional mode. Everyone else gets the
     game's own scenes. A stud who sent her away before this mod was installed gets the
     Esbeth scenes too.
   - The bold "(Azra is no longer on your crew...)" line is the game's own, so other mods that
     read it (Reputation) still see her leave.
   - Flags: TN_AZRA_STUD_LEFT (1 Just the Berth, 2 Some Distance), TN_AZRA_STUD_LEFT_AT (game
     time she left), TN_AZRA_STUD_SEEN (1 after the first reunion). All cleared when she
     rejoins. The game ignores them, so removing the mod is safe.
   - Switch: Options > Android Mods / TN Mod Settings > Azra's Stud Goodbye.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnAzraStudLeave) return;

    var MOD_ID = "TN_AzraStudLeave";
    var NAME = "Azra's Stud Goodbye";
    var AUTHOR = "Techy-Nest";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [AzraStudLeave] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[AzraStudLeave] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function A() { return window.azra; }
    function pc() { return window.pc; }
    function say(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }
    function p() { return Array.prototype.slice.call(arguments).join("\n\n"); }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }

    // ---------------------------------------------------------------------------
    // State
    // ---------------------------------------------------------------------------
    function isStud() {
        var a = A();
        return !!a && P(function () { return a.stud() && !a.professional(); }, false);
    }
    function active() { return modOn() && !!F() && isStud(); }
    function left() { var v = F().TN_AZRA_STUD_LEFT; return v === 1 || v === 2 ? v : 0; }
    function daysAway() {
        var at = F().TN_AZRA_STUD_LEFT_AT;
        if (typeof at !== "number") return 0;
        return Math.max(0, Math.floor((now() - at) / 1440));
    }
    function pregnantKnown() { var a = A(); return P(function () { return a.isPregnant() && a.knowsShePregnant(); }, false); }
    function kids() { var a = A(); return P(function () { return a.kidCount() || 0; }, 0); }
    function suit() { var a = A(); return P(function () { return a.inSteelesuit(); }, false); }
    function onMhenga() { return P(function () { return window.getPlanetName() === "Mhen’ga"; }, false); }
    function tall() { return P(function () { return pc().tallness; }, 66); }

    // Steele's line by personality: bimbo, bro, nice, mischievous, hard.
    function steele(lines) {
        var c = pc();
        if (P(function () { return c.isBimbo(); }, false) && lines.bimbo) return lines.bimbo;
        if (P(function () { return c.isBro(); }, false) && lines.bro) return lines.bro;
        if (P(function () { return c.isNice(); }, false)) return lines.nice;
        if (P(function () { return c.isMischievous(); }, false)) return lines.misc;
        return lines.hard;
    }

    function begin(fullBust) {
        window.clearOutput();
        P(function () { A().showAll(!!fullBust); });
        P(function () { window.author(AUTHOR); });
    }
    function next(fn) { window.clearMenu(); window.addButton(0, "Next", fn || window.mainGameMenu); }

    // ---------------------------------------------------------------------------
    // Leave Crew
    // ---------------------------------------------------------------------------
    function leave() {
        if (!active()) return false;
        if (P(function () { return !A().isCrew(); }, true)) return false;
        begin();
        var text = steele({
            bimbo: say("Sooo, like, I kinda need your room on the ship? For a while?"),
            bro: say("Need your berth for a while. You got somewhere to crash?"),
            nice: say("Azra... I need to free up some space on the ship. Would you have somewhere you could stay for a while?"),
            misc: say("So, how do you feel about a little planetside vacation? I need to free up a berth."),
            hard: say("I need your berth. You’ll have to stay somewhere else for a while.")
        });
        text += "\n\nAzra goes very still. The datapad in her hand dips, forgotten, and her wings, usually spread half-open over her workstation like a canopy, fold in tight against her back. For a moment the only sound in the lab is the soft burble of her hydroponics.";
        text += "\n\n" + say("Oh,") + " she says. Then, quieter: " + say("Oh.");
        text += "\n\nShe sets the pad down with exaggerated care, the way she handles a sample she’s afraid might shatter. When she turns to face you, her professional smile is in place, but it doesn’t reach her eyes. " +
            say("I suppose I knew this could happen, the day I signed on. A crew is a crew. Berths open and close.") + " She swallows. " +
            say("But I’m not only crew anymore, am I? You’re my stud, [pc.name]. When I pressed my thumb to your Codex, I told you what I expected: your time and your attention, for the rest of our lives. I didn’t expect the first thing after that to be a shuttle ticket.");
        if (pregnantKnown()) {
            text += "\n\nOne of her hands drifts to her belly without her seeming to notice. " +
                say("And I’m carrying your child. I’d hoped to spend these months where you could feel them kick.");
        } else if (kids() > 0) {
            text += "\n\n" + say("Our little ones are in the nursery on Tavros. I thought this ship was where their mother and their stud would be, together, between visits.");
        }
        text += "\n\nShe draws a long breath through her nose and squares her shoulders, the way she does before delivering an unwelcome finding. " +
            say("So I’m going to ask you plainly, because I would much rather hear it from you than from an adjudicator. Is this about the berth, or is this about us?");
        text += "\n\nBehind her, her tail has curled tight around one of her own ankles.";
        out(text);
        P(function () { window.processTime(2); });
        window.clearMenu();
        window.addButton(0, "Just the Berth", justTheBerth, "Just the Berth", "Reassure her: she’s still your stud. You only need the room.");
        window.addButton(1, "Some Distance", someDistance, "Some Distance", "Be honest: you need a little space from her for a while. She’s still your stud.");
        window.addButton(2, "Never Mind", neverMind, "Never Mind", "You can’t do this to her. She stays aboard.");
        dbg("leave scene, stud");
        return true;
    }

    function whereSheGoes() {
        return onMhenga() ?
            "At least you’re dropping me on Mhen’ga. The lodging in Esbeth is cheap, and the plant life will keep my hands busy while the rest of me waits." :
            "I can catch a transport to Mhen’ga on my own. The lodging in Esbeth is cheap, and the plant life will keep my hands busy while the rest of me waits.";
    }
    function hugLine() {
        return suit() ?
            "gathers you into a hug, all shrink-wrapped curves and warm, soft suula" :
            "gathers you into a hug made far less comforting by her hard-edged armor";
    }
    function goneLine() { return "(<b>Azra is no longer on your crew. You can find her again on Mhen’ga.</b>)"; }
    function sendOff(how) {
        var f = F();
        f.AZRA_ONBOARD = undefined;
        f.TN_AZRA_STUD_LEFT = how;
        f.TN_AZRA_STUD_LEFT_AT = now();
        delete f.TN_AZRA_STUD_SEEN;
        dbg("sent to Mhen'ga, " + (how === 1 ? "just the berth" : "some distance"));
    }

    function justTheBerth() {
        begin();
        var text = steele({
            bimbo: say("Nooo, it’s just the room! You’re still my super sexy shark stud-wife-thing, I promise!"),
            bro: say("Just the room. You’re still mine."),
            nice: say("It’s the berth, Azra. Only the berth. You’re my stud, and nothing about that changes.") + " You take her hand in both of yours.",
            misc: say("Hey. It’s a logistics problem, not a love problem. You’re stuck with me, remember? Thumbprints and everything."),
            hard: say("It’s the room. That’s all. You’re mine, and that isn’t changing.")
        });
        text += "\n\nThe breath goes out of her all at once, and her wings sag loose. " + say("Stars, [pc.name]. Don’t scare me like that.") +
            " She laughs, a wet little trill, and swipes a knuckle under one eye. " +
            say("It’s silly. I’m a grown woman with grown daughters, and I’ve survived far worse than a few weeks on Mhen’ga. But the last time I lost a stud, I lost him for good. Some old part of me hears ‘go’ and thinks ‘gone.’") +
            " She shakes her head. " + say("That isn’t fair to you. Forget I said it.");
        text += "\n\n" + say("Fine. You’ll have your berth. But I have conditions, as your stud.") +
            " She ticks them off on her fingers, every inch the lecturer. " +
            say("One: you visit me. Not ‘if you’re in the neighborhood.’ You come and see me. Two: you message me when you jump somewhere dangerous, so I’m not sitting in Esbeth imagining pirates. And three...") +
            " She leans down and kisses you, long and slow, until your head swims. " + say("That. Every time you come to collect me.");
        var extra = whereSheGoes();
        if (pregnantKnown()) extra += " And don’t think I won’t comm you the moment this one starts kicking.";
        else if (kids() > 0) extra += " And I’ll take the shuttle up to Tavros to see the little ones whenever the schedules line up.";
        text += "\n\n" + say(extra);
        text += "\n\nShe packs her lab with brisk efficiency, sealing sample trays and coiling cables, humming to herself in a way that’s only a little forced. At the airlock she turns and " + hugLine() + ", and she doesn’t let go for a long while.";
        text += "\n\n" + say("Come and get me soon, my stud,") + " she murmurs against the top of your head. Then she’s gone down the ramp, wings tucked tight, without looking back. You suspect that if she looked back, she’d turn around.";
        text += "\n\n" + goneLine();
        out(text);
        sendOff(1);
        P(function () { window.processTime(5); });
        next();
    }

    function someDistance() {
        begin();
        var text = steele({
            bimbo: say("Um, maybe a teensy bit of both? Like, I just need some me-time! It’s not a breakup!"),
            bro: say("Bit of both. I need some space. Not breaking anything off."),
            nice: say("Honestly? I think we need a little space. Not forever, and not a separation. Just some room to breathe."),
            misc: say("A bit of both? I’m not going anywhere, but we could use some breathing room. Absence, hearts, fonder, all that."),
            hard: say("Some of it’s us. I need some space. That’s all it is.")
        });
        text += "\n\nAzra flinches as if you’d flicked her across the nose. It’s small, and it’s gone the next instant, but you saw it.";
        text += "\n\n" + say("I see.") + " She looks down at her hands, then back up at you. " +
            say("Thank you for being honest with me. Truly. A suula would rather have a bitter truth than a sweet story.") +
            " Her lips purse, and you can almost watch her turn the problem over like a specimen. " +
            say("Space. All right. There’s an old suula saying: a bond that can’t stretch will snap. I signed for a lifetime with you, not only for the easy parts.") +
            " Her voice wavers, just slightly. " + say("I won’t pretend it doesn’t sting.");
        text += "\n\n" + say("Take the space you need. I won’t chase you. But when you’ve had enough of it, you come to me, and I’ll know you meant it.");
        var extra = whereSheGoes();
        if (pregnantKnown()) extra += " Just don’t take so long that you miss the birth.";
        else if (kids() > 0) extra += " And the children don’t get any space from either of us. I’ll be on Tavros to see them as often as I’m able.";
        text += "\n\n" + say(extra);
        text += "\n\nShe packs quietly. No humming this time. At the door she pauses, as if deciding something, then rests her hand on your shoulder and squeezes: the same easy gesture she used to give her captain, before you were anything more to her. It means something different now.";
        text += "\n\n" + say("Take care of yourself, [pc.name].") + " And she goes.";
        text += "\n\n" + goneLine();
        out(text);
        sendOff(2);
        P(function () { window.processTime(5); });
        next();
    }

    function neverMind() {
        begin();
        var text = "You look at her, really look at her, and the rest of the words die in your throat. ";
        text += steele({
            bimbo: say("Waaait, never mind! You’re staying! Sorry, sorry, sorry!"),
            bro: say("Nah. Forget it. You stay."),
            nice: say("Forget I said anything. I’ll find the room somewhere else."),
            misc: say("You know what? I’ll make someone else sleep in the cargo hold."),
            hard: say("Forget it. You’re staying.")
        });
        text += "\n\nAzra blinks. Then she lets out a long, shaky breath, and her wings unfurl back over her workstation, slow as a sunrise. " +
            say("You absolute menace,") + " she says, and kisses you hard enough to bump teeth. " +
            say("Don’t ever do that to me again. My heart can’t take it at my age.");
        text += "\n\nShe straightens her " + (suit() ? "jumpsuit" : "armor") + ", clears her throat and picks the datapad back up, the very picture of composure, though her tail is swishing happily behind her. " +
            say("Now. Was there something else you needed, [pc.name]?");
        out(text);
        P(function () { window.processTime(2); });
        dbg("leave scene, never mind");
        if (typeof window.azraMenu === "function") window.azraMenu();
        else next();
    }

    // ---------------------------------------------------------------------------
    // Esbeth (Mhen'ga)
    // ---------------------------------------------------------------------------
    function offShip() {
        var a = A();
        return !!a && P(function () { return a.isRecruited() && !a.isCrew(); }, false);
    }

    // Her line in the room. The game adds the "\n\n" in front.
    function blurb() {
        if (!active() || !offShip()) return "";
        var l = left(), d = daysAway();
        if (l === 2) return "Azra is here, bent over a clipping from a Mhen’gan vine at a folding table under a cheap awning. She hasn’t turned a page of her notes in some time.";
        if (l === 1) {
            if (d >= 7) return "Azra has claimed a corner of the square for herself: a folding table under a cheap awning, sample cases stacked beside it. She doesn’t seem to be getting much work done. Whenever a ship’s engines whine overhead, her head snaps up to follow it.";
            return "Azra has claimed a corner of the square for herself: a folding table under a cheap awning, sample cases stacked beside it and a Mhen’gan vine clipping pinned under her magnifier. Every so often she glances up toward the landing pad.";
        }
        return "Azra is here at a folding table under a cheap awning, sorting Mhen’gan samples with half her attention. The other half keeps drifting to the landing pad.";
    }

    function familyLine(l) {
        if (pregnantKnown()) {
            return "\n\nShe takes your hand and presses it to her belly. " +
                (l === 2 ? say("They’ve been kicking. I didn’t know who to tell.") : say("This one’s been kicking up a storm. I kept narrating it to you in my head."));
        }
        if (kids() > 0) return "\n\n" + say("I took the shuttle up to Tavros to see the little ones. They’ve grown, [pc.name]. You should see them.");
        return "";
    }

    function greet() {
        if (!active() || !offShip()) return false;
        var f = F(), l = left(), d = daysAway(), first = f.TN_AZRA_STUD_SEEN === undefined;
        begin();
        var text = "";
        if (first && l !== 2) {
            text += "She spots you before you’re halfway across the square. The magnifier goes one way, the vine clipping goes the other, and nine feet of " + (suit() ? "jumpsuited" : "armored") +
                " suula covers the rest of the distance at something between a run and a leap, wings half-flared for balance. ";
            text += tall() < 96 ?
                "She sweeps you clean off your [pc.feet] and holds you there, " :
                "She crashes into you hard enough to rock you back a step and holds you there, ";
            text += "kissing you like she’s afraid you’ll evaporate.";
            text += "\n\n" + say("My stud,") + " she breathes, as if the word has been waiting in her mouth all this time. " + say("You came.");
            if (d >= 2) {
                text += "\n\nWhen she finally lets you go, she keeps hold of your hand. " +
                    say("I’m renting a room above a supply shop. The roof leaks whenever it rains, which on Mhen’ga is always. I’ve catalogued forty-one new species of creeper since I got here. Forty-one. Do you know how bored a woman has to be?") +
                    (d >= 3 ? " Her eyes narrow, playfully. " + say("It’s been " + d + " days, by the way. Not that I’m counting.") : "");
            } else {
                text += "\n\n" + say("I’ve barely unpacked, and here you are.") + " She grins, all teeth. " + say("Couldn’t stay away?");
            }
            text += familyLine(l);
            text += "\n\nShe pulls back just far enough to search your face. " + say("So. Is this a visit, or have you come to take me home?");
            processTime(3);
        } else if (first) {
            text += "She notices you from across the square and goes still, the way she did in the lab. Then she sets the clipping down, straightens her " + (suit() ? "jumpsuit" : "armor") + " and waits for you to come to her.";
            text += "\n\n" + say("Hello, [pc.name].") + " Careful. Her wings stay folded. " + say("Did you find the space you needed?");
            text += "\n\nBefore you can answer, she shakes her head. " + say("No, I’m sorry. That came out sharper than I meant.") +
                " She rubs the back of her neck. " + say("I’ve had a lot of time to think, out here with the plants. They don’t talk back, which is restful, and also terrible.") +
                " A ghost of her usual smile. " + say("I meant what I said. I wasn’t going to chase you. But I’m very glad you came.");
            text += "\n\nShe closes the last of the distance and rests her palm against your cheek, cool and a little rough from fieldwork.";
            text += familyLine(l);
            text += "\n\n" + say("So. Have you come to bring me home, or only to see me?");
            processTime(3);
        } else if (l === 2) {
            text += "Azra looks up as you approach, and this time the smile comes quicker. " + say("Hello, you.") + " She lets you take her hand.";
            if (d >= 14) text += " " + say("It’s been a while. I’m trying very hard not to mind.");
            text += familyLine(l);
            text += "\n\n" + say("Do you still need your space, or is there room for me yet?");
            processTime(1);
        } else {
            text += "Azra’s face lights up the moment she spots you. She abandons her samples, ducks out from under the awning and sweeps you into a hug and a kiss that draws a whistle from a passerby.";
            if (d >= 14) {
                text += "\n\n" + say("Do you know how long it’s been? " + d + " days. A stud is supposed to visit, [pc.name].") +
                    (l === 1 ? " She pokes you in the chest. " + say("Condition number one.") : "") +
                    " " + say("I’ll forgive you if you’ve come to take me home.");
            } else {
                text += "\n\n" + say("Room for me aboard yet?") + " she asks, hopeful, her fingers laced with yours.";
            }
            text += familyLine(l);
            processTime(1);
        }
        out(text);
        f.TN_AZRA_STUD_SEEN = 1;
        window.clearMenu();
        window.addButton(0, "Come Home", comeHome, "Come Home", "Bring your stud back aboard.");
        window.addButton(1, "Not Yet", notYet, "Not Yet", "Not today. You only came to see her.");
        dbg("Esbeth greeting, left=" + l + ", days=" + d + (first ? ", first" : ""));
        return true;
    }
    function processTime(m) { P(function () { window.processTime(m); }); }

    function comeHome() {
        var l = left();
        begin();
        var text = steele({
            bimbo: say("Come home, Azra! I missed you sooo much!"),
            bro: say("Grab your stuff. You’re coming home."),
            nice: say("Come home, Azra. The ship’s too quiet without you."),
            misc: say("Pack up your plants, gorgeous. You’re coming home."),
            hard: say("Get your things. You’re coming back aboard.")
        });
        if (l === 2) {
            text += "\n\nAzra closes her eyes and lets out a breath she seems to have been holding since the day she left. " + say("I was hoping you’d say that.") +
                " When she opens them, they’re bright. " + say("No more space?") + " She doesn’t wait for an answer. " +
                say("Good. I don’t think I’m very good at it.") + " She kisses you, gentle at first, and then not gentle at all.";
        } else {
            text += "\n\n" + say("Finally!") + " Azra’s wings snap wide, nearly bowling over a passerby, and she swings you around in a full circle before setting you down and kissing you soundly. " +
                say("Same deal as before. I’ll keep out of your way in the lab unless you need me.") + " She leans down to murmur in your ear, " +
                say("Your bed is another matter. I’m sleeping in it tonight, and I don’t want to hear a word of complaint.");
        }
        text += "\n\nThe folding table is collapsed and the awning stuffed into a sample case before you can offer to help. Azra walks beside you toward the landing pad, close enough that her wing brushes your shoulder with every step.";
        text += "\n\n(<b>Azra has rejoined your crew!" + (suit() ? " She will change back into her SteeleTech jumpsuit once back onboard." : "") + "</b>)";
        out(text);
        var f = F();
        f.AZRA_ONBOARD = 1;
        delete f.TN_AZRA_STUD_LEFT;
        delete f.TN_AZRA_STUD_LEFT_AT;
        delete f.TN_AZRA_STUD_SEEN;
        processTime(2);
        dbg("rejoined");
        next();
    }

    function notYet() {
        var l = left();
        begin();
        var text = say("Not yet. I just wanted to see you.");
        if (l === 2) {
            text += "\n\n" + say("All right.") + " She doesn’t quite hide her disappointment, but she doesn’t let go of your hand right away, either. " +
                say("I’ll be here. I’m not going anywhere.") + " A small, crooked smile. " + say("Mhen’ga isn’t an easy place to leave.");
            text += "\n\nShe goes back to her vine clipping. You notice she doesn’t look up from it until you’re well across the square.";
        } else {
            text += "\n\nAzra’s wings dip, but she rallies. " + say("Then I’ll take what I can get.") +
                " She kisses you again, slower this time, as though she’s storing it up. " +
                say("Come back soon." + (l === 1 ? " Condition number one, remember?" : ""));
            text += "\n\nWhen you glance back from the edge of the square, she’s still watching you go.";
        }
        out(text);
        processTime(1);
        next();
    }

    // ---------------------------------------------------------------------------
    // Settings page
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var f = F(), state;
        if (!A() || !window.flags) state = "No game loaded.";
        else if (!isStud()) state = "Steele isn’t Azra’s stud (or she’s in professional mode), so the game’s own scenes play.";
        else if (P(function () { return A().isCrew(); }, false)) state = "Azra is aboard. Leave Crew in her menu plays this mod’s scene.";
        else if (offShip()) state = "Azra is in Esbeth on Mhen’ga" + (left() === 1 ? " (you sent her off for the berth only)" : left() === 2 ? " (you asked for some distance)" : "") +
            (typeof f.TN_AZRA_STUD_LEFT_AT === "number" ? ", " + daysAway() + " days so far" : "") + ". Talk to her there to bring her home.";
        else state = "Azra isn’t on your crew yet.";
        return "Once Steele is Azra’s stud, sending her off the crew gets a proper reaction: she asks if it’s about the berth or about you two, and you answer Just the Berth, Some Distance or Never Mind. In Esbeth she greets you as your stud, notices how long you’ve been away, and comes home when you ask. Without a stud, the game’s own scenes play." +
            "\n\n<b>Now</b>\n" + state +
            "\n\nRemoving this mod is safe: its flags only change text.";
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Once Steele is Azra’s stud, she reacts properly when you send her off the crew, and greets you as your stud in Esbeth.",
            supportsToggle: true,
            getHtml: pageHtml
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnAzraStudLeave = {
        leave: leave,
        blurb: blurb,
        greet: greet,
        // for testing from the console
        _active: active,
        _page: pageHtml,
        _berth: justTheBerth,
        _distance: someDistance,
        _never: neverMind,
        _home: comeHome,
        _notYet: notYet
    };
})();
