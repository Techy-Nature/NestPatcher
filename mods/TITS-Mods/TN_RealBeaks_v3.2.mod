# TN_RealBeaks (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Makes a beak a real beak: hard keratin tips on the upper and lower halves, soft,
# flexible inner edges, and no teeth, instead of the game's "beak-like muzzle".
# Needs TN_RealBeaks_v3.3.js (or the older v3.2.js) (the settings and the text). Without the .js file these
# blocks show the game's own text, so nothing changes.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
#
#   1. Appearance: after "a bird-like face, complete with an ivory beak", describe
#      the hard tips and soft inner edges (the .js also stops beaks counting as
#      muzzles, so the game's "more like a muzzle, retaining lips and teeth" line
#      no longer shows).
#   2. The avian face transformation says you got a real beak.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 Android files.

# RealBeaks part 1 of 2: the appearance screen
Rep [main.js]:
" a bird-like face, complete with "+@@ns@@.@@m@@.indefiniteArticle(@@c@@.lipColor)+" beak":(@@you@@?"Your"
W:
" a bird-like face, complete with "+@@ns@@.@@m@@.indefiniteArticle(@@c@@.lipColor)+" beak"+(window.tnRealBeakFace?window.tnRealBeakFace(@@c@@,@@you@@):""):(@@you@@?"Your"

# RealBeaks part 2 of 2: the avian face transformation
Rep [main.js]:
output(" After all has settled down, you’re left with a... beak? Except it doesn’t feel like one at all. Checking it out, you discover that what at first glance appear to be sharp, menacing edges, are in fact thin, yet soft lips and you still have teeth, even if they are hidden from view. Convenient - while looking like a proper beak, it won’t impede your ability to do things with your mouth! <b>You now have a beak-like muzzle!</b>")
W:
output(window.tnRealBeakTf?window.tnRealBeakTf("game"," After all has settled down, you’re left with a... beak? Except it doesn’t feel like one at all. Checking it out, you discover that what at first glance appear to be sharp, menacing edges, are in fact thin, yet soft lips and you still have teeth, even if they are hidden from view. Convenient - while looking like a proper beak, it won’t impede your ability to do things with your mouth! <b>You now have a beak-like muzzle!</b>"):" After all has settled down, you’re left with a... beak? Except it doesn’t feel like one at all. Checking it out, you discover that what at first glance appear to be sharp, menacing edges, are in fact thin, yet soft lips and you still have teeth, even if they are hidden from view. Convenient - while looking like a proper beak, it won’t impede your ability to do things with your mouth! <b>You now have a beak-like muzzle!</b>")
