// Offline test for the TN mod libraries on their own (Modv3.4).
// usage: node tests/test_mod_libraries_standalone.js
// Loads TN_Events / TN_MenuKit / TN_Items / TN_BodyTF / TN_Mind (in enabled.txt order) into a
// stubbed game (window, GLOBAL, flags, pc, Serialization) and exercises every public API with
// generic data from an imaginary mod "my_mod". No content mod is loaded.
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const MODS = path.join(ROOT, "mods", "TITS-Mods");
const E = require(path.join(ROOT, "loader", "engine.js"));
const MODSET = E.modSet(MODS);   // the libraries live in the CORE folder
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; if (process.env.VERBOSE) console.log("ok   " + msg); } else { fail++; console.log("FAIL " + msg); } }
function eq(a, b, msg) { const A = JSON.stringify(a), B = JSON.stringify(b); ok(A === B, msg + (A === B ? "" : "\n   got:  " + A.slice(0, 400) + "\n   want: " + B.slice(0, 400))); }

const LIBS = ["TN_Events_v3.4.js", "TN_MenuKit_v3.4.js", "TN_Items_v3.4.js", "TN_BodyTF_v3.4.js", "TN_Mind_v3.4.js"];

// ---------------------------------------------------------------------------
// Stub game
// ---------------------------------------------------------------------------
function makePc() {
    return {
        short: "Test", level: 10, personality: 50, reflexesRaw: 5, aimRaw: 5, physiqueRaw: 5, willpowerRaw: 5, intelligenceRaw: 5,
        earType: "TYPE_HUMAN", earFlags: [], tailType: 0, tailCount: 0, tailFlags: [], skinType: "SKIN_TYPE_SKIN", skinFlags: [],
        skinTone: "pale", scaleColor: "", furColor: "brown", faceType: "TYPE_HUMAN", faceFlags: [], eyeType: "TYPE_HUMAN", eyeColor: "blue",
        armType: "TYPE_HUMAN", armFlags: [], legType: "TYPE_HUMAN", legCount: 2, legFlags: ["FLAG_PLANTIGRADE"], genitalSpot: 0,
        hairColor: "black", hairLength: 4, beardLength: 0, beardStyle: 0, tongueType: "TYPE_HUMAN", wingType: 0, wingCount: 0,
        horns: 0, hornType: 0, hornLength: 0, antennaeType: 0, tallness: 60, tone: 30, thickness: 70,
        cocks: [{ cType: "TYPE_HUMAN", flags: [], knotMultiplier: 1, cockColor: "pink" }],
        vaginas: [{ type: "TYPE_HUMAN", flags: [], vaginaColor: "pink", clits: 1, wetnessRaw: 1, minLooseness: 1 }],
        perks: [],
        hasFaceFlag(f) { return this.faceFlags.indexOf(f) >= 0; },
        hasMuzzle() { return this.faceFlags.indexOf("FLAG_MUZZLED") >= 0; },
        hasParasiteTail() { return false; },
        modTone(d) { this.tone = Math.max(0, Math.min(100, this.tone + d)); },
        modThickness(d) { this.thickness = Math.max(0, Math.min(100, this.thickness + d)); },
        cockDescript() { return "cock"; }, hasSheath() { return false; },
        shiftCock(i, t) { this.cocks[i].cType = t; },
        vaginaDescript() { return "pussy"; },
        shiftVagina(i, t) { this.vaginas[i].type = t; },
        willpower() { return 30; }, willpowerMax() { return 100; },
        createPerk(n) { this.perks.push(n); }, removePerk(n) { this.perks = this.perks.filter(x => x !== n); },
        getClassName() { return "PlayerCharacter"; },
        inventory: { armor: null, accessory: null, storage: [], hasSpaceForItem() { return true; }, insertItem(it) { this.storage.push(it); }, removeItemByClass() {} }
    };
}
const BODY = ["earType", "earFlags", "tailType", "tailCount", "tailFlags", "skinType", "skinFlags", "skinTone", "scaleColor", "furColor",
    "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags", "legType", "legCount", "legFlags", "hairColor", "hairLength",
    "beardLength", "beardStyle", "tongueType", "wingType", "wingCount", "horns", "hornType", "hornLength", "antennaeType",
    "tallness", "tone", "thickness", "cocks", "vaginas"];
const body = pc => { const o = {}; BODY.forEach(k => { o[k] = JSON.parse(JSON.stringify(pc[k])); }); return o; };

function makeWorld() {
    const timers = [], out = [], buttons = [], menus = [];
    const ctx = {
        console: { log() {}, warn() {}, error() {} },
        setTimeout(fn) { timers.push(fn); return timers.length; }, clearTimeout() {},
        Proxy, JSON, Math, Object, Array, String, Number, Error, Date, Function, RegExp, isFinite, Infinity
    };
    ctx.window = ctx;
    ctx.GLOBAL = new Proxy({}, { get: (t, k) => typeof k === "string" ? k : undefined });
    ctx.flags = {};
    ctx.days = 3;
    ctx.pc = makePc();
    class ItemBase {
        constructor() { this._flags = []; this.resistances = new Proxy({}, { get: (t, k) => (t[k] = t[k] || { resistanceValue: 0 }) }); }
        addFlag(f) { this._flags.push(f); }
        hasFlag(f) { return this._flags.indexOf(f) >= 0; }
    }
    class Foxfire extends ItemBase {} // a vanilla consumable; TN_Items finds the game's item base through it
    ctx.Serialization = { RegisteredClasses: { Foxfire }, registerClass(n, C) { this.RegisteredClasses[n] = C; } };
    ctx.output = s => out.push(String(s));
    ctx.clearOutput = () => { out.length = 0; };
    ctx.clearMenu = () => { buttons.length = 0; };
    ctx.addButton = (slot, caption, fn, tt, tip) => buttons.push({ slot, caption, fn, tip });
    ctx.addDisabledButton = (slot, caption) => buttons.push({ slot, caption, disabled: true });
    ctx.author = () => {};
    ctx.mainGameMenu = () => { ctx._main = (ctx._main || 0) + 1; };
    ctx.processTime = () => {};
    ctx.GetGameTimestamp = () => ctx._time || 1000;
    ctx.showShop = o => { ctx._shop = o; };
    ctx.closeShop = () => {};
    ctx.badEnd = () => { ctx._badEnd = true; };
    ctx.jade = { showAll() {} };
    ctx.tnModMenuActive = true;
    ctx.registerModMenu = m => menus.push(m);
    ctx.isTnModEnabled = () => true;
    vm.createContext(ctx);
    return {
        ctx, out, buttons, menus,
        load(file) { vm.runInContext(fs.readFileSync(MODSET.paths[file] || path.join(MODS, file), "utf8"), ctx, { filename: file }); },
        flush(max) { let n = 0; while (timers.length && n < (max || 1000)) { timers.shift()(); n++; } return n; }
    };
}

// ---------------------------------------------------------------------------
// Load
// ---------------------------------------------------------------------------
const lines = E.enabledNames(MODS);
eq(lines.filter(n => LIBS.includes(n)), LIBS, "the patcher loads the libraries in load order");
ok(lines.indexOf("TN_Events_v3.4.mod") === 0 && lines.indexOf("TN_Events_v3.4.mod") < lines.indexOf("TN_Events_v3.4.js"), "TN_Events .mod loads first, before its .js");
ok(LIBS.every(n => path.dirname(MODSET.paths[n]) === path.join(MODS, "CORE")), "the libraries are in the CORE folder");

const W = makeWorld();
LIBS.forEach(f => W.load(f));
W.flush(50);
const C = W.ctx;
["tnEvents", "tnMenuKit", "tnItems", "tnBodyTF", "tnMind"].forEach(n => eq(C[n] && C[n].version, "3.4", n + " loaded, version 3.3"));
eq(W.menus.length, 0, "libraries register no mod-menu entries");
const ev0 = C.tnEvents;
LIBS.forEach(f => W.load(f));
ok(C.tnEvents === ev0, "loading twice keeps the first instance");

// ---------------------------------------------------------------------------
// TN_Events
// ---------------------------------------------------------------------------
const seen = [];
const f1 = (a, b) => { seen.push("1:" + a + b); return 1; };
C.tnEvents.on("my_mod_ev", f1, { priority: 60 });
C.tnEvents.on("my_mod_ev", a => { seen.push("0:" + a); return 0; }, { priority: 5 });
eq(C.tnEvents.emit("my_mod_ev", "x", "y"), [0, 1], "emit: results in priority order");
eq(seen, ["0:x", "1:xy"], "emit: arguments passed");
C.tnEvents.off("my_mod_ev", f1);
eq(C.tnEvents.emit("my_mod_ev", "z").length, 1, "off removes a listener");
C.tnEvents.on("my_mod_ev", () => { throw new Error("boom"); });
eq(C.tnEvents.emit("my_mod_ev").length, 2, "a throwing listener doesn't stop the others");

C.tnEvents.on("appearance", (cr, isPc) => isPc ? " A." : "");
C.tnEvents.on("appearance", (cr, isPc) => isPc ? " B." : "");
eq(C.tnEventsAppearance(C.pc, true), " A. B.", "appearance: listener texts concatenated");
eq(C.tnEventsAppearance({}, false), "", "appearance: empty for other creatures");

let wins = 0, starts = [];
C.tnEvents.on("combatWin", () => { wins++; });
C.tnEvents.on("combatStart", outFn => { outFn("Fight!"); });
C.tnEventsEmit("combatWin");
C.tnEventsEmit("combatStart", s => starts.push(s));
ok(wins === 1 && starts[0] === "Fight!", "combat events reach listeners (combatStart gets the output function)");

let sleeps = 0;
C.tnEvents.on("sleep", () => { sleeps++; });
C._time = 5000; C.tnEventsSleep(); C.tnEventsSleep(); C._time = 5300; C.tnEventsSleep();
eq(sleeps, 2, "sleep: once per night (4 game hours, flags.TN_EVENTS_LAST_SLEEP)");

let wakeFn = 0;
C.tnEvents.queueWake("Night one.");
C.tnEvents.queueWake("Night two.");
C.tnEvents.queueWake(() => { wakeFn++; return true; });
C._main = 0;
ok(C.tnEventsWake() === true && W.out.join("") === "Night one.\n\nNight two." && W.buttons[0].caption === "Next", "wake: queued texts on one screen with Next");
ok(C.flags.TN_EVENTS_WAKE === undefined, "wake: text queue cleared from the save");
W.buttons[0].fn();
ok(C._main === 1, "wake: Next returns to mainGameMenu");
ok(C.tnEventsWake() === true && wakeFn === 1, "wake: queued function runs and takes the screen");
eq(C.tnEventsWake(), false, "wake: empty queue leaves mainGameMenu alone");

let second = null;
C.tnEvents.on("vendorMenu", (v, add) => { if (v === "jade") add("Mine", () => {}, "Mine", "first"); }, { priority: 10 });
C.tnEvents.on("vendorMenu", (v, add) => { second = add("Other", () => {}, "x", "y"); }, { priority: 90 });
W.buttons.length = 0;
C.tnEventsVendorMenu("jade", 3, () => {});
ok(W.buttons.length === 1 && W.buttons[0].slot === 3 && W.buttons[0].caption === "Mine" && second === false, "vendorMenu: first listener gets the reserved slot");

const repl = () => {};
const rfn = (slot, cap) => cap === "Swap" ? { caption: "Swapped", fn: repl } : null;
C.tnEvents.on("button", rfn);
const d = C.tnEventsButton(1, "Swap", () => {});
ok(d && d.caption === "Swapped" && d.fn === repl, "button: replacement decision passed through");
eq(C.tnEventsButton(1, "Other", () => {}), null, "button: null when no listener decides");
C.tnEvents.off("button", rfn);

// ---------------------------------------------------------------------------
// TN_MenuKit
// ---------------------------------------------------------------------------
const K = C.tnMenuKit;
const html = K.page(K.heading("Settings") + K.check("on", true, "Feature on", "A note.") + K.choose("rate", "Rate:", [[0, "Off"], [35, "Some"]], 35) + K.sub("more", false, K.check("x", false, "Extra")));
ok(html.indexOf("<input type=\"checkbox\"") >= 0 && html.indexOf("<select") >= 0 && html.indexOf("\n") < 0 && html.indexOf("data-mod-act") < 0,
    "menukit: checkbox + select rows, no newlines, no action buttons");
ok(K.esc("<a&b>") === "&lt;a&amp;b>", "menukit: esc escapes & and <");
// bind: fake DOM elements
const els = [];
const mkEl = (key, type, val) => ({ getAttribute: a => a === "data-tn-mk" ? key : null, type, checked: !!val, value: String(val), _h: {}, addEventListener(ev, fn) { this._h[ev] = fn; } });
els.push(mkEl("on", "checkbox", true), mkEl("rate", "select-one", 35));
const root = { querySelectorAll: () => els, querySelector: () => null };
const got = {};
K.bind(root, { on: v => { got.on = v; }, rate: v => { got.rate = v; } });
els[0].checked = false; els[0]._h.change && els[0]._h.change();
els[1].value = "0"; els[1]._h.change && els[1]._h.change();
ok(got.on === false && String(got.rate) === "0", "menukit: bind passes checkbox/select changes to handlers");

// ---------------------------------------------------------------------------
// TN_Items
// ---------------------------------------------------------------------------
let used = 0;
const Pill = C.tnItems.defineConsumable({ className: "TnMyModPill", shortName: "MyPill", longName: "a blue pill", description: "a blue pill",
    tooltip: "Blue.", price: 100, use: pc => { used++; return true; } });
ok(typeof Pill === "function" && C.Serialization.RegisteredClasses.TnMyModPill === Pill, "items: consumable class registered under its name");
const pill = new Pill();
eq([pill.getClassName(), pill.shortName, pill.basePrice], ["TnMyModPill", "MyPill", 100], "items: consumable fields");
ok(C.tnItems.defineConsumable({ className: "TnMyModPill", shortName: "Other", price: 1 }) === Pill, "items: an existing registration is reused");
const Coat = C.tnItems.defineWearable({ className: "TnMyModCoat", slot: "ARMOR", shortName: "Coat", longName: "a coat", description: "a coat",
    tooltip: "Warm.", price: 500, stats: { defense: 3, evasion: 1 }, resist: { freezing: 15 } });
const coat = new Coat();
eq([coat.type, coat.defense, coat.evasion, coat.resistances.freezing.resistanceValue], ["ARMOR", 3, 1, 15], "items: wearable slot, stats, resistances");
ok(String(C.tnItems.give(Pill, "one pill")).indexOf("Added") === 0 && C.pc.inventory.storage.length === 1, "items: give inserts into the inventory");

// catalog on a fresh world (the vendor slot above is already taken by the test listener)
const WC = makeWorld();
LIBS.forEach(f => WC.load(f));
WC.flush(50);
const CC = WC.ctx;
const A = CC.tnItems.defineConsumable({ className: "TnMyModA", shortName: "A", longName: "item a", description: "item a", tooltip: "A.", price: 10, use: () => true });
const B = CC.tnItems.defineConsumable({ className: "TnMyModB", shortName: "B", longName: "item b", description: "item b", tooltip: "B.", price: 20, use: () => true });
CC.tnItems.catalog.vendor("jade", { caption: "My Catalog", tip: "Things.", intro: () => "Pick a set." });
CC.tnItems.catalog.add({ vendor: "jade", series: "Set One", id: "a", name: "Kit A", level: 1, stock: () => [A, B], priceLine: "10 credits" });
CC.tnItems.catalog.add({ vendor: "jade", series: "Set Two", id: "b", name: "Kit B", level: 99, stock: () => [B] });
WC.buttons.length = 0;
CC.tnEventsVendorMenu("jade", 2, () => {});
ok(WC.buttons.length === 1 && WC.buttons[0].caption === "My Catalog", "catalog: caller's caption on the vendor button");
WC.buttons[0].fn();
ok(WC.buttons.some(b => b.caption === "Set One") && !WC.buttons.some(b => b.caption === "Set Two") && WC.buttons.some(b => b.slot === 14), "catalog: series list hides entries above the player's level, has Back");
WC.buttons.find(b => b.caption === "Set One").fn();
WC.buttons.find(b => b.caption === "Kit A").fn();
ok(CC._shop && CC._shop.items.length === 2 && CC._shop.items[0] === A, "catalog: entry opens showShop with its stock");
const buy = [B];
CC.tnEventsShopList("jade", buy);
ok(buy.indexOf(A) < 0, "catalog: catalogued items stay out of the vendor's Buy list");

// ---------------------------------------------------------------------------
// TN_BodyTF
// ---------------------------------------------------------------------------
C.flags = {}; C.pc = makePc();
C.tnBodyTF.owner("my_mod", { snapshotFlag: "TN_MYMOD_SNAP", markingsFlag: "TN_MYMOD_MARKS", active: () => true });
const target = {
    parts: [
        { part: "ears", type: "TYPE_LAPINE", flags: ["FLAG_FURRED"] },
        { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
        { part: "fur", color: "white" },
        { part: "horns", count: 2, length: 3 },
        { part: "markings", color: "grey", areas: ["chest", "feet"] },
        { part: "build", tallness: [66, 70], tone: [40, 60], thickness: [30, 50] },
        { part: "vagina", type: "TYPE_LAPINE" }
    ],
    text: { ears: () => "Your ears grow long. <b>You now have bunny ears!</b>" }
};
const start = body(C.pc);
C.tnBodyTF.snapshot(C.pc, "my_mod");
ok(!!C.flags.TN_MYMOD_SNAP && C.tnBodyTF.hasSnapshot("my_mod"), "bodytf: snapshot stored in the caller's flag");
const r1 = C.tnBodyTF.step(C.pc, target, 2, "my_mod");
ok(r1.messages.length === 2 && r1.messages[0].indexOf("bunny ears") >= 0 && C.pc.earType === "TYPE_LAPINE", "bodytf: step makes at most max changes, uses the caller's text");
let n = 1, r;
do { r = C.tnBodyTF.step(C.pc, target, 2, "my_mod"); n++; } while (!r.complete && n < 30);
ok(r.complete && C.tnBodyTF.isComplete(C.pc, target, "my_mod"), "bodytf: complete after " + n + " steps");
ok(C.pc.horns === 2 && C.pc.hornLength === 3 && C.pc.furColor === "white" && C.pc.tallness >= 66, "bodytf: horns, fur colour, build reached");
eq(JSON.parse(C.flags.TN_MYMOD_MARKS), { color: "grey", areas: ["chest", "feet"] }, "bodytf: markings in the caller's flag");
ok(C.tnEventsAppearance(C.pc, true).indexOf("Your white fur gives way to grey on your chest and your feet.") >= 0, "bodytf: markings line through the appearance event");
ok(C.tnBodyTF.revert(C.pc, "my_mod"), "bodytf: revert");
eq(body(C.pc), start, "bodytf: revert restores the starting body");
ok(!C.flags.TN_MYMOD_SNAP && !C.flags.TN_MYMOD_MARKS, "bodytf: snapshot and markings cleared");
eq(C.tnBodyTF.PARTS && Object.keys(C.tnBodyTF.PARTS).length, 19, "bodytf: 19 part kinds");
C.flags = {}; C.pc = makePc();
const scaly = { parts: [{ part: "skin", type: "SKIN_TYPE_SCALES", flags: [] }, { part: "scales", color: "teal" }, { part: "markings", color: "gold", areas: ["chest"] }] };
for (let i = 0; i < 5; i++) C.tnBodyTF.step(C.pc, scaly, 3, "my_mod");
eq(C.tnBodyTF.markingsLine(C.pc, "my_mod"), " Your teal scales give way to gold on your chest.", "bodytf: markings line on scales (plural verb)");
C.tnBodyTF.revert(C.pc, "my_mod");

// ---------------------------------------------------------------------------
// TN_Mind
// ---------------------------------------------------------------------------
C.flags = {}; C.pc = makePc();
const m = C.tnMind.meter({ flag: "TN_MYMOD_HOLD", milestoneFlag: "TN_MYMOD_SEEN", tiers: [{ at: 25, name: "a" }, { at: 50, name: "b" }] });
m.add(30);
eq([m.get(), C.flags.TN_MYMOD_HOLD, m.tier().name], [30, 30, "a"], "mind: meter add + tier, stored in the caller's flag");
eq(m.milestone({ 25: "one", 50: "two" }), "one", "mind: milestone 25");
eq(m.milestone({ 25: "one", 50: "two" }), "", "mind: a milestone fires once");
m.add(500); eq(m.get(), 100, "mind: meter clamps to max");
m.set(-9); eq(m.get(), 0, "mind: meter clamps to min");
const pb = m.pushBack(C.pc, { dayFlag: "TN_MYMOD_DAY" });
ok(typeof pb.ok === "boolean" && m.pushBack(C.pc, { dayFlag: "TN_MYMOD_DAY" }).already === true, "mind: push back once per game day");

const card = { locks: { hard: true }, lines: { greet: { low: ["quiet hello"], high: ["loud hello"], final: ["we are one"] }, bye: ["bye"] } };
let isFinal = false;
const mind = C.tnMind.register("my_mod", {
    meter: { flag: "TN_MYMOD_DOM" }, active: () => true, enabled: () => true, card: () => card, isFinal: () => isFinal, rate: () => 100,
    locks: { when: () => mind.meter.get() >= 50, card: () => card, title: "Not Now", fallback: "No." }
});
eq([mind.stage(), mind.line("greet")], ["low", "quiet hello"], "mind: low stage line");
mind.meter.set(60);
eq([mind.stage(), mind.line("greet")], ["high", "loud hello"], "mind: high stage at 50+");
isFinal = true; eq(mind.line("greet"), "we are one", "mind: final stage"); isFinal = false;
ok(mind.say("bye").indexOf("bye") >= 0 && mind.say("bye").indexOf("italic") >= 0, "mind: say gives an italic aside");
const said = [];
mind.chatter("bye", s => said.push(s), 2);
ok(said.length === 1 && mind.meter.get() === 62, "mind: chatter speaks at the rate and adds the ambient amount");
const cruel = function () { addHard(1); }, kind = function () { addNice(1); }, mixed = function () { addHard(1); addNice(1); };
const lk = C.tnEventsButton(2, "Kick him", cruel);
ok(lk && lk.title === "Not Now", "mind: a choice of the forbidden leaning is disabled");
eq(C.tnEventsButton(2, "Help", kind), null, "mind: other leanings stay open");
eq(C.tnEventsButton(2, "Both", mixed), null, "mind: mixed handlers stay open");
eq(C.tnEventsButton(14, "Kick him", cruel), null, "mind: slot 14 never locked");
eq(C.tnEventsButton(2, "Leave", cruel), null, "mind: exits never locked");
mind.meter.set(10);
eq(C.tnEventsButton(2, "Kick him", cruel), null, "mind: no lock while when() is false");

// end states
const fin = { perk: "Changed", perkTip: "Changed.", stats: { reflexesRaw: 2, aimRaw: 1 }, personality: -30, text: pc => "Done, " + pc.short + "." };
const before = [C.pc.reflexesRaw, C.pc.aimRaw, C.pc.personality];
C.tnMind.applyFinal(C.pc, fin, "TN_MYMOD_FINAL");
ok(C.pc.reflexesRaw === before[0] + 2 && C.pc.personality === 20 && C.pc.perks.indexOf("Changed") >= 0, "mind: applyFinal adds stats, personality, perk");
C.tnMind.undoFinal(C.pc, "TN_MYMOD_FINAL", "Changed");
eq([C.pc.reflexesRaw, C.pc.aimRaw, C.pc.personality, C.pc.perks.length], before.concat([0]), "mind: undoFinal reverses exactly");
C.pc.personality = 10;
C.tnMind.applyFinal(C.pc, fin, "TN_MYMOD_FINAL");
C.tnMind.undoFinal(C.pc, "TN_MYMOD_FINAL", "Changed");
eq(C.pc.personality, 10, "mind: undo restores a clamped personality change exactly");
let held = 0, purged = 0, let_go = 0;
W.buttons.length = 0;
C.tnMind.warnScene({ text: "Last chance.", onHold: () => { held++; return "held"; }, onPurge: () => { purged++; return "purged"; }, onLetGo: () => { let_go++; } });
eq(W.buttons.filter(b => !b.disabled).map(b => b.caption).sort(), ["Hold On", "Let Go", "Purge"], "mind: warn scene offers Hold On / Purge / Let Go");
W.buttons.find(b => b.caption === "Let Go").fn();
ok(let_go === 1, "mind: Let Go runs the caller's ending");
C._badEnd = false;
C.tnMind.takeover({ pages: [() => "page one", () => "page two"], n: 0, pc: C.pc });
ok(W.out.join("").indexOf("page one") >= 0, "mind: takeover shows page one");
W.buttons.find(b => b.caption === "Next").fn();
ok(W.out.join("").indexOf("page two") >= 0 && C._badEnd === true, "mind: last page shows and ends in badEnd");

// libraries load without TN_Events
const W3 = makeWorld();
LIBS.filter(f => f !== "TN_Events_v3.4.js").forEach(f => W3.load(f));
W3.flush(1000);
ok(W3.ctx.tnBodyTF && W3.ctx.tnMind && W3.ctx.tnItems && W3.ctx.tnMenuKit, "BodyTF / Items / Mind / MenuKit load without TN_Events");

console.log((fail ? "FAILED" : "OK") + ": " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
