/* TN Cumpressionine for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   A J'ejune Pharmaceutical pill, taken once a day like Sterilex, that keeps addictive cum
   from hooking Steele.

   - Where: 250 credits a pill, next to Sterilex wherever Sterilex is sold (Dr. Lash's shop on
     Tarkus, Narc on Dhaal, the XXX adult vending machines, and any modded shop that stocks
     Sterilex), plus every J'ejune
     vending machine (Tavros merchant deck, Flahne's office on Mhen'ga, the Myrellion bar,
     Ellie's shop on New Texas, Uveto), since it's a J'ejune Pharmaceutical product like
     Sterilex. Use it from your inventory.
   - One pill works for 24 hours (the game's own "Cumpressionine" status, shown with your
     other status effects). Taking another while one is still working just tops it back up to
     24 hours and upsets your stomach a little (-10 energy). The box says once a day.
   - Which cum it blocks (every addictive cum in the game's code):
       Ardia (dzaan alpha)  Her cum doesn't start the "Dzaan Addicted" status, doesn't raise her
                            hold on you, and doesn't refresh "Beta's Satisfaction".
       Jasvalla (dzaan)     Her cum doesn't raise her addiction score or give the
                            "Dzaan Dosed" statuses.
     The scenes themselves play as written. Only the hooks the game runs when her cum ends up
     in you (pussy, ass or mouth) are skipped. Her cum still counts toward her own counters
     (like Ardia's "cumshots swallowed").
   - What it doesn't do: it doesn't pause or cure an addiction you already have. While the pill
     works, her cum also won't ease your cravings, so an addiction wears off on the game's own
     schedule (Ardia: 7 days of satisfaction, then 4 weeks of withdrawal, unless she already
     owns you; Jasvalla: her score starts dropping 3 days after her last dose). Anno's Dzaan
     Addiction Cure still works the game's way.
   - Not covered, because they aren't cum: Carmelita's musk, Luca's and Lumi's drugs, red myr
     venom, bothrioc oil, Liferoot pollen and gray goo. The Treatment's cum perks (Cum Thirsty,
     Dumb4Cum, Cum Highs) are permanent perks, not addictions, and stay as they are.
   - Settings (Android Mods / TN Mod Settings > "Cumpressionine"): shows whether a pill is
     working and for how long, with a log line on/off switch. Turned off in Android Mods, the
     shops stop selling it and pills already working stop blocking.
   - Safe to remove: a pill in your inventory or a running status is simply ignored by the
     game. Remove the pills first if you don't want an unknown item in a save.

   No .mod file: everything is wrapped at runtime by name, so there's nothing for a game
   update to break. */
(function () {
    "use strict";
    if (window.tnCumpressionine && window.tnCumpressionine.loaded) return;

    var MOD_ID = "TN_Cumpressionine";
    var NAME = "Cumpressionine";
    var ITEM_CLASS = "TnCumpressionine";
    var SHORT = "Cumpressionine";
    var LONG = "Cumpressionine pill";
    var STATUS = "Cumpressionine";
    var PRICE = 250;
    var DAY = 1440;
    var STORE = "tn.cumpressionine.v1";
    var VENDORS = ["J'ejune", "J’ejune"];
    var MARK = "__tnCumpress";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [Cumpressionine] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Cumpressionine] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function PC() { return window.pc; }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function out(text) { window.output(text); }

    /* ---------- Settings (this device) ---------- */
    var settings = { logLines: true };
    try {
        var raw = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (raw && raw.logLines === false) settings.logLines = false;
    } catch (err) {}
    function saveSettings() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- Is a pill working? ---------- */
    function minutesLeft(c) {
        c = c || PC();
        return P(function () { return c.hasStatusEffect(STATUS) ? c.getStatusMinutes(STATUS) : 0; }, 0);
    }
    function protectedNow(c) {
        c = c || PC();
        return !!c && modOn() && P(function () { return !!c.hasStatusEffect(STATUS); }, false);
    }
    var lastLog = {};
    function blockedLog(who) {
        if (!settings.logLines) return;
        var t = now();
        if (lastLog[who] !== undefined && t - lastLog[who] < 360 && t >= lastLog[who]) return;   // once per 6 hours each
        lastLog[who] = t;
        P(function () {
            window.AddLogEvent("A dull, numb tingle spreads from your belly as the Cumpressionine in your system soaks up " + who + "’s cum before it can get its hooks into you. <b>No addiction this time.</b>", "passive");
        });
    }

    /* ---------- Hooks on the game's addiction code ---------- */
    function tnWrapped(fn, mark) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
        return false;
    }
    // Ardia: window.drinkArdiasCum runs every time her cum lands in Steele.
    function hookArdia() {
        var orig = window.drinkArdiasCum;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, MARK)) return true;
        var wrapped = function () {
            if (protectedNow()) {
                P(function () { window.IncrementFlag("ARDIA_CUMSHOTS_SWALLOWED"); });
                if (!P(function () { return window.ardia.immuneTo(); }, false)) blockedLog("Ardia");
                return;
            }
            return orig.apply(this, arguments);
        };
        wrapped[MARK] = true;
        wrapped.__tnOriginal = orig;
        window.drinkArdiasCum = wrapped;
        dbg("hooked Ardia's cum");
        return true;
    }
    // Jasvalla: jasvalla.procAddiction(target) runs every time her cum lands in Steele.
    function ownerOf(obj, key) {
        var p = obj;
        while (p && !Object.prototype.hasOwnProperty.call(p, key)) p = Object.getPrototypeOf(p);
        return p || null;
    }
    function hookJasvalla() {
        var j = window.jasvalla;
        if (!j || typeof j.procAddiction !== "function") return false;
        var owner = ownerOf(j, "procAddiction");
        if (!owner) return false;
        if (tnWrapped(owner.procAddiction, MARK)) return true;
        var orig = owner.procAddiction;
        var wrapped = function (target) {
            var who = target || PC();
            if (who && who === PC() && protectedNow(who)) { blockedLog("Jasvalla"); return; }
            return orig.apply(this, arguments);
        };
        wrapped[MARK] = true;
        wrapped.__tnOriginal = orig;
        owner.procAddiction = wrapped;
        dbg("hooked Jasvalla's cum");
        return true;
    }
    // The game makes new character objects on a new game or a load, and loads Ardia's
    // chunk on its own time, so keep checking. Cheap once hooked.
    function hookAll() {
        try { hookArdia(); } catch (err) { dbg("Ardia hook: " + (err && err.message || err)); }
        try { hookJasvalla(); } catch (err) { dbg("Jasvalla hook: " + (err && err.message || err)); }
    }
    (function keepHooked() { hookAll(); setTimeout(keepHooked, 1000); })();

    /* ---------- The item ---------- */
    function itemClass() { return window.TnCumpressionineItem || ensureItem(); }
    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-cumpress-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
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
        var Base = null;
        // Sterilex's own parent class first: the same kind of item as this pill.
        if (classes) {
            ["Sterilex", "AmberSeed", "DongDesigner", "Kirkite"].some(function (n) {
                var C = classes[n];
                if (typeof C !== "function") return false;
                Base = Object.getPrototypeOf(C);
                return typeof Base === "function";
            });
        }
        if (typeof Base !== "function") Base = P(function () { return mod(req, 95164).Jo; }, null);
        return {
            Base: typeof Base === "function" ? Base : null,
            reg: reg,
            names: P(function () { return mod(req, 18366).g; }, null),
            text: P(function () { return mod(req, 69289).m; }, null)
        };
    }
    var lastError = null;
    function ensureItem() {
        if (window.TnCumpressionineItem) return window.TnCumpressionineItem;
        if (!window.GLOBAL) return null;
        try { defineItem(itemParts()); }
        catch (err) {
            var first = !lastError || String(lastError) !== String(err);
            lastError = err;
            if (first) {
                try { console.warn("[TN] Cumpressionine item couldn't register", err); } catch (e) {}
                dbg("item couldn't register: " + String(err && err.message || err));
            }
        }
        return window.TnCumpressionineItem || null;
    }
    var TOOLTIP = "A slim, pale-violet J’ejune Pharmaceutical box with a cartoon lock snapped shut over a cartoon droplet. When you look at it for too long, a tiny holo of a smiling nurse pops up: <i>“Some partners leave you wanting more... a lot more! New Cumpressionine binds the addictive compounds in alien spunk, so you can enjoy every drop without getting hooked. Twenty-four hours of peace of mind, from the people who brought you Sterilex!”</i>\n\nThe small print says it works against <b>chemically addictive ejaculate</b> for a full day, that it <b>won’t cure an addiction you already have</b>, and that you should <b>take only one pill every twenty-four hours</b>. Inside is a single violet pill.";
    function defineItem(parts) {
        var Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        if (!Base) throw new Error("the game's item class wasn't found");
        var g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[ITEM_CLASS]; }, null);
        if (typeof existing === "function") { window.TnCumpressionineItem = existing; return; }
        class TnCumpressionine extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = SHORT;
                this.longName = LONG;
                if (names) P(function () { names.addFullName(SHORT, text ? text.toTitleCase(LONG) : LONG); });
                this.description = "a pill labeled ‘Cumpressionine’";
                this.tooltip = TOOLTIP;
                if (names) P(function () { names.addTooltip(SHORT, TOOLTIP); });
                this.basePrice = PRICE;
            }
            getClassName() { return ITEM_CLASS; }
            static getClassName() { return ITEM_CLASS; }
            // false = used up, and the game puts up its own Next button (like Sterilex).
            useFunction(target) {
                takePill(target);
                return false;
            }
        }
        Object.defineProperty(TnCumpressionine, "name", { value: ITEM_CLASS });
        new TnCumpressionine();
        if (window.tnItems && typeof window.tnItems.registerClass === "function") window.tnItems.registerClass(ITEM_CLASS, TnCumpressionine);
        else if (reg && typeof reg.registerClass === "function") reg.registerClass(ITEM_CLASS, TnCumpressionine);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[ITEM_CLASS] = TnCumpressionine;
        window.TnCumpressionineItem = TnCumpressionine;
    }
    (function registerItem(tries) {
        if (ensureItem()) { dbg("item ready"); return; }
        if (tries < 120) setTimeout(function () { registerItem(tries + 1); }, 500);
    })(0);

    function takePill(target) {
        window.clearOutput();
        P(function () { window.author("TN"); });
        P(function () { window.showBust(""); });
        P(function () { window.showName("CUMPRESS-\nIONINE"); });
        if (!target || P(function () { return target.getClassName(); }, "") !== "PlayerCharacter") {
            out((P(function () { return target.capitalA + target.short; }, "They")) + " takes the pill to no effect.");
            return;
        }
        var c = target;
        if (P(function () { return c.hasStatusEffect(STATUS); }, false)) {
            out("You ignore the box’s one-a-day warning and pop another Cumpressionine while the last one is still working. Your stomach lurches, and you spend a queasy minute or two waiting for it to settle. <b>Your protection is topped back up to a full day, but taking them this close together clearly doesn’t agree with you.</b>");
            P(function () { c.setStatusMinutes(STATUS, DAY); });
            P(function () { c.changeEnergy(-10); });
            return;
        }
        out("You swallow the violet pill. A faint, cool numbness settles low in your belly and slowly fades into the background, leaving you feeling oddly level-headed.");
        if (P(function () { return c.hasStatusEffect("Dzaan Addicted") || c.hasStatusEffect("Dzaan Dosed: Mild") || c.hasStatusEffect("Dzaan Dosed: Medium") || c.hasStatusEffect("Dzaan Dosed: Completely Addicted") || c.hasStatusEffect("Dzaan Dosed: Withdrawn Beta"); }, false)) {
            out(" It does nothing for the craving that’s already there, though. That one, you’ll have to ride out.");
        }
        P(function () {
            c.createStatusEffect(STATUS, 1, 0, 0, 0, false, "Icon_DrugPill", "Addictive cum can’t get its hooks into you. It won’t ease a craving you already have.", false, DAY, window.GLOBAL.STATUS_LOW_PRIORITY);
        });
        out(" <b>For the rest of the day, no amount of addictive cum will get its hooks into you.</b>");
    }

    /* ---------- Shops: wherever Sterilex is sold, and J'ejune vending machines ---------- */
    function sterilexClass() {
        return P(function () { return window.Serialization.RegisteredClasses.Sterilex; }, null);
    }
    function sellsSterilex(items) {
        var S = sterilexClass();
        if (!items || typeof items.some !== "function") return false;
        return items.some(function (it) {
            if (!it) return false;
            if (S && (it === S || it instanceof S)) return true;
            return P(function () { return (typeof it === "function" ? it.getClassName() : it.getClassName()) === "Sterilex"; }, false);
        });
    }
    function hookShop() {
        var orig = window.showShop;
        if (typeof orig !== "function") return false;
        if (tnWrapped(orig, MARK)) return true;
        var wrapped = function (opts) {
            try {
                var keeper = opts && opts.shopkeeper;
                var race = keeper ? keeper.originalRace : "";
                if (modOn() && opts.items && typeof opts.items.push === "function" &&
                    (VENDORS.indexOf(race) >= 0 || sellsSterilex(opts.items))) {
                    var C = itemClass();
                    if (C && opts.items.indexOf(C) < 0) opts.items.push(C);
                }
            } catch (err) { dbg("vending hook: " + (err && err.message || err)); }
            return orig.apply(this, arguments);
        };
        wrapped[MARK] = true;
        wrapped.__tnOriginal = orig;
        window.showShop = wrapped;
        return true;
    }
    (function waitForShop(tries) {
        if (hookShop()) return;
        if (tries < 2400) setTimeout(function () { waitForShop(tries + 1); }, 500);
    })(0);
    setInterval(function () { if (window.showShop && !tnWrapped(window.showShop, MARK)) hookShop(); }, 5000);

    /* ---------- Settings page ---------- */
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var left = minutesLeft();
        var html = "Cumpressionine is sold next to Sterilex (Dr. Lash on Tarkus, Narc on Dhaal, XXX adult machines) and in every J’ejune vending machine, " + PRICE.toLocaleString() + " credits a pill. One pill a day keeps Ardia’s and Jasvalla’s dzaan cum from addicting you. It doesn’t cure an addiction you already have.";
        html += MK.status("<b>Right now:</b> " + (left > 0 ? "a pill is working, about " + Math.ceil(left / 60) + " hour" + (Math.ceil(left / 60) === 1 ? "" : "s") + " left." : "no pill is working."));
        html += MK.check("log", settings.logLines, "Event log lines", settings.logLines ? "A line in your event log when the pill stops a dose (at most once every 6 hours each)." : "The pill works quietly.");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "log") { settings.logLines = !!v; saveSettings(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var left = minutesLeft();
        var html = "Cumpressionine is sold next to Sterilex (Dr. Lash on Tarkus, Narc on Dhaal, XXX adult machines) and in every J’ejune vending machine, " + PRICE.toLocaleString() + " credits a pill. One pill a day keeps Ardia’s and Jasvalla’s dzaan cum from addicting you. It doesn’t cure an addiction you already have." +
            "\n\n<b>Right now:</b> " + (left > 0 ? "a pill is working, about " + Math.ceil(left / 60) + " hour" + (Math.ceil(left / 60) === 1 ? "" : "s") + " left." : "no pill is working.") +
            "\n\n<b>Event log lines: " + (settings.logLines ? "On" : "Off") + "</b>\n" +
            (settings.logLines ? "A line in your event log when the pill stops a dose (at most once every 6 hours each)." : "The pill works quietly.");
        html += '<button type="button" data-mod-act="log">Log lines: ' + (settings.logLines ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A once-a-day J'ejune pill (like Sterilex) that keeps addictive dzaan cum from hooking Steele.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "log") { settings.logLines = !settings.logLines; saveSettings(); return true; }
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

    window.tnCumpressionine = {
        loaded: true,
        on: modOn,
        protectedNow: function () { return protectedNow(); },
        minutesLeft: function () { return minutesLeft(); },
        // for testing from the console
        _hookAll: hookAll,
        _hookShop: hookShop,
        _take: function () { takePill(PC()); },
        _page: pageHtml,
        _setLog: function (v) { settings.logLines = !!v; saveSettings(); return settings.logLines; }
    };
})();
