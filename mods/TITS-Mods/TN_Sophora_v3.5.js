/* TN Sophora's Voice for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Built on William's Sophora docs ("Sophora, Evilbun General Scenes" and "Sex Scenes") and his
   forum post about how her story was meant to end in the Jumper expansion.

   What it adds:
   - Missing pieces from the docs: running from Sophora ("Pick A God And Pray": she takes a free
     swing; a catch hurts and keeps you in the fight, a miss lets you get away with the doc's
     escape scene for Zheng Shi, Mhen'ga, Tarkus, Myrellion DMZ / Deep Caves or Dhaal), and the
     text of her third threat email, which the game sends blank.
   - Her voice quest. Once you've beaten the Shock Hopper (Vanika), opened the Operations Deck
     and fought Sophora, a "Jumper HQ" button at Command Access (Ops Deck, ZSO G19) takes you into
     the Jumpers' headquarters. Vanika won't talk about Sophora, and it's plain she's scared of
     her. Ask Dr. McAllister (Xenogen, Myrellion), Dr. Ketria (Bianca, in the wilds or at her
     clinic) or Dr. Rewell (Ketria Clinic, Tavros) to build a portable voice restorer
     (5,000 credits, ready in 2 days). Back at the HQ, call her out, beat her in front of Vanika
     and the Jumpers, and use it on the spot. Vanika stays paranoid from then on.
   - A day later Sophora asks to meet you there alone. Ask her about herself, Zheng Shi, why she
     came after you, the emails, her fleet and Vanika's mutiny, the five gangs, and her body.
     Then ask her to join your crew.
   - On the ship: Talk, Spar, Sex (Ride Her, and Take Me once her cum is safe), Appearance,
     Send Away (she waits at the Jumper HQ; Come Aboard brings her back).
   - Optional cure: catch a normal Jumper's load in a Bubble Buddy ("Bubble Her" after you beat
     a bored Jumper; it takes the first free slot after Blow Her and any Double Dick button from
     Wild Double Dick) and bring it to the same doctor. Fix her arousal (no fight needed), her cum
     (no longer addictive), or both. 3,000 credits. If L.D.C. wears your collar (Zheng Shi Rematch),
     "Bubble L.D.C." in his pets' menu fills the Bubble Buddy from him instead, no fight needed.
   - Crew Party: she joins fights as a Mercenary / Assassin with the moves she uses on Steele
     (TN_CrewParty_v3.3.js).
   - Once her voice is back she stops hunting you: no more ambushes, stalking or threat emails.
     (The game asks window.sophora.disabled() before every one of those; this hooks it.)
   - Optional setting "Bored Jumpers don't fight": a bored Jumper in the mines offers Have Fun
     (straight to the game's own victory menu), Fight Her or Leave.
   - Quest Helper: her questline shows on Codex > Log > Companions (and Next Steps and Search),
     step by step, when TN_QuestHelper_v3.2.js is on.

   If you killed Sophora, none of this appears. If you told yourself she was just crazy (the game's
   choice that stops her hunting you), the quest still opens, since you have to go looking for it.
   Flags (in your save): TN_SOPH_STEP, TN_SOPH_DOC, TN_SOPH_READY_TS, TN_SOPH_HEALED_TS,
   TN_SOPH_INVITE, TN_SOPH_TALKS, TN_SOPH_CREW, TN_SOPH_SPAR_TS, TN_SOPH_SAMPLE,
   TN_SOPH_CURE_AROUSAL, TN_SOPH_CURE_CUM, TN_SOPH_PARANOID, TN_SOPH_SEX, TN_JUMPERS_FRIENDLY.
   Needs TN_Sophora_v3.5.mod (crew count, crew list, Dr. McAllister's button) and the Core
   libraries (TN_Events for the Bubble Buddy button and the invitation).
   Toggle: TN Mod Settings > "Sophora's Voice".

   Written by Claude at TechyNest's behest. Original character and story: William. */
(function () {
    "use strict";
    if (window.tnSophora) return;

    var MOD_ID = "TN_Sophora";
    var NAME = "Sophora’s Voice";
    var MARK = "__tnSophora";
    // Already wrapped by this mod, even with other mods' wrappers on top (walks __tnOriginal).
    function wrapped(fn) {
        for (var f = fn, i = 0; typeof f === "function" && i < 500; f = f.__tnOriginal, i++) if (f[MARK]) return true;
        return false;
    }
    var DEVICE_COST = 5000, CURE_COST = 3000, BUILD_MIN = 48 * 60;
    var HQ_ROOM = "HERISIOD.ZHENG SHI STATION.ZSO G19", HQ_IDX = "ZSO G19";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Sophora] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Sophora] " + msg); } catch (e) {}
    }
    function on() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function q(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }
    function para(text) { window.output("\n\n" + text); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function mf(m, f) { return P(function () { return PC().mf(m, f); }, f); }
    function next(fn) { window.clearMenu(); window.addButton(0, "Next", fn || window.mainGameMenu); }
    function freeSlot(from, to) {
        for (var i = from; i <= to; i++) if (!P(function () { return window.hasButton(i); }, false)) return i;
        return -1;
    }
    function credits() { return num(P(function () { return PC().credits; }, 0)); }
    function pay(n) { P(function () { PC().credits -= n; }); }
    function scene(name, bust) {
        window.clearOutput(); window.clearMenu();
        P(function () { if (bust) window.showBust(bust); else window.clearBust(); });
        P(function () { window.showName(name); });
        P(function () { window.author("Claude"); });
    }
    function sophBust() { return P(function () { return window.chars.SOPHORA.bustDisplay; }, "") || "SOPHORA_COCK"; }
    function sophScene() { scene("Sophora", sophBust()); }
    function hopperScene() { scene("Vanika", "SHOCK_HOPPER"); }

    // ---------------------------------------------------------------------------
    // State
    // ---------------------------------------------------------------------------
    // TN_SOPH_STEP: 1 Vanika talked to, 2 restorer ordered, 3 restorer in hand, 4 voice healed,
    // 5 met her alone (recruitable).
    function step() { return num(F().TN_SOPH_STEP); }
    function setStep(n) { if (step() < n) F().TN_SOPH_STEP = n; }
    function soph() { return P(function () { return window.chars.SOPHORA; }, null) || window.sophora || null; }
    // Only a dead Sophora closes the quest. The game's "She's Crazy" choice (SOPHORA_DISABLED) stops
    // her hunting you; this quest only starts when you go looking for her, so it stays open.
    // The game's "Kill Her" sets SOPHORA_KILLED for every Steele, but only a Hard (or Bro) Steele
    // pulls the trigger; anyone else can't do it and she walks away alive. TN_SOPH_DIED keeps which
    // happened (1 died, 0 walked away), worked out from Steele's personality the first time the mod
    // sees the flag; the settings page can change it.
    function judgeDeath() {
        var f = F();
        if (!f.SOPHORA_KILLED || f.TN_SOPH_DIED !== undefined) return;
        var hard = P(function () { return window.pc.isAss() || window.pc.isBro(); }, false);
        f.TN_SOPH_DIED = hard ? 1 : 0;
    }
    function walkedAway() { return !!F().SOPHORA_KILLED && F().TN_SOPH_DIED === 0; }
    function gameOff() { judgeDeath(); return !!F().SOPHORA_KILLED && F().TN_SOPH_DIED !== 0; }
    function foughtHer() { return !!(F().SOPHORA_VICTORY || F().SOPHORA_DEFEAT || F().SOPHORA_MET); }
    function questOpen() {
        return on() && !gameOff() && !!F().SHOCK_HOPPER_DEFEATED && F().ZHENG_OP_DECK !== undefined && foughtHer();
    }
    function healed() { return step() >= 4; }
    function doc() { return F().TN_SOPH_DOC || ""; }
    function recruited() { return F().TN_SOPH_CREW !== undefined; }
    function aboard() { return on() && !gameOff() && F().TN_SOPH_CREW === 1; }
    function curedArousal() { return F().TN_SOPH_CURE_AROUSAL === 1; }
    function curedCum() { return F().TN_SOPH_CURE_CUM === 1; }
    function sparredRecently() { return now() - num(F().TN_SOPH_SPAR_TS) < 180 && F().TN_SOPH_SPAR_TS !== undefined; }
    function talked(k) { return (num(F().TN_SOPH_TALKS) & k) !== 0; }
    function markTalk(k) { F().TN_SOPH_TALKS = num(F().TN_SOPH_TALKS) | k; }
    function shipFull() { return P(function () { return window.fullCrew(); }, false); }
    function paranoid() { return F().TN_SOPH_PARANOID === 1; }

    var DOCS = {
        byron: { name: "Dr. McAllister", full: "Dr. Byron McAllister", where: "the Xenogen lab on Myrellion" },
        ketria: { name: "Bianca", full: "Dr. Bianca Ketria", where: "Bianca" },
        rewell: { name: "Dr. Rewell", full: "Dr. Charles Rewell", where: "Ketria Clinic on Tavros" }
    };
    function docName(k) { return (DOCS[k || doc()] || DOCS.byron).name; }

    // ---------------------------------------------------------------------------
    // From the docs: running from Sophora ("Pick A God And Pray")
    // She takes a free swing as you run. A hit (hard reflex check) keeps you in the fight;
    // a miss lets you get away with the doc's escape scene for that planet.
    // ---------------------------------------------------------------------------
    function CC() { return P(function () { return window.CombatManager.combatContainer; }, null); }
    function sophInFight(cc) {
        return P(function () { return cc.hostiles.filter(function (h) { return h && P(function () { return h.getClassName() === "Sophora"; }, false) && !h.isDefeated(); })[0]; }, null);
    }
    function planetKey() {
        var p = String(P(function () { return window.getPlanetName(); }, "") || "").toLowerCase();
        var room = String(P(function () { return window.currentLocation; }, "") || "");
        var r = P(function () { return window.rooms[room]; }, null);
        if (p.indexOf("zh") === 0 || p.indexOf("zheng") >= 0 || p.indexOf("zhèng") >= 0) return "zs";
        if (p.indexOf("mhen") === 0) return "mhenga";
        if (p.indexOf("tarkus") === 0) return "tarkus";
        if (p.indexOf("myrellion") === 0) {
            var deep = P(function () { return /DEEP|CAVE|NYREA|QUEEN/i.test(r.planet + " " + r.system + " " + room) && !/DMZ|NO MAN/i.test(room); }, false);
            return deep ? "myrdeep" : "myrdmz";
        }
        if (p.indexOf("dhaal") === 0) return "dhaal";
        return "zs";
    }
    function sophName() { return P(function () { return window.chars.SOPHORA.nameKnown(); }, false) ? "Sophora" : "the nemesis rabbit"; }
    function fleeIntro() {
        var zs = planetKey() === "zs";
        return "Discretion is the better part of valor. " + (zs ? "Maybe she knows the station better than you" : "Knowing your way around this place better than her isn’t much of an advantage") +
            ", but if you run faster you can lose her. Even if she can smell the sweat on your [pc.skinFurScales], you’ll take your chances. You work up the nerve to attack her, bat away her counterstroke, make her overextend, and then take off on the opposite path!";
    }
    var ESCAPES = {
        zs: function () {
            return "Your adrenaline glands shrivel dry as you speed away from the frustrated snarling of " + sophName() + ". A nightmare chases after you, stomping, hurtling, shooting, doing everything in its power to prevent your escape. Over a corner, down a dark tunnel, past numerous slaves, you pick a place to hide from the psychotic pirate and block your mouth and nose with a [pc.hand], shut your eyes in case they catch a speck of light." +
                "\n\nExistential dread. <i>Stomp, stomp, stomp</i> - she circles by, shoves the underlings aside; screams and complaints... and gunfire. <i>Stomp. Stomp. Crash. Bang. Boom.</i> It’s all a test of your nerve. She’s firing into walls, crates. Let not a squeak out. Don’t even breathe. Become one with the shadows." +
                "\n\nYears of life expectancy slough off in the long minute it takes for her to sate her frustrations and storm off. An eternity of tension drains from your pores in a thick, cold sweat as you step out, [pc.knees] wobbly. Even now, you can hear her in the distance, a hurricane in motion." +
                "\n\nNevertheless, you’re in the clear... for now.";
        },
        mhenga: function () {
            return "Mhen’ga’s deepwoods are dangerous to predators and prey alike; one misstep will cost you your life, but so it is the same for her. If she trips, you’ll get away clean. She won’t trip. She has her eyes on you, seeing through the rustled bushes, the swinging branches. Break her line of sight and hide." +
                "\n\nAs it turns out, escape is achieved in a stroke of blind luck. Where ground should be there is instead a deep, covered hole, big enough to encapsulate you. More terrified of being found by your attacker, you cover your mouth and shut your eyes to put the gangling ‘decorations’ out of mind. Some leaves breezily lay themselves over the opening. You hope it’s enough." +
                "\n\nAfter what feels like an hour of wishing your friends and loved ones well, you realize Sophora is long gone, chasing your afterimage into the glades." + (P(function () { return window.silly(); }, false) || P(function () { return window.gameOptions.sillyMode; }, false) ? " Chasing a rabbit, if you will." : "") +
                " Extricating yourself from the trap proves difficult, but overcoming some dirt and a steep climb is nothing compared to catching bullets with your teeth. Sat on the edge of the forgotten trap, you heave for breath, and then get scarce.";
        },
        tarkus: function () {
            return "Where can you possibly run on these flat, desolate wastes where the perfect vigor of your lapine assailant won’t be able to chase? You can only close your eyes wonderingly for a few moments, focus all your energy down into your legs, and <i>run for your life.</i>" +
                "\n\nThe scrap dumps that supply the local raskvel with an endless treasure hunt are your best bet. Run between the mounds, upset the locals, happen upon a sydian rampaging through the narrow gaps between - the insectile goliath throws a punch that sails right over your head and into a mess nearby, burying him in a cascade of falling metal that brings Sophora to a halt. Her gun raises; it fires; you flee further into the yard and store yourself in an open crate and slide its lid back into position, too hopped up on adrenaline to even consider the existential dread of being trapped in it forever." +
                "\n\nYour heart sinks hearing the laquine lay waste to the surroundings, fire her weapon, tip heavy carts and upset the balance of many debris towers. You cover your mouth and breathe with cramped, agonizingly small aspirations, each one speeding the tempo of your heart." +
                "\n\nYet, she’s gone, having taken her frustrations out on the environment. You gingerly emerge from your box, oil and filth caked on your extremities. Your lower body wobbles as you step onto the soil again." +
                "\n\nShe’s gone... for now. Catch your second wind and hurry from this place.";
        },
        myrdmz: function () {
            return "The grotty trenches of the Myrellion DMZ must contain a dugout; the armies that fought here needed respite. Sophora is all snarls and gunfire, chasing you through booby-trapped passages and corridors -- even leaping from higher ground. Rising from her knee, she stalks towards you; escape seems impossible." +
                "\n\nA flash of green lunges from the ground - it’s a cockvine, and... it’s not been alerted by you! Separated from your pursuer by a sprawl of emerging tentacles, you break away, the sounds of bushwhacking fading fast. It’s too much to hope that it caught her. You have no idea where you are now; quiet settles on your shoulders, your [pc.skin] sweating the stress of the laquine’s attack." +
                "\n\nMay you not stumble into her again anytime soon...";
        },
        myrdeep: function () {
            return "In the lightless caves of deepest Myrellion, a single misstep can get you wrapped up in a web of debauchery. The same goes for Sophora. What karma it would be if she could be entrapped by the bothrioc inhabiting the dank...! You pay attention to nothing, ducking and weaving through claustrophobic tunnels, steering well clear of any sticky entrapment." +
                "\n\nYou come to a skidding halt just before running face-first into a quaddomme’s nest, Sophora hot on your heels. Thoughts become alive: <i>bait her!</i> Patience, then... JUMP!" +
                "\n\n" + q("Grrah!") +
                "\n\nInstant satisfaction courses through you seeing the laquine barrel into the gossamer. She lashes and pulls while you get some distance, unsure of whether to stay or watch." +
                "\n\n" + q("How noisy...") +
                "\n\nSo descends the patient androgyne alien, ruminating upon what it assumes to be another nyrea or hapless off-world guest. It could move if it really wanted to. Dare you warn it? This rabbit is like nobody else." +
                "\n\nSophora wrenches at her bonds while the creature lazily observes, examining its capture like the main article in a museum display. It taps many studious fingers against her head, unsure of how to react. Breathy, lilting laughters underscore the guttural hisses. " + q("The more you struggle, the more -") +
                "\n\nThe laquine releases her autopistol and fires a charged plasma shot danger close, burning away the webbing in a retina-searing blast." +
                "\n\nWhat happens between the two of them is none of your concern, because you’re far and away from it and out of breath.";
        },
        dhaal: function () {
            return "Fleeing into an open crowd and calling for help won’t work on Dhaal. Trying to pass through a stonewalling throng of zaika with this laquine on your tail will do you no good, and ‘law’ enforcement only shows up when zaibatsu property is threatened." +
                "\n\nTake your chances with labyrinthine backstreets, dark, dingy alleyways. Neither you nor Sophora are alone, that’s one advantage. Adrenaline squeezes into your bloodstream as you resist the urge to knock things over - it’ll only give her a trail to follow. Round the corners, slide under a broken wall, avoid eye contact with the locals. Searing neon light beckons at the end of the corridor, refracting in your sweat." +
                "\n\nNo surprise that total strangers hate being shoved and bumped aside; their castigations signpost your presence. A mechanically-augmented voice labeling you a criminal demands surrender, and there’s the gunfire -- Sophora. Stealing an over-the-shoulder look shows her across the street, locked-on like a missile. Into another alley you go, now two demented things in hot pursuit. Your heart rises to a hyperintense thump." +
                "\n\nIt’s futile to try and keep running. Duck into an open crate down those stairs, become one with the shadows, cover your mouth and nose, and pray that neither are equipped with personnel sensors. Battle erupts out of sight; Sophora engages the zaibatsu XO; gunfire barks, and there’s a single scream. It’s not hard to guess the victor. More gunfire... more crashing. The laquine searches. <b>Stomp. Stomp. Stomp.</b>" +
                "\n\nAnd then. Nothing. Even your microsurgeons age from the stress you exhale as you step into the sooty whorl of some " + pick(["restaurant’s", "hotel’s", "clinic’s"]) + " dumping ground." +
                "\n\nYou get away, hurriedly. It’s dire and maddening to be surrounded by so many living beings yet feel completely isolated. A prison without compare. The glimpse of fellow rushers doesn’t ameliorate the dread.";
        }
    };
    // The doc asks for a hard reflex check: one tier harder than the game's usual run away.
    function escapeChance(cc, s) {
        var pc = PC();
        if (P(function () { return s.hasStatusEffect("Stunned") || s.hasStatusEffect("Paralyzed") || s.isImmobilized(); }, false)) return 100;
        var mine = num(P(function () { return pc.reflexes(); }, 10)), hers = Math.max(1, num(P(function () { return s.reflexes(); }, 55)));
        var r = mine / hers, chance = r >= 2 ? 50 : r >= 1.333 ? 35 : r >= 0.6666 ? 20 : r >= 0.3333 ? 10 : 5;
        if (P(function () { return s.hasStatusEffect("Blinded") || s.hasStatusEffect("Tripped"); }, false)) chance += 25;
        if (P(function () { return pc.isFlying && pc.isFlying() || pc.hasStatusEffect("Flying"); }, false)) chance += 10;
        if (P(function () { return window.easy && window.easy(); }, false) || P(function () { return window.gameOptions.easyMode; }, false)) chance += 15;
        var extra = P(function () { return cc.hostiles.filter(function (h) { return h && !h.isDefeated(); }).length - 1; }, 0);
        chance -= 5 * Math.max(0, extra);
        return Math.max(5, Math.min(95, chance));
    }
    function cOut(t) { P(function () { window.combatOutput(t, null, PC()); }, null); }
    function cAdd(t) { P(function () { window.combatAppend(t); }, null); }
    function sophoraRun(cc, s) {
        var pc = PC();
        cOut(fleeIntro());
        if (Math.random() * 100 < escapeChance(cc, s)) {
            cAdd("\n\n" + ESCAPES[planetKey()]());
            P(function () { cc.postFleeEventAddendums(); });
            P(function () { cc.abortFunction(); });
            return;
        }
        var dmg = Math.max(15, Math.round(num(P(function () { return pc.HPMax(); }, 100)) * 0.15));
        P(function () { pc.HP(-dmg); });
        if (num(P(function () { return pc.HP(); }, 1)) > 0) {
            cAdd("\n\nGrav-ball quarterbacks everywhere would be jealous of the rabbit’s tackle. You gave it your all, willed your [pc.legOrLegs] to deliver you from evil, yet all you’re doing is eating dirt. Agonizing trauma worms through your skull as you’re pulled witless from the floor and flung back in the direction you came, wind knocked out of you. <b>(" + dmg + ")</b>" +
                "\n\nHer ‘voice’... her stomping, the lumbering... shake your head and get back into it. If you can stand, there’s still hope of escaping this; fight or flight!");
        } else {
            cAdd("\n\nYou are tackled to the ground, and upon impact your head collides with something hard and jagged. Blood seeps from your [pc.skinFurScales] as nauseous visions of vacillating reality fail to achieve amalgamation. All you can make sense of in the woozy seconds are your [pc.hands] being twisted backwards - you can’t feel it, not like this - and metal cuffs locking them tight." +
                "\n\nTheir owner, the huntress who preyed upon you, admires her latest catch, groping and molesting your body, whispering formless taunts in your [pc.ear]." +
                "\n\nShe’s glad you’re still conscious.");
        }
        P(function () { cc.processCombat(); });
    }
    function wrapRun(orig) {
        var w = function () {
            var cc2 = this && this.hostiles ? this : CC(), s = on() && !gameOff() ? sophInFight(cc2) : null;
            var pc = PC();
            var odd = P(function () {
                return !cc2.friendlies || cc2.friendlies[0] !== pc || pc.isImmobilized() || window.debug ||
                    pc.inRut() || pc.hasStatusEffect("Fuck Fever") || pc.hasStatusEffect("Flushed");
            }, true);
            if (!s || odd || cc2.__tnSophSpar) return orig.apply(this, arguments);
            sophoraRun(cc2, s);
        };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    // The game's ground combat binds runAway onto each new fight when it is made, so the hook goes on
    // the shared prototype (for later fights) and on the current fight's own copy.
    function hookRun() {
        var cc = CC();
        if (!cc || typeof cc.runAway !== "function" || typeof cc.hasEnemyOfClass !== "function") return;
        var proto = Object.getPrototypeOf(cc);
        if (proto && typeof proto.runAway === "function" && !wrapped(proto.runAway)) proto.runAway = wrapRun(proto.runAway);
        if (Object.prototype.hasOwnProperty.call(cc, "runAway") && !wrapped(cc.runAway)) cc.runAway = wrapRun(cc.runAway);
        dbg("run away hook in");
    }

    // ---------------------------------------------------------------------------
    // From the docs: the third threat email. The game sends it with no text.
    // ---------------------------------------------------------------------------
    var THIRD_EMAIL = "<i>This isn’t one email, but several, meant to carpet bomb your inbox. Nothing attached, nothing written, sender encrypted. You haven’t been alive long enough to have scorned anyone so badly that it’d warrant this kind of response. At least, you hope so. [rival.name] and [rival.hisHer] dad wouldn’t stoop this low, would they...? No.... No, this is just to get your anger up. To keep you off balance.</i>";
    function thirdEmailText() { return P(function () { return window.ParseText(THIRD_EMAIL); }, null) || THIRD_EMAIL.replace("[rival.name]", "Your cousin").replace("[rival.hisHer]", "their"); }
    function fixEmail() {
        var MM = P(function () { return window.MailManager; }, null);
        if (!MM || typeof MM.getEntry !== "function") return false;
        var e = P(function () { return MM.getEntry("sophora_threat_third"); }, null);
        if (!e) return false;
        if (!e[MARK]) {
            e[MARK] = true;
            var origContent = e.BaseContent;
            e.BaseContent = function () {
                var t = P(function () { return typeof origContent === "function" ? origContent.apply(this, arguments) : origContent; }, "");
                return String(t || "").replace(/<[^>]*>/g, "").trim() ? t : thirdEmailText();
            };
        }
        P(function () {
            var m = window.game.gamestate.mailState.mails.sophora_threat_third;
            if (m && m.ContentCache !== undefined && !String(m.ContentCache || "").replace(/<[^>]*>/g, "").trim()) m.ContentCache = thirdEmailText();
        });
        return true;
    }

    // ---------------------------------------------------------------------------
    // Once her voice is back she stops hunting Steele: no ambushes, stalking or threat emails.
    // The game checks sophora.disabled() before each of those, so it answers "yes" from then on.
    // That check is on window.sophora, the game's Sophora story helper, not on her character in
    // window.chars (which has a disabled() of its own that the encounters never ask). Both get the
    // hook, on the prototype and on any copy the game bound onto the object itself.
    // Her codex entry is left alone (it reads the game's own flag, not this).
    // ---------------------------------------------------------------------------
    function wrapDisabled(orig) {
        var w = function () { if (on() && healed()) return true; return orig.apply(this, arguments); };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    function hookDisabledOn(obj) {
        if (!obj || typeof obj !== "object") return false;
        var done = false;
        var proto = Object.getPrototypeOf(obj);
        if (proto && typeof proto.disabled === "function") {
            if (!wrapped(proto.disabled)) proto.disabled = wrapDisabled(proto.disabled);
            done = true;
        }
        if (Object.prototype.hasOwnProperty.call(obj, "disabled") && typeof obj.disabled === "function") {
            if (!wrapped(obj.disabled)) obj.disabled = wrapDisabled(obj.disabled);
            done = true;
        }
        return done;
    }
    function hookDisabled() {
        var a = hookDisabledOn(P(function () { return window.sophora; }, null));
        var b = hookDisabledOn(P(function () { return window.chars.SOPHORA; }, null));
        return a || b;
    }

    // ---------------------------------------------------------------------------
    // Jumper HQ (north of Command Access, Ops Deck, ZSO G19)
    // ---------------------------------------------------------------------------
    function hqMenu() {
        scene("Jumper HQ", "");
        out("The Jumpers’ headquarters sits behind the flagged door north of Command Access: a converted barracks with bunks along one wall, a wall of stolen screens on the other, and a raised booth at the back where the leadership drinks and argues. Orange-suited bunnies lounge on every flat surface.");
        // Zheng Shi Rematch (TN_ZhengRematch) changes who sits in the booth once L.D.C. leaves.
        var zrLine = window.tnZhengRematch && typeof window.tnZhengRematch.hqLine === "function" ? window.tnZhengRematch.hqLine() : "";
        if (zrLine) para(zrLine);
        else if (healed() && paranoid()) para(pick([
            "Vanika is in the booth with her back to the wall, as she always is now, lightning gun across her lap. Her eyes go to the door each time it opens and stay there a beat too long. Two Jumpers stand watch outside the booth; that never used to happen.",
            "The Shock Hopper is pacing. She stops when she sees you, laughs a little too loud, and sits back down with the booth between her and the door. There’s a new lock on the armory and a new rule that nobody goes in alone.",
            "Vanika’s booth has grown a second exit, cut crudely through the back wall. She notices you looking at it and glares, daring you to say something."]));
        else if (step() >= 1) para("Vanika holds court in the booth at the back with L.D.C. at her side. She sees you come in, and her grin comes a second late.");
        else para("Vanika holds court in the booth at the back, L.D.C. lounging beside her. She remembers you: her ears go flat for a moment, then she waves you over like an old friend she’d like to see dead.");
        if (F().TN_SOPH_CREW === 2) para("Sophora sits on an upturned crate by the bunks, sharpening her cryo-foil. Every Jumper in the room gives her a wide berth.");
        window.clearMenu();
        var b = 0;
        if (!F().TN_ZR_VANIKA_GONE) window.addButton(b++, "Vanika", vanikaTalk, "Vanika", "Talk to the Shock Hopper.");
        if (step() === 3 && !healed()) window.addButton(b++, "Call Her Out", callOut, "Call Her Out", "Sophora haunts these halls. Call her out in front of the Jumpers and use the voice restorer on her.");
        else if (step() === 2) window.addDisabledButton(b++, "Call Her Out", "Call Her Out", "Your voice restorer isn’t ready yet. " + docName() + " is still building it.");
        // The meeting opens half a day after her voice comes back, whether or not you've slept since
        // (the codex invitation only comes with a night's sleep, and some players never got it).
        if (healed() && !recruited()) {
            if (inviteReady()) window.addButton(b++, "Sophora", meetAlone, "Sophora", "She asked to meet you here.");
            else window.addDisabledButton(b++, "Sophora", "Sophora", "She walked out after you gave her voice back and hasn’t been seen since. Give her half a day; she’ll be back.");
        }
        if (F().TN_SOPH_CREW === 2) window.addButton(b++, "Sophora", crewInHq, "Sophora", "Talk to Sophora.");
        if (window.tnZhengRematch && typeof window.tnZhengRematch.hqButtons === "function") b = window.tnZhengRematch.hqButtons(b);
        window.addButton(14, "Leave", window.mainGameMenu);
    }
    function vanikaTalk() {
        hopperScene();
        if (healed()) {
            out("Vanika doesn’t look at you when you sit. She looks past you, at the door.");
            para(q("You know what you did, babe?") + " she says at last. " + q("Years she couldn’t say a word. Years. I could live with her lookin’ at me. Now she can <b>talk</b>. Now she can tell every Jumper on this deck how she lost her fleet and who took it.") + " She takes a long drink. " + q("Ya got her talkin’, so ya get to live with it. Get outta my booth."));
            F().TN_SOPH_PARANOID = 1;
            next(hqMenu);
            return;
        }
        if (step() === 0) {
            out("You slide into the booth across from the Shock Hopper. L.D.C. bristles; Vanika waves him down and crosses her latex-clad legs, sizing you up.");
            para(q("Steele. Come to rub it in? Or come to work?") + " She grins. " + q("I hear you’ve been makin’ friends on my station."));
            if (walkedAway()) para("The last time you saw that black laquine, you had your [pc.weapon] on her and couldn’t do it. She broke her cuffs, looked at you a long time, and walked away. You told yourself she was gone for good. It never quite stuck.");
            else if (F().SOPHORA_DISABLED) para("You’d told yourself the black laquine who kept coming after you was just crazy, and put her out of your mind. It never quite stuck.");
            para("You tell her you’ve met one of her people: a tall, tar-black laquine with a cryo-foil, a scar from ear to throat, and no voice. She tried to tear your head off.");
            para("The change is instant. The grin goes. Vanika’s ears pin back against her skull, and the hand on her drink tightens until the cup creaks. L.D.C. looks at her, then at the floor.");
            para(q("She ain’t one of my people,") + " Vanika says, quiet. " + q("She wears the suit. She stays on my deck. That’s it. She don’t take orders, she don’t take jobs, and she don’t take <i>no</i>.") + " She takes a drink to cover the shake in her hand. " + q("We don’t talk about her. Not in here."));
            para("You push. Who is she? Why does she wear the Jumper black when no other Jumper does? What does the Shock Hopper, who runs half this station with a lightning gun and a smile, have to be afraid of?");
            para(q("Drop it, babe.") + " It isn’t a threat. It’s close to pleading. " + q("Whatever you want from her, ya won’t get it. She can’t even tell ya to piss off.") + " Her eyes slide to the doorway, like she expects the laquine to be standing in it.");
            para("That’s the shape of it, then. Sophora can’t speak, and Vanika is counting on that. Whatever the Shock Hopper is hiding, Sophora knows it. If someone gave her voice back, she could say it in front of every Jumper on this deck.");
            para("A doctor could do it. Not a station back-alley chop shop, but someone who could build a voice restorer small enough to carry and quick enough to use in the middle of a fight. " + docList() + " come to mind.");
            setStep(1);
            P(function () { window.flags.MET_SHOCK_HOPPER = window.flags.MET_SHOCK_HOPPER || 1; });
            next(hqMenu);
            return;
        }
        out(pick([
            "Vanika snorts when you sit down. " + q("Still on this? I told ya, we don’t talk about her.") + " Her eyes go to the door anyway.",
            q("Steele.") + " Vanika lets L.D.C. refill her cup. " + q("You lookin’ for a job, or lookin’ to die? ‘Cause if it’s about <i>her</i>, it’s the second one.")]));
        if (step() >= 2) para("You mention you’ve found a doctor. Vanika laughs, but it sounds thin. " + q("Sure ya have."));
        next(hqMenu);
    }
    function docList() {
        var list = [];
        list.push("Dr. McAllister at Xenogen on Myrellion");
        if (P(function () { return window.flags.MET_BIANCA || window.flags.BIANCA_MET; }, true)) list.push("Bianca, the wandering doctor");
        list.push("Dr. Rewell at the Ketria Clinic on Tavros");
        return list.slice(0, -1).join(", ") + " and " + list[list.length - 1];
    }

    // ---------------------------------------------------------------------------
    // The doctors
    // ---------------------------------------------------------------------------
    var DOC_INTRO = {
        byron: function () {
            return "Dr. McAllister listens with his huge hands folded on the counter, his brow furrowing deeper with every detail: the scar, the way she screams without a sound, the fact that she fights like she’s trying to make up for it." +
                "\n\n" + q("Laryngeal trauma, likely a blade, likely old. If the cords themselves were severed and allowed to scar, conventional surgery won’t do much.") + " He taps the counter. " + q("But nanite scaffolding could. A pressure injector, loaded with a colony programmed to rebuild the vocal folds from the scar tissue out. Fast-acting, if you get it into the throat directly.") +
                "\n\nHe gives you a long look. " + q("You intend to use it on a pirate who is trying to kill you. In the middle of the attempt.") + " It isn’t a question. " + q("Ethics committees would have a field day. But nobody should have their voice taken from them. I can have it built in two days. Five thousand credits, for the parts and the programming.") + "";
        },
        ketria: function () {
            return "Bianca hears you out with her head tilted, a doctor’s calm over a mother’s worry. When you describe the scar she winces in sympathy." +
                "\n\n" + q("A cut like that, left alone... the cords will have healed into a knot of scar tissue. That’s not something a field kit fixes.") + " She chews her lip. " + q("But I’ve worked with regenerative nanites out here, where there’s no hospital for a hundred kilometers. If I loaded a colony into a pressure injector and you got it into her throat, they could rebuild what was cut. It would take a few minutes to start working.") +
                "\n\n" + q("You realize you’d have to get close enough to touch her.") + " She sighs. " + q("Two days. I’ll only charge you for the parts, twenty-five hundred credits. Don’t make me regret it, [pc.name].") + "";
        },
        rewell: function () {
            return "Dr. Rewell steeples his fingers while you explain. For once, he doesn’t interrupt." +
                "\n\n" + q("A severed larynx, scarred over for years. Most clinics would tell you it was permanent.") + " A thin smile. " + q("Most clinics are not this one. Gene-tailored nanites, seeded with a template of the patient’s own tissue, delivered by pressure injector directly to the site. The colony rebuilds the vocal folds in minutes.") +
                "\n\n" + q("The template is the hard part. You have no sample from her, so I’ll build a generalist colony from laquine reference tissue; less elegant, just as effective.") + " He turns to his terminal. " + q("Two days. Five thousand credits. Do try to bring the injector back in one piece; it’s quite expensive.") + "";
        }
    };
    function docCost(k) { return k === "ketria" ? 2500 : DEVICE_COST; }
    // Button for a doctor's menu. Returns true when it added one.
    function doctorButton(k, slot, back) {
        if (!on() || gameOff() || slot < 0) return false;
        back = back || window.mainGameMenu;
        if (step() === 1 && !doc()) {
            window.addButton(slot, "Sophora", function () { docAsk(k, back); }, "Sophora’s Voice", "Ask " + docName(k) + " about restoring a mute laquine’s voice.");
            return true;
        }
        if (doc() !== k) return false;
        if (step() === 2) {
            window.addButton(slot, "Restorer", function () { docPickup(k, back); }, "Voice Restorer", "Ask about the voice restorer.");
            return true;
        }
        if (healed() && talked(128) && !(curedArousal() && curedCum())) {
            window.addButton(slot, "Soph’s Cure", function () { docCure(k, back); }, "Sophora’s Cure", "Ask about undoing what Vanika did to Sophora’s body.");
            return true;
        }
        return false;
    }
    function docScene(k) {
        if (k === "byron") scene("Dr. McAllister", "MCALLISTER");
        else if (k === "ketria") scene("Bianca", P(function () { return window.chars.BIANCA.bustDisplay; }, "") || "BIANCA");
        else scene("Dr. Rewell", "");
    }
    function docAsk(k, back) {
        docScene(k);
        out("You tell " + DOCS[k].full + " about Sophora: a laquine pirate from Zheng Shi with an old blade scar across her throat and no voice, who has been hunting you, and who might be the only one able to answer for what’s going on in the Jumpers’ quarters.");
        para(DOC_INTRO[k]());
        window.clearMenu();
        var cost = docCost(k);
        if (credits() >= cost) window.addButton(0, "Build It", function () { docOrder(k, back); }, "Build It", "Pay " + cost + " credits for a portable voice restorer.");
        else window.addDisabledButton(0, "Build It", "Build It", "You need " + cost + " credits.");
        window.addButton(1, "Not Yet", function () { docScene(k); out("You tell " + docName(k) + " you’ll think about it."); next(back); });
    }
    function docOrder(k, back) {
        docScene(k);
        pay(docCost(k));
        F().TN_SOPH_DOC = k;
        F().TN_SOPH_READY_TS = now() + BUILD_MIN;
        setStep(2);
        out("You transfer the credits. " + docName(k) + " nods and gets to work, already muttering about cartridge pressure.");
        para(q("Two days. Come back and see me then."));
        para("<b>(" + docCost(k) + " credits paid. The voice restorer will be ready in two days.)</b>");
        next(back);
    }
    function docPickup(k, back) {
        docScene(k);
        if (now() < num(F().TN_SOPH_READY_TS)) {
            var hrs = Math.ceil((num(F().TN_SOPH_READY_TS) - now()) / 60);
            out(docName(k) + " shakes " + (k === "ketria" ? "her" : "his") + " head. " + q("Not yet. Give me about " + hrs + " more hour" + (hrs === 1 ? "" : "s") + "."));
            next(back);
            return;
        }
        out(docName(k) + " hands you a slim pressure injector, no longer than your palm, with a capped silver nozzle and a single glass cartridge of faintly glowing fluid.");
        para(q("Nozzle to the throat, right over the scar. Squeeze, and hold for three seconds so the whole colony goes in. She’ll feel it. She won’t like it.") + " A pause. " + q("And then you’d best be ready to hear whatever she has to say."));
        para("<b>You have the voice restorer.</b> Call Sophora out at the Jumper HQ on Zheng Shi’s Ops Deck, beat her, and use it.");
        setStep(3);
        next(back);
    }

    // ---------------------------------------------------------------------------
    // The showdown in front of the Jumpers
    // ---------------------------------------------------------------------------
    function newSophora() {
        var base = soph();
        var C = P(function () { return Object.getPrototypeOf(base).constructor; }, null);
        var s = P(function () { return new C(); }, null);
        return s || base;
    }
    function callOut() {
        scene("Jumper HQ", "");
        out("You climb onto a table in the middle of the room. Heads turn. Someone laughs, then stops when they see your face.");
        para(q("Sophora!") + " Your voice carries over the bunks and the screens. " + q("I know you’re here. I’m done waiting for you to come to me.") + "");
        para("Silence spreads outward from the table. In the booth, Vanika has gone very still.");
        para("You don’t hear Sophora coming. You feel it: a vibration in the deck plates, <i>stomp, stomp, stomp,</i> from the corridor behind the bunks. The Jumpers part like water. She steps into the light, tar-black and six-foot-two, cryo-foil already humming in one hand and her pistol in the other. Her dark pink eyes burn like coals, and they’re locked on you.");
        para("Her lips peel back from her teeth. Her chest heaves with a scream that makes no sound at all.");
        para("Every Jumper in the room is watching. So is Vanika.");
        window.clearMenu();
        window.addButton(0, "Fight!", startShowdown);
    }
    function startShowdown() {
        var s = newSophora();
        var CM = window.CombatManager;
        P(function () { window.showBust(sophBust()); });
        CM.newGroundCombat();
        CM.setFriendlyActors(PC());
        CM.setHostileActors(s);
        CM.victoryScene(showdownWin);
        CM.lossScene(showdownLoss);
        CM.displayLocation("SOPHORA");
        window.clearMenu();
        window.addButton(0, "Next", CM.beginCombat);
    }
    function showdownWin() {
        sophScene();
        out("Sophora goes down to one knee, then to both. The cryo-foil clatters out of her grip and skids under a bunk. She’s still trying to rise, still snarling soundlessly, when you close the distance.");
        para("You get a knee on her chest and a hand on her jaw, and you push her head back to bare the scar. She bucks hard enough to nearly throw you. Around you, no one moves to help her. No one moves at all.");
        para("Nozzle to the throat. Squeeze. One, two, three.");
        para("The injector hisses. Sophora goes rigid. Her eyes fly wide, and her hands come up to claw at her own neck while the glowing fluid spreads under her fur like a bruise made of light. You scramble back. For a long minute she writhes on the deck, the Jumpers pressing back against the walls, and you wonder if you’ve killed her.");
        para("Then she coughs.");
        para("It’s a raw, wet, terrible sound, and the whole room hears it. She coughs again, and again, and on the fourth one something comes out with it: a rasp, low and cracked and furious, shaped like a word.");
        para(q("...<b>Vanika.</b>"));
        para("Sophora rolls onto her side and lifts her head. She doesn’t look at you. She looks at the booth. Her voice is gravel and broken glass, years out of use, and it carries.");
        para(q("Tell them.") + " A breath that whistles. " + q("Tell them whose ship this was. Whose crew. Who you were before you stabbed your captain in the throat.") + " Another cough. " + q("Tell them, or I will."));
        para("Every head in the room turns toward the Shock Hopper. Vanika is on her feet with the lightning gun half raised, and her hands are shaking. L.D.C. has stepped away from her. She opens her mouth, and nothing comes out at all.");
        para("Sophora laughs, a horrible scraping sound. Then she gets up, ignoring you entirely, retrieves her sword, and walks out through the crowd. Nobody stops her.");
        para("Vanika sits down slowly. She won’t meet anyone’s eyes. Whatever she built on Sophora’s silence, it’s cracked now, and every Jumper in the room saw it happen. <b>The Shock Hopper will never be at ease here again.</b>");
        F().TN_SOPH_PARANOID = 1;
        F().TN_SOPH_HEALED_TS = now();
        setStep(4);
        F().SOPHORA_VICTORY = num(F().SOPHORA_VICTORY) + 1;
        hookDisabled();
        P(function () { window.processTime(20); });
        window.clearMenu();
        window.addButton(0, "Next", function () { endCombat(true); });
    }
    function showdownLoss() {
        sophScene();
        out("Your [pc.legOrLegs] go out from under you. Sophora is on you before you hit the deck, a knee in your back and a fistful of your [pc.hair], and you hear the cuffs come off her belt.");
        para("Then a voice cuts across the room, sharp and loud. " + q("<b>Not in my house!</b>"));
        para("Vanika is standing in her booth with the lightning gun leveled. Her hands are shaking, but her aim isn’t. " + q("Not here. Not in front of my crew. Take it outside or let it go.") + "");
        para("Sophora looks at her for a long, long moment. Then she lets you drop and walks away, and the room breathes again.");
        para("You come to on the deck outside Command Access with a splitting headache, the voice restorer still tucked safely in your pack. Someone dumped you here. You’ll have to try again.");
        P(function () { window.processTime(60 + Math.floor(Math.random() * 60)); });
        P(function () { PC().HP(Math.round(num(PC().HPMax()) * 0.25)); });
        window.clearMenu();
        window.addButton(0, "Next", function () { endCombat(false); });
    }

    function endCombat(win) {
        try { if (win) window.CombatManager.genericVictory(); else window.CombatManager.genericLoss(); }
        catch (err) { dbg("end combat: " + err); window.mainGameMenu(); }
    }

    // ---------------------------------------------------------------------------
    // The invitation and the one-on-one
    // ---------------------------------------------------------------------------
    var INVITE_TEXT = "Your codex pings while you’re still blinking the sleep away. One message, sender encrypted, like the threats she used to send. This one has words in it.\n\n<i>Ops Deck. Jumper HQ. Come alone. - S.</i>";
    function onSleep() {
        if (!on() || gameOff() || !healed() || F().TN_SOPH_INVITE || recruited()) return;
        if (now() - num(F().TN_SOPH_HEALED_TS) < 720) return;
        F().TN_SOPH_INVITE = 1;
        P(function () { window.tnEvents.queueWake(INVITE_TEXT); });
    }
    function inviteReady() { return !!F().TN_SOPH_INVITE || step() >= 5 || (healed() && now() - num(F().TN_SOPH_HEALED_TS) >= 720); }

    function meetAlone() {
        sophScene();
        if (!F().TN_SOPH_INVITE) F().TN_SOPH_INVITE = 1;
        if (step() < 5) {
            out("She’s waiting in the armory at the back of the HQ, the one room with a door that locks. The Jumpers outside find reasons to be elsewhere. Sophora sits on a weapons crate with her foil across her knees and her pistol beside her, and she doesn’t get up when you come in.");
            para("Up close, in the light, she looks worse and better at once. The scar across her throat is angry and pink where the nanites rebuilt it. Her eyes are the same dark pink coals as ever, but there’s something behind them that wasn’t there before. Not calm. Something nearer to it.");
            para(q("Steele.") + " The word comes out rough as a rasp on stone. She clears her throat and tries again, a little smoother. " + q("You came alone. Good.") + " A long pause while she decides how to say the next part. " + q("I owe you. I don’t like owing. Ask. I’ll answer what I can."));
            setStep(5);
            P(function () { window.processTime(5); });
        } else {
            out("Sophora looks up from the crate as you come in, and nods at the space across from her. " + q("Steele. Ask."));
        }
        talkMenu();
    }
    var TALKS = [
        [1, "Herself", "Who is she?"],
        [2, "Zheng Shi", "What is she to this station?"],
        [4, "Why Me", "Why did she come after you?"],
        [8, "The Emails", "Those threats in your inbox."],
        [16, "The Fleet", "Vanika said it was Sophora’s ship once."],
        [32, "Five Gangs", "How did Zheng Shi end up with five gangs?"],
        [64, "Vanika Now", "What happens with Vanika now?"],
        [128, "Her Body", "Why did Vanika’s mods matter so much?"]
    ];
    function talkMenu() {
        window.clearMenu();
        TALKS.forEach(function (t, i) {
            window.addButton(i, t[1], function () { talkTopic(t[0]); }, t[1], t[2]);
        });
        if (!recruited() && step() >= 5) {
            if (talked(16)) window.addButton(10, "Join Me", recruit, "Join Me", "Ask her to join your crew.");
            else window.addDisabledButton(10, "Join Me", "Join Me", "Hear her story first. Ask her about the fleet.");
        }
        window.addButton(14, "Back", aboard() ? crewMenu : (F().TN_SOPH_CREW === 2 ? crewInHq : hqMenu));
    }
    function talkTopic(k) {
        sophScene();
        markTalk(k);
        P(function () { window.processTime(10 + Math.floor(Math.random() * 10)); });
        switch (k) {
            case 1:
                out("You ask who she is, really.");
                para(q("Sophora.") + " She says it like testing the weight of it. " + q("My mother named me for a flower that grows on cliffs where nothing else will. Old family. Old ways. We came out of a colony of Nordic stock, the kind that still burns the dead on boats and tells stories about wolves eating the sun.") + "");
                para("She turns her foil over in her hands. " + q("I left at sixteen. Signed on with anyone who’d pay a girl who could fight. By thirty I had my own ship. By thirty-five I had eleven.") + " Her lip curls. " + q("Then I didn’t."));
                para("You ask about the name on her suit, or the lack of it. Every Jumper wears the word. She doesn’t.");
                para(q("I wear the suit because it’s the best armor on the station. I don’t wear the name because it isn’t mine. It’s hers.") + " She doesn’t have to say who.");
                break;
            case 2:
                out("You ask what Zheng Shi is to her.");
                para(q("A grave,") + " she says, immediately. Then she softens it, barely. " + q("A grave I helped dig. Half the ships docked here were mine, or were built from mine. The Jumpers’ quarters were my crew deck.") + "");
                para(q("I stayed because there was nowhere else to put this.") + " She taps her chest, then her scar. " + q("Anywhere else, I’d have hurt people who didn’t deserve it. Here, everyone deserves it a little. Here, I could fight every day, and nobody asked why the mute rabbit never stopped."));
                para("You point out that she still hurt people who didn’t deserve it. She looks at you for a long moment.");
                para(q("Yes,") + " she says. That’s all.");
                break;
            case 4:
                out("You ask the question you’ve been carrying since the first time she ambushed you. Why you?");
                para(q("Because you changed things.") + " Her voice is getting easier with use. " + q("Nothing on Zheng Shi changes. Gangs fight, slaves come and go, the core keeps humming. Then a rusher walks in, beats Vanika in her own house, and walks out with a probe. Everyone talked about you for weeks. Even I heard.") + "");
                para(q("And I can’t feel anything unless I’m fighting.") + " She says it flatly, like a diagnosis. " + q("Not pleasure. Not relief. Not want. Vanika saw to that. The harder the fight, the better it is. You were the hardest fight on the station.") + "");
                para("She meets your eyes. " + q("I don’t apologize. I’m not sorry. But I understand now that it wasn’t fair."));
                break;
            case 8:
                out("You bring up the emails. The pictures, the taunts, the inbox flooded with nothing at all.");
                para("For the first time, she looks almost embarrassed. " + q("I couldn’t talk. I could type.") + " She shrugs. " + q("I needed you angry. Angry fighters fight harder. If you came at me careful, polite, holding back, it was no good. So I made you hate me.") + "");
                para(q("The empty ones were the worst, weren’t they? You didn’t know what they meant.") + " The corner of her mouth twitches. " + q("They didn’t mean anything. That was the point. A message from someone who has no voice."));
                para("You tell her that’s about the most unsettling thing anyone’s done to you. She seems pleased.");
                break;
            case 16:
                out("You ask her about the fleet. About what she said to Vanika in front of everyone.");
                para("Sophora is quiet for a long time. When she speaks, it’s slow.");
                para(q("Eleven ships. Raiders, mostly; we took from the corporations and the slavers and anyone else who had more than they needed. I picked my crew from the worst places in the galaxy, people with nothing, and made them something.") + " A breath. " + q("Vanika was one. Quick. Clever. Funny. The best gunner I had. I made her my second.") + "");
                para(q("She wanted more. She always wanted more. One night she called me out in front of the whole crew, the old way. Captain’s right. You fight for the chair.") + " Sophora touches the scar. " + q("I was older. She was faster. She went for the throat. I lived. She took the fleet."));
                para(q("Then she kept me.") + " Her voice drops. " + q("A defeated captain is supposed to die or leave. She did neither. She kept me on the crew, mute, so every Jumper could see what happens to anyone who stands against her. She gave me a cock I didn’t want, made my seed into a drug, and made it so I couldn’t want anything unless I was fighting. A trophy. A warning.") + "");
                para(q("And then she got scared of her trophy. Because I never stopped looking at her.") + " She almost smiles. " + q("I wanted her to know that one day I would say it. You gave me that day."));
                break;
            case 32:
                out("You ask how Zheng Shi ended up with five gangs.");
                para(q("With the fleet, Vanika could take the station. The old mining company was weak, the guards were bought. She came in hard, made herself queen of the Ops Deck and called her crew the Jumpers.") + "");
                para(q("But eleven ships is not enough to hold a station like this. The others came: the ones who had smaller crews, who wanted a safe port, who wanted Vanika’s protection or wanted to steal it. She cut deals. She married them to her with credits and slaves and favors. Five gangs, one station, all of it standing on a mutiny.") + "");
                para(q("So you could say this whole place is my fault.") + " She looks around the armory, at the station beyond it. " + q("I picked the crew that built it."));
                break;
            case 64:
                // Zheng Shi Rematch: once Vanika is collared, let go or freed, tell that instead.
                var zrNow = null;
                try { zrNow = window.tnZhengRematch && typeof window.tnZhengRematch.vanikaNow === "function" ? window.tnZhengRematch.vanikaNow() : null; } catch (e) { zrNow = null; }
                if (zrNow && zrNow.length) { out(zrNow[0]); zrNow.slice(1).forEach(function (t) { para(t); }); break; }
                out("You ask what happens with Vanika now.");
                para(q("Nothing.") + " She sees your surprise. " + q("I’m not going to kill her. I could have, a hundred times. A dead Vanika is a martyr. A scared Vanika is a lesson.") + "");
                para(q("Every Jumper saw her freeze. Every Jumper heard what she did. Now she sleeps with her back to the wall, and her lieutenants wonder if she’d do it to them too. That’s worse than a blade. That lasts.") + "");
                para("There’s satisfaction in her rough voice, cold and deep. She’s waited a long time for this.");
                break;
            case 128:
                out("You ask about what Vanika did to her body: the cock she didn’t want, her cum, and the way she only feels anything in a fight.");
                para("Sophora’s ears go back. It’s the most vulnerable you’ve ever seen her. " + q("Gene mods and a nanite suite, done in the middle of the night while I couldn’t fight back. The cock I can live with. I’ve learned how to use it.") + " A short, harsh breath through her nose. " + q("The rest, I hate. My seed hooks anyone who swallows it. And nothing reaches me, no touch, no kiss, nothing, unless there’s blood in the air first."));
                para("You ask whether a doctor could undo it. The same kind of work that gave her back her voice.");
                para(q("Maybe.") + " She considers. " + q("Vanika used her own crew as the template. Every Jumper on this deck has the same mods as me, without the cruelty. If a doctor had a clean sample from one of them, they might see what she changed, and change it back.") + "");
                para("She means their cum, you realize. A normal Jumper’s load, caught and kept clean. A Bubble Buddy would do it, if you could get one of the bored Jumpers who prowl the mines to cooperate after a fight. Then " + docName() + " could do the rest.");
                if (ldcCollared()) para(q("Or ask your pet.") + " Her lip curls. " + q("L.D.C. got Vanika’s suite like the rest of us, back when she still liked him. Whatever else he is, his load would do. Make him fill it. He owes me."));
                para(q("Only if you want. It’s my body.") + " She pauses. " + q("But I wouldn’t say no."));
                break;
        }
        talkMenu();
    }
    function recruit() {
        sophScene();
        out("You tell her she doesn’t have to stay here. Your ship has room, and you could use someone who fights like she does. No chains, no trophies. A crewmate.");
        para("Sophora stares at you. Then she laughs, a hoarse bark that turns into a cough. " + q("You’re asking a pirate who tried to kill you a dozen times to sleep down the hall.") + "");
        para("You tell her you know.");
        para("She stands, slides the foil into its sheath and holsters the pistol. Standing, she has to look down at you. " + q("I fight. I don’t take orders I don’t like. And when I need to fight, you fight me. Not anyone else on your crew. You."));
        para("That seems fair, you tell her. She holds out her hand. Her grip is like a vise.");
        para(q("Then I’m yours, captain.") + " The word sounds strange in her mouth, like she’s trying it on from the other side for the first time in years.");
        if (shipFull()) {
            para("Your ship is full right now, though. She shrugs. " + q("I’ll be here. Come get me when you have a bunk."));
            F().TN_SOPH_CREW = 2;
        } else {
            para("<b>Sophora has joined your crew!</b>");
            F().TN_SOPH_CREW = 1;
        }
        next(window.mainGameMenu);
    }
    function crewInHq() {
        sophScene();
        out("Sophora looks up from her whetstone. " + q("Captain.") + "");
        window.clearMenu();
        if (shipFull()) window.addDisabledButton(0, "Come Aboard", "Come Aboard", "Your ship is full.");
        else window.addButton(0, "Come Aboard", function () {
            sophScene();
            F().TN_SOPH_CREW = 1;
            out("She’s packed before you finish asking. " + q("Good. This place stinks of Vanika.") + "");
            para("<b>Sophora is back aboard your ship.</b>");
            next(window.mainGameMenu);
        });
        window.addButton(1, "Talk", function () { sophScene(); out("She sets the whetstone aside."); talkMenu(); });
        window.addButton(14, "Back", hqMenu);
    }

    // ---------------------------------------------------------------------------
    // Crew
    // ---------------------------------------------------------------------------
    function crewCount() { return aboard() ? 1 : 0; }
    function crewBlurb(slot) {
        if (!aboard()) return "";
        window.addButton(slot, "Sophora", crewApproach);
        return "\n\n" + pick([
            "Sophora has turned the cargo hold into a training floor. You can hear her blade hiss through the air from anywhere on the ship.",
            "Sophora’s door is open a crack. She’s sitting on her bunk, cleaning her pistol, and talking under her breath just to hear her own voice.",
            "Sophora is in the galley, eating standing up, back to the wall, watching the door."]);
    }
    function crewApproach() {
        sophScene();
        out(pick([
            "Sophora straightens when you walk up, then catches herself and leans back against the bulkhead. " + q("Captain."),
            "She looks up from her whetstone. " + q("Steele. Need something, or need a fight?"),
            q("You again.") + " She almost sounds pleased."]));
        crewMenu();
    }
    function crewMenu() {
        window.clearMenu();
        window.addButton(0, "Talk", function () { sophScene(); out("Sophora gives you her attention."); talkMenu(); });
        window.addButton(1, "Spar", spar, "Spar", "Give her the fight she needs.");
        sexButtons(2);
        window.addButton(4, "Appearance", function () { window.clearOutput(); appearance(); next(crewMenu); });
        window.addButton(10, "Send Away", sendAway, "Send Away", "Send her back to the Jumper HQ on Zheng Shi. She’ll wait there.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function sendAway() {
        sophScene();
        out("You tell Sophora you need her bunk for a while. She takes it better than you expected.");
        para(q("Fine. I’ll be on the Ops Deck. Vanika can sweat a little more.") + "");
        F().TN_SOPH_CREW = 2;
        next(window.mainGameMenu);
    }
    function appearance() {
        P(function () { window.showBust(sophBust()); window.showName("Sophora"); });
        out("Sophora is a six-foot-two laquine with tar-black fur, long lop ears and short, unkempt black hair. Her eyes are a deep, dark pink that glows like lit coals when she’s angry, which is often. A thick scar runs from below her left ear to the hollow of her throat; " + (healed() ? "it’s pinker now, where the nanites rebuilt what was cut, and her voice comes out low and rough as a rasp on stone." : "it took her voice years ago.") + "");
        para("She wears an inky black bodysuit of non-Newtonian fabric, the same Jumper make as the rest of the gang but with no name stenciled on it. It hardens under impact and clings to everything else: long muscled legs, broad hips, a firm rear and a chest that could stop a door. Her hands are scarred and calloused from a lifetime of holding weapons.");
        para("At her hip she carries a Reaper ‘M-7 Cryonic Wraith Foil’, a cryo-sword that frosts the air around its edge, and a Nova Securities T-57 auto-pistol she calls “Snowstorm.”");
        para("Between her legs, the suit outlines the long laquine cock Vanika gave her and a pussy beneath it. " +
            (curedArousal() ? "Since her cure, she can be coaxed into the mood without a fight, though she still prefers one." : "She can’t get aroused at all unless she’s fought recently.") + " " +
            (curedCum() ? "Her cum is ordinary now, no longer the addictive drug Vanika made it." : "Her cum is still the addictive drug Vanika made it, and she’s careful where it goes."));
        if (curedArousal() || curedCum()) para("<i>" + docName() + " undid " + (curedArousal() && curedCum() ? "both of Vanika’s changes" : curedArousal() ? "her combat-only arousal" : "her addictive cum") + ".</i>");
    }

    function spar() {
        sophScene();
        var pc = PC();
        var mine = num(P(function () { return pc.physique() + pc.reflexes(); }, 20));
        var hers = 2 * num(P(function () { return soph().physique(); }, 50));
        var win = Math.random() * (mine + hers) > hers * 0.85;
        out("You clear the hold and square off. Sophora strips her pistol and holster and sets them aside, keeping only a practice baton. Her ears go up and her eyes light the moment you raise your fists.");
        para(win ?
            "It’s a brutal half hour. She comes at you like she means it, because she does, and you answer in kind. In the end you catch her overextending, sweep her legs and pin her to the deck plating. She’s breathing hard, grinning, her eyes burning bright pink." :
            "It’s a brutal half hour, and she wins it. She takes everything you throw, gives it back double, and ends it with you flat on your back and her baton across your throat. She’s breathing hard, grinning, eyes burning bright pink.");
        para(q("Good,") + " she rasps. " + q("Again tomorrow.") + "");
        if (!curedArousal()) para("She doesn’t let you up right away. The heat coming off her has changed, and the suit is straining between her legs. For her, this is the only way it happens.");
        F().TN_SOPH_SPAR_TS = now();
        P(function () { window.processTime(30); });
        P(function () { pc.changeLust(15); });
        window.clearMenu();
        sexButtons(0);
        window.addButton(14, "Back", crewMenu);
    }
    function sexReady() { return curedArousal() || sparredRecently(); }
    function sexButtons(slot) {
        var pc = PC();
        var why = !sexReady() ? "She can’t get aroused without a fight first. Spar with her." : "";
        var hasCock = P(function () { return pc.hasCock(); }, false);
        var lustOk = num(P(function () { return pc.lust(); }, 50)) >= 33;
        if (why) window.addDisabledButton(slot, "Ride Her", "Ride Her", why);
        else if (!hasCock) window.addDisabledButton(slot, "Ride Her", "Ride Her", "You need a cock.");
        else if (!lustOk) window.addDisabledButton(slot, "Ride Her", "Ride Her", "You aren’t aroused enough.");
        else window.addButton(slot, "Ride Her", rideHer, "Ride Her", "She wants a dick, not to use hers. Give her yours.");
        if (why) window.addDisabledButton(slot + 1, "Take Me", "Take Me", why);
        else if (!curedCum()) window.addDisabledButton(slot + 1, "Take Me", "Take Me", "She won’t put her cock in anyone she wants to keep while her cum is still Vanika’s drug.");
        else if (!lustOk) window.addDisabledButton(slot + 1, "Take Me", "Take Me", "You aren’t aroused enough.");
        else window.addButton(slot + 1, "Take Me", takeMe, "Take Me", "Let her use the cock Vanika gave her. On you.");
    }

    // ---------------------------------------------------------------------------
    // Sex (both need a recent spar until her arousal is cured)
    // ---------------------------------------------------------------------------
    function sexDone(mins) {
        F().TN_SOPH_SEX = num(F().TN_SOPH_SEX) + 1;
        P(function () { window.processTime(mins); });
        P(function () { PC().orgasm(); });
        if (!curedArousal()) F().TN_SOPH_SPAR_TS = undefined;
        next(window.mainGameMenu);
    }
    function rideHer() {
        sophScene();
        var pc = PC();
        var x = num(P(function () { return pc.cockThatFits(soph().vaginalCapacity(0)); }, 0));
        if (x < 0) x = P(function () { return pc.biggestCockIndex(); }, 0);
        var fresh = !curedArousal();
        var cured = curedCum();
        var taur = P(function () { return pc.isTaur(); }, false);
        var T = [];
        T.push((fresh ? "The fight is still on her when you reach for her. Sophora’s breath comes hard and fast, and she grabs your wrist before you can touch the seal of her suit." : "You find her in her quarters and tell her what you want. She looks you up and down, slow, and stands.") +
            " " + q("You want me?") + " she rasps. " + q("Then you take what I give you, captain. Lie down."));
        T.push((taur ? "You fold your legs under you and settle onto your side on the deck plating, your lower body stretched out long across the floor." : "You lie down on the deck plating.") + " She peels the inky suit down to her waist, then off entirely, and stands over you naked: six-foot-two of tar-black fur and hard muscle, scars laid over scars, her heavy chest rising and falling. Her laquine cock is already half-hard and swaying, but she ignores it completely, as though it belonged to someone else. Below it, her pussy is swollen and glistening.");
        T.push("For a moment she just looks at you, and you can see her deciding where to start. Her ears are up and forward, the way they go when she’s sizing up a fight. " + (fresh ? "The adrenaline hasn’t left her; her fingers flex and curl at her sides, and a faint tremor runs through her thighs." : "There’s no fight in her today, only want, and somehow that makes her look even more dangerous.") + " Then she kneels, slow and deliberate, and runs one calloused palm up the length of your body from " + (taur ? "your flank" : "your belly") + " to your throat. She leaves it there a moment, a light, warm pressure, before she lets go.");
        T.push("She drops astride your hips and takes your [pc.cock " + x + "] in one calloused hand, squeezing until it throbs. " + q("This,") + " she growls, almost to herself, " + q("is what I wanted. Not the thing she stuck on me.") + " She strokes you twice, rough and unhurried, watching your face the whole time as if she’s memorizing what it does. Then she lines you up against her slick lips and holds you there, letting you feel how hot and wet she is.");
        T.push("She sinks down onto you in one long, slow push, her eyes half-lidding as she takes every inch. Her breath leaves her in a low, ragged sound that might be the start of a word. She doesn’t move at first; she sits there with you buried inside her, her walls fluttering and squeezing as she gets used to the stretch. When she opens her eyes again they’re bright and hungry.");
        P(function () { soph().cuntChange(0, pc.cockVolume(x), false, false); });
        T.push("She rides you like she fights. There’s no gentleness in it and no hesitation; she sets a punishing rhythm with her hands braced on your [pc.chest], driving her hips down hard enough that the deck rattles. Her inner walls clamp and ripple around you, and her rough voice, so new to her, comes out in short, bitten-off grunts. Every so often she says your name like she’s testing the shape of it.");
        T.push(cured ?
            "Her cock bounces against your stomach with every stroke, leaking a slow string of pre onto your [pc.skinFurScales]. She doesn’t try to keep it off you anymore. When you reach for it she lets you, and the groan she makes is the loudest sound you’ve heard from her yet. You stroke her in time with her hips, and she rides you harder for it." :
            "Her cock slaps against your belly with every stroke, leaking. She catches it in her fist and pins it against her own stomach, angling it away from your face with grim focus. " + q("Not you,") + " she says between thrusts. " + q("Never you. You’re not getting hooked on her poison.") + " Even so, she doesn’t slow down; she just holds herself out of the way and rides you harder.");
        T.push("She changes the angle without warning, leaning back with one hand planted on your " + (taur ? "flank" : "thigh") + " so that every drop of her hips drags your [pc.cockHead " + x + "] along the spot that makes her shudder. She finds it, loses it, finds it again, and bares her teeth when she does. Her tail flicks hard against you with every bounce. Sweat darkens the fur along her ribs and the slope of her chest, and the room fills with the wet sound of her taking you over and over.");
        T.push("The pace climbs. Her eyes burn bright pink, the same as they do in a fight, and her teeth bare in something halfway between a snarl and a grin. She grabs your [pc.hair] and pulls your head up to meet hers, her forehead pressed to yours, breath hot, hips slamming. " + q("Now,") + " she orders. " + q("Give it to me now."));
        T.push("You do. You buck up into her with a cry and spill your [pc.cum] deep inside her, and she comes with you, clamping down so hard you see stars. Her cock erupts against her stomach " + (cured ? "and across yours, hot and thick" : "and into her own cupped hand, and she holds it there carefully, refusing to let a drop of it reach you") + ". Her whole body shakes, and for a few seconds the hard lines of her face go slack. She grinds down on you through every pulse, milking you dry before she finally stills.");
        T.push("Afterwards she stays on you, heavy and warm, catching her breath. " + (cured ? "Her seed is drying in your fur and hers alike, and she doesn’t seem to care. " : "She wipes her hand clean on her discarded suit with clinical care before she does anything else. ") + "Her heart thumps hard against your chest, slowing a little with every beat. Then she rolls off and lies beside you on the cold deck, staring up at the ceiling.");
        T.push(q("Better than a fight,") + " she rasps at last. A pause. " + q("Almost.") + " One corner of her mouth twitches, which for Sophora is practically a laugh. She doesn’t get up for a long while, and neither do you.");
        window.output(T.join("\n\n"));
        P(function () { soph().loadInCunt(pc, 0); });
        sexDone(45);
    }
    function takeMe() {
        sophScene();
        var pc = PC();
        var useVag = P(function () { return pc.hasVagina(); }, false);
        var hole = useVag ? "[pc.vagina]" : "[pc.asshole]";
        var taur = P(function () { return pc.isTaur(); }, false);
        var T = [];
        T.push((curedArousal() ? "You tell Sophora you want her to use what Vanika gave her. On you. She goes very still." : "The fight’s still burning in her when you tell her what you want: her cock, in you. She goes very still.") + " " + q("You’re sure.") + " It isn’t really a question.");
        T.push("You tell her you’re sure. The cure took the poison out of it; it’s just a cock now, and it’s hers. Something complicated crosses her face, there and gone, and then she’s on you. " + (taur ? "She strips you with quick, rough efficiency and backs you up against her bunk, one big hand flat on your lower back holding you in place." : "She strips you with quick, rough efficiency and bends you over the edge of her bunk, one big hand flat between your shoulder blades holding you down."));
        T.push("She peels her suit away and you feel the heat of her against your [pc.butt]: the long laquine shaft, thick and hard and heavy, sliding along you. " + q("I never used it,") + " she says quietly behind you. " + q("Not once. Not on anyone. I wouldn’t give her the satisfaction."));
        T.push("The tip presses against your " + hole + ". " + q("This is mine now.") + " She doesn’t push in yet. She rubs the flat, flared head of her cock up and down against you, slow, spreading her pre until you’re slick with it.");
        T.push("Her breathing is louder than you’ve ever heard it, and her fingers dig into your hip hard enough to bruise. " + q("Tell me to stop,") + " she rasps, " + q("and I stop.") + " Her cock twitches against you while she waits. You tell her not to stop, and you feel her shudder against your back.");
        T.push("She pushes in slow, slower than anything you’ve ever seen her do, until she’s buried to the hilt and you can feel her heartbeat through it. The stretch is deep and full, and her flare catches and spreads you as it sinks home. She holds there, panting, her forehead resting between your shoulders. For a long moment neither of you moves.");
        P(function () { if (useVag) pc.cuntChange(0, soph().cockVolume(0)); else pc.buttChange(soph().cockVolume(0)); });
        T.push("Then her grip tightens on your hip and the slowness is over. She fucks you with long, hard, deliberate strokes, her free hand fisted in your [pc.hair], growling low with every thrust. Each one drags her flare back almost all the way out before she drives it home again. The bunk creaks and knocks against the bulkhead in time with her.");
        T.push("She learns fast. She learns you: what makes you gasp, what makes your [pc.legOrLegs] tremble, which angle makes you cry out loud enough that half the ship must hear. She does that one over and over, her rough voice muttering in your ear in a language you don’t know, old and northern and harsh, until you’re pushing back onto her and begging. Every time you tighten around her, she answers with a harder thrust.");
        T.push("She hauls you up by the hair until your back is flush against her chest, one arm locked around your middle, and keeps going. Her teeth close on the back of your neck, not biting, just holding. " + (pc.hasCock() ? "Your [pc.cocks] " + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "bounce and drip" : "bounces and drips") + " with every thrust, untouched, and she doesn’t let you reach for " + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "them" : "it") + "." : useVag ? "Your [pc.vagina] clenches and drips around her with every thrust, and the wet sound of it fills the cabin." : "Every thrust rocks you forward into her arm and drags a moan out of you.") + " Her pace turns ragged and short.");
        T.push("When she comes, she comes hard. She drives in deep and holds there with a hoarse shout, her cock pulsing as she pours herself into you, and you feel every hot rope of it fill you. " + (pc.hasCock() ? "It tips you over too; your [pc.cocks] " + (P(function () { return pc.cockTotal(); }, 1) > 1 ? "spill" : "spills") + " onto her sheets. " : "It tips you over too, and you clench around her with a cry as your climax rolls through you. ") + "It keeps going for a long time. The rest of you doesn’t mind at all.");
        T.push("She stays buried in you until the last twitch fades, her arm still locked around you, her breath hot and ragged on your neck. When she finally eases out, a warm trickle follows her. She touches it, almost curious, then wipes her fingers on the sheets. She’s still breathing hard.");
        T.push("Afterwards she pulls you down onto the bunk with her and holds on, her chin on your shoulder, breathing slow. You wait for the first flicker of need for her seed, out of habit and fear. It never comes. It’s just warmth, and the heavy, satisfied ache she left behind.");
        T.push(q("Clean,") + " she murmurs, almost wondering. " + q("Nobody’s getting hooked on me ever again.") + " Her arm tightens around you once, hard, and then relaxes. She’s asleep a minute later. You stay a while.");
        window.output(T.join("\n\n"));
        P(function () { if (useVag) pc.loadInCunt(soph(), 0); else pc.loadInAss(soph()); });
        sexDone(60);
    }

    // ---------------------------------------------------------------------------
    // The optional cure: a normal Jumper's load in a Bubble Buddy, taken to the same doctor
    // ---------------------------------------------------------------------------
    function bubbles() { return num(P(function () { return PC().inventory.numberOfItemByClass("BubbleBuddy"); }, 0)); }
    function useBubble() { P(function () { PC().inventory.removeItemByClass("BubbleBuddy", 1); }); }
    function needSample() { return on() && !gameOff() && healed() && talked(128) && !F().TN_SOPH_SAMPLE && !(curedArousal() && curedCum()); }
    function onButton(slot, caption, fn) {
        // The combat menu adds Run (or Escape!) each turn; make sure this fight's own runAway is hooked.
        if ((slot === 14 || slot === 0) && (caption === "Run" || caption === "Escape!")) { P(hookRun); return null; }
        // Zheng Shi Rematch's pets menu (Foundry or ship) ends with Leave or Back at 14, after Free Them at 6.
        if (slot === 14 && (caption === "Leave" || caption === "Back") && needSample() && ldcCollared() && petsMenuShown()) { Promise.resolve().then(ldcBubbleButton); return null; }
        if (slot !== 9 || caption !== "Blow Her" || !needSample()) return null;
        // Only after beating a bored Jumper (other mods may wrap the button's function).
        var jumper = fn === window.blowZatJumpah || P(function () { return fn.__tnOriginal === window.blowZatJumpah; }, false) ||
            P(function () { return window.CombatManager.combatContainer.hasEnemyOfClass("JumperBored"); }, false) ||
            P(function () { return String(fn).indexOf("blowZatJumpah") >= 0; }, false);
        if (!jumper) return null;
        // The game finishes building its menu after this hook returns, so add ours right after.
        Promise.resolve().then(function () {
            if (P(function () { return window.hasButton("Bubble Her"); }, false)) return;
            var slot = bubbleSlot();
            if (slot < 0) { dbg("no free slot for Bubble Her"); return; }
            if (bubbles() > 0) window.addButton(slot, "Bubble Her", bubbleHer, "Bubble Her", "Catch her load in a Bubble Buddy for Sophora’s cure.");
            else window.addDisabledButton(slot, "Bubble Her", "Bubble Her", "You need a Bubble Buddy to collect her load.");
        });
        return null;
    }
    // Bubble Her goes in the first free slot from 10 on, and always after other mods' victory
    // buttons there (Wild Double Dick's Double Dick), so it never lands on one of them.
    function bubbleSlot() {
        var from = 10;
        for (var i = 10; i <= 13; i++) if (P(function () { return window.hasButton(i); }, false)) from = i + 1;
        return from <= 13 ? freeSlot(from, 13) : freeSlot(10, 13);
    }
    function bubbleHer() {
        window.clearOutput();
        P(function () { window.showBoredJumper(true); });
        P(function () { window.showName("Bored\nJumper"); });
        var T = [];
        T.push("You pull a Bubble Buddy out of your pack. The defeated Jumper eyes the wobbling purple toy, then you, then the toy again. It jiggles in your hand under the tunnel lights, glossy and faintly ridiculous. Her nose twitches as she tries to work out what kind of trouble she’s in.");
        T.push(q("Uh. What’s that for, babe?") + " She’s sprawled on the deck in her orange suit, too worn out to run, ears flopped. Her dart-gun lies out of reach where it fell. You tell her it’s for her, and that this one’s a favor.");
        T.push("She snorts and looks you over, then the toy again. " + q("Kinky. Fine. Not like I got anywhere to be.") + " She lets her head thunk back against the bulkhead and lets her knees fall open.");
        T.push("You kneel beside her and peel the crotch of her latex suit open. It comes apart with a sticky rasp, and warm, musky air spills out with it. Her laquine cock is already stiffening, the same Vanika-standard model every Jumper on the deck carries, without whatever the Shock Hopper did to Sophora on top. She watches you look at it and grins, not the least bit shy.");
        T.push("You slick the Bubble Buddy’s opening with its own lube, working it around until the rim glistens. Then you line it up with her flat, blunt tip and press down. The toy resists for a second before it swallows her crown with a soft, wet squelch. You slide it slowly down over the rest of her length until the gelatinous sleeve is snug against her base.");
        T.push("She hisses through her teeth. The toy is snug and slick and sucks at her like a mouth, and her hips buck up into it on reflex. " + q("Okay,") + " she breathes, " + q("okay, that’s a lot.") + " You give her a second to get used to it, then start to move.");
        T.push("You work it up and down, slow at first, then faster, the gelatinous sleeve squelching wetly with every stroke while she squirms and pants on the deck plating. Through the clear purple you can see her cock throb and swell inside it. Her flare starts to spread against the toy’s walls, stretching them thin. Each time you draw it up to her tip, the suction pulls a long, shaky whine out of her.");
        T.push(q("Oh fuck, that’s... okay, that’s a good toy.") + " Her head falls back against the bulkhead. She grabs a fistful of her own suit and grinds up into your hand, panting, her pink nose twitching. You keep the rhythm steady and twist on the downstroke, and her ears shoot straight up.");
        T.push("You find what she likes and give her more of it. A squeeze at the base, a slow pull to the tip, a quick twist as you come back down; she gasps at every part of it. Her thighs start to shake and her heels scrape against the floor. " + q("Babe,") + " she pants, " + q("babe, I’m gonna, I’m...") + " She never finishes the sentence.");
        T.push("She doesn’t last long. With a strangled squeak she arches off the floor and unloads into the bubble, pulse after pulse, filling the clear reservoir at its end with thick, pearly cum. Her whole body jerks with each one, and the toy bulges heavier in your hand. You hold it in place until she’s done twitching, then carefully ease it off and twist the seal shut.");
        T.push("The Jumper lies there catching her breath, grinning up at you, her suit still gaping and her cock softening against her thigh. She doesn’t bother to cover up. " + q("Whatever you’re doin’ with that...") + " she says, waving a lazy hand at the sealed bubble, " + q("don’t tell me.") + " Then she lets her head fall back and laughs at the ceiling.");
        T.push("<b>You have a sealed sample of an ordinary Jumper’s cum. Take it to " + docName() + " with Sophora aboard.</b>");
        window.output(T.join("\n\n"));
        useBubble();
        F().TN_SOPH_SAMPLE = 1;
        P(function () { PC().changeLust(10); });
        window.clearMenu();
        window.addButton(0, "Next", function () { endCombat(true); });
    }

    // ---------------------------------------------------------------------------
    // The same sample from collared L.D.C. (Zheng Shi Rematch), Nest's ask: no fight needed.
    // "Bubble L.D.C." in the pets' menu, in the Foundry or on the ship, while the sample is still
    // needed. Uses one Bubble Buddy; the doctor's cure still costs the same. TN_SOPH_SAMPLE = 2.
    // ---------------------------------------------------------------------------
    function zr() { return window.tnZhengRematch && window.tnZhengRematch.pets ? window.tnZhengRematch.pets : null; }
    function petsMenuShown() {
        var d = P(function () { return window.getButtonData(6); }, null);
        return !!(d && (d.title === "Free Them" || d.caption === "Free Them"));
    }
    function ldcCollared() { return !!P(function () { return zr().collared(); }, false); }
    function petsAboard() { return !!P(function () { return zr().aboard(); }, false); }
    function ldcBubbleButton() {
        if (!needSample() || !ldcCollared()) return;
        if (P(function () { return window.hasButton("Bubble L.D.C."); }, false)) return;
        var slot = freeSlot(9, 13);
        if (slot < 0) { dbg("no free slot for Bubble L.D.C."); return; }
        if (bubbles() > 0) window.addButton(slot, "Bubble L.D.C.", bubbleLdc, "Bubble L.D.C.", "Fill a Bubble Buddy with your laquine’s load for Sophora’s cure. He’s a Jumper too.");
        else window.addDisabledButton(slot, "Bubble L.D.C.", "Bubble L.D.C.", "You need a Bubble Buddy to collect his load.");
    }
    function bubbleLdc() {
        window.clearOutput(); window.clearMenu();
        P(function () { zr().bust("ldc"); });
        P(function () { window.showName("L.D.C."); });
        P(function () { window.author("Claude for Neston"); });
        var pc = PC();
        var ship = petsAboard();
        var sophHere = ship && aboard();
        var stewing = F().TN_ZR_STEWING === 1;
        var nice = P(function () { return pc.isNice(); }, false), misch = P(function () { return pc.isMischievous(); }, false);
        function byPers(k, m, h) { return nice ? k : misch ? m : h; }
        var taur = P(function () { return pc.isTaur(); }, false), naga = P(function () { return pc.isNaga(); }, false);
        var cock = P(function () { return pc.hasCock(); }, false), vag = P(function () { return pc.hasVagina(); }, false);
        var T = [];
        T.push(ship
            ? "You find L.D.C. on his bunk in the crew quarters, lying on his back with his boots up on the wall, juggling three of his gold ear rings and dropping one every other pass. The Forgehound is asleep on the floor beside the bunk, one arm over his eyes. L.D.C. doesn’t stop when you come in; he just rolls his head on the pillow to look at you upside down and grins. " + q("Hey, babe.")
            : "L.D.C. and the Forgehound are in their corner of the Foundry, playing cards on the crate by the cracked cauldron. L.D.C. is cheating, badly, and the Forgehound is pretending not to notice. The Forgehound looks up when you come in and rumbles a greeting. L.D.C. uses the distraction to swap a card out of his sleeve, and grins at you like you’re in on it.");
        T.push("You hold up the Bubble Buddy. It wobbles in your hand, purple and gelatinous, its clear reservoir catching the light. L.D.C. looks at it, then at you, and his ears tip slowly forward. " + q("Babe,") + " he says, " + q("I seen a lot of toys on this station. I sold half of ’em. What’s that one for?"));
        T.push(byPers(
            "You tell him the truth: it’s for Sophora. A doctor can undo what Vanika did to her, but needs a clean load from someone with the same Jumper mods, and he’s got them. L.D.C.’s ears drop flat. " + q("Sophora. The one I used to boss around.") + "\n\nHe swallows. " + q("She, uh... she knows it’s mine she’s gettin’ fixed with?") + " You tell him she will. He touches his collar and lets out a long breath. " + q("Guess I owe her one. Maybe a couple hundred."),
            "You tell him it’s for science. Very important science. Galaxy-saving science. He squints at you. " + q("That’s the face you make before somethin’ dumb, babe.") + "\n\nSo you tell him the rest: Sophora’s cure, Vanika’s template, his load. His ears drop flat for a second at Sophora’s name, then come back up. " + q("Okay. Okay, that’s actually kinda sweet. Still dumb. But sweet."),
            "You tell him what it’s for in one sentence, and that you didn’t come down here to ask. The collar at his throat pulses blue before he can even think about arguing. " + q("Yes, babe,") + " he says, and then, quieter, when he catches the word Sophora: " + q("...She’s gonna know it’s mine, huh. Great. Love that for me.")));
        T.push((ship ? "He swings his boots down off the wall" : "He folds his hand, which earns him a grunt from the Forgehound, who had been losing") + " and peels his suit open the rest of the way. It never was zipped more than halfway. Underneath, his lean black-furred body is all wiry muscle and gold, chains at his throat above the collar, rings glinting in his long ears, and his long black horsecock is already stirring against his thigh. " + (stewing ? "He’s still stewing from last time, and it shows: he’s hard before you even touch him, flare already swelling, a bead of pre at the tip." : "It takes only a few lazy strokes of your hand to have it standing up, thick and veined, the flare at its end starting to swell."));
        T.push("You slick the Bubble Buddy’s opening with its own lube and fit it over his crown. It takes some coaxing. His flare is wider than the bored Jumpers’ ever were, and the toy has to stretch around it with a soft wet sound before it slides down his shaft. You ease it down inch by inch until the sleeve hugs him all the way to the root.\n\nL.D.C. hisses through his teeth and grabs " + (ship ? "the edge of his bunk" : "the lip of the crate") + ". " + q("Oh, fuck me, that’s cold. That’s... okay, no, it’s warmin’ up. It’s warmin’ up real nice."));
        T.push(byPers(
            "You start slow, long gentle strokes from root to tip, and ask whether that’s good. He nods so hard his ear rings jingle. " + q("Real good, babe. Real good. You can... yeah. Just like that."),
            "You start slow, then speed up, then slow right down again just as his hips start chasing it, and he whines at you. " + q("Babe. Babe, that’s mean.") + " You do it again. He laughs, breathless, and lets you.",
            "You set a firm, steady pace and keep it there, and when his hips try to set their own, you squeeze until they stop. He gets the message. He lies still and lets you work him, panting, his cock throbbing inside the toy. You don’t let up for a second."));
        T.push("The Bubble Buddy squelches on every stroke, sucking at him like a mouth, the gelatinous sleeve bulging around the shape of his flare each time you draw it up. The toy’s rim drags over the ridges of his shaft each time, and he twitches when it does. " + (taur ? "You have to stand over him sideways, one foreleg planted beside his hip, to get the angle right, and he wraps an arm around it to hold on. " : naga ? "You coil around his legs to keep his hips still and let your tail do some of the holding. " : "") + "His thighs tremble. His long ears have flopped back over the " + (ship ? "pillow" : "edge of his bedroll") + ", and every so often he says your name, or something close to it, like he’s forgotten the rest of the words he knows.");
        T.push(sophHere
            ? "A shadow falls across the doorway. Sophora is leaning on the frame with her arms folded, looking at the toy, at L.D.C., and at you, in that order. L.D.C. goes rigid. " + q("Uh. Hi.") + " Sophora says nothing for a long moment.\n\nThen: " + q("Don’t stop on my account.") + " Her rough voice is perfectly flat. " + q("I need it more than he does.") + " She stays where she is, watching, and L.D.C. very carefully looks anywhere else."
            : ship
                ? "The Forgehound wakes up halfway through, lifts the arm off his eyes, takes in the scene, and puts the arm back. " + q("Wake me for the next one,") + " he rumbles. L.D.C. tries to answer him and only manages a squeak. You keep stroking the whole time, and the tips of L.D.C.’s ears go hot pink."
                : "The Forgehound has given up on the cards. He sits back on his haunches and watches, tail lashing slowly against the floor, and when L.D.C. catches his eye the laquine grins at him, already wrecked. " + q("Don’t look at me like that, big guy. It’s for a good cause."));
        T.push((cock && vag ? "Your own [pc.cocks] and [pc.vagina 0] ache in sympathy, and you have to remind yourself this load isn’t for you."
            : cock ? "Your own [pc.cocks] strains, hard and ignored, and you have to remind yourself this load isn’t for you."
            : vag ? "Your [pc.vagina 0] is slick and aching by now, and you have to remind yourself this load isn’t for you."
            : "Watching him come apart under your hand does more for you than you expected, and you have to remind yourself this load isn’t for you.") + " You keep your free hand where it is. Your pulse is loud in your ears. L.D.C. notices anyway, and grins at you through his panting.");
        T.push("His flare blooms inside the toy, swelling until the sleeve is stretched thin and pale around it, and his breathing goes ragged. " + q("Babe,") + " he gasps. " + q("Babe, can I? Please?") + "\n\nHe asks. He actually asks. After everything, that’s new. " + byPers("You tell him yes.", "You make him wait for three more strokes, just to hear him beg, and then tell him yes.", "You tell him to hold it. He shakes. Then you tell him yes."));
        T.push("He comes with a long, broken groan that seems to start in his toes. His whole body goes taut, then loose, then taut again. His cock pulses in your grip, and thick laquine seed floods the Bubble Buddy’s reservoir, pulse after heavy pulse, filling the clear bulb at its end and then stretching it, round and full and pearly white. You pinch the sleeve shut just below his flare before any of it can spill back down, and hold it there until he’s done twitching" + (stewing ? ", which takes a long time; whatever he’s been saving up all goes in" : "") + ".");
        T.push("Easing the toy off his flare takes as much care as getting it on. When it finally comes free with a wet pop, you twist the seal shut and hold it up to the light. It’s heavy, warm, and clean. Exactly what " + docName() + " asked for.");
        T.push(sophHere
            ? "Sophora pushes off the doorframe. She looks at the sealed bubble for a long moment, then at L.D.C., sprawled and panting. " + q("Thank you,") + " she rasps, and it isn’t clear which of you she means. L.D.C. stares at the empty doorway after she’s gone. " + q("Did she just... babe, did Sophora just thank me?")
            : "L.D.C. lies there in a happy heap, ears splayed, chest heaving. " + q("Tell her,") + " he says to the ceiling, " + q("tell Sophora it was a pleasure. No. Don’t tell her that. Tell her I said sorry. For the bossin’.") + "\n\nHe thinks about it. " + q("And that it was a pleasure.") + " His eyes slide shut, a lazy grin still on his muzzle. He’s snoring before you’ve even stood up.");
        T.push("<b>You have a sealed sample of a Jumper’s cum, from L.D.C. Take it to " + docName() + " with Sophora aboard.</b>");
        window.output(T.join("\n\n"));
        useBubble();
        F().TN_SOPH_SAMPLE = 2;
        P(function () { window.processTime(25); });
        P(function () { pc.changeLust(10); });
        window.clearMenu();
        window.addButton(0, "Next", function () {
            var back = P(function () { return window.tnZhengRematch._test.petsMenu; }, null);
            if (typeof back === "function") P(function () { back("ldc"); }); else window.mainGameMenu();
        });
    }
    function docCure(k, back) {
        docScene(k);
        if (!F().TN_SOPH_SAMPLE) {
            out("You explain what Vanika did to Sophora: a cock she didn’t want, cum that hooks anyone who swallows it, and arousal that only comes in a fight.");
            para(docName(k) + " frowns. " + q("Undoing it is possible, but I’d need to see the original design. If the mods came from a template, a clean sample from someone with the same template would show me what she changed.") + "");
            para("That means an ordinary Jumper’s load, sealed and uncontaminated. A Bubble Buddy would keep it clean. You’ll have to get one of the bored Jumpers in Zheng Shi’s mines to fill it after you beat her." + (ldcCollared() ? " Or L.D.C.: he’s a Jumper too, and he already wears your collar." : ""));
            next(back);
            return;
        }
        if (!aboard()) {
            out(docName(k) + " takes the sample and nods. " + q("This will do. But I can’t treat a patient who isn’t here. Bring Sophora with you."));
            next(back);
            return;
        }
        out("You hand over the sealed Bubble Buddy. Sophora stands behind you with her arms folded, looking at everything in the room as though it might attack her.");
        if (F().TN_SOPH_SAMPLE === 2) para(docName(k) + " reads the label you scrawled on the seal and raises an eyebrow. " + q("A male sample. That’s fine. The sex changes sit on top of the same suite, and the suite is what I need to see."));
        para(docName(k) + " runs the sample, then runs a scan of Sophora, and spends a long time looking at the two side by side. " + q("Crude. Effective, but crude. Most of this is the same suite every Jumper carries. These two sequences are new: one rewires her arousal to her adrenal response, so nothing gets through without a fight. The other adds the dependency compound to her semen.") + "");
        para(q("I can strip either, or both. A nanite course, a few hours. " + CURE_COST + " credits.") + " " + (k === "ketria" ? "She" : "He") + " looks at Sophora, not at you. " + q("It’s your choice."));
        para("Sophora looks at you, then back at the doctor. " + q("You decide with me, captain. What do you think?"));
        window.clearMenu();
        var can = credits() >= CURE_COST, b = 0;
        var opts = [];
        if (!curedArousal() && !curedCum()) opts.push(["Both", "Remove both of Vanika’s changes.", function () { applyCure(k, back, true, true); }]);
        if (!curedArousal()) opts.push(["Arousal", "Let her feel things without a fight.", function () { applyCure(k, back, true, false); }]);
        if (!curedCum()) opts.push(["Her Cum", "Make her cum ordinary, no longer addictive.", function () { applyCure(k, back, false, true); }]);
        opts.forEach(function (o) {
            if (can) window.addButton(b++, o[0], o[2], o[0], o[1] + " " + CURE_COST + " credits.");
            else window.addDisabledButton(b++, o[0], o[0], "You need " + CURE_COST + " credits.");
        });
        window.addButton(14, "Not Now", function () { docScene(k); out("You tell " + docName(k) + " you’ll think about it. Sophora shrugs, a little too carelessly."); next(back); });
    }
    function applyCure(k, back, arousal, cum) {
        docScene(k);
        pay(CURE_COST);
        if (arousal) F().TN_SOPH_CURE_AROUSAL = 1;
        if (cum) F().TN_SOPH_CURE_CUM = 1;
        P(function () { window.processTime(180); });
        out("It takes three hours. Sophora sits through the injections with her jaw set and her eyes fixed on the wall, flinching only once.");
        if (arousal) para("When it’s done, she stands up, and you see it hit her a moment later: something in her face loosens. She looks at you, and her ears twitch, and the barest flush shows on the bare skin of her nose. No fight. No blood. Just you. " + q("...Oh,") + " she rasps, very quietly.");
        if (cum) para(docName(k) + " runs one last scan. " + q("The dependency compound is gone. Anyone who swallows her seed now will get nothing worse than a full belly.") + " Sophora lets out a long breath she seems to have been holding for years.");
        para("Out in the corridor she stops you with a hand on your shoulder. She doesn’t say thank you. She just squeezes once, hard, and lets go.");
        if (curedArousal() && curedCum()) para("<b>Everything Vanika did to Sophora’s body, except the cock she’s come to terms with, is undone.</b>");
        next(back);
    }

    // ---------------------------------------------------------------------------
    // Quest Helper: Sophora's questline on Codex > Log > Companions (and Next Steps, Search)
    // TN_QuestHelper_v3.2.js reads window.tnQuestHelper.addCompanion(entry); same shape as its
    // own companions. Nothing here changes the save. Turned off or killed: every step is skipped
    // and she only shows (in exact mode) as someone you haven't met.
    // ---------------------------------------------------------------------------
    function qhLive() { return on() && !gameOff(); }
    function hoursLeft() { return Math.max(0, Math.ceil((num(F().TN_SOPH_READY_TS) - now()) / 60)); }
    var QH_ENTRY = {
        id: "sophora",
        name: "Sophora",
        where: "Zheng Shi",
        recruit: "The voiceless black laquine who hunts you on Zhèng Shi. Give her voice back and she can join your crew (Sophora’s Voice).",
        met: function () { return qhLive() && (foughtHer() || step() > 0); },
        crew: function () { return qhLive() && recruited(); },
        steps: [
            { title: "Beat the Shock Hopper",
              done: function () { return !!F().SHOCK_HOPPER_DEFEATED; },
              skip: function () { return !qhLive(); },
              vague: "The Jumpers’ leader on Zhèng Shi has to fall before anything else here moves.",
              exact: "flags.SHOCK_HOPPER_DEFEATED (the game’s Vanika fight)." },
            { title: "Open the Operations Deck",
              done: function () { return F().ZHENG_OP_DECK !== undefined; },
              skip: function () { return !qhLive(); },
              vague: "Get onto Zhèng Shi’s Ops Deck, where the gangs keep their headquarters.",
              exact: "flags.ZHENG_OP_DECK set by the game." },
            { title: "Fight Sophora at least once",
              done: function () { return foughtHer(); },
              skip: function () { return !qhLive(); },
              vague: "She’ll come for you sooner or later. Win or lose, you need to have faced her.",
              exact: "Any one of flags.SOPHORA_MET (she attacked you), SOPHORA_VICTORY (you beat her) or SOPHORA_DEFEAT (she beat you) is enough; the game only writes the ones that happened, so the others missing from your save is normal. Choosing She’s Crazy afterwards doesn’t block this quest." },
            { title: "Talk to Vanika at the Jumper HQ",
              done: function () { return step() >= 1; },
              skip: function () { return !qhLive(); },
              gate: function () { return questOpen(); },
              vague: "A new door north of Command Access on the Ops Deck leads into the Jumpers’ headquarters. Ask the Shock Hopper about the bunny in black.",
              exact: "Jumper HQ button at Command Access (ZSO G19) once the three steps above are done. Talking to Vanika sets flags.TN_SOPH_STEP = 1." },
            { title: "Order a voice restorer",
              done: function () { return step() >= 2; },
              skip: function () { return !qhLive(); },
              vague: "Someone has to rebuild what that scar took. Ask a doctor you trust about Sophora’s voice.",
              exact: function () { return "Sophora button with Dr. McAllister (Xenogen lab, Myrellion, " + docCost("byron") + " credits), Bianca (clinic or the wilds, " + docCost("ketria") + ") or Dr. Rewell (Ketria Clinic, Tavros, " + docCost("rewell") + "). Build It pays and sets flags.TN_SOPH_STEP = 2. You have " + credits() + " credits."; } },
            { title: "Pick up the voice restorer",
              done: function () { return step() >= 3; },
              skip: function () { return !qhLive(); },
              gate: function () { return step() < 2 || hoursLeft() <= 0; },
              vague: "The doctor needs two days to build it. Go back for it once it’s ready.",
              exact: function () { return step() === 2 ? (hoursLeft() > 0 ? "Ready in about " + hoursLeft() + " hour" + (hoursLeft() === 1 ? "" : "s") + "." : "Ready now.") + " Restorer button with " + docName() + "; sets flags.TN_SOPH_STEP = 3." : "Ready 48 hours after ordering (flags.TN_SOPH_READY_TS); the Restorer button sets flags.TN_SOPH_STEP = 3."; } },
            { title: "Call her out and give her voice back",
              done: function () { return step() >= 4; },
              skip: function () { return !qhLive(); },
              vague: "Back at the Jumper HQ, call Sophora out in front of Vanika and her gang. Beat her, then use the restorer on the spot.",
              exact: "Call Her Out at the Jumper HQ with the restorer in hand. Losing lets Vanika stop it; try again any time. Winning sets flags.TN_SOPH_STEP = 4 and flags.TN_SOPH_HEALED_TS, and she stops hunting you." },
            { title: "Meet her alone",
              done: function () { return step() >= 5; },
              skip: function () { return !qhLive(); },
              gate: function () { return !healed() || inviteReady(); },
              vague: "She walks out after the showdown. Give her half a day, then look for her at the Jumper HQ again.",
              exact: function () {
                  var left = healed() ? Math.max(0, Math.ceil((num(F().TN_SOPH_HEALED_TS) + 720 - now()) / 60)) : 12;
                  return (healed() && !inviteReady() ? "About " + left + " hour" + (left === 1 ? "" : "s") + " to go. " : "") +
                      "Her Sophora button at the Jumper HQ opens 12 hours after the showdown, slept or not (a night’s sleep after that also sends her codex message). Meeting her sets flags.TN_SOPH_STEP = 5.";
              } },
            { title: "Hear her story and ask her to join you",
              done: function () { return recruited(); },
              skip: function () { return !qhLive(); },
              vague: "Ask her about herself and what happened to her ship. Then ask her to fly with you.",
              exact: function () { return "Talk > The Fleet opens Join Me" + (talked(16) ? " (you’ve heard it)" : " (not heard yet)") + ". With a full ship she waits at the Jumper HQ (flags.TN_SOPH_CREW = 2) until you have a bunk; Come Aboard there brings her on (1)."; } },
            { title: "(optional) Learn what Vanika did to her body",
              done: function () { return talked(128); },
              skip: function () { return !qhLive() || step() < 5; },
              vague: "Ask her why Vanika’s changes mattered so much to her.",
              exact: "Talk > Her Body (flags.TN_SOPH_TALKS bit 128). Opens the cure." },
            { title: "(optional) Catch a Jumper’s load in a Bubble Buddy",
              done: function () { return !!F().TN_SOPH_SAMPLE || (curedArousal() && curedCum()); },
              skip: function () { return !qhLive() || !talked(128); },
              vague: "The doctor needs a clean sample from an ordinary Jumper. Bring a Bubble Buddy, beat a bored Jumper in Zheng Shi’s mines (they jump you there at random, not on the Ops Deck) and use it on her. If L.D.C. wears your collar, he’ll do too.",
              exact: function () { return "Bubble Her sits after Blow Her (and after Double Dick, if Wild Double Dick shows it) on a bored Jumper’s victory menu and uses one Bubble Buddy (you have " + bubbles() + "). Or, with L.D.C. collared (Zheng Shi Rematch), Bubble L.D.C. in your pets’ menu (Foundry or ship) does it without a fight" + (ldcCollared() ? " (L.D.C. is collared)" : "") + ". Sets flags.TN_SOPH_SAMPLE (1 Jumper, 2 L.D.C.); it isn’t in your save until the Bubble Buddy is filled."; } },
            { title: "(optional) Cure her",
              done: function () { return curedArousal() || curedCum(); },
              skip: function () { return !qhLive() || !talked(128); },
              vague: "With Sophora aboard, take the sample to the doctor who built the restorer. You choose with her what to undo.",
              exact: function () { return "Soph’s Cure with " + docName() + ", Sophora aboard: Both, Arousal or Her Cum, " + CURE_COST + " credits a visit. Arousal " + (curedArousal() ? "cured" : "not cured") + ", cum " + (curedCum() ? "cured" : "not cured") + ". Her Cum opens Take Me on the ship."; } }
        ]
    };
    var qhDone = false;
    function hookQuestHelper() {
        if (qhDone) return true;
        var qh = window.tnQuestHelper;
        if (!qh || typeof qh.addCompanion !== "function") return false;
        qhDone = !!P(function () { return qh.addCompanion(QH_ENTRY); }, false);
        if (qhDone) dbg("Quest Helper: Sophora added to Companions");
        return qhDone;
    }

    // ---------------------------------------------------------------------------
    // Optional (Nest's ask): bored Jumpers don't fight. Off by default; tick it on the settings
    // page (flags.TN_JUMPERS_FRIENDLY = 1, kept in the save). A bored Jumper who finds Steele in
    // the mines skips the fight and goes straight to the game's own win menu (all her sex scenes,
    // Blow Her, Bubble Her, Double Dick), or Steele can still fight her or walk away.
    // Only the game's usual bored Jumper ambush is changed: the slave-suit version, the gangbang
    // and the pregnancy encounters play as the game wrote them.
    // ---------------------------------------------------------------------------
    function friendlyJumpers() { return on() && F().TN_JUMPERS_FRIENDLY === 1; }
    function boredJumperIn(cc) {
        return P(function () { return cc.hostiles.filter(function (h) { return h && h.getClassName() === "JumperBored"; })[0]; }, null);
    }
    function onlyNextShown() {
        if (!P(function () { return window.hasButton(0); }, false)) return false;
        var d = P(function () { return window.getButtonData(0); }, null);
        if (!d || (d.title !== "Next" && d.caption !== "Next")) return false;
        for (var i = 1; i <= 14; i++) if (P(function () { return window.hasButton(i); }, false)) return false;
        return true;
    }
    function friendlyApproach() {
        var cc = CC(), j = cc && boredJumperIn(cc);
        if (!j || typeof cc.victoryFunction !== "function" || !onlyNextShown()) return false;
        var first = num(F().BORED_JUMPER_JUMPED) <= 1;
        window.clearOutput();
        P(function () { window.showBoredJumper(); });
        P(function () { window.showName("Bored\nJumper"); });
        out(first
            ? "A faint creak is the only warning you get before a latex-wrapped laquine bounds into the tunnel, dart-gun on her hip and a cocksure grin on her muzzle. She looks you up and down, and you can see her weigh the gun against the bulge already tenting her suit. The bulge wins."
            : "Another bored Jumper bounces out of the dark with a dart-gun on her hip. She takes one look at you and her hand drifts away from the holster.");
        para(q(first ? "Ya know what, babe? Not in the mood to get all sweaty just to end up on my back anyway." : "Nah. Heard what you do to Jumpers, babe. Not gettin’ my ass kicked just to end up on my back anyway.") +
            " She drops onto a crate, unzips the crotch of her suit a few inches and pats her thigh. " + q("Skip to the good part? Your call."));
        window.clearMenu();
        window.addButton(0, "Have Fun", function () { friendlyWin(cc, j); }, "Have Fun", "Take her up on it: everything you could do with her after beating her.");
        window.addButton(1, "Fight Her", function () { P(function () { window.CombatManager.beginCombat(); }); }, "Fight Her", "Fight her anyway, the way the game plays it.");
        window.addButton(14, "Leave", friendlyLeave, "Leave", "Wave her off and keep going.");
        return true;
    }
    // The game's own win menu reads the Jumper as beaten by lust, so her text fits a willing Jumper.
    function friendlyWin(cc, j) {
        P(function () { j.lust(j.lustMax()); });
        P(function () { window.setEnemy(j); });
        window.clearOutput();
        P(function () { window.showBoredJumper(true); });
        try { cc.victoryFunction(); }
        catch (err) { dbg("friendly win: " + err); P(function () { window.CombatManager.beginCombat(); }); }
    }
    function friendlyLeave() {
        window.clearOutput();
        out("You shake your head. She shrugs, zips back up and bounces off into the dark to find someone less picky.");
        P(function () { window.CombatManager.postCombat(); });
        P(function () { window.clearBust(); });
        next(window.mainGameMenu);
    }
    function hookJumperFights() {
        var orig = window.boredJumperAttackProc;
        if (typeof orig !== "function") return false;
        if (wrapped(orig)) return true;
        var w = function () {
            var r = orig.apply(this, arguments);
            if (friendlyJumpers()) P(friendlyApproach);
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        window.boredJumperAttackProc = w;
        dbg("bored Jumper fight hook in");
        return true;
    }

    // ---------------------------------------------------------------------------
    // Hooks: Jumper HQ button, doctors' menus, settings page
    // ---------------------------------------------------------------------------
    function hqRoom() { return P(function () { return window.findRoomByName ? window.findRoomByName(HQ_ROOM) : null; }, null) || P(function () { return window.rooms[HQ_IDX]; }, null); }
    function hookRoom() {
        var room = hqRoom();
        if (!room) return false;
        if (wrapped(room.runOnEnter)) return true;
        var orig = room.runOnEnter;
        var w = function () {
            var r = typeof orig === "function" ? orig.apply(this, arguments) : false;
            if (r) return r;
            if (!questOpen() && !(on() && F().TN_SOPH_CREW === 2 && !gameOff())) return r;
            var slot = freeSlot(0, 13);
            if (slot >= 0) window.addButton(slot, "Jumper HQ", hqMenu, "Jumper HQ", "Head north into the Jumpers’ headquarters.");
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        room.runOnEnter = w;
        dbg("Jumper HQ button in at " + HQ_IDX);
        return true;
    }
    // Same idea for each doctor: wrap the mod hook the doctor's menu already calls, add our button
    // at the first free slot. A busy flag stops a doubly-wrapped hook from adding it twice.
    var busy = false;
    function wrapHook(name, k, from) {
        var orig = window[name];
        if (wrapped(orig)) return;
        var w = function () {
            var r = typeof orig === "function" ? orig.apply(this, arguments) : undefined;
            if (busy) return r;
            busy = true;
            try {
                var back = arguments[arguments.length - 1];
                if (typeof back !== "function") back = window.mainGameMenu;
                doctorButton(k, freeSlot(from, 13), back);
            } catch (err) { dbg(name + ": " + err); }
            busy = false;
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        window[name] = w;
    }
    function hookDoctors() {
        wrapHook("tnBiancaEncMenu", "ketria", 4);
        wrapHook("tnBiancaDinnerButton", "ketria", 6);
        wrapHook("tnRewellMenuExtra", "rewell", 4);
    }
    // The .mod calls this from Dr. McAllister's menu.
    window.tnSophoraDoctor = function (k, slot, back) {
        try { if (!P(function () { return window.hasButton(slot); }, false)) doctorButton(k, slot, back); else doctorButton(k, freeSlot(slot, 13), back); }
        catch (err) { dbg("doctor: " + err); }
    };

    function statusText() {
        if (gameOff()) return "You killed Sophora in this save, so this mod stays out of the way. If your Steele couldn’t do it and she walked away, tick the box below.";
        if (!F().SHOCK_HOPPER_DEFEATED || !foughtHer()) return "Not started. Beat the Shock Hopper on Zheng Shi, open the Ops Deck and fight Sophora at least once, then visit the Jumper HQ (Ops Deck, Command Access).";
        var s = step();
        if (s === 0) return "Visit the Jumper HQ north of Command Access on Zheng Shi’s Ops Deck and talk to Vanika.";
        if (s === 1) return "Ask Dr. McAllister (Myrellion), Bianca or Dr. Rewell (Tavros) about Sophora’s voice.";
        if (s === 2) return docName() + " is building the voice restorer." + (now() < num(F().TN_SOPH_READY_TS) ? "" : " It’s ready to pick up.");
        if (s === 3) return "You have the voice restorer. Call Sophora out at the Jumper HQ.";
        if (s === 4) return inviteReady() ? "Sophora wants to meet you at the Jumper HQ." : "Her voice is back. Give her half a day, then look for her at the Jumper HQ.";
        if (!recruited()) return "Talk to Sophora at the Jumper HQ. Ask about the fleet, then ask her to join you.";
        var t = F().TN_SOPH_CREW === 1 ? "She’s on your crew and aboard." : "She’s on your crew, waiting at the Jumper HQ.";
        if (curedArousal() && curedCum()) t += " Both cures done.";
        else if (F().TN_SOPH_SAMPLE) t += " You have a Jumper sample: take it and her to " + docName() + ".";
        else if (talked(128)) t += " For her cure, catch a bored Jumper’s load in a Bubble Buddy" + (ldcCollared() ? ", or fill it from L.D.C. (Bubble L.D.C. in your pets’ menu)." : ".");
        return t;
    }
    var DESC = "Heal Sophora’s voice in front of Vanika and the Jumpers, hear her story, and take her onto your crew. Adds running from her, her blank third email, and an optional cure for what Vanika did to her.";
    function pageHtml() {
        var MK = window.tnMenuKit;
        var intro = "Sophora’s story from William’s plans for her: Vanika fears her, a doctor builds a voice restorer, you beat her in the Jumpers’ own quarters and give her voice back. Then she joins your crew, and Crew Party can take her into fights as a Mercenary or Assassin with her moves against Steele. Send her away (or recruit nobody) before you remove the mod.";
        if (!MK || typeof MK.page !== "function") return intro + "\n\n<b>Now:</b> " + statusText();
        MK.ensureStyle();
        var extra = "";
        if (F().SOPHORA_KILLED) extra = MK.heading("Kill Her") + MK.check("walked", walkedAway(), "She walked away (Steele couldn’t do it)") +
            "<p>The game marks her killed either way. A Hard Steele kills her; anyone else can’t, and she leaves alive. Tick this if she walked away in your game.</p>";
        extra += MK.heading("Bored Jumpers") + MK.check("friendly", F().TN_JUMPERS_FRIENDLY === 1, "Bored Jumpers don’t fight") +
            "<p>Off: the game’s usual fights in Zheng Shi’s mines. On: a bored Jumper who finds you offers sex instead of a fight. Have Fun opens the same menu as beating her (all her scenes, Blow Her, Bubble Her), Fight Her still fights, Leave walks on. With Zheng Shi Rematch’s truce (pets freed), they keep coming by like this instead of staying away. Saved with this game.</p>";
        return MK.page(intro + MK.status(statusText()) + extra);
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, { walked: function (v) {
            F().TN_SOPH_DIED = v ? 0 : 1;
            if (typeof MK.redraw === "function") MK.redraw(root, pageHtml(), pageBind);
        }, friendly: function (v) {
            if (v) F().TN_JUMPERS_FRIENDLY = 1; else delete F().TN_JUMPERS_FRIENDLY;
            P(hookJumperFights);
        } });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({ id: MOD_ID, name: NAME, author: "TN", description: DESC, supportsToggle: true, getHtml: pageHtml, onBind: pageBind });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    var evHooked = false;
    function hookEvents() {
        if (evHooked || !window.tnEvents || typeof window.tnEvents.on !== "function") return evHooked;
        window.tnEvents.on("combatStart", function () { P(hookRun); }, { owner: MOD_ID });
        window.tnEvents.on("sleep", function () { P(onSleep); }, { owner: MOD_ID });
        window.tnEvents.on("button", onButton, { priority: 60, owner: MOD_ID });
        evHooked = true;
        return true;
    }
    function installAll() {
        P(judgeDeath);
        P(hookEvents);
        P(hookRoom);
        P(hookDoctors);
        P(fixEmail);
        P(hookDisabled);
        P(hookJumperFights);
        P(hookRecheck);
        P(hookQuestHelper);
    }
    var tries = 0;
    var t = setInterval(function () {
        tries++;
        installAll();
        if ((evHooked && hqRoom() && soph()) || tries > 600) clearInterval(t);
    }, 500);
    // Slow re-check: 10 tries, 5 seconds apart, then it stops (Nest: no endless loops).
    // After that, it re-checks only when the game draws a menu, at most once every 5 seconds.
    var slowTries = 0;
    var slow = setInterval(function () {
        installAll();
        if (++slowTries >= 10) clearInterval(slow);
    }, 5000);
    var lastCheck = 0;
    function recheckOnButton() {
        var t2 = Date.now();
        if (t2 - lastCheck < 5000) return null;
        lastCheck = t2;
        P(installAll);
        return null;
    }
    var recheckHooked = false;
    function hookRecheck() {
        if (recheckHooked || !window.tnEvents || typeof window.tnEvents.on !== "function") return recheckHooked;
        window.tnEvents.on("button", recheckOnButton, { priority: 10, owner: MOD_ID + "_recheck" });
        recheckHooked = true;
        return true;
    }

    window.tnSophora = {
        version: "1.0",
        on: on,
        onCrew: aboard,
        aboard: aboard,
        crewCount: crewCount,
        crewBlurb: crewBlurb,
        appearance: appearance,
        status: statusText,
        _hq: hqMenu, _vanika: vanikaTalk, _callOut: callOut, _win: showdownWin, _loss: showdownLoss,
        _docAsk: docAsk, _docOrder: docOrder, _docPickup: docPickup, _docCure: docCure, _applyCure: applyCure,
        _meet: meetAlone, _talk: talkTopic, _recruit: recruit, _crewApproach: crewApproach, _crewMenu: crewMenu,
        _spar: spar, _ride: rideHer, _take: takeMe, _bubble: bubbleHer, _bubbleLdc: bubbleLdc, _ldcButton: ldcBubbleButton, _onButton: onButton, _onSleep: onSleep,
        _run: sophoraRun, _escapes: ESCAPES, _planet: planetKey, _fixEmail: fixEmail, _hookRun: hookRun,
        _hookRoom: hookRoom, _hqRoom: hqRoom, _qhEntry: QH_ENTRY, _hookQuestHelper: hookQuestHelper, _page: pageHtml, _sendAway: sendAway, friendlyJumpers: friendlyJumpers,
        _walkedAway: walkedAway, _gameOff: gameOff, _hookDisabled: hookDisabled, _friendly: friendlyApproach, _hookJumpers: hookJumperFights
    };
    dbg("loaded");
})();
