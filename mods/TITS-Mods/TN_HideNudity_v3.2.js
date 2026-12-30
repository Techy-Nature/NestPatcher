/* TN Hide Nudity for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   One switch that hides nude pictures, for playing where other people can see the screen.
   It is OFF until you turn it on, so the game looks the same as before.

   Where the switch is:
   - Options > TN Mod Settings (desktop) or Options > Android Mods: "Hide Nude Pictures",
     right under Debug Mode at the top, one tap to turn it on or off.
   - Desktop: Ctrl+Shift+H turns it on or off from anywhere in the game.
   - Saved on this device (localStorage "tn.hideNudity.v1"), not in your save file, so it
     applies to every save and you don't need a game loaded to change it.

   What it hides while it's on:
   - Character pictures (busts) that are nude: the game's art has a clothed and a nude version
     of most characters (bianca / bianca_nude). The clothed one shows instead, by the same
     artist when there is one. A nude picture with no clothed version shows the game's plain
     grey default picture. Topless and cum-covered versions count as nude.
   - Your own Steele: the clothed picture shows, never the nude one (also with Nude Player
     Image installed, and with a custom nude picture you uploaded).
   - Scene pictures (the game's inline CG art): every one shows the game's plain default
     picture, because almost all of them are sex scenes. Scene videos (4 in 0.9.169) become an
     empty video box; their Gallery thumbnail shows the plain default picture.
   - Ship posters: the game files them as scene (CG) art too. The two with no nudity, the
     Squirrel Girl poster and the Steele Tech poster, keep their own art in Decorations and on
     your ship. The other posters (Juice (C), Mindfuck, Bullstud, Kally, Kiro, Obedience and the
     Zaibatsu ones) are hidden like scene pictures. The settings page has a Show or Hide button
     for each poster. Amber's model of your ship uses your ship's picture, which is never hidden.
   - Pictures that mods add the game's custom-picture way (Azra No Cock's edited art, the
     Shelly and Azra pregnancy pictures): nude ones switch to her clothed picture.
   - The same pictures in the game's Gallery and in fights.
   - "Every character picture" (a choice on the settings page) goes further: every NPC
     picture becomes the plain default picture, nude or not. Steele keeps the clothed one.
   - Recent pictures (settings page): the last 12 pictures shown, each with a Hide button, for
     a character whose normal picture is already bare (some creatures have no clothed art).
     Hidden ones show the plain default picture while the switch is on.

   What it can't hide: the words of a scene (only pictures change); a picture you open
   yourself from the Gallery's Custom slot; pictures a mod draws in its own window without
   the game's picture list. Turning the switch off brings the pictures back on the next page.

   Console: tnHideNudity.status(), tnHideNudity.set(true | false), tnHideNudity.toggle(),
            tnHideNudity.level("nude" | "all"), tnHideNudity.hide("name", true | false),
            tnHideNudity.map("BIANCA_NUDE"), tnHideNudity.posters(),
            tnHideNudity.poster("name", true | false).

   Written by Claude at TechyNest's behest. */
(function () {
    "use strict";
    if (window.tnHideNudity) return;

    var MOD_ID = "TN_HideNudity";
    var NAME = "Hide Nude Pictures";
    var STORE = "tn.hideNudity.v1";
    var IMAGE_MODULE = 37127;   // the game's picture list (name, artist, tags, paths)
    var VIDEO_MODULE = 92483;   // the game's video list
    var NUDE_WORDS = { nude: true, naked: true, topless: true };
    var LATE_NUDE_WORDS = { cum: true, cumflated: true };   // only after the first word (callgirl_cum, not cum_withdrawal_laquine)
    var RECENT_MAX = 12;

    function dbg(msg) {
        try { console.info("[TN] [HideNudity] " + msg); } catch (e) {}
        try { if (typeof window.tnDebugLog === "function") window.tnDebugLog("[HideNudity] " + msg); } catch (e) {}
    }

    // ---------------------------------------------------------------- settings (this device)
    var settings = { on: false, level: "nude", hidden: {}, posters: {} };
    try {
        var saved = JSON.parse(window.localStorage.getItem(STORE) || "{}");
        if (saved && typeof saved.on === "boolean") settings.on = saved.on;
        if (saved && saved.level === "all") settings.level = "all";
        if (saved && saved.hidden && typeof saved.hidden === "object") {
            Object.keys(saved.hidden).forEach(function (k) { if (saved.hidden[k] === true) settings.hidden[k] = true; });
        }
        if (saved && saved.posters && typeof saved.posters === "object") {
            Object.keys(saved.posters).forEach(function (k) { if (typeof saved.posters[k] === "boolean") settings.posters[k] = saved.posters[k]; });
        }
    } catch (err) {}
    function save() { try { window.localStorage.setItem(STORE, JSON.stringify(settings)); } catch (err) {} }
    function active() { return settings.on === true; }

    // ---------------------------------------------------------------- the game's picture lists
    function webpackRequire() {
        var chunks = window.webpackChunktits_html || self.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        try { chunks.push([["tn-hide-nudity-" + Date.now()], {}, function (r) { req = r; }]); }
        catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    function isPictureList(x) {
        return Array.isArray(x) && x.length > 0 && x[0] && typeof x[0].name === "string" &&
            x[0].paths && typeof x[0].paths === "object" && Array.isArray(x[0].tags);
    }
    function unwrap(x) { return x && !Array.isArray(x) && Array.isArray(x["default"]) ? x["default"] : x; }
    var lists = { images: null, videos: null };
    function findLists() {
        if (lists.images) return true;
        var req = webpackRequire();
        if (!req) return false;
        var img = null, vid = null;
        try { img = unwrap(req(IMAGE_MODULE)); } catch (err) {}
        try { vid = unwrap(req(VIDEO_MODULE)); } catch (err) {}
        function hasName(list, name) { return list.some(function (e) { return e && e.name === name; }); }
        function isVideoList(list) { return isPictureList(list) && typeof list[0].paths.processed === "string"; }
        if (!isPictureList(img) || !hasName(img, "defaultbust")) img = null;
        if (!isVideoList(vid)) vid = null;
        if (!img || !vid) {
            // A game update moved the modules: look through the loaded ones.
            var cache = req.c || {};
            Object.keys(cache).forEach(function (id) {
                var ex = null;
                try { ex = unwrap(cache[id] && cache[id].exports); } catch (err) { return; }
                if (!isPictureList(ex)) return;
                if (!img && hasName(ex, "defaultbust")) img = ex;
                else if (!vid && isVideoList(ex)) vid = ex;
            });
        }
        lists.images = img;
        lists.videos = vid;
        if (img) index();
        return !!img;
    }

    var byName = {};
    function index() {
        byName = {};
        lists.images.forEach(function (e) {
            if (!e || typeof e.name !== "string") return;
            var k = e.name.toLowerCase();
            (byName[k] || (byName[k] = [])).push(e);
        });
    }
    function hasTag(e, t) { return !!(e && Array.isArray(e.tags) && e.tags.indexOf(t) !== -1); }
    function tokens(name) { return String(name || "").toLowerCase().split(/[_\s]+/).filter(Boolean); }
    function nudeWord(t, i) { return NUDE_WORDS[t] === true || (i > 0 && LATE_NUDE_WORDS[t] === true); }
    function nudeName(name) { return tokens(name).some(nudeWord); }
    function nudeEntry(e) {
        if (!e) return false;
        if (nudeName(e.name)) return true;
        return /\b(nude|naked|topless)\b/i.test(String(e.title || ""));
    }
    function clothedEntries(name) {
        return (byName[name] || []).filter(function (e) {
            return !nudeEntry(e) && hasTag(e, "NPC") && !hasTag(e, "CG") && e.paths && !settings.hidden[name];
        });
    }
    // Ship posters: the game files them as CG (scene) art (buni_poster, cumjuiceposter,
    // kallyposter, ...). The ones in SAFE_POSTERS have no nudity, so they keep their own picture;
    // the rest are hidden unless you show one on the settings page (settings.posters).
    var SAFE_POSTERS = { buni_poster: true, steeletechposter: true };
    function posterEntry(e) {
        return !!(e && typeof e.name === "string" && hasTag(e, "CG") && !hasTag(e, "Utility") &&
            /poster/i.test(e.name + " " + String(e.title || "")) && !nudeEntry(e));
    }
    function posterShown(low) {
        if (Object.prototype.hasOwnProperty.call(settings.posters, low)) return settings.posters[low] === true;
        return SAFE_POSTERS[low] === true;
    }
    function posterList() {
        if (!lists.images) return [];
        return lists.images.filter(posterEntry);
    }
    function customPicture(name) {
        try {
            var f = window.flags;
            return !!(f && f.artistOverrides && f.pathOverrides && f.pathOverrides[name] &&
                ["custom", "alternate"].indexOf(f.artistOverrides[name]) !== -1);
        } catch (err) { return false; }
    }

    // The clothed name for a nude one: drop the nude words, then shorter and shorter
    // (kiro_lg_1_nude -> kiro_lg_1 -> kiro_lg -> kiro), then the character's own name.
    function clothedName(name, character, allowCustom) {
        var low = String(name || "").toLowerCase();
        var parts = tokens(low).filter(function (t, i) { return !nudeWord(t, i); });
        var tries = [];
        for (var n = parts.length; n >= 1; n--) tries.push(parts.slice(0, n).join("_"));
        if (character) tries.push(String(character).toLowerCase().replace(/[^a-z0-9-]+/g, "_").replace(/^_|_$/g, ""));
        for (var i = 0; i < tries.length; i++) {
            var c = tries[i];
            if (!c || c === low || settings.hidden[c]) continue;
            if (clothedEntries(c).length) return c;
            if (allowCustom && customPicture(c) && !nudeName(c)) return c;
        }
        var other = sameCharacter(character, null);
        return other ? other.name.toLowerCase() : null;
    }
    // Any clothed picture of the same character (Mitzi (Nude) -> Mitzi (Bikini)): same artist
    // first, then the shortest name, which is usually the plain one.
    function sameCharacter(character, artist) {
        if (!character || !lists.images) return null;
        var best = null;
        lists.images.forEach(function (e) {
            if (!e || e.character !== character || typeof e.name !== "string") return;
            var low = e.name.toLowerCase();
            if (nudeEntry(e) || !hasTag(e, "NPC") || hasTag(e, "CG") || hasTag(e, "Hidden") || !e.paths || settings.hidden[low]) return;
            if (!best) { best = e; return; }
            var a = artist && e.artist === artist, b = artist && best.artist === artist;
            if (a !== b) { if (a) best = e; return; }
            if (e.name.length < best.name.length) best = e;
        });
        return best;
    }

    // ---------------------------------------------------------------- swapping the pictures
    // While the switch is on, every picture to hide points at another picture's files.
    // The originals are kept here and put back when the switch goes off.
    var FIELDS = ["paths", "hashes", "sizes", "crop", "offsets", "originalWidth", "originalHeight"];
    var originals = new Map();
    function backup(e) {
        if (originals.has(e)) return;
        var copy = {};
        FIELDS.forEach(function (f) { copy[f] = Object.prototype.hasOwnProperty.call(e, f) ? { v: e[f] } : null; });
        originals.set(e, copy);
    }
    function copyFrom(e, src) {
        backup(e);
        var from = originals.get(src);   // never copy an already swapped picture
        FIELDS.forEach(function (f) {
            var val = from ? (from[f] ? from[f].v : undefined) : src[f];
            if (val === undefined) delete e[f]; else e[f] = val;
        });
    }
    function restoreAll() {
        originals.forEach(function (copy, e) {
            FIELDS.forEach(function (f) { if (copy[f]) e[f] = copy[f].v; else delete e[f]; });
        });
        originals.clear();
    }
    function pickSameArtist(list, artist) {
        for (var i = 0; i < list.length; i++) if (list[i].artist === artist) return list[i];
        return list[0] || null;
    }
    var swapped = { clothed: 0, plain: 0, scenes: 0, posters: 0, videos: 0 };
    function applySwaps() {
        restoreAll();
        swapped = { clothed: 0, plain: 0, scenes: 0, posters: 0, videos: 0 };
        if (!active() || !findLists()) return;
        var plainBust = (byName.defaultbust || [])[0];
        var plainImage = (byName.defaultimage || [])[0] || plainBust;
        var all = settings.level === "all";
        // Pick every target first, then swap, so a target is never an already swapped picture.
        var plan = [];
        lists.images.forEach(function (e) {
            if (!e || typeof e.name !== "string" || hasTag(e, "Utility")) return;
            var low = e.name.toLowerCase();
            if (posterEntry(e)) {
                // Safe posters keep their own art; the rest are hidden unless you show them.
                if (!posterShown(low)) plan.push([e, plainImage, "posters"]);
                return;
            }
            if (hasTag(e, "CG")) { plan.push([e, plainImage, "scenes"]); return; }
            if (!hasTag(e, "NPC")) return;
            if (all || settings.hidden[low]) { plan.push([e, plainBust, "plain"]); return; }
            if (!nudeEntry(e)) return;
            var c = clothedName(low, e.character, false);
            var target = c ? pickSameArtist(clothedEntries(c), e.artist) : null;
            if (target && target.character !== e.character) target = sameCharacter(e.character, e.artist) || target;
            plan.push(target ? [e, target, "clothed"] : [e, plainBust, "plain"]);
        });
        plan.forEach(function (p) { if (p[1] && p[1] !== p[0]) { copyFrom(p[0], p[1]); swapped[p[2]]++; } });
        // Videos play from paths.processed. Pointing it at the plain default picture leaves an
        // empty video box (a video can't show a picture); the Gallery thumbnail shows that picture.
        var dv = (byName.defaultvideo || [])[0];
        if (lists.videos && dv && dv.paths) {
            var plainVideo = { paths: { original: dv.paths.original, processed: dv.paths.x1, thumb: dv.paths.x1 },
                originalWidth: dv.originalWidth, originalHeight: dv.originalHeight };
            lists.videos.forEach(function (v) {
                if (!v || hasTag(v, "Utility")) return;
                copyFrom(v, plainVideo);
                swapped.videos++;
            });
        }
        dbg("swapped " + JSON.stringify(swapped));
    }

    // ---------------------------------------------------------------- bust names
    // Names still matter for Steele and for pictures shown the game's custom-picture way
    // (flags.pathOverrides), which skip the picture list.
    var recent = [];
    function note(name) {
        var low = String(name || "").toLowerCase();
        if (!low || low === "pc" || low === "pc_nude" || /^default/.test(low)) return;
        var i = recent.indexOf(low);
        if (i !== -1) recent.splice(i, 1);
        recent.unshift(low);
        if (recent.length > RECENT_MAX) recent.length = RECENT_MAX;
    }
    function sameCase(orig, name) {
        return String(orig) === String(orig).toUpperCase() ? name.toUpperCase() : name;
    }
    function mapName(name) {
        if (typeof name !== "string" || !name || !active()) return name;
        var low = name.toLowerCase();
        if (low === "pc_nude") return sameCase(name, "pc");
        if (low === "pc") return name;
        if (!customPicture(low)) return name;   // the picture list swap covers it
        if (settings.level === "all" || settings.hidden[low]) return sameCase(name, "defaultbust");
        if (!nudeName(low)) return name;
        var e = (byName[low] || [])[0];
        var c = clothedName(low, e && e.character, true);
        return sameCase(name, c || "defaultbust");
    }
    function mapList(list) {
        if (!Array.isArray(list)) return list;
        list.forEach(note);
        if (!active()) return list;
        return list.map(function (n) { try { return mapName(n); } catch (err) { return n; } });
    }

    var hooks = { ui: false, add: false, pc: false };
    // Other mods mark their own wrappers (__tnBustFilter...) and wrap again when the mark is
    // gone. Our wrapper carries their marks, so nobody wraps twice.
    function carryMarks(from, to) {
        try { Object.keys(from).forEach(function (k) { if (/^__tn/.test(k)) to[k] = from[k]; }); } catch (err) {}
    }
    var lastShown = null, lastAsked = null;
    function hookUi() {
        if (hooks.ui) return true;   // once: other mods may wrap ours afterwards
        var ui = window.ui;
        if (!ui || typeof ui.getBustImages !== "function") return false;
        if (!ui.getBustImages.__tnHideNudity) {
            var get = ui.getBustImages;
            var w = function () {
                var out = get.apply(this, arguments);
                try {
                    var mapped = mapList(out);
                    if (mapped !== out) { lastAsked = out; lastShown = mapped; }
                    return mapped;
                } catch (err) { return out; }
            };
            carryMarks(get, w);
            w.__tnHideNudity = true;
            ui.getBustImages = w;
        }
        if (typeof ui.addBust === "function" && !ui.addBust.__tnHideNudity) {
            var add = ui.addBust;
            var wa = function () {
                var args = Array.prototype.slice.call(arguments);
                try { args = mapList(args); } catch (err) {}
                return add.apply(this, args);
            };
            carryMarks(add, wa);
            wa.__tnHideNudity = true;
            ui.addBust = wa;
            window.addBust = wa.bind(ui);   // the game bound the original at startup
            hooks.add = true;
        }
        hooks.ui = true;
        return true;
    }

    // Steele's picture: "PC_NUDE" becomes "PC". Kept as the outermost wrapper, so a mod that
    // wraps the same getter later (Nude Player Image) can't put the nude picture back.
    var pcGetter = null;
    function hookPc() {
        var pc = window.pc;
        if (!pc || typeof pc !== "object") return false;
        for (var p = Object.getPrototypeOf(pc); p && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
            var d = Object.getOwnPropertyDescriptor(p, "bustDisplay");
            if (!d) continue;
            if (typeof d.get !== "function" || !d.configurable) return false;
            if (pcGetter && d.get === pcGetter) return true;
            var inner = d.get;
            pcGetter = function () {
                var b = inner.call(this);
                if (!active() || this !== window.pc) return b;
                try { return typeof b === "string" && b.toLowerCase() === "pc_nude" ? sameCase(b, "pc") : b; }
                catch (err) { return b; }
            };
            Object.defineProperty(p, "bustDisplay", { configurable: true, enumerable: d.enumerable, get: pcGetter, set: d.set });
            hooks.pc = true;
            return true;
        }
        return false;
    }

    function redraw() {
        var ui = window.ui;
        if (!ui || !ui.state) return;
        try {
            var b = ui.state.busts;
            if (Array.isArray(b) && b.length) {
                if (active()) ui.state.busts = mapList(b.slice());
                else if (b === lastShown && lastAsked) ui.state.busts = lastAsked;
            }
        } catch (err) {}
        try { if (typeof ui.render === "function") ui.render(); } catch (err) {}
    }

    // ---------------------------------------------------------------- switching
    function setOn(value) {
        settings.on = !!value;
        save();
        applySwaps();
        redraw();
        dbg("switch " + (settings.on ? "on" : "off"));
        return settings.on;
    }
    function setLevel(level) {
        settings.level = level === "all" ? "all" : "nude";
        save();
        applySwaps();
        redraw();
        return settings.level;
    }
    function setPoster(name, show) {
        var low = String(name || "").toLowerCase();
        if (!low) return false;
        if ((SAFE_POSTERS[low] === true) === !!show) delete settings.posters[low];   // back to the default
        else settings.posters[low] = !!show;
        save();
        applySwaps();
        redraw();
        return posterShown(low);
    }
    function setHidden(name, hide) {
        var low = String(name || "").toLowerCase();
        if (!low) return false;
        if (hide) settings.hidden[low] = true; else delete settings.hidden[low];
        save();
        applySwaps();
        redraw();
        return !!settings.hidden[low];
    }

    // A small note in the corner when the switch changes, gone after a moment.
    function toast(text) {
        try {
            var el = document.getElementById("tnHideNudityToast");
            if (!el) {
                el = document.createElement("div");
                el.id = "tnHideNudityToast";
                el.style.cssText = "position:fixed;z-index:2147483600;left:50%;bottom:24px;transform:translateX(-50%);" +
                    "padding:8px 14px;border-radius:6px;font:600 13px sans-serif;pointer-events:none;" +
                    "background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);";
                document.body.appendChild(el);
            }
            el.textContent = text;
            el.style.display = "block";
            clearTimeout(toast.t);
            toast.t = setTimeout(function () { el.style.display = "none"; }, 1500);
        } catch (err) {}
    }
    function toggle() {
        var on = setOn(!settings.on);
        toast(NAME + ": " + (on ? "On" : "Off"));
        return on;
    }

    // Desktop: Ctrl+Shift+H, except while typing in a box.
    document.addEventListener("keydown", function (ev) {
        if (!ev || !ev.ctrlKey || !ev.shiftKey || ev.altKey || ev.metaKey) return;
        if (String(ev.key || "").toLowerCase() !== "h" && ev.code !== "KeyH") return;
        var t = ev.target;
        var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
        ev.preventDefault();
        ev.stopPropagation();
        toggle();
    }, true);

    // ---------------------------------------------------------------- menus
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function titleOf(low) {
        var e = (byName[low] || [])[0];
        return e && e.title && e.title !== "None" ? e.title : low;
    }
    // Mod libraries: TN_MenuKit rows when it is loaded; the older buttons otherwise.
    function pageHtml() {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.redraw !== "function") return pageHtmlButtons();
        MK.ensureStyle();
        findLists();
        var html = "Hides nude pictures, for playing where other people can see the screen. Off until you turn it on. Saved on this device, so it applies to every save.";
        html += MK.check("toggle", active(), NAME, "Shortcut on a computer: <b>Ctrl+Shift+H</b>. The switch is also at the top of this menu.");
        html += MK.choose("level", "<b>What it hides</b>", [["nude", "Nude pictures"], ["all", "Every character picture"]], settings.level === "all" ? "all" : "nude",
            (settings.level === "all" ? "Every NPC picture shows the game's plain default picture. Steele shows the clothed picture." : "Nude character pictures show the clothed version (the plain default picture where there is none). Steele shows the clothed picture.") +
            " Scene pictures show the game's plain default picture and scene videos show an empty box. Scene text doesn't change.");
        if (!lists.images) html += MK.status("<b>The game's picture list wasn't found</b>, so only Steele's picture and mod pictures change. Turn on Debug Mode and send the TN DEBUG log.");
        else if (active()) html += MK.status("Right now: " + swapped.clothed + " clothed instead, " + swapped.plain + " plain, " + swapped.scenes + " scene pictures, " + swapped.posters + " posters, " + swapped.videos + " videos.");
        var posterNames = posterList().map(function (e) { return e.name.toLowerCase(); });
        html += MK.heading("Ship posters") + "The Squirrel Girl and Steele Tech posters keep their own art; the others show the plain default picture. Tick the ones to show while the switch is on. Amber's model of your ship is never hidden.";
        posterNames.forEach(function (low) { html += MK.check("poster:" + low, posterShown(low), "Show poster: " + esc(titleOf(low))); });
        html += MK.heading("Recent pictures") + "Newest first. Tick one that is bare even in its normal picture to hide it; it shows the plain default picture while the switch is on.";
        if (!recent.length) html += "<br>None yet: pictures show up here as the game shows them.";
        recent.forEach(function (low) { html += MK.check("hide:" + low, !!settings.hidden[low], "Hide: " + esc(titleOf(low))); });
        Object.keys(settings.hidden).forEach(function (low) {
            if (recent.indexOf(low) !== -1 || posterNames.indexOf(low) !== -1) return;
            html += MK.check("hide:" + low, true, "Hide: " + esc(titleOf(low)));
        });
        return MK.page(html);
    }
    function pageHtmlBind(root) {
        var MK = window.tnMenuKit;
        if (!MK || typeof MK.bind !== "function") return;
        MK.bind(root, function (key, v) {
            if (key === "toggle") { if (!!v !== !!active()) toggle(); }
            else if (key === "level") setLevel(v === "all" ? "all" : "nude");
            else if (key.indexOf("poster:") === 0) setPoster(key.slice(7), !!v);
            else if (key.indexOf("hide:") === 0) setHidden(key.slice(5), !!v);
            MK.redraw(root, pageHtml(), pageHtmlBind);
        });
    }
    function pageHtmlButtons() {
        findLists();
        var html = "Hides nude pictures, for playing where other people can see the screen. Off until you turn it on. " +
            "Saved on this device, so it applies to every save.";
        html += "\n\n<b>" + NAME + ": " + (active() ? "On" : "Off") + "</b>";
        html += "\n<b>What it hides: " + (settings.level === "all" ? "Every character picture" : "Nude pictures") + "</b>";
        html += settings.level === "all"
            ? "\nEvery NPC picture shows the game's plain default picture. Steele shows the clothed picture."
            : "\nNude character pictures show the clothed version (the plain default picture where there is none). Steele shows the clothed picture.";
        html += "\nScene pictures show the game's plain default picture and scene videos show an empty box. Scene text doesn't change.";
        html += "\nShip posters: the Squirrel Girl and Steele Tech posters keep their own art; the others show the plain default picture. Show or hide each one below. Amber's model of your ship is never hidden.";
        html += "\nShortcut on a computer: <b>Ctrl+Shift+H</b>. The switch is also at the top of this menu.";
        if (!lists.images) html += "\n\n<b>The game's picture list wasn't found</b>, so only Steele's picture and mod pictures change. Turn on Debug Mode and send the TN DEBUG log.";
        else if (active()) html += "\n\nRight now: " + swapped.clothed + " clothed instead, " + swapped.plain + " plain, " + swapped.scenes + " scene pictures, " + swapped.posters + " posters, " + swapped.videos + " videos.";
        var hidden = Object.keys(settings.hidden);
        html += "\n\n<b>Recent pictures</b> (newest first). Hide one that is bare even in its normal picture; it shows the plain default picture while the switch is on.";
        if (!recent.length) html += "\nNone yet: pictures show up here as the game shows them.";
        html += '<button type="button" data-mod-act="toggle">' + NAME + ": " + (active() ? "On — Turn off" : "Off — Turn on") + "</button>";
        html += '<button type="button" data-mod-act="level">What it hides: ' + (settings.level === "all" ? "Every character picture" : "Nude pictures") + "</button>";
        recent.forEach(function (low) {
            var on = !!settings.hidden[low];
            html += '<button type="button" data-mod-act="' + (on ? "show:" : "hide:") + esc(low) + '">' + (on ? "Show again: " : "Hide: ") + esc(titleOf(low)) + "</button>";
        });
        var posterNames = posterList().map(function (e) { return e.name.toLowerCase(); });
        posterNames.forEach(function (low) {
            var shown = posterShown(low);
            html += '<button type="button" data-mod-act="' + (shown ? "hideposter:" : "showposter:") + esc(low) + '">' + (shown ? "Hide poster: " : "Show poster: ") + esc(titleOf(low)) + "</button>";
        });
        hidden.forEach(function (low) {
            if (recent.indexOf(low) !== -1 || posterNames.indexOf(low) !== -1) return;
            html += '<button type="button" data-mod-act="show:' + esc(low) + '">Show again: ' + esc(titleOf(low)) + "</button>";
        });
        return html;
    }
    function onAct(act) {
        act = String(act || "");
        if (act === "toggle") { toggle(); return true; }
        if (act === "level") { setLevel(settings.level === "all" ? "nude" : "all"); return true; }
        if (act.indexOf("showposter:") === 0) { setPoster(act.slice(11), true); return true; }
        if (act.indexOf("hideposter:") === 0) { setPoster(act.slice(11), false); return true; }
        if (act.indexOf("hide:") === 0) { setHidden(act.slice(5), true); return true; }
        if (act.indexOf("show:") === 0) { setHidden(act.slice(5), false); return true; }
        return false;
    }
    function register() {
        if (typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "Techy-Nest",
            description: "One switch that hides nude pictures (busts, scene pictures and videos). Off until you turn it on.",
            supportsToggle: false,
            getHtml: pageHtml,
            onBind: pageHtmlBind,
            onAct: onAct
        });
        return true;
    }
    (function waitForMenu(tries) {
        if (register()) return;
        if (tries < 240) setTimeout(function () { waitForMenu(tries + 1); }, 500);
    })(0);

    // The quick switch at the top of TN Mod Settings / Android Mods.
    var quick = {
        id: MOD_ID,
        name: NAME,
        text: "Hides nude pictures while it's on. Off by default; saved on this device. Ctrl+Shift+H on a computer.",
        get: function () { return active(); },
        set: function (v) { setOn(!!v); toast(NAME + ": " + (settings.on ? "On" : "Off")); return settings.on; }
    };
    if (!Array.isArray(window.tnQuickSwitches)) window.tnQuickSwitches = [];
    window.tnQuickSwitches = window.tnQuickSwitches.filter(function (q) { return q && q.id !== MOD_ID; });
    window.tnQuickSwitches.push(quick);

    // ---------------------------------------------------------------- start
    // window.pc only exists once a game is started or loaded. If none is after 5 minutes (still on
    // the title screen, say), the next tap or key press tries again once, a second later; no timer
    // keeps running in between.
    function retryOnInput(fn) {
        function go() {
            document.removeEventListener("click", go, true);
            document.removeEventListener("keydown", go, true);
            setTimeout(fn, 1000);
        }
        document.addEventListener("click", go, true);
        document.addEventListener("keydown", go, true);
    }
    (function waitForGame(tries) {
        var hadLists = !!lists.images;
        findLists();
        if (!hadLists && lists.images && active()) { applySwaps(); redraw(); }
        hookUi();
        hookPc();   // runs again below, to stay the outermost wrapper
        if (lists.images && hooks.ui && hooks.pc) return;
        if (tries < 600) setTimeout(function () { waitForGame(tries + 1); }, 500);
        else {
            if (tries === 600) dbg("hooks not all in yet (no game loaded?); trying again on the next tap or key: " + JSON.stringify(hooks) + ", picture list " + (lists.images ? "found" : "missing"));
            retryOnInput(function () { waitForGame(601); });
        }
    })(0);
    setInterval(function () { try { if (hooks.pc) hookPc(); } catch (err) {} }, 2000);

    window.tnHideNudity = {
        on: active,
        set: function (v) { return setOn(v); },
        toggle: toggle,
        level: function (v) { return v === undefined ? settings.level : setLevel(v); },
        hide: function (name, v) { return setHidden(name, v !== false); },
        map: function (name) { return mapName(name); },
        posters: function () {
            findLists();
            return posterList().map(function (e) { var low = e.name.toLowerCase(); return { name: low, title: e.title, shown: posterShown(low) }; });
        },
        poster: function (name, show) { return setPoster(name, show !== false); },
        status: function () {
            return { on: settings.on, level: settings.level, hidden: Object.keys(settings.hidden), recent: recent.slice(),
                pictureList: !!lists.images, videoList: !!lists.videos, swapped: JSON.parse(JSON.stringify(swapped)),
                hooks: JSON.parse(JSON.stringify(hooks)) };
        },
        _clothedName: function (n) { findLists(); return clothedName(n, null, true); },
        _apply: applySwaps
    };
})();
