/* DEVToolsAndroid_v3.2.js (Modv3.2) - NestPatcher mod for Trials in Tainted Space 0.9.169. ANDROID.
   The Android partner of TN_DevTools_v3.2.mod (by jfmherokiller, NestPatcher PR 118),
   which opens Chromium's DevTools on desktop. Android has no DevTools window or F12, so
   this adds a small console inside the game instead:
     - every console message (log, info, warn, error) and every uncaught error, kept from
       the moment the game starts, including the ones from before you opened it;
     - a box to type JavaScript and run it, like the DevTools Console. Try
       pc.inventory.maxSlots or flags.TN_INV_MULT;
     - Clear and Copy buttons.
   It only shows while Debug Mode is on: Options > Android Mods > Debug Mode. Then a
   small DEV button sits in the top left corner, in the empty strip above the stats
   sidebar, across the screen from TN DEBUG and its log (bottom right). The console opens
   just right of the sidebar, so it covers neither the stats nor the TN DEBUG log. Debug
   Mode off: no button, nothing to tap. Needs AndroidModMenu (it is the menu that has
   Debug Mode).
   Fix (Dec 10): the DEV button used to sit bottom right, on top of the TN DEBUG log.
   Desktop: does nothing. Use TN_DevTools_v3.2.mod there for the real DevTools.
   Turn it off by putting # in front of DEVToolsAndroid_v3.2.js in enabled.txt and patching again.
   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";

    // The desktop game is Electron: it has the real DevTools, so stop here.
    try {
        var ua = String((window.navigator || {}).userAgent || "");
        if (/Electron\//i.test(ua)) return;
        if (window.process && window.process.versions && window.process.versions.electron) return;
    } catch (e) {}
    // Already running (the file was listed twice).
    if (window.tnDevToolsAndroid) return;

    var MAX_LINES = 500;
    var lines = [];          // { level, text, time }
    var root = null;         // the floating DEV button and its panel
    var panel = null;
    var list = null;
    var input = null;
    var history = [];
    var historyAt = 0;
    var stopped = false;

    // ---- Turning values into text ----
    function fmt(value, depth, seen) {
        depth = depth || 0;
        seen = seen || [];
        var t = typeof value;
        if (value === null) return "null";
        if (t === "undefined") return "undefined";
        if (t === "string") return depth ? JSON.stringify(value) : value;
        if (t === "number" || t === "boolean" || t === "bigint") return String(value);
        if (t === "symbol") return value.toString();
        if (t === "function") return "ƒ " + (value.name || "anonymous") + "()";
        if (value instanceof Error) return (value.stack || (value.name + ": " + value.message));
        try {
            if (typeof Node !== "undefined" && value instanceof Node) {
                if (value.nodeType === 1) {
                    return "<" + value.tagName.toLowerCase() + (value.id ? "#" + value.id : "") +
                        (value.className && typeof value.className === "string" ? "." + value.className.trim().split(/\s+/).join(".") : "") + ">";
                }
                return "#" + (value.nodeName || "node");
            }
        } catch (e) {}
        if (seen.indexOf(value) >= 0) return "[circular]";
        if (depth >= 2) return Array.isArray(value) ? "Array(" + value.length + ")" : "{…}";
        seen = seen.concat([value]);
        var pad = new Array(depth + 2).join("  ");
        var endPad = new Array(depth + 1).join("  ");
        try {
            if (Array.isArray(value)) {
                if (!value.length) return "[]";
                var items = [];
                for (var i = 0; i < value.length && i < 50; i++) items.push(pad + fmt(value[i], depth + 1, seen));
                if (value.length > 50) items.push(pad + "… " + (value.length - 50) + " more");
                return "[\n" + items.join(",\n") + "\n" + endPad + "]";
            }
            var keys = Object.keys(value);
            var name = value.constructor && value.constructor.name && value.constructor.name !== "Object" ? value.constructor.name + " " : "";
            if (!keys.length) return name + "{}";
            var parts = [];
            for (var k = 0; k < keys.length && k < 50; k++) {
                var v;
                try { v = value[keys[k]]; } catch (e) { v = "[unreadable]"; }
                parts.push(pad + keys[k] + ": " + fmt(v, depth + 1, seen));
            }
            if (keys.length > 50) parts.push(pad + "… " + (keys.length - 50) + " more");
            return name + "{\n" + parts.join(",\n") + "\n" + endPad + "}";
        } catch (e) {
            return "[" + Object.prototype.toString.call(value) + "]";
        }
    }

    function argsText(args) {
        var out = [];
        for (var i = 0; i < args.length; i++) out.push(fmt(args[i]));
        return out.join(" ");
    }

    // ---- Keeping the messages ----
    function add(level, text) {
        var entry = { level: level, text: String(text), time: new Date().toLocaleTimeString() };
        lines.push(entry);
        if (lines.length > MAX_LINES) lines.shift();
        if (list) {
            list.appendChild(row(entry));
            while (list.childNodes.length > MAX_LINES) list.removeChild(list.firstChild);
            list.scrollTop = list.scrollHeight;
        }
    }

    ["log", "info", "warn", "error", "debug"].forEach(function (level) {
        var original = console[level];
        if (typeof original !== "function") return;
        console[level] = function () {
            try { add(level === "debug" ? "log" : level, argsText(arguments)); } catch (e) {}
            return original.apply(console, arguments);
        };
    });
    window.addEventListener("error", function (event) {
        try {
            var where = event.filename ? "  (" + String(event.filename).split("/").pop() + ":" + event.lineno + ")" : "";
            add("error", "Uncaught " + (event.error ? fmt(event.error) : event.message) + where);
        } catch (e) {}
    });
    window.addEventListener("unhandledrejection", function (event) {
        try { add("error", "Uncaught (in promise) " + fmt(event.reason)); } catch (e) {}
    });

    // ---- The panel ----
    var COLORS = { log: "var(--textColor,#fff)", info: "#8fd0ff", warn: "#ffd479", error: "#ff8a8a", input: "var(--focusColor,#00F5EF)", result: "var(--textColor,#fff)" };

    function row(entry) {
        var div = document.createElement("div");
        div.style.cssText = "padding:3px 0;border-bottom:1px solid var(--paleColor,#53677B);white-space:pre-wrap;overflow-wrap:anywhere;color:" + (COLORS[entry.level] || COLORS.log) + ";";
        var prefix = entry.level === "input" ? "> " : entry.level === "result" ? "← " : "";
        div.textContent = prefix + entry.text;
        return div;
    }

    function run() {
        var code = input.value;
        if (!code.trim()) return;
        history.push(code);
        historyAt = history.length;
        input.value = "";
        add("input", code);
        var result;
        try {
            result = (0, eval)(code); // global scope, like the DevTools Console
        } catch (err) {
            add("error", fmt(err));
            return;
        }
        if (result && typeof result.then === "function") {
            add("result", "Promise (waiting…)");
            result.then(function (v) { add("result", fmt(v, 1)); }, function (e) { add("error", "Rejected: " + fmt(e)); });
        } else {
            add("result", fmt(result, typeof result === "string" ? 1 : 0));
        }
    }

    function button(text, onClick) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = text;
        b.style.cssText = "padding:7px 11px;border:0;border-radius:5px;background:var(--paleColor,#53677B);color:var(--textColor,#fff);font:600 12px sans-serif;";
        b.addEventListener("click", onClick);
        return b;
    }

    function copyLog() {
        var text = lines.map(function (l) { return l.time + " [" + l.level + "] " + l.text; }).join("\n");
        function fallback() {
            var area = document.createElement("textarea");
            area.value = text;
            area.style.cssText = "display:block;width:100%;height:110px;margin-top:8px;box-sizing:border-box;color:var(--textColor,#fff);background:var(--foregroundColorA,#333E52);border:1px solid var(--paleColor,#53677B);";
            panel.appendChild(area);
            area.focus(); area.select();
        }
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () { add("info", "Log copied (" + lines.length + " lines)."); }, fallback);
                return;
            }
        } catch (e) {}
        fallback();
    }

    function buildPanel() {
        panel = document.createElement("div");
        // Fixed on its own: left and top are set by place(), just right of the stats sidebar.
        panel.style.cssText = "display:none;position:fixed;left:10px;top:51px;width:min(94vw,560px);overflow:auto;box-sizing:border-box;background:var(--foregroundColorB,#2C3649);" +
            "border:1px solid var(--paleColor,#53677B);border-radius:7px;padding:9px;box-shadow:0 4px 14px var(--shadowColor,#202735);";
        var head = document.createElement("div");
        head.style.cssText = "display:flex;align-items:center;gap:6px;margin-bottom:6px;";
        var title = document.createElement("strong");
        title.textContent = "TN DevTools · Console";
        title.style.cssText = "flex:1;font:600 14px sans-serif;";
        head.appendChild(title);
        head.appendChild(button("Clear", function () { lines = []; list.textContent = ""; }));
        head.appendChild(button("Copy", copyLog));
        head.appendChild(button("Close", function () { panel.style.display = "none"; }));
        panel.appendChild(head);

        list = document.createElement("div");
        list.style.cssText = "overflow:auto;max-height:45vh;font:11px monospace;margin:0 0 8px;";
        lines.forEach(function (entry) { list.appendChild(row(entry)); });
        panel.appendChild(list);

        var bar = document.createElement("div");
        bar.style.cssText = "display:flex;gap:6px;align-items:flex-end;";
        input = document.createElement("textarea");
        input.rows = 2;
        input.placeholder = "JavaScript, e.g. pc.inventory.maxSlots";
        input.setAttribute("autocapitalize", "off");
        input.setAttribute("autocorrect", "off");
        input.setAttribute("spellcheck", "false");
        input.style.cssText = "flex:1;min-width:0;box-sizing:border-box;font:12px monospace;padding:6px;resize:vertical;" +
            "background:var(--foregroundColorA,#333E52);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);border-radius:4px;";
        // Enter runs (Shift+Enter for a new line); Up/Down walk earlier lines on a hardware keyboard.
        input.addEventListener("keydown", function (event) {
            event.stopPropagation(); // keep the game's own key shortcuts out of the box
            if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); run(); }
            else if (event.key === "ArrowUp" && !input.value.includes("\n") && history.length) {
                event.preventDefault();
                historyAt = Math.max(0, historyAt - 1);
                input.value = history[historyAt];
            } else if (event.key === "ArrowDown" && !input.value.includes("\n") && history.length) {
                event.preventDefault();
                historyAt = Math.min(history.length, historyAt + 1);
                input.value = history[historyAt] || "";
            }
        });
        input.addEventListener("keyup", function (event) { event.stopPropagation(); });
        input.addEventListener("keypress", function (event) { event.stopPropagation(); });
        bar.appendChild(input);
        var go = button("Run", run);
        go.style.background = "var(--highlightColor,#8D31B0)";
        bar.appendChild(go);
        panel.appendChild(bar);
        return panel;
    }

    function show() {
        if (root && root.isConnected) return;
        if (!document.body) return;
        root = document.createElement("aside");
        root.id = "tn-devtools-widget";
        // Top left, across the screen from TN DEBUG (bottom right). place() fine-tunes it.
        root.style.cssText = "position:fixed;z-index:2147483646;top:6px;left:10px;color:var(--textColor,#fff);font:13px sans-serif;";
        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.textContent = "DEV";
        toggle.setAttribute("aria-label", "TN DevTools console");
        toggle.style.cssText = "display:block;background:var(--highlightColor,#8D31B0);color:var(--textColor,#fff);border:2px solid var(--focusColor,#00F5EF);border-radius:7px;padding:6px 10px;font:600 12px sans-serif;line-height:1.2;";
        toggle.addEventListener("click", function () {
            var open = panel.style.display === "none";
            panel.style.display = open ? "block" : "none";
            if (open) { place(); list.scrollTop = list.scrollHeight; }
        });
        root.appendChild(toggle);
        root.appendChild(buildPanel());
        document.body.appendChild(root);
        place();
    }

    // The game's stats sidebar on the left (level, stats, minimap, Z X C V).
    function sidebarBox() {
        try {
            var bar = document.querySelector(".leftSideBar");
            if (!bar) return null;
            var box = bar.getBoundingClientRect();
            return box.width > 0 && box.height > 0 ? box : null;
        } catch (e) { return null; }
    }

    // The button goes in the empty strip above the sidebar (the game leaves about 50px
    // there). If the sidebar starts too high for that, it goes at the top just right of
    // the sidebar instead. The console opens right of the sidebar, under the strip, so
    // it never covers the stats, the minimap (the Fly mod's wings button) or Z X C V,
    // and stays clear of the TN DEBUG log on the right.
    function place() {
        if (!root) return;
        var bar = sidebarBox();
        var toggle = root.firstChild;
        var tall = toggle ? toggle.offsetHeight || 32 : 32;
        var left = 10, top = 6;
        if (bar) {
            if (bar.top >= tall + 8) {
                left = Math.max(4, Math.round(bar.left) + 6);
                top = Math.max(2, Math.round((bar.top - tall) / 2));
            } else {
                left = Math.ceil(bar.right) + 8;
            }
        }
        root.style.left = left + "px";
        root.style.top = top + "px";
        if (!panel) return;
        var panelLeft = bar ? Math.ceil(bar.right) + 14 : 10;
        var panelTop = Math.max(51, top + tall + 6);
        var room = (window.innerWidth || 800) - panelLeft - 14;
        panel.style.left = panelLeft + "px";
        panel.style.top = panelTop + "px";
        panel.style.width = Math.max(240, Math.min(560, room)) + "px";
        panel.style.maxHeight = Math.max(160, (window.innerHeight || 600) - panelTop - 12) + "px";
    }

    function hide() {
        if (root) root.remove();
        root = panel = list = input = null;
    }

    // Debug Mode is the Android Mods setting. Off, or no Android Mods menu: no button.
    function debugOn() {
        try {
            return window.tnModMenuActive === true && window.tnModMenuKind === "android" &&
                typeof window.isTnDebugEnabled === "function" && !!window.isTnDebugEnabled();
        } catch (e) { return false; }
    }

    function tick() {
        if (stopped) return;
        if (window.tnModMenuKind === "desktop") { stopped = true; hide(); return; }
        if (debugOn()) { show(); place(); } else if (root) hide();
    }
    window.addEventListener("resize", function () { place(); });
    setInterval(tick, 1000);
    tick();

    window.tnDevToolsAndroid = {
        lines: function () { return lines.slice(); },
        open: function () { if (debugOn()) { show(); panel.style.display = "block"; } }
    };
})();
