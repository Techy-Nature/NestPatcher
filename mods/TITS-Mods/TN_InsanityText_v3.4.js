/* TN Insanity text for Trials in Tainted Space (Modv3.4). The words for TN_Insanity_v3.4.js:
   onset notes, flashbacks, the Dark PTSD Brain's voice, crew lines, Mitch's sessions, headmate lines,
   lost time and the bad end. Data only: TN_Insanity reads window.tnInsanityText when it needs a line.
   Inner voices are written as plain text with **bold emphasis**; TN_Insanity wraps them in the
   |=* ... *=| markup and the speaker's colour. Game tags like [pc.name] work in every line.
   {name} is a headmate's name, {who} an enemy or a place, {n} a number. */
(function () {
    "use strict";
    window.tnInsanityText = {
        version: "3.4",

        /* ---------- Thresholds (shown once per climb, on the next screen) ---------- */
        onset: {
            50: "You catch yourself standing still in the middle of a step, heart hammering, and you can’t say why. Something from the last few weeks has lodged under your ribs. A smell, a sound, the angle of a shadow, and you’re <i>back there</i> for a second before you’re here again.\n\nIt passes. It leaves your hands shaking.",
            70: "Getting up this morning took more out of you than it should have. Everything feels heavy, like the gravity got turned up a notch and nobody told you. Somewhere at the back of your head, a voice that sounds an awful lot like yours has started keeping a running commentary.\n\nIt isn’t kind.",
            85: "There are gaps now. Small ones. You finish a conversation and can’t quite remember starting it. You look down at your hands and for a moment they feel like somebody else’s. Your Codex shows you walked three rooms you don’t remember walking.\n\nYou tell yourself you’re just tired.",
            95: "You are so tired. Not the kind of tired sleep fixes. The kind where you’re watching your life from a step behind your own eyes, and the step keeps getting longer."
        },

        /* ---------- Flashbacks (PTSD, 50+) ---------- */
        flash: {
            intro: [
                "It hits without warning.",
                "One second you’re fine. The next, you aren’t here any more.",
                "A sound behind you, ordinary, harmless, and your body decides it isn’t.",
                "Your vision narrows to a tunnel and the floor tips out from under you."
            ],
            loss: [
                "You’re on the ground again, {who} standing over you. You can feel the grit under your palms, smell the sweat, hear your own breath coming in ragged little pulls. You know it’s over. Your body doesn’t.",
                "Hands on you. {who}. You told yourself it didn’t matter, that you’d walk it off. Your skin remembers every place you were touched.",
                "{who} is laughing. You can’t get your arms to work. You can’t get your arms to work. You can’t—"
            ],
            phoenix: [
                "The <i>Phoenix</i>’s deck shudders under your feet. Smoke, alarms, Saendra’s voice cutting out mid-word. Then the dark comes down and you wake up somewhere else, with nothing you can do to change how it went.",
                "You can still hear the pirates’ boots on the <i>Phoenix</i>’s deck. You can still see the last thing you saw before everything went black."
            ],
            ziltraps: [
                "Rows of pods. Faces slack inside them, pale, used up, the machines humming patiently while they drain them. The <i>Oxonium</i>’s crew, kept alive just enough to keep giving.",
                "The pods breathe. The people in them don’t really. You remember thinking <i>that could have been me</i>, and your stomach turns over all over again."
            ],
            zilFreed: [
                "You pulled him out. You did. And he looked at you like you were the one hurting him, and ran straight back into that pod like it was home."
            ],
            azraCaptive: [
                "The captive’s eyes. Glassy, eager, wrong. Whoever was in there before has been worn down to a groove, and all that’s left wants one thing. You remember the venom smell in the air, sweet and cloying."
            ],
            hoodOrnament: [
                "Cables bite into your wrists. The wind on Tarkus whips past your bare skin while the LG-BT clanks along, and somewhere behind the glass two gabilani are laughing and fiddling with the controls. A camera drone hovers in your face. <i>What a splendid hood ornament.</i>",
                "The gag in your mouth. The machines that wouldn’t stop. Hours of it, eighteen feet off the ground, while a cheerful little voice over the loudspeaker talked about how you’d make them the talk of Arbetz.",
                "The winch whirring as it lowers you down. Your gear thrown out of a hatch around you like trash. You sat against that rock for a long time afterwards, and part of you is still sitting there."
            ],
            noconPreg: [
                "Your hand goes to your belly before you can stop it. You didn’t choose this. You didn’t choose any of it."
            ],
            tarkus: [
                "The sky over Tarkus splitting open. The light. The silence afterwards, where a planet used to be."
            ],
            myrNuke: [
                "The flash over Myrellion’s surface, and the long, low rumble that came after. All those people under it."
            ],
            out: [
                "When you come back to yourself, you’re braced against the nearest wall, breathing hard, cold sweat down your back. A few minutes are gone.",
                "Slowly, the room comes back. The floor is solid. You’re here, not there. Your hands won’t stop shaking for a while.",
                "You surface gasping. Nobody is hurting you. Nobody is hurting you right now."
            ],
            grounded: [
                "You find five things you can see, four you can touch, three you can hear. By the time you get to two, the floor is solid again. Mitch’s voice in your head, calm and patient: <i>You’re here. That was then.</i>",
                "Box breathing. In for four, hold for four, out for four, hold for four. You trace the square on your thigh with one finger until the room stops tilting.",
                "In for five. Hold for five. Out for seven, slow, slow. Again. The memory loosens its grip one finger at a time."
            ],
            combat: [
                "For a heartbeat your enemy isn’t your enemy, it’s {who}, and your body locks up like it did then.",
                "Your vision swims. You’re fighting two fights at once, the one in front of you and the one you lost to {who}."
            ]
        },

        /* ---------- The Dark PTSD Brain (70+) ---------- */
        dark: {
            common: [
                "You’ll **never** get your inheritance. So why bother trying?",
                "Be honest. You haven’t been successful. You’ve been **lucky**. Incredibly, **damnably** lucky. Emphasis on the **damnable**.",
                "Dad built an empire. You can barely get out of bed.",
                "Every probe you find is just another reminder of how far behind you are.",
                "Your cousin isn’t even trying and they’re still winning."
            ],
            hard: [
                "You’re a **terrible** person. You know it. Everyone who’s met you knows it.",
                "Look at the way you treat people. That doesn’t change. **You** don’t change. Not easily. Maybe not ever.",
                "All those people you stepped on to get here. Think any of them would piss on you if you were on fire?"
            ],
            soft: [
                "People are **counting** on you. And all you really care about is the money.",
                "You keep telling yourself you’re doing this for them. You’re doing it for the inheritance. Admit it.",
                "Why the **fuck** should anyone care about you, when you don’t care about them?"
            ],
            saendraSaved: [
                "Saendra’s arm. Remember? You were **right there** and you couldn’t save it.",
                "She still smiles at you, Saendra. With half her arm gone because you were **too slow**."
            ],
            saendraLost: [
                "Saendra trusted you. Where is she now? **Gone.** And you let it happen.",
                "You lost the <i>Phoenix</i>. You lost **her**. Some hero."
            ],
            rapes: [
                "How many times now? **{n}**. You’ve been held down **{n}** times and you’re still pretending you’re fine.",
                "{n} times. That’s not bad luck any more. That’s a pattern. That’s **you**."
            ],
            came: [
                "And you came, didn’t you? **{n}** of those times. Don’t lie. Part of you **liked** it.",
                "You orgasmed for them. **{n}** times. What does that make you?"
            ],
            brothel: "Honestly? You’d make a better indentured slut at a brothel than a CEO.",
            brothelReply: {
                mischievous: "Your mouth quirks into a smile despite yourself. <i>“Why not both?”</i>",
                kind: "<i>“There’s no shame in either job,”</i> you mutter. <i>“Both make money. Your point?”</i>",
                hard: "You grit your teeth so hard your jaw aches. <i>“Shut. Up.”</i>"
            },
            aloud: [
                "You realise you’ve been answering out loud.",
                "You’ve said that last part out loud, haven’t you.",
                "Your lips were moving. You’re pretty sure your lips were moving."
            ]
        },

        publicLooks: [
            "A couple of passers-by give you a wide berth and a long look.",
            "Someone nearby nudges their companion and nods your way. You’re talking to yourself again.",
            "Conversation at the next table stops for a moment while they look you over."
        ],

        /* ---------- Steele's answer when a crewmate asks if they're okay ---------- */
        steeleAnswer: {
            kind: [
                "You don’t have the energy to pretend. <i>“No,”</i> you admit. <i>“I’m not okay. Not really.”</i>",
                "<i>“Honestly? Not great,”</i> you say, and your voice cracks a little on it."
            ],
            mischievous: [
                "<i>“Nothing, it’s nothing. No big deal.”</i> You put on a big smile.",
                "You flash a grin that doesn’t reach your eyes. <i>“Me? Never better. Just running lines for my one-Steele show.”</i>"
            ],
            hard: [
                "<i>“Nope.”</i> No explanation. Just a hard look. <i>“And I don’t intend on explaining.”</i>",
                "<i>“No.”</i> You hold the look until they glance away. <i>“Drop it.”</i>"
            ]
        },

        /* ---------- Crew who notice (Crew Party roster) ----------
           [question, reaction if Kind, reaction if Mischievous, reaction if Hard] */
        crew: {
            ANNO: ["Anno’s ears swivel toward you. <i>“Boss? You were muttering at the bulkhead. You okay?”</i>",
                "Anno’s ears go flat and she steps in for a hug without asking. <i>“Okay. Then we take it slow today. I’ve got you.”</i>",
                "Anno doesn’t buy it for a second, but she lets it go. <i>“Uh huh. My door’s open if ‘nothing’ wants to talk.”</i>",
                "Anno raises her hands and backs off, but she keeps glancing at you for the rest of the hour."],
            DANE: ["All four of Dane’s arms fold. <i>“You’re talking to somebody who isn’t here. Who?”</i>",
                "Dane grunts, then claps one big hand on your shoulder and leaves it there a moment. <i>“Then don’t walk alone today.”</i>",
                "Dane snorts. <i>“Sure. Nothing.”</i> He doesn’t move away, though. He stays at your back.",
                "Dane meets the look evenly, shrugs, and lets it be. He stays close anyway."],
            FERUZE: ["Feruze bares a row of teeth in something that isn’t quite a grin. <i>“Who’re you arguing with, Captain? Point me at ’em.”</i>",
                "Her grin fades. <i>“...Yeah. I get that.”</i> She bumps her shoulder into yours and doesn’t say anything else.",
                "<i>“Liar,”</i> Feruze says, almost fondly. <i>“But fine. Your head, your rules.”</i>",
                "Feruze holds up both hands. <i>“Alright, alright. Sheesh.”</i>"],
            OVERQUEEN: ["<i>“Are you okay, [pc.name]? You ssseem a little off today.”</i>",
                "The Overqueen’s coils draw in closer, a slow, protective curl. <i>“Then we will be gentle with you today,”</i> she says quietly.",
                "The Overqueen’s mien is worried, but she nods and lets the smile stand.",
                "The Overqueen’s mien is worried, but she nods."],
            PENNY: ["Penny’s ears perk up, then droop. <i>“Hey. That sounded like a rough conversation. Who were you talking to?”</i>",
                "Penny takes your hand and squeezes. <i>“Thank you for telling me. That’s a big deal, okay? We’ll figure it out.”</i>",
                "Penny gives you a long, cop-trained look. <i>“Okay. But I’m writing ‘nothing’ down in my notes.”</i>",
                "Penny bites her lip and nods. <i>“Okay. I’m here if that changes.”</i>"],
            TIKA: ["Tika’s sensors flick over you. <i>“Elevated heart rate and you are vocalising to no one. Do you require care?”</i>",
                "<i>“Thank you for reporting your condition honestly,”</i> Tika says, gentler than usual. <i>“Rest is prescribed. I will remind you.”</i>",
                "<i>“Your vitals disagree with ‘nothing’,”</i> Tika notes. <i>“I will keep monitoring.”</i>",
                "<i>“Understood,”</i> Tika says. Her optics stay on you a moment longer than they need to."],
            ZEROPLUS: ["Zero Plus tilts its head. <i>“You are speaking to an unregistered party. Shall I run a diagnostic?”</i>",
                "<i>“Acknowledged,”</i> Zero Plus says. <i>“I will lower my expectations of you today. That is meant kindly.”</i>",
                "<i>“Your facial expression and statement do not match,”</i> Zero Plus observes. <i>“Logging it.”</i>",
                "<i>“Query withdrawn,”</i> Zero Plus says, and turns back to its work."],
            SYRI: ["Syri leans on the bulkhead. <i>“Dude. You’re having a whole argument with yourself. Who’s winning?”</i>",
                "Syri drops the smirk. <i>“...Yeah, okay. C’mon. Couch, junk food, something dumb on the screen. No talking unless you want to.”</i>",
                "<i>“Uh huh,”</i> Syri says. <i>“Nothing. That’s why you look like hell.”</i> She leaves it there.",
                "Syri rolls her eyes but lets it go. Mostly."],
            SHEKKA: ["Shekka’s ears flutter. <i>“You okay, boss? You were talking to the wall, and the wall wasn’t talking back. I checked.”</i>",
                "Shekka hugs your middle, tight. <i>“Okay. Then I’m fixing you tea. That’s a thing that fixes people, right? Right.”</i>",
                "<i>“Mmhm,”</i> Shekka says, not convinced. <i>“If ‘nothing’ needs a wrench, I have a lot of wrenches.”</i>",
                "Shekka’s ears droop, but she nods and scurries off."],
            PAIGE: ["Paige turns her head toward the sound of your voice. <i>“[pc.name]? You sound far away. Are you alright?”</i>",
                "Paige finds your hand by feel and holds it. <i>“Breathe with me a second. In... and out. Good.”</i>",
                "Paige smiles faintly. <i>“I can hear that smile, you know. I can also hear what’s under it.”</i>",
                "Paige nods slowly. <i>“Okay. I won’t push.”</i>"],
            PAULETTE: ["Paulette frowns. <i>“You alright? You look like you’ve seen a ghost.”</i>",
                "Paulette squeezes your arm. <i>“Then sit down a minute. The galaxy can wait.”</i>",
                "Paulette doesn’t look convinced, but she lets you have it.",
                "Paulette shrugs and leaves you be."],
            EITAN: ["Eitan watches you with a soldier’s eyes. <i>“You’re rattled. Talk to me.”</i>",
                "Eitan nods, like that’s an answer he respects. <i>“Then we stand down for a bit. That’s an order from your second.”</i>",
                "Eitan’s mouth thins. <i>“Seen that smile on a lot of soldiers. Never on one who was fine.”</i>",
                "Eitan holds the look, then nods once. <i>“Understood.”</i>"],
            KIRO: ["Kiro slings an arm over your shoulders. <i>“Hey, gorgeous. Who’re you whispering sweet nothings to, and should I be jealous?”</i>",
                "Kiro’s grin softens into something real. <i>“Okay. C’mere.”</i> She doesn’t let go for a while.",
                "<i>“Liar,”</i> Kiro says cheerfully, and squeezes you anyway.",
                "Kiro lets go and holds up her hands. <i>“Message received, Captain.”</i>"],
            AMBER: ["Amber stops what she’s doing. <i>“Hey. You okay? You were talking to yourself.”</i>",
                "Amber pulls you into a solid, steady hug. <i>“Okay. That’s okay.”</i>",
                "Amber narrows her eyes, then lets it slide. <i>“Sure.”</i>",
                "Amber nods and steps back."],
            SLYV: ["Your slyveren tilts her head, tongue flicking. <i>“Mistress... master... you are talking to the air. Is something wrong?”</i>",
                "She coils close and rests her head against you, quiet and warm.",
                "She doesn’t argue, but she stays close for the rest of the hour.",
                "She lowers her eyes and goes still."],
            OLYMPIA: ["Olympia looks up from her work. <i>“[pc.name]? You seem distressed. Can I help?”</i>",
                "<i>“Thank you for saying so,”</i> Olympia says. <i>“Sit. I’ll make something warm.”</i>",
                "Olympia hums, clearly unconvinced, but lets it go.",
                "Olympia nods and returns to her work, glancing at you now and then."],
            SAM: ["Sam gives you a look. <i>“You good, Captain? You’re talking to yourself.”</i>",
                "Sam nods slowly. <i>“Okay. Take a breather. I’ve got the next bit.”</i>",
                "<i>“Sure,”</i> Sam says, dry as dust. <i>“Nothing.”</i>",
                "Sam shrugs. <i>“Your call.”</i>"],
            WULFE: ["Wulfe’s old eyes are kind. <i>“You’re carrying something heavy, lad... lass... friend. Care to set it down a minute?”</i>",
                "Wulfe nods slowly. <i>“Then that’s where we start. Saying it. Come sit with an old man.”</i>",
                "Wulfe chuckles softly. <i>“I’ve worn that smile myself. It gets heavy too.”</i>",
                "Wulfe inclines his head. <i>“As you like. The offer stands.”</i>"],
            GIANNA: ["Gianna’s voice is soft. <i>“[pc.name], you’re speaking to someone I can’t see. Are you alright?”</i>",
                "Gianna wraps you in a careful hug. <i>“I’m here. I’m not going anywhere.”</i>",
                "Gianna smiles sadly. <i>“If you say so. I’ll be here when it isn’t nothing.”</i>",
                "Gianna nods and gives you space."],
            KASE: ["Kase fidgets. <i>“Um. Captain? Are you... okay? You were talking and nobody was there.”</i>",
                "Kase hesitates, then sits beside you. <i>“I, um. I’m not good at this. But I can stay.”</i>",
                "Kase nods quickly, clearly not convinced but not brave enough to say so.",
                "Kase flinches a little and nods. <i>“S-sorry.”</i>"],
            VARMINTPET: ["Your varmint stops chewing on whatever it was chewing on and stares at you, head cocked.",
                "It trundles over and flops across your feet, a warm, heavy weight that isn’t going anywhere.",
                "It chirps, unconvinced, and leans against your leg.",
                "It huffs and goes back to chewing, one eye still on you."],
            RAMIS: ["Ramis looms over you, which is a lot of looming. <i>“Oi. You’re talking to nobody. Who do I punch?”</i>",
                "Ramis scoops you into a crushing hug. <i>“Right. No punching then. Just this.”</i>",
                "<i>“Nothing, my arse,”</i> Ramis says, and ruffles your hair anyway.",
                "Ramis shrugs her massive shoulders. <i>“Suit yourself.”</i>"],
            AZRA: ["Azra regards you with scientific concern. <i>“You’re vocalising to no one. Have you been sleeping?”</i>",
                "Azra’s expression softens. <i>“Thank you for being honest. I’d like you to rest. That isn’t a suggestion.”</i>",
                "<i>“That is not what ‘nothing’ looks like,”</i> Azra says. <i>“But I won’t pry. Yet.”</i>",
                "Azra purses her lips and lets it go, for now."],
            STEPH: ["Steph lowers her camera. <i>“Crikey, mate. You were having a right old natter with nobody. You alright?”</i>",
                "Steph puts the camera down entirely. <i>“Off the record, then. Come here.”</i>",
                "<i>“That’s the worst ‘nothing’ I’ve ever seen,”</i> Steph says, <i>“and I’ve seen a lot of nothing.”</i>",
                "Steph raises her hands. <i>“Fair enough. Not filming.”</i>"]
        },
        crewGeneric: ["{crew} glances your way. <i>“Hey. You okay?”</i>",
            "{crew} gives you a gentle nod. <i>“Okay. I’m around.”</i>",
            "{crew} doesn’t look convinced, but lets it go.",
            "{crew} backs off."],

        /* ---------- Lost time: what the crew saw ----------
           [line when the headmate gave a name, line when they didn't] */
        did: {
            ANNO: ["<i>“You were... different,”</i> Anno says carefully. <i>“You told me to call you {name}. You wouldn’t answer to anything else. You were nice about it! Just... not you.”</i>",
                "<i>“You kept saying you didn’t have a name yet,”</i> Anno says carefully. <i>“That you were still figuring that out. You were nice about it! Just... not you.”</i>"],
            DANE: ["<i>“Said your name was {name},”</i> Dane rumbles. <i>“Walked different. Talked different. I kept an eye on you.”</i>",
                "<i>“Didn’t give a name,”</i> Dane rumbles. <i>“Said you didn’t have one. Walked different. I kept an eye on you.”</i>"],
            FERUZE: ["<i>“Oh, you mean {name}?”</i> Feruze says. <i>“Yeah. That’s who was flying this thing. Kinda liked ’em, honestly.”</i>",
                "<i>“Whoever was driving didn’t have a name,”</i> Feruze says. <i>“Said so, too. Weird few days.”</i>"],
            OVERQUEEN: ["<i>“You called yourssself {name},”</i> the Overqueen says slowly. <i>“I did not argue. It sssseemed important to you.”</i>",
                "<i>“You sssaid you had no name,”</i> the Overqueen says slowly. <i>“That you were waiting for one.”</i>"],
            PENNY: ["<i>“You introduced yourself to me,”</i> Penny says. <i>“Like we’d never met. {name}. You shook my hand.”</i>",
                "<i>“You said you didn’t have a name yet,”</i> Penny says. <i>“Like you were new. You shook my hand.”</i>"],
            TIKA: ["<i>“For {n} days you identified as {name},”</i> Tika reports. <i>“Your vitals were stable. Your posture was not your own.”</i>",
                "<i>“For {n} days you declined to give a name,”</i> Tika reports. <i>“Your vitals were stable. Your posture was not your own.”</i>"],
            ZEROPLUS: ["<i>“Log entry: captain answered to ‘{name}’ for {n} days,”</i> Zero Plus says. <i>“Behaviour within tolerances.”</i>",
                "<i>“Log entry: captain answered to no name for {n} days,”</i> Zero Plus says. <i>“Behaviour within tolerances.”</i>"],
            SYRI: ["<i>“Dude, you were {name},”</i> Syri says. <i>“Full on. Beat me at a game you suck at, too.”</i>",
                "<i>“You were somebody,”</i> Syri says. <i>“Didn’t give a name. Beat me at a game you suck at, though.”</i>"],
            SHEKKA: ["<i>“You said your name was {name}!”</i> Shekka says. <i>“I thought it was a bit. It wasn’t a bit, was it.”</i>",
                "<i>“You said you didn’t have a name yet,”</i> Shekka says. <i>“I thought it was a bit. It wasn’t a bit, was it.”</i>"],
            PAIGE: ["<i>“Your voice was different,”</i> Paige says. <i>“You told me your name was {name}. I believed you.”</i>",
                "<i>“Your voice was different,”</i> Paige says. <i>“You said you didn’t have a name. I believed you.”</i>"]
        },
        didGeneric: ["{crew} hesitates. <i>“You were going by another name. {name}. For {n} days.”</i>",
            "{crew} hesitates. <i>“You said you didn’t have a name. For {n} days, you weren’t really you.”</i>"],

        /* ---------- Headmates ---------- */
        formation: "It starts behind your eyes, a pressure like a storm front. Then it splits.\n\nThe headache is enormous, a white-hot bomb of it, and it doesn’t pass. Every step is excruciating. Light is too bright. Sound is too loud. You get the dizzy, lurching sense that something inside your head is being rearranged and you aren’t allowed to watch.\n\nYou won’t be going anywhere fast for the next few hours. Sleeping it off somewhere safe would be smart.",
        headacheStep: [
            "Every step jolts straight up your spine and detonates behind your eyes.",
            "You have to stop and lean on something until the throbbing eases enough to see.",
            "The headache pulses in time with your heartbeat. Slowly, slowly."
        ],
        reveal: "Your Codex chimes. There’s an app on it you don’t remember installing: <b>Plurapack</b>. Inside is one entry, a coloured badge, and a short note in a hand that isn’t quite yours:\n\n<i>hi. we should talk. -{name}</i>\n\nYou sit with that for a long time.",
        roles: {
            "Protector": { blurb: "Steps in when there’s danger, real or not, and gets everyone out alive.",
                talk: ["You’re safe. I’ve got the front if it comes to that.", "Nobody touches us again. **Nobody.**", "I watch the doors. You rest."],
                cocon: ["Eyes up. Exits on the left.", "Don’t let them get behind you.", "I’m here. I’m right here."] },
            "Coping Manager": { blurb: "Heals the others and reminds you to use what you’ve learned.",
                talk: ["Have you eaten today? Actually eaten?", "Remember the square. In for four.", "We’re doing better than you think."],
                cocon: ["Breathe. Count it out with me.", "Five things you can see. Go.", "You’re here. This is now."] },
            "Happiness-Holder": { blurb: "Holds the joy so it doesn’t get lost.",
                talk: ["Did you see the stars on the way in? I saw them.", "That was **fun**, wasn’t it?", "I kept the good bits. All of them."],
                cocon: ["Oh, this is nice.", "**Yes.** More of this, please.", "See? Good things still happen."] },
            "Fear-Holder": { blurb: "Holds the fear, so the rest of you can move.",
                talk: ["I don’t like it here.", "Can we go somewhere with fewer doors?", "I’m holding it. It’s okay. I’m holding it."],
                cocon: ["Something’s wrong. Something’s wrong.", "Too many people.", "I want to go back to the ship."] },
            "Anger-Holder": { blurb: "Holds the anger, all of it.",
                talk: ["They don’t get to do that to us.", "I’m **so** angry. Someone has to be.", "Let me be mad so you don’t have to."],
                cocon: ["**Again?** Seriously?", "We don’t forgive that one.", "Hit back."] },
            "Void-Holder": { blurb: "Holds the numbness, the static where feelings were.",
                talk: ["...", "It’s quiet in here. I like the quiet.", "Nothing hurts if nothing’s there."],
                cocon: ["...", "Static.", "Doesn’t matter. Nothing does. It’s fine."] },
            "Depression-Holder": { blurb: "Holds the sadness so it doesn’t drown everyone.",
                talk: ["I’m tired. I’m always tired.", "It’s okay to cry. I do it for us sometimes.", "Some days are just heavy."],
                cocon: ["Stay in bed. Just a little longer.", "I know. I know.", "It’s heavy today."] },
            "Sexuanaut": { blurb: "Comes forward for sex, any kind, and has opinions.",
                talk: ["Not gonna lie, I’ve been keeping score.", "Your heart does this thing right before you come. I like it.", "We deserve to feel **good** sometimes."],
                cocon: ["Oh, **hello.**", "Mm. Seven out of ten. Work on your rhythm.", "That one went straight to the heart. And lower."] },
            "Avenger": { blurb: "Wants to do all the avenging. Not always the healthy way.",
                talk: ["I remember every one of them.", "One day we go back. One day.", "I keep a list."],
                cocon: ["That’s **them.** That’s one of them.", "Make them pay.", "We owe this one."] },
            "Dissonaut": { blurb: "Comes out when you’re dissociating or in a flashback, to share the weight.",
                talk: ["I was there with you. You weren’t alone in it.", "When it gets far away, I go with you.", "We share it. That’s my job."],
                cocon: ["I’m here. We’re floating, but I’m here.", "Hold on to me.", "Half of it’s mine now. Give it here."] }
        },
        anyoneThere: {
            silence: ["Nothing. Just the hum of the ship and your own heartbeat.", "No answer. Maybe no one’s near the front right now.", "You wait. The quiet waits with you."],
            reply: ["Yeah. I’m here.", "Hey. You called?", "Still here. Always am."]
        },
        nameNone: "There’s a long pause. Then, almost shy: ",
        nameNoneVoice: "I don’t have one yet. Would you... pick one? Or help me pick?",
        nameHave: "I’m {name}. Nice to finally meet you properly.",
        nameChosen: "{name}. Yeah. Yeah, that’s me. Thank you.",
        nameCallOut: "You know what to listen for this time: the shift in the quiet, the sense of someone standing just behind your eyes. You call them out gently, and they answer. ",
        nameCallOutVoice: "I’m here. I think I have a name already. Or we can choose one together, if you’d rather.",
        nameOwn: "It’s {name}. I’ve been {name} since I got here. Thanks for asking instead of guessing.",
        nameWait: "Okay. We can wait. I’m not going anywhere.",
        funIntro: "What do you like to do for fun?",
        roleIntro: "What do you do for us? In here, I mean.",
        triggerIntro: "What brings you closer to the front?",
        triggerSleep: "Sleep. When you sleep on the ship, sometimes one of us takes the front.",
        triggerFood: "Food. {it}. It pulls me right up.",
        triggerClothing: "Clothes. When we’re wearing anything {it}, I come closer.",
        triggerPlace: "{it}. Something about it gets me every time.",
        triggerPerson: "{it}. When they’re with us, I’m closer.",
        triggerDone: "That’s all of mine. Thanks for asking. Really.",
        fun: ["Stargazing from the viewport.", "Taking things apart and putting them back together.", "Cooking, even if nobody eats it.", "Reading trashy romance on the Codex.", "Drawing. Little sketches in the margins of your notes.", "Long showers. Really long ones.", "Music, loud.", "Watching other people’s plants grow.", "Gambling. Small stakes. Promise.", "Running until everything else goes quiet.", "Petting anything fluffy that’ll let us.", "Arguing with the ship’s VI for fun."],
        cocon: "Something shifts at the edge of your awareness. You’re still you, still at the front, but {name} is close enough to feel.",

        /* ---------- Protector in a fight ---------- */
        protectorFull: "The fear spikes so high it whites out. When the world comes back, you’re still in the fight, but you aren’t the one fighting. Someone else has your hands, and you can only watch.",
        protectorWatch: "Your body moves before you decide to move it. Someone steadier than you is right there at the front with you, and your hands follow them, not you.",
        protectorWho: "It’s {name}.",
        protectorCoping: "Breathe. You know this one. In for four.",
        protectorCopingOk: "You breathe. The panic loosens enough that you stay in your own skin.",
        protectorDistract: "Don’t look at it. Don’t look at it. Look at me. Someone else is taking this one.",
        protectorTip: "{name} is fronting. You can watch, but you can’t choose this.",
        afterFight: "The fight’s over. You can feel {name} still holding the front, alert, ready to move.",
        takeBack: "You reach for the controls, so to speak, and {name} lets you have them.",
        takeBackVoice: "Okay. Your turn. I’m right here.",
        takeBackEnd: "Your hands are yours again. They’re shaking, but they’re yours.",
        letSafe: "You let go. {name} gets you out of there, steady, quick, not looking back. The next thing you’re fully aware of is {where}, the door shut, the air quiet.",
        loseFight: "Even {name} couldn’t hold this one.",

        /* ---------- Paralysis (70+) ---------- */
        paraStart: "You wake up and you can’t move.\n\nYour eyes are open. You can see the ceiling. You can hear everything. But your body won’t answer, not a finger, not a toe, and the panic comes up like a tide. Sweat soaks into the sheets under you.",
        paraNoSkills: "It goes on and on. You lie there, trapped and sweating bullets, for what feels like forever. The clock says an hour.\n\nWhen you can finally move, you roll onto your side and curl up for a while before you can face standing.",
        paraBreath: "You do what Mitch taught you. In for five. Hold for five. Out for seven. Again. You can’t move your body, but you can move your breath, and you hold on to that for ten whole minutes.",
        paraVisual: "You go somewhere else in your head. Your happy place, the one you built with Mitch: every detail, every colour, the way the air smells there. Ten more minutes pass.",
        paraTryFail: "You try. Nothing. Your body is a locked door. Okay. Okay. Back to the breathing.",
        paraTryShake: "It gives. You lurch upright and your body protests with violent shaking, every muscle twitching at once. You nearly fall over, but you manage to catch yourself on the wall.\n\nYou lean on it for a minute or two, breathing. Then, five minutes later, you try again, and the shaking has stopped. You can move on with your day.",
        paraFree: "At thirty minutes, it lets go for sure. You can move. You sit up slowly, wipe the sweat off your face, and keep breathing until your hands are steady.",
        bedHeavy: "Getting out of bed takes everything you have. You lie there for a long minute, staring at nothing, before you make yourself sit up.",

        /* ---------- Lost time (95+) ---------- */
        lostWake: "You wake up.\n\nThe light is wrong. The air is wrong. You look at the Codex and it says {n} days have passed since you lay down, and you have no memory of any of them. None. It’s like someone cut them out with scissors.",
        lostMoved: "Through the viewport, the dock outside isn’t where you went to sleep. You’re at <b>{where}</b>.",
        lostStay: "At least the view outside is the same. You didn’t go anywhere. Or you did, and came back.",
        lostAsk: "You could ask the crew what happened.",
        lostNoCrew: "There’s nobody aboard to ask.",
        lostRequested: "Whoever fronted went where you asked them to.",

        /* ---------- Mitch’s sessions (Canadia Station) ---------- */
        mitch: {
            tip: "Talk through what’s happened with Mitch and learn real coping skills.",
            busy: "Mitch gives you a gentle smile over [mitch.hisHer] mug. <i>“We’ve done good work today. Let it settle. Come back tomorrow and we’ll pick it up.”</i>",
            menu: "Mitch sets the mug down and gives you [mitch.hisHer] full attention, tails curling around the chair. <i>“So. What would be most useful today?”</i>",
            intake: "You don’t mean to say much. You end up saying a lot.\n\nMitch doesn’t interrupt. [mitch.HeShe] listens to all of it: the losses, the things that were done to you, the way your body still flinches at sounds. When you finally run out of words, [mitch.heShe] nods slowly.\n\n<i>“Thank you for trusting me with that,”</i> Mitch says. <i>“What you’re describing has a name. Trauma responses. Flashbacks, the jumpiness, the heaviness, the voice that tears you down. None of it means you’re broken or weak. It means your mind and body went through things no one should, and they’re still trying to protect you, even when there’s nothing left to protect you from.”</i>\n\n[mitch.HeShe] leans forward. <i>“We’re going to work on giving you tools. Not to erase it. To make it livable. Deal?”</i>",
            breath: "<i>“Let’s start with your breath, because it’s the one thing you always have with you,”</i> Mitch says. <i>“Box breathing first. In for four. Hold for four. Out for four. Hold for four. Trace a square on your leg if it helps.”</i>\n\nYou do a few rounds. It feels silly, until it doesn’t.\n\n<i>“And one more for when it’s bad. In for five, hold for five, out for seven. The long exhale tells your nervous system you’re not running from anything. Practise them when you’re calm, so they’re there when you’re not.”</i>",
            ground: "<i>“Flashbacks pull you into then,”</i> Mitch says. <i>“Grounding pulls you back to now.”</i> [mitch.HeShe] walks you through it: five things you can see, four you can touch, three you can hear, two you can smell, one you can taste. Then a short, simple meditation, just noticing your breath, letting thoughts pass like ships across a viewport without chasing them.\n\n<i>“You’ll drift. Everyone drifts. The practice is coming back, not never leaving.”</i>",
            visual: "<i>“Close your eyes. I want you to build a place,”</i> Mitch says softly. <i>“Somewhere you feel safe. It can be real or made up. What does the light look like? What’s under your feet? What can you hear?”</i>\n\nYou build it, slowly, one detail at a time, and Mitch helps you fill it in. By the end you can almost smell the air there.\n\n<i>“That’s yours now. No one can take you out of it. When you can’t move, when it’s too much, you go there.”</i>",
            cbt: "Mitch pulls up a simple chart on [mitch.hisHer] Codex. <i>“That voice. The one that says you’re only lucky, that nobody should care about you. Let’s look at what it says like evidence in a case.”</i>\n\nYou write the thoughts down. Then, for each one, what actually supports it, and what doesn’t. <i>“‘I’ve only been lucky.’ Okay. You found probes your father hid across the galaxy. You fought your way out of how many fights? Is luck the whole story, or just the part the voice likes to tell?”</i>\n\nIt doesn’t make the voice stop. But for the first time in a while, you get to argue back.",
            dbt: "<i>“We’ve tried a lot, and some of it’s helped, but it’s still very loud for you,”</i> Mitch says gently. <i>“So let’s add something with a bit more structure. Dialectical behaviour therapy. It’s about holding two true things at once: you’re doing the best you can, <b>and</b> you can learn to do things differently.”</i>\n\n[mitch.HeShe] teaches you distress tolerance first. The TIPP skills: cold water on your face to reset your body, intense movement to burn off the adrenaline, paced breathing, paired muscle relaxation. Then radical acceptance: not liking what happened, not excusing it, just stopping the fight with the fact that it did.\n\n<i>“It’s a lot,”</i> Mitch admits. <i>“We’ll go slow.”</i>",
            dbtLocked: "<i>“There’s one more approach I keep in my back pocket,”</i> Mitch says. <i>“But I want to give the others a fair try first.”</i>",
            plural: "You tell Mitch about the lost days. The app. The note.\n\nMitch doesn’t look shocked. [mitch.HeShe] looks thoughtful. <i>“What you’re describing sounds like dissociation that went a long way to protect you. Some people, when things are too much for one person to carry, end up as more than one. Parts, headmates, alters, whatever words fit. They formed to carry what you couldn’t, and they’re part of you.”</i>\n\n<i>“The goal isn’t to get rid of anyone,”</i> [mitch.heShe] says firmly. <i>“It’s communication. Cooperation. Getting everyone in there to trust each other enough that nobody has to lose days. Your Plurapack app’s a good start. Leave each other notes. Ask what they need. Treat them like crew.”</i>",
            check: [
                "You talk through the week. The good bits, the bad bits. Mitch listens, asks good questions, and helps you notice the progress you keep skipping over.",
                "Mitch has you run through your breathing and grounding while [mitch.heShe] watches, and gives you a nod of quiet approval when your shoulders finally drop.",
                "You spend most of the session just venting. Mitch lets you. Sometimes that’s the work."
            ],
            after: "You leave Mitch’s office lighter than you came in."
        },

        /* ---------- Small bits ---------- */
        food: "Real food. For a minute, the world is just the taste of it, and that helps more than you expected.",
        foodSmall: "Eating again settles you a little.",
        sleepCare: "Wrapped up warm after, sated and held, you sleep long and deep. In the morning your head is a little quieter.",
        maternity: "Weeks in the nursery, with Briget fussing over you, meals arriving on time and nobody needing anything from you. You weren’t left alone to stew in your own thoughts. It shows. Your head feels clearer than it has in a long time.",

        /* ---------- Bad end ---------- */
        badEnd: [
            "The eleventh time, there isn’t enough of you left at the front to notice it happening.\n\nYou talk to yourself all day now, or to people only you can see. You lash out at shadows. A flashback can take an afternoon. {initiator} finds you curled in a corner swinging at nothing, and that’s the day the decision gets made for you.\n\nThey take you to a mental health centre. It’s gentle there, and quiet, and the medication helps. It really does.",
            "The medication can’t be mailed across the galaxy. That’s just how it is. Which means, even after you walk out of that place steadier than you went in, you can’t go back out into the black.\n\nSo you stay home. {crewLeave}{lovers}",
            "Your cousin takes over Steele Tech.\n\nThey do a terrible job of it. Within a year, Uncle Max steps in and takes over completely. You watch it happen on the news, one headline at a time. Corners cut. Safety budgets slashed. Profits up, up, up.",
            "Then the newsbreak: <b>300 workers dead and 50 injured in a Steele Tech mining accident.</b>\n\nYour headmates panic with you, all of them at once, a roar inside your skull. They aren’t enthused with this whole ‘resting’ thing, and they never were. Only the mind-healers among them are quietly glad not to have to do all the healing themselves any more, since the meds are doing it for them.\n\nPopping an anti-anxiety pill is the best you can do. {box}",
            "Eventually you have to move back home to Terra. The Tavros nursery, the last place that ever felt like childhood, is being repurposed as a Steele Tech office for Max and your cousin’s empire.\n\nYou pack your things. You don’t look back at the station as the shuttle pulls away.\n\nYou can’t."
        ],
        badEndBox: "And then box breathing, the way Mitch taught you, until your hands stop shaking. In for four. Hold for four. Out for four. Hold for four.",
        badEndNoBox: "You don’t have anything else. You just sit with it until it passes.",
        badEndCrew: "Your crew can’t follow you down here. One by one, they peel off for their own places, promising to write. Some of them do. ",
        badEndNoCrew: "There’s no crew to leave. ",
        badEndLovers: "The ones who shared your bed stay. They care for you, tend to you, make sure the meds get taken, every day, without complaint."
    };
})();
