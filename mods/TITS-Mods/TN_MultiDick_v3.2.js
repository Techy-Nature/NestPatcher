/* TN Multi-Dick Scenes for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   The shared switch and helpers for the "Double Dick" scenes in the TN mods: scenes written
   for a Steele with two or more cocks, so both (or all) of them get used at once.

   - Each mod that has a female character keeps its own Double Dick scene in its own file,
     next to its other sex scenes. This file only holds what they share:
       the on/off switch, the "need two cocks" button, picking which cock goes where, and
       the words for any cocks past the second.
   - Without this file (or with it switched off), every Double Dick button is hidden and the
     mods work exactly as before.
   - Steele needs two or more cocks. Cocks that fit are picked first (the biggest that fits
     goes in the roomiest hole); if none fit, the smallest are used and the scene says it's a
     stretch. NoDickLimits makes everything fit, as usual.
   - Three or more cocks: the extra ones get their own lines in every scene (between her
     cheeks, her thighs, her hands or her tits, and they cum too).
   - Setting (this device, tn.multiDick.v1): "Without two cocks" Greyed out (default: the
     button shows, greyed, with a tip) or Hidden.
   - Toggle: Options > Android Mods / TN Mod Settings > "Multi-Dick Scenes".

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnMultiDick) return;

    var MOD_ID = "TN_MultiDick";
    var NAME = "Multi-Dick Scenes";
    var STORE = "tn.multiDick.v1";
    var NEED = "You need at least two cocks for this.";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [MultiDick] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[MultiDick] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function PC() { return window.pc; }

    var settings = (function load() {
        var s = { lacking: "grey" };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.lacking === "hide") s.lacking = "hide";
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // Counting and picking
    // ---------------------------------------------------------------------------
    function n() { return P(function () { return Number(PC().cockTotal()); }, 0) || 0; }
    function ok() { return n() >= 2; }

    function smallestExcept(skip) {
        var all = P(function () { return PC().biggestCockIndexes(); }, null);
        if (!all) { all = []; for (var i = 0; i < n(); i++) all.push(i); }
        for (var j = all.length - 1; j >= 0; j--) if (skip.indexOf(all[j]) < 0) return all[j];
        return -1;
    }
    function fitExcept(cap, skip) {
        var list = P(function () { return PC().cocksThatFit(cap, "volume", skip); }, []) || [];
        return list.length ? list[0] : -1;
    }
    // pick(capFirst, capSecond): the cock for the first hole (a), the second hole (b), and
    // the rest. fitA / fitB say whether each one really fits.
    function pick(capA, capB) {
        var a = fitExcept(capA, []), fitA = a >= 0;
        if (!fitA) a = smallestExcept([]);
        var b = fitExcept(capB === undefined ? capA : capB, [a]), fitB = b >= 0;
        if (!fitB) b = smallestExcept([a]);
        var rest = [];
        for (var i = 0; i < n(); i++) if (i !== a && i !== b) rest.push(i);
        return { a: a, b: b, rest: rest, fitA: fitA, fitB: fitB, total: n() };
    }

    // ---------------------------------------------------------------------------
    // Words
    // ---------------------------------------------------------------------------
    var NUM = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    function word(k) { return k >= 0 && k < NUM.length ? NUM[k] : String(k); }
    function ck(i) { return "[pc.cock " + i + "]"; }
    function ckh(i) { return "[pc.cockHead " + i + "]"; }
    // "your other cock" / "your other three cocks"
    function others(p) {
        var k = p && p.rest ? p.rest.length : 0;
        if (k <= 0) return "";
        return k === 1 ? "your other cock" : "your other " + word(k) + " cocks";
    }
    function extraCount(p) { return p && p.rest ? p.rest.length : 0; }
    // " is"/" are" for others()
    function isAre(p) { return extraCount(p) === 1 ? "is" : "are"; }
    function s(p, one, many) { return extraCount(p) === 1 ? one : many; }

    // ---------------------------------------------------------------------------
    // The button
    // ---------------------------------------------------------------------------
    // offer(slot, label, fn, tip, need): adds the Double Dick button to the current menu.
    // need = a reason it's greyed out even with two cocks (or null). Returns true if shown.
    function offer(slot, label, fn, tip, need) {
        if (!modOn()) return false;
        if (!ok()) {
            if (settings.lacking === "hide") return false;
            addDisabledButton(slot, label, label, NEED);
            return true;
        }
        if (need) { addDisabledButton(slot, label, label, need); return true; }
        addButton(slot, label, fn, label, tip);
        return true;
    }

    // ---------------------------------------------------------------------------
    // Settings page
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = "Double Dick scenes for a Steele with two or more cocks, in the TN mods with a female character: both cocks at once (one in each hole, or one in each girl), with lines for any extra ones.";
        html += "<br><br>Where they are: Saendra’s Sex menu, Bianca’s nights aboard and at her apartment, Anno & Bianca, Anyxine’s Take Charge menu, Azra’s Sex menu, Olympia’s menu once she’s loyal, Steph Irson’s Sex menu, Breast Boobily’s crew menu, Feruze’s Sex menu, the Blue Viper’s and the Slavebreaker’s crew menus, Roo’s Sex menu, Shekka’s Talk menu, Mel’Ysolte’s cabin, cured Shelly’s Sex menu, the sub Siegwulfe’s Sex menu, and the victory menu after you beat a female enemy in the wilds. Each mod’s own switch still has to be on.";
        if (PC() && n() > 0) html += MK.status("Right now you have " + word(n()) + (n() === 1 ? " cock." : " cocks."));
        html += MK.choose("lacking", "<b>Without two cocks, the buttons are</b>", [["grey", "Greyed out"], ["hide", "Hidden"]], settings.lacking === "hide" ? "hide" : "grey",
            settings.lacking === "hide" ? "The Double Dick buttons only show when you have two or more cocks." : "The Double Dick buttons show greyed out, so you know where they are.");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "lacking") { settings.lacking = v === "hide" ? "hide" : "grey"; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var html = "Double Dick scenes for a Steele with two or more cocks, in the TN mods with a female character: both cocks at once (one in each hole, or one in each girl), with lines for any extra ones.";
        html += "\n\nWhere they are: Saendra’s Sex menu, Bianca’s nights aboard and at her apartment, Anno & Bianca, Anyxine’s Take Charge menu, Azra’s Sex menu, Olympia’s menu once she’s loyal, Steph Irson’s Sex menu, Breast Boobily’s crew menu, Feruze’s Sex menu, the Blue Viper’s and the Slavebreaker’s crew menus, Roo’s Sex menu, Shekka’s Talk menu, Mel’Ysolte’s cabin, cured Shelly’s Sex menu, the sub Siegwulfe’s Sex menu, and the victory menu after you beat a female enemy in the wilds. Each mod’s own switch still has to be on.";
        if (PC() && n() > 0) html += "\n\nRight now you have " + word(n()) + (n() === 1 ? " cock." : " cocks.");
        html += "\n\n<b>Without two cocks: " + (settings.lacking === "hide" ? "Hidden" : "Greyed out") + "</b>\n" +
            (settings.lacking === "hide" ? "The Double Dick buttons only show when you have two or more cocks." :
                "The Double Dick buttons show greyed out, so you know where they are.");
        html += '<button type="button" data-mod-act="lacking">Without two cocks: ' + (settings.lacking === "hide" ? "Hidden" : "Greyed out") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Double Dick scenes for a Steele with two or more cocks, in the TN mods with a female character.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "lacking") { settings.lacking = settings.lacking === "hide" ? "grey" : "hide"; save(); return true; }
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

    window.tnMultiDick = {
        on: modOn,
        n: n,
        ok: ok,
        pick: pick,
        offer: offer,
        word: word,
        ck: ck,
        ckh: ckh,
        others: others,
        extraCount: extraCount,
        isAre: isAre,
        s: s,
        settings: function () { return { lacking: settings.lacking }; },
        _page: pageHtml,
        _dbg: dbg
    };
})();
