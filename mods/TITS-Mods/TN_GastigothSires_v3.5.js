/* TN Gastigoth Sires for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Needs TN_GastigothSires_v3.5.mod (the hooks in the prison's scenes).

   Prisoners at the Penal Station Gastigoth with a cock can get Steele pregnant.
   - Kaska: "Take Her Cock" (slot 2) in her cell, next to Dick Fuck and Cunnilingus. Needs a
     pussy. Steele rides the drug-swollen monster the guards gave her; how much of it goes in
     depends on how much Steele can take. Her own pregnancy type ("TnKaskaPregnancy"): dzaan
     babies (mostly girls, some herms, the way dzaan come out), 10% twins, 210 days by default.
   - Dr. Badger: the terminal's Visit button works now (1,000 credits, refunded on Never Mind),
     and her cell has "Get Bred" (needs a pussy): her tapered, knotted cock, ending in a tie.
     Her own pregnancy type ("TnBadgerPregnancy"): badger kits, 25% twins, 150 days by default.
     Bimbo Badger gets her own voice.
   - Zaalt: the terminal's Visit button works now (1,000 credits, refunded on Never Mind), and his
     cell has "Get Bred" (needs a pussy): his nubby, knotted milodan cock. This is the game's own
     ZaaltPregnancy (milodan kits, the game's 120 days and birth scene). His chance in this scene
     is raised to match the others; the game's two-week line that blames "the maddened Zaalt" is
     swapped for one about his cell when the kits came from here.
   - R.K. Lah already can (the game's Ride Him and Power Bottom), so he's left alone.
   Every roll is the game's own chance roll for that pregnancy, so Steele's fertility, birth
   control, Sterilex and the like count, and a womb that's already full stays full. With more
   than one pussy, the first one with room is used.
   Steele's custom pregnancies: the belly grows at about two weeks (the Codex tells you), a third,
   60% and 85% of the way, with lactation at 60%. At term Steele gives birth (a scene of its own),
   the babies go to the Tavros nursery as game child records (parent "Kaska" or "Dr. Badger") and
   count toward the game's birth and day-care stats. Kaska and Dr. Badger react the next time you
   visit while you're carrying, and once the babies are born.
   Settings: Options > TN Mod Settings (Android Mods) > "Gastigoth Sires": a switch per prisoner,
   pregnancy lengths, status, and test buttons. Before removing the mod, use End Steele's
   Pregnancy there for a Kaska or Dr. Badger pregnancy, since the game can't read a pregnancy type
   nothing handles. Zaalt's is the game's own and stays.
   Flags (saved with the game): TN_GS_KASKA_BRED, TN_GS_BADGER_BRED, TN_GS_ZAALT_BRED (times),
   TN_GS_KASKA_KIDS, TN_GS_BADGER_KIDS, TN_GS_ZAALT_KIDS, TN_GS_<WHO>_STAGE, TN_GS_<WHO>_TOTAL,
   TN_GS_<WHO>_NEWS, TN_GS_<WHO>_LAST_COUNT, TN_GS_<WHO>_LAST_GIRLS, TN_GS_ZAALT_SLOT_<n>. */
(function () {
    "use strict";
    if (window.tnGastSires) return;

    var MOD_ID = "TN_GastigothSires";
    var NAME = "Gastigoth Sires";
    var DAY = 1440;
    var STORE = "tn.gastigothSires.v1";
    var TERMS = [90, 120, 150, 180, 210];
    var VISIT_COST = 1000;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [GastigothSires] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[GastigothSires] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function bump(k, n) { setF(k, num(k) + (n === undefined ? 1 : n)); }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function pick() { return arguments[rnd(arguments.length)]; }
    function out(t) { output(t); }
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function naga() { return P(function () { return pc.isNaga(); }, false); }
    function goo() { return P(function () { return pc.isGoo(); }, false); }
    function body(b, t, n, g) { return goo() && g !== undefined ? g : naga() && n !== undefined ? n : taur() && t !== undefined ? t : b; }
    function pers(kind, mis, hard) { return P(function () { return pc.isNice(); }, true) ? kind : P(function () { return pc.isMischievous(); }, false) ? mis : hard; }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasPussy() { return P(function () { return pc.hasVagina(); }, false); }
    function hasTits() { return P(function () { return pc.biggestTitSize() >= 1; }, false); }
    function showingBelly() { return P(function () { return pc.isPregnant() && pc.bellyRating() >= 10; }, false); }
    function tag(t) { return P(function () { return ParseText(t); }, t); }

    /* ---------- Settings (this device) ---------- */
    var settings = { kaska: true, badger: true, zaalt: true, kaskaDays: 210, badgerDays: 150 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        ["kaska", "badger", "zaalt"].forEach(function (k) { if (raw[k] === false) settings[k] = false; });
        if (TERMS.indexOf(Number(raw.kaskaDays)) >= 0) settings.kaskaDays = Number(raw.kaskaDays);
        if (TERMS.indexOf(Number(raw.badgerDays)) >= 0) settings.badgerDays = Number(raw.badgerDays);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }
    function whoOn(who) { return modOn() && !!window.flags && !!window.pc && settings[who.toLowerCase()] !== false; }

    function jailed(who) {
        if (who === "Kaska") return true;
        if (who === "Badger") return P(function () { return drbadger.isImprisoned(); }, f("DR_BADGER_TURNED_IN") !== undefined);
        if (who === "Zaalt") return P(function () { return zaalt.isImprisoned(); }, num("ICEQUEEN COMPLETE") === 2);
        return false;
    }
    function npc(who) { return who === "Kaska" ? window.kaska : who === "Badger" ? window.drbadger : window.zaalt; }

    /* ---------- Game modules (same way as Reaha's Family) ---------- */
    var modules = {};
    function gameModule(id) {
        if (modules[id]) return modules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([[9916600 + (id % 1000)], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { modules[id] = req(id); } catch (err) { return null; }
        return modules[id];
    }
    function pm() { var m = gameModule(5262); return m && m.k && m.f ? m : null; }

    /* ---------- Which pussy ---------- */
    // The first pussy whose womb is empty; with none empty, the first one (she still cums in it,
    // but nothing can take).
    function pickSlot() {
        return P(function () {
            var n = pc.vaginas.length;
            for (var i = 0; i < n && i < 3; i++) if (pc.pregnancyData[i] && pc.pregnancyData[i].pregnancyType === "") return i;
            return 0;
        }, 0);
    }
    function slotFree(i) { return P(function () { return pc.pregnancyData[i].pregnancyType === ""; }, false); }
    function anyType(type) {
        return P(function () {
            for (var i = 0; i < pc.pregnancyData.length; i++) if (pc.pregnancyData[i] && pc.pregnancyData[i].pregnancyType === type) return i;
            return -1;
        }, -1);
    }
    function cap(i) { return Number(P(function () { return pc.vaginalCapacity(i); }, 0)) || 0; }
    function fit(vol, i) {
        var c = cap(i);
        if (vol <= c) return "all";
        if (vol <= c * 2.5) return "most";
        return "tip";
    }

    /* ---------- Steele's pregnancies by Kaska and Dr. Badger ---------- */
    var TYPES = {
        Kaska: {
            type: "TnKaskaPregnancy", key: "KASKA", event: "tnGastSiresKaskaBirth", parent: "Kaska",
            daysKey: "kaskaDays", twins: 10, chance: 0.45, load: 4000, race: function () { return P(function () { return GLOBAL.TYPE_DZAAN; }, 0); },
            raceName: "dzaan", girls: 90, herms: 10,
            colors: function () { return { skinTone: "caramel", hairColor: "reddish purple", eyeColor: "red", nippleColor: "dark brown", lipColor: "dark brown" }; },
            who: "Kaska", kid: "dzaan"
        },
        Badger: {
            type: "TnBadgerPregnancy", key: "BADGER", event: "tnGastSiresBadgerBirth", parent: "Dr. Badger",
            daysKey: "badgerDays", twins: 25, chance: 0.45, load: 3000, race: function () { return P(function () { return GLOBAL.TYPE_BADGER; }, 0); },
            raceName: "badger", girls: 45, herms: 15,
            colors: function () { return { skinTone: "black", furColor: "black", hairColor: "black", eyeColor: "green", nippleColor: "black" }; },
            who: "Dr. Badger", kid: "badger"
        }
    };
    function T(who) { return TYPES[who]; }
    function slotOf(who) { return anyType(T(who).type); }
    function carrying(who) { return slotOf(who) >= 0; }
    function pfx(who) { return "TN_GS_" + T(who).key; }
    function total(who) { return num(pfx(who) + "_TOTAL") || settings[T(who).daysKey] * DAY; }
    function progressOf(who) {
        var i = slotOf(who);
        if (i < 0) return 0;
        var left = Number(P(function () { return pc.pregnancyData[i].pregnancyIncubation; }, NaN));
        if (!(left >= 0)) return 1;
        return Math.max(0, Math.min(1, 1 - left / total(who)));
    }
    function countOf(who) { var i = slotOf(who); return i < 0 ? 0 : (Number(P(function () { return pc.pregnancyData[i].pregnancyQuantity; }, 1)) || 1); }
    function knowsOf(who) { return carrying(who) && num(pfx(who) + "_STAGE") >= 1; }
    function kidsOf(who) { return num("TN_GS_" + (who === "Zaalt" ? "ZAALT" : T(who).key) + "_KIDS"); }
    function stageAt(who, i) { return [Math.min(14 * DAY / total(who), 0.2), 0.33, 0.6, 0.85][i]; }
    function log(t) { P(function () { AddLogEvent(ParseText(t), "passive"); }, P(function () { AddLogEvent(t, "passive"); })); }

    function stageEvent(who, st, slot) {
        var n = countOf(who), twins = n > 1, kid = twins ? "twins" : "child";
        var k = who === "Kaska";
        if (st === 1) {
            log(k ? "You’ve been feeling oddly warm for a few days, and your appetite has gone strange in ways you can’t pin down. A quick Codex scan clears it up: <b>you’re pregnant</b>" + (twins ? ", <b>with twins</b>" : "") + ". The father is listed as dzaan, a big, heavily modified alpha. Kaska. Somewhere in a Gastigoth cell, a pirate queen is going to be insufferable about this."
                : "Your stomach turns over at breakfast, and then again an hour later. Your Codex scan comes back with a cheerful chime: <b>you’re pregnant</b>" + (twins ? ", <b>with twins</b>" : "") + ". The genetic profile is a badger-morph with a dozen kinds of illegal tinkering in it. Dr. Badger. Of course her genes came with notes in the margins.");
            P(function () { pc.addPregnancyBellyMod(slot, 3, true); });
        } else if (st === 2) {
            log(k ? "Your [pc.belly] has started to round out, a firm little swell that sits proud and high. Kaska’s " + kid + " is growing fast, and you could swear it already kicks like a pirate."
                : "Your [pc.belly] has a soft, unmistakable curve to it now. Dr. Badger’s " + kid + " is making " + (twins ? "themselves" : "itself") + " known, with the odd fluttering nudge.");
            P(function () { pc.addPregnancyBellyMod(slot, 10, true); });
        } else if (st === 3) {
            log((k ? "There’s no hiding it now: you’re round and heavy with Kaska’s " + kid + ", and the little one" + (twins ? "s squirm" : " squirms") + " whenever you sit still too long."
                : "You’re very obviously pregnant now, your belly heavy with Dr. Badger’s " + kid + ". Whatever she did to her own genes, the little one" + (twins ? "s are" : " is") + " growing strong.")
                + P(function () { return pc.hasBreasts() ? " Your [pc.breastsNoun] ache and swell, and this morning they started beading with [pc.milkNoun]." : ""; }, ""));
            P(function () { pc.addPregnancyBellyMod(slot, 15, true); });
            P(function () { if (pc.hasBreasts()) pc.boostLactation(10); });
        } else if (st === 4) {
            log(k ? "Your belly is huge and taut, and Kaska’s " + kid + " kick" + (twins ? "" : "s") + " hard enough to make you wince. You’re close to term. Any day now."
                : "You’re enormous, and Dr. Badger’s " + kid + " " + (twins ? "have" : "has") + " dropped low and heavy. You’re close to term. Any day now.");
            P(function () { pc.addPregnancyBellyMod(slot, 15, true); });
        }
    }
    function runStages(who, slot) {
        var d = P(function () { return pc.pregnancyData[slot]; }, null);
        if (!d || d.pregnancyType !== T(who).type) return;
        var left = Number(d.pregnancyIncubation);
        if (!(left >= 0)) return;
        var p = 1 - left / total(who), st = num(pfx(who) + "_STAGE");
        while (st < 4 && p >= stageAt(who, st)) { st++; setF(pfx(who) + "_STAGE", st); stageEvent(who, st, slot); }
    }
    function clearPreg(who) { [pfx(who) + "_TOTAL", pfx(who) + "_STAGE"].forEach(function (k) { setF(k, undefined); }); }

    function addNurseryKids(who, kids, born) {
        var t = T(who), added = 0;
        try {
            var cm = gameModule(36956), uc = gameModule(7417), cl = gameModule(66376);
            if (!cm || !cm.kd || typeof cm.kd.addChild !== "function") throw new Error("no ChildManager");
            var race = t.race(), col = t.colors(), p = window.pc;
            kids.forEach(function (g) {
                var c;
                if (uc && typeof uc.I === "function") {
                    c = new uc.I();
                    c.RaceType = race;
                    if (g === "f") c.NumFemale += 1; else if (g === "h") c.NumIntersex = (Number(c.NumIntersex) || 0) + 1; else c.NumMale += 1;
                    c.UniqueParent = t.parent;
                    P(function () { c.originalRace = c.hybridizeRace(t.raceName, p.originalRace, true) || t.raceName; });
                    P(function () {
                        c.skinTone = rnd(2) ? col.skinTone : (p.skinTone || col.skinTone);
                        c.eyeColor = rnd(2) ? col.eyeColor : (p.eyeColor || col.eyeColor);
                        c.hairColor = rnd(3) ? col.hairColor : (P(function () { return p.hasHair() ? p.hairColor : ""; }, "") || col.hairColor);
                        c.nippleColor = col.nippleColor || c.nippleColor;
                        if (col.lipColor) c.lipColor = col.lipColor;
                        if (col.furColor) c.furColor = col.furColor;
                    });
                } else if (cl && cl.U && typeof cl.U.NewChild === "function") {
                    c = cl.U.NewChild(race, 1, 1, g === "m" ? 100 : 0, g === "f" ? 100 : 0, g === "h" ? 100 : 0, 0);
                } else throw new Error("no child class");
                c.MaturationRate = 1;
                c.BornTimestamp = born;
                cm.kd.addChild(c);
                added++;
            });
        } catch (err) { dbg("could not add nursery kids: " + err); }
        try {
            var st = gameModule(31317);
            if (st && st.s && typeof st.s.track === "function") {
                st.s.track("pregnancy/" + t.key.toLowerCase() + " kids", kids.length);
                st.s.track("pregnancy/total births", kids.length);
                st.s.track("pregnancy/total day care", kids.length);
            }
        } catch (err) {}
        return added === kids.length;
    }
    function rollKids(who, n) {
        var t = T(who), kids = [];
        for (var i = 0; i < n; i++) {
            var r = rnd(100);
            kids.push(r < t.girls ? "f" : r < t.girls + t.herms ? "h" : "m");
        }
        return kids;
    }
    function birth(who, mother, slot) {
        var d = mother.pregnancyData[slot];
        var n = Number(d.pregnancyQuantity) || 1, kids = rollKids(who, n);
        addNurseryKids(who, kids, now());
        P(function () { mother.bellyRatingMod -= d.pregnancyBellyRatingContribution; });
        P(function () { d.reset(); });
        bump(pfx(who) + "_KIDS", n);
        setF(pfx(who) + "_LAST_COUNT", n);
        setF(pfx(who) + "_LAST_KIDS", kids.join(""));
        setF(pfx(who) + "_NEWS", 1);
        clearPreg(who);
        var ev = T(who).event;
        var queued = P(function () {
            if (!window.EventFunctorMap || !window.EventFunctorMap.has(ev)) return false;
            var qq = getEventQueue();
            if (!qq.hasEvent(ev)) qq.addEvent(ev);
            return true;
        }, false);
        if (!queued) P(function () { AddLogEvent("You gave birth to " + T(who).who + "’s " + kidWord(kids) + "! The Tavros nursery has them now.", "good"); });
        dbg("Steele gave birth to " + who + "'s " + n + (queued ? "" : " (no birth scene queued)"));
    }
    function kidWord(kids) {
        var n = kids.length, f = 0, m = 0, h = 0;
        kids.forEach(function (g) { if (g === "f") f++; else if (g === "m") m++; else h++; });
        if (n === 1) return f ? "daughter" : m ? "son" : "child";
        if (f === n) return n === 2 ? "twin girls" : "daughters";
        if (m === n) return n === 2 ? "twin boys" : "sons";
        return n === 2 ? "twins" : "children";
    }
    function lastKids(who) { var s = String(f(pfx(who) + "_LAST_KIDS") || "f"); return s.split(""); }

    var handlers = {};
    function ensureHandler(who) {
        var m = pm(), t = T(who);
        if (!m) return null;
        if (m.f.PregHandlers && m.f.PregHandlers[t.type]) return (handlers[who] = m.f.PregHandlers[t.type]);
        var h = new m.k();
        h._handlesType = t.type;
        h._basePregnancyIncubationTime = settings[t.daysKey] * DAY;
        h._basePregnancyChance = t.chance;
        h._definedAverageLoadSize = t.load;
        h._allowMultiplePregnancies = true;
        h._canImpregnateButt = false;
        h._canImpregnateVagina = true;
        h._canFertilizeEggs = false;
        h._pregnancyQuantityMinimum = 1;
        h._pregnancyQuantityMaximum = 2;
        h._pregnancyChildType = GLOBAL.CHILD_TYPE_LIVE;
        h._pregnancyChildRace = t.race();
        h._onSuccessfulImpregnation = function (father, mother, slot, me) {
            m.k.defaultOnSuccessfulImpregnation(father, mother, slot, me);
            var d = mother.pregnancyData[slot];
            d.pregnancyQuantity = rnd(100) < t.twins ? 2 : 1;
            setF(pfx(who) + "_TOTAL", Number(d.pregnancyIncubation) || settings[t.daysKey] * DAY);
            setF(pfx(who) + "_STAGE", 0);
            dbg("Steele conceived " + who + "'s " + d.pregnancyQuantity + " (slot " + slot + ")");
        };
        // The scene already did the orgasms; the game's default failure handler would do them again.
        h._onFailedImpregnation = function () {};
        h._onDurationEnd = function (mother, slot) {
            if (P(function () { return areExploreEventsDisabled(); }, false)) { mother.pregnancyData[slot].pregnancyIncubation += 24; return; }
            birth(who, mother, slot);
        };
        var base = h.updatePregnancyStage;
        h.updatePregnancyStage = function (c, minutes, slot) {
            if (!modOn()) return;
            var r = base.call(this, c, minutes, slot);
            if (c === window.pc) P(function () { runStages(who, slot); });
            return r;
        };
        h.pregBellyFragment = function (c, slot) {
            var p = progressOf(who), kid = countOf(who) > 1 ? "twins" : "child";
            if (!knowsOf(who)) return "Your belly is a touch softer than it used to be.";
            if (p < 0.33) return "You’re pregnant with " + t.who + "’s " + kid + ", though it doesn’t show yet.";
            if (p < 0.6) return "Your belly has started to round out with " + t.who + "’s " + kid + ".";
            if (p < 0.85) return "Your belly is round and heavy with " + t.who + "’s " + kid + "; anyone can see you’re pregnant.";
            return "Your belly is huge and taut with " + t.who + "’s " + kid + ". You’re due any day now.";
        };
        m.f.insertNewHandler(h);
        P(function () { if (window.EventFunctorMap && !window.EventFunctorMap.has(t.event)) window.EventFunctorMap.set(t.event, function () { birthScene(who); }); });
        dbg(t.type + " handler registered");
        return (handlers[who] = h);
    }
    function registerAll() { var a = ensureHandler("Kaska"), b = ensureHandler("Badger"); hookZaalt(); return !!(a && b); }

    // The breeding itself: the game's own roll, with the father's pregnancy type swapped in for
    // the one load (Kaska and Dr. Badger have none of their own).
    function breed(who, slot, force) {
        var father = npc(who), hit = false;
        if (!father) return false;
        var before = P(function () { return pc.pregnancyData[slot].pregnancyType; }, "x");
        if (who === "Zaalt") {
            var zh = P(function () { return pm().f.PregHandlers.ZaaltPregnancy; }, null);
            var keepC = zh ? zh._basePregnancyChance : 0, keepA = zh ? zh._alwaysImpregnate : false;
            try {
                if (zh) { zh._basePregnancyChance = 0.45; if (force) zh._alwaysImpregnate = true; }
                P(function () { pc.loadInCunt(father, slot); });
            } finally { if (zh) { zh._basePregnancyChance = keepC; zh._alwaysImpregnate = keepA; } }
            hit = before === "" && P(function () { return pc.pregnancyData[slot].pregnancyType === "ZaaltPregnancy"; }, false);
            if (hit) setF("TN_GS_ZAALT_SLOT_" + slot, 1);
        } else {
            var h = ensureHandler(who), keepT = father.impregnationType;
            if (h) h._basePregnancyIncubationTime = settings[T(who).daysKey] * DAY;
            var keepAlways = h ? h._alwaysImpregnate : false;
            try {
                father.impregnationType = h ? T(who).type : "";
                if (h && force) h._alwaysImpregnate = true;
                P(function () { pc.loadInCunt(father, slot); });
            } finally { father.impregnationType = keepT; if (h) h._alwaysImpregnate = keepAlways; }
            hit = before === "" && P(function () { return pc.pregnancyData[slot].pregnancyType === T(who).type; }, false);
        }
        dbg(who + " bred slot " + slot + ": " + (hit ? "conceived" : "no"));
        return hit;
    }

    /* ---------- Zaalt: the game's own pregnancy ---------- */
    // The game's two-week line blames "the maddened Zaalt"; kits from his cell get their own line.
    var hookedZaalt = null;
    function zaaltLine(slot) {
        var n = P(function () { return pc.pregnancyData[slot].pregnancyQuantity; }, 1);
        return "You feel slightly nauseous as you’re walking, light-headedness washing over you before passing every bit as quickly, leaving you with a slight stirring in your [pc.stomach]. Your codex chirps a notification at you: <b>you’re pregnant!</b>\n\nA rapidly-scrolling text informs you that the pregnancy is milodan. You think back to Zaalt’s cell on Gastigoth, the big captain’s weight on you and his knot locking you together, and a warm, strange little shiver runs through you. It looks like he got what he wanted after all. " + (n > 1 ? "From the readings, there may be more than one in there. " : "") + "The kits will get a fair shot at life in the safety of your nursery on Tavros when the time comes.";
    }
    function hookZaalt() {
        var h = P(function () { return pm().f.PregHandlers.ZaaltPregnancy; }, null);
        if (!h || hookedZaalt === h || h.__tnGastSires) { if (h) hookedZaalt = h; return !!h; }
        var base = h.updatePregnancyStage;
        h.updatePregnancyStage = function (c, minutes, slot) {
            if (c !== window.pc || num("TN_GS_ZAALT_SLOT_" + slot) !== 1) return base.apply(this, arguments);
            var orig = window.AddLogEvent;
            window.AddLogEvent = function (text) {
                if (typeof text === "string" && text.indexOf("maddened Zaalt") >= 0) arguments[0] = tag(zaaltLine(slot));
                return orig.apply(this, arguments);
            };
            try { return base.apply(this, arguments); } finally { window.AddLogEvent = orig; }
        };
        h.__tnGastSires = true;
        hookedZaalt = h;
        dbg("Zaalt pregnancy hook in");
        return true;
    }
    // Clears the "from his cell" mark once a slot no longer holds his kits (born, or ended).
    function watchZaalt() {
        if (!window.flags || !window.pc) return;
        for (var i = 0; i < 3; i++) {
            if (num("TN_GS_ZAALT_SLOT_" + i) !== 1) continue;
            if (P(function () { return pc.pregnancyData[i].pregnancyType; }, "") !== "ZaaltPregnancy") {
                setF("TN_GS_ZAALT_SLOT_" + i, undefined);
                if (P(function () { return pc.hasStatusEffect("Zaalt Pregnancy Ends"); }, false)) {
                    var n = Number(P(function () { return pc.getStatusEffect("Zaalt Pregnancy Ends").value1; }, 1)) || 1;
                    bump("TN_GS_ZAALT_KIDS", n);
                    setF("TN_GS_ZAALT_NEWS", 1);
                    setF("TN_GS_ZAALT_LAST_COUNT", n);
                }
            }
        }
    }
    function zaaltCarrying() { for (var i = 0; i < 3; i++) if (num("TN_GS_ZAALT_SLOT_" + i) === 1) return true; return false; }

    /* ---------- Shared bits of the scenes ---------- */
    function steeleWord() { return pers("you tell her, smiling", "you tell her with a wink", "you tell her flatly"); }
    function cuntStretch(slot, vol) { P(function () { pc.cuntChange(slot, vol, true, true, false); }); }
    function finishMenu(back) { clearMenu(); addButton(0, "Next", back || function () { P(function () { mainGameMenu(); }); }); }
    function leaveCell() {
        clearMenu();
        addButton(0, "Next", function () { P(function () { mainGameMenu(); }); });
    }
    function wombLine(who, slot, mine) {
        // What she says about her load, depending on what's already in there.
        if (mine) return who === "Kaska" ? q("Already got one of mine cooking in there, huh?") + " Kaska pats your bump with a proprietary hand. " + q("Doesn’t mean I’m gonna hold back.")
            : who === "Badger" ? q("Already carrying one of my little masterpieces,") + " the Doctor purrs, laying a paw on your belly. " + q("Consider this a booster dose.")
            : q("Mine’s already in there,") + " Zaalt rumbles, one big paw spread over your belly. " + q("Good. Then this is just for us.");
        if (!slotFree(slot)) return who === "Kaska" ? q("Someone beat me to it, huh?") + " Kaska eyes your bump with open jealousy. " + q("Whatever. You’re still getting all of it.")
            : who === "Badger" ? q("Somebody else already knocked you up? How </i>pedestrian<i>.") + " Dr. Badger sniffs. " + q("Well. Next time, come to a professional.")
            : q("Someone got there first.") + " Zaalt’s ears flatten for a moment, then he snorts. " + q("Their loss. You still came to me.");
        if (showingBelly()) return who === "Kaska" ? q("Got room in another one, though,") + " Kaska breathes, eyes on your bump and then lower. " + q("I can fix that.")
            : who === "Badger" ? q("And an empty one to spare? Oh, that’s </i>efficient<i>.")
            : q("Still room in you for mine,") + " Zaalt growls, low and pleased.";
        return "";
    }

    /* ---------- Kaska ---------- */
    // Her jail cock, the one the guards' drugs made "at least three times as big".
    function kaskaVol() {
        var k = window.kaska;
        return P(function () {
            var c = k.cocks[0], l = c.cLengthRaw, r = c.cThicknessRatioRaw;
            c.cLengthRaw = l * 3; c.cThicknessRatioRaw = Math.max(r, 1.6);
            var v;
            try { v = k.cockVolume(0); } finally { c.cLengthRaw = l; c.cThicknessRatioRaw = r; }
            return v;
        }, 400);
    }
    function kaskaIntro() {
        if (!whoOn("Kaska")) return;
        P(function () {
            var t = "";
            if (num("TN_GS_KASKA_NEWS") === 1) {
                var kids = lastKids("Kaska"), n = kids.length;
                t = "\n\nKaska stops stroking for a second when she sees you. " + q("Hey. The screws let me see the nursery feed. " + (n > 1 ? "Two of ’em" : "One kid") + ". Mine.") + " Her voice cracks on the last word, and she covers it with a scowl. " + q("They better not grow up soft, Steele. Teach ’em to hit back.") + " Then, quieter: " + q("...Thanks.");
                setF("TN_GS_KASKA_NEWS", undefined);
            } else if (carrying("Kaska") && knowsOf("Kaska")) {
                var p = progressOf("Kaska");
                t = "\n\n" + (p >= 0.33 ? "Kaska’s eyes drop straight to your belly, and her cock gives a hard, eager lurch. " + q("Look at you. All round with my brat.") + " She licks her lips. " + q("Best thing I’ve done in years, and I did it from a fucking cell.")
                    : "Kaska tilts her head, nostrils flaring. " + q("You smell different.") + " A slow, wicked grin. " + q("Oh, you’re </i>kidding<i>. That’s mine, isn’t it? Holy shit, Steele."));
            }
            if (t) out(t);
        });
    }
    function kaskaButton() {
        if (!whoOn("Kaska")) return;
        if (!hasPussy()) { addDisabledButton(2, "Take Her Cock", "Take Her Cock", "This scene requires you to have a vagina."); return; }
        addButton(2, "Take Her Cock", function () { P(kaskaTakeCock); }, "Take Her Cock", "Ride that drug-swollen monster and let her flood you. She’s a dzaan alpha, and she’s been dying to breed somebody.");
    }
    function kaskaTakeCock() {
        clearOutput();
        clearMenu();
        P(function () { kaska.showAll(true, true, false); });
        P(function () { author("TN"); });
        var slot = pickSlot(), vol = kaskaVol(), how = fit(vol, slot), first = num("TN_GS_KASKA_BRED") === 0;
        var mine = carrying("Kaska");
        var virgin = P(function () { return pc.vaginas[slot].hymen || pc.vaginalVirgin; }, false);

        out(para(
            (first ? "You look Kaska over, from her flushed, lust-drunk face down to the leaking pillar of drugged dick between her tits, and make up your mind. You want that thing in you. All of it, or as much as you can take." : "You don’t waste time pretending you came for anything else. Kaska sees it in your face and her cock jerks so hard it smacks her in the chin.")
                + " " + pers(q("I want you to fuck me,") + " " + steeleWord() + ". " + q("Properly. And I want you to finish inside."),
                    q("So,") + " you say, sliding a hand down to your [pc.crotch]. " + q("Still dreaming about that army of yours? I can give you a start on one."),
                    q("Lie back,") + " you order. " + q("You’re going to breed me, and you’re going to be grateful for it.")),
            first ? "For a second Kaska just stares at you, mouth open. Then she laughs, breathless and a little wild. " + q("You. Want my cum. In your </i>pussy<i>.") + "\n\n" + q("Do you have any idea what an alpha’s load does to a girl? I’ll knock you up so fast your Codex’ll file a complaint.") + " Her hand doesn’t stop moving on her shaft; if anything, it speeds up. " + q("Fuck, yes. Get over here before I wake up.")
                : q("Back for more?") + " Kaska’s grin is all teeth. " + q("Thought so. Once a girl gets a taste of a real alpha, she doesn’t go back.") + "\n\nShe shuffles onto her back on the narrow cell bench, her cock towering over her like a flagpole, and spreads her arms in mocking invitation. " + q("Climb on, Steele.") + " Her cock bobs with every heartbeat, already drooling. She watches you undress like she’s starving.",
            wombLine("Kaska", slot, mine)
        ));
        out("\n\n" + body(
            "You strip out of your [pc.gear] and climb onto the bench, one knee on either side of her hips. Up close her cock is absurd: thick as your forearm and then some, hot enough that you can feel it against your [pc.thighs] before you touch it, its tip drooling a steady stream of aphrodisiac-laced pre down her own front. You wrap both hands around it to hold it steady and lower your [pc.vagina " + slot + "] onto the swollen crown.",
            "Getting a taur’s body onto a prison bench isn’t happening, so you strip out of your [pc.gear] and back your hindquarters up against it instead. Kaska gets the idea fast. She heaves herself up behind you, grabs your flanks for balance and lines that absurd, forearm-thick cock up with your [pc.vagina " + slot + "], its tip drooling hot, aphrodisiac-laced pre over your [pc.vulvaNoun " + slot + "].",
            "You slither out of your [pc.gear] and coil yourself up onto the bench, your tail wrapping around Kaska’s legs and the bench both, pinning her in place. Her cock rises out of your coils like something you’ve caught, thick as your forearm and drooling aphrodisiac-laced pre, and you guide its tip to the slit of your [pc.vagina " + slot + "].",
            "You let your [pc.gear] slide off and settle your gooey bulk over Kaska’s hips, your lower body spreading over her thighs and the bench in a warm, jiggling mass. Her cock rises right up through the middle of you, and you shape your [pc.vagina " + slot + "] around its swollen crown, letting the goo of you drink in the first slick drool of aphrodisiac-laced pre."
        ) + " Kaska’s breath stutters at the first touch. " + q("Fuck, go slow. Or don’t."));
        var fitText = how === "all" ? "It goes in. Inch after impossible inch, it goes in, your [pc.vagina " + slot + "] stretching around a girth that should have split you in half and swallowing it down. By the time your [pc.butt] settles against her hips you can see the shape of her through your [pc.belly], and Kaska is making a noise you didn’t know pirates could make."
            : how === "most" ? "There’s no way you’re taking all of it. You take as much as you can anyway, sinking down until your [pc.vagina " + slot + "] is stretched to its absolute limit and that fat crown is nudging the very end of you, with a whole other foot of cock still standing proud below your [pc.vulvaNoun " + slot + "]. Kaska doesn’t seem to care. Kaska doesn’t seem to be able to think at all."
            : "There’s no way. Even with her pre slicking you and the drugs in it making your [pc.vagina " + slot + "] throb, only the swollen crown of her cock will go in, your lips stretched tight around it like a mouth around a fist. It’s enough. It’s more than enough. Kaska bucks under you, both hands wrapped around the rest of her shaft, and starts jerking herself into you.";
        out("\n\n" + fitText);
        cuntStretch(slot, how === "tip" ? Math.min(vol, cap(slot) * 1.2) : vol);
        if (virgin) out("\n\nKaska’s eyes go wide at the little catch and the sting. " + q("Wait. Was that... Steele, you saved your first time for a </i>prisoner<i>?") + " She looks equal parts smug and stunned. " + q("Holy shit. Best. Visit. Ever."));

        out("\n\n" + (how === "tip" ? "You rock on the head of her cock while she pumps the rest of it with both fists, her hips jerking off the bench. Every stroke squeezes another hot rope of pre into you, and the drugs in it go straight to your clit, your nipples, your face. You’re panting almost as hard as she is. The cell smells of sweat and sex and the spicy tang of her drugs."
            : "You start to ride her. It’s slow at first, more grinding than bouncing, because anything faster feels like it might turn you inside out. Every time you rise she drools more pre into you, and the drugs in it soak into your walls until your whole pussy is one hot, throbbing nerve. Soon you’re bouncing in earnest.")
            + "\n\nKaska’s mouth runs the whole time. " + pick(
                q("F-fuck, you’re tight,") + " Kaska gasps, which you’re fairly sure isn’t the word for it, " + q("you’re so fucking tight, Steele, I’m gonna, I’m gonna fill you so full..."),
                q("That’s it, that’s it,") + " Kaska babbles, eyes rolling, " + q("ride it, ride the alpha, you’re gonna take my brats and you’re gonna </i>like<i> it..."),
                q("Months,") + " Kaska moans, hips stuttering up into you. " + q("Months of jerking off into a fucking drain, and now </i>you<i>. Stars, you’re perfect.")) + " You don’t think she even knows she’s talking. It just spills out of her, raw and desperate.");
        out("\n\n" + (hasCock() ? (taur() ? "Under your barrel your [pc.cocks] swing" + (P(function () { return pc.cockTotal() > 1; }, false) ? "" : "s") + " with every thrust, slapping hard and leaking all over the cell floor." : "Your own [pc.cocks] bob" + (P(function () { return pc.cockTotal() > 1; }, false) ? "" : "s") + " against Kaska’s cock and her belly, smearing your pre over her abs. She grabs " + (P(function () { return pc.cockTotal() > 1; }, false) ? "one" : "it") + " with her free hand and strokes you in time with your riding, a thoughtless, greedy grip that has you moaning.")
            : hasTits() && !taur() ? "Kaska’s eyes are glued to your [pc.breasts] as they bounce, and when she can’t stand it any longer she grabs them, rough and greedy, thumbs rolling your [pc.nipples] until you yelp."
            : "Kaska’s hands roam over everything she can reach, your [pc.hips], your [pc.butt], your [pc.thighs], greedy and clumsy, like she’s trying to memorise you before the guards come back.")
            + " " + pers("You lean down and kiss her, and she melts into it, the fierce pirate gone soft and needy under you.", "You tease her by slowing right down, and she whines like a kicked puppy until you pick up the pace again.", "You grab her by her punkish hair and hold her head still so she has to watch you use her.") + " The bench creaks under you with every stroke. Somewhere down the corridor a guard coughs, and neither of you cares.");
        out("\n\nShe doesn’t last. You didn’t expect her to. Kaska’s whole body goes rigid under you, her back arching off the bench, and her cock " + (how === "tip" ? "swells in your grip, the crown lodged in your entrance flaring wider" : "swells inside you, so thick for a moment that you can’t breathe") + ". " + q("Steele, Steele, I’m-!"));
        out("\n\nThen she’s cumming, and it doesn’t stop. You can feel every pulse of it, deep and hot. Rope after scalding rope blasts into you, hot and thick and endless, packing your womb until you can feel it swelling, until your [pc.belly] rounds out " + (showingBelly() ? "even further " : "") + "with her seed and the overflow squirts out around her shaft in thick, sticky gouts. A dzaan alpha’s load is meant to breed, and her body is doing its very best.");
        P(function () { kaska.showAll(true, true, true); });
        var hit = breed("Kaska", slot, false);
        out("\n\nThe heat of it tips you over too. Your [pc.vagina " + slot + "] clamps down on her, milking every last drop" + (hasCock() ? ", and your [pc.cocks] erupt" + (P(function () { return pc.cockTotal() > 1; }, false) ? "" : "s") + " all over her tits and face, painting her in your [pc.cumNoun]" : ", your whole body shuddering and squirting around her") + ". For a long, blurry while, neither of you can do anything but shake. Each fresh pulse of her cum drags another aftershock out of you. When it finally lets go, you slump forward, boneless.");
        out("\n\n" + body("When you finally ease yourself off her, a torrent of white follows, splashing down over her softening cock and pooling on the bench.", "When she finally slides out of you and drops back onto the bench, a torrent of white follows, splattering your hind legs and the floor.", "When your coils finally loosen and she slips out of you, a torrent of white follows, running down your scales.", "When you finally let her slip out of you, most of her load stays, clouding the goo of you a milky white around a bulging, sloshing middle.")
            + " Her chest is still heaving. Kaska lies there panting, cum-soaked and glassy-eyed, a dopey smile on her face. "
            + (mine ? q("Still mine,") + " she mumbles, reaching out to pat your belly. " + q("Tell the little shit her mom’s a legend.")
                : !slotFree(slot) ? q("Next time,") + " she slurs, " + q("come see me before somebody else gets in there.")
                : first ? q("If that didn’t take,") + " she mumbles, " + q("you come right back, you hear me? Alphas don’t give up.")
                : q("Bet that one took,") + " she mumbles, smug even half-conscious. " + q("Bet you’re carrying already.")));
        out("\n\nYou dress, collect what’s left of your dignity and leave her there, cooing to her cock. You’re sore in the best way, and every step reminds you how full she left you. Something warm keeps trickling down your thigh. The guards outside have the grace not to look at the state of you.");
        bump("TN_GS_KASKA_BRED");
        bump("KASKA_PRISONED");
        P(function () { pc.orgasm(); });
        P(function () { kaska.orgasm(); });
        P(function () { processTime(30 + rnd(15)); });
        dbg("Kaska scene done (" + how + ", slot " + slot + (hit ? ", conceived" : "") + ")");
        leaveCell();
    }

    /* ---------- Dr. Badger and Zaalt: the terminal, the pay screen, the cell ---------- */
    function visitButton(who) {
        if (!whoOn(who) || !jailed(who)) return false;
        var name = who === "Badger" ? "Dr. Badger" : "Captain Zaalt";
        if (P(function () { return pc.credits; }, 0) <= VISIT_COST) { addDisabledButton(0, "Visit", "Visit", "You do not have the necessary credits.", "<b>Cost:</b> " + VISIT_COST.toLocaleString() + " Credits"); return true; }
        addButton(0, "Visit", function () { P(function () { pay(who); }); }, name, who === "Badger" ? "Visit the mad scientist you put away on Mhen’ga." : "Visit the milodan captain you turned in.", "<b>Cost:</b> " + VISIT_COST.toLocaleString() + " Credits");
        return true;
    }
    function pay(who) {
        clearOutput(); clearMenu();
        P(function () { clearBust(); });
        P(function () { author("TN"); });
        pc.credits -= VISIT_COST;
        out("You slide your Codex across the payscreen and confirm the fee. A clipped voice answers: " + q("Affirmative. Inmate " + (who === "Badger" ? "Badger" : "Zaalt") + " will be processed shortly. Follow the running lights to the holding area, and keep your hands where the turrets can see them.") +
            "\n\nThe floor lights lead you down to an airlock and past two checkpoints of bored, armoured guards. Eventually you’re waved into a small holding unit with a steel door at the far end. " + q("Inmate is restrained. You have one hour,") + " a guard tells you. " + q("Knock if you need us."));
        P(function () { processTime(10); });
        addButton(0, "Enter", function () { P(function () { visit(who); }); });
    }
    function neverMind() {
        clearOutput();
        P(function () { output(blockHeader("Never Mind")); });
        out("You wave the prisoner away and leave. This just isn’t going to work out. The prison is quick to refund your money. Maybe a different prisoner will be more to your tastes?");
        pc.credits += VISIT_COST;
        clearMenu();
        addButton(0, "Next", function () { P(function () { mainGameMenu(); }); });
    }
    function visit(who) {
        if (who === "Badger") badgerCell(); else zaaltCell();
        return true;
    }
    function bimbo() { return P(function () { return drbadger.isBimbo(); }, false); }
    function badgerShow(nude) { P(function () { drbadger.showAll(!!nude); }, P(function () { showBust(drbadger.bustString(!!nude)); showName("DR.\nBADGER"); })); P(function () { author("TN"); }); }
    function badgerCell() {
        clearOutput(); clearMenu();
        badgerShow(true);
        var first = num("TN_GS_BADGER_BRED") === 0 && !f("TN_GS_BADGER_SEEN");
        setF("TN_GS_BADGER_SEEN", 1);
        if (bimbo()) {
            out("The door slides open on a padded cell, and on the padded bench inside, legs swinging, sits Dr. Badger. Or what’s left of her, anyway. The black-furred badger-morph is stark naked except for a thick inhibitor collar, her enormous tits spilling over her arms, and the vacant, sunny smile on her muzzle lights up the second she sees you.");
            out("\n\n" + (first ? q("Ohmygosh, a visitor!") + " she squeals, bouncing so hard her chest nearly knocks her off the bench. " + q("Nobody ever visits! Wait, I know you. You’re the hero! The one who made me all, like, happy and stuff!") + " She giggles. Between her thick thighs her tapered cock is already rising, fat and eager, a knot swelling at its base. " + q("Did you come to play? Pleeease say you came to play.")
                : q("Yaaay, you’re back!") + " Her cock bobs up to meet you, a bead of pre already at its tip. " + q("I was soooo bored. Let’s play again!")));
        } else {
            out("The door slides open on a sterile white cell with nothing in it but a bunk, a steel toilet and the most furious badger-morph in the galaxy. Dr. Badger sits on the bunk in an orange prison jumpsuit that her enormous chest has very nearly defeated, a thick inhibitor collar around her black-furred neck, and green eyes that narrow to slits the moment they find you.");
            out("\n\n" + (first ? q("Well, well. The </i>hero<i>.") + " She spits the word like it tastes bad. " + q("Come to gloat? To admire your handiwork? I hope you know what you’ve done to the advancement of science, locking a mind like mine in a box with no centrifuge.") + " Her eyes travel over you slowly, and something shifts in them. Her muzzle curls into a smile you don’t like at all. " + q("Or... perhaps you came for something else. They let me keep </i>some<i> of my improvements, you know.") + " The jumpsuit tents, obscenely."
                : q("Back again?") + " Dr. Badger’s smirk is pure smugness. " + q("Admit it. You can’t stay away from a superior specimen.") + " She’s already peeling the jumpsuit off her shoulders."));
        }
        if (carrying("Badger") && knowsOf("Badger")) {
            var p = progressOf("Badger");
            out("\n\n" + (bimbo() ? "Her eyes go huge at your " + (p >= 0.33 ? "belly" : "scent") + ". " + q("Wait, is that... did I make a baby? In </i>you<i>? Eeeee! I’m gonna be a mommy-daddy!") + " She claps her paws."
                : "Her gaze drops to your " + (p >= 0.33 ? "rounded belly" : "middle") + ", and her nostrils flare. " + q("Hm. So it took.") + " She sounds pleased in spite of herself. Very pleased. " + q("Of course it took. My genetics are flawless. Do try not to raise it to be a </i>hero<i>.")));
        }
        if (num("TN_GS_BADGER_NEWS") === 1) {
            var kids = lastKids("Badger");
            out("\n\n" + (bimbo() ? q("They showed me pictures of the babies!") + " she gushes. " + q("They’re sooo cute. They have my stripe!") : q("The warden showed me the nursery records,") + " she says, very casually. " + q("Healthy " + kidWord(kids) + ". Strong. Intelligent, I expect.") + " She looks away. " + q("...Thank you, I suppose.")));
            setF("TN_GS_BADGER_NEWS", undefined);
        }
        if (hasPussy()) addButton(0, "Get Bred", function () { P(badgerBreed); }, "Get Bred", bimbo() ? "Let the bimbo badger knot you and fill you up." : "Let the Doctor ‘run an experiment’ on you: her tapered, knotted cock, all the way inside.");
        else addDisabledButton(0, "Get Bred", "Get Bred", "This scene requires you to have a vagina.");
        addButton(14, "Never Mind", function () { P(neverMind); });
    }
    function badgerBreed() {
        clearOutput(); clearMenu();
        badgerShow(true);
        var slot = pickSlot(), vol = P(function () { return drbadger.cockVolume(0); }, 77), how = fit(vol, slot);
        var mine = carrying("Badger"), first = num("TN_GS_BADGER_BRED") === 0;
        var virgin = P(function () { return pc.vaginas[slot].hymen || pc.vaginalVirgin; }, false);
        var b = bimbo();
        out(para(
            pers("You tell her you’d like her to breed you. Plainly, warmly, like you mean it, which you do.", "You lean on the door frame and tell her you’re in the market for a sperm donor, and you hear she’s got a great pedigree. It’s not even a lie.", "You tell her to get on the bunk. You’re here to get bred, and she’s going to do it.") + " It comes out sounding less strange than you expected. You watch her face while it sinks in.",
            b ? q("Breed you? Like, make babies?") + " Her whole face lights up, and her stubby tail wiggles behind her. She presses both paws to her cheeks.\n\n" + q("Oh, I </i>love<i> making babies! Well, I think I do. I don’t remember. But it sounds super fun!") + " She’s off the bench and on you in a heartbeat, all fur and boobs and eager, clumsy paws."
                : q("Oh, you want my </i>genes<i>.") + " Dr. Badger rises, unhurried, and steps out of the last of the jumpsuit. Her cock is already fully hard: thick, black-skinned and tapered to a point, with a knot at its base that’s swelling as you watch. You can smell her musk from across the cell.\n\n" + (first ? q("I must say, of all the ways I imagined our rematch going, this wasn’t one of them. But I never turn down volunteers.") : q("Back for another dose? Good. Science demands replication.")) + " She advances on you with the slow confidence of a woman who has never once been told no and listened. Her green eyes never leave yours.",
            wombLine("Badger", slot, mine)
        ));
        out("\n\n" + body(
            (b ? "She tugs you down onto the bench with her, " : "She shoves you down onto the bunk, ") + "flips you onto your back and kneels between your [pc.thighs] once you’ve wriggled out of your [pc.gear], her heavy tits swaying over you. The tapered tip of her cock finds your [pc.vagina " + slot + "] and slides along your lips, smearing pre, as she " + (b ? "giggles at how wet you’re getting." : "studies your face with clinical interest."),
            "You strip out of your [pc.gear] and turn your hindquarters toward her. " + (b ? "She squeals and clambers up behind you, " : "She makes an approving noise, the kind a breeder makes at good stock, and climbs up behind you, ") + "pawing at your flanks for purchase, her big tits squashed against your rump. The tapered tip of her cock prods your [pc.vulvaNoun " + slot + "], slipping and sliding until it catches.",
            "You shed your [pc.gear] and coil up on the floor of the cell, raising your [pc.vagina " + slot + "] to her. " + (b ? "She giggles and hugs as much of your tail as she can wrap her arms around, " : "She steps into your coils without a flicker of fear, ") + "and the tapered tip of her cock slides along your slit, smearing it with pre.",
            "You let your [pc.gear] slip away and spread your gooey lower body across the bunk, shaping a nice, wet [pc.vagina " + slot + "] just for her. " + (b ? "She pokes your goo, giggles at the wobble, " : "She prods your goo with scientific fascination, ") + "and then sinks the tapered tip of her cock into you."
        ) + " Her fur is warm and surprisingly soft against you, and she smells of musk and cheap prison soap. You can feel her heart racing.");
        out("\n\n" + (how === "all" ? "The taper makes the first few inches easy, and then her shaft keeps thickening, and thickening, and spreading you wider with every push until she’s buried to the knot and your [pc.vagina " + slot + "] is wrapped tight around thirteen inches of badger."
            : how === "most" ? "The taper makes the first few inches easy. The rest isn’t. Her shaft just keeps getting thicker, stretching you inch by inch until she bottoms out with a good few inches still outside you and your [pc.vagina " + slot + "] burning around her."
            : "She’s far too big for you. The tapered tip gets in, and a little more, and then you’re stretched as wide as you go with most of her still outside, " + (b ? "and she pouts like a kid denied dessert." : "and she clicks her tongue as if you’ve failed a test.")) + " " + (how === "most" ? "" : "You grab at the bunk and breathe through it. ") + (b ? q("You’re doing sooo good!") + " she coos, patting your hip like you’re a puppy. " + q("Almost there. Kinda.") : q("Breathe,") + " she instructs, in exactly the tone of a doctor with a speculum. " + q("Relax the pelvic floor. Good.")));
        cuntStretch(slot, how === "tip" ? Math.min(vol, cap(slot) * 1.2) : vol);
        if (virgin) out("\n\n" + (b ? q("Ooh, was that your first time? That’s sooo special!") : q("A virgin? How </i>fascinating<i>. I’ll make a note.")));
        out("\n\n" + (b ? "Then she starts fucking you, and there’s nothing clumsy about that part. Whatever was taken from her brain, her hips remember exactly what they’re for. She pounds into you with short, eager, rabbit-quick strokes, giggling and moaning and telling you how good you feel in a breathless stream of nonsense."
            : "Then she starts fucking you, and it’s nothing like an experiment. Dr. Badger takes you hard and deep and with total confidence, every thrust a statement of ownership, narrating all the while in that smug, lecturing voice: how receptive you are, how flushed your skin is going, how your walls are fluttering around her. Every observation makes you hotter, and she knows it.")
            + " " + (hasCock() ? (taur() ? "Your [pc.cocks] swing under you, leaking all over the floor." : "Your [pc.cocks] bounce" + (P(function () { return pc.cockTotal() > 1; }, false) ? "" : "s") + " between you, and " + (b ? "she grabs " + (P(function () { return pc.cockTotal() > 1; }, false) ? "one" : "it") + " and squeezes like a toy." : "she spares " + (P(function () { return pc.cockTotal() > 1; }, false) ? "them" : "it") + " a disdainful glance and ignores " + (P(function () { return pc.cockTotal() > 1; }, false) ? "them" : "it") + " entirely. You’re not here to be the stud."))
                : hasTits() && !taur() ? (b ? "Her tits smother your [pc.breasts], fur against skin, and she rubs them together on purpose because it feels nice." : "She pinches your [pc.nipples] hard, just to watch you squirm.")
                : "Her paws knead your [pc.hips], claws just barely pricking."));
        out("\n\nShe swells as she gets close. You feel it first at the base: her knot, fat and hot, pressing against your entrance with every thrust. " + (how === "tip" ? "There’s no way it’s getting in you, so she grinds it against your [pc.vulvaNoun " + slot + "] instead, the pressure alone enough to make you see stars." : pers("You nod, breathless, and she pushes.", "You grin at her and push back.", "You grab her hips and pull her into you.") + " The knot pops into you with a slick, stretching shock, and then you’re tied, locked together, every tiny movement she makes tugging at the very core of you.") + " " + (b ? q("Gonna cum, gonna cum, gonna make babies!") : q("Hold still,") + " she pants, her composure finally cracking. " + q("Hold, ah, still, I need a, a clean sample...")));
        out("\n\nShe cums with a growl that rattles the bunk. Her cock throbs inside you, and the first hot pulse hits deep, then the next, and the next, pumping thick, potent seed straight against your cervix with nowhere to go" + (how !== "tip" ? " but deeper, her knot plugging you tight" : "") + ". You feel your [pc.belly] warm and swell with it. Her load just keeps coming, rhythmic and relentless, the way a badger’s does.");
        var hit = breed("Badger", slot, false);
        out("\n\nYou come apart under her, your [pc.vagina " + slot + "] clenching and fluttering around her knot" + (hasCock() ? " while your [pc.cocks] spray" + (P(function () { return pc.cockTotal() > 1; }, false) ? "" : "s") + " uselessly over the bunk" : "") + ". " + (b ? "She nuzzles your neck the whole way through, cooing." : "She watches every second of it with hungry, glittering eyes.") + " The pleasure comes in long, rolling waves, each one squeezing her knot tighter. You lose track of where you end and she begins.");
        out("\n\n" + (how === "tip" ? "It doesn’t take long for her to soften enough to pull free." : "Being tied takes a while. You spend it " + (b ? "with her snuggled on top of you, babbling happily about baby names that are all the word ‘cupcake’." : "lying under her while she lectures, idly, about recessive traits and the shocking state of Federation genetics law, one paw resting on your belly.")) + " Her weight is warm and heavy on top of you. Her heart thuds against you, slowing bit by bit. Neither of you is in any hurry to move.\n\nWhen she finally slips out of you, a thick wash of cum follows. " + (mine ? (b ? q("More for the baby! Yay!") : q("Topping off the incubator. Efficient.")) : b ? q("I hope it worked! I hope it was twins! Twins are like, double!") : q("I’d put the odds at excellent,") + " she says, sitting back to admire her work. " + q("Come back and let me examine you. For science."))
            + " The guard’s knock on the door is very loud and very pointed.");
        bump("TN_GS_BADGER_BRED");
        P(function () { pc.orgasm(); });
        P(function () { drbadger.orgasm(); });
        P(function () { processTime(45 + rnd(15)); });
        dbg("Badger scene done (" + how + ", slot " + slot + (hit ? ", conceived" : "") + ")");
        leaveCell();
    }

    function zaaltShow(nude) { P(function () { window.showZaalt(!!nude); }, P(function () { showBust(nude ? "ZAALT_NUDE" : "ZAALT"); showName("Captain Kandar"); })); P(function () { author("TN"); }); }
    function zaaltCell() {
        clearOutput(); clearMenu();
        zaaltShow(false);
        var first = num("TN_GS_ZAALT_BRED") === 0 && !f("TN_GS_ZAALT_SEEN");
        setF("TN_GS_ZAALT_SEEN", 1);
        out("The door slides open on a cramped grey cell. Zaalt fills most of it. The milodan captain sits on a bunk built for someone half his size, nearly eight feet of striped orange fur and muscle stuffed into a prison jumpsuit that’s split at both shoulders, his half-blue hair tied back. His crimson eyes find you, and his ears flick back.");
        out("\n\n" + (first ? q("Steele.") + " His voice is a low, rough rumble. " + q("Come to see how the </i>Ice Queen<i>’s captain likes his new berth?") + " He snorts. " + q("Unlicensed tech. Seven years. Could’ve been worse, I suppose. You could’ve let them shoot me.") + " He leans back against the wall, and the jumpsuit pulls tight across his lap, and you notice exactly how much of the space in there he’s using. He notices you noticing. " + q("They don’t give us suppressants in here. My rut comes, I sit in this box and suffer.") + " A slow, dangerous smile, all saber fangs. " + q("Unless you’re offering to do something about it.")
            : q("Back again.") + " Zaalt’s tail curls. " + q("Good. I’ve been thinking about you.") + " He’s already hard, a heavy, nubby bulge straining at the jumpsuit."));
        if (zaaltCarrying()) out("\n\nHis nostrils flare the moment you step in. His eyes drop to your belly and stay there. " + q("Mine,") + " he says, softly, like a prayer. " + q("You’re carrying mine.") + " Something in that big, scarred face gentles.");
        if (num("TN_GS_ZAALT_NEWS") === 1) {
            var n = num("TN_GS_ZAALT_LAST_COUNT") || 1;
            out("\n\n" + q("The warden told me about the kits.") + " Zaalt’s voice is rough. " + q(n > 1 ? "A litter. Healthy." : "A kit. Healthy.") + " He’s quiet for a long moment. " + q("You’ll tell them their father was a captain. Not a convict. Yes?"));
            setF("TN_GS_ZAALT_NEWS", undefined);
        }
        if (hasPussy()) addButton(0, "Get Bred", function () { P(zaaltBreed); }, "Get Bred", "Give the rutting captain what his body is screaming for: you, knotted on his nubby milodan cock.");
        else addDisabledButton(0, "Get Bred", "Get Bred", "This scene requires you to have a vagina.");
        addButton(14, "Never Mind", function () { P(neverMind); });
    }
    function zaaltBreed() {
        clearOutput(); clearMenu();
        zaaltShow(true);
        var slot = pickSlot(), vol = P(function () { return zaalt.cockVolume(0); }, 30), how = fit(vol, slot);
        var mine = P(function () { return pc.pregnancyData[slot].pregnancyType === "ZaaltPregnancy"; }, false) || zaaltCarrying();
        var first = num("TN_GS_ZAALT_BRED") === 0;
        var virgin = P(function () { return pc.vaginas[slot].hymen || pc.vaginalVirgin; }, false);
        out(para(
            pers("You sit down next to him on the tiny bunk, put a hand on his enormous thigh and tell him you’d like to help with that rut. All the way.", "You ask him, sweetly, whether a milodan in rut is any good at making kits, or whether that’s just a rumour. You keep your face perfectly innocent.", "You tell him to stand up and take that jumpsuit off. You’re here to be bred, and he’s going to breed you.") + " His crimson eyes go wide, then narrow. You hear his tail thump once against the wall.",
            first ? "Zaalt goes very still. Then he’s on his feet, and the cell is suddenly much, much smaller. " + q("Do you know what you’re asking a milodan in rut?") + " he growls, tearing the jumpsuit off his shoulders. Fur, and muscle, and stripes, and then his cock springs free: ten thick inches of feline meat, its length ringed with soft little nubs, a knot already swelling at the base. " + q("I won’t stop at once. I won’t stop at all, if I can help it.")
                : q("Again.") + " It isn’t a question. Zaalt is up and out of the jumpsuit before you finish talking, his nubby cock jutting toward you, his whole body shivering with the effort of holding back. " + q("Get on the bunk, Steele."),
            wombLine("Zaalt", slot, mine)
        ));
        out("\n\n" + body(
            "He lifts you like you weigh nothing, strips you out of your [pc.gear] with claws that somehow never touch skin, and lays you on the bunk on your belly. His weight comes down over you, a furnace of fur, one big paw braced beside your head, and the blunt tip of his cock nudges between your [pc.thighs] until it finds your [pc.vagina " + slot + "].",
            "You barely get out of your [pc.gear] before he’s on you, mounting your lower body like the big cat he is, his forepaws gripping your flanks and his chest heaving against your rump. His cock slaps against your [pc.vulvaNoun " + slot + "], hunting, then catches.",
            "He watches you shed your [pc.gear] and coil up with a hungry, predatory stillness. Then he wades into your coils, wraps one arm around your middle and pulls your [pc.vagina " + slot + "] back onto the blunt tip of his cock.",
            "He growls at the wobble of you as your [pc.gear] slides off, then grabs a double handful of goo and hauls your [pc.vagina " + slot + "] onto the blunt tip of his cock, apparently deciding that a mate is a mate."
        ) + " His fur is hot against your bare skin, and he smells of musk and rut. Every breath he takes rumbles right through you.");
        out("\n\n" + (how === "all" ? "He sinks into you in one long, slow push, and every one of those soft nubs drags over your walls on the way in, a ripple of sensation that has you clawing at the bunk. By the time his hips meet your [pc.butt], he’s purring, a deep, rumbling vibration you can feel through your whole body."
            : how === "most" ? "He pushes into you slowly, careful in a way you didn’t expect, and every one of those soft nubs drags over your walls. He doesn’t fit. He fills you right to the end of you with inches to spare, and stops there, purring, holding himself still while you adjust."
            : "He tries. He’s gentle about it, but he’s simply too big for you, and only the head and an inch or two of nubby shaft will go. He growls in frustration and then in pleasure, rocking that much of himself into you, over and over.") + " You grab at the thin mattress and breathe through it. Behind you, Zaalt murmurs something low and rough in a language you don’t know.");
        cuntStretch(slot, how === "tip" ? Math.min(vol, cap(slot) * 1.2) : vol);
        if (virgin) out("\n\nHe freezes at the catch inside you, nostrils flaring at the faint smell of blood. " + q("First time?") + " His voice is ragged. " + q("...You honour me, Steele."));
        out("\n\nThen the rut takes him. Zaalt fucks you like he’s been waiting years for it, deep, heavy, pounding strokes that rock the bunk against the wall, his breath hot on the back of your neck. The nubs on his cock catch and drag and catch again, and every thrust sends another jolt up your spine. " + (hasCock() ? "Your [pc.cocks] " + (P(function () { return pc.cockTotal() > 1; }, false) ? "are" : "is") + " trapped under you, grinding against the bunk with every thrust, leaking a steady drool." : hasTits() && !taur() ? "Your [pc.breasts] are crushed against the bunk, nipples dragging on the rough sheet with every thrust." : "You can’t do anything but hold on.") + " " + pers("You reach back and twine your fingers into his fur, and he pushes his face into your hand with a rumbling purr.", "You tease him between gasps, asking if that’s all a captain’s got, and he answers by fucking you so hard you forget the rest of the sentence.", "You snarl at him to go harder, and he does, gladly."));
        out("\n\nHis rhythm starts to break. The long, steady strokes turn short and desperate, and the purr in his chest roughens into a growl you can feel in your teeth. His claws flex against the mattress beside you, shredding the cheap fabric. You know he’s close, and you want him closer.");
        out("\n\nHis teeth find the back of your neck, the soft scruff a milodan would grab, and close there, not breaking skin, just holding. " + q("Mine,") + " he growls around it, and his knot " + (how === "tip" ? "swells against your lips, too big to ever get inside you, and he grinds it there, desperate" : "swells, grinding against your entrance, and then forces its way in with a stretch that makes you cry out, locking you together") + ". He cums with a roar that must be heard three cells down. His cock jerks and pulses, and his seed pours into you, hot and thick and so much of it that your [pc.belly] warms with the weight of it.");
        var hit = breed("Zaalt", slot, false);
        out("\n\nYou go over with him, shaking and clenching around his " + (how === "tip" ? "cock" : "knot") + (hasCock() ? ", your [pc.cocks] spurting under you" : "") + ", while he purrs and purrs into your neck. Each pulse of his seed drags another shudder out of you. The cell fills with the sound of his purring and your ragged breathing. He doesn’t let go of your scruff until you’ve stopped trembling.");
        out("\n\n" + (how === "tip" ? "He stays on top of you a while longer, panting." : "The tie lasts a long time. Zaalt spends it curled around you, as much of you as he can cover, purring, one heavy paw spread possessively over your belly.") + " " + (mine ? q("Our kits will be strong,") + " he murmurs. " + q("Stronger than me.") : first ? q("If that took,") + " he says quietly, " + q("tell them about me. Not this place. Me.") : q("Again soon,") + " he murmurs. " + q("A rut doesn’t end with once.")) + " When he finally slips free a thick flood of milodan seed follows, and he watches it with something close to regret.");
        out("\n\nThe guard knocks. Zaalt lets you go, slowly, as if it costs him. He helps you dress with surprising care, tugging your clothes straight with a big, clumsy paw. At the door you look back, and he’s sitting on the bunk watching you go, his tail curled tight around his feet.");
        bump("TN_GS_ZAALT_BRED");
        P(function () { pc.orgasm(); });
        P(function () { zaalt.orgasm(); });
        P(function () { processTime(50 + rnd(15)); });
        dbg("Zaalt scene done (" + how + ", slot " + slot + (hit ? ", conceived" : "") + ")");
        leaveCell();
    }

    /* ---------- Birth scenes (Kaska and Dr. Badger; Zaalt's is the game's) ---------- */
    function birthScene(who) {
        clearMenu(); clearOutput();
        P(function () { clearBust(); });
        P(function () { showName("\nBIRTH!"); });
        P(function () { author("TN"); });
        var kids = lastKids(who), n = kids.length, k = who === "Kaska";
        var ship = P(function () { return InPCShipInterior(); }, false);
        var heads = kids.map(function (g) { return g === "f" ? "a little girl" : g === "m" ? "a little boy" : "a little herm"; });
        out(para(
            "A deep, rolling ache low in your belly stops you dead. Then another, closer than the last. When your water breaks, there’s no more wondering: " + T(who).who + "’s " + (n > 1 ? "babies are" : "baby is") + " coming, and coming <i>now</i>.",
            ship ? "You make it to your bunk, set your Codex to call the Tavros nursery’s emergency line and grit your teeth through the next few hours, with a nursery medic talking you through it on the line the whole way."
                : "You get yourself somewhere safe and call the Tavros nursery’s emergency line. A medical drone reaches you in minutes, and a calm voice in your ear talks you through the next few hours of breathing and pushing and swearing.",
            k ? "And then you’re holding " + heads.join(" and ") + ", caramel-skinned and red-eyed and absolutely furious about the whole business, with a tuft of reddish-purple fuzz that you just know is going to grow out punk. " + (n > 1 ? "They scream in perfect, outraged stereo." : "That scream could peel paint.") + " You laugh, exhausted, and count fingers and toes."
                : "And then you’re holding " + heads.join(" and ") + ", little striped muzzle" + (n > 1 ? "s" : "") + " scrunched up and black fur still damp, green eyes blinking up at you with an intelligence that seems far too sharp for a newborn. " + (n > 1 ? "They grab at each other’s ears and squeak." : "The baby grabs your finger and squeezes, hard.") + " You laugh, exhausted, and count fingers and toes and claws.",
            k ? "You send a picture to Gastigoth. Inmates aren’t supposed to get personal mail, but the warden’s office lets one through. The reply that comes back is short and badly spelled and you suspect she typed it with her cock in one hand: <i>“MINE. THEY LOOK MEAN. GOOD.”</i>"
                : "You send a picture to Gastigoth. The reply from Dr. Badger’s cell comes back within the hour: a list of seventeen recommended developmental supplements, three of them illegal, and at the very bottom, <i>“They’re perfect. Obviously.”</i>",
            "A nursery transport comes for the little" + (n > 1 ? " ones" : " one") + " once you’ve had a while together. They’ll be safe and looked after in the Tavros nursery until you can visit. You sleep for a very, very long time."
        ));
        P(function () { processTime(480 + rnd(120)); });
        addButton(0, "Next", function () { P(function () { mainGameMenu(); }); });
    }

    /* ---------- Test helpers (settings page) ---------- */
    function forcePregnant(who) {
        var slot = pickSlot();
        if (!slotFree(slot)) return false;
        return breed(who, slot, true);
    }
    function advance(who, minutes) {
        var i = who === "Zaalt" ? anyType("ZaaltPregnancy") : slotOf(who);
        if (i < 0) return;
        var h = who === "Zaalt" ? P(function () { return pm().f.PregHandlers.ZaaltPregnancy; }, null) : ensureHandler(who);
        if (!h) return;
        var d = pc.pregnancyData[i], multi = Number(d.pregnancyIncubationMulti) || 1;
        h.updatePregnancyStage(pc, Math.ceil(minutes / multi), i);
    }
    function endPreg(who) {
        var i = slotOf(who);
        if (i < 0) return;
        P(function () { var d = pc.pregnancyData[i]; pc.bellyRatingMod -= d.pregnancyBellyRatingContribution; d.reset(); });
        clearPreg(who);
    }

    /* ---------- Settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk != null) { if (buf.length) { o += MK.text(buf.join("\n")); buf = []; } o += x.mk; }
            else buf.push(x);
        });
        if (buf.length) o += MK.text(buf.join("\n"));
        return MK.page(o);
    }
    var actions = null;
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
            if (key === "kaska" || key === "badger" || key === "zaalt") { if (!!settings[key] !== !!v) mod.onAct(key); }
            else if (key === "kaskaDays" || key === "badgerDays") { var d = Number(v); if (TERMS.indexOf(d) >= 0) { settings[key] = d; saveSettings(); } }
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function pregLine(who) {
        if (who === "Zaalt") return zaaltCarrying() ? "Yes (the game’s own milodan pregnancy)" : "No";
        return carrying(who) ? "Yes, " + Math.round(progressOf(who) * 100) + "% of the way" + (countOf(who) > 1 ? ", twins" : "") + (knowsOf(who) ? "" : " (you don’t know yet)") + "<button data-mod-act=\"end" + who + "\">End Steele’s Pregnancy</button>" : "No";
    }
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see the prisoners.";
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("Prisoners at the Penal Station Gastigoth with a cock can get Steele pregnant. Kaska: Take Her Cock in her cell. Dr. Badger and Zaalt: the terminal’s Visit button (1,000 credits) and Get Bred in their cells. Each needs a pussy; the game’s own chance roll decides, so fertility and birth control count. R.K. Lah already could in the game.");
        ["Kaska", "Badger", "Zaalt"].forEach(function (who) {
            var name = who === "Badger" ? "Dr. Badger" : who;
            var where = jailed(who) ? "in Gastigoth" : "not in Gastigoth in this save";
            L.push("<b>" + name + ":</b> " + where + ". Times bred: " + num("TN_GS_" + who.toUpperCase() + "_BRED") + ". Pregnant by " + (who === "Badger" ? "her" : who === "Kaska" ? "her" : "him") + ": " + pregLine(who) + ". Kids: " + kidsOf(who));
            if (MK) L.push({ mk: MK.check(who.toLowerCase(), settings[who.toLowerCase()] !== false, "<b>" + name + "</b>", who === "Zaalt" ? "Visit button and Get Bred." : who === "Badger" ? "Visit button and Get Bred." : "Take Her Cock in her cell.") });
            else L.push("<b>" + name + " scenes:</b> " + (settings[who.toLowerCase()] !== false ? "On" : "Off") + "<button data-mod-act=\"" + who.toLowerCase() + "\">" + (settings[who.toLowerCase()] !== false ? "Turn Off" : "Turn On") + "</button>");
        });
        if (MK) {
            L.push({ mk: MK.choose("kaskaDays", "<b>Kaska pregnancy length</b>", TERMS.map(function (d) { return [String(d), d + " days"]; }), String(settings.kaskaDays), "For the next pregnancy. The game’s own dzaan pregnancy (Jasvalla’s) is 210 days.") });
            L.push({ mk: MK.choose("badgerDays", "<b>Dr. Badger pregnancy length</b>", TERMS.map(function (d) { return [String(d), d + " days"]; }), String(settings.badgerDays), "For the next pregnancy.") });
        } else {
            L.push("<b>Kaska pregnancy length:</b> " + settings.kaskaDays + " days<button data-mod-act=\"kaskaTerm\">Change Length</button>");
            L.push("<b>Dr. Badger pregnancy length:</b> " + settings.badgerDays + " days<button data-mod-act=\"badgerTerm\">Change Length</button>");
        }
        L.push("Zaalt’s pregnancy is the game’s own: 120 days, the game’s birth scene.");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"pregKaska\">Pregnant by Kaska</button><button data-mod-act=\"pregBadger\">Pregnant by Dr. Badger</button><button data-mod-act=\"pregZaalt\">Pregnant by Zaalt</button><button data-mod-act=\"skip\">Skip 14 Days</button><button data-mod-act=\"birth\">Give Birth Now</button>");
        L.push("Removing this mod? Use End Steele’s Pregnancy first if you’re carrying Kaska’s or Dr. Badger’s children.");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function onAct(act) {
        if (act === "kaska" || act === "badger" || act === "zaalt") { settings[act] = settings[act] === false; saveSettings(); return true; }
        if (act === "kaskaTerm") { settings.kaskaDays = TERMS[(TERMS.indexOf(settings.kaskaDays) + 1) % TERMS.length]; saveSettings(); return true; }
        if (act === "badgerTerm") { settings.badgerDays = TERMS[(TERMS.indexOf(settings.badgerDays) + 1) % TERMS.length]; saveSettings(); return true; }
        if (!window.flags || !window.pc) return true;
        if (act === "pregKaska") forcePregnant("Kaska");
        if (act === "pregBadger") forcePregnant("Badger");
        if (act === "pregZaalt") forcePregnant("Zaalt");
        if (act === "skip") ["Kaska", "Badger", "Zaalt"].forEach(function (w) { advance(w, 14 * DAY); });
        if (act === "birth") ["Kaska", "Badger", "Zaalt"].forEach(function (w) {
            var i = w === "Zaalt" ? anyType("ZaaltPregnancy") : slotOf(w);
            if (i >= 0) advance(w, (Number(pc.pregnancyData[i].pregnancyIncubation) || 0) * (Number(pc.pregnancyData[i].pregnancyIncubationMulti) || 1) + 5);
        });
        if (act === "endKaska") endPreg("Kaska");
        if (act === "endBadger") endPreg("Badger");
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Kaska, Dr. Badger and Zaalt in the Penal Station Gastigoth can get Steele pregnant. Off = no buttons and no new pregnancies; a Kaska or Dr. Badger pregnancy under way waits until it’s back on.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnGastSires = {
        version: "3.5",
        kaskaIntro: function () { P(kaskaIntro); },
        kaskaButton: function () { P(kaskaButton); },
        visitButton: function (who) { return P(function () { return visitButton(who); }, false); },
        visit: function (who) { return P(function () { return visit(who); }, false); },
        carrying: function (who) { return who === "Zaalt" ? zaaltCarrying() : carrying(who); },
        _test: { kaskaTakeCock: kaskaTakeCock, badgerCell: badgerCell, badgerBreed: badgerBreed, zaaltCell: zaaltCell, zaaltBreed: zaaltBreed, pay: pay, neverMind: neverMind,
            breed: breed, forcePregnant: forcePregnant, advance: advance, endPreg: endPreg, ensureHandler: ensureHandler, registerAll: registerAll, pageHtml: pageHtml, onAct: onAct,
            progressOf: progressOf, knowsOf: knowsOf, kaskaVol: kaskaVol, pickSlot: pickSlot, settings: settings, birthScene: birthScene, watchZaalt: watchZaalt, hookZaalt: hookZaalt, register: register }
    };

    var tries = 0;
    function boot() {
        P(registerAll);
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { P(registerAll); P(watchZaalt); }, 1000);
    dbg("loaded");
})();
