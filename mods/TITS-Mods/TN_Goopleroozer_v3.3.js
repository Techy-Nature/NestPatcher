/* TN Goopleroozer v3.3 (Techy-Nest, 2026-12-04)
   v3.3: uses TN_Events' "combatStart" event (TN_Events_v3.3.mod + .js) to catch the Corellah
   fight, instead of wrapping CombatManager.beginCombat itself (still does that without TN_Events).
   In the Corellah Dova fight at the end of the Farrow job on Dhaal, Corellah balls her leftover
   gooplegangers around Feruze into the "Goopleroozer". In the base game it just disappears when
   Corellah goes down. With this mod, if the Goopleroozer is still in one piece when Corellah falls,
   it rolls off into the Gyre with Feruze still inside, and your cousin leaves without her.

   After that it roams the Gyre (the Mean Streets and the other streets around the Crash Landing)
   as a street encounter. Beat it and pick:
     Free Feruze  - dig her out; the goo falls apart and scatters. Feruze goes to the Crash Landing
                    (or joins you on the spot, with TN_FeruzeCrew_v3.2.js), retainer waived.
     Recruit It   - the Goopleroozer joins your crew, Feruze and all. Free Feruze stays in its
                    crew menu for as long as she's inside.
     Leave It     - it oozes off. You'll run into it again.
   Lose, and it plays with you for a while before spitting you out.

   Crew menu: Talk, Play (sex), Free Feruze (while she's inside), Send Away (back to the Gyre,
   where it's friendly and you can take it back).

   Needs TN_Goopleroozer_v3.2.mod (adds it to the Gyre's street encounter list).
   Works best with TN_FeruzeCrew_v3.2.js.

   Flags: TN_GOOP_STATE  undefined = never got away, 1 = loose in the Gyre (hostile),
                         2 = gone (it fell apart), 3 = on your crew, 4 = back in the Gyre (friendly)
          TN_GOOP_FERUZE 1 = Feruze is inside it
          TN_GOOP_MET, TN_GOOP_WINS, TN_GOOP_LOSSES, TN_GOOP_PLAYED, TN_GOOP_LATE (let loose from the
          mod menu on an old save), TN_GOOP_OFTEN (meet it more often)
          TN_FERUZE_RESCUED 1 = you freed Feruze (TN_FeruzeCrew_v3.2 waives her retainer)
   Old saves (Farrow job already done): Options > Android Mods / TN Mod Settings > Goopleroozer
   has buttons to let it loose. */
(function () {
    var MOD_ID = "tn-goopleroozer";
    var NAME = "Goopleroozer";

    function modOn() {
        try {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        } catch (err) { return true; }
    }

    function ready() { return typeof flags !== "undefined" && typeof pc !== "undefined" && pc; }

    function writer() { if (typeof author === "function") author("Techy-Nest"); }

    function say(paragraphs) {
        for (var i = 0; i < paragraphs.length; i++) output((i === 0 ? "" : "\n\n") + paragraphs[i]);
    }

    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    function showGoo() {
        if (typeof clearBust === "function") clearBust();
        if (typeof showBust === "function") showBust("GOOPLEROOZER");
        if (typeof showName === "function") showName(NAME);
    }

    function showFeruze() {
        try {
            if (typeof feruze !== "undefined" && feruze && typeof feruze.showAll === "function") { feruze.showAll(false); return; }
        } catch (err) {}
        if (typeof clearBust === "function") clearBust();
        if (typeof showBust === "function") showBust("FERUZE");
        if (typeof showName === "function") showName("Feruze");
    }

    /* "taur", "naga", "goo" or "biped". */
    function body() {
        try {
            if (pc.isTaur && pc.isTaur()) return "taur";
            if (pc.isNaga && pc.isNaga()) return "naga";
            if (pc.isGoo && pc.isGoo()) return "goo";
        } catch (err) {}
        return "biped";
    }

    function state() { return ready() ? flags.TN_GOOP_STATE : undefined; }
    function feruzeInside() { return ready() && flags.TN_GOOP_FERUZE === 1; }
    function aboard() { return ready() && modOn() && flags.TN_GOOP_STATE === 3; }
    window.tnGoopAboard = function () { return aboard(); };
    window.tnGoopHasFeruze = function () { return feruzeInside(); };

    function feruzeModOn() {
        try { return typeof window.tnFeruzeCrewOn === "function" && !!window.tnFeruzeCrewOn(); } catch (err) { return false; }
    }
    function feruzeAboard() {
        try { return typeof window.tnFeruzeAboard === "function" && !!window.tnFeruzeAboard(); } catch (err) { return false; }
    }

    function paidCrew() {
        if (typeof crew === "function") { try { return crew(true, false); } catch (err) {} }
        var n = 0;
        if (typeof chars === "undefined") return 0;
        for (var id in chars) {
            var p = chars[id];
            if (p && p.isCrew && p.isCrew() && !p.freeRent) n++;
        }
        return n;
    }

    function roomAboard() {
        if (typeof flags !== "undefined" && typeof flags.INFINITE_CREW !== "undefined") return true;
        if (typeof pc_ship === "undefined" || !pc_ship || typeof pc_ship.crewCapacity !== "function") return true;
        return paidCrew() < pc_ship.crewCapacity();
    }

    function onDhaal() {
        try { return typeof shipLocation === "string" ? shipLocation.indexOf("DHAAL") === 0 : true; } catch (err) { return true; }
    }

    function bump(name) {
        if (typeof IncrementFlag === "function") IncrementFlag(name);
        else flags[name] = (flags[name] || 0) + 1;
    }

    function livingGoo(list) {
        if (!list || !list.length) return null;
        for (var i = 0; i < list.length; i++) {
            var h = list[i];
            try { if (h && h.getClassName && h.getClassName() === "Goopleroozer" && !h.isDefeated()) return h; } catch (err) {}
        }
        return null;
    }

    function hasCorellah(list) {
        if (!list) return false;
        for (var i = 0; i < list.length; i++) {
            try { if (list[i] && list[i].getClassName && list[i].getClassName() === "ZaikaCorellahDovaUtopian") return true; } catch (err) {}
        }
        return false;
    }

    /* ================= The Corellah Dova fight ================= */

    /* The game's victory scene says Feruze lowers her gun and leaves with your cousin. When the
       Goopleroozer is still whole, we run that scene with its text held back (so its buttons, flags
       and time still happen), then write our own version in its place. */
    function ceoVictoryText(cuzThere) {
        var p = [];
        p.push("<i>“No... no, no, no! I can’t... I can’t take any more!”</i> Corellah crumples onto her hands and knees, panting like she’s run a marathon. <i>“Stars and gods, I’ve never been this <b>horny</b> outside VR! Everything’s on fire!”</i>");
        p.push("The red crystals studding her body start dropping out of her one by one, pinging off the floor like hail, and her perfect executive figure goes soft with them. In seconds she’s a quivering pile of green goo with one polished, circuit-laced shard bobbing at its heart. She manages half a body, just enough of one to beg. <i>“Please! I’m sorry! I’ll be good, I swear, just... just fuck me!”</i>");
        p.push("Behind you, something goes <i>schlorp.</i>");
        p.push("You spin around. The Goopleroozer hasn’t fallen apart. If anything, it’s pulled itself <i>tighter</i>, a glossy, multicoloured ball of compressed galotians as tall as you are, with eight feet of furious suula folded up inside it. Feruze’s snout punches out of the surface long enough to gasp, <i>“Steele! Get me out of th-”</i> before the goo slurps back over it.");
        p.push("Without Corellah in their heads, the gooplegangers in the ball don’t look like they know what to do. Dozens of half-formed faces blink across its surface, all of them looking at their fallen sister, then at you, then at the shark they’ve been told to hold. And they do the only thing anyone ever told them to do. They <b>hold on</b>.");
        p.push("Then the whole thing <b>rolls</b>. It bowls straight through a rank of server cabinets, bounces off a wall, and squeezes itself down into a maintenance chute like toothpaste going back into the tube. The last you see of Feruze is one clawed foot kicking wildly before the hatch bangs shut behind it. Somewhere far below, something wet hits the streets of the Gyre and keeps going.");
        if (cuzThere) {
            p.push("Your cousin stares at the chute for a long moment, clutching what’s left of [rival.hisHer] robe. <i>“...Well,”</i> [rival.heShe] says at last. <i>“She’s a professional. She’ll figure it out.”</i>");
            p.push("<i>“You’re not going after her?”</i>");
            p.push("<i>“Into the Gyre? After <b>that</b>? I’ve been kidnapped once today already, thank you.”</i> [rival.name] tugs [rival.hisHer] Codex out of the wreckage and taps at it. <i>“And frankly, a bodyguard who gets herself swallowed by a jello mold isn’t much of a bodyguard. There. Done. Final payment sent.”</i>");
            p.push("[feruze.anyKids|You plant a hand on [rival.name]’s shoulder before [rival.heShe] can go. <i>“The kid. Mine and Feruze’s.”</i>\n\n[rival.name] sighs and pokes at [rival.hisHer] Codex some more. <i>“Stasis pod, safe and sound, and now it’s on its way to your nursery on Tavros. Happy? Good.”</i>\n\n|]<i>“You can have the probe, cousin. I just want out of this hell.”</i> [rival.heShe] stalks off toward the exit without another look back. <i>“See you on the next planet. Try not to get eaten.”</i>");
            p.push("Which leaves you, the probe, and a puddle of desperate Executress.");
        } else {
            p.push("Wherever that thing is headed, Feruze is going with it. You make a mental note to keep an eye out on the streets. A ball of goo that size can’t stay hidden for long, not even on Dhaal.");
        }
        p.push("Corellah whimpers at your feet, eyes fixed on you. <i>“Never mind them. Never mind <b>anything</b>. Please... I need it so bad.”</i>");
        p.push("<b>The Goopleroozer escaped into the Gyre with Feruze still inside.</b>");
        return p;
    }

    function wrapCeoVictory() {
        var CM = window.CombatManager;
        if (!CM) return;
        var cc = CM.combatContainer;
        if (!cc || cc.__tnGoopWrapped || typeof cc.victoryFunction !== "function") return;
        if (!hasCorellah(cc.hostiles)) return;
        cc.__tnGoopWrapped = true;
        var orig = cc.victoryFunction;
        cc.victoryFunction = function () {
            var goo = null;
            try { if (modOn() && ready() && flags.TN_GOOP_STATE === undefined) goo = livingGoo(cc.hostiles); } catch (err) { goo = null; }
            if (!goo) return orig.apply(this, arguments);
            var captured = [];
            var realOutput = window.output;
            var result;
            try {
                window.output = function (text) { captured.push(String(text)); };
                result = orig.apply(this, arguments);
            } catch (err) {
                window.output = realOutput;
                if (window.console) console.warn("[TN Goopleroozer] victory scene failed, showing the game's own", err);
                return orig.apply(this, arguments);
            } finally {
                window.output = realOutput;
            }
            flags.TN_GOOP_STATE = 1;
            flags.TN_GOOP_FERUZE = 1;
            try { flags.TN_GOOP_ESCAPED_TS = GetGameTimestamp(); } catch (err) {}
            clearOutput();
            try { showBust(window.dovaBustString()); } catch (err) {}
            if (typeof showName === "function") showName("Corellah Dova");
            writer();
            say(ceoVictoryText(captured.length > 1));
            return result;
        };
    }

    var evHooked = false;
    function hookCombat() {
        // TN_Events' "combatStart" event (round 1 of every fight) wraps the victory in time.
        if (evHooked) return;
        if (window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("combatStart", function () {
                try { wrapCeoVictory(); } catch (err) { if (window.console) console.warn("[TN Goopleroozer] fight hook", err); }
            }, { owner: "TN_Goopleroozer" });
            evHooked = true;
            return;
        }
        var CM = window.CombatManager;
        if (!CM || CM.__tnGoopHooked || typeof CM.beginCombat !== "function") return;
        var orig = CM.beginCombat;
        CM.beginCombat = function () {
            try { wrapCeoVictory(); } catch (err) { if (window.console) console.warn("[TN Goopleroozer] fight hook", err); }
            return orig.apply(this, arguments);
        };
        CM.__tnGoopHooked = true;
    }

    /* Two Farrow scenes after the fight say Feruze already got your cousin out, or stormed off.
       While she's inside the goo, swap that for what really happened. */
    var LINE_FIXES = [
        ["Feruze got your cousin out of here already", "your cousin has already slunk out on [rival.hisHer] own, leaving Feruze to whatever that goo ball is doing with her"],
        ["Feruze has already stormed off in a huff about your cousin", "your cousin has already slunk out on [rival.hisHer] own, leaving Feruze to whatever that goo ball is doing with her"]
    ];
    // True if fn, or any wrapper below it (followed through __tnOriginal), carries this mod's
    // mark. Several mods wrap the same game function and re-check every few seconds; checking
    // only the top one made them wrap each other forever (stack overflow after a long session).
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function hookOutput() {
        if (typeof window.output !== "function" || tnWrapped(window.output, "__tnGoop")) return;
        var real = window.output;
        var wrapped = function (text) {
            try {
                if (typeof text === "string" && typeof flags !== "undefined" && flags.TN_GOOP_FERUZE === 1 && text.indexOf("Feruze") !== -1) {
                    for (var i = 0; i < LINE_FIXES.length; i++) {
                        if (text.indexOf(LINE_FIXES[i][0]) !== -1) {
                            text = text.split(LINE_FIXES[i][0]).join(LINE_FIXES[i][1]);
                            arguments[0] = text;
                        }
                    }
                }
            } catch (err) {}
            return real.apply(this, arguments);
        };
        wrapped.__tnGoop = true;
        wrapped.__tnOriginal = real;
        window.output = wrapped;
    }

    /* ================= On the streets ================= */

    function streetAvailable() {
        if (!ready() || !modOn()) return false;
        if (flags.TN_GOOP_STATE !== 1 && flags.TN_GOOP_STATE !== 4) return false;
        return true;
    }

    /* Called from the Gyre encounter list (TN_Goopleroozer_v3.2.mod). */
    window.tnGoopStreetPush = function (list) {
        try {
            if (!streetAvailable() || !list || typeof list.push !== "function") return;
            list.push(window.tnGoopStreetEncounter);
            if (flags.TN_GOOP_OFTEN === 1 || flags.TN_GOOP_MET === undefined) list.push(window.tnGoopStreetEncounter, window.tnGoopStreetEncounter);
        } catch (err) {}
    };

    function gooClass() {
        try {
            var reg = window.Serialization && window.Serialization.RegisteredClasses;
            if (reg && reg.Goopleroozer) return reg.Goopleroozer;
        } catch (err) {}
        return null;
    }

    function gooLong() {
        if (feruzeInside()) return "A ball of compressed galotian goo taller than you are, glossy and slowly churning, its surface swirling with every colour a Corellah copy ever came in. Half-formed faces bloom and melt across it, all of them watching you. Folded up in the middle, eight feet of furious suula thrashes in slow motion. Every so often a wing tip, a tail or Feruze’s snarling snout pushes out of the surface before the goo slurps it back in. <b>She needs your help to get out!</b>";
        return "A ball of compressed galotian goo taller than you are, glossy and slowly churning, its surface swirling with every colour a Corellah copy ever came in. Half-formed faces bloom and melt across it, all of them watching you. Without anything to hold, its middle is a slowly turning knot of crystal cores, like a cluster of marbles in a jar of jelly.";
    }

    function dodged(attacker, target) {
        try {
            var hit = attacker.physique() / 2 + 10;
            if (target.isTripped && target.isTripped()) hit += 10;
            if (target.isStunned && target.isStunned()) return false;
            if (target.isParalyzed && target.isParalyzed()) return false;
            if (attacker.isBlind && attacker.isBlind()) hit -= 20;
            return target.reflexes() / 2 + rand(20) + 1 > hit + 4;
        } catch (err) { return rand(3) === 0; }
    }

    function typed(self, values) {
        try {
            var TC = self.meleeDamage().constructor;
            return new TC(values);
        } catch (err) { return null; }
    }

    function hurt(self, target, values, melee) {
        var dmg = typed(self, values);
        if (!dmg || typeof window.applyDamage !== "function") return;
        window.applyDamage({ baseDamage: dmg, attacker: self, target: target, melee: !!melee, ranged: !melee, outputMinimal: true });
    }

    function feruzeFlavour(self) {
        if (!feruzeInside()) return "";
        var hp = 100;
        try { hp = self.HP() / self.HPMax() * 100; } catch (err) {}
        if (hp > 75) return pick([
            "\n\nInside the ball, Feruze slams a fist against the goo from the inside. It ripples, then smooths over.",
            "\n\nFeruze’s snout pushes out of the surface. <i>“Steele! Hit it harder, I’m getting <b>pruney</b> in here!”</i> Then she’s gone again."
        ]);
        if (hp > 45) return pick([
            "\n\nOne of Feruze’s wings tears free of the ball, flaps twice, and gets slurped back in. You hear a muffled stream of swearing.",
            "\n\nFeruze’s tail lashes out of the goo and smacks it from the outside, which does nothing, but she seems to enjoy it."
        ]);
        return pick([
            "\n\nThe goo is getting thin around Feruze. You can see her whole face pressed against the inside of it, mouthing something that is definitely not polite.",
            "\n\nFeruze gets an arm and a shoulder out and hangs onto the pavement, dragging the whole ball half a foot your way. <i>“Almost! Keep going!”</i>"
        ]);
    }

    function streetAI(allies, hostiles) {
        var target = this.selectTarget(hostiles);
        if (!target) return;
        this.__tnRound = (this.__tnRound || 0) + 1;
        var round = this.__tnRound;
        var you = target.getClassName && target.getClassName() === "PlayerCharacter";
        var name = you ? "you" : target.getCombatName();
        if (round % 4 === 0 && !(target.isTripped && target.isTripped())) {
            combatOutput("The Goopleroozer surges forward like a breaking wave, trying to roll right over " + name + "!", null, this);
            if (dodged(this, target)) combatAppend(you ? " You throw yourself aside, and it splatters across the spot where you were standing." : " It misses, and splatters across the pavement.");
            else {
                combatAppend(you ? " It catches your legs and sweeps them out from under you, a dozen slick little hands groping at you on the way down. <b>You’re knocked down!</b>" : " It knocks " + name + " flat!");
                try { window.StaticCombatAttacks.applyTrip(target); } catch (err) {}
                hurt(this, target, { kinetic: 5 + Math.round(this.level / 2), tease: 6 + rand(5) }, true);
            }
        } else if (feruzeInside() && rand(4) === 0) {
            combatOutput("A goo-sheathed fist the size of your head swings out of the ball at " + name + ". It’s Feruze’s. <i>“Sorry! That wasn’t me! Well, it was, but it wasn’t!”</i>", null, this);
            if (dodged(this, target)) combatAppend(you ? " You duck it." : " It misses.");
            else hurt(this, target, { kinetic: 12 + this.level }, true);
        } else if (rand(2) === 0) {
            combatOutput("A dozen little galotian faces pop up across the Goopleroozer’s surface, all pouting and blowing kisses at " + name + " at once. Then the whole ball <b>shivers</b>, jiggling in ways that ball-shaped things really shouldn’t.", null, this);
            hurt(this, target, { tease: 9 + rand(6) + Math.round(this.level / 3) }, false);
        } else {
            combatOutput("A thick pseudopod lashes out of the Goopleroozer and slaps at " + name + ".", null, this);
            if (dodged(this, target)) combatAppend(you ? " You step back and it splatters on the street." : " It misses.");
            else hurt(this, target, { kinetic: 8 + this.level }, true);
        }
        combatAppend(feruzeFlavour(this));
    }

    function makeGoo() {
        var C = gooClass();
        if (!C) return null;
        var g = new C();
        var lvl = Math.max(12, Number(pc.level) || 12);
        var k = lvl / 12;
        g.level = lvl;
        g.physiqueRaw = Math.round(45 * k);
        g.reflexesRaw = Math.round(30 * k);
        g.aimRaw = Math.round(30 * k);
        g.intelligenceRaw = Math.round(20 * k);
        g.willpowerRaw = Math.round(25 * k);
        g.libidoRaw = 75;
        g.HPMod = Math.round(120 * k);
        g.isLustImmune = false;
        g.lustRaw = 15;
        try { g.baseHPResistances.tease.damageValue = 0; } catch (err) {}
        try { g.inventory.meleeWeapon.baseDamage.kinetic.damageValue = 6 + lvl; } catch (err) {}
        g.credits = 50 + rand(200);
        g.long = gooLong();
        g.CombatAI = streetAI;
        g.HPRaw = g.HPMax();
        g.shieldsRaw = g.shieldsMax();
        return g;
    }

    function startFight() {
        var CM = window.CombatManager;
        var g = makeGoo();
        if (!CM || !g) {
            output("\n\nThe Goopleroozer quivers, thinks better of it, and squeezes off down a storm drain before you can do anything about it. <i>(TN Goopleroozer: the Dhaal content isn’t loaded, so the fight couldn’t start. Try again on another street.)</i>");
            clearMenu();
            addButton(0, "Next", mainGameMenu);
            return;
        }
        CM.newGroundCombat();
        CM.setFriendlyActors(pc);
        CM.setHostileActors(g);
        CM.victoryScene(window.tnGoopWin);
        CM.lossScene(window.tnGoopLoss);
        try { if (typeof g.prep4CumbatPostInit === "function") g.prep4CumbatPostInit(); } catch (err) {}
        if (typeof setEnemy === "function") setEnemy(g);
        clearMenu();
        addButton(0, "Fight!", CM.beginCombat, "Fight!", "Take it on.");
    }

    window.tnGoopStreetEncounter = function () {
        if (!streetAvailable()) return false;
        writer();
        showGoo();
        if (flags.TN_GOOP_STATE === 4) { friendlyEncounter(); return true; }
        var p = [];
        if (flags.TN_GOOP_MET === undefined) {
            p.push("\n\nA storm drain beside you burps. Then it burps again, louder, and something big and glossy starts squeezing its way up out of the grate like toothpaste out of a tube.");
            if (feruzeInside()) {
                p.push("It’s the <b>Goopleroozer</b>. It’s bigger than you remember, if anything, and it’s still got Feruze. You can see her folded up in the middle of it, wings tucked, cheeks puffed out, glaring at you through a foot of green jelly. When she spots you her eyes go wide and she starts hammering on the inside of the ball with both fists.");
                if (flags.TN_GOOP_LATE === 1) p.push("Last you heard she was drinking at the Crash Landing. Looks like the blob caught up with her on the way home.");
                p.push("Dozens of half-formed little faces bloom across the goo, all turned your way. They don’t look hostile, exactly. They look like a dog guarding a bone. Then the whole ball rears up and rolls at you.");
            } else {
                p.push("It’s the <b>Goopleroozer</b>, the ball of goo Corellah made out of her own sisters, rolling free and very much in one piece. It doesn’t have anyone inside it any more, just a slowly turning knot of crystal cores. Dozens of little faces bloom across its surface, all turned your way, and they look... lonely. Then it rears up and rolls at you anyway.");
            }
            flags.TN_GOOP_MET = 1;
        } else {
            p.push("\n\n" + pick([
                "A wet <i>schlorp</i> behind you is all the warning you get. The Goopleroozer has followed you down the street, rolling along the gutter like a runaway beach ball.",
                "The puddle you were about to step in looks up at you. Then it keeps rising, and rising, until the Goopleroozer is towering over you, dripping.",
                "Zaika scatter out of the way, squealing, as the Goopleroozer bowls down the middle of the street straight toward you."
            ]));
            if (feruzeInside()) p.push(pick([
                "Feruze is still inside it. She sees you and gives a muffled yell that sounds a lot like <i>“FINALLY.”</i>",
                "Feruze presses both palms against the inside of the goo and gives you a look that says <i>don’t you dare walk away again</i>."
            ]));
            p.push("It’s spoiling for another round.");
        }
        say(p);
        processTime(2);
        startFight();
        return true;
    };

    function friendlyEncounter() {
        var p = [];
        p.push("\n\nA storm drain beside you burps, and the Goopleroozer squeezes up out of it, quivering happily the moment it sees you. Dozens of little faces bloom across its surface, all of them beaming. It rolls up and bumps against your [pc.legOrLegs], like a cat that wants to be let in.");
        if (feruzeInside()) p.push("Feruze is still folded up inside it. She looks like she’s been in there a while. <i>“Mmmf,”</i> she says, which you take to mean <i>hello</i>.");
        p.push("It looks like it wants to come home.");
        say(p);
        processTime(2);
        clearMenu();
        if (roomAboard()) addButton(0, "Take It Back", window.tnGoopRejoin, "Take It Back", "Let it back aboard your ship.");
        else addDisabledButton(0, "Take It Back", "Take It Back", "Your ship doesn’t have a free crew slot.");
        if (feruzeInside()) addButton(1, "Free Feruze", function () { window.tnGoopFreeFeruze("street"); }, "Free Feruze", "Ask it, nicely, to let Feruze go.");
        addButton(14, "Leave", function () {
            clearOutput(); showGoo(); writer();
            output("You give the goo a pat. It wobbles, a little sadly, and pours itself back down the drain.");
            clearMenu();
            addButton(0, "Next", mainGameMenu);
        }, "Leave", "Not today.");
    }

    window.tnGoopRejoin = function () {
        clearOutput();
        showGoo();
        writer();
        say([
            "<i>“Want to come back?”</i>",
            "The Goopleroozer squishes itself against you in a full-body hug that leaves you damp from the knees down. All the little faces on its surface are grinning. You take that as a yes.",
            "Getting it back aboard is a matter of walking to the spaceport while it rolls along behind you like a giant, very pleased puppy. <b>The Goopleroozer is back on your crew.</b>"
        ]);
        flags.TN_GOOP_STATE = 3;
        processTime(30);
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    };

    /* ---------------- After the street fight ---------------- */

    function winEnd() {
        output("\n\n");
        try { window.CombatManager.genericVictory(); }
        catch (err) { clearMenu(); addButton(0, "Next", mainGameMenu); }
    }

    window.tnGoopWin = function () {
        clearOutput();
        showGoo();
        writer();
        bump("TN_GOOP_WINS");
        var lusty = false;
        try { lusty = enemy && enemy.lust && enemy.lust() >= enemy.lustMax(); } catch (err) {}
        var p = [];
        if (lusty) p.push("The Goopleroozer gives up mid-roll and sags into a quivering dome on the pavement. All the little faces on its surface are flushed and panting, and a couple of them are very busy with each other. It doesn’t look like it wants to fight any more. It looks like it wants a cigarette.");
        else p.push("The Goopleroozer slumps into a quivering, lopsided dome on the pavement. Chunks of it are spattered across the street and slowly crawling back home. It doesn’t have another roll in it.");
        if (feruzeInside()) p.push("In the middle of it, Feruze has gotten her head and one arm out. She’s gasping like a landed fish. <i>“Steele. <b>Steele.</b> Get me out of this thing. Or don’t. Whatever. But do it fast, I can feel it thinking about me.”</i>");
        p.push("The goo’s little faces watch you. They don’t look scared. They look like they’re waiting to be told what to do. You get the feeling that’s all they’ve ever done.");
        say(p);
        clearMenu();
        if (feruzeInside()) addButton(0, "Free Feruze", function () { window.tnGoopFreeFeruze("fight"); }, "Free Feruze", "Pull Feruze out. Without her, the goo will fall apart.");
        else addButton(0, "Break It Up", window.tnGoopBreakUp, "Break It Up", "Shatter it into gooplegangers and let them scatter.");
        if (roomAboard()) addButton(1, "Recruit It", window.tnGoopRecruit, "Recruit It", feruzeInside() ? "Take the Goopleroozer aboard as crew. Feruze comes with it, for now. You can free her later." : "Take the Goopleroozer aboard as crew.");
        else addDisabledButton(1, "Recruit It", "Recruit It", "Your ship doesn’t have a free crew slot.");
        addButton(14, "Leave It", window.tnGoopLeaveIt, "Leave It", "Walk away. You’ll run into it again.");
    };

    window.tnGoopLeaveIt = function () {
        clearOutput();
        showGoo();
        writer();
        var p = ["You step back and leave it be. The Goopleroozer gathers itself up, slowly, and oozes off toward the nearest drain."];
        if (feruzeInside()) p.push("Feruze stares at you in disbelief as it goes. <i>“Are you SERIOUS?”</i> The rest of whatever she says is lost in a gurgle.");
        say(p);
        winEnd();
    };

    window.tnGoopBreakUp = function () {
        clearOutput();
        showGoo();
        writer();
        say([
            "You reach into the dome of goo, find the knot of crystal cores at its heart, and pull them apart.",
            "The Goopleroozer shivers all over. Then, with a sound like a very large sigh, it lets go of itself. A dozen gooplegangers peel off the pile one by one, blinking as they find their own shapes again, and slither off in a dozen different directions. One of them pauses at the drain to wave at you.",
            "<b>The Goopleroozer is gone for good.</b>"
        ]);
        flags.TN_GOOP_STATE = 2;
        flags.TN_GOOP_FERUZE = 0;
        winEnd();
    };

    window.tnGoopRecruit = function () {
        clearOutput();
        showGoo();
        writer();
        var p = [];
        p.push("You crouch down in front of the biggest of the little faces. <i>“Hey. Corellah’s gone. Nobody’s going to tell you what to do any more.”</i>");
        p.push("The faces all look at each other, which takes a while, because there are a lot of them. Then they look back at you. One of them, braver than the rest, swells up into a whole galotian head and shoulders, slick and green and blinking. <i>“...Then what do we <b>do</b>?”</i> it asks, in a dozen voices at once.");
        p.push("<i>“You could come with me. I’ve got a ship. Plenty to do.”</i>");
        p.push("Every face on the goo lights up at once. The ball bounces, actually <i>bounces</i>, high enough to rattle a nearby neon sign, and lands on you in a damp, enthusiastic hug.");
        if (feruzeInside()) {
            p.push("<i>“Wait,”</i> says Feruze, from somewhere inside it. <i>“Wait, wait, wait. What about ME?”</i>");
            p.push("<i>“You’re coming too,”</i> you tell her. <i>“For now. I’ll get you out once it trusts me.”</i>");
            p.push("<i>“Once it-”</i> Glurk. The goo smooths over her face, with what feels like real affection. You get the feeling it isn’t ready to let go of her yet.");
            p.push("<b>The Goopleroozer is now part of your crew, with Feruze still inside it.</b> You can free her from its crew menu whenever you like.");
        } else {
            p.push("<b>The Goopleroozer is now part of your crew.</b>");
        }
        flags.TN_GOOP_STATE = 3;
        processTime(20);
        say(p);
        winEnd();
    };

    /* where: "fight" (after the street fight), "street" (friendly, back in the Gyre), "ship" (crew) */
    window.tnGoopFreeFeruze = function (where) {
        clearOutput();
        showGoo();
        writer();
        var p = [];
        var keepGoo = where === "ship" || where === "street";
        if (where === "fight") {
            p.push("You plant your feet, grab Feruze by the wrist, and <b>pull</b>.");
            p.push("The goo fights you for a second, sucking at her like mud. Then Feruze gets her wings into it and heaves, and all eight feet of her come out of the ball with a noise like a boot pulled from a swamp. She lands on top of you, soaked, steaming and smelling powerfully of galotian.");
            p.push("Behind her, the Goopleroozer shivers. With nothing left to hold, it doesn’t seem to remember how to hold itself. It slumps, splits, and comes apart into a dozen startled gooplegangers, who blink at each other and slither off in a dozen different directions. One of them pauses at the drain to wave at you.");
        } else {
            p.push(where === "ship" ? "You lay a hand on the Goopleroozer’s side, right over the shadow of a folded-up wing. <i>“Hey. I think it’s time to let Feruze go.”</i>" : "You crouch beside the goo and lay a hand on it. <i>“Hey. Can you let Feruze go? She’s been in there long enough.”</i>");
            p.push("The goo goes very still. All its little faces turn inward, toward the shark at its heart, and for a long moment nothing happens. Then, slowly, almost reluctantly, it opens up like a flower and lets Feruze slide out onto the " + (where === "ship" ? "deck" : "pavement") + " in a long, slithering gush.");
            p.push("Feruze lies there in a puddle, wings splayed, steaming gently. Then she sits up and shakes herself off like a dog, spraying goo across " + (where === "ship" ? "half the corridor" : "the street") + ". The Goopleroozer doesn’t fall apart. It just shrinks down a little, looking lost, and bumps against your leg for comfort.");
        }
        flags.TN_GOOP_FERUZE = 0;
        flags.TN_FERUZE_RESCUED = 1;
        flags.TN_FERUZE_BAR_MET = 1;
        if (!keepGoo) flags.TN_GOOP_STATE = 2;
        say(p);
        processTime(10);
        clearMenu();
        addButton(0, "Next", function () { feruzeOut(where); });
    };

    function feruzeOut(where) {
        clearOutput();
        showFeruze();
        writer();
        var p = [];
        p.push("Feruze spits out a mouthful of goo. Then another one. Then she grabs you by the collar and hauls you in close, all teeth.");
        p.push("<i>“Do you have any idea,”</i> she says, very quietly, <i>“how long I’ve been in there?”</i>");
        p.push("Before you can answer, she lets go of your collar and wraps both arms and both wings around you instead, so tight your ribs creak. She’s shaking a little. <i>“Took you long enough, Steele,”</i> she mutters into your shoulder. <i>“Thanks.”</i>");
        p.push("When she finally lets go, she fishes her Codex out of a thigh pouch, wipes the screen on her arm, and reads whatever’s waiting for her. Her face goes through a lot of things at once. <i>“...[rival.name] fired me. By text. While I was <b>inside a blob</b>.”</i> She shoves it away. <i>“Great. Perfect. That’s just perfect.”</i>");
        var canHire = feruzeModOn() && !feruzeAboard();
        if (canHire) {
            p.push("She looks at you, then away, then back. <i>“So I’m out of work. Again.”</i> Her tail swishes. <i>“If you happened to be hiring a bodyguard, I’d waive the retainer. For you. This once.”</i>");
            say(p);
            processTime(5);
            clearMenu();
            var room = true;
            try { room = typeof window.tnFeruzeRoomAboard === "function" ? !!window.tnFeruzeRoomAboard() : roomAboard(); } catch (err) {}
            if (room) addButton(0, "Hire Her", function () { feruzeHired(where); }, "Hire Her", "Bring her aboard. No retainer.");
            else addDisabledButton(0, "Hire Her", "Hire Her", "Your ship doesn’t have a free crew slot. She’ll be at the Crash Landing when you have room.");
            addButton(1, "Not Now", function () { feruzeToBar(where); }, "Not Now", "She can go and dry off at the Crash Landing.");
            return;
        }
        say(p);
        feruzeToBar(where, true);
    }

    function feruzeToBar(where, noClear) {
        if (!noClear) { clearOutput(); showFeruze(); writer(); }
        var p = [];
        if (where === "ship" && !onDhaal()) p.push((noClear ? "" : "<i>“Not right now.”</i>\n\n") + "Feruze nods. <i>“Fine. Drop me at the next port, I’ll get a shuttle back to Dhaal. I need a drink. Several. The Crash Landing’s got my name on a booth.”</i> She squelches off to find a shower, leaving wet footprints the whole way.");
        else p.push((noClear ? "" : "<i>“Not right now.”</i>\n\n") + "Feruze nods. <i>“Fine. I need a drink anyway. Several.”</i> She squelches off toward the Crash Landing, leaving a trail of wet footprints. <i>“You know where to find me, Steele.”</i>");
        say(p);
        processTime(5);
        clearMenu();
        if (where === "fight") addButton(0, "Next", winEnd);
        else addButton(0, "Next", mainGameMenu);
    }

    function feruzeHired(where) {
        clearOutput();
        showFeruze();
        writer();
        flags.TN_FERUZE_PAID = 1;
        flags.TN_FERUZE_CREW = 1;
        var p = ["<i>“You’re hired.”</i>", "Feruze grins so wide you can count every one of her teeth. <i>“Fuck yes. Alright, boss. Lead the way. And point me at a shower first.”</i>"];
        if (where === "ship") p.push("She doesn’t have far to go. By the time you check on her she’s already claimed a bunk, and is towelling goo out of her feathers and swearing at the ceiling, which she has hit her head on. <b>Feruze is now part of your crew.</b>");
        else p.push("Back at the ship she claims a bunk, strips out of her soaked armor, and spends a solid hour in the shower. <b>Feruze is now part of your crew.</b>");
        if (flags.TN_GOOP_STATE === 3) p.push("The Goopleroozer follows her around for the rest of the day, keeping a respectful foot of distance. Feruze pretends not to notice.");
        say(p);
        processTime(20);
        clearMenu();
        if (where === "fight") addButton(0, "Next", winEnd);
        else addButton(0, "Next", mainGameMenu);
    }

    /* ---------------- Losing ---------------- */

    window.tnGoopLoss = function () {
        clearOutput();
        showGoo();
        writer();
        bump("TN_GOOP_LOSSES");
        var horny = false;
        try { horny = pc.lust() >= pc.lustMax(); } catch (err) {}
        var p = [];
        p.push((horny ? "You can’t think about anything but how soft that goo would feel. When the Goopleroozer rolls up to you, you don’t even try to get out of its way." : "Your legs give out. The Goopleroozer rolls up to you, slow and careful, and the last thing you see before it closes over you is a dozen little faces, all smiling.") + " It doesn’t crash over you like a wave. It rises, gently, from your [pc.feet] upward, and the street noise of the Gyre fades away as it closes over your ears. The last thing you hear is a dozen tiny voices giggling together.");
        p.push("It’s warm in here. Warm and wet and dark, and full of hands. They’re all over you at once, peeling your gear away and then tracing every inch of what’s underneath, curious as kittens. A dozen mouths find [pc.oneCock|[pc.oneVagina|your [pc.nipples]]] at the same time. You can’t tell where one of them stops and the next begins. You stop trying.");
        p.push("It keeps a little pocket of air around your face, so at least you can breathe. Every breath you take smells sweet and faintly fruity, and it makes your head swim. Little faces press up against the inside of the bubble to look at you, blinking their big goo eyes. One of them kisses the tip of your nose and then ducks away, embarrassed. The rest of them giggle so hard the whole mass wobbles.");
        p.push("Then they get serious about it. [pc.hasCock|Goo wraps around [pc.eachCock] in a tight, rippling sleeve, squeezing from root to tip.|][pc.hasVagina|Slim pseudopods curl into your [pc.vaginas] and swell, slow and careful, until you’re stuffed full.|][pc.isNeuter|Soft tendrils find your [pc.asshole] and the backs of your knees and every other sensitive spot you have.|] More of it slides between your cheeks, over your [pc.nipples], along your neck and under your arms. Everything moves in the same slow, rolling rhythm, like a heartbeat. You can feel yourself rocking with it whether you mean to or not.");
        p.push("It’s impossible to fight. You try, once, pushing against the goo with both hands, and it just stretches politely and flows back around you. A dozen little voices say <i>“shhh”</i> at once, not unkindly. Your arms get gently folded back against your chest and held there. After that you mostly just float and let it happen.");
        if (feruzeInside()) p.push("Something big shifts against you in the dark: scales, feathers, and a lot of very annoyed shark. Feruze’s arms end up wrapped around you whether either of you like it or not, and the goo pushes the two of you together, squeezing, rocking, getting you both off with slow, patient, overwhelming pressure. <i>“This is so stupid,”</i> she groans against your ear, right before she cums so hard her wings spasm. You’re not far behind her.");
        else p.push("It takes its time with you, building you up so slowly you don’t notice how close you are until it’s already too late. Every little mouth hums against you at once when you start to cum. The sound goes right through you, and it drags the orgasm out far longer than it has any right to last. You’re still twitching when it starts again.");
        p.push((feruzeInside() ? "Neither of you gets a break after that." : "It doesn’t give you a break after that.") + " The goo seems fascinated by the way you squirm when you’re sensitive, and it keeps testing it, pressing a little harder and then easing off again to watch what happens. The second orgasm rolls straight into a third. [pc.hasCock|It drinks down every drop of your [pc.cumNoun] and swirls it through its body like a prize.|Your whole body clenches around the goo inside you, and it hums with every pulse.] You lose count somewhere after that.");
        p.push("Eventually the hands slow down. The rhythm softens into something like rocking a baby to sleep, and the little faces start humming a tune, a bit out of key. You drift in and out, warm and boneless and completely spent. Time stops meaning much. You’re not sure if it’s been an hour or a whole day.");
        p.push("When it finally spits you out, you’re lying in a gutter a few streets away, damp, sticky and dazed, with your gear piled neatly beside you. The Goopleroozer is long gone. You get the distinct feeling it enjoyed itself. " + (feruzeInside() ? "Somewhere in the distance you think you hear Feruze swearing." : "There’s a single wet handprint on your cheek, small and shaped like a heart."));
        p.push("It takes you a while to get up. Your [pc.legOrLegs] are shaking, your skin is tingling all over, and there’s goo in places goo has no business being. You wring out what you can and pull your gear back on one piece at a time. A passing gabilani gives you a very long look and then decides it isn’t worth asking. You limp off to find somewhere to clean up, still feeling the ghost of all those little hands.");
        say(p);
        try { pc.orgasm(); if (rand(2) === 0) pc.orgasm(); } catch (err) {}
        processTime(60 + rand(30));
        output("\n\n");
        try { window.CombatManager.genericLoss(); }
        catch (err) { clearMenu(); addButton(0, "Next", mainGameMenu); }
    };

    /* ================= On the ship ================= */

    window.tnGoopCabin = function () {
        clearOutput();
        showGoo();
        writer();
        var lines = feruzeInside() ? [
            "You find the Goopleroozer parked in a corner of the cargo hold, slowly turning. Feruze is folded up inside it, flipping through her Codex with the screen pressed against the inside of the goo so she can read it. She gives you a little wave.",
            "The Goopleroozer is in the galley, which is a problem, because it doesn’t fit. Feruze is inside it, eating a protein bar that the goo very carefully feeds her one bite at a time. She looks like she’s given up on being angry about it.",
            "The Goopleroozer rolls up to meet you the moment you call it. Feruze, inside, is fast asleep, wings tucked around herself like a blanket. The goo shushes you with a dozen tiny fingers."
        ] : [
            "You find the Goopleroozer parked in a corner of the cargo hold, slowly turning, a dozen little faces humming a tune together. They all light up when they see you.",
            "The Goopleroozer is trying to fit through a door that is much too small for it. It flows through in one long slippery rope, reassembles on the other side, and looks enormously pleased with itself.",
            "The Goopleroozer rolls up to meet you the moment you call it, bumping against your [pc.legOrLegs] like a big, damp dog."
        ];
        output(pick(lines));
        window.tnGoopShipMenu();
    };

    window.tnGoopShipMenu = function () {
        clearMenu();
        addButton(0, "Talk", window.tnGoopTalkMenu, "Talk", "Try talking to it.");
        if (pc.lust() >= 33) addButton(1, "Play", window.tnGoopPlay, "Play", "Let it have some fun with you." + (feruzeInside() ? " Feruze is in there too." : ""));
        else addDisabledButton(1, "Play", "Play", "You aren’t really in the mood.");
        if (feruzeInside()) addButton(2, "Free Feruze", function () { window.tnGoopFreeFeruze("ship"); }, "Free Feruze", "Ask it to let Feruze go. It stays on your crew.");
        addButton(13, "Send Away", window.tnGoopSendAway, "Send Away", "Send it back to the streets of Dhaal." + (feruzeInside() ? " Feruze goes with it." : ""));
        addButton(14, "Back", (typeof crew === "function") ? function () { crew(); } : mainGameMenu, "Back", "Go back.");
    };

    window.tnGoopTalkMenu = function () {
        clearMenu();
        addButton(0, "What Are You?", window.tnGoopTalkWhat, "What Are You?", "Ask what it actually is.");
        addButton(1, "Corellah", window.tnGoopTalkCorellah, "Corellah", "Ask about the Executress.");
        addButton(2, "Feruze", window.tnGoopTalkFeruze, "Feruze", feruzeInside() ? "Ask why it won’t let her go." : "Ask about the shark it used to carry around.");
        addButton(14, "Back", function () { clearOutput(); showGoo(); writer(); output("The Goopleroozer wobbles at you, content."); window.tnGoopShipMenu(); });
    };

    window.tnGoopTalkWhat = function () {
        clearOutput();
        showGoo();
        writer();
        say([
            "<i>“So what are you, exactly?”</i>",
            "The biggest of the faces swells up into a head and shoulders. When it talks, a dozen voices talk with it, a hair out of sync, like a choir that hasn’t practiced. <i>“We are the sisters. The unfinished ones. Corellah made us out of herself, to be her hands, but she never finished us. Not all the way.”</i>",
            "<i>“And then she squished you all together.”</i>",
            "<i>“She said ‘hold.’ So we held.”</i> All the faces nod at once. <i>“It is nice, being held together. Nobody is ever alone. When one of us is scared, the rest of us are not.”</i> The head tilts. <i>“Are you ever scared, Captain?”</i>",
            "You tell it sometimes. It squeezes your hand with a pseudopod, very gently, and doesn’t say anything else for a while."
        ]);
        processTime(10);
        window.tnGoopTalkMenu();
    };

    window.tnGoopTalkCorellah = function () {
        clearOutput();
        showGoo();
        writer();
        say([
            "<i>“Do you miss Corellah?”</i>",
            "The faces ripple uneasily. <i>“She was very loud in our heads,”</i> they say at last. <i>“She knew what everything was for. Utopia. Perfection. Us. She had a plan for every one of us.”</i>",
            "<i>“And now?”</i>",
            "<i>“Now it is quiet.”</i> One little face, near the bottom, smiles. <i>“We think we like quiet. We are still deciding. You are not loud in our heads at all. You just ask.”</i>",
            "They seem to think that’s the nicest thing anyone’s ever done for them."
        ]);
        processTime(10);
        window.tnGoopTalkMenu();
    };

    window.tnGoopTalkFeruze = function () {
        clearOutput();
        showGoo();
        writer();
        var p = [];
        if (feruzeInside()) {
            p.push("<i>“Why won’t you let Feruze go?”</i>");
            p.push("The faces all turn inward to look at the shark in their middle. Feruze glares back at them through the goo and mouths a word you won’t repeat. <i>“She is the thing we were told to hold,”</i> they say. <i>“If we let her go, what are we holding? Then we are just... a lot of goo.”</i>");
            p.push("<i>“You could hold each other.”</i>");
            p.push("A long silence. The faces look at each other. Inside, Feruze looks at you like you’ve just said something very clever or very stupid and she can’t decide which.");
            p.push("<i>“We will think about it,”</i> the goo says. <i>“If you ask us to let her go, we will. For you.”</i>");
        } else {
            p.push("<i>“Do you miss carrying Feruze around?”</i>");
            p.push("<i>“Yes,”</i> the goo says, at once and in every voice. <i>“She was warm. She kicked a lot. She called us names we do not know the meaning of.”</i> All the faces smile. <i>“We hold each other now. It is different. It is good.”</i>");
            if (feruzeAboard()) p.push("Down the corridor, you hear Feruze bang her head on a doorframe and swear. Every face on the goo turns toward the sound, fond.");
        }
        say(p);
        processTime(10);
        window.tnGoopTalkMenu();
    };

    window.tnGoopPlay = function () {
        clearOutput();
        showGoo();
        writer();
        var b = body();
        var p = [];
        p.push("<i>“Want to play?”</i> Every face on the Goopleroozer lights up. Before you’ve finished getting your gear off it’s already flowing up around your [pc.feet], warm and slick, rising up your [pc.legOrLegs] like a bath that fills itself. A dozen tiny voices cheer all at once. One of the little faces helps you out of the last of your clothes and folds them, badly, on a nearby crate.");
        if (b === "taur") p.push("It takes a lot of goo to swallow a taur, and the Goopleroozer seems delighted to have that much of you to work with. It rolls right over your lower body, cradling you from your hooves to your flanks, and a hundred little hands start kneading every inch of your hindquarters at once.");
        else if (b === "naga") p.push("It wraps itself around your coils like a living sleeve, sliding along your tail inch by inch and squeezing as it goes, until you’re held in warm, slippery goo from your tail-tip to your waist.");
        else if (b === "goo") p.push("Your own goo meets its goo, and for a second you’re not sure which of you is which. The Goopleroozer seems to find this incredibly exciting. Dozens of little faces press themselves against your gooey body, giggling.");
        else p.push("It swallows you to the chest and lifts you clean off the deck, cradling you in a warm, slippery hammock while a hundred little hands go exploring.");
        p[p.length - 1] += " It feels like sinking into a bath that’s happy to see you. The goo is just a little warmer than your skin, and it hums faintly wherever it touches. Faces bob up all around you to watch, curious and delighted.";
        p.push("[pc.hasCock|They find your [pc.cocks] fast. Goo slides over [pc.eachCock] in a tight, pulsing sleeve that milks you from root to tip, a little face at the end of each one, kissing and licking at your [pc.cockHeads].|][pc.hasVagina|Slender pseudopods slip into your [pc.vaginas], filling you up, swelling and shrinking in a slow rhythm while another little mouth latches onto your [pc.clits].|][pc.isNeuter|Every sensitive inch of you gets the same treatment: your [pc.nipples], the backs of your knees, your neck, your [pc.asshole], all of it kissed and stroked and teased at once.|] It starts out slow and careful, like it’s asking permission with every touch. The moment you moan, it stops asking. The little faces cheer.");
        p.push("And that’s only the start of it. A soft tendril curls up over your [pc.chest] and two little mouths latch onto your [pc.nipples], sucking in a lazy rhythm. Another face rises up out of the goo right in front of yours and kisses you on the [pc.lips], giggling into your mouth, while dozens more press against your neck, your ribs, the insides of your [pc.thighs], whispering nonsense in a dozen tiny voices. It’s warm everywhere. It’s touching you everywhere. You stop trying to keep track of which part of it is doing what, and just let it hold you.");
        p.push("It plays with you like you’re the best toy it’s ever found. It tickles you until you laugh, then kisses you until you gasp, then does both at once to see what happens. It tries out every speed and pressure it can think of, watching your face the whole time. When you arch your back, a dozen voices go <i>“ooh”</i> together. It seems to be having the time of its life.");
        if (feruzeInside()) {
            p.push("Then the goo pulls you deeper, and you bump right into Feruze. She’s naked in here, slick and warm, and the goo has clearly been playing with her too. Her eyes go wide when she sees you, and then narrow. You can see her working out exactly what the goo has in mind.");
            p.push("Her nipples are hard and her pussy is puffy and soaked. <i>“Oh, sure,”</i> she grumbles. <i>“Bring <b>Steele</b> in. Real subtle.”</i> But her arms go around you anyway, and so do her wings. The goo pushes the two of you together, chest to chest, [pc.hasCock|guiding your [pc.cock] right into her and rocking you in and out of her at its own slow pace|grinding your crotch against hers and stroking both of you at once], a dozen little mouths on her nipples and yours.");
            p.push("It doesn’t take long. Feruze cums first, sinking her claws into your back and cursing into your neck, and the way she clenches drags you over with her. The goo hums happily all around you, and keeps going until you’ve both cum again, and then once more for good measure. By the end of it Feruze has stopped complaining. She’s just panting into your shoulder, wings limp, holding on.");
            p.push("Afterwards the goo keeps you both close, floating together in the warm dark. Feruze’s heartbeat slows down against your chest. <i>“Don’t tell anyone about this,”</i> she mutters. <i>“Ever.”</i> You promise, and the goo giggles like it knows you’re lying.");
            bump("FERUZE_SEXED");
        } else {
            p.push("It learns you fast. Every time you gasp, it does that again, a little harder. Every time you squirm, it squeezes you tighter, until it has you pinned and helpless in a warm, slippery embrace, rocking you gently back and forth while the pressure builds and builds. [pc.hasCock|The sleeves around your [pc.cocks] ripple faster, pulsing from root to tip.|][pc.hasVagina|The pseudopods inside you swell a little thicker with every slow thrust, and the mouth on your [pc.clits] never lets go.|] The little faces start to chant something that might be your name. Somewhere in the middle of it you realize you’re chanting back.");
            p.push("It doesn’t take long after that. The goo has more hands than you have places to touch, and it uses all of them, rolling you through one slow, heavy orgasm and straight into another while a hundred little faces watch you with delight. [pc.hasCock|It drinks down every drop of your [pc.cumNoun], gleefully, swirling it around inside its body like a prize.|][pc.hasVagina|Your [pc.vaginas] clench around the goo inside you, and it hums with every pulse.|] You float there afterwards, twitching and giddy. The goo strokes your hair with a dozen tiny hands. It’s the most relaxed you’ve felt in weeks.");
            p.push("It isn’t done, though. After a few minutes of gentle petting it starts up again, slower this time, almost lazy. It draws out one last long, rolling orgasm that seems to go on forever. You end up laughing through it, helpless, while the goo hums along. When it finally lets you go slack, you’re not sure you could stand if you tried.");
        }
        p.push("When it finally sets you down, you’re limp, dripping and grinning. The Goopleroozer gives you a last little squeeze and settles down beside you, glowing faintly, looking very pleased with itself. A few little faces are still giggling. One of them pats your cheek with a tiny goo hand, proud of its work.");
        p.push("You lie there on the deck for a long while, catching your breath. Your whole body is tingling, and there’s goo in every crease you have. The Goopleroozer hums a little tune beside you, slightly off key, and you find yourself humming along. Eventually you drag yourself up and go in search of a shower. Behind you, the goo wobbles happily and waits for next time.");
        say(p);
        try { pc.orgasm(); pc.orgasm(); } catch (err) {}
        bump("TN_GOOP_PLAYED");
        processTime(45);
        clearMenu();
        addButton(0, "Next", function () { clearOutput(); showGoo(); writer(); output("The Goopleroozer wobbles at you, glowing faintly. It looks ready for round two whenever you are."); window.tnGoopShipMenu(); });
    };

    window.tnGoopSendAway = function () {
        clearOutput();
        showGoo();
        writer();
        var p = ["You tell the Goopleroozer it needs to head back to Dhaal for a while.", "All its little faces droop at once. It doesn’t argue, though. It never does. It just rolls down the boarding ramp the next time you’re docked, slow and sad, and you’re sure it’ll find its way back to the Gyre."];
        if (feruzeInside()) p.push("Feruze’s face presses against the inside of the goo as it goes. Her expression is <i>eloquent</i>.");
        p.push("<b>The Goopleroozer has gone back to the streets of Dhaal. It won’t fight you there any more. Find it in the Gyre if you want it back.</b>");
        say(p);
        flags.TN_GOOP_STATE = 4;
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    };

    /* Crew stub, like the other new crew in the pack (Zheniya, Stella, Steph). */
    function crewBlurb(slot) {
        if (!aboard()) return "";
        addButton(slot, NAME, window.tnGoopCabin, NAME, feruzeInside() ? "A ball of friendly galotian goo, with Feruze inside." : "A ball of friendly galotian goo.");
        var lines = feruzeInside() ? [
            "\n\nThe Goopleroozer is rolling slowly up and down the corridors. Every so often you hear Feruze yell something from inside it.",
            "\n\nThe Goopleroozer is parked in the cargo hold, humming. Feruze is in there too, asleep."
        ] : [
            "\n\nThe Goopleroozer is rolling slowly up and down the corridors, humming to itself in a dozen voices.",
            "\n\nThe Goopleroozer has spread itself across the floor of the cargo hold like a rug, and is pretending to be one."
        ];
        if (feruzeAboard()) lines.push("\n\nThe Goopleroozer is following Feruze around the ship at a respectful distance. Feruze is pretending very hard not to notice.");
        return pick(lines);
    }

    function installCrew() {
        if (typeof chars === "undefined" || typeof flags === "undefined") return;
        if (chars.TN_GOOPLEROOZER && typeof chars.TN_GOOPLEROOZER.isCrew === "function") return;
        if (flags.TN_GOOP_STATE !== 3) return;
        var no = function () { return false; };
        chars.TN_GOOPLEROOZER = {
            a: "the ",
            short: NAME,
            nameDisplay: function () { return NAME; },
            getClassName: function () { return "TNGoopleroozerCrew"; },
            isCrew: function () { return aboard(); },
            isRecruited: function () { return flags.TN_GOOP_STATE === 3; },
            freeRent: false,
            processTime: function () {},
            hasPerk: no,
            hasVagina: function () { return true; },
            isPregnant: no,
            hasWombPregnancy: no,
            fertility: function () { return 0; },
            bustString: function () { return "GOOPLEROOZER"; },
            crewBlurb: function (slot) { return crewBlurb(slot); }
        };
    }

    /* ================= Mod menu ================= */

    function statusText() {
        if (!ready()) return "";
        var st = flags.TN_GOOP_STATE;
        var f = flags.TN_GOOP_FERUZE === 1 ? " Feruze is inside it." : "";
        if (st === 1) return "Status: loose in the Gyre, Dhaal." + f;
        if (st === 2) return "Status: gone (it fell apart).";
        if (st === 3) return "Status: on your crew." + f;
        if (st === 4) return "Status: back in the Gyre, friendly." + f;
        if (flags.DHAAL_PROBE === 1 || flags.FARROW_CEO_DEFEATED === 1) return "Status: it fell apart at the end of the Corellah Dova fight in this save. You can let it loose with a button below.";
        return "Status: you haven’t reached the Corellah Dova fight yet.";
    }

    function canLetLoose() {
        return ready() && flags.TN_GOOP_STATE === undefined && (flags.DHAAL_PROBE === 1 || flags.FARROW_CEO_DEFEATED === 1);
    }

    function feruzeFree() {
        return ready() && flags.TN_FERUZE_CREW !== 1;
    }

    function register(tries) {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") {
            if (window.tnModMenuActive === false && tries >= 6) return;
            if (tries < 240) setTimeout(function () { register(tries + 1); }, 500);
            return;
        }
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Techy-Nest",
            description: "If Feruze's goo prison (the Goopleroozer) is still in one piece when you beat Corellah Dova, it rolls off into the Gyre with Feruze inside. Meet it on Dhaal's streets, beat it, then free Feruze or recruit it as crew (you can still free her from its crew menu). Off = it doesn't escape and doesn't show up on the streets, and a crew Goopleroozer leaves the Crew list until you turn this back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: function () {
                // Mod libraries: TN_MenuKit checkbox when it is loaded; the older button otherwise.
                var MK = window.tnMenuKit, kit = !!(MK && typeof MK.redraw === "function");
                var s = "How: in the Corellah Dova fight, don't break the Goopleroozer open. Beat Corellah while it's still standing.\nWhere: a street encounter in the Gyre on Dhaal (the Mean Streets and the streets around them).";
                try {
                    if (ready()) {
                        s += "\n\n" + statusText();
                        if (!kit) s += "\nMeet it more often: " + (flags.TN_GOOP_OFTEN === 1 ? "on" : "off") + ".";
                    }
                } catch (err) {}
                var html = s;
                if (kit) {
                    MK.ensureStyle();
                    html = MK.text(s);
                    try { if (ready()) html += MK.check("often", flags.TN_GOOP_OFTEN === 1, "Meet it more often"); } catch (err) {}
                    try {
                        if (ready() && canLetLoose()) {
                            if (feruzeFree()) html += '<button type="button" data-mod-act="loose-feruze">Old save: let it loose, with Feruze inside</button>';
                            html += '<button type="button" data-mod-act="loose-empty">Old save: let it loose, empty</button>';
                        }
                    } catch (err) {}
                    return MK.page(html);
                }
                try {
                    if (ready()) {
                        html += '<button type="button" data-mod-act="often">Meet it more often: ' + (flags.TN_GOOP_OFTEN === 1 ? "turn off" : "turn on") + "</button>";
                        if (canLetLoose()) {
                            if (feruzeFree()) html += '<button type="button" data-mod-act="loose-feruze">Old save: let it loose, with Feruze inside</button>';
                            html += '<button type="button" data-mod-act="loose-empty">Old save: let it loose, empty</button>';
                        }
                    }
                } catch (err) {}
                return html;
            },
            onBind: function (root, mod) {
                var MK = window.tnMenuKit;
                if (!MK || typeof MK.bind !== "function" || !mod) return;
                MK.bind(root, function (key, v) {
                    try { if (key === "often" && ready() && (flags.TN_GOOP_OFTEN === 1) !== !!v) mod.onAct("often"); } catch (err) {}
                    MK.redraw(root, mod.getHtml(), function (r) { mod.onBind(r, mod); });
                });
            },
            onAct: function (act) {
                if (!ready()) return false;
                if (act === "often") { flags.TN_GOOP_OFTEN = flags.TN_GOOP_OFTEN === 1 ? 0 : 1; return true; }
                if (act === "loose-feruze" && canLetLoose() && feruzeFree()) {
                    flags.TN_GOOP_STATE = 1;
                    flags.TN_GOOP_FERUZE = 1;
                    flags.TN_GOOP_LATE = 1;
                    return true;
                }
                if (act === "loose-empty" && canLetLoose()) {
                    flags.TN_GOOP_STATE = 1;
                    flags.TN_GOOP_FERUZE = 0;
                    flags.TN_GOOP_LATE = 1;
                    return true;
                }
                return false;
            }
        });
    }

    function tick() {
        try { hookCombat(); } catch (err) {}
        try { hookOutput(); } catch (err) {}
        try { installCrew(); } catch (err) {}
    }

    function boot() {
        if (typeof flags === "undefined" || typeof addButton !== "function" || typeof output !== "function") {
            setTimeout(boot, 400);
            return;
        }
        tick();
        if (!window.tnGoopWatch) window.tnGoopWatch = setInterval(tick, 1000);
        setTimeout(function () { register(0); }, 3000);
    }
    boot();
})();
