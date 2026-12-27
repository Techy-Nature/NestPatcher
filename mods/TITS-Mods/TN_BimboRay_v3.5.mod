Name: Bimbo Ray
Author: Neston
# TN_BimboRay - NestPatcher mod (TiTS 0.9.169 / 0.9.170 / 0.9.171), Modv3.5
# Rewire Dr. Badger's Bimbo Raygun (Tech Specialist, or Smuggler/Kineticist with 30 INT) so it
# zaps both Penny and Dr. Badger, and turn bimbo Dr. Badger in to the Penal Station Gastigoth.
# These are the hooks in the game's own scenes; everything else is in TN_BimboRay_v3.5.js.
# Toggle: Options -> Android Mods / TN Mod Settings -> "Bimbo Ray".

# --- Dr. Badger's lab: "Zap Her!" also shows with the rewired gun (slot 6, where the greyed
#     out Job button would be; not while her Penny reward is waiting) ---
Replace [content_tarkus.js]:
-2===flags.BADGER_QUEST?addButton(6,"Zap Her!",
With:
-2===flags.BADGER_QUEST||window.tnBimboRay&&window.tnBimboRay.canZapBadger()?addButton(6,"Zap Her!",

# --- The zap scene: a new opening when it's the rewired gun ---
Replace [content_tarkus.js]:
flags.BADGER_QUEST=-3,pc.isBimbo()?(output("<i>“Hey there!”</i> you say brightly
With:
window.tnBimboRay&&window.tnBimboRay.beforeZap(),flags.BADGER_QUEST=-3,window.tnBimboRay&&window.tnBimboRay.badgerOpening()?void 0:pc.isBimbo()?(output("<i>“Hey there!”</i> you say brightly

# --- The zap scene's end: the rewired gun keeps Penny's dose, or is spent if she's done ---
Replace [content_tarkus.js]:
output("\n\nThat reminds you though, the gun she gave you is used up now
With:
window.tnBimboRay&&window.tnBimboRay.ending()||output("\n\nThat reminds you though, the gun she gave you is used up now

# --- Her reward for zapping Penny: Steele keeps the rewired gun ---
Replace [content_tarkus.js]:
output("\n\nAt the same time she takes the bimbo raygun she gave you, presumably so she can either recharge it for next time or break it down again for parts.")
With:
window.tnBimboRay&&window.tnBimboRay.rewardGun()||output("\n\nAt the same time she takes the bimbo raygun she gave you, presumably so she can either recharge it for next time or break it down again for parts.")

# --- Gastigoth: a note in bimbo Dr. Badger's prisoner file ---
Replace [content_gastigoth.js]:
output("\n\nConvicted of: Assault, Drug Manufacturing, Drug Trafficking, Illegal Mind Control, Indecent Exposure, Kidnapping, Possession of Unlicensed Technology, Racketeering, and Unlicensed Medical Practices."),
With:
output("\n\nConvicted of: Assault, Drug Manufacturing, Drug Trafficking, Illegal Mind Control, Indecent Exposure, Kidnapping, Possession of Unlicensed Technology, Racketeering, and Unlicensed Medical Practices."),window.tnBimboRay&&window.tnBimboRay.profileNote(),
