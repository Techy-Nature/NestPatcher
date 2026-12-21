/* TN Mind for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Reusable "mind" machinery: a per-save meter, an inner voice that comments in italic asides,
   choice locks and end states (warning scene, final form, takeover bad end). Library: no menu
   entry, no settings; the owning mod decides when each piece runs and keeps its own flags.

   API (window.tnMind):
     meter({flag, min 0, max 100, milestoneFlag, tiers [{at, name}], hints [[at, text], ...]})
         -> {get(), set(v), add(d), tier(), hint(v), milestone(map), resetMilestones(),
             pushBack(pc, {dayFlag, strong -10, weak -3})}
         value lives in flags[flag] (clamped, rounded). milestone(map): map = {25: text, 50: text}:
         the text of the highest level newly passed (remembered in flags[milestoneFlag]), or "".
         pushBack: once per game day (flags[dayFlag]), willpower roll clamp(wp*80, 15, 85)%:
         -> {already: true} | {ok: true|false} after adding strong/weak.
     willpowerChance(pc, scale, lo, hi, minus)  clamp(round(willpower/max * scale) - minus, lo, hi).
     chance(pct), pick(list), aside(text) (the blue italic aside, starting with a blank line).
     line(card, trigger, stage)   a voice card line: card.lines[trigger] is a list, or
                                  {low, high, final} (final falls back to high, then low).
     register(id, cfg) -> mind    cfg: {meter (a meter or its options), active() (mod on),
                                  enabled() (mind layer on), card() (the current voice card or
                                  null), isFinal(), rate() (chatter % per trigger), highAt 50,
                                  locks: {when() -> bool, card() -> card, title, fallback}}
         mind.meter, mind.stage() ("low" | "high" at highAt+ with the layer on | "final"),
         mind.line(trigger, card), mind.say(trigger) (aside or ""),
         mind.chatter(trigger, outFn, ambient) (adds ambient to the meter with the layer on and not
         final, then speaks at the chatter rate through outFn or output()).
     Locks: with cfg.locks, a tnEvents "button" listener disables choices that only lead the
         card's forbidden way (card.locks = {hard|nice|mischievous: true}; the handler source calls
         addHard( / addNice( / addMischievous( and no other leaning). Safety rules, always: never
         slot 14, never a non-function handler, never exits (Leave/Back/Next/Run/Fight/Continue/
         ...), never a mixed handler, so a scene always keeps a way out.
     warnScene({text, onHold, onPurge, onLetGo, holdTip, purgeTip, letGoTip})  Hold On / Purge /
         Let Go. onHold/onPurge return the result text (Next -> mainGameMenu); onLetGo runs the end.
     applyFinal(pc, final, statsFlag)  stats {raw stat: +n}, personality (+/-, clamped 0-100, the
         real change stored so undo is exact), perk/perkTip. Stored in flags[statsFlag].
     undoFinal(pc, statsFlag, perk)    exact reverse of applyFinal.
     finalScene({pc, final, statsFlag, before()})  clear screen, before(), applyFinal, final.text(pc).
     takeover({pages, n, pc, before()}) page n of a bad end; Next pages, then badEnd("GAME OVER").
   Uses tnEvents (locks) when TN_Events is loaded. */
(function () {
    "use strict";
    if (window.tnMind && window.tnMind.version) return;

    function b(s) { return "<b>" + s + "</b>"; }
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function flags() { return window.flags; }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function chance(pct) { return Math.random() * 100 < pct; }
    function out(s) { if (s) P(function () { window.output(s); }); }
    function toMain() { P(function () { window.mainGameMenu(); }); }
    function pick(list) { return list && list.length ? list[Math.floor(Math.random() * list.length)] : ""; }
    function aside(text) {
        return text ? '\n\n<span style="font-style:italic;color:#7fb2e5">' + text + "</span>" : "";
    }
    function line(card, trigger, stage) {
        var l = card && card.lines && card.lines[trigger];
        if (!l) return "";
        if (Array.isArray(l)) return pick(l);
        var s = stage || "low";
        return pick(l[s] || (s === "final" && l.high) || l.low || l.high || []);
    }
    function willpowerChance(pc, scale, lo, hi, minus) {
        var wp = P(function () { return pc.willpower() / Math.max(1, pc.willpowerMax()); }, 0.3);
        return clamp(Math.round(wp * scale) - (minus || 0), lo, hi);
    }

    // ---------------------------------------------------------------------------
    // Meter
    // ---------------------------------------------------------------------------
    var HINTS = [[90, "overwhelming"], [75, "strong"], [50, "insistent"], [25, "present"], [Number.MIN_VALUE, "faint"], [-Infinity, "quiet"]];
    function meter(o) {
        o = o || {};
        var min = o.min === undefined ? 0 : o.min, max = o.max === undefined ? 100 : o.max;
        var m = {
            flag: o.flag,
            get: function () { return clamp(Number(P(function () { return flags()[o.flag]; }, 0)) || 0, min, max); },
            set: function (v) { var f = flags(); if (f) f[o.flag] = clamp(Math.round(v), min, max); },
            add: function (d) { m.set(m.get() + d); },
            tier: function () {
                var v = m.get(), t = null;
                (o.tiers || []).forEach(function (x) { if (v >= x.at && (!t || x.at >= t.at)) t = x; });
                return t;
            },
            hint: function (v) {
                if (v === undefined) v = m.get();
                var h = o.hints || HINTS;
                for (var i = 0; i < h.length; i++) if (v >= h[i][0]) return h[i][1];
                return "";
            },
            // The text of the highest milestone newly passed, or "".
            milestone: function (map) {
                var f = flags(), seen = Number(f[o.milestoneFlag]) || 0, d = m.get(), msg = "";
                Object.keys(map || {}).map(Number).filter(isFinite).sort(function (a, c) { return a - c; }).forEach(function (lv) {
                    if (d >= lv && seen < lv && map[lv]) { msg = map[lv]; seen = lv; }
                });
                f[o.milestoneFlag] = seen;
                return msg;
            },
            resetMilestones: function () { var f = flags(); if (f) delete f[o.milestoneFlag]; },
            // Once per game day: a willpower roll pushes the meter down.
            pushBack: function (pc, po) {
                po = po || {};
                var f = flags(), today = Number(window.days) || 0;
                if (Number(f[po.dayFlag]) === today) return { already: true };
                f[po.dayFlag] = today;
                if (chance(willpowerChance(pc, 80, 15, 85))) { m.add(po.strong === undefined ? -10 : po.strong); return { ok: true }; }
                m.add(po.weak === undefined ? -3 : po.weak); return { ok: false };
            }
        };
        return m;
    }

    // ---------------------------------------------------------------------------
    // Locks
    // ---------------------------------------------------------------------------
    var EXITS = /^(leave|back|next|run|flee|escape|fight|continue|done|exit|cancel|nevermind|never mind|no|yes|ok)$/i;
    var LEANINGS = ["addHard(", "addNice(", "addMischievous("];
    function safeToLock(slot, caption, fn) {
        return typeof fn === "function" && slot !== 14 && !EXITS.test(String(caption || "").trim());
    }
    // true if the handler only leads the forbidden way
    function leaningLock(locks, fn) {
        if (!locks) return false;
        var forbid = locks.hard ? "addHard(" : locks.nice ? "addNice(" : locks.mischievous ? "addMischievous(" : null;
        if (!forbid) return false;
        var src = P(function () { return Function.prototype.toString.call(fn); }, "");
        if (src.indexOf(forbid) < 0) return false;
        // mixed handlers (the same button can go several ways) stay open
        return !LEANINGS.some(function (k) { return k !== forbid && src.indexOf(k) >= 0; });
    }

    // ---------------------------------------------------------------------------
    // Registered minds
    // ---------------------------------------------------------------------------
    var minds = {};
    function call(fn, dflt) { return typeof fn === "function" ? P(fn, dflt) : dflt; }
    function register(id, cfg) {
        var m = cfg.meter && typeof cfg.meter.get === "function" ? cfg.meter : meter(cfg.meter);
        var highAt = cfg.highAt === undefined ? 50 : cfg.highAt;
        var mind = {
            id: id,
            meter: m,
            active: function () { return call(cfg.active, true) !== false; },
            enabled: function () { return !!call(cfg.enabled, false); },
            isFinal: function () { return !!call(cfg.isFinal, false); },
            card: function () { return call(cfg.card, null); },
            stage: function () { return mind.isFinal() ? "final" : (mind.enabled() && m.get() >= highAt ? "high" : "low"); },
            line: function (trigger, card) { return line(card || mind.card(), trigger, mind.stage()); },
            say: function (trigger) {
                if (!mind.active()) return "";
                var c = mind.card();
                return c ? aside(mind.line(trigger, c)) : "";
            },
            chatter: function (trigger, outFn, ambient) {
                if (!mind.active() || !mind.card()) return;
                if (mind.enabled() && !mind.isFinal() && ambient) m.add(ambient);
                if (!chance(Number(call(cfg.rate, 0)) || 0)) return;
                var s = mind.say(trigger);
                if (!s) return;
                P(function () { (typeof outFn === "function" ? outFn : window.output)(s); });
            }
        };
        if (cfg.locks) {
            mind.lockFor = function (slot, caption, fn) {
                if (!safeToLock(slot, caption, fn)) return null;
                var L = cfg.locks, card = call(L.card, null) || mind.card();
                if (!card || !card.locks || !mind.active() || !call(L.when, false)) return null;
                if (!leaningLock(card.locks, fn)) return null;
                return { title: L.title || "Not You", text: line(card, "lockDialogue", mind.stage()) || L.fallback || "That's not who you are." };
            };
            mind._lockListener = function (slot, caption, fn) { return mind.lockFor(slot, caption, fn); };
            (function attach(tries) {
                var ev = window.tnEvents;
                if (ev && typeof ev.on === "function") { ev.on("button", mind._lockListener, { owner: "tnMind:" + id }); return; }
                if (tries < 120) setTimeout(function () { attach(tries + 1); }, 500);
            })(0);
        }
        minds[id] = mind;
        return mind;
    }

    // ---------------------------------------------------------------------------
    // End states
    // ---------------------------------------------------------------------------
    function screen() { window.clearOutput(); try { window.author("TN"); } catch (e) {} }
    function warnScene(o) {
        screen();
        out(o.text);
        window.clearMenu();
        window.addButton(0, "Hold On", function () {
            window.clearOutput(); out(o.onHold());
            window.clearMenu(); window.addButton(0, "Next", toMain);
        }, "Hold On", o.holdTip || "Push back a little.");
        window.addButton(1, "Purge", function () {
            window.clearOutput(); out(o.onPurge());
            window.clearMenu(); window.addButton(0, "Next", toMain);
        }, "Purge", o.purgeTip || "Send it away for good.");
        window.addButton(2, "Let Go", function () { o.onLetGo(); }, "Let Go", o.letGoTip || "Let it happen.");
    }
    function applyFinal(pc, fin, statsFlag) {
        var applied = {};
        Object.keys(fin.stats || {}).forEach(function (k) { if (typeof pc[k] === "number") { pc[k] += fin.stats[k]; applied[k] = fin.stats[k]; } });
        if (fin.personality) P(function () {
            var before = isFinite(Number(pc.personality)) ? Number(pc.personality) : 50;
            pc.personality = clamp(before + fin.personality, 0, 100);
            applied.personality = pc.personality - before; // the real change, so undo is exact
        });
        flags()[statsFlag] = JSON.stringify(applied);
        P(function () { pc.createPerk(fin.perk, 0, 0, 0, 0, fin.perkTip); });
        return applied;
    }
    function undoFinal(pc, statsFlag, perk) {
        var f = flags(), st = P(function () { return JSON.parse(f[statsFlag]); }, {}) || {};
        Object.keys(st).forEach(function (k) { if (isFinite(Number(pc[k]))) pc[k] = Number(pc[k]) - st[k]; });
        if (st.personality !== undefined) pc.personality = clamp(pc.personality, 0, 100);
        if (perk) P(function () { pc.removePerk(perk); });
        delete f[statsFlag];
        return true;
    }
    function finalScene(o) {
        screen();
        if (typeof o.before === "function") o.before();
        applyFinal(o.pc, o.final, o.statsFlag);
        out(o.final.text(o.pc));
        window.clearMenu(); window.addButton(0, "Next", toMain);
    }
    function takeover(o) {
        var n = o.n || 0;
        screen();
        if (n === 0 && typeof o.before === "function") o.before();
        out(o.pages[n](o.pc));
        window.clearMenu();
        if (n + 1 < o.pages.length) window.addButton(0, "Next", function () { takeover({ pages: o.pages, n: n + 1, pc: o.pc }); });
        else P(function () { window.badEnd("GAME OVER"); });
    }

    window.tnMind = {
        version: "3.3",
        meter: meter,
        register: register,
        get: function (id) { return minds[id] || null; },
        willpowerChance: willpowerChance,
        chance: chance,
        clamp: clamp,
        pick: pick,
        aside: aside,
        line: line,
        safeToLock: safeToLock,
        leaningLock: leaningLock,
        warnScene: warnScene,
        applyFinal: applyFinal,
        undoFinal: undoFinal,
        finalScene: finalScene,
        takeover: takeover,
        b: b
    };
})();
