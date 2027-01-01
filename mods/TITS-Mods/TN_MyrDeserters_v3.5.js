/* TN Myr Deserters for Trials in Tainted Space (Modv3.5, checked against 0.9.169 and 0.9.171).
   Lys (the gold myr deserter) and Briha (the red myr deserter) leave No Myr's Land with Steele.

   - Queen's pickup (Federation Quest): when you collect Estallia and her daughters, Lys and
     Briha come to your ship too, if they're friendly with you (the game's own "Non-hostile":
     five wins, or Briha's kids) and you know their names. Take Them or Leave Them. They ride
     with the colony, and when you land on Mhen'ga each picks: stay aboard as crew, or settle
     in Esbeth.
   - Already gone: if the colony is on Mhen'ga before you meet them (you flew it there without
     this mod, or Estallia went on her own), their friendly menu in No Myr's Land gets
     "Mhen'ga?" (first free slot 5-13). Steele offers to fly them both to Mhen'ga to begin a new
     life. They ride along as passengers (no crew room needed) until you next land at Esbeth,
     then pick crew or a home on Mhen'ga.
   - Briha won't leave while she's carrying your child: once the game's own hand-off scene in
     No Myr's Land is done, she can go.
   - Mhen'ga homes (Nest's ask): Lys lives with the golds and helps on the colony's farm and in
     its gardens (the Field Farmhouse with Estallia's Court, else the Gold Myr Embassy; she can
     be visited once the embassy opens). Her day: watering 6-9 AM and 4-5 PM, weeding and breaking
     ground 9 AM-4 PM in the rows closest to the gate, Briha's house 5 PM-midnight, asleep after. Briha gets a modest house of her own, west of
     Southwest Esbeth (shut until she lives there), walks Esbeth's west road for the town and is
     dancing again. Lys comes over in the evenings: Both of You at Briha's house.
   - Briha's Venom (Nest's ask): Talk > Venom starts it. Dr. Haswell (Xenogen, Esbeth) takes
     10,000 credits to look at her venom, meets her (Dr. Haswell button in her menu, on
     Mhen'ga), and three days later hands over a Venom Tonic. Once she drinks it (The Tonic),
     her spit is an aphrodisiac that doesn't hook anyone: her kisses raise your lust and give
     "Briha's Sweet Venom" for 8 hours, and never count toward the game's venom addiction.
   - On the ship: "Lys" and "Briha" buttons in the crew list (Talk, sex, Both of You when both
     are aboard, Send Away). From their homes, "Join the Crew" brings one back aboard.
     They count toward your crew capacity while aboard.
   - Straight aboard and back (Nest's ask, Jan 1): their friendly menu in No Myr's Land also has
     "Join the Crew" (no Mhen'ga trip, colony gone or not). One who came aboard that way has
     "No Myr's Land" in her crew menu to go back. TN Mod Settings > Myr Deserters has
     "Bring Lys Aboard" / "Send Lys Back" (same for Briha): from wherever she is now (No Myr's
     Land, her Mhen'ga home, or riding in the hold) to your crew, and back to that same place.
   - Once both have left Myrellion the deserter encounter stops showing up in No Myr's Land;
     with only one gone, the other still turns up there.
   - Sex: Lys "Among the Flowers", Briha "Red Kiss", and "Both of You". Each is at least ten
     paragraphs, with cock, pussy and neither versions and taur/naga lines.
   - Flags (in your save): TN_MD_LYS / TN_MD_BRIHA (1 = crew, 2 = living on Mhen'ga,
     3 = riding with you to Mhen'ga; unset = No Myr's Land), TN_MD_LYS_FROM /
     TN_MD_BRIHA_FROM (where she was before coming aboard: "myr", "home" or "ride"), TN_MD_FLIGHT (they came with the
     colony), TN_MD_SETTLED_TS, TN_MD_SEX_LYS, TN_MD_SEX_BRIHA, TN_MD_SEX_BOTH, TN_MD_VQ
     (Briha's Venom: 1 asked, 2 paid Haswell, 3 sample taken, 4 tonic in hand, 5 done),
     TN_MD_VQ_TS.

   Needs TN_MyrDeserters_v3.5.mod. Toggle: Android Mods / TN Mod Settings > "Myr Deserters".
   Turned off, both are back in No Myr's Land as the game has them, Briha's house shuts and they
   don't count as crew; every flag is kept for when you turn it on again.

   Written by Claude at TechyNest's behest. In-game author: Neston. */
(function () {
    "use strict";
    if (window.tnMyrDeserters) return;

    var MOD_ID = "TN_MyrDeserters";
    var NAME = "Myr Deserters";
    var MARK = "__tnMyrDeserters";
    var KEY = { lys: "TN_MD_LYS", briha: "TN_MD_BRIHA" };
    var FROM_KEY = { lys: "TN_MD_LYS_FROM", briha: "TN_MD_BRIHA_FROM" };
    var NM = { lys: "Lys", briha: "Briha" };
    var BUST = { lys: "LYS", briha: "BRIHA" };
    var CREW = 1, HOME = 2, RIDE = 3;
    var HOME_BTN = { lys: "The Golds", briha: "Her House" };

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [MyrDeserters] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[MyrDeserters] " + msg); } catch (e) {}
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
    function bump(key) { F()[key] = num(F()[key]) + 1; }
    function time(m) { P(function () { window.processTime(m); }); }
    function next(fn) { window.clearMenu(); window.addButton(0, "Next", fn || window.mainGameMenu); }
    function other(k) { return k === "lys" ? "briha" : "lys"; }

    /* ---------- State ---------- */
    function st(k) { return F()[KEY[k]]; }
    function setSt(k, v) { F()[KEY[k]] = v; }
    function known(k) { return k === "lys" ? F().KNOW_GOLD_MYR_NAME !== undefined : F().KNOW_RED_MYR_NAME !== undefined; }
    // The game's own "Non-hostile" test from approachMyrDeserters.
    function friendly(k) {
        var f = F();
        if (k === "lys") return num(f.GOLD_MYR_DESERTER_BEATEN) >= 5;
        return num(f.RED_MYR_DESERTER_BEATEN) >= 5 || f.BRIHA_INCUBATION_TIMER !== undefined || f.RED_MYR_BIRTHS !== undefined;
    }
    function brihaPregnant() { return F().BRIHA_INCUBATION_TIMER !== undefined; }
    function onMyr(k) { var s = st(k); return !on() || (s !== CREW && s !== HOME && s !== RIDE); }
    function canLeave(k) { return on() && friendly(k) && known(k) && onMyr(k) && !(k === "briha" && brihaPregnant()); }
    function aboard(k) { return on() && st(k) === CREW; }
    function home(k) { return on() && st(k) === HOME; }
    function riding(k) { return on() && st(k) === RIDE; }
    function gone(k) { return on() && !onMyr(k); }
    function both(fn) { return fn("lys") && fn("briha"); }
    function list(fn) { var l = []; if (fn("lys")) l.push("lys"); if (fn("briha")) l.push("briha"); return l; }
    // The colony is off Myrellion: the game's own flag, the pickup done, or Estallia went on her own.
    function colonyGone() {
        var f = F();
        if (P(function () { return window.myrOnMhenga(); }, false)) return true;
        if (f.FEDERATION_QUEST === 10) return true;
        return (f.FEDERATION_QUEST === 7 || f.FEDERATION_QUEST === 9) && typeof f.FEDERATION_QUEST_EVAC_TIMER === "number";
    }
    var probe = 0;
    function crewCount() { return list(aboard).length + probe; }
    function roomFor(n) {
        if (P(function () { return F().INFINITE_CREW; }, false)) return true;
        probe = Math.max(0, n - 1);
        try { return !P(function () { return window.fullCrew(); }, true); } finally { probe = 0; }
    }
    function names(l) { return l.length === 2 ? "Lys and Briha" : NM[l[0]]; }

    /* ---------- Straight aboard and back (Nest's ask, Jan 1) ---------- */
    // Where she was before she came aboard: "myr" (No Myr's Land), "home" (Mhen'ga) or "ride".
    function from(k) { return F()[FROM_KEY[k]]; }
    function setFrom(k, v) { if (v === undefined) delete F()[FROM_KEY[k]]; else F()[FROM_KEY[k]] = v; }
    function placeNow(k) { var s = st(k); return s === HOME ? "home" : s === RIDE ? "ride" : "myr"; }
    // Why she can't come aboard right now, or "" when she can.
    function boardBlock(k) {
        if (!on()) return "Myr Deserters is switched off.";
        if (aboard(k)) return NM[k] + " is already on your ship.";
        if (onMyr(k)) {
            if (!known(k)) return "You don’t know her name yet. Meet her in No Myr’s Land first.";
            if (!friendly(k)) return NM[k] + " isn’t friendly with you yet (" + (k === "lys" ? "beat her five times" : "beat her five times, or have kids with her") + ").";
            if (k === "briha" && brihaPregnant()) return "Briha won’t leave No Myr’s Land while she’s carrying your child. Ask again after the game’s hand-off scene.";
        }
        if (!roomFor(1)) return "Your ship has no free crew quarters.";
        return "";
    }
    function board(k) {
        setFrom(k, placeNow(k));
        setSt(k, CREW);
        dbg("board " + k + " from " + from(k));
    }
    // Where "back" takes her: the place she came aboard from (Mhen'ga for older saves).
    function backPlace(k) { var f = from(k); return f === "myr" || f === "ride" ? f : "home"; }
    function backName(k) {
        var b = backPlace(k);
        if (b === "myr") return "No Myr’s Land";
        if (b === "ride") return "your cargo hold, riding to Mhen’ga";
        return k === "lys" ? "the gold colony on Mhen’ga" : "her house on Mhen’ga";
    }
    function sendBack(k) {
        var b = backPlace(k);
        if (b === "myr") delete F()[KEY[k]];
        else if (b === "ride") setSt(k, RIDE);
        else { setSt(k, HOME); if (!num(F().TN_MD_SETTLED_TS)) F().TN_MD_SETTLED_TS = now(); }
        setFrom(k, undefined);
        dbg("back " + k + " to " + b);
        return b;
    }

    /* ---------- Body helpers ---------- */
    function body(o) {
        var pc = PC();
        if (P(function () { return pc.isTaur(); }, false)) return o.taur !== undefined ? o.taur : o.biped;
        if (P(function () { return pc.isNaga(); }, false)) return o.naga !== undefined ? o.naga : o.biped;
        return o.biped;
    }
    function hasCock() { return P(function () { return PC().hasCock(); }, false); }
    function hasPussy() { return P(function () { return PC().hasVagina(); }, false); }
    function kind() { return hasCock() ? "cock" : hasPussy() ? "pussy" : "none"; }
    function cockIdx() { return P(function () { return PC().biggestCockIndex(); }, 0); }
    function exposed() { return P(function () { return PC().isCrotchExposed(); }, false); }
    function strip() { return exposed() ? "" : " You shrug out of your gear and leave it in a heap."; }
    function cum() { P(function () { PC().orgasm(); }); }

    function show(l) {
        P(function () { window.clearBust(); });
        P(function () { if (l.length === 2) window.showBust(BUST.lys, BUST.briha); else window.showBust(BUST[l[0]]); });
        P(function () { window.showName(l.length === 2 ? "Lys &\nBriha" : NM[l[0]]); });
        P(function () { window.author("Neston"); });
    }
    function scene(l) { window.clearOutput(); show(l); }

    /* ---------- Queen's pickup (Federation Quest) ---------- */
    function btnFunc(slot) {
        var b = P(function () { return window.ui.state.buttons[slot]; }, null);
        return b && typeof b.func === "function" ? b.func : null;
    }
    function stragglers(flightNext) {
        var l = list(canLeave);
        if (!l.length) { flightNext(); return; }
        scene(l);
        var two = l.length === 2;
        out("You’re counting heads in the cargo hold one last time when one of Estallia’s daughters taps your shoulder and points back out the airlock. " + (two ? "Two more myr are coming toward your ship, alone and well apart from each other." : "One more myr is coming toward your ship, alone."));
        if (l.indexOf("lys") >= 0) para("The first is a gold, and you know her before you can see her face: the wild, tangled hair, the four arms hugging a lumpy sack to her chest, the scar splitting her lower lip. Lys. She stops at the bottom of your ramp and looks up at the full hold with her black eyes very wide." + (two ? "" : " ") + q("I heard the queen was leaving. Everyone out here has heard. I didn’t think...") + " She shifts the sack. Something in it rattles like seeds in a jar. " + q("Is there room for one more? I’m a deserter, I know that. I’ll sit on the floor. I won’t make trouble."));
        if (l.indexOf("briha") >= 0) para((two ? "The second is a red, and every gold in the hold goes quiet at once. " : "She’s a red, and every gold in the hold goes quiet at once. ") + "Briha has her rifle slung upside down across her back with the bolt pulled, the way soldiers carry a weapon to show it isn’t loaded, and both of her hands are open and empty where everyone can see them. Her amber hair is a mess and her bad eye is squinted nearly shut against the sun. " + q("Hi there, soldier.") + " She doesn’t look at the golds. She looks at you. " + q("I’ve been watching the trains cross the sand all morning. I figured... the Federation will never take me back, and this is the only ship leaving that isn’t going to shoot me. So. Do you have room for a red?"));
        para("Behind you, Estallia ducks her head down to look out the airlock, and the whole ship creaks under her as she shifts her weight. She studies " + (two ? "the two of them" : "the deserter") + " for a long moment. " + q("Deserters,") + " she rumbles. " + q("Well. I suppose I am one too, of a kind. My war is over, captain. This is your ship. If you want to take them, my daughters will not lift a hand against them.") + (l.indexOf("briha") >= 0 ? " A few of the golds nearest the door don’t look happy about it, but nobody argues with their mother." : ""));
        window.clearMenu();
        window.addButton(0, two ? "Take Them" : "Take Her", function () { takeAtPickup(l, flightNext); }, two ? "Take Them" : "Take Her", "Bring " + names(l) + " along to Mhen’ga with the colony.");
        window.addButton(1, two ? "Leave Them" : "Leave Her", function () { leaveAtPickup(l, flightNext); }, two ? "Leave Them" : "Leave Her", "Leave " + (two ? "them" : "her") + " in No Myr’s Land. You can still offer " + (two ? "them" : "her") + " a ride to Mhen’ga later.");
    }
    function takeAtPickup(l, flightNext) {
        for (var i = 0; i < l.length; i++) { setSt(l[i], RIDE); setFrom(l[i], undefined); }
        F().TN_MD_FLIGHT = 1;
        dbg("pickup: " + l.join("+") + " riding to Mhen'ga");
        flightNext();
        para("Your two extra passengers keep to themselves for most of the trip. " + (l.length === 2
            ? "Lys spends hours at a view port, turning a seed between her fingers and watching the stars go by. Briha sleeps sitting up against a bulkhead near you with her rifle across her knees, and every time a gold walks past, she opens her good eye just a little."
            : l[0] === "lys" ? "Lys spends hours at a view port, turning a seed between her fingers and watching the stars go by, and once she even laughs at something one of Estallia’s girls says."
                : "Briha sleeps sitting up against a bulkhead near you with her rifle across her knees, and every time a gold walks past, she opens her good eye just a little.") + " Nobody causes any trouble. By the end of the flight, a couple of the younger golds are even sharing their rations with " + (l.length === 2 ? "them" : "her") + ".");
    }
    function leaveAtPickup(l, flightNext) {
        window.clearOutput(); show(l);
        out("You tell " + (l.length === 2 ? "them" : "her") + " the ship is full, and you’re sorry. " + (l.length === 2 ? "Lys nods slowly and hugs her sack of seeds a little tighter. Briha just shrugs, like she expected it." : l[0] === "lys" ? "Lys nods slowly and hugs her sack of seeds a little tighter." : "Briha just shrugs, like she expected it.") + " By the time you close the airlock, " + (l.length === 2 ? "they’re" : "she’s") + " already walking back out into the wastes.");
        next(flightNext);
    }

    /* ---------- "Mhen'ga?" in No Myr's Land ---------- */
    var SLOTS = [5, 6, 7, 8, 9, 10, 11, 12, 13];
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) {
            var s = SLOTS[i];
            if (!P(function () { return window.hasButton(s); }, false) && !btnFunc(s)) return s;
        }
        return -1;
    }
    function friendlyMenu(isGold) {
        if (!on()) return;
        var k = isGold ? "lys" : "briha";
        if (!onMyr(k) || !friendly(k) || !known(k)) return;
        var preg = k === "briha" && brihaPregnant();
        var slot;
        if (colonyGone()) {
            slot = firstFree();
            if (slot < 0) return;
            if (preg) window.addDisabledButton(slot, "Mhen’ga?", "Mhen’ga?", "Briha won’t go anywhere while she’s carrying your child. Ask her again after the baby comes.");
            else window.addButton(slot, "Mhen’ga?", function () { offer(k); }, "Mhen’ga?", "Tell her about the gold colony on Mhen’ga, and offer to fly her there to start over.");
        }
        // Nest's ask (Jan 1): straight aboard as crew, no Mhen'ga trip.
        slot = firstFree();
        if (slot < 0) return;
        var why = boardBlock(k);
        if (why) window.addDisabledButton(slot, "Join the Crew", "Join the Crew", why);
        else window.addButton(slot, "Join the Crew", function () { joinFromMyr(k); }, "Join the Crew", "Ask " + NM[k] + " to come aboard your ship as crew, straight from here. You can send her back to No Myr’s Land from her crew menu.");
    }
    function joinFromMyr(k) {
        scene([k]);
        if (k === "lys") {
            out("You ask Lys if she’d like to leave the wastes behind and come aboard your ship. Not as a passenger, as crew: a bunk of her own, meals that don’t come out of a ration tin, and nobody shooting at her when she goes out to look at the sky.");
            para("Lys stares at you for a long moment with her black eyes very wide. Then all four of her hands go to the cloth pouch on her belt, the way they always do when she’s thinking, and the seeds inside rattle. " + q("A starship. Me.") + " She laughs, a small, surprised sound. " + q("Would there be somewhere to put pots? Just a few. I wouldn’t take up much room.") + " You tell her she can have every window you’ve got.");
            para("She packs in about a minute, and most of that is the seeds: a sack of them, a little trowel, and a pressed flower inside a book she won’t let you look at yet. On the way back to your ship she keeps turning around to look at the ridge, like she expects it to call her back. It doesn’t. <b>Lys joins your crew.</b>");
        } else {
            out("You ask Briha if she wants out of No Myr’s Land. Not a ride somewhere, a place on your crew: a bunk, a locker for her rifle, and a ship that moves before the patrols find it.");
            para("Briha squints her good eye at you for a while, like she’s looking for the trick. " + q("A red on an offworlder’s ship. You know what people are going to say.") + " You tell her you don’t much care what people say. She snorts, but her mouth twitches. " + q("...Yeah. Figured you didn’t.") + " She rubs the scar beside her heart without seeming to notice she’s doing it.");
            para(q("Fine. Somebody’s got to watch your back out there.") + " She’s packed in less time than it takes you to say it: a rifle, a bedroll and a pair of worn dance shoes knotted together by the laces. She walks back to your ship a half-step behind you and to the left, the way a sergeant walks with an officer, and only stops doing it when you tell her to. <b>Briha joins your crew.</b>");
        }
        board(k);
        time(30);
        next();
    }
    function sendBackMyr(k) {
        scene([k]);
        var gs = P(function () { return window.game.gamestate; }, {}) || {};
        var there = String(gs.currentLocation || "").indexOf("MYRELLION") >= 0 || String(gs.shipLocation || "").indexOf("MYRELLION") >= 0;
        var away = there ? "" : " You’ll set her down at the edge of the wastes next time you’re on Myrellion.";
        out(k === "lys" ? "You ask Lys if she’d like to go back to No Myr’s Land for a while." + away
            : "You ask Briha if she’d like to go back to No Myr’s Land for a while." + away);
        para(k === "lys" ? "She looks at the little pots lined up along her window, then nods. " + q("I’ll take a few with me. The sand could use something green in it.") + " She hugs you with all four arms. " + q("Come and find me out there. You know where.")
            : q("Back to the sand and the bugs, huh?") + " She slings her rifle, upside down with the bolt pulled, the way she carried it the day you met her. " + q("Don’t leave it too long, soldier. I get bored out there."));
        sendBack(k);
        para("<b>" + NM[k] + " is back in No Myr’s Land.</b> You can meet her there again, and ask her aboard with <b>Join the Crew</b>.");
        time(5);
        next();
    }
    function offer(k) {
        var o = other(k), withO = canLeave(o);
        var l = withO ? ["lys", "briha"] : [k];
        scene([k]);
        if (k === "lys") {
            out("You ask Lys if she’s heard that Queen Estallia’s colony left Myrellion.");
            para("Lys nods. " + q("Everyone has. Some of the girls who used to hide out in the dugouts near here went with her. They tried to get me to come, but...") + " She spreads all four hands. " + q("I’m a deserter. I left the Republic’s army, not the queen’s, but I don’t think anybody would see the difference."));
            para("You tell her that the colony lives in a little frontier town on Mhen’ga now, a jungle world so green it hurts to look at. Nobody there cares which side anyone fought on, and the soil is so rich that things grow if you so much as drop them. If she wants to start over somewhere quiet, you’ll fly her there yourself.");
            para("For a long moment Lys doesn’t say anything at all. Then her hands go, almost on their own, to the little cloth pouch she keeps on her belt, and she shakes it. Seeds rattle inside. " + q("Real soil,") + " she whispers. " + q("Do you think sydranas would bloom there? They’re fussy. They need warm, wet ground and a lot of light.") + " You tell her it sounds like Mhen’ga was made for them. She laughs, and her eyes are wet.");
        } else {
            out("You ask Briha if she’s heard that the gold queen’s colony left Myrellion.");
            para("Briha snorts. " + q("Estallia? Yeah. Took her whole rebel army offworld on some " + (P(function () { return PC().mf("guy’s", "girl’s"); }, "captain’s")) + " ship. Some offworlder with more guts than sense.") + " She gives you a long look, and her mouth twitches. " + q("...That was you, wasn’t it?"));
            para("You tell her the colony lives in a frontier town called Esbeth on Mhen’ga now. It’s a small place, mostly jungle and mud, and nobody there cares which side anyone fought on. If she wants out of No Myr’s Land, you’ll fly her there yourself.");
            para("Briha rubs the scar beside her heart without seeming to notice she’s doing it. " + q("A red, living next door to a gold queen.") + " She shakes her head. " + q("You know the golds hate us, right? I put holes in more than a few of them.") + " You point out that most of the golds in Esbeth are deserters of a kind too, and they’re busy building houses. She’s quiet a while. " + q("...Somewhere I don’t have to sleep with my rifle. Somewhere I could dance and nobody would shoot at me for standing still too long."));
        }
        if (withO) {
            para("You mention " + NM[o] + ", the " + (o === "lys" ? "gold" : "red") + " deserter you’ve met out here, and that you’d offer her the same.");
            if (k === "lys") para("Lys bites her scarred lip. " + q("The red girl. I’ve seen her, on the far side of the ridge. We stay out of each other’s way.") + " She thinks about it. " + q("If she wants to go too, I won’t stop her. I don’t think I hate anybody anymore. I’m too tired."));
            else para("Briha rolls her eyes. " + q("The gold with all the hair? The one who cries at sunsets?") + " But she doesn’t say no. " + q("Fine. If she wants a ride, she can have one. I won’t bite her. Probably."));
            para("The two of you walk over the ridge to " + NM[o] + "’s hiding place together. " + NM[o] + " sees you coming and stands up, then sees who you’re with and very nearly reaches for her weapon, but you get between them and explain. It takes a while, and there’s a lot of staring, but in the end " + NM[o] + " listens, and nods, and goes to pack what little she has.");
        }
        para(q("Just like that?") + " " + NM[k] + " asks, as if she’s waiting for the catch. " + q("You’d just take " + (withO ? "us" : "me") + "?") + " You tell " + (withO ? "them" : "her") + " there’s no catch. There’s room in your hold, and Mhen’ga isn’t that far.");
        window.clearMenu();
        window.addButton(0, withO ? "Take Them" : "Take Her", function () { takeNow(l); }, withO ? "Take Them" : "Take Her", "Fly " + names(l) + " to Mhen’ga. " + (withO ? "They ride" : "She rides") + " in the cargo hold, so you don’t need a free crew room, until you next land at Esbeth.");
        window.addButton(1, "Not Yet", function () { notYet(k); }, "Not Yet", "Tell her to think it over.");
    }
    function takeNow(l) {
        scene(l);
        for (var i = 0; i < l.length; i++) { setSt(l[i], RIDE); setFrom(l[i], undefined); }
        out(l.length === 2 ? "Lys and Briha follow you back to your ship, a careful three paces apart and not saying a word to each other. Lys carries a sack of seeds and a pressed flower in a book. Briha carries a rifle, a bedroll and a pair of worn dance shoes knotted together by the laces." : l[0] === "lys" ? "Lys follows you back to your ship with everything she owns: a sack of seeds, a little trowel, and a pressed flower inside a book." : "Briha follows you back to your ship with everything she owns: a rifle, a bedroll, and a pair of worn dance shoes knotted together by the laces.");
        para("You clear a corner of the cargo hold for " + (l.length === 2 ? "them" : "her") + ". It isn’t much, but it’s dry and safe, and nobody is going to shell it. <b>" + names(l) + " will ride with you until you next land on Mhen’ga.</b>");
        time(60);
        dbg("offer: " + l.join("+") + " riding to Mhen'ga");
        next();
    }
    function notYet(k) {
        scene([k]);
        out(NM[k] + " nods slowly. " + q("I’ll think about it. Ask me again, next time you’re out here."));
        next();
    }

    /* ---------- Encounters in No Myr's Land ---------- */
    var forceRand = null;
    function bothGone() { return on() && gone("lys") && gone("briha"); }
    function wrapGlobal(key, make) {
        var cur = window[key];
        if (typeof cur !== "function") return false;
        for (var fn = cur, i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var w = make(cur);
        w[MARK] = true; w.__tnOriginal = cur;
        window[key] = w;
        return true;
    }
    function hookGlobals() {
        var ok = true;
        ok = wrapGlobal("rand", function (orig) {
            return function (n) {
                if (forceRand !== null && n === 2) { var v = forceRand; forceRand = null; return v; }
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal("approachMyrDeserters", function (orig) {
            return function () {
                if (on()) {
                    var lg = gone("lys"), bg = gone("briha");
                    if (lg && bg) {
                        window.clearOutput();
                        out("You pass the scraped-out hollow where a deserter used to hide from the patrols. It’s empty now. Somebody has left a few seeds pushed into the dead sand, in a neat little row.");
                        next();
                        return true;
                    }
                    // The game rolls rand(2) first: 0 = Lys (gold), anything else = Briha (red).
                    if (lg) forceRand = 1; else if (bg) forceRand = 0;
                }
                try { return orig.apply(this, arguments); } finally { forceRand = null; }
            };
        }) && ok;
        ok = wrapGlobal("fedQuestEvacuate", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                try {
                    if (on() && list(canLeave).length) {
                        var nx = btnFunc(0);
                        if (nx) window.addButton(0, "Next", function () { stragglers(nx); });
                    }
                } catch (err) { dbg("pickup hook: " + err); }
                return r;
            };
        }) && ok;
        return ok;
    }
    function install() {
        var a = hookGlobals();
        var b = wrapGlobal("juliansOffice", function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                P(officeExtra);
                return r;
            };
        });
        var c = P(hookRooms, false);
        return a && b && c;
    }
    if (!install()) {
        var tries = 0;
        var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
    }
    setInterval(install, 5000);

    /* ---------- Landing on Mhen'ga ---------- */
    function hangar() {
        if (!on()) return false;
        var l = list(riding);
        if (!l.length) return false;
        landing(l);
        return true;
    }
    function landing(l) {
        scene(l);
        if (F().TN_MD_FLIGHT === 1) {
            out("With the colony settled down in Esbeth and the last of the crates carried off, " + (l.length === 2 ? "only two myr are" : "only one myr is") + " left in your cargo hold: " + names(l) + ", standing at the foot of your ramp and looking out at the green.");
        } else {
            out("Your ship settles onto Esbeth’s landing pad, and when you open the cargo ramp the smell of the jungle rolls in: wet earth and sap and a hundred flowers. " + names(l) + (l.length === 2 ? " come" : " comes") + " up out of the hold to look.");
        }
        if (l.indexOf("lys") >= 0) para("Lys walks halfway down the ramp, crouches, and puts all four hands flat on the steelcrete like she’s checking whether it’s warm. Then she looks over the edge of the pad, down at the jungle below, and makes a little sound in her throat. " + q("It’s so <i>green</i>. Everything is alive."));
        if (l.indexOf("briha") >= 0) para("Briha stands at the top of the ramp with her rifle slung, squinting her good eye at the trees, at the town, at the sky, like she’s waiting for something to go wrong. Nothing does. After a while, very slowly, she unslings the rifle and leans it against the hull.");
        if (l.indexOf("lys") >= 0) para("A pair of Estallia’s daughters come down the road from the colony while you’re unloading, carrying baskets of tubers in from the fields. They stop when they see Lys, a gold in a ragged deserter’s coat, and for a moment nobody says anything. Then the older of the two looks at the dirt under Lys’s nails and asks if she knows anything about farming. " + q("A little,") + " Lys says. They tell her the colony is short of hands, and that nobody there asks about the war.");
        if (l.indexOf("briha") >= 0) para("Flahne at the customs office knows of an empty house at the southwest bend of town, a prospector’s place, small and plain, with one bedroom and a porch. She signs it over to Briha for a month of patrols on the west road and a promise that the rifle stays unloaded inside town.");
        para((l.length === 2 ? "Lys and Briha look" : NM[l[0]] + " looks") + " at you. " + q("So, captain,") + " " + (l.indexOf("briha") >= 0 ? "Briha" : "Lys") + " says. " + q("What happens now?"));
        decide(l, 0);
    }
    function decide(l, i) {
        if (i >= l.length) { landed(l); return; }
        var k = l[i];
        window.clearMenu();
        if (roomFor(1)) window.addButton(0, "Crew", function () { setSt(k, CREW); setFrom(k, undefined); F().TN_MD_SETTLED_TS = now(); para(choseCrew(k)); decide(l, i + 1); }, "Crew: " + NM[k], "Ask " + NM[k] + " to stay aboard as part of your crew.");
        else window.addDisabledButton(0, "Crew", "Crew: " + NM[k], "Your ship has no free crew quarters. She can settle in Esbeth for now, and you can ask her aboard later.");
        window.addButton(1, HOME_BTN[k], function () { setSt(k, HOME); setFrom(k, undefined); F().TN_MD_SETTLED_TS = now(); para(choseHome(k)); decide(l, i + 1); }, HOME_BTN[k] + ": " + NM[k], k === "lys" ? "Lys goes to live with Estallia’s colony and helps on their farm and in their gardens." : "Briha moves into her own house, west of Southwest Esbeth.");
        if (l.length > 1) para("<b>" + NM[k] + ":</b> crew, or " + (k === "lys" ? "the colony" : "her own house") + "?");
    }
    function choseCrew(k) {
        return k === "lys"
            ? "Lys blinks at you, then laughs and hugs you with all four arms at once. " + q("You want me? On a starship? I’ll put plants everywhere. You’ll have to stop me.") + " <b>Lys joins your crew.</b>"
            : "Briha looks at you a long time, then nods once, sharp, like she’s been given orders she can live with. " + q("Somebody has to watch your back out there. Fine. Sergeant Briha, reporting.") + " <b>Briha joins your crew.</b>";
    }
    function choseHome(k) {
        return k === "lys"
            ? "Lys looks up the road after the two farm girls, then back at you, and you’re not sure she even hears the rest of the sentence. " + q("Real fields. Rows and rows. And they said there’s a garden by the hive with nothing in it yet.") + " She’s already walking. " + q("Sydranas. I’ll fill it with sydranas.") + " <b>Lys goes to live with the gold colony.</b>"
            : "Briha lets out a long breath. " + q("A house. My own house. With a door that locks.") + " She almost smiles. " + q("I’ll walk the west road for the town, keep the jungle critters out. And maybe, I don’t know. Dance a little.") + " <b>Briha moves into her house, west of Southwest Esbeth.</b>";
    }
    function landed(l) {
        F().TN_MD_FLIGHT = undefined;
        time(30);
        dbg("landed: " + l.map(function (k) { return k + "=" + st(k); }).join(","));
        window.clearMenu();
        window.addButton(0, "Next", window.mainGameMenu);
    }

    /* ---------- Briha's house (the room west of Southwest Esbeth) ---------- */
    function cottageOpen() { return on() && home("briha"); }
    function bloomed() { return now() - num(F().TN_MD_SETTLED_TS) >= 3 * 1440; }
    function cottage() {
        if (!on() || !cottageOpen()) {
            out("A little prospector’s house sits at the bend of the road with its shutters closed. Nobody lives here.");
            return false;
        }
        var lh = home("lys") && lysOpen();
        out("Briha’s house sits just off Esbeth’s road at its southwest bend: a squat little prefab with one bedroom, a slanted roof and a narrow porch. Briha has painted the door red. ");
        out(home("lys") ? "There’s a window box of blue-green sydranas under the front window that Lys planted and comes by to water, whether Briha asks her to or not." : "The yard is bare, packed dirt, swept clean.");
        para("Briha’s rifle hangs on a peg by the door. " + pick(["When she’s not walking the west road, she practices out back on a square of packed dirt she’s swept smooth, counting under her breath.", "There’s a scratchy old music player on the porch rail, and a pair of worn dance shoes drying in the sun beside it.", "A town patrol armband is draped over the porch rail, next to a mug of cold coffee."]));
        if (lh && evening()) para(pick(["Lys has come over from the farm, still in her work clothes, and the two of them are arguing without much heat about whether the porch needs a second chair. It clearly does.", "Lys is sitting on the porch steps with a basket of the colony’s tubers on her knees, and Briha is peeling one with her combat knife.", "The two of them are eating supper on the porch, and Lys is laughing at something Briha said."]));
        else para("Briha is on the porch, oiling her rifle and pretending not to watch the road for you.");
        var s = 0;
        window.addButton(s++, "Briha", function () { menu("briha"); }, "Briha", "Go and see Briha.");
        if (lh && evening()) window.addButton(s++, "Lys", function () { menu("lys"); }, "Lys", "Lys is over from the farm for the evening.");
        if (lh && evening()) window.addButton(s++, "Both of You", function () { bothMenu(); }, "Both of You", "Spend time with both of them.");
        return false;
    }
    // Lys comes over from the farm from 5 PM to midnight.
    function evening() { var h = P(function () { return window.hours; }, 18); return h >= 17; }

    /* ---------- Lys with the golds ---------- */
    var FARM = "GOLD MYR FARMHOUSE", EMBASSY = "GOLD MYR EMBASSY";
    function roomObj(idx) { return P(function () { return window.findRoomByName("ARA ARA.MHEN’GA." + idx); }, null); }
    function farmOpen() { return !!roomObj(FARM) && P(function () { return window.tnEstalliaDoorsOpen && window.tnEstalliaDoorsOpen(); }, false); }
    function lysRoom() { return farmOpen() ? FARM : EMBASSY; }
    function lysOpen() { return P(function () { return window.myrOnMhenga(); }, false); }
    // Lys's day (Nest's schedule): 6-9 AM and 4-5 PM watering the garden plants in the rows nearest
    // the gate, 9 AM-4 PM weeding and breaking up the empty ground for new beds, 5 PM-midnight at
    // Briha's house (or on the farmhouse porch if Briha isn't home), midnight-6 AM asleep in the loft.
    function hourNow() { return P(function () { return window.hours; }, 12); }
    function lysShift() {
        var h = hourNow();
        if (h < 6) return "sleep";
        if (h < 9) return "water";
        if (h < 16) return "weed";
        if (h < 17) return "water";
        return cottageOpen() ? "briha" : "rest";
    }
    function lysWorking() { var sh = lysShift(); return sh === "water" || sh === "weed"; }
    function lysHere(idx) { return on() && home("lys") && lysOpen() && idx === lysRoom() && lysShift() !== "briha"; }
    function lysPlaceName() { return lysRoom() === FARM ? "the Field Farmhouse, east of the Brood Fields" : "the Gold Myr Embassy in West Esbeth"; }
    function lysLine(idx) {
        var sh = lysShift(), am = hourNow() < 12, fl = bloomed() ? "sydranas" : "seedlings";
        if (idx === FARM) {
            if (sh === "water") return am
                ? "Out in the rows closest to the gate, where the farm meets the road, Lys is working her way down the garden plants with a watering can in each of her four hands, giving every stem its drink before the sun gets high. The morning mist is still lifting off the fields around her. She waves to you with a dripping can."
                : "Out in the rows closest to the gate, Lys is making her last watering round of the day, four cans swinging, wetting down the plants the afternoon sun has wilted. The farm hands are already heading in, but she won’t until every row is done. She waves to you with a dripping can.";
            if (sh === "weed") return pick([
                "Out in the fields closest to the gate, Lys is on her knees between the rows, pulling weeds with all four hands and tossing them into a basket behind her without looking. Her back is gold with sun and dust. She sits up and waves when she sees you.",
                "Past the last planted row by the gate, Lys is breaking up the bare, empty ground with a mattock, turning over the hard Mhen’ga clay so the colony can put in new beds. She leans on the handle and waves when she sees you, breathing hard and grinning."]);
            if (sh === "rest") return "The fields by the gate are quiet for the night. Lys sits on the farmhouse porch with her boots off and her four hands wrapped around a mug, watching the " + fl + " by the porch sway in the dark. She waves you over.";
            return "The farmhouse is dark and the fields by the gate are still. Up in the loft, Lys is asleep; her muddy boots sit by the door and her watering cans are lined up beside them, ready for six o’clock.";
        }
        if (sh === "water") return "Through the back doors of the hall you can see the colony’s kitchen garden. Lys is out there " + (am ? "doing the morning watering" : "doing the evening watering") + ", a can in each of her four hands, going plant by plant. She waves to you with a dripping can.";
        if (sh === "weed") return "Through the back doors of the hall you can see the colony’s kitchen garden, where Lys is on her knees pulling weeds or breaking up the empty corner beds with a hoe for new planting. She waves to you with two dirty hands.";
        if (sh === "rest") return "Lys is sitting on the back step of the hall with a mug, looking out at the dark kitchen garden. She waves you over.";
        return "The hall is quiet. Lys is asleep in the colony’s back rooms; her watering cans sit lined up by the garden door, ready for six o’clock.";
    }
    var SLOTS_ROOM = [1, 2, 3, 4, 5, 7, 8, 9];
    function firstFreeIn(slots) {
        for (var i = 0; i < slots.length; i++) {
            var sl = slots[i];
            if (!P(function () { return window.hasButton(sl); }, false)) return sl;
        }
        return -1;
    }
    function lysRoomExtra(idx) {
        if (!lysHere(idx)) return;
        para(lysLine(idx));
        var sl = firstFreeIn(SLOTS_ROOM);
        if (sl >= 0) window.addButton(sl, "Lys", function () { menu("lys"); }, "Lys", lysShift() === "sleep" ? "Lys is asleep. You could wake her." : "Go and see Lys.");
    }
    function hookRooms() {
        var ok = true;
        [FARM, EMBASSY].forEach(function (idx) {
            var r = roomObj(idx);
            if (!r) { if (idx === EMBASSY) ok = false; return; }
            if (typeof r.runOnEnter !== "function") {
                var w0 = function () { P(function () { lysRoomExtra(idx); }); return false; };
                w0[MARK] = true; r.runOnEnter = w0; return;
            }
            for (var fn = r.runOnEnter, i = 0; fn && i < 50; fn = fn.__tnOriginal, i++) if (fn[MARK]) return;
            var orig = r.runOnEnter;
            var w = function () {
                var res = orig.apply(this, arguments);
                if (P(function () { return window.getCurrentLocation() === idx; }, false)) P(function () { lysRoomExtra(idx); });
                return res;
            };
            w[MARK] = true; w.__tnOriginal = orig;
            // Keep other mods' marks on top (Estallia's Court only looks at the top function, and
            // would wrap the embassy a second time without its mark there).
            Object.keys(orig).forEach(function (key) { if (key !== "__tnOriginal" && key.indexOf("__tn") === 0 && orig[key] === true) w[key] = true; });
            r.runOnEnter = w;
        });
        return ok;
    }

    /* ---------- Menus ---------- */
    function where(k) { return aboard(k) ? "ship" : "home"; }
    function menu(k) {
        scene([k]);
        var o = other(k);
        if (where(k) === "ship") {
            out(k === "lys" ? pick(["Lys has filled the little window in her quarters with pots of seedlings, and she’s misting them with a spray bottle when you come in. She lights up when she sees you.", "You find Lys in the galley, teaching the hydroponics unit who’s boss. She wipes her hands on her shirt and comes over."])
                : pick(["Briha is in her quarters doing sit-ups with her feet hooked under the bunk. She stops when she sees you and grins.", "You find Briha in the cargo hold, practicing a dance step with her eyes closed, counting under her breath. She stops when she hears you, but not quickly enough to hide that she was smiling."]));
        } else {
            out(k === "lys" ? lysGreet()
                : "Briha comes around from the back of the house, a little out of breath, wiping her face with a towel. " + q("Hey there, soldier."));
        }
        window.clearMenu();
        window.addButton(0, "Talk", function () { talkMenu(k); }, "Talk", "Talk with " + NM[k] + ".");
        window.addButton(1, k === "lys" ? "Flowers" : (sweet() ? "Sweet Kiss" : "Red Kiss"), function () { if (k === "lys") sexLys(); else sexBriha(); }, k === "lys" ? "Among the Flowers" : (sweet() ? "Sweet Kiss" : "Red Kiss"), k === "lys" ? "Let Lys pull you down somewhere soft and green." : (sweet() ? "Let Briha kiss you with her new, sweet venom, and see where it goes." : "Let Briha put her venomous lipstick on you, and see where it goes."));
        // Nest's ask: Farm Work only shows while Lys is in the fields (6 AM to 5 PM).
        if (where(k) === "home" && !(k === "lys" && !lysWorking())) window.addButton(2, k === "lys" ? "Farm Work" : "Her Dance", function () { if (k === "lys") garden(); else dance(); }, k === "lys" ? "Farm Work" : "Watch Her Dance", k === "lys" ? "Help Lys on the colony’s farm and in her flower garden for a while." : "Sit on the porch and watch Briha practice.");
        if ((aboard(k) && aboard(o)) || (k === "briha" && home(k) && home(o) && lysOpen() && evening())) window.addButton(3, "Both of You", bothMenu, "Both of You", "Spend time with both of them.");
        if (k === "briha") questButton();
        if (where(k) === "ship") {
            // Lys can only go to the golds once the colony has left Myrellion.
            if (k !== "lys" || colonyGone()) window.addButton(5, "Send Away", function () { sendAway(k); }, k === "lys" ? "Send to the Golds" : "Send to Her House", k === "lys" ? "Lys goes to live with the gold colony on Mhen’ga and helps on their farm. You can ask her back aboard there." : "Briha moves into her own house west of Southwest Esbeth on Mhen’ga. You can ask her back aboard there.");
            if (from(k) === "myr") window.addButton(6, "No Myr’s Land", function () { sendBackMyr(k); }, "Back to No Myr’s Land", NM[k] + " goes back to No Myr’s Land, where she came aboard. You can ask her aboard again there.");
        }
        else if (roomFor(1)) window.addButton(5, "Join the Crew", function () { joinCrew(k); }, "Join the Crew", "Ask " + NM[k] + " to come aboard your ship.");
        else window.addDisabledButton(5, "Join the Crew", "Join the Crew", "Your ship has no free crew quarters.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function lysGreet() {
        var sh = lysShift(), fl = bloomed() ? " and a sydrana tucked behind one ear" : "";
        if (sh === "water") return "Lys sets down her watering cans at the end of the row and comes over, her boots wet to the ankles" + fl + ".";
        if (sh === "weed") return "Lys gets up from the rows when she sees you, with dirt to her elbows on all four arms" + fl + ".";
        if (sh === "briha") return "Lys gets up from Briha’s porch steps, still in her work clothes, and comes over smiling.";
        if (sh === "rest") return "Lys puts her mug down on the porch rail and scoots over to make room for you.";
        return "Lys comes down the loft ladder in a blanket, yawning, her antennae flat and rumpled. " + q("Is something wrong? No? Then you just wanted to see me.") + " She smiles sleepily.";
    }
    function sendAway(k) {
        scene([k]);
        setSt(k, HOME);
        setFrom(k, undefined);
        if (!num(F().TN_MD_SETTLED_TS)) F().TN_MD_SETTLED_TS = now();
        var away = onMhenga() ? "" : " You’ll drop her at Esbeth next time you’re by.";
        out(k === "lys" ? "You ask Lys if she’d mind going back to the colony on Mhen’ga for a while." + away
            : "You ask Briha if she’d mind holding down her house on Mhen’ga for a while." + away);
        para(k === "lys" ? q("The farm girls will be glad. They never water anything right.") + " She gathers up her seedlings, one pot in each hand. " + q("Come and see me. Bring me something that grows.")
            : q("Somebody’s got to keep the jungle out of Esbeth.") + " She slings her rifle. " + q("Don’t be a stranger, soldier."));
        para("<b>" + NM[k] + " is " + (k === "lys" ? "with the gold colony (" + lysPlaceName() + ")" : "at her house, west of Southwest Esbeth") + ".</b>");
        time(5);
        next();
    }
    function joinCrew(k) {
        scene([k]);
        board(k);
        out(k === "lys" ? "You ask Lys if she’d like to come back aboard. She’s packed in about a minute, and most of that is the seedlings. " + q("Somebody has to keep your ship alive.")
            : "You ask Briha if she wants to come back aboard. She’s already got her rifle. " + q("About time. The jungle was getting boring."));
        para("<b>" + NM[k] + " rejoins your crew.</b>");
        time(10);
        next();
    }

    /* ---------- Talk ---------- */
    var TOPICS = {
        lys: [
            { id: "garden", label: "Sydranas", tip: "Ask about her flowers." },
            { id: "wife", label: "Her Wife", tip: "Ask, gently, about the wife she lost." },
            { id: "life", label: "New Life", tip: "Ask how she’s finding life off Myrellion." },
            { id: "briha", label: "Briha", tip: "Ask how she gets on with Briha." }
        ],
        briha: [
            { id: "dance", label: "Dancing", tip: "Ask about her dancing." },
            { id: "golds", label: "The Golds", tip: "Ask what it’s like living next door to a gold colony." },
            { id: "life", label: "New Life", tip: "Ask how she’s finding life off Myrellion." },
            { id: "lys", label: "Lys", tip: "Ask how she gets on with Lys." },
            { id: "venom", label: "Venom", tip: "Ask about her venom." }
        ]
    };
    function talkMenu(k) {
        scene([k]);
        out("You ask " + NM[k] + " if she has a minute to talk. " + (k === "lys" ? q("For you? I have all the minutes.") : q("Sure, soldier. Pull up a crate.")));
        talkButtons(k);
    }
    function talkButtons(k) {
        window.clearMenu();
        TOPICS[k].forEach(function (t, i) { window.addButton(i, t.label, function () { talk(k, t.id); }, t.label, t.tip); });
        window.addButton(14, "Back", function () { menu(k); });
    }
    function talk(k, id) {
        scene([k]);
        var o = other(k), oHere = !onMyr(o);
        var T = {
            lys_garden: function () {
                out("You ask Lys about her sydranas.");
                para(q("They’re a Gildenmere flower. Blue-green, big as your fist, with a smell like rain on hot stone.") + " She holds up two hands to show you the size, and the other two to show you how they nod on the stem. " + q("They only bloom in warm, wet ground, and they sulk if you move them. My wife and I grew them for weddings. Everybody in our district got married under our sydranas."));
                para(bloomed() || aboard(k) ? q("And they bloom here! The first week I just sat in the garden and cried. The colony girls put them on the queen’s table now, and Flahne buys a bunch every Monday for her desk. I’ve started a second bed.") : q("The seedlings are up already. A week, maybe two, and they’ll bloom. Real soil does that."));
            },
            lys_wife: function () {
                out("You ask Lys, gently, about her wife.");
                para("She’s quiet for a while, turning a seed over and over between her fingers. " + q("Her name was Teela. She was terrible with plants. She killed a cactus once, and I didn’t think that was possible. But she did all the books, and she talked to every customer like they were her best friend, and she could make anybody laugh."));
                para(q("I still can’t talk about how it happened. I’m sorry.") + " She smiles, a little wet. " + q("But I can talk about her now. I couldn’t do that on Myrellion. I think she’d like it here. She’d have hated the bugs."));
            },
            lys_life: function () {
                out("You ask Lys how she’s finding life off Myrellion.");
                para(q("Loud. Green. Wet. Everything has teeth.") + " She laughs. " + q("I love it. I sleep in the farmhouse loft with the other hands, and we’re up before the sun to work the rows. The tubers here grow twice as fast as at home. Nobody in Esbeth knows what a deserter is. They just know me as the flower lady."));
                para(q("I was scared of the colony, at first. I thought they’d see my coat and spit. But half of Estallia’s daughters are outlaws too, now. They don’t ask what I did in the war, and I don’t ask what they did. We just talk about soil."));
            },
            lys_briha: function () {
                out("You ask Lys how she gets on with Briha.");
                para(oHere ? q("Better than I thought. She snores, and she leaves her boots in the doorway, and she talks to her rifle when she thinks nobody can hear.") + " Lys smiles. " + q("But I go over to her house most evenings, and she always has the kettle on, and she walks me back to the farm in the dark so the jungle things leave me alone. I don’t think about her as a red anymore. Just Briha.")
                    : q("The red girl, from over the ridge? I hope she’s all right out there. If you see her, tell her the offer stands. There’s room in the garden for everybody."));
            },
            briha_dance: function () {
                out("You ask Briha about her dancing.");
                para(q("Before the war, I wanted to go to the dance school in Rivalle. Real dance, not marching. I practiced every night in my mother’s kitchen.") + " She does a little turn on one foot, quick and neat, and catches herself on a scarred side. " + q("Then the war, and the eye, and I thought, well, nobody wants a one-eyed dancer with a hole next to her heart."));
                para(q("But here? Nobody cares. Burt let me dance on his stage one night, and the whole bar clapped. A drunk ausar threw credits at me. I’m not sure what kind of dance he thought it was,") + " she snorts, " + q("but I kept the credits."));
            },
            briha_golds: function () {
                out("You ask Briha what it’s like living next door to a gold colony.");
                para(q("Weird. The first week, every time I walked past the embassy, my hand went to my rifle. I didn’t even notice I was doing it."));
                para(q("Then one of them stopped me on the road. A big gold, a soldier, with a scar like mine across her arm. She said, ‘Gildenmere?’ and I said, ‘Kressia.’ And she just nodded, and we stood there, and then she asked if I wanted to get a drink.") + " Briha shakes her head. " + q("We still don’t talk about the war. But we drink together on Thursdays."));
            },
            briha_life: function () {
                out("You ask Briha how she’s finding life off Myrellion.");
                para(q("Quiet. Too quiet, sometimes. I wake up at night and listen for the guns, and there aren’t any, and that’s almost worse.") + " She shrugs. " + q("But it gets better. I walk the west road for the town now, keep the varmints and the odd zil away from the houses. It’s good work. Nobody shoots back."));
                if (num(F().RED_MYR_BIRTHS) > 0) para(q("And I’m a lot closer to the kids now, aren’t I? You’ll have to take me to Tavros to see them one day.") + " Her good eye goes soft. " + q("I want them to see their mom isn’t a soldier anymore."));
            },
            briha_venom: function () { venomTalk(); },
            briha_lys: function () {
                out("You ask Briha how she gets on with Lys.");
                para(oHere ? q("She cries at sunsets. Every sunset. And she talks to her plants, which is crazy.") + " Briha rubs the back of her neck. " + q(home(k) && home(o) ? "But she comes over most evenings after the farm closes up, and she makes the best tea I’ve ever had, and I walk her back to the colony so the jungle things leave her alone. I don’t think about her as a gold anymore. Just Lys." : "But she makes the best tea I’ve ever had, and she doesn’t flinch when I wake up shouting. She just brings me a cup. I don’t think about her as a gold anymore. Just Lys.")
                    : q("The gold with all the hair? I hope she’s okay out there. If you see her, tell her there’s room in the house."));
            }
        };
        var fn = T[k + "_" + id];
        if (fn) fn();
        time(10);
        talkButtons(k);
    }

    /* ---------- Things to do on Mhen'ga ---------- */
    function garden() {
        scene(["lys"]);
        out("You roll up your sleeves and ask Lys what needs doing. She hands you a hoe and a sack of something that smells awful. " + q("Fertilizer. From the hive. Don’t ask."));
        para(lysShift() === "water"
            ? "She swaps the hoe for a pair of watering cans instead. You spend the first part of the hour with her in the rows closest to the gate, filling cans at the pump and walking the garden plants one by one, sweet tubers, honey-ferns, beans on their poles, giving each a long drink at the roots. Lys shows the young farm hands how to tell a sick plant from a thirsty one by the curl of its leaves, and they listen to her like she’s their teacher, which you suppose she is now."
            : "You spend the first part of the hour out in the fields closest to the gate with her and a gang of young farm hands, pulling weeds from between the rows, then taking turns with a mattock on the empty strip past the last row, breaking up the hard clay and raking it smooth so the colony can put in new beds. Lys shows the girls how to tell a weed from a seedling by the smell of a crushed leaf, and they listen to her like she’s their teacher, which you suppose she is now.");
        para(bloomed()
            ? "Then you follow her back to her flowerbeds, where the sydranas have come up tall and heavy-headed, and spend the rest of the hour tying up the stems that have started to bend. Twice a colony girl comes by for a bunch for the queen’s table, and Lys cuts it for her still kneeling in the dirt."
            : "Then you follow her back to her flowerbeds and spend the rest of the hour thinning seedlings and pressing new seeds into the dark, wet soil. Every now and then she stops just to pick up a handful of earth and squeeze it and smell it, like she still can’t believe it’s real.");
        para("When you’re done, she cuts a single blue-green " + (bloomed() ? "sydrana" : "fern frond") + " and tucks it behind your ear. " + q("There. Now you look like a proper farmhand."));
        time(60);
        next();
    }
    function dance() {
        scene(["briha"]);
        out("You sit on the porch steps and ask Briha if she’ll show you what she’s been practicing. She goes a little pink around her scar. " + q("It’s not ready.") + " You tell her you don’t care. She sighs, sets the old music player going on the porch rail, and steps out onto her square of swept dirt.");
        para("It starts slow, and stiff, and she’s counting under her breath. Then the music picks up and something in her lets go. She spins, low and quick, all four limbs and her round abdomen moving in a rhythm you wouldn’t have thought a myr could manage, and on the turns she throws her arms out wide like she’s catching something. Her bad eye is closed. She’s smiling.");
        para("When the music ends she’s breathing hard and glowing with sweat, and she glares at you like she’s daring you to say something. You clap. After a moment she bows, deep and formal, like she’s on a real stage. " + q("Dance school of Rivalle, class of never,") + " she says. But she’s grinning.");
        time(30);
        next();
    }

    /* ---------- Sex: Lys, "Among the Flowers" ---------- */
    function sexLys() {
        scene(["lys"]);
        var k = kind(), c = cockIdx(), ship = aboard("lys");
        var spot = ship ? "her quarters, where she’s lined every shelf with pots of seedlings and the air is thick and green" : (bloomed() ? "the far end of her flower garden, where the sydranas grow tallest and hide everything from the colony" : "the far end of the honey-fern rows, where the fronds grow tall enough to hide everything from the colony");
        out("You catch one of Lys’s four hands as she reaches for her watering can and tell her the " + (ship ? "flowers" : "farm") + " can wait. She looks at you, then at your face, and her cheeks go gold. " + q("Oh. Oh, I see.") + " She takes your hand in two of hers and leads you to " + spot + ".");
        para("She kisses you first, slowly, carefully, her scarred lip catching on yours. Her other two hands are already busy with the ties of her ragged shirt, and when it falls open, her breasts spill out, heavy and gold-flecked and tipped with dark, stiffening nipples. Up close, she smells like soil and honey. " + q("I haven’t done this somewhere soft in a very long time,") + " she whispers. " + q("Not in a trench. Not on sand."));
        para((ship ? "She pulls you down onto her bunk, where she’s spread a blanket she’s embroidered with little blue flowers. It smells like her, soil and honey and something green." : "She pulls you down into the grass between the rows, where the ground is warm and springy and the stems close over you like curtains. A few petals shake loose and drift down onto her chest.") + " She can’t seem to decide where to put all four of her hands, and she laughs at herself, breathless. " + q("Sorry. It’s been a while.") + " You tell her there’s no rush.");
        para(body({
            biped: "You let her lay you back." + strip(),
            taur: "You fold your legs under you and settle onto your side so she can reach you, and she runs all four hands down your flank like she’s calming a nervous animal." + strip(),
            naga: "You let your coils spread out under the two of you, and she laughs as she sinks into them, delighted. " + q("You’re warm, like the ground.") + strip()
        }) + " Lys takes her time looking at you, her big black eyes moving slowly over every inch, and the look on her scarred face is pure wonder. She touches you like you might vanish. When she finally leans in to kiss your neck, her breath is shaking.");
        if (k === "cock") {
            para("Lys gets her first good look at your [pc.cock " + c + "] and lets out a soft little breath. Two of her hands wrap around it at once, one over the other, black chitin fingers smooth as polished stone, while the other two slide down to cup " + (P(function () { return PC().balls > 0; }, false) ? "your [pc.balls]" : "your thighs") + ". She strokes you slowly, watching your face, learning what makes you twitch. Her touch is careful at first, then bolder. By the time she’s done exploring, she’s humming under her breath.");
            para("When she’s satisfied she straddles you, her gold-plated abdomen curling up behind her, and reaches down between her own legs. She’s already soaked. She takes your [pc.cockHead " + c + "] and rubs it through her folds, back and forth, until you’re both slick, and then sinks down on you inch by inch with her eyes squeezed shut and her mouth open. " + q("Oh. Oh, you feel <i>alive</i>."));
            P(function () { PC().cockChange(); });
            para("She rides you slow at first, rolling her hips the way she might work soil with her hands, deep and patient. Her four hands are everywhere: two braced on " + body({ biped: "your chest", taur: "your flank", naga: "your coils" }) + ", one tangled in your hair, one squeezing her own breast until a bead of golden honey wells up at the nipple. She catches you looking and laughs, low and breathless, and leans forward so the next drop lands on your lips. It’s sweet as anything.");
            para("The pace builds. Her abdomen sways behind her for balance, her wild hair falling around both your faces like a tent, and she starts to whimper every time she bottoms out, her inner walls fluttering around your [pc.cock " + c + "]. She’s close, and she’s not shy about it. " + q("Please, please, don’t stop, I’ve wanted, I’ve <i>wanted</i>.") + " She comes with a cry she muffles against your shoulder, clenching down on you so hard you can’t hold back.");
            para("You bury yourself in her and cum, pumping your [pc.cum] deep into her quivering pussy while she shakes on top of you, all four of her arms wrapped around you so tightly you can barely breathe. She doesn’t let go for a long time. When she finally does, a warm trickle of your seed runs down her thigh onto " + (ship ? "the blanket" : "the grass") + ", and she doesn’t seem to care at all. She just laughs softly into your neck, still trembling.");
        } else if (k === "pussy") {
            para("Lys slides down your body, kissing as she goes, until her face is between your [pc.thighs] and her breath is warm on your [pc.vagina]. She looks up at you with her big black eyes. " + q("I used to be very good at this,") + " she says. " + q("Let’s see if I remember."));
            para("She remembers. She licks you in long, slow strokes from bottom to top, then flicks her tongue over your [pc.clit] until you squirm, then slips one smooth chitin finger inside you, then another. Two of her hands hold your hips down. The fourth reaches up to " + (P(function () { return PC().biggestTitSize() >= 1; }, false) ? "squeeze your [pc.breasts]" : "lace its fingers with yours") + ". She’s patient. She builds you up and lets you settle and builds you up again, like she has all the time in the world.");
            para("When you’re trembling and soaked she climbs back up and fits herself against you, her gold-flecked thigh between yours and yours between hers, and starts to grind. Her pussy is hot and slick against your own, her heavy breasts crushed to " + body({ biped: "your chest", taur: "your side", naga: "your chest" }) + ", and every time she rolls her hips her clit drags across yours. It’s slow and clumsy and wonderful. She bites her scarred lip each time she rocks forward, trying not to make a sound and failing.");
            para("She squeezes one of her breasts as she moves, and a bead of golden honey wells up at her dark nipple. She catches you looking and laughs, breathless, and lifts it to your lips. It’s sweet as anything. You suck on it while she grinds against you faster and faster, all four of her hands stroking and squeezing and holding, until you can’t tell which ones are where.");
            para("You come first, crying out against her breast, your [pc.girlCum] slicking both your thighs. The feel of it pushes her over a heartbeat later, and she shudders on top of you with a long, high whimper, her abdomen curling tight behind her, and wraps all four arms around you so tight you can barely breathe. She doesn’t let go for a long time. When she finally does, she kisses your forehead, then your nose, then your mouth, very softly.");
        } else {
            para("Lys runs her hands over your smooth, empty crotch, curious rather than disappointed, and then grins. " + q("Then I’ll just have to take care of myself, and you can help.") + " She says it like it’s the best idea she’s had all week. Two of her hands are already sliding down her own belly.");
            para("She climbs up and straddles your face, her abdomen curling up behind her, and lowers her dripping pussy to your lips. She’s already soaked, and she tastes of honey and salt. You lick her slowly from bottom to top and she shivers all over, two of her hands bracing on " + body({ biped: "your chest", taur: "your flank", naga: "your coils" }) + ", the other two cupping her heavy breasts. Her scent fills everything, warm and sweet, and you can feel the heat of her against your lips.");
            para("You find her clit and circle it with your tongue, and she starts to rock against your face in slow, deep rolls. Every pass of your tongue makes her thighs tremble. She’s murmuring something under her breath, half in her own language and half in yours. You don’t need a translation.");
            para("She squeezes one of her breasts, and a bead of golden honey wells up and drips down onto your cheek. " + q("Sorry. Sorry. That happens.") + " She doesn’t sound very sorry. She sounds like she’s melting.");
            para("You slip your tongue inside her and she gasps, grinding down harder, faster, her whimpers getting higher and closer together. Her thighs clamp around your head. All four of her hands are on her own body now, pinching, squeezing, rubbing, as she chases it. " + q("Please, please, I’m, oh, <i>oh</i>."));
            para("She comes with a cry she can’t muffle, flooding your mouth and chin, her abdomen curling tight and her whole body shaking above you. You hold her hips and keep licking through it until she’s too sensitive to take any more and falls off you into " + (ship ? "the blanket" : "the grass") + ", laughing and gasping. She lies there in a tangle of limbs, breathing hard. Then she rolls over, grinning, and kisses the taste of herself off your lips.");
        }
        para("Afterward she lies with her head on " + body({ biped: "your chest", taur: "your side", naga: "your coils" }) + " and draws little shapes on your skin with one finger. " + (ship ? "The seedlings rustle on the shelves as the ship’s air cycles." : bloomed() ? "Overhead, a sydrana nods in the breeze and drops a single blue-green petal on her nose." : "Overhead, a honey-fern frond nods in the breeze and drops a little seed on her nose.") + " She doesn’t brush it off. Her abdomen curls loosely against you, warm and heavy, and her breathing slows until it matches yours.");
        para(q("Thank you,") + " she murmurs. " + q("For the soil. And the sky. And this.") + " You tell her she doesn’t have to thank you. She just smiles and closes her eyes, and for a while neither of you says anything at all.");
        bump("TN_MD_SEX_LYS");
        time(45);
        cum();
        next();
    }

    /* ---------- Sex: Briha, "Red Kiss" ---------- */
    function sexBriha() {
        scene(["briha"]);
        var k = kind(), c = cockIdx(), ship = aboard("briha");
        var sw = sweet();
        if (!sw) {
            out("You tell Briha you’ve been thinking about her lipstick. She raises the eyebrow over her good eye. " + q("Have you, now. You know what’s in it, right? Red myr venom. One kiss and you’ll be begging."));
            para("She steps in close, close enough that you can smell the sharp, spicy perfume of it. " + q("Last chance to run, soldier.") + " Her good eye is bright and daring. She hooks a finger in your collar and waits, smirking, to see who will blink first. You do.");
            para("You don’t run. She grabs " + body({ biped: "the front of your shirt", taur: "your shoulders", naga: "your shoulders" }) + " and kisses you hard, all teeth and lips and tongue, and the red paint on her mouth smears across yours. It tingles. Then it burns, sweet and hot, and the heat runs down your throat and spreads through your chest and lower, much lower, until your whole body is humming.");
            para(q("There it is.") + " Briha pulls back to watch your face, smug, her one good eye bright. " + q("Feels good, right? I used to hate that venom. Every time a squadmate kissed me in the trenches it was because they were scared and wanted to forget for a while. It feels different when it’s for fun."));
        } else {
            out("You tell Briha you’ve been thinking about her mouth. She raises the eyebrow over her good eye and licks her bare lips, slow, on purpose. No paint on them anymore. She hasn’t worn it since the tonic. " + q("Have you, now. Want a taste of the new stuff, soldier?"));
            para("She steps in close enough that you can smell it on her breath, warm and sweet, like honey cut with pepper. Her good eye is bright and daring. She hooks a finger in your collar and waits, smirking, to see who will blink first. You do.");
            para("She grabs " + body({ biped: "the front of your shirt", taur: "your shoulders", naga: "your shoulders" }) + " and kisses you deep and slow, her tongue sliding over yours, and her spit tastes like candy and burns like a shot of something strong. The heat blooms in your mouth and spreads, down your throat, through your chest and lower, much lower, until your whole body is humming. It’s every bit as strong as the old venom. It just doesn’t have hooks in it.");
            para(q("There it is.") + " Briha pulls back to watch your face, smug, her one good eye bright, and wipes a shining string of spit off your lip with her thumb. " + q("All the fun and none of the leash. You’ll want me tomorrow because you want me, not because your blood says so."));
            para("She grins. " + q("Haswell can keep his vials. This is better straight from the tap.") + " She licks her lips slowly, watching you watch her.");
            sweetDose();
        }
        para("She pushes you back toward " + (ship ? "her bunk" : "the bed in her little bedroom, under a window box full of Lys’s sydranas") + "." + strip() + " She sheds her own clothes fast, like a soldier, and stands there for a moment letting you look: the red chitin plating on her arms and legs, the round, glossy abdomen behind her, the scar beside her heart and the one over her eye, and her full, perky breasts. She doesn’t hide any of it.");
        if (k === "cock") {
            para("Your [pc.cock " + c + "] is already standing at full attention, pulsing with every heartbeat from the venom. Briha drops to her knees and looks at it like it owes her money. " + q(sw ? "Let’s give you some more of that sweet stuff." : "Let’s give you some more of that lipstick.") + " She kisses the tip, then the shaft, " + (sw ? "letting a slow, shining line of spit run down it" : "leaving red marks all along it") + ", and every " + (sw ? "inch of it" : "one of them") + " burns and throbs until you’re gripping " + body({ biped: "the edge of the bunk", taur: "the bedframe with your forelegs braced", naga: "the bedframe with your coils locked tight" }) + ".");
            para("When she can see you’re about to beg, she climbs up onto " + body({ biped: "your lap", taur: "the bed in front of you and backs up against your lower body", naga: "your coils" }) + " and lines you up with her pussy. She’s wet, and hot, and she sinks onto you in one smooth drop and lets out a growl through her teeth. " + q("Fuck. Fuck, that’s good."));
            P(function () { PC().cockChange(); });
            para("She rides you hard and fast, the way she does everything, her abdomen bouncing behind her and her hands braced on " + body({ biped: "your shoulders", taur: "your flank", naga: "your chest" }) + ". The venom has you so sensitive that every stroke is like a jolt of electricity, and she knows it, the brat. She slows right down whenever you get close, grinding in tight little circles and grinning at your face. " + q("Not yet. Not until I say."));
            para("She leans down and kisses you again, " + (sw ? "fresh sweetness" : "fresh paint") + ", fresh fire, and starts to bounce in earnest. Her breasts are swinging in your face, and her inner walls clench around you in waves. She’s gasping now, her bad eye squeezed shut and her good one fixed on yours, and she reaches down to rub her clit with two fingers. " + q("Now. <i>Now</i>, soldier. Cum for me."));
            para("You do, with a shout, pumping your [pc.cum] into her in thick, venom-driven spurts that seem to go on forever. She comes right with you, shaking and swearing, her pussy milking you for every drop. When it’s over she falls forward against you, sweaty and laughing, " + (sw ? "her lips still shining." : "a little smear of red still on her lips.") + " You lie there tangled together until your breathing slows.");
        } else if (k === "pussy") {
            para("Briha pushes your thighs apart and looks at your [pc.vagina], already slick and swollen from the venom. " + q("Look at you. All ready for me.") + " She kisses her way up your inner thigh, leaving a trail of " + (sw ? "wet, sweet kisses" : "red marks") + " that burn like little fires, and when she finally kisses your pussy, right on your [pc.clit], you nearly come off the " + (ship ? "bunk" : "bed") + ".");
            para("She eats you out like she’s on a mission, tongue flat and hard, then flicking, then sucking, two fingers sliding into you and curling. The venom makes every touch twice as much. She holds you down with one hand on your belly when you start to buck. " + q("Hold still, soldier. That’s an order."));
            para("When you’re right on the edge she stops, climbs up your body and settles her hips between your legs, her own pussy pressed to yours. She grinds against you, slow and hard, her abdomen swaying behind her for balance, and kisses you again " + (sw ? "with her sweet, burning tongue" : "with fresh red lipstick") + " until your whole mouth is on fire. Her breasts press soft and heavy against you. Every kiss sends a fresh wave of heat straight down between your legs.");
            para("You come grinding against her, crying out into her mouth, your [pc.girlCum] slicking both of you. She keeps going through it, rubbing her clit against yours, chasing it, her breath ragged. " + q("Almost, almost, <i>fuck</i>.") + " She comes a moment later, her whole body going rigid on top of you, and then she melts and collapses onto your chest, sweaty and laughing.");
        } else {
            para("Briha looks at your smooth, bare crotch with interest. " + q("Huh. Okay. More of me, then.") + " She doesn’t sound disappointed. She sounds like someone who has just been handed the whole bed.");
            para("She lies down beside you and takes your hand, pressing it between her legs. She’s soaked. You stroke her slowly, the venom making your fingertips tingle against her, and she guides you, showing you the rhythm she likes: hard and fast, no teasing. " + q("Yeah. Like that. Don’t you dare stop."));
            para("Then she pulls you down to kiss her again, " + (sw ? "fresh sweetness" : "fresh paint") + ", fresh fire, and while your lips are burning she climbs up and straddles your face. She’s hot and wet and tastes of salt and spice, and she grinds down onto your tongue with a growl. You grab her hips and hold on. She rides your mouth the way she does everything, hard and fast and without apology.");
            para("The venom is still running through you, and every brush of her thighs against your cheeks feels like too much and not enough. Somewhere in the middle of it you come anyway, from nothing but her weight and her taste and the burn on your lips, shuddering under her, and she laughs, breathless, and rides your face harder. " + q("Did you just... <i>damn</i>, soldier.") + " She sounds absolutely delighted with herself.");
            para("She comes a few moments later, swearing, her thighs clamping around your head and her abdomen curling tight behind her. When she’s done she slides off and lies down beside you, chest heaving, and wipes " + (sw ? "a string of spit" : "a smear of red") + " off your mouth with her thumb. She stays there a moment, one hand on your cheek, her good eye soft in a way she’d never admit to. Then she ruins it by grinning.");
        }
        para("You lie there together while the venom slowly fades. Briha’s head ends up on " + body({ biped: "your shoulder", taur: "your side", naga: "your coils" }) + ", and her fingers find your hand and lace through yours without either of you saying anything about it. " + (ship ? "The ship hums around you." : "Outside, you can hear Esbeth winding down for the evening, and a bird calling somewhere in the jungle.") + " It’s very quiet.");
        para(q("Hey, soldier.") + " She doesn’t look at you. " + q("Thanks. For getting me out.") + " Then, before you can answer: " + q("If you tell anyone I said that, I’ll deny it."));
        bump("TN_MD_SEX_BRIHA");
        time(45);
        cum();
        next();
    }

    /* ---------- Sex: both of them ---------- */
    function bothMenu() {
        scene(["lys", "briha"]);
        var ship = aboard("lys");
        out(ship ? "You find Lys and Briha together in the galley, Lys watering a pot of herbs and Briha sitting on the counter, swinging her legs and eating something out of a jar." : "You find Lys and Briha together on Briha’s porch, Lys still in her muddy farm clothes, sorting seeds into little paper packets, and Briha sitting on the rail, swinging her legs and eating something out of a jar.");
        para("They both look up at the same time. " + q("Captain!") + " says Lys. " + q("Soldier,") + " says Briha. They look at each other. Briha rolls her eye.");
        window.clearMenu();
        window.addButton(0, "Both of You", sexBoth, "Both of You", "Ask them both to bed.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function sexBoth() {
        scene(["lys", "briha"]);
        var k = kind(), c = cockIdx(), ship = aboard("lys"), sw = sweet();
        out("You ask them, as casually as you can, whether they’d want to take you to bed. Together. It doesn’t come out nearly as casually as you meant it to. Both of them stop what they’re doing.");
        para("Lys turns gold from her neck to her hairline and drops a whole packet of seeds. Briha just grins. " + q("Oh, she’s thought about it. She talks in her sleep.") + " Lys swats her with two hands at once. " + q("I do <i>not</i>."));
        para("But she doesn’t say no. She looks at you, then at Briha, then back at you, and nods, very small. " + q("If, if you both want to.") + " Briha’s grin goes soft around the edges when she hears it.");
        para("They pull you " + (ship ? "back to Lys’s quarters, the bigger of the two, among her shelves of seedlings" : "inside, to Briha’s bed under the window box of Lys’s sydranas") + "." + strip() + " Briha strips like it’s a race. Lys takes longer, all four hands fumbling with her buttons, until Briha gets impatient and helps her, and then the two of them are standing in front of you, gold and red, scarred and soft, both of them watching you with the same nervous hunger.");
        para("Briha kisses you first, and the venom " + (sw ? "in her sweet spit" : "in her red lipstick") + " goes through you like a lit fuse. Then, while you’re still gasping, she turns and kisses Lys. Lys squeaks into it, and then she doesn’t, and then her four arms are wrapped around Briha’s shoulders and her eyes are closed. When they come apart, Lys has " + (sw ? "shining lips" : "a smear of red on her lips") + " and a dazed, bright look on her face. " + q("Oh,") + " she says. " + q("Oh, <i>that’s</i> what it does."));
        if (sw) { para(q("Don’t worry,") + " Briha tells her, grinning. " + q("It wears off. No hooks. The doctor made sure.")); sweetDose(); }
        if (k === "cock") {
            para("Between the two of them they push you down onto the bed. Your [pc.cock " + c + "] is standing straight up, throbbing with the venom, and they both look at it. Briha kisses the tip, leaving " + (sw ? "a slick of sweet spit" : "a ring of red") + " that burns like a brand. Lys, flushed and giggling from the venom, licks the other side. Then they’re both at it at once, gold lips and red, tongues sliding past each other along your shaft, and you have to grab the sheets.");
            para("Briha decides it first. " + q("She rides, I sit on your face. She’s been waiting longer.") + " Lys doesn’t argue. She straddles " + body({ biped: "your hips", taur: "the bed in front of your lower body, reaching back to guide you", naga: "your coils" }) + ", reaches down with two hands to hold you steady, and sinks onto your [pc.cock " + c + "] with a long, shaking moan. Then Briha swings a leg over your head and lowers her hot, wet pussy onto your mouth, and you can’t see anything at all.");
            P(function () { PC().cockChange(); });
            para("You lick Briha while Lys rides you, slow and deep, and the two of them face each other over your body. You can hear them kissing again. You can feel Lys’s four hands on Briha’s breasts and Briha’s hands in Lys’s hair, and every so often a drop of honey lands warm on your chest from Lys’s nipples. The venom makes every sound and taste and touch three times as much.");
            para("Briha comes first, grinding down on your tongue and cursing into Lys’s mouth. Lys follows a moment later, clenching around your [pc.cock " + c + "] so hard you see stars, and that’s more than you can take: you cum with a muffled shout into Briha, pumping your [pc.cum] into Lys while she shakes on top of you. The two of them slump against each other over you, panting and giggling. Somewhere in the middle of it Lys says your name, softly, like she’s trying it out.");
            para("Afterwards they slide down on either side of you and fit themselves against you like they’ve planned it, Lys’s four arms around your chest and Briha’s leg thrown over yours, the two of them holding hands across your stomach. Briha complains that Lys’s elbows are too pointy. Lys tells her she has four of them, so Briha will just have to live with it. You lie between them and listen to them bicker, sticky and warm and too tired to move.");
        } else if (k === "pussy") {
            para("Between the two of them they push you down onto the bed. Your [pc.vagina] is already wet and aching from the venom, and Briha spreads your thighs and gets her mouth on it right away, painting your [pc.clit] with " + (sw ? "her sweet spit" : "red") + " until it burns. Lys climbs up beside your head and kisses you, soft and slow, her heavy breasts pressing against your " + body({ biped: "chest", taur: "side", naga: "chest" }) + " and a bead of honey smearing on your skin. You reach for both of them at once and get a handful of each.");
            para("Briha eats you out while Lys kisses you, and then they swap, and swap again. Lys is slow and patient, all lips and four careful hands. Briha is fast and hungry, fingers curling inside you. Between the two of them you lose track of who is where. The venom turns every touch into fire.");
            para("You come the first time with Lys’s tongue on your clit and Briha’s fingers inside you, crying out into Briha’s " + (sw ? "sweet" : "red") + " mouth. They don’t stop. Briha climbs onto your face, Lys climbs onto your hips and grinds her pussy against yours, and the two of them kiss each other over you while they ride. You stop trying to keep track of anything at all.");
            para("Lys comes against you with a high, shaking whimper, and the feel of her pussy throbbing on yours pushes you over again. Briha comes last, swearing into Lys’s mouth, her thighs locked around your head. Afterwards they slide down on either side of you, Lys’s four arms around your chest and Briha’s leg thrown over yours, holding hands across your stomach. Lys’s heartbeat flutters against your ribs, and Briha is already half asleep.");
        } else {
            para("Between the two of them they push you down onto the bed and take turns kissing every part of you they can reach, and with the venom in you, every one of those kisses lights up like a spark. Lys is slow and patient. Briha is fast and greedy. They argue in whispers about which of them gets your mouth first.");
            para("Briha wins. She straddles your face and lowers her hot, spicy pussy onto your tongue, while Lys lies down beside you and takes your hand and guides it between her own legs. You lick Briha and stroke Lys, and over your head the two of them start to kiss again, Lys’s four hands all over Briha’s breasts, Briha’s fingers knotted in Lys’s hair. You can hear every little sound they make.");
            para("The venom does something strange to you. With every grind of Briha’s hips and every whimper from Lys, a slow heat builds in you that has nowhere to go, until it just breaks, and you shake under them with a muffled cry, without anybody touching you at all. It catches you completely by surprise. Briha feels you shudder and laughs against Lys’s mouth, delighted.");
            para("Briha comes right after, swearing into Lys’s mouth and grinding down on your tongue. Lys follows a moment later, clenching around your fingers, a drop of honey falling from her nipple to your cheek. Afterwards they slide down on either side of you, Lys’s four arms around your chest and Briha’s leg thrown over yours, holding hands across your stomach. Lys’s heartbeat flutters against your ribs, and Briha is already half asleep.");
        }
        para("For a long while none of you says anything. " + (ship ? "The ship’s engines hum, and the seedlings rustle on their shelves." : "Outside the window, the sydranas in the window box nod in the evening breeze, and somebody in Esbeth is playing music.") + " Lys’s breathing slows against your side, and Briha’s thumb traces idle circles on the back of Lys’s hand. Then Briha says, to the ceiling, " + q("So, we’re doing this again, right?") + " and Lys laughs so hard she has to hide her face in your shoulder.");
        para(q("Yes,") + " Lys says, muffled. " + q("Yes, please.") + " Briha squeezes her hand. Neither of them lets go of you.");
        bump("TN_MD_SEX_BOTH");
        time(60);
        cum();
        next();
    }

    /* ---------- Briha's Venom (Nest's ask): Dr. Haswell makes her spit an aphrodisiac with no hooks ---------- */
    var VQ_PRICE = 10000, VQ_WAIT = 3 * 1440, SWEET = "Briha’s Sweet Venom";
    function vq() { return num(F().TN_MD_VQ); }
    function sweet() { return vq() >= 5; }
    function tonicReady() { return vq() === 3 && now() - num(F().TN_MD_VQ_TS) >= VQ_WAIT; }
    function onMhenga() {
        var gs = P(function () { return window.game.gamestate; }, {}) || {};
        return String(gs.currentLocation || "").indexOf("MHEN") >= 0 || String(gs.shipLocation || "").indexOf("MHEN") >= 0;
    }
    function credits() { return num(P(function () { return PC().credits; }, 0)); }
    // A kiss of the new venom: real lust, no addiction (never touches the game's venom counters).
    function sweetDose() {
        P(function () {
            var pc = PC();
            pc.changeLust(50);
            if (pc.hasStatusEffect(SWEET)) pc.removeStatusEffect(SWEET);
            pc.createStatusEffect(SWEET, 0, 0, 0, 0, false, "Icon_LustUp", "Briha’s sweet venom is still humming through you. It keeps you warm and wanting for a while, but it isn’t addictive.", false, 480, GLOBAL.STATUS_LUST_UP);
        });
    }
    function questButton() {
        var v = vq();
        if (v === 2) {
            if (home("briha") || onMhenga()) window.addButton(4, "Dr. Haswell", haswellVisit, "Dr. Haswell", "Walk Briha over to Dr. Haswell’s office in Esbeth so he can look at her venom.");
            else window.addDisabledButton(4, "Dr. Haswell", "Dr. Haswell", "Dr. Haswell is in Esbeth, on Mhen’ga. Take Briha there first.");
        } else if (v === 4) window.addButton(4, "The Tonic", drinkTonic, "The Tonic", "Give Briha the tonic Dr. Haswell made for her.");
    }
    function venomTalk() {
        var v = vq();
        if (v === 0) {
            out("You ask Briha about her venom. She touches her lips without seeming to notice, and her good eye drops away from yours.");
            para(q("What about it? It’s red myr venom. It’s why they put us on the front line.") + " She shrugs, stiff. " + q("A kiss and you’re hot. A few kisses and you’re hooked. Keep at it and you can’t think about anything but the next one. In the trenches the sergeants used it to keep scared kids from running. Some of them never got clean."));
            para(q("I like kissing you. I like kissing, period. But every time I do it I’m thinking, is this the one that hooks them? I don’t want anybody wanting me because their blood tells them to.") + " She rubs her mouth with the back of her hand. " + q("I want to kiss somebody without putting a leash on them. Is that stupid?"));
            para("You tell her it isn’t, and that you might know somebody who could help. There’s a Xenogen scientist in Esbeth, Dr. Julian Haswell, who studies exactly this kind of thing: alien biology, and how to change it. He isn’t cheap, and he isn’t nice, but he’s good.");
            para("Briha snorts. " + q("A corporate doctor. Great.") + " But she doesn’t say no. " + q("Fine. Talk to him. If he wants to poke at me, he can buy me a drink first."));
            F().TN_MD_VQ = 1;
            para("<b>New quest: Briha’s Venom.</b> Talk to Dr. Haswell in his office in Esbeth, west of the Xenogen front desk.");
        } else if (v === 1) {
            out("You ask Briha about her venom again. " + q("Did you talk to your doctor yet?") + " she asks. " + q("I’m not walking into a corporate lab unless somebody’s paid the man first. Those types don’t look at you unless there’s money on the table."));
        } else if (v === 2) {
            out("You tell Briha that Dr. Haswell wants to meet her. She grimaces. " + q("Then let’s get it over with. He’s in Esbeth, right? Take me there and I’ll let him look. Look, not touch."));
        } else if (v === 3) {
            out("You ask Briha how she feels about the doctor’s visit. She makes a face. " + q("He looked at my mouth like it was a slot machine.") + " Then, quieter: " + q("But if it works, I don’t care. He said a few days. Go and see him when it’s been long enough."));
        } else if (v === 4) {
            out("You tell Briha you have the tonic. She goes very still. " + q("Already?") + " She looks at the little bottle in your hand, then at you. " + q("Okay. Okay. Not here, not in front of anybody. When we’re alone."));
        } else {
            out("You ask Briha how the new venom feels. She grins, all teeth. " + q("Like I got my mouth back.") + " She leans in and kisses you, quick and sweet, and the heat of it rolls through you, warm and easy, with nothing underneath it pulling at you. " + q("See? You want more because you want more. Not because you have to."));
            para(q("Haswell keeps sending me messages asking for samples. I tell him to come and get them.") + " She laughs. " + q("He hasn’t yet."));
            sweetDose();
        }
    }
    // Dr. Haswell's office: wrapped from window.juliansOffice, which puts his "Dr. Haswell" button
    // on the office screen. Ours goes beside it, once you've met him.
    var OFFICE_SLOTS = [1, 2, 3, 4];
    function officeExtra() {
        if (!on() || !P(function () { return F().MET_DR_HASWELL !== undefined; }, false)) return;
        if (!P(function () { var b = window.ui.state.buttons[0]; return b && b.title === "Dr. Haswell"; }, false)) return;
        var v = vq();
        if (v !== 1 && v !== 2 && v !== 3) return;
        var sl = firstFreeIn(OFFICE_SLOTS);
        if (sl < 0) return;
        if (v === 3 && tonicReady()) window.addButton(sl, "Briha’s Tonic", haswellTonic, "Briha’s Tonic", "Ask Dr. Haswell whether Briha’s tonic is ready.");
        else window.addButton(sl, "Briha’s Venom", haswellAsk, "Briha’s Venom", "Ask Dr. Haswell about Briha’s venom.");
    }
    function haswellShow() { P(function () { window.showDrHaswell(); }); }
    function haswellAsk() {
        window.clearOutput(); haswellShow();
        var v = vq();
        if (v === 2) {
            out("Julian looks up from his screen. " + q("The red. You were going to bring her by. I don’t make house calls, Steele, not even for money.") + " He waves a clawed hand at the door. " + q("Bring her here, and I’ll take my samples."));
            window.clearMenu(); window.addButton(0, "Back", window.mainGameMenu); return;
        }
        if (v === 3) {
            var left = Math.max(1, Math.ceil((VQ_WAIT - (now() - num(F().TN_MD_VQ_TS))) / 1440));
            out("Julian doesn’t look up. " + q("The tonic is still in the sequencer. Retuning a gland isn’t making soup. Come back in " + (left === 1 ? "a day" : left + " days") + "."));
            window.clearMenu(); window.addButton(0, "Back", window.mainGameMenu); return;
        }
        out("You tell Dr. Haswell about Briha: a red myr deserter from Myrellion, with the same venom in her lipstick as every red, and she wants it changed. She wants the pleasure without the addiction.");
        para("Julian steeples his fingers. For a moment his slit pupils widen, and you think you’ve got him. Then he leans back. " + q("Red myr venom. A remarkable compound, really. A natural aphrodisiac, a dependency agent and a mild sedative, all in one secretion. The Rivalle army has been weaponizing it for decades.") + " His smile is thin. " + q("And you want me to take it apart. For a deserter. For free, I assume."));
        para(q("I have a lab to run, Steele. Investors. A zil project behind schedule.") + " He turns back to his screen. " + q("My time is expensive."));
        para("You get the impression that it would be a lot less expensive if some credits found their way onto his desk.");
        window.clearMenu();
        if (credits() >= VQ_PRICE) window.addButton(0, "Grease Palms", haswellPay, "Grease His Palms", "Slide " + VQ_PRICE.toLocaleString("en-US") + " credits across his desk.");
        else window.addDisabledButton(0, "Grease Palms", "Grease His Palms", "You need " + VQ_PRICE.toLocaleString("en-US") + " credits.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function haswellPay() {
        window.clearOutput(); haswellShow();
        P(function () { PC().credits -= VQ_PRICE; });
        F().TN_MD_VQ = 2;
        out("You transfer " + VQ_PRICE.toLocaleString("en-US") + " credits to Dr. Haswell’s account and turn your codex so he can see the screen. He glances at it, and his whole manner changes. He sits up. He smiles, and this time it almost reaches his eyes.");
        para(q("Well. That does change my schedule.") + " He pulls up a fresh file and starts typing. " + q("And to be frank with you, Steele, I’d have been curious anyway. A red myr venom with the dependency agent removed is a product. Xenogen could sell that to every pleasure house in the sector, and I want to know exactly what that compound does on its own."));
        para(q("Bring her here. I’ll need saliva, a gland scan and a blood sample. It won’t hurt.") + " He pauses. " + q("Much."));
        para("<b>Briha’s Venom:</b> bring Briha to Dr. Haswell. Use the <b>Dr. Haswell</b> button in her menu while you’re on Mhen’ga, or at her house.");
        window.clearMenu(); window.addButton(0, "Next", window.mainGameMenu);
    }
    function haswellVisit() {
        scene(["briha"]);
        out("You walk Briha down Esbeth’s main road to the Xenogen building. She keeps her rifle slung and her hand near it, and she glares at the receptionist on the way through. Dr. Haswell is waiting in his office, already gloved, with a tray of swabs and vials laid out on his desk.");
        para(q("The deserter. Excellent.") + " Julian looks Briha over the way you’d look over a used ship you’re thinking of buying. " + q("Sit. Open your mouth.") + " Briha looks at you. You nod. She sits, very stiffly, and opens her mouth.");
        para("He swabs the inside of her cheeks, the underside of her tongue, the little glands behind her lips. He holds each swab up to the light and turns it, and his slit eyes go wide and bright. " + q("Look at that viscosity. And the color. The concentration in the lip glands alone is extraordinary.") + " He breathes in, deep, and you realize he’s smelling it. " + q("And still active out of the body. Remarkable."));
        para("Briha closes her mouth. " + q("You lick that swab, doc, and I’ll break your fingers.") + " Julian blinks, and for a moment he looks almost embarrassed. Then he clears his throat and puts the swab in a vial.");
        para("He takes a blood sample next, then runs a scanner over her jaw and throat while a three-dimensional map of her venom glands spins on his screen. He talks the whole time, half to you and half to himself: the aphrodisiac compound, the binding agent that builds dependency, how the two are made in the same gland but by different cells. " + q("I can’t remove the gland. But I can retune it. A gene therapy, one dose. The gland keeps making the aphrodisiac, and simply stops making the binding agent."));
        para(q("Give me three days to build the sequence.") + " He’s already turning back to his screen. " + q("And Steele? I’m keeping the samples. That was always part of the price."));
        para("Outside, Briha spits in the dirt and wipes her mouth. " + q("Creep.") + " Then she glances at you, and her good eye is shining. " + q("Three days. Three days, and I can kiss you without worrying."));
        F().TN_MD_VQ = 3; F().TN_MD_VQ_TS = now();
        para("<b>Briha’s Venom:</b> go back to Dr. Haswell in three days for the tonic.");
        time(90);
        next();
    }
    function haswellTonic() {
        window.clearOutput(); haswellShow();
        out("Dr. Haswell has a small glass bottle waiting on his desk, filled with something clear and faintly pink. He holds it up between two claws so you can admire it. " + q("One dose. She drinks it all, on an empty stomach, and within an hour the dependency agent will stop being made. What’s already in her glands will be gone in a day."));
        para(q("I tested it on the samples, of course. The aphrodisiac is untouched. Stronger, if anything, without the binding agent getting in the way.") + " He smiles. " + q("Xenogen thanks you for your contribution to science. Do tell your friend that if she ever wants to sell her saliva, I pay very well."));
        F().TN_MD_VQ = 4;
        para("<b>You got Briha’s tonic.</b> Give it to her with the <b>The Tonic</b> button in her menu.");
        window.clearMenu(); window.addButton(0, "Next", window.mainGameMenu);
    }
    function drinkTonic() {
        scene(["briha"]);
        out("You give Briha the little bottle. She turns it over in her fingers for a long time, watching the pink liquid slosh from side to side. " + q("You trust him?") + " You tell her you don’t, but you trust that he wants it to work. Xenogen wants to sell it.");
        para("She laughs, short. " + q("Good enough.") + " She pulls the stopper out with her teeth and drinks it all in one go, and makes a face. " + q("Ugh. Tastes like bubblegum and pennies."));
        para("For a while nothing happens. Briha sits with her hands on her knees, waiting, and you sit with her. Then she frowns and touches her lips. " + q("It’s warm. My mouth is warm.") + " She runs her tongue over her teeth. " + q("It feels, I don’t know. Lighter."));
        para("After an hour she gets up and goes to wash her face, and when she comes back, the red paint on her lips is gone. Her mouth is bare for the first time since you met her, just the natural dark red of a red myr’s lips, and she looks younger without the paint, and a little nervous.");
        para(q("No more lipstick. I don’t need it anymore, do I? It’s in my spit now, the good part.") + " She takes a breath. " + q("So. Want to be the first to try it, soldier?"));
        F().TN_MD_VQ = 5;
        para("<b>Briha’s Venom is done.</b> Her kisses are an aphrodisiac now, and they can’t hook anyone.");
        time(60);
        window.clearMenu();
        window.addButton(0, "Kiss Her", sexBriha, "Sweet Kiss", "Try her new venom.");
        window.addButton(1, "Later", function () { menu("briha"); }, "Later", "Maybe later.");
    }

    /* ---------- Crew list ---------- */
    var lastSlots = 0;
    function crewShown() { return on() && (list(aboard).length > 0 || list(riding).length > 0); }
    function crewBlurb(slot) {
        lastSlots = 0;
        if (slot > 13) return "";
        var text = "";
        var a = list(aboard), r = list(riding);
        for (var i = 0; i < a.length && slot + lastSlots <= 13; i++) {
            var k = a[i];
            window.addButton(slot + lastSlots, NM[k], (function (kk) { return function () { menu(kk); }; })(k), NM[k], k === "lys" ? "The gold myr gardener." : "The red myr ex-sergeant.");
            lastSlots++;
            text += "\n\n" + (k === "lys"
                ? pick(["Lys has filled every window on the ship with pots of seedlings. You keep finding them in new places.", "Lys is in the galley, humming to herself and repotting something that’s outgrown its pot."])
                : pick(["Briha is doing her rounds of the ship, checking hatches out of old habit, a dance step creeping into her walk when she thinks nobody is looking.", "Briha is cleaning her rifle in the cargo hold, humming a Rivalle marching song that keeps turning into a waltz."]));
        }
        if (r.length) text += "\n\n" + names(r) + " " + (r.length === 2 ? "are" : "is") + " riding in your cargo hold until you next land on Mhen’ga.";
        return text;
    }
    function crewSlots() { return lastSlots; }

    /* ---------- Mod menu ---------- */
    function where2(k) {
        var s = st(k);
        if (s === CREW) return "on your ship";
        if (s === HOME) return k === "lys" ? (lysOpen() ? "with the gold colony, working their farm (" + lysPlaceName() + ")" : "with the gold colony (you can visit once the colony has settled in Esbeth)") : "at her house, west of Southwest Esbeth";
        if (s === RIDE) return "riding with you to Mhen’ga";
        if (!friendly(k) || !known(k)) return "in No Myr’s Land (not friendly with you yet)";
        if (k === "briha" && brihaPregnant()) return "in No Myr’s Land (won’t leave until your child is born)";
        return colonyGone() ? "in No Myr’s Land (ask her: Mhen’ga?)" : "in No Myr’s Land (she’ll come to the Queen’s pickup)";
    }
    function questLine() {
        var v = vq();
        if (v === 0) return "not started (Briha’s Talk > Venom)";
        if (v === 1) return "pay Dr. Haswell " + VQ_PRICE.toLocaleString("en-US") + " credits (his office in Esbeth, Briha’s Venom)";
        if (v === 2) return "bring Briha to him (Dr. Haswell button in her menu, on Mhen’ga)";
        if (v === 3) return tonicReady() ? "the tonic is ready at Dr. Haswell’s office" : "waiting on the tonic (3 days)";
        if (v === 4) return "give Briha the tonic (The Tonic in her menu)";
        return "done: her kisses are an aphrodisiac with no addiction";
    }
    var lastMsg = "";
    function moveLine(k) {
        if (aboard(k)) return "<b>" + NM[k] + ":</b> Send Back takes her to " + backName(k) + ".";
        var why = boardBlock(k);
        return "<b>" + NM[k] + ":</b> " + (why ? "can’t come aboard yet: " + why : "Bring Aboard puts her on your crew now, and Send Back later takes her back to " + (placeNow(k) === "myr" ? "No Myr’s Land" : placeNow(k) === "ride" ? "your cargo hold, riding to Mhen’ga" : (k === "lys" ? "the gold colony on Mhen’ga" : "her house on Mhen’ga")) + ".");
    }
    function act(a) {
        var k = a.indexOf("lys") === 0 ? "lys" : a.indexOf("briha") === 0 ? "briha" : null;
        if (!k) return false;
        if (/In$/.test(a)) {
            var why = boardBlock(k);
            if (why) { lastMsg = why; return true; }
            board(k);
            lastMsg = NM[k] + " is on your crew now. Find her in your ship’s crew list.";
        } else if (/Out$/.test(a)) {
            if (!aboard(k)) { lastMsg = NM[k] + " isn’t on your ship."; return true; }
            var b = sendBack(k);
            lastMsg = NM[k] + " is back " + (b === "myr" ? "in No Myr’s Land." : b === "ride" ? "in your cargo hold, riding to Mhen’ga." : (k === "lys" ? "with the gold colony on Mhen’ga." : "at her house on Mhen’ga."));
        } else return false;
        return true;
    }
    function pageHtml() {
        var html = "Lys and Briha, the gold and red myr deserters from No Myr’s Land, can come with you. When you pick up Queen Estallia and her daughters for the Federation Quest, they turn up at your ship too. If the colony is already on Mhen’ga, their friendly menu has a <b>Mhen’ga?</b> button and Steele offers to fly them both there. When you land at Esbeth, each one picks: stay aboard as crew, or settle in. <b>Lys</b> goes to live with the gold colony and helps on their farm and in their gardens (the Field Farmhouse with Estallia’s Court, or the Gold Myr Embassy). <b>Briha</b> gets a small house of her own, west of Southwest Esbeth, and Lys comes over in the evenings.";
        html += "\n\nThey need to be friendly with you first (the game’s own Non-hostile), and you need to know their names.";
        html += "\n\n<b>Lys:</b> " + where2("lys") + "\n<b>Briha:</b> " + where2("briha");
        html += "\n<b>Briha’s Venom:</b> " + questLine();
        if (on()) {
            html += "\n\n<b>Move them (Nest’s ask):</b> bring either one aboard as crew from wherever she is now, and send her back to that same place later. No trip needed; she still needs to be friendly with you, and there has to be a free crew room.";
            html += "\n" + moveLine("lys") + "\n" + moveLine("briha");
            if (lastMsg) html += "\n\n" + lastMsg;
            ["lys", "briha"].forEach(function (k) {
                html += aboard(k) ? '<button type="button" data-mod-act="' + k + 'Out">Send ' + NM[k] + " Back</button>"
                    : '<button type="button" data-mod-act="' + k + 'In">Bring ' + NM[k] + " Aboard</button>";
            });
        }
        lastMsg = "";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Lys and Briha leave No Myr’s Land with you: at the Queen’s pickup, or by asking them to come to Mhen’ga. Crew, or Lys with the gold colony’s farm and Briha in her own house. Dr. Haswell can make Briha’s venom non-addictive.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (a) { return P(function () { return act(String(a || "")); }, false); }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    /* ---------- Entry points for the .mod ---------- */
    window.tnMyrDesCottage = function () { return P(cottage, false); };
    window.tnMyrDesCottageOpen = function () { return P(cottageOpen, false); };
    window.tnMyrDesHangar = function () { return P(hangar, false); };
    window.tnMyrDesFriendly = function (isGold) { P(function () { friendlyMenu(!!isGold); }); };
    window.tnMyrDesBothGone = function () { return P(bothGone, false); };

    window.tnMyrDeserters = {
        version: "3.5",
        crewCount: function () { return P(crewCount, 0); },
        crewShown: function () { return P(crewShown, false); },
        crewBlurb: function (slot) { return P(function () { return crewBlurb(slot); }, ""); },
        crewSlots: function () { return lastSlots; },
        _t: {
            stragglers: stragglers, offer: offer, takeNow: takeNow, landing: landing, cottage: cottage, menu: menu,
            sexLys: sexLys, sexBriha: sexBriha, sexBoth: sexBoth, garden: garden, dance: dance, talk: talk,
            sendAway: sendAway, joinCrew: joinCrew, roomFor: roomFor, canLeave: canLeave, colonyGone: colonyGone,
            friendly: friendly, gone: gone, st: st, bothMenu: bothMenu,
            venomTalk: venomTalk, lysShift: lysShift, lysWorking: lysWorking, lysGreet: lysGreet, haswellAsk: haswellAsk, haswellPay: haswellPay, haswellVisit: haswellVisit,
            haswellTonic: haswellTonic, drinkTonic: drinkTonic, sweet: sweet, tonicReady: tonicReady,
            lysRoom: lysRoom, lysOpen: lysOpen, cottageOpen: cottageOpen, hookRooms: hookRooms, onMhenga: onMhenga,
            joinFromMyr: joinFromMyr, sendBackMyr: sendBackMyr, boardBlock: boardBlock, board: board, sendBack: sendBack, from: from,
            friendlyMenu: friendlyMenu, act: act, pageHtml: pageHtml
        }
    };
    dbg("loaded");
})();
