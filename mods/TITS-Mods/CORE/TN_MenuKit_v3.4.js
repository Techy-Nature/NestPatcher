/* TN MenuKit for Trials in Tainted Space (Modv3.4).
   Small helpers for mod-menu settings pages (TN_Desktop_Menu and AndroidModMenu). Both menus pull
   every <button data-mod-act> out of a page into one row at the bottom, so settings are built as
   checkboxes and dropdowns that stay next to their labels; buttons are for actions only. The page
   body is white-space:pre-line, so every helper returns HTML without newlines.
   Library: no menu entry, no settings.

   API (window.tnMenuKit):
     ensureStyle(id, css)   add a <style id=id> once. With no arguments: the kit's own stylesheet
                            (id "tnMenuKitStyle", classes below).
     page(html)             <div class="tnMK"> wrapper (max width, normal wrapping).
     status(html)           highlighted status box.
     heading(text)          <h4> section heading.
     check(key, on, label, note)          a checkbox row (data-tn-mk=key).
     choose(key, label, list, cur, note)  a dropdown row; list = [[value, text], ...].
     sub(name, on, html)    an indented group that greys out while on is false.
     setSub(root, name, on) toggle such a group after a change.
     actions(text)          the muted line above the action buttons.
     bind(root, handlers)   wire every row in root: handlers[key](value, el, root) on change, where
                            value is el.checked (checkbox) or el.value (select). handlers may also
                            be a function (key, value, el, root).
     esc(text)              HTML-escape & and <.
     text(html)             turn newlines into <br> (for older page text moved inside page()).
     redraw(root, html, rebind)  swap the page() block inside root for a freshly drawn one (html is
                            the whole getHtml() result; its action buttons are left out, since the
                            menu already shows them) and call rebind(root) so its rows work again.
                            Use it after a change that alters other rows or text on the page.
     cycleTo(act, get, want, max)  for older settings that only have a "next value" action: call
                            act() until get() equals want (at most max times, default 12). Keeps the
                            mod's own saving code in charge.
     version                "3.4"

   Example:
     getHtml: function () { tnMenuKit.ensureStyle();
       return tnMenuKit.page(tnMenuKit.heading("Voice") + tnMenuKit.check("on", flags.TN_X === 1, "On")); },
     onBind: function (root) { tnMenuKit.bind(root, { on: function (v) { flags.TN_X = v ? 1 : 0; } }); } */
(function () {
    "use strict";
    if (window.tnMenuKit && window.tnMenuKit.version) return;

    var CSS = ".tnMK{max-width:640px;white-space:normal;}"
        + ".tnMK h4{margin:1.1em 0 0.3em;font-size:1.05em;border-bottom:1px solid var(--paleColor,#53677B);padding-bottom:0.2em;}"
        + ".tnMKStatus{margin:0.4em 0 0.6em;padding:0.4em 0.7em;border-left:0.2em solid var(--highlightColor,#8D31B0);}"
        + ".tnMKNote{margin:0.2em 0 0.4em 1.9em;opacity:0.8;font-size:0.95em;}"
        + ".tnMKRow{display:flex;align-items:center;gap:0.7em;margin:0.5em 0 0.1em;}"
        + ".tnMKRow select{font-size:1em;padding:0.15em 0.3em;}"
        + ".tnMKCheck{cursor:pointer;font-weight:bold;}"
        + ".tnMKCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;}"
        + ".tnMKCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
        + ".tnMKCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}"
        + ".tnMKSub{margin-left:1.9em;}"
        + ".tnMKSub.tnMKOff{opacity:0.45;pointer-events:none;}"
        + ".tnMKActions{margin-top:1.1em;opacity:0.85;}";

    function ensureStyle(id, css) {
        if (id === undefined) { id = "tnMenuKitStyle"; css = CSS; }
        try {
            if (typeof document === "undefined" || document.getElementById(id)) return;
            var st = document.createElement("style");
            st.id = id;
            st.textContent = css || "";
            document.head.appendChild(st);
        } catch (e) {}
    }
    function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function attr(t) { return esc(t).replace(/"/g, "&quot;"); }
    function note(n) { return n ? '<div class="tnMKNote">' + n + "</div>" : ""; }
    function check(key, on, label, n) {
        return '<label class="tnMKRow tnMKCheck"><input type="checkbox" data-tn-mk="' + attr(key) + '"' + (on ? " checked" : "") + "><span>" + label + "</span></label>" + note(n);
    }
    function choose(key, label, list, cur, n) {
        var h = '<div class="tnMKRow"><span>' + label + '</span><select data-tn-mk="' + attr(key) + '">';
        (list || []).forEach(function (x) { h += '<option value="' + attr(x[0]) + '"' + (String(cur) === String(x[0]) ? " selected" : "") + ">" + x[1] + "</option>"; });
        return h + "</select></div>" + note(n);
    }
    function sub(name, on, html) {
        return '<div class="tnMKSub' + (on ? "" : " tnMKOff") + '" data-tn-mk-sub="' + attr(name) + '">' + (html || "") + "</div>";
    }
    function setSub(root, name, on) {
        try {
            var el = root.querySelector('[data-tn-mk-sub="' + name + '"]');
            if (el) el.className = "tnMKSub" + (on ? "" : " tnMKOff");
        } catch (e) {}
    }
    function bind(root, handlers) {
        if (!root || !root.querySelectorAll || !handlers) return;
        Array.prototype.forEach.call(root.querySelectorAll("[data-tn-mk]"), function (el) {
            var key = el.getAttribute("data-tn-mk");
            el.addEventListener("change", function () {
                var v = el.type === "checkbox" ? !!el.checked : el.value;
                try {
                    if (typeof handlers === "function") handlers(key, v, el, root);
                    else if (typeof handlers[key] === "function") handlers[key](v, el, root);
                } catch (e) {}
            });
        });
    }

    function redraw(root, html, rebind) {
        try {
            if (!root || !root.querySelector) return false;
            var cur = root.classList && root.classList.contains("tnMK") ? root : root.querySelector(".tnMK");
            if (!cur || !cur.parentNode) return false;
            var box = document.createElement("div");
            box.innerHTML = String(html || "").replace(/<button\b[^>]*data-mod-(?:act|open)=[^>]*>[\s\S]*?<\/button>/gi, "");
            var fresh = box.querySelector(".tnMK");
            if (!fresh) return false;
            var host = cur === root ? cur.parentNode : root;
            cur.parentNode.replaceChild(fresh, cur);
            if (typeof rebind === "function") rebind(host);
            return true;
        } catch (e) { return false; }
    }
    function cycleTo(act, get, want, max) {
        var n = max || 12;
        try {
            while (n-- > 0 && String(get()) !== String(want)) act();
            return String(get()) === String(want);
        } catch (e) { return false; }
    }

    window.tnMenuKit = {
        version: "3.4",
        css: CSS,
        ensureStyle: ensureStyle,
        esc: esc,
        page: function (html) { return '<div class="tnMK">' + (html || "") + "</div>"; },
        status: function (html) { return '<div class="tnMKStatus">' + (html || "") + "</div>"; },
        heading: function (text) { return "<h4>" + text + "</h4>"; },
        check: check,
        choose: choose,
        sub: sub,
        setSub: setSub,
        actions: function (text) { return '<div class="tnMKActions">' + text + "</div>"; },
        bind: bind,
        text: function (html) { return String(html == null ? "" : html).replace(/\r?\n/g, "<br>"); },
        redraw: redraw,
        cycleTo: cycleTo
    };
})();
