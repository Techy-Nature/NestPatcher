/* TN Nursery IVF for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Needs TN_NurseryIVF_v3.3.mod (Briget's menu button).
   Works best with Bianca Extras and Bianca's Clinic loaded (the IVF and gene tailoring are at her
   clinic); without them, the nursery side still works.

   "So it was done to you, so you will unto others."

   Tavros nursery (Headmistress Briget, new Upgrades button):
   - Storage Freezer: 20,000 credits. Opens the nursery's locked Bio-Sciences room (south of the
     upstairs corridor) and puts a cryo freezer in it. 24 spaces.
   - Or bring her the cordless freezer from Tarkus (see below): Briget's techs wire in a spare
     power cord for free. Buy one and fit the found one and you have two (48 spaces).
   - IUI Suite: 50,000 credits, needs a freezer. Lets the nursery staff inseminate Steele or a
     crew lover with a stored or carried cum bubble.
   Bio-Sciences room:
   - Freezer: store cum bubbles (your own and your lovers', whole stacks, owner and fluid kept)
     and take them back out. Eggs from Bianca's ExtraVF go here too (frozen in batches).
   - IUI (once bought): pick a bubble and who carries it. Steele needs a free womb and some
     fertility (birth control and the like stop it). Chance 45% + 10% per point of Steele's
     fertility (lovers: 60%), plus 0/5/10/15% for a small/medium/large/huge bubble, at most 90%.
     A lover's own game pregnancy is used where the game has one (Kase, Sera, ...); otherwise a
     pregnancy of this mod's own.
   Tarkus:
   - Scything Glade (the clearing of argent root webs, room 290): a boxy shape is half-buried
     under dead roots and branches. Dig it out to get the Cordless Freezer (a key item).
   Ketria Clinic (Bianca's Clinic, Tavros Merchant Deck), while Bianca is in, Fertility button:
   - Egg Harvest (8,000): Steele or a crew lover with a womb takes PreVF, which ripens a batch of
     eggs in two hours (wait in the clinic or come back within a day), then ExtraVF, which
     releases them and numbs everything for the extraction. 6 to 12 eggs. Freeze them at the
     nursery (needs a freezer) or use them straight away.
   - Samples (free): Bianca collects a cum bubble from Steele or a crew lover with a cock.
   - Embryos (5,000): pick the eggs (fresh, or a frozen batch), the seed (a bubble you carry or one
     in the freezer), who carries them (Steele or a crew lover with a free womb) and 1 to 3
     embryos. Steele has to be one of the two genetic parents. The transfer always takes.
   - Gene Tailoring (+25,000, Dr. Rewell does the work, the way he did for Victor): pick the
     babies' sex (all girls, all boys, all intersex, half and half, or nature), which side's race
     they take (mother's, father's or a mix), and their eye colour, hair colour and skin tone.
   - Pregnancies: who is carrying what, and how far along.
   Pregnancies: Steele's is a real game pregnancy ("TNIVFPregnancy"; belly, codex, birth scene),
   unless an IUI used a lover's own game pregnancy. A lover's runs off-screen with log lines.
   Births go to the Tavros nursery as the game's own child records (one per baby, parent's name
   on it). Term: 180 days by default (settings page).
   Settings: Options > TN Mod Settings > "Nursery IVF".
   Before removing the mod: End Steele's IVF Pregnancy on the settings page if you're carrying
   one (the game can't read a pregnancy type nothing handles). Frozen bubbles are lost with it, so
   take them out first.
   Flags (saved with the game): TN_NIVF_FREEZERS, TN_NIVF_BOUGHT, TN_NIVF_FOUND, TN_NIVF_FITTED,
   TN_NIVF_IUI, TN_NIVF_STORE, TN_NIVF_PREVF, TN_NIVF_FRESH, TN_NIVF_PC, TN_NIVF_LOVERS,
   TN_NIVF_KIDS, TN_NIVF_BIO_MET, TN_NIVF_RX_MET. */
(function () {
    "use strict";
    if (window.tnNurseryIVF) return;

    var MOD_ID = "TN_NurseryIVF";
    var NAME = "Nursery IVF";
    var MARK = "__tnNurseryIVF";
    var DAY = 1440;
    var STORE = "tn.nurseryIVF.v1";
    var TERMS = [90, 120, 180, 270];
    var FREEZER_COST = 20000, IUI_COST = 50000, IVF_COST = 8000, TRANSFER_COST = 5000, TAILOR_COST = 25000;
    var SPACES = 24;
    var KEY_ITEM = "Cordless Freezer";
    var PTYPE = "TNIVFPregnancy";
    var BIRTH_EVENT = "tnNurseryIVFBirth";
    var ROOM_CORRIDOR = "KALAS.TAVROS.NURSERYE6";
    var ROOM_BIO = "KALAS.TAVROS.NURSERYE8";
    var ROOM_GLADE = "INGNAM.TARKUS.290";
    var NO_CARRY = ["BESS", "GIANNA", "GOOARMOR", "VARMINTPET", "ZEROPLUS"]; // robots, AI, armour and pets

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [NurseryIVF] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[NurseryIVF] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags && !!window.pc; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function jget(k, d) { var v = f(k); if (v === undefined || v === null || v === "") return d; if (typeof v === "string") { try { return JSON.parse(v); } catch (e) { return d; } } return v; }
    function jset(k, v) { setF(k, v === undefined ? undefined : JSON.stringify(v)); }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function say(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function credits() { return P(function () { return pc.credits; }, 0); }
    function pay(n) { P(function () { pc.credits = Math.max(0, pc.credits - n); }); }
    function money(n) { return n.toLocaleString() + " credits"; }
    function parse(t) { return P(function () { return ParseText(t); }, t); }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function next(fn) { clearMenu(); addButton(0, "Next", fn || function () { P(mainGameMenu); }); }

    /* ---------- Settings (this device) ---------- */
    var settings = { termDays: 180 };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (TERMS.indexOf(Number(raw.termDays)) >= 0) settings.termDays = Number(raw.termDays);
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- The game's modules ---------- */
    var modules = {};
    function gameModule(id) {
        if (modules[id]) return modules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([[9925600 + (id % 1000)], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { modules[id] = req(id); } catch (err) { return null; }
        return modules[id];
    }
    var BUBBLES = { SmallCumBubble: [11114, "$", 0, "small"], MediumCumBubble: [66288, "i", 5, "medium"], LargeCumBubble: [87664, "C", 10, "large"], HugeCumBubble: [87819, "p", 15, "huge"] };
    function bubbleClass(name) { var b = BUBBLES[name]; if (!b) return null; var m = gameModule(b[0]); return m && m[b[1]] ? m[b[1]] : null; }
    function isBubble(it) { return !!it && P(function () { return !!BUBBLES[it.getClassName()]; }, false); }
    function pm() { var m = gameModule(5262); return m && m.k && m.f ? m : null; }

    /* ---------- People ---------- */
    function ch(key) { return key === "PC" ? window.pc : P(function () { return chars[key]; }, null); }
    function nameOf(key) {
        if (key === "PC") return "you";
        var c = ch(key);
        return c ? P(function () { return cap(c.short); }, key) : cap(String(key).toLowerCase());
    }
    function crew() { return P(function () { return crewOnboard(); }, []) || []; }
    function hasWomb(c) { return P(function () { return c.hasVagina(); }, false); }
    function hasCock(c) { return P(function () { return c.hasCock(); }, false); }
    function npcPregnant(key) {
        if (lovers()[key]) return true;
        var c = ch(key);
        return P(function () { return c.isPregnant(); }, false);
    }
    function wombLovers() { return crew().filter(function (k) { return NO_CARRY.indexOf(k) < 0 && hasWomb(ch(k)); }); }
    function cockLovers() { return crew().filter(function (k) { return NO_CARRY.indexOf(k) < 0 && hasCock(ch(k)); }); }
    function freeLoverWombs() { return wombLovers().filter(function (k) { return !npcPregnant(k); }); }
    function pcSlotFree() {
        return P(function () {
            if (!pc.hasVagina()) return -1;
            return pc.findEmptyPregnancySlot(GLOBAL.PREGSLOT_VAG);
        }, -1);
    }
    function raceOf(key) {
        var c = ch(key);
        return P(function () { return c.originalRace || c.race(); }, "human") || "human";
    }

    /* ---------- Bubble owners ---------- */
    // The game writes a bubble's owner as "" (Steele), "[anno.name]" (a named lover) or a + short ("Kiro").
    function ownerKey(owner) {
        if (!owner) return "PC";
        var m = /^\[(\w+)\.name\]$/.exec(owner);
        if (m) {
            var v = m[1], c = P(function () { return window[v]; }, null);
            var keys = P(function () { return Object.keys(chars); }, []);
            for (var i = 0; i < keys.length; i++) if (chars[keys[i]] === c || keys[i] === v.toUpperCase()) return keys[i];
            return owner;
        }
        var all = P(function () { return Object.keys(chars); }, []);
        for (var j = 0; j < all.length; j++) {
            var cc = chars[all[j]];
            var hit = P(function () { return (cc.a || "") + cc.short === owner || cc.short === owner; }, false);
            if (hit) return all[j];
        }
        return owner;
    }
    function ownerLabel(owner) { return owner ? parse(owner) : "your own"; }
    function bubbleLabel(it) {
        var b = BUBBLES[P(function () { return it.getClassName(); }, "")];
        var size = b ? b[3] : "";
        return cap(size + " bubble") + " (" + (it.fluidOwner ? "from " + ownerLabel(it.fluidOwner) : "your own") + ")" + (it.quantity > 1 ? " x" + it.quantity : "");
    }
    function makeBubble(cls, key) {
        var C = bubbleClass(cls);
        if (!C) return null;
        var c = ch(key);
        if (key === "PC") return P(function () { return createCumBubbleOfOwner(new C(), pc); }, null);
        var v = String(key).toLowerCase();
        var named = P(function () { return window[v] === c; }, false);
        return P(function () { return named ? createCumBubbleOfOwner(new C(), c, v) : createCumBubbleOfOwner(new C(), c); }, null);
    }

    /* ---------- Freezer ---------- */
    function freezers() { return num("TN_NIVF_FREEZERS"); }
    function hasFreezer() { return freezers() > 0; }
    function hasIUI() { return num("TN_NIVF_IUI") === 1; }
    function stored() { return jget("TN_NIVF_STORE", []); }
    function saveStore(a) { jset("TN_NIVF_STORE", a); }
    function spaces() { return freezers() * SPACES; }
    function freeSpaces() { return spaces() - stored().length; }
    function storeBubble(it) {
        if (!it || freeSpaces() <= 0) return false;
        var so = P(function () { return it.getSaveObject(); }, null);
        if (!so) return false;
        var ok = P(function () { pc.inventory.removeItemByRef(it); return true; }, false);
        if (!ok) ok = P(function () { var s = pc.inventory.storage, i = s.indexOf(it); if (i < 0) return false; s.splice(i, 1); return true; }, false);
        if (!ok) return false;
        var a = stored();
        a.push({ t: "b", cls: it.getClassName(), owner: it.fluidOwner || "", n: Number(it.quantity) || 1, so: so, ts: now() });
        saveStore(a);
        return true;
    }
    function thawBubble(entry) { return P(function () { return Serialization.loadSaveObject(JSON.parse(JSON.stringify(entry.so))); }, null); }
    function storeEggs(who, n) {
        if (freeSpaces() <= 0) return false;
        var a = stored();
        a.push({ t: "e", who: who, name: nameOf(who), race: raceOf(who), n: n, ts: now() });
        saveStore(a);
        return true;
    }
    function removeEntry(i) { var a = stored(); a.splice(i, 1); saveStore(a); }
    function entryLabel(e) {
        if (e.t === "e") return (e.who === "PC" ? "Your eggs" : e.name + "’s eggs") + " x" + e.n;
        var b = BUBBLES[e.cls];
        return cap((b ? b[3] + " " : "") + "bubble") + " (" + (e.owner ? "from " + ownerLabel(e.owner) : "your own") + ")" + (e.n > 1 ? " x" + e.n : "");
    }
    function invBubbles() { return P(function () { return pc.inventory.storage.filter(isBubble); }, []); }

    /* ---------- A small list menu with pages ---------- */
    function listMenu(items, label, pick, back, page, tip) {
        page = page || 0;
        clearMenu();
        var per = 12, start = page * per;
        for (var i = start; i < Math.min(items.length, start + per); i++) {
            (function (it, slot) {
                var l = label(it);
                addButton(slot, l.length > 22 ? l.slice(0, 21) + "…" : l, function () { pick(it); }, l, tip ? tip(it) : l);
            })(items[i], i - start);
        }
        if (page > 0) addButton(12, "Prev", function () { listMenu(items, label, pick, back, page - 1, tip); });
        if (start + per < items.length) addButton(13, "More", function () { listMenu(items, label, pick, back, page + 1, tip); });
        addButton(14, "Back", back);
    }

    /* ---------- Children ---------- */
    var EYES = ["blue", "green", "brown", "hazel", "grey", "amber", "violet", "gold", "red", "black"];
    var HAIR = ["black", "brown", "blonde", "red", "auburn", "white", "silver", "blue", "pink", "green"];
    var SKIN = ["pale", "fair", "olive", "tan", "brown", "dark", "ebony", "pink", "blue", "green"];
    function okColor(v) { return v !== undefined && v !== null && v !== "" && v !== "NOT SET"; }
    function pick(a, b, d) { if (okColor(a) && (rnd(2) === 0 || !okColor(b))) return a; return okColor(b) ? b : d; }
    function raceType(key, other) {
        // Which of the game's race numbers the nursery files the baby under.
        var G = window.GLOBAL || {};
        var tryKey = function (k) {
            if (k === "PC") return undefined;
            var c = ch(k), h = P(function () { return pm().f.findHandler(c.impregnationType); }, null);
            if (h && typeof h._pregnancyChildRace === "number") return h._pregnancyChildRace;
            var nm = "TYPE_" + String(raceOf(k)).toUpperCase().replace(/[^A-Z]/g, "");
            return typeof G[nm] === "number" ? G[nm] : undefined;
        };
        var r = tryKey(key);
        if (r === undefined) r = tryKey(other);
        if (r === undefined) { var nm2 = "TYPE_" + String(raceOf("PC")).toUpperCase().replace(/[^A-Z]/g, ""); r = typeof G[nm2] === "number" ? G[nm2] : G.TYPE_HUMAN; }
        return r || 0;
    }
    // info: { mom: "PC"|KEY (eggs), dad: "PC"|KEY|owner label (seed), carrier, tailor: {...} }
    function addKids(n, info, born) {
        var cm = gameModule(36956), uc = gameModule(7417), cl = gameModule(66376);
        if (!cm || !cm.kd || typeof cm.kd.addChild !== "function") { dbg("no ChildManager"); return 0; }
        var t = info.tailor || {};
        var mom = ch(info.mom), dad = ch(info.dad);
        var other = info.mom === "PC" ? info.dad : info.mom;
        var parentName = other === "PC" ? "Steele" : nameOf(other);
        var momRace = raceOf(info.mom), dadRace = info.dad && ch(info.dad) ? raceOf(info.dad) : momRace;
        var rt = raceType(t.race === "mother" ? info.mom : t.race === "father" ? info.dad : other, other);
        var added = 0, girls = 0;
        for (var i = 0; i < n; i++) {
            var sex;
            if (t.sex === "girls") sex = "f";
            else if (t.sex === "boys") sex = "m";
            else if (t.sex === "herms") sex = "h";
            else if (t.sex === "mixed") sex = i % 2 === 0 ? "f" : "m";
            else sex = rnd(2) === 0 ? "f" : "m";
            if (sex === "f") girls++;
            try {
                var c;
                if (uc && typeof uc.I === "function") {
                    c = new uc.I();
                    c.RaceType = rt;
                    if (sex === "f") c.NumFemale += 1; else if (sex === "m") c.NumMale += 1; else c.NumIntersex += 1;
                    c.UniqueParent = parentName;
                    c.originalRace = t.race === "mother" ? momRace : t.race === "father" ? dadRace : P(function () { return c.hybridizeRace(momRace, dadRace, true); }, momRace) || momRace;
                    c.skinTone = t.skin || pick(P(function () { return mom.skinTone; }), P(function () { return dad.skinTone; }), "pale");
                    c.eyeColor = t.eyes || pick(P(function () { return mom.eyeColor; }), P(function () { return dad.eyeColor; }), "brown");
                    c.hairColor = t.hair || pick(P(function () { return mom.hairColor; }), P(function () { return dad.hairColor; }), "brown");
                    c.lipColor = pick(P(function () { return mom.lipColor; }), P(function () { return dad.lipColor; }), "pink");
                    c.nippleColor = pick(P(function () { return mom.nippleColor; }), P(function () { return dad.nippleColor; }), "pink");
                    var fur = pick(P(function () { return mom.furColor; }), P(function () { return dad.furColor; }), "NOT SET");
                    if (okColor(fur)) c.furColor = fur;
                } else if (cl && cl.U && typeof cl.U.NewChild === "function") {
                    c = cl.U.NewChild(rt, 1, 1, sex === "m" ? 100 : 0, sex === "f" ? 100 : 0, sex === "h" ? 100 : 0, 0);
                } else throw new Error("no child class");
                c.MaturationRate = 1;
                c.BornTimestamp = born;
                cm.kd.addChild(c);
                added++;
            } catch (err) { dbg("could not add a child: " + err); }
        }
        try {
            var st = gameModule(31317);
            if (st && st.s && typeof st.s.track === "function") {
                st.s.track(info.carrier === "PC" ? "pregnancy/total births" : "pregnancy/total sired", added);
                st.s.track("pregnancy/total day care", added);
            }
        } catch (err) {}
        setF("TN_NIVF_KIDS", num("TN_NIVF_KIDS") + added);
        info.lastGirls = girls;
        return added;
    }
    function babyWord(n, girls) {
        if (n === 1) return girls ? "daughter" : "son";
        if (girls === n) return n === 2 ? "twin daughters" : n + " daughters";
        if (girls === 0) return n === 2 ? "twin sons" : n + " sons";
        return n === 2 ? "twins" : n + " babies";
    }

    /* ---------- Lovers' pregnancies (off-screen) ---------- */
    function lovers() { return jget("TN_NIVF_LOVERS", {}); }
    function saveLovers(o) { jset("TN_NIVF_LOVERS", o); }
    function loverConceive(key, n, info) {
        var o = lovers();
        o[key] = { s: now(), t: settings.termDays * DAY, n: n, info: info, told: 0 };
        saveLovers(o);
        dbg(key + " is carrying " + n + ".");
    }
    function loverTick() {
        var o = lovers(), changed = false, t = now();
        Object.keys(o).forEach(function (k) {
            var p = o[k];
            if (!p.told && t - p.s >= 14 * DAY) {
                p.told = 1; changed = true;
                P(function () { AddLogEvent(nameOf(k) + "’s IVF pregnancy has taken. " + (p.n > 1 ? p.n + " heartbeats" : "One heartbeat") + ", strong and steady.", "passive"); });
            }
            if (t >= p.s + p.t) {
                var added = addKids(p.n, p.info, Math.min(t, p.s + p.t));
                P(function () { AddLogEvent(nameOf(k) + " has given birth to your " + babyWord(p.n, p.info.lastGirls || 0) + " in the Tavros nursery!", "good"); });
                dbg(k + " gave birth to " + added + ".");
                delete o[k]; changed = true;
            }
        });
        if (changed) saveLovers(o);
    }

    /* ---------- Steele's pregnancy (a real game pregnancy) ---------- */
    var handler = null;
    function pcInfo() { return jget("TN_NIVF_PC", null); }
    function pcSlot() {
        return P(function () {
            for (var i = 0; i < pc.pregnancyData.length; i++) if (pc.pregnancyData[i] && pc.pregnancyData[i].pregnancyType === PTYPE) return i;
            return -1;
        }, -1);
    }
    function pcPregnant() { return pcSlot() >= 0; }
    function pcData() { var i = pcSlot(); return i < 0 ? null : pc.pregnancyData[i]; }
    function pcProgress() {
        var d = pcData(), inf = pcInfo();
        if (!d) return 0;
        var total = (inf && inf.total) || settings.termDays * DAY, left = Number(d.pregnancyIncubation);
        if (!(left >= 0)) return 1;
        return Math.max(0, Math.min(1, 1 - left / total));
    }
    function who(inf) {
        if (!inf) return "the baby";
        var other = inf.mom === "PC" ? inf.dad : inf.mom;
        var nm = other === "PC" ? "your own" : nameOf(other) + "’s";
        return nm + " " + (inf.n > 1 ? (inf.n === 2 ? "twins" : "triplets") : "child");
    }
    function pcStageEvent(st, slot) {
        var inf = pcInfo();
        var lines = [
            "",
            "Bianca’s clinic pings your Codex: your IVF pregnancy has taken. You’re carrying " + who(inf) + ".",
            "Your [pc.belly] has started to round out with " + who(inf) + ".",
            "You’re very obviously pregnant now, your belly round and heavy with " + who(inf) + ".",
            "Your belly is huge and taut. " + cap(who(inf)) + (inf && inf.n > 1 ? " are" : " is") + " due any day now."
        ];
        P(function () { AddLogEvent(parse(lines[st]), "passive"); });
        var grow = [0, 3, 10, 15, 15][st] * ((inf && inf.n) || 1);
        P(function () { pc.addPregnancyBellyMod(slot, grow, true); });
        if (st === 3) P(function () { if (pc.hasBreasts()) pc.boostLactation(10); });
    }
    function pcStages(slot) {
        var p = pcProgress(), inf = pcInfo();
        if (!inf) return;
        var at = [0, 0.08, 0.33, 0.6, 0.85], st = Number(inf.stage) || 0;
        var changed = false;
        while (st < 4 && p >= at[st + 1]) { st++; changed = true; pcStageEvent(st, slot); }
        if (changed) { inf.stage = st; jset("TN_NIVF_PC", inf); }
    }
    function pcBirth(mother, slot) {
        var d = mother.pregnancyData[slot], inf = pcInfo() || { mom: "PC", dad: "PC", carrier: "PC" };
        var n = Number(d.pregnancyQuantity) || inf.n || 1;
        inf.carrier = "PC";
        addKids(n, inf, now());
        P(function () { mother.bellyRatingMod -= d.pregnancyBellyRatingContribution; });
        P(function () { d.reset(); });
        jset("TN_NIVF_PC_LAST", { n: n, girls: inf.lastGirls || 0, mom: inf.mom, dad: inf.dad });
        jset("TN_NIVF_PC", undefined);
        var queued = P(function () {
            if (!window.EventFunctorMap || !window.EventFunctorMap.has(BIRTH_EVENT)) return false;
            var q = getEventQueue();
            if (!q.hasEvent(BIRTH_EVENT)) q.addEvent(BIRTH_EVENT);
            return true;
        }, false);
        if (!queued) P(function () { AddLogEvent("You gave birth to your " + babyWord(n, inf.lastGirls || 0) + "! The Tavros nursery has them now.", "good"); });
    }
    function birthScene() {
        clearMenu(); clearOutput();
        P(function () { showName("\nBIRTH!"); });
        P(function () { author("TN"); });
        var l = jget("TN_NIVF_PC_LAST", { n: 1, girls: 0 });
        var other = l.mom === "PC" ? l.dad : l.mom;
        var w = babyWord(l.n, l.girls);
        output(parse(para(
            "A deep, rolling ache low in your belly stops you in your tracks. Then another, closer than the last. Your water breaks a moment later, and there’s no more wondering.",
            "You get yourself somewhere safe and call the Tavros nursery’s emergency line. Their medical staff stay with you every step of the way, and the next few hours are a blur of breathing and pushing and swearing.",
            "And then you’re holding your " + w + ", pink and wrinkly and furious about the whole business. Everything is right where it should be; Dr. Rewell would be pleased with his work." + (other && other !== "PC" ? " " + nameOf(other) + " is going to be over the moon." : ""),
            "A nursery transport comes for the little" + (l.n > 1 ? " ones" : " one") + " once you’ve had a while together. They’ll be safe and looked after in the Tavros nursery until you can visit."
        )));
        addButton(0, "Next", function () { P(mainGameMenu); });
    }
    function ensureHandler() {
        var m = pm();
        if (!m) return null;
        if (m.f.PregHandlers && m.f.PregHandlers[PTYPE]) return (handler = m.f.PregHandlers[PTYPE]);
        var h = new m.k();
        h._handlesType = PTYPE;
        h._basePregnancyIncubationTime = settings.termDays * DAY;
        h._basePregnancyChance = 1;
        h._alwaysImpregnate = true;
        h._ignoreInfertility = true;
        h._allowMultiplePregnancies = true;
        h._canImpregnateButt = false;
        h._canImpregnateVagina = true;
        h._canFertilizeEggs = false;
        h._pregnancyQuantityMinimum = 1;
        h._pregnancyQuantityMaximum = 3;
        h._pregnancyChildType = GLOBAL.CHILD_TYPE_LIVE;
        h._pregnancyChildRace = GLOBAL.TYPE_HUMAN;
        h._onSuccessfulImpregnation = function (father, mother, slot, me) {
            m.k.defaultOnSuccessfulImpregnation(father, mother, slot, me);
            var d = mother.pregnancyData[slot], inf = pcInfo() || {};
            d.pregnancyQuantity = inf.n || 1;
            inf.total = Number(d.pregnancyIncubation) || settings.termDays * DAY;
            inf.stage = 0;
            jset("TN_NIVF_PC", inf);
        };
        h._onFailedImpregnation = function () {};
        h._onDurationEnd = function (mother, slot) { pcBirth(mother, slot); };
        var base = h.updatePregnancyStage;
        h.updatePregnancyStage = function (c, minutes, slot) {
            if (!modOn()) return;
            var r = base.call(this, c, minutes, slot);
            if (c === window.pc) P(function () { pcStages(slot); });
            return r;
        };
        h.pregBellyFragment = function () {
            var p = pcProgress(), w = who(pcInfo());
            if (p < 0.08) return "Your belly is a touch softer than it used to be.";
            if (p < 0.33) return "You’re pregnant with " + w + ", though it doesn’t show yet.";
            if (p < 0.6) return "Your belly has started to round out with " + w + ".";
            if (p < 0.85) return "Your belly is round and heavy with " + w + "; anyone can see you’re pregnant.";
            return "Your belly is huge and taut with " + w + ". You’re due any day now.";
        };
        m.f.insertNewHandler(h);
        P(function () { if (window.EventFunctorMap && !window.EventFunctorMap.has(BIRTH_EVENT)) window.EventFunctorMap.set(BIRTH_EVENT, birthScene); });
        dbg("pregnancy handler registered");
        return (handler = h);
    }
    // Put n embryos (or an insemination that took) into Steele with this mod's pregnancy.
    function pcImplant(n, info) {
        var h = ensureHandler();
        if (!h) return false;
        var slot = pcSlotFree();
        if (slot < 0) return false;
        h._basePregnancyIncubationTime = settings.termDays * DAY;
        info.n = n; info.carrier = "PC";
        jset("TN_NIVF_PC", info);
        var father = info.dad === "PC" || !ch(info.dad) ? pc : ch(info.dad);
        var ok = P(function () { return !!h.tryKnockUp(father, pc, slot); }, false);
        if (!ok) jset("TN_NIVF_PC", undefined);
        return ok;
    }
    function pcEnd() {
        var i = pcSlot();
        if (i < 0) return;
        P(function () { var d = pc.pregnancyData[i]; pc.bellyRatingMod -= d.pregnancyBellyRatingContribution; d.reset(); });
        jset("TN_NIVF_PC", undefined);
        dbg("Steele's IVF pregnancy ended from the settings page.");
    }
    function pcAdvance(min) {
        var d = pcData();
        if (!d) return;
        P(function () { d.pregnancyIncubation = Math.max(0, Number(d.pregnancyIncubation) - min); });
        P(function () { pcStages(pcSlot()); });
        if (Number(d.pregnancyIncubation) <= 0) P(function () { pcBirth(pc, pcSlot()); });
    }

    /* ---------- Insemination (IUI) ---------- */
    // Lovers with no pregnancy of their own in the game get the one their mods give them.
    var MOD_TYPES = { ANNO: "AusarPregnancy", DANE: "AusarPregnancy", SYRI: "AusarPregnancy" };
    function gameHandlerFor(key) {
        if (key === "PC") return null;
        var c = ch(key);
        var type = P(function () { return c.impregnationType; }, "") || MOD_TYPES[key] || "";
        if (!type) return null;
        var h = P(function () { return pm().f.findHandler(type); }, null);
        return h && P(function () { return h._pregnancyChildType === GLOBAL.CHILD_TYPE_LIVE; }, true) ? h : null;
    }
    function iuiChance(carrier, cls) {
        var bonus = (BUBBLES[cls] || [0, 0, 0])[2] / 100;
        if (carrier === "PC") {
            var fert = P(function () { return pc.fertility(); }, 0);
            if (!(fert > 0)) return 0;
            return Math.min(0.9, 0.45 + 0.1 * fert + bonus);
        }
        return Math.min(0.9, 0.6 + bonus);
    }
    // Returns "pregnant", "no" or "" (couldn't try).
    function doIUI(carrier, dadKey, cls, forceHit) {
        var chance = iuiChance(carrier, cls);
        if (chance <= 0) return "";
        var hit = forceHit === true ? true : forceHit === false ? false : Math.random() < chance;
        dbg("IUI " + carrier + " with " + dadKey + ": " + Math.round(chance * 100) + "% -> " + (hit ? "took" : "no"));
        if (!hit) return "no";
        var info = { mom: carrier, dad: dadKey, carrier: carrier, how: "iui" };
        if (carrier === "PC") {
            var h = gameHandlerFor(dadKey), slot = pcSlotFree();
            if (slot < 0) return "";
            if (h) {
                var was = h._alwaysImpregnate, ok = false;
                h._alwaysImpregnate = true;
                try { ok = !!h.tryKnockUp(ch(dadKey), pc, slot); } catch (err) { ok = false; } finally { h._alwaysImpregnate = was; }
                if (ok) return "pregnant";
            }
            return pcImplant(1, info) ? "pregnant" : "";
        }
        loverConceive(carrier, rnd(100) < 15 ? 2 : 1, info);
        return "pregnant";
    }

    /* ---------- Briget: the Upgrades button (called by the .mod) ---------- */
    function brigetHeader() { P(function () { showBust("BRIGET"); }); P(function () { showName("\nBRIGET"); }); P(function () { author("TN"); }); }
    window.tnNurseryIVFBriget = function (slot) {
        if (!on()) return;
        P(function () { addButton(slot, "Upgrades", upgrades, "Upgrades", "Ask Briget about the empty Bio-Sciences floor: a sperm and egg freezer, and an insemination suite."); });
    };
    function upgrades() {
        clearOutput(); clearMenu(); brigetHeader();
        var hasKey = P(function () { return pc.hasKeyItem(KEY_ITEM); }, false);
        output(parse(para(
            "You ask Briget about the Bio-Sciences floor. The honey-skinned android folds her hands. " + say("Ah. The second floor was always meant to have a reproductive laboratory, [pc.name]. Your father had it drawn into the plans, but he never got around to equipping it."),
            say("A cryogenic storage freezer would let you keep samples here safely: your own seed, your partners’, eggs from Dr. Ketria’s clinic. That would be " + money(FREEZER_COST) + ". Once it’s in, I can fit out an insemination suite for " + money(IUI_COST) + ", and my staff can take care of the rest."),
            hasFreezer() ? "<b>Freezers installed:</b> " + freezers() + " (" + stored().length + " of " + spaces() + " spaces used). <b>Insemination suite:</b> " + (hasIUI() ? "Installed." : "Not yet.") : ""
        )));
        clearMenu();
        if (freezers() >= 2 || num("TN_NIVF_BOUGHT")) addDisabledButton(0, "Buy Freezer", "Buy Freezer", "You already bought one.");
        else if (credits() < FREEZER_COST) addDisabledButton(0, "Buy Freezer", "Buy Freezer", "You can’t afford " + money(FREEZER_COST) + ".");
        else addButton(0, "Buy Freezer", buyFreezer, "Buy Freezer", "Pay " + money(FREEZER_COST) + " for a storage freezer.");
        if (hasKey) addButton(1, "Fit Yours", fitFreezer, "Fit Yours", "Hand over the cordless freezer you found on Tarkus. Briget has a spare power cord.");
        if (!hasFreezer()) addDisabledButton(2, "IUI Suite", "IUI Suite", "You need a freezer first.");
        else if (hasIUI()) addDisabledButton(2, "IUI Suite", "IUI Suite", "Already installed.");
        else if (credits() < IUI_COST) addDisabledButton(2, "IUI Suite", "IUI Suite", "You can’t afford " + money(IUI_COST) + ".");
        else addButton(2, "IUI Suite", buyIUI, "IUI Suite", "Pay " + money(IUI_COST) + " for an insemination suite.");
        addButton(14, "Back", function () { P(function () { nurseryBrigetMenu(); }); });
    }
    function firstFreezer() {
        return hasFreezer() ? "" : say("You’ll find the Bio-Sciences door unlocked from now on, just south of the upstairs corridor.");
    }
    function buyFreezer() {
        clearOutput(); brigetHeader();
        pay(FREEZER_COST);
        var first = firstFreezer();
        setF("TN_NIVF_BOUGHT", 1);
        setF("TN_NIVF_FREEZERS", freezers() + 1);
        output(parse(para("You transfer the credits. Briget nods once, and within the hour a pair of delivery drones are easing a humming, frost-rimed cabinet into the Bio-Sciences room.", say("Installed and cooling. Everything stored in it will keep indefinitely.") + " " + first)));
        P(function () { processTime(60); });
        next(upgrades);
    }
    function fitFreezer() {
        clearOutput(); brigetHeader();
        var first = firstFreezer();
        P(function () { pc.removeKeyItem(KEY_ITEM); });
        setF("TN_NIVF_FITTED", 1);
        setF("TN_NIVF_FREEZERS", freezers() + 1);
        output(parse(para(
            "You haul out the battered freezer you dug up on Tarkus. Briget looks it over with polite, android curiosity, running a finger along the scuffed seals.",
            say("A Steele Tech cryo unit. Old stock, but well built.") + " She opens a drawer and comes out with a coil of thick cable. " + say("And it’s missing nothing but its power cord, which I happen to have. I’ll have it wired in and running by this afternoon, free of charge."),
            first
        )));
        P(function () { processTime(30); });
        next(upgrades);
    }
    function buyIUI() {
        clearOutput(); brigetHeader();
        pay(IUI_COST);
        setF("TN_NIVF_IUI", 1);
        output(parse(para(
            "You pay for the suite. Over the next few hours technicians come and go from the Bio-Sciences floor, and by evening there’s a softly lit treatment room beside the freezer: a padded exam chair with stirrups, a sterile cabinet and a warming tray for samples.",
            say("Whenever you or one of your partners is ready, my staff will handle it,") + " Briget says. " + say("Discreetly, of course.")
        )));
        P(function () { processTime(120); });
        next(upgrades);
    }

    /* ---------- Bio-Sciences room ---------- */
    function bioRoom() {
        if (!on() || !hasFreezer()) { output("The Bio-Sciences floor sits dark and unused."); return false; }
        output(parse((num("TN_NIVF_BIO_MET") ? "" : "The Bio-Sciences floor is finally in use. ") + "A tall cryogenic freezer hums against the far wall, frost feathering its window and a status screen glowing beside it: " + stored().length + " of " + spaces() + " spaces in use." + (hasIUI() ? " Through an open door beside it is the insemination suite, its padded chair waiting under soft lights, and a nurse at the desk ready to help." : "")));
        setF("TN_NIVF_BIO_MET", 1);
        addButton(0, "Freezer", freezerMenu, "Freezer", "Store or take out cum bubbles, and see the eggs on ice.");
        if (hasIUI()) addButton(1, "IUI", iuiStart, "IUI", "Have the nurse inseminate you or one of your lovers.");
        return false;
    }
    function bioBack() { P(function () { mainGameMenu(); }); }
    function freezerMenu() {
        clearOutput(); clearMenu();
        P(function () { showName("CRYO\nFREEZER"); });
        var a = stored();
        output(parse("The freezer’s screen lists " + (a.length ? "what you’ve stored:\n\n" + a.map(function (e) { return "• " + entryLabel(e); }).join("\n") : "nothing yet.") + "\n\n" + freeSpaces() + " spaces free."));
        var bub = invBubbles();
        if (!bub.length) addDisabledButton(0, "Store", "Store", "You aren’t carrying any cum bubbles.");
        else if (freeSpaces() <= 0) addDisabledButton(0, "Store", "Store", "The freezer is full.");
        else addButton(0, "Store", storeMenu, "Store", "Put a stack of cum bubbles on ice.");
        var outs = a.filter(function (e) { return e.t === "b"; });
        if (!outs.length) addDisabledButton(1, "Take Out", "Take Out", "No bubbles stored.");
        else addButton(1, "Take Out", takeMenu, "Take Out", "Take a stack of bubbles back out.");
        if (a.some(function (e) { return e.t === "e"; })) addButton(2, "Discard Eggs", discardMenu, "Discard Eggs", "Thaw and dispose of a batch of eggs you don’t need.");
        addButton(14, "Back", bioBack);
    }
    function storeMenu() {
        clearOutput(); output("Which bubbles go in?");
        listMenu(invBubbles(), bubbleLabel, function (it) {
            clearOutput();
            var lab = bubbleLabel(it);
            output(storeBubble(it) ? "You slot the " + lab.toLowerCase() + " into a rack. The door seals with a hiss of cold air." : "It won’t fit.");
            next(freezerMenu);
        }, freezerMenu);
    }
    function takeMenu() {
        clearOutput(); output("Which stack do you take out?");
        var a = stored(), items = [];
        a.forEach(function (e, i) { if (e.t === "b") items.push(i); });
        listMenu(items, function (i) { return entryLabel(a[i]); }, function (i) {
            var it = thawBubble(a[i]);
            clearOutput();
            if (!it) { output("Something’s wrong with that rack; the freezer won’t release it."); next(freezerMenu); return; }
            removeEntry(i);
            output("You pull the " + entryLabel(a[i]).toLowerCase() + " out of the cold. Still perfectly potent.\n\n");
            P(function () { quickLoot(it); }, null);
        }, freezerMenu);
    }
    function discardMenu() {
        clearOutput(); output("Which batch of eggs do you discard?");
        var a = stored(), items = [];
        a.forEach(function (e, i) { if (e.t === "e") items.push(i); });
        listMenu(items, function (i) { return entryLabel(a[i]); }, function (i) {
            clearOutput(); output("Are you sure? Thawed eggs can’t be frozen again.");
            clearMenu();
            addButton(0, "Discard", function () { removeEntry(i); clearOutput(); output("The nurse takes the batch away."); next(freezerMenu); });
            addButton(14, "Back", freezerMenu);
        }, freezerMenu);
    }
    // IUI flow
    var iui = {};
    function iuiStart() {
        iui = {};
        clearOutput(); clearMenu();
        P(function () { showName("IUI\nSUITE"); });
        output(parse("The nurse looks up from her desk with a warm smile. " + say("Insemination? Of course. Which sample, and who’s it for?")));
        var srcs = [];
        stored().forEach(function (e, i) { if (e.t === "b") srcs.push({ frz: i, e: e }); });
        invBubbles().forEach(function (it) { srcs.push({ inv: it }); });
        if (!srcs.length) { output("\n\nYou don’t have any samples, here or in the freezer."); addButton(14, "Back", bioBack); return; }
        listMenu(srcs, function (s) { return s.inv ? bubbleLabel(s.inv) : entryLabel(s.e) + " (frozen)"; }, function (s) { iui.src = s; iuiCarrier(); }, bioBack);
    }
    function srcOwner(s) { return s.inv ? (s.inv.fluidOwner || "") : s.e.owner; }
    function srcCls(s) { return s.inv ? s.inv.getClassName() : s.e.cls; }
    function iuiCarrier() {
        clearOutput(); output("Who is it for?");
        var opts = [];
        var dad = ownerKey(srcOwner(iui.src));
        if (dad !== "PC") opts.push("PC");
        freeLoverWombs().forEach(function (k) { if (k !== dad && dad === "PC") opts.push(k); });
        if (!opts.length) { output("\n\nNobody can carry this one: you can only carry a lover’s sample yourself, and a lover can only carry yours."); next(iuiStart); return; }
        clearMenu();
        opts.forEach(function (k, i) {
            if (i > 12) return;
            if (k === "PC") {
                var reason = !P(function () { return pc.hasVagina(); }, false) ? "You need a pussy for this." : pcSlotFree() < 0 ? "You’re already pregnant." : iuiChance("PC", srcCls(iui.src)) <= 0 ? "You’re infertile right now: birth control, Sterilex or the like." : "";
                if (reason) addDisabledButton(i, "You", "You", reason);
                else addButton(i, "You", function () { iui.carrier = "PC"; iuiConfirm(); }, "You", Math.round(iuiChance("PC", srcCls(iui.src)) * 100) + "% chance.");
            } else addButton(i, nameOf(k), function () { iui.carrier = k; iuiConfirm(); }, nameOf(k), Math.round(iuiChance(k, srcCls(iui.src)) * 100) + "% chance.");
        });
        addButton(14, "Back", iuiStart);
    }
    function iuiConfirm() {
        clearOutput(); clearMenu();
        var dad = ownerKey(srcOwner(iui.src));
        output(parse("The nurse checks the sample’s label. " + (iui.carrier === "PC" ? "You" : nameOf(iui.carrier)) + ", with " + (dad === "PC" ? "your own seed" : ownerLabel(srcOwner(iui.src)) + "’s seed") + ". " + say("About a " + Math.round(iuiChance(iui.carrier, srcCls(iui.src)) * 100) + " percent chance it takes. Shall we?")));
        addButton(0, "Go Ahead", iuiDo);
        addButton(14, "Back", iuiStart);
    }
    function iuiDo() {
        clearOutput(); clearMenu();
        var s = iui.src, owner = srcOwner(s), cls = srcCls(s), dad = ownerKey(owner);
        // Use up one bubble.
        if (s.inv) P(function () { if (s.inv.quantity > 1) s.inv.quantity -= 1; else pc.inventory.removeItemByRef(s.inv); });
        else {
            var a = stored(), e = a[s.frz];
            if (e && e.n > 1) { e.n -= 1; P(function () { e.so.quantity = e.n; }); saveStore(a); } else removeEntry(s.frz);
        }
        var r = doIUI(iui.carrier, dad, cls, window.__tnNIVFForce);
        var c = iui.carrier;
        if (c === "PC") output(parse(para(
            "The nurse thaws the sample in her hands while you settle into the padded chair, [pc.feet] up in the stirrups. Everything is warm and quick and businesslike: a gentle speculum, a thin, flexible catheter, a moment of strange fullness deep inside, and then it’s over.",
            say("Stay lying back for fifteen minutes or so,") + " she says, dimming the lights and leaving you to it.",
            r === "pregnant" ? "It feels like it took. You’ll know for sure soon enough." : "Nothing to do now but wait and see."
        )));
        else output(parse(para(
            "You bring " + nameOf(c) + " down to the suite. The nurse settles " + nameOf(c) + " into the chair, thaws your sample and gets to work, quick and kind and businesslike, while you hold a hand and keep things light.",
            r === "pregnant" ? "A couple of weeks later, the nursery sends word: it took." : "A couple of weeks later, the nursery sends word: it didn’t take this time."
        )));
        P(function () { processTime(30); });
        next(bioBack);
    }

    /* ---------- Tarkus: the freezer under the dead roots ---------- */
    function gladeExtra() {
        if (!on() || num("TN_NIVF_FOUND")) return;
        output("\n\nOff to one side, a heap of dead roots and brittle branches has piled up against a tree. Something square and pale pokes out from underneath, too regular to be stone.");
        addButton(0, "Dead Roots", digFreezer, "Dead Roots", "Dig out whatever’s under the dead roots and branches.");
    }
    function digFreezer() {
        clearOutput(); clearMenu();
        setF("TN_NIVF_FOUND", 1);
        P(function () { pc.createKeyItem(KEY_ITEM, 0, 0, 0, 0, "An old Steele Tech cryogenic storage freezer you dug out from under dead roots on Tarkus. It works, but its power cord is missing. Briget at the Tavros nursery could fit it."); });
        output(parse(para(
            "You haul the dead branches aside one armful at a time and kick away the brittle roots. Underneath is a waist-high cabinet in scuffed white plastic, a faded Steele Tech logo on its door. A cryogenic storage freezer, of all things, probably fallen off some salvage hauler.",
            "The seals look good and the compressor turns when you tap it, but there’s an empty socket where its power cord should be. It’s light enough to carry. Briget at the Tavros nursery might know what to do with it.",
            "<b>You got the Cordless Freezer.</b> (Key item)"
        )));
        P(function () { processTime(15); });
        next();
    }

    /* ---------- Bianca's clinic ---------- */
    var clinicBack = null;
    var sess = {};
    function bStart() { clearOutput(); clearMenu(); P(function () { showBianca("CLOTHED"); }); P(function () { author("TN"); }); }
    function backToBianca() {
        clearOutput(); clearMenu(); P(function () { showBianca("CLOTHED"); });
        output(parse("Bianca tucks her stylus behind one ear. " + say("Anything else, [pc.name]?")));
        var menu = P(function () { return window.tnBiancaClinic.menu; }, null);
        if (typeof menu === "function" && P(function () { menu(); return true; }, false)) return;
        clearMenu();
        if (typeof clinicBack === "function") clinicBack(); else addButton(0, "Next", function () { P(mainGameMenu); });
    }
    function fertilityButton(slot, back) {
        if (!on()) return;
        clinicBack = back;
        P(function () { addButton(slot, "Fertility", fertilityMenu, "Fertility", "Bianca is a reproductive doctor too: egg harvests, embryos, samples, and gene tailoring with Dr. Rewell."); });
    }
    function hookBianca() {
        var cur = window.tnBiancaDinnerButton;
        if (typeof cur !== "function") {
            if (!window.__tnNIVFDinnerStub) {
                window.__tnNIVFDinnerStub = true;
                window.tnBiancaDinnerButton = function (slot, back) { fertilityButton(slot + 1, back); };
                window.tnBiancaDinnerButton[MARK] = true;
            }
            return;
        }
        if (cur[MARK]) return;
        var orig = cur;
        var w = function (slot, back) {
            var r;
            try { r = orig.apply(this, arguments); } catch (e) {}
            fertilityButton((Number(slot) || 4) + 1, back);
            return r;
        };
        w[MARK] = true;
        w.__tnOriginal = orig;
        window.tnBiancaDinnerButton = w;
    }
    function prevf() { return jget("TN_NIVF_PREVF", null); }
    function fresh() { return jget("TN_NIVF_FRESH", null); }
    function fertilityMenu() {
        bStart();
        if (!num("TN_NIVF_RX_MET")) {
            setF("TN_NIVF_RX_MET", 1);
            output(parse(para(
                "You ask Bianca whether the clinic does fertility work. Her ears perk up. " + say("It does now. I spent two years in a reproductive medicine rotation before the frontier got its hooks in me, and Dr. Rewell is the best geneticist in the sector, retired or not."),
                say("Our egg harvest is a fast one. Two pills: <b>PreVF</b> ripens a whole batch of eggs in about two hours, and <b>ExtraVF</b> releases them and numbs everything so the extraction doesn’t hurt. Then we fertilize them with whatever sample you like, and transfer the embryos into whoever is carrying."),
                say("And if you want,") + " she adds, a little softer, " + say("Charles can do for your children what he did for you, with your father. Choose a few things. Make sure they start out healthy. So it was done to you, so you can do unto others.")
            )));
        } else output(parse("Bianca pulls up the clinic’s fertility schedule on her tablet. " + say("What can I do for you?")));
        var pv = prevf(), fr = fresh();
        output(parse(statusLines()));
        clearMenu();
        if (pv) {
            var ready = now() - pv.ts >= 120;
            if (ready) addButton(0, "ExtraVF", extraVF, "ExtraVF", "The eggs are ripe. Take ExtraVF and have them extracted.");
            else addDisabledButton(0, "ExtraVF", "ExtraVF", "PreVF needs about " + Math.max(1, 120 - (now() - pv.ts)) + " more minutes.");
            if (!ready) addButton(1, "Wait", function () { P(function () { processTime(Math.max(1, 120 - (now() - pv.ts))); }); extraVF(); }, "Wait", "Wait in the clinic until the eggs are ripe.");
        } else {
            var who = harvestable();
            if (!who.length) addDisabledButton(0, "Egg Harvest", "Egg Harvest", "Neither you nor any lover aboard your ship has a womb.");
            else if (credits() < IVF_COST) addDisabledButton(0, "Egg Harvest", "Egg Harvest", "You can’t afford " + money(IVF_COST) + ".");
            else addButton(0, "Egg Harvest", harvestPick, "Egg Harvest", money(IVF_COST) + ": PreVF, two hours, then ExtraVF and extraction.");
        }
        addButton(2, "Embryos", embryoStart, "Embryos", "Fertilize eggs and transfer the embryos. " + money(TRANSFER_COST) + ", plus " + money(TAILOR_COST) + " for gene tailoring.");
        addButton(3, "Samples", sampleMenu, "Samples", "Have Bianca collect a cum bubble from you or a lover.");
        addButton(4, "Pregnancies", pregList, "Pregnancies", "Who is carrying what.");
        addButton(14, "Back", backToBianca);
    }
    function statusLines() {
        var L = [], pv = prevf(), fr = fresh();
        if (pv) L.push("<b>PreVF:</b> " + nameOf(pv.who) + " took it " + (now() - pv.ts) + " minutes ago" + (now() - pv.ts >= 120 ? "; the eggs are ready." : "."));
        if (fr) L.push("<b>Fresh eggs:</b> " + fr.n + " of " + (fr.who === "PC" ? "yours" : nameOf(fr.who) + "’s") + ", waiting in the lab (until the clinic closes today).");
        return L.length ? "\n\n" + L.join("\n") : "";
    }
    function harvestable() {
        var a = [];
        if (P(function () { return pc.hasVagina(); }, false)) a.push("PC");
        return a.concat(wombLovers());
    }
    function harvestPick() {
        bStart();
        output(parse("Bianca taps her tablet. " + say("Whose eggs are we harvesting?")));
        listMenu(harvestable(), function (k) { return k === "PC" ? "You" : nameOf(k); }, harvestGo, fertilityMenu);
    }
    function harvestGo(k) {
        bStart();
        pay(IVF_COST);
        jset("TN_NIVF_PREVF", { who: k, ts: now() });
        output(parse(para(
            k === "PC"
                ? "Bianca hands you a small paper cup with a single blue pill in it and a glass of water. " + say("PreVF. It tells your ovaries to ripen a whole batch at once instead of one a month. You’ll feel a little warm and full, maybe crampy. That’s normal.")
                : "You fetch " + nameOf(k) + " from the ship. Bianca explains everything twice, kindly, and hands over a paper cup with a single blue pill in it. " + say("PreVF. A little warmth and fullness, maybe some cramps. That’s normal."),
            "The pill goes down easily. Within a few minutes a slow heat blooms low in " + (k === "PC" ? "your" : "the") + " belly, like the start of a heat.",
            say("Two hours,") + " Bianca says. " + say("Stay in the waiting room if you like, or come back later today. Don’t leave it more than a day, though, or the eggs will settle back.")
        )));
        P(function () { processTime(5); });
        clearMenu();
        addButton(0, "Wait", function () { P(function () { processTime(115); }); extraVF(); }, "Wait", "Wait in the clinic for two hours.");
        addButton(1, "Come Back", backToBianca, "Come Back", "Do something else and come back in two hours.");
    }
    function extraVF() {
        bStart();
        var pv = prevf();
        if (!pv) { fertilityMenu(); return; }
        var n = 6 + rnd(7);
        jset("TN_NIVF_PREVF", undefined);
        jset("TN_NIVF_FRESH", { who: pv.who, n: n, day: P(function () { return days; }, 0) });
        var you = pv.who === "PC";
        output(parse(para(
            (you ? "The warmth in your belly has become a heavy, swollen ache by the time" : nameOf(pv.who) + " is fidgeting and flushed by the time") + " Bianca calls " + (you ? "you" : "you both") + " back. She hands over a second pill, pale gold this time. " + say("ExtraVF. It lets the eggs go, and it numbs everything from the waist down. Give it five minutes."),
            "It works fast. The ache melts into a comfortable, tingling nothing. " + (you ? "You" : nameOf(pv.who)) + " settle" + (you ? "" : "s") + " onto the exam table; Bianca dims the lights, warms her hands and talks the whole way through: a thin, guided needle, an ultrasound screen, and a little tray of glass dishes filling up one by one.",
            say(n + " eggs,") + " she says at last, peeling off her gloves with a pleased flick of her ears. " + say("Beautiful ones. Now, what would you like to do with them?")
        )));
        P(function () { processTime(30); });
        clearMenu();
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "Freeze Them", function () {
            var fr = fresh(); storeEggs(fr.who, fr.n); jset("TN_NIVF_FRESH", undefined);
            bStart(); output(parse("Bianca seals the dishes into a cryo carrier. " + say("I’ll send them over to the nursery freezer this afternoon.")));
            next(fertilityMenu);
        }, "Freeze Them", "Send them to the Tavros nursery freezer.");
        else addDisabledButton(0, "Freeze Them", "Freeze Them", hasFreezer() ? "The nursery freezer is full." : "The Tavros nursery has no freezer yet. Briget can install one.");
        addButton(1, "Embryos", embryoStart, "Embryos", "Fertilize them now.");
        addButton(14, "Back", fertilityMenu);
    }
    function freshOK() { var fr = fresh(); return fr && fr.day === P(function () { return days; }, 0) ? fr : null; }

    // Samples
    function sampleMenu() {
        bStart();
        output(parse("Bianca holds up an empty bubble, the kind Bubble Buddies make. " + say("Whose sample? I’ll take care of it privately.")));
        var a = [];
        if (P(function () { return pc.hasCock(); }, false)) a.push("PC");
        a = a.concat(cockLovers());
        if (!a.length) { output("\n\nNobody here has a cock to give a sample with."); next(fertilityMenu); return; }
        listMenu(a, function (k) { return k === "PC" ? "You" : nameOf(k); }, sampleGo, fertilityMenu);
    }
    function sampleGo(k) {
        bStart();
        var it = makeBubble("LargeCumBubble", k);
        if (!it) { output("Something goes wrong with the bubble; Bianca frowns at it and apologises."); next(fertilityMenu); return; }
        output(parse(k === "PC"
            ? "Bianca shows you to a private room with a reclining chair and a dimmer switch, and leaves you to it. A little while later you hand her a warm, sealed bubble. She labels it neatly with your name."
            : "You bring " + nameOf(k) + " from the ship. Bianca shows " + nameOf(k) + " to a private room, and you go along to help. A little while later you come back out with a warm, sealed bubble, and Bianca labels it with " + nameOf(k) + "’s name."));
        P(function () { processTime(20); });
        clearMenu();
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "To Freezer", function () {
            P(function () { pc.inventory.insertItem(it); });
            storeBubble(it);
            bStart(); output(parse("Bianca drops it into a cryo carrier for the nursery. " + say("It’ll be in the freezer this afternoon.")));
            next(fertilityMenu);
        }, "To Freezer", "Send it to the nursery freezer.");
        addButton(1, "Keep It", function () { clearOutput(); P(function () { quickLoot(it); }); }, "Keep It", "Take the bubble with you.");
    }

    // Embryos
    function embryoStart() {
        sess = { tailor: null };
        bStart();
        output(parse("Bianca pulls up the lab’s inventory. " + say("First, the eggs.")));
        var opts = [];
        var fr = freshOK();
        if (fr) opts.push({ fresh: true, who: fr.who, n: fr.n });
        stored().forEach(function (e, i) { if (e.t === "e") opts.push({ frz: i, who: e.who, n: e.n }); });
        if (!opts.length) { output("\n\n" + say("We don’t have any eggs on hand. We’ll need to do a harvest first.")); next(fertilityMenu); return; }
        listMenu(opts, function (o) { return (o.who === "PC" ? "Your eggs" : nameOf(o.who) + "’s eggs") + (o.fresh ? " (fresh)" : " (frozen)"); }, function (o) { sess.eggs = o; embryoSeed(); }, fertilityMenu);
    }
    function embryoSeed() {
        bStart();
        output(parse(say("And the seed?") + (sess.eggs.who !== "PC" ? " " + say("Since they’re " + nameOf(sess.eggs.who) + "’s eggs, it’ll need to be yours.") : "")));
        var srcs = [];
        invBubbles().forEach(function (it) { srcs.push({ inv: it }); });
        stored().forEach(function (e, i) { if (e.t === "b") srcs.push({ frz: i, e: e }); });
        srcs = srcs.filter(function (s) { return sess.eggs.who === "PC" || ownerKey(srcOwner(s)) === "PC"; });
        if (!srcs.length) { output("\n\n" + say("You’ll need a sample first. I can collect one, or bring a bubble.")); next(fertilityMenu); return; }
        listMenu(srcs, function (s) { return s.inv ? bubbleLabel(s.inv) : entryLabel(s.e) + " (frozen)"; }, function (s) { sess.seed = s; sess.dad = ownerKey(srcOwner(s)); embryoCarrier(); }, embryoStart);
    }
    function embryoCarrier() {
        bStart();
        output(parse(say("Who’s carrying?")));
        clearMenu();
        var opts = [];
        if (P(function () { return pc.hasVagina(); }, false)) opts.push("PC");
        freeLoverWombs().forEach(function (k) { opts.push(k); });
        if (!opts.length) { output("\n\nNobody has a free womb right now."); next(fertilityMenu); return; }
        opts.forEach(function (k, i) {
            if (i > 12) return;
            if (k === "PC" && pcSlotFree() < 0) addDisabledButton(i, "You", "You", "You’re already pregnant.");
            else addButton(i, k === "PC" ? "You" : nameOf(k), function () { sess.carrier = k; embryoCount(); });
        });
        addButton(14, "Back", embryoSeed);
    }
    function embryoCount() {
        bStart();
        output(parse(say("How many embryos should I transfer? One is the safe choice, but I can do up to three.")));
        clearMenu();
        [1, 2, 3].forEach(function (n, i) { addButton(i, n === 1 ? "One" : n === 2 ? "Two" : "Three", function () { sess.n = Math.min(n, sess.eggs.n); embryoReview(); }); });
        addButton(14, "Back", embryoCarrier);
    }
    function tailorText(t) {
        if (!t) return "None (nature decides).";
        var sex = { natural: "nature decides", girls: "all girls", boys: "all boys", herms: "all intersex", mixed: "half and half" }[t.sex || "natural"];
        var race = { mother: "mother’s side", father: "father’s side", mix: "a mix of both" }[t.race || "mix"];
        return "Sex: " + sex + ". Race: " + race + ". Eyes: " + (t.eyes || "either parent’s") + ". Hair: " + (t.hair || "either parent’s") + ". Skin: " + (t.skin || "either parent’s") + ".";
    }
    function cost() { return TRANSFER_COST + (sess.tailor ? TAILOR_COST : 0); }
    function embryoReview() {
        bStart();
        var mom = sess.eggs.who, dad = sess.dad;
        output(parse(para(
            "Bianca reads it back to you:",
            "<b>Eggs:</b> " + (mom === "PC" ? "yours" : nameOf(mom) + "’s") + ". <b>Seed:</b> " + (dad === "PC" ? "yours" : ownerLabel(srcOwner(sess.seed)) + "’s") + ". <b>Carrier:</b> " + (sess.carrier === "PC" ? "you" : nameOf(sess.carrier)) + ". <b>Embryos:</b> " + sess.n + ".",
            "<b>Gene tailoring:</b> " + tailorText(sess.tailor),
            "<b>Cost:</b> " + money(cost()) + "."
        )));
        clearMenu();
        if (credits() < cost()) addDisabledButton(0, "Transfer", "Transfer", "You can’t afford " + money(cost()) + ".");
        else addButton(0, "Transfer", embryoDo, "Transfer", "Fertilize the eggs and transfer the embryos.");
        addButton(1, sess.tailor ? "Tailoring" : "Gene Tailor", tailorMenu, "Gene Tailoring", "Have Dr. Rewell tailor the embryos, the way he did for you. " + money(TAILOR_COST) + ".");
        if (sess.tailor) addButton(2, "No Tailoring", function () { sess.tailor = null; embryoReview(); });
        addButton(14, "Cancel", fertilityMenu);
    }
    function rewellHeader() { clearOutput(); clearMenu(); P(function () { clearBust(); }); P(function () { showName("DR.\nREWELL"); }); P(function () { author("TN"); }); }
    function tailorMenu() {
        if (!sess.tailor) sess.tailor = { sex: "natural", race: "mix" };
        rewellHeader();
        if (!sess.tailorMet) {
            sess.tailorMet = true;
            output(parse(para(
                "Bianca knocks on the door down the hall, and Dr. Rewell comes in drying his hands, the same tall, stooped old man who once sat beside your father and drew you up out of a list of possibilities.",
                say("Ah, [pc.name]. Your turn to sit in Victor’s chair.") + " He smiles at some memory. " + say("He agonised over every line, you know. Your eyes took him a week. Let’s see what you’d like for yours.")
            )));
        }
        output(parse("\n\n" + tailorText(sess.tailor) + "\n\n" + say("Every embryo is screened and cleaned up as a matter of course. The rest is your choice.")));
        clearMenu();
        addButton(0, "Sex", function () { optMenu("Sex", [["Nature", "natural"], ["All Girls", "girls"], ["All Boys", "boys"], ["Intersex", "herms"], ["Half & Half", "mixed"]], "sex"); });
        addButton(1, "Race", function () { optMenu("Race", [["Mother’s", "mother"], ["Father’s", "father"], ["A Mix", "mix"]], "race"); });
        addButton(2, "Eyes", function () { colorMenu("Eyes", EYES, "eyes", "eyeColor"); });
        addButton(3, "Hair", function () { colorMenu("Hair", HAIR, "hair", "hairColor"); });
        addButton(4, "Skin", function () { colorMenu("Skin", SKIN, "skin", "skinTone"); });
        addButton(14, "Done", embryoReview);
    }
    function optMenu(title, opts, key) {
        rewellHeader(); output(parse(say(title + "?")));
        clearMenu();
        opts.forEach(function (o, i) { addButton(i, o[0], function () { sess.tailor[key] = o[1]; tailorMenu(); }); });
        addButton(14, "Back", tailorMenu);
    }
    function colorMenu(title, list, key, prop) {
        rewellHeader(); output(parse(say(title + "? I can take after either parent, or anything on this list.")));
        clearMenu();
        var cols = [];
        [sess.eggs.who, sess.dad].forEach(function (k) { var c = ch(k), v = P(function () { return c[prop]; }, ""); if (okColor(v) && cols.indexOf(v) < 0) cols.push(v); });
        list.forEach(function (v) { if (cols.indexOf(v) < 0) cols.push(v); });
        addButton(0, "Either", function () { delete sess.tailor[key]; tailorMenu(); }, "Either", "Leave it to the parents’ genes.");
        cols.slice(0, 13).forEach(function (v, i) { addButton(i + 1, cap(v), function () { sess.tailor[key] = v; tailorMenu(); }); });
        addButton(14, "Back", tailorMenu);
    }
    function embryoDo() {
        bStart();
        var mom = sess.eggs.who, dad = sess.dad;
        var info = { mom: mom, dad: dad, carrier: sess.carrier, tailor: sess.tailor, how: "ivf" };
        // Use up the eggs and the seed.
        if (sess.eggs.fresh) jset("TN_NIVF_FRESH", undefined);
        else {
            var a = stored(), e = a[sess.eggs.frz];
            if (e) { e.n -= sess.n; if (e.n <= 0) a.splice(sess.eggs.frz, 1); saveStore(a); }
        }
        var s = sess.seed;
        if (s.inv) P(function () { if (s.inv.quantity > 1) s.inv.quantity -= 1; else pc.inventory.removeItemByRef(s.inv); });
        else {
            var b = stored(), idx = -1;
            for (var i = 0; i < b.length; i++) if (b[i].t === "b" && b[i].ts === s.e.ts && b[i].owner === s.e.owner && b[i].cls === s.e.cls) { idx = i; break; }
            if (idx >= 0) { if (b[idx].n > 1) { b[idx].n -= 1; P(function () { b[idx].so.quantity = b[idx].n; }); } else b.splice(idx, 1); saveStore(b); }
        }
        pay(cost());
        var ok;
        if (sess.carrier === "PC") ok = pcImplant(sess.n, info);
        else { loverConceive(sess.carrier, sess.n, info); ok = true; }
        var you = sess.carrier === "PC";
        output(parse(para(
            sess.tailor ? "Dr. Rewell works at the lab bench for the better part of an hour, humming to himself over the gene sequencer, before he hands a warm little carrier across to Bianca. " + say("There. Every one of them exactly as you asked.") : "Bianca disappears into the lab for an hour, then comes back with a warm little carrier and a satisfied flick of her ears.",
            (you ? "You" : nameOf(sess.carrier)) + " lie" + (you ? "" : "s") + " back on the exam table. The transfer itself takes less than five minutes: a thin, soft catheter, a little pressure, and Bianca’s voice the whole way through.",
            ok ? say("That’s it. " + (sess.n > 1 ? "They’re" : "It’s") + " in. The clinic’s implantation rate is very good; I’d be surprised if " + (sess.n > 1 ? "they don’t" : "it doesn’t") + " take.") + " She squeezes " + (you ? "your" : nameOf(sess.carrier) + "’s") + " hand. " + say("Congratulations, [pc.name].") : "Something goes wrong; Bianca frowns at the monitor and apologises. " + say("It didn’t take. Let’s try again another day.")
        )));
        if (!ok) P(function () { pc.credits += cost(); });
        P(function () { processTime(90); });
        next(fertilityMenu);
    }
    function pregList() {
        bStart();
        var L = [];
        if (pcPregnant()) L.push("<b>You:</b> " + who(pcInfo()) + ", " + Math.round(pcProgress() * 100) + "% of the way.");
        var o = lovers();
        Object.keys(o).forEach(function (k) {
            var p = o[k], d = Math.floor((now() - p.s) / DAY) + 1;
            L.push("<b>" + nameOf(k) + ":</b> " + (p.n > 1 ? p.n + " babies" : "one baby") + ", day " + d + " of " + Math.round(p.t / DAY) + ".");
        });
        L.push("<b>Born through the clinic and nursery so far:</b> " + num("TN_NIVF_KIDS"));
        output(parse(say("Here’s everyone,") + " Bianca says, turning the tablet so you can see.\n\n" + L.join("\n")));
        next(fertilityMenu);
    }

    /* ---------- Rooms ---------- */
    function room(fq) { return P(function () { var r = findRoomByName(fq); return r && r.index && fq.slice(-r.index.length) === r.index ? r : null; }, null); }
    function hookRooms() {
        var cor = room(ROOM_CORRIDOR);
        if (cor && !cor[MARK]) {
            var lock = cor.southLockedCondition;
            cor.southLockedCondition = function () { if (on() && hasFreezer()) return false; return typeof lock === "function" ? lock.apply(this, arguments) : true; };
            cor[MARK] = true;
        }
        var bio = room(ROOM_BIO);
        if (bio && !bio[MARK]) {
            var bo = bio.runOnEnter;
            bio.runOnEnter = function () { if (on() && hasFreezer()) return bioRoom(); return typeof bo === "function" ? bo.apply(this, arguments) : false; };
            bio[MARK] = true;
        }
        var glade = room(ROOM_GLADE);
        if (glade && !glade[MARK]) {
            var go = glade.runOnEnter;
            glade.runOnEnter = function () {
                var r = typeof go === "function" ? go.apply(this, arguments) : false;
                if (!r) P(gladeExtra);
                return r;
            };
            glade[MARK] = true;
        }
        return !!(cor && bio && glade);
    }

    /* ---------- Settings page ---------- */
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see the nursery lab.";
        var L = [];
        L.push("Buy a storage freezer (" + money(FREEZER_COST) + ") and an insemination suite (" + money(IUI_COST) + ") from Briget at the Tavros nursery, or find a cordless freezer under the dead roots in Tarkus’ Scything Glade. Bianca does egg harvests (PreVF, then ExtraVF), samples, embryo transfers and, with Dr. Rewell, gene tailoring at her clinic.");
        L.push("<b>Freezers:</b> " + freezers() + " (" + stored().length + " of " + spaces() + " spaces used)" + (num("TN_NIVF_FOUND") ? "; Tarkus freezer found" + (num("TN_NIVF_FITTED") ? " and fitted" : "") : ""));
        L.push("<b>Insemination suite:</b> " + (hasIUI() ? "Installed" : "Not yet"));
        L.push("<b>You pregnant (IVF):</b> " + (pcPregnant() ? who(pcInfo()) + ", " + Math.round(pcProgress() * 100) + "% of the way<button data-mod-act=\"pcend\">End Steele’s IVF Pregnancy</button>" : "No"));
        var o = lovers();
        L.push("<b>Lovers pregnant:</b> " + (Object.keys(o).length ? Object.keys(o).map(function (k) { return nameOf(k) + " (" + o[k].n + ")"; }).join(", ") : "None"));
        L.push("<b>Children so far:</b> " + num("TN_NIVF_KIDS"));
        L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for the next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"freezer\">Install Freezer</button><button data-mod-act=\"iui\">Install IUI Suite</button><button data-mod-act=\"pcskip\">Steele: Skip 30 Days</button><button data-mod-act=\"lskip\">Lovers: Skip 30 Days</button>");
        L.push("Removing this mod? End Steele’s IVF pregnancy first, and take your bubbles out of the freezer.");
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "A sperm and egg freezer and an insemination suite at the Tavros nursery, a cordless freezer to find on Tarkus, and egg harvests, embryos and gene tailoring at Bianca’s clinic. Off = no buttons; pregnancies under way wait.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "freezer") setF("TN_NIVF_FREEZERS", Math.max(1, freezers()));
                if (act === "iui") { setF("TN_NIVF_FREEZERS", Math.max(1, freezers())); setF("TN_NIVF_IUI", 1); }
                if (act === "pcend") pcEnd();
                if (act === "pcskip") pcAdvance(30 * DAY);
                if (act === "lskip") { var o = lovers(); Object.keys(o).forEach(function (k) { o[k].s -= 30 * DAY; }); saveLovers(o); loverTick(); }
                return true;
            }
        });
        return true;
    }

    window.tnNurseryIVF = {
        version: "3.3",
        _test: {
            settings: settings, upgrades: upgrades, buyFreezer: buyFreezer, fitFreezer: fitFreezer, buyIUI: buyIUI, bioRoom: bioRoom,
            freezerMenu: freezerMenu, storeBubble: storeBubble, thawBubble: thawBubble, stored: stored, storeEggs: storeEggs, makeBubble: makeBubble,
            ownerKey: ownerKey, doIUI: doIUI, iuiChance: iuiChance, iuiStart: iuiStart, gladeExtra: gladeExtra, digFreezer: digFreezer,
            fertilityMenu: fertilityMenu, harvestGo: harvestGo, extraVF: extraVF, sampleGo: sampleGo, embryoStart: embryoStart,
            embryoDo: embryoDo, tailorMenu: tailorMenu, sess: function () { return sess; }, setSess: function (s) { sess = s; },
            pcImplant: pcImplant, pcPregnant: pcPregnant, pcProgress: pcProgress, pcAdvance: pcAdvance, pcEnd: pcEnd, pcInfo: pcInfo,
            lovers: lovers, loverConceive: loverConceive, loverTick: loverTick, addKids: addKids, hookRooms: hookRooms, hookBianca: hookBianca,
            ensureHandler: ensureHandler, pageHtml: pageHtml, birthScene: birthScene, freeLoverWombs: freeLoverWombs, cockLovers: cockLovers, room: room
        }
    };

    var tries = 0;
    function boot() {
        P(hookRooms); P(hookBianca); P(ensureHandler);
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () {
        P(hookRooms); P(hookBianca);
        if (!handler) P(ensureHandler);
        if (on()) P(loverTick);
    }, 1000);
    dbg("loaded");
})();
