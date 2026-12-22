/* TN BodyTF for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Data-driven body transformation: move the player's body toward a target, a few parts at a time,
   through the game's own "...Unlocked()" checks, with a snapshot to revert to and two-tone
   markings the game itself doesn't have. Library: no menu entry, no settings.

   A target is {parts: [...], text: {...}}: parts in the order they change, each {part, ...}:
     ears {type, flags}  tail {type, count, flags}  skin {type, flags, tone}  fur {color}
     face {type, flags}  eyes {type, color}  arms {type, flags}  legs {type, flags} (two legs)
     hair {color, length}  scales {color}  wings {type, count}  horns {count, length, type}
     antennae {type}  beard {length, style}  tongue {type}  markings {color, areas}
     build {tallness, tone, thickness: [min, max]}  cock {type}  vagina {type}
   Types/flags are GLOBAL constant names ("TYPE_VULPINE", "FLAG_FURRED"), looked up when used.
   text: per-part prose, either an object {ears: fn(pc, t, extra), ...} or one function
   (part, pc, t, extra). extra: tail -> had a tail; legs -> old leg count; build -> list of change
   phrases; cock/vagina -> {index, before, sheathed}. Missing text falls back to a plain line.

   API (window.tnBodyTF):
     owner(id, {snapshotFlag, markingsFlag, active()})  register an owner. Flags default to
                            TN_BODYTF_SNAPSHOT_<id> / TN_BODYTF_MARKINGS_<id>. active() gates its
                            Appearance markings line.
     step(pc, target, max, ownerId)   up to max changes -> {messages, blocked, complete}.
     isComplete(pc, target)           every part matches or is blocked by the game.
     buildSteps(pc, t), stepToward(v, range, min)   the build helper (a third of the gap per step).
     snapshot(pc, ownerId)  save the body once (no-op if one exists). hasSnapshot(ownerId).
     revert(pc, ownerId)    restore it (parts, genitals, build, markings) and drop the snapshot.
     markings(ownerId)      the stored {color, areas} or null.
     markingsLine(pc, ownerId)  the Appearance sentence (also added via tnEvents "appearance").
     PARTS                  the handlers: {done(pc,t), can(pc,t), apply(pc,t,target,ownerId)}.
     util                   {listText, sameList, unlocked, G, Gs}
   Hooks: listens to tnEvents "appearance" (priority 10) when TN_Events is loaded. */
(function () {
    "use strict";
    if (window.tnBodyTF && window.tnBodyTF.version) return;

    function b(s) { return "<b>" + s + "</b>"; }
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function G(key) { return P(function () { return window.GLOBAL[key]; }, undefined); }
    function Gs(keys) { return (keys || []).map(G).filter(function (v) { return v !== undefined; }); }
    function flags() { return window.flags; }
    // A game "...Unlocked(...)" check. Parts with no such check in the game are allowed.
    function unlocked(pc, fn) {
        if (typeof pc[fn] !== "function") return true;
        var args = Array.prototype.slice.call(arguments, 2);
        return P(function () { return pc[fn].apply(pc, args) !== false; }, true);
    }
    function listText(a) {
        a = (a || []).slice();
        if (a.length < 2) return a.join("");
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function capFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function sameList(a, c) {
        a = (a || []).slice().sort(); c = (c || []).slice().sort();
        return a.length === c.length && a.every(function (v, i) { return v === c[i]; });
    }

    // ---------------------------------------------------------------------------
    // Owners
    // ---------------------------------------------------------------------------
    var owners = {};
    function ownerOf(id) {
        id = id || "default";
        if (!owners[id]) owners[id] = { id: id };
        var o = owners[id];
        return {
            id: id,
            snapshotFlag: o.snapshotFlag || "TN_BODYTF_SNAPSHOT_" + id,
            markingsFlag: o.markingsFlag || "TN_BODYTF_MARKINGS_" + id,
            active: typeof o.active === "function" ? o.active : function () { return true; }
        };
    }
    function owner(id, cfg) {
        owners[id] = { id: id, snapshotFlag: cfg && cfg.snapshotFlag, markingsFlag: cfg && cfg.markingsFlag, active: cfg && cfg.active };
        return ownerOf(id);
    }
    function markings(ownerId) {
        var fl = ownerOf(ownerId).markingsFlag;
        return P(function () { return JSON.parse(flags()[fl]); }, null);
    }

    // The caller's prose for a part, or null.
    function say(target, key, pc, t, extra) {
        var tx = target && target.text;
        if (typeof tx === "function") return P(function () { return tx(key, pc, t, extra); }, null) || null;
        var f = tx && tx[key];
        return typeof f === "function" ? f(pc, t, extra) : null;
    }

    // ---------------------------------------------------------------------------
    // Part handlers: done(pc, t) = already matches; can(pc, t) = the game allows it;
    // apply(pc, t, target, ownerId) changes it and returns the message.
    // ---------------------------------------------------------------------------
    function inRange(v, r) { return !r || (v >= r[0] && v <= r[1]); }
    function cockIdx(pc, t) {
        for (var i = 0; i < (pc.cocks || []).length; i++) {
            if (pc.cocks[i].cType !== G(t.type) && unlocked(pc, "cockTypeUnlocked", i, G(t.type))) return i;
        }
        return -1;
    }
    function vagIdx(pc, t) {
        for (var i = 0; i < (pc.vaginas || []).length; i++) {
            if (pc.vaginas[i].type !== G(t.type) && unlocked(pc, "vaginaTypeUnlocked", i, G(t.type))) return i;
        }
        return -1;
    }
    var PARTS = {
        ears: {
            done: function (pc, t) { return pc.earType === G(t.type) && sameList(pc.earFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t, p) {
                pc.earType = G(t.type); pc.earFlags = Gs(t.flags);
                return say(p, "ears", pc, t) || "Your ears reshape themselves. " + b("Your ears have changed!");
            }
        },
        tail: {
            done: function (pc, t) { return pc.tailType === G(t.type) && pc.tailCount === t.count && sameList(pc.tailFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (P(function () { return pc.hasParasiteTail(); }, false)) return false; // leave parasite tails alone
                if (P(function () { return pc.tailGenital; }, 0)) return false;          // and tail genitals
                return unlocked(pc, "tailTypeUnlocked", G(t.type)) && unlocked(pc, "tailCountUnlocked", t.count);
            },
            apply: function (pc, t, p) {
                var had = pc.tailCount > 0;
                var msg = say(p, "tail", pc, t, had);
                pc.tailType = G(t.type); pc.tailCount = t.count; pc.tailFlags = Gs(t.flags);
                return msg || "Your tail changes shape. " + b("Your tail has changed!");
            }
        },
        skin: {
            done: function (pc, t) { return pc.skinType === G(t.type) && (!t.tone || pc.skinTone === t.tone); },
            can: function (pc, t) { return unlocked(pc, "skinTypeUnlocked", G(t.type)) && (!t.tone || unlocked(pc, "skinToneUnlocked", t.tone)); },
            apply: function (pc, t, p) { pc.skinType = G(t.type); pc.skinFlags = Gs(t.flags); if (t.tone) pc.skinTone = t.tone; return say(p, "skin", pc, t) || "Your skin changes. " + b("Your skin has changed!"); }
        },
        fur: {
            done: function (pc, t) { return pc.furColor === t.color; },
            can: function (pc, t) { return unlocked(pc, "furColorUnlocked", t.color); },
            apply: function (pc, t, p) { pc.furColor = t.color; return say(p, "fur", pc, t) || "Your fur turns " + t.color + ". " + b("Your fur is now " + t.color + "!"); }
        },
        face: {
            done: function (pc, t) { return pc.faceType === G(t.type) && Gs(t.flags).every(function (f) { return pc.hasFaceFlag(f); }); },
            can: function () { return true; },
            apply: function (pc, t, p) {
                pc.faceType = G(t.type);
                Gs(t.flags).forEach(function (f) { if (!pc.hasFaceFlag(f)) pc.addFaceFlag(f); });
                return say(p, "face", pc, t) || "Your face reshapes itself. " + b("Your face has changed!");
            }
        },
        eyes: {
            done: function (pc, t) { return pc.eyeType === G(t.type) && pc.eyeColor === t.color; },
            can: function (pc, t) {
                return (pc.eyeType === G(t.type) || unlocked(pc, "eyeTypeUnlocked", G(t.type))) &&
                    (pc.eyeColor === t.color || unlocked(pc, "eyeColorUnlocked", t.color));
            },
            apply: function (pc, t, p) { pc.eyeType = G(t.type); pc.eyeColor = t.color; return say(p, "eyes", pc, t) || "Your eyes change. " + b("Your eyes are now " + t.color + "!"); }
        },
        arms: {
            done: function (pc, t) { return pc.armType === G(t.type) && sameList(pc.armFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.armType = G(t.type); pc.armFlags = Gs(t.flags); return say(p, "arms", pc, t) || "Your arms change. " + b("Your arms have changed!"); }
        },
        legs: {
            done: function (pc, t) { return pc.legType === G(t.type) && pc.legCount === 2 && sameList(pc.legFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (!unlocked(pc, "legTypeUnlocked", G(t.type))) return false;
                return pc.legCount === 2 || unlocked(pc, "legCountUnlocked", 2);
            },
            apply: function (pc, t, p) {
                var had = pc.legCount;
                pc.legCount = 2; pc.genitalSpot = 0;
                pc.legType = G(t.type); pc.legFlags = Gs(t.flags);
                return say(p, "legs", pc, t, had) || "Your legs change. " + b("Your legs have changed!");
            }
        },
        markings: {
            done: function (pc, t, p, ownerId) {
                var m = markings(ownerId);
                return !!m && m.color === t.color && sameList(m.areas, t.areas);
            },
            // markings sit on fur/scales/feathers/chitin/goo: wait until the skin can carry them
            can: function (pc) { return Gs(["SKIN_TYPE_FUR", "SKIN_TYPE_SCALES", "SKIN_TYPE_FEATHERS", "SKIN_TYPE_CHITIN", "SKIN_TYPE_GOO"]).indexOf(pc.skinType) >= 0; },
            apply: function (pc, t, p, ownerId) {
                flags()[ownerOf(ownerId).markingsFlag] = JSON.stringify({ color: t.color, areas: t.areas.slice() });
                var base = pc.skinType === G("SKIN_TYPE_FUR") ? "fur" : pc.skinType === G("SKIN_TYPE_SCALES") ? "scales" : "covering";
                return say(p, "markings", pc, t) || "Patches of your " + base + " fade to " + t.color + ". " + b("You now have " + t.color + " markings!");
            }
        },
        hair: {
            done: function (pc, t) { return pc.hairColor === t.color && (t.length === undefined || pc.hairLength === t.length); },
            can: function (pc, t) { return unlocked(pc, "hairColorUnlocked", t.color) && (t.length === undefined || unlocked(pc, "hairLengthUnlocked", t.length)); },
            apply: function (pc, t, p) { pc.hairColor = t.color; if (t.length !== undefined) pc.hairLength = t.length; return say(p, "hair", pc, t) || "Your hair turns " + t.color + ". " + b("Your hair is now " + t.color + "!"); }
        },
        scales: {
            done: function (pc, t) { return pc.scaleColor === t.color; },
            can: function (pc, t) { return unlocked(pc, "scaleColorUnlocked", t.color); },
            apply: function (pc, t, p) { pc.scaleColor = t.color; return say(p, "scales", pc, t) || "Your scales change. " + b("Your scales are now " + t.color + "!"); }
        },
        wings: {
            done: function (pc, t) { return pc.wingType === (G(t.type) || 0) && pc.wingCount === (t.count || 1); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.wingType = G(t.type) || 0; pc.wingCount = t.count || 1; return say(p, "wings", pc, t) || "Wings unfold from your back. " + b("You now have wings!"); }
        },
        horns: {
            done: function (pc, t) {
                var want = t.count || 2;
                return pc.horns === want && pc.hornLength === (t.length || 0) && (!t.type || pc.hornType === G(t.type));
            },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.horns = t.count || 2; pc.hornLength = t.length || 0; if (t.type) pc.hornType = G(t.type); return say(p, "horns", pc, t) || "Horns push up from your head. " + b("You now have horns!"); }
        },
        antennae: {
            done: function (pc, t) { return pc.antennaeType === (G(t.type) || 0); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.antennaeType = G(t.type) || 0; return say(p, "antennae", pc, t) || "Antennae sprout from your head. " + b("You now have antennae!"); }
        },
        beard: {
            done: function (pc, t) { return pc.beardLength === (t.length || 0) && (t.style === undefined || pc.beardStyle === t.style); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.beardLength = t.length || 0; if (t.style !== undefined) pc.beardStyle = t.style; return say(p, "beard", pc, t) || "A beard grows in. " + b("You now have a beard!"); }
        },
        tongue: {
            done: function (pc, t) { return pc.tongueType === G(t.type); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.tongueType = G(t.type); return say(p, "tongue", pc, t) || "Your tongue changes. " + b("Your tongue has changed!"); }
        },
        // tallness in inches; tone/thickness 0-100. One step per dose toward each range.
        build: {
            done: function (pc, t) { return inRange(pc.tallness, t.tallness) && inRange(pc.tone, t.tone) && inRange(pc.thickness, t.thickness); },
            can: function (pc, t) { return buildSteps(pc, t).length > 0; },
            apply: function (pc, t, p) {
                var ch = [];
                buildSteps(pc, t).forEach(function (s) {
                    if (s.stat === "tallness") pc.tallness += s.d;
                    else if (s.stat === "tone") P(function () { pc.modTone(s.d, false); });
                    else P(function () { pc.modThickness(s.d, false); });
                    ch.push(s.text);
                });
                return say(p, "build", pc, t, ch) || capFirst(listText(ch)) + ". " + b("Your build has changed!");
            }
        },
        cock: {
            done: function (pc, t) { return (pc.cocks || []).every(function (c) { return c.cType === G(t.type); }); },
            can: function (pc, t) { return cockIdx(pc, t) >= 0; },
            apply: function (pc, t, p) {
                var i = cockIdx(pc, t);
                var info = { index: i, before: P(function () { return pc.cockDescript(i); }, "cock"), sheathed: P(function () { return pc.hasSheath(i); }, false) };
                pc.shiftCock(i, G(t.type));
                return say(p, "cock", pc, t, info) || "Your " + info.before + " changes shape. " + b("Your cock has changed!");
            }
        },
        vagina: {
            done: function (pc, t) { return (pc.vaginas || []).every(function (v) { return v.type === G(t.type); }); },
            can: function (pc, t) { return vagIdx(pc, t) >= 0; },
            apply: function (pc, t, p) {
                var i = vagIdx(pc, t);
                var info = { index: i, before: P(function () { return pc.vaginaDescript(i); }, "pussy") };
                pc.shiftVagina(i, G(t.type));
                return say(p, "vagina", pc, t, info) || "Your " + info.before + " changes shape. " + b("Your pussy has changed!");
            }
        }
    };
    // One step toward range r: a third of the gap, at least min, never past the range.
    function stepToward(v, r, min) {
        var gap = v < r[0] ? r[0] - v : v - r[1];
        return (v < r[0] ? 1 : -1) * Math.min(gap, Math.max(min, Math.ceil(gap / 3)));
    }
    function buildSteps(pc, t) {
        var s = [];
        if (t.tallness && !inRange(pc.tallness, t.tallness)) {
            var d = stepToward(pc.tallness, t.tallness, 3);
            if (unlocked(pc, "tallnessUnlocked", pc.tallness + d)) s.push({ stat: "tallness", d: d, text: d > 0 ? "you stretch a little taller" : "you settle a little shorter" });
        }
        if (t.tone && !inRange(pc.tone, t.tone)) {
            var dt = stepToward(pc.tone, t.tone, 10);
            if (unlocked(pc, "toneUnlocked", pc.tone + dt)) s.push({ stat: "tone", d: dt, text: dt > 0 ? "your muscles firm up" : "your muscles loosen and lengthen" });
        }
        if (t.thickness && !inRange(pc.thickness, t.thickness)) {
            var dk = stepToward(pc.thickness, t.thickness, 10);
            if (unlocked(pc, "thicknessUnlocked", pc.thickness + dk)) s.push({ stat: "thickness", d: dk, text: dk > 0 ? "your frame fills out" : "your frame slims down" });
        }
        return s;
    }

    // ---------------------------------------------------------------------------
    // Engine: one pass = up to max changes. Returns { messages, blocked, complete }.
    // ---------------------------------------------------------------------------
    function step(pc, target, max, ownerId) {
        var res = { messages: [], blocked: [], complete: false };
        (target.parts || []).forEach(function (t) {
            var h = PARTS[t.part];
            if (!h || res.messages.length >= max) return;
            if (P(function () { return h.done(pc, t, target, ownerId); }, false)) return;
            if (!P(function () { return h.can(pc, t); }, false)) { res.blocked.push(t.part); return; }
            var msg = P(function () { return h.apply(pc, t, target, ownerId); }, null);
            if (msg) res.messages.push(msg);
        });
        res.complete = isComplete(pc, target, ownerId);
        return res;
    }
    // Complete = every part matches or is blocked by the game (a blocked part can't hold it back).
    function isComplete(pc, target, ownerId) {
        return (target.parts || []).every(function (t) {
            var h = PARTS[t.part];
            return !h || P(function () { return h.done(pc, t, target, ownerId); }, false) || !P(function () { return h.can(pc, t); }, false);
        });
    }

    // ---------------------------------------------------------------------------
    // Snapshot and revert
    // ---------------------------------------------------------------------------
    var SNAP_FIELDS = ["earType", "earFlags", "tailType", "tailCount", "tailFlags", "skinType", "skinFlags",
        "skinTone", "scaleColor", "furColor", "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags",
        "legType", "legCount", "legFlags", "genitalSpot", "hairColor", "hairLength", "beardLength", "beardStyle",
        "tongueType", "wingType", "wingCount", "horns", "hornType", "hornLength", "antennaeType",
        "tallness", "tone", "thickness"];
    var COCK_FIELDS = ["cType", "flags", "knotMultiplier", "cockColor"];
    var VAG_FIELDS = ["type", "flags", "vaginaColor", "clits", "wetnessRaw", "minLooseness"];
    function copyFields(o, keys) {
        var r = {};
        keys.forEach(function (k) { var v = o[k]; r[k] = Array.isArray(v) ? v.slice() : v; });
        return r;
    }
    function putFields(o, s, keys) {
        keys.forEach(function (k) { if (k in s) o[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; });
    }
    function snapshot(pc, ownerId) {
        var f = flags(), o = ownerOf(ownerId);
        if (!f || !pc || f[o.snapshotFlag]) return;
        var s = copyFields(pc, SNAP_FIELDS);
        s._cocks = (pc.cocks || []).map(function (c) { return copyFields(c, COCK_FIELDS); });
        s._vaginas = (pc.vaginas || []).map(function (v) { return copyFields(v, VAG_FIELDS); });
        s._markings = f[o.markingsFlag] || null;
        f[o.snapshotFlag] = JSON.stringify(s);
    }
    function hasSnapshot(ownerId) { return !!P(function () { return flags()[ownerOf(ownerId).snapshotFlag]; }, false); }
    function revert(pc, ownerId) {
        var f = flags(), o = ownerOf(ownerId);
        var s = P(function () { return JSON.parse(f[o.snapshotFlag]); }, null);
        if (!pc || !s) return false;
        putFields(pc, s, SNAP_FIELDS);
        (s._cocks || []).forEach(function (c, i) { if (pc.cocks && pc.cocks[i]) putFields(pc.cocks[i], c, COCK_FIELDS); });
        (s._vaginas || []).forEach(function (v, i) { if (pc.vaginas && pc.vaginas[i]) putFields(pc.vaginas[i], v, VAG_FIELDS); });
        if (s._markings) f[o.markingsFlag] = s._markings; else delete f[o.markingsFlag];
        delete f[o.snapshotFlag];
        return true;
    }

    // ---------------------------------------------------------------------------
    // Appearance: the markings line (after the face paragraph)
    // ---------------------------------------------------------------------------
    var AREA_NEEDS = {
        muzzle: function (pc) { return P(function () { return pc.hasMuzzle(); }, false); },
        "tail tip": function (pc) { return pc.tailCount > 0; }
    };
    function markingsLine(pc, ownerId) {
        var m = markings(ownerId);
        var markable = pc.skinType === G("SKIN_TYPE_FUR") || pc.skinType === G("SKIN_TYPE_SCALES");
        if (!m || !markable) return "";
        var isScales = pc.skinType === G("SKIN_TYPE_SCALES");
        var areas = (m.areas || []).filter(function (a) { return !AREA_NEEDS[a] || AREA_NEEDS[a](pc); }).map(function (a) {
            return a === "tail tip" ? (pc.tailCount > 1 ? "the tips of your tails" : "the tip of your tail") : "your " + a;
        });
        if (!areas.length) return "";
        var base = isScales ? (pc.scaleColor || "scaly") + " scales" : pc.furColor + " fur";
        return " Your " + base + (isScales ? " give" : " gives") + " way to " + m.color + " on " + listText(areas) + ".";
    }
    function onAppearance(creature) {
        var pc = window.pc;
        if (!pc || creature !== pc) return "";
        var s = "";
        Object.keys(owners).forEach(function (id) {
            var o = ownerOf(id);
            if (P(o.active, false)) s += markingsLine(pc, id);
        });
        return s;
    }
    (function attach(tries) {
        var ev = window.tnEvents;
        if (ev && typeof ev.on === "function") { ev.on("appearance", onAppearance, { owner: "tnBodyTF", priority: 10 }); return; }
        if (tries < 120) setTimeout(function () { attach(tries + 1); }, 500);
    })(0);

    window.tnBodyTF = {
        version: "3.3",
        PARTS: PARTS,
        owner: owner,
        step: step,
        isComplete: isComplete,
        buildSteps: buildSteps,
        stepToward: stepToward,
        snapshot: snapshot,
        hasSnapshot: hasSnapshot,
        revert: revert,
        markings: markings,
        markingsLine: markingsLine,
        util: { listText: listText, sameList: sameList, unlocked: unlocked, G: G, Gs: Gs }
    };
})();
