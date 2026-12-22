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
#tn-loader .tn-search{display:flex;align-items:center;gap:8px;margin-top:.5em}
#tn-loader .tn-search input{flex:1 1 auto;min-width:0;box-sizing:border-box;font:inherit;padding:.55em .8em;background:#1f2636;color:#fff;
border:1px solid #46506a;border-radius:5px}#tn-loader .tn-search input:focus{outline:2px solid #00F5EF;outline-offset:0}
#tn-loader .tn-search input::placeholder{color:#fff;opacity:.55}#tn-loader .tn-search button{margin:0;flex:0 0 auto}
#tn-loader #tn-qcount{flex:0 0 auto;white-space:nowrap}
#tn-loader mark{background:#8d31b0;color:#fff;border-radius:3px;padding:0 2px}
#tn-loader .about{display:block;font-size:.85em;opacity:.8;margin-top:.15em}#tn-loader .about:empty{display:none}
#tn-loader .none{margin:.8em 0;opacity:.85}
#tn-loader table{border-collapse:collapse;width:100%;margin-top:.6em}#tn-loader td{padding:.3em .4em;border-bottom:1px solid #353f57}
#tn-loader td.n{width:100%;word-break:break-word}#tn-loader td label{white-space:nowrap;margin-right:.8em}
#tn-loader label{cursor:pointer}#tn-loader tr.off td.n{opacity:.55}#tn-loader .src{opacity:.6;font-size:.85em}
#tn-loader input[type=checkbox]{width:1.2em;height:1.2em;vertical-align:middle}
#tn-loader tr.core label{cursor:default;opacity:.7}#tn-loader .core-tag{font-size:.75em;font-weight:bold;letter-spacing:.04em;
padding:.1em .5em;margin-left:.5em;border-radius:3px;background:#46506a;color:#cfd3e0;vertical-align:middle}
#tn-busy{display:none;position:fixed;inset:0;background:rgba(20,24,36,.92);font-size:1.3em;align-items:center;
justify-content:center;flex-direction:column;z-index:3;text-align:center;padding:1em}
#tn-loader pre{white-space:pre-wrap;background:#1f2636;padding:1em;border-radius:4px}
#tn-skipbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483001;background:#8d31b0;color:#fff;
font:16px sans-serif;padding:.8em 1em;display:flex;gap:1em;align-items:center;justify-content:space-between}
#tn-skipbar button{font:inherit;padding:.5em 1em;border:0;border-radius:4px;background:#fff;color:#8d31b0;font-weight:bold}`;

const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// opts: files (all mod file names), selected (names), order (apply order, engine.modOrder),
//   notes (HTML lines), skip (checkbox state), skipHelp, extraButtons (HTML), sources ({name: label}),
//   core (engine.coreFiles: always on, shown ticked and greyed out with a "Core" tag)
function pageHtml(opts) {
    const core = new Set(opts.core || []);
    const on = new Set(opts.selected.concat(opts.core || []));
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
        const isCore = parts.some((n) => core.has(n));
        // A core box is disabled, so a plain form leaves it out; the hidden copy sends it anyway.
        const boxes = parts.map((n) => '<label' + (core.has(n) ? ' title="Core: always on"' : "") +
            '><input type="checkbox" name="m" value="' + esc(n) + '"' + (on.has(n) ? " checked" : "") +
            (core.has(n) ? ' disabled data-core="1"' : "") + "> " + esc(n.slice(n.lastIndexOf(".") + 1)) + "</label>" +
            (core.has(n) ? '<input type="hidden" name="m" value="' + esc(n) + '">' : "")).join("");
        const src = opts.sources && parts.map((n) => opts.sources[n]).filter(Boolean)[0];
        // data-n: the words a search matches by name (the name, its words, file names, tags).
        const words = [b, b.replace(/_v(?=\d)/g, " v").replace(/[_\-.]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2")
            .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")].concat(parts, isCore ? ["core"] : [], src ? [src] : []);
        const about = parts.map((n) => opts.about && opts.about[n]).filter(Boolean).join(" ");
        return '<tr class="' + (any ? "" : "off") + (isCore ? " core" : "") + '" data-b="' + esc(b) + '" data-n="' +
            esc(words.join(" ").toLowerCase()) + '" data-about="' + esc(about) + '"><td class="n"><span class="nm">' + esc(b) + "</span>" +
            (isCore ? ' <span class="core-tag">Core</span>' : "") +
            (src ? ' <span class="src">(' + esc(src) + ")</span>" : "") + '<span class="about"></span></td><td>' + boxes + "</td></tr>";
    }).join("\n");
    return `<main><h1>TiTS mods</h1>
<p class="note">${(opts.notes || []).join("<br>\n")}</p>
<div class="bar"><button class="play" type="submit">Play with selected mods</button>
<button type="submit" name="vanilla" value="1">Play without mods</button>
<button type="button" id="tn-all">All</button><button type="button" id="tn-none">None</button>
<button type="button" id="tn-unticked" aria-pressed="false" title="Show only the mods that are not ticked">Show unticked</button>
${opts.extraButtons || ""}
<label title="${esc(opts.skipHelp || "")}"><input type="checkbox" name="skip" value="1"${opts.skip ? " checked" : ""}> Start with these mods directly next time</label>
<span id="tn-cnt" class="note"></span>
<div class="tn-search"><input type="search" id="tn-q" placeholder="Search mods…" aria-label="Search mods" autocomplete="off">
<span id="tn-qcount" class="note" aria-live="polite"></span><button type="button" id="tn-qclear" aria-label="Clear the search" style="display:none">Clear</button></div></div>
<p class="none" id="tn-none-found" hidden></p>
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
    const boxes = () => Array.prototype.slice.call(root.querySelectorAll("input[type=checkbox][name=m]"));
    const cnt = doc.getElementById("tn-cnt");
    function upd() {
        cnt.textContent = boxes().filter((b) => b.checked).length + " files selected";
        root.querySelectorAll("tr").forEach((tr) => {
            const on = Array.prototype.some.call(tr.querySelectorAll("input[type=checkbox]"), (b) => b.checked);
            tr.classList.toggle("off", !on);
        });
    }
    root.addEventListener("change", (e) => { if (e.target.name === "m") upd(); });
    upd();
    const setAll = (v) => { boxes().forEach((b) => { if (!b.disabled && b.closest("tr").style.display !== "none") b.checked = v; }); upd(); };
    doc.getElementById("tn-all").onclick = () => setAll(true);
    doc.getElementById("tn-none").onclick = () => setAll(false);
    // Search box (like TN Mod Settings' search) plus "Show unticked". Every word typed has to
    // match the mod's name or file names, or the description at the top of its files; the
    // description line shows under a row that matched there. The rows shown are worked out when
    // either changes, not on every tick, so a row doesn't vanish while you tick it.
    const qBox = doc.getElementById("tn-q");
    const qCount = doc.getElementById("tn-qcount");
    const qClear = doc.getElementById("tn-qclear");
    const noneFound = doc.getElementById("tn-none-found");
    const untickedBtn = doc.getElementById("tn-unticked");
    let onlyUnticked = false;
    const escHtml = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    // text with each term marked; html-escaped.
    function marked(text, terms) {
        const low = text.toLowerCase();
        const hit = new Array(text.length).fill(false);
        terms.forEach((t) => { let i = low.indexOf(t); while (t && i >= 0) { for (let k = i; k < i + t.length; k++) hit[k] = true; i = low.indexOf(t, i + t.length); } });
        let out = "", open = false;
        for (let i = 0; i < text.length; i++) {
            if (hit[i] !== open) { out += hit[i] ? "<mark>" : "</mark>"; open = hit[i]; }
            out += escHtml(text[i]);
        }
        return out + (open ? "</mark>" : "");
    }
    // A short piece of the description around the first matched word.
    function snippet(about, terms) {
        const low = about.toLowerCase();
        const at = Math.min.apply(null, terms.map((t) => { const i = low.indexOf(t); return i < 0 ? Infinity : i; }));
        if (!isFinite(at)) return "";
        const from = Math.max(0, at - 60);
        const piece = about.slice(from, from + 180);
        return (from ? "\u2026" : "") + marked(piece, terms) + (from + 180 < about.length ? "\u2026" : "");
    }
    function show() {
        if (!qBox.isConnected) return;          // a list drawn again since; its own wire() handles it
        const query = qBox.value.trim();
        const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
        const rows = Array.prototype.slice.call(root.querySelectorAll("tr[data-n]"));
        let shown = 0;
        rows.forEach((tr) => {
            const open = Array.prototype.some.call(tr.querySelectorAll("input[type=checkbox]"), (b) => !b.checked && !b.disabled);
            const name = tr.dataset.n, about = (tr.dataset.about || "").toLowerCase();
            const byName = terms.every((t) => name.includes(t));
            const hit = byName || terms.every((t) => name.includes(t) || about.includes(t));
            const visible = hit && (!onlyUnticked || open);
            tr.style.display = visible ? "" : "none";
            if (visible) shown++;
            tr.querySelector(".nm").innerHTML = terms.length ? marked(tr.dataset.b, terms) : escHtml(tr.dataset.b);
            tr.querySelector(".about").innerHTML = terms.length && !byName ? snippet(tr.dataset.about || "", terms) : "";
        });
        qCount.textContent = terms.length || onlyUnticked ? shown + " of " + rows.length : "";
        qClear.style.display = query ? "" : "none";
        noneFound.hidden = shown > 0 || !rows.length;
        noneFound.textContent = onlyUnticked && !terms.length ? "Every mod is ticked."
            : "No mod matches \u201c" + query + "\u201d" + (onlyUnticked ? " among the unticked ones." : ".");
    }
    qBox.oninput = show;
    // Enter in the search box must not submit the list (that would start the game).
    qBox.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
    qClear.onclick = () => { qBox.value = ""; show(); qBox.focus(); };
    // Descriptions filled in later (the Android list reads them after it is shown) re-run the search.
    root.addEventListener("tn-about", show);
    untickedBtn.onclick = () => {
        onlyUnticked = !onlyUnticked;
        untickedBtn.textContent = onlyUnticked ? "Show all" : "Show unticked";
        untickedBtn.setAttribute("aria-pressed", String(onlyUnticked));
        show();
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

// The description at the top of a mod file, as one line: a .js file's first comment, or a .mod
// file's Name / Author / "#" lines before its first block. "" when there is none.
function aboutOf(name, text) {
    text = String(text || "").slice(0, 4000).replace(/^\uFEFF/, "");
    const lines = [];
    if (/\.mod$/i.test(name)) {
        for (const line of text.split(/\r?\n/)) {
            if (/^\s*(Replace|Rep|Add Javascript)\b/i.test(line)) break;
            const t = line.replace(/^\s*#+/, "").trim();
            if (t) lines.push(t);
        }
    } else {
        const block = /^\s*\/\*([\s\S]*?)(\*\/|$)/.exec(text);
        if (block) lines.push(...block[1].split(/\r?\n/).map((l) => l.replace(/^\s*\*+\s?/, "").trim()));
        else for (const line of text.split(/\r?\n/)) {
            const m = /^\s*\/\/+(.*)$/.exec(line);
            if (!m) { if (line.trim()) break; continue; }
            lines.push(m[1].trim());
        }
    }
    return lines.filter(Boolean).join(" ").replace(/\s+/g, " ").slice(0, 1500);
}

return { STYLE, esc, pageHtml, wire, aboutOf };
});
