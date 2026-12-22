/* TN Dzaan for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   A transformative that Nevrie sells at the Xenogen store on Myrellion. It turns Steele into a
   dzaan, using the game's own dzaan parts (the ones Jasvalla, Ardia, Kaska and Nevrie have):
   smooth dark skin, colorful hair with matching eyes, long triangular dzaan ears, the dzaan face,
   arms and tiptoeing legs, no tail, and the game's own dzaan cock.

   - Where: Nevrie's shop at the Xenogen store on Myrellion sells "Honeyfruit" (long name
     "Heloith Honeyfruit", a food item), 1,500 credits each.
   - Eat it from your inventory. Like the game's Amber Seed, one Honeyfruit makes 1 to 4 changes,
     picked at random from what's left for you, in three stages:
       1. Smooth dark skin (and no beard), colorful hair, eyes that match the hair, long
          triangular dzaan ears, and some height (2 to 4 inches a change, up to 6' 2").
       2. Once you have the skin and ears: the dzaan face, dzaan arms, two tiptoeing dzaan legs
          (taur and naga bodies become two legs), no tail, wider hips, and the genitals (below).
       3. Once you have the dzaan face: the Dzaan Allure perk. An alpha (a Steele with a cock)
          grows keratin horns that lengthen up to four inches. A beta (no cock) gets spots or
          stripes instead, and loses any horns. It also sheds non-dzaan horns, antennae, gills
          and (unless you switch it off in the settings) wings.
     It never touches breasts.
   - Genitals: cocks become the game's own dzaan cock (nubbed with smooth keratin), growing to
     at least 9 inches; a Steele with a cock and no balls gets two. Pussies become dzaan pussies,
     new to the game and added by this mod: deep (long vaginal canal, +50 capacity), wet, with a
     larger clit. The game describes them as dzaan. Synthetic parts and a Goo Crotch are left
     alone. Before removing this mod, use TN Mod Settings > Dzaan > "Make dzaan pussies human",
     or the game won't know how to describe them.
   - Addictive seed: a dzaan alpha's cum carries the race's mildly addictive compounds. With the
     Dzaan Allure perk and a cock, Steele's seed is addictive unless a suppressant is active
     (a "Cumpressionine" status effect, or window.tnCumpressionine saying so). The Look screen
     says which. The game has no way for other characters to get addicted to Steele, so this
     only changes text and the Dzaan Allure move.
   - Race: the game already has a dzaan race, and calls you "dzaan" on its own once enough of
     the look is there. This mod adds nothing to the race list.
   - Dzaan Allure (needs TN_CombatHooks.mod): a tease in combat for a Steele with the perk,
     10 energy. Pheromone lust damage; an alpha whose seed is addictive adds drug lust damage.
   - Settings (TN Mod Settings > Dzaan): "Shed wings" On/Off (default On).
   - Turned off (Android switch): Nevrie stops selling it and the Dzaan Allure button hides.
     Fruit and changes stay.
   - Everything else it changes is the game's own body data, so those changes stay if you
     remove this mod. Remove any Honeyfruit from your inventory before removing the mod.
   Written by Claude at TechyNest's behest.
   Console: tnDzaan._eat(n), tnDzaan._available(), tnDzaan._stage(), tnDzaan.status(),
            tnDzaan.seedAddictive(), tnDzaan.isAlpha() */
(function () {
    "use strict";
    if (window.tnDzaan) return;

    var MOD_ID = "TN_Dzaan";
    var NAME = "Dzaan";
    var ITEM_CLASS = "TnDzaanHoneyfruit";
    var SHORT = "Honeyfruit";
    var LONG = "Heloith Honeyfruit";
    var PRICE = 1500;
    var SELLER = "Nevrie";
    var STORE = "tnDzaanSettings";
    var PERK = "Dzaan Allure";
    var PERK_DESC = "Your dzaan body draws the eye, and your scent does the rest. In combat, Dzaan Allure is a pheromone tease; as an alpha whose seed isn’t suppressed, it carries your race’s addictive edge too.";
    var ENERGY = 10;
    var SUPPRESSANT = "Cumpressionine";

    var MIN_HEIGHT = 74;                 // 6' 2", the codex's shortest dzaan
    var DARK_TONES = ["brown", "bronze", "caramel", "chocolate", "ebony", "dark", "dark brown", "mahogany", "umber", "cocoa", "coffee", "dusky", "russet", "copper", "sienna"];
    var NEW_TONES = ["brown", "bronze", "caramel", "chocolate"];
    // Hair colors from the game's dzaan, plus a few more; eyes match the hair.
    var HAIR = {
        "blue": "blue",
        "strawberry blonde": "rose-pink",
        "reddish purple": "violet",
        "platinum": "silver",
        "teal": "teal",
        "crimson": "crimson",
        "violet": "violet",
        "emerald green": "emerald"
    };
    var MARK_SPOTS = 2;                  // GLOBAL.ACCENT_MARKINGS[2] = spots
    var MARK_STRIPES = 1;                // GLOBAL.ACCENT_MARKINGS[1] = stripes
    var MARK_COLOR = "dark brown";
    var MIN_COCK = 9;                    // the codex: 9 to 11 inches
    var MIN_HIPS = 10;
    var PUSSY_CAPACITY = 50;
    var MIN_CLIT = 1;

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Dzaan] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Dzaan] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function G() { return window.GLOBAL || {}; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function chance(n) { return Math.floor(Math.random() * n) === 0; }
    function parse(text) { return P(function () { return typeof window.ParseText === "function" ? window.ParseText(text) : text; }, text); }
    function unlocked(c, fn) {
        var args = [].slice.call(arguments, 2);
        return P(function () { return typeof c[fn] !== "function" || c[fn].apply(c, args) !== false; }, true);
    }
    function lockedLine(c, fn, dflt) {
        return P(function () { return typeof c[fn] === "function" ? c[fn]() : dflt; }, dflt) || dflt;
    }
    function isDzaan(t) { return t === G().TYPE_DZAAN; }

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
    function hasCock(c) { return P(function () { return c.cocks.length > 0; }, false); }
    function isAlpha(c) { return hasCock(c); }
    function hasDzaanSkin(c) {
        return c.skinType === G().SKIN_TYPE_SKIN && DARK_TONES.indexOf(String(c.skinTone || "").toLowerCase()) !== -1;
    }
    function hasDzaanEars(c) { return isDzaan(c.earType); }
    function hasDzaanHair(c) { return c.hairType === G().HAIR_TYPE_REGULAR && Object.prototype.hasOwnProperty.call(HAIR, c.hairColor); }
    function eyeFor(c) { return HAIR[c.hairColor] || null; }
    function markings(c) {
        return P(function () { return c.hasStatusEffect("Body Markings") ? c.statusEffectv1("Body Markings") : 0; }, 0);
    }
    function hasBetaMarks(c) { var m = markings(c); return (m === MARK_SPOTS || m === MARK_STRIPES) && c.skinAccent === MARK_COLOR; }
    function stage(c) {
        if (!hasDzaanSkin(c) || !hasDzaanEars(c)) return 1;
        return isDzaan(c.faceType) ? 3 : 2;
    }
    function dzaanCock(k) { return !!k && isDzaan(k.cType); }
    function dzaanPussy(v) { return !!v && isDzaan(v.type); }
    function cocksToChange(c) {
        var out = [];
        P(function () { (c.cocks || []).forEach(function (k, i) {
            if (!dzaanCock(k) ? unlocked(c, "cockTypeUnlocked", i, G().TYPE_DZAAN)
                : k.cLengthRaw < MIN_COCK && unlocked(c, "cockLengthUnlocked", i, MIN_COCK)) out.push(i);
        }); });
        return out;
    }
    function vaginasToChange(c) {
        var out = [];
        P(function () { (c.vaginas || []).forEach(function (v, i) {
            if (!dzaanPussy(v) && unlocked(c, "vaginaTypeUnlocked", i, G().TYPE_DZAAN)) out.push(i);
        }); });
        return out;
    }
    function needsBalls(c) { return hasCock(c) && c.balls === 0 && unlocked(c, "ballsUnlocked", 2); }

    // ---------------------------------------------------------------------------
    // Addictive seed
    // ---------------------------------------------------------------------------
    function suppressed(c) {
        if (P(function () { return c.hasStatusEffect(SUPPRESSANT); }, false)) return true;
        var api = window.tnCumpressionine;
        if (!api) return false;
        return ["active", "isActive", "suppressed", "isSuppressed"].some(function (k) {
            return typeof api[k] === "function" && P(function () { return api[k](c) === true; }, false);
        });
    }
    function seedAddictive(c) {
        c = c || window.pc;
        if (!c) return false;
        return P(function () { return c.hasPerk(PERK); }, false) && hasCock(c) && !suppressed(c);
    }

    var CHANGES = [
        // ---- Stage 1: skin, hair, eyes, ears, height ----
        {
            id: "skin", stage: 1,
            ok: function (c) { return !hasDzaanSkin(c) || P(function () { return c.hasBeard(); }, false); },
            open: function (c) { return hasDzaanSkin(c) || (unlocked(c, "skinTypeUnlocked", G().SKIN_TYPE_SKIN) && !P(function () { return c.hasStatusEffect("Gel Body"); }, false)); },
            locked: function (c) { return lockedLine(c, "skinTypeLockedMessage", "Your skin prickles, but nothing changes."); },
            run: function (c) {
                var t = "";
                if (!hasDzaanSkin(c)) {
                    var tone = pick(NEW_TONES);
                    var covered = c.skinType !== G().SKIN_TYPE_SKIN;
                    t = covered
                        ? parse("Your [pc.skinFurScales] itches all over at once, then loosens and sheds away in drifts, leaving smooth, bare skin underneath.")
                        : "A warm flush spreads across your skin, like you’ve been lying in the sun all afternoon.";
                    t += " The color deepens and evens out to a rich, glowing <b>" + tone + "</b>, flawless from head to toe.";
                    c.skinType = G().SKIN_TYPE_SKIN;
                    P(function () { c.clearSkinFlags(); });
                    if (unlocked(c, "skinToneUnlocked", tone)) c.skinTone = tone;
                }
                if (P(function () { return c.hasBeard(); }, false)) {
                    t += (t ? " " : "") + "Your beard itches, then falls out in soft clumps, and your jaw is left smooth. Dzaan don’t grow hair anywhere but their heads.";
                    P(function () { c.removeBeard(); });
                }
                return t + " <b>You now have smooth, dark dzaan skin!</b>";
            }
        },
        {
            id: "hair", stage: 1,
            ok: function (c) { return !hasDzaanHair(c); },
            open: function (c) { return unlocked(c, "hairTypeUnlocked", G().HAIR_TYPE_REGULAR); },
            locked: function (c) { return lockedLine(c, "hairTypeLockedMessage", "Your scalp itches, but nothing changes."); },
            run: function (c) {
                var color = pick(Object.keys(HAIR));
                var t = P(function () { return c.hasHair(); }, false)
                    ? parse("Your scalp tingles, and your [pc.hair] goes soft and glossy.")
                    : "Your bare scalp tingles, and soft, glossy hair spills out of it.";
                c.hairType = G().HAIR_TYPE_REGULAR;
                c.hairColor = color;
                if (c.hairLength < 6 && unlocked(c, "hairLengthUnlocked", 6)) c.hairLength = 6;
                return t + " The color runs out from the roots in a bright wave, leaving it all a vivid <b>" + color + "</b>, the kind of color dzaan wear without a second thought. <b>You now have " + color + " hair!</b>";
            }
        },
        {
            id: "eyes", stage: 1,
            ok: function (c) { return hasDzaanHair(c) && (c.eyeColor !== eyeFor(c) || c.eyeType !== G().TYPE_HUMAN); },
            open: function (c) { return unlocked(c, "eyeColorUnlocked", eyeFor(c)) && unlocked(c, "eyeTypeUnlocked", G().TYPE_HUMAN); },
            locked: function (c) { return lockedLine(c, "eyeColorLockedMessage", "Your eyes water, but nothing changes."); },
            run: function (c) {
                var eye = eyeFor(c), shape = c.eyeType !== G().TYPE_HUMAN;
                c.eyeColor = eye;
                c.eyeType = G().TYPE_HUMAN;
                return "Your eyes sting, and you blink hard." + (shape ? " When they clear, your eyes have settled into a plain, rounded shape, with round pupils," : " When they clear,") + " your irises have taken on a bright <b>" + eye + "</b> shade to match your hair, just like a dzaan’s.";
            }
        },
        {
            id: "ears", stage: 1,
            ok: function (c) { return !hasDzaanEars(c) || c.earLength < 4; },
            open: function (c) { return unlocked(c, "earTypeUnlocked", G().TYPE_DZAAN); },
            locked: function (c) { return lockedLine(c, "earTypeLockedMessage", "Your ears ring, but nothing changes."); },
            run: function (c) {
                c.earType = G().TYPE_DZAAN;
                c.earLength = 4;
                P(function () { c.clearEarFlags(); });
                return parse("Your ears pop and stretch. They slide to the sides of your head, smooth and bare, and draw out into long, elegant triangles that point outward and twitch at every sound. <b>You now have long, triangular dzaan ears!</b>");
            }
        },
        {
            id: "height", stage: 1,
            ok: function (c) { return c.tallness < MIN_HEIGHT; },
            open: function (c) { return unlocked(c, "tallnessUnlocked", Math.min(MIN_HEIGHT, c.tallness + 4)); },
            locked: function (c) { return lockedLine(c, "tallnessLockedMessage", "Your bones ache, but you stay the same height."); },
            run: function (c) {
                var grow = Math.min(MIN_HEIGHT - c.tallness, 2 + Math.floor(Math.random() * 3));
                c.tallness += grow;
                return "A deep ache runs up your spine, and you feel each vertebra settle a little farther from the last. When it fades, you stand " + grow + (grow === 1 ? " inch" : " inches") + " taller, your torso longer and more sinuous. <b>You’re now " + parse("[pc.height]") + " tall!</b>";
            }
        },
        // ---- Stage 2: the dzaan body ----
        {
            id: "face", stage: 2,
            ok: function (c) { return !isDzaan(c.faceType) || P(function () { return c.hasMuzzle(); }, false); },
            open: function (c) { return unlocked(c, "faceTypeUnlocked", G().TYPE_DZAAN); },
            locked: function (c) { return lockedLine(c, "faceTypeLockedMessage", "Your face tingles, but holds its shape."); },
            run: function (c) {
                var t = P(function () { return c.hasMuzzle(); }, false)
                    ? parse("Your [pc.face] aches, and your muzzle draws back and flattens into a human-shaped face.")
                    : "Your face tingles and tightens, and your features sharpen into something a little more exotic.";
                c.faceType = G().TYPE_DZAAN;
                c.faceFlags = [];
                return t + " Small, smooth spots of keratin rise along your forehead, around your eyes and over your cheekbones, hard and glossy to the touch. <b>You now have a dzaan face!</b>";
            }
        },
        {
            id: "arms", stage: 2,
            ok: function (c) { return !isDzaan(c.armType); },
            open: function (c) { return unlocked(c, "armTypeUnlocked", G().TYPE_DZAAN); },
            locked: function (c) { return lockedLine(c, "armTypeLockedMessage", "Your arms tingle, but nothing changes."); },
            run: function (c) {
                c.armType = G().TYPE_DZAAN;
                c.armFlags = [];
                return "Your arms tingle as they smooth out into long, graceful limbs with human hands. Hard spots of keratin rise over your shoulders and elbows, and your nails darken and lengthen a little. <b>You now have dzaan arms!</b>";
            }
        },
        {
            id: "legs", stage: 2,
            ok: function (c) { return !isDzaan(c.legType) || c.legCount !== 2; },
            open: function (c) { return unlocked(c, "legTypeUnlocked", G().TYPE_DZAAN) && unlocked(c, "legCountUnlocked", 2); },
            locked: function (c) { return lockedLine(c, "legTypeLockedMessage", "Your legs tingle, but nothing changes."); },
            run: function (c) {
                var reshape = c.legCount !== 2 ? " Your lower body pulls in and splits until you stand on just two legs." : "";
                c.legType = G().TYPE_DZAAN;
                c.legCount = 2;
                c.genitalSpot = 0;
                c.legFlags = [G().FLAG_PLANTIGRADE];
                return parse("A deep ache settles in your [pc.legs], and you sit down hard." + reshape + " Your legs stretch long and lean, with keratin spots over your knees and feet, and your heels lift until you’re resting on the balls of your feet. When you stand again, you tiptoe without thinking about it, hips swaying. <b>You now have dzaan legs!</b>");
            }
        },
        {
            id: "noTail", stage: 2,
            ok: function (c) { return P(function () { return c.hasTail(); }, false); },
            open: function (c) { return unlocked(c, "tailCountUnlocked", 0); },
            locked: function (c) { return lockedLine(c, "tailTypeLockedMessage", "Your tailbone twitches, but nothing changes."); },
            run: function (c) {
                var t = parse("Your [pc.tails] " + (c.tailCount > 1 ? "go" : "goes") + " numb, then shrink" + (c.tailCount > 1 ? "" : "s") + " back toward your spine until nothing is left but smooth skin. <b>You no longer have a tail.</b>");
                c.removeTails();
                return t;
            }
        },
        {
            id: "hips", stage: 2,
            ok: function (c) { return c.hipRatingRaw < MIN_HIPS; },
            open: function (c) { return unlocked(c, "hipRatingUnlocked", MIN_HIPS); },
            locked: function (c) { return lockedLine(c, "hipRatingLockedMessage", "Your hips ache, but nothing changes."); },
            run: function (c) {
                c.hipRatingRaw = Math.min(MIN_HIPS, c.hipRatingRaw + 2 + Math.floor(Math.random() * 3));
                return parse("Your pelvis creaks and spreads, and your hips flare out to match your longer torso. <b>You now have [pc.hips]!</b>");
            }
        },
        {
            id: "genitals", stage: 2,
            ok: function (c) { return installGenitals() && (cocksToChange(c).length + vaginasToChange(c).length > 0 || needsBalls(c)); },
            open: function () { return true; },
            run: function (c) {
                var ks = cocksToChange(c), vs = vaginasToChange(c), t = "A slow, heavy heat gathers in your groin.";
                var many = c.cocks.length > 1, what = [], grew = false;
                if (ks.length) {
                    ks.forEach(function (i) {
                        var k = c.cocks[i];
                        if (!dzaanCock(k)) c.shiftCock(i, G().TYPE_DZAAN);
                        k = c.cocks[i];
                        if (k.cLengthRaw < MIN_COCK && unlocked(c, "cockLengthUnlocked", i, MIN_COCK)) { k.cLengthRaw = MIN_COCK; grew = true; }
                    });
                    t += many
                        ? " Your cocks throb and reshape, smoothing out along their lengths until rows of darker, glassy keratin nubs rise along each one." + (grew ? " The shorter ones swell longer, too, to a proper dzaan alpha’s length." : "")
                        : " Your cock throbs and reshapes, smoothing out along its length until rows of darker, glassy keratin nubs rise along it." + (grew ? " It swells longer, too, to a proper dzaan alpha’s length." : "");
                    what.push(ks.length > 1 ? "dzaan cocks" : "a dzaan cock");
                }
                if (needsBalls(c)) {
                    c.balls = 2;
                    if (c.ballSizeRaw < 4) c.ballSizeRaw = 4;
                    t += " Below, your skin tightens and drops into a smooth sack holding two plump balls, already heavy with seed.";
                    what.push("two plump balls");
                }
                if (vs.length) {
                    vs.forEach(function (i) { c.shiftVagina(i, G().TYPE_DZAAN); });
                    t += (ks.length ? " Deeper still, your " : " Your ") + (vs.length > 1 || c.vaginas.length > 1 ? "pussies clench" : "pussy clenches") +
                        " and draw" + (vs.length > 1 || c.vaginas.length > 1 ? "" : "s") + " deeper inside you, the canal stretching longer to fill your longer torso, while your clit swells big and sensitive.";
                    what.push(vs.length > 1 ? "deep dzaan pussies" : "a deep dzaan pussy");
                }
                return parse(t + " <b>You now have " + what.join(" and ") + "!</b>");
            }
        },
        // ---- Stage 3: allure, horns or markings, shedding ----
        {
            id: "allure", stage: 3,
            ok: function (c) { return !P(function () { return c.hasPerk(PERK); }, false); },
            open: function () { return true; },
            run: function (c) {
                c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC);
                return "A sweet, heady scent rises off your skin and lingers, and you catch yourself rolling your hips as you move. Every glance that lands on you seems to stay a little longer than it should. (<b>Perk Gained: Dzaan Allure</b> - " + PERK_DESC + ")";
            }
        },
        {
            id: "horns", stage: 3,
            ok: function (c) { return isAlpha(c) && (!isDzaan(c.hornType) || c.horns !== 2 || c.hornLength < 4); },
            open: function (c) { return unlocked(c, "hornTypeUnlocked", G().TYPE_DZAAN); },
            locked: function (c) { return lockedLine(c, "hornTypeLockedMessage", "Your forehead aches, but nothing changes."); },
            run: function (c) {
                var t;
                if (!isDzaan(c.hornType) || c.horns !== 2) {
                    t = P(function () { return c.hasHorns(); }, false)
                        ? parse("Your [pc.horns] loosen and fall away, and two smooth bumps rise in their place.")
                        : "Your forehead throbs, and two smooth bumps rise above your brows.";
                    c.hornType = G().TYPE_DZAAN;
                    c.horns = 2;
                    c.hornLength = 1;
                    return t + " They harden into glossy keratin nubs, an alpha’s mark. <b>You now have two small dzaan horns!</b>";
                }
                c.hornLength = Math.min(4, c.hornLength + 1);
                return "Your forehead throbs, and your keratin horns push out a little farther, " + (c.hornLength >= 4 ? "curving back over your hair." : "curving up as they grow.") + " <b>Your dzaan horns are now about " + c.hornLength + " inches long!</b>";
            }
        },
        {
            id: "betaMarks", stage: 3,
            ok: function (c) { return !isAlpha(c) && !hasBetaMarks(c); },
            open: function () { return true; },
            run: function (c) {
                var spots = chance(2);
                P(function () { c.clearAccentMarkings(true); });
                c.createStatusEffect("Body Markings", spots ? MARK_SPOTS : MARK_STRIPES, 0, 0, 0);
                c.skinAccent = MARK_COLOR;
                return spots
                    ? "Your skin prickles in little patches down your shoulders, back and thighs. Each one darkens into a neat, round spot, like a dzaan beta’s. <b>You now have dark brown spots!</b>"
                    : "Your skin prickles in long lines down your shoulders, back and thighs. Each one darkens into a sleek stripe, like a dzaan beta’s. <b>You now have dark brown stripes!</b>";
            }
        },
        {
            id: "noWings", stage: 3,
            ok: function (c) { return settings.shedWings && c.wingCount > 0; },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your [pc.wings] go limp and heavy against your back. They shrivel and drop away, and the skin closes over smooth where they were. <b>You no longer have wings.</b>");
                c.shiftWings(0, 0);
                return t;
            }
        },
        {
            id: "noHorns", stage: 3,
            ok: function (c) { return P(function () { return c.hasHorns(); }, false) && !isAlpha(c); },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your scalp throbs around your [pc.horns]. They loosen and fall away, and your skin closes over smooth. Dzaan betas don’t grow horns. <b>You no longer have horns.</b>");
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
                return "The sides of your neck tighten, and your gills seal over under smooth skin. <b>You no longer have gills.</b>";
            }
        }
    ];
    function available(c) {
        installGenitals();
        var st = stage(c), open = [], locked = [];
        CHANGES.forEach(function (ch) {
            if (ch.stage > st || !P(function () { return ch.ok(c); }, false)) return;
            if (P(function () { return ch.open(c); }, false)) open.push(ch);
            else locked.push(ch);
        });
        return { open: open, locked: locked };
    }
    function changeCount() { return 1 + (chance(2) ? 1 : 0) + (chance(3) ? 1 : 0) + (chance(4) ? 1 : 0); }

    function eat(c, count) {
        var parts = [];
        parts.push("You peel back the Honeyfruit’s thin, dusky skin and bite into the golden flesh. It’s soft and syrupy, sweeter than anything has a right to be, with a heady floral finish that lingers on your tongue. By the time you’ve licked the juice off your fingers, a languid warmth is spreading through you.");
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
            else parts.push("The warmth settles into a pleasant, lazy glow, and nothing else happens. You’re already as much of a dzaan as the fruit can make you.");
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
        try { chunks.push([["tn-dzaan-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
    function itemClass() { return window.TnDzaanItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnDzaanItem) return window.TnDzaanItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Dzaan item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnDzaanItem || null;
    }
    var TOOLTIP = "A plump, teardrop-shaped fruit with thin, dusky purple skin, grown in the warm valleys of Heloith IV, the dzaan homeworld. It smells of honey and flowers. A little sticker on the stem reads <i>“HELOITH HONEYFRUIT: a taste of the Wonder World.”</i>\n\nXenogen’s import label says it’s a traditional dzaan treat that can reshape off-worlders toward the dzaan form: dark skin, bright hair, long ears and a taller frame a few fruits at a time. Further down: <i>“Alpha users: seed may become mildly habit-forming to partners. Suppressants sold separately.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnDzaanItem = existing; return; }
        class TnDzaanHoneyfruit extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.FOOD;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a Heloith Honeyfruit";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.targetsSelf = true;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returns false: the game takes one fruit and puts up its own Next button.
            useFunction(target) {
                var c = target || window.pc;
                window.clearOutput();
                P(function () { window.clearBust(); });
                if (!c || P(function () { return c.getClassName(); }, "") !== "PlayerCharacter") {
                    window.output("The Honeyfruit is meant for you. Better keep it for yourself.");
                    return false;
                }
                window.output(eat(c));
                return false;
            }
        }
        Object.defineProperty(TnDzaanHoneyfruit, "name", { value: ITEM_CLASS });
        new TnDzaanHoneyfruit();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnDzaanHoneyfruit);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnDzaanHoneyfruit);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnDzaanHoneyfruit;
        window.TnDzaanItem = TnDzaanHoneyfruit;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Dzaan pussies: the game has dzaan cocks but no dzaan pussy, so add one and tell the
    // game how to describe it. The game's own code handles every other type unchanged.
    // ---------------------------------------------------------------------------
    var genitalsDone = false;
    function ownerOf(obj, key) {
        for (var p = obj, i = 0; p && i < 20; p = Object.getPrototypeOf(p), i++) if (Object.prototype.hasOwnProperty.call(p, key)) return p;
        return null;
    }
    function wrapMethod(proto, key, make) {
        if (!proto || typeof proto[key] !== "function" || proto[key].__tnDzaan) return;
        var orig = proto[key], w = make(orig);
        w.__tnDzaan = true;
        w.__tnOriginal = orig;
        proto[key] = w;
    }
    function borrowHuman(v, fn) {
        var text;
        v.type = G().TYPE_HUMAN;
        try { text = fn(); } finally { v.type = G().TYPE_DZAAN; }
        return text;
    }
    function dzaanWords(text) {
        return String(text).replace(/\bhuman\b/g, "dzaan").replace(/\bterran\b/g, "dzaan");
    }
    // Every prototype in the chain that has its own copy (Steele's class overrides some of
    // the base creature's), so a later save load still finds the wrapped one.
    function wrapAll(obj, key, make) {
        var n = 0;
        for (var p = obj, i = 0; p && i < 20; p = Object.getPrototypeOf(p), i++) {
            if (Object.prototype.hasOwnProperty.call(p, key) && typeof p[key] === "function") { wrapMethod(p, key, make); n++; }
        }
        return n;
    }
    function installGenitals() {
        var g = G(), pc = window.pc;
        if (g.TYPE_DZAAN === undefined || !pc || !pc.vaginas) return genitalsDone;
        return P(function () {
            // GLOBAL itself is frozen, but its type lists aren't.
            if (g.VALID_VAGINA_TYPES && g.VALID_VAGINA_TYPES.indexOf(g.TYPE_DZAAN) < 0) g.VALID_VAGINA_TYPES.push(g.TYPE_DZAAN);
            var a = wrapAll(pc, "shiftAnyVagina", function (orig) {
                return function (v, t) {
                    if (!isDzaan(t) || !v) return orig.apply(this, arguments);
                    v.type = t;
                    v.clearFlags();
                    v.clits = 1;
                    var self = this;
                    v.vaginaColor = P(function () { return self.getCockColorForType(G().TYPE_DZAAN); }, "pink");
                    if (v.wetnessRaw < 2) v.wetnessRaw = 2;
                    if (v.bonusCapacity < PUSSY_CAPACITY) v.bonusCapacity = PUSSY_CAPACITY;
                    if (this.clitLength < MIN_CLIT) this.clitLength = MIN_CLIT;
                };
            });
            var b = wrapAll(pc, "vaginaNoun2", function (orig) {
                return function (v) {
                    if (!v || !isDzaan(v.type)) return orig.apply(this, arguments);
                    var self = this, args = arguments;
                    return dzaanWords(borrowHuman(v, function () { return orig.apply(self, args); }));
                };
            });
            if (!a || !b) return false;
            if (!genitalsDone) dbg("dzaan pussies ready");
            genitalsDone = true;
            return true;
        }, false);
    }
    (function waitForGenitals() {
        if (!installGenitals()) setTimeout(waitForGenitals, 1000);
    })();
    setInterval(installGenitals, 5000);

    // The Look screen: describe dzaan pussies with the game's human wording (renamed), and add
    // a line about Steele's seed for a dzaan alpha.
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function seedLine(c) {
        if (!P(function () { return c.hasPerk(PERK); }, false) || !hasCock(c)) return "";
        return seedAddictive(c)
            ? "\n\nLike any dzaan alpha’s, your seed is laced with mildly addictive compounds. Anyone who takes a load from you may find themselves craving the next one."
            : "\n\nYour dzaan seed would normally be mildly addictive, but your suppressant is keeping it harmless for now.";
    }
    function hookAppearance() {
        var orig = window.appearance;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnDzaanLook")) return true;
        var wrapped = function (c) {
            var isPC = P(function () { return c.getClassName() === "PlayerCharacter"; }, false);
            var swapped = [], oldOut = window.output, outSwapped = false;
            try {
                // While the Look screen runs, dzaan pussies read as human ones; each "human"
                // in the text becomes "dzaan".
                P(function () { (c && c.vaginas || []).forEach(function (v) { if (dzaanPussy(v)) { v.type = G().TYPE_HUMAN; swapped.push(v); } }); });
                if (swapped.length && typeof oldOut === "function") {
                    window.output = function (t) { var a = [].slice.call(arguments); if (typeof t === "string") a[0] = t.replace(/\bhuman (vagina|pussy|cunt|slit|twat|nether|snatch|honeypot)/g, "dzaan $1"); return oldOut.apply(this, a); };
                    outSwapped = true;
                }
                return orig.apply(this, arguments);
            } finally {
                if (outSwapped && window.output !== oldOut) window.output = oldOut;
                swapped.forEach(function (v) { v.type = G().TYPE_DZAAN; });
                if (isPC && modOn()) { var line = seedLine(c); if (line) P(function () { window.output(line); }); }
            }
        };
        wrapped.__tnDzaanLook = true;
        wrapped.__tnOriginal = orig;
        window.appearance = wrapped;
        return true;
    }
    (function waitForLook() {
        if (!hookAppearance()) setTimeout(waitForLook, 1000);
    })();
    setInterval(function () { if (window.appearance && !tnWrapped(window.appearance, "__tnDzaanLook")) hookAppearance(); }, 5000);

    // Before removing the mod: turn dzaan pussies into the game's human ones.
    function makeHuman(c) {
        var n = 0;
        installGenitals();
        P(function () {
            (c.vaginas || []).forEach(function (v, i) {
                if (dzaanPussy(v)) { c.shiftVagina(i, G().TYPE_HUMAN); n++; }
            });
        });
        return n;
    }

    // ---------------------------------------------------------------------------
    // Nevrie's shop
    // ---------------------------------------------------------------------------
    function isSeller(keeper) {
        if (!keeper) return false;
        return P(function () { return keeper.getClassName(); }, "") === SELLER;
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnDzaan")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnDzaan = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnDzaan")) hookShop(); }, 5000);

    // ---------------------------------------------------------------------------
    // Dzaan Allure (needs TN_CombatHooks.mod)
    // ---------------------------------------------------------------------------
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, P(function () { return c.short; }, "your foe")); }
    function damageCollection(values) {
        var TC = window.TnTypeCollection;
        if (!TC && window.pc && typeof window.pc.getHPResistances === "function") TC = window.pc.getHPResistances().constructor;
        return new TC(values);
    }
    function variance(n) { return Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3))); }
    function allureImpl(allies, hostiles, attacker, target) {
        var isPC = P(function () { return attacker.getClassName() === "PlayerCharacter"; }, false);
        var tName = nameOf(target);
        var addictive = seedAddictive(attacker);
        if (isPC) {
            window.combatOutput("You roll your hips and stretch up onto your toes, letting your sweet dzaan scent drift toward " + tName + "." +
                (addictive ? " There’s something deeper in it too, the heady, habit-forming musk of an alpha." : ""), null, attacker);
        } else {
            window.combatOutput(cap(nameOf(attacker)) + " sways closer, wrapped in a sweet, heady scent.", null, attacker);
        }
        var lib = P(function () { return attacker.libido(); }, 20);
        var lvl = P(function () { return attacker.level; }, 1);
        var values = { pheromone: variance(5 + lvl * 1.5 + lib / 10) };
        if (addictive) values.drug = variance(3 + lvl);
        window.applyDamage({ baseDamage: damageCollection(values), attacker: attacker, target: target, outputMinimal: true });
        return 1;
    }
    var abilityDone = false;
    function canAllure(c) { return P(function () { return modOn() && c.hasPerk(PERK); }, false); }
    function registerAbility() {
        var CA = window.TnCombatAttacks;
        var SCA = window.TnSingleCombatAttack;
        if (!CA || !SCA || !Array.isArray(CA.a)) return false;
        if (CA.TnDzaanAllure) return true;
        var a = new SCA();
        a.ButtonName = "Dzaan Allure";
        a.TooltipTitle = "Dzaan Allure";
        a.TooltipBody = "Sway and let your dzaan scent do the work: pheromone lust damage, plus drug lust damage if you’re an alpha whose seed isn’t suppressed. Needs the Dzaan Allure perk.";
        a.EnergyCost = ENERGY;
        a.RequiresPerk = PERK;
        a.RequiresTarget = true;
        a.SetAttackTypeFlags(SCA.ATF_SPECIAL);
        a.Implementor = allureImpl;
        a.ExtendedDisplayabilityCheck = function (c) { return canAllure(c); };
        CA.TnDzaanAllure = a;
        CA.a.push(a);
        return true;
    }
    (function waitForCombat(tries) {
        try { if (registerAbility()) { abilityDone = true; dbg("Dzaan Allure ready"); return; } } catch (err) { dbg("Dzaan Allure: " + (err && err.message || err)); }
        if (tries < 360) setTimeout(function () { waitForCombat(tries + 1); }, 500);
        else dbg("TN_CombatHooks.mod isn't loaded, so the Dzaan Allure button can't be added. The rest works.");
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastHuman = "";
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var allure = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Nevrie sells Heloith Honeyfruit (" + PRICE.toLocaleString() + " credits, a food item) at the Xenogen store on Myrellion. Eat it from your inventory to become a dzaan, a few changes at a time: smooth dark skin, colorful hair with matching eyes, long triangular ears and a taller frame, then the dzaan face, arms and tiptoeing legs, no tail and wider hips. With enough of the look, the game calls you a <b>dzaan</b>." +
            " Along the way it turns cocks into the game’s keratin-nubbed <b>dzaan cocks</b> and pussies into deep <b>dzaan pussies</b>." +
            "<br><br>Once you have the dzaan face, a fruit can give you <b>Dzaan Allure</b>, which unlocks the <b>Dzaan Allure</b> tease in combat (" + ENERGY + " energy, needs TN_CombatHooks.mod). An alpha (with a cock) grows keratin horns; a beta (no cock) gets spots or stripes instead. Later fruits also shed antennae and gills.";
        html += MK.check("wings", settings.shedWings, "Shed wings", settings.shedWings ? "Later fruits shed your wings." : "The fruit leaves your wings alone.");
        html += MK.status("Steele right now: " + race + (allure ? ", has Dzaan Allure" : "") + (allure && hasCock(pc) ? (seedAddictive(pc) ? ", seed addictive." : ", seed suppressed.") : ".") +
            "<br>Dzaan Allure button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".");
        var bits = P(function () { return pc.vaginas.filter(dzaanPussy).length; }, 0);
        html += MK.heading("Before removing this mod") + "Turn any dzaan pussies into the game’s human ones, or the game won’t know how to describe them. Dzaan cocks are the game’s own and stay. Steele has " + bits + " dzaan " + (bits === 1 ? "pussy" : "pussies") + " right now." + (lastHuman ? "<br>" + lastHuman : "");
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
        var allure = P(function () { return pc.hasPerk(PERK); }, false);
        var html = "Nevrie sells Heloith Honeyfruit (" + PRICE.toLocaleString() + " credits, a food item) at the Xenogen store on Myrellion. Eat it from your inventory to become a dzaan, a few changes at a time: smooth dark skin, colorful hair with matching eyes, long triangular ears and a taller frame, then the dzaan face, arms and tiptoeing legs, no tail and wider hips. With enough of the look, the game calls you a <b>dzaan</b>." +
            " Along the way it turns cocks into the game’s keratin-nubbed <b>dzaan cocks</b> and pussies into deep <b>dzaan pussies</b>." +
            "\n\nOnce you have the dzaan face, a fruit can give you <b>Dzaan Allure</b>, which unlocks the <b>Dzaan Allure</b> tease in combat (" + ENERGY + " energy, needs TN_CombatHooks.mod). An alpha (with a cock) grows keratin horns; a beta (no cock) gets spots or stripes instead. Later fruits also shed antennae and gills." +
            "\n\n<b>Shed wings: " + (settings.shedWings ? "On" : "Off") + "</b>\n" +
            (settings.shedWings ? "Later fruits shed your wings." : "The fruit leaves your wings alone.") +
            "\n\nSteele right now: " + race + (allure ? ", has Dzaan Allure" : "") + (allure && hasCock(pc) ? (seedAddictive(pc) ? ", seed addictive." : ", seed suppressed.") : ".") +
            "\nDzaan Allure button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".";
        var bits = P(function () { return pc.vaginas.filter(dzaanPussy).length; }, 0);
        html += "\n\n<b>Before removing this mod</b>, turn any dzaan pussies into the game’s human ones, or the game won’t know how to describe them. Dzaan cocks are the game’s own and stay. Steele has " + bits + " dzaan " + (bits === 1 ? "pussy" : "pussies") + " right now." + (lastHuman ? "\n" + lastHuman : "");
        html += '<button type="button" data-mod-act="wings">Shed wings: ' + (settings.shedWings ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="human">Make dzaan pussies human</button>';
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Nevrie's Heloith Honeyfruit: a dzaan transformation using the game's own dzaan parts, new dzaan pussies, plus the Dzaan Allure perk and tease.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "wings") { settings.shedWings = !settings.shedWings; save(); return true; }
                if (act === "human") {
                    var n = window.pc ? makeHuman(window.pc) : 0;
                    lastHuman = n ? "Done: " + n + " dzaan " + (n === 1 ? "pussy is" : "pussies are") + " human now." : "Nothing to change.";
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

    window.tnDzaan = {
        on: modOn,
        // For other mods (like a Cumpressionine pill): is this creature a dzaan alpha, and is
        // its seed addictive right now? A "Cumpressionine" status effect suppresses it.
        isAlpha: function (c) { c = c || window.pc; return !!c && P(function () { return c.hasPerk(PERK); }, false) && hasCock(c); },
        seedAddictive: seedAddictive,
        suppressed: function (c) { return suppressed(c || window.pc); },
        settings: function () { return { shedWings: settings.shedWings }; },
        status: function () {
            return { item: !!itemClass(), allure: abilityDone, genitals: genitalsDone, lastError: lastError && String(lastError) };
        },
        // for testing from the console
        _eat: function (count, c) { return eat(c || window.pc, count); },
        _available: function (c) { var a = available(c || window.pc); return { open: a.open.map(function (x) { return x.id; }), locked: a.locked.map(function (x) { return x.id; }) }; },
        _stage: function (c) { return stage(c || window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _allure: allureImpl,
        _canAllure: function (c) { return canAllure(c || window.pc); },
        _setShedWings: function (v) { settings.shedWings = !!v; save(); },
        _page: pageHtml,
        _genitals: installGenitals,
        _makeHuman: function (c) { return makeHuman(c || window.pc); }
    };
})();
