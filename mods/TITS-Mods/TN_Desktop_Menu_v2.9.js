/* TN Desktop Menu for Trials in Tainted Space (Modv2.9).
   The desktop partner of AndroidModMenu. It adds "TN Mod Settings" to the game's Options
   sidebar, where every TN mod's settings page can be opened. It has NO on/off switches:
   on desktop every mod is always on (turn a mod off by putting # in front of it in
   enabled.txt and patching again).
   Desktop only. On Android it does nothing, because AndroidModMenu is the menu there.
   Mods register the same way as with AndroidModMenu:
     registerModMenu({ id, name, author, description, getHtml, onBind, onAct })
   Settings are saved by each mod itself, so they are the same ones it uses everywhere.
   Modv2.9: the panel uses the game's color theme (Options > Color Scheme, Custom Theme included),
   through the game's CSS variables, so a theme change shows at once.
   Modv3.2: a Debug Mode switch at the top of TN Mod Settings, like the one in Android Mods.
   Off by default, saved on this computer. While it's on, the floating TN DEBUG log shows
   (bottom right), the same as on Android: mods write to it with window.tnDebugLog().
   Mods ask for it with window.isTnDebugEnabled(); TN_DevTools uses it (DevTools window, F12).
   Modv3.2: quick switches under Debug Mode. A mod adds { id, name, text, get(), set(on) } to
   window.tnQuickSwitches and gets a one-click On/Off row there (Hide Nude Pictures). */
(function () {
    "use strict";

    function isAndroid() {
        try {
            var nav = window.navigator || {};
            var ua = String(nav.userAgent || "");
            // The desktop game is an Electron app. Never Android, whatever else it says.
            if (/Electron\//i.test(ua)) return false;
            if (window.process && window.process.versions && window.process.versions.electron) return false;
            if (window.cordova && /android/i.test(String(window.cordova.platformId || ""))) return true;
            if (window.device && /android/i.test(String(window.device.platform || ""))) return true;
            if (window.Capacitor && typeof window.Capacitor.getPlatform === "function" &&
                window.Capacitor.getPlatform() === "android") return true;
            if (nav.userAgentData && /android/i.test(String(nav.userAgentData.platform || ""))) return true;
            return /Android/i.test(ua);
        } catch (err) { return false; }
    }
    if (isAndroid()) return;
    // Already running (the file was listed twice).
    if (window.tnModMenuKind === "desktop") return;

    var menus = [];
    var panel = null;
    var row = null;
    var ROW_ID = "tn-desktop-options-mods";
    var PANEL_ID = "tn-desktop-mods-panel";

    // Debug Mode: off by default, saved on this computer.
    var DEBUG_STORAGE_KEY = "tn.desktop.debugMode.v1";
    var debugEnabled = false;
    try { debugEnabled = window.localStorage.getItem(DEBUG_STORAGE_KEY) === "true"; }
    catch (err) { console.warn("[TN Desktop Menu] Could not load the Debug Mode setting", err); }
    function setDebugEnabled(value) {
        debugEnabled = !!value;
        try { window.localStorage.setItem(DEBUG_STORAGE_KEY, String(debugEnabled)); }
        catch (err) { console.warn("[TN Desktop Menu] Could not save the Debug Mode setting", err); }
        if (debugEnabled) ensureDebug();
        else if (debugRoot) { debugRoot.remove(); debugRoot = null; }
        tnDebug("Debug Mode " + (debugEnabled ? "on" : "off"));
    }

    // The floating TN DEBUG log (shown while Debug Mode is on). Keeps the last 100 lines,
    // including the ones from before it was opened.
    var tnLog = [];
    // The search box in the mod list (makeModSearch, near the end of this file).
    var modSearch = makeModSearch(tnDebug);
    var debugRoot = null;
    function tnDebug(message) {
        var entry = new Date().toLocaleTimeString() + "  " + message;
        tnLog.push(entry);
        if (tnLog.length > 100) tnLog.shift();
        console.info("[TN] " + message);
        if (debugRoot) {
            var lines = debugRoot.querySelector("#tn-debug-lines");
            if (lines) { lines.textContent = tnLog.join("\n"); lines.scrollTop = lines.scrollHeight; }
        }
    }
    function ensureDebug() {
        if (!debugEnabled || !document.body || (debugRoot && debugRoot.isConnected)) return;
        debugRoot = null;
        var root = document.createElement("aside");
        root.id = "tn-debug-widget";
        root.style.cssText = "position:fixed;z-index:2147483646;bottom:100px;right:10px;font:13px sans-serif;color:var(--textColor,#fff);max-width:min(90vw,440px);";
        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.textContent = "TN DEBUG";
        toggle.style.cssText = "display:block;margin-left:auto;cursor:pointer;background:var(--highlightColor,#8D31B0);color:var(--textColor,#fff);border:2px solid var(--focusColor,#00F5EF);border-radius:7px;padding:8px 10px;font:600 12px sans-serif;";
        var detail = document.createElement("div");
        detail.style.cssText = "display:none;margin-top:5px;background:var(--foregroundColorB,#2C3649);border:1px solid var(--paleColor,#53677B);border-radius:6px;padding:9px;box-shadow:0 4px 14px var(--shadowColor,#202735);";
        var label = document.createElement("div");
        label.textContent = "TN mods diagnostics";
        label.style.cssText = "font-weight:bold;margin-bottom:6px;";
        var pre = document.createElement("pre");
        pre.id = "tn-debug-lines";
        pre.style.cssText = "overflow:auto;max-height:40vh;white-space:pre-wrap;overflow-wrap:anywhere;font:11px monospace;margin:0 0 8px;user-select:text;";
        pre.textContent = tnLog.join("\n");
        var copy = document.createElement("button");
        copy.type = "button";
        copy.textContent = "Copy log";
        copy.style.cssText = "padding:6px;cursor:pointer;background:var(--paleColor,#53677B);color:var(--textColor,#fff);border:0;border-radius:4px;";
        copy.addEventListener("click", function () {
            var text = tnLog.join("\n");
            function fallback() {
                var area = document.createElement("textarea");
                area.value = text;
                area.style.cssText = "display:block;width:100%;height:110px;margin-top:8px;box-sizing:border-box;color:var(--textColor,#fff);background:var(--foregroundColorA,#333E52);border:1px solid var(--paleColor,#53677B);";
                detail.appendChild(area);
                area.focus(); area.select();
            }
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function () { copy.textContent = "Copied"; }, fallback);
                    return;
                }
            } catch (err) {}
            fallback();
        });
        detail.appendChild(label);
        detail.appendChild(pre);
        detail.appendChild(copy);
        toggle.addEventListener("click", function () {
            detail.style.display = detail.style.display === "none" ? "block" : "none";
            copy.textContent = "Copy log";
            pre.scrollTop = pre.scrollHeight;
        });
        root.appendChild(toggle);
        root.appendChild(detail);
        document.body.appendChild(root);
        debugRoot = root;
        tnDebug("Diagnostics active. Debug Mode is in Options > TN Mod Settings.");
    }

    function byId(id) {
        for (var i = 0; i < menus.length; i++) if (menus[i].id === id) return menus[i];
        return null;
    }

    function registerModMenu(spec) {
        if (!spec || !spec.id) {
            console.error("registerModMenu: id is required");
            return null;
        }
        var existing = byId(spec.id);
        var entry = existing || { id: spec.id };
        entry.name = spec.name || entry.name || spec.id;
        entry.author = spec.author != null ? spec.author : (entry.author || "");
        entry.description = spec.description != null ? spec.description : (entry.description || "");
        if (spec.getHtml) entry.getHtml = spec.getHtml;
        if (spec.onBind) entry.onBind = spec.onBind;
        if (spec.onAct) entry.onAct = spec.onAct;
        // supportsToggle and onEnabledChange are ignored: there are no switches here.
        if (!existing) menus.push(entry);
        return entry;
    }

    function hasSettings(mod) { return !!(mod && typeof mod.getHtml === "function"); }

    // Every mod is always on. A request to turn one off is refused.
    function isModEnabled() { return true; }
    function setModEnabled(id, enabled) { return !!enabled; }

    function bindModMenuFields(root, attr, loadFn, saveFn) {
        if (!root || !root.querySelectorAll) return;
        var fields = root.querySelectorAll("[" + attr + "]");
        function write() {
            var cfg = (typeof loadFn === "function" ? loadFn() : {}) || {};
            for (var i = 0; i < fields.length; i++) {
                var el = fields[i];
                var key = el.getAttribute(attr);
                if (!key) continue;
                if (el.type === "checkbox") cfg[key] = !!el.checked;
                else if (el.type === "number") cfg[key] = Number(el.value);
                else cfg[key] = el.value;
            }
            if (typeof saveFn === "function") saveFn(cfg);
        }
        for (var i = 0; i < fields.length; i++) fields[i].addEventListener("change", write);
    }

    // Mods put choices in their pages as <button data-mod-act="..."> or data-mod-open.
    function pullButtons(html) {
        var buttons = [];
        var rest = String(html || "").replace(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi, function (_, attrs, text) {
            var act = /data-mod-act="([^"]*)"/.exec(attrs);
            var open = /data-mod-open="([^"]*)"/.exec(attrs);
            var label = text.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
            if (act || open) buttons.push({ act: act && act[1], open: open && open[1], label: label || "Choice" });
            return "";
        });
        return { html: rest, buttons: buttons };
    }

    function ensureStyle() {
        if (document.getElementById("tn-desktop-menu-style")) return;
        var style = document.createElement("style");
        style.id = "tn-desktop-menu-style";
        style.textContent =
            "#" + PANEL_ID + "{position:fixed;z-index:2147483000;right:14px;top:51px;bottom:92px;overflow:auto;" +
            "padding:0 18px 18px;box-sizing:border-box;border-radius:8px;background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);" +
            "border:1px solid var(--paleColor,#53677B);box-shadow:0 6px 24px var(--shadowColor,#202735);font:inherit;}" +
            "#" + PANEL_ID + " .tnd-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;" +
            "justify-content:space-between;gap:12px;margin:0 -18px 14px;padding:14px 18px;background:var(--foregroundColorB,#2C3649);" +
            "border-bottom:1px solid var(--paleColor,#53677B);}" +
            "#" + PANEL_ID + " h2{margin:0;font-size:1.4em;color:var(--textColor,#fff);}" +
            "#" + PANEL_ID + " .tnd-intro{margin:0 0 16px;opacity:.85;}" +
            "#" + PANEL_ID + " .tnd-card{background:var(--foregroundColorA,#333E52);border-radius:7px;margin:0 0 12px;padding:14px;}" +
            "#" + PANEL_ID + " .tnd-card strong{font-size:1.15em;}" +
            "#" + PANEL_ID + " .tnd-author{opacity:.7;font-size:.9em;margin-left:.4em;}" +
            "#" + PANEL_ID + " .tnd-desc{margin:8px 0 0;opacity:.85;}" +
            "#" + PANEL_ID + " .tnd-body{margin-top:10px;white-space:pre-line;}" +
            "#" + PANEL_ID + " button{font:inherit;cursor:pointer;border:0;border-radius:5px;color:var(--textColor,#fff);}" +
            "#" + PANEL_ID + " input,#" + PANEL_ID + " select,#" + PANEL_ID + " textarea{font:inherit;background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);border-radius:4px;}" +
            "#" + PANEL_ID + " a{color:var(--hyperlinkColor,#D982EF);}" +
            "#" + PANEL_ID + " .tnd-close{padding:8px 15px;background:var(--highlightColor,#8D31B0);}" +
            "#" + PANEL_ID + " .tnd-close:hover,#" + PANEL_ID + " .tnd-choice:hover{outline:2px solid var(--focusColor,#00F5EF);}" +
            "#" + PANEL_ID + " .tnd-open{margin-top:10px;padding:0;background:transparent;color:var(--hyperlinkColor,#D982EF);}" +
            "#" + PANEL_ID + " .tnd-choice{margin:8px 8px 0 0;padding:8px 12px;background:var(--paleColor,#53677B);}" +
            "#" + PANEL_ID + " .tnd-debug-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}" +
            "#" + PANEL_ID + " .tnd-debug-btn{padding:8px 14px;background:var(--paleColor,#53677B);}" +
            "#" + PANEL_ID + " .tnd-debug-btn.tnd-on{background:var(--highlightColor,#8D31B0);}" +
            "#" + PANEL_ID + " .tnd-debug-btn:hover{outline:2px solid var(--focusColor,#00F5EF);}" +
            "#" + ROW_ID + ".tn-selected{outline:2px solid var(--focusColor,#00F5EF);}";
        document.head.appendChild(style);
    }

    // The game's Options sidebar, found by its heading and its category elements.
    // React may replace these nodes on any render, so this runs again whenever the page changes.
    function getOptionsCategories() {
        var containers = document.querySelectorAll(".sidebarDetailsContainer");
        for (var i = 0; i < containers.length; i++) {
            var root = containers[i];
            var heading = root.querySelector(".headerText");
            if (!((heading && (heading.textContent || "").indexOf("Options") >= 0) ||
                  (root.textContent || "").indexOf("Gameplay") >= 0)) continue;
            var found = root.querySelectorAll('.optionCategory[id^="sidebarFilter_"]');
            if (!found.length) continue;
            var parent = found[0].parentElement, categories = [];
            for (var j = 0; j < found.length; j++) if (found[j].parentElement === parent) categories.push(found[j]);
            if (categories.length) return categories;
        }
        return null;
    }

    function isOpen() { return !!(panel && panel.isConnected); }

    // keepSearch: the panel is only being redrawn (openPanel), so the search stays.
    function closePanel(keepSearch) {
        if (panel) panel.remove();
        panel = null;
        if (row) row.classList.remove("tn-selected");
        if (keepSearch !== true) modSearch.reset();
    }

    function openPanel(id) {
        ensureStyle();
        closePanel(true);
        modSearch.prepare();
        panel = document.createElement("section");
        panel.id = PANEL_ID;
        panel.setAttribute("aria-label", "TN mod settings");
        if (row && row.isConnected) {
            panel.style.left = Math.ceil(row.getBoundingClientRect().right + 14) + "px";
            row.classList.add("tn-selected");
        } else {
            panel.style.left = "14px";
        }
        var mod = id ? byId(id) : null;

        var head = document.createElement("div");
        head.className = "tnd-head";
        var title = document.createElement("h2");
        title.textContent = mod ? (mod.name || mod.id) : "TN Mod Settings";
        head.appendChild(title);
        var close = document.createElement("button");
        close.type = "button";
        close.className = "tnd-close";
        close.textContent = mod ? "← All mods" : "Close ✕";
        close.addEventListener("click", function () { if (mod) openPanel(); else closePanel(); });
        head.appendChild(close);
        panel.appendChild(head);

        if (!mod) {
            var intro = document.createElement("p");
            intro.className = "tnd-intro";
            intro.textContent = "Settings for your TN mods. Every mod here is on. To turn a mod off, " +
                "put # in front of it in enabled.txt and patch again. Press Escape or click outside to close.";
            panel.appendChild(intro);
            panel.appendChild(debugCard());
            quickCards().forEach(function (c) { panel.appendChild(c); });
        }

        var list = mod ? [mod] : menus.filter(hasSettings).sort(function (a, b) {
            return String(a.name || a.id).localeCompare(String(b.name || b.id));
        });
        if (!list.length) {
            var empty = document.createElement("p");
            empty.textContent = "None of your mods have settings to change.";
            panel.appendChild(empty);
        }
        list.forEach(function (item) { panel.appendChild(card(item, !!mod)); });
        modSearch.attach(panel, head, !mod);
        document.body.appendChild(panel);
    }

    // ---- Mod search (the same block is in AndroidModMenu and TN_Desktop_Menu) ----------------
    // The search box at the top of the mod list, built into the menu itself: it goes in when the
    // list is drawn, so there is no watching or waiting for the panel. Every word typed has to
    // match a mod's name, author, description or the words on its settings page. Mods whose name
    // matches come first; under other matches, up to three lines from the settings page show what
    // matched. Settings → (or Enter for the top match) opens the page and outlines the first line
    // that matches; ← All mods brings the search back. Closing the panel clears it.
    // It also gives each loaded Core library a short "Core: ..." page so the search finds them, and
    // says at the top of the list when the Core libraries are missing from the build.
    function makeModSearch(log) {
        var STYLE_ID = "tn-mod-search-style";
        // fromSearch: the open mod page came from a search, so ← All mods restores it.
        // lastList: the panel last drawn was the list, so a redraw of it (a switch pressed) keeps the search.
        var state = { query: "", fromSearch: false, fromName: "", pending: null, lastList: false };

        function say(message) { try { log("[Mod Search] " + message); } catch (err) {} }
        function norm(text) { return String(text == null ? "" : text).replace(/\s+/g, " ").trim(); }
        function lower(text) { return norm(text).toLowerCase(); }
        function termsOf(query) { return lower(query).split(" ").filter(Boolean); }

        function ensureStyle() {
            if (document.getElementById(STYLE_ID)) return;
            var style = document.createElement("style");
            style.id = STYLE_ID;
            style.textContent =
                ".tn-mod-search{flex:1 0 100%;display:flex;align-items:center;gap:8px;margin-top:10px;}" +
                ".tn-mod-search input{flex:1 1 auto;min-width:0;box-sizing:border-box;padding:9px 12px;font:inherit;" +
                "background:var(--foregroundColorA,#333E52);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);border-radius:5px;}" +
                ".tn-mod-search input:focus{outline:2px solid var(--focusColor,#00F5EF);outline-offset:0;}" +
                ".tn-mod-search input::placeholder{color:var(--textColor,#fff);opacity:.55;}" +
                ".tn-mod-search button{flex:0 0 auto;padding:9px 12px;border:0;border-radius:5px;font:inherit;cursor:pointer;" +
                "background:var(--paleColor,#53677B);color:var(--textColor,#fff);}" +
                ".tn-mod-search button:hover,.tn-mod-search button:focus-visible{outline:2px solid var(--focusColor,#00F5EF);}" +
                ".tn-mod-search-count{flex:0 0 auto;opacity:.8;font-size:.9em;white-space:nowrap;}" +
                ".tn-mod-search-hits{margin:8px 0 0;padding:8px 10px;border-radius:5px;font-size:.92em;" +
                "background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff);}" +
                ".tn-mod-search-hits div{margin:2px 0;overflow-wrap:anywhere;}" +
                ".tn-mod-search-hits b{font-weight:600;opacity:.8;}" +
                ".tn-mod-search-mark{background:var(--highlightColor,#8D31B0);color:var(--textColor,#fff);border-radius:3px;padding:0 2px;}" +
                ".tn-mod-search-none{margin:6px 0 12px;opacity:.85;}" +
                ".tn-mod-search-hit{outline:2px solid var(--focusColor,#00F5EF) !important;outline-offset:3px;border-radius:3px;}" +
                ".tn-core-missing{margin:0 0 14px;padding:12px 14px;border-radius:7px;box-sizing:border-box;" +
                "background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff);border:2px solid var(--highlightColor,#8D31B0);}" +
                ".tn-core-missing p{margin:6px 0 0;}";
            (document.head || document.documentElement).appendChild(style);
        }

        // The words on a mod's settings page, as short lines. The page's HTML is read with
        // DOMParser, which loads no pictures and runs no scripts, and nothing is drawn.
        function settingsLines(spec) {
            if (!spec || typeof spec.getHtml !== "function") return [];
            var html = "";
            try { html = String(spec.getHtml() || ""); } catch (err) { return []; }
            if (!html) return [];
            var lines = [];
            function add(text) {
                text = norm(text);
                if (text.length >= 2 && lines.indexOf(text) < 0) lines.push(text);
            }
            try {
                var doc = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html");
                var junk = doc.querySelectorAll("script,style,template,noscript");
                for (var j = 0; j < junk.length; j++) junk[j].remove();
                var attrs = doc.querySelectorAll("[placeholder],[title],[aria-label]");
                for (var a = 0; a < attrs.length; a++) {
                    add(attrs[a].getAttribute("placeholder"));
                    add(attrs[a].getAttribute("title"));
                    add(attrs[a].getAttribute("aria-label"));
                }
                var walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */);
                var node;
                while ((node = walker.nextNode())) add(node.nodeValue);
            } catch (err) {
                // No DOMParser: strip the tags instead.
                String(html).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").split(/<[^>]*>/).forEach(add);
            }
            return lines;
        }

        // Text with each search word wrapped in a highlight, built without innerHTML.
        function markedText(parent, text, terms) {
            var low = text.toLowerCase(), pos = 0;
            while (pos < text.length) {
                var best = -1, len = 0;
                for (var i = 0; i < terms.length; i++) {
                    var at = low.indexOf(terms[i], pos);
                    if (at >= 0 && (best < 0 || at < best || (at === best && terms[i].length > len))) { best = at; len = terms[i].length; }
                }
                if (best < 0) { parent.appendChild(document.createTextNode(text.slice(pos))); break; }
                if (best > pos) parent.appendChild(document.createTextNode(text.slice(pos, best)));
                var mark = document.createElement("span");
                mark.className = "tn-mod-search-mark";
                mark.textContent = text.slice(best, best + len);
                parent.appendChild(mark);
                pos = best + len;
            }
        }

        // A long line is cut down to the part around its first match.
        function clip(text, terms) {
            if (text.length <= 140) return text;
            var low = text.toLowerCase(), at = -1;
            for (var i = 0; i < terms.length; i++) {
                var k = low.indexOf(terms[i]);
                if (k >= 0 && (at < 0 || k < at)) at = k;
            }
            var start = Math.max(0, (at < 0 ? 0 : at) - 50);
            var end = Math.min(text.length, start + 140);
            return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
        }

        function specsByName() {
            var map = {};
            var list = [];
            try { if (typeof window.listModMenus === "function") list = window.listModMenus() || []; } catch (err) {}
            list.forEach(function (spec) {
                if (!spec) return;
                var key = norm(spec.name || spec.id);
                if (!map[key]) map[key] = spec;
            });
            return map;
        }

        function settingsButton(card) {
            var buttons = card.querySelectorAll("button");
            for (var i = 0; i < buttons.length; i++) {
                if (/^\s*Settings/i.test(buttons[i].textContent || "")) return buttons[i];
            }
            return null;
        }

        function setupList(panel, head) {
            var specs = specsByName();
            var cards = [];
            var kids = panel.children;
            for (var i = 0; i < kids.length; i++) {
                var el = kids[i];
                if (el === head || el.tagName !== "SECTION") continue;
                var strong = el.querySelector("strong");
                var name = norm(strong ? strong.textContent : "");
                var spec = specs[name] || null;
                var desc = el.querySelector("p");
                cards.push({
                    el: el,
                    index: cards.length,
                    name: name,
                    nameL: name.toLowerCase(),
                    metaL: lower((spec && spec.author) || "") + " " + lower(desc ? desc.textContent : (spec && spec.description) || ""),
                    spec: spec,
                    lines: null, // settings words, read the first time a search needs them
                    hits: null
                });
            }
            if (!cards.length) return;
            var anchor = cards[cards.length - 1].el.nextSibling; // the cards go back before this

            var row = document.createElement("div");
            row.className = "tn-mod-search";
            var input = document.createElement("input");
            input.type = "search";
            input.placeholder = "Search mods and settings…";
            input.setAttribute("aria-label", "Search mod settings");
            input.setAttribute("autocomplete", "off");
            input.setAttribute("spellcheck", "false");
            var count = document.createElement("span");
            count.className = "tn-mod-search-count";
            count.setAttribute("aria-live", "polite");
            var clear = document.createElement("button");
            clear.type = "button";
            clear.textContent = "Clear";
            clear.setAttribute("aria-label", "Clear the search");
            row.appendChild(input);
            row.appendChild(count);
            row.appendChild(clear);
            head.style.flexWrap = "wrap";
            head.appendChild(row);

            var none = document.createElement("p");
            none.className = "tn-mod-search-none";
            none.style.display = "none";
            panel.insertBefore(none, anchor);

            function linesOf(card) {
                if (card.lines === null) {
                    card.lines = card.spec ? settingsLines(card.spec) : [];
                    card.linesL = card.lines.map(function (l) { return l.toLowerCase(); });
                    card.allL = card.linesL.join(" \n ");
                }
                return card.lines;
            }

            function apply() {
                var terms = termsOf(state.query);
                var shown = [];
                cards.forEach(function (card) {
                    if (card.hits) { card.hits.remove(); card.hits = null; }
                    if (!terms.length) { card.score = 0; shown.push(card); return; }
                    linesOf(card);
                    var everything = card.nameL + " \n " + card.metaL + " \n " + card.allL;
                    for (var t = 0; t < terms.length; t++) if (everything.indexOf(terms[t]) < 0) { card.score = -1; return; }
                    var inName = terms.filter(function (t) { return card.nameL.indexOf(t) >= 0; }).length;
                    card.score = inName === terms.length ? 3 : inName ? 2 : terms.some(function (t) { return card.metaL.indexOf(t) >= 0; }) ? 1 : 0;
                    shown.push(card);
                    if (card.score === 3) return;
                    // Settings lines that match: lines with every word first, then lines with any.
                    var picked = [];
                    [true, false].forEach(function (needAll) {
                        card.linesL.forEach(function (l, k) {
                            if (picked.length >= 3 || picked.indexOf(k) >= 0) return;
                            var ok = needAll ? terms.every(function (t) { return l.indexOf(t) >= 0; })
                                             : terms.some(function (t) { return card.nameL.indexOf(t) < 0 && l.indexOf(t) >= 0; });
                            if (ok) picked.push(k);
                        });
                    });
                    if (!picked.length) return;
                    var box = document.createElement("div");
                    box.className = "tn-mod-search-hits";
                    var label = document.createElement("b");
                    label.textContent = "In its settings:";
                    box.appendChild(label);
                    picked.forEach(function (k) {
                        var line = document.createElement("div");
                        markedText(line, clip(card.lines[k], terms), terms);
                        box.appendChild(line);
                    });
                    var open = settingsButton(card.el);
                    if (open) card.el.insertBefore(box, open); else card.el.appendChild(box);
                    card.hits = box;
                });
                shown.sort(function (a, b) { return (b.score - a.score) || (a.index - b.index); });
                cards.forEach(function (card) { card.el.style.display = card.score < 0 ? "none" : ""; });
                shown.forEach(function (card) { panel.insertBefore(card.el, none); });
                cards.forEach(function (card) { if (card.score < 0) panel.insertBefore(card.el, none); });
                if (terms.length) {
                    count.textContent = shown.length + " of " + cards.length;
                    none.style.display = shown.length ? "none" : "";
                    none.textContent = shown.length ? "" : "Nothing in your mods matches \u201c" + norm(state.query) + "\u201d.";
                } else {
                    count.textContent = "";
                    none.style.display = "none";
                }
                clear.style.display = terms.length ? "" : "none";
                panel.__tnSearchShown = shown;
            }

            input.addEventListener("input", function () { state.query = input.value; apply(); });
            input.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    event.preventDefault();
                    var shown = panel.__tnSearchShown || [];
                    for (var s = 0; s < shown.length; s++) {
                        var btn = settingsButton(shown[s].el);
                        if (btn) { btn.click(); return; }
                    }
                }
            });
            clear.addEventListener("click", function () {
                state.query = "";
                input.value = "";
                apply();
                try { input.focus(); } catch (err) {}
            });
            // Opening a mod's page from a search: remember it so the page can point at the match.
            panel.addEventListener("click", function (event) {
                var target = event.target;
                if (!target || !target.closest) return;
                var btn = target.closest("button");
                if (!btn || !/^\s*Settings/i.test(btn.textContent || "")) return;
                if (!termsOf(state.query).length) return;
                var card = null;
                for (var c = 0; c < cards.length; c++) if (cards[c].el.contains(btn)) card = cards[c];
                if (!card) return;
                state.fromSearch = true;
                state.fromName = card.name;
                state.pending = { name: card.name, terms: termsOf(state.query) };
            }, true);

            input.value = state.query;
            apply();
            say("search ready, " + cards.length + " mods listed");
        }

        // On a mod's page opened from a search, outline the first line that matches.
        function pointAtMatch(panel, head) {
            var pending = state.pending;
            state.pending = null;
            if (!pending) return;
            var title = head.querySelector("h2");
            if (title && norm(title.textContent) !== pending.name) return;
            var terms = pending.terms.filter(function (t) { return pending.name.toLowerCase().indexOf(t) < 0; });
            if (!terms.length) return;
            var best = null, bestCount = 0;
            var walker = document.createTreeWalker(panel, 4 /* NodeFilter.SHOW_TEXT */);
            var node;
            while ((node = walker.nextNode())) {
                if (head.contains(node)) continue;
                var parent = node.parentElement;
                if (!parent || parent.tagName === "STRONG" && parent.parentElement && parent.parentElement.tagName === "SECTION") continue;
                var text = (node.nodeValue || "").toLowerCase();
                var n = terms.filter(function (t) { return text.indexOf(t) >= 0; }).length;
                if (n > bestCount) { best = parent; bestCount = n; if (n === terms.length) break; }
            }
            // Option text sits inside a drop-down; point at the drop-down itself.
            if (best && best.closest) best = best.closest("select") || best.closest("label") || best;
            if (!best) return;
            best.classList.add("tn-mod-search-hit");
            try { best.scrollIntoView({ block: "center" }); } catch (err) {}
            say("pointed at a match on " + pending.name);
        }

        // ---- Core library pages ----
        var CORE_PAGES = [
            { id: "tnCoreEvents", lib: "tnEvents", name: "Core: TN Events", short: "TN Events", author: "Noah", file: "TN_Events_v3.4.mod + TN_Events_v3.4.js",
              about: "Shared game hooks as events (library). Mods listen for Appearance text, combat start, win and loss, " +
                "sleep, wake-up scenes, flight, Jade's Buy list and vendor buttons instead of each patching the same spots of the game.",
              more: "The .mod holds the game hooks; the .js is the event bus. Without the .mod the bus still loads, but nothing sends the game events." },
            { id: "tnCoreMenuKit", lib: "tnMenuKit", name: "Core: TN MenuKit", short: "TN MenuKit", author: "Noah", file: "TN_MenuKit_v3.4.js",
              about: "Settings-page helpers (library): the checkboxes, drop-downs, headings and status boxes that mods' settings pages here are built from.",
              more: "It keeps each checkbox and drop-down next to its label on both TN Mod Settings and Android Mods." },
            { id: "tnCoreItems", lib: "tnItems", name: "Core: TN Items", short: "TN Items", author: "Noah", file: "TN_Items_v3.4.js",
              about: "Save-safe custom items and a vendor catalog (library). Consumables and wearables from mods, and Jade's Specials: series, then item, then a small shop.",
              more: "Items it makes stay in saves even if a mod that sold them is taken out later." },
            { id: "tnCoreBodyTF", lib: "tnBodyTF", name: "Core: TN BodyTF", short: "TN BodyTF", author: "Noah", file: "TN_BodyTF_v3.4.js",
              about: "Body transformation from data (library): moves Steele's body toward a target a few parts at a time, through the game's own transformation checks.",
              more: "It can take a snapshot to change back to, and adds fur and scale markings the game itself doesn't have." },
            { id: "tnCoreMind", lib: "tnMind", name: "Core: TN Mind", short: "TN Mind", author: "Noah", file: "TN_Mind_v3.4.js",
              about: "Mind meter machinery (library): a per-save meter with milestones, an inner voice that comments by stage, choice locks and end states.",
              more: "Insanity & Plurapack's INS bar is the kind of thing it is for. Choice locks never block a way out of a scene." }
        ];

        function esc(text) { return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

        function corePage(page) {
            var lib = window[page.lib];
            var version = lib && lib.version ? String(lib.version) : "";
            return "<p><b>Core mod:</b> always on, and loaded before every other mod. It can't be unticked in the mod lists, " +
                "and it has no settings of its own; the mods that use it pass in everything it needs.</p>" +
                "<p>" + esc(page.more) + "</p>" +
                "<p><b>Loaded:</b> " + (version ? "version " + esc(version) : "yes") + "<br><b>File:</b> " + esc(page.file) +
                " (in the CORE folder of nestmods)</p>";
        }

        // A page for each Core library that is loaded. Runs each time the list is drawn; a page
        // already there is kept as it is (registerModMenu matches by id).
        function addCorePages() {
            if (typeof window.registerModMenu !== "function") return;
            CORE_PAGES.forEach(function (page) {
                if (!window[page.lib]) return;
                if (typeof window.getModMenu === "function" && window.getModMenu(page.id)) return;
                try {
                    window.registerModMenu({
                        id: page.id,
                        name: page.name,
                        author: page.author,
                        description: "Core library, always on. " + page.about,
                        getHtml: function () { return corePage(page); }
                    });
                } catch (err) {}
            });
        }

        var warnedMissing = false;
        // A note at the top of the list when Core libraries didn't load: the search still works,
        // but the mods that use them (and their settings) don't.
        function coreNote(panel, head) {
            var missing = CORE_PAGES.filter(function (page) { return !window[page.lib]; });
            if (!missing.length) return;
            var names = missing.map(function (page) { return page.short; });
            if (!warnedMissing) {
                warnedMissing = true;
                say("Core libraries not loaded: " + names.join(", ") + ". Put the CORE folder in nestmods and patch again.");
            }
            var box = document.createElement("div");
            box.className = "tn-core-missing";
            box.setAttribute("role", "note");
            var title = document.createElement("strong");
            title.textContent = missing.length === CORE_PAGES.length ? "The Core mods aren't in this build"
                : "Some Core mods aren't in this build";
            box.appendChild(title);
            var what = document.createElement("p");
            what.textContent = "Missing: " + names.join(", ") + ". Mods that use them (Preferences Addition, Insanity, " +
                "the Jade's Specials items and others) won't fully work.";
            box.appendChild(what);
            var fix = document.createElement("p");
            fix.textContent = "To fix it, put the CORE folder (from the mods download) inside nestmods, then patch again " +
                "with NestPatcher 2.6 or newer (Android app 1.6 or newer, Termux script v2.1 or newer). Older patchers skip the CORE folder.";
            box.appendChild(fix);
            panel.insertBefore(box, head.nextSibling);
        }

        // Before the menu lists its mods.
        function prepare() { try { addCorePages(); } catch (err) {} }

        // After the menu has drawn its panel: isList is true for the list of mods, false for one
        // mod's page.
        function attach(panel, head, isList) {
            if (!panel || !head) return;
            panel.__tnSearchDone = true; // an older Mod Settings Search file then leaves this panel alone
            ensureStyle();
            try {
                if (isList) {
                    if (!state.fromSearch && !state.lastList) state.query = "";
                    state.fromSearch = false;
                    state.lastList = true;
                    state.pending = null;
                    coreNote(panel, head);
                    setupList(panel, head);
                } else {
                    state.lastList = false;
                    // A button on the page redraws it; the search is kept while it's the same mod.
                    var title = head.querySelector("h2");
                    if (!state.pending && !(title && norm(title.textContent) === state.fromName)) state.fromSearch = false;
                    pointAtMatch(panel, head);
                }
            } catch (err) {
                console.warn("[Mod Search]", err);
                say("error: " + err);
            }
        }

        // The panel was closed (not redrawn): the next list starts with an empty search.
        function reset() { state.query = ""; state.fromSearch = false; state.fromName = ""; state.pending = null; state.lastList = false; }

        say("loaded (built into the mod menu)");
        return { prepare: prepare, attach: attach, reset: reset, settingsLines: settingsLines, corePages: CORE_PAGES };
    }
    // ---- end of mod search --------------------------------------------------------------------


    // The menu's own Debug Mode switch, above the mods.
    function debugCard() {
        var box = document.createElement("section");
        box.className = "tnd-card";
        var top = document.createElement("div");
        top.className = "tnd-debug-row";
        var name = document.createElement("strong");
        name.textContent = "Debug Mode";
        top.appendChild(name);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tnd-debug-btn";
        function draw() {
            btn.textContent = debugEnabled ? "On \u2014 Turn off" : "Off \u2014 Turn on";
            btn.setAttribute("aria-pressed", String(debugEnabled));
            btn.classList.toggle("tnd-on", debugEnabled);
        }
        btn.addEventListener("click", function () { setDebugEnabled(!debugEnabled); draw(); });
        draw();
        top.appendChild(btn);
        box.appendChild(top);
        var desc = document.createElement("p");
        desc.className = "tnd-desc";
        desc.textContent = "Shows the floating TN DEBUG log for troubleshooting, and lets the DevTools mod open " +
            "DevTools (F12). Off by default; saved on this computer.";
        box.appendChild(desc);
        return box;
    }

    // Quick switches other mods put in window.tnQuickSwitches ({ id, name, text, get(), set(on) }),
    // drawn under Debug Mode so they are one click away (Hide Nude Pictures uses this).
    function quickCards() {
        var list = Array.isArray(window.tnQuickSwitches) ? window.tnQuickSwitches : [];
        return list.filter(function (q) {
            return q && q.id && typeof q.get === "function" && typeof q.set === "function";
        }).map(function (q) {
            var box = document.createElement("section");
            box.className = "tnd-card";
            var top = document.createElement("div");
            top.className = "tnd-debug-row";
            var name = document.createElement("strong");
            name.textContent = q.name || q.id;
            top.appendChild(name);
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tnd-debug-btn";
            function draw() {
                var on = false;
                try { on = !!q.get(); } catch (err) {}
                btn.textContent = on ? "On \u2014 Turn off" : "Off \u2014 Turn on";
                btn.setAttribute("aria-pressed", String(on));
                btn.classList.toggle("tnd-on", on);
            }
            btn.addEventListener("click", function () {
                try { q.set(!q.get()); } catch (err) { console.error("[TN Desktop Menu] quick switch failed for", q.id, err); }
                draw();
            });
            draw();
            top.appendChild(btn);
            box.appendChild(top);
            if (q.text) {
                var desc = document.createElement("p");
                desc.className = "tnd-desc";
                desc.textContent = q.text;
                box.appendChild(desc);
            }
            return box;
        });
    }

    function card(mod, detailed) {
        var box = document.createElement("section");
        box.className = "tnd-card";
        var name = document.createElement("strong");
        name.textContent = mod.name || mod.id;
        box.appendChild(name);
        if (mod.author) {
            var by = document.createElement("span");
            by.className = "tnd-author";
            by.textContent = "by " + mod.author;
            box.appendChild(by);
        }
        if (mod.description) {
            var desc = document.createElement("p");
            desc.className = "tnd-desc";
            desc.textContent = mod.description;
            box.appendChild(desc);
        }
        if (!detailed) {
            var open = document.createElement("button");
            open.type = "button";
            open.className = "tnd-open";
            open.textContent = "Settings →";
            open.addEventListener("click", function () { openPanel(mod.id); });
            box.appendChild(open);
            return box;
        }
        try {
            var content = pullButtons(mod.getHtml() || "");
            var body = document.createElement("div");
            body.className = "tnd-body";
            body.innerHTML = content.html;
            box.appendChild(body);
            content.buttons.forEach(function (choice) {
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "tnd-choice";
                btn.textContent = choice.label;
                btn.addEventListener("click", function () {
                    if (choice.open) { openPanel(choice.open); return; }
                    if (typeof mod.onAct === "function") {
                        try { mod.onAct(choice.act, null, mod); }
                        catch (err) { console.error("[TN Desktop Menu] action failed for", mod.id, err); }
                    }
                    openPanel(mod.id);
                });
                box.appendChild(btn);
            });
            if (typeof mod.onBind === "function") mod.onBind(body, mod);
        } catch (err) {
            console.error("[TN Desktop Menu] settings page failed for", mod.id, err);
            var broken = document.createElement("p");
            broken.textContent = "This settings page failed to draw.";
            box.appendChild(broken);
        }
        return box;
    }

    function attachRow() {
        var categories = getOptionsCategories();
        if (!categories) {
            if (row && !row.isConnected) closePanel();
            row = null;
            return;
        }
        var parent = categories[0].parentElement;
        var existing = parent.querySelector("#" + ROW_ID);
        if (existing) { row = existing; return; }
        var item = document.createElement("div");
        item.id = ROW_ID;
        item.className = "optionCategory";
        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");
        item.setAttribute("aria-label", "TN Mod Settings");
        var label = document.createElement("span");
        label.textContent = "TN Mod Settings";
        item.appendChild(label);
        item.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            if (isOpen()) closePanel(); else openPanel();
        });
        item.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (isOpen()) closePanel(); else openPanel();
            }
        });
        categories[categories.length - 1].insertAdjacentElement("afterend", item);
        row = item;
    }

    function start() {
        if (!document.body) return;
        // Click outside the panel (and outside its sidebar entry) or press Escape to close.
        document.addEventListener("pointerdown", function (event) {
            if (!isOpen()) return;
            var target = event.target;
            if (!target || !target.isConnected || panel.contains(target)) return;
            if (row && row.contains(target)) return;
            closePanel();
        }, true);
        document.addEventListener("keydown", function (event) {
            if (isOpen() && (event.key === "Escape" || event.key === "Esc")) {
                event.preventDefault();
                event.stopPropagation();
                closePanel();
            }
        }, true);
        var scheduled = false;
        function schedule() {
            if (scheduled) return;
            scheduled = true;
            setTimeout(function () {
                scheduled = false;
                try { attachRow(); } catch (err) { console.warn("[TN Desktop Menu] Options hook", err); }
                try { if (debugEnabled) ensureDebug(); } catch (err) { console.warn("[TN Desktop Menu] TN DEBUG", err); }
            }, 0);
        }
        new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
        setInterval(schedule, 800);
        schedule();
    }

    // Shared functions, the same names AndroidModMenu uses, so mods need no changes.
    window.tnModMenuActive = true;
    window.tnModMenuKind = "desktop";
    window.registerModMenu = registerModMenu;
    window.isTnModEnabled = isModEnabled;
    window.setTnModEnabled = setModEnabled;
    window.bindModMenuFields = bindModMenuFields;
    window.listModMenus = function () { return menus.slice(); };
    window.getModMenu = byId;
    window.tnModSearch = { builtIn: true, settingsLines: modSearch.settingsLines, corePages: modSearch.corePages.slice() };
    window.openModMenu = function () { openPanel(); };
    window.openModMenuPage = function (id) { openPanel(id); };
    window.isTnDebugEnabled = function () { return debugEnabled; };
    window.tnDebugLog = function (message) { tnDebug(String(message)); };
    window.tnDesktopDebugLog = function () { return tnLog.join("\n"); };
    window.ModMenu = {
        register: registerModMenu,
        isEnabled: isModEnabled,
        setEnabled: setModEnabled,
        list: window.listModMenus,
        get: byId,
        open: window.openModMenu,
        openPage: window.openModMenuPage,
        bindFields: bindModMenuFields
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
    console.info("[TN Desktop Menu] Ready: Options > TN Mod Settings");
})();
