    /* ================= 7. Sex menu (William left it "TBW"; written by Techy-Nest from his notes) =================
       Every scene has biped, taur and naga versions through {taur: ... / naga: ... / else: ...}.
       No "/" inside our prose: it splits alternatives. */
    k("naga", P.naga);
    k("hasGenitals", hasGenitals);
    k("canMasturbate", canMasturbate);
    k("first", function () { return !!CTX.first; });
    k("firstTime", function () { return !!(CTX.firstTime !== undefined ? CTX.firstTime : CTX.first); });
    k("biped", function () { return body() === "biped"; });
    k("cockOnly", function () { return hasCock() && !hasPussy(); });
    k("rooPuffy", function () { return (flags.TN_ROO_PUMP_USED || 0) > 0; });
    k("rooVeryPuffy", function () { return (flags.TN_ROO_PUMP_USED || 0) >= 3; });
    k("sexedRoo", function () { return (flags.TN_ROO_SEXED || 0) > 0; });
    k("rooVirginTonight", function () { return !!CTX.rVirgin; });
    k("rooSoaked", function () { return lust() >= 50 || vibesOn(); });

    /* Steele's own body (TN_SteeleBody_v2.9.js): prehensile cock, suula venom. "" when nothing applies. */
    function steeleBody(mode) {
        if (!hasCock()) return "";
        try { return window.tnSteeleSex ? window.tnSteeleSex.vag({ who: "Roo", clits: 1, mode: mode || "thrust" }) : ""; } catch (e) { return ""; }
    }
    FLAV[1330] = function () { return steeleBody("ride"); };   // William: the pilot-chair ride
    FLAV[4985] = function () { return steeleBody("still"); };  // William: keeping warm at bedtime

    var RET = null;                        // where Next goes after a scene
    function ret(fn) { RET = fn; }
    function done(o) {
        o = o || {};
        if (o.pcCum === false || !hasGenitals()) pcLust(15 + rnd(15)); else pcCum();
        if (o.roo !== 0) rooCums(o.roo || 1);
        if (o.milk) drainMilk(o.milk);
        inc("TN_ROO_SEXED");
        flags.TN_ROO_LAST_SEX_TS = now();
        if (o.cumIn && hasCock()) inc("TN_ROO_CREAMPIES");
        timePass(o.min || 25, o.max || 45);
        var back = RET || function () { mainGameMenu(); };
        RET = null;
        next(back);
    }
    function sexScene() { clearOutput(); showRoo(true); byUs(); CTX = {}; }

    /* shared lines */
    var STRIP = "{rooNude: She’s already naked, which saves time. / steele: Roo peels out of her black and gold Steele Tech uniform, folding it with exaggerated care before tossing it at the chair and missing. / rooWearingAnyClothes: Roo wriggles out of what she’s wearing, bright red panties last, and kicks them off one ankle with a little flourish.}";
    var VIBE = "{vibesIn: Before anything else you hook a finger through the little loop between her legs and ease her vibrators out. Roo whimpers at the sudden emptiness, then giggles at herself for whimpering. / else: }";
    var MILKY = "{milky: Her swollen breasts sway heavily with every move, nipples beaded white and leaking in slow drips down her belly. / else: }";

    /* ---------- menu ---------- */
    function sexMenuIntro() {
        clearOutput(); showRoo(); byUs(); CTX = {};
        if (slave()) say([pick([
            "You tell your slave you’re in the mood. Roo is on her feet before you’ve finished the sentence, hands folded behind her back, [roo.ears] perked and tails swishing. <i>“How would you like me, [pc.Master]?”</i>",
            "Roo reads it on your face before you say it. She sinks onto the edge of her bed and smooths her hands down her thighs, cherry eyes shining up at you. <i>“Use me however you like, [pc.Master]. I’m all yours.”</i>"])]);
        else say([pick([
            "<i>“Oh?”</i> Roo catches your look and her tails curl into question marks. A slow, fanged grin follows. <i>“Ohhh. Well, [pc.name], what did you have in mind? I have <b>ideas</b> too, you know.”</i>",
            "You don’t have to say much. Roo bites her lip, scoots closer, and lays a hand flat on your {taur: flank / naga: coils / else: thigh}. <i>“Mmm, I was hoping you’d come by. Let’s have some fun!”</i>"])]);
        if (vibesOn()) say(["The faint buzz from between her legs has her squirming already. She’s not going to last long, whatever you choose."], true);
        sexMenu();
    }
    function sexMenu() {
        clearMenu();
        ret(function () { backToRoo(); });
        addButton(0, slave() ? "Orders" : "Direction", ordersMenu, slave() ? "Orders" : "Direction", slave() ? "Tell her exactly what you want." : "Guide her into something specific.");
        addButton(1, "Eat Her Out", eatOut, "Eat Her Out", "Get a taste of kitty.");
        btn(2, "Lap Ride", lapRide, hasGenitals(), "Let her climb on and ride.", "You need something between your legs for her to ride.");
        if (hasCock()) btn(3, "Missionary", missionary, true, flags.TN_ROO_HYMEN === undefined ? "Lay her down and take her the old-fashioned way. She seems to have something on her mind about it..." : "Lay her down and take her the old-fashioned way.");
        if (flags.TN_ROO_PUMP_GIVEN) addButton(4, "Use Puss.Pump", pumpScene, "Use Puss.Pump", "Strap the SukMastr 2000 onto her and see what happens.");
        btn(5, "Shower Sex", showerSex, flags.TN_ROO_SHOWER_OK === 1 || pcMessy(), "Get squeaky clean. And also laid.", "Roo would love to wash you off... but you’re not dirty right now. Come back sweaty or sticky, or grope her when she’s milky.");
        btn(6, "Milky Titfuck", milkyTitfuck, milky() && hasCock(), "Mount Roo and screw her boobs to another spectacular titgasm.", !hasCock() ? "You need a cock for this." : "Her breasts need to be full of milk for this. Lactaid, anyone?");
        addButton(7, "Boob Play", boobPlay, "Boob Play", "Those tits need attention.");
        if (free()) btn(8, silly() ? "Roough Rider" : "Roo Rider", rooRider, highLust(), "She’s horny enough to pounce. Let her.", "Roo would need to be a whole lot hornier for this. Get her lust really high.");
        btn(9, "Quickie BJ", quickie, hasGenitals(), "Yes, she can.", "You don’t have anything for her to put her mouth on down there.");
        try {
            if (window.tnMultiDick) window.tnMultiDick.offer(10, "Double Dick", doubleDick, "One in her pussy, one in her ass, both at once.",
                flags.TN_ROO_HYMEN === 1 ? "She’s saving herself for Missionary until her pill has done its work." : null);
        } catch (e) {}
        addButton(14, "Back", function () { backToRoo(); });
    }
    H.sexMenu = sexMenuIntro;

    function ordersMenu() {
        clearOutput(); showRoo(); byUs();
        say([slave() ? "<i>“Yes, [pc.Master]?”</i> Roo waits, still as a statue except for the twitch of her tails." : "Roo props her chin on her hands. <i>“Ooh, you’ve got something particular in mind. Tell me!”</i>"]);
        clearMenu();
        addButton(0, "Striptease", striptease, "Striptease", "Have her dance for you. Odds are it won’t stay a dance.");
        btn(1, "Oral", function () { oral(false); }, hasGenitals(), "Have her put that mouth to work.", "You don’t have anything for her to put her mouth on down there.");
        btn(2, "Doggy", doggy, hasCock(), "Bend her over and take her from behind.", "You need a cock for this.");
        btn(3, "Bed Doggy", bedDoggy, hasCock(), "Push her down against her bed and use every soft inch of her." + (cockCount() > 1 ? " Her ass and thighs can take care of the extras." : ""), "You need a cock for this.");
        addButton(4, "Lap Pillow", lapPillow, "Lap Pillow", "Rest your head in her lap for a while.");
        addButton(5, "Nursing HJ", nursing, "Nursing HJ", hasGenitals() ? "Lie in her lap and suckle while she gets you off." : "Lie in her lap and suckle. She’ll find something to do with her hands.");
        addButton(14, "Back", function () { sexMenuIntro(); });
    }

    function pcMessy() {
        try {
            var fx = ["Sweaty", "Milk Bathed", "Pussy Drenched", "Cum Soaked", "Sore", "Very Sore", "Extremely Sore"];
            for (var i = 0; i < fx.length; i++) if (pc.hasStatusEffect(fx[i])) return true;
        } catch (e) {}
        return false;
    }
    function washPC() { try { if (typeof pc.shower === "function") pc.shower(); } catch (e) {} }

    /* ---------- Orders: Striptease -> Lapdance -> lap sex ---------- */
    function striptease() {
        sexScene(); showRoo();
        say([
            slave() ? "<i>“Dance for me,”</i> you order. Roo’s [roo.ears] shoot straight up. <i>“Yes, [pc.Master]!”</i> She dives for her terminal, cues up something with a heavy, lazy bassline, and turns back to you already rolling her hips."
                : "<i>“Dance for me?”</i> you ask. Roo gasps like you’ve offered her a holiday. <i>“Oh, you’re gonna regret asking, [pc.name]!”</i> She cues up something slow and thumping on her terminal and turns back to you with her tails swaying in time.",
            "{taur: There’s no chair on the ship that would hold you, so you fold your legs and settle onto the deck in the middle of her room, the bed at your back. / naga: You pile your coils into a thick, comfortable seat in the middle of her room and settle back into them. / else: You take a seat on the edge of her bed, leaning back on your hands.} Roo makes a slow circle around you, close enough that her tails brush you on every pass.",
            "The dealer’s outfit comes off one piece at a time, each one a little show of its own. A shoulder bared, then hidden again. A glance back over her shoulder. A skirt that drops an inch, then another, then pools around her ankles while she bends <i>all</i> the way down to pick it up. " + STRIP,
            "Her breasts bounce free and she doesn’t even pretend to be shy about it, squeezing them together and letting them go, grinning at the way your eyes follow. " + MILKY + " Then the hips. Roo rolls them like the music is pulling her by a string, twin tails curling into a heart around that big, freckled bottom as she backs toward you.",
            "{taur: She dances right up against your forelegs and grinds her backside down against your chest where you’re folded on the deck, rocking side to side, reaching back to pull your hands onto her hips. / naga: She backs right into your coils and sinks into them like a throne, grinding that thick bottom down into your lap while your tail curls up around her ankle. / else: She backs right into your lap and grinds, that soft, heavy bottom rolling over your thighs in slow, deliberate circles while she reaches back to pull your hands onto her hips.} {hasCock: There’s no hiding what it’s doing to you, and she can feel every twitch of it. / hasPussy: The heat building between your legs is impossible to ignore, and from the way she smirks, she knows. / else: Your whole body hums with it.}",
            "<i>“{slave: Does [pc.Master] like it?”</i> she purrs. <i>“I could keep going... or you could have me. Right here.”</i> / free: Having fun?”</i> she purrs over her shoulder. <i>“I can keep dancing... or you can stop being so polite and grab me.”</i>}"
        ]);
        pcLust(15 + rnd(10)); addLust(15);
        clearMenu();
        btn(0, "Take Her", lapSex, hasGenitals(), "The dance is over. Pull her down onto you.", "You don’t have anything down there for this to go anywhere. Enjoy the show!");
        addButton(1, "Just Watch", function () {
            sexScene(); showRoo();
            say(["You let her keep going. Roo dances until the song runs out and then dances through the next one too, laughing when you clap, until she finally flops down {taur: across your back / naga: into your coils / else: in your lap} panting and pink-cheeked.",
                "<i>“{slave: Thank you for watching me, [pc.Master]. / free: That was fun! You’re a good audience.}”</i> She nuzzles you and stays there, tails slowly unwinding, warm and pleased with herself."]);
            pcLust(10); addLust(10);
            timePass(20, 30);
            var back = RET || function () { mainGameMenu(); }; RET = null; next(back);
        }, "Just Watch", "Enjoy the show and nothing more.");
    }
    function lapSex() {
        sexScene();
        say([
            "You catch her by the hips mid-roll and pull. Roo squeaks, then melts, the last of the dance going out of her in one long, happy sigh. The music keeps thumping away on her terminal, and neither of you bothers to turn it off. She twists in your grip to look back at you, ears flat, cheeks pink, and there’s nothing teasing left in her face at all, only want. " + VIBE,
            "{taur: She knows exactly what to do with a [pc.race] like you. Roo hops up onto the bed and plants herself on all fours at its edge, twin tails lifted high and out of the way, and looks back at you with her ears flat and her cheeks red. You rise, step forward and brace your forelegs on the mattress on either side of her, and the frame creaks under the weight. Roo giggles at the noise and wiggles back toward you. / naga: She turns and climbs right into your coils, and you draw them up around her until she’s sitting in the thickest loop like a throne. Her thighs spread over your scales, her hands settle on your shoulders, and she wriggles until she’s exactly where she wants to be. Your tail tightens a little around her waist, and she sighs at the squeeze. It’s the best seat on the ship, she tells you. / else: She drops into your lap facing you, knees sinking into the seat on either side of your [pc.hips], and wraps her arms around your neck. Her weight settles onto you warm and heavy, and her breasts press soft against your chest. She kisses you once, hard, tasting of sweat and the bubbly she sneaked before the dance. Then she sits back just far enough to grin at you.}",
            "{hasCock: {taur: Your [pc.cock] finds her by feel alone, nudging and sliding through soaking folds until Roo reaches back between her legs and guides it home. She sinks back onto you with a long, shuddering mewl. You can’t see a thing of her under your barrel, only feel her, and it’s enough. Every inch of you she takes makes her tails twitch against your chest. / else: Roo reaches down, wraps her fingers around your [pc.cock] and lines it up, rubbing your [pc.cockHead] through her slick folds once, twice, just to watch your face. Then she sinks down onto you with a long, shuddering mewl. She doesn’t stop until she’s sitting flush against you, full to the hilt. For a moment she just stays there, eyes closed, purring.} / else: {taur: She rolls onto her back on the edge of the bed under you and reaches up between your forelegs, and you lower yourself until your [pc.vagina] is within reach of her clever fingers. Two of them slide into you while her other hand dives between her own legs. She laughs breathlessly at how wet you both are. Then she starts to move her hand, slow and deep, in time with her own. / else: Roo takes your hand and guides it between her legs, pressing your fingers into her slick heat, then slips her own hand down between yours. Two of her fingers find your [pc.vagina] and slide inside. She grinds down on your hand with a long, shuddering mewl. You find a rhythm together almost at once, fingers curling in each other.}}",
            "Then she dances again. Slower this time, rolling her hips the same way she did for the music, only now every roll {hasCock: drags her up and down your length / else: grinds her clit against you and pushes her fingers deeper}. {rooPuffy: Her pumped lips hug you tight with every movement. / else: She’s so wet it’s almost obscene.} Her breasts sway in front of you, and she catches your hands and puts them there, squeezing your fingers around her. " + MILKY + " She’s dancing for you and on you at once, and she knows exactly how good it looks.",
            "The song changes on the terminal, and Roo changes with it. The new beat is faster, and so is she, bouncing now instead of rolling, tails whipping the air behind her. {hasCock: Every drop of her hips takes you all the way in, and the wet slap of skin on skin is loud enough to drown the bass. / else: Every bounce drives your fingers deeper into her, and hers into you, until you’re both gasping with it.} She leans in and bites your shoulder, not hard, just enough to muffle the noise she’s making. Her purr is so loud you can feel it in your teeth.",
            steeleBody("ride"),
            "<i>“{slave: [pc.Master], it’s so good, it’s so good, thank you,”</i> she babbles into your neck. / free: You’re so good at this, [pc.name], why are you so good at this,”</i> she babbles into your neck.} Her words fall apart into little broken mewls. {taur: She pushes back against you with every stroke, hard enough to rock your whole weight. / naga: She clings to your coils and grinds down harder. / else: Her nails scratch down your back and dig in.} Her thighs have started to tremble, and her tails are wrapped tight around {taur: your forelegs / naga: your coils / else: your [pc.legs]}.",
            "<i>“{slave: [pc.Master], [pc.Master], please, may I...?”</i> You tell her yes. / free: Don’t stop, don’t stop, don’t you <b>dare</b> stop!”</i> You don’t.} Roo’s tails go rigid. She clamps down {hasCock: around you / else: on your fingers} and cums with a wail that drowns out the music completely. Her whole body shakes with it, wave after wave, until she’s sobbing for breath.",
            "{hasCock: That squeezing, rippling heat drags you right over the edge after her. You bury yourself as deep as she’ll take you and flood her with [pc.cum]{highCum: until it spills back out around you and runs down her thighs}. She moans at the heat of it and grinds down to keep every drop. You keep twitching inside her long after, and each pulse makes her squeak. / else: Her fingers curl hard inside you as she cums, and it drags you right over the edge after her. You clench around her and shudder, your [pc.girlCum] slicking her wrist. She keeps her fingers moving, gentle now, easing you both down. Neither of you wants to let go.}",
            "The song ends. Roo doesn’t move to start another. She stays {taur: sprawled across her bed under you / naga: wrapped in your coils / else: in your lap}, forehead resting against you, panting. After a while her tails start to move again, lazy and slow, curling and uncurling against {taur: your flank / naga: your scales / else: your back}.",
            "Afterwards she stays right where she is, purring so hard you can feel it in your chest. <i>“{slave: Best dance I ever did,”</i> she mumbles. <i>“Thank you, [pc.Master].”</i> / free: Best dance I ever did,”</i> she mumbles. <i>“Ten out of ten. Would dance again.”</i>} She lifts her head just long enough to kiss you, sloppy and sweet. Then she tucks it back against you and refuses to move for a good long while."
        ]);
        done({ roo: 1, cumIn: true });
    }

    /* ---------- Orders: Oral (also the Quickie and the Relief kneel) ---------- */
    function oral(fromRelief) {
        sexScene();
        say([
            fromRelief ? "Roo is already on her knees when you come in, mouth open, hands resting on her thighs, exactly the way you told her to wait. Her tails are trembling with how badly she wants this. She doesn’t say a word, but her eyes follow every step you take toward her. When you stop in front of her she lets out a tiny, grateful whimper. Her tongue is already peeking out between her fangs."
                : (slave() ? "<i>“On your knees,”</i> you tell her. Roo drops so fast her ears flop over her eyes. She pushes them back, tongue already peeking out between her fangs. <i>“Yes, [pc.Master].”</i> Her hands settle on her thighs, palms down, the way she knows you like, and she looks up at you with shining cherry eyes."
                    : "<i>“Want me to take care of you?”</i> Roo asks before you can, already sinking down in front of you with a wink. <i>“Don’t answer. I’m doing it anyway.”</i> She settles onto her knees with a happy little wiggle, tails curling behind her. Then she licks her lips very slowly, just to make sure you’re watching."),
            "{taur: She has to duck almost all the way down to the deck and crawl in under your barrel, giggling about how it’s like a little blanket fort, until she’s kneeling between your forelegs and hind legs with your sex right in front of her face. It’s dim and warm under there, and you can feel her breath on you before anything else. Her tails brush your legs as she gets comfortable. She pats your underbelly fondly, like a favourite piece of furniture. / naga: You raise yourself up on your coils, and she kneels right in front of where your tail meets your hips, eye level with everything she wants. She runs both palms down your scales, marvelling at them. Then she wraps her arms around your tail to hold herself close. The tip of your tail curls around her ankle without you quite meaning it to. / else: {pcNotExposed: She makes quick work of your gear, tugging it down and out of the way, and then she’s kneeling between your [pc.legs]. She folds your clothes in one tidy pile with exaggerated care, then tosses the pile over her shoulder. Her hands slide up the backs of your thighs and settle there. She grins up at you, very pleased with herself. / else: There’s nothing in her way, and she shuffles in between your [pc.legs] with a hungry look. Her hands slide up the backs of your thighs and settle there. She takes a slow breath in through her nose and sighs it out. Her tails are already swishing in happy little arcs behind her.}}",
            "She doesn’t start right away. Roo nuzzles {taur: along the inside of your hind leg / naga: along the smooth seam of your scales / else: along your inner thigh}, breathing hot over your skin and planting slow, open-mouthed kisses closer and closer to where you want her. {hasCock: Her cheek brushes your [pc.cock] and she rubs against it like a cat marking her favourite thing, purring. / else: Her nose brushes your [pc.vagina] and she breathes you in, slow and deliberate, purring at your scent.} {slave: <i>“May I, [pc.Master]?”</i> she asks, already knowing the answer. / free: <i>“Mm. Missed this,”</i> she murmurs against you.} She waits just long enough to make you ache for it.",
            "{hasCock: She wraps both hands around your [pc.cock] and gives the [pc.cockHead] a long, slow lick, that rough little kaithrit tongue rasping across it. Then she takes you in, inch by inch, cherry eyes locked on yours the whole time{cockSize>12: until her throat bulges and her eyes water and she <i>keeps going</i>}. Her lips are soft and her mouth is hot, and the rough tongue under you never stops moving. When she finally pulls back, she leaves a shining trail of spit behind her. She licks it off her lips and goes straight back down. / else: She leans in and drags that rough kaithrit tongue all the way up your [pc.vagina] in one slow, rasping lick that makes your whole body jolt. Then she does it again, and again, before closing her lips around your [pc.clit] and sucking. The texture of her tongue is almost too much, and she knows it. She watches you twitch with every pass. Each time you flinch, she hums in delight and does it slower.}",
            "Roo is <i>good</i> at this, and she knows it. She hums. She swirls. She pulls back just to grin at you and dives back in deeper. {slave: Every so often she glances up for approval, and every time you give it her tails flick happily. / free: Every so often she glances up with a look that says <i>I know</i>, and pushes you a little harder.} {canMasturbate: One of her hands has disappeared between her own legs, and her muffled moans are starting to buzz against you. / else: Her thighs are pressed tight together and grinding, the only relief she’s allowed.}",
            "{hasCock: She finds every spot that makes you twitch and files each one away. The underside of your [pc.cockHead] gets slow, rasping attention. The base gets a tight ring of fingers. Her free hand wanders up your {taur: flank / naga: scales / else: stomach} and scratches, light and teasing, with the tips of her claws. / else: She finds every spot that makes you twitch and files each one away. Your [pc.clit] gets slow, rasping circles, then quick flicks, then nothing at all until you whine. Her fingers join her tongue, one and then two, curling up inside you. Her free hand wanders up your {taur: flank / naga: scales / else: stomach} and scratches, light and teasing, with the tips of her claws.} Your breathing goes ragged, and she purrs about it.",
            "{hasCock: She pulls off with a wet pop and strokes you with both hands, slick with her own spit, nibbling teasingly along your length before swallowing you down again{hasBalls:, one hand slipping lower to cup and knead your [pc.balls]}. Your hips start moving on their own, and she lets them, ears pinned back, taking every thrust. Spit runs down her chin and drips onto her breasts. She doesn’t care in the slightest. / else: She hooks her arms around your [pc.thighs] and pulls you tighter against her face, her rough tongue sliding inside you and curling, then dragging back up to flick your [pc.clit] in quick, merciless strokes. Your hips start rocking on their own, and she rides them out with her nose buried in you. Your slick runs down her chin and drips onto her breasts. She doesn’t care in the slightest.} The room fills with wet, needy noises and the steady rumble of her purr.",
            "<i>“{slave: Please, [pc.Master],”</i> she gasps during one quick breath, <i>“please give it to me.”</i> / free: Come on,”</i> she gasps during one quick breath, <i>“give it to me already.”</i>} Then she’s back on you, faster now, hungrier, every bit of her focused on getting you there. Her ears are pinned flat and her eyes are squeezed shut. You can feel it building low and hot, and so can she.",
            "{hasCock: When you cum, she takes it all. Roo swallows down every shot of [pc.cum] with her eyes squeezed shut and her throat working{highCum:, cheeks bulging, a little spilling down her chin and onto her breasts}, and then she licks you clean. She’s thorough about it, chasing every last drop with that rough tongue. Only when you twitch away from the sensitivity does she finally let you go. / else: When you cum, she holds you right there with her hands on your [pc.hips], lapping up every drop of [pc.girlCum] with her eyes squeezed shut, purring against you. She keeps going long after, softer and softer, easing you down. Only when you twitch away from the sensitivity does she finally let you go. She comes up shining to the nose.}",
            "{canMasturbate: She follows you a moment later, gasping against your {taur: underbelly / naga: scales / else: thigh}, fingers still buried in herself. Her whole body shudders, and her tails stand straight up. She rides it out with her cheek pressed to you, whimpering. When it fades, she sags against you, boneless. / else: She hasn’t cum. She looks up at you with a slightly glazed, needy expression and waits to be told whether she can. Her thighs are still pressed tight together, trembling. She doesn’t ask out loud, but the question is all over her face. It’s a very good look on her.}",
            "Roo sits back on her heels and wipes her mouth with the back of her wrist, grinning. <i>“{slave: Thank you, [pc.Master],”</i> she breathes. / free: Mmm. Tasty,”</i> she says, licking her lips.} She leans in to rub her cheek against you one last time. Then she hops up, fluffs her flattened ears back into shape, and looks entirely too smug about the state she’s left you in."
        ]);
        done({ roo: canMasturbate() ? 1 : 0 });
        if (!canMasturbate()) addLust(15);
    }
    function quickie() {
        sexScene();
        say([
            "<i>“Got a minute?”</i> you ask. Roo looks you up and down and grins. <i>“For you? I’ve got a <b>quick</b> minute.”</i> She glances down the corridor both ways, ears swivelling. Then she grabs your hand and tugs you into the nearest alcove.",
            "{taur: She ducks right under you with practised ease and starts fumbling for you before you’ve finished stopping. It’s cramped under there and she bumps her head on your barrel, swears, and laughs. She doesn’t slow down one bit. Her hands are already busy before she’s even settled. / naga: She just drops to her knees in front of your coils and gets to work. Your tail curls around her to hide her from the corridor, more or less. She pats it in thanks without looking up. Her hands are already busy before she’s even settled. / else: She doesn’t even bother with the bed. Roo just drops to her knees right where she is and yanks your gear out of the way. The floor is cold and hard and she doesn’t seem to notice. She tucks her tails in around her knees to keep them from being stepped on. Her hands are already busy before she’s even settled.}",
            "{hasCock: Your [pc.cock] is already hardening by the time she gets it free, and she gives it one quick, appreciative squeeze. / else: She has your [pc.vagina] bared in seconds and gives it one quick, appreciative look.} <i>“Clock’s ticking,”</i> she reminds you with a wink. Then she licks her lips and leans in. There’s no time for her usual teasing, and she seems almost sorry about that.",
            "It’s fast and messy and a little bit risky. {taur: Anyone walking past would see a pair of kaithrit feet sticking out from under you. / naga: Anyone walking past would see her kneeling in your coils. / else: Anyone could walk around the corner at any moment.} Roo doesn’t care in the slightest. If anything, the thought makes her work harder, ears swivelling toward every little noise on the ship.",
            "{hasCock: There’s no teasing this time. She takes your [pc.cock] into her mouth and goes, all bobbing ears and wet, eager sounds, one hand pumping what her lips don’t reach. Her rough tongue drags along the underside with every bob. She hums around you, and the buzz of it goes right through you. / else: There’s no teasing this time. She buries her face in your [pc.vagina] and goes to work, that rough tongue lashing your [pc.clit] until your knees go weak. She hooks two fingers inside you for good measure. She hums against you, and the buzz of it goes right through you.} You have to brace one hand on the wall to stay upright.",
            "Somewhere nearby, a door hisses open. Roo freezes, ears up, and you both hold your breath. Footsteps pass the end of the corridor and fade away again. Roo looks up at you with huge, delighted eyes, and then dives back in twice as hard as before.",
            "{hasCock: You don’t last long, and she doesn’t want you to. She takes you deep at the end, holding you there while you spill, and swallows every drop of [pc.cum]. She pops off with a satisfied gasp and licks her lips. A single white drop escapes down her chin, and she catches it on her thumb and sucks it clean. / else: You don’t last long, and she doesn’t want you to. You clench and shudder against her mouth, and she licks you through every twitch of it. She comes up with her chin shining and licks her lips. Then she wipes her face on the back of her wrist, looking very pleased.}",
            "{hasCock: Your [pc.cock] is still twitching when she tucks it away for you, patting your gear back into place like she’s wrapping a present. / else: She tugs your gear back into place for you and gives your crotch a little pat, like she’s wrapping a present.} Your legs are still a little unsteady, and she looks extremely proud of that. She straightens your collar too, for good measure. It doesn’t make you look any less like someone who didn’t just get a very thorough favour in a hallway.",
            "Roo hops back up and wipes her mouth with the back of her hand. <i>“{slave: All done, [pc.Master]! / free: There. Now you’re in a better mood.}”</i> She bounces off with her tails swishing, very pleased with herself. Halfway down the corridor she looks back over her shoulder and blows you a kiss. Then she’s gone around the corner, humming.",
            "It takes you a minute to collect yourself. The corridor is quiet again, and there’s no sign anyone saw a thing. You can still feel the ghost of her tongue, though. It’s going to be hard to concentrate on anything else for a while."
        ]);
        addLust(10);
        done({ roo: 0, min: 10, max: 15 });
    }

    /* ---------- Orders: Doggy ---------- */

    /* ---------- Orders: Doggy ---------- */
    function doggy(fromRelief) {
        sexScene();
        say([
            fromRelief === true ? "Roo doesn’t wait to be told. She clings to you, pleading and nuzzling and squirming, hands wandering everywhere, until you finally turn her around and she drops to all fours right there with a grateful little sob. Her tails go up at once, quivering. She looks back at you over her shoulder, eyes wet with need. <i>“Please,”</i> she whispers, just once more."
                : (slave() ? "<i>“All fours,”</i> you tell her. Roo drops to her hands and knees on the bed and arches her back, tails lifting high and out of the way. <i>“Like this, [pc.Master]?”</i> She spreads her knees a little wider without being asked. Then she waits, perfectly still except for the twitching of her tails."
                    : "You ask her to get on all fours, and Roo laughs. <i>“Oh, <b>finally</b>.”</i> She crawls onto her bed, presents that big freckled bottom, and gives it a little wiggle over her shoulder. <i>“Well? It’s not going to fuck itself.”</i>"),
            "She’s shaking with eagerness while you get her ready. " + STRIP + " " + VIBE + " Then she plants her hands on the mattress and pushes her hips back toward you. Her tails curl up over her back and out of your way.",
            "{taur: You rear up and step forward, bringing your forelegs down onto the bed on either side of her, the frame groaning in protest. Your barrel blots out the light over her back. She can’t see a thing, and from the way she shivers, she loves it. She reaches back blindly, feeling for you. / naga: You slither up behind her and wind your tail around her legs and waist, pulling her back against you, holding her open and in place. She tests the grip once and finds she can’t move at all. The sound she makes about that is pure delight. She relaxes into your coils, trusting them to hold her. / else: You climb up behind her and take hold of her hips, sinking your fingers into soft, giving flesh. You give her ass a squeeze just to feel it, and then a light slap just to hear her squeak. She wiggles back against you, demanding more. You give it to her.}",
            "{rooPuffy: Her pumped pussy is swollen and slick, its plump lips parting around your [pc.cockHead] like they’ve been waiting for it. / else: She’s already soaking wet, her pink lips parting around your [pc.cockHead] without any resistance.} You push in, and Roo lets out a long, rising yowl that would make an alley cat proud. She’s tight and hot and clinging, and she pushes back to take more of you. You don’t stop until your hips are pressed flat against her.",
            "Then you fuck her. Her ass ripples with every thrust, that soft, heavy weight {taur: slapping back against your underbelly / naga: bouncing against your scales / else: clapping against your hips}. {multiCock: Your other length slides wet and hot along the cleft of her cheeks with every stroke. / else: You grip her hips tighter and pull her back into every stroke.} Roo’s tails thrash. Her face drops into the sheets. " + MILKY,
            "You find a rhythm and keep to it, deep and steady, and Roo falls apart a little more with every stroke. She stops holding herself up on her hands and just lies there with her chest in the sheets and her ass in the air. Every sound she makes is muffled by the mattress. Her fingers twist the blankets into knots. She’s drooling a little, and she doesn’t care.",
            steeleBody(),
            "{slave: <i>“Thank you, [pc.Master], thank you,”</i> she chants into the sheets, one word for every thrust. / free: <i>“Yes, yes, yes,”</i> she chants into the sheets, one word for every thrust.} You reach under her and find her clit with your fingers, and the chant turns into a wail. She pushes back harder, meeting you now, frantic. Her tails wrap around each other in a shaking knot.",
            "<i>“{slave: [pc.Master]! [pc.Master], I’m going to - may I - please!”</i> / free: Harder! Oh, stars, just like that, harder!”</i>} You give her permission, or you give her harder, and either way she shatters. Her whole body seizes, clenching around you in long rippling waves. Her toes curl and her tails stand straight up.",
            "You follow her over, slamming home one last time and pumping her full of [pc.cum]. {highCum: It doesn’t stop. You keep cumming until she’s overflowing, a hot river of it running down her thighs and puddling on the sheets. / else: She mewls at the warmth of it. You hold her there while you empty yourself, hips flush to hers.} Every pulse draws another weak little squeak out of her. When you’re finally done, you stay buried in her, catching your breath.",
            "Roo collapses face-down into her bed, ass still in the air, purring loud enough to rattle the frame. <i>“{slave: Thank you, [pc.Master]...”</i> / free: That was... yeah. Yes. Good.”</i>} When you finally pull out, she whines at the emptiness. She reaches back and gives your {taur: foreleg / naga: tail / else: hip} a clumsy, grateful pat, and then she’s asleep, or near enough."
        ]);
        done({ roo: 2, cumIn: true });
    }
    function bedDoggy() {
        sexScene();
        say([
            slave() ? "You turn Roo around and push her down over the edge of her own bed. She goes willingly, chest flattening against the mattress, feet still on the deck. <i>“Ohhh, [pc.Master]...”</i> She stretches her arms out over her head and grips the far edge of the mattress. Then she lifts her tails out of the way, as high as they go."
                : "You turn Roo around and press her down over the edge of her bed. <i>“Mmm, bossy,”</i> she purrs into the mattress, wiggling her rear. <i>“I like bossy.”</i> She stretches her arms out over her head and grips the far edge of the mattress, tails up high.",
            "You take your time getting her bare. " + STRIP + " " + VIBE + " Then you run your hands all over her, from her shoulders to her ankles. She shivers and pushes up into your palms like a cat being petted.",
            "{taur: The bed is exactly the right height. You step over her, forelegs braced on the mattress, and lower your barrel until your [pc.cocks] {multiCock: hang / else: hangs} right where you want {multiCock: them / else: it}. She can feel your heat on her back before you touch her. She wiggles back, hunting for you. You let her find you. / naga: Your coils pile up behind her, raising you to just the right height, and a loop of your tail settles across the backs of her knees to keep her where she is. She tries to move and can’t, and purrs. You lean in over her back, covering her. Your breath stirs the fur of her ears. / else: You step in behind her and press your hips against that big, soft rump. It gives under you like a pillow. You grind against her slowly, letting her feel everything you’ve got. She groans into the sheets. Her feet slide a little further apart on the deck.}",
            "Pinned like this, she’s nothing but soft. You sink into her pussy first, and she sighs with her whole body. {multiCock: Then you show her what the rest of you is for. Your second cock slides into the deep valley of her cheeks, and she squeezes them together around it with both hands, giving you a buttjob in time with every stroke. {cockCount>2: Another finds the tight, slick gap between her thighs, and she clamps down on that one too. / else: } / else: When you pull out and slide your [pc.cock] between her thick, sweaty thighs instead, she clamps them together around you, and you fuck the soft gap there for a while just to hear her whine for it back inside.} She’s so soft everywhere.",
            "{multiCock: You work all of her at once, in long, rolling strokes. / else: When you finally slide back into her, she lets out a sob of pure relief.} The bed creaks in time with you. Her breasts squash against the mattress, spilling out to either side of her. Every stroke shoves her a little further up the bed, and she grips the sheets to hold on. " + MILKY,
            steeleBody(),
            "<i>“There’s so much of you,”</i> she whimpers, toes curling against the deck. <i>“{slave: Use all of me, [pc.Master], please! / free: You’re gonna wreck my sheets, and I don’t care!}”</i> Her tails twist together over her back in a knot of pure need. You grab the knot and hold onto it like a handle. She gasps at the tug and pushes back into you.",
            "That does something to her. Roo’s whole body goes tight, and her moans climb into a long, wavering yowl. She pushes back onto you as hard as she can, which isn’t very hard, pinned the way she is. You give her the rest yourself. The bed frame bangs against the wall in a steady rhythm.",
            "She cums first, with her face in the mattress and her fists in the sheets. Her whole body quakes, soft flesh rippling all around you. She squeezes down so hard you nearly lose your rhythm. Then she goes limp and lets you finish her.",
            "You’re right behind her, {multiCock: unloading everywhere at once, filling her pussy, painting the cleft of her ass and glazing her thighs with [pc.cum] / else: burying yourself inside her and filling her up with [pc.cum]}. You hold her down while you empty yourself, grinding deep. {highCum: It just keeps coming, soaking her and the sheets both. / else: She moans softly at every pulse.} When it’s over you lean on her, panting.",
            "Roo doesn’t move for a long while afterwards. She doesn’t want to. <i>“Just leave me here,”</i> she mumbles happily. <i>“This is where I live now.”</i> You pull a blanket over her, and she wriggles in delight at the kindness. She’s purring again before you’ve even got your breath back."
        ]);
        done({ roo: 2, cumIn: true });
    }
    k("cockCount>2", function () { return cockCount() > 2; });

    /* ---------- Double Dick (v3.2, needs TN_MultiDick_v3.2.js and two or more cocks) ---------- */
    function doubleDick() {
        sexScene();
        var MD = window.tnMultiDick;
        var d = MD.pick(300, 200), a = d.a, b = d.b, extra = MD.extraCount(d), first = !flags.TN_ROO_DD;
        var knot = false;
        try { knot = pc.hasKnot(a); } catch (e) {}
        var all = MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks";
        say([
            first ? (slave() ? "You tell Roo you want both of her holes at once. She looks at your " + all + ", then up at you, and her ears go straight up. <i>“B-both, [pc.Master]? At the </i>same time<i>?”</i> Her tails start to wag. <i>“Yes, [pc.Master]. Whatever you want.”</i>"
                : "Roo catches you looking at her, then looks down at your " + all + ", and her eyes go huge. <i>“Oh. Ohhh. You want to put " + (MD.n() > 2 ? "two of those" : "both of those") + " in me. At the same time.”</i> She bites her lip. Her tails are already twisting together. <i>“Okay. Yes. Yes, yes, yes.”</i>")
                : (slave() ? "<i>“Both holes, [pc.Master]?”</i> Roo is already turning around for you, tails lifted out of the way. She remembers last time, and from the flush creeping up her neck, she remembers it fondly. Her ears swivel back toward you, waiting for the word. You give it, and she shivers." : "Roo sees your " + all + " and squeaks. <i>“Both again? Both again!”</i> She’s already scrambling for her bed, tails whipping. She remembers last time, and from the flush creeping up her neck, she remembers it fondly."),
            "She’s fumbling with eagerness while you get her ready. " + STRIP + " " + VIBE + " She keeps glancing back at your cocks as if to check they’re both still there. Each time, she gives a little wiggle of anticipation.",
            "{taur: She climbs up onto her bed on her hands and knees, rear at the edge, and you step over her and brace your forelegs on the mattress on either side. / naga: She climbs onto her bed on her hands and knees, and your coils pile up behind her until you’re at just the right height. / else: She climbs onto her bed on her hands and knees and looks back over her shoulder at you, and you kneel up behind her.} " + MILKY + " She drops her shoulders to the mattress and spreads her knees wide. Her tails lift and part, one to each side, to give you room. The bed dips under both of you.",
            "Her pussy is already soaked, and the tight little pucker above it twitches when you run your thumb over it. You line up both: your " + MD.ck(a) + " at her pussy, your " + MD.ck(b) + " at her ass. <i>“Slow,”</i> she whispers. <i>“Slow for the back one, please.”</i> You rub her back until her breathing evens out.",
            "You go slow. Her pussy takes your " + MD.ckh(a) + " in one long, slippery slide, and her ass takes some coaxing, but it gives at last, and you sink into both of her together. Roo makes a noise you’ve never heard from her, a long, high, wobbling mewl, and her tails shoot straight up." + (!d.fitA || !d.fitB ? " <i>“S-so big,”</i> she gasps. <i>“Don’t stop. Don’t you dare stop.”</i>" : " <i>“Oh,”</i> she breathes. <i>“Oh, that’s so full.”</i>") + " You hold still and let her get used to it.",
            "For a long moment neither of you moves. You can feel her heartbeat around you, twice over, and the little flutters as she adjusts. Then she lets out a shaky breath and pushes back an inch. <i>“Okay,”</i> she says. <i>“Okay. Move.”</i>",
            extra ? "That still leaves " + MD.others(d) + ". Her tails know what to do. They curl back and wrap around " + MD.s(d, "your spare shaft", "the rest of you") + " in soft, furry coils, squeezing in time with her. The fur is impossibly soft and warm. She can’t see what they’re doing and doesn’t need to." : "",
            steeleBody(),
            "You start to move, and Roo falls apart. Every stroke drags a squeak or a moan out of her, and she pushes back to meet you until both of your shafts are pistoning in and out of her in time. <i>“" + (slave() ? "So full, [pc.Master], I’m so full!" : "There’s so much of you, [pc.name]! So much!") + "”</i>" + (knot ? " Your knot swells at the base of your " + MD.ck(a) + ", and she wails as you push it into her and lock the two of you together." : " She clutches at the sheets.") + " Her whole body trembles around you.",
            "You can feel both of your cocks moving inside her, pressing against each other through the thin wall between. Roo can feel it too, and it turns her into a babbling mess. She stops trying to talk and just moans, one long note that rises and falls with your thrusts. Her tails have gone limp, then rigid, then limp again. " + MILKY,
            "She cums with her face in her pillow and her fists in the sheets, both of her holes clenching around you at once. You’re right behind her. You bury yourself to the hilt and fill her pussy and her ass with [pc.cum] at the same time" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "spurts", "spurt") + " in the coils of her tails" : "") + ". She keeps shuddering through every pulse. It feels like it will never stop.",
            "Afterwards Roo lies sprawled on her bed with her ears flopped over and a dazed, silly smile on her face. <i>“" + (slave() ? "Thank you, [pc.Master]." : "Wow.") + "”</i> A pause. <i>“I can’t feel my legs. I don’t want to feel my legs.”</i> She reaches back, finds your hand, and pulls it over her like a blanket."
        ]);
        inc("TN_ROO_DD");
        done({ roo: 2, cumIn: true });
    }

    /* ---------- Orders: Lap Pillow ---------- */
    function lapPillow() {
        sexScene(); showRoo();
        say([
            slave() ? "<i>“Sit,”</i> you tell her, and point at the bed. Roo sits. Then you lie down and put your head in her lap, and she goes completely still, as though you might break if she moves."
                : "You ask if you can borrow her lap for a while. Roo blinks, then pats her thighs with a huge, delighted grin. <i>“Get over here.”</i>",
            "{taur: It takes some arranging. You fold your legs on the deck beside her bed and lay your upper body along the mattress, and Roo scoots over until your head is cradled in her thighs. / naga: You coil up on the deck beside her bed and lay your head and shoulders across her lap. / else: You stretch out on her bed and lay your head across her thighs.} They’re soft. They’re <i>very</i> soft, and warm, and they smell faintly of her.",
            "Roo’s fingers find your [pc.hair] and start combing through it, slow and careful. {milky: Her heavy, milk-laden breasts hang just above your face, swaying with each breath, a single white drop now and then landing on your cheek. She laughs and wipes them away with her thumb. / else: Her breasts block most of your view of the ceiling, which you decide is an improvement.} Her tails curl around your shoulders like a scarf.",
            "She hums something. It might be the song from the casino floor, slowed down to a lullaby. {slave: <i>“Is this all right, [pc.Master]?”</i> she whispers once. You tell her it’s perfect, and she glows. / free: <i>“You work too hard, you know,”</i> she says softly. <i>“Captain. Rusher. Whatever you are today. You can just be here for a bit.”</i>}",
            "You don’t mean to doze off. You do anyway. When you wake up, maybe half an hour later, she hasn’t moved an inch, and her fingers are still in your hair."
        ]);
        try { pc.energy(10); } catch (e) {}
        pcLust(5);
        timePass(30, 45);
        var back = RET || function () { mainGameMenu(); }; RET = null; next(back);
    }

    /* ---------- Orders: Nursing HJ (also from Milkies) ---------- */
    function nursing() {
        sexScene();
        say([
            "Roo pats her lap and lifts {milky: one swollen, leaking breast / else: one heavy breast} in her palm, a soft, almost shy smile on her face. <i>“{slave: Come here, [pc.Master]. Let me take care of you. / free: Come here, you. Let me take care of you for once.}”</i> She settles back against her pillows and opens her arms. There’s something very gentle in the way she looks at you, and none of her usual mischief.",
            "{taur: You fold your legs and lie down along her bed, and Roo stretches out on her side against your barrel, cradling your head to her chest while her other arm reaches all the way back along your underbelly. It takes some shuffling to get comfortable. She giggles at the logistics and kisses the top of your head. Then she tucks you in close and sighs. / naga: You curl up in her bed with your coils spilling off the side, and Roo gathers your head and shoulders into her lap, her free hand sliding down to where your tail meets your hips. She strokes your scales for a while first, slow and soothing. She murmurs about how cool and smooth they are. Then she tucks you in close and sighs. / else: You lie across her bed with your head in her lap, and Roo leans over you, guiding her nipple to your lips while her free hand slides down your [pc.belly]. Her thighs are soft and warm under your head. She strokes your cheek with the back of her knuckles. Then she tucks you in close and sighs.}",
            "{milky: The moment you latch on, warm, sweet milk floods your mouth. It’s rich and faintly spiced, and she gasps at the first pull, then sighs and holds you closer. / else: There’s no milk, but she doesn’t seem to care, and neither do you. Her nipple stiffens against your tongue and she sighs, holding you closer.} {hasCock: Her fingers wrap around your [pc.cock] and begin to stroke, slow and steady, in rhythm with your suckling. / hasPussy: Her fingers find your [pc.vagina] and slide inside, curling slow and steady in rhythm with your suckling. / else: Her fingers trail lazy circles over your [pc.belly] and hips, slow and steady, in rhythm with your suckling.} Her purr starts up, a low rumble you feel more than hear.",
            "You lose track of time. There’s only the warm weight of her breast, the soft rasp of her purr, and her hand, never hurrying. {hasCock: She learns you as she goes: a slow twist over your [pc.cockHead], a squeeze at the base, her thumb smearing the pre that beads at your tip down your length. / hasPussy: She learns you as she goes: a slow curl of her fingers, the heel of her palm pressing against your [pc.clit], a little circle every time you whimper into her chest. / else: Her claws scratch lightly over your skin, and every little shiver you give makes her purr louder.} Whenever you try to push against her hand, she hushes you and slows down even more.",
            "<i>“There you go,”</i> she murmurs, stroking your [pc.hair] with her other hand. <i>“Good. {slave: Good [pc.Master]. / free: That’s it.}”</i> Her tails curl over you. Her purring is a low rumble against your cheek. {milky: Every time you swallow, her hand speeds up a little, as if she’s keeping count. / else: Every time you suck a little harder, her hand answers in kind.}",
            "She starts to hum, very softly, something slow with no words to it. It might be one of the songs from the casino floor, slowed down into a lullaby. The sound mixes with her purr until you can’t tell them apart. Her hand keeps time with it. You feel heavy and warm and entirely looked after.",
            "{milky: Milk runs from the corner of your mouth, and she catches it with a fingertip and slips it back between your lips. / else: She shifts you to her other breast, guiding your mouth over with a gentle hand at the back of your head.} <i>“Almost,”</i> she whispers, as if she can feel it coming before you can. <i>“Almost there. Let go for me.”</i> Her hand tightens just a little.",
            "{hasGenitals: It builds so slowly you barely notice until it’s already happening. You moan around her nipple and cum in her hand, {hasCock: [pc.cum] spilling over her fingers / else: clenching around her fingers}, and she just keeps stroking you through it, gentle, until you go limp in her lap. She doesn’t stop until the very last shiver has gone. Then she lets her hand rest where it is, warm and still. / else: You drift on it, warm and full and boneless, until you’re closer to sleep than awake. The world narrows to her warmth and her heartbeat. She keeps you there for a long time. You don’t want to be anywhere else.}",
            "Roo doesn’t let you up straight away. She rocks you a little, the way you might rock a kitten, and hums the rest of her song. {hasCock: She wipes her hand on the sheet without looking, as if it were nothing at all. / else: She smooths your [pc.hair] back from your forehead.} Her purr slowly winds down. You can feel her smiling.",
            "{milky: When you finally let go, her breast is noticeably lighter. Roo kisses your forehead. <i>“Better than the dispensers in the galley, huh?”</i> She sounds very proud of herself. / else: When you finally let go, Roo kisses your forehead. <i>“Anytime,”</i> she whispers. She sounds like she means it.} Then she pulls the blanket up over you both and settles in for a nap of her own."
        ]);
        addLust(15);
        done({ roo: 0, milk: 35 });
    }

    /* ---------- Eat Her Out ---------- */

    /* ---------- Eat Her Out ---------- */
    function eatOut(fromRelief) {
        sexScene();
        say([
            fromRelief === true ? "Roo is lying back on her bed with her legs spread wide, holding herself open with two fingers, exactly as she was told to wait. <i>“{slave: Please, [pc.Master]...”</i> / free: Please, [pc.name]...”</i>} Her voice cracks on it. She’s been waiting a while, from the look of her, and it’s been hard on her. Her thighs are trembling and the sheets under her are already damp."
                : (slave() ? "You push Roo back onto her bed and spread her thighs. She looks at you like you’ve lost your mind. <i>“[pc.Master], you don’t have to - oh. <b>Oh.</b>”</i> Her ears flatten in shock, then spring straight up again. She props herself up on her elbows to watch, as if she can’t believe it." : "You tell Roo to lie back. She does, with a curious tilt of her head... and then you kneel, and her ears shoot straight up. <i>“Oh, I’m <b>so</b> glad I asked you to come by.”</i> She flops back onto the pillows with a happy wriggle. Then she lifts her head again at once, because she wants to watch."),
            "You get her ready first, slowly. " + STRIP + " " + VIBE + " You kiss your way down her belly while she squirms. By the time you reach her hips she’s already breathing hard.",
            "{taur: You lower your forequarters all the way down, forelegs folding, until your head is level with the edge of the bed. Roo scoots to the very edge and hooks her legs over your shoulders. Her heels rest on your back, and her toes curl as she gets comfortable. She strokes your head and tells you you’re the best captain in the whole galaxy. / naga: You lower yourself until you’re level with her, coils piled behind you, and she hooks her legs over your shoulders. Her heels rest on your back, and her toes curl as she gets comfortable. She strokes your head and tells you you’re the best captain in the whole galaxy. The tip of your tail curls around one of her ankles. / else: You kneel at the edge of the bed and she hooks her legs over your shoulders. Her heels rest on your back, and her toes curl as she gets comfortable. She strokes your head and tells you you’re the best captain in the whole galaxy. You tell her to hush, and she giggles.}",
            "Her pussy is pink and {rooVeryPuffy: fat and puffy from all that pumping, its plump outer lips swollen and sensitive / rooPuffy: plump from the pump, a little puffier than it used to be / else: neat and pretty}, and {rooSoaked: already dripping / else: glistening}. She smells like heat and sugar. You breathe on her, just to watch her twitch. The first slow lick makes her thighs clamp down on your head and her back arch right off the bed.",
            "You take your time. {longTongue: Your long tongue slides deep inside her, curling, exploring, and she makes a sound like she’s been stabbed with pleasure. / else: You lap at her lips, suck on her clit, and slide your tongue in as deep as you can reach.} Roo’s hands go everywhere: your [pc.hair], her own breasts, the sheets, back to your head. " + MILKY + " Her tails thrash so hard one of them knocks a pillow onto the deck.",
            "You learn her as you go. Slow, broad strokes make her sigh and melt. Quick flicks on her clit make her squeak and jerk. When you suck gently and hum at the same time, she grabs two fistfuls of your [pc.hair] and forgets every word she knows.",
            "<i>“{slave: I’m not supposed to - you’re my - [pc.Master], I can’t, I’m...!”</i> / free: Right there, right there, don’t move, don’t you <b>dare</b> move...!”</i>} She cums against your mouth, hips bucking, squirting a little across your chin, and you don’t stop. Her legs lock around your head and hold you there. It goes on and on.",
            "You keep going, softer, while she shivers and whimpers and tries to squirm away from how sensitive she is. You hold her hips down and don’t let her. It builds again, faster this time, and she cums a second time with a wail. Then a third time, weaker, crying out your name.",
            "By the end she’s stopped making words at all. She just lies there, twitching, her fingers loose in your hair and her tails draped limp off the side of the bed. When you finally lift your head, she lets out a long, shaky breath. Her thighs fall open, too tired to hold on any more.",
            "When you finally come up for air, Roo is a boneless, gasping heap, staring at the ceiling. <i>“{slave: Nobody has ever... a slave doesn’t... thank you. Thank you, [pc.Master].”</i> / free: You’re gonna spoil me,”</i> she pants. <i>“Don’t stop spoiling me.”</i>} She reaches for you, and you climb up beside her. She curls into your side at once, still shaking a little, and purrs herself to sleep."
        ]);
        done({ pcCum: false, roo: 3, min: 30, max: 40 });
    }

    /* ---------- Lap Ride ---------- */

    /* ---------- Lap Ride ---------- */
    function lapRide() {
        sexScene();
        say([
            slave() ? "You {taur: settle down on the deck / naga: coil up / else: sit on the edge of her bed} and tell her to climb on. <i>“Yes, [pc.Master]!”</i> Roo doesn’t need telling twice. She’s across the room before you’ve finished the sentence, tails swishing. Her face is already flushed with wanting." : "You {taur: settle down on the deck / naga: coil up / else: sit on the edge of her bed} and pat yourself. <i>“Oh, is that an invitation?”</i> Roo is already climbing on. She grins down at you, all fangs. <i>“I accept.”</i>",
            "You help her get out of her things, though she’s not much help to herself. " + STRIP + " " + VIBE + " She keeps stealing kisses while you do it. By the time she’s bare, she’s practically vibrating.",
            "{taur: You don’t exactly have a lap, but Roo has a plan for that. You lie on your side across her bed and she straddles your hind legs, reaching between them with a giggle and pulling herself up onto you. She finds her balance with one hand on your flank. Then she grins down at you, very proud of her engineering. / naga: Your coils make a perfect seat, and she straddles them, sinking down where your tail meets your hips. She wiggles until she’s comfortable, and your coils tighten around her waist to steady her. She puts both hands flat on your chest and leans in. Her breath smells like the candy she keeps by the bed. / else: She straddles your lap, knees sinking into the mattress on either side of your [pc.hips], and grinds down against you. Her arms go around your neck. She kisses you, slow and deep, and grinds again. You can feel how wet she is already.}",
            "{hasCock: She takes your [pc.cock] in her hand and guides it to her pussy, then sinks all the way down in one long, slow slide{cockSize>12: , eyes going wide as it keeps going, and going, until it’s bulging her belly}. She sits there for a moment, full and trembling, with her eyes closed. Then she lets out a long breath and opens them again. They’re dark and hungry. / else: She grinds her pussy right against yours, slick lips kissing slick lips, her clit catching against your [pc.clit] with each roll of her hips. It’s messy and hot and perfect. She gasps every time you catch just right. Then she does it again on purpose.}",
            "Then she rides. Roo’s a natural; she rides like she dances, hips rolling in smooth, heavy circles, breasts bouncing right in your face. {milky: Every bounce sends a little spray of milk across your chest, and she laughs breathlessly about it. / else: You catch a nipple in your mouth and she gasps and rides harder.} {taur: Every drop of her weight sends a shiver all the way to your hindquarters. / naga: Your coils tighten around her waist, helping her bounce. / else: You grab her hips and help her slam down.}",
            "She picks up speed, and the bed picks up a squeak to match. Roo doesn’t care about the noise. She throws her head back and lets her tails whip through the air behind her. {hasCock: Every time she drops, she takes you all the way in, and the slap of it is loud. / else: Every roll of her hips drags her clit across yours, and the wet sound of it is loud.} She’s talking now, a breathless stream of nonsense and praise.",
            steeleBody("ride"),
            "You grab her and pull her down into a kiss, and she moans into your mouth without slowing down at all. Her tongue is rough and eager. She bites your lip, just lightly. Her hips stutter, lose the rhythm, find it again.",
            "<i>“{slave: [pc.Master], may I - may I cum on you?”</i> / free: I’m gonna cum all over you, I’m gonna -”</i>} She doesn’t finish. She just does, clamping down {hasCock: hard around your cock / else: against you}, grinding through it with her head thrown back and her tails straight up like antennae. Her whole body shakes with it. You can feel every pulse of it against you.",
            "{hasCock: You follow her, pulling her down hard and emptying yourself inside her, [pc.cum] filling her up until she whimpers. You hold her there, pinned to you, while every pulse wrings another shiver out of her. She grinds down weakly to keep all of it. When you’re done she’s still twitching around you. / else: The grinding drags you over the edge right behind her, and you shudder against her as your [pc.girlCum] mixes with hers. She keeps rocking, slower, until the last of it fades. Then she gives one more roll of her hips just to feel you flinch. She grins about that.}",
            "Roo slumps forward against your chest, panting and purring. <i>“That,”</i> she says, <i>“was a <b>ride</b>.”</i> She doesn’t make any move to get off. Her tails settle across your {taur: flank / naga: coils / else: legs} like a blanket, and she tucks her head under your chin and stays right there."
        ]);
        done({ roo: 1, cumIn: true });
    }

    /* ---------- Missionary (hymen pill; William's idea) ---------- */
    var HYMEN_PRICE = 500;
    function missionary(fromRelief) {
        var st = flags.TN_ROO_HYMEN;
        if (st === undefined && fromRelief !== true) { hymenAsk(); return; }
        if (st === 1 && now() >= (flags.TN_ROO_HYMEN_TS || 0)) { missionaryScene(true); return; }
        missionaryScene(false, fromRelief === true);
    }
    function hymenAsk() {
        ourScene();
        say([
            "You start to lay her down, and Roo stops you with a hand on your chest. She’s blushing all the way to the tips of her [roo.ears].",
            "<i>“Can I ask you something weird? Before we do it like this?”</i> She fidgets with the sheets. <i>“My first time wasn’t... it wasn’t a person. You know that. It was toys, and it hurt, and nobody cared if I liked it.”</i> She swallows. <i>“There’s a pill. Tamani makes it, it’s on the extranet. It grows your hymen back. Just a cosmetic thing, but...”</i>",
            "<i>“I want to have a first time that’s actually <b>mine</b>. With you. Lying down, looking at you, like in the dramas.”</i> She laughs nervously. <i>“It’s " + HYMEN_PRICE + " credits. {slave: I know I don’t have the right to ask, [pc.Master], but... / free: I’d pay you back, I swear, I just... }”</i>"
        ]);
        clearMenu();
        btn(0, "Buy It", function () {
            ourScene();
            pc.credits -= HYMEN_PRICE;
            flags.TN_ROO_HYMEN = 1;
            flags.TN_ROO_HYMEN_TS = now() + 12 * 60;
            say(["You tell her to order it. Roo throws herself at you so hard you nearly topple over, and then she’s at her terminal, typing fast, ears up.",
                "<i>“It takes a few hours to work,”</i> she says, reading. <i>“So... come back later? Like, tonight? I’ll be ready.”</i> She looks over her shoulder at you with a smile you haven’t seen on her before, shy and bright at once. <i>“Thank you.”</i>",
                "<b>(Roo ordered the pill. Come back for Missionary in about 12 hours.)</b>"]);
            var back = RET || function () { mainGameMenu(); }; RET = null; next(back);
        }, credits() >= HYMEN_PRICE, "Pay " + HYMEN_PRICE + " credits for her pill.", "You don’t have " + HYMEN_PRICE + " credits.");
        addButton(1, "Just Sex", function () { flags.TN_ROO_HYMEN = 0; missionaryScene(false); }, "Just Sex", "You’d rather just get on with it. She’ll understand. (She won’t ask again.)");
        addButton(2, "Later", function () { ourScene(); say(["You tell her you’ll think about it. Roo nods quickly. <i>“Yeah! Sure. No pressure!”</i> There’s a little pressure."]); var back = RET || function () { mainGameMenu(); }; RET = null; next(back); }, "Later", "Think about it.");
    }
    function missionaryScene(firstTime, fromRelief) {
        sexScene(); CTX.rVirgin = firstTime;
        if (firstTime) flags.TN_ROO_HYMEN = 2;
        say([
            firstTime ? "Roo has made an effort. The lights in her room are low and warm, there are fresh sheets on the bed, and she’s sitting on the edge of it in a soft white shift you’ve never seen before, knees together, hands in her lap. <i>“Hi,”</i> she says, very quietly. <i>“It worked. I’m... I’m ready.”</i>"
                : (fromRelief ? "Roo is already lying back on her bed, legs spread, holding herself open with both hands. <i>“{slave: Please, [pc.Master]. Please, I need you.”</i> / free: Please, [pc.name]. Please.”</i>} She’s been waiting like that a while, and her thighs are trembling with it. Her eyes follow you all the way across the room." : (slave() ? "You lay Roo down on her back. She goes soft and pliant under your hands, legs parting, gazing up at you. <i>“[pc.Master]...”</i> Her hands come up to rest on your arms, light as feathers. Her tails curl slowly over the edge of the bed." : "You lay Roo down on her back and she pulls you down with her, legs already wrapping around you, laughing into your mouth. <i>“Old-fashioned,”</i> she teases between kisses. <i>“I like it.”</i> Her tails curl happily over the edge of the bed.")),
            firstTime ? "You undress her slowly. She lets you. When she’s bare, she doesn’t pose or tease the way she usually does. She just looks at you, breathing fast. You tell her she’s beautiful, and for once she doesn’t have a joke ready."
                : "You take a little time over undressing her. " + STRIP + " " + VIBE + " She watches you the whole time. When she’s bare, she holds her arms up for you.",
            "{taur: Roo lies back right at the edge of the bed, and you step over her with exquisite care, forelegs planted on either side of the mattress, lowering your barrel until your [pc.cock] rests against her. She has to look up past your chest to find your face, and she reaches up to touch it. You lower yourself as far as your body lets you. It’s close enough for her to pull you down into a kiss. / naga: You slide over her, coils spilling across the bed, your upper body rising over hers until you’re face to face, your tail curling gently around her legs. She strokes your scales with both hands, slow and wondering. Her legs fall open around your coils. She pulls you down into a kiss. / else: You settle between her thighs, propped up on your elbows, face to face with her. Her knees come up on either side of you. She brushes your [pc.hair] back from your face. Then she pulls you down into a kiss.}",
            "{rooVirginTonight: You kiss her for a long time first. Her mouth, her jaw, the soft spot under her ear that makes her shiver. She’s nervous, and you can feel it in the way she holds her breath. Little by little she relaxes, and her hands start to wander over your back. / else: You kiss her for a long time first. Her mouth, her jaw, the soft spot under her ear that makes her purr. Her hands wander over your back, tugging you closer. She’s already wet against you, and getting wetter.} When she finally nods, you reach down and guide yourself to her.",
            firstTime ? "You go slowly. You feel the moment you break through, a tiny bit of resistance and then none, and Roo gasps and grabs your shoulders hard, eyes shining wet. You stop. She shakes her head, laughing and crying at once. <i>“No, no, it’s - it’s good. It’s <b>good</b>. It’s mine. Keep going. Please.”</i>"
                : "You slide into her, slow and deep, and Roo sighs like she’s been holding her breath for days. {rooPuffy: Her pumped lips hug the base of you. / else: She’s warm and tight and welcoming.} Her legs tighten around you. She closes her eyes and just feels it for a moment.",
            "You move together. It isn’t fast, and it isn’t a show; it’s just the two of you, foreheads {taur: as close as your bodies allow / else: touching}, her legs {taur: wrapped around your forelegs / naga: wrapped around your coils / else: wrapped around your waist}. " + MILKY + " She whispers your name. Not a title. Just your name, over and over, like she’s learning it.",
            "The bed creaks softly in time with you. Roo’s hands slide down your back and hold on, and her hips rise to meet yours. {rooVirginTonight: Every so often she gasps at some new feeling and laughs at herself for it. / else: Every so often she squeezes around you, on purpose, and grins when you groan.} Her purr starts up, low and steady. You can feel it everywhere you’re touching.",
            steeleBody(),
            "It builds slowly, the way everything does tonight. Roo’s breathing goes short and quick. Her fingers dig into your shoulders, and her tails wrap around {taur: your forelegs / naga: your coils / else: your [pc.legs]}. <i>“Don’t look away,”</i> she whispers. <i>“Please.”</i>",
            "She cums with her eyes open, looking right at you, her whole body shuddering under you. You bury yourself in her and follow, filling her with [pc.cum] while she clings to you. Neither of you looks away. It goes on longer than you expect, wave after slow wave.",
            "For a while you just stay like that, still joined, breathing together. Roo strokes your cheek with her thumb. Her eyes are wet, but she’s smiling. You kiss her again, softly, and she sighs into it.",
            firstTime ? "Afterwards she lies curled against you, tracing patterns on your [pc.skinFurScales]. <i>“That’s the one that counts,”</i> she says softly. <i>“Okay? Not the other one. This one.”</i> You agree. She falls asleep smiling."
                : "Afterwards she stays tangled up in you, purring, and doesn’t let go for a long time. Her tails settle over you both like a blanket. She murmurs something that might be a thank you. Then she’s asleep, still smiling."
        ]);
        if (firstTime) flags.TN_ROO_FIRST_TIME = 1;
        done({ roo: firstTime ? 1 : 2, cumIn: true, min: 40, max: 60 });
    }

    /* ---------- Use Puss.Pump ---------- */
    function pumpScene() {
        sexScene();
        var first = !flags.TN_ROO_PUMP_USED;
        CTX.first = first;
        say([
            first ? "You hold up the SukMastr 2000. Roo makes a sound that is technically a word but no language you know, and has her clothes off before you can say anything. She’s on the bed with her knees up a second later. Her tails are lashing so hard they thump the wall. <i>“Now,”</i> she says. <i>“Now, now, now.”</i>" : "You pick up the SukMastr 2000 from her nightstand. Roo’s ears flatten back and her face goes red. <i>“Again? Yes. Yes please.”</i> She scrambles onto the bed and pulls her knees up, already breathing fast. Her tails are lashing so hard they thump the wall.",
            "She’s too excited to be any help at all with the rest. " + STRIP + " " + VIBE + " She keeps reaching for the pump while you work, and you keep moving it out of her reach. By the time you’re done she’s pouting and squirming in equal measure.",
            "She lies back on her bed and spreads her legs wide, holding them open behind the knees, {taur: and you lower your forequarters until you’re looking right at her, / naga: and you rise up on your coils beside the bed, / else: and you kneel between them,} fitting the pink cup over her pussy. It seals with a soft, wet kiss. Roo shivers at the cool plastic. She watches your hand on the bulb like it’s the most important thing in the galaxy.",
            "You squeeze the bulb. Once. Twice. Roo’s breath catches. The cup draws tight, and through the clear plastic you watch her lips swell, fill, and flush darker pink, her clit poking up fat and needy. {rooPuffy: She’s bigger than last time already, and it doesn’t take much to get her straining against the cup. / else: } <i>“Oh, stars, it’s pulling, it’s pulling <b>everywhere</b>...”</i>",
            "You stop and let her feel it. The suction holds, steady and relentless, and Roo squirms against it without being able to escape. Her hands tighten behind her knees. <i>“Don’t stop,”</i> she whines. <i>“Why did you stop?”</i>",
            "You keep pumping. Slow. Every squeeze makes her twitch. Roo’s tails lash, her toes curl, and she starts to beg {slave: in a breathless string of <i>“[pc.Master], [pc.Master], please”</i> / else: in a breathless string of curses and your name}. You tap the cup. She screams.",
            "You twist it a little, and the pull shifts against every swollen inch of her. That’s all it takes. She cums, hard, right there in the cup, her swollen pussy pulsing and dripping inside it. You watch it through the plastic, every clench and quiver. It takes her a long time to stop shaking.",
            "You don’t take it off yet. You give the bulb one more slow squeeze, and then another, and she sobs and squirms while her oversensitive flesh swells even more. {rooVeryPuffy: She’s huge in there now, fat and flushed and straining. / else: She’s noticeably bigger than when you started.} She’s begging for it to stop and begging for more in the same breath. You let her have one more before you stop.",
            "When you finally break the seal, the cup comes away with a slurp, and what’s underneath is fat and puffy and glistening, so sensitive that a single breath across it makes her jerk. {hasCock: You don’t make her wait. You slide your [pc.cock] into that swollen, oversensitive heat and she clamps down and cums again on the first stroke, wailing. You last just long enough to fill her with [pc.cum]. / hasPussy: You don’t make her wait. You {taur: lower yourself until your [pc.vagina] grinds against / naga: press your own sex against / else: straddle her and grind your [pc.vagina] against} that swollen, oversensitive heat, and she cums again on the first stroke, wailing, dragging you over with her. / else: You lean in and give it one long lick. She cums again just from that, wailing.}",
            "{hasGenitals: Her puffy lips throb against you for a long while after, and every little twitch makes her squeak. You ease away at last, very gently. She still flinches at it. Then she lets her legs fall closed with a long, shaky sigh. / else: You give her one more soft kiss there, and she squeaks and twitches all over. You ease away at last, very gently. She lets her legs fall closed with a long, shaky sigh. Her whole body is pink.}",
            "Roo lies there for a long while afterward, legs still spread, gingerly touching her puffy lips and giggling. <i>“{first: It’s <b>bigger</b>! Look at it! / else: Even bigger. I love it. I love it so much.}”</i> She pokes at herself and squeaks. Then she does it again, because apparently she likes squeaking."
        ]);
        inc("TN_ROO_PUMP_USED");
        done({ pcCum: hasGenitals(), roo: 2, cumIn: true });
    }

    /* ---------- Shower Sex ---------- */

    /* ---------- Shower Sex ---------- */
    function showerSex() {
        sexScene();
        flags.TN_ROO_SHOWER_OK = 1;
        say([
            pcMessy() ? "Roo wrinkles her nose at you, then grins. <i>“You’re filthy. Come on, I’m washing you. No arguments.”</i> She grabs your wrist and tows you down the corridor, tails swishing. She’s humming before you even reach the washroom." : "<i>“Shower?”</i> Roo asks with a waggle of her eyebrows, already tugging you by the hand. <i>“Wash me and I’ll wash you.”</i> She tows you down the corridor, tails swishing. She’s humming before you even reach the washroom.",
            "{taur: Fitting your body into the ship’s shower takes a little negotiating and a lot of laughing, and in the end the door won’t close behind your hindquarters. Roo declares it a design flaw and gets in anyway, squeezing in against your chest. / naga: You coil up in the shower stall until there’s barely room for her, and she squeezes in against you anyway, standing inside the loops of your tail. / else: The ship’s shower is not built for two, and it is <i>definitely</i> not built for two with a chest like hers, but you manage.} " + STRIP + " She tosses the last of your things out onto the floor outside. Then she turns the water on.",
            "The water comes on hot. Roo lathers up her hands and then, with a wicked look, lathers up her breasts instead, and washes you with them: rubbing them across your chest, your back, {taur: along your flanks and barrel, / naga: down the length of your coils, / else: down your arms and stomach,} soaping every inch of you with those big, slippery tits. " + MILKY + " She’s very thorough. She’s <i>extremely</i> thorough.",
            "She takes her time. Her soapy hands follow where her breasts have been, kneading your shoulders, scrubbing gently through your [pc.hair], sliding lower and lower until {hasCock: one slick fist closes around your [pc.cock] and gives it a long, slippery pull / hasPussy: two slick fingers slip between your folds and rub slow circles around your [pc.clit] / else: her slick palms are kneading your [pc.butt]}. <i>“Oops,”</i> she says, completely unapologetic, and does it again. Then she does it a third time, just to hear the noise you make.",
            "You return the favour. Her fur is soaked flat, and the soap turns it into a slippery, foamy mess under your hands. You wash her ears, very carefully, and she purrs so loud it echoes off the tiles. You wash her breasts much less carefully, and she squeaks. By the time you reach her thighs, she’s holding onto the wall.",
            "{hasCock: By the time she’s soaping your [pc.cock] between them, you can’t take it anymore. You turn her around and press her against the wet wall, and {taur: rear up behind her, forelegs braced against the tiles above her head, / naga: lift her up in your coils, / else: lift one of her thick thighs,} and slide into her slick heat. / else: By the time she’s soaping between your legs, you can’t take it anymore. You pull her close and slide your hand between her thighs while hers keeps working on you.} The water drums on your shoulders. Steam curls around both of you until the rest of the ship might as well not exist.",
            "{hasCock: You take her slow and sweet under the spray, kissing her neck, her ears, her shoulders, while she moans and reaches back to hold onto you. Every stroke pushes her up onto her toes on the wet floor. She braces both hands on the tiles and pushes back. The sounds she makes bounce off every wall. / else: You get each other off right there under the hot water, foreheads together, slippery and gasping. Her fingers curl inside you in time with yours inside her. She bites her lip to stay quiet and fails completely. The sounds she makes bounce off every wall.}",
            steeleBody(),
            "{hasCock: She cums with her cheek pressed to the tiles, purring so loud you can hear it over the water, and you follow her, filling her with [pc.cum] that runs straight back out and down the drain. / else: She cums first, shivering against you, and you follow a moment later with her name on your lips.} You hold each other up afterwards. The floor is very slippery. Neither of you trusts your legs just yet.",
            "Afterwards you stand together under the spray for a while, her back to your chest, her tails wound around {taur: your forelegs / naga: your coils / else: your [pc.legs]}, just letting the hot water run over you both. Roo hums to herself, soaps up your hands for you, and guides them over her breasts and belly so you can return the favour, slowly, until she’s purring again. Neither of you is in any hurry to get out. The water is still hot, and the ship can wait.",
            "You actually do get clean in the end. Roo dries you off with a towel, very carefully, as if you’re a precious object, and then shakes herself like an actual cat and gets water everywhere. You both stand there dripping, looking at the mess. Then she laughs so hard she has to sit down on the floor."
        ]);
        washPC();
        done({ roo: 1, cumIn: true, min: 30, max: 40 });
    }

    /* ---------- Milky Titfuck ---------- */

    /* ---------- Milky Titfuck ---------- */
    function milkyTitfuck() {
        sexScene();
        say([
            "Roo’s tits are huge with milk, round and taut and leaking from both nipples. She lies back on her bed and presses them together with both hands, a little white stream squirting out from the pressure alone. <i>“{slave: They’re so full, [pc.Master]. Please use them. / free: Come on. They’re <b>aching</b>. Fuck them.}”</i> She winces a little even as she says it. They really are very full.",
            "{taur: You can’t straddle her with your body, so she kneels on the floor and you step over her instead, your barrel above her like a roof, and she leans forward to wrap your [pc.cock] in her breasts from below. / naga: You rise up over her on your coils and she pulls you forward until your [pc.cock] is nestled in her cleavage. / else: You straddle her chest, and she squeezes her tits together around your [pc.cock] with a delighted gasp.} They’re warm and heavy and tight with milk. Just the weight of you on them makes them leak. She groans in relief at the pressure.",
            "Before you start, Roo dribbles a little spit onto your [pc.cockHead] and rubs her nipples along your length, painting you with her milk until you glisten. {slave: <i>“Is that slippery enough, [pc.Master]?”</i> / free: <i>“There. All lubed up.”</i>} Then she squeezes her breasts back together around you, and the warm, wet pressure swallows you whole{cockSize>12:, though your [pc.cockHead] still pokes out of the top, right under her chin}. She grins up at you and wiggles them.",
            "Her cleavage is already slick with milk. You thrust, and her breasts squirt, milk spraying from both nipples in thin white arcs that splash across her face and your {taur: underbelly / naga: scales / else: thighs}. Roo laughs, then moans, then laughs again. <i>“Harder! Squeeze them harder!”</i>",
            "You put your hands over hers and squeeze. The milk comes in long streams now, spattering the sheets, the wall, her chin. Roo tips her head back and moans like you’ve taken a weight off her chest, which you have. Every stroke through her cleavage makes another spray.",
            "You fuck her tits until the bed is soaked and she’s glistening with her own milk. Every thrust gives you another spray. {cockSize>12: She tilts her head down and licks your [pc.cockHead] every time it pokes out. / else: She tucks her chin and tries to catch a drop on her tongue.} Her hips are rocking on the bed now, all on their own.",
            "Then she goes stiff. Her eyes roll back. With a shriek, she <b>titgasms</b>, both nipples gushing milk all at once, her whole body shuddering. It goes on and on, the streams pulsing in time with her gasps. She clutches her breasts tight around you through all of it.",
            "That does it for you. You cum between her breasts, [pc.cum] mixing with milk across her chest and throat, pooling in her collarbone{bigCum:, spilling down onto the sheets until there’s more of it than milk}. Roo gasps at the heat of it. She holds you there until the last pulse.",
            "Roo isn’t done with you. She keeps her breasts pressed tight and slides them up and down through the mess, milking out every last twitch, then lifts one heavy tit to her own mouth and sucks the mix of milk and [pc.cum] off her nipple, eyes half-lidded, purring. She offers you the other one. It tastes sweet and salty at once.",
            "Finally you roll off her and sprawl on the damp sheets. Her breasts rise and fall with her breathing, smaller and softer now, still dripping a little. She runs a finger through the mess on her chest and licks it clean. Then she sighs, long and deep.",
            "Roo lies in the sticky mess, panting, licking milk off her lips. <i>“I am <b>so</b> much lighter,”</i> she says. <i>“Thank you.”</i> Then she looks at the bed. <i>“...I am going to need new sheets.”</i>"
        ]);
        try { pc.applyMilkBathed(); } catch (e) {}
        done({ roo: 1, milk: 60 });
    }

    /* ---------- Boob Play ---------- */
    function boobPlay() {
        sexScene(); showRoo();
        say([
            "You eye her chest. Roo notices. <i>“What, these?”</i> she asks, sticking it out. <i>“{slave: They’re yours, [pc.Master]. / free: Go on, you know you want to.}”</i> She bounces on her toes, just a little, and watches your eyes follow the motion.",
            chestExposed() ? "There’s nothing in your way. Her breasts are right there, heavy and bare, nipples already stiffening under your gaze. She cups them from underneath and lifts them toward you like a gift. You have to take a moment." : "You help her out of her top. Her breasts spill free and bounce, and you have to take a moment. Roo giggles at your face. She cups them from underneath and lifts them toward you like a gift.",
            "{taur: You fold your legs on the deck and she sits on the edge of the bed in front of you, and you have both hands free. / naga: You coil up before her and she leans back on her hands. / else: You pull her into your lap, her back against your chest, and reach around.} You start gently, weighing each breast in your palms, feeling them shift and spill between your fingers. They’re warm and very, very soft. Roo sighs and leans into your hands.",
            "{milky: Squeeze and she squirts. You find out quickly that she likes that; a lot. Every little spurt of milk makes her gasp, and soon you’re milking her in earnest, white streams arcing out onto the deck while she bucks and moans. / else: You roll her nipples between your fingers, pinch, tug, and she squirms and whines, tails lashing. Each pinch draws a higher note out of her. She arches her back to push them further into your hands.} You lean in and suck on one nipple, then the other.",
            "You take your time with her. You trace the soft undersides with your fingertips, roll her nipples between finger and thumb, weigh each breast in your palms and let it drop just to watch it bounce. Roo squirms, tails thrashing, {slave: biting her lip to keep from begging. / free: complaining that you’re teasing her on purpose.} When you {taur: lean down / naga: dip your head / else: turn her sideways in your lap} and take a nipple in your mouth, sucking it hard against your tongue, she grabs your [pc.hair] and holds you there.",
            "You switch sides and give the other one the same treatment. Then back again. Roo stops complaining and starts making little whimpering noises every time your mouth moves. {milky: Her milk runs warm and sweet over your tongue, and she sighs with relief at every pull. / else: Her nipple swells and stiffens against your tongue until it’s almost hard as a pebble.}",
            "Her breathing goes ragged. She’s rocking her hips against nothing at all, {taur: thighs pressed together on the edge of the bed / naga: thighs pressed together / else: grinding back into your lap}, and every pinch and squeeze draws a sharper little cry out of her. {milky: Milk drips steadily from both nipples now, running down over your fingers. / else: Her nipples are flushed dark and swollen under your fingers.} She clutches at your wrists, not to stop you but to hold on.",
            "<i>“{slave: [pc.Master], I think I’m... I think I might...”</i> / free: Wait, I think I’m... oh, stars, I think I’m gonna...”</i>} She can’t finish. You pinch both nipples at once and tug, firm and slow. Her whole body goes rigid.",
            "She cums from it alone, which surprises you both. Roo’s back arches, her thighs clench together, and a low, shaky moan pours out of her. <i>“{slave: [pc.Master]... my boobs... / free: Oh, wow. Didn’t know I could do that.}”</i> She shivers through the last of it, still holding onto your wrists.",
            "You keep playing with them a while longer, more gently now, and she melts back into you, purring. Your hands move in slow, soothing circles. {milky: A last trickle of milk seeps out over your fingers. / else: Her nipples are still stiff and tender, and she twitches when your thumbs pass over them.} She turns her head and kisses whatever part of you she can reach.",
            "<i>“That,”</i> Roo says eventually, very seriously, <i>“is my new favourite thing.”</i> She wriggles around to face you and presses her breasts against your chest, as if to thank you with them. Her tails curl around you both. She doesn’t let go for a long time."
        ]);
        pcLust(15 + rnd(10));
        rooCums(1);
        if (milky()) drainMilk(40);
        inc("TN_ROO_SEXED");
        timePass(15, 25);
        var back = RET || function () { mainGameMenu(); }; RET = null; next(back);
    }
    function drinkMilk() {
        sexScene(); showRoo();
        say([
            "<i>“Thirsty?”</i> Roo asks, cupping one swollen breast and offering it to you with a grin. A bead of milk swells at the nipple and drips.",
            "{taur: You lower your forequarters / naga: You lower yourself on your coils / else: You lean in} and latch on. Warm, sweet milk floods your tongue, rich and creamy with a faint spice to it, and Roo lets out a long, relieved sigh. <i>“Oh, that’s <b>so</b> much better...”</i>",
            "You drink. And drink. Roo strokes your [pc.hair] and purrs while you empty one breast, then guides you to the other. By the time you’re done, your belly is full and warm and she’s much lighter, sagging back on her bed with a dreamy look on her face.",
            "<i>“I could get used to this,”</i> she says. So could you."
        ]);
        pcLust(10); addLust(15);
        try { pc.energy(15); } catch (e) {}
        drainMilk(60);
        timePass(15, 20);
        var back = RET || function () { mainGameMenu(); }; RET = null; next(back);
    }

    /* ---------- Roo Rider (free, high lust) ---------- */
    function rooRider(fromRelief) {
        sexScene();
        inc("TN_ROO_RIDDEN");
        say([
            fromRelief === true ? "Roo doesn’t ask. She grabs you by the wrist and drags you into her room, <i>“You told me to come get you, so I’m getting you,”</i> she says, and shoves you onto the bed. She stands over you with her hands on her hips. Her tails are lashing like a pair of angry snakes. She looks absolutely delighted with herself."
                : "Before you can say anything, Roo has you by the hand. <i>“My turn,”</i> she says, eyes blazing, and drags you into her room. <i>“You’ve been <b>so</b> good to me. I am going to sit on your face. That’s your reward. Lie down.”</i> She points at the bed like a drill sergeant.",
            "{taur: You fold your legs and roll onto your side on her bed, which barely holds you, and she climbs up your barrel like a jungle gym. / naga: You stretch your coils out across her bed and lie back. / else: You lie back on her bed.} " + STRIP + " " + VIBE + " She stands over you for a moment, naked and grinning, letting you look. Then she puts one knee on the bed.",
            "Roo straddles your face, thighs on either side of your head, and looks down at you between her heavy breasts with a fanged grin. <i>“Comfy?”</i> Then she sits. Her soaking pussy settles right over your mouth, and her thick thighs close over your ears, and the world is nothing but warm, wet, sweet kitty.",
            "For a moment she just stays there, settling her weight and wiggling until she’s comfortable, and you can feel her pulse throbbing against your lips. Then she reaches down and spreads herself open with two fingers. <i>“Well?”</i> she says. <i>“Get licking.”</i> You do. You drag your tongue through her folds from bottom to top, and she shudders so hard her breasts bounce.",
            "She rides your face like she owns it. Roo grinds down in hard, rolling circles, grabbing your [pc.hair] to steer you, her tails thrashing behind her. {rooPuffy: Her fat, pumped lips smother you completely. / else: Her scent fills your whole world.} {hasGenitals: Somewhere along the way she reaches back {taur: along your barrel / naga: down your coils / else: down your body} and finds {hasCock: your [pc.cock], stroking it hard and fast in time with her grinding / else: your [pc.vagina], plunging two fingers into you in time with her grinding}. / else: She doesn’t let up for a second.}",
            "<i>“Deeper,”</i> she orders, and tugs your head up by the hair to get it. You push your tongue inside her as far as it will go{longTongue:, and then further, your long tongue curling and coiling deep inside her until her eyes cross}. She clenches around it, gasping, and her slick runs down your chin and over your cheeks while she rocks harder and harder. Her tails wind around your wrists and hold them down.",
            "Every so often she lifts up just enough to let you breathe. Then she grins down at you, tells you how good you look like that, and sits right back down. {slave: <i>“Who’s the [pc.Master] now?”</i> she teases, and then squeaks at her own daring. / free: <i>“Best seat on the ship,”</i> she announces to nobody.} You answer by sucking her clit between your lips. She forgets whatever she was about to say next.",
            "<i>“That’s it, that’s it, that’s - oh, stars, your <b>tongue</b> -”</i> She cums with a yowl, grinding down so hard you can’t breathe, and then she keeps going, chasing another one. Her thighs squeeze your head like a vice. Her tails are stiff as rods behind her. You keep your tongue moving the whole time.",
            "She doesn’t stop after the first, or the second. She rides through each one into the next, greedy and shameless, until her thighs are shaking too hard to hold her up. {hasGenitals: Her hand never stops, and you cum with your face buried in her. / else: You keep licking, because she keeps telling you to.} By the end she’s holding herself up on the headboard.",
            "At last her knees give out. She slides off your face and down your {taur: flank / naga: coils / else: chest}, boneless and panting, and lies there in a heap. Her fur is damp with sweat. Her ears are flopped in two different directions.",
            "Finally Roo topples over sideways onto the bed and lies there, sticky and grinning, pulling you up into a kiss that tastes like her. <i>“Good,”</i> she pants. <i>“Good [pc.boyGirl]. That’s what you get for being nice to me.”</i> Then she tucks herself against you and purrs herself to sleep, still grinning."
        ]);
        done({ roo: 3, min: 30, max: 40 });
    }

    /* ---------- From the Kiss menu: 69s ---------- */

    /* ---------- From the Kiss menu: 69s ---------- */
    function sixtyNine(pcOnTop) {
        sexScene();
        say([
            pcOnTop ? "You push her back onto the bed, still kissing her, and kiss your way down. Past her breasts. Past her belly. Roo figures out where you’re going and squirms around underneath you with a laugh. <i>“Not without me, you don’t!”</i>"
                : "Roo shoves you down onto her bed, climbs over you facing the other way, and lowers her soaked pussy toward your face. <i>“My turn to be greedy,”</i> she purrs over her shoulder. She wiggles her hips at you, just out of reach. Then she lowers herself another inch.",
            "Clothes come off in a scramble, hers and yours. " + STRIP + " " + VIBE + " Somebody’s elbow hits somebody’s ear. Roo laughs so hard she has to stop and catch her breath.",
            "{taur: There’s no way to sixty-nine with a body like yours, so Roo improvises: you lie on your side, she straddles your face first, and then she leans down along your barrel and reaches back for you, her arms and mouth finding your sex while you lick her. It takes a couple of tries. / naga: Your coils make it easy. Your tail lifts your sex right up to her mouth while she lies over you, her own sex over your face. She praises your coils for it. / else: You arrange yourselves head to toe, her thick thighs framing your head, her face between your legs. She settles her weight with a happy sigh.} It’s awkward for about three seconds, and then it isn’t. Roo wiggles until she’s comfortable, then gives you a happy little kick.",
            "For a moment you both just breathe. Her scent is everywhere, warm and musky, and her pussy hangs right above your mouth, pink and glistening, twitching every time your breath touches it. {hasCock: Your [pc.cock] twitches in answer against her cheek, and she gives it a long, appreciative nuzzle. / hasPussy: Her breath ghosts over your [pc.vagina], and she gives it a long, appreciative sniff. / else: Her breath ghosts over your groin, warm and teasing.} Then, as if by some silent signal, you both dive in.",
            "{hasCock: She swallows your [pc.cock] down while you bury your tongue in her. / hasPussy: She dives into your [pc.vagina] with her rough tongue while you bury yours in her. / else: She kisses and licks every inch of your groin while you bury your tongue in her.} It’s a contest now. Every time you make her moan, she moans around you; every time she makes you moan, she grins and does it again. Neither of you intends to lose.",
            "You fight dirty. You find her clit and suck it between your lips, and she retaliates {hasCock: by taking you all the way down to the root and swallowing around you / hasPussy: by pushing her tongue deep and curling it against your walls / else: by nipping at your inner thigh}. Her tails lash against your {taur: flank / naga: coils / else: legs}, her thighs tremble around your head, and the sounds she makes climb higher and more desperate with every lick. You can feel her shaking already.",
            "She tries a trick, then, something with the very tip of her rough tongue that makes you jolt. You answer by sliding two fingers into her alongside your tongue. She squeals against you and loses her rhythm entirely. For a few seconds she just clings to your {taur: barrel / naga: coils / else: thighs}, shaking, before she remembers what she was doing.",
            "After that neither of you has any tricks left. It’s all heat and breath and need, her hips grinding down on your mouth while yours {hasCock: push up into her throat / else: push up against her face}. Her purr buzzes through you. You can feel her getting closer, every flutter and clench.",
            "You win. Or she does. It’s hard to say who cums first, but you both do, hard, shaking against each other, {hasCock: her throat working around your [pc.cock] as you spill into it / hasPussy: her face soaked with your [pc.girlCum] / else: tangled up in each other}, her juices running down your chin. Neither of you lets go until it’s done.",
            "For a while neither of you moves. You lie tangled and sticky, breathing against each other’s thighs. Roo gives you one last lazy lick, and you twitch. She giggles about it.",
            "She flops around to lie beside you afterwards, licking her lips. <i>“Tie,”</i> she declares. <i>“Rematch later.”</i> She snuggles into your side and drapes one leg over yours. Her tails are already twitching with plans for the rematch."
        ]);
        done({ roo: 2 });
    }

    /* ---------- From the Kiss ambush: Against the wall ---------- */

    /* ---------- From the Kiss ambush: Against the wall ---------- */
    function wallSex(fromRelief) {
        sexScene();
        say([
            fromRelief === true ? "Roo is waiting just inside her door, bent over with both palms flat against the wall, ass out, tails raised, exactly as you told her to wait. She looks back at you with her ears flat and her face red. <i>“{slave: Please, [pc.Master]. Please.”</i> / free: Took you long enough.”</i>} Her thighs are glistening already. She’s clearly been waiting a while, and clearly thinking about this the whole time."
                : "You push her up against the nearest wall, kissing her hard, and Roo gasps into your mouth and grabs at you. <i>“Right here?”</i> she breathes. <i>“Right <b>here</b>?”</i> Yes. Right here.",
            "{rooWearingAnyClothes: You don’t bother getting her undressed. You just shove her clothes up and her panties aside. She helps, tugging at them with shaking hands. / else: She’s already naked. Convenient. You tell her so, and she laughs breathlessly.} " + VIBE + " Then she pushes back against you, impatient. Her tails wrap around your wrist and tug.",
            "You take a moment to touch her first. One hand pins her wrist to the wall while the other roams: squeezing a heavy breast, sliding over the curve of her belly, slipping between her thighs to find her already slick and twitching. Roo whimpers and pushes against your fingers. <i>“{slave: Please, [pc.Master], don’t make me wait. / free: Don’t you dare tease me right now.}”</i>",
            "{hasCock: {taur: You turn her to face the wall and rear up, forelegs bracing against it above her head, and drive your [pc.cock] into her from behind and below. She cries out and claws at the wall. / naga: Your coils lift her right off her feet and pin her to the wall, legs spread wide, and you sink your [pc.cock] into her. / else: You hike one of her thick thighs up around your hip and drive your [pc.cock] into her, pinning her to the wall.} You fuck her hard, fast and messy, and anyone walking by can hear every slap and every yowl. / else: You pin her to the wall with your thigh between hers and your hand down the front of her, fingers sliding deep, while she grinds against you and reaches into your gear to return the favor. Anyone walking by can hear every wet sound.} She doesn’t care who hears. Right now, neither do you.",
            "{hasCock: Every thrust bumps her up onto her toes and rattles something on a shelf nearby. Her claws scrape the wall, her tails wrap around {taur: your foreleg / naga: your coils / else: your waist} and squeeze, and she starts to flutter and grip around your [pc.cock]. / else: Your fingers curl inside her in time with hers inside you, and the two of you rock together against the wall, gasping into each other’s necks.} <i>“Close,”</i> she pants. <i>“So close, so close...”</i> Her nails dig into your shoulders.",
            "Something clatters off the shelf and rolls away across the deck. Neither of you looks. Roo’s cheek is pressed against the wall, her mouth open, her eyes squeezed shut. {hasCock: You slow down, just to be cruel, and she sobs and begs you not to. / else: You slow your fingers, just to be cruel, and she sobs and begs you not to.} Then you give her what she’s begging for.",
            steeleBody(),
            "She cums with her face pressed against the wall, shaking. {hasCock: You pin her there and finish inside her, [pc.cum] running down her thighs onto the deck. / else: You follow a moment later, with her fingers buried in you.} Her legs give out and you have to hold her up. She doesn’t seem to mind in the least.",
            "You stay pressed against her for a few heartbeats afterwards, both of you breathing hard. {hasCock: When you finally pull out, she whines at the loss and reaches back to keep your [pc.cum] where it is. / else: When you finally ease your fingers out of her, she catches your hand and licks them clean, eyes locked on yours.} Her tails uncurl slowly from around you. One of them gives your {taur: leg / naga: coil / else: thigh} a fond little pat.",
            "Somewhere down the corridor a door hisses shut. Roo’s ears swivel toward the sound and she bursts into helpless giggles. You straighten her clothes for her, more or less. She straightens yours, considerably less.",
            "Roo slides down the wall to sit on the deck, laughing breathlessly. <i>“I think someone heard us,”</i> she says. She doesn’t sound sorry. In fact, she sounds very pleased about it."
        ]);
        done({ roo: 1, cumIn: true, min: 15, max: 25 });
    }
    function wallOral() {
        sexScene();
        say([
            "You pin her to the wall with a kiss, and then you sink down. {taur: Your forelegs fold, lowering you until your face is level with her hips. / naga: You lower yourself on your coils. / else: You drop to your knees.} Roo looks down at you, eyes wide. <i>“Here? Out here?”</i> She glances down the corridor, then back at you, and her tails start to twitch.",
            "{rooWearingAnyClothes: You yank her panties down to her ankles. She steps out of one leg hole and kicks them aside. / else: She’s already bare, and there’s nothing in your way at all.} You hook one of her thick thighs over your shoulder and bury your face between her legs. Roo slaps a hand over her own mouth and her tails shoot straight up.",
            "You start slow, just to be cruel. Long, flat licks from bottom to top, then a kiss right on her clit, then nothing at all while you blow cool air across her wet folds. Roo’s thigh tightens over your shoulder and her heel digs into your back. <i>“{slave: [pc.Master], please... / free: You are the <b>worst</b>...}”</i> she hisses through her fingers.",
            "She doesn’t stay quiet for long. By the time you’ve got your tongue inside her, she’s given up trying, moaning loud enough to echo down the corridor, both hands in your [pc.hair], hips rocking against your face. Her back slides a little way down the wall. She catches herself on your shoulders.",
            "You wrap your arms around her hips and hold her to your mouth, sucking her clit between your lips and flicking it with the tip of your tongue{longTongue: while the rest of your long tongue slides deep inside her and curls}. Her standing leg starts to shake. Somewhere down the corridor, footsteps stop, then hurry away, and Roo laughs breathlessly and holds your head right where it is. Her fingers curl tighter in your [pc.hair].",
            "<i>“Let them look,”</i> she gasps, when you glance up. <i>“Don’t you stop. Don’t you dare stop.”</i> You don’t. You slide two fingers into her alongside your tongue, and the rest of whatever she was going to say dissolves into a long, shaky moan.",
            "Her juices run down your chin and drip onto the deck. You can feel her getting close: the flutter around your tongue, the way her tails go rigid, the way her moans climb higher and break into little yowls. Her fingers tighten in your [pc.hair] almost painfully. She pulls you in closer still.",
            "She cums standing up, legs shaking so hard you have to hold her up. Her thigh clamps around your head and her whole body curls forward over you. She rides it out against your mouth, gasping. You keep licking, gently, until she’s twitching away from you.",
            "When it’s over she slumps against the wall, panting, her leg still hooked over your shoulder. You ease it down for her. She can barely stand on it. You kiss the inside of her knee, and she shivers.",
            "When you stand, she pulls you into a kiss, tasting herself. <i>“Let them watch,”</i> she whispers. <i>“Let them be jealous.”</i> Then she leans her forehead against yours and laughs, still a little shaky."
        ]);
        done({ pcCum: false, roo: 1, min: 15, max: 20 });
    }

    /* ---------- dispatcher used by other parts ---------- */
    window.tnRooSex = function (id, back) {
        if (!ready()) return;
        ret(back || function () { mainGameMenu(); });
        switch (id) {
            case "pump": return pumpScene();
            case "milkytitfuck": return milky() && hasCock() ? milkyTitfuck() : boobPlay();
            case "nursing": return nursing();
            case "boobplay": return boobPlay();
            case "drinkmilk": return drinkMilk();
            case "69top": return sixtyNine(true);
            case "69bottom": return sixtyNine(false);
            case "wallsex": return wallSex(false);
            case "walloral": return wallOral();
            case "shower": return showerSex();
            case "quickie": return hasGenitals() ? quickie() : eatOut();
            case "oral": return hasGenitals() ? oral(false) : eatOut();
            case "rider": return rooRider(false);
            case "menu": return sexMenuIntro();
        }
        mainGameMenu();
    };

    /* ---------- Beg for Relief (slave) and Ask for Relief (free) settings ---------- */
    var RELIEF_SLAVE = [
        ["wall", "Bend Over", "Have her bend over against the wall and wait for you to take her."],
        ["kneel", "Kneel 4 Oral", "Have her kneel with her mouth open and wait for you."],
        ["spread", "Spread Legs", "Have her lie back on her bed and spread her legs for you."],
        ["plead", "Plead", "Let her beg, talk dirty and paw at you until you give in."],
        ["any", "You Choose", "Let her pick a different way every time."]
    ];
    var RELIEF_FREE = [
        ["wall", "Bend Over", "Ask her to wait bent over by her door. She’ll give you an attitude about it."],
        ["oral", "Ask 4 Oral", "Ask her to offer her mouth. Knowing Roo, it’ll turn into a sixty-nine."],
        ["bully", "Bully Me", "Tell her to just come get you. She’ll drag you to bed and sit on your face."],
        ["tease", "Tease", "Ask her to dance it out of you. She’ll put on a show first."],
        ["any", "Surprise Me", "Let her pick a different way every time."]
    ];
    function relief(isSlave) {
        ourScene();
        if (flags.TN_ROO_RELIEF_UNLOCK !== 1) {
            say(["Roo hasn’t come to you needing help yet. Give it time; she will, once she’s been worked up long enough."]);
            next(function () { backToRoo(); });
            return;
        }
        var list = slave() ? RELIEF_SLAVE : RELIEF_FREE;
        var cur = flags.TN_ROO_RELIEF || "any";
        say([slave() ? "You tell Roo you want to talk about how she asks you for relief when she’s worked up. She kneels and listens carefully, ears forward. <i>“However you want me, [pc.Master]. Tell me how to present myself.”</i>"
            : "You bring up how Roo asks for help when she’s too wound up. She grins and leans in. <i>“Ohh, you want to put in a <b>request</b>? I’m listening.”</i>",
            "<b>Right now:</b> " + (list.filter(function (o) { return o[0] === cur; })[0] || list[4])[1] + "."]);
        clearMenu();
        list.forEach(function (o, i) {
            btn(i, o[1], function () {
                flags.TN_ROO_RELIEF = o[0];
                ourScene();
                say([slave() ? "<i>“Yes, [pc.Master]. I’ll remember.”</i> Roo bows her head, then peeks up, flushing. <i>“I hope I need it soon.”</i>"
                    : "<i>“Got it,”</i> Roo says, winking. <i>“You won’t know what hit you.”</i>",
                    "<b>(Relief style: " + o[1] + ".)</b>"]);
                next(function () { backToRoo(); });
            }, o[0] !== cur, o[2], "This is already how she does it.");
        });
        addButton(14, "Back", function () { backToRoo(); });
    }

    /* Ship event: first time is William's "Lusty Catgirl Wants Sex"; later ones use the relief style. */
    function reliefPick() {
        var s = flags.TN_ROO_RELIEF || "any";
        if (s === "any") s = pick(slave() ? ["wall", "kneel", "spread", "plead"] : ["wall", "oral", "bully", "tease"]);
        return s;
    }
    function lustyEvent() {
        clearOutput(); showRoo(); byUs(); CTX = {};
        var first = flags.TN_ROO_RELIEF_UNLOCK !== 1;
        flags.TN_ROO_RELIEF_TS = now();
        var back = function () { mainGameMenu(); };
        if (first) {
            flags.TN_ROO_RELIEF_UNLOCK = 1;
            say([
                "You’ve barely made it through the airlock when Roo appears in front of you. She’s flushed from her ears to her collarbone, breathing fast, thighs pressed tightly together. {vibesOn: You can hear the buzz from here. / else: }",
                "<i>“{slave: [pc.Master], I’m sorry, I know I shouldn’t, but I... I can’t... / free: [pc.name], hi, sorry, I know you just got back, but I really, <b>really</b>...}”</i> She swallows, tails twitching. <i>“I need help. I can’t think about anything else. Please?”</i>"
            ]);
            pcLust(10);
            clearMenu();
            addButton(0, "Help Her", function () {
                ret(back);
                if (hasGenitals()) { CTX = {}; oralMasturbate(); }
                else eatOut(true);
            }, "Help Her", "She’s practically vibrating. Help her out.");
            addButton(1, "Not Now", function () {
                ourScene();
                say(["You tell her not right now. Roo’s ears droop, but she nods. <i>“Okay. {canMasturbate: I’ll... take care of it.”</i> She scurries back to her room, and a minute later you hear a muffled moan through the door. / else: Okay. I’ll... wait.”</i> She goes back to her room, walking stiffly.}",
                    "<b>(You can now tell Roo how to ask for relief from her " + (slave() ? "Order" : "Request") + " menu.)</b>"]);
                if (canMasturbate()) setLust(15);
                next(back);
            }, "Not Now", "Not right now.");
            return;
        }
        var s = reliefPick();
        CTX.rStyle = s;
        var intro = {
            wall: "You get back to find Roo waiting just inside her door, bent forward with her palms flat against the wall, {rooWearingAnyClothes: skirt hiked up, / else: bare, } tails raised. She looks back over her shoulder, red-faced. <i>“{slave: I’m ready for you, [pc.Master].”</i> / free: Don’t make me wait, [pc.name].”</i>}",
            kneel: "You get back to find Roo kneeling in the middle of her room, hands on her thighs, mouth open, waiting. Her tails twitch the moment she sees you. <i>“[pc.Master]...”</i>",
            spread: "You get back to find Roo lying back on her bed, legs spread wide, holding herself open. <i>“Please, [pc.Master],”</i> she whispers.",
            plead: "Roo is on you before you’re through the door, rubbing against you, nuzzling your neck, hands wandering. <i>“Please, [pc.Master], please, I’ll be so good, I need it so bad, please...”</i>",
            oral: "Roo meets you in the corridor and drops to her knees right there. <i>“I’m asking for oral,”</i> she says primly. Then, with a grin: <i>“Mutual oral.”</i>",
            bully: "Roo grabs you by the collar the moment you come through the airlock. <i>“You told me to come get you,”</i> she growls, <i>“so I’m getting you.”</i>",
            tease: "There’s music coming from Roo’s room. When you look in, she’s already dancing, slow and filthy, and she crooks a finger at you without missing a beat."
        };
        say([intro[s] || intro.plead]);
        pcLust(10);
        clearMenu();
        var go = {
            wall: function () { hasCock() ? wallSex(true) : eatOut(true); },
            kneel: function () { hasGenitals() ? oral(true) : eatOut(true); },
            spread: function () { hasCock() ? missionary(true) : eatOut(true); },
            plead: function () { hasCock() ? doggy(true) : eatOut(true); },
            oral: function () { sixtyNine(false); },
            bully: function () { rooRider(true); },
            tease: function () { striptease(); }
        }[s];
        addButton(0, "Help Her", function () { ret(back); go(); }, "Help Her", "Give her what she’s asking for.");
        addButton(1, "Not Now", function () {
            ourScene();
            say([slave() ? "You tell her not now. Roo bows her head. <i>“Yes, [pc.Master].”</i> {canMasturbate: She slips away, and soon there are muffled moans from her room. / else: She stays exactly where she is, trembling, until you dismiss her.}"
                : "You tell her not now. Roo pouts, huffs, and flounces off. {canMasturbate: A minute later you hear her toys start up through the wall. / else: }"]);
            if (canMasturbate()) setLust(15);
            next(back);
        }, "Not Now", "Not right now.");
    }
    function oralMasturbate() {
        sexScene();
        say([
            "Roo drops to her knees in front of you right there in the corridor. <i>“Thank you, thank you,”</i> she breathes, and then she’s tugging your gear aside with one hand while the other dives between her own legs. She doesn’t look up and down the corridor first. She doesn’t seem to care who might walk past.",
            "{hasCock: Your [pc.cock] springs free right in front of her face, and she whimpers at the sight of it, rubbing her cheek along its length and breathing you in like it’s the only thing keeping her upright. / else: Your [pc.vagina] is bared right in front of her face, and she whimpers at the sight of it, nuzzling in and breathing you in like it’s the only thing keeping her upright.} {slave: <i>“I tried to wait, [pc.Master], I really did...”</i> / free: <i>“I’m so pent up I could scream,”</i> she mumbles.} Her ears are pinned flat and her face is bright red. Her fingers are already moving between her thighs.",
            "{hasCock: She takes your [pc.cock] into her mouth like she’s starving, sucking and moaning around it, while her fingers work frantically at her own pussy. / else: She buries her face in your [pc.vagina] like she’s starving, lapping and moaning, while her fingers work frantically at her own pussy.} {taur: She’s had to wedge herself almost under your barrel to reach, and her muffled noises echo off your belly. / naga: Your coils curl around her to keep her steady. / else: You brace one hand on the wall above her.} There’s no rhythm to it at all at first. She just wants as much of you as she can get, as fast as she can get it.",
            "You rest a hand on her head and stroke between her ears. She purrs at that, loud enough that you feel it {hasCock: all the way down your [pc.cock] / else: right through your [pc.vagina]}. Her eyes flick up to yours, wide and grateful and a little glazed. Then they slide shut again, and she settles in.",
            "She’s frantic and sloppy and completely shameless about it. Her hips buck against her own hand, her tails thrash, and her moans {hasCock: vibrate down your whole length / else: buzz right through your [pc.clit]}. Twice she has to stop and just pant against you, shuddering on the edge, before she dives back in. The wet sounds of her fingers carry a long way down the corridor.",
            "{hasCock: She pulls back long enough to lick you from base to tip, slow and messy, then swallows you down again as far as she can go. Her throat flutters around you. / else: She pulls back long enough to kiss your [pc.clit], slow and wet, then pushes her rough tongue deep inside you again. It curls against your walls and you shudder.} Her free hand grips your {taur: foreleg / naga: coils / else: thigh} hard enough to leave marks. You don’t mind at all.",
            "You can tell exactly how close she is by the sounds she makes. They climb higher and higher, muffled against you, until they’re just one long whine. Her fingers are a blur. Her thighs squeeze around her own wrist and her tails go rigid.",
            "It doesn’t take long for either of you. She cums first, shuddering against you, still sucking, and that sends you over too, {hasCock: spilling [pc.cum] down her eager throat / else: your [pc.girlCum] slicking her chin}. She moans around you the whole time. Her whole body shakes with it.",
            "She doesn’t stop when she cums, either. She keeps {hasCock: sucking gently / else: licking gently}, eyes closed, fingers slowing to lazy circles, wringing every last aftershock out of both of you until you have to ease her away. Even then she leans in for one last kiss. She looks very pleased with herself.",
            "For a while she just kneels there, leaning her cheek against your {taur: foreleg / naga: coils / else: thigh} and breathing. Her fingers are still between her legs, not moving anymore, just resting there. Her tails sweep slowly back and forth across the deck. She hums something under her breath.",
            "Roo sits back on her heels, panting, flushed, and looks up at you. <i>“{slave: Thank you, [pc.Master]. I needed that so bad.”</i> / free: Thank you. Seriously. I needed that.”</i>} She wipes her chin with the back of her hand and grins. Then she lets you help her back to her feet, a little wobbly.",
            "<b>(You can now tell Roo how to ask for relief from her " + (slave() ? "Order" : "Request") + " menu.)</b>"
        ]);
        done({ roo: 1, min: 10, max: 15 });
    }
    H.lustyEvent = lustyEvent;
    H.relief = relief;
