/* TN ReahaNursery for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Cured Reaha's job at the Steele Tech nursery on Tavros becomes the milk bank, and Yammi
   can move to the nursery to cook, living with Reaha.

   The game already sends cured Reaha to the nursery when she leaves the crew, lists her on the
   Nursery Computer as "Milk-giver" and lists Yammi as "Head Chef", but in the cafeteria Reaha
   only cooked and Yammi never actually came. This mod fills that in:

   - Reaha's crew menu (cured): "Nursery Job" (slot 10). Ask her to work at the nursery storing
     her milk for your babies. She leaves the crew and moves there (the game's own nursery
     state, flags.REAHA_IS_CREW = 4). Needs a visit to the nursery first.
   - Nursery Cafeteria (9 AM to 5 PM, once a child lives there): Reaha runs the milk bank in
     place of the game's cooking. Her menu: Her Work, Help Feed (bottle-feed one of your babies
     with her, while you have one under two years old), Roommate (while Yammi lives there),
     Rejoin Crew.
   - Nursery foyer (when she isn't at the milk bank): her menu adds Her Work and, while Yammi
     lives there too, Her Place (visit the quarters they share).
   - Yammi's crew menu: "Nursery Cook" (slot 12). She leaves the crew (her pexiga goes with
     her, as when the game evicts her) and moves into staff quarters at the nursery with Reaha.
   - Nursery Cafeteria (7 AM to 7 PM): Yammi runs the kitchen. Her menu: Her Kitchen,
     Grab a Bite (a little energy back), Roommate, Rejoin Crew.
   - While Yammi lives at the nursery she isn't at Iced Teats on New Texas, the Codex lists her
     at Tavros Station, and the Nursery Computer's staff list shows her as Head Chef (the game's
     own entry). The cafeteria no longer says Yammi is in the nursery kitchen while she is
     really on New Texas.
   - Everything near the children is caregiving only: pumped milk, bottles and cooking.
   - Flags (in your save): TN_YAMMI_NURSERY (1 while Yammi lives at the nursery),
     TN_REAHA_NURSERY_SINCE (day she started at the milk bank),
     TN_YAMMI_NURSERY_BITE (last day Yammi fed you).
   - Turned off (Android switch): the game's own scenes come back. Reaha stays at the nursery
     (the game's state), and Yammi shows at Iced Teats again. Rejoin her there.
   - Save-load: needs nothing hooked on a character. The .mod part changes the game's code, and
     this file only reads flags and the game's own helpers.
   Needs TN_ReahaNursery_v3.3.mod. Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnReahaNursery) return;

    var MOD_ID = "TN_ReahaNursery";
    var NAME = "Reaha's Nursery Job";

    /* ---------- Mod menu switch ---------- */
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
            description: "Cured Reaha runs the milk bank at your Tavros nursery, storing her milk for your babies, and Yammi can move there to cook and live with her.",
            supportsToggle: true
        });
        return true;
    }
    if (!register()) {
        var regTries = 0;
        var regTimer = setInterval(function () { if (register() || ++regTries >= 150) clearInterval(regTimer); }, 200);
    }

    /* ---------- Helpers ---------- */
    function safe(f, d) { try { return f(); } catch (err) { return d; } }
    function hasFlags() { return typeof flags !== "undefined" && !!flags; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function say(list) {
        var first = true;
        for (var i = 0; i < list.length; i++) {
            if (list[i] === null || list[i] === undefined || list[i] === "") continue;
            output((first ? "" : "\n\n") + list[i]);
            first = false;
        }
    }
    function hour() { return safe(function () { return hours; }, 12); }
    function today() { return safe(function () { return days; }, 0); }
    function log(msg) { safe(function () { if (typeof window.tnDebugLog === "function") window.tnDebugLog("ReahaNursery: " + msg); }); }
    function pcNice() { return safe(function () { return pc.isNice(); }, true); }
    function pcMischief() { return safe(function () { return pc.isMischievous(); }, false); }
    function pcHard() { return safe(function () { return pc.isAss(); }, false); }
    function visited() { return safe(function () { return visitedNursery(); }, false); }
    function pexigaWithYammi() { return safe(function () { return pexiga.isRecruited(); }, false); }

    // The game's ChildManager is webpack module 36956 (".kd") in 0.9.169, as TN_ShekkaEggs uses it.
    var childMgr = null;
    function children() {
        if (childMgr) return childMgr;
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        safe(function () { chunks.push([["tn-reaha-nursery-" + Date.now()], {}, function (r) { req = r; }]); });
        if (typeof req !== "function") return null;
        var mod = safe(function () { return req(36956); }, null);
        if (mod && mod.kd && typeof mod.kd.numInAgeRangeMonths === "function") childMgr = mod.kd;
        return childMgr;
    }
    // Children under two years old at the nursery. -1 when the game can't say.
    function babies() {
        var cm = children();
        if (!cm) return -1;
        return safe(function () { return cm.numInAgeRangeMonths(1, 24); }, -1);
    }
    function kidsAtNursery() {
        var cm = children();
        if (!cm) return -1;
        return safe(function () { return cm.numChildrenAtNursery(); }, -1);
    }

    /* ---------- Who is where ---------- */
    function reahaHome() { return on() && safe(function () { return reaha.atNursery() && reaha.isCured(); }, false); }
    function reahaAtBank() { return reahaHome() && safe(function () { return reaha.atNurseryCafeteria(); }, false); }
    function yammiHome() {
        return on() && hasFlags() && flags.TN_YAMMI_NURSERY === 1 &&
            safe(function () { return yammi.isRecruited() && !yammi.isCrew(); }, false);
    }
    function yammiOnShift() { var h = hour(); return yammiHome() && h >= 7 && h < 19; }
    function daysAtBank() {
        if (!hasFlags()) return 0;
        if (flags.TN_REAHA_NURSERY_SINCE === undefined) flags.TN_REAHA_NURSERY_SINCE = today();
        return Math.max(0, today() - flags.TN_REAHA_NURSERY_SINCE);
    }
    function reahaStart(from) { clearOutput(); safe(function () { reaha.header(); }); author("TN"); }
    function yammiStart() { clearOutput(); safe(function () { yammi.showAll(); }); author("TN"); }
    function bothStart() {
        clearOutput();
        safe(function () { showBust(reaha.bustString(), yammi.bustString()); });
        safe(function () { showName("Reaha & Yammi"); });
        author("TN");
    }
    function next(f) { clearMenu(); addButton(0, "Next", f || mainGameMenu); }
    function plainMilk() { return safe(function () { return reaha.milkType === GLOBAL.FLUID_TYPE_MILK; }, true); }

    /* ================================================================
       Reaha: Nursery Job (her crew menu)
       ================================================================ */
    function reahaCrewButton(slot) {
        if (!on()) return;
        if (!visited()) {
            addDisabledButton(slot, "Nursery Job", "Nursery Job", "You’d need to visit your family’s nursery on Tavros Station before you could offer Reaha a job there.");
            return;
        }
        addButton(slot, "Nursery Job", reahaOffer, "Nursery Job", "Ask Reaha if she’d like to work at your nursery on Tavros Station, storing her milk for your babies. She’d leave the crew for it.");
    }

    function reahaOffer() {
        reahaStart();
        var open;
        if (pcHard()) open = "You lean against the doorframe and tell Reaha you’ve got a real job for her, if she wants it. Not on the ship: down at the Steele Tech nursery on Tavros, where your kids are growing up.";
        else if (pcMischief()) open = "You flop down on the edge of Reaha’s bed and ask how she’d feel about an honest-to-goodness job. One with a uniform and everything. Well, an apron. At the Steele Tech nursery on Tavros, where your kids are growing up.";
        else open = "You sit down on the edge of Reaha’s bed and ask how she’d feel about a real job. Not on the ship: at the Steele Tech nursery on Tavros, where your kids are growing up.";
        say([
            open,
            "Reaha’s ears flick straight up. " + q("The nursery? Like, with the babies?"),
            "You explain. Briget and her droids keep the little ones fed on the best formula credits can buy, but it’s still made in a vat. The nursery has a cozy milking room upstairs and a milk bank off the kitchen, with coolers, freezers and a rack of bottles that mostly sit empty. Somebody who makes as much milk as she does, and who actually cares about the kids drinking it, could keep it stocked every single day.",
            "For a long moment Reaha just looks at you, a hand drifting to her chest. Then her eyes go a little shiny. " + q("Back home, all the mamas said fresh milk was the best start a calf could get. I used to think that was just New Texas talking, but...") + " She sniffs and laughs at herself. " + q("Somebody needing what I make for something <b>good</b>, for once. Your babies. Yeah. Yeah, I’d love that."),
            q("Would I still get to see you?") + " she adds, quieter.",
            pcHard() ? "You tell her you’ll stop by when you’re on the station. She seems to know that’s as close to a promise as you make." :
                "You promise she’ll see you every time you’re on the station" + (pcMischief() ? ", and that you’ll expect a full report on which of your kids is the greediest." : ".") + " Reaha’s tail swishes happily.",
            yammiHome() ? "<i>“And Yammi’s there now, right? She could use a roomie,”</i> Reaha muses. <i>“Somebody’s got to keep her fridge full of milk.”</i>" : null
        ]);
        processTime(5);
        clearMenu();
        addButton(0, "Send Her", reahaSend, "Send Her", "Reaha leaves your crew and starts work at the nursery’s milk bank on Tavros Station.");
        addButton(1, "Not Yet", function () {
            reahaStart();
            output("You tell her to hold that thought; you’re not quite ready to let your favorite cow go just yet. Reaha giggles and says the offer’s always open.");
            processTime(1);
            next(function () { safe(function () { window.curedReahaApproach(); }, null) === null && mainGameMenu(); });
        }, "Not Yet", "Keep her aboard for now.");
    }

    function reahaSend() {
        reahaStart();
        var atTavros = safe(function () { return getShipLocation() === "TAVROS HANGAR"; }, false);
        say([
            "Reaha throws her arms around you, squeezing tight, then dashes off to pack. It doesn’t take her long; she never did own much. She comes back with her duffel over one shoulder and her magic milker hugged to her chest like a teddy bear.",
            atTavros ? "You walk her to the station lift and ride it down to the nursery deck with her, where Briget is waiting with a crisp new apron and a staff keycard." :
                "You book her a shuttle to Tavros and send a quick message ahead to Briget, who answers in seconds with a crisp confirmation: a staff keycard, quarters and an apron will be waiting.",
            q("I’ll make you proud, [pc.name],") + " she says before she goes. " + q("Every bottle."),
            "(<b>Reaha has left your crew to run the milk bank at your nursery on Tavros Station. You’ll find her in the Nursery Cafeteria during the day.</b>)"
        ]);
        flags.REAHA_IS_CREW = 4;
        flags.TN_REAHA_NURSERY_SINCE = today();
        safe(function () { clearCrewSleepWith("REAHA"); });
        processTime(15);
        log("Reaha sent to the nursery");
        next();
    }

    /* ================================================================
       Reaha at the milk bank (Nursery Cafeteria, in place of cooking)
       ================================================================ */
    function reahaCafeteria(slot) {
        if (!reahaHome()) return false;
        daysAtBank();
        var b = babies();
        var text = "\n\nReaha’s set up at a gleaming steel station beside the kitchen’s walk-in coolers: the nursery’s milk bank. She fills and caps a row of bottles from the jugs she brought down from the milking room upstairs, labels each one on a little printer, and racks them in the cooler";
        text += b === 0 ? ", building up a stockpile in the freezers for the next little Steele to come along." :
            " for the nurse droids to carry off at feeding time.";
        if (yammiOnShift()) text += " Every so often she trades a joke across the counter with Yammi.";
        text += " She perks up when she sees you, careful not to knock over the rack.";
        output(text);
        addButton(slot, "Reaha", reahaBankMenu, "Reaha", "Say hello to Reaha while she works.");
        return true;
    }

    function reahaBankMenu() {
        reahaStart();
        say([
            "<i>“Hey, Reaha,”</i> you say, leaning on the counter by the milk bank.",
            "Her ears flip up and her tail starts swishing. She wipes her hands on her apron" +
                (safe(function () { return reaha.isNude(); }, false) ? " (Briget insisted on the full uniform underneath it, too: blouse, slacks and sensible shoes)" : "") +
                ". " + q("Hi, [pc.name]! Come to check on the boss’s best employee?")
        ]);
        processTime(1);
        reahaMenu("bank");
    }

    function reahaMenu(from) {
        clearMenu();
        addButton(0, "Her Work", function () { reahaWorkTalk(from); }, "Her Work", "Ask Reaha how the job’s going.");
        if (from === "bank") {
            var b = babies();
            if (b === 0) addDisabledButton(1, "Help Feed", "Help Feed", "None of your kids at the nursery are small enough for a bottle right now.");
            else addButton(1, "Help Feed", reahaHelpFeed, "Help Feed", "Help Reaha give a bottle to one of your babies.");
        }
        if (yammiHome()) addButton(2, "Roommate", function () { reahaRoommateTalk(from); }, "Roommate", "Ask Reaha how living with Yammi is going.");
        if (from === "bank") addButton(3, "Rejoin Crew", reahaRejoin, "Rejoin Crew", "Bring Reaha back aboard your ship. The nurse droids will go back to formula.");
        addButton(14, "Leave", mainGameMenu);
    }

    function reahaWorkTalk(from) {
        reahaStart();
        var d = daysAtBank();
        var b = babies();
        var lines = [
            "You ask how the job’s treating her.",
            d < 3 ? q("Still figuring it all out,") + " Reaha admits, though she’s grinning ear to ear. " + q("Briget’s got a whole manual on milk handling. Like, a <i>manual</i>. Temperatures, dates, which shelf for what. I’ve read it three times!") :
                q("Honestly? Best job I’ve ever had,") + " Reaha says without a second’s pause. " + q("And I’ve had some <i>bad</i> ones."),
            q("I’m up before the kids every morning. First thing, I head up to the milking room and fill the day’s bottles, nice and fresh. Every bottle gets a label with the time on it, the droids check it, and it goes in the cooler. Oldest ones go out first, so nothing ever sits. Whatever’s extra goes into the freezer for later.") + " She pats the cooler door proudly. " + q("There’s a whole wall of it in there now."),
            plainMilk() ? null : q("The droids gave my [reaha.milkNoun] the hairy eyeball at first, but Briget had the lab run every test they’ve got. It passed all of them. Turns out the kids love it."),
            b > 0 ? q("And the babies... [pc.name], they’re so <i>little</i>. I get to give some of the bottles myself when the droids get busy. They grab right onto my finger the whole time.") + " She sighs happily. " + q("Sometimes I just stand at the window of the infant room and watch them sleep. Is that weird?") :
                b === 0 ? q("None of your kids are little enough for bottles right now, so it all goes into the freezer for whoever comes next. The older ones still get it with their cereal, though. And in the ice cream. Don’t tell Yammi I told you about the ice cream.") :
                q("The little ones drink it right up. I get to give some of the bottles myself when the droids get busy."),
            q("Oh! And Briget put me on the nursery payroll. A real paycheck, with my name on it and everything.") + " Her cheeks go pink. " + q("I bought myself a plant. It’s still alive. Mostly."),
            "You tell her you’re proud of her, and she beams brighter than the cooler lights."
        ];
        say(lines);
        processTime(10);
        reahaMenu(from);
    }

    function reahaHelpFeed() {
        reahaStart();
        safe(function () { showName("Feeding\nTime"); });
        say([
            "<i>“Wanna help with the next feeding?”</i> Reaha asks, already pulling two bottles from the cooler and setting them in a warmer. When the little lights go green she tests a drop on her wrist, nods, and hands you one.",
            "She leads you down the pastel corridor to the infant room, where a nurse droid glides over with one of your little ones bundled in a soft blanket and settles the baby in your arms. Reaha takes another from the next crib and drops into the rocking chair beside yours like she’s done it a hundred times. She probably has.",
            q("Tilt it a little more. There you go,") + " she coaches, watching you line the bottle up. Your baby latches on to it at once, tiny hands curling around the bottle, eyes fixed on your face. " + q("See? They know who you are."),
            "For a while the only sounds are soft gulps and the creak of the rocking chairs. Reaha hums something slow and twangy, probably a New Texas lullaby, while she feeds the little one in her arms. When your bottle runs dry she shows you how to hold the baby against your shoulder and pat their back until a tiny burp comes out, and she laughs quietly when it does.",
            "By the end your baby is sound asleep against you, milk-drunk and perfectly content. You lay them back in their crib and tuck the blanket in. Reaha does the same, then lingers at the rail with a soft smile.",
            q("That’s my favorite part,") + " she whispers. " + q("Every time.")
        ]);
        processTime(30);
        clearMenu();
        addButton(0, "Next", reahaBankMenu);
    }

    function reahaRoommateTalk(from) {
        reahaStart();
        say([
            "You ask how she and Yammi are getting along.",
            q("Really good!") + " Reaha says. " + q("We’ve got two rooms off a little common room in the staff wing. She cooks, I keep the fridge full of milk, and we split the cleaning. Mostly. She leaves pots soaking for <i>days</i>.") + " She rolls her eyes, but she’s smiling.",
            q("She’s got her water tank set up in the bathroom, so I have to knock first or I get splashed. And she makes me try every new recipe before the kids get it. I think I’ve gained five pounds."),
            q("We watch holo-dramas on her nights off. She yells at the screen. It’s the best."),
            "Reaha hugs her middle, looking a little bashful. " + q("I never really had a friend I lived with before. Beth’s girls were... not that. This is nice.")
        ]);
        processTime(5);
        reahaMenu(from);
    }

    function reahaRejoin() {
        reahaStart();
        say([
            "You lean on the counter and ask if she’s ready to come back aboard your ship.",
            "Reaha blinks, then looks down at the rack of bottles in front of her. " + q("Back on the ship? With you?") + " Her tail swishes, and she bites her lip. " + q("I’ll miss this. But yeah. If you want me back, I’m there."),
            "She spends a few minutes showing the nurse droids where everything is and filling the freezer with as much as she can manage, then hangs her apron on a hook by the milk bank with a little pat." +
                (yammiHome() ? " On the way out she stops to hug Yammi, who makes her promise to come back for movie night." : "") +
                " She says she’ll meet you aboard ship.",
            "(<b>Reaha has rejoined your crew!</b>)"
        ]);
        flags.REAHA_IS_CREW = 1;
        processTime(15);
        next();
    }

    /* ---------- Reaha's foyer menu (when she isn't at the milk bank) ---------- */
    function reahaFoyerButtons(slot) {
        if (!reahaHome()) return;
        addButton(slot, "Her Work", function () { reahaWorkTalk("foyer"); }, "Her Work", "Ask Reaha how the job’s going.");
        if (yammiHome()) addButton(slot + 1, "Her Place", herPlace, "Her Place", "Go see the quarters Reaha shares with Yammi.");
    }

    function herPlace() {
        var yHome = !yammiOnShift();
        if (yHome) bothStart(); else reahaStart();
        var lines = [
            "Reaha takes your hand and leads you through a door marked STAFF ONLY, down a short hall to a plain door with two nameplates: <b>Reaha</b> and <b>Yammi</b>, the second one decorated with a little doodled ice cream cone.",
            "It’s cozy inside. Two small bedrooms open off a common room with a squashy couch facing a holoscreen and a kitchenette that has clearly been taken over by someone who cooks for a living: spice jars three deep, pots hanging from every hook. The fridge is lined with neatly labeled bottles of Reaha’s milk, and a potted plant that has seen better days sits on the windowsill. Through the bathroom door you can see the blue glow of a big water tank.",
            pexigaWithYammi() ? "[pexiga.name] is curled up asleep on a cushion in the corner." : null
        ];
        if (yHome) {
            lines.push("Yammi’s at the stove when you come in, stirring something that smells incredible. " + q("Boss! You’re just in time,") + " she says, waving her spoon at the couch. " + q("Sit. Eat. Reaha, get the bowls."));
            lines.push("The three of you end up squeezed onto the couch with steaming bowls of stew, watching the tail end of some melodrama that Yammi has very strong opinions about. Reaha leans on your shoulder; Yammi provides running commentary. It’s about as homey as anything you’ve felt since you set out on Dad’s quest.");
            lines.push("When the credits roll, Yammi collects the bowls and Reaha walks you back to the foyer, still giggling about the ending.");
            safe(function () { pc.energy(15); });
        } else {
            lines.push(q("Yammi’s still running the kitchen, so it’s just us for now,") + " Reaha says, showing you around with obvious pride. She points out her room, the plant (" + q("still alive!") + "), and the chore chart on the fridge where, according to the little stickers, Reaha is winning.");
            lines.push("You stay a while, chatting on the couch, before she walks you back to the foyer.");
        }
        say(lines);
        processTime(yHome ? 45 : 20);
        next();
    }

    /* ================================================================
       Yammi: Nursery Cook (her crew menu)
       ================================================================ */
    function yammiCrewButton(slot) {
        if (!on()) return;
        if (hasFlags() && flags.TN_YAMMI_NURSERY !== undefined && safe(function () { return yammi.isCrew(); }, false)) delete flags.TN_YAMMI_NURSERY;
        if (!visited()) {
            addDisabledButton(slot, "Nursery Cook", "Nursery Cook", "You’d need to visit your family’s nursery on Tavros Station before you could send Yammi to cook there.");
            return;
        }
        addButton(slot, "Nursery Cook", yammiOffer, "Nursery Cook", "Ask Yammi if she’d like to run the kitchen at your nursery on Tavros Station and live there with Reaha. She’d leave the crew for it.");
    }

    function yammiOffer() {
        yammiStart();
        var rHome = reahaHome();
        say([
            "You ask Yammi how she’d feel about cooking for a different crowd for a while. A smaller one. Much, much smaller.",
            "She narrows her eyes. " + q("Boss. Are you calling the crew short?"),
            "You laugh and explain: the Steele Tech nursery on Tavros, where your kids are growing up. The cafeteria’s run by server bots, and while the bots are very good at heating things up, nobody there has ever actually <i>cooked</i>.",
            "Yammi’s mouth falls open. " + q("They’re feeding your kids <i>reheated</i> food? Oh, no. No, no, no.") + " She’s already untying her apron. " + q("Picky toddlers. Growing teenagers. Every species in the galaxy with different tastebuds.") + " She grins. " + q("That’s a challenge, Boss. I love a challenge."),
            rHome ? "You mention there’s a spare bed in the staff quarters Reaha’s been living in. Yammi brightens even more. " + q("The cow-girl? Oh, she’s sweet. And she makes her own milk, so I’ll never run out for baking. Deal.") :
                "You mention the staff quarters have room for two, and that Reaha might end up working at the milk bank there someday. " + q("Then I’ll make sure there’s a bed ready for her,") + " Yammi says.",
            q("You sure you can get by on ration bars without me, though?")
        ]);
        processTime(5);
        clearMenu();
        addButton(0, "Send Her", yammiSend, "Send Her", "Yammi leaves your crew to cook at the nursery on Tavros Station" + (rHome ? " and live with Reaha." : "."));
        addButton(1, "Not Yet", function () {
            yammiStart();
            output("You tell her you’re not ready to give up her cooking just yet. " + q("Good answer, Boss,") + " she says, retying her apron.");
            processTime(1);
            next(function () { safe(function () { window.yammiInTheKitchen(); }, null) === null && mainGameMenu(); });
        }, "Not Yet", "Keep her aboard for now.");
    }

    function yammiSend() {
        yammiStart();
        say([
            "Yammi packs her knives first, then her spices, then, as an afterthought, her clothes." +
                (pexigaWithYammi() ? " [pexiga.name] trails after her, as always." : ""),
            q("Don’t you dare let the galley go to waste,") + " she says at the airlock, poking you in the chest. " + q("And come visit. I’ll feed you properly.") + " She gives you a kiss on the cheek and heads off for Tavros.",
            "(<b>Yammi " + (pexigaWithYammi() ? "and [pexiga.name] are" : "is") + " no longer on your crew. You can find Yammi running the Nursery Cafeteria on Tavros Station during the day.</b>)"
        ]);
        flags.YAMMI_IS_CREW = 0;
        flags.TN_YAMMI_NURSERY = 1;
        safe(function () { clearCrewSleepWith("YAMMI"); });
        processTime(10);
        log("Yammi sent to the nursery");
        next();
    }

    /* ---------- Yammi in the Nursery Cafeteria ---------- */
    // Called in place of the game's "Yammi’s hanging out in the kitchen" line. True when handled.
    function yammiKitchenLine() {
        if (!on()) return false;
        if (yammiOnShift()) output(" Yammi runs the kitchen these days, stirring a big pot of something that smells amazing while the server bots ferry plates out to the kids’ tables. She waves her ladle at you.");
        else if (yammiHome()) output(" The kitchen is closed for the night, counters wiped down and pots hung up. Yammi must be back in her quarters.");
        return true;
    }

    function yammiCafeteria(slot) {
        if (!yammiOnShift()) return false;
        addButton(slot, "Yammi", yammiNurseryMenuIntro, "Yammi", "See what’s cooking.");
        return true;
    }

    function yammiNurseryMenuIntro() {
        yammiStart();
        say([
            "You lean over the pass-through. Yammi tastes something from a wooden spoon, adds a pinch of something else, and finally looks up.",
            q("Boss! Hungry? Course you are. Everybody’s hungry when they walk in here.")
        ]);
        processTime(1);
        yammiNurseryMenu();
    }

    function yammiNurseryMenu() {
        clearMenu();
        addButton(0, "Her Kitchen", yammiKitchenTalk, "Her Kitchen", "Ask how cooking for the kids is going.");
        addButton(1, "Grab a Bite", yammiBite, "Grab a Bite", "Let Yammi feed you.");
        addButton(2, "Roommate", yammiRoommateTalk, "Roommate", "Ask how living with Reaha is going.");
        addButton(3, "Rejoin Crew", yammiRejoin, "Rejoin Crew", "Bring Yammi back aboard your ship.");
        addButton(14, "Leave", mainGameMenu);
    }

    function yammiKitchenTalk() {
        yammiStart();
        var k = kidsAtNursery();
        say([
            "You ask how the kitchen’s treating her.",
            q("Hardest job I’ve ever had, and I once ran Iced Teats by myself during a bull convention,") + " Yammi says, pointing her spoon at you. " + q("You know how many species you’ve got running around here? I’ve got a wall chart. Allergies, tastebuds, who can’t have chocolate, who <i>only</i> wants chocolate."),
            k > 1 ? q("But you should see their faces when it’s pancake day. Worth every second.") : q("The little one’s a picky eater, but I’m winning. Slowly."),
            reahaHome() ? q("And Reaha keeps me stocked with the freshest milk on the station. My custard’s never been better. Don’t tell the bots, but the kids like it way more than anything they used to reheat.") :
                q("I’ve got the dairy delivered for now. If Reaha ever comes to run the milk bank, though, my custard’s going to be legendary."),
            "She looks around her kitchen with obvious pride. " + q("Thanks for this, Boss. Really.")
        ]);
        processTime(10);
        yammiNurseryMenu();
    }

    function yammiBite() {
        yammiStart();
        if (hasFlags() && flags.TN_YAMMI_NURSERY_BITE === today()) {
            output("Yammi raps your knuckles with her spoon. " + q("You already ate today, Boss. Come back tomorrow."));
            processTime(1);
            yammiNurseryMenu();
            return;
        }
        say([
            "Yammi sets a bowl in front of you before you’ve finished saying yes: thick, savory stew with fresh bread on the side, the same thing the older kids are having today, " + q("only with grown-up spices.") + " It’s fantastic.",
            "You clean the bowl. Yammi looks smug about it."
        ]);
        if (hasFlags()) flags.TN_YAMMI_NURSERY_BITE = today();
        safe(function () { pc.energy(25); });
        processTime(15);
        yammiNurseryMenu();
    }

    function yammiRoommateTalk() {
        yammiStart();
        if (reahaHome()) {
            say([
                "You ask how sharing quarters with Reaha is going.",
                q("Oh, she’s a sweetheart,") + " Yammi says. " + q("Little messy. Very loud when she sings in the morning. But she’s up before the kids, so somebody’s got to be.") + " She chuckles. " + q("She keeps the fridge full of milk and tries everything I make. Best taste tester I’ve ever had. Never says anything’s bad."),
                q("We do holo-drama night when I’m off. She cries at <i>everything</i>. I cry at the good ones.") + " She shrugs, smiling. " + q("It’s nice having somebody to come home to.")
            ]);
        } else {
            say([
                "You ask about the quarters.",
                q("Quiet,") + " Yammi says. " + q("Too quiet. I made up the spare bed for Reaha, but it’s still empty. If she ever needs a place to land, it’s hers.")
            ]);
        }
        processTime(5);
        yammiNurseryMenu();
    }

    function yammiRejoin() {
        yammiStart();
        say([
            "You ask if she’s ready to come back to the ship’s galley.",
            q("Oh thank goodness, I was starting to worry you were living on ration bars,") + " Yammi says. She spends a few minutes leaving the server bots very, very detailed instructions, then hangs up her apron." +
                (reahaHome() ? " On the way out she hugs Reaha and promises to come back for holo-drama night." : ""),
            "(<b>Yammi " + (pexigaWithYammi() ? "and [pexiga.name] have" : "has") + " rejoined your crew!</b>)"
        ]);
        flags.YAMMI_IS_CREW = 1;
        delete flags.TN_YAMMI_NURSERY;
        processTime(10);
        next();
    }

    window.tnReahaNursery = {
        version: "3.3",
        crewButton: function (slot) { safe(function () { reahaCrewButton(slot); }); },
        cafeteria: function (slot) { return safe(function () { return reahaCafeteria(slot); }, false); },
        foyerButtons: function (slot) { safe(function () { reahaFoyerButtons(slot); }); },
        yammiCrewButton: function (slot) { safe(function () { yammiCrewButton(slot); }); },
        yammiAtNursery: function () { return safe(yammiHome, false); },
        yammiKitchenLine: function () { return safe(yammiKitchenLine, false); },
        yammiCafeteria: function (slot) { return safe(function () { return yammiCafeteria(slot); }, false); },
        // for testing
        _babies: babies,
        _reahaAtBank: reahaAtBank
    };
})();
