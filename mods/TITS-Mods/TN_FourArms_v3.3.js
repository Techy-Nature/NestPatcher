/* TN Four Arms for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   A transformative pill that Jade sells on Tavros. It grows Steele a second pair of arms, just
   below the first, like the game's four-armed myr. Legs and everything else stay as they are.

   - Where: Jade's shop on Tavros sells "Quadrarm" (a pill), 1,500 credits a pill.
   - Take it from your inventory. It works in two stages, one per pill:
       1. Two firm buds swell on Steele's sides, just below the arms (a hidden "Arm Buds" status).
       2. The buds grow into a full second pair of arms with hands, matching the first pair.
          Steele gets the "Four Arms" perk.
     A third pill does nothing: the box says so and the pill is used up.
   - The new arms always match the first pair. The game describes arms by Steele's arm type, so
     when a later transformative changes the arms, both pairs change together.
   - Look screen: one sentence about the second pair (or the buds), right before the game's
     sentence about Steele's hands. Needs TN_FourArms_v3.3.mod.
   - Other mods: the "Four Arms" perk is the check. Use pc.hasPerk("Four Arms") or
     window.tnFourArms.has(pc). The buds don't count.
   - Roravan: a four-armed bear-morph (Chocolate Bear Cake) reads as a "roravan", Bhakar's race
     on Tavros. Losing the arms or the bear look puts the old race name back.
   - Settings (TN Mod Settings > Four Arms): "Lose the extra arms" takes the second pair (or the
     buds) away again. Do that before removing the mod, or the perk stays on the Perks screen.
   - Turned off (Android switch): Jade stops selling it and a four-armed bear reads as a bear
     again. Pills and arms stay.
   Written by Claude at TechyNest's behest.
   Console: tnFourArms._take(), tnFourArms.has(pc), tnFourArms.stage(pc), tnFourArms.status() */
(function () {
    "use strict";
    if (window.tnFourArms) return;

    var MOD_ID = "TN_FourArms";
    var NAME = "Four Arms";
    var ITEM_CLASS = "TnQuadrarm";
    var SHORT = "Quadrarm";
    var LONG = "Quadrarm";
    var PRICE = 1500;
    var SELLER = "Jade";
    var PERK = "Four Arms";
    var PERK_DESC = "A second pair of arms grows from your sides just below the first, a perfect match for them. Four arms, four hands.";
    var BUDS = "Arm Buds";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Four Arms] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Four Arms] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function out(text) { P(function () { window.output(text); }); }

    // ---------------------------------------------------------------------------
    // The check other mods use
    // ---------------------------------------------------------------------------
    function has(c) { return P(function () { return !!c && c.hasPerk(PERK); }, false); }
    function hasBuds(c) { return P(function () { return !!c && c.hasStatusEffect(BUDS); }, false); }
    // 0 = two arms, 1 = buds, 2 = four arms
    function stage(c) { return has(c) ? 2 : (hasBuds(c) ? 1 : 0); }
    function isPlayer(c) { return P(function () { return c === window.pc || c.getClassName() === "PlayerCharacter"; }, false); }

    function arms(c) { return P(function () { return c.armsDescript(); }, "arms"); }
    function armsAdj(c) { return P(function () { return c.armsDescript(true); }, "arms"); }
    function hands(c) { return P(function () { return c.hands(); }, "hands"); }

    function giveBuds(c) {
        P(function () { c.createStatusEffect(BUDS, 0, 0, 0, 0, true, "", "Two buds on your sides, the start of a second pair of arms.", false, 0); });
    }
    function giveArms(c) {
        P(function () { if (c.hasStatusEffect(BUDS)) c.removeStatusEffect(BUDS); });
        P(function () { if (!c.hasPerk(PERK)) c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC); });
        P(function () { c._cachedRace = null; });
    }
    function loseArms(c) {
        var n = 0;
        P(function () { if (c.hasPerk(PERK)) { c.removePerk(PERK); n++; } });
        P(function () { if (c.hasStatusEffect(BUDS)) { c.removeStatusEffect(BUDS); n++; } });
        P(function () { c._cachedRace = null; });
        return n;
    }

    // ---------------------------------------------------------------------------
    // Taking the pill
    // ---------------------------------------------------------------------------
    function take(c) {
        var parts = [];
        parts.push("You pop the chalky, four-lobed pill out of its blister and swallow it dry. It leaves a faint mint-and-copper taste behind, and a moment later a deep, tingling warmth spreads across your ribs.");
        var st = stage(c);
        if (st === 0) {
            giveBuds(c);
            parts.push("The warmth gathers on your sides, just below your " + arms(c) + ", and turns into a dull, insistent ache. You press a hand to one side and feel something hard shifting under your " + P(function () { return c.skinFurScales(); }, "skin") + ". Over the next few minutes, two firm, tender bumps swell up there, one on each side, about the size of a clenched fist. When you flex, they twitch along with your shoulders.");
            parts.push("<b>You have two arm buds on your sides.</b> The box says a second pill will finish the job.");
        } else if (st === 1) {
            giveArms(c);
            parts.push("The buds on your sides throb, then stretch. You can only grit your teeth and hold still as they push outward, lengthening into upper arms, then elbows, then forearms, the whole time growing " + P(function () { return c.skinFurScales(); }, "skin") + " to match the rest of you. Last come the " + hands(c) + ", unfolding finger by finger until they look exactly like your first pair.");
            parts.push("For a while the new limbs just hang there, heavy and numb. Then feeling floods into them all at once, and you flex all twenty fingers at the same time. It’s strange at first, but within a few tries your new " + arms(c) + " move as easily as the old ones, and you catch yourself crossing one pair while the other rests on your hips.");
            parts.push("<b>You now have four arms!</b> (Perk Gained: Four Arms)");
        } else {
            parts.push(pick([
                "The warmth runs along all four of your " + arms(c) + ", then fades. Nothing else happens. You already have as many arms as Quadrarm can give you.",
                "Your four " + hands(c) + " tingle for a moment, and that’s all. The pill has nothing left to grow on you."
            ]));
        }
        P(function () { c.changeLust(2); });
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
        try { chunks.push([["tn-fourarms-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
            ["Sterilex", "AmberSeed", "Cerespirin", "Kirkite"].some(function (n) {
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
    function itemClass() { return window.TnQuadrarmItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnQuadrarmItem) return window.TnQuadrarmItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Quadrarm item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnQuadrarmItem || null;
    }
    var TOOLTIP = "A small foil blister pack holding one chalky, four-lobed pill. The label shows a cheerful cartoon spacer juggling a drink, a datapad, a wrench and a sandwich, all at once, and reads <i>“QUADRARM: Why stop at two?”</i>\n\nThe small print explains that <b>the first pill grows two buds</b> just below your arms and <b>a second pill grows them into a full second pair</b>, matched to the first. It adds, <i>“Not for use by beings who already have four or more arms. Consult your tailor about sleeves.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnQuadrarmItem = existing; return; }
        class TnQuadrarm extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a pill labeled ‘Quadrarm’";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.targetsSelf = true;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // false = used up, and the game puts up its own Next button.
            useFunction(target) {
                var c = target || window.pc;
                window.clearOutput();
                P(function () { window.clearBust(); });
                if (!c || !isPlayer(c)) {
                    out("Quadrarm is meant for you. Better keep it for yourself.");
                    return false;
                }
                out(take(c));
                return false;
            }
        }
        Object.defineProperty(TnQuadrarm, "name", { value: ITEM_CLASS });
        new TnQuadrarm();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnQuadrarm);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnQuadrarm);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnQuadrarm;
        window.TnQuadrarmItem = TnQuadrarm;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Look screen (TN_FourArms_v3.3.mod calls this right before the game's hand sentence)
    // ---------------------------------------------------------------------------
    function lookText(c) {
        var st = stage(c);
        if (!st) return "";
        var you = isPlayer(c);
        if (st === 1) {
            return you
                ? " Two firm, tender buds sit on your sides just below your " + arms(c) + ", the start of a second pair."
                : " Two firm buds sit on [creature.hisHer] sides just below [creature.hisHer] " + arms(c) + ", the start of a second pair.";
        }
        return you
            ? " Just below your first pair, a second pair of " + armsAdj(c) + " grows from your sides, a perfect match for the first, giving you four arms and four " + hands(c) + " to work with."
            : " Just below [creature.hisHer] first pair, a second pair of " + armsAdj(c) + " grows from [creature.hisHer] sides, giving [creature.himHer] four arms in all.";
    }
    window.tnFourArmsLook = function (c) { return P(function () { return lookText(c); }, ""); };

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
        if (tnWrapped(orig, "__tnFourArms")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnFourArms = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    // Mod libraries: Jade's Specials button (TN_JadeCatalog with TN_Items and TN_Events) holds the
    // item, under "Extra limbs". Without those libraries it goes in her Buy list the old way.
    function stockOldWay() {
        (function waitForShop(tries) {
            if (hookShop()) return;
            if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
        })(0);
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnFourArms")) hookShop(); }, 5000);
    }
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Extra limbs", id: ITEM_CLASS, name: LONG,
                tooltip: "Buds first, then a second pair of arms.",
                priceLine: LONG + ": buds first, then a second pair of arms.",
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
    // Roravan: a four-armed bear reads as a roravan (Bhakar's race on Tavros)
    // ---------------------------------------------------------------------------
    // The game turns a race key into its display name through window.overrideRaceDisplay(c),
    // which hands back a fresh object each call. Chocolate Bear Cake adds the "bear-morph" key;
    // this names it "roravan" while the creature has the Four Arms perk. Half-races, taurs and
    // nagas follow, since the game builds those from the same name. Losing the arms, the bear
    // look or turning this mod off puts the old name back.
    var RORAVAN = "roravan", BEAR_KEY = "bear-morph";
    function isRoravan(c) { return modOn() && has(c); }
    function hookRaceNames() {
        var orig = window.overrideRaceDisplay;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnFourArms")) return true;
        var wrapped = function (c) {
            var o = orig.apply(this, arguments);
            try {
                if (o && typeof o === "object" && isRoravan(c)) {
                    Object.defineProperty(o, BEAR_KEY, {
                        enumerable: true, configurable: true,
                        get: function () { return RORAVAN; }
                    });
                                    }
            } catch (err) { dbg("race name: " + (err && err.message || err)); }
            return o;
        };
        wrapped.__tnFourArms = true;
        wrapped.__tnOriginal = orig;
        window.overrideRaceDisplay = wrapped;
        P(function () { window.pc._cachedRace = null; });
        dbg("race names hooked");
        return true;
    }
    (function waitForRaceNames(tries) {
        if (hookRaceNames()) return;
        if (tries < 600) setTimeout(function () { waitForRaceNames(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.overrideRaceDisplay && !tnWrapped(window.overrideRaceDisplay, "__tnFourArms")) hookRaceNames(); }, 5000);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastLose = "";
    function pageHtml() {
        var pc = window.pc;
        var st = stage(pc);
        var now = st === 2 ? "four arms (Four Arms perk)" : st === 1 ? "two arms and two arm buds" : "two arms";
        var html = "Jade sells Quadrarm (" + PRICE.toLocaleString() + " credits, a pill) on Tavros. Take it from your inventory to grow a second pair of arms just below the first: the first pill grows two buds, a second pill grows them into full arms with hands. Both pairs always match, so a later arm transformation changes all four." +
            "\n\nOther mods can check for the <b>Four Arms</b> perk (budding arms don’t count)." +
            "\n\nSteele right now: " + now + "." +
            "\n\n<b>Lose the extra arms</b> takes the second pair (or the buds) away again. Use it before removing this mod, or the perk stays on the Perks screen." + (lastLose ? "\n" + lastLose : "");
        html += '<button type="button" data-mod-act="lose">Lose the extra arms</button>';
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Quadrarm pill: grows Steele a second pair of arms, matched to the first.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "lose") {
                    var n = window.pc ? loseArms(window.pc) : 0;
                    lastLose = n ? "Done: Steele is back to two arms." : "Nothing to take away.";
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

    window.tnFourArms = {
        on: modOn,
        has: function (c) { return has(c || window.pc); },
        stage: function (c) { return stage(c || window.pc); },
        perk: PERK,
        status: function () { return { item: !!itemClass(), lastError: lastError && String(lastError) }; },
        // for testing from the console
        _take: function (c) { return take(c || window.pc); },
        _lose: function (c) { return loseArms(c || window.pc); },
        _look: function (c) { return lookText(c || window.pc); },
        _hookShop: hookShop,
        _item: ensureItem,
        _page: pageHtml
    };
})();
