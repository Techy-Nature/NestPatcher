Name: Nursery IVF
Author: TN
# TN_NurseryIVF (Modv3.3) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Adds an Upgrades button (slot 2) to Briget's menu at the Tavros nursery: a sperm and egg
# storage freezer (20,000 credits, or fit the cordless one from Tarkus for free) and an IUI suite
# (50,000 credits). Needs TN_NurseryIVF_v3.3.js, which also adds the Bio-Sciences room, the
# Tarkus find and Bianca's IVF and gene tailoring. Part 2 adds Gene Edit to Dr. Lessau's menu on
# Uveto. Parts 3 and 4 add the "no changes to rahn eggs" contract clause to the Breedwell
# induction (Quaelle, or the doh'rahn who replaces her). Without the .js file these blocks do nothing.
# @@x@@ is a NestPatcher wildcard, so the block matches the PC and Android builds.
#
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# NurseryIVF part 1 of 4: Upgrades in Briget's menu
Replace [content_tavros.js]:
addButton(1,"Nursery",@@yw@@,"Nursery","Discuss the nursery’s status and functions with its head nurse.");
With:
addButton(1,"Nursery",@@yw@@,"Nursery","Discuss the nursery’s status and functions with its head nurse.");window.tnNurseryIVFBriget&&window.tnNurseryIVFBriget(2);

# NurseryIVF part 2 of 4: Gene Edit in Dr. Lessau's menu (Uveto). Works with or without
# Shelly's Cure Quest, which patches the same line earlier in enabled.txt.
Replace [content_uveto.js]:
She’s got some unique issues he might be able to help with."),
With:
She’s got some unique issues he might be able to help with."),window.tnNurseryIVFLessau&&window.tnNurseryIVFLessau(),

# NurseryIVF part 3 of 4: Quaelle's induction, as she hands over the surrogacy contract (pods).
# Nest's ask: the Breedwell contract forbids any change to rahn pregnancies.
Replace [content_tavros.js]:
willing to help the rahn with their great effort!”</i>"),processTime(3),addButton(0,"Sign",(function(){return @@yh@@("pods sign")
With:
willing to help the rahn with their great effort!”</i>"),window.tnNIVFRahnClause&&window.tnNIVFRahnClause("quaelle"),processTime(3),addButton(0,"Sign",(function(){return @@yh@@("pods sign")

# NurseryIVF part 4 of 4: the doh'rahn's short induction (female and herm), when she has
# replaced Quaelle. Both lines start the same, so this matches the first (female) one, and
# the herm one is the next block.
Replace [content_tavros.js]:
once you’ve actually delivered them. Got it? Great.”</i>"),output("\n\nShe returns to her monitor before you can respond."),void 0===flags.BREEDWELL_STATUS_BREEDER&&(flags.BREEDWELL_STATUS_BREEDER=1),addButton(14,
With:
once you’ve actually delivered them. Got it? Great.”</i>"),window.tnNIVFRahnClause&&window.tnNIVFRahnClause("dohrahn"),output("\n\nShe returns to her monitor before you can respond."),void 0===flags.BREEDWELL_STATUS_BREEDER&&(flags.BREEDWELL_STATUS_BREEDER=1),addButton(14,

Replace [content_tavros.js]:
once you’ve actually delivered them. Got it? Great.”</i>"),output("\n\nShe returns to her monitor before you can respond."),void 0===flags.BREEDWELL_STATUS_BREEDER&&(flags.BREEDWELL_STATUS_BREEDER=1),void 0===flags.BREEDWELL_STATUS_DONATOR
With:
once you’ve actually delivered them. Got it? Great.”</i>"),window.tnNIVFRahnClause&&window.tnNIVFRahnClause("dohrahn"),output("\n\nShe returns to her monitor before you can respond."),void 0===flags.BREEDWELL_STATUS_BREEDER&&(flags.BREEDWELL_STATUS_BREEDER=1),void 0===flags.BREEDWELL_STATUS_DONATOR
