/* TN Zil Hunting Party for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Needs TN_ZilHunt_v3.5.mod (the hooks in Mhen'ga's jungle encounter lists).

   From level 9 on, a male zil hunting party can find Steele in Mhen'ga's deep jungle (the rooms south
   of the middle jungle: Deep Jungle, Vined Jungle, Overgrown Rock, Giant Leaves, Purple Flowers).
   - The fight starts with three hunters: two level 10 zil hunters and a level 11 hunt-leader,
     all much tougher than the game's level 1 zil.
   - When the hunt-leader gets low (half HP, or three-quarters of the way to losing to lust), or two
     of the three are down, he blows a carved wooden whistle (a hunter grabs it if the leader is
     beaten first) and 3 to 6 more level 9 zil drop from the trees, where they were waiting in ambush.
   - Every zil, the ambushers included, can throw a Venom Gourd (poison to everyone on your side,
     plus 3 turns of poison) and fan a Musk Storm (pheromone lust to everyone on your side). That
     includes Crew Party followers. Robots shrug off the poison; airtight suits keep out both.
     At most two of these area attacks land per round, and each zil waits 3 rounds between his own.
     Otherwise they fight like the game's zil.
   - Win: the game's loot from every zil (credits, XP, their items), then Fuck Him (the hunt-leader's
     ass, needs a cock that fits), Ride Him (pussy, or ass without one), Honey Line (the beaten
     hunters service you), or Leave.
   - Lose: the hunting party takes Steele back into the trees and breeds or milks them (pussy first,
     ass without one), with the game's own zil pregnancy roll. No credits are taken.
   Settings: Options > TN Mod Settings (Android Mods) > "Zil Hunting Party": the on/off switch, how
   often the party shows up, whether it also hunts the middle jungle, and the wait between hunts.
   Flags (saved with the game): TN_ZH_MET, TN_ZH_WON, TN_ZH_LOST (times), TN_ZH_LAST (game minute of
   the last hunt). The game's own TIMES_LOST_TO_ZIL goes up on a loss, like any zil loss. */
(function () {
    "use strict";
    if (window.tnZilHunt) return;

    var MOD_ID = "TN_ZilHunt";
    var NAME = "Zil Hunting Party";
    var STORE = "tn.zilHunt.v1";
    var MIN_LEVEL = 9;
    var AOE_CAP = 2;      // area attacks per round, whole party
    var AOE_WAIT = 3;     // rounds between one zil's own area attacks

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [ZilHunt] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[ZilHunt] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function setF(k, v) { if (!window.flags) return; if (v === undefined) delete flags[k]; else flags[k] = v; }
    function bump(k) { setF(k, num(k) + 1); }
    function now() { return P(function () { return GetGameTimestamp(); }, 0); }
    function R(n) { return Math.floor(Math.random() * n); }
    function pick(a) { return a[R(a.length)]; }
    function CM() { return window.CombatManager; }
    function out(t) { output(t); }
    function paras(list) { return list.filter(function (x) { return x; }).join("\n\n"); }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function cap(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
    function nameOf(c) { return P(function () { return c.getCombatName(); }, P(function () { return c.short; }, "someone")); }
    function alive(c) { return !!c && !P(function () { return c.isDefeated(); }, false); }
    function isPC(c) { return c === window.pc || P(function () { return c.getClassName() === "PlayerCharacter"; }, false); }
    function isRobot(c) {
        if (!c) return false;
        if (c.__tnParty === "TIKA" || c.__tnParty === "ZEROPLUS") return true;
        return P(function () { return c.isRobot(); }, false);
    }
    function sealed(c) { return P(function () { return c.hasAirtightSuit(); }, false); }
    function nice() { return P(function () { return pc.isNice(); }, false); }
    function mischief() { return P(function () { return pc.isMischievous(); }, false); }
    function byPers(k, m, h) { return nice() ? k : mischief() ? m : h; }
    function taur() { return P(function () { return pc.isTaur(); }, false); }
    function naga() { return P(function () { return pc.isNaga(); }, false); }
    function goo() { return P(function () { return pc.isGoo(); }, false); }
    function byBody(b, t, n, g) { return taur() ? t : naga() ? n : goo() ? g : b; }
    function hasCock() { return P(function () { return pc.hasCock(); }, false); }
    function hasVag() { return P(function () { return pc.hasVagina(); }, false); }
    function listNames(a) {
        if (!a.length) return "";
        if (a.length === 1) return a[0];
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function dmg(type, n, attacker, target) {
        var TC = window.TnTypeCollection || P(function () { return pc.getHPResistances().constructor; }, null);
        if (!TC || typeof window.applyDamage !== "function") return;
        var o = {}; o[type] = Math.max(1, Math.round(n * (0.85 + Math.random() * 0.3)));
        window.applyDamage({ baseDamage: new TC(o), attacker: attacker, target: target, outputMinimal: true });
    }
    function poison(target, strength) {
        var TA = window.TnCombatAttacks;
        if (TA && typeof TA.applyPoison === "function") { TA.applyPoison(target, 1, 3, strength); return; }
        P(function () {
            target.createStatusEffect("Poison", 0, 0, 0, 0, false, "Icon_Poison", "", true, 0, GLOBAL.STATUS_BAD);
            target.addStatusValue("Poison", 1, 1); target.setStatusValue("Poison", 2, 3); target.setStatusValue("Poison", 3, strength);
        });
    }

    /* ---------- Settings (device-wide) ---------- */
    var FREQ = { rare: 1, normal: 2, common: 4 };
    var WAITS = [0, 1, 3];
    var settings = { freq: "normal", middle: false, waitDays: 1 };
    function loadSettings() {
        P(function () {
            var s = JSON.parse(localStorage.getItem(STORE) || "{}");
            if (FREQ[s.freq]) settings.freq = s.freq;
            if (typeof s.middle === "boolean") settings.middle = s.middle;
            if (WAITS.indexOf(s.waitDays) >= 0) settings.waitDays = s.waitDays;
        });
    }
    function saveSettings() { P(function () { localStorage.setItem(STORE, JSON.stringify(settings)); }); }
    loadSettings();

    /* ---------- Encounter hook ---------- */
    function eligible(where) {
        if (!modOn() || !window.pc || !window.flags) return false;
        if (P(function () { return pc.level; }, 0) < MIN_LEVEL) return false;
        if (where === "middle" && !settings.middle) return false;
        if (f("TN_ZH_LAST") !== undefined && settings.waitDays > 0 && now() - num("TN_ZH_LAST") < settings.waitDays * 1440) return false;
        if (!P(function () { return window.tnItems.get("ZilMale"); }, null)) return false;
        return true;
    }
    function push(list, where) {
        if (!list || typeof list.push !== "function" || !eligible(where)) return;
        for (var i = 0; i < FREQ[settings.freq]; i++) list.push(encounter);
    }

    /* ---------- The zil ---------- */
    var ROLES = {
        leader:  { lv: 11, short: "zil hunt-leader", phy: 40, ref: 42, aim: 20, int: 18, wil: 30, lib: 60, hp: 95, cr: [150, 100], gourd: 9, musk: 14 },
        hunter:  { lv: 10, short: "zil hunter",      phy: 34, ref: 38, aim: 18, int: 14, wil: 24, lib: 55, hp: 70, cr: [50, 40],   gourd: 8, musk: 12 },
        ambush:  { lv: 9,  short: "zil ambusher",    phy: 28, ref: 34, aim: 15, int: 12, wil: 20, lib: 55, hp: 50, cr: [30, 30],   gourd: 7, musk: 10 }
    };
    var LONGS = {
        leader: "The hunt-leader is a head taller than any zil you’ve met in Esbeth’s woods, his black chitin nicked with old scars and painted with ochre bars across the chest. A carved wooden whistle hangs on a cord at his throat, and a string of dried gourds rattles at his hip. His long, ebony cock swings free under the yellow fuzz of his groin, the foreskin already slick with honey. He flies like he has done this a hundred times.",
        hunter: "A lean zil hunter, older and harder than the wanderers near Esbeth, his black carapace streaked with yellow war paint. Dried venom gourds hang from a vine belt, and his ebony cock drips honey under a fuzzy yellow crotch. He keeps his wings humming and his eyes on his leader’s signals.",
        ambush: "One of the zil who dropped from the canopy: a little smaller than the hunters, smeared with leaf mold to hide his yellow, but just as quick, with a gourd belt of his own and a honey-slick cock bobbing under him."
    };
    var st = { round: -1, aoe: 0, whistled: false, added: 0, first: [] };
    function makeZil(role) {
        var Z = window.tnItems.get("ZilMale");
        var z = new Z(), r = ROLES[role];
        z.level = r.lv;
        z.short = r.short;
        z.long = LONGS[role];
        z.physiqueRaw = r.phy; z.reflexesRaw = r.ref; z.aimRaw = r.aim; z.intelligenceRaw = r.int; z.willpowerRaw = r.wil;
        z.libidoRaw = r.lib; z.lustRaw = 25 + R(10);
        z.HPMod = r.hp;
        P(function () { if (typeof z.normalXP === "function") z.XPRaw = z.normalXP(); });
        z.HPRaw = z.HPMax();
        z.credits = r.cr[0] + R(r.cr[1] + 1);
        z.__tnZH = { role: role, lastAoe: -99, gourd: r.gourd, musk: r.musk };
        var base = z.CombatAI;
        z.CombatAI = function (allies, foes) { return P(function () { return ai(z, base, allies, foes); }); };
        return z;
    }
    function hostiles() { return P(function () { return CM().getHostileActors() || []; }, []); }
    function friends() { return P(function () { return (CM().getFriendlyActors() || []).filter(alive); }, []); }
    function round() { return P(function () { return CM().getRoundCount(); }, 0); }
    function leader() { return st.first[0]; }
    function low() {
        var L = leader();
        if (!alive(L)) return true;
        if (L.HP() <= L.HPMax() * 0.5) return true;
        if (P(function () { return L.lust() >= L.lustMax() * 0.75; }, false)) return true;
        return st.first.filter(function (z) { return !alive(z); }).length >= 2;
    }
    function ai(z, base, allies, foes) {
        if (!alive(z)) return;
        var r = round();
        if (st.round !== r) { st.round = r; st.aoe = 0; }
        var meta = z.__tnZH || {};
        var whistler = z === leader() || (!alive(leader()) && st.first.indexOf(z) >= 0);
        if (!st.whistled && whistler && low()) return whistle(z);
        if (st.aoe < AOE_CAP && r - meta.lastAoe >= AOE_WAIT && R(100) < 45) {
            st.aoe++; meta.lastAoe = r;
            return R(2) ? gourd(z) : musk(z);
        }
        if (typeof base === "function") return base(allies, foes);
    }

    /* ---------- Area attacks ---------- */
    function gourd(z) {
        var who = cap(nameOf(z));
        combatOutput(pick([
            who + " snaps a dried gourd off his belt and hurls it underhand into the middle of your group. It cracks open on a root in a burst of black, bitter mist: crushed thornvine venom, the kind the zil tip their darts with.",
            who + " rips a gourd free of his vine belt, bites the stopper out and flings it so it spins over your heads, spraying a ring of dark, stinging venom-mist over everyone on your side.",
            who + " dives low and smashes a venom gourd against a trunk beside you. Black droplets hiss out in a cloud that rolls over your whole party."
        ]), null, z);
        friends().forEach(function (c) {
            var name = isPC(c) ? "You" : cap(nameOf(c));
            if (isRobot(c)) { combatAppend("\n" + name + " " + (isPC(c) ? "shrug" : "shrugs") + " off the toxin; there’s nothing in a synthetic body for it to poison."); return; }
            if (sealed(c)) { combatAppend("\n" + (isPC(c) ? "Your [pc.armor] is sealed tight, and the mist beads harmlessly on it." : name + "’s sealed suit keeps the mist out.")); return; }
            combatAppend("\n" + (isPC(c) ? "The mist stings your eyes and burns in your lungs as it soaks into your [pc.skinFurScales]." : name + " coughs and gags as the venom soaks in."));
            dmg("poison", z.__tnZH.gourd + Math.floor(z.level / 2), z, c);
            poison(c, 3 + Math.floor(z.level / 3));
            combatAppend(" <b>" + (isPC(c) ? "You are" : name + " is") + " poisoned!</b>");
        });
    }
    function musk(z) {
        var who = cap(nameOf(z));
        combatOutput(pick([
            who + " climbs above your group, peels back his foreskin with two fingers and beats his wings in a slow, heavy rhythm, driving a warm wall of honeyed musk down over all of you.",
            who + " strokes his ebony cock until it drools, then fans the air with long sweeps of his wings. The sweet pheromone cloud settles over your whole party like syrup.",
            who + " buzzes in a tight circle around your group, cock in hand, painting the air with thick, honey-sweet musk from every side."
        ]), null, z);
        friends().forEach(function (c) {
            var name = isPC(c) ? "You" : cap(nameOf(c));
            if (sealed(c)) { combatAppend("\n" + (isPC(c) ? "Your sealed [pc.armor] keeps every breath of it out." : name + "’s sealed suit keeps the musk out.")); return; }
            var held = P(function () { return c.physique() + R(20) + 1 > 25; }, false);
            if (isRobot(c)) combatAppend("\n" + name + " " + (isPC(c) ? "aren’t" : "isn’t") + " made to breathe it, but the stuff still clings, sticky and suggestive.");
            else if (held) combatAppend("\n" + (isPC(c) ? "You hold your breath as long as you can, and only catch the tail of it. Your pulse still picks up." : name + " holds " + P(function () { return c.mfn("his", "her", "their"); }, "their") + " breath through most of it."));
            else combatAppend("\n" + (isPC(c) ? "You can’t hold your breath long enough. The honey-sweet scent floods your lungs, and heat pools in your crotch." : name + " breathes in a lungful and flushes from head to toe."));
            dmg("pheromone", (z.__tnZH.musk + Math.floor(z.level / 2)) * (isRobot(c) ? 0.4 : held ? 0.5 : 1), z, c);
        });
    }
    function whistle(z) {
        st.whistled = true;
        var n = 3 + R(4);
        st.added = n;
        var who = cap(nameOf(z));
        var own = z === leader();
        combatOutput((own
            ? who + " jerks back out of reach, chest heaving, and his antennae flatten. He tears the carved wooden whistle from the cord at his throat and blows."
            : who + " dives for the fallen hunt-leader, rips the carved wooden whistle from his throat and blows it himself.")
            + " A shrill, warbling note cuts through the jungle, two rising tones and a trill, nothing like any bird you’ve heard on Mhen’ga.", null, z);
        combatAppend("\n\nThe canopy answers. Leaves burst apart overhead, and " + ["three", "four", "five", "six"][n - 3] + " more zil drop out of the branches where they’d been hanging the whole time, still as seed pods, wings folded tight to their backs. Their wings snap open a few feet from the ground and they fan out around " + (friends().length > 1 ? "your group" : "you") + ", gourds rattling at their hips. <b>It was an ambush!</b>");
        for (var i = 0; i < n; i++) P(function () { CM().addHostileActor(makeZil("ambush")); });
        dbg("whistle: +" + n);
    }

    /* ---------- Encounter ---------- */
    function busts() { P(function () { showBust("ZIL_MALE", "ZIL_MALE", "ZIL_MALE"); }); P(function () { showName("ZIL\nHUNTERS"); }); P(function () { author("Claude for Neston"); }); }
    function partyNames() {
        return P(function () {
            var ids = window.tnCrewParty && typeof window.tnCrewParty.partyIds === "function" ? window.tnCrewParty.partyIds() : [];
            return ids.map(function (id) {
                var c = P(function () { return id === "OVERQUEEN" ? null : window.chars[id]; }, null);
                return P(function () { return c.short; }, null) || cap(String(id).toLowerCase());
            });
        }, []) || [];
    }
    function fightNames() {
        var a = P(function () { return (CM().getFriendlyActors() || []).filter(function (c) { return c && !isPC(c); }).map(function (c) { return cap(P(function () { return c.short; }, nameOf(c))); }); }, []) || [];
        return a.length ? a : partyNames();
    }
    function encounter() {
        clearOutput(); busts();
        bump("TN_ZH_MET"); setF("TN_ZH_LAST", now());
        var first = num("TN_ZH_MET") === 1;
        var crew = partyNames();
        var L = [];
        L.push("The deep jungle goes quiet around you. The screeching birds overhead stop one after another, the insects in the leaf litter go still, and for a few heartbeats the only sound is your own " + byBody("footsteps", "hooves on the soft ground", "coils sliding over roots", "body squelching over the moss") + ". Then you hear the drone: low, layered wingbeats, coming from more than one direction.");
        L.push(first
            ? "Three zil drop out of the green and hover in a loose arc in front of you. They’re nothing like the lone wanderers near Esbeth. Each one is a head taller, black chitin scarred and painted with bars of yellow ochre, with a belt of dried gourds rattling at his hip. The one in the middle has a carved wooden whistle hanging from a cord at his throat, and the other two keep half an eye on him at all times. Three ebony cocks hang heavy and bare beneath three fuzzy yellow crotches, and the air is already getting sweet."
            : "Three zil drop out of the green and hover in a loose arc in front of you: another hunting party, ochre-painted and gourd-belted, with a leader wearing a carved wooden whistle at his throat. You know how this goes now, and so, judging by their grins, do they.");
        var greet;
        if (num("TN_ZH_WON") > num("TN_ZH_LOST") && num("TN_ZH_WON") > 0) greet = q("The off-worlder who scattered the last hunt,") + " the leader says, buzzing a little higher. " + q("The whole hive talks about you. Good. A hunt is better when the prey bites.");
        else if (num("TN_ZH_LOST") > 0) greet = q("The honey-drunk off-worlder,") + " the leader says with a slow, lazy smile. " + q("You came back down to the low trails. You missed us.");
        else greet = q("Off-worlder,") + " the leader says, in better Terran than you expected. " + q("You walk the low trails like you own them. The hunters of the hive decide who walks here, and what they leave behind.");
        L.push(greet + (crew.length ? " His black eyes slide over " + listNames(crew) + ". " + q("And you brought your pack. Good. More to carry home.") : ""));
        L.push(byBody("", "His gaze runs down the long length of your tauric body, and one of the hunters whistles through his mandibles. " + q("Big prey,") + " he says. " + q("Big prey takes more musk. We brought plenty."), "His eyes follow your [pc.legOrLegs] as they coil and shift on the moss. " + q("A snake-body. The naleen think they own the deep trails too,") + " he says. " + q("They learn."), "He tilts his head at your shifting, glistening body. " + q("Goo-folk. You will hold the honey well."))
            + byPers(" You lift your hands and try to talk it down, telling them you’re only passing through and don’t want trouble. The leader listens politely, the way you’d listen to a bird.",
                " You ask if this is how they say hello down here, or if you’re just special. A hunter on the left snorts a laugh before the leader shoots him a look.",
                " You " + P(function () { return pc.hasMeleeWeapon() ? "draw your [pc.meleeWeapon]" : "set your feet"; }, "set your feet") + " and tell them to try it. The leader’s smile only gets wider."));
        L.push(q("Hunt,") + " the leader says. The three of them peel back their foreskins in the same moment and their wings rise to a roar. There’s no running from fliers in this tangle. You’ll have to fight.");
        out(paras(L));
        clearMenu();
        addButton(0, "Fight", startFight, "Fight", "Fight the hunting party.");
    }
    function startFight() {
        st = { round: -1, aoe: 0, whistled: false, added: 0, first: [] };
        st.first = [makeZil("leader"), makeZil("hunter"), makeZil("hunter")];
        var cm = CM();
        cm.newGroundCombat();
        cm.setFriendlyActors(pc);
        cm.setHostileActors(st.first);
        cm.victoryScene(victory);
        cm.lossScene(loss);
        cm.displayLocation("ZIL HUNT");
        cm.encounterTextGenerator(function () {
            var up = hostiles().filter(alive).length;
            return "A zil hunting party buzzes around you in the deep jungle" + (st.whistled ? ", the ambushers from the trees in with them" : "") + ". " + (up === 1 ? "One zil is" : up + " zil are") + " still in the air." + (st.whistled ? "" : " The leader’s wooden whistle bounces on its cord.");
        });
        cm.beginCombat();
    }

    /* ---------- Win ---------- */
    function lustBeaten() { return hostiles().filter(function (z) { return P(function () { return z.lust() >= z.lustMax(); }, false); }).length; }
    function setLeader() { P(function () { setEnemy(leader()); }); }
    function victory() {
        clearOutput(); busts(); setLeader();
        bump("TN_ZH_WON");
        var total = hostiles().length, horny = lustBeaten();
        var crew = fightNames();
        var L = [];
        if (horny > total / 2) L.push("The last zil wobbles out of the air and lands on his knees in the moss with the rest of them, too busy stroking himself to remember the hunt. All " + total + " of them are down: a ring of panting, honey-dripping hunters, wings drooping, cocks in their fists, the whistle forgotten on the ground.");
        else L.push("The last zil crashes into the leaf litter and doesn’t get back up. All " + total + " of them are down, sprawled over roots and ferns, wings bent, gourd belts split and leaking black venom into the moss. The hunt-leader lies at the center of it with the wooden whistle still tangled in his fingers.");
        L.push((crew.length ? listNames(crew) + (crew.length > 1 ? " keep" : " keeps") + " an eye on the beaten hunters while you catch your breath. " : "You catch your breath and keep an eye on the beaten hunters. ") + "The hunt-leader rolls onto his back and looks up at you, chest heaving, antennae flat. " + q("The prey bit back,") + " he admits. " + q("By the old ways, the hunt is yours. Take what you want from us."));
        out(paras(L));
        P(function () { if (pc.lust() < 33) pc.lust(33 - pc.lust()); });
        victoryMenu();
    }
    function victoryMenu() {
        clearMenu();
        var L = leader();
        var x = P(function () { return pc.cockThatFits(L.analCapacity()); }, -1);
        if (hasCock() && x >= 0) addButton(0, "Fuck Him", fuckLeader, "Fuck Him", "Take the hunt-leader’s ass in front of his hunters.");
        else if (hasCock()) addDisabledButton(0, "Fuck Him", "Fuck Him", "None of your cocks would fit him.");
        else addDisabledButton(0, "Fuck Him", "Fuck Him", "You need a cock for this.");
        addButton(1, "Ride Him", rideLeader, "Ride Him", "Sit on the hunt-leader’s honey-slick cock" + (hasVag() ? "." : " (in your ass)."));
        addButton(2, "Honey Line", honeyLine, "Honey Line", "Line the beaten hunters up and have them service you, one after another.");
        addButton(14, "Leave", function () { clearOutput(); out("You leave the beaten hunting party groaning in the moss and push on into the jungle."); CM().genericVictory(); });
    }
    function done(mins) { P(function () { processTime(mins); }); P(function () { pc.orgasm(); }); out("\n\n"); CM().genericVictory(); }

    function fuckLeader() {
        clearOutput(); busts(); setLeader();
        var L = leader();
        var x = P(function () { return pc.cockThatFits(L.analCapacity()); }, 0);
        var c = "[pc.cock " + x + "]";
        var T = [];
        T.push(byPers("You crouch beside the hunt-leader and tell him, gently, that you’d like to collect on that offer.", "You tap the wooden whistle on his chest and tell him the prey has decided to do a little hunting of its own.", "You plant a [pc.foot] on his chest, push him onto his belly, and tell him what you’re taking.")
            + " His antennae twitch. Around you the beaten hunters lift their heads to watch, and you hear one of them laugh, low and nervous. The hunt-leader swallows hard, then lifts his chin like a warrior accepting the terms of a lost fight.");
        T.push(byBody("You kneel behind him and hook your hands under his hips, dragging his slim, chitin-plated ass up into the air. His wings flutter and fold aside out of your way, and the yellow fuzz at the base of his tail-end parts to show a tight, honey-slick black pucker.",
            "Being a taur, you don’t kneel. You step over him instead, your forelegs planted on either side of his shoulders, and he has to crawl back under your belly on his own, lifting his slim, chitin-plated ass up to find your " + c + ". His wings fold flat so you don’t crush them.",
            "You wrap your coils under him and lift, hoisting his slim body up until his chitin-plated ass is right where you want it. He hangs there in your loops, wings folded tight, while you line your " + c + " up with the tight, honey-slick black pucker under his fuzz.",
            "You slide over him, your gooey body pooling around his legs and pinning them, and pull his hips back into you. His ass is slim and hard-shelled, with a tight, honey-slick black pucker under the yellow fuzz.")
            + " Zil sweat is honey too, you remember, and he’s worked up a lot of it. It glistens on the backs of his thighs and beads in the grooves between his plates, and the whole clearing smells sweet with it.");
        T.push("You start with your fingers, because even a beaten hunter deserves a little warning. You rub a thumb slowly over his pucker and feel it flutter, then work one finger into him, then two, scissoring gently until the honey-slick ring starts to give. He buzzes low in his chest and pushes back against your hand without meaning to. " + q("Off-worlder,") + " he mutters into the moss, " + q("you hunt like you have time to waste.") + " You tell him you do, and take your time anyway.");
        T.push("You rub your " + c + " up and down his crack until it’s glazed and sticky, then press in. He’s tight, his ring clenching hard against you, but the honey does its work and you sink into him inch by slow inch. The hunt-leader buzzes against the moss, a long, shaky drone that rattles his whole body. " + q("Slow,") + " he hisses, and then, as you bottom out, " + q("...don’t stop."));
        T.push("You set a rhythm, pulling almost all the way out and rocking back into his hot, slick tunnel. Under him his own ebony cock bobs and drips, painting the ferns with long strings of amber honey every time you hit something good inside him. The hunters around you have stopped pretending not to watch; a couple of them are stroking themselves to the sight of their leader taking it. You tighten your grip on his hips and drive in a little deeper, and he answers with a wet, rattling groan." + (hasVag() ? " Your [pc.vaginas] " + (P(function () { return pc.vaginas.length > 1; }, false) ? "ache" : "aches") + ", wet and neglected, below your working cock." : ""));
        T.push("The honey is working on you too. Everywhere his slick tunnel touches your " + c + ", a slow, sugary warmth soaks in, and after a few minutes every stroke feels twice as tight and twice as hot as it should. You catch yourself panting through your mouth, the sweet air heavy in your lungs. The hunt-leader can tell. He starts squeezing down on you on purpose each time you pull back, milking you with the clever muscles of a hunter who knows exactly what his own honey does to people.");
        T.push(byPers(q("You’re doing so well,") + " you tell him, running a hand down his wings. He shivers at the praise and pushes back into you harder.",
            q("So,") + " you ask, slapping his ass, " + q("is this a hive tradition, or am I inventing one?") + " He tries to answer and only manages a buzzing whine.",
            "You grab the cord at his throat and pull his head back with it, and you fuck him harder. " + q("Tell your hunters whose hunt this was.") + " " + q("Yours,") + " he gasps. " + q("Yours!"))
            + " His wings flick wide, flutter, and lock open. You can feel a tremor running through his whole slim body, from his antennae to the tips of his clawed toes, and you know he won’t last much longer.");
        T.push("You fuck him through it, faster now, your hips slapping against his chitin-plated cheeks with a hollow, clicking smack. His hunters have crept closer without you noticing, a loose ring of buzzing, honey-drunk zil kneeling in the ferns. One of them is whispering to the leader in their clicking language, coaxing or teasing, you can’t tell which. The leader’s cock is drooling a steady stream of honey now, and his antennae have curled all the way back against his skull. Every buzz he lets out runs straight down your shaft.");
        T.push("His ass clamps down on you like a fist when he cums. His cock jerks against the moss and empties itself in thick, golden spurts, and the air fills with the heady smell of zil honey, close and sweet enough to make your head spin. That smell, and the hard milking ripple of his insides, carries you over the edge. You drive in to the hilt and pour your [pc.cum] into him" + (P(function () { return pc.cumQ() > 1500; }, false) ? ", flooding him until it bubbles back out around your " + c + " and drips down the backs of his chitin-plated thighs." : ", pulse after pulse, until he’s full and dripping."));
        T.push("For a long moment neither of you moves. You stay buried in him while the last of your orgasm twitches out of you, and his ass keeps fluttering around your " + c + " in slow aftershocks, as if it doesn’t want to let you go. He buzzes softly under you, a low, contented drone, and one of his hands reaches back blindly to pat your thigh. " + q("Good,") + " he mumbles. " + q("Very good prey."));
        T.push("When you finally pull out he stays where he is, ass up, wings drooped, breathing hard. One of his hunters crawls over and starts licking the mixed honey and cum off his leader’s thighs without being asked. " + q("A good hunt,") + " the hunt-leader slurs into the ferns. " + q("A very good hunt.") + " You clean yourself off, gather what the party dropped, and leave them in a sweet-smelling, satisfied heap.");
        out(paras(T));
        P(function () { L.loadInAss(pc); });
        done(30 + R(15));
    }

    function rideLeader() {
        clearOutput(); busts(); setLeader();
        var L = leader();
        var v = hasVag() ? P(function () { return pc.findEmptyPregnancySlot(1) >= 0 ? pc.findEmptyPregnancySlot(1) : 0; }, 0) : -1;
        var hole = v >= 0 ? "[pc.vagina " + v + "]" : "[pc.asshole]";
        var T = [];
        T.push("You roll the hunt-leader onto his back and stand over him. His ebony cock is already stiff and dripping, the foreskin pulled back to bare a glossy black head beaded with amber honey. " + byPers("You ask if he’s alright with this. He laughs, short and breathless, and spreads his arms out in the moss.", "You tell him to hold still, since it’s your turn to hunt. He tries to look stern and fails completely.", "You don’t ask. He doesn’t object."));
        T.push("He doesn’t wait to be told what to do with his hands. He reaches up and runs them over your [pc.hips] and thighs, smearing sticky honey everywhere he touches, and a sweet, warm tingle follows his fingers like a trail. You let him. It has been a long time since anything felt this deliberately good.");
        T.push(byBody("You sink down to straddle his slim hips, reach back, and guide his slick cock to your " + hole + ".",
            "Being a taur, you can’t straddle him. He takes matters into his own hands, sliding under your belly on his back until his cock is right below your " + hole + ", then he grabs your hind legs and pulls himself up into you.",
            "You coil around him and lift him up off the moss, raising his slim hips until his cock nudges your " + hole + ", then wrap him close and lower yourself onto him.",
            "You slide your gooey body over his hips and let your " + hole + " ripple down onto his cock, taking him in with a wet, sucking slurp.")
            + " The honey on him is warm and thick and makes the first push easy, and you sink down onto his slick length until his fuzzy groin presses against you. For a moment you just stay there, full and stretched, getting used to the size of him. He’s longer than he looks, and harder, and he throbs inside you with every beat of his quick little heart.");
        T.push("Zil honey isn’t just slick, you remember, a moment too late. A slow, sweet heat starts to spread from where he’s buried in you, soaking into you until every little twitch of his cock feels like a lot more than it should. You groan and start to ride him, rising and falling on his length. His hands find your [pc.hips] and grip, guiding you, and his wings buzz against the ferns with every bounce.");
        T.push(hasCock() ? "Your [pc.cocks] bounce" + P(function () { return pc.cocks.length > 1 ? "" : "s"; }, "s") + " above his flat, chitin-plated belly, smearing pre over his ochre war paint. He wraps one hand around " + P(function () { return pc.cocks.length > 1 ? "the nearest" : "it"; }, "it") + " and strokes in time with your rhythm, his honeyed palm making every stroke slip and burn. Between his hand and his cock you don’t know which way to push. He grins up at you, very pleased with himself." : "He reaches up to tease your [pc.nipples], his fingers clicking softly on your skin, and rubs honey into them until they stand stiff and aching. Then he does it again, slower, watching your face. The honey soaks in and makes your whole chest tingle. You can’t remember the last time you wanted a pair of hands on you this badly.");
        T.push("You shift your weight forward, and the new angle drives him deeper and drags his cock across a spot inside you that makes your breath catch. He feels it too and thrusts up to meet you, his fuzzy hips slapping against you. The clearing fills with the wet, sticky sound of it and the steady drone of his wings. Honey runs out of you and down his shaft, and every time you sink down it squelches back in, hotter than before.");
        T.push("The hunters around you are watching openly now. A few have their cocks in hand. One of them flies close enough to blow a lazy waft of musk your way, and the hunt-leader barks something sharp at him in their clicking language and he backs off, grinning. " + q("Prey takes,") + " the hunt-leader says to you, panting. " + q("Prey decides. Take, then."));
        T.push("His breath comes faster, his antennae twitching and curling, and you can feel him starting to swell inside you. You slow down on purpose, just to hear the frustrated little buzz he makes. " + q("Off-worlder,") + " he pleads, " + q("please.") + " It’s the first time you’ve ever heard a zil beg, and it goes straight to your head.");
        T.push(byPers("You take him slow and deep, rocking your hips until his eyes roll back.", "You keep changing your pace to watch him squirm, then finally give him what he wants, hard and fast.", "You ride him hard, slamming down onto his cock until he’s buzzing like a hive in a windstorm.")
            + " When he cums, he cums hard, arching off the moss with a long, high drone and pumping you full of thick, hot honey. The flood of it, and the rush of the honey’s heat, pushes you over the edge. " + (hasVag() ? "Your [pc.vagina " + v + "] clamps down on him and milks every drop" : "Your [pc.asshole] squeezes down on him and milks every drop") + (hasCock() ? " while your [pc.cocks] spray" + P(function () { return pc.cocks.length > 1 ? "" : "s"; }, "s") + " [pc.cum] across his chest and the wooden whistle hanging there." : " as you shake and cry out above him."));
        T.push("You ride out the last of it slowly, rocking on him while he twitches and spills a few last weak spurts into you. The heat of his honey is everywhere now, pooled deep inside you and glowing. Your thighs won’t stop shaking. He strokes your sides with his chitin-tipped fingers, soft and careful, like he’s gentling a skittish animal.");
        T.push("You stay on him a while, catching your breath, honey leaking out of you every time either of you moves. Eventually you climb off. The hunt-leader stays sprawled where he is, grinning up at the canopy. " + q("Come back to the low trails, off-worlder,") + " he says. " + q("We’ll hunt you again.") + " You gather what the party dropped and leave them to their honey.");
        out(paras(T));
        P(function () {
            if (v >= 0) { pc.cuntChange(v, L.cockVolume(0)); pc.loadInCunt(L, v); }
            else { pc.buttChange(L.cockVolume(0)); pc.loadInAss(L); }
        });
        done(30 + R(15));
    }

    function honeyLine() {
        clearOutput(); busts(); setLeader();
        var n = hostiles().length;
        var g = hasCock() && hasVag() ? "both" : hasCock() ? "cock" : hasVag() ? "pussy" : "none";
        var T = [];
        T.push(byPers("You tell the hunt-leader that you’d like the hunters to make it up to you. Nicely.", "You clap your hands and tell the beaten hunters to line up, single file, no pushing.", "You tell the hunt-leader his hunters are going to service you, all " + n + " of them, and that he’ll be last.")
            + " He looks at you for a long moment, then clicks something to his hunters, and they pick themselves up out of the moss and come buzzing over in a ragged line. A couple of them are still rubbing bruises from the fight. All of them are already hard, their ebony cocks bobbing and drooling honey as they fly.");
        T.push(byBody("You " + (P(function () { return pc.isNude(); }, false) ? "settle" : "strip off your [pc.gear] and settle") + " back against the trunk of a broad, mossy tree, spreading your [pc.legs].",
            "You " + (P(function () { return pc.isNude(); }, false) ? "" : "strip off your [pc.gear] and ") + "fold your tauric body down onto the soft moss, rolling a little onto your side so your hindquarters are easy to reach for fliers.",
            "You " + (P(function () { return pc.isNude(); }, false) ? "" : "strip off your [pc.gear] and ") + "coil up on the moss with your groin lifted toward them, like a throne made of your own body.",
            "You " + (P(function () { return pc.isNude(); }, false) ? "" : "strip off your [pc.gear] and ") + "let yourself spread out into a soft, gooey puddle on the moss with your crotch on top, glistening.")
            + " The first hunter hovers down in front of you, eyes wide, and waits to be told. His wings are trembling. You crook a finger at him, and he drops to his knees so fast he nearly tumbles into you.");
        var serve = {
            cock: "He takes your [pc.cock] into his mouth, his lips stretching around you, and his long, honey-slick tongue wraps around the shaft and pulls. Zil saliva is as sweet as the rest of them, and it soaks into you with a slow, tingling warmth. You grab his antennae without meaning to, and he hums around you in answer. He sucks you until you’re right at the edge, then backs off at a click from the leader, and the next hunter drops into his place.",
            pussy: "He kneels between your thighs, spreads your [pc.vagina] with two chitin-tipped fingers, and licks into you with a long, honey-slick tongue. Zil saliva is as sweet as the rest of them, and it soaks into you with a slow, tingling warmth. You grab his antennae without meaning to, and he hums against you in answer. He eats you until you’re right at the edge, then backs off at a click from the leader, and the next hunter drops into his place.",
            both: "He takes your [pc.cock] into his mouth while his fingers find your [pc.vagina], and his long, honey-slick tongue works your shaft while he strokes you inside. Zil saliva is as sweet as the rest of them, and it soaks into you with a slow, tingling warmth. You grab his antennae without meaning to, and he hums around you in answer. He keeps you right at the edge, then backs off at a click from the leader, and the next hunter drops into his place, this one going straight for your pussy.",
            none: "With nothing between your legs for them to work on, he starts with your [pc.nipples], licking and sucking with a long, honey-slick tongue, and a second hunter slips in to tongue the smooth, sensitive skin of your groin and your [pc.asshole]. Zil saliva is as sweet as the rest of them, and it soaks into you with a slow, tingling warmth. You arch under them with a soft moan, and the hunter at your chest hums in answer. Between the two of them you can barely keep still."
        };
        T.push(serve[g]);
        T.push("The second hunter is shyer than the first. He keeps glancing at his leader as if he’s waiting to be scolded, right up until you put a hand on his head and show him exactly where you want him. After that he forgets anyone else is watching. He works you with slow, greedy licks, humming tunelessly, and the vibration of it makes your whole body shiver. When the leader clicks for him to stop, he actually whines.");
        T.push("It goes on like that, one zil after another, each a little more eager than the last because they’ve been watching. Some are clumsy and some are very, very good. One with a torn wing hums while he works, and the buzz goes straight through you. The ones waiting their turn kneel in the ferns around you and stroke themselves, and the air gets so thick with honey-sweet musk that you’re soon panting even between mouths.");
        T.push("The sweet air does its work on you too. Every breath of their musk makes your skin hotter and your thoughts slower, until all you can think about is the next mouth and the next long, honeyed tongue. Twice you get right to the edge, and twice the leader clicks and the hunter pulls away, leaving you gasping. " + q("Not yet,") + " the hunt-leader says, almost kindly. " + q("The prey waits for the leader."));
        T.push(byPers("You run your fingers through their antennae and tell each one he’s doing well, and they glow under it.", "You rate each one out loud, from one to ten. The line gets very competitive.", "You keep a hand on the back of each one’s head and hold him where you want him until you say he’s done.")
            + " By the time the hunt-leader’s turn comes, you’re shaking. Your skin is sticky all over with honey and spit. The leader has watched you the whole time, waiting with a patience that feels almost cruel.");
        T.push("The hunt-leader doesn’t waste it. " + (g === "pussy" || g === "both" ? "He buries his face in your [pc.vagina] and licks you like he’s starving, his tongue curling deep inside, his thumb on your [pc.clit]" : g === "cock" ? "He swallows your [pc.cock] to the root in one go, his throat squeezing around you, and hums" : "He goes after your nipples and your ass at once, fingers and tongue, and rubs his honey into every sensitive spot he can find") + ", and you cum with a cry that sends birds scattering out of the canopy. " + (hasCock() ? "Your [pc.cum] pours out in thick spurts, and he takes all of it without spilling a drop. " : "") + (hasVag() ? "Your pussy clenches and gushes over his chin. " : "") + "The line of hunters around you groans in sympathy, and more than one of them spills honey into the moss at the sight. For a moment the whole jungle seems to hold its breath.");
        T.push("He keeps going gently after you peak, easing you down with soft, slow licks until the last of the shivers have run out of you. Then he sits back on his heels, wipes his chin with the back of one hand and licks the honey off it with obvious satisfaction. His hunters buzz their approval. One of them brings you a gourd of water without being asked, and you drink it down in long, grateful gulps.");
        T.push("Afterward they lie in a loose, sticky heap at your feet, the whole hunting party, the leader with his head pillowed on one of his hunters’ hips. " + q("We will tell the hive,") + " he says, eyes half closed, " + q("that the prey made the hunters kneel. They will not believe us.") + " You clean yourself up, gather what they dropped, and leave them there to sleep it off.");
        out(paras(T));
        if (hasCock()) P(function () { leader().loadInMouth(pc); });
        done(45 + R(20));
    }

    /* ---------- Lose ---------- */
    function loss() {
        clearOutput(); busts(); setLeader();
        bump("TN_ZH_LOST");
        setF("TIMES_LOST_TO_ZIL", num("TIMES_LOST_TO_ZIL") + 1);
        var L = leader();
        var hp = P(function () { return pc.HP() <= 0; }, false);
        var crew = fightNames();
        var v = hasVag() ? P(function () { return pc.findEmptyPregnancySlot(1) >= 0 ? pc.findEmptyPregnancySlot(1) : 0; }, 0) : -1;
        var hole = v >= 0 ? "[pc.vagina " + v + "]" : "[pc.asshole]";
        var n = hostiles().length;
        var T = [];
        T.push(hp
            ? "Your legs finally give out under you, and you go down hard in the moss. You try to push yourself up and a chitin-plated foot presses you back down, not cruelly, just firmly. Above you the whole hunting party circles, all " + n + " of them, and the air under their wings is thick and sweet. You’re too winded to hold your breath, so you breathe it in, and it doesn’t take long for the fight to drain out of you entirely."
            : "You can’t remember why you were fighting. The musk is everywhere, thick and golden and honey-sweet, and every breath of it makes your " + (hasCock() && hasVag() ? "[pc.cocks] throb and your [pc.vaginas] drip" : hasCock() ? "[pc.cocks] throb" : hasVag() ? "[pc.vaginas] drip" : "skin burn") + ". You " + byBody("sink to your knees", "fold your legs and sink down onto your belly", "slump down into your coils", "slump into a quivering puddle") + " in the moss, gazing up at the circling zil with open hunger. The hunt-leader lands in front of you, smiling.");
        if (crew.length) T.push("Around you, " + listNames(crew) + (crew.length > 1 ? " are" : " is") + " down too, swarmed and musk-drunk and in no shape to help. " + (st.whistled ? "A few of the ambushers" : "One of the hunters") + " drift" + (st.whistled ? "" : "s") + " off toward them with hungry grins. You’ll all have stories by the end of this.");
        T.push(q("A good hunt,") + " the leader says, " + (num("TN_ZH_LOST") > 1 ? q("again. You keep coming back to the low trails, off-worlder. I think you like being caught.") : q("The prey ran well. Now the hunters eat.")) + " " + byPers("You try to say something reasonable. It comes out as a soft, needy sound.", "You try to make a joke about the hospitality down here. You lose the end of it in his scent.", "You try to snarl at him. You end up staring at his cock instead.")
            + " He takes the wooden whistle from his throat and gives one soft, low note, and the hunters close in. Hands take your " + (P(function () { return pc.isNude(); }, false) ? "arms and [pc.legs]" : "[pc.gear] and strip it all from you piece by piece") + ".");
        T.push(byBody("They lift you between them, four or five pairs of hands under your back and thighs, and carry you, buzzing, up off the ground to a broad, mossy branch over the trail. They lay you on your back across it with your [pc.legs] spread and held open.",
            "You’re too heavy for them to lift, so they come to you instead. Two hunters hold your forelegs, two more lift your tail out of the way, and the hunt-leader hovers down behind your hindquarters, right where you can’t see him.",
            "They take your coils between them and stretch you out along a fallen trunk, looping your tail over it so you can’t pull it free, and hold your upper body down with a dozen chitin-tipped fingers.",
            "They kneel around you and hold your gooey body in place with their hands sunk into you, careful not to let you slide away, and the hunt-leader settles between what passes for your legs.")
            + " The scent of a whole hunting party is overwhelming this close. Every breath is honey. Your head swims with it, and your body goes soft and pliant in their hands.");
        T.push("The hunt-leader goes first. His cock is slick and dripping and very hard, and he slides it into your " + hole + " in one long, slow push. The honey on him burns sweetly where it touches, a warm, spreading ache, and you " + (v >= 0 ? "clench around him helplessly" : "squirm on him, stretched and hot") + ". He fucks you steadily, buzzing, while his hunters hold you open and murmur to each other in their clicking language. Every time you try to say anything, a hunter rubs his honey-drooling cock across your lips, and your mouth falls open for it on its own.");
        T.push("The hunters holding you don’t stay idle. Chitin-tipped fingers stroke along your [pc.thighs] and over your [pc.belly], smearing honey wherever they go, and someone pinches your [pc.nipples] until you gasp around the cock in your mouth. The hunter there takes it as encouragement and pushes deeper, holding the back of your head in a gentle, buzzing grip. He tastes of sugar and salt, and when he spills it’s thick and sweet and runs down your chin.");
        T.push((hasCock() ? "Someone’s honey-slick hand wraps around your [pc.cock] and strokes, not to get you off, just to keep you hard and leaking while they work. " : "") + "When the hunt-leader cums he holds himself deep inside you and floods you with hot, thick honey, and the heat of it rushing into you pushes you straight over the edge. " + (hasVag() ? "Your pussy convulses around him. " : "") + (hasCock() ? "Your [pc.cocks] spray" + P(function () { return pc.cocks.length > 1 ? "" : "s"; }, "s") + " [pc.cum] across your own belly. " : "") + "He pulls out with a wet sound, and the next hunter is already there to take his place. You don’t even have time to miss him.");
        T.push("The second hunter is younger and much less patient. He takes you fast and shallow, wings buzzing so hard they stir the leaves, and he cums almost at once with a startled little chirp that makes the others laugh. The third takes his time. He rolls his hips slowly and deliberately, watching your face, until the honey in you has built into a slow, aching heat and you’re begging him without words.");
        T.push("After that it blurs. One hunter after another, some in your " + hole + ", some in your mouth, some just grinding against your [pc.skinFurScales] until they spill honey over you. " + (n > 6 ? "There are so many of them." : "They take turns, and when they run out of turns they start over.") + " You lose count of how many times you cum, and you lose count of how many times they do. By the time the last of them is done you’re glazed from head to " + byBody("[pc.feet]", "hooves", "tail", "base") + " in amber honey, your belly warm and " + (v >= 0 ? "full, and" : "") + " your head floating in their scent.");
        T.push("Somewhere near the end the hunters let go of you, and you sag into a soft bed of crushed ferns, too spent to move. The hunt-leader comes back for a second turn, slower and almost tender this time, his antennae brushing your cheek as he moves. " + q("Good prey,") + " he murmurs against your ear, over and over, like a lullaby. The last thing you remember is his honey spilling into you one more time and the low drone of a dozen wings.");
        T.push("You wake up alone on the trail some time later, your [pc.gear] piled neatly beside you" + (crew.length ? ", your companions groggy and sticky nearby" : "") + ". Your skin still smells like honey and your " + hole + " is still leaking it. There’s a single dried gourd sitting on top of your things, carved with a little zil symbol. A trophy, or maybe an invitation. You get dressed and head on.");
        out(paras(T));
        P(function () {
            if (v >= 0) { pc.cuntChange(v, L.cockVolume(0)); pc.loadInCunt(L, v); }
            else { pc.buttChange(L.cockVolume(0)); pc.loadInAss(L); }
            pc.loadInMouth(L);
        });
        P(function () { processTime(90 + R(60)); });
        P(function () { pc.orgasm(); pc.orgasm(); });
        out("\n\n");
        CM().genericLoss();
    }

    /* ---------- Settings page ---------- */
    function kitPage(MK, L) {
        var o = "", buf = [];
        L.forEach(function (x) {
            if (x && x.mk) { if (buf.length) { o += MK.text(buf.join("\n")); buf = []; } o += x.mk; }
            else buf.push(x);
        });
        if (buf.length) o += MK.text(buf.join("\n"));
        return MK.page(o);
    }
    function pageHtml() {
        var MK = window.tnMenuKit && typeof window.tnMenuKit.redraw === "function" ? window.tnMenuKit : null;
        if (MK) MK.ensureStyle();
        var L = [];
        L.push("From level " + MIN_LEVEL + " on, a male zil hunting party can find you in Mhen’ga’s deep jungle: three tough zil, then 3 to 6 more out of the trees when the leader blows his wooden whistle. Every zil can poison and musk your whole side, Crew Party followers included.");
        if (window.flags && window.pc) L.push("<b>This save:</b> level " + P(function () { return pc.level; }, "?") + ". Met " + num("TN_ZH_MET") + " times, won " + num("TN_ZH_WON") + ", lost " + num("TN_ZH_LOST") + ".");
        if (MK) {
            L.push({ mk: MK.choose("freq", "<b>How often</b>", [["rare", "Rare"], ["normal", "Normal"], ["common", "Common"]], settings.freq, "How many places the hunting party gets in the jungle’s random encounter list.") });
            L.push({ mk: MK.check("middle", settings.middle, "<b>Also hunt the middle jungle</b>", "Off = only the deep jungle south of it.") });
            L.push({ mk: MK.choose("wait", "<b>Wait between hunts</b>", [["0", "None"], ["1", "1 day"], ["3", "3 days"]], String(settings.waitDays), "In-game time after a hunt before another party can show up.") });
        } else {
            L.push("<b>How often:</b> " + cap(settings.freq) + "<button data-mod-act=\"freq\">Change</button>");
            L.push("<b>Middle jungle too:</b> " + (settings.middle ? "Yes" : "No") + "<button data-mod-act=\"middle\">Change</button>");
            L.push("<b>Wait between hunts:</b> " + settings.waitDays + " days<button data-mod-act=\"wait\">Change</button>");
        }
        if (MK) return kitPage(MK, L);
        return L.join("\n");
    }
    function pageBind(root, mod) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "freq" && FREQ[v]) settings.freq = v;
            else if (key === "middle") settings.middle = !!v;
            else if (key === "wait" && WAITS.indexOf(Number(v)) >= 0) settings.waitDays = Number(v);
            saveSettings();
        });
    }
    function onAct(act) {
        if (act === "freq") { var k = ["rare", "normal", "common"]; settings.freq = k[(k.indexOf(settings.freq) + 1) % 3]; }
        if (act === "middle") settings.middle = !settings.middle;
        if (act === "wait") settings.waitDays = WAITS[(WAITS.indexOf(settings.waitDays) + 1) % WAITS.length];
        saveSettings();
        return true;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "From level 9, a male zil hunting party ambushes you in Mhen’ga’s deep jungle, with whistle reinforcements and poison and musk that hit your whole party. Off = the party never shows up.",
            supportsToggle: true,
            defaultEnabled: true,
            getHtml: pageHtml,
            onBind: pageBind,
            onAct: onAct
        });
        return true;
    }

    window.tnZilHunt = {
        version: "3.5",
        push: function (list, where) { P(function () { push(list, where); }); },
        _test: { encounter: encounter, startFight: startFight, makeZil: makeZil, ai: ai, gourd: gourd, musk: musk, whistle: whistle, victory: victory,
            fuckLeader: fuckLeader, rideLeader: rideLeader, honeyLine: honeyLine, loss: loss, eligible: eligible, settings: settings, state: function () { return st; },
            pageHtml: pageHtml, onAct: onAct, register: register }
    };

    var tries = 0;
    function boot() { if (!register() && tries++ < 120) setTimeout(boot, 500); }
    boot();
    dbg("loaded");
})();
