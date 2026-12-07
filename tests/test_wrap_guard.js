#!/usr/bin/env node
// nest-guard.js (nestGuard() in loader/engine.js): tnWrap() wraps once per mark, and the watchdog
// stops two mods that keep wrapping the same function from growing the chain until the stack
// overflows. Runs the generated script in a fake window with a fake clock.
"use strict";
const vm = require("vm");
const assert = require("assert");
const E = require("../loader/engine.js");

function sandbox() {
    let now = 1000000, timers = [];
    const win = {
        console: { warn: (m) => win.__warnings.push(String(m)), log() {}, error() {} },
        __warnings: [],
        setInterval: (fn) => { timers.push(fn); return timers.length; },
        Date: { now: () => now },
    };
    win.window = win;
    vm.createContext(win);
    // The guard reads Date.now() through the global Date; give the context our clock.
    vm.runInContext("Date = window.Date;", win);
    vm.runInContext(E.makeGuard(), win);
    return {
        win,
        tick(ms) { now += ms; for (const t of timers) t(); },
        run(code) { return vm.runInContext(code, win); },
    };
}
function depth(fn) { let n = 0; for (let f = fn; typeof f === "function" && n < 100000; f = f.__tnOriginal) n++; return n; }

let ok = 0;
function check(name, cond) { assert.ok(cond, name); ok++; console.log("OK " + name); }

// 1. tnWrap wraps once per mark, even under other mods' wrappers (with or without __tnOriginal).
{
    const s = sandbox();
    s.run(`
        var printed = [];
        window.output = function (t) { printed.push(t); };
        function a() { return tnWrap(window, "output", "__tnA", function (o) { return function (t) { return o.call(this, t + "a"); }; }); }
        function b() { return tnWrap(window, "output", "__tnB", function (o) { return function (t) { return o.call(this, t + "b"); }; }); }
        for (var i = 0; i < 50; i++) { a(); b(); }
        output("x");
    `);
    check("tnWrap: two mods, 50 retries each, one wrapper each", depth(s.win.output) === 3);
    check("tnWrap: both wrappers run once", s.win.printed[0] === "xba");
    check("tnWrapped finds a mark under another wrapper", s.win.tnWrapped(s.win.output, "__tnA") && !s.win.tnWrapped(s.win.output, "__tnC"));
}

// 2. Two old-style mods that only check the top function, one without __tnOriginal: the watchdog
//    stops the loop within a minute and the chain stays short.
{
    const s = sandbox();
    s.run(`
        var printed = 0;
        window.output = function () { printed++; };
        function modA() {   // marks its wrapper, checks only the top, no __tnOriginal
            if (window.output.__tnA) return;
            var o = window.output, w = function () { return o.apply(this, arguments); };
            w.__tnA = true; window.output = w;
        }
        function modB() {   // same, with __tnOriginal
            if (window.output.__tnB) return;
            var o = window.output, w = function () { return o.apply(this, arguments); };
            w.__tnB = true; w.__tnOriginal = o; window.output = w;
        }
        window.setInterval(modA, 1000); window.setInterval(modB, 1000);
    `);
    for (let i = 0; i < 4 * 3600; i++) s.tick(1000);   // four hours, one tick a second
    const frozen = s.win.tnWrapGuard.frozen;
    check("watchdog: loop on window.output detected", frozen.length === 1 && frozen[0].name === "window.output");
    check("watchdog: marks of the mods named", frozen[0].marks.includes("__tnB"));
    check("watchdog: later replacements ignored", frozen[0].blocked > 1000);
    check("watchdog: warning logged once", s.win.__warnings.filter((m) => m.includes("window.output")).length === 1);
    s.run("printed = 0; window.output();");
    check("watchdog: output still works", s.win.printed === 1);
    // Count the wrappers one call goes through (each calls the one below with .apply). Without
    // the guard the chain gains 2 layers a second, 28,800 in four hours.
    s.run(`
        var n = 0, saved = Function.prototype.apply;
        Function.prototype.apply = function (t, a) { n++; return saved.call(this, t, a); };
        try { window.output(); } finally { Function.prototype.apply = saved; }
    `);
    const layers = s.win.n;
    check("watchdog: chain stays short (" + layers + " layers after four hours)", layers > 0 && layers < 40);
}

// 3. A function replaced now and then (every 10 s) is never frozen.
{
    const s = sandbox();
    s.run(`window.showShop = function () {}; var flip = 0;
        window.setInterval(function () { if (++flip % 10 === 0) window.showShop = function () {}; }, 1000);`);
    for (let i = 0; i < 3600; i++) s.tick(1000);
    check("watchdog: occasional replacement left alone", s.win.tnWrapGuard.frozen.length === 0);
    s.run("window.showShop = 5;");
    check("watchdog: assignments still work there", s.win.showShop === 5);
}

// 4. Prototype methods (ui and pc's classes) are watched too.
{
    const s = sandbox();
    s.run(`
        function Creature() {} Creature.prototype.orgasm = function () { return 1; };
        function PlayerCharacter() {} PlayerCharacter.prototype = Object.create(Creature.prototype);
        PlayerCharacter.prototype.constructor = PlayerCharacter;
        window.pc = new PlayerCharacter();
        window.setInterval(function () {
            var P = Creature.prototype;
            if (P.orgasm.__tnX) return;
            var o = P.orgasm, w = function () { return o.apply(this, arguments); }; P.orgasm = w;   // never marked: rewraps every tick
        }, 1000);
    `);
    for (let i = 0; i < 600; i++) s.tick(1000);
    check("watchdog: loop on a pc prototype method detected", s.win.tnWrapGuard.frozen.some((f) => f.name === "Creature.prototype.orgasm"));
    check("watchdog: the method still works", s.run("pc.orgasm()") === 1);
}

// 5. The generated file is valid on its own and safe to load twice.
{
    new Function(E.makeGuard());
    const s = sandbox();
    const first = s.win.tnWrap;
    s.run(E.makeGuard());
    check("loading the guard twice keeps the first one", s.win.tnWrap === first);
}
console.log("OK: wrap guard (" + ok + " checks)");
