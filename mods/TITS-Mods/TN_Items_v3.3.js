/* TN Items for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Save-safe custom item classes and a vendor catalog. Library: no menu entry, no settings.

   API (window.tnItems):
     gameRequire()          the game's webpack require, or null.
     parts()                {Base, reg, names, text}: the game's item base class, its class registry
                            (Serialization), and the name/tooltip tables. Base is null until the game
                            is ready.
     ready()                true once items can be defined (GLOBAL and the item base class exist).
     registerClass(cls, C)  register C under the save name cls (Serialization.RegisteredClasses), so
                            saves holding the item load.
     get(cls)               an already registered class, or null.
     defineConsumable(spec) a usable item. spec: {className, shortName, longName, description,
                            tooltip, price, stackSize (10), type ("PILL"), icon (customIcon), reusable
                            (never removed), refuse (text when used on someone else),
                            use(pc) -> false (not used; the game adds Next), true (used: one is
                            removed unless reusable), or "menu" (used, the item set its own buttons)}.
     defineWearable(spec)   armor or accessory. spec: {className, slot "ARMOR"|"ACCESSORY",
                            shortName, longName, description, tooltip, price, stats {attack, defense,
                            shieldDefense, shields, sexiness, critBonus, evasion, fortification,
                            resolve}, resist {kind: value}, locked(item) -> true keeps it on}.
                            Both return the class, or null if the game isn't ready (try again later).
                            An existing registration under className is reused, never replaced.
     give(cls, label)       put one in the player's inventory; returns a message for the menu.
     catalog.vendor(id, cfg) set up a vendor's catalog: {caption, tipTitle, tip, intro(hasAny) -> text,
                            onShow() (e.g. jade.showAll), shopkeeper() -> NPC, back caption}.
     catalog.add(entry)     {vendor, series, id, name, level, stock() -> [classes], tooltip,
                            priceLine, visible() -> bool}. Series show in the order they first appear.
     catalog.open(vendor, back)  open the series menu directly.

   Catalog flow: the vendor's reserved button (tnEvents "vendorMenu", see TN_Events) opens the
   series list -> a series' entries -> showShop() with that entry's stock. Entries above the
   player's level or not visible() are hidden. Catalogued classes are kept out of the vendor's
   normal Buy list (tnEvents "shopList"); if the vendor menu hook never ran (an older .mod), the
   Buy list gets them instead. Without TN_Events the catalog stays closed; items still work. */
(function () {
    "use strict";
    if (window.tnItems && window.tnItems.version) return;

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function out(s) { if (s) P(function () { window.output(s); }); }

    function gameRequire() {
        var chunks = window.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        try { chunks.push([["tn-items-" + Date.now() + Math.random()], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    var cachedParts = null;
    function parts() {
        if (cachedParts && cachedParts.Base) return cachedParts;
        var req = gameRequire();
        function mod(id) { return P(function () { return req(id); }, null); }
        var reg = window.Serialization || P(function () { return mod(54014).yq; }, null);
        var classes = P(function () { return reg.RegisteredClasses; }, null);
        var Base = P(function () { return mod(95164).Jo; }, null);
        if (typeof Base !== "function" && classes) {
            ["Foxfire", "AmberSeed", "Kirkite"].some(function (n) {
                var C = classes[n];
                if (typeof C !== "function") return false;
                Base = Object.getPrototypeOf(C);
                return typeof Base === "function";
            });
        }
        cachedParts = {
            Base: typeof Base === "function" ? Base : null, reg: reg,
            names: P(function () { return mod(18366).g; }, null),
            text: P(function () { return mod(69289).m; }, null)
        };
        return cachedParts;
    }
    function ready() { return !!window.GLOBAL && !!parts().Base; }
    function registerClass(cls, C) {
        var reg = parts().reg;
        if (reg && typeof reg.registerClass === "function") reg.registerClass(cls, C);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[cls] = C;
    }
    function get(cls) {
        var C = P(function () { return parts().reg.RegisteredClasses[cls]; }, null);
        return typeof C === "function" ? C : null;
    }
    function nameItem(obj, it, p) {
        obj.shortName = it.shortName;
        obj.longName = it.longName;
        if (p.names) P(function () { p.names.addFullName(it.shortName, p.text ? p.text.toTitleCase(it.longName) : it.longName); });
        obj.description = it.description;
        obj.tooltip = it.tooltip;
        if (p.names) P(function () { p.names.addTooltip(it.shortName, it.tooltip); });
        obj.basePrice = it.price;
    }
    function isPlayer(target) { return !!target && P(function () { return target.getClassName(); }, "") === "PlayerCharacter"; }

    function defineConsumable(spec) {
        var cls = spec.className, existing = get(cls);
        if (existing) return existing;
        if (!ready()) return null;
        var p = parts(), Base = p.Base, g = window.GLOBAL;
        class TnConsumable extends Base {
            constructor() {
                super();
                this.stackSize = spec.stackSize || 10;
                this.type = g[spec.type || "PILL"];
                nameItem(this, spec, p);
                if (spec.icon) this.customIcon = spec.icon;
                this.combatUsable = false;
                this.targetsSelf = true;
                // use() decides; the item removes itself, so an item that wasn't used isn't lost
                this.addFlag(g.NOT_CONSUMED_BY_DEFAULT);
            }
            getClassName() { return cls; }
            static getClassName() { return cls; }
            useFunction(target) {
                if (!isPlayer(target)) {
                    window.clearOutput();
                    out(spec.refuse || "They don't seem interested.");
                    return false;
                }
                var used = spec.use(target);
                if (used && !spec.reusable) P(function () { target.inventory.removeItemByClass(TnConsumable, 1); });
                return used === "menu"; // false: the game adds a Next button
            }
        }
        Object.defineProperty(TnConsumable, "name", { value: cls });
        new TnConsumable(); // make one to be sure the class works before the game sees it
        registerClass(cls, TnConsumable);
        return TnConsumable;
    }

    var STAT_KEYS = ["attack", "defense", "shieldDefense", "shields", "sexiness", "critBonus", "evasion", "fortification", "resolve"];
    function defineWearable(spec) {
        var cls = spec.className, existing = get(cls);
        if (existing) return existing;
        if (!ready()) return null;
        var p = parts(), Base = p.Base, g = window.GLOBAL;
        class TnWearable extends Base {
            constructor() {
                super();
                this.stackSize = 1;
                this.type = g[spec.slot];
                this.isUsable = false;
                nameItem(this, spec, p);
                for (var i = 0; i < STAT_KEYS.length; i++) this[STAT_KEYS[i]] = (spec.stats && spec.stats[STAT_KEYS[i]]) || 0;
                var self = this;
                Object.keys(spec.resist || {}).forEach(function (k) { P(function () { self.resistances[k].resistanceValue = spec.resist[k]; }); });
            }
            getClassName() { return cls; }
            static getClassName() { return cls; }
            hasFlag(fl) {
                var self = this;
                if (fl === window.GLOBAL.ITEM_FLAG_NO_REMOVE && typeof spec.locked === "function" && P(function () { return spec.locked(self); }, false)) return true;
                return super.hasFlag(fl);
            }
        }
        Object.defineProperty(TnWearable, "name", { value: cls });
        new TnWearable();
        registerClass(cls, TnWearable);
        return TnWearable;
    }

    function give(C, label) {
        var pc = window.pc;
        if (!pc || !pc.inventory || !C) return "The game isn't ready yet: load a save first.";
        var it = new C();
        if (!pc.inventory.hasSpaceForItem(it)) return "Your inventory is full.";
        pc.inventory.insertItem(it);
        return "Added " + label + " to your inventory.";
    }

    // ---------------------------------------------------------------------------
    // Vendor catalog: series -> entry -> showShop
    // ---------------------------------------------------------------------------
    var vendors = {};   // id -> cfg
    var entries = [];   // in add order
    function pcLevel() { return Number(P(function () { return window.pc.level; }, 0)); }
    function shown(e) {
        return pcLevel() >= (e.level || 0) && (typeof e.visible !== "function" || P(function () { return e.visible(); }, false));
    }
    function series(vendor) {
        var order = [], by = {};
        entries.forEach(function (e) {
            if (e.vendor !== vendor || !shown(e)) return;
            if (!by[e.series]) { by[e.series] = []; order.push(e.series); }
            by[e.series].push(e);
        });
        return order.map(function (s) { return [s, by[s]]; });
    }
    function cfgOf(vendor) { return vendors[vendor] || {}; }
    function show(cfg) { if (typeof cfg.onShow === "function") P(cfg.onShow); }
    function catalogMenu(vendor, back) {
        var cfg = cfgOf(vendor), list = series(vendor);
        window.clearOutput();
        show(cfg);
        out(typeof cfg.intro === "function" ? cfg.intro(list.length > 0) : "");
        window.clearMenu();
        list.forEach(function (c, i) {
            if (i < 14) window.addButton(i, c[0], function () { seriesMenu(vendor, i, back); }, c[0], c[1].map(function (e) { return e.name; }).join(", "));
        });
        window.addButton(14, cfg.back || "Back", back);
    }
    function seriesMenu(vendor, i, back) {
        var cfg = cfgOf(vendor), c = series(vendor)[i];
        if (!c) return catalogMenu(vendor, back);
        window.clearOutput();
        show(cfg);
        out("<b>" + c[0] + "</b>\n\n" + c[1].map(function (e) { return e.priceLine || e.name; }).join("\n"));
        window.clearMenu();
        c[1].forEach(function (e, j) {
            if (j < 14) window.addButton(j, e.name, function () { entryShop(vendor, e, i, back); }, e.name, e.tooltip || "");
        });
        window.addButton(14, "Back", function () { catalogMenu(vendor, back); });
    }
    function entryShop(vendor, e, i, back) {
        var stock = P(function () { return e.stock(); }, []) || [];
        if (!stock.length) return;
        var cfg = cfgOf(vendor);
        window.showShop({
            items: stock,
            shopkeeper: typeof cfg.shopkeeper === "function" ? P(cfg.shopkeeper, undefined) : undefined,
            shopReturn: function () { window.closeShop(); seriesMenu(vendor, i, back); }
        });
    }
    function onVendorMenu(vendor, addButtonAt, back) {
        if (!vendors[vendor] || !series(vendor).length) return;
        var cfg = vendors[vendor];
        addButtonAt(cfg.caption || "Catalog", function () { catalogMenu(vendor, back); }, cfg.tipTitle || cfg.caption || "Catalog", cfg.tip || "");
    }
    function onShopList(vendor, list) {
        if (!vendors[vendor] || !Array.isArray(list)) return;
        var hooked = P(function () { return window.tnEvents.vendorMenuSeen(vendor); }, false);
        entries.forEach(function (e) {
            if (e.vendor !== vendor) return;
            if (hooked) {
                // the catalog button holds these: keep them out of the Buy list
                (P(function () { return e.stock(); }, []) || []).forEach(function (c) {
                    var k; while ((k = list.indexOf(c)) >= 0) list.splice(k, 1);
                });
            } else if (shown(e)) {
                (P(function () { return e.stock(); }, []) || []).forEach(function (c) { if (list.indexOf(c) < 0) list.push(c); });
            }
        });
    }
    // Listen once tnEvents exists (it normally loads first; wait up to a minute otherwise).
    (function attach(tries) {
        var ev = window.tnEvents;
        if (ev && typeof ev.on === "function") {
            ev.on("vendorMenu", onVendorMenu, { owner: "tnItems.catalog", priority: 50 });
            ev.on("shopList", onShopList, { owner: "tnItems.catalog", priority: 90 });
            return;
        }
        if (tries < 120) setTimeout(function () { attach(tries + 1); }, 500);
    })(0);

    window.tnItems = {
        version: "3.3",
        gameRequire: gameRequire,
        parts: parts,
        ready: ready,
        registerClass: registerClass,
        get: get,
        defineConsumable: defineConsumable,
        defineWearable: defineWearable,
        give: give,
        catalog: {
            vendor: function (id, cfg) { vendors[id] = cfg || {}; },
            add: function (e) {
                if (!e || !e.vendor || !e.id) return false;
                entries = entries.filter(function (x) { return !(x.vendor === e.vendor && x.id === e.id); });
                entries.push(e);
                return true;
            },
            series: series,
            open: catalogMenu
        }
    };
})();
