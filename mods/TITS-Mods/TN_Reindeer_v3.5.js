/* TN Reindeer for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston, from a player's suggestion ("a reindeer morph mod, because
   somehow that's not already a thing"). The first mod built on TN_BodyTF.

   - Where: Jade's shop on Tavros, Specials > Mammals: "Reindeer Gingersnap" (a food item),
     1,500 credits. Without the mod libraries it goes in her normal Buy list.
   - Eat it from your inventory. Like the game's Amber Seed, one cookie makes 1 to 4 changes,
     picked at random from what's left, in three stages, using the game's own deer parts:
       1. Thick, fluffy dark brown fur, deer ears, a short fluffy deer tail, big dark brown eyes.
       2. Once you have the fur: creamy white markings on your neck ruff, belly, rump and tail
          tip, a long furred deer snout (or the game's black button nose, see settings), two
          digitigrade hooved deer legs (taur and naga bodies become two legs) and a big pair of
          antlers, whatever your gender, like real reindeer.
       3. Once you have the deer face: deer cocks (sheathed, tapered) and deer pussies.
     Thick, fluffy fur also gives the game's own Icy Veins perk (no cold damage outdoors, the
     same perk the game gives for a fluffy coat; the game takes it away if the fluff goes).
   - Race: with the deer look plus the reindeer coat and antlers the game calls you a
     "reindeer-morph" (short "reindeer"). With the deer parts only you're the game's deer.
   - Settings (TN Mod Settings > Reindeer): snout or button nose, deer genitals on/off,
     and "Undo the reindeer changes", which puts back the body you had before your first cookie.
   - Turned off (Android switch): Jade stops selling it and the race name goes back to the
     game's. Everything it changes is the game's own body data, so those changes stay if you
     remove this mod; only the creamy white markings are this mod's (TN_BodyTF), and they stop
     showing in Appearance.
   Flags (saved with the game): TN_REINDEER_DOSES, TN_REINDEER_ICY, TN_BODYTF_SNAPSHOT_Reindeer,
   TN_BODYTF_MARKINGS_Reindeer.
   Console: tnReindeer._eat(n), tnReindeer.status() */
(function () {
    "use strict";
    if (window.tnReindeer) return;

    var MOD_ID = "TN_Reindeer";
    var NAME = "Reindeer";
    var OWNER = "Reindeer";
    var ITEM_CLASS = "TnReindeerGingersnap";
    var SHORT = "Gingersnap";
    var LONG = "reindeer gingersnap";
    var PRICE = 1500;
    var SELLER = "Jade";
    var STORE = "tn.reindeer.v1";
    var RACE = "reindeer-morph";
    var RACE_SHORT = "reindeer";

    var FUR = "dark brown";
    var MARK_COLOR = "creamy white";
    var MARK_AREAS = ["neck ruff", "belly", "rump", "tail tip"];
    var EYES = "dark brown";
    var ANTLER_POINTS = 10;
    var ANTLER_LENGTH = 16;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [Reindeer] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Reindeer] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function G() { return window.GLOBAL || {}; }
    function b(s) { return "<b>" + s + "</b>"; }
    function chance(n) { return Math.floor(Math.random() * n) === 0; }
    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function parse(s) { return P(function () { return window.ParseText(s); }, s); }

    var settings = { face: "snout", genitals: true };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.face === "nose") settings.face = "nose";
        if (raw.genitals === false) settings.genitals = false;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- The target (TN_BodyTF) ---------- */
    function faceFlags() { return settings.face === "nose" ? [] : ["FLAG_LONG", "FLAG_MUZZLED", "FLAG_FURRED"]; }
    function stage1() {
        return [
            { part: "skin", type: "SKIN_TYPE_FUR", flags: ["FLAG_FLUFFY"] },
            { part: "fur", color: FUR },
            { part: "ears", type: "TYPE_DEER", flags: ["FLAG_FURRED"] },
            { part: "tail", type: "TYPE_DEER", count: 1, flags: ["FLAG_SHORT", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "eyes", type: "TYPE_DEER", color: EYES }
        ];
    }
    function stage2() {
        return [
            { part: "markings", color: MARK_COLOR, areas: MARK_AREAS.slice() },
            { part: "face", type: "TYPE_DEER", flags: faceFlags() },
            { part: "legs", type: "TYPE_DEER", flags: ["FLAG_DIGITIGRADE", "FLAG_HOOVES", "FLAG_FURRED"] },
            { part: "horns", type: "TYPE_DEER", count: ANTLER_POINTS, length: ANTLER_LENGTH }
        ];
    }
    function stage3() {
        if (!settings.genitals) return [];
        return [{ part: "cock", type: "TYPE_DEER" }, { part: "vagina", type: "TYPE_DEER" }];
    }
    // The library changes a part before it asks for its text, so what Steele had before is
    // read here, just before each step.
    var before = { skin: "skin", horns: false };
    function readBefore(pc) {
        before.skin = P(function () { return pc.hasScales() ? "scales" : pc.hasChitin() ? "chitin" : pc.hasFeathers() ? "feathers" : pc.hasFur() ? "fur" : pc.skinType === G().SKIN_TYPE_GOO ? "goo" : "skin"; }, "skin");
        before.horns = P(function () { return pc.horns > 0 && pc.hornType !== G().TYPE_DEER; }, false);
        before.hornsDeer = P(function () { return pc.horns > 0 && pc.hornType === G().TYPE_DEER; }, false);
    }
    var TEXT = {
        skin: function () {
            var from = before.skin;
            return (from === "fur"
                ? "Your fur bristles and thickens all at once, every hair splitting and fluffing until you feel like you’ve been wrapped in a winter coat."
                : "Your " + from + " prickles all over, then itches like mad. You scratch, and " + (from === "skin" ? "a dense, downy fuzz is already pushing up under your fingers" : from === "goo" ? "your gooey surface firms up into skin and sprouts a dense, downy fuzz" : "your " + from + " flakes away under your fingers, revealing a dense, downy fuzz underneath") + ". In moments it’s grown out into a thick, fluffy pelt, warm and soft and twice as deep as any fur you’ve seen on a station.") +
                " " + b("You’re covered in thick, fluffy fur!");
        },
        fur: function () { return "A shiver runs from your nose to your toes, and your fur darkens in its wake, settling into a rich, earthy shade like wet bark. " + b("Your fur is now " + FUR + "!"); },
        ears: function () { return "Your ears tingle, then stretch, growing long and leaf-shaped as they creep up the sides of your head. They’re covered in soft fur and they swivel on their own at every little noise. " + b("You now have deer ears!"); },
        tail: function (pc, t, had) {
            return (had ? "Your tail shrinks and shrinks, curling in on itself" : "Something pokes out just above your [pc.butt]")
                + " until all that’s left is a short, perky little tail with a fluffy pom of fur on the end. It flicks up whenever you’re startled. " + b("You now have a short, fluffy deer tail!");
        },
        eyes: function () { return "Your vision swims for a second, and when it clears everything looks a little wider and a little softer. Your codex shows big, glossy, liquid eyes looking back at you. " + b("You now have dark brown, doe-like eyes!"); },
        markings: function () { return "The fur on your throat fluffs out into a thick, shaggy ruff and fades to a soft cream, and the color spreads down your belly and onto your rump. You look like you rolled in snow. " + b("You now have creamy white markings on your neck ruff, belly and rump!"); },
        face: function (pc) {
            if (settings.face === "nose") {
                P(function () { pc.clearFaceFlags(); });
                return "Your nose twitches and tingles, and when you check your codex there’s a shiny black button nose right in the middle of your face. " + b("You now have a deer’s black button nose!");
            }
            return "Your jaw aches, and then your whole face is stretching forward, nose and mouth pushing out into a long, elegant snout capped with a damp black nose. Fur creeps up over it until it’s seamless with the rest of you. " + b("You now have a reindeer’s furry snout!");
        },
        legs: function (pc, t, had) {
            var from = had > 2 ? "Your lower body shudders and draws in on itself, extra legs folding away until you’re left on two" : had < 2 ? "Your lower body splits in two with a strange, sliding ache, and you find yourself standing on a pair of legs" : "Your legs buckle under you as the bones shift and stretch";
            return from + ". They’re long and slender and bend backward at the ankle, thick with fur, and they end in broad, split black hooves made for walking on snow. " + b("You now have the hooved, digitigrade legs of a reindeer!");
        },
        horns: function () {
            if (before.hornsDeer) return "Your antlers itch and ache, and then they’re growing, branching out into more and more points until they sweep up and back in a huge, heavy rack. " + b("You now have a huge rack of reindeer antlers!");
            return (before.horns ? "Your old horns crack and crumble away to dust, and" : "There’s a sharp ache at your temples, and") +
                " two knobs of bone push up through your fur, then keep going. They branch and branch again, sweeping up and back and forking into point after point, covered in a soft velvet that slowly dries and peels away. When it’s over you have to duck through doorways. " +
                b("You now have a huge rack of reindeer antlers!");
        },
        cock: function (pc, t, info) {
            return "Your " + info.before + " twitches and throbs, then shifts. " + (info.sheathed ? "It draws back into your sheath" : "A furry sheath swells up around its base") + ", and the head narrows into a smooth, tapered point. It’s pink and slick and very deer-like. " + b("You now have a sheathed, tapered deer cock!");
        },
        vagina: function (pc, t, info) {
            return "Your " + info.before + " grows hot and swollen. When the heat fades the lips are plump and dark, almost black, and a lot more sensitive than you expected. " + b("You now have a deer pussy!");
        }
    };
    function target() {
        // The coat comes first (fur, then its color), the rest of a stage in random order.
        var s1 = stage1();
        var parts = s1.slice(0, 2).concat(shuffle(s1.slice(2)));
        var pc = window.pc;
        var fur = P(function () { return pc.skinType === G().SKIN_TYPE_FUR; }, false);
        if (fur) parts = parts.concat(shuffle(stage2()));
        var deerFace = P(function () { return pc.faceType === G().TYPE_DEER; }, false);
        if (fur && deerFace) parts = parts.concat(shuffle(stage3()));
        return { parts: parts, text: TEXT };
    }
    function fullTarget() { return { parts: stage1().concat(stage2(), stage3()), text: TEXT }; }

    function lib() { return window.tnBodyTF && typeof window.tnBodyTF.step === "function" ? window.tnBodyTF : null; }
    var ownerReady = false;
    function ensureOwner() {
        var L = lib();
        if (!L) return null;
        if (!ownerReady) { L.owner(OWNER, { active: function () { return modOn(); } }); ownerReady = true; }
        return L;
    }

    /* ---------- Icy Veins ---------- */
    function fluffy(pc) { return P(function () { return pc.hasFur() && pc.hasSkinFlag(G().FLAG_FLUFFY); }, false); }
    function icyVeins(pc) {
        if (!fluffy(pc) || P(function () { return pc.hasPerk("Icy Veins"); }, true)) return "";
        P(function () { pc.createPerk("Icy Veins", 1, 0, 0, 0, "Your body has adapted to winter weather."); });
        P(function () { window.flags.TN_REINDEER_ICY = 1; });
        return "Your thick new coat traps your body heat like a blanket. You could probably curl up in a snowbank and take a nap.\n\n(" + b("Perk Gained: Icy Veins") + " - Your body has adapted to endure winter weather.)";
    }

    /* ---------- Eating it ---------- */
    // Amber Seed's count: one change, then a 1 in 2, 1 in 3 and 1 in 4 chance of one more each.
    function changeCount() { return 1 + (chance(2) ? 1 : 0) + (chance(3) ? 1 : 0) + (chance(4) ? 1 : 0); }
    function eat(pc, count) {
        var out = ["You unwrap a reindeer gingersnap and bite off an antler. It’s crisp and spicy-sweet, all ginger and molasses and cinnamon, with a little white icing scarf piped around the reindeer’s neck. By the time you’ve eaten the whole thing, a cozy warmth is spreading out from your belly like you just came in from the cold."];
        var L = ensureOwner();
        if (!L) { out.push("Nothing happens. (TN_BodyTF isn’t loaded, so the gingersnap can’t change you. Check that the Core mods are installed.)"); return out.join("\n\n"); }
        P(function () { L.snapshot(pc, OWNER); });
        readBefore(pc);
        var n = count || changeCount();
        var res = L.step(pc, target(), n, OWNER);
        var msgs = res.messages.map(parse);
        // Fur that was already there counts as the right coat, so make sure it's the fluffy kind.
        if (P(function () { return pc.hasFur() && !pc.hasSkinFlag(G().FLAG_FLUFFY); }, false)) {
            P(function () { pc.addSkinFlag(G().FLAG_FLUFFY); });
            msgs.push("Your fur puffs up all over, thickening into a deep, dense winter coat. " + b("Your fur is now thick and fluffy!"));
        }
        var icy = icyVeins(pc);
        if (icy) msgs.push(icy);
        if (msgs.length) out = out.concat(msgs);
        else if (res.blocked.length) out.push("The warmth gathers, pushes against something and fizzles out. Something about your body won’t take the change right now.");
        else out.push("The warmth settles into a happy, sleepy glow, and nothing else happens. You’re already as much of a reindeer as a cookie can make you.");
        P(function () { window.flags.TN_REINDEER_DOSES = (Number(window.flags.TN_REINDEER_DOSES) || 0) + 1; });
        P(function () { pc.changeLust(2 + msgs.length * 2); });
        P(function () { pc._cachedRace = null; });
        dbg("ate one: " + msgs.length + " changes, blocked " + res.blocked.join(",") + (res.complete ? ", complete" : ""));
        return out.join("\n\n");
    }

    /* ---------- The item (TN_Items) ---------- */
    var TOOLTIP = "A big, thick gingerbread cookie shaped like a reindeer, with a little white icing scarf and a red candy nose that’s been very carefully <i>not</i> made to look like anyone famous. It comes in a crinkly cellophane bag tied with a curl of ribbon.\n\nThe tag reads <i>“Reindeer Gingersnap: a little holiday in every bite!”</i> The small print underneath promises thick fur, hooves and a full rack of antlers, a few cookies at a time.";
    var itemClass = null;
    function ensureItem() {
        if (itemClass) return true;
        var I = window.tnItems;
        if (!I || typeof I.defineConsumable !== "function") return false;
        itemClass = I.defineConsumable({
            className: ITEM_CLASS, shortName: SHORT, longName: LONG, description: "a reindeer gingersnap",
            tooltip: TOOLTIP, price: PRICE, stackSize: 10, type: "FOOD",
            refuse: "The gingersnap is meant for you. Better keep it for yourself.",
            use: function (pc) {
                window.clearOutput();
                P(function () { window.clearBust(); });
                window.output(eat(pc));
                return true;
            }
        });
        return !!itemClass;
    }

    /* ---------- Jade ---------- */
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnReindeer")) return true;
        var wrapped = function (opts) {
            try {
                if (opts && opts.shopkeeper && P(function () { return opts.shopkeeper.getClassName(); }, "") === SELLER && modOn() && ensureItem() && opts.items && typeof opts.items.push === "function") {
                    if (opts.items.indexOf(itemClass) < 0) opts.items.push(itemClass);
                }
            } catch (err) { dbg("shop hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnReindeer = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        return true;
    }
    function stockOldWay() {
        (function waitForShop(tries) {
            if (hookShop()) return;
            if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
        })(0);
        setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnReindeer")) hookShop(); }, 5000);
    }
    (function waitForItem(tries) {
        if (ensureItem()) return;
        if (tries < 2400) setTimeout(function () { waitForItem(tries + 1); }, 250);
    })(0);
    (function waitForCatalog(tries) {
        var cat = window.tnJadeCatalog;
        if (cat && typeof cat.ready === "function" && cat.ready()) {
            cat.add({
                series: "Mammals", id: ITEM_CLASS, name: "Reindeer Gingersnap",
                tooltip: "Thick fluffy fur, hooves and a full rack of antlers, a few cookies at a time.",
                priceLine: "Reindeer Gingersnap: thick fluffy fur, hooves and a full rack of antlers, a few cookies at a time.",
                visible: function () { return modOn(); },
                stock: function () { return ensureItem() ? [itemClass] : []; }
            });
            dbg("listed under Jade’s Specials");
            return;
        }
        if (tries < 40) setTimeout(function () { waitForCatalog(tries + 1); }, 250);
        else stockOldWay();
    })(0);

    /* ---------- Race name: "reindeer-morph" ---------- */
    // Same way as TN_Nighthawk: a modifier race on top of the game's deer, with the reindeer
    // coat and antlers worth 3 each, so a full deer without them stays the game's deer.
    function hasCoat(c) {
        var L = lib(); if (!L) return false;
        var m = L.markings(OWNER);
        return P(function () { return c.furColor === FUR && c.hasSkinFlag(G().FLAG_FLUFFY); }, false) && !!m && m.color === MARK_COLOR;
    }
    function hasRack(c) { return P(function () { return c.hornType === G().TYPE_DEER && c.horns >= 8 && c.hornLength >= 12; }, false); }
    function hookRaceTable() {
        var table = window.raceScoreObject;
        if (!table) return false;
        if (table._tnReindeer) return true;
        var descs = Object.getOwnPropertyDescriptors(table);
        if (!descs.deer || !descs.deer.get) { dbg("race table has no deer entry; race name unchanged"); return true; }
        descs[RACE] = {
            enumerable: true, configurable: true,
            get: function () {
                var list = this.deer, out = {};
                Object.keys(list).forEach(function (k) {
                    if (k === "isModifier" || k === "isPrefix") return;
                    out[k] = list[k];
                });
                out["Reindeer coat (fluffy dark brown fur, creamy white ruff)"] = { score: 3, func: function (c) { return !!(modOn() && hasCoat(c)); } };
                out["Reindeer antlers (8+ points)"] = { score: 3, func: function (c) { return !!(modOn() && hasRack(c)); } };
                out.isModifier = "deer";
                return out;
            }
        };
        var copy = Object.defineProperties({}, descs);
        Object.defineProperty(copy, "_tnReindeer", { value: true });
        window.raceScoreObject = Object.freeze(copy);
        P(function () { window.pc._cachedRace = null; });
        dbg("race name ready (" + RACE + ")");
        return true;
    }
    (function waitForRaces(tries) {
        if (hookRaceTable()) return;
        if (tries < 600) setTimeout(function () { waitForRaces(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.raceScoreObject && !window.raceScoreObject._tnReindeer) hookRaceTable(); }, 5000);

    // Short race name ([pc.raceShort]) and the cock type the game picks for Steele's race.
    function ownerOfFn(obj, name) {
        for (var p = Object.getPrototypeOf(obj); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            if (Object.prototype.hasOwnProperty.call(p, name)) return p;
        }
        return null;
    }
    // The game gives each character its own copy of its methods (window.autobind), so the
    // ones already made (the loaded save) get the hook on their own copies too.
    function hookOwnCopies(proto, name, make) {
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
                if (typeof own !== "function" || own.__tnReindeer) return;
                var w = make(own);
                var fixed = function () { return w.apply(o, arguments); };
                fixed.__tnReindeer = true;
                o[name] = fixed;
            } catch (err) {}
        });
    }
    var wraps = {};
    function wrap(name, make) {
        if (wraps[name]) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        var owner = ownerOfFn(pc, name);
        if (!owner || typeof owner[name] !== "function") return false;
        var f = owner[name];
        if (!f.__tnReindeer) {
            var w = make(f);
            w.__tnReindeer = true;
            w.__tnOriginal = f;
            owner[name] = w;
        }
        hookOwnCopies(owner, name, make);
        wraps[name] = true;
        return true;
    }
    function hookCreatures() {
        var ok = wrap("raceShort", function (f) {
            return function () {
                var r = f.apply(this, arguments);
                try { if (modOn() && typeof r === "string" && r.indexOf(RACE) !== -1) r = r.replace(RACE, RACE_SHORT); } catch (err) {}
                return r;
            };
        });
        ok = wrap("getCockTypeForRace", function (f) {
            return function () {
                try { if (modOn() && this.raceShort() === RACE_SHORT) return G().TYPE_DEER; } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        return ok;
    }
    (function waitForCreatures(tries) {
        if (hookCreatures()) { dbg("short race name ready"); return; }
        if (tries < 600) setTimeout(function () { waitForCreatures(tries + 1); }, 500);
    })(0);

    /* ---------- Undo ---------- */
    function undo() {
        var L = ensureOwner(), pc = window.pc;
        if (!L || !pc) return "The libraries aren’t loaded yet.";
        if (!L.hasSnapshot(OWNER)) return "There’s nothing to undo: no reindeer gingersnap has changed this Steele.";
        L.revert(pc, OWNER);
        if (P(function () { return Number(window.flags.TN_REINDEER_ICY) === 1; }, false)) {
            if (!fluffy(pc)) P(function () { pc.removePerk("Icy Veins"); });
            P(function () { delete window.flags.TN_REINDEER_ICY; });
        }
        P(function () { pc._cachedRace = null; });
        return "Done. Steele has the body from before the first reindeer gingersnap.";
    }

    /* ---------- Settings page ---------- */
    function status() {
        var pc = window.pc;
        if (!pc) return "No game loaded.";
        var L = lib();
        var done = L ? L.isComplete(pc, fullTarget(), OWNER) : false;
        return "Steele right now: " + P(function () { return pc.race(); }, "?") + ". Gingersnaps eaten: " + (Number(P(function () { return window.flags.TN_REINDEER_DOSES; }, 0)) || 0) +
            (done ? ". Full reindeer." : ".") + (L && L.hasSnapshot(OWNER) ? " Undo is available." : "");
    }
    var FACES = [["snout", "Long furry snout"], ["nose", "Black button nose"]];
    var lastMsg = "";
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        var about = "Jade sells the Reindeer Gingersnap (Specials > Mammals, 1,500 credits). Each cookie makes 1 to 4 changes toward a reindeer: fluffy dark brown fur with a creamy white ruff, deer ears, eyes, tail, hooves and snout, a big rack of antlers, then deer genitals. A fluffy coat gives the game’s Icy Veins perk.";
        var st = P(status, "");
        if (MK) {
            MK.ensureStyle();
            return MK.page(MK.text(about) + MK.status(st + (lastMsg ? " " + lastMsg : "")) +
                MK.heading("Settings") +
                MK.choose("face", "<b>Face</b>", FACES, settings.face, "Which deer face the cookies give.") +
                MK.check("genitals", settings.genitals, "<b>Deer genitals</b>", "Off leaves cocks and pussies alone.") +
                MK.heading("Undo") +
                MK.text("Puts back the body Steele had before the first cookie. Use it before you remove the mod if you want your old body back.") +
                "<button type=\"button\" data-mod-act=\"undo\">Undo the reindeer changes</button>");
        }
        return about + "\n" + st + (lastMsg ? "\n" + lastMsg : "") +
            "\n<b>Face:</b> " + (settings.face === "nose" ? "Black button nose" : "Long furry snout") + "<button data-mod-act=\"face\">Change Face</button>" +
            "\n<b>Deer genitals:</b> " + (settings.genitals ? "On" : "Off") + "<button data-mod-act=\"genitals\">" + (settings.genitals ? "Turn Off" : "Turn On") + "</button>" +
            "\n<button data-mod-act=\"undo\">Undo the reindeer changes</button>";
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, {
            face: function (v) { if (v === "snout" || v === "nose") { settings.face = v; saveSettings(); } },
            genitals: function (v) { settings.genitals = !!v; saveSettings(); }
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Jade’s Reindeer Gingersnap: a reindeer transformation with fluffy fur, hooves and antlers, the reindeer-morph race and Icy Veins.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "face") settings.face = settings.face === "nose" ? "snout" : "nose";
                if (act === "genitals") settings.genitals = !settings.genitals;
                if (act === "undo") lastMsg = undo();
                saveSettings();
                return act === "face" || act === "genitals" || act === "undo";
            }
        });
        return true;
    }
    var rtries = 0;
    (function boot() { if (!register() && rtries++ < 120) setTimeout(boot, 500); })();

    window.tnReindeer = {
        settings: settings,
        status: status,
        _eat: function (n) { var pc = window.pc; return pc ? eat(pc, n) : ""; },
        _undo: undo,
        _test: { target: target, fullTarget: fullTarget, hasCoat: hasCoat, hasRack: hasRack, pageHtml: pageHtml, ensureItem: ensureItem, itemClass: function () { return itemClass; } }
    };
    dbg("loaded");
})();
