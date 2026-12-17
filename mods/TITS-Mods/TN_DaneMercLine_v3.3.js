/* TN_DaneMercLine_v3.3.js - "Dane's Merc Line" (NestPatcher runtime mod, TiTS 0.9.169 and 0.9.170), Modv3.3
 * Author: Neston
 *
 * Needs the Dane Crew mod (TN_DaneCrew_v2.8.mod).
 *
 * When Steele talks Dane into loaning his ship, the Starlight Sonata, to Saendra, Dane laughs:
 * "Getting paid while somebody else does the flying. Shit, Steele, you should've been a merc."
 * That reads oddly when Steele picked the Mercenary class at the start of the game. For a
 * mercenary Steele, the line becomes:
 * "Getting paid while somebody else does the flying. Shit, Steele, glad you're a merc, for sure.
 *  You think like one."
 * Smugglers, tech specialists and every other class keep his original line.
 *
 * How: Dane Crew keeps its scenes on window.tnDane. This mod wraps tnDane.sonataSaendra once,
 * and only while that one scene runs, swaps the line in the text it writes. Nothing else
 * changes, and nothing is stored in the save. Remove the file and the original line is back.
 */
(function () {
    "use strict";
    if (window.tnDaneMercLine) return;

    var MARK = "__tnDaneMercLine";
    var OLD = "Shit, Steele, you should’ve been a merc.";
    var NEW = "Shit, Steele, glad you’re a merc, for sure. You think like one.";

    function isMerc(c) {
        try {
            var who = c || window.pc;
            return !!who && typeof GLOBAL !== "undefined" && who.characterClass === GLOBAL.CLASS_MERCENARY;
        } catch (err) { return false; }
    }

    function fix(text) {
        if (typeof text !== "string" || text.indexOf(OLD) < 0 || !isMerc()) return text;
        return text.split(OLD).join(NEW);
    }

    function wrapped(fn) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[MARK]) return true;
        return false;
    }

    function hook() {
        var T = window.tnDane;
        if (!T || typeof T.sonataSaendra !== "function") return false;
        if (wrapped(T.sonataSaendra)) return true;
        var make = function (orig) {
            return function () {
                // Swap the line only while this scene writes its text, then put output back.
                var out = window.output, swapped = false;
                if (typeof out === "function" && isMerc()) {
                    window.output = function (s) { return out.apply(this, [fix(s)].concat(Array.prototype.slice.call(arguments, 1))); };
                    swapped = true;
                }
                try { return orig.apply(this, arguments); }
                finally { if (swapped && window.output !== out) window.output = out; }
            };
        };
        if (typeof window.tnWrap === "function") { window.tnWrap(T, "sonataSaendra", MARK, make); return true; }
        var orig = T.sonataSaendra, w = make(orig);
        w[MARK] = true; w.__tnOriginal = orig;
        T.sonataSaendra = w;
        return true;
    }

    window.tnDaneMercLine = { hook: hook, isMerc: isMerc, fix: fix, OLD: OLD, NEW: NEW };

    (function wait(tries) {
        if (hook()) return;
        if (tries < 600) setTimeout(function () { wait(tries + 1); }, 500);
    })(0);
})();
