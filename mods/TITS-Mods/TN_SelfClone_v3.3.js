/* TN Self-Clone for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Written by Claude for Neston. Needs TN_SelfClone_v3.3.mod (Masturbate menu entries) and
   Nursery IVF (TN_NurseryIVF_v3.3 .mod/.js), whose pregnancy, birth scene and nursery records it uses.

   Nest's ask: Steele can fertilize their own egg with their own seed, which makes a baby clone of
   Steele, during prehensile self-sex, as a herm, or with the nursery's IUI suite.

   Masturbate menu (Steele needs a cock and a pussy):
   - Coil Inside: with a prehensile cock (prehensile flag, tentacle or cockvine), it curls back and
     fucks your own pussy.
   - Self-Seed: any herm. Jerk off, catch the load and push it into your own pussy.
   Either can make Steele pregnant with a clone. Chance: Steele's fertility and cum quality as the
   game counts them, (fertility + cum quality) / 2 = t, chance 1 - e^(-0.223 t), at most 90%.
   Birth control, Sterilex, Infertile or Firing Blanks make one of them 0, so no chance at all.
   IUI suite (Nursery IVF): pick your own sample and "You" as the carrier.
   The clone: the Nursery IVF pregnancy (term from its settings, default 180 days), about 1 in 10
   identical twins, Steele's race, eyes, hair and skin, born at the Tavros nursery as the game's own
   child records under "Steele (Clone)". Sex: like Steele (herm -> herm) by default, or nature
   decides (settings). The birth scene lets you name the baby, or leave it unnamed.
   Holo-Lock Chastity: a locked cage or belt hides both entries.
   Settings: Options > TN Mod Settings > "Self-Clone". Flags: TN_SELFCLONE_TIMES, TN_SELFCLONE_HITS. */
(function () {
    "use strict";
    if (window.tnSelfClone) return;

    var MOD_ID = "TN_SelfClone", NAME = "Self-Clone";
    var STORE = "tn.selfClone.v1";

    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [SelfClone] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SelfClone] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function ivf() { return window.tnNurseryIVF && typeof window.tnNurseryIVF.selfConceive === "function" ? window.tnNurseryIVF : null; }
    function on() { return modOn() && !!window.flags && !!window.pc && !!ivf(); }
    function parse(t) { return P(function () { return ParseText(t); }, t); }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function incF(k) { if (window.flags) flags[k] = (Number(flags[k]) || 0) + 1; }

    /* ---------- Settings (this device) ---------- */
    var settings = { sex: "like", force: false };
    try {
        var raw = JSON.parse(localStorage.getItem(STORE) || "{}");
        if (raw.sex === "nature") settings.sex = "nature";
    } catch (err) {}
    function saveSettings() { try { localStorage.setItem(STORE, JSON.stringify({ sex: settings.sex })); } catch (err) {} }

    /* ---------- Who can ---------- */
    function herm() { return P(function () { return pc.hasCock() && pc.hasVagina(); }, false); }
    // Index of Steele's first prehensile cock, or -1.
    function prehensileCock() {
        return P(function () {
            var G = window.GLOBAL;
            for (var i = 0; i < pc.cocks.length; i++) {
                var c = pc.cocks[i];
                if (pc.hasCockFlag(G.FLAG_PREHENSILE, i)) return i;
                if (c.cType === G.TYPE_TENTACLE || (G.TYPE_COCKVINE !== undefined && c.cType === G.TYPE_COCKVINE)) return i;
            }
            return -1;
        }, -1);
    }
    // Holo-Lock Chastity: a locked cage takes the cock away, a locked belt the pussy.
    function chastityBlocked() {
        if (P(function () { return typeof window.tnChastityCockLocked === "function" && window.tnChastityCockLocked(); }, false)) return true;
        return P(function () {
            if (typeof window.tnChastityFilterFaps !== "function") return false;
            var t = { simple: [{ text: "Vaginal" }], crew: [], toys: [], installed: [] };
            var r = window.tnChastityFilterFaps(t);
            return !(r && r.simple && r.simple.length);
        }, false) || P(function () { return pc.isChastityBlocked && pc.isChastityBlocked(); }, false);
    }
    function chance() {
        var f = Number(P(function () { return pc.fertility(); }, 0)) || 0;
        var q = Number(P(function () { return pc.cumQuality(); }, 0)) || 0;
        if (f <= 0 || q <= 0) return 0;
        return Math.min(0.9, 1 - Math.exp(-0.223 * ((f + q) / 2)));
    }
    function canCarry() { var m = ivf(); return !!m && P(function () { return m.pcCanCarry(); }, false); }

    /* ---------- Masturbate menu (called by the .mod) ---------- */
    window.tnSelfCloneFaps = function (lists, Fap) {
        if (!lists || !on() || !herm() || chastityBlocked()) return lists;
        try {
            var e;
            if (prehensileCock() >= 0) {
                e = new Fap();
                e.text = "Coil Inside";
                e.ttHeader = "Coil Inside";
                e.ttBody = "Curl your prehensile cock back and fuck your own pussy. Fertile and virile, you might end up carrying a clone of yourself.";
                e.func = function () { scene("coil"); };
                lists.simple.push(e);
            }
            e = new Fap();
            e.text = "Self-Seed";
            e.ttHeader = "Self-Seed";
            e.ttBody = "Jerk off, catch your load and push it into your own pussy. Fertile and virile, you might end up carrying a clone of yourself.";
            e.func = function () { scene("seed"); };
            lists.simple.push(e);
        } catch (err) { dbg("menu: " + err); }
        return lists;
    };

    /* ---------- Scenes ---------- */
    function scene(kind) {
        clearOutput(); clearMenu();
        P(function () { showName("\nSELF-LOVE"); });
        P(function () { author("TN"); });
        var x = kind === "coil" ? prehensileCock() : 0;
        if (x < 0) x = 0;
        var ck = "[pc.cock " + x + "]";
        var txt;
        if (kind === "coil") {
            txt = para(
                "You get comfortable, [pc.legs] spread, and let your hand wander down to " + ck + ". It doesn’t need much encouragement. It stirs, thickens and lifts, then sways on its own, the way only a prehensile cock can, tasting the air like it already knows what you want.",
                "You stroke it slowly to begin with, palm gliding from base to tip, and it leans into your hand like a cat begging to be petted. Your other hand slips lower to tease your [pc.vagina], parting your lips and circling your [pc.clit] until you’re slick and aching. Your cock bends to watch, its tip bobbing just above your fingers, leaking a hot bead of pre that drips down onto your mound.",
                "You let it. It curls down and back on itself, the [pc.cockHead " + x + "] slipping between your lips until it finds your [pc.vagina]. The first push is the strangest thing you’ve ever felt: filling yourself and being filled in the same breath, every inch you sink in doubled back at you.",
                "You hold still and just feel it. Your walls flutter and squeeze around your own shaft, and every squeeze is something you feel twice: the tight, wet grip from the inside and the pressure of being stretched from the outside. Your hips twitch on their own. A low, shaky moan slips out of you before you can stop it.",
                "Then it starts to move. It draws back slowly, coil by coil, until only the [pc.cockHead " + x + "] is left inside, then slides home again, deeper than before. You grip the sheets with one hand and rub your [pc.clit] with the other while your cock finds its rhythm, curling just so on every stroke to drag across the spot that makes your toes curl.",
                "After that, there’s no thinking at all. Your cock coils and thrusts with a mind of its own while your pussy clenches around it, each stroke feeding the other, until the two halves of your pleasure crash together. You cum and cum, [pc.cumNoun] pumping deep into your own womb while your walls milk every last drop out of you.",
                "Even then, it doesn’t want to leave. It stays coiled inside you, twitching with each fading pulse, while aftershocks ripple through your pussy and squeeze out one last weak spurt. When it finally slips free, it curls up against your thigh, spent and sticky, and a slow trickle of your own [pc.cumNoun] follows it out."
            );
        } else {
            txt = para(
                "You get comfortable, [pc.legs] spread, and take your time with " + ck + ", stroking it to full hardness while your other hand teases your [pc.vagina] until it’s slick and eager.",
                "You find a rhythm with both hands at once: long, twisting strokes along your shaft, and two fingers sliding in and out of your [pc.vagina] to match. Every time your thumb brushes your [pc.clit] your cock jerks in your fist, and every time you squeeze your [pc.cockHead " + x + "] your pussy clenches around your fingers. Your body can’t decide which half of you to listen to, so it listens to both.",
                "You tease yourself right to the edge, then ease off, then do it again, until your [pc.thighs] are trembling and pre is drooling down your shaft and over your knuckles. Your pussy is so wet that you can hear it.",
                "When you feel it building, you cup your hand under your [pc.cockHead " + x + "] and let go. The first ropes of [pc.cumNoun] splash hot into your palm, then over your fingers, and you don’t waste a drop of it.",
                "You keep stroking through it, milking yourself rope by rope until your palm is brimming and warm, cupped carefully so none of it spills. Your cock twitches out one last weak spurt, and you catch that too.",
                "You slide your sticky fingers into your own pussy and push your load as deep as it’ll go, curling and pressing until your pussy clenches down in a second, shuddering orgasm that drinks it all in.",
                "You keep your fingers there long after, slowly rocking them in and out and pushing back every drop that tries to escape, until your breathing slows and the last flutters inside you finally fade."
            );
        }
        var c = chance(), fresh = canCarry();
        var hit = false;
        if (c > 0 && fresh) {
            hit = settings.force || Math.random() < c;
            settings.force = false;
            if (hit) hit = !!P(function () { return ivf().selfConceive(Math.floor(Math.random() * 10) === 0 ? 2 : 1); }, false);
            dbg("self-seed " + Math.round(c * 100) + "% -> " + (hit ? "took" : "no"));
        }
        incF("TN_SELFCLONE_TIMES");
        if (hit) incF("TN_SELFCLONE_HITS");
        var tail = c > 0 && fresh
            ? "You lie there afterwards with a hand on your belly, full of yourself in every sense. If any of that takes, there’ll be only one person’s genes in there."
            : "You lie there afterwards, warm and boneless and very pleased with yourself.";
        output(parse(para(txt, tail)));
        P(function () { if (kind === "coil") pc.cuntChange(0, pc.cockVolume(x), false); });
        P(function () { pc.orgasm(); });
        P(function () { processTime(20 + Math.floor(Math.random() * 10)); });
        addButton(0, "Next", function () { P(mainGameMenu); });
    }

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
            if (key === "sex" && (v === "like") !== (settings.sex === "like")) { settings.sex = settings.sex === "like" ? "nature" : "like"; saveSettings(); }
            MK.redraw(root, pageHtml(), pageBind);
        });
    }
    /* ---------- Settings page ---------- */
    function pageHtml() {
        var L = [];
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        L.push("Steele can make a baby clone of themself: <b>Coil Inside</b> (a prehensile cock fucks your own pussy) and <b>Self-Seed</b> (any herm) in the Masturbate menu, or your own sample with you as the carrier in the nursery’s IUI suite.");
        if (!window.tnNurseryIVF) L.push("<b>Needs Nursery IVF</b> (TN_NurseryIVF_v3.3), which carries the pregnancy. Without it nothing shows.");
        if (window.flags && window.pc) {
            L.push("<b>Right now:</b> " + (herm() ? "you’re a herm" + (prehensileCock() >= 0 ? " with a prehensile cock" : "") : "you need a cock and a pussy") + "; chance per try " + Math.round(chance() * 100) + "%" + (canCarry() ? "" : " (your womb is busy)") + ".");
            L.push("<b>Tries so far:</b> " + (Number(flags.TN_SELFCLONE_TIMES) || 0) + ", clones conceived: " + (Number(flags.TN_SELFCLONE_HITS) || 0));
        }
        if (MK) L.push({ mk: MK.choose("sex", "<b>Clone’s sex</b>", [["like", "Like Steele at conception"], ["nature", "Nature decides"]], settings.sex === "like" ? "like" : "nature") });
        else L.push("<b>Clone’s sex:</b> " + (settings.sex === "like" ? "Like Steele at conception" : "Nature decides") + "<button data-mod-act=\"sex\">Change</button>");
        L.push("<b>Testing:</b> " + (settings.force ? "the next try will take (if you can carry)" : "") + "<button data-mod-act=\"force\">Next Try Takes</button>");
        L.push("Removing this mod leaves a clone pregnancy to Nursery IVF, which still carries it to term.");
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Steele can make a baby clone of themself: self-sex as a herm (or with a prehensile cock), or their own sample in the nursery’s IUI suite. Needs Nursery IVF.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: function (act) {
                if (act === "sex") { settings.sex = settings.sex === "like" ? "nature" : "like"; saveSettings(); }
                if (act === "force") settings.force = !settings.force;
                return true;
            }
        });
        return true;
    }

    window.tnSelfClone = {
        version: "3.3",
        sexMode: function () { return settings.sex; },
        _test: { scene: scene, chance: chance, herm: herm, prehensileCock: prehensileCock, chastityBlocked: chastityBlocked, settings: settings, pageHtml: pageHtml, canCarry: canCarry }
    };
    var tries = 0;
    (function boot() { if (!register() && tries++ < 120) setTimeout(boot, 500); })();
    dbg("loaded");
})();
