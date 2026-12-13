/* TN Buttslut + Implant-tastic fix for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Fixes a bug in the base game, not in any mod.

   The bug: with both the Buttslut perk and the Implant-tastic perk (Dr. Badger's silicone),
   the two perks fight over the same 18 points of butt size.
   - Buttslut grows your butt a little each day until its natural size (buttRatingRaw) is 18.
   - Implant-tastic turns natural growth into silicone every day: it moves size from
     buttRatingRaw into buttRatingMod.
   When Implant-tastic moves Buttslut's own 18 points into silicone, the natural size drops,
   Buttslut grows it back the next day, Implant-tastic converts that too, and so on, so your
   butt grows forever (reported by a player). On 0.9.169 the same two lines instead count the
   Buttslut 18 twice, so a butt bigger than 18 loses up to 18 sizes when it converts.

   The fix: while you have Buttslut, the butt part of Implant-tastic's daily conversion only
   ever converts what is above Buttslut's 18. The 18 itself stays natural, so Buttslut has
   nothing to regrow, and nothing above 18 is lost. Everything else Implant-tastic does (lips,
   breasts, hips) is the game's own, untouched. Without Buttslut, nothing changes at all.

   A butt that already grew from the bug keeps its size; this only stops new growth.
   Shrink it with the save editor or a reducing item if you want it smaller.
   Safe to remove: it stores nothing in your save.
*/
(function () {
  "use strict";
  var FLOOR = 18; // Buttslut's floor (the game's buttRatingRawMin with Buttslut)
  var MSG = /smuggling basketballs|butt mass has converted into silicone/i;

  function hasButtslut(e) {
    try { return !!(e && typeof e.hasPerk === "function" && e.hasPerk("Buttslut")); } catch (x) { return false; }
  }

  // Remove the game's butt paragraph from the conversion text.
  function dropButtText(t) {
    if (typeof t !== "string" || !t) return t;
    return t.split("\n\n").filter(function (p) { return !MSG.test(p); }).join("\n\n");
  }

  function wrap(orig) {
    var fixed = function (e) {
      if (!hasButtslut(e)) return orig.apply(this, arguments);
      var raw0 = Number(e.buttRatingRaw) || 0;
      var mod0 = Number(e.buttRatingMod) || 0;
      var se0 = e.getStatusEffect && e.getStatusEffect("Nym-Foe Injections");
      var v2had = !!se0, v20 = se0 ? se0.value2 : 0;

      var out = orig.apply(this, arguments);

      // Undo whatever the game did to the butt, then do it right.
      var se = e.getStatusEffect && e.getStatusEffect("Nym-Foe Injections");
      var floor = FLOOR;
      try { floor = Math.max(FLOOR, Number(e.buttRatingRawMin()) || 0); } catch (x) {}
      var excess = raw0 - floor;
      var text = dropButtText(out);
      if (excess > 0) {
        e.buttRatingRaw = floor;
        e.buttRatingMod = mod0 + excess;
        if (se) {
          var modMin = 0;
          try { modMin = Number(e.buttRatingModMin()) || 0; } catch (x) {}
          se.value2 = e.buttRatingMod - modMin;
        }
        if (e === window.pc) {
          var msg = "There is more bounce from your bottom as your [pc.butts] tighten to the point where you feel like you are smuggling basketballs back there. <b>Your extra butt mass has converted into silicone!</b>";
          text = text ? text + "\n\n" + msg : msg;
        }
      } else {
        e.buttRatingRaw = raw0;
        e.buttRatingMod = mod0;
        if (se) se.value2 = v2had ? v20 : 0;
      }
      return text;
    };
    fixed.__tnButtslutFix = true;
    fixed.__tnOrig = orig;
    return fixed;
  }

  function install() {
    var cur = window.implantasticSiliconeConversion;
    if (typeof cur !== "function") return false;
    if (!cur.__tnButtslutFix) window.implantasticSiliconeConversion = wrap(cur);
    return true;
  }

  window.tnButtslutImplantFix = { install: install, wrap: wrap, FLOOR: FLOOR };
  if (!install()) {
    var tries = 0;
    var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
  }
  // Keep it in place if anything puts the game's own function back later.
  setInterval(install, 5000);
})();
