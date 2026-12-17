/* TN Estallia's Hangar Pickup for Trials in Tainted Space (Modv3.3, checked against 0.9.170).
   Fixes the Federation Quest dead end after you offer Estallia a ride on your ship.

   The problem in the game: once you tell the War Queen "I can take you" (FEDERATION_QUEST 8),
   the pickup is meant to show a day after your debrief with Lieve, as a "Remnants" button
   under Ship > Fly > Extra Loc. It leads to an old airbase in Myrellion's southern desert.
   That button also asks whether you own a capital ship, and in 0.9.170 the answer is always
   no, so the button never shows and Estallia's colony never reaches Mhen'ga.

   What this does:
   - When you offer her the ride, Estallia tells you to meet her daughters at Gildenmere's
     airfield, by the embassy hangar next to your ship, instead of at the old airbase. (Gold
     myr are welcome in gold territory, outlaws or not.)
   - From the same time the game would have shown the Remnants button (a day after your
     debrief with Lieve), a few cloaked gold myr wait by the embassy hangar whenever you're at
     your ship on Myrellion (Airfield South, where Megrez works). A "Remnants" button there
     starts the pickup.
   - The pickup is the game's own scene with the desert parts rewritten for the airfield:
     the remnants come to your ship from the embassy hangar, Estallia walks across the tarmac,
     and they board your ship instead of a shuttle. The flight to Mhen'ga and the landing at
     Esbeth that follow are the game's own, word for word, and set everything the game sets
     (FEDERATION_QUEST 10 and the timer, so the Gold Myr Embassy in West Esbeth opens two days
     later, and Estallia's Court with it).
   - The game's own airbase pickup is left alone. If a later game version makes its Remnants
     button show again, both buttons need FEDERATION_QUEST 8, so whichever you use first is
     the only pickup.

   Turning the mod off in the TN Mods menu (or on Android in Android Mods) puts the game's own
   lines back. Saves nothing of its own: everything it changes is the game's own quest flags. */
(function () {
    "use strict";
    if (window.tnEstalliaHangar && window.tnEstalliaHangar.loaded) return;

    var MOD_ID = "TN_EstalliaHangar";
    var NAME = "Estallia’s Hangar Pickup";
    var MARK = "__tnEstalliaHangar";
    var HANGAR_FN = "myrellionHangarBonus";
    var EVAC_FN = "fedQuestEvacuate";
    var DESERT_ROOM = "SINDATHU.MYRELLION_QUEST.RENNEKE";
    // Free slots at Airfield South (Megrez uses 0).
    var SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

    function P(f, d) { try { return f(); } catch (err) { return d; } }

    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }

    function mechanicName() {
        return P(function () { return window.flags.MET_HORSEBRO !== undefined; }, false) ? "Megrez" : "the horse-morph mechanic";
    }

    /* ---------- Estallia's offer (FEDERATION_QUEST 8) ---------- */
    // The game's words, then the airfield version. Used whenever the mod is on.
    var OFFER_LINES = [
        ["There is an old airbase, a day’s forced march from here. When your business with the Red Army is concluded, you will find us there.",
            "Gildenmere’s airfield is a day’s march from here, and no gold soldier there will stand in our way. My daughters will wait in the embassy hangar beside your ship. When your business with the Red Army is concluded, you will find us there."],
        ["One of her daughters hands you a scrap of paper with coordinates.",
            "One of her daughters hands you a scrap of paper with a crude map of the airfield, the embassy hangar circled twice."]
    ];

    /* ---------- The pickup, at the airfield ---------- */
    // Used only while the hangar pickup plays the game's own scene.
    var PICKUP_LINES = [
        ["You take a shuttle down from your ship to the coordinates of the remnant beacon, barreling through the wispy clouds over Myrellion’s southern deserts to a long salt flat that seems utterly devoid of... well, anything. Your sensors pick up a few crashed aircraft and a handful of bombed-out entrances to the underworld hives, but that’s about it. Still, you fly down to the coordinates and set ‘er down on the rolling dunes.",
            function () {
                return "You’re crossing the tarmac toward your ship when a figure in a hooded, sand-stained cloak peels away from the shadow of the embassy hangar and falls into step beside you. The myrmedion guards watching the runways give her a long look... and then pointedly turn their attention elsewhere. Gildenmere’s airfield sits in gold territory, after all, and whatever the queens say in public, nobody here seems eager to turn a gold myr away.";
            }],
        ["You haven’t even made it to the airlock when you hear a loud <i>thump thump</i>, a banging on the hatch from outside. That was fast. You slide open the airlock, and sure enough, there’s a gold myr standing outside with a tattered cloak wrapped around her slender shoulders. She squints at you, shielding her black eyes from the sun, and says <i>“You’re Steele, yes? Good. My queen mother and the remains of our warriors are coming soon. I hope, for all our sakes, you are true to your word.”</i>",
            function () {
                return "You haven’t even made it to the boarding ramp when she pushes back her hood. It’s a gold myr, just as you guessed, a tattered cloak wrapped around her slender shoulders. She squints at you, shielding her black eyes from the glare off the landing pads, and says <i>“You’re Steele, yes? Good. We have been waiting in that hangar since yesterday. My queen mother and the remains of our warriors are coming soon. I hope, for all our sakes, you are true to your word.”</i>";
            }],
        ["Over the next hour, dozens of gold myr arrive at your shuttle, coming in ragged trains from out of caves and hidden dugouts across the plains. You usher them aboard, helping them find seats and passing out your shuttle’s emergency rations between waves of haggard, war-weary women. You’re keenly aware of all the weapons they bring aboard, slung on shoulders or holstered on hips as they embark, held separate from the rest of their equipment.",
            function () {
                var m = mechanicName();
                return "Over the next hour, dozens of gold myr arrive at your ship, coming in ragged trains out of the embassy hangar, from behind parked freighters and in twos and threes from the direction of the city. You usher them aboard, helping them find seats and passing out your ship’s emergency rations between waves of haggard, war-weary women. You’re keenly aware of all the weapons they bring aboard, slung on shoulders or holstered on hips as they embark, held separate from the rest of their equipment. Across the pad, " + m + " lifts his welding mask long enough to watch the procession go by, gives a low whistle, and goes back to work without a word.";
            }],
        ["Soon your shuttle’s almost completely full of remnant soldiers",
            function () { return "Soon your ship’s almost completely full of remnant soldiers"; }],
        ["emerging from over a distant dune, walking alone across the sand.",
            function () { return "emerging from the embassy hangar’s great doors, walking alone across the tarmac while pioneers and U.G.C. troopers scramble out of her way."; }],
        ["<i>“I’m... surprised you came.",
            function () { return "<i>“I’m... surprised you came back for us."; }]
    ];

    function swapStatic(text, pairs) {
        for (var i = 0; i < pairs.length; i++) if (text.indexOf(pairs[i][0]) >= 0) text = text.split(pairs[i][0]).join(pairs[i][1]);
        return text;
    }
    function swapLive(text, pairs) {
        for (var i = 0; i < pairs.length; i++) if (text.indexOf(pairs[i][0]) >= 0) text = text.split(pairs[i][0]).join(pairs[i][1]());
        return text;
    }

    var atHangar = false;

    /* ---------- Hooks ---------- */
    function wrapGlobal(key, make) {
        var cur = window[key];
        if (typeof cur !== "function") return false;
        for (var fn = cur, i = 0; fn && i < 500; fn = fn.__tnOriginal, i++) if (fn[MARK]) return true;
        var w = make(cur);
        w[MARK] = true; w.__tnOriginal = cur;
        window[key] = w;
        return true;
    }

    function ready() {
        return P(function () {
            var f = window.flags;
            return modOn() && f.FEDERATION_QUEST === 8 && typeof f.FEDERATION_QUEST_EVAC_TIMER === "number" &&
                f.FEDERATION_QUEST_EVAC_TIMER + 1440 < window.GetGameTimestamp() &&
                typeof window[EVAC_FN] === "function";
        }, false);
    }
    function firstFree() {
        for (var i = 0; i < SLOTS.length; i++) {
            var s = SLOTS[i];
            if (!P(function () { return window.hasButton(s); }, false)) return s;
        }
        return -1;
    }
    function startPickup() {
        if (!ready()) { if (typeof window.mainGameMenu === "function") window.mainGameMenu(); return; }
        var prev = atHangar;
        atHangar = true;
        try { window[EVAC_FN](); } finally { atHangar = prev; }
        P(function () { window.processTime(60); });
    }

    function hookGlobals() {
        var ok = true;
        ok = wrapGlobal("output", function (orig) {
            return function (text) {
                if (typeof text === "string" && modOn()) {
                    text = swapStatic(text, OFFER_LINES);
                    if (atHangar) text = swapLive(text, PICKUP_LINES);
                    arguments[0] = text;
                }
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal("moveToRoom", function (orig) {
            return function (room) {
                // The pickup happens where you stand, so don't send you to the desert.
                if (atHangar && room === DESERT_ROOM) return undefined;
                return orig.apply(this, arguments);
            };
        }) && ok;
        ok = wrapGlobal(HANGAR_FN, function (orig) {
            return function () {
                var r = orig.apply(this, arguments);
                if (r) return r;
                try {
                    if (ready()) {
                        var slot = firstFree();
                        if (slot >= 0) {
                            window.output("\n\nA handful of gold myr in tattered, hooded cloaks are loitering by the embassy hangar’s doors, trying very hard to look like they aren’t watching your ship.");
                            window.addButton(slot, "Remnants", startPickup, "Gold Myr Remnants", "Estallia’s daughters are waiting for you by the embassy hangar. Time to keep your promise and fly them to Mhen’ga.");
                        }
                    }
                } catch (err) {}
                return r;
            };
        }) && ok;
        return ok;
    }

    function install() { return hookGlobals(); }
    if (!install()) {
        var tries = 0;
        var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
    }
    // Keep the hooks in place if the game puts a function back.
    setInterval(install, 5000);

    /* ---------- Mod menu ---------- */
    function status() {
        var f = P(function () { return window.flags; }, {}) || {};
        if (f.FEDERATION_QUEST === 8) {
            if (typeof f.FEDERATION_QUEST_EVAC_TIMER !== "number") return "You’ve offered Estallia a ride. Report back to Lieve first; a day after that, her daughters wait at the airfield.";
            return ready() ? "Estallia’s daughters are waiting by the embassy hangar on Myrellion now." : "You’ve offered Estallia a ride. Her daughters reach the airfield a day after your debrief with Lieve.";
        }
        if (f.FEDERATION_QUEST === 10) return "Estallia’s colony is on Mhen’ga.";
        return "";
    }
    function pageHtml() {
        var html = "In the game, the pickup after you offer Estallia a ride never shows up in 0.9.170 (its button needs a capital ship that this version never gives you). With this mod, her daughters wait for you at Gildenmere’s airfield instead, by the embassy hangar next to your ship, where Megrez works. Use the <b>Remnants</b> button there.";
        html += "\n\nThe pickup is the game’s own scene, rewritten for the airfield. The flight to Mhen’ga after it is the game’s own, and the Gold Myr Embassy in West Esbeth opens two days after you land.";
        var s = status();
        if (s) html += "\n\n<b>Right now:</b> " + s;
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Estallia’s colony meets you at the Myrellion airfield by the embassy hangar, so the Federation Quest can finish. Off = the game’s own airbase pickup.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onAct: function () { return false; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnEstalliaHangar = {
        loaded: true,
        ready: ready,
        startPickup: startPickup,
        install: install,
        _page: pageHtml
    };
})();
