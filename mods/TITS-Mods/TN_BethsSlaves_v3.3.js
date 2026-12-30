/* TN Beth's Slaves for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   One of Steele's slaves works a Turn Tricks shift at Beth's Busty Broads beside them, and the
   shift pays double.

   The game: Turn Tricks pays Steele alone. A freelance shift keeps 50% of what Steele earns,
   a licensed one 80% (plus Kat's productive-whore bonus). Nothing else changes the pay.

   What this does (while the mod is on):
   - Once Steele owns a slave other than Reaha, the "How much are you putting on offer?" menu
     (freelance and licensed, women and femboys) gets a "Bring Slave" button. Press it and pick
     which slave works the floor with you, or Nobody. The pick stays for later shifts until you
     change it, and the button then shows the slave's name.
   - Slaves that count: the slyveren slavebreaker once she's aboard, the Blue Viper once Snake
     Collars has her aboard, Sera once she's your slave (the game's own test), L.D.C. and
     Vanika once they wear your collar and live aboard your ship (Zheng Shi Rematch; not while
     they're in the Foundry or living with Bizzy), and any other character the game or another
     mod marks as a slave. Reaha never counts, whatever her state. The Forgehound stays out
     (Nest's pick).
     A slave counts once they live aboard your ship as crew (Crew Party slot or not).
   - When the shift ends, a paragraph tells how the slave worked it and hands you their take,
     which matches yours, so the shift pays double: the same split, Kat's cut and Turning Tricks
     Bonus as the game gives you, times two. A shift where no one paid you stays at 0.
   Everything else about the shift (time, Jaded, counts toward your license) is the game's own.

   Turned off (Android switch, or the mod menu): no button, and shifts pay the game's amount.
   Safe to remove: the only thing it saves is flags.TN_BETHS_SLAVE (who you picked).

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnBethsSlaves && window.tnBethsSlaves.loaded) return;

    var MOD_ID = "TN_BethsSlaves";
    var NAME = "Beth's Slaves";
    var FLAG = "TN_BETHS_SLAVE";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [BethsSlaves] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[BethsSlaves] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
                window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function F() { return window.flags || {}; }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function pick(list) { return list[rnd(list.length)]; }
    function steeleTitle() { return P(function () { return pc.mf("master", "mistress"); }, "master"); }

    // ---------------------------------------------------------------------------
    // Who counts as a slave
    // ---------------------------------------------------------------------------
    function inParty(key) {
        return P(function () { return window.tnCrewParty.partyIds().indexOf(key) >= 0; }, false);
    }
    function slyvAboard() {
        return P(function () { return F().SLAVEBREAKER_CREW !== undefined && window.chars.SLYV.isCrew(); }, false);
    }
    function viperAboard() {
        var f = F();
        if (!(Number(f.TN_VIPER_COLLARED) === 1 && Number(f.TN_VIPER_BOUGHT) === 1 && Number(f.TN_VIPER_CREW) === 1)) return false;
        // The Blue Viper only lives aboard through Snake Collars; with that mod gone or off she isn't there.
        return P(function () {
            var sc = window.tnSnakeCollar;
            return !!sc && (typeof sc.on !== "function" || sc.on() !== false);
        }, false);
    }
    // L.D.C. and Vanika come from Zheng Shi Rematch: collared, and living aboard your ship (not in
    // the Foundry, not with Bizzy). That mod's own tests decide it, so its switch and its rules hold.
    function zr() { return P(function () { return window.tnZhengRematch || null; }, null); }
    function ldcAboard() {
        return P(function () {
            var p = zr() && zr().pets;
            return !!p && p.on() !== false && p.collared() === true && p.aboard() === true;
        }, false);
    }
    function vanikaAboard() {
        return P(function () {
            var v = zr() && zr().vanika;
            return !!v && v.on() !== false && v.collared() === true && v.aboard() === true;
        }, false);
    }
    function vanHasCock() { return P(function () { return zr().vanika.hasCock() !== false; }, true); }
    function vanShowing() {
        return P(function () { var vp = window.tnVanikaPups; return !!vp && vp.pregnant() === true && vp.progress() >= 0.33 && vp.told() === true; }, false);
    }
    function isSlaveChar(key) {
        return P(function () { var c = window.chars[key]; return !!c && typeof c.isSlave === "function" && c.isSlave() === true; }, false);
    }
    function charName(key) {
        return P(function () { var c = window.chars[key]; var s = String(c.short || key); return s.charAt(0).toUpperCase() + s.slice(1); }, key);
    }
    // Text for each slave: who (in a sentence), button name, and a few shift lines.
    var KNOWN = {
        SLYV: {
            button: "Slyveren Slave",
            who: "your slyveren slave",
            Who: "Your slyveren slave",
            here: slyvAboard
        },
        BLUEVIPER: {
            button: "Blue Viper",
            who: "the Blue Viper",
            Who: "The Blue Viper",
            here: viperAboard
        },
        SERA: {
            button: "Sera",
            who: "Sera",
            Who: "Sera",
            here: function () { return isSlaveChar("SERA"); }
        },
        LDC: {
            button: "L.D.C.",
            who: "L.D.C.",
            Who: "L.D.C.",
            he: "he",
            here: ldcAboard
        },
        VANIKA: {
            button: "Vanika",
            who: "Vanika",
            Who: "Vanika",
            he: "she",
            here: vanikaAboard
        }
    };
    var NEVER = { REAHA: true };

    // Every slave who's with Steele right now: [{ key, button, who, Who, party }]
    function slaves() {
        var out = [], seen = {};
        Object.keys(KNOWN).forEach(function (k) {
            var s = KNOWN[k];
            if (P(s.here, false)) { out.push({ key: k, button: s.button, who: s.who, Who: s.Who, he: s.he, party: inParty(k) }); seen[k] = true; }
        });
        P(function () {
            Object.keys(window.chars).forEach(function (k) {
                if (seen[k] || NEVER[k] || KNOWN[k]) return;
                if (!isSlaveChar(k)) return;
                var n = charName(k);
                out.push({ key: k, button: n, who: n, Who: n, party: inParty(k) });
            });
        });
        return out;
    }
    function current() {
        var key = F()[FLAG];
        if (!key) return null;
        var list = slaves();
        for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
        return null;
    }

    // ---------------------------------------------------------------------------
    // The Bring Slave button on the shift menu
    // ---------------------------------------------------------------------------
    var lastKind = "freelance";
    function freeSlot() {
        var b = P(function () { return window.ui.state.buttons; }, []) || [];
        for (var i = 5; i < 14; i++) if (!b[i]) return i;
        for (var j = 0; j < 14; j++) if (!b[j]) return j;
        return 13;
    }
    function snapshot() {
        return (P(function () { return window.ui.state.buttons; }, []) || []).map(function (b) {
            if (!b) return null;
            var c = {}; for (var k in b) if (Object.prototype.hasOwnProperty.call(b, k)) c[k] = b[k];
            return c;
        });
    }
    function restore(saved) {
        clearMenu();
        saved.forEach(function (b, i) {
            if (!b || b.__tnBethsSlave) return;
            var idx = typeof b.idx === "number" ? b.idx : i;
            if (b.disabled || typeof b.func !== "function") addDisabledButton(idx, b.title, b.ttH, b.ttB);
            else if (b.ttH !== undefined || b.ttB !== undefined) addButton(idx, b.title, b.func, b.ttH, b.ttB);
            else addButton(idx, b.title, b.func);
        });
    }
    function addOurButton(kind) {
        var list = slaves();
        if (!list.length) return false;
        var cur = current();
        var slot = freeSlot();
        var label = cur ? cur.button : "Bring Slave";
        var tip = cur
            ? cur.Who + " works this shift beside you, so it pays double. Press to pick someone else, or nobody."
            : "Have one of your slaves work the floor beside you. Their take matches yours, so the shift pays double.";
        addButton(slot, label, function () { openPicker(kind); }, "Bring Slave", tip);
        P(function () { var b = window.ui.state.buttons[slot]; if (b) b.__tnBethsSlave = true; });
        return true;
    }
    function openPicker(kind) {
        var saved = snapshot();
        var list = slaves();
        var cur = current();
        clearMenu();
        var i = 0;
        list.forEach(function (s) {
            if (i === 13) i++;
            var tip = s.Who + " works the floor beside you" + (s.party ? " (in your party)" : "") + ". Their take matches yours.";
            if (cur && cur.key === s.key) addDisabledButton(i++, s.button, s.button, s.Who + " is already working with you.");
            else addButton(i++, s.button, function () { choose(s.key, saved, kind); }, s.button, tip);
        });
        if (i === 13) i++;
        if (cur) addButton(i++, "Nobody", function () { choose(null, saved, kind); }, "Nobody", "Work the shift alone, at the game's normal pay.");
        addButton(14, "Back", function () { restore(saved); addOurButton(kind); }, "Back", "Back to the shift menu.");
    }
    function choose(key, saved, kind) {
        F()[FLAG] = key || undefined;
        if (!key) delete F()[FLAG];
        dbg("picked " + (key || "nobody"));
        restore(saved);
        addOurButton(kind);
    }
    function slaveMenu(kind) {
        lastKind = kind || lastKind;
        if (!modOn()) return false;
        return P(function () { return addOurButton(lastKind); }, false);
    }

    // ---------------------------------------------------------------------------
    // The pay
    // ---------------------------------------------------------------------------
    // What the slave does on this kind of shift (the game's shift types: hands, mouth, vagina, all, rooms).
    function actLine(s, type) {
        var she = s.he || P(function () { return window.chars[s.key].mf("he", "she"); }, "she");
        var her = she === "he" ? "his" : "her";
        if (type === "hands") return pick([
            "Like you, " + she + " sticks to handjobs, working one lap after another until " + her + " wrists ache as much as yours.",
            "You both keep it to your hands tonight, and " + she + " has a line of customers waiting the whole time."
        ]);
        if (type === "mouth") return pick([
            "Like you, " + she + " keeps to hands and mouth, and " + her + " lips are just as sore as yours by the end.",
            "Every time you look up from a client, " + she + " already has " + her + " mouth on the next one."
        ]);
        return pick([
            "Like you, " + she + " takes whatever the clients want, from the booths on the floor to the beds downstairs.",
            "You lose track of " + her + " between clients, but whenever you pass the booths, " + she + " is busy with someone new."
        ]);
    }
    function workLine(s, type) {
        var t = steeleTitle(), first;
        if (s.key === "SLYV") {
            var st = P(function () { return window.chars.SLYV.pcTitle(); }, "") || t;
            first = pick([
                s.Who + " works the floor beside you the whole shift, her black scales and glowing gold tattoos drawing eyes from every table. Between clients she murmurs that her " + st + " told her to make them happy.",
                s.Who + " stays within sight of you the whole shift, gliding from table to table. Whenever she catches your eye across the room, she drops her gaze like a good pet and goes right back to work."
            ]);
        } else if (s.key === "BLUEVIPER") {
            first = pick([
                s.Who + " draws a crowd the moment she slithers onto the floor; plenty of these spacers have never had a slyveren in their lap.",
                s.Who + " works the room in her collar, trailing her tail over shoulders and thighs, and glances back now and then to be sure you see how well she's doing."
            ]);
        } else if (s.key === "SERA") {
            first = pick([
                s.Who + " grumbles the whole way across the floor, but once a customer is in front of her, she doesn't slow down until the paying ends.",
                s.Who + " makes a show of rolling her eyes at you, then works the room like she owns it, and a few of her johns come back for seconds."
            ]);
        } else if (s.key === "LDC") {
            first = pick([
                "L.D.C. treats the floor like a stage, ears up and collar glowing blue, and tells every table his name stands for Large Dick Collider before they can ask. By the third client there's a line, and he winks at you over every shoulder like he planned it.",
                "L.D.C. grumbles about working for tips like some rookie, right up until the first client sees what's in his shorts. After that he's all grins, calling everyone babe and bouncing from booth to booth like the place is his."
            ]);
        } else if (s.key === "VANIKA") {
            var cock = vanHasCock(), belly = vanShowing();
            first = pick([
                "Vanika works the room like she's casing it, eyes on every exit and every wallet, " +
                    (cock ? "and the clients who find out about the horsecock under her shorts keep coming back for more." : "and she's smoother at it than she wants you to see, with her hips doing most of the talking.") +
                    " Each time she catches you watching, she mutters that it's the collar, not her.",
                "Vanika rolls her eyes when you tell her what the job is, then calls you boss in a voice that says she means rusher and walks onto the floor like she owns it. " +
                    (cock ? "Word about her cock gets around the room fast, and she doesn't run short of clients." : "The clients never see her stop working, and she never smiles where you can see it.")
            ]);
            if (belly) first += " Her round belly gets more attention than she likes, and she takes the extra tips anyway.";
        } else {
            first = s.Who + " works the floor beside you the whole shift.";
        }
        return first + " " + actLine(s, type);
    }
    function payText(s, type, kind, earned, total) {
        var text = "\n\n" + workLine(s, type);
        if (earned <= 0) {
            text += "\n\nBy the end of it, " + s.who + " has done no better than you have, and has nothing to hand over.";
            return text;
        }
        var hand = s.key === "SERA"
            ? " At the end of it, she slaps her credit chits into your palm with a scowl that doesn't quite hide how much she enjoyed herself."
            : s.key === "LDC"
            ? " At the end of it, L.D.C. starts to tuck a few chits into his shorts, then the collar warms at his throat and he hands over every one of them with a sheepish grin."
            : s.key === "VANIKA"
            ? " At the end of it, Vanika counts the credits twice, out of habit, and drops every one into your hand. <i>\u201cDon\u2019t get used to it,\u201d</i> she says, and her collar glows a little warmer as she says it."
            : " At the end of it, " + s.who + " brings every credit to you without keeping a single chit.";
        text += hand;
        text += kind === "licensed"
            ? " Kat books the work under your license, so it comes through at your rate."
            : " The mistress counts it as part of your shift and takes the house's half the same way.";
        text += "\n\n<b>With " + s.who + " working beside you, your pay doubles.</b>";
        return text;
    }
    function slavePay(amount, type, kind) {
        var base = Number(amount) || 0;
        if (!modOn()) return amount;
        var s = P(current, null);
        if (!s) return amount;
        var total = base > 0 ? base * 2 : base;
        P(function () { output(payText(s, type, kind, base, total)); });
        dbg("shift " + type + " (" + kind + ") with " + s.key + ": " + base + " -> " + total);
        return total;
    }

    // ---------------------------------------------------------------------------
    // Settings page
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var list = P(slaves, []);
        var cur = P(current, null);
        return "With a slave other than Reaha aboard your ship or in your party, Turn Tricks at Beth's Busty Broads gets a <b>Bring Slave</b> button. " +
            "The slave you pick works the shift beside you, and the shift pays double.\n\n" +
            "Slaves with you now: " + (list.length ? list.map(function (s) { return s.button; }).join(", ") : "none") + ".\n" +
            "Working your shifts: " + (cur ? cur.button : "nobody") + ".\n" +
            (cur ? '<button type="button" data-mod-act="clear">Work alone from now on</button>' : "");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A slave works your Beth's Busty Broads shift with you for double pay.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "clear" && window.flags) { delete window.flags[FLAG]; return true; }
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

    window.tnBethsSlaveMenu = slaveMenu;
    window.tnBethsSlavePay = slavePay;
    window.tnBethsSlaves = {
        loaded: true, slaves: slaves, current: current, menu: slaveMenu, pay: slavePay, picker: openPicker,
        _payText: payText, _choose: function (k) { if (k) F()[FLAG] = k; else delete F()[FLAG]; }
    };
    dbg("ready");
})();
