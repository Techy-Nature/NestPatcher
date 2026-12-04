Name: Goopleroozer
Author: Techy-Nest
# v3.2 (2026-12-04): if the Goopleroozer is still standing when Corellah Dova falls, it rolls
#   off with Feruze still stuck inside and roams the Gyre on Dhaal. Beat it there to free Feruze,
#   recruit the goo, or both. Needs TN_Goopleroozer_v3.2.js (and TN_FeruzeCrew_v3.2.js to hire
#   Feruze afterwards). The needle below adds the goo to the Gyre's random encounter list. It
#   uses an @@e@@ wildcard for the list's minified name, so it should match PC and Android.

Replace [content_dhaal.js]:
@@e@@.push(window.encounterZaikaGangersRouter),@@e@@.push(window.encounterZaikaGangersRouter),flags.SOPHORA_INTRO
With:
@@e@@.push(window.encounterZaikaGangersRouter),@@e@@.push(window.encounterZaikaGangersRouter),window.tnGoopStreetPush&&window.tnGoopStreetPush(@@e@@),flags.SOPHORA_INTRO
