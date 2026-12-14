Name: Nursery IVF
Author: TN
# TN_NurseryIVF (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Adds an Upgrades button (slot 2) to Briget's menu at the Tavros nursery: a sperm and egg
# storage freezer (20,000 credits, or fit the cordless one from Tarkus for free) and an IUI suite
# (50,000 credits). Needs TN_NurseryIVF_v3.3.js, which also adds the Bio-Sciences room, the
# Tarkus find and Bianca's IVF and gene tailoring. Without the .js file this block does nothing.
# @@x@@ is a NestPatcher wildcard, so the block matches the PC and Android builds.
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# NurseryIVF part 1 of 1: Upgrades in Briget's menu
Replace [content_tavros.js]:
addButton(1,"Nursery",@@yw@@,"Nursery","Discuss the nursery’s status and functions with its head nurse.");
With:
addButton(1,"Nursery",@@yw@@,"Nursery","Discuss the nursery’s status and functions with its head nurse.");window.tnNurseryIVFBriget&&window.tnNurseryIVFBriget(2);
