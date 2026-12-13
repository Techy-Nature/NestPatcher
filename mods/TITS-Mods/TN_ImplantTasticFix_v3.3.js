/* TN Implant-tastic fix for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Fixes a bug in the base game, not in any mod: Implant-tastic (Dr. Badger's silicone)
   together with Buttslut, or with Hips Don't Lie.

   The bug: Buttslut grows your butt, and Hips Don't Lie your hips, a little each day until
   the natural size (buttRatingRaw / hipRatingRaw) is 18. Implant-tastic turns natural growth
   into silicone every day: it moves size from the natural rating into the modifier
   (buttRatingMod / hipRatingMod).
   - When Implant-tastic moves the perk's own 18 points into silicone, the natural size drops,
     the perk grows it back the next day, Implant-tastic converts that too, and so on, so your
     butt or hips grow forever (reported by a player).
   - On 0.9.169 the same lines instead count the 18 twice, so a butt or hips bigger than 18
     lose up to 18 sizes when they convert (40 becomes 22). The hip part also subtracts a
     Bimboleum hip bonus where it should add it, so hips can shrink further.

   The fix: while you have Buttslut (butt) or Hips Don't Lie (hips), that part of
   Implant-tastic's daily conversion only converts what is above the perk's 18. The 18 itself
   stays natural, so the perk has nothing to regrow, and nothing above 18 is lost. Everything
   else Implant-tastic does (lips, breasts, and the part without its perk) is the game's own.
   Without either perk, nothing changes at all.

   A butt or hips that already grew from the bug keep their size; this only stops new growth.
   Shrink them with the save editor or a reducing item if you want them smaller.
   Safe to remove: it stores nothing in your save.
   (Was TN_ButtslutImplantFix_v3.3.js before it covered hips; that name was never released.)
*/
(function () {
  "use strict";
  var FLOOR = 18; // the perks' floor (the game's buttRatingRawMin / hipRatingRawMin)
  var PARTS = [
    { perk: "Buttslut", raw: "buttRatingRaw", mod: "buttRatingMod", rawMin: "buttRatingRawMin", modMin: "buttRatingModMin", tracker: "value2",
      text: /smuggling basketballs|butt mass has converted into silicone/i,
      msg: "There is more bounce from your bottom as your [pc.butts] tighten to the point where you feel like you are smuggling basketballs back there. <b>Your extra butt mass has converted into silicone!</b>" },
    { perk: "Hips Don't Lie", raw: "hipRatingRaw", mod: "hipRatingMod", rawMin: "hipRatingRawMin", modMin: "hipRatingModMin", tracker: "value1",
      text: /sturdy strut|hip size has converted into silicone/i,
      msg: "Following a sturdy strut, the sides of your [pc.hips] do not change in appearance, but it certainly <i>feels</i> like they are wider. <b>Your growth in hip size has converted into silicone!</b>" }
  ];

  function has(e, perk) {
    try { return !!(e && typeof e.hasPerk === "function" && e.hasPerk(perk)); } catch (x) { return false; }
  }
  function num(f, e) { try { return Number(f.call(e)) || 0; } catch (x) { return 0; } }

  function wrap(orig) {
    var fixed = function (e) {
      var parts = PARTS.filter(function (p) { return has(e, p.perk); });
      if (!parts.length) return orig.apply(this, arguments);
      var se0 = e.getStatusEffect && e.getStatusEffect("Nym-Foe Injections");
      var before = parts.map(function (p) {
        return { raw: Number(e[p.raw]) || 0, mod: Number(e[p.mod]) || 0, had: !!se0, tr: se0 ? se0[p.tracker] : 0 };
      });

      var out = orig.apply(this, arguments);

      // Undo whatever the game did to these parts, then do it right.
      var se = e.getStatusEffect && e.getStatusEffect("Nym-Foe Injections");
      var paras = typeof out === "string" && out ? out.split("\n\n") : [];
      parts.forEach(function (p, i) {
        var b = before[i];
        paras = paras.filter(function (t) { return !p.text.test(t); });
        var floor = Math.max(FLOOR, num(e[p.rawMin], e));
        var excess = b.raw - floor;
        if (excess > 0) {
          e[p.raw] = floor;
          e[p.mod] = b.mod + excess;
          if (se) se[p.tracker] = e[p.mod] - num(e[p.modMin], e);
          if (e === window.pc) paras.push(p.msg);
        } else {
          e[p.raw] = b.raw;
          e[p.mod] = b.mod;
          if (se) se[p.tracker] = b.had ? b.tr : 0;
        }
      });
      return paras.join("\n\n");
    };
    fixed.__tnImplantTasticFix = true;
    fixed.__tnOrig = orig;
    return fixed;
  }

  function install() {
    var cur = window.implantasticSiliconeConversion;
    if (typeof cur !== "function") return false;
    if (!cur.__tnImplantTasticFix) window.implantasticSiliconeConversion = wrap(cur);
    return true;
  }

  window.tnImplantTasticFix = { install: install, wrap: wrap, FLOOR: FLOOR };
  if (!install()) {
    var tries = 0;
    var iv = setInterval(function () { if (install() || ++tries > 600) clearInterval(iv); }, 500);
  }
  // Keep it in place if anything puts the game's own function back later.
  setInterval(install, 5000);
})();
