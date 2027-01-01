/* TN Kaede Watches for Trials in Tainted Space (Modv3.4, checked against 0.9.169 and 0.9.170).
   Written by Claude for Neston, from a player's suggestion ("Kaede cuckfest"). Needs
   TN_KaedeWatches_v3.4.mod, which puts the button in the game's three Anno & Kaede menus.

   - "Like to Watch?" (slot 3) next to Fuck Them / Service Kaede / Watch, wherever Anno and
     Kaede offer the threesome: Steele Tech on Tarkus, Anon's bar on Tavros, and Kaede's room on
     Canadia Station. Steele fucks Anno while Kaede watches from a chair: Steele is the bull.
   - Variations: Steele's personality (the game's nice, mischievous and hard), Anno huskar or not,
     Anno pregnant or not (Anno's Pups, or any pregnancy the game gives her). Taur Steele has
     own lines for getting into position.
   - Needs a cock that fits Anno, or a hardlight strap-on (used when no cock fits). Otherwise the
     button is greyed with the reason.
   - With a cock Steele finishes in Anno through the game's anno.loadInCunt, so Anno's Pups can
     roll for a pregnancy if she's off her Sterilex.
   - Settings: Options > TN Mod Settings (Android Mods) > "Kaede Watches": button on/off, Steele's
     tone (game's personality, or always nice, mischievous or hard), strap-on allowed.
   Flags (saved with the game): TN_KAEDE_WATCHES (times seen). The game's ANNO_X_KAEDE_THREESOMED
   goes up too, like the game's own threesomes. */
(function () {
    "use strict";
    if (window.tnKaedeWatches) return;

    var MOD_ID = "TN_KaedeWatches";
    var NAME = "Kaede Watches";
    var STORE = "tn.kaedeWatches.v1";

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [KaedeWatches] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[KaedeWatches] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function pick(map) { return map[tone()] || map.nice; }

    var settings = { on: true, tone: "game", strapon: true };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.on === false) settings.on = false;
        if (["game", "nice", "mis", "hard"].indexOf(raw.tone) >= 0) settings.tone = raw.tone;
        if (raw.strapon === false) settings.strapon = false;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Who's who ---------- */
    function tone() {
        if (settings.tone !== "game") return settings.tone;
        if (P(function () { return pc.isNice(); }, false)) return "nice";
        if (P(function () { return pc.isMischievous(); }, false)) return "mis";
        return "hard";
    }
    function huskar() { return P(function () { return anno.isHuskar(); }, false); }
    function pupsPreg() {
        return P(function () {
            var A = window.tnAnnoPups;
            return !!A && A.pregnant() && (A.told() || A.progress() >= 0.25);
        }, false);
    }
    function pregnant() { return pupsPreg() || P(function () { return anno.isPregnant(); }, false); }
    function heavy() {
        if (pupsPreg()) return P(function () { return window.tnAnnoPups.progress() >= 0.6; }, false);
        return P(function () { return anno.bellyRating() >= 15; }, false);
    }
    // Only Anno's Pups says whose pups they are: Steele's.
    function yourPups() { return pupsPreg(); }
    function annoDick() { return P(function () { return anno.hasCock(); }, false); }
    function taur() { return P(function () { return pc.isTaur(); }, false); }

    // Cock that fits Anno, or -1 with a hardlight strap-on, or null when neither.
    function tool() {
        var i = P(function () { return pc.hasCock() ? pc.cockThatFits(anno.vaginalCapacity()) : -1; }, -1);
        if (i >= 0) return i;
        if (settings.strapon && P(function () { return pc.hasHardLightEquipped(); }, false)) return -1;
        return null;
    }
    function cock(i) { return i >= 0 ? "[pc.cock " + i + "]" : "hardlight strap-on"; }
    function head(i) { return i >= 0 ? "[pc.cockHead " + i + "]" : "glowing tip of your strap-on"; }
    function knot(i) { return i >= 0 && P(function () { return pc.hasKnot(i); }, false); }
    function bigger(i) {
        if (i < 0) return false;
        return P(function () { return pc.cocks[i].cLength() > kaede.cocks[0].cLength() + 1; }, false);
    }

    /* ---------- Button (from TN_KaedeWatches_v3.4.mod) ---------- */
    // where: "shop" (Steele Tech on Tarkus), "bar" (Anon's on Tavros), "room" (Kaede's room on Canadia).
    function button(where) {
        if (!modOn() || !settings.on) return;
        var tip = "Like to Watch?";
        var t = tool();
        if (t === null) {
            addDisabledButton(3, "Like to Watch?", tip, settings.strapon ? "Requires a penis that fits Anno, or a hardlight strap-on." : "Requires a penis that fits Anno.");
            return;
        }
        addButton(3, "Like to Watch?", function () { intro(where); }, tip, "You fuck Anno. Kaede gets the best seat in the house to watch her girlfriend take it.");
    }

    /* ---------- Scene ---------- */
    function show() {
        P(function () { showBust(anno.bustString(!0), kaede.bustString(!0)); });
        P(function () { showName("Anno & Kaede"); });
        P(function () { author("Claude"); });
    }

    function intro(where) {
        clearOutput();
        show();
        var preg = pregnant(), mine = yourPups(), hus = huskar();
        var ask = pick({
            nice: "You clear your throat, a little sheepish. " + say("Actually... how would you two feel about something a little different? Anno and me, and Kaede... watches?"),
            mis: "A slow grin spreads across your face. " + say("I’ve got a better idea,") + " you say, looking right at the redhead. " + say("Kaede gets the best seat in the house. Front row. She just doesn’t get to touch."),
            hard: "You plant a hand on Anno’s hip and pull her up against you. " + say("Here’s how this goes,") + " you tell them. " + say("I fuck Anno. Red sits and watches.")
        });
        var kaedeA = "Kaede’s ears go flat against her head. " + say("W-watch? Like, just... sit there while you two...?") + " Her face goes as red as her hair, but she’s not saying no, and the bulge in her jeans is saying a whole lot of yes.";
        var annoA = "Anno, on the other hand, looks like Christmas came early. She leans in and nibbles the edge of her girlfriend’s ear. " + say("Oh, she’d <b>love</b> that. Wouldn’t you, Red? You’ve been telling me for years how hot it’d be to watch somebody really give it to me.");
        var bellyA = !preg ? "" : (mine
            ? "Anno rubs a hand over the curve of her belly and gives you a wink. " + say("Not like [pc.heShe] can knock me up any </i>more<i> than [pc.heShe] already has, babe.") + " Kaede makes a tiny strangled noise."
            : "Anno pats the round swell of her belly. " + say("And I’m already all knocked up, so there’s nothing left to worry about. Just a show."));
        var kaedeB = pick({
            nice: "Kaede chews her lip for a long moment. " + say("You... you’re sure that’s okay?") + "\n\n" + say("Only if it’s okay with you,") + " you tell her, and you mean it. That seems to settle it. She nods, tail starting to wag in spite of herself. " + say("Okay. Yeah. I want to watch."),
            mis: "Kaede huffs, crossing her arms. " + say("You two are the worst.") + " Her tail, sweeping back and forth behind her, says otherwise. " + say("...Fine. But I get the comfy chair."),
            hard: "Kaede opens her mouth to argue, takes one look at you, and closes it again. She swallows hard. " + say("...Yes, [pc.sir].") + " Anno lets out a delighted little whistle."
        });
        var go;
        if (where === "room") {
            go = "You don’t even have to go anywhere. Anno takes her girlfriend by the shoulders and steers her across her own room to the armchair in the corner, pushing her down into it with a kiss on the forehead. " + say("Stay, Red. Good girl.");
        } else {
            go = "You’re quick to follow the canid girls out of the " + (where === "shop" ? "shop and down a few decks to Anno’s place in the heart of the ship" : "bar and up a few decks to Kaede’s apartment on the station") + ". " +
                (hus ? "Anno sways her plush huskar hips the whole way there, making sure both of you get a good look at what you’re in for. Kaede can barely keep her eyes off it."
                    : "Anno holds Kaede’s hand the whole way there, but she keeps glancing back at you with a hungry little smile, and her tail never stops wagging.") +
                " The moment the door slides shut behind you, Anno commands the lights to dim " + say("to something sexy") + " and steers her girlfriend to an armchair facing the bed, pushing her down into it with a kiss on the forehead. " + say("Stay, Red. Good girl.");
        }
        output(para(ask, kaedeA, annoA, bellyA, kaedeB, go));
        P(function () { processTime(5); });
        P(function () { pc.changeLust(15); });
        clearMenu();
        addButton(0, "Next", main);
    }

    function main() {
        clearOutput();
        show();
        var i = tool();
        if (i === null) i = -1;
        var t = tone(), preg = pregnant(), big = heavy(), mine = yourPups(), hus = huskar(), tr = taur();
        var L = [];

        // Anno strips for both of you.
        var strip = "Anno turns to face you, grinning, and peels out of her clothes slowly enough that it’s clearly for Kaede’s benefit as much as yours. ";
        if (hus) strip += "Every inch of her is <i>more</i> now: her huge, heavy tits spill free and sway with every move, her thick thighs and plush ass jiggle as she steps out of her pants, and her extra-fluffy tail swishes behind her like a big white flag.";
        else strip += "Her uniform slides down to reveal her lean, athletic body, perky tits capped with stiff pink nipples, the white fur sleeves of her arms and legs, and that bushy tail swishing happily behind her.";
        if (preg) strip += big
            ? " Her belly is big and round with pups now, riding high and proud in front of her, and she cradles it with both hands as she shows it off."
            : " Her belly has a soft, rounded curve to it now, the first sign of the pups, and she rests a hand on it as she poses.";
        if (annoDick()) strip += " Her own cock bobs half-hard between her thighs, but tonight it’s just along for the ride.";
        strip += " In the armchair, Kaede makes a small, helpless noise. Anno hears it and smiles wider.";
        L.push(strip);

        L.push("You toss your [pc.gear] aside" + (i >= 0
            ? ", letting [pc.eachCock] spring free. Kaede’s eyes lock right onto your [pc.cock " + i + "]" + (bigger(i) ? ", and you watch her glance down at her own red rocket and back again, comparing. She swallows hard." : ", and she licks her lips without seeming to realize it.")
            : " and thumb your hardlight strap-on to life. It flickers into a glowing, solid shaft, and Kaede leans forward in her chair to get a better look at it.") + " Anno reaches over and gives you a slow, admiring stroke to get you ready. Her grip is warm and sure, and she keeps her eyes on Kaede the whole time.");

        L.push(pick({
            nice: "Before you start, you glance over at the armchair. Kaede’s already got her jeans open and her bright red cock in her fist, cheeks burning. " + say("You okay, Kaede?") + " " + say("Don’t stop on my account,") + " she squeaks. " + say("Seriously. Go.") + " Anno giggles.",
            mis: "You glance over at the armchair. Kaede’s already wriggling her jeans down her thighs, her bright red cock standing at attention. " + say("Comfy?") + " you ask. " + say("Shut up,") + " she mutters, wrapping a hand around herself. Anno laughs so hard she has to lean on you.",
            hard: "Kaede’s already fumbling with her zipper, her bright red cock straining for release. " + say("Hands on the armrests,") + " you tell her. She freezes. " + say("You can look. You don’t touch until I say.") + " With a whimper, Kaede grips the armrests, her cock twitching in her open fly. Anno shivers against you. " + say("Oh, boss, you’re </i>mean<i>. I love it.")
        }));

        // Getting into position.
        var pos;
        if (tr) {
            pos = preg
                ? "Anno kneels on the floor at the foot of the bed with a heap of pillows under her belly, cushioning her bump, and lifts her tail high. Facing Kaede, of course. You step over her, bracing your forelegs on the bed and lowering your tauric body over her until the " + head(i) + " is nestled against the hot, soaked lips of her " + "pussy."
                : "Anno bends over the edge of the bed, bracing herself on her elbows, and turns her face toward Kaede with a wink. You rear up and mount her from behind, forelegs planted on the mattress on either side of her as your tauric body settles over hers and your " + head(i) + " finds the hot, soaked lips of her pussy.";
        } else if (preg) {
            pos = "Anno lies down on her side at the edge of the bed, her " + (big ? "big, round" : "rounded") + " belly toward Kaede so her girlfriend can see every inch of it. You climb in behind her, hook her top leg over your arm, and line your " + head(i) + " up with the hot, soaked lips of her pussy.";
        } else {
            pos = "Anno crawls onto the bed on all fours, facing the armchair, so Kaede can see every expression on her face, and lifts her tail high for you. You climb in behind her, grab a handful of her " + (hus ? "plush, jiggling ass" : "taut ass") + ", and drag your " + head(i) + " through the hot, soaked lips of her pussy.";
        }
        L.push(pos + " " + say("Watch closely, Red,") + " Anno purrs. " + say("This is what you’ve been missing out on.") + " In the armchair, Kaede’s breath catches.");

        // In she goes.
        L.push(pick({
            nice: "You push in slowly, letting her feel every inch of your " + cock(i) + " as it spreads her open. Anno lets out a long, shuddering moan that has Kaede’s hand stuttering on her shaft. You take your time with her, rocking your hips in long, deep strokes, kissing the back of her neck, and every few thrusts you glance over at Kaede. She’s pumping her fist in time with you, eyes wide, mouth open.",
            mis: "You sink into her in one smooth thrust, and Anno yelps happily as your " + cock(i) + " fills her. " + say("See how she arches when I do this?") + " you ask Kaede, rolling your hips in a slow circle that has Anno whining and pushing back against you. " + say("Bet you didn’t know she made that sound.") + " " + say("Show-off,") + " Kaede groans, but she’s stroking herself faster now.",
            hard: "You take her in one hard thrust, burying your " + cock(i) + " to the hilt, and Anno cries out, claws digging into the sheets. You don’t give her time to adjust. You wind a hand into her snowy hair, turn her face toward the armchair, and start pounding her. " + say("Tell her who’s fucking you.") + " " + say("Y-you are, boss!") + " Anno gasps. " + say("You are! Fuck, Red, [pc.heShe]’s so </i>deep<i>!") + "\n\nKaede whimpers, knuckles white on the armrests, her neglected cock drooling pre down its length. Her hips keep twitching up off the cushion, chasing a touch that isn’t coming. She can’t take her eyes off the place where you and Anno meet. Every time you slam home, her whole body jerks like she felt it herself."
        }));
        L.push("You settle into a rhythm, and the room fills with the sounds of it: the wet slap of skin, the creak of the bed, Anno’s breathless little yips. Her tail keeps brushing against you, fluffy and frantic. Every so often she turns her head to look at Kaede, just to make sure her girlfriend is still watching. She always is. Each time their eyes meet, Anno clenches around you and moans a little louder.");

        // Body variations.
        if (hus) L.push(tr
            ? "Her huskar body takes your weight easily. Her thick ass ripples with every thrust of your flanks, her huge tits swinging beneath her, and her big fluffy tail beats against your chest. Every time you drive forward, she rocks back to meet you with a happy little grunt."
            : "Her huskar body is made for this. Her thick ass ripples with every thrust, her huge tits " + (preg ? "bouncing above her belly" : "swaying beneath her and dragging across the sheets") + ", and her big fluffy tail thumps against your stomach so hard you have to grab it and hold it out of the way, which only makes her howl louder. Kaede’s eyes follow every bounce. You can feel how much Anno loves showing off this body for her.");
        else L.push("She’s so wet it’s almost obscene. Every stroke squelches, and her juices run down her furry thighs. " + say("Ausar girls,") + " she pants over her shoulder, " + say("we get </i>wet<i>... gotta take those knots, you know...") + " Kaede, of all people, would know.");
        if (preg) L.push(mine
            ? "Anno’s belly sways with every thrust, and she cradles it with one hand, her head thrown back. " + say("Look at that, Red,") + " she moans. " + say("Look what [pc.heShe] did to me.") + " Kaede is staring at her girlfriend’s pregnant belly like she can’t look away, " + (t === "hard" ? "her hips twitching up off the chair at nothing." : "her fist flying.") + " You slide a hand over the curve of it yourself and feel the pups shift under your palm."
            : "Anno’s belly sways with every thrust, and she cradles it with one hand, keeping it steady. " + (t === "nice" ? "You ease off the pace a little, careful with her, and she reaches back to squeeze your hand." : "She doesn’t want you to slow down at all, though, and tells you so in no uncertain terms.") + " Kaede is staring at her girlfriend’s pregnant belly like she can’t look away. Anno catches her looking and blows her a kiss.");

        L.push(pick({
            nice: "Kaede has stopped pretending to be shy about it. She’s slouched down in the armchair with her legs spread, stroking herself in slow, tight pulls that match your thrusts. Her ears are pinned back and her tail is thumping against the cushion. Every time Anno moans, Kaede moans with her. It’s hard to tell which of them is enjoying this more.",
            mis: "Kaede keeps trying to look cool about it, and keeps failing. She’s got one hand on her cock and the other clamped over her own mouth, trying to stay quiet. It doesn’t work. Every time you hit Anno just right, a muffled whine leaks out from behind Kaede’s fingers. You make a point of hitting Anno just right as often as you can.",
            hard: "Kaede is trembling in the armchair, still gripping the armrests like you told her. Her cock is flushed dark red and leaking steadily onto her stomach. She’s biting her lip so hard it must hurt. Every few seconds she looks at you, pleading, and every time you just shake your head. She whimpers and keeps watching."
        }));

        // Building up.
        L.push(pick({
            nice: "Anno’s getting louder, more desperate, and you reach around to find her clit. " + say("Kaede,") + " she whines, reaching a hand toward the armchair. " + say("Kaede, babe, I’m gonna...") + " Kaede leans forward, almost out of her chair, as if she could catch her. You rub Anno in quick little circles and drive into her harder.",
            mis: "Anno’s getting close, and you know it, so of course you slow right down. She whines. Kaede whines. You grin at both of them. " + say("Ask nicely. Both of you.") + " " + say("Please, boss!") + " Anno begs instantly. " + say("Please,") + " Kaede mumbles, so red she’s practically glowing. That’ll do.",
            hard: "Anno is a wreck, drooling into the sheets, and you can feel her starting to clench around you. Her legs are shaking so hard you have to hold her up. You lean down beside her ear and say, loud enough for Kaede to hear, " + say("Cum for me. Let her see it.") + " Anno sobs with relief."
        }));

        // Climax.
        var cumA = (t === "hard" ? "Anno doesn’t need telling twice." : "Anno doesn’t last much longer.") + " She throws her head back and howls, her pussy clamping down on your " + cock(i) + " in hard, rippling waves, and a gush of fem-cum splashes across your thighs and the sheets. Her whole body shakes with it. Over in the armchair, Kaede lets out a strangled moan just from watching.";
        L.push(cumA);
        if (i >= 0) {
            var c = knot(i)
                ? "The feel of her milking you drags you right over the edge after her. You slam forward one last time, forcing your [pc.knot " + i + "] past her lips with a lewd pop, and tie her as your [pc.cock " + i + "] erupts, pumping thick ropes of [pc.cum] deep into her. Anno’s eyes roll back. " + say("Knotted,") + " she slurs happily at Kaede. " + say("Look, Red. [pc.HeShe] knotted me.")
                : "The feel of her milking you drags you right over the edge after her. You bury yourself to the hilt and cum, your [pc.cock " + i + "] throbbing as it pumps thick ropes of [pc.cum] deep into her. Anno moans long and low, shivering with every pulse. You hold her hips tight against you until you’re completely spent.";
            if (P(function () { return pc.cumQ() >= 1500; }, false)) c += " You just keep going, and going, until it’s spurting back out around your shaft and running down her thighs in thick rivers.";
            if (preg) c += mine ? " " + say("The pups’ [pc.daddyMommy] sure knows how to top a girl up,") + " Anno giggles weakly." : "";
            L.push(c);
        } else {
            L.push("The hardlight’s feedback hums through your crotch as she squeezes it, and her orgasm drags yours along with it. You buck into her through it, shuddering, until the two of you are trembling together. The strap-on flickers as you finally ease off. Anno giggles breathlessly into the sheets.");
        }

        L.push(pick({
            nice: "That’s all it takes for Kaede. With a strangled little yelp she cums too, her red cock spurting all over her own stomach and fist as she watches her girlfriend come apart on your " + (i >= 0 ? "cock" : "strap-on") + ". She keeps stroking through it, gasping, until she’s completely wrung out. Then she sinks back in the armchair with a dazed smile. Anno blows her a shaky kiss.",
            mis: "Kaede doesn’t last a second longer. She cums with a whimper, her red cock spurting all over her own stomach, and slumps in the chair like her strings were cut. " + say("Nice aim,") + " you tell her. She throws a pillow at you.",
            hard: "You look over at Kaede, still gripping the armrests, her cock purple and drooling. " + say("Now.") + " She barely gets her hand around it before she cums with a sob, spurting all over her own stomach in two strokes. Then she slumps in the chair, panting, and whispers a thank you."
        }));

        // Aftercare.
        var lastA = pick({
            nice: "When you can move again, you wave Kaede over. She stumbles out of the chair and crawls into bed with you, and Anno pulls her right in, kissing her sloppily. " + say("Was that okay, Red?") + " Anno asks her softly. Kaede nods against her mouth, not quite able to talk yet.\n\n" + say("That was...") + " Kaede buries her burning face in Anno’s " + (hus ? "huge chest" : "neck") + ". " + say("That was really, really hot. Thank you.") + " You hold them both until their tails stop wagging and they drift off.",
            mis: (i >= 0
                ? "When you finally pull out, a thick trickle of [pc.cum] runs out of Anno’s well-fucked pussy. You crook a finger at the armchair. " + say("Hey, Red. Your girlfriend’s a mess. Think you could help her out?") + " Kaede goes even redder, if that’s possible.\n\nKaede looks at you, then at the mess, then at Anno, who just spreads her legs with a lazy grin. With a whine, Kaede crawls over and buries her face between her girlfriend’s thighs. Anno pets her ears the whole time. " + say("Good girl, Red. Good girl.")
                : "When you finally pull out, Anno flops onto her back and holds her arms out for Kaede, who scrambles into them. " + say("Same time next week?") + " you ask. Kaede groans into Anno’s chest. Anno laughs. " + say("Same time next week,") + " she agrees."),
            hard: "You pull out and stand, leaving Anno sprawled and panting on the bed" + (i >= 0 ? ", your [pc.cum] leaking out of her" : "") + ". You look down at Kaede. " + say("She’s all yours now. Try to keep up.") + " Kaede lets out a shaky breath.\n\nKaede scrambles out of the chair and into bed with her girlfriend, and Anno wraps her up in a hug, laughing breathlessly. " + say("Aw, Red. You did </i>so<i> good watching.") + " Kaede hides her face in Anno’s fur, tail wagging."
        });
        L.push(lastA);
        L.push((t === "nice" ? "When you wake up a while later, you slip out from between them, gather up your [pc.gear]" : "You gather up your [pc.gear]") + ", leaving the two of them tangled together, and head out with a satisfied grin. Anno is already snoring softly, one arm thrown over her girlfriend. Kaede opens one eye as you go and gives you a sleepy little wave. Her tail thumps the mattress twice before she drifts off again.");

        output(para.apply(null, L));

        P(function () { if (i >= 0) anno.loadInCunt(pc, i); });
        P(function () { pc.orgasm(); });
        P(function () { anno.orgasm(); });
        P(function () { kaede.orgasm(); });
        P(function () { anno.sexed(1); });
        P(function () { IncrementFlag("ANNO_X_KAEDE_THREESOMED"); });
        P(function () { IncrementFlag("TN_KAEDE_WATCHES"); });
        P(function () { processTime(45 + rand(15)); });
        dbg("scene done: tone " + t + ", huskar " + hus + ", pregnant " + preg + ", tool " + i);
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    }

    /* ---------- Settings page ---------- */
    var TONES = [["game", "Game’s personality"], ["nice", "Always nice"], ["mis", "Always mischievous"], ["hard", "Always hard"]];
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        var about = "“Like to Watch?” sits next to Fuck Them, Service Kaede and Watch whenever Anno and Kaede offer a threesome: Steele Tech on Tarkus, Anon’s bar on Tavros, and Kaede’s room on Canadia Station. Steele fucks Anno while Kaede watches.";
        var seen = P(function () { return Number(flags.TN_KAEDE_WATCHES) || 0; }, 0);
        if (MK) {
            MK.ensureStyle();
            return MK.page(MK.text(about) + MK.status("<b>Times Kaede watched:</b> " + seen) +
                MK.heading("Settings") +
                MK.check("on", settings.on, "<b>Show the button</b>", "Off hides “Like to Watch?”.") +
                MK.choose("tone", "<b>Steele’s tone</b>", TONES, settings.tone, "Game’s personality uses nice, mischievous or hard from your choices.") +
                MK.check("strapon", settings.strapon, "<b>Hardlight strap-on</b>", "Used when no cock fits Anno."));
        }
        return about + "\n<b>Times Kaede watched:</b> " + seen +
            "\n<b>Button:</b> " + (settings.on ? "On" : "Off") + "<button data-mod-act=\"on\">" + (settings.on ? "Hide Button" : "Show Button") + "</button>" +
            "\n<b>Steele’s tone:</b> " + TONES.filter(function (x) { return x[0] === settings.tone; })[0][1] + "<button data-mod-act=\"tone\">Change Tone</button>" +
            "\n<b>Hardlight strap-on:</b> " + (settings.strapon ? "Allowed" : "Not used") + "<button data-mod-act=\"strapon\">" + (settings.strapon ? "Don’t Use It" : "Allow It") + "</button>";
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, {
            on: function (v) { settings.on = !!v; saveSettings(); },
            tone: function (v) { if (TONES.some(function (x) { return x[0] === v; })) { settings.tone = v; saveSettings(); } },
            strapon: function (v) { settings.strapon = !!v; saveSettings(); }
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "“Like to Watch?” in Anno & Kaede’s threesome menus: Steele fucks Anno while Kaede watches.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "on") settings.on = !settings.on;
                if (act === "strapon") settings.strapon = !settings.strapon;
                if (act === "tone") {
                    var k = TONES.map(function (x) { return x[0]; });
                    settings.tone = k[(k.indexOf(settings.tone) + 1) % k.length];
                }
                saveSettings();
                return true;
            }
        });
        return true;
    }

    window.tnKaedeWatches = {
        button: button,
        settings: settings,
        _test: { intro: intro, main: main, tone: tone, tool: tool, pregnant: pregnant, heavy: heavy, yourPups: yourPups, pageHtml: pageHtml }
    };
    window.tnKaedeWatchesButton = button;

    var tries = 0;
    (function boot() { if (!register() && tries++ < 120) setTimeout(boot, 500); })();
    dbg("loaded");
})();
