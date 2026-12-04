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
   - The talk: she bristles ("the dick's mine"), Steele says as well as, not instead of, and
     she explains what she didn't miss. If you gave her the Cunt Sleeve, she admits it stuck
     with her. Then she asks if you really want it:
       If You Want It: you leave it her call; she decides she wants it.
         Book It: Steele BioMed fits it (a few hours), then the reveal.
         Not Yet: she can sleep on it; ask again any time.
       Forget I Asked: no harm done; ask again any time.
   - After: her Appearance (crew, Burt's and the Freezer) describes her pussy behind her balls.
     The same button reads "Her Pussy": How Is It? (a short chat) or Go Back? (she has it
     taken out again, and the button goes back to "A Pussy?").
   - Nothing in the game's own scenes checks whether Syri has a vagina, so they play as usual
     (they just don't mention it). This mod adds no new sex scene.
   - Flags (saved in your save): TN_SYRI_PUSSY (1 = she has it from this mod),
     TN_SYRI_PUSSY_ASKED (1 = you've talked about it), TN_SYRI_PUSSY_TIMES (times fitted),
     TN_SYRI_PUSSY_BODY (her old vagina-related numbers, for Go Back?).
   - Turned off (Android switch): "A Pussy?" goes away. If she already has one, she keeps it,
     her Appearance still mentions it, and Her Pussy (with Go Back?) stays, so nothing breaks.
     Remove the mod only after Go Back?: her body change is in your save.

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
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var f = F(), state;
        if (!S()) state = "No game loaded.";
        else if (on()) state = "Syri has a pussy right now (fitted " + (f.TN_SYRI_PUSSY_TIMES || 1) + " time" + ((f.TN_SYRI_PUSSY_TIMES || 1) === 1 ? "" : "s") + "). Her Pussy in her menu has Go Back? to remove it.";
        else if (hasVagina()) state = "Syri already has a pussy from something else, so this mod stays out of it.";
        else if (lover()) state = "Syri's your lover: ask her with A Pussy? (Talk on your ship or at the Freezer, or her menu at Burt's).";
        else state = "Shows up once Syri is your lover (after her quest, tell her you love her too in the Love? talk).";
        return "Once Syri is your lover, Steele can talk to her about getting a pussy as well as her cock. She decides for herself; if she says yes, Steele BioMed fits one (no heat, no pups), and she can have it taken out again." +
            "\n\n<b>Now</b>\n" + state +
            "\n\nRemove this mod only after Go Back?: her body change is saved in your save.";
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Once Syri is your lover, talk to her about getting a pussy as well as her cock (and taking it out again).",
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
        // for testing from the console
        _grow: grow,
        _remove: removeIt,
        _ask: askFirst,
        _reveal: reveal,
        _page: pageHtml
    };
})();
