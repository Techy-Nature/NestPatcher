// The mod list page, shared by the desktop loader (rendered in Electron's main process and served
// as a page) and the Android loader (rendered in the game's WebView as an overlay).
// Load with require() or as a plain <script> (window.NestUI).
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory();
    else root.NestUI = factory();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";

// Everything is scoped under #tn-loader so the overlay can't restyle the game underneath.
const STYLE = `#tn-loader{position:fixed;inset:0;overflow:auto;z-index:2147483000;background:#2C3649;color:#e8e8ee;
font:15px/1.4 sans-serif;-webkit-text-size-adjust:100%;text-align:left}
#tn-loader main{max-width:980px;margin:0 auto;padding:1em 1.2em 6em}#tn-loader h1{font-size:1.5em;margin:.2em 0}
#tn-loader .note{opacity:.75;font-size:.92em}
#tn-loader .bar{position:sticky;top:0;background:#2C3649;padding:.6em 0;border-bottom:1px solid #46506a;z-index:2}
#tn-loader button,#tn-loader .btn{font:inherit;padding:.55em 1.1em;margin:.2em .4em .2em 0;border:0;border-radius:4px;cursor:pointer;
background:#46506a;color:#fff;text-decoration:none;display:inline-block}
#tn-loader button.play{background:#8d31b0;font-weight:bold}
#tn-loader input[type=search]{font:inherit;padding:.4em;width:16em;max-width:90%;background:#1f2636;color:#fff;border:1px solid #46506a;border-radius:4px}
#tn-loader table{border-collapse:collapse;width:100%;margin-top:.6em}#tn-loader td{padding:.3em .4em;border-bottom:1px solid #353f57}
#tn-loader td.n{width:100%;word-break:break-word}#tn-loader td label{white-space:nowrap;margin-right:.8em}
#tn-loader label{cursor:pointer}#tn-loader tr.off td.n{opacity:.55}#tn-loader .src{opacity:.6;font-size:.85em}
#tn-loader input[type=checkbox]{width:1.2em;height:1.2em;vertical-align:middle}
#tn-busy{display:none;position:fixed;inset:0;background:rgba(20,24,36,.92);font-size:1.3em;align-items:center;
justify-content:center;flex-direction:column;z-index:3;text-align:center;padding:1em}
#tn-loader pre{white-space:pre-wrap;background:#1f2636;padding:1em;border-radius:4px}
#tn-skipbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483001;background:#8d31b0;color:#fff;
font:16px sans-serif;padding:.8em 1em;display:flex;gap:1em;align-items:center;justify-content:space-between}
#tn-skipbar button{font:inherit;padding:.5em 1em;border:0;border-radius:4px;background:#fff;color:#8d31b0;font-weight:bold}`;

const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// opts: files (all mod file names), selected (names), order (apply order, engine.modOrder),
//   notes (HTML lines), skip (checkbox state), skipHelp, extraButtons (HTML), sources ({name: label})
function pageHtml(opts) {
    const on = new Set(opts.selected);
    const base = (n) => n.replace(/\.(mod|js)$/i, "");
    // One row per mod (TN_X_v3.2.mod + TN_X_v3.2.js), at its .mod's place in the apply order.
    const rowOrder = [];
    const seen = new Set();
    const add = (b) => { if (!seen.has(b)) { seen.add(b); rowOrder.push(b); } };
    for (const n of opts.order) if (/\.mod$/i.test(n)) add(base(n));
    for (const n of opts.order) add(base(n));
    const byBase = {};
    for (const n of opts.files) (byBase[base(n)] = byBase[base(n)] || []).push(n);
    const rows = rowOrder.filter((b) => byBase[b]).map((b) => {
        const parts = byBase[b].sort((x, y) => (/\.mod$/i.test(x) ? 0 : 1) - (/\.mod$/i.test(y) ? 0 : 1));
        const any = parts.some((n) => on.has(n));
        const boxes = parts.map((n) => '<label><input type="checkbox" name="m" value="' + esc(n) + '"' +
            (on.has(n) ? " checked" : "") + "> " + esc(n.slice(n.lastIndexOf(".") + 1)) + "</label>").join("");
        const src = opts.sources && parts.map((n) => opts.sources[n]).filter(Boolean)[0];
        return '<tr class="' + (any ? "" : "off") + '" data-n="' + esc(b.toLowerCase()) + '"><td class="n">' + esc(b) +
            (src ? ' <span class="src">(' + esc(src) + ")</span>" : "") + "</td><td>" + boxes + "</td></tr>";
    }).join("\n");
    return `<main><h1>TiTS mods</h1>
<p class="note">${(opts.notes || []).join("<br>\n")}</p>
<div class="bar"><button class="play" type="submit">Play with selected mods</button>
<button type="submit" name="vanilla" value="1">Play without mods</button>
<button type="button" id="tn-all">All</button><button type="button" id="tn-none">None</button>
${opts.extraButtons || ""}
<label title="${esc(opts.skipHelp || "")}"><input type="checkbox" name="skip" value="1"${opts.skip ? " checked" : ""}> Start with these mods directly next time</label>
<input type="search" id="tn-q" placeholder="Filter mods"> <span id="tn-cnt" class="note"></span></div>
<table>${rows}</table></main>
<div id="tn-busy"><div id="tn-busy-text">Building your mods...</div><div class="note" id="tn-busy-note">about 20 seconds the first time</div></div>`;
}

// Hooks up the page. Self-contained (no closures), so the desktop loader can embed it with
// toString(). Without opts.onPlay the form submits normally (desktop); with it (Android) the
// form calls onPlay({names, skip, vanilla}) instead.
function wire(doc, opts) {
    opts = opts || {};
    const root = doc.getElementById("tn-loader");
    const form = root.querySelector("form") || root;
    const boxes = () => Array.prototype.slice.call(root.querySelectorAll("input[name=m]"));
    const cnt = doc.getElementById("tn-cnt");
    function upd() {
        cnt.textContent = boxes().filter((b) => b.checked).length + " files selected";
        root.querySelectorAll("tr").forEach((tr) => {
            tr.className = Array.prototype.some.call(tr.querySelectorAll("input"), (b) => b.checked) ? "" : "off";
        });
    }
    root.addEventListener("change", (e) => { if (e.target.name === "m") upd(); });
    upd();
    const setAll = (v) => { boxes().forEach((b) => { if (b.closest("tr").style.display !== "none") b.checked = v; }); upd(); };
    doc.getElementById("tn-all").onclick = () => setAll(true);
    doc.getElementById("tn-none").onclick = () => setAll(false);
    doc.getElementById("tn-q").oninput = (e) => {
        const q = e.target.value.toLowerCase();
        root.querySelectorAll("tr").forEach((tr) => { tr.style.display = tr.dataset.n.includes(q) ? "" : "none"; });
    };
    let clicked = null;
    root.querySelectorAll("button[type=submit]").forEach((b) => b.addEventListener("click", () => { clicked = b; }));
    form.addEventListener("submit", (e) => {
        const busy = doc.getElementById("tn-busy");
        if (!opts.onPlay) { busy.style.display = "flex"; return; }
        e.preventDefault();
        const vanilla = !!(clicked && clicked.name === "vanilla");
        busy.style.display = "flex";
        opts.onPlay({ names: boxes().filter((b) => b.checked).map((b) => b.value), vanilla,
            skip: !!root.querySelector("input[name=skip]").checked });
    });
}

return { STYLE, esc, pageHtml, wire };
});
