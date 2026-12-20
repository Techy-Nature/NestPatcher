/* TN Qailla's Custom Ranged for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   Qailla, the goblin hardlight-smith in Gabtown on Dhaal ("Hardlight Hammers, Horticulture, and
   Help"), only builds custom MELEE weapons in the base game. This mod adds a second order at her
   counter: a custom hardlight RANGED weapon, built the same way.

   - Button: "Custom Ranged" next to her own "Custom Weapon". Same price and materials as hers:
     10,000 credits and 3 gems (focus, resonance and trick gem, the same gems she already takes).
   - Forms: Pistol (accuracy), Rifle (critical hit), Shotgun (defense) or Bow (evasion). The form
     sets the weapon's flag, so the game's own icon, "[pc.rangedWeapon]" nouns and bow checks work.
   - Gems work exactly like her melee order: the focus gem picks the damage type, the resonance gem
     adds a second attribute, the trick gem adds a special effect and bleeds some power, and you
     pick which attribute gets the extra love when they differ. Same budget formula as hers:
     (7 x level + 9) x quality, split between damage and attributes.
   - Smugglers get the strongest weapons (Nest's ask):
       * Quality x1.25 and Custom rarity (everyone else gets x1.15 and Rare, like her melee order
         for non-Kineticists).
       * The trick gem bleeds only half as much power.
       * One free Smuggler's Touch: Smoke-Sight (no aim penalty while blinded), Quickdraw (the
         game's Flurry Bonus effect) or Lucky Shot (+5 critical hit chance).
     Ranged weapons from Qailla are not psionically attuned, so a Kineticist's ranged weapon
     doesn't get the melee weapon's extra psionic damage.
   - The finished weapon uses the game's own CustomPsiWeapon item (the class her melee weapons
     use), saved as a ranged weapon, so it stays in your save even if you remove this mod.
   - Settings: Options > Android Mods / TN Mod Settings > "Qailla's Custom Ranged" explains the
     order and the Smuggler bonuses. Turned off there, the button goes away.

   No .mod file: everything is wrapped at runtime by name, so there's nothing for a game
   update to break. */
(function () {
    "use strict";
    if (window.tnQaillaRanged && window.tnQaillaRanged.loaded) return;

    var MOD_ID = "TN_QaillaRanged";
    var NAME = "Qailla's Custom Ranged";
    var MARK = "__tnQaillaRanged";
    var PRICE = 10000;
    var ITEM_CLASS = "CustomPsiWeapon";

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [QaillaRanged] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[QaillaRanged] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function PC() { return window.pc; }
    function G() { return window.GLOBAL; }
    function out(t) { window.output(t); }
    function rnd(n) { return typeof window.rand === "function" ? window.rand(n) : Math.floor(Math.random() * n); }

    /* ---------- Game parts ---------- */
    var pushes = 0;
    function gameRequire() {
        var chunks = window.webpackChunktits_html || (typeof self !== "undefined" ? self.webpackChunktits_html : null);
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        pushes++;
        try { chunks.push([["tn-qrw-" + Date.now() + "-" + pushes], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    var parts = null;
    function gameParts() {
        if (parts && parts.reg && parts.DF) return parts;
        var req = gameRequire();
        var reg = window.Serialization || P(function () { return req(54014).yq; }, null);
        parts = {
            reg: reg,
            DF: P(function () { return req(46138).G; }, null),      // DamageFlag constants
            text: P(function () { return req(69289).m; }, null)
        };
        return parts;
    }
    function classByName(name) {
        var p = gameParts();
        return P(function () { return p.reg.getClassByName(name); }, null) ||
            P(function () { return p.reg.RegisteredClasses[name]; }, null);
    }
    function DF() { return gameParts().DF; }

    /* ---------- Tables (same gems as Qailla's melee order) ---------- */
    var GEMS = [
        ["adjite", { long: "Adjite", damageType: "corrosive", secondary: "evasion", trick: "chance_apply_trip" }],
        ["geddanium", { long: "GeddaniumCrystal", damageType: "corrosive", secondary: "defense", trick: "vampiric" }],
        ["kirkite", { long: "Kirkite", damageType: "kinetic", secondary: "critical hit", trick: "chance_apply_stagger" }],
        ["lucinite", { long: "Lucinite", damageType: "freezing", secondary: "defense", trick: "chance_apply_freeze" }],
        ["oxonium", { long: "Oxonium", damageType: "electric", secondary: "shields", trick: "shield_drain" }],
        ["picardine", { long: "Picardine", damageType: "electric", secondary: "accuracy", trick: "flurry bonus" }],
        ["satyrite", { long: "Satyrite", damageType: "burning", secondary: "fortification", trick: "none" }],
        ["urtanium", { long: "Urtanium", damageType: "kinetic", secondary: "critical hit", trick: "chance_apply_blind" }],
        ["savicite", { long: "Savicite", damageType: "kinetic", secondary: "evasion", trick: "psi_empowered" }],
        ["dull behemoth crystal", { long: "BehemothCrystalDull", damageType: "kinetic", secondary: "fortification", trick: "chance_apply_stun" }],
        ["glowing behemoth crystal", { long: "BehemothCrystalGlowing", damageType: "burning", secondary: "shields", trick: "chance_apply_burn" }]
    ];
    function gem(key) { for (var i = 0; i < GEMS.length; i++) if (GEMS[i][0] === key) return GEMS[i][1]; return null; }

    var FORMS = [
        ["Pistol", { attr: "accuracy", flag: "ITEM_FLAG_PISTOL_WEAPON", nouns: ["pistol", "sidearm"], attackNoun: "shot", blurb: "A quick, light sidearm with an affinity for accuracy." }],
        ["Rifle", { attr: "critical hit", flag: "ITEM_FLAG_RIFLE_WEAPON", nouns: ["rifle", "longrifle", "carbine"], attackNoun: "shot", blurb: "A long, steady rifle with an affinity for critical hits. Its bolts punch through armor." }],
        ["Shotgun", { attr: "defense", flag: "ITEM_FLAG_SHOTGUN_WEAPON", nouns: ["shotgun", "scattergun", "blunderbuss"], attackNoun: "blast", blurb: "A broad, heavy shotgun with an affinity for defense. Its spread hits like a hammer." }],
        ["Bow", { attr: "evasion", flag: "ITEM_FLAG_BOW_WEAPON", nouns: ["bow", "longbow", "recurve"], attackNoun: "arrow", blurb: "A silent hardlight bow with an affinity for evasion." }]
    ];
    function form(key) { for (var i = 0; i < FORMS.length; i++) if (FORMS[i][0] === key) return FORMS[i][1]; return null; }

    // [label, power kept, damage flag name or item flag name, name words, restriction]
    var TRICKS = {
        "chance_apply_burn": { label: "Burn Chance", keep: 0.9, dmg: "CHANCE_APPLY_BURN", words: ["pyro’s", "firefly’s", "arsonist’s", "firebug’s"], needs: ["burning"] },
        "chance_apply_stun": { label: "Stun Chance", keep: 0.88, dmg: "CHANCE_APPLY_STUN", words: ["incapacitator’s", "juggernaut’s", "brute’s"], needs: ["kinetic", "freezing"] },
        "chance_apply_trip": { label: "Trip Chance", keep: 0.95, dmg: "CHANCE_APPLY_TRIP", words: ["blackguard’s", "rogue’s", "scoundrel’s"] },
        "vampiric": { label: "Vampiric", keep: 0.9, dmg: "VAMPIRIC", words: ["vampire’s", "glutton’s", "malefactor’s"], needs: ["kinetic", "corrosive"] },
        "chance_apply_stagger": { label: "Stagger Chance", keep: 0.95, dmg: "CHANCE_APPLY_STAGGER", words: ["berserker’s", "rager’s", "behemoth’s", "leviathan’s"] },
        "chance_apply_freeze": { label: "Freeze Chance", keep: 0.9, dmg: "CHANCE_APPLY_FREEZE", words: ["lich’s", "entropic", "cryomancer’s"], needs: ["freezing"] },
        "shield_drain": { label: "Shield Drain", keep: 0.95, dmg: "DRAINING", words: ["leech’s", "artificer’s", "siphoneer’s"], needs: ["electric"] },
        "flurry bonus": { label: "Flurry Bonus", keep: 0.9, item: "ITEM_FLAG_EFFECT_FLURRYBONUS", words: ["fusilier’s", "flurrious"] },
        "none": { label: "None", keep: 1, words: [] },
        "chance_apply_blind": { label: "Blind Chance", keep: 0.9, dmg: "CHANCE_APPLY_BLIND", words: ["sightstealer’s", "obscurist’s", "eclipse’s"] },
        "psi_empowered": { label: "Psionically Empowered", keep: 0.95, item: "ITEM_FLAG_PSIONICALLY_EMPOWERED", words: ["sorcerer’s", "psion’s", "third eye’s", "reality shaper’s"] }
    };
    function trickLabel(t) {
        var d = TRICKS[t], g = G(), D = DF();
        if (!d) return t;
        if (d.dmg && D && D.DamageFlagNames && D.DamageFlagNames[D[d.dmg]]) return D.DamageFlagNames[D[d.dmg]];
        if (d.item && g && g.ITEM_FLAG_DATA && g.ITEM_FLAG_DATA[g[d.item]]) return g.ITEM_FLAG_DATA[g[d.item]].short;
        return d.label;
    }
    function trickDesc(t) {
        var d = TRICKS[t], g = G(), D = DF();
        if (!d || t === "none") return "Nothing of note.";
        if (d.dmg && D && D.DamageFlagDescriptions && D.DamageFlagDescriptions[D[d.dmg]]) return D.DamageFlagDescriptions[D[d.dmg]];
        if (d.item && g && g.ITEM_FLAG_DATA && g.ITEM_FLAG_DATA[g[d.item]]) return g.ITEM_FLAG_DATA[g[d.item]].desc;
        return d.label;
    }

    var TOUCHES = [
        ["Smoke-Sight", { flag: "ITEM_FLAG_BLIND_IGNORE", words: ["smokewalker’s", "blindsider’s"], desc: "A tracking lens tuned into the emitter. Being blinded doesn’t spoil your aim with it." }],
        ["Quickdraw", { flag: "ITEM_FLAG_EFFECT_FLURRYBONUS", words: ["gunslinger’s", "quickdraw’s"], desc: "A hair trigger and a light frame. It gets the game’s Flurry Bonus effect." }],
        ["Lucky Shot", { crit: 5, words: ["rumrunner’s", "lucky"], desc: "Qailla tunes the focus for weak spots: +5 critical hit chance." }]
    ];
    function touch(key) { for (var i = 0; i < TOUCHES.length; i++) if (TOUCHES[i][0] === key) return TOUCHES[i][1]; return null; }

    function isSmuggler(pc) { return !!(pc && G() && pc.characterClass === G().CLASS_SMUGGLER); }

    /* ---------- Text helpers ---------- */
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function title(s) { return String(s).split(" ").map(cap).join(" "); }
    function an(s) { return (/^[aeiou]/i.test(s) ? "an " : "a ") + s; }
    function bust(nude, apron) {
        P(function () { window.showName("Qailla"); });
        P(function () { window.showBust("QAILLA" + (apron ? "_APRON" : nude ? "_NUDE" : "")); });
        P(function () { window.author("TN"); });
    }
    function header(t) { return typeof window.blockHeader === "function" ? window.blockHeader(t) : "<b>" + t + "</b>\n\n"; }
    function gemCount(pc, g) { return P(function () { return pc.inventory.numberOfItemByClass(g.long); }, 0); }
    function hasGem(pc, g) { return P(function () { return pc.inventory.hasItem(g.long); }, false); }
    function eligibleGems(pc) {
        var n = 0;
        GEMS.forEach(function (e) { if (hasGem(pc, e[1])) n += gemCount(pc, e[1]); });
        return n;
    }
    function takeGem(pc, key) { P(function () { pc.inventory.removeItemByClass(gem(key).long); }); }
    function giveGem(pc, key) {
        var C = classByName(gem(key).long);
        if (C) P(function () { pc.inventory.insertItem(new C()); });
    }

    /* ---------- The order ---------- */
    function start() {
        var pc = PC();
        window.clearOutput(); bust();
        out("A custom gun sounds like exactly what you need. When you say so, Qailla’s ears perk up. <i>“A shooter? Ooooh, now we’re talkin’! Light don’t care if it’s held or thrown, ya know. Same price, same three rocks.”</i> You transfer the credits (<b>-" + PRICE.toLocaleString() + " credits</b>) and set your pack on the countertop.");
        if (isSmuggler(pc)) out("\n\nShe sniffs at you, then grins wide. <i>“Ohhh, and you’re one of the sneaky sorts, huh? Smugglers always know what to do with a good barrel. For you, I’m pullin’ out the good emitters.”</i>");
        pc.credits -= PRICE;
        window.clearMenu();
        window.addButton(0, "Next", function () { pickForm({ smug: isSmuggler(pc) }); });
    }
    function neverMind() {
        window.clearOutput(); bust();
        out("Qailla pouts, but she returns your credits without complaint.");
        PC().credits += PRICE;
        window.clearMenu();
        window.addButton(0, "Next", window.mainGameMenu);
    }
    function pickForm(o) {
        window.clearOutput(); bust();
        out(header("Pick a frame!"));
        out("Qailla pulls a tray of hollow hardlight shells from under the counter, each flickering in a different shape. <i>“So what kind of shooter you thinkin’? Somethin’ for the hip? Somethin’ for the shoulder? Or somethin’ quiet and old-fashioned?”</i>");
        window.clearMenu();
        FORMS.forEach(function (e, i) {
            window.addButton(i, e[0], function () {
                o.formKey = e[0];
                window.clearOutput(); bust();
                out(header("Choosing: " + title(an(e[0])) + "..."));
                out("You decide on " + an(e[0].toLowerCase()) + ". " + e[1].blurb + "\n\nDo you wish to continue?");
                window.clearMenu();
                window.addButton(0, "Continue", function () { pickFocus(o); });
                window.addButton(14, "Back", function () { pickForm(o); });
            }, "Crafting: " + e[0], cap(an(e[0].toLowerCase())) + " will have an affinity for the " + e[1].attr + " attribute.");
        });
        window.addButton(14, "Never Mind", neverMind);
    }
    function gemMenu(o, step, onPick, onBack) {
        var pc = PC(), slot = 0;
        window.clearMenu();
        GEMS.forEach(function (e) {
            var key = e[0], g = e[1];
            if (!hasGem(pc, g)) return;
            var label = title(key) + " (x" + gemCount(pc, g) + ")";
            var tip, blocked = "";
            if (step === "focus") tip = "Damage Type: <b>" + title(g.damageType) + "</b>";
            else if (step === "resonance") tip = "Bonus Attribute: <b>" + title(g.secondary) + "</b>";
            else {
                tip = "Special Effect: <b>" + trickLabel(g.trick) + "</b>";
                var need = TRICKS[g.trick] && TRICKS[g.trick].needs;
                var dt = gem(o.focusKey).damageType;
                if (need && need.indexOf(dt) < 0) blocked = " " + trickLabel(g.trick) + " can only be added to weapons that deal " + need.join(" or ") + " damage.";
            }
            if (blocked) window.addDisabledButton(slot++, label, label, "<b><u>Requires appropriate damage type!</u></b>" + blocked, tip);
            else window.addButton(slot++, label, function () { onPick(key); }, label, tip);
        });
        window.addButton(14, "Back", onBack);
    }
    function pickFocus(o) {
        window.clearOutput(); bust();
        out(header("Pick a damage type!"));
        out("With the " + o.formKey.toLowerCase() + " frame chosen, it’s time for a focusing gem, which sets the kind of damage your shots will deal. <b>This gemstone will be consumed to create the weapon.</b>");
        gemMenu(o, "focus", function (key) {
            window.clearOutput(); bust();
            out(header("Choosing: " + title(gem(key).damageType) + " damage..."));
            out(cap(an(key)) + " gem will result in a weapon that deals " + gem(key).damageType + " damage.\n\nDo you wish to continue?");
            window.clearMenu();
            window.addButton(0, "Continue", function () { o.focusKey = key; takeGem(PC(), key); pickResonance(o); });
            window.addButton(14, "Back", function () { pickFocus(o); });
        }, function () { pickForm(o); });
    }
    function pickResonance(o) {
        window.clearOutput(); bust();
        out(header("Pick an attribute bonus!"));
        out("Focusing gem confirmed. (<i>Gem removed from inventory.</i>)\n\nNext, a resonance gem. This adds an attribute to the weapon, such as accuracy, fortification or evasion.");
        gemMenu(o, "resonance", function (key) {
            window.clearOutput(); bust();
            out(header("Choosing: " + title(gem(key).secondary) + " bonus..."));
            out(cap(an(key)) + " gem will result in a weapon with a bonus to " + gem(key).secondary + ".\n\nDo you wish to continue?");
            window.clearMenu();
            window.addButton(0, "Continue", function () { o.resonanceKey = key; takeGem(PC(), key); pickTrick(o); });
            window.addButton(14, "Back", function () { pickResonance(o); });
        }, function () { giveGem(PC(), o.focusKey); o.focusKey = undefined; pickFocus(o); });
    }
    function pickTrick(o) {
        window.clearOutput(); bust();
        out(header("Pick a weapon proc!"));
        out("Resonance gem confirmed. (<i>Gem removed from inventory.</i>)\n\nNext, a trick gem. It gives the weapon a special effect but bleeds power from its other attributes.");
        if (o.smug) out(" <i>“Don’t you worry, Smuggler,”</i> Qailla adds. <i>“I’ll route it through the side emitters. You’ll only lose half what anybody else would.”</i>");
        gemMenu(o, "trick", function (key) {
            var t = gem(key).trick;
            window.clearOutput(); bust();
            out(header("Choosing: " + title(trickLabel(t)) + "..."));
            out(cap(an(key)) + " gem will result in a weapon with the following special ability: " + trickLabel(t) + ".\n");
            if (t !== "none") out('\n<div class="panel_bg" style="width: 80%; max-width: 40em; margin: auto;"><center><b>' + trickLabel(t) + '</b><div class="hr"></div><i>' + trickDesc(t) + "</i></center></div>");
            out("\nDo you wish to continue?");
            window.clearMenu();
            window.addButton(0, "Continue", function () { o.trickKey = key; takeGem(PC(), key); pickPriority(o); });
            window.addButton(14, "Back", function () { pickTrick(o); });
        }, function () { giveGem(PC(), o.resonanceKey); o.resonanceKey = undefined; pickResonance(o); });
    }
    function afterPriority(o) { if (o.smug) pickTouch(o); else finish(o); }
    function pickPriority(o) {
        var a = form(o.formKey).attr, b = gem(o.resonanceKey).secondary;
        if (a === b) { o.priority = 1; afterPriority(o); return; }
        window.clearOutput(); bust();
        out(header("Choosing Bonus Priority: " + title(a + " or " + b) + "?"));
        out("Qailla nods. <i>“So " + an(o.formKey.toLowerCase()) + " is good at " + a + ", and this kind of resonance gem is good at " + b + ". They’ll both be there, but which one should get a little extra lovin’?”</i>");
        window.clearMenu();
        window.addButton(0, "Weapon", function () { o.priority = 1; afterPriority(o); }, "Weapon", "The " + a + " attribute will be greater.");
        window.addButton(1, "Resonance", function () { o.priority = 2; afterPriority(o); }, "Resonance", "The " + b + " attribute will be greater.");
    }
    function pickTouch(o) {
        window.clearOutput(); bust();
        out(header("Smuggler’s Touch!"));
        out("Qailla drops her voice and glances at the door. <i>“Now, for a Smuggler, I do a little somethin’ extra. On the house. Pick one, and don’t tell the Peers.”</i>");
        window.clearMenu();
        var flurryAlready = gem(o.trickKey).trick === "flurry bonus";
        TOUCHES.forEach(function (e, i) {
            if (e[0] === "Quickdraw" && flurryAlready) window.addDisabledButton(i, e[0], e[0], "Your picardine trick gem already gives this weapon Flurry Bonus.");
            else window.addButton(i, e[0], function () { o.touchKey = e[0]; finish(o); }, e[0], e[1].desc);
        });
    }

    /* ---------- Building the weapon ---------- */
    function build(o, item) {
        var pc = PC(), g = G(), D = DF();
        var smug = !!o.smug;
        var mult = smug ? 1.25 : 1.15;
        var n = (7 * pc.level + 9) * mult;
        var f = form(o.formKey), focus = gem(o.focusKey), res = gem(o.resonanceKey), trick = TRICKS[gem(o.trickKey).trick];
        item.level = pc.level;
        item.type = g.RANGED_WEAPON;
        item.rarity = smug ? g.CUSTOM : g.RARE;
        item.hasDynamicProperties = true;
        item.basePrice = P(function () { return window.isSillyModeEnabled(); }, false) ? 8008 : 8000;
        item.attack = 0; item.defense = 0; item.shields = 0; item.critBonus = 0; item.evasion = 0; item.fortification = 0;
        var Dmg = item.baseDamage && item.baseDamage.constructor;
        if (Dmg) item.baseDamage = new Dmg();
        var adj = [], dmgWords = [];
        // Trick gem: Smugglers lose only half the power.
        var keep = smug ? 1 - (1 - trick.keep) / 2 : trick.keep;
        n *= keep;
        if (trick.dmg) item.baseDamage.addFlag(D[trick.dmg]);
        if (trick.item) item.addFlag(g[trick.item]);
        adj = adj.concat(trick.words);
        item.baseDamage.addFlag(D.ENERGY_WEAPON);
        item.addFlag(g.ITEM_FLAG_ENERGY_WEAPON);
        item.addFlag(g[f.flag]);
        // Damage
        var dmg = n * (65 + rnd(21)) / 100;
        n -= dmg;
        switch (focus.damageType) {
            case "corrosive": item.baseDamage.corrosive.damageValue = Math.round(dmg / 2.8); dmgWords = ["acidic", "corrosive", "caustic"]; break;
            case "freezing": item.baseDamage.freezing.damageValue = Math.round(dmg / 2.8); dmgWords = ["icy", "frozen"]; break;
            case "electric": item.baseDamage.electric.damageValue = Math.round(dmg / 3); dmgWords = ["shocking", "electrified", "polarized"]; break;
            case "burning": item.baseDamage.burning.damageValue = Math.round(dmg / 2.8); dmgWords = ["burning", "flaming", "scorching"]; break;
            default: item.baseDamage.kinetic.damageValue = Math.round(dmg / 2.5); dmgWords = ["solid", "hardlight", "rigid"];
        }
        // Attributes
        var share = Math.round(n * (66 + rnd(21)) / 100);
        var first = o.priority === 2 ? res.secondary : f.attr;
        var second = o.priority === 2 ? f.attr : res.secondary;
        function addAttr(a) {
            switch (a) {
                case "evasion": item.evasion += Math.round(share / 4); if (adj.indexOf("dancer’s") < 0) adj.push("dancer’s", "acrobat’s"); break;
                case "defense": item.defense += Math.round(share / 3); if (adj.indexOf("defender’s") < 0) adj.push("defender’s", "guardian’s"); break;
                case "critical hit": item.critBonus += Math.round(share / 1.5); if (adj.indexOf("desperado’s") < 0) adj.push("desperado’s", "outlaw’s", "gambler’s"); break;
                case "shields": item.shields += Math.round(share / 0.6); if (adj.indexOf("shieldmason’s") < 0) adj.push("shieldmason’s", "bulwark’s"); break;
                case "fortification": item.fortification += Math.round(share / 0.5); if (adj.indexOf("vigorous") < 0) adj.push("vigorous", "hardy", "inexorable"); break;
                default: item.attack += Math.round(share); if (adj.indexOf("marksman’s") < 0) adj.push("marksman’s", "sharpshooter’s", "deadeye’s");
            }
        }
        addAttr(first); addAttr(second);
        // Form extras
        if (o.formKey === "Rifle") item.baseDamage.addFlag(D.PENETRATING);
        if (o.formKey === "Shotgun") item.baseDamage.addFlag(D.CRUSHING);
        // Smuggler's Touch
        if (smug && o.touchKey) {
            var t = touch(o.touchKey);
            if (t.flag && !item.hasFlag(g[t.flag])) item.addFlag(g[t.flag]);
            if (t.crit) item.critBonus += t.crit;
            adj = adj.concat(t.words);
        }
        if (smug) adj.push("smuggler’s");
        item.customIcon = "";
        return { adj: adj, dmgWords: dmgWords, nouns: f.nouns.slice() };
    }
    function nameIt(o, item, w) {
        var noun = w.nouns[rnd(w.nouns.length)], d = w.dmgWords[rnd(w.dmgWords.length)], a = w.adj[rnd(w.adj.length)];
        item.longName = a + " " + d + " " + noun;
        item.description = an(item.longName);
        item.tooltip = "This " + noun + " was custom built by Qailla with your assistance, to your specifications. It is a hardlight weapon that can be turned on and off with a simple button press; the character of its shots is tuned by the crystals you provided." + (o.smug ? " Its emitters carry a few extra tricks only a Smuggler would ask for." : "");
        item.attackVerb = "shoot";
        item.attackNoun = form(o.formKey).attackNoun;
        P(function () { item.updateTooltips(); });
        return item;
    }
    function makeWeapon(o) {
        var C = classByName(ITEM_CLASS);
        if (!C) throw new Error("CustomPsiWeapon class not found");
        var item = new C();
        var w = build(o, item);
        nameIt(o, item, w);
        item.__tnWords = w;
        return item;
    }
    function variant(o, base) {
        var copy = typeof base.makeCopy === "function" ? base.makeCopy() : base;
        copy.type = base.type;
        nameIt(o, copy, base.__tnWords);
        return copy;
    }
    function finish(o) {
        var a;
        try { a = makeWeapon(o); }
        catch (err) {
            dbg("couldn't build: " + (err && err.message || err));
            window.clearOutput(); bust();
            out("Qailla frowns at her machines and hands everything back. <i>“Somethin’s off with the emitters today. Come back later, huh?”</i>\n\n<b>(Qailla’s Custom Ranged couldn’t build the weapon in this game version. Your credits and gems are refunded.)</b>");
            ["focusKey", "resonanceKey", "trickKey"].forEach(function (k) { if (o[k]) giveGem(PC(), o[k]); });
            PC().credits += PRICE;
            window.clearMenu(); window.addButton(0, "Next", window.mainGameMenu);
            return;
        }
        var b = variant(o, a), c = variant(o, a);
        for (var i = 0; i < 10 && b.longName === a.longName; i++) nameIt(o, b, a.__tnWords);
        for (i = 0; i < 10 && (c.longName === a.longName || c.longName === b.longName); i++) nameIt(o, c, a.__tnWords);
        delete a.__tnWords;
        window.clearOutput(); bust(false, true);
        out(header("Weapon Ready!"));
        out("Qailla taps a button on her outfit, and a hardlight apron flutters out to protect her body. She feeds the gems into a long rail of machines, lining them up behind a lens no bigger than your thumbnail, and shushes every question you ask. She fires test shots into a hardlight target at the back of the shop until the light comes out clean.");
        if (o.smug) out(" Before she hands it over, she slips one more part into the frame and winks at you.");
        out("\n\nAfter an hour, the gems are locked into a titanium-steel housing and ready for use. All that remains is to name the finished product.");
        out("\n\n<u>Choose your preferred weapon name from those listed:</u>");
        out("\n<b>1. </b>" + title(a.description));
        out("\n<b>2. </b>" + title(b.description));
        out("\n<b>3. </b>" + title(c.description));
        out("\n\n<u>Example Combat Verb/Noun Usage (for all choices):</u>\nYou <b>" + a.attackVerb + "</b> at a big dumb robot!\nThe big dumb robot manages to avoid your <b>" + a.attackNoun + "</b>!");
        P(function () { window.processTime(56 + rnd(9)); });
        window.clearMenu();
        [a, b, c].forEach(function (it, i) { window.addItemButton(i, it, function () { collect(it); }); });
    }
    function collect(item) {
        var pc = PC();
        window.clearOutput();
        out(header("Weapon Collect!"));
        if (!pc.hasStatusEffect("QaillaJustCraftedCD")) pc.createStatusEffect("QaillaJustCraftedCD");
        pc.setStatusMinutes("QaillaJustCraftedCD", 120);
        window.quickLoot(item);
    }

    /* ---------- Shop button ---------- */
    function tnWrapped(fn) {
        for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[MARK]) return true;
        return false;
    }
    function freeSlot() {
        for (var i = 1; i < 14; i++) {
            var free = P(function () { var b = window.ui.state.buttons[i]; return !b; }, null);
            if (free === true) return i;
        }
        return 1;
    }
    function addShopButton() {
        if (!modOn()) return;
        var pc = PC();
        var tip = "<b>Materials:</b> 3 gems\n<b>Cost:</b> " + PRICE.toLocaleString() + " credits";
        var slot = freeSlot();
        if (pc.credits < PRICE) window.addDisabledButton(slot, "Custom Ranged", "Custom Ranged", "You can’t afford the " + PRICE.toLocaleString() + " credit price tag for this service.", tip);
        else if (eligibleGems(pc) < 3) window.addDisabledButton(slot, "Custom Ranged", "Custom Ranged", "You need at least 3 eligible gems to make a custom hardlight weapon.", tip);
        else window.addButton(slot, "Custom Ranged", start, "Custom Ranged", "Have Qailla build a custom hardlight pistol, rifle, shotgun or bow." + (isSmuggler(pc) ? " Smugglers get her best work." : ""), tip);
    }
    function hookShop() {
        var orig = window.qaillaShopInteriorDescAndOptions;
        if (typeof orig !== "function" || tnWrapped(orig)) return false;
        var wrapped = function () {
            var r = orig.apply(this, arguments);
            try { if (window.flags && window.flags.MET_QAILLA !== undefined) addShopButton(); } catch (err) { dbg("button: " + (err && err.message || err)); }
            return r;
        };
        wrapped[MARK] = true;
        wrapped.__tnOriginal = orig;
        window.qaillaShopInteriorDescAndOptions = wrapped;
        dbg("hooked Qailla's shop");
        return true;
    }
    hookShop();
    setInterval(function () { if (window.qaillaShopInteriorDescAndOptions && !tnWrapped(window.qaillaShopInteriorDescAndOptions)) hookShop(); }, 5000);

    /* ---------- Settings page ---------- */
    function pageHtml() {
        var pc = PC();
        var cls = P(function () { return ["Smuggler", "Mercenary", "Tech Specialist", "Kineticist"][pc.characterClass]; }, null);
        return "Qailla in Gabtown on Dhaal (\"Hardlight Hammers, Horticulture, and Help\") gets a <b>Custom Ranged</b> button next to her Custom Weapon. Same price as her melee order: " + PRICE.toLocaleString() + " credits and 3 gems. Pick a Pistol (accuracy), Rifle (critical hit), Shotgun (defense) or Bow (evasion), then the focus, resonance and trick gems." +
            "\n\n<b>Smugglers get the strongest weapons:</b> x1.25 quality and Custom rarity (others x1.15, Rare), half the trick gem's power loss, and one free Smuggler's Touch (Smoke-Sight, Quickdraw or Lucky Shot)." +
            (cls ? "\n\n<b>Your Steele:</b> " + cls + (cls === "Smuggler" ? ", so Qailla does her best work for you." : ".") : "");
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Qailla on Dhaal builds custom hardlight pistols, rifles, shotguns and bows. Smugglers get the strongest ones.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function () { return false; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnQaillaRanged = {
        loaded: true,
        on: modOn,
        // for testing from the console
        _hookShop: hookShop,
        _start: start,
        _make: function (o) { var it = makeWeapon(o); delete it.__tnWords; return it; },
        _forms: function () { return FORMS.map(function (e) { return e[0]; }); },
        _page: pageHtml
    };
})();
