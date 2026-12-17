/* TN Pregnant Player Bust for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Pregnant pictures of Steele, clothed and nude, that show once Steele's belly shows.

   How the game already works:
   - Steele has two portrait slots, "PC" (clothed) and "PC_NUDE" (nude). Tap your portrait to
     open your Gallery; the arrows switch pages and each page can have its own Custom image.
   - With the game's own drawn figure ("Automatic" mannequin) the belly already grows while
     Steele is pregnant. A Custom picture never changes, so it stays flat.

   What this mod adds (needs TN_PregnantPlayerBust_v3.3.mod for the Gallery pages):
   - Two more pages in Steele's Gallery: "Gallery (Pregnant)" and "Gallery (Pregnant, Nude)".
     Pick Custom on each and upload your pregnant pictures, like the game's own pages.
   - Once Steele is pregnant and the belly shows, the portrait uses the pregnant picture:
     the clothed one where the game would show your clothed picture, the nude one where it
     would show your nude picture (when Steele is naked, and during sex scenes when
     TN Nude Player Image is on). After the birth Steele goes back to your normal pictures.
   - A page with no picture of its own falls back to your normal picture for that page, so
     nothing changes until you upload one.
   - Everything stays on this device. The pictures live in your save like the game's own
     custom pictures (flags.pathOverrides "pc_preg" / "pc_preg_nude").

   "Belly shows" = Steele is pregnant and one of Steele's pregnancies has started adding to the
   belly (the game's own belly growth for that pregnancy). Settings can switch that to
   "as soon as Steele is pregnant" or "always" (to look at your pictures).

   Settings: Options > Android Mods / TN Mod Settings > "Pregnant Player Bust".
   Console: tnPregnantPlayerBust.status(), tnPregnantPlayerBust.setMode("belly"|"pregnant"|"always"|"off"). */
(function () {
    "use strict";
    if (window.tnPregnantPlayerBust) return;

    var MOD_ID = "TN_PregnantPlayerBust";
    var STORE = "tn.pregnantPlayerBust.v1";
    var CLOTHED = "PC_PREG", NUDE = "PC_PREG_NUDE";
    var MODES = ["belly", "pregnant", "always", "off"];
    var MODE_TEXT = {
        belly: "Once Steele's belly shows",
        pregnant: "As soon as Steele is pregnant",
        always: "Always (to look at your pictures)",
        off: "Off"
    };

    var settings = { mode: "belly" };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (MODES.indexOf(saved.mode) !== -1) settings.mode = saved.mode;
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        if (settings.mode === "off") return false;
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function fl() { try { return window.flags || null; } catch (err) { return null; } }
    function hasCustom(key) {
        var f = fl();
        return !!(f && f.artistOverrides && f.pathOverrides &&
            f.artistOverrides[key] === "custom" && f.pathOverrides[key] && f.pathOverrides[key].x1);
    }

    // ---------------------------------------------------------------------------
    // Is Steele showing?
    // ---------------------------------------------------------------------------
    function pregBelly(c) {
        var total = 0, any = false;
        var list = (c && c.pregnancyData) || [];
        for (var i = 0; i < list.length; i++) {
            var p = list[i];
            if (!p || !p.pregnancyType) continue;
            any = true;
            var b = Number(p.pregnancyBellyRatingContribution) || 0;
            if (b > 0) total += b;
        }
        return { pregnant: any, belly: total };
    }
    function showing(c) {
        c = c || window.pc;
        if (!c || typeof c !== "object") return false;
        if (settings.mode === "always") return true;
        var pb;
        try { pb = pregBelly(c); } catch (err) { return false; }
        if (!pb.pregnant) return false;
        if (settings.mode === "pregnant") return true;
        return pb.belly > 0;
    }
    function inSexScene() {
        try {
            var n = window.tnNudePlayerImage;
            return !!(n && typeof n.status === "function" && n.status().active);
        } catch (err) { return false; }
    }

    // Turn the game's pick ("PC" / "PC_NUDE", or one TN Nude Player Image already changed)
    // into the pregnant one, when there is a pregnant picture for it.
    function pregBust(b) {
        if (b !== "PC" && b !== "PC_NUDE") return b;
        if (!modOn() || !showing()) return b;
        var nude = b === "PC_NUDE";
        // During a sex scene (TN Nude Player Image), the pregnant nude picture wins even
        // when you have no normal nude picture.
        if (!nude && inSexScene() && hasCustom("pc_preg_nude")) nude = true;
        if (nude && hasCustom("pc_preg_nude")) return NUDE;
        if (!nude && hasCustom("pc_preg")) return CLOTHED;
        return b;
    }

    // ---------------------------------------------------------------------------
    // Hooks
    // ---------------------------------------------------------------------------
    var wraps = {};
    function nudeModReady(tries) {
        // Wrap after TN Nude Player Image, so this mod sees its PC_NUDE and has the last word.
        var n = window.tnNudePlayerImage;
        if (!n || typeof n.status !== "function") return true;
        try { if (n.status().hooks.bust) return true; } catch (err) { return true; }
        return tries > 60;   // 30 s: it couldn't hook, go ahead anyway
    }
    function wrapBust(tries) {
        if (wraps.bust) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        if (!nudeModReady(tries)) return false;
        for (var p = Object.getPrototypeOf(pc); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            var d = Object.getOwnPropertyDescriptor(p, "bustDisplay");
            if (!d) continue;
            if (typeof d.get !== "function" || !d.configurable) return false;
            var get = d.get;
            var g = function () {
                var b = get.call(this);
                if (this !== window.pc) return b;
                try { return pregBust(b); } catch (err) { return b; }
            };
            g.__tnPregnantPlayerBust = true;
            Object.defineProperty(p, "bustDisplay", { configurable: true, enumerable: d.enumerable, get: g, set: d.set });
            wraps.bust = true;
            return true;
        }
        return false;
    }
    // Back out of the Gallery: the game clears the portrait it opened only when it still
    // matches Steele's current one. After uploading a pregnant picture they differ, so the
    // old page would stay on screen; point it at the current one first.
    function wrapGalleryReturn() {
        if (wraps.gallery) return true;
        var ui = window.ui;
        if (!ui || typeof ui.returnFromGallery !== "function") return false;
        var orig = ui.returnFromGallery;
        ui.returnFromGallery = function () {
            try {
                var st = this.state || {};
                var mine = ["PC", "PC_NUDE", CLOTHED, NUDE];
                if (st.busts && st.busts.length === 1 && mine.indexOf(st.busts[0]) !== -1 && window.pc) {
                    var now = window.pc.bustDisplay;
                    if (mine.indexOf(now) !== -1) st.busts[0] = now;
                }
            } catch (err) {}
            return orig.apply(this, arguments);
        };
        wraps.gallery = true;
        return true;
    }

    // Used by TN_PregnantPlayerBust_v3.3.mod: the pages Steele's Gallery shows.
    window.tnPregBustGalleryList = function (base) {
        var list = (base || ["PC", "PC_NUDE"]).slice();
        try {
            if (!(window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") &&
                window.isTnModEnabled(MOD_ID) === false) return list;
        } catch (err) {}
        if (list.indexOf(CLOTHED) === -1) list.push(CLOTHED);
        if (list.indexOf(NUDE) === -1) list.push(NUDE);
        return list;
    };

    (function waitForGame(tries) {
        var ok = wrapBust(tries) & wrapGalleryReturn();
        if (ok) return;
        if (tries < 600) setTimeout(function () { waitForGame(tries + 1); }, 500);
        else console.warn("[TN Pregnant Player Bust] some game hooks were not found:", JSON.stringify(wraps));
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var c = hasCustom("pc_preg"), n = hasCustom("pc_preg_nude");
        var html = "Your own pregnant pictures of Steele, clothed and nude, shown once Steele's belly shows.";
        html += "\n\n<b>Pregnant pictures: " + MODE_TEXT[settings.mode] + "</b>";
        html += "\nPregnant clothed picture: " + (c ? "set" : "<b>not set</b>") + ". Pregnant nude picture: " + (n ? "set" : "<b>not set</b>") + ".";
        html += "\nSteele right now: " + (showing() ? "showing" : "not showing") + ".";
        html += "\n\n<b>To add them:</b> tap Steele's portrait to open your Gallery, use the arrows to go to " +
            "<i>Gallery (Pregnant)</i> or <i>Gallery (Pregnant, Nude)</i>, pick <b>Custom</b> and upload the picture. " +
            "A page with no picture keeps your normal picture.\n\n";
        MODES.forEach(function (m) {
            html += '<button type="button" data-mod-act="mode:' + m + '">' + (settings.mode === m ? "&#10003; " : "") + MODE_TEXT[m] + "</button> ";
        });
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Pregnant Player Bust",
            author: "TN",
            description: "Pregnant clothed and nude pictures of Steele, shown once Steele's belly shows.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                var m = String(act || "").replace(/^mode:/, "");
                if (MODES.indexOf(m) === -1) return false;
                settings.mode = m;
                save();
                try { if (window.ui && typeof window.ui.render === "function") window.ui.render(); } catch (err) {}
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

    window.tnPregnantPlayerBust = {
        status: function () {
            var pb = { pregnant: false, belly: 0 };
            try { pb = pregBelly(window.pc); } catch (err) {}
            return { mode: settings.mode, on: modOn(), pregnant: pb.pregnant, belly: pb.belly, showing: showing(),
                clothedPicture: hasCustom("pc_preg"), nudePicture: hasCustom("pc_preg_nude"),
                bust: (function () { try { return window.pc ? window.pc.bustDisplay : null; } catch (err) { return null; } })(),
                hooks: JSON.parse(JSON.stringify(wraps)) };
        },
        setMode: function (m) { if (MODES.indexOf(m) !== -1) { settings.mode = m; save(); } return settings.mode; },
        _bust: pregBust,
        _showing: showing
    };
})();
