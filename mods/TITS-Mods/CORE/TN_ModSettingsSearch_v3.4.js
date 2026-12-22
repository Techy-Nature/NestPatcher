/* TN Mod Settings Search for Trials in Tainted Space (Modv3.4).
   Adds a search box to the top of Options > TN Mod Settings (desktop) and
   Options > Android Mods (Android), pinned in the panel's header so it stays in view
   while the list scrolls.
   - Type to narrow the list. Every word you type has to match somewhere in a mod's
     name, author, description or the words on its settings page (labels, buttons,
     drop-down choices, notes), so "crew gender" finds Crew Party's varmint gender setting.
   - Mods whose name matches come first. Under each other match, up to three lines from
     its settings page show what matched.
   - Settings → (or Enter for the top match) opens that mod's page as usual, and the
     first line there that matches gets an outline and scrolls into view.
   - ← All mods brings the list back with your search still in it. Closing the panel
     clears it.
   Needs TN_Desktop_Menu (desktop) or AndroidModMenu (Android). It changes no game file
   and no setting, so it can be added or removed at any time. Colors are the game's own
   (Options > Color Scheme, Custom Theme included). */
(function () {
    "use strict";
    if (window.tnModSettingsSearch) return; // the file was listed twice

    var PANEL_IDS = ["tn-desktop-mods-panel", "kitty-android-mods-panel"];
    var STYLE_ID = "tn-mod-search-style";
    // fromSearch: the open mod page came from a search, so ← All mods restores it.
    var state = { query: "", fromSearch: false, fromName: "", pending: null };

    function log(message) {
        try { if (typeof window.tnDebugLog === "function") window.tnDebugLog("[Mod Search] " + message); } catch (err) {}
    }

    function findPanel() {
        for (var i = 0; i < PANEL_IDS.length; i++) {
            var el = document.getElementById(PANEL_IDS[i]);
            if (el && el.isConnected) return el;
        }
        return null;
    }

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
            ".tn-mod-search-hit{outline:2px solid var(--focusColor,#00F5EF) !important;outline-offset:3px;border-radius:3px;}";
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

    function isListPanel(panel, head) {
        var close = head && head.querySelector("button");
        return !!(close && /^\s*Close/i.test(close.textContent || ""));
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
        ensureStyle();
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
        log("search ready, " + cards.length + " mods listed");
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
        ensureStyle();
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
        log("pointed at a match on " + pending.name);
    }

    function check() {
        var panel = findPanel();
        if (!panel) { state.fromSearch = false; state.fromName = ""; state.query = ""; state.pending = null; return; }
        if (panel.__tnSearchDone) return;
        panel.__tnSearchDone = true;
        var head = panel.firstElementChild;
        if (!head || head.tagName === "SECTION") return;
        try {
            if (isListPanel(panel, head)) {
                if (!state.fromSearch) state.query = "";
                state.fromSearch = false;
                state.pending = null;
                setupList(panel, head);
            } else {
                // A button on the page redraws it; the search is kept while it's the same mod.
                var title = head.querySelector("h2");
                if (!state.pending && !(title && norm(title.textContent) === state.fromName)) state.fromSearch = false;
                pointAtMatch(panel, head);
            }
        } catch (err) {
            console.warn("[TN Mod Settings Search]", err);
            log("error: " + err);
        }
    }

    function start() {
        if (!document.body) return;
        // The menus add their panel straight to the page body.
        new MutationObserver(check).observe(document.body, { childList: true });
        check();
    }

    window.tnModSettingsSearch = { version: "3.4", refresh: check, settingsLines: settingsLines };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
    console.info("[TN Mod Settings Search] Ready: search box in Options > TN Mod Settings / Android Mods");
})();
