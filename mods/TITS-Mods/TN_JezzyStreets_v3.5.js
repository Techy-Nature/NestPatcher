/* TN Jezzy on the Streets for Trials in Tainted Space (Modv3.5, checked against 0.9.169 and 0.9.171).
   Written by Claude for Neston, from Nest's idea. Runtime only, no .mod file.

   After Narc's quest on Dhaal, Jezzy (the gabilani from Dr. Blanc's facility) turns up again in
   the Mean Streets around Narc's corner (DHAAL L11, L13, L17 and J17). How she greets you depends
   on what happened to her boss:
   - You made Blanc's deal (he's alive and you're his business partner): a friendly meeting. She
     offers you a quick one on her break, or you can walk on.
   - Blanc is dead: she blames you for losing her job and her supply, and jumps you. Win and she
     gives in (and gets into it); lose and she takes some of your credits and runs.
   Either way you get a sex menu with her: Fuck Her (needs a cock), Ride Her and Suck Her (any
   Steele), and other mods can add buttons there (Mitzi's Cure adds a Gene Sample).
   What she says also follows whether you released her or tied her up in the facility.
   - Odds: once you step into one of those streets, at most once a day (Rare / Normal / Common in
     settings). A Meet Her Now button in settings sets her up for your next step into those streets.
   - Settings: Options > TN Mod Settings > "Jezzy on the Streets".
   Flags (saved with the game): TN_JZ_MET, TN_JZ_LAST, TN_JZ_WINS, TN_JZ_LOSSES, TN_JZ_SEX, TN_JZ_NEXT. */
(function () {
    "use strict";
    if (window.tnJezzyStreets) return;

    var MOD_ID = "TN_JezzyStreets";
    var NAME = "Jezzy on the Streets";
    var MARK = "__tnJezzyStreets";
    var STORE = "tn.jezzyStreets.v1";
    var DAY = 1440;
    var STREETS = ["DHAAL L11", "DHAAL L13", "DHAAL L17", "DHAAL J17"];
    var PREFIX = "UOND EPHINE.DHAAL.";
    var ODDS = { rare: 8, normal: 18, common: 35 };
    var ODDS_KEYS = ["rare", "normal", "common"];
    var ODDS_NAMES = { rare: "Rare", normal: "Normal", common: "Common" };
    var SEX_SLOTS = [0, 1, 2];
    var EXTRA_SLOTS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) { try { console.info("[TN] [JezzyStreets] " + msg); } catch (e) {} }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function bump(k) { setF(k, num(k) + 1); }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function pick(list) { return list[rnd(list.length)]; }

    var settings = { odds: "normal" };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (ODDS_KEYS.indexOf(raw.odds) >= 0) settings.odds = raw.odds;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- What happened in Narc's facility ---------- */
    function questDone() { return f("NARC_DUNG_ENDING") !== undefined && f("NARC_DUNG_JEZZY") !== undefined; }
    function bossAlive() { return !!f("NARC_DUNG_BLANC_DEAL"); }
    function released() { return num("NARC_DUNG_JEZZY") > 0; }
    function met() { return num("TN_JZ_MET"); }
    function her() { return P(function () { return window.jezzy; }, null); }

    /* ---------- Small helpers ---------- */
    function bust() { P(function () { showBust("JEZZY"); showName("\nJEZZY"); author("TN"); }); }
    function screen(text) {
        clearMenu();
        clearOutput();
        bust();
        output(text);
    }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasPussy() { return P(function () { return pc.hasVagina(); }, false); }
    function isTaur() { return P(function () { return pc.isTaur(); }, false); }
    function lust() { return P(function () { return pc.lust(); }, 0); }
    function cockIdx() {
        return P(function () {
            var cap = window.jezzy ? window.jezzy.vaginalCapacity(0) : 2000;
            var x = pc.cockThatFits(cap);
            return x >= 0 ? x : pc.smallestCockIndex();
        }, 0);
    }
    function ck(x, tag) { return "[pc." + (tag || "cock") + " " + x + "]"; }
    function herCockVolume() { return P(function () { return window.jezzy.cockVolume(0); }, 600); }

    /* ---------- The meeting ---------- */
    var fight = null;    // { won: bool } while a fight's menus are up
    var lastRoom = null, lastT = 0;
    function due() {
        if (!on() || !questDone()) return false;
        if (num("TN_JZ_NEXT") === 1) return true;
        if (met() > 0 && now() - num("TN_JZ_LAST") < DAY) return false;
        return rnd(100) < (ODDS[settings.odds] || ODDS.normal);
    }
    function start() {
        fight = null;
        setF("TN_JZ_NEXT", undefined);
        bump("TN_JZ_MET");
        setF("TN_JZ_LAST", now());
        P(function () { processTime(2); });
        if (bossAlive()) return meetup();
        return ambush();
    }
    function meetup() {
        var first = met() === 1;
        var L = [];
        L.push("A whistle cuts through the street noise, two fingers and a lot of lung. You turn and find Jezzy sitting on a stack of crates outside a shuttered noodle stall, hoodie shrugged down to her elbows, toque pulled low, her tank top losing its ongoing war with her chest. Her bare thighs are crossed, which does nothing at all to hide the slab of horsecock resting across them.");
        if (first) {
            L.push(q("Well, well, well. If it ain’t the doc’s new business partner,") + " she drawls, hopping down. She has to look up a long way at you, and doesn’t seem bothered by it in the slightest. " + q("Baldy’s real happy with you, y’know. Says the money’s already rollin’ in. Says I’m supposed to be <i>nice</i> to you now.") + " She says <i>nice</i> like it’s a word in a language she’s only heard about.");
            L.push(released()
                ? q("And hey, you let me walk out that door instead of shootin’ me in the back. So I guess I owe you one anyway.") + " She grins, all teeth and piercings. " + q("Don’t get used to it.")
                : q("Doc cut me loose, by the way. Took him an hour to find me, trussed up in my own fuckin’ hoodie.") + " She plucks at the stretched-out sleeves meaningfully. " + q("Still ain’t forgiven you for that. But business is business.")
            );
        } else {
            L.push(pick([
                q("Partner!") + " she calls, waving you over like you’re old friends, which you supposedly now are. " + q("Doc’s still happy. I’m still on my break. Funny how that works out.") ,
                q("Look who’s slummin’ it again.") + " She hops down and plants her fists on her hips. " + q("Business is good, I’m bored, and you’ve got that look. What’s it gonna be?"),
                q("You again. Lucky me.") + " Her grin says she means it more than she’ll admit. " + q("Doc says hi. Well, he coughed a lot, I figure that was hi.")
            ]));
        }
        L.push("She looks you up and down with all the subtlety of a sledgehammer, and the slab between her legs gives a lazy twitch. " + q("So. I got about an hour before I gotta go yell at some droids. You wanna fuck, or you just here to stare at my tits again?"));
        screen(para.apply(null, L));
        sexMenu(false);
    }
    function ambush() {
        var first = met() === 1;
        var L = [];
        L.push("You don’t hear her coming. You hear the <i>click</i> of a blaster’s safety coming off, and by then she’s already stepped out of a gap between two buildings, a short green shape in an oversized hoodie with a club over one shoulder.");
        if (first) {
            L.push(q("Hey, bitch.") + " Jezzy’s voice is flat and ugly. " + q("Remember me? ’Cause I sure as fuck remember you."));
            L.push(q("Baldy’s a fuckin’ puddle. The facility’s crawlin’ with U.G.C. drones and Narc’s back on her stupid corner like nothin’ happened. My supply’s gone, my stash is gone, my <i>job’s</i> gone.") + " She jabs the barrel at you. " + q("And you know whose fault that is?"));
            L.push(released()
                ? q("You let me walk. Real big of you. Figured I’d return the favor, see how far <i>you</i> get with a hole in your knee.")
                : q("Took me two days to chew outta that hoodie. Two. Days. You ever had your own sleeves in your mouth for two days?") + " She spits on the street. " + q("Didn’t think so."));
        } else if (num("TN_JZ_WINS") > num("TN_JZ_LOSSES")) {
            L.push(pick([
                q("Round two, bitch!") + " she yells, and you’re fairly sure she means round " + (met()) + ". " + q("I been practicin’."),
                q("Don’t look at me like that. I ain’t here ’cause I liked it last time.") + " She hefts the club. " + q("...Mostly."),
                q("You think one lucky beatin’ makes us even?") + " Jezzy cracks her neck. " + q("Think again.")
            ]));
        } else {
            L.push(pick([
                q("Back for more?") + " she cackles. " + q("Your wallet’s still a little heavy, I noticed."),
                q("Ooh, it’s my favorite piggy bank.") + " She twirls the club. " + q("Let’s see what shakes loose this time.")
            ]));
        }
        L.push("She drops into a crouch, blaster in one hand, club in the other, and the passers-by on the street suddenly find somewhere else to be.");
        screen(para.apply(null, L));
        addButton(0, "Fight", startFight, "Fight", "Fight Jezzy.");
    }
    function startFight() {
        var cm = P(function () { return window.CombatManager; }, null);
        var foe = P(function () { return new (window.jezzy.constructor)(); }, null);
        if (!cm || !foe) { screen("Jezzy thinks better of it and bolts back down the alley before you can do anything."); addButton(0, "Next", function () { P(mainGameMenu); }); return; }
        P(function () { foe.credits = 120 + rnd(200); });
        cm.newGroundCombat();
        cm.setFriendlyActors(pc);
        cm.setHostileActors(foe);
        cm.victoryScene(victory);
        cm.lossScene(loss);
        cm.displayLocation("JEZZY");
        cm.beginCombat();
    }
    function victory() {
        bump("TN_JZ_WINS");
        fight = { won: true };
        var L = [];
        L.push("Jezzy goes down in a heap of hoodie and thighs, the club clattering out of her hand and skittering into the gutter. She tries to get up once, wobbles, and sits right back down on her ass with a grunt.");
        L.push(q("Fuck. Fuck! Fine. Fuckin’ <i>fine</i>.") + " She glares up at you through the hair stuck to her face, chest heaving, and you can’t help noticing that her horsecock has swollen up hard and heavy across her thighs while you fought. She notices you noticing, and some of the fight drains out of her scowl, replaced by something much more interested.");
        L.push(q("Y’know what? Ain’t like I got anywhere to be.") + " She leans back on her elbows, spreading her thick thighs in invitation. " + q("If you’re gonna stand there gawkin’, you might as well do somethin’ about it. I ain’t sayin’ please."));
        screen(para.apply(null, L));
        sexMenu(true);
    }
    function loss() {
        bump("TN_JZ_LOSSES");
        var took = 0;
        P(function () { took = Math.min(500, Math.max(0, Math.floor(pc.credits * 0.1))); pc.credits -= took; });
        var L = [];
        L.push("Your legs give out and you hit the street hard. By the time your head clears enough to lift it, Jezzy is crouched next to you, rifling through your pack with quick, practiced hands.");
        L.push(took > 0
            ? q("Lessee... ooh, look at that.") + " She holds up a credit chit, waggles it at you, and tucks it into her tank top between her tits. " + q("" + took + " credits. That’ll buy me a coupla nights’ worth of not hatin’ you.")
            : q("Lessee... you’re fuckin’ broke?") + " She tosses your pack back at you in disgust. " + q("All that and you’re broke. Unbelievable."));
        L.push("She pats your cheek, not gently, and saunters off down the street with her hips swinging. " + q("See ya, bitch!"));
        screen(para.apply(null, L));
        addButton(0, "Next", function () { P(function () { window.CombatManager.genericLoss(); }); });
    }
    function leave() {
        if (fight) {
            fight = null;
            screen("You leave Jezzy where she sits. She flips you off with both hands as you go, but she doesn’t try to get up.");
            addButton(0, "Next", function () { P(function () { window.CombatManager.genericVictory(); }); });
            return;
        }
        screen(q("Your loss,") + " Jezzy calls after you, and hops back up on her crates. " + q("Offer stands. Mostly."));
        addButton(0, "Next", function () { P(mainGameMenu); });
    }
    function finish() {
        bump("TN_JZ_SEX");
        P(function () { window.jezzy.sexed = true; });
        if (fight) {
            fight = null;
            addButton(0, "Next", function () { P(function () { window.CombatManager.genericVictory(); }); });
        } else {
            addButton(0, "Next", function () { P(mainGameMenu); });
        }
    }

    /* ---------- The sex menu ---------- */
    function sexMenu(won) {
        clearMenu();
        var aroused = lust() >= 33;
        if (!hasCock()) addDisabledButton(0, "Fuck Her", "Fuck Her", "You need a cock for this.");
        else if (!aroused) addDisabledButton(0, "Fuck Her", "Fuck Her", "You aren’t aroused enough.");
        else addButton(0, "Fuck Her", function () { sceneFuck(won); }, "Fuck Her", "Bend her over and fuck the pussy tucked behind her balls.");
        if (!aroused) addDisabledButton(1, "Ride Her", "Ride Her", "You aren’t aroused enough.");
        else addButton(1, "Ride Her", function () { sceneRide(won); }, "Ride Her", "Climb aboard that horsecock" + (hasPussy() ? "." : " with your ass."));
        addButton(2, "Suck Her", function () { sceneSuck(won); }, "Suck Her", "Get on your knees and blow her.");
        (window.tnJezzyExtras || []).forEach(function (fn) {
            P(function () {
                var slot = -1;
                for (var i = 0; i < EXTRA_SLOTS.length; i++) if (!window.hasButton(EXTRA_SLOTS[i])) { slot = EXTRA_SLOTS[i]; break; }
                if (slot >= 0) fn(slot, function () { backToMenu(won); }, { won: won });
            });
        });
        addButton(14, "Leave", leave, "Leave", won ? "Leave her in the street." : "Walk on.");
    }
    function backToMenu(won) {
        screen(won
            ? "Jezzy is still sprawled where you left her, propped up on her elbows, watching you with a look that’s gone from murderous to merely impatient."
            : "Jezzy hops back up on her crates, swinging her stubby legs. " + q("So? We fuckin’ or what?"));
        sexMenu(won);
    }

    function sceneFuck(won) {
        var x = cockIdx();
        var L = [];
        L.push(won
            ? "You don’t make her wait. Jezzy rolls onto her front the moment you step in, presenting her plump green ass, and looks back over her shoulder at you with a smirk that’s trying very hard to be defiant. " + q("Go on, then. Show me what all that tough talk was for.") + " Her cheeks are still flushed from the fight, and the smirk wobbles a little when you start on your gear."
            : "Jezzy doesn’t bother finding somewhere private. She just turns around, plants her hands on the crates, and sticks her plump green ass out at you, hoodie sliding down to bunch at her wrists. " + q("Hurry up. My break ain’t forever.") + " She glances up and down the street once, decides nobody worth worrying about is watching, and wiggles.");
        L.push("You " + (isTaur() ? "step up over her, your barrel blotting out the street lights, and" : "move in behind her,") + " freeing your " + ck(x) + " and letting it settle into the deep cleft of her ass. From this angle you get a proper look at what she’s packing: her massive horsecock hangs down between her thick thighs, already half-hard, with two heavy balls swinging beneath it. And tucked up behind them, almost hidden, is a fat, puffy pussy, glistening green-black lips already slick. She’s tiny next to you, but nothing about what hangs between her legs is small. The smell of her reaches you a moment later, musk and sweat and cheap body spray.");
        L.push(q("What, ain’t never seen a girl with the full kit before?") + " Jezzy wiggles her hips impatiently, making her balls sway. " + q("It’s down there, genius. Move the sack if you gotta.") + " You do, cupping her heavy balls and lifting them aside. They’re hot and full in your palm, and she lets out a hiss of breath that turns into a moan when you give them a squeeze.");
        L.push("You line up your " + ck(x, "cockHead") + " with her slit and push. She’s soaking wet, and despite how small she is, her pussy is shockingly accommodating, swallowing your " + ck(x) + " with a long, sloppy squelch. Jezzy’s fingers curl against the crates. " + q("Oh <i>fuck</i>, yeah. There we go."));
        L.push("You start slow, but she doesn’t let you stay that way. Every time you pull back, she shoves her ass back into you, slapping her round cheeks against your " + (isTaur() ? "hindquarters" : "[pc.hips]") + " and grinding her clit down on you. " + q("Harder, bitch. I ain’t made of glass."));
        L.push("So you give it to her harder. The crates creak beneath her with every thrust, and her big equine dick slaps wetly against her own belly in time with your hips, drooling pre down onto the street. A couple of zaika on a balcony above you whistle and catcall. Jezzy flips them off without missing a beat, then reaches back to grab your " + (isTaur() ? "foreleg" : "wrist") + " and pull you deeper.");
        L.push("Her pussy clenches and ripples around you, milking you with muscles that clearly know exactly what they’re doing. Her tits have long since spilled out of her tank top and swing heavily beneath her, pierced nipples scraping against the wood of the crates, and she’s babbling now, a steady stream of filth punctuated by squeals every time you bottom out. Every few strokes she squeezes on purpose, just to hear you groan. The wood under her hands is starting to splinter where her fingers dig in.");
        L.push(q("Gonna, fuck, gonna...") + " She doesn’t get to finish the thought. Jezzy cums with a howl, her pussy squeezing down on your " + ck(x) + " like a vise, and her horsecock flares and fires, blasting a thick rope of gabilani jizz across the crates, then another, then another, splattering the street in a puddle that just keeps growing. Her whole body goes rigid under you, stubby legs kicking at the air. It’s the loudest thing on the street, and nobody on those balconies is pretending not to look anymore.");
        L.push("The feeling of her spasming around you drags you over the edge right after her. You grab her wide hips, bury yourself as deep as you can go, and unload inside her, " + P(function () { return pc.cumQ() > 1000 ? "pumping so much into her that it bubbles back out around your shaft and runs down her balls" : "filling her with spurt after spurt"; }, "filling her with spurt after spurt") + " while she shudders and groans through the aftershocks. Your hips stutter against her ass as the pleasure crests. For a few long seconds there’s nothing in the world but the squeeze of her around you and the hot pulse of your release. Jezzy pushes back to take every drop, grinding against you with a satisfied purr.");
        L.push("You stay locked together for a long moment, both of you panting. Sweat beads on her green skin, and her heavy balls are still twitching against your thigh. Neither of you seems in any hurry to move. Eventually Jezzy wriggles free with a wet pop and flops sideways onto the crates, her cock still twitching out the last of its load.");
        L.push(q("Okay,") + " she wheezes. " + q("Okay. That was... fine. It was fine.") + " Her satisfied grin says it was a lot better than fine.");
        L.push(won
            ? q("Don’t think this means we’re square,") + " she adds, but there’s no heat in it at all. She doesn’t even try to get up. Instead she lies there in the wet, one arm thrown over her eyes, still catching her breath. Her horsecock finally softens against the crates with a heavy slap."
            : q("Tell the doc I was workin’ on our business relationship,") + " she says, tugging her hoodie back up over her shoulders. " + q("Real hard.") + " She cackles at her own joke. Then she hops down off the crates on wobbly legs and nearly falls over. You catch her elbow, and she shakes you off with a huff that’s mostly for show.");
        screen(para.apply(null, L));
        P(function () { processTime(25 + rnd(10)); pc.orgasm(); });
        finish();
    }
    function sceneRide(won) {
        var vag = hasPussy();
        var hole = vag ? "[pc.vagina]" : "[pc.asshole]";
        var L = [];
        L.push(won
            ? "You crouch down over her, and Jezzy looks up at you with sudden, wary interest. " + q("What’re you... oh.") + " Her eyes go wide as you wrap your fingers around her horsecock and give it a slow stroke. " + q("Oh, <i>hell</i> yes. You want it? Climb on, bitch.")
            : "You tell her what you want, and Jezzy’s grin goes so wide it threatens to split her face. " + q("Oh, you want the big one, huh? Everybody wants the big one.") + " She hops back up onto her crates, leans back on her hands and spreads her thick thighs, letting her massive horsecock rise up proud between them. It’s already half hard, and it gets harder the longer you look.");
        L.push("Up close, it’s even more absurd. Her dick is nearly as long as her torso, mottled green and black, with a broad flat head and a thick ring of flesh partway down the shaft. It throbs under your touch, beading pre at the tip, and her heavy balls tighten in anticipation. " + q("Don’t just pet it. It ain’t a dog."));
        L.push(isTaur()
            ? "Getting your bulk lined up with someone so small takes some doing. Jezzy finally drags a crate over, climbs on top of it, and steadies her cock with both hands while you back your hindquarters up to her, lowering yourself inch by inch until that flat head is kissing your " + hole + ". It takes a few tries and a lot of swearing from behind you. Her hands are shaking with eagerness by the time you get it right. You can feel how hot that flare is even before it presses in."
            : "You strip off what you need to and straddle her, " + (vag ? "your [pc.vagina] already slick and eager" : "spreading your cheeks with your hands") + ", and lower yourself until that flat head is pressing against your " + hole + ". Jezzy grabs your [pc.hips] with both hands, short fingers digging in. She licks her lips, staring at the spot where her cock is about to vanish. The heat of her flare against you is almost too much. Her heavy balls press up against your thighs.");
        L.push("Then you sink down. Her horsecock stretches you wide, the flared head forcing its way in, and you have to stop and breathe once it pops inside. Jezzy groans like she’s the one being split open. " + q("Fuck me, you’re tight. Keep goin’, keep goin’, you got this."));
        L.push("Inch by inch, you take her. The medial ring rubs against your entrance as it passes, sending a jolt up your spine, and by the time you’ve got most of her inside you, you can feel her shaft pressing everywhere at once. Jezzy is staring at the point where you’re joined with something close to awe. " + q("Look at that. Look at you, takin’ all that green."));
        L.push("You start to ride her. Slowly at first, lifting yourself up and sinking back down, getting used to the sheer size of her, and then faster, as your body gives in and starts craving it. Jezzy meets you thrust for thrust, bucking her hips up off the crates, her enormous tits bouncing so hard they escape her tank top entirely. The crates groan under the two of you, threatening to give out. Jezzy doesn’t care; she just grips you tighter and pulls you down harder.");
        L.push((vag ? "Each stroke drags her flare across every sensitive spot inside you, " : "Each stroke grinds her flare against something deep inside you that makes your vision spark, ") + "and the street fades away until all you know is her cock and the wet slap of your bodies. Somewhere behind you someone whistles. Jezzy yells at them to get their own. You barely hear it.");
        L.push((hasCock() ? "Your own " + ck(0) + " bounces and drools between you, and Jezzy grabs it in one fist and starts jerking you in time with your bounces. " : "Jezzy reaches between you and finds " + (vag ? "your clit" : "your sensitive taint") + " with her thumb, rubbing hard little circles. ") + "The extra stimulation on top of that huge shaft is almost too much, and your rhythm starts to break. Her own breathing is ragged, and you can feel her cock twitching inside you. " + q("Cum on it,") + " she pants. " + q("Cum on my fuckin’ dick, I wanna feel it."));
        L.push("You don’t have a choice in the matter. The orgasm rips through you, " + (vag ? "your [pc.vagina] clamping down on her shaft" : "your ass clenching around her shaft") + (hasCock() ? " while your " + ck(0) + " sprays all over her tits" : "") + ", and that’s all it takes to set her off too. Jezzy’s horsecock flares inside you, swelling impossibly wide, and then she’s cumming, a huge, hot flood of it pumping into you until your belly bulges and it gushes back out around her shaft. For a moment it feels like it will never stop, wave after wave rolling through you. You brace yourself to keep from toppling over.");
        L.push("It takes a long time for her to finish. When she does, you slide off her with a messy, obscene squelch and a small waterfall of gabilani cum, and collapse onto the crates next to her. Jezzy is lying flat on her back, tongue out, eyes rolled half up. " + q("Holy shit,") + " she mumbles. " + q("Holy fuckin’ shit."));
        L.push(won
            ? q("Okay. Okay, you win. You win the whole fuckin’ street.") + " She waves a limp hand at you. " + q("Go away before I get ideas.")
            : q("Same time next week?") + " She’s only half joking. " + q("I’ll clear my schedule. Ain’t like the doc can stop me."));
        screen(para.apply(null, L));
        P(function () {
            var v = herCockVolume();
            if (vag) { pc.cuntChange(0, v); pc.loadInCunt(window.jezzy, 0); } else { pc.buttChange(v); pc.loadInAss(window.jezzy); }
            processTime(30 + rnd(10));
            pc.orgasm();
        });
        finish();
    }
    function sceneSuck(won) {
        var L = [];
        L.push(won
            ? "You kneel down in front of her, and Jezzy props herself up to watch, her massive horsecock already rising to meet you. " + q("Oh, now <i>this</i> I like. Down on your knees where you belong.") + " The smirk falters a little when you wrap your hand around the base. " + q("...Shit, okay, yeah.")
            : "You " + (isTaur() ? "fold your legs and lower yourself" : "drop to your knees") + " in front of her crates. Jezzy shifts forward to the edge, thighs splayed wide, and her horsecock flops heavily onto your shoulder, hot and smelling of musk. " + q("Hope you’re hungry.") + " The weight of it alone is impressive, heavy as a club and twice as warm. Jezzy grins down at you, wiggling her stubby toes.");
        L.push("You take her in both hands. Her shaft is so thick your fingers don’t meet around it, mottled green and black, veins pulsing beneath the skin, and her flat head is already leaking a steady drool of pre. Her heavy balls rest against your chin, warm and full. You lean in and lick a slow line from the medial ring all the way up to the tip.");
        L.push("Jezzy shudders all over. " + q("Fuck. Do that again.") + " You do, and again, painting her shaft with your [pc.tongue] until it’s shining wet, and then you wrap your [pc.lips] around that broad flat head and suck.");
        L.push("You can only take a few inches before your jaw is stretched as wide as it’ll go. Jezzy doesn’t seem to mind. She grabs your head in both hands, not to force you, just to hold on, and lets out a long, wobbly moan that turns heads up and down the street. " + q("That’s it, that’s it, oh fuck, your mouth is so fuckin’ warm."));
        L.push("You work her with your hands as much as your mouth, pumping the long shaft with both fists while you bob on the head, tongue swirling around her flare. Pre floods your mouth, thick and salty-sweet, faster than you can swallow it, and it runs down your chin and drips onto your [pc.chest]. You settle into a rhythm, twisting your grip on the way up. Every time you suck on the flare, her whole cock jerks in your hands. She’s making noises now that she’d probably deny later.");
        L.push("Jezzy’s hips start to rock, small helpless thrusts into your grip. Her toes curl. One of her hands drifts down to her own tits and starts tugging on a pierced nipple, and the other slides down past her balls to her pussy, two fingers plunging in to the knuckle. " + q("Gonna... gonna be a lot,") + " she manages. " + q("Like, a <i>lot</i> a lot.") );
        L.push("You cup her balls with one hand and squeeze, and feel them pull up tight. Her cock swells in your mouth, the flare spreading wide against your tongue, and you pull back just enough to keep the head between your lips. Jezzy’s breath catches, and her thighs start to shake on either side of you. Her fingers twist in your [pc.hair] and hold on for dear life. This is it.");
        L.push("Jezzy cums with a scream. The first shot fills your mouth instantly, so much and so fast that your cheeks bulge, and you gulp it down as quickly as you can, but the second is already coming and the third is right behind it. Gabilani jizz overflows past your lips and pours down her shaft, soaking your hands and pooling between your knees. You keep swallowing as fast as you can, throat working. It’s thick and salty-sweet, and there’s just so much of it.");
        L.push("You let her slip out before you drown and she keeps going, painting your face, your hair and your [pc.chest] with thick white ropes until her balls are finally, mercifully empty. By the end, the street under the two of you is a lake. Some of it lands in her own hair too, and she doesn’t seem to care. Her cock gives one last weak twitch and finally lies still. The smell of her is everywhere.");
        L.push("Jezzy flops back against the wall, panting, and stares at you through half-lidded eyes. " + q("Lookit you,") + " she giggles breathlessly. " + q("Got a little somethin’ on your face. Everywhere.") + " She reaches out with one green finger, scoops a glob off your cheek, and pops it in her own mouth with a wink.");
        L.push(won
            ? q("Best fuckin’ fight I lost all year,") + " she sighs, and closes her eyes. Her chest rises and falls slowly as her horsecock softens across her thigh. A lazy, satisfied smile spreads across her face. For once, Jezzy doesn’t have a single smart remark left in her. She just lies there in the puddle, humming tunelessly."
            : q("Doc’s gonna ask why I’m late,") + " she says, not moving an inch. " + q("I’m gonna tell him I was takin’ care of a <i>client</i>.") + " She wipes her fingers on your shoulder, grinning. Then she reaches for her hoodie, takes one look at the state of it, and decides against it. Her laugh follows you down the street.");
        screen(para.apply(null, L));
        P(function () { pc.loadInMouth(window.jezzy); pc.changeLust(15); processTime(20 + rnd(10)); });
        finish();
    }

    /* ---------- Rooms ---------- */
    function roomObj(idx) {
        var r = P(function () { return window.findRoomByName(PREFIX + idx); }, null);
        return r && r.index === idx ? r : null;
    }
    function hereIs(idx) {
        return P(function () { var c = String(window.getCurrentLocation()); return c === idx || c.slice(-(idx.length + 1)) === "." + idx; }, false);
    }
    function hookRooms() {
        var ok = true;
        STREETS.forEach(function (idx) {
            var r = roomObj(idx);
            if (!r) { ok = false; return; }
            var orig = r.runOnEnter;
            for (var fn = orig, i = 0; fn && i < 50; fn = fn.__tnOriginal, i++) if (fn[MARK]) return;
            var w = function () {
                var t = now(), arrived = lastRoom !== idx || t - lastT >= 5;
                lastRoom = idx; lastT = t;
                if (arrived && hereIs(idx) && P(due, false)) { P(start); return true; }
                return typeof orig === "function" ? orig.apply(this, arguments) : false;
            };
            w[MARK] = true;
            if (typeof orig === "function") {
                w.__tnOriginal = orig;
                Object.keys(orig).forEach(function (key) { if (key !== "__tnOriginal" && key.indexOf("__tn") === 0 && orig[key] === true) w[key] = true; });
            }
            r.runOnEnter = w;
        });
        return ok;
    }
    // Forget the last street once Steele is anywhere else, so walking back in counts as arriving.
    function watchRoom() {
        if (lastRoom && !hereIs(lastRoom)) lastRoom = null;
    }

    /* ---------- Settings ---------- */
    function pageHtml() {
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("After Narc’s quest on Dhaal, Jezzy turns up in the Mean Streets around Narc’s corner: a friendly meeting if you made Dr. Blanc’s deal, a fight if he’s dead. Either way there’s a sex menu with her afterwards.");
        L.push("<b>Narc’s quest:</b> " + (!window.flags ? "Load a save." : questDone() ? "Done. Blanc is " + (bossAlive() ? "alive (you made his deal): meetings." : "dead: fights.") + " You " + (released() ? "let Jezzy go." : "tied Jezzy up.") : "Not finished yet."));
        if (window.flags) L.push("<b>Met on the streets:</b> " + met() + " time" + (met() === 1 ? "" : "s") + (num("TN_JZ_WINS") || num("TN_JZ_LOSSES") ? " (fights won " + num("TN_JZ_WINS") + ", lost " + num("TN_JZ_LOSSES") + ")" : ""));
        if (MK) L.push({ mk: MK.choose("odds", "<b>How often</b>", ODDS_KEYS.map(function (k) { return [k, ODDS_NAMES[k] + " (" + ODDS[k] + "%)"]; }), settings.odds, "The chance she shows up when you step into one of those streets, at most once a day.") });
        else L.push("<b>How often:</b> " + ODDS_NAMES[settings.odds] + " (" + ODDS[settings.odds] + "%)<button data-mod-act=\"odds\">Change</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"next\">Meet Her Next Step</button>");
        if (MK) {
            var out = "", buf = [];
            L.forEach(function (x) {
                if (x && x.mk != null) { if (buf.length) { out += MK.text(buf.join("\n")); buf = []; } out += x.mk; }
                else buf.push(x);
            });
            if (buf.length) out += MK.text(buf.join("\n"));
            return MK.page(out);
        }
        return L.join("\n");
    }
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
            if (key === "odds") MK.cycleTo(function () { mod.onAct("odds"); }, function () { return settings.odds; }, String(v), ODDS_KEYS.length);
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "After Narc’s quest, Jezzy turns up in the streets near Narc on Dhaal: a meeting if Dr. Blanc is alive, a fight if he’s dead, then a sex menu. Off = she doesn’t show up.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "odds") { settings.odds = ODDS_KEYS[(ODDS_KEYS.indexOf(settings.odds) + 1) % ODDS_KEYS.length]; saveSettings(); return true; }
                if (act === "next" && window.flags) setF("TN_JZ_NEXT", 1);
                return true;
            }
        });
        return true;
    }

    window.tnJezzyExtras = window.tnJezzyExtras || [];
    window.tnJezzyStreets = {
        version: "3.5",
        settings: settings,
        _test: { start: start, meetup: meetup, ambush: ambush, victory: victory, loss: loss, sexMenu: sexMenu, sceneFuck: sceneFuck, sceneRide: sceneRide, sceneSuck: sceneSuck, due: due, hookRooms: hookRooms, pageHtml: pageHtml, setFight: function (v) { fight = v; } }
    };

    var tries = 0;
    function boot() {
        P(hookRooms);
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { P(hookRooms); P(watchRoom); }, 1000);
    dbg("loaded");
})();
