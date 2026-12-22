/* TN CleanWipes for Trials in Tainted Space (Modv3.1, checked against 0.9.169).
   A J'ejune Pharmaceutical pack of five cleaning wipes that takes the mess off Steele when there's
   no shower nearby.

   - Where: every J'ejune vending machine (Tavros merchant deck, Flahne's office on Mhen'ga,
     the Myrellion bar, Ellie's shop on New Texas, Uveto) sells "FreshStart wipes" (inventory
     name "Wipes"), 150 credits a pack. Each pack holds five wipes.
   - Use it from your inventory (not in a fight). One wipe takes off every one of these that you
     have, the same way the game's own shower does:
       Cum Soaked       (covered in cum)
       Pussy Drenched   (covered in girlcum)
       Milk Bathed      (covered in breastmilk)
       Sweaty           (covered in sweat)
       Roehm Slimed     (slug slime from a roehm hug)
       Mare Musk        (smelling like a horny mare; setting, on by default)
     It leaves alone what you put on on purpose: massage oils, perfume, pheromones, Liferoot
     pollen, candy stripes, body paint and lipstick. Cum inside you stays inside you.
   - Nothing to wipe off? It says so and keeps the wipe.
   - The pack stays in your inventory until its fifth wipe is used. Using it tells you how many
     are left. Flag: TN_WIPES_LEFT (wipes left in the pack you've opened; 0 or missing = none
     open). TN_WIPES_USED counts every wipe used.
   - Settings (Android Mods / TN Mod Settings > "CleanWipes", saved on this device): whether
     Mare Musk counts as mess. Turned off (Android switch): the machines stop selling them and
     the wipes do nothing.

   No .mod file: the wipes join the J'ejune machines' stock at runtime, so there's nothing for a
   game update to break. */
(function () {
    "use strict";
    if (window.tnCleanWipes) return;

    var MOD_ID = "TN_CleanWipes";
    var NAME = "CleanWipes";
    var ITEM_CLASS = "TnCleanWipes";
    var SHORT = "Wipes";
    var LONG = "FreshStart wipes";
    var PRICE = 150;
    var PER_PACK = 5;
    var STORE = "tn.cleanWipes.v1";
    var VENDORS = ["J'ejune", "J’ejune"];

    // What a wipe takes off, in the order it's reported. "setting" ones can be turned off.
    var MESS = [
        { status: "Cum Soaked", what: "cum" },
        { status: "Pussy Drenched", what: "girlcum" },
        { status: "Milk Bathed", what: "breastmilk" },
        { status: "Sweaty", what: "sweat" },
        { status: "Roehm Slimed", what: "roehm slime" },
        { status: "Mare Musk", what: "mare musk", setting: "mareMusk" }
    ];

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [CleanWipes] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[CleanWipes] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function PC() { return window.pc; }
    function out(text) { window.output(text); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { mareMusk: true };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.mareMusk === false) s.mareMusk = false;
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // The mess
    // ---------------------------------------------------------------------------
    function counts(m) { return !m.setting || settings[m.setting] !== false; }
    function messOn(c) {
        return MESS.filter(function (m) {
            return counts(m) && P(function () { return !!c.hasStatusEffect(m.status); }, false);
        });
    }
    function listText(items) {
        var w = items.map(function (m) { return m.what; });
        if (w.length <= 1) return w.join("");
        return w.slice(0, -1).join(", ") + (w.length > 2 ? "," : "") + " and " + w[w.length - 1];
    }

    // ---------------------------------------------------------------------------
    // The pack: one inventory item holds five wipes
    // ---------------------------------------------------------------------------
    function itemClass() { return window.TnCleanWipesItem || ensureItem(); }
    function carried() {
        var C = itemClass();
        return C ? P(function () { return PC().inventory.itemQuantity(C); }, 0) : 0;
    }
    function left() {
        var n = Number(F().TN_WIPES_LEFT);
        return isFinite(n) && n > 0 && n <= PER_PACK ? Math.floor(n) : 0;
    }
    function dropPack() {
        var inv = P(function () { return PC().inventory; }, null);
        if (!inv) return;
        try { inv.removeItemByClass(itemClass(), 1); }
        catch (err) { try { inv.removeItemByClass(ITEM_CLASS, 1); } catch (e) { dbg("couldn't take the empty pack: " + (e && e.message || e)); } }
    }
    // Uses one wipe. Returns how many are left in the open pack afterwards.
    function useWipe() {
        var f = F(), n = left();
        if (n <= 0) n = PER_PACK;              // open a fresh pack
        n -= 1;
        f.TN_WIPES_USED = (Number(f.TN_WIPES_USED) || 0) + 1;
        if (n <= 0) { delete f.TN_WIPES_LEFT; dropPack(); }
        else f.TN_WIPES_LEFT = n;
        return n;
    }
    // A pack that was sold or dropped while open: the next pack starts full.
    setInterval(function () {
        try { if (PC() && F().TN_WIPES_LEFT !== undefined && itemClass() && carried() <= 0) delete F().TN_WIPES_LEFT; } catch (err) {}
    }, 5000);

    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-clean-wipes-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
            ["Sterilex", "AmberSeed", "DongDesigner", "Kirkite"].some(function (n) {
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
    var lastError = null;
    function ensureItem() {
        if (window.TnCleanWipesItem) return window.TnCleanWipesItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] CleanWipes item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnCleanWipesItem || null;
    }
    var TOOLTIP = "A soft, resealable J’ejune Pharmaceutical pouch of five FreshStart cleaning wipes, printed with little bubbles and a winking Milly Bayes. Squeeze it and a tinny jingle plays: <i>“Been out having fun? Don’t let it show! FreshStart wipes lift cum, girlcum, milk, sweat and slime right off skin, fur, scales and chitin, and leave nothing behind but a hint of spring rain!”</i>\n\nThe small print promises one wipe is enough for a whole body, and that it’s gentle on everything, even a goo. <b>Five wipes per pack.</b> Use one whenever there’s no shower handy.";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnCleanWipesItem = existing; return; }
        class TnCleanWipes extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.GADGET;                 // a kit, like the game's own lip gloss
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a pack of J’ejune FreshStart wipes";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
                this.combatUsable = false;
                this.addFlag(g.NOT_CONSUMED_BY_DEFAULT);   // the mod takes the pack once it's empty
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // Returning false lets the game add its own Next button back to your inventory.
            useFunction(target) {
                window.clearOutput();
                if (!target || P(function () { return target.getClassName(); }, "") !== "PlayerCharacter") {
                    out("These are for you. Wipe yourself down.");
                    return false;
                }
                wipeDown(target);
                return false;
            }
        }
        Object.defineProperty(TnCleanWipes, "name", { value: ITEM_CLASS });
        new TnCleanWipes();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnCleanWipes);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnCleanWipes);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnCleanWipes;
        window.TnCleanWipesItem = TnCleanWipes;
    }
    // Register at start-up, so saves that hold the wipes load them. Tries for about a minute.
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    function leftText(n) {
        if (n <= 0) return "That was the last one, so you toss the empty pouch.";
        return n === 1 ? "One wipe left in this pack." : n + " wipes left in this pack.";
    }

    function wipeDown(pc) {
        P(function () { window.showName("FRESHSTART\nWIPES"); });
        P(function () { window.clearBust(); });
        if (!modOn()) {
            out("The pouch’s seal won’t open. (<i>CleanWipes is switched off in the mod settings.</i>)");
            return;
        }
        var open = left(), mess = messOn(pc);
        if (!mess.length) {
            out("You give yourself a once-over. Nothing on you that a wipe would fix, so you keep it for when there is.");
            out("\n\n(" + (open > 0 ? leftText(open) : PER_PACK + " wipes in a fresh pack.") + ")");
            return;
        }
        var n = useWipe();
        out((open > 0 ? "You peel back the pouch’s sticker" : "You tear the seal off a fresh pouch") + " and pull out a cool, damp FreshStart wipe. It smells faintly of spring rain.");
        out(" You work it over every sticky inch of yourself, from head to toe, until the " + listText(mess) + " " + (mess.length > 1 ? "are" : "is") + " gone and you’re clean again, at least on the outside.");
        mess.forEach(function (m) { P(function () { pc.removeStatusEffect(m.status); }); });
        out("\n\nYou ball up the used wipe and tuck it away for the next recycler you pass.");
        out("\n\n(<b>Wiped off:</b> " + mess.map(function (m) { return m.status; }).join(", ") + ". " + leftText(n) + ")");
        P(function () { window.processTime(5); });
        dbg("wiped off " + mess.map(function (m) { return m.status; }).join(", ") + "; " + n + " left");
    }

    // ---------------------------------------------------------------------------
    // J'ejune vending machines: add the wipes to their stock
    // ---------------------------------------------------------------------------
    // True if fn, or any wrapper below it (followed through __tnOriginal), carries this mod's
    // mark. Several mods wrap the same game function and re-check every few seconds; checking
    // only the top one made them wrap each other forever (stack overflow after a long session).
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, "__tnWipes")) return true;
        var wrapped = function (opts) {
            try {
                var keeper = opts && opts.shopkeeper;
                var race = keeper ? keeper.originalRace : "";
                if (modOn() && VENDORS.indexOf(race) >= 0 && opts.items && typeof opts.items.push === "function") {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("vending hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped.__tnWipes = true;
        wrapped.__tnOriginal = orig;
        // Keep any other mod's flags on the function (HeatRutCycle wraps showShop too).
        Object.keys(orig).forEach(function (k) { if (k.indexOf("__tn") === 0) wrapped[k] = orig[k]; });
        window.showShop = wrapped;
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    // The game can rebuild its window functions on a new game or a load; keep the hook on.
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, "__tnWipes")) hookShop(); }, 5000);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var pc = PC();
        var html = "J’ejune vending machines sell FreshStart wipes (" + PRICE.toLocaleString() + " credits for a pack of " + PER_PACK + "). Use one from your inventory to wipe off cum, girlcum, breastmilk, sweat and roehm slime" + (settings.mareMusk ? ", and mare musk" : "") + ", like a shower would.";
        html += MK.check("mareMusk", settings.mareMusk, "Mare Musk counts as mess", settings.mareMusk ? "A wipe takes off the Mare Musk scent too." : "A wipe leaves the Mare Musk scent on you (a shower still washes it off).");
        if (pc) {
            var n = carried(), open = left();
            html += MK.heading("Your wipes") + (n > 0 ? n + " pack" + (n === 1 ? "" : "s") + (open > 0 ? ", " + open + " wipe" + (open === 1 ? "" : "s") + " left in the open one" : "") + "." : "None on you.");
        }
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "mareMusk") { settings.mareMusk = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var pc = PC();
        var html = "J’ejune vending machines sell FreshStart wipes (" + PRICE.toLocaleString() + " credits for a pack of " + PER_PACK + "). Use one from your inventory to wipe off cum, girlcum, breastmilk, sweat and roehm slime" + (settings.mareMusk ? ", and mare musk" : "") + ", like a shower would." +
            "\n\n<b>Mare Musk counts as mess: " + (settings.mareMusk ? "On" : "Off") + "</b>\n" +
            (settings.mareMusk ? "A wipe takes off the Mare Musk scent too." : "A wipe leaves the Mare Musk scent on you (a shower still washes it off).");
        if (pc) {
            var n = carried(), open = left();
            html += "\n\n<b>Your wipes</b>\n" + (n > 0 ? n + " pack" + (n === 1 ? "" : "s") + (open > 0 ? ", " + open + " wipe" + (open === 1 ? "" : "s") + " left in the open one" : "") + "." : "None on you.");
        }
        html += '<button type="button" data-mod-act="mareMusk">Mare Musk: ' + (settings.mareMusk ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "J'ejune vending machines sell packs of five cleaning wipes that take cum, girlcum, milk, sweat and slime off Steele.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "mareMusk") { settings.mareMusk = !settings.mareMusk; save(); return true; }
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

    window.tnCleanWipes = {
        on: modOn,
        // For other mods: the statuses a wipe would take off this character right now.
        messOn: function (c) { return messOn(c || PC()).map(function (m) { return m.status; }); },
        settings: function () { return { mareMusk: settings.mareMusk }; },
        // for testing from the console
        _wipe: function () { window.clearOutput(); wipeDown(PC()); },
        _left: left,
        _carried: carried,
        _hookShop: hookShop,
        _setMareMusk: function (v) { settings.mareMusk = !!v; save(); return settings.mareMusk; },
        _page: pageHtml
    };
})();
