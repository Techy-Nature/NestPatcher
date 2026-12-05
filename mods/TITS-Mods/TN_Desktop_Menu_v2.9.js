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

    function closePanel() {
        if (panel) panel.remove();
        panel = null;
        if (row) row.classList.remove("tn-selected");
    }

    function openPanel(id) {
        ensureStyle();
        closePanel();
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
        document.body.appendChild(panel);
    }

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
