/* TN Anus as Vagina for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   If you have no vagina, your anus stands in for one: every scene, sex option and check that
   needs a vagina accepts your ass instead. Saved per save (flags), both on to start:
   - Anus as vagina (TN_AV): the stand-in itself. pc.hasVagina() is true and pc.vaginas[0] is
     your ass (same looseness, wetness and capacity). Stretching and virginity go to your anus.
   - Womb pregnancy (TN_AV_PREG): vaginal cum stays vaginal, so you can get pregnant through
     your ass exactly as through a vagina, carry to term and give birth. Off: that cum goes to
     your ass instead (anal fill, anal pregnancy only where the father can do that).
     While such a pregnancy lasts, the stand-in stays on even if you switch it off.
   - Describe it as your asshole (TN_AV_TEXT): [pc.vagina], [pc.pussy], [pc.cunt] and the rest
     describe your asshole. Off: the scene's own pussy words.
   Gender, pronouns, femininity, heat, the Appearance screen, saves, status ticks and
   transformatives keep seeing your real genitals, so a vagina TF still grows a
   real one and the stand-in steps aside as soon as you have one.
   Needs TN_AnusAsVagina_v3.2.mod (the hooks in the game). Settings: TN Mod Settings /
   Android Mods > "Anus as Vagina". */
(function () {
    "use strict";
    if (window.tnAV) return;

    var MOD_ID = "TN_AnusAsVagina";
    var held = 0;          // > 0 while code that must see the real genitals runs
    var cacheAt = 0, cacheOn = false;

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function flagOn(flag) {
        try { var f = window.flags; return !!f && f[flag] !== 0; } catch (err) { return false; }
    }
    // The stand-in is on (cached briefly: the vaginas getter runs very often).
    function active() {
        var now = Date.now();
        if (now - cacheAt > 250) {
            cacheAt = now;
            cacheOn = false;
            try {
                var pc = window.pc;
                cacheOn = !!pc && modOn() && flagOn("TN_AV") && !pc.hasStatusEffect("In Creation");
            } catch (err) { cacheOn = false; }
        }
        return cacheOn;
    }
    // A pregnancy carried in the stand-in (slots 0-2 with no real vagina) keeps it on until
    // birth, even with the switch off, so the game never sees a pregnancy without a vagina.
    function carrying(c) {
        try {
            var d = c.pregnancyData;
            for (var i = 0; i < 3; i++) if (d && d[i] && d[i].pregnancyType !== "") return true;
        } catch (err) {}
        return false;
    }
    function standIn(c) {
        if (held || !c || c !== window.pc) return false;
        var raw = c._tnVag;
        if (!raw || raw.length !== 0 || !c.ass) return false;
        return active() || (modOn() && carrying(c));
    }

    window.tnAV = {
        // vaginas getter: the real array, or [ass] for a vagina-less PC.
        vags: function (c) {
            if (!standIn(c)) return c._tnVag;
            var v = c._tnVirt;
            if (!v) { v = []; Object.defineProperty(c, "_tnVirt", { value: v, enumerable: false, writable: true }); }
            v.length = 1;
            v[0] = c.ass;
            return v;
        },
        // defaultVaginaIndex getter: 0 while the stand-in is in use.
        dvi: function (c) {
            var raw = c._tnDVI;
            return (raw === undefined || raw < 0) && standIn(c) ? 0 : raw;
        },
        need: standIn,
        // "Womb pregnancy" off: cum in the stand-in goes to the ass.
        analOnly: function (c) { return standIn(c) && !flagOn("TN_AV_PREG"); },
        // Run fn on the real genitals.
        real: function (fn, self, args) {
            held++;
            try { return fn.apply(self, args); } finally { held--; }
        },
        held: function () { return held; },
        // Text for the stand-in, or null for the game's own pussy text.
        text: function (c, vag, simple) {
            if (vag == null || !c || vag !== c.ass || c !== window.pc) return null;
            var raw = c._tnVag;
            if (raw && raw.length) return null;
            if (!modOn() || !flagOn("TN_AV_TEXT")) return null;
            try { return simple ? c.assholeDescript(true) : c.assholeDescript(); } catch (err) { return null; }
        }
    };

    var SWITCHES = [
        { flag: "TN_AV", label: "Anus as vagina", text: "With no vagina, your ass stands in for one: scenes and sex options that need a vagina accept it. Stretching and virginity go to your ass." },
        { flag: "TN_AV_PREG", label: "Womb pregnancy", text: "Cum in it counts as vaginal: you can get pregnant through your ass exactly as through a vagina, carry to term and give birth. Off: it goes to your ass (anal pregnancy only, where the father can do that)." },
        { flag: "TN_AV_TEXT", label: "Describe it as your asshole", text: "Scene text names your asshole where it would say pussy. Off: the scene's own pussy words." }
    ];

    function ensureStyle() {
        if (document.getElementById("tnAVStyle")) return;
        var style = document.createElement("style");
        style.id = "tnAVStyle";
        style.textContent = ".tnAVCheck{display:flex;align-items:center;gap:0.7em;margin:0.9em 0 0.2em;max-width:560px;font-weight:bold;cursor:pointer;}"
            + ".tnAVCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;box-shadow:0 0.15em 0.3em 0 var(--shadowColor,#202735);}"
            + ".tnAVCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
            + ".tnAVCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}"
            + ".tnAVNote{margin:0 0 0 1.9em;max-width:560px;opacity:0.85;}";
        document.head.appendChild(style);
    }

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        if (window.registerModMenu.__tnAV) return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Anus as Vagina",
            author: "Techy-Nest",
            description: "With no vagina, your ass stands in for one in every scene that needs a vagina.",
            supportsToggle: true,
            onEnabledChange: function () { cacheAt = 0; return true; },
            getHtml: function () {
                ensureStyle();
                if (!window.flags) return "Load a game first: these switches are saved in your save file.";
                var html = "Only while you have no vagina: grow a real one and the game uses that instead. Your gender, Appearance screen and transformatives always see your real body. A pregnancy carried this way keeps it on until birth. Save the game after you change these.";
                SWITCHES.forEach(function (s) {
                    html += '<label class="tnAVCheck"><input type="checkbox" data-tn-av="' + s.flag + '"' + (flagOn(s.flag) ? " checked" : "") + "><span>" + s.label + "</span></label>"
                        + '<div class="tnAVNote">' + s.text + "</div>";
                });
                return html;
            },
            onBind: function (root) {
                if (!root || !root.querySelectorAll) return;
                Array.prototype.forEach.call(root.querySelectorAll("[data-tn-av]"), function (box) {
                    var flag = box.getAttribute("data-tn-av");
                    box.checked = flagOn(flag);
                    box.addEventListener("change", function () {
                        if (!window.flags) return;
                        if (box.checked) delete window.flags[flag];
                        else window.flags[flag] = 0;
                        cacheAt = 0;
                    });
                });
            }
        });
        window.registerModMenu.__tnAV = true;
    }

    var timer = setInterval(function () {
        try { register(); } catch (err) {}
        if (window.registerModMenu && window.registerModMenu.__tnAV) clearInterval(timer);
    }, 1000);
    try { register(); } catch (err) {}
})();
