/* TN Anus as Vagina for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   If you have no vagina, your anus stands in for one: every scene, sex option and check that
   needs a vagina accepts your ass instead. Saved per save (flags), both on to start:
   - Anus as vagina (TN_AV): the stand-in itself. pc.hasVagina() is true and pc.vaginas[0] is
     your ass (same looseness, wetness and capacity). Stretching and virginity go to your anus.
   - Also with real vaginas (TN_AV_EXTRA): with one or two real vaginas the ass joins them as
     pc.vaginas[n] (after the real ones; pregnancy slot n). A pregnancy in it follows the ass if
     the number of real vaginas changes (it moves to the ass's new slot).
   - Womb pregnancy (TN_AV_PREG): vaginal cum stays vaginal, so you can get pregnant through
     your ass exactly as through a vagina, carry to term and give birth. Off: that cum goes to
     your ass instead (anal fill, anal pregnancy only where the father can do that).
     While such a pregnancy lasts, the stand-in stays on even if you switch it off.
   - Describe it as your asshole (TN_AV_TEXT): [pc.vagina], [pc.pussy], [pc.cunt] and the rest
     describe your asshole (word picked in the menu, TN_AV_WORD), clit tags name your prostate
     (taint with no cock) and womb tags a belly/hidden womb. Off: the scene's own words.
   - Natural lube (TN_AV_WET, 0-5, missing = off): minimum wetness of the ass while it stands in.
   - Heat (TN_AV_HEAT): heat status, canHeat() and the Heat Cycle perk see the stand-in, so the
     ass can be in heat. Heat items work too: Breeder's Bliss runs with the stand-in visible
     (it changes nothing else), Laquine Ears' heat effects can pick it, Soak overdose already
     gives heat to anyone. Every other item still sees the real genitals.
   Gender, pronouns, femininity, the Appearance screen, saves, status ticks and
   transformatives keep seeing your real genitals, so a vagina TF still grows a real one.
   Needs TN_AnusAsVagina_v3.3.mod (the hooks in the game). Settings: TN Mod Settings /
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
    function F() { return window.flags; }
    function dbg(msg) {
        try { console.info("[TN] [Anus as Vagina] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Anus as Vagina] " + msg); } catch (e) {}
    }
    function flagOn(flag) {
        try { var f = window.flags; return !!f && f[flag] !== 0; } catch (err) { return false; }
    }
    // Opt-in flags (missing = off).
    function flagSet(flag) {
        try { var f = window.flags; return !!f && !!f[flag]; } catch (err) { return false; }
    }
    function rnd(list) { return list[Math.floor(Math.random() * list.length)]; }

    // The stand-in is switched on (cached briefly: the vaginas getter runs very often).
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
    function slotUsed(c, i) {
        try { var d = c.pregnancyData; return !!(d && d[i] && d[i].pregnancyType !== ""); } catch (err) { return false; }
    }
    // A pregnancy carried in the stand-in keeps it on until birth, even with the switches off,
    // so the game never sees a pregnancy in a vagina that isn't there. With no real vagina any
    // of slots 0-2 counts (older saves); otherwise the stand-in's own slot (= real count).
    function carrying(c, n) {
        if (n === 0) { for (var i = 0; i < 3; i++) if (slotUsed(c, i)) return true; return false; }
        return slotUsed(c, n);
    }
    // Index of the stand-in in pc.vaginas, or -1. It always sits after the real vaginas, and
    // there are only three vaginal pregnancy slots, so with three real ones there is no room.
    // Right after a real vagina is grown, scenes often touch pc.vaginas[pc.vaginas.length - 1]
    // meaning the new one; the stand-in hides until the current script step has finished.
    var hideAfterGrow = false;
    function standInIndex(c) {
        if (held || hideAfterGrow || !c || c !== window.pc) return -1;
        var raw = c._tnVag;
        if (!raw || !c.ass) return -1;
        var n = raw.length;
        if (n >= 3) return -1;
        if (modOn() && carrying(c, n)) return n;
        if (!active()) return -1;
        if (n === 0) return 0;
        return flagOn("TN_AV_EXTRA") ? n : -1;
    }
    function standIn(c) { return standInIndex(c) >= 0; }
    // Holo-Lock Chastity belt locked over a real pussy (TN_HoloChastity): it hides the pussy
    // from scenes, so the code that must see the real genitals runs on them as it does for the
    // stand-in (gender, Appearance, saves, status ticks, TFs, heat).
    function belted(c) {
        if (held) return false;
        try {
            return !!c && c === window.pc && typeof window.tnChastityVagLocked === "function" && window.tnChastityVagLocked() === true;
        } catch (err) { return false; }
    }

    // After code that runs on the real genitals (TFs, removal...) changed how many real vaginas
    // there are, move a pregnancy carried in the stand-in to its new slot, so it stays with the ass.
    function followPregnancy(c, before) {
        try {
            if (!c || c !== window.pc || !c._tnVag) return;
            var after = c._tnVag.length;
            if (after === before || before > 2 || after > 2) return;
            if (!modOn() || !slotUsed(c, before) || slotUsed(c, after)) return;
            var d = c.pregnancyData, tmp = d[after];
            d[after] = d[before];
            d[before] = tmp;
            dbg("pregnancy moved with the ass: slot " + before + " -> " + after);
        } catch (err) { dbg("followPregnancy: " + (err && err.message || err)); }
    }

    // --- Text ---------------------------------------------------------------------------
    var WORDS = { asshole: null, boipussy: "boipussy", tailhole: "tailhole", backpussy: "back-pussy", asspussy: "ass-pussy" };
    function word() {
        var w = null;
        try { w = F().TN_AV_WORD; } catch (err) {}
        if (!w || w === "asshole") return null;
        if (WORDS.hasOwnProperty(w)) return WORDS[w];
        return String(w).replace(/[<>\[\]]/g, "").slice(0, 30) || null;
    }
    function textOn(c) { return modOn() && flagOn("TN_AV_TEXT") && standIn(c); }
    function assText(c, simple) {
        var base;
        try { base = simple ? c.assholeDescript(true) : c.assholeDescript(); } catch (err) { return null; }
        var w = word();
        if (!w) return base;
        if (simple) return w;
        // keep the game's adjectives, swap the noun (the last word)
        var parts = String(base).split(" ");
        parts[parts.length - 1] = w;
        return parts.join(" ");
    }
    // Clit tags pointing at the stand-in (index = its slot, or -1 while it is the only "vagina").
    function clitTarget(c, idx) {
        var k = standInIndex(c);
        if (k < 0) return false;
        return idx === k || (idx === -1 && k === 0);
    }
    function prostate(c, simple) {
        var hasProstate = false;
        try { hasProstate = c.hasCock(); } catch (err) {}
        if (!hasProstate) return simple ? "taint" : rnd(["sensitive taint", "taint", "tender taint"]);
        return simple ? "prostate" : rnd(["prostate", "prostate", "sensitive prostate", "swollen prostate", "pleasure-spot"]);
    }
    function wombText(c, slot) {
        var k = standInIndex(c);
        if (k < 0 || !flagOn("TN_AV_TEXT") || !modOn()) return null;
        if (slot !== k && !(k === 0 && slot >= 0 && slot <= 2)) return null;
        var preg = false;
        try { preg = c.isPregnant(slot); } catch (err) {}
        var adj = preg && Math.random() < 0.34 ? rnd(["pregnant", "gravid", "bred"]) + " " : "";
        return adj + rnd(preg ? ["belly", "bred belly", "hidden womb", "womb", "stuffed belly"] : ["belly", "hidden womb", "womb", "belly"]);
    }

    // Items that only cause heat/rut (checked: no genital changes) and that check hasVagina().
    var HEAT_ITEMS = ["BreedersBliss"];
    function heatItem(it) {
        try { return !!it && typeof it.getClassName === "function" && HEAT_ITEMS.indexOf(it.getClassName()) >= 0; } catch (err) { return false; }
    }
    function heatOnNow() { return modOn() && flagOn("TN_AV_HEAT") && standIn(window.pc); }

    function wetMin() {
        var n = 0;
        try { n = Number(F().TN_AV_WET) || 0; } catch (err) {}
        return Math.max(0, Math.min(5, n));
    }

    // Sex selection menu ("Which of your vaginas/holes will you use?"): the stand-in's own name.
    function cap(t) { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
    function menuWord() { var w = word(); return w ? cap(w) : "Asshole"; }

    // Sex menu buttons (labels and tooltips) that name Steele's pussy while the ass is the only one.
    // Only buttons whose tooltip plainly means Steele's own ("your pussy", "[pc.vagina]",
    // "Vaginally ride...") change; the partner's pussy and item, perk and TF menus keep their words.
    var PUSSY = "(?:vaginas?|pussy|pussies|cunts?|snatch|twat|cooch|slit|womanhood|muff|vag)";
    var BTN_YOURS = new RegExp("\\byour\\s+(?:[a-z-]+\\s+)?" + PUSSY + "\\b|\\[pc\\.(?:vaginas?|pussy|pussies|cunts?|oneVagina|eachVagina|vaginaNoun\\w*|pussyNoun\\w*|pussiesLight)\\]|^vaginally\\b", "i");
    var BTN_THEIRS = new RegExp("\\b(?:her|his|their|its)\\s+(?:[a-z-]+\\s+)?" + PUSSY + "\\b|[\u2019']s\\s+(?:[a-z-]+\\s+){0,2}" + PUSSY + "\\b|\\bfuck\\s+(?:her|him|it|them)\\b", "i");
    var BTN_SKIP = /cunt ?snake|tail[- ]?(?:mounted|cunt|pussy|vagina)|(?:cunt|pussy|vagina)[- ]?tail|biomass|paste|colou?r|shape|browse|duplicate|grow |remove|install|inflate|deflate|clean vagina|modify|parameters|puffiness|ovalasting|requires a vagina|tattoo|pierc|use this on|less slick|perk|\[pc\.vaginas? \d/i;
    var BTN_WORD = /\b(vaginally|vaginal|vaginas?|vag|pussy|pussies|cunts?)\b/gi;
    function sameCase(src, w) {
        if (src === src.toLowerCase()) return w.toLowerCase();
        if (src === src.toUpperCase() && src.length > 1) return w.toUpperCase();
        return cap(w);
    }
    function btnLabel(t) {
        if (typeof t !== "string") return t;
        return t.replace(BTN_WORD, function (m) { return sameCase(m, menuWord()); });
    }
    function btnBody(c, t) {
        if (typeof t !== "string") return t;
        var full = assText(c, false) || "asshole", simple = assText(c, true) || "asshole";
        // "Vaginally ride her cock." reads "Ride her cock with your anus."
        var lead = /^vaginally\s+(.+?)([.!?]*)$/i.exec(t);
        if (lead) t = cap(lead[1]) + " with your " + simple + lead[2];
        // text tags for Steele's pussy name the ass outright (the tag would describe a vagina
        // while "Describe it as your asshole" is off)
        t = t.replace(/\[pc\.(?:vaginas?|pussy|pussies|cunts?|oneVagina|eachVagina|pussiesLight)\]/gi, function (m) {
            return /^\[pc\.(?:oneVagina|eachVagina)\]$/i.test(m) ? "your " + full : full;
        }).replace(/\[pc\.(?:vaginaNoun|pussyNoun)\w*\]/gi, simple);
        // one pass, so a word put in (back-pussy, ass-pussy) is never changed again
        return t.replace(new RegExp("\\byour\\s+((?:[a-z-]+\\s+)?)" + PUSSY + "\\b", "gi"), function (m, adj) {
            // "your wet pussy" keeps the scene's own adjective, else the game's description
            return sameCase(m.charAt(0), "y") + "our " + (adj ? adj + simple : full);
        });
    }
    var routerTips = {};
    function fixButton(b) {
        var c = window.pc;
        if (b && routerTips[b.ttB]) return b;
        if (!b || !c || !c._tnVag || c._tnVag.length !== 0 || !modOn() || !standIn(c)) return b;
        var tip = typeof b.ttB === "string" ? b.ttB : "";
        var all = [b.title, b.ttH, tip].filter(function (x) { return typeof x === "string"; }).join(" | ");
        if (!BTN_YOURS.test(tip) || BTN_SKIP.test(all)) return b;
        if (!BTN_THEIRS.test(all)) {
            b.title = btnLabel(b.title);
            b.ttH = btnLabel(b.ttH);
        }
        b.ttB = btnBody(c, tip);
        return b;
    }

    window.tnAV = {
        // vaginas getter: the real array, or the real ones + the ass.
        vags: function (c) {
            var k = standInIndex(c);
            if (k < 0) return c._tnVag;
            var raw = c._tnVag;
            var v = c._tnVirt;
            if (!v) { v = []; Object.defineProperty(c, "_tnVirt", { value: v, enumerable: false, writable: true }); }
            v.length = k + 1;
            for (var i = 0; i < k; i++) v[i] = raw[i];
            v[k] = c.ass;
            return v;
        },
        // defaultVaginaIndex getter: 0 while the stand-in is the only one.
        dvi: function (c) {
            var raw = c._tnDVI;
            return (raw === undefined || raw < 0) && standInIndex(c) === 0 ? 0 : raw;
        },
        need: function (c) { return standIn(c) || belted(c); },
        index: standInIndex,
        // Sex selection menu: name of the hole at index idx, or null for the game's own label.
        // The stand-in gets its own name; a single real pussy next to it keeps "Vagina".
        menuWord: menuWord,
        // Every menu button the game adds goes through here (it changes the button's words only).
        btn: function (b) { try { return fixButton(b); } catch (err) { return b; } },
        menuDetail: function (c) {
            var d = assText(c, false);
            return d ? String(d) : menuWord().toLowerCase();
        },
        routerLabel: function (c, idx) {
            var k = standInIndex(c);
            if (k < 0 || !modOn()) return null;
            if (idx === k) return menuWord();
            if (k === 1 && idx === 0) return "Vagina";
            return null;
        },
        routerTip: function (c, idx) {
            var k = standInIndex(c);
            if (idx === k) {
                var d = assText(c, false) || "asshole";
                var tip = "Use your " + d + " as your pussy.";
                routerTips[tip] = true; // its own words; the button rewrite leaves it alone
                return tip;
            }
            try { return window.ParseText("Use your [pc.vagina " + idx + "]."); } catch (err) { return "Use your vagina."; }
        },
        // Is this vagina index the stand-in? (stretching/virginity go to the ass)
        isStandIn: function (c, idx) { var k = standInIndex(c); return k >= 0 && idx === k; },
        // "Womb pregnancy" off: cum in the stand-in's slot goes to the ass.
        analOnly: function (c, slot) {
            var k = standInIndex(c);
            if (k < 0 || flagOn("TN_AV_PREG")) return false;
            return slot === undefined || slot === k || (k === 0 && slot < 0);
        },
        // Run fn on the real genitals; a pregnancy in the stand-in follows it if the real count changes.
        real: function (fn, self, args) {
            // Heat-only items (no body changes) see the stand-in, so they can put it in heat.
            if (heatItem(self) && fn === self.useFunction && args && args[0] === window.pc && heatOnNow()) {
                return fn.apply(self, args);
            }
            var c = window.pc, before = -1;
            try { if (self === c && c._tnVag) before = c._tnVag.length; } catch (err) {}
            held++;
            try { return fn.apply(self, args); } finally {
                held--;
                if (!held && before >= 0) {
                    followPregnancy(c, before);
                    try {
                        if (c._tnVag.length > before && !hideAfterGrow) {
                            hideAfterGrow = true;
                            setTimeout(function () { hideAfterGrow = false; cacheAt = 0; }, 0);
                        }
                    } catch (err) {}
                }
            }
        },
        held: function () { return held; },
        // "Heat" switch: heat and the Heat Cycle perk may use the stand-in.
        heatOn: function () { return modOn() && flagOn("TN_AV_HEAT") && !belted(window.pc); },
        // Status tick (runs on the real genitals): would the stand-in be there? Then heat may stay.
        // Run fn with the stand-in visible again (inside code that runs on the real genitals).
        unheld: function (fn, self, args) {
            var h = held;
            held = 0;
            try { return fn.apply(self, args || []); } finally { held = h; }
        },
        heatHere: function (c) {
            if (!modOn() || !flagOn("TN_AV_HEAT")) return false;
            var h = held;
            held = 0;
            try { return standInIndex(c) >= 0; } finally { held = h; }
        },
        // Text for the stand-in, or null for the game's own pussy text.
        text: function (c, vag, simple) {
            if (vag == null || !c || vag !== c.ass || c !== window.pc) return null;
            if (!textOn(c)) return null;
            return assText(c, simple);
        },
        clitText: function (c, idx, simple) {
            if (!c || c !== window.pc || !textOn(c) || !clitTarget(c, idx)) return null;
            return prostate(c, simple);
        },
        wombText: function (c, slot) {
            if (!c || c !== window.pc) return null;
            return wombText(c, slot);
        },
        // Natural lube: minimum wetness for the PC's ass while it stands in.
        wet: function (vag, value) {
            try {
                var c = window.pc;
                if (!c || vag !== c.ass || held) return value;
                var m = wetMin();
                if (m <= 0 || !standIn(c)) return value;
                return Math.max(value, m);
            } catch (err) { return value; }
        }
    };

    var SWITCHES = [
        { flag: "TN_AV", label: "Anus as vagina", text: "With no vagina, your ass stands in for one: scenes and sex options that need a vagina accept it. Stretching and virginity go to your ass." },
        { flag: "TN_AV_EXTRA", label: "Also with real vaginas", text: "If you have one or two real vaginas, your ass joins them as one more. Scenes can pick it like any other (it comes after the real ones; scenes that look for the best fit use it when it fits best), and it can be bred like one. Not possible with three real vaginas: the game has only three vaginal pregnancy slots." },
        { flag: "TN_AV_PREG", label: "Womb pregnancy", text: "Cum in it counts as vaginal: you can get pregnant through your ass exactly as through a vagina, carry to term and give birth. The pregnancy stays with your ass if you grow or lose a real vagina. Off: it goes to your ass (anal pregnancy only, where the father can do that)." },
        { flag: "TN_AV_HEAT", label: "Heat", text: "Your ass can go into heat like a pussy: heat from scenes, items (Breeder\u2019s Bliss, Soak, Laquine Ears) and the Heat Cycle perk works and lasts its time, with its fertility, lust and tease bonuses. A pregnancy in it pauses the Heat Cycle like any other. Off: heat only with a real vagina (a male Steele loses heat and the Heat Cycle perk)." },
        { flag: "TN_AV_TEXT", label: "Describe it as your asshole", text: "Scene text names your ass (in the word below) where it would say pussy, your prostate (or taint, with no cock) where it would say clit, and a belly or hidden womb where it would say womb. Off: the scene's own words." }
    ];
    var WORD_CHOICES = [["asshole", "Asshole"], ["boipussy", "Boipussy"], ["tailhole", "Tailhole"], ["backpussy", "Back-pussy"], ["asspussy", "Ass-pussy"]];

    function ensureStyle() {
        if (document.getElementById("tnAVStyle")) return;
        var style = document.createElement("style");
        style.id = "tnAVStyle";
        style.textContent = ".tnAVCheck{display:flex;align-items:center;gap:0.7em;margin:0.9em 0 0.2em;max-width:560px;font-weight:bold;cursor:pointer;}"
            + ".tnAVCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;box-shadow:0 0.15em 0.3em 0 var(--shadowColor,#202735);}"
            + ".tnAVCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
            + ".tnAVCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}"
            + ".tnAVNote{margin:0 0 0 1.9em;max-width:560px;opacity:0.85;}"
            + ".tnAVRow{display:flex;flex-wrap:wrap;align-items:center;gap:0.5em;margin:0.5em 0 0.2em;max-width:560px;}"
            + ".tnAVRow select,.tnAVRow input[type=text]{font-size:1em;padding:0.15em 0.3em;}"
            + ".tnAVStatus{margin:0.6em 0;padding:0.4em 0.7em;border-left:0.2em solid var(--highlightColor,#8D31B0);max-width:560px;}";
        document.head.appendChild(style);
    }

    // What the mod is doing right now, for the menu (and bug reports).
    function statusHtml() {
        var c = window.pc;
        if (!c || !c._tnVag) return "No character loaded.";
        var real = c._tnVag.length, k = standInIndex(c);
        var lines = [];
        lines.push("Real vaginas: " + real + ".");
        if (k < 0) {
            lines.push("Your ass is <b>not</b> standing in" + (real >= 3 ? " (three real vaginas, no slot left)." : real > 0 && !flagOn("TN_AV_EXTRA") ? " (\"Also with real vaginas\" is off)." : !flagOn("TN_AV") ? " (switched off)." : "."));
        } else {
            lines.push("Your ass is standing in as vagina #" + (k + 1) + (k > 0 ? " (after your real one" + (k > 1 ? "s" : "") + ")" : "") + ".");
            var preg = carrying(c, k) && slotUsed(c, k) ? k : (k === 0 ? [0, 1, 2].filter(function (i) { return slotUsed(c, i); })[0] : undefined);
            if (preg !== undefined) {
                var type = "";
                try { type = c.pregnancyData[preg].pregnancyType; } catch (err) {}
                lines.push("Carrying a pregnancy in it" + (type ? " (" + type + ")" : "") + ": it stays on until the birth.");
            }
            try { lines.push("Looseness " + c.ass.looseness() + ", wetness " + c.ass.wetness() + ", capacity " + Math.round(c.vaginalCapacity(k)) + "."); } catch (err) {}
        }
        return lines.join("<br>");
    }

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        if (window.registerModMenu.__tnAV) return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Anus as Vagina",
            author: "Techy-Nest",
            description: "Your ass stands in for a vagina when you have none, or joins your real ones.",
            supportsToggle: true,
            onEnabledChange: function () { cacheAt = 0; return true; },
            getHtml: function () {
                ensureStyle();
                if (!window.flags) return "Load a game first: these switches are saved in your save file.";
                var html = "Your gender, Appearance screen and transformatives always see your real body. A pregnancy carried in your ass keeps it on until birth. Save the game after you change these.";
                html += '<div class="tnAVStatus">' + statusHtml() + "</div>";
                SWITCHES.forEach(function (s) {
                    html += '<label class="tnAVCheck"><input type="checkbox" data-tn-av="' + s.flag + '"' + (flagOn(s.flag) ? " checked" : "") + "><span>" + s.label + "</span></label>"
                        + '<div class="tnAVNote">' + s.text + "</div>";
                });
                var cur = (F().TN_AV_WORD || "asshole");
                var custom = !WORDS.hasOwnProperty(cur);
                html += '<div class="tnAVRow"><b>Word for it:</b> <select data-tn-av-word="1">';
                WORD_CHOICES.forEach(function (w) { html += '<option value="' + w[0] + '"' + (!custom && cur === w[0] ? " selected" : "") + ">" + w[1] + "</option>"; });
                html += '<option value="custom"' + (custom ? " selected" : "") + ">Your own word...</option></select>"
                    + '<input type="text" maxlength="30" placeholder="your word" data-tn-av-custom="1" value="' + (custom ? String(cur).replace(/"/g, "&quot;") : "") + '"' + (custom ? "" : ' style="display:none"') + "></div>"
                    + '<div class="tnAVNote">Used by the text switch above. "Asshole" uses the game\'s own asshole words (pucker, backdoor...).</div>';
                var wet = wetMin();
                var MK = window.tnMenuKit;
                if (MK && typeof MK.choose === "function") {
                    MK.ensureStyle();
                    return html + MK.choose("wet", "<b>Natural lube</b>", [["0", "Off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], String(wet),
                        "Your ass is at least this wet while it stands in (0 dry \u2026 5 drooling), for scenes that check how wet you are. Off: its own wetness.");
                }
                html += '<div class="tnAVRow"><b>Natural lube:</b> ';
                for (var i = 0; i <= 5; i++) html += '<button type="button" data-mod-act="wet' + i + '"' + (i === wet ? ' disabled' : "") + ">" + (i === 0 ? "Off" : i) + "</button>";
                html += '</div><div class="tnAVNote">Your ass is at least this wet while it stands in (0 dry \u2026 5 drooling), for scenes that check how wet you are. Off: its own wetness.</div>';
                return html;
            },
            onBind: function (root, mod) {
                if (!root || !root.querySelectorAll) return;
                var MK = window.tnMenuKit;
                if (MK && typeof MK.bind === "function" && mod && mod.onAct) MK.bind(root, function (key, v) { if (key === "wet") mod.onAct("wet" + v); });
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
                var sel = root.querySelector("[data-tn-av-word]"), txt = root.querySelector("[data-tn-av-custom]");
                if (sel && txt) {
                    var stop = function (e) { e.stopPropagation(); };
                    ["keydown", "keyup", "keypress"].forEach(function (ev) { txt.addEventListener(ev, stop); });
                    sel.addEventListener("change", function () {
                        if (!window.flags) return;
                        if (sel.value === "custom") { txt.style.display = ""; txt.focus(); if (txt.value.trim()) window.flags.TN_AV_WORD = txt.value.trim(); return; }
                        txt.style.display = "none";
                        if (sel.value === "asshole") delete window.flags.TN_AV_WORD; else window.flags.TN_AV_WORD = sel.value;
                    });
                    txt.addEventListener("input", function () {
                        if (!window.flags) return;
                        var v = txt.value.replace(/[<>\[\]]/g, "").trim();
                        if (v) window.flags.TN_AV_WORD = v; else delete window.flags.TN_AV_WORD;
                    });
                }
            },
            onAct: function (act) {
                var f = F();
                if (!f) return false;
                var m = /^wet([0-5])$/.exec(String(act));
                if (m) { if (m[1] === "0") delete f.TN_AV_WET; else f.TN_AV_WET = Number(m[1]); return true; }
                return false;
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
