/* TN Pup Visits for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Written by Claude for Neston. Goes with the three ausar pregnancy mods:
   TN_AnnoPups_v3.3.js (Anno's Pups), TN_SyriFamily_v3.3.js (Syri's Family) and
   TN_DanePups_v3.3.js (Dane's Pups). Works with any of them; does nothing without them.

   Spend time with the pups you have with Anno, Syri and Dane at the Steele Tech nursery on Tavros,
   from newborn to five years old. Family scenes only: feeding, play, first words, naps, stories,
   getting ready for school. Nothing here touches the game's adult scenes.

   - Nursery, Children room (the hub south of the nursery hall): a line about the pups and a
     "Pups" button (first free slot from 0). It lists each litter by parent and age.
   - Each litter's scenes follow its age, read from the game's own nursery record (the same clock
     the game uses for every child, so they grow while you play):
       Newborn (under 3 months): Hold Them, Feed Them, Lullaby
       Little Pups (3 to 8 months): Tummy Time, Bath Time, Teething
       First Steps (9 to 17 months): First Steps, First Words, Peekaboo
       Toddlers (18 months to 2 years): Blanket Fort, Snack Time, Bedtime Story
       Preschool (3 and 4 years): Play Pretend, Big Questions, Drawings
       Five and up: School Prep, Show and Tell, Learn a Skill
   - The other parent joins in now and then if they're on your crew (Anno, Syri, Dane); otherwise
     you send them a picture and they answer.
   - Which pups are whose: this mod keeps its own list of litters. It notices each new litter from
     the three mods (Anno or Syri giving birth, or Steele giving birth to pups by any of the
     three) and finds that litter's record in the nursery. Litters born before this mod was
     installed: Anno's and Syri's latest litter is found by itself; for others, the settings page
     lists the nursery's ausar litters nobody has claimed, and you can mark whose they are.
   - Settings: Options > TN Mod Settings (Android Mods) > "Pup Visits": your litters and their
     ages, "Show all ages" (adds an All Ages button so you can read every stage's scenes, for
     testing), and the unclaimed litters.
   Flags (saved with the game): TN_PV_LITTERS (JSON list), TN_PV_SEEN (JSON, what the three mods
   had counted when this mod last looked). */
(function () {
    "use strict";
    if (window.tnPupVisits) return;

    var MOD_ID = "TN_PupVisits";
    var NAME = "Pup Visits";
    var MARK = "__tnPupVisits";
    var STORE = "tn.pupVisits.v1";
    var DAY = 1440, MONTH = 43200, YEAR = 525600;
    var ROOM = "NURSERYI16";
    var ROOM_FQ = "KALAS.TAVROS.NURSERYI16"; // the nursery Children room, by its full name (a short name looks in the current place)
    var MENU_SLOTS = [0, 1, 2, 3, 4, 5, 8, 9, 13];
    // Webpack modules in main.js (0.9.169): 36956 = ChildManager (kd), 31317 = StatTracking (s).
    var MOD_CHILDREN = 36956;

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [PupVisits] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[PupVisits] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function on() { return modOn() && !!window.flags; }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function rnd(n) { return P(function () { return rand(n); }, Math.floor(Math.random() * n)); }
    function pick(list) { return list[rnd(list.length)]; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function numWord(n) { return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][n] || String(n); }
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function steeleTitle() { return P(function () { return pc.mf("Daddy", "Mommy"); }, "Daddy"); }
    function pcName() { return P(function () { return pc.short || "Steele"; }, "Steele"); }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-pup-visits-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { gameModules[id] = req(id); } catch (err) { return null; }
        return gameModules[id];
    }
    function nurseryRecords() {
        return P(function () { return window.game.gamestate.childState.children; }, []) || [];
    }
    function canine() { return P(function () { return GLOBAL.TYPE_CANINE; }, -1); }
    function ausarRecords() {
        var t = canine();
        return nurseryRecords().filter(function (c) { return c && c.RaceType === t; });
    }
    function recCount(c) { return (Number(c.NumMale) || 0) + (Number(c.NumFemale) || 0) + (Number(c.NumIntersex) || 0) + (Number(c.NumNeuter) || 0); }

    /* ---------- Settings (this device) ---------- */
    var settings = { preview: false };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.preview === true) settings.preview = true;
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    /* ---------- The other parents ---------- */
    var PARENTS = {
        anno: {
            name: "Anno", sh: "she", hr: "her", hm: "her", title: "Mama",
            crew: function () { return num("ANNO_CREWMEMBER") === 1 && f("ANNO_AWAY") === undefined; },
            look: "snow-white fur and big blue eyes, just like Anno’s"
        },
        syri: {
            name: "Syri", sh: "she", hr: "her", hm: "her", title: "Mama",
            crew: function () { return num("SYRI_CREWMEMBER") === 1; },
            look: "dark fur and a scowl they can only have got from Syri"
        },
        dane: {
            name: "Dane", sh: "he", hr: "his", hm: "him", title: "Papa",
            crew: function () { return num("TN_DANE_CREW") === 1; },
            look: "white fur, and more than one of them has Dane’s crimson eyes"
        }
    };
    var ORDER = ["anno", "syri", "dane"];

    /* ---------- The list of litters ---------- */
    // Each litter: { p: "anno" | "syri" | "dane", b: born timestamp, n: pups, g: girls (-1 unknown),
    //                by: "pc" (Steele carried) or the parent's key }
    function litters() {
        var raw = f("TN_PV_LITTERS");
        if (!raw) return [];
        try { var l = JSON.parse(raw); return Array.isArray(l) ? l.filter(function (x) { return x && PARENTS[x.p] && x.n > 0; }) : []; } catch (err) { return []; }
    }
    function saveLitters(list) { setF("TN_PV_LITTERS", JSON.stringify(list)); }
    function seen() {
        try { var s = JSON.parse(f("TN_PV_SEEN") || "null"); return s && typeof s === "object" ? s : null; } catch (err) { return null; }
    }
    function saveSeen(s) { setF("TN_PV_SEEN", JSON.stringify(s)); }
    function counts() {
        return {
            anno: f("TN_AP_LAST_BIRTH") === undefined ? null : num("TN_AP_LAST_BIRTH"),
            syri: f("TN_SF_LAST_BIRTH") === undefined ? null : num("TN_SF_LAST_BIRTH"),
            annoPc: num("TN_AP_PC_PUPS"),
            syriPc: num("TN_SF_PC_PUPS"),
            danePc: num("TN_DP_PC_PUPS")
        };
    }
    function claimed(list, rec) {
        return list.some(function (l) { return l.b === rec.BornTimestamp; });
    }
    // The nursery record for a litter Steele just gave birth to: the newest unclaimed ausar
    // record born in the last three days.
    function findNewRecord(list, want) {
        var t = now(), best = null;
        ausarRecords().forEach(function (c) {
            if (claimed(list, c)) return;
            var age = t - Number(c.BornTimestamp);
            if (age < 0 || age > 3 * DAY) return;
            if (want && recCount(c) !== want && best && recCount(best) === want) return;
            if (!best || Number(c.BornTimestamp) > Number(best.BornTimestamp) || (want && recCount(c) === want && recCount(best) !== want)) best = c;
        });
        return best;
    }
    function girlsAt(b) {
        var g = 0, any = false;
        ausarRecords().forEach(function (c) { if (c.BornTimestamp === b) { any = true; g += Number(c.NumFemale) || 0; } });
        return any ? g : -1;
    }
    function addLitter(list, l) {
        if (list.some(function (x) { return x.p === l.p && x.b === l.b; })) return false;
        list.push(l);
        dbg("New litter: " + l.n + " by " + l.p + (l.by === "pc" ? " (Steele carried)" : "") + " born " + l.b);
        return true;
    }
    function carriedBy(list, key, born, n, girls) {
        if (born === null || born === undefined) return false;
        return addLitter(list, { p: key, b: born, n: n || 2, g: girls === undefined ? girlsAt(born) : girls, by: key });
    }
    function steeleBirth(list, key, n) {
        var rec = findNewRecord(list, n);
        var b = rec ? Number(rec.BornTimestamp) : now();
        var g = rec ? girlsAt(b) : -1;
        return addLitter(list, { p: key, b: b, n: n, g: g, by: "pc" });
    }
    function watch() {
        if (!window.flags || !window.pc) return;
        var c = counts(), s = seen(), list = litters(), changed = false;
        if (!s) {
            // First look on this save: pick up Anno's and Syri's latest litter if they're there.
            if (c.anno !== null) changed = carriedBy(list, "anno", c.anno, num("TN_AP_LAST_COUNT"), f("TN_AP_LAST_GIRLS") === undefined ? undefined : num("TN_AP_LAST_GIRLS")) || changed;
            if (c.syri !== null) changed = carriedBy(list, "syri", c.syri, num("TN_SF_LAST_COUNT"), f("TN_SF_LAST_GIRLS") === undefined ? undefined : num("TN_SF_LAST_GIRLS")) || changed;
            if (changed) saveLitters(list);
            saveSeen(c);
            return;
        }
        if (c.anno !== null && c.anno !== s.anno) changed = carriedBy(list, "anno", c.anno, num("TN_AP_LAST_COUNT"), f("TN_AP_LAST_GIRLS") === undefined ? undefined : num("TN_AP_LAST_GIRLS")) || changed;
        if (c.syri !== null && c.syri !== s.syri) changed = carriedBy(list, "syri", c.syri, num("TN_SF_LAST_COUNT"), f("TN_SF_LAST_GIRLS") === undefined ? undefined : num("TN_SF_LAST_GIRLS")) || changed;
        [["annoPc", "anno"], ["syriPc", "syri"], ["danePc", "dane"]].forEach(function (k) {
            var d = c[k[0]] - (Number(s[k[0]]) || 0);
            if (d > 0) changed = steeleBirth(list, k[1], d) || changed;
        });
        if (changed) saveLitters(list);
        if (JSON.stringify(c) !== JSON.stringify(s)) saveSeen(c);
    }
    // Ausar litters in the nursery that no litter on the list points to (born before this mod).
    function unclaimed() {
        var list = litters(), out = [];
        ausarRecords().forEach(function (c) {
            if (claimed(list, c)) return;
            var o = out.filter(function (x) { return x.b === c.BornTimestamp; })[0];
            if (!o) { o = { b: c.BornTimestamp, n: 0, g: 0 }; out.push(o); }
            o.n += recCount(c);
            o.g += Number(c.NumFemale) || 0;
        });
        return out.sort(function (a, b) { return a.b - b.b; });
    }
    function claim(b, key) {
        var u = unclaimed().filter(function (x) { return x.b === b; })[0];
        if (!u || !PARENTS[key]) return false;
        var list = litters();
        addLitter(list, { p: key, b: u.b, n: u.n, g: u.g, by: "?" });
        saveLitters(list);
        return true;
    }
    function unclaim(i) {
        var list = litters();
        if (i < 0 || i >= list.length) return false;
        list.splice(i, 1);
        saveLitters(list);
        return true;
    }

    /* ---------- Ages ---------- */
    function rate(l) {
        var r = 1;
        ausarRecords().forEach(function (c) { if (c.BornTimestamp === l.b && Number(c.MaturationRate) > 0) r = Number(c.MaturationRate); });
        return r;
    }
    function ageMin(l) { return Math.max(0, now() - l.b) * rate(l); }
    function months(l) { return Math.floor(ageMin(l) / MONTH); }
    function ageText(l) {
        var m = ageMin(l);
        if (m < 14 * DAY) { var d = Math.floor(m / DAY); return d < 1 ? "born today" : d === 1 ? "one day old" : numWord(d) + " days old"; }
        if (m < 8 * 7 * DAY) { var w = Math.floor(m / (7 * DAY)); return numWord(w) + " weeks old"; }
        if (m < 2 * YEAR) { var mo = Math.floor(m / MONTH); return mo + " months old"; }
        var y = Math.floor(m / YEAR), r = Math.floor((m - y * YEAR) / MONTH);
        return numWord(y) + " years old" + (y < 5 && r >= 6 ? " and a half" : "");
    }
    var STAGES = [
        { name: "Newborns", max: 3 },
        { name: "Little Pups", max: 9 },
        { name: "First Steps", max: 18 },
        { name: "Toddlers", max: 36 },
        { name: "Preschool", max: 60 },
        { name: "Five and Up", max: Infinity }
    ];
    function stageOf(l) {
        var m = months(l);
        for (var i = 0; i < STAGES.length; i++) if (m < STAGES[i].max) return i;
        return STAGES.length - 1;
    }

    /* ---------- Words for a litter ---------- */
    function ctx(l, here) {
        var p = PARENTS[l.p], n = l.n, g = l.g;
        var noun = g === n ? "daughters" : g === 0 ? "sons" : "pups";
        var kids = g === n ? "girls" : g === 0 ? "boys" : "pups";
        return {
            l: l, key: l.p, par: p, name: p.name, sh: p.sh, Sh: cap(p.sh), hr: p.hr, Hr: cap(p.hr), hm: p.hm,
            mom: p.title, dad: steeleTitle(), n: n, N: numWord(n), noun: noun, kids: kids,
            here: !!here, carried: l.by === "pc", ageMin: ageMin(l)
        };
    }

    /* ---------- Scenes ----------
       Every scene: what happens with the pups, then a part for the other parent (there with
       you, or answering the picture you send), then how it ends. */
    var SCENES = [
        // 0: Newborns (under 3 months)
        [
            {
                label: "Hold Them", tip: "Sit with the pups and hold them for a while.",
                run: function (c) {
                    var eyes = c.ageMin < 14 * DAY ? "Their eyes are still shut tight, so they find you by smell, noses twitching" : "Their eyes are open now, a cloudy newborn blue that hasn’t settled on a colour yet, but they still find you by smell first, noses twitching";
                    return para(
                        "A nurse drone shows you into a warm, dim room where your " + c.N + " " + c.noun + " are piled together in a nest of blankets under a warming lamp. They’re tiny: all oversized ears and stubby tails, " + "with " + c.par.look + ".",
                        "You settle into the rocking chair and the drone lifts them into your lap one at a time. " + eyes + " as they burrow into the crook of your arm. One wraps a whole paw around your finger and holds on with surprising strength. Another sneezes, startles itself awake, and complains about it in a squeaky little yip before it settles again." + (c.carried ? " It’s still a little strange to think they were all inside you not so long ago." : ""),
                        c.here ? {
                            anno: "Anno is already sitting cross-legged on the rug with one of the pups on her chest, narrating the room to it in a whisper. " + q("And that’s your " + c.dad.toLowerCase() + ". Their family owns the whole company, so be nice, okay? Oh, and that’s the warming lamp. Good lamp. Very warm.") + " She has taken, by her own count, two hundred pictures since breakfast.",
                            syri: "Syri sits next to you holding one pup like it’s made of glass, shoulders stiff and both hands rigid. You show her how to tuck its head into the bend of her elbow, and bit by bit she relaxes. " + q("Hey, kiddo,") + " she says under her breath. " + q("I’m your mom. I’m gonna teach you everything. Except the stuff your Aunt Anno tries to teach you.") + " The pup yawns in her face, and she grins like she just won a tournament.",
                            dane: "Dane is in the other chair with three pups held against his chest in three of his four hands, and he hasn’t moved a muscle since you came in. " + q("They’re asleep,") + " he tells you in a rumble so low it’s almost felt more than heard. " + q("I’m not moving for the next six hours.") + " When the nurse drone floats over to take one back to the crib, he gives it a look that sends it straight back to its charging dock."
                        }[c.key] : absent(c, 0),
                        "You stay until they’re all asleep in a warm, breathing heap, then hand them back to the drone one by one. Your arms feel oddly empty on the way out."
                    );
                }
            },
            {
                label: "Feed Them", tip: "Help the staff with the pups’ bottles.",
                run: function (c) {
                    return para(
                        "It’s feeding time when you arrive, and the room is full of indignant yipping. The nursery staff hand you a bottle of warm formula and a pup, and point you at a chair.",
                        "Feeding a newborn ausar turns out to be a skill. Yours latches onto the bottle like it hasn’t eaten in a week, paws kneading at the air, tail wagging so hard its whole back end wiggles. When it’s done, you lift it to your shoulder and pat its back until it lets out a burp far too big for something so small. Then it spits up warm formula down the back of your shirt. The staff member beside you hands you a cloth without a word. This clearly happens a lot.",
                        "You work your way through all " + c.N + " of your " + c.noun + ", one bottle at a time. By the last one you can hold a pup, a bottle and a burp cloth all at once.",
                        c.here ? {
                            anno: "Anno feeds the pups two at a time, a bottle in each hand, and talks the whole way through. " + q("I made a spreadsheet,") + " she admits, nodding at her codex. " + q("Feeding times, how much each one drinks, burps per bottle. Don’t give me that look. It’s science. And it’s cute science.") + " The spreadsheet has a column for which pup is the best burper.",
                            syri: "Syri holds her bottle at an angle that makes the staff wince, but her pup doesn’t seem to mind. When it spits up all over her favourite jacket, she stares at the mess for a long second. " + q("Okay. You get one of those. One.") + " The pup hiccups at her. She sighs, wipes off the jacket and keeps feeding it.",
                            dane: "Dane feeds two pups at once, a bottle in each upper hand and a burp cloth ready in each lower one, with the calm efficiency of someone field-stripping a rifle. The staff have stopped offering to help him. " + q("Done this before,") + " he says when you raise an eyebrow. " + q("Not with my own. Pack had a lot of pups. I was the one with enough hands.")
                        }[c.key] : absent(c, 0),
                        "When they’re all fed and burped, the pups slide into a heavy, full-bellied sleep, bellies round and paws twitching. You head out smelling of formula, which seems a fair price."
                    );
                }
            },
            {
                label: "Lullaby", tip: "Rock the pups to sleep.",
                run: function (c) {
                    return para(
                        "The nursery is dimmed for the night shift when you arrive. Most of your " + c.noun + " are already curled up in their crib, but one of them is wide awake and has decided everyone else should be too.",
                        "You scoop up the troublemaker and start pacing the room with it against your shoulder, humming the first thing that comes into your head: an old spacer’s song Dad used to hum on long hauls when he thought nobody was listening. The pup grumbles. You keep humming. Its ears droop, its breathing slows, and its little claws go slack in your shirt.",
                        c.here ? {
                            anno: "Anno joins in on the second verse, softly and badly off-key, swaying with you in the half-dark. When the pup is finally asleep, she rests her head on your shoulder beside it. " + q("We should record that,") + " she whispers. " + q("For the nights we’re out past the rim and they can’t sleep. The staff can play it for them.") + " You record it twice. Anno insists on a third take, just in case.",
                            syri: "Syri leans in the doorway, arms crossed, pretending she isn’t listening. When the pup finally drops off, she comes over and tucks a blanket around the others in the crib. " + q("That was Mom’s song,") + " she says. " + q("Or, uh, one like it. She used to sing it to me and Anno when we were little.") + " She clears her throat. " + q("Don’t tell anyone I got sappy."),
                            dane: "Dane stands guard by the crib the whole time, a huge silhouette in the dim light. When you start to hum, he stays quiet for a while, then adds a low bass note under your tune, deep enough to rattle the bars of the crib. The pup is out cold within a minute. " + q("Works on ausar,") + " Dane says with a shrug. " + q("Something about a big chest and a low voice. Feels like the pack’s nearby.")
                        }[c.key] : absent(c, 0),
                        "You lay the pup down with its siblings, where it squirms its way into the middle of the pile and goes still. You stand there watching them breathe for longer than you meant to."
                    );
                }
            }
        ],
        // 1: Little Pups (3 to 8 months)
        [
            {
                label: "Tummy Time", tip: "Get down on the mat with the pups.",
                run: function (c) {
                    return para(
                        "The pups are on a big padded mat in the play room for tummy time, which mostly means " + c.N + " fuzzy little bodies pushing up on wobbly front legs and looking very pleased with themselves about it.",
                        "You get down on the mat with them. That’s a mistake, or the best idea you’ve had all week: the moment you’re at their level, they all decide to come to you. One rolls over by accident and lies there on its back, stunned, until you roll it back again. Another works out that it can go backwards but not forwards and slowly reverses into a stack of soft blocks. The bravest of them makes it all the way to your face and licks your nose.",
                        c.here ? {
                            anno: "Anno lies on her stomach across from you, chin on her paws, cheering every wobble like it’s a race. " + q("Go, go, go! Yes! Did you see that? That was nearly a crawl! That counts!") + " She logs it on her codex anyway. " + q("First nearly-crawl. Timestamped. They’ll thank me when they’re older."),
                            syri: "Syri lies on the mat next to you with her arms folded behind her head, letting the pups climb all over her like she’s a piece of play equipment. " + q("This is my training regimen now,") + " she says as one of them chews on her ear. " + q("Endurance. Ow. Very good, kid. Bite harder next time and you get a medal."),
                            dane: "Dane lies flat on his back on the mat, which takes up most of it, and the pups treat him like a mountain to climb. He doesn’t move except to put a hand behind any pup about to slide off. " + q("Climbing drills,") + " he says, perfectly serious, as one of them reaches his chest and sits down in triumph. " + q("Good form. That one’s got the makings of a scout.")
                        }[c.key] : absent(c, 1),
                        "By the end, all " + c.N + " of them have given up on tummy time and fallen asleep in a heap on top of you. A staff member takes a picture before she helps you up."
                    );
                }
            },
            {
                label: "Bath Time", tip: "Help the staff bathe the pups.",
                run: function (c) {
                    return para(
                        "It’s bath day. The staff have filled a wide, shallow tub with warm water and floating toys, and they hand you a sleeve-guard and a towel with the look of people who have done this before and know what’s coming.",
                        "The pups go in one at a time. The first one loves it, slapping at the water with both front paws and yipping at the splashes. The second one hates it and lets the whole nursery know, right up until you put a rubber starship in front of it, and then it’s too busy chewing the starship to complain. You lather them up with pup shampoo, rinse them off, and lift them out onto a towel.",
                        "Then they shake. Ausar pups, it turns out, shake exactly like any other wet pup, from the ears all the way back to the tip of the tail, and you’re standing right in front of them. You end up wetter than they are.",
                        c.here ? {
                            anno: "Anno laughs so hard she has to sit down. " + q("Oh, I should have warned you! Syri and I used to do that to Dad every single bath night. It’s a family tradition now.") + " She towels the pups off one by one until they’re fluffy little dandelions, and then towels you off too.",
                            syri: "Syri is soaked too, and she isn’t happy about it, but she can’t stop smirking either. " + q("Okay, little one, listen to me. You shake on " + c.dad + ", that’s fine. That’s great, actually. Do it again.") + " The pup, apparently understanding perfectly, shakes on you again.",
                            dane: "Dane has positioned himself well out of the splash zone, and he hands you a towel with one hand and a second towel with another. " + q("Lesson one,") + " he says. " + q("Never stand in front of a wet ausar.") + " Then a pup shakes on him from the side and he just stands there, dripping, while you try very hard not to laugh."
                        }[c.key] : absent(c, 1),
                        "Dried, brushed and fluffed up to twice their size, the pups are bundled into soft sleepers. They smell of baby shampoo, and so, for the rest of the day, do you."
                    );
                }
            },
            {
                label: "Teething", tip: "Help the pups through their teething.",
                run: function (c) {
                    return para(
                        "The pups are teething, and everything in the nursery that isn’t bolted down has tiny tooth marks in it. One of them is gnawing on the leg of a chair. Another has the corner of a blanket in its mouth and won’t let go. A third is crying, softly and miserably, with a paw pressed against its swollen gums.",
                        "The staff hand you a tray of chilled teething rings, and you go round the room handing them out. The crying pup takes one, chews on it, and goes quiet with a little sigh of relief. The chair-chewer prefers the chair. The blanket-chewer drops the blanket, takes the ring, then decides that what it really wants is your sleeve.",
                        c.here ? {
                            anno: "Anno has 3D-printed the pups a set of teething toys shaped like little wrenches and hydrospanners. " + q("Engineer training starts early,") + " she says, and then, a bit sheepishly: " + q("Okay, I just thought they were cute. Look, that one’s holding it the right way round!") + " The pup is holding it the wrong way round, but you don’t have the heart to say so.",
                            syri: "Syri lets one of the pups gnaw on her knuckle and doesn’t even flinch. " + q("Mom says Anno bit everything when we were teething,") + " she tells you. " + q("I bit Anno. Pretty sure that’s where it all started.") + " She lifts the pup up to her face. " + q("You go ahead and bite your siblings, okay? Builds character."),
                            dane: "Dane has brought a bag of thick rawhide chews from an ausar market, the kind made for pups. " + q("Tough stuff,") + " he explains. " + q("They won’t get through one in a month.") + " One of them is already halfway through it. Dane looks at it with something very close to pride."
                        }[c.key] : absent(c, 1),
                        "By the time you leave, the pups are calmer, your sleeve is ruined and you have a whole new respect for whoever looked after you when you were teething."
                    );
                }
            }
        ],
        // 2: First Steps (9 to 17 months)
        [
            {
                label: "First Steps", tip: "Help the pups practise walking.",
                run: function (c) {
                    return para(
                        "The staff tell you the pups have started pulling themselves up on the furniture, and sure enough, when you come in there are " + c.N + " small ausar standing at the edge of a low table on very shaky legs, holding on for dear life.",
                        "You kneel down a few steps away and hold out your hands. " + q("Come on. Come to " + c.dad + ".") + " Two of them look at you, then at the floor, then at each other. Then one lets go. It takes one step, two, wobbles, flails its tail out for balance like a rudder, and topples forward right into your arms. You don’t think you’ve ever cheered so loudly in your life.",
                        "After that, of course, they all want a turn. There are falls and bumped noses and a few tears, but by the end of the hour every one of them has walked at least a step or two, and one has discovered running, which is going to be a problem.",
                        c.here ? {
                            anno: "Anno is recording the whole thing from three angles, two drones and her codex. When the first pup makes it, she shrieks so loudly that the staff come running. " + q("Sorry! Sorry! It’s fine! They walked! They WALKED!") + " She sends the video to her parents, then to Syri, then to everyone on the ship.",
                            syri: "Syri sits on the floor a few steps behind you with her arms open, so the pups have somewhere to go if they make it past you. When one wobbles all the way over to her, she scoops it up and spins it around. " + q("That’s my kid! Look at that footwork! You’re gonna be faster than your Aunt Anno in no time."),
                            dane: "Dane kneels on the other side of the pups, four hands spread out low like a safety net. Whenever one starts to fall, a hand is there before it hits the floor. " + q("Keep your feet under you,") + " he tells them, very seriously, as if they were new recruits. " + q("Head up. Tail out. Good.") + " When one makes it all the way to him, he says nothing at all, but his tail wags so hard it knocks over a chair."
                        }[c.key] : absent(c, 2),
                        "You leave with a sore back from all the kneeling and the stupidest, happiest grin on your face."
                    );
                }
            },
            {
                label: "First Words", tip: "See if the pups have anything to say.",
                run: function (c) {
                    var word = pick(["“" + c.dad + "!”", "“Da!”", "“Ba!”"]);
                    return para(
                        "The pups are babbling now, a constant stream of yips, coos and syllables that almost sound like words. You sit down in the middle of the play room with a picture book and point at things. " + q("Ship.") + " " + q("Ba!") + " " + q("Star.") + " " + q("Ba!") + " " + q("Planet.") + " " + q("Ba!") + " It’s a start.",
                        "Then one of them toddles over, climbs into your lap, looks up at you and says, very clearly, <i>" + word + "</i> It may not mean anything. It may just be a sound. But the pup points at you as it says it, and then looks very proud of itself, and you decide it counts.",
                        c.here ? {
                            anno: "Anno gasps. " + q("No fair! I’ve been saying ‘Mama’ to them for weeks!") + " She crouches in front of the nearest pup. " + q("Say ‘Mama’. Ma-ma.") + " The pup thinks about it. " + q("Ba.") + " " + q("Close enough!") + " Anno declares, and writes it down.",
                            syri: "Syri narrows her eyes. " + q("Rigged. You’ve been bribing them.") + " She picks up the nearest pup and holds it at eye level. " + q("Okay. Who’s your favourite? Say ‘Mama’.") + " The pup grabs her nose and says, very clearly, " + q("No.") + " Syri stares at it. " + q("...That’s a word. That counts. That’s my kid."),
                            dane: "Dane has been quietly working on his own word with them. When you look over, one of the pups is sitting in front of him, both paws raised, saying " + q("Up! Up!") + " Dane lifts it, puts it down, and it says " + q("Up!") + " again. " + q("First word,") + " he tells you, deadpan. " + q("Most useful word there is.") + " He lifts it again."
                        }[c.key] : absent(c, 2),
                        "By the time you go, you’ve heard “ba”, “up”, “no” and something that might be “starship”, and you’ve been called " + c.dad + " at least once. You’ll take it."
                    );
                }
            },
            {
                label: "Peekaboo", tip: "Play peekaboo and hide-and-seek with the pups.",
                run: function (c) {
                    return para(
                        "You start with peekaboo. You hide your face behind your hands, the pups wait with bated breath, and when you pop out with a " + q("Peekaboo!") + " they shriek with laughter like it’s the funniest thing anyone has ever done. You do it about forty times. It doesn’t stop being funny to them.",
                        "Then the pups decide it’s their turn to hide. Their idea of hiding is to put a blanket over their head and leave the rest of themselves sticking out, or to crouch behind a chair with both ears sticking up over the top, twitching every time you speak. You make a big show of looking everywhere else. " + q("Where did they go? Are they under the rug? Are they in the toy box?") + " The ears quiver with suppressed giggles. When you finally " + q("find") + " them, they bolt off yipping and hide behind the exact same chair again.",
                        c.here ? {
                            anno: "Anno joins in, and she’s worse at hiding than the pups are. Her tail sticks out from behind the curtain and wags so hard the whole curtain shakes. The pups find her in seconds and pile on her, and she lets them win every time.",
                            syri: "Syri takes hide-and-seek a lot more seriously than anyone else in the room. She vanishes so well that even you can’t find her, until the pups start sniffing the air and toddle straight to the supply closet. " + q("Okay,") + " she says when they drag her out. " + q("Okay. Noses. Didn’t think of that. Rematch."),
                            dane: "Dane can’t hide anywhere in the room, being nearly eight feet tall, so he doesn’t try. He just covers his face with his upper hands and stands very still in the middle of the floor. The pups find this enormously funny and come back to " + q("find") + " him again and again. Each time, he lowers his hands and says, in his flattest voice, " + q("Oh no. Found.") + " They lose their minds."
                        }[c.key] : absent(c, 2),
                        "When you leave, a pair of ears is still sticking up from behind a chair, waiting to be found. You go back and find it. It would be rude not to."
                    );
                }
            }
        ],
        // 3: Toddlers (18 months to 2 years)
        [
            {
                label: "Blanket Fort", tip: "Build a blanket fort with the pups.",
                run: function (c) {
                    return para(
                        "The pups want a fort. They don’t say so in so many words, since most of their words are still " + q("mine") + " and " + q("no") + " and " + q("why") + ", but they drag every blanket and cushion in the play room to your feet and look at you expectantly.",
                        "So you build them a fort. Chairs for walls, blankets for a roof, cushions for the floor, and a codex propped up for a light. The pups supervise. That is, they stand in the middle of the building site getting in the way and yelling directions you can’t understand. When it’s finished, they crawl in, then crawl out, then crawl in again, and finally insist you come in too.",
                        "It’s very cramped in a toddler fort. You end up lying on your back with your feet sticking out the end and " + c.N + " small ausar sitting on your chest, telling you a long and serious story in toddler-speak about something that happened today. You nod along. It seems important.",
                        c.here ? {
                            anno: "Anno has added a second floor, a drawbridge made of a tray, and a string of fairy lights she had in her bag for no particular reason. " + q("Structural integrity is a hundred percent,") + " she announces, a second before the roof caves in on all of you. The pups think this is the best part.",
                            syri: "Syri stands guard outside the fort as a " + q("monster") + " the pups have to defend it from. She growls, stomps, and sticks a hand through the doorway, and the pups shriek and bat at it with pillows until she " + q("dies") + " dramatically on the rug. They climb on top of her to make sure.",
                            dane: "Dane is far too big to fit in the fort, so the pups make him the roof. He kneels over the whole thing on four hands and knees, blankets draped over his back, and stays there without complaint for the best part of an hour. " + q("Perimeter secure,") + " he reports, every time a pup peeks out to check he’s still there."
                        }[c.key] : absent(c, 3),
                        "When it’s nap time, the staff let the pups sleep in the fort, just this once. You leave them curled up together inside it, snoring."
                    );
                }
            },
            {
                label: "Snack Time", tip: "Sit with the pups for snack time.",
                run: function (c) {
                    return para(
                        "Snack time with toddlers is a contact sport. The pups sit in a row of little chairs at a little table with plates of chopped fruit, crackers and cheese, and within a minute there is food on the table, food on the floor, food on the walls and a cracker stuck to the back of one pup’s head that nobody can explain.",
                        "One of them has decided that the answer to everything is " + q("No.") + " Do they want a cracker? " + q("No.") + " Do they want an apple slice? " + q("No.") + " Do they want what their sibling is eating? Absolutely yes, and they take it. Another has discovered that if they drop a cracker on the floor, you’ll pick it up, and if you pick it up, they can drop it again. It’s the best game in the world.",
                        c.here ? {
                            anno: "Anno makes the fruit into little faces on each plate, with grape eyes and banana smiles, and the pups are so delighted that they eat almost all of it. " + q("Presentation is everything,") + " she says, and steals a grape off your plate.",
                            syri: "Syri takes a firm line. " + q("Okay, deal. You eat three bites of apple and I’ll let you have a cracker.") + " The pup considers this offer, eats three bites, then holds out a paw. Syri gives it a cracker. " + q("See? Negotiation. They get that from me.") + " She’s eating the leftover crackers herself.",
                            dane: "Dane has cut every piece of food into identical, bite-sized cubes. He hands them out one at a time, in order, down the row of chairs, like rations. The pups have never been so well behaved at a meal. One of them tries to hand him a soggy cracker back as a present, and he eats it without hesitating."
                        }[c.key] : absent(c, 3),
                        "Afterwards it takes you and two staff members a quarter of an hour to clean the pups, the table and the floor. You find the cracker from the back of the pup’s head in your pocket when you get back to the ship."
                    );
                }
            },
            {
                label: "Bedtime Story", tip: "Read the pups a story before bed.",
                run: function (c) {
                    return para(
                        "At bedtime, the pups bring you a book each, which means you have " + c.N + " books to read and " + c.N + " opinions about which one should go first. You settle the argument by reading the one with a starship on the cover, which turns out to be about a brave little scout ship who gets lost in a nebula and finds its way home.",
                        "They pile onto the bed around you in their sleepers, ears perked. When you do the voices, they giggle. When the little ship is lost, they go very quiet. When it finally sees the lights of home, one of them sighs with relief out loud. By the last page, half of them are asleep and the other half are fighting it, eyes drooping.",
                        "One of them asks, sleepily, if you fly a ship like that. You tell them yes, a bit bigger, and that you always find your way home to them. It seems to be the right answer. They’re asleep a minute later.",
                        c.here ? {
                            anno: "Anno reads the next book while you hold the sleepy ones, and she reads it the way she reads tech manuals, getting excited about the details. " + q("And the little ship re-routed power from life support to its engines, which is really dangerous, kids, don’t do that, unless it’s an emergency, which it was.") + " It somehow works. They love it.",
                            syri: "Syri lies on the floor beside the bed and listens with her eyes closed. When the pups ask for another story, she tells them one herself, about two ausar sisters who got into trouble on Ausaril when they were small. It’s very clearly about her and Anno. The pups think the sister who started all the trouble is a hero. Syri agrees.",
                            dane: "Dane sits in the corner with the last pup still awake curled up asleep against his chest. When you finish, he says quietly, " + q("Read it again.") + " You look at him. He doesn’t blink. " + q("I want to know what happens to the ship.") + " You read it again."
                        }[c.key] : absent(c, 3),
                        "You tuck them in, turn down the lights, and go. One small voice says " + q("Night, " + c.dad) + " as the door closes."
                    );
                }
            }
        ],
        // 4: Preschool (3 and 4 years)
        [
            {
                label: "Play Pretend", tip: "Join the pups’ game of make-believe.",
                run: function (c) {
                    return para(
                        "The pups are playing " + q("Captain Steele") + " when you arrive, which seems to involve a cardboard box for a starship, a mop handle for a laser rifle, and a great deal of shouting. They are thrilled to have the real thing join in.",
                        "You get cast, after some debate, as the space monster. You have to roar, chase them round the play room and be defeated by a cardboard laser rifle, which you do with great dignity. Then the pups give you a promotion: you’re now the ship’s cook, which means serving them invisible soup while they fly the box to a new planet. The new planet is under the table. It is, they tell you, full of treasure, and dragons, and also their favourite snack.",
                        c.here ? {
                            anno: "Anno is the ship’s engineer, of course, and takes the job very seriously, crawling under the box to make " + q("repairs") + " with a crayon. " + q("Captain, the warp core is at forty percent!") + " The tiny captain salutes her. " + q("Make it go fast!") + " " + q("Aye-aye!") + " Anno makes some very convincing engine noises.",
                            syri: "Syri plays the leader of the space pirates and hams it up shamelessly, cackling and twirling an imaginary moustache, until the pups board her ship and take her prisoner. She surrenders with her hands up. " + q("You got me. I’ll never pirate again.") + " Then, quietly, to you: " + q("Don’t tell them I said this, but they fight dirty. I’m so proud."),
                            dane: "Dane is the captain’s bodyguard, which makes all of the pups very happy, because it means he follows them around the room with his arms crossed looking stern. Whenever the space monster gets too close, he steps between it and the captain. " + q("Back off,") + " he tells you, very seriously, and the pups shriek with delight."
                        }[c.key] : absent(c, 4),
                        "The game ends when the captain falls asleep on the bridge of the cardboard ship. You carry them to bed one at a time, still clutching the mop handle."
                    );
                }
            },
            {
                label: "Big Questions", tip: "Answer the pups’ questions. All of them.",
                run: function (c) {
                    return para(
                        "The pups have entered the age of questions, and they have saved up a lot of them for you.",
                        q("Why is space black?") + " " + q("How do ships go fast?") + " " + q("Where do stars come from?") + " " + q("Why do we have tails and you don’t?") + (P(function () { return pc.hasTail(); }, false) ? " (You do, as it happens, and that leads to a whole new round of questions.)" : "") + " " + q("Can we go to space?") + " " + q("Why not?") + " " + q("When we’re big?") + " " + q("How big?") + " " + q("This big?") + " You answer as many as you can. When you don’t know, you look it up together on your codex, which leads to more questions.",
                        "Then one of the pups, the quiet one, climbs into your lap and asks why you have to go away so much. You tell them the truth: that you’re finishing something your dad started, that it’s important, and that every time you leave, you always come back. The pup thinks about that for a while. Then it asks if you can bring back a rock from the next planet. You promise you will.",
                        c.here ? {
                            anno: "Anno handles the science questions with obvious glee, using the toys to show how a warp gate works, how a ship’s shields work and why you shouldn’t lick a power coupling. By the end, the pups know more about starship engineering than most of your crew.",
                            syri: "Syri tries to explain why space is black, gets tangled up halfway through, and gives up. " + q("Ask your Aunt Anno. She’s the smart one.") + " Then she answers every question about fighting, flying and video games in exhaustive detail.",
                            dane: "Dane answers every question with complete seriousness, however silly. " + q("Why do you have four arms?") + " " + q("More to hug you with.") + " " + q("Are you the strongest person in the galaxy?") + " " + q("Yes.") + " " + q("Stronger than " + c.dad + "?") + " He glances at you. " + q("I let " + c.dad + " win.")
                        }[c.key] : absent(c, 4),
                        "By the time you leave, your throat is sore and you’ve agreed to bring back " + c.N + " rocks, a star, and a dragon if you see one."
                    );
                }
            },
            {
                label: "Drawings", tip: "Sit with the pups while they draw.",
                run: function (c) {
                    return para(
                        "The pups are drawing when you come in, lying on their stomachs on the floor with crayons and big sheets of paper, tongues sticking out in concentration. As soon as they see you, they scramble to show you what they’ve made.",
                        "There is a lot to admire. A purple blob that is, you are told, a dragon. A rocket ship with a great many engines. A tree on Mhen’ga, or possibly a very tall person. And one that the pup who drew it holds up very carefully: a big stick figure in a spacesuit, with a stick figure ship and a row of little stick figure ausar holding hands with it. " + q("That’s you,") + " the pup says, pointing. " + q("And that’s us.") + " Every stick figure is smiling.",
                        "You ask if you can keep it. You’re given it with great ceremony, and then given " + c.N + " more, because everyone wants you to have one.",
                        c.here ? {
                            anno: "Anno is drawing too, lying on the floor with the pups, and her picture is a detailed technical diagram of your ship with every one of you in it, labelled. The pups add their own improvements: wings, a slide, and a room just for snacks. Anno solemnly agrees that the design is better.",
                            syri: "Syri is in the pups’ drawings too, always with a big grin and a very fast ship, and she looks quietly delighted about it. She draws a picture for them in return: a pretty good cartoon of the whole family as a team of space heroes, with costumes. The pups demand that she draws it again, with capes.",
                            dane: "Dane has been given a crayon in each hand and is drawing four pictures at once, at the pups’ insistence, while they shout instructions. The results are not good. The pups love them. He looks at his four wobbly suns and says, " + q("I should stick to guarding.")
                        }[c.key] : absent(c, 4),
                        "When you’re back on the ship, you stick the drawings up where you’ll see them every day. The stick figure in the spacesuit gets the best spot."
                    );
                }
            }
        ],
        // 5: Five and up
        [
            {
                label: "School Prep", tip: "Help the pups get ready for school.",
                run: function (c) {
                    return para(
                        "The pups start lessons in the nursery’s classroom next week, and they are very excited and very nervous about it in equal measure. The staff have asked you to help them get ready.",
                        "You lay out new school bags, new codex tablets and a lot of crayons, and you help them pack and repack the bags until everything is exactly right. You practise writing their names, one letter at a time, the pen gripped tight in a fuzzy fist, tongue sticking out with effort. You practise saying hello to a new teacher, which goes fine until one of them gets shy and hides behind your legs, ears flat.",
                        "You crouch down and tell them a secret: you were nervous before your first day of school too. Everyone is. But they’ll have each other, and the teachers are kind, and when you’re back on Tavros you’ll want to hear all about it. The ears come back up, slowly. " + q("Promise?") + " You promise.",
                        c.here ? {
                            anno: "Anno has already read the whole course outline and made each pup a study planner with their own colour. " + q("You’re going to be great,") + " she tells them, fixing a collar here and a lopsided bag strap there. " + q("And if anybody asks, your mama got top marks at school.") + " Her eyes are suspiciously shiny.",
                            syri: "Syri gives the pups a very serious pep talk. " + q("Okay, listen up. School is great. Learn stuff. Be nice. But if anyone picks on your brother or sister...") + " She glances at you. " + q("...you tell a teacher. And then you tell me.") + " She fist-bumps every single one of them.",
                            dane: "Dane checks every bag, every strap and every buckle, and then checks them again. " + q("You’re ready,") + " he tells them at last, kneeling so he’s at their height. " + q("Listen to your teacher. Look out for each other. Pack sticks together.") + " They nod solemnly. He gives each of them a hug that lifts them right off their feet."
                        }[c.key] : absent(c, 5),
                        "You stay until they’re in their pyjamas and their bags are lined up by the door, ready. Somehow it’s you who has trouble leaving."
                    );
                }
            },
            {
                label: "Show and Tell", tip: "Be the pups’ show and tell.",
                run: function (c) {
                    return para(
                        "It’s show-and-tell day in the nursery classroom, and the pups have asked if they can bring you. A small row of other children sits cross-legged on the rug, and your " + c.noun + " stand at the front, very proud, while you stand behind them feeling oddly like you’re being presented to a board of directors.",
                        q("This is our " + c.dad + ",") + " one of them announces. " + q("They fly a starship and they’ve been to a hundred planets.") + " That isn’t quite true, but you aren’t going to correct them now. " + q("And they found treasure, and they fought bad guys, and they’re in charge of the whole station.") + " The other kids are very impressed.",
                        "Then you show them the rocks. You’ve brought one from every planet you’ve been to since they asked: a chunk of Mhen’ga stone, a bit of rust from Tarkus, a glassy sliver of Uveto ice in a cold case, and more. Each one gets passed round the circle with great care. When the class is over, the pups get to keep them, and they line them up on the windowsill of their room in a very particular order.",
                        c.here ? {
                            anno: "Anno came along too, and she has to explain to the class what an engineer does, which turns into a twenty-minute talk with props. The other kids are spellbound. Two of them say they want to be engineers when they grow up. Anno looks like this is the best day of her life.",
                            syri: "Syri stands at the back with her arms crossed until the pups drag her to the front too. " + q("This is our mama. She’s the best fighter in the galaxy.") + " Syri goes slightly red. When one of the other kids asks if that’s true, she says, " + q("Yep,") + " and then shows the class how to do a proper high five.",
                            dane: "The pups bring Dane too, and the whole class goes very quiet when he ducks through the classroom door. The pups don’t mind; they climb him like a tree to show everyone how strong he is. Dane stands perfectly still and lets them. When one small boy asks if he’s scary, Dane thinks about it and says, " + q("Not to you.")
                        }[c.key] : absent(c, 5),
                        "The teacher thanks you afterwards and says the pups talk about you all the time. You leave with a gold star sticker on your jacket that you don’t take off for the rest of the day."
                    );
                }
            },
            {
                label: "Learn a Skill", tip: "Teach the pups something new.",
                run: function (c) {
                    var lesson = c.here ? {
                        anno: "Anno has brought a kit to build a little robot, and she sits on the floor with the pups and lets them do every step themselves: sorting the parts, fitting the wheels, connecting the wires by colour. When it rolls across the floor and beeps for the first time, the pups cheer so loudly the staff come running. " + q("Your first build!") + " Anno says. " + q("Everyone remembers their first build.") + " They name the robot after you.",
                        syri: "Syri teaches the pups how to throw and catch a ball, which turns into a game, which turns into a tournament with brackets and a scoreboard drawn on the wall in crayon. She doesn’t let them win, exactly, but she somehow loses every final. " + q("Good game,") + " she tells the winner, shaking their paw. " + q("Always say good game. Even when you lose. Especially when you lose."),
                        dane: "Dane teaches the pups how to tie their shoes, which you didn’t expect, and which goes better than you’d think, since he can show the loops with one pair of hands while guiding a pup’s paws with the other. Then he teaches them how to stand tall and breathe slowly when they’re scared. " + q("In through the nose. Hold. Out. You’re in charge of your breathing. Nobody else.") + " The pups practise it with serious faces."
                    }[c.key] : "You bring your codex and set up the ship’s flight simulator on the big screen in the play room. One by one, the pups take the controls, sitting on your lap, paws on the stick, while you show them how to take off, how to turn and how to land. There are a lot of crashes. One of the pups lands perfectly on the third try and won’t stop talking about it all day.";
                    return para(
                        "The pups have been asking to learn something " + q("grown-up") + ", and they’re old enough now that you can really teach them things, not just play.",
                        lesson,
                        c.here ? "" : absent(c, 5),
                        "When they’re done, the pups show off what they’ve learned to every member of staff who walks past, whether they want to see it or not. You’re very proud of them, and you tell them so."
                    );
                }
            }
        ]
    ];

    // What the other parent says when they aren't here: you send them a picture.
    var ABSENT = [
        {
            anno: "You send a picture to Anno. Her reply comes back in seconds: a long row of hearts, then " + q("THEIR LITTLE EARS. I’m crying at my workbench. Give them a kiss from Mama!!"),
            syri: "You send a picture to Syri. It takes her a while to answer, and when she does, it’s only " + q("cute. whatever.") + " Then, a minute later: " + q("ok send more"),
            dane: "You send a picture to Dane. He doesn’t answer for a long time. Then: " + q("Good.") + " A minute later he sends a second message: " + q("Send another one. For the file.")
        },
        {
            anno: "You send Anno a video. She answers with a video of her own, of herself squealing at your video. " + q("They’re getting so BIG. I’m coming with you next time, I don’t care what’s broken."),
            syri: "You send Syri a video. " + q("lol that one’s gonna be trouble,") + " she writes back. " + q("i like that one.") + " After a pause: " + q("i like all of them. don’t tell them i said that."),
            dane: "You send Dane a video. His reply is a single picture of the video playing on his codex, propped up on his weight bench, where he has apparently watched it several times."
        },
        {
            anno: "You send Anno the video. She calls you back immediately, so excited she can barely get her words out, and then makes you hold the codex up to the pups so she can tell them how proud she is.",
            syri: "You send Syri the video. " + q("SHUT UP,") + " she writes. " + q("they walked?? without me??") + " Then: " + q("ok. next time i’m there. this is non-negotiable."),
            dane: "You send Dane the video. He calls you, says nothing for a few seconds, then: " + q("Show me again.") + " You hold the codex up so he can watch the pups himself. He doesn’t hang up for half an hour."
        },
        {
            anno: "You send Anno a picture. " + q("STOP. Okay, that’s my new wallpaper,") + " she writes, and a minute later, " + q("And my desktop. And my codex. And Dad’s.") + "",
            syri: "You send Syri a picture. " + q("they are SO my kids,") + " she writes back, followed by a picture of herself at the same age, looking just as unimpressed with the world.",
            dane: "You send Dane a picture. He writes back, " + q("Tell them Papa says hello.") + " Then: " + q("And tell them to listen to the staff.")
        },
        {
            anno: "You put the pups on a call with Anno, and they spend ten minutes telling her about their day all at once. She listens to every word. " + q("Okay, okay, one at a time! I want to hear all of it!"),
            syri: "You put the pups on a call with Syri. They tell her about their game, and she argues with them about the rules for the next half hour. Nobody wins. Everyone has a great time.",
            dane: "You put the pups on a call with Dane. They talk over each other, and he listens without interrupting, nodding along. When they’re done he says, " + q("Good report. Bed by eight.") + " They groan, and he almost smiles."
        },
        {
            anno: "The pups record a message for Anno to show her what they did today. She sends back a message for each of them by name, and they play them over and over.",
            syri: "The pups record a message for Syri. She sends back a video of herself giving them a thumbs-up and saying " + q("That’s my pups!") + " so loudly that the codex speaker crackles.",
            dane: "The pups record a message for Dane. He sends back one word for each of them: " + q("Proud.") + " The pups compare and agree they all got the same, which is only fair."
        }
    ];
    function absent(c, stage) {
        var a = ABSENT[stage] && ABSENT[stage][c.key];
        return a || "";
    }

    /* ---------- Menus ---------- */
    function parentHere(key) {
        var p = PARENTS[key];
        return !!(p && P(function () { return p.crew(); }, false)) && rnd(2) === 0;
    }
    function litterLabel(l, list) {
        var p = PARENTS[l.p], same = list.filter(function (x) { return x.p === l.p; });
        if (same.length < 2) return p.name + "’s Pups";
        var i = same.indexOf(l) + 1;
        return p.name + "’s " + (i === 1 ? "1st" : i === 2 ? "2nd" : i === 3 ? "3rd" : i + "th");
    }
    function litterLine(l) {
        var p = PARENTS[l.p];
        var who = l.g === l.n ? "daughters" : l.g === 0 ? "sons" : "pups";
        return "Your " + numWord(l.n) + " " + who + " with " + p.name + ", " + ageText(l) + ".";
    }
    function stageBlurb(l) {
        var p = PARENTS[l.p], s = stageOf(l);
        return [
            "Your newborn " + (l.g === l.n ? "daughters" : l.g === 0 ? "sons" : "pups") + " with " + p.name + " are asleep in a heap under a warming lamp in one of the quiet, dim rooms.",
            "Your little ones with " + p.name + " are on a padded mat in the play room, wobbling up on their front legs and chewing whatever they can reach.",
            "Your pups with " + p.name + " are cruising along the furniture in the play room on unsteady legs, yipping and babbling at the staff.",
            "Your toddlers with " + p.name + " are running the play room ragged, all tails and noise, with a harassed staff member in tow.",
            "Your pups with " + p.name + " are deep in some game of make-believe in the play room, with a lot of shouting and a cardboard box.",
            "Your pups with " + p.name + " are in the nursery’s classroom, heads bent over their tablets, ears twitching whenever someone walks past."
        ][s];
    }
    function sorted() {
        return litters().slice().sort(function (a, b) { return ORDER.indexOf(a.p) - ORDER.indexOf(b.p) || a.b - b.b; });
    }
    function pupsMenu() {
        P(function () { clearOutput(); });
        P(function () { showName("Your\nPups"); });
        P(function () { showBust(""); });
        P(function () { author("Claude"); });
        var list = sorted();
        if (!list.length) {
            output("You don’t have any pups with Anno, Syri or Dane at the nursery yet.");
            clearMenu();
            addButton(14, "Back", mainGameMenu);
            return;
        }
        output("The nursery staff are happy to take you to your ausar pups. Which ones will you visit?\n\n" + list.map(litterLine).join("\n"));
        clearMenu();
        list.slice(0, 14).forEach(function (l, i) {
            addButton(i, litterLabel(l, list), function () { litterMenu(l); }, litterLabel(l, list), cap(ageText(l)) + ". " + STAGES[stageOf(l)].name + ".");
        });
        addButton(14, "Back", mainGameMenu);
    }
    function litterMenu(l, stageOverride) {
        var s = stageOverride === undefined ? stageOf(l) : stageOverride;
        P(function () { clearOutput(); });
        P(function () { showName(PARENTS[l.p].name + "’s\nPups"); });
        P(function () { author("Claude"); });
        var text = litterLine(l) + "\n\n" + (stageOverride === undefined ? stageBlurb(l) : "<b>All ages preview: " + STAGES[s].name + ".</b> These are the scenes for pups this age; time doesn’t pass and the pups don’t change.");
        output(text + "\n\nWhat would you like to do with them?");
        clearMenu();
        SCENES[s].forEach(function (sc, i) {
            addButton(i, sc.label, function () { runScene(l, s, i, stageOverride !== undefined); }, sc.label, sc.tip);
        });
        if (settings.preview) addButton(5, "All Ages", function () { previewMenu(l); }, "All Ages", "Testing: read the scenes for any age.");
        addButton(14, "Back", pupsMenu);
    }
    function previewMenu(l) {
        P(function () { clearOutput(); });
        output("Which age would you like to see?");
        clearMenu();
        STAGES.forEach(function (st, i) { addButton(i, st.name, function () { litterMenu(l, i); }); });
        addButton(14, "Back", function () { litterMenu(l); });
    }
    function runScene(l, s, i, preview) {
        var c = ctx(l, parentHere(l.p));
        P(function () { clearOutput(); });
        P(function () { showName(PARENTS[l.p].name + "’s\nPups"); });
        P(function () { author("Claude"); });
        var text = "";
        try { text = SCENES[s][i].run(c); } catch (err) { dbg("Scene failed: " + err); text = "You spend a happy hour with your pups."; }
        output(text);
        if (!preview) P(function () { processTime(40 + rnd(30)); });
        clearMenu();
        addButton(0, "Next", function () { if (preview) litterMenu(l, s); else litterMenu(l); });
    }

    /* ---------- Nursery hook ---------- */
    function roomLine() {
        var list = sorted();
        if (!list.length) return "";
        var seenParent = {};
        return list.filter(function (l) { if (seenParent[l.p]) return false; seenParent[l.p] = true; return true; }).map(stageBlurb).join(" ");
    }
    function firstFree() {
        for (var i = 0; i < MENU_SLOTS.length; i++) if (!P(function () { return window.hasButton(MENU_SLOTS[i]); }, false)) return MENU_SLOTS[i];
        return -1;
    }
    function inRoom() {
        if (!on() || !litters().length) return;
        var line = roomLine();
        if (line) output("\n\n" + line);
        var slot = firstFree();
        if (slot >= 0) addButton(slot, "Pups", pupsMenu, "Your Ausar Pups", "Spend some time with your pups by Anno, Syri and Dane.");
    }
    function wrapRoom(orig) {
        var w = function () {
            var r = orig.apply(this, arguments);
            if (r) return r;
            try { inRoom(); } catch (err) { dbg("Room hook failed: " + err); }
            return r;
        };
        w[MARK] = true; w.__tnOriginal = orig;
        return w;
    }
    function hookRoom() {
        var room = P(function () { return typeof window.findRoomByName === "function" ? window.findRoomByName(ROOM_FQ) : null; }, null);
        if (!room || room.index !== ROOM || typeof room.runOnEnter !== "function" || room.runOnEnter[MARK]) return;
        room.runOnEnter = wrapRoom(room.runOnEnter);
        dbg("Hooked the nursery Children room.");
    }

    /* ---------- Settings page ---------- */
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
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
    function pageBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "preview" && !!settings.preview !== !!v) { settings.preview = !settings.preview; saveSettings(); }
            MK.redraw(root, pageHtml(), pageBind);
        });
    }
    function pageHtml() {
        if (!window.flags || !window.pc) return "Load a save to see your pups.";
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("Visit the pups you have with Anno, Syri and Dane at the Steele Tech nursery on Tavros: go to the nursery’s Children room and press Pups. Scenes change as they grow, from newborn to five years old.");
        var list = litters();
        L.push("<b>Your litters:</b>" + (list.length ? "" : " none yet"));
        list.forEach(function (l, i) {
            L.push("&nbsp;&nbsp;" + esc(litterLine(l)) + " " + esc(STAGES[stageOf(l)].name) + (l.by === "pc" ? " (you carried them)" : l.by === "?" ? " (marked by you)" : "") + "<button data-mod-act=\"drop:" + i + "\">Remove from List</button>");
        });
        var u = unclaimed();
        if (u.length) {
            L.push("<b>Ausar litters in the nursery nobody has claimed</b> (born before this mod, or another ausar’s). Mark whose they are, if they’re one of these three:");
            u.forEach(function (x) {
                var d = Math.floor(Math.max(0, now() - x.b) / DAY);
                L.push("&nbsp;&nbsp;" + x.n + " pups, " + d + " days old" + ORDER.map(function (k) { return "<button data-mod-act=\"claim:" + x.b + ":" + k + "\">" + PARENTS[k].name + "’s</button>"; }).join(""));
            });
        }
        if (MK) L.push({ mk: MK.check("preview", settings.preview, "<b>Show all ages</b>", "Adds an All Ages button to each litter, to read the scenes for any age; for testing.") });
        else L.push("<b>Show all ages:</b> " + (settings.preview ? "On" : "Off") + " (adds an All Ages button to each litter, to read the scenes for any age; for testing)<button data-mod-act=\"preview\">" + (settings.preview ? "Turn Off" : "Turn On") + "</button>");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Spend time with your pups by Anno, Syri and Dane at the Tavros nursery, with family scenes from newborn to five years old. Off = no Pups button.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "preview") { settings.preview = !settings.preview; saveSettings(); return true; }
                if (!window.flags) return true;
                var m = /^claim:(-?\d+):(anno|syri|dane)$/.exec(act);
                if (m) { claim(Number(m[1]), m[2]); return true; }
                m = /^drop:(\d+)$/.exec(act);
                if (m) { unclaim(Number(m[1])); return true; }
                return true;
            }
        });
        return true;
    }

    window.tnPupVisits = {
        version: "3.3",
        litters: litters,
        menu: pupsMenu,
        settings: settings,
        _test: { watch: watch, stageOf: stageOf, months: months, ageText: ageText, SCENES: SCENES, STAGES: STAGES, ctx: ctx, litterMenu: litterMenu, runScene: runScene, unclaimed: unclaimed, claim: claim, hookRoom: hookRoom, inRoom: inRoom, pageHtml: pageHtml, onAct: function (a) { var m; if (a === "preview") { settings.preview = !settings.preview; return; } m = /^claim:(-?\d+):(anno|syri|dane)$/.exec(a); if (m) claim(Number(m[1]), m[2]); m = /^drop:(\d+)$/.exec(a); if (m) unclaim(Number(m[1])); } }
    };

    var tries = 0;
    function boot() {
        hookRoom();
        if (!register() && tries++ < 120) setTimeout(boot, 500);
    }
    boot();
    setInterval(function () { try { if (on()) { hookRoom(); watch(); } } catch (err) { dbg("tick failed: " + err); } }, 1000);
    dbg("loaded");
})();
