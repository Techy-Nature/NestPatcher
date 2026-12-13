/* Zheniya, the zil call girl north of Anon's bar, without Fools Rush In, and as crew.
   Modv3.3: the game's own Zheniya pregnancy works while she's crew. In the game she tells
   you her news when you knock on her door, and the game only ends her pregnancy once she
   has told you. Aboard, you never knock, so her pregnancy never ended. Now her cabin opens
   on her news first (the news, the birth, and her second pregnancy), and her picture is the
   game's own, pregnant once her belly shows. Needs Zheniya_v3.3.mod. */
(function () {
    var VERSION = "3.3";

    function has(name) { return typeof window[name] === "function"; }

    function pregnant() {
        if (has("zilCallGirlPregnant")) return !!window.zilCallGirlPregnant();
        return typeof flags !== "undefined" && flags.ZIL_CALLGIRL_PREG !== undefined && flags.ZIL_CALLGIRL_GESTATION !== undefined;
    }

    function progress() {
        if (has("zilCallGirlPregTime")) return Number(window.zilCallGirlPregTime(true)) || 0;
        if (!pregnant() || typeof GetGameTimestamp !== "function") return -1;
        return (GetGameTimestamp() - flags.ZIL_CALLGIRL_PREG) / flags.ZIL_CALLGIRL_GESTATION * 100;
    }

    function belly() {
        if (has("zilCallGirlBellyFragment")) return window.zilCallGirlBellyFragment();
        var p = progress();
        return p > 80 ? "gravid belly" : p > 50 ? "pregnant belly" : p > 25 ? "fecund belly" : p > 5 ? "paunched middle" : "slim midriff";
    }

    function showHer() {
        if (has("showZilCallGirl")) {
            window.showZilCallGirl();   // the game's own picture: pregnant from 30% on
            if (typeof showName === "function") showName("Zheniya");
            return;
        }
        if (typeof clearBust === "function") clearBust();
        if (typeof showBust === "function") showBust(progress() >= 30 ? "CALLGIRL_PREGNANT" : "CALLGIRL");
        if (typeof showName === "function") showName("Zheniya");
    }

    function paidCrew() {
        if (typeof crew === "function") return crew(true, false);
        var n = 0;
        if (typeof chars === "undefined") return 0;
        for (var id in chars) {
            var person = chars[id];
            if (person && person.isCrew && person.isCrew() && !person.freeRent) n++;
        }
        return n;
    }

    function roomForHer() {
        if (typeof flags !== "undefined" && typeof flags.INFINITE_CREW !== "undefined") return true;
        if (typeof pc_ship === "undefined" || !pc_ship || typeof pc_ship.crewCapacity !== "function") return false;
        return paidCrew() < pc_ship.crewCapacity();
    }

    function leaveShip() {
        flags.TN_ZHENIYA_CREW = 0;
        if (typeof chars !== "undefined" && chars.ZHENIYA) delete chars.ZHENIYA;
    }

    /* What she has to tell you, in the order the game checks it at her door. */
    function news() {
        if (typeof flags === "undefined") return "";
        if (flags.ZIL_CALLGIRL_BIRTH_MEETING_REQ === 1 && flags.ZIL_CALLGIRL_HAS_BIRTHED === 1) return "birth";
        if (pregnant() && flags.ZIL_CALLGIRL_PREGNANT_TOLD === undefined) return "told";
        if (pregnant() && flags.ZIL_CALLGIRL_HAS_BIRTHED === 1 && flags.ZIL_CALLGIRL_PREGNANT_TOLD === 1) return "again";
        return "";
    }

    window.tnZheniyaRecruitButton = function () {
        if (typeof flags === "undefined" || flags.TN_ZHENIYA_CREW === 1) return;
        addButton(1, "Recruit", window.tnZheniyaRecruit, "Recruit", "Offer Zheniya a bunk on your ship.");
    };

    window.tnZheniyaRecruit = function () {
        clearOutput();
        showHer();
        author("Savin");
        if (!roomForHer()) {
            output("Zheniya tips her head, black hair sliding over one shoulder.\n\n<i>“Sugar, I’d love a quieter bed than this hall. You don’t have a bunk free, though. Make room, and ask me again.”</i>");
            clearMenu();
            addButton(0, "Next", window.tnZheniyaMenu || mainGameMenu);
            return;
        }
        output("You tell Zheniya the hall above Anon’s is a poor place to keep working, and that the ship has a bunk with a door that locks.\n\nShe laughs, low and warm. <i>“Mmm. You want to take the call girl home, sweet thing?”</i> She stands, pink leggings whispering, and taps your chest. <i>“I’ll come. I still expect to be appreciated. And if you get bored of me, say so. I know the way back.”</i>\n\nShe gathers a small bag and follows you out.");
        flags.TN_ZHENIYA_CREW = 1;
        flags.ZIL_CALLGIRL_NAME_KNOWN = 1;
        if (flags.ZIL_CALLGIRL_SEXED === undefined) flags.ZIL_CALLGIRL_SEXED = 0;
        window.tnZheniyaInstall();
        clearMenu();
        addButton(0, "Next", window.tnZheniyaCabin, "Next", "Zheniya comes aboard.");
    };

    window.tnZheniyaCabin = function () {
        var n = news();
        if (n === "birth") return window.tnZheniyaBirthAboard();
        if (n === "told") return window.tnZheniyaNewsAboard();
        if (n === "again") {
            if (has("tnZheniyaPregAgain")) return window.tnZheniyaPregAgain();
            return window.tnZheniyaAgainAboard();
        }
        clearOutput();
        showHer();
        author("Savin");
        var p = pregnant() ? progress() : -1;
        if (p > 5) {
            output("Zheniya has claimed a bunk and a mirror, and the pink leggings are folded on the bed. She’s lounging against her pillows when you walk in, one dark hand resting on her " + belly() + ".\n\n<i>“Hey there, sweet thing. Come to see how your " + (p > 50 ? "brood" : "little ones") + " are getting on, or did you just come to look?”</i>");
        } else {
            output("Zheniya has claimed a bunk and a mirror. The pink leggings are folded on the bed, and she is very much not wearing them when you walk in.\n\n<i>“Hey there, sweet thing. You need something, or did you just come to look?”</i>");
        }
        clearMenu();
        if (typeof window.tnZheniyaMenu === "function") addButton(0, "Her Menu", window.tnZheniyaMenu, "Her Menu", "Rent her, or use whatever she is offering now.");
        else addDisabledButton(0, "Her Menu", "Her Menu", "Visit her in the hall above Anon’s once so her scenes can load.");
        addButton(1, "Unrecruit", window.tnZheniyaUnrecruit, "Unrecruit", "Send her back to the hall above Anon’s.");
        addButton(14, "Back", mainGameMenu, "Back", "Leave her to the bunk.");
    };

    /* Her news, the first time. The game's version happens at her door above Anon's. */
    window.tnZheniyaNewsAboard = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("The incense in Zheniya’s cabin is out for once, and the lights are up. She’s sitting on the edge of her bunk in a tight red dress and pink stockings, her makeup light and clean, and she looks up the moment you step in.");
        output("\n\n<i>“Hey there, sweet thing. You’re just the [pc.manWoman] I was hoping to see,”</i> she says, and pats the blanket beside her. <i>“Sit with me a minute, sugar. I need to talk to you about something.”</i>");
        output("\n\nYou sit. She takes your hand and turns it over in hers, her long red nails tracing your palm.");
        output("\n\n<i>“It’s about us. Or, it </i>might<i> be about us,”</i> she says softly, her usual sultry confidence wavering.");
        if (pc.isNice()) output(" You squeeze her hand and nod for her to go on.");
        else if (pc.isAss()) output(" You tell her to spit it out already.");
        else output(" You meet her gaze and wait for her to go on.");
        output("\n\n<i>“In my line of work, I’ve always kept things from getting... burdensome. Ever since I came to Tavros I’ve used a natural Mhen’gan contraceptive, and it really works! Or, it did...”</i> She looks down at your joined hands for a long moment, then steels herself and meets your eyes.");
        output("\n\n<i>“Lover, I’ve had morning sickness for days, now. I took the lift down to the station clinic while we were docked. I’m pregnant. It’s yours.”</i>");
        processTime(10);
        flags.ZIL_CALLGIRL_PREGNANT_TOLD = 1;
        clearMenu();
        addButton(0, "So?", window.tnZheniyaNewsSo, "So?", "How is this any concern of yours, even if it is your kid? It’s her job. She should have taken better precautions to prevent this.");
        addButton(1, "Mine?", window.tnZheniyaNewsMine, "Mine?", "How can she be so sure that you’re the father? She’s had plenty of customers, after all.");
    };

    window.tnZheniyaNewsSo = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("She lets go of your hand. <i>“I-I see... I suppose you have a point,”</i> she mutters, mostly to herself.");
        output("\n\nShe stands and pulls her small bag out from under the bunk. <i>“Then I won’t be under your feet any longer, " + pc.mf("sir", "miss") + ". My room above Anon’s is still mine. I just thought you should know.”</i> She puts on a smile that doesn’t reach her eyes and walks out of the cabin.");
        output("\n\nBy the time you head out after her, she’s gone from the ship.");
        flags.ZIL_CALLGIRL_DISABLED_TYPE = 1;
        flags.ZIL_CALLGIRL_DISABLED_TIMESTAMP = GetGameTimestamp();
        flags.ZIL_CALLGIRL_PREGNANCY_SO = 1;
        leaveShip();
        processTime(5);
        clearMenu();
        addButton(0, "Next", mainGameMenu, "Next", "Zheniya has left the ship.");
    };

    window.tnZheniyaNewsMine = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("<i>“Sugar, it isn’t hard to figure,”</i> she smiles up at you demurely, her thumb stroking your [pc.thigh]. <i>“Most of my customers don’t make such vigorous use of my services");
        if (pc.cumQ() >= 1000) output(", or leave behind such a plentiful </i>tip<i>");
        else if (pc.cumQuality() >= 2) output(", or leave behind such a potent </i>tip<i>");
        output(".”</i>");
        output("\n\n<i>“I hate to push all of this onto you, sugar. I know it’s unfair,”</i> she says, reaching up to touch your [pc.face]. <i>“But I was hoping so much that I could count on you as the father.”</i> Her voice is still low and smooth, but you can hear the worry creeping into it.");
        processTime(5);
        clearMenu();
        addButton(0, "Piss Off", window.tnZheniyaNewsPissOff, "Piss Off", "It’s her job. It’s her problem.");
        addButton(1, "Money", window.tnZheniyaNewsMoney, "Money", "Well, it would be mighty shitty of you not to <i>at least</i> offer the unexpected mother-to-be some financial support.");
        addButton(2, "Father", window.tnZheniyaNewsFather, "Father", "Of course you’ll be there for her and the child. You wouldn’t want for her to have to raise it by herself, or for it to grow up without a father.");
    };

    window.tnZheniyaNewsPissOff = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("How is this any concern of yours, even if it is your kid? It’s her job. She should have taken better precautions to prevent this.");
        output("\n\nShe turns away, dejected. <i>“I-I see... I suppose you have a point,”</i> she says softly. She gathers up her small bag without another word and walks off your ship, her head down.");
        if (pc.isNice() || pc.isMischievous()) output("\n\nYou watch her go down the boarding ramp. You don’t think she’ll be opening her door to you again. What have you done?");
        else output("\n\nYou shrug to yourself and watch her go. Who needs her? Whores are easy come, easy go.");
        flags.ZIL_CALLGIRL_DISABLED_TYPE = 2;
        leaveShip();
        processTime(3);
        clearMenu();
        addButton(0, "Next", mainGameMenu, "Next", "Zheniya has left the ship.");
    };

    function relieved() {
        output("\n\n<i>“You have </i>no<i> idea how much this means to me,”</i> she says, almost in a hush, as she composes herself. She cups your [pc.face] in her hands and pulls you into a slow kiss, her sinfully black lips sucking gently at yours.");
        output("\n\nWhen she breaks it, she keeps her arms around your neck. <i>“A nursery right here on the station, and a bunk on the father’s ship. I think I’m going to be a very spoiled mommy, sugar.”</i>");
        if (flags.ZIL_CALLGIRL_PREGNANCY_MONEY === 2) output(" She plants a quick kiss on your [pc.lips]. <i>“And you won’t be paying for me any more, [pc.name]. Not ever again.”</i>");
        flags.ZIL_CALLGIRL_NAME_KNOWN = 1;
        processTime(5);
        clearMenu();
        addButton(0, "Next", window.tnZheniyaCabin, "Next", "Back to her bunk.");
    }

    window.tnZheniyaNewsMoney = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("You lean back against the bulkhead and clear your throat. You explain that, while the Planet Rush comes first and you can’t exactly stay home with a baby, you’re more than well-enough off to help her raise your child. On top of the money, she can use your family’s nursery on Tavros, a short lift ride from the docks.");
        flags.ZIL_CALLGIRL_PREGNANCY_MONEY = 1;
        relieved();
    };

    window.tnZheniyaNewsFather = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("Her eyes widen and water slightly as you put your hand warmly on her shoulder and promise to be there for her and your child, and to give her the use of your family’s nursery on Tavros. She all but throws herself into your lap, wrapping her arms around you and burying her face in your [pc.chest].");
        output("\n\n<i>“Thank you so much, darling,”</i> she sniffles, kissing your neck and leaving lipstick from your jaw to your shoulder. You hold her tight and stroke her back while she presses close, her perfume filling your head");
        if (pc.hasCock()) output(", and her ass in your lap rousing your [pc.cock]");
        output(".");
        flags.ZIL_CALLGIRL_PREGNANCY_MONEY = 2;
        relieved();
    };

    /* After the birth. The game's own birth (its mail, the kids in your nursery) has already run. */
    window.tnZheniyaBirthAboard = function () {
        clearOutput();
        showHer();
        author("Savin");
        flags.ZIL_CALLGIRL_BIRTH_MEETING_REQ = undefined;
        output("<i>“[pc.name]!”</i> a jubilant, if tired, voice calls out as you step into Zheniya’s cabin. She’s sitting naked on her bunk, dramatically less gravid... though, you note happily, her breasts, hips and ass all look delightfully thicker than when you first met her.");
        output("\n\nShe leans back on her arms, smiling at you with those plush black lips. <i>“Thank you again, for everything, love. I’ve left our new babies at your nursery, as you asked. ");
        output(flags.ZIL_CALLGIRL_TOTAL_BIRTHS === 1 ? "The woman working there, Briget, was quite lovely." : "Briget was delighted to see me again. She’s quite enamored of you, [pc.name], and your growing brood.");
        output(" The clinic told me to take it easy for the next few days, but... I think I’m more than ready to welcome my babies’ father into my bunk, if that’s what you’ve come for. Ooh, it’s been too long since I felt svelte and agile!”</i>");
        processTime(5);
        clearMenu();
        if (typeof window.tnZheniyaMenu === "function") addButton(0, "Her Menu", window.tnZheniyaMenu, "Her Menu", "Take her up on it, or see what else she’s offering.");
        else addDisabledButton(0, "Her Menu", "Her Menu", "Visit her in the hall above Anon’s once so her scenes can load.");
        addButton(14, "Back", mainGameMenu, "Back", "Let her rest.");
    };

    /* Her second pregnancy, if the game's own scene isn't loaded yet. */
    window.tnZheniyaAgainAboard = function () {
        clearOutput();
        showHer();
        author("Savin");
        flags.ZIL_CALLGIRL_PREGNANT_TOLD = 2;
        output("<i>“Oh, [pc.name],”</i> Zheniya sings out before you’re halfway into her cabin, and a moment later she’s in your arms. <i>“");
        if (progress() <= 33) output("I’ve just come back from the clinic, sweetie. No matter how carefully I prepare, your seed is simply too virile for my poor herbs and teas. I’m pregnant again!");
        else output("See what you’ve done, [pc.name]?”</i> she coos, running her dark fingers along the taut skin of her " + belly() + ". <i>“Nothing I do seems able to stop you, you awful... sexy... wonderful beast! We’re going to be parents once more.");
        output("”</i>");
        processTime(5);
        clearMenu();
        addButton(0, "Next", window.tnZheniyaCabin, "Next", "Back to her bunk.");
    };

    window.tnZheniyaUnrecruit = function () {
        clearOutput();
        showHer();
        author("Savin");
        output("You tell her the bunk is hers only while she wants it.\n\nShe smiles, not offended. <i>“Then I’ll go back to my room above the bar, sugar. Come knock if you want me again.”</i>\n\nShe picks up her bag and is gone from the ship.");
        leaveShip();
        clearMenu();
        addButton(0, "Next", mainGameMenu, "Next", "Zheniya has left the ship.");
    };

    window.tnZheniyaInstall = function () {
        if (typeof chars === "undefined" || typeof flags === "undefined") return;
        if (flags.TN_ZHENIYA_CREW !== 1) return;
        if (chars.ZHENIYA && typeof chars.ZHENIYA.isCrew === "function") return;
        var no = function () { return false; };
        chars.ZHENIYA = {
            a: "Zheniya",
            short: "Zheniya",
            nameDisplay: function () { return "Zheniya"; },
            getClassName: function () { return "Zheniya"; },
            isCrew: function () { return flags.TN_ZHENIYA_CREW === 1; },
            isRecruited: function () { return flags.TN_ZHENIYA_CREW === 1; },
            freeRent: false,
            processTime: function () {},
            hasPerk: no,
            hasVagina: function () { return true; },
            isPregnant: no,
            hasWombPregnancy: no,
            fertility: function () { return 0; },
            bustString: function () { return progress() >= 30 ? "CALLGIRL_PREGNANT" : "CALLGIRL"; },
            crewBlurb: function (slot) {
                if (!this.isCrew()) return "";
                addButton(slot, "Zheniya", window.tnZheniyaCabin, "Zheniya", "The zil call girl is aboard.");
                if (news()) return "\n\nZheniya is aboard. She caught your eye earlier and mouthed that she wants a word with you when you have a minute.";
                if (pregnant() && progress() > 25) return "\n\nZheniya is aboard, taking up a crew slot and most of the perfume in that corridor, one hand never far from her " + belly() + ".";
                return "\n\nZheniya is aboard, taking up a crew slot and most of the perfume in that corridor.";
            }
        };
    };

    window.tnZheniya = { version: VERSION, news: news, pregnant: pregnant, progress: progress };

    function boot() {
        if (typeof flags === "undefined" || typeof addButton !== "function") {
            setTimeout(boot, 400);
            return;
        }
        window.tnZheniyaInstall();
        if (!window.tnZheniyaWatch) window.tnZheniyaWatch = setInterval(window.tnZheniyaInstall, 1000);
    }
    boot();
})();
