/* Steph Irson. First meeting is the tile east of the Merchant Deck lift.
   Talk menu is her Myrellion camp menu, moved onto Tavros Station.
   Blowjob, doggystyle, and Snake & Vine (needs a cunt tail) scenes included,
   each with taur and naga versions.
   v2.7 (2026-11-01): dialogue pass. Cut the wall of "Oi, mate!" lines; her New Brisbane
   voice now comes through in word choice (reckon, heaps, arvo, knackered) with only the
   odd "mate", and varied speech tags (drawls, purrs, teases). Sex scenes trimmed of repeated paragraphs and use the game's quote style.
   v2.9 (2026-11-11): doggystyle gets Steele's body lines from TN_SteeleBody_v2.9.js
   (prehensile cock finds her g-spot and clit; suula venom doubles her pleasure).
   v3.2 (2026-12-04): "Double Dick" (Sex menu, slot 3) for Steeles with two or more cocks:
   her pussy and her ass at once on your bunk. Needs TN_MultiDick_v3.2.js; without it the
   button doesn't show.
   v3.3 (2026-12-19): on your ship (where crew Steph lives) her Sex menu no longer points
   at the Merchant Deck lift and the foot traffic. She has her own lines for the ship, the
   buttons say "your bunk" instead of "back to the ship", and Double Dick starts in your
   quarters instead of "Back aboard". Anywhere else keeps the old lines.
   v3.3 (2026-12-19, Nest's ask): her looks follow the episodes she has been through, using
   the game's own episode flags (tnStephBust): ears after Naleen, gray lips and eyes after the
   Gray Goo, the bigger milky chest after New Texas, the cockvine tail after Nyrea. Met before
   any of them, she has no Mutations talk and no lines about ears or a tail, and Snake & Vine
   waits for her tail. The Mutations talk grows with each stage; the old text is her last one. */

window.tnStephBust = function () {
    if (flags.STEPH_DARGONED) return 5;
    if (flags.STEPH_COCKED) return 4;
    if (flags.STEPH_COWGIRL) return 3;
    if (flags.STEPH_GOOED) return 2;
    if (flags.STEPH_NYAN) return 1;
    return 0;
};

/* v3.3: which changes Steph has so far. ears: Naleen (Mhen’ga), gray: Gray Goo (Tarkus),
   chest: New Texas, tail: Nyrea (Myrellion). Korgonne (Uveto) adds nothing new. */
window.tnStephHas = function (part) {
    var need = { ears: 1, gray: 2, chest: 3, tail: 4 }[part] || 0;
    return window.tnStephBust() >= need;
};
window.tnStephT = function (part, yes, no) { return window.tnStephHas(part) ? yes : (no || ""); };

window.tnStephSay = function (paragraphs) {
    for (var i = 0; i < paragraphs.length; i++) output("\n\n" + paragraphs[i]);
};

/* Picks the body type for the sex scenes: "taur", "naga", or "biped". */
window.tnStephBody = function () {
    if (typeof pc !== "undefined" && pc.isTaur && pc.isTaur()) return "taur";
    if (typeof pc !== "undefined" && pc.isNaga && pc.isNaga()) return "naga";
    return "biped";
};

/* Swaps in body-specific paragraphs: overrides = { taur: {index: text}, naga: {...} }. */
window.tnStephBodySay = function (paragraphs, overrides) {
    var o = (overrides && overrides[window.tnStephBody()]) || {};
    var out = [];
    for (var i = 0; i < paragraphs.length; i++) out.push(o.hasOwnProperty(i) ? o[i] : paragraphs[i]);
    window.tnStephSay(out);
};

/* v3.3: true while Steele is inside their own ship. Crew Steph only shows up there, so
   without the game's check we fall back to "on the ship" once she's crew. */
window.tnStephOnShip = function () {
    try {
        if (typeof InShipInterior === "function") return InShipInterior() === true;
    } catch (e) {}
    return 1 === flags.TN_STEPH_CREW;
};

/* v3.3: what Steph says when you open her Sex menu aboard your ship. */
window.tnStephShipLines = function () {
    return [
        "Steph sets her camera down, " + window.tnStephT("ears", "ears perking up", "eyes bright") + ", and hooks a finger through your belt. <i>“Reckon your bunk’s been lonely, Steele. Let’s fix that.”</i>",
        window.tnStephT("tail", "Steph’s tail gives a slow, interested swish.", "Steph gives you a slow, interested once-over.") + " She shoves a lens case off the bench and nods toward your quarters. <i>“No film crew, no network, no one watchin’. Best hide on the ship, that.”</i>",
        "Steph’s grin goes wicked before you’ve even finished asking. <i>“Been waitin’ all arvo for ya to say that.”</i> She’s already backing toward your quarters, tugging at her shirt buttons. <i>“Your bunk, then. C’mon.”</i>"
    ];
};

window.tnStephMenu = function () {
    clearMenu();
    if (pc.hasKeyItem("Signed Steph Irson Photo")) addDisabledButton(0, "Autograph", "Autograph", "She already signed one for you.");
    else addButton(0, "Autograph", window.tnStephAutograph, "Autograph", "Ask the Galactic Huntress for her autograph.");
    if (void 0 === flags.STEPH_WORK_CHOICE) addButton(1, "Her Work", window.tnStephWork, "Her Work", "Ask why the Huntress is loitering on a space station.");
    else addDisabledButton(1, "Her Work", "Her Work", "You already had that talk.");
    // v3.3: nothing to ask about until her first mutation (the Naleen episode).
    if (window.tnStephHas("ears")) addButton(2, "Mutations", window.tnStephMutations, "Mutations", window.tnStephHas("tail") ? "Ask about the ears, the tail, and the rest of it." : "Ask about the changes the show has left on her.");
    if (1 === flags.TN_STEPH_CREW) addButton(3, "Sex", window.tnStephSexMenu, "Sex", window.tnStephOnShip() ? "Take her to your bunk." : "Take her back to the ship.");
    else addButton(3, "Recruit", window.tnStephRecruit, "Recruit", "Ask her to come aboard your ship.");
    addButton(14, "Back", mainGameMenu, "Back", window.tnStephOnShip() ? "Leave her to her kit." : "Leave her by the lift.");
};

window.tnStephAuto = function () {
    if (flags.TN_STEPH_MET) return false;
    flags.TN_STEPH_MET = 1;
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    window.tnStephSay([
        "The Merchant Deck is shoulder to shoulder, the lift coughing out another load of station traffic. You step out of the doors, turn right, and walk straight into a wall of khaki and sun-browned skin.",
        "She bounces off your chest, buttons straining, and one of them gives up. Khaki ranger shirt, cutoff short shorts, and a pair of breasts that have no business on a wildlife host.",
        flags.STEPH_WATCHED ? "You know the face. Half the galaxy does. Steph Irson, off the viewscreen and standing in the foot traffic." : "She looks like she walked out of a nature special and got lost between the shops.",
        "<i>“Oi,”</i> she drawls, New Brisbane vowels stretched long and rough under a bubbly slip." + window.tnStephT("tail", " Her tail winks its one eye.", "") + " <i>“So, like, who’re you then?”</i>",
        "<i>“Steele. [pc.name] Steele.”</i>",
        "She nods as if she’s doing you a favor, introducing herself when she’s the most recognizable host on the extranet. <i>“Stephanie Irson. So, um, what can I do for ya, " + pc.mf("Mr.", "Ms.") + " Steele?”</i> Another button pops when she folds her arms under her rack.",
        "<i>“I’m just, like, frustrated, is all,”</i> she goes on, before you can answer. <i>“Tryin’ to put together a demo reel for a new network. Wankers I’m workin’ for right now are, like, just the worst ever. They don’t want a wildlife show. They want sex, sex, sex, and then the new CEO pulls the episodes anyway. So I’m stuck on Tavros between ships, watchin’ tourists, waitin’ on a berth that isn’t full of their notes.”</i>",
        "The lift opens behind her and spills another crowd past the two of you. She looks back at you, waiting on what you want."
    ]);
    processTime(10);
    window.tnStephMenu();
    return true;
};

window.tnStephDeckButton = function () {
    if (!flags.TN_STEPH_MET || 1 === flags.TN_STEPH_CREW) return;
    addButton(13, "Steph", function () {
        clearOutput();
        author("Savin");
        stephHeader(window.tnStephBust());
        output("\n\nSteph Irson is still parked just off the Merchant Deck lift, khaki shorts and all, " + window.tnStephT("tail", "tail flicking at anyone who stares", "ponytail swinging") + ". She grins when she spots you.");
        output("\n\n<i>“Back again, " + pc.mf("Mr.", "Ms.") + " Steele?”</i> she calls, waving you over. <i>“Station’s not much, but it’s better than " + window.tnStephT("tail", "a cave full of bugs", "a swamp full of crocs") + ".”</i>");
        window.tnStephMenu();
    }, "Steph Irson", "The Galactic Huntress is waiting by the lift.");
};

window.tnStephAutograph = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\n<i>“Could I get your autograph?”</i>");
    output("\n\n" + window.tnStephT("ears", "Her ears perk.", "She brightens.") + " <i>“Anything for, like, an adoring fan!”</i> She digs a glossy out of a thigh pocket, signs it against her chest, and slaps it into your hand. <i>“There ya go. Don’t go floggin’ it on the extranet.”</i>");
    pc.createKeyItem("Signed Steph Irson Photo");
    output("\n\n(<b>Key Item Gained:</b> Signed Steph Irson Photo)");
    clearMenu();
    addButton(0, "Next", window.tnStephMenu, "Next", "Back to Steph.");
};

window.tnStephWork = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\nYou think back to her rant about the network. <i>“What’s so bad about them?”</i>");
    output("\n\n<i>“I don’t even know what Network wants anymore!”</i> Steph throws a hand up and nearly loses another button. <i>“Half the time I feel like they’re just sending me to go get fucked by every critter with a cock—and half the ones without—but then the stupid, mean new CEO pulls so many of the episodes I send her. The best ones, too, the cunt. I have to work three times as hard just to make my weekly shows!”</i>");
    output("\n\n<i>“So you’re trying to switch networks?”</i>");
    output("\n\n<i>“Eh, kind of. I’m puttin’ together a demo tape. Gonna shop it around a little. Between you and me, I’m, uh, thinkin’ about sending it to a couple of X-rated networks, ya know?”</i> She looks almost embarrassed, then grins. <i>“" + window.tnStephT("chest", "Ever since New Texas I’ve just felt hornier and hornier.", "Network keeps pushin’ me that way, and, like, I don’t hate it as much as I should.") + " A dirty channel would let me do whatever I want. What director’s gonna turn away something like THAT?”</i>");
    clearMenu();
    addButton(0, "Pornstar", window.tnStephPorn, "Pornstar", "Encourage her to go with the X-rated networks.");
    addButton(1, "New Network", window.tnStephNetwork, "New Network", "Tell her to find a network that will let her do the show properly.");
    addButton(2, "Stay", window.tnStephStay, "Stay", "Tell her to stick with the show the way it is.");
    addButton(14, "Back", window.tnStephMenu, "Back", "Drop it.");
};

window.tnStephPorn = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\n<i>“X-rated networks? Sounds promising.”</i>");
    output("\n\n<i>“I know, right?”</i> " + window.tnStephT("tail", "Her tail gives an interested little twitch.", "She bounces on her heels.") + " <i>“I’d love to do stuff like that all the time! I’ve had enough of snakes and lizards and fish. It’s time for the Huntress to hunt a galaxy full of big, throbbing dicks and huge tits! Right. I’m sending this off to some dirty channels I’ve, um, heard of.”</i>");
    output("\n\nMaybe the next time you catch her show, Naughty Wyvern or somebody like them will be paying for it.");
    flags.STEPH_WORK_CHOICE = GLOBAL.STEPH_WORK_PORNSTAR;
    clearMenu();
    addButton(0, "Next", window.tnStephMenu);
};

window.tnStephNetwork = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\n<i>“Maybe you ought to try a new, safe-for-work network,”</i> you suggest. <i>“They can’t all be that abusive.”</i>");
    output("\n\nSteph sighs, " + window.tnStephT("ears", "ears drooping", "shoulders drooping") + ". <i>“Yeah, but it’s hard to find a network that’s gonna let me do what I wanna do. I don’t only wanna be a nature gal anymore. I’m really startin’ to love that mix of business and pleasure, ya know? The first couple times was pretty rough, but now... I dunno, it’s exciting!”</i>");
    output("\n\nShe is still shopping the tape. She just wants somebody who won’t cut the good parts and won’t get her killed for a rating.");
    flags.STEPH_WORK_CHOICE = GLOBAL.STEPH_WORK_NEWNETWORK;
    clearMenu();
    if (void 0 === flags.STEPH_STEELE_SPONSOR) addButton(0, "S.T. Sponsor", window.tnStephSponsor, "Steele Tech Sponsor", "Maybe Steele Tech could pay for the show she actually wants to make.");
    addButton(14, "Back", window.tnStephMenu);
};

window.tnStephSponsor = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\n<i>“Steele Tech could sponsor you,”</i> you say. <i>“Real wildlife work. You keep the teeth. They keep the lights on.”</i>");
    output("\n\nSteph blinks, then laughs so hard a button finally dies. <i>“You serious? A Steele ship payin’ for the Huntress? Mate, too right I’d take that. I’d take that yesterday. Thank you. I’m so excited!”</i>");
    output("\n\nHopefully the next time you see her broadcast, Steph Irson will be working for Steele Tech.");
    flags.STEPH_STEELE_SPONSOR = 1;
    clearMenu();
    addButton(0, "Next", window.tnStephMenu);
};

window.tnStephStay = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    output("\n\n<i>“Stay,”</i> you tell her. <i>“The show’s a mess, but it’s your mess. People tune in for you, not for a cleaner network.”</i>");
    output("\n\nShe chews on that, " + window.tnStephT("tail", "tail coiling", "arms folded") + ". <i>“You’re not wrong. I do love it, even when they’re wankers. Alright. I’ll stick it out a bit longer. Don’t let me regret it, Steele.”</i>");
    flags.STEPH_WORK_CHOICE = GLOBAL.STEPH_WORK_DISCOURAGE;
    clearMenu();
    addButton(0, "Next", window.tnStephMenu);
};

window.tnStephMutations = function () {
    clearOutput();
    author("Savin");
    var st = window.tnStephBust();
    stephHeader(st);
    if (st >= 4) {
        // Her last stage: the original talk.
        output("\n\nYou gesture at the ears, then at the cock-tipped tail trying to hide behind her calf. Out here on a station deck, she looks more like the exhibit than the host.");
        output("\n\n<i>“Occupational hazard,”</i> she chirps, cheerful about it. <i>“Naleen gave me the ears. Didn’t mean to walk into a mating ball, but that’s the show, isn’t it? Tail’s from a vine on a later shoot. Grows a bit when I’m, um, interested. Rest of it depends which planet the network threw me at.”</i> She plants her hands on her hips. <i>“I used to hate it. Now it’s just me. You get used to bein’ the thing you’re documentin’.”</i>");
    } else if (st === 3) {
        output("\n\nYou nod at the kitty ears, the silvery gray of her lips, and then, a little helplessly, at the chest straining her shirt. It’s a lot bigger than the one on her old promo posters.");
        output("\n\n<i>“Yeah, yeah, I know,”</i> she laughs, hefting it with both hands like a field specimen. <i>“Naleen gave me the ears. The goo on Tarkus left me lookin’ like I’ve been chewin’ on a spanner. And New Texas...”</i> She lets go, and the buttons groan. <i>“New Texas happened. They still leak if I’m not careful, and I’ve gone through heaps of shirts.”</i> She shrugs. <i>“Every shoot leaves somethin’ behind now. Kinda wonder what’s next, honestly.”</i>");
    } else if (st === 2) {
        output("\n\nYou nod at the kitty ears, then at her lips and eyes. Both have gone an odd, metallic gray, like polished steel.");
        output("\n\n<i>“Pretty, innit?”</i> She taps her bottom lip. <i>“That’s the goo on Tarkus. Got in everywhere, and when it finally let go, it left a bit of itself behind. The makeup girl cried.”</i> Her ears give a flick. <i>“And these are from the naleen on Mhen’ga, but ya probably saw that one. Everybody saw that one.”</i> She grins anyway. <i>“Two for two. Network reckons it’s good for ratings.”</i>");
    } else {
        output("\n\nYou nod at the pair of soft, furry cat ears poking up out of her sandy hair. They swivel toward you.");
        output("\n\n<i>“Oh, these?”</i> She reaches up and gives one a self-conscious rub. <i>“Naleen on Mhen’ga. Went lookin’ for one to film and walked straight into a whole mating ball of ‘em. Woke up with these.”</i> The ear flicks under her fingers. <i>“Still not used to ‘em, if I’m honest. I hear everything now. But the fans love ‘em, so... they stay.”</i>");
    }
    clearMenu();
    addButton(0, "Next", window.tnStephMenu);
};

window.tnStephRecruit = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    window.tnStephSay([
        "You glance down at Steph Irson, Galactic Huntress, who’s eyeing you with a mix of amusement and curiosity. A few stray strands of blonde hair frame her face. Her khaki ranger outfit seems out of place on the Merchant Deck of Tavros Station, but she looks perfectly at home.",
        "<i>“So what, ya reckon I’m just some silly huntress?”</i> Steph shoots back with a grin, trying to sound tough while the bubbly slip peeks through.",
        "<i>“I’m offering you a berth,”</i> you say. <i>“Instead of hopping the next planet alone, come aboard my ship.”</i>",
        "Steph’s eyes light up. <i>“Oh, that’d be bloody brilliant! I’m sick of those network wankers treatin’ me like some sort of wild animal in a cage. I want to break free and see what the galaxy’s really got to offer.”</i>",
        "<i>“It comes with risks.”</i>",
        "She takes a breath, " + window.tnStephT("ears", "ears forward", "chin up") + ". <i>“Like, um, somethin’ tries to eat me every other episode. Risks are basically the job. Just point me at the ship and I’m outta here.”</i>",
        "You lead her toward the lift. She follows close, " + window.tnStephT("tail", "tail curled, ", "") + "already talking about where to stow her camera kit."
    ]);
    flags.TN_STEPH_CREW = 1;
    window.tnStephInstall();
    processTime(20);
    clearMenu();
    addButton(0, "Next", mainGameMenu, "Next", "She’s with you now.");
};

window.tnStephSexMenu = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust());
    var ship = window.tnStephOnShip();
    if (ship) {
        var lines = typeof window.tnStephShipLines === "function" ? window.tnStephShipLines() : window.tnStephShipLines;
        output("\n\n" + lines[Math.floor(Math.random() * lines.length)]);
    } else {
        output("\n\nSteph jerks her thumb toward the lift. <i>“Ship’s got a bunk, yeah? Better than doin’ this in the foot traffic.”</i>");
    }
    clearMenu();
    if (pc.hasCock()) {
        addButton(0, "Blowjob", window.tnStephBlowjob, "Blowjob", ship ? "She takes you to your bunk and uses her mouth." : "She takes you back to the ship and uses her mouth.");
        addButton(1, "Doggystyle", window.tnStephDoggy, "Doggystyle", ship ? "She drags you to your bunk and gets on it." : "She takes you back to the ship and gets on the bunk.");
    } else {
        addDisabledButton(0, "Blowjob", "Blowjob", "You need a penis for this.");
        addDisabledButton(1, "Doggystyle", "Doggystyle", "You need a penis for this.");
    }
    if (!window.tnStephHas("tail")) addDisabledButton(2, "Snake & Vine", "Snake & Vine", "Steph doesn’t have a cockvine tail.");
    else if (pc.hasTailCunt && pc.hasTailCunt()) addButton(2, "Snake & Vine", window.tnStephTails, "Snake & Vine", "Let your cunt tail and her cockvine tail get acquainted.");
    else addDisabledButton(2, "Snake & Vine", "Snake & Vine", "You need a cunt tail for this.");
    try {
        if (window.tnMultiDick) window.tnMultiDick.offer(3, "Double Dick", window.tnStephDoubleDick, ship ? "She drags you to your bunk, and she wants a hands-on look at the whole set." : "She takes you back to the ship, and she wants a hands-on look at the whole set.");
    } catch (e) {}
    addButton(14, "Back", window.tnStephMenu, "Back", "Not now.");
};

/* v3.2: Double Dick. Her pussy and her ass at the same time. */
window.tnStephDoubleDick = function () {
    var MD = window.tnMultiDick;
    var d = MD.pick(400, 250), a = d.a, b = d.b, extra = MD.extraCount(d), first = !flags.TN_STEPH_DD, body = window.tnStephBody();
    var knot = false;
    try { knot = pc.hasKnot(a); } catch (e) {}
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust(), true);
    var t = [], start = window.tnStephOnShip() ? "In your quarters" : "Back aboard";
    if (first) {
        t.push(start + ", Steph Irson gets your gear open, takes one look and sits back on her heels with a long, low whistle. <i>“Well, would ya look at that. " + (MD.n() > 2 ? "A whole litter of ‘em" : "A matched pair") + ".”</i> She leans in for a closer inspection, eyes bright, like she’s found a rare species on one of her shows. <i>“Ya don’t see that every day. Not even on Mhen’ga.”</i>");
        t.push("Then she glances up at you, and the grin goes wicked. <i>“Reckon I know what you want. Both holes at once, yeah?”</i> She doesn’t wait for an answer. <i>“Good. ‘Cause so do I.”</i>");
    } else {
        t.push(start + ", Steph has your gear open before the door’s even shut, and she greets your " + (MD.n() > 2 ? "[pc.cocksLight]" : "twin cocks") + " like old mates. <i>“G’day, boys. Missed ya heaps.”</i> She’s already wriggling out of her shorts. <i>“Both again, yeah? Course both again.”</i>");
    }
    if (body === "taur") {
        t.push("She bends over the end of your bunk with her feet planted on the deck, ranger shirt shoved up, rear in the air" + window.tnStephT("tail", " and her cockvine tail swaying out of the way", "") + ". You rear up and bring your forelegs down on either side of her, and it takes some shifting before you’ve got both lined up: your " + MD.ck(a) + " to her dripping pussy, your " + MD.ck(b) + " to the tight pucker above it.");
    } else if (body === "naga") {
        t.push("She drops onto her hands and knees on your bunk, ranger shirt shoved up" + window.tnStephT("tail", " and her cockvine tail swaying out of the way", "") + ". You slide up behind her, loop a coil around her legs to hold her steady, and line up both: your " + MD.ck(a) + " to her dripping pussy, your " + MD.ck(b) + " to the tight pucker above it.");
    } else {
        t.push("She drops onto her hands and knees on your bunk, ranger shirt shoved up" + window.tnStephT("tail", " and her cockvine tail swaying out of the way", "") + ", and looks back at you over her shoulder. <i>“Well? Don’t keep a girl waitin’.”</i> You kneel behind her and line up both: your " + MD.ck(a) + " to her dripping pussy, your " + MD.ck(b) + " to the tight pucker above it.");
    }
    t.push("<i>“Go slow on the back one, mate,”</i> she breathes. <i>“Just at first.”</i>");
    t.push("You go slow. Her pussy swallows your " + MD.ckh(a) + " without a fight, but her ass takes some coaxing, a long, careful push until it finally gives and you slide into both of her at once. Steph’s whole body goes rigid. A moment later she lets out a sound that’s half laugh and half sob. <i>“Oh, bloody </i>hell<i>. Oh, that’s... that’s heaps. That’s so much.”</i>");
    if (!d.fitA || !d.fitB) t.push("It’s more than she can really take, and she takes it anyway, clawing at your sheets. <i>“Don’t you stop,”</i> she grits out. <i>“I’ve wrestled bigger things than you on camera.”</i>");
    if (extra) {
        if (window.tnStephHas("tail")) t.push("That still leaves " + MD.others(d) + ". Her cockvine tail sorts that out on its own: it coils back over her shoulder and wraps around " + MD.s(d, "your spare shaft", "as many as it can reach") + ", squeezing and slicking " + MD.s(d, "it", "them") + " with sap. <i>“Told ya it’s got a mind of its own,”</i> she pants.");
        else t.push("That still leaves " + MD.others(d) + ". Steph reaches back between her legs and wraps a hand around " + MD.s(d, "your spare shaft", "as many as she can reach") + ", stroking in time with you. <i>“Can’t have ‘em feelin’ left out,”</i> she pants.");
    }
    t.push("Then you start to move. It’s more enthusiasm than finesse, and Steph wouldn’t have it any other way. She shoves back to meet every thrust, both holes squeezing you in time, and every stroke drags a new noise out of her, each less coherent than the last." + (window.tnStephSteeleBody ? window.tnStephSteeleBody() : ""));
    t.push("<i>“Harder, mate. C’mon, harder!”</i> You give it to her harder, until the bunk frame is banging against the bulkhead and she’s screaming into your pillow.");
    if (knot) t.push("Your knot swells at the base of your " + MD.ck(a) + ", and Steph feels it catch. <i>“Oh, you’re havin’ a laugh,”</i> she gasps, and pushes back onto it anyway.");
    t.push("She cums first, with a loud, primal howl, both holes clamping down on you so hard you see stars. That’s all you can take. You bury yourself in her to the hilt and cum, flooding her pussy and her ass with [pc.cum] at the same time" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "spurts", "spurt") + " all over her back" + window.tnStephT("tail", " and her tail", "") : "") + ".");
    t.push("You collapse together in a sweaty, panting heap. Steph twists around to look at you, cheeks flushed and hair everywhere. <i>“Well,”</i> she rasps, <i>“that’s not goin’ in the highlight reel. That’s goin’ in the </i>private<i> collection.”</i> She nuzzles into your " + (body === "taur" ? "flank" : "chest") + ". <i>“Reckon I’ll be walkin’ funny till next arvo.”</i>");
    window.tnStephSay(t);
    processTime(40);
    pc.orgasm();
    IncrementFlag("TN_STEPH_DD");
    clearMenu();
    addButton(0, "Next", window.tnStephMenu, "Next", "Back to Steph.");
};

window.tnStephBlowjob = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust(), true);
    window.tnStephBodySay([
        "You lie back on your bunk while Steph Irson kicks her khaki cutoffs across the floor with a flourish, leaving her in a ranger shirt that has already lost its fight with her chest. <i>“Right,”</i> she purrs, grinning. <i>“Ready for the main event?”</i>",
        "She saunters over, hips swaying, eyes fixed below your belt. <i>“Been keen to get my hands on that all arvo,”</i> she drawls, and wraps her fingers around [pc.cock], giving it a slow squeeze.",
        "<i>“Gods, Steph,”</i> you groan, twitching in her grip. She leans down until her lips hover just over your tip. <i>“Oh, you’re gonna love this,”</i> she murmurs, and her breath sends a shiver down your spine.",
        "Then she’s kneeling between your legs, mouth wrapped around [pc.cock], sinking down until you bump the back of her throat. Her hands work the base in time with her bobbing head, and she hums around you, eyes closed, like you’re the best thing she’s tasted all week.",
        "She must feel you tense up, because she pulls off just long enough to pat your thigh. <i>“Relax, yeah? Let me show ya how it’s done.”</i> Then she takes you deeper than before, lips nearly reaching your base.",
        "<i>“Gods, Steph...”</i> You can’t finish the thought. She licks and sucks and strokes all at once, and every time you groan she looks very pleased with herself.",
        "She picks up the pace, quick and sharp, and you start climbing toward the edge, but Steph isn’t done with you yet. She pulls back an inch and flicks her tongue across your tip. <i>“Ha! Knew you’d like that.”</i>",
        "Then she dives back down and swallows you whole again. Mouth and hands move in perfect sync, and she’s relentless about it, like there’s a ratings target riding on this.",
        "<i>“C’mon,”</i> she breathes against your skin. <i>“Give it to me.”</i> You do. Climax tears through you as Steph holds you deep, throat working to swallow every drop.",
        "You’re left limp and panting while she lingers at your tip to catch the last of it. She pulls off slowly, a smug smile spreading across her face. <i>“Not bad, eh? Reckon that’s my best one yet.”</i>",
        "She reaches up and ruffles your hair. <i>“You’re a good sport, Steele. Reckon we make a pretty good team.”</i> She leans in and brushes her lips against yours in a gentle kiss.",
        "When you part for air, she sits back on her heels, still glowing. <i>“Y’know,”</i> she muses, <i>“I’m gettin’ heaps better at this blowjob business.”</i> She winks. <i>“Wanna see how good I can get?”</i>",
        "You nod, still catching your breath. <i>“Right then.”</i> She cups your face in her hands, thumbs tracing your cheekbones, and kisses you properly this time, her tongue darting in to taste you.",
        "She pulls back just enough to look you over. <i>“You’re lookin’ a bit knackered, mate.”</i> She ruffles your hair again, softer now. <i>“I’ll give ya a breather. A short one.”</i>",
        "The haze slowly clears from your head. Steph is still smiling down at you, eyes crinkled at the corners, excitement plain on her face, and you feel yourself stirring again in answer.",
        "<i>“Good,”</i> she coos, noticing. <i>“’Cause I’m only just gettin’ started.”</i>"
    ], {
        taur: {
            0: "You stay on your feet. The bunk was never built for a body like yours. Steph kicks her khaki cutoffs across the floor with a flourish, leaving her in a ranger shirt that has already lost its fight with her chest, and looks you over from forelegs to tail like a brand-new species. <i>“Right,”</i> she purrs, grinning. <i>“Ready for the main event?”</i>",
            1: "She saunters over, hips swaying, then ducks down to peer under your belly. <i>“Been keen to get my hands on that all arvo,”</i> she drawls, slipping beneath you and wrapping her fingers around [pc.cock], giving it a slow squeeze.",
            3: "Then she’s kneeling on the deck beneath your belly, mouth wrapped around [pc.cock], sinking down until you bump the back of her throat. Her hands work the base in time with her bobbing head, and she hums around you, eyes closed, like you’re the best thing she’s tasted all week. All you can see of her is " + window.tnStephT("ears", "a pair of twitching ears", "the top of her blonde head") + ".",
            4: "She must feel your flanks tense up, because she pulls off just long enough to pat your belly. <i>“Relax, yeah? Let me show ya how it’s done.”</i> Then she takes you deeper than before, lips nearly reaching your base.",
            9: "Your legs tremble under you, and you lock your knees to stay upright while she lingers at your tip to catch the last of it. She pulls off slowly, a smug smile spreading across her face. <i>“Not bad, eh? Reckon that’s my best one yet.”</i>",
            10: "She crawls out from under you and gives your flank a friendly slap. <i>“You’re a good sport, Steele. Reckon we make a pretty good team.”</i> Then she hops up onto the bunk so she can actually reach your face, and brushes her lips against yours in a gentle kiss.",
            11: "When you part for air, she sits on the edge of the bunk, still glowing. <i>“Y’know,”</i> she muses, <i>“I’m gettin’ heaps better at this blowjob business.”</i> She winks. <i>“Wanna see how good I can get?”</i>"
        },
        naga: {
            0: "You coil up on the cabin floor, since the bunk was never meant for this much tail. Steph kicks her khaki cutoffs across the floor with a flourish, leaving her in a ranger shirt that has already lost its fight with her chest. <i>“Right,”</i> she purrs, eyeing your loops of scales. <i>“Ready for the main event?”</i>",
            1: "She saunters over, hips swaying, and steps right over your outer coil without a second thought. <i>“Been keen to get my hands on that all arvo,”</i> she drawls, and wraps her fingers around [pc.cock], giving it a slow squeeze.",
            3: "Then she’s kneeling in the loops of your coils, mouth wrapped around [pc.cock], sinking down until you bump the back of her throat. Her hands work the base in time with her bobbing head, and she hums around you, eyes closed, like you’re the best thing she’s tasted all week. Your tail tightens around her without you meaning it to, and she only hums louder.",
            4: "She must feel your coils tense up, because she pulls off just long enough to pat the scales by her hip. <i>“Relax, yeah? Let me show ya how it’s done.”</i> Then she takes you deeper than before, lips nearly reaching your base.",
            9: "You’re left slumped in your own coils, panting, while she lingers at your tip to catch the last of it. She pulls off slowly, a smug smile spreading across her face. <i>“Not bad, eh? Reckon that’s my best one yet.”</i>"
        }
    });
    processTime(25);
    pc.orgasm();
    clearMenu();
    addButton(0, "Next", window.tnStephMenu, "Next", "Back to Steph.");
};

/* Steele's own body in her pussy (TN_SteeleBody_v2.9.js): prehensile cock, suula venom.
   A paragraph with a break in front, or "". Same text for biped, taur and naga (the helper handles it). */
window.tnStephSteeleBody = function () {
    try {
        if (!window.tnSteeleSex) return "";
        var t = window.tnSteeleSex.vag({ who: "Steph", npc: typeof chars !== "undefined" && chars ? chars.STEPH : null });
        return t ? "\n\n" + t : "";
    } catch (err) { return ""; }
};

window.tnStephDoggy = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust(), true);
    window.tnStephBodySay([
        "You sit back on your bunk as Steph Irson drops down beside you, wriggling out of her khaki shorts as she goes. Her blonde hair bounces with every move, and her ranger shirt is losing its fight with her chest.",
        "<i>“C’mere, you,”</i> she teases with a sly grin, and starts tugging your gear open. She leans in close, breath warm on your chest, eyes sparkling. <i>“Not bad for someone who sits in a cockpit all day.”</i>",
        "You laugh. <i>“I’m feeling pretty good myself,”</i> you reply, running a hand down her bare side.",
        "Steph shivers and arches into your touch. When your fingers find a soft spot low on her back, her voice jumps half an octave. <i>“Ooh, yeah. Right there.”</i>",
        "You press harder and she squirms, and for a moment there’s something almost primal in her eyes." + window.tnStephT("tail", " Her tail curls tight around her thigh, its tip starting to swell.", " Her toes curl against the sheets.") + "",
        "<i>“Ya look like ya could use a hand gettin’ comfy,”</i> she rumbles low in her throat, palming [pc.cock] through what’s left of your clothes. You throb against her hand.",
        "<i>“Yeah, that’d be great,”</i> you manage, trying to keep your voice steady as she works you free.",
        "Her fingers are quick and sure. Once you’re bare, she wraps a hand around the base of [pc.cock] and gives a low, husky laugh. <i>“Oh, now that’s a fine specimen.”</i>",
        "You harden in her grip, hips rocking up into her hand. <i>“Gotta say, I like the way you move,”</i> she hums, and presses a kiss to your base.",
        "Then she pulls back with a mischievous glint, turns around, and drops onto her hands and knees on the bunk. She looks back over her shoulder, rear up" + window.tnStephT("tail", ", tail swaying out of the way", "") + ". <i>“Well? Don’t keep a girl waitin’.”</i>",
        "You don’t. You kneel behind her, grab her hips, and guide [pc.cock] to her entrance. She’s already soaked, and she lets out a breathless giggle when your tip presses against her.",
        "One smooth thrust and you sink into her warm, wet depths. Steph gasps loud enough to rattle the bulkhead, her back arching like a drawn bow.",
        "<i>“Oh, bloody hell, yes!”</i> She shoves back against you hard enough to nearly knock you off balance, and then you’re both moving, finding a rhythm that’s more enthusiasm than finesse.",
        "Sweat beads on your brow as you keep up with her. Every thrust pulls a new noise out of her, each less coherent than the last" + window.tnStephT("tail", ", and her tail lashes against your side", ", and her fingers twist in your sheets") + "." + window.tnStephSteeleBody(),
        "<i>“Harder, mate. C’mon!”</i> You oblige, fingers digging into her hips, and she answers with a happy, wordless cry.",
        "Her whole body starts to tense, muscles quivering as she grinds back onto you. Then she lets out a loud, primal scream and clenches around you, shuddering through her climax.",
        "The feel of her pushes you right over the edge. You thrust into her one last time and erupt inside her, filling her with your seed.",
        "You collapse together in a sweaty, panting heap. The tension drains out of her bit by bit until she’s boneless against you.",
        "Steph twists around to look up at you, cheeks flushed. <i>“Well,”</i> she sighs happily, <i>“that’s goin’ in the highlight reel.”</i> She nuzzles into your chest.",
        "You hold her close while you both catch your breath."
    ], {
        taur: {
            0: "Steph drops onto your bunk and wriggles out of her khaki shorts as she goes, while you stand beside it; there’s no sitting on a mattress with a body like yours. Her blonde hair bounces with every move, and her ranger shirt is losing its fight with her chest.",
            1: "<i>“C’mere, you,”</i> she teases with a sly grin, kneeling up on the bunk to reach you, and starts tugging your gear open. She leans in close, breath warm on your chest, eyes sparkling. <i>“Not bad for someone who sits in a cockpit all day. Or, uh, stands in one.”</i>",
            5: "<i>“Ya look like ya could use a hand gettin’ comfy,”</i> she rumbles low in her throat, reaching down under your barrel to palm [pc.cock]. You throb against her hand.",
            8: "You harden in her grip, hooves shifting on the deck as you push into her hand. <i>“Gotta say, I like the way you move,”</i> she hums, and leans down to press a kiss to your base.",
            9: "Then she pulls back with a mischievous glint, turns around, and bends over the end of the bunk, feet planted on the deck and rear up in the air. She looks back over her shoulder" + window.tnStephT("tail", ", tail swaying out of the way", "") + ". <i>“Well? Don’t keep a girl waitin’.”</i>",
            10: "You don’t. You rear up and bring your forelegs down on the bunk on either side of her, your body blotting out the light as you settle over her. She’s tiny under you and already soaked, and she lets out a breathless giggle when [pc.cock] finds her entrance.",
            12: "<i>“Oh, bloody hell, yes!”</i> She shoves back against you hard enough that even your hind legs have to shift, and then you’re both moving, your weight driving her into the mattress in a rhythm that’s more enthusiasm than finesse.",
            14: "<i>“Harder, mate. C’mon!”</i> You oblige, bucking into her until the bunk frame creaks, and she answers with a happy, wordless cry.",
            17: "You ease back off her, legs shaking, and fold down onto the deck beside the bunk. Steph slides off the mattress after you and flops against your side, boneless.",
            18: "She twists around to look up at you, cheeks flushed. <i>“Well,”</i> she sighs happily, <i>“that’s goin’ in the highlight reel.”</i> She nuzzles into your flank."
        },
        naga: {
            0: "You coil up beside your bunk as Steph drops onto it, wriggling out of her khaki shorts as she goes. Her blonde hair bounces with every move, and her ranger shirt is losing its fight with her chest.",
            8: "You harden in her grip, your coils rippling as you push up into her hand. <i>“Gotta say, I like the way you move,”</i> she hums, and presses a kiss to your base.",
            10: "You don’t. You slide up behind her, loop a coil around her legs to hold her right where she is, grab her hips, and guide [pc.cock] to her entrance. She’s already soaked, and she lets out a breathless giggle when your tip presses against her.",
            12: "<i>“Oh, bloody hell, yes!”</i> She shoves back against you hard enough to rock you back on your coils, and then you’re both moving, finding a rhythm that’s more enthusiasm than finesse.",
            14: "<i>“Harder, mate. C’mon!”</i> You oblige, coils squeezing her thighs as you thrust, and she answers with a happy, wordless cry.",
            17: "You sink down together into a heap of scales and sweaty skin. Your coils settle loosely around her, and the tension drains out of her bit by bit until she’s boneless in them."
        }
    });
    processTime(30);
    pc.orgasm();
    clearMenu();
    addButton(0, "Next", window.tnStephMenu, "Next", "Back to Steph.");
};

window.tnStephTails = function () {
    clearOutput();
    author("Savin");
    stephHeader(window.tnStephBust(), true);
    window.tnStephBodySay([
        "Back aboard, Steph barely makes it through your cabin door before she stops dead. Her eyes fix on your [pc.tailCunt], which has slipped out from behind you and is weaving through the air, lips glistening.",
        "<i>“Hang on. Is that a cunt snake?”</i> She drops into a crouch for a closer look, ears straight up. <i>“Oh, that’s a beauty. Ya don’t see a healthy one that size off Mhen’ga. Look at the sheen on it!”</i> For a second she isn’t a horny ranger at all; she’s the Galactic Huntress, narrating to a camera that isn’t there.",
        "Behind her, something else has noticed too. Her cockvine tail rises over her shoulder like a curious eel, its swollen tip turning toward your tail. A bead of sap wells at the slit.",
        "<i>“Oh, no ya don’t,”</i> Steph scolds it, then breaks into a giggle as it strains forward anyway. <i>“Sorry. It’s got a mind of its own. Bit of a one-track mind, honestly.”</i>",
        "Your [pc.tailCunt] answers before you do. It curls toward her, lips parting, and the two tails circle each other in the middle of the cabin, slow and wary, like a pair of courting critters on one of her old shows.",
        "Steph stares, enthralled. <i>“Oh, this is <b>so</b> goin’ in the special,”</i> she breathes. <i>“A wild cunt snake and a cockvine, meetin’ in their natural habitat.”</i> She glances at you and lowers her voice to her best documentary hush. <i>“The male approaches with caution...”</i>",
        "The male does not approach with caution. Her vine lunges, and the head of it slams into your [pc.tailCunt] in one hungry thrust. You both yelp at once: you at the sudden fullness rippling all the way up into your hips, Steph at the hot, wet grip clamping around the most sensitive thing she owns.",
        "<i>“Oh, fuck,”</i> she gasps, knees buckling. She grabs your shoulder to stay upright. <i>“Oh, that’s... that’s not fair, that’s so tight...”</i>",
        "You drag her down onto the bunk with you, and neither of you bothers with anything else. There’s no need; the tails are doing the work. Her vine pumps in long, rolling strokes, and your [pc.tailCunt] milks back at it, wringing every inch with muscles you didn’t know you could flex this way.",
        "Steph ends up sprawled across your chest, face flushed, hips twitching in time with her tail. <i>“Can ya feel that?”</i> she pants. <i>“When it squeezes? Gods. It’s like gettin’ sucked off by a whole ecosystem.”</i>",
        "You can feel all of it. Every pulse of her vine echoes up your tail and down your spine, and the deeper it pushes, the more your tail clutches at it. The two of them knot together between you, coiling around each other so tight you can’t tell where hers ends and yours begins.",
        "<i>“Don’t stop, don’t you dare stop,”</i> Steph whimpers, though it’s hard to say which of you or which tail she means. Her vine swells, the ridges along it fattening inside you.",
        "It goes first. Her tail locks up mid-thrust, and a hot flood of sap pumps into your [pc.tailCunt], so much that it squelches out around the seam. Steph throws her head back and howls, her own climax hitting her a heartbeat behind her tail’s.",
        "Your tail drinks it down greedily, clenching to keep every drop, and that’s what tips you over. Pleasure rolls back up its length and crashes through you, leaving you shaking under her on the bunk.",
        "For a long while, the only sound is the two of you panting. The tails don’t untangle. They stay wrapped around each other, the vine twitching every so often, your [pc.tailCunt] giving a lazy, contented squeeze in answer.",
        "<i>“Well,”</i> Steph mumbles into your chest. <i>“Pretty sure that’s what scientists call a symbiotic relationship.”</i> She lifts her head, grinning and dazed. <i>“Reckon they wanna do that again sometime. Reckon I do too.”</i>",
        "Your tail gives her vine one more squeeze, as if to agree."
    ], {
        taur: {
            8: "You fold your legs and sink down onto the cabin floor, pulling her with you, and neither of you bothers with anything else. There’s no need; the tails are doing the work. Her vine pumps in long, rolling strokes, and your [pc.tailCunt] milks back at it, wringing every inch with muscles you didn’t know you could flex this way.",
            9: "Steph ends up sprawled against your side, arms wrapped around your waist and face flushed, hips twitching in time with her tail. <i>“Can ya feel that?”</i> she pants. <i>“When it squeezes? Gods. It’s like gettin’ sucked off by a whole ecosystem.”</i>",
            13: "Your tail drinks it down greedily, clenching to keep every drop, and that’s what tips you over. Pleasure rolls up its length and crashes through your whole long body, every leg twitching beneath you.",
            15: "<i>“Well,”</i> Steph mumbles into your side. <i>“Pretty sure that’s what scientists call a symbiotic relationship.”</i> She lifts her head, grinning and dazed. <i>“Reckon they wanna do that again sometime. Reckon I do too.”</i>"
        },
        naga: {
            8: "You sink down into your coils and pull her in with you, and neither of you bothers with anything else. There’s no need; the tails are doing the work. Her vine pumps in long, rolling strokes, and your [pc.tailCunt] milks back at it, wringing every inch with muscles you didn’t know you could flex this way.",
            9: "Steph ends up sprawled across your coils, face flushed, hips twitching in time with her tail. <i>“Can ya feel that?”</i> she pants. <i>“When it squeezes? Gods. It’s like gettin’ sucked off by a whole ecosystem.”</i> She pats the scales under her. <i>“And I’m lyin’ on the rest of ya. This is the best seat in the house.”</i>",
            13: "Your tail drinks it down greedily, clenching to keep every drop, and that’s what tips you over. Pleasure rolls back up its length and crashes through you, your coils tightening around her until you’re both shaking."
        }
    });
    processTime(35);
    pc.orgasm();
    clearMenu();
    addButton(0, "Next", window.tnStephMenu, "Next", "Back to Steph.");
};

window.tnStephInstall = function () {
    if (typeof chars === "undefined" || typeof flags === "undefined") return;
    if (flags.TN_STEPH_CREW !== 1) return;
    if (chars.STEPH && typeof chars.STEPH.isCrew === "function") return;
    var no = function () { return false; };
    chars.STEPH = {
        a: "Steph",
        short: "Steph",
        nameDisplay: function () { return "Steph Irson"; },
        getClassName: function () { return "StephIrson"; },
        isCrew: function () { return flags.TN_STEPH_CREW === 1; },
        isRecruited: function () { return flags.TN_STEPH_CREW === 1; },
        freeRent: false,
        processTime: function () {},
        hasPerk: no,
        hasVagina: function () { return true; },
        isPregnant: no,
        hasWombPregnancy: no,
        fertility: function () { return 0; },
        crewBlurb: function (slot) {
            if (!this.isCrew()) return "";
            addButton(slot, "Steph", function () {
                clearOutput();
                author("Savin");
                stephHeader(window.tnStephBust());
                output("\n\nSteph has claimed a corner of the ship for her kit. She looks up from a half-packed camera and grins. <i>“There ya are. Ship’s not a bad hide, Steele.”</i>");
                window.tnStephMenu();
            }, "Steph Irson", "The Galactic Huntress is aboard.");
            return "\n\nSteph Irson is aboard, taking up a crew slot and most of a bench with her gear.";
        }
    };
};

(function tnStephBoot() {
    if (typeof flags === "undefined" || typeof addButton !== "function") {
        setTimeout(tnStephBoot, 400);
        return;
    }
    window.tnStephInstall();
    if (!window.tnStephWatch) window.tnStephWatch = setInterval(window.tnStephInstall, 1000);
})();
