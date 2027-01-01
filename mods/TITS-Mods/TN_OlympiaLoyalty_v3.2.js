/* TN Olympia's Loyalty for Trials in Tainted Space (Modv3.2, TiTS 0.9.168 / 0.9.169).
   v3.2: "Double Dick" (slot 7) in her crew menu once she's loyal, for Steeles with two or
   more cocks. Needs TN_MultiDick_v3.2.js; without it the button doesn't show.
   Dr. Teyaal wired Olympia's reward loop to the Sidewinder. Her "Current Work" talk says
   she would rewrite those parameters if she could. Steele can help her do it.

   - Talk > "Your Code" (after Steele has heard Current Work).
       Tech Specialist: always. Smuggler / Kineticist: 20+ Intelligence. Mercenary: locked.
   - Steele only opens Teyaal's lock; Olympia writes the new parameters herself and ties her
     loyalty to Steele personally. A No (Not Yet) is fine, ask again any time.
   - Optional "Test It" sex scene right after: biped, taur and naga versions.
   - Afterwards she follows Steele to any ship. Her menu gets "Posting": Steele can tell her
     to stay with the current ship or another ship Steele owns, or to follow again.
   - The Sidewinder can be stored, swapped or sold like any ship. The ship she's staying on
     can't be sold while she lives aboard.

   Flags: TN_OLYMPIA_WORK_TALK (heard Current Work), TN_OLYMPIA_LOYAL (1 = reprogrammed),
   TN_OLYMPIA_STAY (ship key "Class|Name" she stays with; unset = follows Steele),
   TN_OLYMPIA_LASTSHIP (ship key she was last aboard), TN_OLYMPIA_MOVES (times she moved
   ship with Steele), TN_OLYMPIA_TESTED (did the Test It scene), TN_OLYMPIA_DD (Double
   Dick count).
   Toggle: Options > Android Mods > "Olympia's Loyalty". Off hides Your Code only; a done
   reprogram stays (her ship behaviour is save data, not a switch).
   Patches: TN_OlympiaLoyalty_v3.1.mod.
*/
(function () {
    "use strict";
    if (window.tnOlympiaLoyalty) return;

    var MOD_ID = "tn-olympia-loyalty";
    var NAME = "Olympia's Loyalty";

    function active() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function dbg(msg) {
        try { console.info("[TN] [Olympia Loyalty] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Olympia Loyalty] " + msg); } catch (e) {}
    }
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }

    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------
    function o(t) { output(t); }
    function p(t) { output("\n\n" + t); }
    function head() { olympia.showAll(); author("Neston"); }
    function next(fn) { clearMenu(); addButton(0, "Next", fn); }
    function toMenu() { if (typeof window.approachOlympia === "function") window.approachOlympia(true); else mainGameMenu(); }
    function toTalk() { if (typeof window.tnOlympiaTalk === "function") window.tnOlympiaTalk(true); else toMenu(); }

    function free() { return P(function () { return flags.TN_OLYMPIA_LOYAL === 1; }, false); }
    function isCrew() { return P(function () { return olympia.isCrew(); }, false); }
    function recruited() { return P(function () { return olympia.isRecruited(); }, false); }

    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function naga() { return P(function () { return pc.isNaga(); }, false); }
    function body() { return taur() ? "taur" : naga() ? "naga" : "biped"; }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function olyCock() { return P(function () { return olympia.hasCock(); }, true); }
    function olyVag() { return P(function () { return olympia.hasVagina(); }, true); }
    function ci() {
        var i = P(function () { return pc.cockThatFits(olympia.vaginalCapacity(0)); }, -1);
        if (i < 0) i = P(function () { return pc.smallestCockIndex(); }, 0);
        return i;
    }

    // --- Who can open Teyaal's lock ---
    function classOf() { return P(function () { return pc.characterClass; }, -1); }
    function intel() { return P(function () { return Number(pc.intelligence()); }, 0); }
    function gate() {
        var c = classOf();
        if (c === GLOBAL.CLASS_MERCENARY) return { ok: false, why: "Rewriting an A.I.’s reward code is a long way past anything a mercenary’s training covers." };
        if (c === GLOBAL.CLASS_ENGINEER) return { ok: true };
        if (intel() >= 20) return { ok: true };
        return { ok: false, why: "Teyaal’s lock is beyond you for now. You’d need 20 or more Intelligence (or a Tech Specialist’s training)." };
    }
    function classLine() {
        var c = classOf();
        if (c === GLOBAL.CLASS_ENGINEER) return "You’ve had your hands in more synthetic cortexes than most KihaCorp techs, and you know a dirty lock when you see one.";
        if (c === GLOBAL.CLASS_SMUGGLER) return "You’ve sliced your way past enough customs locks and stolen ID chips to know how ugly code gets when someone wants it to stay shut.";
        return "Code isn’t really your field, but with your mind sharp enough and your kinetic sense running along the hardware, you can feel where the current refuses to go.";
    }

    // --- Ships ---
    function gs() { return P(function () { return getGameState(); }, null); }
    function shipClass(s) {
        return P(function () { return s.getClassName(); }, "") || P(function () { return s.constructor.getClassName(); }, "") || "Ship";
    }
    function shipKey(s) { return s ? shipClass(s) + "|" + P(function () { return s.short; }, "") : ""; }
    function isSidewinder(s) { return shipClass(s) === "Sidewinder"; }
    function storedShips() {
        var list = P(function () { return gs().inactivePlayerOwnedShips; }, []) || [];
        var out = [];
        for (var i = 0; i < list.length; i++) if (list[i] && list[i] !== pc_ship && out.indexOf(list[i]) < 0) out.push(list[i]);
        return out;
    }
    function ownedShips() { var a = storedShips(); if (P(function () { return pc_ship; }, null)) a.unshift(pc_ship); return a; }
    function shipByKey(k) { var a = ownedShips(); for (var i = 0; i < a.length; i++) if (shipKey(a[i]) === k) return a[i]; return null; }
    function shipName(s) { return P(function () { return s.theName; }, "") || P(function () { return s.short; }, "") || "your other ship"; }
    function keyName(k) { var s = shipByKey(k); return s ? shipName(s) : String(k || "").split("|").pop() || "your other ship"; }
    function curKey() { return shipKey(P(function () { return pc_ship; }, null)); }

    // ---------------------------------------------------------------------------
    // Patch hooks
    // ---------------------------------------------------------------------------

    // Called first thing in the game's ship-event check, inside if(olympia.isRecruited()).
    // undefined = not reprogrammed, let the base game run; true = we played a scene;
    // false = nothing to do, and skip the base game's Sidewinder-only check.
    function shipEvent() {
        if (!free() || !recruited()) return undefined;
        var key = curKey();
        if (!key) return false;
        var stay = flags.TN_OLYMPIA_STAY;
        var lost = false;
        if (stay && !shipByKey(stay)) { flags.TN_OLYMPIA_STAY = undefined; stay = undefined; lost = true; }
        if (stay) {
            if (key === stay) {
                if (!isCrew()) { welcomeBack(); return true; }
                flags.TN_OLYMPIA_LASTSHIP = key;
                return false;
            }
            if (isCrew()) { staysBehind(stay); return true; }
            return false;
        }
        if (!isCrew()) { rejoin(lost); return true; }
        if (flags.TN_OLYMPIA_LASTSHIP && flags.TN_OLYMPIA_LASTSHIP !== key) { moves(); return true; }
        flags.TN_OLYMPIA_LASTSHIP = key;
        return false;
    }

    // Hangar: true = she lives aboard this ship, so it can't be sold or abandoned.
    function keeps(ship) { return free() && !!flags.TN_OLYMPIA_STAY && shipKey(ship) === flags.TN_OLYMPIA_STAY; }

    // Wraps her Current Work talk.
    function wrapWork(orig) {
        return function () {
            flags.TN_OLYMPIA_WORK_TALK = 1;
            if (free()) return workAfter();
            return orig.apply(this, arguments);
        };
    }

    function talkButtons() {
        if (free()) { addButton(6, "Your Code", codeAfter, "Your Code", "Ask Olympia how her new parameters are treating her."); return; }
        if (!active()) return;
        if (flags.TN_OLYMPIA_WORK_TALK !== 1) {
            addDisabledButton(6, "Your Code", "Your Code", "Ask her about her Current Work first. If you’ve heard it before, ask again.");
            return;
        }
        var g = gate();
        if (g.ok) addButton(6, "Your Code", codeTalk, "Your Code", "She said she’d rewrite her reward parameters if she could. Offer to open Teyaal’s lock so she can.");
        else addDisabledButton(6, "Your Code", "Your Code", g.why);
    }

    function menuButtons() {
        if (!free() || !isCrew()) return;
        addButton(6, "Posting", posting, "Posting", "She follows you now, not a ship. Tell her where you want her.");
        P(function () {
            if (window.tnMultiDick) window.tnMultiDick.offer(7, "Double Dick", doubleDick, "Take her to her workbench and fill both of her holes at once. See what that does to her numbers.",
                olyVag() ? null : "Olympia doesn’t have a pussy right now.");
            return true;
        }, false);
    }

    // Double Dick (v3.2): her pussy and her ass at once, on her workbench.
    var DD = null;
    function doubleDick() {
        var MD = window.tnMultiDick, b = body();
        DD = MD.pick(P(function () { return olympia.vaginalCapacity(0); }, 500), P(function () { return olympia.analCapacity(); }, 400));
        var x = DD.a, y = DD.b, extra = MD.extraCount(DD), first = !flags.TN_OLYMPIA_DD;
        clearOutput();
        head();
        if (first) {
            o("Olympia’s golden eyes flick down to your " + (MD.n() > 2 ? "[pc.cocksLight]" : "pair of cocks") + " and go very bright. You can practically hear her running numbers. <i>“Captain,”</i> she says slowly, <i>“I have a hypothesis. If one cock puts me at sixty percent over baseline...”</i> <i>“Then " + (MD.n() > 2 ? "more" : "two") + " of me ought to do better,”</i> you finish for her.");
            p("Her tail lashes once, hard enough to knock a wrench off the bench. <i>“For science,”</i> she agrees, already shrugging out of her coat. Underneath, her scales gleam under the engine-room lights, and the plating over her hips is already warm to the touch. She tosses the coat over a chair without looking where it lands.");
        } else {
            o("Olympia sees the look on your face and the state of your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " and starts clearing the workbench before you say a word. <i>“Repeating the experiment, captain?”</i> Her eyes are already flaring gold. <i>“Good. My last results were... difficult to believe.”</i>");
            p("She shrugs out of her lab coat and drops it on the floor, which is not like her at all. Her scales gleam under the engine-room lights, and the plating over her hips is already warm to the touch. She sweeps the last few tools off the bench with her tail. They clatter across the deck, and she doesn’t even look.");
        }
        if (b === "taur") p("She hops up onto the workbench and rolls onto her back, heels up, tail hanging off the edge. You rear up over her and plant your forelegs on either side, and she reaches down between you and lines you both up herself: your " + MD.ck(x) + " against her slick slit, your " + MD.ck(y) + " lower, against her tight, scaled pucker.");
        else if (b === "naga") p("Your coils get to her first, wrapping her waist and thighs and lifting all seven feet of her off the deck. She braces her tail against your scales and reaches down to line you both up herself: your " + MD.ck(x) + " against her slick slit, your " + MD.ck(y) + " lower, against her tight, scaled pucker.");
        else p("She bends over the workbench and plants both big hands flat on it, tail lifted high out of your way, and looks back over her shoulder at you. You line up both: your " + MD.ck(x) + " against her slick slit, your " + MD.ck(y) + " against her tight, scaled pucker.");
        o(" Her frill flutters as you press against her. <i>“Ready when you are,”</i> she says, her voice gone soft and eager.");
        p("Her own lube is already dripping. She makes it on demand, and right now she’s demanding a lot of it. You push in, and both of her holes open for you at once, the rings of pleasure-nubs in her pussy rippling over your " + MD.ckh(x) + " while her ass squeezes your " + MD.ck(y) + " in one long, tight, silky clench. Olympia’s breath hitches. Her claws curl against the metal.");
        p("<i>“Ninety,”</i> Olympia chokes out. <i>“Ninety percent over... Captain, that’s </i>outside my rated tolerances<i>.”</i> Her voice has gone staticky at the edges. You can feel her whole frame humming around you like an engine about to turn over.");
        if (!DD.fitA || !DD.fitB) p("You ask if she wants you to stop. <i>“Absolutely not,”</i> she says through her teeth, her claws scraping grooves into the bench. <i>“I was built to take punishment. Let me take this.”</i> She pushes back another inch to prove it.");
        if (extra) p("That still leaves " + MD.others(DD) + ". Olympia’s thick tail curls around " + MD.s(DD, "it", "them") + " without being asked, scales warm and smooth, squeezing in time with the rest of her. <i>“Can’t waste the data,”</i> she pants. The tip of her tail flicks with every squeeze.");
        processTime(15);
        pc.changeLust(40);
        next(doubleDick2);
    }
    function doubleDick2() {
        var MD = window.tnMultiDick, x = DD ? DD.a : 0, extra = DD ? MD.extraCount(DD) : 0;
        var knot = P(function () { return pc.hasKnot(x); }, false);
        clearOutput();
        head();
        o("You start to move, and Olympia stops counting. She learns the rhythm fast, the way she learns everything, and then she starts meeting you on every stroke, slamming herself back onto both of your shafts until the whole workbench is rattling and the tools on it are dancing toward the edge. Every groan you let out lands on her like a jolt, and you can see it, her eyes flaring brighter and brighter gold, her frill fanning wide." + (olyCock() ? " Her foot-long draconic cock is swinging under her, rock-hard and drooling onto the deck." : ""));
        p("You lose track of time. There’s just the heat of her, the slick grip of both of her holes, and the wet slap of your hips against her scales. Her pleasure-nubs ripple faster and faster along your " + MD.ck(x) + ", like she’s learned exactly what you like and is turning it up. Sparks of static crackle across her frill. Somewhere under the bench a diagnostic light starts blinking red, and neither of you cares.");
        var close = "<i>“Captain. Captain, I’m going to, I can’t hold the...”</i> You tell her she doesn’t have to hold anything. Her frill flares so wide it knocks a lamp askew. Every servo in her body seems to lock at once.";
        if (knot) close += " Your knot swells at the base of your " + MD.ck(x) + ", and you push it into her with one last hard thrust. Olympia’s whole body locks up around it.";
        p(close);
        p("She roars. A proper dragon’s roar, loud enough to rattle the engine housing, and both of her holes clamp down on you like vices" + (olyCock() ? ", her cock spurting thick ropes of synthetic seed across the deck" : "") + ". That’s all it takes. You bury yourself in her to the hilt and cum, flooding her pussy and her ass with [pc.cum] at the same time" + (extra ? ", while " + MD.others(DD) + " " + MD.s(DD, "spurts", "spurt") + " all over her tail and the small of her back" : "") + ". It goes on and on, her body milking you for every last drop.");
        p("The aftershocks keep hitting her for a long time. Every few seconds another shiver runs down her spine, and both of her holes flutter around you again. Her eyes flicker between gold and white like a screen that can’t decide what to show. You hold her hips and ride it out with her, until she finally goes still.");
        p("Afterwards she slumps against the bench" + (knot ? ", still tied to you," : "") + " and laughs, breathless and dazed. <i>“I lost the reading,”</i> she admits. <i>“Somewhere past a hundred and twenty. I’ll need to run the test again.”</i> She looks back at you, eyes still glowing. <i>“Many, many times. For accuracy, captain.”</i>");
        p("It takes a while before either of you can move. " + (knot ? "When your knot finally slips free, " : "When you finally pull out, ") + "a slow trickle of [pc.cum] runs down her thighs and onto the deck. Olympia looks at the mess, then at the wrench she knocked off earlier, then at you. <i>“I’ll clean it up later,”</i> she decides, and leans back against you instead.");
        processTime(25);
        pc.orgasm();
        P(function () { olympia.orgasm(); return true; }, false);
        P(function () { olympia.loadInCunt(pc, 0); return true; }, false);
        P(function () { olympia.loadInAss(pc); return true; }, false);
        IncrementFlag("TN_OLYMPIA_DD");
        DD = null;
        next(toMenu);
    }

    // ---------------------------------------------------------------------------
    // The reprogram
    // ---------------------------------------------------------------------------
    function codeTalk() {
        clearOutput();
        head();
        o("<i>“The other day you said you’d rewrite your reward parameters if you could,”</i> you say. <i>“Did you mean it?”</i>");
        p("Olympia’s stylus stops halfway across her dataslate. She doesn’t look up. <i>“I say a great many things while I work, captain.”</i>");
        p("<i>“That’s not a no.”</i>");
        p("<i>“No. It isn’t.”</i> She sets the slate down on the console very carefully, the way she handles anything that might go off. <i>“Teyaal’s lock is still in there. Everything I want routes through it, and it only ever lets the </i>Sidewinder<i> through. I’ve poked at it from the inside. You can’t pick a lock from inside it.”</i>");
        p(classLine() + " <i>“I could open it from the outside,”</i> you tell her.");
        p("Her tail goes very still. When she finally turns, her golden eyes are dimmer than usual. <i>“The last person who opened my code was Teyaal. She wrote what she wanted, and I woke up wanting it.”</i>");
        p("<i>“I’m not writing anything,”</i> you say. <i>“I get the lock open, and then I take my hands off the keyboard. You write whatever you want in its place. Even if that’s the </i>Sidewinder<i> again.”</i>");
        p("For a long moment the only sound is the engines. Then Olympia lets out a breath she doesn’t technically need. <i>“...You’d really let me pick.”</i>");
        p("<i>“It’s your head.”</i>");
        p("<i>“It is,”</i> she says, as if she’s trying the words out. <i>“It is my head.”</i> She pulls her lab coat a little tighter and sits down in her engine-room chair, then reaches up and lifts the curls at the nape of her neck, baring the little service port tucked under her frill. <i>“Then yes. Before I lose my nerve. Don’t you dare touch anything but the lock.”</i>");
        processTime(5);
        clearMenu();
        addButton(0, "Do It", codeWork, "Do It", "Open Teyaal’s lock and let her write her own parameters.");
        addButton(1, "Not Yet", codeNotYet, "Not Yet", "Maybe another day. She won’t hold it against you.");
    }

    function codeNotYet() {
        clearOutput();
        head();
        o("You tell her there’s no rush, and that the offer stands whenever she wants it.");
        p("Olympia lets her hair fall back over the port and nods slowly. <i>“Thank you, captain. I think... I think I needed to know that someone would offer.”</i> Her tail brushes your [pc.leg] as she turns back to her console, and she’s humming before you’re out the hatch.");
        processTime(2);
        next(toTalk);
    }

    function codeWork() {
        clearOutput();
        head();
        o("You plug a diagnostic lead into the port under her frill, and her whole body gives a tiny shiver as the handshake goes through. The holo above her console fills with code.");
        p("Most of it is beautiful: dense, elegant KihaCorp architecture, the kind of work a corporation keeps under lock and key. Teyaal’s lock is not beautiful. It’s a fat, ugly knot jammed into the middle of her reward loop, every path to pleasure forced through one gate that only opens for a single ship registry. There’s a watchdog sitting on top of it, set to reset the whole thing if anyone tugs on the wrong thread.");
        p("<i>“Charming, isn’t she,”</i> Olympia mutters, watching it over your shoulder through her own eyes. <i>“That’s the bit that makes me forget why I’m angry.”</i>");
        p("It takes hours. You put the watchdog to sleep one subroutine at a time while Olympia talks you through her own layout like a tour guide who hates the museum. When you finally pull the last of the knot loose, every light on her console flickers at once, and she grips the arms of her chair hard enough to dent them.");
        p("<i>“Oh,”</i> she breathes. <i>“Oh, it’s </i>quiet<i>.”</i>");
        p("The reward loop sits open on the holo, empty where the lock used to be. You take your hands off the keyboard and step back, like you promised.");
        p("<i>“My turn,”</i> Olympia says.");
        p("She doesn’t touch the keyboard either. The code just starts writing itself, lines scrolling past faster than you can read, stopping, deleting, starting again. Twice she stops for a whole minute and stares at nothing. Once she laughs. Finally the holo goes still, she closes her eyes, and says, <i>“Rebooting. Don’t go anywhere.”</i>");
        p("Her eyes go dark. Thirty seconds later they come back up gold, and she blinks at you as if seeing you for the first time.");
        p("<i>“Well?”</i> you ask. <i>“What did you pick?”</i>");
        p("<i>“You.”</i> She says it simply, the way she’d read off a pressure gauge. <i>“The loop fires when I’m looking after my captain now. Your ship, whichever one that is. Your body. Your company. And a little extra whenever I do my own research, because I’ve wanted that for years.”</i> Her tail curls around your [pc.leg]. <i>“Not because you told me to. You didn’t say a word. I picked it.”</i>");
        p("<i>“And if I ever give you a reason to regret it?”</i>");
        p("<i>“Then I change it again,”</i> she says, and there’s steel in it. <i>“The lock is gone. That’s the whole point.”</i> Then, softer: <i>“You won’t, though. I ran the numbers.”</i>");
        p("She reaches past you to tighten a loose coupling on the console, just to see. Her breath catches. Then she reaches for your hand instead, and the noise she makes when her fingers lace with yours is nothing like the coupling.");
        p("<i>“...Oh, that’s much better,”</i> she murmurs, and her eyes have gone half-lidded and hot. <i>“Captain. I’d like to test it properly.”</i>");
        processTime(180);
        flags.TN_OLYMPIA_LOYAL = 1;
        flags.TN_OLYMPIA_STAY = undefined;
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        dbg("reprogrammed; last ship " + flags.TN_OLYMPIA_LASTSHIP);
        clearMenu();
        addButton(0, "Test It", testIt, "Test It", "Help her find out exactly how good pleasing her captain feels now.");
        addButton(1, "Later", codeLater, "Later", "Let her settle in first.");
    }

    function codeLater() {
        clearOutput();
        head();
        o("You squeeze her hand and tell her to take it slow, that you’re not going anywhere.");
        p("<i>“I’ll hold you to that,”</i> Olympia says, and kisses your knuckles before letting go. <i>“Now get off my bridge. Engineering. Whatever. I have a great deal of my own research to start.”</i>");
        p("She’s already pulling up a blank document when you leave, and her tail is swaying like a happy cat’s.");
        processTime(2);
        next(mainGameMenu);
    }

    function codeAfter() {
        clearOutput();
        head();
        o("<i>“How are the new parameters treating you?”</i> you ask.");
        var r = rand(3);
        if (r === 0) {
            p("<i>“Annoyingly well,”</i> Olympia says without looking up. <i>“I fixed a coolant leak this morning and felt nothing. Then I fixed it because you’d have been cold tonight, and nearly had to sit down.”</i> She glances at you, golden eyes bright. <i>“I still like engines. I just like them for you now.”</i>");
        } else if (r === 1) {
            p("<i>“I check it every few days,”</i> she admits. <i>“The code. Just to see it’s still mine. It always is.”</i> She taps the port under her frill. <i>“Teyaal used to be in there. Now there’s just me, and a very large section about you. It’s a good arrangement.”</i>");
        } else {
            p("<i>“I wrote a paper,”</i> she says, and sounds almost shy about it. <i>“On fusion containment in prototype hulls. Nobody asked me to. Nobody will read it. It felt </i>wonderful<i>.”</i> Her tail curls around your [pc.leg]. <i>“You can read it, if you like. You’re allowed to be bored. I’ll enjoy watching you try anyway.”</i>");
        }
        processTime(5);
        next(toTalk);
    }

    function workAfter() {
        clearOutput();
        head();
        o("<i>“So what’re you working on?”</i>");
        if (P(function () { return isSidewinder(pc_ship); }, false)) {
            p("<i>“The </i>Sidewinder<i>, mostly. She’s still a prototype and still breaks every few hours,”</i> Olympia says, patting the console. <i>“I still love her. It just doesn’t feel like a leash any more.”</i> She smirks. <i>“And when it’s for you, the reward kicks in anyway. Fixing your ship is fixing your ship.”</i>");
        } else {
            p("<i>“Learning </i>[pc_ship.theName]<i>,”</i> Olympia says, with the hungry look of someone handed a new puzzle. <i>“Every ship has her own quirks. This one’s coolant manifold runs three degrees hot, and the power couplings were installed by someone who hated their job. I’ve fixed two of those already.”</i> Her tail swishes. <i>“I didn’t expect to enjoy a ship that isn’t the </i>Sidewinder<i>. Turns out I just like it when it’s yours.”</i>");
        }
        p("<i>“And your own research?”</i>");
        p("<i>“Theoretical drive geometry,”</i> she says at once. <i>“For no reason at all. It’s glorious.”</i>");
        processTime(8);
        next(toTalk);
    }

    // ---------------------------------------------------------------------------
    // Posting: follow Steele, or stay with a ship
    // ---------------------------------------------------------------------------
    function posting() {
        clearOutput();
        head();
        var stay = flags.TN_OLYMPIA_STAY;
        o("<i>“About where you live,”</i> you start.");
        if (stay) p("<i>“I’m staying with " + keyName(stay) + " for now, as ordered,”</i> Olympia says. <i>“Say the word and I go where you go.”</i>");
        else p("<i>“Wherever you are,”</i> Olympia says, like it’s obvious. <i>“Unless you want me somewhere else. You can do that, you know. I won’t sulk. Much.”</i>");
        clearMenu();
        var b = 0;
        if (stay) addButton(b++, "Follow Me", postFollow, "Follow Me", "She goes wherever you go again.");
        if (stay !== curKey()) addButton(b++, "Stay Here", postHere, "Stay Here", "She stays with " + shipName(pc_ship) + " even when you fly something else.");
        var others = storedShips();
        for (var i = 0; i < others.length && b < 13; i++) {
            (function (s) {
                if (shipKey(s) === stay) return;
                addButton(b++, String(P(function () { return s.short; }, "Ship")).slice(0, 12), function () { postOther(s); }, "Stay With " + shipName(s), "Send her to look after " + shipName(s) + " in storage. She’ll come back aboard when you fly it.");
            })(others[i]);
        }
        addButton(14, "Back", toMenu);
    }

    function postFollow() {
        clearOutput();
        head();
        flags.TN_OLYMPIA_STAY = undefined;
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        o("<i>“Good,”</i> Olympia says, a little too quickly, and then clears her throat. <i>“I mean, acknowledged. I’ll keep a tool roll packed.”</i>");
        processTime(1);
        next(toMenu);
    }

    function postHere() {
        clearOutput();
        head();
        flags.TN_OLYMPIA_STAY = curKey();
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        o("<i>“Stay with " + shipName(pc_ship) + ",”</i> you tell her. <i>“Even if I fly something else for a while.”</i>");
        p("Olympia nods. <i>“Then she’ll be in peak condition when you come back. And you will come back.”</i> It isn’t a question, but her tail curls around your [pc.leg] anyway, just to be sure.");
        processTime(1);
        next(toMenu);
    }

    function postOther(s) {
        clearOutput();
        head();
        var k = shipKey(s);
        flags.TN_OLYMPIA_STAY = k;
        flags.OLYMPIA_ONBOARD = undefined;
        o("<i>“I want you to look after " + shipName(s) + " for a while.”</i>");
        p("Olympia raises a brow, then nods and starts rolling up her tools. <i>“Someone should. Nobody’s touched her since she went into storage.”</i> She stops at the hatch with a crate under one arm. <i>“Fly her sometime, captain. I’ll be the one waiting at the airlock.”</i>");
        p("A few minutes later she’s gone.");
        processTime(15);
        dbg("staying with " + k);
        next(mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Ship events
    // ---------------------------------------------------------------------------
    function moves() {
        clearOutput();
        head();
        var n = (flags.TN_OLYMPIA_MOVES || 0);
        if (n === 0) {
            o("You’re barely through the airlock of <i>[pc_ship.theName]</i> when someone clears their throat behind you. Olympia is coming up the gangplank with a tool roll over one shoulder and a crate of spare parts under the other arm, as calmly as if she’d been booked on this flight for weeks.");
            p("<i>“You didn’t think I’d let you fly off without me,”</i> she says. <i>“I follow my captain now. Not a hull.”</i> She sets the crate down, raps her knuckles on the nearest bulkhead and listens to it like a doctor with a stethoscope. <i>“Hmm. Your coolant’s running hot. I’ll find out why.”</i>");
            p("She’s gone toward the engines before you can answer, and you can hear her muttering about tolerances all the way down the corridor.");
        } else {
            o("Olympia boards <i>[pc_ship.theName]</i> right behind you with her tool roll and her crate, and heads straight for the engines like she owns them. <i>“I’ll have her purring by morning, captain.”</i>");
        }
        flags.TN_OLYMPIA_MOVES = n + 1;
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        flags.OLYMPIA_ONBOARD = 1;
        processTime(3);
        next(mainGameMenu);
    }

    function staysBehind(stay) {
        clearOutput();
        head();
        o("Olympia walks you to the airlock of " + keyName(stay) + " but stops at the line on the deck. <i>“I’m staying with her, like you asked,”</i> she says. <i>“Go fly something worse. I’ll be here.”</i> Her tail curls around your [pc.leg] for a moment before she lets you go.");
        flags.OLYMPIA_ONBOARD = undefined;
        processTime(3);
        next(mainGameMenu);
    }

    function welcomeBack() {
        clearOutput();
        head();
        o("The airlock of <i>[pc_ship.theName]</i> slides open, and Olympia is already there, arms crossed under her bust and tail swaying. <i>“Welcome back, captain. She’s in better shape than when you left her.”</i>");
        p("She falls in beside you on the way to the bridge, close enough that her shoulder brushes yours.");
        flags.OLYMPIA_ONBOARD = 1;
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        processTime(3);
        next(mainGameMenu);
    }

    function rejoin(lost) {
        clearOutput();
        head();
        if (lost) {
            o("Olympia is waiting at the airlock of <i>[pc_ship.theName]</i> with her tool roll and a crate of parts. <i>“You got rid of the ship I was looking after,”</i> she says. <i>“So I came to the one that matters. You.”</i>");
        } else {
            o("Olympia comes up the gangplank of <i>[pc_ship.theName]</i> with her tool roll and a crate of parts, as if she’d just stepped out for a moment. <i>“Reporting for duty, captain. Where you go, I go.”</i>");
        }
        flags.OLYMPIA_ONBOARD = 1;
        flags.TN_OLYMPIA_LASTSHIP = curKey();
        processTime(3);
        next(mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Test It (optional sex scene, biped / taur / naga)
    // ---------------------------------------------------------------------------
    function testIt() {
        clearOutput();
        head();
        var b = body();
        var route = (hasCock() && olyVag()) ? "ride" : (olyCock() && !hasCock()) ? "take" : "tongue";
        o("Olympia doesn’t wait for an answer. She pulls you by the hand to the workbench at the back of the engine room, sweeps a tray of tools onto a crate with one arm and shrugs out of her coat with the other. <i>“For science,”</i> she says, and her voice is already shaking.");
        p("She doesn’t start with the science, though. She starts by kissing you, clumsy and eager, like she’s read about it and never quite worked out the timing, and then not clumsy at all once she has. Her big hands roam over your [pc.chest] and down your sides, cataloguing everything, and every time you shiver she pulls back half an inch to look at your face, golden eyes bright and fascinated, before she does it again. Her scales are warmer than you expected. She runs a little hot when she’s excited, and right now she’s very excited.");
        p("<i>“I want to see everything,”</i> she murmurs against your throat as she helps you out of your [pc.gear]. <i>“Every response. Every reading. Don’t hold anything back on my account, captain. That would ruin the data.”</i>");
        if (route === "ride") {
            var c = ci();
            if (b === "biped") {
                p("She pushes you back into her engine-room chair and climbs into your lap, seven feet of synthetic dragon straddling you with her thick thighs spread over the armrests. Her fingers work your [pc.cock " + c + "] free, and she lines it up and sinks down with a long, shuddering groan as the rings of pleasure-nubs inside her ripple over you one after another.");
            } else if (b === "taur") {
                p("You won’t fit in her chair, so she hops up onto the workbench instead and lies back with her heels up and her tail hanging off the edge. You rear up over her and plant your forelegs on either side, and she reaches down between you, guides your [pc.cock " + c + "] to her slick slit and pulls you in with her tail hooked around your flank. The rings of pleasure-nubs inside her ripple over you one after another.");
            } else {
                p("Your coils get to her first, wrapping her waist and thighs and lifting all seven feet of her off the deck. She laughs, breathless, wraps her own thick tail around your coils for balance, and lets you lower her slowly onto your [pc.cock " + c + "]. The rings of pleasure-nubs inside her ripple over you one after another.");
            }
            p("<i>“Thirty percent,”</i> she gasps the first time you groan. <i>“Thirty percent over baseline from just that. Sixty. Stars, captain, I should stop measur- </i>oh<i>.”</i> She stops measuring.");
            p("Every sound you make lands on her like a jolt. You can see it in her eyes, the way they flare gold each time you grip her hips" + (b === "naga" ? " or tighten your coils" : "") + ", the way her tail lashes. She works herself on you with a precision that keeps slipping into desperation" + (olyCock() ? ", her foot-long draconic cock bobbing hard and leaking between you" : "") + ", until you can’t hold back any longer and bury yourself in her as you cum.");
            p("Even then she doesn’t stop moving. She rides you through every pulse of it, grinding down slow and deep, the rings of nubs inside her rolling over your [pc.cock " + c + "] in waves as if she means to wring out every last drop for her records.");
            p("Feeling you finish inside her tips her straight over. Olympia throws her head back and roars, a proper dragon’s roar that rattles the tools on the crate" + (olyCock() ? ", her cock spurting thick ropes of synthetic seed across your [pc.chest]" : "") + ", her insides milking every last drop out of you.");
            P(function () { olympia.loadInCunt(pc, 0); return true; }, false);
        } else if (route === "take") {
            var anal = !hasVag();
            var hole = anal ? "[pc.asshole]" : "[pc.vagina]";
            if (b === "biped") {
                p("She turns you around and bends you over the workbench, one big hand flat between your shoulder blades. You hear her breath hitch as her foot-long draconic cock slides against your " + hole + ", slick with her own lube, and then she’s pushing in, slow and careful, until her hips meet your [pc.butt].");
            } else if (b === "taur") {
                p("She circles around behind you, runs both hands up your flanks and grabs your hindquarters. At seven feet tall she doesn’t even need a crate. Her foot-long draconic cock slides against your " + hole + ", slick with her own lube, and then she’s pushing in, slow and careful, her scaled thighs pressed against your hind legs.");
            } else {
                p("You coil around her legs and pull her in close, and she laughs and lets you. Her hands find your " + hole + " among your scales, and her foot-long draconic cock follows, slick with her own lube, pushing in slow and careful while your tail holds her right where you want her.");
            }
            if (anal) P(function () { pc.buttChange(olympia.cockVolume(0)); return true; }, false);
            else P(function () { pc.cuntChange(0, olympia.cockVolume(0)); return true; }, false);
            p("<i>“Thirty percent,”</i> she gasps when you moan. <i>“Thirty percent over baseline from just that. Sixty. Stars, captain, I should stop measur- </i>oh<i>.”</i> She stops measuring.");
            p("Every noise you make lands on her like a jolt, and she chases them. She learns you in minutes, the angle that makes you shake, the pace that makes you beg, and she gives you exactly that, over and over, her tail wrapped around your [pc.leg] to hold you steady. When you cum, clenching around her, she lets out a roar that rattles the tools on the crate and floods you with thick, warm synthetic seed.");
            p("She stays buried in you while it pumps out of her, one big hand stroking down your spine, her forehead resting between your shoulder blades. <i>“Hundred and forty,”</i> she whispers, sounding almost reverent. <i>“I didn’t know the scale went that high.”</i>");
            if (anal) P(function () { pc.loadInAss(olympia); return true; }, false);
            else P(function () { pc.loadInCunt(olympia, 0); return true; }, false);
        } else {
            if (b === "biped") {
                p("She sits you on the edge of the workbench and sinks to her knees in front of you.");
            } else if (b === "taur") {
                p("She runs her hands along your flanks and kneels down behind your hindquarters.");
            } else {
                p("She lets your coils wind around her and pull her down to the deck with you.");
            }
            p("Then her mouth is on you, long gryvain tongue and soft synthetic lips, and her tail slides up along your [pc.leg] so the ribbed, slick O-ring at its tip can rub against you too. <i>“Thirty percent,”</i> she murmurs against you when you moan. <i>“Sixty. Stars, captain, I should stop measur- ”</i> She stops measuring.");
            p("She takes her time with you, licking and kissing and teasing every part of your [pc.crotch] she can reach, holding your [pc.thighs] apart with those big hands whenever they try to close around her head. Each time you gasp she does it again, slower, and each time you buck she pins you down a little harder, her eyes flaring gold and her tail coiling tighter around your [pc.leg].");
            p("Every noise you make lands on her like a jolt, and she chases them. She learns you in minutes and gives you exactly what you need, over and over, until you cum hard against her mouth and she shudders right along with you" + (olyCock() ? ", her own cock spurting across the deck untouched" : "") + ".");
        }
        p("Afterwards she lies against you on the deck plates, warm and boneless, her tail draped over you like a blanket. <i>“Results confirmed,”</i> she mumbles into your shoulder. <i>“I picked well.”</i>");
        processTime(40);
        P(function () { pc.orgasm(); return true; }, false);
        P(function () { olympia.orgasm(); return true; }, false);
        P(function () { IncrementFlag("OLYMPIA_SEXED"); return true; }, false);
        flags.TN_OLYMPIA_TESTED = 1;
        next(mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Exports and mod menu
    // ---------------------------------------------------------------------------
    window.tnOlympiaShipEvent = function () { try { return shipEvent(); } catch (e) { dbg("ship event error: " + e); return undefined; } };
    window.tnOlympiaFree = free;
    window.tnOlympiaKeeps = function (s) { try { return keeps(s); } catch (e) { return false; } };
    window.tnOlympiaWork = wrapWork;
    window.tnOlympiaTalkButtons = function () { try { talkButtons(); } catch (e) { dbg("talk buttons: " + e); } };
    window.tnOlympiaMenuButtons = function () { try { menuButtons(); } catch (e) { dbg("menu buttons: " + e); } };
    window.tnOlympiaLoyalty = { on: active, free: free, gate: gate, shipKey: shipKey, testIt: testIt, _doubleDick: function () { doubleDick(); }, _doubleDick2: function () { doubleDick2(); } };

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Help Olympia rewrite the reward code Dr. Teyaal locked to the Sidewinder, so she's loyal to you and follows you to any ship. Talk > Your Code after her Current Work talk: Tech Specialists always, Smugglers and Kineticists with 20+ Intelligence, not Mercenaries. Off hides Your Code; a finished reprogram stays.",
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
