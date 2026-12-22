/* TN DryadSeed for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   A Xenogen Biotech transformative that Kelly sells at the Xenogen outpost on Mhen'ga. Its
   look comes from the femme Venus Pitchers in Mhen'ga's deep jungle: smooth pale-green skin,
   leafy hair, green eyes, viridian lips, dark green nipples, generous hips and an orchid
   blooming in your hair, with sap and nectar for fluids.

   - Where: Kelly's Shop at the Xenogen Biotech outpost (Esbeth, Mhen'ga) sells the
     "Dryad Seed" (inventory name "DryadSeed"), 1,500 credits each. The Shop button stays
     open even before Kelly has any of her own stock (TN_DryadSeed_v3.3.mod does that part).
   - Eat it from your inventory. Like the game's Amber Seed, one seed makes 1 to 4 changes,
     picked at random from what's left for you, in three stages:
       1. Smooth pale-green plant skin; leafy hair (grows out toward 24 inches); green eyes;
          a more feminine face (toward 95 femininity).
       2. Once you have the plant skin or the leaf hair: wider hips (up to 11), breasts up a
          cup at a time (up to E), dark green nipples, viridian lips that fill out a little,
          and a pussy if you don't have one (setting).
       3. Once you have both: an orchid blooms in your hair (the game's own "Hair Flower",
          the one Cerespirin gives), sap milk, sap cum, sweet nectar girlcum, a
          wetter pussy, and your cocks turn into Venus Pitcher cocks (setting).
       4. Once the orchid has bloomed: flowering vines on your arms, flower pussies (one at a
          time), fruity girlcum and cum (the sap and nectar ripen), sap-amber plant eyes and a
          leafy beard if you have a beard. It also sheds anything from another race that keeps
          the game from calling you a dryad: wings, horns, tails and antennae drop away, gills
          seal, and legs, talons, hooves, taur and naga bodies become two smooth human-shaped
          legs, with a human-shaped face, ears and tongue. Dryad horns and cockvine wings and
          tails are plant parts, so they stay. When it's done, the game calls you a dryad.
     It never removes a cock and never adds one.
   - Settings (Android Mods / TN Mod Settings > "Dryad Seed", saved on this device):
       Grow a pussy: On (default) lets stage 2 give you a pussy if you have none.
       Venus Pitcher cocks: On (default) lets stage 3 turn your cocks into Venus Pitcher cocks.
   - Turned off (Android switch): Kelly stops selling it. Seeds you already have still work.
   - Everything it changes is the game's own body data, so the changes stay if you ever
     remove this mod. Remove any seeds from your inventory before removing the mod.
   - Save-load: the mod hooks nothing on Steele, only the item and the shop, so loading a
     save (or starting a new game) needs nothing hooked again. */
(function () {
    "use strict";
    if (window.tnDryadSeed) return;

    var MOD_ID = "TN_DryadSeed";
    var NAME = "Dryad Seed";
    var ITEM_CLASS = "TnDryadSeed";
    var SHORT = "DryadSeed";
    var LONG = "Dryad Seed";
    var PRICE = 1500;
    var STORE = "tn.dryadSeed.v1";
    var SELLER = "Kelly";

    var SKIN_TONES = ["pale green", "pale green", "light green", "olive green"];
    var HAIR_COLORS = ["green", "green", "jungle green", "forest green"];
    var FLOWER_COLORS = ["yellow", "pink", "purple", "white"];
    var GREEN_EYES = ["green", "emerald", "jade", "peridot", "leaf green"];
    var MAX_HAIR = 24, MAX_HIPS = 11, MAX_CUP = 5, MAX_FEM = 95, MAX_WET = 4;

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [DryadSeed] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[DryadSeed] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function G() { return window.GLOBAL || {}; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function chance(n) { return Math.floor(Math.random() * n) === 0; }
    function parse(text) { return P(function () { return typeof window.ParseText === "function" ? window.ParseText(text) : text; }, text); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { growPussy: true, plantCocks: true };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.growPussy === false) s.growPussy = false;
            if (saved && saved.plantCocks === false) s.plantCocks = false;
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // The changes. Each one: ok(c) says whether it's left for this body, open(c) says
    // whether the game lets it happen (false gives the game's own "locked" line), and
    // run(c) makes the change and returns its text.
    // ---------------------------------------------------------------------------
    function plantSkin(c) { return c.skinType === G().SKIN_TYPE_PLANT; }
    function plantHair(c) { return c.hairType === G().HAIR_TYPE_PLANT; }
    function stage(c) {
        var s = plantSkin(c), h = plantHair(c);
        if (s && h) return P(function () { return c.hasStatusEffect("Hair Flower"); }, false) ? 4 : 3;
        return s || h ? 2 : 1;
    }
    function cup(c) { return P(function () { return c.breastRows[0].breastRatingRaw; }, 0); }
    function lactates(c) { return P(function () { return c.biggestTitSize() >= 1; }, false); }

    var CHANGES = [
        // ---- Stage 1 ----
        {
            id: "skin", stage: 1,
            ok: function (c) { return !plantSkin(c); },
            open: function (c) { return c.skinTypeUnlocked(G().SKIN_TYPE_PLANT); },
            locked: function (c) { return c.skinTypeLockedMessage(); },
            run: function (c) {
                var tone = pick(SKIN_TONES);
                var t = parse("A cool tingle spreads out from your stomach, like stepping into the shade of a jungle canopy on a hot day. It reaches your [pc.skinFurScales] and keeps going, and when you look down, " +
                    (P(function () { return c.hasFur() || c.hasScales() || c.hasFeathers(); }, false) ? "your [pc.skinFurScalesNounSimple] is drifting away in soft little clumps, leaving behind " : "you find ") +
                    "smooth, hairless skin the soft " + tone + " of a new leaf. It catches the light with a faint, healthy sheen, as if you’d been freshly oiled, and it feels <i>wonderful</i> to the touch. <b>You now have smooth " + tone + " plant skin, just like a Venus Pitcher’s!</b>");
                c.skinType = G().SKIN_TYPE_PLANT;
                c.skinTone = tone;
                c.clearSkinFlags();
                c.addSkinFlag(G().FLAG_SMOOTH);
                return t;
            }
        },
        {
            id: "hair", stage: 1,
            ok: function (c) { return !plantHair(c); },
            open: function (c) { return c.hairTypeUnlocked(G().HAIR_TYPE_PLANT); },
            locked: function (c) { return c.hairTypeLockedMessage(); },
            run: function (c) {
                var color = chance(10) ? "red" : pick(HAIR_COLORS);
                var t = "";
                if (P(function () { return c.hasHair(); }, false)) t += parse("Your scalp itches, then prickles, and your [pc.hair] slides loose and drifts to the ground around you. ");
                else t += "Your bare scalp itches, then prickles. ";
                c.hairType = G().HAIR_TYPE_PLANT;
                c.hairColor = color;
                if (c.hairLength < 8 && P(function () { return c.hairLengthUnlocked(8); }, true)) c.hairLength = 8;
                t += parse("Something pushes up in its place: dozens of slender stems that unfurl into long, glossy " + color + " leaves, layered as neatly as a Venus Pitcher’s tresses. You run your fingers through them and shiver; every single leaf can feel your touch. <b>You now have " + color + " leaves for hair!</b>");
                return t;
            }
        },
        {
            id: "hairLength", stage: 1,
            ok: function (c) { return plantHair(c) && c.hairLength < MAX_HAIR; },
            open: function (c) { return c.hairLengthUnlocked(Math.min(MAX_HAIR, c.hairLength + 3)); },
            locked: function (c) { return c.hairLengthLockedMessage(); },
            run: function (c) {
                c.hairLength = Math.min(MAX_HAIR, c.hairLength + 3 + Math.floor(Math.random() * 4));
                return parse("Your leafy hair rustles as new leaves unfurl at the ends of the old ones. By the time it settles, your [pc.hairColor] tresses fall " + (c.hairLength >= MAX_HAIR ? "all the way down your back, as long and lush as a Venus Pitcher’s" : "noticeably longer") + ". <b>Your leafy hair has grown longer.</b>");
            }
        },
        {
            id: "eyes", stage: 1,
            ok: function (c) { return GREEN_EYES.indexOf(String(c.eyeColor || "").toLowerCase()) < 0; },
            open: function (c) { return c.eyeColorUnlocked("green"); },
            locked: function (c) { return c.eyeColorLockedMessage(); },
            run: function (c) {
                c.eyeColor = "green";
                return parse("The world goes soft and bright for a moment, all sunlight through leaves. You blink it away, and the next reflective surface you pass shows you why: <b>your eyes are now a vivid jungle green.</b>");
            }
        },
        {
            id: "fem", stage: 1,
            ok: function (c) { return c.femininity < Math.min(MAX_FEM, P(function () { return c.femininityMax(); }, 100)); },
            open: function (c) { return c.femininityUnlocked(c.femininity + 1); },
            locked: function (c) { return c.femininityLockedMessage(); },
            run: function (c) {
                var room = Math.min(MAX_FEM, P(function () { return c.femininityMax(); }, 100)) - c.femininity;
                var t = P(function () { return c.modFem(Math.min(room, 5 + Math.floor(Math.random() * 4))); }, "");
                return "Your face tingles, softening the way a bud softens before it opens." + (t ? " " + String(t).replace(/^\s+/, "") : "");
            }
        },
        // ---- Stage 2: plant skin or leaf hair ----
        {
            id: "hips", stage: 2,
            ok: function (c) { return c.hipRatingRaw < MAX_HIPS; },
            open: function () { return true; },
            run: function (c) {
                c.hipRatingRaw = Math.min(MAX_HIPS, c.hipRatingRaw + 1 + (chance(2) ? 1 : 0));
                return parse("Your pelvis aches, a slow, stretching ache like a branch bending under fruit, and your [pc.hips] spread wider to match. <b>You have [pc.hips] now.</b>");
            }
        },
        {
            id: "breasts", stage: 2,
            ok: function (c) { return cup(c) < MAX_CUP; },
            open: function (c) { return c.breastRatingUnlocked(0, cup(c) + 1); },
            locked: function (c) { return c.breastRatingLockedMessage(); },
            run: function (c) {
                var flat = cup(c) < 1;
                c.breastRows[0].breastRatingRaw = cup(c) + 1;
                return parse(flat ?
                    "Your chest swells with a warm, full pressure, and two soft mounds rise to fill it out, round and ripe. <b>You now have [pc.breastCupSize] breasts.</b>" :
                    "Your [pc.breasts] swell under your hands, plumping up like fruit filling out on the vine. <b>You’re now a [pc.breastCupSize].</b>");
            }
        },
        {
            id: "nipples", stage: 2,
            ok: function (c) { return c.nippleColor !== "dark green"; },
            open: function () { return true; },
            run: function (c) {
                c.nippleColor = "dark green";
                return parse("Your [pc.nipples] tingle and stiffen. When you take a look, they’ve darkened to the deep, glossy green of a Venus Pitcher’s. <b>You now have dark green nipples.</b>");
            }
        },
        {
            id: "lips", stage: 2,
            ok: function (c) { return c.lipColor !== "viridian" || (c.lipMod < 2 && P(function () { return c.lipModUnlocked(c.lipMod + 1); }, false)); },
            open: function () { return true; },
            run: function (c) {
                var fuller = c.lipMod < 2 && P(function () { return c.lipModUnlocked(c.lipMod + 1); }, false);
                if (fuller) c.lipMod += 1;
                c.lipColor = "viridian";
                return parse("Your lips feel heavy and sweet, like you’ve just bitten into something ripe. " + (fuller ? "They plump up a little, too. " : "") + "<b>Your lips are now a lush viridian green.</b>");
            }
        },
        {
            id: "pussy", stage: 2,
            ok: function (c) { return settings.growPussy && !c.hasVagina(); },
            open: function (c) { return c.createVaginaUnlocked(); },
            locked: function (c) { return c.createVaginaLockedMessage(); },
            run: function (c) {
                if (!c.createVagina()) return "";
                return parse("A slow, sweet pressure builds " + (c.hasCock() ? "behind [pc.eachCock]" + (c.balls > 0 ? " and [pc.balls]" : "") : "between your [pc.legs]") + ", and something parts there, petal by petal, until a soft, wet slit has opened up in your groin. You can’t resist touching it, and it feels every bit as real as it looks. <b>You now have a [pc.vagina]!</b>");
            }
        },
        // ---- Stage 3: plant skin and leaf hair ----
        {
            id: "flower", stage: 3,
            ok: function (c) { return !c.hasStatusEffect("Hair Flower"); },
            open: function () { return true; },
            run: function (c) {
                var color = pick(FLOWER_COLORS);
                c.createStatusEffect("Hair Flower", 1, 0, 0, 0, true, "", color, false);
                return parse("A little spot just above your [pc.ear] has been tender all day. Now it swells, splits, and something hand-sized blooms out of your leafy hair: a big, velvety " + color + " orchid. It’s every bit a part of you, and its soft insides are <i>very</i> sensitive. With green skin, leaves for hair and a flower of your own, you look every bit a jungle dryad. <b>You have a " + color + " orchid growing in your hair!</b>");
            }
        },
        {
            id: "milk", stage: 3,
            ok: function (c) { return lactates(c) && c.milkType !== G().FLUID_TYPE_MILKSAP; },
            open: function () { return true; },
            run: function (c) {
                c.milkType = G().FLUID_TYPE_MILKSAP;
                return parse("Your [pc.nipples] bead with something thin and fragrant. You catch a drop on your fingertip and taste it: sweet, green and faintly floral. <b>Your breasts now make milky sap, like a Venus Pitcher’s.</b>");
            }
        },
        {
            id: "girlcum", stage: 3,
            ok: function (c) { return c.hasVagina() && c.girlCumType !== G().FLUID_TYPE_NECTAR && c.girlCumType !== G().FLUID_TYPE_FRUIT_GIRLCUM; },
            open: function (c) { return c.girlCumTypeUnlocked(G().FLUID_TYPE_NECTAR); },
            locked: function (c) { return c.girlCumTypeLockedMessage(); },
            run: function (c) {
                c.girlCumType = G().FLUID_TYPE_NECTAR;
                return parse("A warm, honeyed scent drifts up from [pc.eachVagina]. When you check, your fingers come away sticky and sweet as a blossom’s heart. <b>Your pussy now makes nectar.</b>");
            }
        },
        {
            id: "wetness", stage: 3,
            ok: function (c) { return c.hasVagina() && P(function () { return c.vaginas[0].wetnessRaw; }, MAX_WET) < MAX_WET; },
            open: function (c) { return c.wetnessUnlocked(0, c.vaginas[0].wetnessRaw + 1); },
            locked: function (c) { return c.wetnessLockedMessage(); },
            run: function (c) {
                c.vaginas[0].wetnessRaw = Math.min(MAX_WET, c.vaginas[0].wetnessRaw + 1);
                return parse("Your [pc.vagina] grows slick and stays that way, always ready like a flower waiting for a visitor. <b>It’s wetter than before.</b>");
            }
        },
        {
            id: "cum", stage: 3,
            ok: function (c) { return c.hasCock() && c.cumType !== G().FLUID_TYPE_CUMSAP && c.cumType !== G().FLUID_TYPE_FRUIT_CUM; },
            open: function (c) { return c.cumTypeUnlocked(G().FLUID_TYPE_CUMSAP); },
            locked: function (c) { return c.cumTypeLockedMessage(); },
            run: function (c) {
                c.cumType = G().FLUID_TYPE_CUMSAP;
                return parse("A bead of something clear and green wells at the tip of [pc.oneCock]. It smells like crushed leaves and tastes sweet. <b>You now cum sap, like a Venus Pitcher.</b>");
            }
        },
        {
            id: "cock", stage: 3,
            ok: function (c) { return settings.plantCocks && nextCock(c) >= 0; },
            open: function (c) { return openCock(c) >= 0; },
            locked: function (c) { return c.cockTypeLockedMessage(); },
            run: function (c) {
                var i = openCock(c);
                if (i < 0) return "";
                var before = parse("[pc.cockNounSimple " + i + "]");
                c.shiftCock(i, G().TYPE_VENUSPITCHER);
                return parse("Your " + before + " stiffens all on its own and goes green and glossy from root to tip. Its skin goes smooth as a stem, and its head swells into a slick bulb that drips sweet sap. <b>You now have a Venus Pitcher cock!</b>");
            }
        },
        // ---- Stage 4: plant skin, leaf hair and the orchid. The parts that make the game call you a dryad ----
        {
            id: "arms", stage: 4,
            ok: function (c) { return c.armType !== G().TYPE_FLOWER; },
            open: function () { return true; },
            run: function (c) {
                c.armType = G().TYPE_FLOWER;
                P(function () { c.clearArmFlags(); });
                return parse("Something tickles its way out of your shoulders and down your [pc.arms]: slender green creepers that curl snugly around them, unfolding little dark green leaves as they go, with a few tiny buds tucked in among them. You flex, and the ivy flexes with you. <b>Your arms are now wreathed in flowering vines.</b>");
            }
        },
        {
            id: "flowerPussy", stage: 4,
            ok: function (c) { return nextVagina(c) >= 0; },
            open: function (c) { return openVagina(c) >= 0; },
            locked: function (c) { return c.vaginaTypeLockedMessage(); },
            run: function (c) {
                var i = openVagina(c);
                if (i < 0) return "";
                c.shiftVagina(i, G().TYPE_FLOWER);
                return parse("A slow, blooming heat gathers in your groin. Your outer lips thin and stretch, splitting into soft petals that curl open around your entrance until " + (c.vaginas.length > 1 ? "one of your pussies" : "your pussy") + " looks like a big, wet orchid, [pc.vaginaColor " + i + "] at the tips and paler toward its glistening heart. <b>You now have a flower pussy, like a true dryad’s!</b>");
            }
        },
        {
            id: "fruitGirlcum", stage: 4,
            ok: function (c) { return c.hasVagina() && c.girlCumType !== G().FLUID_TYPE_FRUIT_GIRLCUM; },
            open: function (c) { return c.girlCumTypeUnlocked(G().FLUID_TYPE_FRUIT_GIRLCUM); },
            locked: function (c) { return c.girlCumTypeLockedMessage(); },
            run: function (c) {
                c.girlCumType = G().FLUID_TYPE_FRUIT_GIRLCUM;
                return parse("The sweetness between your legs ripens. A dab of your fingers against [pc.oneVagina] brings a rich, juicy scent to your nose, like " + pick(["fizzy citrus", "a juicy pear", "a sweet apple"]) + ". <b>Your pussy now makes fruity girlcum.</b>");
            }
        },
        {
            id: "fruitCum", stage: 4,
            ok: function (c) { return c.hasCock() && c.cumType !== G().FLUID_TYPE_FRUIT_CUM; },
            open: function (c) { return c.cumTypeUnlocked(G().FLUID_TYPE_FRUIT_CUM); },
            locked: function (c) { return c.cumTypeLockedMessage(); },
            run: function (c) {
                c.cumType = G().FLUID_TYPE_FRUIT_CUM;
                return parse("[pc.EachCock] swells, heavy and juicy, and a pale, creamy bead wells at the tip. It smells like ripe fruit and tastes even sweeter. <b>You now cum fruit juice.</b>");
            }
        },
        {
            id: "sapEyes", stage: 4,
            ok: function (c) { return c.eyeType !== G().TYPE_COCKVINE; },
            open: function (c) { return c.eyeTypeUnlocked(G().TYPE_COCKVINE); },
            locked: function (c) { return c.eyeTypeLockedMessage(); },
            run: function (c) {
                if (GREEN_EYES.indexOf(c.eyeColor) < 0 && P(function () { return c.eyeColorUnlocked("green"); }, true)) c.eyeColor = "green";
                c.eyeType = G().TYPE_COCKVINE;
                return parse("The light around you blooms bright and golden for a moment, and you squint until it settles. A look in your codex’s mirror shows sap-gold eyes looking back, glistening like amber, each with a hexagonal [pc.eyeColor] iris and no pupil at all. <b>You now have the sap-amber eyes of a plant creature!</b>");
            }
        },
        {
            id: "leafBeard", stage: 4,
            ok: function (c) { return c.hasBeard() && c.beardType !== G().HAIR_TYPE_PLANT; },
            open: function (c) { return c.beardTypeUnlocked(G().HAIR_TYPE_PLANT); },
            locked: function (c) { return c.beardTypeLockedMessage(); },
            run: function (c) {
                c.beardType = G().HAIR_TYPE_PLANT;
                c.beardColor = c.hairColor;
                return parse("Your chin itches as your beard sheds and grows back in tiny, soft leaves that match your hair. <b>You now have a leafy beard!</b>");
            }
        },
        // ---- Stage 4, shedding: parts from other races that keep the game from calling you a dryad ----
        {
            id: "noWings", stage: 4,
            ok: function (c) { return c.wingCount > 0 && c.wingType !== G().TYPE_COCKVINE; },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your back aches, then itches fiercely. Your [pc.wings] go limp and heavy, and with a soft rustle they wither, dry out and drop away like autumn leaves, leaving smooth green skin behind. <b>You no longer have wings.</b>");
                c.removeWings();
                return t;
            }
        },
        {
            id: "noHorns", stage: 4,
            ok: function (c) { return c.hasHorns() && !c.hasHorns(G().TYPE_DRYAD); },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your scalp throbs around your [pc.horns]. They loosen, crumble like old bark and fall away, and the leaves of your hair close over where they were. <b>You no longer have horns.</b>");
                c.removeHorns();
                return t;
            }
        },
        {
            id: "noTail", stage: 4,
            ok: function (c) { return c.hasTail() && c.tailType !== G().TYPE_COCKVINE; },
            open: function (c) { return c.tailCountUnlocked(0); },
            locked: function (c) { return P(function () { return c.tailTypeLockedMessage(); }, "Your tail twitches, resisting a change."); },
            run: function (c) {
                var t = parse("A dull ache settles at the base of your spine. Your [pc.tails] " + (c.tailCount > 1 ? "go" : "goes") + " numb, shrivel" + (c.tailCount > 1 ? "" : "s") + " like a dry vine and drop" + (c.tailCount > 1 ? "" : "s") + " away, and your backside smooths over. <b>You no longer have a tail.</b>");
                c.removeTails();
                return t;
            }
        },
        {
            id: "humanLegs", stage: 4,
            ok: function (c) { return c.legType !== G().TYPE_HUMAN || c.legCount !== 2 || !c.hasLegFlag(G().FLAG_PLANTIGRADE); },
            open: function (c) { return c.legTypeUnlocked(G().TYPE_HUMAN) && c.legCountUnlocked(2); },
            locked: function (c) { return P(function () { return c.legTypeLockedMessage(); }, "Your legs tingle, resisting a change."); },
            run: function (c) {
                var t = parse("A deep, rooting ache spreads through your [pc.legs]. You sink to the ground as they reshape, " + (c.legCount !== 2 ? "your lower body drawing in and splitting into a pair of shapely legs, " : "") + "until you’re left with two smooth green legs ending in soft, human-shaped feet. You wiggle your toes in the dirt and feel right at home. <b>You now have two human-shaped legs, smooth and green as the rest of you.</b>");
                c.legType = G().TYPE_HUMAN;
                c.legCount = 2;
                c.legFlags = [G().FLAG_PLANTIGRADE];
                c.genitalSpot = 0;
                return t;
            }
        },
        {
            id: "humanFace", stage: 4,
            ok: function (c) { return c.faceType !== G().TYPE_HUMAN; },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your [pc.face] goes numb and tight. You feel it soften and draw in, and when the feeling returns, your fingers find a smooth, gentle face with full lips, as delicate as a Venus Pitcher’s. <b>You now have a human-shaped face.</b>");
                c.faceType = G().TYPE_HUMAN;
                P(function () { c.clearFaceFlags(); });
                return t;
            }
        },
        {
            id: "humanEars", stage: 4,
            ok: function (c) { return c.earType !== G().TYPE_HUMAN; },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your [pc.ears] itch and tingle, then shrink down, smoothing into small, rounded ears that hide among your leaves. <b>You now have human-shaped ears.</b>");
                c.earType = G().TYPE_HUMAN;
                P(function () { c.earLength = 0; c.clearEarFlags(); });
                return t;
            }
        },
        {
            id: "humanTongue", stage: 4,
            ok: function (c) { return c.tongueType !== G().TYPE_HUMAN; },
            open: function () { return true; },
            run: function (c) {
                c.tongueType = G().TYPE_HUMAN;
                P(function () { c.clearTongueFlags(); });
                return "Your tongue tingles and shrinks back until it sits comfortably in your mouth, soft and sweet-tasting. <b>You now have a human-shaped tongue.</b>";
            }
        },
        {
            id: "noAntennae", stage: 4,
            ok: function (c) { return c.antennae > 0; },
            open: function () { return true; },
            run: function (c) {
                c.removeAntennae();
                return "Your antennae droop, curl up like dry tendrils and fall away into your leafy hair. <b>You no longer have antennae.</b>";
            }
        },
        {
            id: "noGills", stage: 4,
            ok: function (c) { return !!c.gills; },
            open: function () { return true; },
            run: function (c) {
                c.gills = false;
                return "The sides of your neck tighten, and your gills seal over into smooth green skin. <b>You no longer have gills.</b>";
            }
        }
    ];
    function nextVagina(c) {
        return P(function () {
            for (var i = 0; i < c.vaginas.length; i++) if (c.vaginas[i].type !== G().TYPE_FLOWER) return i;
            return -1;
        }, -1);
    }
    function openVagina(c) {
        return P(function () {
            for (var i = 0; i < c.vaginas.length; i++)
                if (c.vaginas[i].type !== G().TYPE_FLOWER && c.vaginaTypeUnlocked(i, G().TYPE_FLOWER)) return i;
            return -1;
        }, -1);
    }
    function nextCock(c) {
        return P(function () {
            for (var i = 0; i < c.cocks.length; i++) if (c.cocks[i].cType !== G().TYPE_VENUSPITCHER) return i;
            return -1;
        }, -1);
    }
    function openCock(c) {
        return P(function () {
            for (var i = 0; i < c.cocks.length; i++)
                if (c.cocks[i].cType !== G().TYPE_VENUSPITCHER && c.cockTypeUnlocked(i, G().TYPE_VENUSPITCHER)) return i;
            return -1;
        }, -1);
    }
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

    // Eat one seed. Returns the text (also used by the console test hook).
    function eat(c, count) {
        var parts = [];
        parts.push(parse("You peel the foil off the Xenogen blister and pop the Dryad Seed into your mouth. It’s firm and glossy, and when you bite down it bursts into something sweet and green, like nectar mixed with fresh-cut grass. A pleasant warmth settles in your belly and starts to spread."));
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
            else parts.push("The warmth fades into a calm, sunny contentment, and nothing else happens. Your body already looks as much like a Venus Pitcher’s as the seed can make it.");
        }
        P(function () { c.changeLust(5 + done * 3); });
        // The game caches Steele's race until the next screen; let it see the new body now.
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
        try { chunks.push([["tn-dryad-seed-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
    function itemClass() { return window.TnDryadSeedItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnDryadSeedItem) return window.TnDryadSeedItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] DryadSeed item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnDryadSeedItem || null;
    }
    var TOOLTIP = "A plum-sized seed, green and glossy as a beetle’s shell, sealed in a Xenogen Biotech blister. The label reads <i>“DRYAD SEED: grown from Venus Pitcher cultures at the Xenogen Mhen’ga outpost.”</i> Kelly’s handwriting is on a sticker underneath: <i>“For anyone who’s ever looked at those gorgeous jungle girls and thought ‘me too.’ Eat one at a time, honey!”</i>\n\nThe small print promises smooth green plant skin, leafy hair, a softer face and a fuller figure, and that a few seeds in, an orchid of your own and sweet sap and nectar where it counts. Further down, in much smaller print: <i>“Persistent users may shed non-plant features.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnDryadSeedItem = existing; return; }
        class TnDryadSeed extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a Xenogen Dryad Seed";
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
                    window.output("The seed is meant for you. Better keep it for yourself.");
                    return false;
                }
                window.output(eat(c));
                return false;
            }
        }
        Object.defineProperty(TnDryadSeed, "name", { value: ITEM_CLASS });
        new TnDryadSeed();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnDryadSeed);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnDryadSeed);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnDryadSeed;
        window.TnDryadSeedItem = TnDryadSeed;
    }
    // Register at start-up, so saves that hold seeds load them. Tries for about a minute.
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Kelly's shop: add the seed to her stock
    // ---------------------------------------------------------------------------
    // True if fn, or any wrapper below it (followed through __tnOriginal), carries this mod's mark.
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function isKelly(keeper) {
        if (!keeper) return false;
        if (keeper === window.kelly) return true;
        return P(function () { return keeper.getClassName(); }, "") === SELLER;
    }
    function kellySells() { return modOn() && !!ensureItem(); }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnDryad")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isKelly(opts.shopkeeper) && kellySells() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnDryad = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    // The game can rebuild its window functions on a new game or a load; keep the hook on.
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnDryad")) hookShop(); }, 5000);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = "Kelly sells the Dryad Seed (" + PRICE.toLocaleString() + " credits) at the Xenogen Biotech outpost on Mhen’ga. Eat it from your inventory to look more and more like the femme Venus Pitchers of the jungle: smooth green skin, leafy hair, green eyes, a fuller figure, and a few seeds in, an orchid in your hair. After that, vines on your arms, a flower pussy, fruity juices and sap-amber eyes make the game call you a dryad, and the seed sheds wings, horns, tails and other non-plant parts along the way (legs, talons, hooves and taur or naga bodies become two human-shaped legs).";
        html += MK.check("pussy", settings.growPussy, "Grow a pussy", settings.growPussy ? "If you don’t have one, the seed can give you a pussy." : "The seed never gives you a pussy.");
        html += MK.check("cocks", settings.plantCocks, "Venus Pitcher cocks", settings.plantCocks ? "Once you’re far enough along, the seed turns your cocks into Venus Pitcher cocks, one at a time. It never adds or removes one." : "The seed leaves your cocks as they are.");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "pussy") { settings.growPussy = !!v; save(); }
            if (key === "cocks") { settings.plantCocks = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var html = "Kelly sells the Dryad Seed (" + PRICE.toLocaleString() + " credits) at the Xenogen Biotech outpost on Mhen’ga. Eat it from your inventory to look more and more like the femme Venus Pitchers of the jungle: smooth green skin, leafy hair, green eyes, a fuller figure, and a few seeds in, an orchid in your hair. After that, vines on your arms, a flower pussy, fruity juices and sap-amber eyes make the game call you a dryad, and the seed sheds wings, horns, tails and other non-plant parts along the way (legs, talons, hooves and taur or naga bodies become two human-shaped legs)." +
            "\n\n<b>Grow a pussy: " + (settings.growPussy ? "On" : "Off") + "</b>\n" +
            (settings.growPussy ? "If you don’t have one, the seed can give you a pussy." : "The seed never gives you a pussy.") +
            "\n\n<b>Venus Pitcher cocks: " + (settings.plantCocks ? "On" : "Off") + "</b>\n" +
            (settings.plantCocks ? "Once you’re far enough along, the seed turns your cocks into Venus Pitcher cocks, one at a time. It never adds or removes one." : "The seed leaves your cocks as they are.");
        html += '<button type="button" data-mod-act="pussy">Grow a pussy: ' + (settings.growPussy ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="cocks">Venus Pitcher cocks: ' + (settings.plantCocks ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A Xenogen transformative that Kelly sells on Mhen'ga. It gives you the look of the femme Venus Pitchers, a stage at a time.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "pussy") { settings.growPussy = !settings.growPussy; save(); return true; }
                if (act === "cocks") { settings.plantCocks = !settings.plantCocks; save(); return true; }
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

    window.tnDryadSeed = {
        on: modOn,
        // Kelly's Shop button stays open while this is true (TN_DryadSeed_v3.3.mod).
        kellySells: kellySells,
        settings: function () { return { growPussy: settings.growPussy, plantCocks: settings.plantCocks }; },
        // for testing from the console
        _eat: function (count) { return eat(window.pc, count); },
        _available: function () { var a = available(window.pc); return { open: a.open.map(function (c) { return c.id; }), locked: a.locked.map(function (c) { return c.id; }) }; },
        _stage: function () { return stage(window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _set: function (k, v) { if (k in settings) { settings[k] = !!v; save(); } return settings[k]; },
        _page: pageHtml
    };
})();
