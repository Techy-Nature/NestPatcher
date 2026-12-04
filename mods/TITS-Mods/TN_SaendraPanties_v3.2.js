/* TN Saendra's Panties for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   In the base game the only way to get Saendra's panties is the scene you get after talking
   her into growing a cock. This mod adds a way that doesn't need that: once her affection
   is at its max, she finally lets Steele have her pussy, and gives you her panties the
   morning after.

   - Where: Saendra's Sex menu (Sex at the bar, then "how do you want me, hero?"), slot 12,
     "Her Pussy". TN_SaendraPanties_v3.2.mod adds the button through the hooks below.
   - When: her affection at 100% (her cap is 69% until her ship is sorted out in her quest,
     then 100%). Setting: "Her max" instead unlocks it as soon as she's at whatever her cap
     is right now, so 69% before the Phoenix is fixed.
   - First time: she tells Steele why she always steers them to her ass (the back door is for
     fun; her pussy is for people she's sweet on), then asks if you want it.
       Make Love: the scene, then the morning after she gives you her panties.
       Back Off: she's touched you asked; you go to her normal Sex menu. Ask again any time.
   - The scene: with a cock (one that fits if you have one), sex with her on her back, or on
     all fours at the edge of the bed for taurs; nagas coil around her legs. Without a cock,
     you eat her out (and with a pussy, she returns the favor with her fingers). Her cock, if
     she has one, gets its own lines. She can't get pregnant (her fertility is 0 in the game).
   - Afterwards Her Pussy stays in her Sex menu as a normal, repeatable scene, with a shorter
     start and a different morning. Each time counts as sex with her (SAENDRA TIMES SEXED) and
     adds affection like her other scenes.
   - Panties: the same key item the game's futa scene gives (PantyData "Saendra"). If you
     already have them, she just keeps that pair.
   - Flags (saved in your save): TN_SAEN_PUSSY (times you've had her pussy),
     TN_SAEN_PUSSY_ASKED (1 = she's told you why). Setting (this device): tn.saendraPanties.v1.
   - Turned off (Android switch): the button goes away. The panties stay yours.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnSaenPussy) return;

    var MOD_ID = "TN_SaendraPanties";
    var NAME = "Saendra's Panties";
    var STORE = "tn.saendraPanties.v1";
    var AUTHOR = "Techy-Nest";
    var SLOT = 12;

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [SaendraPanties] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SaendraPanties] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function S() { return window.saendra; }
    function PC() { return window.pc; }
    function say(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { unlock: "100" };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.unlock === "max") s.unlock = "max";
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // Her affection
    // ---------------------------------------------------------------------------
    function affection() {
        return P(function () { return Number(window.saendraAffection()); }, Number(F()["SAENDRA AFFECTION"]) || 0) || 0;
    }
    function cap() {
        var c = Number(F().SAENDRA_MAX_AFFECTION);
        return isFinite(c) && c > 0 ? c : 69;
    }
    function needed() { return settings.unlock === "max" ? Math.min(cap(), 100) : 100; }
    function unlocked() { return affection() >= needed(); }
    function times() { return Number(F().TN_SAEN_PUSSY) || 0; }

    function pantyName() { return P(function () { return window.PantyData.get("Saendra").panty; }, null); }
    function hasPanties() {
        var name = pantyName();
        return !!name && P(function () { return PC().hasKeyItem(name); }, false);
    }

    // ---------------------------------------------------------------------------
    // The button (TN_SaendraPanties_v3.2.mod calls this at the end of her Sex menu)
    // ---------------------------------------------------------------------------
    function sexMenu() {
        if (!modOn() || !S()) return;
        if (unlocked()) {
            var tip = times() > 0 ? "Make love to Saen again." :
                (F().TN_SAEN_PUSSY_ASKED ? "Ask Saen again whether she’ll let you have her pussy." :
                    "Saen always steers you around to her back door. Ask her why.");
            addButton(SLOT, "Her Pussy", herPussy, "Her Pussy", tip);
        } else {
            addDisabledButton(SLOT, "Her Pussy", "Her Pussy",
                "Saen always steers you around to her back door. Maybe once she trusts you completely..." +
                " (Affection " + Math.floor(affection()) + "% of " + needed() + "%" +
                (needed() > cap() ? "; she can’t go past " + cap() + "% until her ship is sorted out" : "") + ".)");
        }
    }

    function head() {
        clearOutput();
        P(function () { author(AUTHOR); });
        P(function () { S().showAll(true); });
    }
    function back() {
        if (typeof window.tnSaenSexMenu === "function") window.tnSaenSexMenu();
        else { clearMenu(); addButton(0, "Next", window.mainGameMenu); }
    }

    // ---------------------------------------------------------------------------
    // Asking her
    // ---------------------------------------------------------------------------
    function herPussy() {
        if (times() > 0) return repeatStart();
        if (F().TN_SAEN_PUSSY_ASKED) return askAgain();
        return askFirst();
    }

    function askFirst() {
        var s = S();
        head();
        out("Your hands wander down Saen’s body as she squirms beneath you, past the soft swell of her stomach and the belt you finally managed to get open. She’s soaking wet; you can feel the heat rolling off her before your fingers ever get there");
        if (P(function () { return s.hasCock(); }, false)) out(", her bristly cock throbbing hard against your wrist");
        out(". But the moment your fingertips brush the lips of her pussy, a chrome hand closes around your wrist.");
        out("\n\nIt isn’t a hard grip. It never is. Saen just guides you back the way she always does, rolling her hips until your hand is full of her soft, squishy butt instead. " + say("Mmm, wrong door, hero,") + " she purrs. " + say("Back entrance is open for business."));
        out("\n\nThis time, you don’t let her steer you. You leave your hand where it is and ask her, quietly, why she always does that.");
        out("\n\nSaen blinks up at you. For a second you think she’s going to laugh it off; the grin is already halfway onto her face. Then it falters, and her tall gray ears fold back into her fiery hair. She lets go of your wrist and props herself up on her elbows, both tails curling around her own thighs.");
        out("\n\n" + say("...Noticed that, huh?") + " She looks at the wall instead of you. " + say("It’s dumb. Okay? It’s really dumb, coming from me."));
        out("\n\nYou tell her you’d like to hear it anyway.");
        out("\n\nSaen huffs, blowing a stray lock of red hair out of her eyes. " + say("Back door’s for fun. Anybody who buys me a drink and makes me laugh can have a go, and it doesn’t mean a damn thing. That’s how I like it. But this...") + " She drags her claws lightly over her own mound, then pulls her hand away like it’s hot. " + say("This is for people I’m sweet on. And I don’t get sweet on people. Spacer life, you know? People leave. Ships blow up. Easier to keep the one thing that’s mine, mine."));
        out("\n\nBefore you can answer, she taps the screen on her metal wrist. Valeria’s little holo-form flickers up, opens her mouth, and gets cut off with " + say("Privacy mode, pixel-butt.") + " The hologram rolls her eyes and winks out, though not before flashing you a delighted thumbs-up behind her friend’s back.");
        out("\n\nSaen turns back to you. Her freckled cheeks are glowing as red as her hair: the same shy blush you get out of her when you kiss her down in the bar. " + say("But it’s you,") + " she says, softer than you’ve ever heard her talk. " + say("You stuck around. Every damn time. So... yeah. If you want it, hero, it’s yours. Just don’t make it weird, okay?"));
        F().TN_SAEN_PUSSY_ASKED = 1;
        P(function () { processTime(4); });
        choices();
    }

    function askAgain() {
        head();
        out("Your hand drifts down between Saen’s legs, and her chrome fingers close around your wrist the way they always do... and then, slowly, they let go.");
        out("\n\n" + say("Still asking, huh?") + " Saen murmurs. She’s blushing again, ears flat, but she doesn’t look away this time. " + say("You’re a real pain in my ass, you know that? And not the fun kind.") + " A crooked little smile tugs at her lips. " + say("Offer’s still open, hero. If you want it."));
        P(function () { processTime(2); });
        choices();
    }

    function choices() {
        clearMenu();
        addButton(0, "Make Love", makeLove, "Make Love", "Take her up on it. Gently.");
        addButton(1, "Back Off", backOff, "Back Off", "Tell her she doesn’t have to. Her pussy can stay hers.");
    }

    function backOff() {
        head();
        out("You shake your head and smooth a hand down her flank, and tell her she doesn’t owe you anything. If she wants to keep that one thing hers, that’s fine by you.");
        out("\n\nSaen stares at you for a long moment. Then she grabs you by the back of the neck and kisses you, hard. " + say("See, that,") + " she mutters against your lips, " + say("is exactly why I offered.") + " She flops back onto the pillow, and the grin comes back in full force. " + say("Ask me again some time, okay? Now. You still owe me a good time, hero. How do you want me?"));
        P(function () { processTime(1); });
        back();
    }

    function repeatStart() {
        head();
        out("This time, when your hand drifts down between Saen’s legs, she catches your wrist and guides it the rest of the way herself, pressing your fingers against her slick, swollen lips with a happy little shiver.");
        out("\n\n" + say("Yeah, yeah. I know what you’re after,") + " she purrs, tapping Valeria into privacy mode without even looking. " + say("Still just for you, hero. Come here."));
        P(function () { processTime(1); });
        clearMenu();
        addButton(0, "Next", makeLove);
    }

    // ---------------------------------------------------------------------------
    // The scene
    // ---------------------------------------------------------------------------
    function cockIndex(pc, s) {
        if (!P(function () { return pc.hasCock(); }, false)) return -1;
        var cap = P(function () { return s.vaginalCapacity(0); }, 400);
        var i = P(function () { return pc.cockThatFits(cap); }, -1);
        if (i < 0) i = P(function () { return pc.smallestCockIndex(); }, 0);
        return i;
    }

    function makeLove() {
        var pc = PC(), s = S();
        var first = times() === 0;
        var x = cockIndex(pc, s);
        var taur = P(function () { return pc.isTaur(); }, false);
        var naga = !taur && P(function () { return pc.isNaga(); }, false);
        var herCock = P(function () { return s.hasCock(); }, false);
        head();

        if (first) out("You kiss her, slow and unhurried, until the tension finally runs out of her shoulders and she melts back into the sheets. ");
        else out("You kiss her deep, and she hums against your lips, already arching up into you. ");
        out("Then you start working your way down: her jaw, her throat, the soft leather of her choker, until the little golden bells hanging from it jingle against your cheek. Her big, pillowy breasts are next, and you take your time with each of them, rolling one perky pink nipple between your lips while your hand finds its way back down between her thighs.");
        out("\n\nThis time, nobody stops you. Your fingers part her lips and slide right in, and Saen’s whole body goes taut. She’s hot and impossibly wet inside, tighter than you’d have guessed for a girl who talks the way she does, and her inner walls flutter around your fingers like she’s forgotten what to do with them. " + say("Oh... oh, stars,") + " she breathes, claws digging into your shoulders. " + say("Okay. Okay, that’s... yeah. Keep doing that."));
        if (herCock) out(" Her bristly kitty-cock jerks against her stomach with every curl of your fingers, drooling a steady trickle of pre into her navel. For once, she doesn’t even reach for it.");
        out("\n\nYou keep doing that, until her hips are rocking up into your hand on their own and her tails are thrashing against the mattress.");

        if (x >= 0) withCock(pc, s, x, taur, naga, herCock, first);
        else withMouth(pc, s, taur, herCock, first);

        if (first) F().TN_SAEN_PUSSY = 1;
        else F().TN_SAEN_PUSSY = times() + 1;
        P(function () {
            if (F()["SAENDRA TIMES SEXED"] === undefined) F()["SAENDRA TIMES SEXED"] = 0;
            F()["SAENDRA TIMES SEXED"]++;
        });
        P(function () { processTime(40 + rand(20)); });
        clearMenu();
        addButton(0, "Next", first ? morningFirst : morningAgain);
    }

    function withCock(pc, s, x, taur, naga, herCock, first) {
        var tooBig = P(function () { return pc.cockVolume(x) > s.vaginalCapacity(0); }, false);
        if (taur) {
            out("\n\nWhen you finally pull your fingers free, Saen whines, then catches sight of your tauric body and laughs breathlessly. " + say("Right. Logistics.") + " She rolls over and crawls to the edge of the bed on all fours, hiking her soft butt up and pulling both tails aside, and looks back at you over her shoulder. " + say("Don’t get the wrong idea. It’s still the front door. You just gotta come around the back to get there."));
            out("\n\nYou step up over her, forelegs planted on either side of the bed, and feel your way forward until your [pc.cockHead " + x + "] presses against her slick, waiting lips. Saen’s breath catches. Then she pushes back against you, and you sink into her.");
        } else {
            out("\n\nWhen you finally pull your fingers free, Saen whines at the loss, but you’re already settling between her long legs. Her furred calves hook around your " + (naga ? "coils" : "[pc.hips]") + ", and you line your [pc.cockHead " + x + "] up with her slick, swollen lips. She swallows hard, eyes locked on yours. Then her hands find your [pc.butt] and pull you in.");
            if (naga) out(" Your long tail winds around her legs as you sink into her, loop after loop, until she’s wrapped up in you from the hips down.");
        }
        if (tooBig) out("\n\nYou only get part of your [pc.cock " + x + "] inside before she’s stretched taut around you, gasping, her pussy squeezing your girth like a vice. " + say("Fuck, you’re big,") + " she groans, half laughing. " + say("Doesn’t matter. Don’t you dare stop."));
        else out("\n\nShe takes you inch by slow inch, until your [pc.cock " + x + "] is buried in her to the hilt and her pussy is squeezing you from base to tip. " + say("Forgot how good that feels,") + " she whispers, almost to herself. " + say("Or maybe it never felt like this. Don’t you dare stop."));
        if (first) out(" The tough-talking captain is shaking, just a little, and when you go still to let her get used to you, she pulls you down into a kiss instead of telling you off for it.");

        if (taur) {
            out("\n\nYou start to move, slow and deep, and Saen meets every thrust, rocking back into your hindquarters. Her tails wrap up around your flanks to hold you close, and she keeps twisting around to look back at you, like she can’t stand not seeing your face. Every time you bottom out, the bells on her choker jingle, and every time you pull back, she makes a needy little sound she’d probably deny making.");
        } else {
            out("\n\nYou start to move, slow and deep, and Saen meets every thrust. There’s none of the usual dirty talk, none of her cocky grins; she just holds onto you, tails wrapped around your " + (naga ? "body" : "[pc.legOrLegs]") + ", green eyes half-lidded and fixed on your face. Every time you bottom out, the golden bells on her choker jingle, and every time you pull back, she makes a needy little sound she’d probably deny making.");
        }
        if (herCock) out(" Her cock " + (taur ? "bounces under her with every thrust, spattering the sheets with pre" : "is trapped between your bellies, smearing pre across you both") + ", but she seems to have forgotten she has one.");
        out("\n\nShe goes over the edge first. You feel it coming in the way she clenches, tighter and tighter, until she throws her head back with a cry that probably carries right down the stairs to the bar. Her pussy milks your [pc.cock " + x + "] in long, rippling waves");
        if (herCock) out(", and her cock erupts untouched, spraying thick ropes of hot spunk " + (taur ? "all over the sheets beneath her" : "across her stomach and yours"));
        out(".");
        out("\n\nThat’s all it takes to drag you down with her. " + say("Inside,") + " she gasps, " + (taur ? "reaching back to grab a fistful of your flank" : "locking her legs tight around you") + ". " + say("Want it inside. Please.") + " You couldn’t pull out now if you tried. You thrust deep one last time and let go, pumping your [pc.cumNoun] into her quivering pussy");
        if (P(function () { return pc.cumQ() >= 1000; }, false)) out(" until it gushes back out around your shaft and soaks the bed beneath you");
        out(" while she shivers and moans through every pulse.");
        P(function () { s.loadInCunt(pc, 0); });
        P(function () { pc.orgasm(); });
        P(function () { s.orgasm(); });
        out("\n\nAfterwards, " + (taur ? "she slides out from under you and pulls you down onto the bed beside her as best she can" : "you collapse together in a sweaty heap") + ". Saen curls into you, both tails draped over your " + (taur ? "flank" : "[pc.legOrLegs]") + ", and buries her face in your neck. " + (first ? say("Told you,") + " she mumbles. " + say("Dumb. Totally worth it, though.") : say("Mmm. Still just for you,") + " she mumbles, already half asleep.") + " You hold her until her breathing slows, and before long, you drift off right along with her.");
    }

    function withMouth(pc, s, taur, herCock, first) {
        if (taur) out("\n\nWhen you finally pull your fingers free, you fold your forelegs and kneel beside the bed, and Saen gets the idea at once: she scoots to the edge of the mattress and hooks her legs over your shoulders, bringing her dripping pussy right up to your face.");
        else out("\n\nWhen you finally pull your fingers free, you keep kissing your way down: over the soft curve of her stomach, along the inside of one pale thigh, until you’re lying between her legs and her pussy is right in front of your face, flushed and dripping.");
        out(" " + say("Oh, you are <i>not</i>...") + " Saen starts, and then your [pc.tongue] slides between her lips, and whatever she was going to say melts into a long, shuddering moan.");
        out("\n\nShe tastes sweet and musky and wonderful, and you take your time with her. You lap slowly up her slit, swirl your tongue around her stiff little clit, and push your fingers back inside her while you suck on it, curling them until she squeals. Her thighs clamp around your head, her furred calves crossing behind your back, and one silvery hand " + (P(function () { return pc.hasHair(); }, true) ? "knots in your [pc.hair]" : "presses against the back of your head") + ", holding you right where she wants you. " + say("Don’t stop. Don’t stop, don’t stop, don’t you <i>dare</i>..."));
        if (herCock) out(" Her bristly cock bobs above your nose, drooling pre onto her stomach. She doesn’t touch it once.");
        out("\n\nYou don’t stop. Saen comes apart on your tongue with a cry that probably carries all the way down to the bar, back arching off the bed, pussy clenching hard around your fingers and gushing her sweet juices all over your lips and chin");
        if (herCock) out(", while her cock fires off thick, untouched ropes of cum across her own heaving breasts");
        out(". You lick her through every last aftershock, until she’s twitching and laughing and pushing weakly at your head.");
        P(function () { pc.girlCumInMouth(s); });
        P(function () { s.orgasm(); });
        out("\n\nThen she drags you up " + (taur ? "onto the bed" : "her body") + " and kisses you, licking her own taste off your lips without the slightest shame. " + (first ? say("Okay,") + " she pants. " + say("Okay. That was... yeah. Worth the wait.") : say("Mmm. Missed that tongue,") + " she pants."));
        if (P(function () { return pc.hasVagina(); }, false)) {
            out(" Her hand slips between your [pc.legOrLegs], and her chrome fingers find your [pc.cunt] already soaked. " + say("Your turn, hero.") + " She doesn’t let up until you’re shaking and crying out against her shoulder, cumming hard around her fingers.");
            P(function () { pc.orgasm(); });
        } else {
            P(function () { pc.changeLust(20); });
        }
        out("\n\nAfterwards, Saen curls up against you, both tails draped over your " + (taur ? "flank" : "[pc.legOrLegs]") + ", and buries her face in your neck. You hold her until her breathing slows, and before long, you drift off right along with her.");
    }

    // ---------------------------------------------------------------------------
    // The morning after
    // ---------------------------------------------------------------------------
    function morningFirst() {
        head();
        out("You wake up alone in the big bed, to the sight of Saen half-dressed and hunting around the floor for her vest. She catches you watching, and for once she doesn’t even pretend she isn’t blushing.");
        out("\n\n" + say("Morning, hero.") + " She plucks something bright pink out of the pile of clothes by the bed, twirls it around one claw... and flings it straight at your face. Her panties, ultra-tight and still warm.");
        if (hasPanties()) {
            out("\n\n" + say("Souvenir. Wait.") + " She squints at you. " + say("You’ve still got the last pair I gave you, don’t you? Pervert.") + " Laughing, she snatches them back and stuffs them into her pocket instead.");
        } else {
            out("\n\n" + say("Keep those. Call it a souvenir.") + " Her grin goes crooked. " + say("Proof you got somewhere nobody else gets to go. And if you show ‘em off to anybody down at the bar, I’m gonna shoot you. Lovingly."));
            out("\n\n<b>You’ve acquired Saendra’s panties!</b>");
            var name = pantyName();
            if (name) P(function () { PC().createKeyItem(name); });
            else dbg("PantyData has no Saendra entry; no key item given");
        }
        out("\n\nShe yanks her pants up (nothing underneath them, you can’t help but notice), shrugs into her vest, and leans over to plant a kiss on your forehead. " + say("Thanks, [pc.name]. For asking. I mean it.") + " Then she’s out the door, calling over her shoulder for you to lock up when you can feel your legs again.");
        out("\n\nYou spend a few minutes gathering your things");
        if (!P(function () { return PC().isNude(); }, false)) out(" and dressing");
        out(" before you follow her down to the bar.");
        finish();
    }

    function morningAgain() {
        head();
        out("You wake up after a short nap, still tangled up in the sheets that smell like her. Saen is sitting on the edge of the bed, buttoning her blouse and humming something tuneless. When she sees you’re awake, she leans over and kisses you, slow and lingering.");
        out("\n\n" + say("Still mine, you know,") + " she says, nodding down at her lap. " + say("That one’s just for you. Don’t let it go to your head, hero.") + " She grabs her keys off the counter with a wink, telling you to let yourself out when you’re ready.");
        out("\n\nYou spend a few minutes gathering your things");
        if (!P(function () { return PC().isNude(); }, false)) out(" and dressing");
        out(" before you follow her down to the bar.");
        finish();
    }

    function finish() {
        P(function () { window.saendraAffection(5); });
        P(function () { processTime(60 + rand(30)); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Settings page
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var html = "Saendra’s panties without making her a futa. In her Sex menu, <b>Her Pussy</b> unlocks once her affection is high enough. The first time, she tells you why she keeps her pussy to herself and lets you have it, and the morning after she gives you her panties. After that it stays as a normal scene.";
        if (F()["SAEN MET AT THE BAR"] !== undefined) {
            html += "\n\nHer affection now: " + Math.floor(affection()) + "% (she can reach " + cap() + "% right now). " +
                (unlocked() ? "Her Pussy is unlocked." : "Her Pussy needs " + needed() + "%.") +
                (times() > 0 ? " You’ve had her pussy " + times() + (times() === 1 ? " time." : " times.") : "") +
                (hasPanties() ? " You have her panties." : "");
        }
        html += "\n\n<b>Unlocks at: " + (settings.unlock === "max" ? "Her max" : "100% affection") + "</b>\n" +
            (settings.unlock === "max" ? "As soon as her affection is at her current cap (69% until her ship is sorted out in her quest, 100% after)." :
                "At 100% affection, which she can only reach after her ship is sorted out in her quest.");
        html += '<button type="button" data-mod-act="unlock">Unlocks at: ' + (settings.unlock === "max" ? "Her max" : "100%") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "At max affection, Saendra lets Steele have her pussy and gives you her panties. No futa needed.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "unlock") { settings.unlock = settings.unlock === "max" ? "100" : "max"; save(); return true; }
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

    window.tnSaenPussy = {
        sexMenu: sexMenu,
        unlocked: unlocked,
        settings: function () { return { unlock: settings.unlock }; },
        // for testing from the console
        _herPussy: herPussy,
        _makeLove: makeLove,
        _morningFirst: morningFirst,
        _page: pageHtml
    };
})();
