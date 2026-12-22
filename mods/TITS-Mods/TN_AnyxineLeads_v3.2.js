/* TN Steele Leads (Anyxine) for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   v3.2: "Double Dick" (slot 5) in the Take Charge office menu, for Steeles with two or more
   cocks. Needs TN_MultiDick_v3.2.js; without it the button just doesn't show.
   A dominant-Steele version of each of Anyxine's scenes. The originals all stay; every
   new version is an extra button beside the one it mirrors.

   - Sauna (first time): "Take Charge" beside Go Further / Stay Chaste.
   - Her question afterwards ("I guess I'm trying to ask if you liked it?"): "Yes, Switch"
     beside Yes / No. It unlocks Sex like Yes does, and she knows you'll take turns.
   - Office menu: "Take Charge" (slot 6) once Sex is unlocked. Pick one of:
       Desk Duty, Oil Her Down, Over the Desk (needs a cock), In Her Chair (On the Rug for
       taurs), Against the Glass (after you've been on a date), Double Dick (2+ cocks).
   - Kaede threesome: "You Lead" beside Introduce / Sure.
   - Her sweaty after-workout visit: "Take Charge" beside Next.
   - Milking (when you're full and she's in the mood): a choice first, Let Her or Take Charge.
   - A.I. Cores reward: "Claim It" beside Alt.Reward. It still hands over the cores.
   - Dinner date, Wait For Her Kiss: "Pin Her" beside Suck & Stroke / Footjob.
   - Her place: "Have Her Kneel" beside Blow Her / Just Chill.
   - Kiss Her > Prone Bone / Cowgirl Her are already Steele-led in the base game.
   Every scene keeps the original's flags and cooldowns, so nothing else in her content changes.
   Toggle: Options > Android Mods > "Steele Leads (Anyxine)". Off, the extra buttons go away.
   Flags: TN_ANYX_LED (count of led scenes), TN_ANYX_SWITCH (picked Yes, Switch),
   TN_ANYX_LED_SAUNA, TN_ANYX_GLASS, TN_ANYX_DD (count of Double Dick scenes).
*/
(function () {
    "use strict";
    if (window.tnAnyx) return;

    var MOD_ID = "tn-anyxine-leads";
    var NAME = "Steele Leads (Anyxine)";

    function active() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function dbg(msg) {
        try { console.info("[TN] [Anyxine Leads] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Anyxine Leads] " + msg); } catch (e) {}
    }
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }

    // ---------------------------------------------------------------------------
    // Small helpers
    // ---------------------------------------------------------------------------
    function o(t) { output(t); }
    function p(t) { output("\n\n" + t); }
    function cousin() { return P(function () { return typeof window.anyxineCousin === "function" && window.anyxineCousin(); }, false); }
    function pet() { return cousin() ? "cousin" : "Steele"; }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function hasGen() { return P(function () { return pc.hasGenitals(); }, false); }
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function lactating() { return P(function () { return pc.isLactating(); }, false); }
    function ci() {
        var i = P(function () { return pc.cockThatFits(anyxine.vaginalCapacity(0)); }, -1);
        if (i < 0) i = P(function () { return pc.smallestCockIndex(); }, 0);
        return i;
    }
    function ck(i) { return "[pc.cock " + i + "]"; }
    function head(nude) { anyxine.header(nude ? !0 : undefined); author("Neston"); }
    function leave() {
        if (typeof window.tnAnyxLeave === "function") return window.tnAnyxLeave();
        moveToRoom(getCurrentRoom().north, !0);
    }
    function greet() {
        if (typeof window.tnAnyxGreet === "function") return window.tnAnyxGreet();
        mainGameMenu();
    }
    function northOut() { moveToRoom(getCurrentRoom().north, !0); }
    function next(fn) { clearMenu(); addButton(0, "Next", fn); }
    function led() { IncrementFlag("TN_ANYX_LED"); }
    function officeDone() { flags.ANYXINE_SEX_TS = GetGameTimestamp(); anyxine.fucked(1); led(); }
    function heOrgasm() { P(function () { anyxine.orgasm(); return true; }, false); }
    function takeHer() {
        // Steele's cock goes into Anyx: the same bookkeeping the base game uses.
        if (hasCock()) P(function () { anyxine.loadInCunt(pc, 0); return true; }, false);
    }
    function takeFromHer(anal) {
        if (!anal && hasVag()) {
            P(function () { pc.cuntChange(0, anyxine.cockVolume(0)); return true; }, false);
            P(function () { pc.loadInCunt(anyxine, 0); return true; }, false);
        } else {
            P(function () { pc.buttChange(anyxine.cockVolume(0)); return true; }, false);
            P(function () { pc.loadInAss(anyxine); return true; }, false);
        }
    }

    // ---------------------------------------------------------------------------
    // Office: the Take Charge picker
    // ---------------------------------------------------------------------------
    function officeButton(idx) {
        if (!active() || flags.ANYXINE_LEWD_TOGGLE !== 2) return;
        addButton(idx, "Take Charge", officeMenu, "Take Charge", "She always gets to call the shots in here. Not this time: you lead, and the big lizard follows.");
    }

    function officeMenu() {
        clearOutput();
        head();
        if (!flags.TN_ANYX_LED) {
            o("You push your chair back and stand, but instead of heading for the door, you round the corner of her desk. Anyx’s fingers slow on her holo-keyboard. She glances up at you, then at the hand you’ve just planted on the armrest of her chair, and one dark brow climbs.");
            p("<i>“Can I help you, Steele?”</i>");
            p("<i>“Yeah,”</i> you tell her, leaning in until those starry blue eyes have nowhere else to go. <i>“You always get to call the shots in here. Today you don’t.”</i>");
            p("For a long moment she just looks at you, cold-blooded and perfectly still. Then her tail slides slowly around your [pc.leg], and the smirk tugging at her dark lips can’t hide how fast she’s breathing. <i>“...Is that right. Stars. And here I thought I had the corner office.”</i>");
            p("<i>“Say no and we go back to the usual,”</i> you tell her. <i>“Say stop at any point and I stop. Otherwise, you do what I tell you.”</i>");
            p("<i>“You’re serious.”</i> She swallows. The chitin along her ears is flickering yellow. <i>“...Okay. Yeah. Don’t you dare go easy on me now, " + pet() + ".”</i> She reaches over without looking and taps the button that tints the windows black.");
        } else {
            o("You come around the desk again, and this time Anyx doesn’t even pretend to keep typing. She leans back in her chair, tail already curling around your [pc.leg], and taps the window tint without being asked.");
            p("<i>“That look again,”</i> she mutters, cheeks flushing a darker purple. <i>“Fine. What’s it gonna be, boss?”</i>");
        }
        processTime(2);
        clearMenu();
        if (hasGen()) addButton(0, "Desk Duty", deskDuty, "Desk Duty", "Take her chair and her reports, and put the director under her own desk.");
        else addDisabledButton(0, "Desk Duty", "Desk Duty", "You need genitals for her to work on.");
        addButton(1, "Oil Her Down", oilHerDown, "Oil Her Down", "Get the oil out of her drawer, put her hands flat on the desk, and make her wait for every inch of it.");
        if (hasCock()) addButton(2, "Over the Desk", overTheDesk, "Over the Desk", "Bend the director over her own desk and fuck her.");
        else addDisabledButton(2, "Over the Desk", "Over the Desk", "You need a cock for this.");
        if (taur()) addButton(3, "On the Rug", inHerChair, "On the Rug", "Put her on her back on that plush office rug and lower yourself onto her cock at your own pace.");
        else addButton(3, "In Her Chair", inHerChair, "In Her Chair", "Pin her in her big chair, tie her wrists with her own jacket and ride her at your pace, not hers.");
        if (flags.ANYXINE_DATE_TS) addButton(4, "Against Glass", againstTheGlass, "Against the Glass", "Pin her against her office window, right above the station.");
        else addDisabledButton(4, "Against Glass", "Against the Glass", "Take her out on a date first.");
        P(function () {
            if (window.tnMultiDick) window.tnMultiDick.offer(5, "Double Dick", doubleDick, "Bend her over the desk and take her pussy and her ass at the same time.");
            return true;
        }, false);
        addButton(14, "Back", greet, "Back", "Maybe another time.");
    }

    // Desk Duty: the mirror of her under-the-desk scene.
    function deskDuty() {
        clearOutput();
        head(true);
        o("You take Anyx by the collar of her bomber jacket and ease her up out of her chair. She lets you, eyes wide, and lets you sit down in it in her place. It’s still warm. Mostly. You pull the holo-display around to face you and scroll through the quarterly reports she was working on like you own the place. Someday you will.");
        p("<i>“What-”</i>");
        p("You point under the desk. <i>“Down.”</i>");
        p("Anyx stares at you. Then, with a muttered <i>“god damn,”</i> six and a half feet of corporate director folds herself onto her knees and crawls into the gap beneath her own desk. Her tail is still sticking out the back, swishing hard enough to thump the carpet.");
        if (hasCock()) {
            p("Her clawed fingers make quick work of your [pc.gear], and then you feel her cold breath on your [pc.cock]. She hesitates, waiting, and you realize she’s waiting for permission. You let her wait a little longer, flicking to the next page of the report. <i>“Go on.”</i>");
            p("Her dark blue lips close around your [pc.cockHead], and she gets to work.");
            p("You read her numbers out loud while she sucks. Every time her pace picks up you tap her on the head, and every time she slows back down you tell her what a good job she’s doing. She whines around your cock at that. By the third page she’s drooling down your shaft and you can hear the wet slap of her tail beating the floor.");
        } else {
            p("Her clawed fingers make quick work of your [pc.gear], and then you feel her cold breath on the inside of your thighs. She hesitates, waiting, and you realize she’s waiting for permission. You let her wait a little longer, flicking to the next page of the report. <i>“Go on.”</i>");
            p("Her long tongue slides up your [pc.vagina] in one slow stroke, and she gets to work.");
            p("You read her numbers out loud while she eats you out. Every time she gets greedy you tap her on the head, and every time she slows back down you tell her what a good job she’s doing. She whines into your pussy at that. By the third page your [pc.girlCum] is all over her chin and you can hear the wet slap of her tail beating the floor.");
        }
        p("Then the desk chimes. <i>“Director? The board’s asking about the Tove contract.”</i> Kyris.");
        p("Anyx freezes. You reach over and tap the intercom. <i>“The director’s busy,”</i> you tell her secretary, as calm as you can manage with your [pc.cockOrVag] buried in Anyxine’s face. <i>“Take a message.”</i>");
        p("<i>“...Of course, Captain Steele.”</i>");
        p("Under the desk, Anyx makes a noise like a kettle. Her hand has crept down to her bulging jumpsuit. You nudge it away with your [pc.foot]. <i>“Not yet. You don’t touch that until I say so.”</i>");
        processTime(25);
        pc.changeLust(30);
        next(deskDuty2);
    }
    function deskDuty2() {
        clearOutput();
        head(true);
        o("She takes that rule badly and obeys it perfectly. She works you with everything she’s got, determined to make you break first, and the knowledge that you’ve got the most powerful woman on Uveto Station shaking on her knees under her own desk does the rest. You grab a fistful of her wine-dark hair and hold her right where you want her as you cum, ");
        if (hasCock()) output("pumping thick ropes of [pc.cum] down her throat. She swallows every drop and keeps sucking, gently, until you push her off.");
        else output("grinding your [pc.vagina] against her lips. She laps up every drop and keeps licking, gently, until you push her off.");
        p("When you look down, her jumpsuit is tented so hard the zipper is straining, and there’s a dark wet patch at the tip. She’s panting. She hasn’t touched herself once.");
        p("<i>“Ask,”</i> you tell her.");
        p("<i>“Stars, you’re-”</i> She catches herself. Her eyes drop. <i>“...Please, [pc.name]. Can I cum? Please?”</i>");
        p("<i>“Good girl.”</i> You slide your [pc.foot] down to the swell of her bulge and press. <i>“Go ahead.”</i>");
        p("She barely gets her zipper down. Her tapered dragon cock springs free, knot already swelling, and three strokes later she’s cumming all over her own carpet with her forehead pressed to your knee, grunting your name between curses.");
        p("Afterwards, you haul her up into the chair with you, which is a feat with a woman her size, and let her slump against your shoulder. She’s cold. She’s always cold. You wrap your arms around her anyway.");
        p("<i>“You’re going to get me fired,”</i> she mumbles into your neck. <i>“By </i>you<i>. Eventually.”</i> Her tail squeezes your leg. <i>“...Do it again sometime.”</i>");
        processTime(15);
        pc.orgasm();
        heOrgasm();
        if (hasCock()) P(function () { anyxine.loadInMouth(pc); return true; }, false);
        officeDone();
        next(leave);
    }

    // Oil Her Down: the mirror of her oil-massage scene.
    function oilHerDown() {
        clearOutput();
        head(true);
        o("You know where she keeps it: the little bottle of scented oil in the second drawer. You set it on the desk between you with a clink, and Anyx’s eyes go straight to it.");
        p("<i>“Strip,”</i> you tell her. <i>“Then hands on the desk. Flat. They don’t move.”</i>");
        p("<i>“Bossy,”</i> she breathes, but the jacket hits the floor before you’ve finished talking. The jumpsuit follows, peeled down over her chitin-plated shoulders, her heavy F-cups with their gold rings, the tassel in her navel, and then her cock flops free, already half-hard and bobbing over her fist-sized balls. She plants her scaly hands on the desk and looks at you over her shoulder. <i>“Like this, boss?”</i>");
        p("<i>“Like that.”</i>");
        p("You take your time. You warm the oil between your palms and work it into her shoulders, down the knots in her back, along the thick base of her tail until it curls in pleasure. You rub it into the soft scales of her ass and the backs of her thighs. Every time she shifts, you stop. Every time she holds still, you keep going.");
        p("By the time your hands finally slide around to her front, her cock is rock hard and dripping onto the edge of her desk. You cup her oiled breasts, tug on her nipple rings, and she groans out loud. You trail your slick fingers down her belly, past her tassel, and wrap them around her shaft. One slow pull, root to tapered tip. She shudders all over.");
        p("<i>“Hands,”</i> you remind her, when they start to lift.");
        p("<i>“Fuck. Fuck, okay.”</i> They go flat again.");
        p("You edge her. Long, slick strokes, squeezing her swelling knot, slipping two fingers back into her dark, many-clitted pussy and rolling them until her hips jerk. You stop every time her balls start to draw up. She’s swearing steadily by the third time, and by the fourth she’s begging, which is something you’re not sure anyone else alive has heard.");
        processTime(25);
        pc.changeLust(30);
        next(oilHerDown2);
    }
    function oilHerDown2() {
        clearOutput();
        head(true);
        o("<i>“Turn around,”</i> you tell her. <i>“Lie back.”</i>");
        p("She sprawls across her desk on her back, scattering a stack of very important looking dataslates, oiled up and gleaming in the low light with her cock throbbing on her belly. ");
        if (hasCock()) {
            output("You climb up after her, straddle her stomach and lay your [pc.cock] in the slick valley between her breasts. <i>“Hold them together.”</i> She does, and you fuck her tits nice and slow, her nipple rings clinking every time your hips meet her chest. She watches your [pc.cockHead] slide up toward her chin with her mouth open, and when you cum, you cum right across her face and those dark lips, [pc.cum] glistening against her ashen skin.");
        } else if (hasVag()) {
            output("You climb up after her and settle your knees on either side of her head. <i>“Tongue out.”</i> She does, and you lower your [pc.vagina] right onto it, riding her face at your own easy pace while your oily hand keeps working her cock. She licks you like she’s starving, and when you cum, you cum right on her mouth, [pc.girlCum] running down her chin.");
        } else {
            output("You climb up after her and straddle her stomach, keeping her pinned under your weight while both your oily hands work her cock in long, slow pulls. She stares up at you, mouth open, and you let her see exactly how much you’re enjoying this.");
        }
        p("Then you reach back, wrap your fist around her knot and squeeze. <i>“Now you can.”</i>");
        p("She doesn’t need telling twice. Anyx arches off the desk with a strangled cry and cums all over her own belly and breasts, jet after jet, her tail thrashing so hard it sends her chair rolling into the wall. You milk her knot through all of it.");
        p("When she can talk again, she lifts her head and looks at the mess she’s made of herself, and her desk, and the quarterly reports. <i>“...You’re cleaning that,”</i> she croaks.");
        p("<i>“Am I?”</i>");
        p("A long pause. <i>“...I’m cleaning that,”</i> she sighs, and then pulls you down into a kiss anyway.");
        processTime(20);
        if (hasGen()) pc.orgasm();
        heOrgasm();
        officeDone();
        next(leave);
    }

    // Over the Desk: the mirror of her bent-over-the-desk scenes.
    function overTheDesk() {
        var i = ci();
        clearOutput();
        head(true);
        o("You take Anyx by the wrist, pull her up out of her chair and turn her around. One hand at the small of her back is all it takes to bend her over her own desk; she goes down willingly, palms flat beside her terminal, the chitin on her forearms glowing yellow.");
        p("<i>“Tell me you want it,”</i> you say, yanking her jumpsuit down over the thick curve of her ass.");
        p("<i>“I want it, you menace,”</i> she hisses back. <i>“Stars. Stop </i>talking<i>.”</i>");
        p("You lift her tail out of the way, and it wraps itself around your waist like it’s been waiting for this all day. Below it, her dark blue pussy is already wet and swollen, those thick lips parted, and her cock is hanging hard and heavy between her legs over her swaying balls.");
        if (taur()) p("You rear up and plant your forelegs on the desk on either side of her, caging her in under your bulk, and line your " + ck(i) + " up with her cunt.");
        else p("You grab a fistful of her wine-dark hair, pull her head back just enough to hear her gasp, and line your " + ck(i) + " up with her cunt.");
        p("Then you push in.");
        p("She’s tight and slick and there’s more to her than any normal pussy, a ladder of little clits inside that ripple along your shaft as you sink in. Anyx groans and tries to rock back onto you. You hold her still and set the pace yourself: slow, deep, the desk creaking under her every time you bottom out.");
        p("Then you reach under her and wrap your hand around her cock.");
        processTime(15);
        pc.changeLust(30);
        next(overTheDesk2);
    }
    function overTheDesk2() {
        var i = ci();
        clearOutput();
        head(true);
        o("Anyx falls apart. You stroke her in time with your thrusts, thumb circling the tapered tip on every stroke and dragging down to squeeze her swelling knot, and she can’t decide whether to push back onto your " + ck(i) + " or forward into your fist. You decide for her. Faster now, harder, the slap of your [pc.hips] against her ass filling the office.");
        p("<i>“Don’t you cum yet,”</i> you tell her.");
        p("<i>“Then stop </i>doing<i> that,”</i> she wails, but she holds on, shaking, claws gouging her expensive desk.");
        p("You hold her right on the edge until you can’t hold yourself anymore, and then you bury your " + ck(i) + " in her to the hilt, squeeze her knot and tell her she can. She cums with a roar she muffles into her forearm, cock pulsing in your hand, painting the front of her desk and half a stack of reports, her pussy clenching and milking you as you flood her with [pc.cum].");
        p("You stay draped over her back for a while, both of you breathing hard. Eventually her tail loosens from around your waist and pats your [pc.butt].");
        p("<i>“So,”</i> she rasps. <i>“That’s what it’s like on the other side of the desk.”</i> She turns her head enough to show you a crooked, dazed grin. <i>“...Not bad, Steele. Not bad at all.”</i>");
        processTime(20);
        pc.orgasm();
        heOrgasm();
        takeHer();
        officeDone();
        next(leave);
    }

    // Double Dick (v3.2): her pussy and her ass at once, over her own desk.
    var DD = null;
    function doubleDick() {
        var MD = window.tnMultiDick;
        DD = MD.pick(P(function () { return anyxine.vaginalCapacity(0); }, 500), P(function () { return anyxine.analCapacity(); }, 400));
        var a = DD.a, b = DD.b, extra = MD.extraCount(DD), first = !flags.TN_ANYX_DD;
        clearOutput();
        head(true);
        if (first) {
            o("Anyx’s eyes drop to your crotch the second your [pc.gear] comes off, and stay there. You watch her count. Then count again.");
            p("<i>“" + (MD.n() > 2 ? "Okay, that’s " + MD.word(MD.n()) + ". That’s not fair." : "Okay, there’s two. Of course there’s two.") + "”</i> She swallows. <i>“And you want to use " + (MD.n() > 2 ? "more than one" : "both of them") + " on me, don’t you, " + pet() + ".”</i>");
            p("<i>“At the same time,”</i> you tell her.");
            p("The chitin along her ears flares bright yellow. <i>“...You menace,”</i> she breathes, and reaches for the clasp of her jumpsuit herself.");
        } else {
            o("Anyx sees your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " and her tail starts lashing before you’ve said a word. <i>“Both again?”</i> She’s already out of her chair. <i>“Stars. Fine. Desk?”</i>");
            p("<i>“Desk,”</i> you agree.");
        }
        p("You turn her around and bend her over her own desk, palms flat beside her terminal, and peel the jumpsuit down over the thick curve of her ass. Her tail wraps around your waist on its own and hauls you closer. Below it, her dark blue pussy is swollen and dripping, and higher up the tight, ashen ring of her ass twitches when you run your thumb over it. Her own cock hangs hard and heavy between her legs, knot already starting to fill.");
        p("You reach into her drawer for the oil and slick up your " + MD.ck(b) + " while she watches you over her shoulder, panting.");
        if (taur()) p("Then you rear up and plant your forelegs on the desk on either side of her, caging her under your bulk, and it takes some shifting to line up both: your " + MD.ck(a) + " to her cunt, and your " + MD.ck(b) + " to her ass.");
        else p("Then you grab a fistful of her wine-dark hair, tip her head back, and line up both: your " + MD.ck(a) + " to her cunt, and your " + MD.ck(b) + " to her ass.");
        p("<i>“Steele,”</i> she says, voice gone thin. <i>“Steele, Steele, </i>wait<i>...”</i> You wait. She sucks in a breath. <i>“...Okay. Go.”</i>");
        p("You push in. Her pussy swallows your " + MD.ckh(a) + " like it’s been starving for it, that ladder of little clits rippling along your shaft, but her ass fights you, clenching hard, until all at once it gives and you sink into both of her together. Anyx makes a noise you’ve never heard out of her before, half a roar and half a whimper, and her claws gouge long lines in the desk.");
        if (!DD.fitA || !DD.fitB) p("It’s a lot. It’s more than a lot. You can see her stomach bulging where you’re both in her, and her whole body is shaking. <i>“Don’t you dare stop,”</i> she grits out before you can ask. <i>“I’m not some delicate little flower, you ass.”</i>");
        if (extra) p("That still leaves " + MD.others(DD) + ". You lay " + MD.s(DD, "it", "them") + " along the cleft of her ass, under the base of her tail, and the tail knows exactly what to do: it uncoils from your waist and wraps around " + MD.s(DD, "your spare shaft", "as many as it can reach") + ", squeezing in time with her heartbeat.");
        processTime(15);
        pc.changeLust(40);
        next(doubleDick2);
    }
    function doubleDick2() {
        var MD = window.tnMultiDick, a = DD ? DD.a : 0, extra = DD ? MD.extraCount(DD) : 0;
        var knot = P(function () { return pc.hasKnot(a); }, false);
        clearOutput();
        head(true);
        o("You start slow, because you have to. Pulling back with both at once is a long, dragging slide through two holes that don’t want to let you go, and pushing back in squeezes a groan out of her every single time. Then she starts pushing back to meet you, and slow stops being an option.");
        p("You fuck her into her desk. Her terminal goes over. A stack of reports goes over. Every thrust slams her hips into the edge and her cock swings and slaps against the front panel, leaking all over it. You reach under her and grab it, and Anyx loses whatever composure she had left.");
        p("<i>“Fuck, Steele, I’m gonna, I can’t...”</i>");
        p("<i>“Not yet,”</i> you tell her, and squeeze her knot.");
        p("She holds on. Barely. She holds on, sobbing curses into her forearm, both of her holes clenching and fluttering around you, until you can’t hold on anymore either.");
        if (knot) p("Your knot swells at the base of your " + MD.ck(a) + " and you shove it into her pussy with one last hard thrust. She howls.");
        p("<i>“Now,”</i> you tell her, and bury yourself in her to the hilt.");
        p("Anyx cums so hard her legs give out. Her cock pulses in your fist and paints the front of her desk, her pussy and her ass clamp down on you in hard, rippling waves, and you flood both of them with [pc.cum] at the same time" + (extra ? ", while " + MD.others(DD) + " " + MD.s(DD, "spurts", "spurt") + " all over her tail and the small of her back" : "") + ".");
        p("For a long while neither of you moves. " + (knot ? "You couldn’t pull out if you wanted to. " : "") + "Eventually her tail pats weakly at your [pc.butt].");
        p("<i>“I’m gonna have to replace this desk,”</i> she rasps into the wreckage of her paperwork. <i>“And I’m not gonna be able to sit in a chair for a week.”</i> A crooked, dazed grin. <i>“Worth it. Don’t tell anyone I said that, " + pet() + ".”</i>");
        processTime(25);
        pc.orgasm();
        heOrgasm();
        takeHer();
        P(function () { anyxine.loadInAss(pc); return true; }, false);
        IncrementFlag("TN_ANYX_DD");
        officeDone();
        DD = null;
        next(leave);
    }

    // In Her Chair / On the Rug: the mirror of her riding and taur scenes.
    function inHerChair() {
        var anal = !hasVag();
        clearOutput();
        head(true);
        if (taur()) {
            o("You point at the plush rug in front of her desk. <i>“On your back.”</i>");
            p("Anyx raises an eyebrow, but she gets up, strips out of her jacket and jumpsuit, and lies down where you pointed, all that ashen skin and gold jewelry stretched out on the carpet. Her cock is already standing up off her belly. <i>“Like this?”</i>");
            p("You step over her, forelegs on one side and hindlegs on the other, so that she’s lying right beneath your belly and can’t go anywhere you don’t let her. <i>“Hands on the floor. Hips don’t move. I’m doing this.”</i>");
            p("<i>“Fuck,”</i> she whispers, staring up at you. <i>“...Yes, ma’am.”</i>");
            p("You lower your hindquarters slowly, feeling her out, until the tapered tip of her cock finds your " + (anal ? "[pc.asshole]" : "[pc.vagina]") + ". Then you sink down onto her, inch by thick inch, as slowly as you please. Every time her hips twitch up, you lift off her entirely and wait until she’s still again.");
        } else {
            o("You put a hand on Anyx’s chest and push her back into her big leather chair. Then you pull her bomber jacket off her shoulders, loop one sleeve around each of her wrists and tie them to the armrests.");
            p("She looks down at the knots, then up at you. <i>“You know I could rip right out of these.”</i>");
            p("<i>“Then don’t.”</i>");
            p("Her mouth opens. Closes. Her tail lashes once against the chair leg. <i>“...Yes, ma’am.”</i>");
            p("You unzip her jumpsuit to her navel and keep going, freeing her cock, which slaps up against her belly already hard and drooling. You strip out of your [pc.gear], climb into her lap with your knees on either side of her hips and guide the tapered tip of her cock to your " + (anal ? "[pc.asshole]" : "[pc.vagina]") + ". Then you sink down onto her, inch by thick inch, as slowly as you please. Every time her hips jerk up off the seat, you lift off her entirely and wait until she settles.");
        }
        p("<i>“Steele,”</i> she grits out. <i>“[pc.name]. Come </i>on<i>.”</i>");
        p("<i>“I set the pace,”</i> you remind her, and roll your hips. Just once. She whimpers.");
        processTime(15);
        pc.changeLust(30);
        next(inHerChair2);
    }
    function inHerChair2() {
        var anal = !hasVag();
        clearOutput();
        head(true);
        o("You ride her exactly how you want to: slow, then fast, then slow again, taking her almost to her knot and no further. She can feel it swelling against your " + (anal ? "ass" : "lips") + " every time you come down, and every time you stop just short of it she makes a noise you’ll be remembering for weeks.");
        p("<i>“Please,”</i> she finally gasps. <i>“Please let me knot you. Please, [pc.name].”</i>");
        p("<i>“Good girl,”</i> you tell her, and sit all the way down.");
        p("Her knot pops into you with a thick, stretching ache that has you cumming on the spot, ");
        if (hasCock()) output("your [pc.cock] spurting [pc.cum] up across her breasts, ");
        else if (hasVag()) output("your [pc.vagina] clenching down hard around her, ");
        output("and the feeling of you squeezing her drags Anyx right over the edge with you. She bucks up off the " + (taur() ? "rug" : "seat") + " with a strangled cry, and you feel her cock throb as she pumps load after load of hot dragon cum deep into you.");
        p("You stay locked together a long while, until her knot goes down. " + (taur() ? "When you finally step off her, she just lies there on the rug for a moment, staring at the ceiling." : "When you finally untie her wrists, she doesn’t move them for a moment, just looks at the jacket sleeves hanging off the armrests."));
        p("<i>“You know what the worst part is?”</i> she says. <i>“I’m going to be thinking about that in every board meeting for a month.”</i> Her tail finds your hand and squeezes it. <i>“Thanks, dork.”</i>");
        processTime(25);
        pc.orgasm();
        heOrgasm();
        takeFromHer(anal);
        officeDone();
        next(leave);
    }

    // Against the Glass: the mirror of her standing-against-the-window scene.
    function againstTheGlass() {
        var i = ci();
        clearOutput();
        head(true);
        o("You walk her backwards until her shoulders bump the office window, then spin her around and press her face-first against the glass. It’s tinted, but only just, and through it you can see the whole sweep of the station below: the lobby, the elevator shafts, little people going about their little day.");
        p("<i>“They can’t see in,”</i> Anyx says, a bit breathlessly. Her palms are flat on the glass. <i>“...Mostly.”</i>");
        p("<i>“Do you want me to make it darker?”</i>");
        p("A pause. Her tail curls tight around your [pc.leg]. <i>“...No.”</i>");
        p("You peel her jumpsuit down to her knees and kick her feet apart. Her cock bounces free and presses against the cold glass, and she hisses at the chill and then laughs at herself. You press up against her back and murmur in her ear about all those RhenWorld employees down there, how many of them would give a year’s pay to see the ice-cold director like this.");
        if (hasCock()) {
            p("Then you lift her tail, line up your " + ck(i) + " and take her, right there, standing up against the window. You fuck her hard enough that her breasts squash against the glass with every thrust, nipple rings clicking, her dick grinding against it, and she can’t stop watching the people below.");
        } else {
            p("Then you reach around her, wrap one hand around her cock and slide the other down between her thighs into her slick, clit-lined pussy. You grind against her ass and work her with both hands until her breasts are squashing against the glass, nipple rings clicking, her dick drooling streaks down the window, and she can’t stop watching the people below.");
        }
        p("<i>“Cum for them,”</i> you whisper.");
        p("She does, with a cry she can’t muffle, painting the window in thick white streaks right over the view of her own company’s lobby" + (hasCock() ? ", while you bury yourself in her and fill her with [pc.cum]." : ". You don’t let up until she’s whimpering, then let your own orgasm take you grinding against her."));
        p("Afterwards she leans her forehead against the clean part of the glass, panting. <i>“I am </i>so<i> glad that tint’s one-way,”</i> she says. Then, quieter: <i>“...Mostly.”</i>");
        processTime(30);
        if (hasGen()) pc.orgasm();
        heOrgasm();
        takeHer();
        IncrementFlag("TN_ANYX_GLASS");
        officeDone();
        next(leave);
    }

    // ---------------------------------------------------------------------------
    // The sauna (her first time with Steele)
    // ---------------------------------------------------------------------------
    function saunaButton(idx) {
        if (!active()) return;
        addButton(idx, "Take Charge", sauna, "Take Charge", "She’s hard and flustered and leaning into your hands. Don’t wait for her to make the first move: make it yourself.");
    }
    function sauna() {
        clearOutput();
        head(true);
        o("You set the oil aside, slide your hands up over her shoulders and turn her around on the bench to face you. Anyx blinks at you through the steam. Her towel has given up on hiding anything; her cock is standing straight up, glistening with the oil you’ve rubbed everywhere else.");
        p("<i>“[pc.name]-”</i>");
        p("<i>“I want you,”</i> you tell her plainly. <i>“Right now. I want to make you feel good, and I want you to let me. If you don’t want that, say so, and we pretend this never happened.”</i>");
        p("She stares at you. She’s known you since you were kids, and you can see her trying to fit this version of you into all that history and failing. Her tail curls slowly around your [pc.leg].");
        p("<i>“...Don’t you dare stop,”</i> she whispers.");
        p("So you don’t. You push her back against the hot cedar wall and climb into her lap, and you wrap both oily hands around her cock. She makes a sound like you’ve punched her. You stroke her slowly, root to tip, feeling the thick knot start to swell under your fingers, while you kiss her neck and the cybernetic jack under her ear and the corner of her dark blue mouth.");
        p("She tries to grab you. You catch her wrists and put her hands back on the bench. <i>“Let me.”</i>");
        p("<i>“Since when are you like </i>this<i>?”</i> she gasps.");
        p("<i>“Since now.”</i>");
        processTime(15);
        pc.changeLust(20);
        next(sauna2);
    }
    function sauna2() {
        clearOutput();
        head(true);
        o("You take your time with her. Slow strokes, then fast, then slow again, one hand cupping her heavy balls while the other works her slick shaft. Every time she starts to buck up into your fist, you stop and wait until she’s still. She learns fast. By the end she’s gripping the edge of the bench so hard the wood creaks, panting your name like it’s the only word she remembers.");
        p("When she finally cums, she cums hard, arching off the bench with a cry that echoes off the sauna walls, painting her own chest and your hands with thick, hot ropes.");
        p("You let her catch her breath. Then you stand up in front of her, " + (hasGen() ? "strip off your towel, " : "") + "and nod down. <i>“Your turn.”</i>");
        if (hasCock()) {
            p("Anyx slides off the bench onto her knees without a word, still dazed, and takes your [pc.cock] into her mouth. Her lips are cold even in here. Her tongue is very much not. You hold her by the hair and set the pace, and she lets you, humming happily around you until you spill your [pc.cum] across her tongue.");
        } else if (hasVag()) {
            p("Anyx slides off the bench onto her knees without a word, still dazed, and buries her face between your thighs. Her lips are cold even in here. Her tongue is very much not. You hold her by the hair and grind on her face at your own pace until you cum all over her mouth.");
        } else {
            p("Anyx slides off the bench onto her knees, still dazed, and pulls you into a long, slow kiss instead. That works too.");
        }
        p("Afterwards you both rinse off in the shower stall next door. Anyx is quiet for once, and keeps sneaking looks at you when she thinks you’re not watching.");
        p("<i>“I didn’t know you had that in you, " + pet() + ",”</i> she says finally, tying her hair back. <i>“...Gonna have to think about that one.”</i>");
        processTime(25);
        if (hasGen()) pc.orgasm();
        heOrgasm();
        if (hasCock()) P(function () { anyxine.loadInMouth(pc); return true; }, false);
        P(function () { pc.shower(); return true; }, false);
        flags.ANYXINE_LEWD_TOGGLE = 1;
        flags.TN_ANYX_LED_SAUNA = 1;
        anyxine.fucked(1);
        led();
        next(leave);
    }

    // Her question afterwards: a third answer.
    function yesButton(idx) {
        if (!active()) return;
        addButton(idx, "Yes, Switch", yesSwitch, "Yes, Switch", "Yes, you liked it. And you’d like to be the one calling the shots too, sometimes.");
    }
    function yesSwitch() {
        clearOutput();
        head();
        o("You tell her you liked it. A lot. And then you tell her that you’d like to take turns.");
        p("<i>“Turns,”</i> Anyx repeats. <i>“Like... you. Bossing </i>me<i> around.”</i>");
        p("<i>“Like that.”</i>");
        p("She opens her mouth, and you can see a whole speech about board rooms and bedrooms queued up behind it. Then she closes it again. The chitin on her ears is flickering yellow, and her tail is wrapped around the leg of her chair hard enough to creak.");
        p("<i>“Stars,”</i> she mutters. <i>“...Fine. Yeah. Turns.”</i> She narrows her eyes at you, but the smirk is back. <i>“But I’m not making it easy for you, Steele. You want the wheel, you’ll have to come round this desk and take it.”</i>");
        p("<i>“Deal.”</i>");
        flags.ANYXINE_LEWD_TOGGLE = 2;
        flags.TN_ANYX_SWITCH = 1;
        processTime(4);
        clearMenu();
        addButton(0, "Next", greet);
    }

    // ---------------------------------------------------------------------------
    // Kaede threesome
    // ---------------------------------------------------------------------------
    function kaedeButton(idx, first) {
        if (!active() || !hasGen()) return;
        addButton(idx, "You Lead", function () { kaede3(first); }, "You Lead", "Bring Kaede in, but this time you’re the one giving orders. To both of them.");
    }
    function kaede3(first) {
        var i = ci();
        clearOutput();
        P(function () { showBust(kaede.bustString(), anyxine.bustString()); return true; }, false);
        showName("Kaede & Anyxine");
        author("Neston");
        moveToRoom("UVS H11");
        if (first) {
            o("<i>“Maybe you’d like to say thanks to the director in person?”</i> you offer, and Kaede blushes all the way to her ears before nodding. You lead her past Kyris and into the inner office, where Anyx glances up from her terminal with one dark brow already arching.");
            p("<i>“[pc.name]. You brought a friend.”</i>");
            p("Introductions take about a minute. It takes Anyx about ten seconds after that to work out why you’ve really brought a cute, shy halfbreed pilot up to her office, and she leans back in her chair with a predatory smile. <i>“Well. If this is what I think it is-”</i>");
        } else {
            o("Kaede follows you into the office with her ginger tail wagging, and Anyx is already leaning back in her chair with a predatory smile by the time the door hisses shut. <i>“Well, look who it is. I was hoping-”</i>");
        }
        p("<i>“It is,”</i> you interrupt. <i>“But I’m running it. Both of you do what I say. Either of you wants out, say so and we stop.”</i>");
        p("Anyx’s smile slips into something a lot more flustered. Kaede just squeaks, <i>“Yes, Captain!”</i> and then covers her mouth.");
        p("<i>“...Yeah,”</i> Anyx says after a moment, voice a little husky. <i>“Okay. Your show, boss.”</i> She taps the window tint.");
        p("You put them to work. Kaede goes on her back on the desk, legs spread, jumpsuit around her ankles. Anyx stands at the edge of it, hard and dripping, and doesn’t get to touch her until you say so. You make her wait. You make Kaede ask, and then you make Anyx ask, and only then do you wrap your hand around Anyx’s cock, guide the tapered tip to Kaede’s cute little pussy and say, <i>“Slowly.”</i>");
        p("Kaede howls. Anyx shudders. Neither of them moves faster than you allow.");
        processTime(30);
        pc.changeLust(40);
        next(function () { kaede3b(i); });
    }
    function kaede3b(i) {
        clearOutput();
        P(function () { showBust(kaede.bustString(!0), anyxine.bustString(!0)); return true; }, false);
        showName("Kaede & Anyxine");
        author("Neston");
        if (hasCock()) {
            o("Once Anyx has found a rhythm, you step in behind her, lift her tail out of the way, and push your " + ck(i) + " into her pussy. She goes rigid, sandwiched between the two of you, and lets out a groan that makes Kaede giggle breathlessly beneath her.");
            p("Now you set the pace for both of them. Every thrust you give Anyx drives her deeper into Kaede, and Kaede’s whimpers get higher and higher. Anyx tries to speed up and you grab her hips and stop her dead. <i>“I said slowly.”</i> <i>“Fuck,”</i> she whines, and slows down.");
        } else {
            o("Once Anyx has found a rhythm, you climb up onto the desk and settle your knees on either side of Kaede’s head. <i>“Tongue out, puppy.”</i> She obeys happily, and you sit on her face facing Anyx, so you can watch the director’s expression while you ride the pilot’s mouth.");
            p("Now you set the pace for all three of you. You tell Anyx faster, and she goes faster; you tell her slower, and she slows, and Kaede moans into your [pc.vagina] either way. When Anyx tries to sneak in an extra thrust, you lean over, grab her by the chin and kiss her until she forgets. <i>“I said slowly.”</i> <i>“Fuck,”</i> she whines, and slows down.");
        }
        p("<i>“You two good?”</i> you ask, once you’ve all built up a sweat.");
        p("<i>“So good,”</i> Kaede gasps. Anyx just nods frantically.");
        p("You keep them there as long as you can stand it. Then you tell Anyx she can knot. She slams her hips forward and her knot pops into Kaede, and the pilot cums screaming, and Anyx cums right after her, flooding her with a groan that rattles the windows. That does it for you too: " + (hasCock() ? "you bury yourself in Anyx and fill her with [pc.cum], your hips pinning her into Kaede." : "you grind down on Kaede’s tongue and cum all over her face, holding Anyx’s chin so she can watch."));
        p("It’s a long time before anybody can move. The three of you end up in a heap on the desk, Kaede curled up in Anyx’s arms, still knotted and dazed, Anyx’s tail wrapped around both of you.");
        p("<i>“Remind me,”</i> Anyx croaks eventually, <i>“to never let you anywhere near my board meetings.”</i>");
        p("Kaede giggles. <i>“Thank you, Captain.”</i>");
        processTime(100);
        pc.orgasm();
        P(function () { restHeal(); return true; }, false);
        takeHer();
        anyxine.fucked(1);
        IncrementFlag("ANYXINE_KAEDE_3SUMS");
        pc.createStatusEffect("ANYXINE_KAEDE_3SUM_CD");
        pc.setStatusMinutes("ANYXINE_KAEDE_3SUM_CD", 4320);
        led();
        next(leave);
    }

    // ---------------------------------------------------------------------------
    // Her sweaty after-workout visit
    // ---------------------------------------------------------------------------
    function worshipButton(idx) {
        if (!active() || !hasGen()) return;
        addButton(idx, "Take Charge", worship, "Take Charge", "She wants you on your knees cleaning her up. You have a better idea about who’s going to be doing the cleaning.");
    }
    function worship() {
        clearOutput();
        head(true);
        o("<i>“Not today,”</i> you tell her, and catch her by the chin before she can push you down.");
        p("Anyx blinks. She’s still flushed and glistening from her workout, her hair stuck to her forehead, her jumpsuit unzipped to the navel and that thick musk rolling off her. <i>“Excuse me?”</i>");
        p("<i>“You heard me. Sit.”</i> You push her back into her chair. <i>“Hands behind it. If you want something from me today, you ask for it. Nicely.”</i>");
        p("For a moment you think she’s going to argue. Then her tail curls around the chair leg, her hands go behind her back, and she looks up at you with her chest heaving. <i>“...Okay,”</i> she says hoarsely. <i>“Okay. Yes.”</i>");
        p("You take your time with her. You run your hands over her sweaty, ashen skin, pull her jumpsuit down to her thighs, let her cock spring up hard against her belly, and don’t touch it. Not yet. You trace the yellow lines on her chitin, kiss her salty neck, tug at her nipple rings until she’s squirming. Every time she squirms too much, you stop.");
        p("<i>“Please,”</i> she manages finally. <i>“Please touch me.”</i>");
        p("<i>“You first,”</i> you tell her, and strip out of your [pc.gear].");
        if (hasCock()) {
            p("You step up onto the base of her chair and feed your [pc.cock] between her dark lips. She takes it eagerly, hands still behind her back, and you fuck her mouth slow and deep while she moans around you. You cum down her throat, and she swallows it all like she was dying of thirst.");
        } else {
            p("You climb up onto the armrests and settle your [pc.vagina] right onto her face. She dives in eagerly, hands still behind her back, and you ride her tongue slow and deep while she moans into you. You cum all over her mouth, and she licks up every drop like she was dying of thirst.");
        }
        p("Then you kneel between her thighs, wrap your hand around her musky, throbbing cock, and give her what she asked for: a long, slow, merciless stroke from her heavy balls all the way to her tapered tip, again and again, until she’s cursing and thrashing in the chair. You make her ask twice more. Then you let her cum, and she shoots so hard it splatters the ceiling.");
        p("<i>“...I was going to make </i>you<i> do the cleaning,”</i> she pants, staring at it.");
        p("<i>“I know.”</i>");
        p("She laughs, weak and helpless. <i>“Don’t be a stranger, [pc.raceCute].”</i>");
        processTime(30);
        pc.orgasm();
        heOrgasm();
        if (hasCock()) P(function () { anyxine.loadInMouth(pc); return true; }, false);
        anyxine.fucked(1);
        led();
        next(leave);
    }

    // ---------------------------------------------------------------------------
    // Milking
    // ---------------------------------------------------------------------------
    var milkBypass = false;
    // Called from the start of her milking scene. Returns true if it showed the choice.
    function milkAsk(orig) {
        if (milkBypass) { milkBypass = false; return false; }
        if (!active() || typeof orig !== "function") return false;
        clearOutput();
        head();
        o("You’ve barely stepped through the door before Anyx’s eyes drop to your chest, heavy and aching with [pc.milkNoun]. Her tongue flicks across her lips, and you hear the windows tint behind you.");
        p("<i>“Stars, look at you,”</i> she purrs, already rising out of her chair. <i>“Somebody needs milking.”</i>");
        p("How do you want this to go?");
        clearMenu();
        addButton(0, "Let Her", function () { milkBypass = true; orig(); }, "Let Her", "Let her have her way with you, like usual.");
        addButton(1, "Take Charge", milk, "Take Charge", "She wants it? Then she can ask for it, on her knees.");
        return true;
    }
    function milk() {
        clearOutput();
        head(true);
        pc.createStatusEffect("AnyxineMilkiesCD");
        pc.setStatusMinutes("AnyxineMilkiesCD", 2880);
        IncrementFlag("ANYXINE_MILKIES");
        o("Anyx reaches for you, and you catch her wrists before she gets there. <i>“Somebody,”</i> you agree. <i>“But you’re going to ask nicely.”</i>");
        p("Her face goes through about four expressions in a second. Then she sinks down onto her knees in front of you, all six and a half feet of her, and looks up at your chest with open hunger. <i>“...Please,”</i> she says. <i>“Please let me drink, [pc.name].”</i>");
        p("<i>“Good girl.”</i> You hop up onto the edge of her desk, peel your [pc.gear] away and guide her head to your breast.");
        p("She latches on like she’s been thinking about nothing else all day. The first pull draws a gasp out of you, a hot gush of [pc.milk] across her tongue, and she moans, swallowing greedily, one scaly hand cupping your other breast and kneading it in time with her sucking. You let her. You stroke her hair and the cold chitin of her ears, and tell her what a good job she’s doing, and every time you say it her tail thumps the floor.");
        p("When one side is drained you switch her to the other. By then she’s rock hard, her cock straining out of her unzipped jumpsuit and leaking onto the carpet. She hasn’t touched it. She keeps glancing up at you.");
        p("<i>“Not yet,”</i> you tell her, and she whines into your nipple and keeps drinking.");
        p("Only when your second breast is empty do you lift a [pc.foot] and slide it down along her shaft. One press against her swelling knot is all it takes: Anyx groans into your chest and cums all over your [pc.legs] and her own carpet, still suckling weakly through every pulse.");
        p("Afterwards she rests her cheek on your thigh, licking her lips, looking more relaxed than you’ve ever seen her in this office. <i>“Gonna get a cooler installed,”</i> she mumbles. <i>“For you. Just you.”</i>");
        processTime(45 + rand(26));
        if (hasGen()) pc.orgasm();
        heOrgasm();
        pc.milked(-50);
        pc.applyCumSoaked();
        anyxine.fucked(1);
        led();
        next(greet);
    }

    // ---------------------------------------------------------------------------
    // A.I. Cores reward
    // ---------------------------------------------------------------------------
    function coresButton(idx) {
        if (!active()) return;
        if (!P(function () { return anyxine.fucked(); }, false) || !hasGen()) return;
        addButton(idx, "Claim It", cores, "Claim It", "Forget the money. Your reward is the director on her knees, doing exactly what you tell her.");
    }
    function cores() {
        clearOutput();
        head(true);
        o("<i>“I don’t want money,”</i> you tell her, setting the cores on her desk. <i>“I want you. Come round here.”</i>");
        p("Anyx raises an eyebrow, but she gets up and comes around the desk, and stops in front of you, close enough that you have to tilt your head back to look her in the eye. <i>“And?”</i>");
        p("<i>“Kneel.”</i>");
        p("She does. Slowly, her eyes on yours the whole way down, until the most powerful woman on Uveto is kneeling at your [pc.feet] with her tail curling across the floor. <i>“...Like this?”</i>");
        p("<i>“Like that.”</i> You unfasten your [pc.gear]. <i>“Now say thank you.”</i>");
        if (hasCock()) {
            p("<i>“Thank you,”</i> she breathes, and takes your [pc.cock] into her mouth. You wind your fingers into her wine-dark hair and guide her, slow and deep, and when she tries to speed up you hold her still until she settles. <i>“Good girl.”</i> She shivers all over at that, and her hand drifts to her bulging jumpsuit before she stops herself and looks up at you for permission.");
            p("You nod. She unzips herself and strokes her own big cock while she sucks yours, matching your pace, and when you cum down her throat she follows you over with a muffled groan, cumming all over her own floor.");
        } else {
            p("<i>“Thank you,”</i> she breathes, and leans in to press her cold lips to your [pc.vagina]. You wind your fingers into her wine-dark hair and guide her, grinding her long tongue right where you want it, and when she gets greedy you hold her still until she settles. <i>“Good girl.”</i> She shivers all over at that, and her hand drifts to her bulging jumpsuit before she stops herself and looks up at you for permission.");
            p("You nod. She unzips herself and strokes her own big cock while she eats you out, matching your pace, and when you cum on her tongue she follows you over with a muffled groan, cumming all over her own floor.");
        }
        p("When she’s caught her breath she sits back on her heels, licks her lips and grins up at you. <i>“Best deal RhenWorld made all quarter.”</i>");
        processTime(25);
        pc.orgasm();
        heOrgasm();
        if (hasCock()) P(function () { anyxine.loadInMouth(pc); return true; }, false);
        anyxine.fucked(1);
        led();
        pc.removeKeyItem("Uveto A.I. Cores");
        p("(<b>Key Item Used & Consumed:</b> Uveto A.I. Cores)\n\n");
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Dates
    // ---------------------------------------------------------------------------
    // Dinner date, Wait For Her Kiss: the mirror of Suck & Stroke.
    function couchButton(idx) {
        if (!active()) return;
        addButton(idx, "Pin Her", couch, "Pin Her", "She’s waiting to make her move. Make yours first: push her down on the couch and make her ask for what she wants.");
    }
    function couch() {
        clearOutput();
        head(true);
        o("You don’t wait for her kiss. You put both hands on Anyx’s shoulders and push, and the big dragon-girl topples back onto her couch with a surprised <i>“oof.”</i> Before she can sit up you’re in her lap, pinning her wrists above her head against the armrest.");
        p("<i>“Hey-”</i>");
        p("<i>“You want these,”</i> you say, and lean in until your chest is right in front of her face. <i>“Ask.”</i>");
        p("Her eyes go wide. Her tail goes stiff, then wraps around your waist. <i>“...Can I?”</i> she whispers. <i>“Please?”</i>");
        p("You let go of one wrist just long enough to peel your [pc.gear] down and free your [pc.breasts]. <i>“Hands stay up.”</i>");
        p("They stay up. She buries her face in your chest instead, kissing and licking and sucking at your [pc.nipples] like she’s been dreaming about it since she was a flat-chested kid. You reach down between you and unzip her jumpsuit, and her cock flops heavily onto your stomach, as big as your forearm and twitching like crazy. You wrap your hand around it and stroke, slow and steady, and every time she gets too greedy with her mouth, your hand stops.");
        p("She learns fast. By the time you finally pick up the pace she’s whimpering into your cleavage, and when you squeeze her knot and tell her to cum, she does, hips bucking up off the couch, cum splashing hot across your belly and hers.");
        p("You don’t let her up. You kiss her, slow and deep, until she’s melted into the cushions, and then you " + (hasCock() ? "rub your [pc.cock] against her slick, softening shaft until you spill your [pc.cum] all over both of you." : hasVag() ? "grind your [pc.vagina] against her slick thigh until you cum shaking on top of her." : "curl up on top of her, perfectly content."));
        p("Sometime later you wake up still tangled together on the couch, sticky and warm, with Anyx propped up on an elbow watching you.");
        p("<i>“So,”</i> she says. <i>“That happened.”</i> Her cheeks are dark purple. <i>“...Do it again next time?”</i>");
        processTime(26 + 240);
        if (hasGen()) pc.orgasm();
        heOrgasm();
        IncrementFlag("ANYXINE_DATE_SUCKY");
        flags.ANYXINE_DATE_TS = days;
        anyxine.fucked(1);
        led();
        next(northOut);
    }

    // Her place: the mirror of Blow Her.
    function placeButton(idx) {
        if (!active()) return;
        if (!hasGen() || !P(function () { return anyxine.fucked(); }, false)) return;
        addButton(idx, "Have Her Kneel", place, "Have Her Kneel", "Halfway through the movie, take her by the hand and lead her to the shower. You’re not the one getting on your knees tonight.");
    }
    function place() {
        clearOutput();
        head(true);
        o("Halfway through the movie, you get up, take Anyx by the hand and pull her off the couch. She lets you lead her through her own apartment like she’s the guest, all the way into the bathroom, where you turn the shower on hot.");
        p("<i>“What’s this?”</i> she asks, amused, as you start peeling her out of her clothes.");
        p("<i>“You’re always the one who gets spoiled in here,”</i> you tell her. <i>“Tonight, you’re spoiling me. Kneel.”</i>");
        p("Her smirk flickers. Then she sinks down onto her knees on the warm tile, water already running down her shoulders and plastering her hair to her face, and looks up at you. <i>“...Yes, ma’am.”</i>");
        p("You strip out of your [pc.gear] and step in with her. For a while you just let her look: the steam curling between you, the water sheeting down your [pc.chest] and your [pc.belly], her starry blue eyes following every rivulet of it down to your [pc.crotch]. Her cold hands find the backs of your [pc.thighs] and stay there, waiting. She doesn’t move until you tell her to, and the fact that the director of RhenWorld is shivering on her knees for permission does something lovely to your pulse.");
        if (hasCock()) {
            p("You feed her your [pc.cock] and she takes it like she was made for it. Her long tongue curls under the shaft, her dark lips stretch wide, and her cool breath makes a strange, sweet contrast with the hot water pouring over both of you. You hold her by the hair and let her know exactly how fast and how deep, and she follows every tug.");
            p("When you cum the first time, she swallows every drop of [pc.cum] and keeps going, slow and stubborn, sucking you through the oversensitive shakes until you’re hard again in her mouth. The second time, you pull out and paint her face, and she laughs as the water washes it off, licking what she can reach from her lips and catching the rest on her tongue.");
            p("The third time she’s stroking her own big cock under the spray, her tapered tip bumping your [pc.legOrLegs], her knot swelling in her fist. You keep her mouth working and tell her when she can, and you let her finish with you, her groan buzzing around your [pc.cock] as she spills thick white ropes across the tile.");
        } else {
            p("You prop one [pc.foot] on the edge of the tub and pull her face between your thighs, and she dives in like she was made for it. Her long tongue parts your [pc.vagina] and curls up inside, her cool lips sealing over your [pc.clit] while the hot water pours down your back. You hold her by the hair and let her know exactly how fast and how hard, and she follows every tug.");
            p("When you cum the first time, she licks you through it, drinking down your [pc.girlCum] and humming against you until the shakes stop, and then she just keeps going. The second time, you have to brace yourself against the wall, your [pc.thighs] trembling on either side of her head while her tongue works deeper than any tongue has a right to go.");
            p("The third time she’s stroking her own big cock under the spray, her knot swelling in her fist, her moans buzzing right into your [pc.vagina]. You tell her she can, and you let her finish with you, both of you crying out together as she spills thick white ropes across the tile.");
        }
        p("Afterwards you kneel down with her under the last of the warm water and wash her hair, working the shampoo through it with your fingers while she leans her forehead against your shoulder and purrs, a low, rough, very undirectorly sound. You rinse her off, and she returns the favor with her claws very carefully sheathed.");
        p("By the time the hot water runs out, she’s slumped against the tub, flushed and dazed and grinning. <i>“I take it back,”</i> she says. <i>“You do bring out the best in me.”</i>");
        processTime(70);
        pc.orgasm();
        heOrgasm();
        if (hasCock()) P(function () { anyxine.loadInMouth(pc); return true; }, false);
        P(function () { pc.shower(); return true; }, false);
        flags.ANYXINE_DATE_TS = days;
        anyxine.fucked(1);
        led();
        next(northOut);
    }

    // ---------------------------------------------------------------------------
    // Exports and mod menu
    // ---------------------------------------------------------------------------
    window.tnAnyx = {
        on: active,
        officeButton: officeButton,
        saunaButton: saunaButton,
        yesButton: yesButton,
        kaedeButton: kaedeButton,
        worshipButton: worshipButton,
        milkAsk: milkAsk,
        coresButton: coresButton,
        couchButton: couchButton,
        placeButton: placeButton,
        _doubleDick: function () { doubleDick(); }
    };

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A dominant-Steele version of each of Anyxine's scenes, as extra buttons beside the originals: Take Charge in her office (once Sex is unlocked), in the sauna, on her sweaty visit and when she wants to milk you, You Lead for the Kaede threesome, Claim It for the A.I. Cores, Pin Her and Have Her Kneel on dates, and Yes, Switch after the sauna.",
            supportsToggle: true,
            onEnabledChange: function () { return true; }
        });
        return true;
    }
    dbg("loaded");
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);
})();
