Name: Kaede Watches
Author: Neston
# TN_KaedeWatches - NestPatcher mod (TiTS 0.9.169 / 0.9.170), Modv3.3
# "Like to Watch?" (slot 3) in Anno & Kaede's threesome menus, next to Fuck Them, Service Kaede
# and Watch: Steele fucks Anno while Kaede watches. The scene is in TN_KaedeWatches_v3.3.js.
#   - Steele Tech on Tarkus (Anno's shop), Anon's bar on Tavros, Kaede's room on Canadia Station.
# Toggle: Options -> Android Mods -> "Kaede Watches".
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.

# --- Steele Tech on Tarkus: Anno & Kaede at the counter (content_tarkus.js) ---
Replace [content_tarkus.js]:
addButton(2,"Watch",(function(){return @@watch@@(!0)})),addButton(14,"Leave",@@leave@@)}
With:
addButton(2,"Watch",(function(){return @@watch@@(!0)})),window.tnKaedeWatchesButton&&window.tnKaedeWatchesButton("shop"),addButton(14,"Leave",@@leave@@)}

# --- Anon's bar on Tavros: Anno & Kaede in a booth (content_follower.js) ---
Replace [content_follower.js]:
addButton(2,"Watch",(function(){return window.annoxKaedeWatch(!1)})),addButton(14,"Leave",(function(){return window.annoxKaedeLeave(!1)}))}
With:
addButton(2,"Watch",(function(){return window.annoxKaedeWatch(!1)})),window.tnKaedeWatchesButton&&window.tnKaedeWatchesButton("bar"),addButton(14,"Leave",(function(){return window.annoxKaedeLeave(!1)}))}

# --- Kaede's room on Canadia Station: Anno comes over (content_vesperia.js) ---
Replace [content_vesperia.js]:
addButton(1,"Service Kaede",@@service@@),addButton(2,"Watch",@@watch@@)}
With:
addButton(1,"Service Kaede",@@service@@),addButton(2,"Watch",@@watch@@),window.tnKaedeWatchesButton&&window.tnKaedeWatchesButton("room")}
