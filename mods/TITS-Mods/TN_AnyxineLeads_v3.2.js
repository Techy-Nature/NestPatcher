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
        p("<i>“Bossy,”</i> she breathes, but the jacket hits the floor before you’ve finished talking. The jumpsuit follows, peeled down over her chitin-plated shoulders, her heavy F-cups with their gold rings, the tassel in her navel, and then her cock flops free, already half-hard and bobbing over her fist-sized balls. She plants her scaly hands on the desk and looks at you over her shoulder. <i>“Like this, boss?”</i> <i>“Like that,”</i> you tell her.");
        p("You take your time. You warm the oil between your palms and work it into her shoulders, down the knots in her back, along the thick base of her tail until it curls in pleasure. You rub it into the soft scales of her ass and the backs of her thighs. Every time she shifts, you stop. Every time she holds still, you keep going.");
        p("By the time your hands finally slide around to her front, her cock is rock hard and dripping onto the edge of her desk. You cup her oiled breasts, tug on her nipple rings, and she groans out loud. You trail your slick fingers down her belly, past her tassel, and wrap them around her shaft. One slow pull, root to tapered tip. She shudders all over.");
        p("<i>“Hands,”</i> you remind her, when they start to lift. <i>“Fuck. Fuck, okay.”</i> They go flat again, pressed so hard to the desk her knuckles pale. You reward her with another slow pull, and she whimpers. You edge her. Long, slick strokes, squeezing her swelling knot, slipping two fingers back into her dark, many-clitted pussy and rolling them until her hips jerk. You stop every time her balls start to draw up. She’s swearing steadily by the third time, and by the fourth she’s begging, which is something you’re not sure anyone else alive has heard.");
        processTime(25);
        pc.changeLust(30);
        next(oilHerDown2);
    }
    function oilHerDown2() {
        clearOutput();
        head(true);
        o("<i>“Turn around,”</i> you tell her. <i>“Lie back.”</i> She obeys so fast she nearly slips on her own oil, and you catch her by the hip to steady her. She sprawls across her desk on her back, scattering a stack of very important looking dataslates, oiled up and gleaming in the low light with her cock throbbing on her belly. Her chest is heaving, gold rings glinting with every breath. She looks up at you like you’re the only thing on the whole station worth looking at.");
        p("You take a second just to enjoy the view, because you can. The head of Steele Tech’s most important client, the woman who makes board members stammer, is lying across her own paperwork waiting to be told what happens next. Her tail twitches against the floor. Her clawed fingers curl and uncurl at her sides, aching to grab something, and stay where you left them. <i>“Good,”</i> you murmur, and trail one oily finger down her sternum just to watch her shiver.");
        if (hasCock()) {
            p("You climb up after her, straddle her stomach and lay your [pc.cock] in the slick valley between her breasts. <i>“Hold them together.”</i> She does, and you fuck her tits nice and slow, her nipple rings clinking every time your hips meet her chest. The oil makes every stroke glide, warm and wet and tight, and her big soft chest swallows you to the hilt on every push. She watches your [pc.cockHead] slide up toward her chin with her mouth open, tongue out to catch it, and licks the tip every time it gets close.");
            p("You don’t hurry. You set a lazy rhythm and keep it, rocking over her while her own cock strains and drips against your back. Every time she tries to buck up into you, you slow right down until she settles again. By the time your balls start to draw up she’s moaning steadily, a low, needy sound that rattles in her chest. When you cum, you cum right across her face and those dark lips, [pc.cum] glistening against her ashen skin, and she licks what she can reach with a dazed, happy groan.");
        } else if (hasVag()) {
            p("You climb up after her and settle your knees on either side of her head. <i>“Tongue out.”</i> She does, and you lower your [pc.vagina] right onto it, riding her face at your own easy pace while your oily hand keeps working her cock. Her tongue is long and clever and very, very eager. She laps at you in broad strokes, then curls the tip to flick at your [pc.clit] until your thighs tremble around her ears.");
            p("You don’t hurry. You rock slowly over her mouth, grinding down just hard enough to make her work for every breath, and keep your hand moving on her shaft in long lazy pulls. Every time she tries to buck into your fist, you stop until she settles again. She licks you like she’s starving, moaning right into your folds, and the vibration of it is what finally pushes you over. When you cum, you cum right on her mouth, [pc.girlCum] running down her chin, and she keeps licking you through every shudder.");
        } else {
            p("You climb up after her and straddle her stomach, keeping her pinned under your weight while both your oily hands work her cock in long, slow pulls. She stares up at you, mouth open, and you let her see exactly how much you’re enjoying this. Your palms slide over her knot and up to her tapered tip and back down again. Every pass drags a little gasp out of her.");
            p("You don’t hurry. You trade off, one hand on her shaft and one rolling her heavy balls, then both hands again, always slow, always stopping just when her hips start to lift. Her dark pussy is soaking the desk under her, and when you slip two fingers back inside it she nearly sobs. You keep her right there at the edge for a long, long time. It’s the most fun you’ve had on Uveto in weeks.");
        }
        p("Then you reach back, wrap your fist around her knot and squeeze. <i>“Now you can.”</i> She doesn’t need telling twice. Anyx arches off the desk with a strangled cry and cums all over her own belly and breasts, jet after jet, her tail thrashing so hard it sends her chair rolling into the wall. You milk her knot through all of it, squeezing in time with every pulse until she’s shaking and empty.");
        p("For a while neither of you moves. She lies there panting in a puddle of oil and her own cum, eyes half shut, her hands still pressed flat to the desk because nobody told her she could lift them. You lean down and kiss her forehead, and then you tell her. She wraps both arms around you so fast you almost fall off the desk.");
        p("When she can talk again, she lifts her head and looks at the mess she’s made of herself, and her desk, and the quarterly reports. <i>“...You’re cleaning that,”</i> she croaks. <i>“Am I?”</i> you ask. A long pause follows, and her tail thumps once against the floor. <i>“...I’m cleaning that,”</i> she sighs, and then she pulls you down into a kiss anyway.");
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
        o("You take Anyx by the wrist, pull her up out of her chair and turn her around. One hand at the small of her back is all it takes to bend her over her own desk. She goes down willingly, palms flat beside her terminal, the chitin on her forearms glowing yellow. Her breath fogs the polished surface in quick little puffs. She’s already shaking, and you haven’t even touched her yet.");
        p("<i>“Tell me you want it,”</i> you say, yanking her jumpsuit down over the thick curve of her ass. <i>“I want it, you menace,”</i> she hisses back. <i>“Stars. Stop </i>talking<i>.”</i> You laugh and keep peeling the suit lower, inch by inch, until it bunches around her knees and she’s bare from the waist down. She wiggles her hips at you with absolutely no shame at all.");
        p("You lift her tail out of the way, and it wraps itself around your waist like it’s been waiting for this all day. Below it, her dark blue pussy is already wet and swollen, those thick lips parted, and her cock is hanging hard and heavy between her legs over her swaying balls. You run two fingers up her slit and she bites back a moan. They come away soaked. <i>“Somebody’s been thinking about this,”</i> you tell her, and she doesn’t deny it.");
        if (taur()) p("You rear up and plant your forelegs on the desk on either side of her, caging her in under your bulk, and line your " + ck(i) + " up with her cunt. The desk groans under the new weight, and a cup of cold coffee topples over somewhere to your left. Neither of you cares. Anyx looks back at the wall of you filling her office and lets out a shaky little laugh. Then you drop your hips and push in.");
        else p("You grab a fistful of her wine-dark hair, pull her head back just enough to hear her gasp, and line your " + ck(i) + " up with her cunt. She arches for you, tail squeezing tight around your middle. For a second you just hold her there, tip pressed to her, feeling her quiver. Then you push in.");
        p("She’s tight and slick and there’s more to her than any normal pussy, a ladder of little clits inside that ripple along your shaft as you sink in. Anyx groans and tries to rock back onto you. You hold her still and set the pace yourself: slow, deep, the desk creaking under her every time you bottom out. Each long stroke drags another bead of precum from her dangling cock. Each time you pull back, her inner walls clutch at you like they don’t want to let go.");
        p("You keep it slow for a long time, until she stops trying to push back and just takes it, forehead pressed to the desk and her breath coming out ragged. Her claws scratch at her terminal. Somewhere on the screen a meeting reminder blinks, unanswered. Then you reach under her and wrap your hand around her cock, and she makes a noise you have never heard from her before.");
        processTime(15);
        pc.changeLust(30);
        next(overTheDesk2);
    }
    function overTheDesk2() {
        var i = ci();
        clearOutput();
        head(true);
        o("Anyx falls apart. You stroke her in time with your thrusts, thumb circling the tapered tip on every stroke and dragging down to squeeze her swelling knot, and she can’t decide whether to push back onto your " + ck(i) + " or forward into your fist. You decide for her. Faster now, harder, the slap of your [pc.hips] against her ass filling the office. Her tail cinches so tight around your waist it almost hurts.");
        p("<i>“Don’t you cum yet,”</i> you tell her. <i>“Then stop </i>doing<i> that,”</i> she wails, but she holds on, shaking, claws gouging her expensive desk. You don’t stop. You don’t even slow down, because watching her fight it is the best part.");
        p("Her body does its best to break her. Those little clits inside her drag along you on every stroke, and her pussy keeps clenching harder, and her cock jumps in your hand every time you twist your wrist over her knot. Sweat beads along the chitin of her shoulders. She’s muttering now, a steady stream of curses and pleas and your name, all tangled up together. You could listen to it for hours.");
        p("You hold her right on the edge until you can’t hold yourself anymore, and then you bury your " + ck(i) + " in her to the hilt, squeeze her knot and tell her she can. She cums with a roar she muffles into her forearm, cock pulsing in your hand, painting the front of her desk and half a stack of reports. Her pussy clenches and milks you as you flood her with [pc.cum]. Every pulse of yours sets off another pulse of hers, until you honestly can’t tell whose orgasm is whose.");
        p("You stay draped over her back for a while, both of you breathing hard. Her skin is cold under your cheek, as always, but she’s trembling like she’s been running. Eventually her tail loosens from around your waist and pats your [pc.butt]. You kiss the back of her neck, and she sighs happily into the desk.");
        p("<i>“So,”</i> she rasps. <i>“That’s what it’s like on the other side of the desk.”</i> She turns her head enough to show you a crooked, dazed grin. <i>“...Not bad, Steele. Not bad at all.”</i> Then she looks at the state of her reports and groans. <i>“My assistant is going to have </i>questions<i>.”</i>");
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
            o("Anyx’s eyes drop to your crotch the second your [pc.gear] comes off, and stay there. You watch her count. Then count again. Her lips move silently the second time, like she’s double checking a spreadsheet. Her tail goes very, very still behind her chair.");
            p("<i>“" + (MD.n() > 2 ? "Okay, that’s " + MD.word(MD.n()) + ". That’s not fair." : "Okay, there’s two. Of course there’s two.") + "”</i> She swallows. <i>“And you want to use " + (MD.n() > 2 ? "more than one" : "both of them") + " on me, don’t you, " + pet() + ".”</i> <i>“At the same time,”</i> you tell her. The chitin along her ears flares bright yellow. <i>“...You menace,”</i> she breathes, and reaches for the clasp of her jumpsuit herself.");
        } else {
            o("Anyx sees your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " and her tail starts lashing before you’ve said a word. <i>“Both again?”</i> She’s already out of her chair. <i>“Stars. Fine. Desk?”</i> <i>“Desk,”</i> you agree. She’s peeling her jacket off before you’ve finished the word. It lands in a heap on her visitor’s chair, where it will stay for a while.");
        }
        p("You turn her around and bend her over her own desk, palms flat beside her terminal, and peel the jumpsuit down over the thick curve of her ass. Her tail wraps around your waist on its own and hauls you closer. Below it, her dark blue pussy is swollen and dripping, and higher up the tight, ashen ring of her ass twitches when you run your thumb over it. Her own cock hangs hard and heavy between her legs, knot already starting to fill.");
        p("You reach into her drawer for the oil and slick up your " + MD.ck(b) + " while she watches you over her shoulder, panting. You work a generous amount into her too, one finger, then two, twisting slowly until the tight ring loosens for you. She grinds back on your hand with a low, greedy growl. <i>“You’re enjoying this way too much,”</i> she mutters. You absolutely are.");
        if (taur()) p("Then you rear up and plant your forelegs on the desk on either side of her, caging her under your bulk, and it takes some shifting to line up both: your " + MD.ck(a) + " to her cunt, and your " + MD.ck(b) + " to her ass. Both tips press against her at once, and she goes stiff as a board under you. Your shadow falls over her whole body. She twists to look up at your chest and barrel looming over her. Her tail curls tight around one of your forelegs and holds on.");
        else p("Then you grab a fistful of her wine-dark hair, tip her head back, and line up both: your " + MD.ck(a) + " to her cunt, and your " + MD.ck(b) + " to her ass. Both tips press against her at once. Her breath catches, and her claws curl against the desk. You can feel her heartbeat through both of them.");
        p("<i>“Steele,”</i> she says, voice gone thin. <i>“Steele, Steele, </i>wait<i>...”</i> You wait. She sucks in a breath. <i>“...Okay. Go.”</i> You give her a second longer anyway, rubbing slow circles into the small of her back with your thumb. Her shoulders drop. Her tail squeezes your waist once, firm, like a handshake.");
        p("You push in. Her pussy swallows your " + MD.ckh(a) + " like it’s been starving for it, that ladder of little clits rippling along your shaft, but her ass fights you, clenching hard, until all at once it gives and you sink into both of her together. Anyx makes a noise you’ve never heard out of her before, half a roar and half a whimper, and her claws gouge long lines in the desk. You hold still and let her get used to it. Her breath shudders in and out. After a long moment she nods, tiny and frantic.");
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
        o("You start slow, because you have to. Pulling back with both at once is a long, dragging slide through two holes that don’t want to let you go, and pushing back in squeezes a groan out of her every single time. Then she starts pushing back to meet you, and slow stops being an option. Her hips grind back in tight little circles. Her breath comes out in short, hard huffs. <i>“More,”</i> she demands, and you give her more.");
        p("You fuck her into her desk. Her terminal goes over. A stack of reports goes over. Every thrust slams her hips into the edge and her cock swings and slaps against the front panel, leaking all over it. You reach under her and grab it, and Anyx loses whatever composure she had left.");
        p("<i>“Fuck, Steele, I’m gonna, I can’t...”</i> <i>“Not yet,”</i> you tell her, and squeeze her knot. She holds on. Barely. She holds on, sobbing curses into her forearm, both of her holes clenching and fluttering around you, until you can’t hold on anymore either.");
        p("The feeling of her is too much. Her pussy ripples along one shaft while her ass squeezes the other in hard, greedy pulses, two different rhythms that never quite line up. You feel your balls draw tight. " + (knot ? "Your knot swells at the base of your " + MD.ck(a) + " and you shove it into her pussy with one last hard thrust, and she howls. " : "You grind into her as deep as you can go, and she howls. ") + "<i>“Now,”</i> you tell her, and bury yourself in her to the hilt.");
        p("Anyx cums so hard her legs give out. Her cock pulses in your fist and paints the front of her desk, her pussy and her ass clamp down on you in hard, rippling waves, and you flood both of them with [pc.cum] at the same time" + (extra ? ", while " + MD.others(DD) + " " + MD.s(DD, "spurts", "spurt") + " all over her tail and the small of her back" : "") + ". It goes on and on. She sobs your name into the desk while both her holes milk you dry. When it finally stops, she’s limp and trembling under you.");
        p("For a long while neither of you moves. " + (knot ? "You couldn’t pull out if you wanted to. " : "") + "Her chest heaves under you, and little aftershocks keep running through both of her holes. You kiss the back of her neck, then the chitin behind her ear, and she makes a soft, wrecked little sound. Eventually her tail pats weakly at your [pc.butt].");
        p("<i>“I’m gonna have to replace this desk,”</i> she rasps into the wreckage of her paperwork. <i>“And I’m not gonna be able to sit in a chair for a week.”</i> A crooked, dazed grin. <i>“Worth it. Don’t tell anyone I said that, " + pet() + ".”</i> She reaches back blindly until she finds your hand, and holds onto it. You stay like that until the ache in your legs makes you move.");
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
            o("You point at the plush rug in front of her desk. <i>“On your back.”</i> Anyx raises an eyebrow, but she gets up, strips out of her jacket and jumpsuit, and lies down where you pointed, all that ashen skin and gold jewelry stretched out on the carpet. Her cock is already standing up off her belly. <i>“Like this?”</i> she asks, and her voice is not quite as steady as she wants it to be.");
            p("You step over her, forelegs on one side and hindlegs on the other, so that she’s lying right beneath your belly and can’t go anywhere you don’t let her. The light from her window is blocked out by the bulk of you. <i>“Hands on the floor. Hips don’t move. I’m doing this.”</i> <i>“Fuck,”</i> she whispers, staring up at you. <i>“...Yes, ma’am.”</i>");
            p("You lower your hindquarters slowly, feeling her out, until the tapered tip of her cock finds your " + (anal ? "[pc.asshole]" : "[pc.vagina]") + ". Then you sink down onto her, inch by thick inch, as slowly as you please. Every time her hips twitch up, you lift off her entirely and wait until she’s still again. She learns fast. By the third time she’s lying there rigid as a plank, panting at your belly.");
        } else {
            o("You put a hand on Anyx’s chest and push her back into her big leather chair. Then you pull her bomber jacket off her shoulders, loop one sleeve around each of her wrists and tie them to the armrests. The knots are loose. You both know it. She looks down at them, then up at you, with the slow half smile of someone who’s decided to play along.");
            p("<i>“You know I could rip right out of these,”</i> she says. <i>“Then don’t,”</i> you tell her. Her mouth opens. Closes. Her tail lashes once against the chair leg, and the yellow glow along her ears flares bright. <i>“...Yes, ma’am.”</i>");
            p("You unzip her jumpsuit to her navel and keep going, freeing her cock, which slaps up against her belly already hard and drooling. You strip out of your [pc.gear], climb into her lap with your knees on either side of her hips and guide the tapered tip of her cock to your " + (anal ? "[pc.asshole]" : "[pc.vagina]") + ". Then you sink down onto her, inch by thick inch, as slowly as you please. Every time her hips jerk up off the seat, you lift off her entirely and wait until she settles.");
        }
        p("She’s big, and cold at first, and then not cold at all as your body warms her. You take your time getting used to her, letting yourself stretch around the ridges of her shaft. Her knot waits at the bottom like a promise, swollen and firm. You don’t let yourself anywhere near it. Not yet.");
        p("<i>“Steele,”</i> she grits out. <i>“[pc.name]. Come </i>on<i>.”</i> <i>“I set the pace,”</i> you remind her, and roll your hips. Just once. She whimpers, high and thin, and her claws dig into " + (taur() ? "the carpet" : "the armrests") + " so hard you hear something tear.");
        processTime(15);
        pc.changeLust(30);
        next(inHerChair2);
    }
    function inHerChair2() {
        var anal = !hasVag();
        clearOutput();
        head(true);
        o("You ride her exactly how you want to: slow, then fast, then slow again, taking her almost to her knot and no further. She can feel it swelling against your " + (anal ? "ass" : "lips") + " every time you come down. Every time you stop just short of it, she makes a noise you’ll be remembering for weeks. You lean in close and kiss her jaw while she shakes.");
        p("You find a rhythm that works for you and keep it, grinding down on every stroke so her shaft drags over all the right places. Pleasure builds in slow, steady waves. Anyx’s breasts bounce with every drop of your hips, gold rings catching the light, and you reach out and tug one just to hear her gasp. Her whole body is trembling with the effort of holding still. She’s doing so well, and you tell her so.");
        p("<i>“Please,”</i> she finally gasps. <i>“Please let me knot you. Please, [pc.name].”</i> Her voice cracks on your name. <i>“Good girl,”</i> you tell her, and you hold her gaze for one long heartbeat. Then you sit all the way down.");
        p("Her knot pops into you with a thick, stretching ache that has you cumming on the spot, ");
        if (hasCock()) output("your [pc.cock] spurting [pc.cum] up across her breasts, ");
        else if (hasVag()) output("your [pc.vagina] clenching down hard around her, ");
        output("and the feeling of you squeezing her drags Anyx right over the edge with you. She bucks up off the " + (taur() ? "rug" : "seat") + " with a strangled cry, and you feel her cock throb as she pumps load after load of hot dragon cum deep into you. It just keeps coming. You can feel yourself filling up with it, warm and heavy.");
        p("You stay locked together a long while, until her knot goes down. You rest your forehead against hers and just breathe. Neither of you says anything, and for once it isn’t awkward. " + (taur() ? "When you finally step off her, she just lies there on the rug for a moment, staring at the ceiling." : "When you finally untie her wrists, she doesn’t move them for a moment, just looks at the jacket sleeves hanging off the armrests."));
        p("<i>“You know what the worst part is?”</i> she says. <i>“I’m going to be thinking about that in every board meeting for a month.”</i> Her tail finds your hand and squeezes it. <i>“Thanks, dork.”</i> She says it softly, and she doesn’t let go of your hand for a good while after.");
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
        o("You walk her backwards until her shoulders bump the office window, then spin her around and press her face-first against the glass. It’s tinted, but only just, and through it you can see the whole sweep of the station below: the lobby, the elevator shafts, little people going about their little day. Someone is arguing with a vending machine. Someone else is carrying a stack of boxes toward the lifts. None of them look up, and Anyx’s breath still catches like they might.");
        p("<i>“They can’t see in,”</i> Anyx says, a bit breathlessly. Her palms are flat on the glass. <i>“...Mostly.”</i> <i>“Do you want me to make it darker?”</i> you ask. A pause follows, long enough that you start to reach for the control panel. Then her tail curls tight around your [pc.leg] and holds you there. <i>“...No.”</i>");
        p("You peel her jumpsuit down to her knees and kick her feet apart. Her cock bounces free and presses against the cold glass, and she hisses at the chill and then laughs at herself. Her breasts follow, heavy and warm against the window, gold rings clinking on the pane. You can see her reflection faintly in the glass: flushed, wide-eyed, mouth open. She’s never looked less like a director in her life.");
        p("You press up against her back and murmur in her ear about all those RhenWorld employees down there, how many of them would give a year’s pay to see the ice-cold director like this. You tell her about the accountant who keeps bringing her coffee, and the security chief who won’t meet her eyes. Her cock jerks against the glass at every word. She whimpers and tells you to shut up, and pushes her ass back into your hips.");
        if (hasCock()) {
            p("Then you lift her tail, line up your " + ck(i) + " and take her, right there, standing up against the window. Her pussy opens around you, slick and greedy, that ladder of little clits rippling along your length. You fuck her hard enough that her breasts squash against the glass with every thrust, nipple rings clicking, her dick grinding against it. She can’t stop watching the people below. Every time someone walks past the lobby fountain, she clenches down on you.");
            p("You hook an arm under one of her knees and lift it, opening her up wider for you and pinning her even tighter to the window. The new angle has her seeing stars. Her claws squeal down the glass. You keep driving into her, deep and steady, your breath hot on the back of her neck. She’s leaking all over the pane now, long wet streaks running down toward the floor.");
        } else {
            p("Then you reach around her, wrap one hand around her cock and slide the other down between her thighs into her slick, clit-lined pussy. You grind against her ass and work her with both hands until her breasts are squashing against the glass, nipple rings clicking. Her dick drools long streaks down the window. She can’t stop watching the people below. Every time someone walks past the lobby fountain, she clenches down on your fingers.");
            p("You find the little ladder of clits inside her and stroke along it, slow and firm, while your other hand twists over her knot. The double pleasure has her seeing stars. Her claws squeal down the glass. You keep grinding your [pc.crotch] against her ass in time with your hands, your breath hot on the back of her neck. She’s leaking all over the pane now, long wet streaks running down toward the floor.");
        }
        p("Down in the lobby, a man in a RhenWorld uniform stops by the fountain and tilts his head back to look at the upper floors. Anyx goes rigid. He’s only stretching his neck. He walks on a moment later, and she lets out a breath that’s half a sob and half a laugh, and you can feel how close that moment pushed her. <i>“Cum for them,”</i> you whisper.");
        p("She does, with a cry she can’t muffle, painting the window in thick white streaks right over the view of her own company’s lobby. Her whole body locks up, and then it shakes" + (hasCock() ? ", while you bury yourself in her and fill her with [pc.cum]. Her pussy milks you in long, hard pulls, and you hold her against the glass until you’re both spent." : ". You don’t let up until she’s whimpering, then let your own orgasm take you grinding against her. She shakes through every wave of it, pinned between you and the window.") + " Down in the lobby, nobody looks up. Her knees give out, and you hold her up against the pane until she gets them back.");
        p("Afterwards she leans her forehead against the clean part of the glass, panting. You stay pressed against her back and kiss her shoulder, slow and soft. Her tail uncurls from your leg at last and swishes lazily against your calf. <i>“I am </i>so<i> glad that tint’s one-way,”</i> she says. Then, quieter, and with the smallest smile: <i>“...Mostly.”</i>");
        p("She looks at the window, then at you, and jerks her chin toward the cleaning supplies in her closet. You help her wipe down the glass while she grumbles about it, and she keeps bumping her hip into yours the whole time. When it’s clean she steps back and admires the view like nothing ever happened. Then she catches your eye in the reflection and grins. <i>“Again sometime,”</i> she says, and it isn’t a question.");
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
        o("You set the oil aside, slide your hands up over her shoulders and turn her around on the bench to face you. Anyx blinks at you through the steam. Her towel has given up on hiding anything. Her cock is standing straight up, glistening with the oil you’ve rubbed everywhere else. Sweat beads on the chitin of her shoulders and rolls down between her breasts.");
        p("<i>“[pc.name]-”</i> she starts. <i>“I want you,”</i> you tell her plainly. <i>“Right now. I want to make you feel good, and I want you to let me. If you don’t want that, say so, and we pretend this never happened.”</i> The steam hisses on the coals. She doesn’t say anything for a long moment.");
        p("She stares at you. She’s known you since you were kids, and you can see her trying to fit this version of you into all that history and failing. Her tail curls slowly around your [pc.leg]. <i>“...Don’t you dare stop,”</i> she whispers. So you don’t.");
        p("You push her back against the hot cedar wall and climb into her lap, and you wrap both oily hands around her cock. She makes a sound like you’ve punched her. You stroke her slowly, root to tip, feeling the thick knot start to swell under your fingers. You kiss her neck and the cybernetic jack under her ear and the corner of her dark blue mouth. She tastes like salt and something sharp and metallic, all her own.");
        p("She tries to grab you. You catch her wrists and put her hands back on the bench. <i>“Let me.”</i> <i>“Since when are you like </i>this<i>?”</i> she gasps. <i>“Since now,”</i> you tell her, and twist your hand over her knot until her head thumps back against the wall.");
        processTime(15);
        pc.changeLust(20);
        next(sauna2);
    }
    function sauna2() {
        clearOutput();
        head(true);
        o("You take your time with her. Slow strokes, then fast, then slow again, one hand cupping her heavy balls while the other works her slick shaft. Every time she starts to buck up into your fist, you stop and wait until she’s still. She learns fast. By the end she’s gripping the edge of the bench so hard the wood creaks, panting your name like it’s the only word she remembers.");
        p("The heat makes everything slower and heavier. Sweat runs down both of you, and the oil mixes with it until your hands glide over her without any effort at all. You lean in and suck one of her gold-ringed nipples into your mouth, and her whole body jolts. Her pussy is dripping onto the bench below her balls. You slip a hand down there too, just to hear what noise she makes.");
        p("When she finally cums, she cums hard, arching off the bench with a cry that echoes off the sauna walls. She paints her own chest and your hands with thick, hot ropes, and keeps going long after you expect her to stop. Her tail thrashes against the floorboards. You stroke her through all of it, gentler and gentler, until she’s twitching and done.");
        p("You let her catch her breath. She slumps against the wall with her eyes half closed, chest heaving, looking at you like she’s never seen you before. Then you stand up in front of her, " + (hasGen() ? "strip off your towel, " : "") + "and nod down. <i>“Your turn.”</i>");
        if (hasCock()) {
            p("Anyx slides off the bench onto her knees without a word, still dazed, and takes your [pc.cock] into her mouth. Her lips are cold even in here. Her tongue is very much not. You hold her by the hair and set the pace, and she lets you, humming happily around you and looking up at you through the steam. You feel her take you deeper, all the way to the root, and you spill your [pc.cum] across her tongue with a groan.");
        } else if (hasVag()) {
            p("Anyx slides off the bench onto her knees without a word, still dazed, and buries her face between your thighs. Her lips are cold even in here. Her tongue is very much not. You hold her by the hair and grind on her face at your own pace, and she lets you, humming happily into your [pc.vagina]. When you cum, you cum all over her mouth, thighs shaking on either side of her head.");
        } else {
            p("Anyx slides off the bench onto her knees, still dazed, and pulls you into a long, slow kiss instead. Her hands roam everywhere, greedy and warm now from the heat. You let her. That works too, and you don’t end it until the both of you are dizzy from more than the steam.");
        }
        p("Afterwards you both rinse off in the shower stall next door. The cold water is a shock after the heat, and Anyx yelps, and then laughs at herself for yelping. She’s quiet after that, for once, and keeps sneaking looks at you when she thinks you’re not watching. You pretend not to notice. It’s sweet.");
        p("<i>“I didn’t know you had that in you, " + pet() + ",”</i> she says finally, tying her hair back. <i>“...Gonna have to think about that one.”</i> She bumps your shoulder with hers on the way out the door. Her tail brushes your hand, and lingers there.");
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
            o("<i>“Maybe you’d like to say thanks to the director in person?”</i> you offer, and Kaede blushes all the way to her ears before nodding. You lead her past Kyris and into the inner office, where Anyx glances up from her terminal with one dark brow already arching. <i>“[pc.name]. You brought a friend.”</i> Kaede hides half behind you, tail swishing nervously. Introductions take about a minute.");
            p("It takes Anyx about ten seconds after that to work out why you’ve really brought a cute, shy halfbreed pilot up to her office, and she leans back in her chair with a predatory smile. <i>“Well. If this is what I think it is-”</i> Kaede’s ears go flat, then straight up again. She grabs a handful of your sleeve and doesn’t let go.");
        } else {
            o("Kaede follows you into the office with her ginger tail wagging, and Anyx is already leaning back in her chair with a predatory smile by the time the door hisses shut. <i>“Well, look who it is. I was hoping-”</i> Kaede’s ears are already pink. She’s been chattering the whole way up the lift, and now she can’t seem to find a single word.");
        }
        p("<i>“It is,”</i> you interrupt. <i>“But I’m running it. Both of you do what I say. Either of you wants out, say so and we stop.”</i> Anyx’s smile slips into something a lot more flustered. Kaede just squeaks, <i>“Yes, Captain!”</i> and then covers her mouth. <i>“...Yeah,”</i> Anyx says after a moment, voice a little husky. <i>“Okay. Your show, boss.”</i> She taps the window tint, and the glass darkens to black.");
        p("You put them to work. Kaede goes on her back on the desk, legs spread, jumpsuit around her ankles. Anyx stands at the edge of it, hard and dripping, and doesn’t get to touch her until you say so. You make her wait. You make Kaede ask, and then you make Anyx ask, and only then do you wrap your hand around Anyx’s cock, guide the tapered tip to Kaede’s cute little pussy and say, <i>“Slowly.”</i>");
        p("Kaede howls. Anyx shudders. Neither of them moves faster than you allow. Inch by inch, Anyx sinks into her, and Kaede’s toes curl in the air on either side of the director’s hips. You keep one hand on the small of Anyx’s back the whole way, feeling every tremble in her.");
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
            o("Once Anyx has found a rhythm, you step in behind her, lift her tail out of the way, and push your " + ck(i) + " into her pussy. She goes rigid, sandwiched between the two of you, and lets out a groan that makes Kaede giggle breathlessly beneath her. Her pussy is soaked and tight around you, and it squeezes every time she moves inside Kaede. You rest your chin on her shoulder and let her feel how deep you are. <i>“Don’t stop on my account,”</i> you murmur, and she shudders.");
            p("Now you set the pace for both of them. Every thrust you give Anyx drives her deeper into Kaede, and Kaede’s whimpers get higher and higher. Anyx tries to speed up and you grab her hips and stop her dead. <i>“I said slowly.”</i> <i>“Fuck,”</i> she whines, and slows down.");
            p("Kaede’s hands find Anyx’s breasts and cling to them, and you watch the two of them rock together under you. Every time you pull back, Anyx pulls back with you. Every time you push in, all three of you move as one. It’s slow and heavy and maddening, and you can feel both of them getting closer.");
        } else {
            o("Once Anyx has found a rhythm, you climb up onto the desk and settle your knees on either side of Kaede’s head. <i>“Tongue out, puppy.”</i> She obeys happily, and you sit on her face facing Anyx, so you can watch the director’s expression while you ride the pilot’s mouth. Kaede’s tongue is eager and a little clumsy, and her happy little moans buzz right through you. Anyx watches you over Kaede’s body with her mouth hanging open. You grin at her and roll your hips.");
            p("Now you set the pace for all three of you. You tell Anyx faster, and she goes faster; you tell her slower, and she slows, and Kaede moans into your [pc.vagina] either way. The director is panting hard, her claws digging little grooves into the edge of the desk. She can’t look away from you. Every order you give her makes her cock jump inside Kaede.");
            p("When Anyx tries to sneak in an extra thrust, you lean over, grab her by the chin and kiss her until she forgets. <i>“I said slowly.”</i> <i>“Fuck,”</i> she whines, and slows down. Kaede whimpers at the loss, and her tongue works harder to make up for it. You reward her by reaching back and rubbing her clit in slow circles. Her hips jerk up off the desk, and Anyx groans as Kaede squeezes down around her.");
        }
        p("<i>“You two good?”</i> you ask, once you’ve all built up a sweat. <i>“So good,”</i> Kaede gasps. Anyx just nods frantically, too far gone for words. The desk is slick under all three of you, and the office smells like sex and steam.");
        p("You keep them there as long as you can stand it. Anyx is shaking all over, her knot swollen fat and pressing against Kaede’s lips on every thrust. Kaede is begging now, small broken pleas that don’t quite make words. You make them both wait one more minute, and then another. Then you tell Anyx she can knot.");
        p("She slams her hips forward and her knot pops into Kaede, and the pilot cums screaming, and Anyx cums right after her, flooding her with a groan that rattles the windows. That does it for you too: " + (hasCock() ? "you bury yourself in Anyx and fill her with [pc.cum], your hips pinning her into Kaede." : "you grind down on Kaede’s tongue and cum all over her face, holding Anyx’s chin so she can watch.") + " For a long moment all three of you are locked together, shaking. Kaede’s belly swells a little with the director’s load. Anyx keeps cumming in slow, heavy pulses long after the rest of you are done.");
        p("It’s a long time before anybody can move. The three of you end up in a heap on the desk, Kaede curled up in Anyx’s arms, still knotted and dazed, Anyx’s tail wrapped around both of you. Kaede’s tail thumps slowly against the desk. Anyx strokes her hair with one clawed hand and rests the other on your hip. Nobody says anything for a while, and nobody needs to.");
        p("<i>“Remind me,”</i> Anyx croaks eventually, <i>“to never let you anywhere near my board meetings.”</i> Kaede giggles into her chest. <i>“Thank you, Captain,”</i> she says, and then, a little shyly, <i>“and thank you, ma’am.”</i> Anyx groans and covers her face with her free hand, but she’s smiling.");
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
        o("<i>“Not today,”</i> you tell her, and catch her by the chin before she can push you down. Anyx blinks. She’s still flushed and glistening from her workout, her hair stuck to her forehead, her jumpsuit unzipped to the navel and that thick musk rolling off her. <i>“Excuse me?”</i> she says, in the voice that usually sends junior executives running.");
        p("<i>“You heard me. Sit.”</i> You push her back into her chair. <i>“Hands behind it. If you want something from me today, you ask for it. Nicely.”</i> She stares up at you, chest heaving, a bead of sweat running down between her breasts. Her tail lashes once against the floor.");
        p("For a moment you think she’s going to argue. Then her tail curls around the chair leg, her hands go behind her back, and she looks up at you with her chest heaving. <i>“...Okay,”</i> she says hoarsely. <i>“Okay. Yes.”</i> Her voice cracks a little on the last word, and she swallows hard.");
        p("You take your time with her. You run your hands over her sweaty, ashen skin, pull her jumpsuit down to her thighs, let her cock spring up hard against her belly, and don’t touch it. Not yet. You trace the yellow lines on her chitin, kiss her salty neck, tug at her nipple rings until she’s squirming. Every time she squirms too much, you stop.");
        p("The smell of her is everywhere, heavy and hot and impossible to ignore. Her cock is so hard it’s twitching on its own, smearing precum over the hard plates of her stomach. You lean down and breathe on it, just once, and she jerks so hard her chair rolls back an inch. You pull it back into place and tut at her. She groans and drops her head against the backrest.");
        p("<i>“Please,”</i> she manages finally. <i>“Please touch me.”</i> <i>“You first,”</i> you tell her, and strip out of your [pc.gear]. She watches every piece of it hit the floor. Her tongue darts out over her dark lips.");
        if (hasCock()) {
            p("You step up onto the base of her chair and feed your [pc.cock] between her dark lips. She takes it eagerly, hands still behind her back, and you fuck her mouth slow and deep while she moans around you. Her long tongue wraps around your shaft on every stroke. She keeps her eyes on yours the whole time, pleading and hungry.");
            p("You cum down her throat, and she swallows it all like she was dying of thirst. Even when you pull out, she chases your [pc.cockHead] with her lips for one last taste. Her chin is wet and her eyes are glassy. You tap her cheek, and she sits back, panting, with a dazed smile.");
        } else {
            p("You climb up onto the armrests and settle your [pc.vagina] right onto her face. She dives in eagerly, hands still behind her back, and you ride her tongue slow and deep while she moans into you. Her long tongue curls up inside you and strokes places you didn’t know it could reach. You grip the top of the chair to keep your balance.");
            p("You cum all over her mouth, and she licks up every drop like she was dying of thirst. Even when you lift off her, she chases you with her tongue for one last taste. Her chin is wet and her eyes are glassy. You tap her cheek, and she sits back, panting, with a dazed smile.");
        }
        p("Then you kneel between her thighs, wrap your hand around her musky, throbbing cock, and give her what she asked for. It’s a long, slow, merciless stroke from her heavy balls all the way to her tapered tip, again and again, until she’s cursing and thrashing in the chair. You make her ask twice more. Each time, the asking gets less polished and more desperate.");
        p("When you finally let her cum, she shoots so hard it splatters the ceiling. You keep pumping her through it, rope after rope, until her knot throbs under your palm and her whole body goes limp in the chair. Her hands are still behind her back. She never moved them once.");
        p("<i>“...I was going to make </i>you<i> do the cleaning,”</i> she pants, staring up at the ceiling. <i>“I know,”</i> you tell her. She laughs, weak and helpless, and finally brings her hands around to pull you up into her lap. <i>“Don’t be a stranger, [pc.raceCute],”</i> she murmurs into your hair.");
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
        o("Anyx reaches for you, and you catch her wrists before she gets there. <i>“Somebody,”</i> you agree. <i>“But you’re going to ask nicely.”</i> She stares at your hands on her wrists like she can’t quite believe they’re there. You don’t let go.");
        p("Her face goes through about four expressions in a second. Then she sinks down onto her knees in front of you, all six and a half feet of her, and looks up at your chest with open hunger. <i>“...Please,”</i> she says. <i>“Please let me drink, [pc.name].”</i> <i>“Good girl,”</i> you tell her, and her ears flare yellow.");
        p("You hop up onto the edge of her desk, peel your [pc.gear] away and guide her head to your breast. Your nipples are already beading with [pc.milk], aching and heavy. She breathes on one and it drips. She makes a soft, greedy noise at the sight of it.");
        p("She latches on like she’s been thinking about nothing else all day. The first pull draws a gasp out of you, a hot gush of [pc.milk] across her tongue, and she moans, swallowing greedily, one scaly hand cupping your other breast and kneading it in time with her sucking. You let her. You stroke her hair and the cold chitin of her ears, and tell her what a good job she’s doing. Every time you say it, her tail thumps the floor.");
        p("It feels incredible. The pressure that’s been building in your chest all day drains away with every swallow, and in its place comes a warm, lazy pleasure that spreads all the way down your belly. Her lips are cool, but her mouth is hot. She suckles in slow, steady pulls, eyes closed, completely lost in it. You could almost fall asleep like this.");
        p("When one side is drained you switch her to the other. By then she’s rock hard, her cock straining out of her unzipped jumpsuit and leaking onto the carpet. She hasn’t touched it. She keeps glancing up at you. <i>“Not yet,”</i> you tell her, and she whines into your nipple and keeps drinking.");
        p("You make her work for it. You tug gently on her hair whenever she gets too greedy, and she slows down at once, suckling softly and carefully instead. [pc.Milk] runs down her chin and drips onto her breasts. Her hips are rocking against nothing now, her knot fat and swollen at the base of her shaft. She’s making little desperate noises with every swallow.");
        p("Only when your second breast is empty do you lift a [pc.foot] and slide it down along her shaft. One press against her swelling knot is all it takes. Anyx groans into your chest and cums all over your [pc.legs] and her own carpet, still suckling weakly through every pulse. It goes on for a long time, and you rub her knot with your sole until she’s finally spent.");
        p("Afterwards she rests her cheek on your thigh, licking her lips, looking more relaxed than you’ve ever seen her in this office. Her eyes are half closed. Her tail has gone slack on the carpet behind her. You keep stroking her hair, and she leans into it like a cat.");
        p("<i>“Gonna get a cooler installed,”</i> she mumbles. <i>“For you. Just you.”</i> You laugh and tell her that’s not how milk works. She waves a lazy hand at you, not bothering to open her eyes. <i>“I’m the director,”</i> she says. <i>“I’ll make it work.”</i>");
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
        o("<i>“I don’t want money,”</i> you tell her, setting the cores on her desk. <i>“I want you. Come round here.”</i> Anyx raises an eyebrow, but she gets up and comes around the desk. She stops in front of you, close enough that you have to tilt your head back to look her in the eye. <i>“And?”</i> she asks, with that faint, lopsided smile she gets when she thinks she’s winning a negotiation.");
        p("<i>“Kneel,”</i> you tell her. Her nostrils flare. For a second she looks like she’s about to laugh it off. She does. Slowly, her eyes on yours the whole way down, until the most powerful woman on Uveto is kneeling at your [pc.feet] with her tail curling across the floor. <i>“...Like this?”</i> she asks quietly.");
        p("<i>“Like that.”</i> You unfasten your [pc.gear] and let it fall. <i>“Now say thank you.”</i> Her ears flush a bright, embarrassed yellow. For a long second she just kneels there, lips parted, breathing hard through her nose. Then she swallows.");
        if (hasCock()) {
            p("<i>“Thank you,”</i> she breathes, and takes your [pc.cock] into her mouth. Her lips are cold, but her mouth is hot and wet, and her long tongue curls around your shaft as she sinks down. You wind your fingers into her wine-dark hair and guide her, slow and deep. When she tries to speed up, you hold her still until she settles.");
            p("<i>“Good girl,”</i> you tell her. She shivers all over at that, a full-body tremble that runs from her ears to her tail. Her hand drifts to her bulging jumpsuit before she stops herself. She looks up at you with your cock still in her mouth, asking for permission with her eyes.");
            p("You nod. She unzips herself with shaking fingers, and her big cock springs free, already slick at the tip. She strokes it while she sucks you, matching your pace exactly, moaning around your shaft every time you push in deep. The sound of her is filthy and wet and wonderful.");
            p("You hold out as long as you can, but she’s too good at this. When you cum down her throat, she swallows every pulse and follows you over with a muffled groan, cumming all over her own floor. Her knot swells in her fist. She doesn’t let go of you until you’re completely spent.");
        } else {
            p("<i>“Thank you,”</i> she breathes, and leans in to press her cold lips to your [pc.vagina]. Her long tongue slides out and parts you, tasting you in one long, slow lick. You wind your fingers into her wine-dark hair and guide her, grinding her tongue right where you want it. When she gets greedy, you hold her still until she settles.");
            p("<i>“Good girl,”</i> you tell her. She shivers all over at that, a full-body tremble that runs from her ears to her tail. Her hand drifts to her bulging jumpsuit before she stops herself. She looks up at you from between your thighs, asking for permission with her eyes.");
            p("You nod. She unzips herself with shaking fingers, and her big cock springs free, already slick at the tip. She strokes it while she eats you out, matching your pace exactly, moaning into you every time you pull her closer. Her tongue curls up inside you and finds every spot that makes your knees weak.");
            p("You hold out as long as you can, but she’s too good at this. When you cum on her tongue, she laps up every drop and follows you over with a muffled groan, cumming all over her own floor. Her knot swells in her fist. She doesn’t stop licking until you’re trembling and pushing her away.");
        }
        p("For a while neither of you moves. Anyx stays on her knees with her forehead resting against your thigh, breathing hard, her tail twitching in slow, lazy sweeps across the carpet. You stroke her hair and let her come down. The cores sit forgotten on the desk behind you.");
        p("When she’s caught her breath, she sits back on her heels, licks her lips and grins up at you. <i>“Best deal RhenWorld made all quarter,”</i> she says. Then she looks at the mess on her floor and sighs. <i>“I’m billing you for the carpet,”</i> she adds, but she doesn’t sound like she means it.");
        p("Eventually she reaches up and takes your hand, and you help her to her feet. She’s a little unsteady, and she leans on the edge of the desk while she zips her jumpsuit back up. Her cheeks are still dark purple. She keeps glancing at you sideways, like she can’t quite believe what she just did. Then she picks up one of the cores, turns it over in her claws, and sets it down again very carefully.");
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
        o("You don’t wait for her kiss. You put both hands on Anyx’s shoulders and push, and the big dragon-girl topples back onto her couch with a surprised <i>“oof.”</i> Before she can sit up you’re in her lap, pinning her wrists above her head against the armrest. <i>“Hey-”</i> she starts, but she doesn’t try to pull free.");
        p("<i>“You want these,”</i> you say, and lean in until your chest is right in front of her face. <i>“Ask.”</i> Her eyes go wide. Her tail goes stiff, then wraps around your waist. <i>“...Can I?”</i> she whispers. <i>“Please?”</i>");
        p("You let go of one wrist just long enough to peel your [pc.gear] down and free your [pc.breasts]. <i>“Hands stay up,”</i> you tell her. They stay up. Her fingers curl around the armrest and grip it hard, and she stares at your chest like it’s the best thing she’s seen all year.");
        p("She buries her face in your chest, kissing and licking and sucking at your [pc.nipples] like she’s been dreaming about it since she was a flat-chested kid. Her lips are cool and her tongue is long and clever. She moves from one breast to the other and back again, making soft, hungry noises the whole time. Every so often she looks up at you, just to check you’re still watching.");
        p("You reach down between you and unzip her jumpsuit, and her cock flops heavily onto your stomach. It’s as big as your forearm and twitching like crazy. You wrap your hand around it and stroke, slow and steady. Every time she gets too greedy with her mouth, your hand stops.");
        p("She learns fast. After the third time you stop, she slows right down, kissing and suckling gently instead of biting and pulling. You reward her with a long, slow pump from root to tip. She groans into your cleavage, and precum drips down over your knuckles.");
        p("By the time you finally pick up the pace, she’s whimpering into your chest, her hips rolling up into your fist. Her knot is fat and hard at the base of her shaft. You squeeze it once, and she gasps. Then you lean down to her ear and tell her to cum.");
        p("She does, hips bucking up off the couch, cum splashing hot across your belly and hers. It keeps coming in thick pulses while she shakes underneath you. Her hands never leave the armrest. When she finally stops, she sags into the cushions with a long, shaky breath.");
        p("You don’t let her up. You kiss her, slow and deep, until she’s melted into the cushions, and then you " + (hasCock() ? "rub your [pc.cock] against her slick, softening shaft until you spill your [pc.cum] all over both of you. She watches the whole time, lips parted, and moans softly when you finish." : hasVag() ? "grind your [pc.vagina] against her slick thigh until you cum shaking on top of her. She watches the whole time, lips parted, and moans softly when you finish." : "curl up on top of her, perfectly content. She watches you the whole time with a soft, dazed look, and sighs when you settle against her."));
        p("Sometime later you wake up still tangled together on the couch, sticky and warm, with Anyx propped up on an elbow watching you. Her hands are finally down, and one of them is tracing lazy circles on your back. The apartment is quiet except for the hum of the heating. She looks more relaxed than you’ve ever seen her.");
        p("<i>“So,”</i> she says. <i>“That happened.”</i> Her cheeks are dark purple. She chews her lip for a second, then gives up pretending to be cool about it. <i>“...Do it again next time?”</i> she asks, and tucks her face into your neck before you can see her smile.");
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
        o("Halfway through the movie, you get up, take Anyx by the hand and pull her off the couch. She lets you lead her through her own apartment like she’s the guest, all the way into the bathroom, where you turn the shower on hot. <i>“What’s this?”</i> she asks, amused, as you start peeling her out of her clothes. You don’t answer right away. You just keep undressing her, one piece at a time, until she’s standing bare in the rising steam.");
        p("<i>“You’re always the one who gets spoiled in here,”</i> you tell her. <i>“Tonight, you’re spoiling me. Kneel.”</i> Her smirk flickers. Then she sinks down onto her knees on the warm tile, water already running down her shoulders and plastering her hair to her face, and looks up at you. <i>“...Yes, ma’am,”</i> she says softly.");
        p("You strip out of your [pc.gear] and step in with her. For a while you just let her look: the steam curling between you, the water sheeting down your [pc.chest] and your [pc.belly], her starry blue eyes following every rivulet of it down to your [pc.crotch]. Her cold hands find the backs of your [pc.thighs] and stay there, waiting. She doesn’t move until you tell her to.");
        p("The fact that the director of RhenWorld is shivering on her knees for permission does something lovely to your pulse. You let her wait a little longer, just to see what she does. She doesn’t complain once. She just kneels there in the rising steam, lips parted, thumbs stroking the backs of your [pc.thighs] in small, hopeful circles. When you finally run a hand through her wet hair, she closes her eyes and leans into it.");
        if (hasCock()) {
            p("You feed her your [pc.cock] and she takes it like she was made for it. Her long tongue curls under the shaft, her dark lips stretch wide, and her cool breath makes a strange, sweet contrast with the hot water pouring over both of you. You hold her by the hair and let her know exactly how fast and how deep, and she follows every tug. Steam rolls around you in thick clouds. Her eyes stay locked on yours the whole time, bright and eager through the spray.");
            p("When you cum the first time, she swallows every drop of [pc.cum] and keeps going, slow and stubborn, sucking you through the oversensitive shakes until you’re hard again in her mouth. The second time, you pull out and paint her face, and she laughs as the water washes it off, licking what she can reach from her lips and catching the rest on her tongue. Then she takes you back into her mouth without being asked. You let her, because she looks so pleased with herself.");
            p("The third time she’s stroking her own big cock under the spray, her tapered tip bumping your [pc.legOrLegs], her knot swelling in her fist. You keep her mouth working and tell her when she can, and you let her finish with you, her groan buzzing around your [pc.cock] as she spills thick white ropes across the tile. The water carries it all away toward the drain. Your [pc.legOrLegs] are shaking by the end, and you have to lean on the wall to stay up.");
        } else {
            p("You prop one [pc.foot] on the edge of the tub and pull her face between your thighs, and she dives in like she was made for it. Her long tongue parts your [pc.vagina] and curls up inside, her cool lips sealing over your [pc.clit] while the hot water pours down your back. You hold her by the hair and let her know exactly how fast and how hard, and she follows every tug. Steam rolls around you in thick clouds. Her eyes stay locked on yours the whole time, bright and eager through the spray.");
            p("When you cum the first time, she licks you through it, drinking down your [pc.girlCum] and humming against you until the shakes stop, and then she just keeps going. She doesn’t even slow down. The second time, you have to brace yourself against the wall, your [pc.thighs] trembling on either side of her head while her tongue works deeper than any tongue has a right to go. You’re gasping her name by the end of it.");
            p("The third time she’s stroking her own big cock under the spray, her knot swelling in her fist, her moans buzzing right into your [pc.vagina]. You tell her she can, and you let her finish with you, both of you crying out together as she spills thick white ropes across the tile. The water carries it all away toward the drain. Your [pc.legOrLegs] are shaking by the end, and you have to lean on the wall to stay up.");
        }
        p("For a while after that, neither of you does anything at all. You lean back against the tile and let the water run over you, and Anyx rests her cheek on your hip with her eyes closed. Her breathing slows. Her tail curls around your ankle and stays there. You can feel her heart racing against your [pc.legOrLegs], slowly winding down.");
        p("Afterwards you kneel down with her under the last of the warm water and wash her hair. You work the shampoo through it with your fingers while she leans her forehead against your shoulder and purrs, a low, rough, very undirectorly sound. You rinse her off carefully, tipping her head back so the soap doesn’t get in her eyes. She returns the favor with her claws very carefully sheathed. Her touch is so gentle you barely feel it.");
        p("By the time the hot water runs out, she’s slumped against the tub, flushed and dazed and grinning. You wrap her in the biggest towel she owns and then wrap yourself in the second biggest. She leans on you all the way back to the couch, where the movie is still playing to nobody. <i>“I take it back,”</i> she says, tucking her cold feet under your [pc.legOrLegs]. <i>“You do bring out the best in me.”</i>");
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
        _doubleDick: function () { doubleDick(); },
        _t: { deskDuty: deskDuty, deskDuty2: deskDuty2, oilHerDown: oilHerDown, oilHerDown2: oilHerDown2, overTheDesk: overTheDesk, overTheDesk2: overTheDesk2, doubleDick: doubleDick, doubleDick2: doubleDick2, inHerChair: inHerChair, inHerChair2: inHerChair2, againstTheGlass: againstTheGlass, sauna: sauna, sauna2: sauna2, yesSwitch: yesSwitch, kaede3: kaede3, kaede3b: kaede3b, worship: worship, milk: milk, cores: cores, couch: couch, place: place }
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
