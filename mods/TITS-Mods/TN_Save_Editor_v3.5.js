// Kitty Save Editor v3 — runtime JavaScript (not .mod syntax)
//
// Opens start-5's TiTS save editor (https://start-5.github.io/tits.js-save-editor/)
// from the Save/Load sidebar.
//
// Saving: the editor's own "Save File" button makes a download link. Inside the game
// on Android that link did nothing, because the editor sat in a frame from another
// site and the game never saw downloads from it. Now the editor's page is loaded into
// the frame as the game's own page (its scripts and styles still come from start-5's
// site), so Save File opens a pop-up here: name the file and tap Save, and the game's
// own save window (Android) or a download (PC) keeps it. If the editor can't be loaded
// that way, the frame falls back to the plain site, as before.
//
// Live editing: when a game is running, opening the editor loads the running game
// straight into it (the game's own Serialization.getSaveObject, no file needed).
// "Apply to Game" sends the edited data back into the running game through the same
// route Load From File uses (Serialization.loadFromSlot_Actual + loadCompleted, so the
// Save Fixer still guards it). "Undo Apply" restores the game as it was just before
// the last apply. Live editing needs the editor loaded as the game's own page; in the
// plain-site fallback only file editing works.
//
// Offline copy (v3.5): with TN_SaveEditorPage_v3.5.js installed, the editor no longer
// needs start-5's site. The mod still tries the site first (it has start-5's newest
// version), but if the site can't be reached in 10 seconds, or its page doesn't start,
// it opens the copy built into that file instead, with live editing and Save File
// working as before. Once the site has failed, it goes straight to the built-in copy
// until the game restarts; Reload tries the site again. Without the page file it
// falls back to the plain site, as before.
(function () {
  'use strict';
  if (window.__tnSaveEditorV3Installed) return;
  window.__tnSaveEditorV3Installed = true;

  var EDITOR_URL = 'https://start-5.github.io/tits.js-save-editor/';
  var STORAGE_PREFIX = 'tnSaveEditor:';
  var LOAD_TIMEOUT_MS = 15000;
  var SITE_TIMEOUT_MS = 10000; // how long to wait for start-5's site before using the built-in copy
  var panel = null, frame = null, help = null, status = null;
  var frameMode = '';          // 'local' (the game's own page, Save works) or 'remote'
  var frameSource = '';        // with 'local': 'site' (start-5's page) or 'builtin' (TN_SaveEditorPage)
  var siteFailed = '';         // why start-5's site failed this session ('' = not yet)
  var loadToken = 0;
  var MOD_ID = 'tn-save-editor';
  var MOD_NAME = 'TiTS Save Editor';
  var MOD_DESCRIPTION = 'Open the save editor from the Save/Load sidebar, and edit the running game live.';
  var HELP_TEXT = 'The running game loads into the editor automatically. Edit, then tap Apply to Game to put the changes into the running game (Undo Apply puts it back). Load from Game re-reads the game. Files still work: Load File / Save File in the editor, and Save File\'s pop-up can also Apply to Game.';
  var REMOTE_HELP = 'Export a save using Save To File, then tap Load File in the editor. After editing, tap Save File and load the file in the game with Load From File.';
  var pendingApply = false;    // next Save File hand-off goes into the running game
  var autoPulled = false;      // loaded the running game once after the editor started
  var pulledStamp = null;      // game time when the editor last loaded the running game
  var undoBackup = null;       // the game's save object (JSON) from just before the last apply
  var liveButtons = [];

  // The Android Mods switch counts only while that menu is running (Android).
  // On desktop, or without the menu, the editor is always on.
  function enabled() {
    if ((window.tnModMenuActive===true&&typeof window.isTnModEnabled==="function")) return window.isTnModEnabled(MOD_ID);
    return true;
  }

  function registerToggle() {
    if ((window.tnModMenuActive!==true||typeof window.registerModMenu!=="function")) return false;
    window.registerModMenu({
      id: MOD_ID,
      name: MOD_NAME,
      author: 'Kitty',
      description: MOD_DESCRIPTION,
      supportsToggle: true,
      onEnabledChange: function (next) {
        if (!next) disableUI();
        else enableUI();
        return true;
      }
    });
    return true;
  }

  // Runtime scripts may load in any order, so retry for up to 2 minutes.
  // Stop after 3 seconds if no TN menu is running.
  function waitForModMenu(tries) {
    tries = tries || 0;
    if (registerToggle()) return;
    if (window.tnModMenuActive === false && tries >= 6) return;   // no TN menu running
    if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
  }

  function isAndroid() {
    try {
      if (window.cordova && /android/i.test(String(window.cordova.platformId || ''))) return true;
      if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function' &&
          window.Capacitor.getPlatform() === 'android') return true;
      return /android/i.test(navigator.userAgent || '');
    } catch (err) { return false; }
  }

  function setStatus(text) {
    if (!status) return;
    status.textContent = text || '';
    status.style.display = text ? 'block' : 'none';
  }

  /* ---------- Saving the edited file ---------- */

  function cleanName(s) {
    s = String(s || '').replace(/\.json$/i, '');
    s = s.replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, '').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '');
    return (s || 'Edited save').slice(0, 120) + '.json';
  }

  function plainDownload(blob, name) {
    var url = (window.URL || window.webkitURL).createObjectURL(blob);
    var a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.setAttribute('download', name);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { (window.URL || window.webkitURL).revokeObjectURL(url); } catch (err) {} }, 120000);
  }

  // The game's own Save To File route on Android (cordova saveDialog), else a download.
  function saveBlob(blob, name) {
    var sd = null;
    try { sd = window.cordova && window.cordova.plugins && window.cordova.plugins.saveDialog; } catch (err) {}
    return new Promise(function (resolve) {
      function download() {
        try {
          plainDownload(blob, name);
          resolve({ ok: true, how: 'download' });
        } catch (err) {
          resolve({ ok: false, error: err });
        }
      }
      if (sd && typeof sd.saveFile === 'function') {
        try {
          Promise.resolve(sd.saveFile(blob, name)).then(function (where) {
            resolve({ ok: true, how: 'dialog', where: where });
          }, function (err) {
            if (/cancel/i.test(String(err && (err.message || err)))) resolve({ ok: false, cancelled: true });
            else download();
          });
          return;
        } catch (err) {}
      }
      download();
    });
  }

  function closeSavePrompt() {
    var old = document.getElementById('tn-save-editor-prompt');
    if (old) old.remove();
  }

  // The pop-up that the editor's Save File button now opens.
  function showSavePrompt(blob, suggested) {
    closeSavePrompt();
    var wrap = document.createElement('div');
    wrap.id = 'tn-save-editor-prompt';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Save your edited save');

    var box = document.createElement('div');
    box.className = 'tn-se-box';
    var title = document.createElement('strong');
    title.textContent = 'Save your edited save';
    var text = document.createElement('p');
    text.textContent = 'Name the file, then tap Save. Load it in the game with Save/Load > Load From File.';
    var input = document.createElement('input');
    input.type = 'text';
    input.value = cleanName(suggested).replace(/\.json$/i, '');
    input.setAttribute('aria-label', 'File name');
    input.setAttribute('autocomplete', 'off');
    var note = document.createElement('p');
    note.className = 'tn-se-note';
    var row = document.createElement('div');
    row.className = 'tn-se-row';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'tn-se-primary';
    save.textContent = 'Save';

    cancel.addEventListener('click', function () { closeSavePrompt(); setStatus(''); });
    var apply = null;
    if (frameMode === 'local') {
      apply = document.createElement('button');
      apply.type = 'button';
      apply.textContent = 'Apply to Game';
      apply.addEventListener('click', function () {
        blob.text().then(function (text) {
          closeSavePrompt();
          applyText(text);
        });
      });
    }
    function doSave() {
      var name = cleanName(input.value);
      save.disabled = true;
      cancel.disabled = true;
      note.textContent = 'Saving…';
      saveBlob(blob, name).then(function (res) {
        save.disabled = false;
        cancel.disabled = false;
        if (res.ok) {
          closeSavePrompt();
          if (res.how === 'dialog') setStatus('Saved "' + name + '". Load it in the game with Save/Load > Load From File.');
          else if (isAndroid()) setStatus('Sent "' + name + '" to your device. If no save window opened, tap Open in Browser and save it from there.');
          else setStatus('Saved "' + name + '" (check your Downloads folder if no save window opened). Load it with Save/Load > Load From File.');
        } else if (res.cancelled) {
          note.textContent = 'Save cancelled. Tap Save to try again.';
        } else {
          note.textContent = 'Saving didn’t work here. Tap Open in Browser and save it from there.';
        }
      });
    }
    save.addEventListener('click', doSave);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') { event.preventDefault(); doSave(); }
      else if (event.key === 'Escape') { event.preventDefault(); closeSavePrompt(); }
    });

    row.appendChild(cancel);
    if (apply) row.appendChild(apply);
    row.appendChild(save);
    box.appendChild(title);
    box.appendChild(text);
    box.appendChild(input);
    box.appendChild(note);
    box.appendChild(row);
    wrap.appendChild(box);
    (panel || document.body).appendChild(wrap);
    try { input.focus(); input.select(); } catch (err) {}
  }

  // Called from inside the editor's frame when its Save File button makes a download.
  function handOff(url, name) {
    if (!enabled()) return;
    var toGame = pendingApply;
    pendingApply = false;
    setStatus(toGame ? 'Reading your edits…' : 'Getting your edited save…');
    fetch(url).then(function (r) { return r.text(); }).then(function (text) {
      setStatus('');
      if (toGame) applyText(text);
      else showSavePrompt(new Blob([text], { type: 'application/json' }), name);
    }, function (err) {
      setStatus('Couldn’t read the edited save (' + (err && err.message || err) + '). Tap Open in Browser and save it from there.');
    });
  }
  window.tnSaveEditorHandOff = handOff;

  /* ---------- Live editing: the running game <-> the editor ---------- */

  function gameRunning() {
    try {
      var g = window.game && window.game.gamestate;
      return !!(g && g.gameInstanceInfo && g.gameInstanceInfo.name && g.characters);
    } catch (err) { return false; }
  }
  function serialization() {
    var S = window.Serialization;
    return S && typeof S.getSaveObject === 'function' && typeof S.loadFromSlot_Actual === 'function' ? S : null;
  }
  function gameStamp() {
    try {
      var g = window.game.gamestate;
      return g.days + ':' + g.hours + ':' + g.minutes;
    } catch (err) { return null; }
  }
  function liveFileName() {
    try {
      var g = window.game.gamestate, i = g.gameInstanceInfo;
      return cleanName(i.name + ' (' + i.gender + ') - ' + g.days + ' Days, ' + g.hours + 'Hrs ' + g.minutes + 'Mins - ' + i.location + ' [live]');
    } catch (err) { return 'Running game.json'; }
  }
  function updateLiveButtons() {
    liveButtons.forEach(function (b) {
      if (b.__undo) b.style.display = undoBackup ? '' : 'none';
      b.disabled = frameMode !== 'local';
      b.title = frameMode === 'local' ? '' : 'Live editing needs the editor loaded inside the game; tap Reload.';
    });
  }

  // The editor's Load File input (captured by the bridge when the editor made it).
  function editorFileInput() {
    try {
      var w = frame && frame.contentWindow;
      var list = (w && w.__tnSeInputs) || [];
      for (var i = list.length - 1; i >= 0; i--) if (list[i].type === 'file') return list[i];
    } catch (err) {}
    return null;
  }

  // Feeds the running game to the editor as if it were a picked file.
  function pullFromGame(quiet) {
    if (frameMode !== 'local') { setStatus('Live editing needs the editor loaded inside the game. Tap Reload.'); return false; }
    if (!gameRunning()) { if (!quiet) setStatus('No game is running. Start or load a game first, or use Load File in the editor.'); return false; }
    var S = serialization();
    if (!S) { setStatus('The game\'s save system wasn\'t found, so live editing is off. Files still work.'); return false; }
    var input = editorFileInput();
    var w = frame.contentWindow;
    if (!input || !w.DataTransfer || !w.File) { if (!quiet) setStatus('The editor isn\'t ready yet. Try again in a moment.'); return false; }
    var text;
    try { text = JSON.stringify(S.getSaveObject()); }
    catch (err) { setStatus('Couldn’t read the running game: ' + (err && err.message || err)); return false; }
    var stamp = gameStamp();
    // The editor confirms a load with alert(); swallow that one, pass errors through.
    var origAlert = w.alert;
    var restore = function () { if (w.alert === hooked) w.alert = origAlert; };
    var hooked = function (msg) {
      restore();
      if (/loaded successfully/i.test(String(msg))) {
        pulledStamp = stamp;
        setStatus('Loaded the running game (' + stamp.replace(/^(\d+):(\d+):(\d+)$/, 'day $1, $2:$3') + '). Edit, then tap Apply to Game.');
      } else {
        setStatus('The editor couldn’t take the running game: ' + msg);
      }
    };
    w.alert = hooked;
    setTimeout(restore, 15000);
    try {
      var dt = new w.DataTransfer();
      dt.items.add(new w.File([text], liveFileName(), { type: 'application/json' }));
      input.files = dt.files;
      input.dispatchEvent(new w.Event('change'));
    } catch (err) {
      restore();
      setStatus('Couldn’t hand the running game to the editor: ' + (err && err.message || err));
      return false;
    }
    return true;
  }

  // Asks the editor for its current data (its own Save File), then applies it.
  function requestApply() {
    if (frameMode !== 'local') { setStatus('Live editing needs the editor loaded inside the game. Tap Reload.'); return; }
    var d;
    try { d = frame.contentDocument; } catch (err) {}
    var btn = null;
    if (d) {
      var all = d.querySelectorAll('button, [role="button"], a');
      for (var i = 0; i < all.length; i++) if (/^\s*save file\s*$/i.test(all[i].textContent || '')) { btn = all[i]; break; }
    }
    if (!btn) { setStatus('Load a save into the editor first (Load from Game or Load File).'); return; }
    pendingApply = true;
    setTimeout(function () { pendingApply = false; }, 5000);
    btn.click();
  }

  function loadIntoGame(obj, done) {
    var S = serialization();
    try { if (typeof window.SetGamestateMutation === 'function') window.SetGamestateMutation(true); } catch (err) {}
    S.loadFromSlot_Actual(obj, function () {
      try { window.loadCompleted(); } catch (err) { done(err); return; }
      done(null);
    });
  }

  // Puts edited save JSON into the running game, keeping the old state for Undo Apply.
  function applyText(text) {
    if (!enabled()) return;
    var S = serialization();
    if (!S) { setStatus('The game\'s save system wasn\'t found. Use Save File and Load From File instead.'); return; }
    var obj;
    try { obj = JSON.parse(text); } catch (err) { setStatus('The edited data isn’t valid JSON: ' + err.message); return; }
    if (!obj || obj.classInstance !== 'GameState' || typeof obj.characters !== 'object') { setStatus('That isn’t a TiTS save.'); return; }
    if (typeof S.isSaveLikelyCompatible === 'function' && S.isSaveLikelyCompatible(obj) === false &&
        !window.confirm('This save was made by a newer game version and may not work here. Apply anyway?')) return;
    var running = gameRunning();
    if (running && pulledStamp && gameStamp() !== pulledStamp &&
        !window.confirm('The game has moved on since the editor loaded it (game time changed). Applying will put the game back to the editor\'s copy and lose what happened since. Apply anyway?\n\n(Cancel, then Load from Game, to edit the current state instead.)')) return;
    if (!window.confirm('Put the edited data into the running game? It reloads like loading a save.' + (running ? ' Undo Apply can put it back.' : ''))) return;
    var backup = null;
    if (running) {
      try { backup = JSON.stringify(S.getSaveObject()); } catch (err) { backup = null; }
    }
    delete obj.edited;   // the editor's own marker; the game doesn't use it
    closeEditor();
    try {
      loadIntoGame(obj, function (err) {
        if (err) { setStatus('Applied, but the game failed while redrawing: ' + (err.message || err)); return; }
        if (backup) undoBackup = backup;
        pulledStamp = gameStamp();
        updateLiveButtons();
        setStatus('Applied to the running game. Save in-game to keep it.');
      });
    } catch (err) {
      // loadSaveObject throws before the game's state is replaced, so nothing changed.
      try { if (typeof window.SetGamestateMutation === 'function') window.SetGamestateMutation(false); } catch (e2) {}
      openEditor();
      setStatus('The game couldn’t load the edited data, so nothing was changed: ' + (err && err.message || err));
    }
  }

  function undoApply() {
    if (!undoBackup) return;
    if (!window.confirm('Put the game back to how it was just before the last Apply to Game?')) return;
    var obj = JSON.parse(undoBackup);
    closeEditor();
    try {
      loadIntoGame(obj, function () {
        undoBackup = null;
        pulledStamp = null;
        updateLiveButtons();
      });
    } catch (err) {
      try { if (typeof window.SetGamestateMutation === 'function') window.SetGamestateMutation(false); } catch (e2) {}
      openEditor();
      setStatus('Undo failed: ' + (err && err.message || err));
    }
  }
  window.tnSaveEditorPullFromGame = pullFromGame;
  window.tnSaveEditorApplyToGame = requestApply;

  /* ---------- Loading the editor into the frame ---------- */

  // Sends a page's Save File download link to handOff() instead of a download.
  // Used both inside the editor's page (bridge script) and from here (hookWindow).
  function hookAnchorClick(win, report) {
    var proto = win.HTMLAnchorElement.prototype;
    if (proto.__tnSaveEditorHooked) return;
    var original = proto.click;
    proto.click = function () {
      try {
        var href = String(this.href || '');
        var name = this.getAttribute('download');
        if (name == null && typeof this.download === 'string' && this.download) name = this.download;
        if (name != null && /^(blob|data):/i.test(href)) {
          report(href, name);
          return;
        }
      } catch (err) {}
      return original.apply(this, arguments);
    };
    proto.__tnSaveEditorHooked = true;
  }

  // Old Chromium (the desktop build is Electron 17 / Chrome 98) drops the editor's
  // Tailwind v4 CSS: everything sits in @layer blocks and some colours use oklch().
  // When @layer isn't supported, add a copy of each stylesheet with the layers
  // unwrapped (same order, so the cascade is unchanged) and oklch turned into rgb.
  // Runs inside the editor's page (bridge script).
  function legacyCssShim(win) {
    var doc = win.document;
    var probe = doc.createElement('style');
    probe.textContent = '@layer tnprobe{a{color:red}}';
    (doc.head || doc.documentElement).appendChild(probe);
    var layered = !!(probe.sheet && probe.sheet.cssRules.length);
    probe.remove();
    if (layered) return;
    function oklch(m, l, c, h) {
      l = parseFloat(l) / (/%/.test(l) ? 100 : 1); c = parseFloat(c); h = parseFloat(h) * Math.PI / 180;
      var a = c * Math.cos(h), b = c * Math.sin(h);
      var L = Math.pow(l + .3963377774 * a + .2158037573 * b, 3), M = Math.pow(l - .1055613458 * a - .0638541728 * b, 3), S = Math.pow(l - .0894841775 * a - 1.291485548 * b, 3);
      return 'rgb(' + [4.0767416621 * L - 3.3077115913 * M + .2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - .3413193965 * S, -.0041960863 * L - .7034186147 * M + 1.707614701 * S].map(function (x) {
        x = x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055;
        return Math.round(Math.max(0, Math.min(1, x)) * 255);
      }).join(',') + ')';
    }
    function fix(css) {
      css = css.replace(/@layer[^{;]*;/g, '');
      var out = '', i = 0, re = /@layer[^{;]*\{/g, m;
      while ((m = re.exec(css))) {
        var depth = 1, j = re.lastIndex;
        for (; j < css.length && depth; j++) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; }
        out += css.slice(i, m.index) + fix(css.slice(re.lastIndex, j - 1));
        i = re.lastIndex = j;
      }
      return (out + css.slice(i)).replace(/oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/[^)]*)?\)/g, oklch);
    }
    var done = [];
    function handle(link) {
      if (done.indexOf(link) >= 0 || !/stylesheet/i.test(link.rel || '') || !link.href) return;
      done.push(link);
      win.fetch(link.href).then(function (r) { return r.text(); }).then(function (css) {
        if (!/@layer|oklch\(/.test(css)) return;
        var s = doc.createElement('style');
        s.textContent = fix(css);
        link.parentNode ? link.parentNode.insertBefore(s, link.nextSibling) : doc.head.appendChild(s);
      }).catch(function () {});
    }
    // The built-in copy has its styles in the page itself, not in a linked file.
    function handleStyle(el) {
      var css = el.textContent || '';
      if (!css || done.indexOf(el) >= 0) return;
      done.push(el);
      if (/@layer|oklch\(/.test(css)) el.textContent = fix(css);
    }
    function scan() {
      Array.prototype.forEach.call(doc.querySelectorAll('link[rel~="stylesheet"]'), handle);
      Array.prototype.forEach.call(doc.querySelectorAll('style'), handleStyle);
    }
    new win.MutationObserver(scan).observe(doc.documentElement, { childList: true, subtree: true });
    doc.addEventListener('DOMContentLoaded', scan);
    scan();
  }

  // Runs first inside the editor's page: keeps its settings apart from the game's
  // own storage, and hooks its Save File download.
  function bridgeSource() {
    return '(function(prefix){' +
      'try{var ls=window.localStorage;if(ls){var shim={' +
        'getItem:function(k){return ls.getItem(prefix+k)},' +
        'setItem:function(k,v){ls.setItem(prefix+k,String(v))},' +
        'removeItem:function(k){ls.removeItem(prefix+k)},' +
        'clear:function(){},key:function(){return null},length:0};' +
        'Object.defineProperty(window,"localStorage",{configurable:true,get:function(){return shim}})}}catch(e){}' +
      'try{(' + hookAnchorClick.toString() + ')(window,function(h,n){window.parent.tnSaveEditorHandOff(h,n)})}catch(e){}' +
      // Keep the inputs the editor makes, so the running game can be fed to its Load File.
      'try{var ins=window.__tnSeInputs=[],ce=document.createElement;' +
        'document.createElement=function(t){var el=ce.apply(document,arguments);' +
        'if(String(t).toLowerCase()==="input"){ins.push(el);if(ins.length>20)ins.shift()}return el}}catch(e){}' +
      'try{(' + legacyCssShim.toString() + ')(window)}catch(e){}' +
    '})(' + JSON.stringify(STORAGE_PREFIX) + ');';
  }

  // base: the address the page's own links are read from (start-5's site), or '' for
  // the built-in copy, which has nothing to fetch.
  function buildLocalPage(html, base) {
    var inject = (base ? '<base href="' + base + '">' : '') + '<script>' + bridgeSource().replace(/<\/script/gi, '<\\/script') + '<\/script>';
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, function (m) { return m + inject; });
    if (/<html[^>]*>/i.test(html)) return html.replace(/<html[^>]*>/i, function (m) { return m + '<head>' + inject + '</head>'; });
    return '<head>' + inject + '</head>' + html;
  }

  // The editor built into the game (TN_SaveEditorPage_v3.5.js), or null.
  function builtinPage() {
    var p = window.TN_SAVE_EDITOR_PAGE;
    return p && typeof p.html === 'string' && p.html.length > 1000 ? p : null;
  }

  // Backup: if the page's own bridge script was blocked, hook it from here.
  function hookWindow() {
    try {
      var w = frame && frame.contentWindow;
      if (!w || !w.HTMLAnchorElement) return false;
      hookAnchorClick(w, handOff);
      return true;
    } catch (err) { return false; }
  }

  function editorStarted() {
    try {
      var d = frame && frame.contentDocument;
      return !!(d && d.querySelector('#app > *'));
    } catch (err) { return false; }
  }

  function useRemote(reason) {
    frameMode = 'remote';
    frameSource = '';
    updateLiveButtons();
    frame.removeAttribute('srcdoc');
    frame.src = EDITOR_URL;
    if (help) help.textContent = REMOTE_HELP + ' The editor couldn’t load inside the game (' + reason + '), so live editing is off and its Save File button may not work here: if nothing happens, tap Open in Browser and edit there.';
  }

  // Puts an editor page into the frame as the game's own page and waits for it to start.
  // source: 'site' (start-5's page, read through base) or 'builtin'.
  function startLocal(token, html, base, source) {
    frameMode = 'local';
    frameSource = source;
    updateLiveButtons();
    frame.removeAttribute('src');
    frame.srcdoc = buildLocalPage(html, base);
    if (help) {
      if (source === 'builtin') {
        var p = builtinPage();
        help.textContent = HELP_TEXT + ' This is the copy of the editor built into the game' +
          (p && p.version ? ' (version ' + p.version + (p.commitDate ? ', ' + p.commitDate : '') + ')' : '') +
          ', because start-5’s site couldn’t be reached (' + (siteFailed || 'no connection') + '). Tap Reload to try the site again.';
      } else {
        help.textContent = HELP_TEXT;
      }
    }
    var started = Date.now();
    (function check() {
      if (token !== loadToken || frameMode !== 'local' || frameSource !== source) return;
      if (editorStarted()) {
        hookWindow();
        setStatus('');
        if (!autoPulled) { autoPulled = true; pullFromGame(true); }
        return;
      }
      if (Date.now() - started > LOAD_TIMEOUT_MS) {
        setStatus('');
        if (source === 'site' && builtinPage()) {
          siteFailed = 'its page didn’t start';
          startLocal(token, builtinPage().html, '', 'builtin');
        } else {
          useRemote('it didn’t start');
        }
        return;
      }
      setTimeout(check, 250);
    })();
  }

  // fetch() with a time limit, so a site that never answers doesn't hold the editor up.
  function fetchSite(url) {
    var controller = null;
    try { if (typeof window.AbortController === 'function') controller = new window.AbortController(); } catch (err) {}
    var timer = null;
    var timeout = new Promise(function (resolve, reject) {
      timer = setTimeout(function () {
        try { if (controller) controller.abort(); } catch (err) {}
        reject(new Error('no answer in ' + Math.round(SITE_TIMEOUT_MS / 1000) + ' seconds'));
      }, SITE_TIMEOUT_MS);
    });
    var request = fetch(url, controller ? { cache: 'no-cache', signal: controller.signal } : { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    });
    return Promise.race([request, timeout]).then(function (html) {
      clearTimeout(timer);
      if (!/id=["']?app\b/.test(html)) throw new Error('the site sent a page that isn’t the editor');
      return html;
    }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  // trySite: false goes straight to the built-in copy if the site already failed this
  // session; Reload passes true to try the site again.
  function loadFrame(trySite) {
    var token = ++loadToken;
    frameMode = 'loading';
    frameSource = '';
    autoPulled = false;
    pulledStamp = null;
    updateLiveButtons();
    setStatus('');
    closeSavePrompt();
    if (help) help.textContent = HELP_TEXT;
    frame.removeAttribute('src');
    frame.removeAttribute('srcdoc');
    if (!('srcdoc' in frame)) { useRemote('old WebView'); return; }
    var builtin = builtinPage();
    if (trySite) siteFailed = '';
    if (typeof window.fetch !== 'function' && !siteFailed) siteFailed = 'old WebView';
    if (siteFailed && builtin) { startLocal(token, builtin.html, '', 'builtin'); return; }
    if (typeof window.fetch !== 'function') { useRemote('old WebView'); return; }
    setStatus('Loading the editor…');
    fetchSite(EDITOR_URL).then(function (html) {
      if (token !== loadToken) return;
      siteFailed = '';
      startLocal(token, html, EDITOR_URL, 'site');
    }).catch(function (err) {
      if (token !== loadToken) return;
      setStatus('');
      var reason = String(err && err.message || err || 'no connection');
      if (/failed to fetch|networkerror|load failed|network request failed/i.test(reason)) reason = 'no connection to it from here';
      siteFailed = reason;
      if (builtin) startLocal(token, builtin.html, '', 'builtin');
      else useRemote(reason);
    });
  }

  /* ---------- Panel ---------- */

  function openEditor() {
    if (!enabled()) return;
    if (!panel) {
      var style = document.createElement('style');
      style.textContent = '#tn-save-editor-panel{position:fixed;inset:0;z-index:2147483001;display:flex;flex-direction:column;background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);font:14px sans-serif}' +
        '#tn-save-editor-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px;background:var(--foregroundColorB,#2C3649)}' +
        '#tn-save-editor-toolbar button,#tn-save-editor-toolbar a{background:var(--foregroundColorA,#333E52);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B);border-radius:6px;padding:8px;text-decoration:none;font:inherit;cursor:pointer}' +
        '#tn-save-editor-toolbar strong{margin-right:auto}' +
        '#tn-save-editor-help{padding:8px 12px;font-size:12px;line-height:1.4}' +
        '#tn-save-editor-status{display:none;padding:8px 12px;font-size:13px;line-height:1.4;background:var(--foregroundColorA,#333E52);border-top:1px solid var(--paleColor,#53677B)}' +
        '#tn-save-editor-frame{width:100%;flex:1;min-height:100px;background:#fff;border:0}' +
        '#tn-save-editor-prompt{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);padding:16px;box-sizing:border-box}' +
        '#tn-save-editor-prompt .tn-se-box{width:100%;max-width:420px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:10px;background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B)}' +
        '#tn-save-editor-prompt strong{font-size:16px}' +
        '#tn-save-editor-prompt p{margin:0;font-size:13px;line-height:1.4}' +
        '#tn-save-editor-prompt .tn-se-note:empty{display:none}' +
        '#tn-save-editor-prompt input{width:100%;box-sizing:border-box;padding:10px;font:inherit;font-size:15px;border-radius:6px;border:1px solid var(--paleColor,#53677B);background:var(--foregroundColorB,#2C3649);color:var(--textColor,#fff)}' +
        '#tn-save-editor-prompt .tn-se-row{display:flex;gap:8px;justify-content:flex-end}' +
        '#tn-save-editor-prompt button{min-width:88px;padding:10px 14px;font:inherit;font-size:15px;border-radius:8px;cursor:pointer;background:var(--foregroundColorA,#333E52);color:var(--textColor,#fff);border:1px solid var(--paleColor,#53677B)}' +
        '#tn-save-editor-prompt button.tn-se-primary{background:var(--paleColor,#53677B);font-weight:bold}' +
        '#tn-save-editor-prompt button:disabled{opacity:.6;cursor:default}';
      document.head.appendChild(style);

      panel = document.createElement('section');
      panel.id = 'tn-save-editor-panel';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Save editor');
      var toolbar = document.createElement('div');
      toolbar.id = 'tn-save-editor-toolbar';
      var label = document.createElement('strong');
      label.textContent = 'TiTS Save Editor';
      toolbar.appendChild(label);

      function button(text, callback) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', callback);
        toolbar.appendChild(b);
        return b;
      }

      liveButtons.push(button('⇩ Load from Game', function () {
        if (pulledStamp && !window.confirm('Reload the running game into the editor? Edits not yet applied are lost.')) return;
        pullFromGame(false);
      }));
      liveButtons.push(button('⇧ Apply to Game', requestApply));
      var undoBtn = button('↶ Undo Apply', undoApply);
      undoBtn.__undo = true;
      liveButtons.push(undoBtn);
      updateLiveButtons();
      var external = document.createElement('a');
      external.href = EDITOR_URL;
      external.target = '_blank';
      external.rel = 'noopener noreferrer';
      external.textContent = 'Open in Browser ↗';
      toolbar.appendChild(external);
      button('Reload', function () { if (frame) loadFrame(true); });
      button('Close', closeEditor);
      panel.appendChild(toolbar);

      help = document.createElement('div');
      help.id = 'tn-save-editor-help';
      help.textContent = HELP_TEXT;
      panel.appendChild(help);

      status = document.createElement('div');
      status.id = 'tn-save-editor-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      panel.appendChild(status);

      frame = document.createElement('iframe');
      frame.id = 'tn-save-editor-frame';
      frame.title = 'start-5 TiTS save editor';
      frame.addEventListener('load', function () { if (frameMode === 'local') hookWindow(); });
      panel.appendChild(frame);
      document.body.appendChild(panel);
    }
    panel.style.display = 'flex';
    if (!frameMode) loadFrame(false);
    else if (frameMode === 'local' && gameRunning() && gameStamp() !== pulledStamp) {
      setStatus(pulledStamp
        ? 'The game has moved on since the editor loaded it. Tap Load from Game to edit the current state.'
        : 'A game is running. Tap Load from Game to edit it live.');
    }
  }

  function closeEditor() {
    closeSavePrompt();
    if (panel) panel.style.display = 'none';
  }
  function disableUI() {
    closeEditor();
    var button = document.getElementById('tn-save-editor-sidebar');
    if (button) button.remove();
  }
  function enableUI() { scheduleRefresh(); }
  window.tnOpenSaveEditor = openEditor;
  window.tnCloseSaveEditor = closeEditor;

  // Save/Load sidebar is React-rendered, so inject beside its native options.
  // This avoids attempting to use occupied bottom menu-button slots.
  function installSidebarButton() {
    if (!enabled()) {
      var oldButton = document.getElementById('tn-save-editor-sidebar');
      if (oldButton) oldButton.remove();
      return;
    }
    var importButton = document.getElementById('globalDataImport');
    var exportButton = document.getElementById('globalDataExport');
    if (!importButton || !exportButton) return;
    var sidebar = importButton.closest('.sidebarDetailsContainer');
    if (!sidebar || !sidebar.contains(exportButton)) return;
    if (sidebar.querySelector('#tn-save-editor-sidebar')) return;

    var button = document.createElement('div');
    button.id = 'tn-save-editor-sidebar';
    button.className = 'optionCategory';
    button.setAttribute('role', 'button');
    button.setAttribute('tabindex', '0');
    button.setAttribute('aria-label', 'Open TiTS Save Editor');
    button.innerHTML = '<span>✎ Save Editor</span>';
    button.addEventListener('click', openEditor);
    button.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openEditor();
      }
    });
    importButton.insertAdjacentElement('afterend', button);
  }

  var scheduled = false;
  function scheduleRefresh() {
    if (scheduled) return;
    scheduled = true;
    // Defer until React has finished this render pass.
    setTimeout(function () {
      scheduled = false;
      installSidebarButton();
    }, 0);
  }

  waitForModMenu();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      scheduleRefresh();
      new MutationObserver(scheduleRefresh).observe(document.body, { childList: true, subtree: true });
    }, { once: true });
  } else {
    scheduleRefresh();
    new MutationObserver(scheduleRefresh).observe(document.body, { childList: true, subtree: true });
  }
})();
