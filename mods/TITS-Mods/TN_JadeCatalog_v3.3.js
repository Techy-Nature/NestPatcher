/* TN Jade Catalog for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Jade's shop on Tavros gets one "Specials" button beside Buy. It lists the mod transformatives
   she sells by series (Mammals, Birds, Dragons, Extra limbs), then the items in a series, then a
   small shop with just that item. The items no longer sit in her normal Buy list.

   Needs TN_Events (Jade's menu hook) and TN_Items (the catalog). Without either, the item mods
   put their items back in Jade's Buy list the old way.

   For item mods: window.tnJadeCatalog.add({series, id, name, stock() -> [classes], tooltip,
   priceLine, visible() -> bool, level}). Series show in SERIES order, items by name. */
(function () {
    "use strict";
    if (window.tnJadeCatalog) return;

    var VENDOR = "jade";
    var SERIES = ["Mammals", "Birds", "Dragons", "Extra limbs"];

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }

    var cfg = {
        caption: "Specials",
        tipTitle: "Specials",
        tip: "Browse the special-order transformatives Jade keeps on a second console, one series at a time.",
        intro: function (hasAny) {
            if (!hasAny) return "Jade taps a second panel on her holo-console, then frowns. <i>“Nothing on special order right now. Check back later?”</i>";
            return "Jade taps a second panel on her holo-console, and a new list slides into view. <i>“The special orders,”</i> she says with a wink. <i>“Pick a line and I’ll pull up what I’ve got.”</i>";
        },
        onShow: function () {
            P(function () { window.jade.showAll(); });
            // Jade's own Buy button sets what she'll buy back; do the same here.
            P(function () { var g = window.GLOBAL; window.jade.typesBought = [g.PILL, g.POTION, g.DRUG]; });
        },
        shopkeeper: function () { return window.jade; },
        back: "Back"
    };

    var list = [];   // entries, kept in SERIES order
    function rank(e) { var i = SERIES.indexOf(e.series); return i < 0 ? SERIES.length : i; }
    function flush() {
        var C = P(function () { return window.tnItems.catalog; }, null);
        if (!C || typeof C.add !== "function") return false;
        C.vendor(VENDOR, cfg);
        // catalog.add moves an entry to the end, so adding them all again keeps the order
        list.forEach(function (e) { C.add(e); });
        return true;
    }
    function add(e) {
        if (!e || !e.id || typeof e.stock !== "function") return false;
        e.vendor = VENDOR;
        e.series = e.series || "Mammals";
        list = list.filter(function (x) { return x.id !== e.id; });
        list.push(e);
        // series in SERIES order, items by name, so the list reads the same however the mods load
        list.sort(function (a, b) { return rank(a) - rank(b) || String(a.name).localeCompare(String(b.name)); });
        flush();
        return true;
    }
    function ready() {
        return !!P(function () { return window.tnItems.catalog && typeof window.tnEvents.on === "function"; }, false);
    }

    (function wait(tries) {
        if (flush()) return;
        if (tries < 120) setTimeout(function () { wait(tries + 1); }, 500);
    })(0);

    window.tnJadeCatalog = {
        version: "3.3",
        series: SERIES.slice(),
        add: add,
        ready: ready,
        entries: function () { return list.slice(); }
    };
})();
