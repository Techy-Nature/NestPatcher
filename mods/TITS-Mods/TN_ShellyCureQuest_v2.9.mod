Name: Shelly Cure Quest
Author: Neston
# Two routes to cure Shelly of her endless Ovilium eggs: Dr. Lash (Tarkus) or Dr. Lessau (Uveto).
# Needs Shelly-Custom-Talk-Menu.js (and ShellyShop.mod) loaded first. List this mod after them in enabled.txt.
# Starts from Shelly's existing "Cure?" talk option (5+ trust), which sets flags.TN_SHELLY_CURE_DISCUSSION.
# Dr. Lash and Dr. Lessau get their buttons from two small anchors below (TiTS 0.9.166 bundles). Test on a backup save first.
# Lessau's egg step needs one of each small egg color from Shelly's Assist: brightly-colored, pink, blue and white.
# All progress is stored in flags.TN_SCQ_* and survives saving and loading.
# Android Mods > Shelly Cure Quest has a setting for whether Dr. Lash's sterilization also removes Steele's genitals.
# Once she's cured, her cabin Sex menu opens: First Time, then Make Love (affection 5+), She Rides, Eat Her Out, Her Mouth and Grind.
# Scenes support bipedal, taur and naga Steele, herms, cockvines and cunt-snakes. Sex scenes written by Techy-Nest.
# v3.2 (2026-12-04): Double Dick in her Sex menu (slot 5), her pussy and her ass at once, for a Steele with two or more cocks (needs TN_MultiDick_v3.2.js). Written by Neston.
# Cured busts come from TN_ShellyCureBusts.js. List it before this mod in enabled.txt. Without it she keeps her old busts.
# 2026-10-26: hooks for TN_ShellyFamily.mod (pill line, conception, pregnant text and busts). Harmless without it.
# 2026-11-02 (Modv2.8 fix): Dr. Lessau now sees the eggs. The inventory check read pc.inventory as an array, but the game keeps items in pc.inventory.storage.
# 2026-11-11 (Modv2.9): Make Love and She Rides get Steele's body lines from TN_SteeleBody_v2.9.js (prehensile cock finds her g-spot and clit; suula venom doubles her pleasure). Harmless without it.

# Dr. Lash's lab menu (Novahome): quest buttons go in free slots from 7 up.
Replace [content_tarkus.js]:
window.bothriocQuestActive()&&window.bothriocQuestDoctorButton(4,"Lash"),addButton(14,"Back",mainGameMenu)}
With:
window.bothriocQuestActive()&&window.bothriocQuestDoctorButton(4,"Lash"),window.tnShellyCureDoctorButtons&&window.tnShellyCureDoctorButtons("lash",7),addButton(14,"Back",mainGameMenu)}

# Dr. Lessau's main menu (Steele Tech, Uveto): quest buttons follow his own buttons.
Replace [content_uveto.js]:
She’s got some unique issues he might be able to help with."),addButton(14,"Leave",mainGameMenu)}
With:
She’s got some unique issues he might be able to help with."),window.tnShellyCureDoctorButtons&&(e=window.tnShellyCureDoctorButtons("lessau",e)),addButton(14,"Leave",mainGameMenu)}

Add JS:
(function () {
  "use strict";
  var MOD_ID = "tn-shelly-cure-quest";

  // Player setting (Android Mods > Shelly Cure Quest): does Dr. Lash's sterilization also remove Steele's genitals?
  // On by default, as in the design script. Saved per device, like the mod menu's own toggles.
  var NULLIFY_KEY = "tn.shellyCure.nullifyGenitals";
  function nullifyGenitals() {
    try { return window.localStorage.getItem(NULLIFY_KEY) !== "false"; } catch (err) { return true; }
  }
  function setNullifyGenitals(on) {
    try { window.localStorage.setItem(NULLIFY_KEY, on ? "true" : "false"); } catch (err) {}
  }

  var LASH_PRICE = 50000;
  var LASH_PC_PRICE = 10000;
  var LESSAU_PRICE = 15000;
  var HOUR = 60;
  var DAY = 24 * HOUR;

  // ---------- small helpers ----------

  function enabled() {
    if ((window.tnModMenuActive===true&&typeof window.isTnModEnabled==="function") && !window.isTnModEnabled(MOD_ID)) return false;
    if (typeof window.tnShellyModEnabled === "function" && !window.tnShellyModEnabled()) return false;
    return typeof flags !== "undefined";
  }
  function f(name) { return flags["TN_SCQ_" + name]; }
  function num(name) { return Number(flags["TN_SCQ_" + name]) || 0; }
  function setF(name, value) { flags["TN_SCQ_" + name] = value; }
  function shellyOnCrew() { return typeof flags !== "undefined" && flags.TN_SHELLY_CREW === 1; }
  function questOpen() { return flags.TN_SHELLY_CURE_DISCUSSION === 1 && !f("FAILED") && !f("CURED"); }

  function now() {
    if (typeof GetGameTimestamp === "function") return GetGameTimestamp();
    var d = typeof days === "number" ? days : 0;
    var h = typeof hours === "number" ? hours : 0;
    var m = typeof minutes === "number" ? minutes : 0;
    return d * DAY + h * HOUR + m;
  }
  function hoursLeft(due) { return Math.max(1, Math.ceil((due - now()) / HOUR)); }
  function passTime(mins) { if (mins && typeof processTime === "function") processTime(mins); }
  function roll(percent) { var r = typeof rand === "function" ? rand(100) : Math.floor(Math.random() * 100); return r < percent; }
  function pick(list) { return list[typeof rand === "function" ? rand(list.length) : Math.floor(Math.random() * list.length)]; }
  function p() { return Array.prototype.slice.call(arguments).join("\n\n"); }
  function say(text) { return "<i>“" + text + "”</i>"; }

  // Webpack modules for TiTS 0.9.166 (main.js): 36956 = ChildManager (kd), 31317 = StatTracking (s).
  var gameModules = {};
  function gameModule(id) {
    if (gameModules[id]) return gameModules[id];
    var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
    if (!chunks || typeof chunks.push !== "function") return null;
    var req = null;
    chunks.push([[9912600 + (id % 1000)], {}, function (r) { req = r; }]);
    if (typeof req !== "function") return null;
    try { gameModules[id] = req(id); } catch (err) { return null; }
    return gameModules[id];
  }

  function credits() { return Number(pc.credits) || 0; }
  function spend(amount) { pc.credits = Math.max(0, credits() - amount); }

  function kidCount() {
    try {
      var cm = gameModule(36956);
      if (cm && cm.kd && typeof cm.kd.numChildren === "function") return Number(cm.kd.numChildren()) || 0;
    } catch (err) {}
    try {
      var st = gameModule(31317);
      if (st && st.s && typeof st.s.getStat === "function") {
        return (Number(st.s.getStat("pregnancy/total births")) || 0) + (Number(st.s.getStat("pregnancy/total sired")) || 0);
      }
    } catch (err2) {}
    try {
      if (typeof StatTracking !== "undefined" && typeof StatTracking.getStat === "function") return (Number(StatTracking.getStat("pregnancy/total births")) || 0) + (Number(StatTracking.getStat("pregnancy/total sired")) || 0);
    } catch (err3) {}
    return 0;
  }
  function pcIntelligence() { try { return Number(pc.intelligence()) || 0; } catch (err) { return 0; } }
  function pcInfertile() {
    try { return pc.hasPerk("Perma-Sterile") || (pc.fertility() <= 0 && pc.virility() <= 0); } catch (err) { return false; }
  }

  function onTarkus() {
    try { if (typeof getPlanetName === "function") return /tarkus/i.test(String(getPlanetName())); } catch (err0) {}
    try {
      if (typeof rooms !== "undefined" && typeof shipLocation !== "undefined" && rooms[shipLocation]) {
        return /tarkus/i.test(String(rooms[shipLocation].planet || ""));
      }
    } catch (err) {}
    try { if (typeof getPlanetName === "function") return /tarkus/i.test(String(getPlanetName())); } catch (err2) {}
    return false;
  }
  function shipName() {
    try { if (typeof pc_ship !== "undefined" && pc_ship && (pc_ship.short || pc_ship.name)) return "the " + (pc_ship.short || pc_ship.name); } catch (err) {}
    return "your ship";
  }
  function gearName() {
    try { if (pc.armor && pc.armor.longName && !/nothing/i.test(pc.armor.longName)) return pc.armor.longName; } catch (err) {}
    try { if (pc.upperUndergarment && pc.upperUndergarment.longName && !/nothing/i.test(pc.upperUndergarment.longName)) return pc.upperUndergarment.longName; } catch (err2) {}
    return "clothes";
  }
  function hasWings() { try { return typeof pc.hasWings === "function" ? pc.hasWings() : pc.wingType && pc.wingType !== GLOBAL.TYPE_HUMAN; } catch (err) { return false; } }
  function faceIs(names) {
    try { for (var i = 0; i < names.length; i++) if (GLOBAL[names[i]] !== undefined && pc.faceType === GLOBAL[names[i]]) return true; } catch (err) {}
    return false;
  }
  function yammiAboard() { try { return chars.YAMMI && chars.YAMMI.isCrew && chars.YAMMI.isCrew(); } catch (err) { return false; } }
  function workday() { var h = typeof hours === "number" ? hours : 12; return h >= 9 && h < 17; }

  function giveKey(name, desc) {
    try { if (typeof pc.hasKeyItem === "function" && !pc.hasKeyItem(name)) pc.createKeyItem(name, 0, 0, 0, 0, desc); } catch (err) {}
  }
  function dropKey(name) {
    try { if (typeof pc.hasKeyItem === "function" && pc.hasKeyItem(name)) pc.removeKeyItem(name); } catch (err) {}
  }

  // The player's items. In TiTS 0.9.16x pc.inventory is an ItemStorage object and the items live in
  // pc.inventory.storage. (Treating pc.inventory itself as an array found nothing, so Dr. Lessau
  // never saw Shelly's eggs and the healing items for the blood draw never showed up.)
  function invList() {
    var inv = (typeof pc !== "undefined" && pc) ? pc.inventory : null;
    if (!inv) return [];
    if (Array.isArray(inv.storage)) return inv.storage;
    if (Array.isArray(inv)) return inv;
    return [];
  }
  function className(it) {
    try { return typeof it.getClassName === "function" ? it.getClassName() : ""; } catch (err) { return ""; }
  }
  // Take one of the item at list index idx, using the game's own remover when it has one.
  function takeOne(idx) {
    var list = invList();
    var it = list[idx];
    if (!it) return;
    var cls = className(it);
    if (cls && pc.inventory && typeof pc.inventory.removeItemByClass === "function") {
      try { pc.inventory.removeItemByClass(cls, 1); return; } catch (err) { console.error("[Shelly Cure]", err); }
    }
    if (it.quantity > 1) it.quantity--; else list.splice(idx, 1);
  }

  // Healing items for the blood draw: [game class names, name pattern as a fallback].
  // Bianca sells the field surgeon's kit (FSrgKit, "a kit of medical spray"). The old pattern matched
  // any "medipen" instead (Priapin, Lactaid, the Treatment...), so it could use up the wrong item.
  function findItem(kind) {
    var list = invList();
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || !(it.quantity > 0)) continue;
      if (kind[0].indexOf(className(it)) >= 0) return i;
      var name = (it.shortName || "") + " " + (it.longName || "");
      if (kind[1].test(name)) return i;
    }
    return -1;
  }
  // Shelly's Assist gives one random small egg (content_tavros.js oviliumEggReward): four colors to collect.
  // Class names checked against TiTS 0.9.168: SmallEgg, EggPinkSmall, EggBlueSmall, EggWhiteSmall.
  var EGG_KINDS = [["SmallEgg", "brightly-colored"], ["EggPinkSmall", "pink"], ["EggBlueSmall", "blue"], ["EggWhiteSmall", "white"]];
  function eggIndex(cls) {
    var list = invList();
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (it && className(it) === cls && it.quantity > 0) return i;
    }
    return -1;
  }
  function missingEggs() {
    var out = [];
    for (var i = 0; i < EGG_KINDS.length; i++) if (eggIndex(EGG_KINDS[i][0]) < 0) out.push(EGG_KINDS[i][1]);
    return out;
  }
  function takeEggs() {
    for (var i = 0; i < EGG_KINDS.length; i++) {
      var idx = eggIndex(EGG_KINDS[i][0]);
      if (idx >= 0) takeOne(idx);
    }
  }
  var POULTICE = [["HealingPoultice"], /healing poultice/i];
  var MEDKIT = [["FSrgKit"], /field surgeon/i];
  function useItem(pattern) {
    var i = findItem(pattern);
    if (i >= 0) takeOne(i);
  }

  // ---------- shared scene plumbing ----------

  function shellyScene() {
    clearOutput();
    if (typeof clearBust === "function") clearBust();
    if (typeof showBust === "function") showBust(curedBustName(false) || (window.tnShellyBustName ? window.tnShellyBustName(false) : "SHELLY"));
    showName("Shelly");
    author("Neston");
  }
  function lashScene() {
    clearOutput();
    if (typeof doctorlash !== "undefined" && doctorlash && typeof doctorlash.showAll === "function") doctorlash.showAll();
    else showName("Doctor Lash");
    author("Neston");
  }
  function lessauScene() { clearOutput(); if (typeof showBust === "function") showBust("DR_LESSAU"); showName("Doctor Lessau"); author("Neston"); }
  function next(fn, label, tip) { clearMenu(); addButton(0, label || "Next", fn, label || "Next", tip || ""); }
  function toTalk() { if (typeof window.tnShellyTalkMenu === "function") window.tnShellyTalkMenu(); else mainGameMenu(); }
  function toCabin() { if (typeof window.tnShellyCabin === "function") window.tnShellyCabin(); else mainGameMenu(); }
  function toShipDock() {
    // Lab scenes end "back at the ship": put Steele at the ship's docking room when the game exposes it.
    // skipToRoom only moves Steele; mainGameMenu then draws that room's menu and movement buttons.
    // (Without it the old scene text and Continue button stayed on screen, so Steele looked stuck.)
    try { if (typeof skipToRoom === "function" && typeof getShipRoom === "function" && getShipRoom()) skipToRoom(getShipRoom()); }
    catch (err) { console.warn("[Shelly Cure] couldn't move to the ship", err); }
    mainGameMenu();
  }
  function recover(minutesFromNow, msg) { setF("RECOVER_UNTIL", now() + minutesFromNow); setF("RECOVER_MSG", msg); }
  function recovering() { return now() < num("RECOVER_UNTIL"); }

  // ---------- Shelly's changes once cured ----------

  function applyShellyCure(kind) {
    setF("CURED", kind);
    var s = typeof chars !== "undefined" ? chars.SHELLY : null;
    if (!s) return;
    try {
      if (kind === "lash") {
        s.hairColor = "dark brown";
        if ("fertilityRaw" in s) s.fertilityRaw = 0;
      } else if (kind === "blue") {
        s.hairColor = "dark brown";
        if (GLOBAL.TYPE_HUMAN !== undefined) { s.earType = GLOBAL.TYPE_HUMAN; s.tailType = GLOBAL.TYPE_HUMAN; }
        s.tailCount = 0;
      }
    } catch (err) { console.warn("[Shelly Cure] Could not update Shelly's body:", err); }
  }

  // Perma-Sterile: fertility and virility always read 0, whatever implants or transformatives do.
  function enforceSterile() {
    if (typeof pc === "undefined" || !pc || typeof pc.hasPerk !== "function" || !pc.hasPerk("Perma-Sterile")) return;
    if (pc.__tnScqSterile) return;
    try {
      Object.defineProperty(pc, "fertility", { value: function () { return 0; }, writable: true, configurable: true, enumerable: false });
      Object.defineProperty(pc, "virility", { value: function () { return 0; }, writable: true, configurable: true, enumerable: false });
      Object.defineProperty(pc, "__tnScqSterile", { value: true, writable: true, configurable: true, enumerable: false });
    } catch (err) { console.warn("[Shelly Cure] Could not lock Perma-Sterile:", err); }
  }
  function sterilizePC() {
    try { if (!pc.hasPerk("Perma-Sterile")) pc.createPerk("Perma-Sterile", 0, 0, 0, 0, "Dr. Lash sterilized you permanently. Fertility and virility transformatives and implants do nothing."); } catch (err) {}
    if (nullifyGenitals()) {
      try {
        if (pc.cocks && pc.cocks.length && typeof pc.removeCock === "function") pc.removeCock(0, pc.cocks.length);
        if (pc.vaginas && pc.vaginas.length && typeof pc.removeVagina === "function") pc.removeVagina(0, pc.vaginas.length);
        if ("balls" in pc) pc.balls = 0;
      } catch (err2) { console.warn("[Shelly Cure] Could not nullify genitals:", err2); }
    }
    enforceSterile();
  }

  // =====================================================================
  //  DR. LASH ROUTE
  //  LASH stage: 1 asked Lash, 2 pitched to Shelly, 3 Shelly thinking, 4 she said no (after 3 days,
  //  Lash Again? puts her back at 3 for a fresh roll),
  //  5 she said yes but Steele refused sterilization, 6 waiting at airlock for Tarkus,
  //  7 backed out in the lab (pay Lash to continue), 8 done.
  // =====================================================================

  function lashAsk() {
    lashScene();
    var smart = pcIntelligence() >= 15;
    var t = p(
      "You explain about your crewmate, Shelly Brunel, and how you were hoping that he could reverse the effects of some early reproductive-mods that she took quite a while ago.",
      "Dr. Lash looks at you blankly as you speak, seemingly disinterested, until he finally says " + say("It’s not going to be free if I do. And it will depend on the nature of said reproductive mods. What did she take.") + " His visage is hard, and his voice flat, like he’s not expecting anything to come of this- or maybe he is, but he’s not looking forward to what it is. Despite his harshness, you soldier on, figuring you started to ask, you might as well explain.",
      "So you do. You tell him about Shelly’s eggs, and the fact they don’t go away, and he writes down what you’re saying on an electronic tablet. You then explain about the bunny ears, cotton candy blue colored hair, and blue cotton tail.",
      "He blinks. " + say("This sounds... oddly familiar. You do know what you’re explaining is the result of both Ovilium and Laquine ears, correct?"),
      "You shake your head, and blink at him, saying you didn’t know that.",
      say("Yes, well. With that in mind, if I do this, she will be permanently infertile- and I mean that, if she regrows other genitals, she still will be unable to reproduce. The nature of these two mods is to remove the ability to procreate and instead change the body such that it creates eggs from the female ovaries instead of using them for live birth procreation. Laquines have a sterility plague...")
    );
    if (smart) {
      t += " You nod along with his explanation, and continue listening. " + say("If the Ovilium ended up giving her laquine features, she may need more of a fertility treatment to restore her fertility- not that I’d want to anyway. We don’t need more modded humans in this universe, period. If you want to do this, it will be 50k credits- but I will need her here, to see her, gather samples, and then create a cure that will also permanently remove her specific brand of fertility and virility. This is something you should most definitely sit with and make sure you’re actually sure.") + " You nod, and sigh, wondering whether you should leave or ask him something else.";
    } else {
      t += " You... kind of zone out at this point, and ask whether he can do the procedure or not. He scoffs, and says, " + say("Yes. Though it will cost you 50k credits. I don’t do my work for free.");
    }
    output(t);
    setF("LASH", 1);
    next(mainGameMenu);
  }

  function lashPitch() {
    shellyScene();
    output(p(
      "You explain about Dr. Lash’s cure, which includes a removal of the eggs. Unfortunately, you explain, in addition, it also will permanently remove her fertility and virility.",
      "Shelly’s face hardens. " + say("You think I haven’t tried the side-effects of what I sell? Sterilex doesn’t work either, to remove the eggs! I still have ovaries, and they still make eggs, just not at the same rate. I’ve tried that.") + " You explain this isn’t temporary- this is actually permanent. If she regrows other genitals, they will do nothing for her ability to reproduce. She will still be unable to have children.",
      "...Shelly looks- a bit horrified. She blinks at you, shocked. " + say("Since when did you not want kids? You’re a Steele! Unless... you just don’t want ME having kids?")
    ));
    setF("LASH", 2);
    setF("SCORE", 0); setF("WRONG", 0); setF("USED", ""); setF("PC_STERILE_ASKED", 0); setF("ROLL", undefined);
    clearMenu();
    addButton(0, "That’s It", lashThatsIt, "That’s It", "You definitely don’t want her having kids.");
    addButton(1, "That’s Not It", lashNotIt, "That’s Not It", "You want her having kids, you’re just wanting it for a different reason.");
  }

  function used(key) { return String(f("USED") || "").split(",").indexOf(key) >= 0; }
  function markUsed(key) { setF("USED", (f("USED") ? f("USED") + "," : "") + key); }
  function score(delta) { setF("SCORE", num("SCORE") + delta); if (delta < 0) setF("WRONG", num("WRONG") + 1); }

  // --- "That's Not It": softer reasons, she thinks it over for a day ---

  function lashNotIt() {
    shellyScene();
    output(say("Well, then what exactly is your reasoning?") + " she asks, looking a little more mollified, but also confused.");
    notItMenu();
  }
  function notItMenu() {
    clearMenu();
    var any = used("perm") || used("safe1") || used("over1");
    if (!used("perm")) addButton(0, "Permanent", notItPermanent, "Permanent", "Makes sure the eggs can’t come back.");
    else addDisabledButton(0, "Permanent", "Permanent", "You already said that.");
    if (!used("safe1")) addButton(1, "Safety", notItSafety, "Safety", "You are both on the 14th Planet Rush. Kids are likely not in either of your best interests.");
    else addDisabledButton(1, "Safety", "Safety", "You already said that.");
    if (kidCount() >= 15) {
      if (!used("over1")) addButton(2, "Overpopulation", notItOverpop, "Overpopulation", "You don’t want any more kids- you’ve too many as it is.");
      else addDisabledButton(2, "Overpopulation", "Overpopulation", "You already said that.");
    }
    if (any) addButton(14, "Nope, Next", notItDone, "Nope, Next", "You don’t have any other reasons.");
  }
  function notItPermanent() {
    shellyScene();
    markUsed("perm"); score(2);
    output(p(
      "You say this is a much more permanent solution, and you like that it’s very unlikely for any eggs to come back, since her ovaries won’t be making any normal eggs to begin with.",
      say("Well... when you put it like that... I suppose I’ll think about it. Give me a day and overnight to think, okay? Are there any other reasons you might want this for me?")
    ));
    notItMenu();
  }
  function notItSafety() {
    shellyScene();
    markUsed("safe1");
    output(p(
      "You explain that you’re on this planet rush and kids are not really smart to be having on a dangerous adventure like this.",
      "Shelly replies, " + say("I suppose, but I still have a place back on Tavros, and I could easily live in your nursery to stay with our children and raise them... But then, I suppose that would preclude me being there, right? You want me here."),
      "You nod.",
      "She sighs, and nods. " + say("I get it. There are less permanent options for this though- the Sterilex that I sell being one of them. You don’t need the cure to completely remove my ability to reproduce, Sterilex can do that easy for a day at a time. What I need is a cure that doesn’t remove my ability to make kids- or at least has a biological clock or something."),
      "You sigh, knowing Dr. Lash is unlikely to want a clock. You might have to find someone else to figure out a cure.",
      "Shelly looks at your distraught face. " + say("Don’t worry! I’m sure you’ll find someone to help me eventually. Were there any other reasons? If not, I’ll think about it overnight and let you know tomorrow what my choice is.")
    ));
    notItMenu();
  }
  function notItOverpop() {
    shellyScene();
    markUsed("over1");
    var k = kidCount(), line;
    if (k >= 75 && pcInfertile()) line = "You’re infertile, and you want your lovers to be as well. You have too many children in your nursery to count, almost.";
    else if (k >= 50) line = "You have half of a hundred kids. Not only should you be sterilized, but your lovers likely should be too, as a safety precaution.";
    else if (k >= 25) line = "You have a quarter of a hundred kids. You seriously don’t need more Steeles.";
    else line = "You have " + k + " kids. You really don’t want more, if you can help it.";
    setF("PC_STERILE_ASKED", 1);
    output(p(
      line,
      say("That sounds like a you problem, [pc.name].") + " Shelly says, frowning. Then her frown slowly turns back into a cheeky smile. " + say("Honestly, I don’t mind as long as you also get the same treatment.") + " You balk a little, and she laughs, her laugh musical in its cadence. " + say("See! Now you know how I feel! Permanent is forever! Until you die! I want children eventually, [pc.name]. Even if not currently. But if you’re willing to get the same permanent treatment, then I’d be willing."),
      "Guess you have that to think about now."
    ));
    notItMenu();
  }
  function notItDone() {
    setF("LASH", 3);
    setF("LASH_DUE", now() + DAY);
    toTalk();
  }

  // --- "That's It": the risky reasons conversation ---

  function lashThatsIt() {
    shellyScene();
    output(say("...Why? Why don’t you want me having kids?") + " She looks sad, but she’s seemingly willing to hear you out, no doubt hoping your reasoning makes sense.");
    clearMenu();
    addButton(0, "My Reasons", reasonsMenu, "Here’s my Reasons", "You have a reason for wanting her to not have children, and this is it.");
  }
  function reasonsMenu() {
    clearMenu();
    if (num("WRONG") >= 2) {
      addDisabledButton(0, "Overpopulation", "Overpopulation", "Too late for that.");
      addDisabledButton(1, "Safety", "Safety", "Too late for that.");
      addDisabledButton(2, "Love You", "Love You", "Too late for that.");
      addDisabledButton(3, "Expensive", "Expensive", "Too late for that.");
      addButton(5, "Uh oh.", reasonsFail, "Uh oh.", "Seems you’ve angered her too much.");
      return;
    }
    var opts = [
      ["over2", 0, "Overpopulation", reasonOverpop, "You don’t want any more humans, same as Dr. Lash."],
      ["safe2", 1, "Safety", reasonSafety, "You don’t think she can handle being actually pregnant."],
      ["love", 2, "Love You", reasonLove, "You love her too much to want to have children to distract from your love."],
      ["cost", 3, "Expensive", reasonCost, "Babies are expensive."]
    ];
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      if (used(o[0])) addDisabledButton(o[1], o[2], o[2], "You already said that.");
      else addButton(o[1], o[2], o[3], o[2], o[4]);
    }
  }
  function reasonOverpop() {
    shellyScene();
    markUsed("over2");
    var k = kidCount(), t;
    if (k > 5) {
      score(-3);
      t = say("Well, that’s just a blatant lie, [pc.name]! You already have lots of kids, so this is a moot point.") + " Shelly exclaims, crossing her arms angrily.";
    } else if (k > 0) {
      setF("PC_STERILE_ASKED", 1);
      t = p(
        say("You... don’t want any more with me, you mean? You already have a small amount of children, this seems like you’re just not wanting to have kids with me.") + " Shelly looks away disappointedly, crossing her arms just below her bust and above her egg-filled belly.",
        "You try to reassure Shelly that no, it’s not that. It would be the same for anyone- you’ve had enough children as it is, you don’t need more responsibility for after the rush.",
        "Shelly looks at you with an unreadable, somewhat disbelieving glance, then says " + say("Prove it, then. You want me to get sterilized, you might as well get that too. Permanently.") + " You... can’t say you weren’t expecting this, but decide to tell her you’ll think about it."
      );
    } else {
      setF("PC_STERILE_ASKED", 1);
      t = "Shelly looks at you with disbelief. " + say("Really? Then prove it by coming with me and getting the same treatment. Get permanently sterilized.") + " You blink... then say you’ll think about it.";
    }
    output(p(t, say("Do you have any other reasons for not wanting me to have children?") + " Shelly asks."));
    reasonsMenu();
  }
  function reasonSafety() {
    shellyScene();
    markUsed("safe2"); score(-2);
    output("You say you don’t think her being pregnant is very safe, and you make it clear you don’t think she can handle being so. " + say("You want to bet on that, Steele?") + " she says, with a hard expression. " + say("Some of my larger eggs are bigger than a baby, and are very hard to push out. They’re not soft like a baby is- they also don’t have limbs to manipulate into an easier configuration. You sure you want to go that route?") + " You blush, embarrassed, saying you might have another reason.");
    reasonsMenu();
  }
  function reasonCost() {
    shellyScene();
    markUsed("cost"); score(-3);
    output(say("Won’t you have a shipload or three of money and jewels and riches by the time you’re done with the rush?") + " Shelly asks disapprovingly. " + say("It’s not like you’re going to be a pauper by the time you’re all done with this- you’ll be a mining magnate CEO! Not to mention you already have a nursery for our children to go to until they’re old enough to join us, or we finish the rush. This is a point that makes no sense, Steele.") + " She crosses her arms above her chest, glaring at you with no small amount of unamused anger.");
    reasonsMenu();
  }
  function reasonLove() {
    shellyScene();
    markUsed("love"); score(4);
    output(say("R-Really..? You love me that much?") + " She blushes, hard, under that chocolate skin. " + say("I... maybe it might be a good idea, if you think of it that way.") + " She pauses. " + say("I’ll think about it, [pc.name]. Genuinely, I love you too, especially for doing all of this searching for a cure!"));
    clearMenu();
    addButton(0, "Love you too!", reasonsWin, "Love you too!", "You said all the right things! Good job.");
  }
  function reasonsWin() {
    shellyScene();
    output(p(
      "Shelly smiles at you. " + say("I’m... glad you love me so much you want me to yourself, but now I’ve got to think about what you’ve said for your reasons. You can come back two days from now- I’ll even send you an email, if you want."),
      "You two exchange emails. Well. That could have gone much worse, you think. Thankfully it seems Shelly is willing to at least consider all this.",
      say("Anything else you need, [pc.name]?") + " You blink, and..."
    ));
    setF("LASH", 3);
    setF("LASH_DUE", now() + 2 * DAY);
    clearMenu();
    addButton(0, "Nod.", toCabin, "Nod.", "You do have something you’d like to do or say with her.");
    addButton(1, "Shake Head", mainGameMenu, "Shake your head.", "You leave her room and go back to the crew console.");
  }
  function reasonsFail() {
    shellyScene();
    output(p(
      "Shelly shakes her head in disapproval and no small amount of anger. Her face is flushed, not with lust, but with pure rage. " + say("You’re... an absolute asshat, Steele. If you wanted me off the ship, you could have just said so.") + " She growls. " + say("Honestly, your reasoning just angers me. And remember this: you could have gone anywhere else than with a convicted criminal who escaped from jail, but instead you pushed something that I didn’t want for reasons that made no sense. I don’t trust you after this."),
      "She turns away, and says " + say("Either get out of my room, or I’ll leave the ship in an escape pod. Your choice.") + " You sigh, and exit the room, closing the door gently behind yourself. You hear her screaming into a pillow through the door not five seconds after you leave."
    ));
    setF("FAILED", 1);
    flags.TN_SHELLY_TRUST = 0;
    next(mainGameMenu, "Next", "Shelly’s trust in you drops to nothing, and the cure is off the table.");
  }

  // --- Part 3: her decision ---

  function lashDecision() {
    shellyScene();
    var email = p(
      "<b>From: ShellytheBunnyBrunel@galactic.net</b>",
      "<i>Hey there, Captain Steele! I’m done thinking about this Dr. Lash idea, if you want to come talk to me, feel free to! I’ll let you know what I’ve decided once you get here.\n\nThanks!\n\n-Shelly Brunel</i>"
    );
    if (f("ROLL") === undefined) {
      var chance = Math.max(5, Math.min(95, 50 + num("SCORE") * 10));
      setF("ROLL", roll(chance) ? 1 : 0);
    }
    var t = p("Shelly’s email is still sitting on your codex.", email, "You ask Shelly about her decision with Dr. Lash. She tells you, ");
    clearMenu();
    if (num("ROLL") !== 1) {
      t += say("It’s a no, Steele. I’d rather not do this with... such a disreputable doctor, not to mention such a permanent side effect. If you can find someone else, eventually, I’d be open to trying again with someone else! But not... this person, and not right now.") + " You sigh, but nod and say you understand.";
      setF("LASH", 4);
      setF("LASH_NO_AT", now());
      output(t);
      addButton(0, "Next", toTalk);
      return;
    }
    if (num("PC_STERILE_ASKED") === 1) {
      t += say("It’s a yes, against my better judgement... But again, only if you’re willing to get the same treatment. I’m definitely not doing this alone. Will you do it?");
      output(t);
      addButton(0, "You’ll do it", lashAgree, "You’ll do it", "You’ll get a permanent perk for sterilization. This is permanent for this save. Implants and transformatives will not affect it whatsoever.");
      addButton(1, "You won’t.", lashRefuse, "You won’t.", "Welp.");
    } else {
      t += say("It’s a yes, against my better judgement...");
      output(t);
      addButton(0, "Bring Her Out", lashBringOut, "Bring Her Out", "Head out to Dr. Lash’s lab with Shelly in tow.");
    }
  }
  function lashAskAgain() {
    shellyScene();
    output(p(
      "You ask Shelly, gently, whether she’s given any more thought to Dr. Lash’s cure since she turned it down.",
      "She fidgets with one of her ears, pulling it down in front of her face. " + say("I... have, actually. A lot. He still gives me the creeps, [pc.name], but the eggs aren’t going anywhere on their own, are they?") + " She sighs. " + say("Let me sleep on it one more time. Ask me again tomorrow, and I’ll give you a real answer.")
    ));
    delete flags.TN_SCQ_ROLL;
    setF("LASH", 3);
    setF("LASH_DUE", now() + DAY);
    next(toTalk, "Next", "Shelly will decide again in about a day.");
  }
  function lessauAskAgain() {
    shellyScene();
    output(p(
      "You ask Shelly whether she’s still sure about turning down Dr. Lessau’s cures.",
      "She’s quiet for a long moment, her cotton tail twitching. " + say("No... I’m not, honestly. I keep thinking about what I said. About having kids. I panicked a little, I think, with all of it right in front of me.") + " She looks up at you, ears perking. " + say("Do you think he still has them? I’d like another look, if you’ll come with me."),
      "You tell her you’ll ask him, and her smile is small but real."
    ));
    setF("LESSAU", 3);
    setF("LESSAU_DUE", 0);
    setF("LESSAU_RETRY", 1);
    next(toTalk, "Next", "Visit Dr. Lessau on Uveto, then bring Shelly down.");
  }
  function lashRefuse() {
    shellyScene();
    output(p(
      "She blinks. " + say("Then I guess I’m not going either, and we have nothing to talk about on that topic. If you ever change your mind or find someone else to make a cure, feel free to let me know."),
      "You nod, and try to think of what else you could do or say."
    ));
    setF("LASH", 5);
    next(toCabin);
  }
  function lashChangeMind() {
    shellyScene();
    setF("PC_STERILE_AGREED", 1);
    var there = onTarkus();
    output(p(
      "She blinks. " + say("So you came around to it? I guess we better " + (there ? "get to Dr. Lash’s lab, then." : "get to Tarkus, then.")),
      there ? say("Lead the way, [pc.name]!") : say("Feel free to pilot us there. I’ll wait at the door for you.")
    ));
    lashHeadOut(true);
  }
  function lashAgree() { setF("PC_STERILE_AGREED", 1); lashBringOut(); }
  function lashBringOut() {
    shellyScene();
    if (onTarkus()) {
      output("You hold out your [pc.hand], and when she takes it, you bring her outside the ship, leading her back to Novahome and down the stairs, then into Dr. Lash’s laboratory.");
      next(lashEnterLab, "Enter the Lab", "Bring Shelly inside.");
    } else {
      output("You hold out your [pc.hand], and she takes it with a nervous squeeze. Dr. Lash is on Tarkus, so the two of you agree she’ll wait by the airlock while you set course. Once you land on Tarkus, check on her from the crew console.");
      lashHeadOut(false);
    }
  }
  function lashHeadOut(alreadyOutput) {
    if (onTarkus() && alreadyOutput) { next(lashEnterLab, "Enter the Lab", "Bring Shelly inside."); return; }
    setF("LASH", 6);
    next(mainGameMenu, "Next", "Shelly waits by the airlock until you land on Tarkus.");
  }
  function lashReady() {
    shellyScene();
    output("You ask if she’s ready. " + say("Ready as I’ll ever be.") + " She sighs, then takes your proffered [pc.hand] as you two exit the ship, heading down the ramp. It closes behind you both, and you lead her by her hand down to Dr. Lash’s laboratory, entering and pulling her gently in behind you.");
    next(lashEnterLab, "Enter the Lab", "Bring Shelly inside.");
  }

  // --- Part 4: the lab ---

  function lashEnterLab() {
    lashScene();
    output("You look around, and blink when Dr. Lash comes around, looking at your bunny like a bug. " + say("So, this is the one you’ve been speaking of to me, hmm? I expect to have that money before any services rendered, Steele."));
    clearMenu();
    if (credits() >= LASH_PRICE) addButton(0, "Pay Him", function () { lashPay(false); }, "Pay Him", "Pay Dr. Lash 50,000 credits for his service.");
    else addDisabledButton(0, "Pay Him", "Pay Him", "You need 50,000 credits.");
    addButton(1, "Back Out", lashBackOut, "Back Out", "Wait, wait, never mind!");
  }
  function lashBackOut() {
    lashScene();
    output("You tell Dr. Lash you don’t currently have the money to pay him with. He sniffs, and says " + say("What are you doing around here with her then? Bring her back up to your ship, chop chop! Don’t come back without getting that 50k!") + " You snort and bring Shelly back to your ship, apologizing all the way.\n\n<i>(Shelly waits by the airlock. Pay Dr. Lash when you’re ready; you can’t back out of it now.)</i>");
    setF("LASH", 7);
    next(toShipDock);
  }
  function lashPay(fromHub) {
    lashScene();
    spend(LASH_PRICE);
    var t = "You pay Dr. Lash that 50k that he was asking for, then he gets a hypospray and puts Shelly to sleep" + (fromHub ? " after you bring her back to him" : "") + ", before setting her on a hospital table.";
    clearMenu();
    if (num("PC_STERILE_AGREED") === 1) {
      t += " You tell him you want to be permanently sterilized too, and that’s the last thing you remember before you black out.";
      output(t);
      addButton(0, "Wake up.", lashWake, "Wake up.", "Ugh... stomachache...");
    } else {
      output(t);
      addButton(0, "Stick Around", lashStick, "Stick around", "You stay nearby to make sure Dr. Lash does the procedure correctly.");
    }
  }
  function lashWake() {
    lashScene();
    passTime(2 * HOUR);
    sterilizePC();
    output(p(
      "You wake to a blindingly terrible stomachache, before Dr. Lash applies some healing sprays to you both. You groggily look over to Shelly, who blinks back at you. She still has rabbit ears, but they’re no longer bubble gum blue, and her hair has returned to a dark brown. Her ears fade from dark brown at the base to black at the tips, and, you notice with satisfaction, her egg-filled belly is gone! It’s now flat, and no longer pregnant looking.",
      "When you finally feel like sitting up, it’s about fifteen minutes later, and Dr. Lash has done a bit more than you initially planned.",
      nullifyGenitals()
        ? "You’ve been not just permanently sterilized, but your genitals are nullified! You could grow back your genitals, but they wouldn’t be functional whatsoever, so you suppose-"
        : "<b>You’re now permanently, fully sterilized!</b> You know you can’t make any children anymore, even if you wanted to.",
      say("You owe me now, Steele.") + " Your thoughts are interrupted as Dr. Lash looks over at you, only half turned, from his desk. " + say("Feel free to pay me back. You owe me 10k credits for that sterilization procedure. Less than Shelly’s, but still. Either pay me now, or just pay me 5k for now and pay the rest later. You should be grateful you’re getting a choice after springing this extra procedure on me."),
      "<b>(Perk Gained: Perma-Sterile</b> - You are permanently sterile. Fertility and virility transformatives and implants do nothing.<b>)</b>",
      "You scoff, but decide..."
    ));
    clearMenu();
    if (credits() >= 5000) addButton(0, "5k Credits", function () { lashPayPC(5000); }, "5k credits", "Pay him 5k credits now and owe him the rest.");
    else addDisabledButton(0, "5k Credits", "5k credits", "You don’t have 5,000 credits.");
    if (credits() >= LASH_PC_PRICE) addButton(1, "10k Credits", function () { lashPayPC(LASH_PC_PRICE); }, "10k credits", "Pay him the full 10k credits.");
    else addDisabledButton(1, "10k Credits", "10k credits", "You don’t have 10,000 credits.");
    if (credits() < 5000) addButton(2, "Owe Him", function () { lashPayPC(0); }, "Owe Him", "You can’t pay anything right now. You’ll owe him all 10k.");
  }
  function lashPayPC(amount) {
    lashScene();
    spend(amount);
    setF("LASH_DEBT", LASH_PC_PRICE - amount);
    var full = amount >= LASH_PC_PRICE;
    var opener = full
      ? "You say you have the total amount, so you pay him the ten thousand credits on a chit, throwing it his way."
      : amount > 0 ? "You pay him the five thousand on a chit, throwing it his way." : "You tell him he’ll have to wait for his money.";
    output(p(
      opener + " He catches it out of the air with a hard look in your direction. You tell him he could have warned you that he was going to put her under. It’s not your fault he’s got a terrible bedside manner.",
      "He rolls his eyes. " + say("Your pack and clothes are by the door.") + " Then pointedly looks back at his computer, something bubbling on his desk." + (full ? " " + say("Your services have been rendered and paid for, so there’s no need for you two to be here.") + " He doesn’t bother turning around as he says this." : ""),
      "You sigh, and get up, somewhat stiffly, but your microsurgeons are working overtime to heal your body. Shelly is not so lucky, and you grab some healing food from your pack, getting dressed back into your " + gearName() + " after you grab it. You walk over to give the food and clothes to Shelly, and she sighs, and nibbles a bit on it.",
      "She puts her meager clothes back on, and you let her lean on you as you slowly head back to the ship, the both of you forever changed.",
      "She’ll need to heal for a while after this. Three days should be enough."
    ));
    next(lashFinish, "Continue", "Return to the ship. Let Shelly heal for 72 hours.");
  }
  function lashStick() {
    lashScene();
    var react = faceIs(["TYPE_LUPINE", "TYPE_CANINE", "TYPE_DRACONIC", "TYPE_DRAGON"]) ? ", growling loudly"
      : faceIs(["TYPE_FELINE", "TYPE_SNAKE", "TYPE_NAGA"]) ? ", hissing loudly" : ", glaring at him";
    output(p(
      "You decide to stay nearby to make sure Dr. Lash keeps up his end of the deal. You watch some tv on the extranet while you wait. He doesn’t cut anything with you watching, but he does inject a lot of serums. Then he takes notes on his computer at his desk as he waits.",
      "The color of her hair and ears changes with the first dose. He gives another, and a burst of POP noises startles you, and you look up at him" + react + ". He stares at the ground, as a bunch of the large eggs come out and pop, making a mess of sweets. " + say("I expect you to clean this up. Might as well make yourself useful.") + " He sniffs pompously, and points to a closet. You put your pack down and your codex back in it, then go over to the closet and open it. There’s a mop bucket and cleaning supplies, as well as an actual mop. Wow. You’d think he’d- oh.",
      "You blink, and a high-tech flying cleaning bot comes out of the closet- then another. They work to automatically clean up the mess. " + say("Do I really need to?"),
      say("They’re not going to get the biggest mess. They’re for the ceiling.") + " You look up, and see candy egg goop dripping down from the eggsplosion. You grin to yourself at that very clever pun as you grab the mop and fill the bucket with water and soap. Then you sigh at the mess, and get to work on the floor with the mop as he works to get a better injection for getting rid of all of the eggs."
    ));
    next(lashCleanup, "Cleanup", "Keep cleaning as Dr. Lash works to refine the egg-vaccine.");
  }
  function lashCleanup() {
    lashScene();
    passTime(HOUR);
    output(p(
      "He finally has his breakthrough an hour in, and smiles widely as you finish cleaning and empty the dirty water bucket outside.",
      "You come back in, to another loud POP, even louder than before, groaning as you hope there’s not any more mess to be had. But when you come in... Shelly is moaning in her sleep as the eggs slowly recede, to the point that her stomach... it almost starts to look normal! Dr. Lash removes the syringe from her stomach, lithely going back over and grabbing a healing spray, before spraying it on her stomach, where the syringe was inserted and the cure payload injected.",
      "You put the rest of the supplies away, and as you come out, you hear a tired feminine voice say, " + say("[pc.name]...? Did I...?") + " You go over to her bedside, and look up at the ceiling, noticing the bots finishing with the ceiling and walls. There’s no more goop in here, thankfully. You explain, " + say("You’re okay. I made sure of it. Dr. Lash cured you and you won’t be able to have any more children, same as we agreed. It looks like you still have your genitals, which is good. He had me working... probably on purpose.") + " You shoot a glare over at Dr. Lash. He’s already ignoring you two, though, and has turned back to his computer. You proceed to tell her you’ll grab her clothing, and something to nibble on for food that you brought " + (yammiAboard() ? "from Yammi’s stock." : "from the kitchen on the ship."),
      "She nibbles on some food, but you can tell she’s in a lot of pain. Whether that’s mental or physical is yet to be seen. Probably a mix of both. You bring her slowly back to the ship, and hope she can heal well from all this. You rub her back gently, reassuring her as you two head back.",
      "She’ll need to heal for a while after this- probably about three days."
    ));
    next(lashFinish);
  }
  function lashFinish() {
    applyShellyCure("lash");
    setF("LASH", 8);
    recover(3 * DAY, "Shelly is sleeping on her bunk, recovering from receiving the cure.");
    toShipDock();
  }
  function lashPayDebt() {
    lashScene();
    var debt = num("LASH_DEBT");
    spend(debt);
    setF("LASH_DEBT", 0);
    output("You hand Dr. Lash a chit for the " + debt + " credits you still owe him. He pockets it without looking up. " + say("Finally. We’re square, Steele."));
    next(mainGameMenu);
  }

  // =====================================================================
  //  DR. LESSAU ROUTE
  //  LESSAU stage: 1 asked (needs eggs), 2 has sample case, 3 samples delivered (5 days),
  //  4 cures shown (Shelly declined; after 2 days her Lessau Cures? talk button sends you back
  //  to stage 3 with LESSAU_RETRY=1, a guaranteed yes), 5 Shelly thinking (48h), 6 done.
  // =====================================================================

  function lessauAsk() {
    lessauScene();
    output(p(
      "You explain about your crewmate, Shelly Brunel, and about how she took an early Ovilium transformative and was forever changed as a result- you’re hoping he can reverse the changes.",
      say("Changed? How so?") + " Lessau asks, preparing his codex and a stylus to take notes. He’s clearly interested, which you take as a good sign.",
      "You explain about the eggs and how they replace themselves damn near immediately rather than eventually going away like in the normal transformative. You also explain the bunny ears, bunny tail and changed hair color to a cotton candy blue. He types it all down, then asks you a question.",
      say("When you can, I’d like to take a look at her changes for her, see what I can do genetically, but I’ll need samples of each kind of egg she produces and spit, hair, blood and skin samples. Start with the eggs, and then I’ll give you vials to get the samples into afterwards.") + " You nod, showing you understand what you must do."
    ));
    setF("LESSAU", 1);
    next(mainGameMenu);
  }
  function eggProgressAfterAssist() {
    // After Shelly's own Assist scene, remind the player which egg colors Dr. Lessau still needs.
    if (!enabled() || f("FAILED") || f("CURED") || num("LESSAU") !== 1) return;
    var miss = missingEggs();
    if (miss.length) output("\n\n<i>(Dr. Lessau’s egg samples: still missing " + miss.join(", ") + ".)</i>");
    else output("\n\n<i>(You have one of each small egg color. Take them to Dr. Lessau.)</i>");
  }
  function lessauGiveEggs() {
    lessauScene();
    output(p(
      say("Ah! Wonderful! Thank you, [pc.name]. Now...") + " He turns around, and slithers over to a laboratory desk, then comes back, giving you five vials. " + say("With all these eggs being produced by her, there’s more than likely a candy shop of sweetened fluids also being produced by her body. I’ll need a blood sample, a spit sample, a dead skin sample, a hair or nail clipping sample, and a vaginal secretion sample. Get them however you wish, but I’ll need these to proceed- and they need to be from Shelly, no one else, of course.") + " He hands you a protected case of vials! It’s in your key items now.",
      "You thank Dr. Lessau, and put the case in your pack, then prepare to continue back to what you were doing before."
    ));
    takeEggs();
    giveKey("Lessau’s Sample Case", "Five empty sample vials from Dr. Lessau, for Shelly’s blood, spit, skin, keratin and secretions.");
    setF("LESSAU", 2);
    next(mainGameMenu);
  }
  function lessauSyringe() {
    lessauScene();
    output(say("Oh! I completely forgot! I meant to give you that, I apologize, [pc.name].") + " He slithers back over to another lab workstation in his office, and grabs a capped needle with a syringe stopper and a short tube with an end that pretty well seals to a vial if needed. It has a lever on the side to draw blood up. Then he weaves back over, holding it out in his hands, saying, " + say("Be careful with this. Just pull this lever on the side slowly, and it will withdraw her blood. Make sure you get medical healing supplies before using this. A medical spray is usually enough to close the wound.") + " He smiles as you gently put the capped syringe in a small pocket in your pack, then you nod at him in understanding, saying you’ll get something to use to heal her before gathering that sample. Then you sling your pack onto your back again, and you’re ready to return to what you were doing.");
    setF("SYRINGE", 1);
    giveKey("Lessau’s Blood Syringe", "A capped syringe with a side lever for drawing blood.");
    next(mainGameMenu);
  }
  function shellyGatherSamples() {
    shellyScene();
    var t = p(
      "You tell Shelly that Dr. Lessau needs samples to figure out how to cure her. She blinks at you, then says " + say("Since when have you been working on this?") + " You tell her: ever since the two of you talked about a cure, quite a while ago.",
      say("...Wh- What if I don’t want to be cured?") + " You say it can’t hurt to make the cure, then decide after whether to take it or not. She sighs, and asks " + say("What kind of samples did you need?") + " You tell her- basically all the kinds. Keratin, blood, vaginal secretions, spit, and skin. She looks at you with a somewhat startled look. " + say("Blood? Please tell me you have some kind of tool for that.")
    );
    if (num("SYRINGE") === 1) {
      t = p(t,
        "You pull out Lessau’s syringe and show her the lever. She lets out a relieved breath. " + say("Oh, thank the stars. Okay. Let’s do the easy ones first."),
        "You two start to work on getting the samples. She clips a fingernail for the keratin sample, spits in one of the other sample vials, and clips off some dead heel skin from her foot for the dead skin sample. Only the blood is left."
      );
    } else {
      t = p(t,
        "You open your mouth... only to close it again, and hang your head. You mumble out an apology for not having anything to take out the blood with.",
        say("You should be sorry, [pc.name]. I’m... okay with getting the rest of the samples, but until there’s a way that doesn’t mean cutting into myself, I’m not comfortable with you taking blood. Okay?"),
        "You nod, raise your head, and you two start to work on getting the rest of the samples. She clips a fingernail for the keratin sample, spits in one of the other sample vials, and clips off some dead heel skin from her foot for the dead skin sample. You now have a partially filled sample case! Maybe get something to help with that blood sample, though. Lessau should have something, right?"
      );
    }
    output(t);
    setF("PARTIAL", 1);
    clearMenu();
    if (num("SYRINGE") === 1) addButton(0, "Blood Sample", shellyBlood, "Blood Sample", "Gather the remaining blood sample from Shelly.");
    else addButton(0, "Next", toTalk);
  }
  function healOptions() {
    var o = [];
    if (findItem(POULTICE) >= 0) o.push("poultice");
    if (findItem(MEDKIT) >= 0) o.push("medkit");
    if (num("BANDAIDS") === 1) o.push("bandaid");
    return o;
  }
  function shellyBlood() {
    shellyScene();
    output("You gently pull out from your pack the syringe from Lessau, and say that it’s an easy-to-use tool for gathering half a vial of blood. You say you’ll try to be gentle and do it from a vein. You’ve seen it done enough times during your childhood and out here on the rush that it shouldn’t be too hard, right? Shelly asks if you have something to heal her with.");
    clearMenu();
    if (healOptions().length) addButton(0, "You do.", healMenu, "You do.", "Give Shelly something to heal her.");
    else addDisabledButton(0, "You do.", "You do.", "You need a healing poultice, a field surgeon’s kit (Bianca sells them), or a bandaid.");
    addButton(1, "You don’t.", shellyNoHeal, "You don’t.", "You don’t have any healing items. Shame.");
  }
  function healMenu() {
    var o = healOptions();
    clearMenu();
    var slot = 0;
    if (o.indexOf("poultice") >= 0) addButton(slot++, "Poultice", function () { shellyDrawBlood("poultice"); }, "Healing Poultice", "Give Shelly a healing poultice.");
    if (o.indexOf("medkit") >= 0) addButton(slot++, "Med Spray", function () { shellyDrawBlood("medkit"); }, "Field Surgeon’s Kit", "Give Shelly a can of regelatin spray from your field surgeon’s kit.");
    if (o.indexOf("bandaid") >= 0) addButton(slot++, "Bandaid", function () { shellyDrawBlood("bandaid"); }, "Bandaid and Cotton Ball", "Give Shelly a bandaid and a cotton ball.");
    addButton(14, "Back", shellyBlood);
  }
  function shellyNoHeal() {
    shellyScene();
    output("Shelly frowns. " + say("You might want to get some cotton balls and a bandaid from the bathroom at the least in that case. I’ll wait, don’t worry.") + "\n\nOff you go! <i>(The shower cabinet is right by her bunk.)</i>");
    setF("NEED_BANDAIDS", 1);
    next(toCabin);
  }
  function showerCabinet() {
    shellyScene();
    output("You open the cabinet in the shower right beside Shelly’s bunk. You grab a box of bandaids and a cotton ball from the plastic jar of them, pocketing them for the time being in your key items. You can go back to Shelly now.");
    setF("BANDAIDS", 1);
    setF("NEED_BANDAIDS", 0);
    giveKey("Bandaids and Cotton Balls", "A box of bandaids and some cotton balls from the ship’s shower cabinet.");
    next(toCabin);
  }
  function shellyDrawBlood(kind) {
    shellyScene();
    var ending;
    if (kind === "bandaid") {
      ending = "holds a cotton ball on her arm, waiting for you to put a bandaid on. You do so once your backpack is safely secured.";
      dropKey("Bandaids and Cotton Balls");
      setF("BANDAIDS", 0);
    } else if (kind === "medkit") {
      ending = "sprays the healing spray you gave her on her wound. It quickly knits up.";
      useItem(MEDKIT);
    } else {
      ending = "holds the poultice on her wound until it heals. A minute or so before you leave, she’s already healed. That stuff is potent!";
      useItem(POULTICE);
    }
    output(p(
      say("Thanks, [pc.name]. I’ll use this once I’m done giving blood.") + " She takes it from you, and you proceed to take blood from Shelly, piercing her right arm’s vein as quickly but gently as possible, giving a warning as you do. She flinches a little, but otherwise doesn’t move. You pull the lever on the side, gently and slowly, then pull the needle out once you have the needed half-vial of blood. You notice that her blood has little flecks of pink and blue in it... interestingly enough.",
      "You now have the blood sample from Shelly you need! You pocket the closed vial, and put the used syringe back into your pack, then sling it back on, as Shelly " + ending
    ));
    setF("BLOOD", 1);
    next(toTalk);
  }
  function lessauGiveBlood() {
    lessauScene();
    output(p(
      say("Aha! Thank you, [pc.name]!") + " he says, as he takes your used syringe and the full sample case. " + say("I’ll see what I can do, but it’s likely to take about five days. Come back then to find out what I’ve made. I’ll send you an email when it’s done. Feel free to peruse my shop or find something else to do in the meantime."),
      "You shrug, and nod."
    ));
    dropKey("Lessau’s Sample Case");
    dropKey("Lessau’s Blood Syringe");
    setF("LESSAU", 3);
    setF("LESSAU_DUE", now() + 5 * DAY);
    next(mainGameMenu);
  }
  function lessauAskCures() {
    lessauScene();
    if (num("LESSAU_RETRY") === 1) {
      output(p(
        "Dr. Lessau looks up from his work as you come in, and his eyes light up. " + say("[pc.name]! Did Shelly change her mind, then? I kept her cures in storage, just in case. Bring her down whenever she’s ready, and I’ll go over them again.")
      ));
      clearMenu();
      if (shellyOnCrew()) addButton(0, "Bring Shelly", lessauBringShelly, "Bring Shelly Back", "Go get Shelly and bring her back to Lessau’s laboratory. Takes an hour.");
      else addDisabledButton(0, "Bring Shelly", "Bring Shelly Back", "Shelly needs to be aboard your ship.");
      addButton(14, "Later", mainGameMenu, "Later", "Come back with Shelly another time.");
      return;
    }
    output(p(
      "<b>Eureka! That cure you’ve wanted? I’ve finished!</b>",
      "<i>[pc.name] Steele,\n\nI’ve finished a few different versions of the cure for your crewmate you’ve been hoping for. Come on by my laboratory to see the results.\n\nBest,\n\n-Dr. Lessau</i>",
      "Dr. Lessau nods, and says, " + say("So you got my email? Very good. I have a few different ways I could go about this, but if you’d rather Shelly be listening for the explanation, she can come down here with you?")
    ));
    clearMenu();
    if (shellyOnCrew()) addButton(0, "Bring Shelly", lessauBringShelly, "Bring Shelly Back", "Go tell Shelly that the cures are ready and bring her back to Lessau’s laboratory. Takes an hour.");
    else addDisabledButton(0, "Bring Shelly", "Bring Shelly Back", "Shelly needs to be aboard your ship.");
    addButton(14, "Later", mainGameMenu, "Later", "Come back with Shelly another time.");
  }
  function lessauBringShelly() {
    lessauScene();
    passTime(HOUR);
    var paw = "[pc.hand]";
    output(p(
      "You go back up the elevator, go back to your ship, and tell Shelly that her cures are ready. She looks a little trepidatious, but takes your " + paw + " and follows you back down to the surface.",
      "The fast elevator spooks her a bit, but once she gets used to it, the novelty wears off. Her rabbit ears flatten for a moment as the elevator’s thrusters go down planetside.",
      "Once you get to the surface again with a “Ding!” from the elevator, you go to the right within the elevator building and enter the Steele Tech Laboratory. Once inside, the workers turn and blink at your new friend, but otherwise wisely don’t comment." + (workday() ? " Walt wags his tail while at his desk, sniffing the air, no doubt smelling the sweetness that she gives off." : ""),
      "You enter Dr. Lessau’s lab, and hold the door for your lover. She smiles a little nervously at you before entering the room.",
      say("So! This is your crewmate, hmm? The way you act around her... Well, let’s just say you’re both more than that now, I would believe.") + " Lessau’s voice comes from around the corner, and as she sees his looming, snake-like form, she involuntarily shivers... shuddering in slight fear. She whisper-shouts " + say("This is who is going to be curing me?!") + " You nod, gently murmuring and reassuring her not to judge a book by the cover.",
      "Lessau smiles, blessedly closed-mouthed, at the rabbit-girl before him. Then, he reaches into his pocket. Three vials come out- one red, one blue, and one pink. " + say("Here are the three cures, Shelly. I will explain, if you want to sit down over there.") + " He points to a reclining chair, table and couch nearby to the lab station. Shelly nods, leaning on you a bit as you walk over. She’s shaking like a leaf, poor thing."
    ));
    next(lessauSitDown, "Sit Down", "Lessau will explain now.");
  }
  function lessauSitDown() {
    lessauScene();
    var trust = Math.max(0, Math.min(10, Number(flags.TN_SHELLY_TRUST) || 0));
    var trustLine = trust >= 10 ? ", trusting you completely," : trust >= 7 ? ", trusting you a lot," : trust >= 5 ? ", trusting you as much as she can," : ",";
    var yes = num("LESSAU_RETRY") === 1 || roll(75); // rerolled every time this scene runs, so it can be save-scummed; a second visit she asked for is always a yes
    var t = p(
      "As you both sit on the couches, Shelly curls into you" + trustLine + " but still no doubt nervous about what happens next.",
      "Lessau sets the cures on a tray, then brings the tray over to the table and sets it down on it. He then lowers himself down on his haunches in front of the chair, allowing himself to curl up on it. Then he begins explaining.",
      say("Let’s start with the easiest one. Pink will keep all of your rabbit features and your sweet fluids but remove the eggs, keeping your fertility intact.") + " He pauses, pushing that one forward on the tray- doing this for each consecutive cure he explains. Then he continues, " + say("Red will remove the sweet fluids, the eggs, but keep your rabbit ears and tail intact. And finally, Blue will remove everything and return it to normal human proportions, changing your ears back to human and removing your tail.") + " He pauses. " + say("Have you come to a decision on whether you’d like to take the cure at all?"),
      "You glance back at her. She seems less afraid now, and you can see the resolve in her eyes. The shaking stops. " + "<i>“I... want to be able to have children. I... didn’t think I’d ever get the chance. "
    );
    clearMenu();
    if (yes) {
      t += "I would like to have the cure, but can I take them with me now, and think about which I want to take?”</i>\n\nLessau nods. " + say("I’ll put them in a case for you, Shelly. That is fine by me. They’re yours to keep.") + " You ask if you need to pay Lessau anything, for services rendered. " + say("If you wanted to pay me, you can pay me 5k credits for each version of the cure. If you don’t have enough, you can pay me back later.") + " You nod, and...";
      output(t);
      addButton(0, "Pay Later", function () { lessauPay(false); }, "Pay Him Later", "Pay him when you have the chance and funds to.");
      if (credits() >= LESSAU_PRICE) addButton(1, "Pay Now", function () { lessauPay(true); }, "Pay him now", "Pay Dr. Lessau 15,000 credits.");
      else addDisabledButton(1, "Pay Now", "Pay him now", "You need 15,000 credits.");
    } else {
      t += "But I think I like the way I am now. I’ve... gotten used to it, I suppose.”</i> You sigh, somewhat disappointed, but you try to not let it show. You smile, and thank Lessau for what he’s done, but you won’t be needing the cures it seems.\n\n" + say("Very well. It was a fun experiment, in any case!") + " He sets the cures back in storage, in case she changes her mind, and you both head back to the ship.";
      output(t);
      setF("LESSAU", 4);
      setF("LESSAU_NO_AT", now());
      setF("LESSAU_RETRY", 0);
      addButton(0, "Continue", toShipDock, "Continue", "Return to the ship.");
    }
  }
  function lessauPay(now_) {
    lessauScene();
    var advice = say("Choose wisely, young one. If you choose the blue, you won’t be able to choose again. The others you can start with and then later on choose the blue cure if you’d like, but once you choose to take one, there’s no going back.");
    var limb = hasWings() ? "wing" : "arm";
    var t;
    if (now_) {
      spend(LESSAU_PRICE);
      t = p(
        "You pay Dr. Lessau, and thank him profusely. " + say("You’re welcome, [pc.name]. It’s been a pleasure working with you, and I look forward to when you actually become my superior!") + " He smiles widely, then stands up and slithers over to his desk to grab a three-vial case. He puts the cures in, then closes the case and gives them to Shelly.",
        "He gives her some advice about the cures, pressing her hand with his as she holds the case. " + advice + " He smiles, pats her shoulder as she stares at him and then later down at the case, and then goes back to minding the shop."
      );
    } else {
      setF("LESSAU_DEBT", LESSAU_PRICE);
      t = p(
        "You explain you don’t have the funds right this moment, but you’re willing to pay him when you can.",
        "He nods, says " + say("Very well,") + " then slithers over to his desk to grab a three-vial case. He comes back over and puts the cures in, then closes the case and gives them to Shelly. He then gives some sage advice about the cures, pressing his hand over hers as she holds the case. " + advice + " He smiles, pats her shoulder as she stares at the case, and then goes back to minding the shop."
      );
    }
    t = p(t, "You and Shelly go back to the ship. She carries it carefully as the elevator goes up, like there isn’t a mold of padding between the vials and the metal of the carrier case. You hold onto her shoulders from the side with one " + limb + ", trying to provide some grounding as you both take the elevator back up and walk back to " + shipName() + ".");
    output(t);
    setF("LESSAU", 5);
    setF("LESSAU_DUE", now() + 2 * DAY);
    recover(2 * DAY, "Shelly is thinking about which cure she wants, and it will likely take 48 hours for her to recover enough from taking the cure to want to do anything with you, not to mention anyone else.");
    next(toShipDock, "Continue", "Return back to the ship console, give Shelly some time to think. It shouldn’t take longer than 48 hours.");
  }
  function lessauPayDebt() {
    lessauScene();
    var debt = num("LESSAU_DEBT");
    spend(debt);
    setF("LESSAU_DEBT", 0);
    output("You transfer the " + debt + " credits you owe Dr. Lessau. He beams. " + say("Much appreciated, [pc.name]! How is Shelly doing?") + " You tell him, and he listens with real interest.");
    next(mainGameMenu);
  }
  function shellyCureReveal() {
    shellyScene();
    var kind = pick(["pink", "red", "blue"]); // even odds, chosen when you walk in
    var t;
    if (kind === "pink") {
      t = p(
        say("Hey there, [pc.name]! I decided to take the pink one for now! I guess that means I can start taking Sterilex the normal way, huh?") + " She giggles, then pops a pill- seemingly one of the very Sterilex pills she was just talking about.",
        say("If you want to have some fun with me, feel free to now!") + " You grin along with her, wondering if you’ll take her up on that offer now or some other time."
      );
    } else if (kind === "red") {
      t = say("Hey, [pc.name]! I got rid of all the sweets in my fluids and chose the red cure! Hope you don’t mind the salt, hehe!") + " She pauses. " + say("I guess that means I can start taking Sterilex the normal way, huh?") + " She giggles, and grabs a Sterilex pill from her shop setup, popping it into her mouth and swallowing. " + say("Feel free to have some fun with me whenever you’d like!") + " You grin with her, and think about what you want to do next.";
    } else {
      t = p(
        say("Hey there, [pc.name]! Welcome back here! It’s been a while, hasn’t it?") + " She gives a little giggle. " + say("I decided to completely go back to normal! No more bunny jokes, or saying ‘oh, you’re so cute!’") + " She rolls her eyes. " + say("Now I’m back to the basics of being human. I guess I can take a Sterilex and keep it going until we both want kids! Taking it the vanilla way, hehee!") + " She steps over to the Sterilex box on her shelf, takes a pill out and swallows it.",
        say("Ready for some fun whenever you are!") + " You grin, laughing with her, and then try to decide what you’d like to do with her, if anything."
      );
    }
    applyShellyCure(kind);
    setF("LESSAU", 6);
    output(t);
    next(toCabin);
  }

  // =====================================================================
  //  HOOKS INTO SHELLY'S SHIP MENUS (Shelly-Custom-Talk-Menu.js)
  // =====================================================================

  function addTalkButtons() {
    if (!enabled()) return;
    if (f("FAILED")) { addDisabledButton(2, "Cure?", "Cure?", "Shelly doesn’t want to hear about cures from you anymore."); return; }
    if (f("CURED")) { addDisabledButton(2, "Cure?", "Cure?", "Shelly is already cured."); return; }
    var lash = num("LASH"), les = num("LESSAU");
    if (lash === 1) addButton(7, "Lash Cure?", lashPitch, "Doctor Lash Cure?", "Explain about Dr. Lash’s cure. This will start something you can fail, so you should save before doing this.");
    else if (lash === 3) {
      if (now() >= num("LASH_DUE")) addButton(7, "Decision?", lashDecision, "Cure Decision?", "Ask Shelly about her decision with Dr. Lash.");
      else addDisabledButton(7, "Decision?", "Cure Decision?", "Shelly is still thinking it over. Give her another " + hoursLeft(num("LASH_DUE")) + " hours.");
    } else if (lash === 4) {
      if (now() >= num("LASH_NO_AT") + 3 * DAY) addButton(7, "Lash Again?", lashAskAgain, "Dr. Lash Again?", "Ask Shelly if she’d reconsider Dr. Lash’s cure. She’ll think it over for another day.");
      else addDisabledButton(7, "Lash Again?", "Dr. Lash Again?", "Shelly only just turned Dr. Lash down. Give her another " + hoursLeft(num("LASH_NO_AT") + 3 * DAY) + " hours before asking again.");
    } else if (lash === 5) addButton(7, "Change Mind", lashChangeMind, "Change your Mind", "Tell Shelly you changed your mind and you’ll go get sterilized. This is permanent for this save. Fertility and virility transformatives and implants do nothing.");

    if (les === 4) {
      if (now() >= num("LESSAU_NO_AT") + 2 * DAY) addButton(8, "Lessau Cures?", lessauAskAgain, "Dr. Lessau’s Cures?", "Ask Shelly if she’d like another look at Dr. Lessau’s cures.");
      else addDisabledButton(8, "Lessau Cures?", "Dr. Lessau’s Cures?", "Shelly only just turned the cures down. Give her another " + hoursLeft(num("LESSAU_NO_AT") + 2 * DAY) + " hours before asking again.");
    }
    else if (les === 2 && num("PARTIAL") !== 1) addButton(8, "Samples", shellyGatherSamples, "Gather Samples", "Gather Dr. Lessau’s samples from Shelly.");
    else if (les === 2 && num("BLOOD") !== 1) {
      if (num("SYRINGE") === 1) addButton(8, "Blood Sample", shellyBlood, "Blood Sample", "Gather the remaining blood sample from Shelly.");
      else addDisabledButton(8, "Blood Sample", "Blood Sample", "Shelly won’t give blood without a proper tool. Ask Dr. Lessau.");
    }
  }

  function patchCabinMenu() {
    // Called right after the original cabin menu is built.
    if (!enabled()) return;
    var cured = f("CURED");
    if (cured) {
      addDisabledButton(1, "Assist", "Assist", "No more eggs to lay!");
      addButton(2, "Sex", window.tnShellyCureSexMenu, "Sex", "Have some fun with Shelly.");
    }
    if (num("NEED_BANDAIDS") === 1 && num("BANDAIDS") !== 1) addButton(5, "Shower Cab.", showerCabinet, "Shower Cabinet", "Grab a bandaid and cotton ball from the shower cabinet.");
  }

  function crewButton(slot) {
    // Replaces Shelly's crew-console button while she's away from her bunk.
    var lash = num("LASH");
    if (lash === 6) {
      if (onTarkus()) {
        addButton(slot, "Shelly", lashReady, "Ready?", "Ask if Shelly is ready to go to Dr. Lash’s lab.");
        return "\n\nShelly is waiting by the airlock, ready to go see Dr. Lash.";
      }
      addDisabledButton(slot, "Shelly", "Shelly", "Shelly is waiting by the airlock. Fly to Tarkus.");
      return "\n\nShelly is waiting by the airlock for you to land on Tarkus.";
    }
    if (lash === 7) {
      addDisabledButton(slot, "Shelly", "Shelly", "Shelly is waiting by the airlock until you’ve paid Dr. Lash.");
      return "\n\nShelly is waiting by the airlock until you’ve paid Dr. Lash.";
    }
    if (recovering()) {
      var msg = f("RECOVER_MSG") + " Wait another " + hoursLeft(num("RECOVER_UNTIL")) + " hours.";
      addDisabledButton(slot, "Shelly", "Shelly", msg);
      return "\n\n" + msg;
    }
    return null;
  }

  // =====================================================================
  //  DOCTOR MENUS: watch the game build Lash's and Lessau's menus and add buttons
  // =====================================================================

  function doctorButtons(npc) {
    var list = [];
    if (npc === "lash") {
      if (questOpen() && num("LASH") === 0) list.push([true, "Shelly Cure?", lashAsk, "Shelly Cure?", "Ask Doctor Lash if he can procure a cure for Shelly."]);
      if (num("LASH") === 7) {
        if (credits() >= LASH_PRICE) list.push([true, "Pay Him", function () { lashPay(true); }, "Pay Him", "Pay Dr. Lash 50,000 credits for his service."]);
        else list.push([false, "Pay Him", null, "Pay Him", "You need 50,000 credits."]);
      }
      if (num("LASH_DEBT") > 0) {
        if (credits() >= num("LASH_DEBT")) list.push([true, "Pay Debt", lashPayDebt, "Pay Debt", "Pay Dr. Lash the " + num("LASH_DEBT") + " credits you owe him."]);
        else list.push([false, "Pay Debt", null, "Pay Debt", "You owe him " + num("LASH_DEBT") + " credits."]);
      }
    } else if (npc === "lessau") {
      var les = num("LESSAU");
      if (questOpen() && les === 0) list.push([true, "Shelly Cure?", lessauAsk, "Shelly Cure?", "Ask Doctor Lessau if curing Shelly of her eggs would be an option with him."]);
      if (!f("CURED") && !f("FAILED") && les === 1) {
        var miss = missingEggs();
        if (!miss.length) list.push([true, "Give Eggs", lessauGiveEggs, "Give Eggs", "Give one of each of Shelly’s small eggs to Dr. Lessau."]);
        else list.push([false, "Give Eggs", null, "Give Eggs", "Assist Shelly to collect one of each small egg color. Still missing: " + miss.join(", ") + "."]);
      }
      if (!f("CURED") && !f("FAILED") && les === 2 && num("SYRINGE") !== 1) list.push([true, "Syringe?", lessauSyringe, "Blood Syringe?", "Ask about getting a syringe so Shelly doesn’t have to be cut to get the blood sample."]);
      if (!f("CURED") && !f("FAILED") && les === 2 && num("BLOOD") === 1) list.push([true, "Samples", lessauGiveBlood, "Give Samples", "Give Dr. Lessau Shelly’s blood sample and the rest of the case."]);
      if (!f("CURED") && !f("FAILED") && les === 3) {
        if (now() >= num("LESSAU_DUE")) list.push([true, "Ask Cures", lessauAskCures, "Ask about Cures", "Check in on Dr. Lessau’s cures for Shelly."]);
        else list.push([false, "Ask Cures", null, "Ask about Cures", "Dr. Lessau needs another " + hoursLeft(num("LESSAU_DUE")) + " hours."]);
      }
      if (num("LESSAU_DEBT") > 0) {
        if (credits() >= num("LESSAU_DEBT")) list.push([true, "Pay Debt", lessauPayDebt, "Pay Debt", "Pay Dr. Lessau the " + num("LESSAU_DEBT") + " credits you owe him."]);
        else list.push([false, "Pay Debt", null, "Pay Debt", "You owe him " + num("LESSAU_DEBT") + " credits."]);
      }
    }
    return list;
  }
  // Called from the Replace anchors in Dr. Lash's and Dr. Lessau's menus. Returns the next free slot.
  window.tnShellyCureDoctorButtons = function (npc, slot) {
    if (!enabled()) return slot;
    var list = doctorButtons(npc);
    for (var i = 0; i < list.length && slot < 14; i++, slot++) {
      if (npc === "lash" && slot === 4) slot++; // Lash's bothrioc quest button
      var b = list[i];
      if (b[0]) addButton(slot, b[1], b[2], b[3], b[4]);
      else addDisabledButton(slot, b[1], b[3], b[4]);
    }
    return slot;
  };

  // =====================================================================
  //  POST-CURE SEX MENU (author: Techy-Nest)
  //  Six scenes from Shelly-PostCure-Sex-Draft-v2.md. Every scene supports
  //  bipedal, taur and naga Steele, herms, cockvines and cunt-snakes.
  // =====================================================================

  function cureKind() { return f("CURED") || ""; }
  function byCure(map) { var k = cureKind(); return map[k] !== undefined ? map[k] : (map.other || ""); }
  function bunny() { return cureKind() !== "blue"; }
  function affection() { return Math.max(0, Math.min(10, Number(flags.TN_SHELLY_AFFECTION) || 0)); }

  function bodyType() {
    try { if (pc.isTaur && pc.isTaur()) return "taur"; } catch (err) {}
    try { if (pc.isNaga && pc.isNaga()) return "naga"; } catch (err2) {}
    return "biped";
  }
  function gear() {
    var g = { cock: false, vag: false, tailCock: false, tailCunt: false, knot: false };
    try { g.cock = pc.hasCock(); } catch (err) {}
    try { g.vag = pc.hasVagina(); } catch (err) {}
    try { g.tailCock = !!(pc.hasTailCock && pc.hasTailCock()); } catch (err) {}
    try { g.tailCunt = !!(pc.hasTailCunt && pc.hasTailCunt()); } catch (err) {}
    try { g.knot = g.cock && pc.hasKnot && pc.hasKnot(0); } catch (err) {}
    g.herm = g.cock && g.vag;
    g.phallus = g.cock || g.tailCock;
    return g;
  }
  function longTongue() {
    try { if (pc.hasLongTongue && pc.hasLongTongue()) return true; } catch (err) {}
    try { if (pc.hasTongueFlag && GLOBAL.FLAG_LONG !== undefined && pc.hasTongueFlag(GLOBAL.FLAG_LONG)) return true; } catch (err2) {}
    return false;
  }
  function loadSize() {
    var q = 0;
    try { q = Number(pc.cumQ()) || 0; } catch (err) {}
    if (q <= 500) return { size: "small", big: false, huge: false };
    if (q <= 1000) return { size: "fair-sized", big: false, huge: false };
    if (q <= 1500) return { size: "large", big: true, huge: false };
    if (q <= 2000) return { size: "extra-large", big: true, huge: false };
    return { size: "huge", big: true, huge: true };
  }
  // Steele's own body (TN_SteeleBody_v2.9.js): prehensile cock, suula venom. Only for a real cock, not a cockvine.
  function steeleBody(g, mode) {
    if (!g.cock || !window.tnSteeleSex) return "";
    try { return window.tnSteeleSex.vag({ who: "Shelly", npc: typeof chars !== "undefined" && chars ? chars.SHELLY : null, mode: mode || "thrust" }); } catch (err) { return ""; }
  }
  // A cockvine stands in for a missing cock.
  function cockSwap(text, g) { return g.cock ? text : text.split("[pc.cock]").join("[pc.tailCock]"); }

  function sexBust() {
    if (typeof showBust === "function") showBust(curedBustName(true) || (window.tnShellyBustName ? window.tnShellyBustName(true) : "SHELLY_NUDE"));
    showName("Shelly");
    author("Techy-Nest");
  }
  function sexScene() { clearOutput(); sexBust(); }

  function firstTimeDone() { return num("SEX_FIRST") === 1; }

  window.tnShellyCureSexMenu = function () {
    if (!enabled() || !cureKind()) { toCabin(); return; }
    clearOutput(); sexBust();
    var g = gear();
    output("Shelly looks up as you sit down beside her on the bunk, and she knows exactly what you have in mind. " + say("Oh? What did you want to do, [pc.name]?"));
    clearMenu();
    if (!firstTimeDone()) {
      addButton(0, "First Time", sexFirstTime, "First Time", "Your first time with Shelly since the cure.");
      addButton(14, "Back", toCabin, "Back", "Return to her cabin.");
      return;
    }
    actButtons(g, false);
  };

  function actButtons(g, first) {
    clearMenu();
    if (!g.phallus) addDisabledButton(0, "Make Love", "Make Love", "Requires a phallus.");
    else if (affection() < 5) addDisabledButton(0, "Make Love", "Make Love", "Shelly needs to feel closer to you first. (Affection 5+)");
    else addButton(0, "Make Love", function () { sexMakeLove(first); }, "Make Love", "Slow, face-to-face lovemaking.");
    if (g.phallus) addButton(1, "She Rides", function () { sexSheRides(first); }, "She Rides", "Let Shelly take the lead on top.");
    else addDisabledButton(1, "She Rides", "She Rides", "Requires a phallus.");
    addButton(2, "Eat Her Out", function () { sexEatOut(first); }, "Eat Her Out", "Go down on Shelly.");
    if (g.cock || g.vag || g.tailCock || g.tailCunt) addButton(3, "Her Mouth", function () { sexHerMouth(first); }, "Her Mouth", "Let Shelly use her mouth on you.");
    else addDisabledButton(3, "Her Mouth", "Her Mouth", "You need something for her to put her mouth on.");
    if (g.vag || g.tailCunt) addButton(4, "Grind", function () { sexGrind(first); }, "Grind", "Grind against Shelly.");
    else addDisabledButton(4, "Grind", "Grind", "Requires a vagina or a tail-cunt.");
    try { if (window.tnMultiDick) window.tnMultiDick.offer(5, "Double Dick", function () { sexDoubleDick(first); }, "Her pussy and her ass at once."); } catch (err) {}
    if (!first) addButton(14, "Back", toCabin, "Back", "Return to her cabin.");
  }

  // ---------- 1. First Time ----------
  function sexFirstTime() {
    sexScene();
    var t = p(
      "Shelly is sitting cross-legged on her bunk when you come in. " + byCure({
        lash: "She laughs at herself ruefully, staring down at her hands.",
        other: "She’s turning an empty Sterilex blister pack over and over in her fingers. She tosses it toward the bin, misses, and laughs at herself."
      }),
      say("I keep waiting for the cramps,") + " she admits. " + say("For the pressure. Every few hours, for years, there was always another egg on the way. And now there just… isn’t.") + " She presses a palm to her flat stomach like she still doesn’t quite believe it. " + byCure({
        lash: say("Nothing in there at all, now. Forever. That’s going to take some getting used to.") + " She shivers as her own fingers brush her skin. " + say("Everything’s so much more… sensitive, too. Dr. Lash didn’t mention that part."),
        other: say("Just me in here. And when I want more than me, that’ll be my choice.")
      }),
      "She looks up at you. " + (bunny() ? "Her ears flick forward" : "Where her ears used to flick, she tucks her hair back instead") + ", and her grin turns shy. " + say("I want to know what it feels like now. With you. Without worrying about what happens after. Will you…?"),
      "You don’t need to be asked twice."
    );
    output(t);
    actButtons(gear(), true);
  }
  function firstClosing(first) {
    if (!first) return "";
    setF("SEX_FIRST", 1);
    return "\n\nAfterward she lies tangled with you, unusually quiet. " + say("That was the first time in years I didn’t have to think about my body doing something without me,") + " she murmurs into your shoulder. She squeezes you tight as she says it, as if she’s afraid you’ll slip away. " + say("Thank you, [pc.name]. For finding a way.");
  }

  // ---------- shared climax afterglow for cock scenes ----------
  function knotAfter(g, how) {
    var load = loadSize();
    if (g.knot) {
      return "\n\n" + (how === "ride" ? "She flops down onto your chest, and you stay tied together" : "You stay tied, spooning her") + ", waiting for your knot to go down. She doesn’t seem to mind the wait one bit, and every so often she wiggles her hips just to feel the tug of it and gasp. You trade lazy kisses and quiet, silly words while the minutes drift by. It’s a while before it slips free with a wet pop, and she giggles, then moans as your " + load.size + " load finally has room to " + (load.huge ? "rush out onto the bed." : load.big ? "rush out." : "leak out.");
    }
    return "\n\n" + (how === "ride" ? "She flops down onto your chest with a happy sigh, and you ease" : "You chuckle and spoon her for a bit, easing") + " your " + (g.cock ? "[pc.cockLength]-inch [pc.cock]" : "[pc.tailCock]") + " out and letting part of your " + load.size + " load " + (load.huge ? "flood out onto the bed." : load.big ? "rush out onto the bed." : "leak out.") + " She squirms at the warm trickle and laughs under her breath. You tug the blanket up over the two of you and let her settle against you. Her breathing slows, and for a long while neither of you says a word.";
  }
  function pillLine() {
    var fam = window.tnShellyFamily && window.tnShellyFamily.pillLine();
    if (fam) return fam;
    return byCure({ lash: "She hums contentedly at the warmth, with nothing to worry about now.", other: say("Good thing I took my pill,") + " she teases, breathless." });
  }

  // ---------- 2. Make Love ----------
  function sexMakeLove(first) {
    sexScene();
    var g = gear(), body = bodyType(), t;
    if (body === "taur") {
      t = p(
        "Your tauric body won’t fit on her bunk, so Shelly scoots to the edge of the mattress and lies back with her legs spread, grinning up at you. " + say("Okay, big [pc.raceShort]. Walk forward.") + " You step over her carefully, bracing your forelegs on either side of the bunk, and the frame creaks as you lean some of your weight on it. She reaches up beneath your barrel to find your [pc.cock] by touch, stroking it a few times just to feel it twitch in her hand. Then she guides it into place against her slick folds and holds it there." + (g.herm ? " She can just reach your [pc.vagina] beneath you, and she traces it with two fingers while she waits." : ""),
        say("Slowly,") + " she calls up to you, and you can hear the smile in it. " + say("I want to feel all of it.") + " You can’t see her face from up here, only the shape of her legs as they wrap around your flanks as far as they’ll go. She gives you a squeeze with them, a little nudge that means go on. You lower your weight a fraction at a time until the head of your [pc.cock] starts to press into her."
      );
    } else if (body === "naga") {
      t = p(
        "You coil your long tail beneath her and around her, lifting Shelly off the bunk and into a nest of warm scales. Loop by loop you bring her up until the two of you are face to face, her legs draped over your coils and her arms around your neck. She runs her hands down your scaled length in wonder, following the ripple of muscle as you shift beneath her. " + say("Oh, this is cheating,") + " she gasps. " + say("I’m never going to want to do it any other way.") + (g.herm ? " Her heel finds your slit as she settles, pressing and rubbing until you’re as breathless as she is." : ""),
        say("Slowly,") + " she breathes against your mouth. " + say("I want to feel all of it.") + " You tighten the coils under her just a little, and she sinks toward your [pc.cock] with no effort of her own. The head of it nudges against her slick folds and stops there while she shivers. She laughs under her breath and tells you she has never felt so held in her life."
      );
    } else {
      t = p(
        "You ease Shelly back onto her bunk. She pulls you down with her, legs looping around your hips, chocolate skin warm under your hands. With no swollen, egg-heavy belly between you anymore, you can lie chest to chest with her, close enough to feel her heartbeat speed up. Your [pc.cock] slides along her slick folds, and she rocks up against it with a soft, greedy little sound." + (g.herm ? " Your own [pc.vagina] is already wet just from the press of her thigh against it, and she notices, sliding a hand down between you to tease it." : ""),
        say("Slowly,") + " she breathes. " + say("I want to feel all of it.") + " She reaches down and lines you up herself, her fingers light around your shaft. Then she lets go, lays both hands flat on your back and looks up at you. Her eyes are bright and a little nervous, and very, very sure."
      );
    }
    t = p(t,
      "You sink into her an inch at a time, and she lets out a long breath that seems to go on forever. She’s tight and wet and shaking, and when you bottom out she lets out a long, shuddering sigh that turns into a giggle. Her fingers dig into you and then slowly relax as she gets used to the stretch. " + byCure({
        pink: "Her arousal smells like spun sugar, sweet enough to make your mouth water.",
        red: "There’s no candy-shop sweetness in the air anymore, just her, warm and musky, and you like it more than you expected to.",
        blue: "Without the bunny ears, every expression shows on her face, and right now that face is pure bliss.",
        lash: "Her dark-tipped ears fold back flat as she arches into you, gasping at every inch. She’s so sensitive now that even your breath on her nipples makes her clench around you."
      })
    );
    var sbLove = steeleBody(g);
    if (sbLove) t = p(t, sbLove);
    t = p(t,
      body === "taur"
        ? "For a long moment you just stay there, buried in her, while she gets used to you. You feel her palms wander up the underside of your barrel, petting and stroking, and her legs squeeze your flanks in slow, happy pulses. " + say("Don’t move yet,") + " she calls up to you. " + say("I just want to feel it.")
        : "For a long moment neither of you moves. Shelly cups your face in both hands and just looks at you, " + (bunny() ? "her ears trembling" : "her eyes shining") + ", and then she kisses you, slow and deep, her walls fluttering around you with every little hitch of her breath. You kiss her back just as slowly, and for a while that’s all there is. " + say("Hi,") + " she whispers against your lips, and giggles at herself.",
      "When you do start to move, you draw back almost all the way, so slowly that she whines, and then sink back in just as slowly. She gasps every time you bottom out. Each long stroke drags a new sound out of her, a sigh, a whimper, a broken piece of your name. You do it again, and again, never hurrying, until she’s rocking up to meet you and her nails are digging into " + (body === "taur" ? "your flanks" : body === "naga" ? "your scales" : "your back") + "."
    );
    t = p(t,
      body === "taur"
        ? "Beneath you, her hands never stop moving. She strokes the underside of your barrel, scratches lightly along your belly, and digs her heels into your flanks whenever you pull back too far. Every so often she tugs on one of your forelegs just to feel you brace yourself over her. When you groan, she laughs up at you, breathless and very pleased with herself."
        : "Her hands never stop moving. They roam over your shoulders and down your back, tracing every muscle as it works, then slide lower to pull you in tighter on every stroke. " + (body === "naga" ? "She strokes your coils wherever she can reach them, marveling at the way they flex and shift under her. " : "She hooks her ankles together behind you and uses them to hold you deep at the bottom of each thrust. ") + "When you dip your head to kiss her throat, she tips her chin back to give you more of it. Her pulse races under your lips.",
      "You find a slow, rolling rhythm together, and neither of you is in any hurry to change it. " + (body === "taur" ? "She calls encouragement up to you between thrusts, half words and half moans." : "She kisses you between thrusts, nips your lip and whispers encouragement against your ear.") + " " + say("Just like that. Don’t you dare speed up.") + " You don’t. Her breath goes ragged anyway, and you feel her start to tighten around you on every stroke.",
      "The cabin is quiet except for the two of you: the creak of the bunk, the wet sound where you meet, her soft, hitching gasps. Sweat beads on her chocolate skin and on yours, and wherever you touch you slide together. " + byCure({
        pink: "The candy smell of her grows thick and heavy in the warm air.",
        red: "Her own warm scent fills the little room, and it goes straight to your head.",
        blue: "Her face hides nothing, and every flicker of pleasure crosses it plainly.",
        lash: "Every brush of skin makes her twitch and clench, as if she’s feeling everything twice over."
      }) + " " + say("I’m close,") + " she whispers. " + say("Stay with me.")
    );
    t = p(t,
      "You stay with her. Her breath hitches and she clenches around you, cumming with " + (body === "taur" ? "a cry that rings off the cabin walls" : "a muffled cry against your neck") + ". Her whole body shakes with it, and she holds on through every wave." + (g.herm ? " Her fingers keep working your [pc.vagina] the whole time, and you cum in both places at once." : "") + " You follow her over soon after" + (g.knot ? ". Your [pc.knot] finally pushes in at the last moment, tying the two of you together intimately as you spill deep inside her." : ", spilling deep inside her.") + " " + pillLine()
    );
    t = p(t, "Neither of you wants to let go just yet. You stay joined, catching your breath, while little aftershocks run through her and squeeze you one more time. " + (body === "taur" ? "She strokes your belly from underneath and hums happily to herself." : "She peppers your face with lazy kisses, laughing breathlessly between them.") + " " + say("I could get used to this,") + " she murmurs.");
    if (g.tailCock && g.cock) t = p(t, "Your [pc.tailCock] isn’t content to stay out of it. It snakes up between you, and Shelly squeaks as it nudges at her. She bites her lip, looks at you, and nods. With a little patience you work it in alongside your [pc.cock], stretching her wonderfully full while she claws at your back.");
    if (g.tailCock && !g.cock) t = p(t, "Shelly takes hold of your [pc.tailCock] in both hands and guides it in herself. She sighs as it squirms deeper, finding every spot that makes her toes curl. " + say("It knows exactly where to go,") + " she gasps. After that she just holds on and lets it work.");
    if (g.tailCunt) t = p(t, "Your [pc.tailCunt] curls around Shelly’s thigh, hungry and wet. She laughs, catches it, and slides two fingers into it as you move together. She pumps them in time with your thrusts until you’re both shaking. Every time it clenches on her fingers, you feel it all the way up your spine.");
    t = cockSwap(t, g) + knotAfter(g, "spoon") + firstClosing(first);
    if (window.tnShellyFamily) t += window.tnShellyFamily.afterCum(g);
    finishSex(t);
  }

  // ---------- 3. She Rides ----------
  function sexSheRides(first) {
    sexScene();
    var g = gear(), body = bodyType(), t;
    if (body === "taur") {
      t = "Riding a taur takes some creativity. You lie down on the deck on your side, and Shelly circles you twice with her hands on her hips, working out the geometry like it’s a puzzle. Then she climbs over your lower body with a determined look, straddling your hindquarters to reach your [pc.cock]. It’s awkward, then it isn’t, and then she’s sinking down on you with a groan that makes your hind legs kick." + (g.herm ? " One of her hands slips down to your [pc.vagina] and stays there." : "");
    } else if (body === "naga") {
      t = "You lie back on the floor with your tail stretched out, and Shelly straddles your hips with a wicked little grin. Your coils curl up around her waist and support her like a living saddle, and she pats them approvingly. " + say("Oh, I could ride this all day,") + " she decides. She braces herself on the loops of your tail and sinks down onto your [pc.cock] with a long, happy sigh." + (g.herm ? " She grinds back against your slit as she settles, and keeps doing it." : "");
    } else {
      t = "Shelly pushes you flat onto her bunk with surprising strength and swings a leg over your hips. " + say("My turn to drive,") + " she announces. She sinks down onto your [pc.cock] with a long, satisfied groan, then plants her hands on your chest and wiggles to get comfortable. Without the old weight of eggs she’s light and bouncy, and she’s clearly delighted by it.";
    }
    t = p(t, "She takes her time finding her rhythm. At first it’s just slow circles of her hips, grinding you as deep as you’ll go and watching your face to see what you like. Then she lifts up, slowly, until only the tip of your [pc.cock] is left inside her, holds herself there just long enough to make you squirm, and sinks back down with a satisfied little hum. " + say("I like being in charge,") + " she decides.");
    t = p(t, body === "taur"
      ? "Once she has the angle, she starts to move in earnest. She rises almost all the way off you and drops back down, again and again, her hands braced on your flank for balance. The slap of her thighs against your hindquarters fills the cabin. Every time she lands she lets out a little breathless whoop, as if she can’t believe how good it is."
      : body === "naga"
        ? "Once she has the feel of it, she starts to bounce faster than she ever could on her own. Your coils lift and lower her on every stroke, and she leans into them and lets them do half the work. She rises almost all the way off you and drops back down, gasping each time. " + say("This is so unfair,") + " she laughs, and doesn’t slow down one bit."
        : "Once she has the feel of it, she starts to move in earnest. She rises almost all the way off you before dropping back down, quick and light, her palms pressing into your chest for balance. The bunk creaks in time with her. Every time she lands she lets out a little breathless whoop, as if she can’t believe how good it is.");
    var details = [];
    details.push(bunny() ? "Her ears bob with every bounce, and she catches you staring and wiggles them on purpose." : "She tosses her hair back and laughs, enjoying " + (first ? "her newfound lightness and freedom to move." : "how light and free her body feels now."));
    if (cureKind() === "lash") details.push("Every time she comes down she shudders. She’s so sensitive now that she has to stop and catch her breath twice, laughing at herself, before she can keep going.");
    else details.push("She plays with the pace, speeding up until you’re both gasping, then slowing to a crawl just to watch your face fall. It’s clear she’s having the time of her life.");
    if (g.herm && body === "biped") details.push("She reaches back behind herself and finds your [pc.vagina], rubbing it in rhythm with her bouncing.");
    details.push(say("You should see yourself right now,") + " she teases.");
    t = p(t, details.join(" "));
    var sbRide = steeleBody(g, "ride");
    if (sbRide) t = p(t, sbRide);
    t = p(t, body === "taur"
      ? "You twist around as far as you can to watch her. She’s flushed all the way down to her chest, her breasts bouncing with every stroke, and when she sees you looking she grabs one and squeezes it, putting on a show just for you. Her pace picks up, the slap of her thighs against your hindquarters getting louder and faster. She throws her head back and moans loud enough to be heard out in the corridor."
      : "You reach up and fill your hands with her: her hips, her waist, her breasts, bouncing with every stroke. She leans into your touch and covers your hands with her own, pressing them harder against her. Her pace picks up, the slap of skin on skin getting louder and faster, and her moans climb right along with it. She throws her head back and stops caring who might hear.");
    t = p(t, "Then she leans down over you, her hair falling around both your faces like a curtain, and kisses you hard. She keeps her hips moving the whole time, shorter and faster now, grinding down at the bottom of every stroke. " + byCure({
      pink: "Her candy-sweet scent is everywhere, and you can taste it on her lips.",
      red: "She smells of warm musk and sweat, and you breathe her in between kisses.",
      blue: "Her bare face is open and flushed, and every feeling plays across it for you to see.",
      lash: "She’s trembling all over, and every kiss makes her clench and gasp against your mouth."
    }) + " " + say("Don’t you dare finish before me,") + " she pants. " + say("I’m driving, remember?"));
    t = p(t, "You hold on for her. She sits back up and rides you harder, chasing it now, her thighs starting to shake with the effort. Her breath comes in short, high little gasps that climb and climb. You can feel her getting tighter with every drop of her hips. " + say("Almost, almost, almost,") + " she chants under her breath.");
    t = p(t,
      "She rides you until her thighs shake, then grinds down hard and cums, squeezing you so tightly that you let go at the same moment." + (g.knot ? " She sinks down onto your [pc.knot] as you cum, gasping as it locks her in place on top of you." : "") + (g.herm ? " Your [pc.vagina] clenches as you cum in both places." : "") + " Her cry breaks off into a laugh halfway through, high and giddy. You feel every pulse of your release inside her, and she feels it too, shivering each time. " + pillLine()
    );
    t = p(t, "For a few long seconds she stays upright, head thrown back, trembling all over and squeezing you in slow pulses as if she wants to wring out every last drop. Then she opens her eyes, looks down at you, and breaks into a dazed, delighted grin. " + say("I drove,") + " she says proudly. " + say("Did you see? I drove."));
    if (g.tailCock && g.cock) t = p(t, "While she rides your [pc.cock], your [pc.tailCock] slides around behind her and teases her " + (bunny() ? "tailhole" : "ass") + " until she begs you to push in. When you do, she freezes, mouth open, and then rides you twice as hard. Being filled in both places at once turns her laughter into long, helpless moans. She doesn’t slow down again until she’s finished.");
    if (g.tailCock && !g.cock) t = p(t, "Shelly sits back against your hips and pulls your [pc.tailCock] forward between her thighs. She sinks down onto it and rides it while you watch, her hands wrapped around the base to hold it steady. It squirms inside her as she moves, and she gasps at every twist. " + say("It wiggles!") + " she squeals, delighted.");
    if (g.tailCunt) t = p(t, "Your [pc.tailCunt] snakes up her back and latches onto her " + (bunny() ? "fluffy tail" : "shoulder") + ", then slides down to suckle at her fingers. She lets it milk two of her fingers the whole time she rides. Every squeeze it gives her makes you shiver, and she notices. She starts pumping her fingers into it just to watch you squirm.");
    t = cockSwap(t, g) + knotAfter(g, "ride") + firstClosing(first);
    if (window.tnShellyFamily) t += window.tnShellyFamily.afterCum(g);
    finishSex(t);
  }

  // ---------- 4. Eat Her Out ----------
  function sexEatOut(first) {
    sexScene();
    var g = gear(), body = bodyType(), t;
    if (body === "taur") t = "Shelly sits at the edge of the bunk, and you lower your forequarters, folding your front legs so your face is level with her lap. It takes a moment of shuffling to get the height right, and she giggles the whole time. Then she drapes her legs over your shoulders and holds on tightly. " + say("Comfy down there?") + " she asks, already a little breathless.";
    else if (body === "naga") t = "You coil low on the deck and lift Shelly on a loop of your tail until she’s sitting at mouth height, supported and spread, with your tongue free to do its work. She grabs at your coils for balance and then realizes she doesn’t need to, because they hold her perfectly still. " + say("Oh,") + " she says faintly, looking down at you. " + say("You’ve thought about this.") + (longTongue() ? " She learns exactly how deep a tongue like yours can reach, and it’s a lesson she won’t soon forget." : "");
    else t = "You kneel at the edge of Shelly’s bunk and pull her hips to the edge. She props herself up on her elbows to watch you, already blushing. You run your hands slowly up the outsides of her thighs and back down again, just to feel her shiver. " + say("You’re staring,") + " she mumbles, and doesn’t close her legs one bit.";
    t = p(t, "You don’t go straight for it. You kiss the inside of one knee, then the other, and work your way up her thighs one slow kiss at a time, until she’s squirming and trying to tug you higher. " + say("You’re doing that on purpose,") + " she accuses. You are. You blow a soft breath over her folds, and she whimpers.");
    t = p(t,
      "When you finally give her one long, slow lick from bottom to top, she jolts so hard the bunk creaks. " + byCure({
        pink: "She’s as sweet as ever: honeyed, candy-sweet slickness that coats your tongue. You can’t stop. She giggles. " + say("I kept that part for you, you know."),
        red: "She’s salty, musky and real, and she watches you nervously until you groan into her and dive back in. " + (first ? say("Oh thank the stars, you like it.") : say("I’m still glad you like it, for sure.")) + " She flops back with a relieved laugh.",
        blue: "She tastes like a woman, simple and clean, and she squirms more than she used to, sensitive in new places. She gasps at spots that never used to do a thing for her. " + say("Since when does <i>that</i> feel good?"),
        lash: "The candy sweetness has faded to a faint, warm musk. She seems almost shy about it until you show her how much you enjoy it, and then she’s squirming and gasping at every lap of your tongue, far more sensitive than she ever was before. Her dark-tipped ears fold back, and she claps both hands over her mouth to muffle herself."
      }),
      "You take your time learning her all over again. Long, flat strokes from bottom to top, then little flicks around her clit, then your lips closing over it to suck, gently, while she " + (bunny() ? "grabs at her own ears" : "clutches the sheets") + " and babbles nonsense. Every time she gets too loud, you slow down, and every time you slow down, she begs. You lose track of how long you keep her right there on the edge of it.",
      "Her hands find your head and hold on. She doesn’t push, not quite, but she tugs you closer whenever you pull back, and her thighs tremble against your cheeks. " + say("Please,") + " she whispers, then louder. " + say("Please, [pc.name], I’m going to lose my mind.") + " You hum against her in answer, and she squeals at the buzz of it.",
      "When she’s soaked and shaking, you slide " + (longTongue() ? "your long tongue deep inside her, curling it against all the spots fingers could never reach," : "two fingers into her and curl them up against that soft, spongy spot,") + " and keep your mouth on her clit. Shelly’s back arches clean off the bunk. " + say("Right there! Don’t you dare stop, [pc.name]!") + " You don’t dare."
    );
    t = p(t, "You work her steadily, never changing what’s working, just keeping it going and going while her gasps pitch higher. " + (body === "taur" ? "Her heels drum against your shoulders, and her fingers knot in your [pc.hair]." : body === "naga" ? "Your coils tighten around her hips to hold her still as she starts to buck." : "Her hips buck against your face, and you hold them down with both hands.") + " Slickness runs down your chin and you don’t care. She’s gone quiet now, all held breath and trembling, right on the edge.");
    t = p(t,
      "You lick and suck until she’s tugging at your " + (body === "biped" ? "hair" : "[pc.hair]") + ", thighs clamping around your head, and she cums with a wail that would have embarrassed her back at the bar. Her whole body goes tight and then shudders, wave after wave. You keep your mouth on her, gentler now, easing her through it. She’s twitching and laughing by the end, pushing weakly at your head." + (cureKind() === "lash" ? " She cums twice, the second time almost right after the first, and has to push your head away, laughing and twitching." : "")
    );
    t = p(t, "You give her one last slow kiss, right on her clit, and she yelps and squirms away from it. " + say("Too much, too much!") + " she giggles, curling up on her side. Her legs are still shaking. She lies there a moment with her eyes closed, catching her breath, a dreamy smile on her face.");
    t = p(t, "Afterward she tugs you up beside her and kisses you, tasting herself on your lips without a hint of shyness. " + say("Mmm. You’re good at that,") + " she murmurs, still a little out of breath. " + say("Really, really good at that.") + " She tucks herself against you and sighs happily. " + say("Give me five minutes and I’ll figure out how to pay you back."));
    if (g.tailCock) t = p(t, "While you eat her out, your [pc.tailCock] curls up to her lips. Shelly takes it into her mouth gratefully and sucks it in time with your tongue. Every time you make her moan, she moans around it, and the vibration goes straight through you. By the time she cums, it’s throbbing and spilling into her mouth, and she swallows without missing a beat.");
    if (g.tailCunt) t = p(t, "Your [pc.tailCunt] slides up between her breasts, and she plays with it absently while you work on her. She rubs its lips, sucks on it and dips her fingers inside, matching her touches to yours without really meaning to. Each time you make her gasp, she pushes her fingers deeper. It clenches and drips all over her chest by the end.");
    finishSex(t + firstClosing(first), !(g.tailCock || g.tailCunt));
  }

  // ---------- 5. Her Mouth ----------
  function sexHerMouth(first) {
    sexScene();
    var g = gear(), body = bodyType(), t;
    var legs = body === "taur" ? "hind legs" : body === "naga" ? "coils" : "[pc.legs]";
    var hips = body === "taur" ? "hind legs" : body === "naga" ? "coils" : "hips";
    if (body === "taur") {
      t = "Shelly crawls under your barrel and sits on the deck beneath you. You can’t see her, only feel her hands on your flanks and her mouth on your " + (g.herm ? "[pc.cock], then your [pc.vagina], back and forth" : g.cock ? "[pc.cock]" : g.vag ? "[pc.vagina]" : g.tailCock ? "[pc.tailCock]" : "tail") + ". Not seeing makes it intensely good, because you can’t predict where she’ll touch next. You hear her shifting around down there, getting comfortable, humming to herself. " + say("Don’t step on me,") + " she calls up, and giggles.";
    } else if (body === "naga") {
      t = "You rise up tall on your coils, and Shelly kneels in the curve of your tail, cradled by it, as she works on your " + (g.herm ? "[pc.cock] and the slit beneath it" : g.cock ? "[pc.cock]" : g.vag ? "slit" : g.tailCock ? "[pc.tailCock]" : "tail") + ". She leans back into the loops of your tail like a favorite armchair and looks up at you with a grin. Your tail tightens around her as you get close, and she pats it fondly every time it does. " + say("Comfy,") + " she declares.";
    } else {
      t = "Shelly kneels in front of you and looks up with an eager little smile. She rests her hands on your [pc.thighs] and gives them a squeeze, taking her time, clearly enjoying the view. " + say("I’ve wanted to do this all day,") + " she admits, cheeks darkening. " + say("So you just stand there and let me.");
    }
    t = p(t, body === "taur"
      ? "She starts slow, running her palms along the insides of your hind legs and kissing her way upward, so slowly that you find yourself shifting your weight and pushing back toward her. You hear her giggle somewhere beneath you. Her breath is warm against you, coming closer and closer without ever quite arriving. " + say("Patience,") + " she sings."
      : body === "naga"
        ? "She starts slow, kissing her way down the smooth scales of your lower belly, nuzzling and nibbling and taking her sweet time, until your coils are twitching restlessly around her. She traces the edges of your scales with her fingertips as if she’s memorizing them. Every time you shift, she stops and waits until you’re still again. " + say("Patience,") + " she sings."
        : "She starts slow, kissing the insides of your [pc.thighs] and working inward one teasing peck at a time, grinning up at you every time you twitch. Her breath is warm against your skin, coming closer and closer without ever quite arriving. When you groan at her, she only laughs. " + say("Patience,") + " she sings.");
    if (g.herm) {
      t = p(t,
        "Then she zeroes in on your [pc.cock], licking it like a lollipop from base to tip and back again. Her fingers find your [pc.vagina] at the same time, stroking your lips, then slipping slowly inside. You gasp, and she looks very pleased with herself. " + say("Two for one,") + " she murmurs.",
        "She takes your [pc.cock] into her mouth and bobs up and down on it while she fingers you, slow and steady, matching the two rhythms until you can’t tell which one is making you shake. " + (cureKind() === "pink" ? "Her sweet scent fills your nose." : bunny() ? "Her ears flop forward over her face, and she blows them out of the way with a huff." : "She glances up at you, eyes sparkling.") + " Her tongue swirls around you on every upstroke. Her fingers curl a little deeper on every down.",
        "Every so often she pulls off to switch, and buries her face between your legs instead, lapping at your [pc.vagina] while her hand strokes your slick [pc.cock]. Then she switches back, never letting either side go untouched for long. It’s dizzying. You stop trying to guess which she’ll choose next and just hold on.",
        "She gradually picks up speed until you groan into " + (body === "taur" ? "the cabin air" : "her hair") + ", " + (body === "taur" ? "" : "grasping her head and ") + "begging her not to stop. She doesn’t. In fact she speeds up at your moans, curling her fingers inside you and sucking harder. You can feel it building in both places at once.",
        "Your " + legs + " start to tremble, and she feels it and hums around you in approval. " + say("Go on,") + " she mumbles, the words half lost. She takes you as deep as she can and holds you there, her fingers pressing firmly against the spot that makes you see stars. There’s no holding back after that.",
        "You cum in both places at once. She swallows your load while her hand is showered with gooey girlcum, her throat working around you until you’re spent. Then she cleans your [pc.cock] dutifully and licks her hand clean as you watch. She makes a show of it, licking each finger slowly, one at a time."
      );
    } else if (g.cock) {
      t = p(t,
        "Then she wraps her hand around your [pc.cock] and licks a slow stripe up its length, from base to tip, watching your face the whole way. She does it again on the other side, then swirls her tongue around your [pc.cockHead] until you’re leaking for her. She catches the bead of precum on her tongue and hums at the taste. " + say("Mm. Hello there."),
        "She takes you into her mouth an inch at a time, humming happily, and starts to bob. Her hand works whatever she can’t fit, twisting gently on every upstroke. " + (bunny() ? "Her ears flop forward with every bob, and she keeps blowing them out of her face." : "She keeps glancing up at you, eyes sparkling, very pleased with herself.") + " The wet sounds she makes fill the cabin, and she doesn’t seem embarrassed by them at all.",
        "Every time you moan, she does it a little faster. Every time you twitch, she does it a little deeper. Before long she’s found a rhythm that has your " + legs + " trembling, and she isn’t letting up. Her free hand wanders, cupping and stroking whatever it can find.",
        "Then she pulls off with a pop and grins at you, lips shiny, and just strokes you for a while. She watches every twitch and every bead that wells up at your tip. " + say("You’re so easy to read,") + " she teases. " + say("I could do this for hours.") + " You’re not sure you’d survive it.",
        "When she takes you back into her mouth, she doesn’t tease any more. She sucks hard and bobs fast, her hand pumping in time, until your breath comes in ragged gasps. You feel your release rising and can’t do a thing to stop it. She can tell, and she only goes faster.",
        "You can’t hold back a groan, and you cum." + (g.knot ? " She wraps both hands around your [pc.knot] and squeezes as you cum, milking every drop." : "") + " She keeps you in her mouth through every pulse, swallowing it all. When you’re finally spent, she lets you slip free and licks you clean with slow, careful strokes. Then she wipes her chin and beams up at you." + (cureKind() === "pink" ? " She licks her lips afterward. " + say("Hmm. Fair trade for all the candy, I think.") : "")
      );
    } else if (g.vag) {
      t = p(t,
        "Then she nuzzles between your " + (body === "biped" ? "[pc.legs]" : "legs") + " and gives your [pc.vagina] one long, slow lick, bottom to top. You shiver. She does it again, slower, and you shiver harder. " + say("Oh, I like that,") + " she whispers, and does it a third time.",
        "She laps at you slow and thorough, tracing every fold, circling your [pc.clit] with the tip of her tongue and then backing away just before it’s enough. " + (bunny() ? "Her ears tickle your skin every time she moves her head." : "She hums against you, and you feel it all the way up your spine.") + " She’s in no hurry at all. When you whine, she only smiles against you.",
        "She slips a finger into you, then a second, and curls them gently while her tongue keeps working above. She finds the spot that makes you jolt and keeps coming back to it, pressing and rubbing. Your breath catches every time. She murmurs something encouraging that you can’t quite make out.",
        "When you start to rock against her face, she holds onto your " + hips + " and lets you. She closes her lips around your [pc.clit] and sucks in time with your movements. The wet, greedy sounds she makes are almost as good as what she’s doing. You stop caring about anything else.",
        "You’re right on the edge now, and she knows it. She slows down just enough to keep you there, one long lick at a time, until you’re begging. Then she gives you exactly what you need, fingers and tongue at once. Everything goes tight.",
        "You grind against her face, squealing, until you finally cum, and she keeps lapping at you, gentle and greedy, until the last shudder has passed. Her fingers stay inside you through every clench. When you finally go slack, she kisses your inner thigh. " + say("Delicious,") + " she decides."
      );
    } else {
      t = p(t,
        "There’s nothing between your legs for her, but that doesn’t slow her down for a second. She just turns her attention to the rest of you, and to your tail, which is already curling eagerly toward her. She catches it in both hands and holds it up to look at it. " + say("Well, hello,") + " she tells it.",
        "She kisses and nibbles her way along it, from where it meets your body all the way to its tip, then back again, until it’s twitching in her hands. Every nip sends a little jolt all the way up your spine. She notices the way you jump and does it again on purpose. Then again.",
        "She takes her time with it, running her palms along its length and squeezing, learning which spots make you gasp. It squirms in her grip like it has a mind of its own. She laughs and holds it tighter. " + say("Stay still, you,") + " she scolds.",
        "By the time she’s done teasing, your tail is slick and aching. She presses it against her cheek and rubs her face along it, then kisses it right at the tip. You can barely stand still. " + say("Okay,") + " she whispers. " + say("Okay, I’ll be nice now."),
        "And she finally gives it what it wants. Her mouth and hands work it together, slow at first and then faster, until your whole body is trembling with it. She hums the whole time, and you feel every note. You can’t hold out long.",
        "When it finally happens, your tail jerks in her hands and you cry out. She holds on and rides it out with you, stroking gently until the last shiver fades. Then she lays your tail across her lap and pets it like a sleepy cat. " + say("I could get used to this,") + " she says."
      );
    }
    if (g.tailCock) t = p(t, g.cock ? "She alternates between your [pc.cock] and your [pc.tailCock], giggling about having “a snack in each hand.” She strokes one while she sucks the other, then trades without warning. You never know which one her mouth is going to be on next. When they both go off, she tries to catch both, and mostly succeeds." : "Your [pc.tailCock] snakes around to her, and Shelly takes it in both hands like a prize. She sucks and strokes it with real devotion, her cheeks hollowing. It throbs and squirms against her tongue. When it floods her mouth, she swallows every drop and licks her lips.");
    if (g.tailCunt) t = p(t, "Shelly cradles the [pc.tailCunt] at the tip of your tail in her lap and kisses it. Then she eats it out as eagerly as she would " + (g.vag ? "your [pc.vagina]" : "anything") + ", her tongue delving deep. It clenches around her tongue and drips all over her hands. She doesn’t let up until it has quivered through its own release.");
    t = p(t, "You sag when it’s over, " + (body === "taur" ? "your legs locking to keep you upright" : body === "naga" ? "your coils loosening around her" : "catching yourself against the wall") + ", your heart still pounding. Shelly just stays where she is for a moment and lets you catch your breath. She rests her cheek against you and strokes you gently, coaxing out the last little aftershocks. Every one of them makes her smile wider.");
    t = p(t, (body === "taur" ? "Afterward she crawls out from under your barrel" : "Afterward she sits back on her heels") + ", wipes her mouth with the back of her hand, and grins up at you, very pleased with herself. " + say("Good?") + " she asks, though she can obviously tell. You tell her it was better than good. She preens at that and climbs up to kiss you.");
    finishSex(t + firstClosing(first));
  }

  // ---------- 6. Grind ----------
  function sexGrind(first) {
    sexScene();
    var g = gear(), body = bodyType(), t;
    var scent = byCure({
      pink: "The sweet candy smell of her rises around you both, so thick you can almost taste it.",
      red: "Her warm, musky scent fills the little cabin, and she hides her face against you, embarrassed and very, very turned on.",
      blue: "Without the bunny ears, every flicker of pleasure shows plainly on her face, and she doesn’t try to hide a single one.",
      lash: "She’s so sensitive since the cure that she’s already trembling, little whimpers escaping her at the lightest pressure."
    });
    if (!g.vag) {
      t = p(
        "Shelly lies back on her bunk and crooks a finger at you, but it’s your [pc.tailCunt] that answers first. It curls toward her, already drooling, and she watches it come with wide, fascinated eyes. " + say("Is it... looking at me?") + " You admit that it might be. She laughs nervously and parts her knees anyway.",
        "It slides down between her thighs and presses its lips against hers in a slick, sucking kiss. Shelly gasps and grabs your shoulders. " + say("Oh! Oh, that’s, um. That’s new.") + " She doesn’t let go.",
        "You let it explore her. It nuzzles up and down her folds, tasting her, then settles over her clit and suckles, slow and greedy, while its own wet lips flutter against hers. Every pulse of it sends a matching shiver back up through you, and you hear yourself moan right along with her. It’s the strangest, sweetest feedback loop you’ve ever felt.",
        scent + " She buries her fingers in the sheets and stares down at your tail in disbelief. " + say("It’s kissing me,") + " she whispers. " + say("Your tail is actually kissing me."),
        "You pull her close while it works, one arm around her shoulders, and kiss her properly on the mouth. She melts into it with a soft moan. Now she’s being kissed in two places at once, and the look on her face when she realizes it is priceless. She laughs against your lips until your tail squeezes, and then she isn’t laughing any more.",
        "She starts to rock her hips against it, then to grind, chasing the strange suction while you hold onto her. Her breath goes short and choppy, and she bites her lip so hard it goes pale. Slickness runs down her thighs and onto your tail. You can feel every bit of it, and it’s driving you just as wild as her.",
        "Your tail finds a rhythm of its own, sucking and releasing, sucking and releasing. Each pull draws a sharp little cry out of her. She hooks a leg around your tail to keep it right where it is. " + say("Don’t let it stop,") + " she begs. " + say("Please, [pc.name], don’t let it stop."),
        "It doesn’t stop. You feel her getting close through the tail itself, the way she throbs and clenches against it, and it’s almost more than you can take. Your own breath is ragged now. You hold her tighter and let it build.",
        "She cums riding the strange, wonderful sensation of being kissed there by your tail, thighs clamped tight around it. The way she clenches and twitches against it drags you right over the edge after her. For a few long seconds you’re both shaking, holding each other through it. Your tail keeps suckling gently until she whimpers and pushes it away.",
        "Afterward your tail lets her go with a wet little pop and coils lazily over her hip. Shelly pokes it with one finger and giggles when it twitches. " + say("I like your tail,") + " she announces, a little dazed. She strokes it fondly until it curls around her wrist."
      );
      finishSex(t + firstClosing(first));
      return;
    }
    var extra = [];
    if (cureKind() === "pink") extra.push("She’s slick and sweet, and the room starts to smell like a candy store.");
    if (cureKind() === "lash") extra.push("She’s so sensitive now that she’s trembling within a minute, clinging to you.");
    t = p(
      body === "taur"
        ? "Scissoring with a taur takes more imagination. Shelly lies back at the edge of the bunk while you straddle her from above, lowering your rear [pc.vagina] until it hovers just over hers. You have to shift your hind legs twice to get the height right, and she laughs at you both times. Then she grabs your hind legs and pulls you the last inch down."
        : body === "naga"
          ? "You coil around Shelly and draw her in, loop by loop, until the two of you are wrapped together hip to hip. Your tail winds around her legs and holds them apart for you. She watches it happen with wide eyes and a slowly spreading grin. When you settle, your slit is pressed flush against her pussy."
          : "Shelly pulls you down onto the bunk and kisses you, long and slow, before she does anything else. Then she wriggles around beneath you, giggling, until she can hook a leg over yours. She scissors your hips together, tugging and adjusting until it’s just right. Your [pc.vagina] presses against hers.",
      "The first touch makes you both gasp. She’s hot and slick against you, and for a moment neither of you moves at all. You just stay pressed together, breathing, feeling each other’s pulse throb through the wettest parts of you. " + scent,
      (body === "taur"
        ? "Then you start to rock your hindquarters, slow, dragging your lips over hers, and she grinds up into you to meet every stroke."
        : body === "naga"
          ? "Then your coils start to squeeze, and the slow, rolling pressure of your tail does the grinding for you, pressing your slit against hers in long waves."
          : "Then she rocks her hips, slowly at first, then faster, both of you gasping as you slide wet against wet.") + " The sound of it is loud in the little cabin, and it makes her blush. She bites her lip and keeps going anyway." + (extra.length ? " " + extra.join(" ") : " She doesn’t look away from you once."),
      g.cock
        ? (body === "taur" ? "Your [pc.cock] hangs heavy beneath you, and she wraps a hand around it and strokes it in time. She can’t reach all of it, so she works the part she can with real determination. Every pass of her hand makes your hips jerk against her. She laughs breathlessly each time." : body === "naga" ? "Your [pc.cock] slides between her thighs with every squeeze, and she traps it there and rubs it with her palm. She seems to think it’s only fair that it gets some attention too. Each time your coils tighten, it drags through her grip. You groan, and she squeezes harder." : "Your [pc.cock] ends up trapped between your bodies, and every roll of her hips strokes it against her stomach. She notices and grins, pressing closer on purpose. It slides through the slick heat between you. Soon you can’t tell whose wetness is whose.")
        : (body === "taur" ? "She runs her hands over your flanks and hind legs, holding on and pulling you down harder against her. Her fingers dig in whenever you press just right. She’s talking to you the whole time, though half of it isn’t words. The other half is your name." : "She laces her fingers through yours and holds on tight, pulling you closer and kissing you between gasps. Her thumb rubs little circles on the back of your hand. It’s sweet and silly next to everything else you’re doing. You love it anyway."),
      "You both find the angle at the same moment, and she lets out a startled squeak. Your clits catch and slide against each other, and it’s like a spark going off. She grabs at you to keep you right there. " + say("There,") + " she gasps. " + say("Oh, right there, don’t move."),
      "You don’t move, not away from her. You just grind, small and steady, right on that spot, and watch her come apart by inches. Her eyes flutter shut. Her mouth falls open. Little sounds spill out of her that she doesn’t even seem to notice making.",
      "The pace builds until the whole bunk is rocking with you. Your clits catch and slide against each other again and again, and every time they do, she makes a high, helpless little sound. " + say("Don’t stop,") + " she pants. " + say("Please, I’m so close. Don’t stop."),
      "She holds onto you and grinds until you both cum, one right after the other, shuddering and slick against each other." + (g.cock ? (body === "biped" ? " Your [pc.cock] spurts across her flat belly, and she giggles, smearing a finger through it." : " Your [pc.cock] spurts all over her hand, and she giggles.") : "") + " The aftershocks go on and on, little jolts that make you both twitch and gasp. Every time one of you shivers, the other does too. Neither of you lets go until it’s over.",
      "For a while you just stay pressed together, too spent to move apart. Her heartbeat is racing; so is yours. She starts laughing first, quietly and then helplessly, and it’s catching. Soon you’re both giggling like idiots for no reason at all.",
      body === "taur"
        ? "Afterward you step carefully back and fold down beside the bunk, and she reaches over to scratch you behind the ear, flushed and grinning. " + say("That was a lot of you,") + " she says admiringly. She leans down and kisses your nose. Then she flops back onto the bunk and sighs."
        : "Afterward you lie tangled together, sticky and breathless, and she rests her head on your chest and laughs softly to herself, very pleased with the both of you. She traces lazy shapes on your skin with one fingertip. " + say("We should do that again,") + " she murmurs. " + say("Soon. Maybe in ten minutes.")
    );
    if (g.tailCunt) t = p(t, "Your [pc.tailCunt] slides down between Shelly’s thighs and joins in, its lips pressing against hers in a slick, sucking kiss that leaves her gasping. It clings to her as you grind, tugging gently at her clit. She grabs it with one hand, not to stop it, but to hold it closer. Being kissed and grinded at once nearly makes her sob.");
    finishSex(t + firstClosing(first));
  }

  // ---------- Aftercare ----------
  // ---------- 7. Double Dick (v3.2, needs TN_MultiDick_v3.2.js and two or more cocks; written by Neston) ----------
  function sexDoubleDick(first) {
    sexScene();
    var MD = window.tnMultiDick, g = gear(), body = bodyType();
    var npc = typeof chars !== "undefined" && chars ? chars.SHELLY : null;
    var vc = 300, ac = 180;
    try { if (npc && typeof npc.vaginalCapacity === "function") vc = Number(npc.vaginalCapacity(0)) || vc; } catch (err) {}
    try { if (npc && typeof npc.analCapacity === "function") ac = Number(npc.analCapacity()) || ac; } catch (err) {}
    var d = MD.pick(vc, ac), a = d.a, b = d.b, extra = MD.extraCount(d), many = MD.n() > 2;
    var knot = false;
    try { knot = !!(pc.hasKnot && pc.hasKnot(a)); } catch (err) {}
    var seen = num("DD") > 0, t;
    t = seen
      ? "Shelly spots where your hands are going and bites her lip. " + say("Both again?") + " She’s already wriggling out of her clothes. " + say("Yes. Please. I’ve been thinking about it all week.")
      : "Shelly’s eyes go wide when you undress, and she counts. Then she counts again. " + say(many ? MD.word(MD.n()).charAt(0).toUpperCase() + MD.word(MD.n()).slice(1) + "? You’ve got " + MD.word(MD.n()) + ", and you never said?" : "Two? You’ve got two, and you never said?") + " She laughs, a little breathless, and her cheeks go hot under the chocolate of her skin. " + say("I’ve never… not both at once. Not with all the eggs in the way. I want to try. Will you go slow?");
    if (body === "taur") {
      t = p(t, "Your tauric body won’t fit on her bunk, so Shelly scoots to the edge of the mattress, pulls her knees up to her chest and holds them there. You step over her, forelegs braced either side of the bunk, and she reaches up under your barrel with both hands to guide you herself: your " + MD.ck(a) + " to her pussy, your " + MD.ck(b) + " to her ass. Her hands are shaking a little, and she laughs at herself for it. " + say("Nervous,") + " she admits. " + say("Good nervous.") + " She takes a deep breath and nods up at you.");
    } else if (body === "naga") {
      t = p(t, "You coil your tail beneath her and lift her into a nest of warm scales, her back against one loop and her legs draped over another, spread wide. She reaches down and guides you herself: your " + MD.ck(a) + " to her pussy, your " + MD.ck(b) + " to her ass. Your coils hold her so securely that she doesn’t have to brace at all. She lets her head fall back against your scales and looks up at you. " + say("Okay. I trust you."));
    } else {
      t = p(t, "You sit back against the wall of her bunk, and Shelly climbs into your lap facing you, knees either side of your hips. She takes one cock in each hand and lines them up herself: your " + MD.ck(a) + " against her pussy, your " + MD.ck(b) + " against her ass. She holds them there for a moment, just feeling them pulse in her hands. Her breath is already coming faster. " + say("Both of them,") + " she whispers, half to herself. " + say("Okay. Okay."));
    }
    t = p(t,
      say("Slow,") + " she reminds you, and you are. Her pussy is slick and takes your " + MD.ckh(a) + " easily, but her ass is tight and nervous, and it’s a long minute of tiny pushes, deep breaths and soft words before it lets you in. When you’re finally inside both of her, she goes still and just shakes. " + say("Oh,") + " she whispers. " + say("Oh, that’s… I’m so <i>full.</i>") + " " + byCure({
        pink: "Her arousal smells like spun sugar, and it’s getting stronger by the second.",
        red: "Her warm, musky scent fills the cabin, and she buries her face in your shoulder to hide how much she’s enjoying this.",
        blue: "Without the bunny ears, every expression shows on her face, and right now that face is stunned and blissful.",
        lash: "She’s so sensitive since the cure that she’s already trembling on the edge, and you haven’t even moved yet."
      })
    );
    t = p(t, "You give her all the time she needs, holding perfectly still and murmuring to her until her breathing evens out and the tension leaves her body bit by bit. You can feel both of her holes slowly relax around you, then start to flutter. " + say("Okay,") + " she breathes at last. " + say("Okay. Now. Please."));
    if (!d.fitA || !d.fitB) t = p(t, "It’s more than she should be able to take, and you both know it. She squeezes her eyes shut and breathes through it, and when you ask if you should stop she shakes her head hard. " + say("Don’t you dare. Just… give me a second.") + " You give her as many seconds as she needs.");
    if (extra) t = p(t, "That leaves " + MD.others(d) + " pressed against her belly, and Shelly isn’t about to leave " + MD.s(d, "it", "them") + " out. She wraps her hands around " + MD.s(d, "it", "them") + " and strokes in time with your thrusts. Her grip is clumsy at first and then sure. She giggles breathlessly at having her hands full too. " + say("Greedy,") + " she tells you, and squeezes.");
    t = p(t,
      "You start slow, rocking both shafts in together, and she moans so loudly the first time you bottom out that she claps a hand over her own mouth. " + (bunny() ? "Her ears fold back flat, then spring up again, " : "She tosses her hair back, ") + "and she starts moving with you, slowly at first, learning the feel of it. Every stroke fills her twice over. Her eyes go wide and unfocused." + (g.herm ? " Her free hand slips down to your [pc.vagina] and keeps it busy." : ""),
      body === "taur"
        ? "Beneath you, she clings to your forelegs and arches up off the bunk to meet you. You can feel her shaking through both of your cocks at once, every little tremor doubled. Her heels dig into your flanks. " + say("Don’t stop,") + " she calls up. " + say("Oh, please, don’t stop.")
        : body === "naga"
          ? "Your coils rock her on both shafts, lifting and lowering her in slow, steady waves. She clings to your shoulders and lets them do all the work. Each time she sinks down, both of her holes squeeze you at once. " + say("How is this real?") + " she gasps."
          : "She wraps her arms around your neck and rides you, rising and sinking on both of your cocks at once. You grip her hips to help her, guiding her up and down. Every time she sinks all the way, she shudders from head to toe. " + say("How is this real?") + " she gasps against your ear.",
      "You kiss her, and she kisses back clumsily, too overwhelmed to do it properly. Her lips are hot and her breath is ragged. She presses her forehead to yours and just pants for a while, eyes squeezed shut. " + byCure({
        pink: "The sweet candy smell of her is everywhere now.",
        red: "Sweat and musk and her fill the cabin.",
        blue: "Every flicker of pleasure shows on her bare face.",
        lash: "She’s twitching around you constantly, every nerve lit up."
      }),
      "The pace picks up, faster and faster, until she’s gasping your name with every stroke. The slap of skin on skin is loud in the little cabin. Both of her holes clench and flutter around you, and you can feel her building toward it. " + say("I’m going to,") + " she warns. " + say("I’m going to, I’m going to!"),
      "She cums first, hard, both holes squeezing you at once, and it drags you over the edge right after her. You flood her pussy and her ass with [pc.cum] together" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "spurts", "spurt") + " across her belly" : "") + (knot ? ", and your knot swells and locks her down on you" : "") + ". She cries out at the doubled heat of it, shaking. You hold her through every pulse. " + pillLine()
    );
    if (!first) t = p(t, "Afterward she sags against you, boneless and giggling. " + say("I didn’t know I could feel like that.") + " She says it twice more, as if she has to keep checking. Her whole body is still trembling." + (knot ? " You stay tied together for a long while before you slip free." : " When you finally ease out of her, she whimpers and then laughs at herself."));
    else t = p(t, "She sags against you, boneless and trembling, too overwhelmed to say a word. You hold her and stroke her back while she catches her breath. Every so often a last little shiver runs through her and she squeezes you." + (knot ? " You stay tied together for a long while before you slip free." : " When you finally ease out of her, she whimpers softly."));
    t = p(t, "You lie down together and she curls up against you, one hand resting low on her stomach. She keeps shaking her head in wonder. " + say("Both,") + " she murmurs. " + say("I actually did both.") + " Then she yawns enormously, snuggles closer and tells you she may never walk again.");
    t = t + firstClosing(first);
    setF("DD", num("DD") + 1);
    if (window.tnShellyFamily) t += window.tnShellyFamily.afterCum(g);
    finishSex(t);
  }
  function finishSex(text, noOrgasm) {
    if (window.tnShellyFamily) text = window.tnShellyFamily.sexText(text);
    output(text);
    try { if (!noOrgasm && typeof pc.orgasm === "function") pc.orgasm(); } catch (err) {}
    IncrementFlagSafe("TN_SCQ_SEX_COUNT");
    clearMenu();
    addButton(0, "Next", sexAftercare, "Next", "Rest together for a bit.");
  }
  function IncrementFlagSafe(name) { flags[name] = (Number(flags[name]) || 0) + 1; }
  function sexAftercare() {
    clearOutput();
    if (typeof showBust === "function") showBust(curedBustName(false) || "SHELLY");
    showName("Shelly");
    author("Techy-Nest");
    passTime(20);
    var body = bodyType();
    output(p(
      "You both take a quick twenty-minute nap, " + (body === "taur" ? "with her curled up against your side on the deck" : body === "naga" ? "with her nestled in your coils" : "with you spooning her") + ", to recover. Afterward she insists on doing laundry, so that when she goes to bed later on she won’t " + (cureKind() === "pink" ? "smell sweet sugars quite so much." : "smell sex quite so much."),
      "You smile and leave her to it."
    ));
    clearMenu();
    addButton(0, "Next", mainGameMenu, "Next", "Back to the crew console.");
  }

  // =====================================================================
  //  CURED BUSTS
  //  Images come from TN_ShellyCureBusts.js (window.tnShellyCureBustData).
  //  They're shown through the game's own custom-bust feature
  //  (flags.artistOverrides / flags.pathOverrides), using blob URLs so
  //  the save file only stores a short link.
  // =====================================================================

  var bustUrls = {};
  function bustUrl(key) {
    if (bustUrls[key]) return bustUrls[key];
    var data = window.tnShellyCureBustData && window.tnShellyCureBustData[key];
    if (!data) return null;
    try {
      var b64 = data.slice(data.indexOf(",") + 1), bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      bustUrls[key] = URL.createObjectURL(new Blob([bytes], { type: "image/webp" }));
    } catch (err) {
      bustUrls[key] = data; // fall back to the data URL itself
    }
    return bustUrls[key];
  }
  function bustKey(nude) {
    var k = cureKind();
    if (!k) return null;
    if (k === "red") k = "lash"; // Red uses the Lash art
    return "shelly_cured_" + k + (nude ? "_nude" : "");
  }
  function curedBustName(nude) {
    try { syncBusts(); } catch (err) {}
    var fam = window.tnShellyFamily && window.tnShellyFamily.bustName(nude);
    if (fam) return fam;
    var key = bustKey(nude);
    return key && bustUrl(key) ? key.toUpperCase() : null;
  }
  function setOverride(name, url) {
    if (!flags.artistOverrides) flags.artistOverrides = {};
    if (!flags.pathOverrides) flags.pathOverrides = {};
    var cur = flags.pathOverrides[name];
    if (cur && !cur.tnScq) return; // the player set their own custom art; leave it alone
    if (cur && cur.x1 === url && flags.artistOverrides[name] === "custom") return;
    flags.artistOverrides[name] = "custom";
    flags.pathOverrides[name] = { tnScq: true, x1: url, x2: url, x4: url, originalWidth: 704, originalHeight: 1024, artist: "Techy-Nest", title: "Shelly (cured)", description: "" };
  }
  function clearOverride(name) {
    if (flags.pathOverrides && flags.pathOverrides[name] && flags.pathOverrides[name].tnScq) {
      delete flags.pathOverrides[name];
      if (flags.artistOverrides && flags.artistOverrides[name] === "custom") delete flags.artistOverrides[name];
    }
  }
  var VANILLA_BUSTS = { shelly: false, shelly_huge: false, shelly_nude: true, shelly_huge_nude: true };
  function syncBusts() {
    if (typeof flags === "undefined") return;
    var on = enabled() && !!cureKind() && !!window.tnShellyCureBustData;
    var names = ["pink", "pink_nude", "blue", "blue_nude", "lash", "lash_nude"];
    for (var i = 0; i < names.length; i++) {
      var key = "shelly_cured_" + names[i];
      if (on && bustUrl(key)) setOverride(key, bustUrl(key)); else clearOverride(key);
    }
    for (var v in VANILLA_BUSTS) {
      var k = on ? bustKey(VANILLA_BUSTS[v]) : null;
      if (k && v.indexOf("huge") >= 0 && window.tnShellyFamily && window.tnShellyFamily.eggBelly()) k = null; // pregnant: show her egg-belly bust
      if (k && bustUrl(k)) setOverride(v, bustUrl(k)); else clearOverride(v);
    }
  }

  // =====================================================================
  //  BOOT
  // =====================================================================

  function patchShellyMenus() {
    if (typeof window.tnShellyTalkMenu === "function" && !window.tnShellyTalkMenu.__tnScq) {
      var talk = window.tnShellyTalkMenu;
      var t = function () { var r = talk.apply(this, arguments); try { addTalkButtons(); } catch (err) { console.error("[Shelly Cure]", err); } return r; };
      t.__tnScq = true;
      window.tnShellyTalkMenu = t;
    }
    if (typeof window.tnShellyTalkCure === "function" && !window.tnShellyTalkCure.__tnScq) {
      // The old "Cure?" scene says the treatment isn't implemented; once the quest has begun, drop that line.
      var cureTalk = window.tnShellyTalkCure;
      var c = function () {
        if (f("FAILED")) { window.tnShellyTalkMenu(); return; }
        return cureTalk.apply(this, arguments);
      };
      c.__tnScq = true;
      window.tnShellyTalkCure = c;
    }
    if (typeof window.tnShellyAssist === "function" && !window.tnShellyAssist.__tnScq) {
      var assist = window.tnShellyAssist;
      var as = function () { var r = assist.apply(this, arguments); try { eggProgressAfterAssist(); } catch (err) { console.error("[Shelly Cure]", err); } return r; };
      as.__tnScq = true;
      window.tnShellyAssist = as;
    }
    if (typeof window.tnShellyCabin === "function" && !window.tnShellyCabin.__tnScq) {
      var cabin = window.tnShellyCabin;
      var cb = function () {
        if (enabled() && num("LESSAU") === 5 && now() >= num("LESSAU_DUE")) { shellyCureReveal(); return; }
        var r = cabin.apply(this, arguments);
        try { patchCabinMenu(); } catch (err) { console.error("[Shelly Cure]", err); }
        return r;
      };
      cb.__tnScq = true;
      window.tnShellyCabin = cb;
    }
    var s = typeof chars !== "undefined" ? chars.SHELLY : null;
    if (s && s.__tnShellyCrewPatched === true && typeof s.crewBlurb === "function" && !s.crewBlurb.__tnScq) {
      var blurb = s.crewBlurb;
      var nb = function (slot) {
        if (enabled() && this.isCrew && this.isCrew()) {
          var replaced = crewButton(slot);
          if (replaced !== null) return replaced;
        }
        return blurb.apply(this, arguments);
      };
      nb.__tnScq = true;
      Object.defineProperty(s, "crewBlurb", { value: nb, writable: true, configurable: true, enumerable: false });
    }
  }

  function registerMenu() {
    if ((window.tnModMenuActive!==true||typeof window.registerModMenu!=="function")) return false;
    window.registerModMenu({
      id: MOD_ID,
      name: "Shelly Cure Quest",
      author: "Neston",
      description: "Cure Shelly of her endless eggs through Dr. Lash (Tarkus) or Dr. Lessau (Uveto). Needs the Shelly Expansion. Starts from Shelly's Cure? talk option at 5+ trust.",
      supportsToggle: true,
      getHtml: function () {
        var on = nullifyGenitals();
        // Mod libraries: TN_MenuKit checkbox when it is loaded; the older button otherwise.
        var MK = window.tnMenuKit;
        if (MK && typeof MK.redraw === "function") {
          MK.ensureStyle();
          return MK.page(MK.check("nullify", on, "<b>Dr. Lash removes Steele’s genitals</b>", "When on, Dr. Lash’s sterilization also removes Steele’s genitals (as written in the quest). When off, Steele is only made permanently sterile.") +
            "<br>" + progressHtml());
        }
        var setting = "<b>Dr. Lash removes Steele’s genitals:</b> " + (on ? "On" : "Off") +
          "\nWhen on, Dr. Lash’s sterilization also removes Steele’s genitals (as written in the quest). When off, Steele is only made permanently sterile." +
          "<button data-mod-act=\"toggle-nullify\">" + (on ? "Turn Off" : "Turn On") + "</button>\n\n";
        return setting + progressHtml();
      },
      onBind: function (root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function" || !mod) return;
        MK.bind(root, function (key, v) {
          if (key === "nullify" && !!nullifyGenitals() !== !!v) mod.onAct("toggle-nullify");
          MK.redraw(root, mod.getHtml(), function (r) { mod.onBind(r, mod); });
        });
      },
      onAct: function (act) {
        if (act === "toggle-nullify") setNullifyGenitals(!nullifyGenitals());
      }
    });
    return true;
  }

  function progressHtml() {
        if (typeof flags === "undefined") return "Load a save to see quest progress.";
        if (f("FAILED")) return "<b>Quest failed.</b> Shelly turned Dr. Lash down after your reasons angered her.";
        if (f("CURED")) return "<b>Shelly is cured</b> (" + f("CURED") + "). Her Sex menu is open in her cabin." + (window.tnShellyCureBustData ? "" : " <i>TN_ShellyCureBusts.js isn’t loaded, so she uses her old busts.</i>") + "";
        return "Dr. Lash stage: " + num("LASH") + " · Dr. Lessau stage: " + num("LESSAU") + (flags.TN_SHELLY_CURE_DISCUSSION === 1 ? "" : "<br>Talk to Shelly about a cure first (needs 5 trust).");
  }

  function boot() {
    if (typeof flags === "undefined" || typeof addButton !== "function") { setTimeout(boot, 400); return; }
    patchShellyMenus();
    enforceSterile();
    syncBusts();
    setInterval(function () { patchShellyMenus(); enforceSterile(); try { syncBusts(); } catch (err) { console.error("[Shelly Cure]", err); } }, 1000);
    if (!registerMenu()) {
      var tries = 0;
      var timer = setInterval(function () { if (registerMenu() || ++tries >= 60) clearInterval(timer); }, 500);
    }
  }

  // Exposed for testing with the console or the "impulse" cheat.
  window.tnShellyCure = {
    lashAsk: lashAsk, lashPitch: lashPitch, lashDecision: lashDecision, lashEnterLab: lashEnterLab,
    lessauAsk: lessauAsk, lessauAskCures: lessauAskCures, reveal: shellyCureReveal,
    lashAskAgain: lashAskAgain, lessauAskAgain: lessauAskAgain
  };

  boot();
})();
