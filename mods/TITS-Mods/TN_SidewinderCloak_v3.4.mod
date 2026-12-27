Name: Sidewinder Cloak
Author: Claude for Neston
# v3.4 (2026-12-27): hooks for TN_SidewinderCloak_v3.4.js. A Cloak button in the ship's Fly menu
#   (Choose Destination, slot 6) while Steele flies the Sidewinder, and a cloak check on the
#   game's 1-in-10 random space encounter. Rescue and distress messages (tryProcTravelEvent) are
#   rolled after this and are left alone. Hunt is left alone. @@x@@ names stand for minified names.

Replace [main.js]:
addButton(14,"Back",@@QT@@)}else window.kiroAutojoin()}
With:
window.tnCloakFlyButton&&window.tnCloakFlyButton(6),addButton(14,"Back",@@QT@@)}else window.kiroAutojoin()}

Replace [main.js]:
else if(0===rand(10)&&"Tavros"!==e)return @@dd@@.m.prepCombat(),weightedRand(@@SC@@(e))(),void setTravelEventsDisabled(!0);
With:
else if(0===rand(10)&&"Tavros"!==e){var tnCk=window.tnCloakRoll?window.tnCloakRoll(@@SC@@(e),e):null;if(tnCk!==!1)return @@dd@@.m.prepCombat(),(tnCk||weightedRand(@@SC@@(e)))(),void setTravelEventsDisabled(!0)}

Replace [main.js]:
addButton(0,"Next",(function(){return @@C@@("Tavros")}))};switch(e){case"Tavros":skipShipToRoom(
With:
addButton(0,"Next",(function(){return @@C@@("Tavros")}))};window.tnCloakTravel&&window.tnCloakTravel(e);switch(e){case"Tavros":skipShipToRoom(
