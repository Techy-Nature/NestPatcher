/* TN Azra No Cock for Trials in Tainted Space (Modv3.1, checked against 0.9.169).
   Once Steele is Azra's stud, Steele can ask her to give up her cock. If she agrees, she
   makes a resorption serum in her lab and takes it: her cock and her balls go, her pussy
   stays. Her body really changes (it's saved in your save), and she keeps a sample of the
   old tissue, so she can grow it all back whenever you ask.

   - Where: her crew menu aboard your ship, slot "Her Cock" (once you're her stud, she isn't
     strictly professional with you, and you've slept with her). Once she's taken the serum,
     the same slot reads "Regrow It".
   - While she has no cock (TN_AzraNoCock_v3.1.mod points the game at the hooks below):
       Appearance, Talk > Her Sex, the Sex greeting, Shower Sex (Fuck Her Cunt and Tribbing),
       Rawdogging, Get Pampered and the morning after read right without her cock and balls.
       Give Blowjob becomes Eat Her Out (a new lab scene). Hyper Docking, Mom-Dom and the
       shower's Thighs&Frot are greyed out, because they're built around her cock.
       Her "sneaks into your bed" morning is a new scene where she rides you instead.
       The random "Azra is feeding the tentacles" visit doesn't happen (it's all about her cock).
   - Busts: the game's nude Azra art shows her cock. While she has none, her nude busts use
     Techy-Nest's edited art from TN_AzraNoCockBusts.js (azra_nc_nude, and azra_nc_preg_nude
     once she's visibly pregnant), shown through the game's custom-bust feature
     (flags.artistOverrides / flags.pathOverrides). Setting: Edited art (the default) or
     Clothed. Without TN_AzraNoCockBusts.js her clothed art is used.
   - Flags: TN_AZRA_NOCOCK (1 = she took the serum), TN_AZRA_NOCOCK_BODY (her old cock and
     balls, as text, for Regrow It), TN_AZRA_NOCOCK_TIMES (how many times she took it).
   - Turned off (Android switch): the "Her Cock" offer goes away. If she already has no cock,
     she stays that way, the scene fixes keep working, and Regrow It stays in her menu, so
     nothing breaks. Remove the mod only after Regrow It: her body change is in your save.

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnAzraNC) return;

    var MOD_ID = "TN_AzraNoCock";
    var NAME = "Azra No Cock";
    var STORE = "tn.azraNoCock.v1";
    var AUTHOR = "Techy-Nest";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [AzraNoCock] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[AzraNoCock] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags || {}; }
    function A() { return window.azra; }
    function PC() { return window.pc; }
    function say(text) { return "<i>“" + text + "”</i>"; }
    function out(text) { window.output(text); }

    // ---------------------------------------------------------------------------
    // Settings (device-wide, like the other TN mods)
    // ---------------------------------------------------------------------------
    var settings = (function load() {
        var s = { bust: "art" };
        try {
            var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
            if (saved && saved.bust === "clothed") s.bust = "clothed";
        } catch (err) {}
        return s;
    })();
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }

    // ---------------------------------------------------------------------------
    // Her body
    // ---------------------------------------------------------------------------
    function azraHasCock() { var a = A(); return !!a && P(function () { return a.cocks.length > 0; }, true); }
    // True while Azra has no cock because she took the serum. Everything else keys off this,
    // so a de-cocked Azra stays consistent even if the mod's switch is off.
    function on() { return F().TN_AZRA_NOCOCK === 1 && !!A() && !azraHasCock(); }
    function studReady() {
        var a = A();
        return !!a && P(function () { return a.stud() && !a.professional() && F().AZRA_SEXED !== undefined; }, false);
    }

    var COCK_KEYS = ["cLengthRaw", "cLengthMod", "cThicknessRatioRaw", "cThicknessRatioMod", "cType", "cockColor",
        "knotMultiplier", "flaccidMultiplier", "virgin", "flags", "pierced", "piercing", "cocksock"];
    function snapshot() {
        var a = A(), body = { cocks: [], balls: 2, ballSizeRaw: 10, ballFullness: 100 };
        P(function () {
            a.cocks.forEach(function (c) {
                var copy = {};
                COCK_KEYS.forEach(function (k) {
                    if (c[k] === undefined || typeof c[k] === "function") return;
                    if (k === "piercing" || k === "cocksock") return; // items: the game rebuilds empty ones
                    copy[k] = Array.isArray(c[k]) ? c[k].slice() : c[k];
                });
                body.cocks.push(copy);
            });
            body.balls = a.balls;
            body.ballSizeRaw = a.ballSizeRaw;
            body.ballFullness = a.ballFullness;
        });
        return body;
    }
    function removeCock() {
        var a = A(), f = F();
        if (!a) return false;
        f.TN_AZRA_NOCOCK_BODY = JSON.stringify(snapshot());
        P(function () { a.removeCocks(); });
        P(function () { a.cocks = []; });
        P(function () { a.balls = 0; });
        P(function () { a.resetDefaultGenitalia(); });
        f.TN_AZRA_NOCOCK = 1;
        f.TN_AZRA_NOCOCK_TIMES = (f.TN_AZRA_NOCOCK_TIMES || 0) + 1;
        dbg("serum taken, cocks: " + P(function () { return a.cocks.length; }, "?"));
        return true;
    }
    function regrowCock() {
        var a = A(), f = F(), body = null;
        if (!a) return false;
        try { body = JSON.parse(f.TN_AZRA_NOCOCK_BODY || "null"); } catch (err) { body = null; }
        if (!body || !body.cocks || !body.cocks.length) {
            // Her starting body (the game's own numbers), if the sample text is missing.
            body = { cocks: [{ cLengthRaw: 20.4, cThicknessRatioRaw: 1.2, cType: P(function () { return GLOBAL.TYPE_SUULA; }, 0),
                flags: P(function () { return [GLOBAL.FLAG_APHRODISIAC_LACED, GLOBAL.FLAG_STINGER_BASED, GLOBAL.FLAG_STINGER_TIPPED]; }, []) }],
                balls: 2, ballSizeRaw: 10, ballFullness: 100 };
        }
        P(function () {
            a.cocks = [];
            body.cocks.forEach(function (saved) {
                a.createCock(saved.cLengthRaw || 20.4, saved.cThicknessRatioRaw || 1.2);
                var c = a.cocks[a.cocks.length - 1];
                Object.keys(saved).forEach(function (k) { c[k] = Array.isArray(saved[k]) ? saved[k].slice() : saved[k]; });
            });
        });
        P(function () { a.balls = body.balls === undefined ? 2 : body.balls; });
        P(function () { a.ballSizeRaw = body.ballSizeRaw === undefined ? 10 : body.ballSizeRaw; });
        P(function () { a.ballFullness = body.ballFullness === undefined ? 100 : body.ballFullness; });
        P(function () { a.resetDefaultGenitalia(); });
        delete f.TN_AZRA_NOCOCK;
        delete f.TN_AZRA_NOCOCK_BODY;
        dbg("regrown, cocks: " + P(function () { return a.cocks.length; }, "?"));
        return true;
    }

    // For the game's own size checks (a fallback length when she has no cock).
    function len() { var a = A(); return P(function () { return a.cocks.length ? a.cocks[0].cLength() : 20.4; }, 20.4); }

    // ---------------------------------------------------------------------------
    // Busts: the game's nude Azra art shows her cock
    // ---------------------------------------------------------------------------
    // Nude busts without her cock (TN_AzraNoCockBusts.js), shown through the game's
    // custom-bust feature with blob URLs, like the Azra Family pregnant busts.
    var bustUrls = {};
    function bustUrl(key) {
        if (bustUrls[key]) return bustUrls[key];
        var data = window.tnAzraNCBustData && window.tnAzraNCBustData[key];
        if (!data) return null;
        try {
            var bin = atob(data.slice(data.indexOf(",") + 1)), bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            bustUrls[key] = URL.createObjectURL(new Blob([bytes], { type: "image/webp" }));
        } catch (err) {
            bustUrls[key] = data;
        }
        return bustUrls[key];
    }
    // Points the bust name at our picture. Returns false if the picture is missing or the
    // player set their own custom art for that name (theirs wins).
    function useArt(name) {
        var f = window.flags, url = bustUrl(name);
        if (!f || !url) return false;
        if (!f.artistOverrides) f.artistOverrides = {};
        if (!f.pathOverrides) f.pathOverrides = {};
        var cur = f.pathOverrides[name];
        if (cur && !cur.tnAzraNC) return f.artistOverrides[name] === "custom";
        if (!(cur && cur.x1 === url && f.artistOverrides[name] === "custom")) {
            f.artistOverrides[name] = "custom";
            f.pathOverrides[name] = { tnAzraNC: true, x1: url, x2: url, x4: url, originalWidth: 1550, originalHeight: 1500,
                artist: "Adjatha (edit: Techy-Nest)", title: name === "azra_nc_preg_nude" ? "Azra (Pregnant Nude)" : "Azra (Nude)", description: "" };
        }
        return true;
    }
    function clothedBust(self, orig) {
        var r = orig.call(self, false);
        if (typeof r === "string" && /_NUDE$/.test(r)) {
            r = "AZRA_BIG";
            if (P(function () { return self.isCrew() && self.inSteelesuit(); }, false)) r += "_STEELE";
        }
        return r;
    }
    function hookBust() {
        var a = A();
        if (!a) return false;
        var proto = Object.getPrototypeOf(a);
        if (!proto || typeof proto.bustString !== "function") return false;
        if (proto.bustString.__tnAzraNC) return true;
        var orig = proto.bustString;
        var w = function () {
            var r = orig.apply(this, arguments);
            if (typeof r !== "string" || !/_NUDE$/.test(r) || !on()) return r;
            var preg = /_PREG_NUDE$/.test(r);
            if (settings.bust !== "clothed") {
                var name = preg ? "azra_nc_preg_nude" : "azra_nc_nude";
                if (P(function () { return useArt(name); }, false)) return name.toUpperCase();
            }
            return clothedBust(this, orig);
        };
        w.__tnAzraNC = true;
        w.__tnOriginal = orig;
        proto.bustString = w;
        return true;
    }

    // ---------------------------------------------------------------------------
    // Scene text: the game's lines about her cock and balls, rewritten for her new body.
    // Each rule is [text the game prints, what to print instead]. {*} = any text in
    // between (a game variable or a part we don't touch). Curly quotes also match the
    // &rsquo;-style entities some newer scenes print.
    // ---------------------------------------------------------------------------
    var RULES = [
        // --- Appearance
        [" You know for a fact that she’s hiding a fat, tendril-ringed dick under there.{*}Just behind are the folds of her sweet little pussy, tempting you",
         " You know for a fact that there’s nothing under there anymore but the folds of her sweet little pussy, smooth and bare since she took her serum, tempting you"],

        // --- Talk > Her Sex (once you've slept together)
        ["<i>“Do you like being a [herm|npc|f]?”</i>",
         "<i>“Do you ever miss it?”</i> You let your gaze drift down to her crotch."],
        ["Azra’s eyes twinkle mischievously. <i>“I do.”</i>{*}<i>“How salacious!”</i>",
         "Azra’s eyes twinkle mischievously. <i>“Sometimes. Mostly first thing in the morning, when I wake up with that old itch and there’s nothing there to take it out on.”</i> She shifts restlessly, crossing then recrossing her thighs. <i>“But it was my choice, and I’d make it again. My body feels like it’s entirely mine now, and I have a stud to scratch every itch I have left.”</i> The suula fidgets further, tail wiggling behind her. <i>“You certainly didn’t seem to mind it in the shower.”</i> A rose-hued blush creeps over her cheeks. <i>“And I most definitely don’t mind being so... receptive.”</i> She gasps at her own lewdness. <i>“How salacious!”</i>"],

        // --- Talk > Her Sex > Yes
        ["Her lust-fattened suula-cock bobs, stiffening by the second, backed up by shining balls who look to have bathed in pussyjuice.",
         "Between her thighs, her bare golden mound glistens, already slick enough to look like it’s bathed in pussyjuice."],
        ["A lust-fattened suula-cock flops free, backed up by shining balls who look to have bathed in pussyjuice.",
         "Between her thighs, her bare golden mound glistens, already slick enough to look like it’s bathed in pussyjuice."],

        // --- Sex > Call Out
        ["Azra rubs the back of her neck, her exposed cock growing larger by the second.",
         "Azra rubs the back of her neck, pressing her bare thighs together as a fresh bead of slick runs down one of them."],
        ["That’s why dickgirls should totally go commando - or get that cute crotchless kind that lets their dick hang out for easy access.",
         "That’s why sexy shark-girls should totally go commando - or get that cute crotchless kind that keeps everything ready for easy access."],

        // --- Shower Sex: the intro
        ["Silhouetted through the shower’s privacy field is Azra, completely nude and aroused, if the pixelated distention emerging from her crotch is any indication. Azra is <i>hung</i>. It’s big enough for her to give ",
         "Silhouetted through the shower’s privacy field is Azra, completely nude and aroused, if the way her hips keep rolling is any indication. There’s nothing jutting from her crotch to spoil the silhouette anymore, just one long, smooth sweep of curves from her wide hips to her tail, curves big enough to give "],
        [" The things that could do to a more modestly proportioned individual",
         " The things she could do to a more modestly proportioned individual"],
        ["Azra’s cock is enormous. You know because you’re approximately level with the tip. It bows slightly under its own weight, showing you the shiny reddened crown and the ring of tentacles that stroke and slither over the water-moistened flesh. A hairless ballsack hangs behind, taut from its two softball sized passengers. Hidden just behind is her pussy. You can’t see it, but you can sure as hell smell it.",
         "Azra’s crotch is right at eye level, and nothing gets in the way of it anymore. Her mound is smooth and hairless, plump with arousal, the golden lips parted just enough to show her black-rimmed slit and the tips of the tiny tentacles stirring inside it. Water runs over it in glistening rivulets. You can sure as hell smell it, too."],
        ["Azra’s cock is big enough that it nearly stabs you in the chest. The bulbous, shiny crown is ringed by a tiny tentacles that stroke and slither across the water-moistened flesh.",
         "Azra’s hips are right in front of you, and with nothing jutting out between them anymore, there’s no hiding the smooth golden mound below her belly. Tiny tentacles peek from between its swollen lips, stroking and slithering across the water-moistened folds."],
        [" Just beneath is a smooth, hairless ballsack, stretched taut by the two {*}-sized testes inside. She’s got a pussy somewhere back there too. You can smell",
         " Her pussy is all there is down there now, puffy and wet and impossible to miss. You can smell"],
        ["Even if her immense dick wasn’t jutting out, down below, you’d know.",
         "Even if you couldn’t see her slick, swollen mound down below, you’d know."],
        ["Azra’s big, drippy suula cock is rubbing against you, the tendrils leaving a little extra venom behind each time.",
         "Azra’s fingers keep dipping between her own legs and trailing back across you, slick with the venom of her pussy’s tendrils, leaving a little extra behind each time."],

        // --- Shower Sex > Fuck Her Cunt
        ["You giggle and nimbly slip a hand beneath her balls to get at the sopping-wet cunt behind.",
         "You giggle and nimbly slip a hand between her thighs to get at the sopping-wet cunt waiting there."],
        ["You slide a hand under her balls to feel the sopping-wet folds of her pussy.",
         "You slide a hand between her thighs to feel the sopping-wet folds of her pussy."],
        ["You slide a hand under her sack to get at the steamy delta behind.",
         "You slide a hand down her belly to get at the steamy delta below."],
        ["You reach under her balls and grab her lust-thickened pussy-lips",
         "You reach between her legs and grab her lust-thickened pussy-lips"],
        ["Meanwhile, her exposed cock leaks a stream of pre across your uncovered ",
         "Meanwhile, her slick, bare mound presses down toward your uncovered "],
        ["sealing Azra’s pre-jizz inside like some kind of perverse marinade.",
         "sealing her venom-laced juices inside like some kind of perverse marinade."],
        ["There’s no chance of leakage - not Azra’s sealed-in pre, nor your own ejaculate.",
         "There’s no chance of leakage - not Azra’s juices, nor your own ejaculate."],
        ["More pre bursts out of the tip of her cock, showering across your [pc.chest].{*}If she had a problem with her nuts being sandwiched between your bellies, she wouldn’t be urging you onward.",
         "Her smooth, bare mound grinds against you with every thrust, and slick runs down the insides of her thighs. Maybe you’re putting too much pressure on her clit, squeezing the moans right out of her. Then again, maybe the motherly suula is just that into it. If she had a problem with being pinned between your bodies, she wouldn’t be urging you onward."],
        ["She opens her netherlips with her fingers, her ballsack draped over her wrist to allow you to see the squirming flesh below.",
         "She opens her netherlips with her fingers, letting you see the squirming flesh inside."],
        ["Her dick flops, spurting enough pre to shine your [pc.belly].",
         "Her pussy gushes around you, spattering enough slick to shine your [pc.belly]."],
        ["and her dick flexes. The thick tube of suula meat plumps, the urethra bulging with an enormous load of soon to be wasted seed. She grabs onto you",
         "and her whole body goes taut. Her cunt clenches, the tendrils inside wringing you in rippling waves. She grabs onto you"],
        [". Her spooge-spurting dick burrows into your cleavage. There it spills what feels like gallons of creamy goo, pushing out flows heavy enough to make watered-down jizz bubble up out of her bosom like lava from a chin-painting volcano.",
         ". Her face burrows into your cleavage, and she moans into it, her hips bucking against you while her pussy gushes around you."],
        [". Her spooge-spurting dick slides up and down your pre-painted chest, spilling what feels like gallons of creamy goo. Some deflects off your chin, but most bubbles up to cascade across your pecs like a pearlescent wave.",
         ". Her slick mound grinds against you as she rides it out, her pussy gushing around you and spilling her honey down both your thighs."],
        ["Not when her alien cock is erupting like a geyser, the aphrodisiac-laden tentacles chemically forcing you",
         "Not when her alien cunt is gushing like a geyser, the aphrodisiac-laden tentacles inside chemically forcing you"],
        ["She nuzzles back against you, her dick still leaking, still drooling hot semen across your body.",
         "She nuzzles back against you, her pussy still fluttering, still drooling hot honey down her thighs."],

        // --- Shower Sex > Tribbing
        ["rubbing yourself one handed while the other explores the dewy treasure behind the angelic shark-girl’s balls.",
         "rubbing yourself one handed while the other explores the dewy treasure between the angelic shark-girl’s thighs."],
        ["<i>“I think this big, goofy dick needs to get out of the way,”</i> you say, reaching under Azra’s balls to fondle her sodden slit. <i>“Because I want this on my cunt.”</i>",
         "<i>“I love that there’s nothing in the way anymore,”</i> you say, reaching between Azra’s thighs to fondle her sodden slit. <i>“Because I want this on my cunt.”</i>"],
        ["You answer her question by reaching under her balls to grope at the dewy treasure below.",
         "You answer her question by reaching between her thighs to grope at the dewy treasure there."],
        ["Her dick, flopped to the side, stiffens as her own movements stimulate her further.{*}you can use her cock as a barometer for how good you’re making her feel.",
         "With no dick in the way anymore, every inch of her mound is yours to grind on, and she rolls her hips up to meet you. Her clit swells against yours, stiffening and throbbing, and after watching her face for a minute, never letting up, you realize you can use her breathing as a barometer for how good you’re making her feel."],
        ["When Azra’s swelling clit slips into [pc.oneVagina], her fat cock all but gushes pre onto her belly.{*}and her dick never wants to stop drooling.",
         "When Azra’s swelling clit slips into [pc.oneVagina], she squeals and her pussy all but gushes onto your thighs. When your motions carry you off-base, she whines and chases you with her hips. When you return, she arches clean off the floor, her tail thumping the tiles for your efforts. In no time at all, you have her crying out as her cunt spills slick after slick across her belly. Azra is a messy, messy girl. Her cunt oozes, filling the air with a smell halfway between feminine musk and the sweetest peaches this side of the galactic core, and it never wants to stop drooling."],
        ["in spite of the water, pussy-juice, and phallic excitement covering it.",
         "in spite of the water and pussy-juice covering it."],
        ["She whimpers, and an eruption of pure alabaster sprays onto her tits.{*}but the flow thickens with every passing second.",
         "She whimpers, and her cunt clenches and squirts against yours. <i>“They were stinging me soooo muuuuuch!”</i> The siren’s pussy goes off like a geyser, spraying her honey every which way. <i>“Ohhhh-god-I-can’t-stop-cumming!”</i> Her juices splatter your thighs and run over her belly faster than the water can wash them away. Rivers of slick slough off her hips to flow toward the drain, but the flow thickens with every passing second."],
        ["Watching her dick unload rapid-fire squirts is enough to make you whimper in anticipation.",
         "Feeling her pussy spasm against yours in rapid-fire squirts is enough to make you whimper in anticipation."],
        ["You grab her dick in one hand, miraculously keeping your balance.{*}your thumb sliding back and forth across her spunk-inflated urethra.",
         "You reach down between you with one hand, miraculously keeping your balance, and find her clit. You intended to just hold on, but the feeling of it rhythmically pulsing under your fingertip stops you in your tracks. Then you find yourself rubbing it, circling it along to the rhythm of your hips. You hear your voice cooing encouragingly, telling Azra to give you every drop, your thumb sliding back and forth across her swollen pearl."],
        ["your fingers spasming around Azra’s dick in a way that makes the cum-cascade sputter in a staccato rhythm.",
         "your fingers spasming against Azra’s clit in a way that makes her squeal in a staccato rhythm."],
        [" You’re dimly aware of your tail forcing itself onto Azra’s tip, drinking her endless spooge and giving you one more orgasm on top of all the others, but you hardly mind.",
         " You’re dimly aware of your tail latching onto Azra’s pussy, drinking her endless juices and giving you one more orgasm on top of all the others, but you hardly mind."],
        [" You’re dimly aware of pulling her dick down so that she can bathe you in her spunky essence, your mouth hanging open to catch a few fat blobs on your tongue, but those feelings are secondary",
         " You’re dimly aware of her hand finding yours and squeezing it hard, of your mouth hanging open in a silent scream, but those feelings are secondary"],
        [" cum, your [pc.legs] tangled in with your suula lover.",
         " juices, your [pc.legs] tangled in with your suula lover."],
        ["She wipes some jizz off her face.",
         "She wipes some slick off her thigh."],

        // --- Rawdogging
        ["against the suula’s wet folds and huge balls",
         "against the suula’s wet folds and smooth, bare mound"],
        ["Meanwhile, her own rod, trapped between{*}drools precum like it’s going out of style.",
         "Meanwhile, her swollen clit peeks out from its hood, and every slow rock of your hips against it makes her whole body shiver."],
        [" She even brings a hand down to lift her large balls, giving you easy access to the sopping honeypot underneath.",
         " She even brings a hand down to spread her golden lips, giving you easy access to the sopping honeypot between them."],
        [" and spurt a rope of precum on her smooth sack]",
         " and spurt a rope of precum on her smooth mound]"],
        [" Meanwhile, your other tool slides through the cleft of her smooth, massive nuts in what could be practically called a balljob.",
         " Meanwhile, your other tool slides along her smooth mound, grinding over her clit with every stroke."],
        [" Meanwhile, your other tools slide in the cleft of her smooth balls, or between the suula’s sack and her thighs; it’s hard to even tell from your position.",
         " Meanwhile, your other tools slide along her smooth mound and between her thighs; it’s hard to even tell from your position."],
        ["Her cock, whose crown now rests right between them, oozes a steady stream of precum[azra.isLactating| that mixes with her free-leaking milk in a visual, if not gustatory treat.| on her golden skin — a real treat for the eyes.] With the way her pillowy melons brush against her tentacled cockhead as they swing back and forth, it’s almost as if she’s giving herself a boobjob.",
         "[azra.isLactating|Her nipples leak a steady stream of milk across her golden skin, a visual, if not gustatory treat.|A flush has crept all the way down to her golden nipples — a real treat for the eyes.] With the way her pillowy melons swing back and forth, it’s almost as if they’re begging to be squeezed."],
        [" This time, however, her own rod also decides to join the party, blasting rivers of cum between her breasts and all over her face. Watching her cock pulse and throb proves to be your undoing, as",
         " This time, her whole body joins the party, her back arching off the bed as her pussy squirts around your shaft and soaks the sheets beneath you both. Watching her come apart like that proves to be your undoing, as"],
        [" cock reaches a sympathetic climax, shooting its own[pc.cumVol 0 200|| hefty] load right in the cleft of her balls.",
         " cock reaches a sympathetic climax, shooting its own[pc.cumVol 0 200|| hefty] load all over her smooth mound."],
        [" hefty] loads on her balls, between her thighs... you name it.]",
         " hefty] loads on her mound, between her thighs... you name it.]"],
        ["She’s practically covered in her own jizz, but",
         "She’s practically glazed in sweat and her own juices, but"],
        [" between her warm breasts.| on her warm shaft.]",
         " between her warm breasts.| on her soft belly.]"],

        // --- Get Pampered
        ["Her own massive dong seems to agree with this sentiment, leaking copious precum.{*}so that you get all horny and sensitive for her.",
         "Her tail thumps the mattress in agreement. As if to drive the point home, she slips a hand between her own legs, coats her fingers in the venom of her pussy’s tendrils and strokes it over your rod[pc.hasCocks|s], so that you get all horny and sensitive for her."],
        ["Her own massive dong seems to agree with this sentiment, twitching and leaking copious precum in the cleft of her bosom, where it presently rests.",
         "Her tail thumps the mattress in agreement, and she squeezes her thighs together, her own pussy already slick."],
        ["as the shark-woman tucks her cock aside and places a hand",
         "as the shark-woman places a hand"],
        ["The suula’s pillar of a cock, nestled between her[azra.isLactating| milk-leaking| pillowy] breasts, throbs with need,{*}slather momma’s cleavage in aphrodisiacs.",
         "The suula’s thighs rub together restlessly, her pussy aching with need, and eventually she finds herself compelled to do something about it. One hand slips down between her legs, and she starts to rub herself in slow circles, dipping her fingers in to let the tendrils inside wriggle happily over them."],
        ["while she pleasures her cock and] eats you out",
         "while she pleasures herself and] eats you out"],
        ["all over the suula’s chest, cock and[azra.isPregnant| pregnant] belly",
         "all over the suula’s chest and[azra.isPregnant| pregnant] belly"],
        ["her massive rod spraying massive gouts of suula cum all over the bedroom.",
         "her pussy clenching and squirting over the sheets while her fingers keep working her clit."],
        ["her massive rod spraying massive gouts of suula cum right between her breasts as she continues to give herself a boobjob throughout your orgasm.",
         "her pussy clenching and squirting around her own fingers as she keeps rubbing herself throughout your orgasm."],

        // --- Morning after (the game's own morning page, if anything still leads to it)
        ["The smiling suula wipes a bit of dried cum from your cheek.",
         "The smiling suula wipes a bit of dried sweat from your cheek."],
        ["you wager the scent of her cum is going to hang around you",
         "you wager the scent of her is going to hang around you"]
    ];

    var ENT = { "’": "&rsquo;", "‘": "&lsquo;", "“": "&ldquo;", "”": "&rdquo;" };
    function keyRegex(key) {
        var src = "";
        var parts = key.split("{*}");
        parts.forEach(function (part, i) {
            if (i) src += "[\\s\\S]*?";
            for (var j = 0; j < part.length; j++) {
                var ch = part.charAt(j);
                if (ENT[ch]) src += "(?:" + ch + "|" + ENT[ch] + ")";
                else src += ch.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
            }
        });
        return new RegExp(src);
    }
    var compiled = RULES.map(function (r) { return { re: keyRegex(r[0]), repl: r[1] }; });

    function filter(text) {
        if (typeof text !== "string" || text.length < 8) return text;
        for (var i = 0; i < compiled.length; i++) {
            var c = compiled[i];
            if (c.re.test(text)) text = text.replace(c.re, function () { return c.repl; });
        }
        return text;
    }
    function hookOutput() {
        var o = window.output;
        if (typeof o !== "function") return false;
        for (var w0 = o; w0; w0 = w0.__tnOriginal) if (w0.__tnAzraNC) return true;
        var w = function (text) {
            if (typeof text === "string" && on()) {
                try { arguments[0] = filter(text); } catch (err) {}
            }
            return o.apply(this, arguments);
        };
        w.__tnAzraNC = true;
        w.__tnOriginal = o;
        window.output = w;
        return true;
    }

    // ---------------------------------------------------------------------------
    // Menus
    // ---------------------------------------------------------------------------
    function back() {
        var m = window.tnAzraNCMenu;
        if (typeof m === "function") return m();
        return window.mainGameMenu();
    }

    // Her crew menu (TN_AzraNoCock_v3.1.mod, end of the menu).
    function crewSlot(slot) {
        if (!studReady()) return false;
        if (on()) {
            addButton(slot, "Regrow It", askRegrow, "Regrow It", "Ask Azra to grow her cock and balls back from the sample she kept.");
            return true;
        }
        if (!modOn() || !azraHasCock()) return false;
        addButton(slot, "Her Cock", askRemove, "Her Cock", "Ask Azra whether she’d ever give up her cock, now that you’re her stud.");
        return true;
    }

    // Her Sex menu (end of the game's menu).
    function afterSexMenu() {
        if (!on()) return;
        addDisabledButton(2, "Hyper Docking", "Hyper Docking", "There’s nothing left between Azra’s legs to dock with.");
        addButton(5, "Eat Her Out", eatOut, "Eat Her Out", "Azra is a whirl of activity in her lab. You could slip under her workbench and give her smooth, bare pussy some attention while she works.");
        addDisabledButton(6, "Mom-Dom", "Mom-Dom", "This roleplay is written around Azra’s cock, so it’s off while she doesn’t have one.");
    }

    // Shower Sex menu (end of the game's menu).
    function afterShowerMenu() {
        if (!on()) return;
        addDisabledButton(2, "Thighs&Frot", "Thighs&Frot", "There’s no cock of hers left to grind against.");
    }

    // ---------------------------------------------------------------------------
    // Her Cock: asking her
    // ---------------------------------------------------------------------------
    function head(nude) {
        clearOutput();
        P(function () { A().showAll(!!nude); });
        P(function () { author(AUTHOR); });
    }
    function askRemove() {
        var pc = PC();
        head(false);
        out("You find Azra bent over a sample tray in her lab, humming to herself. When you clear your throat, she looks up with the soft, private smile she saves for you these days. " + say("My stud. What can I do for you?"));
        out("\n\nYou’ve turned this over in your head more than once, and there’s no graceful way to say it, so you just ask. Would she ever think about giving up her cock?");
        out("\n\nThe humming stops. Azra sets the tray down very carefully, the way she handles anything fragile. For a long moment she just looks at you, orange eyes searching your face. " + say("That’s... not a question I expected today.") + " Her tail curls around one leg of her stool. " + say("Is this about what you want, [pc.name], or about what you think I want?"));
        if (P(function () { return pc.isNice(); }, false)) {
            out("\n\nYou tell her the truth: you love her exactly as she is, and you’d never ask her to change for you. But you’ve caught the way she talks about her body sometimes, and you wanted her to know the door was open, if she ever wanted to walk through it.");
        } else if (P(function () { return pc.isMischievous(); }, false)) {
            out("\n\n" + say("A little of both?") + " you admit, scratching the back of your neck. " + say("I love every inch of you. I just also have a pretty clear picture of what I’d do with you if there were a few less of those inches."));
        } else {
            out("\n\n" + say("Both,") + " you say plainly. " + say("I’d like my mate to be all woman. But it’s your body. I’m asking, not ordering."));
        }
        out("\n\nAzra lets out a breath that turns into a shaky laugh. " + say("You know, I have thought about it. Not often. Mostly back when I was carrying the twins. When your whole body is that busy being a mother, the rest of it starts to feel like... like a coat you forgot to take off.") + " She glances down at herself, then back up to you, a blush crawling up her golden throat. " + say("I told you once that it’s the mind that makes a woman, and I meant it. I was never less of a lady for having it. But being your mate, building a life with my stud...") + " She trails off and taps a claw against the tray. " + say("I suppose part of me has wondered what it would be like to just be the one you come home to. Only that."));
        out("\n\nThen the scientist in her takes over, and she starts ticking points off on her fingers. " + say("Biologically, it wouldn’t even be difficult. Suula bodies are built to shift; all three of our sexes come from the same blueprint. A targeted resorption serum would do it, something that tells the tissue to fold back into the body the way it never did in the egg. My balls would go too, of course. Everything else stays where it is.") + " She smiles a little crookedly. " + say("I could synthesize it from what’s already in this lab. And I would keep a cell sample in stasis, so nothing would be lost for good. If either of us ever wanted it back, I could grow it again."));
        out("\n\n" + say("So,") + " she says softly, setting her hand over yours. " + say("Do you want me to?"));
        P(function () { processTime(10); });
        clearMenu();
        addButton(0, "Do It", doRemove, "Do It", "Azra makes the serum and takes it. Her cock and balls go; her pussy stays. She keeps a sample, so she can grow them back whenever you ask.");
        addButton(1, "Not Now", notNow, "Not Now", "Tell her you only wanted her to know the door was open.");
    }
    function notNow() {
        head(false);
        out("You squeeze her hand and tell her there’s no rush, and no wrong answer. You just wanted her to know.");
        out("\n\nAzra’s shoulders loosen. She leans down and presses her black lips to your forehead. " + say("Thank you, [pc.name]. I’ll think about it.") + " A little smile tugs at the corner of her mouth. " + say("Probably more than I should, now that you’ve put it in my head."));
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Next", back);
    }
    function doRemove() {
        head(false);
        out("You tell her yes. If it’s what she wants too, you want it.");
        out("\n\nAzra nods slowly, then faster, the way she does when an idea has taken hold of her. " + say("Then I’ll do it. Today, before I can talk myself out of it.") + " She’s already pulling up formulae on her codex, her tail swishing in quick, nervous arcs. " + say("Give me a few hours. And don’t you dare come in here and watch me inject it. I want you to see the result, not the procedure."));
        out("\n\nShe practically shoos you out of the lab.");
        P(function () { processTime(180); });
        clearMenu();
        addButton(0, "Next", reveal);
    }
    function reveal() {
        var pc = PC();
        removeCock();
        head(true);
        out("A few hours later, your codex chimes with a message from Azra: <i>Lab. Now, please.</i> Short, even for her.");
        out("\n\nYou find her standing in the middle of the lab in nothing but a lab coat, an empty injector on the bench beside her and her tail lashing behind her. She doesn’t say anything at first. She just takes a breath, steadies herself, and lets the coat fall open.");
        out("\n\nThe fat, tendril-ringed cock that used to hang between her thighs is gone. So are the heavy balls behind it. In their place is a smooth golden mound, plump and hairless, parting around the black-rimmed folds of her pussy, which look somehow bigger now that nothing hangs over them. A few of the little tendrils inside stir curiously, as if they’ve noticed the extra room too.");
        out("\n\n" + say("It took about an hour,") + " Azra says, her voice higher than usual. " + say("It didn’t hurt. It itched, mostly, and then it just... wasn’t there.") + " She runs a hand down her belly and over the smooth place where it used to be, wonderingly, as if checking that her own body is still hers. " + say("The sample is in stasis in the cold locker. Third shelf, labeled in triplicate. I checked it four times."));
        out("\n\nShe laughs, a little teary. " + say("Well? Say something, [pc.name]. How does your mate look?"));
        if (P(function () { return pc.isBimbo(); }, false)) out("\n\n" + say("Like, totally gorgeous!") + " you squeal, already reaching for her. " + say("Ohmygosh, can I touch it? I’m gonna touch it."));
        else if (P(function () { return pc.isNice(); }, false)) out("\n\nYou tell her she looks beautiful, because she does, and because she needs to hear it. Then you cross the room and kiss her.");
        else if (P(function () { return pc.isMischievous(); }, false)) out("\n\n" + say("Like a very lucky stud’s very sexy mate,") + " you say, letting your eyes travel down her body and back up, slowly. " + say("Science looks good on you."));
        else out("\n\n" + say("Like mine,") + " you say, and pull her down into a kiss by the collar of her coat.");
        out("\n\nAzra melts against you, wrapping you up in her wings. " + say("Good,") + " she breathes. " + say("Because I feel... light. Like I finally took off the coat.") + " Her lips find your ear. " + say("And I’m going to need my stud to help me find out everything this body can do now. Thoroughly. For science."));
        out("\n\n<b>Azra no longer has a cock or balls. She can grow them back from her sample whenever you ask: Regrow It, in her menu.</b>");
        P(function () { pc.changeLust(15); });
        P(function () { processTime(20); });
        clearMenu();
        addButton(0, "Next", back);
    }

    // ---------------------------------------------------------------------------
    // Regrow It
    // ---------------------------------------------------------------------------
    function askRegrow() {
        head(false);
        out("You ask Azra whether she’d ever want it back.");
        out("\n\nShe looks up from her work, then down at herself, and smooths a hand over her lap. " + say("Do I want it back, or do you?") + " There’s no sting in it. She’s smiling. " + say("Either is a perfectly good reason. That’s what the sample is for. A few hours with a growth culture and it would all be back the way it was, balls and all."));
        out("\n\n" + say("Should I?"));
        P(function () { processTime(2); });
        clearMenu();
        addButton(0, "Regrow It", doRegrow, "Regrow It", "Azra grows her cock and balls back from the sample, the same as before.");
        addButton(1, "Not Now", keepIt, "Not Now", "Leave her as she is.");
    }
    function keepIt() {
        head(false);
        out("You shake your head and tell her she’s perfect as she is. You were just curious.");
        out("\n\nAzra hums, pleased, and goes back to her samples with an extra little sway in her hips.");
        P(function () { processTime(1); });
        clearMenu();
        addButton(0, "Next", back);
    }
    function doRegrow() {
        regrowCock();
        head(true);
        out("Azra fetches the sample from the cold locker and shoos you out of the lab again, though more cheerfully than the first time.");
        out("\n\nA few hours later, she comes to find you instead, flushed and a little bow-legged, her armor straining at the crotch in a way you haven’t seen in a while. " + say("Well. That’s a sensation I’d forgotten,") + " she says, tugging at the plate. " + say("Everything’s back exactly as it was. Bigger than I remembered, honestly. I may have been gone too long."));
        out("\n\n<b>Azra has her cock and balls back. You can ask her to give them up again any time: Her Cock, in her menu.</b>");
        P(function () { processTime(180); });
        clearMenu();
        addButton(0, "Next", back);
    }

    // ---------------------------------------------------------------------------
    // Eat Her Out (replaces Give Blowjob while she has no cock)
    // ---------------------------------------------------------------------------
    function eatOut() {
        var pc = PC(), a = A();
        head(false);
        out("Azra is bent over her workbench, peering through the eyepiece of a scanner and murmuring numbers into her codex. She doesn’t notice you until you’re right behind her, and she certainly doesn’t notice you sinking to your [pc.knees] until your hands are on her thighs.");
        out("\n\n" + say("[pc.name]? What are you...") + " She looks down, sees where your face is, and goes scarlet. " + say("Oh. <i>Oh.</i> I-I’m in the middle of a culture count!"));
        out("\n\nYou tell her to keep counting.");
        out("\n\nShe makes a sound halfway between a laugh and a squeak, but she doesn’t tell you to stop. Instead, she " + (P(function () { return a.inSteelesuit(); }, false) ? "peels the jumpsuit down to her knees" : "unbuckles her crotch guard and lets it thump to the floor") + " and spreads her feet a little wider. Her bare mound is right in front of you, smooth and golden, the lips already puffy and slick. The peachy scent of her rolls over you, and you can see the little tendrils inside stirring in anticipation.");
        out("\n\nYou start slow, with one long lick from the bottom of her slit all the way up to her clit. Above you, the counting stops. " + say("Forty... forty-one... forty-") + " You do it again, and Azra’s knees wobble. " + say("Forty-<i>something</i>."));
        out("\n\nThe tendrils come out to meet your [pc.tongue] the moment you slide it inside her. They coil around it, curious and slippery, and everywhere they touch leaves behind a warm, tingling buzz. Your lips go hot, then your cheeks, and a flush of arousal sinks all the way down your body. Azra’s venom is just as potent from this end. You lap at her harder, chasing the taste of her, and the tendrils squeeze back as if they’re trying to pull you deeper.");
        out("\n\nShe gives up on the scanner. One hand braces against the bench and the other buries itself in your [pc.hairNoun], holding you exactly where she wants you. " + say("Right there. Don’t you dare move from right there.") + " Her wings flare, knocking a rack of empty vials over with a clatter that neither of you pays the slightest attention to. Now that there’s nothing hanging in the way, her clit is right there for the taking, and you suck it between your lips while your tongue keeps working inside her.");
        out("\n\nAzra comes with a long, musical cry, her thighs clamping around your head and her pussy pulsing against your mouth. Slick floods over your chin, sweet and heady, and the tendrils wring your tongue in rhythmic little squeezes as she rides it out, grinding down against your face until her legs finally give out and she sits back heavily on her stool.");
        P(function () { processTime(25); });
        P(function () { pc.girlCumInMouth(a); });
        P(function () { pc.changeLust(30); });
        P(function () { a.orgasm(); });
        clearMenu();
        addButton(0, "Next", eatOutEnd);
    }
    function eatOutEnd() {
        var pc = PC(), a = A();
        head(true);
        out("When you finally emerge, Azra hauls you up into her lap and kisses you deeply, not caring in the slightest that your face is still glazed with her. " + say("Mmm. I taste like peaches,") + " she murmurs against your lips, then laughs, breathless. " + say("I lost count. I’m going to have to start the whole tray over."));
        out("\n\n" + say("Worth it?") + " you ask.");
        out("\n\nShe nuzzles her angular snout into your neck and wraps her wings around you both. " + say("Ask me again after I’ve recounted.") + " Her tail thumps happily against the floor. " + say("Yes. Obviously yes."));
        out("\n\nYou stay tangled up with her a while longer before she finally shoos you out so she can get some actual work done. Your lips are still tingling when you go.");
        P(function () { processTime(15); });
        P(function () { IncrementFlag("AZRA_SEXED"); });
        P(function () { window.azraSexCooldown(1440); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Her bed visit (the game's morning page after "Azra sneaks into your bed")
    // ---------------------------------------------------------------------------
    function bed() {
        if (!on()) return false;
        var pc = PC(), a = A();
        var e = P(function () { return pc.cockThatFits(a.vaginalCapacity(0)); }, 0);
        if (e < 0) e = P(function () { return pc.smallestCockIndex(); }, 0);
        P(function () { pc.defaultCockIndex = e; });
        head(true);
        out("Nothing restores the body and the mind quite like a long night in the comfortable embrace of another, so awareness announces itself with the return of crisp, well-rested sensations. One of those sensations stands out above the others: a warm, slick weight settling over your hips.");
        out("\n\n" + say("Good morning,") + " Azra coos. You open your eyes to find her straddling you, her wings half-spread like a canopy and her nighty already discarded somewhere on the floor. She rocks her hips slowly, and the heat you feel sliding along your [pc.cock " + e + "] is her bare, smooth mound, already wet, gliding up and down your shaft without letting you inside.");
        if (P(function () { return pc.isBimbo(); }, false)) out("\n\n" + say("Ooh, it totally is now,") + " you giggle, rocking up into her without a second thought.");
        else if (P(function () { return pc.isBro(); }, false)) out("\n\n" + say("Getting there,") + " you grunt, grabbing her hips.");
        else if (P(function () { return pc.isNice(); }, false)) out("\n\n" + say("Good morning yourself,") + " you answer, smiling up at her.");
        else if (P(function () { return pc.isMischievous(); }, false)) out("\n\n" + say("I’ll say,") + " you reply, glancing down to where she’s grinding on you.");
        else out("\n\n" + say("So you claim. Convince me."));
        out("\n\n" + say("I thought you might like waking up this way,") + " she says, a little shy despite everything. " + say("Now that there’s nothing of mine poking you in the back.") + " She reaches down between her thighs, lines you up, and sinks onto you with a long, shuddering sigh.");
        out("\n\nShe’s soaked, and she takes you slowly, an inch at a time, until she’s sitting fully in your lap. The tendrils inside her waste no time. They wrap around your [pc.cock " + e + "] in slippery, squeezing coils, and their venom blooms through you in a warm rush that pulls you from sleepy to rock-hard in a heartbeat. Azra feels you swell inside her and moans, her claws curling against your [pc.chest].");
        out("\n\nThen she rides you. There’s no hurry in it. She rolls her wide hips in long, lazy circles, her heavy breasts swaying above you, and every time she sinks all the way down she grinds her clit against you and lets out a soft little chirp. You run your hands up her thighs, over the smooth place where her cock used to be, and she shivers so hard her wings rattle. " + say("Still sensitive there,") + " she gasps. " + say("Everything is. Don’t stop."));
        P(function () { pc.changeLust(40); });
        P(function () { processTime(15); });
        clearMenu();
        addButton(0, "Next", function () { bed2(e); });
        return true;
    }
    function bed2(e) {
        var pc = PC(), a = A();
        head(true);
        out("You don’t stop. You grab her hips and start meeting her, thrusting up as she comes down, and her lazy rhythm falls apart into something hungrier. The bed creaks. Azra braces her hands on the headboard, her breasts swinging right over your face, and you catch a golden nipple in your mouth and suck on it until she wails.");
        out("\n\nShe comes first. Her pussy clamps down on you like a fist, the tendrils inside thrashing wildly, and she rides through it with her head thrown back and her wings flared wide, squirting hot slick over your hips and belly. The venom pouring off her tendrils hits you all at once, and you don’t stand a chance. You pull her down hard and cum deep inside her, " + (P(function () { return pc.cumQuality() > 0; }, false) ? "pumping your virile seed into your mate the way a good stud should" : "pumping everything you have into her") + ", while she squeezes and milks you through every pulse.");
        out("\n\nWhen it’s over, she collapses on top of you in a warm heap of golden skin and feathers and refuses to move for a long time. " + say("Best way to wake up,") + " she murmurs into your neck. " + say("I’m doing this again. You can’t stop me."));
        out("\n\nYou don’t try.");
        P(function () { processTime(25); });
        P(function () { a.loadInCunt(pc, 0); });
        P(function () { pc.orgasm(); });
        P(function () { a.orgasm(); });
        clearMenu();
        addButton(0, "Next", bedMorning);
    }
    function bedMorning() {
        var pc = PC();
        head(false);
        out("You doze off again and wake to the feeling of a warm, damp cloth sliding over your naked body. Azra is sitting on the edge of the bed, dressed now, cleaning you off with the efficiency of a woman who has done this for small, squirming children and sees no reason to change her technique for a grown stud.");
        out("\n\n" + say("Good morning again, sleepyhead.") + " She kisses your nose. " + say("I made breakfast. Pan-fried kaelpen petals and suulan aelmeal. Up you get."));
        out("\n\nThe meal is certainly flavorful, if not quite what your taste buds are used to, and Azra watches you eat it with the satisfied air of someone who has accomplished everything she set out to do this morning. When you’re done, she leaves you with a smile, a kiss, and an extra sway in her hips as she heads back to her lab.");
        P(function () { processTime(60); });
        P(function () { pc.energy(5); });
        P(function () { IncrementFlag("AZRA_SEXED"); });
        P(function () { F().AZRA_VISITED = GetGameTimestamp(); });
        clearMenu();
        addButton(0, "Next", window.mainGameMenu);
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    function pageHtml() {
        var f = F(), state;
        if (!A()) state = "No game loaded.";
        else if (on()) state = "Azra has no cock or balls right now (serum taken " + (f.TN_AZRA_NOCOCK_TIMES || 1) + " time" + ((f.TN_AZRA_NOCOCK_TIMES || 1) === 1 ? "" : "s") + "). Ask her to Regrow It from her crew menu.";
        else if (studReady()) state = "You're Azra's stud: ask her about it with Her Cock in her crew menu.";
        else state = "The option shows up in Azra's crew menu once you're her stud and have slept with her.";
        var html = "Once Steele is Azra's stud, Steele can ask her to give up her cock. She makes a serum in her lab: her cock and balls go, her pussy stays, and she keeps a sample so she can grow them back (Regrow It)." +
            "\n\n<b>Now</b>\n" + state +
            "\n\n<b>Nude pictures while she has no cock: " + (settings.bust === "clothed" ? "Clothed" : "Edited art") + "</b>\n" +
            (settings.bust === "clothed" ? "Shows her clothed picture instead of a nude one." :
                (window.tnAzraNCBustData ? "Shows Nest's edited nude art of her without a cock, and a pregnant version once she's showing." :
                    "TN_AzraNoCockBusts.js isn't installed, so her clothed picture is shown instead.")) +
            "\n\nRemove this mod only after Regrow It: her body change is saved in your save.";
        html += '<button type="button" data-mod-act="bust">Pictures: ' + (settings.bust === "clothed" ? "Clothed" : "Edited art") + "</button>";
        return html;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Once you're Azra's stud, ask her to give up her cock (and grow it back if you like). Her scenes read right without it.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function (act) {
                if (act === "bust") { settings.bust = settings.bust === "clothed" ? "art" : "clothed"; save(); return true; }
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

    // Hooks that need the game loaded: output() and Azra's bust.
    (function waitForGame(tries) {
        var a = hookOutput(), b = hookBust();
        if (a && b) return;
        if (tries < 1200) setTimeout(function () { waitForGame(tries + 1); }, 500);
    })(0);

    window.tnAzraNCLen = len;
    window.tnAzraNC = {
        on: on,
        crewSlot: crewSlot,
        afterSexMenu: afterSexMenu,
        afterShowerMenu: afterShowerMenu,
        bed: bed,
        len: len,
        settings: function () { return { bust: settings.bust }; },
        // for testing from the console
        _rules: RULES,
        _filter: filter,
        _remove: removeCock,
        _regrow: regrowCock,
        _ask: askRemove,
        _askRegrow: askRegrow,
        _eatOut: eatOut,
        _hookOutput: hookOutput,
        _hookBust: hookBust,
        _page: pageHtml
    };
})();
