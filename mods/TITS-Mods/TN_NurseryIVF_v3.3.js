/* TN Nursery IVF for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Mod libraries: uses TN_Events' "wake" event (start of every mainGameMenu()) when TN_Events is loaded, instead of wrapping mainGameMenu itself.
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
   Bio-Sciences lab staff (hire Tika and Zero Plus off your crew): harvests 4,000, transfers 2,000.
   Dr. Lessau (Uveto), Gene Edit (15,000): edits babies already on the way, through this mod or any
   game pregnancy (Steele's or a character's). Rahn eggs from Breedwell can't be changed: the
   surrogacy contract forbids it, and Quaelle's induction now says so (.mod parts 3 and 4).
   Harvest? (crew lovers' menus): a free sample, or eggs for a 4,000 kit, straight to the freezer.
   Mix and match: any lover's eggs with any lover's sample; you or Briget (if not with child) carry.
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
    // Already wrapped by this mod, even with other mods' wrappers on top (walks __tnOriginal).
    function wrapped(fn) {
        for (var f = fn, i = 0; typeof f === "function" && i < 500; f = f.__tnOriginal, i++) if (f[MARK]) return true;
        return false;
    }
    var DAY = 1440;
    var STORE = "tn.nurseryIVF.v1";
    var TERMS = [90, 120, 180, 270];
    var FREEZER_COST = 20000, IUI_COST = 50000, IVF_COST = 8000, TRANSFER_COST = 5000, TAILOR_COST = 25000;
    // Tika and Zero Plus work for you, so the lab charges less (Nest's prices).
    var LAB_IVF_COST = 4000, LAB_TRANSFER_COST = 2000;
    var SPACES = 24;
    var KEY_ITEM = "Cordless Freezer";
    var PTYPE = "TNIVFPregnancy";
    var BIRTH_EVENT = "tnNurseryIVFBirth";
    var ROOM_CORRIDOR = "KALAS.TAVROS.NURSERYE6";
    var ROOM_BIO = "KALAS.TAVROS.NURSERYE8";
    var ROOM_GLADE = "INGNAM.TARKUS.290";
    // Nest's ask: slyveren eggs grow in a womb or in an egg incubator on the nursery's Specialist Deck.
    // Same timeline as the slyverens' own eggs in Snake Collars: 14 days growing, then 14 days to hatch.
    var EGG_GROW = 14 * DAY, EGG_INCUBATE = 14 * DAY;
    var ROOM_SPECIAL = "KALAS.TAVROS.NURSERYI18";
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
    function ch(key) { return key === "PC" ? window.pc : key === BV ? bvChar() : P(function () { return chars[key]; }, null); }
    // The Blue Viper (Snake Collars mod) has no character record of her own, so she gets a small
    // stand-in. Nest's ask: she counts as a crew lover while she's aboard.
    var BV = "BLUEVIPER";
    // The two collared slyverens lay one fist-sized egg a month; the pill only brings it on sooner.
    function isSly(k) { return k === BV || k === "SLYV"; }
    function bvAboard() { return P(function () { return Number(flags.TN_VIPER_BOUGHT) === 1 && Number(flags.TN_VIPER_CREW) === 1; }, false); }
    function bvChar() {
        return {
            short: "Blue Viper", originalRace: "slyveren", skinTone: "sapphire", eyeColor: "gold", hairColor: "NOT SET", furColor: "NOT SET",
            race: function () { return "slyveren"; }, hasVagina: function () { return true; }, hasCock: function () { return false; },
            isPregnant: function () { return P(function () { return flags.TN_BV_PREG_TS !== undefined; }, false); },
            isCrew: function () { return bvAboard(); }
        };
    }
    function nameOf(key) {
        if (key === "PC") return "you";
        if (key === "SLYV") return "Slyveren Slave"; // as the crew roster writes her
        var c = ch(key);
        return c ? P(function () { return cap(c.short); }, key) : cap(String(key).toLowerCase());
    }
    function crew() {
        var a = (P(function () { return crewOnboard(); }, []) || []).slice();
        if (bvAboard() && a.indexOf(BV) < 0) a.push(BV);
        return a;
    }
    function hasWomb(c) { return P(function () { return c.hasVagina(); }, false); }
    function hasCock(c) { return P(function () { return c.hasCock(); }, false); }
    function npcPregnant(key) {
        if (lovers()[key]) return true;
        // Snake Collars keeps the slyverens' own eggs in its flags.
        if (key === "SLYV" && P(function () { return flags.TN_SB_PREG_TS !== undefined; }, false)) return true;
        var c = ch(key);
        return P(function () { return c.isPregnant(); }, false);
    }
    // Only Steele's actual lovers on the crew: no robots, pets, Celise or the Slyveren slave (same rule as Harvest?).
    function wombLovers() { return crew().filter(function (k) { return NO_CARRY.indexOf(k) < 0 && isHarvestLover(k) && hasWomb(ch(k)); }); }
    function cockLovers() { return crew().filter(function (k) { return NO_CARRY.indexOf(k) < 0 && isHarvestLover(k) && hasCock(ch(k)); }); }
    function brigetMet() { return P(function () { return !!flags.BRIGET_MET; }, false); }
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
        if (isSly(who)) {
            for (var i = 0; i < a.length; i++) if (a[i].t === "e" && a[i].sly && a[i].who === who) { a[i].n += n; saveStore(a); return true; }
            a.push({ t: "e", sly: true, who: who, name: nameOf(who), race: raceOf(who), n: n, ts: now() });
        } else a.push({ t: "e", who: who, name: nameOf(who), race: raceOf(who), n: n, ts: now() });
        saveStore(a);
        return true;
    }
    function removeEntry(i) { var a = stored(); a.splice(i, 1); saveStore(a); }
    function entryLabel(e) {
        if (e.t === "e" && e.sly) return e.name + "’s " + (e.n > 1 ? "eggs x" + e.n : "egg") + " (fist-sized)";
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

    // A paged menu of choices that may be greyed out: entries are { l, fn (or null), tip }.
    function choiceMenu(entries, back, page) {
        page = page || 0;
        clearMenu();
        var per = 12, start = page * per;
        for (var i = start; i < Math.min(entries.length, start + per); i++) {
            var e = entries[i], slot = i - start;
            if (e.fn) addButton(slot, e.l, e.fn, e.l, e.tip || e.l); else addDisabledButton(slot, e.l, e.l, e.tip || "");
        }
        if (page > 0) addButton(12, "Prev", function () { choiceMenu(entries, back, page - 1); });
        if (start + per < entries.length) addButton(13, "More", function () { choiceMenu(entries, back, page + 1); });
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
            if (nm === "TYPE_SLYVEREN" && typeof G.TYPE_NAGA === "number") return G.TYPE_NAGA; // as Snake Collars files them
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
        var parentName = isClone(info) ? "Steele (Clone)" : bothOthers(info) ? pairName(info) : other === "PC" ? "Steele" : nameOf(other);
        if (isClone(info)) lastClones = [];
        var momRace = raceOf(info.mom), dadRace = info.dad && ch(info.dad) ? raceOf(info.dad) : momRace;
        var rt = raceType(t.race === "mother" ? info.mom : t.race === "father" ? info.dad : other, other);
        var added = 0, girls = 0;
        inAddKids++;
        for (var i = 0; i < n; i++) {
            var sex;
            if (t.sex === "girls") sex = "f";
            else if (t.sex === "boys") sex = "m";
            else if (t.sex === "herms") sex = "h";
            else if (t.sex === "mixed") sex = i % 2 === 0 ? "f" : "m";
            else if (isClone(info) && info.sex) sex = info.sex;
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
                if (isClone(info)) lastClones.push(c);
                added++;
            } catch (err) { dbg("could not add a child: " + err); }
        }
        inAddKids--;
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
    var inAddKids = 0;
    // Nest's ask: two lovers can have their own kids, with Steele as the carrier or guardian.
    function bothOthers(inf) { return !!inf && inf.mom && inf.dad && inf.mom !== "PC" && inf.dad !== "PC"; }
    // Steele as both parents (Self-Clone mod, or Steele's own sample in the IUI suite): a baby clone of Steele.
    function isClone(inf) { return !!inf && inf.mom === "PC" && inf.dad === "PC"; }
    // The clone's sex at conception: like Steele (default), or nature decides (Self-Clone setting).
    function cloneSex() {
        var mode = P(function () { return window.tnSelfClone.sexMode(); }, "like");
        if (mode !== "like") return "";
        var c = P(function () { return pc.hasCock(); }, false), v = P(function () { return pc.hasVagina(); }, false);
        return c && v ? "h" : v ? "f" : c ? "m" : "";
    }
    var lastClones = [];
    function pairName(inf) { return inf.mom === inf.dad ? nameOf(inf.mom) : nameOf(inf.mom) + " and " + nameOf(inf.dad); }
    // "your twins", or "Dane and Anno's twins" when neither parent is Steele.
    function whose(inf) { return bothOthers(inf) ? pairName(inf) + "’s" : "your"; }
    function babyWord(n, girls) {
        if (n === 1) return girls ? "daughter" : "son";
        if (girls === n) return n === 2 ? "twin daughters" : n + " daughters";
        if (girls === 0) return n === 2 ? "twin sons" : n + " sons";
        return n === 2 ? "twins" : n + " babies";
    }

    /* ---------- Lovers' pregnancies (off-screen) ---------- */
    function lovers() { return jget("TN_NIVF_LOVERS", {}); }
    function saveLovers(o) { jset("TN_NIVF_LOVERS", o); }
    function loverConceive(key, n, info, term) {
        var o = lovers();
        o[key] = { s: now(), t: term || settings.termDays * DAY, n: n, info: info, told: 0 };
        saveLovers(o);
        dbg(key + " is carrying " + n + ".");
    }
    function loverTick() {
        var o = lovers(), changed = false, t = now();
        Object.keys(o).forEach(function (k) {
            var p = o[k];
            if (!p.told && !p.info.egg && t - p.s >= 14 * DAY) {
                p.told = 1; changed = true;
                P(function () { AddLogEvent(nameOf(k) + "’s IVF pregnancy has taken. " + (p.n > 1 ? p.n + " heartbeats" : "One heartbeat") + ", strong and steady.", "passive"); });
            }
            if (t >= p.s + p.t && p.info.egg) {
                incubate(p.n, p.info, Math.min(t, p.s + p.t));
                P(function () { AddLogEvent(nameOf(k) + " has laid " + whose(p.info) + " " + eggWord(p.n) + ". The incubator on the Tavros nursery’s Specialist Deck has " + (p.n > 1 ? "them" : "it") + " now.", "good"); });
                delete o[k]; changed = true;
                return;
            }
            if (t >= p.s + p.t) {
                var added = addKids(p.n, p.info, Math.min(t, p.s + p.t));
                P(function () { AddLogEvent(nameOf(k) + " has given birth to " + whose(p.info) + " " + babyWord(p.n, p.info.lastGirls || 0) + " in the Tavros nursery!", "good"); });
                dbg(k + " gave birth to " + added + ".");
                delete o[k]; changed = true;
            }
        });
        if (changed) saveLovers(o);
    }

    /* ---------- Egg incubator (Specialist Deck) ---------- */
    function eggWord(n) { return n === 1 ? "egg" : n === 2 ? "two eggs" : n + " eggs"; }
    function incubator() { return jget("TN_NIVF_INCUB", []); }
    function saveIncubator(a) { jset("TN_NIVF_INCUB", a.length ? a : undefined); }
    // An egg straight from the lab grows and hatches here (28 days); one laid by a carrier only hatches (14 days).
    function incubate(n, info, start, len) {
        var a = incubator();
        a.push({ s: start || now(), t: len || EGG_INCUBATE, n: n, info: info });
        saveIncubator(a);
        dbg("incubator: " + n + " egg(s) in.");
    }
    function incubTick() {
        var a = incubator(), t = now(), keep = [];
        a.forEach(function (e) {
            if (t < e.s + e.t) { keep.push(e); return; }
            var added = addKids(e.n, e.info, Math.min(t, e.s + e.t));
            P(function () { AddLogEvent(cap(whose(e.info)) + " " + eggWord(e.n) + " hatched in the Tavros nursery’s incubator! " + cap(babyWord(e.n, e.info.lastGirls || 0)) + ", and Briget’s staff have " + (e.n > 1 ? "them" : "the little one") + " in hand.", "good"); });
            dbg("incubator hatched " + added + ".");
        });
        if (keep.length !== a.length) saveIncubator(keep);
    }
    function incubatorHere() {
        output(parse("\n\nOne of the modular chambers has been set up as an egg incubator: a warm, misty glass cabinet with racks of padded cradles, kept at just the right heat and humidity for eggs to grow and hatch." + (incubator().length ? " Its little screen shows " + incubator().reduce(function (s, e) { return s + e.n; }, 0) + " egg" + (incubator().reduce(function (s, e) { return s + e.n; }, 0) > 1 ? "s" : "") + " inside." : " It’s empty for now.")));
        addButton(1, "Incubator", incubatorMenu, "Egg Incubator", "See the eggs growing in the incubator.");
    }
    function incubatorMenu() {
        clearOutput(); clearMenu();
        P(function () { showName("EGG\nINCUBATOR"); });
        P(function () { author("TN"); });
        var a = incubator(), t = now();
        output(parse(a.length ? "A specialist nurse-droid turns each egg a quarter turn as you watch, then reads you the screen:\n\n" + a.map(function (e) {
            var left = Math.max(1, Math.ceil((e.s + e.t - t) / DAY));
            return "• " + cap(whose(e.info)) + " " + eggWord(e.n) + ": hatching in about " + left + " day" + (left > 1 ? "s" : "") + ".";
        }).join("\n") : "The incubator is empty. A slyveren egg from the nursery lab, or one laid by its carrier, can grow and hatch here."));
        addButton(14, "Back", function () { P(mainGameMenu); });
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
        if (isClone(inf)) return inf.n > 1 ? "twin clones of yourself" : "a baby clone of yourself";
        var other = inf.mom === "PC" ? inf.dad : inf.mom;
        var nm = bothOthers(inf) ? pairName(inf) + "’s" : other === "PC" ? "your own" : nameOf(other) + "’s";
        return nm + " " + (inf.n > 1 ? (inf.n === 2 ? "twins" : "triplets") : "child");
    }
    function pcStageEvent(st, slot) {
        var inf = pcInfo();
        var lines = [
            "",
            inf && inf.how === "self" ? "Your Codex flags a change in your hormones: you’re pregnant. You’re carrying " + who(inf) + ", made from nothing but you." : isClone(inf) ? "The Tavros nursery pings your Codex: your insemination took. You’re carrying " + who(inf) + "." : "Bianca’s clinic pings your Codex: your IVF pregnancy has taken. You’re carrying " + who(inf) + ".",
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
        if (inf.egg) incubate(n, inf); else addKids(n, inf, now());
        P(function () { mother.bellyRatingMod -= d.pregnancyBellyRatingContribution; });
        P(function () { d.reset(); });
        jset("TN_NIVF_PC_LAST", { n: n, girls: inf.lastGirls || 0, mom: inf.mom, dad: inf.dad, egg: !!inf.egg, sex: inf.sex || "" });
        jset("TN_NIVF_PC", undefined);
        var queued = P(function () {
            if (!window.EventFunctorMap || !window.EventFunctorMap.has(BIRTH_EVENT)) return false;
            var q = getEventQueue();
            if (!q.hasEvent(BIRTH_EVENT)) q.addEvent(BIRTH_EVENT);
            return true;
        }, false);
        if (!queued && inf.egg) P(function () { AddLogEvent("You laid " + whose(inf) + " " + eggWord(n) + "! The incubator on the Tavros nursery’s Specialist Deck has " + (n > 1 ? "them" : "it") + " now.", "good"); });
        else if (!queued && isClone(inf)) P(function () { AddLogEvent("You gave birth to " + (n > 1 ? "twin clones" : "a baby clone") + " of yourself! The Tavros nursery has " + (n > 1 ? "them" : "the little one") + " now.", "good"); });
        else if (!queued) P(function () { AddLogEvent("You gave birth to " + whose(inf) + " " + babyWord(n, inf.lastGirls || 0) + "! The Tavros nursery has them now.", "good"); });
    }
    function birthScene() {
        clearMenu(); clearOutput();
        P(function () { showName("\nBIRTH!"); });
        P(function () { author("TN"); });
        var l = jget("TN_NIVF_PC_LAST", { n: 1, girls: 0 });
        var other = l.mom === "PC" ? l.dad : l.mom;
        var w = babyWord(l.n, l.girls);
        if (l.egg) {
            output(parse(para(
                "A deep, rolling pressure low in your belly stops you in your tracks. The " + (l.n > 1 ? "eggs are" : "egg is") + " ready to come out.",
                "You get yourself somewhere safe and call the Tavros nursery’s emergency line. It’s slow, stretching work, but their staff talk you through every push, and at last " + (l.n > 1 ? "the eggs lie" : "a smooth, fist-sized egg lies") + " in your hands, warm and leathery and faintly moving inside.",
                bothOthers(l) ? "You carried " + pairName(l) + "’s " + (l.n > 1 ? "eggs" : "egg") + " this far, and you’ll be the one looking out for what hatches." : "",
                "A nursery transport takes " + (l.n > 1 ? "them" : "it") + " to the incubator on the Specialist Deck. About two weeks from now, " + (l.n > 1 ? "they’ll" : "it’ll") + " hatch."
            )));
            addButton(0, "Next", function () { P(mainGameMenu); });
            return;
        }
        if (isClone(l)) { cloneBirthScene(l); return; }
        output(parse(para(
            "A deep, rolling ache low in your belly stops you in your tracks. Then another, closer than the last. Your water breaks a moment later, and there’s no more wondering.",
            "You get yourself somewhere safe and call the Tavros nursery’s emergency line. Their medical staff stay with you every step of the way, and the next few hours are a blur of breathing and pushing and swearing.",
            bothOthers(l)
                ? "And then you’re holding " + pairName(l) + "’s " + w + ", pink and wrinkly and furious about the whole business. You carried them all this way, and you’ll be the one looking out for them; " + pairName(l) + " are going to be over the moon."
                : "And then you’re holding your " + w + ", pink and wrinkly and furious about the whole business. Everything is right where it should be; Dr. Rewell would be pleased with his work." + (other && other !== "PC" ? " " + nameOf(other) + " is going to be over the moon." : ""),
            "A nursery transport comes for the little" + (l.n > 1 ? " ones" : " one") + " once you’ve had a while together. They’ll be safe and looked after in the Tavros nursery until you can visit."
        )));
        addButton(0, "Next", function () { P(mainGameMenu); });
    }
    // Nest's ask (Self-Clone): Steele's own egg and seed make a baby clone of Steele.
    function cloneWord(l) {
        var one = l.sex === "h" ? "little herm" : l.sex === "f" ? "little girl" : l.sex === "m" ? "little boy" : "little one";
        if (l.n > 1) return l.sex === "h" ? "twin little herms" : l.sex === "f" ? "twin girls" : l.sex === "m" ? "twin boys" : "twins";
        return one;
    }
    function cloneBirthScene(l) {
        output(parse(para(
            "A deep, rolling ache low in your belly stops you in your tracks. Then another, closer than the last. Your water breaks a moment later, and there’s no more wondering.",
            "You get yourself somewhere safe and call the Tavros nursery’s emergency line. Their medical staff stay with you every step of the way, and the next few hours are a blur of breathing and pushing and swearing.",
            "And then you’re holding " + (l.n > 1 ? "them: " + cloneWord(l) + ", identical down to the last crease" : "your " + cloneWord(l)) + ". " + (l.n > 1 ? "They have" : "The baby has") + " your [pc.eyeColor] eyes, your [pc.skinFurScales] and the start of your [pc.hairColor] hair; " + (l.n > 1 ? "they’re" : "it’s") + " you, all over again, just very small and very loud about it. Nobody else’s genes went into " + (l.n > 1 ? "them" : "this one") + ", and the nurse runs her scanner over " + (l.n > 1 ? "them" : "the baby") + " twice just to be sure. " + say("Healthy as anything. And the spitting image of you, literally."),
            "A nursery transport will come for " + (l.n > 1 ? "them" : "the little one") + " once you’ve had a while together, and " + (l.n > 1 ? "they’ll" : "they’ll") + " be safe and looked after in the Tavros nursery until you can visit.",
            "The nurse lifts her datapad. " + say("Do you have a name picked out" + (l.n > 1 ? " for them?" : "?"))
        )));
        var kids = lastClones.slice();
        addButton(0, "Name", function () { cloneNameStep(kids, 0); }, "Name", "Give " + (kids.length > 1 ? "each of them" : "the baby") + " a name.");
        addButton(1, "No Name", function () { cloneNamed(kids); }, "No Name", "Leave " + (kids.length > 1 ? "them" : "the baby") + " unnamed for now.");
    }
    function cloneNameStep(kids, i) {
        if (i >= kids.length) { cloneNamed(kids); return; }
        clearOutput(); clearMenu();
        output(kids.length > 1 ? "What do you name the " + (i === 0 ? "first" : "second") + " one?" : "What do you name the baby?");
        P(function () { displayInput(); });
        addButton(0, "Next", function () {
            var nm = String(P(function () { return getInputText(); }, "") || "").replace(/[<>\[\]]/g, "").trim().slice(0, 24);
            P(function () { removeInput(); });
            if (nm && kids[i]) kids[i].Name = nm;
            cloneNameStep(kids, i + 1);
        });
    }
    function cloneNamed(kids) {
        clearOutput(); clearMenu();
        var names = kids.map(function (k) { return k && k.Name; }).filter(function (x) { return !!x; });
        output(names.length ? "The nurse types " + names.join(" and ") + " into the nursery’s records, and smiles at you over the top of her datapad." : "The nurse leaves the name field empty. Plenty of time for that.");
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
    function pcImplant(n, info, term) {
        var h = ensureHandler();
        if (!h) return false;
        var slot = pcSlotFree();
        if (slot < 0) return false;
        h._basePregnancyIncubationTime = term || settings.termDays * DAY;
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
        if (carrier === "PC" && dadKey === "PC") {
            info.sex = cloneSex();
            return pcImplant(rnd(10) === 0 ? 2 : 1, info) ? "pregnant" : ""; // about 1 in 10: identical twins
        }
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
    window.tnNurseryIVFLessau = function (slot) {
        P(function () {
            // Take the highest free slot so mods that add buttons after this one (Shelly's Cure Quest counts
            // up from the game's own) don't land on it.
            if (typeof slot !== "number") { slot = -1; for (var i = 13; i >= 0; i--) if (!P(function () { return window.hasButton(i); }, false)) { slot = i; break; } }
            if (slot >= 0) lessauButton(slot);
        });
    };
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
        if (hired("TIKA")) output(parse(" Tika hovers between the benches, humming."));
        if (hired("ZEROPLUS")) output(parse(" Zero Plus is perched on a pink stool by a shelf of pills, swinging her feet."));
        addButton(0, "Freezer", freezerMenu, "Freezer", "Store or take out cum bubbles, and see the eggs on ice.");
        if (hasIUI()) addButton(1, "IUI", iuiStart, "IUI", "Have the nurse inseminate you or one of your lovers.");
        staffButtons(2);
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
        opts.push("PC"); // Self-Clone: Steele can carry their own sample too.
        freeLoverWombs().forEach(function (k) { if (k !== dad) opts.push(k); });
        if (!opts.length) { output("\n\nNobody has a free womb for this one right now."); next(iuiStart); return; }
        choiceMenu(opts.map(function (k) {
            if (k === "PC") {
                var reason = !P(function () { return pc.hasVagina(); }, false) ? "You need a pussy for this." : pcSlotFree() < 0 ? "You’re already pregnant." : iuiChance("PC", srcCls(iui.src)) <= 0 ? "You’re infertile right now: birth control, Sterilex or the like." : "";
                if (reason) return { l: "You", tip: reason };
                return { l: "You", fn: function () { iui.carrier = "PC"; iuiConfirm(); }, tip: Math.round(iuiChance("PC", srcCls(iui.src)) * 100) + "% chance." + (dad === "PC" ? " Your own egg and your own seed: a baby clone of you." : "") };
            }
            return { l: nameOf(k), fn: function () { iui.carrier = k; iuiConfirm(); }, tip: Math.round(iuiChance(k, srcCls(iui.src)) * 100) + "% chance." };
        }), iuiStart);
    }
    function iuiConfirm() {
        clearOutput(); clearMenu();
        var dad = ownerKey(srcOwner(iui.src));
        output(parse("The nurse checks the sample’s label. " + (iui.carrier === "PC" ? "You" : nameOf(iui.carrier)) + ", with " + (dad === "PC" ? "your own seed" : ownerLabel(srcOwner(iui.src)) + "’s seed") + ". " + (iui.carrier === "PC" && dad === "PC" ? "She raises an eyebrow. " + say("Your egg and your own sample. If it takes, the baby will be a clone of you: every gene yours.") + " " : "") + say("About a " + Math.round(iuiChance(iui.carrier, srcCls(iui.src)) * 100) + " percent chance it takes. Shall we?")));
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
            "You bring " + nameOf(c) + " down to the suite. The nurse settles " + nameOf(c) + " into the chair, thaws " + (dad === "PC" ? "your" : ownerLabel(owner) + "’s") + " sample and gets to work, quick and kind and businesslike, while you hold a hand and keep things light.",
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

    /* ---------- Who does the work: Bianca at her clinic, or Tika / Zero Plus at the nursery lab ---------- */
    var clinicBack = null;
    var sess = {};
    var doc = "BIANCA"; // "BIANCA", "TIKA" or "ZEROPLUS"
    function D() { return doc === "TIKA" ? "Tika" : doc === "ZEROPLUS" ? "Zero Plus" : "Bianca"; }
    function atLab() { return doc !== "BIANCA"; }
    function ivfCost() { return atLab() ? LAB_IVF_COST : IVF_COST; }
    function transferCost() { return atLab() ? LAB_TRANSFER_COST : TRANSFER_COST; }
    function bStart() {
        clearOutput(); clearMenu();
        if (doc === "BIANCA") P(function () { showBianca("CLOTHED"); });
        else {
            var c = ch(doc);
            P(function () { showBust(c.bustDisplay || c.bustString()); });
            P(function () { showName(doc === "TIKA" ? "\nTIKA" : "ZERO\nPLUS"); });
        }
        P(function () { author("TN"); });
    }
    function home() { if (atLab()) staffMenu(doc); else fertilityMenu(); }
    // Tika and Zero Plus each have their own way of saying things.
    function line(k, a) {
        var you = a === "PC", nm = a && a !== "PC" ? nameOf(a) : "";
        var T = {
            BIANCA: {
                pickEggs: "Bianca taps her tablet. " + say("Whose eggs are we harvesting?"),
                preVF: you ? "Bianca hands you a small paper cup with a single blue pill in it and a glass of water. " + say("PreVF. It tells your ovaries to ripen a whole batch at once instead of one a month. You’ll feel a little warm and full, maybe crampy. That’s normal.")
                    : "You fetch " + nm + " from the ship. Bianca explains everything twice, kindly, and hands over a paper cup with a single blue pill in it. " + say("PreVF. A little warmth and fullness, maybe some cramps. That’s normal."),
                wait: say("Two hours,") + " Bianca says. " + say("Stay in the waiting room if you like, or come back later today. Don’t leave it more than a day, though, or the eggs will settle back."),
                extraVF: " Bianca calls " + (you ? "you" : "you both") + " back. She hands over a second pill, pale gold this time. " + say("ExtraVF. It lets the eggs go, and it numbs everything from the waist down. Give it five minutes."),
                extract: "Bianca dims the lights, warms her hands and talks the whole way through",
                eggsDone: " she says at last, peeling off her gloves with a pleased flick of her ears. ",
                freeze: "Bianca seals the dishes into a cryo carrier. " + say("I’ll send them over to the nursery freezer this afternoon."),
                sampleAsk: "Bianca holds up an empty bubble, the kind Bubble Buddies make. " + say("Whose sample? I’ll take care of it privately."),
                samplePC: "Bianca shows you to a private room with a reclining chair and a dimmer switch, and leaves you to it. A little while later you hand her a warm, sealed bubble. She labels it neatly with your name.",
                sampleNPC: "You bring " + nm + " from the ship. Bianca shows " + nm + " to a private room, and you go along to help. A little while later you come back out with a warm, sealed bubble, and Bianca labels it with " + nm + "’s name.",
                sampleFreeze: "Bianca drops it into a cryo carrier for the nursery. " + say("It’ll be in the freezer this afternoon."),
                eggsFirst: "Bianca pulls up the lab’s inventory. " + say("First, the eggs."),
                noEggs: say("We don’t have any eggs on hand. We’ll need to do a harvest first."),
                lab: "Bianca disappears into the lab for an hour, then comes back with a warm little carrier and a satisfied flick of her ears.",
                transfer: "Bianca’s voice the whole way through",
                done: say("That’s it. The clinic’s implantation rate is very good; I’d be surprised if it doesn’t take.") + " She squeezes " + (you ? "your" : nm + "’s") + " hand. " + say("Congratulations, [pc.name]."),
                pregs: say("Here’s everyone,") + " Bianca says, turning the tablet so you can see."
            },
            TIKA: {
                pickEggs: "Tika hovers over with a clipboard. " + say("Oh, an egg harvest! I’ve been reading up on these. Whose eggs are we collecting today?"),
                preVF: (you ? "" : "You call " + nm + " down from the ship. ") + "Tika produces a single blue pill from between her pert breasts, then a cup of water from somewhere less alarming. " + say("PreVF! It ripens a whole batch of eggs at once. A little warmth and fullness is perfectly normal, and I’ll be monitoring you the whole time."),
                wait: say("Two hours!") + " Tika chirps, setting a timer on her wrist. " + say("You can sit right here and keep me company, or pop out and come back. Not more than a day, though, or the eggs settle back."),
                extraVF: " Tika hovers back with a second pill, pale gold. " + say("ExtraVF! It lets the eggs go and numbs everything below the waist. Five minutes, and you won’t feel a thing."),
                extract: "Tika hums a little tune and narrates every step in her bright, bubbly voice",
                eggsDone: " Tika announces, bobbing happily. ",
                freeze: "Tika whisks the dishes over to the freezer herself and seals them in. " + say("All tucked in, nice and cold!"),
                lab: "Tika works at the bench for an hour, chattering to the incubator the whole while, then floats back with a warm little carrier.",
                transfer: "Tika’s cheerful voice the whole way through",
                done: say("All done! I’ll be keeping a close eye on everything.") + " Tika gives " + (you ? "you" : nm) + " a gentle pat. " + say("Congratulations!"),
                eggsFirst: "Tika pulls up the lab’s inventory on a floating screen. " + say("Eggs first!"),
                noEggs: say("Oh no, we don’t have any eggs yet! We’ll need a harvest first."),
                pregs: say("Here’s everybody!") + " Tika says, turning her screen around."
            },
            ZEROPLUS: {
                sampleAsk: "Zero Plus bounces over, holding up an empty bubble. " + say("Ooh, a sample! I’m like, super good at these. Whose is it gonna be?"),
                samplePC: "Zero Plus takes you by the hand into the little private room, giggling, and absolutely does not leave you to it. A happy while later she holds up a warm, sealed bubble and writes your name on it with a heart over the i.",
                sampleNPC: "You bring " + nm + " down from the ship. Zero Plus takes " + nm + " into the private room with a bubbly " + say("I’ll be super gentle!") + " A while later they come out, " + nm + " a little dazed and Zero Plus beaming, with a warm, sealed bubble labelled " + nm + ".",
                sampleFreeze: "Zero Plus slots it into the freezer rack. " + say("Brrr! Nighty night, little swimmers!"),
                pregs: say("Here’s everybody!") + " Zero Plus says, turning the tablet so you can see."
            }
        };
        var v = (T[doc] && T[doc][k]) || T.BIANCA[k];
        return v;
    }
    function backToBianca() {
        clearOutput(); clearMenu(); P(function () { showBianca("CLOTHED"); });
        output(parse("Bianca tucks her stylus behind one ear. " + say("Anything else, [pc.name]?")));
        var menu = P(function () { return window.tnBiancaClinic.menu; }, null);
        if (typeof menu === "function" && P(function () { menu(); return true; }, false)) return;
        clearMenu();
        if (typeof clinicBack === "function") clinicBack(); else addButton(0, "Next", function () { P(mainGameMenu); });
    }
    function away() { if (atLab()) bioBack(); else backToBianca(); }
    function fertilityButton(slot, back) {
        if (!on()) return;
        clinicBack = back;
        P(function () { addButton(slot, "Fertility", function () { doc = "BIANCA"; fertilityMenu(); }, "Fertility", "Bianca is a reproductive doctor too: egg harvests, embryos, samples, and gene tailoring with Dr. Rewell."); });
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
        if (wrapped(cur)) return;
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
        doc = "BIANCA";
        bStart();
        if (!num("TN_NIVF_RX_MET")) {
            setF("TN_NIVF_RX_MET", 1);
            output(parse(para(
                "You ask Bianca whether the clinic does fertility work. Her ears perk up. " + say("It does now. I spent two years in a reproductive medicine rotation before the frontier got its hooks in me, and Dr. Rewell is the best geneticist in the sector, retired or not."),
                say("Our egg harvest is a fast one. Two pills: <b>PreVF</b> ripens a whole batch of eggs in about two hours, and <b>ExtraVF</b> releases them and numbs everything so the extraction doesn’t hurt. Then we fertilize them with whatever sample you like, and transfer the embryos into whoever is carrying."),
                say("And if you want,") + " she adds, a little softer, " + say("Charles can do for your children what he did for you, with your father. Choose a few things. Make sure they start out healthy. So it was done to you, so you can do unto others.")
            )));
        } else output(parse("Bianca pulls up the clinic’s fertility schedule on her tablet. " + say("What can I do for you?")));
        output(parse(statusLines()));
        clearMenu();
        harvestButtons(0);
        addButton(2, "Embryos", embryoStart, "Embryos", "Fertilize eggs and transfer the embryos. " + money(TRANSFER_COST) + ", plus " + money(TAILOR_COST) + " for gene tailoring.");
        addButton(3, "Samples", sampleMenu, "Samples", "Have Bianca collect a cum bubble from you or a lover.");
        addButton(4, "Pregnancies", pregList, "Pregnancies", "Who is carrying what.");
        addButton(14, "Back", backToBianca);
    }
    function harvestButtons(slot) {
        var pv = prevf();
        if (pv) {
            var ready = now() - pv.ts >= 120;
            if (ready) addButton(slot, "ExtraVF", extraVF, "ExtraVF", "The eggs are ripe. Take ExtraVF and have them extracted.");
            else addDisabledButton(slot, "ExtraVF", "ExtraVF", "PreVF needs about " + Math.max(1, 120 - (now() - pv.ts)) + " more minutes.");
            if (!ready) addButton(slot + 1, "Wait", function () { P(function () { processTime(Math.max(1, 120 - (now() - pv.ts))); }); extraVF(); }, "Wait", "Wait until the eggs are ripe.");
        } else {
            var who = harvestable();
            if (!who.length) addDisabledButton(slot, "Egg Harvest", "Egg Harvest", "Neither you nor any lover aboard your ship has a womb.");
            else if (credits() < ivfCost()) addDisabledButton(slot, "Egg Harvest", "Egg Harvest", "You can’t afford " + money(ivfCost()) + ".");
            else addButton(slot, "Egg Harvest", harvestPick, "Egg Harvest", money(ivfCost()) + ": PreVF, two hours, then ExtraVF and extraction.");
        }
    }
    function statusLines() {
        var L = [], pv = prevf(), fr = fresh();
        if (pv) L.push("<b>PreVF:</b> " + nameOf(pv.who) + " took it " + (now() - pv.ts) + " minutes ago" + (now() - pv.ts >= 120 ? "; the eggs are ready." : "."));
        if (fr) L.push("<b>Fresh eggs:</b> " + fr.n + " of " + (fr.who === "PC" ? "yours" : nameOf(fr.who) + "’s") + ", waiting in the lab (until the end of today).");
        return L.length ? "\n\n" + L.join("\n") : "";
    }
    function harvestable() {
        var a = [];
        if (P(function () { return pc.hasVagina(); }, false)) a.push("PC");
        return a.concat(wombLovers());
    }
    function harvestPick() {
        bStart();
        output(parse(line("pickEggs")));
        listMenu(harvestable(), function (k) { return k === "PC" ? "You" : nameOf(k); }, harvestGo, home);
    }
    function harvestGo(k) {
        bStart();
        pay(ivfCost());
        jset("TN_NIVF_PREVF", { who: k, ts: now() });
        output(parse(para(
            line("preVF", k),
            "The pill goes down easily. Within a few minutes a slow heat blooms low in " + (k === "PC" ? "your" : "the") + " belly, like the start of a heat.",
            line("wait", k)
        )));
        P(function () { processTime(5); });
        clearMenu();
        addButton(0, "Wait", function () { P(function () { processTime(115); }); extraVF(); }, "Wait", "Wait for two hours.");
        addButton(1, "Come Back", away, "Come Back", "Do something else and come back in two hours.");
    }
    function extraVF() {
        bStart();
        var pv = prevf();
        if (!pv) { home(); return; }
        if (isSly(pv.who)) { slyLay(pv); return; }
        var n = 6 + rnd(7);
        jset("TN_NIVF_PREVF", undefined);
        jset("TN_NIVF_FRESH", { who: pv.who, n: n, day: P(function () { return days; }, 0) });
        var you = pv.who === "PC";
        output(parse(para(
            (you ? "The warmth in your belly has become a heavy, swollen ache by the time" : nameOf(pv.who) + " is fidgeting and flushed by the time") + line("extraVF", pv.who),
            "It works fast. The ache melts into a comfortable, tingling nothing. " + (you ? "You" : nameOf(pv.who)) + " settle" + (you ? "" : "s") + " onto the exam table; " + line("extract", pv.who) + ": a thin, guided needle, an ultrasound screen, and a little tray of glass dishes filling up one by one.",
            say(n + " eggs,") + line("eggsDone", pv.who) + say("Beautiful ones. Now, what would you like to do with them?")
        )));
        P(function () { processTime(30); });
        clearMenu();
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "Freeze Them", function () {
            var fr = fresh(); storeEggs(fr.who, fr.n); jset("TN_NIVF_FRESH", undefined);
            bStart(); output(parse(line("freeze")));
            next(home);
        }, "Freeze Them", "Put them in the Tavros nursery freezer.");
        else addDisabledButton(0, "Freeze Them", "Freeze Them", hasFreezer() ? "The nursery freezer is full." : "The Tavros nursery has no freezer yet. Briget can install one.");
        addButton(1, "Embryos", embryoStart, "Embryos", "Fertilize them now.");
        addButton(14, "Back", home);
    }
    // Nest's ask: a slyveren passes her unfertilized egg every month anyway. PreVF just brings it
    // on in two hours, and the lab catches it and flash-freezes it. No ExtraVF, no needle.
    function slyLay(pv) {
        var nm = nameOf(pv.who);
        jset("TN_NIVF_PREVF", undefined);
        jset("TN_NIVF_FRESH", { who: pv.who, n: 1, sly: true, day: P(function () { return days; }, 0) });
        output(parse(para(
            nm + " is coiled restlessly on the exam table by the time the two hours are up, tail curling and uncurling, scales flushed a deeper blue along her belly. " + say("It’s coming,") + " she hisses. " + say("Same as every month, only sooner."),
            "There’s no second pill and no needle. " + D() + " lays out a warm, padded tray and simply waits with her while she bears down. A few slow, rippling minutes later " + nm + " passes a smooth, leathery egg about the size of a fist, and " + D() + " catches it as gently as a newborn.",
            say("One perfect egg,") + " " + D() + " says. " + say("Unfertilized, so it’ll keep beautifully on ice. Shall we freeze it?")
        )));
        P(function () { processTime(20); });
        clearMenu();
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "Freeze It", function () {
            var fr = fresh(); storeEggs(fr.who, fr.n); jset("TN_NIVF_FRESH", undefined);
            bStart();
            output(parse(doc === "TIKA" ? "Tika whisks the egg over to the freezer, flash-freezes it in a puff of frost and tucks it into a padded cradle. " + say("All snug and cold!") : D() + " flash-freezes the egg in a cryo carrier. " + say("It’ll be in the nursery freezer this afternoon.")));
            next(home);
        }, "Freeze It", "Flash-freeze the egg in the Tavros nursery freezer.");
        else addDisabledButton(0, "Freeze It", "Freeze It", hasFreezer() ? "The nursery freezer is full." : "The Tavros nursery has no freezer yet. Briget can install one.");
        addButton(1, "Embryos", embryoStart, "Embryos", "Baste it with a sample now.");
        addButton(14, "Back", home);
    }
    function freshOK() { var fr = fresh(); return fr && fr.day === P(function () { return days; }, 0) ? fr : null; }

    // Samples
    function sampleMenu() {
        bStart();
        output(parse(line("sampleAsk")));
        var a = [];
        if (P(function () { return pc.hasCock(); }, false)) a.push("PC");
        a = a.concat(cockLovers());
        if (!a.length) { output("\n\nNobody here has a cock to give a sample with."); next(home); return; }
        listMenu(a, function (k) { return k === "PC" ? "You" : nameOf(k); }, sampleGo, home);
    }
    function sampleGo(k) {
        bStart();
        var it = makeBubble("LargeCumBubble", k);
        if (!it) { output("Something goes wrong with the bubble; it won’t seal. Maybe another time."); next(home); return; }
        output(parse(k === "PC" ? line("samplePC", k) : line("sampleNPC", k)));
        P(function () { processTime(20); });
        clearMenu();
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "To Freezer", function () {
            P(function () { pc.inventory.insertItem(it); });
            storeBubble(it);
            bStart(); output(parse(line("sampleFreeze")));
            next(home);
        }, "To Freezer", "Put it in the nursery freezer.");
        addButton(1, "Keep It", function () { clearOutput(); P(function () { quickLoot(it); }); }, "Keep It", "Take the bubble with you.");
    }

    // Embryos
    function embryoStart() {
        sess = { tailor: null };
        bStart();
        output(parse(line("eggsFirst")));
        var opts = [];
        var fr = freshOK();
        if (fr) opts.push({ fresh: true, who: fr.who, n: fr.n, sly: !!fr.sly });
        stored().forEach(function (e, i) { if (e.t === "e") opts.push({ frz: i, who: e.who, n: e.n, sly: !!e.sly }); });
        if (!opts.length) { output("\n\n" + line("noEggs")); next(home); return; }
        listMenu(opts, function (o) { return (o.who === "PC" ? "Your eggs" : nameOf(o.who) + (o.sly ? (o.n > 1 ? "’s eggs" : "’s egg") : "’s eggs")) + (o.fresh ? " (fresh)" : " (frozen)"); }, function (o) { sess.eggs = o; embryoSeed(); }, home);
    }
    function embryoSeed() {
        bStart();
        output(parse(say("And the seed? Yours or anyone’s in the freezer; it doesn’t have to be yours.")));
        var srcs = [];
        invBubbles().forEach(function (it) { srcs.push({ inv: it }); });
        stored().forEach(function (e, i) { if (e.t === "b") srcs.push({ frz: i, e: e }); });
        if (!srcs.length) { output("\n\n" + say("You’ll need a sample first. Bring a bubble, or we can collect one.")); next(home); return; }
        listMenu(srcs, function (s) { return s.inv ? bubbleLabel(s.inv) : entryLabel(s.e) + " (frozen)"; }, function (s) { sess.seed = s; sess.dad = ownerKey(srcOwner(s)); embryoCarrier(); }, embryoStart);
    }
    function embryoCarrier() {
        bStart();
        output(parse(say("Who’s carrying?")));
        clearMenu();
        var opts = [];
        if (P(function () { return pc.hasVagina(); }, false)) opts.push("PC");
        // Nest's ask: Briget can carry a transfer whenever she isn't already with child.
        // She goes near the top so a long crew list can't push her off the menu.
        if (brigetMet()) opts.push("BRIGET");
        freeLoverWombs().forEach(function (k) { opts.push(k); });
        if (!opts.length && !(sess.eggs && sess.eggs.sly)) { output("\n\nNobody has a free womb right now."); next(home); return; }
        var go = function (k) { return function () { sess.carrier = k; embryoCount(); }; };
        // Nest's ask: a slyveren egg can grow in a womb or in the egg incubator on the Specialist Deck.
        if (sess.eggs && sess.eggs.sly) opts.unshift("INCUBATOR");
        choiceMenu(opts.map(function (k) {
            if (k === "INCUBATOR") return { l: "Incubator", fn: go(k), tip: "The egg incubator on the nursery’s Specialist Deck keeps the egg warm and humid until it hatches, about four weeks." };
            if (k === "PC") return pcSlotFree() < 0 ? { l: "You", tip: "You’re already pregnant." } : { l: "You", fn: go(k) };
            if (k === "BRIGET") return npcPregnant(k) ? { l: "Briget", tip: "She’s already with child." } : { l: "Briget", fn: go(k), tip: "The nursery’s matron has offered to carry for you." };
            return { l: nameOf(k), fn: go(k) };
        }), embryoSeed);
    }
    function embryoCount() {
        bStart();
        output(parse(sess.eggs && sess.eggs.sly
            ? say(sess.carrier === "INCUBATOR" ? "How many eggs go in the incubator? Each one is its own baby." : "How many eggs? They’re about the size of a fist, so one is plenty, but I can do up to three.")
            : say("How many embryos should I transfer? One is the safe choice, but I can do up to three.")));
        clearMenu();
        [1, 2, 3].forEach(function (n, i) { addButton(i, n === 1 ? "One" : n === 2 ? "Two" : "Three", function () { sess.n = Math.min(n, sess.eggs.n); embryoReview(); }); });
        addButton(14, "Back", embryoCarrier);
    }
    function tailorText(t) {
        if (!t) return "None (nature decides).";
        var sex = { natural: "nature decides", girls: "all girls", boys: "all boys", herms: "all intersex", mixed: "half and half" }[t.sex || "natural"];
        var race = { mother: "mother’s side", father: "father’s side", mix: "a mix of both", natural: "nature decides", pc: "your side" }[t.race || "mix"];
        return "Sex: " + sex + ". Race: " + race + ". Eyes: " + (t.eyes || "either parent’s") + ". Hair: " + (t.hair || "either parent’s") + ". Skin: " + (t.skin || "either parent’s") + ".";
    }
    function cost() { return transferCost() + (sess.tailor ? TAILOR_COST : 0); }
    function embryoReview() {
        bStart();
        var mom = sess.eggs.who, dad = sess.dad;
        output(parse(para(
            D() + " reads it back to you:",
            "<b>Eggs:</b> " + (mom === "PC" ? "yours" : nameOf(mom) + "’s") + ". <b>Seed:</b> " + (dad === "PC" ? "yours" : ownerLabel(srcOwner(sess.seed)) + "’s") + ". <b>Carrier:</b> " + (sess.carrier === "PC" ? "you" : sess.carrier === "INCUBATOR" ? "the egg incubator" : nameOf(sess.carrier)) + ". <b>" + (sess.eggs.sly ? "Eggs" : "Embryos") + ":</b> " + sess.n + ".",
            "<b>Gene tailoring:</b> " + tailorText(sess.tailor),
            "<b>Cost:</b> " + money(cost()) + "."
        )));
        clearMenu();
        if (credits() < cost()) addDisabledButton(0, "Transfer", "Transfer", "You can’t afford " + money(cost()) + ".");
        else addButton(0, "Transfer", embryoDo, "Transfer", sess.eggs.sly ? "Baste the eggs with the sample and send them on." : "Fertilize the eggs and transfer the embryos.");
        if (atLab()) addDisabledButton(1, "Gene Tailor", "Gene Tailor", "Dr. Rewell tailors embryos at Bianca’s clinic, or Dr. Lessau on Uveto can edit the babies once they’re on the way.");
        else addButton(1, sess.tailor ? "Tailoring" : "Gene Tailor", function () { tailorMenu(rewellCtx()); }, "Gene Tailoring", "Have Dr. Rewell tailor the embryos, the way he did for you. " + money(TAILOR_COST) + ".");
        if (sess.tailor) addButton(2, "No Tailoring", function () { sess.tailor = null; embryoReview(); });
        addButton(14, "Cancel", home);
    }
    function rewellHeader() { clearOutput(); clearMenu(); P(function () { clearBust(); }); P(function () { showName("DR.\nREWELL"); }); P(function () { author("TN"); }); }
    // tctx: who is doing the tailoring. { t: tailor object, mom, dad, header(), done(), intro() }
    var tctx = null;
    function rewellCtx() {
        if (!sess.tailor) sess.tailor = { sex: "natural", race: "mix" };
        return { t: sess.tailor, mom: sess.eggs.who, dad: sess.dad, header: rewellHeader, done: embryoReview, intro: function () {
            if (sess.tailorMet) return;
            sess.tailorMet = true;
            output(parse(para(
                "Bianca knocks on the door down the hall, and Dr. Rewell comes in drying his hands, the same tall, stooped old man who once sat beside your father and drew you up out of a list of possibilities.",
                say("Ah, [pc.name]. Your turn to sit in Victor’s chair.") + " He smiles at some memory. " + say("He agonised over every line, you know. Your eyes took him a week. Let’s see what you’d like for yours.")
            )));
        }, closing: "Every embryo is screened and cleaned up as a matter of course. The rest is your choice." };
    }
    function tailorMenu(ctx) {
        if (ctx && ctx.t) tctx = ctx; else if (!tctx || ctx === undefined) tctx = rewellCtx();
        var c = tctx;
        c.header();
        if (c.intro) c.intro();
        output(parse("\n\n" + tailorText(c.t) + "\n\n" + say(c.closing)));
        clearMenu();
        addButton(0, "Sex", function () { optMenu("Sex", [["Nature", "natural"], ["All Girls", "girls"], ["All Boys", "boys"], ["Intersex", "herms"], ["Half & Half", "mixed"]], "sex"); });
        addButton(1, "Race", function () { optMenu("Race", c.raceOpts || [["Mother’s", "mother"], ["Father’s", "father"], ["A Mix", "mix"]], "race"); });
        addButton(2, "Eyes", function () { colorMenu("Eyes", EYES, "eyes", "eyeColor"); });
        addButton(3, "Hair", function () { colorMenu("Hair", HAIR, "hair", "hairColor"); });
        addButton(4, "Skin", function () { colorMenu("Skin", SKIN, "skin", "skinTone"); });
        addButton(14, "Done", function () { c.done(); });
    }
    function back() { tailorMenu(tctx); }
    function optMenu(title, opts, key) {
        tctx.header(); output(parse(say(title + "?")));
        clearMenu();
        opts.forEach(function (o, i) { addButton(i, o[0], function () { tctx.t[key] = o[1]; back(); }); });
        addButton(14, "Back", back);
    }
    function colorMenu(title, list, key, prop) {
        tctx.header(); output(parse(say(title + "? I can take after either parent, or anything on this list.")));
        clearMenu();
        var cols = [];
        [tctx.mom, tctx.dad].forEach(function (k) { var c = ch(k), v = P(function () { return c[prop]; }, ""); if (okColor(v) && cols.indexOf(v) < 0) cols.push(v); });
        list.forEach(function (v) { if (cols.indexOf(v) < 0) cols.push(v); });
        addButton(0, "Either", function () { delete tctx.t[key]; back(); }, "Either", "Leave it to the parents’ genes.");
        cols.slice(0, 13).forEach(function (v, i) { addButton(i + 1, cap(v), function () { tctx.t[key] = v; back(); }); });
        addButton(14, "Back", back);
    }
    function embryoDo() {
        bStart();
        var mom = sess.eggs.who, dad = sess.dad;
        var info = { mom: mom, dad: dad, carrier: sess.carrier, tailor: sess.tailor, how: "ivf" };
        if (sess.eggs.sly) info.egg = true;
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
        if (sess.carrier === "INCUBATOR") { incubate(sess.n, info, now(), EGG_GROW + EGG_INCUBATE); ok = true; }
        else if (sess.carrier === "PC") ok = pcImplant(sess.n, info, info.egg ? EGG_GROW : 0);
        else { loverConceive(sess.carrier, sess.n, info, info.egg ? EGG_GROW : 0); ok = true; }
        var you = sess.carrier === "PC";
        if (info.egg) {
            var many = sess.n > 1;
            output(parse(para(
                sess.carrier === "BRIGET" && !atLab() ? "Briget came up from the nursery for this, and she settles in with a calm, practiced smile, as if she does this every week." : "",
                (sess.tailor ? "Dr. Rewell tailors the sample first, humming over the gene sequencer. Then " : "") + D() + " warms the " + (many ? "eggs" : "egg") + " in a shallow bath until the leathery shell" + (many ? "s soften" : " softens") + ", then bastes " + (many ? "each one" : "it") + " slowly with the thawed sample, turning " + (many ? "them" : "it") + " under a warm lamp until the shell" + (many ? "s have" : " has") + " drunk it all in.",
                sess.carrier === "INCUBATOR"
                    ? "A nursery courier carries the " + (many ? "eggs" : "egg") + " down to the Specialist Deck in a padded, heated case, where a nurse-droid settles " + (many ? "them" : "it") + " into the incubator. About four weeks from now, " + (many ? "they’ll" : "it’ll") + " hatch."
                    : (you ? "You" : nameOf(sess.carrier)) + " lie" + (you ? "" : "s") + " back on the exam table for the transfer. It’s slow and stretching for something " + (many ? "that size" : "the size of a fist") + ", but there’s plenty of warm lubricant, a soft guide and " + line("transfer") + ". In about two weeks " + (many ? "the eggs" : "the egg") + " will be ready to lay, and then " + (many ? "they" : "it") + " go" + (many ? "" : "es") + " to the incubator to hatch.",
                ok ? say("That’s it,") + " " + D() + " says. " + say("Congratulations, [pc.name].") : "Something goes wrong; " + D() + " frowns at the monitor and apologises. " + say("It didn’t take. Let’s try again another day.")
            )));
            if (!ok) P(function () { pc.credits += cost(); });
            P(function () { processTime(90); });
            next(home);
            return;
        }
        output(parse(para(
            sess.carrier === "BRIGET" && !atLab() ? "Briget came up from the nursery for this, and she settles in with a calm, practiced smile, as if she does this every week." : "",
            sess.tailor ? "Dr. Rewell works at the lab bench for the better part of an hour, humming to himself over the gene sequencer, before he hands a warm little carrier across to Bianca. " + say("There. Every one of them exactly as you asked.") : line("lab"),
            (you ? "You" : nameOf(sess.carrier)) + " lie" + (you ? "" : "s") + " back on the exam table. The transfer itself takes less than five minutes: a thin, soft catheter, a little pressure, and " + line("transfer") + ".",
            ok ? line("done", sess.carrier) : "Something goes wrong; " + D() + " frowns at the monitor and apologises. " + say("It didn’t take. Let’s try again another day.")
        )));
        if (!ok) P(function () { pc.credits += cost(); });
        P(function () { processTime(90); });
        next(home);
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
        incubator().forEach(function (e) { L.push("<b>Incubator:</b> " + whose(e.info) + " " + eggWord(e.n) + ", hatching in about " + Math.max(1, Math.ceil((e.s + e.t - now()) / DAY)) + " days."); });
        L.push("<b>Born through the clinic and nursery so far:</b> " + num("TN_NIVF_KIDS"));
        output(parse(line("pregs") + "\n\n" + L.join("\n")));
        next(home);
    }



    /* ---------- Harvest? in crew lovers' own menus ---------- */
    // Nest's ask: every crew member Steele is lovers with, or has a friends-with-benefits thing
    // with, gets a Harvest? button in their crew menu. Robots, pets and crew Steele hasn't slept
    // with don't. "Lover" is read from the game's own sex and romance flags.
    var LOVER_FLAGS = {
        ANNO: ["ANNO_SEXED"], ARDIA: ["ARDIA_IS_LOVER", "SEXED_ARDIA"], AZRA: ["AZRA_BOYFRIEND", "AZRA_SEXED"],
        KASE: ["KASE_SEXED"], KIRO: ["KIRO_FUCKED_PC", "KIRO_VAG_FUCKED", "KIRO_SEXED_NOVA"], MITZI: ["MITZI_FUCKED"],
        PAIGE: ["PAIGE_SEXED", "SEXED_PAIGE"], PENNY: ["SEXED_PENNY"], PEXIGA: ["PEXIGA_FUCKED"], PIPPA: ["PIPPA_SEXED"],
        REAHA: ["SEXED_REAHA"], SAM: ["SAM_SHOWER_SEX", "SAM_TOTAL_KIDS"], SERA: ["SERA_WAKEUP_SEX", "SERA_BITCHENING_SEXED", "TIMES_RODE_BY_SERA", "SERA_TIMES_BRED"],
        SHEKKA: ["TIMES_SEXED_SHEKKA"], SYRI: ["SYRI_STEELE", "SYRI_SLEEPWITH_COUNT", "SYRIQUEST_POST_GAME_TALK_LOVE"], YAMMI: ["SEXED_YAMMI"],
        AMBER: ["AMBER_RECRUIT_FUCK", "AMBER_CREW_SEX", "AMBER_TOTAL_KIDS"], EITAN: ["EITAN_SEXED"], FERUZE: ["FERUZE_SEXED"],
        PAULETTE: ["PAULETTE_PRINCESS_ANAL", "PAULETTE_ONAHOLE", "PAULETTE_UVETO_DATE"], DEZIERE: ["DIZZY_SEX"], RAMIS: ["RAMIS_SEXED"],
        SHELLY: ["CAME_INSIDE_SHELLY"], ZEROPLUS: ["ZERO_PLUS_TAILFUCK", "ZERO_PLUS_TENTACLE_FEEDINGS"], YSOLTE: ["YSOLTE_SEXED"]
    };
    // Robots, AIs, goo armour and pets: no seed or eggs to give.
    var NO_HARVEST = ["BESS", "GIANNA", "OLYMPIA", "TIKA", "WULFE", "GOOARMOR", "VARMINTPET"];
    function isHarvestLover(k) {
        if (!k || NO_HARVEST.indexOf(k) >= 0 || crew().indexOf(k) < 0) return false;
        var c = ch(k); if (!c) return false;
        if (k === BV || k === "SLYV") return true; // the collared slyverens: Nest asked for both
        if ((LOVER_FLAGS[k] || []).some(function (fl) { return Number(P(function () { return flags[fl]; }, 0)) > 0; })) return true;
        return P(function () { return typeof c.sexed === "function" && Number(c.sexed(0)) > 0; }, false);
    }
    function harvestCan(k) { return { seed: hasCock(ch(k)), eggs: hasWomb(ch(k)) && !npcPregnant(k) }; }
    var curCrew = null, rosterFn = {}, sigs = {}, inRoster = 0, checkQueued = false;
    function titles() {
        var a = [];
        for (var i = 0; i < 15; i++) { var d = P(function () { return window.getButtonData(i); }, null); if (d && d.title) a.push(d.title); }
        return a;
    }
    function freeSlot() { for (var i = 13; i >= 0; i--) if (!P(function () { return window.hasButton(i); }, false)) return i; return -1; }
    function addHarvestButton(k) {
        if (!modOn() || !isHarvestLover(k)) return;
        if (P(function () { return !!window.getButtonData("Harvest?"); }, false)) return;
        var can = harvestCan(k);
        if (!can.seed && !can.eggs) return;
        var slot = freeSlot(); if (slot < 0) return;
        var nm = nameOf(k);
        addButton(slot, "Harvest?", function () { harvestAsk(k); }, "Harvest?", "Ask " + nm + " for " + (can.seed && can.eggs ? "a sample or a batch of eggs" : can.seed ? "a sample" : "a batch of eggs") + " for the nursery.");
    }
    // A crew member's own menu (not an event that fired on the way in): an exit in slot 15 and at
    // least one of the usual buttons.
    function looksMain() {
        if (!P(function () { return window.hasButton(14); }, false)) return false;
        var t = titles();
        return ["Talk", "Appearance", "Sex", "Fuck"].some(function (x) { return t.indexOf(x) >= 0; });
    }
    function overlap(a, b) { if (!a || !b || !a.length) return 0; var n = a.filter(function (x) { return b.indexOf(x) >= 0; }).length; return n / Math.max(a.length, b.length); }
    function queueCheck() {
        if (checkQueued || !curCrew) return;
        checkQueued = true;
        Promise.resolve().then(function () {
            checkQueued = false;
            var k = curCrew; if (!k || !sigs[k]) return;
            var t = titles().filter(function (x) { return x !== "Harvest?"; });
            if (looksMain() && overlap(t, sigs[k]) >= 0.6) addHarvestButton(k);
        });
    }
    function rosterKey(label) {
        var hit = null;
        var want = String(label).toLowerCase();
        crew().forEach(function (k) { if (!hit && P(function () { return String(ch(k).short).toLowerCase() === want; }, false)) hit = k; });
        return hit;
    }
    function hookHarvestMenus() {
        if (window.__tnNIVFHarvestHooked) return;
        if (typeof window.addButton !== "function" || typeof window.crew !== "function") return;
        window.__tnNIVFHarvestHooked = true;
        var oAdd = window.addButton;
        window.addButton = function (slot, label, fn) {
            var args = Array.prototype.slice.call(arguments);
            if (inRoster && typeof fn === "function" && typeof label === "string") {
                if (/^Crew [A-Z] - [A-Z]$/.test(label)) args[2] = function () { inRoster++; try { return fn.apply(this, arguments); } finally { inRoster--; } };
                else {
                    var k = rosterKey(label);
                    if (k) {
                        var wrapped = function () {
                            curCrew = k; rosterFn[k] = wrapped;
                            var r = fn.apply(this, arguments);
                            P(function () {
                                if (looksMain()) { sigs[k] = titles().filter(function (x) { return x !== "Harvest?"; }); addHarvestButton(k); }
                            });
                            return r;
                        };
                        args[2] = wrapped;
                    }
                }
            }
            var r = oAdd.apply(this, args);
            if (curCrew && !inRoster) queueCheck();
            return r;
        };
        var oCrew = window.crew;
        window.crew = function () { inRoster++; try { return oCrew.apply(this, arguments); } finally { inRoster--; } };
        // Back on the map: TN_Events' "wake" event runs at the start of every mainGameMenu().
        if (window.tnEvents && typeof window.tnEvents.on === "function") window.tnEvents.on("wake", function () { curCrew = null; }, { priority: 0, owner: "TN_NurseryIVF" });
        else {
            var oMain = window.mainGameMenu;
            if (typeof oMain === "function") window.mainGameMenu = function () { curCrew = null; return oMain.apply(this, arguments); };
        }
    }
    function harvestAsk(k) {
        clearOutput(); clearMenu();
        P(function () { author("TN"); });
        var nm = nameOf(k), can = harvestCan(k);
        output(parse(para(
            "You ask " + nm + " for a little help stocking the nursery’s freezer, for the family you’re building together.",
            nm + " gives you a long, fond look. " + say("For you? Of course. What do you need?")
        )));
        if (can.seed) addButton(0, "Sample", function () { harvestSeed(k); }, "Sample", "A cum bubble from " + nm + ". Free.");
        if (can.eggs) {
            if (!hasFreezer()) addDisabledButton(1, "Eggs", "Eggs", "The eggs have to go straight into the nursery freezer, and there isn’t one yet. Briget can install one.");
            else if (freeSpaces() <= 0) addDisabledButton(1, "Eggs", "Eggs", "The nursery freezer is full.");
            else if (credits() < LAB_IVF_COST) addDisabledButton(1, "Eggs", "Eggs", "You can’t afford the " + money(LAB_IVF_COST) + " " + (isSly(k) ? "PreVF pill" : "PreVF and ExtraVF kit") + ".");
            else if (isSly(k)) addButton(1, "Egg", function () { harvestEggs(k); }, "Egg", money(LAB_IVF_COST) + " for a PreVF pill. She lays her monthly egg in two hours instead of weeks, and it goes to the nursery freezer.");
            else addButton(1, "Eggs", function () { harvestEggs(k); }, "Eggs", money(LAB_IVF_COST) + " for a PreVF and ExtraVF kit. Two hours, then the eggs go to the nursery freezer.");
        }
        addButton(14, "Back", function () { harvestBack(k); });
    }
    function harvestBack(k) { if (rosterFn[k]) rosterFn[k](); else P(mainGameMenu); }
    function harvestSeed(k) {
        clearOutput(); clearMenu();
        var it = makeBubble("LargeCumBubble", k), nm = nameOf(k);
        if (!it) { output("The bubble won’t seal. Maybe another time."); addButton(0, "Next", function () { P(mainGameMenu); }); return; }
        output(parse(para(
            "You pass " + nm + " an empty collection bubble from the medbay. " + nm + " grins and takes it somewhere private, though not so private that you miss the noises.",
            "A while later " + nm + " comes back and presses a warm, heavy, sealed bubble into your hands, labelled in a hurried scrawl."
        )));
        P(function () { processTime(20); });
        if (hasFreezer() && freeSpaces() > 0) addButton(0, "To Freezer", function () {
            P(function () { pc.inventory.insertItem(it); }); storeBubble(it);
            clearOutput(); output(parse("You seal the bubble into a cold-pack and send it off to the Tavros nursery with the next courier. Briget’s staff will put it in the freezer."));
            clearMenu(); addButton(0, "Next", function () { P(mainGameMenu); });
        }, "To Freezer", "Courier it to the nursery freezer.");
        addButton(1, "Keep It", function () { clearOutput(); P(function () { quickLoot(it); }); }, "Keep It", "Keep the bubble with you.");
    }
    function harvestEggs(k) {
        clearOutput(); clearMenu();
        var nm = nameOf(k), n = 6 + rnd(7);
        pay(LAB_IVF_COST);
        if (isSly(k)) {
            output(parse(para(
                "You order a PreVF pill through the extranet, and a drone drops it off within the hour. " + nm + " swallows it and coils up beside you to wait. " + say("Saves me a month,") + " she murmurs.",
                "Two hours later her belly is warm and tight under your palm, and her tail won’t keep still. You lay out a padded towel. With a few slow, rippling pushes she passes a smooth, leathery egg about the size of a fist, unfertilized and perfect.",
                hired("TIKA") ? "You send it down to the Tavros nursery in a warm case, and Tika calls to say she’s flash-frozen it herself and tucked it into the freezer." : "You pack it into a cryo case and send it off to the Tavros nursery freezer with the next courier."
            )));
            P(function () { processTime(130); });
            storeEggs(k, 1);
            P(function () { AddLogEvent(nm + " laid an egg for the Tavros nursery freezer.", "passive"); });
            addButton(0, "Next", function () { P(mainGameMenu); }); // Nest: back to where you were, not their menu
            return;
        }
        output(parse(para(
            "You order a PreVF and ExtraVF kit through the extranet, and a drone drops it off within the hour. " + nm + " swallows the PreVF with a little grimace, and settles in to wait with you.",
            "Two hours later " + nm + " is flushed and fidgety, belly warm under your palm. The ExtraVF goes down, the ache melts into a pleasant tingling nothing, and your ship’s autodoc does the extraction with a thin, guided needle while you hold " + nm + "’s hand.",
            "<b>" + n + " eggs.</b> You pack them into the kit’s cryo case and send it to the Tavros nursery freezer."
        )));
        P(function () { processTime(150); });
        storeEggs(k, n);
        P(function () { AddLogEvent(nm + " gave " + n + " eggs to the Tavros nursery freezer.", "passive"); });
        addButton(0, "Next", function () { P(mainGameMenu); }); // Nest: back to where you were, not their menu
    }

    /* ---------- Dr. Lessau (Uveto): gene editing babies already on the way ---------- */
    // Nest's ask: Lessau stays head researcher and does it in his own laboratory. He can edit this
    // mod's IVF babies and, since 3.3.2, any of the game's own pregnancies too (Steele's or a
    // character's), except rahn eggs: the Breedwell surrogacy contract forbids any change to them.
    var LESSAU_COST = 15000; // Nest's price
    var edit = null;
    function lessauHeader() { clearOutput(); clearMenu(); P(function () { window.showLessau(); }); P(function () { author("TN"); }); }
    function editable() {
        var L = [];
        var inf = pcInfo();
        if (pcPregnant() && inf) L.push({ key: "PC", info: inf, n: inf.n || 1 });
        var o = lovers();
        Object.keys(o).forEach(function (k) { L.push({ key: k, info: o[k].info || {}, n: o[k].n }); });
        return L;
    }
    function saveEdit(key, tailor) {
        if (key === "PC") { var inf = pcInfo(); if (!inf) return false; inf.tailor = tailor; jset("TN_NIVF_PC", inf); return true; }
        var o = lovers(); if (!o[key]) return false; o[key].info = o[key].info || {}; o[key].info.tailor = tailor; saveLovers(o); return true;
    }

    /* ---------- The game's own pregnancies ---------- */
    // The game writes these births itself, so an edit waits in TN_NIVF_GEDITS and is laid over
    // each child record as the game files it with the nursery (see hookChildren below).
    var NOT_BABIES = ["EggTrainerCarryTraining", "EggTrainerFauxPreg", "PsychicTentacles", "VenusPitcherSeedCarrier", "VenusPitcherFertilizedSeedCarrier", "CockvinePregnancy"];
    function gedits() { return jget("TN_NIVF_GEDITS", []); }
    function saveGedits(a) { jset("TN_NIVF_GEDITS", a.length ? a : undefined); }
    function handlerOf(type) { return P(function () { return pm().f.findHandler(type); }, null); }
    function childRace(type) { var h = handlerOf(type); return h && typeof h._pregnancyChildRace === "number" ? h._pregnancyChildRace : undefined; }
    function isRahnType(type) {
        if (/^RahnPregnancy/.test(String(type || ""))) return true;
        var G = window.GLOBAL || {}, r = childRace(type);
        return typeof G.TYPE_RAHN === "number" && r === G.TYPE_RAHN;
    }
    function raceName(rt) { return P(function () { return String(GLOBAL.TYPE_NAMES[rt] || "").toLowerCase(); }, "") || ""; }
    // Steele's race as the nursery's race number: "half-gryvain" files as gryvain, "kitsune-morph" as kitsune.
    function pcRaceType() {
        var G = window.GLOBAL || {}, tries = [];
        [P(function () { return pc.originalRace; }, ""), P(function () { return pc.race(); }, "")].forEach(function (r) {
            r = String(r || "").toLowerCase();
            if (!r) return;
            tries.push(r, r.replace(/^(half|part|full)[- ]/, ""), r.replace(/^(half|part|full)[- ]/, "").replace(/[- ](morph|taur|kin|folk)$/, ""));
        });
        for (var i = 0; i < tries.length; i++) {
            var nm = "TYPE_" + tries[i].toUpperCase().replace(/[^A-Z]/g, "");
            if (typeof G[nm] === "number") return G[nm];
        }
        return G.TYPE_HUMAN || 0;
    }
    // "ZilPregnancy" reads "Zil", "RahnPregnancyBreedwell" reads "Rahn Breedwell".
    function typeLabel(type) {
        // A mod's own types start "Tn" ("TnKaskaPregnancy" reads "Kaska").
        return String(type).replace(/^Tn(?=[A-Z])/, "").replace(/Pregnancy|Eggnancy|Carrier/g, "").replace(/([a-z])([A-Z])/g, "$1 $2").trim() || "Baby";
    }
    function pregSlots(key) {
        var c = ch(key), out = [];
        var pd = P(function () { return c.pregnancyData; }, null);
        if (!pd || !pd.length) return out;
        for (var i = 0; i < pd.length; i++) {
            var p = pd[i];
            var ty = P(function () { return p.pregnancyType; }, "");
            if (!ty || ty === PTYPE || !(Number(P(function () { return p.pregnancyIncubation; }, 0)) > 0)) continue;
            out.push({ slot: i, type: ty, n: Math.max(1, Number(P(function () { return p.pregnancyQuantity; }, 1)) || 1) });
        }
        return out;
    }
    function gEdited(who, slot, type) { return gedits().filter(function (e) { return e.who === who && e.slot === slot && e.type === type; })[0] || null; }
    function gameEditable() {
        var L = [], keys = ["PC"].concat(P(function () { return Object.keys(chars).filter(function (k) { return k !== "PC" && chars[k] !== window.pc; }); }, []));
        keys.forEach(function (k) {
            pregSlots(k).forEach(function (s) {
                L.push({ game: true, key: k, slot: s.slot, type: s.type, n: s.n, rahn: isRahnType(s.type), baby: NOT_BABIES.indexOf(s.type) < 0, done: gEdited(k, s.slot, s.type) });
            });
        });
        return L;
    }
    function gLabel(e) {
        var l = (e.key === "PC" ? "Yours" : nameOf(e.key)) + ": " + typeLabel(e.type);
        return l.length > 22 ? l.slice(0, 21) + "…" : l;
    }
    function gCount(e) { var t = typeLabel(e.type).toLowerCase(); return e.n > 1 ? e.n + " " + t + " babies" : t + " baby"; }
    function lessauEntries() {
        var out = [];
        editable().forEach(function (e) {
            var nm = e.key === "PC" ? "Yours (IVF)" : nameOf(e.key) + " (IVF)";
            if (e.info.tailor) out.push({ l: nm, fn: null, tip: "Already tailored: " + tailorText(e.info.tailor) });
            else out.push({ l: nm, fn: function () { editPick(e); }, tip: e.key === "PC" ? "The " + (e.n > 1 ? e.n + " babies" : "baby") + " you’re carrying." : "The " + (e.n > 1 ? e.n + " babies" : "baby") + " " + nameOf(e.key) + " is carrying." });
        });
        gameEditable().forEach(function (e) {
            var l = gLabel(e);
            if (!e.baby) out.push({ l: l, fn: null, tip: "There’s no baby there for Lessau to edit." });
            else if (e.rahn) out.push({ l: l, fn: rahnRefuse, tip: "Rahn eggs from Breedwell. The surrogacy contract forbids any change to them." });
            else if (e.done) out.push({ l: l, fn: null, tip: "Already tailored: " + tailorText(e.done.t) });
            else out.push({ l: l, fn: function () { editPick(e); }, tip: (e.key === "PC" ? "The " + gCount(e) + " you’re carrying." : "The " + gCount(e) + " " + nameOf(e.key) + " is carrying.") });
        });
        return out;
    }
    function lessauButton(slot) {
        if (!modOn()) return;
        var any = lessauEntries().some(function (e) { return !!e.fn; });
        if (!any) addDisabledButton(slot, "Gene Edit", "Gene Editing", "Lessau can edit babies while they’re on the way, yours or a lover’s. Nobody has any on the way that he can edit.");
        else addButton(slot, "Gene Edit", lessauStart, "Gene Editing", "Have Lessau edit the genes of babies on the way, the way Victor once did for you. " + money(LESSAU_COST) + ". Rahn eggs from Breedwell can’t be changed.");
    }
    function lessauBack() { P(function () { window.drLessauMainMenu(); }); }
    function lessauStart() {
        lessauHeader();
        if (!flags.TN_NIVF_RX_LESSAU) {
            flags.TN_NIVF_RX_LESSAU = 1;
            output(parse(para(
                "You tell Lessau about the babies on the way, and ask whether the head of Steele Tech’s biotech division still takes on a bit of private work.",
                "The chimera leans back, tail curling around the leg of his chair. " + say("Your father asked me the same thing once, you know. Rewell did most of the work on you, but Victor wanted a second opinion on every single line.") + " A slow, toothy smile. " + say("I don’t need to go anywhere for this. A tailored retroviral payload does the work in utero. I write it here, and it takes a few hours to finish.")
            )));
        } else output(parse(say("Another little one to touch up?") + " Lessau pulls a fresh sequencing slate across his desk."));
        choiceMenu(lessauEntries(), lessauBack);
    }
    // Nest's rule: the Breedwell contract bars any change to rahn pregnancies, colour included.
    function rahnRefuse() {
        lessauHeader();
        output(parse(para(
            "Lessau runs the scan, then stops with one claw over the slate. " + say("Rahn eggs. Breedwell’s, I take it?") + " He sets the slate down. " + say("I can’t touch these, [pc.name]. TamaniCorp’s surrogacy contract forbids any alteration of their eggs, of any kind. You signed it, and their lawyers are a good deal faster than their slimes.") + " A rumbling sigh. " + say("Not even the colour. That comes from the parents’ gel anyway, and Breedwell wants exactly what it paid for."),
            "Nothing’s been charged."
        )));
        clearMenu();
        addButton(14, "Back", lessauStart);
    }
    function editPick(e) {
        if (e.game) {
            edit = { g: e, key: e.key, t: { sex: "natural", race: "natural" } };
            tailorMenu({ t: edit.t, mom: e.key, dad: e.key === "PC" ? null : "PC", header: lessauHeader, done: editReview, intro: null,
                raceOpts: [["Nature", "natural"], ["Yours", "pc"]],
                closing: "Sex, whether they take your race, eyes, hair and skin. Anything else is too late to touch safely." });
            return;
        }
        edit = { key: e.key, t: { sex: "natural", race: "mix" } };
        var inf = e.info || {};
        tailorMenu({ t: edit.t, mom: inf.mom || (e.key === "PC" ? "PC" : e.key), dad: inf.dad || "PC", header: lessauHeader, done: editReview, intro: null,
            closing: "Sex, which side’s race, eyes, hair and skin. Anything else is too late to touch safely." });
    }
    function editWhose() {
        if (edit.g) return (edit.key === "PC" ? "your " : nameOf(edit.key) + "’s ") + typeLabel(edit.g.type).toLowerCase() + " babies";
        return (edit.key === "PC" ? "your" : nameOf(edit.key) + "’s") + " babies";
    }
    function editReview() {
        lessauHeader();
        output(parse(para(
            "Lessau reads the edit back for " + editWhose() + ":",
            "<b>Gene tailoring:</b> " + tailorText(edit.t),
            "<b>Cost:</b> " + money(LESSAU_COST) + "."
        )));
        clearMenu();
        if (credits() < LESSAU_COST) addDisabledButton(0, "Edit", "Edit", "You can’t afford " + money(LESSAU_COST) + ".");
        else addButton(0, "Edit", editDo, "Edit", "Pay " + money(LESSAU_COST) + " and have Lessau make the edit.");
        addButton(1, "Change", function () { tailorMenu(tctx); });
        addButton(14, "Cancel", lessauStart);
    }
    function saveGameEdit(g, t) {
        var still = pregSlots(g.key).filter(function (s) { return s.slot === g.slot && s.type === g.type; })[0];
        if (!still || isRahnType(g.type) || gEdited(g.key, g.slot, g.type)) return false;
        var a = gedits();
        a.push({ who: g.key, slot: g.slot, type: g.type, race: childRace(g.type), n: still.n, left: still.n, t: t, ts: now() });
        saveGedits(a);
        return true;
    }
    function editDo() {
        lessauHeader();
        var ok = edit.g ? saveGameEdit(edit.g, edit.t) : saveEdit(edit.key, edit.t);
        if (!ok) { output("Lessau frowns at his slate. " + say("There’s nothing there to edit anymore.")); next(lessauBack); return; }
        pay(LESSAU_COST);
        if (edit.key === "PC") output(parse(para(
            "Lessau spends the better part of an hour at his terminal, muttering at the sequence and occasionally swearing at it in a language you don’t recognise. Then he comes around the desk with a slim injector and a surprisingly gentle bedside manner.",
            "There’s a cold pinch just under your navel, and a slow, spreading warmth. " + say("That’s it. They’ll take the edit over the next few days. You won’t feel a thing, and neither will they.") + " He pats your shoulder with one huge paw. " + say("Victor would be insufferable about this, you know.")
        )));
        else if (edit.g) output(parse(para(
            "Lessau spends the better part of an hour at his terminal, then seals the payload into a cold-packed injector and drops it into a courier tube addressed to " + nameOf(edit.key) + ".",
            say("One shot when it arrives. Painless, and the babies take the edit over a few days.") + " He sits back with a satisfied rumble. " + say("Victor would be insufferable about this, you know.")
        )));
        else output(parse(para(
            "Lessau spends the better part of an hour at his terminal, then seals the payload into a pair of cold-packed injectors and drops them into a courier tube addressed to the Tavros nursery.",
            say((edit.key === "BRIGET" ? "Briget can give herself the shot when it arrives; I’ve no doubt she’s done a thousand." : "The nursery staff will give " + nameOf(edit.key) + " the shot when it arrives.") + " Painless, and the babies take the edit over a few days.") + " He sits back with a satisfied rumble. " + say("Victor would be insufferable about this, you know.")
        )));
        P(function () { processTime(60); });
        P(function () { AddLogEvent("Dr. Lessau edited the genes of " + (edit.g ? editWhose() : (edit.key === "PC" ? "your" : nameOf(edit.key) + "’s") + " IVF babies") + ": " + tailorText(edit.t), "passive"); });
        next(lessauBack);
    }

    /* ---------- Births: laying a game pregnancy's edit over its children ---------- */
    // An edit applies once its pregnancy has ended. Children of the pregnancy's own race match it
    // for up to 30 days (eggs can hatch later); any child within a day matches if it's the only edit.
    var GEDIT_RACE_KEEP = 30 * DAY, GEDIT_ANY = DAY;
    function gEnded(e) {
        if (e.kind === "flag") return f(e.nb) === undefined; // a flag-tracked pregnancy (Gastigoth's prisoners) ends when its baby count is cleared
        var c = ch(e.who);
        if (!c) return true;
        var p = P(function () { return c.pregnancyData[e.slot]; }, null);
        return !p || p.pregnancyType !== e.type || !(Number(p.pregnancyIncubation) > 0);
    }
    function gTick() {
        var a = gedits(); if (!a.length) return;
        var t = now(), changed = false;
        a = a.filter(function (e) {
            // A flag-tracked edit is used at the birth itself; once its pregnancy is gone it has nothing left to edit.
            if (e.kind === "flag") { if (gEnded(e)) { changed = true; dbg("gene edit for " + e.who + " dropped: that pregnancy is over."); return false; } return true; }
            if (e.end === undefined) { if (gEnded(e)) { e.end = t; changed = true; } return true; }
            if (t - e.end > GEDIT_RACE_KEEP) { changed = true; dbg("gene edit for " + e.who + " expired unused."); return false; }
            return true;
        });
        if (changed) saveGedits(a);
    }
    function sexList(c, n) {
        var L = [];
        var add = function (k, v) { for (var i = 0; i < (Number(P(function () { return c[k]; }, 0)) || 0); i++) L.push(v); };
        add("NumFemale", "f"); add("NumMale", "m"); add("NumIntersex", "h"); add("NumNeuter", "n");
        while (L.length < n) L.push(rnd(2) === 0 ? "f" : "m");
        return L.slice(0, n);
    }
    function setSex(c, sx) {
        var g = { f: 0, m: 0, h: 0, n: 0 };
        sx.forEach(function (s) { g[s]++; });
        c.NumFemale = g.f; c.NumMale = g.m; c.NumIntersex = g.h; c.NumNeuter = g.n;
    }
    function editChild(c, e) {
        var t = e.t || {};
        var q = Math.max(1, Number(P(function () { return c.Quantity; }, 1)) || 1);
        var sx = sexList(c, q);
        if (t.sex && t.sex !== "natural") sx = sx.map(function (s, i) { return t.sex === "girls" ? "f" : t.sex === "boys" ? "m" : t.sex === "herms" ? "h" : i % 2 === 0 ? "f" : "m"; });
        var rt = t.race === "pc" ? pcRaceType() : c.RaceType;
        var mom = ch(e.who), dad = e.who === "PC" ? null : window.pc;
        var colors = !!(t.eyes || t.hair || t.skin);
        var hasCols = P(function () { return "eyeColor" in c; }, false);
        var uc = gameModule(7417);
        if (!colors || hasCols || !uc || typeof uc.I !== "function") {
            setSex(c, sx);
            c.RaceType = rt;
            if (t.race === "pc" && hasCols) c.originalRace = raceOf("PC");
            if (hasCols) { if (t.eyes) c.eyeColor = t.eyes; if (t.hair) c.hairColor = t.hair; if (t.skin) c.skinTone = t.skin; }
            return [c];
        }
        // A plain child record has no colours, so each baby gets a record of its own, as this mod's IVF babies do.
        var out = [];
        // Steele's own: the other parent is whoever sired them, known only by the pregnancy ("Zil").
        var parent = e.who === "PC" ? typeLabel(e.type || "Baby") : nameOf(e.who);
        var orig = t.race === "pc" ? raceOf("PC") : e.who === "PC" ? typeLabel(e.type || "Baby").toLowerCase() : raceOf(e.who);
        sx.forEach(function (s) {
            var k = new uc.I();
            k.RaceType = rt;
            setSex(k, [s]);
            k.UniqueParent = parent;
            k.originalRace = orig;
            k.skinTone = t.skin || pick(P(function () { return mom.skinTone; }), P(function () { return dad.skinTone; }), "pale");
            k.eyeColor = t.eyes || pick(P(function () { return mom.eyeColor; }), P(function () { return dad.eyeColor; }), "brown");
            k.hairColor = t.hair || pick(P(function () { return mom.hairColor; }), P(function () { return dad.hairColor; }), "brown");
            k.lipColor = pick(P(function () { return mom.lipColor; }), P(function () { return dad.lipColor; }), "pink");
            k.nippleColor = pick(P(function () { return mom.nippleColor; }), P(function () { return dad.nippleColor; }), "pink");
            var fur = pick(P(function () { return mom.furColor; }), P(function () { return dad.furColor; }), "NOT SET");
            k.furColor = okColor(fur) ? fur : "NOT SET";
            k.MaturationRate = P(function () { return c.MaturationRate; }, 1) || 1;
            k.BornTimestamp = P(function () { return c.BornTimestamp; }, now());
            out.push(k);
        });
        return out;
    }
    function applyGedit(c) {
        var a = gedits(); if (!a.length) return null;
        if (P(function () { return c.RaceType === (window.GLOBAL || {}).TYPE_RAHN; }, false)) return null; // never a rahn
        var t = now(), rt = P(function () { return c.RaceType; }, undefined);
        // Flag-tracked pregnancies first: still running, the right race, and at term (the game files the
        // babies before it clears its flags). Never matched any other way.
        var e = a.filter(function (x) { return x.kind === "flag" && !gEnded(x) && x.race === rt && num(x.timer) >= (Number(x.due) || 0) - 1; })[0];
        if (e) {
            a.splice(a.indexOf(e), 1);
            saveGedits(a);
            dbg("gene edit applied to " + e.who + "’s babies (" + (e.src || "flags") + ").");
            return editChild(c, e);
        }
        var cand = a.filter(function (e) { return e.kind !== "flag" && (e.end !== undefined || gEnded(e)); });
        if (!cand.length) return null;
        e = cand.filter(function (x) { return x.race === rt; })[0];
        if (!e && cand.length === 1 && t - (cand[0].end === undefined ? t : cand[0].end) <= GEDIT_ANY) e = cand[0];
        if (!e) return null;
        var q = Math.max(1, Number(P(function () { return c.Quantity; }, 1)) || 1);
        e.left = (e.left || e.n || 1) - q;
        if (e.end === undefined) e.end = t;
        if (e.left <= 0) a.splice(a.indexOf(e), 1);
        saveGedits(a);
        dbg("gene edit applied to " + q + " baby(ies) from " + e.who + "’s " + e.type + ".");
        return editChild(c, e);
    }
    function hookChildren() {
        var cm = gameModule(36956), k = cm && cm.kd;
        if (!k || typeof k.addChild !== "function" || wrapped(k.addChild)) return;
        var orig = k.addChild;
        var w = function (c) {
            if (inAddKids || !on()) return orig.apply(this, arguments);
            var out = null;
            try { out = applyGedit(c); } catch (err) { dbg("gene edit failed: " + err); }
            if (!out) return orig.apply(this, arguments);
            var self = this, r;
            out.forEach(function (x) { r = orig.call(self, x); });
            return r;
        };
        w[MARK] = true;
        w.__tnOriginal = orig;
        k.addChild = w;
    }

    /* ---------- Breedwell induction (Nest's ask): the rahn egg clause ---------- */
    window.tnNIVFRahnClause = function (who) {
        if (!modOn()) return;
        if (who === "dohrahn") output("\n\n<i>“Oh, and one rule in the contract you can’t wriggle out of: no changes to the eggs. No gene editing, no tailoring, nothing, not even their colour. Those come from the parents’ gel, and TamaniCorp wants exactly what it paid for.”</i>");
        else output("\n\n<i>“Oh! And one teensy, tiny thing before you sign, wobbleful Steele.”</i> Quaelle taps a glowing line near the bottom of the contract. <i>“No changes to the eggs, of any kind. No gene editing, no tailoring, no little touch-ups at a clinic. Not even their colour! That comes from the rahn parents’ gel, you see, and TamaniCorp wants their babies just exactly as they were made. It’s all in the clause.”</i>");
    };

    /* ---------- Lab staff: Tika and Zero Plus ---------- */
    // Hire them off your crew to work in the Bio-Sciences lab. Nothing in the game's own state
    // changes: while they work here the game just sees them as off the ship (and not at Tika's
    // Tarkus clinic or Sabrae's). Send them back, or turn the mod off, and they're crew again.
    var STAFF = ["TIKA", "ZEROPLUS"];
    var SHOPS = { TIKA: ["HealingPoultice", "FirstAidFuschsia", "ImmunoBooster"], ZEROPLUS: ["Sterilex", "BubbleBuddy", "FertitePlus", "Virine"] };
    var shopping = null;
    function staffFlags() { return jget("TN_NIVF_STAFF", {}); }
    function hired(k) { return modOn() && !!staffFlags()[k]; }
    function setHired(k, v) { var o = staffFlags(); if (v) o[k] = 1; else delete o[k]; jset("TN_NIVF_STAFF", Object.keys(o).length ? o : undefined); }
    function realCrew(k) { var c = ch(k); if (!c) return false; var f = c.isCrew && c.isCrew.__tnOrig; return P(function () { return f ? f.call(c) : c.isCrew(); }, false); }
    function wrapProto(proto, name, k, fn, inst) {
        if (!proto || typeof proto[name] !== "function" || proto[name].__tnNIVF) return;
        var orig = proto[name];
        var w = function () {
            var self = inst || this;
            if (self === ch(k) && hired(k)) { var r = fn.call(self, orig, arguments); if (r !== undefined) return r; }
            return orig.apply(inst ? undefined : this, arguments);
        };
        w.__tnNIVF = true; w.__tnOrig = orig;
        proto[name] = w;
    }
    /* The game binds some methods onto each character, so wrap the character itself as well as its class. */
    function wrapBoth(c, name, k, fn) {
        if (Object.prototype.hasOwnProperty.call(c, name)) wrapProto(c, name, k, fn, c);
        wrapProto(Object.getPrototypeOf(c), name, k, fn);
    }
    function hookStaff() {
        STAFF.forEach(function (k) {
            var c = ch(k); if (!c) return;
            var proto = Object.getPrototypeOf(c);
            wrapBoth(c, "isCrew", k, function () { return false; });
            if (k === "TIKA") wrapBoth(c, "location", k, function () { return "NURSERY LAB"; });
            if (k === "ZEROPLUS") wrapBoth(c, "atSabrae", k, function () { return false; });
            [c, proto].forEach(function (o) {
                if (o === c && !Object.prototype.hasOwnProperty.call(c, "onLeaveBuyMenu")) return;
                if (o.onLeaveBuyMenu && o.onLeaveBuyMenu.__tnNIVFShop) return;
                var ol = o.onLeaveBuyMenu, self = o === c ? c : null;
                var w = function () {
                    if (shopping) { var s = shopping; shopping = null; staffMenu(s); return; }
                    if (typeof ol === "function") return ol.apply(self || this, arguments);
                };
                w.__tnNIVFShop = true;
                o.onLeaveBuyMenu = w;
            });
        });
    }
    function staffButtons(slot) {
        STAFF.forEach(function (k, i) {
            var nm = k === "TIKA" ? "Tika" : "Zero Plus";
            if (hired(k)) addButton(slot + i, nm, function () { staffMenu(k); }, nm, k === "TIKA" ? "Tika runs the lab: egg harvests, embryos, healing and medicine." : "Zero Plus takes samples, heals you and sells fertility supplies.");
            else if (realCrew(k)) addButton(slot + i, "Hire " + (k === "TIKA" ? "Tika" : "Zero P."), function () { hireScene(k); }, "Hire " + nm, "Ask " + nm + " to leave the ship and work here in the lab.");
            else addDisabledButton(slot + i, "Hire " + (k === "TIKA" ? "Tika" : "Zero P."), "Hire " + nm, nm + " has to be on your crew first.");
        });
    }
    function hireScene(k) {
        P(hookStaff);
        doc = k; bStart();
        setHired(k, 1);
        if (k === "TIKA") output(parse(para(
            "You ask Tika whether she’d like to run the nursery’s new lab. Her eyes light up, quite literally. " + say("A real lab? With an ultrasound and a cryo freezer and everything? Oh, [pc.name], yes!"),
            "She’s moved in by the afternoon, hovering from cabinet to cabinet, labelling drawers and humming. " + say("I’ll take care of egg harvests and embryo transfers, and of course anyone who comes in hurt. I’ll have my usual medicine for sale, too."),
            "<b>Tika now works in the Bio-Sciences lab instead of on your ship.</b>"
        )));
        else output(parse(para(
            "You ask Zero Plus if she’d like a job at the nursery lab. She squeals and hugs you so hard your spine pops. " + say("A nurse job? For realsies? I’m gonna be the bestest nurse!"),
            "She has her station set up within the hour: a pink stool, a tray of empty bubbles and a little shelf of pills. " + say("I can take samples, patch people up, and I’ll sell Sterilex, Bubble Buddies, Fertite+ and Virine. Everything a cutie needs!"),
            "<b>Zero Plus now works in the Bio-Sciences lab instead of on your ship.</b>"
        )));
        P(function () { processTime(30); });
        next(function () { staffMenu(k); });
    }
    function staffMenu(k) {
        doc = k; bStart();
        var t = k === "TIKA";
        output(parse(t
            ? "Tika hovers up from her desk with a bright smile, a stylus tucked behind one ear. " + say("Hello, [pc.name]! What can I do for you today?")
            : "Zero Plus spins around on her pink stool and waves with both hands. " + say("Steelie! Hiii! Whatcha need?")));
        if (t) output(parse(statusLines()));
        clearMenu();
        var hurt = P(function () { return pc.HP() < pc.HPMax(); }, false);
        if (hurt) addButton(0, "Heal", function () { healScene(k); }, "Heal", "Get patched up.");
        else addDisabledButton(0, "Heal", "Heal", "You aren’t hurt.");
        addButton(1, "Shop", function () { openShop(k); }, "Shop", t ? "Healing poultices, First Aid Fuchsia and Immuno-Boosters." : "Sterilex, Bubble Buddies, Fertite+ and Virine.");
        if (t) {
            harvestButtons(2);
            addButton(4, "Embryos", embryoStart, "Embryos", "Fertilize eggs and transfer the embryos. " + money(LAB_TRANSFER_COST) + ". Gene tailoring is at Bianca’s clinic or with Dr. Lessau on Uveto.");
        } else addButton(2, "Samples", sampleMenu, "Samples", "Have Zero Plus collect a cum bubble from you or a lover.");
        addButton(5, "Pregnancies", pregList, "Pregnancies", "Who is carrying what.");
        addButton(13, "To the Ship", function () { sendBack(k); }, "To the Ship", "Send " + D() + " back to your ship’s crew.");
        addButton(14, "Back", bioBack);
    }
    function healScene(k) {
        bStart();
        output(parse(k === "TIKA"
            ? "Tika sits you down and goes over every cut and bruise with her spray bottle, then a neat Steele Tech bandage or two. " + say("There we are, right as rain! Please be careful out there.")
            : "Zero Plus has you lie back on the exam table and fusses over you, humming, her glasses flashing as she scans you. Something cool and tingly goes on every scrape, and her hands are warm and very thorough. " + say("All better! You’re like, totally shiny now.")));
        P(function () { pc.HP(pc.HPMax()); });
        P(function () { processTime(10); });
        next(function () { staffMenu(k); });
    }
    function openShop(k) {
        var items = SHOPS[k].map(function (n) { return P(function () { return Serialization.getClassByName(n); }, null); }).filter(function (c) { return typeof c === "function"; });
        shopping = k;
        var ok = P(function () { window.showShop({ items: items, shopkeeper: ch(k), shopReturn: function () { window.closeShop(); } }); return true; }, false);
        if (!ok) { shopping = null; bStart(); output("The shop isn’t open right now."); next(function () { staffMenu(k); }); }
    }
    function sendBack(k) {
        bStart();
        setHired(k, 0);
        output(parse(k === "TIKA"
            ? "You tell Tika the ship could use her again. She tidies her desk, leaves a neat note for the nursery staff, and hovers out after you. " + say("I’ll miss the lab, but I’ll miss you more!")
            : "You tell Zero Plus it’s time to come back to the ship. " + say("Yay! Roomies again!") + " She grabs her pink stool, thinks better of it, and skips out after you."));
        output("\n\n<b>" + D() + " is back on your crew.</b>");
        next(bioBack);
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
        var spec = room(ROOM_SPECIAL);
        if (spec && !spec[MARK]) {
            var so = spec.runOnEnter;
            spec.runOnEnter = function () {
                var r = typeof so === "function" ? so.apply(this, arguments) : false;
                if (!r && on()) P(incubatorHere);
                return r;
            };
            spec[MARK] = true;
        }
        return !!(cor && bio && glade);
    }

    /* ---------- Settings page ---------- */
    // Mod libraries: with TN_MenuKit loaded, settings lines become checkbox and dropdown rows.
    function kitPage(MK, L) {
        var out = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk != null) { if (buf.length) { out += MK.text(buf.join("\n")); buf = []; } out += x.mk; }
            else buf.push(x);
        });
        if (buf.length) out += MK.text(buf.join("\n"));
        return MK.page(out);
    }
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
            if (key === "term") MK.cycleTo(function () { mod.onAct("term"); }, function () { return String(settings.termDays); }, String(v), TERMS.length);
            
            MK.redraw(root, pageHtml(), function (r) { pageBind(r, mod); });
        });
    }
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see the nursery lab.";
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("Buy a storage freezer (" + money(FREEZER_COST) + ") and an insemination suite (" + money(IUI_COST) + ") from Briget at the Tavros nursery, or find a cordless freezer under the dead roots in Tarkus’ Scything Glade. Bianca does egg harvests (PreVF, then ExtraVF), samples, embryo transfers and, with Dr. Rewell, gene tailoring at her clinic. Or hire Tika (egg harvests, embryos, healing, medicine) and Zero Plus (samples, healing, fertility supplies) off your crew to work in the lab, where harvests cost 4,000 and transfers 2,000. Dr. Lessau on Uveto edits babies already on the way for 15,000.");
        L.push("<b>Lab staff:</b> " + (STAFF.filter(hired).map(function (k) { return k === "TIKA" ? "Tika" : "Zero Plus"; }).join(", ") || "None"));
        L.push("<b>Freezers:</b> " + freezers() + " (" + stored().length + " of " + spaces() + " spaces used)" + (num("TN_NIVF_FOUND") ? "; Tarkus freezer found" + (num("TN_NIVF_FITTED") ? " and fitted" : "") : ""));
        L.push("<b>Insemination suite:</b> " + (hasIUI() ? "Installed" : "Not yet"));
        L.push("<b>You pregnant (IVF):</b> " + (pcPregnant() ? who(pcInfo()) + ", " + Math.round(pcProgress() * 100) + "% of the way<button data-mod-act=\"pcend\">End Steele’s IVF Pregnancy</button>" : "No"));
        var o = lovers();
        L.push("<b>Lovers pregnant:</b> " + (Object.keys(o).length ? Object.keys(o).map(function (k) { return nameOf(k) + " (" + o[k].n + ")"; }).join(", ") : "None"));
        var inc = incubator();
        L.push("<b>Egg incubator</b> (Specialist Deck): " + (inc.length ? inc.map(function (e) { return whose(e.info) + " " + eggWord(e.n); }).join(", ") : "Empty"));
        L.push("<b>Children so far:</b> " + num("TN_NIVF_KIDS"));
        if (MK) L.push({ mk: MK.choose("term", "<b>Pregnancy length</b>", TERMS.map(function (d) { return [String(d), d + " days"]; }), String(settings.termDays), "For the next pregnancy.") });
        else L.push("<b>Pregnancy length:</b> " + settings.termDays + " days (for the next pregnancy)<button data-mod-act=\"term\">Change Length</button>");
        L.push("<b>Testing</b> (changes your save):<button data-mod-act=\"freezer\">Install Freezer</button><button data-mod-act=\"iui\">Install IUI Suite</button><button data-mod-act=\"pcskip\">Steele: Skip 30 Days</button><button data-mod-act=\"lskip\">Lovers and Incubator: Skip 30 Days</button>");
        L.push("Removing this mod? End Steele’s IVF pregnancy first, and take your bubbles out of the freezer.");
        if (MK) return kitPage(MK, L);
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
            onBind: pageBind,
            onAct: function (act) {
                if (act === "term") { settings.termDays = TERMS[(TERMS.indexOf(settings.termDays) + 1) % TERMS.length]; saveSettings(); return true; }
                if (!window.flags) return true;
                if (act === "freezer") setF("TN_NIVF_FREEZERS", Math.max(1, freezers()));
                if (act === "iui") { setF("TN_NIVF_FREEZERS", Math.max(1, freezers())); setF("TN_NIVF_IUI", 1); }
                if (act === "pcend") pcEnd();
                if (act === "pcskip") pcAdvance(30 * DAY);
                if (act === "lskip") { var o = lovers(); Object.keys(o).forEach(function (k) { o[k].s -= 30 * DAY; }); saveLovers(o); loverTick(); var ia = incubator(); ia.forEach(function (e) { e.s -= 30 * DAY; }); saveIncubator(ia); incubTick(); }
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
            ensureHandler: ensureHandler, pageHtml: pageHtml, staffMenu: staffMenu, hireScene: hireScene, sendBack: sendBack, hired: hired, realCrew: realCrew, openShop: openShop, healScene: healScene, hookStaff: hookStaff, isHarvestLover: isHarvestLover, harvestAsk: harvestAsk, curCrew: function () { return curCrew; }, doc: function () { return doc; }, birthScene: birthScene, freeLoverWombs: freeLoverWombs, cockLovers: cockLovers, room: room,
            lessauEntries: lessauEntries, gameEditable: gameEditable, gedits: gedits, gTick: gTick, hookChildren: hookChildren, isRahnType: isRahnType, editPick: editPick, editDo: editDo, edit: function () { return edit; }, lessauStart: lessauStart,
            isSly: isSly, incubator: incubator, incubate: incubate, incubTick: incubTick, incubatorMenu: incubatorMenu, harvestEggs: harvestEggs, embryoCarrier: embryoCarrier, fresh: fresh, entryLabel: entryLabel, pcBirth: pcBirth,
            isClone: isClone, cloneSex: cloneSex, cloneBirthScene: cloneBirthScene, lastClones: function () { return lastClones; }, pcSlotFree: pcSlotFree
        },
        // For TN_SelfClone: Steele's own egg and seed, conceived during self-sex.
        selfConceive: function (n) {
            if (!on() || pcPregnant()) return false;
            return pcImplant(n || 1, { mom: "PC", dad: "PC", carrier: "PC", how: "self", sex: cloneSex() });
        },
        pcCanCarry: function () { return pcSlotFree() >= 0; },
        // For TN_GastigothGenetics (and any other clinic): the same gene editing Lessau does, so the
        // edits, their rules (no rahn eggs) and how they reach the nursery stay in one place.
        gene: {
            cost: LESSAU_COST,
            ivf: function () { return editable(); },              // this mod's IVF babies on the way: { key, info, n }
            game: function () { return gameEditable(); },         // the game's own pregnancies: { game, key, slot, type, n, rahn, baby, done }
            tailor: function (ctx) { tailorMenu(ctx); },          // the Sex/Race/Eyes/Hair/Skin menu; ctx as tctx above
            text: tailorText, label: gLabel, count: gCount, typeLabel: typeLabel, nameOf: nameOf, isRahnType: isRahnType,
            saveIvf: function (key, t) { return saveEdit(key, t); },
            saveGame: function (g, t) { return saveGameEdit(g, t); },
            // A pregnancy the game keeps only in flags (Gastigoth's prisoners): o = { who, nb (baby-count flag),
            // timer (days flag), due (birth day), race (nursery race number), n, src }. Applied to the babies the
            // game files at term, then dropped.
            saveFlag: function (o, t) {
                if (!o || !o.who || !o.nb || f(o.nb) === undefined || typeof o.race !== "number") return false;
                var a = gedits();
                if (a.some(function (x) { return x.kind === "flag" && x.who === o.who; })) return false;
                a.push({ kind: "flag", who: o.who, nb: o.nb, timer: o.timer, due: Number(o.due) || 0, race: o.race, n: Number(o.n) || num(o.nb) || 1, src: o.src || "", t: t, ts: now() });
                saveGedits(a);
                return true;
            },
            flagEdit: function (who) { return gedits().filter(function (x) { return x.kind === "flag" && x.who === who; })[0] || null; }
        }
    };

    var tries = 0;
    function boot() {
        P(hookRooms); P(hookBianca); P(hookStaff); P(hookHarvestMenus); P(ensureHandler); P(hookChildren);
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () {
        P(hookRooms); P(hookBianca); P(hookStaff); P(hookHarvestMenus);
        if (!handler) P(ensureHandler);
        P(hookChildren);
        if (on()) { P(loverTick); P(incubTick); P(gTick); }
    }, 1000);
    dbg("loaded");
})();
