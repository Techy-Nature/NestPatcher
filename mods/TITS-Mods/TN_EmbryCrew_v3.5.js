/* TN Embry Crew for Trials in Tainted Space (Modv3.5, checked against 0.9.169 and 0.9.171).
   Embry, the simii waitress at the Myrellion bar, can join Steele's crew.

   - Nest's ask: the option only comes up once Embry is fully female (her third treatment done,
     and she didn't keep her cock). She first needed Yammi aboard as your ship's cook, so she'd
     have food to serve; since she now runs a bar aboard, Nest dropped that (Jan 1).
   - "Join the Crew" shows in Embry's bar menu (Myrellion DMZ bar) once she's fully female. It's
     greyed out until you're at least friends, and while your crew quarters are full.
   - While she's aboard, the bar's "Waitress" button calls Dishasha, the older kaithrit waitress,
     who serves the same drinks.
   - On the ship: an "Embry" button in the crew list. Her menu: Talk, A Meal (she serves you one
     of Yammi's meals, once a day, for the game's "Home Cooking" rest bonus, while Yammi cooks
     aboard), Drinks (her ship's bar, below), Sex (lovers only,
     like the game) and Send Away (back to her cabin on the Capella and her job at the bar; "Join
     the Crew" at the bar brings her back).
   - Sex, in her bunk on your ship (Nest's ask): Blowjob, Cunnilingus, Anilingus, Breast Massage,
     Pitch Anal (your cock, a double-ended strap-on if you have a pussy, or a strap-on), and Fuck
     Vag (your cock or a strap-on; her first time if she's still a virgin). They follow the game's
     scenes at the bar and the Capella by JimThermic, set in her bunk on your ship instead, and
     each one runs at least ten paragraphs of four to six sentences. Her scenes at the bar and on
     the Capella are unchanged, for when she's not on your crew.
   - Drinks (Nest's ask), only while the ship is parked, never mid-fight: her bar's own six drinks
     at the bar's prices, six house drinks made up for her bar, and Specials: Hard Lemonade (lemons
     from the Snugglé plantation after Darnock's reward, or the myr on Mhen'ga), Hard Eggnog
     (Yuletide), Honey Wine, AdoraLemonade (Valentine's, Canadia visited, a milky or extra virile
     source), AdorEggnog (Yuletide, Canadia visited, a source), AdoraSmoothie (the plantation or
     myr fruit, Canadia visited, a source) and an Adorahol shot (Canadia visited, Reaha or bimbo Penny aboard, or
     Steele's own stock). Adorahol drinks give the game's "Adorahol" effect, like Kally's.
     A source is Reaha, bimbo Penny, a milky crewmate, or one whose cock has cum quality 2+ or
     1,000+ mL loads (not the varmint, Bess or Gianna). Stock Up: a milky or extra virile Steele
     can give her 5 large or huge cum bubbles (lasts 7 days, then restock) or open the Tavros
     nursery's milk stores to her (needs a nursery visit; lasts until you close them).
   - Without Yammi, A Meal is greyed and her lines that mention Yammi change to the bar.
   - Flags (in your save): TN_EMBRY_CREW (1 = aboard), TN_EMBRY_MEAL_DAY, TN_EMBRY_SHIP_SEX,
     TN_EMBRY_BUBBLES_UNTIL (game minute the bubble stock runs out), TN_EMBRY_NURSERY_MILK.
     Her sex scenes also set the game's own flags (GOTTEN_AN_EMBRY_BJ, SEXED_EMBRY and the rest).

   Needs TN_EmbryCrew_v3.5.mod. Toggle: Android Mods / TN Mod Settings > "Embry Crew".
   Turned off, she's back at the bar as the game has her and doesn't count as crew; the flag is
   kept for when you turn it on again.

   Written by Claude at TechyNest's behest. In-game author: Neston (ship scenes after JimThermic's). */
(function () {
    "use strict";
    if (window.tnEmbryCrew) return;

    var MOD_ID = "TN_EmbryCrew";
    var NAME = "Embry Crew";
    var KEY = "TN_EMBRY_CREW";
    var MARK = "__tnEmbryCrew";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [EmbryCrew] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[EmbryCrew] " + msg); } catch (e) {}
    }
    function on() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function E() { return P(function () { return window.embry || window.chars.EMBRY; }, null); }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function q(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }
    function para(text) { window.output("\n\n" + text); }
    function paras(list) { for (var i = 0; i < list.length; i++) { if (i === 0) out(list[i]); else para(list[i]); } }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function time(m) { P(function () { window.processTime(m); }); }
    function next(fn) { window.clearMenu(); window.addButton(0, "Next", fn || window.mainGameMenu); }
    function day() { return P(function () { return window.days; }, 0); }

    /* ---------- State ---------- */
    function aboard() { return on() && F()[KEY] === 1; }
    function fullyFemale() {
        var e = E();
        return num(F().EMBRY_TREATMENTS) === 3 && !!e && P(function () { return e.hasVagina(); }, false) && !P(function () { return e.hasCock(); }, false);
    }
    function yammiCooks() {
        if (P(function () { return window.yammi.isCrew(); }, false)) return true;
        if (P(function () { return window.chars.YAMMI.isCrew(); }, false)) return true;
        return F().YAMMI_IS_CREW === 1;
    }
    function rel() { return num(F().EMBRY_RELATIONSHIP); }
    function lovers() { return rel() >= 3; }
    function glasses() { return F().EMBRY_GLASSES !== undefined && F().EMBRY_GLASSES !== 0; }
    var probe = 0;
    function crewCount() { return (aboard() ? 1 : 0) + probe; }
    function roomFor(n) {
        if (P(function () { return F().INFINITE_CREW; }, false)) return true;
        probe = Math.max(0, n - 1);
        try { return !P(function () { return window.fullCrew(); }, true); } finally { probe = 0; }
    }

    /* ---------- Body helpers ---------- */
    function pcTaur() { return P(function () { return PC().isTaur(); }, false); }
    function pcNaga() { return P(function () { return PC().isNaga(); }, false); }
    // One sentence (or the same number of sentences) for each body.
    function bd(biped, taur, naga) { return pcTaur() ? taur : pcNaga() ? naga : biped; }
    function hasCock() { return P(function () { return PC().hasCock(); }, false); }
    function hasPussy() { return P(function () { return PC().hasVagina(); }, false); }
    function tool() { return hasCock() ? "cock" : hasPussy() ? "double" : "strap"; }
    function by3(cock, dbl, strap) { var t = tool(); return t === "cock" ? cock : t === "double" ? dbl : strap; }
    function gl(withG, without) { return glasses() ? withG : without; }
    function exposed() { return P(function () { return PC().isCrotchExposed(); }, false); }
    function cum() { P(function () { PC().orgasm(); }); }

    function show(nude) {
        P(function () { window.clearBust(); });
        var e = E();
        P(function () { e.header(!!nude); });
        P(function () { window.showName("EMBRY"); });
        P(function () { window.author("Neston"); });
    }
    function scene(nude) { window.clearOutput(); show(nude); }

    /* ---------- Bar: Join the Crew ---------- */
    function btnFunc(slot) { return P(function () { return window.ui.state.buttons[slot]; }, null); }
    function freeSlot() {
        for (var s = 7; s <= 13; s++) if (!P(function () { return window.hasButton(s); }, false) && !btnFunc(s)) return s;
        return -1;
    }
    function joinTip() {
        if (rel() < 1) return "Embry has no interest in you right now.";
        if (rel() < 2) return "You two don’t know each other well enough yet.";
        if (!roomFor(1)) return "Your ship has no free crew quarters.";
        return "";
    }
    function barMenu() {
        if (!on() || aboard() || !fullyFemale()) return;
        var slot = freeSlot();
        if (slot < 0) return;
        var why = joinTip();
        if (why) window.addDisabledButton(slot, "Join the Crew", "Join the Crew", why);
        else window.addButton(slot, "Join the Crew", offer, "Join the Crew", yammiCooks() ? "Ask Embry to come work on your ship. Yammi cooks, and Embry serves." : "Ask Embry to come work on your ship. She can run a little bar in your galley.");
    }
    function offer() {
        scene(false);
        out("You ask Embry if she’s ever thought about working somewhere other than the bar. She tilts her head, her pink tail curling into a question mark behind her. " + q("W-what, like another bar? I like it here, mostly. The tips have been really good, and Dishasha is nice to me.") + " You tell her you mean your ship.");
        if (yammiCooks()) para("You explain that you’ve got a real galley on board, and a real cook in it. Yammi makes food that could put half the restaurants on Myrellion out of business, and the crew eats it off whatever plate is closest. What your ship doesn’t have is anybody who knows how to serve it. " + q("Oh,") + " Embry says, and then again, quieter, " + q("Oh."));
        else para("You explain that you’ve got a galley on board and a crew who could use a drink at the end of a long day, and nobody to pour one. She could set up a little bar in there, with her own menu and her own bottles. What your ship doesn’t have is anybody who knows how to run one. " + q("Oh,") + " Embry says, and then again, quieter, " + q("Oh."));
        para("She hugs her notepad to her chest. " + gl("She pushes her glasses up her nose, which she only does when she’s thinking very hard.", "She chews her lip, which she only does when she’s thinking very hard.") + " " + q(yammiCooks() ? "I’d be, um, the ship’s waitress? On a real starship? With a real chef?" : "I’d be, um, the ship’s bartender? On a real starship? My own bar?") + " She looks around the noisy bar, and then back at you, and her blue eyes are shining. " + q("I-I’ve never been anywhere but Omorii and here."));
        para("From behind the counter, Dishasha has clearly been listening to every word. The older kaithrit leans on her elbows and waves a rag at Embry. " + q("Go on, dear. Go see the stars. I managed this floor by myself for ten years before you came along, and I can manage it again.") + " Embry squeaks, and then she’s hugging you so hard your ribs creak.");
        window.clearMenu();
        window.addButton(0, "Welcome Her", welcome, "Welcome Her", "Embry packs her things on the Capella and moves into a cabin on your ship.");
        window.addButton(1, "Not Yet", notYet, "Not Yet", "Tell her to think it over, and ask her again some other day.");
    }
    function notYet() {
        scene(false);
        out("You tell Embry there’s no rush. She should think it over, and you’ll ask again another day.");
        para(q("O-okay. I’ll think about it. I’ll think about it a lot, probably.") + " She smiles shyly and hurries off to take another table’s order, glancing back at you over her shoulder twice on the way.");
        next();
    }
    function welcome() {
        scene(false);
        F()[KEY] = 1;
        out("Embry takes the rest of her shift off, and you walk her across the tarmac to the grounded Capella. It takes her an hour to pack her cabin, and most of that is her rock collection, which she wraps one stone at a time in her spare uniforms. Her sewing machine goes in its own case. Her notebooks go in a bag she won’t let you carry.");
        para("On your ship, you show her the empty crew cabin and tell her it’s hers. She stands in the doorway for a long moment, looking at the bare bunk and the bare shelf, and then she starts unpacking with quick, excited hands. By the time you look in again there’s a pink quilt on the bunk and a row of polished rocks on the shelf. Her uniform hangs on the back of the door, ironed flat.");
        if (yammiCooks()) para("Then she goes to find the galley. You hear Yammi’s delighted shriek from halfway down the corridor, and a string of rapid questions about plates and portions and whether Embry can carry four bowls at once. Embry can, it turns out. She can carry six.");
        else para("Then she goes to find the galley. She takes one look at the empty counter by the wall and asks if she can have it for a bar. Before you’ve finished saying yes, she’s lining up bottles and writing out a drinks menu in pink ink, with a little drawing beside every drink.");
        para("<b>Embry has joined your crew!</b>");
        time(90);
        dbg("joined");
        next();
    }

    /* ---------- Bar: Dishasha serves while Embry is aboard ---------- */
    function dishasha() {
        window.clearOutput();
        P(function () { window.clearBust(); });
        P(function () { window.showName("\nDISHASHA"); });
        P(function () { window.author("Neston"); });
        out("An older kaithrit in a waitress uniform comes over to your table, her two tails swishing. It’s Dishasha, Embry’s old coworker. " + q("Well, if it isn’t [pc.name]! How’s my girl doing on that ship of yours? Eating well, I hope.") + " She taps her notepad. " + q("What can I get you, dear?"));
        drinkMenu();
    }
    function drinkMenu() {
        var e = E(), list = P(function () { return e.getDrinks(); }, {}) || {}, slot = 0;
        window.clearMenu();
        Object.keys(list).forEach(function (name) {
            if (slot > 13) return;
            var d = list[name];
            var tip = P(function () { return d.desc; }, "") || "Buy this drink.";
            if (num(P(function () { return PC().credits; }, 0)) >= num(d.cost)) window.addButton(slot, name, function () { drink(name, d); }, name, tip + " Price: " + num(d.cost) + " credits.");
            else window.addDisabledButton(slot, name, name, "You can’t afford this drink.");
            slot++;
        });
        window.addButton(14, "Leave", window.mainGameMenu);
    }
    function drink(name, d) {
        window.clearOutput();
        P(function () { window.showName("\nDISHASHA"); });
        out("You give Dishasha your order. She bustles off and comes back a minute later with a " + name + ", and you spend the next few minutes nursing it.");
        P(function () { PC().imbibeAlcohol(num(d.alcohol)); });
        P(function () { if (typeof d.drinkMe === "function") d.drinkMe(); });
        para("You transfer a few credits over with your Codex to cover your tab, and Dishasha goes to help another customer.");
        P(function () { PC().credits -= num(d.cost); });
        time(6);
        next();
    }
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
        return wrapGlobal("callWaitress", function (orig) {
            return function () {
                if (aboard()) return P(dishasha);
                return orig.apply(this, arguments);
            };
        });
    }
    (function waitHooks(tries) {
        if (P(hookGlobals, false)) { dbg("hooked callWaitress"); return; }
        if (tries < 240) setTimeout(function () { waitHooks(tries + 1); }, 500);
    })(0);

    /* ---------- Crew menu ---------- */
    function menu() {
        scene(false);
        out(pick([
            "You find Embry in the galley, balancing a tray on one hand and wiping down the counter with the other. She lights up when she sees you and nearly drops the tray.",
            "Embry is in her cabin, hemming a skirt on her little sewing machine. She stops the needle, tucks a pin behind her ear and turns around with a shy smile.",
            "Embry is sitting on her bunk with a notebook on her knees, writing. She snaps it shut when you knock and hugs it to her chest, pink to the tips of her ears."
        ]) + " " + q(pick(["Hi, [pc.name]! Did you need something?", "Oh! H-hi! Are you hungry?", "Captain! I mean, um. Hi."])));
        crewButtons();
    }
    function crewButtons() {
        window.clearMenu();
        window.addButton(0, "Talk", talkMenu, "Talk", "Talk with Embry.");
        if (!yammiCooks()) window.addDisabledButton(1, "A Meal", "A Meal", "There’s no cook aboard right now, so Embry has nothing to serve but drinks. Yammi needs to be aboard as your ship’s cook.");
        else if (num(F().TN_EMBRY_MEAL_DAY) === day() && day() > 0) window.addDisabledButton(1, "A Meal", "A Meal", "You’ve already eaten today. Embry won’t let you have seconds until tomorrow.");
        else window.addButton(1, "A Meal", meal, "A Meal", "Have Embry serve you one of Yammi’s meals.");
        if (lovers()) window.addButton(2, "Sex", sexMenu, "Sex", "Take Embry to her bunk.");
        else if (rel() < 1) window.addDisabledButton(2, "Sex", "Sex", "She has no interest in sex with you.");
        else window.addDisabledButton(2, "Sex", "Sex", "You don’t have that kind of relationship with her. Her romance happens at the bar, so send her back there for it.");
        if (parked()) window.addButton(3, "Drinks", drinksMenu, "Drinks", "Have a drink at the little bar Embry runs in your galley.");
        else window.addDisabledButton(3, "Drinks", "Drinks", "Embry won’t pour while you’re in the middle of a fight or a race. You have to be parked. Drunk piloting is way worse than drunk driving!");
        window.addButton(5, "Send Away", sendAway, "Send Away", "Embry goes back to her cabin on the Capella and her job at the bar. You can ask her back with Join the Crew.");
        window.addButton(14, "Back", window.mainGameMenu);
    }
    var TOPICS = [
        { id: "work", label: "The Job", tip: "Ask how she likes serving on a starship." },
        { id: "yammi", label: "Yammi", tip: "Ask how she gets along with Yammi." },
        { id: "cabin", label: "Her Cabin", tip: "Ask about what she’s done with her cabin." },
        { id: "bar", label: "The Bar", tip: "Ask if she misses the bar." }
    ];
    function talkMenu() {
        scene(false);
        out("You tell Embry you just want to talk for a bit. She sits down beside you, her tail curling around your wrist. " + q("O-okay! What about?"));
        window.clearMenu();
        for (var i = 0; i < TOPICS.length; i++) {
            if (TOPICS[i].id === "yammi" && !yammiCooks()) window.addDisabledButton(i, TOPICS[i].label, TOPICS[i].label, "Yammi isn’t aboard right now.");
            else window.addButton(i, TOPICS[i].label, (function (t) { return function () { talk(t.id); }; })(TOPICS[i]), TOPICS[i].label, TOPICS[i].tip);
        }
        window.addButton(14, "Back", menu);
    }
    function talk(id) {
        scene(false);
        if (id === "work") {
            out("You ask Embry how she likes being the ship’s waitress. " + q("I love it!") + " she says at once, and then looks a little embarrassed at how loud that came out.");
            para(q("It’s the same job, really. Take orders, carry plates, remember who likes what. But on the bar I never knew anybody, and here I know everybody.") + " She counts on her fingers. " + q("I know who wants their eggs runny and who can’t have spice and who always says they’re not hungry and then eats everything. It feels like looking after a family."));
            para("She bumps her shoulder against yours. " + q("And nobody here grabs my tail when I walk past. Well. Except you, and I like it when you do it."));
        } else if (id === "yammi") {
            out("You ask Embry how she gets along with Yammi. " + q("She’s amazing,") + " Embry breathes. " + q("She makes everything from scratch. Everything! Did you know she makes her own noodles?"));
            para(q("She’s teaching me some things, too. Not real cooking yet, I’m not allowed near the good knives. But I can make the sauce for the dumplings, and she said it was only a little bit wrong.") + " Embry beams. " + q("That’s the nicest thing she’s said to anyone all week."));
            para(q("She calls me her front of house. I had to ask what that meant. It means I’m the one the food goes through to get to people, and I make sure it gets there hot and pretty.") + " She smooths her apron. " + q("I like being the one it goes through."));
        } else if (id === "cabin") {
            out("You ask Embry about her cabin. She takes your hand and tugs you down the corridor to show you, as if you haven’t seen it a dozen times already.");
            para("The pink quilt on the bunk is one she sewed herself, a patch at a time, from scraps of old uniforms. " + q("This square is from my first apron at the bar. And this one is from the dress I wore the first time I went out as me.") + " The shelf above the bunk holds her rock collection, sorted by world and then by color. She’s added a chunk of red Tarkus rust and a smooth black stone from a beach you don’t remember stopping at.");
            para(q("It’s the first room I ever had that was mine from the start,") + " she says quietly. " + q("On the Capella, I was always a guest. Here, I just live."));
        } else {
            out("You ask Embry if she misses working at the bar. She thinks about it honestly, which is one of the things you like best about her.");
            para(q("Sometimes. I miss Dishasha, and the regulars, and the way the lights look at closing time. But I don’t miss the drunk ones, or the ones who tipped me to look at my legs.") + " She wrinkles her nose. " + q("And I really don’t miss the smell of the Chitin Crackers."));
            para(q("Dishasha sends me messages. She says the new waitress is terrible and the tips are worse.") + " Embry giggles. " + q("I think she’s making that up so I feel needed. It works, though."));
        }
        time(15);
        window.clearMenu();
        window.addButton(0, "Next", talkMenu);
    }
    function meal() {
        scene(false);
        F().TN_EMBRY_MEAL_DAY = day();
        out("You sit down in the galley and Embry hands you a menu she’s written out by hand, in pink ink, with little drawings of each dish. There are only three things on it, because that’s what Yammi made today. You pick one, and Embry writes it down on her notepad with great seriousness, as if she might forget it on the way to the stove.");
        para(pick([
            "A few minutes later she sets down a steaming bowl of Yammi’s noodles, a side of pickled greens and a glass of something fizzy and pink. She folds a napkin into a swan while you eat.",
            "She comes back with a plate of Yammi’s dumplings, a little dish of the sauce Embry made herself and a cup of strong tea. She watches you try the sauce with her hands clasped under her chin.",
            "She brings you a thick slice of Yammi’s meat pie, still hot, with a salad and a glass of water with a slice of fruit in it. The fruit was her idea, she tells you proudly."
        ]) + " It’s all delicious. By the time you’re done you feel warm and full and ready to sleep for a week.");
        para(q("Was everything okay? Do you need anything else?") + " Embry asks, exactly the way she used to at the bar. Then she sits down across from you and steals your last bite.");
        P(function () {
            var pc = PC();
            if (pc.hasStatusEffect("Home Cooking")) { if (pc.statusEffectv1("Home Cooking") < 50) pc.setStatusValue("Home Cooking", 1, 50); if (pc.getStatusMinutes("Home Cooking") < 720) pc.setStatusMinutes("Home Cooking", 720); }
            else pc.createStatusEffect("Home Cooking", 50, 0, 0, 0, false, "Icon_Cooking", "While you are well fed, you recover more while resting.", false, 720);
        });
        P(function () { PC().energy(20); });
        time(30);
        next(menu);
    }
    function sendAway() {
        scene(false);
        F()[KEY] = undefined;
        delete F()[KEY];
        out("You tell Embry you need her cabin for a while, and ask if she’d mind going back to the bar. Her ears droop, but she nods. " + q("I understand. Dishasha will be happy, anyway."));
        para("She packs her rocks and her quilt and her sewing machine, and you walk her back to the Capella next time you’re on Myrellion. " + q("Come visit me at the bar. And if you ever need a waitress again, you know where I am.") + " <b>Embry is back at the Myrellion bar.</b>");
        time(10);
        dbg("sent away");
        next();
    }

    /* ---------- Drinks: her bar in your galley (Nest's ask) ---------- */
    var WEEK = 7 * 24 * 60;
    var NOT_SOURCES = { VARMINTPET: 1, BESS: 1, GIANNA: 1, EMBRY: 1 };
    function stamp() { return num(P(function () { return window.GetGameTimestamp(); }, 0)); }
    function parked() {
        if (P(function () { return window.inShipCombat(); }, false) === true) return false;
        if (P(function () { return window.inGroundCombat(); }, false) === true) return false;
        return P(function () { return window.InShipInterior(); }, true) !== false;
    }
    function canadiaVisited() { return num(F().CANADA_UNLOCKED) >= 2; }
    function yule() { return P(function () { return window.isChristmas(); }, false) === true; }
    function valentines() { return P(function () { return window.isValentines(); }, false) === true; }
    function plantationFruit() { return F().PQ_REWARD_DISPASSION !== undefined || F().PQ_REWARD_PLUMPKIN !== undefined || F().PQ_REWARD_PEPRIKA !== undefined; }
    function myrFarm() { return P(function () { return window.myrOnMhenga(); }, false) === true; }
    function fruit() { return plantationFruit() || myrFarm(); }
    function farmName() {
        if (plantationFruit() && myrFarm()) return "Snugglé and Myr farms";
        return myrFarm() ? "Myr farms" : "Snugglé farm";
    }
    function reahaAboard() { return P(function () { return window.reaha.isCrew(); }, false) === true; }
    function bimboPenny() { return P(function () { return window.penny.isCrew() && window.penny.isBimbo(); }, false) === true; }
    function milkyOrVirile(c) {
        if (!c) return false;
        if (P(function () { return c.isLactating(); }, false) === true) return true;
        if (P(function () { return c.hasCock(); }, false) !== true) return false;
        return num(P(function () { return c.cumQuality(); }, 0)) >= 2 || num(P(function () { return c.cumQ(); }, 0)) >= 1000;
    }
    function crewSource() {
        var keys = P(function () { return window.crewOnboard(); }, []) || [];
        for (var i = 0; i < keys.length; i++) {
            if (NOT_SOURCES[keys[i]]) continue;
            var c = P(function () { return window.chars[keys[i]]; }, null);
            if (milkyOrVirile(c)) return true;
        }
        return false;
    }
    function bubblesLeft() { return Math.max(0, num(F().TN_EMBRY_BUBBLES_UNTIL) - stamp()); }
    function steeleStock() { return bubblesLeft() > 0 || F().TN_EMBRY_NURSERY_MILK === 1; }
    function adoraSource() { return reahaAboard() || bimboPenny() || crewSource() || steeleStock(); }
    function pcSource() { return milkyOrVirile(PC()); }

    function adorahol(levels) {
        for (var i = 0; i < levels; i++) P(function () {
            var pc = PC();
            if (pc.hasStatusEffect("Adorahol")) pc.addStatusValue("Adorahol", 1, 1);
            else pc.createStatusEffect("Adorahol", 1, 0, 0, 0, false, "Icon_Wine", "You’re feeling more affectionate than you otherwise would...", false, 0, window.GLOBAL.STATUS_LUST_UP);
        });
    }

    var HOUSE = [
        { name: "Galley Lager", cost: 8, pct: 5, tip: "A pale, crisp lager that Embry keeps ice cold in the galley fridge. Nothing fancy, just cold and wet. 5% alcohol content.",
            sip: "The lager is so cold it fogs the glass, and it goes down easily. It tastes faintly of bread and nothing else, which is exactly what you wanted." },
        { name: "Dockside Stout", cost: 10, pct: 8, tip: "A thick black stout from a brewery on Tavros station, with a creamy tan head. 8% alcohol content.",
            sip: "The stout is dark and heavy, with a taste like coffee and burnt sugar. Embry draws a little heart in the foam with a toothpick before she hands it over." },
        { name: "Simii Sunrise", cost: 15, pct: 11, tip: "Embry’s own cocktail, layered pink and orange like a sunrise on Omorii. Fruity, sweet and stronger than it looks. 11% alcohol content.",
            sip: "The cocktail is sweet and tart at once, and the pink layer tastes like berries. Embry watches you take the first sip with her hands clasped under her chin, waiting for your verdict." },
        { name: "Nebula Sour", cost: 16, pct: 14, tip: "A glowing blue sour with a frothy white top, served in a coupe glass. 14% alcohol content.",
            sip: "The sour glows a soft blue in the galley lights. It’s sharp and citrusy, and the froth on top leaves a white line on your lip that Embry giggles at." },
        { name: "Cherry Bomb", cost: 10, pct: 20, shot: true, tip: "A shot of cherry liqueur dropped into a glass of fizzy cola. Drink it fast! 20% alcohol content.",
            sip: "The shot glass plunks into the cola and the whole thing foams up at once. You knock it back before it overflows, and it tastes like candy with a kick behind it." },
        { name: "Ramp Rider", cost: 12, pct: 25, shot: true, tip: "A shot of spicy cinnamon whiskey, named for the first drink a crew takes once the boarding ramp is down. 25% alcohol content.",
            sip: "The whiskey tastes like red candy for half a second, and then the cinnamon burns all the way down. You slap the glass on the counter and cough while Embry pats your back." }
    ];
    var SPECIALS = [
        { name: "Hard Lemonade", cost: 12, pct: 15, tip: "On the rocks- the best kind. Lemons are grown on Mhen’ga. 15% alcohol content.",
            why: function () { return fruit() ? "" : "Embry has no lemons. She needs fruit from Mhen’ga: the Snugglé plantation’s produce after Darnock’s reward, or Estallia’s myr farming there."; },
            sip: "The lemonade is tart and cold and full of ice that clinks against your teeth. You can barely taste the alcohol, which is exactly the danger of it." },
        { name: "AdoraLemonade", cost: 24, pct: 21, adora: 2, tip: "On ice, and served with a little heart-shaped straw. Enjoy it while you can! 21% adorahol content.",
            why: function () {
                if (!valentines()) return "Only during the Valentine’s Day season.";
                if (!canadiaVisited()) return "Embry doesn’t know how to make adorahol yet. You need to have visited Canadia Station.";
                if (!adoraSource() && !pcSource()) return "You or someone on your crew must be milky or extra virile.";
                return "";
            },
            sip: "The lemonade is pink, and the heart-shaped straw is pink, and Embry is blushing pink as she hands it over. It tastes sweet and sour and warm all at once, and the warmth settles low in your belly and stays there." },
        { name: "Hard Eggnog", cost: 14, pct: 20, tip: "Only available during the Yuletide Holidays, so enjoy it while you can! 20% alcohol content.",
            why: function () { return yule() ? "" : "Only during the Yuletide holidays."; },
            sip: "The eggnog is thick and creamy, dusted with nutmeg, and it has a lot more rum in it than the recipe calls for. Embry is wearing a little pair of felt reindeer antlers while she serves it." },
        { name: "Honey Wine", cost: 30, pct: 30, energy: 40, tip: "This is what it sounds like, though thankfully it’s less of a shot this time and more of a wine glass, that you can slowly enjoy. 30% alcohol content, and gives you quite a bit of energy...",
            why: function () { return ""; },
            sip: "The honey wine is golden and thick, and you take your time with it, swirling it around the glass between sips. By the bottom of the glass you feel warm, loose and wide awake." },
        { name: "AdorEggnog", cost: 40, pct: 42, adora: 3, lust: 25, tip: "Love the Holidays? You’ll drink this up and feel amazingly loving! If a little horny... 42% adorahol content.",
            why: function () {
                if (!yule()) return "Only during the Yuletide holidays.";
                if (!canadiaVisited()) return "Embry doesn’t know how to make adorahol yet. You need to have visited Canadia Station.";
                if (!adoraSource()) return "Embry needs Reaha, or another sufficiently milky or virile crewmate, aboard. You can also stock her yourself.";
                return "";
            },
            sip: "The eggnog is rich and sweet and spiced, and there’s something else underneath it that makes your whole body go warm and soft. By the time the cup is empty you want to hug everyone on your ship, and you’re thinking about more than hugging." },
        { name: "AdoraSmoothie", cost: 18, pct: 10, adora: 1, tip: function () { return "A fruity smoothie, fruits imported from Mhen’ga’s " + farmName() + " and adorahol added. 10% adorahol content."; },
            why: function () {
                if (!fruit()) return "Embry has no fruit. She needs fruit from Mhen’ga: the Snugglé plantation’s produce after Darnock’s reward, or Estallia’s myr farming there.";
                if (!canadiaVisited()) return "Embry doesn’t know how to make adorahol yet. You need to have visited Canadia Station.";
                if (!adoraSource()) return "Embry needs Reaha, or another milky or sufficiently virile crewmate, aboard. You can also stock her yourself.";
                return "";
            },
            sip: "The smoothie is thick and cold and tastes like three kinds of fruit you can’t name. It goes down sweet, and a gentle, fond warmth follows it." },
        { name: "Adorahol", cost: 25, pct: 25, adora: 2, shot: true, tip: "A shot of adorahol, the way Kally makes it at Canadia Station. 25% adorahol content.",
            why: function () {
                if (!canadiaVisited()) return "Embry doesn’t know how to make adorahol yet. You need to have visited Canadia Station.";
                if (!(reahaAboard() || bimboPenny() || steeleStock())) return "Embry needs Reaha or bimbo Penny aboard, or you can stock her yourself.";
                return "";
            },
            sip: "The adorahol is creamy and sweet and goes down in one smooth swallow. A moment later a warm, fond glow spreads through your chest, and everyone on your ship seems a little more lovable." }
    ];
    function tipOf(d) { return typeof d.tip === "function" ? d.tip() : d.tip; }

    function drinksOpen() {
        var e = E();
        window.clearOutput();
        P(function () { window.clearBust(); });
        P(function () { e.header(false); });
        P(function () { window.showName("EMBRY"); });
        P(function () { window.author("Neston"); });
    }
    function drinksMenu() {
        drinksOpen();
        out("Embry ducks behind the little bar she’s set up in the galley and ties on her apron. " + q(pick(["What’ll it be, [pc.name]? The first one’s on the house! Just kidding, it isn’t.", "Welcome to the bar! It’s a very small bar, but it’s a very good one.", "Thirsty? I just restocked!"])));
        if (adoraSource() && canadiaVisited()) para("A chilled bottle of adorahol sits on the shelf behind her, with a pink heart drawn on the label.");
        window.clearMenu();
        window.addButton(0, "Bar Drinks", barDrinks, "Bar Drinks", "The drinks from her old bar on Myrellion.");
        window.addButton(1, "House Drinks", function () { listMenu(HOUSE, "House Drinks"); }, "House Drinks", "Drinks and shots Embry came up with for her bar on your ship.");
        window.addButton(2, "Specials", function () { listMenu(SPECIALS, "Specials"); }, "Specials", "Lemonade, eggnog, honey wine and adorahol drinks. Some are seasonal.");
        window.addButton(3, "Stock Up", stockMenu, "Stock Up", "Give Embry what she needs to make adorahol herself.");
        window.addButton(14, "Back", menu);
    }
    function priceTip(tip, cost) { return tip + " Price: " + num(cost) + " credits."; }
    function canPay(cost) { return num(P(function () { return PC().credits; }, 0)) >= num(cost); }
    function barDrinks() {
        var e = E(), list = P(function () { return e.getDrinks(); }, {}) || {}, slot = 0;
        drinksOpen();
        out("Embry runs a finger down the menu from her old bar, which she copied out by hand. " + q("I have everything Dishasha has. Well, almost everything."));
        window.clearMenu();
        Object.keys(list).forEach(function (name) {
            if (slot > 13) return;
            var d = list[name];
            var tip = P(function () { return d.desc; }, "") || "Buy this drink.";
            if (canPay(d.cost)) window.addButton(slot, name, function () { pour({ name: name, cost: num(d.cost), alcohol: num(d.alcohol), drinkMe: d.drinkMe, game: true }); }, name, priceTip(tip, d.cost));
            else window.addDisabledButton(slot, name, name, "You can’t afford this drink.");
            slot++;
        });
        window.addButton(14, "Back", drinksMenu);
    }
    function listMenu(list, title) {
        drinksOpen();
        out(title === "Specials" ? "Embry points at the specials board, where she’s drawn each drink in colored chalk." : "Embry hands you the house menu, written in pink ink with a little drawing next to every drink.");
        window.clearMenu();
        for (var i = 0; i < list.length && i < 14; i++) (function (d, slot) {
            var why = d.why ? d.why() : "";
            if (why) window.addDisabledButton(slot, d.name, d.name, tipOf(d) + " " + why);
            else if (!canPay(d.cost)) window.addDisabledButton(slot, d.name, d.name, "You can’t afford this drink.");
            else window.addButton(slot, d.name, function () { pour(d); }, d.name, priceTip(tipOf(d), d.cost));
        })(list[i], i);
        window.addButton(14, "Back", drinksMenu);
    }
    function pour(d) {
        drinksOpen();
        out("You give Embry your order. " + q("Coming right up!") + " she says, and she mixes it with great concentration, her tongue poking out of the corner of her mouth. She slides " + (d.shot ? "the shot glass" : "the " + d.name) + " across the counter to you with a little flourish.");
        if (d.sip) para(d.sip);
        else para(d.shot ? "You knock it back in one go. Whew, that burns!" : "You spend the next few minutes nursing your drink, slowly sipping it down.");
        P(function () { PC().imbibeAlcohol(d.game ? d.alcohol : num(d.pct) * 2); });
        if (d.game) P(function () { if (typeof d.drinkMe === "function") d.drinkMe(); });
        if (d.adora) adorahol(d.adora);
        if (d.energy) P(function () { PC().energy(d.energy); });
        if (d.lust) P(function () { PC().changeLust(d.lust); });
        para("You tap your Codex against her reader to pay, and Embry drops the credits into a jar with “TIPS” written on it in pink glitter. " + (d.adora ? q("Be careful with that one. It makes people very huggy.") : q("Let me know if you want another!")));
        P(function () { PC().credits -= num(d.cost); });
        time(6);
        next(drinksMenu);
    }

    /* Stock Up: Steele's own adorahol supply */
    function bubbleCount() {
        var inv = P(function () { return PC().inventory; }, null);
        if (!inv || typeof inv.numberOfItemByClass !== "function") return 0;
        return num(P(function () { return inv.numberOfItemByClass("LargeCumBubble"); }, 0)) + num(P(function () { return inv.numberOfItemByClass("HugeCumBubble"); }, 0));
    }
    function daysLeftText() {
        var d = Math.ceil(bubblesLeft() / 1440);
        return d <= 1 ? "about a day" : d + " days";
    }
    function stockMenu() {
        drinksOpen();
        out("You ask Embry what she needs to make adorahol on the ship. She turns pink. " + q("W-well. Kally at Canadia Station showed me how it’s made, and the main thing is a very, um, rich dairy. Milk, or, um, the other kind. From someone very milky or very virile.") + " She fiddles with her apron strings.");
        var have = [];
        if (reahaAboard()) have.push("Reaha");
        if (bimboPenny()) have.push("Penny");
        if (bubblesLeft() > 0) have.push("your bubbles, for " + daysLeftText());
        if (F().TN_EMBRY_NURSERY_MILK === 1) have.push("the nursery’s milk stores");
        if (crewSource() && !reahaAboard() && !bimboPenny()) have.push("a crewmate who helps out");
        para(have.length ? "Right now she has enough from " + have.join(", ") + "." : "Right now she has nothing to make it with.");
        if (!canadiaVisited()) para("She hasn’t learned the recipe yet, though. She’d need you to have visited Canadia Station first.");
        window.clearMenu();
        var src = pcSource();
        var n = bubbleCount();
        if (!src) window.addDisabledButton(0, "Bubbles", "Bubbles", "You’d need to be milky or extra virile to stock her yourself.");
        else if (n < 5) window.addDisabledButton(0, "Bubbles", "Bubbles", "You need 5 large or huge cum bubbles. You have " + n + ".");
        else window.addButton(0, "Bubbles", giveBubbles, "Bubbles", "Give Embry 5 large or huge cum bubbles. They last her a week, and then she needs more." + (bubblesLeft() > 0 ? " Her current stock lasts " + daysLeftText() + " more." : ""));
        if (F().TN_EMBRY_NURSERY_MILK === 1) window.addButton(1, "Close Milk", closeMilk, "Close Milk", "Stop letting Embry draw from the Tavros nursery’s milk stores.");
        else if (!src) window.addDisabledButton(1, "Nursery Milk", "Nursery Milk", "You’d need to be milky or extra virile to stock her yourself.");
        else if (num(F().NURSERY_VISITED) < 1) window.addDisabledButton(1, "Nursery Milk", "Nursery Milk", "You haven’t visited your nursery on Tavros yet.");
        else window.addButton(1, "Nursery Milk", openMilk, "Nursery Milk", "Let Embry order from the milk stores at your nursery on Tavros. It lasts until you close them to her.");
        window.addButton(14, "Back", drinksMenu);
    }
    function giveBubbles() {
        drinksOpen();
        var left = 5;
        ["LargeCumBubble", "HugeCumBubble"].forEach(function (cls) {
            var have = num(P(function () { return PC().inventory.numberOfItemByClass(cls); }, 0));
            var take = Math.min(have, left);
            if (take > 0) { P(function () { PC().inventory.removeItemByClass(cls, take); }); left -= take; }
        });
        F().TN_EMBRY_BUBBLES_UNTIL = stamp() + WEEK;
        out("You set five heavy, sloshing cum bubbles on the counter. Embry stares at them, then at you, and goes pink from her ears to her neck. " + q("Th-that’s. Wow. That’s a lot. Okay!") + " She carries them to the galley fridge one at a time, very carefully, with both hands.");
        para(q("These should last me a week. I’ll tell you when I run low.") + " She labels the shelf “ADORAHOL, DO NOT DRINK” and then, after a moment’s thought, underlines the “NOT” twice.");
        time(5);
        next(stockMenu);
    }
    function openMilk() {
        drinksOpen();
        F().TN_EMBRY_NURSERY_MILK = 1;
        out("You tell Embry she can order from the milk stores at your nursery on Tavros whenever she runs low. The staff there collect far more than the little ones drink. " + q("Really? The nursery’s milk?") + " She makes a note on her pad and draws a tiny bottle next to it.");
        para(q("I’ll only take what I need for the bar. I promise. The babies come first!"));
        time(5);
        next(stockMenu);
    }
    function closeMilk() {
        drinksOpen();
        F().TN_EMBRY_NURSERY_MILK = undefined;
        delete F().TN_EMBRY_NURSERY_MILK;
        out("You tell Embry you’d rather the nursery kept its milk for now. She nods and crosses the note off her pad. " + q("Okay! I’ll make do."));
        time(2);
        next(stockMenu);
    }

    /* ---------- Sex: her bunk ---------- */
    function sexMenu() {
        scene(false);
        out("You take Embry’s hand and ask if she’d like to go to her cabin for a while. Her face goes as pink as her hair. " + q("Y-yes! I mean, yes. Please."));
        window.clearMenu();
        if (hasCock()) window.addButton(0, "Blowjob", bunkBlowjob, "Blowjob", "Get a blowjob from Embry in her bunk.");
        else window.addDisabledButton(0, "Blowjob", "Blowjob", "You need a penis in order to receive a blowjob.");
        if (hasPussy()) window.addButton(1, "Cunnilingus", bunkCunnilingus, "Cunnilingus", "Get eaten out by Embry in her bunk.");
        else window.addDisabledButton(1, "Cunnilingus", "Cunnilingus", "You need a vagina in order to receive cunnilingus.");
        window.addButton(2, "Anilingus", bunkAnilingus, "Anilingus", "Get your ass eaten by Embry in her bunk.");
        if (P(function () { return E().biggestTitSize() >= 1; }, true)) window.addButton(3, "Breast Massage", bunkMassage, "Breast Massage", "Give Embry a breast massage in her bunk.");
        else window.addDisabledButton(3, "Breast Massage", "Breast Massage", "Embry must have breasts in order to massage them.");
        window.addButton(4, "Pitch Anal", bunkAnal, "Pitch Anal", "Stick it in her butt, in her bunk.");
        if (P(function () { return E().hasVagina(); }, false)) window.addButton(5, "Fuck Vag", bunkVaginal, "Fuck Vag", "Make love to Embry in her bunk.");
        else window.addDisabledButton(5, "Fuck Vag", "Fuck Vag", "She doesn’t have a vagina.");
        window.addButton(14, "Back", menu);
    }
    function after(minutes, lustOnly) {
        F().SEXED_EMBRY = 1;
        F().TN_EMBRY_SHIP_SEX = num(F().TN_EMBRY_SHIP_SEX) + 1;
        time(minutes);
        if (lustOnly) P(function () { PC().changeLust(20); }); else cum();
        next();
    }
    function bunkIntro(nude) {
        scene(nude);
        var strip = exposed() ? "You don’t have anything to take off, which makes her giggle." : "She helps you out of your [pc.gear] with careful, eager hands and folds it on her chair.";
        return "Embry leads you down the corridor to her cabin and locks the door behind you, then giggles at herself for locking it on a ship where everybody knocks. The little room is all her: the pink quilt on the bunk, the rocks on the shelf, the notebooks stacked by the pillow. " + strip + " Then she sits on the edge of the bunk and pats the quilt beside her.";
    }

    function bunkBlowjob() {
        var first = F().GOTTEN_AN_EMBRY_BJ === undefined;
        var t = [bunkIntro(false)];
        t.push("You sit beside her, and she takes a deep breath. " + (first
            ? q("C-can I try something? I’ve been reading about it. I want to use my mouth on you.")
            : q("C-can I use my mouth on you again? I’ve been thinking about it all day.")) + " She says it all in a rush and then covers her face with both hands. You peel her fingers away gently and tell her you’d love that.");
        t.push(bd("You lie back on her quilt with your head on her pillow, and Embry kneels between your [pc.legOrLegs].",
            "Her bunk is far too small for your tauric body, so you settle on the deck beside it, and Embry slides off the quilt to kneel under your barrel.",
            "You coil your long tail across the deck and lean back against her bunk, and Embry kneels among your coils.") + " She tugs her skirt straight over her knees, which is very like her and not at all useful. Her tail sways behind her in nervous little loops. She looks at your [pc.cock] like it’s a puzzle she badly wants to solve.");
        t.push("Embry wraps her fingers around your shaft and gives it an experimental stroke. It stiffens in her palm, and she lets out a tiny, thrilled gasp. " + q("It’s so warm,") + " she whispers, and strokes you again, slower, watching your face to see what you like. When you groan, she smiles as if you’ve handed her a gold star.");
        t.push("She leans in and kisses your [pc.cockHead], a soft, shy little peck. Then she does it again, and again, peppering kisses down your length like she’s mapping it. Her breath is warm and it tickles. " + gl("Her glasses slide down her nose, and she pushes them back up without looking.", "Her long lashes flutter every time you twitch against her lips.") + " Finally she parts her glossy pink lips and takes the head into her mouth.");
        t.push("Embry’s mouth is hot and wet and very careful. She holds you there for a moment, just getting used to the feel of you, and then she starts to suck in slow, gentle pulls. Her tongue swirls around the crown in circles that get a little less clumsy with each pass. She hums around you, and the buzz of it shoots all the way down to your [pc.hips].");
        t.push("You thread your fingers into her pink hair, not pushing, just holding on. Embry takes that as encouragement and sinks lower, taking another inch and then another. Her cheeks hollow out as she works, and little wet sounds fill the cabin. " + bd("Your [pc.legOrLegs] tense on either side of her as she bobs her head.", "Your hind legs shift and scrape on the deck as she bobs her head.", "Your tail coils tighter around her as she bobs her head."));
        t.push("She pulls off with a wet pop to catch her breath, a string of spit still linking her lips to your [pc.cockHead]. " + q("Am I doing it right? Is it good?") + " Her blue eyes are huge and hopeful. You tell her she’s doing wonderfully, and she practically glows. She dives back down with twice the enthusiasm.");
        t.push("Now she strokes what her mouth can’t reach, her small hand twisting in time with her lips. " + bd("Her tail has crept up to curl around your thigh.", "Her tail has crept up to curl around one of your forelegs.", "Her tail has wound itself around your coils.") + " She looks up at you the whole time, cheeks flushed, pink hair falling in her face. The pleasure builds in slow, rolling waves until you can feel your climax gathering low in your belly.");
        t.push("You warn her that you’re close. Embry only hums and sucks harder, determined to see it through. Your [pc.cock] throbs against her tongue, and then you’re cumming, pumping your [pc.cum] into her waiting mouth. She swallows as fast as she can, her throat working, and doesn’t let go until you’re completely spent.");
        t.push(first
            ? "Embry lets your softening cock slip from her lips and licks them, a thoughtful look on her face. Then she asks, completely serious, " + q("Is it supposed to taste this good?") + " You tell her it depends on the person, and she nods as if filing that away for later. " + q("Then I’m very lucky.")
            : "Embry lets your softening cock slip from her lips and licks them clean, looking very pleased with herself. " + q("I think I’m getting better at that.") + " You tell her she’s getting much better, and she nods as if filing that away for later. " + q("Good. I’ve been practicing on a banana."));
        t.push("She climbs up " + bd("onto the bunk and curls into your side", "to sit on the edge of the bunk and lean against your flank", "into your coils and curls up against you") + ", her tail looping around your wrist. For a while the two of you just rest there in her little cabin, listening to the hum of the ship’s engines. She traces lazy shapes on your [pc.skinFurScales] and tells you about " + (yammiCooks() ? "a customer at breakfast who tried to pay Yammi in compliments" : "a crewmate who tried to pay her bar tab in compliments") + ". Eventually you have to get up, and she kisses you at the door before she lets you go.");
        paras(t);
        F().GOTTEN_AN_EMBRY_BJ = 1;
        after(52);
    }

    function bunkCunnilingus() {
        var first = F().GOTTEN_CUNNILINGUS_FROM_EMBRY === undefined;
        var t = [bunkIntro(false)];
        t.push(first
            ? "Embry kneels at the foot of the bunk, nervously smoothing her apron. " + q("I, um, asked for some advice. From another waitress at the bar, and her girlfriend. About how to do this right.") + " Her cheeks burn. " + q("They were very detailed.")
            : "Embry kneels at the foot of the bunk, smoothing her apron, and then gives up on being nervous and grins at you. " + q("I want to taste you again. I’ve been thinking about it all shift.") + " Her cheeks burn at her own boldness. " + q("Is that weird? That’s probably weird."));
        t.push(bd("You lie back on her quilt and spread your [pc.legOrLegs], and Embry settles on her belly between them.",
            "Her bunk can’t hold your tauric body, so you lower yourself onto the deck, and Embry crawls underneath you to reach your [pc.vagina] from behind.",
            "You stretch your coils across the deck and prop yourself against her bunk, and Embry settles on her belly in front of you.") + " She rests her chin on your " + bd("thigh", "flank", "tail") + " and just looks for a moment. " + q("You’re really pretty down here,") + " she says, and then hides her burning face against you. Her tail thumps the deck behind her like a happy puppy’s.");
        t.push("She starts slow, exactly the way she was told. Soft kisses trail along the inside of your " + bd("thighs", "hind legs", "tail") + ", closer and closer, until her breath is warm against your [pc.vagina]. She drags her tongue up your slit in one long, flat lick. You shiver, and she makes a small, delighted noise.");
        t.push("Embry does it again, and again, each lick a little firmer than the last. She parts your lips with her fingers so she can see what she’s doing, and her tongue dips into your folds. You’re getting wetter by the second, and she laps it up eagerly. " + q("You taste sweet,") + " she murmurs against you, almost to herself.");
        t.push("Then she finds your [pc.clit]. She circles it with the tip of her tongue, slow and careful, watching for every twitch and gasp. When you moan, she does it again, a little faster. " + gl("Her glasses are fogging up, and she doesn’t seem to care at all.", "Her long lashes flutter against your skin with every pass."));
        t.push("Remembering the advice, Embry wraps her lips around your clit and sucks gently. The jolt of pleasure makes you buck against her face. She holds on with both hands, her fingers digging into your " + bd("hips", "flanks", "coils") + ", and keeps right on sucking. Her tail has wound itself around your " + bd("ankle", "hind leg", "tail tip") + " and squeezes every time you cry out.");
        t.push("She slides a finger inside you, then two, curling them up the way " + (first ? "her friend’s girlfriend apparently swore by" : "she’s learned you like best") + ". It works. You clench around her fingers as she pumps them in and out, her tongue never leaving your clit. The little cabin fills with wet sounds and your ragged breathing.");
        t.push("You bury your fingers in her pink hair and hold her there. Embry moans into you, muffled and eager, and the buzz of it shoots straight up your spine. She’s flushed all the way to her ears, her blue eyes half closed, lost in it. She licks faster, fingers pumping, until the pleasure is a tight, bright knot inside you.");
        t.push("The knot snaps. You cum hard, your [pc.vagina] clamping down on her fingers as you cry out her name. Embry keeps licking right through it, lapping up your [pc.girlCum] as it spills. She doesn’t stop until you’re twitching and pushing her away, too sensitive to take any more.");
        t.push("Embry sits up, her chin glistening, and wipes it with the back of her hand. " + (first
            ? q("Was that okay? Did I do it like they said?") + " You tell her it was better than okay, and she squeals and hugs her pillow. " + q("I have to tell them it worked!")
            : q("I think that was the best one yet.") + " You tell her you think so too, and she squeals and hugs her pillow. " + q("I’m going to be really smug at breakfast.")) + " Her tail is wagging so hard it smacks the wall.");
        t.push("She crawls up " + bd("the bunk and snuggles into your side", "to lean against your flank", "into your coils and snuggles up") + ", smelling like you. For a while you rest together in her little cabin, her head on your [pc.chest] and her tail wrapped around your wrist. She tells you about " + (yammiCooks() ? "the new dessert Yammi is trying" : "the new cocktail she’s inventing") + " and how she isn’t allowed to say what it is yet. Eventually you have to get up, and she kisses you at the door before she lets you go.");
        paras(t);
        F().GOTTEN_CUNNILINGUS_FROM_EMBRY = 1;
        after(52);
    }

    function bunkAnilingus() {
        var first = F().GOTTEN_RIMMED_BY_EMBRY === undefined;
        var t = [bunkIntro(false)];
        t.push(first
            ? "You tell Embry what you’d like, and she goes completely still. " + q("M-my tongue? There? That’s so naughty.") + " She fidgets with the hem of her skirt. Then, very quietly, she admits she’s been curious about it."
            : "You tell Embry what you’d like, and her ears go bright red. " + q("Again? You really liked it that much?") + " She fidgets with the hem of her skirt. Then, very quietly, she admits she liked it too.");
        t.push(bd("You get onto your hands and knees on her quilt, your [pc.butt] in the air.",
            "Her bunk is far too small for your tauric body, so you stand in the middle of her cabin and let Embry come around behind your hindquarters.",
            "You stretch out on your belly across her bunk and the deck, your coils trailing behind you, and lift your [pc.butt] for her.") + " Embry kneels behind you and rests both hands on your cheeks, warm and a little trembling. " + q("This is so dirty,") + " she whispers, and you can hear the smile in it. She squeezes experimentally, then spreads you open.");
        t.push("For a long moment nothing happens except her breath on your [pc.asshole]. Then she presses a soft kiss right against it, as shy as a first kiss on the cheek. You twitch, and she giggles. " + q("Sorry! Sorry. It just moved."));
        t.push("She kisses you again, slower, and this time her tongue peeks out. One small, wet lick runs across your pucker, and then another. Embry makes a surprised little sound, like she expected it to taste strange and it doesn’t. Her licks get longer and bolder, her tongue swirling around your rim in slow circles.");
        t.push("You moan, and Embry takes that as the compliment it is. She spreads you wider and presses her face right in, her nose nestled against you. Her tongue flicks and circles and teases, warm and slick. " + gl("Her glasses press cool against your skin, knocked crooked and forgotten.", "Her long pink hair brushes your skin and tickles every time she moves."));
        t.push("Then she points her tongue and pushes. The tip slips past your ring, just a little, and you both gasp at the same time. She wriggles it deeper, tasting you from the inside, and the strange, filthy pleasure of it makes your whole body shiver. Her tail is swishing so fast behind her that it smacks the bunk frame.");
        t.push("Embry settles into a rhythm, thrusting her tongue in and out of your ass and pausing every so often to lick around the rim. One hand stays firm on your cheek to hold you open. The other one " + (hasCock() ? "finds your [pc.cock] and strokes it in time with her tongue." : hasPussy() ? "finds your [pc.vagina] and rubs it in time with her tongue." : "finds your taint and rubs little circles there in time with her tongue.") + " You can’t stop the noises coming out of you now.");
        t.push("She pulls back just long enough to whisper. " + q("Don’t tell anyone I do this. Please. Especially not " + (yammiCooks() ? "Yammi" : "Dishasha") + ".") + " Then her tongue is back inside you before you can even answer. You’re pretty sure she’s enjoying this as much as you are.");
        t.push("The pleasure builds and builds, a deep, hot ache that starts in your ass and spreads everywhere. Embry licks faster, moaning against you, her hand working " + (hasCock() ? "your shaft" : hasPussy() ? "your folds" : "your taint") + " harder. You tip over the edge with a cry. " + (hasCock() ? "Your [pc.cock] pulses in her fist and splashes [pc.cum] across her quilt." : hasPussy() ? "Your [pc.vagina] clenches and spills [pc.girlCum] over her fingers." : "Your whole body clenches around her tongue in long, shuddering waves."));
        t.push("Embry rocks back on her heels, pink from her ears to her collar, and wipes her mouth. " + (first ? q("I can’t believe I did that. I can’t believe I liked it.") : q("I’m a very naughty waitress. I should get written up.")) + " She covers her face with her hands, but she’s grinning behind them.");
        t.push("She insists on brushing her teeth before she’ll kiss you, and she brushes for a very long time. Then she comes back and curls up against you, her tail looped around your wrist. You rest together listening to the ship hum, and she tells you it’s the best sound in the galaxy. Eventually you have to get up, and she kisses you at the door before she lets you go.");
        paras(t);
        F().GOTTEN_RIMMED_BY_EMBRY = 1;
        after(52);
    }

    function bunkMassage() {
        var t = [bunkIntro(true)];
        t.push("You tell Embry you want to take care of her tonight, and she blinks at you. " + q("Me? But I’m supposed to take care of you. That’s my whole job.") + " You tell her that for the next hour, her whole job is to relax. She giggles nervously and says she’ll try.");
        t.push(bd("You sit back against the wall at the head of her bunk and pull her into your lap, her back to your chest.",
            "You fold your legs under you on the deck beside the bunk and pull her back against your tauric chest, between your forelegs.",
            "You coil up at the head of her bunk and draw her into the loops of your tail, her back against your chest.") + " She fits there perfectly, warm and small. Her tail drapes over your arm, and she lets her head fall back onto your shoulder. You can feel her heart racing.");
        t.push("You start with her shoulders, rubbing slow circles into the knots a long day of carrying trays has left there. Embry melts almost at once, with a long, grateful sigh. " + q("Oh, that’s nice. That’s really, really nice.") + " Bit by bit your hands work their way down her arms and back up again.");
        t.push("When your fingers find the buttons of her blouse, she holds her breath. You undo them one at a time and slip the fabric off her shoulders. Her bra follows, and her breasts spill free, soft and round, with small pink nipples already standing stiff. She still blushes at the sight of them, as if they’re a present she hasn’t finished unwrapping.");
        t.push("You cup them in your palms, and Embry lets out a shaky little moan. " + q("They’re still so sensitive. Ever since the treatments, everything is.") + " You knead them gently, learning their weight, and she squirms in your lap. Her nipples are hard little points against your palms.");
        t.push("You roll her nipples between your fingers and thumbs, tugging just enough to make her gasp. Embry arches her back and pushes her chest into your hands, asking for more without a word. You give it to her, squeezing and teasing in a slow, steady rhythm. " + gl("Her glasses have slid halfway down her nose and she doesn’t even notice.", "Her eyes have fluttered closed and her lips are parted."));
        t.push("Her hips have started to rock in your lap, a slow, needy grind she doesn’t seem aware of. You keep one hand on her breast and let the other slide down over her belly and under her skirt. Her panties are soaked through. " + q("S-sorry,") + " she squeaks, mortified, and you kiss her neck until she forgets to be sorry.");
        t.push("You slip your fingers under the damp cotton and find her pussy slick and swollen. Embry whimpers as you stroke her folds, slow and light, the way you rubbed her shoulders. You find her clit and circle it, and her whole body jolts in your arms. Her tail wraps around your wrist and holds it there, as if she’s afraid you’ll stop.");
        t.push("You don’t stop. You slide two fingers inside her and curl them, thumb still circling her clit, your other hand squeezing her breast. Embry’s moans climb higher and higher until they’re barely words at all. " + q("[pc.name]! I’m going to!") + " she cries, and then she does.");
        t.push("She cums with a long, shuddering cry, clenching hard around your fingers. A gush of her juices splashes into her panties and down your wrist, soaking her skirt and the quilt beneath her. She shakes in your arms through wave after wave of it, gasping your name. You hold her tight and work her through it until she goes limp against your chest.");
        t.push("For a long while Embry just lies back against you, breathing hard, her face flushed and blissful. Then she twists around to nuzzle into your neck. " + q("I love this bit the most. Being in your arms afterwards.") + " She snuggles closer, and you stay there with her until the ship’s lights dim for the night shift.");
        t.push("Your own body is humming with want by the time you leave her cabin, but she’s too happy and sleepy for more tonight. She kisses you at the door, still half dressed, and tells you she’ll make it up to you. You believe her. You walk back to your quarters with her scent still on your fingers.");
        paras(t);
        after(52, true);
    }

    function bunkAnal() {
        var e = E(), first = F().GOTTEN_TO_FUCK_EMBRYBUTT === undefined;
        var virgin = P(function () { return e.analVirgin; }, false) === true;
        var seen = F().SEEN_MONKEY_STRAPON !== undefined;
        var t = [bunkIntro(true)];
        t.push(first
            ? "You tell Embry you’d like to take her from behind, in her ass. She goes pink to the tips of her ears, but she doesn’t say no. " + q("I’ve thought about it. A lot, actually. I, um, I got ready, just in case.") + " She opens the little drawer under her bunk and takes out a bottle of lube, still sealed."
            : "You tell Embry you’d like to take her ass again, and she bites her lip and nods. " + q("I was hoping you’d ask. I liked it a lot last time.") + " She opens the little drawer under her bunk and takes out her bottle of lube, already half empty.");
        t.push(by3(
            "She watches your [pc.cock] stiffen with wide eyes and swallows hard. You tell her you’ll go slow, and she nods. " + q("I know. I trust you.") + " Then she turns around and bends over the edge of her bunk.",
            seen
                ? "She takes her purple double-ended strap-on out of the drawer too, and helps you slide your end into your [pc.vagina]. It fills you nicely as she buckles the harness around your [pc.hips]. " + q("There. Now we both get to feel it.") + " Then she turns around and bends over the edge of her bunk."
                : "Since you don’t have a cock, she pulls something else out of the drawer: a purple, double-ended strap-on, one end for you and one for her. " + q("A coworker told me about it. She said it’s for girls like us, so we both feel it.") + " She helps you slide your end into your [pc.vagina] and buckles the harness around your [pc.hips]. Then she turns around and bends over the edge of her bunk.",
            seen
                ? "She takes her pink strap-on out of the drawer too, and buckles the harness around your [pc.hips] herself. She fusses with it until it sits just right. " + q("There. Perfect.") + " Then she turns around and bends over the edge of her bunk."
                : "Since you don’t have a cock, she pulls something else out of the drawer: a pink strap-on with a gently curved shaft. " + q("A coworker told me about it. She said I should have one, just in case.") + " She buckles the harness around your [pc.hips] herself, fussing until it sits just right. Then she turns around and bends over the edge of her bunk."));
        t.push("The back of her cabin door has a long mirror on it, where she checks her uniform every morning. Bent over the bunk, Embry can see the two of you in it, and she can’t seem to look away. " + bd("You stand behind her and flip her skirt up over her back.", "You step up behind her, your forelegs planted on either side of the bunk, and flip her skirt up over her back with one hand.", "You rise up on your coils behind her and flip her skirt up over her back.") + " Her pink panties come down next, and you leave them around her knees.");
        t.push("You pop open the lube and drizzle a generous amount between her cheeks. Embry squeaks at the cold and then giggles at herself for squeaking. You rub it in slowly, circling her " + (virgin ? "tight, untouched" : "little") + " pucker with one slick fingertip. She watches your hand in the mirror, her breath coming faster.");
        t.push("You press one finger in, slow and steady. Embry’s hole squeezes around it, and she lets out a long, wavering breath. " + (virgin ? q("It feels so strange. Good strange.") : q("Mmm, I missed that.")) + " You work her open bit by bit, adding a second finger when she starts pushing back against you.");
        t.push("When she’s relaxed and slick and making soft, needy sounds, you pull your fingers free. You slather lube over your " + by3("[pc.cock]", "strap-on", "strap-on") + " and line it up with her hole. Embry nods at you in the mirror, biting her lip. You press forward, and the head slips inside her with a slow, tight pop.");
        t.push("Embry gasps and grips her quilt in both fists. " + (virgin ? q("Oh, wow. Keep going, just slow.") : q("Oh, yes. That’s it.")) + " You ease in one inch at a time, giving her time to stretch around you. " + by3("Her ass is impossibly tight and hot around your shaft.", "The other end of the toy shifts inside you with every inch you give her.", "You can feel every bit of resistance through the harness as she takes it.") + " At last your hips are flush against her soft cheeks.");
        t.push("You hold still and let her get used to you. In the mirror, Embry’s face is flushed and her mouth hangs open, her blue eyes glassy. " + gl("Her glasses have slid halfway down her nose.", "Her pink hair has come loose and falls across her cheek.") + " Her tail curls up and around your arm, tugging you closer.");
        t.push("Then you start to move. You draw back slowly and sink in again, and Embry moans so loudly she slaps a hand over her mouth. You build up a steady rhythm, rocking her against the edge of the bunk. " + bd("The bunk frame creaks under you with every thrust.", "Your forelegs shift on the deck as you rock your powerful hindquarters into her.", "Your coils flex and tighten beneath you, driving each thrust home."));
        t.push("Soon she’s pushing back to meet you, her ass slapping against your hips. " + q("Harder. Please, harder.") + " You give her what she asks for. You reach around to rub her clit, and she bucks so hard she nearly knocks a rock off her shelf.");
        t.push("Embry cums first, with a high, broken squeal. Her ass clenches hard around your " + by3("cock", "toy", "toy") + " and her pussy drips onto the quilt. " + by3("The squeeze drags you over the edge right behind her, and you bury yourself deep and pump her full of [pc.cum].", "The toy grinds deep inside you as she bucks, and you cum with her, your [pc.vagina] clenching around your end of it.", "Watching her come apart in the mirror is almost enough for you, and you hold her hips and ride it out with her.") + " You stay locked together, panting, until the last shivers fade.");
        t.push("You ease out of her slowly and help her onto the bunk. Embry flops onto her belly with her panties still around her knees and laughs, breathless and giddy. " + (virgin ? q("I’m not sure I can walk. I’m not sure I care.") : q("I’m not sure I can walk. " + (yammiCooks() ? "Yammi’s" : "Everyone’s") + " going to ask why I’m waddling.")) + " You settle beside her, and she wriggles into your arms and stays there until the ship dims its lights.");
        paras(t);
        F().GOTTEN_TO_FUCK_EMBRYBUTT = 1;
        if (!hasCock()) F().SEEN_MONKEY_STRAPON = 1;
        P(function () { e.analVirgin = false; });
        after(45);
    }

    function bunkVaginal() {
        var e = E();
        var virgin = P(function () { return e.vaginalVirgin; }, false) === true;
        var t = [bunkIntro(true)];
        t.push("Embry pulls you down " + bd("onto the bunk with her", "to the nest of pillows she’s thrown on the deck, since her bunk could never hold you both", "onto her bunk, your coils spilling over the edge") + ", and then she’s kissing you, soft and eager. You kiss her back, slow, and feel her melt against you. Her plush pink lips part for your tongue and she sighs into your mouth. Her tail winds around your waist and pulls you closer.");
        t.push("You kiss her neck, her collarbone, the soft place under her ear that always makes her squeak. She does squeak, and then laughs at herself, and then moans when you do it again. You unbutton her blouse and her bra comes with it. You roll her stiff pink nipples between your fingers until she’s panting.");
        t.push("Your hand slides down over her belly to her panties, and Embry catches her breath. " + (virgin
            ? q("I haven’t, um. Nobody’s ever touched me there. Not since the treatments.") + " You rub her gently through the silky fabric, and she shivers."
            : q("Yes. Please.") + " You rub her through the thin cotton until it’s damp under your fingers.") + " " + q("Don’t stop."));
        t.push("You hook your thumbs into her panties and draw them down her slender legs. Her pussy is small and pink and already glistening, with a neat little tuft of pink hair above it. " + q("D-don’t stare,") + " she mumbles, covering her face, and then peeks through her fingers to watch you stare anyway. You run a fingertip through her folds, and her hips jump.");
        t.push(by3(
            "You settle over her and rub your [pc.cock] up and down her slit, coating it in her slickness. Embry rocks against you, grinding herself on your shaft. " + q("I want you,") + " she whispers. " + q("I want all of you."),
            "You take her purple double-ended strap-on from the drawer under the bunk and ease your end into your [pc.vagina], buckling the harness around your [pc.hips]. Embry watches, rubbing her thighs together. You settle over her and rub the other end up and down her slit, coating it in her slickness. " + q("I want you,") + " she whispers.",
            "You take her pink strap-on from the drawer under the bunk and buckle the harness around your [pc.hips]. Embry watches, rubbing her thighs together. You settle over her and rub the toy up and down her slit, coating it in her slickness. " + q("I want you,") + " she whispers."));
        t.push(virgin
            ? "You press forward, and the head meets her hymen. You push through it quickly, and Embry lets out a sharp, pained noise, her fingers digging into your back. You stop at once, and she nods, her eyes wet. " + q("It’s okay. Keep going.")
            : "You press forward, and the head slips into her easily, her body welcoming you. Embry sighs your name and wraps her legs around you. You sink in slowly, inch by inch, until you’re buried inside her. She’s tight and hot and squeezes you like she never wants to let go.");
        t.push(bd("You hold yourself over her on your elbows, and she wraps her arms around your neck.", "You stand over her with your forelegs braced on either side of the pillows, and she wraps her arms around your chest.", "Your coils wrap around the two of you, and she wraps her arms around your neck.") + " For a moment neither of you moves. " + (virgin ? q("It’s so full,") : q("I missed this,")) + " she breathes. Then she kisses you and starts to rock her hips.");
        t.push("You start slow, with long, gentle strokes that make her moan into your mouth. " + by3("Her pussy clenches around your [pc.cock] with every thrust.", "Every thrust drives the other end of the toy deeper into you, and you moan with her.", "Her pussy grips the toy with every thrust, and you feel each squeeze through the harness.") + " " + gl("Her glasses fog up and slide askew.", "Her blue eyes are locked on yours.") + " Her tail squeezes your waist in time with your hips.");
        t.push("As she gets used to you, you pick up the pace. Embry grinds up to meet each thrust, her breasts bouncing, her pink hair spread across her pillow. " + q("Harder,") + " she begs, and then blushes at herself, and then begs again. You give her what she wants, and the whole cabin seems to rock with you.");
        t.push("You reach between you and find her clit, rubbing circles in time with your thrusts. Embry’s moans climb higher and higher. She clutches at your back and wails your name as she cums, her pussy clenching and fluttering around you. " + by3("The squeeze pulls you over right after her, and you bury yourself deep and fill her with [pc.cum].", "The toy grinds deep inside you as she bucks, and you cum with her, your [pc.vagina] clenching around your end.", "Watching her come undone under you is almost enough by itself, and you hold her close and ride it out with her."));
        t.push("She moans into your lips and pulls you close, unwilling to let you out of her. Your tongues dance, slow and drunk on each other. When you finally pull back, there’s the biggest, most satisfied smile on her face. " + gl("The eyes behind her glasses are glittering, locked lovingly on yours.", "Her eyes are glittering, locked lovingly on yours."));
        t.push(virgin
            ? q("You’re my first,") + " she whispers happily. " + q("My first lover, and my first love. I could die happy right now, but I don’t want this moment to ever end.") + " You kiss her forehead and tell her it doesn’t have to end yet. She snuggles into you, her legs tangled with yours."
            : q("I love you so much,") + " she whispers happily. " + q("I could die happy right now, but I don’t want this moment to ever end.") + " You kiss her forehead and tell her it doesn’t have to end yet. She snuggles into you, her legs tangled with yours.");
        if (virgin) t.push("<b>You have claimed Embry’s virginity!</b>");
        t.push("For a long time you lie together " + bd("in her bunk", "on the pillows beside her bunk", "in her bunk, your coils wrapped around you both") + ", listening to the ship hum. Embry nuzzles into the crook of your arm and draws hearts on your [pc.skinFurScales] with one fingertip. She tells you she used to dream about this, back on the Capella, and that her dreams weren’t half as good. Eventually you have to get up, and she kisses you at the door before she lets you go.");
        if (F().EMBRY_VAGINAL_SEX_UNLOCKED === undefined) { t.push("<b>Vaginal sex unlocked!</b>"); F().EMBRY_VAGINAL_SEX_UNLOCKED = 1; }
        paras(t);
        if (!hasCock()) F().SEEN_MONKEY_STRAPON = 1;
        if (hasCock()) P(function () { e.loadInCunt(PC(), 0); });
        P(function () { e.vaginalVirgin = false; });
        P(function () { e.vaginas[0].hymen = false; });
        after(45);
    }

    /* ---------- Mod menu ---------- */
    function status() {
        if (aboard()) return "on your ship";
        if (!fullyFemale()) return "at the Myrellion bar (the option comes up once she’s fully female)";
        var why = joinTip();
        return "at the Myrellion bar" + (why ? " (" + why.replace(/\.$/, "") + ")" : " (ask her: Join the Crew)");
    }
    function pageHtml() {
        var html = "Embry, the simii waitress at the Myrellion bar, can join your crew. Once she’s fully female (her third treatment, without keeping her cock), her bar menu has <b>Join the Crew</b>. She doesn’t need Yammi aboard: with a cook, she serves meals, and either way she runs a little bar in your galley.";
        html += "\n\nAboard, she serves you one of Yammi’s meals once a day while Yammi cooks (<b>A Meal</b>), pours <b>Drinks</b> while the ship is parked, and her sex scenes happen in her bunk on your ship. While she’s gone, Dishasha waits the bar’s tables.";
        html += "\n\n<b>Embry:</b> " + P(status, "unknown");
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Embry joins your crew as the ship’s waitress and bartender once she’s fully female. Her sex scenes happen in her bunk.",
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

    /* ---------- Crew list ---------- */
    var lastSlots = 0;
    function crewShown() { return aboard(); }
    function crewBlurb(slot) {
        lastSlots = 0;
        if (slot > 13 || !aboard()) return "";
        window.addButton(slot, "Embry", menu, "Embry", "The ship’s waitress.");
        lastSlots = 1;
        return "\n\n" + (yammiCooks() ? pick([
            "Embry is in the galley, carrying plates out of Yammi’s kitchen two and three at a time, her pink tail swishing behind her.",
            "Embry is setting the galley table, folding every napkin into a little swan whether anyone asked or not.",
            "Embry is in her cabin with the door open, humming over her sewing machine."
        ]) : pick([
            "Embry is behind the little bar she’s set up in the galley, polishing glasses and humming to herself.",
            "Embry is in the galley, writing a new drink onto her menu board in pink chalk, her tail curled in thought."
        ]));
    }

    /* ---------- Entry points for the .mod ---------- */
    window.tnEmbryBarMenu = function () { P(barMenu); };
    window.tnEmbryAboard = function () { return P(aboard, false); };

    window.tnEmbryCrew = {
        version: "3.5",
        crewCount: function () { return P(crewCount, 0); },
        crewShown: function () { return P(crewShown, false); },
        crewBlurb: function (slot) { return P(function () { return crewBlurb(slot); }, ""); },
        crewSlots: function () { return lastSlots; },
        _t: {
            offer: offer, welcome: welcome, notYet: notYet, barMenu: barMenu, dishasha: dishasha, drink: drink,
            menu: menu, talk: talk, meal: meal, sendAway: sendAway, sexMenu: sexMenu,
            bunkBlowjob: bunkBlowjob, bunkCunnilingus: bunkCunnilingus, bunkAnilingus: bunkAnilingus,
            bunkMassage: bunkMassage, bunkAnal: bunkAnal, bunkVaginal: bunkVaginal,
            drinksMenu: drinksMenu, barDrinks: barDrinks, listMenu: listMenu, pour: pour, stockMenu: stockMenu, giveBubbles: giveBubbles, openMilk: openMilk, closeMilk: closeMilk,
            HOUSE: HOUSE, SPECIALS: SPECIALS, adoraSource: adoraSource, parked: parked, bubbleCount: bubbleCount, bubblesLeft: bubblesLeft,
            fullyFemale: fullyFemale, yammiCooks: yammiCooks, joinTip: joinTip, aboard: aboard, roomFor: roomFor, tool: tool
        }
    };
    dbg("loaded");
})();
