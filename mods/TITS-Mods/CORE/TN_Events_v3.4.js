/* TN Events for Trials in Tainted Space (Modv3.4, checked against 0.9.169).
   A shared event bus for the game hooks in TN_Events_v3.4.mod, so content mods listen to events
   instead of each patching the game. Library: no menu entry, no settings, no game changes of its
   own. Without the .mod the bus still loads; nothing emits the game events.

   API (window.tnEvents):
     on(name, fn, opts)   add a listener; opts.priority (lower runs first, default 50),
                          opts.owner (a label for debugging). Returns fn.
     off(name, fn)        remove it.
     emit(name, ...args)  call every listener (errors are caught); returns the array of results.
     queueWake(textOrFn)  queue a wake-up scene, shown at the start of the next mainGameMenu().
                          Text is kept in the save (flags.TN_EVENTS_WAKE); consecutive texts are
                          shown together on one screen with a Next button. A function is kept in
                          memory for the current save only; it is called as fn() and returns true
                          if it took over the screen (the rest of the queue waits for the next
                          mainGameMenu()).
     vendorMenuSeen(id)   true once the vendor menu hook has run for that vendor this session.
     version              "3.4"

   Events and listener contracts:
     "appearance" (creature, isPc)  return text; all results are concatenated, in priority order.
     "combatStart" (outFn), "combatWin", "combatLoss", "fly"  ambient; outFn prints into combat.
     "sleep" ()                     once per night (sleepHeal can run twice; deduped by game time,
                                    4 hours, flags.TN_EVENTS_LAST_SLEEP).
     "wake" ()                      after the wake queue is empty, at the start of mainGameMenu();
                                    return true to take over the screen (first true wins).
     "shopList" (vendorId, list)    push item classes into / remove them from a vendor's Buy list.
     "vendorMenu" (vendorId, addButtonAt, back)
                                    addButtonAt(caption, fn, tipTitle, tip) puts a button in the
                                    one reserved slot next to the vendor's Buy button. Only one
                                    button fits: the first listener to call it wins (lowest
                                    priority value, then load order); later calls return false.
     "button" (slot, caption, fn)   called for every ui.addButton. Return null to leave it, or a
                                    decision: {title, text} disables the button with that tooltip;
                                    {caption, fn} replaces caption/handler. First non-null wins.
                                    Safety rules (exits, slot 14) are the listener's job: see
                                    TN_Mind's locks.

   Entry points called by the .mod (each falls back to the game's behaviour on any error):
     tnEventsAppearance, tnEventsEmit, tnEventsSleep, tnEventsWake, tnEventsShopList,
     tnEventsVendorMenu, tnEventsButton. */
(function () {
    "use strict";
    if (window.tnEvents && window.tnEvents.version) return;

    var VERSION = "3.4";
    var listeners = {}; // name -> [{fn, priority, owner, seq}]
    var seq = 0;
    var vendorSeen = {};

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function warn(name, err) {
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Events] " + name + ": " + String(err && err.message || err)); } catch (e) {}
    }
    function list(name) { return (listeners[name] || []).slice(); }

    function on(name, fn, opts) {
        if (typeof fn !== "function") return fn;
        opts = opts || {};
        var l = listeners[name] = listeners[name] || [];
        if (l.some(function (x) { return x.fn === fn; })) return fn;
        l.push({ fn: fn, priority: typeof opts.priority === "number" ? opts.priority : 50, owner: opts.owner || "", seq: seq++ });
        l.sort(function (a, b) { return a.priority - b.priority || a.seq - b.seq; });
        return fn;
    }
    function off(name, fn) {
        if (!listeners[name]) return;
        listeners[name] = listeners[name].filter(function (x) { return x.fn !== fn; });
    }
    function emit(name) {
        var args = Array.prototype.slice.call(arguments, 1), res = [];
        list(name).forEach(function (x) {
            try { res.push(x.fn.apply(null, args)); } catch (err) { warn(name, err); res.push(undefined); }
        });
        return res;
    }
    // First non-null result, stopping there.
    function first(name, args) {
        var l = list(name);
        for (var i = 0; i < l.length; i++) {
            var r;
            try { r = l[i].fn.apply(null, args); } catch (err) { warn(name, err); r = null; }
            if (r !== null && r !== undefined && r !== false) return r;
        }
        return null;
    }

    // ---------------------------------------------------------------------------
    // Wake-up queue
    // ---------------------------------------------------------------------------
    var fnQueue = []; // {fn, flagsRef, order}
    var order = 0;
    var SESSION = String(Date.now()) + Math.random().toString(36).slice(2, 6);
    function flags() { return window.flags; }
    function textQueue(f) {
        var q = f && f.TN_EVENTS_WAKE;
        if (!q) return [];
        if (typeof q === "string") q = P(function () { return JSON.parse(q); }, [q]);
        return Array.isArray(q) ? q : [];
    }
    function queueWake(item) {
        var f = flags();
        if (!f || !item) return false;
        if (typeof item === "function") { fnQueue.push({ fn: item, flagsRef: f, order: order++ }); return true; }
        var q = textQueue(f);
        q.push({ t: String(item), o: order++, s: SESSION });
        f.TN_EVENTS_WAKE = JSON.stringify(q);
        return true;
    }
    function toMain() { P(function () { window.mainGameMenu(); }); }
    // Called at the start of mainGameMenu(). Returns true if it took over the screen.
    function wake() {
        var f = flags();
        if (!f) return false;
        fnQueue = fnQueue.filter(function (x) { return x.flagsRef === f; }); // another save was loaded
        for (;;) {
            // Entries run oldest first. Texts kept in a save from an earlier session have no
            // live order number (order restarts each session), so they count as oldest.
            var texts = textQueue(f).map(function (x) { return typeof x === "string" ? { t: x, o: -1 } : x.s === SESSION ? x : { t: x.t, o: -1 }; });
            var nextFn = fnQueue[0];
            var fnOrder = nextFn ? nextFn.order : Infinity;
            if (texts.length && !(texts[0].o >= 0 && texts[0].o > fnOrder)) {
                var shown = texts.filter(function (x) { return !(x.o >= 0 && x.o > fnOrder); });
                var rest = texts.filter(function (x) { return x.o >= 0 && x.o > fnOrder; });
                if (rest.length) f.TN_EVENTS_WAKE = JSON.stringify(rest); else delete f.TN_EVENTS_WAKE;
                var text = shown.map(function (x) { return x.t; }).filter(Boolean).join("\n\n");
                if (!text) continue;
                window.clearOutput();
                try { window.author("TN"); } catch (e) {}
                window.output(text);
                window.clearMenu();
                window.addButton(0, "Next", toMain);
                return true;
            }
            if (nextFn) {
                fnQueue.shift();
                var took = false;
                try { took = nextFn.fn() === true; } catch (err) { warn("wake", err); }
                if (took) return true;
                continue;
            }
            break;
        }
        return first("wake", []) === true;
    }

    // ---------------------------------------------------------------------------
    // Sleep, deduped per night
    // ---------------------------------------------------------------------------
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function sleep() {
        var f = flags();
        if (!f || !window.pc) return;
        // sleepHeal can run more than once in one sleep: count a night once per 4 hours
        var t = now(), last = Number(f.TN_EVENTS_LAST_SLEEP);
        if (t && last && t - last < 240 && t >= last) return;
        f.TN_EVENTS_LAST_SLEEP = t;
        emit("sleep");
    }

    // ---------------------------------------------------------------------------
    // Vendor menu: one reserved slot
    // ---------------------------------------------------------------------------
    function vendorMenu(vendorId, slot, back) {
        vendorSeen[vendorId] = true;
        var used = false;
        function addButtonAt(caption, fn, tipTitle, tip) {
            if (used || typeof fn !== "function") return false;
            used = true;
            window.addButton(slot, caption, fn, tipTitle, tip);
            return true;
        }
        emit("vendorMenu", vendorId, addButtonAt, back);
    }

    window.tnEvents = {
        version: VERSION,
        on: on,
        off: off,
        emit: emit,
        queueWake: queueWake,
        vendorMenuSeen: function (id) { return !!vendorSeen[id]; },
        _listeners: function (name) { return list(name).map(function (x) { return { owner: x.owner, priority: x.priority }; }); }
    };

    // Entry points for TN_Events_v3.4.mod.
    window.tnEventsAppearance = function (creature, isPc) {
        return P(function () {
            return emit("appearance", creature, isPc).filter(function (s) { return typeof s === "string" && s; }).join("");
        }, "");
    };
    window.tnEventsEmit = function (name, outFn) { P(function () { emit(name, outFn); }); };
    window.tnEventsSleep = function () { P(sleep); };
    window.tnEventsWake = function () { return P(wake, false) === true; };
    window.tnEventsShopList = function (vendorId, l) { P(function () { if (Array.isArray(l)) emit("shopList", vendorId, l); }); };
    window.tnEventsVendorMenu = function (vendorId, slot, back) { P(function () { vendorMenu(vendorId, slot, back); }); };
    window.tnEventsButton = function (slot, caption, fn) {
        if (!listeners.button || !listeners.button.length) return null;
        return P(function () {
            var r = first("button", [slot, caption, fn]);
            return r && typeof r === "object" ? r : null;
        }, null);
    };
})();
