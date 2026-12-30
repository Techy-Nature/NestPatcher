/* Android Mod Menu for Trials in Tainted Space.
   Native sidebar detection revision 2.
   Revision 3: the panel can always be closed: tap "Android Mods" again, tap anywhere
   outside the panel, or press Escape / Android Back. The header (with Close) stays
   pinned to the top while the panel scrolls.
   Other mods call registerModMenu({ id, name, author, description, getHtml, onBind, onAct }).
   Runtime toggles require supportsToggle:true AND mod-side isTnModEnabled(id) guards.
   The list and each page use the game's text pane and button grid.
   Modv2.4: Android only. On desktop (Windows, Linux, Mac, browser) the menu refuses to
   start. On Android it sets window.tnModMenuActive = true (tnModMenuKind "android").
   Other TN mods only touch a menu while window.tnModMenuActive === true, and use their
   default settings otherwise.
   Modv2.5: on desktop, TN_Desktop_Menu is the menu instead (settings, no on/off switches).
   Modv2.9: the panel and the TN DEBUG log use the game's color theme (Options > Color Scheme, Custom
   Theme included). Colors are the game's CSS variables, so a theme change shows at once.
   Modv3.2: quick switches under Debug Mode. A mod adds { id, name, text, get(), set(on) } to
   window.tnQuickSwitches and gets a one-tap On/Off row there (Hide Nude Pictures). */
(function () {
    // Already running (the file was listed twice): don't start a second copy.
    if (window.tnModMenuKind === "android") return;
    // TN rename migration (2026-10-29). Our mods used to share the KITTY_ / kitty
    // names with another Kitty mod pack. They now use TN_ / tn. This copies old
    // settings and save flags across once, and never overwrites a TN value or
    // deletes the old one, so the other pack keeps working if it is installed.
    (function migrateKittyToTn() {
        try {
            var ls = window.localStorage, keys = [];
            for (var i = 0; i < ls.length; i++) keys.push(ls.key(i));
            keys.forEach(function (key) {
                if (!/^kitty[.\-]/.test(key)) return;
                var next = 'tn' + key.slice(5);
                if (ls.getItem(next) !== null) return;
                var value = ls.getItem(key);
                // The mod toggle list is keyed by mod id, and those ids were renamed too.
                if (key === 'kitty.modMenu.enabled.v1') {
                    try {
                        var old = JSON.parse(value || '{}'), moved = {};
                        Object.keys(old).forEach(function (id) {
                            moved[id.replace(/^kitty(?=[.\-])/, 'tn')] = old[id];
                        });
                        value = JSON.stringify(moved);
                    } catch (err) {}
                }
                ls.setItem(next, value);
            });
        } catch (err) { console.warn('[TN] Settings migration skipped', err); }

        // Save flags: check whenever a save is loaded or a new game starts.
        var OLD_FLAG = /^KITTY_(SHELLY_|STELLA_|STEPH_|ZHENIYA_|PREG_|CREW_MULT$)/;
        var lastFlags = null;
        function migrateFlags() {
            var f = window.flags;
            if (!f || typeof f !== 'object' || f === lastFlags) return;
            lastFlags = f;
            var moved = 0;
            Object.keys(f).forEach(function (key) {
                if (!OLD_FLAG.test(key)) return;
                var next = 'TN_' + key.slice(6);
                if (f[next] === undefined) { f[next] = f[key]; moved++; }
            });
            if (moved) console.info('[TN] Copied ' + moved + ' old KITTY_ save flags to TN_');
        }
        setInterval(function () { try { migrateFlags(); } catch (err) {} }, 500);
    })();

    // Android check (Modv2.4). The save migration above still runs everywhere,
    // because it only copies old flags and keeps saves working on any system.
    // Everything below (Options > Android Mods, TN DEBUG, the shared mod
    // functions) is Android only.
    function isAndroid() {
        try {
            var nav = window.navigator || {};
            var ua = String(nav.userAgent || '');
            // The desktop game is an Electron app. Never Android, whatever else it says.
            if (/Electron\//i.test(ua)) return false;
            if (window.process && window.process.versions && window.process.versions.electron) return false;
            if (window.cordova && /android/i.test(String(window.cordova.platformId || ''))) return true;
            if (window.device && /android/i.test(String(window.device.platform || ''))) return true;
            if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function' &&
                window.Capacitor.getPlatform() === 'android') return true;
            if (nav.userAgentData && /android/i.test(String(nav.userAgentData.platform || ''))) return true;
            return /Android/i.test(ua);
        } catch (err) { return false; }
    }
    if (!isAndroid()) {
        // TN_Desktop_Menu may already have said yes; only say no if nothing has.
        if (window.tnModMenuActive !== true) window.tnModMenuActive = false;
        console.info('[Android Mods] Not running on Android, so the Android mod menu stays off. ' +
            'On desktop, TN_Desktop_Menu gives the settings pages. You can take AndroidModMenu out of enabled.txt on desktop.');
        return;
    }

    var menus = [];
    var pageId = "";
    var indexPage = 0;
    var enabledCache = {};
    var STORAGE_KEY = "tn.modMenu.enabled.v1";

    // Preferences are device-wide. Actual disabling requires each mod to opt in
    // and check isTnModEnabled(id) before performing its effects.
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
        if (saved && typeof saved === "object" && !Array.isArray(saved)) enabledCache = saved;
    } catch (err) { console.warn("[TN] Cannot read mod toggle preferences", err); }

    function isModEnabled(id) { return enabledCache[id] !== false; }
    function setModEnabled(id, enabled) {
        var entry = byId(id);
        if (!entry || !entry.supportsToggle) return false;
        var next = !!enabled;
        var previous = isModEnabled(id);
        if (previous === next) return true;
        if (typeof entry.onEnabledChange === "function") {
            try {
                if (entry.onEnabledChange(next, previous) === false) return false;
            } catch (err) {
                console.error("[TN] Toggle failed for", id, err);
                return false;
            }
        }
        enabledCache[id] = next;
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(enabledCache)); }
        catch (err) { console.warn("[TN] Preferences could not be saved", err); }
        return true;
    }

    function esc(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function byId(id) {
        for (var i = 0; i < menus.length; i++) {
            if (menus[i] && menus[i].id === id) return menus[i];
        }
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
        if (spec.fillMenu) entry.fillMenu = spec.fillMenu;
        // A setting is meaningful only when the mod actually honors this state.
        if (typeof spec.supportsToggle === "boolean") entry.supportsToggle = spec.supportsToggle;
        if (typeof spec.onEnabledChange === "function") entry.onEnabledChange = spec.onEnabledChange;
        if (!existing) menus.push(entry);
        return entry;
    }

    function header(title) {
        if (typeof blockHeader === "function") return blockHeader(title);
        return "<b>" + esc(title) + "</b>\n\n";
    }

    function begin() {
        if (typeof clearOutput === "function") clearOutput();
        if (typeof clearBust === "function") clearBust();
        if (typeof clearName === "function") clearName();
        if (typeof clearMenu === "function") clearMenu();
    }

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

    function openIndex(page) {
        if (typeof page === "number") indexPage = Math.max(0, page);
        var pageSize = 11;
        var pages = Math.max(1, Math.ceil(menus.length / pageSize));
        indexPage = Math.min(indexPage, pages - 1);
        pageId = "";
        begin();
        var body = header("Mod Menu");
        body += "Only mods registered with this menu appear below. Runtime toggles work only with mods explicitly designed to honor them; to completely remove a patch, disable it in enabled.txt and rebuild the APK.";
        body += "\n\nPage " + (indexPage + 1) + " / " + pages;
        if (!menus.length) body += "\n\nNo mods have registered a menu yet.";
        var start = indexPage * pageSize;
        var end = Math.min(start + pageSize, menus.length);
        for (var i = start; i < end; i++) {
            var spec = menus[i];
            body += "\n\n<b>" + esc(spec.name || spec.id) + "</b>";
            if (spec.author) body += " by " + esc(spec.author);
            body += spec.supportsToggle ? (isModEnabled(spec.id) ? " — <b>Enabled</b>" : " — <b>Disabled</b>") : " — Toggle unavailable";
            if (spec.description) body += "\n" + esc(spec.description);
        }
        output(body);
        for (var j = start; j < end; j++) {
            (function (item, slot) {
                addButton(slot, item.name || item.id, function () { openPage(item.id); }, item.name || item.id, item.description || "Open this mod's page.");
            })(menus[j], j - start);
        }
        if (indexPage > 0) addButton(11, "Previous", function () { openIndex(indexPage - 1); });
        if (indexPage < pages - 1) addButton(12, "Next", function () { openIndex(indexPage + 1); });
        addButton(14, "Back", function () {
            if (typeof showMainMenu === "function") showMainMenu(true);
            else mainGameMenu();
        }, "Back", "Return to the main menu.");
    }

    function openPage(id) {
        pageId = id;
        var spec = byId(id);
        begin();
        var title = (spec && spec.name) || "Mod settings";
        var inner = "";
        if (!spec) inner = "That mod menu is not loaded.";
        else if (typeof spec.getHtml === "function") {
            try { inner = spec.getHtml() || ""; } catch (err) {
                console.error("[TN] mod menu getHtml", id, err);
                inner = "This page failed to draw.";
            }
        }
        if (spec && !inner && typeof spec.fillMenu !== "function") inner = "This mod has not added any settings.";
        if (spec) inner = (spec.supportsToggle ?
            "<b>Status: " + (isModEnabled(id) ? "Enabled" : "Disabled") + "</b>\n\n" :
            "<i>This mod does not support runtime enable/disable.</i>\n\n") + inner;
        var pulled = pullButtons(inner);
        output(header(title) + pulled.html);
        pulled.buttons.forEach(function (btn, index) {
            if (index > 12) return;
            addButton(index, btn.label, function () {
                if (btn.open) {
                    openPage(btn.open);
                    return;
                }
                if (!spec || typeof spec.onAct !== "function") return;
                var refresh = false;
                try { refresh = !!spec.onAct(btn.act, null, spec); }
                catch (err) { console.error("[TN] mod menu onAct", id, err); }
                if (refresh) openPage(id);
            }, btn.label, btn.label);
        });
        if (spec && typeof spec.fillMenu === "function") {
            try { spec.fillMenu(); } catch (err) { console.error("[TN] mod menu fillMenu", id, err); }
        }
        if (spec && spec.supportsToggle) {
            addButton(13, isModEnabled(id) ? "Disable Mod" : "Enable Mod", function () {
                if (setModEnabled(id, !isModEnabled(id))) openPage(id);
                else openPage(id);
            }, "Toggle mod", "Change this mod's runtime enabled state.");
        }
        addButton(14, "Back", function () { openIndex(); }, "Back", "Return to the mod list.");
        if (spec && typeof spec.onBind === "function") {
            var host = document.getElementById("mainText");
            try { spec.onBind(host, spec); } catch (err) { console.error("[TN] mod menu onBind", id, err); }
        }
    }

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

    function gameLoaded() {
        try { return typeof getGameState === "function" && !!getGameState(); }
        catch (err) { return false; }
    }

    function enterFromMenu(next) {
        try {
            if (gameLoaded() && window.ui && typeof ui.returnFromElement === "function") ui.returnFromElement(true);
        } catch (err) {}
        next();
    }

    // Android Options category. The game's Options page does not use the
    // story text pane; consequently openIndex() cannot be its page renderer.
    // This self-contained panel keeps Options content and gameplay buttons intact.
    var sidebarPanel = null;
    var sidebarRow = null;

    // Mobile-only-friendly diagnostics; the floating DEBUG button opens the log.
    var tnLog = [];
    // The search box in the mod list (makeModSearch, near the end of this file).
    var modSearch = makeModSearch(tnDebug);
    var debugRoot = null;
    var lastScanState = '';
    // The diagnostic overlay is opt-in and independent of mod enable/disable.
    var DEBUG_STORAGE_KEY = 'tn.androidMods.debugMode.v1';
    var debugEnabled = false;
    try { debugEnabled = window.localStorage.getItem(DEBUG_STORAGE_KEY) === 'true'; }
    catch (err) { console.warn('[Android Mods] Could not load debug preference', err); }

    function setDebugEnabled(value) {
        debugEnabled = !!value;
        try { window.localStorage.setItem(DEBUG_STORAGE_KEY, String(debugEnabled)); }
        catch (err) { console.warn('[Android Mods] Could not save debug preference', err); }
        if (debugEnabled) ensureDebug();
        else if (debugRoot) {
            debugRoot.remove();
            debugRoot = null;
        }
    }
    function tnDebug(message) {
        var entry = new Date().toLocaleTimeString() + '  ' + message;
        tnLog.push(entry);
        if (tnLog.length > 100) tnLog.shift();
        console.info('[Android Mods debug] ' + message);
        if (debugRoot) {
            var list = debugRoot.querySelector('#tn-debug-lines');
            if (list) { list.textContent = tnLog.join('\n'); list.scrollTop = list.scrollHeight; }
        }
    }
    // Modv2.9: colors come from the game's Color Scheme (Options), so the menu matches
    // whatever theme is picked, Custom Theme included, and changes the moment it changes.
    var TN_ON = 'var(--highlightColor,#8D31B0)', TN_OFF = 'var(--paleColor,#53677B)';
    function ensureThemeStyle() {
        if (document.getElementById('tn-android-mods-theme')) return;
        var style = document.createElement('style');
        style.id = 'tn-android-mods-theme';
        var P = '#kitty-android-mods-panel';
        style.textContent =
            P + ' input,' + P + ' select,' + P + ' textarea{background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);border-radius:4px;font:inherit;}' +
            P + ' input:focus,' + P + ' select:focus,' + P + ' textarea:focus{outline:2px solid var(--focusColor,#00F5EF);}' +
            P + ' button:not(:disabled):hover,' + P + ' button:focus-visible{outline:2px solid var(--focusColor,#00F5EF);}' +
            P + ' a{color:var(--hyperlinkColor,#D982EF);}' +
            '.tn-mods-selected{outline:2px solid var(--focusColor,#00F5EF);}';
        (document.head || document.documentElement).appendChild(style);
    }
    function ensureDebug() {
        if (!debugEnabled || !document.body || (debugRoot && debugRoot.isConnected)) return;
        debugRoot = null;
        var root = document.createElement('aside');
        root.id = 'tn-debug-widget';
        root.style.cssText = 'position:fixed;z-index:2147483646;bottom:100px;right:10px;font:13px sans-serif;color:var(--textColor,#fff);max-width:min(90vw,440px);';
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.textContent = 'TN DEBUG';
        toggle.style.cssText = 'display:block;margin-left:auto;background:var(--highlightColor,#8D31B0);color:var(--textColor,#fff);border:2px solid var(--focusColor,#00F5EF);border-radius:7px;padding:8px 10px;font:600 12px sans-serif;';
        var detail = document.createElement('div');
        detail.style.cssText = 'display:none;margin-top:5px;background:var(--foregroundColorB,#2C3649);border:1px solid var(--paleColor,#53677B);border-radius:6px;padding:9px;box-shadow:0 4px 14px var(--shadowColor,#202735);';
        var label = document.createElement('div');
        label.textContent = 'Android Mods diagnostics';
        label.style.cssText = 'font-weight:bold;margin-bottom:6px;';
        var pre = document.createElement('pre');
        pre.id = 'tn-debug-lines';
        pre.style.cssText = 'overflow:auto;max-height:40vh;white-space:pre-wrap;overflow-wrap:anywhere;font:11px monospace;margin:0 0 8px;';
        pre.textContent = tnLog.join('\n');
        var copy = document.createElement('button');
        copy.type = 'button';
        copy.textContent = 'Select log';
        copy.style.cssText = 'padding:6px;background:var(--paleColor,#53677B);color:var(--textColor,#fff);border:0;border-radius:4px;';
        copy.addEventListener('click', function () {
            var area = document.createElement('textarea');
            area.value = tnLog.join('\n');
            area.style.cssText = 'display:block;width:100%;height:110px;margin-top:8px;color:var(--textColor,#fff);background:var(--foregroundColorA,#333E52);border:1px solid var(--paleColor,#53677B);';
            detail.appendChild(area);
            area.focus(); area.select();
            copy.disabled = true;
        });
        detail.appendChild(label);
        detail.appendChild(pre);
        detail.appendChild(copy);
        toggle.addEventListener('click', function () {
            detail.style.display = detail.style.display === 'none' ? 'block' : 'none';
            pre.scrollTop = pre.scrollHeight;
        });
        root.appendChild(toggle);
        root.appendChild(detail);
        document.body.appendChild(root);
        debugRoot = root;
        tnDebug('Diagnostics active. Open Options, then tap Android Mods.');
    }
    window.tnAndroidModsDebugLog = function () { return tnLog.join('\n'); };
    // Let other mods ask whether Debug Mode is on, and add lines to the debug log.
    window.isTnDebugEnabled = function () { return debugEnabled; };
    window.tnDebugLog = function (message) { tnDebug(String(message)); };

    // Locate the game's real Options sidebar by its heading and native category
    // elements. React may replace these nodes on any render.
    function getOptionsCategories() {
        var containers = document.querySelectorAll('.sidebarDetailsContainer');
        for (var i = 0; i < containers.length; i++) {
            var root = containers[i];
            var heading = root.querySelector('.headerText');
            if (!((heading && (heading.textContent || '').includes('Options')) ||
                  (root.textContent || '').includes('Gameplay'))) continue;
            var candidates = root.querySelectorAll('.optionCategory[id^="sidebarFilter_"]');
            if (!candidates.length) continue;
            var categories = [];
            var parent = candidates[0].parentElement;
            for (var j = 0; j < candidates.length; j++) {
                if (candidates[j].parentElement === parent) categories.push(candidates[j]);
            }
            if (categories.length) return categories;
        }
        return null;
    }

    function scanState() {
        var roots = document.querySelectorAll('.sidebarDetailsContainer');
        var opts = getOptionsCategories();
        var state = 'sidebar roots=' + roots.length + ', Options categories=' + (opts ? opts.length : 0) +
            ', Android button=' + !!document.getElementById('kitty-android-options-mods');
        if (state !== lastScanState) { lastScanState = state; tnDebug(state); }
    }

    function isPanelOpen() {
        return !!(sidebarPanel && sidebarPanel.isConnected);
    }

    // keepSearch: the panel is only being redrawn (openOptionsPanel), so the search stays.
    function closeOptionsPanel(keepSearch) {
        if (sidebarPanel) sidebarPanel.remove();
        sidebarPanel = null;
        if (sidebarRow) sidebarRow.classList.remove('tn-mods-selected');
        if (keepSearch !== true) modSearch.reset();
    }

    // Tapping "Android Mods" toggles the panel instead of only opening it.
    function toggleOptionsPanel() {
        if (isPanelOpen()) {
            tnDebug('Panel closed from the Android Mods button');
            closeOptionsPanel();
        } else {
            openOptionsPanel();
        }
    }

    // Close when tapping anywhere outside the panel (and outside the Android Mods
    // button, which has its own toggle). The debug overlay doesn't count as outside.
    // Registered once, in the capture phase, so it runs before React handlers that
    // might re-render or stop the event.
    var outsideCloseBound = false;
    function bindOutsideClose() {
        if (outsideCloseBound) return;
        outsideCloseBound = true;
        function onOutside(event) {
            if (!isPanelOpen()) return;
            var target = event.target;
            if (!target || !target.isConnected) return; // panel re-rendered underneath the tap
            if (sidebarPanel.contains(target)) return;
            var row = document.getElementById('kitty-android-options-mods');
            if (row && row.contains(target)) return;
            if (debugRoot && debugRoot.contains(target)) return;
            tnDebug('Panel closed by tapping outside');
            closeOptionsPanel();
        }
        document.addEventListener('pointerdown', onOutside, true);
        document.addEventListener('keydown', function (event) {
            if (!isPanelOpen()) return;
            if (event.key === 'Escape' || event.key === 'Esc' || event.key === 'GoBack' || event.key === 'BrowserBack') {
                event.preventDefault();
                event.stopPropagation();
                tnDebug('Panel closed with ' + event.key);
                closeOptionsPanel();
            }
        }, true);
        // Cordova fires "backbutton" for the Android Back gesture/button.
        document.addEventListener('backbutton', function (event) {
            if (!isPanelOpen()) return;
            if (event && event.preventDefault) event.preventDefault();
            if (event && event.stopImmediatePropagation) event.stopImmediatePropagation();
            tnDebug('Panel closed with Android Back');
            closeOptionsPanel();
        }, true);
    }

    function openOptionsPanel(id) {
        tnDebug('Open panel requested: ' + (id || 'all mods'));
        sidebarRow = document.getElementById('kitty-android-options-mods');
        if (!sidebarRow || !sidebarRow.isConnected) {
            tnDebug('ERROR: button missing or detached before opening');
            console.warn('[Android Mods] Button was replaced before panel could open');
            return;
        }
        closeOptionsPanel(true);
        modSearch.prepare();
        var sidebar = sidebarRow.getBoundingClientRect();
        var panel = document.createElement('section');
        panel.id = 'kitty-android-mods-panel';
        panel.setAttribute('aria-label', 'Android Mods settings');
        panel.style.cssText = 'position:fixed;z-index:2147483000;left:' + Math.ceil(sidebar.right + 14) +
            'px;right:14px;top:51px;bottom:92px;overflow:auto;padding:18px;' +
            'background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);border-radius:8px;box-sizing:border-box;' +
            'border:1px solid var(--paleColor,#53677B);box-shadow:0 4px 20px var(--shadowColor,#202735);font:inherit;';
        ensureThemeStyle();
        sidebarPanel = panel;
        sidebarRow.classList.add('tn-mods-selected');
        document.body.appendChild(panel);
        tnDebug('Panel mounted; left=' + panel.style.left + ', width=' + panel.getBoundingClientRect().width + ', mod count=' + menus.length);

        var head = document.createElement('div');
        // Pinned to the top of the scrolling panel so Close is always reachable.
        head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-18px -18px 14px;' +
            'padding:14px 18px;position:sticky;top:-18px;z-index:2;background:var(--foregroundColorB,#2C3649);border-bottom:1px solid var(--paleColor,#53677B);' +
            'border-radius:8px 8px 0 0';
        var heading = document.createElement('h2');
        heading.textContent = id ? ((byId(id) || {}).name || id) : 'Android Mods';
        heading.style.cssText = 'margin:0;color:var(--textColor,#fff);font-size:23px';
        head.appendChild(heading);
        var back = document.createElement('button');
        back.textContent = id ? '← All Mods' : 'Close ✕';
        back.setAttribute('aria-label', id ? 'Back to all mods' : 'Close Android Mods');
        back.style.cssText = 'padding:9px 16px;border:0;border-radius:5px;background:var(--highlightColor,#8D31B0);color:var(--textColor,#fff);font:inherit;cursor:pointer';
        back.addEventListener('click', function () { if (id) openOptionsPanel(); else closeOptionsPanel(); });
        head.appendChild(back);
        panel.appendChild(head);

        var intro = document.createElement('p');
        intro.textContent = 'Switches apply only to mods that support runtime disabling. Existing save progress and previous transformations are not undone. Tap outside this panel or tap Android Mods again to close it.';
        intro.style.cssText = 'margin:0 0 18px;color:var(--textColor,#fff);opacity:.85';
        panel.appendChild(intro);
        // First-party Debug Mode setting belongs to Android Mods, not the registered mod list.
        if (!id) {
            var debugCard = document.createElement('section');
            debugCard.style.cssText = 'background:var(--foregroundColorA,#333E52);border-radius:7px;margin:0 0 12px;padding:15px;box-sizing:border-box;';
            var debugTitle = document.createElement('div');
            debugTitle.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
            var debugName = document.createElement('strong');
            debugName.textContent = 'Debug Mode';
            debugName.style.fontSize = '18px';
            debugTitle.appendChild(debugName);
            var debugToggle = document.createElement('button');
            debugToggle.type = 'button';
            debugToggle.textContent = debugEnabled ? 'On — Turn off' : 'Off — Turn on';
            debugToggle.setAttribute('aria-pressed', String(debugEnabled));
            debugToggle.style.cssText = 'padding:10px 14px;border:0;border-radius:5px;color:var(--textColor,#fff);font:inherit;cursor:pointer;background:' + (debugEnabled ? TN_ON : TN_OFF);
            debugToggle.addEventListener('click', function () {
                setDebugEnabled(!debugEnabled);
                debugToggle.textContent = debugEnabled ? 'On — Turn off' : 'Off — Turn on';
                debugToggle.setAttribute('aria-pressed', String(debugEnabled));
                debugToggle.style.background = debugEnabled ? TN_ON : TN_OFF;
                tnDebug('Debug Mode ' + (debugEnabled ? 'enabled' : 'disabled'));
            });
            debugTitle.appendChild(debugToggle);
            debugCard.appendChild(debugTitle);
            var debugDescription = document.createElement('p');
            debugDescription.textContent = 'Show the floating TN DEBUG log for troubleshooting. Off by default; saved on this device.';
            debugDescription.style.cssText = 'margin:9px 0 0;color:var(--textColor,#fff);opacity:.85';
            debugCard.appendChild(debugDescription);
            panel.appendChild(debugCard);
            // Quick switches other mods put in window.tnQuickSwitches ({ id, name, text, get(), set(on) }),
            // one tap away under Debug Mode (Hide Nude Pictures uses this).
            (Array.isArray(window.tnQuickSwitches) ? window.tnQuickSwitches : []).forEach(function (q) {
                if (!q || !q.id || typeof q.get !== 'function' || typeof q.set !== 'function') return;
                var qCard = document.createElement('section');
                qCard.style.cssText = 'background:var(--foregroundColorA,#333E52);border-radius:7px;margin:0 0 12px;padding:15px;box-sizing:border-box;';
                var qTitle = document.createElement('div');
                qTitle.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
                var qName = document.createElement('strong');
                qName.textContent = q.name || q.id;
                qName.style.fontSize = '18px';
                qTitle.appendChild(qName);
                var qToggle = document.createElement('button');
                qToggle.type = 'button';
                function qDraw() {
                    var on = false;
                    try { on = !!q.get(); } catch (err) {}
                    qToggle.textContent = on ? 'On — Turn off' : 'Off — Turn on';
                    qToggle.setAttribute('aria-pressed', String(on));
                    qToggle.style.cssText = 'padding:10px 14px;border:0;border-radius:5px;color:var(--textColor,#fff);font:inherit;cursor:pointer;background:' + (on ? TN_ON : TN_OFF);
                }
                qToggle.addEventListener('click', function () {
                    try { q.set(!q.get()); } catch (err) { tnDebug('Quick switch failed for ' + q.id + ': ' + err); }
                    qDraw();
                });
                qDraw();
                qTitle.appendChild(qToggle);
                qCard.appendChild(qTitle);
                if (q.text) {
                    var qDesc = document.createElement('p');
                    qDesc.textContent = q.text;
                    qDesc.style.cssText = 'margin:9px 0 0;color:var(--textColor,#fff);opacity:.85';
                    qCard.appendChild(qDesc);
                }
                panel.appendChild(qCard);
            });
        }
        var visible = id ? [byId(id)].filter(Boolean) : menus.slice();
        if (!visible.length) {
            var empty = document.createElement('p');
            empty.textContent = 'No mods have registered with this menu yet.';
            panel.appendChild(empty);
        }
        visible.forEach(function (mod) {
            var card = document.createElement('section');
            card.style.cssText = 'background:var(--foregroundColorA,#333E52);border-radius:7px;margin:0 0 12px;padding:15px;box-sizing:border-box;';
            var title = document.createElement('div');
            title.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
            var name = document.createElement('strong');
            name.textContent = mod.name || mod.id;
            name.style.fontSize = '18px';
            title.appendChild(name);
            var toggle = document.createElement('button');
            var active = isModEnabled(mod.id);
            toggle.textContent = !mod.supportsToggle ? 'No runtime toggle' : active ? 'Enabled — Disable' : 'Disabled — Enable';
            toggle.disabled = !mod.supportsToggle;
            toggle.style.cssText = 'padding:10px 14px;border:0;border-radius:5px;color:var(--textColor,#fff);font:inherit;' +
                'background:' + (mod.supportsToggle ? active ? TN_ON : TN_OFF : TN_OFF + ';opacity:.6') +
                ';cursor:' + (mod.supportsToggle ? 'pointer' : 'default') + ';';
            if (mod.supportsToggle) toggle.addEventListener('click', function () {
                setModEnabled(mod.id, !isModEnabled(mod.id));
                openOptionsPanel(id);
            });
            title.appendChild(toggle);
            card.appendChild(title);
            if (mod.description) {
                var desc = document.createElement('p');
                desc.textContent = mod.description;
                desc.style.cssText = 'margin:9px 0 0;color:var(--textColor,#fff);opacity:.85';
                card.appendChild(desc);
            }
            if (!id && (mod.getHtml || mod.fillMenu)) {
                var details = document.createElement('button');
                details.textContent = 'Settings →';
                details.style.cssText = 'margin-top:10px;border:0;background:transparent;color:var(--hyperlinkColor,#D982EF);font:inherit;cursor:pointer';
                details.addEventListener('click', function () { openOptionsPanel(mod.id); });
                card.appendChild(details);
            }
            if (id && typeof mod.getHtml === 'function') {
                try {
                    var content = pullButtons(mod.getHtml() || '');
                    var detailsBody = document.createElement('div');
                    detailsBody.innerHTML = content.html;
                    card.appendChild(detailsBody);
                    content.buttons.forEach(function (choice) {
                        var action = document.createElement('button');
                        action.textContent = choice.label;
                        action.style.cssText = 'margin:8px 8px 0 0;padding:8px 12px;background:var(--paleColor,#53677B);color:var(--textColor,#fff);border:0;border-radius:5px';
                        action.addEventListener('click', function () {
                            if (choice.open) openOptionsPanel(choice.open);
                            else if (mod.onAct) {
                                try { mod.onAct(choice.act, null, mod); }
                                catch (err) { console.error('[Android Mods] action', err); }
                                openOptionsPanel(id);
                            }
                        });
                        card.appendChild(action);
                    });
                    if (mod.onBind) mod.onBind(detailsBody, mod);
                } catch (err) { console.error('[Android Mods] Settings error:', err); }
            }
            panel.appendChild(card);
        });
        modSearch.attach(panel, head, !id);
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


    function attachOptionsSidebarButton() {
        scanState();
        var categories = getOptionsCategories();
        if (!categories) {
            if (sidebarRow && !sidebarRow.isConnected) closeOptionsPanel();
            sidebarRow = null;
            return;
        }
        var parent = categories[0].parentElement;
        var existing = parent.querySelector('#kitty-android-options-mods');
        if (existing) {
            sidebarRow = existing;
            return;
        }
        // Same native element/class construction as the working Save Editor.
        // No cloning, modifying, or otherwise touching Haptics.
        var row = document.createElement('div');
        row.id = 'kitty-android-options-mods';
        row.className = 'optionCategory';
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        row.setAttribute('aria-label', 'Android Mods');
        var label = document.createElement('span');
        label.textContent = 'Android Mods';
        row.appendChild(label);
        row.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            tnDebug('Android Mods click received');
            console.info('[Android Mods] Button clicked');
            toggleOptionsPanel();
        });
        row.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleOptionsPanel();
            }
        });
        categories[categories.length - 1].insertAdjacentElement('afterend', row);
        sidebarRow = row;
        if (!parent.__tnAndroidModsBound) {
            parent.__tnAndroidModsBound = true;
            parent.addEventListener('click', function (event) {
                if (sidebarRow && !sidebarRow.contains(event.target)) closeOptionsPanel();
            }, true);
        }
        tnDebug('Inserted independent category after ' + (categories[categories.length - 1].textContent || '').trim());
        console.info('[Android Mods] Native Options category ready');
    }

    function hookMenu() {
        var scheduled = false;
        function schedule() {
            if (scheduled) return;
            scheduled = true;
            setTimeout(function () {
                scheduled = false;
                try { attachOptionsSidebarButton(); }
                catch (error) { tnDebug('ERROR sidebar hook: ' + error); console.warn('[Android Mods] Sidebar hook', error); }
            }, 0);
        }
        function start() {
            if (!document.body) return;
            if (debugEnabled) ensureDebug();
            bindOutsideClose();
            new MutationObserver(schedule).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['class','id']});
            // Some navigation paths reuse nodes without inserting children.
            setInterval(schedule, 800);
            schedule();
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
        else start();
    }

    window.tnModMenuActive = true;
    window.tnModMenuKind = "android";
    window.isTnModEnabled = isModEnabled;
    window.setTnModEnabled = setModEnabled;
    window.registerModMenu = registerModMenu;
    window.bindModMenuFields = bindModMenuFields;
    window.listModMenus = function () { return menus.slice(); };
    window.getModMenu = byId;
    window.tnModSearch = { builtIn: true, settingsLines: modSearch.settingsLines, corePages: modSearch.corePages.slice() };
    window.openModMenu = openIndex;
    window.openModMenuPage = openPage;
    window.closeAndroidModsPanel = closeOptionsPanel;
    window.ModMenu = {
        register: registerModMenu,
        isEnabled: isModEnabled,
        setEnabled: setModEnabled,
        list: window.listModMenus,
        get: byId,
        open: openIndex,
        openPage: openPage,
        bindFields: bindModMenuFields
    };
    hookMenu();
})();
