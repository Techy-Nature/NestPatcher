/* TN Nude Player Image for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Mod libraries: uses TN_Events' "wake" event (start of every mainGameMenu()) when TN_Events is loaded, instead of wrapping mainGameMenu itself.
   v3.3: Steele cumming or getting stretched now starts the nude image on a save you just
   loaded too, not only after a restart.
   Shows your own custom NUDE image of Steele during sex scenes, and your normal image
   everywhere else.

   How the game already works (0.9.169):
   - Steele has two portrait slots, "PC" (clothed) and "PC_NUDE" (nude). Tap your portrait
     to open your Gallery; the arrows switch between "Gallery (Clothed)" and "Gallery (Nude)",
     and each one can have its own Custom image (Custom > Upload).
   - The game only shows the nude slot when Steele is really naked (pc.isNude()), so a nude
     custom image never shows up in a sex scene where Steele keeps her gear on.

   What this mod changes:
   - While a sex scene is running, Steele's portrait uses the nude slot, but only if you have
     set a custom nude image. With no custom nude image you keep seeing your normal image
     (the game's usual choice), so nothing changes for you until you add one.
   - A sex scene starts when you press a sex button (Sex, Fuck, Ride, Suck, Lick, 69, Breed,
     Anal, Titfuck, ...), or when the game makes Steele cum, get stretched (cuntChange /
     buttChange) or use her cock (cockChange). It ends when you're back on the map
     (mainGameMenu), when a fight starts, when you press Leave / Back / Talk / Appearance /
     Shop and the like, or one page after the last climax with no new sex.
   - Everything stays on this device. The images live in your save like the game's own
     custom images (flags.pathOverrides); this mod never uploads or downloads anything.

   Settings: Options > Android Mods / TN Mod Settings > "Nude Player Image" (on/off).
   Console: tnNudePlayerImage.status(), tnNudePlayerImage.set(true|false),
            tnNudePlayerImage.start() / .stop() to test by hand. */
(function () {
    "use strict";
    if (window.tnNudePlayerImage) return;

    // The game gives each character its own copy of its methods when it makes them
    // (window.autobind), so a hook on the shared class misses characters that already
    // exist, like the ones from the save that was just loaded. Those copies get the
    // same hook here. Characters made later copy the hooked class, so they need nothing.
    function hookOwnCopies(proto, name, make, mark) {
        var list = [];
        try { list.push(window.pc); } catch (err) {}
        try { var cs = window.chars || {}; for (var k in cs) list.push(cs[k]); } catch (err) {}
        list.forEach(function (o) {
            try {
                if (!o || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, name)) return;
                var p = Object.getPrototypeOf(o);
                while (p && !Object.prototype.hasOwnProperty.call(p, name)) p = Object.getPrototypeOf(p);
                if (p !== proto) return;   // their own class has its own version of it
                var own = o[name];
                if (typeof own !== "function" || own[mark]) return;
                var w = make(own);
                var fixed = function () { return w.apply(o, arguments); };
                fixed[mark] = true;
                o[name] = fixed;
            } catch (err) {}
        });
    }

    var MOD_ID = "TN_NudePlayerImage";
    var STORE = "tn.nudePlayerImage.v1";

    var SEX_LABEL = /\b(sex|fuck\w*|f\*ck|ride|riding|mount|suck\w*|blow ?job|bj|lick\w*|eat (her|him|them|it) out|eat out|69|sixty-?nine|breed\w*|anal|vaginal|tit-?fuck\w*|titty ?fuck\w*|paizuri|hotdog\w*|tail-?fuck\w*|tailpeg\w*|peg (her|him|them)|pegging|footjob|hand ?job|jerk off|fondle|finger (her|him|them)|fingering|frot\w*|tribb\w*|scissor\w*|hump\w*|penetrat\w*|threesome|foursome|orgy|spitroast\w*|cowgirl|missionary|doggy\w*|face-?sit\w*|rim ?job|rimming|cunnilingus|fellatio|deepthroat\w*|creampie|cum|cum (in|on|inside)|orgasm|make love|lay with|bang (her|him|them)|screw (her|him|them)|knot (her|him|them)|milk (her|him|them|me)|oral|tongue|test it|take charge|pin (her|him|them)|have (her|him|them) kneel|claim it)\b/i;
    var NOT_SEX_LABEL = /gallery|codex|wiki|scene text|visor/i;
    var END_LABEL = /^(back|leave|exit|done|return|go back|nevermind|never mind|cancel|no|not now|not yet|decline|talk|appearance|shop|buy|sell|trade|inventory|map|options|save|load|fight|run|flee)\b/i;

    var settings = { on: true };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (typeof saved.on === "boolean") settings.on = saved.on;
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        if (!settings.on) return false;
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function fl() { try { return window.flags || null; } catch (err) { return null; } }
    function hasCustom(key) {
        var f = fl();
        return !!(f && f.artistOverrides && f.pathOverrides &&
            f.artistOverrides[key] === "custom" && f.pathOverrides[key] && f.pathOverrides[key].x1);
    }
    function fighting() { try { return typeof window.inCombat === "function" && !!window.inCombat(); } catch (err) { return false; } }

    // ---------------------------------------------------------------------------
    // Sex scene state (lives only while the game is open)
    // ---------------------------------------------------------------------------
    var S = { on: false, why: "", climaxed: false, pageSignal: false, wraps: {} };
    function start(why) {
        S.on = true; S.pageSignal = true;
        if (!S.why) S.why = why;
        if (why === "orgasm") S.climaxed = true;
    }
    function stop() { S.on = false; S.why = ""; S.climaxed = false; S.pageSignal = false; }
    function active() { return S.on && modOn() && !fighting(); }

    // ---------------------------------------------------------------------------
    // The portrait: Steele's bustDisplay getter ("PC" / "PC_NUDE")
    // ---------------------------------------------------------------------------
    function nudeBust(orig) {
        if (orig !== "PC" && orig !== "PC_NUDE") return orig;
        if (!active() || !hasCustom("pc_nude")) return orig;
        return "PC_NUDE";
    }
    function wrapBust() {
        if (S.wraps.bust) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        for (var p = Object.getPrototypeOf(pc); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            var d = Object.getOwnPropertyDescriptor(p, "bustDisplay");
            if (!d) continue;
            if (typeof d.get !== "function" || !d.configurable) return false;
            var get = d.get;
            Object.defineProperty(p, "bustDisplay", {
                configurable: true, enumerable: d.enumerable,
                get: function () {
                    var b = get.call(this);
                    if (this !== window.pc) return b;
                    try { return nudeBust(b); } catch (err) { return b; }
                },
                set: d.set
            });
            S.wraps.bust = true;
            return true;
        }
        return false;
    }

    // ---------------------------------------------------------------------------
    // Sex signals on Steele herself
    // ---------------------------------------------------------------------------
    var PC_SIGNALS = ["orgasm", "cuntChange", "buttChange", "cockChange"];
    function wrapPcSignals() {
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        var all = true;
        PC_SIGNALS.forEach(function (name) {
            if (S.wraps[name]) return;
            var owner = null;
            for (var p = Object.getPrototypeOf(pc); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
                if (Object.prototype.hasOwnProperty.call(p, name)) { owner = p; break; }
            }
            if (!owner || typeof owner[name] !== "function") { all = false; return; }
            var f = owner[name];
            var make = function (f) {
                return function () {
                    if (this === window.pc && !fighting()) { try { start(name === "orgasm" ? "orgasm" : name); } catch (err) {} }
                    return f.apply(this, arguments);
                };
            };
            var w = make(f);
            w.__tnNudePlayerImage = true;
            w.__tnOriginal = f;
            owner[name] = w;
            hookOwnCopies(owner, name, make, "__tnNudePlayerImage");
            S.wraps[name] = true;
        });
        return all;
    }

    // ---------------------------------------------------------------------------
    // Buttons: a sex button starts the scene, Leave/Back/Talk... ends it
    // ---------------------------------------------------------------------------
    function labelText(t) { return String(t == null ? "" : t).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
    function onPress(label) {
        var t = labelText(label);
        if (!t) return;
        if (SEX_LABEL.test(t) && !NOT_SEX_LABEL.test(t)) start("button: " + t);
        else if (END_LABEL.test(t)) stop();
    }
    function wrapFn(label, f) {
        if (typeof f !== "function" || f.__tnNudeBtn) return f;
        var w = function () { try { onPress(label); } catch (err) {} return f.apply(this, arguments); };
        w.__tnNudeBtn = true;
        return w;
    }
    function wrapButtons() {
        if (S.wraps.btn) return true;
        var ui = window.ui;
        if (!ui || typeof ui.addButton !== "function" || typeof window.addButton !== "function") return false;
        var uiAdd = ui.addButton;
        ui.addButton = function (i, t, f) { var a = Array.prototype.slice.call(arguments); a[2] = wrapFn(t, f); return uiAdd.apply(this, a); };
        var winAdd = window.addButton;
        window.addButton = function (i, t, f) { var a = Array.prototype.slice.call(arguments); a[2] = wrapFn(t, f); return winAdd.apply(this, a); };
        S.wraps.btn = true;
        return true;
    }

    // ---------------------------------------------------------------------------
    // Pages: back on the map ends it; a page with no sex after a climax ends it
    // ---------------------------------------------------------------------------
    function wrapPages() {
        // Back on the map: TN_Events' "wake" event runs at the start of every mainGameMenu().
        if (!S.wraps.menu && window.tnEvents && typeof window.tnEvents.on === "function") {
            window.tnEvents.on("wake", function () { try { stop(); } catch (err) {} }, { priority: 0, owner: "TN_NudePlayerImage" });
            S.wraps.menu = true;
        }
        if (!S.wraps.menu && typeof window.mainGameMenu === "function") {
            var m = window.mainGameMenu;
            window.mainGameMenu = function () { try { stop(); } catch (err) {} return m.apply(this, arguments); };
            S.wraps.menu = true;
        }
        if (!S.wraps.clear && typeof window.clearOutput === "function") {
            var c = window.clearOutput;
            window.clearOutput = function () {
                try {
                    if (S.on) {
                        if (fighting()) stop();
                        else if (S.climaxed && !S.pageSignal) stop();
                        S.pageSignal = false;
                    }
                } catch (err) {}
                return c.apply(this, arguments);
            };
            S.wraps.clear = true;
        }
        return !!(S.wraps.menu && S.wraps.clear);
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
    (function waitForGame(tries) {
        var ok = wrapButtons() & wrapPages() & wrapBust() & wrapPcSignals();
        if (ok) return;
        if (tries < 600) setTimeout(function () { waitForGame(tries + 1); }, 500);
        else {
            if (tries === 600) console.warn("[TN Nude Player Image] game hooks not all in yet (no game loaded?); trying again on the next tap or key:", JSON.stringify(S.wraps));
            retryOnInput(function () { waitForGame(601); });
        }
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var nude = hasCustom("pc_nude"), clothed = hasCustom("pc");
        var html = "Shows your custom <b>nude</b> image of Steele during sex scenes, and your normal image everywhere else.";
        html += MK.check("toggle", settings.on, "Show it in sex scenes", "Custom clothed image: " + (clothed ? "set" : "not set") + ". Custom nude image: " + (nude ? "set" : "<b>not set</b>") + ".");
        html += MK.heading("To add your nude image") + "Tap Steele's portrait to open your Gallery, use the arrows to go to <i>Gallery (Nude)</i>, pick <b>Custom</b> and upload the picture. It's saved in your save file on this device, like the clothed one. Without a nude image you keep seeing your normal image.";
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "toggle") { settings.on = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var nude = hasCustom("pc_nude"), clothed = hasCustom("pc");
        var html = "Shows your custom <b>nude</b> image of Steele during sex scenes, and your normal image everywhere else.";
        html += "\n\n<b>Showing it in sex scenes: " + (settings.on ? "On" : "Off") + "</b>";
        html += "\nCustom clothed image: " + (clothed ? "set" : "not set") + ". Custom nude image: " + (nude ? "set" : "<b>not set</b>") + ".";
        html += "\n\n<b>To add your nude image:</b> tap Steele's portrait to open your Gallery, use the arrows to go to <i>Gallery (Nude)</i>, pick <b>Custom</b> and upload the picture. It's saved in your save file on this device, like the clothed one. Without a nude image you keep seeing your normal image.";
        html += '<button type="button" data-mod-act="toggle">During sex: ' + (settings.on ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Nude Player Image",
            author: "TN",
            description: "Your custom nude image of Steele shows during sex scenes; your normal image shows everywhere else.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act !== "toggle") return false;
                settings.on = !settings.on;
                save();
                return true;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnNudePlayerImage = {
        status: function () {
            return { on: settings.on, active: active(), inSex: S.on, why: S.why, climaxed: S.climaxed,
                nudeImage: hasCustom("pc_nude"), normalImage: hasCustom("pc"), hooks: JSON.parse(JSON.stringify(S.wraps)) };
        },
        set: function (on) { settings.on = !!on; save(); return settings.on; },
        start: function () { start("console"); return active(); },
        stop: function () { stop(); return false; },
        _press: onPress,
        _bust: nudeBust
    };
})();
