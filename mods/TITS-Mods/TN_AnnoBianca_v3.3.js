/*
 * TN_AnnoBianca_v3.3.js - "Anno & Bianca" (NestPatcher runtime mod, TiTS 0.9.168 / 0.9.169), Modv3.3
 *
 * Modv3.3: when Anno has her dick (Anno's Dick, TN_AnnoDick_v3.3.js), every scene here uses it.
 *   Fluff Sandwich: she feeds it to Steele instead of sitting on Steele's face, and fucks
 *   Steele's pussy on her turn when Steele has no cock (her own cock spurts on Steele's belly
 *   when Steele does). Stack 'Em: it's trapped between her belly and Bianca's (Bianca strokes
 *   it), or, when Steele has no cock, she takes turns with Bianca's pussy and Steele's.
 *   Daisy Chain: Kase sucks it while Anno sits on Bianca's face; when Steele rides Kase, Anno
 *   takes Steele's ass (naga: Steele's tail strokes it). Double Stack: trapped between the
 *   girls' bellies. Bianca and Kase each get a first-time line about it. Needs nothing new;
 *   without Anno's Dick (or while Anno has no dick) the scenes are exactly as before.
 * Author: Neston. Scene text written for this mod (no doc).
 *
 * Needs TN_AnnoBianca_v3.1.mod (the game hooks) and Bianca Extras (TN_BiancaExtras_v3.0.mod +
 * TN_BiancaExtras_v3.2.js) for Bianca's love track and ship nights.
 *
 * Two Steele + Anno + Bianca threesomes and one Steele + Anno + Bianca + Kase foursome:
 *   - "Fluff Sandwich": Steele between both girls, one riding (or licking) while the other sits
 *     on Steele's face, then they swap.
 *   - "Stack 'Em": Anno on top of Bianca, pussies stacked. With a cock Steele takes turns;
 *     with only a pussy Steele grinds on Bianca while Anno licks both from behind.
 *   - "Daisy Chain" (foursome): Kase in Bianca, Anno on Bianca's face, and Steele either in Kase
 *     (or Anno, if Kase can't take Steele) or riding Kase.
 *   Every scene has biped, taur and naga versions. Goo bodies are turned down, and taurs and
 *   nagas need the Taur/Naga Scene Bypass switch on, the same rules as Bianca's own nights.
 *   Huskar Anno (after the game's huskar treats, ANNO_HUSKAR_COMPLETE) gets her own lines in
 *   every scene and lead-in: her bigger breasts, thick mane, soft belly, wide hips, huge ass and
 *   puffy, very wet pussy. Her normal ausar form reads exactly as before.
 *
 * Double Stack (Modv3.2, needs TN_MultiDick_v3.2.js and two or more cocks): Stack 'Em with a
 *   cock in each girl at once from the start; extra cocks end up between their bellies. Shows
 *   next to Stack 'Em on Bianca's night aboard (slot 3) and in Anno's "Bianca?" menu (slot 3).
 *   Flag: TN_AB_DD. Written by Claude.
 *
 * Where they show up:
 *   - Bianca's night on your ship, when Anno stays (it only offered Sleep before).
 *   - Anno's crew Sex menu, slot 13: "Bianca?" - Anno calls her over. Docked at Tavros,
 *     6 PM to midnight, Bianca on her love track, met Anno, and not away.
 *   - Kase's Sex menu: "Threesome?" is now "Group sex?". Inside, next to the game's Anno
 *     threesome: "Anno & Bianca" (the foursome). Needs Anno and Kase aboard, Kase knowing Anno
 *     (KASE_STEELETECH, same as the game's own Anno threesome), Bianca on her love track having
 *     met both of them, and the same Tavros evening.
 *   Every one of these ends in a night aboard: it counts toward Bianca's 20 nights for Confess.
 *
 * The Flashback Visor records these scenes by itself (it watches every orgasm). The Sex Gallery
 *   only lists scenes its scanner found in the game's own files, so mod scenes aren't in it,
 *   the same as every other mod's scenes.
 * Flags (in your save): TN_AB_SANDWICH, TN_AB_STACK, TN_AB_CHAIN (times each scene was done).
 * Toggle: Options -> Android Mods -> "Anno & Bianca". Off hides every button and puts Kase's
 *   button back to "Threesome?".
 */
(function () {
    "use strict";
    if (window.__tnAnnoBiancaLoaded) return;
    window.__tnAnnoBiancaLoaded = true;

    var MOD_ID = "tn.anno-bianca";
    var NAME = "Anno & Bianca";

    function on() {
        try { return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID); }
        catch (err) { return true; }
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Two threesomes with Anno and Bianca (on Bianca's ship nights when Anno stays, or Anno's Sex menu > Bianca? while docked at Tavros in the evening) and a foursome with Kase too (Kase's Sex menu > Group sex?). Biped, taur and naga versions, and Anno’s huskar form has its own lines. Off hides the buttons.",
            supportsToggle: true,
            onEnabledChange: function () { return true; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    /* ---------- Helpers ---------- */
    function safe(f, d) { try { return f(); } catch (err) { return d; } }
    function num(k) { var v = Number(flags[k]); return isNaN(v) ? 0 : v; }
    function inc(k) { safe(function () { IncrementFlag(k); }); }
    function body() {
        return safe(function () { return pc.isTaur() ? "taur" : (pc.isNaga() ? "naga" : "biped"); }, "biped");
    }
    function taur() { return body() === "taur"; }
    function naga() { return body() === "naga"; }
    function hasCock() { return safe(function () { return pc.hasCock(); }, false); }
    function hasVag() { return safe(function () { return pc.hasVagina(); }, false); }
    function herm() { return hasCock() && hasVag(); }
    function cocks() { return safe(function () { return pc.cockTotal(); }, 0); }
    function balls() { return safe(function () { return pc.balls > 0; }, false); }
    function knot(i) { return safe(function () { return pc.hasKnot(i); }, false); }
    function tits() { return safe(function () { return pc.biggestTitSize() >= 1; }, false); }
    function lact() { return safe(function () { return pc.isLactating(); }, false); }
    function kind() { return safe(function () { return pc.isNice(); }, false); }
    function misch() { return safe(function () { return pc.isMischievous(); }, false); }
    function dressed() { return safe(function () { return !pc.isNude(); }, true); }
    function bypass() { return safe(function () { return !!(window.tnBB && window.tnBB(pc)); }, false); }
    function compatible() {
        return safe(function () {
            if (pc.isGoo()) return false;
            if (pc.isTaur() || pc.isNaga()) return bypass();
            return true;
        }, true);
    }
    function fits(cap) { return safe(function () { return pc.cockThatFits(cap); }, -1); }
    function biggest() { return safe(function () { return pc.biggestCockIndex(); }, 0); }
    function cockIn(cap) { var i = fits(cap); return i >= 0 ? i : biggest(); }
    function ck(i) { return "[pc.cock " + i + "]"; }
    function ckh(i) { return "[pc.cockHead " + i + "]"; }
    function annoCap() { return safe(function () { return anno.vaginalCapacity(); }, 500); }
    function biancaCap() { return safe(function () { return bianca.vaginalCapacity(); }, 400); }
    function kaseAnalCap() { return safe(function () { return kase.analCapacity(); }, 100); }
    function annoUniform() { return safe(function () { return /uniform|steele|catsuit/i.test(anno.armor.longName); }, true); }
    /* Anno's huskar form (the game's huskar treats): ANNO_HUSKAR_COMPLETE. Bigger breasts with
       inverted nipples, a thick white mane, a soft belly, wide hips, a huge ass and a puffy,
       very wet pussy. H(huskar, normal) picks the text for her current form. */
    function husk() { return safe(function () { return !!(anno.isHuskar && anno.isHuskar()); }, false); }
    function H(h, n) { return husk() ? h : (n || ""); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    /* Steele's own body (TN_SteeleBody_v2.9.js) when Steele's cock is in her pussy. */
    function SB(who, cock, mode) {
        return safe(function () {
            if (!window.tnSteeleSex || !hasCock()) return "";
            var t = window.tnSteeleSex.vag({ who: who, clits: 1, cock: cock, mode: mode || "thrust" });
            return t ? "\n\n" + t : "";
        }, "");
    }

    /* Anno's dick (Anno's Dick, TN_AnnoDick_v3.3.js): a red, tapered, knotted ausar cock in a
       furry sheath, with balls, and her pussy still behind them. AD() is true while she has it. */
    function AD() { return safe(function () { return !!(window.tnAnnoDick && window.tnAnnoDick.on()); }, false); }
    function aRace() { return H("huskar", "ausar"); }
    function aCk() { return safe(function () { return window.tnAnnoDick.color(); }, "bright red") + " " + aRace() + " cock"; }
    function annoVol() { return safe(function () { return anno.cockVolume(0); }, 120); }
    function pcHole() { return safe(function () { var i = pc.cuntThatFits(annoVol()); return i >= 0 ? i : 0; }, 0); }
    // Steele takes Anno's cock: pussy ("cunt") or ass.
    function takeAnno(where) {
        safe(function () {
            if (where === "cunt") { var i = pcHole(); pc.cuntChange(i, annoVol(), pc.vaginalVirgin, false, false); pc.loadInCunt(anno, i); }
            else { pc.buttChange(annoVol(), pc.analVirgin, false, false); pc.loadInAss(anno); }
        });
    }
    // First time Bianca (or Kase) sees it in one of these scenes. Empty after that.
    function biancaSees() {
        if (!AD() || flags.TN_AB_BIANCA_SAW_DICK) return "";
        flags.TN_AB_BIANCA_SAW_DICK = 1;
        return "Bianca’s eyes drop to what’s swinging between Anno’s legs, and stay there. Both of her ears go straight up. <i>“Anno. That’s… new.”</i>\n\n<i>“Brewed it myself,”</i> Anno says proudly, and gives it a little wag to match her tail. <i>“Tailored Throbb base, " + aRace() + " markers. Knot and everything.”</i>\n\n<i>“So I see.”</i> Bianca pushes her glasses up her nose with the faintly dazed look of a doctor who has just been handed a very interesting chart. <i>“I want to read your notes. Afterward.”</i>\n\n<i>“Deal.”</i>";
    }
    function kaseSees() {
        if (!AD() || flags.TN_AB_KASE_SAW_DICK) return "";
        flags.TN_AB_KASE_SAW_DICK = 1;
        return "Kase, for his part, has gone very still, staring at the " + aCk() + " bobbing between Anno’s legs. <i>“M-Miss Dorna, is that…”</i>\n\n<i>“Yep,”</i> Anno says, and gives it a proud little bounce. <i>“Eyes up here, kitty. Or don’t. I’m not picky.”</i>";
    }
    function sees(list) {
        var out = list.filter(function (x) { return x; });
        return out.length ? "\n\n" + out.join("\n\n") : "";
    }

    /* ---------- Availability ---------- */
    function bx() { return window.tnBiancaExtras || null; }
    function bxOn() { return safe(function () { return !window.tnBiancaExtrasEnabled || window.tnBiancaExtrasEnabled(); }, true); }
    function loveTrack() { return num("TN_BX_STATE") >= 4; }
    function metAnno() { return flags.BIANCA_MET_ANNO !== undefined; }
    function metKase() { return flags.TN_BX_MET_KASE !== undefined; }
    function atTavros() { return safe(function () { return getShipLocation() === "TAVROS HANGAR"; }, false); }
    function evening() { return safe(function () { return hours >= 18; }, false); }
    function biancaAway() { return safe(function () { return pc.hasStatusEffect("Bianca Gone"); }, false); }
    function annoCrew() { return safe(function () { return anno.isCrew(); }, false); }
    function kaseCrew() { return safe(function () { return kase.isCrew(); }, false); }
    function genitals() { return hasCock() || hasVag(); }
    // The shared reasons a call can't happen tonight, or null when it can.
    function callBlocked() {
        if (!atTavros()) return "Bianca lives and works on Tavros Station. You’ll need to be docked there to call her over.";
        if (!evening()) return "Bianca’s still at the clinic, or busy with her day. Try in the evening, 6 PM to midnight.";
        if (biancaAway()) return "Bianca isn’t on the station right now. Try another day.";
        if (!compatible()) return "Your current form is incompatible with Bianca’s.";
        if (!genitals()) return "You’ll need something down there for this.";
        return null;
    }
    function shown() { return on() && bxOn() && !!bx() && loveTrack(); }

    /* ---------- Player ---------- */
    var ROUTE = {};
    function busts(withKase) {
        safe(function () {
            if (withKase) {
                showBust(anno.bustString(true), bianca.bustString("NUDE"), kase.bustString(true));
                showName("Anno, Bianca\n& Kase");
            } else {
                showBust(anno.bustString(true), bianca.bustString("NUDE"));
                showName("Anno &\nBianca");
            }
        });
    }
    function tidy(p) {
        return p.split(/\n\s*\n/).map(function (x) { return x.replace(/[ \t]+/g, " ").trim(); })
            .filter(function (x) { return x.length > 0; }).join("\n\n");
    }
    function play(pages, done, withKase) {
        pages = pages.map(tidy).filter(function (x) { return x.length > 0; });
        var i = 0;
        function show() {
            clearMenu();
            clearOutput();
            busts(withKase);
            author("Neston");
            output(pages[i] || "");
            if (i < pages.length - 1) { var nx = function () { i++; show(); }; nx.tnPage = 1; addButton(0, "Next", nx); }
            else if (done) done();
        }
        show();
    }
    function next(fn) { clearMenu(); addButton(0, "Next", fn); }

    /* ---------- Bookkeeping ---------- */
    function cum() { safe(function () { pc.orgasm(); }); }
    function biancaSexed() { inc("TN_BX_SEXED"); safe(function () { bianca.familiarity(1); }); }
    function annoSexed() { safe(function () { anno.sexed(1); }); safe(function () { anno.orgasm(); }); }
    function load(npc, where, i) {
        safe(function () {
            if (where === "cunt") npc.loadInCunt(pc, i || 0);
            else if (where === "ass") npc.loadInAss(pc);
            else if (where === "mouth") npc.loadInMouth(pc);
        });
    }

    /* ---------- The morning after ---------- */
    function morning(withKase) {
        safe(function () {
            var m = ((31 - hours) % 24) * 60 - minutes;
            if (m < 240) m += 1440;
            processTime(m);
            sleepHeal();
        });
        inc("TN_BX_SHIP");
        safe(function () { bianca.familiarity(1); });
        var t;
        if (withKase) {
            t = "You wake up in a tangle of limbs and tails, and it takes you a solid minute to work out whose is whose. The answer, eventually: the white one draped over your face is Anno’s" + H(" (so is the thick, snowy mane tickling your nose)") + ", the two golden ones across your [pc.legOrLegs] are Bianca’s, and the slim green-tipped pair curled possessively around your arm belong to Kase, who is still fast asleep and purring with his face pressed into Bianca’s chest.\n\nBianca is awake, of course. Doctors always are. She’s stroking Kase’s hair with that soft, faraway look she gets around him, and when she notices you watching, she smiles and puts a finger to her lips.\n\n<i>“Five more minutes for him,”</i> she whispers. <i>“He earned it.”</i>\n\n<i>“We </i>all<i> earned it,”</i> Anno mumbles from somewhere under the blanket, without opening her eyes. <i>“Boss, I’m calling in sick. Doctor’s orders.”</i>\n\n<i>“I gave no such order.”</i>\n\n<i>“You will if you want me to make coffee.”</i>\n\nKase wakes at the sound of the word, blinks at the three of you, turns an impressive shade of red as last night catches up with him, and then very quietly burrows back into Bianca’s cleavage. She laughs and lets him.\n\nEventually, though, the day insists. Kase slips off first, mumbling about inventory and nearly walking into the doorframe. Bianca dresses next, kisses Anno on the forehead and you on the lips, and lingers in the doorway with her coat over her arm.\n\n<i>“Thank you,”</i> she says, and you can tell she means more than the night. <i>“All of you. I’ll see you soon, [pc.name].”</i>\n\nWith a swish of two golden tails, she’s gone.";
        } else {
            t = "You wake up warm. Very warm. Anno is sprawled across most of the bed like she owns it, one arm and one " + H("heavy, fluffy ") + "leg thrown over you, and Bianca is curled against your other side with her head on your [pc.chest] and both her tails tucked over your [pc.legOrLegs]." + H(" With all of Anno’s huskar curves, her half of the bed is most of it.") + "\n\nNeither of them seems in any hurry to move, and frankly, neither are you.\n\n<i>“Morning, boss,”</i> Anno yawns eventually, stretching until something in her back pops. <i>“Ten out of ten. Would get sandwiched again.”</i>\n\n<i>“You weren’t the one sandwiched,”</i> Bianca points out, adjusting her glasses on the nightstand without looking.\n\n<i>“I was </i>emotionally<i> sandwiched.”</i>\n\nBianca laughs, which makes her chest bounce against you, which makes Anno grin, which makes you suspect the two of them have been awake a lot longer than you have. The doctor gives you a quick once-over with a practiced eye, nods in approval, and kisses you good morning before sliding out of bed to find her clothes.\n\n<i>“I have patients,”</i> she says, with obvious reluctance. At the door she turns back, coat over one arm. <i>“Anno, it was lovely. [pc.name]… I’ll see you soon.”</i>\n\n<i>“Bye, doc!”</i> Anno calls after her, then flops back down onto you. <i>“Five more minutes.”</i>\n\nIt’s closer to twenty.";
        }
        play([t], function () { ROUTE = {}; next(mainGameMenu); }, withKase);
    }

    /* ---------- Lead-ins ---------- */
    // Anno calls Bianca over (from Anno's Sex menu or Kase's).
    function callIntro(withKase) {
        var t = "";
        if (withKase) {
            t += "Kase is pink to the tips of his ears before you’ve even finished explaining, but he doesn’t say no. If anything, the mention of Bianca makes his tails curl. <i>“M-Ms. Ketria too? I… if she’d like to, captain, then yes. Yes, please.”</i>\n\nAnno, when the two of you find her in her room, is considerably less shy about it. <i>“Oh, the </i>whole<i> pack?”</i> She’s already got her Codex out. <i>“Give me two minutes.”</i>\n\n";
        } else {
            t += "You lean in and murmur a name into one of Anno’s big, fluffy ears. She grins like you just handed her a present.\n\n<i>“Ooh, the doc? Boss, you read my mind.”</i> She’s already got her Codex out. <i>“Give me two minutes.”</i>\n\n";
        }
        if (!metAnno()) return firstCall(withKase);
        t += "It takes less than one. Bianca answers on the second ring, her face filling the little screen: glasses pushed up into her golden hair, coat still on, a stack of datapads at her elbow. <i>“Anno? Is everything alright? Is [pc.name]—”</i>\n\n<i>“The boss is fine. Better than fine. Bored, maybe.”</i> Anno tilts the Codex so Bianca can see you" + (withKase ? ", and Kase, who gives a tiny, mortified wave" : "") + ". <i>“We were thinking you could come over. Y’know. Clinic’s closed. You work too hard. Doctor’s orders.”</i>\n\n<i>“I’m the doctor,”</i> Bianca says, but the corner of her mouth is twitching. Her violet eyes find yours through the screen, and whatever she sees there makes her ears perk. <i>“…Give me twenty minutes.”</i>\n\nIt’s fifteen. When the airlock cycles, Bianca steps through with her coat folded over her arm and her bag over her shoulder, a little out of breath like she walked faster than she meant to. Anno meets her with a hug that lifts her off her feet. You get a kiss, and " + (withKase ? "Kase gets his ears scratched until he’s purring before he can stop himself." : "a long, warm look over the top of her glasses that says she knows exactly why she’s here.") + "\n\n<i>“So,”</i> Bianca says, setting her bag down in your quarters and looking from " + (withKase ? "one of you to the next" : "Anno to you") + ". <i>“What’s the treatment plan?”</i>";
        return t;
    }
    // Anno and Bianca have never met: Steele makes the call and introduces them.
    function firstCall(withKase) {
        var t = "You fish out your Codex and call Bianca yourself. She picks up on the second ring, glasses pushed up into her golden hair, a stack of datapads at her elbow. <i>“[pc.name]? Is everything alright?”</i>\n\nYou tell her everything is fine, that the clinic is closed and she works too hard, and that there’s someone aboard you’d like her to meet. Anno leans into frame, beaming, and waves" + H(", most of the screen suddenly full of white fur and cleavage") + ". Bianca blinks at the snowy " + H("huskar", "ausar") + ", then at you, and her ears slowly turn pink.\n\n<i>“…Give me twenty minutes,”</i> she says.\n\nIt’s fifteen. When the airlock cycles, Bianca steps through with her coat folded over her arm, a little out of breath like she walked faster than she meant to. She gives you a kiss hello, then turns to Anno and offers her hand with the same warm, professional smile she gives her patients. <i>“It’s good to meet you. [pc.name] has told me a lot about you, Dr. Dorna. I’m Dr. Bianca Ketria.”</i>\n\n<i>“Just Anno.”</i> Anno ignores the hand and pulls her into a hug instead" + H(", which buries the poor doctor’s face in a great deal of soft, fluffy chest and thick white mane") + ", and Bianca squeaks. <i>“And the boss told me about you too. Didn’t mention the tails, though. Two? Seriously?”</i>\n\n<i>“Seriously,”</i> Bianca laughs, swishing them. Some of the stiffness goes out of her shoulders." + H(" Then the doctor in her wins, and she looks Anno up and down: the mane, the curves, the pudge. <i>“And you’re a huskar. [pc.name] said ausar.”</i>\n\n<i>“I </i>was<i>. Long story. It involves treats.”</i> Anno shoots you a look. <i>“Somebody’s treats.”</i>\n\n<i>“It suits you,”</i> Bianca says, and means it, and Anno preens.") + " <i>“You’re exactly how [pc.heShe] described you.”</i>\n\n<i>“Loud and gorgeous?”</i>\n\n<i>“I believe the words were </i>‘a lot.’<i>”</i>\n\nAnno cackles. Within ten minutes they’re sitting on your bed swapping stories about you, most of them embarrassing, and Bianca has stopped sitting quite so straight. Within twenty, Anno’s tail is resting across Bianca’s lap and Bianca is absently stroking it.";
        if (withKase) t += "\n\nKase, when he peeks in, gets a pat on the head from both of them at once.";
        t += "\n\n<i>“So,”</i> Bianca says eventually, looking from Anno to you, and the doctor’s voice has gone a little lower. <i>“I suspect you didn’t invite me over just to talk.”</i>";
        return t;
    }
    // Just the introduction, no sex (Anno's "Bianca?" menu before they've met).
    function justMeet() {
        flags.BIANCA_MET_ANNO = 1;
        var t = firstCall(false).replace(/\n\n<i>“So,”<\/i> Bianca says eventually[\s\S]*$/, "");
        t += "\n\nYou let them talk. It’s nice, honestly, watching two people you care about get along this easily. By the time Bianca checks the time and gasps, the three of you have gone through a pot of Anno’s coffee and most of a box of snacks.\n\n<i>“I have patients in the morning,”</i> she says, reluctantly gathering her coat. <i>“Anno, this was lovely.”</i>\n\n<i>“Come back soon, doc. And next time,”</i> Anno adds, with a wink at you, <i>“stay longer.”</i>\n\nBianca’s ears go pink again. She kisses you goodnight at the airlock and heads back into the station.";
        play([t], function () { safe(function () { processTime(90 + rand(30)); }); next(mainGameMenu); }, false);
    }
    // Kase and Bianca have never met: from Kase's Group sex? menu.
    function meetKase() {
        flags.TN_BX_MET_KASE = 1;
        var t = "You ask Kase if he’d like to meet someone special to you. He blinks at you, mismatched eyes wide, and then nods so hard his ears flop. <i>“Of course, captain. Is it… is it the doctor? Ms. Ketria? You talk about her sometimes.”</i>\n\nIt is. You call her, and she picks up on the second ring, and when you say there’s someone aboard who’d like to meet her, she smiles and says she’ll be right over.\n\nShe arrives fifteen minutes later with her coat over her arm, and finds Kase waiting with you in the galley, standing very straight with his hands clasped behind his back like he’s about to be inspected.\n\n<i>“You must be Kase.”</i> Bianca crouches a little to meet his eyes, and her voice goes soft in a way you’ve only heard a few times before. <i>“[pc.name] told me about a cute kaithrit on board. I’m Bianca Ketria. A physician, and a friend to [pc.name].”</i>\n\n<i>“Y-yes, ma’am. It’s an honor, ma’am.”</i>\n\nBianca laughs and reaches up to rub behind one of his fuzzy ears before he can stop her. He doesn’t try very hard. Within about four seconds he’s purring, red to the roots of his pine-green hair, and Bianca has the oddest look on her face: warm, and a little sad, and very far away.\n\n<i>“Sorry,”</i> she says, after a moment, letting him go. <i>“You just looked like you could use that.”</i>\n\n<i>“I d-don’t mind,”</i> Kase says. <i>“At all.”</i>\n\nThe three of you sit and talk over tea for an hour. Kase tells her about inventory systems in more detail than anyone has ever wanted, and Bianca listens to every word like it’s the most fascinating thing she’s ever heard. When she finally stands to go, he walks her all the way to the airlock.";
        var canChain = annoCrew() && flags.KASE_STEELETECH !== undefined && compatible() && genitals();
        if (canChain) t += "\n\nAnno, who has been ‘walking past’ the galley roughly every five minutes, finally gives up any pretense and leans on the doorframe. <i>“So,”</i> she says, grinning at all three of you. <i>“The doc’s met everybody now. Anybody else thinking what I’m thinking?”</i>";
        play([t], function () {
            safe(function () { processTime(60); });
            clearMenu();
            if (canChain) {
                addButton(0, "Anno & Bianca", function () {
                    if (!metAnno()) flags.BIANCA_MET_ANNO = 1;
                    var r = chainText();
                    play([kaseLead()].concat(r.pages), function () { finishChain(r); }, true);
                }, "Anno & Bianca", TIP_CHAIN);
                addButton(1, "Goodnight", meetKaseBye, "Goodnight", "Let Bianca head home. There’ll be other nights.");
            } else addButton(0, "Next", meetKaseBye);
        }, false);
    }
    function meetKaseBye() {
        play(["Bianca kisses you goodnight at the airlock, and then, after a moment’s thought, bends down and kisses Kase on the forehead too. He doesn’t stop blushing for an hour."], function () { next(mainGameMenu); }, false);
    }
    function kaseLead() {
        return "Bianca looks at Kase, who has gone very red and very still. <i>“Only if you want to,”</i> she tells him.\n\n<i>“I w-want to,”</i> Kase whispers. <i>“Please.”</i>\n\nAnno whoops. The four of you end up in your quarters about ninety seconds later.";
    }
    // From Bianca's ship night when Anno stays.
    function nightIntro() {
        return "<i>“Oh, I’m not sleeping yet,”</i> Anno announces, before you’ve even opened your mouth. " + H("She wrestles her top up over her chest, which takes some doing, since it was never really made for a huskar’s bust, and flings it somewhere behind her once she wins.", "She tugs her top over her head and flings it somewhere behind her.") + " <i>“Not with </i>this<i> view.”</i>\n\nBianca, already down to her underwear, laughs and lets Anno pull her into a kiss right there in front of you, a long, lazy one, Anno’s furry fingers sliding into golden hair and Bianca’s hands settling comfortably on Anno’s " + H("wide, soft hips, sinking into them", "hips") + ". When they part, both of them turn to look at you with exactly the same expression.\n\n<i>“Well, boss?”</i> Anno asks.\n\n<i>“We’re both at your disposal,”</i> Bianca adds, unhooking her bra. <i>“Medically speaking.”</i>";
    }

    /* ---------- Scene 1: Fluff Sandwich ---------- */
    function sandwichText() {
        var b = body(), c = hasCock(), v = hasVag();
        var ci = c ? cockIn(biancaCap()) : -1, ai = c ? cockIn(annoCap()) : -1;
        var P = [];
        var t = "";
        // Setup
        if (dressed()) t += "Two sets of hands make short work of your [pc.gear]. Anno handles the top half with enthusiasm and very little regard for fasteners; Bianca handles the bottom half with a surgeon’s efficiency, folding everything neatly over the back of a chair before she turns back to you. Anno, meanwhile, has already lost a sock somewhere under the bed and doesn’t care. The two of them meet in the middle with you between them, and for a moment there are four hands on you at once and nobody in any hurry to stop.\n\n";
        else t += "You’re already bare, which Anno takes as a personal compliment. Bianca takes it as an excuse to look you over from head to toe, slowly, with the professional thoroughness of a woman who very much enjoys her work. Anno doesn’t bother looking; she just gets her hands on you, warm and furry and greedy. The two of them meet in the middle with you between them, and for a moment there are four hands on you at once and nobody in any hurry to stop.\n\n";
        var bs = biancaSees();
        if (bs) t += bs + "\n\n";
        if (b === "taur") {
            t += "There’s no lying back on a bed for a body like yours, so Bianca improvises. <i>“Stand right there,”</i> she instructs, patting your flank, and lies down along the edge of the mattress on her back, sliding herself beneath your barrel until her head is somewhere under your belly and her hips are angled up toward your hindquarters. Anno climbs up onto the bed in front of you and stands on it, which, with your height, puts " + (AD() ? "her stiffening " + aCk() + ", sliding out of its furry sheath above a pair of heavy balls," : "the " + H("plump, fluffy white mound between her thick thighs", "fluffy white thatch between her thighs")) + " at exactly the right level for your face. <i>“Doctor’s a genius,”</i> Anno says, wobbling a little on the mattress as she braces both hands on your shoulders" + H(", her heavy breasts swaying with every wobble") + ". <i>“Doctor took anatomy,”</i> Bianca calls from somewhere beneath you.";
        } else if (b === "naga") {
            t += "You settle into the middle of the bed and let your tail do what it does best: loop after loop of [pc.skinFurScales] spilling across the mattress and curling up around its edges, until you’re lying back in a nest of your own coils. Bianca steps over one loop, then another, and kneels down in the middle of it all with an appreciative hum, running her palm along your scales. Anno doesn’t bother stepping; she just crawls up the length of you on all fours, grinning, " + H("her enormous breasts dragging along your scales the whole way, ") + "until she’s straddling your chest" + H(" with her thick, soft thighs and her plush belly resting warm against you") + ".\n\n<i>“Comfy,”</i> she decides, wiggling. <i>“Like a big scaly beanbag.”</i> <i>“Be nice,”</i> Bianca says, and then, quieter, to you: <i>“It </i>is<i> comfy.”</i> She pats your scales like she’s settling a nervous patient, and Anno snickers at her.";
        } else {
            t += "They push you back onto the bed together, one hand each on your [pc.chest], and you go down without a fight. Bianca settles between your [pc.legs], tails swaying lazily behind her. Anno crawls up the other way, over your [pc.belly] and up your chest, until she’s kneeling over you with her " + (AD() ? H("thick, fluffy thighs bracketing your head, ", "thighs on either side of your head, ") + "her heavy balls swaying over your chin, and her " + aCk() + ", already sliding out of its sheath," : H("thick, fluffy thighs bracketing your head, wide hips filling your whole view, and that plump, puffy pussy", "thighs on either side of your head and that fluffy white bush")) + " hovering a few inches above your face" + (AD() ? ", a bead of pre gathering at its tapered tip" : H(", already dripping onto your chin")) + ". <i>“Hi, boss,”</i> she says from up there, grinning down past " + H("the huge, pillowy curve of her breasts, which hide most of her face", "her breasts") + ".";
        }
        P.push(t);

        // First half: Bianca below, Anno above
        t = "";
        if (c) {
            if (b === "taur") {
                t += "Below and behind you, Bianca reaches up and wraps her fingers around your " + ck(ci) + ", guiding it down between her spread thighs. You feel the soft heat of her before you feel anything else, then her hands on your hind legs, pulling, and you sink into her with a long, shuddering breath. From under your barrel comes a moan that you feel more than hear. Her fingers dig into your hind legs, urging you deeper, and you oblige.";
            } else if (b === "naga") {
                t += "Bianca takes hold of your " + ck(ci) + ", rises up on her knees, and lowers herself onto it in one slow, practiced slide, the soft golden fluff of her thighs settling against your scales. Her tails lash once and then go still with pleasure. A loop of your tail curls up around her waist without you quite deciding to, and she leans back into it like a chair. Then she starts to move, slow and rolling, with her eyes half closed.";
            } else {
                t += "You feel Bianca before you see her: her soft, practiced fingers around your " + ck(ci) + ", her thumb sweeping across your " + ckh(ci) + ", her other hand braced on your [pc.hip]. Then she rises up and sinks down onto you in one slow, deliberate slide, and the moan she lets out is so heartfelt that Anno laughs. She stays there a moment, seated to the hilt, both tails fanning out behind her. Then she starts to move, slow and rolling, her hands spread on your [pc.belly] for balance.";
            }
            t += SB("Bianca", ci, b === "taur" ? "thrust" : "ride");
            if (cocks() >= 2) t += "\n\nYour other equipment doesn’t go to waste, either. Bianca keeps one hand wrapped around your spare length, pumping it in time with her hips as if it were the most natural thing in the world.";
            if (herm()) t += " Every so often her fingers slip lower, finding your [pc.vagina] and teasing its lips just enough to make you squirm.";
        } else {
            if (b === "taur") {
                t += "Below and behind you, Bianca slides herself further under your hindquarters, until you feel her breath on your [pc.vagina]. Her hands spread you open, gentle and sure, and then her tongue is on you: one long, slow lick from bottom to top that makes your hind legs tremble. She takes her time after that, exploring every fold with the same patient care she gives an exam. You can hear her humming to herself down there.";
            } else if (b === "naga") {
                t += "Bianca finds the slit of your [pc.vagina] among your scales without any searching at all, which you suppose is what you get for sleeping with a doctor. She lowers herself onto her stomach between your coils, spreads you with two fingers, and goes to work with her tongue. She takes her time, exploring every fold with the same patient care she gives an exam. You can hear her humming to herself down there.";
            } else {
                t += "Between your [pc.legs], Bianca hooks her arms under your thighs, spreads you wide, and presses a soft kiss to your [pc.vagina]. Then another, a little lower. Then her tongue, long and flat and unhurried, dragging up the length of your slit to swirl around your [pc.clit]. She takes her time after that, exploring every fold with patient care.";
            }
        }
        if (AD()) t += sandwichFeed(b, c);
        else t += "\n\nAbove you, Anno has run out of patience. " + (b === "taur"
            ? "She grabs a fistful of your [pc.hair] and pulls your face forward into her crotch"
            : "She lowers herself the last few inches and plants her pussy right on your mouth") + ", already wet, already hot, and grinds down with a happy little growl. She tastes like salt and clean fur, and she smells like the best kind of trouble." + H(" Anno is a lot of woman to have sitting on you these days: soft, heavy thighs smother your cheeks, her puffy lips spread wide over your mouth, and she’s so wet that she’s running down your chin before you’ve even started.") + " <i>“Get to it, boss.”</i>\n\nYou do. You lick into her, find her clit, and suck, and the growl turns into a yelp. Her fluffy white tail starts thumping " + (b === "taur" ? "against the mattress behind her" : "against your [pc.chest]") + " like a metronome. Somewhere " + (b === "taur" ? "beneath you" : "past her hips") + ", Bianca " + (c ? "picks up her pace" : "matches you lick for lick") + ", and for a while there’s nothing but the wet sounds of three bodies and two women moaning in harmony.";
        t += "\n\nThen Anno leans forward. You can’t see much past her thighs, but you hear it: the soft, surprised noise Bianca makes when Anno’s mouth finds hers, and the deeper, needier one that follows. They’re kissing over you, " + (c ? "Bianca still riding you" : "Bianca’s tongue still buried in you") + (AD() ? ", Anno still rocking her cock into your mouth," : ", Anno still grinding on your face,") + " and the knowledge of it hits you like a shot of something strong. Anno’s hips stutter and Bianca’s breath hitches, and you can feel both of them feeling it. For a long, wet minute, the three of you are one tangle of heat with you at the bottom of it.";
        if (b === "naga") t += " The tip of your tail finds Anno’s bushy one and winds around its base, tugging lightly, and she whines straight into Bianca’s mouth.";
        P.push(t);

        // Swap
        t = "<i>“Switch,”</i> Anno pants, eventually, pulling back. <i>“Switch, switch, I want a turn.”</i> <i>“You </i>had<i> a turn,”</i> Bianca points out, but she’s laughing, and she " + (c ? "lifts herself off you with a lingering, reluctant squeeze" : "pulls back with one last kiss to your [pc.clit]") + ". You lie there breathing hard and slick from the hips down, and neither of them lets you cool off for long.\n\nThe two of them trade places with a lot more giggling and groping than is strictly necessary, and Anno steals a kiss on the way past. ";
        if (c) {
            if (b === "taur") t += "Anno slides under your barrel, flops onto her back at the edge of the bed, and hooks her heels behind your forelegs to drag you in. Your " + ck(ai) + " finds her without any help at all; she’s so wet you slip straight to the hilt, and she howls." + H(" Her puffy huskar pussy squeezes you like a soft, wet fist, and her heavy breasts roll up toward her chin with every thrust.") + "";
            else if (b === "naga") t += "Anno doesn’t do slow. She grabs your " + ck(ai) + ", lines it up, and drops onto it with a howl, all at once, all the way down, her " + H("thick, furry thighs and wide, soft ass slapping against your coils", "furry thighs slapping against your coils") + ".";
            else t += "Anno doesn’t do slow. She swings a leg over your hips, grabs your " + ck(ai) + ", and drops onto it with a howl, all at once, her fluffy tail flagging high behind her." + H(" Her huge ass claps down against your hips, and every bounce after that sends a ripple through all of her, from her thick thighs to her soft belly to the massive breasts jiggling above you.") + "";
            t += SB("Anno", ai, b === "taur" ? "thrust" : "ride");
            if (AD()) t += "\n\n" + (b === "taur" ? "Her own " + aCk() + " slaps against her belly with every thrust you give her, drooling pre into her fur." : "Her own " + aCk() + " bobs and slaps against " + (b === "naga" ? "your scales" : "your [pc.belly]") + " with every bounce, drooling pre, while her heavy balls rest warm against the base of your cock.");
            if (knot(ai)) t += " <i>“And don’t you dare hold that knot back,”</i> she growls, grinding down against the swell of it. You don’t.";
        } else if (AD()) {
            t += sandwichMount(b);
        } else {
            if (b === "taur") t += "Anno ducks under your barrel and replaces Bianca there, and the difference is immediate: where Bianca was patient and precise, Anno is pure, eager hunger, her long ausar tongue lapping at your [pc.vagina] like she hasn’t eaten in a week.";
            else t += "Anno drops down between your " + (b === "naga" ? "coils" : "[pc.legs]") + " and replaces Bianca there, and the difference is immediate: where Bianca was patient and precise, Anno is pure, eager hunger, her long ausar tongue lapping at your [pc.vagina] like she hasn’t eaten in a week.";
        }
        t += "\n\nBianca takes Anno’s place above you" + (b === "taur" ? ", climbing carefully onto the mattress to stand in front of you" : "") + ", and she’s gentler about it: she " + (b === "taur" ? "cups your face in both hands and guides it to her" : "lowers herself slowly, brushing the soft golden fur of her thighs against your cheeks") + " until her pussy is pressed to your lips, and she lets out a long, shaky breath when you start to lick. She tastes different from Anno: sweeter, somehow, and she’s quieter, but her fingers knot in your [pc.hair] and don’t let go. Both of her tails sweep back and forth over you like a pair of golden fans. Every so often she rocks forward, just a little, chasing your tongue.";
        if (tits() && b !== "taur") t += "\n\nShe leans forward and gets a hand on each of your [pc.breasts], kneading slowly, rolling your [pc.nipples] between her fingers." + (lact() ? " When [pc.milk] beads up and runs over her knuckles, she makes a small, interested noise and licks her fingers clean." : "");
        P.push(t);

        // Climax
        t = "It can’t last. Not with this much fluff and heat and noise. Anno goes first, the way she does everything: loudly, all at once, " + sandwichPeak(b, c) + " and howling loud enough that you’re fairly sure the whole ship knows exactly what’s going on in your quarters. Bianca follows close behind with a soft, breathless cry, her thighs trembling around your head, her fingers tightening in your hair as she rides it out against your tongue.\n\nAnd then it’s your turn. ";
        if (c) {
            t += "You groan into Bianca’s pussy as your " + ck(ai) + " swells and pulses inside Anno, and she grinds down hard to take every drop, her tail wagging so fast it’s a white blur" + H(", her pussy gushing around you as she rides out her own peak") + ". " + (balls() ? "Your [pc.balls] draw tight and empty themselves into her in thick, heavy ropes of [pc.cum]. " : "") + (knot(ai) ? "Your knot locks her to you, and she makes a delighted, wordless noise about it. " : "") + (cocks() >= 2 ? "Bianca reaches back and catches your other cock as it goes off, painting her fingers and Anno’s furry thigh with your seed. " : "") + (herm() ? "Your [pc.vagina] clenches on nothing, gushing [pc.girlCum] down " + (b === "biped" ? "your thighs" : "your [pc.skinFurScales]") + ". " : "");
        } else if (AD()) {
            t += "Anno’s knot, locked tight inside you, presses on exactly the right spot with every twitch, and you come apart around it with a muffled cry into Bianca’s pussy, your [pc.vagina] clenching and milking her for every last drop. She just grinds into you, whimpering happily, until the two of you are twitching and begging each other to stop.";
        } else {
            t += "Anno’s tongue finds exactly the right spot and refuses to leave it, and you come apart under her with a muffled cry into Bianca’s pussy, your [pc.vagina] clenching and gushing [pc.girlCum] all over the eager ausar’s face. She just laps it up and keeps going until you’re twitching and begging her to stop.";
        }
        t += "\n\nAfterwards, nobody moves for a long time. " + (b === "taur"
            ? "You fold your legs and sink down onto the floor beside the bed, and the girls slide off the mattress to curl up against your flanks, one on each side."
            : (b === "naga" ? "Your coils go loose around the two of them, and they settle into the loops on either side of you like they were made to fit there."
                : "Anno flops down on one side of you, Bianca on the other, and the two of them throw an arm each across your [pc.chest] and meet in the middle" + H(". Anno’s mane makes a better pillow than the actual pillow") + ".")) + " Somebody’s tail is draped across your face and somebody else’s is tickling your " + (b === "biped" ? "[pc.feet]" : "[pc.skinFurScales]") + ", and you couldn’t care less whose is whose. The room smells of sweat and fur and sex, and the only sound is three people slowly getting their breath back.\n\n<i>“I’m prescribing that,”</i> Bianca murmurs, eyes closed. <i>“Twice weekly.”</i> <i>“Only twice?”</i> Anno says, without opening hers. <i>“Minimum,”</i> Bianca says, and Anno hums her approval into your shoulder.";
        P.push(t);
        return { pages: P, ci: ci, ai: ai, annoIn: AD() && !c ? "cunt" : null };
    }
    function sandwichFeed(b, c) {
        var t = "\n\nAbove you, Anno has run out of patience. ";
        if (b === "taur") t += "She grabs a fistful of your [pc.hair] and pulls your face forward, and the tapered tip of her " + aCk() + " bumps against your lips.";
        else if (b === "naga") t += "She shuffles up your chest on her knees until the tapered tip of her " + aCk() + " bumps against your lips.";
        else t += "She lowers her hips the last few inches, and the tapered tip of her " + aCk() + " bumps against your lips.";
        t += " <i>“Open up, boss. I’ve been thinking about this all night.”</i>\n\nYou open, and she slides in with a happy little growl: slow at first, then deeper, until her furry sheath is pressed to your lips and her balls are resting on your chin. She tastes like clean fur and salt. You suck, and the growl turns into a yelp; her knot gives a fat, eager throb against your mouth, and she has to hold herself back from pushing it in." + H(" Her heavy breasts sway above you with every careful thrust.") + " Her fluffy white tail starts thumping " + (b === "taur" ? "against the mattress behind her" : "against your [pc.chest]") + " like a metronome. Somewhere " + (b === "taur" ? "beneath you" : "past her hips") + ", Bianca " + (c ? "picks up her pace" : "keeps pace with her") + ", and for a while there’s nothing but the wet sounds of three bodies and two women moaning in harmony.";
        return t;
    }
    function sandwichMount(b) {
        var t;
        if (b === "taur") t = "Anno doesn’t go back under your barrel. She hops off the bed, circles around behind you, and grabs two fistfuls of your flanks. <i>“Hold still, boss.”</i> Her " + aCk() + ", still slick with your spit, slides up between your hind legs, finds your [pc.vagina] on the second try, and sinks in, all the way down to the knot.";
        else if (b === "naga") t = "Anno slides down into the loops of your tail, finds the slit of your [pc.vagina] by feel, and pushes her " + aCk() + " into you, still slick with your spit, all the way down to the knot.";
        else t = "Anno drops down between your [pc.legs], hooks them over her hips, and lines up her " + aCk() + ", still slick with your spit. She sinks into your [pc.vagina] in one long push, all the way down to the knot, and lets out a long, shaky groan.";
        t += "\n\n<i>“Oh, stars,”</i> she pants. <i>“Okay. Okay, </i>now<i> I get it.”</i> Then she starts to move, quick and eager, the way she does everything, her balls slapping against you on every stroke and her knot thumping at your entrance like it’s knocking to be let in.";
        return t;
    }
    function sandwichPeak(b, c) {
        if (!AD()) return c ? "clamping down around you" : "burying her face in you";
        if (c) return "clamping down around you while her " + aCk() + " goes off untouched, spraying hot " + aRace() + " cum " + (b === "taur" ? "across her own belly and up the underside of your barrel," : "across your [pc.belly],");
        return "shoving her knot into you and flooding your [pc.vagina] with hot " + aRace() + " cum,";
    }

    /* ---------- Scene 2: Stack 'Em ---------- */
    function stackText() {
        var b = body(), c = hasCock();
        var ci = c ? cockIn(biancaCap()) : -1, ai = c ? cockIn(annoCap()) : -1;
        var aInto = AD() && !c ? (Math.random() < 0.5 ? "pc" : "Bianca") : null;
        var P = [], t = "";
        t += "You have an idea. You share it, in a low voice, with a hand on each of their backs, and watch it land: first Anno’s ears shoot straight up, then Bianca’s face goes pink all the way to the tips of hers. <i>“Oh, I </i>like<i> the way the boss thinks,”</i> Anno says. <i>“That’s,”</i> Bianca says, and swallows, and pushes her glasses up her nose, and doesn’t finish the sentence. She’s already reaching for the clasp of her bra.\n\n";
        if (dressed()) t += "You shed your [pc.gear] while they arrange themselves. ";
        t += "Bianca lies back across the " + (b === "taur" ? "end of the bed, hips right at the edge of the mattress" : "bed") + ", golden hair fanned out, both tails spilling off to one side. Anno climbs on top of her, chest to chest, belly to belly" + H(" (Bianca lets out a soft <i>“oof”</i> as all that huskar settles onto her, then laughs and wraps her arms around it)") + ", and the two of them settle into place with a lot of wriggling and giggling: Anno’s " + H("enormous, pillowy breasts spilling out around Bianca’s heavy ones, Anno’s soft belly pressed to Bianca’s", "big, perky breasts pressed down into Bianca’s heavy ones") + ", Anno’s knees planted wide on either side of Bianca’s hips, and Bianca’s legs wrapped up around the backs of Anno’s " + H("thick ", "") + "thighs. From behind, it’s a sight that deserves its own holo: " + H("two plush, fluffy asses, one gold and one snowy white and very, very wide, and two glistening pussies stacked one atop the other, close enough to kiss, Anno’s fat and puffy and already dripping onto Bianca’s.", "two plush, fluffy asses, one snowy white, one gold, and two glistening pussies stacked one atop the other, close enough to kiss.") + "\n\nWhich, up at the other end, is exactly what their owners are doing. Anno kisses like she’s starving, all tongue and eager little growls, and Bianca meets her with slow, patient warmth until Anno melts into it. Their hands are everywhere, in hair and fur and on each other’s breasts. You can hear the soft, wet sounds of it from where you stand, and it does nothing at all for your patience." + (AD() ? " Down below, a pair of heavy, fluffy balls hangs beneath Anno’s pussy, and her " + aCk() + " is out of sight, trapped hot and hard between their bellies." : "") + sees([biancaSees()]);
        P.push(t);

        t = "";
        if (c) {
            if (b === "taur") t += "You step up behind them, forelegs planting on the mattress on either side of the pile of fur, your barrel casting both girls into shadow. It takes a little shuffling, but your " + ck(ai) + " finds Anno’s pussy first, the top one, and she arches her back with a long, delighted groan as you push into her. Underneath her, Bianca feels every inch of it through Anno’s body and gasps along with her.";
            else if (b === "naga") t += "You rear up behind them and let your coils do the work, sliding loop after loop around the bed and the two women on it until they’re cinched together in a warm, scaly embrace, held exactly where you want them. Then you press your " + ck(ai) + " to Anno’s pussy, the top one, and slide home. She arches against your coils with a long, delighted groan. Underneath her, Bianca feels every inch of it through Anno’s body and gasps along with her.";
            else t += "You kneel behind them, grab a handful of each ass" + H(" (Anno’s is a lot more than a handful these days, and your fingers sink right in)") + ", and press your " + ck(ai) + " to the top pussy first. Anno’s. She arches her back with a long, delighted groan as you push into her, and her tail flags up and smacks you in the chest." + H(" Her puffy huskar pussy is so wet that it squelches.") + " Underneath her, Bianca feels every inch of it through Anno’s body and gasps along with her.";
            t += SB("Anno", ai, "thrust");
            t += "\n\nYou give her a dozen long, slow strokes, until she’s panting into Bianca’s mouth and pushing back against you, and then you pull out. <i>“Heeey,”</i> Anno whines, wiggling her ass at you in protest. But you’re already lining up with the pussy below, and Bianca’s answering moan when you sink into her drowns Anno out entirely. She’s tighter than Anno, softer somehow, and you feel her legs squeeze around Anno’s thighs as she takes you.";
            t += SB("Bianca", ci, "thrust");
            t += "\n\nAnd so it goes: a dozen strokes for one, a dozen for the other, back and forth, until you’ve lost count and the two of them are a single moaning, writhing pile of fur and tails. Each time you pull out of one, your " + ck(ci) + " drags up through the wet, slippery valley where their pussies meet, and both of them gasp at once. Their juices run together and drip down onto the sheets, and the sound of it is filthy. You stop keeping count after a while, and neither of them complains.";
            t += "\n\nUp at the far end of the pile, they’re barely managing to kiss anymore. Anno keeps breaking off to moan into Bianca’s neck, and Bianca keeps losing her glasses and not bothering to fix them. " + (b === "taur" ? "From under your barrel" : "From the middle of the pile") + " you can hear them egging each other on in breathless whispers. <i>“He’s in you now, isn’t he,”</i> Anno pants, at one point, and Bianca only whimpers yes. Their tails are tangled together and twitching, white and gold, in time with every stroke.";
            if (AD()) t += "\n\nEvery stroke into Anno grinds her trapped " + aCk() + " along Bianca’s belly, and before long Bianca slips a hand down between them and wraps her fingers around it, pumping it in time with you.";
            if (cocks() >= 2) t += "\n\nEventually you stop being polite about it. You line up two cocks at once, one for each of them, and push into both together. The noise they make is incredible.";
            if (herm()) t += "\n\nBianca’s hand snakes back between all of your bodies and finds your [pc.vagina], and her slim, clever doctor’s fingers slip inside you in time with your thrusts.";
            if (b === "naga") t += "\n\nThe tip of your tail, meanwhile, has found its way between Anno’s cheeks, and teases at her tailhole until she’s whining.";
        } else {
            if (b === "taur") {
                t += "There’s no climbing on top of anybody for a body like yours, so you do the next best thing: you step up over the pile of girls until they’re both underneath your barrel, and lower your hindquarters until your [pc.vagina] presses down against Bianca’s mound, right below Anno’s. It takes some shuffling. Then you grind, and all three of you moan at once.";
            } else if (b === "naga") {
                t += "You slide up over them and wrap them both in your coils, then press the slit of your [pc.vagina] down against Bianca’s pussy, right beneath Anno’s, and start to grind. Your scales are smooth and warm against Bianca’s fluff, and she gasps into Anno’s mouth. Anno grinds back against you from above, and the three of you find a slow, rocking rhythm. It’s clumsy and slippery and wonderful.";
            } else {
                t += "Anno shifts up a little to make room, and you slide in underneath her, on top of Bianca, until all three of you are stacked. Bianca wraps her arms around you, and you can feel her heartbeat through her chest. Your [pc.vagina] presses down against Bianca’s, slick against slick, and Anno settles back on top of you both, her " + H("huge, heavy breasts pillowing over your back, her soft belly resting on you,", "soft breasts on your back") + " and her wet pussy grinding against your [pc.butt].";
            }
            if (AD()) t += stackAnnoTurns(b);
            else t += "\n\nThen Anno slides back and down, off the pile, and settles in behind all of you on her knees. You feel her breath first, then her tongue: one long, wet lick that starts on Bianca, drags up through the place where you and the doctor are pressed together, and ends on you. <i>“Two for one,”</i> she says, muffled. <i>“Best deal on Tavros.”</i> Bianca groans something about her bedside manner, and Anno answers by doing it again.\n\nAnd then she gets serious. Back and forth, her long ausar tongue switches between you, sometimes lapping at one, sometimes both, sometimes just pressing flat into the slick place in between and letting the two of you grind against it. Bianca clings to you, moaning into your neck, her nails digging into your back. You can feel her trembling under you.";
        }
        P.push(t);

        t = "Bianca goes first, and it’s a beautiful thing: a long, helpless cry, her back arching off the mattress, both tails going rigid and then curling tight. She shakes all over, the way she never quite lets herself shake anywhere else. " + (c ? "Her pussy squeezes you like a fist" : "You feel her pussy pulse against yours") + ", and that sets Anno off a moment later, howling " + stackHowl(c, aInto) + ".\n\nYou last about three more seconds. ";
        if (c) {
            var into = Math.random() < 0.5 ? "Anno" : "Bianca";
            t += "You pull out at the last moment and drive into " + (into === "Anno" ? "Anno’s" : "Bianca’s") + " pussy for the finish, burying yourself to the hilt and emptying " + (balls() ? "your [pc.balls]" : "yourself") + " in thick, hot ropes of [pc.cum]. " + (knot(into === "Anno" ? ai : ci) ? "Your knot swells and locks you inside her, and the whole pile collapses together with a groan. " : "") + (cocks() >= 2 ? "Your other cock spurts all over the girls’ stacked asses and drips down between them. " : "") + "When you finally slide free, [pc.cum] runs out of her and down into the other one, and Anno starts giggling and can’t stop.";
            t = { text: t, into: into };
        } else if (AD()) {
            t += "Your [pc.vagina] clenches " + (aInto === "pc" ? "around Anno’s knot" : "against Bianca’s") + ", and you cry out and grind down hard, gushing [pc.girlCum] all over the both of them, until all three of you are twitching and begging for mercy.";
            t = { text: t, into: null };
        } else {
            t += "Your [pc.vagina] clenches against Bianca’s, and you cry out and grind down hard, gushing [pc.girlCum] all over her and all over Anno’s face, and Anno just keeps licking until all three of you are twitching and begging for mercy.";
            t = { text: t, into: null };
        }
        var into = t.into;
        t = t.text + "\n\nThe pile collapses sideways into a heap of limbs and tails. Nobody untangles it. Bianca ends up with her face tucked into your neck, and Anno ends up draped over both of you like a " + H("very large, very soft, very fluffy", "large") + ", sweaty, satisfied blanket. Somebody’s tail is in your face and somebody’s knee is in your ribs, and you wouldn’t move for a million credits.\n\n<i>“Okay,”</i> Anno says, after a while. <i>“New favorite. Sorry, everything else.”</i> Bianca just laughs, quiet and breathless, and reaches across to scratch behind her ear.";
        P.push(t);
        return { pages: P, ci: ci, ai: ai, into: into, aInto: aInto };
    }
    function stackAnnoTurns(b) {
        return "\n\nThen Anno slides back and down, off the pile, and " + (b === "taur" ? "comes up behind your hindquarters" : "settles in behind all of you on her knees") + ". You feel her balls first, heavy and warm, bumping against you as she lines up, and then her " + aCk() + ": the tapered tip dragging through the slick place where you and the doctor are pressed together. <i>“Two for one,”</i> she says, grinning. <i>“Best deal on Tavros.”</i> Bianca groans something about her bedside manner, and Anno answers with a wet slap of her cock against both of you.\n\nShe takes Bianca first, sliding into the doctor with a long, happy groan, a dozen quick strokes that rock all three of you, and then she pulls out and pushes into your [pc.vagina] instead. Then back. Then you again. Back and forth she goes, a dozen for one and a dozen for the other, her knot thumping against whichever of you she’s in, until Bianca is clinging to you and moaning into your neck, her nails digging into your back.";
    }
    function stackHowl(c, aInto) {
        if (!AD()) return c ? "into Bianca’s shoulder" : "into the both of you";
        if (c) return "into Bianca’s shoulder, her trapped " + aCk() + " pulsing in Bianca’s hand and pumping hot " + aRace() + " cum all over both their bellies";
        return "into the both of you as she buries herself in " + (aInto === "pc" ? "your [pc.vagina]" : "Bianca") + " one last time, her knot swelling tight and her balls emptying in thick, hot spurts";
    }

    /* ---------- Scene 3: Daisy Chain (with Kase) ---------- */
    function chainText() {
        var b = body(), c = hasCock();
        var ki = c ? fits(kaseAnalCap()) : -1;
        var ai = c ? cockIn(annoCap()) : -1;
        var mode = c ? (ki >= 0 ? "kase" : (fits(annoCap()) >= 0 ? "anno" : "hotdog")) : "ride";
        var P = [], t = "";
        t += "Kase doesn’t really know what to do with his hands. Bianca solves that by taking them in hers, sitting down on the edge of the bed and pulling him gently down between her knees. <i>“You don’t have to do anything you don’t want to,”</i> she tells him, very softly, brushing a lock of pine-green hair out of his mismatched eyes. <i>“Understand?”</i>\n\n<i>“Yes, ma’am,”</i> Kase whispers. <i>“I want to. I really, really want to.”</i> <i>“Good boy,”</i> she murmurs, and his tails go straight up. He looks so happy about it that even Anno goes soft for a second.\n\nAnno, meanwhile, is less interested in gentleness. She’s already naked and has gotten " + (dressed() ? "your [pc.gear] halfway off you" : "a hand on your [pc.butt]") + " by the time you look back over. <i>“They’re cute,”</i> she says, nodding toward the pair on the bed, <i>“but I’m impatient. What’s the plan, boss?”</i> You tell her. She grins so wide you can see every one of her teeth." + sees([biancaSees(), kaseSees()]);
        P.push(t);

        t = "";
        if (mode === "ride") {
            if (b === "taur") {
                t += "Since you can’t exactly lie down on the bed, the bed comes to you: Anno drags the mattress onto the floor with a grunt, and Bianca coaxes Kase down onto his back across the middle of it. You step over him carefully, one hoof at a time, until he’s lying beneath your barrel, wide-eyed, his barbed little cock standing straight up toward your [pc.vagina]. Bianca reaches under you and guides it home as you lower your hindquarters.\n\nKase lets out a squeak. You let out something a lot lower.";
            } else if (b === "naga") {
                t += "Bianca coaxes Kase down onto his back in the middle of the bed, and you pour yourself over him, coils sliding around and around the both of you, until he’s cocooned in warm [pc.skinFurScales] up to his chest. He wriggles a little, testing the hold, and then goes very still and very red. Bianca reaches down into the loops and guides his barbed little cock to the slit of your [pc.vagina], and you sink down onto him.\n\nKase lets out a squeak. You let out something a lot lower.";
            } else {
                t += "Bianca coaxes Kase down onto his back in the middle of the bed, and you climb on top of him, knees on either side of his slim hips. His barbed little cock is already hard and leaking, and he stares up at you, red to the ears, as you take it in hand and sink down onto it. Bianca kneels beside him and strokes his hair the whole time, murmuring that he’s doing so well.\n\nKase lets out a squeak. You let out something a lot lower.";
            }
            t += " Those soft, nubby barbs drag along your inner walls with every inch, and you can’t help rocking your hips to feel them again. Kase’s hands hover uncertainly in the air until you take them and set them on your hips, where they belong.\n\nThen Bianca climbs up onto the bed beside his head, tails swaying, and looks down at him. <i>“May I?”</i> Kase nods so fast his ears flap. Bianca swings a leg over and settles herself onto his face, facing you, and his muffled moan of happiness vibrates up through his cock and into you.\n\n" + chainAnnoRide(b) + " Across from you, Bianca’s eyes have gone half-lidded behind her glasses; she reaches out, takes your hand, and pulls it to her breast. Her nipple is hard under your palm, and she sighs when you squeeze.";
            t += "\n\nSo there you are: riding the shy kitty-boy, " + (annoBack(b) ? "stuffed full of your ausar from behind" : "kissing your ausar") + ", fondling your doctor, while Kase eats Bianca out with the desperate dedication of a boy who has wanted to do exactly this for a very long time. Every time Bianca moans, Kase bucks up into you, and every time Kase bucks up into you, you moan " + (annoBack(b) ? "and rock back onto Anno’s cock" : "into Anno’s mouth") + ". It goes around and around like that, each of you setting off the next. Kase’s purr starts up somewhere in the middle of it, loud enough that you can feel it through his hips.";
        } else {
            // Kase in Bianca, Anno on Bianca's face
            if (b === "taur") {
                t += "Bianca lies back across the end of the bed with her hips at the very edge, and draws Kase in to stand between her legs. He slides into her slowly, almost reverently, and she cups his face and tells him he’s doing wonderfully, and he looks like he might cry. Anno climbs onto the bed and settles herself over Bianca’s face, facing outward, toward Kase. Toward you." + H(" Between those thick, fluffy thighs and that wide huskar ass, Bianca’s face more or less disappears; a happy, muffled hum is all that tells you she’s still under there.") + "\n\nAnd you step up behind Kase, rear up, and bring your forelegs down onto the mattress on either side of the whole pile, your barrel looming over the little kaithrit’s back.";
            } else if (b === "naga") {
                t += "Bianca lies back in the middle of the bed and draws Kase down between her legs. He slides into her slowly, almost reverently, and she cups his face and tells him he’s doing wonderfully, and he looks like he might cry. Anno climbs on and settles herself over Bianca’s face, facing Kase. Facing you." + H(" Between those thick, fluffy thighs and that wide huskar ass, Bianca’s face more or less disappears; a happy, muffled hum is all that tells you she’s still under there.") + "\n\nAnd you slide up behind them all, coils spilling across the bed and looping around Kase’s hips and Bianca’s legs and Anno’s waist, gathering the whole pile up into your embrace.";
            } else {
                t += "Bianca lies back in the middle of the bed and draws Kase down between her legs. He slides into her slowly, almost reverently, and she cups his face and tells him he’s doing wonderfully, and he looks like he might cry. Anno climbs on and settles herself over Bianca’s face, facing Kase. Facing you." + H(" Between those thick, fluffy thighs and that wide huskar ass, Bianca’s face more or less disappears; a happy, muffled hum is all that tells you she’s still under there.") + "\n\nAnd you kneel down on the bed behind Kase, and put a hand on the small of his back, just above the base of his tails.";
            }
            t += " Kase looks back at you over his shoulder, eyes huge and mismatched and very, very hopeful. Bianca smiles at you over the top of his head like she knows exactly what you’re thinking. Anno just wiggles her eyebrows.";
            if (mode === "kase") {
                t += "\n\n<i>“C-captain?”</i> he squeaks, and then Anno presses a bottle of lube into your hand with a wink, and he understands. His tails part for you all on their own. Bianca murmurs something soothing into his ear, and he nods against her shoulder.\n\nYou take your time. Slick fingers first, then the " + ckh(ki) + " of your " + ck(ki) + ", pressing against his tight little tailhole until it gives, and then a long, slow push. Kase whimpers, high and helpless, and the motion drives him deeper into Bianca, who gasps. When you pull back, he pulls back. When you push in, he pushes in. You’re fucking both of them at once, really. Kase is just in the middle.";
            } else if (mode === "anno") {
                t += "\n\nYou consider the little kaithrit’s tight tailhole for a long moment, then the sheer size of your " + ck(ai) + ", and come to the sensible conclusion. Instead, you reach past Kase and tap Anno on the thigh.\n\n<i>“Me?”</i> She’s already scooting back off Bianca’s face. <i>“Me. Yes. Good call, boss.”</i>\n\nShe flops forward onto her hands and knees beside the pair, " + H("her huge ass up and jiggling, tail flagging, her heavy breasts swaying beneath her", "ass up, tail flagging") + ", and you slide into her from behind" + H(", into a pussy so puffy and wet it practically pulls you in") + ". Bianca pulls Kase down into a kiss, Anno reaches over and drags Bianca’s hand to her breast, and the four of you rock together on the bed in a tangle of fur and tails.";
                t += SB("Anno", ai, "thrust");
            } else {
                t += "\n\nYour " + ck(ai) + " is, frankly, too much for anyone in this room tonight, so Anno takes matters into her own hands. Literally. She reaches back, grabs it, and wedges it between the " + H("enormous, pillowy cheeks of her huskar ass, which swallow it whole, squeezing them together around you with both hands until you can barely see anything of yourself but the tip", "soft, plush cheeks of her ass, squeezing them together around you with both hands") + ". <i>“There,”</i> she says. <i>“Problem solved. Hump away, boss.”</i>\n\nYou do, grinding along the " + H("deep, soft valley of her ass, every thrust sending a wave through all that plush white flesh,", "soft valley of her ass") + " while she rides Bianca’s face, and Kase fucks Bianca, and Bianca moans into Anno.";
            }
            if (AD()) t += chainTop(mode);
            else t += "\n\nUp at the top of the pile, Anno is grinding down on Bianca’s face with her eyes half closed and her tongue hanging out, and Bianca’s muffled moans rise and fall in time with Kase’s thrusts. Anno reaches out, grabs a fistful of Kase’s hair, and kisses him, hard; he squeaks into her mouth and his whole body shudders. When she lets him go, he’s panting and dazed, and Bianca kisses him too, much more gently.";
            if (herm()) t += " Anno’s free hand finds your [pc.vagina] too, and she fingers you lazily the whole time, just because she can.";
            if (mode === "kase" && b === "naga") t += " Your coils tighten around all three of them, squeezing the pile closer, and every squeeze pulls Kase back onto your cock and drives him forward into Bianca.";
        }
        t += "\n\nThe four of you find a rhythm together, slow at first and then not slow at all. The bed creaks in protest under all of you, and nobody cares. Bianca’s hands roam everywhere she can reach, and every so often she catches your eye and smiles, flushed and messy and nothing like the composed doctor in her clinic. It’s sweaty and tangled and loud, and it is exactly what you wanted. You can feel the heat building low in your belly, and from the sounds around you, you’re not the only one.";
        P.push(t);

        t = "It’s Kase who breaks first, of course. Poor boy never stood a chance. He comes with a long, keening yowl";
        if (mode === "ride") {
            t += ", hips bucking up into you, that barbed little cock pulsing as he fills your [pc.vagina] with hot kitty cum. The feeling of it, of those barbs flaring and dragging as he twitches inside you, sends you right over the edge after him, and you clench down on him and cry out " + (annoBack(b) ? "loud enough to rattle the bulkheads, clenching down on Anno too" : "into Anno’s mouth") + ".";
            if (hasCock()) t += b === "biped" ? " Your own [pc.cocks] " + (cocks() > 1 ? "spray" : "sprays") + " [pc.cum] all across Kase’s heaving chest." : " Your own [pc.cocks] " + (cocks() > 1 ? "spray" : "sprays") + " [pc.cum] across the mattress beneath you.";
            t += "\n\nBianca goes next, grinding down on Kase’s face with a soft, shuddering cry, and Anno last, loudest, " + chainRideAnnoCum(b) + ". The three of you shake and sigh together, and Kase whimpers happily under all of it. Nobody moves for a long moment afterward. Bianca is the first to laugh, soft and shaky.";
        } else {
            t += ", spilling himself deep inside Bianca, and she wraps her legs around him and holds him there, moaning into Anno’s pussy as she comes around him.";
            if (mode === "kase") t += " The way his tailhole clamps down on you as he cums is too much, and you bury yourself in him and let go, flooding the little kaithrit’s ass with " + (balls() ? "everything your [pc.balls] have to give" : "your [pc.cum]") + ". He sobs with happiness." + (knot(ki) ? " Your knot pops into him, and he gasps, and Bianca strokes his hair and tells him he’s taking it so well." : "");
            else if (mode === "anno") t += " Anno howls as she comes on your " + ck(ai) + ", clamping down hard, and drags your orgasm out of you with her. You flood the eager ausar with " + (balls() ? "everything your [pc.balls] have to give" : "your [pc.cum]") + "." + (knot(ai) ? " She pushes back to take your knot, too, because of course she does." : "") + (AD() ? " Her own " + aCk() + " goes off in Bianca’s fist a moment later, splattering the sheets." : "");
            else t += " Anno squeezes her cheeks around you one last time and you come all over her back, thick ropes of [pc.cum] striping her white fur and dripping down onto Bianca’s belly. Anno howls her own orgasm into the room a second later.";
            if (mode !== "anno") t += "\n\nAnno comes last and loudest, grinding down on Bianca’s tongue and howling at the ceiling" + (AD() ? " as she pumps hot " + aRace() + " cum down Kase’s throat. He swallows every drop, red to the ears, and licks his lips after." : ".") + " She shakes all over with it, tail thumping the mattress, and when she finally slumps she’s grinning like an idiot. Bianca laughs breathlessly underneath her, and Kase just stares. For a while the only sound in the room is breathing.";
        }
        t += "\n\nAfterwards, the four of you collapse into one big, damp heap" + (b === "taur" ? " on the floor around you, the girls and Kase curled against your flanks" : (b === "naga" ? ", wrapped up in the warm loops of your tail" : "")) + ". Kase ends up in the middle, purring so loudly you can feel it in your teeth, with Bianca holding him from one side and Anno from the other and you holding all of them. Somebody’s tail is tickling your nose, and you can’t be bothered to find out whose. The room smells like sweat and sex and four kinds of shampoo.\n\n<i>“Group sex,”</i> Anno announces to the ceiling, <i>“is the best idea you’ve ever had, boss.”</i> <i>“M-mhm,”</i> Kase agrees, muffled, from somewhere inside " + H("Anno’s cleavage, which has swallowed his whole head. Bianca, who has very nice breasts of her own, looks almost jealous", "Bianca’s cleavage") + ". Bianca just strokes his hair and doesn’t argue, and Anno takes that as a yes.";
        P.push(t);
        return { pages: P, mode: mode, ki: ki, ai: ai, annoIn: AD() ? (mode === "ride" ? (b !== "naga" ? "ass" : null) : (mode !== "anno" ? "kase" : null)) : null };
    }
    // Daisy Chain with Anno's dick. Steele riding Kase (no cock): Anno takes Steele's ass
    // (biped, taur); a naga Steele strokes it with her tail instead.
    function annoBack(b) { return AD() && b !== "naga"; }
    function chainAnnoRide(b) {
        if (!AD()) return "Anno takes the last spot, kneeling up beside you and pulling you into a messy, eager kiss" + H(", her thick mane brushing your cheek and her huge, soft breasts squashed against your side") + ". Her hand slides between your bodies to find your [pc.clit], and she rubs it in slow circles while you ride.";
        if (b === "naga") return "Anno takes the last spot, kneeling up beside you and pulling you into a messy, eager kiss" + H(", her thick mane brushing your cheek and her huge, soft breasts squashed against your side") + ". Her " + aCk() + " pokes hard against your side, so you curl the tip of your tail around it and pump it in time with your hips, and she whines into your mouth while you ride.";
        return "Anno takes the last spot, " + (b === "taur" ? "coming up behind your hindquarters" : "kneeling up behind you") + ", and you feel her " + aCk() + " slide hot and wet between your cheeks. <i>“Your pussy’s taken, boss,”</i> she says, " + (b === "taur" ? "squeezing your flank" : "nipping at your ear") + ". <i>“So I’m calling dibs on the back door.”</i> She slicks herself with a palmful of lube and eases in, slow and careful for once, until her sheath is snug against your [pc.butt] and her balls are resting against Kase’s. Every time Kase bucks up into you, you rock back onto her.";
    }
    function chainRideAnnoCum(b) {
        if (!AD()) return "with her own fingers buried between her thighs and her forehead pressed to yours";
        if (b === "naga") return "spraying hot " + aRace() + " cum across your coils with her forehead pressed to yours";
        return "burying her knot in your [pc.asshole] with a howl and flooding you with hot " + aRace() + " cum until it runs down over Kase’s balls";
    }
    function chainTop(mode) {
        if (mode === "anno") return "\n\nAnno’s " + aCk() + " swings heavy beneath her with every thrust you give her, slapping against her belly, until Bianca reaches over and wraps her fingers around it. Anno grabs a fistful of Kase’s hair and kisses him, hard; he squeaks into her mouth and his whole body shudders. When she lets him go he’s dazed and pink to the ears, and Anno looks very pleased with herself.";
        return "\n\nUp at the top of the pile, Anno is grinding down on Bianca’s face with her eyes half closed, her balls resting on the doctor’s nose and her " + aCk() + " bobbing right in front of Kase. She grabs a fistful of his pine-green hair and guides him to it. He squeaks, goes red to the tips of his ears, and then, very obediently, opens his mouth; his whole body shudders as she slides in. Bianca’s muffled moans rise and fall in time with all of it.";
    }

    /* ---------- Finishers ---------- */
    function finishSandwich(r) {
        cum(); annoSexed(); biancaSexed(); inc("TN_AB_SANDWICH");
        if (hasCock()) load(anno, "cunt", r.ai);
        if (r.annoIn) takeAnno(r.annoIn);
        safe(function () { pc.lust(0, true); });
        safe(function () { processTime(50 + rand(20)); });
        next(function () { morning(false); });
    }
    function finishStack(r) {
        cum(); annoSexed(); biancaSexed(); inc("TN_AB_STACK");
        if (hasCock() && r.into) load(r.into === "Anno" ? anno : bianca, "cunt", r.into === "Anno" ? r.ai : r.ci);
        if (r.aInto === "pc") takeAnno("cunt");
        else if (r.aInto === "Bianca") safe(function () { bianca.loadInCunt(anno, 0); });
        safe(function () { processTime(50 + rand(20)); });
        next(function () { morning(false); });
    }
    function finishChain(r) {
        cum(); annoSexed(); biancaSexed(); inc("TN_AB_CHAIN");
        safe(function () { kase.orgasm(); });
        inc("KASE_SEXED");
        if (r.mode === "ride") {
            safe(function () { pc.cuntChange(0, kase.cockVolume(0), pc.vaginalVirgin, false, false); });
            safe(function () { pc.loadInCunt(kase, 0); });
            inc("KASE_FUCKED_PCVAG");
        } else {
            safe(function () { bianca.loadInCunt(kase, 0); });
            if (r.mode === "kase") load(kase, "ass");
            else if (r.mode === "anno") load(anno, "cunt", r.ai);
        }
        if (r.annoIn === "ass") takeAnno("ass");
        else if (r.annoIn === "kase") safe(function () { kase.loadInMouth(anno); });
        safe(function () { processTime(60 + rand(20)); });
        next(function () { morning(true); });
    }

    /* ---------- Double Stack (TN_MultiDick_v3.2.js; written by Claude for Neston) ---------- */
    // Stack 'Em with two or more cocks: one in each girl at once, the whole time.
    var TIP_DD = "Stack the girls up and fill them both at once: one cock for Anno, one for Bianca.";
    function ddOffer(slot, fn, why) {
        safe(function () {
            var MD = window.tnMultiDick;
            if (!MD) return;
            MD.offer(slot, "Double Stack", fn, TIP_DD, why || null);
        });
    }
    function ddText() {
        var MD = window.tnMultiDick, b = body();
        var p = MD.pick(annoCap(), biancaCap());
        var ai = p.a, ci = p.b, more = MD.others(p), extra = MD.extraCount(p);
        var P = [], t = "";
        t += "You have an idea, and this time you don’t bother explaining it. You just " + (b === "taur" ? "step up close and let them look" : "take each of them by the hand and guide it down") + " to your " + (MD.n() > 2 ? "[pc.cocksLight]" : "pair of cocks") + ", and watch it land: first Anno’s ears shoot straight up, then Bianca’s face goes pink all the way to the tips of hers. <i>“Oh, I </i>like<i> the way the boss thinks,”</i> Anno says. <i>“One each? No waiting?”</i>\n\n<i>“That’s very… efficient,”</i> Bianca manages, and swallows, and pushes her glasses up her nose. She’s already wriggling out of her panties. Anno is already halfway out of her uniform. Neither of them seems to need any convincing at all.\n\n";
        if (dressed()) t += "You shed your [pc.gear] while they arrange themselves. ";
        t += "Bianca lies back across the " + (b === "taur" ? "end of the bed, hips right at the edge of the mattress" : "bed") + ", golden hair fanned out, both tails spilling off to one side. Anno climbs on top of her, chest to chest" + H(", all that soft huskar weight settling onto the doctor with an <i>“oof”</i> and a giggle", "") + ", knees planted wide on either side of Bianca’s hips. From behind, it’s a sight that deserves its own holo: two plush, fluffy asses, one " + H("snowy white and very, very wide", "snowy white") + " and one gold, and two glistening pussies stacked one atop the other, close enough to kiss." + (AD() ? " Below Anno’s hangs a pair of heavy, fluffy balls; her " + aCk() + " is trapped hot and hard between their bellies." : "") + sees([biancaSees()]);
        P.push(t);

        t = "";
        if (b === "taur") t += "You step up behind them, forelegs planting on the mattress on either side of the pile of fur, and lower yourself until your cocks hang right where you need them. It takes some patient shuffling to get the angle, and both girls end up reaching back to help, a hand each: Anno guides your " + MD.ck(ai) + " to her pussy, and Bianca guides your " + MD.ck(ci) + " to hers.";
        else if (b === "naga") t += "You rear up behind them and let your coils do the work, winding loop after loop around the bed and the two women on it until they’re cinched together and held exactly where you want them. Then you line up both cocks at once: your " + MD.ck(ai) + " to Anno’s pussy on top, and your " + MD.ck(ci) + " to Bianca’s below it.";
        else t += "You kneel behind them, grab a handful of each ass" + H(" (Anno’s is a lot more than a handful these days)") + ", and line up both cocks at once: your " + MD.ck(ai) + " to Anno’s pussy on top, and your " + MD.ck(ci) + " to Bianca’s, right below it.";
        t += " Both of them hold their breath. For one long second nobody moves at all. Then you push into both of them together.\n\nThe noise they make is incredible. Anno howls into the doctor’s mouth, her tail flagging up and smacking you in the chest, and Bianca moans so low and long that you feel it through both of them." + H(" Anno’s puffy huskar pussy is so wet it squelches as you bottom out.") + " Your cocks slide home side by side, close enough that every stroke rubs them against each other through the slick, furry valley where the girls’ mounds meet. It’s tight and hot and almost too much, and you have to stop and breathe before you can move.";
        t += SB("Anno", ai, "thrust");
        t += "\n\n<i>“Okay,”</i> Anno pants, <i>“okay, I take it back, this is </i>way<i> better than waiting.”</i> <i>“Agreed,”</i> Bianca gasps from underneath her. <i>“Medically. Very… medically agreed.”</i> Anno snorts so hard she nearly loses her balance, and Bianca has to grab her by the hips.";
        if (extra) t += "\n\nThat still leaves " + more + ", and with nowhere to go " + MD.s(p, "it ends up", "they end up") + " pressed into the soft crease between their bellies, where their mounds rub together. Every thrust drags " + MD.s(p, "it", "them") + " through the slick heat of both pussies at once, and before long Anno reaches down and " + MD.s(p, "wraps her fingers around it", "grabs one, while Bianca grabs another") + " and holds on" + (extra > 2 ? ", and the rest just get trapped in a sandwich of warm, wet fur." : ".");
        t += "\n\nYou start slow, with long, deep strokes that make both of them shiver, and then a little faster. Bianca’s legs lock around Anno’s waist, pulling her down tighter against her. Every time you bottom out, the two of them squeeze together around your shafts, and every time you draw back they whine in unison. You could do this forever, you think. You very nearly try.";
        if (herm()) t += " Bianca’s hand snakes back between all of your bodies and finds your [pc.vagina], and her slim, clever doctor’s fingers slip inside you in time with your thrusts.";
        if (b === "naga") t += " The tip of your tail, meanwhile, has found its way between Anno’s cheeks, and teases at her tailhole until she’s whining.";
        P.push(t);

        t = "You find a rhythm, and it’s a filthy one: both hips moving as one, both cocks pistoning in and out of two different pussies at once, the wet slap of it echoing through the room. The girls are a single moaning, writhing pile of fur and tails beneath you, kissing each other sloppily between gasps, Anno’s hands buried in Bianca’s golden hair and Bianca’s legs locked around Anno’s " + H("thick ", "") + "thighs. The bed is soaked. Neither of them has any idea whose moan is whose anymore, and neither do you.";
        t += "\n\nAnno cums first, of course, loud and sudden, her pussy clamping down on your " + MD.ck(ai) + " so hard you have to grit your teeth." + (AD() ? " Her trapped " + aCk() + " pulses between their bellies, pumping hot " + aRace() + " cum all over Bianca’s stomach." : "") + " The way she shakes on top of Bianca sets the doctor off a moment later, and then you’ve got two pussies squeezing and fluttering around two cocks at once, which is more than anyone could be expected to hold out against. Bianca’s nails rake down Anno’s back as she rides it out. You hold on for three more strokes, then two.";
        t += "\n\nYou bury both shafts to the hilt and let go, pumping Anno and Bianca full at the same time" + (knot(ai) || knot(ci) ? ", your knot" + (knot(ai) && knot(ci) ? "s" : "") + " swelling and locking you in" : "") + (balls() ? ", your [pc.balls] tightening and emptying into both girls at once" : "") + "." + (extra ? " " + (extra === 1 ? "Your extra cock goes off" : "Your extra cocks go off") + " between their bellies at the same moment, glazing both of them from navel to tits." : "") + " Bianca moans your name. Anno just howls. It goes on and on, and the girls take every drop.";
        t += "\n\nAfterwards, the three of you collapse into one big, damp heap" + (b === "taur" ? " on the bed and the floor beside it" : (b === "naga" ? ", wrapped up in the warm loops of your tail" : "")) + ". Anno ends up sprawled on top of everyone, as usual. <i>“Best idea you ever had, boss,”</i> she mumbles into somebody’s fur. <i>“Make a note.”</i> Bianca, half-crushed and leaking you, only laughs and kisses her ear.";
        P.push(t);
        return { pages: P, ai: ai, ci: ci };
    }
    function finishDD(r) {
        cum(); annoSexed(); biancaSexed(); inc("TN_AB_DD");
        load(anno, "cunt", r.ai);
        load(bianca, "cunt", r.ci);
        safe(function () { processTime(50 + rand(20)); });
        next(function () { morning(false); });
    }
    function startDD(lead) {
        flags.BIANCA_MET_ANNO = 1;
        var r = ddText();
        if (lead) r.pages[0] = lead + "\n\n" + r.pages[0];
        play(r.pages, function () { finishDD(r); }, false);
    }

    /* ---------- Starting the scenes ---------- */
    function startSandwich(lead) {
        flags.BIANCA_MET_ANNO = 1;
        var r = sandwichText();
        if (lead) r.pages[0] = lead + "\n\n" + r.pages[0];
        play(r.pages, function () { finishSandwich(r); }, false);
    }
    function startStack(lead) {
        flags.BIANCA_MET_ANNO = 1;
        var r = stackText();
        if (lead) r.pages[0] = lead + "\n\n" + r.pages[0];
        play(r.pages, function () { finishStack(r); }, false);
    }
    function startChain() {
        var lead = callIntro(true);
        flags.BIANCA_MET_ANNO = 1;
        var r = chainText();
        play([lead].concat(r.pages), function () { finishChain(r); }, true);
    }

    var TIP_SANDWICH = "Lie back and let Anno and Bianca take turns on top of you, and on your face.";
    var TIP_STACK = "Stack the girls one on top of the other and take turns with them both.";
    var TIP_CHAIN = "Invite Bianca over, then get Kase, Anno and the doctor all tangled up together.";

    // Bianca Extras calls this on a ship night when Anno stays (slots 1 and 2; Sleep is slot 0).
    window.tnAnnoBiancaNight = function (ctx) {
        try {
            if (!on() || !ctx || !ctx.annoStay) return;
            if (!compatible()) {
                addDisabledButton(1, "Fluff Sandwich", "Fluff Sandwich", "Your current form is incompatible with Bianca’s.");
                addDisabledButton(2, "Stack ’Em", "Stack ’Em", "Your current form is incompatible with Bianca’s.");
                return;
            }
            if (!genitals()) {
                addDisabledButton(1, "Fluff Sandwich", "Fluff Sandwich", "You’ll need something down there for this.");
                addDisabledButton(2, "Stack ’Em", "Stack ’Em", "You’ll need something down there for this.");
                return;
            }
            addButton(1, "Fluff Sandwich", function () { startSandwich(nightIntro()); }, "Fluff Sandwich", TIP_SANDWICH);
            addButton(2, "Stack ’Em", function () { startStack(nightIntro()); }, "Stack ’Em", TIP_STACK);
            ddOffer(3, function () { startDD(nightIntro()); }, null);
        } catch (err) { if (window.console) console.error("[Anno & Bianca] night", err); }
    };

    // Anno's crew Sex menu (slot 13). back = the game's Anno Sex menu function.
    function annoPick(back) {
        clearOutput();
        safe(function () { anno.showAll(true); });
        author("Neston");
        output(!metAnno() ? "<i>“The doctor you keep talking about?”</i> Anno’s ears perk straight up. <i>“Finally! I was starting to think you made her up. Call her, boss. What’d you have in mind?”</i>" : "<i>“Bianca?”</i> Anno’s ears perk straight up. <i>“Oh, I can </i>absolutely<i> get behind that. Or in front of it. Or under it. What’d you have in mind, boss?”</i>");
        clearMenu();
        var bw = callBlocked();
        if (bw) {
            addDisabledButton(0, "Fluff Sandwich", "Fluff Sandwich", bw);
            addDisabledButton(1, "Stack ’Em", "Stack ’Em", bw);
        } else {
            addButton(0, "Fluff Sandwich", function () { startSandwich(callIntro(false)); }, "Fluff Sandwich", TIP_SANDWICH);
            addButton(1, "Stack ’Em", function () { startStack(callIntro(false)); }, "Stack ’Em", TIP_STACK);
        }
        ddOffer(3, function () { startDD(callIntro(false)); }, bw);
        if (!metAnno()) addButton(2, "Just Meet", justMeet, "Just Meet", "Introduce the two of them. Just talk, tonight.");
        addButton(14, "Back", function () { safe(function () { back(); }); });
    }
    window.tnAnnoBiancaAnnoMenu = function (back) {
        try {
            if (!shown() || !annoCrew()) return;
            var why = callBlocked();
            var bodyWhy = why === "Your current form is incompatible with Bianca’s." || why === "You’ll need something down there for this.";
            if (bodyWhy && !metAnno()) why = null;
            if (why) addDisabledButton(13, "Bianca?", "Bianca?", why);
            else addButton(13, "Bianca?", function () { annoPick(back); }, "Bianca?", "Have Anno give Bianca a call. If the doctor’s done for the day, maybe she’d like to come over.");
        } catch (err) { if (window.console) console.error("[Anno & Bianca] anno menu", err); }
    };

    // Kase's "Group sex?" menu (slot 1, next to the game's Anno threesome in slot 0).
    window.tnGroupSexLabel = function () { return on() ? "Group sex?" : "Threesome?"; };
    window.tnGroupSexTip = function () { return on() ? "Maybe Kase would be up for a threesome, or more?" : "Maybe Kase would be up for a threesome?"; };
    window.tnKaseGroupLine = function () {
        if (!on()) return "<i>“A third?”</i> he questions, blushing a bit harder, <i>“Well, I suppose that’s well and good depending on who it is.”</i>";
        return "<i>“O-other people?”</i> he questions, blushing a bit harder, <i>“Well, I suppose that’s well and good depending on who it is… and how many.”</i>";
    };
    window.tnKaseGroupMenu = function () {
        try {
            if (!shown()) return;
            var why = null;
            if (!metKase()) {
                why = callBlocked();
                if (why === "Your current form is incompatible with Bianca’s." || why === "You’ll need something down there for this.") why = null;
                if (why) addDisabledButton(1, "Meet Bianca", "Meet Bianca", why);
                else addButton(1, "Meet Bianca", meetKase, "Meet Bianca", "Kase has never met Bianca. Invite her over and introduce them.");
                return;
            }
            if (!annoCrew()) why = "Anno would need to be aboard for this.";
            else if (flags.KASE_STEELETECH === undefined) why = "Kase probably doesn’t know Anno well enough for this.";
            else why = callBlocked();
            if (why) addDisabledButton(1, "Anno & Bianca", "Anno & Bianca", why);
            else addButton(1, "Anno & Bianca", startChain, "Anno & Bianca", TIP_CHAIN);
        } catch (err) { if (window.console) console.error("[Anno & Bianca] kase menu", err); }
    };

    window.tnAnnoBianca = { sandwich: startSandwich, stack: startStack, chain: startChain, sandwichText: sandwichText, stackText: stackText, chainText: chainText, ddText: ddText, callBlocked: callBlocked, shown: shown };
})();
