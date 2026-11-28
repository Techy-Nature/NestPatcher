Name: Steele Leads (Anyxine)
Author: Neston
# TN_AnyxineLeads - NestPatcher mod (TiTS 0.9.169), Modv3.1
# A dominant-Steele version of each of Anyxine's scenes. Nothing is removed: every new
# version is an extra button beside the original it mirrors. She keeps her voice (teasing,
# foul-mouthed, secretly sweet) and stays a willing, eager partner; Steele asks first and
# she can say stop.
#   - Sauna (first time): "Take Charge" beside Go Further / Stay Chaste.
#   - Her question afterwards: "Yes, Switch" beside Yes / No (unlocks Sex like Yes does).
#   - Office: "Take Charge" (6th button) once Sex is unlocked: Desk Duty, Oil Her Down,
#     Over the Desk (cock), In Her Chair (On the Rug for taurs), Against the Glass (after a date).
#   - Kaede threesome: "You Lead" beside Introduce / Sure.
#   - Sweaty after-workout visit: "Take Charge" beside Next.
#   - Milking: a Let Her / Take Charge choice first.
#   - A.I. Cores: "Claim It" beside Alt.Reward (still hands over the cores).
#   - Dinner date, Wait For Her Kiss: "Pin Her". Her place: "Have Her Kneel".
#   - Kiss Her > Prone Bone / Cowgirl Her are already Steele-led in the base game.
# Toggle: Options -> Android Mods -> "Steele Leads (Anyxine)". Off, the extra buttons go away.
# Needs TN_AnyxineLeads_v1.0.js (the scenes). Flags: TN_ANYX_LED, TN_ANYX_SWITCH,
# TN_ANYX_LED_SAUNA, TN_ANYX_GLASS.

# --- Hand the scenes her office menu's Leave and greeting (content_uveto) ---
Replace [content_uveto.js]:
addButton(14,"Leave",@@u@@)}function @@u@@(){void 0===flags.ANYXINE_OFFICE_LEFT?
With:
addButton(14,"Leave",@@u@@)}window.tnAnyxLeave=function(){return @@u@@()};function @@u@@(){void 0===flags.ANYXINE_OFFICE_LEFT?

Replace [content_uveto.js]:
processTime(4),@@q@@()}function @@d@@(){var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(clearOutput(),anyxine.header(),author("Savin"),e)output("Anyxine taps expectantly
With:
processTime(4),@@q@@()}window.tnAnyxGreet=function(){return @@d@@(!0)};function @@d@@(){var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(clearOutput(),anyxine.header(),author("Savin"),e)output("Anyxine taps expectantly

# --- Office menu: Take Charge ---
Replace [content_uveto.js]:
addButton(e++,"Sex",@@a@@,"Sex","Have this big, dommy lizard put you in your place again."):
With:
(addButton(e++,"Sex",@@a@@,"Sex","Have this big, dommy lizard put you in your place again."),window.tnAnyx&&window.tnAnyx.officeButton(5)):

# --- Her question after the sauna: Yes, Switch ---
Replace [content_uveto.js]:
clearMenu(),addButton(0,"Yes",@@b@@,"Yes","You sure didn’t expect that kind of reaction out of Anyxine
With:
clearMenu(),window.tnAnyx&&window.tnAnyx.yesButton(2),addButton(0,"Yes",@@b@@,"Yes","You sure didn’t expect that kind of reaction out of Anyxine

# --- Sauna: Take Charge ---
Replace [content_uveto.js]:
addButton(1,"Stay Chaste",@@h@@,"Stay Chaste","Don’t pursue a sexual relationship with Anyxine - at least not right now.")}
With:
addButton(1,"Stay Chaste",@@h@@,"Stay Chaste","Don’t pursue a sexual relationship with Anyxine - at least not right now."),window.tnAnyx&&window.tnAnyx.saunaButton(2)}

# --- Kaede threesome: You Lead (first time, then repeats) ---
Replace [content_uveto.js]:
addButton(1,"Don’t",@@k@@,"Don’t","Kaede doesn’t need to have her ass broke open by a big lizard dick today."),!0)
With:
addButton(1,"Don’t",@@k@@,"Don’t","Kaede doesn’t need to have her ass broke open by a big lizard dick today."),window.tnAnyx&&window.tnAnyx.kaedeButton(2,!0),!0)

Replace [content_uveto.js]:
addButton(1,"Another Time",@@s@@,"Another Time","Take a rain check"),!0)
With:
addButton(1,"Another Time",@@s@@,"Another Time","Take a rain check"),window.tnAnyx&&window.tnAnyx.kaedeButton(2,!1),!0)

# --- Sweaty after-workout visit: Take Charge ---
Replace [content_uveto.js]:
IncrementFlag("ANYXINE_WORSHIP");var e=0;addButton(e++,"Next",
With:
IncrementFlag("ANYXINE_WORSHIP");var e=0;window.tnAnyx&&window.tnAnyx.worshipButton(1);addButton(e++,"Next",

# --- Milking: Let Her / Take Charge ---
Replace [content_uveto.js]:
!function(){clearOutput(),anyxine.header(),author("Savin"),pc.createStatusEffect("AnyxineMilkiesCD")
With:
!function tnAnyxMilk(){if(window.tnAnyx&&window.tnAnyx.milkAsk(tnAnyxMilk))return;clearOutput(),anyxine.header(),author("Savin"),pc.createStatusEffect("AnyxineMilkiesCD")

# --- A.I. Cores reward: Claim It ---
Replace [content_uveto.js]:
addButton(2,"Alt.Reward",@@v@@,"Alt.Reward","You could think of some things more valuable to you than money... like Anyx pleasuring <b>you</b> for once."):
With:
(addButton(2,"Alt.Reward",@@v@@,"Alt.Reward","You could think of some things more valuable to you than money... like Anyx pleasuring <b>you</b> for once."),window.tnAnyx&&window.tnAnyx.coresButton(3)):

# --- Dinner date, Wait For Her Kiss: Pin Her ---
Replace [content_uveto.js]:
addButton(1,"Footjob",@@j@@,"Footjob","Anyxine wants to wrap her chitinous feet around your cock and see how far she can push you.")}
With:
addButton(1,"Footjob",@@j@@,"Footjob","Anyxine wants to wrap her chitinous feet around your cock and see how far she can push you."),window.tnAnyx&&window.tnAnyx.couchButton(2)}

# --- Her place: Have Her Kneel ---
Replace [content_uveto.js]:
"Blow Her","You want an even tastier sausage in your mouth."),
With:
"Blow Her","You want an even tastier sausage in your mouth."),window.tnAnyx&&window.tnAnyx.placeButton(2),
