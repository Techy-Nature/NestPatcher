/* TN Gastigoth Genetics for Trials in Tainted Space (Modv3.5, checked against 0.9.169, 0.9.170 and 0.9.171).
   Written by Claude for Neston. Needs TN_GastigothGenetics_v3.5.mod (the lobby button) and
   TN_NurseryIVF_v3.3.js (the gene editing itself, shared with Dr. Lessau on Uveto).

   Nest's ask: a way to gene edit your children at the Penal Station Gastigoth, since that is the
   point of the station besides the prisoners. The game already has Dr. Arno Kramer, the station's
   Maternity Ward Director, who writes about "genetic modification" in the prisoner pregnancy
   emails. This mod opens Kramer's ward: a "Genetics" button in the Visitors Lobby (next to the
   Terminal) once you've met the warden.

   What Kramer edits (sex, whether they take your race, eyes, hair and skin):
   - The babies a Gastigoth prisoner carries for you (Tam-Tam, Khorgan, Sam). Free: the station's
     15,000-credit breeding fee already covers "in-utero gene modification to your specifications".
     That holds for Sam's pups after she's freed too, since they were bred (and paid for) here.
   - Any other baby on the way that Dr. Lessau could edit: yours (Kaska's, Dr. Badger's and Zaalt's
     from Gastigoth Sires included), a lover's, Briget's, and Nursery IVF babies. 15,000 credits,
     Lessau's price, except babies an inmate sired in Steele (Kaska, Dr. Badger, Zaalt, R.K. Lah):
     10,000 (Nest's discount). Breedwell's rahn eggs can't be changed (the surrogacy contract).
   The edit reaches the babies' nursery records when they're born. Kramer's edit replaces the
   Natural / Safe Edits / Custom Job choice in the pregnancy email (it counts as the Custom Job,
   so the delivery email calls them "genetically superior").
   Flags (saved with the game): TN_GG_MET; the edits themselves are Nursery IVF's TN_NIVF_GEDITS. */
(function () {
    "use strict";
    if (window.tnGastGenetics) return;

    var MOD_ID = "TN_GastigothGenetics";
    var NAME = "Gastigoth Genetics";

    /* ---------- Helpers ---------- */
    function P(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (err) { return d; } }
    function dbg(msg) {
        try { console.info("[TN] [GastigothGenetics] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[GastigothGenetics] " + msg); } catch (e) {}
    }
    function modOn() {
        return P(function () {
            return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") || window.isTnModEnabled(MOD_ID);
        }, true);
    }
    function f(k) { return window.flags ? flags[k] : undefined; }
    function num(k) { var v = Number(f(k)); return isNaN(v) ? 0 : v; }
    function q(t) { return "<i>“" + t + "”</i>"; }
    function para() { return Array.prototype.slice.call(arguments).filter(function (x) { return !!x; }).join("\n\n"); }
    function parse(t) { return P(function () { return ParseText(t); }, t); }
    function credits() { return P(function () { return pc.credits; }, 0); }
    function pay(n) { P(function () { pc.credits = Math.max(0, pc.credits - n); }); }
    function money(n) { return n.toLocaleString() + " credits"; }
    function G() { return window.tnNurseryIVF && window.tnNurseryIVF.gene ? window.tnNurseryIVF.gene : null; }
    function cost() { var g = G(); return g && g.cost ? g.cost : 15000; }
    // Nest's discount: babies sired by a Gastigoth inmate cost 10,000 instead of 15,000. Kaska and
    // Dr. Badger (Gastigoth Sires' own types), Zaalt and R.K. Lah (the game's, only bred in their cells).
    var SIRE_COST = 10000;
    var SIRE_TYPES = { TnKaskaPregnancy: "Kaska", TnBadgerPregnancy: "Dr. Badger", ZaaltPregnancy: "Zaalt", LahPregnancy: "R.K. Lah" };
    function isSire(e) { return !!(e && e.type && SIRE_TYPES.hasOwnProperty(e.type)); }
    function gCost(e) { return isSire(e) ? SIRE_COST : cost(); }
    function pers(kind, mis, hard) { return P(function () { return pc.isNice(); }, true) ? kind : P(function () { return pc.isMischievous(); }, false) ? mis : hard; }
    function lobby() { P(mainGameMenu); }

    /* ---------- The station's own prisoner pregnancies ---------- */
    // The game keeps these in flags only. Birth days are the game's (Tam-Tam 240, Khorgan 150, Sam 180).
    var PRISONERS = [
        { key: "TAMTAM", name: "Tam-Tam", pfx: "TAMTAM", due: 240, race: "TYPE_FELINE", kid: "kits" },
        { key: "KHORGAN", name: "Khorgan", pfx: "KHORGAN", due: 150, race: "TYPE_THRAGGEN", kid: "babies" },
        { key: "SAM", name: "Sam", pfx: "SAM", due: 179, race: "TYPE_CANINE", kid: "pups" }
    ];
    function pTimer(p) { return p.pfx + "_GAST_PREG_TIMER"; }
    function pCount(p) { return p.pfx + "_NUM_BABIES"; }
    function pCarrying(p) { return f(pTimer(p)) !== undefined && num(pCount(p)) > 0; }
    // Only the station's breeding program sets these flags, so the 15,000-credit fee was paid and
    // covers the edit, even if Sam has since been freed and carries the pups on your ship or at the nursery.
    function pCost() { return 0; }
    function pRace(p) { return P(function () { return GLOBAL[p.race]; }, undefined); }
    function babies(n, kid) { return n > 1 ? n + " " + kid : kid === "babies" ? "baby" : kid.replace(/s$/, ""); }

    /* ---------- Kramer ---------- */
    function header() {
        clearOutput(); clearMenu();
        P(function () { clearBust(); });
        P(function () { showName("DR.\nKRAMER"); });
        P(function () { author("TN"); });
    }
    function lobbyButton(slot) {
        if (!modOn()) return;
        if (!G()) { addDisabledButton(slot, "Genetics", "Maternity & Genetics", "Dr. Kramer’s ward needs the Nursery IVF mod turned on."); return; }
        addButton(slot, "Genetics", start, "Maternity & Genetics", "Visit Dr. Arno Kramer’s maternity ward and have the genes of babies on the way edited.");
    }
    function start() {
        header();
        if (!f("TN_GG_MET")) {
            flags.TN_GG_MET = 1;
            output(parse(para(
                "A guard waves you through a side door off the visitors’ lobby, marked <b>MATERNITY & GENETICS</b> in three languages. The corridor beyond is warmer than the rest of the station, and quieter: no shouting from the cell blocks, just the soft chime of monitors and the hum of a dozen incubators behind a wall of frosted glass.",
                "The ward’s director meets you at a desk stacked with sequencing slates. Dr. Arno Kramer is tall and spare, in a white coat with the Faangnis Corrections crest at the collar, with neat gray-streaked hair and a pair of old-fashioned spectacles perched on the end of a narrow nose. Kramer offers you a dry, firm handshake.",
                q("Captain Steele. I’ve written to you, I believe, or to people very like you.") + " A thin smile. " + q("Every child born on this station passes through my ward. Most of the Federation sends its worst here, and we send back something better. That is the whole point of the place, whatever the warden tells her guests."),
                q("If you have a child on the way, here or anywhere else, I can edit them in utero: sex, whether they take after you, eyes, hair and skin. Anything more is too late to touch safely once they’re growing. For the inmates you’ve bred, the station’s fee already covers it. If one of them bred you, it’s ") + money(SIRE_COST) + q(". For anyone else, my rate is ") + money(cost()) + q(".")
            )));
        } else {
            output(parse(para(
                "Dr. Kramer looks up from a slate as you come into the ward, pushing the spectacles back up a narrow nose. " + q("Captain. Another little one to look over?"),
                "Behind the frosted glass, a nurse is changing the bedding in a row of empty incubators."
            )));
        }
        menu();
    }
    function menu() {
        clearMenu();
        var e = entries(), any = e.some(function (x) { return !!x.fn; });
        if (any) addButton(0, "Gene Edit", editList, "Gene Edit", "Have Kramer edit the genes of babies on the way.");
        else addDisabledButton(0, "Gene Edit", "Gene Edit", "Nobody is carrying a baby of yours that Kramer can edit right now.");
        addButton(1, "The Ward", talkWard, "The Ward", "Ask about the maternity ward.");
        addButton(2, "Inmates’ Kids", talkInmates, "Inmates’ Kids", "Ask what happens to the children the inmates carry.");
        addButton(14, "Leave", lobby);
    }
    function talkWard() {
        header();
        output(parse(para(
            "You ask about the ward. Kramer gestures at the frosted glass. " + q("Forty beds, twelve incubators, and a sequencing lab I would put against anything in the Core. Faangnis pays for it gladly. A healthy, well-tailored child is worth a great deal more to the company than another prisoner."),
            q("Most of the inmates who conceive here do so because a client paid for it. The mothers are cared for properly, I see to that, and the children go wherever the contract says. Usually that is the father’s nursery."),
            pers(
                "You say it sounds like the only kind place on the station. Kramer considers that for a moment. " + q("Kind is a strong word for a prison. But it is clean, and nobody is hurt in here. I find that is enough."),
                "You ask whether the doctor ever gets requests for extra arms or a tail that plays the violin. " + q("Weekly.") + " Not a flicker of a smile. " + q("I refuse them weekly too."),
                "You ask what keeps a geneticist this good working in a prison. " + q("A budget no university would give me, and no ethics board within four jumps.") + " Kramer says it without any apparent irony."
            )
        )));
        clearMenu();
        addButton(14, "Back", function () { header(); output(parse(q("Anything else, Captain?"))); menu(); });
    }
    function talkInmates() {
        header();
        output(parse(para(
            "You ask what happens with the inmates’ children. " + q("They are screened, tailored if the client wishes, delivered here under proper care, and shipped to the client’s nursery within the day. The mothers get a week off the work rota and a decent meal or two.") + " Kramer taps the slate. " + q("I send every client an email with the options partway through. You can answer it, or you can come and see me in person and tell me exactly what you want. I prefer the second. Forms are imprecise."),
            q("The breeding fee covers the edit, by the way. Whatever you choose, it costs you nothing more, even if the mother has left us by the time you decide.")
        )));
        clearMenu();
        addButton(14, "Back", function () { header(); output(parse(q("Anything else, Captain?"))); menu(); });
    }

    /* ---------- What can be edited ---------- */
    function entries() {
        var g = G(), out = [];
        if (!g) return out;
        PRISONERS.forEach(function (p) {
            if (!pCarrying(p)) return;
            var n = num(pCount(p)), days = Math.floor(num(pTimer(p)));
            var done = g.flagEdit(p.key);
            var c = pCost(p);
            if (done) out.push({ l: p.name, fn: null, tip: "Already edited: " + g.text(done.t) });
            else if (typeof pRace(p) !== "number") out.push({ l: p.name, fn: null, tip: "Kramer can’t read this pregnancy right now." });
            else out.push({ l: p.name, fn: function () { pickPrisoner(p); }, tip: "The " + babies(n, p.kid) + " " + p.name + " is carrying for you, " + days + " days along. " + (c ? money(c) + "." : "Free: the station’s breeding fee covers it.") });
        });
        P(function () {
            g.game().forEach(function (e) {
                var l = g.label(e);
                var whose = e.key === "PC" ? "The " + g.count(e) + " you’re carrying." : "The " + g.count(e) + " " + g.nameOf(e.key) + " is carrying.";
                if (!e.baby) out.push({ l: l, fn: null, tip: "There’s no baby there to edit." });
                else if (e.rahn) out.push({ l: l, fn: rahnRefuse, tip: "Rahn eggs from Breedwell. The surrogacy contract forbids any change to them." });
                else if (e.done) out.push({ l: l, fn: null, tip: "Already edited: " + g.text(e.done.t) });
                else out.push({ l: l, fn: function () { pickGame(e); }, tip: whose + " " + money(gCost(e)) + (isSire(e) ? ", the inmate rate for " + SIRE_TYPES[e.type] + "’s." : ".") });
            });
        });
        P(function () {
            g.ivf().forEach(function (e) {
                var nm = e.key === "PC" ? "Yours (IVF)" : g.nameOf(e.key) + " (IVF)";
                if (e.info && e.info.tailor) out.push({ l: nm, fn: null, tip: "Already tailored: " + g.text(e.info.tailor) });
                else out.push({ l: nm, fn: function () { pickIvf(e); }, tip: "The " + (e.n > 1 ? e.n + " IVF babies" : "IVF baby") + " " + (e.key === "PC" ? "you’re" : g.nameOf(e.key) + " is") + " carrying. " + money(cost()) + "." });
            });
        });
        return out;
    }
    function editList(page) {
        page = typeof page === "number" ? page : 0;
        header();
        output(parse(q("Whose, then?") + " Kramer pulls a fresh slate across the desk and waits, stylus ready."));
        var e = entries();
        clearMenu();
        var per = 12, s = page * per;
        for (var i = s; i < Math.min(e.length, s + per); i++) {
            var x = e[i];
            if (x.fn) addButton(i - s, x.l, x.fn, x.l, x.tip); else addDisabledButton(i - s, x.l, x.l, x.tip);
        }
        if (page > 0) addButton(12, "Prev", function () { editList(page - 1); });
        if (s + per < e.length) addButton(13, "More", function () { editList(page + 1); });
        addButton(14, "Back", start);
    }
    function rahnRefuse() {
        header();
        output(parse(para(
            "Kramer runs the scan and stops. " + q("Rahn eggs, from Breedwell.") + " The slate goes face down on the desk. " + q("No. The TamaniCorp surrogacy contract forbids any alteration, and Faangnis does not cross TamaniCorp’s lawyers over a favour. Not even the colour, Captain. Those come from the parents’ gel."),
            "Nothing’s been charged."
        )));
        clearMenu();
        addButton(14, "Back", editList);
    }

    /* ---------- Choosing the edit ---------- */
    var edit = null;
    var CLOSING = "Sex, whether they take after you, eyes, hair and skin. The rest is already written.";
    function pickPrisoner(p) {
        edit = { kind: "prisoner", p: p, t: { sex: "natural", race: "natural" }, cost: pCost(p) };
        tailor({ t: edit.t, mom: p.key, dad: "PC", header: header, done: review, intro: function () {
            if (edit.told || num(p.pfx + "_BABY_GENES") !== 3) return;
            edit.told = true;
            output(parse(q("I have your forms from the email on file. We can be more precise in person.")));
        }, raceOpts: [["Nature", "natural"], ["Yours", "pc"]], closing: CLOSING });
    }
    function pickGame(e) {
        edit = { kind: "game", g: e, t: { sex: "natural", race: "natural" }, cost: gCost(e) };
        tailor({ t: edit.t, mom: e.key, dad: e.key === "PC" ? null : "PC", header: header, done: review, intro: null,
            raceOpts: [["Nature", "natural"], ["Yours", "pc"]], closing: CLOSING });
    }
    function pickIvf(e) {
        var inf = e.info || {};
        edit = { kind: "ivf", key: e.key, t: { sex: "natural", race: "mix" }, cost: cost() };
        tailor({ t: edit.t, mom: inf.mom || (e.key === "PC" ? "PC" : e.key), dad: inf.dad || "PC", header: header, done: review, intro: null,
            closing: "Sex, which side’s race, eyes, hair and skin. The rest is already written." });
    }
    function tailor(ctx) { edit.ctx = ctx; G().tailor(ctx); }
    function whose() {
        var g = G();
        if (edit.kind === "prisoner") return edit.p.name + "’s " + edit.p.kid;
        if (edit.kind === "game") return (edit.g.key === "PC" ? "your " : g.nameOf(edit.g.key) + "’s ") + g.typeLabel(edit.g.type).toLowerCase() + " babies";
        return (edit.key === "PC" ? "your" : g.nameOf(edit.key) + "’s") + " IVF babies";
    }
    function review() {
        header();
        output(parse(para(
            "Kramer reads the edit back for " + whose() + ":",
            "<b>Gene tailoring:</b> " + G().text(edit.t),
            "<b>Cost:</b> " + (edit.cost ? money(edit.cost) : "nothing; the breeding fee covers it") + "."
        )));
        clearMenu();
        if (credits() < edit.cost) addDisabledButton(0, "Edit", "Edit", "You can’t afford " + money(edit.cost) + ".");
        else addButton(0, "Edit", doEdit, "Edit", edit.cost ? "Pay " + money(edit.cost) + " and have Kramer make the edit." : "Have Kramer make the edit.");
        addButton(1, "Change", function () { G().tailor(edit.ctx); });
        addButton(14, "Cancel", editList);
    }
    // The game's own birth reads the gender list, so it's set to match (Kramer's edit makes the
    // nursery records match too, intersex included, which Khorgan's birth can't write).
    function setGenders(p, sex) {
        if (!sex || sex === "natural") return;
        var n = num(pCount(p)), a = [];
        for (var i = 0; i < n; i++) a.push(sex === "girls" ? "F" : sex === "boys" ? "M" : sex === "herms" ? "H" : i % 2 === 0 ? "F" : "M");
        flags[p.pfx + "_BABY_GENDERS"] = a;
    }
    function save() {
        var g = G();
        if (edit.kind === "prisoner") {
            var p = edit.p;
            if (!pCarrying(p)) return false;
            var ok = g.saveFlag({ who: p.key, nb: pCount(p), timer: pTimer(p), due: p.due, race: pRace(p), n: num(pCount(p)), src: "Gastigoth" }, edit.t);
            if (ok) { flags[p.pfx + "_BABY_GENES"] = 3; setGenders(p, edit.t.sex); }
            return ok;
        }
        if (edit.kind === "game") return g.saveGame(edit.g, edit.t);
        return g.saveIvf(edit.key, edit.t);
    }
    function doEdit() {
        header();
        if (!edit || credits() < edit.cost || !save()) {
            output(parse("Kramer frowns at the slate. " + q("There’s nothing there for me to edit anymore, Captain.")));
            clearMenu(); addButton(0, "Next", start);
            return;
        }
        if (edit.cost) pay(edit.cost);
        var intro = "Kramer works through the edit at the terminal for the better part of half an hour, checking every line twice against the scan, then seals the payload into a cold-packed injector.";
        if (edit.kind === "prisoner") output(parse(para(intro,
            q("I’ll take it down to the ward myself.") + " The doctor tucks the injector into a coat pocket. " + q("One shot. " + edit.p.name + " won’t feel more than a pinch, and the child" + (num(pCount(edit.p)) > 1 ? "ren take" : " takes") + " the edit over a few days. You’ll have the delivery report as usual."),
            pers("You thank the doctor, and mean it.", "You ask if you get a little picture of the finished design for your fridge. " + q("It will be in the delivery report.") + " Kramer may actually be joking.", "You tell Kramer to get it right. " + q("I always do.")))));
        else if (edit.kind === "game" && edit.g.key === "PC" || edit.kind === "ivf" && edit.key === "PC") output(parse(para(intro,
            "Kramer comes around the desk and has you sit. There’s a cold pinch just under your navel, then a slow, spreading warmth. " + q("That’s all. The babies take the edit over the next few days. Neither you nor they will feel it."),
            pers("You thank the doctor, and mean it.", "You ask if there’s a lollipop. There is not.", "You nod and button your clothes back up.")
        )));
        else output(parse(para(intro,
            q("I’ll send it by courier.") + " The injector goes into a padded tube with " + whose() + " written on the label in a tidy hand. " + q("One shot when it arrives. Painless, and the babies take the edit over a few days.")
        )));
        P(function () { processTime(30); });
        P(function () { AddLogEvent("Dr. Kramer on Gastigoth edited the genes of " + whose() + ": " + G().text(edit.t), "passive"); });
        dbg("edit saved for " + whose() + " (" + edit.cost + " credits).");
        clearMenu();
        addButton(0, "Next", start);
    }

    /* ---------- Settings page ---------- */
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Claude for Neston",
            description: "Dr. Arno Kramer’s maternity ward at the Penal Station Gastigoth (Genetics in the Visitors Lobby): gene edit babies on the way. Free for the babies Tam-Tam, Khorgan or Sam carry from the station’s breeding program; 10,000 credits for babies an inmate sired in you (Kaska, Dr. Badger, Zaalt, R.K. Lah); 15,000 credits for anyone else’s. Needs Nursery IVF.",
            supportsToggle: true,
            defaultEnabled: true
        });
        return true;
    }

    window.tnGastGenetics = {
        version: "3.5",
        lobbyButton: lobbyButton,
        _test: { entries: entries, start: start, editList: editList, pickPrisoner: pickPrisoner, pickGame: pickGame, pickIvf: pickIvf, review: review, doEdit: doEdit, edit: function () { return edit; }, PRISONERS: PRISONERS, rahnRefuse: rahnRefuse }
    };
    var tries = 0;
    (function boot() { if (!register() && tries++ < 120) setTimeout(boot, 500); })();
    dbg("loaded");
})();
