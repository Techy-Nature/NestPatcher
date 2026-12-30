/* TN Nighthawk for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   A transformative that Jade sells on Tavros. It turns Steele into a four-winged avian
   nighthawk: dark brown feathers mottled with black and speckled with white, big dark eyes,
   a short, wide-gaped beak, feathered ears, avian arms and taloned legs, a nighthawk's
   notched tail, and two pairs of long, pointed wings.

   - Where: Jade's shop on Tavros sells the "Moonseed" (inventory name
     "Moonseed"), 1,500 credits each.
   - Eat it from your inventory. Like the game's Amber Seed, one Moonseed makes 1 to 4
     changes, picked at random from what's left for you, in three stages:
       1. Dark brown feathers mottled with black, white speckles, dark brown feather hair,
          and big, dark avian eyes.
       2. Once you have the plumage: a short, wide-gaped avian beak, feathered avian ears,
          feathered avian arms, two taloned avian legs (taur and naga bodies become two
          legs), one notched avian tail, and a first pair of avian wings (wings you already
          have turn avian).
       3. Once you have avian wings: the second pair of wings (more than four drop to
          exactly four), the Echolocation perk, and it sheds horns, antennae and gills.
     Stage 2 also turns every cock and pussy avian, dark teal in color (Nest's pick). It
     doesn't add or remove any, and leaves synthetic parts and a Goo Crotch alone.
   - Race: with the full look (avian body, exactly four avian wings and the nighthawk plumage)
     the game calls you a "nighthawkrian". The avian perks (Hollow Bones, Oviposition)
     aren't needed. Short forms ([pc.raceShort]) say
     "nighthawk". New cocks grown later come out avian, like a plain avian's.
   - Echolocation (needs TN_CombatHooks.mod): a special attack in combat, 10 energy. Steele
     peents and clicks, and the echoes paint the room in their head. For the rest of the
     fight, blindness (Blinded, smoke, Lust Smoke, pitch darkness) no longer counts against
     Steele: no blind misses, no blind tease penalty. The Blinded status itself stays on and
     wears off as usual.
   - Night eyes: a nighthawkrian with Echolocation sees in the dark all the time, no button
     needed. The game's only darkness effect is "Pitch Black" (Saendra's dark hangar fight,
     lower aim and reflexes, counts as blindness); it no longer touches such a Steele.
     Darkness outside of fights is only story text in the game, so there's nothing to change.
   - Bat-morphs: any Steele the game calls a bat race (vampire batfolk, fruit batfolk,
     flying fox-morph, vampire bat-morph) gets the Echolocation button and sees in the
     dark too, with no Moonseed or perk needed. Their Echolocation is a train of loud, high
     clicks (too high for most humans, clear to ausar ears) instead of a nighthawk's peent.
   - Turned off (Android switch): Jade stops selling it, the race name goes back to the
     game's own (avian), and the Echolocation button hides, and pitch darkness counts again. Moonseeds and changes stay.
   - Everything it changes is the game's own body data, so the changes stay if you remove
     this mod. Remove any Moonseeds from your inventory before removing the mod.
   - Save-load: the race and blindness hooks also go onto the characters that already exist
     when the game starts (the v3.3 own-copy fix), so a just-loaded save works.
   Written by Claude at TechyNest's behest.
   Console: tnNighthawk._eat(n), tnNighthawk._available(), tnNighthawk._stage(),
            tnNighthawk.status() */
(function () {
    "use strict";
    if (window.tnNighthawk) return;

    var MOD_ID = "TN_Nighthawk";
    var NAME = "Nighthawk";
    var ITEM_CLASS = "TnNighthawkCapsule";
    var SHORT = "Moonseed";
    var LONG = "Moonseed";
    var PRICE = 1500;
    var SELLER = "Jade";
    var RACE = "nighthawkrian";
    var RACE_SHORT = "nighthawk";
    var PERK = "Echolocation";
    var PERK_DESC = "Your nighthawk calls come back to you as a picture of the world. In combat, Echolocation lets you fight through blindness, smoke and darkness.";
    var ECHO_STATUS = "Echolocating";

    var PLUMAGE = "black-mottled dark brown";   // furColor: "black-mottled dark brown feathers"
    var SPECKLES = "white";                      // skinAccent with pattern 4: "white speckles"
    var SPECKLE_PATTERN = 4;                     // GLOBAL.ACCENT_MARKINGS[4] = speckles
    var HAIR_COLOR = "dark brown";
    var EYE_COLORS = ["deep brown", "dark brown", "black"];
    var GENITAL_COLOR = "dark teal";            // Nest's pick for cocks and pussies

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Nighthawk] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Nighthawk] " + msg); } catch (e) {}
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
    // Body checks
    // ---------------------------------------------------------------------------
    function hasPlumage(c) { return c.skinType === G().SKIN_TYPE_FEATHERS && c.furColor === PLUMAGE; }
    function avianWings(c) { return c.wingType === G().TYPE_AVIAN && c.wingCount >= 2; }
    function fourWings(c) { return c.wingType === G().TYPE_AVIAN && c.wingCount === 4; }
    function hasSpeckles(c) {
        return P(function () { return c.hasStatusEffect("Body Markings") && c.statusEffectv1("Body Markings") === SPECKLE_PATTERN && c.skinAccent === SPECKLES; }, false);
    }
    function stage(c) {
        if (!hasPlumage(c)) return 1;
        return avianWings(c) ? 3 : 2;
    }
    function hasFlag(list, f) { return !!list && list.indexOf(f) !== -1; }
    // Cocks and pussies that aren't avian and dark teal yet (and aren't locked, like
    // synthetic parts or a Goo Crotch).
    function cocksToChange(c) {
        var out = [];
        P(function () { (c.cocks || []).forEach(function (k, i) {
            if ((k.cType !== G().TYPE_AVIAN || k.cockColor !== GENITAL_COLOR) && unlocked(c, "cockTypeUnlocked", i, G().TYPE_AVIAN)) out.push(i);
        }); });
        return out;
    }
    function vaginasToChange(c) {
        var out = [];
        P(function () { (c.vaginas || []).forEach(function (v, i) {
            if ((v.type !== G().TYPE_AVIAN || v.vaginaColor !== GENITAL_COLOR) && unlocked(c, "vaginaTypeUnlocked", i, G().TYPE_AVIAN)) out.push(i);
        }); });
        return out;
    }

    var CHANGES = [
        // ---- Stage 1: the plumage ----
        {
            id: "feathers", stage: 1,
            ok: function (c) { return !hasPlumage(c) && !P(function () { return c.hasStatusEffect("Gel Body"); }, false); },
            open: function (c) { return unlocked(c, "skinTypeUnlocked", G().SKIN_TYPE_FEATHERS); },
            locked: function (c) { return lockedLine(c, "skinTypeLockedMessage", "Your skin prickles, but nothing grows."); },
            run: function (c) {
                var was = c.skinType === G().SKIN_TYPE_FEATHERS;
                var t = was
                    ? parse("A dry, dusty prickle runs over your whole body. Your [pc.skinFurScales] loosen and molt away in soft drifts, and new feathers fan out in their place, smaller and softer than before.")
                    : parse("A dry, dusty prickle runs over your [pc.skinFurScales]. Little bumps rise everywhere at once, and before you can scratch them they split open into downy quills that unfurl into soft, close-lying feathers" + (P(function () { return c.hasFur() || c.hasScales(); }, false) ? ", pushing the last of your [pc.skinFurScalesNounSimple] away as they come in" : "") + ".");
                t += " They’re the color of dusk on the forest floor: <b>dark brown, broken up with irregular mottling of black</b>, the kind of pattern that disappears against bark and leaf litter. You could sit still on a branch and nobody would see you.";
                c.skinType = G().SKIN_TYPE_FEATHERS;
                if (!P(function () { return c.hasSkinFlag(G().FLAG_FLUFFY); }, false)) P(function () { c.clearSkinFlags(); });
                c.furColor = PLUMAGE;
                if (unlocked(c, "skinToneUnlocked", "dark")) c.skinTone = "dark";
                return t + " <b>You now have dark brown feathers mottled with black!</b>";
            }
        },
        {
            id: "speckles", stage: 1,
            ok: function (c) { return !hasSpeckles(c); },
            open: function () { return true; },
            run: function (c) {
                P(function () { c.clearAccentMarkings(true); });
                c.createStatusEffect("Body Markings", SPECKLE_PATTERN, 0, 0, 0);
                c.skinAccent = SPECKLES;
                return parse("Tiny cold pinpricks dance across your [pc.skinFurScales], as if someone flicked chalk dust over you. Where they land, little flecks of pure white bloom, scattered across your shoulders, back and flanks like stars coming out at twilight. <b>You now have white speckles!</b>");
            }
        },
        {
            id: "hair", stage: 1,
            ok: function (c) { return c.hairType !== G().HAIR_TYPE_FEATHERS || c.hairColor !== HAIR_COLOR; },
            open: function (c) { return unlocked(c, "hairTypeUnlocked", G().HAIR_TYPE_FEATHERS); },
            locked: function (c) { return lockedLine(c, "hairTypeLockedMessage", "Your scalp itches, but nothing changes."); },
            run: function (c) {
                var t = P(function () { return c.hasHair(); }, false)
                    ? parse("Your scalp itches, and your [pc.hair] slides loose and falls away in a soft rain. ")
                    : "Your bare scalp itches. ";
                c.hairType = G().HAIR_TYPE_FEATHERS;
                c.hairColor = HAIR_COLOR;
                P(function () { c.hairStyle = "null"; });
                if (c.hairLength < 4 && unlocked(c, "hairLengthUnlocked", 4)) c.hairLength = 4;
                return t + "Soft, layered plumes sprout in its place, dark brown and barred with black, lying sleek against your head and lifting a little when you’re curious. <b>You now have dark brown feathers for hair!</b>";
            }
        },
        {
            id: "eyes", stage: 1,
            ok: function (c) { return c.eyeType !== G().TYPE_AVIAN || EYE_COLORS.indexOf(c.eyeColor) === -1; },
            open: function (c) { return unlocked(c, "eyeTypeUnlocked", G().TYPE_AVIAN); },
            locked: function (c) { return lockedLine(c, "eyeTypeLockedMessage", "Your eyes water, but nothing changes."); },
            run: function (c) {
                var color = pick(EYE_COLORS);
                c.eyeType = G().TYPE_AVIAN;
                if (unlocked(c, "eyeColorUnlocked", color)) c.eyeColor = color;
                return parse("The world goes bright, then dim, and you blink hard. Your eyes swell wide and round in their sockets until they take up much more of your face, glossy " + c.eyeColor + " and full of reflected light. The shadows in the corners of the room don’t look so deep any more; dusk would be easy to see in. <b>You now have big, dark avian eyes!</b>");
            }
        },
        // ---- Stage 2: the nighthawk body ----
        {
            id: "face", stage: 2,
            ok: function (c) { return c.faceType !== G().TYPE_AVIAN; },
            open: function (c) { return unlocked(c, "faceTypeUnlocked", G().TYPE_AVIAN); },
            locked: function (c) { return lockedLine(c, "faceTypeLockedMessage", "Your face tingles, but holds its shape."); },
            run: function (c) {
                var beak = " It looks like a proper beak, but it moves like lips, and your teeth are still there, tucked out of sight. <b>You now have a beak-like muzzle!</b>";
                if (typeof window.tnRealBeakTf === "function") beak = P(function () { return window.tnRealBeakTf("phoenix", beak); }, beak);
                var t = parse("Something tugs at your [pc.face], and your nose and mouth flow forward together into a single smooth shape: a tiny, stubby beak, dark and neat, with a mouth that splits back almost to your ears. When you yawn, the gape is <i>huge</i>, wide enough to scoop moths out of the evening air, and a fringe of fine, stiff bristles frames its corners." + beak);
                c.faceType = G().TYPE_AVIAN;
                c.faceFlags = [G().FLAG_MUZZLED, G().FLAG_BEAK];
                return t;
            }
        },
        {
            id: "ears", stage: 2,
            ok: function (c) { return c.earType !== G().TYPE_AVIAN || !hasFlag(c.earFlags, G().FLAG_FEATHERED); },
            open: function (c) { return unlocked(c, "earTypeUnlocked", G().TYPE_AVIAN); },
            locked: function (c) { return lockedLine(c, "earTypeLockedMessage", "Your ears ring, but nothing changes."); },
            run: function (c) {
                c.earType = G().TYPE_AVIAN;
                P(function () { c.clearEarFlags(); });
                c.addEarFlag(G().FLAG_FEATHERED);
                return parse("Your ears pop, and the sound of the room rushes in sharper than ever. Your old ears fold away into small, hidden openings tucked under a fan of soft brown feathers. Every rustle and drip seems to have a direction now. <b>You now have feathered avian ears!</b>");
            }
        },
        {
            id: "arms", stage: 2,
            ok: function (c) { return c.armType !== G().TYPE_AVIAN; },
            open: function (c) { return unlocked(c, "armTypeUnlocked", G().TYPE_AVIAN); },
            locked: function (c) { return lockedLine(c, "armTypeLockedMessage", "Your arms tingle, but nothing changes."); },
            run: function (c) {
                c.armType = G().TYPE_AVIAN;
                c.armFlags = [G().FLAG_PAWS, G().FLAG_FEATHERED];
                return parse("Your forearms itch, and mottled brown feathers creep down them to your wrists. Your hands toughen into fine scales, and your nails darken and curve into small, sharp talons. <b>You now have feathered avian arms!</b>");
            }
        },
        {
            id: "legs", stage: 2,
            ok: function (c) { return c.legType !== G().TYPE_AVIAN || c.legCount !== 2; },
            open: function (c) { return unlocked(c, "legTypeUnlocked", G().TYPE_AVIAN) && unlocked(c, "legCountUnlocked", 2); },
            locked: function (c) { return lockedLine(c, "legTypeLockedMessage", "Your legs tingle, but nothing changes."); },
            run: function (c) {
                var reshape = c.legCount !== 2 ? " Your lower body pulls in and splits until you stand on just two legs." : "";
                c.legType = G().TYPE_AVIAN;
                c.legCount = 2;
                c.genitalSpot = 0;
                c.legFlags = [G().FLAG_DIGITIGRADE, G().FLAG_PREHENSILE, G().FLAG_PAWS, G().FLAG_FEATHERED];
                return parse("A deep ache settles in your [pc.legs], and you sit down hard." + reshape + " Your thighs fluff out with soft brown feathers, your shins thin into slender, scaled bird legs, and your feet spread into small, grasping talons, made for perching on branches and fence rails. <b>You now have taloned avian legs!</b>");
            }
        },
        {
            id: "tail", stage: 2,
            ok: function (c) { return c.tailType !== G().TYPE_AVIAN || c.tailCount !== 1; },
            open: function (c) { return unlocked(c, "tailTypeUnlocked", G().TYPE_AVIAN) && unlocked(c, "tailCountUnlocked", 1); },
            locked: function (c) { return lockedLine(c, "tailTypeLockedMessage", "Your tailbone twitches, but nothing changes."); },
            run: function (c) {
                var had = P(function () { return c.hasTail(); }, false);
                var t = had
                    ? parse("Your [pc.tails] " + (c.tailCount > 1 ? "draw together and shrink" : "shrinks") + " into a fan of long tail feathers.")
                    : "Your tailbone itches, and a fan of long tail feathers grows out above your backside.";
                c.shiftTail(G().TYPE_AVIAN, 1);
                P(function () { c.tailFlags = [G().FLAG_FEATHERED, G().FLAG_LONG]; });
                return t + " It’s dark brown and finely barred, slightly notched at the tip, with a bright white band across it near the end that flashes when you spread it. <b>You now have a nighthawk’s avian tail!</b>";
            }
        },
        {
            id: "wings", stage: 2,
            ok: function (c) { return !avianWings(c); },
            open: function () { return true; },
            run: function (c) {
                var had = c.wingCount > 0;
                var count = c.wingCount === 4 ? 4 : 2;
                var t = had
                    ? parse("Your [pc.wings] go stiff and itchy, then molt in a single shuddering rush. What grows back in their place is feathered and avian.")
                    : "Two hot points throb between your shoulder blades, then split open, and a pair of wings unfolds out of your back with a wet rustle.";
                c.shiftWings(G().TYPE_AVIAN, count);
                return t + " They’re long, narrow and sharply pointed, built for quick, darting turns in the evening air, " + PLUMAGE + " like the rest of you, with a bold white bar slashing across each one near the tip. <b>You now have " + (count === 4 ? "four" : "two") + " avian wings!</b>";
            }
        },
        // ---- Stage 3: the second pair, Echolocation, and shedding ----
        {
            id: "genitals", stage: 2,
            ok: function (c) { return cocksToChange(c).length + vaginasToChange(c).length > 0; },
            open: function () { return true; },
            run: function (c) {
                var ks = cocksToChange(c), vs = vaginasToChange(c), t = "A slow, humming heat pools low in your groin and settles there.";
                if (ks.length) {
                    ks.forEach(function (i) {
                        if (c.cocks[i].cType !== G().TYPE_AVIAN) c.shiftCock(i, G().TYPE_AVIAN);
                        c.cocks[i].cockColor = GENITAL_COLOR;
                    });
                    t += ks.length > 1 || c.cocks.length > 1
                        ? " Your cocks stiffen and reshape all at once, smoothing out and tapering to slender, pointed tips, and their skin darkens to a deep, glossy teal."
                        : " Your cock stiffens and reshapes, smoothing out and tapering to a slender, pointed tip, and its skin darkens to a deep, glossy teal.";
                }
                if (vs.length) {
                    vs.forEach(function (i) {
                        if (c.vaginas[i].type !== G().TYPE_AVIAN) c.shiftVagina(i, G().TYPE_AVIAN);
                        c.vaginas[i].vaginaColor = GENITAL_COLOR;
                    });
                    t += (ks.length ? " Below, your " : " Your ") + (vs.length > 1 || c.vaginas.length > 1 ? "pussies clench and shift" : "pussy clenches and shifts") +
                        ", the lips smoothing into a softer, rounder avian shape as the flesh flushes a deep, glossy teal.";
                }
                var what = [];
                if (ks.length) what.push((ks.length > 1 ? "avian cocks" : "an avian cock"));
                if (vs.length) what.push((vs.length > 1 ? "avian pussies" : "an avian pussy"));
                return parse(t + " <b>You now have " + what.join(" and ") + ", dark teal in color!</b>");
            }
        },
        {
            id: "fourWings", stage: 3,
            ok: function (c) { return !fourWings(c); },
            open: function () { return true; },
            run: function (c) {
                if (c.wingCount > 4) {
                    c.shiftWings(G().TYPE_AVIAN, 4);
                    return "Your back aches all along your spine, and your extra wings go limp, molt to bare quills and drop away, until only two pairs are left, long, pointed and mottled brown, with a white bar near each tip. They fold over each other along your back like a cloak. <b>You now have four avian wings, two pairs, one above the other!</b>";
                }
                c.shiftWings(G().TYPE_AVIAN, 4);
                return "Your shoulder blades burn again, a little lower this time. A second pair of wings pushes out beneath the first, the same long, pointed shape and the same mottled brown with a white bar near each tip. You stretch all four at once, and they fold over each other along your back like a cloak. <b>You now have four avian wings, two pairs, one above the other!</b>";
            }
        },
        {
            id: "echo", stage: 3,
            ok: function (c) { return !P(function () { return c.hasPerk(PERK); }, false); },
            open: function () { return true; },
            run: function (c) {
                c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC);
                return "A buzzing tickle builds at the back of your throat until you open your wide beak and let it out: a sharp, nasal <i>“peent!”</i>, followed by a quick string of clicks too high for most ears. The sounds bounce back to you off every wall and crate, and the room lights up in your head, shapes and edges and distance, even when you close your eyes. (<b>Perk Gained: Echolocation</b> - " + PERK_DESC + ")";
            }
        },
        {
            id: "noHorns", stage: 3,
            ok: function (c) { return P(function () { return c.hasHorns(); }, false); },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your scalp throbs around your [pc.horns]. They loosen, crumble and fall away, and your head feathers close over where they were. <b>You no longer have horns.</b>");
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
                return "Your antennae droop, curl up and drop away into your head feathers. <b>You no longer have antennae.</b>";
            }
        },
        {
            id: "noGills", stage: 3,
            ok: function (c) { return !!c.gills; },
            open: function () { return true; },
            run: function (c) {
                c.gills = false;
                return "The sides of your neck tighten, and your gills seal over under a ruff of brown feathers. <b>You no longer have gills.</b>";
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
        parts.push("You crack the Moonseed between your teeth. It tastes like cool night air and crushed moth wings, oddly pleasant, and a fluttery warmth spreads out from your chest.");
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
            else parts.push("The warmth fades into a drowsy, twilight calm, and nothing else happens. You’re already as much of a nighthawk as the Moonseed can make you.");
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
        try { chunks.push([["tn-nighthawk-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
    function itemClass() { return window.TnNighthawkItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnNighthawkItem) return window.TnNighthawkItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Nighthawk item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnNighthawkItem || null;
    }
    var TOOLTIP = "A smooth, oval seed the size of a fingertip, dark brown and mottled with black, flecked all over with tiny white specks, like a nighthawk’s egg. It has a faint silver sheen, as if it had soaked up moonlight. The tag on its little pouch reads <i>“MOONSEED: four wings, dusk eyes, and a voice that sees in the dark.”</i>\n\nThe small print promises feathers, wings and talons a few seeds at a time, and, further down, <i>“Persistent users may lose non-avian features. May cause sudden urges to sit very still on fence posts at sunset.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnNighthawkItem = existing; return; }
        class TnNighthawkCapsule extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a Moonseed";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.targetsSelf = true;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returns false: the game takes one seed and puts up its own Next button.
            useFunction(target) {
                var c = target || window.pc;
                window.clearOutput();
                P(function () { window.clearBust(); });
                if (!c || P(function () { return c.getClassName(); }, "") !== "PlayerCharacter") {
                    window.output("The Moonseed is meant for you. Better keep it for yourself.");
                    return false;
                }
                window.output(eat(c));
                return false;
            }
        }
        Object.defineProperty(TnNighthawkCapsule, "name", { value: ITEM_CLASS });
        new TnNighthawkCapsule();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnNighthawkCapsule);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnNighthawkCapsule);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnNighthawkCapsule;
        window.TnNighthawkItem = TnNighthawkCapsule;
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
        if (tnWrapped(orig, "__tnNighthawk")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnNighthawk = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    // Mod libraries: Jade's Specials button (TN_JadeCatalog with TN_Items and TN_Events) holds the
    // item, under "Birds". Without those libraries it goes in her Buy list the old way.
    function stockOldWay() {
        (function waitForShop(tries) {
            if (hookShop()) return;
            if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
        })(0);
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnNighthawk")) hookShop(); }, 5000);
    }
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Birds", id: ITEM_CLASS, name: LONG,
                tooltip: "A four-winged nighthawk, in three stages.",
                priceLine: LONG + ": a four-winged nighthawk, in three stages.",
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
    // Race name: "nighthawkrian", short "nighthawk"
    // ---------------------------------------------------------------------------
    // The game scores Steele against every entry in window.raceScoreObject and uses the best
    // match. "nighthawkrian" is a modifier race like the game's griffin and phoenix: the whole
    // avian checklist plus four avian wings and the nighthawk plumage, so it beats plain avian
    // once those are there. The table is frozen; this copies it (keeping whatever other mods
    // added), adds the entry and swaps the copy in.
    function hookRaceTable() {
        var table = window.raceScoreObject;
        if (!table) return false;
        if (table._tnNighthawk) return true;
        var descs = Object.getOwnPropertyDescriptors(table);
        if (!descs.avian || !descs.avian.get) { dbg("race table has no avian entry; race name unchanged"); return true; }
        // The avian list without its two perks (a nighthawk needs neither), plus the two
        // nighthawk marks, worth 3 each: a full nighthawk scores 16 of 16 and beats plain avian
        // and the avian hybrids, and an avian body with only one mark stays avian.
        descs[RACE] = {
            enumerable: true, configurable: true,
            get: function () {
                var list = this.avian, out = {};
                Object.keys(list).forEach(function (k) {
                    if (k === "isModifier" || k === "isPrefix" || /perk/i.test(k)) return;
                    out[k] = list[k];
                });
                out["Four avian wings"] = { score: 3, func: function (c) { return !!(modOn() && fourWings(c)); } };
                out["Nighthawk plumage (black-mottled dark brown feathers)"] = { score: 3, func: function (c) { return !!(modOn() && hasPlumage(c)); } };
                out.isModifier = "avian";
                return out;
            }
        };
        var copy = Object.defineProperties({}, descs);
        Object.defineProperty(copy, "_tnNighthawk", { value: true }); // not enumerable, so not scored
        window.raceScoreObject = Object.freeze(copy);
        P(function () { window.pc._cachedRace = null; });
        dbg("race name ready (" + RACE + ")");
        return true;
    }
    (function waitForRaces(tries) {
        if (hookRaceTable()) return;
        if (tries < 600) setTimeout(function () { waitForRaces(tries + 1); }, 500);
    })(0);
    // Another mod could swap in its own copy made from an older table; put the entry back.
    setInterval(function () { if (window.raceScoreObject && !window.raceScoreObject._tnNighthawk) hookRaceTable(); }, 5000);

    // ---------------------------------------------------------------------------
    // Creature hooks: short race name, new cocks, and blindness while echolocating
    // ---------------------------------------------------------------------------
    // The game gives each character its own copy of its methods when it makes them
    // (window.autobind), so a hook on the shared class misses characters that already
    // exist, like the ones from the save that was just loaded. Those copies get the
    // same hook here. Characters made later copy the hooked class, so they need nothing.
    function hookOwnCopies(proto, name, make, mark) {
        var list = [];
        try { list.push(window.pc); } catch (err) {}
        try { var cs = window.chars || {}; for (var k in cs) list.push(cs[k]); } catch (err) {}
        list.forEach(function (o) {
            try {
                if (!o || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, name)) return;
                var p = Object.getPrototypeOf(o);
                while (p && !Object.prototype.hasOwnProperty.call(p, name)) p = Object.getPrototypeOf(p);
                if (p !== proto) return;   // their own class has its own version of it
                var own = o[name];
                if (typeof own !== "function" || own[mark]) return;
                var w = make(own);
                var fixed = function () { return w.apply(o, arguments); };
                fixed[mark] = true;
                o[name] = fixed;
            } catch (err) {}
        });
    }
    function ownerOf(obj, name) {
        for (var p = Object.getPrototypeOf(obj); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            if (Object.prototype.hasOwnProperty.call(p, name)) return p;
        }
        return null;
    }
    var wraps = {};
    function wrap(name, make) {
        if (wraps[name]) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        var owner = ownerOf(pc, name);
        if (!owner || typeof owner[name] !== "function") return false;
        var f = owner[name];
        if (!f.__tnNighthawk) {
            var w = make(f);
            w.__tnNighthawk = true;
            w.__tnOriginal = f;
            owner[name] = w;
        }
        hookOwnCopies(owner, name, make, "__tnNighthawk");
        wraps[name] = true;
        return true;
    }
    function echolocating(c) {
        return P(function () { return modOn() && c.hasStatusEffect(ECHO_STATUS); }, false);
    }
    // A nighthawkrian (the Echolocation perk plus four avian wings and the nighthawk
    // plumage) sees in the dark all the time. The game's only darkness effect is the
    // "Pitch Black" status (Saendra's dark hangar fight): it lowers aim and reflexes
    // and counts as blindness. For such a Steele the game doesn't see that status.
    // Bat-morphs get the same two gifts with no perk needed: Echolocation and seeing in
    // the dark. A bat-morph is any Steele the game itself names a bat race: vampire
    // batfolk, fruit batfolk, flying fox-morph or vampire bat-morph (prefixes like
    // "half-" count too).
    var DARK_STATUS = "Pitch Black";
    var BAT_RACE = /batfolk|bat-morph|flying fox/i;
    function isBat(c) {
        return P(function () { return BAT_RACE.test(String(c.race())); }, false);
    }
    function nightEyes(c) {
        return P(function () { return modOn() && ((fourWings(c) && hasPlumage(c) && c.hasPerk(PERK)) || isBat(c)); }, false);
    }
    function canEcholocate(c) {
        return P(function () { return modOn() && (c.hasPerk(PERK) || isBat(c)); }, false);
    }
    function hookCreatures() {
        var ok = true;
        ok = wrap("hasStatusEffect", function (f) {
            return function (name) {
                if (name === DARK_STATUS && nightEyes(this)) return false;
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("raceShort", function (f) {
            return function () {
                var r = f.apply(this, arguments);
                try { if (modOn() && typeof r === "string" && r.indexOf(RACE) !== -1) r = r.replace(RACE, RACE_SHORT); } catch (err) {}
                return r;
            };
        }) && ok;
        ok = wrap("getCockTypeForRace", function (f) {
            return function () {
                try { if (modOn() && this.raceShort() === RACE_SHORT) return G().TYPE_AVIAN; } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("isBlind", function (f) {
            return function () {
                if (echolocating(this)) return false;
                return f.apply(this, arguments);
            };
        }) && ok;
        return ok;
    }
    // window.pc only exists once a game is started or loaded. If none is after 5 minutes (still on
    // the title screen, say), the next tap or key press tries again once, a second later; no timer
    // keeps running in between.
    function retryOnInput(fn) {
        function go() {
            document.removeEventListener("click", go, true);
            document.removeEventListener("keydown", go, true);
            setTimeout(fn, 1000);
        }
        document.addEventListener("click", go, true);
        document.addEventListener("keydown", go, true);
    }
    (function waitForCreatures(tries) {
        if (hookCreatures()) { dbg("race and blindness hooks ready"); return; }
        if (tries < 600) setTimeout(function () { waitForCreatures(tries + 1); }, 500);
        else {
            if (tries === 600) dbg("creature hooks not in yet (no game loaded?); trying again on the next tap or key: " + JSON.stringify(wraps));
            retryOnInput(function () { waitForCreatures(601); });
        }
    })(0);

    // ---------------------------------------------------------------------------
    // Echolocation (needs TN_CombatHooks.mod)
    // ---------------------------------------------------------------------------
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function echolocationImpl(allies, hostiles, attacker) {
        var isPC = P(function () { return attacker.getClassName() === "PlayerCharacter"; }, false);
        var wasBlind = P(function () { return attacker.isBlind(true); }, false);
        if (!attacker.hasStatusEffect(ECHO_STATUS)) {
            attacker.createStatusEffect(ECHO_STATUS, 0, 0, 0, 0, false, "Icon_RadioSignal",
                "Your calls and clicks show you everything around you. Blindness, smoke and darkness don’t throw off your aim.", true);
        }
        var bat = isPC && !P(function () { return attacker.hasPerk(PERK); }, false) && isBat(attacker);
        if (bat) {
            window.combatOutput("You open your mouth and let loose a rapid train of loud, high-pitched clicks. Most humans wouldn’t hear a thing, but any ausar or other sharp-eared foe flinches at the racket. Your big ears catch every echo as it bounces back and paints the fight in your head: every shape, every edge, every enemy, " +
                (wasBlind ? "<b>blind or not.</b> You don’t need your eyes to find them now." : "<b>sharp as daylight.</b> Let them try to blind you now.") +
                " <b>You’re echolocating for the rest of the fight!</b>", null, attacker);
        } else if (isPC) {
            window.combatOutput("You open your wide beak and let out a sharp, buzzing <i>“peent!”</i>, then a rapid train of clicks too high for most ears. The echoes come back off every surface and paint the fight in your head: every shape, every edge, every enemy, " +
                (wasBlind ? "<b>blind or not.</b> You don’t need your eyes to find them now." : "<b>sharp as daylight.</b> Let them try to blind you now.") +
                " <b>You’re echolocating for the rest of the fight!</b>", null, attacker);
        } else {
            window.combatOutput(cap(P(function () { return attacker.getCombatName(); }, "Your foe")) + " lets out a sharp call and a string of clicks, tracking everything by the echoes!", null, attacker);
        }
    }
    var abilityDone = false;
    function registerAbility() {
        var CA = window.TnCombatAttacks;
        var SCA = window.TnSingleCombatAttack;
        if (!CA || !SCA || !Array.isArray(CA.a)) return false;
        if (CA.TnEcholocation) return true;
        var echo = new SCA();
        echo.ButtonName = "Echolocation";
        echo.TooltipTitle = "Echolocation";
        echo.TooltipBody = "Call out and listen to the echoes. For the rest of the fight, blindness, smoke and darkness don’t count against you: no blind misses and no blind tease penalty. Needs the Echolocation perk, or a bat-morph body.";
        echo.EnergyCost = 10;
        echo.RequiresPerk = null;   // the perk or a bat-morph body, checked below
        echo.RequiresTarget = false;
        echo.SetAttackTypeFlags(SCA.ATF_SPECIAL);
        echo.DisabledIfEffectedBy = [ECHO_STATUS];
        echo.Implementor = echolocationImpl;
        echo.ExtendedDisplayabilityCheck = function (c) { return canEcholocate(c); };
        CA.TnEcholocation = echo;
        CA.a.push(echo);
        return true;
    }
    (function waitForCombat(tries) {
        try { if (registerAbility()) { abilityDone = true; dbg("Echolocation ready"); return; } } catch (err) { dbg("Echolocation: " + (err && err.message || err)); }
        if (tries < 360) setTimeout(function () { waitForCombat(tries + 1); }, 500);
        else dbg("TN_CombatHooks.mod isn't loaded, so the Echolocation button can't be added. The rest works.");
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var echo = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Jade sells the Moonseed (" + PRICE.toLocaleString() + " credits) on Tavros. Eat it from your inventory to become a four-winged avian nighthawk, a few changes at a time: dark brown feathers mottled with black and speckled with white, big dark eyes, a wide-gaped beak, talons, a white-banded tail, dark teal avian genitals, and two pairs of long, pointed wings. With the full look, the game calls you a <b>nighthawkrian</b> (short: <b>nighthawk</b>)." +
            "\n\nOnce you have avian wings, a Moonseed can also teach you <b>Echolocation</b>: a special attack in combat (10 energy) that lets you fight through blindness, smoke and darkness for the rest of the fight. It needs TN_CombatHooks.mod. A nighthawkrian who knows Echolocation also sees in the dark all the time, so pitch darkness never lowers their aim or reflexes. Bat-morphs get Echolocation and seeing in the dark too, with no Moonseed needed." +
            "\n\nSteele right now: " + race + (echo ? ", knows Echolocation." : ".") +
            "\nEcholocation button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Moonseed: a four-winged avian nighthawk transformation, the nighthawkrian race, and Echolocation.",
            supportsToggle: true,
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

    window.tnNighthawk = {
        on: modOn,
        status: function () {
            return {
                item: !!itemClass(), race: !!(window.raceScoreObject && window.raceScoreObject._tnNighthawk),
                hooks: JSON.parse(JSON.stringify(wraps)), echolocation: abilityDone, lastError: lastError && String(lastError)
            };
        },
        // for testing from the console
        _eat: function (count, c) { return eat(c || window.pc, count); },
        _available: function (c) { var a = available(c || window.pc); return { open: a.open.map(function (c) { return c.id; }), locked: a.locked.map(function (c) { return c.id; }) }; },
        _stage: function (c) { return stage(c || window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _echo: function () { return echolocationImpl([], [], window.pc); },
        _nightEyes: function (c) { return nightEyes(c || window.pc); },
        _isBat: function (c) { return isBat(c || window.pc); },
        _canEcholocate: function (c) { return canEcholocate(c || window.pc); },
        _page: pageHtml
    };
})();
