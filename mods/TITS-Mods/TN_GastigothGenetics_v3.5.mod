Name: Gastigoth Genetics
Author: Neston
# TN_GastigothGenetics - NestPatcher mod (TiTS 0.9.169), Modv3.5
# Dr. Arno Kramer's maternity ward at the Penal Station Gastigoth: a "Genetics" button in the
# Visitors Lobby, next to the Terminal, once you've met the warden. Kramer gene edits babies on
# the way (sex, race, eyes, hair, skin). Free for the babies the station bred for you (Tam-Tam,
# Khorgan, Sam); 10,000 for babies an inmate sired in Steele (Kaska, Dr. Badger, Zaalt, R.K. Lah); 15,000 credits for anyone else's. Rahn eggs from Breedwell can't be changed.
# The ward is in TN_GastigothGenetics_v3.5.js; the editing itself is Nursery IVF's
# (TN_NurseryIVF_v3.3.js), the same as Dr. Lessau's on Uveto.
# Toggle: Options -> Android Mods / TN Mod Settings -> "Gastigoth Genetics".

# --- Visitors Lobby: the Genetics button beside the Terminal ---
Replace [content_gastigoth.js]:
(addButton(0,"Terminal",window.sexHaverTerminalTime,"Terminal","Take a look at the prisoner selection menu."),!1)
With:
(addButton(0,"Terminal",window.sexHaverTerminalTime,"Terminal","Take a look at the prisoner selection menu."),window.tnGastGenetics&&window.tnGastGenetics.lobbyButton(1),!1)
