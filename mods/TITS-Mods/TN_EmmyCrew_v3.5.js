/* TN Emmy Crew for Trials in Tainted Space (Modv3.5, checked against 0.9.169 and 0.9.171).
   Emmy, the jackal-morph KihaCorp rep in Kressia on Myrellion, can join Steele's crew.

   - Only once Steele and Emmy are lovers (Nest's ask): the game's own choice when you give her
     the flower, "Pleased" (her boyfriend or girlfriend, EMMY_BF) or the polyamorous answer
     (EMMY_POLY), and she hasn't banned you from the shop (EMMY_BANNED).
   - Her shop menu gets "Join Crew?" (first free slot 6-13). While her own quest is partway
     through (the gem, the implant email, the harness being built), she wants to finish that at
     the shop first, and the button says so.
   - Her contract has a 40,000-credit early-exit penalty (the game's own number, from her
     "Crew Invite" talk). Steele pays it ("Buy Out"). KihaCorp keeps her on as a freelance field
     rep, so she still sells their catalog from your ship.
   - On the ship: an "Emmy" button in the crew list with Talk (Leaving KihaCorp, Her Cabin,
     Your Gear, Home, The Implant once you know of it, Us), Shop (her KihaCorp stock at the
     same prices), Trade (she buys weapons, shields and accessories, as at her counter), Sex
     (Fuck Her, Get Knotted, Sixty-Nine), Appearance and Send Away.
   - Send Away: she goes back to her old counter in Kressia as a field rep between trips, and
     her menu there gets "Come Aboard" (no second buyout).
   - While she's aboard, her counter is run by a KihaCorp sales VI and the game's Emmy button
     isn't there.
   - Crew Party: she can be put in a Party slot as a Tech Specialist who mixes in Mercenary
     picks (like Kase). When she joins she gets a Salamander pistol, a jolthammer and an Ozone
     Aegis from her own stock if she has none.
   - Flags (in your save): TN_EMMY_CREW (1 aboard, 2 back at her counter; unset = never
     recruited), TN_EMMY_BOUGHT (buyout paid), TN_EMMY_TALKS (topics heard), TN_EMMY_SEX
     (times).

   Needs TN_EmmyCrew_v3.5.mod. Toggle: Android Mods / TN Mod Settings > "Emmy Crew".
   Turned off, Emmy is back at her counter as the game has her and doesn't count as crew;
   every flag is kept for when you turn it on again.

   Written by Claude at TechyNest's behest. In-game author: Neston. */
(function () {
    "use strict";
    if (window.tnEmmyCrew) return;

    var MOD_ID = "TN_EmmyCrew";
    var NAME = "Emmy Crew";
    var BUYOUT = 40000;
    var CREW = 1, COUNTER = 2;
    var STOCK = ["HLKihaCorpTent", "SalamanderRifle", "SalamanderPistol", "SalamanderDuster", "SalamanderShield",
        "ShieldwallStaff", "VampBlade", "LavaSaber", "Jolthammer", "OzoneAegis", "SalamanderDefenseSystem"];

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [EmmyCrew] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[EmmyCrew] " + msg); } catch (e) {}
    }
    function on() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function EM() { return P(function () { return window.chars.EMMY; }, null) || window.emmy || null; }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function q(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }
    function para(text) { window.output("\n\n" + text); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function mf(m, f) { return P(function () { return PC().mf(m, f); }, f); }
    function time(m) { P(function () { window.processTime(m); }); }
    function next(fn) { window.clearMenu(); window.addButton(0, "Next", fn || window.mainGameMenu); }
    function btnFunc(slot) {
        var b = P(function () { return window.ui.state.buttons[slot]; }, null);
        return b && typeof b.func === "function" ? b.func : null;
    }
    function freeSlot(from, to) {
        for (var i = from; i <= to; i++) {
            var s = i;
            if (!P(function () { return window.hasButton(s); }, false) && !btnFunc(s)) return s;
        }
        return -1;
    }
    function credits() { return num(P(function () { return PC().credits; }, 0)); }
    function scene() {
        window.clearOutput(); window.clearMenu();
        P(function () { EM().showAll(); });
        P(function () { window.showBust("EMMY"); });
        P(function () { window.showName("Emmy"); });
        P(function () { window.author("Neston"); });
    }

    /* ---------- State ---------- */
    function st() { return num(F().TN_EMMY_CREW); }
    function aboard() { return on() && st() === CREW; }
    function lovers() {
        var f = F();
        return (f.EMMY_BF === 1 || f.EMMY_POLY === 1) && f.EMMY_BANNED !== 1;
    }
    function poly() { return F().EMMY_POLY === 1; }
    function quest() { return F().EMMY_QUEST; }
    function harness() { var qq = quest(); return qq !== undefined && qq >= 6; }
    function knowsImplant() { var qq = quest(); return qq !== undefined && qq >= 3; }
    // Her own quest is partway: the gem (2), the implant email (3), the harness being paid for or built (4, 5).
    function midQuest() { var qq = quest(); return qq === 2 || qq === 3 || qq === 4 || qq === 5; }
    function questStep() {
        var qq = quest();
        if (qq === 2) return "She still wants the gem she asked you for.";
        if (qq === 3) return "She still wants to talk about her implant at the shop.";
        if (qq === 4) return "She still wants to sort out the harness with you at the shop.";
        return "Her harness hasn’t been picked up from the shop yet.";
    }
    function shipFull() { return P(function () { return window.fullCrew(); }, false); }
    function talked(k) { return (num(F().TN_EMMY_TALKS) & k) !== 0; }
    function markTalk(k) { F().TN_EMMY_TALKS = num(F().TN_EMMY_TALKS) | k; }
    function sexed() { F().TN_EMMY_SEX = num(F().TN_EMMY_SEX) + 1; }

    /* ---------- Body helpers ---------- */
    function body(o) {
        var pc = PC();
        if (P(function () { return pc.isTaur(); }, false)) return o.taur !== undefined ? o.taur : o.biped;
        if (P(function () { return pc.isNaga(); }, false)) return o.naga !== undefined ? o.naga : o.biped;
        return o.biped;
    }
    function isTaur() { return P(function () { return PC().isTaur(); }, false); }
    function hasCock() { return P(function () { return PC().hasCock(); }, false); }
    function hasPussy() { return P(function () { return PC().hasVagina(); }, false); }
    function hasGenitals() { return hasCock() || hasPussy(); }
    function capacity() { return num(P(function () { return EM().vaginalCapacity(0); }, 500)); }
    function fitIdx() { return P(function () { return PC().cockThatFits(capacity()); }, -1); }
    function cockD(i) { return P(function () { return PC().cockDescript(i); }, "cock"); }
    function cockHead(i) { return P(function () { return PC().cockHead(i); }, "tip"); }
    function pussyD() { return P(function () { return PC().vaginaDescript(0); }, "pussy"); }
    function assD() { return P(function () { return PC().assholeDescript(); }, "ass"); }
    function nipD() { return P(function () { return PC().nippleDescript(0); }, "nipple"); }
    function hips() { return P(function () { return PC().hipsDescript(); }, "hips"); }
    function nm() { return P(function () { return PC().short; }, "Steele"); }
    function exposed() { return P(function () { return PC().isCrotchExposed(); }, false); }
    function strip() { return exposed() ? "You don’t have anything in the way to take off, which she notices with a low whistle." : "You peel out of your gear while she watches, and she lets out a low whistle at every piece that hits the floor."; }
    function cumPc() { P(function () { PC().orgasm(); }); }
    function cumEmmy() { P(function () { EM().orgasm(); }); }
    function lust(n) { P(function () { PC().changeLust(n); }); }

    /* ---------- Gear she brings ---------- */
    function item(cls) { return P(function () { return window.Serialization.loadSaveObject({ classInstance: cls, quantity: 1 }); }, null); }
    function emptySlot(it) { return !it || P(function () { return it.shortName === "" || it.getClassName() === "EmptySlot"; }, false); }
    function kitUp() {
        var e = EM();
        if (!e) return;
        P(function () {
            var eq = e.inventory.equippedItems;
            if (emptySlot(eq.rangedWeapon)) { var r = item("SalamanderPistol"); if (r) eq.rangedWeapon = r; }
            if (emptySlot(eq.meleeWeapon)) { var m = item("Jolthammer"); if (m) eq.meleeWeapon = m; }
            if (emptySlot(eq.shield)) { var s = item("OzoneAegis"); if (s) eq.shield = s; }
        });
    }

    /* ---------- Her shop menu in Kressia ---------- */
    function shopButton() {
        if (!on() || st() === CREW || F().EMMY_BANNED === 1) return;
        var slot = freeSlot(6, 13);
        if (slot < 0) return;
        if (!lovers()) { window.addDisabledButton(slot, "Join Crew?", "Join Crew?", "Only once you and Emmy are lovers."); return; }
        var back = st() === COUNTER;
        var cap = back ? "Come Aboard" : "Join Crew?";
        if (midQuest()) { window.addDisabledButton(slot, cap, cap, questStep() + " Finish that first, then ask her."); return; }
        if (P(function () { return EM().bellyRating() >= 40; }, false)) { window.addDisabledButton(slot, cap, cap, "Emmy is far too full to think about anything right now."); return; }
        if (shipFull()) { window.addDisabledButton(slot, cap, cap, "You don’t have a free crew room on your ship."); return; }
        if (back) window.addButton(slot, cap, comeAboard, cap, "Ask Emmy to move back aboard your ship.");
        else window.addButton(slot, cap, askJoin, cap, "Ask Emmy to leave KihaCorp’s counter and join your crew.");
    }
    function askJoin() {
        scene();
        var asked = F().EMMY_CREW_REQUESTED !== undefined;
        out("You lean on the counter and tell Emmy you’ve been thinking about the two of you. " + (asked ? "You bring up what she said when you first asked about crewing with you, and you tell her you’re still determined." : "You tell her you’d like her on your ship, full time, as crew and as your " + (poly() ? "lover" : mf("girlfriend", "girlfriend")) + ".") + " Her ears go straight up, and for once she doesn’t have a quip ready. She looks around the empty store as if a manager might be hiding behind the shieldwall display.");
        para(q("You’re serious.") + " She comes around the counter and takes both your hands, and her tail is already thumping against the nearest rack. " + q("You’re actually serious. I would love that, " + nm() + ". I would love that so much I’m a little scared of it.") + " Then her face falls a little. " + q("There’s the contract, though."));
        para(q("KihaCorp doesn’t let reps just walk away from a frontier posting. If I quit before my term’s up, I owe them an early exit penalty of " + BUYOUT.toLocaleString("en-US") + " credits.") + " She winces. " + q("I don’t have anywhere near that. Every credit I make goes into guns, toys and rent.") + " Her thumbs rub circles on the backs of your hands. " + q("I’m not asking you to pay it. I’m just telling you why I can’t say yes by myself."));
        window.clearMenu();
        if (credits() >= BUYOUT) window.addButton(0, "Buy Out", payBuyout, "Buy Out", "Pay KihaCorp the " + BUYOUT.toLocaleString("en-US") + "-credit penalty so Emmy can join your crew.");
        else window.addDisabledButton(0, "Buy Out", "Buy Out", "You need " + BUYOUT.toLocaleString("en-US") + " credits to pay her penalty.");
        window.addButton(1, "Not Now", notNow, "Not Now", "Tell her you’ll come back to it.");
    }
    function notNow() {
        scene();
        out("You tell her you’ll have to come back to it. Emmy squeezes your hands before she lets go. " + q("I’m not going anywhere, hero. Literally. I’m contractually not allowed to.") + " She hops back up onto the counter and crosses her legs, grinning, though her tail takes a while to settle down.");
        time(5);
        next(function () { P(function () { window.backToEmmyMain(); }); });
    }
    function payBuyout() {
        scene();
        P(function () { PC().credits -= BUYOUT; });
        F().TN_EMMY_BOUGHT = 1;
        F().TN_EMMY_CREW = CREW;
        F().TN_EMMY_JOIN_TS = P(function () { return window.GetGameTimestamp(); }, 0);
        kitUp();
        dbg("recruited, buyout paid");
        out("You pull out your Codex and tell her to call her regional manager. Emmy stares at you, then at the Codex, then at you again, and then she lets out a whoop that rattles the display cases. She grabs the counter terminal and punches in a call code with shaking fingers. You lean in next to her so the manager can see the transfer go through.");
        para("The call is short. A tired-looking ausar in a KihaCorp blazer watches " + BUYOUT.toLocaleString("en-US") + " credits land in the company’s account and sighs like this happens every week. " + q("Fine. Your exit is paid, Ms. Emmata.") + " Emmy’s ears pin back at the name, but she doesn’t say a word. " + q("Sales wants me to tell you one more thing, though. Your numbers out here were the best in the sector, so if you want a freelance field rep license, you can keep selling our catalog from wherever you end up."));
        para(q("Deal,") + " Emmy says so fast the manager flinches. The screen goes dark, and she turns to you with the biggest grin you’ve ever seen on a jackal. " + q("You just bought me, " + nm() + ". Do you have any idea how hot that is?") + " She kisses you hard enough to bend you back over the counter. " + q("Give me an hour to pack my guns and my toys, and then I’m yours."));
        para("True to her word, she turns up at your ship an hour later with two hardcases of sample stock, a duffel bag that clinks, and a pistol on each hip. She looks around your airlock like it’s the best store she’s ever walked into. " + q("So, Captain. Where do I sleep, and how far is it from your bed?") + " She doesn’t wait for an answer before she starts down the corridor.");
        para("<b>Emmy has joined your crew!</b> She still sells KihaCorp gear as a freelance rep: look for <b>Shop</b> in her menu.");
        time(65);
        next(window.mainGameMenu);
    }
    function comeAboard() {
        scene();
        F().TN_EMMY_CREW = CREW;
        kitUp();
        out("You ask Emmy if she’s ready to come back aboard. She’s already pulling her hardcases out from behind the counter before you finish the question. " + q("Ready? I’ve been ready since you dropped me off.") + " She flips the counter’s sign to <i>Back Soon</i> and hooks her arm through yours.");
        para("<b>Emmy is back aboard your ship.</b>");
        time(30);
        next(window.mainGameMenu);
    }

    /* ---------- Her counter while she's aboard ---------- */
    var counterHooked = false;
    function hookCounter() {
        if (counterHooked) return true;
        var orig = window.emmyBonusNotes;
        if (typeof orig !== "function") return false;
        if (orig.__tnEmmyCrew) { counterHooked = true; return true; }
        var w = function () {
            if (aboard()) {
                para("Emmy’s old counter is staffed by a KihaCorp sales VI now, a flickering hologram of a smiling ausar in a company blazer that only wants to talk about extended warranties. The good stuff in the cases is still behind glass. Emmy sells it herself now, from your ship.");
                return false;
            }
            return orig.apply(this, arguments);
        };
        w.__tnEmmyCrew = true;
        window.emmyBonusNotes = w;
        counterHooked = true;
        return true;
    }

    /* ---------- Crew list ---------- */
    function crewCount() { return aboard() ? 1 : 0; }
    function crewBlurb(slot) {
        if (!aboard()) return "";
        window.addButton(slot, "Emmy", crewApproach, "Emmy", "Your jackaless gunsmith and lover.");
        return "\n\n" + pick([
            "Emmy has taken over a corner of the cargo hold as her workshop. You can hear her humming over the whine of a power driver and the click of a gun being put back together.",
            "Emmy is in her cabin with the door open, lying on her bunk in an unzipped jumpsuit and reading a weapons catalog like it’s a romance novel.",
            "Emmy is in the galley, sitting on the counter with a mug of something hot, her tail swishing every time someone walks past."]);
    }
    function crewApproach() {
        scene();
        out(pick([
            "Emmy looks up when you walk over and her whole face brightens. " + q("Hey, hero. Need a gun, a hand or something a little more personal?"),
            "Emmy sets down the rifle she’s been cleaning and stretches, making sure you get a good look at everything the jumpsuit is straining to hold in. " + q("Captain. What can I do for you?"),
            "Emmy spots you and her tail starts going. " + q("There you are. I was just thinking about you. Mostly about you naked, but still."),
            "Emmy is bent over her workbench and doesn’t notice you until you’re right behind her. She jumps, then laughs and leans back against you. " + q("Don’t sneak up on an armed woman, " + nm() + ".")]));
        crewMenu();
    }
    function crewMenu() {
        window.clearMenu();
        window.addButton(0, "Talk", talkMenu, "Talk", "Talk with Emmy.");
        window.addButton(1, "Shop", shipShop, "Shop", "Buy KihaCorp gear from her sample stock.");
        window.addButton(2, "Trade", shipTrade, "Trade", "Sell her your old weapons, shields and accessories.");
        if (!hasGenitals()) window.addDisabledButton(3, "Sex", "Sex", "You don’t have any genitals for her to play with.");
        else if (P(function () { return EM().bellyRating() >= 40; }, false)) window.addDisabledButton(3, "Sex", "Sex", "Emmy is far too full for that right now.");
        else window.addButton(3, "Sex", sexMenu, "Sex", "See if Emmy is in the mood. She usually is.");
        window.addButton(4, "Appearance", function () { window.clearOutput(); appearance(); next(crewApproach); }, "Appearance", "Take a good look at her.");
        window.addButton(10, "Send Away", sendAway, "Send Away", "Send her back to her old counter in Kressia. She’ll work it as a field rep and wait for you.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function sendAway() {
        scene();
        out("You tell Emmy you need her cabin for a while. Her ears droop, but she nods. " + q("I get it. Ships are small.") + " She kisses you on the cheek and starts packing her sample cases. " + q("I’ll go work my old counter in Kressia as a field rep. Come get me when you miss me, and don’t take too long."));
        F().TN_EMMY_CREW = COUNTER;
        time(20);
        next(window.mainGameMenu);
    }

    /* ---------- Shop and trade on the ship ---------- */
    var saved = null;
    function restoreKeeper() {
        var e = EM();
        if (!e || !saved) return;
        P(function () { delete e.onLeaveBuyMenu; });
        P(function () { e.keeperBuy = saved.buy; });
        P(function () { e.keeperSell = saved.sell; });
        P(function () { e.typesBought = saved.types; });
        saved = null;
    }
    function borrowKeeper(buyText, sellText, types) {
        var e = EM();
        if (!saved) saved = { buy: e.keeperBuy, sell: e.keeperSell, types: e.typesBought };
        e.keeperBuy = buyText;
        e.keeperSell = sellText;
        e.typesBought = types;
        e.onLeaveBuyMenu = function () { restoreKeeper(); crewApproach(); };
    }
    function stockClasses() {
        var list = [];
        STOCK.forEach(function (cls) { var it = item(cls); if (it && it.constructor) list.push(it.constructor); });
        return list;
    }
    function shipShop() {
        var e = EM();
        if (!e) return;
        scene();
        borrowKeeper(q("Step into my office,") + " Emmy says, flipping open her sample cases on the workbench. " + q("Same catalog, same prices. I don’t give discounts to " + (poly() ? "lovers" : mf("boyfriends", "girlfriends")) + ". I give them much better things.") + "\n", saved ? saved.sell : e.keeperSell, []);
        P(function () { window.showShop({ items: stockClasses(), shopkeeper: e }); });
    }
    function shipTrade() {
        var e = EM();
        if (!e) return;
        scene();
        var types = P(function () { return [window.GLOBAL.MELEE_WEAPON, window.GLOBAL.RANGED_WEAPON, window.GLOBAL.SHIELD, window.GLOBAL.ACCESSORY]; }, []);
        borrowKeeper(saved ? saved.buy : e.keeperBuy, q("Show me what you’ve got,") + " Emmy says, pulling a box out from under her workbench. " + q("I can still move used gear through my old contacts. It’s under the table, of course. I just don’t have a table anymore.") + "\n", types);
        P(function () { window.showShop({ items: [], shopkeeper: e, shopMode: 1 }); });
    }

    /* ---------- Appearance ---------- */
    function appearance() {
        P(function () { window.showBust("EMMY"); window.showName("Emmy"); });
        var e = EM();
        var belly = num(P(function () { return e.bellyRating(); }, 0));
        out("Emmy is a jackal-morph herm a little over five and a half feet tall, with tawny fur, black markings and a long jackal’s muzzle. Her black hair falls past her shoulders, her tall ears twitch at every sound on the ship, and her eyes are a bright, clear blue. Her lips are black and full, and she has a habit of licking them when she looks at you.");
        para("She still wears her white and black KihaCorp jumpsuit, though she keeps it unzipped a lot more on your ship. It clings to hips and an ass built for grabbing and to a pair of heavy breasts with fat black nipples that poke right through the fabric." + (belly >= 20 ? " Her belly is round and sloshing, stuffed with her own cum." : ""));
        para("Between her legs hangs a sheath and a pair of balls as big as oranges, and when she’s hard, which is most of the time, fifteen inches of tapered black jackal cock climbs up between her breasts with a thick knot at its base. Below her balls sits a plump black pussy that’s usually wet." + (harness() ? " The herm harness you bought her is still wrapped around her hips, ready for you to push its buttons from your Codex." : ""));
        para("Her real name is Emmata, and she’d rather you forgot it. She came up as an ausar before she modded herself into a jackal, and now she’s your crew’s gunsmith, a freelance KihaCorp rep and the flirtiest person on your ship.");
    }

    /* ---------- Talk ---------- */
    var TOPIC = { quit: 1, cabin: 2, gear: 4, home: 8, implant: 16, us: 32 };
    function talkMenu() {
        scene();
        out("Emmy gives you her full attention, which in her case means she stops fidgeting with a gun part and starts fidgeting with her zipper.");
        talkButtons();
    }
    function talkButtons() {
        window.clearMenu();
        window.addButton(0, "Leaving KihaCorp", function () { talk("quit"); }, "Leaving KihaCorp", "Ask how she feels about leaving the counter behind.");
        window.addButton(1, "Her Cabin", function () { talk("cabin"); }, "Her Cabin", "Ask what she’s done with her cabin.");
        window.addButton(2, "Your Gear", function () { talk("gear"); }, "Your Gear", "Ask what she thinks of your weapons.");
        window.addButton(3, "Home", function () { talk("home"); }, "Home", "Ask if she ever thinks about going home to the ausar.");
        if (knowsImplant()) window.addButton(4, "The Implant", function () { talk("implant"); }, "The Implant", "Ask about KihaCorp’s libido implant, now that she’s off the counter.");
        else window.addDisabledButton(4, "Locked", "Locked", "You don’t know her well enough for this yet.");
        window.addButton(5, "Us", function () { talk("us"); }, "Us", "Talk about the two of you.");
        window.addButton(14, "Back", crewApproach);
    }
    function talk(k) {
        scene();
        markTalk(TOPIC[k]);
        if (k === "quit") {
            out("You ask Emmy if she misses the counter in Kressia.");
            para(q("Honestly? Less than I thought I would.") + " She leans back on her bunk and crosses her ankles. " + q("I loved the guns. I loved the customers, mostly the cute ones. But every day was the same four walls and the same sales VI telling me my numbers, and half the time I was stuck behind that counter with a raging boner and nowhere to put it."));
            para(q("Now I still sell the guns, but I get to see where they get used.") + " She grins and flicks one of her ears. " + q("And when I get horny, I know exactly which cabin to go to. Paying off my contract was the nicest thing anybody’s ever done for me, " + nm() + ". I’m going to spend a very long time paying you back."));
        } else if (k === "cabin") {
            out("You ask what she’s done with her cabin. Emmy hops up and drags you to her door by the wrist.");
            para("The place is half bedroom and half armory. Pistols hang on pegboard over the bunk, a rifle sits in a cradle under the porthole, and there’s a workbench bolted to the wall covered in tiny screws, lens cleaner and three different kinds of gun oil. The rest of the room is pillows, and one drawer that she shuts with her hip before you can see into it.");
            para(q("It’s the first place I’ve ever had that’s all mine and not a company rental.") + " She sits on the bunk and pats the space next to her. " + q("The bunk’s a little small for two. I’ve been thinking we should test that, a lot, just to be sure."));
        } else if (k === "gear") {
            out("You ask what she thinks of your gear. Emmy’s eyes light up like you just asked her on a date.");
            var rw = P(function () { return PC().rangedWeapon.longName; }, "");
            var mw = P(function () { return PC().meleeWeapon.longName; }, "");
            para(rw && rw !== "nothing" ? q("That " + rw + " of yours? Not bad. I’d tighten the trigger pull and clean the barrel more than once a month, but it’s not bad.") + " She takes it from your holster without asking, checks it over and hands it back with a wink." : q("You don’t even have a gun on you? Hero, that’s a crime against me personally.") + " She looks honestly hurt about it.");
            para((mw && mw !== "nothing" ? q("And the " + mw + " is fine for close work. I could sell you something that hits a lot harder, though.") : q("And nothing to hit people with up close either. We’re fixing that.")) + " She leans in close. " + q("My shop’s always open for you, and everything in the case is KihaCorp quality. Even me."));
        } else if (k === "home") {
            out("You ask Emmy if she ever thinks about going back to the ausar, or at least calling her family.");
            para("Her ears go flat for a moment. " + q("Sometimes. My parents still send a message every year on my birthday, addressed to Emmata, like nothing ever happened.") + " She picks at a loose thread on her jumpsuit. " + q("They were never cruel about it. They just didn’t understand why anyone would want to be anything but ausar, and the neighbors were a lot less polite."));
            para(q("Out here nobody cares what I used to be.") + " She bumps her shoulder into yours. " + q("And on this ship I’ve got a pack again, a weird one with a lot more tentacles and horns than I’m used to. I like it. Maybe I’ll send my parents a picture of the crew someday and let them figure it out."));
        } else if (k === "implant") {
            out("You ask Emmy about the libido implant KihaCorp put in her, now that she isn’t working for them full time.");
            para(q("Still in there.") + " She taps a spot low on her belly. " + q("Getting it taken out costs a fortune, and honestly, I got used to it. The jammer keeps the data going nowhere, and the contract for that study ended with the rest of my job.") + " She grins. " + q("So now it’s just a very expensive reason for me to want you all the time."));
            para(harness() ? q("And the harness you bought me is the best thing that ever happened to it. Every time you poke that app, I feel it all the way up my spine.") + " Her cock gives a hard twitch against her stomach just from talking about it. " + q("Maybe don’t do it while I’m cleaning a loaded gun, though.") : q("I keep thinking about that harness we talked about. Once we get it sorted out, you’re going to have a lot of fun with my buttons.") + " She flutters her eyelashes at you. " + q("I know I will."));
        } else {
            out("You tell Emmy you want to talk about the two of you.");
            if (poly()) para(q("You and me, and whoever else catches your eye.") + " She laughs and curls her tail around your leg. " + q("I meant it when I said I don’t need you all to myself. I just need to know I’ve got a spot in your bed and a place on your ship.") + " She kisses your jaw. " + q("And now I have both, so I’m a happy jackal."));
            else para(q("You’re my " + mf("boyfriend", "girlfriend") + ". I still get a little thrill every time I say that.") + " She laughs and curls her tail around your leg. " + q("I used to think I’d never date anyone seriously after all the modding, that I’d just be the fun, easy jackal at the gun counter.") + " She kisses your jaw. " + q("Then you showed up with a flower and ruined that plan."));
            para(q("I love you, " + nm() + ".") + " She says it fast, like she’s afraid it’ll get away from her, and then she hides her face against your shoulder. " + q("Don’t make a big deal about it. Or do. I haven’t decided yet."));
        }
        time(10);
        talkButtons();
    }

    /* ---------- Sex ---------- */
    function sexMenu() {
        scene();
        out(harness() && P(function () { return EM().hasStatusEffect("Massaging") || EM().hasStatusEffect("Slow Fucking"); }, false)
            ? "Emmy is already squirming from whatever her harness is doing to her, and she grabs your wrist before you can say a word. " + q("Yes. Whatever you’re about to suggest, yes.")
            : "You let your eyes wander down Emmy’s jumpsuit and she catches you at it instantly. " + q("Oh, is it that kind of visit?") + " She’s already reaching for her zipper.");
        window.clearMenu();
        var fi = fitIdx();
        if (!hasCock()) window.addDisabledButton(0, "Fuck Her", "Fuck Her", "You need a cock for this.");
        else if (fi < 0) window.addDisabledButton(0, "Fuck Her", "Fuck Her", "You’re too big to fit in her.");
        else window.addButton(0, "Fuck Her", fuckHer, "Fuck Her", "Take her on her bunk.");
        window.addButton(1, "Get Knotted", getKnotted, "Get Knotted", "Let her fuck your " + (hasPussy() ? "pussy" : "ass") + " and tie with you.");
        if (isTaur()) window.addDisabledButton(2, "Sixty-Nine", "Sixty-Nine", "Your tauric body can’t fold that way.");
        else window.addButton(2, "Sixty-Nine", sixtyNine, "Sixty-Nine", "Get your mouths on each other at the same time.");
        window.addButton(14, "Back", crewApproach);
    }
    function harnessOut() {
        return harness()
            ? "First she unclips the herm harness and eases its dildo out of her pussy with a wet pop that makes her shiver."
            : "She kicks the jumpsuit off her ankles and flings it at the pegboard, where it catches on a pistol grip.";
    }
    function fuckHer() {
        var i = fitIdx();
        if (i < 0) { sexMenu(); return; }
        scene();
        sexed();
        P(function () { window.IncrementFlag("EMMY_FUCKED"); });
        out("You follow Emmy back to her cabin, and she’s unzipping before the door has even slid shut. The jumpsuit peels down over her shoulders and her heavy breasts spill free, black nipples already stiff. Her cock flops out next, half hard and getting harder, followed by balls so full they sway. " + harnessOut() + " " + q("Well? Come here and put that in me, " + nm() + "."));
        para(strip() + " Emmy drops back onto the bunk and hooks her legs wide, and her cock slaps up against her belly as she spreads. She has to lift her balls out of the way with one hand to show you her pussy. It’s black, puffy and already slick, the lips parted just enough to show the pink inside. " + q("I’ve been wet since breakfast, so don’t bother being gentle."));
        para(body({
            biped: "You climb onto the bunk between her thighs and drag your " + cockHead(i) + " up and down her slit until it shines. Emmy bites her lip and pushes her hips up to chase you. You hold her down by the hips and tease her a little longer, just to hear her whine. When she finally growls your name, you give her what she wants.",
            taur: "Emmy rolls over and plants her hands on the bunk, lifting her ass up toward you. You step forward over her, your forelegs on either side of the bunk, and lower your body until your " + cockHead(i) + " finds her slit. She reaches back between her legs to guide you, grumbling that you’re too big to see. When you’re lined up, she pushes back against you with a needy whine.",
            naga: "You coil around the foot of the bunk and lift your upper body over her, the rest of you looping around her legs to hold them apart. You drag your " + cockHead(i) + " up and down her slit until it shines. Emmy bites her lip and strokes your scales with her heel. When she finally growls your name, you give her what she wants."
        }));
        para("Your " + cockD(i) + " sinks into her in one long push, and Emmy’s eyes roll halfway back. She’s hot and tight and so wet that you slide all the way in without stopping. Her pussy flutters around you like it’s trying to pull you deeper. Her cock jumps against her stomach and dribbles a long string of pre onto her fur. " + q("Oh, fuck, that’s it. That’s exactly what I needed."));
        para("You start slow, drawing almost all the way out before you sink back in. Emmy wraps her arms around your neck and pants into your ear, telling you how good you feel and how long she’s waited. Her balls press against you on every thrust, heavy and warm. Her tail thumps against the mattress in time with your hips. Before long you’re fucking her hard enough to rattle the pistols on the pegboard.");
        para(q("Grab it,") + " she gasps, and guides your hand to her cock. It’s thick and hot and slippery with pre, the tapered tip bouncing against her breasts. You stroke it in time with your thrusts, and Emmy’s pussy clamps down on you so hard you nearly lose your rhythm. She laughs breathlessly and tells you to do that again. You do, and her whole body shudders under you.");
        para("You lean down and take one of her fat black nipples in your mouth. Emmy yelps and arches, pushing more of her breast against your lips. You suck and roll the nub with your tongue while your hips keep pounding into her. Her fingers tangle in your hair and hold you there. Her knot is swelling in your hand, and she’s panting so hard she can barely get words out.");
        para(q("I’m close, I’m so close, don’t stop, don’t you dare stop.") + " Emmy’s legs lock around your " + hips() + " and pull you in tight. You feel her pussy start to ripple around your " + cockD(i) + ". Then she throws her head back and howls, a real jackal howl that must carry through the whole ship. Her cock erupts in your hand and the first rope of cum splashes across her own chin and breasts.");
        para("She doesn’t stop cumming for a long time. Her implant-fueled balls pump out load after load, painting her tits, her belly and your hand while her pussy milks you without mercy. It’s too much. You bury yourself as deep as you can get and cum inside her with a groan, and Emmy whimpers happily as she feels you flood her. For a while, the two of you just shake together on the soaked bunk.");
        para("When you finally pull out, a thick trickle of your cum follows, and Emmy reaches down to push it back in with two fingers. " + q("Mine,") + " she says, and grins up at you through a face full of her own jizz. She’s an absolute mess, and she looks proud of it. You grab her a towel from the rack, and she uses it to wipe your hand clean before she even looks at herself.");
        para(q("Stay for a bit,") + " she mumbles, pulling you down next to her on the narrow bunk. It really is too small for two. Neither of you cares. She tucks her head under your chin and her tail curls over your leg, and within a few minutes she’s dozing, still sticky and smiling.");
        P(function () { EM().loadInCunt(PC(), 0); });
        cumEmmy(); cumPc();
        time(45);
        next(window.mainGameMenu);
    }
    function getKnotted() {
        scene();
        sexed();
        P(function () { window.IncrementFlag("EMMY_FUCKED"); });
        var pussy = hasPussy();
        var hole = pussy ? pussyD() : assD();
        out("You tell Emmy you want her to fuck you, knot and all. Her pupils blow wide and her cock lurches to full hardness so fast it smacks her in the chin through the jumpsuit. " + q("Say that again. Slowly.") + " You do, and she grabs you by the hand and all but drags you to her cabin. " + harnessOut());
        para(strip() + " Emmy shoves the pillows aside and pushes you down onto her bunk. She stands over you for a moment just to look, one hand wrapped around her fifteen inches of black jackal cock. The tapered tip is already drooling pre, and the knot at the base is starting to swell. " + q("You have no idea how many times I thought about this behind that counter."));
        para(body({
            biped: "She climbs onto the bunk and pushes your knees up to your chest. Her fingers find your " + hole + " and rub slow circles around it, slick with her own pre. She works one finger in, then two, watching your face the whole time. When you push back against her hand, she laughs and pulls them out.",
            taur: "She has you kneel on the deck with your forelegs folded and your hindquarters raised, then climbs up behind you on a footlocker to get the height she needs. Her fingers find your " + hole + " and rub slow circles around it, slick with her own pre. She works one finger in, then two, and strokes your flank with her other hand. When you push back against her, she laughs and pulls them out.",
            naga: "She has you coil onto the bunk and lift your tail, and she straddles the coils to get at you. Her fingers find your " + hole + " and rub slow circles around it, slick with her own pre. She works one finger in, then two, watching you over her shoulder. When you push your body back against her hand, she laughs and pulls them out."
        }));
        para("The tip of her cock is narrow, and it slips into your " + hole + " easily. Then it keeps going, and going, getting thicker with every inch. Emmy groans through her teeth as she feeds more of herself into you, her hands shaking on your " + hips() + ". You feel stretched and full long before she reaches the knot. " + q("Breathe, hero. Only a little more."));
        if (pussy) P(function () { PC().cuntChange(0, EM().cockVolume(0), true, true, false); });
        else P(function () { PC().buttChange(EM().cockVolume(0), true, true, false); });
        para("Once she’s bottomed out, she gives you a moment to get used to it. Then she starts to move. Her thrusts are short and deep at first, her big balls swinging forward to slap against you. Every stroke drags her veins across places that make your toes curl. She leans down over your back to kiss your neck, and her heavy breasts press into you.");
        para(q("Fuck, you feel amazing. You’re so tight on me.") + " Emmy’s hips speed up and her breath turns into little yips. The bunk creaks so loud you’re sure the whole crew can hear. She doesn’t care, and soon neither do you. " + (pussy ? "Your pussy is soaking her balls, and every time she pulls back a little more of your juice drips onto the sheets." : "Every thrust rubs her cock against something deep inside you that makes your whole body jerk."));
        para((hasCock() ? "She reaches around and grabs your " + cockD(0) + ", stroking it in time with her thrusts. " : "She reaches around and rubs your belly where she can feel herself moving inside you. ") + "Her knot is bumping against your " + hole + " now, fat and hard, and every time it presses it stretches you a little wider. You know what she wants. You push back against her and tell her to do it. Emmy moans your name and shoves.");
        para("The knot pops into you with a burst of pressure that makes your vision go white. Emmy howls and her whole body locks up against your back. You feel her cock swell and jerk, and then she’s cumming, a thick flood of jackal spunk pouring into you with nowhere to go. Your own orgasm rips through you a heartbeat later, and you clench down around her knot as you " + (hasCock() ? "spray all over her sheets." : "shake under her.") + " She keeps cumming through all of it.");
        para("Her implant doesn’t let her stop after one shot. Load after load pumps into you until your belly is round and warm and you can feel it sloshing. Emmy pants against your neck and mumbles apologies that don’t sound sorry at all. The knot keeps you locked together, so nothing can leak out. " + q("Guess we’re stuck for a while. Oops."));
        para("She rolls you both onto your sides so she can spoon you while you wait. Her hand rubs lazy circles over your stuffed belly, and she nuzzles the back of your neck. It takes almost half an hour for her knot to go down enough to pull free. When it finally does, a flood of her cum follows, and she laughs and fetches a towel. " + q("Best buyout I ever had."));
        if (pussy) P(function () { PC().loadInCunt(EM(), 0); }); else P(function () { PC().loadInAss(EM()); });
        cumEmmy(); cumPc();
        time(60);
        next(window.mainGameMenu);
    }
    function sixtyNine() {
        scene();
        sexed();
        P(function () { window.IncrementFlag("EMMY_ORALED"); });
        var cock = hasCock();
        out("You tell Emmy you want to taste her while she tastes you. Her tail starts wagging so hard it knocks a box of shell casings off her workbench. " + q("Oh, I love it when you talk like that.") + " She pulls you into her cabin and down onto the bunk with her. " + harnessOut());
        para(strip() + " Emmy lies back on her pillows and pats her thighs. " + q("Get up here, and point the good end at my face.") + " You turn around and straddle her, " + body({ biped: "lowering yourself over her on your hands and knees", naga: "your coils spilling off the end of the bunk as you lower yourself over her" }) + ". Her cock is right in front of your face, fifteen black inches with the knot already swelling at its base. You can feel her hot breath on your crotch.");
        para(cock ? "Emmy doesn’t waste any time. Her long jackal tongue wraps around your " + cockD(0) + " and drags it down into her mouth. She sucks it in with a wet slurp and hums around it, and the vibration goes straight up your spine. Her hands grab your ass and pull you lower so she can take more. You groan against her cock before you even start." : "Emmy doesn’t waste any time. Her long jackal tongue slides between your lips and up over your clit in one long lick. She hums against you, and the vibration goes straight up your spine. Her hands grab your ass and pull you lower so she can push her tongue inside. You groan against her cock before you even start.");
        para("You wrap your hand around her shaft and lick from the knot all the way to the tip. She tastes like salt and musk and a little bit like gun oil. The pointed tip slips into your mouth easily, and you suck on it while you stroke the rest of her. Emmy bucks up into your mouth and moans around " + (cock ? "your cock" : "your pussy") + ". Her balls tighten against your chin.");
        para("The two of you fall into a rhythm. Every time you take her a little deeper, she does the same to you, like it’s a contest. " + (cock ? "Her throat opens up around you and she swallows you to the root, nose buried in your balls." : "Her tongue curls deep inside you, finding spots you didn’t know you had.") + " You play with her knot with your free hand and squeeze it, and she squeals into you. Her pussy drips just below your nose, so you slip two fingers into it too.");
        para("Emmy pulls off you just long enough to gasp. " + q("You cheater. That’s not fair.") + " Then she dives back in harder than before, bobbing her head so fast the bunk creaks. Her hips start pumping up to meet your mouth, and you can feel her cock throbbing on your tongue. Pre floods your mouth with every pulse.");
        para("You’re close, and she knows it. She hums louder and " + (cock ? "sucks on your " + cockHead(0) + " until your thighs shake." : "flicks her tongue over your clit until your thighs shake.") + " You try to warn her, but your mouth is too full. You go over the edge with her cock still between your lips and " + (cock ? "cum straight down her throat" : "cum all over her muzzle") + ". She drinks every drop and keeps going.");
        para("Emmy cums a few seconds later. Her knot swells in your fist and her cock jerks, and then your mouth is flooding with thick, hot jackal cum. You swallow as fast as you can, but her implant makes her cum far too much for that. It spills out around your lips and runs down her shaft onto her balls. She keeps pumping for what feels like a full minute, whimpering under you the whole time.");
        para("When she’s finally done, you roll off her onto the narrow strip of bunk next to the wall. Emmy is lying in a puddle, her chest heaving and her muzzle wet. She turns her head and grins at you, and there’s cum in her whiskers. " + q("Tie?") + " she asks, and then laughs at herself so hard she has to wipe her eyes.");
        para("She pulls you up next to her and kisses you, messy and slow, and neither of you cares about the taste. Her tail curls around your leg again. " + q("We should do that every day. For science.") + " You tell her you’ll think about it, and she bites your ear for that. Then she settles against you with a happy sigh.");
        P(function () { PC().loadInMouth(EM()); });
        cumEmmy(); cumPc();
        time(40);
        next(window.mainGameMenu);
    }

    /* ---------- Settings page ---------- */
    function where() {
        var s = st();
        if (s === CREW) return "on your ship";
        if (s === COUNTER) return "back at her counter in Kressia (Come Aboard in her shop menu)";
        if (!lovers()) return F().EMMY_BANNED === 1 ? "at her counter; she has banned you from the shop" : "at her counter; you need to be lovers first (give her the flower)";
        if (midQuest()) return "at her counter; finish her current step first (" + questStep().toLowerCase().replace(/\.$/, "") + ")";
        return "at her counter; ask her to join (Join Crew? in her shop menu, " + BUYOUT.toLocaleString("en-US") + " credits)";
    }
    function pageHtml() {
        var html = "Emmy, the KihaCorp rep in Kressia on Myrellion, can join your crew once you’re lovers: the game’s own boyfriend or girlfriend answer, or the polyamorous one, when you give her the flower. Her shop menu gets <b>Join Crew?</b>, and Steele pays her " + BUYOUT.toLocaleString("en-US") + "-credit contract penalty.";
        html += "\n\nOn your ship she has Talk, Shop (her KihaCorp stock), Trade, Sex (Fuck Her, Get Knotted, Sixty-Nine), Appearance and Send Away. Crew Party can take her along as a Tech Specialist who mixes in Mercenary picks.";
        html += "\n\n<b>Emmy:</b> " + where();
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Emmy can join your crew once you’re lovers: talk, her KihaCorp shop, trade, sex, and a place in Crew Party as a Tech Specialist and Mercenary.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function () { return false; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    // The counter text hook waits for the Myrellion content to load. 10 tries, 5 seconds apart,
    // then it stops (Nest: no endless loops); the shop button and crew list call it too.
    var tries = 0;
    var t = setInterval(function () {
        tries++;
        if (P(hookCounter, false) || tries >= 10) clearInterval(t);
    }, 5000);
    P(hookCounter);

    window.tnEmmyCrew = {
        version: "3.5",
        on: on,
        onCrew: function () { return P(aboard, false); },
        aboard: function () { return P(aboard, false); },
        crewCount: function () { P(hookCounter); return P(crewCount, 0); },
        crewBlurb: function (slot) { return P(function () { return crewBlurb(slot); }, ""); },
        shopButton: function () { P(hookCounter); P(shopButton); },
        appearance: appearance,
        _t: {
            askJoin: askJoin, payBuyout: payBuyout, notNow: notNow, comeAboard: comeAboard, crewApproach: crewApproach,
            crewMenu: crewMenu, talk: talk, talkMenu: talkMenu, sexMenu: sexMenu, fuckHer: fuckHer, getKnotted: getKnotted,
            sixtyNine: sixtyNine, sendAway: sendAway, shipShop: shipShop, shipTrade: shipTrade, restoreKeeper: restoreKeeper,
            lovers: lovers, midQuest: midQuest, hookCounter: hookCounter, page: pageHtml, kitUp: kitUp, fitIdx: fitIdx
        }
    };
    dbg("loaded");
})();
