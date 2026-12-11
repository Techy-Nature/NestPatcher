/* TN Real Beaks for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   v3.3: works on a save you just loaded too (before, beaks still read as muzzles until a
   restart or a second load).
   Makes a beak a real beak, not a muzzle shaped like one.

   How the game handles beaks (0.9.168 and 0.9.169):
   - Every beak the game gives you (the avian face change, and our Phoenix/Thunderbird
     and Gryphonix mods) sets two face flags: MUZZLED and BEAK. So the game treats you
     as having a muzzle first and a beak second: scenes say "snout" and "muzzle", your
     appearance says it "is more like a muzzle in structure, retaining lips and teeth",
     and the transformation tells you it "doesn't feel like a beak at all".
   - [pc.lips] still describes lips ("pouty lips"), even though the game already locks
     lip size changes for beaks.

   What this mod changes (Neston's beak: hard tips, soft inner edges):
   - A beaked face no longer counts as a muzzle (hasMuzzle() is false while hasBeak()
     is true). Scenes that would say "snout"/"muzzle" use their normal face text
     (nose, face, mouth) instead, and the game's own beak lines still show.
   - [pc.lips] / [pc.lip] / [pc.lipsChaste] become the beak's soft inner edges
     ("supple beak edges", "ivory beak edges").
   - [pc.mouth] says "beak" most of the time ("hard-tipped beak").
   - Appearance: the upper and lower tips are hard, smooth keratin that close to a firm
     point; the inner edges stay soft and flexible; no teeth, only a tongue.
   - The transformation text says you got a real beak (TN_RealBeaks_v3.2.mod patches
     the game's line; Phoenix/Thunderbird asks this file for its line).
   - Nothing in your save changes. Turn the mod off and the game's muzzle-beak is back.
   - NPCs with a beak get the same treatment (switch: "NPC beaks too").

   Settings: Options > Android Mods / TN Mod Settings > "Real Beaks".
   Console: tnRealBeaks.status(), tnRealBeaks.set(true|false), tnRealBeaks.setNpc(true|false). */
(function () {
    "use strict";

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
    if (window.tnRealBeaks) return;

    var MOD_ID = "TN_RealBeaks";
    var STORE = "tn.realBeaks.v1";

    var settings = { on: true, npc: true };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (typeof saved.on === "boolean") settings.on = saved.on;
        if (typeof saved.npc === "boolean") settings.npc = saved.npc;
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        if (!settings.on) return false;
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function isPc(c) { try { return c === window.pc || (typeof c.isPlayer === "function" && c.isPlayer()); } catch (err) { return false; } }
    function appliesTo(c) { return modOn() && (settings.npc || isPc(c)); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    var W = { wraps: {}, orig: {} };

    // Does this creature have a beak (the game's own check, never our wrappers)?
    function beaked(c) {
        try { return !!(W.orig.hasBeak ? W.orig.hasBeak.call(c) : c.hasBeak()); } catch (err) { return false; }
    }
    function realBeak(c) { return !!c && appliesTo(c) && beaked(c); }

    // ---------------------------------------------------------------------------
    // Words
    // ---------------------------------------------------------------------------
    var SOFT = ["soft", "supple", "pliant", "flexible", "sensitive"];
    var EDGE = ["beak edge", "beak edge", "beak edge", "inner beak edge"];

    function beakColor(c) {
        var col = c && typeof c.lipColor === "string" ? c.lipColor : "";
        return col && col !== "peach" ? col : "";
    }

    // One soft edge of the beak (the game's [pc.lip]); lipsDescript pluralises it.
    function edgeDescript(c, full) {
        var adj = [];
        if (full || Math.random() < 0.5) adj.push(pick(SOFT));
        var col = beakColor(c);
        if (col && Math.random() < 0.25) adj.push(col);
        try {
            if (typeof c.hasLipstick === "function" && c.hasLipstick() && Math.random() < 0.25) adj.push(pick(["glossed", "painted"]));
        } catch (err) {}
        return (adj.length ? adj.join(", ") + " " : "") + pick(EDGE);
    }

    function fixMouth(c, text, full) {
        var t = String(text == null ? "" : text);
        if (/\bmaw$/.test(t)) t = t.replace(/\bmaw$/, "beak");
        else if (/\bmouth$/.test(t) && Math.random() < 0.6) t = t.replace(/\bmouth$/, "beak");
        t = t.replace(/\b(beaked|avian) beak$/, "hard-tipped beak");
        if (t === "beak" && (full || Math.random() < 0.3)) t = pick(["hard-tipped ", "hooked ", "keratin-tipped "]) + "beak";
        return t;
    }

    // Appearance text, added right after "a bird-like face, complete with an ivory beak".
    function faceText(c, you) {
        if (!realBeak(c)) return "";
        var their = you ? "your" : "[creature.hisHer]";
        return pick([
            ". Its upper and lower tips are hard, smooth keratin that close together into a firm point, while the inner edges stay soft and supple, flexible enough to purse and seal like lips. There are no teeth behind it, only " + their + " nimble tongue",
            ". The tips of both halves are hardened keratin, tough and smooth, meeting in a firm point, but the inner edges stay soft and pliant enough to press, purse and seal around whatever " + (you ? "you put" : "[creature.heShe] puts") + " to them. There are no teeth behind it, only " + their + " tongue"
        ]);
    }

    // Transformation line. kind "game": after "Your whole face flows forward..." /
    // "outer parts of your muzzle are being polished smooth". kind "phoenix": after
    // "...flow forward together into a single smooth, hooked shape."
    function tfText(kind) {
        if (!modOn()) return null;
        var tail = " Running your fingers along it, you find the upper and lower tips have hardened into smooth, solid keratin that closes to a firm point, while the inner edges stay soft and supple, flexible enough to purse and seal around anything you put to them. Your teeth are gone; your tongue rests snugly behind your new beak. <b>You now have a beak!</b>";
        if (kind === "phoenix") return " It hardens as it settles into a real beak." + tail;
        return " After all has settled down, you’re left with a beak - a real one." + tail;
    }

    // ---------------------------------------------------------------------------
    // Creature hooks (shared by Steele and every NPC)
    // ---------------------------------------------------------------------------
    function ownerOf(obj, name) {
        for (var p = Object.getPrototypeOf(obj); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            if (Object.prototype.hasOwnProperty.call(p, name)) return p;
        }
        return null;
    }
    function wrap(name, make) {
        if (W.wraps[name]) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        var owner = ownerOf(pc, name);
        if (!owner || typeof owner[name] !== "function") return false;
        var f = owner[name];
        if (f.__tnRealBeaks) { W.wraps[name] = true; return true; }
        var w = make(f);
        w.__tnRealBeaks = true;
        w.__tnOriginal = f;
        owner[name] = w;
        hookOwnCopies(owner, name, make, "__tnRealBeaks");
        W.orig[name] = f;
        W.wraps[name] = true;
        return true;
    }

    function hookCreature() {
        var ok = true;
        ok = wrap("hasBeak", function (f) { return function () { return f.apply(this, arguments); }; }) && ok;
        ok = wrap("hasMuzzle", function (f) {
            return function () {
                try { if (realBeak(this)) return false; } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("lipDescript", function (f) {
            return function (full) {
                try { if (realBeak(this)) return edgeDescript(this, !!full); } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("mouthDescript", function (f) {
            return function (full) {
                var r = f.apply(this, arguments);
                try { if (realBeak(this)) return fixMouth(this, r, !!full); } catch (err) {}
                return r;
            };
        }) && ok;
        return ok;
    }

    (function waitForGame(tries) {
        if (hookCreature()) return;
        if (tries < 600) setTimeout(function () { waitForGame(tries + 1); }, 500);
        else console.warn("[TN Real Beaks] some game hooks were not found:", JSON.stringify(W.wraps));
    })(0);

    // Called by TN_RealBeaks_v3.2.mod inside the game's appearance and TF code.
    window.tnRealBeakFace = function (c, you) { try { return faceText(c, !!you); } catch (err) { return ""; } };
    window.tnRealBeakTf = function (kind, original) { try { var t = tfText(kind); return t == null ? original : t; } catch (err) { return original; } };

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var pc = window.pc, has = false;
        try { has = !!pc && beaked(pc); } catch (err) {}
        var html = "Makes a beak a <b>real beak</b>, not a muzzle shaped like one: hard keratin tips on the upper and lower halves, soft, flexible inner edges, and no teeth.";
        html += "\n\nScenes stop calling your beak a snout or muzzle, [pc.lips] become your soft beak edges, and your appearance and the beak transformation describe a real beak. Your save is not changed.";
        html += "\n\n<b>Real beaks: " + (settings.on ? "On" : "Off") + "</b>";
        html += "\nNPC beaks too: " + (settings.npc ? "On" : "Off");
        html += "\nSteele has a beak right now: " + (has ? "yes" : "no") + ".";
        html += '<button type="button" data-mod-act="toggle">Real beaks: ' + (settings.on ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="npc">NPC beaks too: ' + (settings.npc ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Real Beaks",
            author: "TN",
            description: "A beak is a real beak: hard tips, soft inner edges, no teeth, and no more muzzle or snout text.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "toggle") { settings.on = !settings.on; save(); return true; }
                if (act === "npc") { settings.npc = !settings.npc; save(); return true; }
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

    window.tnRealBeaks = {
        status: function () {
            var pc = window.pc, has = false;
            try { has = !!pc && beaked(pc); } catch (err) {}
            return { on: settings.on, npc: settings.npc, active: modOn(), pcHasBeak: has, hooks: JSON.parse(JSON.stringify(W.wraps)) };
        },
        set: function (on) { settings.on = !!on; save(); return settings.on; },
        setNpc: function (on) { settings.npc = !!on; save(); return settings.npc; },
        tfText: tfText,
        _face: faceText,
        _mouth: fixMouth,
        _edge: edgeDescript
    };
})();
