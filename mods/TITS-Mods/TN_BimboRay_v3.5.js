/* TN Bimbo Ray for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Needs TN_BimboRay_v3.5.mod (the hooks in Dr. Badger's lab,
   her reward scene and the Gastigoth prisoner file).

   In the game, Dr. Badger's Bimbo Raygun only ever hits one of them: Penny (Badger's job) or
   Dr. Badger (Penny's plan, after Dr. Lash reprograms it). And a bimbo Dr. Badger can never be
   sent to the Penal Station Gastigoth.

   What this adds:
   - "Rewire Ray": a Tech Specialist, or a Smuggler or Kineticist with 30 Intelligence or more,
     can rewire the raygun so it holds a dose for each of them. It shows wherever Steele carries
     one of the game's three raygun key items: Dr. Lash's makeshift lab on Tarkus and Penny's
     office on Mhen'ga (or her crew menu). Mercenaries, and Smugglers or Kineticists under 30
     Intelligence, see it greyed out with the reason.
   - Dr. Badger: "Zap Her!" in her lab with the rewired gun (the game's own scene and sex
     options, with a new opening). After her Penny job pays out if Penny was zapped first.
   - Penny: "Zap Penny" in her menus with the rewired gun once the game's own Zap Penny is gone
     (Ask Her First or Just Zap Her). Works for office Penny and crew Penny. Bimbo Penny Fox
     keeps her cock a fox cock.
   - The gun is spent once both are bimbos.
   - "Turn Her In" for bimbo Dr. Badger in her lab: Penny (if she's still a working cop on
     Mhen'ga) or U.G.C. Peacekeepers take her to the Penal Station Gastigoth, where she shows
     in the prisoner list with a note in her file. Visits there come from Gastigoth Sires.
   - The game's "Turn Tables" (handing the gun to Penny) is greyed out while you hold the
     rewired gun, since it would take the gun away.
   - Settings: Options > TN Mod Settings > "Bimbo Ray": on/off and where things stand.
   Flags (saved with the game): TN_BIMBORAY (1 once rewired), TN_BIMBORAY_FROM (which gun it was:
   1 Penny job, 2 Penny's copy, 3 Lash's), TN_BIMBORAY_BADGER, TN_BIMBORAY_PENNY (zapped with it),
   TN_BIMBORAY_JAILED (bimbo Badger turned in through this mod). */
(function () {
    "use strict";
    if (window.tnBimboRay) return;

    var MOD_ID = "TN_BimboRay";
    var NAME = "Bimbo Ray";
    var MARK = "__tnBimboRay";
    var LASH_ROOM = "INGNAM.TARKUS.LASH OFFICE";
    var ITEM_JOB = "Doctor Badger's Bimbo Raygun - Programmed for use on Penny.";
    var ITEM_STILL = "Doctor Badger's Bimbo Raygun - Still programmed for use on Penny.";
    var ITEM_LASH = "Doctor Badger's Reprogrammed Bimbo Raygun - For use on the Badger!";
    var ITEM_OURS = "Doctor Badger's Bimbo Raygun - Rewired for Penny and Dr. Badger.";
    var SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [BimboRay] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BimboRay] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function out(t) { P(function () { window.output(t); }); }
    function F(k, d) { return P(function () { var v = window.flags[k]; return v === undefined ? d : v; }, d); }
    function setF(k, v) { P(function () { if (v === undefined) delete window.flags[k]; else window.flags[k] = v; }); }
    function BQ() { return F("BADGER_QUEST", undefined); }
    function addButton(slot, label, fn, header, body) {
        if (arguments.length <= 3) return window.addButton(slot, label, fn);
        return window.addButton(slot, label, fn, null, header, body);
    }
    function addOff(slot, label, header, body) { P(function () { window.addDisabledButton(slot, label, header, body); }); }
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) if (!P(function () { return window.hasButton(SLOTS[i]); }, false)) return SLOTS[i];
        return -1;
    }
    function has(item) { return P(function () { return pc.hasKeyItem(item); }, false); }
    function hasOurs() { return has(ITEM_OURS); }
    function pers(kind, mis, hard) { return P(function () { return pc.isNice(); }, true) ? kind : P(function () { return pc.isMischievous(); }, false) ? mis : hard; }
    function bimboPC() { return P(function () { return pc.isBimbo(); }, false); }
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function pennyBimbo() { return P(function () { return penny.isBimbo(); }, false); }
    function pennyCrew() { return P(function () { return penny.isCrew(); }, false); }
    function pennyCumslut() { return P(function () { return penny.isCumSlut(); }, false); }
    function pennyCock() { return P(function () { return penny.hasCock(); }, false); }
    function pennySexed() { return F("SEXED_PENNY", undefined) !== undefined; }
    function badgerBimbo() { return P(function () { return drbadger.isBimbo(); }, Number(F("BADGER_QUEST", 0)) <= -3); }
    function badgerJailed() { return P(function () { return drbadger.isImprisoned(); }, F("DR_BADGER_TURNED_IN", undefined) !== undefined); }
    function byClass(o) {
        var c = P(function () { return pc.characterClass; }, 0);
        var G = window.GLOBAL || {};
        if (c === (G.CLASS_ENGINEER !== undefined ? G.CLASS_ENGINEER : 2)) return o.tech;
        if (c === (G.CLASS_PSIONIC !== undefined ? G.CLASS_PSIONIC : 3)) return o.psionic;
        if (c === (G.CLASS_MERCENARY !== undefined ? G.CLASS_MERCENARY : 1)) return o.merc;
        return o.smuggler;
    }
    function intel() { return Math.floor(P(function () { return pc.intelligence(); }, 0)); }
    // Tech Specialist always; Smuggler or Kineticist with 30+ Intelligence.
    function qualifies() {
        return byClass({ tech: true, psionic: intel() >= 30, smuggler: intel() >= 30, merc: false });
    }
    function whyNot() {
        return byClass({
            tech: "",
            psionic: "Rewiring the raygun takes a steadier grasp of its circuits than you have. You need 30 Intelligence (you have " + intel() + ").",
            smuggler: "Cracking the raygun’s firmware takes more know-how than you have. You need 30 Intelligence (you have " + intel() + ").",
            merc: "This is a job for a Tech Specialist, or a Smuggler or Kineticist with 30 Intelligence. Taking it apart with a combat knife won’t end well."
        });
    }
    function baseRay() { return has(ITEM_JOB) ? ITEM_JOB : has(ITEM_STILL) ? ITEM_STILL : has(ITEM_LASH) ? ITEM_LASH : null; }
    function showBadger() { P(function () { drbadger.showAll(); }); P(function () { author("Claude"); }); }
    function showPenny(nude) { P(function () { penny.showAll(!!nude); }); P(function () { author("Claude"); }); }

    /* ---------- Rewire ---------- */
    function rewireButton() {
        if (!modOn() || hasOurs() || !baseRay()) return;
        var slot = firstFree();
        if (slot < 0) return;
        if (qualifies()) addButton(slot, "Rewire Ray", rewire, "Rewire the Bimbo Raygun", "Open up Dr. Badger’s raygun and rewire it so it holds a dose for Penny and one for Dr. Badger herself.");
        else addOff(slot, "Rewire Ray", "Rewire the Bimbo Raygun", whyNot());
    }
    function rewire() {
        P(function () { clearOutput(); });
        P(function () { clearBust(); });
        P(function () { author("Claude"); });
        var from = has(ITEM_LASH) ? 3 : has(ITEM_STILL) ? 2 : 1;
        var target = from === 3 ? "Dr. Badger" : "Penny";
        var L = [];
        L.push("You find a clear, flat surface, set Dr. Badger’s raygun down on it and look the thing over properly for the first time. It’s an ugly piece of work: a pistol grip bolted to something that looks like a hair dryer had a baby with a satellite dish, all bright pink casing and mismatched screws. A little status light on the side glows a steady, self-satisfied green. Locked on " + target + ".");
        L.push(byClass({
            tech: "Your multitool has the casing off in under a minute. Inside it’s exactly as much of a rat’s nest as you expected, but the mess has a logic to it once you follow the leads. The heart of it is a genetic targeting matrix: a little chip that reads whoever the beam touches and only lets the payload fire on a match. " + (from === 3 ? "Dr. Lash already flashed it to Badger’s genome." : "Right now it holds one profile. Penny’s."),
            smuggler: "You dig out the slicer kit you keep for doors that don’t want to open and pop the casing. The hardware is a mess, but the firmware is worse: Dr. Badger writes code the way she builds guns. It takes you a few tries to get past her lockout, and then you’re in, scrolling through a targeting table that reads whoever the beam touches and only lets the payload fire on a match. " + (from === 3 ? "Dr. Lash already rewrote it for Badger’s genome." : "One entry. Penny."),
            psionic: "You don’t need to open it, not really. You close your eyes, rest your fingertips on the casing and feel your way in, tracing the little currents through its guts with your mind. It takes some thought to make sense of what you’re feeling, but there it is: a genetic targeting matrix that reads whoever the beam touches and only lets the payload fire on a match. " + (from === 3 ? "It hums with Badger’s genome now, courtesy of Dr. Lash." : "It hums with one pattern. Penny’s."),
            merc: ""
        }));
        L.push("Then you spot the part you were hoping for. " + (from === 3
            ? "Lash didn’t wipe the old target, just pushed it into a backup slot. Penny’s genome is still sitting right there, waiting."
            : "The good doctor built in a safety so her own gun can never fire on her. A whitelist. With her own genome in it, sitting in the slot right next to Penny’s. All it takes is flipping one little flag to turn a do-not-shoot list into a shoot list.") +
            byClass({ tech: " You reroute the flag with a jumper wire and a very satisfied grin.", smuggler: " One line of code. You almost feel bad for her.", psionic: " You nudge the relay over with the lightest push of your mind, and feel it click.", merc: "" }));
        L.push("That leaves the charge. The capacitor bank only holds one dose, but there’s a second bank behind it that Badger clearly meant to wire in and never got around to. " + byClass({
            tech: "Ten minutes and a bit of solder later, it’s live, one dose for each target.",
            smuggler: "You patch it in with spare cable from your kit, and the charge readout ticks up to two.",
            psionic: "You coax the current across the gap with your mind while you seat the loose leads by hand, and the charge readout ticks up to two.",
            merc: ""
        }));
        L.push("You close everything back up and the status light blinks, thinks about it, and settles on a new color: a cheerful bubblegum pink. Two targets. Penny and Dr. Badger. " + (bimboPC()
            ? "You giggle at how pretty it is. You’re, like, super smart sometimes."
            : pers("You can only hope nobody gets hurt with this. They’ll certainly both enjoy it.",
                "Oh, this is going to be fun.",
                "Now nobody in this little feud gets to come out on top except you.")));
        L.push("<b>You now have Doctor Badger’s Bimbo Raygun, rewired for Penny and Dr. Badger.</b>");
        out(para.apply(null, L));
        P(function () { pc.removeKeyItem(ITEM_JOB); });
        P(function () { pc.removeKeyItem(ITEM_STILL); });
        P(function () { pc.removeKeyItem(ITEM_LASH); });
        P(function () { pc.createKeyItem(ITEM_OURS, 0, 0, 0, 0); });
        setF("TN_BIMBORAY", 1);
        setF("TN_BIMBORAY_FROM", from);
        if (from === 2) { setF("BADGER_QUEST", -2); setF("BADGER_QUEST_TIMER", undefined); }
        P(function () { processTime(20); });
        P(function () { clearMenu(); });
        addButton(0, "Next", window.mainGameMenu);
    }

    /* ---------- Dr. Badger (hooks from the .mod) ---------- */
    var prevBQ;
    function canZapBadger() {
        return modOn() && hasOurs() && !badgerBimbo() && !badgerJailed() && BQ() !== 2;
    }
    function beforeZap() { prevBQ = BQ(); if (hasOurs()) setF("TN_BIMBORAY_BADGER", 1); }
    function badgerOpening() {
        if (!modOn() || !hasOurs()) return false;
        var job = prevBQ === 1 || prevBQ === 3;
        var L = [];
        if (bimboPC()) {
            L.push(q("Heyyy, Doctor B!") + " you call out, waving with the hand that isn’t holding the raygun. Dr. Badger looks up from her workbench and smiles, the way a cat smiles at a mouse that walked in by itself.");
            L.push(job ? q("There’s my favorite little helper. Did you finish your job?") : q("Well, well. Back again, pet?"));
            L.push("You think about it really hard, tapping the gun against your chin. " + q("Kinda! I made your gun, like, better. It does two people now!"));
            L.push("Her smile slips. " + q("It does </i>what<i>?") + " But you’ve already pointed it at her and pulled the trigger, and the warm pink glow spills over her before she can finish the question.");
        } else {
            L.push("Dr. Badger glances up as you walk over, then back down at her work. " + (job
                ? q("If you’re here about payment, my favorite errand-runner, the job comes first. Is the good officer taken care of?")
                : q("You again. Either buy something or volunteer, I don’t have all day.")));
            L.push(pers(q("Actually, Doctor, I’m here to give you a taste of your own medicine. I’m sorry. Well, a little sorry."),
                "You lift the raygun and let it swing loosely from one finger. " + q("About that gun of yours. I made a few improvements."),
                q("I’m done running your errands,") + " you tell her, and level the raygun at her chest."));
            L.push("She laughs, actually laughs, and doesn’t even bother getting up. " + q("Oh, sweetie. That gun won’t fire on me. I built it.") + " A personal shield crackles into a bright blue bubble around her anyway, out of habit, and she spreads her arms wide. " + q("Go on. Pull the trigger. Let’s get it out of your system."));
            L.push(byClass({
                tech: "So you do. The status light blinks pink, the targeting matrix you rewired reads her genome, and the beam slides right through her shield like it isn’t there. She was right about the whitelist. She just never expected someone to open the gun up and read it.",
                smuggler: "So you do. Her firmware reads her genome, finds it on the list you rewrote, and the beam slides right through her shield like it isn’t there. She wrote that lockout herself. She just never expected anyone to crack it.",
                psionic: "So you do. You feel the relay you nudged click home, the matrix reads her genome, and the beam slides right through her shield like it isn’t there. She never imagined someone could reach inside her gun without even opening it.",
                merc: "So you do, and the beam slides right through her shield like it isn’t there."
            }));
        }
        L.push("Dr. Badger’s eyes go wide. She looks down at the warm pink glow soaking into her fur, then up at you, and you can see her brilliant, twisted mind racing to understand. " + q("You... you rewired my... how did you even...") + " She shakes her head hard, like she’s trying to clear water out of her ears. " + q("That’s not fair. That’s </i>my<i> trick.") + (pennyBimbo() ? " " + q("And you already used it on the cop, didn’t you? Oh, you sneaky little...") : ""));
        L.push("She lunges up off her stool, fist pulled back, but her top chooses that moment to lose a fight with her chest. Her already enormous breasts surge outward a full cup size, then another, buttons pinging off across the lab, and she stumbles to a stop with both arms full of her own swelling tits. " + q("Oh, that’s... hnn... that’s </i>cheating<i>.") + " Her lips are plumping as she speaks, each word a little softer and rounder than the last.");
        L.push("Her legs give out, and she drops onto her plump rump on the lab floor with a soft little " + q("oof.") + " Her black cock rises up hard between her thighs, throbbing in time with the beam, and her red-gloved hands are drifting down to it before she can stop them. A streak of platinum blonde is creeping into her hair from the tips. " + q("Okay,") + " she mumbles, staring at it. " + q("Okay, that’s... kinda nice, actually."));
        out(para.apply(null, L));
        return true;
    }
    function zapEnding() {
        if (!modOn() || !hasOurs()) return false;
        if (!pennyBimbo()) {
            out("\n\nYou check the raygun on your way out. The light is still pink, and the readout shows one dose left: Penny’s. You tuck it away and leave Dr. Badger happily blowing you a kiss from her workbench. It looks like the mad doctor is out, and the happy bimbo is in");
        } else {
            out("\n\nYou check the raygun on your way out. The light flickers, sputters and goes dark. Both doses spent: Penny and Dr. Badger. You toss it onto one of the many piles of random junk in the lab, and Dr. Badger doesn’t seem to mind, happily blowing you a kiss as you go. It looks like the mad doctor is out, and the happy bimbo is in");
            P(function () { pc.removeKeyItem(ITEM_OURS); });
        }
        return true;
    }
    function rewardGun() {
        if (!modOn() || !hasOurs()) return false;
        out("\n\nShe holds out a hand for the bimbo raygun, presumably so she can recharge it or break it down for parts. You give her an apologetic look and tuck it back into your pack instead. " + q("Souvenir.") + " She rolls her eyes and waves you off, too busy admiring her new set of Throbb orders to argue. She doesn’t notice the light on the side is still pink.");
        return true;
    }

    /* ---------- Penny ---------- */
    function canZapPenny() { return modOn() && hasOurs() && !pennyBimbo() && BQ() !== 1; }
    function pennyButton() {
        if (!canZapPenny()) return;
        if (!P(function () { return window.hasButton(14); }, false)) return;
        var slot = firstFree();
        if (slot < 0) return;
        addButton(slot, "Zap Penny", zapPennyMenu, "Zap Penny", "You still have Penny’s dose in the rewired raygun. Turn her into a hyper-sexed bimbo.");
    }
    function zapPennyMenu() {
        P(function () { clearOutput(); });
        showPenny(false);
        var L = [];
        L.push("You rest a hand on the rewired raygun at your hip. The little light on the side is still glowing pink: one dose left, and it has Penny’s name on it.");
        L.push((pennyCrew() ? "Penny’s sprawled across her bunk aboard your ship" : "Penny’s behind her desk in the Esbeth security office") + ", " +
            (pennyCumslut() ? "lazily stroking her cock with one hand while she reads a report with the other." : pennySexed() ? "and she flashes you the warm, slightly hungry smile she saves for you." : "and she gives you a friendly nod.") +
            (badgerBimbo() && F("TN_BIMBORAY_BADGER", 0) ? " She doesn’t know yet that you’re the one who turned Dr. Badger into a giggling mess, and she definitely doesn’t know the gun has a second shot in it." : "") +
            (F("TN_BIMBORAY_FROM", 0) === 2 ? " This is the very gun she handed you to deal with Badger." : ""));
        L.push("You could ask her first, or you could just pull the trigger and let her thank you later.");
        out(para.apply(null, L));
        P(function () { clearMenu(); });
        addButton(0, "Ask Her First", function () { zapPenny(true); }, "Ask Her First", "Tell Penny what the gun does and see if she wants it.");
        addButton(1, "Just Zap Her", function () { zapPenny(false); }, "Just Zap Her", "Catch her by surprise. She’ll probably enjoy the result. Probably.");
        addButton(14, "Back", window.mainGameMenu);
    }
    // Bimbo Penny Fox is on and Penny has a cock that isn't a fox cock yet.
    function foxWillReshape() {
        return P(function () {
            var fox = window.tnBimboPennyFox;
            if (!fox || !fox.loaded) return false;
            if (window.tnModMenuActive === true && typeof window.isTnModEnabled === "function" && !window.isTnModEnabled("TN_BimboPennyFox")) return false;
            return penny.cocks.length > 0 && penny.cocks[0].cType === GLOBAL.TYPE_EQUINE;
        }, false);
    }
    function zapPenny(asked) {
        P(function () { clearOutput(); });
        showPenny(true);
        var hadCock = pennyCock();
        var where = pennyCrew() ? "her quarters" : "her office";
        var L = [];
        if (asked) {
            L.push("You set the raygun on " + (pennyCrew() ? "her bunk" : "her desk") + " between you and explain. What it is, what it does, and that you rewired it, and that it still has one dose with her name on it." + (badgerBimbo() && F("TN_BIMBORAY_BADGER", 0) ? " You mention, too, where the other dose went." : ""));
            if (pennyCumslut()) {
                L.push("Penny’s eyes go wide, and her hand doesn’t stop moving on her cock for a second. " + q("So you’re saying I’d get </i>bigger<i>? And I wouldn’t have to think about anything but cum?") + " She licks her lips. " + q("Mate, why are you still holding it and not pointing it at me?"));
            } else if (pennySexed()) {
                L.push("Penny’s ears flick back, then slowly forward again as she thinks it over, a flush creeping under her fur. " + q("You really want me like that?") + " She bites her lip. " + q("God help me, I’ve thought about it. Just letting go. Not being the responsible one for once.") + " She looks up at you. " + q("You’ll still be around? After?") + " You promise, and she lets out a shaky breath. " + q("Okay. Fuck it. Do it before I change my mind."));
            } else {
                L.push("Penny stares at the gun, then at you, for a long moment. " + q("You’re asking a sworn officer of the U.G.C. if she wants to be turned into a sex-mad bimbo.") + " Her tail swishes slowly behind her chair. " + q("...Honestly? Some days I’d trade the badge for a quiet life and a lot of orgasms. It’s been a long year.") + " She leans back and spreads her arms. " + q("Go on, then. Before I come to my senses."));
            }
        } else {
            L.push("You don’t say a word. You just draw the raygun, point it at Penny’s chest and squeeze the trigger. She looks up just in time to see you do it.");
            L.push(pennyCumslut()
                ? "Penny pops her cock out of her mouth with a wet slurp. " + q("Huh? What’s th... oh. Ohhhh.") + " She doesn’t even try to get out of the way. She just leans back into the warm pink glow and groans like she’s sinking into a hot bath."
                : q("What the hell are you...") + " Penny starts to rise, one hand going to her holster on instinct, but the warm pink glow is already soaking into her fur, and her hand stops halfway there. " + q("Oh. Oh, that’s... that’s not fair. That feels </i>really<i> good."));
        }
        L.push("The beam doesn’t look like much, just a soft pink light, warm as afternoon sun. Penny sinks back into " + (pennyCrew() ? "the bunk’s pillows" : "her chair") + " with a low moan, her big ears drooping as the glow spreads through her. Her eyes go half-lidded and her mouth falls open.");
        L.push("Her breasts go first, swelling against her " + (pennyCrew() ? "tank top" : "uniform") + " until the fabric gives up with a ripping of seams. Cup size after cup size, they keep growing, round and heavy and bouncing with every gasp, until they’re as big as melons. Her nipples harden into thick points and she paws at them with both hands, whimpering in delight.");
        L.push("Her hips flare wide and her rump plumps out to match, filling " + (pennyCrew() ? "the bunk" : "the chair") + " until she’s spilling over the edges of it." + (hadCock
            ? " Her cock jerks upward, already hard, and starts to grow: an inch, then another, and another, swelling thicker and heavier as she watches with her tongue hanging out, her balls fattening up beneath it until they hang heavy and full." +
              (foxWillReshape() ? " Then it starts to change shape, too. The blunt head draws out into a slick, tapered red point, the shaft slims and smooths, and a fat knot swells up at its base. A proper fox cock, to match the rest of her. Penny squeals at the sight of it." : "")
            : " Then something stirs between her thighs, and she gasps as a red, tapered fox cock pushes out of a brand-new sheath, growing in fits and starts until it’s a good fourteen inches, its knot swelling at the base, a pair of heavy balls drawing down beneath it. She stares at it like it’s the best present she’s ever gotten."));
        L.push("You keep the beam on her as the last of it settles in. Her eyelashes thicken, her lips plump up glossy and pouty, and her fur takes on a soft, perfect sheen. The sharp, worried crease that always sits between her brows just... smooths away. She giggles, high and breathy, and it sounds like something she hasn’t done in years.");
        L.push("The light on the raygun blinks and goes dark. " + (badgerBimbo() ? "Both doses spent." : "One dose left, for Dr. Badger.") + " Penny doesn’t notice. She’s too busy wrapping both hands around her [penny.cockNoun] and stroking, slow and dreamy, a bead of pre already welling at the tip. " + q("Wow,") + " she breathes. " + q("Wow, [pc.name]. Is this what it’s like for you crazies all the time? Why did I ever bother with </i>paperwork<i>?"));
        L.push(bimboPC()
            ? "You giggle right back. " + q("See? I told you it’d be super fun!") + " She nods so hard her tits bounce, and then she pats " + (pennyCrew() ? "the bunk" : "her desk") + " beside her with a big, inviting grin."
            : pers("You smile and smooth her hair back from her face, and she nuzzles into your palm with a happy little hum.",
                "You can’t help grinning at the sight of her. Penny catches you looking and wiggles her shoulders so her new chest sways, then giggles at herself.",
                "You holster the raygun and look her over: the badge on " + (pennyCrew() ? "the shelf" : "the desk") + ", the wet spot spreading under her. She’s exactly the way you wanted her.") +
            " " + q("So,") + " she purrs, still stroking. " + q("Wanna stick around and help me try it out?"));
        // Change her first, so the text below names the cock she ends up with. Bimbo Penny Fox
        // turns any horse cock the raygun leaves her with into a fox cock.
        P(function () { penny.bimbofy(true); });   // true: a cock she already has grows, as the text says
        P(function () { if (window.tnBimboPennyFox && typeof window.tnBimboPennyFox.fix === "function") window.tnBimboPennyFox.fix(); });
        out(para.apply(null, L));
        setF("TN_BIMBORAY_PENNY", 1);
        if (badgerBimbo()) P(function () { pc.removeKeyItem(ITEM_OURS); });
        P(function () { pc.changeLust(40); });
        P(function () { processTime(15); });
        P(function () { clearMenu(); });
        addButton(0, "Next", function () {
            if (typeof window.approachBimboPenny === "function" && !pennyCrew()) window.approachBimboPenny();
            else if (pennyCrew() && typeof window.approachCrewPenny === "function") window.approachCrewPenny();
            else window.mainGameMenu();
        });
        P(function () { showPenny(true); });
        dbg("Penny zapped (" + (asked ? "asked" : "surprise") + ")");
    }

    /* ---------- Bimbo Dr. Badger to Gastigoth ---------- */
    function turnInButton(sawBadger) {
        if (!modOn() || !sawBadger || !badgerBimbo() || badgerJailed()) return;
        var slot = firstFree();
        if (slot < 0) return;
        addButton(slot, "Turn Her In", turnInAsk, "Turn Her In", "Call the U.G.C. and have bimbo Dr. Badger shipped off to the Penal Station Gastigoth for her old crimes. Her lab and shop close for good.");
    }
    function copPenny() { return !pennyBimbo() && !pennyCrew() && P(function () { return !penny.isRecruited(); }, true); }
    function turnInAsk() {
        P(function () { clearOutput(); });
        showBadger();
        out(para("Dr. Badger is humming to herself at her workbench, trying to fit a square peg into a round hole with a look of deep concentration. She doesn’t look like a dangerous criminal anymore. But the galaxy still has a long list of things she did before you zapped her: kidnapping, illegal mind control, unlicensed everything.",
            "You could call it in. " + (copPenny() ? "Penny would come out from Esbeth for this in a heartbeat." : "The U.G.C. keeps a Peacekeeper post on Tarkus that would be glad to pick her up.") + " She’d go to the Penal Station Gastigoth, and her lab and shop here would close for good.",
            "Do you want to turn her in?"));
        P(function () { clearMenu(); });
        addButton(0, "Call It In", turnIn, "Call It In", "Have Dr. Badger arrested and sent to the Penal Station Gastigoth. This can’t be undone.");
        addButton(1, "Not Yet", function () { P(function () { clearOutput(); }); window.mainGameMenu(); }, "Not Yet", "Leave her be for now.");
    }
    function turnIn() {
        P(function () { clearOutput(); });
        showBadger();
        var L = [];
        if (copPenny()) {
            L.push("You comm Penny. She picks up on the first ring, and the moment you say the words " + q("Dr. Badger") + " and " + q("ready for pickup") + " she’s already reaching for her cuffs. " + q("Don’t let her out of your sight. I’m on the next shuttle."));
            L.push("She makes it in record time, still in uniform, sidearm drawn as she sweeps into the lab. Then she sees Dr. Badger sitting cross-legged on the floor trying to blow bubbles with her gum, and she stops dead. " + q("Is that...") + " She lowers the gun slowly. " + q("[pc.name], what did you </i>do<i> to her?"));
            L.push(pers(q("Gave her a taste of her own medicine. She’s harmless now, but she still has a lot to answer for."),
                q("Turned her own toy on her. Poetic, right?"),
                q("What she was going to do to you. Now cuff her.")));
            L.push("Penny shakes her head, but there’s a grin tugging at her muzzle. " + q("I’m not even going to ask.") + " She kneels down beside the giggling badger. " + q("Doctor Badger, you’re under arrest for...") + " She glances at her datapad and scrolls. And scrolls. " + q("...a lot of things."));
            L.push(q("Ooh, handcuffs!") + " Dr. Badger holds out her wrists eagerly. " + q("Are we gonna play cops and robbers? I wanna be the robber!") + " Penny closes her eyes and very visibly counts to ten.");
            L.push("Penny marches her out to the shuttle, Dr. Badger waving happily at you over her shoulder the whole way. " + q("She’ll be processed in Esbeth, then shipped to the Penal Station Gastigoth,") + " Penny tells you on the way out. " + q("I owe you one, mate.") + (pennySexed() ? " She gives you a quick, hard kiss before she goes. " + q("A big one.") : ""));
        } else {
            L.push("You comm the U.G.C. Peacekeeper post on Tarkus and tell them who you’ve got. There’s a long silence on the other end, then a lot of hurried clicking, and then a very alert voice promising that a detail is on its way" + (pennyBimbo() ? ". Penny, you suspect, is in no shape to make arrests these days." : pennyCrew() ? ". Penny’s badge is retired these days, and she’d rather not be the one to make the collar." : "."));
            L.push("They arrive in full armor, rifles up, ready for a fight with one of the most wanted mad scientists on the frontier. What they find is Dr. Badger sitting on her workbench, kicking her feet and trying to remember how to whistle. The lead Peacekeeper lowers her rifle by inches. " + q("This is her?"));
            L.push(pers(q("It’s her. She’s harmless now, but she still has a lot to answer for."),
                q("I may have given her a little tune-up."),
                q("It’s her. Take her.")));
            L.push(q("Ooh, visitors!") + " Dr. Badger bounces down off the bench and sizes up the nearest Peacekeeper with obvious interest. " + q("I like your armor. Is it hard to take off? I bet I could take it off.") + " The Peacekeeper takes a careful step back and gets the restraints on her as fast as protocol allows.");
            L.push("They read her a list of charges that takes nearly five minutes, and Dr. Badger giggles through most of it. The lead Peacekeeper thanks you on the way out and tells you she’ll be processed and transferred to the Penal Station Gastigoth.");
        }
        L.push("The lab goes very quiet when she’s gone. <b>Dr. Badger has been sent to the Penal Station Gastigoth.</b>" + (window.tnGastSires ? " You could visit her there through the prison’s terminal, if you wanted." : " She’ll be on its prisoner list."));
        out(para.apply(null, L));
        setF("DR_BADGER_TURNED_IN", P(function () { return penny.isRecruited() ? 2 : 1; }, 1));
        setF("TN_BIMBORAY_JAILED", 1);
        P(function () { processTime(90); });
        P(function () { clearMenu(); });
        // Her shop is locked once she's arrested, so step back out into East Novahome, the way
        // the game's own scenes leave her lab.
        P(function () { if (String(getCurrentLocation()) === "304") skipToRoom("209"); });
        addButton(0, "Next", window.mainGameMenu);
        dbg("Dr. Badger turned in");
    }
    function profileNote() {
        if (!modOn() || !badgerBimbo()) return false;
        out("\n\n<b>Notes:</b> Inmate’s cognitive scans read as severely and permanently altered by her own bimbofication device. Rated low risk, highly cooperative and extremely affectionate. Keep her away from the machine shop anyway.");
        return true;
    }

    /* ---------- Hooks ---------- */
    function wrapAfter(orig, after) {
        var w = function () {
            var r = orig.apply(this, arguments);
            try { after(); } catch (err) { dbg("hook: " + (err && err.message || err)); }
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    function hookWindow(name, after) {
        var f = window[name];
        if (typeof f !== "function") return false;
        if (!f[MARK]) window[name] = wrapAfter(f, after);
        return true;
    }
    function hookLash() {
        var room = P(function () { return typeof window.findRoomByName === "function" ? window.findRoomByName(LASH_ROOM) : null; }, null);
        if (!room || typeof room.runOnEnter !== "function" || String(room.index) !== "LASH OFFICE") return false;
        if (!room.runOnEnter[MARK]) {
            var orig = room.runOnEnter;
            room.runOnEnter = function () {
                var r = orig.apply(this, arguments);
                if (!r) P(rewireButton);
                return r;
            };
            room.runOnEnter[MARK] = true; room.runOnEnter.__tnOriginal = orig;
        }
        return true;
    }
    function hookBadgerLab() {
        var f = window.drBadgerBonusShit;
        if (typeof f !== "function") return false;
        if (f[MARK]) return true;
        var w = function () {
            var saw = false;
            var add = window.addButton;
            window.addButton = function (slot, label) { if (label === "Dr.Badger") saw = true; return add.apply(this, arguments); };
            var r;
            try { r = f.apply(this, arguments); } finally { window.addButton = add; }
            if (!r) P(function () { turnInButton(saw); });
            return r;
        };
        w[MARK] = true; w.__tnOriginal = f;
        window.drBadgerBonusShit = w;
        return true;
    }
    var hookedEvents = false;
    function hookEvents() {
        if (hookedEvents) return true;
        var E = window.tnEvents;
        if (!E || typeof E.on !== "function") return false;
        E.on("button", function (slot, caption) {
            if (caption === "Turn Tables" && modOn() && hasOurs()) {
                return { title: "Turn the Tables", text: "You already rewired the raygun yourself. It holds a dose for Dr. Badger as well as Penny, so there’s no need to hand it over." };
            }
            return null;
        }, { owner: MOD_ID });
        hookedEvents = true;
        return true;
    }
    function sync() {
        if (hasOurs() && pennyBimbo() && badgerBimbo()) { P(function () { pc.removeKeyItem(ITEM_OURS); }); dbg("both zapped, gun spent"); }
    }
    function install() {
        var a = hookWindow("pennyRoomDesc", rewireButton);
        var b = hookWindow("approachFriendPenny", function () { rewireButton(); pennyButton(); });
        var c = hookWindow("approachGirlfriendPenny", function () { rewireButton(); pennyButton(); });
        var d = hookWindow("approachCrewPenny", function () { rewireButton(); pennyButton(); });
        var e = hookBadgerLab();
        var g = hookEvents();
        var h = hookLash();
        return a && b && c && d && e && g && h;
    }

    /* ---------- Settings page ---------- */
    function statusLine() {
        var s = [];
        s.push(qualifies() ? "Steele can rewire the raygun." : "Steele can’t rewire the raygun yet. " + whyNot());
        if (hasOurs()) s.push("Steele carries the rewired raygun (" + (pennyBimbo() ? "" : "Penny’s dose") + (!pennyBimbo() && !badgerBimbo() ? " and " : "") + (badgerBimbo() ? "" : "Dr. Badger’s dose") + " left).");
        else if (baseRay()) s.push("Steele carries the game’s raygun, not rewired yet.");
        s.push("Penny is " + (pennyBimbo() ? "a bimbo" : "not a bimbo") + ". Dr. Badger is " + (badgerBimbo() ? "a bimbo" : "not a bimbo") + (badgerJailed() ? ", at the Penal Station Gastigoth." : "."));
        return P(function () { return s.join(" "); }, "");
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        var about = "A Tech Specialist, or a Smuggler or Kineticist with 30 Intelligence, can rewire Dr. Badger’s Bimbo Raygun so it holds a dose for Penny and one for Dr. Badger (Rewire Ray, at Dr. Lash’s lab on Tarkus or with Penny). Then Zap Her! in Dr. Badger’s lab and Zap Penny in Penny’s menus. A bimbo Dr. Badger can be turned in to the Penal Station Gastigoth from her lab.";
        var st = statusLine();
        if (MK) { MK.ensureStyle(); return MK.page(MK.text(about) + MK.status(st)); }
        return about + "\n" + st;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Rewire Dr. Badger’s Bimbo Raygun to zap both Penny and Dr. Badger, and send bimbo Dr. Badger to the Penal Station Gastigoth.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml
        });
        return true;
    }

    window.tnBimboRay = {
        canZapBadger: function () { return P(canZapBadger, false); },
        beforeZap: function () { P(beforeZap); },
        badgerOpening: function () { return P(badgerOpening, false); },
        ending: function () { return P(zapEnding, false); },
        rewardGun: function () { return P(rewardGun, false); },
        profileNote: function () { return P(profileNote, false); },
        _test: {
            qualifies: qualifies, whyNot: whyNot, rewire: rewire, rewireButton: rewireButton, zapPennyMenu: zapPennyMenu,
            zapPenny: zapPenny, turnInAsk: turnInAsk, turnIn: turnIn, statusLine: statusLine, sync: sync, install: install,
            hookLash: hookLash, ITEM_OURS: ITEM_OURS
        }
    };

    if (!install()) {
        var tries = 0;
        var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
    }
    setInterval(function () { install(); P(sync); }, 5000);
    var rtries = 0;
    (function boot() { if (!register() && rtries++ < 120) setTimeout(boot, 500); })();
    dbg("loaded");
})();
