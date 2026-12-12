/* TN FisiHeatCycle for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Talk Fisianna out of her Breeder's Bliss habit by offering her a HeatRutCycle pill instead.

   In the game, once you've bred Fisianna with Breeder's Bliss, she starts dosing herself with it
   (a double dose) whenever your ship is in the system, and she jumps you at the residential deck
   plaza. Every repeat Breed Her has her take two more pills.

   - Her Pills (slot 7 in Fisianna's menu at the residential deck, North-East Plaza, once you've
     bred her at least once): ask her about the Bliss. She owns up to it, and you suggest a
     J'ejune HeatRutCycle pill instead: a natural heat that comes round on its own schedule.
   - Give It: needs one HeatRutCycle pack in your inventory (1,500 credits from the J'ejune
     vending machines; it needs TN_HeatRutCycle_v3.3.js). She takes the pink pill, keeps the blue
     one, and bins her Bliss. Her first heat starts right away.
   - While she's on the cycle:
       * Her heat follows the HeatRutCycle pace setting (Behemoth: every 20 days, 3 days each).
       * She only jumps you during her heat, once per heat, and the scene says it's her own heat.
       * Sex > Breed Her works during her heat with no pills. Outside it, the button says when
         her next heat is due.
   - Her Cycle (slot 7 afterwards): how it's going, and Stop It (she takes the blue pill she kept).
     Stopping puts her back the way the game has her. Talking her onto it again needs a new pack.
   - Flags (in your save): TN_FISI_HRC_TALKED, TN_FISI_HRC_START (game minute her cycle began),
     TN_FISI_HRC_SEEN (last heat she jumped you in, or you bred her in), TN_FISI_HRC_STOPPED.
   - Turned off (Android switch): Fisianna is the game's own again. Flags stay in the save.
   - Save-load: nothing is hooked on a character. The .mod part hands this file Fisianna's menu
     function each time the game builds it, and every other change asks this file at runtime.
   Needs TN_FisiHeatCycle_v3.3.mod. Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnFisiHeat) return;

    var MOD_ID = "TN_FisiHeatCycle";
    var NAME = "Fisianna's Heat Cycle";
    var PACK_PRICE = 1500;
    var DAY = 1440;
    // Same numbers as TN_HeatRutCycle_v3.3.js, used if that file isn't loaded.
    var PACES = {
        behemoth: { heatDays: 20, hours: 72 },
        monthly: { heatDays: 28, hours: 72 },
        weekly: { heatDays: 7, hours: 48 }
    };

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
            description: "Talk Fisianna out of her Breeder's Bliss habit by giving her a HeatRutCycle pill: a natural heat on a schedule, no more double doses.",
            supportsToggle: true
        });
        return true;
    }
    if (!register()) {
        var regTries = 0;
        var regTimer = setInterval(function () { if (register() || ++regTries >= 150) clearInterval(regTimer); }, 200);
    }

    /* ---------- Helpers ---------- */
    function safe(f, d) { try { var v = f(); return v === undefined ? d : v; } catch (err) { return d; } }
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
    function log(msg) { safe(function () { if (typeof window.tnDebugLog === "function") window.tnDebugLog("FisiHeatCycle: " + msg); }); }
    function now() { return safe(function () { return GetGameTimestamp(); }, 0); }
    function num(n) { return safe(function () { return n.toLocaleString(); }, String(n)); }
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
    function start() {
        clearOutput();
        author("TN");
        safe(function () { fisianna.showAll(); });
    }

    /* ---------- The pill pack ---------- */
    function packClass() { return safe(function () { return window.TnHeatRutCycleItem || null; }, null); }
    function packs() {
        var C = packClass();
        if (C) return safe(function () { return pc.inventory.itemQuantity(C); }, 0);
        return safe(function () { return pc.inventory.hasItem("TnHeatRutCycle", 1) ? 1 : 0; }, 0);
    }
    function usePack() {
        var C = packClass();
        try { pc.inventory.removeItemByClass(C || "TnHeatRutCycle", 1); }
        catch (err) { log("couldn't take the pack: " + (err && err.message || err)); }
    }
    function pace() {
        var key = safe(function () { return window.tnHeatRut.settings().pace; }, "behemoth");
        return PACES[key] || PACES.behemoth;
    }

    /* ---------- State ---------- */
    function bred() { return hasFlags() && flags.FISI_TIMES_BREED > 0; }
    function talked() { return hasFlags() && flags.TN_FISI_HRC_TALKED !== undefined; }
    function cycling() { return hasFlags() && typeof flags.TN_FISI_HRC_START === "number"; }
    function cycle() { return on() && cycling(); }
    function heatIndex() {
        var p = pace();
        return Math.floor(Math.max(0, now() - flags.TN_FISI_HRC_START) / (p.heatDays * DAY));
    }
    function inHeat() {
        if (!cycle()) return false;
        var p = pace();
        var into = Math.max(0, now() - flags.TN_FISI_HRC_START) % (p.heatDays * DAY);
        return into < p.hours * 60;
    }
    // Minutes until her next heat starts (0 while she's in heat).
    function untilHeat() {
        if (!cycle() || inHeat()) return 0;
        var p = pace();
        var into = Math.max(0, now() - flags.TN_FISI_HRC_START) % (p.heatDays * DAY);
        return p.heatDays * DAY - into;
    }
    function whenText() {
        var m = untilHeat();
        if (m <= 0) return "now";
        if (m < DAY) return "later today";
        var d = Math.ceil(m / DAY);
        return d === 1 ? "tomorrow" : "in " + d + " days";
    }
    function heatLeftText() {
        var p = pace();
        var into = Math.max(0, now() - flags.TN_FISI_HRC_START) % (p.heatDays * DAY);
        var left = p.hours * 60 - into;
        if (left <= DAY) return "it should ease off by tomorrow";
        return "it has about " + plural(Math.ceil(left / DAY), "day") + " left to run";
    }
    function markSeen() { if (hasFlags()) flags.TN_FISI_HRC_SEEN = heatIndex(); }

    // Called by the .mod at the plaza: true once per heat, the first time you walk up during it.
    function ambush() {
        if (!inHeat()) return false;
        if (flags.FISI_LAST_SEXED !== undefined && flags.FISI_LAST_SEXED + 60 > now()) return false;
        if (flags.TN_FISI_HRC_SEEN === heatIndex()) return false;
        markSeen();
        log("she jumps you, heat " + heatIndex());
        return true;
    }

    // Called by the .mod in her Sex menu, in place of the game's Breed Her button.
    function breedButton(cockIdx, scene) {
        if (inHeat()) {
            if (cockIdx >= 0) addButton(9, "Breed Her", function () { markSeen(); scene(); }, "Breed Her", "Fisianna’s in heat on her own. No pills needed.");
            else addDisabledButton(9, "Breed Her", "Breed Her", "You need a penis that fits her to breed her.");
        } else {
            addDisabledButton(9, "Breed Her", "Breed Her", "Fisianna isn’t in heat right now. Her next heat should start " + whenText() + ".");
        }
    }

    /* ---------- Scene text the .mod swaps in while she's on the cycle ---------- */
    var TEXT = {
        // ...you would worry that she came down with something fierce, [jumpWhy]
        jumpWhy: "but you know better: her heat has come round on its own, right on schedule, and she’s been stewing in it waiting for you.",
        // I’ve b-been waiting, ever since you entered the system. [jumpSay] P-please, [pc.name].
        jumpSay: "I... hng... I d-didn’t take anything this time, I promise. It just... came on, right when the pill said it would. This heat...",
        shyAsk: "Fisianna has been fidgeting and squirming beside you ever since you came in, and you know exactly why: her heat has come round right on schedule. <i>“Hey, Fisi. Want to put that heat of yours to good use?”</i>",
        shyAnswer: "\n\nThe cute girl’s eyes go wide and her face blushes brightly when she hears your question, but she looks just a little excited. She nods her head and rubs her arm shyly while averting her gaze, muttering her reply where you can barely hear it, <i>“U-um, y-yes. I didn’t take anything, like I promised. It’s just... me. I’ve been trying so hard not to think about it since you got here.”</i> She still won’t meet your eyes, but she scoots right up against you, both of her tails twitching.",
        shyTake: "\n\nShe doesn’t need any pills anymore. You run a hand down her back, and the heat she’s been holding in check all this time boils right over. Just a few seconds later,",
        boldAsk: "Fisianna’s heat has come round right on schedule, and she hasn’t been subtle about it since you arrived. <i>“Hey, Fisi. What do you say we put that heat of yours to good use?”</i>",
        boldAnswer: "\n\nFisianna blushes darkly, but she gamely faces you down. <i>“I was hoping you’d ask, [pc.name]. Just give me a minute to get what I need.”</i>",
        boldHands: "There’s no Breeder’s Bliss in her pawhands this time. Her heat is doing all the work on its own.",
        boldTake: "the blushing nekomata presses herself against you and lets her heat take over. Seconds later,"
    };
    function text(key) { return TEXT[key] || ""; }

    /* ---------- Fisianna's own menu (handed over by the .mod) ---------- */
    var gameMenu = null;
    function hook(fn) { if (typeof fn === "function") gameMenu = fn; }
    function back() {
        if (gameMenu) { gameMenu(); return; }
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    }
    function menu() {
        if (!on() || !hasFlags() || !bred()) return;
        if (cycling()) addButton(7, "Her Cycle", cycleTalk, "Her Cycle", inHeat() ? "Ask Fisianna how she’s handling her heat." : "Ask Fisianna how her HeatRutCycle is treating her.");
        else addButton(7, "Her Pills", pillsTalk, "Her Pills", talked() ? "Bring up the HeatRutCycle pill with Fisianna again." : "Ask Fisianna about the Breeder’s Bliss she’s been taking before you visit.");
    }

    /* ================================================================
       Her Pills
       ================================================================ */
    function cycleLine() {
        var p = pace();
        return "every " + plural(p.heatDays, "day") + ", for " + plural(Math.round(p.hours / 24), "day") + " at a time";
    }
    function pillsTalk() {
        start();
        var p = pace();
        if (!talked()) {
            flags.TN_FISI_HRC_TALKED = 1;
            log("talked");
            say(["You sit with Fisianna on the bench and ask if you can talk about something a little personal. Her ears swivel toward you, curious.",
                q("The Breeder’s Bliss,") + " you say gently. " + q("When I got here last time, you’d already taken a double dose before I’d even reached the plaza.") + "",
                "Fisianna flushes all the way up to her ears, and they droop flat against her hair. She stares at her paws for a long moment before she answers. " + q("I... I-I know. It’s just... that first time with you was the best I’ve ever felt. And now, whenever your ship docks, I think about it, and I... I take two. S-sometimes before I even know if you’re coming to see me.") + "",
                q("And afterwards...") + " She hugs her arms. " + q("Afterwards I feel so foggy. For days. I can barely read my own code. I keep telling myself I’ll stop, and then I hear your ship’s in the system again and...") + " She trails off with a tiny, miserable mew.",
                "You think about it, then mention the J’ejune HeatRutCycle pill. One pink pill gives a girl a natural heat cycle, like the Dreadscale Behemoths of Phaedra have: her body goes into heat on its own, " + cycleLine() + ", and the rest of the time her head is her own. No doses before you visit, no crash after. And the pack’s blue pill ends the whole thing whenever she wants.",
                "Fisianna’s ears creep back up as you talk. " + q("A r-real heat? Like... like a real cat?") + " Her tails curl around each other. " + q("Not just pills every time, and then that awful fog? I... I think I’d like that. I-I think I’d like that a lot.") + "",
                packs() > 0 ? "You happen to have a HeatRutCycle pack on you." : q("If you brought one, I’d try it,") + " she says quietly. " + q("I promise.") + " A pack costs " + num(PACK_PRICE) + " credits from the J’ejune vending machines."]);
        } else {
            say(["You bring up the HeatRutCycle pill with Fisianna again.",
                "She nods, rubbing her arm. " + q("I-I still want to try it. A real heat, " + cycleLine() + ", and my head clear the rest of the time. I’m so tired of the fog.") + "",
                packs() > 0 ? "You have a HeatRutCycle pack on you." : q("If you bring one, I’ll take it,") + " she promises. A pack costs " + num(PACK_PRICE) + " credits from the J’ejune vending machines."]);
        }
        processTime(5);
        clearMenu();
        if (packs() > 0) addButton(0, "Give It", giveIt, "Give It", "Give Fisianna your HeatRutCycle pack. Her heat starts right away, then comes back " + cycleLine() + ". Uses up the pack.");
        else addDisabledButton(0, "Give It", "Give It", "You need a HeatRutCycle pack. The J’ejune vending machines sell them for " + num(PACK_PRICE) + " credits.");
        addButton(14, "Not Now", function () {
            start();
            say(["You tell Fisianna you’ll think about it.",
                q("O-okay,") + " she says, and leans into your side. " + q("Thank you for not being mad at me.")]);
            back();
        }, "Not Now", "Leave it for now.");
    }

    function giveIt() {
        start();
        usePack();
        flags.TN_FISI_HRC_START = now();
        flags.TN_FISI_HRC_SEEN = 0;
        delete flags.TN_FISI_HRC_STOPPED;
        safe(function () { pc.removeStatusEffect("Fisi Breeding Cooldown"); });
        log("on the cycle");
        say(["You press the pastel blister pack into Fisianna’s paws. A tiny holo of Milly Bayes flickers up from the foil to cheerfully explain the pink pill and the blue one, and Fisianna listens to the whole spiel with her ears perked and her tails swishing.",
            "Before she takes it, she reaches into her vest pocket and pulls out a little box of Breeder’s Bliss. She turns it over in her paws once, then gets up, walks to the recycler by the bench and drops it in. " + q("There’s more in the cabinet at home,") + " she admits as she sits back down. " + q("I’ll throw those out too. T-tonight. I promise.") + "",
            "She pops the pink pill out of the foil and swallows it, then tucks the blue one carefully into her vest pocket where the Bliss used to be. For a moment nothing happens. Then her breath catches, and a slow flush spreads across her cheeks and down her neck.",
            q("Oh... oh, that’s... warm.") + " She shifts on the bench and her tails curl tight. " + q("It’s n-not like the Bliss. It’s not all at once. It’s like it’s... coming from inside me. Like it’s mine.") + " She laughs shakily and presses her face into your shoulder. " + q("I think it’s working already, [pc.name]."),
            "<b>Fisianna is on the HeatRutCycle.</b> She’s in heat now, and it will come back " + cycleLine() + ". She won’t take Breeder’s Bliss anymore: Sex > Breed Her works during her heat, and she may come find you when one starts."]);
        processTime(10);
        clearMenu();
        addButton(0, "Next", back);
    }

    /* ================================================================
       Her Cycle
       ================================================================ */
    function cycleTalk() {
        start();
        if (inHeat()) {
            say(["You ask Fisianna how she’s holding up.",
                "She squirms on the bench, cheeks pink, and both of her tails are wrapped around your arm before you notice them moving. " + q("I-it’s here. Right now. I didn’t take anything, I promise, it just... started, right when it was supposed to.") + " She takes a shaky breath. " + q("It’s a lot. B-but it’s mine, and I know when it’ll stop. That makes it so much easier."),
                "From the way she’s fidgeting, " + heatLeftText() + "."]);
        } else {
            say(["You ask Fisianna how the HeatRutCycle is treating her.",
                q("Really well,") + " she says with a shy smile. " + q("My head’s been so clear. I finished a whole module last week without losing my place once. And I threw out all the Bliss, like I said I would.") + " She bumps her head against your shoulder. " + q("I still miss you every time you’re gone. But now it’s just missing you, not... not that awful itch."),
                "By her count, her next heat should start " + whenText() + "."]);
        }
        processTime(5);
        clearMenu();
        addButton(0, "Stop It", stopTalk, "Stop It", "Ask Fisianna if she wants to take the blue pill she kept and end her cycle.");
        addButton(14, "Back", back);
    }

    function stopTalk() {
        start();
        say(["You ask Fisianna if she’d rather stop the cycle.",
            "She thinks about it, a paw resting over her vest pocket where the blue pill is. " + q("Are you sure? Once I take it, it’s gone. I’d need a whole new pack to start again.")]);
        clearMenu();
        addButton(0, "Take It", stopIt, "Take the Blue Pill", "Fisianna takes the blue pill and her cycle ends. She’s back to the way the game has her, Breeder’s Bliss habit and all.");
        addButton(14, "Keep It", function () {
            start();
            say(["You tell her to keep it for now.",
                q("O-okay,") + " she says, sounding a little relieved, and pats her pocket."]);
            back();
        }, "Keep It", "Let her stay on the cycle.");
    }

    function stopIt() {
        start();
        delete flags.TN_FISI_HRC_START;
        delete flags.TN_FISI_HRC_SEEN;
        flags.TN_FISI_HRC_STOPPED = 1;
        log("cycle stopped");
        say(["Fisianna fishes the blue pill out of her vest pocket and swallows it. A small shiver runs down her back, and whatever warmth was left in her cheeks fades.",
            q("There,") + " she says softly. " + q("All gone. It was nice, having a heat that was mine.") + " She leans against you. " + q("B-but I trust you."),
            "<b>Fisianna is off the HeatRutCycle.</b> She’s back to the way the game has her."]);
        processTime(2);
        clearMenu();
        addButton(0, "Next", back);
    }

    window.tnFisiHeat = {
        on: on,
        hook: hook,
        menu: menu,
        cycle: cycle,
        inHeat: inHeat,
        ambush: ambush,
        breedButton: breedButton,
        text: text,
        // for testing from the console
        _untilHeat: untilHeat,
        _give: giveIt,
        _stop: stopIt
    };
})();
