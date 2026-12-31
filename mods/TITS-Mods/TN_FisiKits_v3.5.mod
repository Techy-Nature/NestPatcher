Name: Fisianna's Kits
Author: Claude for Neston
# TN_FisiKits - NestPatcher mod (TiTS 0.9.169 and 0.9.171), Modv3.5
# Needs TN_FisiKits_v3.5.js (the pregnancy, scenes and pictures). Load this .mod first, then the .js.
# Fisianna can get pregnant when Steele cums in her while she's in heat: Breed Her (Breeder's
# Bliss, or her own heat with Fisianna's Heat Cycle), her heat ambush, and Vaginal during her
# HeatRutCycle heat. This file adds the hooks the .js needs:
#   - Fisianna's plaza greeting: her news, her belly and her birth news
#   - Fisianna's menu: hands the .js her menu (for Back) and adds Her Belly / Our Kits (slot 8)
#   - Breed Her and her heat ambush: a pregnancy roll
#   - Vaginal: a pregnancy roll while she's in her HeatRutCycle heat
# Every hook does nothing when the .js is off or missing. Works with or without
# TN_FisiHeatCycle_v3.3.mod in either load order (no needle overlaps).
# Needles use @@name@@ wildcards for minified names so they match PC and Android builds.

# FisiKits part 1 of 4: greeting lines, and hand the .js Fisianna's own menu
Replace [content_tavros.js]:
processTime(1),function @@o@@(){var @@a@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];if(clearMenu(),
With:
window.tnFisiKits&&window.tnFisiKits.greet(),processTime(1),function @@o@@(){var @@a@@=arguments.length>0&&void 0!==arguments[0]&&arguments[0];window.tnFisiKits&&window.tnFisiKits.hook(@@o@@);if(clearMenu(),

# FisiKits part 2 of 4: Her Belly / Our Kits in Fisianna's menu (slot 8)
Replace [content_tavros.js]:
addButton(14,"Leave",(function(){clearOutput(),author("Lkynmbr24"),fisianna.showAll(),clearMenu(),void 0!==flags.FISI_LOVER?(output("You rise up from the park bench
With:
window.tnFisiKits&&window.tnFisiKits.menu(),addButton(14,"Leave",(function(){clearOutput(),author("Lkynmbr24"),fisianna.showAll(),clearMenu(),void 0!==flags.FISI_LOVER?(output("You rise up from the park bench

# FisiKits part 3 of 4: Breed Her and her heat ambush can knock her up
Replace [content_tavros.js]:
void 0===flags.FISI_TIMES_BREED&&pc.inventory.removeItemByClass("BreedersBliss",2),IncrementFlag("FISI_TIMES_BREED")
With:
window.tnFisiKits&&window.tnFisiKits.bred(),void 0===flags.FISI_TIMES_BREED&&pc.inventory.removeItemByClass("BreedersBliss",2),IncrementFlag("FISI_TIMES_BREED")

# FisiKits part 4 of 4: Vaginal can knock her up while she's in her HeatRutCycle heat
Replace [content_tavros.js]:
IncrementFlag("FISI_TIMES_VAG"),IncrementFlag("FISI_TIMES_SEXED"),flags.FISI_LAST_SEXED=GetGameTimestamp();var @@t@@=@@e@@;
With:
IncrementFlag("FISI_TIMES_VAG"),IncrementFlag("FISI_TIMES_SEXED"),flags.FISI_LAST_SEXED=GetGameTimestamp();var @@t@@=@@e@@;window.tnFisiKits&&window.tnFisiKits.vaginal(@@e@@);
