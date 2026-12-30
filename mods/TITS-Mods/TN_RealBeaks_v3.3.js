/* TN Real Beaks for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   v3.3 (3.3.2): every scene line that names Steele's lips says beak instead when Steele
   has a beak: "you bite your lip" -> "you bite the lower edge of your beak", "a moan
   escapes your lips" -> "a moan escapes your beak", "her lips against yours" -> "her
   lips against your beak". The game writes "your lips" by hand in about 4,600 places,
   so this rewrites the finished text of each page rather than patching each line.
   Left alone: pussy lips (lower, nether, outer lips, and "your lips" in a sentence about
   Steele's pussy), other people's lips, and "your lips" when Steele is the one talking.
   Switch: "Beak text in scenes" on the settings page.
   Also v3.3 (3.3.2): lipstick and lip gloss can't be used with a beak. You can still buy
   them; using one shows a line and leaves it in your inventory.
   v3.3: works on a save you just loaded too (before, beaks still read as muzzles until a
   restart or a second load).
   Makes a beak a real beak, not a muzzle shaped like one.

   How the game handles beaks (0.9.168 and 0.9.169):
   - Every beak the game gives you (the avian face change, and our Phoenix/Thunderbird
     and Gryphonix mods) sets two face flags: MUZZLED and BEAK. So the game treats you
     as having a muzzle first and a beak second: scenes say "snout" and "muzzle", your
     appearance says it "is more like a muzzle in structure, retaining lips and teeth",
     and the transformation tells you it "doesn't feel like a beak at all".
   - [pc.lips] still describes lips ("pouty lips"), even though the game already locks
     lip size changes for beaks.

   What this mod changes (Neston's beak: hard tips, soft inner edges):
   - A beaked face no longer counts as a muzzle (hasMuzzle() is false while hasBeak()
     is true). Scenes that would say "snout"/"muzzle" use their normal face text
     (nose, face, mouth) instead, and the game's own beak lines still show.
   - [pc.lips] / [pc.lip] / [pc.lipsChaste] become the beak's soft inner edges
     ("supple beak edges", "ivory beak edges").
   - [pc.mouth] says "beak" most of the time ("hard-tipped beak").
   - Appearance: the upper and lower tips are hard, smooth keratin that close to a firm
     point; the inner edges stay soft and flexible; no teeth, only a tongue.
   - The transformation text says you got a real beak (TN_RealBeaks_v3.2.mod patches
     the game's line; Phoenix/Thunderbird asks this file for its line).
   - Nothing in your save changes. Turn the mod off and the game's muzzle-beak is back.
   - NPCs with a beak get the same treatment (switch: "NPC beaks too").

   Settings: Options > Android Mods / TN Mod Settings > "Real Beaks".
   Console: tnRealBeaks.status(), tnRealBeaks.set(true|false), tnRealBeaks.setNpc(true|false),
   tnRealBeaks.setText(true|false). */
(function () {
    "use strict";

    // The game gives each character its own copy of its methods when it makes them
    // (window.autobind), so a hook on the shared class misses characters that already
    // exist, like the ones from the save that was just loaded. Those copies get the
    // same hook here. Characters made later copy the hooked class, so they need nothing.
    function hookOwnCopies(proto, name, make, mark) {
        var list = [];
        try { list.push(window.pc); } catch (err) {}
        try { var cs = window.chars || {}; for (var k in cs) list.push(cs[k]); } catch (err) {}
        list.forEach(function (o) {
            try {
                if (!o || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, name)) return;
                var p = Object.getPrototypeOf(o);
                while (p && !Object.prototype.hasOwnProperty.call(p, name)) p = Object.getPrototypeOf(p);
                if (p !== proto) return;   // their own class has its own version of it
                var own = o[name];
                if (typeof own !== "function" || own[mark]) return;
                var w = make(own);
                var fixed = function () { return w.apply(o, arguments); };
                fixed[mark] = true;
                o[name] = fixed;
            } catch (err) {}
        });
    }
    if (window.tnRealBeaks) return;

    var MOD_ID = "TN_RealBeaks";
    var STORE = "tn.realBeaks.v1";

    var settings = { on: true, npc: true, text: true };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (typeof saved.on === "boolean") settings.on = saved.on;
        if (typeof saved.npc === "boolean") settings.npc = saved.npc;
        if (typeof saved.text === "boolean") settings.text = saved.text;
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    function modOn() {
        if (!settings.on) return false;
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID) !== false;
    }
    function isPc(c) { try { return c === window.pc || (typeof c.isPlayer === "function" && c.isPlayer()); } catch (err) { return false; } }
    function appliesTo(c) { return modOn() && (settings.npc || isPc(c)); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    var W = { wraps: {}, orig: {} };

    // Does this creature have a beak (the game's own check, never our wrappers)?
    function beaked(c) {
        try { return !!(W.orig.hasBeak ? W.orig.hasBeak.call(c) : c.hasBeak()); } catch (err) { return false; }
    }
    function realBeak(c) { return !!c && appliesTo(c) && beaked(c); }

    // ---------------------------------------------------------------------------
    // Words
    // ---------------------------------------------------------------------------
    var SOFT = ["soft", "supple", "pliant", "flexible", "sensitive"];
    var EDGE = ["beak edge", "beak edge", "beak edge", "inner beak edge"];

    function beakColor(c) {
        var col = c && typeof c.lipColor === "string" ? c.lipColor : "";
        return col && col !== "peach" ? col : "";
    }

    // One soft edge of the beak (the game's [pc.lip]); lipsDescript pluralises it.
    function edgeDescript(c, full) {
        var adj = [];
        if (full || Math.random() < 0.5) adj.push(pick(SOFT));
        var col = beakColor(c);
        if (col && Math.random() < 0.25) adj.push(col);
        try {
            if (typeof c.hasLipstick === "function" && c.hasLipstick() && Math.random() < 0.25) adj.push(pick(["glossed", "painted"]));
        } catch (err) {}
        return (adj.length ? adj.join(", ") + " " : "") + pick(EDGE);
    }

    function fixMouth(c, text, full) {
        var t = String(text == null ? "" : text);
        if (/\bmaw$/.test(t)) t = t.replace(/\bmaw$/, "beak");
        else if (/\bmouth$/.test(t) && Math.random() < 0.6) t = t.replace(/\bmouth$/, "beak");
        t = t.replace(/\b(beaked|avian) beak$/, "hard-tipped beak");
        if (t === "beak" && (full || Math.random() < 0.3)) t = pick(["hard-tipped ", "hooked ", "keratin-tipped "]) + "beak";
        return t;
    }

    // Appearance text, added right after "a bird-like face, complete with an ivory beak".
    function faceText(c, you) {
        if (!realBeak(c)) return "";
        var their = you ? "your" : "[creature.hisHer]";
        return pick([
            ". Its upper and lower tips are hard, smooth keratin that close together into a firm point, while the inner edges stay soft and supple, flexible enough to purse and seal like lips. There are no teeth behind it, only " + their + " nimble tongue",
            ". The tips of both halves are hardened keratin, tough and smooth, meeting in a firm point, but the inner edges stay soft and pliant enough to press, purse and seal around whatever " + (you ? "you put" : "[creature.heShe] puts") + " to them. There are no teeth behind it, only " + their + " tongue"
        ]);
    }

    // Transformation line. kind "game": after "Your whole face flows forward..." /
    // "outer parts of your muzzle are being polished smooth". kind "phoenix": after
    // "...flow forward together into a single smooth, hooked shape."
    function tfText(kind) {
        if (!modOn()) return null;
        var tail = " Running your fingers along it, you find the upper and lower tips have hardened into smooth, solid keratin that closes to a firm point, while the inner edges stay soft and supple, flexible enough to purse and seal around anything you put to them. Your teeth are gone; your tongue rests snugly behind your new beak. <b>You now have a beak!</b>";
        if (kind === "phoenix") return " It hardens as it settles into a real beak." + tail;
        return " After all has settled down, you’re left with a beak - a real one." + tail;
    }

    // ---------------------------------------------------------------------------
    // Creature hooks (shared by Steele and every NPC)
    // ---------------------------------------------------------------------------
    function ownerOf(obj, name) {
        for (var p = Object.getPrototypeOf(obj); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            if (Object.prototype.hasOwnProperty.call(p, name)) return p;
        }
        return null;
    }
    function wrap(name, make) {
        if (W.wraps[name]) return true;
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        var owner = ownerOf(pc, name);
        if (!owner || typeof owner[name] !== "function") return false;
        var f = owner[name];
        if (f.__tnRealBeaks) { W.wraps[name] = true; return true; }
        var w = make(f);
        w.__tnRealBeaks = true;
        w.__tnOriginal = f;
        owner[name] = w;
        hookOwnCopies(owner, name, make, "__tnRealBeaks");
        W.orig[name] = f;
        W.wraps[name] = true;
        return true;
    }

    function hookCreature() {
        var ok = true;
        ok = wrap("hasBeak", function (f) { return function () { return f.apply(this, arguments); }; }) && ok;
        ok = wrap("hasMuzzle", function (f) {
            return function () {
                try { if (realBeak(this)) return false; } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("lipDescript", function (f) {
            return function (full) {
                try { if (realBeak(this)) return edgeDescript(this, !!full); } catch (err) {}
                return f.apply(this, arguments);
            };
        }) && ok;
        ok = wrap("mouthDescript", function (f) {
            return function (full) {
                var r = f.apply(this, arguments);
                try { if (realBeak(this)) return fixMouth(this, r, !!full); } catch (err) {}
                return r;
            };
        }) && ok;
        return ok;
    }

    // window.pc only exists once a game is started or loaded. If none is after 5 minutes (still on
    // the title screen, say), the next tap or key press tries again once, a second later; no timer
    // keeps running in between.
    function retryOnInput(fn) {
        function go() {
            document.removeEventListener("click", go, true);
            document.removeEventListener("keydown", go, true);
            setTimeout(fn, 1000);
        }
        document.addEventListener("click", go, true);
        document.addEventListener("keydown", go, true);
    }
    (function waitForGame(tries) {
        if (hookCreature()) return;
        if (tries < 600) setTimeout(function () { waitForGame(tries + 1); }, 500);
        else {
            if (tries === 600) console.warn("[TN Real Beaks] game hooks not all in yet (no game loaded?); trying again on the next tap or key:", JSON.stringify(W.wraps));
            retryOnInput(function () { waitForGame(601); });
        }
    })(0);

    // Called by TN_RealBeaks_v3.2.mod inside the game's appearance and TF code.
    window.tnRealBeakFace = function (c, you) { try { return faceText(c, !!you); } catch (err) { return ""; } };
    window.tnRealBeakTf = function (kind, original) { try { var t = tfText(kind); return t == null ? original : t; } catch (err) { return original; } };

    // ---------------------------------------------------------------------------
    // v3.3 (3.3.2): every line of scene text that names Steele's lips says beak instead.
    // The game writes "your lips" by hand in about 4,600 places (only some use [pc.lips]),
    // so this runs on the finished text of every page, after the game's parser.
    // Labia are left alone: "your pussy lips", "your lower lips", "your netherlips", and
    // "your lips" in a sentence that is about Steele's own pussy and not about a mouth.
    // ---------------------------------------------------------------------------
    var VAG = /\byour\s+(?:(?!(?:her|his|its|their|the|a|an|hers|him|them)\b)[\w’'-]+[\s,]+){0,3}?(?:(?:pussy|pussies|cunt|cunts|snatch|mound|slit|vagina|vaginas|vaginal|vulva|twat|muff|quim|womanhood|folds|clit|clits|clitty|clitoris|nethers|netherlips|labia|lower lips|pussylips|cuntlips|box|sex|gash|honeypot|cunny|entrance|petals|womb)(?:s|es)?\b|\[pc\.\w*(?:vagina|cunt|pussy|pussies|clit|tailCunt)\w*\])|\[pc\.\w*(?:vagina|cunt|pussy|pussies|clit|femcum|girlcum)\w*\]/i;
    var VAG2 = /\b(?:labia|netherlips|pussylips|cuntlips|lower lips)\b/i;
    // Signs that "your lips" is Steele's mouth even next to talk of Steele's pussy:
    // something Steele does with them ("you bite your lip"), a sound leaving them
    // ("a moan escapes your lips"), or a smile on them.
    var CUE_BEFORE = /(?:\b(?:bite|biting|bit|chew|chewing|lick|licking|licked|suck|sucking|suckle|suckling|nibble|nibbling|purse|pursing|smack|smacking|wipe|wiping|part|parting|wet|wetting|finger to|fingers to|hand to|hand over)\s+(?:on\s+|at\s+)?|\b(?:moan|moans|gasp|gasps|sigh|sighs|groan|groans|hiss|hisses|yelp|yelps|whimper|whimpers|squeal|squeals|cry|cries|grunt|grunts|curse|curses|word|words|smile|smiles|grin|grins|smirk|smirks|breath|breaths|scream|screams|whine|whines|laugh|laughs|giggle|giggles|mewl|mewls|squeak|squeaks|pant|pants|noise|sound)\b[^.!?“”]{0,30})$/i;
    var CUE_AFTER = /^\s+(?:curl|curls|twist|twists|quirk|quirks|part|parts|pull|pulls|spread|spreads|stretch|stretches)\s+(?:up\s+|back\s+)?into an?\s+(?:\w+\s+)?(?:smile|grin|smirk|o|“o”|pout)\b/i;
    // Fleshy words that only fit lips; with a beak they are dropped ("your plump lips" -> "your beak").
    var DROP = { plump: 1, pouty: 1, full: 1, fuller: 1, luscious: 1, kissable: 1, "bee-stung": 1, feminine: 1, painted: 1, glossy: 1, glossed: 1, lipsticked: 1, "dick-sucking": 1, "cock-sucking": 1, cocksucking: 1, "cocksucker": 1, thick: 1, puffy: 1, plush: 1, sultry: 1, lavish: 1, pillowy: 1, "pillow-soft": 1, lush: 1, "full-lipped": 1, fat: 1, "dick-sucking": 1, "dicksucking": 1, "cum-guzzling": 1, "cock-hungry": 1, "glossy-pink": 1, "lip-glossed": 1 };
    // Words before "lips" that mean labia or another body part's lips: never changed.
    var NOT_MOUTH = { lower: 1, nether: 1, outer: 1, inner: 1, pussy: 1, vaginal: 1, cunt: 1, labial: 1, "rear-mounted": 1, shared: 1, tail: 1, second: 1, other: 1, southern: 1, bottom: 1, vulvar: 1, cunny: 1, slit: 1, sex: 1, secret: 1, feminine: 0, twin: 1, both: 1, four: 1, many: 1, "pussy-": 1 };
    // Words that fit a beak as well ("your parted lips" -> "your parted beak").
    var KEEP = { own: 1, parted: 1, pursed: 1, puckered: 1, trembling: 1, quivering: 1, dry: 1, soft: 1, eager: 1, hungry: 1, greedy: 1, waiting: 1, suckling: 1, tender: 1, open: 1, opened: 1, sore: 1, numb: 1, sensitive: 1, closed: 1, sealed: 1, stretched: 1, wet: 1, sticky: 1, messy: 1, "cum-stained": 1, "cum-coated": 1, "cum-slick": 1, smiling: 1, grinning: 1, hesitant: 1, shaking: 1, gaping: 1, slack: 1, "slack-jawed": 1, salty: 1, sweet: 1, warm: 1, cold: 1, cool: 1, frozen: 1, bruised: 1, swollen: 1, aching: 1, hard: 1, firm: 1 };
    var PL = "\u2064";   // marks a beak that was plural lips until its verb is fixed
    var IRREG = { are: "is", were: "was", have: "has", "do": "does", "don’t": "doesn’t", "don't": "doesn't", "aren’t": "isn’t", "aren't": "isn't", "weren’t": "wasn’t", "weren't": "wasn't", "haven’t": "hasn’t", "haven't": "hasn't", go: "goes" };
    var VERBS = {};
    ("part curl meet close wrap tremble quiver press brush find open form move touch seal slide tingle twitch pucker linger travel trail kiss latch envelop encircle glide drift lock stretch work suck mash release pop leave stay purse spread descend return hover graze ghost smack dance feel burn ache grow stroke caress tighten slip crash cling connect pull tug split twist quirk bend flex struggle strain shape sting throb wander roam make take give slurp lap nibble nuzzle smear cover catch hug squeeze cradle swell peel drag run sweep play explore map follow start begin continue manage refuse fail try attempt seem look glisten shine prickle bob slurp savor savour taste test tease circle trace sink settle lift rise fall drop clamp wrap engulf swallow form hold grip bulge stay remain fit fasten fumble let mouth murmur whisper wrap rest come bump hit nip pinch twitch flutter hang dangle cling crack quirk turn tilt mingle meld collide smooch fight wrestle mold mould curve flare shimmer gleam glow sparkle pout shiver buzz vibrate flush redden darken ooze leak drip slobber smear widen narrow thin purse tense relax loosen soften harden").split(" ").forEach(function (v) { VERBS[v] = 1; });
    function third(v) {
        if (IRREG[v]) return IRREG[v];
        if (!VERBS[v]) return null;
        if (/(?:s|sh|ch|x|z|o)$/.test(v)) return v + "es";
        if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies";
        return v + "s";
    }
    // This sentence and the one before it (for the labia check).
    function sentenceAt(text, i, len) {
        var stops = /[.!?\n“”]/g, starts = [-1], m;
        while ((m = stops.exec(text)) && m.index < i) starts.push(m.index);
        var from = starts.length > 1 ? starts[starts.length - 2] : -1;
        var to = text.slice(i + len).search(/[.!?\n“”]/);
        return text.slice(from + 1, to < 0 ? text.length : i + len + to);
    }
    var MOUTHY = /\b(?:kiss|kisses|kissing|kissed|mouth|throat|teeth|jaw|lipstick|lip gloss|hers|her lips|his lips|their lips|smack|smacks)\b/i;
    function sentenceOnly(text, i, len) {
        var from = Math.max(text.lastIndexOf(".", i - 1), text.lastIndexOf("!", i - 1), text.lastIndexOf("?", i - 1), text.lastIndexOf("\n", i - 1), text.lastIndexOf("“", i - 1), text.lastIndexOf("”", i - 1));
        var to = text.slice(i + len).search(/[.!?\n“”]/);
        return text.slice(from + 1, to < 0 ? text.length : i + len + to);
    }
    var WET = /^(?:slick|soaked|drenched|dripping|moist|sopping|juicy|engorged|swollen|puffy|slippery|drooling|needy|quivering|flushed|wet|glistening|lavish)$/i;
    function labiaHere(text, i, len, adj) {
        var s = sentenceAt(text, i, len);
        if (adj && WET.test(adj)) s = text.slice(Math.max(0, i - 400), i + len + 200);
        if (!VAG.test(s) && !VAG2.test(s)) return false;
        // the pussy was only in the sentence before, and this one is about a mouth
        var own = sentenceOnly(text, i, len);
        if (!VAG.test(own) && !VAG2.test(own) && MOUTHY.test(own)) return false;
        var before = text.slice(Math.max(0, i - 50), i), after = text.slice(i + len, i + len + 50);
        return !(CUE_BEFORE.test(before) || CUE_AFTER.test(after));
    }
    // Inside quoted speech, "your lips" belongs to whoever Steele is talking to when
    // Steele is the one speaking (<i>“I want your lips on me,”</i> you say).
    var STEELE_SAYS = /\byou\s+(?:[a-z]+ly\s+)?(?:say|says|ask|tell|whisper|murmur|purr|moan|reply|respond|answer|growl|coo|tease|chuckle|laugh|giggle|smirk|grin|offer|suggest|insist|command|order|demand|beg|plead|gasp|groan|breathe|sigh|admit|add|continue|note|explain|start|call|shout|yell|hiss|mutter|mumble|quip|venture|declare|announce|whine|instruct|tell her|tell him|tell them|lean in|lean down|lean over|pant|say to)\b/i;
    function steeleSpeaking(text, i) {
        var open = text.lastIndexOf("“", i), close = text.lastIndexOf("”", i);
        if (open < 0 || close > open) return false;            // not inside a quote
        var end = text.indexOf("”", i);
        var before = text.slice(Math.max(0, open - 80), open);
        var after = end < 0 ? "" : text.slice(end + 1, end + 90);
        before = before.slice(Math.max(before.lastIndexOf(".") + 1, before.lastIndexOf("”") + 1, 0));
        after = after.split(/[.!?“]/)[0];
        return STEELE_SAYS.test(before) || STEELE_SAYS.test(after);
    }
    function cap(word, like) { return /^[A-Z]/.test(like) ? word.charAt(0).toUpperCase() + word.slice(1) : word; }

    function beakText(text) {
        if (typeof text !== "string" || text.indexOf("lip") < 0) return text;
        var t = text;
        // 1. "your lower lip" / "your bottom lip" / "your upper lip" (one half of the mouth)
        t = t.replace(/\b([Yy]our) (lower|bottom|upper|top) lip\b(?!s)/g, function (m, your, which, off, all) {
            if (labiaHere(all, off, m.length) || steeleSpeaking(all, off)) return m;
            var half = (which === "upper" || which === "top") ? "upper" : "lower";
            return cap("the " + half + " edge of your beak", your);
        });
        // 2. "her lips against yours" -> "her lips against your beak"
        t = t.replace(/\b(lips|mouth|muzzle|beak)((?: [a-z]+){0,2}? (?:against|to|on|onto|over|upon|with|meet|meets|find|finds|seal|seals|lock|locks|brush|brushes|crush|crushes|mash|mashes|cover|covers|claim|claims|capture|captures|press|presses|pressed|meeting|finding|brushing|locked|sealed)) yours\b/g, function (m, a, b) {
            return a + b + " your beak";
        });
        // 3. "your tongue and lips" -> "your tongue and beak"
        t = t.replace(/\b([Yy]our (?:[\w-]+ )?(?:tongue|mouth|teeth|face|cheeks|nose|chin))(,? and |, | or )lips\b/g, function (m, a, b, off, all) {
            if (labiaHere(all, off, m.length) || steeleSpeaking(all, off)) return m;
            return a + b + "beak";
        });
        // 4. "your lips", "your own lips", "your parted lips", "your plump lips"; also "your lip"
        t = t.replace(/\b([Yy]our) (?:([\w’'-]+) )?(lips|lip)\b(?![\w’'-])/g, function (m, your, adj, word, off, all) {
            var a = adj ? adj.toLowerCase() : "";
            if (a && (NOT_MOUTH[a] || /[’']s$/.test(a) || /^(?:pussy|cunt|vagin|labi|clit|tail|nether)/.test(a))) return m;   // pussy lips, nether lips, your tail's lips...
            if (labiaHere(all, off, m.length, a) || steeleSpeaking(all, off)) return m;
            var out = your + " " + (a && !DROP[a] ? adj + " " : "") + "beak";
            return word === "lips" ? out + PL : out;          // "bite your lip" -> "bite your beak"
        });
        // the verb after a beak that used to be plural lips: "your beak parts", "your beak is"
        if (t.indexOf(PL) >= 0) {
            t = t.replace(new RegExp(PL + "(\\s+(?:(?:[a-z]+ly|still|just|only|now|then|already|almost|barely|even|never|always|also|both|soon|instantly)\\s+)?)([a-z’']+)(?![a-z’'])", "g"), function (m, gap, v) {
                var f = third(v);
                return gap + (f || v);
            });
            t = t.split(PL).join("");
        }
        return t;
    }

    var parseDepth = 0;   // the parser calls itself for nested tags; fix only the outermost result
    function textOn() {
        if (!settings.text) return false;
        try { return realBeak(window.pc); } catch (err) { return false; }
    }
    function patchParser() {
        var parser = window.parser;
        if (!parser) return false;
        var proto = Object.getPrototypeOf(parser);
        if (!proto || typeof proto.parse !== "function") return false;
        var make = function (base) {
            return function () {
                var out;
                parseDepth++;
                try { out = base.apply(this, arguments); }
                finally { parseDepth--; }
                if (parseDepth === 0 && typeof out === "string" && out.indexOf("lip") >= 0 && textOn()) {
                    try { out = beakText(out); } catch (err) { console.warn("[TN Real Beaks] beak text", err); }
                }
                return out;
            };
        };
        if (!proto.parse.__tnRealBeaksText) {
            var base = proto.parse, wrapped = make(base);
            wrapped.__tnRealBeaksText = true;
            proto.parse = wrapped;
        }
        // The game made the parser before this mod ran, so it has its own copy of parse.
        if (Object.prototype.hasOwnProperty.call(parser, "parse") && typeof parser.parse === "function" && !parser.parse.__tnRealBeaksText) {
            var own = parser.parse, w = make(own);
            var fixed = function () { return w.apply(parser, arguments); };
            fixed.__tnRealBeaksText = true;
            parser.parse = fixed;
        }
        W.wraps.parse = true;
        return true;
    }
    (function waitForParser(tries) {
        if (patchParser()) return;
        if (tries < 600) setTimeout(function () { waitForParser(tries + 1); }, 500);
    })(0);

    // ---------------------------------------------------------------------------
    // v3.3 (3.3.2): no lipstick or lip gloss on a beak. Steele can still buy it; using
    // it with a beak shows one line and leaves it in the inventory (nothing is used up).
    // The game's lipstick and gloss items (0.9.169 and 0.9.170). Lip Tease is left alone,
    // since it also works on lipples and mouthginas.
    // ---------------------------------------------------------------------------
    var LIPSTICKS = {
        PhoenixShine: true, ChromaGloss: true, FirstAidFuschsia: true, EnergizingEmerald: true,
        SemenDemon: true, Gloomgloss: true, Stargloss: true
    };
    function isLipstick(item) {
        try { return !!item && typeof item.getClassName === "function" && LIPSTICKS[item.getClassName()] === true; }
        catch (err) { return false; }
    }
    function lipstickBlocked(item, user) {
        if (!isLipstick(item)) return false;
        var pc = window.pc;
        if (!pc || user !== pc) return false;
        try { return realBeak(pc); } catch (err) { return false; }
    }
    function lipstickLine(item) {
        var name = "lipstick";
        try { if (item.longName) name = item.longName; } catch (err) {}
        return "You pop the cap off the " + name + " and stop. Your beak is hard, smooth keratin with nothing soft to color, and anything you smeared on it would just rub off. You cap it again and put it back with the rest of your things.";
    }
    function patchInventory() {
        var pc = window.pc;
        if (!pc || !pc.inventory) return false;
        var proto = Object.getPrototypeOf(pc.inventory);
        if (!proto || typeof proto.useItem !== "function") return false;
        var make = function (base) {
            return function (item, user) {
                if (lipstickBlocked(item, user)) {
                    try { window.clearOutput(); window.output(lipstickLine(item)); } catch (err) {}
                    return false; // the game adds its Next button back to the inventory
                }
                return base.apply(this, arguments);
            };
        };
        if (!proto.useItem.__tnRealBeaksLipstick) {
            var wrapped = make(proto.useItem);
            wrapped.__tnRealBeaksLipstick = true;
            proto.useItem = wrapped;
        }
        // An inventory made before this ran may hold its own copy (window.autobind).
        var inv = pc.inventory;
        if (Object.prototype.hasOwnProperty.call(inv, "useItem") && typeof inv.useItem === "function" && !inv.useItem.__tnRealBeaksLipstick) {
            var own = make(inv.useItem);
            var fixedUse = function () { return own.apply(inv, arguments); };
            fixedUse.__tnRealBeaksLipstick = true;
            inv.useItem = fixedUse;
        }
        W.wraps.lipstick = true;
        return true;
    }
    (function waitForInventory(tries) {
        patchInventory();
        // Keep checking now and then: a new game or a load can bring a new inventory.
        setTimeout(function () { waitForInventory(tries + 1); }, tries < 120 ? 500 : 5000);
    })(0);

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        var pc = window.pc, has = false;
        try { has = !!pc && beaked(pc); } catch (err) {}
        var html = "Makes a beak a <b>real beak</b>, not a muzzle shaped like one: hard keratin tips on the upper and lower halves, soft, flexible inner edges, and no teeth.";
        html += "<br><br>Scenes stop calling your beak a snout or muzzle, every line about your lips says beak instead (\"you bite your beak\", \"a moan escapes your beak\"; pussy lips are left alone), lipstick and lip gloss stay in your pack (you can still buy them), [pc.lips] become your soft beak edges, and your appearance and the beak transformation describe a real beak. Your save is not changed.";
        html += MK.check("toggle", settings.on, "Real beaks");
        html += MK.sub("beaks", settings.on, MK.check("npc", settings.npc, "NPC beaks too") + MK.check("text", settings.text, "Beak text in scenes", "Scene lines about Steele's lips say beak instead."));
        html += MK.status("Steele has a beak right now: " + (has ? "yes" : "no") + ".");
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "toggle") { settings.on = !!v; save(); }
            if (key === "npc") { settings.npc = !!v; save(); }
            if (key === "text") { settings.text = !!v; save(); }
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        var pc = window.pc, has = false;
        try { has = !!pc && beaked(pc); } catch (err) {}
        var html = "Makes a beak a <b>real beak</b>, not a muzzle shaped like one: hard keratin tips on the upper and lower halves, soft, flexible inner edges, and no teeth.";
        html += "\n\nScenes stop calling your beak a snout or muzzle, every line about your lips says beak instead (\"you bite your beak\", \"a moan escapes your beak\"; pussy lips are left alone), lipstick and lip gloss stay in your pack (you can still buy them), [pc.lips] become your soft beak edges, and your appearance and the beak transformation describe a real beak. Your save is not changed.";
        html += "\n\n<b>Real beaks: " + (settings.on ? "On" : "Off") + "</b>";
        html += "\nNPC beaks too: " + (settings.npc ? "On" : "Off");
        html += "\nBeak text in scenes: " + (settings.text ? "On" : "Off") + " (scene lines about Steele's lips say beak instead)";
        html += "\nSteele has a beak right now: " + (has ? "yes" : "no") + ".";
        html += '<button type="button" data-mod-act="toggle">Real beaks: ' + (settings.on ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="npc">NPC beaks too: ' + (settings.npc ? "On" : "Off") + "</button>";
        html += '<button type="button" data-mod-act="text">Beak text in scenes: ' + (settings.text ? "On" : "Off") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Real Beaks",
            author: "TN",
            description: "A beak is a real beak: hard tips, soft inner edges, no teeth, and no more muzzle or snout text.",
            supportsToggle: true,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: function (act) {
                if (act === "toggle") { settings.on = !settings.on; save(); return true; }
                if (act === "npc") { settings.npc = !settings.npc; save(); return true; }
                if (act === "text") { settings.text = !settings.text; save(); return true; }
                return false;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnRealBeaks = {
        status: function () {
            var pc = window.pc, has = false;
            try { has = !!pc && beaked(pc); } catch (err) {}
            return { on: settings.on, npc: settings.npc, text: settings.text, active: modOn(), pcHasBeak: has, lipstickBlocked: (function () { try { return realBeak(window.pc); } catch (e) { return false; } })(), hooks: JSON.parse(JSON.stringify(W.wraps)) };
        },
        set: function (on) { settings.on = !!on; save(); return settings.on; },
        setNpc: function (on) { settings.npc = !!on; save(); return settings.npc; },
        setText: function (on) { settings.text = !!on; save(); return settings.text; },
        beakText: beakText,
        isLipstick: isLipstick,
        tfText: tfText,
        _face: faceText,
        _mouth: fixMouth,
        _edge: edgeDescript
    };
})();
