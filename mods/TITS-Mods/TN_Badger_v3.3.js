/* TN Badger for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   A transformative that Jade sells on Tavros. It turns Steele into a badger, using the
   game's own badger parts (the same ones Dr. Badger's ray uses): grizzled silver-gray fur
   with white stripes, a black-and-white badger muzzle, round badger ears, clawed badger
   arms, plantigrade badger legs and a short, fluffy badger tail.

   - Where: Jade's shop on Tavros sells "Badger Jerky" (a food item), 1,500 credits a stick.
   - Eat it from your inventory. Like the game's Amber Seed, one stick of Badger Jerky makes 1 to 4
     changes, picked at random from what's left for you, in three stages:
       1. Thick grizzled silver-gray fur, white stripes, coarse white-streaked black hair,
          small glossy black eyes, and round badger ears.
       2. Once you have the fur: the badger muzzle (the game draws the white nose and the
          white stripe up the brow), clawed badger arms, two plantigrade badger legs (taur
          and naga bodies become two legs), and one short, fluffy badger tail.
       3. Once you have the badger muzzle: the Badger's Grit perk, and it sheds horns,
          antennae, gills and (unless you switch it off in the settings) wings.
     It never touches cocks, pussies, breasts or size. The game has no badger genitals.
   - Race: the game already has a badger race. With the full look (fur, badger face, ears,
     arms, legs and tail) the game calls you a "badger" on its own. This mod adds nothing
     to the race list.
   - Badger Fury (needs TN_CombatHooks.mod): a special attack in combat for a Steele with
     Badger's Grit, 15 energy. Two claw swipes of physique-based kinetic damage; below half
     health, a third swipe. Each swipe can miss a quick enough foe.
   - Settings (TN Mod Settings > Badger): "Shed wings" On/Off (default On).
   - Turned off (Android switch): Jade stops selling it and the Badger Fury button hides.
     Jerky and changes stay.
   - Everything it changes is the game's own body data, so the changes stay if you remove
     this mod. Remove any Badger Jerky from your inventory before removing the mod.
   Written by Claude at TechyNest's behest.
   Console: tnBadger._eat(n), tnBadger._available(), tnBadger._stage(), tnBadger.status() */
(function () {
    "use strict";
    if (window.tnBadger) return;

    var MOD_ID = "TN_Badger";
    var NAME = "Badger";
    var ITEM_CLASS = "TnBadgerJerky";
    var SHORT = "Badger Jerky";
    var LONG = "Badger Jerky";
    var PRICE = 1500;
    var SELLER = "Jade";
    var STORE = "tnBadgerSettings";
    var PERK = "Badger's Grit";
    var PERK_DESC = "A badger’s thick hide and worse temper. In combat, Badger Fury lets you tear into a foe with your claws, harder the more hurt you are.";
    var ENERGY = 15;

    var FUR = "grizzled silver-gray";   // furColor: "grizzled silver-gray fur"
    var STRIPES = "white";              // skinAccent with pattern 1: "white stripes"
    var STRIPE_PATTERN = 1;             // GLOBAL.ACCENT_MARKINGS[1] = stripes
    var SKIN_TONE = "dark gray";
    var HAIR_COLOR = "white-streaked black";
    var EYE_COLOR = "black";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Badger] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Badger] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function G() { return window.GLOBAL || {}; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function chance(n) { return Math.floor(Math.random() * n) === 0; }
    function parse(text) { return P(function () { return typeof window.ParseText === "function" ? window.ParseText(text) : text; }, text); }
    // Calls a creature's "xxxUnlocked" check if the game has one; otherwise counts as unlocked.
    function unlocked(c, fn) {
        var args = [].slice.call(arguments, 2);
        return P(function () { return typeof c[fn] !== "function" || c[fn].apply(c, args) !== false; }, true);
    }
    function lockedLine(c, fn, dflt) {
        return P(function () { return typeof c[fn] === "function" ? c[fn]() : dflt; }, dflt) || dflt;
    }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { shedWings: true };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.shedWings === false) s.shedWings = false;
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // Body checks
    // ---------------------------------------------------------------------------
    function hasBadgerFur(c) { return c.skinType === G().SKIN_TYPE_FUR && c.furColor === FUR; }
    function hasStripes(c) {
        return P(function () { return c.hasStatusEffect("Body Markings") && c.statusEffectv1("Body Markings") === STRIPE_PATTERN && c.skinAccent === STRIPES; }, false);
    }
    function hasMuzzle(c) { return c.faceType === G().TYPE_BADGER && P(function () { return c.hasMuzzle(); }, true); }
    function stage(c) {
        if (!hasBadgerFur(c)) return 1;
        return hasMuzzle(c) ? 3 : 2;
    }

    var CHANGES = [
        // ---- Stage 1: the coat ----
        {
            id: "fur", stage: 1,
            ok: function (c) { return !hasBadgerFur(c) && !P(function () { return c.hasStatusEffect("Gel Body"); }, false); },
            open: function (c) { return unlocked(c, "skinTypeUnlocked", G().SKIN_TYPE_FUR); },
            locked: function (c) { return lockedLine(c, "skinTypeLockedMessage", "Your skin prickles, but nothing grows."); },
            run: function (c) {
                var was = c.skinType === G().SKIN_TYPE_FUR;
                var t = was
                    ? parse("Your [pc.skinFurScales] itches all over at once. It sheds in big, dusty clumps, and a new coat pushes up underneath, coarser and much denser than before.")
                    : parse("Your [pc.skinFurScales] itches like you’ve rolled in hay. Coarse hairs push up everywhere at once, thickening into a dense, wiry pelt" + (P(function () { return c.hasFeathers() || c.hasScales(); }, false) ? " that crowds the last of your [pc.skinFurScalesNounSimple] off as it comes in" : "") + ".");
                t += " Each guard hair is banded black and white, so the coat reads as a <b>grizzled silver-gray</b>, darker down your limbs and belly. It’s tough, too: brambles and teeth would have a hard time getting through it.";
                c.skinType = G().SKIN_TYPE_FUR;
                P(function () { c.clearSkinFlags(); c.addSkinFlag(G().FLAG_THICK); });
                c.furColor = FUR;
                if (unlocked(c, "skinToneUnlocked", SKIN_TONE)) c.skinTone = SKIN_TONE;
                return t + " <b>You now have thick, grizzled silver-gray fur!</b>";
            }
        },
        {
            id: "stripes", stage: 1,
            ok: function (c) { return !hasStripes(c); },
            open: function () { return true; },
            run: function (c) {
                P(function () { c.clearAccentMarkings(true); });
                c.createStatusEffect("Body Markings", STRIPE_PATTERN, 0, 0, 0);
                c.skinAccent = STRIPES;
                return parse("A cool line runs down the middle of your head and on over the back of your neck, then two more down your cheeks and along your sides. The [pc.skinFurScales] along each line pales to a clean, bright white. <b>You now have white stripes, badger-style!</b>");
            }
        },
        {
            id: "hair", stage: 1,
            ok: function (c) { return c.hairType !== G().HAIR_TYPE_REGULAR || c.hairColor !== HAIR_COLOR; },
            open: function (c) { return unlocked(c, "hairTypeUnlocked", G().HAIR_TYPE_REGULAR); },
            locked: function (c) { return lockedLine(c, "hairTypeLockedMessage", "Your scalp itches, but nothing changes."); },
            run: function (c) {
                var t = P(function () { return c.hasHair(); }, false)
                    ? parse("Your scalp prickles, and your [pc.hair] goes stiff and coarse. ")
                    : "Your bare scalp prickles, and a short, coarse crop of hair pushes up out of it. ";
                c.hairType = G().HAIR_TYPE_REGULAR;
                c.hairColor = HAIR_COLOR;
                if (c.hairLength < 2 && unlocked(c, "hairLengthUnlocked", 2)) c.hairLength = 2;
                return t + "It darkens to black, with streaks of white running back through it like the stripes on your face. <b>You now have white-streaked black hair!</b>";
            }
        },
        {
            id: "eyes", stage: 1,
            ok: function (c) { return c.eyeColor !== EYE_COLOR; },
            open: function (c) { return unlocked(c, "eyeColorUnlocked", EYE_COLOR); },
            locked: function (c) { return lockedLine(c, "eyeColorLockedMessage", "Your eyes water, but nothing changes."); },
            run: function (c) {
                c.eyeColor = EYE_COLOR;
                return "Your eyes sting, and you squeeze them shut. When you open them again, your irises have spread and darkened until your eyes are <b>small, glossy and black</b>, like two wet stones. Your eyesight is no worse, but you find yourself sniffing the air to fill in the details.";
            }
        },
        {
            id: "ears", stage: 1,
            ok: function (c) { return c.earType !== G().TYPE_BADGER; },
            open: function (c) { return unlocked(c, "earTypeUnlocked", G().TYPE_BADGER); },
            locked: function (c) { return lockedLine(c, "earTypeLockedMessage", "Your ears ring, but nothing changes."); },
            run: function (c) {
                c.earType = G().TYPE_BADGER;
                P(function () { c.clearEarFlags(); c.addEarFlag(G().FLAG_FURRED); });
                return parse("Your ears pop and shrink. They slide up the sides of your head and round off into small, neat badger ears, rimmed in white and set low and wide. They twitch at every scratch and scurry around you. <b>You now have round badger ears!</b>");
            }
        },
        // ---- Stage 2: the badger body ----
        {
            id: "face", stage: 2,
            ok: function (c) { return !hasMuzzle(c); },
            open: function (c) { return unlocked(c, "faceTypeUnlocked", G().TYPE_BADGER); },
            locked: function (c) { return lockedLine(c, "faceTypeLockedMessage", "Your face tingles, but holds its shape."); },
            run: function (c) {
                var t = parse("Your [pc.face] aches, and your nose and jaw push forward together into a short, wedge-shaped muzzle tipped with a black, leathery nose. White fur sweeps across your nose and mouth and up a wide stripe in the middle of your brow, with a broad black band running back through each eye.");
                c.faceType = G().TYPE_BADGER;
                c.faceFlags = [G().FLAG_MUZZLED];
                return t + " You look like you’d bite anything that bothered you, and you might. <b>You now have a badger’s muzzle!</b>";
            }
        },
        {
            id: "arms", stage: 2,
            ok: function (c) { return c.armType !== G().TYPE_BADGER; },
            open: function (c) { return unlocked(c, "armTypeUnlocked", G().TYPE_BADGER); },
            locked: function (c) { return lockedLine(c, "armTypeLockedMessage", "Your arms tingle, but nothing changes."); },
            run: function (c) {
                c.armType = G().TYPE_BADGER;
                c.armFlags = [G().FLAG_FURRED];
                return parse("Your forearms thicken with muscle under a coat of dark, coarse fur, and your hands broaden into strong, stubby paws. Your nails darken and lengthen into long, blunt digging claws, made for tearing into hard ground. <b>You now have clawed badger arms!</b>");
            }
        },
        {
            id: "legs", stage: 2,
            ok: function (c) { return c.legType !== G().TYPE_BADGER || c.legCount !== 2; },
            open: function (c) { return unlocked(c, "legTypeUnlocked", G().TYPE_BADGER) && unlocked(c, "legCountUnlocked", 2); },
            locked: function (c) { return lockedLine(c, "legTypeLockedMessage", "Your legs tingle, but nothing changes."); },
            run: function (c) {
                var reshape = c.legCount !== 2 ? " Your lower body pulls in and splits until you stand on just two legs." : "";
                c.legType = G().TYPE_BADGER;
                c.legCount = 2;
                c.genitalSpot = 0;
                c.legFlags = [G().FLAG_PLANTIGRADE, G().FLAG_FURRED, G().FLAG_PAWS];
                return parse("A deep ache settles in your [pc.legs], and you sit down hard." + reshape + " Your legs shorten and thicken, wrapped in dark fur, and your feet spread into broad, flat-footed paws with heavy claws at the toes. You stand lower and steadier than before, hard to knock over. <b>You now have plantigrade badger legs!</b>");
            }
        },
        {
            id: "tail", stage: 2,
            ok: function (c) { return c.tailType !== G().TYPE_BADGER || c.tailCount !== 1; },
            open: function (c) { return unlocked(c, "tailTypeUnlocked", G().TYPE_BADGER) && unlocked(c, "tailCountUnlocked", 1); },
            locked: function (c) { return lockedLine(c, "tailTypeLockedMessage", "Your tailbone twitches, but nothing changes."); },
            run: function (c) {
                var had = P(function () { return c.hasTail(); }, false);
                var t = had
                    ? parse("Your [pc.tails] " + (c.tailCount > 1 ? "draw together and shrink" : "shrinks") + " down and down, until all that’s left is a short, bristly stub.")
                    : "Your tailbone itches, and a short, bristly stub of a tail pushes out above your backside.";
                c.shiftTail(G().TYPE_BADGER, 1);
                return t + " It fluffs out into a stubby tuft of grizzled fur that flicks when you’re annoyed. <b>You now have a short, fluffy badger tail!</b>";
            }
        },
        // ---- Stage 3: Badger's Grit, and shedding ----
        {
            id: "grit", stage: 3,
            ok: function (c) { return !P(function () { return c.hasPerk(PERK); }, false); },
            open: function () { return true; },
            run: function (c) {
                c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC);
                return "A hot, prickly stubbornness settles in your chest and stays there. You flex your claws and feel your hide bunch up thick over your shoulders, and the thought of backing down from anything seems faintly ridiculous. Let them come. (<b>Perk Gained: Badger’s Grit</b> - " + PERK_DESC + ")";
            }
        },
        {
            id: "noWings", stage: 3,
            ok: function (c) { return settings.shedWings && c.wingCount > 0; },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your [pc.wings] go limp and heavy against your back. They shrivel and drop away, one after another, and the thick fur on your shoulders closes over where they were. <b>You no longer have wings.</b>");
                c.shiftWings(0, 0);
                return t;
            }
        },
        {
            id: "noHorns", stage: 3,
            ok: function (c) { return P(function () { return c.hasHorns(); }, false); },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your scalp throbs around your [pc.horns]. They loosen, crumble and fall away, and your coarse hair closes over where they were. <b>You no longer have horns.</b>");
                c.removeHorns();
                return t;
            }
        },
        {
            id: "noAntennae", stage: 3,
            ok: function (c) { return c.antennae > 0; },
            open: function () { return true; },
            run: function (c) {
                c.removeAntennae();
                return "Your antennae droop, curl up and drop away into your hair. <b>You no longer have antennae.</b>";
            }
        },
        {
            id: "noGills", stage: 3,
            ok: function (c) { return !!c.gills; },
            open: function () { return true; },
            run: function (c) {
                c.gills = false;
                return "The sides of your neck tighten, and your gills seal over under thick fur. <b>You no longer have gills.</b>";
            }
        }
    ];
    function available(c) {
        var st = stage(c), open = [], locked = [];
        CHANGES.forEach(function (ch) {
            if (ch.stage > st || !P(function () { return ch.ok(c); }, false)) return;
            if (P(function () { return ch.open(c); }, false)) open.push(ch);
            else locked.push(ch);
        });
        return { open: open, locked: locked };
    }
    // Amber Seed's count: one change, then a 1 in 2, 1 in 3 and 1 in 4 chance of one more each.
    function changeCount() { return 1 + (chance(2) ? 1 : 0) + (chance(3) ? 1 : 0) + (chance(4) ? 1 : 0); }

    function eat(c, count) {
        var parts = [];
        parts.push("You tear the wrapper off a stick of Badger Jerky and bite down. It’s tough, smoky and salty, with a sticky glaze of honey and a peppery kick, and you have to really gnaw at it. By the last chewy mouthful, a stubborn warmth is spreading out from your belly.");
        var n = count || changeCount(), done = 0, lockedText = "";
        while (done < n) {
            var av = available(c);
            if (!av.open.length) {
                if (av.locked.length && !lockedText) lockedText = P(function () { return parse(av.locked[0].locked(c)); }, "");
                break;
            }
            var ch = pick(av.open);
            var t = "";
            try { t = ch.run(c); } catch (err) { dbg("change " + ch.id + " failed: " + (err && err.message || err)); }
            if (t) parts.push(t);
            done++;
            dbg("change: " + ch.id);
        }
        if (!done) {
            if (lockedText) parts.push(lockedText);
            else parts.push("The warmth settles into a grumpy, contented heaviness, and nothing else happens. You’re already as much of a badger as the jerky can make you.");
        }
        P(function () { c.changeLust(3 + done * 2); });
        if (done) P(function () { c._cachedRace = null; });
        return parts.join("\n\n");
    }

    // ---------------------------------------------------------------------------
    // The item
    // ---------------------------------------------------------------------------
    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-badger-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    function mod(req, id) { return P(function () { return req(id); }, null); }
    function itemParts() {
        var req = gameRequire();
        var reg = window.Serialization || P(function () { return mod(req, 54014).yq; }, null);
        var classes = P(function () { return reg.RegisteredClasses; }, null);
        var Base = P(function () { return mod(req, 95164).Jo; }, null);
        if (typeof Base !== "function" && classes) {
            ["AmberSeed", "Sterilex", "Cerespirin", "Kirkite"].some(function (n) {
                var C = classes[n];
                if (typeof C !== "function") return false;
                Base = Object.getPrototypeOf(C);
                return typeof Base === "function";
            });
        }
        return {
            Base: typeof Base === "function" ? Base : null,
            reg: reg,
            names: P(function () { return mod(req, 18366).g; }, null),
            text: P(function () { return mod(req, 69289).m; }, null)
        };
    }
    function itemClass() { return window.TnBadgerItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnBadgerItem) return window.TnBadgerItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Badger item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnBadgerItem || null;
    }
    var TOOLTIP = "A long, dark stick of jerky in a crinkly paper wrapper, smoked hard and glazed with honey and cracked pepper. The wrapper shows a snarling, striped badger face and reads <i>“BADGER JERKY: chew on this.”</i>\n\nThe small print promises fur, claws and a striped muzzle a few sticks at a time, and, further down, <i>“Persistent users may lose wings, horns and other non-badger features. May cause stubbornness, grumpiness and a sudden urge to dig.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnBadgerItem = existing; return; }
        class TnBadgerJerky extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.FOOD;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a stick of Badger Jerky";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.targetsSelf = true;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returns false: the game takes one stick and puts up its own Next button.
            useFunction(target) {
                var c = target || window.pc;
                window.clearOutput();
                P(function () { window.clearBust(); });
                if (!c || P(function () { return c.getClassName(); }, "") !== "PlayerCharacter") {
                    window.output("The Badger Jerky is meant for you. Better keep it for yourself.");
                    return false;
                }
                window.output(eat(c));
                return false;
            }
        }
        Object.defineProperty(TnBadgerJerky, "name", { value: ITEM_CLASS });
        new TnBadgerJerky();
        if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnBadgerJerky);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnBadgerJerky;
        window.TnBadgerItem = TnBadgerJerky;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Jade's shop
    // ---------------------------------------------------------------------------
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function isSeller(keeper) {
        if (!keeper) return false;
        return P(function () { return keeper.getClassName(); }, "") === SELLER;
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnBadger")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnBadger = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnBadger")) hookShop(); }, 5000);

    // ---------------------------------------------------------------------------
    // Badger Fury (needs TN_CombatHooks.mod)
    // ---------------------------------------------------------------------------
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, P(function () { return c.short; }, "your foe")); }
    function damageCollection(values) {
        var TC = window.TnTypeCollection;
        if (!TC && window.pc && typeof window.pc.getHPResistances === "function") TC = window.pc.getHPResistances().constructor;
        return new TC(values);
    }
    function variance(n) { return Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3))); }
    function roll(n) { return typeof window.rand === "function" ? window.rand(n) : Math.floor(Math.random() * n); }
    function hurt(c) { return P(function () { return c.HP() < c.HPMax() / 2; }, false); }
    function swipeLands(attacker, target) {
        return attacker.physique() / 2 + roll(20) + 1 >= P(function () { return target.reflexes(); }, 0) / 2 + 8;
    }
    function furyImpl(allies, hostiles, attacker, target) {
        var isPC = P(function () { return attacker.getClassName() === "PlayerCharacter"; }, false);
        var tName = nameOf(target);
        var swipes = hurt(attacker) ? 3 : 2;
        if (isPC) {
            window.combatOutput("You drop low, bare your teeth with a rattling snarl and launch yourself at " + tName + " in a flurry of claws" +
                (swipes === 3 ? ". Being hurt only makes you angrier!" : "!"), null, attacker);
        } else {
            window.combatOutput(cap(nameOf(attacker)) + " snarls and tears into " + tName + " with a flurry of claws!", null, attacker);
        }
        var hits = 0;
        for (var i = 0; i < swipes; i++) {
            if (P(function () { return target.isDefeated(); }, false)) break;
            if (!swipeLands(attacker, target)) {
                window.combatAppend("\n" + cap(tName) + (target.isPlural ? " dodge" : " dodges") + " a swipe.");
                continue;
            }
            hits++;
            var dmg = variance(4 + attacker.level + attacker.physique() / 3);
            window.combatAppend("\nYour claws rake " + tName + "!");
            window.applyDamage({ baseDamage: damageCollection({ kinetic: dmg }), attacker: attacker, target: target, outputMinimal: true });
        }
        if (!hits) window.combatAppend("\nNone of your swipes land.");
        return hits;
    }
    var abilityDone = false;
    function canFury(c) { return P(function () { return modOn() && c.hasPerk(PERK); }, false); }
    function registerAbility() {
        var CA = window.TnCombatAttacks;
        var SCA = window.TnSingleCombatAttack;
        if (!CA || !SCA || !Array.isArray(CA.a)) return false;
        if (CA.TnBadgerFury) return true;
        var fury = new SCA();
        fury.ButtonName = "Badger Fury";
        fury.TooltipTitle = "Badger Fury";
        fury.TooltipBody = "Tear into a foe with your claws: two swipes of physique-based kinetic damage, or three when you’re below half health. Quick foes can dodge a swipe. Needs the Badger’s Grit perk.";
        fury.EnergyCost = ENERGY;
        fury.RequiresPerk = PERK;
        fury.RequiresTarget = true;
        fury.SetAttackTypeFlags(SCA.ATF_SPECIAL);
        fury.Implementor = furyImpl;
        fury.ExtendedDisplayabilityCheck = function (c) { return canFury(c); };
        CA.TnBadgerFury = fury;
        CA.a.push(fury);
        return true;
    }
    (function waitForCombat(tries) {
        try { if (registerAbility()) { abilityDone = true; dbg("Badger Fury ready"); return; } } catch (err) { dbg("Badger Fury: " + (err && err.message || err)); }
        if (tries < 360) setTimeout(function () { waitForCombat(tries + 1); }, 500);
        else dbg("TN_CombatHooks.mod isn't loaded, so the Badger Fury button can't be added. The rest works.");
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var grit = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Jade sells Badger Jerky (" + PRICE.toLocaleString() + " credits, a food item) on Tavros. Eat it from your inventory to become a badger, a few changes at a time: thick grizzled silver-gray fur with white stripes, white-streaked black hair, small black eyes, round badger ears, then a black-and-white badger muzzle, clawed arms, flat-footed badger legs and a short, fluffy tail. With the full look, the game calls you a <b>badger</b>." +
            "\n\nOnce you have the muzzle, a stick can give you <b>Badger’s Grit</b>, which unlocks <b>Badger Fury</b> in combat (" + ENERGY + " energy): two claw swipes, three when you’re below half health. It needs TN_CombatHooks.mod. Later sticks also shed horns, antennae and gills." +
            "\n\n<b>Shed wings: " + (settings.shedWings ? "On" : "Off") + "</b>\n" +
            (settings.shedWings ? "Later sticks shed your wings, like a real badger." : "The jerky leaves your wings alone.") +
            "\n\nSteele right now: " + race + (grit ? ", has Badger’s Grit." : ".") +
            "\nBadger Fury button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".";
        html += '<button type="button" data-mod-act="wings">Shed wings: ' + (settings.shedWings ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Badger Jerky: a badger transformation using the game's own badger parts, plus Badger's Grit and Badger Fury.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "wings") { settings.shedWings = !settings.shedWings; save(); return true; }
                return false;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnBadger = {
        on: modOn,
        settings: function () { return { shedWings: settings.shedWings }; },
        status: function () {
            return { item: !!itemClass(), fury: abilityDone, lastError: lastError && String(lastError) };
        },
        // for testing from the console
        _eat: function (count, c) { return eat(c || window.pc, count); },
        _available: function (c) { var a = available(c || window.pc); return { open: a.open.map(function (c) { return c.id; }), locked: a.locked.map(function (c) { return c.id; }) }; },
        _stage: function (c) { return stage(c || window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _fury: furyImpl,
        _canFury: function (c) { return canFury(c || window.pc); },
        _setShedWings: function (v) { settings.shedWings = !!v; save(); },
        _page: pageHtml
    };
})();
