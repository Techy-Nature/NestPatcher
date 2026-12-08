/*
 * TN_Reputation_v3.2.js - NestPatcher mod (TiTS 0.9.169). Desktop and Android. No .mod part.
 * ---------------------------------------------------------------------------------------
 * Codex > Log > Reputation: one page with every reputation the game tracks, a Steele Tech
 * reputation of the mod's own, and a history of recent changes.
 *
 *   KihaCorp (Phaedra)       flags.KIHAN_REPUTATION   (game; never below 0)
 *   Dhaal zaibatsu favor     flags.BRIGHTWATER_PP, PARAGON_PP, UTOPIAN_PP (Zaibatsu Shindig)
 *   Orryx (Myrellion)        flags.ORRYX_REP          (game; honey deal)
 *   Stormguard (Uveto)       flags.STORMGUARD_HONOR   (game; 0 Inferior, 1 Equal, 2 Superior)
 *   Cousin                   friend or rival (game: RIVAL_DANCE + FARROW_SAVED_CUZ), kissed,
 *                            slept together, Taivra / Shineglass fates. Shown, not logged.
 *   Familiarity & Affection  every affection / familiarity / trust value the save has
 *                            (Bianca, Shelly, Saendra, Pippa, Penny, Bess, Kiro, ...). Shown, not logged.
 *   Steele Tech              flags.TN_REP_STEELETECH  (this mod; starts at 0)
 *
 * Steele Tech reputation:
 *   +5  the first time Anno joins your crew (flags.ANNO_CREWMEMBER)
 *   +5  the first time Kase joins your crew (flags.KASE_CREW)
 *   -1  each time Steele turns Hard (pc.addHard) in a scene with an employee: anyone
 *       recruited to your crew, plus Anno and Kase (Steele Tech staff) anywhere, and
 *       Milly, the Steele Tech courier who picks up the probe on Mhen'ga
 *   +1  each time Steele turns Kind (pc.addNice) in a scene with an employee
 *   +1  each time Steele turns Kind or Mischievous (pc.addNice / pc.addMischievous)
 *       in a scene with your cousin
 *   -5  sending someone off the crew (the game's "X is no longer on your crew" line),
 *       -10 for Azra once Steele is her stud (azra.stud()). Anno and Kase don't count:
 *       they go back to working for Steele Tech. Crew who stay with you as a follower
 *       or as armor don't count either.
 *   Range -100 to 100. Saves that already have Anno or Kase on the crew get those
 *   bonuses the first time the save loads with this mod.
 *
 * The game's own "Display Reputation Changes" option (Options) also shows a note for the
 * changes the game doesn't announce itself: Orryx, Stormguard and Steele Tech.
 *
 * Reads the game's flags and wraps window.addButton, window.clearMenu, window.showName,
 * window.showBust, window.mainGameMenu, window.output, window.clearOutput and the player's addHard / addNice / addMischievous
 * (with tnWrap where the build has it). Stores TN_REP_STEELETECH, TN_REP_ST_ANNO,
 * TN_REP_ST_KASE, TN_REP_LAST and TN_REP_LOG in the save. Removing the mod leaves those
 * flags in the save, which the game ignores.
 *
 * Written by Claude at TechyNest's behest. Flag names read from the TiTS 0.9.161 game code
 * and the 0.9.166 save editor data; check in game on 0.9.169.
 */
(function () {
    "use strict";
    if (window.tnReputation) return;

    var MOD_ID = "Reputation";
    var LOG_MAX = 40;
    var ST_MIN = -100, ST_MAX = 100;

    function F() { return typeof flags !== "undefined" && flags ? flags : null; }
    function P(fn, dflt) { try { return fn(); } catch (err) { return dflt; } }
    function dbg(msg) { if (typeof window.tnDebugLog === "function") P(function () { window.tnDebugLog("Reputation: " + msg); }); }
    function modOn() {
        return typeof window.isTnModEnabled !== "function" || P(function () { return window.isTnModEnabled(MOD_ID) !== false; }, true);
    }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; });
    }
    function plusMinus(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n); }
    function notesOn() { return P(function () { return typeof window.isReputationInfoEnabled === "function" && !!window.isReputationInfoEnabled(); }, false); }

    // ------------------------------------------------------------------------------------
    // The groups
    // ------------------------------------------------------------------------------------
    function stormLabel(v) { return v <= 0 ? "Inferior" : v === 1 ? "Equal" : v === 2 ? "Superior" : "Respected"; }
    function steeleLabel(v) {
        if (v <= -25) return "Disgraced";
        if (v <= -10) return "Distrusted";
        if (v < 0) return "Doubted";
        if (v < 5) return "Unproven";
        if (v < 15) return "Respected";
        if (v < 30) return "Admired";
        return "Beloved";
    }
    function kihaLabel(v) {
        if (v >= 10) return "Trusted";
        if (v >= 5) return "Friendly";
        if (v >= 1) return "Welcome";
        return "Offworlder";
    }

    // key: what goes in TN_REP_LAST and the log. flag: the save flag. notify: the game
    // doesn't announce it, so this mod does (when the game's option is on).
    var GROUPS = [
        { key: "KIHA", flag: "KIHAN_REPUTATION", name: "KihaCorp", notify: false },
        { key: "BW", flag: "BRIGHTWATER_PP", name: "Bright Water LLC.", notify: false },
        { key: "PG", flag: "PARAGON_PP", name: "Paragon Inc.", notify: false },
        { key: "US", flag: "UTOPIAN_PP", name: "Utopian Skies", notify: false },
        { key: "ORRYX", flag: "ORRYX_REP", name: "Orryx", note: "Orryx Reputation", notify: true },
        { key: "SG", flag: "STORMGUARD_HONOR", name: "Stormguard", note: "Stormguard Honor", notify: true },
        { key: "ST", flag: "TN_REP_STEELETECH", name: "Steele Tech", notify: false } // notes come from bumpSteele
    ];
    function groupByKey(k) { for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].key === k) return GROUPS[i]; return null; }

    // ------------------------------------------------------------------------------------
    // Saved state (all in the save file)
    // ------------------------------------------------------------------------------------
    function readJson(name, dflt) {
        var f = F();
        if (!f || typeof f[name] !== "string") return dflt;
        return P(function () { return JSON.parse(f[name]); }, dflt);
    }
    function writeJson(name, v) { var f = F(); if (f) f[name] = JSON.stringify(v); }
    function snapshot() {
        var f = F(), s = {};
        GROUPS.forEach(function (g) { if (f[g.flag] !== undefined) s[g.key] = num(f[g.flag]); });
        return s;
    }
    function gameTime() {
        return P(function () {
            var gs = window.game.gamestate;
            var d = num(gs.days), h = num(gs.hours), m = num(gs.minutes);
            return "Day " + d + ", " + (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
        }, "");
    }
    function addLog(key, delta, value, why) {
        var log = readJson("TN_REP_LOG", []);
        if (!Array.isArray(log)) log = [];
        log.unshift({ t: gameTime(), k: key, d: delta, v: value, w: why || "" });
        if (log.length > LOG_MAX) log.length = LOG_MAX;
        writeJson("TN_REP_LOG", log);
    }
    function note(name, value, delta) {
        if (!notesOn() || typeof window.output !== "function") return;
        P(function () {
            window.output("\n\n<b>" + esc(name) + ": " + value + "</b> (<b><span class=\"" + (delta < 0 ? "bad" : "good") + "\">" + plusMinus(delta) + "</span></b>)");
        });
    }

    // ------------------------------------------------------------------------------------
    // Change detection: compares the flags with the last values seen in this save
    // ------------------------------------------------------------------------------------
    var busy = false;
    function check(quiet) {
        var f = F();
        if (!f || busy || !modOn()) return;
        busy = true;
        try {
            var first = typeof f.TN_REP_LAST !== "string";
            hireBonuses(first, quiet);
            var last = readJson("TN_REP_LAST", {}) || {};
            var now = snapshot();
            if (!first) {
                GROUPS.forEach(function (g) {
                    if (g.key === "ST") return; // logged where it changes
                    if (now[g.key] === undefined) return;
                    var before = last[g.key] === undefined ? 0 : last[g.key];
                    var d = now[g.key] - before;
                    if (!d) return;
                    addLog(g.key, d, now[g.key], "");
                    if (g.notify && !quiet) note(g.note || g.name, now[g.key], d);
                });
            }
            writeJson("TN_REP_LAST", now);
        } catch (err) {
            dbg("check: " + (err && err.message || err));
        }
        busy = false;
    }

    // ------------------------------------------------------------------------------------
    // Steele Tech reputation
    // ------------------------------------------------------------------------------------
    function steele() { var f = F(); return f ? num(f.TN_REP_STEELETECH) : 0; }
    function bumpSteele(delta, why, quiet) {
        var f = F();
        if (!f || !delta || !modOn()) return;
        var before = steele();
        var v = Math.max(ST_MIN, Math.min(ST_MAX, before + delta));
        f.TN_REP_STEELETECH = v;
        var d = v - before;
        if (!d) return;
        addLog("ST", d, v, why);
        // keep TN_REP_LAST in step so check() doesn't log it again
        var last = readJson("TN_REP_LAST", null);
        if (last) { last.ST = v; writeJson("TN_REP_LAST", last); }
        if (!quiet) note("Steele Tech Reputation", v, d);
    }
    // first: this save had no TN_REP_LAST yet (saved before the mod), so a crew member who is
    // already aboard gets the bonus without a note.
    function hireBonuses(first, quiet) {
        var f = F();
        if (num(f.ANNO_CREWMEMBER) >= 1 && !f.TN_REP_ST_ANNO) {
            f.TN_REP_ST_ANNO = 1;
            bumpSteele(5, first ? "Anno was already on your crew" : "Hired Anno", first || quiet);
        }
        if (num(f.KASE_CREW) > 0 && !f.TN_REP_ST_KASE) {
            f.TN_REP_ST_KASE = 1;
            bumpSteele(5, first ? "Kase was already on your crew" : "Hired Kase", first || quiet);
        }
    }

    // Who is in the current scene: the last showName text and showBust pictures, kept until
    // the next showName / showBust or the main game menu.
    var scene = { name: "", busts: [] };
    function low(s) { return String(s || "").toLowerCase(); }
    function hasWord(text, word) {
        word = low(word);
        if (!word || word.length < 2) return false;
        var t = " " + low(text).replace(/[^a-z0-9À-ɏ]+/g, " ") + " ";
        return t.indexOf(" " + word.replace(/[^a-z0-9À-ɏ]+/g, " ").trim() + " ") !== -1;
    }
    function bustIs(key) {
        key = String(key || "").toUpperCase();
        if (!key) return false;
        return scene.busts.some(function (b) { b = String(b || "").toUpperCase(); return b === key || b.indexOf(key + "_") === 0; });
    }
    function inScene(key, shortName) { return bustIs(key) || hasWord(scene.name, shortName); }
    function cousinHere() {
        var r = P(function () { return window.rival || (typeof chars !== "undefined" && chars.RIVAL); }, null);
        if (!r) return false;
        var bust = P(function () { return String(r.bustString()).split("_")[0]; }, "");
        if (bust && scene.busts.some(function (b) { return String(b || "").toUpperCase().indexOf(bust.toUpperCase()) === 0; })) return true;
        return hasWord(scene.name, P(function () { return r.short; }, "")) || /\bcousin\b/i.test(scene.name);
    }
    function employeesHere() {
        var keys = P(function () { return typeof window.crewRecruited === "function" ? window.crewRecruited() : []; }, []) || [];
        ["ANNO", "KASE"].forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
        var here = [];
        keys.forEach(function (k) {
            var c = P(function () { return chars[k]; }, null);
            if (!c || k === "RIVAL" || k === "PC") return;
            var short = P(function () { return c.short; }, "") || k.charAt(0) + k.slice(1).toLowerCase();
            if (inScene(k, short)) here.push(short);
        });
        // Steele Tech staff who aren't crew: Milly, the dzaan courier of the pick-up crew who
        // collects the probe on Mhen'ga (and answers when you call Steele Tech from the Codex).
        // Matched by her bust only, since her name shows as "Courier" until you've met her.
        STAFF.forEach(function (s) {
            if (s.busts.some(bustIs) && here.indexOf(s.name) === -1) here.push(s.name);
        });
        return here;
    }
    var STAFF = [ { name: "Milly", busts: ["MILLY"] } ];
    function onPersonality(kind) {
        if (!modOn() || !F()) return;
        if (cousinHere()) {
            if (kind === "Hard") return;
            var r = P(function () { return window.rival.short; }, "") || "your cousin";
            bumpSteele(1, (kind === "Nice" ? "Kind to " : "Playful with ") + r, false);
            return;
        }
        var who = employeesHere();
        if (!who.length) return;
        if (kind === "Hard") bumpSteele(-1, "Hard with " + who.join(" & "), false);
        else if (kind === "Nice") bumpSteele(1, "Kind to " + who.join(" & "), false);
    }

    // Sending crew away. The game ends each "leave the ship" scene with a bold line such as
    // "(Azra is no longer on your crew. You can find her again on Mhen'ga.)". The text of the
    // current screen is kept from clearOutput on and read when the scene sets its buttons.
    var screenText = "";
    var LEFT_RE = /\(<b>([^<]{1,80}?) (?:is|are) no longer (?:on|part of|a part of) your crew\.?([^<]{0,120})/g;
    function charName(raw) {
        return String(raw).replace(/\[(\w+)\.name\]/g, function (all, id) {
            return P(function () { return window[id].short; }, "") || id.charAt(0).toUpperCase() + id.slice(1);
        }).replace(/\s+/g, " ").trim();
    }
    function isSteeleTechStaff(name) {
        var n = low(name);
        return ["ANNO", "KASE"].some(function (k) {
            var short = low(P(function () { return chars[k].short; }, "")) || low(k);
            return n === short || n === low(k);
        });
    }
    function azraIsStud(name) {
        if (low(name) !== low(P(function () { return window.azra.short; }, "") || "azra")) return false;
        return !!P(function () { return window.azra.stud(); }, false);
    }
    function checkLeaving() {
        if (!screenText) return;
        var text = screenText;
        screenText = "";
        if (!modOn() || !F()) return;
        var m, gone = [];
        LEFT_RE.lastIndex = 0;
        while ((m = LEFT_RE.exec(text)) !== null) {
            if (/following you|carrying (?:her|him|them)|wearing (?:her|him|them)/i.test(m[2])) continue;
            charName(m[1]).split(/\s*(?:,|\band\b)\s*/).forEach(function (n) {
                if (n && gone.indexOf(n) === -1) gone.push(n);
            });
        }
        gone.forEach(function (n) {
            if (isSteeleTechStaff(n)) return;
            if (azraIsStud(n)) bumpSteele(-10, "Sent Azra off the crew after becoming her stud", false);
            else bumpSteele(-5, "Sent " + n + " off the crew", false);
        });
    }

    // ------------------------------------------------------------------------------------
    // The Reputation page
    // ------------------------------------------------------------------------------------
    function hdr(text) { return P(function () { return window.blockHeader(text, false); }, "\n\n<b>" + text + "</b>"); }
    function line(label, value) { return "\n<b>" + esc(label) + ":</b> " + value; }
    // Your cousin. The game keeps no number here, only rival.isFriend(): both
    // RIVAL_DANCE (danced at the Dhaal party) and FARROW_SAVED_CUZ === 1 (saved in the Gyre).
    function yesNo(v) { return v ? "Yes" : "Not yet"; }
    function cousinHtml(f) {
        if (f.RIVALCONFIGURED === undefined) return "";
        var r = P(function () { return window.rival; }, null);
        var name = P(function () { return r.short; }, "") || "Your cousin";
        var h = hdr("Cousin (" + esc(name) + ")");
        var fate = f.COUSIN_EXECUTED !== undefined ? "Executed by Queen Taivra" :
            f.COUSIN_EGGSLUT !== undefined ? "Handed over to Queen Taivra" :
            f.SHINEGLASS_SOLD_OUT_CUZ ? "Sold out to the hyraxes on Shineglass" : "";
        var friend = !!f.RIVAL_DANCE && num(f.FARROW_SAVED_CUZ) === 1;
        h += line("Standing", fate ? fate : friend ? "Friend" : "Rival");
        if (!fate) {
            h += line("Danced at the Dhaal party", yesNo(f.RIVAL_DANCE));
            h += line("Saved in the Gyre", yesNo(num(f.FARROW_SAVED_CUZ) === 1));
            if (!friend) h += "\n<i>Both make " + esc(name) + " a friend: friendlier on the Shineglass train, and Recruit Cuz on Shineglass.</i>";
        }
        if (f.RIVAL_KISSED) h += line("Kissed", "Yes");
        if (P(function () { return r.fucked(); }, false)) h += line("Slept together", "Yes");
        return h + "\n";
    }

    // How much people like you: every affection, familiarity or trust value the game keeps
    // (the same ones the game's Codex stats show, one character at a time), plus the
    // NestPatcher mods' own. Only values the save already has are listed.
    function nm(id, dflt) { return P(function () { return window[id].short; }, "") || dflt; }
    function known(v) { return v !== undefined && v !== null; }
    var BONDS = [
        { met: function (f) { return known(f.MET_BIANCA); }, who: function () { return "Bianca"; }, what: "Familiarity", max: 100,
          get: function (f) { return f.TN_BIANCA_FAMILIARITY !== undefined ? f.TN_BIANCA_FAMILIARITY : f.BIANCA_FAMILIARITY; } },
        { who: function () { return "Shelly"; }, what: "Affection", max: 10, get: function (f) { return f.TN_SHELLY_AFFECTION; } },
        { who: function () { return "Shelly"; }, what: "Trust", max: 10, get: function (f) { return f.TN_SHELLY_TRUST; } },
        { met: function (f) { return known(f["SAEN MET AT THE BAR"]); }, who: function () { return "Saendra"; }, what: "Affection", max: 100, get: function (f) { return f["SAENDRA AFFECTION"]; },
          note: function (f) { var c = num(f.SAENDRA_MAX_AFFECTION); return c && c < 100 ? "capped at " + c + "% for now" : ""; } },
        { met: function (f) { return known(f.PIPPA_AFFECTION); }, who: function () { return "Pippa"; }, what: "Affection", max: 100, get: function (f) { return f.PIPPA_AFFECTION; } },
        { met: function (f) { return known(f.MET_PENNY); }, who: function () { return "Penny"; }, what: "Affection", max: 100, get: function (f) { return f.PENNY_AFFECTION; } },
        { met: function (f) { return known(f.BESS_CONFIGURED); }, who: function () { return nm("bess", "Bess"); }, what: "Affection", max: 100, get: function (f) { return f.BESS_AFFECTION; } },
        { met: function (f) { return known(f.MET_BRANDY); }, who: function () { return "Brandy"; }, what: "Affection", max: 100, get: function (f) { return f.BRANDY_AFFECTION; } },
        { met: function (f) { return known(f.MET_ELLIE); }, who: function () { return "Ellie"; }, what: "Affection", max: 100, get: function (f) { return f.NEPH_AFFECTION; } },
        { met: function (f) { return known(f.MET_BUSKY); }, who: function () { return "Busky"; }, what: "Affection", max: 200, get: function (f) { return f.BUSKY_AFFECTION; } },
        { met: function (f) { return known(f.WILLOW_MET); }, who: function () { return "Willow"; }, what: "Affection", max: 100, get: function (f) { return f.WILLOW_AFFECTION; } },
        { met: function (f) { return known(f.MET_TUUVA); }, who: function () { return "Tuuva"; }, what: "Affection", max: 100,
          get: function (f) { return f.TUUVA_AFFECTION === undefined ? undefined : P(function () { return window.tuuvaAffection(); }, f.TUUVA_AFFECTION); } },
        { met: function (f) { return known(f.RIVET_MET); }, who: function () { return "Rivet"; }, what: "Affection", max: 20, get: function (f) { return f.RIVET_AFFECTION; } },
        { met: function (f) { return known(f.MET_CHAURMINE); }, who: function () { return "Chaurmine"; }, what: "Affection", max: 100, get: function (f) { return f.CHAURMINE_RELATIONSHIP; } },
        { met: function (f) { return num(f.TIMES_MET_MALE_NALEEN) > 0; }, who: function () { return "Male naleen"; }, what: "Affection", max: 6, get: function (f) { return f.NALEEN_MATE_AFFECTION; },
          note: function (f) { return num(f.NALEEN_MATE_AFFECTION) >= 6 ? "calls you his mate" : ""; } },
        { met: function (f) { return known(f.KIRO_BAR_MET) || f["RESCUE KIRO FROM BLUEBALLS"] === 1; }, who: function () { return nm("kiro", "Kiro"); }, what: "Trust", max: 100, get: function (f) { return f.KIRO_TRUST; } },
        { met: function (f) { return known(f.FISI_MET); }, who: function () { return "Fisianna"; }, what: "Trust", max: 100, get: function (f) { return f.FISI_TRUST; } },
        { met: function (f) { return known(f.TESSA_MET); }, who: function () { return "Tessa"; }, what: "Trust", max: 100, get: function (f) { return f.TESSA_TRUST; } },
        { met: function (f) { return known(f.MET_SAM); }, who: function () { return "Sam"; }, what: "Trust", max: 100, get: function (f) { return f.SAM_TRUST; } },
        { met: function (f) { return known(f.VELIKA_MET); }, who: function () { return "Velika"; }, what: "Trust", max: 100, get: function (f) { return f.VELIKA_TRUST; } },
        { met: function (f) { return known(f.KELLY_MET); }, who: function () { return "Kelly"; }, what: "Attraction", max: 100, get: function (f) { return f.KELLY_ATTRACTION; } },
        { met: function (f) { return known(f.MET_KRYM); }, who: function () { return "Krym"; }, what: "Respect", max: 3, get: function (f) { return f.KRYM_RESPECT; } }
    ];
    function bondsHtml(f) {
        var rows = [];
        BONDS.forEach(function (b) {
            // Only people Steele has met: many of these values get a starting number the first
            // time the game asks for them (Kiro's trust starts at 40), so a value alone isn't enough.
            if (b.met && !P(function () { return b.met(f); }, false)) return;
            var v = P(function () { return b.get(f); }, undefined);
            if (v === undefined || v === null || v === "") return;
            v = num(v);
            var text = b.max === 100 ? v + "%" : v + " of " + b.max;
            var extra = b.note ? P(function () { return b.note(f); }, "") : "";
            rows.push({ who: P(b.who, "?"), what: b.what, text: text + (extra ? " (" + extra + ")" : "") });
        });
        if (!rows.length) return "";
        rows.sort(function (a, c) { return a.who < c.who ? -1 : a.who > c.who ? 1 : 0; });
        var h = hdr("Familiarity & Affection");
        rows.forEach(function (r) { h += line(r.who + " " + r.what.toLowerCase(), esc(r.text)); });
        return h + "\n";
    }

    function pageHtml() {
        var f = F();
        if (!f) return "\n\nLoad a game first.";
        check(true);
        var h = "", any = false;

        h += hdr("Steele Tech");
        var st = steele();
        h += line("Reputation", plusMinus(st) + ", " + steeleLabel(st));
        h += "\n<i>How your father’s company sees its new owner. Hiring Anno and Kase, being kind to your crew and Steele Tech staff, and keeping your patience with your cousin raise it. Being hard on your crew and staff, or sending crew who have nowhere to go off the ship, lowers it.</i>\n";

        h += cousinHtml(f);
        h += bondsHtml(f);

        if (f.KIHAN_REPUTATION !== undefined) {
            any = true;
            var k = num(f.KIHAN_REPUTATION);
            h += hdr("KihaCorp (Phaedra)");
            h += line("Reputation", k + ", " + kihaLabel(k));
            h += line("Opens", "friendlier talk at 1+, Heal at 5+, more at 10+") + "\n";
        }
        if (f.BRIGHTWATER_PP !== undefined || f.PARAGON_PP !== undefined || f.UTOPIAN_PP !== undefined) {
            any = true;
            var z = [["Bright Water LLC.", num(f.BRIGHTWATER_PP)], ["Paragon Inc.", num(f.PARAGON_PP)], ["Utopian Skies", num(f.UTOPIAN_PP)]];
            h += hdr("Dhaal Zaibatsu");
            z.forEach(function (r) { h += line(r[0], plusMinus(r[1])); });
            var top = z.slice().sort(function (a, b) { return b[1] - a[1]; });
            if (top[0][1] > top[1][1]) h += line("Most favored", top[0][0]);
            h += "\n<i>Your favor with each zaibatsu, from the Zaibatsu Shindig.</i>\n";
        }
        if (f.ORRYX_REP !== undefined) {
            any = true;
            h += hdr("Orryx (Myrellion)");
            h += line("Reputation", String(num(f.ORRYX_REP))) + "\n";
        }
        if (f.STORMGUARD_HONOR !== undefined) {
            any = true;
            var s = num(f.STORMGUARD_HONOR);
            h += hdr("Stormguard (Uveto)");
            h += line("Honor", s + ", " + stormLabel(s)) + "\n";
        }
        if (!any) h += "\n<i>No other group has an opinion of you yet.</i>\n";

        h += hdr("Recent Changes");
        var log = readJson("TN_REP_LOG", []);
        if (!Array.isArray(log) || !log.length) h += "\nNo changes logged yet.";
        else {
            h += "<ul>";
            log.forEach(function (e) {
                var g = groupByKey(e.k);
                h += "<li>" + (e.t ? esc(e.t) + ": " : "") + "<b>" + esc(g ? g.name : e.k) + "</b> " + plusMinus(num(e.d)) + " (now " + num(e.v) + ")" + (e.w ? ", " + esc(e.w) : "") + "</li>";
            });
            h += "</ul>";
        }
        return h;
    }
    function backToLog() {
        P(function () { window.displayQuestLog((F() && F().TOGGLE_MENU_LOG) || "All"); });
    }
    function showPage() {
        P(function () { window.ui.state.codexFilter = "Quest Log"; });
        window.clearOutput();
        window.output(P(function () { return window.header("<u>Reputation</u>", false); }, "<h2>Reputation</h2>"));
        window.output(pageHtml());
        window.clearMenu();
        window.addButton(14, "Back", backToLog);
    }

    // ------------------------------------------------------------------------------------
    // Hooks
    // ------------------------------------------------------------------------------------
    function wrap(owner, key, mark, make) {
        if (!owner || typeof owner[key] !== "function") return false;
        if (typeof window.tnWrap === "function") return window.tnWrap(owner, key, mark, make);
        for (var fn = owner[key], i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[mark]) return true;
        var orig = owner[key], w = make(orig);
        w[mark] = true; w.__tnOriginal = orig;
        owner[key] = w;
        return true;
    }
    var MARK = "__tnReputation";
    function hookGlobals() {
        var ok = true;
        // Reputation button on the quest log, in slot 5: right above the Quest Helper mod's Companions
        // button (slot 10). Added when the game sets Hide Completed / Show All (slot 13).
        ok = wrap(window, "addButton", MARK, function (orig) {
            return function (slot, name) {
                var r = orig.apply(this, arguments);
                if (slot === 13 && (name === "Hide Completed" || name === "Show All") && modOn() &&
                    P(function () { return window.ui.state.codexFilter === "Quest Log"; }, false)) {
                    P(function () { orig.call(window, 5, "Reputation", showPage, "Reputation", "Your standing with Steele Tech, KihaCorp, the Dhaal zaibatsu, Orryx and the Stormguard, and recent changes."); });
                }
                return r;
            };
        }) && ok;
        ok = wrap(window, "clearMenu", MARK, function (orig) {
            return function () { P(checkLeaving); check(false); return orig.apply(this, arguments); };
        }) && ok;
        ok = wrap(window, "output", MARK, function (orig) {
            return function (t) {
                if (typeof t === "string" && screenText.length < 50000) screenText += t;
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrap(window, "clearOutput", MARK, function (orig) {
            return function () { screenText = ""; return orig.apply(this, arguments); };
        }) && ok;
        ok = wrap(window, "showName", MARK, function (orig) {
            return function (n) { scene.name = String(n === undefined ? "" : n); scene.busts = []; return orig.apply(this, arguments); };
        }) && ok;
        ok = wrap(window, "showBust", MARK, function (orig) {
            return function () { scene.busts = Array.prototype.slice.call(arguments).map(String); return orig.apply(this, arguments); };
        }) && ok;
        ok = wrap(window, "mainGameMenu", MARK, function (orig) {
            return function () { scene.name = ""; scene.busts = []; check(false); return orig.apply(this, arguments); };
        }) && ok;
        return ok;
    }
    function hookPc() {
        var p = P(function () { return pc; }, null);
        if (!p) return false;
        var ok = true;
        [["addHard", "Hard"], ["addNice", "Nice"], ["addMischievous", "Mischievous"]].forEach(function (m) {
            var proto = p;
            while (proto && !Object.prototype.hasOwnProperty.call(proto, m[0])) proto = Object.getPrototypeOf(proto);
            if (!proto) { ok = false; return; }
            ok = wrap(proto, m[0], MARK, function (orig) {
                return function (amount) {
                    var r = orig.apply(this, arguments);
                    if (this === P(function () { return pc; }, null) && num(amount) > 0) P(function () { onPersonality(m[1]); });
                    return r;
                };
            }) && ok;
        });
        return ok;
    }

    // ------------------------------------------------------------------------------------
    // Mod menu
    // ------------------------------------------------------------------------------------
    var registered = false;
    function register() {
        if (registered || window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Reputation",
            author: "Techy-Nest",
            description: "Codex > Log > Reputation: every reputation in one place, a Steele Tech reputation and recent changes.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                return "Open it from Codex > Log > <b>Reputation</b>. The game’s own option <b>Display Reputation Changes</b> also shows notes for Orryx, the Stormguard and Steele Tech." + (F() ? "\n" + pageHtml() : "\n\nLoad a game to see your reputation here.");
            },
            onAct: function () { return true; }
        });
        registered = true;
    }

    window.tnReputation = {
        show: showPage, check: check, steele: steele, bumpSteele: bumpSteele,
        html: pageHtml, scene: function () { return { name: scene.name, busts: scene.busts.slice() }; }
    };

    var globalsDone = false;
    function tick() {
        P(function () { if (!globalsDone) globalsDone = hookGlobals(); });
        P(hookPc);           // cheap when already wrapped; covers a new game or a loaded save
        P(register);
        P(function () { check(true); }); // no notes from the timer; clearMenu shows them with the scene
    }
    setInterval(tick, 1000);
    tick();
})();
