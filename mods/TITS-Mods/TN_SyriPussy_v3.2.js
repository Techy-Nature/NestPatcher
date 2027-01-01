/* TN Syri's Pussy for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Once Syri is Steele's lover, Steele can talk to her about getting a pussy again: not instead
   of her cock, but as well as it. In the game she once told Steele "Nope!" to exactly this,
   so the talk is about why (the heat, the pregnancy scares), and she decides for herself.
   If she says yes, Steele BioMed grows her one from her own genes and fits it in an
   afternoon, with no heat and no pups. Her body really changes (it's saved in your save),
   and she can have it taken out again later.

   - Where (TN_SyriPussy_v3.2.mod adds the button through the hooks below):
       On your ship (crew): Syri > Talk > "A Pussy?" (slot 11).
       The Freezer on Uveto: Syri > Talk > "A Pussy?" (slot 6).
       Burt's on Mhen'ga: Syri's menu > "A Pussy?" (slot 10).
     Only once she's your lover (you told her you love her too in the Love? talk after her
     quest: flags.SYRIQUEST_POST_GAME_TALK_LOVE == 1).
   - The talk: she says no at first, because she likes her dick as it is. Steele can Drop It, or
     Hear Her Out, and then ease her three worries: As Well As (she keeps her cock), No Heat
     (no heat, no pups) and Not Forever (it can come out again). Encourage Her unlocks after
     all three; then she says yes:
       Book It: Steele BioMed fits it (a few hours), then the reveal.
       Not Yet: she can sleep on it; ask again any time.
   - After: her Appearance (crew, Burt's and the Freezer) describes her pussy behind her balls.
     The same button reads "Her Pussy": How Is It? (a short chat) or Go Back? (she has it
     taken out again, and the button goes back to "A Pussy?").
   - Sex: from the day after it's fitted (doctor's orders), her sex menus on your ship, at
     Burt's and at the Freezer get:
       Eat Her Out (any Steele; she stays a virgin),
       Her First Time (takes her virginity; needs a cock that fits her),
       then Fuck Her Pussy and She Rides You (not for taurs),
       Scissor (needs a pussy of your own; not for taurs).
     On your ship, Next goes to the main menu; at Burt's and the Freezer, to the game's own
     wake-up scene that follows her other scenes there. If she has it taken out and fitted again,
     she's a virgin again.
   - Flags (saved in your save): TN_SYRI_PUSSY (1 = she has it from this mod),
     TN_SYRI_PUSSY_ASKED (1 = you've talked about it), TN_SYRI_PUSSY_TIMES (times fitted),
     TN_SYRI_PUSSY_BODY (her old vagina-related numbers, for Go Back?), TN_SYRI_PUSSY_DAY (the
     day it was fitted), TN_SYRI_PUSSY_ORAL and TN_SYRI_PUSSY_SEX (scene counts). The sex
     scenes also add to the game's own FUCKED_SYRI_COUNT.
   - Turned off (Android switch): "A Pussy?" goes away. If she already has one, she keeps it,
     her Appearance still mentions it, and Her Pussy (with Go Back?) and the sex scenes stay,
     so nothing breaks. Remove the mod only after Go Back?: her body change is in your save.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnSyriPussy) return;

    var MOD_ID = "TN_SyriPussy";
    var NAME = "Syri's Pussy";
    var AUTHOR = "Techy-Nest";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [SyriPussy] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SyriPussy] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function S() { return window.syri; }
    function PC() { return window.pc; }
    function say(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }

    // ---------------------------------------------------------------------------
    // Her body
    // ---------------------------------------------------------------------------
    function hasVagina() { var s = S(); return !!s && P(function () { return s.vaginas.length > 0; }, false); }
    // True while Syri has the pussy this mod gave her. Everything else keys off this, so she
    // stays consistent even if the mod's switch is off.
    function on() { return F().TN_SYRI_PUSSY === 1 && hasVagina(); }
    function lover() { var s = S(); return !!s && P(function () { return s.isLover(); }, F().SYRIQUEST_POST_GAME_TALK_LOVE === 1); }
    function gaveSleeve() { return F().SYRIQUEST_SYRI_ONAHOLE === 2; }
    function metLessau() { return F().MET_DR_LESSAU !== undefined; }

    function grow() {
        var s = S(), f = F();
        if (!s) return false;
        f.TN_SYRI_PUSSY_BODY = JSON.stringify({
            vaginalVirgin: P(function () { return s.vaginalVirgin; }, false),
            clitLength: P(function () { return s.clitLength; }, 0.5)
        });
        P(function () {
            s.createVagina();
            var v = s.vaginas[s.vaginas.length - 1];
            v.type = GLOBAL.TYPE_CANINE;
            v.clits = 1;
            v.hymen = false;
            v.wetnessRaw = 3;
            v.loosenessRaw = 1;
            v.vaginaColor = "pink";
        });
        P(function () { s.clitLength = 0.5; });
        // A brand-new pussy: "technically a virgin again," as she puts it.
        P(function () { s.vaginalVirgin = true; });
        P(function () { s.resetDefaultGenitalia(); });
        f.TN_SYRI_PUSSY = 1;
        f.TN_SYRI_PUSSY_DAY = P(function () { return window.days; }, 0);
        f.TN_SYRI_PUSSY_TIMES = (f.TN_SYRI_PUSSY_TIMES || 0) + 1;
        dbg("fitted, vaginas: " + P(function () { return s.vaginas.length; }, "?"));
        return true;
    }
    function removeIt() {
        var s = S(), f = F(), body = null;
        if (!s) return false;
        try { body = JSON.parse(f.TN_SYRI_PUSSY_BODY || "null"); } catch (err) { body = null; }
        P(function () { s.removeVaginas(); });
        P(function () { s.vaginas = []; });
        P(function () { s.vaginalVirgin = body && body.vaginalVirgin !== undefined ? body.vaginalVirgin : false; });
        P(function () { s.clitLength = body && body.clitLength !== undefined ? body.clitLength : 0.5; });
        P(function () { s.resetDefaultGenitalia(); });
        delete f.TN_SYRI_PUSSY;
        delete f.TN_SYRI_PUSSY_BODY;
        delete f.TN_SYRI_PUSSY_DAY;
        dbg("removed, vaginas: " + P(function () { return s.vaginas.length; }, "?"));
        return true;
    }

    // ---------------------------------------------------------------------------
    // Appearance at Burt's and the Freezer (the crew Appearance is a text edit in the .mod)
    // ---------------------------------------------------------------------------
    var BURTS_PLAIN = "where her cunt ought to be, hanging over a pair of cum-filled testicles, surrounded by a nicely trimmed bush of downy pubes.";
    function burtsCrotch() {
        if (!on()) return BURTS_PLAIN;
        return "in front of her new pussy, hanging over a pair of cum-filled testicles, surrounded by a nicely trimmed bush of downy pubes. " +
            "Tucked just behind her balls, where for years there was nothing at all, is the newest part of her: a plump little pussy with soft, dusky lips and a peek of pink between them, crowned by a small clit that perks up whenever she catches you looking.";
    }

    // ---------------------------------------------------------------------------
    // The button (TN_SyriPussy_v3.2.mod calls these at the end of her menus)
    // ---------------------------------------------------------------------------
    var backFn = null;
    function back() {
        if (typeof backFn === "function") return backFn();
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }
    function slot(n, backTo) {
        backFn = backTo;
        if (on()) {
            addButton(n, "Her Pussy", herPussy, "Her Pussy", "Check in with Syri about her newest addition.");
            return true;
        }
        if (!modOn() || !lover() || hasVagina()) return false;
        addButton(n, "A Pussy?", F().TN_SYRI_PUSSY_ASKED ? askAgain : askFirst, "A Pussy?",
            F().TN_SYRI_PUSSY_ASKED ? "Ask Syri whether she’s given any more thought to getting a pussy." :
                "Ask Syri whether she’d ever want a pussy again, as well as her cock rather than instead of it.");
        return true;
    }
    // Ship: Syri > Talk. backTo is her crew menu.
    function crewTalk(backTo) { return slot(11, backTo); }
    // The Freezer on Uveto: Syri > Talk. backTo is her Freezer menu.
    function freezerTalk(backTo) { return slot(6, function () { return backTo(false); }); }
    // Burt's on Mhen'ga: her menu. Goes back to the menu the .mod saves in window.tnSyriBurtsMenu.
    function burtsSlot() {
        return slot(10, function () {
            if (typeof window.tnSyriBurtsMenu === "function") return window.tnSyriBurtsMenu();
            clearMenu(); addButton(0, "Next", window.mainGameMenu);
        });
    }

    function head(nude) {
        clearOutput();
        P(function () { S().showAll(!!nude); });
        P(function () { author(AUTHOR); });
    }
    function clinic() {
        return metLessau() ? "Dr. Lessau’s lab on Uveto" : "a Steele BioMed clinic";
    }

    // ---------------------------------------------------------------------------
    // A Pussy?: the first talk
    // ---------------------------------------------------------------------------
    function askFirst() {
        var pc = PC();
        head(false);
        F().TN_SYRI_PUSSY_ASKED = 1;
        talked = {};
        out("You’ve been chewing on this one for a while, so you just come out with it: has Syri ever thought about getting a pussy again?");
        if (Number(F().SYRIQUEST_POST_GAME_TALK_PENIS) >= 2) {
            out("\n\nSyri’s ears go flat, and one eyebrow climbs up toward her bangs. " + say("Oh, we’re doing this one again? Thought I was pretty clear, Steele."));
        } else {
            out("\n\nSyri’s ears go flat, and one eyebrow climbs up toward her bangs. " + say("A pussy? Me?"));
        }
        out(" She pats her crotch, right over the familiar bulge. " + say("Nope. I like my dick. It’s simple, it’s fun, and it’s <i>mine</i> now. What you see is what you get."));
        if (P(function () { return pc.isBimbo(); }, false)) out("\n\nYou pout a little, but you can see she means it.");
        else if (P(function () { return pc.isMischievous(); }, false)) out("\n\nYou can tell from her grin that she thinks that’s the end of it. You can also tell from her tail, tucked a little tighter than usual, that it isn’t quite.");
        else out("\n\nShe says it lightly enough, but her tail has gone stiff behind her, and she won’t quite look at you.");
        P(function () { processTime(5); });
        clearMenu();
        addButton(0, "Hear Her Out", hearHerOut, "Hear Her Out", "There’s more to it than “I like my dick.” Get her to tell you what’s really bothering her.");
        addButton(1, "Drop It", forgetIt, "Drop It", "Let it go. She likes herself the way she is.");
    }
    function askAgain() {
        head(false);
        talked = {};
        out("You bring it up again, gently this time: the idea of Syri having a pussy again.");
        out("\n\nSyri groans and flops her head back. " + say("Steele. We talked about this. I like my dick.") + " She doesn’t tell you to drop it, though. Her ears are turned toward you, listening.");
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Hear Her Out", hearHerOut, "Hear Her Out", "Get her to tell you what’s really bothering her.");
        addButton(1, "Drop It", forgetIt, "Drop It", "Let it go. She likes herself the way she is.");
    }
    function hearHerOut() {
        head(false);
        out("You don’t push. You just sit down next to her, put a hand on her knee, and ask her what it is about the idea that bugs her so much.");
        out("\n\nSyri’s quiet for a long moment. Then she lets out a breath. " + say("Okay, real talk? Losing it was the worst day of my life. Waking up in that medbay with somebody else’s junk between my legs... I don’t really talk about that part. And then the dick turned out to be... kinda great. It’s simple. It’s me now. I don’t ever want to feel like I’m losing a piece of myself again."));
        out("\n\n" + say("And the stuff I don’t miss? Heat every few months, feeling like a walking hormone grenade. Freaking out every time a condom broke. Nope. Done with all that."));
        if (gaveSleeve()) {
            out("\n\nHer hand drifts, almost on its own, to the coat pocket where she keeps the bio-sleeve you brought back from the Akkadi base. She catches herself and stops. " + say("...Shut up. That doesn’t mean anything."));
        }
        out("\n\nYou squeeze her knee. That isn’t the same as not wanting it, and you think you both know it.");
        P(function () { processTime(5); });
        worries();
    }
    // Steele has to ease all three of her worries before she'll say yes.
    var talked = {};
    function worries() {
        clearMenu();
        if (talked.keep) addDisabledButton(0, "As Well As", "As Well As", "You’ve told her she’s keeping her dick.");
        else addButton(0, "As Well As", keepDick, "As Well As", "She’s not losing anything. Her dick stays exactly where it is; this would be an addition.");
        if (talked.heat) addDisabledButton(1, "No Heat", "No Heat", "You’ve told her about the heat and the pups.");
        else addButton(1, "No Heat", noHeat, "No Heat", "Steele BioMed could build it with the heat and fertility switched off from the start.");
        if (talked.undo) addDisabledButton(2, "Not Forever", "Not Forever", "You’ve told her it can come back out.");
        else addButton(2, "Not Forever", notForever, "Not Forever", "If she hates it, it comes back out. Nothing she does here is permanent.");
        if (talked.keep && talked.heat && talked.undo) addButton(3, "Encourage Her", encourage, "Encourage Her", "Tell her what you think, and leave the choice in her hands.");
        else addDisabledButton(3, "Encourage Her", "Encourage Her", "She’s still got worries you haven’t talked through.");
        addButton(14, "Drop It", forgetIt, "Drop It", "Let it go. She likes herself the way she is.");
    }
    function keepDick() {
        var pc = PC();
        head(false);
        talked.keep = true;
        out("You tell her that’s not what you’re asking. Not instead of her dick. As well as.");
        if (P(function () { return pc.isBimbo(); }, false)) out("\n\n" + say("Like, both is twice the fun, right?") + " you add brightly.");
        else if (P(function () { return pc.isNice(); }, false)) out("\n\nYou tell her you love her exactly the way she is, and you wouldn’t ask her to give up a single piece of herself. You’d never ask her to go through that again.");
        else if (P(function () { return pc.isMischievous(); }, false)) out("\n\n" + say("I’m not asking you to trade in the controller,") + " you grin. " + say("I’m asking if you want the expansion pack."));
        else out("\n\n" + say("Your dick stays,") + " you say. " + say("Nobody’s taking anything from you. Not ever again."));
        out("\n\nSyri blinks, and her tail, which had gone stiff as a board, gives one slow, curious swish. " + say("Huh. Both, huh?") + " She chews on her lip. " + say("Okay. That’s... different. That’s not what I was picturing."));
        P(function () { processTime(3); });
        worries();
    }
    function noHeat() {
        head(false);
        talked.heat = true;
        out("You point out that you happen to own a biomedical company. " + clinic() + " could grow her a new one from her own genes and fit it in an afternoon, with the heat and the fertility switched off from the start. No hormone grenade. No pregnancy scares. And nobody would send her a bill.");
        out("\n\nSyri snorts. " + say("Rich-kid privilege. Gross.") + " Her ears are perked up, though. " + say("...They can actually do that? Just, like, turn the heat off?"));
        out("\n\nThey can, you tell her. No pups unless she ever decides otherwise.");
        out("\n\n" + say("Huh,") + " she says again, quieter this time.");
        P(function () { processTime(3); });
        worries();
    }
    function notForever() {
        head(false);
        talked.undo = true;
        out("You tell her this isn’t like last time. Nobody’s doing anything to her that she didn’t pick, and if she tries it and hates it, it comes back out again. One more afternoon at the clinic and she’s back to the way she is now.");
        out("\n\nSyri leans into your shoulder, and some of the tension finally goes out of her. " + say("So I’m not losing anything. Worst case, I get bored and go back.") + " She lets out a short laugh. " + say("Okay, that’s... yeah. That helps. A lot, actually."));
        P(function () { processTime(3); });
        worries();
    }
    function encourage() {
        var pc = PC();
        head(false);
        out("You take her hand and tell her what you really think: she’d be amazing either way, and she’s already the most stubborn, gorgeous, ridiculous woman you know. You’d love to see her try it, and you’d love her just as much if she doesn’t. But you think part of her wants to, and you don’t want the worst day of her life to be the thing that decides for her.");
        if (gaveSleeve()) out("\n\n" + say("And you did keep the sleeve,") + " you add.");
        out("\n\nSyri holds your gaze for a long moment. Then she breaks into a crooked grin, and her eyes are a little shiny. " + say("Y’know what’s annoying? You being all nice about it makes me <i>want</i> to. If you’d pushed, I would’ve told you to get bent."));
        out("\n\nShe drums her claws on the table, then nods, more to herself than to you. " + say("Yeah. Yeah, okay. Let’s do it. Dick stays, no heat, and if I hate it, your fancy doctors take it back out."));
        if (P(function () { return pc.isMischievous(); }, false)) out("\n\n" + say("Deal,") + " you say. " + say("Achievement unlocked."));
        else out("\n\nDeal, you tell her.");
        out("\n\n" + say("Then book it before I come to my senses."));
        P(function () { processTime(3); });
        clearMenu();
        addButton(0, "Book It", bookIt, "Book It", "Call " + clinic() + " and get her an appointment. Free, no heat, no pups, and it can come back out if she changes her mind.");
        addButton(1, "Not Yet", notYet, "Not Yet", "Tell her to sleep on it first. You’ll have to talk her round again later.");
    }
    function forgetIt() {
        head(false);
        out("You let it go. You were only putting it out there; you love her the way she is.");
        out("\n\n" + say("Good, cuz I’m awesome the way I am,") + " Syri says, but she bumps her shoulder into yours, and her tail flops over into your lap. " + say("Thanks for not making it weird."));
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Next", back);
    }
    function notYet() {
        head(false);
        out("You tell her there’s no rush. She should sleep on it, and if she still wants it tomorrow, or next week, you’ll make the call.");
        out("\n\nSyri rolls her eyes, but she’s smiling. " + say("Ugh. Responsible Steele. Fine. But if I wake up tomorrow and still want it, you’re not getting out of it."));
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Next", back);
    }
    function bookIt() {
        head(false);
        out("One call is all it takes. Being the heir to Steele Tech comes with some perks, and an afternoon appointment at " + clinic() + " for <i>“a personal friend”</i> turns out to be one of them.");
        out("\n\nSyri bounces on the balls of her feet the whole way there, talking a mile a minute about absolutely everything except what she’s about to do. At the door to the procedure room she turns around and plants a hand on your chest. " + say("Nope. You do <b>not</b> get to see me in a paper gown with my feet in stirrups. Go get a drink or something. I’ll call you."));
        out("\n\nShe kisses you, hard and a little nervous, and the door slides shut behind her.");
        P(function () { processTime(240); });
        clearMenu();
        addButton(0, "Next", reveal);
    }
    function reveal() {
        var pc = PC();
        grow();
        head(true);
        out("It’s a few hours before your codex buzzes: a single wolf emoji and the word <i>DONE</i>.");
        out("\n\nBy the time you find somewhere private together, Syri’s already got her jeans unbuttoned and is tugging them down her muscular thighs, grinning like she just won a tournament. " + say("Okay. Okay okay okay. Look."));
        out("\n\nHer knotty red dog-cock hangs right where it always has, over the same pair of heavy balls. But when she hooks a thumb under them and lifts, there’s something new tucked away behind: a plump little pussy, still a touch swollen from the clinic, soft dusky lips parted around a glimpse of pink, with a small clit peeking out at the top.");
        if (gaveSleeve()) {
            out("\n\n" + say("They scanned the old one off the sleeve, so it’s a perfect copy,") + " she says, pointing out a tiny birthmark beside her lips. " + say("Same little mark and everything. The techs were <i>super</i> weirded out by the sleeve, by the way. Ten out of ten, would traumatize again."));
        } else {
            out("\n\n" + say("Grown from my own genes,") + " she says, sounding weirdly proud of it. " + say("Doc said it’s as close to the factory model as they could get. Feels like mine, anyway."));
        }
        out("\n\n" + say("It’s sensitive. Like, <i>really</i> sensitive. Doc says that’ll calm down in a day or two.") + " Her ears flick back, and for once, Syri Dorna looks a little shy. " + say("Also, apparently I’m technically a virgin again? Which is the dumbest sentence I have ever said out loud."));
        if (P(function () { return pc.isBimbo(); }, false)) out("\n\n" + say("Omigosh, it’s sooo cute!") + " you squeal. " + say("You look amazing, Syri!"));
        else if (P(function () { return pc.isNice(); }, false)) out("\n\nYou tell her she looks beautiful, and that you’re proud of her for doing it her way. Then you pull her in and kiss her.");
        else if (P(function () { return pc.isMischievous(); }, false)) out("\n\n" + say("Full package,") + " you say, letting your eyes wander down and back up, slowly. " + say("Looks like you just unlocked the deluxe edition."));
        else out("\n\n" + say("Looks good on you,") + " you say, and pull her in by the collar of her coat.");
        out("\n\nSyri laughs into the kiss and wraps her arms around your neck. " + say("Doctor’s orders: no breaking it in till tomorrow.") + " Her tail thumps against your leg. " + say("But tomorrow, Steele? You’re all mine. Clear your schedule."));
        out("\n\n<b>Syri has a pussy now, as well as her cock and balls. No heat, and no pups unless she changes her mind. If either of you ever wants it gone, ask her about it: Her Pussy.</b>");
        P(function () { pc.changeLust(15); });
        P(function () { processTime(20); });
        clearMenu();
        addButton(0, "Next", back);
    }

    // ---------------------------------------------------------------------------
    // Her Pussy: after
    // ---------------------------------------------------------------------------
    function herPussy() {
        head(false);
        out("You ask Syri how she’s getting on with her newest addition.");
        out("\n\n" + say("You mean my DLC?") + " she grins. " + say("What about it?"));
        P(function () { processTime(1); });
        herMenu();
    }
    function herMenu() {
        clearMenu();
        addButton(0, "How Is It?", howIsIt, "How Is It?", "Ask her how she’s liking it.");
        addButton(1, "Go Back?", goBack, "Go Back?", "Ask whether she’d rather have it taken out again.");
        addButton(14, "Back", back);
    }
    function howIsIt() {
        head(false);
        out("You ask her how she’s liking it, honestly.");
        out("\n\nSyri tips her head from side to side. " + say("Honestly? It’s kinda wild. I forgot how different everything feels with one. Jeans are a whole thing now. And no heat is <i>amazing</i>. Your doctors are wizards. Like, I keep waiting for the hormone grenade to go off and it just... doesn’t.") + " She smirks. " + say("Plus I get to be smug about having the full set. I’m very good at being smug."));
        P(function () { processTime(3); });
        herMenu();
        setButtonDisabled("How Is It?");
    }
    function goBack() {
        head(false);
        out("You ask whether she’d rather go back to the way she was before.");
        out("\n\nSyri shrugs. " + say("Doc said it comes out as easy as it went in. If you’re over it, or I am, it’s one more afternoon in a paper gown.") + " She gives you a long look. " + say("So? We pulling the plug?"));
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Remove It", doRemove, "Remove It", "She goes back to the clinic and has it taken out. Her cock and balls stay as they are. You can ask about a pussy again later.");
        addButton(1, "Keep It", keepIt, "Keep It", "Tell her she should keep it.");
    }
    function keepIt() {
        head(false);
        out("You shake your head. She should keep it, as long as she’s happy with it.");
        out("\n\n" + say("Good answer,") + " Syri says, and steals a kiss.");
        P(function () { processTime(1); });
        clearMenu();
        addButton(0, "Next", back);
    }
    function doRemove() {
        removeIt();
        head(false);
        out("Syri books herself back in at " + clinic() + " and is gone for most of the afternoon.");
        out("\n\nWhen she gets back she drops down next to you with a satisfied grunt and pats her crotch. " + say("Back to factory settings. Well, my factory settings.") + " She bumps her shoulder into yours. " + say("Fun experiment, though. Glad I tried it."));
        out("\n\n<b>Syri no longer has a pussy. You can ask her about one again later: A Pussy?</b>");
        P(function () { processTime(240); });
        clearMenu();
        addButton(0, "Next", back);
    }

    // ---------------------------------------------------------------------------
    // Sex: her new pussy (TN_SyriPussy_v3.2.mod adds these to the end of her sex menus)
    //   Crew (your ship): window.SyriCrewSexMenu. Afterwards: the main menu.
    //   Burt's and the Freezer: window.syriSexMenu. Afterwards: the game's own wake-up scene.
    // ---------------------------------------------------------------------------
    function today() { return P(function () { return window.days; }, 0); }
    // Doctor's orders: no breaking it in on the day it's fitted.
    function healed() { var d = F().TN_SYRI_PUSSY_DAY; return d === undefined || today() > d; }
    function virgin() { return P(function () { return S().vaginalVirgin; }, true) !== false; }
    function hell() { return P(function () { return S().isHellhound(); }, false); }
    function isTaur() { return P(function () { return PC().isTaur(); }, false); }
    function isNaga() { return !isTaur() && P(function () { return PC().isNaga(); }, false); }
    function hasCock() { return P(function () { return PC().hasCock(); }, false); }
    function hasCunt() { return P(function () { return PC().hasVagina(); }, false); }
    function cap() { return P(function () { return S().vaginalCapacity(0); }, 300); }
    function fitIdx() { return hasCock() ? P(function () { return PC().cockThatFits(cap()); }, -1) : -1; }
    function bump(key) { try { window.IncrementFlag(key); } catch (err) { F()[key] = (F()[key] || 0) + 1; } }
    function legs() { return isNaga() ? "coils" : (isTaur() ? "flanks" : "[pc.legOrLegs]"); }

    var after = null;     // what Next does after a scene
    var crewBed = false;  // true on your ship (crew menu), false at Burt's / the Freezer
    function sexButtons(i) {
        if (!on() || !S()) return;
        if (!healed()) {
            var wait = "Doctor’s orders: her new pussy needs a day to settle. Tomorrow, she said.";
            addDisabledButton(i++, "Eat Her Out", "Eat Her Out", wait);
            addDisabledButton(i++, virgin() ? "Her First Time" : "Fuck Her Pussy", "Her Pussy", wait);
            return;
        }
        addButton(i++, "Eat Her Out", eatHerOut, "Eat Her Out",
            "Go down on Syri and get acquainted with her newest addition, tongue first." + (virgin() ? " Gentle enough that she’ll still be a virgin after." : ""));
        var x = fitIdx();
        if (virgin()) {
            if (x >= 0) addButton(i++, "Her First Time", firstTime, "Her First Time", "Syri’s new pussy has never had anything in it. Be her first.");
            else addDisabledButton(i++, "Her First Time", "Her First Time", hasCock() ? "You’re too big for her brand-new pussy." : "You need a cock to take her virginity.");
        } else {
            if (x >= 0) addButton(i++, "Fuck Her Pussy", fuckHer, "Fuck Her Pussy", "Lay Syri down and fuck her pussy while her cock bounces between you.");
            else addDisabledButton(i++, "Fuck Her Pussy", "Fuck Her Pussy", hasCock() ? "You’re too big for her pussy." : "You need a cock for this.");
            if (x >= 0 && !isTaur()) addButton(i++, "She Rides You", rideYou, "She Rides You", "Lie back and let Syri ride your cock with her pussy, at her own pace.");
            else addDisabledButton(i++, "She Rides You", "She Rides You", isTaur() ? "She can’t ride you like this with your tauric body." : (hasCock() ? "You’re too big for her pussy." : "You need a cock for this."));
        }
        if (hasCunt() && !isTaur()) addButton(i++, "Scissor", scissor, "Scissor", "Grind your pussy against her new one until you both come.");
        else addDisabledButton(i++, "Scissor", "Scissor", isTaur() ? "Scissoring doesn’t really work with your tauric body." : "You need a pussy of your own for this.");
    }
    function crewSex(i) {
        crewBed = true;
        after = function () { window.mainGameMenu(); };
        sexButtons(i);
    }
    function burtsSex(i, wake) {
        crewBed = false;
        after = typeof wake === "function" ? wake : function () { window.mainGameMenu(); };
        sexButtons(i);
    }
    function sexHead() {
        clearOutput();
        P(function () { S().showAll(true); });
        P(function () { author(AUTHOR); });
    }
    function sexEnd(minutes) {
        P(function () { processTime(minutes + rand(15)); });
        clearMenu();
        addButton(0, "Next", function () { if (typeof after === "function") after(); else window.mainGameMenu(); });
    }
    function cuddle() {
        return crewBed ?
            " The two of you stay tangled up together for a good long while before either of you feels like moving." :
            " Before long, the two of you drift off together.";
    }

    // Eat Her Out (any Steele; doesn't take her virginity)
    function eatHerOut() {
        var pc = PC(), s = S(), first = !F().TN_SYRI_PUSSY_ORAL, v = virgin(), taur = isTaur();
        sexHead();
        out("You push Syri back onto the bed and tell her you’d like a proper look at her new toy. " + say(first ? "Oh, it’s <i>inspection</i> time, is it?" : "Again? You’re obsessed.") + " She grins, but she lies back and spreads her " + (hell() ? "thick, muscle-packed" : "long, toned") + " thighs for you all the same, tail thumping happily against the sheets.");
        if (taur) out("\n\nYou fold your forelegs and kneel by the side of the bed, and she gets the idea at once, scooting her butt to the very edge of the mattress and hooking her legs over your shoulders.");
        else out("\n\nYou settle down between her legs, kissing your way up the inside of one furry thigh.");
        out(" Her knotty red dog-cock is already stiffening in front of you, and her balls hang heavy beneath it. When you lift them gently out of the way, there it is: a plump little pussy with soft, dusky lips, a slick glimpse of pink between them, and a small clit perking up as you look. Syri props herself up on her elbows to watch you, ears up and eyes bright, like she can’t quite believe it’s hers either. Her tail has gone still against the sheets, which for Syri is the closest thing to holding her breath.");
        if (first) out("\n\n" + say("Be nice to it,") + " she says, and her voice catches a little. " + say("It’s, uh. Kind of a fresh install."));
        out("\n\nYou start slow, just a long, flat lick from the bottom of her slit up to her clit. Syri’s whole body jolts. " + say("Oh <i>fuck</i>.") + " Her claws dig into the sheets. " + say("Okay. Okay, that’s... that’s a lot more than I remember."));
        out("\n\nYou take your time. You trace her lips with the tip of your [pc.tongue], swirl it around her clit until her hips start rocking up into your face, and slip it into her, just a little, just enough that she yelps and then laughs at herself for yelping. She tastes clean and musky and new, and she’s getting wetter by the second, until her juices are running down over your chin. Her breathing goes ragged, and the little growl at the back of her throat never quite stops.");
        if (v) out(" You keep it gentle. She’s still a virgin there, and you can feel how tight she is around the tip of your tongue.");
        out("\n\nYou learn her as you go. A slow circle around her clit makes her thighs tremble, a quick flick makes her hiss through her teeth, and a long, lazy lick from bottom to top makes her whole body go loose and heavy. Every new trick gets its own noise out of her, a whine or a growl or a breathless little laugh, and you start trying them all just to hear the next one. " + say("You’re taking <i>notes</i>, aren’t you,") + " she accuses, voice wobbling. " + say("Nerd. Keep doing the circle thing."));
        out("\n\nSo you do the circle thing. You hold her hips down with both hands when she starts bucking too hard, and she growls at being pinned, then moans right after like she’s mad at herself for liking it. Her inner thighs are damp and warm against your cheeks, the fur there soft and spiky with sweat. Her scent is everywhere now, musky and sharp, and every breath you take is full of her. " + say("Stars, your <i>mouth</i>,") + " she groans, dropping her head back onto the bed.");
        out("\n\nHer cock throbs against " + (taur ? "your cheek" : "your forehead") + ", drooling a steady stream of pre down her shaft and over her balls. Syri grabs it and starts to pump, fast and rough, then stops, then grabs it again, like she can’t decide which half of her to pay attention to. " + say("This is so <i>unfair</i>,") + " she whines. " + say("Two buttons at once and I only have one controller. Don’t stop. Do <i>not</i> stop."));
        out("\n\nYou slip a finger into her alongside your tongue, slow and careful, and feel her clench around it in surprise. Syri sucks in a breath so sharp it almost sounds like a yelp. Her free hand flies to your head and tangles in " + (P(function () { return pc.hasHair(); }, true) ? "your [pc.hair]" : "whatever she can grab") + ", holding you right where you are. Her knot is already starting to bulge at the base of her cock, swelling against her stroking fingers. " + say("Gonna... fuck, Steele, I’m gonna go off like a cheap thruster,") + " she warns you, and she sounds delighted about it.");
        out("\n\nYou don’t stop. You wrap your lips around her clit and suck, and Syri comes apart. Her thighs clamp around your head and her back arches right off the bed with a howl that rattles the walls. Her pussy clenches and gushes against your mouth while her knot swells up fat in her fist and her cock fires thick ropes of cum all over her own " + (hell() ? "rock-hard abs" : "heaving tits") + ". You lick her through every aftershock, until she’s twitching and giggling and pushing weakly at your head.");
        out("\n\nYou don’t pull away right away. You rest your cheek on her thigh and give her slow, soft kisses while her pussy flutters through its last little spasms, and you watch her stomach rise and fall in long, shuddering breaths. Her cum is everywhere, streaked across her fur and pooled in her navel and dripping off her knot. Syri lies there boneless, one arm flung over her eyes and her tail giving the occasional tired thump. Every time you breathe on her, her whole body twitches and she groans at you to quit it, without moving an inch to stop you.");
        P(function () { pc.girlCumInMouth(s); });
        P(function () { s.orgasm(); });
        out("\n\n" + (first ? say("Holy shit,") + " she pants, staring at the ceiling. " + say("Best. Patch. Ever.") : say("Mmm. You’re way too good at that,") + " she pants.") + " Then she grabs you by the " + (P(function () { return pc.hasHair(); }, true) ? "[pc.hair]" : "back of the neck") + " and drags you up into a messy kiss, licking her own taste off your lips. She makes a face at the flavor, then kisses you again anyway, harder.");
        if (hasCock() || hasCunt()) {
            out(" Her hand finds your " + (hasCock() ? "[pc.cock]" : "[pc.cunt]") + " a moment later. " + say("Can’t leave you hanging, Steele.") + " She doesn’t let up until you’re cumming too, gasping into her shoulder.");
            P(function () { pc.orgasm(); });
        } else {
            P(function () { pc.changeLust(20); });
        }
        out(cuddle());
        F().TN_SYRI_PUSSY_ORAL = (F().TN_SYRI_PUSSY_ORAL || 0) + 1;
        sexEnd(30);
    }

    // Her First Time (takes her virginity)
    function firstTime() {
        var pc = PC(), s = S(), x = fitIdx(), taur = isTaur(), naga = isNaga();
        if (x < 0) x = 0;
        sexHead();
        out("Syri’s already naked and sprawled across the bed when you tell her what you have in mind, and for once, the ausar loudmouth goes quiet. Her ears twitch. Her tail stops wagging, then starts again, slower. She sits up a little and pulls one knee to her chest, and for once she doesn’t have a joke ready.");
        out("\n\n" + say("Yeah,") + " she says after a second. " + say("Yeah, okay. I want it to be you.") + " She huffs out a laugh. " + say("Not like there was a line. But you know what I mean."));
        out("\n\nYou kiss her, slow and deep, and take your time getting her ready. You kiss her throat and her " + (hell() ? "broad, heaving" : "perky") + " breasts, and stroke her cock just enough to make her squirm, then lift her balls and rub two fingers through her slick folds until she’s soaking and pushing up into your hand. She’s shaking a little, and not from nerves anymore. Every time your fingers circle her clit she lets out a soft, startled huff, like the feeling keeps surprising her. " + say("Okay, you’re showing off now,") + " she mumbles into your hair, and pushes harder against your hand.");
        out("\n\nYou slip one finger into her, then two, slow and patient, letting her feel what being filled is like before you give her anything bigger. Syri goes very still, then lets out a long breath and relaxes around you a little at a time. You curl your fingers and she gasps, her cock jumping against her belly and smearing it with pre. " + say("Huh,") + " she says, a little dazed. " + say("So <i>that’s</i> what all the fuss is about.") + " By the time you draw your fingers out, she’s whining at the loss.");
        if (taur) {
            out("\n\nWhen she’s ready, she rolls over onto her hands and knees and hikes her tail aside, looking back over her shoulder at your tauric body. " + say("Kinda the only way this works with you, huh? Fine. Just... go slow.") + " You step up over her, forelegs planted on either side of her, and feel your way forward until your [pc.cockHead " + x + "] presses up against her lips, just below her hanging balls.");
        } else {
            out("\n\nWhen she’s ready, you settle between her legs, and Syri wraps them loosely around your " + (naga ? "coils" : "[pc.hips]") + ". Her cock lies hard across her belly, and she holds her balls up out of the way with one hand, leaving her pussy bare for you. You line your [pc.cockHead " + x + "] up with her lips. She swallows. " + say("Slow,") + " she says. " + say("Like, tutorial-level slow.") + "");
            if (naga) out(" Your long tail curls around her legs, holding her close.");
        }
        out("\n\nYou press in. There’s nothing for you to break; the clinic saw to that. But she’s tight, almost impossibly tight, and her breath catches hard as her pussy stretches around your crown. You stop and hold still. Syri’s " + (taur ? "claws knead the sheets" : "claws dig into your back") + " and her eyes squeeze shut, and for a long moment neither of you moves.");
        out("\n\n" + say("Okay,") + " she whispers. " + say("Okay. It doesn’t hurt. It’s just... a lot. Keep going."));
        out("\n\nInch by slow inch, you sink into her, until your [pc.cock " + x + "] is buried as deep inside her as it’ll go and her pussy is squeezing you from base to tip. Syri lets out a long, shaky breath that turns into a moan halfway through. " + say("Oh. Oh, stars. I forgot what that... no, I never had <i>this</i>. This is new.") + " Her cock twitches against " + (taur ? "the sheets" : "your belly") + ", oozing pre.");
        out("\n\nYou start to move, gentle and shallow at first. Syri holds on and lets you lead, gasping a little at every thrust, until her hips start rising to meet yours and her gasps turn into needy little whines. " + say("Faster,") + " she breathes. " + say("Okay, tutorial’s over. Faster.") + " You give her what she wants. The bed creaks, her tail thrashes, and her pussy gets wetter and wetter around you, until the slap of your hips against her is all either of you can hear.");
        out("\n\nShe goes over first, with a cry she muffles " + (taur ? "in the pillow" : "against your shoulder") + ". Her new pussy clamps down and ripples around your cock in long, hard waves, and her knot swells up fat and red at the base of her untouched prick, which erupts all " + (taur ? "over the sheets beneath her" : "over both of your bellies") + ". The feeling of her cumming around you drags you right over with her: you bury yourself deep and pump your [pc.cumNoun] into her, the very first load her new pussy has ever taken, while she shivers and moans through every pulse. Her knot throbs between you with every pump, and her ears are pinned flat with the force of it.");
        P(function () { s.vaginalVirgin = false; });
        P(function () { pc.orgasm(); });
        P(function () { s.orgasm(); });
        P(function () { if (!taur) pc.applyCumSoaked(); });
        bump("FUCKED_SYRI_COUNT");
        F().TN_SYRI_PUSSY_SEX = (F().TN_SYRI_PUSSY_SEX || 0) + 1;
        out("\n\nAfterwards, " + (taur ? "she slides out from under you and pulls you down beside her as best she can" : "you collapse together in a sticky, panting heap") + ". Syri buries her face in your neck and laughs, a little shakily. " + say("Okay. So. Virginity: lost. Again.") + " She noses at your jaw. " + say("Better the second time. Way better.") + " She tucks herself against you, her tail draped across your " + legs() + "." + cuddle());
        out("\n\n<b>You took the virginity of Syri’s new pussy.</b>");
        sexEnd(45);
    }

    // Fuck Her Pussy (after her first time)
    function fuckHer() {
        var pc = PC(), s = S(), x = fitIdx(), taur = isTaur(), naga = isNaga();
        if (x < 0) x = 0;
        var tooTight = P(function () { return pc.cockVolume(x) > cap() * 0.8; }, false);
        sexHead();
        out("You don’t even have to ask. Syri catches you looking at her and rolls onto her back with a wolfish grin, already spreading her legs and lifting her balls out of the way for you. " + say("Yeah, yeah, I know what you came for. Come get it, Steele."));
        if (taur) {
            out("\n\nShe laughs and flips over onto her hands and knees instead, the second she remembers your body. " + say("Right. Doggy. Very on-brand for me.") + " You mount her from behind, forelegs planted on either side of her, and your [pc.cockHead " + x + "] finds her slick lips just below her swinging balls. She shoves back against you, and you slide into her in one long, smooth stroke.");
        } else {
            out("\n\nYou settle between her thighs, and she hooks her legs around your " + (naga ? "coils" : "[pc.hips]") + " and pulls you right in. Your [pc.cockHead " + x + "] parts her soaked lips, and she takes you in one long, smooth stroke, groaning happily as you bottom out. Her heels dig into your back to keep you there. " + say("Mmm. Hi,") + " she says, grinning up at you like you just walked in the door.");
            if (naga) out(" Your tail winds around her legs, loop after loop, until she’s wrapped up in you from the hips down.");
        }
        if (tooTight) out(" She’s stretched taut around your girth, squeezing you like a vice, but she only grins wider. " + say("Fuck, you’re big. Good. Don’t you dare go easy."));
        out("\n\nFor a moment you just stay there, buried in her, and let her feel it. Syri’s ears flick back and her breath shudders out of her. Her new pussy is still learning what to do with you: it flutters and clenches at random, squeezing you hard and then going soft, and every twitch makes her cock jump " + (taur ? "under her" : "against your [pc.belly]") + ". " + say("Okay, okay, just... gimme a sec,") + " she mutters, then immediately rolls her hips. " + say("Nope. Sec’s over. Move."));
        out("\n\nYou fuck her hard and deep, and Syri gives as good as she gets, " + (taur ? "slamming her " + (hell() ? "big, muscled" : "pert") + " ass back into your hindquarters" : "meeting every thrust and dragging her claws down your back") + ". Her pussy is hot and tight and dripping, and her cock " + (taur ? "bounces under her with every thrust, slapping her own belly and spattering the sheets with pre" : "is trapped between your bellies, smearing pre over both of you") + ". " + say("Fuck, yes. Best upgrade I ever got,") + " she pants. " + say("Harder. Wreck my new pussy, [pc.name]."));
        out("\n\nThe room fills up with the sound of it: the creak of the bed, the wet slap of your hips, Syri’s breathless running commentary. " + say("Yes. There. No, <i>there</i>. Okay, anywhere, everywhere, just keep going.") + " She’s grinning between gasps, her tongue lolling out the side of her mouth, and every so often she laughs out loud like she can’t help it. Her pussy squeezes you in time with her laughter, which only makes her laugh harder. You’ve never seen anyone have this much fun getting fucked.");
        out("\n\nYou reach down and grab her cock, just to see what happens, and Syri’s whole body seizes up around you. " + say("Oh, you <i>bastard</i>,") + " she wheezes, and her pussy clamps down so hard you nearly lose your rhythm. You stroke her in time with your thrusts, her pre slicking your hand, until her hips are jerking between your fist and your cock and she can’t decide which way to push. Then you let go again, and she growls at you, flushed and furious and loving every second. " + say("Tease. Fine. Fuck me till I pop, then."));
        out("\n\nThen you change it up on her. You slow right down, pulling almost all the way out and sinking back in one inch at a time, until she’s growling in frustration, then pick the pace back up until she yelps. " + (taur ? "She buries her face in the sheets and claws at the mattress, her tail lashing against your underbelly." : "She grabs your face and kisses you, sloppy and desperate, all teeth and tongue.") + " Her balls are drawn up tight, her knot is already starting to swell at the base of her cock, and she’s so wet you can hear every stroke. " + say("Gonna... fuck, you’re gonna make me cum with my <i>pussy</i>,") + " she gasps, like she can’t believe it.");
        out("\n\nYou do your best. Before long, she’s howling, her pussy clamping down hard and rippling around your [pc.cock " + x + "] as she cums, while her knot swells and her red rocket fires off rope after rope " + (taur ? "all over the bed" : "between you, painting your chests") + ". You give her a few more deep strokes through it and then bury yourself to the hilt, flooding her with your [pc.cumNoun]");
        if (P(function () { return pc.cumQ() >= 1000; }, false)) out(" until it gushes back out around your shaft and soaks the sheets");
        out(". " + say("Mmm,") + " Syri moans, shivering. " + say("Ohhh, that’s the good stuff."));
        P(function () { pc.orgasm(); });
        P(function () { s.orgasm(); });
        P(function () { if (!taur) pc.applyCumSoaked(); });
        bump("FUCKED_SYRI_COUNT");
        F().TN_SYRI_PUSSY_SEX = (F().TN_SYRI_PUSSY_SEX || 0) + 1;
        out("\n\nYou stay inside her while she comes down, feeling her pussy give a few last lazy squeezes around you. Syri’s chest is heaving, her tongue lolling out of a crooked, dopey grin" + (taur ? ", and she reaches back to give your flank a weak, approving slap" : ", and she licks a stray splash of her own cum off your chin without a second thought") + ". Her ears are still pinned back, and every little twitch of her inner walls makes her shiver. " + say("Don’t move yet,") + " she mumbles. " + say("I wanna feel it a bit longer.") + " You don’t move.");
        out("\n\nThe two of you lie there tangled up, breathing hard, until her knot finally goes down and her cock softens against her belly. Your [pc.cumNoun] is leaking out of her around your shaft, warm and slow, and she reaches down to feel it with two curious fingers. " + say("Huh. So that’s what that’s like from this end,") + " she says, studying the mess on her fingertips. Then she wipes it on your " + (taur ? "flank" : "chest") + " with a smug little smile. Some things about Syri will never change.");
        out("\n\nWhen you finally pull out, she flops back with a satisfied sigh and pats her dripping crotch. " + say("Ten out of ten. Would get fucked again.") + " She drags you down next to her, her tail curling over your " + legs() + "." + cuddle());
        sexEnd(40);
    }

    // She Rides You (after her first time; not for taurs)
    function rideYou() {
        var pc = PC(), s = S(), x = fitIdx(), naga = isNaga();
        if (x < 0) x = 0;
        sexHead();
        out("You lie back on the bed and tell Syri that tonight, she’s driving. " + say("Oh, I am <i>so</i> driving,") + " she says, climbing on top of you and straddling your " + (naga ? "coils" : "[pc.hips]") + ". Her cock bobs over your [pc.belly], stiff and drooling, and her " + (hell() ? "heavy, muscled" : "toned") + " thighs squeeze your sides. She looks down at you like a pilot looking over a new ship, very pleased with herself.");
        out("\n\nShe doesn’t rush it. Syri leans down and kisses you, slow and lazy, grinding her slick pussy along the underside of your [pc.cock " + x + "] without letting you in, her own cock dragging hot and heavy across your [pc.belly]. Every time you buck up toward her, she lifts away and laughs into your mouth. " + say("Patience, Steele. My ride, my rules."));
        out("\n\nShe reaches back, wraps her fingers around your [pc.cock " + x + "] and holds it steady, rubbing your [pc.cockHead " + x + "] back and forth through her wet lips just to watch your face. Then she sinks down, slow and deliberate, until she’s sitting all the way down on you with a long, contented groan. " + say("Mmmm. There we go. Perfect fit."));
        out("\n\nSyri rides you at her own pace: slow, rolling grinds at first, her hips rocking back and forth with your cock buried in her, then faster, bouncing in your lap until her " + (hell() ? "huge tits" : "breasts") + " jiggle and her balls slap against your [pc.belly]. Her cock bobs in front of you with every bounce, slinging pre across your chest. " + say("Look at you,") + " she grins down at you, panting. " + say("All mine. Hands on my hips, Steele. And don’t you dare touch my dick. I wanna cum from this.") + " You do as you’re told.");
        out("\n\nThen she leans back, braces her hands on your " + (naga ? "coils" : "[pc.thighs]") + " behind her and grinds down in tight little circles, putting on a show. She’s clenching around you hard enough to make you see stars, and her lips are stretched pink and glistening around your shaft every time she lifts. " + say("Fuck, look at that,") + " she breathes, staring down at where you’re joined. " + say("That’s <i>mine</i>. I did that. Best decision ever."));
        out("\n\nYou let your hands wander, since she only banned the one thing. You slide them up her sides and over her ribs, cup her " + (hell() ? "heavy, swaying tits" : "bouncing breasts") + " and roll her nipples until she squeaks. You trail your fingers down her toned stomach, through the fur and the slick of her own pre, and stop just short of her cock, which twitches toward your hand like it’s begging. " + say("Don’t,") + " Syri warns, grinning and breathless. " + say("Don’t you dare. I can feel you thinking about it."));
        out("\n\nShe picks up the pace again, harder now, slamming herself down on you hard enough to drive the air out of you both. Her claws dig into your chest for balance and her tail lashes behind her, thumping against your " + (naga ? "coils" : "[pc.legOrLegs]") + " with every bounce. Her pussy is soaking, so wet you can hear every stroke, and her juices run down your shaft and pool at the base. " + say("Close,") + " she pants. " + say("So close. Don’t you move, Steele. I’m doing this.") + " She leans down and kisses you hard, all teeth, without slowing down at all.");
        out("\n\nShe gets there fast. Her rhythm stutters, she grinds down hard and holds there, and her pussy squeezes you in long, rippling waves while her knot puffs up and her cock blasts thick ropes of cum all over your chest and face, completely untouched. It’s too much: you grab her hips, thrust up into her, and cum hard, pumping her full of your [pc.cumNoun] while she shudders and whines on top of you. Her ears pin back and her eyes roll up, and for a few seconds she’s not saying anything at all.");
        P(function () { pc.orgasm(); });
        P(function () { s.orgasm(); });
        P(function () { pc.applyCumSoaked(); });
        bump("FUCKED_SYRI_COUNT");
        F().TN_SYRI_PUSSY_SEX = (F().TN_SYRI_PUSSY_SEX || 0) + 1;
        out("\n\nFor a long moment she just sits there on top of you, shaking through the aftershocks, her knot slowly going down and her pussy still twitching around you. She rolls her hips once more, lazily, just to hear you groan, and grins. Cum is dripping off your chin and pooling in the hollow of your throat, and she admires her work with open satisfaction. " + say("Look at you. Painted,") + " she says, and traces a line through the mess on your chest with one claw.");
        out("\n\nSyri collapses forward onto your chest, right into her own mess, and doesn’t seem to care in the slightest. " + say("Oops,") + " she giggles, licking a streak of her cum off your cheek. " + say("Friendly fire.") + " She stays right where she is, with you still inside her, and wraps her tail around your " + legs() + "." + cuddle());
        sexEnd(40);
    }

    // Scissor (Steele with a pussy; not for taurs)
    function scissor() {
        var pc = PC(), s = S(), naga = isNaga();
        sexHead();
        out("You pull Syri down onto the bed with you, kissing her, and tell her you want to feel her new pussy against yours. Her ears perk right up. " + say("Oh, okay, <i>that’s</i> a fun idea. Hang on, gotta, uh... move some stuff out of the way.") + " She grabs her balls and her half-hard cock and hauls them up onto her belly, giggling.");
        if (naga) out("\n\nIt takes a little shuffling with your long tail, but soon she’s straddling your coils, one leg hooked over you, and her pussy is pressed flush against yours. She wriggles around until she finds the spot where your scales part, then sighs happily. " + say("Okay. Snake scissoring. Pretty sure I’m the first ausar to ever try this,") + " she says. You’re fairly sure she’s wrong, and you let her keep the record anyway.");
        else out("\n\nIt takes a little shuffling, a few elbows in the wrong places and one knee to the ribs (" + say("Sorry! Sorry.") + "), but soon your legs are scissored together and her pussy is pressed flush against your [pc.cunt]. You hook one of her thighs over your hip and she hooks one of yours over hers, and the two of you are locked together. " + say("This is way more complicated than the vids make it look,") + " she grumbles. Then she shifts her weight and you both gasp, and she stops complaining.");
        out("\n\nFor a second neither of you moves. Syri looks down at where you’re pressed together, then up at you, and bites her lip. " + say("Huh. Okay. That’s... a lot of wet,") + " she says, and then giggles at herself. She reaches down and spreads her lips with two fingers so you can feel every bit of her, hot and slippery and pulsing against your [pc.clit].");
        out("\n\nThe first slow grind makes you both gasp. She’s hot and slick, and her little clit rubs right against yours. Syri starts to rock her hips, and you rock back, and soon you’ve found a rhythm, your wet lips sliding together, your juices mixing and running down your thighs. Her cock lies hard across her stomach, twitching and drooling pre into her fur with every grind. " + say("Fuck, this is so <i>weird</i>,") + " she moans. " + say("Weird good. Real good. Don’t stop."));
        out("\n\nYou both take it slow for a while, learning the angles. A little tilt of her hips drags her clit right over yours and makes you both hiss; a slow roll the other way slides your lips together until you can feel her pulse through them. Syri keeps looking down at where you’re joined, mesmerized, watching your juices smear together across her fur and your [pc.skinFurScales]. " + say("We’re making such a mess,") + " she says, sounding thrilled about it. Her hand finds yours on the sheets and squeezes.");
        out("\n\nYou find the angle that makes her whimper and stay on it. Syri’s hand slides along your " + (naga ? "tail" : "[pc.leg]") + " and squeezes, and you reach up and roll one of her nipples between your fingers until she’s arching into it. Her balls bounce against her belly with every roll of her hips, and her cock is leaking so much it pools in her navel. " + say("Don’t you dare touch it,") + " she warns you, panting. " + say("I wanna cum from your pussy. Just yours."));
        out("\n\nYou both start to lose the rhythm the closer you get. Syri’s grinding turns to short, jerky bucks, and you’re pushing back just as hard, chasing the friction. Her breath comes in high, needy little whines, and you can feel her clit throbbing against yours. Your [pc.cunt] is aching and slick and clenching on nothing, and every slide of her against you sends sparks up your spine. " + say("Together,") + " she gasps. " + say("C’mon, Steele, together.") + "");
        out("\n\nYou both grind harder and faster, until the bed’s shaking and she’s got a fistful of your " + (naga ? "tail" : "[pc.leg]") + " for leverage. You cum first, pussy spasming against hers, and Syri follows right after with a howl, her new pussy fluttering against yours while her knot swells and her cock sprays cum across her chest and up onto your " + (naga ? "scales" : "[pc.legOrLegs]") + ". Her toes curl and her tail goes rigid. The two of you shudder against each other through it, gasping, until the last wave rolls through.");
        P(function () { pc.orgasm(); });
        P(function () { s.orgasm(); });
        out("\n\nYou keep grinding lazily against each other until the last shivers fade, slick and sticky and laughing every time one of you twitches. Syri doesn’t let go of your " + (naga ? "tail" : "[pc.leg]") + " the whole time. Her cum is drying in her fur and on your " + (naga ? "scales" : "[pc.skinFurScales]") + ", and neither of you cares. Eventually she untangles herself with a lot of grunting and one more accidental knee.");
        out("\n\nAfterwards, she crawls up beside you, still twitching, and flops into your arms. " + say("Okay, that’s going on the list,") + " she mumbles. " + say("The good list.") + " She noses into your neck and sighs, warm and content." + cuddle());
        sexEnd(35);
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var f = F(), state;
        if (!S()) state = "No game loaded.";
        else if (on()) state = "Syri has a pussy right now (fitted " + (f.TN_SYRI_PUSSY_TIMES || 1) + " time" + ((f.TN_SYRI_PUSSY_TIMES || 1) === 1 ? "" : "s") + "). Her Pussy in her menu has Go Back? to remove it." +
            (healed() ? " Her sex menu has Eat Her Out, " + (virgin() ? "Her First Time" : "Fuck Her Pussy, She Rides You") + " and Scissor." : " Her sex scenes unlock tomorrow (doctor’s orders).");
        else if (hasVagina()) state = "Syri already has a pussy from something else, so this mod stays out of it.";
        else if (lover()) state = "Syri's your lover: ask her with A Pussy? (Talk on your ship or at the Freezer, or her menu at Burt's).";
        else state = "Shows up once Syri is your lover (after her quest, tell her you love her too in the Love? talk).";
        return "Once Syri is your lover, Steele can talk to her about getting a pussy as well as her cock. She says no at first; talk her round and Steele BioMed fits one (no heat, no pups), and she can have it taken out again. From the next day, her sex menus get new scenes for it." +
            "\n\n<b>Now</b>\n" + state +
            "\n\nRemove this mod only after Go Back?: her body change is saved in your save.";
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Once Syri is your lover, talk her round to getting a pussy as well as her cock, with sex scenes for it (and taking it out again).",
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

    window.tnSyriPussy = {
        on: on,
        crewTalk: crewTalk,
        freezerTalk: freezerTalk,
        burtsSlot: burtsSlot,
        burtsCrotch: burtsCrotch,
        crewSex: crewSex,
        burtsSex: burtsSex,
        // for testing from the console
        _grow: grow,
        _remove: removeIt,
        _ask: askFirst,
        _reveal: reveal,
        _page: pageHtml,
        _eat: eatHerOut,
        _first: firstTime,
        _fuck: fuckHer,
        _ride: rideYou,
        _scissor: scissor
    };
})();
