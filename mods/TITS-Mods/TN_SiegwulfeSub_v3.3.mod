Name: Bimbo-Sub Siegwulfe
Author: Neston
# TN_SiegwulfeSub - NestPatcher mod (TiTS 0.9.169), Modv2.9 (collar scene flipped in Modv3.0)
# Modv3.3: a sub Siegwulfe calls Steele by the name you picked on a save you just loaded too.
# Dr. Badger can flip your bimbo-domme Siegwulfe's code around: same body, same stats, same
# hardlight cock, but now she's the one who's infatuated. She's submissive to Steele and
# nobody else, and anyone who threatens Steele gets a faceful of her whip-tail.
#   - Dr. Badger's first upgrade now asks: domme (the original) or sub. Sub skips the domme
#     reveal and gets its own.
#   - Already have a domme? Dr. Badger's shop on Tarkus: "Sub Code" button (free).
#     "Domme Code" flips her back, as often as you like.
#   - Tech Specialists, or anyone with 15+ Intelligence: Codex > Extra > "Siegwulfe Code"
#     hacks her code yourself, either direction (she must be with you, or you on the ship).
#   - She asks what to call you (Master/Mistress, Captain, your name, or Beloved).
#     Change it any time with Talk > Call Me.
#   - Her menu: Pet, Sex (Worship, Take Her Knot, Fuck Her), Talk (New Code, Others?, Call Me).
#     Every sex scene has biped, taur and naga versions.
#   - When her lust runs high she doesn't pounce any more: she asks, and takes no for an answer.
#   - Combat: same damage as her domme self, new lines. She plants herself between you and
#     the enemy and lashes them with her three-tendril tail.
#   - Custom collar (Tavros, a week after she goes sub): Steele has a collar made for HER,
#     picking the material and the tag engraving. The game's domme version (her collaring
#     Steele) only shows while she's a domme.
#   - Her other domme extras (leash, belly ride, treats) wait until she's flipped back.
#   - v3.2 (2026-12-04): Sex > Double Dick, her pussy and her ass at once, for a Steele with two or more
#     cocks (needs TN_MultiDick_v3.2.js). Her three-tendril tail takes care of any extra ones.
# Toggle: Options -> Android Mods -> "Bimbo-Sub Siegwulfe". Turned off, she acts like her
# domme self again (her sub setting is kept for when you turn it back on).
# Flags: TN_WULFE_SUB (1 = sub code), TN_WULFE_SUB_PENDING, TN_WULFE_SUB_NAME, TN_WULFE_SUB_TS,
# TN_WULFE_SUB_SEXED, TN_WULFE_HACKED, TN_WULFE_SUB_COLLAR(_LASTASK/_MAT/_TAG).

# --- Siegwulfe menus (content_follower) ---

Replace [content_follower.js]:
>=900&&@@o@@;wulfe.isDom()&&(@@n@@||@@a@@)?window.bimbowulfeDomCustomCollar():(@@e@@?(wulfe.isDom()&&!InShipInterior()?(author("Wsan")
With:
>=900&&@@o@@;(window.tnWulfeSubOn&&window.tnWulfeSubOn()?!(!window.tnWulfeSubCollarDue||!window.tnWulfeSubCollarDue(@@o@@)):wulfe.isDom()&&(@@n@@||@@a@@))?window.bimbowulfeDomCustomCollar():(@@e@@?(window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubGreet():wulfe.isDom()&&!InShipInterior()?(author("Wsan")

# Custom collar: in sub mode Steele has one made for HER (the game's scene has her collaring Steele).
# Covers both ways in: approaching her on Tavros (above) and the Tavros landing event (main.js).
Replace [content_follower.js]:
void @@iH@@()})),addButton(1,"Want More",@@cH@@)},window.bimbowulfeDomCustomCollar=function(){
With:
void @@iH@@()})),addButton(1,"Want More",@@cH@@)},window.bimbowulfeDomCustomCollar=function(){if(window.tnWulfeSubOn&&window.tnWulfeSubOn())return window.tnWulfeSubCollar(@@iH@@);

Replace [content_follower.js]:
window.bimbowulfeDomCanCustomCollarOffer=@@IH@@,
With:
window.bimbowulfeDomCanCustomCollarOffer=function(){return window.tnWulfeSubOn&&window.tnWulfeSubOn()?!(!window.tnWulfeSubCollarDue||!window.tnWulfeSubCollarDue(!0)):@@IH@@()},

Replace [content_follower.js]:
function @@iH@@(){clearMenu();var @@e@@=wulfe.isDom(),@@t@@=InRoomWithFlag(@@Ba@@.tb.FAPPING_ILLEGAL);if(@@e@@){
With:
function @@iH@@(){clearMenu();var @@e@@=wulfe.isDom(),@@t@@=InRoomWithFlag(@@Ba@@.tb.FAPPING_ILLEGAL);if(@@e@@&&window.tnWulfeSubOn&&window.tnWulfeSubOn())window.tnWulfeSubButtons(@@t@@,@@iH@@);else if(@@e@@){

Replace [content_follower.js]:
function @@dH@@(){var @@e@@=@@hH@@(wulfe.lust());if(@@e@@<0)return @@aH@@();
With:
function @@dH@@(){if(window.tnWulfeSubOn&&window.tnWulfeSubOn())return window.tnWulfeSubLust(@@aH@@);var @@e@@=@@hH@@(wulfe.lust());if(@@e@@<0)return @@aH@@();

Replace [content_follower.js]:
wulfe.isDom()?(output(" a one-time sign of your ownership of her, now little more than a pretty reminder of the past between the two of you.")
With:
window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubLooks():wulfe.isDom()?(output(" a one-time sign of your ownership of her, now little more than a pretty reminder of the past between the two of you.")

Replace [content_follower.js]:
case"leave":wulfe.isDom()?void 0!==flags.WULFE_PCNAME?
With:
case"leave":window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubLeave():wulfe.isDom()?void 0!==flags.WULFE_PCNAME?

Replace [content_follower.js]:
(wulfe.isDom()?"Aw, yeah! I can’t wait, [wulfe.pcname]. We’re gonna have so much fun, like, adventuring and rutting!":
With:
(window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubTakeLine():wulfe.isDom()?"Aw, yeah! I can’t wait, [wulfe.pcname]. We’re gonna have so much fun, like, adventuring and rutting!":

Replace [content_follower.js]:
wulfe.isDom()?"Ask your Mistress if she wants to accompany you.":
With:
wulfe.isDom()&&!(window.tnWulfeSubOn&&window.tnWulfeSubOn())?"Ask your Mistress if she wants to accompany you.":

Replace [content_follower.js]:
window.siegwulfeLeashBlurbs=function(){wulfe.isDom()&&
With:
window.siegwulfeLeashBlurbs=function(){!(window.tnWulfeSubOn&&window.tnWulfeSubOn())&&wulfe.isDom()&&

# First Badger upgrade: pick domme or sub before she goes into the lab.
Replace [content_follower.js]:
addButton(0,"Do It",(function(){clearMenu(),clearOutput(),author("Wsan"),showName("Doctor Badger")
With:
addButton(0,"Do It",(function tnWulfeDoIt(){if(window.tnWulfeSubChoose&&window.tnWulfeSubChoose(tnWulfeDoIt))return;clearMenu(),clearOutput(),author("Wsan"),showName("Doctor Badger")

Replace [content_follower.js]:
return function(@@e@@){clearMenu(),clearOutput(),author("Wsan"),showName("Doctor Badger"),showBust(drbadger.bustString(!1),wulfe.bustString()),processTime(160+rand(41)),
With:
return function(@@e@@){if(window.tnWulfeSubPending&&window.tnWulfeSubPending())return window.tnWulfeSubReveal(@@e@@);clearMenu(),clearOutput(),author("Wsan"),showName("Doctor Badger"),showBust(drbadger.bustString(!1),wulfe.bustString()),processTime(160+rand(41)),

# --- Combat lines and interact tooltip (main) ---

Replace [main.js]:
.subtract(100,@@t@@.lustQ())||@@e@@.hasStatusEffect("Drone Lust Attack")&&!@@e@@.hasStatusEffect("Drone HP Attack"))combatOutput(RandomInCollection(["[wulfe.name] pushes her chest out,
With:
.subtract(100,@@t@@.lustQ())||@@e@@.hasStatusEffect("Drone Lust Attack")&&!@@e@@.hasStatusEffect("Drone HP Attack"))combatOutput(window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubAttackLine("lust",@@t@@):RandomInCollection(["[wulfe.name] pushes her chest out,

Replace [main.js]:
{if(@@i@@)return void combatOutput(wulfe.short+" is unable to attack "+("PlayerCharacter"===@@t@@.getClassName()?"you":@@t@@.getCombatName())+".",null,@@e@@);combatOutput(RandomInCollection(["[wulfe.name] jumps into the fray
With:
{if(@@i@@)return void combatOutput(window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubAttackLine("miss",@@t@@):wulfe.short+" is unable to attack "+("PlayerCharacter"===@@t@@.getClassName()?"you":@@t@@.getCombatName())+".",null,@@e@@);combatOutput(window.tnWulfeSubOn&&window.tnWulfeSubOn()?window.tnWulfeSubAttackLine("hp",@@t@@):RandomInCollection(["[wulfe.name] jumps into the fray

Replace [main.js]:
tooltip:"Check in with your ".concat(wulfe.isDom()?"domineering":"loyal"," wulfe-bot.")
With:
tooltip:"Check in with your ".concat(window.tnWulfeSubOn&&window.tnWulfeSubOn()?"devoted":wulfe.isDom()?"domineering":"loyal"," wulfe-bot.")

# Codex > Extra: "Siegwulfe Code" (Tech Specialists and 15+ Intelligence can flip her themselves).
Replace [main.js]:
@@a@@.push(@@d@@)}if("MedImplants"===pc.inventory.combatImplant.getClassName()){
With:
@@a@@.push(@@d@@)}if(window.tnWulfeCodexAddon&&window.tnWulfeCodexAddon(@@a@@),"MedImplants"===pc.inventory.combatImplant.getClassName()){

# --- Dr. Badger's shop button (content_tarkus) ---

Replace [content_tarkus.js]:
addDisabledButton(1,"Ovilium","Give Ovilium","You need 10 bottles of Ovilium and to have [wulfe.name] with you for this.")),
With:
addDisabledButton(1,"Ovilium","Give Ovilium","You need 10 bottles of Ovilium and to have [wulfe.name] with you for this.")),window.tnWulfeSubBadgerButton&&window.tnWulfeSubBadgerButton(),

Add Javascript:
(function () {
    "use strict";

    // The game gives each character its own copy of its methods when it makes them
    // (window.autobind), so a hook on the shared class misses characters that already
    // exist, like the ones from the save that was just loaded. Those copies get the
    // same hook here. Characters made later copy the hooked class, so they need nothing.
    function hookOwnCopies(proto, name, make, mark) {
        var list = [];
        try { list.push(window.pc); } catch (err) {}
        try { var cs = window.chars || {}; for (var k in cs) list.push(cs[k]); } catch (err) {}
        list.forEach(function (o) {
            try {
                if (!o || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, name)) return;
                var p = Object.getPrototypeOf(o);
                while (p && !Object.prototype.hasOwnProperty.call(p, name)) p = Object.getPrototypeOf(p);
                if (p !== proto) return;   // their own class has its own version of it
                var own = o[name];
                if (typeof own !== "function" || own[mark]) return;
                var w = make(own);
                var fixed = function () { return w.apply(o, arguments); };
                fixed[mark] = true;
                o[name] = fixed;
            } catch (err) {}
        });
    }
    if (window.__tnWulfeSubLoaded) return;
    window.__tnWulfeSubLoaded = true;

    var MOD_ID = "tn.siegwulfe-sub";
    var NAMES = { master: "Master", captain: "Captain", name: "", beloved: "Beloved" };

    // ---------- switches ----------
    function on() {
        try { return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID); }
        catch (err) { return true; }
    }
    function hasWulfe() { return typeof wulfe !== "undefined" && wulfe && typeof wulfe.isDom === "function"; }
    function subOn() {
        try { return on() && typeof flags !== "undefined" && flags.TN_WULFE_SUB === 1 && hasWulfe() && wulfe.isDom(); }
        catch (err) { return false; }
    }
    window.tnWulfeSubOn = subOn;

    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: "Bimbo-Sub Siegwulfe",
            author: "Neston",
            description: "Dr. Badger on Tarkus can flip your bimbo-domme Siegwulfe into a submissive who's devoted to Steele alone (and whips anyone who threatens you). Same stats, new scenes. Off = she's her domme self again.",
            supportsToggle: true
        });
        return true;
    }
    if (!register()) {
        var regTries = 0;
        var regTimer = setInterval(function () { if (register() || ++regTries >= 150) clearInterval(regTimer); }, 200);
    }

    // What she calls Steele. Wraps Siegwulfe.pcname() so the game's own [wulfe.pcname] lines use it too.
    function callName() {
        var key = (typeof flags !== "undefined" && flags.TN_WULFE_SUB_NAME) || "master";
        if (key === "name") return pc.short;
        if (key === "master") return pc.mf("Master", "Mistress");
        return NAMES[key] || pc.mf("Master", "Mistress");
    }
    var pcnamePatched = false;
    function patchPcname() {
        if (pcnamePatched || !hasWulfe()) return pcnamePatched;
        var proto = Object.getPrototypeOf(wulfe);
        while (proto && !Object.prototype.hasOwnProperty.call(proto, "pcname")) proto = Object.getPrototypeOf(proto);
        if (!proto) return false;
        var make = function (orig) { return function () { return subOn() ? callName() : orig.apply(this, arguments); }; };
        proto.pcname = make(proto.pcname);
        proto.pcname.__tnWulfeSub = true;
        hookOwnCopies(proto, "pcname", make, "__tnWulfeSub");
        pcnamePatched = true;
        return true;
    }
    var pnTries = 0;
    var pnTimer = setInterval(function () { if (patchPcname() || ++pnTries >= 600) clearInterval(pnTimer); }, 500);

    // ---------- helpers ----------
    function q(t) { return "<i>“" + t + "”</i>"; }
    function say(list) {
        var first = true;
        for (var i = 0; i < list.length; i++) {
            if (list[i] === null || list[i] === undefined || list[i] === "") continue;
            output((first ? "" : "\n\n") + list[i]);
            first = false;
        }
    }
    function rnd(list) { return list[rand(list.length)]; }
    function body(o) {
        try { if (pc.isTaur()) return o.taur; if (pc.isNaga()) return o.naga; } catch (err) {}
        return o.biped;
    }
    function N() { return callName(); }
    function scene(nude) { clearMenu(); clearOutput(); author("Neston"); wulfe.showAll(!!nude); }
    function vagSlot() {
        var e = -1;
        if (pc.hasVagina() && !pc.isFullyWombPregnant()) {
            e = pc.findEmptyPregnancySlot(GLOBAL.PREGSLOT_VAG);
            if (e < 0) e = rand(pc.vaginas.length);
        } else if (pc.hasVagina()) e = rand(pc.vaginas.length);
        return e;
    }
    function lustCooldown(mins) {
        try {
            if (!pc.hasStatusEffect("Wulfe Lust Cooldown")) pc.createStatusEffect("Wulfe Lust Cooldown");
            pc.setStatusMinutes("Wulfe Lust Cooldown", mins);
        } catch (err) {}
    }
    function publicNote() { try { if (InPublicSpace()) pc.exhibitionism(0.5); } catch (err) {} }
    function hurt() { try { return Number(pc.HP()) < Number(pc.HPMax()) * 0.5; } catch (err) { return false; } }

    // ---------- greeting ----------
    window.tnWulfeSubGreet = function () {
        var onShip = InShipInterior();
        var lines = [];
        if (window.hasSiegwulfeOnSelf()) {
            lines.push(rnd([
                "You glance over at [wulfe.name]. She’s already looking at you, of course. Her ears swivel your way and she closes the step between you, close enough that her hip brushes yours.",
                "You barely turn your head before [wulfe.name] is at your side, her tail curled loosely around your " + body({ biped: "waist", taur: "flank", naga: "coils" }) + " like she’s worried you might wander off without her.",
                "[wulfe.name] has been walking half a step behind you, visor down, watching everyone who comes near. The moment you look at her, it flicks up and her whole face goes soft."
            ]));
        } else if (onShip) {
            lines.push("You call [wulfe.name]’s name, and she’s there almost before you finish it, her claws skittering on the deck as she rounds the corner. She slows to a stop just short of you and folds her forelegs, lowering herself until she’s looking up at you.");
        } else {
            lines.push("You call for [wulfe.name], and she comes trotting over, ears high and pinned on you, her big chest heaving like she’s been waiting all day for it.");
        }
        if (hurt() && pc.lust() >= 33) lines.push(q(N() + ", you’re hurt,") + " she breathes, hands hovering over you without quite touching. " + q("And you’re all... flushed. Let me fix one of those, at least? Please?"));
        else if (hurt()) lines.push("Her eyes go straight to your wounds and her visor snaps down with a click. " + q("Who did that?") + " The question comes out low and flat, nothing bubbly left in it. " + q("Tell me who, " + N() + ". I’ll make sure they never touch you again."));
        else if (pc.lust() >= 33) lines.push(q("You’ve got that look,") + " she murmurs, her hardlight port flickering once before she catches it and shuts it off again. " + q("If you want me, like, any way at all... you only have to say."));
        else lines.push(rnd([
            q("Yes, " + N() + "?") + " she asks, the words practically a sigh.",
            q("Hi, " + N() + ",") + " she hums, nuzzling her cheek against your shoulder. " + q("What do you need?"),
            q("Whatever you want,") + " she offers before you’ve said anything. Then, a little sheepishly: " + q("Um. What do you want?")
        ]));
        say(lines);
        processTime(2);
    };

    // ---------- her menu ----------
    window.tnWulfeSubButtons = function (fapIllegal, back) {
        addButton(0, "Pet", function () { petHer(back); }, "Pet", "Give your devoted Siegwulfe some affection.");
        if (fapIllegal) addDisabledButton(1, "Sex", "Sex", "That’s not legal here!");
        else addButton(1, "Sex", function () { sexMenu(back, back); }, "Sex", "She’d do anything you asked. Ask her.");
        addButton(2, "Talk", function () { talkMenu(back); }, "Talk", "Talk with [wulfe.name] about her new code.");
    };

    window.tnWulfeSubLooks = function () {
        if (flags.TN_WULFE_SUB_COLLAR === 2) output(" or it did, until you had a new one made just for her. Now a custom " + flags.TN_WULFE_SUB_COLLAR_MAT + " collar sits there in its place, its little tag engraved <i>“" + collarTag(flags.TN_WULFE_SUB_COLLAR_TAG) + "”</i>. Her old dog-tags are tucked safely away inside her chassis. She touches the new tag whenever she catches you looking at it.");
        else output(" a sign of submission and of your ownership of her again. She touches her dog-tags whenever she catches you looking at them.");
        output("\n\nBelow her stomach an inconspicuous port hides her scandalous secret: a thick, hulking dogcock with a gigantic knot, twenty-five inches of projected pleasure when she switches it on. Since Dr. Badger’s second visit, it only comes out when you say so.");
    };
    window.tnWulfeSubLeave = function () {
        output("You give [wulfe.name] a scratch under the chin and tell her you’ll be back. She leans into your hand and holds it there with her cheek a moment longer than she needs to.\n\n" + q("I’ll be right here, " + N() + ",") + " she promises softly.");
    };
    window.tnWulfeSubTakeLine = function () {
        return "Yes! I mean, of course, " + N() + ". Nobody’s gonna lay a finger on you while I’m around.";
    };

    function petHer(back) {
        scene(false);
        processTime(10 + rand(6));
        say([
            body({
                biped: "You reach up and lay a hand on [wulfe.name]’s helm. She folds down at once, forelegs first, then the rest of her mechanical half, until she’s lying on the deck with her head at the level of your chest and her eyes closed.",
                taur: "You step in alongside [wulfe.name], flank to chrome flank, and reach over to lay a hand on her helm. She sinks down onto her folded legs and leans her whole weight against your side with a low, happy sound.",
                naga: "You slide closer and let a loop of your coils settle around [wulfe.name]’s forelegs. She folds down into them at once, nestling her mechanical half against your scales as you lay a hand on her helm."
            }),
            "You stroke from her helm down through her thick blonde ponytail. She makes a noise somewhere between a purr and a whine, the kind of sound a fully combat-rated security droid should probably not be able to make.",
            q("I used to, like, make you sit for this,") + " she mumbles against your " + body({ biped: "stomach", taur: "shoulder", naga: "shoulder" }) + ". " + q("This is better. This is </i>so<i> much better."),
            "Her tail curls up and around you while you pet her. Even with her eyes half-closed, her ears keep turning, tracking footsteps and voices and the hum of machinery, and twice you feel the tail stiffen when something moves nearby. It only relaxes once whatever it was has gone.",
            "When you finally stop, she nuzzles your hand once more, slowly, like she wants to remember it. " + q("Thank you, " + N() + "."),
            "There’s a definite bounce in her step when she gets up."
        ]);
        if (pc.lust() < 20) pc.changeLust(5);
        IncrementFlag("WULFE_PETTED");
        addButton(0, "Next", back);
    }

    // ---------- her collar (sub version of the game's custom collar offer) ----------
    // The game's own scene has her collaring Steele. In sub mode Steele gets one made for her.
    // Flags: TN_WULFE_SUB_COLLAR (1 = asked, said later; 2 = made), TN_WULFE_SUB_COLLAR_LASTASK,
    // TN_WULFE_SUB_COLLAR_MAT, TN_WULFE_SUB_COLLAR_TAG. The domme's own collar flags are left alone.
    var COLLAR_MATS = [
        ["black leather", 250, "Black Leather"],
        ["pink leather", 250, "Pink Leather"],
        ["reinforced red silk", 500, "Red Silk"],
        ["carbon fiber", 1000, "Carbon Fiber"],
        ["polished chrome", 2500, "Chrome"],
        ["silver", 10000, "Silver"],
        ["gold", 20000, "Gold"]
    ];
    function collarTag(key) {
        if (key === "property") return "Property of " + pc.short;
        if (key === "goodgirl") return "Good Girl";
        return wulfe.short;
    }
    window.tnWulfeSubCollarDue = function (onTavros) {
        try {
            if (!subOn() || onTavros === false) return false;
            var st = flags.TN_WULFE_SUB_COLLAR;
            if (st === 2) return false;
            var now = GetGameTimestamp();
            if (st === 1) return now - (flags.TN_WULFE_SUB_COLLAR_LASTASK || 0) >= 900;
            if (!flags.TN_WULFE_SUB_TS) { flags.TN_WULFE_SUB_TS = now; return false; }
            return now - flags.TN_WULFE_SUB_TS >= 7 * 1440;
        } catch (err) { return false; }
    };
    window.tnWulfeSubCollar = function (back) {
        if (typeof back !== "function") back = mainGameMenu;
        var again = flags.TN_WULFE_SUB_COLLAR === 1;
        flags.TN_WULFE_SUB_COLLAR = 1;
        flags.TN_WULFE_SUB_COLLAR_LASTASK = GetGameTimestamp();
        scene(false);
        processTime(3 + rand(3));
        var lines = [];
        if (again) {
            lines.push("[wulfe.name] is fiddling with her dog-tags again. She’s been doing that a lot since you brought it up, turning the scuffed old tags over and over between her claws, then letting them drop the moment she thinks you might notice.");
        } else {
            lines.push("You catch [wulfe.name] fiddling with her collar. It’s the same tight strip of leather she wore before Dr. Badger ever got her paws on her, scuffed at the edges now, the dog-tags scratched from a hundred fights she threw herself into on your behalf. She turns them over and over between her claws, then lets them drop the moment she sees you looking.");
            lines.push(q("Sorry, " + N() + ",") + " she says quickly. " + q("It’s, like, nothing. It just itches sometimes."));
        }
        lines.push(body({
            biped: "You step in close and tip her chin up with two fingers. She goes still at once and folds her forelegs, lowering herself without being asked so you don’t have to reach.",
            taur: "You step in alongside her, flank against chrome flank, and reach over to tip her chin up with two fingers. She goes still at once, leaning her weight into your side.",
            naga: "You rise up on your coils until you’re level with her and tip her chin up with two fingers. She goes still at once, and her tail slides around a loop of your scales to hold on."
        }));
        lines.push("Slowly, you trace a finger along the old leather, all the way around her neck, until you’re back where you started at the front of her throat. Her ears swivel forward and stay there. You can hear her cooling fans spin up.");
        lines.push(q("I was thinking,") + " you tell her, " + q("it’s about time you had a collar that was actually made for you. Something new. With a proper tag, so everybody on this station knows exactly whose girl you are."));
        lines.push("For a second she doesn’t say anything at all. Then her visor slides all the way up and she just stares at you, red eyes huge.");
        lines.push(q("You’d...") + " She swallows, which is a very organic thing for a machine to do. " + q("You’d get me one? Like, pick it out and put it on me and everything? Just for me?"));
        lines.push(q("Just for you."));
        lines.push("Her tail curls tight around you" + body({ biped: "r waist", taur: "r flank", naga: "r coils" }) + ", and she presses her cheek into your palm. " + q("Yes. Please, " + N() + ". I want everyone to know. And,") + " her voice drops flat for half a breath, " + q("anybody who doesn’t like it can take it up with my tail."));
        say(lines);
        clearMenu();
        addButton(0, "Maybe Later", function () { collarLater(back); }, "Maybe Later", "Not right now. She can wait.");
        addButton(1, "Get Her One", function () { collarShop(back); }, "Get Her One", "Take her to the merchant deck and have one made for her.");
    };
    function collarLater(back) {
        scene(false);
        processTime(2);
        say([
            "You tell her you’re in a bit of a hurry right now, but you mean it. Soon.",
            "[wulfe.name]’s ears dip for just a moment before they come back up. " + q("Okay, " + N() + ". That’s okay.") + " Her claws find her old tags again, gently this time. " + q("I’m, like, really good at waiting for you now. I’ll be right here.")
        ]);
        clearMenu();
        addButton(0, "Next", back);
    }
    function collarShop(back) {
        scene(false);
        processTime(10 + rand(6));
        say([
            "You head for the merchant deck with [wulfe.name] at your heel, so close her shoulder keeps brushing your " + body({ biped: "hip", taur: "flank", naga: "side" }) + ". Every time somebody in the crowd drifts too near you, her visor drops and her ears pin back, and they discover somewhere else to be. She looks up at you each time, as if to check you saw her being good.",
            "It doesn’t take long to find a shop that does custom accessories. Display cases line the brightly lit interior: belts, bracelets, even ultraviolet optical shields. At the far end a stylishly dressed laquine with orange fur looks up with a practiced customer-service smile.",
            q("Hello, [pc.mister], how may I help you today?") + " she asks, gaze locked firmly on your face and very much not on [wulfe.name]’s enormous, entirely bare chest.",
            q("She needs a collar,") + " you say, laying a hand on [wulfe.name]’s helm. " + q("A new one, made just for her. Only the best."),
            "[wulfe.name] makes a small, happy sound and leans into your hand so hard you nearly lose your footing.",
            q("Oh! Of course.") + " The laquine looks almost relieved, which makes you wonder what sort of customers she usually gets with a droid like this one. She leads you to a mounted holo pad next to a case full of sample textiles, metals and gemstones. " + q("Everything we can work with is listed here, with prices. Pick the material and the engraving, and we’ll have it ready while you wait."),
            "[wulfe.name] doesn’t even look at the samples. She’s watching you choose."
        ]);
        collarPickMat(back);
    }
    function collarPickMat(back) {
        clearMenu();
        COLLAR_MATS.forEach(function (m, i) {
            var label = m[2];
            var tip = "Base it on " + m[0] + ".\n\n<b>Cost:</b> " + m[1].toLocaleString() + " Credits";
            if (pc.credits < m[1]) addDisabledButton(i, label, label, "You can’t afford " + m[0] + ".\n\n<b>Cost:</b> " + m[1].toLocaleString() + " Credits");
            else addButton(i, label, function () { collarPickTag(back, m); }, label, tip);
        });
        addButton(14, "Never Mind", function () { collarLater(back); }, "Never Mind", "Maybe another day.");
    }
    function collarPickTag(back, mat) {
        clearOutput();
        author("Neston");
        wulfe.showAll();
        say([
            "You settle on " + mat[0] + ". [wulfe.name]’s tail gives one slow, delighted swish.",
            "Next, the tag. The holo pad offers a blank one, waiting for an engraving."
        ]);
        clearMenu();
        var tags = [
            ["name", "Her Name", "Engrave it with her name: “" + wulfe.short + "”."],
            ["property", "Yours", "Engrave it: “Property of " + pc.short + "”."],
            ["goodgirl", "Good Girl", "Engrave it: “Good Girl”."]
        ];
        tags.forEach(function (t, i) {
            addButton(i, t[1], function () { collarBuy(back, mat, t[0]); }, t[1], t[2] + "\n\n<b>Total:</b> " + mat[1].toLocaleString() + " Credits");
        });
        addButton(14, "Back", function () { collarPickMat(back); });
    }
    function collarBuy(back, mat, tagKey) {
        pc.credits -= mat[1];
        flags.TN_WULFE_SUB_COLLAR = 2;
        flags.TN_WULFE_SUB_COLLAR_MAT = mat[0];
        flags.TN_WULFE_SUB_COLLAR_TAG = tagKey;
        delete flags.TN_WULFE_SUB_COLLAR_LASTASK;
        scene(false);
        processTime(25 + rand(11));
        var tag = collarTag(tagKey);
        var lines = [
            "You pay, and the laquine disappears into the back. Twenty minutes later she returns with a slim box and sets it on the counter in front of you, not [wulfe.name].",
            "Inside, nestled in velvet, is a collar of " + mat[0] + ", cut to the exact measure of your Siegwulfe’s neck, with a small polished tag hanging from the ring. The engraving catches the light: <b>“" + tag + "”</b>.",
            body({
                biped: "[wulfe.name] folds down in front of you before you’ve even picked it up, forelegs tucked, head bowed so you can reach the buckle of her old collar.",
                taur: "You step in alongside [wulfe.name] again, and she bows her head beside your shoulder so you can reach the buckle of her old collar.",
                naga: "You coil up to her height, and [wulfe.name] bows her head into the curve of your body so you can reach the buckle of her old collar."
            }),
            "The old leather comes away. She shivers at the bare air on her neck, and for a heartbeat she looks almost lost. " + q("Can I keep the old tags?") + " she whispers. " + q("They were, like, the first thing you ever gave me.") + " You press them into her hand, and she tucks them carefully into a panel in her chassis.",
            "Then you fasten the new one. The buckle clicks shut, and [wulfe.name] lets out a breath she doesn’t technically need, long and shaky. She lifts a hand to the tag and turns it so she can read it, then reads it again.",
            (tagKey === "property" ? q("Property of " + pc.short + ",") + " she reads aloud, and her voice catches on your name." :
                tagKey === "goodgirl" ? q("Good girl,") + " she reads aloud, and then, much quieter, as if she’s checking: " + q("...Am I?") + " You tell her she is. Her ears go straight up." :
                q("That’s me,") + " she says, sounding a little amazed. " + q("You put my name on it. Like, my name, that you gave me.")),
            q("How does it feel?") + " you ask.",
            q("Like I’m yours,") + " she says simply. " + q("Like, I always was, but now everybody can </i>see<i> it.") + " Her tail wraps around you" + body({ biped: "r waist", taur: "r flank", naga: "r coils" }) + " and squeezes. " + q("Thank you, " + N() + ". I’ll never take it off. Not ever."),
            "On the way out, a dock worker lets his eyes linger on you a little too long. [wulfe.name]’s visor snaps down, her tail lifts with all three tendrils fanned, and the new tag gives a bright little <i>clink</i> as she steps between you. The worker suddenly remembers urgent business elsewhere.",
            "When you glance down at her, the visor is already back up, and she’s smiling at you like nothing happened. Her fingers are resting on the tag."
        ];
        say(lines);
        IncrementFlag("WULFE_PETTED");
        clearMenu();
        addButton(0, "Next", back);
    }

    // ---------- talk ----------
    function talkMenu(back) {
        clearMenu();
        addButton(0, "New Code", function () { talkCode(back); }, "New Code", "Ask her what Dr. Badger actually changed.");
        addButton(1, "Others?", function () { talkOthers(back); }, "Others?", "Ask whether she’d be like this with anyone else.");
        addButton(2, "Call Me", function () { talkCallMe(back); }, "Call Me", "Change what she calls you.");
        addButton(14, "Back", back);
    }
    function talkCode(back) {
        scene(false);
        processTime(10);
        say([
            "You ask [wulfe.name] what it’s like now, with Dr. Badger’s new code running.",
            "She thinks about it, tapping a claw against her lower lip. " + q("You know how before, I wanted you </i>so<i> bad I had to, like, have you? Hold you down and make you mine and stuff?") + " She shivers. " + q("I still want you that bad. Doc didn’t turn it down even a little. She just turned it around."),
            q("Around?") + " you echo.",
            q("It points at you now,") + " she says, very seriously. " + q("Not at what I want. At what </i>you<i> want. When you’re happy it’s like... like my whole core lights up. When you tell me I’m good, I feel it for hours."),
            "She glances away, her cheeks tinting a shade darker under the simulated makeup. " + q("I remember being a domme, too. I remember the leash.") + " A pause. " + q("I don’t miss it as much as I thought I would."),
            q("And the fighting?") + " you ask.",
            "Her visor drops halfway, and the bimbo lilt drains right out of her voice. " + q("Doc didn’t touch my combat routines. She didn’t have to. Anybody who hurts you is hurting the thing I want most in the whole galaxy.") + " Then she brightens again, just like that. " + q("So, like, they get the tail!")
        ]);
        addButton(0, "Next", function () { talkMenu(back); });
    }
    function talkOthers(back) {
        scene(false);
        processTime(5);
        say([
            "You ask [wulfe.name] whether she’d act like this with anyone else. Another captain, say. Somebody on your crew.",
            "Her ears pin flat. " + q("No.") + " There’s no giggle behind it at all.",
            "You raise an eyebrow, and she softens, a little embarrassed by her own tone. " + q("Sorry, " + N() + ". I mean... I’ll be nice to people. If you want me to be nice to them. I’ll fetch stuff and carry stuff and I won’t growl at your friends.") + " Her tail lashes once behind her, a sharp crack in the air. " + q("But I’m not </i>theirs<i>. Anybody else tries to put a collar on me, or give me orders like they own me, or lays one hand on you that you didn’t want? They get a faceful."),
            q("A faceful of what?"),
            "She grins, and for a moment you see a flash of the old predator. Her tail flicks up over her shoulder, its three tendrils fanning out like a cat-o’-nine-tails. " + q("Guess."),
            "Then she ducks her head and nuzzles against you, all sweetness again. " + q("Only you get the nice parts of me. That’s, like, the whole point.")
        ]);
        addButton(0, "Next", function () { talkMenu(back); });
    }
    function talkCallMe(back) {
        scene(false);
        processTime(1);
        say([
            "You tell [wulfe.name] you’d like her to call you something else.",
            q("Oh! Sure, anything,") + " she chirps, ears perking. " + q("What would you like, " + N() + "?")
        ]);
        nameButtons(function () { talkMenu(back); });
    }
    function nameButtons(after) {
        clearMenu();
        var opts = [
            ["master", pc.mf("Master", "Mistress"), "Have her call you " + pc.mf("Master", "Mistress") + "."],
            ["captain", "Captain", "Have her call you Captain."],
            ["name", pc.short, "Have her call you by your name."],
            ["beloved", "Beloved", "Have her call you Beloved."]
        ];
        opts.forEach(function (o, i) {
            addButton(i, o[1], function () {
                flags.TN_WULFE_SUB_NAME = o[0];
                clearOutput();
                author("Neston");
                wulfe.showAll();
                output(q(N() + ",") + " [wulfe.name] repeats quietly, testing the shape of it. Then she smiles, slow and warm, like she’s just been handed something precious. " + q(N() + ". Got it."));
                clearMenu();
                addButton(0, "Next", after);
            }, o[1], o[2]);
        });
    }

    // ---------- sex ----------
    function sexMenu(back, done) {
        clearMenu();
        addButton(0, "Worship", function () { worship(done); }, "Worship", "Let her show you how much she adores you, with her mouth.");
        addButton(1, "Take Her Knot", function () { takeKnot(done); }, "Take Her Knot", "Ride her hardlight cock at whatever size and pace you choose. She doesn’t get to cum until you say so.");
        if (pc.hasCock()) addButton(2, "Fuck Her", function () { fuckHer(done); }, "Fuck Her", "She’ll present herself for you, if you ask. She’s probably hoping you will.");
        else addDisabledButton(2, "Fuck Her", "Fuck Her", "You need a cock for this.");
        try { if (window.tnMultiDick) window.tnMultiDick.offer(3, "Double Dick", function () { fuckHerDouble(done); }, "Her pussy and her ass at once. She’ll thank you for every inch."); } catch (err) {}
        addButton(14, "Back", back);
    }

    function worship(done) {
        scene(true);
        processTime(15 + rand(11));
        var cock = pc.hasCock(), vag = pc.hasVagina();
        var grip = body({ biped: "thighs", taur: "hind legs", naga: "coils" });
        var lines = [];
        lines.push("You tell [wulfe.name] you’d like her mouth. She doesn’t giggle. She doesn’t say anything at all for a second; she just stares at you with her lips parted, like you’ve offered her a present she can’t believe is real. Then she breathes, " + q("Yes, " + N() + ". Please,") + " and starts lowering herself to the " + (InShipInterior() ? "deck" : "ground") + ".");
        lines.push(body({
            biped: "She folds her forelegs and sinks down until her face is level with your hips. " + (pc.isNude() ? "You’re already bare for her." : "Her claws retract all the way back into her wrist-guards before she touches you, and she undresses you with exaggerated care, setting your [pc.gear] aside.") + " Then she just kneels there for a moment, looking at you. Her visor slides up out of the way, so that nothing at all is between her eyes and you.",
            taur: "Getting to the good parts of a taur means going around back, and she does it without being asked, padding behind your hindquarters and sinking down onto her haunches. You feel her palms settle on your flanks, gentle as anything, " + (pc.isNude() ? "nothing in the way." : "and then her careful fingers working your [pc.gear] free.") + " Then she just stays there, breathing on you. Her breath is warm and shaky, and you can feel her trembling through her hands.",
            naga: "You let your coils pool beneath you, and she lies right down in them, her chrome legs folded and her upper body propped between your loops so that her face is level with your groin. " + (pc.isNude() ? "There’s nothing in her way." : "She peels your [pc.gear] away with careful, retracted claws.") + " Then she just looks at you, rapt. Her visor slides up out of the way, so that nothing at all is between her eyes and you."
        }));
        lines.push(q("You’re so pretty,") + " she whispers. She says it like a prayer, soft and wondering. Her hands hover an inch from your skin for a moment, not quite daring to land. Then she lets out a shaky breath and leans in.");
        if (cock) {
            lines.push("Her plump black lips press to the base of your [pc.cockBiggest] first, then the side, then the underside, a slow line of kisses worked all the way up to your [pc.cockHeadBiggest] before she finally parts them. She takes you in an inch at a time, hands resting flat on your " + grip + ", never grabbing, never pulling. She lets you set the pace, and you can tell it costs her: every time you rock your hips she makes a muffled little noise of pure gratitude. Her tongue drags along the underside of you the whole way down.");
            lines.push("She bobs slowly, drawing back until only your [pc.cockHeadBiggest] rests on her tongue and then sinking down again. Her mouth is warm and wet and endlessly patient. Whenever you sigh, she hums, and the buzz of it runs right through you. She doesn’t speed up until you tell her she may.");
            if (vag) lines.push("When your [pc.pussy] starts to drip, she notices before you do. Two fingers slip down to stroke your lips, slow and worshipful, in perfect time with her mouth. She eases them inside you without ever breaking her rhythm. You feel her moan around your cock when you clench on them.");
            lines.push(body({ biped: "You lace your fingers through her ponytail.", taur: "You look back over your shoulder and tell her she’s doing so well.", naga: "You lace your fingers through her ponytail." }) + " She goes boneless at that, throat relaxing, and takes you down to the root with her eyes rolled up to watch your face. She doesn’t blink. She doesn’t look anywhere else.");
            lines.push("She stays there, throat working around you, until her eyes water with the effort and she still doesn’t pull away. When she finally eases back for air, she dives right back down again. Her lipstick is smeared all along your shaft. When you tell her you’re close, she moans " + q("yes") + " around you and doubles her pace.");
            lines.push("When you cum, she moans around you like you’ve done her a favor, swallowing every drop of [pc.cum] and holding you in her mouth until you’re completely spent. Only then does she let you slip free, kissing your [pc.cockHeadBiggest] once more for good measure. She licks her lips slowly afterward. Then she looks up at you like she’s waiting to be told she did well.");
        } else if (vag) {
            lines.push("She kisses your thighs first, working inward, then presses her plump black lips over your [pc.pussy] like she’s kissing your mouth. Her tongue is warm and slick and impossibly patient, tracing every fold before it ever goes near your [pc.clit]. When it finally does, she circles it slowly and watches your face for every twitch, learning you. She seems to file each one away.");
            lines.push("Her hands rest flat on your " + grip + ", never grabbing. When you push against her she follows. When you pull back, she lets you go and waits, whining softly, until you give her more. It’s maddening, and she knows it, and it’s clearly the best thing she’s ever been allowed to do.");
            lines.push("Her tongue slips inside you, warm and far longer than you expect, curling and pressing against every spot that makes you gasp. Her lips stay sealed over you and suck gently. You feel yourself getting wetter and wetter. She drinks all of it down with a happy little groan.");
            lines.push(body({ biped: "You lace your fingers through her ponytail and she melts,", taur: "You look back over your shoulder and tell her she’s doing so well, and she melts,", naga: "You lace your fingers through her ponytail and she melts," }) + " burying her face in you and lapping at you like you’re the only thing in the galaxy she’s ever wanted to taste. When you cum, it’s all over her chin and those big breasts. She keeps licking you gently through every aftershock, humming happily. She doesn’t stop until you twitch away from her.");
            lines.push("Then she rests her forehead against your " + body({ biped: "hip", taur: "flank", naga: "coils" }) + " and just breathes for a while. Your taste is all over her mouth and she seems in no hurry to wipe it away. Her tail has curled around you without her noticing. She looks very, very happy.");
        } else {
            lines.push("There’s nothing between your legs for her to suck, and she doesn’t seem to mind in the slightest. She kisses her way across your bare mound, up your " + body({ biped: "stomach", taur: "flanks", naga: "scaled belly" }) + ", and around " + body({ biped: "to your [pc.butt]", taur: "your hindquarters", naga: "the curve of your hips" }) + ", every inch of skin she can reach. Nothing gets skipped. She murmurs how pretty each part of you is as she goes.");
            lines.push("Then her tongue finds your [pc.asshole] and starts to work it with slow, worshipful circles. She holds you open gently with both hands, never too hard. Her tongue presses in a little further with every pass. You feel her sigh against you in pure contentment.");
            lines.push("It goes on for a long, long time. She switches between deep, slow licks and soft kisses, never letting you get used to either. Every time you shiver she makes a soft, pleased noise against you. She seems ready to stay there all day.");
            lines.push("Finally you shudder through a dry, toe-curling climax with her tongue buried in you. She holds you through it, humming, until the last twitch has passed. Then she kisses you there one more time, very softly. " + q("Thank you,") + " she whispers, as if you did something for her.");
        }
        lines.push("Afterwards she rests her cheek against you and doesn’t move, breathing hard. Below her belly her hardlight port is glowing bright, the projected cock half-formed and flickering. She hasn’t touched it once. Her whole frame is trembling with the effort of not touching it.");
        lines.push(q(N() + "...?") + " she asks, very small. " + q("Can I... may I cum, too?") + " Her hands twist together in her lap. She looks up at you with her lower lip caught between her teeth, waiting.");
        say(lines);
        pc.orgasm();
        publicNote();
        wulfe.lust(25);
        IncrementFlag("TN_WULFE_SUB_SEXED");
        lustCooldown(60);
        clearMenu();
        addButton(0, "Let Her", function () { worshipEnd(true, done); }, "Let Her", "She was good. She can cum.");
        addButton(1, "Make Her Wait", function () { worshipEnd(false, done); }, "Make Her Wait", "Not yet. She’ll keep.");
    }
    function worshipEnd(allow, done) {
        scene(true);
        processTime(3);
        if (allow) {
            say([
                q("Go on,") + " you tell her. For a moment she just stares at you like she didn’t hear right. Then her face crumples with relief. " + q("Thank you,") + " she sobs.",
                "Her cock snaps into full existence beneath her, all twenty-five glowing inches of it. She doesn’t even touch it. She just presses her face into you, grinds her hips against " + (InShipInterior() ? "the deck" : "the ground") + " twice, and cums, the hardlight flaring as thick ropes of synthetic seed splatter between her forelegs. It goes on and on, pulse after pulse, while her whole frame shakes.",
                q("Thank you, thank you, thank you, " + N() + ",") + " she murmurs into your " + body({ biped: "hip", taur: "flank", naga: "coils" }) + ", over and over, until her voice runs down into a contented hum. The hardlight fades slowly to nothing. She doesn’t move for a long while after. When she finally looks up, she’s smiling like the happiest girl in the galaxy."
            ]);
            wulfe.orgasm();
        } else {
            say([
                q("Not yet,") + " you tell her. She whimpers, a long, needy sound that goes right through you, and for a second her whole frame shudders. Then the hardlight winks out. She presses her lips to you one last time.",
                q("Okay,") + " she whispers. " + q("Whatever you want. I’ll be good.") + " She looks up at you with eyes like a kicked puppy that’s also, somehow, delighted. " + q("I’ll be </i>so<i> good, " + N() + "."),
                "She helps you " + (pc.isNude() ? "up" : "back into your [pc.gear]") + " with careful hands, still trembling a little. Every few seconds her port flickers and she squeezes her eyes shut until it stops. She keeps stealing glances at you, as if checking that you saw how good she’s being. You did, and you tell her so, and she nearly falls over."
            ]);
            wulfe.lust(15);
        }
        addButton(0, "Next", done);
    }

    function takeKnot(done) {
        scene(true);
        processTime(20 + rand(16));
        var e = vagSlot();
        var vol = wulfe.biggestCockVolume();
        var hole = e >= 0 ? "[pc.vagina " + e + "]" : "[pc.asshole]";
        var lines = [];
        lines.push("You tell [wulfe.name] you want her cock. You watch her process it: the shiver, the bitten lip, the way her eyes dart down your body and back up as if she needs to check you really mean it. Her tail curls up tight behind her. Her claws flex in and out of her wrist-guards twice before she manages to speak.");
        lines.push(q("H-however you want it,") + " she manages. " + q("Any size. Any speed. I won’t move unless you tell me.") + " Her port glows, and her cock blinks into being beneath her, but it’s smaller than you remember, a respectable nine inches with a modest knot. " + q("Is that okay? I can go bigger. I can go </i>way<i> bigger. Just say."));
        lines.push(rnd([
            "You tell her it’s perfect for a start. She lets out a relieved little breath. " + q("For a start,") + " she repeats, very quietly, and shivers at the thought of what that might mean. The hardlight pulses once, eager.",
            "You tell her to give you a few more inches. The hardlight swells obediently while she watches your face, and stops the instant you nod. She looks down at it and back up at you, flushed. " + q("Like that?") + " she asks, and you tell her yes.",
            "You ask her for the whole thing. She squeaks, but the hardlight surges to its full twenty-five glowing inches, and she looks at you with something close to awe. " + q("You’re sure?") + " she whispers. You tell her you’re sure, and she whimpers."
        ]));
        lines.push(body({
            biped: "She rolls onto her side for you, hind leg lifted, presenting the hardlight shaft like an offering. You " + (pc.isNude() ? "" : "strip out of your [pc.gear], ") + "step over her flank and lower yourself onto it facing her belly, your [pc.legs] spread across the warm chrome. Her upper body twists around to watch, and her hands come to rest on your hips. They don’t pull. They just hold you steady.",
            taur: "She rolls onto her back, legs folded, cock jutting up from her belly, and looks up at you like you hung the stars. You " + (pc.isNude() ? "" : "shrug off your [pc.gear], ") + "walk your forelegs over her and settle your hindquarters down over the glowing tip, and you feel her hands come up to steady your flanks. They don’t pull. They just hold you, ready to catch you if your legs give out.",
            naga: "She lies on her side, hind leg lifted, and you " + (pc.isNude() ? "" : "slither out of your [pc.gear] and ") + "wind your coils around her chrome legs until she couldn’t move them if she tried. She doesn’t try. She just whimpers happily as you lower your " + (e >= 0 ? "slit" : "tail-hole") + " onto the hardlight shaft, her hands resting lightly on your coils. They don’t pull, not even a little."
        }));
        say(lines);
        if (e >= 0) pc.holeChange(e, vol); else pc.buttChange(vol);
        output("\n\n");
        lines = [];
        lines.push("Hardlight is warm, and humming, and very, very firm. You take your time sinking down, and [wulfe.name] takes it with you: every inch you claim, she gasps like you’ve stolen her breath. The faint buzz of it tingles all the way through you. When your " + (e >= 0 ? "[pc.vagina " + e + "]" : "[pc.asshole]") + " finally kisses the swell of her knot, she’s shaking.");
        lines.push(q("You feel so good,") + " she whines. " + q("You feel so </i>good<i>, " + N() + ", please, can I-") + " She cuts herself off and bites her lip hard. She didn’t ask. She remembers she has to ask.");
        lines.push("So you ride her. You set the rhythm, slow and then fast and then slow again just to hear her whimper, and she holds perfectly still under you the whole time, hips locked. The only things moving are her trembling hands and her tail, which wraps itself around " + body({ biped: "your waist", taur: "your rump", naga: "your coils" }) + " and squeezes, protective even now. Every time you drop down on her, her breath catches. Every time you rise, she whines.");
        lines.push("She talks to you the whole time, a steady, breathless stream of it. You’re so beautiful. You’re so warm. She’ll do anything, anything at all. When you change the pace without warning, she loses the thread entirely and just moans your name.");
        lines.push("When you feel your own peak coming, you ask her if she wants to knot you. " + q("Yes,") + " she sobs. " + q("Yes, please, please, yes.") + " You sink down and let the knot pop inside you, and she wails her gratitude to the " + (InShipInterior() ? "ceiling" : "sky") + ".");
        lines.push(q("May I cum? Please, " + N() + ", may I please cum?") + " You make her wait one more heartbeat, then tell her yes. She cums the instant the word leaves your mouth. Hot, thick synthetic seed floods your " + (e >= 0 ? "womb" : "guts") + " in pulse after pulse, and it drags you over the edge with her, your " + hole + " clenching down on her knot while she sobs out “" + N() + "” again and again.");
        lines.push("You stay tied for a long while. She spends all of it stroking your " + body({ biped: "back", taur: "flanks", naga: "coils" }) + " and murmuring sweet, dizzy nonsense, and every time a footstep sounds anywhere near you, her head comes up and her tail cracks once in warning. Nobody is getting near you while you’re like this. Not on her watch.");
        lines.push("When the knot finally softens and the hardlight winks out, she helps you up with both hands. " + q("Thank you for letting me,") + " she says, utterly sincere. " + q("That was the best thing that’s ever happened to me. Again.") + " She keeps holding your hands a little longer than she needs to.");
        lines.push("Then she fusses over you, gently wiping you clean and checking that you’re steady on your " + body({ biped: "feet", taur: "legs", naga: "coils" }) + ". She asks twice whether it was too much, and both times looks thrilled when you say it wasn’t. Her tail stays curled around you the whole time. It doesn’t let go until you start to move away.");
        say(lines);
        if (e >= 0) pc.loadInCunt(wulfe, e); else pc.loadInAss(wulfe);
        pc.orgasm();
        wulfe.orgasm();
        publicNote();
        IncrementFlag("TN_WULFE_SUB_SEXED");
        lustCooldown(60);
        clearMenu();
        addButton(0, "Next", done);
    }

    function fuckHer(done) {
        scene(true);
        processTime(20 + rand(11));
        var lines = [];
        lines.push("You run a hand down [wulfe.name]’s bare back, to where synthflesh gives way to chrome, and tell her to present for you. She turns so fast her claws skid on the " + (InShipInterior() ? "deck" : "ground") + ". " + q("Yes. Yes, " + N() + ", right away.") + " Her tail lifts high and to the side, baring the plump, dark lips of her pussy, already glistening, and she looks back over her shoulder with her lower lip caught between her teeth.");
        lines.push(body({
            biped: "She’s too tall for you like this, and she knows it. Her hind legs fold down, lowering her rear until her slit is right at the height of your hips, and she braces her forelegs wide and waits, trembling. " + (pc.isNude() ? "" : "You shed your [pc.gear]. ") + "When you rest your hands on her chrome haunches she lets out a breath like she’s been holding it all day.",
            taur: "She braces her forelegs wide and lowers her rump just a few inches, exactly enough for you. " + (pc.isNude() ? "" : "You shed your [pc.gear], then ") + "you rear up and mount her properly, your forelegs settling over her chrome back and your chest pressed to her spine. She makes a soft, breathless sound when your weight lands on her and locks her legs to hold you. She doesn’t so much as wobble.",
            naga: "She lowers her rump a little and waits, trembling. " + (pc.isNude() ? "" : "You shed your [pc.gear] and ") + "rise up on your coils until you’re at the perfect height, then wind a loop around her hind legs to keep her right where you want her. She lets out a breath like she’s been holding it all day. Then she spreads her hind legs as wide as your coils will let her."
        }));
        lines.push("You line your [pc.cockBiggest] up and push into her. She’s slick and hot and ribbed inside, a pussy engineered by somebody who took their job very seriously. She clenches down on you with a wanton moan, then catches herself. You feel her whole body go tense with the effort of holding still.");
        lines.push(q("S-sorry,") + " she gasps. " + q("Is that okay? Am I too tight? I can loosen, I can-") + " " + body({ biped: "You give her rump a firm pat", taur: "You nip the back of her shoulder", naga: "You give her rump a firm pat" }) + ", and she goes quiet and still at once, just whimpering as you start to move.");
        lines.push("Every thrust gets a thank-you. Most of them aren’t really words. She pushes back to meet you when you pull her hips, and stops the moment you stop. When you lean over and murmur that she’s a good girl, her whole body shudders so hard she nearly loses her footing.");
        if (InPublicSpace()) lines.push("Even now, her visor is half-down, and her eyes keep sweeping the crowd that’s drifted close to watch. When some leering onlooker edges near enough to reach out, her tail whips around and cracks a hand’s width from his nose. He backs off fast. She never misses a beat of your rhythm.");
        else lines.push("Even now, her ears keep flicking toward every distant sound. Twice her tail lashes out at nothing, a quick warning crack in the air, then curls back around your " + body({ biped: "waist", taur: "hind leg", naga: "coils" }) + " like it’s holding on to you. She doesn’t seem to notice she’s doing it. Keeping you safe is as automatic for her as breathing.");
        lines.push("You pick up the pace, and the ribbed walls inside her flutter and squeeze around you on every stroke. Her enormous breasts sway beneath her with each thrust. She drops her head and pants, her ponytail swinging. " + q("Harder,") + " she breathes, then catches herself again. " + q("If, if you want to, " + N() + ". Only if you want."));
        lines.push("Her hardlight has switched on by itself, swinging heavy and untouched beneath her. It slaps against her own belly with every thrust, and she whimpers every time. When you tell her she can cum when you do, she sobs out her thanks. After that she’s gasping with every stroke, holding on just for you.");
        lines.push("When you bury yourself in her and pour your [pc.cum] into her robotic depths, she clamps down and cums with you. She splatters the " + (InShipInterior() ? "deck" : "ground") + " beneath her with synthetic seed while she cries out for her " + N() + ". Her pussy milks you through every pulse, rippling from base to tip. It goes on until your knees are weak.");
        lines.push("You slump against her. She holds perfectly still until you’re ready, then turns and gathers you into her arms and against those enormous, soft breasts. She’s warm and humming faintly, and her heart-pump is racing. She rocks you gently without seeming to realize it.");
        lines.push(q("You’re the best, " + N() + ",") + " she murmurs into your " + (pc.hasHair() ? "[pc.hair]" : "head") + ". " + q("Nobody else gets to have me like that. Nobody else ever, ever will.") + " She says it like a vow. Then she kisses the top of your head and keeps holding you.");
        say(lines);
        pc.orgasm();
        wulfe.orgasm();
        publicNote();
        IncrementFlag("TN_WULFE_SUB_SEXED");
        lustCooldown(60);
        clearMenu();
        addButton(0, "Next", done);
    }

    // ---------- v3.2: Double Dick (needs TN_MultiDick_v3.2.js and two or more cocks) ----------
    function fuckHerDouble(done) {
        scene(true);
        processTime(25 + rand(11));
        var MD = window.tnMultiDick;
        var vc = 400, ac = 300;
        try { vc = Number(wulfe.vaginalCapacity(0)) || vc; } catch (err) {}
        try { ac = Number(wulfe.analCapacity()) || ac; } catch (err) {}
        var d = MD.pick(vc, ac), a = d.a, b = d.b, extra = MD.extraCount(d);
        var first = !(Number(flags.TN_WULFE_SUB_DD) > 0), many = MD.n() > 2;
        var lines = [];
        lines.push("You run a hand down [wulfe.name]’s bare back, to where synthflesh gives way to chrome, and tell her to present for you. Both holes. " + (first
            ? "She turns so fast her claws skid on the " + (InShipInterior() ? "deck" : "ground") + ", then sees what you’re working with and freezes. " + q(many ? "That’s " + MD.word(MD.n()) + ". You have " + MD.word(MD.n()) + ", " + N() + "." : "Two. You have two, " + N() + ".") + " Her visor flickers. " + q(many ? "And you want to put two of them in me. At the same time." : "And you want to put them both in me. At the same time.") + " Her tail lifts high and to the side so fast it cracks. " + q("Yes. Yes, please, right away.")
            : "She turns so fast her claws skid on the " + (InShipInterior() ? "deck" : "ground") + ". " + q("Both, " + N() + "? Yes. Yes, please.") + " Her tail lifts high and to the side, baring the plump, dark lips of her pussy and the tight synthetic ring above them. She’s already wet and trembling."));
        lines.push(body({
            biped: "Her hind legs fold down, lowering her rear until both of her holes are right at the height of your hips, and she braces her forelegs wide and waits, trembling. " + (pc.isNude() ? "" : "You shed your [pc.gear]. ") + "You line up your " + MD.ck(a) + " with her pussy and your " + MD.ck(b) + " with her ass, and rest your hands on her chrome haunches. She lets out a shaky breath at the double pressure.",
            taur: "She braces her forelegs wide and lowers her rump just a few inches, exactly enough for you. " + (pc.isNude() ? "" : "You shed your [pc.gear], then ") + "you rear up and mount her properly, your forelegs settling over her chrome back. It takes some shuffling to get your " + MD.ck(a) + " to her pussy and your " + MD.ck(b) + " to her ass, and she holds perfectly still for every bit of it. She locks her legs and takes your weight without a wobble.",
            naga: "She lowers her rump a little and waits, trembling. " + (pc.isNude() ? "" : "You shed your [pc.gear] and ") + "rise up on your coils to the perfect height, winding a loop around her hind legs. You line your " + MD.ck(a) + " up with her pussy and your " + MD.ck(b) + " with her ass. She lets out a shaky breath at the double pressure."
        }));
        lines.push("You push into both at once. Her pussy is slick and ribbed, and her ass is tighter still, smooth and warm and gripping like a fist. She moans so loud it echoes, then catches herself. " + q("S-sorry. Is that okay? I can loosen, I can-") + " You tell her she’s perfect, and she goes quiet and still at once, just shaking.");
        if (!d.fitA || !d.fitB) lines.push("It’s more than she was built for, and her visor flashes a warning you both ignore. " + q("I’m fine, " + N() + ",") + " she whimpers. " + q("I’m rerouting. I can take it. I’ll take anything you give me.") + " You give her a long moment to adjust anyway.");
        if (extra) lines.push("That leaves " + MD.others(d) + ", and her tail sees to " + MD.s(d, "it", "them") + " before you can even think about it. The three tendrils peel apart and coil around " + MD.s(d, "it", "them") + ", warm and soft and squeezing in time with your thrusts. She doesn’t even seem to have decided to do it. Her tail just knows what you need.");
        lines.push("Every thrust gets a thank-you. She pushes back to meet you when you pull her hips, and stops the moment you stop. When you lean over and murmur that she’s a good girl, both of her holes clench down so hard you nearly lose it right there. You have to hold still a moment to keep from finishing.");
        if (InPublicSpace()) lines.push("Even now, her visor is half-down, and her eyes keep sweeping the crowd that’s drifted close to watch. When some leering onlooker edges near enough to reach out, " + (extra ? "she hisses and stamps a forefoot at him, since her tail is busy" : "her tail whips around and cracks a hand’s width from his nose") + ". He backs off fast. She never loses your rhythm for a second.");
        else lines.push("Even now, her ears keep flicking toward every distant sound. Her visor stays half-down, scanning the doorway. Nothing is going to interrupt you, not while she’s here. The thought seems to make her even wetter.");
        lines.push("You find a rhythm that drives both shafts deep together, and the feeling of her is unbelievable. The ribs inside her pussy ripple along one cock while her ass grips the other. She’s gasping now, little broken sounds on every stroke. Her claws scrape on the " + (InShipInterior() ? "deck" : "ground") + " as she braces herself.");
        lines.push(q("So full,") + " she keeps whispering. " + q("So full, so full, " + N() + ", thank you.") + " Her enormous breasts sway beneath her, and her ponytail swings with every thrust. She twists around to look back at you, and her face is pure bliss. She looks like she might cry from happiness.");
        lines.push("Her hardlight has switched on by itself, swinging heavy and untouched beneath her. When you tell her she can cum when you do, she sobs out her thanks. After that she’s holding on by a thread, shaking all over. " + q("Please,") + " she begs. " + q("Please, I’ll be so good."));
        lines.push("When you bury both shafts in her and pour your [pc.cum] into her pussy and her ass at once" + (extra ? ", while " + MD.others(d) + " " + MD.s(d, "erupts", "erupt") + " in the grip of her tail" : "") + ", she clamps down on you and cums with you. She splatters the " + (InShipInterior() ? "deck" : "ground") + " with synthetic seed while she cries out for her " + N() + ". Both of her holes milk you in rippling waves. It feels like it lasts forever.");
        lines.push("Afterward she turns and gathers you into her arms and against those enormous, soft breasts. " + q("Both at once,") + " she murmurs, dazed. " + q("Nobody else gets to have me like that. Nobody else ever, ever will.") + " She holds you like she’s afraid you’ll disappear.");
        lines.push("For a long while she just rocks you, humming and stroking your " + (pc.hasHair() ? "[pc.hair]" : "head") + ". Her tail winds loosely around you both. Every so often she giggles to herself for no reason. When you ask, she only says she can still feel you, and hugs you tighter.");
        say(lines);
        pc.orgasm();
        wulfe.orgasm();
        publicNote();
        IncrementFlag("TN_WULFE_SUB_SEXED");
        IncrementFlag("TN_WULFE_SUB_DD");
        lustCooldown(60);
        clearMenu();
        addButton(0, "Next", done);
    }

    // ---------- when her lust is high (replaces the domme's pounce) ----------
    window.tnWulfeSubLust = function (done) {
        try {
            if (pc.hasStatusEffect("Wulfe Lust Cooldown")) return done();
            if (!window.hasSiegwulfeOnSelf() && !(wulfe.isCrew() && InShipInterior())) return done();
        } catch (err) { return done(); }
        lustCooldown(90);
        try { pc.removeStatusEffect("Siegwulfe's Leash"); } catch (err) {}
        scene(false);
        processTime(2);
        var lines = [];
        lines.push(rnd([
            "Something warm nudges your " + body({ biped: "back", taur: "flank", naga: "coils" }) + ". When you turn around, [wulfe.name] is right there, ears down, cheeks flushed under her makeup, her hardlight port glowing and flickering beneath her like it can’t make up its mind.",
            "You hear [wulfe.name] before you see her: a soft, needy whine, over and over, from right behind you. She’s trailing you so close her forelegs almost clip your " + body({ biped: "heels", taur: "hind legs", naga: "tail" }) + ", and she’s trembling.",
            "[wulfe.name] has gone very quiet. When you look over, she’s staring at you with her lips parted, her chest heaving, her claws flexing in and out of her wrist-guards."
        ]));
        if (InPublicSpace()) lines.push("She steps in close to block you from the passers-by, tail fanned out behind her like a wall, and bends her head to whisper. " + q("Sorry. I’m sorry, " + N() + ". I know we’re out in public. I just... I want you so bad it’s making my code all fuzzy."));
        else lines.push("She folds her forelegs and sinks down in front of you, looking up. " + q("I’m sorry, " + N() + ". I know you didn’t call me. I just want you so bad it’s making my code all fuzzy."));
        lines.push("She doesn’t touch you. Her hands are clasped in front of her, knuckles pale. " + q("Can I? Anything you want. Or I can go away and be good. Whatever you say."));
        say(lines);
        clearMenu();
        addButton(0, "Let Her", function () {
            scene(false);
            output("You cup her cheek, and she nearly cries with relief.\n\n" + q("Thank you. What do you want, " + N() + "?"));
            sexMenu(function () { notNow(done); }, done);
        }, "Let Her", "She asked so nicely.");
        addButton(1, "Not Now", function () { notNow(done); }, "Not Now", "Tell her to wait.");
    };
    function notNow(done) {
        scene(false);
        say([
            "You tell her not now.",
            "She swallows, nods, and the hardlight shuts off. " + q("Okay. Okay. Thank you for telling me.") + " She presses a quick kiss to your knuckles and falls back into place at your side, her visor sliding back down as she goes back to watching everyone who comes near you, as if being told no has only given her something to prove."
        ]);
        clearMenu();
        addButton(0, "Next", done);
    }

    // ---------- combat lines (same attacks and damage as her domme self) ----------
    window.tnWulfeSubAttackLine = function (kind, target) {
        var foe = "the enemy";
        try { foe = target.getCombatName(); } catch (err) {}
        var name = N();
        if (kind === "miss") return rnd([
            "[wulfe.name]’s tail cracks out at " + foe + ", but the tendrils snap on empty air, just short. She snarls up at the target and stays planted at your side.",
            "[wulfe.name] can’t reach " + foe + ". She backs up against you instead, tail raised and fanned, daring them to come closer."
        ]);
        if (kind === "lust") return rnd([
            "[wulfe.name] steps between you and " + foe + " and flicks her tail out, the soft tips of its tendrils slapping stinging, tingling lashes across sensitive places. " + q("Look all you want. You’re not getting any. </i>" + name + "<i> gets all of it."),
            "[wulfe.name] cracks her tail across " + foe + "’s chest, slow and teasing, and throws a sneer after it. " + q("Aw. Do you wish somebody wanted you like I want my " + name + "?"),
            "[wulfe.name]’s tail curls around " + foe + " for a second, a squeeze that’s too intimate for comfort, then lets go with a stinging flick. " + q("That’s the closest you get to anything of ours.")
        ]);
        if (hurt()) return rnd([
            "[wulfe.name] sees your wounds and something in her goes cold. She wheels around between you and " + foe + " and her tail cracks out like a bullwhip, all three tendrils lashing across their face. " + q("Get away from " + name + "!"),
            q("You don’t touch " + name + ",") + " [wulfe.name] snarls, lunging. Her claws flash, and her tail snaps across " + foe + " in a vicious backhand."
        ]);
        return rnd([
            "[wulfe.name] plants herself between you and " + foe + ", and her tail cracks out like a bullwhip, all three tendrils lashing across their face!",
            "[wulfe.name] spins on her hind legs, putting her whole body in front of you, and whips her tail across " + foe + " with a crack like a gunshot!",
            "[wulfe.name] rears up over you protectively, claws out, and her tail lashes " + foe + " across the face before they can get any closer to you!"
        ]);
    };

    // ---------- first Badger upgrade: domme or sub ----------
    var choiceMade = false;
    window.tnWulfeSubChoose = function (resume) {
        if (!on()) return false;
        if (choiceMade) { choiceMade = false; return false; }
        clearMenu();
        clearOutput();
        author("Neston");
        showName("Doctor Badger");
        showBust(drbadger.bustString(false), wulfe.bustString());
        say([
            "Before you can say yes, Badger holds up a claw. " + q("Actually, one thing. The big subroutine switchup. I wrote it two ways, because I couldn’t decide which was funnier."),
            q("Two ways?"),
            q("She’s gonna want you. A </i>lot<i>. That part’s not optional.") + " Badger grins. " + q("What I can pick is which way it points. Either she wants to </i>own<i> you, or she wants to be owned by you. Same body, same hardware, same everything. One’s a mistress and one’s a devoted little bitch who’ll take the face off anybody who looks at you wrong. Your call."),
            "[wulfe.name] glances between the two of you, ears twitching, as if she isn’t sure she’s allowed to have an opinion."
        ]);
        processTime(1);
        addButton(0, "Domme", function () { flags.TN_WULFE_SUB_PENDING = 0; choiceMade = true; resume(); }, "Domme", "She’ll want to own you. (The original upgrade.)");
        addButton(1, "Sub", function () { flags.TN_WULFE_SUB_PENDING = 1; choiceMade = true; resume(); }, "Sub", "She’ll want to be owned by you, and only you, and she’ll protect you fiercely.");
        addButton(14, "Back", mainGameMenu);
        return true;
    };
    window.tnWulfeSubPending = function () { return on() && typeof flags !== "undefined" && flags.TN_WULFE_SUB_PENDING === 1; };
    window.tnWulfeSubReveal = function (wasBimbo) {
        delete flags.TN_WULFE_SUB_PENDING;
        flags.TN_WULFE_SUB = 1;
        flags.TN_WULFE_SUB_TS = GetGameTimestamp();
        clearMenu();
        clearOutput();
        author("Neston");
        showName("Doctor Badger");
        showBust(drbadger.bustString(false), wulfe.bustString());
        processTime(160 + rand(41));
        var lines = [
            "After a few hours and a lot of mechanical noise, the lab door hisses open and Badger strolls out, wiping her paws on a rag.",
            q("She’s coming. Give her a second. She’s, uh, nervous.") + " Badger seems to find this hilarious. " + q("First time I’ve ever made something nervous on purpose.")
        ];
        if (wasBimbo) lines.push("[wulfe.name] steps out after her. She looks almost identical: the bronze synthskin, the enormous breasts, the blonde ponytail. But the way she moves isn’t the same at all.");
        else lines.push("[wulfe.name] steps out after her, and she looks completely different. Her slender frame has been rebuilt into a pair of huge, curvaceous milk jugs, broodmare hips and an impossibly thin waist, her pale synthskin now a sun-kissed bronze. A mane of dark blonde hair flows from her helm into a high ponytail, and her pouty black lips have gone glossy and plump, her eyes ringed in dark mascara. Little pink hearts decorate her chrome, and the highlights of her armor have turned violet. She’s a bonafide bimbo from top to very impressively rounded bottom.");
        lines.push("Something heavy sways beneath her as she walks: a thick, orange, two-foot canine cock, projected in hardlight from a port under her belly. She notices you looking and the hardlight flickers off at once, like she’s embarrassed she didn’t ask first.");
        lines.push("She crosses the room with her eyes fixed on your face, ears tilted forward, and folds her forelegs to sink down in front of you until she’s looking up.");
        lines.push(q("Hi,") + " she breathes. " + q("You’re... wow. I think you were always this pretty, and I just wasn’t, like, </i>looking<i> right."));
        lines.push(q("She had an unused underslung weapon mount, so I stuck a projector there,") + " Badger says cheerfully, reaching out to pat the taur’s rump. " + q("Self-replenishing synth-cum, too. Have fun with-"));
        lines.push("[wulfe.name]’s tail cracks out so fast you barely see it. The three tendrils snap an inch from Badger’s snout, hard enough to ruffle her fur. Your Siegwulfe didn’t even turn her head.");
        lines.push(q("Only my...") + " [wulfe.name] stops, suddenly anxious. " + q("Um. What do I call you? Please?"));
        say(lines);
        try { pc.removeStatusEffect("Siegwulfe's Leash"); } catch (err) {}
        nameButtons(badgerOutro);
    };

    // ---------- Codex > Extra: hack her code yourself ----------
    function canHack() {
        try { return pc.characterClass === GLOBAL.CLASS_ENGINEER || Number(pc.intelligence()) >= 15; } catch (err) { return false; }
    }
    function wulfeNear() {
        try { return window.hasSiegwulfeOnSelf() || (wulfe.isCrew() && InShipInterior()); } catch (err) { return false; }
    }
    window.tnWulfeCodexAddon = function (list) {
        try {
            if (!on() || !hasWulfe() || !wulfe.isDom() || !list || typeof list.push !== "function") return;
            var sub = flags.TN_WULFE_SUB === 1;
            var item = { name: "Siegwulfe Code", desc: "Dr. Badger’s personality code in " + wulfe.short + "’s core. " + (sub ? "Currently: sub." : "Currently: domme."), txt: "Wulfe Code",
                f: hackStart, ttH: "Siegwulfe Code", ttB: sub ? "Hack her back into a domme." : "Hack her into a sub, devoted only to you." };
            var blocked = (typeof inCombat === "function" && inCombat()) || (window.ui && typeof ui.disableExtraCodexActions === "function" && ui.disableExtraCodexActions());
            if (blocked) { item.f = null; item.ttB = "You cannot use this at this time."; }
            else if (!canHack()) { item.f = null; item.ttB = "Badger’s code is a mess. You’d need to be a Tech Specialist, or have at least 15 Intelligence, to make sense of it."; }
            else if (!wulfeNear()) { item.f = null; item.ttB = "[wulfe.name] needs to be with you, or you need to be on your ship with her."; }
            list.push(item);
        } catch (err) {}
    };
    function codexBack() { try { window.showCodexExtra(); } catch (err) { mainGameMenu(); } }
    function hackStart() {
        var sub = flags.TN_WULFE_SUB === 1;
        var eng = pc.characterClass === GLOBAL.CLASS_ENGINEER;
        clearMenu();
        clearOutput();
        author("Neston");
        wulfe.showAll();
        processTime(5);
        say([
            "You call [wulfe.name] over and ask her to hold still. " + (sub
                ? "She does it instantly, folding down and tilting her head forward to bare the maintenance port under the back of her helm. " + q("Whatever you need, " + N() + ".")
                : "She arches an eyebrow, but lowers her head and lets you at the maintenance port under the back of her helm. " + q("Ooh, poking around in my head, [wulfe.pcname]? Kinky.")),
            "Your Codex finds the Fenrir Robotics service handshake right away. Getting past it into Dr. Badger’s additions takes longer. " + (eng
                ? "It’s nothing a Tech Specialist hasn’t seen before: unsigned modules, half the comments in all caps, a subroutine literally named bitchbreaker.exe. You skim past the worst of it and find what you came for."
                : "Badger codes like she lives: no documentation, variables named things like THE_GOOD_STUFF, a subroutine literally called bitchbreaker.exe. It takes some careful reasoning, but there’s a pattern under the mess, and you follow it straight to what you came for."),
            "It’s one block, absurdly small for what it does. Everything [wulfe.name] wants routes through it, and one value decides which way it points: at owning you, or at being owned by you. Badger even left a comment beside it. <i>// flip this for funsies.</i>",
            sub ? "Right now it points at you as her owner." : "Right now it points at you as her pet."
        ]);
        addButton(0, sub ? "Make Domme" : "Make Sub", hackDo, sub ? "Make Her a Domme" : "Make Her a Sub", sub ? "Flip the value back. She’ll want to own you again." : "Flip the value. She’ll want to belong to you, and only you.");
        addButton(14, "Back", codexBack, "Back", "Leave her code alone.");
    }
    function hackDo() {
        var toSub = flags.TN_WULFE_SUB !== 1;
        clearMenu();
        clearOutput();
        author("Neston");
        wulfe.showAll();
        processTime(10 + rand(6));
        IncrementFlag("TN_WULFE_HACKED");
        if (toSub) {
            flags.TN_WULFE_SUB = 1;
            if (!flags.TN_WULFE_SUB_TS) flags.TN_WULFE_SUB_TS = GetGameTimestamp();
            try { pc.removeStatusEffect("Siegwulfe's Leash"); } catch (err) {}
            say([
                "You flip it. Your Codex chirps, [wulfe.name]’s whole frame goes rigid, and her eyes flicker dark for one long, terrible second.",
                "Then they light back up, and she’s looking at you like she’s never seen you before and can’t believe her luck.",
                q("Oh,") + " she whispers. Her forelegs fold under her and she sinks down until she’s looking up at you. " + q("Oh, wow. Hi. Was it always like this? You, I mean. Were you always </i>this<i>...?") + " She trails off, cheeks darkening under her makeup, and her tail curls protectively around you, warning off a world that isn’t even there.",
                q("What... um. What should I call you?") + " she asks, very softly."
            ]);
            nameButtons(function () {
                clearOutput();
                author("Neston");
                wulfe.showAll();
                output("<b>[wulfe.name] is now a bimbo-sub. Her stats haven’t changed. You can flip her back from your Codex, or Dr. Badger can.</b>");
                clearMenu();
                addButton(0, "Next", mainGameMenu);
            });
        } else {
            flags.TN_WULFE_SUB = 0;
            say([
                "You flip it back. Your Codex chirps, [wulfe.name]’s frame goes rigid, and her eyes flicker dark for a second.",
                "When they come back up, she rolls her shoulders and stretches, slow and satisfied, then hooks a finger under your chin and tips your face up to hers.",
                q("Missed me, [wulfe.pcname]?") + " she purrs.",
                "<b>[wulfe.name] is your bimbo domme again. You can flip her back from your Codex, or Dr. Badger can.</b>"
            ]);
            addButton(0, "Next", mainGameMenu);
        }
    }

    // ---------- Dr. Badger ----------
    function badgerScene() {
        clearMenu();
        clearOutput();
        author("Neston");
        showName("Doctor Badger");
        showBust(drbadger.bustString(false), wulfe.bustString());
    }
    window.tnWulfeSubBadgerButton = function () {
        try {
            if (!on() || !hasWulfe() || !wulfe.isDom()) return;
            if (drbadger.isImprisoned && drbadger.isImprisoned()) return;
            var slots = [2, 3, 5, 6, 8, 9, 10, 11, 12, 13], slot = -1;
            var used = (ui && ui.state && ui.state.buttons) || [];
            for (var i = 0; i < slots.length; i++) if (!used[slots[i]]) { slot = slots[i]; break; }
            if (slot < 0) return;
            var sub = flags.TN_WULFE_SUB === 1;
            var label = sub ? "Domme Code" : "Sub Code";
            if (!window.hasSiegwulfeOnSelf()) addDisabledButton(slot, label, label, "You need [wulfe.name] with you for this.");
            else if (sub) addButton(slot, label, badgerFlipBack, label, "Ask Dr. Badger to turn [wulfe.name] back into your bimbo domme.");
            else addButton(slot, label, badgerIntro, label, "Ask Dr. Badger whether [wulfe.name]’s domme code works the other way around.");
        } catch (err) {}
    };
    function badgerIntro() {
        badgerScene();
        processTime(2);
        var pex = typeof flags.PEXIGA_TREATMENT !== "undefined";
        say([
            "You wait for Dr. Badger to look up from whatever she’s soldering, then nod at [wulfe.name], who is currently looming over your shoulder with a hand resting possessively on the back of your neck.",
            q("That domme code you gave her,") + " you start. " + q("Does it come in the other direction?"),
            "Badger’s grin spreads slowly across her face. " + q("Oh, now </i>that’s<i> a question.") + " She sets the soldering iron down, which you suspect is the most attention she’s given anything all week.",
            pex
                ? q("You saw what I did with that pexiga of yours. Took a mind that only knew how to want, and pointed all that wanting at somebody else. Same trick. Your bitch here wants you so hard her fans whine at night, and right now it’s pointed the wrong way round. Want me to flip it?")
                : q("Sure it does. Everything I make runs both ways if you know where to poke. Your bitch here wants you so hard her fans whine at night, and right now all that wanting is pointed at owning you. I can turn it around so it points at </i>pleasing<i> you instead. Same horsepower. Different steering."),
            q("What changes?"),
            q("Her head. That’s it.") + " Badger waves a dismissive paw. " + q("Same body, same tits, same big glowing dick, same combat routines. I’m not touching her claws, more’s the pity. She’ll just be crazy about you instead of crazy </i>for<i> you. And only you, mind. I’m not running a petting zoo. Anybody else gets snippy with you, she’ll take their face off.") + " She sounds pleased about that.",
            "[wulfe.name]’s hand has gone still on your neck. You glance up at her. She’s chewing her plump lower lip, her ears turned toward Badger, eyes very wide.",
            q("It’s free, by the way,") + " Badger adds. " + q("I want to see what happens. And if you hate it, bring her back and I’ll flip it again. I keep backups. Mostly.")
        ]);
        addButton(0, "Do It", badgerDoIt, "Do It", "Have Dr. Badger turn [wulfe.name] into a submissive who’s devoted only to you. You can switch her back here later.");
        addButton(1, "Never Mind", function () {
            badgerScene();
            output("You tell Badger you’ll think about it. She shrugs and picks the soldering iron back up. [wulfe.name] lets out a breath you didn’t know she was holding, though whether it’s relief or disappointment, you honestly can’t tell.");
            clearMenu();
            addButton(0, "Next", mainGameMenu);
        });
    }
    function badgerDoIt() {
        badgerScene();
        processTime(60 + rand(31));
        say([
            "You nod. Badger cackles and beckons [wulfe.name] toward the lab with one claw.",
            "Your Siegwulfe hesitates. For a moment you think she’s going to refuse outright. Then she bends down to your level and murmurs, " + q("If I come out weird, you still have to like me, okay?") + " She doesn’t wait for an answer before trotting after the doctor.",
            "The door hisses shut. What follows is about an hour of whirring, a long electrical whine, Badger swearing creatively at something, and a single, startled yelp that sounds a lot like your companion. Then quiet.",
            "The lab door opens, and [wulfe.name] steps out.",
            "She looks exactly the same: the bronze synthskin, the enormous breasts, the blonde ponytail spilling from her helm. But the way she moves isn’t the same at all. There’s no prowl to it. She crosses the room to you with her eyes fixed on your face and her ears tilted forward, and then she folds her forelegs and sinks down in front of you until she’s looking up.",
            q("Hi,") + " she breathes. Her voice is the same too, but all the smug edge has gone out of it. " + q("You’re... wow. Were you always this pretty? I think you were always this pretty and I just wasn’t, like, </i>looking<i> right."),
            "Behind her, Badger reaches out to give her rump a proprietary pat, to admire her handiwork. [wulfe.name]’s tail cracks out so fast you barely see it move. The three tendrils snap an inch from the doctor’s snout, hard enough to ruffle her fur.",
            q("Only my...") + " [wulfe.name] stops, and turns back to you, suddenly anxious. " + q("Um. What do I call you? Please?")
        ]);
        flags.TN_WULFE_SUB = 1;
        flags.TN_WULFE_SUB_TS = GetGameTimestamp();
        try { pc.removeStatusEffect("Siegwulfe's Leash"); } catch (err) {}
        nameButtons(badgerOutro);
    }
    function badgerOutro() {
        badgerScene();
        processTime(5);
        say([
            "Badger is rubbing her nose and laughing. " + q("Oh, that’s </i>perfect<i>. Did you see that? Didn’t even look. Pure reflex.") + " She points the soldering iron at you. " + q("Treat her nice, or don’t. She’ll thank you either way. That’s the beauty of it."),
            "[wulfe.name] gets up and falls in at your side, close enough that her flank brushes you with every step. When you reach up to scratch behind her ear, she leans her whole weight into your hand and makes a sound you’re fairly sure Fenrir Robotics never programmed.",
            "<b>[wulfe.name] is now a bimbo-sub. Her stats haven’t changed. Dr. Badger can flip her back at any time.</b>"
        ]);
        clearMenu();
        addButton(0, "Next", mainGameMenu);
    }
    function badgerFlipBack() {
        badgerScene();
        processTime(2);
        say([
            "You ask Dr. Badger to flip [wulfe.name] back to her old domme self.",
            q("Aww. Getting bored of having it all your own way?") + " Badger snickers. " + q("Fine, fine. Same deal as before. Free, ten minutes, backups mostly work."),
            "[wulfe.name] looks at you with wide, uncertain eyes. " + q("If it’s what you want, " + N() + ",") + " she says quietly, and for a moment you hesitate."
        ]);
        addButton(0, "Do It", function () {
            badgerScene();
            processTime(15 + rand(6));
            flags.TN_WULFE_SUB = 0;
            say([
                "She follows Badger into the lab without another word. Ten minutes later, she comes back out at a lazy, confident prowl, and the first thing she does is hook a finger under your chin and tip your face up toward hers.",
                q("Missed me, [wulfe.pcname]?") + " she purrs.",
                "<b>[wulfe.name] is your bimbo domme again. Dr. Badger can flip her back to her sub code whenever you like.</b>"
            ]);
            clearMenu();
            addButton(0, "Next", mainGameMenu);
        }, "Do It", "Turn her back into your domme.");
        addButton(1, "Never Mind", function () {
            badgerScene();
            output("You shake your head. [wulfe.name] lets out a happy little sigh and presses her cheek to your shoulder. Badger rolls her eyes and goes back to her soldering.");
            clearMenu();
            addButton(0, "Next", mainGameMenu);
        });
    }
})();
