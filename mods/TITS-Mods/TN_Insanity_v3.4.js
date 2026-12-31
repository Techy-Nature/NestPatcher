/* TN Insanity for Trials in Tainted Space (Modv3.4, checked against 0.9.169 and 0.9.170).
   Neston's insanity meter: losing fights, losing the Phoenix, nonconsensual pregnancies and a few
   story horrors push it up; Mitch's therapy on Canadia Station, real food, sex with aftercare and a
   long sleep, and a maternity stay with Briget bring it down. At 50 PTSD (flashbacks), at 70 the
   Dark PTSD Brain and depression (slower steps, sleep paralysis), at 85 OSDD-1b gaps, at 88 a
   headmate forms, at 95 DID (lost days when sleeping on the ship). Each new climb past 88 forms
   another headmate; the eleventh time is a bad end. Plurapack in Codex > Extras talks to them.

   Built on the PR 240 libraries: TN_Mind (meter), TN_Events (fights, sleep, wake screens,
   buttons, flying), TN_MenuKit (settings). TN_Insanity_v3.4.mod adds five hooks: Mitch's
   Coping button, Azra's captive scene, slower steps, the INS stat row, and the gabilani
   vacationers' hood ornament loss on Tarkus (+5 every time). Words live in TN_InsanityText_v3.4.js,
   headmate names in TN_InsanityNames_v3.4.js. State per save: flags.TN_INS (JSON) and
   flags.TN_INS_X10 (the meter in tenths). Device settings: localStorage tn.insanity.v1. */
(function () {
    "use strict";
    if (window.tnInsanity && window.tnInsanity.version) return;

    var MOD_ID = "tn_insanity", NAME = "Insanity & Plurapack", VERSION = "3.4";
    var LS = "tn.insanity.v1";
    var DARK_DEFAULT = "#9a9a9a";

    /* ---------- small helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (e) { return d; } }
    function F() { return window.flags; }
    function T() { return window.tnInsanityText || {}; }
    function dbg(m) { try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Insanity] " + m); } catch (e) {} }
    function modOn() { return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID); }
    function inGame() { return !!(window.flags && window.pc && P(function () { return pc.short; }, "")); }
    function pick(l) { return l && l.length ? l[Math.floor(Math.random() * l.length)] : ""; }
    function chance(p) { return Math.random() * 100 < p; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0) || 0; }
    function today() { return P(function () { return window.days; }, 0) || 0; }
    function fill(s, o) { return String(s || "").replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function fighting() { return P(function () { return !!(window.CombatManager && window.CombatManager.combatContainer); }, false) || P(function () { return window.inCombat(); }, false) === true; }
    function out(s) { if (s) P(function () { window.output(s); }); }
    function toMain() { P(function () { window.mainGameMenu(); }); }
    function screen(name) {
        P(function () { window.clearOutput(); });
        P(function () { window.author("Claude for Neston"); });
        if (name) P(function () { window.showName(name); });
    }

    /* ---------- device settings ---------- */
    var settings = { icon: true, loss: 2, voices: "normal", flash: "normal", lost: "normal", dark: DARK_DEFAULT, slow: true, naming: "callout", row: true };
    (function () { var s = P(function () { return JSON.parse(localStorage.getItem(LS) || "{}"); }, {}); for (var k in s) if (s.hasOwnProperty(k)) settings[k] = s[k]; })();
    function saveSettings() { P(function () { localStorage.setItem(LS, JSON.stringify(settings)); }); }
    function rate(kind) { var v = settings[kind]; return v === "off" ? 0 : v === "rare" ? 0.35 : 1; }

    /* ---------- per-save state ---------- */
    var cache = null, cacheRaw = null, cacheFlags = null;
    function S() {
        var f = F();
        if (!f) return null;
        var raw = f.TN_INS;
        if (cache && cacheFlags === f && cacheRaw === raw) return cache;
        var o = P(function () { return raw ? JSON.parse(raw) : {}; }, {}) || {};
        var d = { v: 1, armed: true, hm: [], revealed: false, skills: {}, sess: -1, log: [], losses: 0, came: 0,
            once: {}, seen: {}, base: null, lastFood: -1e9, care: -1, mat: 0, queue: [], headUntil: 0, frontReq: "",
            dirs: {}, front: null, snap: null, post: null, lastFlash: -1e9, lastVoice: -1e9, lastCrew: -1e9, did: null,
            daily: -1, cocon: {}, slept: null, badEnd: false, episodes: 0, test: {}, notes: "", asides: [] };
        for (var k in d) if (!(k in o)) o[k] = d[k];
        cache = o; cacheFlags = f; cacheRaw = raw;
        return o;
    }
    function save() { var f = F(); if (!f || !cache || cacheFlags !== f) return; cacheRaw = f.TN_INS = JSON.stringify(cache); }

    /* ---------- the meter (TN_Mind, in tenths) ---------- */
    var meterObj = null;
    function meter() {
        if (meterObj) return meterObj;
        if (window.tnMind && typeof window.tnMind.meter === "function") meterObj = window.tnMind.meter({ flag: "TN_INS_X10", min: 0, max: 1000 });
        else meterObj = {
            get: function () { return clamp(Number(P(function () { return F().TN_INS_X10; }, 0)) || 0, 0, 1000); },
            set: function (v) { var f = F(); if (f) f.TN_INS_X10 = clamp(Math.round(v), 0, 1000); },
            add: function (d) { this.set(this.get() + d); }
        };
        return meterObj;
    }
    function ins() { return meter().get() / 10; }
    function setIns(v, why) { var before = ins(); meter().set(Math.round(clamp(v, 0, 100) * 10)); after(before, ins(), why); }
    function add(points, why) {
        if (!inGame() || !modOn()) return 0;
        var s = S(); if (!s || s.badEnd) return 0;
        var before = ins();
        meter().add(Math.round(points * 10));
        after(before, ins(), why);
        dbg((points >= 0 ? "+" : "") + points + " (" + (why || "?") + ") = " + ins());
        return ins() - before;
    }
    function after(before, v, why) {
        var s = S(); if (!s) return;
        // Onset notes, once per climb (a threshold can show again after dropping 5 below it).
        [50, 70, 85, 95].forEach(function (t) {
            if (v < t - 5 && s.seen[t]) delete s.seen[t];
            if (v >= t && before < t && !s.seen[t]) { s.seen[t] = 1; queue("onset:" + t); }
        });
        if (v < 85) s.armed = true;
        if (v >= 88 && s.armed && !s.badEnd) { s.armed = false; formHeadmate(); }
        save();
        updateIcon();
    }
    function queue(key) { var s = S(); if (!s) return; if (s.queue.indexOf(key) < 0) s.queue.push(key); save(); }

    /* Short lines for the next room screen. Each keeps the game time it was added. A line still
       waiting after a day is dropped (TN_Events missing, so no room screen ever showed them), and a
       line already waiting isn't added twice, so old lines can't pile up and print all at once. */
    var ASIDE_TTL = 1440;
    function aside(txt) {
        var s = S(); if (!s || !txt) return;
        var t = now();
        if (!Array.isArray(s.asides)) s.asides = [];
        s.asides = s.asides.filter(function (a) { return a && typeof a.x === "string" && t - a.t <= ASIDE_TTL; });
        if (!s.asides.some(function (a) { return a.x === txt; })) s.asides.push({ t: t, x: txt });
        save();
    }
    function takeAsides() {
        var s = S(); if (!s) return "";
        var t = now(), txt = "";
        (Array.isArray(s.asides) ? s.asides : []).forEach(function (a) { if (a && typeof a.x === "string" && t - a.t <= ASIDE_TTL) txt += a.x; });
        // pendAside held lines before 3.5 with no time on them, so they can't be told apart from
        // week-old ones: drop them instead of showing them.
        if ((Array.isArray(s.asides) && s.asides.length) || "pendAside" in s) { s.asides = []; delete s.pendAside; save(); }
        return txt;
    }

    function personality() {
        if (P(function () { return pc.isAss(); }, false)) return "hard";
        if (P(function () { return pc.isMischievous(); }, false)) return "mischievous";
        return "kind";
    }

    /* ---------- trauma log (what flashbacks draw from) ---------- */
    function remember(kind, who) {
        var s = S(); if (!s) return;
        s.log.push({ k: kind, w: who || "", d: today() });
        if (s.log.length > 40) s.log.shift();
        save();
    }
    function enemyName() {
        return P(function () {
            var e = window.enemy || (window.CombatManager && window.CombatManager.getHostileActors && window.CombatManager.getHostileActors()[0]);
            if (!e) return "";
            var a = e.a || "", n = e.short || e.originalRace || "";
            return (a ? a : "") + n;
        }, "") || "";
    }

    /* ---------- crew ---------- */
    var ROSTER = ["ANNO", "DANE", "FERUZE", "OVERQUEEN", "PENNY", "TIKA", "ZEROPLUS", "SYRI", "SHEKKA", "PAIGE", "PAULETTE",
        "EITAN", "KIRO", "AMBER", "SLYV", "OLYMPIA", "SAM", "WULFE", "GIANNA", "KASE", "VARMINTPET", "RAMIS", "AZRA", "STEPH"];
    function crewName(id) {
        if (id === "OVERQUEEN") return "the Overqueen";
        if (id === "ZEROPLUS") return "Zero Plus";
        if (id === "SLYV") return "your slyveren";
        if (id === "VARMINTPET") return P(function () { return window.chars.VARMINTPET.short; }, "") || "your varmint";
        return P(function () { return window.chars[id].short; }, "") || cap(id.toLowerCase());
    }
    function onCrew(id) {
        if (id === "OVERQUEEN") return P(function () { return F().YSOLTE_CREWMEMBER === 1 && (typeof window.tnYsolteEnabled !== "function" || window.tnYsolteEnabled()); }, false);
        return P(function () { return !!window.chars[id].isCrew(); }, false);
    }
    function crewOnBoard() { return ROSTER.filter(function (id) { return id !== "SLYV" && onCrew(id); }); }
    function party() { return P(function () { return window.tnCrewParty.partyIds() || []; }, []) || []; }
    function inShip() { return P(function () { return window.InPCShipInterior(); }, false) === true; }
    function inNursery() { return P(function () { return window.InNursery(); }, false) === true; }
    function inPublic() { return P(function () { return window.InPublicSpace(); }, false) === true; }

    /* ---------- planets (what the Fly menu has unlocked) ---------- */
    var PLANETS = [
        { k: "tavros", n: "Tavros Station", r: "TAVROS HANGAR", fq: "KALAS.TAVROS.TAVROS HANGAR", ok: function () { return true; } },
        { k: "mhenga", n: "Mhen’ga", r: "SHIP HANGAR", fq: "ARA ARA.MHEN’GA.SHIP HANGAR", ok: function () { return true; } },
        { k: "tarkus", n: "Tarkus", r: "201", fq: "INGNAM.TARKUS.201", ok: function () { return P(function () { return window.tarkusCoordinatesUnlocked(); }, false) && F().TARKUS_DESTROYED !== 1; } },
        { k: "newtexas", n: "New Texas", r: "500", fq: "NYE.NEWTEXAS.500", ok: function () { return P(function () { return window.newTexasCoordinatesUnlocked(); }, false); } },
        { k: "myrellion", n: "Myrellion", r: "600", fq: "SINDATHU.MYRELLION.600", ok: function () { return P(function () { return window.myrellionCoordinatesUnlocked(); }, false) && F().KQ2_MYRELLION_STATE === undefined; } },
        { k: "uveto", n: "Uveto Station", r: "UVS F15", fq: "SIRETTA.UVETO STATION.UVS F15", ok: function () { return P(function () { return window.uvetoUnlocked(); }, false); } },
        { k: "canadia", n: "Canadia Station", r: "CANADA1", fq: "LIBERTERIA.CANADIA STATION.CANADA1", ok: function () { return P(function () { return window.canadiaUnlocked(); }, false); } },
        { k: "zhengshi", n: "Zheng Shi Station", r: "ZS L50", fq: "HERISIOD.ZHENG SHI STATION.ZS L50", ok: function () { return P(function () { return window.zhengCoordinatesUnlocked(); }, false); } },
        { k: "dhaal", n: "Dhaal", r: "DHAAL J3", fq: "UOND EPHINE.DHAAL: ARRIVALS.DHAAL J3", ok: function () { return P(function () { return window.dhaalCoordinatesUnlocked(); }, false); } },
        { k: "phaedra", n: "Phaedra", r: "PHAEDRA_J50", fq: "VYSNOVOK SYSTEM.PHAEDRA: THE WASTES.PHAEDRA_J50", ok: function () { return P(function () { return window.phaedraCoordinatesUnlocked(); }, false); } },
        { k: "gastigoth", n: "Gastigoth Station", r: "K16_DOCK", fq: "SKALANI.GASTIGOTH STATION.K16_DOCK", ok: function () { return P(function () { return window.gastigothCoordinatesUnlocked(); }, false); } }
    ];
    function shipRoom() { return P(function () { return window.getShipLocation(); }, "") || P(function () { return window.shipLocation; }, "") || ""; }
    function planetHere() {
        var r = String(shipRoom());
        for (var i = 0; i < PLANETS.length; i++) if (r === PLANETS[i].r || r === PLANETS[i].fq || r.slice(-PLANETS[i].r.length - 1) === "." + PLANETS[i].r) return PLANETS[i];
        return null;
    }
    function unlocked() { return PLANETS.filter(function (p) { return P(p.ok, false); }); }
    function planetByKey(k) { for (var i = 0; i < PLANETS.length; i++) if (PLANETS[i].k === k) return PLANETS[i]; return null; }

    /* ---------- headmates ---------- */
    var ROLES = ["Protector", "Coping Manager", "Happiness-Holder", "Fear-Holder", "Anger-Holder", "Void-Holder",
        "Depression-Holder", "Sexuanaut", "Avenger", "Dissonaut"];
    var ROLE_COLOR = { "Protector": "#c87533", "Coping Manager": "#7ed957", "Happiness-Holder": "#ffb020", "Fear-Holder": "#b28be8",
        "Anger-Holder": "#d03030", "Void-Holder": "#7d8fa3", "Depression-Holder": "#3d6fd6", "Sexuanaut": "#ff3fa4",
        "Avenger": "#2fbfa5", "Dissonaut": "#8fd8f0" };
    var PALETTE = [["#7ed957", "Pale green"], ["#2e9e3e", "Green"], ["#ff3fa4", "Bright pink"], ["#d1199a", "Fuchsia"],
        ["#ffd23f", "Yellow"], ["#ffb020", "Orange"], ["#7d8fa3", "Bluish grey"], ["#3d6fd6", "Blue"], ["#24408e", "Navy blue"],
        ["#d03030", "Red"], ["#8c1c2b", "Maroon"], ["#2fbfa5", "Teal"], ["#8fe3c8", "Seafoam green"], ["#b28be8", "Lavender"],
        ["#7a3fc0", "Purple"], ["#c87533", "Copper"], ["#8fd8f0", "Ice blue"], ["#f2f2f2", "White"]];
    var DARK_CHOICES = [["#9a9a9a", "Straight grey"], ["#6e6e6e", "Dark grey"], ["#000000", "Black"]];
    var FOODS = [["chocolate", "Anything chocolate"], ["cake", "Cake"], ["candy", "Candy"], ["jerky", "Jerky"], ["honey", "Honey"],
        ["fruit", "Fruit"], ["milk", "Milk"], ["pie", "Pie"], ["cookie", "Cookies"], ["tea", "Tea"], ["coffee", "Coffee"], ["soup", "Soup"]];
    var CLOTHES = [["leather", "leather"], ["silk", "silk"], ["latex", "latex"], ["jacket", "with a jacket"], ["dress", "like a dress"],
        ["coat", "with a coat"], ["uniform", "like a uniform"], ["bikini", "like a bikini"], ["suit", "like a suit"], ["armor", "armored"]];
    var PLACE_KEYS = ["mhenga", "tarkus", "newtexas", "myrellion", "uveto", "canadia", "zhengshi", "dhaal", "phaedra", "tavros"];

    function namesFor(sex) {
        var N = window.tnInsanityNames || {};
        var l = (sex === "m" ? N.male : N.female) || [];
        return l.length ? l : (sex === "m" ? ["Jasper", "Daan", "Lukas", "Eero"] : ["Hazel", "Fenna", "Lena", "Aino"]);
    }
    function usedNames() { var s = S(); return (s ? s.hm : []).map(function (h) { return h.name; }).filter(Boolean); }
    function freshName(sex) {
        var used = usedNames(), l = namesFor(sex).filter(function (n) { return used.indexOf(n) < 0; });
        return pick(l.length ? l : namesFor(sex));
    }
    function steeleSex() {
        var c = P(function () { return pc.hasCock(); }, false), v = P(function () { return pc.hasVagina(); }, false);
        if (c && !v) return "m";
        if (v && !c) return "f";
        return "";
    }
    function formHeadmate() {
        var s = S(); if (!s) return;
        if (s.hm.length >= 10) { s.badEnd = true; queue("badEnd"); save(); return; }
        var first = s.hm.length === 0;
        var sex;
        if (first) { var ss = steeleSex(); sex = ss === "m" ? "f" : ss === "f" ? "m" : (chance(50) ? "f" : "m"); }
        else sex = chance(50) ? "f" : "m";
        var usedRoles = s.hm.map(function (h) { return h.role; });
        var free = ROLES.filter(function (r) { return usedRoles.indexOf(r) < 0; });
        var role = first ? pick(["Protector", "Coping Manager"]) : pick(free.length ? free : ROLES);
        // Default ("callout"): only the first headmate's name is left to chance, since Steele meets them after they've
        // already fronted. Later ones Steele knows how to call out: ask their own name, or name them together.
        // "first": the first arrives named, Steele names every later one.
        var mode = settings.naming === "first" ? "first" : "callout";
        var named = mode === "first" ? first : (first ? chance(50) : false);
        var own = !first && mode === "callout" ? freshName(sex) : null;
        var trig3 = chance(50) ? { t: "place", v: pick(PLACE_KEYS) } : { t: "person", v: pick(crewOnBoard().length ? crewOnBoard() : ["ANNO", "PENNY", "KIRO", "SYRI"]) };
        var h = {
            id: "h" + (s.hm.length + 1) + "_" + Math.floor(Math.random() * 1e6),
            sex: sex, name: named ? freshName(sex) : null, came: named, sug: named ? [] : [freshName(sex), freshName(sex), freshName(sex)], own: own,
            role: role, color: ROLE_COLOR[role] || "#7ed957",
            fun: pick((T().fun || ["Stargazing from the viewport."])),
            food: pick(FOODS)[0], cloth: pick(CLOTHES)[0], third: trig3,
            known: { role: false, fun: false, trig: 0, name: named ? false : false },
            day: today()
        };
        s.hm.push(h);
        s.headUntil = now() + 300;
        P(function () { pc.createStatusEffect("Splitting Headache", 0, 0, 0, 0, false, "Icon_Confused", "A white-hot headache. Every step is excruciating and slow.", false, 300, 0xFF4444); });
        queue("formation");
        if (s.revealed) queue("newHeadmate");
        save();
    }
    function hmLabel(h) { return h.name || "Unnamed"; }
    function byRole(role) { var s = S(); return s ? s.hm.filter(function (h) { return h.role === role; })[0] || null : null; }

    /* ---------- inner voices ---------- */
    function md(text) { return String(text).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
    function voice(text, color, who) {
        if (!text) return "";
        return '<span style="color:' + (color || "#7ed957") + '">' + (who ? "<b>" + esc(who) + ":</b> " : "") + "|=<i>" + md(text) + "</i>=|</span>";
    }
    function darkVoice(text) { return voice(text, settings.dark || DARK_DEFAULT); }
    function hmSay(h, kind) {
        var s = S();
        if (!h || !s || !s.revealed) return "";
        var R = (T().roles || {})[h.role] || {};
        var l = pick(R[kind] || R.cocon || []);
        return l ? voice(l, h.color, h.name || null) : "";
    }
    function darkLine() {
        var s = S(), D = T().dark || {}, p = personality();
        var opts = ["common", p === "hard" ? "hard" : "soft"];
        var ph = F()["FALL OF THE PHOENIX STATUS"];
        if (ph === 1) opts.push("saendraSaved"); else if (ph === -1) opts.push("saendraLost");
        if (s.losses > 0) opts.push("rapes");
        if (s.came > 0) opts.push("came");
        opts.push("brothel");
        var k = pick(opts), txt;
        if (k === "brothel") {
            txt = darkVoice(D.brothel) + "\n\n" + ((D.brothelReply || {})[p] || "");
        } else if (k === "rapes" || k === "came") {
            txt = darkVoice(fill(pick(D[k]), { n: k === "came" ? s.came : s.losses }));
        } else txt = darkVoice(pick(D[k]));
        return txt;
    }
    function crewNotice() {
        var s = S(), t = now();
        if (t - s.lastCrew < 360) return "";
        var pty = party().filter(function (id) { return ROSTER.indexOf(id) >= 0; });
        var who = pty.length ? pick(pty) : (inShip() ? pick(crewOnBoard()) : "");
        var p = personality(), idx = p === "kind" ? 1 : p === "mischievous" ? 2 : 3;
        if (who) {
            s.lastCrew = t; save();
            var C = (T().crew || {})[who];
            var name = cap(crewName(who));
            if (!C) C = (T().crewGeneric || []).map(function (l) { return fill(l, { crew: name }); });
            return "\n\n" + C[0] + "\n\n" + pick((T().steeleAnswer || {})[p] || []) + "\n\n" + C[idx];
        }
        if (inPublic()) return "\n\n" + pick(T().publicLooks || []);
        return "";
    }

    /* ---------- status icon ---------- */
    // INSANITY beside TAINT in the left stat panel, paired like PHY | INT (the .mod hands over the Taint row).
    // In the condensed panel the two share a row; in the full-width panel INSANITY gets its own row under TAINT.
    var rowShown = null, rowTimer = null;
    window.tnInsanityRow = function (R, Bar, taintEl, condensed) {
        try {
            if (!settings.row || !modOn() || !inGame() || !R || !Bar) return taintEl;
            var v = ins(); rowShown = Math.round(v);
            var props = { key: "tnInsanity", statName: "INSANITY", statTitle: "Insanity", smallBar: true, highBad: true,
                barMinValue: 0, barMaxValue: 100, barValue: v, canToggleAltText: true };
            if (!condensed) return R.createElement(R.Fragment, null, taintEl, R.createElement(Bar, props));
            props.statName = "INS"; props.altName = "_";
            var left = taintEl && R.cloneElement && taintEl.props && taintEl.props.statName === "TAINT" ? R.cloneElement(taintEl, { altName: "_" }) : taintEl;
            return R.createElement("div", { className: "stats_condensed tnInsanityPair" },
                R.createElement("div", { className: "column" }, left),
                R.createElement("div", { className: "column" }, R.createElement(Bar, props)));
        } catch (e) { return taintEl; }
    };
    function refreshRow() {
        if (!settings.row || rowTimer) return;
        var v = P(function () { return Math.round(ins()); }, null);
        if (v === rowShown) return;
        rowShown = v;
        rowTimer = setTimeout(function () { rowTimer = null; P(function () { window.ui.render(); }); }, 0);
    }
    function updateIcon() {
        refreshRow();
        if (!inGame()) return;
        var v = Math.round(ins()), has = P(function () { return pc.hasStatusEffect("Insanity"); }, false);
        if (!settings.icon || !modOn() || v <= 0) { if (has) P(function () { pc.removeStatusEffect("Insanity"); }); return; }
        var tip = "Insanity: " + v + "/100." + (v >= 95 ? " Lost time is possible when you sleep on your ship." : v >= 85 ? " Gaps in memory." : v >= 70 ? " The Dark PTSD Brain, depression, sleep paralysis." : v >= 50 ? " Flashbacks." : " Holding together.");
        if (!has) P(function () { pc.createStatusEffect("Insanity", v, 0, 0, 0, false, "Icon_Paralysis", tip, false, 0, 0x8888AA); });
        else P(function () { var e = pc.getStatusEffect("Insanity"); e.value1 = v; e.tooltip = tip; e.minutesLeft = 0; });
    }

    /* ---------- gains ---------- */
    var EVENTS = { ziltraps: 1.5, zilFreed: 0.5, azraCaptive: 1.5, tarkus: 3, myrNuke: 3, hoodOrnament: 5 };
    // Events that count every time they happen (the rest count once per save).
    var REPEATS = { hoodOrnament: true };
    function event(key) {
        var s = S(); if (!s || !modOn()) return;
        if (!REPEATS[key]) {
            if (s.once[key]) return;
            s.once[key] = 1; save();
        }
        remember(key, "");
        add(EVENTS[key] || 0, key);
    }
    function pregSlots() {
        return P(function () {
            var r = [];
            (pc.pregnancyData || []).forEach(function (d, i) { if (d && d.pregnancyType) r.push(i + ":" + d.pregnancyType); });
            return r;
        }, []);
    }
    function baselines() {
        var s = S(); if (!s || s.base) return;
        s.base = { tarkus: F().TARKUS_DESTROYED === 1, nuke: F().KQ2_NUKE_EXPLODED === 1, zil: codexHas("Venus Ziltraps") };
        if (s.base.tarkus) s.once.tarkus = 1;
        if (s.base.nuke) s.once.myrNuke = 1;
        if (s.base.zil) s.once.ziltraps = 1;
        s.came0 = P(function () { return pc.timesCum; }, 0);
        save();
    }
    function codexHas(name) {
        return P(function () { return (window.game.gamestate.unlockedEntries || []).indexOf(name) >= 0; }, false);
    }

    /* ---------- combat ---------- */
    function onCombatStart(outFn) {
        if (!inGame() || !modOn()) return;
        var s = S(); if (!s) return;
        var who = enemyName();
        s.snap = { ph: F()["FALL OF THE PHOENIX STATUS"], preg: pregSlots(), cum: P(function () { return pc.timesCum; }, 0), who: who };
        s.front = null;
        var v = ins(), lines = [];
        if (v >= 50 && chance(15 * rate("flash")) && s.log.length) {
            var mem = pick(s.log.filter(function (e) { return e.w; })) || s.log[s.log.length - 1];
            lines.push("<i>" + fill(pick(T().flash.combat), { who: mem.w || "them" }) + "</i>");
            var d = byRole("Dissonaut"); if (d) lines.push(hmSay(d, "cocon"));
        }
        var fear = byRole("Fear-Holder"); if (fear && v >= 50 && chance(30)) lines.push(hmSay(fear, "cocon"));
        var av = byRole("Avenger");
        if (av && who && s.log.some(function (e) { return e.w && e.w.toLowerCase() === who.toLowerCase(); })) lines.push(hmSay(av, "cocon"));
        // A Protector may take the front.
        var pr = byRole("Protector");
        if (pr && v >= 50) {
            var pct = v >= 85 ? 30 : 15, cm = byRole("Coping Manager"), skills = s.skills.breath || s.skills.ground;
            if (cm) pct = skills ? pct / 2 : pct * 1.5;
            if (s.test.front) { pct = 100; delete s.test.front; }
            if (chance(pct)) {
                var rv = s.revealed;
                if (cm && skills && !s.test.noCope && chance(50)) {
                    lines.push((rv ? voice(T().protectorCoping, cm.color, cm.name) + " " : "") + T().protectorCopingOk);
                } else {
                    if (cm && !skills && rv) lines.push(voice(T().protectorDistract, cm.color, cm.name));
                    s.front = { id: pr.id, full: v >= 85 };
                    lines.push((v >= 85 ? T().protectorFull : T().protectorWatch) + (rv && pr.name ? " " + fill(T().protectorWho, { name: pr.name }) : ""));
                }
            }
        }
        save();
        lines = lines.filter(Boolean);
        if (lines.length && typeof outFn === "function") P(function () { outFn("\n\n" + lines.join("\n\n")); });
    }
    function onCombatLoss() {
        if (!inGame() || !modOn()) return;
        var s = S(); if (!s) return;
        var who = (s.snap && s.snap.who) || enemyName();
        var ph0 = s.snap ? s.snap.ph : undefined, ph1 = F()["FALL OF THE PHOENIX STATUS"];
        s.losses++;
        if (ph1 === -1 && ph0 !== -1) { remember("phoenix", "the pirates"); s.front = null; save(); add(5, "phoenix"); }
        else { remember("loss", who); s.front = null; save(); add(Number(settings.loss) || 2, "loss"); }
        s = S();
        s.post = { t: now(), preg: (s.snap && s.snap.preg) || pregSlots(), cum: (s.snap && s.snap.cum != null) ? s.snap.cum : P(function () { return pc.timesCum; }, 0), who: who };
        var ang = byRole("Anger-Holder"); if (ang) aside("\n\n" + hmSay(ang, "cocon"));
        save();
    }
    function onCombatWin() {
        if (!inGame() || !modOn()) return;
        var s = S(); if (!s) return;
        if (s.front) { queue("afterFight"); }
        var hap = byRole("Happiness-Holder"); if (hap && chance(30)) aside("\n\n" + hmSay(hap, "cocon"));
    }
    // While a Protector fronts, only the attack the Plurapack directions name stays open.
    var LOCK_CAPS = /^(sense|inventory|abilities|tease|special|fantasize|wait)$/i;
    function onButton(slot, caption, fn) {
        if (!modOn() || !inGame()) return null;
        if (caption === "Free Them" && typeof fn === "function" && !fn.__tnIns) {
            var w = function () { P(function () { event("zilFreed"); }); return fn.apply(this, arguments); };
            w.__tnIns = true;
            return { caption: caption, fn: w };
        }
        var s = S();
        if (!s || !s.front || !fighting()) return null;
        if (window.tnMind && typeof window.tnMind.safeToLock === "function" && !window.tnMind.safeToLock(slot, caption, fn)) return null;
        var src = P(function () { return String(fn); }, "");
        var dir = s.dirs[(planetHere() || {}).k] || s.dirs.any || "melee";
        var pr = s.hm.filter(function (h) { return h.id === s.front.id; })[0];
        var tip = { title: "Fronting", text: fill(T().protectorTip, { name: pr ? (pr.name || "Someone") : "Someone" }) };
        if (/MeleeAttack/.test(src)) return dir === "melee" ? null : tip;
        if (/RangedAttack/.test(src)) return dir === "ranged" ? null : tip;
        if (LOCK_CAPS.test(caption) && (slot >= 2 && slot <= 9 && slot !== 7)) return tip;
        return null;
    }

    /* ---------- the wake screen: queued scenes ---------- */
    var roomPass = false, pendingAside = "";
    function nextBtn(fn) { P(function () { window.clearMenu(); }); P(function () { window.addButton(0, "Next", fn || toMain); }); }
    function show(text, fn) { screen(); out(text); nextBtn(fn); }

    function sceneOnset(t) {
        var txt = (T().onset || {})[t] || "";
        if (!txt) return false;
        show(txt);
        return true;
    }
    function sceneFormation() {
        screen("HEADACHE");
        out(T().formation);
        P(function () { window.processTime(10); });
        nextBtn();
        return true;
    }
    function sceneFlash() {
        var s = S(), Fl = T().flash || {};
        var mem = s.log.length ? pick(s.log) : { k: "loss", w: "them" };
        var pool = Fl[mem.k] || Fl.loss;
        var txt = pick(Fl.intro) + "\n\n" + fill(pick(pool), { who: mem.w || "them" });
        var dis = byRole("Dissonaut") || byRole("Void-Holder");
        if (dis && s.revealed) txt += "\n\n" + hmSay(dis, "cocon");
        if (s.skills.ground || s.skills.breath) txt += "\n\n" + pick(Fl.grounded);
        else txt += "\n\n" + pick(Fl.out);
        show(txt);
        P(function () { window.processTime(s.skills.ground || s.skills.breath ? 5 : 12); });
        return true;
    }
    function sceneAfterFight() {
        var s = S(), pr = s.front ? s.hm.filter(function (h) { return h.id === s.front.id; })[0] : null;
        s.front = null; save();
        if (!pr) return false;
        var nm = S().revealed && pr.name ? pr.name : "whoever it is";
        screen();
        out(cap(fill(T().afterFight, { name: nm })));
        P(function () { window.clearMenu(); });
        P(function () { window.addButton(0, "Take Back", function () { show(cap(fill(T().takeBack, { name: nm })) + (S().revealed ? "\n\n" + voice(T().takeBackVoice, pr.color, pr.name) : "") + "\n\n" + T().takeBackEnd); }, "Take Back Control", "Take the front back yourself."); });
        P(function () {
            window.addButton(1, "Get Safe", function () {
                var tav = (planetHere() || {}).k === "tavros" && !inShip();
                var where = tav ? "your bedroom in the Steele Tech nursery" : "your bedroom on the ship";
                P(function () { window.processTime(30); });
                if (tav && P(function () { window.skipToRoom("NURSERYG4"); return true; }, false)) {}
                else P(function () { window.enterPCShip(); });
                show(cap(fill(T().letSafe, { name: nm, where: where })));
            }, "Let " + (S().revealed && pr.name ? pr.name : "Them") + " Get You Safe", cap(nm) + " takes you somewhere safe: your ship’s bedroom, or the nursery bedroom on Tavros.");
        });
        return true;
    }
    function sceneReveal() {
        var s = S(), h = s.hm[0];
        s.revealed = true; save();
        show(fill(T().reveal, { name: h ? (h.name || "?") : "?" }));
        return true;
    }
    function sceneNewHeadmate() {
        show("Your Plurapack app chimes softly. There’s a new badge in it, one you didn’t put there.");
        return true;
    }

    /* ---------- paralysis and lost time (after sleep) ---------- */
    function sceneParalysis() {
        var s = S(), Tx = T();
        var dep = byRole("Depression-Holder");
        var head = Tx.paraStart + "\n\n" + darkLine() + (dep ? "\n\n" + hmSay(dep, "cocon") : "");
        if (!(s.skills.breath && s.skills.visual)) {
            show(head + "\n\n" + Tx.paraNoSkills);
            P(function () { window.processTime(60); });
            return true;
        }
        var mins = 0;
        function paraStep(text) {
            screen(); out(text);
            P(function () { window.clearMenu(); });
            if (mins >= 30) { out("\n\n" + Tx.paraFree); nextBtn(); return; }
            P(function () { window.addButton(0, "Breathe", function () { mins += 10; P(function () { window.processTime(10); }); paraStep(Tx.paraBreath); }, "Breathe", "In for five, hold for five, out for seven. Ten minutes."); });
            P(function () { window.addButton(1, "Happy Place", function () { mins += 10; P(function () { window.processTime(10); }); paraStep(Tx.paraVisual); }, "Happy Place", "Go to the place you built with Mitch. Ten minutes."); });
            if (mins >= 10) P(function () {
                window.addButton(2, "Try to Move", function () {
                    if (mins >= 20 && (mins >= 30 || chance(60))) {
                        P(function () { window.processTime(7); });
                        show(Tx.paraTryShake);
                    } else { paraStep(Tx.paraTryFail); }
                }, "Try to Move", "See if your body answers yet.");
            });
        }
        paraStep(head + "\n\nYou remember what Mitch taught you.");
        return true;
    }
    function lostEpisode() {
        var s = S(), Tx = T();
        if (!s.hm.length) return false;
        var days = 1 + Math.floor(Math.random() * 5);
        var h = pick(s.hm);
        var here = planetHere();
        var stayPct = here && (here.k === "tavros" || here.k === "dhaal") ? 70 : 25;
        var dest = null, requested = false;
        if (s.frontReq) { dest = planetByKey(s.frontReq); requested = !!dest && P(dest.ok, false) && (!here || dest.k !== here.k); if (!requested) dest = null; s.frontReq = ""; }
        if (!dest && !chance(stayPct)) {
            var opts = unlocked().filter(function (p) { return !here || p.k !== here.k; });
            dest = pick(opts) || null;
        }
        s.episodes++;
        s.did = { days: days, id: h.id, day: today(), moved: dest ? dest.k : "" };
        save();
        P(function () { window.processTime(days * 1440 - 30); });
        var moved = false;
        if (dest) moved = P(function () { window.skipShipToRoom(dest.fq); return true; }, false);
        var txt = fill(Tx.lostWake, { n: days });
        txt += "\n\n" + (moved ? fill(Tx.lostMoved, { where: dest.n }) + (requested ? " " + Tx.lostRequested : "") : Tx.lostStay);
        var crew = crewOnBoard();
        txt += "\n\n" + (crew.length ? Tx.lostAsk : Tx.lostNoCrew);
        screen(); out(txt);
        P(function () { window.clearMenu(); });
        var cont = function () { if (!S().revealed) sceneReveal(); else toMain(); };
        if (crew.length) P(function () { window.addButton(0, "Ask Crew", function () { askCrew(cont); }, "Ask the Crew", "Ask your crew what happened while you were gone."); });
        P(function () { window.addButton(crew.length ? 1 : 0, "Next", cont); });
        return true;
    }
    function askCrew(cont) {
        var s = S(), Tx = T(), d = s.did || {};
        var h = s.hm.filter(function (x) { return x.id === d.id; })[0] || s.hm[0];
        var named = !!(h && h.name);
        var lines = crewOnBoard().map(function (id) {
            var L = (Tx.did || {})[id], nm = cap(crewName(id));
            var l = L ? L[named ? 0 : 1] : (Tx.didGeneric || [])[named ? 0 : 1];
            return fill(l, { name: h ? h.name : "", n: d.days || 1, crew: nm });
        });
        screen(); out(lines.join("\n\n"));
        nextBtn(cont);
    }

    /* ---------- wake listener: checks, then any queued scene ---------- */
    function checks() {
        var s = S(); if (!s) return;
        baselines();
        var t = now();
        // After a loss: a new pregnancy you didn't agree to, and whether you came.
        if (s.post) {
            var nowPreg = pregSlots(), was = s.post.preg || [];
            if (nowPreg.some(function (x) { return was.indexOf(x) < 0; })) { remember("noconPreg", s.post.who); s.post.preg = nowPreg; save(); add(1.5, "noconPreg"); s = S(); }
            var c = P(function () { return pc.timesCum; }, 0);
            if (c > s.post.cum) { s.came++; s.post.cum = c; }
            if (t - s.post.t > 240) s.post = null;
            save();
        }
        // Story horrors (once each, only when they happen after install).
        if (!s.once.tarkus && F().TARKUS_DESTROYED === 1) event("tarkus");
        if (!s.once.myrNuke && F().KQ2_NUKE_EXPLODED === 1) event("myrNuke");
        if (!s.once.ziltraps && codexHas("Venus Ziltraps")) event("ziltraps");
        s = S();
        // Sexuanaut: an orgasm since the last look.
        var tc = P(function () { return pc.timesCum; }, 0);
        if (s.lastCum != null && tc > s.lastCum) { var sx = byRole("Sexuanaut"); if (sx && chance(40)) aside("\n\n" + hmSay(sx, "cocon")); }
        s.lastCum = tc;
        // Once a day: clothes and people that bring a headmate close.
        if (s.daily !== today() && s.revealed) {
            s.daily = today();
            var worn = P(function () { return [pc.armor, pc.upperUndergarment, pc.lowerUndergarment].map(function (i) { return String((i && (i.longName || i.shortName)) || "").toLowerCase(); }).join(" "); }, "");
            var pty = party();
            s.hm.forEach(function (h) {
                if (h.cloth && worn.indexOf(h.cloth) >= 0 && chance(50)) coconAside(h);
                else if (h.third.t === "person" && (pty.indexOf(h.third.v) >= 0 || (inShip() && onCrew(h.third.v))) && chance(40)) coconAside(h);
            });
        }
        save();
    }
    function coconAside(h) {
        aside("\n\n<i>" + fill(T().cocon, { name: h.name || "someone" }) + "</i> " + hmSay(h, "cocon"));
    }
    function onWakeEarly() {
        if (!inGame() || !modOn()) return false;
        var s = S(); if (!s) return false;
        checks(); s = S();
        // The bad end goes ahead of anything else still waiting.
        if (s.queue.indexOf("badEnd") >= 0) { s.queue = []; s.slept = null; save(); badEnd(); return true; }
        // Just slept: lost time, paralysis, or a heavy start.
        if (s.slept) {
            var sl = s.slept; s.slept = null; save();
            var v = ins();
            if (v >= 95 && sl.ship && !sl.nursery && s.hm.length && (s.test.lost || chance(35 * rate("lost")))) { delete s.test.lost; save(); if (lostEpisode()) return true; }
            if (v >= 70 && (s.test.para || chance(100 / 6))) { delete s.test.para; save(); return sceneParalysis(); }
            if (v >= 70) { P(function () { window.processTime(15); }); aside("\n\n<i>" + T().bedHeavy + "</i>"); }
        }
        // Queued scenes, one per screen.
        while (s.queue.length) {
            var k = s.queue.shift(); save();
            var took = false;
            if (k === "badEnd") { badEnd(); return true; }
            if (k.indexOf("onset:") === 0) took = sceneOnset(k.slice(6));
            else if (k === "formation") took = sceneFormation();
            else if (k === "flash") took = sceneFlash();
            else if (k === "afterFight") took = sceneAfterFight();
            else if (k === "newHeadmate") took = sceneNewHeadmate();
            if (took) return true;
        }
        return false;
    }
    function onWakeLate() { roomPass = true; return false; }

    /* ---------- steps (the .mod calls this before each move's processTime) ---------- */
    function step(w) {
        if (!inGame() || !modOn() || fighting()) return 0;
        var s = S(); if (!s || s.badEnd) return 0;
        var v = ins(), extra = 0, t = now();
        if (settings.slow && v >= 70) extra += 4 + (chance(50) ? 1 : 0);
        if (t < s.headUntil) { extra += 10; if (chance(25)) pendingAside += "\n\n<i>" + pick(T().headacheStep) + "</i>"; }
        if (v >= 50 && t - s.lastFlash > 120 && chance(3 * rate("flash")) && s.log.length) { s.lastFlash = t; queue("flash"); }
        else if (v >= 70 && t - s.lastVoice > 60 && chance((s.hm.length ? 3 : 6) * rate("voices"))) {
            s.lastVoice = t;
            pendingAside += "\n\n" + darkLine() + "\n\n<i>" + pick((T().dark || {}).aloud) + "</i>" + crewNotice();
        } else if (s.revealed && s.hm.length && chance(2)) {
            var h = pick(s.hm); pendingAside += "\n\n" + hmSay(h, "cocon");
        }
        save();
        return extra;
    }

    /* ---------- recovery ---------- */
    function onSleep() {
        if (!inGame() || !modOn()) return;
        var s = S(); if (!s) return;
        s.slept = { ship: inShip(), nursery: inNursery(), t: now() };
        var since = P(function () { return pc.minutesSinceCum; }, 9999);
        var lossRecent = s.post && now() - s.post.t < 240;
        if (since < 240 && !lossRecent && s.care !== today()) {
            s.care = today(); save();
            add(-2, "sleepCare");
            aside("\n\n<i>" + T().sleepCare + "</i>");
        }
        save();
    }
    function onFood(item) {
        if (!inGame() || !modOn()) return;
        var s = S(); if (!s) return;
        var t = now(), well = P(function () { return pc.hasStatusEffect("Well Fed"); }, false), d = 0;
        if (!well) {
            d = -4;
            P(function () { pc.createStatusEffect("Well Fed", 0, 0, 0, 0, false, "Icon_Water_Drop", "You’ve eaten real food recently. Eating again after twelve hours still helps a little.", false, 1440, 0x88CC88); });
        } else if (t - s.lastFood >= 720) d = -1;
        if (d) s.lastFood = t; // a snack inside the twelve hours doesn't restart the clock
        save();
        if (d) { add(d, "food"); aside("\n\n<i>" + (d === -4 ? T().food : T().foodSmall) + "</i>"); s = S(); }
        var name = String(P(function () { return item.longName || item.shortName; }, "") || "").toLowerCase();
        if (s.revealed) s.hm.forEach(function (h) { if (h.food && name.indexOf(h.food) >= 0) coconAside(h); });
        save();
    }
    function onTime(m) {
        if (!inGame() || !modOn()) return;
        if (F().NURSERY_MATERNITY_WAIT_ACTIVE === 1 && inNursery()) {
            var s = S(); s.mat += m;
            if (s.mat >= 20160) { s.mat = 0; save(); setIns(ins() / 2, "maternity"); aside("\n\n<i>" + T().maternity + "</i>"); }
            else save();
        }
    }
    function onFly() {
        if (!inGame() || !modOn()) return;
        var s = S(), p = planetHere(); if (!s || !p || !s.revealed) return;
        s.hm.forEach(function (h) { if (h.third.t === "place" && h.third.v === p.k && chance(60)) coconAside(h); });
        save();
    }

    /* ---------- Mitch ---------- */
    var SESS = [
        ["intake", "Vent", -5, function (s) { return true; }],
        ["breath", "Breathing", -4, function (s) { return s.skills.intake; }],
        ["ground", "Grounding", -4, function (s) { return s.skills.intake; }],
        ["visual", "Visualize", -4, function (s) { return s.skills.intake; }],
        ["cbt", "CBT", -6, function (s) { return s.skills.intake; }],
        ["dbt", "DBT", -8, function (s) { return s.skills.breath && s.skills.ground && s.skills.visual && s.skills.cbt && ins() >= 50; }],
        ["check", "Check In", -3, function (s) { return s.skills.breath && s.skills.ground && s.skills.visual && s.skills.cbt; }],
        ["plural", "Plural Talk", -3, function (s) { return s.revealed; }]
    ];
    function mitchButton(slot, back) {
        if (!inGame() || !modOn()) return false;
        P(function () { window.addButton(slot, "Coping", function () { mitchMenu(back); }, "Coping", T().mitch ? T().mitch.tip : "Talk with Mitch."); });
        return true;
    }
    function mitchMenu(back) {
        var s = S(), M = T().mitch || {};
        screen(); P(function () { window.showName("\nMITCH"); });
        P(function () { window.clearMenu(); });
        if (s.sess === today()) { out(M.busy); P(function () { window.addButton(14, "Back", back || toMain); }); return; }
        out(M.menu + (ins() > 0 ? "\n\n<i>(Insanity: " + Math.round(ins()) + ")</i>" : ""));
        var i = 0;
        SESS.forEach(function (x) {
            var key = x[0], can = x[3](s), learned = !!s.skills[key] && key !== "check" && key !== "plural";
            if (key === "dbt" && !can && s.skills.cbt && !s.skills.dbt) { P(function () { window.addDisabledButton(i++, "DBT", "DBT", M.dbtLocked); }); return; }
            if (!can) return;
            var amt = learned ? -2 : x[2];
            var tip = learned ? "Practise it again with Mitch." : "Work on this with Mitch.";
            P(function () { window.addButton(i++, x[1], function () { session(key, amt, back); }, x[1], tip); });
        });
        P(function () { window.addButton(14, "Back", back || toMain); });
    }
    function session(key, amt, back) {
        var s = S(), M = T().mitch || {};
        var txt = key === "check" ? pick(M.check) : (s.skills[key] && key !== "plural" ? pick(M.check) : M[key]);
        s.skills[key] = 1; s.sess = today(); save();
        add(amt, "mitch:" + key);
        P(function () { window.processTime(60); });
        screen(); P(function () { window.showName("\nMITCH"); });
        out(txt + "\n\n" + M.after);
        P(function () { window.clearMenu(); });
        P(function () { window.addButton(0, "Next", back || toMain); });
    }

    /* ---------- bad end ---------- */
    function badEnd() {
        var s = S(), Tx = T();
        s.badEnd = true; save();
        var crew = crewOnBoard();
        var initiator = crew.length ? cap(crewName(pick(crew))) : "Briget";
        var vars = {
            initiator: initiator,
            crewLeave: crew.length ? Tx.badEndCrew : Tx.badEndNoCrew,
            lovers: crew.length ? Tx.badEndLovers : "",
            box: s.skills.breath ? Tx.badEndBox : Tx.badEndNoBox
        };
        var pages = (Tx.badEnd || ["It ends here."]).map(function (p) { return function () { return fill(p, vars); }; });
        if (window.tnMind && typeof window.tnMind.takeover === "function") {
            window.tnMind.takeover({ pages: pages, n: 0, pc: window.pc, before: function () { P(function () { window.showName("BAD\nEND"); }); } });
        } else {
            var n = 0;
            (function page() { screen("BAD\nEND"); out(pages[n]()); P(function () { window.clearMenu(); }); if (++n < pages.length) P(function () { window.addButton(0, "Next", page); }); else P(function () { window.badEnd("GAME OVER"); }); })();
        }
    }

    /* ---------- Plurapack (Codex > Extras) ---------- */
    var ICON = {
        "Coping Manager": '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
        "Depression-Holder": '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z"/>',
        "Sexuanaut": '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
        "Void-Holder": '<ellipse cx="12" cy="15" rx="9" ry="4" opacity=".45"/><ellipse cx="12" cy="15" rx="6" ry="2.6" fill="#111"/><path d="M3 15c2-1 4-1.5 9-1.5S19 14 21 15" fill="none" stroke="currentColor" stroke-width="1"/>',
        "Happiness-Holder": '<circle cx="12" cy="12" r="10"/><circle cx="8.5" cy="9.5" r="1.4" fill="#111"/><circle cx="15.5" cy="9.5" r="1.4" fill="#111"/><path d="M7 14c1.5 3 8.5 3 10 0" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/>',
        "Anger-Holder": '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 9c3 0 5-2 5-5"/><path d="M15 4c0 3 2 5 5 5"/><path d="M20 15c-3 0-5 2-5 5"/><path d="M9 20c0-3-2-5-5-5"/></g>',
        "Avenger": '<rect x="3" y="3" width="18" height="8" rx="1.5"/><rect x="10.5" y="11" width="3" height="9"/><rect x="9.5" y="19.5" width="5" height="2.5" rx="1"/>',
        "Protector": '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
        "Dissonaut": '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="3"/>'
    };
    function logo(h) {
        if (h.role === "Fear-Holder") return '<span style="font-size:18px;filter:drop-shadow(0 0 2px ' + h.color + ')">💨</span>';
        return '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:middle;color:' + h.color + '" fill="' + h.color + '">' + (ICON[h.role] || ICON["Coping Manager"]) + "</svg>";
    }
    var ppBack = null;
    function plurapack(back) {
        if (back) ppBack = back;
        var s = S();
        screen(); P(function () { window.showName("\nPLURAPACK"); });
        var L = ["<b>Plurapack</b>"];
        if (!s.hm.length) L.push("No one here yet. That’s okay.");
        s.hm.forEach(function (h, i) {
            var parts = [logo(h), ' <b style="color:' + h.color + '">' + esc(hmLabel(h)) + "</b>"];
            if (h.known.role) parts.push(" · " + h.role);
            if (h.known.fun) parts.push(" · Fun: " + esc(h.fun));
            L.push(parts.join(""));
            var tr = ["Front: sleep on the ship"];
            if (h.known.trig >= 1) tr.push("Food: " + foodLabel(h.food));
            if (h.known.trig >= 2) tr.push("Clothing: " + h.cloth);
            if (h.known.trig >= 3) tr.push((h.third.t === "place" ? "Place: " + ((planetByKey(h.third.v) || {}).n || h.third.v) : "Person: " + cap(crewName(h.third.v))));
            L.push('<span style="opacity:.8;font-size:90%">Triggers: ' + tr.join(" · ") + "</span>");
        });
        if (s.frontReq) L.push("\n<i>Front request: next time someone fronts, go to " + ((planetByKey(s.frontReq) || {}).n || s.frontReq) + ".</i>");
        out(L.join("\n"));
        P(function () { window.clearMenu(); });
        var b = 0;
        P(function () { window.addButton(b++, "Anyone?", anyoneThere, "Anyone There?", "Send a message asking if anyone is there."); });
        s.hm.forEach(function (h) { if (b < 10) P(function () { window.addButton(b++, hmLabel(h).slice(0, 12), function () { talkTo(h.id); }, "Talk to " + hmLabel(h), "Leave a message for them and see who answers."); }); });
        P(function () { window.addButton(10, "Front Req.", frontReq, "Request Next Front", "Ask whoever fronts next to take the ship somewhere you choose."); });
        P(function () { window.addButton(11, "Directions", directions, "Fight Directions", "What a Protector should do in a fight, per planet."); });
        P(function () { window.addButton(14, "Back", ppBack || function () { window.showCodexExtra(); }); });
    }
    function foodLabel(k) { for (var i = 0; i < FOODS.length; i++) if (FOODS[i][0] === k) return FOODS[i][1]; return k; }
    function anyoneThere() {
        var s = S(), A = T().anyoneThere || {};
        screen();
        var h = s.hm.length && chance(70) ? pick(s.hm) : null;
        out("<i>Anyone there?</i>\n\n" + (h ? voice(pick(A.reply), h.color, h.name) : pick(A.silence)));
        P(function () { window.processTime(5); });
        nextBtn(function () { plurapack(); });
    }
    function talkTo(id) {
        var s = S(), h = s.hm.filter(function (x) { return x.id === id; })[0]; if (!h) return plurapack();
        screen();
        var R = (T().roles || {})[h.role] || {};
        out(logo(h) + " " + voice(pick(R.talk), h.color, h.name));
        P(function () { window.clearMenu(); });
        P(function () { window.addButton(0, "Name?", function () { askName(h); }, "Ask Their Name", "Ask what they’d like to be called."); });
        P(function () { window.addButton(1, "Role?", function () { h.known.role = true; save(); say(h, T().roleIntro, "I’m our " + h.role + ". " + (R.blurb || "")); }, "Ask Their Role", "Ask what they do for the system."); });
        P(function () { window.addButton(2, "Fun?", function () { h.known.fun = true; save(); say(h, T().funIntro, h.fun); }, "Ask About Fun", "Ask what they like to do for fun."); });
        P(function () { window.addButton(3, "Triggers?", function () { askTrigger(h); }, "Ask About Triggers", "Ask what brings them closer to the front."); });
        P(function () { window.addButton(14, "Back", function () { plurapack(); }); });
    }
    function say(h, q, a) {
        screen();
        out("<i>" + q + "</i>\n\n" + voice(a, h.color, h.name));
        P(function () { window.processTime(5); });
        nextBtn(function () { talkTo(h.id); });
    }
    function askTrigger(h) {
        var Tx = T(), k = h.known.trig || 0, ans;
        if (k === 0) ans = Tx.triggerSleep + " " + fill(Tx.triggerFood, { it: foodLabel(h.food) });
        else if (k === 1) ans = fill(Tx.triggerClothing, { it: h.cloth });
        else if (k === 2) ans = h.third.t === "place" ? fill(Tx.triggerPlace, { it: (planetByKey(h.third.v) || {}).n || h.third.v }) : fill(Tx.triggerPerson, { it: cap(crewName(h.third.v)) });
        else ans = Tx.triggerDone;
        h.known.trig = Math.min(3, k + 1); save();
        say(h, Tx.triggerIntro, ans);
    }
    function askName(h) {
        var Tx = T();
        screen();
        if (h.name) { h.known.name = true; save(); out("<i>What’s your name?</i>\n\n" + voice(fill(Tx.nameHave, { name: h.name }), h.color, h.name)); nextBtn(function () { talkTo(h.id); }); return; }
        if (h.own) out("<i>What’s your name?</i>\n\n" + (Tx.nameCallOut || Tx.nameNone) + voice(Tx.nameCallOutVoice || Tx.nameNoneVoice, h.color));
        else out("<i>What’s your name?</i>\n\n" + Tx.nameNone + voice(Tx.nameNoneVoice, h.color));
        P(function () { window.clearMenu(); });
        (h.sug || []).slice(0, 3).forEach(function (n, i) {
            P(function () { window.addButton(i, n, function () { h.name = n; h.known.name = true; save(); screen(); out(voice(fill(Tx.nameChosen, { name: n }), h.color, n)); nextBtn(function () { talkTo(h.id); }); }, n, "Suggest the name " + n + "."); });
        });
        P(function () { window.addButton(3, "Others", function () { h.sug = [freshName(h.sex), freshName(h.sex), freshName(h.sex)]; save(); askName(h); }, "Other Names", "Think of some other names together."); });
        P(function () { window.addButton(4, "Wait", function () { screen(); out(voice(Tx.nameWait, h.color)); nextBtn(function () { talkTo(h.id); }); }, "Wait", "No rush."); });
        if (h.own) P(function () { window.addButton(5, "Their Name", function () { h.name = h.own; h.known.name = true; save(); screen(); out(voice(fill(Tx.nameOwn || Tx.nameHave, { name: h.name }), h.color, h.name)); nextBtn(function () { talkTo(h.id); }); }, "Their Own Name", "Ask if they already have a name of their own."); });
        P(function () { window.addButton(14, "Back", function () { talkTo(h.id); }); });
    }
    function frontReq() {
        var s = S(); screen();
        out("Leave a note for whoever fronts next. Where should they take the ship?");
        P(function () { window.clearMenu(); });
        var here = planetHere(), i = 0;
        unlocked().forEach(function (p) {
            if (here && p.k === here.k) return;
            if (i < 13) P(function () { window.addButton(i++, p.n.split(" ")[0].replace("’", "'"), function () { S().frontReq = p.k; save(); plurapack(); }, p.n, "Ask them to go to " + p.n + "."); });
        });
        P(function () { window.addButton(13, "No Request", function () { S().frontReq = ""; save(); plurapack(); }, "No Request", "Let them decide."); });
        P(function () { window.addButton(14, "Back", function () { plurapack(); }); });
    }
    function directions() {
        var s = S(), p = planetHere(), k = p ? p.k : "any";
        var cur = s.dirs[k] || s.dirs.any || "melee";
        screen();
        out("If a Protector takes the front in a fight " + (p ? "on " + p.n : "here") + ", what should they do?\n\nRight now: <b>" + (cur === "melee" ? "Melee attacks" : "Ranged attacks") + "</b>.");
        P(function () { window.clearMenu(); });
        P(function () { window.addButton(0, "Melee", function () { S().dirs[k] = "melee"; save(); directions(); }, "Melee", "Use your melee weapon."); });
        P(function () { window.addButton(1, "Ranged", function () { S().dirs[k] = "ranged"; save(); directions(); }, "Ranged", "Use your ranged weapon."); });
        P(function () { window.addButton(14, "Back", function () { plurapack(); }); });
    }
    var codexHooked = false;
    function wrapCodex() {
        var orig = window.tnCodexExtraAddons;
        if (orig && orig.__tnIns) return true;
        var w = function (lst) {
            if (typeof orig === "function") orig.apply(this, arguments);
            try {
                if (!modOn() || !inGame() || !lst || typeof lst.push !== "function") return;
                var s = S(); if (!s || !s.revealed) return;
                var item = { name: "Plurapack", desc: "Notes, names and triggers for everyone who shares your head.", txt: "Plurapack",
                    f: function () { plurapack(function () { window.showCodexExtra(); }); }, ttH: "Plurapack", ttB: "Open Plurapack." };
                var blocked = (typeof window.inCombat === "function" && window.inCombat()) || (window.ui && typeof window.ui.disableExtraCodexActions === "function" && window.ui.disableExtraCodexActions());
                if (blocked) { item.f = null; item.ttB = "You cannot use this at this time."; }
                lst.push(item);
            } catch (e) { dbg("codex " + e); }
        };
        if (orig) for (var p in orig) if (orig.hasOwnProperty(p)) w[p] = orig[p];
        w.__tnIns = true;
        window.tnCodexExtraAddons = w;
        codexHooked = true;
        return true;
    }

    /* ---------- game hooks ---------- */
    function hookGlobals() {
        if (typeof window.processTime === "function" && !window.processTime.__tnIns) {
            var pt = window.processTime;
            var w1 = function (m) { var r = pt.apply(this, arguments); P(function () { onTime(Number(m) || 0); }); return r; };
            for (var k1 in pt) if (pt.hasOwnProperty(k1)) w1[k1] = pt[k1];
            w1.__tnIns = true; window.processTime = w1;
        }
        if (typeof window.mainGameMenu === "function" && !window.mainGameMenu.__tnIns) {
            var mg = window.mainGameMenu;
            var w2 = function () {
                roomPass = false;
                var r = mg.apply(this, arguments);
                if (roomPass && inGame() && modOn() && !fighting()) {
                    var extra = pendingAside + takeAsides();
                    pendingAside = "";
                    if (extra) out(extra);
                    updateIcon();
                }
                return r;
            };
            for (var k2 in mg) if (mg.hasOwnProperty(k2)) w2[k2] = mg[k2];
            w2.__tnIns = true; window.mainGameMenu = w2;
        }
        var inv = P(function () { return Object.getPrototypeOf(window.pc.inventory); }, null);
        if (inv && typeof inv.useItem === "function" && !inv.useItem.__tnIns) {
            var ui = inv.useItem;
            var w3 = function (item) {
                var food = P(function () { return item.type === window.GLOBAL.FOOD; }, false);
                var mine = P(function () { return this._owner === window.pc; }.bind(this), true);
                var r = ui.apply(this, arguments);
                if (food && mine) P(function () { onFood(item); });
                return r;
            };
            // Keep other mods' markers (Real Beaks wraps this too), or the two would wrap each other every second.
            for (var k3 in ui) if (ui.hasOwnProperty(k3)) w3[k3] = ui[k3];
            w3.__tnIns = true; inv.useItem = w3;
        }
        wrapCodex();
    }
    var evHooked = false;
    function hookEvents() {
        if (evHooked) return true;
        var E = window.tnEvents; if (!E || typeof E.on !== "function") return false;
        E.on("combatStart", onCombatStart, { owner: "Insanity" });
        E.on("combatLoss", onCombatLoss, { owner: "Insanity" });
        E.on("combatWin", onCombatWin, { owner: "Insanity" });
        E.on("sleep", onSleep, { owner: "Insanity" });
        E.on("fly", onFly, { owner: "Insanity" });
        E.on("wake", onWakeEarly, { priority: 20, owner: "Insanity" });
        E.on("wake", onWakeLate, { priority: 99, owner: "Insanity" });
        E.on("button", onButton, { priority: 40, owner: "Insanity" });
        evHooked = true;
        return true;
    }

    /* ---------- entry points for TN_Insanity_v3.4.mod ---------- */
    window.tnInsanityMitch = function (slot, back) { return P(function () { return mitchButton(slot, back); }, false) === true; };
    window.tnInsanityEvent = function (key) { P(function () { event(key); }); };
    window.tnInsanityStep = function (w) { return P(function () { return step(w); }, 0) || 0; };

    /* ---------- settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) { if (x && x.mk != null) { if (buf.length) { o += MK.text(buf.join("\n")); buf = []; } o += x.mk; } else buf.push(x); });
        if (buf.length) o += MK.text(buf.join("\n"));
        return MK.page(o);
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("Losing fights, losing the Phoenix, pregnancies you didn’t choose and a few story horrors raise Steele’s insanity. Mitch’s Coping sessions on Canadia Station, real food, sex with aftercare before a long sleep, and two weeks of maternity care with Briget bring it down. 50: flashbacks. 70: the Dark PTSD Brain, depression, sleep paralysis. 85: memory gaps. 88: a headmate forms. 95: lost days when you sleep on your ship. Plurapack shows up in Codex > Extras once you find out.");
        if (inGame()) {
            var s = S();
            L.push("<b>Insanity:</b> " + Math.round(ins() * 10) / 10 + "/100" + (s.badEnd ? " (bad end reached)" : ""));
            L.push("<b>Headmates:</b> " + s.hm.length + "/10" + (s.revealed ? "" : s.hm.length ? " (Steele doesn’t know yet)" : ""));
            L.push("<b>Skills from Mitch:</b> " + (Object.keys(s.skills).join(", ") || "none yet"));
        } else L.push("Load a save to see Steele’s insanity.");
        if (MK) {
            L.push({ mk: MK.heading("Settings (this device)") });
            L.push({ mk: MK.check("row", settings.row !== false, "<b>Stat panel row</b>", "Show INSANITY with a bar under TAINT on the left.") });
            L.push({ mk: MK.check("icon", !!settings.icon, "<b>Status icon</b>", "Show the Insanity status with its number.") });
            L.push({ mk: MK.choose("loss", "<b>Lost fight</b>", [["1", "+1"], ["2", "+2"], ["3", "+3"]], String(settings.loss), "Losing the Phoenix is always +5.") });
            L.push({ mk: MK.choose("voices", "<b>Dark PTSD Brain</b>", [["normal", "Normal"], ["rare", "Rare"], ["off", "Off"]], settings.voices) });
            L.push({ mk: MK.choose("flash", "<b>Flashbacks</b>", [["normal", "Normal"], ["rare", "Rare"], ["off", "Off"]], settings.flash) });
            L.push({ mk: MK.choose("lost", "<b>Lost time</b>", [["normal", "Normal"], ["rare", "Rare"]], settings.lost) });
            L.push({ mk: MK.choose("naming", "<b>Headmate names</b>", [["callout", "First by chance, call out the rest"], ["first", "First comes named, you name the rest"]], settings.naming === "first" ? "first" : "callout", "Default: the first headmate has a name only half the time. Later ones you can ask for their own name or name together.") });
            L.push({ mk: MK.check("slow", !!settings.slow, "<b>Depression slows steps</b>", "4 to 5 extra minutes per step from 70.") });
            L.push({ mk: MK.choose("dark", "<b>Dark PTSD Brain colour</b>", DARK_CHOICES, settings.dark) });
            if (inGame() && S().hm.length) {
                L.push({ mk: MK.heading("Headmate colours (this save)") });
                S().hm.forEach(function (h, i) { L.push({ mk: MK.choose("hm" + i, "<b>" + esc(S().revealed ? hmLabel(h) : "Headmate " + (i + 1)) + "</b> (" + h.role + ")", PALETTE, h.color) }); });
            }
        }
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"up\">+10</button><button data-mod-act=\"down\">-10</button><button data-mod-act=\"zero\">Set 0</button><button data-mod-act=\"form\">Form Headmate</button><button data-mod-act=\"para\">Paralysis Next Wake</button><button data-mod-act=\"lost\">Lost Time Next Sleep</button><button data-mod-act=\"reset\">Reset All</button>");
        return MK ? kitPage(MK, L) : L.join("\n");
    }
    function pageBind(root, mod) {
        var MK = window.tnMenuKit; if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (/^hm\d+$/.test(key)) { var s = S(), h = s && s.hm[Number(key.slice(2))]; if (h) { h.color = v; save(); } }
            else if (key === "icon" || key === "slow" || key === "row") { settings[key] = !!v; saveSettings(); updateIcon(); if (key === "row") P(function () { window.ui.render(); }); }
            else { settings[key] = key === "loss" ? Number(v) : v; saveSettings(); }
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID, name: NAME, author: "Claude for Neston",
            description: "An insanity meter with PTSD, OSDD-1b and DID stages, Mitch’s therapy on Canadia Station, and Plurapack for talking with headmates. Off = nothing rises or falls and no effects; your save keeps its numbers.",
            supportsToggle: true, defaultEnabled: true, getHtml: pageHtml, onBind: pageBind,
            onAct: function (act) {
                if (!inGame()) return true;
                var s = S();
                if (act === "up") add(10, "test");
                if (act === "down") add(-10, "test");
                if (act === "zero") setIns(0, "test");
                if (act === "form") formHeadmate();
                if (act === "para") { s.test.para = 1; save(); }
                if (act === "lost") { s.test.lost = 1; save(); }
                if (act === "reset") { delete F().TN_INS; delete F().TN_INS_X10; cache = null; P(function () { pc.removeStatusEffect("Insanity"); }); }
                return true;
            }
        });
        return true;
    }

    window.tnInsanity = {
        version: VERSION,
        get: ins, add: add, set: setIns, state: S, save: save, event: event,
        formHeadmate: formHeadmate, plurapack: plurapack, settings: settings,
        _test: { step: step, onSleep: onSleep, onFood: onFood, onTime: onTime, onCombatStart: onCombatStart, onCombatLoss: onCombatLoss,
            onCombatWin: onCombatWin, onButton: onButton, onWakeEarly: onWakeEarly, lostEpisode: lostEpisode, badEnd: badEnd,
            mitchMenu: mitchMenu, session: session, darkLine: darkLine, crewNotice: crewNotice, planetHere: planetHere, unlocked: unlocked,
            voice: voice, pageHtml: pageHtml, hookGlobals: hookGlobals, askCrew: askCrew, sceneParalysis: sceneParalysis, checks: checks, askName: askName }
    };

    var tries = 0, regDone = false;
    function boot() {
        hookGlobals();
        hookEvents();
        if (!regDone) regDone = register();
        if ((!regDone || !evHooked) && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { P(hookGlobals); }, 1000);
    dbg("loaded");
})();
