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
          It also turns cocks into badger cocks and pussies into badger pussies (below).
       3. Once you have the badger muzzle: the Badger's Grit perk, and it sheds horns,
          antennae, gills and (unless you switch it off in the settings) wings.
     It never touches breasts or size.
   - Badger genitals (new to the game, added by this mod): a badger cock is dusky pink,
     sheathed, knotted at the base and has the new "Curved Tip" flag, a scoop-like hooked
     head. A badger pussy works like the game's canine one (dusky pink, wet, one clit).
     The game describes them as badger or mustelid. Synthetic parts and a Goo Crotch are
     left alone. Before removing this mod, use TN Mod Settings > Badger > "Make badger parts
     canine", or the game won't know how to describe them.
   - Race: the game already has a badger race. With the full look (fur, badger face, ears,
     arms, legs and tail) the game calls you a "badger" on its own. This mod adds nothing
     to the race list.
   - Badger Fury (needs TN_CombatHooks.mod): a special attack in combat for a Steele with
     Badger's Grit, 15 energy. Two claw swipes of physique-based kinetic damage; below half
     health, a third swipe. Each swipe can miss a quick enough foe.
   - Settings (TN Mod Settings > Badger): "Shed wings" On/Off (default On).
   - Turned off (Android switch): Jade stops selling it and the Badger Fury button hides.
     Jerky and changes stay.
   - Everything else it changes is the game's own body data, so those changes stay if you
     remove this mod. Remove any Badger Jerky from your inventory before removing the mod.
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
    var GENITAL_COLOR = "dusky pink";
    var CURVED_TIP = 161;               // new cock flag "Curved Tip" (the game's own flags stop at 60)
    var CURVED_TIP_NAME = "Curved Tip";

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
    function badgerCock(k) { return !!k && k.cType === G().TYPE_BADGER && (k.flags || []).indexOf(CURVED_TIP) !== -1; }
    function badgerPussy(v) { return !!v && v.type === G().TYPE_BADGER; }
    // Cocks and pussies that aren't badger yet (and aren't locked, like synthetic parts or a Goo Crotch).
    function cocksToChange(c) {
        var out = [];
        P(function () { (c.cocks || []).forEach(function (k, i) {
            if (!badgerCock(k) && unlocked(c, "cockTypeUnlocked", i, G().TYPE_BADGER)) out.push(i);
        }); });
        return out;
    }
    function vaginasToChange(c) {
        var out = [];
        P(function () { (c.vaginas || []).forEach(function (v, i) {
            if (!badgerPussy(v) && unlocked(c, "vaginaTypeUnlocked", i, G().TYPE_BADGER)) out.push(i);
        }); });
        return out;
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
        {
            id: "genitals", stage: 2,
            ok: function (c) { return installGenitals() && cocksToChange(c).length + vaginasToChange(c).length > 0; },
            open: function () { return true; },
            run: function (c) {
                var ks = cocksToChange(c), vs = vaginasToChange(c), t = "A thick, musky heat pools low in your groin and settles there.";
                var many = ks.length > 1 || c.cocks.length > 1;
                if (ks.length) {
                    ks.forEach(function (i) { c.shiftCock(i, G().TYPE_BADGER); });
                    t += many
                        ? " Your cocks draw back into a single furry sheath, then push out again reshaped: dusky pink, with a swollen knot at each base and a head that curves up and over at the end like a little scoop."
                        : " Your cock draws back into a furry sheath, then pushes out again reshaped: dusky pink, with a swollen knot at the base and a head that curves up and over at the end like a little scoop.";
                }
                if (vs.length) {
                    vs.forEach(function (i) { c.shiftVagina(i, G().TYPE_BADGER); });
                    t += (ks.length ? " Below, your " : " Your ") + (vs.length > 1 || c.vaginas.length > 1 ? "pussies clench and swell" : "pussy clenches and swells") +
                        " into a plump, animal shape, the lips puffy and dusky pink, slick with a heavy, musky wetness.";
                }
                var what = [];
                if (ks.length) what.push(ks.length > 1 ? "knotted, curve-tipped badger cocks" : "a knotted, curve-tipped badger cock");
                if (vs.length) what.push(vs.length > 1 ? "badger pussies" : "a badger pussy");
                return parse(t + " <b>You now have " + what.join(" and ") + "!</b>");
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
        // Mod libraries: TN_Items finds the same parts once the game is ready.
        var lib = window.tnItems;
        if (lib && typeof lib.ready === "function" && lib.ready()) return lib.parts();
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
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnBadgerJerky);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnBadgerJerky);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnBadgerJerky;
        window.TnBadgerItem = TnBadgerJerky;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Badger genitals: the Curved Tip flag, the badger cock and pussy, and how the game
    // describes them. The game's own code handles every other type unchanged.
    // ---------------------------------------------------------------------------
    var genitalsDone = false;
    function ownerOf(obj, key) {
        for (var p = obj, i = 0; p && i < 20; p = Object.getPrototypeOf(p), i++) if (Object.prototype.hasOwnProperty.call(p, key)) return p;
        return null;
    }
    function wrapMethod(proto, key, make) {
        if (!proto || typeof proto[key] !== "function" || proto[key].__tnBadger) return;
        var orig = proto[key], w = make(orig);
        w.__tnBadger = true;
        w.__tnOriginal = orig;
        proto[key] = w;
    }
    function isBadger(t) { return t === G().TYPE_BADGER; }
    function installGenitals() {
        if (genitalsDone) return true;
        var g = G(), pc = window.pc;
        if (g.TYPE_BADGER === undefined || !pc || !pc.cocks) return false;
        return P(function () {
            // GLOBAL itself is frozen, but its name list and type lists aren't.
            if (g.FLAG_NAMES && !g.FLAG_NAMES[CURVED_TIP]) g.FLAG_NAMES[CURVED_TIP] = CURVED_TIP_NAME;
            if (g.VALID_COCK_FLAGS && g.VALID_COCK_FLAGS.indexOf(CURVED_TIP) < 0) g.VALID_COCK_FLAGS.push(CURVED_TIP);
            if (g.VALID_COCK_TYPES && g.VALID_COCK_TYPES.indexOf(g.TYPE_BADGER) < 0) g.VALID_COCK_TYPES.push(g.TYPE_BADGER);
            if (g.VALID_VAGINA_TYPES && g.VALID_VAGINA_TYPES.indexOf(g.TYPE_BADGER) < 0) g.VALID_VAGINA_TYPES.push(g.TYPE_BADGER);

            var proto = ownerOf(pc, "shiftAnyCock");
            if (!proto) return false;
            wrapMethod(proto, "shiftAnyCock", function (orig) {
                return function (k, t) {
                    if (!isBadger(t) || !k) return orig.apply(this, arguments);
                    k.cType = t;
                    k.clearFlags();
                    k.knotMultiplier = 1.25;
                    k.cockColor = GENITAL_COLOR;
                    k.addFlag(CURVED_TIP);
                    k.addFlag(G().FLAG_KNOTTED);
                    k.addFlag(G().FLAG_SHEATHED);
                };
            });
            wrapMethod(ownerOf(pc, "shiftAnyVagina"), "shiftAnyVagina", function (orig) {
                return function (v, t) {
                    if (!isBadger(t) || !v) return orig.apply(this, arguments);
                    // Like the game's canine pussy.
                    v.type = t;
                    v.clearFlags();
                    v.clits = 1;
                    v.vaginaColor = GENITAL_COLOR;
                    if (v.wetnessRaw < 3) v.wetnessRaw = 3;
                    if (v.minLooseness < 3) v.minLooseness = 3;
                };
            });
            wrapMethod(ownerOf(pc, "cockShape2"), "cockShape2", function (orig) {
                return function (k, o) {
                    var t = (o === undefined || o === -1) && k ? k.cType : o;
                    return isBadger(t) ? pick(["badger", "badger", "mustelid"]) : orig.apply(this, arguments);
                };
            });
            wrapMethod(ownerOf(pc, "cockHeadGetName"), "cockHeadGetName", function (orig) {
                return function (t) {
                    return isBadger(t) ? pick(["curved tip", "scooped tip", "hooked crown", "curved glans", "scoop-shaped head", "cock-head"]) : orig.apply(this, arguments);
                };
            });
            wrapMethod(ownerOf(pc, "cockNoun2"), "cockNoun2", function (orig) {
                return function (k, simple, mode) {
                    if (!k || !isBadger(k.cType) || mode === "ultraSimple" || mode === "nipple" || P(function () { return k.hasFlag(G().FLAG_TAILCOCK); }, false)) return orig.apply(this, arguments);
                    if (simple !== false) return pick(["badger-cock", "badger-cock", "badger-dick", "badger-prick", "mustelid cock", "beast-cock", "animal-prick", "cock", "dick"]);
                    var knot = P(function () { return k.hasFlag(G().FLAG_KNOTTED); }, false);
                    var list = ["curved badger-cock", "scoop-tipped badger-dick", "hook-tipped mustelid cock", "curve-headed badger prick", "bestial badger-cock", "mustelid member"];
                    if (knot) list.push("knotty badger-cock", "knotted mustelid shaft");
                    return pick(list);
                };
            });
            wrapMethod(ownerOf(pc, "vaginaNoun2"), "vaginaNoun2", function (orig) {
                return function (v) {
                    if (!v || !isBadger(v.type)) return orig.apply(this, arguments);
                    // Borrow the game's canine wording, then make it a badger.
                    var text;
                    v.type = G().TYPE_CANINE;
                    try { text = orig.apply(this, arguments); } finally { v.type = G().TYPE_BADGER; }
                    return String(text)
                        .replace(/\bcanine\b/g, function () { return pick(["badger", "mustelid"]); })
                        .replace(/\bdoggie\b/g, "badger")
                        .replace(/\bdog-/g, "badger-")
                        .replace(/\bbitch-/g, "sow-");
                };
            });
            genitalsDone = true;
            dbg("badger genitals ready");
            return true;
        }, false);
    }
    // Steele only exists once a game is started or loaded, so keep looking until then.
    (function waitForGenitals() {
        if (!installGenitals()) setTimeout(waitForGenitals, 1000);
    })();
    // The Look screen: the game builds each cock's lines in a private function, so mark
    // each curve-tipped cock's color for the length of the call and add the curved tip
    // after its color sentence.
    // The mark is made of zero-width characters, so it stays invisible even if some other
    // text picks it up.
    var MARK = "\u2063";
    function markFor(i) { return MARK + new Array(i + 2).join("\u200b") + MARK; }
    var MARK_RE = /\u2063\u200b+\u2063/g;
    var COLOR_RE = /( is )([^.<]*?)\u2063\u200b+\u2063( in color\.)/g;
    function curvedText(text) {
        if (typeof text !== "string" || text.indexOf(MARK) < 0) return text;
        return text.replace(COLOR_RE, "$1$2$3 It ends in a curved tip that hooks up and over like a little scoop.").replace(MARK_RE, "");
    }
    function hookAppearance() {
        var orig = window.appearance;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnBadgerLook")) return true;
        var wrapped = function (c) {
            var marked = [], oldOut = window.output, swapped = false;
            try {
                P(function () {
                    (c && c.cocks || []).forEach(function (k, i) {
                        if ((k.flags || []).indexOf(CURVED_TIP) !== -1 && typeof k.cockColor === "string") { marked.push([k, k.cockColor]); k.cockColor = k.cockColor + markFor(i); }
                    });
                });
                if (marked.length && typeof oldOut === "function") {
                    window.output = function (t) { var a = [].slice.call(arguments); a[0] = curvedText(t); return oldOut.apply(this, a); };
                    swapped = true;
                }
                return orig.apply(this, arguments);
            } finally {
                if (swapped && window.output !== oldOut) window.output = oldOut;
                marked.forEach(function (m) { m[0].cockColor = m[1]; });
            }
        };
        wrapped.__tnBadgerLook = true;
        wrapped.__tnOriginal = orig;
        window.appearance = wrapped;
        return true;
    }
    (function waitForLook() {
        if (!hookAppearance()) setTimeout(waitForLook, 1000);
    })();
    setInterval(function () { if (window.appearance && !tnWrapped(window.appearance, "__tnBadgerLook")) hookAppearance(); }, 5000);

    // Before removing the mod: turn badger cocks and pussies into the game's canine ones.
    function makeCanine(c) {
        var n = 0;
        P(function () {
            (c.cocks || []).forEach(function (k, i) {
                if (k.cType === G().TYPE_BADGER || (k.flags || []).indexOf(CURVED_TIP) !== -1) { c.shiftCock(i, G().TYPE_CANINE); n++; }
            });
            (c.vaginas || []).forEach(function (v, i) {
                if (v.type === G().TYPE_BADGER) { c.shiftVagina(i, G().TYPE_CANINE); n++; }
            });
        });
        return n;
    }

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
    // Mod libraries: Jade's Specials button (TN_JadeCatalog with TN_Items and TN_Events) holds the
    // item, under "Mammals". Without those libraries it goes in her Buy list the old way.
    function stockOldWay() {
        (function waitForShop(tries) {
            if (hookShop()) return;
            if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
        })(0);
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnBadger")) hookShop(); }, 5000);
    }
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Mammals", id: ITEM_CLASS, name: LONG,
                tooltip: "Fur, claws and a striped badger muzzle, a few sticks at a time.",
                priceLine: LONG + ": fur, claws and a striped badger muzzle, a few sticks at a time.",
                visible: function () { return modOn(); },
                stock: function () { var C = ensureItem() ? itemClass() : null; return C ? [C] : []; }
            });
            dbg("listed under Jade's Specials");
            return;
        }
        if (tries < 40) setTimeout(function () { waitForCatalog(tries + 1); }, 250);
        else stockOldWay();
    })(0);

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
    var lastCanine = "";
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var grit = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Jade sells Badger Jerky (" + PRICE.toLocaleString() + " credits, a food item) on Tavros. Eat it from your inventory to become a badger, a few changes at a time: thick grizzled silver-gray fur with white stripes, white-streaked black hair, small black eyes, round badger ears, then a black-and-white badger muzzle, clawed arms, flat-footed badger legs and a short, fluffy tail. With the full look, the game calls you a <b>badger</b>." +
            " Along the way it turns cocks into knotted, curve-tipped <b>badger cocks</b> and pussies into <b>badger pussies</b>." +
            "<br><br>Once you have the muzzle, a stick can give you <b>Badger’s Grit</b>, which unlocks <b>Badger Fury</b> in combat (" + ENERGY + " energy): two claw swipes, three when you’re below half health. It needs TN_CombatHooks.mod. Later sticks also shed horns, antennae and gills.";
        html += MK.check("wings", settings.shedWings, "Shed wings", settings.shedWings ? "Later sticks shed your wings, like a real badger." : "The jerky leaves your wings alone.");
        html += MK.status("Steele right now: " + race + (grit ? ", has Badger’s Grit." : ".") +
            "<br>Badger Fury button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".");
        var bits = P(function () { return pc.cocks.filter(function (k) { return k.cType === G().TYPE_BADGER; }).length + pc.vaginas.filter(function (v) { return v.type === G().TYPE_BADGER; }).length; }, 0);
        html += MK.heading("Before removing this mod") + "Turn any badger cocks and pussies into the game’s canine ones, or the game won’t know how to describe them. Steele has " + bits + " badger " + (bits === 1 ? "part" : "parts") + " right now." + (lastCanine ? "<br>" + lastCanine : "");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "wings") { settings.shedWings = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var grit = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Jade sells Badger Jerky (" + PRICE.toLocaleString() + " credits, a food item) on Tavros. Eat it from your inventory to become a badger, a few changes at a time: thick grizzled silver-gray fur with white stripes, white-streaked black hair, small black eyes, round badger ears, then a black-and-white badger muzzle, clawed arms, flat-footed badger legs and a short, fluffy tail. With the full look, the game calls you a <b>badger</b>." +
            " Along the way it turns cocks into knotted, curve-tipped <b>badger cocks</b> and pussies into <b>badger pussies</b>." +
            "\n\nOnce you have the muzzle, a stick can give you <b>Badger’s Grit</b>, which unlocks <b>Badger Fury</b> in combat (" + ENERGY + " energy): two claw swipes, three when you’re below half health. It needs TN_CombatHooks.mod. Later sticks also shed horns, antennae and gills." +
            "\n\n<b>Shed wings: " + (settings.shedWings ? "On" : "Off") + "</b>\n" +
            (settings.shedWings ? "Later sticks shed your wings, like a real badger." : "The jerky leaves your wings alone.") +
            "\n\nSteele right now: " + race + (grit ? ", has Badger’s Grit." : ".") +
            "\nBadger Fury button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".";
        var bits = P(function () { return pc.cocks.filter(function (k) { return k.cType === G().TYPE_BADGER; }).length + pc.vaginas.filter(function (v) { return v.type === G().TYPE_BADGER; }).length; }, 0);
        html += "\n\n<b>Before removing this mod</b>, turn any badger cocks and pussies into the game’s canine ones, or the game won’t know how to describe them. Steele has " + bits + " badger " + (bits === 1 ? "part" : "parts") + " right now." + (lastCanine ? "\n" + lastCanine : "");
        html += '<button type="button" data-mod-act="wings">Shed wings: ' + (settings.shedWings ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="canine">Make badger parts canine</button>';
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Badger Jerky: a badger transformation using the game's own badger parts, new badger cocks and pussies, plus Badger's Grit and Badger Fury.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "wings") { settings.shedWings = !settings.shedWings; save(); return true; }
                if (act === "canine") {
                    var n = window.pc ? makeCanine(window.pc) : 0;
                    lastCanine = n ? "Done: " + n + " badger " + (n === 1 ? "part is" : "parts are") + " canine now." : "Nothing to change.";
                    return true;
                }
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
            return { item: !!itemClass(), fury: abilityDone, genitals: genitalsDone, lastError: lastError && String(lastError) };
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
        _page: pageHtml,
        _genitals: installGenitals,
        _makeCanine: function (c) { return makeCanine(c || window.pc); }
    };
})();
