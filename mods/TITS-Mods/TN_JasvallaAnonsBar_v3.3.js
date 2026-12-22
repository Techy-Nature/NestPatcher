/* TN Jasvalla at Anon's for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Moves the dzaan in the blue-black armor out of the Tavros lift and into Anon's Bar and Board.

   Who she is: Jasvalla, a dzaan alpha. The game stands her in the Tavros lift (every deck's
   lift room shares the same description, so she shows on the hangar, merchant, residential
   and nursery levels alike) from the time you've met Flahne until you first talk to her.
   Her "Dzaan" (or "Brown Girl") button is where her whole storyline starts: after that she
   stalks you on Mhen'ga, Myrellion and Zheng Shi, and it ends with her apartment on the
   residential deck or with Penny putting her in jail.

   What this does (setting "Where she waits: Anon's Bar", the default):
   - The lift no longer shows her line or her button.
   - She waits in Anon's Bar and Board instead, by the door, with the same button in a free
     slot. Same rules as the game: you need to have met Flahne and not met her yet, her
     button needs genitals, and Approach needs the Codex: Dzaan article read.
   - Her first scene is the game's own, with the lift parts rewritten for the bar: she leads
     you into Anon's back room instead of the turbolift, and you're left in the back room
     afterwards instead of on the Merchant Deck. Her lift picture is skipped (it shows the
     lift). Everything else in the scene, the codex entries and the flags are the game's.
   - Her later scenes say you first met her "in Anon's back room" instead of "in Tavros's
     lifts", and "in that bar" instead of "in that elevator", if you met her there.
   - Her whole storyline after that is the game's, unchanged.

   Other settings: "Tavros lift" (the game's own), "Nowhere" (her storyline never starts).
   Saved on this device. On Android, turning the mod off in Android Mods puts her back in the
   lift. Safe to remove: the only thing it saves is flags.TN_JASVALLA_ANON (so her later lines
   know where you met her); without the mod the game just ignores it. */
(function () {
    "use strict";
    if (window.tnJasvallaAnons && window.tnJasvallaAnons.loaded) return;

    var MOD_ID = "TN_JasvallaAnonsBar";
    var NAME = "Jasvalla at Anon's";
    var STORE = "tn.jasvallaAnons.v1";
    var FN = "jasvallaNewIntroBonusFuncMenuStuff";
    var BAR_FQ = "KALAS.TAVROS.ANON'S BAR AND BOARD";
    var BAR_IDX = "ANON'S BAR AND BOARD";
    var BACK_FQ = "KALAS.TAVROS.ANON'S BACK END";
    var LIFT_EXIT = "KALAS.TAVROS.LIFT: MERCHANT DECK";
    var MARK = "__tnJasvallaAnons";
    // Free slots in Anon's (the bar uses 0-5, 7, 8 and 9 for its regulars).
    var SLOTS = [6, 10, 11, 12, 13];
    var WHERE = ["bar", "lift", "none"];
    var WHERE_NAME = { bar: "Anon’s Bar", lift: "Tavros lift (game’s own)", none: "Nowhere" };

    function P(f, d) { try { return f(); } catch (err) { return d; } }

    /* ---------- Settings (this device) ---------- */
    var settings = { where: "bar" };
    try {
        var raw = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (WHERE.indexOf(raw.where) >= 0) settings.where = raw.where;
    } catch (err) {}
    function saveSettings() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function where() { return modOn() ? settings.where : "lift"; }

    /* ---------- The bar versions of her lines ---------- */
    // Each pair: the game's words, then what she says or does at Anon's instead.
    var BAR_LINES = [
        ["Standing near the elevator is a ", "Leaning beside the bar’s west door is a "],
        [" She is leaned back against the metal wall, leg hitched up, eerily focused eyes intent on the holopad she’s studying.",
            " She is leaned back against the wall, leg hitched up, ignoring the three-legged waitresses weaving past her, eerily focused eyes intent on the holopad she’s studying."],
        [" hanging out here in the crowded hangar,", " is hanging out alone by the door of a seedy bar,"],
        ["is there a reason why you’re hanging out near my ship?", "you don’t look like you’re here for the drinks."],
        ["She smiles at you, raising her chitinous eyebrows, then sashays on her clacking heels to the elevator, holding it open, gazing back at you unblinkingly. Well, you guess you were heading up anyway... with a little leap of your heart, you follow. The door slides shut behind you.",
            "She smiles at you, raising her chitinous eyebrows, then sashays on her clacking heels to the quieter back room, holding its door open, gazing back at you unblinkingly. Well, you weren’t in any hurry anyway... with a little leap of your heart, you follow. The door slides shut behind you, muffling the din of the bar."],
        ["The turbolift is a sealed tin can containing just the two of you, calmly rising upwards as the tall purple-haired dzaan stalks slowly towards you.",
            "The back room is empty but for the two of you and a few abandoned glasses, the racket of the bar a dull thump through the wall, as the tall purple-haired dzaan stalks slowly towards you."],
        ["The door hisses open on the noisy tumult of the Merchant Deck.",
            "The door bangs open and a pair of drunk spacers stumble in, laughing, letting the noise of the bar spill back in."],
        [" She strides out into the Tavros crowds, disappearing into the throng within moments.",
            " She strides out past the drunks and into the bar’s crowd, disappearing into the throng within moments."]
    ];
    // Her later scenes, once you met her at Anon's.
    var LATER_LINES = [
        ["made her singular acquaintance to you in Tavros’s lifts", "made her singular acquaintance to you in Anon’s back room"],
        ["the day she accosted you in that elevator", "the day she accosted you in that bar"]
    ];
    function swap(text, pairs) {
        for (var i = 0; i < pairs.length; i++) if (text.indexOf(pairs[i][0]) >= 0) text = text.split(pairs[i][0]).join(pairs[i][1]);
        return text;
    }

    /* ---------- Bar context ---------- */
    // While her bar scene runs, the game's own scene is played with the lift parts swapped out.
    var inBar = false;
    function asBar(fn) {
        var w = function () {
            var prev = inBar;
            inBar = true;
            try { return fn.apply(this, arguments); } finally { inBar = prev; }
        };
        w[MARK] = true;
        return w;
    }
    var HER_BUTTONS = { "Dzaan": 1, "Brown Girl": 1, "Approach": 1, "Next": 1 };

    function wrapGlobal(key, make) {
        var cur = window[key];
        if (typeof cur !== "function") return false;
        for (var fn = cur, i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var w = make(cur);
        w[MARK] = true; w.__tnOriginal = cur;
        window[key] = w;
        return true;
    }
    function metAtAnons() { return P(function () { return window.flags.TN_JASVALLA_ANON === 1; }, false); }

    function hookGlobals() {
        var ok = true;
        ok = wrapGlobal("output", function (orig) {
            return function (text) {
                if (typeof text === "string") {
                    if (inBar) text = swap(text, BAR_LINES);
                    if (metAtAnons()) text = swap(text, LATER_LINES);
                    arguments[0] = text;
                }
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal("addButton", function (orig) {
            return function (slot, label, func) {
                if (inBar && typeof func === "function" && HER_BUTTONS[label] === 1 && func !== window.mainGameMenu) arguments[2] = asBar(func);
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal("showImage", function (orig) {
            return function (name) {
                if (inBar && name === "Jasvalla_Lift") return undefined;
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal("moveToRoom", function (orig) {
            return function (room) {
                if (inBar && room === LIFT_EXIT) {
                    try { window.flags.TN_JASVALLA_ANON = 1; } catch (err) {}
                    arguments[0] = BACK_FQ;
                }
                return orig.apply(this, arguments);
            };
        }) && ok;
        return ok;
    }

    /* ---------- The lift ---------- */
    // The lift calls window.jasvallaNewIntroBonusFuncMenuStuff(slot) by name; only let it
    // through in the lift when she waits there, and always for the bar's own call.
    function hookIntro() {
        var cur = window[FN];
        if (typeof cur !== "function") return false;
        if (cur[MARK]) return true;
        var w = function () {
            if (inBar || where() === "lift") return cur.apply(this, arguments);
            return undefined;
        };
        w[MARK] = true; w.__tnOriginal = cur;
        window[FN] = w;
        return true;
    }
    function callIntro(slot) {
        var fn = window[FN];
        if (typeof fn !== "function") return;
        asBar(function () { fn(slot); })();
    }

    /* ---------- Anon's Bar ---------- */
    function waiting() {
        return P(function () {
            return where() === "bar" && !!window.flags.MET_FLAHNE &&
                !window.jasvalla.met();
        }, false);
    }
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) if (!P(function () { return window.hasButton(SLOTS[i]); }, false)) return SLOTS[i];
        return -1;
    }
    function wrapRoom(orig) {
        var w = function () {
            var r = orig.apply(this, arguments);
            if (r) return r;
            try {
                if (waiting()) {
                    var slot = firstFree();
                    if (slot >= 0) callIntro(slot);
                }
            } catch (err) {}
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    function hookBar() {
        var room = P(function () { return typeof window.findRoomByName === "function" ? window.findRoomByName(BAR_FQ) : null; }, null);
        if (!room || room.index !== BAR_IDX || typeof room.runOnEnter !== "function") return false;
        if (!room.runOnEnter[MARK]) room.runOnEnter = wrapRoom(room.runOnEnter);
        return true;
    }

    function install() {
        var a = hookGlobals(), b = hookIntro(), c = hookBar();
        return a && b && c;
    }
    if (!install()) {
        var tries = 0;
        var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
    }
    // Keep the hooks in place if the game rebuilds its rooms or puts a function back.
    setInterval(install, 5000);

    /* ---------- Mod menu ---------- */
    function pageHtmlButtons() {
        var html = "Jasvalla, the dzaan in the blue-black armor, waits in Anon’s Bar and Board instead of the Tavros lift. Her first scene plays in Anon’s back room; the rest of her story is the game’s own.";
        html += "\n\nShe only waits until you’ve talked to her, so if you already met her this changes nothing.";
        html += "\n\n<b>Where she waits:</b> " + WHERE_NAME[settings.where];
        for (var i = 0; i < WHERE.length; i++) {
            if (WHERE[i] !== settings.where) html += "<button type=\"button\" data-mod-act=\"where:" + WHERE[i] + "\">" + WHERE_NAME[WHERE[i]].replace(" (game’s own)", "") + "</button>";
        }
        if (settings.where === "none") html += "\n\nWith her nowhere, her later scenes on Mhen’ga, Myrellion and Zheng Shi and her apartment don’t happen either.";
        return html;
    }
    // Mod libraries: TN_MenuKit dropdown when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var html = MK.text("Jasvalla, the dzaan in the blue-black armor, waits in Anon’s Bar and Board instead of the Tavros lift. Her first scene plays in Anon’s back room; the rest of her story is the game’s own.\n\nShe only waits until you’ve talked to her, so if you already met her this changes nothing.");
        html += MK.choose("where", "<b>Where she waits</b>", WHERE.map(function (w) { return [w, WHERE_NAME[w]]; }), settings.where,
            settings.where === "none" ? "With her nowhere, her later scenes on Mhen’ga, Myrellion and Zheng Shi and her apartment don’t happen either." : "");
        return MK.page(html);
    }
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "where" && WHERE.indexOf(v) >= 0) { settings.where = v; saveSettings(); }
            MK.redraw(root, pageHtml(), pageBind);
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Jasvalla, the dzaan in the blue-black armor, waits in Anon’s Bar instead of the Tavros lift. Off = she’s back in the lift.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                var m = /^where:(\w+)$/.exec(act || "");
                if (m && WHERE.indexOf(m[1]) >= 0) { settings.where = m[1]; saveSettings(); return true; }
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

    window.tnJasvallaAnons = {
        loaded: true,
        where: where,
        waiting: waiting,
        settings: settings,
        install: install,
        _page: pageHtml
    };
})();
