Name: Beth's Slaves (a slave works your Beth's shift for double pay)
Author: TN
# TN_BethsSlaves (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Lets Steele bring one of their slaves (the slyveren slavebreaker, the Blue Viper from Snake
# Collars, Sera once she's your slave, or any other slave the game or a mod adds; never Reaha)
# to work a Turn Tricks shift at Beth's Busty Broads. With a slave working beside you, the
# shift pays double.
# Needs TN_BethsSlaves_v3.3.js, which holds the menu button and the text. Without the .js file
# (or with the mod switched off) every patch below falls back to the game's own behavior.
# @@x@@ is a NestPatcher wildcard, so the blocks match the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.

# BethsSlaves part 1 of 5: the freelance "How much are you putting on offer?" menu gets a Bring Slave button
Replace [content_tavros.js]:
"Everything","Why be fussy? Whatever the client wants, within reason."))}function @@g@@(){var
With:
"Everything","Why be fussy? Whatever the client wants, within reason.")),"function"==typeof window.tnBethsSlaveMenu&&window.tnBethsSlaveMenu("freelance")}function @@g@@(){var

# BethsSlaves part 2 of 5: the licensed shift menu gets the same button
Replace [content_tavros.js]:
"Rooms","See if you can’t get in on the action of the downstairs rooms.")}function @@m@@(){var
With:
"Rooms","See if you can’t get in on the action of the downstairs rooms."),"function"==typeof window.tnBethsSlaveMenu&&window.tnBethsSlaveMenu("licensed")}function @@m@@(){var

# BethsSlaves part 3 of 5: licensed shift pay (women and femboys) doubles with a slave working
Replace [content_tavros.js]:
she smiles.")),@@a@@>0&&output("\n\nYou have been paid "+@@a@@+" credits for your efforts."),pc.credits+=@@a@@,@@c@@(360,@@t@@)
With:
she smiles.")),@@a@@="function"==typeof window.tnBethsSlavePay?window.tnBethsSlavePay(@@a@@,@@t@@,"licensed"):@@a@@,@@a@@>0&&output("\n\nYou have been paid "+@@a@@+" credits for your efforts."),pc.credits+=@@a@@,@@c@@(360,@@t@@)

# BethsSlaves part 4 of 5: freelance shift pay for a woman (the first of two identical spots)
Replace [content_tavros.js]:
you did for it.”</i>"))),@@t@@>0&&output("\n\nYou have been paid "+@@t@@+" credits for your efforts."),pc.credits+=@@t@@,@@c@@(360,@@n@@)
With:
you did for it.”</i>"))),@@t@@="function"==typeof window.tnBethsSlavePay?window.tnBethsSlavePay(@@t@@,@@n@@,"freelance"):@@t@@,@@t@@>0&&output("\n\nYou have been paid "+@@t@@+" credits for your efforts."),pc.credits+=@@t@@,@@c@@(360,@@n@@)

# BethsSlaves part 5 of 5: freelance shift pay for a femboy (the same text; part 4 changed the first spot, so this finds the second)
Replace [content_tavros.js]:
you did for it.”</i>"))),@@t@@>0&&output("\n\nYou have been paid "+@@t@@+" credits for your efforts."),pc.credits+=@@t@@,@@c@@(360,@@n@@)
With:
you did for it.”</i>"))),@@t@@="function"==typeof window.tnBethsSlavePay?window.tnBethsSlavePay(@@t@@,@@n@@,"freelance"):@@t@@,@@t@@>0&&output("\n\nYou have been paid "+@@t@@+" credits for your efforts."),pc.credits+=@@t@@,@@c@@(360,@@n@@)
