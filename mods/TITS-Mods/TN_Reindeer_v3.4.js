/* TN Reindeer for Trials in Tainted Space (Modv3.4, checked against 0.9.169 and 0.9.170).
   A reindeer-morph transformation. The game has deer (Deerium, Deerium Lite) but no reindeer, so
   this one builds on the game's own deer parts and adds what makes a reindeer: a thick gray-brown
   winter coat with a creamy white ruff and rump, broad snow hooves, blue winter eyes and antlers
   for every Steele, not just ones with a cock.

   - Where: Jade's shop on Tavros, Specials > Mammals, "Rangiferin" (a medipen), 1,500 credits.
     Without the mod libraries it sits in her Buy list instead.
   - Take it from your inventory. Each pen makes one to three changes, in three stages:
       1. Thick gray-brown fur, furred deer ears and deep blue deer eyes.
       2. A long, fully furred reindeer muzzle, digitigrade legs on broad cloven hooves, a short
          fluffy tail, creamy white fur on your throat, chest and rump, and (setting) cocks and
          pussies turn into the game's deer ones.
       3. Antlers (small or large, see Settings), then the "Winter Coat" perk.
     After that, a pen does nothing and is used up.
   - Winter Coat: while Steele is furred, the cold can't hurt them (Uveto's cold and the like),
     the same way the game's Wooly perk works for a woolly coat. The Look screen gets a line about it.
   - Race: with the full deer look and Winter Coat, the game calls Steele a "reindeer" (half-races
     and the like follow the same name).
   - Settings (TN Mod Settings > Reindeer): Antler size (By your look, Small, Large), Change
     genitals (on by default), and "Lose the reindeer look", which puts back the body from before
     your first pen and takes Winter Coat away. Use it before removing this mod.
   - Turned off (Android switch): Jade stops selling it, Winter Coat stops keeping out the cold
     and the race reads as deer again. Pens and body parts stay.
   Written by Claude at TechyNest's behest.
   Console: tnReindeer._take(), tnReindeer.stage(pc), tnReindeer.has(pc), tnReindeer.status() */
(function () {
    "use strict";
    if (window.tnReindeer) return;

    var MOD_ID = "TN_Reindeer";
    var NAME = "Reindeer";
    var ITEM_CLASS = "TnRangiferin";
    var SHORT = "Rangiferin";
    var LONG = "Rangiferin";
    var PRICE = 1500;
    var SELLER = "Jade";
    var PERK = "Winter Coat";
    var PERK_DESC = "A dense reindeer coat of hollow, insulating hairs. While you are furred, cold weather can’t hurt you.";
    var OWNER = "reindeer";
    var SNAP_FLAG = "TN_REINDEER_SNAPSHOT";
    var MARK_FLAG = "TN_REINDEER_MARKINGS";
    var ANTLER_FLAG = "TN_REINDEER_ANTLERS";   // "small" or "large", picked at the first antlers
    var STORE = "tn.reindeer.v1";

    var FUR = "gray-brown";
    var EYES = "deep blue";
    var MARK_COLOR = "creamy white";
    var MARK_AREAS = ["throat", "chest", "rump"];
    var ANTLERS = { small: { count: 8, length: 10 }, large: { count: 14, length: 20 } };
    var RACE_KEY = "deer", RACE_NAME = "reindeer";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Reindeer] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Reindeer] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function G() { return window.GLOBAL || {}; }
    function flags() { return window.flags || {}; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function out(text) { P(function () { window.output(text); }); }
    function b(s) { return "<b>" + s + "</b>"; }
    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function isPlayer(c) { return P(function () { return c === window.pc || c.getClassName() === "PlayerCharacter"; }, false); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { antlers: "auto", genitals: true };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && (saved.antlers === "small" || saved.antlers === "large")) s.antlers = saved.antlers;
            if (saved && saved.genitals === false) s.genitals = false;
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // Body checks
    // ---------------------------------------------------------------------------
    function has(c) { return P(function () { return !!c && c.hasPerk(PERK); }, false); }
    function hasFur(c) { return P(function () { return c.skinType === G().SKIN_TYPE_FUR; }, false); }
    function skinWord(c) { return P(function () { return c.skinFurScales(); }, "skin"); }
    // Antler size: the setting, or picked once from Steele's look (feminine = smaller, like cows).
    function antlerSize(c) {
        if (settings.antlers === "small" || settings.antlers === "large") return settings.antlers;
        var f = flags();
        if (f[ANTLER_FLAG] === "small" || f[ANTLER_FLAG] === "large") return f[ANTLER_FLAG];
        var size = P(function () { return c.femininity; }, 50) >= 60 ? "small" : "large";
        f[ANTLER_FLAG] = size;
        return size;
    }

    // ---------------------------------------------------------------------------
    // The prose for each change (TN_BodyTF calls these after setting the part)
    // ---------------------------------------------------------------------------
    var TEXT = {
        skin: function (pc) {
            return "Your " + P(function () { return pc.skinDescript(); }, "skin") + " prickles all over, then itches like mad. You scratch at your arm and your fingers come away tangled in soft fuzz: fur is coming in everywhere, thick and fast. By the time the itching fades, you’re wrapped in a deep, dense coat of hollow hairs that traps your body heat like a down jacket. " + b("You’re covered in thick fur!");
        },
        fur: function (pc) {
            return "Your fur ripples as its color shifts, settling into the soft gray-brown of a reindeer’s winter coat, darker along your back and paler toward your belly. " + b("Your fur is now " + FUR + "!");
        },
        ears: function (pc) {
            P(function () { pc.earLength = 4; });
            return "Your ears tingle and pull back along your head. They stretch into short, rounded leaf shapes that sit out to the sides, with a dense layer of fur on the back and a fuzzy lining inside that keeps the wind out. They swivel on their own at every little sound. " + b("You now have furred reindeer ears!");
        },
        eyes: function (pc) {
            return "Your vision blurs, and you blink hard until it clears. Your eyes feel bigger, rounder, and the dim corners of the room look brighter than they should. In your codex’s reflection, your irises have turned a deep, glossy blue, just like a reindeer’s in the long polar night. " + b("You now have " + EYES + " deer eyes!");
        },
        face: function (pc) {
            return "Your jaw aches, then your whole face pushes forward. Your nose and mouth stretch into a long, broad muzzle, and the fur sweeps right over the top of it to the very tip of your nose, leaving only a soft, fuzzy, dark-tipped nose that breathes warm, damp air. Unlike other deer, there isn’t a bare patch on it anywhere, which makes sense for a face built for snowstorms. " + b("You now have a fully furred reindeer muzzle!");
        },
        legs: function (pc, t, had) {
            var start = had !== 2
                ? "Your lower body shudders and reshapes itself until you’re standing on two legs. "
                : "";
            return start + "Your legs lengthen below the knee, and your heels lift until you’re balanced on your toes, then on two big, broad, cloven hooves. They splay wide when you put your weight on them, ready for snow and soft ground, and every step comes with a faint click from your ankles. " + b("You now have furred reindeer legs with hooves!");
        },
        tail: function (pc, t, had) {
            return (had
                ? "Your tail shrinks and fluffs up, "
                : "A little bump above your rear swells and sprouts fur, ") +
                "until a short, stubby, fluffy reindeer tail sits there, flicking when you’re pleased. " + b("You now have a short, fluffy reindeer tail!");
        },
        markings: function (pc) {
            return "The fur on your throat and chest grows longer and paler until it forms a thick, creamy white ruff, and a matching pale patch spreads across your rump. " + b("You now have creamy white reindeer markings!");
        },
        cock: function (pc, t, info) {
            return "Your " + info.before + " throbs and stiffens, then reshapes itself into a tapered, pink deer cock" + (P(function () { return pc.hasSheath(info.index); }, false) ? " in its sheath" : ", and a furry sheath forms around its base") + ". " + b("You now have a deer cock!");
        },
        vagina: function (pc, t, info) {
            return "A deep, slow warmth runs through your " + info.before + " and leaves it changed: plumper, deeper and more flexible. " + b("You now have a deer pussy!");
        },
        horns: function (pc, t) {
            var small = t.count <= ANTLERS.small.count;
            return "Two hard knots push up through the fur on top of your head and keep going. Fuzzy, velvet-covered stalks branch and rebranch as you watch, until " +
                (small ? "a neat, graceful set of antlers" : "a huge, sweeping rack") + " with " + t.count + " points crowns your head, about " + t.length + " inches tall. " +
                "Soon the velvet itches and peels away, leaving smooth, pale-brown bone. " + b("You now have reindeer antlers!");
        }
    };
    function textFor(part, pc, t, extra) {
        var f = TEXT[part];
        return typeof f === "function" ? f(pc, t, extra) : null;
    }

    // ---------------------------------------------------------------------------
    // The three stages (TN_BodyTF targets)
    // ---------------------------------------------------------------------------
    function stageParts(c, n) {
        if (n === 1) return [
            { part: "skin", type: "SKIN_TYPE_FUR", flags: ["FLAG_FLUFFY"] },
            { part: "fur", color: FUR },
            { part: "ears", type: "TYPE_DEER", flags: ["FLAG_FURRED"] },
            { part: "eyes", type: "TYPE_DEER", color: EYES }
        ];
        if (n === 2) {
            var p = [
                { part: "face", type: "TYPE_DEER", flags: ["FLAG_LONG", "FLAG_MUZZLED", "FLAG_FURRED"] },
                { part: "legs", type: "TYPE_DEER", flags: ["FLAG_DIGITIGRADE", "FLAG_HOOVES", "FLAG_FURRED"] },
                { part: "tail", type: "TYPE_DEER", count: 1, flags: ["FLAG_SHORT", "FLAG_FURRED", "FLAG_FLUFFY"] },
                { part: "markings", color: MARK_COLOR, areas: MARK_AREAS }
            ];
            if (settings.genitals) {
                p.push({ part: "cock", type: "TYPE_DEER" });
                p.push({ part: "vagina", type: "TYPE_DEER" });
            }
            return p;
        }
        var a = ANTLERS[antlerSize(c)];
        return [{ part: "horns", type: "TYPE_DEER", count: a.count, length: a.length }];
    }
    function target(c, n) { return { parts: stageParts(c, n), text: textFor }; }
    function lib() { var L = window.tnBodyTF; return L && typeof L.step === "function" ? L : null; }
    var ownerDone = false;
    function ensureOwner(L) {
        if (ownerDone || !L) return;
        L.owner(OWNER, { snapshotFlag: SNAP_FLAG, markingsFlag: MARK_FLAG, active: function () { return modOn(); } });
        ownerDone = true;
    }
    function stageDone(c, n) { var L = lib(); ensureOwner(L); return !L || L.isComplete(c, target(c, n), OWNER); }
    // 1-3 = working on that stage, 4 = all parts in place (Winter Coat comes next), 5 = done
    function stage(c) {
        if (!c) return 0;
        for (var n = 1; n <= 3; n++) if (!stageDone(c, n)) return n;
        return has(c) ? 5 : 4;
    }

    function givePerk(c) {
        P(function () { if (!c.hasPerk(PERK)) c.createPerk(PERK, 1, 0, 0, 0, PERK_DESC); });
        P(function () { c._cachedRace = null; });
    }
    function loseLook(c) {
        var L = lib(), n = 0;
        if (L && L.hasSnapshot(OWNER) && L.revert(c, OWNER)) n++;
        P(function () { if (c.hasPerk(PERK)) { c.removePerk(PERK); n++; } });
        P(function () { delete flags()[ANTLER_FLAG]; delete flags()[MARK_FLAG]; });
        P(function () { c._cachedRace = null; });
        return n;
    }

    // ---------------------------------------------------------------------------
    // Using a pen
    // ---------------------------------------------------------------------------
    function take(c) {
        var parts = [];
        parts.push("You press the cold tip of the Rangiferin pen to your neck and click the plunger. It stings, then a chill runs through you, like stepping out into a winter night, before it gives way to a deep, cozy warmth that settles into your bones.");
        var L = lib();
        if (!L) {
            parts.push("The warmth fades and nothing else happens. (Reindeer needs TN_BodyTF_v3.4.js from the CORE folder.)");
            return parts.join("\n\n");
        }
        ensureOwner(L);
        L.snapshot(c, OWNER);
        var max = 1 + Math.floor(Math.random() * 3);
        var changed = [];
        for (var n = 1; n <= 3 && !changed.length; n++) {
            if (stageDone(c, n)) continue;
            var t = target(c, n);
            t.parts = shuffle(t.parts);
            var r = L.step(c, t, max, OWNER);
            changed = r.messages;
        }
        changed.forEach(function (m) { parts.push(m); });
        if (!changed.length && stage(c) === 4) {
            givePerk(c);
            parts.push("The warmth doesn’t fade this time. It sinks into your fur and stays there, and you realize you can’t feel the chill of the air at all anymore. Your coat has filled in with dense, hollow hairs that would shrug off a blizzard. " + b("(Perk Gained: Winter Coat)") + " While you’re furred, the cold can’t hurt you.");
            changed.push("perk");
        }
        if (!changed.length) {
            parts.push(pick([
                "The warmth spreads through your fur and fades. Nothing else changes: Rangiferin has made you as much of a reindeer as it can.",
                "Your antlers tingle and your hooves click once on the floor, and that’s all. There’s nothing left for the pen to change."
            ]));
        }
        P(function () { c._cachedRace = null; });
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
        try { chunks.push([["tn-reindeer-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    function mod(req, id) { return P(function () { return req(id); }, null); }
    function itemParts() {
        var L = window.tnItems;
        if (L && typeof L.ready === "function" && L.ready()) return L.parts();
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
    function itemClass() { return window.TnRangiferinItem || null; }
    var lastError = null;
    function ensureItem() {
        if (window.TnRangiferinItem) return window.TnRangiferinItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Rangiferin item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnRangiferinItem || null;
    }
    var TOOLTIP = "A slim medipen with a frosted white casing, printed with a silhouette of an antlered deer trudging through falling snow. The label reads <i>“RANGIFERIN: Built for the long winter.”</i>\n\nThe small print promises a full <b>reindeer-morph</b> transformation over several doses: a thick winter coat, broad snow hooves and antlers for every user, whatever their sex. It adds, <i>“May cause sudden fondness for lichen. Not tested on sleighs.”</i>";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnRangiferinItem = existing; return; }
        class TnRangiferin extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a medipen labeled ‘Rangiferin’";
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
                    out("Rangiferin is meant for you. Better keep it for yourself.");
                    return false;
                }
                out(take(c));
                return false;
            }
        }
        Object.defineProperty(TnRangiferin, "name", { value: ITEM_CLASS });
        new TnRangiferin();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnRangiferin);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnRangiferin);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnRangiferin;
        window.TnRangiferinItem = TnRangiferin;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Markings owner (the Appearance line for the white ruff and rump comes from TN_BodyTF)
    // ---------------------------------------------------------------------------
    (function registerOwner(tries) {
        var L = lib();
        if (L) { ensureOwner(L); return; }
        if (tries < 120) setTimeout(function () { registerOwner(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Winter Coat: no cold damage while furred
    // ---------------------------------------------------------------------------
    function coldProof(c) { return modOn() && has(c) && hasFur(c); }
    function findOwner(proto, key) {
        for (var p = proto; p; p = Object.getPrototypeOf(p)) if (Object.prototype.hasOwnProperty.call(p, key)) return p;
        return null;
    }
    var coldDone = false;
    function hookCold() {
        var classes = P(function () { return window.Serialization.RegisteredClasses; }, null);
        var PC = classes && (classes.PlayerCharacter || classes.Creature);
        if (typeof PC !== "function") return false;
        var o = findOwner(PC.prototype, "willTakeColdDamage");
        if (!o) return false;
        if (o.willTakeColdDamage.__tnReindeer) { coldDone = true; return true; }
        var orig = o.willTakeColdDamage;
        var wrapped = function () {
            if (P(function () { return coldProof(this); }.bind(this), false)) return false;
            return orig.apply(this, arguments);
        };
        wrapped.__tnReindeer = true;
        wrapped.__tnOriginal = orig;
        o.willTakeColdDamage = wrapped;
        coldDone = true;
        dbg("cold hooked");
        return true;
    }
    (function waitForCold(tries) {
        if (hookCold()) return;
        if (tries < 240) setTimeout(function () { waitForCold(tries + 1); }, 500);
    })(0);

    // Look screen: one line about the coat (TN_Events "appearance")
    function lookText(c, isPc) {
        if (!modOn() || !has(c)) return "";
        var you = isPc || isPlayer(c);
        if (!hasFur(c)) return you ? " Without your fur, your reindeer toughness against the cold has nowhere to live." : "";
        return you
            ? " Your " + P(function () { return c.furColor; }, FUR) + " winter coat is dense and springy, every hair hollow, and even the worst cold can’t get through it."
            : "";
    }
    (function attachLook(tries) {
        var ev = window.tnEvents;
        if (ev && typeof ev.on === "function") { ev.on("appearance", function (c, isPc) { return P(function () { return lookText(c, isPc); }, ""); }, { owner: MOD_ID, priority: 20 }); return; }
        if (tries < 120) setTimeout(function () { attachLook(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // Race name: a deer with Winter Coat reads as a reindeer
    // ---------------------------------------------------------------------------
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function hookRaceNames() {
        var orig = window.overrideRaceDisplay;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnReindeer")) return true;
        var wrapped = function (c) {
            var o = orig.apply(this, arguments);
            try {
                if (o && typeof o === "object" && modOn() && has(c)) {
                    Object.defineProperty(o, RACE_KEY, { enumerable: true, configurable: true, get: function () { return RACE_NAME; } });
                }
            } catch (err) { dbg("race name: " + (err && err.message || err)); }
            return o;
        };
        wrapped.__tnReindeer = true;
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
    setInterval(function () { if (window.overrideRaceDisplay && !tnWrapped(window.overrideRaceDisplay, "__tnReindeer")) hookRaceNames(); }, 5000);

    // ---------------------------------------------------------------------------
    // Jade's shop
    // ---------------------------------------------------------------------------
    function isSeller(keeper) { return !!keeper && P(function () { return keeper.getClassName(); }, "") === SELLER; }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnReindeer")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && isSeller(opts.shopkeeper) && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnReindeer = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        dbg("hooked the shop");
        return true;
    }
    function stockOldWay() {
        (function waitForShop(tries) {
            if (hookShop()) return;
            if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
        })(0);
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnReindeer")) hookShop(); }, 5000);
    }
    var listed = false;
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Mammals", id: ITEM_CLASS, name: LONG,
                tooltip: "Become a reindeer-morph: winter coat, snow hooves and antlers.",
                priceLine: LONG + ": a reindeer-morph, with a winter coat, snow hooves and antlers.",
                visible: function () { return modOn(); },
                stock: function () { var C = ensureItem() ? itemClass() : null; return C ? [C] : []; }
            });
            listed = true;
            dbg("listed under Jade's Specials");
            return;
        }
        if (tries < 40) setTimeout(function () { waitForCatalog(tries + 1); }, 250);
        else stockOldWay();
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastLose = "";
    var STAGE_TEXT = ["", "stage 1 (fur, ears, eyes)", "stage 2 (muzzle, hooves, tail, markings)", "stage 3 (antlers)", "all parts in place, one more pen gives Winter Coat", "a full reindeer with Winter Coat"];
    function intro(br) {
        return "Jade sells Rangiferin (" + PRICE.toLocaleString() + " credits, a medipen) on Tavros, under Specials > Mammals. Use it from your inventory to become a reindeer-morph, one to three changes a pen: thick gray-brown fur, furred deer ears and deep blue eyes; then a fully furred muzzle, broad cloven snow hooves, a short fluffy tail and a creamy white ruff and rump; then antlers, whatever your sex." + br + br +
            "Last comes the <b>Winter Coat</b> perk: while you’re furred, the cold can’t hurt you. With the full look and Winter Coat, the game calls you a <b>reindeer</b>.";
    }
    function nowLine(pc) {
        var race = P(function () { return pc.race(); }, "?");
        return "Steele right now: " + race + ", " + (STAGE_TEXT[P(function () { return stage(pc); }, 0)] || "not started") + ".";
    }
    var SIZE_LIST = [["auto", "By your look"], ["small", "Small (8 points)"], ["large", "Large (14 points)"]];
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var pc = window.pc;
        var html = intro("<br>");
        html += MK.status(nowLine(pc));
        html += MK.heading("Settings");
        html += MK.choose("antlers", "Antler size", SIZE_LIST, settings.antlers, "By your look: smaller antlers for a feminine Steele, a big rack otherwise. Picked when the antlers grow.");
        html += MK.check("genitals", settings.genitals, "Change genitals", settings.genitals ? "Stage 2 turns cocks and pussies into the game’s deer ones." : "The pens leave your genitals alone.");
        html += MK.heading("Before removing this mod") + "<b>Lose the reindeer look</b> puts back your body from before your first pen and takes Winter Coat away. Any other change made to those parts since then goes back too." + (lastLose ? "<br>" + lastLose : "");
        html = MK.page(html);
        html += '<button type="button" data-mod-act="lose">Lose the reindeer look</button>';
        return html;
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "antlers") { settings.antlers = (v === "small" || v === "large") ? v : "auto"; save(); }
            if (key === "genitals") { settings.genitals = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var pc = window.pc;
        var sizeName = SIZE_LIST.filter(function (s) { return s[0] === settings.antlers; })[0][1];
        var html = intro("\n") + "\n\n" + nowLine(pc) +
            "\n\n<b>Antler size: " + sizeName + "</b>\nBy your look: smaller antlers for a feminine Steele, a big rack otherwise." +
            "\n\n<b>Change genitals: " + (settings.genitals ? "On" : "Off") + "</b>\n" + (settings.genitals ? "Stage 2 turns cocks and pussies into the game’s deer ones." : "The pens leave your genitals alone.") +
            "\n\n<b>Lose the reindeer look</b> puts back your body from before your first pen and takes Winter Coat away. Use it before removing this mod." + (lastLose ? "\n" + lastLose : "");
        html += '<button type="button" data-mod-act="antlers">Antler size: ' + sizeName + "</button>";
        html += '<button type="button" data-mod-act="genitals">Change genitals: ' + (settings.genitals ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="lose">Lose the reindeer look</button>';
        return html;
    }
    function act(a) {
        if (a === "antlers") {
            var i = SIZE_LIST.map(function (s) { return s[0]; }).indexOf(settings.antlers);
            settings.antlers = SIZE_LIST[(i + 1) % SIZE_LIST.length][0]; save(); return true;
        }
        if (a === "genitals") { settings.genitals = !settings.genitals; save(); return true; }
        if (a === "lose") {
            var n = window.pc ? loseLook(window.pc) : 0;
            lastLose = n ? "Done: the reindeer look is gone." : "Nothing to take away.";
            return true;
        }
        return false;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Jade's Rangiferin medipen: a reindeer-morph transformation with a winter coat, snow hooves, antlers for everyone and the Winter Coat perk.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: act
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnReindeer = {
        on: modOn,
        has: function (c) { return has(c || window.pc); },
        stage: function (c) { return stage(c || window.pc); },
        perk: PERK,
        settings: function () { return { antlers: settings.antlers, genitals: settings.genitals }; },
        status: function () { return { item: !!itemClass(), listed: listed, cold: coldDone, bodyTF: !!lib(), lastError: lastError && String(lastError) }; },
        // for testing from the console
        _take: function (c) { return take(c || window.pc); },
        _lose: function (c) { return loseLook(c || window.pc); },
        _look: function (c) { return lookText(c || window.pc, true); },
        _set: function (k, v) { if (k in settings) { settings[k] = v; save(); } },
        _act: act,
        _item: ensureItem,
        _hookShop: hookShop,
        _page: pageHtml,
        _pageButtons: pageHtmlButtons
    };
})();
