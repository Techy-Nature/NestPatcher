/*
 * TN_CrewParty_v3.3.js - NestPatcher runtime mod (TiTS 0.9.169 / 0.9.170), Modv3.3.
 * Goes with TN_CrewParty_v3.3.mod. Needs TN_CombatHooks.mod for the special moves.
 *
 * Crew Party: two Party boxes in the inventory's Current Equipment panel. Put combat-ready
 * crew in them (Anno, Dane, Feruze, Penny, Tika, Zero Plus, and Syri, Shekka,
 * Paige, Paulette, Eitan, Kiro, Amber, the Slyveren slave, Olympia, Sam, Wulfe, Gianna, Ramis, Azra and Emmy), and they fight beside Steele in ground fights.
 *   - Each follower is on Orders (Steele picks their move with the Party combat button)
 *     or Own Thing (they pick for themselves, like the game's own allies).
 *   - Interact (Party > Interact, out of combat, or Party Talk in a fight) has them comment
 *     on where you are or on who you're fighting, in their own voices.
 *   - Followers earn XP from fights the same way Steele does and level up to 15. Steele
 *     picks their perks from their career tree: Dane, Feruze, Syri and Paige are
 *     Mercenaries, Penny mixes Smuggler and Mercenary, Anno, Shekka and Azra are Tech
 *     Specialists (Azra can be switched back to Smuggler in the settings), Kase and Emmy mix
 *     Tech Specialist and Mercenary (Emmy needs the Emmy Crew mod), and the bots
 *     (Tika, Zero Plus) are Tech Specialists with a Healer track (levels 1 to 15).
 *   - Steele can hand them weapons, armor, shields and accessories (Accessory 2 too, with
 *     the Second Accessory mod). Dane gets a second-sword slot for his old shock blade.
 *   - Steele's level cap goes from 13 to 15, with two new perks per class at 14 and 15.
 * Followers fight as copies, so the real crewmate is never hurt and the game's own scenes
 * never see the gear you hand them. Your choices are stored in flags.TN_CREW_PARTY.
 */
(function () {
    "use strict";
    if (window.__tnCrewParty) return;
    window.__tnCrewParty = true;

    var MOD_ID = "tn-crew-party", NAME = "Crew Party", KEY = "TN_CREW_PARTY", MAX_LEVEL = 15;

    // ---------------------------------------------------------------------------
    // Small helpers
    // ---------------------------------------------------------------------------
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(m) { try { if (window.tnDebug) window.tnDebug("[Crew Party] " + m); } catch (e) {} }
    function G() { return window.GLOBAL || {}; }
    function q(t) { return "“" + t + "”"; }
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function pick(a) { return a && a.length ? a[Math.floor(Math.random() * a.length)] : ""; }
    function roll(n) { return Math.floor(Math.random() * n); }
    function variance(n) { return Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3))); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function isPC(c) { return P(function () { return c.getClassName() === "PlayerCharacter"; }, false); }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, P(function () { return c.short; }, "your foe")); }
    function alive(c) { return c && !P(function () { return c.isDefeated(); }, false); }
    function isRobot(c) {
        if (!c) return false;
        if (c.__tnParty && ROSTER[c.__tnParty] && ROSTER[c.__tnParty].bot) return true;
        return P(function () { return c.isRobot(); }, false);
    }
    function modOn() {
        return P(function () { return !window.isModEnabled || window.isModEnabled(MOD_ID) !== false; }, true);
    }
    function wrap(owner, key, mark, make) {
        var orig = owner && owner[key];
        if (typeof orig !== "function") return false;
        if (orig[mark]) return true;
        var w = make(orig);
        w[mark] = true;
        owner[key] = w;
        return true;
    }
    function damageCollection(values) {
        var TC = window.TnTypeCollection;
        if (!TC && window.pc && typeof window.pc.getHPResistances === "function") TC = window.pc.getHPResistances().constructor;
        return new TC(values);
    }
    function hit(attacker, target, values) {
        return P(function () {
            window.applyDamage({ baseDamage: damageCollection(values), attacker: attacker, target: target, outputMinimal: true });
            return true;
        }, false);
    }
    function out(t) { P(function () { window.combatAppend("\n" + t); }); }
    function outFirst(t, who) { P(function () { window.combatOutput(t, null, who); }); }

    // ---------------------------------------------------------------------------
    // Who can come along
    // ---------------------------------------------------------------------------
    // careers: merc = Mercenary, smug = Smuggler, tech = Tech Specialist, heal = Healer track.
    var ROSTER = {
        ANNO:     { name: "Anno",      careers: ["tech"],         logo: "anno" },
        DANE:     { name: "Dane",      careers: ["merc"],         logo: "dane", start: 8 },
        FERUZE:   { name: "Feruze",    careers: ["merc"],         logo: "feruze" },
        OVERQUEEN: { name: "Overqueen", careers: ["smug"],        logo: "overqueen", joinAtSteele: true },
        PENNY:    { name: "Penny",     careers: ["smug", "merc"], logo: "penny", start: 3 },
        TIKA:     { name: "Tika",      careers: ["tech", "heal"], logo: "tika", bot: true, start: 3 },
        ZEROPLUS: { name: "Zero Plus", careers: ["tech", "heal"], logo: "zeroplus", bot: true, start: 9, startXp: 0.5 },
        SYRI:     { name: "Syri",      careers: ["merc"],         logo: "letter" },
        SHEKKA:   { name: "Shekka",    careers: ["tech"],         logo: "letter" },
        PAIGE:    { name: "Paige",     careers: ["merc"],         logo: "letter", joinAtSteele: true },
        PAULETTE: { name: "Paulette",  careers: ["merc"],         logo: "letter" },
        EITAN:    { name: "Eitan",     careers: ["merc"],         logo: "letter" },
        KIRO:     { name: "Kiro",      careers: ["smug"],         logo: "letter" },
        AMBER:    { name: "Amber",     careers: ["merc"],         logo: "letter" },
        SLYV:     { name: "Slyveren Slave", careers: ["smug"],    logo: "letter" },
        OLYMPIA:  { name: "Olympia",   careers: ["tech"],         logo: "letter", natural: ["fists", "punch", 3] },
        SAM:      { name: "Sam",       careers: ["smug"],         logo: "letter" },
        WULFE:    { name: "Wulfe",     careers: ["tech"],         logo: "letter" },
        GIANNA:   { name: "Gianna",    careers: ["tech"],         logo: "letter" },
        KASE:     { name: "Kase",      careers: ["tech", "merc"], logo: "kase" },
        VARMINTPET: { get name() { return P(function () { return window.chars.VARMINTPET.short; }, "") || "Varmint"; }, careers: ["merc"], logo: "letter", natural: ["claws", "claw", 4] },
        RAMIS:    { name: "Ramis",     careers: ["merc"],         logo: "letter", joinAtSteele: true },
        // Azra: Nest's ask, a Tech Specialist (Dec 30). She was a Smuggler before; the settings page
        // can switch her back. Her fighting copy takes the matching game class too (setClass).
        AZRA:     { name: "Azra",      get careers() { return azraCareer() === "smug" ? ["smug"] : ["tech"]; }, logo: "azra", joinAtSteele: true, setClass: true, oldCareer: "smug" },
        // Steph Irson (StephIrson mod). Nest's ask: Huntress (her own bow track, given by level) plus Mercenary picks.
        STEPH:    { name: "Steph",     careers: ["hunt", "merc"], logo: "steph", joinAtSteele: true, built: true },
        // Sophora (Sophora's Voice mod). Nest's ask: Merc/Assassin, keeping the specials she uses on Steele.
        SOPHORA:  { name: "Sophora",   careers: ["assn", "merc"], logo: "sophora", joinAtSteele: true },
        // Emmy (Emmy Crew mod). Nest's ask: a Tech Specialist and Mercenary. Her copy takes the game's Tech class.
        EMMY:     { name: "Emmy",      careers: ["tech", "merc"], logo: "emmy", joinAtSteele: true, setClass: true }
    };
    var ORDER = ["ANNO", "DANE", "FERUZE", "OVERQUEEN", "PENNY", "TIKA", "ZEROPLUS", "SYRI", "SHEKKA", "PAIGE", "PAULETTE", "EITAN", "KIRO", "AMBER", "SLYV", "OLYMPIA", "SAM", "WULFE", "GIANNA", "KASE", "VARMINTPET", "RAMIS", "AZRA", "STEPH", "SOPHORA", "EMMY"];
    var CAREER_NAME = { merc: "Mercenary", smug: "Smuggler", tech: "Tech Specialist", heal: "Healer", hunt: "Huntress", assn: "Assassin" };
    var CAREER_CLASS = { smug: 0, merc: 1, tech: 2 };
    // Stat points per level (13 a level, like Steele), weighted by career.
    var STAT_WEIGHTS = {
        merc: { physiqueRaw: 4, reflexesRaw: 3, aimRaw: 3, willpowerRaw: 2, intelligenceRaw: 1 },
        smug: { reflexesRaw: 4, aimRaw: 4, intelligenceRaw: 2, physiqueRaw: 2, willpowerRaw: 1 },
        tech: { intelligenceRaw: 5, aimRaw: 3, reflexesRaw: 2, willpowerRaw: 2, physiqueRaw: 1 },
        hunt: { aimRaw: 5, reflexesRaw: 4, physiqueRaw: 2, willpowerRaw: 1, intelligenceRaw: 1 },
        assn: { reflexesRaw: 4, physiqueRaw: 4, aimRaw: 3, willpowerRaw: 1, intelligenceRaw: 1 }
    };
    function statCareers(id) { return ROSTER[id].careers.filter(function (c) { return !!STAT_WEIGHTS[c]; }); }
    function careersText(id) {
        var r = ROSTER[id]; if (!r) return "";
        return r.careers.map(function (c) { return CAREER_NAME[c]; }).join(" + ");
    }
    // Azra's career: "tech" (Tech Specialist, the default) or "smug" (Smuggler, as before Modv3.5).
    function azraCareer() { return P(function () { return data().opts.azraCareer === "smug" ? "smug" : "tech"; }, "tech"); }
    var AZRA_CAREERS = [["tech", "Tech Specialist"], ["smug", "Smuggler"]];
    // The Careers line on the settings page and in the help text.
    function careersSummary() {
        var tech = ["Anno", "Shekka", "Olympia", "Wulfe", "Gianna"], smug = ["the Overqueen", "Kiro", "Sam", "the Slyveren slave"];
        if (azraCareer() === "smug") smug.unshift("Azra"); else tech.push("Azra");
        var and = function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(""); };
        return "Careers: Dane, Feruze, Syri, Paige, Paulette, Eitan, Amber, your varmint and Ramis are Mercenaries; Penny mixes Smuggler and Mercenary; Kase and Emmy mix Tech Specialist and Mercenary; " +
            and(tech) + " are Tech Specialists; " + cap(and(smug)) + " are Smugglers; Tika and Zero Plus are Tech Specialist healers with their own healing moves from level 1 to 15.";
    }
    // When a crewmate's career changes (Azra), the perks picked for the old career are put away
    // and the ones picked for the new career come back, so switching back and forth loses nothing.
    // Levels with no pick for the new career open again for Steele to pick.
    function careerKey(id) { return ROSTER[id] ? ROSTER[id].careers.join("+") : ""; }
    function syncCareer(id, r) {
        var ro = ROSTER[id];
        if (!ro || !ro.oldCareer) return;
        var now = careerKey(id);
        if (!r.career) r.career = ro.oldCareer;        // saves from before the change: their picks are old-career picks
        if (r.career === now) return;
        r.perksBy = r.perksBy || {};
        r.perksBy[r.career] = (r.perks || []).slice();
        r.perks = (r.perksBy[now] || []).slice();
        delete r.perksBy[now];
        r.career = now;
        var lv = Math.min(Number(r.lvl) || 0, MAX_LEVEL);
        r.levelsOpen = [];
        for (var n = 2; n <= lv; n++) {
            var here = choicesAt(id, n);
            if (here.length && !here.some(function (x) { return r.perks.indexOf(x.perkName) >= 0; })) r.levelsOpen.push(n);
        }
        r.granted = Math.max(Number(r.granted) || 1, lv);
        dbg(ro.name + " is now " + careersText(id) + "; " + r.levelsOpen.length + " level(s) open to pick");
    }
    // The Overqueen (Mel’Ysolte, from the Overqueen Recruit mod) isn't one of the game's saved characters:
    // that mod builds her on demand, so this does the same.
    var queenTemplate = null;
    function real(id) {
        if (id === "OVERQUEEN") {
            if (!queenTemplate) queenTemplate = P(function () {
                if (typeof window.tnYsolteEnsure === "function") window.tnYsolteEnsure();
                return typeof window.tnNewYsolte === "function" ? window.tnNewYsolte() : null;
            }, null);
            return queenTemplate;
        }
        return P(function () { return window.chars[id]; }, null);
    }
    function onCrew(id) {
        if (id === "SOPHORA") return P(function () { return !!(window.tnSophora && window.tnSophora.onCrew()); }, false);
        if (id === "EMMY") return P(function () { return !!(window.tnEmmyCrew && window.tnEmmyCrew.onCrew()); }, false);
        if (id === "OVERQUEEN") return P(function () { return window.flags.YSOLTE_CREWMEMBER === 1 && (typeof window.tnYsolteEnabled !== "function" || window.tnYsolteEnabled()); }, false);
        var c = real(id);
        return !!c && P(function () { return typeof c.isCrew === "function" && c.isCrew(); }, false);
    }
    // Tika worn as Steele's accessory (the game's Tika nurse droid) can't also fill a party slot.
    // Kase can't fight until his broken arm has healed (the game's KASE_HEALED, the same check as his Sex button).
    function kaseHurt(id) { return id === "KASE" && !P(function () { return window.flags.KASE_HEALED; }, 0); }
    function available(id) { return onCrew(id) && !(id === "TIKA" && tikaWorn()) && !kaseHurt(id); }
    function eligible() { return ORDER.filter(available); }

    // ---------------------------------------------------------------------------
    // Saved data (per save, in flags)
    // ---------------------------------------------------------------------------
    var cache = null, cacheFlags = null, cacheRaw = null;
    function blank() { return { v: 1, slots: [null, null], f: {}, opts: { join: true, cap15: true } }; }
    function data() {
        var f = window.flags;
        if (!f) return blank();
        var raw = f[KEY];
        if (cache && cacheFlags === f && cacheRaw === raw) return cache;
        var d = null;
        if (typeof raw === "string") d = P(function () { return JSON.parse(raw); }, null);
        if (!d || typeof d !== "object") d = blank();
        if (!Array.isArray(d.slots)) d.slots = [null, null];
        while (d.slots.length < 2) d.slots.push(null);
        d.f = d.f || {};
        d.opts = d.opts || {};
        if (d.opts.join === undefined) d.opts.join = true;
        if (d.opts.cap15 === undefined) d.opts.cap15 = true;
        if (d.opts.crewRestore === undefined) d.opts.crewRestore = true;
        cache = d; cacheFlags = f; cacheRaw = raw;
        return d;
    }
    function save() {
        var f = window.flags; if (!f || !cache) return;
        cacheRaw = JSON.stringify(cache);
        f[KEY] = cacheRaw;
    }
    function fol(id) {
        var d = data();
        var r = d.f[id];
        if (!r) {
            r = d.f[id] = { lvl: 0, xp: 0, pts: 0, perks: [], gear: {}, mode: "own" };
            if (ROSTER[id] && ROSTER[id].oldCareer) r.career = careerKey(id);
        }
        if (!Array.isArray(r.perks)) r.perks = [];
        if (!r.gear) r.gear = {};
        if (!r.mode) r.mode = "own";
        if (ROSTER[id] && ROSTER[id].oldCareer && r.career !== careerKey(id) && perkTable().length) { syncCareer(id, r); save(); }
        return r;
    }
    function level(id) {
        var r = fol(id), c = real(id);
        var base = ROSTER[id] && ROSTER[id].start ? ROSTER[id].start : P(function () { return Number(c.level) || 1; }, 1);
        if (ROSTER[id] && ROSTER[id].joinAtSteele && !r.lvl) {
            // Starts at Steele's level the first time they come along, then earns their own XP.
            var steele = Math.min(P(function () { return Number(window.pc.level) || 1; }, 1), MAX_LEVEL);
            if (!onCrew(id)) return steele;
            base = steele;
        }
        if (!r.lvl || r.lvl < base) {
            r.lvl = base;
            if (ROSTER[id] && ROSTER[id].startXp && !r.xp) r.xp = Math.round(xpMax(base) * ROSTER[id].startXp);
        }
        return Math.min(r.lvl, MAX_LEVEL);
    }
    function grantUpTo(id, lv) {
        var r = fol(id);
        if (!r.granted) r.granted = 1;
        while (r.granted < lv) {
            r.granted++;
            if (choicesAt(id, r.granted).length) {
                if (!r.levelsOpen) r.levelsOpen = [];
                r.levelsOpen.push(r.granted);
            }
        }
    }
    function partyIds() {
        return data().slots.filter(function (id) { return id && ROSTER[id] && available(id); });
    }
    function xpMax(lvl) {
        var x = 100 * Math.pow(lvl, 4);
        if (lvl >= 5) x *= 1.5;
        if (lvl >= 8) x *= 1.5;
        return Math.round(x);
    }
    window.tnCrewPartyLevelMax = function () {
        return (modOn() && data().opts.cap15 !== false) ? 15 : 13;
    };

    // ---------------------------------------------------------------------------
    // Perk trees
    // ---------------------------------------------------------------------------
    function perkTable() { return P(function () { return window.TnPerkData.perkList; }, []) || []; }
    function recByName(n) { return P(function () { return window.TnPerkData.getPerkDataByName(n); }, null) || perkTable().filter(function (r) { return r.perkName === n; })[0] || null; }
    function classPerks(cls, lvl, auto) {
        return perkTable().filter(function (r) {
            return P(function () { return r.classLimit === cls && r.levelLimit === lvl && !!r.autoGained === !!auto; }, false);
        });
    }
    function autoCareer(id) { return (id === "PENNY" || id === "STEPH" || id === "SOPHORA") ? "merc" : ROSTER[id].careers[0]; }
    function combatCareers(id) { return ROSTER[id].careers.filter(function (c) { return CAREER_CLASS[c] !== undefined; }); }
    // Steele picks one perk a level for a follower, or two when Unlocked Perks' "Both abilities" is on.
    function picksPerLevel() { return P(function () { return !!(window.tnUP && window.tnUP.both()); }, false) ? 2 : 1; }
    function choicesAt(id, lvl) {
        var seen = {}, list = [];
        combatCareers(id).forEach(function (c) {
            classPerks(CAREER_CLASS[c], lvl, false).forEach(function (r) {
                if (!seen[r.perkName]) { seen[r.perkName] = 1; list.push(r); }
            });
        });
        return list;
    }
    function autoPerksUpTo(id, lvl) {
        var cls = CAREER_CLASS[autoCareer(id)], list = [];
        for (var l = 1; l <= lvl; l++) classPerks(cls, l, true).forEach(function (r) { list.push(r.perkName); });
        return list;
    }
    // Hand out perk picks for every level the follower has reached and hasn't been given picks for.
    function grantPoints(id) {
        grantUpTo(id, level(id));
    }
    function openLevel(id) {
        var r = fol(id);
        grantPoints(id);
        var open = (r.levelsOpen || []).slice();
        // With Unlocked Perks' "Both abilities" on, any earlier level that still has only one pick
        // opens again, so followers picked before the setting was on get their second perk too.
        if (picksPerLevel() > 1) for (var n = 2; n <= level(id); n++) if (open.indexOf(n) < 0) open.push(n);
        open.sort(function (a, b) { return a - b; });
        for (var i = 0; i < open.length; i++) {
            var lv = open[i];
            var opts = choicesAt(id, lv).filter(function (x) { return r.perks.indexOf(x.perkName) < 0; });
            var taken = choicesAt(id, lv).filter(function (x) { return r.perks.indexOf(x.perkName) >= 0; }).length;
            if (opts.length && taken < picksPerLevel()) return lv;
            r.levelsOpen = (r.levelsOpen || []).filter(function (x) { return x !== lv; });
        }
        return 0;
    }

    // ---------------------------------------------------------------------------
    // Healer track (Tika and Zero Plus). Levels 1-6 are Nest's design; 7-15 fill out the track.
    // "Doesn't work on robots" means robots (Tika included) don't take it, as Nest asked.
    // ---------------------------------------------------------------------------
    var HEAL = [
        { lvl: 1,  key: "mist",    name: "Healing Mist",       energy: 15, desc: "A soothing mist hangs over your side for 3 turns, healing every non-robot ally 10 HP a turn (+5 a level)." },
        { lvl: 2,  key: "touch",   name: "Healer’s Touch",     energy: 10, desc: "Heals one hurt ally for 20 HP (+10 a level)." },
        { lvl: 3,  key: "arouse",  name: "Arousing Mist",      energy: 15, desc: "A lust bomb on the enemy side: 15 lust to every foe (+10 a level)." },
        { lvl: 4,  key: "poke",    name: "Power Point Poke",   energy: 20, desc: "Jabs a foe's power points: for 3 turns (+1 a level) it can only make plain weapon attacks, no specials, body or mind powers. Doesn't work on robots." },
        { lvl: 5,  key: "poison",  name: "Poison Mist",        energy: 20, desc: "Poisons every foe: 20 damage at once, then 3 a turn for 3 turns, or until it heals itself. Each level adds 1 to the hit, the tick and the turns. Doesn't work on robots." },
        { lvl: 6,  key: "lustpoison", name: "LustPoison Mist", energy: 30, desc: "Arousing Mist and Poison Mist in one: 32 lust and 30 poison at once, then +5 lust and 5 poison a turn for 5 turns. Each level adds 1 to the ticks and the turns. Poison doesn't work on robots." },
        { lvl: 7,  key: "regen",   name: "Regen Field",        energy: 20, desc: "A lingering field: every non-robot ally heals 8% of their max HP a turn for 4 turns (+1% a level)." },
        { lvl: 8,  key: "cleanse", name: "Antidote Mist",      energy: 15, desc: "Clears poison, burning, bleeding, blindness and stuns from every ally and heals them 10 HP (+5 a level)." },
        { lvl: 9,  key: "calm",    name: "Calming Mist",       energy: 15, desc: "Cools your side down: every ally loses 15 lust (+5 a level)." },
        { lvl: 10, key: "sleep",   name: "Drowsy Mist",        energy: 25, desc: "Every non-robot foe has a 50% chance (+5% a level) to nod off for a turn." },
        { lvl: 11, key: "revive",  name: "Second Chance",      energy: 30, desc: "Once a fight: gets a downed non-robot ally back on their feet with 25% HP (+5% a level)." },
        { lvl: 12, key: "repair",  name: "Repair Nanites",     energy: 20, desc: "Made for machines: every robot ally (Tika too) gets 20 HP back (+10 a level), and every ally's shield gets 15 back." },
        { lvl: 13, key: "barrier", name: "Barrier Mist",       energy: 20, desc: "Charges your side's shields: every ally gets 25 shield points back (+8 a level)." },
        { lvl: 14, key: "adrenal", name: "Adrenaline Mist",    energy: 15, desc: "Every ally gets 20 energy back (+5 a level) and shakes off staggers and trips." },
        { lvl: 15, key: "remedy",  name: "Grand Remedy",       energy: 40, desc: "Once a fight: every ally, robots included, heals 40% of their max HP, gets their shields back and is cleared of poison, burning, bleeding, blindness and stuns." }
    ];
    function healKit(id, lvl) {
        if (!ROSTER[id] || ROSTER[id].careers.indexOf("heal") < 0) return [];
        return HEAL.filter(function (h) { return h.lvl <= lvl; });
    }

    // ---------------------------------------------------------------------------
    // Huntress track (Steph). Nest's design: bow proficiency that grows, Poisoned and Aphrodisiac
    // Arrows, Opening Shot at level 6 (bows only), stealth with double damage from hiding or at a
    // blinded foe, ending with Explosive Arrows at 15. The rest fills out the track.
    // Every move here needs a bow in her Ranged slot. Passive ones have no energy cost.
    // ---------------------------------------------------------------------------
    var HUNT = [
        { lvl: 1,  key: "prof1",   name: "Bow Proficiency",     passive: true, desc: "+3 Aim, and her bow shots hit 10% harder." },
        { lvl: 2,  key: "poison",  name: "Poisoned Arrows",     energy: 15, desc: "A bow shot with a venom-dipped head: 5 poison a turn for 3 turns (+1 damage a level). Doesn't work on robots." },
        { lvl: 3,  key: "prof2",   name: "Bow Proficiency II",  passive: true, desc: "+3 more Aim, and her bow shots hit another 10% harder." },
        { lvl: 4,  key: "aphro",   name: "Aphrodisiac Arrows",  energy: 15, desc: "A bow shot laced with a naleen-grade aphrodisiac: 15 lust now (+5 a level), then 5 lust a turn for 3 turns." },
        { lvl: 5,  key: "hide",    name: "Hunter’s Hide",       energy: 10, desc: "She slips into cover. Her next bow shot comes from hiding and hits 50% harder (double once she has Ambush)." },
        { lvl: 6,  key: "opening", name: "Opening Shot",        passive: true, desc: "With a bow, she looses a free arrow at the start of every fight, before anyone else moves." },
        { lvl: 7,  key: "ambush",  name: "Ambush",              passive: true, desc: "Her shots from hiding, her Opening Shot, and any shot at a blinded foe do double damage." },
        { lvl: 8,  key: "pin",     name: "Pinning Shot",        energy: 20, desc: "An arrow through a foot or a wing: staggers the target for 2 turns and trips it." },
        { lvl: 9,  key: "prof3",   name: "Bow Proficiency III", passive: true, desc: "+3 more Aim, and her bow shots hit another 10% harder." },
        { lvl: 10, key: "blind",   name: "Flash Arrow",         energy: 20, desc: "A bow shot with a flash charge in the head: blinds the target for 2 turns (+1 every 3 levels). Sets up Ambush." },
        { lvl: 11, key: "volley",  name: "Volley",              energy: 25, desc: "Three arrows nocked at once: a shot at every foe for 70% damage each." },
        { lvl: 12, key: "prof4",   name: "Bow Proficiency IV",  passive: true, desc: "+3 more Aim, and her bow shots hit another 10% harder." },
        { lvl: 13, key: "mark",    name: "Hunter’s Mark",       energy: 10, desc: "She marks one foe for the rest of the fight. Her shots at it hit 30% harder, and Steele’s side learns where to aim." },
        { lvl: 14, key: "barbs",   name: "Barbed Heads",        passive: true, desc: "Her Poisoned and Aphrodisiac Arrows last 2 turns longer and tick 50% harder." },
        { lvl: 15, key: "boom",    name: "Explosive Arrows",    energy: 30, desc: "The big one: an arrow that blows up on impact. 150% damage to the target, half that to every other foe, and the target burns for 3 turns." }
    ];
    function huntKit(id, lvl) {
        if (!ROSTER[id] || ROSTER[id].careers.indexOf("hunt") < 0) return [];
        return HUNT.filter(function (h) { return h.lvl <= lvl; });
    }
    function huntDef(key) { return HUNT.filter(function (h) { return h.key === key; })[0]; }
    function huntHas(me, key) { var h = huntDef(key); return !!h && !!me && ROSTER[me.__tnParty] && ROSTER[me.__tnParty].careers.indexOf("hunt") >= 0 && (Number(me.level) || 1) >= h.lvl; }

    // ---------------------------------------------------------------------------
    // Assassin track (Sophora). Nest's ask: keep the specials she uses on Steele in her own fight.
    // Each one is one of her moves from that fight, turned on Steele's foes; they unlock by level.
    // Battle Fervor is her need for a fight, turned into a passive.
    // ---------------------------------------------------------------------------
    var ASSN = [
        { lvl: 1,  key: "tridart", name: "Tri-Dart",      energy: 10, desc: "Three darts from her wrist launcher: three light hits, and the toxin on them deals 3 poison a turn for 3 turns (+1 damage every 2 levels). Poison doesn’t work on robots." },
        { lvl: 2,  key: "double",  name: "Double Tap",    energy: 10, ranged: true, desc: "Two quick shots from her pistol at one foe, 70% damage each." },
        { lvl: 3,  key: "rend",    name: "Rend",          energy: 15, desc: "A tearing cut with her blade for 120% damage that leaves the foe bleeding: 4 damage a turn for 3 turns (+1 a level)." },
        { lvl: 4,  key: "haymaker", name: "Haymaker",     energy: 15, desc: "A huge swinging punch for 130% damage that knocks the foe off its feet." },
        { lvl: 5,  key: "cross",   name: "Cross Strike",  energy: 20, desc: "Two crossing blade strikes on one foe, 90% damage each." },
        { lvl: 6,  key: "sweep",   name: "Leg Sweep",     energy: 15, desc: "She spins low through the enemy line: a light hit on every foe, and each one she connects with is tripped." },
        { lvl: 7,  key: "charge",  name: "Charge Shot",   energy: 20, ranged: true, desc: "A charged round from her pistol for 160% damage. If it hits, the foe is stunned for a turn." },
        { lvl: 8,  key: "cracker", name: "Head Cracker",  energy: 20, desc: "She grabs the foe and slams her skull into its face: 110% damage, stunned for a turn and staggered for 2." },
        { lvl: 9,  key: "grapnel", name: "Grapnel Dart",  energy: 20, desc: "A barbed line fired from her wrist: 80% damage, then she yanks the foe off its feet. Tripped and staggered for 2 turns." },
        { lvl: 10, key: "flurry",  name: "Flurry",        energy: 25, desc: "Four fast blade strikes on one foe, 55% damage each." },
        { lvl: 11, key: "flight",  name: "Take Flight",   energy: 15, desc: "Her suit’s jets carry her up out of reach. On her next turn she dives on a foe for 175% damage." },
        { lvl: 12, key: "magdump", name: "Mag Dump",      energy: 30, ranged: true, desc: "She empties a whole magazine across the field: a 60% shot at every foe, and each one hit is staggered." },
        { lvl: 13, key: "garrote", name: "Garrote",       energy: 25, desc: "She gets her wire around a foe’s throat: stunned for 2 turns, and it loses 8% of its max HP each of those turns. Doesn’t work on robots." },
        { lvl: 14, key: "fervor",  name: "Battle Fervor", passive: true, desc: "Combat is where she feels alive. Once she drops below half HP, all her Assassin moves hit 25% harder." },
        { lvl: 15, key: "subdue",  name: "Subdue",        energy: 35, desc: "Once a fight: she finishes a foe that’s below 35% HP outright. Against a healthier foe it’s a crushing 200% blow." }
    ];
    function assnKit(id, lvl) {
        if (!ROSTER[id] || ROSTER[id].careers.indexOf("assn") < 0) return [];
        return ASSN.filter(function (h) { return h.lvl <= lvl; });
    }
    function assnDef(key) { return ASSN.filter(function (h) { return h.key === key; })[0]; }
    function assnHas(me, key) { var h = assnDef(key); return !!h && !!me && ROSTER[me.__tnParty] && ROSTER[me.__tnParty].careers.indexOf("assn") >= 0 && (Number(me.level) || 1) >= h.lvl; }

    // ---------------------------------------------------------------------------
    // Combat bits shared by Steele's new perks, the followers and the healer track
    // ---------------------------------------------------------------------------
    function CA() { return window.TnCombatAttacks; }
    function CM() { return window.CombatManager; }
    function container() { return P(function () { return CM().combatContainer; }, null); }
    function S(c) { return isPC(c) ? "You" : cap(nameOf(c)); }          // sentence subject
    function v(c, you, they) { return isPC(c) ? you : they; }          // verb form
    function poss(c) { return isPC(c) ? "your" : P(function () { return c.mfn("his", "her", "their"); }, "their"); }
    function liveOf(list) { return (list || []).filter(alive); }
    var fightMarks = new WeakMap();
    function fightMemo() {
        var cc = container(); if (!cc) return {};
        var m = fightMarks.get(cc);
        if (!m) { m = { once: {}, dots: [], fields: [], buffs: {} }; fightMarks.set(cc, m); }
        return m;
    }
    function onceKey(c) { return (c.__tnParty || (isPC(c) ? "PC" : nameOf(c))); }
    function usedOnce(c, key) { var m = fightMemo(); return !!m.once[onceKey(c) + ":" + key]; }
    function markOnce(c, key) { var m = fightMemo(); m.once[onceKey(c) + ":" + key] = true; }
    function meleeOn(a, t, opts) {
        opts = opts || {};
        return P(function () {
            return CA().SingleMeleeAttackImpl({ attacker: a, target: t, append: true, damageModifier: opts.mult || 1, special: opts.special || "" });
        }, false);
    }
    function rangedOn(a, t, opts) {
        opts = opts || {};
        return P(function () {
            return CA().SingleRangedAttackImpl({ attacker: a, target: t, append: true, damageModifier: opts.mult || 1, special: opts.special || "" });
        }, false);
    }
    function hasRanged(c) {
        return P(function () {
            var w = c.inventory.equippedItems.rangedWeapon;
            return !!w && !isEmptyItem(w);
        }, false);
    }
    function hasBow(c) {
        return P(function () {
            var w = c.inventory.equippedItems.rangedWeapon;
            return !!w && !isEmptyItem(w) && w.hasFlag(GLOBAL.ITEM_FLAG_BOW_WEAPON);
        }, false);
    }
    function isEmptyItem(it) {
        if (!it) return true;
        return P(function () {
            var cn = it.getClassName();
            return /Empty/i.test(cn) || !it.longName || it.longName === "Item Name" || it.longName === "Long Name";
        }, true);
    }
    function lowHP(c) { return P(function () { return c.HP() / c.HPMax(); }, 1); }
    function healHP(c, n) { var before = P(function () { return c.HP(); }, 0); P(function () { c.HP(Math.round(n)); }); return Math.round(P(function () { return c.HP(); }, 0) - before); }
    function healShield(c, n) { return P(function () { var b = c.shields(); c.shields(Math.round(n)); return Math.round(c.shields() - b); }, 0); }
    function techPower(a) { return P(function () { return 10 + a.intelligence() * 1.5 + a.level * 2; }, 20); }
    function psiPower(a) { return P(function () { return 10 + a.willpower() * 1.2 + a.intelligence() * 0.5 + a.level * 2; }, 20); }
    var BAD_EFFECTS = ["Poison", "Burning", "Bleeding", "Blinded", "Stunned", "Paralyzed", "Lust Stunned", "Staggered", "Tripped", "Tn Mist Poison"];
    function cleanse(c) {
        var n = 0;
        BAD_EFFECTS.forEach(function (k) { if (P(function () { return c.hasStatusEffect(k); }, false)) { P(function () { c.removeStatusEffect(k); }); n++; } });
        dotsOn(c).forEach(function (d) { d.left = 0; });
        return n;
    }
    function dotsOn(c) { return (fightMemo().dots || []).filter(function (d) { return d.target === c && d.left > 0; }); }

    // ---------------------------------------------------------------------------
    // Steele's new perks: two picks per class at level 14 and two at 15.
    // Followers on that career can take them too.
    // ---------------------------------------------------------------------------
    var NEW_PERKS = [
        // Mercenary
        { cls: 1, lvl: 14, name: "Rampage", button: "Rampage", energy: 35, target: false,
          desc: "Grants the Rampage ability: one melee strike at every foe in the fight.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "wade", "wades") + " into the fight, swinging at everything in reach!", a);
              liveOf(ho).forEach(function (t) { meleeOn(a, t); });
          } },
        { cls: 1, lvl: 14, name: "Suppressing Fire", button: "Supp. Fire", energy: 30, target: false,
          desc: "Grants the Suppressing Fire ability: one ranged shot at every foe, and each one that's hit is staggered for 2 turns.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "sweep", "sweeps") + " " + poss(a) + " gun across the enemy line, laying down covering fire!", a);
              liveOf(ho).forEach(function (t) {
                  var hp = P(function () { return t.HP() + t.shields(); }, 0);
                  rangedOn(a, t);
                  if (alive(t) && P(function () { return t.HP() + t.shields(); }, 0) < hp) P(function () { CA().applyStagger(t, 2); });
              });
          } },
        { cls: 1, lvl: 15, name: "Executioner", button: "Execute", energy: 30, target: true,
          desc: "Grants the Executioner ability: a melee strike for double damage, or triple against a foe under 35% health.",
          impl: function (al, ho, a, t) {
              var low = lowHP(t) < 0.35;
              outFirst(S(a) + " " + v(a, "line", "lines") + " up a finishing blow on " + nameOf(t) + (low ? ", sensing weakness!" : "!"), a);
              meleeOn(a, t, { mult: low ? 3 : 2 });
          } },
        { cls: 1, lvl: 15, name: "Unbreakable", button: "Unbreakable", energy: 0, target: false,
          desc: "Grants the Unbreakable ability, once per fight: get back 30% of your health and all of your shields.",
          available: function (a) { return !usedOnce(a, "unbreakable"); },
          impl: function (al, ho, a) {
              markOnce(a, "unbreakable");
              var h = healHP(a, a.HPMax() * 0.3), s = healShield(a, a.shieldsMax());
              outFirst(S(a) + " " + v(a, "grit", "grits") + " " + poss(a) + " teeth and simply refuses to go down. (+" + h + " HP, +" + s + " shields)", a);
          } },
        // Smuggler
        { cls: 0, lvl: 14, name: "Smoke and Mirrors", button: "Smoke&Mirr.", energy: 25, target: false,
          desc: "Grants the Smoke and Mirrors ability: a burst of smoke and flashing holograms blinds every foe for 2 turns.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "pop", "pops") + " a smoke canister laced with flickering holograms!", a);
              liveOf(ho).forEach(function (t) {
                  if (P(function () { return t.hasBlindImmunity && t.hasBlindImmunity(); }, false)) out(cap(nameOf(t)) + " isn't fooled.");
                  else { P(function () { CA().applyBlind(t, 2); }); out(cap(nameOf(t)) + " can't see a thing!"); }
              });
          } },
        { cls: 0, lvl: 14, name: "Ricochet", button: "Ricochet", energy: 25, target: true,
          desc: "Grants the Ricochet ability: a trick shot at one foe that bounces into up to two more for 75% damage.",
          impl: function (al, ho, a, t) {
              outFirst(S(a) + " " + v(a, "bank", "banks") + " a shot off the nearest hard surface!", a);
              rangedOn(a, t);
              liveOf(ho).filter(function (x) { return x !== t; }).slice(0, 2).forEach(function (x) { rangedOn(a, x, { mult: 0.75 }); });
          } },
        { cls: 0, lvl: 15, name: "Dirty Fighting", button: "Dirty Fight", energy: 30, target: true,
          desc: "Grants the Dirty Fighting ability: a cheap melee shot that, if it lands, stuns the foe for a turn and knocks its weapon away for 2.",
          impl: function (al, ho, a, t) {
              outFirst(S(a) + " " + v(a, "fight", "fights") + " dirty, going for the knees and the weapon hand!", a);
              var hp = P(function () { return t.HP() + t.shields(); }, 0);
              meleeOn(a, t);
              if (alive(t) && P(function () { return t.HP() + t.shields(); }, 0) < hp) {
                  P(function () { CA().applyStun(t, 1); });
                  P(function () { CA().applyDisarm(t, 2); });
                  out(cap(nameOf(t)) + " reels, dazed and disarmed!");
              }
          } },
        { cls: 0, lvl: 15, name: "Double Tap", button: "Double Tap", energy: 30, target: true,
          desc: "Grants the Double Tap ability: two quick shots at one foe, each 50% stronger if it's blinded, stunned or staggered.",
          impl: function (al, ho, a, t) {
              var open = P(function () { return t.hasStatusEffect("Blinded") || t.hasStatusEffect("Stunned") || t.hasStatusEffect("Staggered"); }, false);
              outFirst(S(a) + " " + v(a, "squeeze", "squeezes") + " off two quick shots" + (open ? " into an opening!" : "!"), a);
              rangedOn(a, t, { mult: open ? 1.5 : 1 });
              if (alive(t)) rangedOn(a, t, { mult: open ? 1.5 : 1 });
          } },
        // Tech Specialist
        { cls: 2, lvl: 14, name: "Overcharge Grid", button: "O.C. Grid", energy: 35, target: false,
          desc: "Grants the Overcharge Grid ability: a crackling web of electricity hits every foe (intelligence based).",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "throw", "throws") + " out a grid of emitters that light up with arcing current!", a);
              liveOf(ho).forEach(function (t) { hit(a, t, { electric: variance(techPower(a)) }); });
          } },
        { cls: 2, lvl: 14, name: "Repair Swarm", button: "Rep. Swarm", energy: 30, target: false,
          desc: "Grants the Repair Swarm ability: a cloud of micro-drones heals every ally 20% of their max HP and restores 30% of their shields, robots included.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "release", "releases") + " a buzzing swarm of repair drones over your side.", a);
              liveOf(al).forEach(function (c) {
                  var h = healHP(c, c.HPMax() * 0.2), s = healShield(c, c.shieldsMax() * 0.3);
                  out(cap(nameOf(c)) + ": +" + h + " HP, +" + s + " shields.");
              });
          } },
        { cls: 2, lvl: 15, name: "Gravity Well", button: "Grav. Well", energy: 35, target: false,
          desc: "Grants the Gravity Well ability: a gravity field drags every foe down, staggering them for 2 turns and knocking them off their feet.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "slap", "slaps") + " down a gravity generator, and the whole enemy side suddenly weighs twice as much!", a);
              liveOf(ho).forEach(function (t) {
                  P(function () { CA().applyStagger(t, 2); });
                  P(function () { if (CA().applyTrip) CA().applyTrip(t); });
              });
          } },
        { cls: 2, lvl: 15, name: "EMP Cascade", button: "EMP Casc.", energy: 40, target: true,
          desc: "Grants the EMP Cascade ability: a huge electric blast at one foe that wipes out its shields, double damage against robots.",
          impl: function (al, ho, a, t) {
              outFirst(S(a) + " " + v(a, "overload", "overloads") + " " + poss(a) + " gear and " + v(a, "dump", "dumps") + " the whole charge into " + nameOf(t) + "!", a);
              P(function () { t.shields(-t.shields()); });
              hit(a, t, { electric: variance(techPower(a) * (isRobot(t) ? 3.2 : 1.6)) });
          } },
        // Psionic
        { cls: 3, lvl: 14, name: "Mind Spike", button: "Mind Spike", energy: 25, target: true,
          desc: "Grants the Mind Spike ability: psionic damage to one foe that stuns it for a turn unless its will is stronger than yours.",
          impl: function (al, ho, a, t) {
              outFirst(S(a) + " " + v(a, "drive", "drives") + " a spike of pure thought into " + nameOf(t) + "’s head!", a);
              hit(a, t, { psionic: variance(psiPower(a)) });
              if (alive(t) && P(function () { return a.willpower() + roll(20) > t.willpower() + 10; }, false)) { P(function () { CA().applyStun(t, 1); }); out(cap(nameOf(t)) + " is stunned!"); }
          } },
        { cls: 3, lvl: 14, name: "Psychic Ward", button: "Psy. Ward", energy: 25, target: false,
          desc: "Grants the Psychic Ward ability: restores 25% of every ally's shields and shakes off stuns and lust stuns.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "wrap", "wraps") + " your side in a shimmering psychic ward.", a);
              liveOf(al).forEach(function (c) {
                  healShield(c, c.shieldsMax() * 0.25);
                  ["Stunned", "Lust Stunned"].forEach(function (k) { P(function () { if (c.hasStatusEffect(k)) c.removeStatusEffect(k); }); });
              });
          } },
        { cls: 3, lvl: 15, name: "Mass Suggestion", button: "Mass Sugg.", energy: 35, target: false,
          desc: "Grants the Mass Suggestion ability: fills every foe's head with filthy ideas for heavy lust damage, with a chance to leave them lust-stunned.",
          impl: function (al, ho, a) {
              outFirst(S(a) + " " + v(a, "broadcast", "broadcasts") + " a wave of very vivid suggestions at the enemy!", a);
              liveOf(ho).forEach(function (t) {
                  P(function () { t.lust(Math.round(variance(8 + a.intelligence() * 0.6))); });
                  if (roll(100) < 30) P(function () { CA().applyLustStun(t, 1); });
              });
          } },
        { cls: 3, lvl: 15, name: "Telekinetic Crush", button: "TK Crush", energy: 40, target: true,
          desc: "Grants the Telekinetic Crush ability: squeezes one foe in a telekinetic fist for heavy kinetic damage (willpower based).",
          impl: function (al, ho, a, t) {
              outFirst(S(a) + " " + v(a, "close", "closes") + " a fist, and " + nameOf(t) + " is crushed by an invisible grip!", a);
              hit(a, t, { kinetic: variance(psiPower(a) * 1.8) });
          } }
    ];
    var perksAdded = false, attacksAdded = false;
    function addPerkRecords() {
        if (perksAdded) return true;
        var D = window.TnPerkData, list = perkTable();
        if (!D || !list.length) return false;
        var Rec = list[0].constructor;
        NEW_PERKS.forEach(function (n) {
            if (recByName(n.name) && recByName(n.name).levelLimit === n.lvl) return;
            P(function () {
                var r = new Rec();
                r.perkName = n.name;
                r.perkShortName = n.name;
                r.perkDescription = n.desc;
                r.classLimit = n.cls;
                r.levelLimit = n.lvl;
                r.autoGained = false;
                D.insertPerkData(r);
            });
        });
        perksAdded = true;
        return true;
    }
    function addAttacks() {
        if (attacksAdded) return true;
        var C = CA(), SCA = window.TnSingleCombatAttack;
        if (!C || !SCA || !Array.isArray(C.a)) return false;
        NEW_PERKS.forEach(function (n) {
            if (C.a.some(function (x) { return x.RequiresPerk === n.name; })) return;
            var at = new SCA();
            at.ButtonName = n.button;
            at.TooltipTitle = n.name;
            at.TooltipBody = n.desc.replace(/^Grants the [^:]+ ability: /, "") + " Level " + n.lvl + " " + ["Smuggler", "Mercenary", "Tech Specialist", "Psionic"][n.cls] + " perk.";
            at.EnergyCost = n.energy;
            at.RequiresPerk = n.name;
            at.RequiresTarget = !!n.target;
            at.SetAttackTypeFlags(SCA.ATF_SPECIAL);
            at.Implementor = n.impl;
            at.ExtendedDisplayabilityCheck = function (c) { return modOn() && (!n.available || n.available(c)); };
            at.__tnCrewParty = n.name;
            C.a.push(at);
        });
        attacksAdded = true;
        return true;
    }

    // ---------------------------------------------------------------------------
    // Fighting copies of the crew
    // ---------------------------------------------------------------------------
    function applyPerkTo(c, name) {
        if (P(function () { return c.hasPerk(name); }, false)) return;
        var rec = recByName(name);
        P(function () {
            var sn = (rec && rec.getStorageName && rec.getStorageName()) || name;
            var vals = [0, 0, 0, 0];
            if (rec && rec.getStorageValue) for (var i = 0; i < 4; i++) vals[i] = Number(P(function () { return rec.getStorageValue(i); }, 0)) || 0;
            c.createPerk(sn, vals[0], vals[1], vals[2], vals[3], (rec && rec.perkDescription) || "");
        });
    }
    var GEAR_SLOTS = [
        { key: "meleeWeapon", label: "Melee", type: "MELEE_WEAPON" },
        { key: "rangedWeapon", label: "Ranged", type: "RANGED_WEAPON" },
        { key: "armor", label: "Armor", type: "ARMOR" },
        { key: "shield", label: "Shield", type: "SHIELD" },
        { key: "accessory", label: "Accessory", type: "ACCESSORY" },
        { key: "accessory2", label: "Accessory 2", type: "ACCESSORY", needs: "accessory2" },
        { key: "offhand", label: "Second Sword", type: "MELEE_WEAPON", only: "DANE" }
    ];
    function gearSlots(id) {
        var acc2 = P(function () { return "accessory2" in window.pc.inventory.equippedItems; }, false);
        return GEAR_SLOTS.filter(function (s) {
            if (s.only && s.only !== id) return false;
            if (s.needs === "accessory2" && !acc2) return false;
            return true;
        });
    }
    function itemFrom(saveObj) { return P(function () { return window.Serialization.loadSaveObject(JSON.parse(JSON.stringify(saveObj))); }, null); }
    // The game has no fighting Steph, so she's built from the game's plain Creature.
    var CreatureCtor = null;
    function creatureCtor() {
        if (CreatureCtor) return CreatureCtor;
        P(function () {
            var p = Object.getPrototypeOf(window.chars.PENNY);
            while (p) {
                var ok = P(function () { return new p.constructor().getClassName() === "Creature"; }, false);
                if (ok) { CreatureCtor = p.constructor; return; }
                p = Object.getPrototypeOf(p);
            }
        });
        return CreatureCtor;
    }
    function stephStage() { return P(function () { return window.tnStephBust(); }, 0) || 0; }
    function stephEp() { return P(function () { return window.tnStephEp(); }, 0) || 0; }
    function stephHas(part) { return P(function () { return !!window.tnStephHas(part); }, false); }
    function stephBust() { return P(function () { return window.stephBustDisplay(stephStage()); }, "") || "STEPH"; }
    function makeSteph() {
        var C = creatureCtor();
        if (!C) return null;
        return P(function () {
            var x = new C();
            x.short = "Steph"; x.a = ""; x.capitalA = ""; x.originalRace = "human";
            x.long = "Steph Irson, the Galactic Huntress, bow in hand.";
            x.level = 1;
            x.physiqueRaw = 4; x.reflexesRaw = 5; x.aimRaw = 6; x.intelligenceRaw = 3; x.willpowerRaw = 3; x.libidoRaw = 50;
            x.mf = function (m, f) { return f; };
            x.mfn = function (m, f) { return f; };
            // bustDisplay is a getter on the game's characters, so it is replaced on this copy only.
            P(function () { Object.defineProperty(x, "bustDisplay", { get: stephBust, configurable: true }); });
            P(function () { x.createVagina(); });
            var eq = x.inventory.equippedItems;
            eq.meleeWeapon = window.Serialization.loadSaveObject({ classInstance: "Knife", quantity: 1 });
            return x;
        }, null);
    }
    function buildCopy(id) {
        var src = real(id);
        if (!src) return null;
        var c = ROSTER[id].built ? makeSteph() : P(function () {
            var C = Object.getPrototypeOf(src).constructor;
            var x = new C();
            x.loadSaveObject(JSON.parse(JSON.stringify(src.getSaveObject())));
            // The game runs postLoad on every character it loads; it links the inventory and body back to their owner.
            if (typeof x.postLoad === "function") x.postLoad();
            if (x.inventory) x.inventory.owner = x;
            return x;
        }, null);
        if (!c) return null;
        c.__tnParty = id;
        // The game's own class number, so class checks in the game's ability code see her career.
        if (ROSTER[id].setClass) P(function () { c.characterClass = CAREER_CLASS[autoCareer(id)]; });
        var r = fol(id), lv = level(id), base = P(function () { return Number(src.level) || 1; }, 1);
        var gained = Math.max(0, lv - base);
        if (gained > 0) {
            var cs = statCareers(id);
            cs.forEach(function (career) {
                var w = STAT_WEIGHTS[career];
                Object.keys(w).forEach(function (k) {
                    P(function () { c[k] = (Number(c[k]) || 0) + Math.round(w[k] * gained / cs.length); });
                });
            });
            P(function () { c.level = lv; });
            // HPMax already grows with level and physique, so no extra HP bonus here.
        }
        autoPerksUpTo(id, lv).concat(r.perks).forEach(function (n) { applyPerkTo(c, n); });
        gearSlots(id).forEach(function (s) {
            if (s.key === "offhand" || !r.gear[s.key]) return;
            var it = itemFrom(r.gear[s.key]);
            if (it) P(function () { c.inventory.equippedItems[s.key] = it; });
        });
        // Followers with no weapon of their own fight with what nature gave them, not the game's "rock".
        if (id === "VARMINTPET") applyVarmintGender(c);
        if (id === "STEPH") P(function () {
            var eq = c.inventory.equippedItems;
            if (!eq.rangedWeapon || isEmptyItem(eq.rangedWeapon)) eq.rangedWeapon = window.Serialization.loadSaveObject({ classInstance: "PrimitiveBow", quantity: 1 });
            var profs = ["prof1", "prof2", "prof3", "prof4"].filter(function (k) { return huntHas(c, k); }).length;
            // Each Bow Proficiency adds 3 Aim, within the game's usual cap of 5 per level.
            c.aimRaw = Math.min((Number(c.aimRaw) || 0) + 3 * profs, 5 * (Number(c.level) || 1));
        });
        if (ROSTER[id].natural) P(function () {
            var eq = c.inventory.equippedItems;
            if (eq.meleeWeapon) return;
            var base = null;
            ["ANNO", "EITAN", "PAULETTE", "KASE"].some(function (k) { base = P(function () { return window.chars[k].inventory.equippedItems.meleeWeapon; }, null); return !!base; });
            if (!base) return;
            var W = new base.constructor();
            var n = ROSTER[id].natural;
            W.longName = n[0]; W.attackVerb = n[1]; W.attackNoun = n[1]; W.attack = n[2]; W.hasDynamicProperties = true;
            eq.meleeWeapon = W;
        });
        P(function () { c.HPRaw = c.HPMax(); });
        P(function () { c.shieldsRaw = c.shieldsMax(); });
        P(function () { c.energyRaw = c.energyMax(); });
        P(function () { c.lustRaw = c.lustMin(); });
        P(function () { if (c.removeStatusEffect) ["Stunned", "Paralyzed", "Lust Stunned", "Blinded"].forEach(function (k) { if (c.hasStatusEffect(k)) c.removeStatusEffect(k); }); });
        c.CombatAI = function (al, ho) { return partyTurn(c, al, ho); };
        return c;
    }

    // ---------------------------------------------------------------------------
    // Healer track in action
    // ---------------------------------------------------------------------------
    function healerScale(me, h) { return Math.max(0, (Number(me.level) || 1) - h.lvl); }
    function healDef(key) { return HEAL.filter(function (h) { return h.key === key; })[0]; }
    function canHeal(me, key) {
        var h = healDef(key);
        if (!h || h.lvl > (Number(me.level) || 1)) return false;
        if ((key === "revive" || key === "remedy") && usedOnce(me, key)) return false;
        return P(function () { return me.energy() >= h.energy; }, true);
    }
    function doHeal(me, key, allies, foes, target) {
        var h = healDef(key), s = healerScale(me, h), m = fightMemo(), nm = cap(nameOf(me));
        P(function () { me.energy(-h.energy); });
        var friends = liveOf(allies), people = friends.filter(function (c) { return !isRobot(c); });
        switch (key) {
            case "mist":
                outFirst(nm + " vents a cloud of cool, sweet-smelling mist over your side. <b>Healing Mist!</b>", me);
                m.fields = m.fields.filter(function (f) { return f.kind !== "mist"; });
                m.fields.push({ kind: "mist", amt: 10 + 5 * s, left: 3, src: me });
                people.forEach(function (c) { var g = healHP(c, 10 + 5 * s); if (g) out(cap(nameOf(c)) + " heals " + g + " HP."); });
                break;
            case "touch":
                if (!target || !alive(target)) target = friends.slice().sort(function (a, b) { return lowHP(a) - lowHP(b); })[0];
                if (!target) { outFirst(nm + " looks for someone to patch up, but nobody needs it.", me); break; }
                outFirst(nm + " zips over to " + (isPC(target) ? "you" : nameOf(target)) + " and lays on glowing hands. <b>Healer’s Touch!</b> (+" + healHP(target, 20 + 10 * s) + " HP)", me);
                break;
            case "arouse":
                outFirst(nm + " lobs a fizzing pink bomb into the enemy’s midst. <b>Arousing Mist!</b>", me);
                liveOf(foes).forEach(function (t) { P(function () { t.lust(15 + 10 * s); }); out(cap(nameOf(t)) + " flushes."); });
                break;
            case "poke":
                if (!target || isRobot(target)) target = liveOf(foes).filter(function (t) { return !isRobot(t) && !t.__tnPokeLeft; })[0];
                if (!target) { outFirst(nm + " can’t find a power point to poke: there’s nothing alive in there!", me); break; }
                outFirst(nm + " darts in and jabs " + nameOf(target) + " at three precise points. <b>Power Point Poke!</b> " + cap(nameOf(target)) + " can only make plain weapon attacks for a while.", me);
                poke(target, 3 + s);
                break;
            case "poison":
                outFirst(nm + " cracks a sickly green canister over the enemy. <b>Poison Mist!</b>", me);
                liveOf(foes).forEach(function (t) {
                    if (isRobot(t)) { out(cap(nameOf(t)) + " is a machine: the poison does nothing."); return; }
                    var d = 20 + s; P(function () { t.HP(-d); }); out(cap(nameOf(t)) + " chokes for " + d + " damage.");
                    addDot(t, { kind: "Poison Mist", hp: 3 + s, lust: 0, left: 3 + s, src: me });
                });
                break;
            case "lustpoison":
                outFirst(nm + " hurls a swirling pink-and-green bomb. <b>LustPoison Mist!</b>", me);
                liveOf(foes).forEach(function (t) {
                    P(function () { t.lust(32); });
                    if (!isRobot(t)) { P(function () { t.HP(-30); }); out(cap(nameOf(t)) + " gasps, flushed and sick (30 damage, 32 lust)."); }
                    else out(cap(nameOf(t)) + " shrugs off the poison, but the lust gets in (32 lust).");
                    addDot(t, { kind: "LustPoison Mist", hp: isRobot(t) ? 0 : 5 + s, lust: 5 + s, left: 5 + s, src: me });
                });
                break;
            case "regen":
                outFirst(nm + " seeds the air with glittering motes. <b>Regen Field!</b>", me);
                m.fields = m.fields.filter(function (f) { return f.kind !== "regen"; });
                m.fields.push({ kind: "regen", pct: 0.08 + 0.01 * s, left: 4, src: me });
                break;
            case "cleanse":
                outFirst(nm + " sprays a sharp, minty mist over everyone. <b>Antidote Mist!</b>", me);
                friends.forEach(function (c) { var n = cleanse(c); var g = isRobot(c) ? 0 : healHP(c, 10 + 5 * s); if (n || g) out(cap(nameOf(c)) + (n ? " feels clear-headed" : " feels better") + (g ? " (+" + g + " HP)." : ".")); });
                break;
            case "calm":
                outFirst(nm + " lets out a cool lavender haze. <b>Calming Mist!</b>", me);
                friends.forEach(function (c) { P(function () { c.lust(-(15 + 5 * s)); }); });
                break;
            case "sleep":
                outFirst(nm + " puffs a heavy, honey-scented fog at the enemy. <b>Drowsy Mist!</b>", me);
                liveOf(foes).forEach(function (t) {
                    if (isRobot(t)) return;
                    if (roll(100) < Math.min(95, 50 + 5 * s)) { P(function () { CA().applyStun(t, 1); }); out(cap(nameOf(t)) + " nods off!"); }
                    else out(cap(nameOf(t)) + " shakes it off.");
                });
                break;
            case "revive":
                var down = (allies || []).filter(function (c) { return !alive(c) && !isRobot(c); });
                if (target && alive(target)) target = null;
                target = target || down[0];
                if (!target) { outFirst(nm + " checks everyone over, but nobody is down.", me); P(function () { me.energy(h.energy); }); break; }
                markOnce(me, "revive");
                P(function () { target.HPRaw = Math.max(1, Math.round(target.HPMax() * Math.min(1, 0.25 + 0.05 * s))); });
                P(function () { if (target.lustRaw >= target.lustMax()) target.lustRaw = Math.round(target.lustMax() * 0.5); });
                outFirst(nm + " kneels over " + (isPC(target) ? "you" : nameOf(target)) + " and works fast. <b>Second Chance!</b> " + (isPC(target) ? "You’re" : cap(nameOf(target)) + " is") + " back on " + poss(target) + " feet!", me);
                break;
            case "repair":
                outFirst(nm + " releases a silver cloud of nanites. <b>Repair Nanites!</b>", me);
                friends.forEach(function (c) { var g = isRobot(c) ? healHP(c, 20 + 10 * s) : 0, sh = healShield(c, 15); if (g || sh) out(cap(nameOf(c)) + (g ? " is patched up (+" + g + " HP)" : " gets a shield top-up") + (sh ? ", +" + sh + " shields." : ".")); });
                break;
            case "barrier":
                outFirst(nm + " fills the air with charged particles. <b>Barrier Mist!</b>", me);
                friends.forEach(function (c) { healShield(c, 25 + 8 * s); });
                break;
            case "adrenal":
                outFirst(nm + " spritzes everyone with something that tingles. <b>Adrenaline Mist!</b>", me);
                friends.forEach(function (c) { P(function () { c.energy(20 + 5 * s); }); ["Staggered", "Tripped"].forEach(function (k) { P(function () { if (c.hasStatusEffect(k)) c.removeStatusEffect(k); }); }); });
                break;
            case "remedy":
                markOnce(me, "remedy");
                outFirst(nm + " lights up from the inside and floods the whole area with warm, golden mist. <b>Grand Remedy!</b>", me);
                friends.forEach(function (c) { cleanse(c); var g = healHP(c, c.HPMax() * 0.4); healShield(c, c.shieldsMax()); out(cap(nameOf(c)) + " +" + g + " HP, shields full."); });
                break;
        }
    }
    // ---------------------------------------------------------------------------
    // Huntress track in action
    // ---------------------------------------------------------------------------
    function huntScale(me, h) { return Math.max(0, (Number(me.level) || 1) - h.lvl); }
    function canHunt(me, key) {
        var h = huntDef(key);
        if (!h || h.passive || !huntHas(me, key) || !hasBow(me)) return false;
        return P(function () { return me.energy() >= h.energy; }, true);
    }
    function isBlinded(t) { return P(function () { return t.hasStatusEffect("Blinded") || t.isBlind(); }, false); }
    function bowMult(me) { return 1 + 0.1 * ["prof1", "prof2", "prof3", "prof4"].filter(function (k) { return huntHas(me, k); }).length; }
    // One bow shot with everything the track adds: proficiency, hiding, Ambush, Hunter's Mark.
    function huntShot(me, t, mult, opts) {
        opts = opts || {};
        var m = bowMult(me) * (mult || 1), memo = fightMemo(), note = "";
        var hidden = !!me.__tnHidden || !!opts.fromHiding;
        var ambush = huntHas(me, "ambush") && (hidden || isBlinded(t));
        if (ambush) { m *= 2; note = "<b>Ambush!</b> "; }
        else if (hidden) { m *= 1.5; note = "From cover! "; }
        if (!opts.keepHidden) me.__tnHidden = false;
        if (memo.mark && memo.mark === t) m *= 1.3;
        if (note) out(note);
        return rangedOn(me, t, { mult: m });
    }
    function huntDot(me, t, kind, hp, lust, turns) {
        if (huntHas(me, "barbs")) { turns += 2; hp = Math.round(hp * 1.5); lust = Math.round(lust * 1.5); }
        addDot(t, { kind: kind, hp: hp, lust: lust, left: turns });
    }
    function doHunt(me, key, live, target) {
        var h = huntDef(key), s = huntScale(me, h), nm = cap(nameOf(me)), memo = fightMemo();
        if (!target || !alive(target)) target = steeleTarget(live) || weakest(live);
        P(function () { me.energy(-h.energy); });
        switch (key) {
            case "poison":
                outFirst(nm + " nocks an arrow with a dark, glistening head and lets it fly at " + nameOf(target) + ". <b>Poisoned Arrows!</b>", me);
                if (huntShot(me, target, 1) !== false && alive(target)) {
                    if (isRobot(target)) out("The venom just beads on " + nameOf(target) + "’s plating.");
                    else { huntDot(me, target, "poison", 5 + s, 0, 3); out(cap(nameOf(target)) + " is poisoned!"); }
                }
                break;
            case "aphro":
                outFirst(nm + " draws a pink-tipped arrow and puts it into " + nameOf(target) + ". <b>Aphrodisiac Arrows!</b>", me);
                if (huntShot(me, target, 1) !== false && alive(target)) {
                    P(function () { target.lust(15 + 5 * s); });
                    huntDot(me, target, "aphrodisiac", 0, 5, 3);
                    out(cap(nameOf(target)) + " flushes hot.");
                }
                break;
            case "hide":
                me.__tnHidden = true;
                outFirst(nm + " drops low and melts into the nearest cover. <b>Hunter’s Hide!</b> Her next shot comes from hiding.", me);
                break;
            case "pin":
                outFirst(nm + " aims low. <b>Pinning Shot!</b>", me);
                if (huntShot(me, target, 1) !== false && alive(target)) {
                    P(function () { CA().applyStagger(target, 2); });
                    P(function () { if (CA().applyTrip) CA().applyTrip(target); });
                    out(cap(nameOf(target)) + " is pinned in place!");
                }
                break;
            case "blind":
                outFirst(nm + " fires a flash-tipped arrow at " + nameOf(target) + "’s face. <b>Flash Arrow!</b>", me);
                if (huntShot(me, target, 1) !== false && alive(target)) {
                    if (P(function () { return target.hasBlindImmunity(); }, false)) out(cap(nameOf(target)) + " doesn’t even blink.");
                    else { P(function () { CA().applyBlind(target, 2 + Math.floor(s / 3)); }); out(cap(nameOf(target)) + " can’t see a thing!"); }
                }
                break;
            case "volley":
                outFirst(nm + " nocks three arrows at once and sweeps the bow across the field. <b>Volley!</b>", me);
                live.forEach(function (t, n) { if (alive(t)) huntShot(me, t, 0.7, { keepHidden: n < live.length - 1 }); });
                me.__tnHidden = false;
                break;
            case "mark":
                memo.mark = target;
                outFirst(nm + " studies " + nameOf(target) + " and calls out where to hit. <b>Hunter’s Mark!</b> Her shots at it hit harder for the rest of the fight.", me);
                break;
            case "boom":
                outFirst(nm + " pulls a fat, blinking arrow from the bottom of her quiver. <i>“Fire in the hole!”</i> <b>Explosive Arrows!</b>", me);
                huntShot(me, target, 1.5);
                live.forEach(function (t) { if (t !== target && alive(t)) { out("The blast catches " + nameOf(t) + "!"); rangedOn(me, t, { mult: bowMult(me) * 0.75 }); } });
                if (alive(target)) { addDot(target, { kind: "fire", hp: 6 + 2 * s, lust: 0, left: 3 }); out(cap(nameOf(target)) + " is on fire!"); }
                break;
        }
    }
    function huntPick(me, live) {
        if (!hasBow(me)) return null;
        var memo = fightMemo();
        var big = live.slice().sort(function (a, b) { return P(function () { return b.HP() - a.HP(); }, 0); })[0];
        if (live.length >= 2 && canHunt(me, "boom") && roll(2) === 0) return { key: "boom", target: big };
        if (live.length >= 3 && canHunt(me, "volley")) return { key: "volley" };
        if (me.__tnHidden) return null;
        var blinded = live.filter(isBlinded);
        if (blinded.length && huntHas(me, "ambush")) return { key: "shot", target: weakest(blinded) };
        if (canHunt(me, "mark") && !(memo.mark && alive(memo.mark)) && big && P(function () { return big.HPMax() > 2 * window.pc.HPMax(); }, false)) return { key: "mark", target: big };
        var opts = [];
        var clean = live.filter(function (t) { return !dotsOn(t).length; });
        var meat = clean.filter(function (t) { return !isRobot(t); });
        if (meat.length && canHunt(me, "poison")) opts.push({ key: "poison", target: weakest(meat) });
        if (clean.length && canHunt(me, "aphro")) opts.push({ key: "aphro", target: clean[0] });
        if (canHunt(me, "blind")) { var seeing = live.filter(function (t) { return !isBlinded(t) && !P(function () { return t.hasBlindImmunity(); }, false); }); if (seeing.length) opts.push({ key: "blind", target: big && seeing.indexOf(big) >= 0 ? big : seeing[0] }); }
        if (canHunt(me, "pin") && roll(3) === 0) opts.push({ key: "pin", target: big });
        if (canHunt(me, "hide") && roll(3) === 0) opts.push({ key: "hide" });
        if (opts.length && roll(100) < 60) return pick(opts);
        return null;
    }
    // ---------------------------------------------------------------------------
    // Assassin track in action
    // ---------------------------------------------------------------------------
    function canAssn(me, key) {
        var h = assnDef(key);
        if (!h || h.passive || !assnHas(me, key)) return false;
        if (h.ranged && !hasRanged(me)) return false;
        if (key === "subdue" && usedOnce(me, "subdue")) return false;
        if (me.__tnAloft && key !== "dive") return false;
        return P(function () { return me.energy() >= h.energy; }, true);
    }
    function fervor(me) { return assnHas(me, "fervor") && lowHP(me) < 0.5 ? 1.25 : 1; }
    function aMelee(me, t, mult) { return meleeOn(me, t, { mult: mult * fervor(me) }); }
    function aRanged(me, t, mult) { return hasRanged(me) ? rangedOn(me, t, { mult: mult * fervor(me) }) : meleeOn(me, t, { mult: mult * fervor(me) }); }
    function trip(t) { P(function () { if (CA().applyTrip) CA().applyTrip(t); else CA().applyStagger(t, 1); }); }
    // Her dive after Take Flight. Runs instead of her turn while she's up in the air.
    function assnDive(me, live) {
        me.__tnAloft = false;
        var t = steeleTarget(live) || weakest(live);
        outFirst(cap(nameOf(me)) + " cuts her jets and drops out of the air like a black spear, blade first, straight onto " + nameOf(t) + ".", me);
        aMelee(me, t, 1.75);
    }
    function doAssn(me, key, live, target) {
        var h = assnDef(key), s = Math.max(0, (Number(me.level) || 1) - h.lvl), nm = cap(nameOf(me));
        if (!target || !alive(target)) target = steeleTarget(live) || weakest(live);
        P(function () { me.energy(-h.energy); });
        var T = cap(nameOf(target));
        switch (key) {
            case "tridart":
                outFirst(nm + " flicks her wrist and three thin darts hiss out at " + nameOf(target) + ". <b>Tri-Dart!</b>", me);
                [0, 1, 2].forEach(function () { if (alive(target)) aRanged(me, target, 0.4); });
                if (alive(target) && !isRobot(target)) { addDot(target, { kind: "toxin", hp: 3 + Math.floor(s / 2), lust: 0, left: 3 }); out(T + " is poisoned!"); }
                break;
            case "double":
                outFirst(nm + " snaps her pistol up and fires twice before anyone can blink. <b>Double Tap!</b>", me);
                aRanged(me, target, 0.7); if (alive(target)) aRanged(me, target, 0.7);
                break;
            case "rend":
                outFirst(nm + " drags her frosted blade through " + nameOf(target) + " in one long, ugly cut. <b>Rend!</b>", me);
                if (aMelee(me, target, 1.2) !== false && alive(target) && !isRobot(target)) { addDot(target, { kind: "bleeding", hp: 4 + s, lust: 0, left: 3 }); out(T + " is bleeding!"); }
                break;
            case "haymaker":
                outFirst(nm + " winds up and throws her whole body behind one huge punch. <b>Haymaker!</b>", me);
                if (aMelee(me, target, 1.3) !== false && alive(target)) { trip(target); out(T + " is knocked off " + P(function () { return target.mfn("his", "her", "its"); }, "its") + " feet!"); }
                break;
            case "cross":
                outFirst(nm + " crosses her blade back and forth in an X. <b>Cross Strike!</b>", me);
                aMelee(me, target, 0.9); if (alive(target)) aMelee(me, target, 0.9);
                break;
            case "sweep":
                outFirst(nm + " drops low and spins, one long leg scything through everything in reach. <b>Leg Sweep!</b>", me);
                live.forEach(function (t) { if (!alive(t)) return; if (aMelee(me, t, 0.5) !== false && alive(t)) { trip(t); out(cap(nameOf(t)) + " goes down!"); } });
                break;
            case "charge":
                outFirst(nm + "’s pistol whines as she holds the trigger, then cracks like thunder. <b>Charge Shot!</b>", me);
                if (aRanged(me, target, 1.6) !== false && alive(target)) { P(function () { CA().applyStun(target, 1); }); out(T + " is stunned!"); }
                break;
            case "cracker":
                outFirst(nm + " grabs " + nameOf(target) + " by the collar and drives her forehead into its face. <b>Head Cracker!</b>", me);
                if (aMelee(me, target, 1.1) !== false && alive(target)) { P(function () { CA().applyStun(target, 1); }); P(function () { CA().applyStagger(target, 2); }); out(T + " reels, stunned!"); }
                break;
            case "grapnel":
                outFirst(nm + " fires a barbed line into " + nameOf(target) + " and hauls on it with both hands. <b>Grapnel Dart!</b>", me);
                if (aRanged(me, target, 0.8) !== false && alive(target)) { trip(target); P(function () { CA().applyStagger(target, 2); }); out(T + " is yanked off balance!"); }
                break;
            case "flurry":
                outFirst(nm + "’s blade becomes a white blur. <b>Flurry!</b>", me);
                [0, 1, 2, 3].forEach(function () { if (alive(target)) aMelee(me, target, 0.55); });
                break;
            case "flight":
                me.__tnAloft = true;
                outFirst(nm + "’s suit roars and she rockets up out of reach, circling over the fight. <b>Take Flight!</b> She’ll dive on her next turn.", me);
                break;
            case "magdump":
                outFirst(nm + " holds her pistol sideways and sweeps it across the whole field until the slide locks back. <b>Mag Dump!</b>", me);
                live.forEach(function (t) { if (!alive(t)) return; if (aRanged(me, t, 0.6) !== false && alive(t)) P(function () { CA().applyStagger(t, 1); }); });
                break;
            case "garrote":
                outFirst(nm + " slips behind " + nameOf(target) + " and loops her wire around its throat. <b>Garrote!</b>", me);
                if (isRobot(target)) { out("There’s no throat to choke on " + nameOf(target) + ". She lets go with a disgusted grunt."); break; }
                P(function () { CA().applyStun(target, 2); });
                addDot(target, { kind: "choking", hp: Math.max(5, Math.round(P(function () { return target.HPMax(); }, 100) * 0.08)), lust: 0, left: 2 });
                out(T + " is choking!");
                break;
            case "subdue":
                markOnce(me, "subdue");
                if (lowHP(target) < 0.35) {
                    outFirst(nm + " closes in on " + nameOf(target) + ", hooks an arm around its neck and squeezes until it stops moving. <b>Subdue!</b>", me);
                    P(function () { target.HP(-target.HP()); });
                    out(T + " is out of the fight!");
                } else {
                    outFirst(nm + " doesn’t wait for " + nameOf(target) + " to weaken. She hits it with everything she has. <b>Subdue!</b>", me);
                    aMelee(me, target, 2);
                }
                break;
        }
    }
    function assnPick(me, live) {
        if (me.__tnAloft) return { key: "dive" };
        var low = live.filter(function (t) { return lowHP(t) < 0.35; });
        if (low.length && canAssn(me, "subdue")) return { key: "subdue", target: weakest(low) };
        if (live.length >= 2 && canAssn(me, "magdump") && roll(2) === 0) return { key: "magdump" };
        if (live.length >= 2 && canAssn(me, "sweep") && roll(3) === 0) return { key: "sweep" };
        var tgt = steeleTarget(live) || weakest(live);
        var opts = ["tridart", "double", "rend", "haymaker", "cross", "charge", "cracker", "grapnel", "flurry", "flight", "garrote"].filter(function (k) {
            if (!canAssn(me, k)) return false;
            if ((k === "garrote" || k === "rend" || k === "tridart") && isRobot(tgt)) return false;
            if ((k === "garrote" || k === "rend" || k === "tridart") && dotsOn(tgt).length) return false;
            return true;
        });
        if (opts.length && roll(100) < 65) return { key: pick(opts), target: tgt };
        return null;
    }
    // Opening Shot: one free arrow as the fight starts, before anyone moves.
    function openingShots() {
        partyInFight().forEach(function (me) {
            if (!huntHas(me, "opening") || !hasBow(me) || !alive(me)) return;
            var live = liveOf(P(function () { return CM().getHostileActors(); }, []));
            if (!live.length) return;
            var t = live.slice().sort(function (a, b) { return P(function () { return b.HP() - a.HP(); }, 0); })[0];
            out(cap(nameOf(me)) + " already has an arrow on the string. Before anyone else can move, she lets it fly at " + nameOf(t) + ". <b>Opening Shot!</b>");
            huntShot(me, t, 1, { fromHiding: huntHas(me, "ambush") });
        });
    }
    function addDot(t, d) {
        var m = fightMemo();
        m.dots.forEach(function (x) { if (x.target === t && x.kind === d.kind) x.left = 0; });
        d.target = t; d.lastHP = P(function () { return t.HP(); }, 0);
        m.dots.push(d);
    }
    function poke(t, turns) {
        t.__tnPokeLeft = turns;
        if (t.__tnPokeOrig) return;
        t.__tnPokeOrig = t.CombatAI;
        t.CombatAI = function (al, ho) {
            if (t.__tnPokeLeft > 0) {
                t.__tnPokeLeft--;
                plainAttack(t, ho);
                if (t.__tnPokeLeft <= 0) { t.CombatAI = t.__tnPokeOrig; t.__tnPokeOrig = null; out(cap(nameOf(t)) + "’s power points recover."); }
                return;
            }
            return t.__tnPokeOrig.apply(this, arguments);
        };
    }
    function plainAttack(t, enemies) {
        var target = P(function () { return CA().GetBestPotentialTarget(enemies); }, null) || liveOf(enemies)[0];
        if (!target) return;
        if (hasRanged(t) && roll(2)) P(function () { CA().RangedAttack(t, target); });
        else P(function () { CA().MeleeAttack(t, target); });
    }
    // Once a round, before your side acts: lingering mists heal, poisons tick.
    function tickRound(cc) {
        var m = fightMemo(), lines = [];
        var friends = liveOf(P(function () { return cc.friendlies; }, []));
        m.fields.forEach(function (f) {
            if (f.left <= 0) return;
            f.left--;
            friends.forEach(function (c) {
                if (isRobot(c)) return;
                var g = f.kind === "mist" ? healHP(c, f.amt) : healHP(c, c.HPMax() * f.pct);
                if (g) lines.push((f.kind === "mist" ? "The healing mist" : "The regen field") + " gives " + (isPC(c) ? "you" : nameOf(c)) + " " + g + " HP.");
            });
        });
        m.dots.forEach(function (d) {
            if (d.left <= 0) return;
            var t = d.target;
            if (!alive(t)) { d.left = 0; return; }
            var hpNow = P(function () { return t.HP(); }, 0);
            if (d.hp && hpNow > d.lastHP) { d.left = 0; lines.push(cap(nameOf(t)) + " heals up and clears the " + d.kind + " out of " + P(function () { return t.mfn("his", "her", "its"); }, "its") + " system."); return; }
            d.left--;
            if (d.hp) P(function () { t.HP(-d.hp); });
            if (d.lust) P(function () { t.lust(d.lust); });
            d.lastHP = P(function () { return t.HP(); }, 0);
            lines.push(cap(nameOf(t)) + " suffers from the " + d.kind + (d.hp ? " (" + d.hp + " damage" + (d.lust ? ", " + d.lust + " lust)" : ")") : " (" + d.lust + " lust)") + ".");
        });
        if (lines.length) out(lines.join("\n"));
    }

    // ---------------------------------------------------------------------------
    // A follower's turn: Steele's order, or their own pick
    // ---------------------------------------------------------------------------
    var orders = {};
    var SKIP_SPECIALS = ["Drink Milk", "Use Biostimpack", "Musk Cloud", "Dong Doctor", "Goozooka", "Resin", "Pollen Veil", "Shriek", "Echolocation", "P. Sand", "F. Grenade", "Headbutt", "Force Darts", "P. Shock", "Lust Grenade", "Pummel", "Take Cover", "Stealth Field", "Deploy Turret"];
    function specialsFor(me) {
        return P(function () {
            return CA().a.filter(function (at) {
                if (!at.RequiresPerk || SKIP_SPECIALS.indexOf(at.ButtonName) >= 0) return false;
                return P(function () { return at.IsDisplayable(me) && at.IsAvailable(me); }, false);
            });
        }, []) || [];
    }
    function steeleTarget(live) {
        var t = P(function () { return CM().getTarget(); }, null);
        return (t && live.indexOf(t) >= 0) ? t : null;
    }
    function weakest(live) { return live.slice().sort(function (a, b) { return lowHP(a) - lowHP(b); })[0]; }
    function canMelee(me, t) {
        return P(function () {
            if (!t.isFlying() || t.isImmobilized() || me.isFlying() || me.hasPerk("Lunge")) return true;
            var w = me.inventory.meleeWeapon || me.inventory.equippedItems.meleeWeapon;
            return !!(w && w.hasFlag && w.hasFlag(GLOBAL.ITEM_FLAG_HITS_FLYING));
        }, true);
    }
    function basicAttack(me, live, target) {
        target = target || steeleTarget(live) || weakest(live);
        if (!target) return;
        if (!hasRanged(me) && !canMelee(me, target)) {
            // Can't reach a flyer: swing at someone on the ground instead, or wait for an opening.
            var ground = live.filter(function (t) { return canMelee(me, t); });
            if (ground.length) target = weakest(ground);
            else {
                out(cap(nameOf(me)) + " can’t reach anyone up there and stays close, waiting for an opening.");
                return;
            }
        }
        var useRanged = hasRanged(me) && (!canMelee(me, target) || P(function () { return me.aim() >= me.physique() || me.isMeleeDisarmed(); }, false));
        if (useRanged && me.__tnParty === "STEPH" && hasBow(me)) huntShot(me, target, 1);
        else if (useRanged) P(function () { CA().RangedAttack(me, target); });
        else {
            P(function () { CA().MeleeAttack(me, target); });
            if (me.__tnParty === "DANE" && fol("DANE").gear.offhand && alive(target)) {
                out("Dane’s second shock blade follows right behind the first!");
                meleeOn(me, target);
            }
        }
    }
    function useSpecial(me, at, allies, live, target) {
        if (at.RequiresTarget) target = target && alive(target) ? target : (steeleTarget(live) || weakest(live));
        P(function () { at.execute(allies, live, me, target || null); });
    }
    function healerPick(me, allies, live) {
        var friends = liveOf(allies), people = friends.filter(function (c) { return !isRobot(c); });
        var downed = (allies || []).filter(function (c) { return !alive(c) && !isRobot(c); });
        var m = fightMemo();
        var hasField = function (k) { return m.fields.some(function (f) { return f.kind === k && f.left > 0; }); };
        if (downed.length && canHeal(me, "revive")) return { key: "revive", target: downed[0] };
        var hurt = friends.filter(function (c) { return lowHP(c) < 0.5; });
        if (hurt.length >= 2 && canHeal(me, "remedy")) return { key: "remedy" };
        if (hurt.length && canHeal(me, "touch")) return { key: "touch", target: weakest(hurt) };
        var scraped = people.filter(function (c) { return lowHP(c) < 0.8; });
        if (scraped.length >= 2 && canHeal(me, "regen") && !hasField("regen")) return { key: "regen" };
        if (scraped.length >= 1 && canHeal(me, "mist") && !hasField("mist")) return { key: "mist" };
        if (friends.some(function (c) { return isRobot(c) && lowHP(c) < 0.6; }) && canHeal(me, "repair")) return { key: "repair" };
        if (friends.some(function (c) { return BAD_EFFECTS.some(function (k) { return P(function () { return c.hasStatusEffect(k); }, false); }); }) && canHeal(me, "cleanse")) return { key: "cleanse" };
        if (friends.some(function (c) { return P(function () { return c.lust() / c.lustMax() > 0.6; }, false); }) && canHeal(me, "calm")) return { key: "calm" };
        if (friends.some(function (c) { return P(function () { return c.shields() < c.shieldsMax() * 0.4; }, false); }) && canHeal(me, "barrier") && roll(2)) return { key: "barrier" };
        var offense = [];
        var pokeable = live.filter(function (t) { return !isRobot(t) && !t.__tnPokeLeft; });
        if (pokeable.length && canHeal(me, "poke") && roll(3) === 0) offense.push({ key: "poke", target: pokeable[0] });
        var clean = live.filter(function (t) { return !dotsOn(t).length; });
        if (clean.length && canHeal(me, "lustpoison")) offense.push({ key: "lustpoison" });
        else if (clean.some(function (t) { return !isRobot(t); }) && canHeal(me, "poison")) offense.push({ key: "poison" });
        if (canHeal(me, "arouse")) offense.push({ key: "arouse" });
        if (live.length >= 2 && canHeal(me, "sleep") && roll(3) === 0) offense.push({ key: "sleep" });
        if (offense.length && roll(100) < 65) return pick(offense);
        return null;
    }
    // ---------------------------------------------------------------------------
    // Tease order: the game's own tease formula (10 + level + half sexiness, capped at 30% of
    // the foe's lust max + lust defense, 0.7x per level the foe has on them), tease damage
    // through the game's damage system so resistances count, and the same Charmed rule as
    // Steele's teases. The roll is the game's: tease skill / 2 + d20 against willpower / 2 + 10.
    // ---------------------------------------------------------------------------
    var NO_TEASE = { TIKA: "Tika is a nurse droid. Teasing isn’t in her programming.", VARMINTPET: "Your varmint has no idea how to tease anyone." };
    function teaseBlock(me) {
        var id = me && me.__tnParty;
        if (id && NO_TEASE[id]) return NO_TEASE[id];
        if (P(function () { return me.hasStatusEffect("Tease Lock"); }, false)) return cap(nameOf(me)) + " can’t tease right now.";
        return "";
    }
    function canTease(me) { return !teaseBlock(me); }
    function plural(t) { return P(function () { return !!t.isPlural; }, false); }
    function vs(t, one, many) { return plural(t) ? many : one; }
    function teaseLine(me, t) {
        var N = cap(nameOf(me)), T = nameOf(t), my = poss(me);
        var tits = P(function () { return me.biggestTitSize(); }, 0) > 2;
        var cock = P(function () { return me.hasCock(); }, false), pussy = P(function () { return me.hasVagina(); }, false);
        var lines = [
            N + " blows " + T + " a kiss and follows it with a slow, knowing wink.",
            N + " looks " + T + " up and down, slowly, and makes sure " + T + " " + vs(t, "notices", "notice") + ".",
            N + " turns side-on and gives " + T + " a long, playful wiggle of " + my + " backside."
        ];
        if (tits) lines.push(N + " pushes " + my + " chest out and gives it a slow shake for " + T + ", smiling the whole time.");
        if (cock) lines.push(N + " runs a hand down to " + my + " crotch and gives the bulge there a slow, shameless squeeze, eyes locked on " + T + ".");
        else if (pussy) lines.push(N + " trails a hand down " + my + " body and lower, letting out a soft, needy sound in " + T + "’s direction.");
        return pick(lines);
    }
    function teaseDamage(me, t) {
        var f = 10 + (Number(me.level) || 1) + P(function () { return me.sexiness(); }, 0) / 2;
        f += P(function () { return me.statusEffectv4("Heat"); }, 0) || 0;
        var w = Math.round(P(function () { return t.lustMax(); }, 100) / 100 * 30) + P(function () { return t.lustDef(); }, 0);
        if (P(function () { return t.isParalyzed(); }, false)) f *= 1.25;
        if (P(function () { return t.isTripped(); }, false)) f *= 1.25;
        for (var gap = (Number(t.level) || 1) - (Number(me.level) || 1); gap > 0; gap--) f *= 0.7;
        return { f: Math.max(0, Math.min(f, w)), w: w };
    }
    // Tease Restore (TN_TeaseRestore) brings back the Flash game's tease rules for Steele.
    // When it's on, crewmates follow its "Classic hit chance" and "Ignore enemy lust defense"
    // switches too. Its practice damage can't apply: only Steele has tease practice counts.
    function restorePart(key) {
        if (P(function () { return data().opts.crewRestore === false; }, false)) return false;
        var tr = window.tnTeaseRestore;
        var s = tr && typeof tr.settings === "function" ? P(function () { return tr.settings(); }, null) : null;
        return !!(s && s.active !== false && s[key] === true);
    }
    function classicTeaseRoll(me, t) {
        var bonus = 0;
        if (P(function () { return me.hasPheromones(true); }, false)) bonus += Number(P(function () { return me.pheromoneLevel(true); }, 0)) || 0;
        var defend = (Number(P(function () { return t.willpower(); }, 0)) || 0) / 2 + roll(20) + 1;
        var attack = (Number(me.level) || 1) * 2.5 + 10 + (Number(P(function () { return me.sexiness(); }, 0)) || 0) + bonus;
        return defend <= attack;
    }
    function teaseRoll(me, t) {
        var bonus = P(function () { return t.isTripped() || t.isStaggered(); }, false) ? 10 : 0;
        var skill = P(function () { return me.teaseSkill(); }, 0), resist = P(function () { return t.teaseResistSkill(); }, 0);
        if (skill / 2 + roll(20) + 1 + bonus >= resist / 2 + 10) return true;
        // Like Tease Restore does for Steele: a miss gets the old Flash roll too.
        return restorePart("hit") && classicTeaseRoll(me, t);
    }
    // Runs fn with Tease Restore's lust defense hook skipping this target's defense once,
    // the same way it does for Steele's own teases.
    function withoutLustDef(t, fn) {
        var hook = window.tnTeaseLustDef;
        if (!restorePart("lustDef") || typeof hook !== "function") return fn();
        var used = false;
        window.tnTeaseLustDef = function (def, target) {
            if (!used && target === t) { used = true; return 0; }
            return hook(def, target);
        };
        try { return fn(); } finally { window.tnTeaseLustDef = hook; }
    }
    function crewTease(me, t) {
        if (!t || !alive(t)) return;
        var T = cap(nameOf(t));
        outFirst(teaseLine(me, t), me);
        if (P(function () { return t.isLustImmune === true; }, false)) { out("<b>" + T + " " + vs(t, "doesn’t", "don’t") + " seem to care for the display.</b>"); return; }
        var charmed = P(function () { return t.hasStatusEffect("Charmed"); }, false);
        if (!charmed && !teaseRoll(me, t)) { out(T + " " + vs(t, "resists", "resist") + " " + nameOf(me) + "’s display... this time."); return; }
        var d = teaseDamage(me, t);
        P(function () {
            if (d.f === d.w && !charmed) t.createStatusEffect("Charmed", 0, 0, 0, 0, false, "Icon_Charmed", "The next tease attack cannot be resisted.", true, 0, GLOBAL.STATUS_BAD);
            else if (charmed) t.removeStatusEffect("Charmed");
        });
        out(T + " " + vs(t, "flushes", "flush") + ", eyes lingering on " + nameOf(me) + ".");
        P(function () { withoutLustDef(t, function () { window.applyDamage({ baseDamage: damageCollection({ tease: d.f }), attacker: me, target: t, outputMinimal: true, special: "TEASE" }); }); });
    }
    function partyTurn(me, allies, foes) {
        var live = liveOf(foes);
        if (!live.length) return;
        var id = me.__tnParty, r = fol(id), o = orders[id];
        orders[id] = null;
        if (!modOn()) { basicAttack(me, live); return; }
        if (o) {
            if (o.kind === "guard") { outFirst(cap(nameOf(me)) + " stays on guard, watching your back.", me); return; }
            if (o.kind === "melee" || o.kind === "ranged") {
                var t = o.target && alive(o.target) ? o.target : (steeleTarget(live) || weakest(live));
                if (o.kind === "ranged" && me.__tnParty === "STEPH" && hasBow(me)) huntShot(me, t, 1);
                else if (o.kind === "ranged" && hasRanged(me)) P(function () { CA().RangedAttack(me, t); });
                else basicAttack(me, live, t);
                return;
            }
            if (o.kind === "tease" && canTease(me)) { crewTease(me, o.target && alive(o.target) ? o.target : (steeleTarget(live) || weakest(live))); return; }
            if (o.kind === "heal" && canHeal(me, o.key)) { doHeal(me, o.key, allies, live, o.target); return; }
            if (o.kind === "hunt" && canHunt(me, o.key)) { doHunt(me, o.key, live, o.target && alive(o.target) ? o.target : null); return; }
            if (me.__tnAloft) { assnDive(me, live); return; }
            if (o.kind === "assn" && canAssn(me, o.key)) { doAssn(me, o.key, live, o.target && alive(o.target) ? o.target : null); return; }
            if (o.kind === "special") {
                var at = specialsFor(me).filter(function (x) { return x.ButtonName === o.name; })[0];
                if (at) { useSpecial(me, at, allies, live, o.target); return; }
            }
            // The order can't be carried out any more (no energy, target gone): fall through.
        }
        if (me.__tnAloft) { assnDive(me, live); return; }
        if (r.mode === "orders" && !o) { basicAttack(me, live); return; }
        if (ROSTER[id].careers.indexOf("heal") >= 0) {
            var hp = healerPick(me, allies, live);
            if (hp) { doHeal(me, hp.key, allies, live, hp.target); return; }
        }
        if (ROSTER[id].careers.indexOf("hunt") >= 0) {
            var hu = huntPick(me, live);
            if (hu && hu.key === "shot") { outFirst(cap(nameOf(me)) + " lines up on " + nameOf(hu.target) + " while it can’t see her.", me); huntShot(me, hu.target, 1); return; }
            if (hu) { doHunt(me, hu.key, live, hu.target); return; }
        }
        if (ROSTER[id].careers.indexOf("assn") >= 0) {
            var as = assnPick(me, live);
            if (as && as.key === "dive") { assnDive(me, live); return; }
            if (as) { doAssn(me, as.key, live, as.target); return; }
        }
        var sp = specialsFor(me);
        if (sp.length && roll(100) < 35) { useSpecial(me, pick(sp), allies, live); return; }
        basicAttack(me, live);
    }

    // ---------------------------------------------------------------------------
    // Hooks into the fight
    // ---------------------------------------------------------------------------
    function partyInFight() {
        return P(function () { return CM().getFriendlyActors().filter(function (c) { return c && c.__tnParty; }); }, []) || [];
    }
    function shouldJoin() {
        if (!modOn() || !data().opts.join) return false;
        // Ground fights only: Steele is one of the friendly actors (in ship fights the ships are).
        var cc = container();
        if (!cc || !Array.isArray(cc.friendlies)) return false;
        if (window.__tnDaneSpar) return false;
        if (P(function () { return CM().hasEnemyOfClass("Celise"); }, false)) return false;
        return cc.friendlies.indexOf(window.pc) >= 0;
    }
    function freeSlot(list) {
        for (var i = 0; i < list.length; i++) if (!P(function () { return window.hasButton(list[i]); }, false)) return list[i];
        return -1;
    }
    function hookContainer(cc) {
        if (!cc || cc.__tnPartyHooked) return;
        cc.__tnPartyHooked = true;
        wrap(cc, "generateCombatMenu", "__tnParty", function (orig) {
            return function () {
                var res = orig.apply(this, arguments);
                try {
                    var pc = window.pc;
                    if (partyInFight().length && modOn() && !(pc.isStunned() || pc.isParalyzed() || pc.isGrappled())) {
                        var slot = freeSlot([12, 13, 11, 10]);
                        if (slot >= 0) window.addButton(slot, "Party", partyCombatMenu, "Your Party", "Give your crew their orders for this round, switch them between Orders and Own Thing, or hear what they think of this fight.\n\nThis doesn't use up your turn.");
                    }
                } catch (err) { dbg("menu: " + err); }
                return res;
            };
        });
        wrap(cc, "earnXP", "__tnParty", function (orig) {
            return function () {
                var res = orig.apply(this, arguments);
                try {
                    if (modOn()) {
                        var lines = awardXP();
                        if (lines.length) res = String(res == null ? "" : res) + lines.map(function (l) { return '<div class="change_xp">' + l + "</div>"; }).join("");
                    }
                } catch (err) { dbg("xp report: " + err); }
                return res;
            };
        });
        wrap(cc, "applyFriendlyActions", "__tnParty", function (orig) {
            return function () {
                try { if (modOn()) tickRound(cc); } catch (err) { dbg("tick: " + err); }
                return orig.apply(this, arguments);
            };
        });
    }
    function hookCombat() {
        var C = CM();
        if (!C) return false;
        wrap(C, "beginCombat", "__tnCrewParty", function (orig) {
            return function () {
                try {
                    orders = {};
                    if (shouldJoin()) {
                        var fr = CM().getFriendlyActors() || [];
                        var names = fr.map(function (c) { return P(function () { return c.getClassName(); }, ""); });
                        partyIds().forEach(function (id) {
                            var srcClass = P(function () { return real(id).getClassName(); }, "");
                            if (names.indexOf(srcClass) >= 0) return;      // already fighting beside you (story fights)
                            var copy = buildCopy(id);
                            if (copy) { CM().addFriendlyActor(copy); names.push(srcClass); }
                        });
                    }
                    if (partyInFight().length || (modOn() && tikaWorn())) hookContainer(container());
                } catch (err) { dbg("begin: " + err); }
                var res = orig.apply(this, arguments);
                try { if (modOn() && partyInFight().length) openingShots(); } catch (err) { dbg("opening: " + err); }
                return res;
            };
        });
        wrap(C, "postCombat", "__tnCrewParty", function (orig) {
            return function () {
                try { awardXP(); } catch (err) { dbg("xp: " + err); }
                return orig.apply(this, arguments);
            };
        });
        return true;
    }
    var lastNews = [];
    // The game lets Steele wear Tika as an accessory (the "Tika nurse droid", TikaItem). Nest asked that she
    // still learns from those fights, at about half the usual XP.
    function tikaWorn() {
        return P(function () {
            var eq = window.pc.inventory.equippedItems;
            return ["accessory", "accessory2"].some(function (k) { return eq[k] && eq[k].getClassName() === "TikaItem"; });
        }, false);
    }
    function giveXP(id, amount) {
        var r = fol(id), before = level(id);
        if (before >= MAX_LEVEL) return { name: ROSTER[id].name, max: true };
        r.xp = (Number(r.xp) || 0) + amount;
        while (r.lvl < MAX_LEVEL && r.xp >= xpMax(r.lvl)) { r.xp -= xpMax(r.lvl); r.lvl++; }
        if (r.lvl >= MAX_LEVEL) r.xp = Math.min(r.xp, xpMax(MAX_LEVEL));
        if (r.lvl > before) {
            grantPoints(id);
            lastNews.push(ROSTER[id].name + " reached level " + r.lvl + "!");
        }
        return { name: ROSTER[id].name, xp: amount, up: r.lvl > before ? r.lvl : 0 };
    }
    // Nest asked to see what each party member earned, so the fight's report gets a line for each of them.
    function awardXP() {
        var m = fightMemo();
        if (m.xpDone) return [];
        var party = partyInFight();
        var worn = modOn() && tikaWorn() && !party.some(function (c) { return c.__tnParty === "TIKA"; });
        if (!party.length && !worn) return [];
        var hostiles = P(function () { return CM().getHostileActors(); }, []) || [];
        var won = hostiles.length && hostiles.every(function (h) { return !alive(h); }) && alive(window.pc);
        if (!won) return [];
        var xp = 0;
        hostiles.forEach(function (h) { xp += Number(P(function () { return h.XP(); }, 0)) || 0; });
        xp = Math.round(xp);
        if (xp <= 0) return [];
        m.xpDone = true;
        var got = party.map(function (c) { return giveXP(c.__tnParty, xp); });
        if (worn) { var g = giveXP("TIKA", Math.max(1, Math.round(xp / 2))); g.worn = true; got.push(g); }
        save();
        return got.map(function (g) {
            if (g.max) return g.name + " is at max level and earns no more XP.";
            return g.name + (g.worn ? " (riding along as your accessory)" : "") + ": <b>" + g.xp.toLocaleString() + " XP</b> gained!" + (g.up ? " <b>" + g.name + " reached level " + g.up + "!</b>" : "");
        });
    }

    // ---------------------------------------------------------------------------
    // What they say. {pc} is Steele's name, {foe} is who you're fighting.
    // ---------------------------------------------------------------------------
    var TALK = {
        ANNO: {
            loc: {
                tavros: ["Tavros never sleeps, huh? I could spend a whole paycheck at the merchant deck just looking at gun mods.", "Home sweet station. Want to grab a drink at Anon’s after this, {pc}? My treat. Okay, your treat."],
                mhenga: ["Everything on Mhen’ga is either sticky, horny or both. I’m keeping my tail <i>away</i> from the plants.", "The humidity here is murder on my fur. I’m going to look like a dandelion by sundown."],
                tarkus: ["Tarkus is a scrapper’s paradise. Half this junk would sell for a fortune back at Steele Tech, you know.", "Mind the gas vents. I am not explaining a singed tail to Steele Tech HR."],
                texas: ["New Texas! Everybody here is enormous and wants to hug you. I could get used to it.", "I swear the air here smells like milk. Is that a mod or is that just... the planet?"],
                myrellion: ["Careful with the myr, {pc}. Gold and red have been at each other’s throats for ages, and we don’t want to land in the middle of it.", "Tunnels, tunnels and more tunnels. My ears are ringing from all the echoes."],
                uveto: ["Uveto! I grew up on a planet like this, you know. Okay, it was warmer. And had fewer things trying to eat you.", "Good thing I have a fur coat. You, on the other hand, look like a popsicle, boss."],
                zhengshi: ["A pirate mining station. This is either the best idea you’ve ever had or the worst, and I’m not sure which.", "Keep your hand near your gun. Everybody down here is sizing us up."],
                ship: ["Home sweet ship. If you need me, I’ll be tuning the turrets. Or napping. Probably napping.", "Want me to run a diagnostic while we’re docked? I promise to only take apart things I can put back together."],
                any: ["Lead the way, {pc}. I’ve got your back, and my holdout’s got mine.", "Ooh, new place. Let me get a scan going... okay, that’s more weird readings than I expected.", "You know, Steele Tech never sent me anywhere half this interesting."]
            },
            foe: {
                robot: ["That’s a {foe}! I can see three design flaws from here. Aim for the joints, {pc}!", "Robots, my favorite! Just let me at its wiring."],
                goo: ["Goo! Ugh, I just washed this blouse.", "Shots go right through goo like that. Hit it hard and keep moving!"],
                pirate: ["Pirates. Of course it’s pirates. Let’s show them why you don’t mess with Steele Tech.", "That {foe} has a cheap shield. One good volley and it’s down!"],
                plant: ["Do NOT let that thing grab you, {pc}. I’ve read the reports.", "It’s a plant. A horny plant. Burn it, shoot it, whatever, just don’t let it touch me!"],
                naleen: ["Watch the coils! If it wraps you up, I’m shooting it in the face.", "Snakes. Why did it have to be snakes?"],
                zil: ["Zil! Don’t breathe in too deep, their scent goes straight to your head.", "Ugh, I can smell that {foe} from here. Make it quick, boss."],
                big: ["Okay, that {foe} is big. Like, really big. I’ll keep it busy, you go for the weak spot!", "Did that thing just get bigger? Tell me it didn’t just get bigger."],
                any: ["Target acquired! {foe}, meet my holdout.", "I’ve got your flank, {pc}. Show that {foe} what we’ve got!", "Let’s make this quick. I’ve got a date with a hot shower after."]
            }
        },
        DANE: {
            loc: {
                tavros: ["Tavros. Too many people and not enough of them worth hitting.", "Keep your credit chit close here, Steele. Half the merchant deck’s faster with their fingers than their guns."],
                mhenga: ["Jungle’s full of things that want to grab you. Good thing I’ve got four arms to grab back.", "Hot, wet and loud. Reminds me of a bar fight I was in once."],
                tarkus: ["I remember this rock. Your cousin dragged me all over it. You’re better company.", "Smells like burnt metal and raskvel. Let’s not stay long."],
                texas: ["Everybody here’s built like a brick wall. I like it.", "Bulls this big? Now that’s a fair fight. Maybe."],
                myrellion: ["Myr. War zone. Keep your head down and your sword up.", "Trenches and tunnels. Bad place to get pinned. Stay close."],
                uveto: ["Cold enough to freeze your balls off. Good thing I’ve got fur.", "Snow’s hiding tracks out there. Something big has been through."],
                zhengshi: ["Pirate den. Finally, a place where I fit in.", "Nobody in here’s scared of us yet. Let’s fix that."],
                ship: ["Ship’s quiet. Want to spar, boss?", "Nice ride. Better than anything your cousin ever flew."],
                any: ["Lead on, Steele. I’ll hit whatever jumps out.", "Eyes up. This place has ambush written all over it.", "Four arms, one job: keeping you breathing. Let’s move."]
            },
            foe: {
                robot: ["Metal’s just bones that don’t heal. Let me shock it.", "Robot. Good. My blade loves conductors."],
                goo: ["Goo. Can’t cut it, can’t punch it. Fine. I’ll fry it.", "That {foe} is all jiggle and no backbone."],
                pirate: ["Amateurs. I used to bust heads like these for a living.", "That {foe} picked the wrong ausar to pick a fight with."],
                plant: ["It’s a weed with an attitude. I’ll prune it.", "Stay out of reach of those vines, Steele. I mean it."],
                naleen: ["Big snake. Try to wrap me up, I dare you. I’ve got two spare arms.", "Watch the tail, boss. I’ll take the head."],
                zil: ["Bugs. Annoying, smelly, easy.", "Don’t let the honey smell get to you. Focus."],
                big: ["Big one. Good. I was getting bored.", "The bigger they are, the more places to stab."],
                any: ["Let’s dance, {foe}.", "Stay behind me, Steele. Or don’t. Just try not to get in my way.", "I’ll take the left. You take whatever’s left."]
            }
        },
        FERUZE: {
            loc: {
                tavros: ["Tavros. Busy, noisy, plenty of contracts if you know who to ask.", "So many soft targets wandering around. Relax, I’m off the clock."],
                mhenga: ["Wet, warm and full of tentacles. I feel right at home.", "The jungle is louder than it looks. Something is always watching here."],
                tarkus: ["What a junkyard. I’ve seen nicer wrecks at the bottom of a sea.", "Everything here is rust and grease. My skin does not appreciate it."],
                texas: ["New Texas. Lots of muscle, very little subtlety.", "They grow everything big out here. I approve."],
                myrellion: ["Old war, new bodies. Mercenaries can retire rich on a planet like this.", "Gold myr pay well. Red myr pay better. I am not telling you which side I worked for."],
                uveto: ["Too dry, too cold. I miss the water.", "My stingers don’t like the frost. Let’s keep moving."],
                zhengshi: ["Pirates. I know their tricks. Let me do the talking. Or the stinging.", "This station would sell its own mother for a shipment of ore."],
                ship: ["A good ship. Clean water, warm bunks. I could stay a while.", "Your crew is strange, Steele. I like strange."],
                any: ["Point me at something and watch.", "Every place has something worth shooting. Let’s find it.", "Stay sharp. Mercenaries live long by never being surprised."]
            },
            foe: {
                robot: ["Machines don’t feel stings. Pity. I’ll just shoot it.", "Metal. No nerves to numb. Fine, more bullets."],
                goo: ["A goo. We’re almost cousins. Almost.", "My venom won’t do much to that thing. Aim for the core."],
                pirate: ["Pirates. I’ve drowned better.", "I’ve worked with crews like that {foe}. They break when the first one falls."],
                plant: ["A plant that fights back. Galaxy’s full of surprises.", "Burn it or tangle it, just keep it away from my tendrils."],
                naleen: ["A snake. Slow to the first strike, fast to the second. Don’t give it the second.", "Let it coil. My sting goes through scales."],
                zil: ["Little bees with big mouths. Easy money.", "Don’t breathe their musk, Steele. I mean it."],
                big: ["Large. Slow. Lots of places to sting.", "That {foe} hasn’t met a suula with a grudge."],
                any: ["Mine.", "Let’s get paid, Steele. Metaphorically.", "Don’t worry about me. Worry about that {foe}."]
            }
        },
        PENNY: {
            loc: {
                tavros: ["Tavros! I always get a little starstruck here. So many species, so many potential violations.", "If we get separated, meet me at the UGC desk. I know a guy. Okay, I know a desk."],
                mhenga: ["Home turf! Well, my beat. Esbeth’s been a lot quieter since you started dropping by.", "Watch for the zil patrols near the jungle edge. I’ve filed so many reports about them."],
                tarkus: ["Tarkus is way outside my jurisdiction, so today I’m just a girl with a shotgun.", "Novahome looks like a fire code nightmare. Professionally speaking."],
                texas: ["New Texas has the strictest bull-related legislation I’ve ever read. I read it twice. For work.", "Everybody’s so friendly here! Suspiciously friendly. Okay, probably just friendly."],
                myrellion: ["I’ve been reading up on the myr conflict. There are so many treaties and none of them hold.", "UGC observers out here have it rough. Let’s not make their day worse."],
                uveto: ["I packed thermal socks. Two pairs. My feet get cold, okay?", "Uveto’s colony charter is fascinating. I can tell you about it while we walk. No? Okay."],
                zhengshi: ["I’m a UGC officer standing on a pirate station. If anyone asks, I’m on vacation.", "Every single person here has a warrant. I can feel it."],
                ship: ["Your ship is so nice, {pc}. My apartment behind the station is like, a tenth of this.", "Don’t tell anybody, but I may have brought a Throbb or two aboard. For emergencies."],
                any: ["UGC on patrol! Okay, UGC on vacation with you. Same energy.", "Stay safe, {pc}. I’ve got the shotgun and the paperwork.", "Officer Penny reporting for adventure duty!"]
            },
            foe: {
                robot: ["Unregistered combat drone! That’s at least three code violations.", "I can’t cuff a robot, so I guess I’ll just shoot it."],
                goo: ["Halt! Goo! I don’t think it understands commands. Okay, plan B.", "Batons don’t do much to goo. Good thing I brought the shotgun."],
                pirate: ["{foe}! You’re under arrest! Or, you know, you’re about to be very sorry.", "I’ve got your wanted poster pinned behind my desk, buddy."],
                plant: ["Hostile flora! I knew Esbeth’s plant ordinances weren’t strict enough!", "Keep back, {pc}! That thing has grabby vines!"],
                naleen: ["Naleen! Don’t look into its eyes. Or do, and I’ll whack it with a tonfa while it’s distracted.", "I have a whole file on naleen ambushes. Rule one: stay out of coil range."],
                zil: ["Zil! I knew it. Zil are always behind everything around here.", "Hands where I can see them! All four of them!"],
                big: ["That {foe} is huge! Good thing I’ve been working out. Strictly for work.", "I can take it. Probably. Cover me?"],
                any: ["Freeze! UGC! ...They never freeze.", "Let’s keep this by the book, {pc}. Shoot first, file reports later.", "I’ve got your six! Scout’s honor!"]
            }
        },
        TIKA: {
            loc: {
                tavros: ["Tavros station! The medical bay here is so well equipped. I might sneak a peek later.", "So many people! So many things that could go wrong with them! I’m ready."],
                mhenga: ["Mhen’ga’s humidity is lovely for skin but terrible for joints. Mine, I mean.", "I’ve catalogued seventeen kinds of pollen in this air already. Please don’t sniff any of them, {pc}."],
                tarkus: ["The air quality on Tarkus is <i>shocking</i>. Breathe through your nose, {pc}.", "So many scrap heaps! I promise I’m not looking at any of them as spare parts."],
                texas: ["Everyone here is so healthy! It’s almost disappointing. Almost!", "Bovine physiology is fascinating. I’ve been taking notes."],
                myrellion: ["The field hospitals here must be so busy. If anyone needs me, I’m right here!", "I’m detecting lots of old injuries in the myr. Battle stress, mostly. Poor things."],
                uveto: ["Uveto’s cold is very bad for organic extremities. Keep your fingers moving, {pc}!", "Frostbite check! Ears? Fingers? Tail if applicable? Good!"],
                zhengshi: ["This place is a health and safety disaster, and I love a challenge!", "I’m keeping my scanner on. Everyone here has something contagious."],
                ship: ["The ship’s medbay is all stocked up! I checked it twice. Okay, three times.", "Feeling all right, {pc}? You look a little tired. Want a quick scan?"],
                any: ["I’ll be right behind you with the first aid! Well, hovering behind you.", "Vitals look great, {pc}! Let’s keep it that way.", "Ooh, new place! New germs! I mean, new adventures!"]
            },
            foe: {
                robot: ["Oh! A fellow robot! I don’t like how it’s looking at us, though.", "That {foe}’s chassis is very poorly maintained. Shame. Let’s break it."],
                goo: ["A goo! My healing mists go right through it. Be careful!", "Goo is <i>so</i> hard to get out of joints. Please don’t let it touch me!"],
                pirate: ["Pirates! I’ll patch you up as fast as they can shoot you, {pc}.", "That {foe} has a terrible bedside manner. Let’s teach it some."],
                plant: ["That plant is full of aphrodisiac compounds! I have the antidote ready!", "Please don’t get wrapped up! I’m very bad at untangling."],
                naleen: ["Naleen venom! I’ve got antidote mist ready, just in case.", "Don’t let it squeeze you! Ribs are very hard to fix in the field!"],
                zil: ["Zil pheromones! Hold your breath, {pc}! I’ll clear the air.", "Bzzt! That’s my impression. Anyway, let’s get them!"],
                big: ["That {foe} is very large! I’ve calculated our chances and they’re fine! Mostly fine!", "Big ones hit hard. Stay above half health, okay? I’ll help!"],
                any: ["Don’t worry, {pc}! I’ve got bandages, sprays and a positive attitude!", "Fight hard! I’ll keep you in one piece!", "Ooh, this is my first real field triage in a while. I’m so excited! Sorry. Focus!"]
            }
        },
        ZEROPLUS: {
            loc: {
                tavros: ["Tavros is, like, so big. I got lost twice already. On purpose. Kinda.", "Ooh, can we go shopping after? I need, like, a cute new tail light."],
                mhenga: ["It’s so steamy here! My lure keeps fogging up.", "There are, like, a million bugs. Not cute ones either."],
                tarkus: ["Ew, everything here is so greasy. My skin is gonna need, like, a whole spa day.", "Tarkus is giving abandoned junkyard. Not a vibe."],
                texas: ["Everyone here is so big and friendly and smells like milk! Is that weird? That’s weird. I love it.", "Ooh, cowboys! Do you think anyone wants a sample? For science!"],
                myrellion: ["The myr are so cute! Except the ones trying to shoot us. Those are less cute.", "It’s super dark in these tunnels. Good thing I brought my own light!"],
                uveto: ["It’s, like, sooo cold. My tail’s the only warm thing I’ve got. Want to share?", "Snow is pretty, but my toes are literally dying."],
                zhengshi: ["Pirates are kinda hot? Don’t tell anyone I said that.", "This place is, like, totally sketchy. I’m staying super close to you, {pc}."],
                ship: ["Your ship is, like, the comfiest. Can I nap in your bunk later?", "I organized the med cabinet by color! You’re welcome!"],
                any: ["Ooh, where are we going? Somewhere fun? Please say somewhere fun.", "I’ve got my healing stuff and my cute outfit. I’m ready for anything!", "Lead the way, {pc}! I’ll light it up for you!"]
            },
            foe: {
                robot: ["Ugh, robots. They never laugh at my jokes.", "That {foe} is, like, totally rude. Zap it!"],
                goo: ["Eww, goo! It’s gonna get all in my tail!", "Is it gonna try to eat us? It totally looks like it’s gonna try to eat us."],
                pirate: ["Pirates! Okay, I take back what I said about them being hot. Mostly.", "Hey, {foe}! You picked the wrong crew, babe!"],
                plant: ["Okay, that plant is totally checking me out. Gross.", "Don’t let it grab you, {pc}! Vines are such a mood killer!"],
                naleen: ["A big snake! Like, a really big snake! Don’t let it hug you!", "Its eyes are so pretty. Wait. Don’t look at its eyes!"],
                zil: ["Zil! They smell so good, which is, like, the problem.", "Bzz bzz, go away, bugs!"],
                big: ["Oh my gosh, it’s huge! Okay. Okay okay okay. We got this!", "That {foe} needs to, like, chill. A lot."],
                any: ["Let’s get ’em, {pc}! I’ll keep everybody patched up!", "Fight now, cuddle later! That’s the deal!", "I’m, like, totally ready. Mostly ready. Let’s go!"]
            }
        },
        SYRI: {
            loc: { ship: ["Your ship’s got a decent setup. Not as good as my rig, but decent."], any: ["This is like a real-life dungeon crawl. I’m loving it.", "Stick close, Steele. I call dibs on any loot.", "If this were a game, I’d say we’re about to hit a boss fight."] },
            foe: { robot: ["A robot! Easy XP."], big: ["That {foe} is definitely a boss. Let’s farm it."], any: ["Game on, {foe}!", "I’m way better at this than you, Steele. Watch.", "Let’s see what you’ve got, {foe}!"] }
        },
        SHEKKA: {
            loc: { tarkus: ["Home sweet junk pile! I know every scrapyard on this planet."], ship: ["I tweaked the engine again. Don’t ask what I did. It works!"], any: ["Ooh, look at all this stuff. Mind if I salvage while we walk?", "I’ve got my wrench and my toolkit. Nothing can stop us!", "Lead on, Captain!"] },
            foe: { robot: ["A robot! I want its parts. All of its parts."], any: ["Wrench time!", "I’ll whack that {foe} so hard it’ll need a mechanic!", "Get it, Captain! I’ve got your back!"] }
        },
        PAIGE: {
            loc: { ship: ["The ship hums nicely. I can tell when the engines are happy."], any: ["Lots of new smells. I’ll let you know if anything comes closer.", "Breathe, {pc}. Stay centered. We’ll be fine.", "I can hear water nearby. And something else. Keep moving."] },
            foe: { robot: ["Metal and ozone. A machine, and not a friendly one."], any: ["I can hear its breathing. It’s nervous. Good.", "Stay calm. Strike clean. I’ve got the flank.", "{foe} smells like trouble. Let’s end this."] }
        },
        PAULETTE: {
            loc: { ship: ["Feels good to be off the ship with you, Captain. My arm's been itching for some field time."], tavros: ["Steele Tech's labs are a short ride from here, if you ever want to check on the project."], any: ["Arm cannon's charged and ready. Just point me at a problem.", "I've got your back, Steele. Always.", "Keep your eyes open. I'll watch the flank."] },
            foe: { robot: ["A machine? I'll aim for its joints."], big: ["That {foe} is a big target. Easier to hit."], any: ["Cannon's hot. Let's go, {foe}.", "Stay behind me, Captain. {foe} won't get past.", "Lining up the shot!"] }
        },
        EITAN: {
            loc: { uveto: ["Home. The cold bites, but it keeps the weak away. Walk tall, {eitan}."], ship: ["Your ship is warm. Too warm. I'll manage."], any: ["Stay close. If anything wants you, it goes through me first.", "I smell prey on the wind. Or a fight. Either will do.", "A chieftain leads from the front. Today, I'll let you lead, Steele."] },
            foe: { big: ["Big. Good. More to sink my claws into."], robot: ["A machine has no heart to fear me. A pity."], any: ["You chose the wrong pack to challenge, {foe}.", "Stand behind me, Steele. This one is mine.", "I'll rip {foe} apart for you, {eitan}!"] }
        },
        KASE: {
            loc: { tarkus: ["Tarkus again. I know every rusty corner of this place. Mostly the ones I hid in."], ship: ["Okay. Ship's fine. I'm fine. We're fine."], any: ["I'm right behind you, {pc}. Really close behind you.", "I brought extra shells. And snacks. Mostly shells.", "Anno said to keep you out of trouble. I'm doing my best."] },
            foe: { big: ["That's... a lot bigger than I hoped. Okay. Okay!"], robot: ["Robots I can handle. Probably. Aim for the joints!"], any: ["Stay back, {foe}! I mean it!", "I've got your back, {pc}. Shotgun's loaded.", "Deep breath. Here we go."] }
        },
        VARMINTPET: {
            loc: { ship: ["*Chirrup!* A happy flop onto the deck, belly up, waiting for rubs."], any: ["*Chk-chk!* Sniffing the air, tail swishing.", "*Mrrrk?* A head bump against your leg.", "*Chirr.* Trotting ahead, then circling back to check on you."] },
            foe: { big: ["*HSSSS!* A low, angry hiss at {foe}."], robot: ["*Krrk?* A curious swat at the shiny {foe}."], any: ["*Chk-chk-CHK!* Teeth bared at {foe}.", "*Grrrrr!* Planted firmly between you and {foe}.", "*Yip!* Ready to pounce."] }
        },
        KIRO: {
            loc: { tavros: ["Tavros! Best bars this side of the frontier. We're stopping for a drink after, right?"], ship: ["Nice ship, Steele. Not as pretty as the Kintsugi, but she'll do."], any: ["Adventure, loot, maybe a drink after. My kind of day.", "Keep your eyes peeled. Places like this always have someone waiting to jump you.", "Lead on, Captain. I've got the shooting covered."] },
            foe: { pirate: ["Pirates? Amateurs. Let me show {foe} how a real one fights."], robot: ["Tin can! Aim for the shiny bits."], any: ["Hah! {foe} picked the wrong pair to mess with.", "Covering you, Steele!", "Time to make {foe} regret getting up this morning."] }
        },
        AMBER: {
            loc: { ship: ["The ship feels quiet without everyone around. Glad I came along."], any: ["Stay close, okay? I've got your back.", "New place, new trouble. I'm ready for it.", "Let's be careful out here, Steele."] },
            foe: { big: ["That {foe} is huge. Hit it fast and keep moving."], robot: ["A machine. No feelings to hurt, at least."], any: ["Here it comes! I'm with you!", "Watch out, {foe} looks mean.", "Let's take {foe} down together."] }
        },
        SLYV: {
            loc: { ship: ["This one is grateful to walk beside you, Master."], any: ["This one will strike whoever threatens you.", "Command this one, and it shall be done.", "This one tastes danger on the air. Stay near."] },
            foe: { any: ["This one will make {foe} kneel.", "{foe} will not touch you while this one draws breath.", "Shall this one bring {foe} down for you?"] }
        },
        OLYMPIA: {
            loc: { ship: ["All ship systems nominal. Ready to deploy alongside you."], any: ["Running a threat assessment of the area. Stay close, {pc}.", "Sensors are clear for now. I'll tell you the moment that changes.", "Security protocols active. You're under my protection."] },
            foe: { robot: ["Hostile unit detected. Attempting to override... no. We do this the hard way."], big: ["Large hostile. Calculating weak points now."], any: ["Threat identified: {foe}. Engaging.", "Target acquired. Stand clear, {pc}.", "{foe} has been classified as hostile. Neutralizing."] }
        },
        SAM: {
            loc: { uveto: ["Uveto's cold, but at least I know my way around."], ship: ["Good to stretch my legs off the ship."], any: ["Keep your head down and let me do the shooting.", "Smells like trouble around here. Stay sharp.", "Lead the way. I'll watch our six."] },
            foe: { any: ["{foe}'s in my sights!", "Spray and pray time. Get behind me!", "Let's give {foe} a lead shower."] }
        },
        WULFE: {
            loc: { ship: ["It is a pleasure to accompany you outside the ship, {pc}."], any: ["Shall I scan the area for hazards? Done. Proceed with caution.", "I remain at your service, as always.", "Do mind your step. I'd hate to see you take a tumble."] },
            foe: { robot: ["A fellow machine. How regrettable that it has chosen violence."], any: ["Hostile detected. Engaging with all due courtesy.", "Do allow me, {pc}. {foe} won't trouble you long.", "Wrist blade deployed. Shall we?"] }
        },
        GIANNA: {
            loc: { ship: ["Oh, it's lovely to get out with you! I'll keep you safe."], any: ["I'll keep an eye on you, sweetie. Just say the word.", "Everything here is so new! Let's be careful, okay?", "Don't worry, I'm right behind you."] },
            foe: { any: ["Leave {pc} alone, {foe}!", "I don't like hurting anyone, but I will for you!", "Stay back, {foe}! I mean it!"] }
        },
        RAMIS: {
            loc: { tavros: ["Anon's is right there, Steele. One drink after this? Two? I'm buying. Probably."], ship: ["Your ship's cozy. Needs a bar, though. Just saying."], any: ["Finally, something to do besides drink and arm-wrestle.", "Stick behind me, Steele. I'm the big one, I'll take the hits.", "Hope there's something worth punching out here."] },
            foe: { big: ["That {foe} is huge! Oh, this is gonna be fun."], robot: ["A robot? Can't get drunk, can't feel pain. Boring. Let's wreck it anyway."], any: ["Come on, {foe}, show me what you got!", "Ha! I've had bar fights tougher than {foe}.", "Let's go, Steele! Last one standing buys the round!"] }
        },
        OVERQUEEN: {
            loc: {
                ship: ["Your vessel hums like a nessst, sssavior. I find I sleep well in it.", "My clan would laugh to sssee me ssso comfortable among offworlders. Let them."],
                zhengshi: ["I know thessse halls. Mind the corners, sssavior. Pirates nessst in them like vermin."],
                mhenga: ["Ssso much green. The jungle tastes of rain and rot. I approve."],
                uveto: ["The cold creeps into my coilsss. Walk faster, sssavior, before I have to wrap around you for warmth."],
                tavros: ["Ssso many eyes on usss. Let them look. A queen does not hide."],
                any: ["A new place. I will taste the air before I trust it.", "Lead, sssavior. I will guard your back. It is the leassst I owe you.", "Mmm. Sssomething here smells of coin and trouble. My favorite sssort of place."]
            },
            foe: {
                pirate: ["Pirates. I have bargained with their kind and buried their kind. Ssstay close.", "{foe} wants what you have, sssavior. They will not have it."],
                naleen: ["A cousin of sssorts, gone feral. I will not weep for {foe}."],
                big: ["Large prey ssstill bleeds. Aim for the joints."],
                robot: ["Metal has no throat to squeeze. Pity. We do this the long way."],
                any: ["Ssstand aside, sssavior. Let me show {foe} why my clan bows.", "{foe} has made a very poor choice today.", "I will coil around this one and see how long it keeps fighting."]
            }
        },
        AZRA: {
            loc: { mhenga: ["Mhen’ga’s flora is extraordinary. I could spend a lifetime cataloguing it."], ship: ["My lab space is lovely, thank you again, {pc}."], any: ["Oh, the specimens out here! Sorry, I’ll focus.", "Please be careful, {pc}. I’d rather not collect samples from you.", "I’m with you. Let’s see what this place has to teach us."] },
            foe: { plant: ["That plant is a remarkable specimen. Please try not to destroy all of it."], any: ["I’m not much of a fighter, but I’ll do my best!", "{foe}. Fascinating. And hostile. Mostly hostile.", "Stay behind me. Or, um, I’ll stay behind you."] }
        }
    };
    // Steph's lines follow her show (the StephIrson mod's tnStephHas, Nest's rules, 3.3.3), which
    // go by the picture the game shows: ears from picture 2, gray lips, eyes and pussy from 4, the
    // cockvine tail from 5 (the Uveto episode). The chest lines come only from the optional New
    // Texas episode, and only if Steele watched it.
    function stephTalk() {
        var ep = stephEp();
        var ears = stephHas("ears"), gray = stephHas("gray"), chest = stephHas("chest"), tail = stephHas("tail");
        var loc = {
            tavros: ["Tavros! Fans, cameras, and a decent coffee. Let’s not linger, {pc}."],
            mhenga: ears ? ["Mhen’ga. The last time I came here, I left with ears. Keep an eye out for naleen, yeah?"] : ["Mhen’ga! Jungle, mud, and things that bite. My kind of set."],
            tarkus: gray ? ["Tarkus. If a gray goo so much as looks at my lips again, I’m shooting it."] : ["Tarkus. Junk, raskvel, and a lot of things that want to eat my camera."],
            texas: chest ? ["New Texas. Don’t. Say. Anything. About. My. Chest."] : ["New Texas. Big cows, big bulls, and I’m told nobody here takes no for an answer. Charming."],
            myrellion: tail ? ["Myrellion. Watch the caves, {pc}. Last time, I came out with a passenger." , "Stay off the cave floor. Ask me how I know."] : ["Myrellion. Bug wars and gold myr honey. The ratings would be insane."],
            uveto: tail ? ["Uveto. Cold enough to freeze my tail off. Shame it’s attached."] : ["Uveto. I packed my warmest thong. Kidding. Mostly."],
            ship: ["Nice to be off camera for once, {pc}."],
            any: ["Quiet, {pc}. Hunters listen first.", "Tracks. Fresh ones. We’re not alone out here.", "The Galactic Huntress, live on location. Don’t mind me, keep walking."]
        };
        if (ears) loc.any.push("My ears are picking up something. Off to the left.");
        if (tail) loc.any.push("Sorry, the tail has opinions. I’ll keep it in check.");
        var foe = {
            robot: ["Robots. Arrows don’t poison metal, so I’ll aim for the joints."],
            big: ["Now THAT is a trophy. Steady, {pc}. I want one clean shot.", "Big one. Keep it busy and I’ll find the soft spot."],
            goo: gray ? ["Goo. Oh, I have history with goo. Stand back."] : ["Goo? Arrows go right through. Hit it with something else."],
            naleen: ep >= 1 ? ["Naleen! Keep its eyes off me, {pc}. I’m not going through that twice."] : ["Naleen! Don’t look in its eyes. Trust me on this one."],
            plant: tail ? ["Is that a cockvine? Nope. Shoot it. Shoot it now."] : ["Careful with that plant, {pc}. Everything on this frontier wants to grab you."],
            pirate: ["Pirates. Lovely. Smile for the camera, boys.", "Thugs with guns. Old school beats new school, {pc}. Watch."],
            any: ["Crikey, look at this one! Let’s bag it.", "Stay still, {foe}. This won’t hurt. Much.", "Arrow’s on the string. Say when, {pc}."]
        };
        if (chest) foe.any.push("Ugh, the chest throws my aim off. Give me a second.");
        if (tail) foe.any.push("Easy, tail. We shoot first, play later.");
        return { loc: loc, foe: foe };
    }
    Object.defineProperty(TALK, "STEPH", { get: stephTalk, enumerable: true });
    // Sophora's voice is new to her, so she keeps it short. Lines are mine; Nest can change them.
    TALK.SOPHORA = {
        loc: {
            tavros: ["Too many people. Too many backs to watch.", "Tavros. Soft station. Soft people."],
            mhenga: ["Wet. Green. Everything here wants to grab you. Let it try.", "The jungle is loud. I like loud."],
            tarkus: ["Junk planet. Good place to lose a tail. Or a body.", "Gas and scrap. Breathe through your mouth, {pc}."],
            myrellion: ["Ants with guns. They fight like they mean it. Good.", "Tunnels are for ambushes. Stay behind me."],
            uveto: ["Cold. Like home. Almost.", "The snow keeps quiet. So should we."],
            zhengshi: ["Vanika’s rock. She still can’t look me in the eye.", "Every Jumper here knows my face now. They step aside."],
            ship: ["Your ship. My blade. That is the deal.", "I don’t sleep much. I’ll keep watch."],
            any: ["Lead. I’ll follow. Mostly.", "If something bleeds, I can kill it.", "Quiet, {pc}. I’m listening."]
        },
        foe: {
            robot: ["Metal. No fun in breaking metal.", "Aim for the joints. Then the head."],
            pirate: ["Pirates. I used to own pirates like that.", "That {foe} thinks it’s dangerous. Let’s fix that."],
            plant: ["A plant. Cut it at the root."],
            big: ["Big ones fall hardest.", "Good. Finally, a challenge."],
            any: ["{foe}. Mine.", "Finally. Something to fight.", "Stay out of my way, {pc}. Or don’t. Watch me work."]
        }
    };
    // Emmy (Emmy Crew mod): gun nut, flirt, ex-KihaCorp rep. Lines are mine; Nest can change them.
    TALK.EMMY = {
        loc: {
            tavros: ["Tavros. Half these shops sell knockoff KihaCorp gear. I can smell it.", "Stay close, {pc}. I want everyone here to know you’re taken."],
            mhenga: ["Mhen’ga. Humid enough to rust a barrel overnight. Remind me to oil everything.", "Bugs, vines and mud. Great date spot, hero."],
            tarkus: ["Tarkus. Every raskvel here wants to take my guns apart. Sweet, but no.", "Watch the goo. It doesn’t care how cute you are."],
            myrellion: ["Home sweet former workplace. Wave at the sales VI if we pass it.", "Myrellion. I sold half the guns on this planet. Try not to get shot with one."],
            uveto: ["Uveto. I have fur and I’m still freezing. Come here.", "My trigger finger’s going numb. Warm it up for me later?"],
            zhengshi: ["Pirate rock. Their gear is garbage and they know it.", "Keep your back to a wall, {pc}. I’ve got the rest."],
            ship: ["Home. Want to skip the fight and go to bed?", "Your ship is the best store I ever worked in."],
            any: ["Safety’s off, {pc}. Say the word.", "If anything jumps us, I get first shot. Company policy.", "You know you look good with a gun, right?"]
        },
        foe: {
            robot: ["Robots. Go for the power core, then sell me the scrap.", "Shock damage, {pc}. Trust me, I’ve read the manual."],
            pirate: ["Pirates. Look at that rust on their guns. Embarrassing.", "That {foe} is holding its pistol wrong. Let’s show it how it’s done."],
            plant: ["A plant. I didn’t bring a flamethrower, but I’ll improvise."],
            big: ["Big target. Easy to hit.", "Oh, I want to see what that thing drops."],
            any: ["{foe}, meet KihaCorp quality.", "Lock and load, hero.", "Watch my back and I’ll watch your ass. Sorry, your back."]
        }
    };
    function locKey() {
        if (P(function () { return window.InShipInterior(); }, false)) return "ship";
        var p = String(P(function () { return window.rooms[window.currentLocation].planet; }, "") || "").toUpperCase();
        var map = [["TAVROS", "tavros"], ["MHEN", "mhenga"], ["TARKUS", "tarkus"], ["NEW TEXAS", "texas"], ["MYRELLION", "myrellion"], ["UVETO", "uveto"], ["ZHENG", "zhengshi"], ["SHIP", "ship"]];
        for (var i = 0; i < map.length; i++) if (p.indexOf(map[i][0]) >= 0) return map[i][1];
        return "any";
    }
    function foeKind(t) {
        if (isRobot(t)) return "robot";
        var s = (P(function () { return t.originalRace + " " + t.race() + " " + t.getClassName() + " " + t.short; }, "") || "").toLowerCase();
        if (/goo|galotian|ganrael/.test(s)) return "goo";
        if (/naleen/.test(s)) return "naleen";
        if (/\bzil/.test(s)) return "zil";
        if (/vanae|venus|plant|vine|lurker|cockvine|dryad/.test(s)) return "plant";
        if (/pirate|raider|void|cyber|merc|thug|bandit|tamwolf|kaska|khorgan|rival/.test(s)) return "pirate";
        if (P(function () { return t.HPMax() > 2.5 * window.pc.HPMax(); }, false)) return "big";
        return "any";
    }
    function fill(line, foe) {
        return String(line).replace(/\{pc\}/g, P(function () { return window.pc.short; }, "Steele")).replace(/\{foe\}/g, foe ? nameOf(foe) : "them").replace(/\{eitan\}/g, eitanName());
    }
    function lineFor(id, mode, foe) {
        var T = TALK[id]; if (!T) return "";
        var set = T[mode] || {};
        var key = mode === "loc" ? locKey() : foeKind(foe);
        var list = (set[key] && set[key].length ? set[key] : set.any) || [];
        if (key !== "any" && set.any && roll(3) === 0) list = set.any;
        return fill(pick(list), foe);
    }
    function nameColor(id) { return "<b>" + ROSTER[id].name + ":</b> "; }
    function talkText(ids, foes) {
        var lines = [];
        ids.forEach(function (id) {
            if (foes && foes.length) {
                var f = pick(liveOf(foes)) || foes[0];
                lines.push(nameColor(id) + q(lineFor(id, "foe", f)));
            } else lines.push(nameColor(id) + q(lineFor(id, "loc")));
        });
        return lines.join("\n\n");
    }

    // ---------------------------------------------------------------------------
    // Follower logos (Nest's designs). 64x64, drawn in the text colour.
    // ---------------------------------------------------------------------------
    function svg(body) { return '<svg viewBox="0 0 64 64" width="100%" height="100%" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' + body + "</svg>"; }
    // Nest's ask: the plus badge sits a little lower, and the head has a thin gap cut around it,
    // so the whole plus shows instead of its top arm running into the head.
    var PLUS_BADGE = 'M49 40a12 12 0 1 0 0.01 0z M46 43h6v5h5v6h-5v5h-6v-5h-5v-6h5z';
    var EYES = 'M20 31a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M34 31a4 4 0 1 0 8 0a4 4 0 1 0-8 0z';
    var TIKA_HEAD = 'M18 18h26a8 8 0 0 1 8 8V38.33A14 14 0 0 0 35.14 50H18a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z ' + EYES +
        ' M24 40h12a2 2 0 0 1 0 4H24a2 2 0 0 1 0-4z';
    var ZERO_HEAD = 'M24 18h26a8 8 0 0 1 8 8V41.28A14 14 0 0 0 35.14 50H24a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z' +
        ' M26 31a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M40 31a4 4 0 1 0 8 0a4 4 0 1 0-8 0z M30 40h6a2 2 0 0 1 0 4H30a2 2 0 0 1 0-4z';
    function swordAt(angle, bolts) {
        return '<g transform="rotate(' + angle + ' 32 32)">' +
            '<path d="M29 9L32 2l3 7v31h-6z"/><rect x="21" y="40" width="22" height="4" rx="2"/>' +
            '<rect x="30" y="44" width="4" height="11" rx="1"/><circle cx="32" cy="57" r="3"/>' +
            (bolts ? '<path d="M38 11h6l-4 7h5l-9 12 3-9h-4z"/><path d="M26 15h-6l4 6h-5l8 10-2-8h4z"/>' : "") +
            "</g>";
    }
    var LOGOS = {
        tika: function () { return svg('<rect x="29" y="6" width="4" height="12" rx="2"/><circle cx="31" cy="6" r="4"/>' +
            '<path fill-rule="evenodd" d="' + TIKA_HEAD + '"/><path fill-rule="evenodd" d="' + PLUS_BADGE + '"/>'); },
        zeroplus: function () { return svg('<path d="M14 46C3 44 2 26 9 15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="10" cy="11" r="6"/>' +
            '<g transform="translate(6 0)"><rect x="29" y="6" width="4" height="12" rx="2"/><circle cx="31" cy="6" r="4"/></g>' +
            '<path fill-rule="evenodd" d="' + ZERO_HEAD + '"/><path fill-rule="evenodd" d="' + PLUS_BADGE + '"/>'); },
        penny: function () { return svg('<rect x="10" y="16" width="46" height="10" rx="2"/><rect x="50" y="12" width="3" height="4"/><rect x="12" y="12" width="4" height="4"/>' +
            '<rect x="12" y="26" width="30" height="5"/><path d="M14 31h14l-4 17H10z"/>' +
            '<path d="M28 31q1 9 10 9v-9" fill="none" stroke="currentColor" stroke-width="3"/><rect x="31" y="31" width="2" height="5"/>' +
            '<path d="M11 47C2 51 0 62 12 62c8 0 11-4 7-7-4 3-9 2-8-2 1-2 5-3 10-6z"/>'); },
        dane: function (two) {
            var tail = '<path d="M30 59c-4 2-7 3-6 5 4 0 7-2 8-4z"/>';
            return svg(two ? swordAt(-35, false) + swordAt(35, false) + '<path d="M29 4h6l-3 6h4l-7 10 2-7h-3z"/>' : swordAt(35, true) + '<g transform="rotate(35 32 32)">' + tail + "</g>");
        },
        // Nest's ask: an A in a circle with Anubis-style canid ears on top.
        anno: function () { return svg('<g transform="translate(3.2 3) scale(0.9)">' +
            '<path fill-rule="evenodd" d="M15.0 28.4Q13.5 14.2 18.0 0.0Q23.6 9.6 29.2 19.2ZM17.0 22.9L19.9 13.4L23.4 18.7Z"/><path fill-rule="evenodd" d="M34.8 19.2Q40.4 9.6 46.0 0.0Q50.5 14.2 49.0 28.4ZM40.6 18.7L44.1 13.4L47.0 22.9Z"/><circle cx="32" cy="39" r="21" fill="none" stroke="currentColor" stroke-width="4"/><text x="32" y="49" text-anchor="middle" font-size="28" font-weight="700" font-family="sans-serif">A</text>' +
            '</g>'); },
        // Nest's ask: a serrated shark tooth with its root.
        azra: function () { return svg('<path d="M32 4L30.2 5.2L30.3 6.2L28.4 7.4L28.5 8.4L26.7 9.6L26.8 10.7L25.0 11.9L25.1 12.9L23.3 14.2L23.4 15.2L21.7 16.4L21.8 17.5L20.1 18.8L20.3 19.8L18.6 21.1L18.7 22.2L17.1 23.5L17.3 24.6L15.7 25.9L15.8 27.0L14.3 28.3L14.4 29.5L12.9 30.8L13.1 31.9L11.6 33.3L11.8 34.4L10.3 35.8L10.5 36.9L9.0 38.3L9.3 39.5L7.8 40.9L8.0 42.0C18 44.5 46 44.5 56 42L55.7 39.9L54.7 39.5L54.5 37.3L53.5 36.9L53.2 34.8L52.2 34.4L51.9 32.3L50.9 31.9L50.6 29.8L49.6 29.5L49.2 27.4L48.2 27.0L47.8 24.9L46.7 24.6L46.3 22.5L45.3 22.2L44.8 20.2L43.7 19.8L43.2 17.8L42.2 17.5L41.6 15.5L40.6 15.2L40.0 13.2L38.9 12.9L38.3 11.0L37.2 10.7L36.6 8.7L35.5 8.4L34.9 6.5L33.7 6.2L33.1 4.3Z M8 44.5C18 47 46 47 56 44.5C56 50 51 55 44 55C38 55 35 52.5 32 52.5C29 52.5 26 55 20 55C13 55 8 50 8 44.5Z"/>'); },
        // Steph: a drawn bow with an arrow on the string.
        steph: function () { return svg('<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M20 6C40 14 40 50 20 58"/>' +
            '<path fill="none" stroke="currentColor" stroke-width="2" d="M20 6L34 32L20 58"/>' +
            '<path d="M8 30h40v4H8z M48 26l10 6-10 6z M8 27l-4-3h6l4 3z M8 37l-4 3h6l4-3z"/>'); },
        // Nest's ask: a shark silhouette (side view, gill slits and eye cut out).
        feruze: function () { return svg('<path fill-rule="evenodd" d="M63 31C58 27 49 25.5 41 25.5L34 10C34 16 32 21 29 25.5C22 26.5 16 28 12 29.5L1 15C4 21 7 26 9 31C7 35 5 39 3 44L13 33.5C20 35.5 27 36.5 33 36.5C30 41 26 46 21 51C29 48 35 43 39 37C47 37 55 35.5 63 33Z' +
            'M54 29a1.4 1.4 0 1 0 0.01 0z M47 29.5l1.2 0-1 5-1.2 0z M44.5 29.5l1.2 0-1 5-1.2 0z M42 29.5l1.2 0-1 5-1.2 0z"/>'); },
        // My pick for the Overqueen (Nest didn't name one): a raised naga hood with a small crown.
        overqueen: function () { return svg('<path d="M24 6l4 6 4-7 4 7 4-6 1 10H23z"/>' +
            '<path fill-rule="evenodd" d="M32 18c9 0 15 6 15 14 0 6-4 10-8 12l-2 6c4 2 9 3 13 7-6 2-14 3-22 3-6 0-11-1-14-3 5-3 10-5 15-6l-2-7c-5-2-9-6-9-12 0-8 6-14 14-14z M26 29a2.5 2 0 1 0 5 0a2.5 2 0 1 0-5 0z M33 29a2.5 2 0 1 0 5 0a2.5 2 0 1 0-5 0z"/>'); },
        // Nest's ask: Kase's two cat tails, one hooked over, one flicking up.
        kase: function () { return svg('<g transform="translate(4 3) scale(0.875)">' +
            '<path d="M35.8 62.5L33.6 57.9L30.9 53.8L27.8 50.1L24.7 46.8L21.7 43.7L19.0 40.6L16.8 37.6L15.2 34.5L14.2 31.2L14.1 27.4L14.7 23.9L15.8 20.9L17.2 18.3L18.8 16.3L20.4 14.9L21.9 14.1L23.0 13.9L23.7 14.0L24.2 14.4L24.8 15.6L29.2 14.4L28.0 11.7L25.8 9.7L23.1 9.0L20.3 9.4L17.6 10.6L15.1 12.5L12.7 15.1L10.7 18.3L9.0 22.2L7.9 26.6L7.7 31.9L8.7 36.8L10.6 41.2L13.0 45.2L15.8 48.8L18.6 52.3L21.2 55.6L23.5 58.9L25.2 62.1L26.2 65.5Z"/><circle cx="27.0" cy="15.0" r="2.2"/><path d="M37.8 65.3L38.8 61.6L40.5 58.3L42.6 55.3L45.2 52.5L48.1 49.6L51.0 46.7L53.8 43.6L56.1 40.0L57.7 35.8L58.2 31.0L57.9 27.3L57.3 23.9L56.6 20.8L55.8 18.0L55.1 15.5L54.5 13.3L54.1 11.3L54.1 9.5L54.3 7.8L55.0 6.1L51.0 3.9L49.9 6.4L49.3 9.0L49.2 11.6L49.5 14.2L49.9 16.7L50.5 19.4L51.1 22.0L51.5 24.9L51.8 27.8L51.8 31.0L51.3 34.0L50.1 36.6L48.2 39.0L45.8 41.4L42.9 43.9L39.7 46.5L36.4 49.6L33.2 53.2L30.4 57.6L28.2 62.7Z"/><circle cx="53.0" cy="5.0" r="2.2"/>' +
            '</g>'); },
        // Sophora: her frosted blade with two lop ears hanging off the guard (my pick).
        sophora: function () { return svg('<path d="M31 3h2l2 6v33h-6V9z"/><rect x="20" y="42" width="24" height="4" rx="2"/><rect x="30" y="46" width="4" height="12"/><circle cx="32" cy="60" r="3"/>' +
            '<path d="M21 46c-6 2-10 9-9 15 4-1 8-6 9-15z M43 46c6 2 10 9 9 15-4-1-8-6-9-15z"/>'); },
        // Emmy: a KihaCorp-style pistol with a pair of tall jackal ears over the slide (my pick).
        emmy: function () { return svg('<path d="M14 12l4-9 4 10z M24 13l4-10 4 9z"/><path d="M8 18h48v9H30l-3 4h-4l-1 4h-6l-4 22H4l6-27H8z"/><rect x="56" y="20" width="4" height="4"/><path fill="none" stroke="currentColor" stroke-width="3" d="M22 31q0 7 7 7h3v-7"/>'); },
        letter: function (id) { return svg('<circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="4"/>' +
            '<text x="32" y="43" text-anchor="middle" font-size="30" font-weight="700" font-family="sans-serif">' + esc(ROSTER[id].name.charAt(0)) + "</text>"); },
        empty: function () { return svg('<circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5" opacity="0.6"/>' +
            '<path opacity="0.6" d="M29 20h6v9h9v6h-9v9h-6v-9h-9v-6h9z"/>'); }
    };
    function logoFor(id) {
        if (!id || !ROSTER[id]) return LOGOS.empty();
        var k = ROSTER[id].logo;
        if (k === "dane") return LOGOS.dane(!!fol("DANE").gear.offhand);
        if (k === "letter") return LOGOS.letter(id);
        return (LOGOS[k] || LOGOS.empty)();
    }

    // ---------------------------------------------------------------------------
    // Text bits for menus
    // ---------------------------------------------------------------------------
    function careerLine(id) { return careersText(id); }
    function itemName(obj) {
        if (!obj) return "nothing";
        var it = itemFrom(obj);
        return it ? P(function () { return it.longName; }, "something") : "something";
    }
    function memberSummary(id) {
        var r = fol(id), lv = level(id);
        var xpTxt = (lv >= MAX_LEVEL ? "max level" : (Math.floor(r.xp || 0) + " / " + xpMax(lv) + " XP"));
        var open = openLevel(id);
        var s = "<b>" + ROSTER[id].name + "</b>, level " + lv + " " + careerLine(id) + " (" + xpTxt + "). " +
            (r.mode === "orders" ? "Takes your orders." : "Does their own thing in fights.");
        if (open) s += " <b>Has a perk to pick for level " + open + ".</b>";
        return s;
    }
    function orderText(id) {
        var o = orders[id];
        if (!o) return fol(id).mode === "orders" ? "no order yet (will attack your target)" : "doing their own thing";
        if (o.kind === "guard") return "guarding";
        if (o.kind === "melee") return "attacking " + (o.target ? nameOf(o.target) : "your target");
        if (o.kind === "ranged") return "shooting " + (o.target ? nameOf(o.target) : "your target");
        if (o.kind === "tease") return "teasing " + (o.target ? nameOf(o.target) : "your target");
        if (o.kind === "heal") return healDef(o.key).name + (o.target ? " on " + (isPC(o.target) ? "you" : nameOf(o.target)) : "");
        if (o.kind === "hunt") return huntDef(o.key).name + (o.target ? " on " + nameOf(o.target) : "");
        if (o.kind === "assn") return assnDef(o.key).name + (o.target ? " on " + nameOf(o.target) : "");
        if (o.kind === "special") return o.name + (o.target ? " on " + nameOf(o.target) : "");
        return "?";
    }

    // ---------------------------------------------------------------------------
    // Party menu in a fight (doesn't use up Steele's turn)
    // ---------------------------------------------------------------------------
    function backToFight() { var cc = container(); if (cc) P(function () { cc.generateCombatMenu(true); }); }
    function combatSay(t) { P(function () { window.combatOutput(t); }); }
    function partyCombatMenu() {
        var party = partyInFight();
        window.clearMenu();
        var lines = ["<b>Your party</b>"];
        party.forEach(function (c, i) {
            var id = c.__tnParty;
            lines.push(ROSTER[id].name + ": " + (alive(c) ? "" : "<b>down</b>, ") +
                Math.round(P(function () { return c.HP(); }, 0)) + "/" + Math.round(P(function () { return c.HPMax(); }, 0)) + " HP, " +
                Math.round(P(function () { return c.energy(); }, 0)) + " energy. " +
                (fol(id).mode === "orders" ? "Orders" : "Own Thing") + ": " + orderText(id) + ".");
            if (i < 2 && alive(c)) window.addButton(i, ROSTER[id].name, function () { return (memberCombatMenu)(c); }, ROSTER[id].name, "Tell " + ROSTER[id].name + " what to do this round.");
            else if (i < 2) window.addDisabledButton(i, ROSTER[id].name, ROSTER[id].name, ROSTER[id].name + " is down.");
        });
        combatSay(lines.join("\n"));
        window.addButton(5, "Party Talk", function () {
            var ids = party.filter(alive).map(function (c) { return c.__tnParty; });
            var foes = P(function () { return CM().getHostileActors(); }, []) || [];
            combatSay(talkText(ids, foes) || "Nobody has anything to say.");
        }, "Party Talk", "Hear what your crew thinks of this fight. This doesn't use up your turn.");
        window.addButton(14, "Back", backToFight);
    }
    function pickTarget(list, label, done, back) {
        window.clearMenu();
        list.slice(0, 13).forEach(function (t, i) {
            window.addButton(i, cap(isPC(t) ? "You" : nameOf(t)), function () { done(t); }, label, "Choose " + (isPC(t) ? "yourself" : nameOf(t)) + ".");
        });
        window.addButton(14, "Back", back);
    }
    function give(c, o) {
        orders[c.__tnParty] = o;
        combatSay(ROSTER[c.__tnParty].name + " will be " + orderText(c.__tnParty) + " this round.");
        partyMenuSoon();
    }
    function partyMenuSoon() {
        // Rebuild the party menu with the order shown, without touching the combat log just written.
        var party = partyInFight();
        window.clearMenu();
        party.forEach(function (c, i) {
            if (i < 2 && alive(c)) window.addButton(i, ROSTER[c.__tnParty].name, function () { return (memberCombatMenu)(c); }, ROSTER[c.__tnParty].name, "Change " + ROSTER[c.__tnParty].name + "’s order.");
        });
        window.addButton(14, "Back", backToFight);
    }
    function memberCombatMenu(c) {
        var id = c.__tnParty, r = fol(id);
        var foes = liveOf(P(function () { return CM().getHostileActors(); }, []) || []);
        var allies = P(function () { return CM().getFriendlyActors(); }, []) || [];
        var back = function () { memberCombatMenu(c); };
        var withFoe = function (o) { if (foes.length <= 1) give(c, Object.assign(o, { target: foes[0] })); else pickTarget(foes, "Target", function (t) { give(c, Object.assign(o, { target: t })); }, back); };
        window.clearMenu();
        combatSay(memberSummary(id) + "\nRight now: " + orderText(id) + ".");
        window.addButton(0, "Attack", function () { withFoe({ kind: "melee" }); }, "Attack", "A plain attack with " + poss(c) + " melee weapon.");
        if (hasRanged(c)) window.addButton(1, "Shoot", function () { withFoe({ kind: "ranged" }); }, "Shoot", "A plain shot with " + poss(c) + " ranged weapon.");
        else window.addDisabledButton(1, "Shoot", "Shoot", ROSTER[id].name + " has no ranged weapon.");
        window.addButton(2, "Guard", function () { give(c, { kind: "guard" }); }, "Guard", ROSTER[id].name + " holds back and watches your back this round.");
        if (canTease(c)) window.addButton(3, "Tease", function () { withFoe({ kind: "tease" }); }, "Tease", ROSTER[id].name + " puts on a show to turn a foe on, for lust damage. Like your own Tease, it works best with more libido and sexier gear, and a foe with strong willpower may shrug it off.");
        else window.addDisabledButton(3, "Tease", "Tease", teaseBlock(c));
        var slot = 4;
        healKit(id, P(function () { return c.level; }, 1)).forEach(function (h) {
            if (slot > 12) return;
            if (!canHeal(c, h.key)) { window.addDisabledButton(slot++, h.name, h.name, h.desc + "\n\nNot ready (" + h.energy + " energy" + ((h.key === "revive" || h.key === "remedy") ? ", once a fight" : "") + ")."); return; }
            window.addButton(slot++, h.name, function () {
                if (h.key === "touch") pickTarget(liveOf(allies), h.name, function (t) { give(c, { kind: "heal", key: h.key, target: t }); }, back);
                else if (h.key === "revive") {
                    var down = allies.filter(function (a) { return !alive(a) && !isRobot(a); });
                    if (!down.length) { combatSay("Nobody on your side is down."); return; }
                    pickTarget(down, h.name, function (t) { give(c, { kind: "heal", key: h.key, target: t }); }, back);
                } else if (h.key === "poke") {
                    var ok = foes.filter(function (t) { return !isRobot(t); });
                    if (!ok.length) { combatSay("There’s nothing with power points to poke here."); return; }
                    if (ok.length === 1) give(c, { kind: "heal", key: h.key, target: ok[0] });
                    else pickTarget(ok, h.name, function (t) { give(c, { kind: "heal", key: h.key, target: t }); }, back);
                } else give(c, { kind: "heal", key: h.key });
            }, h.name, h.desc + "\n\nCosts " + h.energy + " energy.");
        });
        huntKit(id, P(function () { return c.level; }, 1)).forEach(function (h) {
            if (slot > 12 || h.passive) return;
            if (!canHunt(c, h.key)) { window.addDisabledButton(slot++, h.name, h.name, h.desc + "\n\n" + (hasBow(c) ? "Not ready (" + h.energy + " energy)." : "Needs a bow in her Ranged slot.")); return; }
            window.addButton(slot++, h.name, function () {
                if (h.key === "hide" || h.key === "volley") give(c, { kind: "hunt", key: h.key });
                else withFoe({ kind: "hunt", key: h.key });
            }, h.name, h.desc + "\n\nCosts " + h.energy + " energy.");
        });
        assnKit(id, P(function () { return c.level; }, 1)).forEach(function (h) {
            if (slot > 12 || h.passive) return;
            if (!canAssn(c, h.key)) {
                var why = c.__tnAloft ? "She’s in the air and will dive on her next turn." : (h.ranged && !hasRanged(c)) ? "Needs a gun in her Ranged slot." : (h.key === "subdue" && usedOnce(c, "subdue")) ? "Already used this fight." : "Not ready (" + h.energy + " energy).";
                window.addDisabledButton(slot++, h.name, h.name, h.desc + "\n\n" + why); return;
            }
            window.addButton(slot++, h.name, function () {
                if (h.key === "sweep" || h.key === "magdump" || h.key === "flight") give(c, { kind: "assn", key: h.key });
                else withFoe({ kind: "assn", key: h.key });
            }, h.name, h.desc + "\n\nCosts " + h.energy + " energy.");
        });
        specialsFor(c).forEach(function (at) {
            if (slot > 12) return;
            window.addButton(slot++, at.ButtonName, function () {
                if (at.RequiresTarget) withFoe({ kind: "special", name: at.ButtonName });
                else give(c, { kind: "special", name: at.ButtonName });
            }, at.TooltipTitle || at.ButtonName, (at.TooltipBody || "") + "\n\nCosts " + at.EnergyCost + " energy.");
        });
        window.addButton(13, r.mode === "orders" ? "Own Thing" : "Orders", function () {
            r.mode = r.mode === "orders" ? "own" : "orders"; save();
            combatSay(ROSTER[id].name + (r.mode === "orders" ? " will wait for your orders from now on." : " will do their own thing from now on."));
            memberCombatMenu(c);
        }, r.mode === "orders" ? "Own Thing" : "Orders", r.mode === "orders" ? "Let " + ROSTER[id].name + " fight on their own, like a normal ally." : "Have " + ROSTER[id].name + " wait for your orders each round. With no order, they attack your target.");
        window.addButton(14, "Back", partyCombatMenu);
    }

    // ---------------------------------------------------------------------------
    // Party menu outside fights (Party button on Codex > Log > Companions)
    // ---------------------------------------------------------------------------
    function sceneStart(title) {
        window.clearOutput();
        P(function () { window.showName("\n" + title.toUpperCase()); });
        window.clearMenu();
    }
    function say(t) { window.output(t); }
    function inParty(id) { return data().slots.indexOf(id) >= 0; }
    var OFF_SHIP = "You can only bring crew along from your ship.";
    function dropMissing() {
        // Anyone in a slot who can't come along any more is left behind, and only rejoins from the ship.
        var d = data(), changed = false;
        [0, 1].forEach(function (i) { var id = d.slots[i]; if (id && (!ROSTER[id] || !available(id))) { d.slots[i] = null; changed = true; } });
        if (changed) save();
    }
    function partyScene() {
        dropMissing();
        var d = data();
        sceneStart("Party");
        var txt = "Two of your crew can come along on your adventures. They fight beside you, level up from what you beat together, and you pick their perks.";
        if (lastNews.length) { txt += "\n\n" + lastNews.map(function (n) { return "<b>" + n + "</b>"; }).join("\n"); lastNews = []; }
        [0, 1].forEach(function (i) {
            var id = d.slots[i];
            txt += "\n\n<b>Slot " + (i + 1) + ":</b> " + (id && ROSTER[id] && available(id) ? memberSummary(id) : "empty.");
        });
        if (!eligible().length) txt += "\n\nNone of your combat-ready crew is aboard right now.";
        if (tikaWorn()) txt += "\n\n<b>Tika</b> is riding along in your Accessory slot: level " + level("TIKA") + ", " + (level("TIKA") >= MAX_LEVEL ? "max level" : Math.floor(fol("TIKA").xp || 0) + " / " + xpMax(level("TIKA")) + " XP") + ". She earns half XP from your fights there." + (openLevel("TIKA") ? " She has a perk to pick (put her in a party slot to choose it)." : "");
        say(txt);
        var ids = partyIds();
        if (ids.length) window.addButton(0, "Interact", function () {
            sceneStart("Party");
            say(talkText(ids) || "Nobody has anything to say about this place.");
            window.addButton(0, "Again", function () { partyScene(); }, "Again", "Back to the party.");
            window.addButton(14, "Back", partyScene);
        }, "Interact", "Hear what your party thinks of where you are.");
        else window.addDisabledButton(0, "Interact", "Interact", "Nobody is in your party.");
        if (!onShip() && !partyIds().length) txt += "\n\n" + OFF_SHIP;
        [0, 1].forEach(function (i) {
            var id = d.slots[i];
            var here = id && ROSTER[id] && available(id);
            var label = here ? ROSTER[id].name : "Slot " + (i + 1);
            if (!here && !onShip()) window.addDisabledButton(1 + i, label, label, OFF_SHIP);
            else window.addButton(1 + i, label, function () { slotScene(i); }, label, here ? "Gear, perks, behavior, or switch " + label + " out." : "Choose who fills this slot.");
        });
        window.addButton(14, "Back", function () { if (partyBack) partyBack(); else window.mainGameMenu(); });
    }
    // Where the party screen's Back goes: the Codex Companions page when it was opened from there.
    var partyBack = null;
    function slotScene(i) {
        var d = data(), id = d.slots[i];
        if (!id || !ROSTER[id] || !available(id)) { chooseScene(i); return; }
        var r = fol(id);
        sceneStart(ROSTER[id].name);
        var txt = memberSummary(id);
        var gs = gearSlots(id).map(function (g) { return g.label + ": " + itemName(r.gear[g.key]); });
        txt += "\n\n<b>Gear:</b> " + gs.join(", ") + ".";
        var kit = healKit(id, level(id));
        if (kit.length) txt += "\n\n<b>Healer moves:</b> " + kit.map(function (h) { return h.name; }).join(", ") + ".";
        var hk = huntKit(id, level(id));
        if (hk.length) {
            txt += "\n\n<b>Huntress track:</b> " + hk.map(function (h) { return h.name; }).join(", ") + ".";
            var next = HUNT.filter(function (h) { return h.lvl > level(id); })[0];
            if (next) txt += " Next at level " + next.lvl + ": " + next.name + ".";
            txt += " Her moves need a bow; she brings a primitive bow if you don’t give her one.";
        }
        var ak = assnKit(id, level(id));
        if (ak.length) {
            txt += "\n\n<b>Assassin track:</b> " + ak.map(function (h) { return h.name; }).join(", ") + ".";
            var nx = ASSN.filter(function (h) { return h.lvl > level(id); })[0];
            if (nx) txt += " Next at level " + nx.lvl + ": " + nx.name + ".";
            txt += " Double Tap, Charge Shot and Mag Dump need a gun in her Ranged slot.";
        }
        var picked = r.perks.slice();
        txt += "\n\n<b>Perks you picked:</b> " + (picked.length ? picked.join(", ") : "none yet") + ".";
        say(txt);
        window.addButton(0, "Gear", function () { return (gearScene)(id); }, "Gear", "Give " + ROSTER[id].name + " weapons and gear from your inventory, or take them back.");
        var open = openLevel(id);
        if (open) window.addButton(1, "Perks", function () { return (perkScene)(id); }, "Perks", "Pick " + ROSTER[id].name + "’s perk for level " + open + ".");
        else window.addButton(1, "Perks", function () { return (perkScene)(id); }, "Perks", "See " + ROSTER[id].name + "’s perks, or change the ones you picked.");
        window.addButton(2, "Behavior", function () { behaviorScene(i); }, "Behavior", ROSTER[id].name + " now: " + (r.mode === "orders" ? "waits for your orders" : "does their own thing") + ".");
        window.addButton(3, "Switch Out", function () { switchScene(i); }, "Switch Out", onShip() ? "Bring someone else instead, or leave " + ROSTER[id].name + " aboard." : "Leave " + ROSTER[id].name + " behind. Only crew on your ship can join.");
        window.addButton(14, "Back", partyScene);
    }
    function behaviorScene(i) {
        var d = data(), id = d.slots[i];
        if (!id || !ROSTER[id]) { partyScene(); return; }
        var r = fol(id), nm = ROSTER[id].name;
        sceneStart(nm);
        say("How should " + nm + " act in fights?\n\n<b>Orders:</b> " + nm + " waits for what you tell them each round (Party button in fights). With no order, they attack your target.\n<b>Own Thing:</b> " + nm + " fights on their own, like a normal ally.\n\nRight now: <b>" + (r.mode === "orders" ? "Orders" : "Own Thing") + "</b>.");
        [["orders", "Orders", "Have " + nm + " wait for your orders each round."], ["own", "Own Thing", "Let " + nm + " fight on their own."]].forEach(function (m, n) {
            if (r.mode === m[0] || (m[0] === "own" && r.mode !== "orders")) window.addDisabledButton(n, m[1], m[1], nm + " already does this.");
            else window.addButton(n, m[1], function () { r.mode = m[0]; save(); slotScene(i); }, m[1], m[2]);
        });
        window.addButton(14, "Back", function () { slotScene(i); });
    }
    function switchScene(i) {
        var d = data(), id = d.slots[i];
        if (!id || !ROSTER[id]) { partyScene(); return; }
        var nm = ROSTER[id].name, n = 0;
        sceneStart("Party");
        var list = onShip() ? eligible().filter(function (x) { return x !== id && x !== d.slots[1 - i]; }) : [];
        var txt = onShip() ? (list.length ? "Who should take " + nm + "’s place?\n\n" + list.map(function (x) { return ROSTER[x].name + ": level " + level(x) + " " + careersText(x) + "."; }).join("\n") : "Nobody else from your crew can come along right now.") : OFF_SHIP + " If you leave " + nm + " behind, they head back to the ship until you bring them again.";
        say(txt);
        list.slice(0, 12).forEach(function (x) {
            window.addButton(n++, ROSTER[x].name, function () { d.slots[i] = x; fol(x); save(); slotScene(i); }, ROSTER[x].name, "Level " + level(x) + " " + careersText(x) + ".");
        });
        var leave = onShip() ? "Leave Aboard" : "Leave Behind";
        window.addButton(13, leave, function () { d.slots[i] = null; save(); partyScene(); }, leave, nm + (onShip() ? " stays on the ship." : " goes back to the ship.") + " They keep their gear and levels.");
        window.addButton(14, "Back", function () { slotScene(i); });
    }
    function chooseScene(i) {
        var d = data(), other = d.slots[1 - i];
        sceneStart("Party");
        if (!onShip()) { say(OFF_SHIP); window.addButton(14, "Back", partyScene); return; }
        var list = eligible().filter(function (id) { return id !== other; });
        if (!list.length) { say("Nobody else from your crew can come along right now."); window.addButton(14, "Back", partyScene); return; }
        say("Who should take slot " + (i + 1) + "?\n\n" + list.map(function (id) { return ROSTER[id].name + ": level " + level(id) + " " + careersText(id) + "."; }).join("\n") + (onCrew("KASE") && kaseHurt("KASE") ? "\n\nKase can’t come along until his broken arm heals." : ""));
        list.slice(0, 13).forEach(function (id, n) {
            window.addButton(n, ROSTER[id].name, function () { d.slots[i] = id; fol(id); save(); slotScene(i); }, ROSTER[id].name, "Level " + level(id) + " " + careersText(id) + ".");
        });
        window.addButton(14, "Back", partyScene);
    }
    function perkScene(id) {
        var r = fol(id), lv = openLevel(id);
        sceneStart(ROSTER[id].name);
        if (!lv) {
            say(r.perks.length
                ? ROSTER[id].name + "’s perks: " + r.perks.join(", ") + ".\n\nNo new perk to pick right now. You can clear these and pick them all again."
                : "No perk to pick right now. " + ROSTER[id].name + " gets one when they level up.");
            if (r.perks.length) window.addButton(13, "Change Perks", function () { return (respecScene)(id); }, "Change Perks", "Clear " + ROSTER[id].name + "’s perk picks and choose them again, level by level.");
            window.addButton(14, "Back", function () { slotScene(data().slots.indexOf(id)); });
            return;
        }
        var opts = choicesAt(id, lv).filter(function (x) { return r.perks.indexOf(x.perkName) < 0; });
        var left = picksPerLevel() - choicesAt(id, lv).filter(function (x) { return r.perks.indexOf(x.perkName) >= 0; }).length;
        var ask = left > 1 ? "Pick " + left + " level " + lv + " perks for " + ROSTER[id].name + " (Unlocked Perks: both abilities)"
            : picksPerLevel() > 1 ? "Pick " + ROSTER[id].name + "’s second level " + lv + " perk"
            : "Pick a level " + lv + " perk for " + ROSTER[id].name;
        say(ask + " (" + careersText(id) + "):\n\n" +
            opts.map(function (x) { return "<b>" + x.perkName + ":</b> " + P(function () { return x.perkDescription; }, ""); }).join("\n\n"));
        opts.slice(0, 13).forEach(function (x, n) {
            window.addButton(n, x.perkName, function () {
                r.perks.push(x.perkName); save();
                if (openLevel(id)) perkScene(id); else slotScene(data().slots.indexOf(id));
            }, x.perkName, P(function () { return x.perkDescription; }, ""));
        });
        if (left > 1 && opts.length === left && opts.length <= 12) window.addButton(12, "Take Both", function () {
            opts.forEach(function (x) { if (r.perks.indexOf(x.perkName) < 0) r.perks.push(x.perkName); }); save();
            if (openLevel(id)) perkScene(id); else slotScene(data().slots.indexOf(id));
        }, "Take Both", "Give " + ROSTER[id].name + " " + opts.map(function (x) { return x.perkName; }).join(" and ") + ".");
        if (r.perks.length) window.addButton(13, "Change Perks", function () { return (respecScene)(id); }, "Change Perks", "Clear " + ROSTER[id].name + "’s perk picks and choose them again, level by level.");
        window.addButton(14, "Back", function () { slotScene(data().slots.indexOf(id)); });
    }
    function respecScene(id) {
        sceneStart(ROSTER[id].name);
        say("Clear all of " + ROSTER[id].name + "’s perk picks (" + fol(id).perks.join(", ") + ") and pick them again from level 2 up?");
        window.addButton(0, "Clear Them", function () { respec(id); perkScene(id); }, "Clear Them", "You pick every level again right away.");
        window.addButton(14, "Back", function () { perkScene(id); });
    }
    function respec(id) {
        var r = fol(id), lv = level(id);
        r.perks = [];
        r.levelsOpen = [];
        for (var n = 2; n <= lv; n++) if (choicesAt(id, n).length) r.levelsOpen.push(n);
        r.granted = Math.max(Number(r.granted) || 1, lv);
        save();
    }

    // Gear
    var TYPE_OF = { MELEE_WEAPON: 3, RANGED_WEAPON: 4, ARMOR: 5, SHIELD: 6, ACCESSORY: 9 };
    function gType(name) { return P(function () { var g = G()[name]; return typeof g === "number" ? g : TYPE_OF[name]; }, TYPE_OF[name]); }
    function isElectric(it) {
        return P(function () {
            var d = it.baseDamage, e = d && (d.electric || (d.getType && d.getType("electric")));
            if (e && (e.damageValue > 0 || e.value > 0)) return true;
            return /shock|electr|volt|arc|storm|thunder|lightning|tesla/i.test(it.getClassName() + " " + it.longName);
        }, false);
    }
    function fitsSlot(it, slot) {
        if (!it || isEmptyItem(it)) return false;
        if (P(function () { return it.type; }, -1) !== gType(slot.type)) return false;
        if (slot.key === "offhand") return isElectric(it);
        return true;
    }
    function giveItem(id, slot, it) {
        var pc = window.pc, r = fol(id);
        if (r.gear[slot.key] && !takeBack(id, slot)) return "No room in your inventory for what " + ROSTER[id].name + " is holding now.";
        var one = itemFrom(it.getSaveObject());
        if (!one) return "That item can’t be handed over.";
        P(function () { one.quantity = 1; });
        r.gear[slot.key] = one.getSaveObject();
        P(function () { pc.inventory.removeItemByRef(it, 1); });
        save();
        return "You hand " + ROSTER[id].name + " your " + P(function () { return one.longName; }, "item") + ".";
    }
    function takeBack(id, slot) {
        var pc = window.pc, r = fol(id), obj = r.gear[slot.key];
        if (!obj) return true;
        var it = itemFrom(obj);
        if (it && !isEmptyItem(it)) {
            var ok = P(function () { return pc.inventory.hasSpaceForItem(it); }, false);
            if (!ok) return false;
            P(function () { pc.inventory.insertItem(it); });
        }
        delete r.gear[slot.key];
        save();
        return true;
    }
    // ---------------------------------------------------------------------------
    // Gear card: the crewmate's picture in the middle with their gear boxes on each side,
    // like the player's own equipment card. Tapping a box opens that slot.
    // ---------------------------------------------------------------------------
    var bustLookup = null;
    function findBustLookup() {
        if (bustLookup) return bustLookup;
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        try { chunks.push([["tn-crew-party-bust-" + Date.now()], {}, function (r) { req = r; }]); } catch (err) { return null; }
        if (typeof req !== "function") return null;
        function ok(m) { return m && typeof m.rs === "function" && typeof m._G === "function" && typeof m.gM === "function"; }
        try { var m0 = req(94083); if (ok(m0)) bustLookup = m0.rs; } catch (err1) {}
        if (!bustLookup) {
            var cache = req.c || {};
            Object.keys(cache).some(function (k) { var ex = cache[k] && cache[k].exports; if (ok(ex)) { bustLookup = ex.rs; return true; } return false; });
        }
        return bustLookup;
    }
    function crewBust(id) {
        if (id === "STEPH") return stephBust();
        if (id === "OVERQUEEN") return P(function () { return (real(id) && real(id).bustDisplay) || "OVERQUEEN"; }, "OVERQUEEN");
        return P(function () { return real(id).bustDisplay; }, "") || "";
    }
    function bustSrc(bust) {
        if (!bust) return "";
        return P(function () {
            if (window.game && window.game.gameOptions && window.game.gameOptions.bustArtwork === false) return "";
            var k = bust.toLowerCase();
            if (window.flags.artistOverrides && window.flags.artistOverrides[k] === "custom" && window.flags.pathOverrides && window.flags.pathOverrides[k]) return window.flags.pathOverrides[k].x1 || "";
            var look = findBustLookup();
            var o = look ? look(bust) : null;
            return o && o.paths && o.paths.x1 ? "./" + o.paths.x1 : "";
        }, "") || "";
    }
    var gearCardId = null;
    function gearCard(id, activeKey) {
        var r = fol(id), slots = gearSlots(id), half = Math.ceil(slots.length / 2);
        gearCardId = id;
        function box(g) {
            var obj = r.gear[g.key], it = obj ? itemFrom(obj) : null;
            var icon = it ? P(function () { return window.svgIcon(it.iconDisplay); }, "") : "";
            var nm = it ? P(function () { return it.shortName; }, "Item") : "Empty";
            return '<div class="tncg-slot' + (it ? " tncg-full" : "") + (g.key === activeKey ? " tncg-on" : "") + '" data-tncg="' + g.key + '" title="' + esc(g.label + ": " + itemName(obj)) + '">' +
                '<div class="tncg-box">' + (icon || '<span class="tncg-none">+</span>') + '</div><div class="tncg-lab">' + esc(g.label) + '</div><div class="tncg-item">' + esc(nm) + '</div></div>';
        }
        var src = bustSrc(crewBust(id));
        var mid = src ? '<img class="tncg-img" src="' + esc(src) + '" alt="' + esc(ROSTER[id].name) + '">' : '<div class="tncg-logo">' + logoFor(id) + '</div>';
        return '<div class="tncg">' +
            '<div class="tncg-col">' + slots.slice(0, half).map(box).join("") + '</div>' +
            '<div class="tncg-mid">' + mid + '</div>' +
            '<div class="tncg-col">' + slots.slice(half).map(box).join("") + '</div>' +
            '<div class="tncg-foot">' + esc(ROSTER[id].name) + '’s Equipment</div></div>';
    }
    function onGearCardClick(ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest("[data-tncg]") : null;
        if (!b || !gearCardId || !ROSTER[gearCardId]) return;
        var key = b.getAttribute("data-tncg");
        var slot = gearSlots(gearCardId).filter(function (g) { return g.key === key; })[0];
        if (slot) { ev.preventDefault(); ev.stopPropagation(); gearSlotScene({ id: gearCardId, slot: slot }); }
    }
    function gearScene(id, msg) {
        var r = fol(id);
        sceneStart(ROSTER[id].name);
        var txt = gearCard(id) + (msg ? msg + "\n\n" : "") + "<b>" + ROSTER[id].name + "’s gear</b> (what you hand over replaces theirs in fights; an empty slot means they use their own kit). Tap a box or a button to change it.";
        if (id === "DANE") txt += "\n\nDane’s Second Sword slot takes an electrified blade, so he can fight with two shock swords again.";
        say(txt);
        gearSlots(id).forEach(function (g, n) {
            window.addButton(n, g.label, function () { return (gearSlotScene)({ id: id, slot: g }); }, g.label, "Change " + ROSTER[id].name + "’s " + g.label.toLowerCase() + ".");
        });
        window.addButton(14, "Back", function () { slotScene(data().slots.indexOf(id)); });
    }
    function gearSlotScene(a) {
        var id = a.id, slot = a.slot, r = fol(id);
        sceneStart(ROSTER[id].name);
        var items = P(function () { return window.pc.inventory.storage.filter(function (it) { return fitsSlot(it, slot); }); }, []) || [];
        say(gearCard(id, slot.key) + slot.label + ": " + itemName(r.gear[slot.key]) + "\n\n" + (items.length ? "What should " + ROSTER[id].name + " use?" : "You aren’t carrying anything that fits this slot" + (slot.key === "offhand" ? " (it needs an electrified melee weapon)" : "") + "."));
        items.slice(0, 12).forEach(function (it, n) {
            window.addButton(n, P(function () { return it.shortName; }, "Item"), function () { gearScene(id, giveItem(id, slot, it)); }, P(function () { return it.longName; }, "Item"), P(function () { return it.tooltip || it.description; }, ""));
        });
        if (r.gear[slot.key]) window.addButton(12, "Take Back", function () {
            var ok = takeBack(id, slot);
            gearScene(id, ok ? "You take it back." : "No room in your inventory for it.");
        }, "Take Back", "Put it back in your inventory.");
        window.addButton(14, "Back", function () { gearScene(id); });
    }
    function sendEveryoneHome() {
        var d = data(), n = 0, stuck = 0;
        Object.keys(d.f).forEach(function (id) {
            GEAR_SLOTS.forEach(function (g) { if (d.f[id].gear && d.f[id].gear[g.key]) { if (takeBack(id, g)) n++; else stuck++; } });
        });
        d.slots = [null, null];
        save();
        return "Both slots are empty. " + n + " item" + (n === 1 ? "" : "s") + " went back to your inventory." + (stuck ? " " + stuck + " didn’t fit and are still with your crew." : "");
    }

    // ---------------------------------------------------------------------------
    // Party row in the inventory's Current Equipment panel (under Accessory / Clothing)
    // ---------------------------------------------------------------------------
    var activePanel = null;
    // One half-size party box (Nest's ask: half-size, on the inside of the accessory slots).
    function partyBox(React, panel, i) {
        var d = data();
        var id = d.slots[i];
        if (id && (!ROSTER[id] || !available(id))) id = null;
        return React.createElement("div", {
                key: "tnParty" + i,
                onClick: function () { slotClick(panel, i, id); },
                className: "equipmentSlot selectable tnPartySlot" + (id ? " tnPartyFull" : "") + (id && isPartySel(i, id) ? " active" : ""),
                title: id ? "Party " + (i + 1) + ": " + ROSTER[id].name + ", level " + level(id) + " " + careersText(id) : "Party " + (i + 1) + ": empty (choose a crewmate)"
            },
            React.createElement("div", { className: "box" },
                React.createElement("div", { className: "content" },
                    React.createElement("span", { className: "svgContainer tnPartyLogo", dangerouslySetInnerHTML: { __html: logoFor(id) } }))),
            React.createElement("span", { className: "focusBorder", tabIndex: "-1" }));
    }
    // Layout (Nest's asks):
    //  - Clothing Slot and Second Accessory both showing: one half-size box beside each accessory.
    //  - Only the Clothing row: both boxes on the far side of that row, party 1 full size in the
    //    corner and party 2 at three-quarter size beside it ("cornerR").
    //  - Only the Accessory 2 row: the same, mirrored on the far side of that row ("cornerL").
    //  - Neither: two three-quarter boxes side by side just inside Accessory ("wide").
    function partyPair(React, panel, which, key, size) {
        return React.createElement("div", { key: key, className: "tnPartyPair tnParty_" + size },
            which.map(function (i) { return partyBox(React, panel, i); }));
    }
    function forPlayer(panel) { return !!(modOn() && panel && window.pc && panel.character === window.pc); }
    // Second Accessory draws "Accessory 2" in its own row, and Clothing Slot can take that box into
    // the Clothing row. The Clothing row is drawn before the Tent / Accessory row, so it leaves a
    // note for tnPartyBoxes below.
    var clothNote = null;   // { shown: Clothing row drawn, acc2: it holds Accessory 2 }
    var inCloth = false;    // true while Clothing Slot is drawing its row
    function hasFragment(React) { return !!(React && React.Fragment); }
    function wrapAcc2() {
        var f = window.tnAcc2Row;
        if (typeof f !== "function" || f.__tnParty || f.__tnCloth) return;
        var w = function (React, panel) {
            var el = f(React, panel);
            if (!el || !forPlayer(panel) || !hasFragment(React)) return el;
            try {
                var kid = el.props.children;
                // Inside the Clothing row: half-size party box 2 beside Accessory 2. One Fragment
                // child, so Clothing Slot lifts it into its row whole.
                if (inCloth)
                    return React.cloneElement(el, null, React.createElement(React.Fragment, null,
                        partyPair(React, panel, [1], "tnPartyAcc2", "half"), kid));
                // Its own row: both boxes on the far (left) side, party 1 in the corner.
                return React.cloneElement(el, null, React.createElement(React.Fragment, null,
                    partyPair(React, panel, [0, 1], "tnPartyAcc2", "cornerL"), kid));
            } catch (err) { dbg("acc2: " + err); return el; }
        };
        w.__tnParty = true;
        window.tnAcc2Row = w;
    }
    function wrapCloth() {
        var f = window.tnClothRow;
        if (typeof f !== "function" || f.__tnParty) return;
        var w = function (React, panel) {
            var el;
            inCloth = true;
            try { el = f(React, panel); } finally { inCloth = false; }
            if (!forPlayer(panel)) return el;
            clothNote = { shown: !!el, acc2: false };
            if (!el) return el;
            try {
                var kids = React.Children.toArray(el.props.children);
                if (kids.length < 2) {
                    // Clothing box alone: both boxes on the far (right) side, party 1 in the corner.
                    kids.push(partyPair(React, panel, [1, 0], "tnPartyCloth", "cornerR"));
                    return React.cloneElement(el, null, kids);
                }
                clothNote.acc2 = true;
                var last = kids[kids.length - 1];
                if (last && last.type === React.Fragment) return el;   // already has party box 2
                kids.splice(kids.length - 1, 0, partyPair(React, panel, [1], "tnPartyCloth", "half"));
                return React.cloneElement(el, null, kids);
            } catch (err) { dbg("cloth: " + err); return el; }
        };
        w.__tnParty = true;
        window.tnClothRow = w;
    }
    function hookRows() { wrapAcc2(); wrapCloth(); }
    // Called from the game's Tent / Accessory row, just before the Accessory box.
    window.tnPartyBoxes = function (React, panel) {
        try {
            if (!forPlayer(panel)) return null;
            activePanel = panel;
            hookRows();
            var note = clothNote; clothNote = null;
            if (note && note.acc2) return partyPair(React, panel, [0], "tnPartyAcc1", "half");
            if (note && note.shown) return null;             // both boxes are in the Clothing row
            var f = window.tnAcc2Row;
            // The Accessory 2 row is drawn after this one and holds both boxes.
            if (f && f.__tnParty && hasFragment(React) && P(function () { return window.pc.inventory.accessory2; }, null)) return null;
            return partyPair(React, panel, [0, 1], "tnPartyAcc1", "wide");
        } catch (err) {
            dbg("boxes: " + err);
            return null;
        }
    };
    // The old full-size row is gone; kept so an older .mod with the new .js draws nothing twice.
    window.tnPartyRow = function () { return null; };
    // A filled party box acts like an equipment slot: the first tap selects it, so the
    // inventory's own Interact button (bottom row) works for that crewmate (Nest's ask).
    // Tapping the selected box again opens the picker to swap or empty the slot.
    function partySel() { return P(function () { var it = window.ui.state.selectedItem; return it && it.tnPartySlot !== undefined ? it : null; }, null); }
    function isPartySel(i, id) { var it = partySel(); return !!it && it.tnPartySlot === i && it.tnPartyId === id; }
    function clearPartySel() {
        P(function () { if (partySel() && activePanel && activePanel.props.onEquipmentSelected) activePanel.props.onEquipmentSelected(null); });
    }
    function slotClick(panel, i, id) {
        var cb = P(function () { return panel.props.onEquipmentSelected; }, null);
        if (!id || !cb || isPartySel(i, id)) { openPicker(i); return; }
        var it = partyItem(i, id);
        if (!it) { openPicker(i); return; }
        P(function () { window.selectCategory("All"); });
        cb(it);
        refreshPanel();
        setTimeout(syncLook, 0);
    }
    function partyItem(i, id) {
        var it = null;
        try {
            var p = Object.getPrototypeOf(window.pc.inventory.accessory);
            while (p && !(p.constructor && p.constructor.getClassName && p.constructor.getClassName() === "ItemSlotClass")) p = Object.getPrototypeOf(p);
            if (p) it = new p.constructor();
        } catch (e) { it = null; }
        if (!it) return null;
        var name = ROSTER[id].name;
        function def(k, v) { try { Object.defineProperty(it, k, { value: v, writable: true, configurable: true }); } catch (e) { } }
        def("tnPartySlot", i);
        def("tnPartyId", id);
        def("neverSerialize", true);
        def("emptySlot", true);
        def("shortName", name);
        def("longName", name);
        def("description", name);
        // The marker span lets the item card hide the stat rows (level, rarity, price), which mean nothing for a crewmate.
        def("tooltip", '<span class="tnPartyTip"></span>' + name + ", level " + level(id) + " " + careersText(id) + ". Look to see their Appearance, Interact to hear their thoughts; tap the box again to swap or empty the slot.");
        def("stackSize", 1);
        def("quantity", 1);
        def("is", function (o) { return o === it; });
        def("_isInteractable", true);
        def("interactAvailable", function () {
            if (P(function () { return window.inCombat(); }, false)) return { enabled: false, title: "Interact", tooltip: name + " is busy fighting." };
            return { enabled: true, title: "Interact", tooltip: "Hear what " + name + " thinks of where you are." };
        });
        def("interactFunction", function () {
            P(function () { window.popUIStateToMainText(); });
            partyTalk(id);
        });
        return it;
    }
    function partyTalk(id) {
        sceneStart(ROSTER[id].name);
        say(P(function () { return talkText([id]); }, "") || ROSTER[id].name + " has nothing to say about this place.");
        window.addButton(0, "Again", function () { partyTalk(id); }, "Again", "Hear more from " + ROSTER[id].name + ".");
        window.addButton(13, "Inventory", function () { window.showInventory({ force: true }); }, "Inventory", "Back to your inventory.");
        window.addButton(14, "Back", function () { window.mainGameMenu(); });
    }
    function refreshPanel() { P(function () { if (activePanel) activePanel.forceUpdate(); }); }
    // ---------------------------------------------------------------------------
    // Inspect on a party box shows that crewmate's own Appearance (Nest's ask).
    // The game keeps most crew Appearance scenes inside their crew menus, so we build
    // the menu with drawing, time and flag writes switched off, take the function its
    // Appearance button would run, then run that for real. Mods that rewrite a crewmate's
    // Appearance text (Anno's Dick, Azra No Cock, Syri's Pussy) still apply.
    // ---------------------------------------------------------------------------
    var LOOK_SRC = {
        ANNO: { menu: "annoFollowerMenu" },
        DANE: { direct: function () { return window.tnDane && window.tnDane.appearance; } },
        TIKA: { menu: "tikaCrewMenu" },
        ZEROPLUS: { direct: function () { return window.zeroPAppearance; } },
        SYRI: { menu: "SyriCrewMenu" },
        SHEKKA: { menu: "shekkaMainMenu" },
        PAIGE: { menu: "paigeCrewApproach" },
        PAULETTE: { direct: function () { return window.pauletteAppearance; } },
        EITAN: { menu: "eitanMenu" },
        KIRO: { menu: "approachKiro", args: [true] },
        AMBER: { menu: "amberMainMenu", args: [0] },
        SLYV: { menu: "slavebreakerApproach" },
        OLYMPIA: { menu: "approachOlympia" },
        SAM: { menu: "samMenu" },
        WULFE: { menu: "approachSiegwulfe" },
        GIANNA: { direct: function () { return window.giannaAppearance; } },
        KASE: { direct: function () { return window.kase && window.kase.kaseAppearance; } },
        RAMIS: { menu: "ramisCrewApproach" },
        AZRA: { menu: "azraMenu" },
        SOPHORA: { direct: function () { return window.tnSophora && window.tnSophora.appearance; } },
        EMMY: { direct: function () { return window.tnEmmyCrew && window.tnEmmyCrew.appearance; } }
    };
    // Written for the crewmates the game and their mods give no Appearance scene.
    function ownLook(id) {
        var c = real(id), nm = ROSTER[id].name;
        if (id === "STEPH") {
            var has = function (part) { return P(function () { return !!window.tnStephHas(part); }, false); };
            var t = "Steph Irson, the Galactic Huntress, looks every bit the star of her own nature show, from her sturdy boots to the bow slung across her back.";
            if (has("ears")) t += " A pair of furry cat ears pokes up from her hair now, twitching at every little sound.";
            if (has("gray")) t += " Her lips and eyes have taken on a glossy gray sheen since the goo got to her.";
            if (has("chest")) t += " Her chest has swollen far past what her old khakis were made to hold.";
            if (has("tail")) t += " A tail sways behind her, wagging whenever she gets excited.";
            if (stephEp() >= 5) t += " She’s changed a lot since her first episode, and she wears every change with a showman’s pride.";
            return t;
        }
        if (id === "PENNY") {
            var p = "Penny is a busty fennec fox-girl, short and curvy, with tawny orange-yellow fur, a short punky mohawk and a pair of oversized ears that swivel toward every sound.";
            p += " Her long, fluffy tail wags behind her whenever you come close, and she keeps her Peacekeeper badge pinned on even aboard your ship.";
            if (P(function () { return c.hasCock(); }, false)) p += " A sheath tucked between her thighs hides the cock you talked her into growing.";
            return p;
        }
        if (id === "OVERQUEEN") return "Mel’Ysolte, the Overqueen, rises tall on her coils with her hood lifted and her scales gleaming. She carries herself like the queen she is, even aboard your ship.";
        if (id === "VARMINTPET") return nm + " is a big, blue varmint about the size of a burly terran doberman, squat and rippling with muscle. Spikes crown " + P(function () { return c.mf("his", "her"); }, "its") + " flat head, a pair of them curling like ram horns, and those big green eyes follow you everywhere, hoping for a treat.";
        var l = P(function () { return c.long; }, "") || "";
        if (id === "FERUZE" && l.length > 40) return l;
        return nm + " lets you look " + P(function () { return c.mf("him", "her"); }, "them") + " over.";
    }
    // The game makes window.flags a getter with no setter (0.9.169 and 0.9.171), so a plain
    // "window.flags = ..." throws in strict code on Chrome and Android. We swap it with
    // defineProperty and put the game's own descriptor back afterwards. If the property can't be
    // swapped safely, we don't build the menu at all (it would write the real flags) and Look
    // uses the mod's own text instead.
    function swapFlags(shadowFlags) {
        var desc = P(function () { return Object.getOwnPropertyDescriptor(window, "flags"); }, null);
        if (!desc) return null;
        if (desc.configurable) {
            try {
                Object.defineProperty(window, "flags", { value: shadowFlags, writable: true, configurable: true, enumerable: !!desc.enumerable });
                if (window.flags === shadowFlags) return function () { Object.defineProperty(window, "flags", desc); };
                Object.defineProperty(window, "flags", desc);
            } catch (err) { dbg("flags swap: " + err); P(function () { Object.defineProperty(window, "flags", desc); }); }
            return null;
        }
        if ("value" in desc && desc.writable) {
            try {
                window.flags = shadowFlags;
                if (window.flags === shadowFlags) return function () { window.flags = desc.value; };
                window.flags = desc.value;
            } catch (err) { dbg("flags swap: " + err); P(function () { window.flags = desc.value; }); }
        }
        return null;
    }
    function harvestLook(src) {
        var fn = src.direct ? P(src.direct, null) : P(function () { return window[src.menu]; }, null);
        if (typeof fn !== "function") return null;
        if (src.direct) return fn;
        var realFlags = P(function () { return window.flags; }, null);
        if (!realFlags || typeof realFlags !== "object") return null;
        var NAMES = ["clearOutput", "output", "processTime", "showBust", "showName", "author", "clearMenu", "clearAll", "clearBust",
            "setButtonDisabled", "addDisabledButton", "addGatedButton", "addButton", "addOverrideItemButton", "mainGameMenu", "userInterface"];
        var saved = {}, found = null, shadow = Object.create(null), gone = Object.create(null), restoreFlags = null;
        NAMES.forEach(function (n) { saved[n] = window[n]; });
        function grab(slot, label, func) { if (!found && label === "Appearance" && typeof func === "function") found = func; }
        try {
            restoreFlags = swapFlags(new Proxy(realFlags, {
                get: function (t, k) { if (k in shadow) return shadow[k]; if (gone[k]) return undefined; return t[k]; },
                set: function (t, k, v) { shadow[k] = v; delete gone[k]; return true; },
                deleteProperty: function (t, k) { delete shadow[k]; gone[k] = 1; return true; },
                has: function (t, k) { return (k in shadow) || (!gone[k] && (k in t)); }
            }));
            if (!restoreFlags) { dbg("look harvest " + (src.menu || "") + ": flags can't be swapped, using the mod's own look"); return null; }
            NAMES.forEach(function (n) { if (n !== "userInterface") window[n] = function () { }; });
            window.addButton = grab;
            window.addGatedButton = grab;
            fn.apply(null, src.args || []);
        } catch (err) {
            dbg("look harvest " + (src.menu || "") + ": " + err);
        } finally {
            NAMES.forEach(function (n) { try { window[n] = saved[n]; } catch (e) { dbg("look restore " + n + ": " + e); } });
            if (restoreFlags) { try { restoreFlags(); } catch (e) { dbg("look restore flags: " + e); } }
        }
        return found;
    }
    // Look has no Gear button (Nest's ask, Dec 30): gear is changed in Party > their name > Gear.
    function lookButtons(id) {
        window.clearMenu();
        window.addButton(0, "Interact", function () { partyTalk(id); }, "Interact", "Hear what " + ROSTER[id].name + " thinks of where you are.");
        window.addButton(13, "Inventory", function () { window.showInventory({ force: true }); }, "Inventory", "Back to your inventory.");
        window.addButton(14, "Back", function () { window.mainGameMenu(); });
    }
    function crewLook(id) {
        if (!ROSTER[id]) return;
        var src = LOOK_SRC[id], fn = src ? harvestLook(src) : null, ok = false;
        if (fn) {
            try {
                window.clearOutput();
                fn.call(id === "KASE" ? window.kase : null);
                ok = true;
            } catch (err) { dbg("look " + id + ": " + err); }
        }
        if (!ok) {
            sceneStart(ROSTER[id].name);
            P(function () { var b = crewBust(id); if (b) window.showBust(b); });
            say(ownLook(id));
        }
        lookButtons(id);
    }
    // The inventory's Inspect button belongs to the inventory panel, not the equipment panel, and
    // only shows an item card. While a party box is selected it becomes a Look button (Nest's ask)
    // that opens that crewmate's Appearance page; it goes back to Inspect for anything else.
    function hookInspect(panel) {
        if (!panel || panel.__tnInspect || typeof panel.inspectElement !== "function") return;
        var orig = panel.inspectElement;
        panel.inspectElement = function () {
            var it = partySel();
            if (it && ROSTER[it.tnPartyId]) { openLook(it.tnPartyId); return; }
            return orig.apply(this, arguments);
        };
        panel.__tnInspect = true;
        P(function () { panel.forceUpdate(); });
    }
    function openLook(id) {
        P(function () { window.popUIStateToMainText(); });
        crewLook(id);
    }
    function inspectOwner(btn) {
        var key = Object.keys(btn).filter(function (k) { return k.indexOf("__reactFiber") === 0; })[0];
        var f = key ? btn[key] : null, n = 0;
        while (f && n < 40) { if (f.stateNode && typeof f.stateNode.inspectElement === "function") return f.stateNode; f = f.return; n++; }
        return null;
    }
    function syncLook() {
        P(function () {
            var btn = document.getElementById("buttoninspect");
            if (!btn) return;
            var it = partySel(), on = !!(it && ROSTER[it.tnPartyId]);
            if (on) hookInspect(inspectOwner(btn));
            var txt = btn.querySelector(".btnTxt"), want = on ? "Look" : "Inspect";
            if (txt && txt.textContent !== want) txt.textContent = want;
            if (on) {
                btn.setAttribute("title", "Look");
                btn.setAttribute("data-header", "Look");
                btn.setAttribute("data-body", "See " + ROSTER[it.tnPartyId].name + "’s Appearance.");
                btn.classList.remove("disabled");
                btn.__tnLook = 1;
            } else if (btn.__tnLook) {
                btn.setAttribute("title", "Inspect");
                btn.setAttribute("data-header", "Inspect");
                btn.__tnLook = 0;
            }
        });
    }
    // A tap on Look opens the Appearance even before the panel has picked up the new click handler.
    document.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("#buttoninspect") : null;
        if (!btn) return;
        var it = partySel();
        if (!it || !ROSTER[it.tnPartyId]) return;
        e.stopPropagation();
        e.preventDefault();
        openLook(it.tnPartyId);
    }, true);
    (function watchLook() {
        if (!document.body || typeof MutationObserver !== "function") { setTimeout(watchLook, 500); return; }
        var pending = false;
        new MutationObserver(function () {
            if (pending) return;
            pending = true;
            setTimeout(function () { pending = false; syncLook(); }, 0);
        }).observe(document.body, { childList: true, subtree: true });
    })();
    function closePicker() { var el = document.getElementById("tn-party-picker"); if (el) el.remove(); }
    function openPicker(i) {
        closePicker();
        dropMissing();
        var d = data(), other = d.slots[1 - i], cur = d.slots[i];
        var wrapEl = document.createElement("div");
        wrapEl.id = "tn-party-picker";
        var list = onShip() ? eligible().filter(function (id) { return id !== other; }) : [];
        var html = '<div class="tnpp-box"><div class="tnpp-head">Party slot ' + (i + 1) + '<button type="button" data-tnpp="close" class="tnpp-x" title="Close">×</button></div>';
        if (!onShip()) html += '<div class="tnpp-none">' + OFF_SHIP + '</div>';
        else if (!list.length) html += '<div class="tnpp-none">None of your combat-ready crew is aboard right now.</div>';
        list.forEach(function (id) {
            html += '<button type="button" class="tnpp-row' + (id === cur ? " tnpp-on" : "") + '" data-tnpp="' + id + '"><span class="tnpp-logo">' + logoFor(id) + '</span><span class="tnpp-text"><b>' + esc(ROSTER[id].name) + "</b><br>Level " + level(id) + " " + esc(careersText(id)) + "</span></button>";
        });
        if (onCrew("KASE") && kaseHurt("KASE")) html += '<div class="tnpp-none">Kase can’t come along until his broken arm heals.</div>';
        if (cur) html += '<button type="button" class="tnpp-row tnpp-empty" data-tnpp="empty"><span class="tnpp-logo">' + LOGOS.empty() + '</span><span class="tnpp-text">Leave the slot empty</span></button>';
        html += '<div class="tnpp-foot">Gear, perks and behavior: Party in the Codex.</div></div>';
        wrapEl.innerHTML = html;
        wrapEl.addEventListener("click", function (ev) {
            var b = ev.target.closest ? ev.target.closest("[data-tnpp]") : null;
            if (!b) { if (ev.target === wrapEl) closePicker(); return; }
            var v2 = b.getAttribute("data-tnpp");
            if (v2 === "close") { closePicker(); return; }
            if (v2 === "empty") d.slots[i] = null;
            else if (ROSTER[v2] && onShip() && available(v2)) { d.slots[i] = v2; fol(v2); }
            save(); closePicker(); clearPartySel(); refreshPanel();
        });
        document.body.appendChild(wrapEl);
    }
    function addCss() {
        if (document.getElementById("tn-crew-party-css")) return;
        var st = document.createElement("style");
        st.id = "tn-crew-party-css";
        st.textContent =
            // Party boxes on the inside of the accessory boxes (half or three-quarter size).
            ".equipmentCard .equipmentContent .equipmentRow .tnPartyPair{display:flex;align-self:center;margin-left:auto;margin-right:2%;pointer-events:none}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnPartyPair .equipmentSlot.tnPartySlot{margin:0}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_half{width:6.5%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_half .equipmentSlot.tnPartySlot{width:100%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_wide{width:21%;flex-direction:row}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_wide .equipmentSlot.tnPartySlot{width:46.4%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_wide .equipmentSlot.tnPartySlot + .equipmentSlot.tnPartySlot{margin-left:7.2%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnPartyPair.tnParty_cornerL,.equipmentCard .equipmentContent .equipmentRow .tnPartyPair.tnParty_cornerR{width:24.75%;align-items:center}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnPartyPair.tnParty_cornerL{margin-left:2%;margin-right:auto}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_cornerL .equipmentSlot.tnPartySlot:first-child,.equipmentCard .equipmentContent .equipmentRow .tnParty_cornerR .equipmentSlot.tnPartySlot:last-child{width:52.53%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_cornerL .equipmentSlot.tnPartySlot:last-child{width:39.39%;margin-left:8.08%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnParty_cornerR .equipmentSlot.tnPartySlot:first-child{width:39.39%;margin-right:8.08%}" +
            ".equipmentCard .equipmentContent .equipmentRow .tnPartySlot .box .content .svgContainer{padding:6%}" +
            // The party row makes the paper doll taller, so let the item card shrink and scroll inside
            // instead of spilling over the button row (Nest saw it cover Unequip and Interact).
            ".inventory > .flex-column > .itemCard{min-height:0;overflow:hidden}" +
            ".inventory > .flex-column > .itemCard .itemCardBody{min-height:2.5em}" +
            // A selected party slot shows only the crewmate's name, a Crewmate label and one line of text.
            ".itemCard:has(.tnPartyTip) .itemCardFooter,.itemCard:has(.tnPartyTip) .footer_hr{display:none}" +
            ".itemCard:has(.tnPartyTip) .itemType{visibility:hidden;position:relative}" +
            ".itemCard:has(.tnPartyTip) .itemType::after{content:'Crewmate';visibility:visible;position:absolute;right:0;top:0;white-space:nowrap}" +
            "#tnCodexPartySection{clear:both;padding-top:0.5em}#tnCodexPartySection .optionCategory{cursor:pointer;user-select:none}#tnCodexPartySection .optionCategory:active{background:var(--highlightColor,#8D31B0)}" +
            ".tnPartySlot .svgContainer.tnPartyLogo{display:flex;align-items:center;justify-content:center;opacity:.55}" +
            ".tnPartySlot.tnPartyFull .svgContainer.tnPartyLogo{opacity:1}" +
            ".tnPartySlot .svgContainer.tnPartyLogo svg{width:70%;height:70%}" +
            ".tncg{display:grid;grid-template-columns:1fr minmax(120px,1.4fr) 1fr;gap:8px;align-items:center;max-width:520px;margin:0 auto 12px;padding:10px;background:#16181d;border:1px solid #3a3f4b;border-radius:10px;color:#e4e6eb}" +
            ".tncg-col{display:flex;flex-direction:column;gap:8px}" +
            ".tncg-slot{display:flex;flex-direction:column;align-items:center;cursor:pointer;text-align:center;line-height:1.15}" +
            ".tncg-box{width:56px;height:56px;border:1px solid #3a3f4b;border-radius:8px;background:#20232a;display:flex;align-items:center;justify-content:center;color:#9fd0ff}" +
            ".tncg-box svg{width:80%;height:80%}" +
            ".tncg-full .tncg-box{border-color:#5a6372}" +
            ".tncg-on .tncg-box{border-color:#5aa9e6;box-shadow:0 0 0 2px rgba(90,169,230,.35)}" +
            ".tncg-slot:hover .tncg-box{background:#2a2e37}" +
            ".tncg-none{font-size:1.6em;opacity:.45}" +
            ".tncg-lab{font-size:.8em;opacity:.75;margin-top:3px}" +
            ".tncg-item{font-size:.85em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
            ".tncg-mid{display:flex;align-items:flex-end;justify-content:center;min-height:180px}" +
            ".tncg-img{max-width:100%;max-height:300px;object-fit:contain}" +
            ".tncg-logo{width:96px;height:96px;color:#9fd0ff}" +
            ".tncg-foot{grid-column:1 / -1;text-align:center;font-weight:700;opacity:.85}" +
            "#tn-party-picker{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:inherit}" +
            "#tn-party-picker .tnpp-box{background:#16181d;color:#e4e6eb;border:1px solid #3a3f4b;border-radius:10px;padding:12px;width:min(420px,92vw);max-height:86vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.6)}" +
            "#tn-party-picker .tnpp-head{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:1.1em;margin-bottom:8px}" +
            "#tn-party-picker .tnpp-x{background:none;border:none;color:#e4e6eb;font-size:1.4em;cursor:pointer}" +
            "#tn-party-picker .tnpp-row{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#20232a;color:#e4e6eb;border:1px solid #2f3440;border-radius:8px;padding:6px 8px;margin:4px 0;cursor:pointer}" +
            "#tn-party-picker .tnpp-row:hover{background:#2a2e37}" +
            "#tn-party-picker .tnpp-on{border-color:#5aa9e6}" +
            "#tn-party-picker .tnpp-logo{width:40px;height:40px;flex:0 0 40px;color:#9fd0ff}" +
            "#tn-party-picker .tnpp-none,#tn-party-picker .tnpp-foot{opacity:.75;font-size:.9em;margin-top:8px}";
        (document.head || document.documentElement).appendChild(st);
    }

    // ---------------------------------------------------------------------------
    // Party button on Codex > Log > Companions (Quest Helper's page). Nest asked for it there
    // and nowhere else, so rooms don't get a Party button. Aboard Steele's ship it shows whenever
    // a crewmate could come along; once Steele leaves the ship it shows only with someone in the party.
    // ---------------------------------------------------------------------------
    function onShip() { return P(function () { return !!window.InPCShipInterior(); }, false); }
    var PARTY_TIP = "Choose up to two crewmates to come along on adventures, hand them gear, pick their perks and hear what they think.";
    // On the ship: whenever a crewmate can come along. Off the ship: only while someone is in the party.
    function partyShowable() {
        if (!modOn()) return false;
        return onShip() ? !!(eligible().length || tikaWorn() || partyIds().length) : !!partyIds().length;
    }
    function codexPartyButton() {
        if (!partyShowable()) return;
        var back = P(function () { return window.tnQuestHelper.showCompanions; }, null);
        window.addButton(0, "Party", function () { partyBack = back; partyScene(); }, "Party", PARTY_TIP);
    }
    // Quest Helper on and switched on in TN Mod Settings.
    function qhOn() {
        return !!window.tnQuestHelper && P(function () {
            return window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function" || window.isTnModEnabled("TN_QuestHelper") !== false;
        }, true);
    }
    function codexBack() { P(function () { window.mainGameMenu(); }); P(function () { window.showCodex(); }); }
    function partyFromCodex() { partyBack = codexBack; partyScene(); }
    // Codex main page: Party in the empty bottom-left spot, only while Quest Helper is off
    // (with it on, Party is on Codex > Log > Companions). Nest's ask.
    function addMainCodexParty() {
        if (qhOn() || !partyShowable()) return;
        var b = P(function () { return window.ui.state.buttons[10]; }, null);
        if (b && b.title) return;
        window.addButton(10, "Party", partyFromCodex, "Party", PARTY_TIP);
    }
    function hookCodexMain() {
        var ui = window.ui;
        if (!ui || typeof ui.generateCodexButtons !== "function") return false;
        var ok = wrap(ui, "generateCodexButtons", "__tnCpCodex", function (orig) {
            return function () { var res = orig.apply(this, arguments); P(addMainCodexParty); return res; };
        });
        if (ok) window.generateCodexButtons = function () { return window.ui.generateCodexButtons(); };
        return ok;
    }
    // Other Codex pages: Party in the left bar, under Wiki, whether Quest Helper is on or not. Nest's ask.
    var SIDE_ID = "tnCodexPartySection";
    function codexHead() {
        var heads = document.querySelectorAll(".sidebarDetailsContainer > .headerText");
        for (var i = 0; i < heads.length; i++) if (/^Codex(?!: Mail)/.test((heads[i].textContent || "").trim())) return heads[i];
        return null;
    }
    function syncSide() {
        var old = document.getElementById(SIDE_ID);
        var head = P(function () { return window.ui.state.mainElement === 7; }, false) ? codexHead() : null;
        var want = !!head && (head.textContent || "").trim() !== "Codex" && partyShowable();
        if (!want) { if (old) old.remove(); return; }
        var host = head.parentElement, after = document.getElementById("tnCodexWikiSection");
        if (!after || after.parentElement !== host) {
            after = head;
            for (var c = head.nextElementSibling; c; c = c.nextElementSibling) if (c.classList && c.classList.contains("headerLine")) { after = c; break; }
        }
        if (old && old.parentElement === host && old.previousElementSibling === after) return;
        if (old) old.remove();
        var sec = document.createElement("div");
        sec.id = SIDE_ID;
        var btn = document.createElement("div");
        btn.className = "optionCategory";
        btn.setAttribute("role", "button");
        btn.setAttribute("tabindex", "0");
        btn.title = PARTY_TIP;
        var label = document.createElement("span");
        label.textContent = "Party";
        btn.appendChild(label);
        function run(ev) { ev.preventDefault(); ev.stopPropagation(); P(partyFromCodex); }
        btn.addEventListener("click", run);
        btn.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") run(ev); });
        sec.appendChild(btn);
        host.insertBefore(sec, after.nextSibling);
    }
    // Runs when the page changes, not on a timer.
    function watchSide() {
        if (!document.body || typeof MutationObserver !== "function") return false;
        var queued = false;
        new MutationObserver(function () {
            if (queued) return;
            queued = true;
            setTimeout(function () { queued = false; P(syncSide); }, 60);
        }).observe(document.body, { childList: true, subtree: true });
        return true;
    }
    function hookCodex() {
        var qh = window.tnQuestHelper;
        if (!qh || !Array.isArray(qh.companionButtons)) return false;
        if (qh.companionButtons.indexOf(codexPartyButton) < 0) qh.companionButtons.push(codexPartyButton);
        return true;
    }

    // ---------------------------------------------------------------------------
    // TN Mod Settings page
    // ---------------------------------------------------------------------------
    var lastMsg = "";
    // What Eitan calls Steele. "auto" says "my mate" only once Steele and Eitan have been together.
    var EITAN_NAMES = [["auto", "Automatic (mate if you're together, buddy if not)"], ["mate", "my mate"], ["buddy", "buddy"], ["friend", "my friend"], ["partner", "partner"], ["friendo", "friendo"], ["bud", "bud"], ["pal", "pal"], ["chum", "chum"], ["comrade", "comrade"], ["ally", "ally"], ["packmate", "packmate"], ["captain", "captain"], ["boss", "boss"], ["chief", "chief"], ["champ", "champ"], ["sport", "sport"], ["steele", "Steele"]];
    function eitanName() {
        var pick = (data().opts.eitanName || "auto");
        if (pick === "auto") pick = P(function () { return window.flags.EITAN_SEXED; }, 0) ? "mate" : "buddy";
        if (pick === "steele") return P(function () { return window.pc.short; }, "Steele");
        for (var i = 1; i < EITAN_NAMES.length; i++) if (EITAN_NAMES[i][0] === pick) return EITAN_NAMES[i][1];
        return "buddy";
    }
    // The varmint's gender, picked once it's aboard (VARMINT_IS_CREW set: 1 caught, 2 tamed by Natalie).
    // Uses the game's own Force Male / Force Fem / Force It Gender effects, which its pronoun code reads.
    var VARMINT_GENDERS = [["game", "Not chosen (the game's default)"], ["male", "Male (he/him)"], ["female", "Female (she/her)"], ["they", "They/them"], ["neutral", "Neutral (it)"]];
    var FORCE = { male: "Force Male Gender", female: "Force Fem Gender", neutral: "Force It Gender" };
    function varmintAboard() { return P(function () { return window.flags.VARMINT_IS_CREW !== undefined; }, false); }
    var THEY = { s: "they", heshe: "they", o: "them", himher: "them", pa: "their", hisher: "their", pp: "theirs", hishers: "theirs", sl: "themselves", himselfherself: "themselves", "he is": "they are" };
    // The game has no singular they, so the varmint's class answers they/them itself while "They/them" is picked.
    function theyOn() { return P(function () { return data().opts.varmintGender === "they"; }, false); }
    // Wrap one getCombatPronoun, on the class or on a creature that carries its own bound copy.
    function wrapThey(o) {
        var f = o && o.getCombatPronoun;
        if (typeof f !== "function" || f.__tnCpThey) return;
        var w = function (e) {
            if (!this.isPlural && THEY[e] && theyOn()) return THEY[e];
            return f.apply(this, arguments);
        };
        w.__tnCpThey = true;
        o.getCombatPronoun = w;
    }
    // The game only knows plural "they", so verbs after a singular they come out as "they dodges".
    // While the varmint is "they" and in the party, fight text is fixed to "they dodge", "they are", "they have".
    var THEY_FIX = { is: "are", "isn't": "aren't", "isn’t": "aren’t", was: "were", "wasn't": "weren't", "wasn’t": "weren’t", has: "have", "hasn't": "haven't", "hasn’t": "haven’t", does: "do", "doesn't": "don't", "doesn’t": "don’t", goes: "go", dies: "die", lies: "lie", ties: "tie", focuses: "focus" };
    var NOT_VERB = { always: 1, sometimes: 1, perhaps: 1, afterwards: 1, towards: 1, nevertheless: 1, nonetheless: 1, besides: 1, unless: 1, as: 1, us: 1, thus: 1, plus: 1, less: 1, its: 1, this: 1 };
    function singularVerb(w) {
        var l = w.toLowerCase();
        if (THEY_FIX[l]) return THEY_FIX[l];
        if (NOT_VERB[l] || l.length < 3 || !/s$/.test(l) || /(ss|us|is)$/.test(l)) return null;
        if (/[^aeiou]ies$/.test(l)) return w.slice(0, -3) + "y";
        if (/(ch|sh|x|z|o)es$/.test(l)) return w.slice(0, -2);
        return w.slice(0, -1);
    }
    function fixThey(t) {
        if (typeof t !== "string" || !/\bthey\b/i.test(t)) return t;
        return t.replace(/\b(they)((?:\s+\w+ly)?)\s+([A-Za-z’']+)/gi, function (m, they, adv, verb) {
            var v = singularVerb(verb);
            return v === null ? m : they + adv + " " + v;
        });
    }
    function theyInFight() { return theyOn() && P(function () { return partyIds().indexOf("VARMINTPET") >= 0; }, false); }
    function hookTheyText() {
        if (typeof window.combatAppend !== "function") return false;
        if (window.combatAppend.__tnCpThey) return true;
        var orig = window.combatAppend;
        var w = function (t) {
            if (theyInFight()) { var a = Array.prototype.slice.call(arguments); a[0] = fixThey(t); return orig.apply(this, a); }
            return orig.apply(this, arguments);
        };
        w.__tnCpThey = true;
        window.combatAppend = w;
        return true;
    }
    function hookThey() {
        var v = P(function () { return window.chars.VARMINTPET; }, null);
        if (!v) return false;
        wrapThey(v.constructor.prototype);
        if (Object.prototype.hasOwnProperty.call(v, "getCombatPronoun")) wrapThey(v);
        return true;
    }
    function applyVarmintGender(c) {
        P(hookThey);
        c = c || real("VARMINTPET");
        if (!c) return;
        if (Object.prototype.hasOwnProperty.call(c, "getCombatPronoun")) P(function () { wrapThey(c); });
        var pick = data().opts.varmintGender || "game";
        P(function () {
            Object.keys(FORCE).forEach(function (k) { if (c.hasStatusEffect(FORCE[k])) c.removeStatusEffect(FORCE[k]); });
            if (FORCE[pick]) c.createStatusEffect(FORCE[pick]);
        });
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var d = data();
        var html = "Two crewmates can come along on adventures. Pick them in the Party row of your inventory's Current Equipment panel (tap a filled box, then Interact to hear them), or with the Party button in the Codex (Log > Companions, the main page's bottom-left spot without Quest Helper, or the left bar under Wiki), where you also hand them gear, pick their perks and hear what they think. In fights, the Party button gives them orders without using your turn." +
            "<br><br>" + careersSummary();
        html += MK.status("Party now: " + (partyIds().map(function (id) { return ROSTER[id].name + " (level " + level(id) + ")"; }).join(", ") || "nobody") + ".");
        html += MK.check("join", d.opts.join, "Join fights", d.opts.join ? "Your party fights beside you in ground fights." : "Your party stays out of fights.");
        html += MK.check("cap", d.opts.cap15, "Level cap 15", d.opts.cap15 ? "Steele can reach level 15 and pick the new level 14 and 15 perks." : "Steele stops at the game's level 13.");
        html += MK.check("crewRestore", d.opts.crewRestore !== false, "Crew use Tease Restore", d.opts.crewRestore !== false ? "With the Tease Restore mod on, your crewmates' teases follow its Classic hit chance and Ignore enemy lust defense switches, like yours." : "Your crewmates' teases use the current game's rules, even with Tease Restore on.");
        html += MK.choose("azra", "<b>Azra's career</b>", AZRA_CAREERS, azraCareer(), "Azra fights as a " + (azraCareer() === "smug" ? "Smuggler" : "Tech Specialist") + ". The perks you pick for each career are kept, so switching back brings them back; levels with no pick for the new career open again for you to pick.");
        html += MK.choose("eitan", "<b>What Eitan calls Steele</b>", EITAN_NAMES, d.opts.eitanName || "auto", "Automatic has him say \"my mate\" only once you two have slept together, and \"buddy\" before that.");
        if (varmintAboard()) html += MK.choose("varmint", "<b>Your varmint is</b>", VARMINT_GENDERS, d.opts.varmintGender || "game", "Sets the words the game and your party use for your varmint.");
        else html += MK.status("<b>Your varmint:</b> once you bring a varmint aboard, you can pick its gender here.");
        html += MK.heading("Before removing this mod") + "Use Send everyone home so the gear you handed out comes back to your inventory." + (lastMsg ? "<br><br>" + lastMsg : "");
        return MK.page(html);
    }
    function oldBind(root) {
        if (!root || !root.querySelector) return;
        var asel = root.querySelector("[data-tn-cp-azra]");
        if (asel) asel.addEventListener("change", function () {
            var d = data();
            if (asel.value === "smug") d.opts.azraCareer = "smug"; else delete d.opts.azraCareer;
            save(); fol("AZRA");
        });
        var sel = root.querySelector("[data-tn-cp-eitan]");
        if (!sel) return;
        sel.addEventListener("change", function () {
            var d = data();
            if (sel.value === "auto") delete d.opts.eitanName; else d.opts.eitanName = sel.value;
            save();
        });
        var vsel = root.querySelector("[data-tn-cp-varmint]");
        if (vsel) vsel.addEventListener("change", function () {
            var d = data();
            if (vsel.value === "game") delete d.opts.varmintGender; else d.opts.varmintGender = vsel.value;
            save(); applyVarmintGender();
        });
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return oldBind(root);
        MK.bind(root, function (key, v) {
            var d = data();
            if (key === "join") { d.opts.join = !!v; save(); lastMsg = ""; }
            if (key === "cap") { d.opts.cap15 = !!v; save(); lastMsg = ""; }
            if (key === "crewRestore") { d.opts.crewRestore = !!v; save(); lastMsg = ""; }
            if (key === "azra") { if (v === "smug") d.opts.azraCareer = "smug"; else delete d.opts.azraCareer; save(); fol("AZRA"); lastMsg = ""; }
            if (key === "eitan") { if (v === "auto") delete d.opts.eitanName; else d.opts.eitanName = v; save(); }
            if (key === "varmint") { if (v === "game") delete d.opts.varmintGender; else d.opts.varmintGender = v; save(); applyVarmintGender(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var d = data();
        var html = "Two crewmates can come along on adventures. Pick them in the Party row of your inventory's Current Equipment panel (tap a filled box, then Interact to hear them), or with the Party button in the Codex (Log > Companions, the main page's bottom-left spot without Quest Helper, or the left bar under Wiki), where you also hand them gear, pick their perks and hear what they think. In fights, the Party button gives them orders without using your turn." +
            "\n\n" + careersSummary() +
            "\n\nParty now: " + (partyIds().map(function (id) { return ROSTER[id].name + " (level " + level(id) + ")"; }).join(", ") || "nobody") + "." +
            "\n\n<b>Join fights: " + (d.opts.join ? "On" : "Off") + "</b>\n" + (d.opts.join ? "Your party fights beside you in ground fights." : "Your party stays out of fights.") +
            "\n\n<b>Level cap 15: " + (d.opts.cap15 ? "On" : "Off") + "</b>\n" + (d.opts.cap15 ? "Steele can reach level 15 and pick the new level 14 and 15 perks." : "Steele stops at the game's level 13.") +
            "\n\n<b>Crew use Tease Restore: " + (d.opts.crewRestore !== false ? "On" : "Off") + "</b>\n" + (d.opts.crewRestore !== false ? "With the Tease Restore mod on, your crewmates' teases follow its Classic hit chance and Ignore enemy lust defense switches, like yours." : "Your crewmates' teases use the current game's rules, even with Tease Restore on.") +
            "\n\nBefore removing this mod, use Send everyone home so the gear you handed out comes back to your inventory." + (lastMsg ? "\n\n" + lastMsg : "");
        html += '<button type="button" data-mod-act="join">Join fights: ' + (d.opts.join ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="cap">Level cap 15: ' + (d.opts.cap15 ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="crewRestore">Crew use Tease Restore: ' + (d.opts.crewRestore !== false ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="home">Send everyone home</button>';
        html += '<div style="margin-top:10px"><b>Azra\'s career:</b> <select data-tn-cp-azra="1">';
        AZRA_CAREERS.forEach(function (o) { html += '<option value="' + o[0] + '"' + (o[0] === azraCareer() ? " selected" : "") + ">" + o[1] + "</option>"; });
        html += "</select></div><div>The perks you pick for each career are kept, so switching back brings them back; levels with no pick for the new career open again for you to pick.</div>";
        var pick = d.opts.eitanName || "auto";
        html += '<div style="margin-top:10px"><b>What Eitan calls Steele:</b> <select data-tn-cp-eitan="1">';
        EITAN_NAMES.forEach(function (o) { html += '<option value="' + o[0] + '"' + (o[0] === pick ? " selected" : "") + ">" + o[1] + "</option>"; });
        html += "</select></div><div>Automatic has him say \"my mate\" only once you two have slept together, and \"buddy\" before that.</div>";
        if (varmintAboard()) {
            var vg = d.opts.varmintGender || "game";
            html += '<div style="margin-top:10px"><b>Your varmint is:</b> <select data-tn-cp-varmint="1">';
            VARMINT_GENDERS.forEach(function (o) { html += '<option value="' + o[0] + '"' + (o[0] === vg ? " selected" : "") + ">" + o[1] + "</option>"; });
            html += "</select></div><div>Sets the words the game and your party use for your varmint.</div>";
        } else html += "<div style=\"margin-top:10px\"><b>Your varmint:</b> once you bring a varmint aboard, you can pick its gender here.</div>";
        return html;
    }
    function registerMenu() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Two party slots for combat-ready crew: they fight beside you, level up, use gear you give them, take career perks you pick, and comment on places and foes. Tika and Zero Plus get a 15-level healer track. Raises Steele's level cap to 15 with new perks.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                var d = data();
                if (act === "join") { d.opts.join = !d.opts.join; save(); lastMsg = ""; return true; }
                if (act === "cap") { d.opts.cap15 = !d.opts.cap15; save(); lastMsg = ""; return true; }
                if (act === "crewRestore") { d.opts.crewRestore = d.opts.crewRestore === false; save(); lastMsg = ""; return true; }
                if (act === "home") { lastMsg = sendEveryoneHome(); refreshPanel(); return true; }
                return false;
            }
        });
        return true;
    }

    // ---------------------------------------------------------------------------
    // Start-up
    // ---------------------------------------------------------------------------
    var done = { perks: false, attacks: false, combat: false, codex: false, codexMain: false, side: false, mod: false, they: false, theyText: false };
    function installStep() {
        if (!done.perks) done.perks = !!P(addPerkRecords, false);
        if (!done.attacks) done.attacks = !!P(addAttacks, false);
        if (!done.combat) done.combat = !!P(hookCombat, false);
        if (!done.codex) done.codex = !!P(hookCodex, false);
        if (!done.codexMain) done.codexMain = !!P(hookCodexMain, false);
        if (!done.side) done.side = !!P(watchSide, false);
        if (!done.mod) done.mod = !!P(registerMenu, false);
        if (!done.they) done.they = !!P(hookThey, false);
        if (!done.theyText) done.theyText = !!P(hookTheyText, false);
        P(addCss);
        P(function () { if (!window.__tnCrewGearClick) { window.__tnCrewGearClick = true; document.addEventListener("click", onGearCardClick, true); } });
        P(hookRows);
        return done.perks && done.attacks && done.combat && (done.codex || !window.tnQuestHelper) && done.codexMain && done.side && done.they && done.theyText && (done.mod || window.tnModMenuActive === false);
    }
    (function loop(tries) {
        if (installStep()) { dbg("Crew Party ready"); return; }
        if (tries < 240) setTimeout(function () { loop(tries + 1); }, 500);
        else dbg("Crew Party: some parts didn't load " + JSON.stringify(done));
    })(0);

    window.tnCrewParty = {
        data: data, level: level, partyIds: partyIds, buildCopy: buildCopy, fol: fol, openLevel: openLevel, perkScene: perkScene, respec: respec, choicesAt: choicesAt,
        HEAL: HEAL, NEW_PERKS: NEW_PERKS, logoFor: logoFor, talkText: talkText, lineFor: lineFor, partyScene: partyScene, openPicker: openPicker,
        partyCombatMenu: partyCombatMenu, memberCombatMenu: memberCombatMenu, orders: function () { return orders; },
        giveItem: giveItem, takeBack: takeBack, gearSlots: gearSlots, sendEveryoneHome: sendEveryoneHome, installed: function () { return done; },
        awardXP: awardXP, crewLook: crewLook, harvestLook: harvestLook, swapFlags: swapFlags, LOOK_SRC: LOOK_SRC, partyItem: partyItem, hookInspect: hookInspect, syncLook: syncLook, HUNT: HUNT, doHunt: doHunt, huntPick: huntPick, huntShot: huntShot, openingShots: openingShots, stephTalk: stephTalk, hasBow: hasBow, eligible: eligible, tikaWorn: tikaWorn, available: available, fill: fill, eitanName: eitanName, applyVarmintGender: applyVarmintGender, fixThey: fixThey, pageHtml: pageHtml, syncSide: syncSide, qhOn: qhOn, partyInFight: partyInFight, doHeal: doHeal, canHeal: canHeal, partyTurn: partyTurn, save: save,
        crewTease: crewTease, canTease: canTease, teaseRoll: teaseRoll, restorePart: restorePart, teaseBlock: teaseBlock, teaseDamage: teaseDamage
    };
})();
