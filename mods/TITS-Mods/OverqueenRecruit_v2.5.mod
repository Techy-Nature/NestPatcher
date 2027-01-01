Name: Overqueen Recruit
Author: Kitty
Description: Split Mel’Ysolte’s farewell, let you recruit her to the ship, talk with her, sleep with her and breed her there.
# v2.1 (2026-10-25): every sex ending (both Mouth scenes and both Body scenes) now offers Continue + Recruit, so taurs (who only get the Mouth scenes without the gates mod) can recruit her too.
# v2.6 (2026-11-28): Talk menu in her cabin (clan, crews, FIRST-14, why she stays, the crew), ship-mode openings and endings for all four sex scenes, typo and double-space fixes.
# v2.7 (2026-11-28): Sleep With (the ship bed's own partner slot, with night and morning scenes) and Breed Her (a clutch of 1 to 3 eggs, two weeks to lay, to the Tavros nursery, listed in the Pregnancy mod).
# v3.2 (2026-12-04): Double Dick in her cabin (slot 8), both of your cocks in her slit at once, for a Steele with two or more (needs TN_MultiDick_v3.2.js). Not a breeding, so no clutch. Written by Neston.
# Crew flag, Crew button, and slot count are real. Ship sex is not: it replays the FIRST-14 victory scenes by putting a temporary, unsaved Overqueen in enemy so loadInCunt and the other combat calls have someone to use. She is not a crew creature like Anno. YSOLTE_ON_SHIP only swaps a few station lines while a scene runs.

Replace [content_first14.js]:
\n\n\t<i>“I will ensure that you have safe passage to your vessel, savior [pc.name],”</i> she says clearly, donning her gear. <i>“It is my wish that we meet again, on a better foot... so to speak.”</i>\n\n\tShe’d see you struggling not to laugh, but she’s already gone, vanished into the guts of the station. Rested and extremely satisfied, you pocket the [silly|macguffin you need|ship component], excitement running through you. [rival.name] can’t have gotten far.\n\n\t(<b>Key Item Gained:</b> Plasma Conduit)\n\t"])),e,e)),processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,output("\n\n"),O.V.genericVictory()
With:
[flags.YSOLTE_ON_SHIP|\n\n\tAfterward she draws you up into her coils on the bunk and lets the ship’s hum fill the quiet. <i>“Rest, sssavior. The stars will keep for an hour.”</i>\n\n\tYou doze against her warm scales until she nudges you with her snout, a gentle reminder that a captain has a ship to run. She doesn’t let go until you promise to come back.|]"])),e,e)),clearMenu(),1===flags.YSOLTE_CREWMEMBER?addButton(0,"Continue",(function(){flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,1!==flags.YSOLTE_ON_SHIP&&(processTime(20),pc.hasKeyItem("Plasma Conduit")||pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.MET_YSOLTE=1,O.V.genericVictory()),window.tnYsolteCabin()}),"Continue","Back to Mel’Ysolte."):addButton(0,"Continue",(function(){t(!0),output(textify((0,x.Z)(["\n\n\t<i>“I will ensure that you have safe passage to your vessel, savior [pc.name],”</i> she says clearly, donning her gear. <i>“It is my wish that we meet again, on a better foot... so to speak.”</i>\n\n\tShe’d see you struggling not to laugh, but she’s already gone, vanished into the guts of the station. Rested and extremely satisfied, you pocket the [silly|macguffin you need|ship component], excitement running through you. [rival.name] can’t have gotten far.\n\t"]))),processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_RECRUIT_ASK=GetGameTimestamp()+15,output("\n\n"),O.V.genericVictory()}),"Continue","She promises you safe passage, then leaves."),(typeof window.tnYsolteEnabled!=="function"||window.tnYsolteEnabled())&&1!==flags.YSOLTE_CREWMEMBER&&addButton(1,"Recruit",(function(){t(!0),output(textify((0,x.Z)(["\n\n\tYou catch her wrist before the gear goes on. <i>“Come with me. There is room on my ship, and I don’t want this to be a goodbye.”</i>\n\n\tMel’Ysolte goes still. The hood lifts a fraction. <i>“Savior [pc.name]. You would berth an Overqueen?”</i>\n\n\t<i>“I would.”</i>\n\n\tHer smile is slow and very pleased. <i>“Then I will not vanish into the station. I will walk you to your vessel, and I will stay. Safe passage is simpler when I am the one beside you.”</i>\n\n\tShe dresses without letting go of your hand. You pocket the [silly|macguffin you need|ship component], excitement running through you. [rival.name] can’t have gotten far, and the Overqueen is no longer a meeting you have to hope for.\n\n\t(<b>Mel’Ysolte will be aboard your ship.</b>)\n\t"]))),processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_CREWMEMBER=1,output("\n\n"),O.V.genericVictory()}),"Recruit","Ask Mel’Ysolte to come aboard your ship.")

Replace [content_first14.js]:
window.n24bonusFunc=function(){return void 0!==flags.YSOLTE_DEFEATED_YA||void 0!==flags.YSOLTE_DEFEATED_TIME?
With:
window.n24bonusFunc=function(){if((typeof window.tnYsolteEnabled!=="function"||window.tnYsolteEnabled())&&1!==flags.YSOLTE_CREWMEMBER&&(void 0!==flags.YSOLTE_RECRUIT_ASK?GetGameTimestamp()>=flags.YSOLTE_RECRUIT_ASK:1===flags.YSOLTE_SAVED)&&(void 0!==flags.YSOLTE_DEFEATED_YA||void 0!==flags.YSOLTE_DEFEATED_TIME))return clearOutput(),author("William"),output(textify((0,x.Z)(["\n\tMel’Ysolte is coiled among the spare parts, gear on, hood low, as if the station never quite took her back. She looks up the moment you step into the maintenance storage.\n\n\t<i>“Savior [pc.name].”</i> Her tongue flicks, amused. <i>“A quarter of an hour, and you are in my room again. The offer stands. Come aboard your ship with me. I would rather travel at your side than wait in these guts for a better meeting.”</i>\n\t"]))),clearMenu(),addButton(0,"Recruit",window.tnYsolteRecruitHere,"Recruit","Take the Overqueen to your ship."),addButton(1,"Not Now",mainGameMenu,"Not Now","Leave her here. She will ask again."),!0;return void 0!==flags.YSOLTE_DEFEATED_YA||void 0!==flags.YSOLTE_DEFEATED_TIME?

Replace [main.js]:
for(var u in i)i[u].processTime(e,t,a,n);
With:
for(var u in i)i[u].processTime&&i[u].processTime(e,t,a,n);

# v2.7: the ship bed. When she's your bed partner ("YSOLTE"), her night scene runs first, then the game's own sleep.
Replace [main.js]:
case"EITAN":if(eitan.isCrew())return void window.eidanSleepRouter();break;
With:
case"YSOLTE":if(window.tnYsolteSleep&&window.tnYsolteSleep())return;break;case"EITAN":if(eitan.isCrew())return void window.eidanSleepRouter();break;

# v2.7: her morning wake-up, the same way the game queues Paulette's.
Replace [main.js]:
flags.PAULETTE_SLEEPWITH_DOMORNING&&(@@n@@=[window.pauletteWake]),
With:
flags.YSOLTE_SLEEPWITH_DOMORNING&&window.tnYsolteWake&&(@@n@@=[window.tnYsolteWake]),flags.PAULETTE_SLEEPWITH_DOMORNING&&(@@n@@=[window.pauletteWake]),

Replace [content_first14.js]:
window.bossGrab=function(){var e=new $.c;function t(){var t=arguments.length>0&&void 0!==arguments[0]&&arguments[0];clearOutput(),clearMenu(),author("William"),e.showAll(t)}
With:
window.bossGrab=function(tnInit){var e=new $.c;function tnAfter(pt){clearMenu(),addButton(0,"Continue",(function(){t(!0),output(textify((0,x.Z)(["\n\n\tShe promises you safe passage and is gone into the guts of the station before you can say more. You pocket the [silly|macguffin you need|ship component]. [rival.name] can’t have gotten far.\n\t"]))),processTime(pt),pc.hasKeyItem("Plasma Conduit")||pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_RECRUIT_ASK=GetGameTimestamp()+15,output("\n\n"),O.V.genericVictory()}),"Continue","She promises you safe passage, then leaves."),(typeof window.tnYsolteEnabled!=="function"||window.tnYsolteEnabled())&&1!==flags.YSOLTE_CREWMEMBER&&addButton(1,"Recruit",(function(){t(!0),output(textify((0,x.Z)(["\n\n\tBefore she can slip away, you catch her hand. <i>“Come with me. There is room on my ship, and I don’t want this to be a goodbye.”</i>\n\n\tMel’Ysolte goes still, then smiles, slow and very pleased. <i>“Savior [pc.name]. Then I will not vanish into the station. I will walk you to your vessel, and I will stay.”</i>\n\n\tYou pocket the [silly|macguffin you need|ship component]. [rival.name] can’t have gotten far, and the Overqueen is no longer a meeting you have to hope for.\n\n\t(<b>Mel’Ysolte will be aboard your ship.</b>)\n\t"]))),processTime(pt),pc.hasKeyItem("Plasma Conduit")||pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_CREWMEMBER=1,flags.YSOLTE_RECRUIT_ASK=0,output("\n\n"),O.V.genericVictory()}),"Recruit","Ask Mel’Ysolte to come aboard your ship."),window.tnModMenuActive===true&&window.tnDebugLog&&window.tnDebugLog("[Overqueen] after-scene menu shown")}window.tnNewYsolte=function(){return new $.c};function t(){var t=arguments.length>0&&void 0!==arguments[0]&&arguments[0];clearOutput(),clearMenu(),author("William"),(window.tnYsolteActive||e).showAll(t)}if(tnInit){flags.YSOLTE_SHIP_INIT=1;tnVictory();flags.YSOLTE_SHIP_INIT=0;return;}flags.YSOLTE_ON_SHIP=0;

Replace [content_first14.js]:
,O.V.victoryScene((function(){t(),output(textify(M||
With:
;function tnVictory(){if(1===flags.YSOLTE_SHIP_INIT){tnIntervene();return;}t(),output(textify(M||

Replace [content_first14.js]:
for the goose is good for the gander.")})),O.V.lossScene((function(){enemy.hasS
With:
for the goose is good for the gander.")}O.V.victoryScene(tnVictory),O.V.lossScene((function(){enemy.hasS

Replace [content_first14.js]:
"])),e)),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,O.V.genericVictory()
With:
"])),e)),1===flags.YSOLTE_ON_SHIP?(flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,clearMenu(),addButton(0,"Back",window.tnYsolteCabin,"Back","Back to her cabin on the ship.")):tnAfter(0)

Replace [content_first14.js]:
pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,processTime(5),O.V.genericVictory()
With:
1===flags.YSOLTE_ON_SHIP?(flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,clearMenu(),addButton(0,"Back",window.tnYsolteCabin,"Back","Back to her cabin on the ship.")):tnAfter(5)

Replace [content_first14.js]:
processTime(15),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,O.V.genericVictory()
With:
1===flags.YSOLTE_ON_SHIP?(flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,clearMenu(),addButton(0,"Back",window.tnYsolteCabin,"Back","Back to her cabin on the ship.")):tnAfter(15)

Replace [content_first14.js]:
processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_RECRUIT_ASK=GetGameTimestamp()+15,output("\n\n"),O.V.genericVictory()
With:
1===flags.YSOLTE_ON_SHIP?(flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,clearMenu(),addButton(0,"Back",window.tnYsolteCabin,"Back","Back to her cabin on the ship.")):(processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_RECRUIT_ASK=GetGameTimestamp()+15,output("\n\n"),O.V.genericVictory())

Replace [content_first14.js]:
processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_CREWMEMBER=1,output("\n\n"),O.V.genericVictory()
With:
1===flags.YSOLTE_ON_SHIP?(flags.YSOLTE_SEXED=(flags.YSOLTE_SEXED||0)+1,clearMenu(),addButton(0,"Back",window.tnYsolteCabin,"Back","Back to her cabin on the ship.")):(processTime(20),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.YSOLTE_SEXED=1,flags.MET_YSOLTE=1,flags.YSOLTE_CREWMEMBER=1,output("\n\n"),O.V.genericVictory())

Replace [content_first14.js]:
addButton(0,"Intervene!",(function(){function e(e){t(!0),output(textify(q||
With:
addButton(0,"Intervene!",tnIntervene,"Intervene!","She may be an enemy, but not even she deserves electrocution.");function tnIntervene(){if(1===flags.YSOLTE_SHIP_INIT){window.tnYsolteMouthCock=e;window.tnYsolteMouthCunt=o;window.tnYsolteBodyCock=n;window.tnYsolteBodyCunt=a;return;}function e(e){t(!0),output(textify(q||

Replace [content_first14.js]:
}),"Intervene!","She may be an enemy, but not even she deserves electrocution."),addButton(1,"Stand Aside"
With:
}addButton(1,"Stand Aside"

# v2.6 (2026-11-28): ship-mode text. On the ship she no longer trades names like a stranger or says goodbye like the station farewell, and the Body(Cock) scene gets its ending back. Typos fixed in both modes. Station text is unchanged otherwise.

# Mouth(Cock): no name swap on the ship
Replace [content_first14.js]:
<i>“[pc.nmh\n\t\t|I think we can come to an arrangement. What’s your name?\n\t\t|You have no idea. So what do they call you? Besides ‘Mistress’, I’m sure.\n\t\t|We’ll see about that. First, your name. Let’s start off right.\n\t]”</i>\n\t\n\t<i>“Mel’Ysolte,”</i> the overqueen says softly. <i>“Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters here, to either of us.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“[pc.nmh\n\t\t|Missed me, Your Majesty?\n\t\t|You know exactly what I came in here for.\n\t\t|Go on, then. Show me why they call you Overqueen.\n\t]”</i>\n\t\n\t<i>“My sssavior,”</i> the overqueen says softly. <i>“Out there I am Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters in here, to either of us.”</i>|<i>“[pc.nmh\n\t\t|I think we can come to an arrangement. What’s your name?\n\t\t|You have no idea. So what do they call you? Besides ‘Mistress’, I’m sure.\n\t\t|We’ll see about that. First, your name. Let’s start off right.\n\t]”</i>\n\t\n\t<i>“Mel’Ysolte,”</i> the overqueen says softly. <i>“Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters here, to either of us.”</i>]

# Mouth(Cock): drop the fight line on the ship, one space
Replace [content_first14.js]:
In the moment you feel like a real Casanova. Sure: moments ago she was trying to clobber you into submission, but look what a little understanding can do for a relationship. Lust surges
With:
In the moment you feel like a real Casanova. [flags.YSOLTE_ON_SHIP||Sure: moments ago she was trying to clobber you into submission, but look what a little understanding can do for a relationship. ]Lust surges

# Mouth(Cock): she already knows your name
Replace [content_first14.js]:
Gestures of affection. <i>“And you? Sssavior...”</i>\n\t\n\tThe little bit of cheek in her self-assured tones makes you smile. Well, they’ve always told you never to keep a lady waiting, and to make your first introductions powerful.
With:
[flags.YSOLTE_ON_SHIP|Gestures of affection. <i>“Well? Show me, sssavior...”</i>\n\t\n\tThe little bit of cheek in her self-assured tones makes you smile. You’ve never been one to keep a lady waiting, least of all a queen who has made a nest of your ship.|Gestures of affection. <i>“And you? Sssavior...”</i>\n\t\n\tThe little bit of cheek in her self-assured tones makes you smile. Well, they’ve always told you never to keep a lady waiting, and to make your first introductions powerful.]

# Mouth(Cock): answer on the ship
Replace [content_first14.js]:
<i>“[pc.name],”</i> you answer. <i>“You could say this place technically belongs to me, but that doesn’t matter right now.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“All yours, Your Majesty,”</i> you answer.|<i>“[pc.name],”</i> you answer. <i>“You could say this place technically belongs to me, but that doesn’t matter right now.”</i>]

# Mouth(Cock): no name echo on the ship
Replace [content_first14.js]:
<i>“Ssssteele? Mmm... [pc.name] Steele,”</i> she murmurs, slathering your bare meat in velvety strokes. <i>“A powerful name for a savior. And a strong taste.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“Mmm... my [pc.name],”</i> she murmurs, slathering your bare meat in velvety strokes. <i>“I never tire of this taste.”</i>|<i>“Ssssteele? Mmm... [pc.name] Steele,”</i> she murmurs, slathering your bare meat in velvety strokes. <i>“A powerful name for a savior. And a strong taste.”</i>]

# Mouth(Cock): typo
Replace [content_first14.js]:
With grit teeth and white-knuckled
With:
With gritted teeth and white-knuckled

# Mouth(Cock): champion line off on the ship, one space
Replace [content_first14.js]:
wayward sisters. And, perhaps, you can think of this as preparation for the future. It doesn’t do well for a champion to be so easily defeated.
With:
wayward sisters.[flags.YSOLTE_ON_SHIP|| And, perhaps, you can think of this as preparation for the future. It doesn’t do well for a champion to be so easily defeated.]

# Mouth(Cock): typo, ship line
Replace [content_first14.js]:
the best thing you’ve done all since landing on this miserable station... and feeding her desperate thirst might just be better than repairing the ship.
With:
the best thing you’ve done [flags.YSOLTE_ON_SHIP|since she came aboard your ship... and feeding her desperate thirst might just beat anything else on today’s list|since landing on this miserable station... and feeding her desperate thirst might just be better than repairing the ship].

# Mouth(Cock): typo
Replace [content_first14.js]:
On the snakely approximate to her knees
With:
On the snakely equivalent of her knees

# Mouth(Cock): typo
Replace [content_first14.js]:
bulbous magnitude of it to the point glows
With:
bulbous magnitude of it to the point it glows

# Mouth(Cock): not a first meeting on the ship
Replace [content_first14.js]:
You’ve just met, and this is crazy, but you think she loves your dick.
With:
[flags.YSOLTE_ON_SHIP|You’ve done this enough times by now to know|You’ve just met, and this is crazy, but you think] she loves your dick.

# Mouth(Cock): typo
Replace [content_first14.js]:
As she availts herself
With:
As she avails herself

# Mouth(Cock): ship line
Replace [content_first14.js]:
the frustrations you’ve bottled up since coming here.
With:
the frustrations you’ve bottled up since [flags.YSOLTE_ON_SHIP|your last visit to her bunk|coming here].

# Mouth(Cock): ship line
Replace [content_first14.js]:
was <b>worth</b> getting waylaid for.
With:
was <b>worth</b> [flags.YSOLTE_ON_SHIP|making room for on your ship|getting waylaid for].

# Mouth(Cock): ship line
Replace [content_first14.js]:
Preferably in an altogether more private, incensing environment than some dingy closet.
With:
Preferably [flags.YSOLTE_ON_SHIP|right here in her cabin, as often as you will let her|in an altogether more private, incensing environment than some dingy closet].

# Mouth(Cock): ship ending, no Key Item line
Replace [content_first14.js]:
<i>“We have an understanding, [pc.name]... you will be able to return to your vessel, untouched. Perhaps we will meet again... and we may pick up where we leave off.”</i>\n\n\tMaybe. The Overqueen departs like a cloth drifting in the wind, the wonder and satisfaction of being awarded such a perfect blowjob still shimmering in your body.\n\n\t(<b>Key Item Gained:</b> Plasma Conduit)\n\t
With:
[flags.YSOLTE_ON_SHIP|<i>“We have an understanding, [pc.name]. You need not go anywhere... lie still, and we may pick up where we leave off.”</i>\n\n\tYou don’t argue. The Overqueen stays coiled against you on the bunk, her hood resting against you, the wonder of that blowjob still shimmering in your body.|<i>“We have an understanding, [pc.name]... you will be able to return to your vessel, untouched. Perhaps we will meet again... and we may pick up where we leave off.”</i>\n\n\tMaybe. The Overqueen departs like a cloth drifting in the wind, the wonder and satisfaction of being awarded such a perfect blowjob still shimmering in your body.]\n\t

# Mouth(Cunt): no name swap on the ship
Replace [content_first14.js]:
[pc.nmh\n\t\t|<i>“Best way to start a friendship is a simple greeting. What’s your name?”</i> you ask coyly.\n\t\t|<i>“Oh we can be plenty more, but I’ll need your name first...”</i> you reply, grinning.\n\t\t|<i>“Yeah, you can be a lot more to me. Tell me your name first,”</i> you answer simply.\n\t]\n\t\n\t<i>“Mel’Ysolte,”</i> the overqueen says softly. <i>“Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters here, to either of us.”</i>
With:
[flags.YSOLTE_ON_SHIP|[pc.nmh\n\t\t|<i>“I was hoping you’d be in the mood,”</i> you say coyly.\n\t\t|<i>“Your tongue is the best thing on this ship, you know that?”</i> you say, grinning.\n\t\t|<i>“Your Majesty. I came for that tongue,”</i> you say simply.\n\t]\n\t\n\t<i>“Then you shall have it,”</i> the overqueen says softly. <i>“Out there I am Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters in here, to either of us.”</i>|[pc.nmh\n\t\t|<i>“Best way to start a friendship is a simple greeting. What’s your name?”</i> you ask coyly.\n\t\t|<i>“Oh we can be plenty more, but I’ll need your name first...”</i> you reply, grinning.\n\t\t|<i>“Yeah, you can be a lot more to me. Tell me your name first,”</i> you answer simply.\n\t]\n\t\n\t<i>“Mel’Ysolte,”</i> the overqueen says softly. <i>“Overqueen Mel’Ysolte of the Mellifla Clan... but none of that matters here, to either of us.”</i>]

# Mouth(Cunt): she already knows your name
Replace [content_first14.js]:
faint signals of affection. <i>“And what is your name, sssavior?”</i>\n\t\n\tHearing that title tickles you a bit.
With:
[flags.YSOLTE_ON_SHIP|faint signals of affection. <i>“Well, sssavior? Show your queen what you want.”</i>\n\t\n\tHearing her call you that still tickles you a bit.|faint signals of affection. <i>“And what is your name, sssavior?”</i>\n\t\n\tHearing that title tickles you a bit.]

# Mouth(Cunt): answer on the ship
Replace [content_first14.js]:
<i>“[pc.name]. Technically, this station belongs to me, but that’s not important right now.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“This, Your Majesty. Right here.”</i>|<i>“[pc.name]. Technically, this station belongs to me, but that’s not important right now.”</i>]

# Mouth(Cunt): no name echo on the ship
Replace [content_first14.js]:
<i>“Sssteele, then...? [pc.name] Steele, the name of my savior.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“Mmm... my [pc.name]. My savior.”</i>|<i>“Sssteele, then...? [pc.name] Steele, the name of my savior.”</i>]

# Mouth(Cunt): ship line
Replace [content_first14.js]:
I might miss this taste, this heat!
With:
I [flags.YSOLTE_ON_SHIP|will never tire of|might miss] this taste, this heat!

# Mouth(Cunt): comma, ship line
Replace [content_first14.js]:
Ysolte employs a number of gryvain and that is the likeliest explanation
With:
Ysolte [flags.YSOLTE_ON_SHIP|has worked beside a great many gryvain|employs a number of gryvain], and that is the likeliest explanation

# Mouth(Cunt): ship line
Replace [content_first14.js]:
Maybe this detour isn’t so bad after all. In the grand scheme of things it sets you back, but you have
With:
[flags.YSOLTE_ON_SHIP|Having a queen aboard has its perks. You have|Maybe this detour isn’t so bad after all. In the grand scheme of things it sets you back, but you have]

# Mouth(Cunt): ship ending, no Key Item line
Replace [content_first14.js]:
<i>“I will ensure that you may reach your ship unharmed. I will remember this meeting. Perhaps, one day, we may have the opportunity to work together, instead of skulk and fight against one another.”</i>\n\n\tYou wouldn’t mind that; Overqueen Mel’Ysolte slithers from the room, disappearing into the guts of her territory once again. For all intents and purposes, that felt like a one-night stand... but you kind of hope you meet her again. That tongue was wild!\n\n\t(<b>Key Item Gained:</b> Plasma Conduit)\n\n\t
With:
[flags.YSOLTE_ON_SHIP|<i>“Stay a while. Your ship can spare its captain for an hour, and your queen is comfortable.”</i>\n\n\tYou don’t mind that at all. Overqueen Mel’Ysolte settles back into her coils on the bunk and drapes a loop of tail over your [pc.legOrLegs], keeping you close. That tongue was wild!|<i>“I will ensure that you may reach your ship unharmed. I will remember this meeting. Perhaps, one day, we may have the opportunity to work together, instead of skulk and fight against one another.”</i>\n\n\tYou wouldn’t mind that; Overqueen Mel’Ysolte slithers from the room, disappearing into the guts of her territory once again. For all intents and purposes, that felt like a one-night stand... but you kind of hope you meet her again. That tongue was wild!]\n\n\t

# Body(Cock): no name swap on the ship
Replace [content_first14.js]:
<i>“[pc.nmh\n\t\t|What should I call my queen?\n\t\t|What else do they call you? Besides ‘Queen’.\n\t\t|Might as well tell me what name to think about.\n\t]”</i>\n\t\n\t<i>“Mel’Ysolte,”</i> the royal viper softly replies. <i>“Overqueen Mel’Ysolte of the Mellifla Clan. But don’t concern yourself with that part.”</i>\n\t\n\t<i>“Note taken,”</i> you reply, restarting the kiss with a bear hug that pushes her to the ground. <i>“[pc.name] Steele...”</i> There’s an erotic headiness to your dominance that goes beyond the thrills of pitching in sex. <i>“Guess it’d be pointless to remind you this place is technically mine...”</i>\n\t\n\t<i>“Sssteele? Mmff, [pc.name] Steele, the name of a sssavior.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“[pc.nmh\n\t\t|Do you know how much I missed this?\n\t\t|How does my queen want me today?\n\t\t|Ready for me, Your Majesty?\n\t]”</i>\n\t\n\t<i>“Sssuch questions,”</i> the royal viper softly replies, hood lifting. <i>“You know the answer, [pc.name]. You always do.”</i>\n\t\n\t<i>“Then I’ll show you,”</i> you reply, restarting the kiss with a bear hug that pushes her down onto the bunk. There’s an erotic headiness to your dominance that goes beyond the thrills of pitching in sex. <i>“Guess it’d be pointless to remind you whose cabin this is...”</i>\n\t\n\t<i>“Mmff. Mine, sssavior. And so are you.”</i>|<i>“[pc.nmh\n\t\t|What should I call my queen?\n\t\t|What else do they call you? Besides ‘Queen’.\n\t\t|Might as well tell me what name to think about.\n\t]”</i>\n\t\n\t<i>“Mel’Ysolte,”</i> the royal viper softly replies. <i>“Overqueen Mel’Ysolte of the Mellifla Clan. But don’t concern yourself with that part.”</i>\n\t\n\t<i>“Note taken,”</i> you reply, restarting the kiss with a bear hug that pushes her to the ground. <i>“[pc.name] Steele...”</i> There’s an erotic headiness to your dominance that goes beyond the thrills of pitching in sex. <i>“Guess it’d be pointless to remind you this place is technically mine...”</i>\n\t\n\t<i>“Sssteele? Mmff, [pc.name] Steele, the name of a sssavior.”</i>]

# Body(Cock): enemy line off on the ship, one space
Replace [content_first14.js]:
It’s not that she’s a queen, or that she was your enemy... it’s that
With:
It’s not that she’s a queen,[flags.YSOLTE_ON_SHIP|| or that she was your enemy...] it’s that

# Body(Cock): typo
Replace [content_first14.js]:
your saddle-able halve,
With:
your saddle-able half,

# Body(Cock): stray quote mark
Replace [content_first14.js]:
desire smoldering in hers."
With:
desire smoldering in hers.

# Body(Cock): ship line
Replace [content_first14.js]:
demonstrate your fitness per a newfound alliance.
With:
demonstrate your fitness [flags.YSOLTE_ON_SHIP|to the queen who chose your ship|per a newfound alliance].

# Body(Cock): ship line
Replace [content_first14.js]:
is that I couldn’t have been more foolish in misjudging you.”</i>
With:
is that I [flags.YSOLTE_ON_SHIP|chose well when I came aboard your ship|couldn’t have been more foolish in misjudging you].”</i>

# Body(Cock): ship line
Replace [content_first14.js]:
about being forced into coming here.
With:
about [flags.YSOLTE_ON_SHIP|ever being stranded on FIRST-14|being forced into coming here].

# Body(Cock): ship line
Replace [content_first14.js]:
you spend the time getting to know an Overqueen. You are predictably stonewalled on intimately personal questions, but she’s glad to explain her operations and goals.
With:
[flags.YSOLTE_ON_SHIP|you spend the time getting to know your Overqueen a little better. She still keeps the most personal things to herself, but she’s glad to talk of her clan and her old crews.|you spend the time getting to know an Overqueen. You are predictably stonewalled on intimately personal questions, but she’s glad to explain her operations and goals.]

# Body(Cock): ship line
Replace [content_first14.js]:
Although any intimately personal questions are stonewalled, she talks briefly of her operations and her goals:
With:
[flags.YSOLTE_ON_SHIP|She still keeps the most personal things to herself, but she talks briefly of her clan and her goals:|Although any intimately personal questions are stonewalled, she talks briefly of her operations and her goals:]

# Body(Cock): ship line
Replace [content_first14.js]:
a [pc.cumVisc] going-away present down her throat
With:
a [pc.cumVisc] [flags.YSOLTE_ON_SHIP|reward|going-away present] down her throat

# Body(Cunt): no name swap on the ship, make out
Replace [content_first14.js]:
<i>“Mel’Ysolte,”</i> intones the stately viper. <i>“Overqueen Mel’Ysolte of the Mellifla Clan; but in this room there is only you and I, sssavior.”</i>\n\t\n\tInfatuated by her lips, you seize upon the once-in-a-lifetime invitation to makeout with alien nobility.
With:
[flags.YSOLTE_ON_SHIP|<i>“Sssavior,”</i> intones the stately viper. <i>“Out there I am Overqueen Mel’Ysolte of the Mellifla Clan; but in this cabin there is only you and I.”</i>\n\t\n\tInfatuated by her lips, you seize upon the invitation, as eager as the first time you made out with alien nobility.|<i>“Mel’Ysolte,”</i> intones the stately viper. <i>“Overqueen Mel’Ysolte of the Mellifla Clan; but in this room there is only you and I, sssavior.”</i>\n\t\n\tInfatuated by her lips, you seize upon the once-in-a-lifetime invitation to make out with alien nobility.]

# Body(Cunt): no name swap on the ship
Replace [content_first14.js]:
<i>“[pc.nmh\n\t\t|[pc.name]... that’s my name. And, well... I sort of own this station, but I guess that’s not important.\n\t\t|Guess it’s bad form to kiss a lady and not introduce myself — [pc.name]... and this place is technically mine but nevermind that.\n\t\t|[pc.name] — you keep that name in your head from now on; this room, and this station, belong to me.\n\t]”</i>\n\t\n\tThe Overqueen’s lips purse into a heart-stopping pout, the most delicate tones hissing through them. <i>“[pc.name] Sssteele... I see. I would prefer to see more of your honesty, however.”</i>
With:
[flags.YSOLTE_ON_SHIP|<i>“[pc.nmh\n\t\t|I missed you, you know. The ship’s too quiet when I’m not in here.\n\t\t|Guess most captains don’t get to kiss royalty in their own cabins.\n\t\t|You keep that tongue right where it is from now on, my queen.\n\t]”</i>\n\t\n\tThe Overqueen’s lips purse into a heart-stopping pout, the most delicate tones hissing through them. <i>“Sssweet words, [pc.name]. I would prefer to see more of you, however.”</i>|<i>“[pc.nmh\n\t\t|[pc.name]... that’s my name. And, well... I sort of own this station, but I guess that’s not important.\n\t\t|Guess it’s bad form to kiss a lady and not introduce myself — [pc.name]... and this place is technically mine but nevermind that.\n\t\t|[pc.name] — you keep that name in your head from now on; this room, and this station, belong to me.\n\t]”</i>\n\t\n\tThe Overqueen’s lips purse into a heart-stopping pout, the most delicate tones hissing through them. <i>“[pc.name] Sssteele... I see. I would prefer to see more of your honesty, however.”</i>]

# Body(Cunt): ship line
Replace [content_first14.js]:
driving all lingering memories of your previous fight from you — but this can’t be a second, third, or umpteenth time.\n\t\n\tIt <b>has</b> to be her first time writhing in merry havoc against another.
With:
[flags.YSOLTE_ON_SHIP|driving every other thought from you — but she still writhes as though this were the first time.\n\t\n\tNo one else has ever writhed in merry havoc against her like this.|driving all lingering memories of your previous fight from you — but this can’t be a second, third, or umpteenth time.\n\t\n\tIt <b>has</b> to be her first time writhing in merry havoc against another.]

# Body(Cunt): typo
Replace [content_first14.js]:
you derived unlimited vigor
With:
you derive unlimited vigor

# Body(Cunt): ship ending, no Key Item line
Replace [content_first14.js]:
It’s easy to feel depressed when she unravels. The warmth, gone. The closeness, gone. Space is cold and lonely again. The Overqueen gathers her things, redresses, and inclines her head and hood. <i>“You will find your journey through the station will be much safer. I give my word... and a silly thought. Perhaps you and I will meet again, [pc.name] Sssteele, on better terms.”</i>\n\n\tThat’d be nice. With that, she departs, slithering back into the station’s walls. Whether or not you’ll see her again you can’t be sure, but as you heft [silly|the macguffin|ship component], your mind turns to the Rush, to the inheritance, and your damnable cousin.\n\n\tBut you admit to some amount of excitement. This detour wasn’t a complete waste of time.\n\n\t(<b>Key Item Gained:</b> Plasma Conduit)\n\t
With:
[flags.YSOLTE_ON_SHIP|She doesn’t unravel. Not yet. The Overqueen tightens her coils a little, inclining her head and hood until her snout rests against your cheek. <i>“Stay. Your ship will not fly into trouble in the next hour, and I am comfortable, [pc.name] Sssteele.”</i>\n\n\tThat’s fine by you. You stay wrapped in your queen’s coils on the bunk until the ship’s hum lulls you both into another doze. When you finally slip free, your mind turns to the Rush, to the inheritance, and to your damnable cousin.\n\n\tBut you admit to some amount of excitement. Having a queen aboard has its perks.|It’s easy to feel depressed when she unravels. The warmth, gone. The closeness, gone. Space is cold and lonely again. The Overqueen gathers her things, redresses, and inclines her head and hood. <i>“You will find your journey through the station will be much safer. I give my word... and a silly thought. Perhaps you and I will meet again, [pc.name] Sssteele, on better terms.”</i>\n\n\tThat’d be nice. With that, she departs, slithering back into the station’s walls. Whether or not you’ll see her again you can’t be sure, but as you heft [silly|the macguffin|ship component], your mind turns to the Rush, to the inheritance, and your damnable cousin.\n\n\tBut you admit to some amount of excitement. This detour wasn’t a complete waste of time.]\n\t

# Kept from v2.5
Replace [content_first14.js]:
You lift yourself from the floor
With:
You lift yourself from the [flags.YSOLTE_ON_SHIP|bunk|floor]

# Kept from v2.5
Replace [content_first14.js]:
roster on the rest of the station
With:
roster [flags.YSOLTE_ON_SHIP|from before she came aboard|on the rest of the station]

# Kept from v2.5
Replace [content_first14.js]:
your once-foe’s tongue
With:
your [flags.YSOLTE_ON_SHIP|lover’s|once-foe’s] tongue

# Kept from v2.5
Replace [content_first14.js]:
A little, but I fought you off, didn’t I?
With:
[flags.YSOLTE_ON_SHIP|A little.|A little, but I fought you off, didn’t I?]

Replace [content_first14.js]:
processTime(5),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,O.V.genericVictory()}),"Her Gratitude"
With:
clearMenu(),addButton(0,"Continue",function(){processTime(5),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.MET_YSOLTE=1,flags.YSOLTE_RECRUIT_ASK=GetGameTimestamp()+15,O.V.genericVictory()},"Continue","Leave Mel’Ysolte and return after fifteen minutes."),(typeof window.tnYsolteEnabled!=="function"||window.tnYsolteEnabled())&&1!==flags.YSOLTE_CREWMEMBER&&addButton(1,"Recruit",function(){processTime(5),pc.createKeyItem("Plasma Conduit"),flags.YSOLTE_SAVED=1,flags.MET_YSOLTE=1,flags.YSOLTE_CREWMEMBER=1,flags.YSOLTE_RECRUIT_ASK=0,O.V.genericVictory()},"Recruit","Invite Mel’Ysolte to join your crew now.")}),"Her Gratitude"

Add Javascript:
window.tnYsolteRecruitHere = function () {
    clearOutput();
    author("William");
    output("She rises, coils gathering, and bows her head just enough to still be a queen.\n\n<i>“Then I am yours to house. Take me to your vessel. I will not vanish this time.”</i>\n\nMel’Ysolte stays at your side. The maintenance storage is just a room again.");
    flags.YSOLTE_CREWMEMBER = 1;
    processTime(5);
    clearMenu();
    addButton(0, "Next", mainGameMenu, "Next", "Back to the station.");
};

window.tnYsolteEnabled = function () {
    return (window.tnModMenuActive!==true||typeof window.isTnModEnabled!=="function") || window.isTnModEnabled("tn.overqueen");
};
// Retry for up to 2 minutes; stop after 3 seconds if no TN menu is running.
(function tnYsolteRegister(tries) {
    tries = tries || 0;
    if ((window.tnModMenuActive!==true||typeof window.registerModMenu!=="function")) {
        if (!(window.tnModMenuActive === false && tries >= 6) && tries < 240) setTimeout(function () { tnYsolteRegister(tries + 1); }, 500);
        return;
    }
    window.registerModMenu({ id:"tn.overqueen", name:"Overqueen Recruit", author:"Kitty",
        description:"Recruitment, ship cabin and crew access (existing code changes stay installed).", supportsToggle:true });
})();
window.tnYsolteEnsure = function () {
    if (typeof window.tnYsolteMouthCock === "function") return true;
    if (typeof window.bossGrab !== "function") return false;
    window.bossGrab(true);
    return typeof window.tnYsolteMouthCock === "function";
};

window.tnYsolteRun = function (fn, vagina) {
    if (!window.tnYsolteEnabled()) return;
    flags.YSOLTE_ON_SHIP = 1;
    var queen = typeof window.tnNewYsolte === "function" ? window.tnNewYsolte() : window.tnYsolteActive;
    window.tnYsolteActive = queen;
    window.enemy = queen;
    if (vagina && typeof window.vaginaRouter === "function") window.vaginaRouter(fn, 0, 0, 0);
    else if (!vagina && typeof window.penisRouter === "function") window.penisRouter(fn, 80085, false, 0);
    else fn(0);
};

window.tnYsolteCabin = function () {
    if (!window.tnYsolteEnabled()) { if(typeof mainGameMenu === "function") mainGameMenu(); return; }
    flags.YSOLTE_ON_SHIP = 0;
    if (window.enemy && window.tnYsolteActive && window.enemy === window.tnYsolteActive) window.enemy = null;
    clearOutput();
    clearBust();
    showBust("OVERQUEEN");
    if (typeof showName === "function") showName("Mel’Ysolte");
    author("William");
    output("Mel’Ysolte is coiled on a bunk she has claimed, hood lifted, the ship humming under her scales.\n\n<i>“Savior. You came to me here, aboard your ship. What do you want of your queen?”</i>");
    var eggs = window.tnYsolteEggs;
    if (eggs) output(eggs.cabinLine());
    clearMenu();
    if (!window.tnYsolteEnsure()) {
        output("\n\nHer portrait is here, but the sex scenes have not been armed yet.");
        addButton(0, "Back", mainGameMenu, "Back", "Leave her cabin.");
        addButton(5, "Talk", window.tnYsolteTalk, "Talk", "Talk with her about her clan, how she came to FIRST-14, and the rest of your crew.");
        if (eggs) { eggs.sleepButton(6); eggs.breedButton(7, window.tnYsolteCabin); }
        if (typeof window.tnYsolteDDButton === "function") window.tnYsolteDDButton(8);
        return;
    }
    if (pc.hasCock()) addButton(0, "Mouth(Cock)", function () { window.tnYsolteRun(window.tnYsolteMouthCock, false); }, "Her Mouth (Cock)", "Her tongue, on your cock, in her cabin.");
    else addDisabledButton(0, "Mouth(Cock)", "Her Mouth (Cock)", "You need a penis for this.");
    if (pc.hasVagina()) addButton(1, "Mouth(Cunt)", function () { window.tnYsolteRun(window.tnYsolteMouthCunt, true); }, "Her Mouth (Cunt)", "Her tongue, on your cunt, in her cabin.");
    else addDisabledButton(1, "Mouth(Cunt)", "Her Mouth (Cunt)", "You need a vagina for this.");
    // Taurs are kept out of the Body scenes, as on the station, unless the taur/naga bypass toggle is on.
    var taurBlock = pc.isTaur() && !(typeof window.tnBB === "function" && window.tnBB(pc));
    if (pc.hasCock() && !taurBlock) addButton(2, "Body(Cock)", function () { window.tnYsolteRun(window.tnYsolteBodyCock, false); }, "Her Body (Cock)", "Take her on the bunk.");
    else addDisabledButton(2, "Body(Cock)", "Her Body (Cock)", taurBlock ? "Your body configuration makes this impossible." : "You need a penis for this.");
    if (pc.hasVagina() && !taurBlock) addButton(3, "Body(Cunt)", function () { window.tnYsolteRun(window.tnYsolteBodyCunt, true); }, "Her Body (Cunt)", "Tribadism, in her cabin.");
    else addDisabledButton(3, "Body(Cunt)", "Her Body (Cunt)", taurBlock ? "Your body configuration makes this impossible." : "You need a vagina for this.");
    addButton(4, "Unrecruit", window.tnYsolteUnrecruit, "Unrecruit", "Send her back to the maintenance storage where you met her.");
    addButton(5, "Talk", window.tnYsolteTalk, "Talk", "Talk with her about her clan, how she came to FIRST-14, and the rest of your crew.");
    if (eggs) { eggs.sleepButton(6); eggs.breedButton(7, window.tnYsolteCabin); }
    if (typeof window.tnYsolteDDButton === "function") window.tnYsolteDDButton(8);
    addButton(14, "Back", mainGameMenu, "Back", "Leave her to her coils.");
};

// ---------- v3.2 (2026-12-04): Double Dick (needs TN_MultiDick_v3.2.js and two or more cocks). Written by Neston. ----------
(function () {
    function q(t) { return "<i>“" + t + "”</i>"; }
    function safe(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function taurBlock() { return safe(function () { return pc.isTaur() && !(typeof window.tnBB === "function" && window.tnBB(pc)); }, false); }
    function carrying() { return safe(function () { return flags.TN_YSOLTE_PREG_TS !== undefined && GetGameTimestamp() - Number(flags.TN_YSOLTE_PREG_TS) >= 3 * 1440; }, false); }
    window.tnYsolteDDButton = function (slot) {
        try {
            if (!window.tnMultiDick) return;
            window.tnMultiDick.offer(slot, "Double Dick", window.tnYsolteDoubleDick,
                "Both of your cocks in her slit at once. A queen takes tribute in full.",
                taurBlock() ? "Your body configuration makes this impossible." : "");
        } catch (err) {}
    };
    window.tnYsolteDoubleDick = function () {
        var MD = window.tnMultiDick;
        clearOutput();
        clearBust();
        showBust("OVERQUEEN");
        if (typeof showName === "function") showName("Mel’Ysolte");
        author("Neston");
        var d = MD.pick(800, 800), a = d.a, b = d.b, extra = MD.extraCount(d);
        var first = !(Number(flags.TN_YSOLTE_DD) > 0), many = MD.n() > 2, naga = safe(function () { return pc.isNaga(); }, false);
        var taur = safe(function () { return pc.isTaur(); }, false);
        var t = [];
        if (first) {
            t.push("You strip, and Mel’Ysolte’s hood flares all the way open. Her forked tongue flickers out, tastes the air, and stays out a moment too long. " + q(many ? "Sssavior. You hid " + MD.word(MD.n()) + " of them from me on FIRST-14?" : "Two. You hid two from me on FIRST-14?") + " Her coils are already sliding across the bunk toward you. " + q("Every one of them is tribute owed to your queen. I will collect it. All at once."));
        } else {
            t.push("Mel’Ysolte’s hood flares the moment you start undressing. " + q("Both again,") + " she says. It isn’t a question. " + q("Good. A queen does not take her tribute in installments."));
        }
        if (carrying()) t.push("Her belly is round and heavy with your clutch, and she arranges her coils around it with great care before she reaches for you. " + q("Gently near the eggsss. Nowhere else.") + " She moves a little more slowly than usual, but no less surely.");
        if (taur) {
            t.push("She has you stand over the bunk, and then she rises up beneath you, a column of scales and muscle sliding along your belly until her slit is pressed to your " + MD.ckh(a) + " and your " + MD.ckh(b) + " at once. Her clawed hands find both shafts and hold them together. Her coils wind up around your forelegs and flanks to keep you steady, and her tail tip curls around one hind leg as if to make sure you can’t step away. " + q("Stand still, sssavior. Your queen will do the work."));
        } else if (naga) {
            t.push("Your coils and hers find each other on the bunk, loop over loop, until it’s impossible to tell where you end and she begins. She guides your " + MD.ck(a) + " and your " + MD.ck(b) + " together with both clawed hands, pressing their heads against her slit side by side. Her tail slides along yours, scale against scale, and for a moment the two of you simply lie there tangled, breathing together. Then she squeezes, once, firm and possessive, and you feel both shafts jump in her grip.");
        } else {
            t.push("She pushes you down onto your back and rises over you, her lower coils looping around your [pc.legOrLegs] and your waist. With both clawed hands she gathers your " + MD.ck(a) + " and your " + MD.ck(b) + " together and holds them upright, side by side, like a single offering. Her thumbs rub slow circles just under both heads, and she watches the way they twitch against each other with open fascination. " + q("Look at them. Eager to pay."));
        }
        t.push("She doesn’t take them right away. First she bends low, hood spread, and her forked tongue flickers over both heads at once, one tip for each, tasting you the way she tastes the air before a fight. Then she drags her slit along their length, hot and slick, rocking her hips so both shafts slide through her folds together without slipping inside, until they’re slick with her and throbbing against each other. " + q("Tribute should be presented properly,") + " she hisses, pleased with herself.");
        t.push("Then she lowers herself onto both at once. Her slit is hot and slick and impossibly strong, and it opens around the pair of them the way it opened around one, slowly, inch by inch, like a door that knows exactly how wide it needs to be. Your cocks are crushed together inside her, every vein of one dragging against the other. Mel’Ysolte hisses through her fangs, long and low, and doesn’t stop until she’s taken both to the root.");
        if (!d.fitA || !d.fitB) t.push("Even she has to stop halfway. Her hood trembles, and for a moment you see her jaw tighten. " + q("Large,") + " she admits through her fangs, " + q("but not too large. Nothing is too large for an Overqueen.") + " She sinks the rest of the way to prove it.");
        if (extra) t.push("That leaves " + MD.others(d) + ", and she isn’t about to waste " + MD.s(d, "it", "them") + ". The tip of her tail curls up out of her coils and winds around " + MD.s(d, "it", "them") + ", smooth scales squeezing in time with the rest of her. Every time her slit squeezes, her tail squeezes too. It’s almost dizzying, being worked from so many places at once.");
        t.push("She moves the way she always does, a slow ripple from her hood down through her hips, but with two cocks inside her every wave grinds your cocks against each other as well as against her. It’s almost too much. She holds you down through it and watches your face. " + q("Look at me,") + " she orders, every time your eyes start to close. " + q("You will see your queen when you pay her."));
        t.push("Her hands never stop moving either. One clawed palm presses flat against your [pc.belly], feeling both cocks shift inside her with every ripple, while the other traces up your throat to your jaw and holds your face exactly where she wants it. Her forked tongue flickers against your lips between waves, tasting every gasp. " + q("Two cocks, one slit,") + " she hisses, and there’s something almost reverent in it. " + q("Your queen is impressed."));
        t.push("The waves come faster as she warms to it, then deeper, and she starts hissing in her own language under her breath, low and rhythmic, words you don’t understand that still sound a lot like praise. Her claws dig into your [pc.chest] just hard enough to hold you down, her coils squeeze in time with her slit, and her hood spreads so wide it blocks out the cabin lights until all you can see is her face and those molten red eyes. The bunk creaks beneath you in time with her. Sweat gathers where her scales press against your skin, and every slow grind pulls another helpless noise out of you.");
        t.push("You last nowhere near as long as you’d like. Every squeeze drags your cocks against each other and against her, until the pressure building in both at once is more than you can stand. When she feels both of you start to throb she clamps down and holds you at the deepest point, coils tightening all over, and you cum like that, pinned and helpless, both cocks flooding her slit with [pc.cum] at once until it spills out around them" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "jerks", "jerk") + " in the grip of her tail and paint" + MD.s(d, "s", "") + " her scales" : "") + ". She shudders through her own climax, hood quivering, and doesn’t let either cock slip free until you’re completely spent.");
        t.push("For a long while after, she simply holds you there. Her slit keeps rippling in slow, lazy pulses around both softening shafts, coaxing out every last drop, and she makes a low, contented hiss each time you twitch inside her. Her hood slowly folds back down, her claws relax against your [pc.chest], and her tongue flickers over your sweaty cheek. When she finally eases off, a thick trickle of [pc.cum] follows, and she watches it with a look of deep satisfaction.");
        t.push("Afterward she stays coiled around you on the bunk, tongue flickering lazily against your neck. " + q("Paid in full,") + " she murmurs. " + q("For today.") + " Her tail tip taps a slow, idle rhythm against your side, and she doesn’t seem in any hurry to let you go.");
        if (first) t.push("<b>This isn’t Breed Her, so it won’t give her a clutch.</b>");
        for (var i = 0; i < t.length; i++) output((i ? "\n\n" : "") + t[i]);
        flags.TN_YSOLTE_DD = (Number(flags.TN_YSOLTE_DD) || 0) + 1;
        flags.YSOLTE_SEXED = (flags.YSOLTE_SEXED || 0) + 1;
        safe(function () { pc.orgasm(); });
        processTime(40 + Math.floor(Math.random() * 10));
        clearMenu();
        addButton(0, "Back", window.tnYsolteCabin, "Back", "Back to her cabin on the ship.");
    };
})();

// ---------- v2.6 (2026-11-28): Talk. Her clan, her salvage crews, FIRST-14, and the rest of your crew. Written by Neston. ----------
(function () {
    function q(t) { return "<i>“" + t + "”</i>"; }
    function safe(fn, dflt) { try { return fn(); } catch (err) { return dflt; } }
    // A game crew member is a global character object with isCrew(); fall back to the game's own flag.
    function crew(name, flagTest) {
        return safe(function () {
            var c = window[name];
            if (c && typeof c.isCrew === "function") return !!c.isCrew();
            return !!flagTest();
        }, false);
    }
    function snake() { return window.tnSnakeCollar || null; }
    var T = {
        anno: function () { return crew("anno", function () { return flags.ANNO_CREWMEMBER === 1; }); },
        syri: function () { return crew("syri", function () { return flags.SYRI_CREWMEMBER === 1; }); },
        shekka: function () { return crew("shekka", function () { return flags.SHEKKA_ONBOARD !== undefined; }); },
        viper: function () {
            return safe(function () {
                var s = snake();
                if (s && typeof s.crewCount === "function") return s.crewCount() > 0;
                return flags.TN_VIPER_COLLARED === 1 && flags.TN_VIPER_BOUGHT === 1 && flags.TN_VIPER_CREW === 1;
            }, false);
        },
        breaker: function () { return safe(function () { return flags.SLAVEBREAKER_CREW === 1; }, false); },
        dane: function () { return safe(function () { return typeof window.tnDaneAboard === "function" ? !!window.tnDaneAboard() : flags.TN_DANE_CREW === 1; }, false); }
    };
    function viperEgg(m) { return safe(function () { var s = snake(); return !!(s && typeof s.pregnant === "function" && s.pregnant(m)); }, false); }
    function shekkaEgg() { return safe(function () { return !!(window.tnShekkaEggs && window.tnShekkaEggs.pregnant()); }, false); }

    function open() {
        clearOutput();
        clearBust();
        showBust("OVERQUEEN");
        if (typeof showName === "function") showName("Mel’Ysolte");
        author("Neston");
    }
    function done(back) {
        processTime(10);
        clearMenu();
        addButton(0, "Next", back, "Next", "Back to talking with her.");
    }

    window.tnYsolteTalk = function () {
        open();
        output("You settle on the edge of her bunk. Mel’Ysolte unwinds a coil to make room and lifts her hood, curious.\n\n" + q("Talk, then. I am listening, sssavior."));
        clearMenu();
        addButton(0, "Her Clan", window.tnYsolteTalkClan, "Her Clan", "Ask how an Overqueen comes to be, and what the Mellifla Clan is.");
        addButton(1, "Her Crews", window.tnYsolteTalkCrews, "Her Crews", "Ask about the salvage crews she led before she came aboard.");
        addButton(2, "FIRST-14", window.tnYsolteTalkStation, "FIRST-14", "Ask how she ended up on an abandoned Steele Tech station.");
        addButton(3, "Why Stay?", window.tnYsolteTalkStay, "Why Stay?", "Ask why an Overqueen would berth on someone else’s ship.");
        addButton(4, "The Crew", window.tnYsolteTalkCrew, "The Crew", "Ask what she thinks of the others aboard.");
        addButton(14, "Back", window.tnYsolteCabin, "Back", "Back to her cabin.");
    };

    window.tnYsolteTalkClan = function () {
        open();
        output("You ask her about the Mellifla Clan, and where an Overqueen comes from.");
        output("\n\nMel’Ysolte’s hood settles. " + q("You know of overkings and overqueens, I think. Every clan on Drethfoll has one at its head. Most are born to it, the children of a clan’s own over-parents. They inherit the name, the halls, the people. Everything.") + " Her tongue flicks out and back. " + q("I did not. Once in a very long while an overqueen hatches to an ordinary mother and father. One in a million, the elders say. The clan that raised me could not keep me. One clan cannot have two queens, so I was given my name and sent out to build a clan of my own."));
        output("\n\n" + q("So the Mellifla Clan is...?"));
        output("\n\n" + q("Mine. Every soul in it came to me because I asked them, or paid them, or pulled them out of a wreck. There was no inheritance and no court. There was a borrowed ship, a salvage license, and a great many debts.") + " A dry little hiss that might be a laugh. " + q("Our people say an overqueen labors for those beneath her, and not the other way around. Most queens learn that from their tutors. I learned it hauling hull plate beside my first crew."));
        output("\n\nShe tugs the red tie at her throat straight. " + q("When the Rush opened, every young overqueen with a ship went out to the frontier. Mercenaries, salvagers, couriers, hundreds of us. A legacy is easier to build where nobody has staked a claim. I meant to go home with a clan worth the name.") + " Her eyes find yours. " + q("I still do. I am only learning there is more than one way to build one."));
        done(window.tnYsolteTalk);
    };

    window.tnYsolteTalkCrews = function () {
        open();
        output("You ask about the crews you fought your way through on FIRST-14. Her crews.");
        output("\n\n" + q("My plods.") + " She says it fondly. " + q("Gryvain, mostly, for the heavy work. Kaithrit for the tight places, the ducts and the crawlspaces. A gryvain foreman named Ber’uun who could strip a frigate to its frame in a week, and a kaithrit team lead named Veronica who will have a crew of her own someday, if she ever stops arguing with him."));
        output("\n\nHer coils shift. " + q("We worked the debris fields. Pirates and the U.G.C. leave a great deal of wreckage behind them, and wreckage is money if you are quick and careful. We were quick. We were not always careful enough. We were attacked on too many jobs. Claim-jumpers, pirates, rival salvagers with bigger guns. It made us hard. Shoot first, ask nothing.") + " Her hood dips a little. " + q("That is why I came at you the way I did. I told you I would not forget it. I have not."));
        output("\n\n" + q("Do you miss them?"));
        output("\n\n" + q("Every day. They do not need me hovering over their shoulders, though. A good crew runs without its queen. That is how you know you built it well."));
        done(window.tnYsolteTalk);
    };

    window.tnYsolteTalkStation = function () {
        open();
        output("You ask how she ended up on FIRST-14 of all places. An abandoned Steele Tech station is a strange place for a queen to hold court.");
        output("\n\n" + q("Ferro Industrial Reclamation Station T-14,") + " she recites, savoring each word. " + q("A yard your father’s company built to break down old freighters. Somebody in an office, a long time ago, filed it two systems away from where it actually sits. When it was retired, the decommission crews flew to an empty patch of space, found nothing, and went home. And there it stayed, full of everything nobody had come back for."));
        output("\n\n" + q("We found it in an old freight log, a route that ended at a station no registry had ever heard of. Other scavengers had picked at it before us, outlaws and squatters. We drove them out and marked it as ours. Claimed space.") + " Her tongue flickers. " + q("It was the big break. A whole station to strip, and no one to share it with."));
        output("\n\nThen she looks at you, and something wry creeps into the set of her snout. " + q("And then the owner’s heir came through the airlock, looking for a plasma conduit. I have been told the galaxy has a sense of humor. I did not believe it until that day."));
        if (flags.FIRST14_STEELETECH_CALLED !== undefined) {
            output("\n\n" + q("You called your company about it. My plods tell me there is a decommission crew in the queue now. They will be gone with what they can carry long before it arrives.") + " A pause. " + q("I will not ask you to forgive that. Only to understand it."));
        } else {
            output("\n\n" + q("My crews are still at work there. You have never told your company. I have noticed, and I am grateful, though I will not insult you by asking you to keep quiet forever."));
        }
        if (flags.SAVED_TIKA) output("\n\n" + q("You sent for the old nurse droid, too. My crews had stopped seeing her as anything but part of the walls. You did not. I noticed that as well."));
        done(window.tnYsolteTalk);
    };

    window.tnYsolteTalkStay = function () {
        open();
        output("You ask her why she came aboard. An Overqueen with a clan to build, berthing in a cabin on someone else’s ship.");
        output("\n\nShe is quiet for a while, her tail tip drawing slow circles on the deck. " + q("You put yourself between me and a live wire. You did not have to. I had tried to take you apart a minute before.") + " Her hood lifts. " + q("Where I come from, a debt like that is not paid with a thank-you and a shipping crate."));
        output("\n\n" + q("That’s it? A debt?"));
        output("\n\n" + q("That is how it started.") + " Her claws find your wrist and rest there. " + q("A clan built on salvage lives and dies by its luck. Yours is better than mine. You are going places, savior, and I would like to see them. Our people say a queen labors for those beneath her. I find that I would rather labor beside someone, for once."));
        output("\n\nShe lets go, composed again, as if nothing so tender had been said. " + q("Besides. My crews can reach me wherever your ship goes, and your bunks are warmer than the station’s."));
        done(window.tnYsolteTalk);
    };

    window.tnYsolteTalkCrew = function () {
        open();
        output("You ask what she makes of the rest of your crew.\n\n" + q("Who would you like my opinion of? I have one for everyone. I am a queen."));
        clearMenu();
        var rows = [
            ["Anno", T.anno, window.tnYsolteCrewAnno, "Ask what she thinks of Anno."],
            ["Syri", T.syri, window.tnYsolteCrewSyri, "Ask what she thinks of Syri."],
            ["Blue Viper", T.viper, window.tnYsolteCrewViper, "Ask what she thinks of the Blue Viper."],
            ["Slavebreaker", T.breaker, window.tnYsolteCrewBreaker, "Ask what she thinks of your slyveren slavebreaker."],
            ["Shekka", T.shekka, window.tnYsolteCrewShekka, "Ask what she thinks of Shekka."],
            ["Dane", T.dane, window.tnYsolteCrewDane, "Ask what she thinks of Dane."]
        ];
        for (var i = 0; i < rows.length; i++) {
            if (rows[i][1]()) addButton(i, rows[i][0], rows[i][2], rows[i][0], rows[i][3]);
            else addDisabledButton(i, rows[i][0], rows[i][0], rows[i][0] + " isn’t aboard your ship right now.");
        }
        addButton(6, "Everyone Else", window.tnYsolteCrewOthers, "Everyone Else", "Ask about the rest of the crew.");
        addButton(14, "Back", window.tnYsolteTalk, "Back", "Talk about something else.");
    };

    window.tnYsolteCrewAnno = function () {
        open();
        output("You ask about Anno.");
        output("\n\n" + q("The ausar with the white hair and the tablet that never leaves her hand.") + " Mel’Ysolte’s tongue flicks. " + q("She is Steele Tech, as you are. The first day I came aboard she looked me over and asked whether I knew what the reactor shielding on FIRST-14 was worth on the open market."));
        output("\n\n" + q("Did you?"));
        output("\n\n" + q("Of course I did. She did not believe me. We argued prices for two hours, and she was right about the shielding and I was right about everything else.") + " A low, pleased hiss. " + q("She calls me ‘Your Majesty’ in a tone I have not yet decided to forgive. I like her. Do not tell her that."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewSyri = function () {
        open();
        output("You ask about Syri.");
        output("\n\n" + q("The loud one.") + " There is no heat in it. " + q("She challenged me to wrestle in the cargo hold within an hour of meeting me. She lost. She asked again the next day, and lost again. The third time she brought one of her games instead and beat me so badly I am still considering a formal grievance."));
        output("\n\n" + q("She is crude, and she is honest, and she does not bow. I find all three refreshing."));
        if (T.anno()) output("\n\nHer hood tilts. " + q("When she and Anno argue, it sounds like the house of the clan that raised me. Two sisters, two opinions, and neither willing to lose. I did not think I would miss that noise."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewViper = function () {
        open();
        output("You ask about the Blue Viper.");
        output("\n\n" + q("One of our wayward sisters, living under your roof.") + " Mel’Ysolte’s hood draws in. " + q("The slyveren and my people come from the same old blood. Somewhere along the way they chose pleasure over duty, and my people have never forgiven them for it. We speak of them the way you would speak of a cousin who ran off with a smuggler."));
        output("\n\n" + q("And her collar?"));
        output("\n\n" + q("Where I come from, that would be a shameful thing. She does not seem ashamed. She seems... settled. As if she has finally been told where she belongs.") + " Her tongue tastes the air. " + q("It is not my place to call it wrong, so long as you treat her as more than a pet. I asked her once what she wanted. She said ‘more.’ I do not think she meant anything but you."));
        if (viperEgg("bv")) output("\n\n" + q("She carries your egg now. She told me so, very proudly, and I found her the warmest corner of the ship to rest in. Do not look so surprised. She is still family, of a sort."));
        if (T.breaker()) output("\n\n" + q("Two wayward sisters under one roof, and neither can stand the other. It is very much like home."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewBreaker = function () {
        open();
        output("You ask about your slavebreaker.");
        output("\n\nMel’Ysolte’s hood flattens against her neck. " + q("She did to others what she now asks you to do to her. She broke minds for the pirates of Zhèng Shi and sold what was left of them."));
        output("\n\n" + q("I do not trust her, and I have told her so. She laughed at me.") + " Her tail tip twitches. " + q("And yet she obeys you, and she has hurt no one aboard. A queen labors even for those she would rather not. I keep an eye on her. You keep the leash. Between us, I think she is safe enough."));
        if (viperEgg("sb")) output("\n\n" + q("She carries your egg, too. I will admit I did not expect her to be gentle about it. She is. I am still deciding what to make of that."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewShekka = function () {
        open();
        output("You ask about Shekka.");
        output("\n\n" + q("Shekka!") + " She sounds almost warm. " + q("The first person aboard who looked at my old armor and asked how it was put together, instead of whether it bites. Her people are scavengers, like my plods. She can hear a bad coupling through a bulkhead. I would have hired her in an instant."));
        output("\n\n" + q("She has asked me twice whether caesseli lay eggs. I told her yes. She asked how many. I told her that was a personal question, and she turned the color of a warning light."));
        if (shekkaEgg()) output("\n\n" + q("And now she is carrying one of her own. She is very happy. She told me all about it. In great detail. In very, very great detail.") + " A fond hiss. " + q("I am happy for her."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewDane = function () {
        open();
        output("You ask about Dane.");
        output("\n\n" + q("The beast.") + " She says it with real approval. " + q("Four arms, a temper, and he once worked for your cousin. I called him that to his face, and he did not know what to do with it."));
        output("\n\n" + q("Among my people it is praise. A beast is strong, and does not waste words. He wastes very few. I think, in his way, he has decided I am acceptable. I have decided the same of him."));
        done(window.tnYsolteTalkCrew);
    };

    window.tnYsolteCrewOthers = function () {
        open();
        output("You ask about everyone else aboard.");
        var lines = [];
        if (crew("celise", function () { return flags.RECRUITED_CELISE > 0 && flags.CELISE_ONBOARD > 0; })) lines.push("Celise tried to taste my scales the day I came aboard. I allowed it once. She has been very polite about it since.");
        if (crew("reaha", function () { return flags.REAHA_IS_CREW !== undefined && flags.REAHA_IS_CREW > 0; })) lines.push("Reaha makes enough milk for a clan. Your galley has never been so well stocked, and she is kinder than she thinks she is.");
        if (crew("kiro", function () { return flags.KIRO_ONBOARD !== undefined; })) lines.push("Kiro offered me a drink and a game of cards. I declined the drink. I should have declined the game.");
        if (crew("azra", function () { return flags.AZRA_ONBOARD !== undefined; })) lines.push("Azra and I compared venoms. Hers is better for science. Mine is better for a quiet night. We agreed to respect each other’s fields.");
        if (crew("paige", function () { return flags.PAIGE_CREW !== undefined; })) lines.push("Paige moves like a fighter, though she cannot see. I spar with her sometimes. I do not always win, and she never lets me pretend I did.");
        if (crew("bess", function () { return flags.BESS_LOCATION === GLOBAL.BESS_ON_CREW; })) {
            var bn = safe(function () { return bess.short || "Bess"; }, "Bess");
            lines.push(bn + " asks me questions about caesselian customs and writes down every answer. I have started inventing a few, to see if anyone notices.");
        }
        if (lines.length === 0) output("\n\n" + q("There are not many others, are there? I find a small crew suits me. Everyone works, and everyone is known."));
        else {
            output("\n\nShe considers, then gives you the rest of the crew one by one, like a queen reviewing her court.");
            for (var i = 0; i < lines.length; i++) output("\n\n" + q(lines[i]));
            output("\n\n" + q("You keep strange company, savior. I count myself among it gladly."));
        }
        done(window.tnYsolteTalkCrew);
    };
})();

// ---------- v2.7 (2026-11-28): Sleep With, and breeding her for heirs (a clutch of eggs to the Tavros nursery). Written by Neston. ----------
(function () {
    var DAY = 1440;
    var GESTATION = 14 * DAY;    // she carries the clutch two weeks
    var KNOWN = 3 * DAY;         // when it starts to show
    var LATE = DAY;              // she lays on her own a day after she's due if you're not there
    var INCUBATION = 14 * DAY;   // in the nursery, until the clutch hatches
    var COOLDOWN = 7 * DAY;      // after laying, before she can carry another clutch
    var K = "TN_YSOLTE_";

    function safe(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
    function now() { return safe(function () { return GetGameTimestamp(); }, 0); }
    function fnum(k) { return num(flags[K + k]); }
    function on() { return window.tnYsolteEnabled() && flags.YSOLTE_CREWMEMBER === 1; }
    function dbg(msg) {
        try { console.info("[TN] [Overqueen] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Overqueen] " + msg); } catch (e) {}
    }
    function open() {
        clearOutput();
        clearBust();
        showBust("OVERQUEEN");
        if (typeof showName === "function") showName("Mel’Ysolte");
        author("Neston");
    }

    // ----- Her clutch -----
    function pregnant() { return flags[K + "PREG_TS"] !== undefined; }
    function paused() { return pregnant() && flags[K + "PAUSE_TS"] !== undefined; }
    function age() { return pregnant() ? (paused() ? fnum("PAUSE_TS") : now()) - fnum("PREG_TS") : 0; }
    function pregDays() { return Math.floor(age() / DAY); }
    function due() { return pregnant() && age() >= GESTATION; }
    function showing() { return pregnant() && age() >= KNOWN; }
    function clutch() { return Math.max(1, Math.min(3, fnum("CLUTCH") || 1)); }
    function cooling() { return fnum("LAID") > 0 && now() - fnum("LAY_TS") < COOLDOWN; }
    // Clutches in the nursery: "laidTs:count" for each, comma separated.
    function nest() {
        var s = flags[K + "NEST"];
        if (!s) return [];
        return String(s).split(",").map(function (p) {
            var bits = p.split(":");
            return { ts: num(bits[0]), n: Math.max(1, num(bits[1]) || 1) };
        }).filter(function (c) { return c.ts > 0; });
    }
    function setNest(list) { flags[K + "NEST"] = list.length ? list.map(function (c) { return c.ts + ":" + c.n; }).join(",") : undefined; }

    // The game's own fertility, as in Snake Collars: 0 when Steele is sterile, on Sterilex
    // (Infertile), has the Firing Blanks perk or a cock sock that blocks it.
    function fertility() {
        return safe(function () {
            if (typeof pc.cumQuality !== "function") return 1;
            var v = Number(pc.cumQuality());
            return isFinite(v) ? v : 1;
        }, 1);
    }
    function virile() { return safe(function () { return !!pc.hasPerk("Virile"); }, false); }
    // 50% at normal fertility (1), up to a 75% cap at triple fertility (3) or more, or with Virile.
    function catchChance() {
        var f = Math.max(0, fertility());
        if (f <= 0) return 0;
        if (virile()) return 0.75;
        if (f <= 1) return 0.5 * f;
        return Math.min(0.75, 0.5 + 0.125 * (f - 1));
    }
    // One egg, and a chance at a second and third with more fertility.
    function rollClutch() {
        var f = Math.max(0, fertility()), n = 1;
        if ((f >= 1.5 || virile()) && Math.random() < 0.5) n++;
        if (n === 2 && f >= 2.5 && Math.random() < 0.5) n++;
        return n;
    }
    function hasCock() { return safe(function () { return pc.hasCock(); }, false); }
    function taurBlock() { return safe(function () { return pc.isTaur() && !(typeof window.tnBB === "function" && window.tnBB(pc)); }, false); }
    function tryCatch() {
        if (pregnant() || cooling()) return false;
        if (Math.random() >= catchChance()) return false;
        flags[K + "PREG_TS"] = now();
        flags[K + "CLUTCH"] = rollClutch();
        dbg("carrying a clutch of " + clutch());
        return true;
    }
    function lay() {
        if (!pregnant()) return;
        var list = nest();
        list.push({ ts: now(), n: clutch() });
        setNest(list);
        flags[K + "LAID"] = fnum("LAID") + 1;
        flags[K + "EGGS_LAID"] = fnum("EGGS_LAID") + clutch();
        flags[K + "LAST_CLUTCH"] = clutch();
        flags[K + "LAY_TS"] = now();
        flags[K + "PREG_TS"] = undefined;
        flags[K + "PAUSE_TS"] = undefined;
        flags[K + "CLUTCH"] = undefined;
        dbg("clutch sent to the nursery");
        ensureMail();
    }

    var gameModules = {};
    function gameModule(id) {
        if (gameModules[id]) return gameModules[id];
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        chunks.push([["tn-ysolte-eggs-" + id + "-" + Date.now()], {}, function (r) { req = r; }]);
        if (typeof req !== "function") return null;
        try { gameModules[id] = req(id); } catch (err) { return null; }
        return gameModules[id];
    }
    // Webpack modules in main.js (0.9.169): 36956 = ChildManager (kd), 66376 = Child (U),
    // 31317 = StatTracking (s). The same ones Snake Collars and Shekka's Eggs use.
    function hatchClutch(c) {
        var sexes = [];
        for (var i = 0; i < c.n; i++) {
            var sex = 3;
            try {
                var cm = gameModule(36956), cl = gameModule(66376);
                if (cm && cm.kd && cl && cl.U && typeof cl.U.NewChild === "function") {
                    var race = (window.GLOBAL && window.GLOBAL.TYPE_NAGA !== undefined) ? window.GLOBAL.TYPE_NAGA : 0;
                    var kid = cl.U.NewChild(race, 1, 1, 45, 45, 10, 0);
                    kid.BornTimestamp = Math.min(c.ts + INCUBATION, now());
                    cm.kd.addChild(kid);
                    sex = kid.NumIntersex > 0 ? 3 : kid.NumMale > 0 ? 1 : kid.NumFemale > 0 ? 2 : 3;
                }
            } catch (err) { try { console.warn("[Overqueen] could not add the child to the nursery", err); } catch (e2) {} }
            try {
                var st = gameModule(31317);
                if (st && st.s && typeof st.s.track === "function") {
                    st.s.track("pregnancy/overqueen sired", 1);
                    st.s.track("pregnancy/total sired", 1);
                    st.s.track("pregnancy/total day care", 1);
                }
            } catch (err) {}
            sexes.push(sex);
        }
        var n = fnum("HATCHED") + 1;
        flags[K + "SEXES_" + n] = sexes.join(",");
        flags[K + "HATCHED"] = n;
        flags[K + "HEIRS"] = fnum("HEIRS") + c.n;
        dbg("clutch hatched (" + n + ")");
    }
    function hatchDue() {
        var list = nest(), keep = [];
        for (var i = 0; i < list.length; i++) {
            if (now() - list[i].ts >= INCUBATION) hatchClutch(list[i]);
            else keep.push(list[i]);
        }
        if (keep.length !== list.length) { setNest(keep); ensureMail(); }
    }
    setInterval(function () {
        try {
            if (typeof flags === "undefined" || !flags || !window.tnYsolteEnabled()) return;
            // Not there when she's due: she lays on her own and the clutch still goes to the nursery.
            if (pregnant() && !paused() && age() >= GESTATION + LATE) lay();
            hatchDue();
            ensureMail();
        } catch (err) {}
    }, 3000);

    // ----- The Pregnancy mod's list (Pregnancy_v2.9.js) -----
    window.tnPregExtras = window.tnPregExtras || [];
    window.tnPregExtras.push({
        id: "TN_Overqueen",
        list: function () {
            if (typeof flags === "undefined" || !flags || !window.tnYsolteEnabled() || !pregnant()) return [];
            return [{
                id: "TN_YSOLTE_EGGS",
                label: "Mel’Ysolte",
                type: "Caesseli eggs (Overqueen Recruit)",
                quantity: clutch(),
                total: GESTATION,
                left: Math.max(0, GESTATION - age()),
                paused: paused(),
                advance: function (min) { flags[K + "PREG_TS"] = fnum("PREG_TS") - Math.max(0, num(min)); },
                // Birth: she lays now, on her own, and the clutch goes to the nursery.
                birth: function () { lay(); },
                setPaused: function (yes) {
                    if (yes && !paused()) flags[K + "PAUSE_TS"] = now();
                    else if (!yes && paused()) {
                        flags[K + "PREG_TS"] = fnum("PREG_TS") + (now() - fnum("PAUSE_TS"));
                        flags[K + "PAUSE_TS"] = undefined;
                    }
                },
                clear: function () { flags[K + "PREG_TS"] = undefined; flags[K + "PAUSE_TS"] = undefined; flags[K + "CLUTCH"] = undefined; }
            }];
        }
    });

    // ----- Briget's emails -----
    function parse(t) { return typeof window.ParseText === "function" ? window.ParseText(t) : t; }
    function eggWord(n) { return n === 1 ? "one egg" : n === 2 ? "two eggs" : "three eggs"; }
    function kidsLine(n) {
        var s = String(flags[K + "SEXES_" + n] || "").split(",").map(Number).filter(function (x) { return x > 0; });
        if (!s.length) return "a healthy hatchling";
        var b = s.filter(function (x) { return x === 1; }).length, g = s.filter(function (x) { return x === 2; }).length, o = s.length - b - g;
        var parts = [];
        if (g) parts.push(g === 1 ? "a little princess" : g + " little princesses");
        if (b) parts.push(b === 1 ? "a little prince" : b + " little princes");
        if (o) parts.push(o === 1 ? "a little one who is a bit of both" : o + " little ones who are a bit of both");
        return parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0];
    }
    function arriveMail(n) {
        return {
            content: function () {
                return parse("Dear [pc.name],\n\n" + (n === 1
                    ? "A clutch has arrived at the nursery from Mel’Ysolte. The eggs are brass-flecked, warm, and much harder than I expected. She sent them with a very long letter on how caesseli nests must be kept, written as if to a palace staff, so the incubator is set exactly to her instructions and I turn them by hand every three hours, as she asked.\n\nI will write again the moment they hatch. Expect about two weeks."
                    : "Another clutch from Mel’Ysolte has arrived safely, with another letter of instructions. The incubator was already set. I will write again when they hatch.") + "\n\nWith love,\n\nBriget");
            },
            subject: n === 1 ? "A clutch from Mel’Ysolte" : "Another clutch has arrived",
            from: "Briget",
            fromAddress: "Briget@SteeleTech.corp",
            test: function () { return window.tnYsolteEnabled() && fnum("LAID") >= n; }
        };
    }
    function hatchMail(n) {
        return {
            content: function () {
                var one = String(flags[K + "SEXES_" + n] || "").split(",").filter(function (x) { return Number(x) > 0; }).length <= 1;
                return parse("Dear [pc.name],\n\nMel’Ysolte’s clutch has hatched! You have " + kidsLine(n) + (one ? ", healthy and very loud. The little one has" : ", all healthy and all very loud. They all have") + " their mother’s red eyes and brass-freckled scales and, I am told, their [pc.daddyMommy]’s appetite.\n\nHologram technology was used to emulate you and their mother so the little ones know their parents’ faces, but please do visit when you can. Her Majesty asked me to tell you that her heirs will expect it.\n\nWith love,\n\nBriget");
            },
            subject: n === 1 ? "Mel’Ysolte’s heirs have hatched!" : "More heirs have hatched!",
            from: "Briget",
            fromAddress: "Briget@SteeleTech.corp",
            test: function () { return window.tnYsolteEnabled() && fnum("HATCHED") >= n; }
        };
    }
    function addMail(id, entry) {
        if (window.tnMailHx[id]) return;
        window.tnMailHx[id] = entry;
        if (!window.tnMailMgr.hasEntry || !window.tnMailMgr.hasEntry(id)) window.tnMailMgr.addMailEntry(id, entry);
    }
    function ensureMail() {
        try {
            if (!window.tnMailHx || !window.tnMailMgr) return false;
            var hasF = typeof flags !== "undefined" && !!flags;
            var laid = hasF ? fnum("LAID") : 0, hatched = hasF ? fnum("HATCHED") : 0;
            for (var i = 1; i <= Math.max(1, laid); i++) addMail("tn_ysolte_eggs_arrive_" + i, arriveMail(i));
            for (var j = 1; j <= Math.max(1, hatched); j++) addMail("tn_ysolte_eggs_hatch_" + j, hatchMail(j));
            return true;
        } catch (err) { return true; }
    }
    if (!ensureMail()) {
        var mailTries = 0;
        var mailTimer = setInterval(function () { if (ensureMail() || ++mailTries >= 300) clearInterval(mailTimer); }, 200);
    }

    // ----- Breed Her -----
    function breedButton(slot, back) {
        if (due()) { addButton(slot, "Laying!", function () { layScene(back); }, "Laying!", "Her clutch is coming. Be there with her."); return; }
        if (showing()) { addDisabledButton(slot, "Breed Her", "Breed Her", "She’s carrying your clutch. Day " + (pregDays() + 1) + " of " + (GESTATION / DAY) + "."); return; }
        if (pregnant()) { addDisabledButton(slot, "Breed Her", "Breed Her", "She already carries your clutch, though it doesn’t show yet."); return; }
        if (cooling()) { addDisabledButton(slot, "Breed Her", "Breed Her", "She laid not long ago. Give her a week before you try again."); return; }
        if (!hasCock()) { addDisabledButton(slot, "Breed Her", "Breed Her", "You need a cock to breed her."); return; }
        if (taurBlock()) { addDisabledButton(slot, "Breed Her", "Breed Her", "Your body configuration makes this impossible."); return; }
        var tip = "Take her on her bunk with every intention of giving her heirs. Her eggs go to the nursery on Tavros.";
        if (catchChance() <= 0) tip += "\n\n<b>You can’t father anything right now</b> (Sterilex, or you’re sterile), so she won’t catch.";
        addButton(slot, "Breed Her", function () { breedScene(back, false); }, "Breed Her", tip);
    }
    function breedScene(back, morning) {
        open();
        var c = safe(function () { return pc.cockThatFits(800); }, -1);
        if (typeof c !== "number" || c < 0) c = safe(function () { return pc.biggestCockIndex(); }, 0);
        var bred = fnum("BRED") > 0;
        if (morning) {
            output("You roll into her coils instead of out of them, and she understands at once. Her hood flares in the dim cabin light. " + q("At thisss hour? Greedy. Good."));
        } else {
            output(q("I want to give you heirs,") + " you tell her.");
            output("\n\nMel’Ysolte goes perfectly still, the way she did on FIRST-14 when she was deciding whether you would live. Then her hood spreads wide and her forked tongue flickers out to taste the air between you. " + (bred
                ? q("Again. Yesss. A queen can never have too many.")
                : q("Do you know what you are asking, sssavior? An Overqueen does not lay for just anyone. Every egg I give is a claim on a throne.") + " Her coils are already sliding across the bunk toward you. " + q("Ask me again.")));
            if (!bred) output("\n\nYou do. She hisses something in her own tongue that sounds a lot like <i>finally</i>.");
        }
        output("\n\n" + (morning
            ? "She doesn’t hurry. She never does. Her coils tighten and loosen around you in that same slow, breathing rhythm while her forked tongue flickers along your jaw, down your throat and over your [pc.chest], tasting the sleep-warm salt of your skin. Every few flicks she pauses, as if she’s committing the taste to memory, and her clawed fingers trace idle circles over your ribs while the cabin lights are still set to night."
            : "She doesn’t hurry. She never does. Her coils slide over and around you until you’re cradled in warm, brass-freckled scales from your [pc.legOrLegs] to your shoulders, and her forked tongue flickers along your jaw, down your throat and over your [pc.chest], tasting you the way she tastes the air before a fight. Her clawed fingers trace slow circles over your ribs, light enough that you can barely feel the points, heavy enough that you never forget they’re there."));
        output("\n\nWhen she finally reaches lower, she takes her time there too. Her slit is already parted and slick, and she grinds it along the underside of your [pc.cock " + c + "] without letting you in, one long, wet stroke from base to tip and back again, until your hips are lifting off the bunk to chase her. Her hood flutters with something very close to laughter. " + q("Patience, sssavior. You are about to give a queen heirs. That should not be rushed."));
        output("\n\n" + (safe(function () { return pc.isCrotchExposed(); }, false) ? "Your [pc.cock " + c + "] is already out and" : "You strip, and your [pc.cock " + c + "] is") + " already hard by the time she has you on your back. She rises over you, a column of scales and muscle, and lowers herself onto your length slowly, her slit hot and slick and impossibly strong. She doesn’t take you so much as accept you, inch by inch, like tribute. When you’re buried to the root she sighs, long and satisfied, and her lower coils loop around your [pc.legOrLegs] and your waist and settle there.");
        output("\n\nThen she starts to move. It isn’t bouncing or grinding. Her whole body ripples, a slow wave that runs from her hood down through her hips and squeezes along your cock from base to tip, again and again, while she holds you in place and watches your face. " + q("Look at me,") + " she says, every time you try to close your eyes. " + q("I want to see my heirs’ [pc.daddyMommy] when they are made."));
        output("\n\nHer hands don’t stay idle. One clawed palm slides up your [pc.chest] to cup your jaw, turning your face back toward hers whenever it drifts, and the other braces against the bunk beside your head so she can lean closer. Her forked tongue flickers against your lips between strokes, tasting your breath and the little sounds you can’t stop making. Each time you moan, her hood twitches wider and her slit squeezes down just a little tighter, like a reward. " + q("Yesss. Let me hear it. A queen likes to know her tribute is being enjoyed."));
        output("\n\nThe pace builds so gradually you hardly notice it happening. The waves come faster, then deeper, and she starts hissing under her breath in her own language, low and rhythmic, words you can’t understand that still sound an awful lot like praise. Her claws press into your [pc.chest] just hard enough to hold you down, her coils squeeze in time with her slit, and her hood spreads wider with every stroke until it blocks out the cabin lights entirely and all you can see is her face and those molten red eyes. Sweat beads on your skin wherever her scales press against it, and the whole bunk creaks under the two of you.");
        output("\n\nThen she bends down, hood curling forward around both of your heads like a canopy, and kisses you while she rides you. It’s nothing like a human kiss: cool lips, a flicker of fangs, and that long forked tongue winding around yours and sliding deep. She keeps moving the whole time, slow and relentless beneath the kiss, until it feels like being swallowed by her from both ends at once. When she finally pulls back, her molten red eyes are darker than you’ve ever seen them.");
        output("\n\nYou last longer than you have any right to, and it still isn’t long. Every ripple of her slit drags you closer, and every time you think you might hold on she squeezes a little harder, as if she knows exactly how close you are. When she feels you start to throb she clamps down hard and holds you at the deepest point, her coils tightening all over, and you cum like that, pinned and helpless, flooding her with [pc.cum]. She shudders through her own climax with you, fangs bared and hood trembling, and doesn’t let you slip free until you’re completely spent. For a long moment the only sounds in the cabin are her hissing breath and the pounding of your own heart.");
        output("\n\nEven then she doesn’t let go. Her slit keeps rippling around you in slow, lazy pulses, milking out every last drop, and she makes a low, contented sound deep in her chest every time you twitch inside her. Her tongue flickers over your lips, your cheek, the sweat at your temple. " + q("Good,") + " she whispers, more to herself than to you. " + q("Every drop where it belongs."));
        output("\n\nAfterward she keeps you inside her, coiled around you on the bunk, one clawed hand resting low on her belly. " + q("If it takesss, you will know,") + " she murmurs. " + q("I will grow round and impossible and insist on the warmest corner of your ship. And in two weeks, I will lay."));
        output("\n\nShe doesn’t let you go for a long time. Her coils stay wrapped around you, warm and heavy, and every so often they give a slow squeeze as if she’s checking that you’re still there. She talks quietly while you rest, about the nursery on Tavros and the caesseli way of keeping a nest, about the names her clan gives the first egg of a clutch and the ones it saves for the last. Eventually her voice trails off into a contented hiss, and she simply lies there with her head on your shoulder, as if the rest of the ship can wait for its captain a little longer.");
        var caught = tryCatch();
        safe(function () { pc.orgasm(); });
        processTime(morning ? 40 : 50 + Math.floor(Math.random() * 15));
        flags[K + "BRED"] = fnum("BRED") + 1;
        dbg("bred, caught: " + caught);
        clearMenu();
        addButton(0, "Next", back || mainGameMenu);
    }
    function layScene(back) {
        open();
        var n = clutch();
        output("You find Mel’Ysolte coiled tight around a nest she has built in her bunk out of every blanket, cushion and spare thermal liner on the ship. Her hood snaps up when the door opens and only settles when she sees it’s you. " + q("Good. You came. Sssit. Here, where I can reach you."));
        output("\n\nYou sit with her through the last of it, her head in your lap and her coils squeezing your hand every time her body clenches. She doesn’t make a sound. Queens don’t, she tells you through gritted fangs. When it’s over she uncoils just enough to show you: " + (n === 1 ? "one large egg, brass-flecked and warm to the touch" : eggWord(n) + ", brass-flecked and warm to the touch, nestled together in the blankets") + ".");
        output("\n\n" + q(n === 1 ? "An heir," : "Heirs,") + " she says, and for once she sounds less like a queen than like someone who can’t quite believe it. Then she remembers herself and lifts her chin. " + q("Send " + (n === 1 ? "it" : "them") + " to your nursery. The best one you have. And tell them how to keep a caesseli nest. Properly."));
        output("\n\nThe " + (n === 1 ? "egg goes" : "eggs go") + " into a padded transport case from the ship’s stores and off to the nursery on Tavros, along with a very long letter she dictates on the spot.");
        lay();
        processTime(60);
        clearMenu();
        addButton(0, "Next", back || mainGameMenu);
    }

    // ----- Sleep With -----
    function sleepingWith() { return safe(function () { return getCrewSleepWith() === "YSOLTE"; }, false); }
    function sleepButton(slot) {
        if (sleepingWith()) addButton(slot, "No Sleep With", window.tnYsolteNoSleepWith, "Don’t Sleep With Her", "Mel’Ysolte should sleep in her own bunk.");
        else addButton(slot, "Sleep With", window.tnYsolteSleepWith, "Sleep With Her", "Ask her to share your bed at night.");
    }
    window.tnYsolteSleepWith = function () {
        open();
        if (flags[K + "ASKED_BED"] === undefined) {
            output(q("Share my bed tonight?") + " you ask. " + q("And the nights after that?"));
            output("\n\nShe considers you for a long moment. " + q("A queen sleeps alone, sssavior. That is how she wakes up a queen.") + " Her tongue flickers. " + q("But you did not come to that station for a queen. Very well. Your bed is larger than this bunk, and you are warmer than you look. I will come to you when you lie down."));
        } else {
            output("You ask her to come back to your bed at night. Her hood lifts. " + q("Missed me? Of courssse you did. I will be there."));
        }
        flags[K + "ASKED_BED"] = 1;
        safe(function () { setCrewSleepWith("YSOLTE"); }, null);
        if (!sleepingWith()) flags.CREWMEMBER_SLEEP_WITH = "YSOLTE";
        processTime(2);
        clearMenu();
        addButton(0, "Next", window.tnYsolteCabin);
    };
    window.tnYsolteNoSleepWith = function () {
        open();
        output("You tell her you’d like to sleep on your own for a while. She hisses softly, more amused than offended. " + q("As you wish. My bunk is here when you want it, and so am I."));
        safe(function () { clearCrewSleepWith("YSOLTE"); }, null);
        processTime(2);
        clearMenu();
        addButton(0, "Next", window.tnYsolteCabin);
    };
    // Called from the game's bed (pC) when she's your bed partner. Like Roo, it shows the night
    // first, then hands back to the game's own sleep with __tnYsoltePass set.
    window.tnYsolteSleep = function () {
        if (!on() || !sleepingWith()) return false;
        if (window.__tnYsoltePass) { window.__tnYsoltePass = false; return false; }
        open();
        var nights = [
            "Mel’Ysolte is already in your bed when you come in, a great spiral of brass-freckled scales taking up far more than her share. She lifts the top coil without a word and you slide in under it. She’s warm, warmer than any blanket, and when you settle she closes around you, snug but never tight, her head resting on your shoulder and her tongue flickering against your neck now and then as if to check you’re still there.",
            "She slips in after you’ve already lain down, coils whispering over the sheets until you’re surrounded. " + q("Lie still,") + " she murmurs, and arranges you exactly how she wants you, your back against her belly and one of her clawed hands resting over your heart. " + q("There. Now sleep. Your queen is keeping watch."),
            "Tonight she wants to talk, quietly, about nothing much: the hum of the ship, the way the stars looked from FIRST-14’s dead windows, the crew she used to have. Her voice gets slower and softer as she goes, and somewhere in the middle of a story about a gryvain foreman and a stolen reactor coupling, you realize you’re both drifting off."
        ];
        if (showing()) nights.push("She’s round with your clutch now, and it’s made her restless. She shifts and resettles a dozen times before she finds a way to curl that keeps her belly cradled and you pressed up against it. " + q("Feel that?") + " she whispers, guiding your hand. " + q("They know their [pc.daddyMommy] is here."));
        var last = fnum("NIGHT_LAST"), pick;
        do { pick = Math.floor(Math.random() * nights.length); } while (nights.length > 1 && pick === last);
        flags[K + "NIGHT_LAST"] = pick;
        output(nights[pick]);
        flags[K + "SLEPT_WITH"] = fnum("SLEPT_WITH") + 1;
        // Sometimes she wakes you in the morning.
        flags.YSOLTE_SLEEPWITH_DOMORNING = (safe(function () { return pc.hasGenitals(); }, false) && Math.random() < 1 / 3) ? 1 : undefined;
        clearMenu();
        addButton(0, "Next", function () { window.__tnYsoltePass = true; window.sleep(true, false); });
        return true;
    };
    window.tnYsolteWake = function () {
        flags.YSOLTE_SLEEPWITH_DOMORNING = undefined;
        open();
        output("You wake to a slow, steady squeeze, her coils tightening and relaxing around you like the ship breathing. Mel’Ysolte’s face is right over yours, molten red eyes half-lidded, tongue flickering against your lips. " + q("Good morning, sssavior. You sleep like the dead. I have been awake for an hour, deciding what to do with you."));
        output("\n\nHer body is pressed against yours, and from the warmth and wetness against your [pc.crotch], she has clearly made up her mind.");
        clearMenu();
        var canBreed = hasCock() && !taurBlock() && !pregnant() && !cooling();
        if (canBreed) addButton(0, "Breed Her", function () { breedScene(mainGameMenu, true); }, "Breed Her", "Give her what she woke you up for, and maybe an heir with it." + (catchChance() <= 0 ? "\n\n<b>You can’t father anything right now</b>, so she won’t catch." : ""));
        else addButton(0, "Let Her", window.tnYsolteWakeLet, "Let Her", "Let her have her way with you.");
        addButton(1, "Get Up", window.tnYsolteWakeUp, "Get Up", "Kiss her and get up. The ship needs its captain.");
    };
    window.tnYsolteWakeLet = function () {
        open();
        var ck = hasCock(), both = ck && safe(function () { return pc.hasVagina(); }, false);
        output("You let her. She rewards you with a kiss first, which is something she rarely bothers with: a long, cool, unhurried press of her lips against yours, her forked tongue slipping between them to curl against your own. When she pulls back her eyes are bright and pleased. " + q("Good. A wise subject does not argue with their queen before breakfast."));
        output("\n\nThen she slides down your body in one long, unhurried motion, her coils keeping you exactly where she wants you. Smooth scales whisper over your [pc.chest] and your [pc.belly], and her tongue follows them, flicking over your [pc.nipples] until they stiffen, tasting the hollow of your throat and the line of your ribs. Every few inches she pauses to press the flat of her snout against you and breathe in, slow and deep, as if she’s memorizing you all over again. She takes her time, as if she has the whole morning and fully intends to use it.");
        output("\n\nShe stops when her face is level with your [pc.crotch] and breathes you in, slow and deep, her tongue flickering just short of touching you. " + (ck
            ? "Your [pc.cockNounSimple] twitches toward her, already hard from her coils and the kiss, and she watches it do it with open amusement. " + q("Eager. Good.")
            : "You’re already wet from her coils and the kiss, and she can taste it in the air. Her hood flares. " + q("Eager. Good.")));
        output("\n\n" + (ck
            ? "Then she puts that famous caesseli mouth to work. Her long tongue wraps around your [pc.cockNounSimple] from root to tip, coiling tight like the rest of her, and she takes you all the way down without a moment’s effort. Her throat is cool at first and then not cool at all, rippling around you in the same slow waves her coils use, squeezing and releasing, squeezing and releasing. She doesn’t bob her head or hurry; she simply holds you there and lets her throat do the work, her red eyes fixed on your face the whole time." + (both ? " One clawed hand drifts lower while she works, the backs of her knuckles stroking along your [pc.vagina] until you’re dripping onto her scales too." : "")
            : "Then she puts that famous caesseli mouth to work. Her forked tongue parts your [pc.vagina] and slides deep, one tip curling against your inner walls while the other flicks your [pc.clit] in quick, teasing strokes, in ways nothing with only one tip could manage. Her lips seal around you, cool against your heat, and she hums low in her throat until you feel it all the way up your spine. Every so often she draws back to lap at you in long, flat strokes, then dives back in deeper than before."));
        output("\n\nThe rhythm settles into something slow and merciless. " + (ck
            ? "Her throat ripples around your [pc.cockNounSimple] in long, rolling pulls while her tongue tightens and loosens along the shaft, never letting you forget it’s there."
            : "Her tongue curls and strokes inside you in long, rolling waves while her lips keep up a steady, gentle suction on your [pc.clit].") + " Her clawed hands settle on your hips, holding them flat against the bunk, thumbs rubbing small idle circles into your skin. Now and then she hums, low and deep, and the vibration runs straight through you until your toes curl. The cabin is quiet except for the ship’s hum, the wet sounds of her mouth and your own ragged breathing.");
        output("\n\nYou try to lift your hips and find you can’t. Her coils hold you down, firm and patient, squeezing in time with her mouth, so the only thing you can do is lie there and take it. Every time you get close she slows, pulls back, lets her tongue go lazy, and watches your face from between your [pc.thighs] until the edge fades. " + q("Not yet,") + " she murmurs against you. " + q("A queen decides when."));
        output("\n\nShe does it twice more before she finally decides. When she does, she doesn’t let up for a second. " + (ck
            ? "She swallows you to the root and keeps you there, throat milking you in long, rippling pulls, until you’re gasping and arching against her scales and cumming hard down her throat. She swallows every drop of [pc.cum] and keeps sucking, gently, until you’re too sensitive to bear it, and only then does she let you slide free."
            : "Both tips of her tongue curl deep inside you and work in opposite directions while her lips suck at your [pc.clit], until you’re gasping and arching against her scales and cumming all over her face. She drinks down your [pc.girlCum] and keeps licking, gently, until you’re too sensitive to bear it."));
        output("\n\nIt goes on longer than you think it can. Aftershocks roll through you one after another while she keeps you pinned, and each one makes her hood ripple with satisfaction. By the time she finally stops, your [pc.legOrLegs] are trembling and you’re not entirely sure you remember your own name. She lifts her head slowly, licking her lips, and looks very pleased with herself indeed.");
        output("\n\nAfterward she rests her chin on your stomach and looks up at you along the length of your body, tongue flickering lazily to catch the last taste of you from her lips. Her coils loosen at last, one by one, but she doesn’t move away. For a while neither of you does; the ship hums, the cabin lights warm toward day, and her tail tip taps a slow, satisfied rhythm against your side. Her scales are warm now from your body, and she seems in no hurry to give that warmth back.");
        output("\n\nFinally she licks her lips one last time and stretches, long and slow, every coil rippling from her hood to the tip of her tail. " + q("There. Now you may get up.") + " She pauses, considering you. " + q("Breakfast first, though. A queen does not let her subjects work on an empty stomach."));
        safe(function () { pc.orgasm(); });
        processTime(30);
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    };
    window.tnYsolteWakeUp = function () {
        open();
        output("You kiss the tip of her snout and tell her the ship needs its captain. She sighs as if you’ve broken her heart, but she unwinds, one coil at a time, and lets you go. " + q("Tonight, then. I will remember."));
        processTime(5);
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    };

    window.tnYsolteEggs = {
        pregnant: pregnant,
        showing: showing,
        clutch: clutch,
        catchChance: catchChance,
        breedButton: breedButton,
        sleepButton: sleepButton,
        sleepingWith: sleepingWith,
        cabinLine: function () {
            if (!pregnant()) return "";
            if (due()) return "\n\nShe’s coiled around a nest of every blanket on the ship, and she doesn’t look up. Her clutch is coming.";
            if (showing()) return "\n\nHer belly is round and heavy with your clutch, and she keeps one hand on it while she talks.";
            return "";
        }
    };
})();

window.tnYsolteUnrecruit = function () {
    clearOutput();
    clearBust();
    showBust("OVERQUEEN");
    if (typeof showName === "function") showName("Mel’Ysolte");
    author("William");
    output("You tell her the bunk is hers only while she chooses it.\n\nShe lifts her hood. <i>“Then I return to the station. The maintenance storage, where you found me. Come there when you want your queen again.”</i>\n\nHer coils gather, and she is gone from the ship.");
    flags.YSOLTE_CREWMEMBER = 0;
    flags.YSOLTE_RECRUIT_ASK = 0;
    try { if (getCrewSleepWith() === "YSOLTE") clearCrewSleepWith("YSOLTE"); } catch (e) {}
    if (typeof chars !== "undefined" && chars.YSOLTE) delete chars.YSOLTE;
    clearMenu();
    addButton(0, "Next", mainGameMenu, "Next", "She has left the ship.");
};

window.tnYsolteInstall = function () {
    if (typeof chars === "undefined" || typeof flags === "undefined" || typeof addButton !== "function") return;
    if (flags.YSOLTE_CREWMEMBER !== 1 || !window.tnYsolteEnabled()) return;
    if (chars.YSOLTE && typeof chars.YSOLTE.isCrew === "function") return;
    var no = function () { return false; };
    chars.YSOLTE = {
        a: "Ysolte",
        short: "Ysolte",
        nameDisplay: function () { return "Mel’Ysolte"; },
        getClassName: function () { return "OverqueenYsolte"; },
        isCrew: function () { return flags.YSOLTE_CREWMEMBER === 1 && window.tnYsolteEnabled(); },
        isRecruited: function () { return flags.YSOLTE_CREWMEMBER === 1 && window.tnYsolteEnabled(); },
        freeRent: false,
        processTime: function () {},
        hasPerk: no,
        hasVagina: function () { return true; },
        isPregnant: no,
        hasWombPregnancy: no,
        fertility: function () { return 0; },
        vaginalCapacity: function () { return 800; },
        crewBlurb: function (slot) {
            if (!this.isCrew()) return "";
            addButton(slot, "Ysolte", window.tnYsolteCabin, "Mel’Ysolte", "The Overqueen is aboard and takes a crew slot.");
            return "\n\nMel’Ysolte has a bunk of her own. Her coils fill it. She counts toward your crew.";
        }
    };
};
(function tnInstallYsolte() {
    if (typeof chars === "undefined" || typeof flags === "undefined" || typeof addButton !== "function") {
        setTimeout(tnInstallYsolte, 400);
        return;
    }
    window.tnYsolteInstall();
    if (!window.tnYsolteWatch) window.tnYsolteWatch = setInterval(window.tnYsolteInstall, 1000);
})();


