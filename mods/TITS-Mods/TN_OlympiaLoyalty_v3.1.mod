Name: Olympia's Loyalty
Author: Neston
# TN_OlympiaLoyalty - NestPatcher mod (TiTS 0.9.168 / 0.9.169), Modv3.1
# Dr. Teyaal wired Olympia's reward loop to the Sidewinder, so in the base game she won't
# leave it. Her "Current Work" talk says she'd rewrite those parameters if she could.
# This mod lets Steele help her do it:
#   - Talk > "Your Code" (after hearing Current Work). Tech Specialists can always do it;
#     Smugglers and Kineticists need 20+ Intelligence; Mercenaries are locked out.
#   - Steele only opens Teyaal's lock. Olympia writes the new parameters herself and
#     ties her loyalty to Steele, not to a ship. Optional "Test It" sex scene afterwards
#     (biped, taur and naga versions).
#   - Afterwards she follows Steele to any ship, unless Steele tells her to stay with
#     another ship Steele owns (or the Sidewinder): her menu gets a "Posting" button.
#   - The "won't leave the Sidewinder" blocks (hangar, selling, Kiro's ship swap) lift.
# Toggle: Options -> Android Mods -> "Olympia's Loyalty". Off, the Your Code button hides;
# a finished reprogram stays.
# Needs TN_OlympiaLoyalty_v3.2.js (or the older v3.1.js). Flags: TN_OLYMPIA_WORK_TALK, TN_OLYMPIA_LOYAL,
# TN_OLYMPIA_STAY (ship she stays with), TN_OLYMPIA_LASTSHIP, TN_OLYMPIA_MOVES.
# Minified names are @@wildcards@@, so it doesn't depend on the game version's names.
# The ship-event patch leaves "if(olympia.isRecruited()){" alone, so Roo Crew's patch still finds it.

# --- Ship events: our handler decides first once she's reprogrammed (main.js) ---
Replace [main.js]:
{if(!(pc_ship instanceof @@sw@@.@@swg@@)&&olympia.isCrew())return window.olympiaIsSidewinderOnly(),!0;if(pc_ship instanceof @@sw@@.@@swg@@&&!olympia.isCrew())return window.olympiaComesBackWithSidewinder(),!0}
With:
{var tnOlyEv=window.tnOlympiaShipEvent?window.tnOlympiaShipEvent():void 0;if(!0===tnOlyEv)return!0;if(!1!==tnOlyEv){if(!(pc_ship instanceof @@sw@@.@@swg@@)&&olympia.isCrew())return window.olympiaIsSidewinderOnly(),!0;if(pc_ship instanceof @@sw@@.@@swg@@&&!olympia.isCrew())return window.olympiaComesBackWithSidewinder(),!0}}

# --- The Sidewinder can be abandoned once she's free (main.js, Sidewinder ship class) ---
Replace [main.js]:
{key:"canAbandon",value:function(){return!olympia.isCrew()}}
With:
{key:"canAbandon",value:function(){return!olympia.isCrew()||!(!window.tnOlympiaFree||!window.tnOlympiaFree())}}

# --- Hangar: the Sidewinder can be swapped or sold; the ship she stays on can't be sold (main.js) ---
Replace [main.js]:
{key:"canAbandonShip",value:function(e){return!e.hasPerk("No Sell")&&!(olympia.isCrew()&&e instanceof @@g@@.@@gg@@)}}
With:
{key:"canAbandonShip",value:function(e){return!e.hasPerk("No Sell")&&!(olympia.isCrew()&&e instanceof @@g@@.@@gg@@&&!(window.tnOlympiaFree&&window.tnOlympiaFree()))&&!(window.tnOlympiaKeeps&&window.tnOlympiaKeeps(e))}}

# --- Kiro's ship swap, both spots (main.js) ---
Replace [main.js]:
olympia.isCrew()&&pc_ship instanceof @@k@@.@@kg@@?addDisabledButton(2,"Kiro’s"
With:
!(window.tnOlympiaFree&&window.tnOlympiaFree())&&olympia.isCrew()&&pc_ship instanceof @@k@@.@@kg@@?addDisabledButton(2,"Kiro’s"

Replace [main.js]:
olympia.isCrew()&&pc_ship instanceof @@k@@.@@kg@@?addDisabledButton(1,"Replace"
With:
!(window.tnOlympiaFree&&window.tnOlympiaFree())&&olympia.isCrew()&&pc_ship instanceof @@k@@.@@kg@@?addDisabledButton(1,"Replace"

# --- Her main menu: Posting button, and share her Talk menu (content_follower) ---
Replace [content_follower.js]:
;addButton(14,"Back",mainGameMenu)}()}function @@talk@@(){var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];clearOutput(),olympia.showAll()
With:
;window.tnOlympiaMenuButtons&&window.tnOlympiaMenuButtons(),addButton(14,"Back",mainGameMenu)}()}window.tnOlympiaTalk=function(x){return @@talk@@(x)};function @@talk@@(){var e=arguments.length>0&&void 0!==arguments[0]&&arguments[0];clearOutput(),olympia.showAll()

# --- Talk menu: remember Current Work, and add Your Code (content_follower) ---
Replace [content_follower.js]:
addButton(2,"Current Work",@@work@@,"Current Work",
With:
addButton(2,"Current Work",window.tnOlympiaWork?window.tnOlympiaWork(@@work@@):@@work@@,"Current Work",

Replace [content_follower.js]:
addButton(5,"Clothes?",@@clothes@@,"Clothes?","Ask Olympia about her current attire."),addButton(14,"Back"
With:
addButton(5,"Clothes?",@@clothes@@,"Clothes?","Ask Olympia about her current attire."),window.tnOlympiaTalkButtons&&window.tnOlympiaTalkButtons(),addButton(14,"Back"
