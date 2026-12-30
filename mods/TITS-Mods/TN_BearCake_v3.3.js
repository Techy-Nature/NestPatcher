/* TN Bear Cake for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   A transformative that Jade sells on Tavros: the "Chocolate Bear Cake", a mini chocolate cake
   (food) that turns Steele into a big, shaggy brown bear-morph.

   - Where: Jade's shop on Tavros sells the "Chocolate Bear Cake" (inventory name
     "Choc. Bear Cake"), 1,500 credits each. It's food, like the game's snacks.
   - Eat it from your inventory. Like the game's Amber Seed, one cake makes 1 to 4 changes,
     picked at random from what's left for you, in three stages:
       1. A thick, shaggy coat of chocolate brown fur, chocolate brown hair, round furry
          bear ears, and small, dark brown eyes.
       2. Once you have the bear coat: a short bear muzzle with a black nose, heavy furred arms
          with thick claws, two plantigrade bear legs on broad paws (taur and naga bodies become
          two legs), one stubby bear tail, and a heavier build (thickness up to 70).
       3. Once you have the bear muzzle: the Bear Hug perk, and it sheds wings, horns, antennae
          and gills.
     It doesn't touch cocks or pussies (the game has no bear genitals) and leaves locked parts
     alone. Eating one also gives back a little energy, like any snack.
   - The game has no bear body parts of its own. Its panda parts are bear-shaped (round ears,
     short muzzle, "bear-like claws", plantigrade paws, short tail), so the cake uses those.
     For a Steele (or anyone) with a bear coat (brown, cinnamon, russet, black or white fur),
     the game's words for those parts say "bear" instead of "panda": the appearance screen
     and the [pc.ears], [pc.face], [pc.legs], [pc.feet] and [pc.tail] words. A panda's coat
     ("white and black", from Pandaneen) keeps the panda words.
   - Race: with the full look, the game calls Steele a "bear-morph" (short: "bear"). A
     panda-bodied Steele without a bear coat stays a panda.
   - Bear Hug (needs TN_CombatHooks.mod): a special attack in combat, 15 energy. Steele
     crushes a foe in a big bear hug for physique-based kinetic damage, with a chance to
     leave them stunned for a round. Stronger foes (higher physique) resist the stun more.
   - Turned off (Android switch): Jade stops selling it, the race name and the part words go
     back to the game's own (panda), and the Bear Hug button hides. Cakes and changes stay.
   - Everything it changes is the game's own body data, so the changes stay if you remove
     this mod (the game will call those parts panda parts again). Remove any cakes from your
     inventory before removing the mod.
   - Save-load: the hooks also go onto the characters that already exist when the game
     starts (the v3.3 own-copy fix), so a just-loaded save works.
   Written by Claude at TechyNest's behest.
   Console: tnBearCake._eat(n), tnBearCake._available(), tnBearCake._stage(),
            tnBearCake.status() */
(function () {
    "use strict";
    if (window.tnBearCake) return;

    var MOD_ID = "TN_BearCake";
    var NAME = "Bear (Chocolate Bear Cake)";
    var ITEM_CLASS = "TnChocolateBearCake";
    var SHORT = "Choc. Bear Cake";
    var LONG = "Chocolate Bear Cake";
    var PRICE = 1500;
    var SELLER = "Jade";
    var RACE = "bear-morph";
    var RACE_SHORT = "bear";
    var PERK = "Bear Hug";
    var PERK_DESC = "Your arms are strong enough to crush. In combat, Bear Hug squeezes a foe for physique-based damage and may stun them.";
    var ENERGY_BACK = 10;

    var COAT = "chocolate brown";               // furColor
    var HAIR_COLOR = "chocolate brown";
    var EYE_COLOR = "dark brown";
    var THICK_GOAL = 70;
    // Fur colors that read as a bear rather than a panda (Pandaneen's coat is "white and black").
    var BEAR_COATS = ["chocolate brown", "dark brown", "brown", "light brown", "golden brown", "reddish brown",
        "cinnamon", "russet", "black", "white"];

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [BearCake] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BearCake] " + msg); } catch (e) {}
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

    // ---------------------------------------------------------------------------
    // Body checks
    // ---------------------------------------------------------------------------
    function bearCoatColor(color) { return BEAR_COATS.indexOf(String(color || "").toLowerCase().trim()) !== -1; }
    function hasBearCoat(c) { return P(function () { return c.skinType === G().SKIN_TYPE_FUR && bearCoatColor(c.furColor); }, false); }
    function hasCakeCoat(c) { return P(function () { return c.skinType === G().SKIN_TYPE_FUR && c.furColor === COAT; }, false); }
    function bearFace(c) { return c.faceType === G().TYPE_PANDA; }
    function stage(c) {
        if (!hasBearCoat(c)) return 1;
        return bearFace(c) ? 3 : 2;
    }
    function hasFlag(list, f) { return !!list && list.indexOf(f) !== -1; }
    // Words for panda parts say "bear" for anyone with a bear coat while the mod is on.
    function speaksBear(c) { return !!(c && modOn() && hasBearCoat(c)); }

    var CHANGES = [
        // ---- Stage 1: the coat ----
        {
            id: "fur", stage: 1,
            ok: function (c) { return !hasBearCoat(c) && !P(function () { return c.hasStatusEffect("Gel Body"); }, false); },
            open: function (c) { return unlocked(c, "skinTypeUnlocked", G().SKIN_TYPE_FUR); },
            locked: function (c) { return lockedLine(c, "skinTypeLockedMessage", "Your skin prickles, but nothing grows."); },
            run: function (c) {
                var was = c.skinType === G().SKIN_TYPE_FUR;
                var t = was
                    ? parse("Your [pc.skinFurScales] itches all over, then thickens and darkens strand by strand, growing longer and coarser until you could lose a hand in it.")
                    : parse("A warm, cozy itch spreads over your [pc.skinFurScales]. Soft fuzz rises everywhere at once and keeps on growing" + (P(function () { return c.hasScales() || c.hasFeathers(); }, false) ? ", pushing your old [pc.skinFurScalesNounSimple] away as it comes in" : "") + ", longer and thicker by the second.");
                t += " Before long you’re wrapped in a deep, shaggy coat of rich <b>chocolate brown</b> fur, soft on top and dense underneath, the kind of pelt made for long winters. It even smells faintly of cocoa.";
                c.skinType = G().SKIN_TYPE_FUR;
                P(function () { c.clearSkinFlags(); c.addSkinFlag(G().FLAG_FLUFFY); });
                c.furColor = COAT;
                return t + " <b>You now have thick, shaggy chocolate brown fur!</b>";
            }
        },
        {
            id: "hair", stage: 1,
            ok: function (c) { return P(function () { return c.hasHair(); }, false) && c.hairColor !== HAIR_COLOR; },
            open: function (c) { return unlocked(c, "hairColorUnlocked", HAIR_COLOR); },
            locked: function (c) { return lockedLine(c, "hairColorLockedMessage", "Your scalp tingles, but nothing changes."); },
            run: function (c) {
                c.hairColor = HAIR_COLOR;
                return parse("Your scalp tingles, and the color drains down your [pc.hair] like melting frosting, leaving it a deep, glossy chocolate brown to match your coat. <b>You now have chocolate brown hair!</b>");
            }
        },
        {
            id: "ears", stage: 1,
            ok: function (c) { return c.earType !== G().TYPE_PANDA || !hasFlag(c.earFlags, G().FLAG_FURRED); },
            open: function (c) { return unlocked(c, "earTypeUnlocked", G().TYPE_PANDA); },
            locked: function (c) { return lockedLine(c, "earTypeLockedMessage", "Your ears ring, but nothing changes."); },
            run: function (c) {
                c.earType = G().TYPE_PANDA;
                P(function () { c.clearEarFlags(); });
                c.addEarFlag(G().FLAG_FURRED);
                return parse("Your ears throb and slide up the sides of your head. They round off into soft half-circles on top of your skull, small and thickly furred, and twitch toward every little sound. <b>You now have round, furry bear ears!</b>");
            }
        },
        {
            id: "eyes", stage: 1,
            ok: function (c) { return c.eyeColor !== EYE_COLOR; },
            open: function (c) { return unlocked(c, "eyeColorUnlocked", EYE_COLOR); },
            locked: function (c) { return lockedLine(c, "eyeColorLockedMessage", "Your eyes water, but nothing changes."); },
            run: function (c) {
                c.eyeColor = EYE_COLOR;
                return "Your eyes sting, and you blink away happy tears. When your vision clears, your reflection looks back at you with small, warm, dark brown eyes, sleepy and gentle until something makes them narrow. <b>You now have dark brown eyes!</b>";
            }
        },
        // ---- Stage 2: the bear body ----
        {
            id: "face", stage: 2,
            ok: function (c) { return !bearFace(c); },
            open: function (c) { return unlocked(c, "faceTypeUnlocked", G().TYPE_PANDA); },
            locked: function (c) { return lockedLine(c, "faceTypeLockedMessage", "Your face tingles, but holds its shape."); },
            run: function (c) {
                var t = parse("Your jaw aches, and your [pc.face] pushes forward. Your nose and mouth stretch into a short, broad muzzle tipped with a black, wet nose that can smell honey from three decks away. Your bite feels a lot stronger, too.");
                c.faceType = G().TYPE_PANDA;
                P(function () { c.clearFaceFlags(); });
                c.addFaceFlag(G().FLAG_MUZZLED);
                c.addFaceFlag(G().FLAG_FURRED);
                return t + " <b>You now have a bear’s muzzle!</b>";
            }
        },
        {
            id: "arms", stage: 2,
            ok: function (c) { return c.armType !== G().TYPE_PANDA; },
            open: function (c) { return unlocked(c, "armTypeUnlocked", G().TYPE_PANDA); },
            locked: function (c) { return lockedLine(c, "armTypeLockedMessage", "Your arms tingle, but nothing changes."); },
            run: function (c) {
                c.armType = G().TYPE_PANDA;
                c.armFlags = [G().FLAG_FURRED, G().FLAG_PAWS];
                return parse("Your arms swell with dense muscle under a layer of shaggy fur, and your fingers thicken. Black claws, long and blunt and very strong, push out from your fingertips. You can still hold a fork just fine; you could also tear a door off a cargo crate. <b>You now have heavy, furred bear arms with thick claws!</b>");
            }
        },
        {
            id: "legs", stage: 2,
            ok: function (c) { return c.legType !== G().TYPE_PANDA || c.legCount !== 2 || !hasFlag(c.legFlags, G().FLAG_PLANTIGRADE); },
            open: function (c) { return unlocked(c, "legTypeUnlocked", G().TYPE_PANDA) && unlocked(c, "legCountUnlocked", 2); },
            locked: function (c) { return lockedLine(c, "legTypeLockedMessage", "Your legs tingle, but nothing changes."); },
            run: function (c) {
                var reshape = c.legCount !== 2 ? " Your lower body pulls in and splits until you stand on just two legs." : "";
                c.legType = G().TYPE_PANDA;
                c.legCount = 2;
                c.genitalSpot = 0;
                c.legFlags = [G().FLAG_PLANTIGRADE, G().FLAG_FURRED, G().FLAG_PAWS];
                return parse("A deep ache settles into your [pc.legs], and you sit down with a thump." + reshape + " Your legs grow thick and sturdy under a shaggy coat, and your feet flatten and widen into broad, padded paws that meet the floor heel first, each toe tipped with a short claw. Every step lands with a satisfying weight. <b>You now have plantigrade bear legs and paws!</b>");
            }
        },
        {
            id: "tail", stage: 2,
            ok: function (c) { return c.tailType !== G().TYPE_PANDA || c.tailCount !== 1; },
            open: function (c) { return unlocked(c, "tailTypeUnlocked", G().TYPE_PANDA) && unlocked(c, "tailCountUnlocked", 1); },
            locked: function (c) { return lockedLine(c, "tailTypeLockedMessage", "Your tailbone twitches, but nothing changes."); },
            run: function (c) {
                var had = P(function () { return c.hasTail(); }, false);
                var t = had
                    ? parse("Your [pc.tails] " + (c.tailCount > 1 ? "draw together and shrink" : "shrinks") + " and shrinks, all the way down to a little nub.")
                    : "Your tailbone itches, and a little nub pushes out just above your backside.";
                c.shiftTail(G().TYPE_PANDA, 1);
                return t + " It fluffs out into a short, stubby bear tail, chocolate brown and barely there, that wiggles when you’re pleased. <b>You now have a stubby bear tail!</b>";
            }
        },
        {
            id: "bulk", stage: 2,
            ok: function (c) { return c.thickness < THICK_GOAL; },
            open: function (c) { return unlocked(c, "thicknessUnlocked", THICK_GOAL); },
            locked: function (c) { return lockedLine(c, "thicknessLockedMessage", "Your body feels heavy for a moment, then normal again."); },
            run: function (c) {
                c.thickness = Math.min(THICK_GOAL, c.thickness + 10);
                return "Your shoulders roll back and broaden, and your whole frame fills out, solid and heavy and warm, built to shove through snowdrifts and take a hit without noticing. <b>Your build grows thicker!</b>";
            }
        },
        // ---- Stage 3: Bear Hug and shedding ----
        {
            id: "hug", stage: 3,
            ok: function (c) { return !P(function () { return c.hasPerk(PERK); }, false); },
            open: function () { return true; },
            run: function (c) {
                c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC);
                return "You stretch, and something deep in your chest rumbles happily. You wrap your arms around yourself and squeeze, just to see, and your ribs creak. Gentle with friends; not so gentle with anyone who starts a fight. (<b>Perk Gained: Bear Hug</b> - " + PERK_DESC + ")";
            }
        },
        {
            id: "noWings", stage: 3,
            ok: function (c) { return c.wingCount > 0; },
            open: function (c) { return unlocked(c, "wingTypeUnlocked", 0) && unlocked(c, "wingCountUnlocked", 0); },
            locked: function (c) { return lockedLine(c, "wingTypeLockedMessage", "Your back itches, but nothing changes."); },
            run: function (c) {
                var t = parse("Your [pc.wings] go numb and heavy, then shrivel and drop away. Fur grows in over where they were. Bears don’t fly. <b>You no longer have wings.</b>");
                c.removeWings();
                return t;
            }
        },
        {
            id: "noHorns", stage: 3,
            ok: function (c) { return P(function () { return c.hasHorns(); }, false); },
            open: function () { return true; },
            run: function (c) {
                var t = parse("Your scalp throbs around your [pc.horns]. They loosen, crumble and fall away, and your fur closes over where they were. <b>You no longer have horns.</b>");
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
                return "Your antennae droop, curl up and drop away into your fur. <b>You no longer have antennae.</b>";
            }
        },
        {
            id: "noGills", stage: 3,
            ok: function (c) { return !!c.gills; },
            open: function () { return true; },
            run: function (c) {
                c.gills = false;
                return "The sides of your neck tighten, and your gills seal over under a ruff of thick brown fur. <b>You no longer have gills.</b>";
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
        parts.push("You peel the little paper cup off the Chocolate Bear Cake and take a big bite. It’s rich, dense and fudgy, with a molten honey center, and a cozy, sleepy warmth spreads out from your belly. You polish off the whole thing and lick the crumbs off your fingers.");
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
            else parts.push("The warmth settles into a full, happy drowsiness, and nothing else happens. You’re already as much of a bear as the cake can make you. It was still a very good cake.");
        }
        P(function () { c.energy(ENERGY_BACK); });
        P(function () { c.changeLust(2 + done * 2); });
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
        try { chunks.push([["tn-bearcake-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
    function itemClass() { return window.TnBearCakeItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnBearCakeItem) return window.TnBearCakeItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Bear Cake item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnBearCakeItem || null;
    }
    var TOOLTIP = "A mini chocolate cake in a fluted paper cup, small enough to sit in your palm. It’s shaped like a round little bear’s head, with two chocolate button ears, a piped frosting muzzle and a dusting of cocoa powder. It smells of dark chocolate and wildflower honey. The sticker on the cup reads <i>“CHOCOLATE BEAR CAKE: big hugs, bigger appetite.”</i>\n\nThe small print promises fur, claws and a muzzle a few bites at a time, and, further down, <i>“Persistent eaters may lose wings and other non-ursine features. May cause sudden cravings for salmon and naps lasting until spring.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnBearCakeItem = existing; return; }
        class TnChocolateBearCake extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.FOOD;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a Chocolate Bear Cake";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.targetsSelf = true;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returns false: the game takes one cake and puts up its own Next button.
            useFunction(target) {
                var c = target || window.pc;
                window.clearOutput();
                P(function () { window.clearBust(); });
                if (!c || P(function () { return c.getClassName(); }, "") !== "PlayerCharacter") {
                    window.output("The Chocolate Bear Cake is meant for you. Better keep it for yourself.");
                    return false;
                }
                window.output(eat(c));
                return false;
            }
        }
        Object.defineProperty(TnChocolateBearCake, "name", { value: ITEM_CLASS });
        new TnChocolateBearCake();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnChocolateBearCake);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnChocolateBearCake);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnChocolateBearCake;
        window.TnBearCakeItem = TnChocolateBearCake;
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
        if (tnWrapped(orig, "__tnBearCake")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnBearCake = true;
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
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnBearCake")) hookShop(); }, 5000);
    }
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Mammals", id: ITEM_CLASS, name: LONG,
                tooltip: "A bear’s fur, ears, muzzle and build, a few bites at a time.",
                priceLine: LONG + ": a bear’s fur, ears, muzzle and build, a few bites at a time.",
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
    // Race name: "bear-morph", short "bear"
    // ---------------------------------------------------------------------------
    // The game scores Steele against every entry in window.raceScoreObject and uses the best
    // match. "bear-morph" is the game's own panda checklist plus a bear coat (worth 3), and the
    // panda entry's "Fur" mark only counts for fur that isn't a bear coat. So a full bear scores
    // 11 of 11 and beats panda (7 of 8), and a black-and-white panda is still a panda, exactly
    // as before. The table is frozen; this copies it (keeping whatever other mods added),
    // changes the two entries and swaps the copy in.
    function hookRaceTable() {
        var table = window.raceScoreObject;
        if (!table) return false;
        if (table._tnBearCake) return true;
        var descs = Object.getOwnPropertyDescriptors(table);
        if (!descs.panda || !descs.panda.get) { dbg("race table has no panda entry; race name unchanged"); return true; }
        var pandaGet = descs.panda.get;
        descs.panda = {
            enumerable: true, configurable: true,
            get: function () {
                var list = pandaGet.call(this), out = {};
                Object.keys(list).forEach(function (k) {
                    var m = list[k];
                    if (k === "Fur" && m && typeof m.func === "function") {
                        out[k] = { score: m.score, func: function (c) { return !!m.func(c) && !speaksBear(c); } };
                    } else out[k] = m;
                });
                return out;
            }
        };
        descs[RACE] = {
            enumerable: true, configurable: true,
            get: function () {
                var list = pandaGet.call(this), out = {};
                Object.keys(list).forEach(function (k) {
                    if (k === "isModifier" || k === "isPrefix") return;
                    out[k.replace(/^Panda/, "Bear")] = list[k];
                });
                out["Bear coat (brown, cinnamon, russet, black or white fur)"] = { score: 3, func: function (c) { return speaksBear(c); } };
                return out;
            }
        };
        var copy = Object.defineProperties({}, descs);
        Object.defineProperty(copy, "_tnBearCake", { value: true }); // not enumerable, so not scored
        window.raceScoreObject = Object.freeze(copy);
        P(function () { window.pc._cachedRace = null; });
        dbg("race name ready (" + RACE + ")");
        return true;
    }
    (function waitForRaces(tries) {
        if (hookRaceTable()) return;
        if (tries < 600) setTimeout(function () { waitForRaces(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.raceScoreObject && !window.raceScoreObject._tnBearCake) hookRaceTable(); }, 5000);

    // ---------------------------------------------------------------------------
    // Creature hooks: part words and the short race name
    // ---------------------------------------------------------------------------
    function hookOwnCopies(proto, name, make, mark) {
        var list = [];
        try { list.push(window.pc); } catch (err) {}
        try { var cs = window.chars || {}; for (var k in cs) list.push(cs[k]); } catch (err) {}
        list.forEach(function (o) {
            try {
                if (!o || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, name)) return;
                var p = Object.getPrototypeOf(o);
                while (p && !Object.prototype.hasOwnProperty.call(p, name)) p = Object.getPrototypeOf(p);
                if (p !== proto) return;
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
        if (!f.__tnBearCake) {
            var w = make(f);
            w.__tnBearCake = true;
            w.__tnOriginal = f;
            owner[name] = w;
        }
        hookOwnCopies(owner, name, make, "__tnBearCake");
        wraps[name] = true;
        return true;
    }
    // Panda part word -> bear part word. Only touches the plain word "panda" (never "red panda"
    // or "lesser panda"), and only when that part really is the game's panda type.
    function bearWords(s) {
        if (typeof s !== "string" || s.indexOf("anda") === -1) return s;
        return s.replace(/(^|[^A-Za-z])(red |lesser )?([Pp])anda(?=$|[^A-Za-z])/g, function (all, pre, red, p) {
            if (red) return all;
            return pre + (p === "P" ? "Bear" : "bear");
        });
    }
    var PART_WORDS = {
        face: "faceType", faceDescript: "faceType", earDescript: "earType", earsDescript: "earType",
        leg: "legType", legs: "legType", foot: "legType", feet: "legType", footAdjectives: "legType",
        tailDescript: "tailType", tailsDescript: "tailType"
    };
    function hookCreatures() {
        var ok = true;
        Object.keys(PART_WORDS).forEach(function (name) {
            var field = PART_WORDS[name];
            var done = wrap(name, function (f) {
                return function () {
                    var r = f.apply(this, arguments);
                    try { if (this[field] === G().TYPE_PANDA && speaksBear(this)) r = bearWords(r); } catch (err) {}
                    return r;
                };
            });
            // Only the four the game is known to have are required; the rest are a bonus.
            if (["face", "earDescript", "leg", "tailDescript"].indexOf(name) !== -1) ok = done && ok;
        });
        ok = wrap("raceShort", function (f) {
            return function () {
                var r = f.apply(this, arguments);
                try { if (modOn() && typeof r === "string" && r.indexOf(RACE) !== -1) r = r.replace(RACE, RACE_SHORT); } catch (err) {}
                return r;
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
        if (hookCreatures()) { dbg("part word and race hooks ready"); return; }
        if (tries < 600) setTimeout(function () { waitForCreatures(tries + 1); }, 500);
        else {
            if (tries === 600) dbg("creature hooks not in yet (no game loaded?); trying again on the next tap or key: " + JSON.stringify(wraps));
            retryOnInput(function () { waitForCreatures(601); });
        }
    })(0);

    // ---------------------------------------------------------------------------
    // Appearance screen: the game's panda sentences say bear for a bear-coated character
    // ---------------------------------------------------------------------------
    var APPEARANCE_SWAPS = [
        [/anthropomorphic panda/g, "anthropomorphic bear"],
        [/round panda ears/g, "round bear ears"],
        [/rounded, panda-like ears/g, "rounded, bear-like ears"],
        [/(short, (?:soft|slimy)) panda tail/g, "$1 bear tail"],
        [/panda-paws/g, "bear-paws"]
    ];
    function bearAppearance(c, s) {
        if (typeof s !== "string" || !speaksBear(c)) return s;
        APPEARANCE_SWAPS.forEach(function (sw) {
            var part = sw[0].source;
            var type = /face|anthropomorphic/.test(part) ? "faceType" : /ears/.test(part) ? "earType" : /tail/.test(part) ? "tailType" : "legType";
            if (P(function () { return c[type] === G().TYPE_PANDA; }, false)) s = s.replace(sw[0], sw[1]);
        });
        return s;
    }
    function hookAppearance() {
        var done = true;
        var text = window.appearanceText;
        if (typeof text === "function") {
            if (!tnWrapped(text, "__tnBearCake")) {
                var wt = function (c) { return bearAppearance(c, text.apply(this, arguments)); };
                wt.__tnBearCake = true; wt.__tnOriginal = text;
                window.appearanceText = wt;
            }
        } else done = false;
        // window.appearance builds its text with the game's own copy of appearanceText, then
        // prints it (for Steele) or returns it (for anyone else); catch both.
        var look = window.appearance;
        if (typeof look === "function") {
            if (!tnWrapped(look, "__tnBearCake")) {
                var wl = function (c) {
                    var who = c || window.pc;
                    if (!speaksBear(who)) return look.apply(this, arguments);
                    var out = window.output, swapped = false;
                    if (typeof out === "function") {
                        window.output = function (s) { return out.call(this, bearAppearance(who, s)); };
                        swapped = true;
                    }
                    try { return bearAppearance(who, look.apply(this, arguments)); }
                    finally { if (swapped) window.output = out; }
                };
                wl.__tnBearCake = true; wl.__tnOriginal = look;
                window.appearance = wl;
            }
        } else done = false;
        return done;
    }
    (function waitForAppearance(tries) {
        if (hookAppearance()) { dbg("appearance hook ready"); return; }
        if (tries < 600) setTimeout(function () { waitForAppearance(tries + 1); }, 500);
    })(0);
    setInterval(function () {
        if ((window.appearance && !tnWrapped(window.appearance, "__tnBearCake")) ||
            (window.appearanceText && !tnWrapped(window.appearanceText, "__tnBearCake"))) hookAppearance();
    }, 5000);

    // ---------------------------------------------------------------------------
    // Bear Hug (needs TN_CombatHooks.mod)
    // ---------------------------------------------------------------------------
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, "") || P(function () { return c.short; }, "your foe"); }
    function damageCollection(values) {
        var TC = window.TnTypeCollection;
        if (!TC && window.pc && typeof window.pc.getHPResistances === "function") TC = window.pc.getHPResistances().constructor;
        return new TC(values);
    }
    function variance(n) { return Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3))); }
    function rand(n) { return typeof window.rand === "function" ? window.rand(n) : Math.floor(Math.random() * n); }
    function bearHugImpl(allies, hostiles, attacker, target) {
        var isPC = P(function () { return attacker.getClassName() === "PlayerCharacter"; }, false);
        var tName = nameOf(target);
        var plural = !!P(function () { return target.isPlural; }, false);
        window.combatOutput(isPC
            ? "You rear up to your full height, throw your heavy arms around " + tName + " and <b>squeeze</b>. Something creaks."
            : cap(nameOf(attacker)) + " wraps you up in a crushing bear hug!", null, attacker);
        var dmg = variance(10 + 2 * attacker.level + attacker.physique() / 1.5);
        window.applyDamage({ baseDamage: damageCollection({ kinetic: dmg }), attacker: attacker, target: target, outputMinimal: true });
        if (P(function () { return target.isDefeated(); }, false)) return;
        if (P(function () { return target.isStunned(); }, false)) return;
        if (attacker.physique() / 2 + rand(20) + 1 >= target.physique() / 2 + 10) {
            P(function () { window.StaticCombatAttacks.applyStun(target, 1); });
            window.combatAppend("\n" + cap(tName) + (plural ? " are" : " is") + " left wheezing and dazed when you let go. <b>Stunned!</b>");
        } else {
            window.combatAppend("\n" + cap(tName) + " wriggle" + (plural ? "" : "s") + " free and catch" + (plural ? "" : "es") + " " + (plural ? "their" : P(function () { return target.mfn("his", "her", "its"); }, "their")) + " breath.");
        }
    }
    var abilityDone = false;
    function registerAbility() {
        var CA = window.TnCombatAttacks;
        var SCA = window.TnSingleCombatAttack;
        if (!CA || !SCA || !Array.isArray(CA.a)) return false;
        if (CA.TnBearHug) return true;
        var hug = new SCA();
        hug.ButtonName = "Bear Hug";
        hug.TooltipTitle = "Bear Hug";
        hug.TooltipBody = "Grab your foe and squeeze for physique-based kinetic damage, with a chance to stun them for a round. Foes with higher physique resist the stun more often. Needs the Bear Hug perk.";
        hug.EnergyCost = 15;
        hug.RequiresPerk = PERK;
        hug.RequiresTarget = true;
        hug.SetAttackTypeFlags(SCA.ATF_SPECIAL);
        hug.Implementor = bearHugImpl;
        hug.ExtendedDisplayabilityCheck = function () { return modOn(); };
        CA.TnBearHug = hug;
        CA.a.push(hug);
        return true;
    }
    (function waitForCombat(tries) {
        try { if (registerAbility()) { abilityDone = true; dbg("Bear Hug ready"); return; } } catch (err) { dbg("Bear Hug: " + (err && err.message || err)); }
        if (tries < 360) setTimeout(function () { waitForCombat(tries + 1); }, 500);
        else dbg("TN_CombatHooks.mod isn't loaded, so the Bear Hug button can't be added. The rest works.");
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var pc = window.pc;
        var race = P(function () { return pc.race(); }, "?");
        var hug = P(function () { return pc.hasPerk(PERK); }, false);
        return "Jade sells the Chocolate Bear Cake (" + PRICE.toLocaleString() + " credits) on Tavros. Eat it from your inventory to become a big, shaggy bear, a few changes at a time: chocolate brown fur, round bear ears, a short muzzle, heavy clawed arms, broad plantigrade paws, a stubby tail and a heavier build. With the full look, the game calls you a <b>bear-morph</b> (short: <b>bear</b>)." +
            "\n\nOnce you have the muzzle, a cake can also give you <b>Bear Hug</b>: a special attack in combat (15 energy) that deals physique-based damage and may stun. It needs TN_CombatHooks.mod. Any character with panda parts and brown, cinnamon, russet, black or white fur is described with bear words instead of panda words." +
            "\n\nSteele right now: " + race + (hug ? ", knows Bear Hug." : ".") +
            "\nBear Hug button: " + (abilityDone ? "ready" : "not loaded (TN_CombatHooks.mod missing?)") + ".";
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Chocolate Bear Cake: a brown bear transformation, the bear-morph race, and Bear Hug.",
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

    window.tnBearCake = {
        on: modOn,
        status: function () {
            return {
                item: !!itemClass(), race: !!(window.raceScoreObject && window.raceScoreObject._tnBearCake),
                hooks: JSON.parse(JSON.stringify(wraps)), bearHug: abilityDone, lastError: lastError && String(lastError)
            };
        },
        // for testing from the console
        _eat: function (count, c) { return eat(c || window.pc, count); },
        _available: function (c) { var a = available(c || window.pc); return { open: a.open.map(function (x) { return x.id; }), locked: a.locked.map(function (x) { return x.id; }) }; },
        _stage: function (c) { return stage(c || window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _hug: function (target) { return bearHugImpl([], [], window.pc, target); },
        _speaksBear: function (c) { return speaksBear(c || window.pc); },
        _bearWords: bearWords,
        _page: pageHtml
    };
})();
