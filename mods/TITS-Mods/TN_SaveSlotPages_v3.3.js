/* TN Save Slot Pages for Trials in Tainted Space (Modv3.3, checked against 0.9.169 and 0.9.170).
   A second page of save slots: Slots 15-28, next to the game's own Slots 1-14.

   How it looks: the Save Game and Load Game menus get two entries in their left column,
   "Slots 1-14" and "Slots 15-28" (under Autosaves and Save Slot Notice). Pick one to see
   that page. Each slot works like the game's own: Save To Slot, Load From Slot, the bin to
   delete, notes, overwrite and load prompts, keyboard and controller browsing.

   Where the saves go: slot 15 is the game's TITS_Slot_14, up to slot 28 as TITS_Slot_27,
   stored exactly where and how the game stores slots 1-14 (the GameData folder on desktop,
   the app's own storage on Android and in a browser). Slots 1-14 aren't touched or moved.
   The game's slot list (TITS_Summary) gets 14 more entries.

   Autosaves and cloud saves keep the game's 14 slots and show no page entries.

   Turned off (Android switch, or the mod menu), or the mod removed: the menus show all 28
   slots in one long list, and every one of them still saves and loads. Nothing is lost.

   Needs TN_SaveSlotPages_v3.3.mod.
   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnSaveSlotPages) return;

    var MOD_ID = "TN_SaveSlotPages";
    var NAME = "Save Slot Pages";
    var PER_PAGE = 14;           // the game's own page
    var PAGES = 2;               // Slots 1-14 and Slots 15-28
    var page = 0;                // shown page, kept while the game runs

    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function dbg(msg) {
        try { console.info("[TN] [SaveSlotPages] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[SaveSlotPages] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function total() { return PER_PAGE * PAGES; }
    function cloudOn() { return P(function () { return !!getGameOptions().cloudSaves; }, false); }
    function autosavesShown() { return P(function () { return !!window.ui.state.showAutosaveSlots; }, false); }
    // Pages apply to the game's own local slots only.
    function paged() { return modOn() && !cloudOn() && !autosavesShown(); }

    function emptySlot(idx) {
        return { idx: idx, charName: "", charGender: "", charClass: "", saveDays: 0, saveTime: "00:00",
            saveNote: null, savePlanet: "", isEmpty: true, avatar: null, version: 0 };
    }
    // The slot list always has an entry for every slot, so slot N is list[N]. Saving to slot 20
    // into a 14-entry list would leave holes (saved as null) without this. Runs even with the mod
    // switched off, so slots 15-28 saved earlier never break the list.
    function pad(list) {
        if (!Array.isArray(list)) list = [];
        var n = Math.max(total(), list.length);
        for (var i = 0; i < n; i++) {
            var s = list[i];
            if (!s || typeof s !== "object") list[i] = emptySlot(i);
            else if (s.idx === undefined) s.idx = i;
        }
        return list;
    }
    function clampPage() {
        if (page < 0 || page >= PAGES) page = 0;
        return page;
    }
    function offset() { return paged() ? clampPage() * PER_PAGE : 0; }
    function view(list) {
        if (!Array.isArray(list) || !paged()) return list;
        var off = offset();
        return list.slice(off, off + PER_PAGE);
    }
    function rangeText(p) { return "Slots " + (p * PER_PAGE + 1) + "-" + (p * PER_PAGE + PER_PAGE); }

    function setPage(p) {
        if (p === page) return;
        page = p;
        clampPage();
        var ui = window.ui;
        if (!ui) return;
        // Forget the slot picked on the other page, so Save To Slot / Load From Slot start over.
        P(function () {
            var c = document.getElementsByClassName("saveLoadContainer");
            if (c && c.length) c[0].childNodes.forEach(function (n) { if (n.className) n.className = n.className.replace(" active", ""); });
        });
        P(function () { ui.render(); });
        P(function () { if (!ui.state.showAutosaveSlots) ui.generateSaveMenuButtons(); });
        dbg("page " + (page + 1));
    }

    // Left-column entries, styled like the game's own (Autosaves, Save Slot Notice).
    function sidebar(list, React) {
        if (!paged() || !Array.isArray(list) || !React) return;
        for (var p = 0; p < PAGES; p++) {
            (function (pp) {
                var active = pp === clampPage();
                list.push(React.createElement("div", {
                    key: "tnSlotPage" + pp,
                    id: "tnSaveSlotPage_" + (pp + 1),
                    onClick: active ? null : function () { setPage(pp); },
                    className: "optionCategory" + (active ? " active" : "")
                }, React.createElement("span", null, rangeText(pp))));
            })(p);
        }
    }

    window.tnSlotPagesPad = pad;
    window.tnSlotPagesTotal = total;
    window.tnSlotPagesView = view;
    window.tnSlotPagesOffset = offset;
    window.tnSlotPagesSidebar = sidebar;

    function pageHtml() {
        var state = cloudOn() ? "Cloud saves are on, so the game's own 14 slots show (pages are for local saves)." :
            "Showing " + rangeText(clampPage()) + " in the Save/Load menu.";
        return "Adds a second page of save slots: <b>Slots 15-28</b>. Switch pages in the Save Game or Load Game menu's left column " +
            "(<b>Slots 1-14</b> / <b>Slots 15-28</b>). Slots 1-14 stay where they are.\n\n" +
            "Switched off, the menu lists all 28 slots in one long list, and they all still work.\n\n<b>Now</b>\n" + state;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "A second page of save slots (Slots 15-28) in the Save Game and Load Game menus.",
            supportsToggle: true,
            getHtml: pageHtml,
            onAct: function () { return false; }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    window.tnSaveSlotPages = {
        loaded: true,
        perPage: PER_PAGE,
        pages: PAGES,
        page: function () { return clampPage(); },
        setPage: setPage,
        _pad: pad,
        _view: view,
        _offset: offset
    };
    dbg("loaded (" + total() + " slots)");
})();
