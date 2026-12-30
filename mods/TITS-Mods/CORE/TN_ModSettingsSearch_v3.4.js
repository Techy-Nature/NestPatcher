/* TN Mod Settings Search for Trials in Tainted Space (Modv3.5).
   The search box is now built into the mod menus themselves (AndroidModMenu_v2.9.js on Android,
   TN_Desktop_Menu_v2.9.js on desktop), so it shows whenever the mod list is drawn, with or
   without this file. This file is kept only so the CORE folder and the patchers stay as they
   are; it does nothing else. It is safe to keep or delete.
   Before 3.5.0 this file added the box by watching for the menu's panel, and if the CORE folder
   didn't make it into a build (older patchers skip it), there was no search at all. */
(function () {
    "use strict";
    if (window.tnModSettingsSearch) return; // the file was listed twice
    var VERSION = "3.5.0";
    window.tnModSettingsSearch = { version: VERSION, builtIntoMenus: true };
    console.info("[TN Mod Settings Search] " + VERSION + ": the search box is part of the mod menus now; this file does nothing else.");
})();
