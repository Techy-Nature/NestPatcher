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
     then pick crew or Esbeth.
   - Briha won't leave while she's carrying your child: once the game's own hand-off scene in
     No Myr's Land is done, she can go.
   - Esbeth: Sydrana Cottage, west of Southwest Esbeth (shut until one of them lives there).
     Lys grows sydranas and sells cut flowers to the town and the colony; Briha walks Esbeth's
     west road for the town and is dancing again. Cottage buttons: Lys, Briha, Both of You.
   - On the ship: "Lys" and "Briha" buttons in the crew list (Talk, sex, Both of You when both
     are aboard, Send to Esbeth). From the cottage, "Join the Crew" brings one back aboard.
     They count toward your crew capacity while aboard.
   - Once both have left Myrellion the deserter encounter stops showing up in No Myr's Land;
     with only one gone, the other still turns up there.
   - Sex: Lys "Among the Flowers", Briha "Red Kiss", and "Both of You". Each is at least ten
     paragraphs, with cock, pussy and neither versions and taur/naga lines.
   - Flags (in your save): TN_MD_LYS / TN_MD_BRIHA (1 = crew, 2 = Sydrana Cottage,
     3 = riding with you to Mhen'ga; unset = No Myr's Land), TN_MD_FLIGHT (they came with the
     colony), TN_MD_SETTLED_TS, TN_MD_SEX_LYS, TN_MD_SEX_BRIHA, TN_MD_SEX_BOTH.

   Needs TN_MyrDeserters_v3.5.mod. Toggle: Android Mods / TN Mod Settings > "Myr Deserters".
   Turned off, both are back in No Myr's Land as the game has them, the cottage shuts and they
   don't count as crew; every flag is kept for when you turn it on again.

   Written by Claude at TechyNest's behest. In-game author: Neston. */
(function () {
    "use strict";
    if (window.tnMyrDeserters) return;

    var MOD_ID = "TN_MyrDeserters";
    var NAME = "Myr Deserters";
    var MARK = "__tnMyrDeserters";
    var KEY = { lys: "TN_MD_LYS", briha: "TN_MD_BRIHA" };
    var NM = { lys: "Lys", briha: "Briha" };
    var BUST = { lys: "LYS", briha: "BRIHA" };
    var CREW = 1, HOME = 2, RIDE = 3;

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
        for (var i = 0; i < l.length; i++) setSt(l[i], RIDE);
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
        if (!on() || !colonyGone()) return;
        var k = isGold ? "lys" : "briha";
        if (!onMyr(k) || !friendly(k) || !known(k)) return;
        var slot = firstFree();
        if (slot < 0) return;
        if (k === "briha" && brihaPregnant()) {
            window.addDisabledButton(slot, "Mhen’ga?", "Mhen’ga?", "Briha won’t go anywhere while she’s carrying your child. Ask her again after the baby comes.");
            return;
        }
        window.addButton(slot, "Mhen’ga?", function () { offer(k); }, "Mhen’ga?", "Tell her about the gold colony on Mhen’ga, and offer to fly her there to start over.");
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
        for (var i = 0; i < l.length; i++) setSt(l[i], RIDE);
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
    function install() { return hookGlobals(); }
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
        para("Flahne at the customs office knows of an empty cottage at the southwest bend of town, a prospector’s place with a garden gone to weeds. She signs it over for a jar of gold myr honey from the colony and a promise of fresh flowers for her desk every week. " + (l.length === 2 ? "Lys and Briha look" : NM[l[0]] + " looks") + " at you. " + q("So, captain,") + " " + (l.indexOf("briha") >= 0 ? "Briha" : "Lys") + " says. " + q("What happens now?"));
        decide(l, 0);
    }
    function decide(l, i) {
        if (i >= l.length) { landed(l); return; }
        var k = l[i];
        window.clearMenu();
        if (roomFor(1)) window.addButton(0, "Crew", function () { setSt(k, CREW); F().TN_MD_SETTLED_TS = now(); para(choseCrew(k)); decide(l, i + 1); }, "Crew: " + NM[k], "Ask " + NM[k] + " to stay aboard as part of your crew.");
        else window.addDisabledButton(0, "Crew", "Crew: " + NM[k], "Your ship has no free crew quarters. She can move into the cottage for now, and you can ask her aboard later.");
        window.addButton(1, "Esbeth", function () { setSt(k, HOME); F().TN_MD_SETTLED_TS = now(); para(choseHome(k)); decide(l, i + 1); }, "Esbeth: " + NM[k], NM[k] + " moves into Sydrana Cottage, west of Southwest Esbeth.");
        if (l.length > 1) para("<b>" + NM[k] + ":</b> crew, or Esbeth?");
    }
    function choseCrew(k) {
        return k === "lys"
            ? "Lys blinks at you, then laughs and hugs you with all four arms at once. " + q("You want me? On a starship? I’ll put plants everywhere. You’ll have to stop me.") + " <b>Lys joins your crew.</b>"
            : "Briha looks at you a long time, then nods once, sharp, like she’s been given orders she can live with. " + q("Somebody has to watch your back out there. Fine. Sergeant Briha, reporting.") + " <b>Briha joins your crew.</b>";
    }
    function choseHome(k) {
        return k === "lys"
            ? "Lys is already looking past you at the weedy little garden behind the cottage, and you’re not sure she even hears the rest of the sentence. " + q("Sydranas. Right there, along the fence. And beds of nightbells under the window.") + " <b>Lys moves into Sydrana Cottage.</b>"
            : "Briha lets out a long breath. " + q("A house. With a door that locks.") + " She almost smiles. " + q("I’ll walk the west road for the town, keep the jungle critters out. And maybe, I don’t know. Dance a little.") + " <b>Briha moves into Sydrana Cottage.</b>";
    }
    function landed(l) {
        F().TN_MD_FLIGHT = undefined;
        time(30);
        dbg("landed: " + l.map(function (k) { return k + "=" + st(k); }).join(","));
        window.clearMenu();
        window.addButton(0, "Next", window.mainGameMenu);
    }

    /* ---------- Sydrana Cottage ---------- */
    function cottageOpen() { return on() && (home("lys") || home("briha")); }
    function bloomed() { return now() - num(F().TN_MD_SETTLED_TS) >= 3 * 1440; }
    function cottage() {
        if (!on() || !cottageOpen()) {
            out("A little prospector’s cottage sits at the bend of the road with its shutters closed and its garden gone to weeds. Nobody lives here.");
            return false;
        }
        var lh = home("lys"), bh = home("briha");
        out("Sydrana Cottage sits just off Esbeth’s road at its southwest bend, a squat little prefab with a slanted roof and a porch somebody has painted bright yellow. ");
        if (lh) out(bloomed()
            ? "The garden out front has exploded. Tall sydranas line the fence in waves of blue and green, nodding heavy heads the size of your fist, and bed after bed of smaller flowers spill out into the path. A hand-painted sign on the gate reads <i>Cut Flowers, 5 cr</i>, and there’s a jar of credit chits beside it."
            : "The garden out front has been dug over and weeded, and neat rows of seedlings poke up out of the dark soil along the fence, each one with a little stick and a label in Lys’s careful handwriting.");
        else out("The garden out front has gone a bit wild since Lys moved aboard your ship, but somebody has still been watering it.");
        if (bh) para("Briha’s rifle hangs on a peg by the door. " + pick(["When she’s not walking the west road, she practices out back on a square of packed dirt she’s swept smooth, counting under her breath.", "There’s a scratchy old music player on the porch rail, and a pair of worn dance shoes drying in the sun beside it.", "A town patrol armband is draped over the porch rail, next to a mug of cold coffee."]));
        if (lh && bh) para(pick(["Lys and Briha are arguing, without much heat, about whether the porch needs a second chair. It clearly does.", "Lys is out in the beds, and Briha is sitting on the porch steps watching her work, handing over seed packets when she’s asked.", "The two of them are eating lunch on the porch, and Lys is laughing at something Briha said."]));
        else if (lh) para("Lys is out in the beds on her knees, all four hands busy, humming to herself.");
        else if (bh) para("Briha is on the porch, oiling her rifle and pretending not to watch the road for you.");
        var s = 0;
        if (lh) window.addButton(s++, "Lys", function () { menu("lys"); }, "Lys", "Go and see Lys.");
        if (bh) window.addButton(s++, "Briha", function () { menu("briha"); }, "Briha", "Go and see Briha.");
        if (lh && bh) window.addButton(s++, "Both of You", function () { bothMenu(); }, "Both of You", "Spend time with both of them.");
        return false;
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
            out(k === "lys" ? (bloomed() ? "Lys gets up from the flowerbeds when she sees you, with dirt to her elbows on all four arms and a sydrana tucked behind one ear." : "Lys gets up from the seedling rows when she sees you, with dirt to her elbows on all four arms.")
                : "Briha comes around from the back of the cottage, a little out of breath, wiping her face with a towel. " + q("Hey there, soldier."));
        }
        window.clearMenu();
        window.addButton(0, "Talk", function () { talkMenu(k); }, "Talk", "Talk with " + NM[k] + ".");
        window.addButton(1, k === "lys" ? "Flowers" : "Red Kiss", function () { if (k === "lys") sexLys(); else sexBriha(); }, k === "lys" ? "Among the Flowers" : "Red Kiss", k === "lys" ? "Let Lys pull you down somewhere soft and green." : "Let Briha put her venomous lipstick on you, and see where it goes.");
        if (where(k) === "home") window.addButton(2, k === "lys" ? "Garden" : "Her Dance", function () { if (k === "lys") garden(); else dance(); }, k === "lys" ? "The Garden" : "Watch Her Dance", k === "lys" ? "Help Lys in the garden for a while." : "Sit on the porch and watch Briha practice.");
        if ((aboard(k) && aboard(o)) || (home(k) && home(o))) window.addButton(3, "Both of You", bothMenu, "Both of You", "Spend time with both of them.");
        if (where(k) === "ship") window.addButton(5, "Send Away", function () { sendAway(k); }, "Send to Esbeth", NM[k] + " moves into Sydrana Cottage on Mhen’ga. You can ask her back aboard there.");
        else if (roomFor(1)) window.addButton(5, "Join the Crew", function () { joinCrew(k); }, "Join the Crew", "Ask " + NM[k] + " to come aboard your ship.");
        else window.addDisabledButton(5, "Join the Crew", "Join the Crew", "Your ship has no free crew quarters.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function sendAway(k) {
        scene([k]);
        setSt(k, HOME);
        if (!num(F().TN_MD_SETTLED_TS)) F().TN_MD_SETTLED_TS = now();
        out(k === "lys" ? "You ask Lys if she’d mind keeping the cottage on Mhen’ga for a while." + (P(function () { return window.getCurrentLocation(); }, "").indexOf("MHEN") >= 0 ? "" : " You’ll drop her at Esbeth next time you’re by.")
            : "You ask Briha if she’d mind holding down the cottage on Mhen’ga for a while.");
        para(k === "lys" ? q("My garden misses me anyway.") + " She gathers up her seedlings, one pot in each hand. " + q("Come and see me. Bring me something that grows.")
            : q("Somebody’s got to keep the jungle out of Esbeth.") + " She slings her rifle. " + q("Don’t be a stranger, soldier."));
        para("<b>" + NM[k] + " is at Sydrana Cottage, west of Southwest Esbeth.</b>");
        time(5);
        next();
    }
    function joinCrew(k) {
        scene([k]);
        setSt(k, CREW);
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
            { id: "lys", label: "Lys", tip: "Ask how she gets on with Lys." }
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
                para(bloomed() || aboard(k) ? q("And they bloom here! The first week I just sat in the garden and cried. Flahne buys a bunch every Monday for her desk. The colony girls buy them for their queen. I’m running out of jars to sell them in.") : q("The seedlings are up already. A week, maybe two, and they’ll bloom. Real soil does that."));
            },
            lys_wife: function () {
                out("You ask Lys, gently, about her wife.");
                para("She’s quiet for a while, turning a seed over and over between her fingers. " + q("Her name was Teela. She was terrible with plants. She killed a cactus once, and I didn’t think that was possible. But she did all the books, and she talked to every customer like they were her best friend, and she could make anybody laugh."));
                para(q("I still can’t talk about how it happened. I’m sorry.") + " She smiles, a little wet. " + q("But I can talk about her now. I couldn’t do that on Myrellion. I think she’d like it here. She’d have hated the bugs."));
            },
            lys_life: function () {
                out("You ask Lys how she’s finding life off Myrellion.");
                para(q("Loud. Green. Wet. Everything has teeth.") + " She laughs. " + q("I love it. Nobody here knows what a deserter is. They just know me as the flower lady. A zil boy brought me a jar of honey yesterday to trade for a bunch of nightbells for his girlfriend, and he was so nervous he dropped it."));
                para(q("Some of Estallia’s daughters come by to buy flowers too. They don’t ask what I did in the war, and I don’t ask what they did. We just talk about soil."));
            },
            lys_briha: function () {
                out("You ask Lys how she gets on with Briha.");
                para(oHere ? q("Better than I thought. She snores, and she leaves her boots in the doorway, and she talks to her rifle when she thinks nobody can hear.") + " Lys smiles. " + q("But she’s the first one up to help me carry the soil bags, and she watches the road at night so I can sleep. I don’t think about her as a red anymore. Just Briha.")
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
            briha_lys: function () {
                out("You ask Briha how she gets on with Lys.");
                para(oHere ? q("She cries at sunsets. Every sunset. And she talks to her plants, which is crazy.") + " Briha rubs the back of her neck. " + q("But she makes the best tea I’ve ever had, and she doesn’t flinch when I wake up shouting. She just brings me a cup. I don’t think about her as a gold anymore. Just Lys.")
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
        out("You roll up your sleeves and ask Lys what needs doing. She hands you a trowel and a bag of something that smells awful. " + q("Fertilizer. From the colony. Don’t ask."));
        para(bloomed()
            ? "You spend an hour on your knees in the beds with her, pulling weeds and tying up the tallest sydranas where their heavy heads have started to bend the stems. Lys works beside you with all four hands, faster than you can follow, and talks the whole time: which flowers like the morning sun, which ones the zil kids keep stealing, how much Flahne paid for last week’s bunch. Twice a customer comes up the path and she sells them a bundle wrapped in a big leaf, still kneeling in the dirt."
            : "You spend an hour on your knees in the beds with her, thinning out the seedlings and pressing new seeds into the dark, wet soil. Lys works beside you with all four hands, faster than you can follow, and every now and then she stops just to pick up a handful of earth and squeeze it and smell it, like she still can’t believe it’s real.");
        para("When you’re done, she cuts a single blue-green sydrana and tucks it behind your ear. " + q("There. Now you look like a proper gardener."));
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
        var spot = ship ? "her quarters, where she’s lined every shelf with pots of seedlings and the air is thick and green" : (bloomed() ? "the back of the garden, where the sydranas grow tallest and hide everything from the road" : "the back of the garden, behind the tall stakes she’s put in for her climbing vines");
        out("You catch one of Lys’s four hands as she reaches for her watering can and tell her the flowers can wait. She looks at you, then at your face, and her cheeks go gold. " + q("Oh. Oh, I see.") + " She takes your hand in two of hers and leads you to " + spot + ".");
        para("She kisses you first, slowly, carefully, her scarred lip catching on yours. Her other two hands are already busy with the ties of her ragged shirt, and when it falls open, her breasts spill out, heavy and gold-flecked and tipped with dark, stiffening nipples. Up close, she smells like soil and honey. " + q("I haven’t done this somewhere soft in a very long time,") + " she whispers. " + q("Not in a trench. Not on sand."));
        para(ship ? "She pulls you down onto her bunk, where she’s spread a blanket she’s embroidered with little blue flowers." : "She pulls you down into the grass between the beds, where the ground is warm and springy and the stems close over you like curtains. A few petals shake loose and drift down onto her chest.");
        para(body({
            biped: "You let her lay you back." + strip(),
            taur: "You fold your legs under you and settle onto your side so she can reach you, and she runs all four hands down your flank like she’s calming a nervous animal." + strip(),
            naga: "You let your coils spread out under the two of you, and she laughs as she sinks into them, delighted. " + q("You’re warm. Like the ground.") + strip()
        }));
        if (k === "cock") {
            para("Lys gets her first good look at your [pc.cock " + c + "] and lets out a soft little breath. Two of her hands wrap around it at once, one over the other, black chitin fingers smooth as polished stone, while the other two slide down to cup " + (P(function () { return PC().balls > 0; }, false) ? "your [pc.balls]" : "your thighs") + ". She strokes you slowly, watching your face, learning what makes you twitch.");
            para("When she’s satisfied she straddles you, her gold-plated abdomen curling up behind her, and reaches down between her own legs. She’s already soaked. She takes your [pc.cockHead " + c + "] and rubs it through her folds, back and forth, until you’re both slick, and then sinks down on you inch by inch with her eyes squeezed shut and her mouth open. " + q("Oh. Oh, you feel <i>alive</i>."));
            P(function () { PC().cockChange(); });
            para("She rides you slow at first, rolling her hips the way she might work soil with her hands, deep and patient. Her four hands are everywhere: two braced on " + body({ biped: "your chest", taur: "your flank", naga: "your coils" }) + ", one tangled in your hair, one squeezing her own breast until a bead of golden honey wells up at the nipple. She catches you looking and laughs, low and breathless, and leans forward so the next drop lands on your lips. It’s sweet as anything.");
            para("The pace builds. Her abdomen sways behind her for balance, her wild hair falling around both your faces like a tent, and she starts to whimper every time she bottoms out, her inner walls fluttering around your [pc.cock " + c + "]. She’s close, and she’s not shy about it. " + q("Please, please, don’t stop, I’ve wanted, I’ve <i>wanted</i>.") + " She comes with a cry she muffles against your shoulder, clenching down on you so hard you can’t hold back.");
            para("You bury yourself in her and cum, pumping your [pc.cum] deep into her quivering pussy while she shakes on top of you, all four of her arms wrapped around you so tightly you can barely breathe. She doesn’t let go for a long time. When she finally does, a warm trickle of your seed runs down her thigh onto " + (ship ? "the blanket" : "the grass") + ", and she doesn’t seem to care at all.");
        } else if (k === "pussy") {
            para("Lys slides down your body, kissing as she goes, until her face is between your [pc.thighs] and her breath is warm on your [pc.vagina]. She looks up at you with her big black eyes. " + q("I used to be very good at this,") + " she says. " + q("Let’s see if I remember."));
            para("She remembers. She licks you in long, slow strokes from bottom to top, then flicks her tongue over your [pc.clit] until you squirm, then slips one smooth chitin finger inside you, then another. Two of her hands hold your hips down. The fourth reaches up to " + (P(function () { return PC().biggestTitSize() >= 1; }, false) ? "squeeze your [pc.breasts]" : "lace its fingers with yours") + ". She’s patient. She builds you up and lets you settle and builds you up again, like she has all the time in the world.");
            para("When you’re trembling and soaked she climbs back up and fits herself against you, her gold-flecked thigh between yours and yours between hers, and starts to grind. Her pussy is hot and slick against your own, her heavy breasts crushed to " + body({ biped: "your chest", taur: "your side", naga: "your chest" }) + ", and every time she rolls her hips her clit drags across yours.");
            para("She squeezes one of her breasts as she moves, and a bead of golden honey wells up at her dark nipple. She catches you looking and laughs, breathless, and lifts it to your lips. It’s sweet as anything. You suck on it while she grinds against you faster and faster, all four of her hands stroking and squeezing and holding, until you can’t tell which ones are where.");
            para("You come first, crying out against her breast, your [pc.girlCum] slicking both your thighs. The feel of it pushes her over a heartbeat later, and she shudders on top of you with a long, high whimper, her abdomen curling tight behind her, and wraps all four arms around you so tight you can barely breathe. She doesn’t let go for a long time.");
        } else {
            para("Lys runs her hands over your smooth, empty crotch, curious rather than disappointed, and then grins. " + q("Then I’ll just have to take care of myself, and you can help."));
            para("She climbs up and straddles your face, her abdomen curling up behind her, and lowers her dripping pussy to your lips. She’s already soaked, and she tastes of honey and salt. You lick her slowly from bottom to top and she shivers all over, two of her hands bracing on " + body({ biped: "your chest", taur: "your flank", naga: "your coils" }) + ", the other two cupping her heavy breasts.");
            para("You find her clit and circle it with your tongue, and she starts to rock against your face in slow, deep rolls. She squeezes one of her breasts, and a bead of golden honey wells up and drips down onto your cheek. " + q("Sorry. Sorry. That happens.") + " She doesn’t sound very sorry. She sounds like she’s melting.");
            para("You slip your tongue inside her and she gasps, grinding down harder, faster, her whimpers getting higher and closer together. Her thighs clamp around your head. All four of her hands are on her own body now, pinching, squeezing, rubbing, as she chases it. " + q("Please, please, I’m, oh, <i>oh</i>."));
            para("She comes with a cry she can’t muffle, flooding your mouth and chin, her abdomen curling tight and her whole body shaking above you. You hold her hips and keep licking through it until she’s too sensitive to take any more and falls off you into " + (ship ? "the blanket" : "the grass") + ", laughing and gasping.");
        }
        para("Afterward she lies with her head on " + body({ biped: "your chest", taur: "your side", naga: "your coils" }) + " and draws little shapes on your skin with one finger. " + (ship ? "The seedlings rustle on the shelves as the ship’s air cycles." : "Overhead, a sydrana nods in the breeze and drops a single blue-green petal on her nose.") + " She doesn’t brush it off. " + q("Thank you,") + " she murmurs. " + q("For the soil. And the sky. And this."));
        para("You tell her she doesn’t have to thank you. She just smiles and closes her eyes, and for a while neither of you says anything at all.");
        bump("TN_MD_SEX_LYS");
        time(45);
        cum();
        next();
    }

    /* ---------- Sex: Briha, "Red Kiss" ---------- */
    function sexBriha() {
        scene(["briha"]);
        var k = kind(), c = cockIdx(), ship = aboard("briha");
        out("You tell Briha you’ve been thinking about her lipstick. She raises the eyebrow over her good eye. " + q("Have you, now. You know what’s in it, right? Red myr venom. One kiss and you’ll be begging.") + " She steps in close, close enough that you can smell the sharp, spicy perfume of it. " + q("Last chance to run, soldier."));
        para("You don’t run. She grabs " + body({ biped: "the front of your shirt", taur: "your shoulders", naga: "your shoulders" }) + " and kisses you hard, all teeth and lips and tongue, and the red paint on her mouth smears across yours. It tingles. Then it burns, sweet and hot, and the heat runs down your throat and spreads through your chest and lower, much lower, until your whole body is humming.");
        para(q("There it is.") + " Briha pulls back to watch your face, smug, her one good eye bright. " + q("Feels good, right? I used to hate that venom. Every time a squadmate kissed me in the trenches it was because they were scared and wanted to forget for a while. It feels different when it’s for fun."));
        para("She pushes you back toward " + (ship ? "her bunk" : "the bed in her little room at the back of the cottage, under a window full of Lys’s flowers") + "." + strip() + " She sheds her own clothes fast, like a soldier, and stands there for a moment letting you look: the red chitin plating on her arms and legs, the round, glossy abdomen behind her, the scar beside her heart and the one over her eye, and her full, perky breasts. She doesn’t hide any of it.");
        if (k === "cock") {
            para("Your [pc.cock " + c + "] is already standing at full attention, pulsing with every heartbeat from the venom. Briha drops to her knees and looks at it like it owes her money. " + q("Let’s give you some more of that lipstick.") + " She kisses the tip, then the shaft, leaving red marks all along it, and every one of them burns and throbs until you’re gripping " + body({ biped: "the edge of the bunk", taur: "the bedframe with your forelegs braced", naga: "the bedframe with your coils locked tight" }) + ".");
            para("When she can see you’re about to beg, she climbs up onto " + body({ biped: "your lap", taur: "the bed in front of you and backs up against your lower body", naga: "your coils" }) + " and lines you up with her pussy. She’s wet, and hot, and she sinks onto you in one smooth drop and lets out a growl through her teeth. " + q("Fuck. Fuck, that’s good."));
            P(function () { PC().cockChange(); });
            para("She rides you hard and fast, the way she does everything, her abdomen bouncing behind her and her hands braced on " + body({ biped: "your shoulders", taur: "your flank", naga: "your chest" }) + ". The venom has you so sensitive that every stroke is like a jolt of electricity, and she knows it, the brat. She slows right down whenever you get close, grinding in tight little circles and grinning at your face. " + q("Not yet. Not until I say."));
            para("She leans down and kisses you again, fresh paint, fresh fire, and starts to bounce in earnest. Her breasts are swinging in your face. Her inner walls clench around you in waves. She’s gasping now, her bad eye squeezed shut and her good one fixed on yours, and she reaches down to rub her clit with two fingers. " + q("Now. <i>Now</i>, soldier. Cum for me."));
            para("You do, with a shout, pumping your [pc.cum] into her in thick, venom-driven spurts that seem to go on forever. She comes right with you, shaking and swearing, her pussy milking you for every drop. When it’s over she falls forward against you, sweaty and laughing, a little smear of red still on her lips.");
        } else if (k === "pussy") {
            para("Briha pushes your thighs apart and looks at your [pc.vagina], already slick and swollen from the venom. " + q("Look at you. All ready for me.") + " She kisses her way up your inner thigh, leaving a trail of red marks that burn like little fires, and when she finally kisses your pussy, right on your [pc.clit], you nearly come off the " + (ship ? "bunk" : "bed") + ".");
            para("She eats you out like she’s on a mission, tongue flat and hard, then flicking, then sucking, two fingers sliding into you and curling. The venom makes every touch twice as much. She holds you down with one hand on your belly when you start to buck. " + q("Hold still, soldier. That’s an order."));
            para("When you’re right on the edge she stops, climbs up your body and settles her hips between your legs, her own pussy pressed to yours. She grinds against you, slow and hard, her abdomen swaying behind her for balance, and kisses you again with fresh red lipstick until your whole mouth is on fire.");
            para("You come grinding against her, crying out into her mouth, your [pc.girlCum] slicking both of you. She keeps going through it, rubbing her clit against yours, chasing it, her breath ragged. " + q("Almost, almost, <i>fuck</i>.") + " She comes a moment later, her whole body going rigid on top of you, and then she melts and collapses onto your chest, sweaty and laughing.");
        } else {
            para("Briha looks at your smooth, bare crotch with interest. " + q("Huh. Okay. More of me, then.") + " She doesn’t sound disappointed. She sounds like someone who has just been handed the whole bed.");
            para("She lies down beside you and takes your hand, pressing it between her legs. She’s soaked. You stroke her slowly, the venom making your fingertips tingle against her, and she guides you, showing you the rhythm she likes: hard and fast, no teasing. " + q("Yeah. Like that. Don’t you dare stop."));
            para("Then she pulls you down to kiss her again, fresh paint, fresh fire, and while your lips are burning she climbs up and straddles your face. She’s hot and wet and tastes of salt and spice, and she grinds down onto your tongue with a growl.");
            para("The venom is still running through you, and every brush of her thighs against your cheeks feels like too much and not enough. Somewhere in the middle of it you come anyway, from nothing but her weight and her taste and the burn on your lips, shuddering under her, and she laughs, breathless, and rides your face harder. " + q("Did you just... <i>damn</i>, soldier."));
            para("She comes a few moments later, swearing, her thighs clamping around your head and her abdomen curling tight behind her. When she’s done she slides off and lies down beside you, chest heaving, and wipes a smear of red off your mouth with her thumb.");
        }
        para("You lie there together while the venom slowly fades. Briha’s head ends up on " + body({ biped: "your shoulder", taur: "your side", naga: "your coils" }) + ", and her fingers find your hand and lace through yours without either of you saying anything about it. " + (ship ? "The ship hums around you." : "Outside, you can hear Lys humming as she works in the garden, and a bird calling somewhere in the jungle.") + " It’s very quiet.");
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
        out(ship ? "You find Lys and Briha together in the galley, Lys watering a pot of herbs and Briha sitting on the counter, swinging her legs and eating something out of a jar." : "You find Lys and Briha together on the cottage porch, Lys sorting seeds into little paper packets and Briha sitting on the rail, swinging her legs and eating something out of a jar.");
        para("They both look up at the same time. " + q("Captain!") + " says Lys. " + q("Soldier,") + " says Briha. They look at each other. Briha rolls her eye.");
        window.clearMenu();
        window.addButton(0, "Both of You", sexBoth, "Both of You", "Ask them both to bed.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    function sexBoth() {
        scene(["lys", "briha"]);
        var k = kind(), c = cockIdx(), ship = aboard("lys");
        out("You ask them, as casually as you can, whether they’d want to take you to bed. Together.");
        para("Lys turns gold from her neck to her hairline and drops a whole packet of seeds. Briha just grins. " + q("Oh, she’s thought about it. She talks in her sleep.") + " Lys swats her with two hands at once. " + q("I do <i>not</i>.") + " But she doesn’t say no. She looks at you, then at Briha, then back at you, and nods, very small. " + q("If, if you both want to."));
        para("They pull you " + (ship ? "back to Lys’s quarters, the bigger of the two, among her shelves of seedlings" : "inside, to the bigger bed under the flower-filled window at the back of the cottage") + "." + strip() + " Briha strips like it’s a race. Lys takes longer, all four hands fumbling with her buttons, until Briha gets impatient and helps her, and then the two of them are standing in front of you, gold and red, scarred and soft, both of them watching you with the same nervous hunger.");
        para("Briha kisses you first, and the venom in her red lipstick goes through you like a lit fuse. Then, while you’re still gasping, she turns and kisses Lys. Lys squeaks into it, and then she doesn’t, and then her four arms are wrapped around Briha’s shoulders and her eyes are closed. When they come apart, Lys has a smear of red on her lips and a dazed, bright look on her face. " + q("Oh,") + " she says. " + q("Oh, <i>that’s</i> what it does."));
        if (k === "cock") {
            para("Between the two of them they push you down onto the bed. Your [pc.cock " + c + "] is standing straight up, throbbing with the venom, and they both look at it. Briha kisses the tip, leaving a ring of red that burns like a brand. Lys, flushed and giggling from the venom, licks the other side. Then they’re both at it at once, gold lips and red, tongues sliding past each other along your shaft, and you have to grab the sheets.");
            para("Briha decides it first. " + q("She rides, I sit on your face. She’s been waiting longer.") + " Lys doesn’t argue. She straddles " + body({ biped: "your hips", taur: "the bed in front of your lower body, reaching back to guide you", naga: "your coils" }) + ", reaches down with two hands to hold you steady, and sinks onto your [pc.cock " + c + "] with a long, shaking moan. Then Briha swings a leg over your head and lowers her hot, wet pussy onto your mouth, and you can’t see anything at all.");
            P(function () { PC().cockChange(); });
            para("You lick Briha while Lys rides you, slow and deep, and the two of them face each other over your body. You can hear them kissing again. You can feel Lys’s four hands on Briha’s breasts and Briha’s hands in Lys’s hair, and every so often a drop of honey lands warm on your chest from Lys’s nipples. The venom makes every sound and taste and touch three times as much.");
            para("Briha comes first, grinding down on your tongue and cursing into Lys’s mouth. Lys follows a moment later, clenching around your [pc.cock " + c + "] so hard you see stars, and that’s more than you can take: you cum with a muffled shout into Briha, pumping your [pc.cum] into Lys while she shakes on top of you.");
            para("Afterwards they slide down on either side of you and fit themselves against you like they’ve planned it, Lys’s four arms around your chest and Briha’s leg thrown over yours, the two of them holding hands across your stomach.");
        } else if (k === "pussy") {
            para("Between the two of them they push you down onto the bed. Your [pc.vagina] is already wet and aching from the venom, and Briha spreads your thighs and gets her mouth on it right away, painting your [pc.clit] with red until it burns. Lys climbs up beside your head and kisses you, soft and slow, her heavy breasts pressing against your " + body({ biped: "chest", taur: "side", naga: "chest" }) + " and a bead of honey smearing on your skin.");
            para("Briha eats you out while Lys kisses you, and then they swap, and swap again. Lys is slow and patient, all lips and four careful hands. Briha is fast and hungry, fingers curling inside you. Between the two of them you lose track of who is where. The venom turns every touch into fire.");
            para("You come the first time with Lys’s tongue on your clit and Briha’s fingers inside you, crying out into Briha’s red mouth. They don’t stop. Briha climbs onto your face, Lys climbs onto your hips and grinds her pussy against yours, and the two of them kiss each other over you while they ride.");
            para("Lys comes against you with a high, shaking whimper, and the feel of her pussy throbbing on yours pushes you over again. Briha comes last, swearing into Lys’s mouth, her thighs locked around your head. Afterwards they slide down on either side of you, Lys’s four arms around your chest and Briha’s leg thrown over yours, holding hands across your stomach.");
        } else {
            para("Between the two of them they push you down onto the bed and take turns kissing every part of you they can reach, and with the venom in you, every one of those kisses lights up like a spark. Lys is slow and patient. Briha is fast and greedy. They argue in whispers about which of them gets your mouth first.");
            para("Briha wins. She straddles your face and lowers her hot, spicy pussy onto your tongue, while Lys lies down beside you and takes your hand and guides it between her own legs. You lick Briha and stroke Lys, and over your head the two of them start to kiss again, Lys’s four hands all over Briha’s breasts, Briha’s fingers knotted in Lys’s hair.");
            para("The venom does something strange to you. With every grind of Briha’s hips and every whimper from Lys, a slow heat builds in you that has nowhere to go, until it just breaks, and you shake under them with a muffled cry, without anybody touching you at all.");
            para("Briha comes right after, swearing into Lys’s mouth and grinding down on your tongue. Lys follows a moment later, clenching around your fingers, a drop of honey falling from her nipple to your cheek. Afterwards they slide down on either side of you, Lys’s four arms around your chest and Briha’s leg thrown over yours, holding hands across your stomach.");
        }
        para("For a long while none of you says anything. " + (ship ? "The ship’s engines hum, and the seedlings rustle on their shelves." : "Outside the window, the sydranas nod in the evening breeze, and a nightbell chimes somewhere in the garden.") + " Then Briha says, to the ceiling, " + q("So, we’re doing this again, right?") + " and Lys laughs so hard she has to hide her face in your shoulder.");
        para(q("Yes,") + " Lys says, muffled. " + q("Yes, please.") + " Briha squeezes her hand. Neither of them lets go of you.");
        bump("TN_MD_SEX_BOTH");
        time(60);
        cum();
        next();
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
        if (s === HOME) return "at Sydrana Cottage, Esbeth";
        if (s === RIDE) return "riding with you to Mhen’ga";
        if (!friendly(k) || !known(k)) return "in No Myr’s Land (not friendly with you yet)";
        if (k === "briha" && brihaPregnant()) return "in No Myr’s Land (won’t leave until your child is born)";
        return colonyGone() ? "in No Myr’s Land (ask her: Mhen’ga?)" : "in No Myr’s Land (she’ll come to the Queen’s pickup)";
    }
    function pageHtml() {
        var html = "Lys and Briha, the gold and red myr deserters from No Myr’s Land, can come with you. When you pick up Queen Estallia and her daughters for the Federation Quest, they turn up at your ship too. If the colony is already on Mhen’ga, their friendly menu has a <b>Mhen’ga?</b> button and Steele offers to fly them both there. When you land at Esbeth, each one picks: stay aboard as crew, or live at <b>Sydrana Cottage</b>, west of Southwest Esbeth.";
        html += "\n\nThey need to be friendly with you first (the game’s own Non-hostile), and you need to know their names.";
        html += "\n\n<b>Lys:</b> " + where2("lys") + "\n<b>Briha:</b> " + where2("briha");
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Lys and Briha leave No Myr’s Land with you: at the Queen’s pickup, or by asking them to come to Mhen’ga. Crew or Sydrana Cottage in Esbeth.",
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
            friendly: friendly, gone: gone, st: st, bothMenu: bothMenu
        }
    };
    dbg("loaded");
})();
