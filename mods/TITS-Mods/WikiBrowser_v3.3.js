/* Wiki Browser. Opens the Trials in Tainted Space wiki over the game and keeps its own search, links, and pages.
   Revision 2: the Wiki button lives in an "Info" section of the left sidebar whenever the
   main menu is showing (title screen or in-game menu), styled like the game's own sidebar
   buttons. If the sidebar is hidden, a small floating Info panel is used instead.
   The wiki overlay also closes with Android Back.
   Revision 3: other mods can add their own buttons to the Info section:
     window.tnInfo.addButton({ id, label, title, order, onClick })
     window.tnInfo.refresh()   // redraw after a label changes
   (Wiki is order 10; lower numbers appear first.)
   Revision 4 (Modv2.7): other mods can open the wiki on a search or a page:
     window.TnWikiBrowser()              // wiki home
     window.TnWikiBrowser('Gabilani')    // search (goes straight to the page on an exact match)
     window.TnWikiBrowser('https://wiki.smutosaur.us/TiTS/...')   // that page
   It returns true when the wiki opened, or false when the Wiki Browser is switched off
   in Android Mods. window.tnWikiEnabled() says which.
   Revision 5 (Modv2.8): Wiki buttons in the Codex too (this used to be TN_CodexWiki_v2.7.js,
   now merged in here, so it's one file). In the Codex's left sidebar, under the "Codex"
   header: "Wiki" opens the wiki, and while you read an entry (e.g. Gabilani) a
   "Look up: Gabilani" button searches the wiki for it. If the sidebar isn't shown, the
   Wiki button goes in the empty slot of the Codex's bottom menu (next to Appearance).
   The same Android Mods switch (Wiki Browser) turns the Info and Codex buttons on and off.
   Revision 6 (Modv3.2): the search box takes typing again. Every key pressed in the wiki
   also reached the game's own keyboard shortcuts, which pulled the box out of focus after
   each letter, so you had to tap the box again for every letter. Key presses inside the
   wiki now stay in the wiki, and if the box still loses focus right after a letter
   (without you tapping somewhere), it gets it back.
   Revision 7 (Modv3.3): saved pages for when the wiki is down or busy.
     - "Save" in the wiki's top bar opens the Saved pages panel with the page's name filled
       in. "Save page" downloads that page (through the wiki's own page API) and keeps it on
       this device. Pictures are kept too when the wiki allows it ("Save pictures too");
       otherwise they still load from the wiki while it's up.
     - "Import file" adds a page you saved from a normal web browser (Save page as > Web page,
       HTML only), for when the wiki won't let the game download it.
     - Saved pages open right inside the Wiki Browser, in dark colours. Links to other saved
       pages open their saved copies; other links go to the live wiki.
     - Opening a page that's saved (Wiki, Search, Codex "Look up", or another mod): if the
       device is offline or the wiki doesn't answer, the saved copy shows by itself. While the
       wiki is up, a "Saved copy" button appears in the bar instead.
     - The panel also has Update (download again), Update all, and Delete.
     - Pages are kept in this device's IndexedDB (no size cap like localStorage's 5 MB), and
       stay through rebuilds and game updates. They're per device: desktop and Android each
       keep their own.
     For other mods: window.TnWikiBrowser.offline.save(title), .list(), .open(title),
     .remove(title), .has(title). */
(function () {
    if (window.__tnWikiBrowserLoaded) return;
    window.__tnWikiBrowserLoaded = true;

    var WIKI_HOST = "wiki.smutosaur.us";
    var WIKI_BASE = "https://wiki.smutosaur.us/TiTS/";
    var HOME = "https://wiki.smutosaur.us/TiTS/Main_Page";
    var SEARCH = "https://wiki.smutosaur.us/TiTS/index.php?search=";
    var API = "https://wiki.smutosaur.us/TiTS/api.php";
    var MOD_ID = 'tn-wiki-browser';
    var MOD_NAME = 'Wiki Browser';
    var MOD_DESCRIPTION = 'Browse the TiTS wiki from the Info section of the main menu sidebar, and from the Codex (Wiki and Look up buttons). Save pages to read when the wiki is down.';
    var MAIN_MENU = 0;            // the game's UI state value for the main menu
    var SECTION_ID = 'tnInfoSection';
    var CODEX_SECTION_ID = 'tnCodexWikiSection';
    var CODEX_SCREEN = 7;         // the game's UI state value for the Codex screen
    var CODEX_SLOT = 3;           // bottom-menu fallback slot; the Codex leaves 3 empty
    var PICTURES_KEY = 'tn.wikiOffline.pictures';   // "Save pictures too" (on unless "0")
    var MAX_PICTURES = 60;                          // per page
    var MAX_PICTURE_BYTES = 1500000;                // per picture
    var PROBE_MS = 8000;                            // how long the wiki gets to answer

    // The Android Mods switch counts only while that menu is running (Android).
    // On desktop, or without the menu, the Wiki is always on.
    function enabled() {
        if ((window.tnModMenuActive===true&&typeof window.isTnModEnabled==="function")) return window.isTnModEnabled(MOD_ID);
        return true;
    }

    function debug(msg) {
        try { if ((window.tnModMenuActive===true&&typeof window.tnDebugLog==="function")) window.tnDebugLog('[Wiki] ' + msg); } catch (err) {}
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

    // Runtime scripts may load in any order, so retry until the menu exists.
    function waitForModMenu(tries) {
        tries = tries || 0;
        if (registerToggle()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;   // no TN menu running
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ---------------------------------------------------------------------
    // Page names
    // ---------------------------------------------------------------------
    // "anno_(crew)" -> "Anno (crew)", the way the wiki writes page titles.
    function normTitle(t) {
        t = String(t == null ? '' : t).split('#')[0].replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
        if (!t) return '';
        return t.charAt(0).toUpperCase() + t.slice(1);
    }
    function keyOf(t) { return normTitle(t).toLowerCase(); }

    // The wiki page a link points to, or '' if it isn't a wiki page.
    function titleFromUrl(url) {
        var u;
        try { u = new URL(String(url), WIKI_BASE); } catch (err) { return ''; }
        if (u.hostname !== WIKI_HOST) return '';
        var p = u.searchParams;
        if (p.get('title')) return normTitle(p.get('title'));
        if (p.get('search')) return normTitle(p.get('search'));
        var m = u.pathname.match(/^\/TiTS\/(.+)$/);
        if (!m || /\.php$/i.test(m[1])) return '';
        var name;
        try { name = decodeURIComponent(m[1]); } catch (err) { name = m[1]; }
        if (/^(Special|File|Category|Template|Talk|User|MediaWiki|Help):/i.test(name)) return '';
        return normTitle(name);
    }
    function fragmentOf(url) {
        var i = String(url || '').indexOf('#');
        return i < 0 ? '' : String(url).slice(i + 1);
    }
    function pageUrl(title) { return WIKI_BASE + encodeURIComponent(normTitle(title).replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':'); }

    // ---------------------------------------------------------------------
    // Saved pages (IndexedDB, with a localStorage fallback)
    // ---------------------------------------------------------------------
    // Record: { key, title, html, savedAt, source: 'wiki'|'import', aliases: [keys], size,
    //           pictures: kept, picturesOnline: left as links }
    var store = (function () {
        var DB = 'tnWikiOffline', STORE = 'pages', LS = 'tn.wikiOffline.pages.v1';
        var dbPromise = null;
        var useLS = false;
        function open() {
            if (useLS) return Promise.reject(new Error('using localStorage'));
            if (dbPromise) return dbPromise;
            dbPromise = new Promise(function (resolve, reject) {
                var idb;
                try { idb = window.indexedDB; } catch (err) { idb = null; }
                if (!idb) { reject(new Error('IndexedDB not available')); return; }
                var req;
                try { req = idb.open(DB, 1); } catch (err) { reject(err); return; }
                req.onupgradeneeded = function () {
                    var db = req.result;
                    if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' });
                };
                req.onsuccess = function () { resolve(req.result); };
                req.onerror = function () { reject(req.error || new Error('IndexedDB open failed')); };
            });
            dbPromise.catch(function (err) {
                useLS = true;
                debug('IndexedDB unavailable (' + err + '); saved pages use localStorage (about 5 MB)');
            });
            return dbPromise;
        }
        function lsAll() {
            try { var o = JSON.parse(localStorage.getItem(LS) || '{}'); return o && typeof o === 'object' ? o : {}; }
            catch (err) { return {}; }
        }
        function lsWrite(o) { localStorage.setItem(LS, JSON.stringify(o)); }
        function run(mode, fn) {
            return open().then(function (db) {
                return new Promise(function (resolve, reject) {
                    var tx = db.transaction(STORE, mode);
                    var os = tx.objectStore(STORE);
                    var out;
                    var req = fn(os);
                    if (req) req.onsuccess = function () { out = req.result; };
                    tx.oncomplete = function () { resolve(out); };
                    tx.onerror = function () { reject(tx.error || new Error('IndexedDB error')); };
                    tx.onabort = function () { reject(tx.error || new Error('IndexedDB aborted')); };
                });
            });
        }
        return {
            get: function (key) {
                return run('readonly', function (os) { return os.get(key); })
                    .catch(function () { return lsAll()[key]; })
                    .then(function (r) { return r || null; });
            },
            put: function (rec) {
                return run('readwrite', function (os) { return os.put(rec); })
                    .catch(function (err) {
                        if (!useLS) throw err;
                        var o = lsAll(); o[rec.key] = rec; lsWrite(o);
                    });
            },
            del: function (key) {
                return run('readwrite', function (os) { return os.delete(key); })
                    .catch(function (err) {
                        if (!useLS) throw err;
                        var o = lsAll(); delete o[key]; lsWrite(o);
                    });
            },
            all: function () {
                return run('readonly', function (os) { return os.getAll(); })
                    .catch(function () { var o = lsAll(); return Object.keys(o).map(function (k) { return o[k]; }); })
                    .then(function (list) { return list || []; });
            },
            kind: function () { return useLS ? 'localStorage' : 'IndexedDB'; }
        };
    })();

    // A small index in memory, so buttons know right away whether a page is saved.
    var savedIndex = [];   // [{ key, title, aliases, savedAt, size, source, pictures, picturesOnline }]
    function indexEntry(rec) {
        return { key: rec.key, title: rec.title, aliases: rec.aliases || [], savedAt: rec.savedAt,
                 size: rec.size || 0, source: rec.source, pictures: rec.pictures || 0, picturesOnline: rec.picturesOnline || 0 };
    }
    function reloadIndex() {
        return store.all().then(function (list) {
            savedIndex = list.map(indexEntry).sort(function (a, b) { return a.title.localeCompare(b.title); });
            return savedIndex;
        }).catch(function (err) { debug('Could not read saved pages: ' + err); return savedIndex; });
    }
    function findSaved(title) {
        var k = keyOf(title);
        if (!k) return null;
        for (var i = 0; i < savedIndex.length; i++) {
            var e = savedIndex[i];
            if (e.key === k || e.aliases.indexOf(k) >= 0) return e;
        }
        return null;
    }

    // ---------------------------------------------------------------------
    // Cleaning a page for keeping: no scripts, no forms, absolute links, dark-friendly colours
    // ---------------------------------------------------------------------
    var DROP = 'script,iframe,frame,frameset,object,embed,applet,form,input,button,textarea,select,link,meta,base,noscript,style,template,svg script';
    function cleanInto(container, baseHref) {
        Array.prototype.slice.call(container.querySelectorAll(DROP)).forEach(function (el) { el.remove(); });
        // MediaWiki's [edit] links
        Array.prototype.slice.call(container.querySelectorAll('.mw-editsection')).forEach(function (el) { el.remove(); });
        Array.prototype.slice.call(container.querySelectorAll('*')).forEach(function (el) {
            Array.prototype.slice.call(el.attributes).forEach(function (a) {
                var name = a.name.toLowerCase();
                var val = a.value;
                if (name.indexOf('on') === 0 || name === 'srcset' || name === 'formaction' || name === 'ping') { el.removeAttribute(a.name); return; }
                if (name === 'href' || name === 'src' || name === 'xlink:href' || name === 'action' || name === 'poster') {
                    var v = String(val).trim();
                    if (/^(javascript|vbscript):/i.test(v) || (/^data:/i.test(v) && !(name === 'src' && /^data:image\//i.test(v)))) { el.removeAttribute(a.name); return; }
                    if (v && v.charAt(0) !== '#' && !/^data:/i.test(v)) {
                        try { el.setAttribute(a.name, new URL(v, baseHref).href); } catch (err) { el.removeAttribute(a.name); }
                    }
                    return;
                }
                if (name === 'style') {
                    // Light backgrounds and text colours from the wiki's tables would fight the dark view.
                    var s = String(val).replace(/(^|;)\s*(background(-color|-image)?|color|border-color)\s*:[^;]*/gi, '$1')
                        .replace(/url\s*\(/gi, 'x(');
                    if (s.replace(/[;\s]/g, '')) el.setAttribute('style', s); else el.removeAttribute('style');
                }
                if (name === 'bgcolor' || name === 'color' || name === 'background') el.removeAttribute(a.name);
            });
            if (el.tagName === 'A') { el.removeAttribute('target'); }
        });
        return container;
    }

    function parseHtml(html) {
        return new DOMParser().parseFromString('<!doctype html><html><head></head><body>' + html + '</body></html>', 'text/html');
    }

    function blobToDataUrl(blob) {
        return new Promise(function (resolve, reject) {
            var fr = new FileReader();
            fr.onload = function () { resolve(String(fr.result)); };
            fr.onerror = function () { reject(fr.error || new Error('read failed')); };
            fr.readAsDataURL(blob);
        });
    }

    function withTimeout(promise, ms, controller) {
        return new Promise(function (resolve, reject) {
            var t = setTimeout(function () {
                try { if (controller) controller.abort(); } catch (err) {}
                reject(Object.assign(new Error('timed out'), { kind: 'unreachable' }));
            }, ms);
            promise.then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
        });
    }

    // Keeps the pictures inside the page where the wiki lets the game read them.
    function embedPictures(doc) {
        var imgs = Array.prototype.slice.call(doc.querySelectorAll('img[src]')).filter(function (img) {
            return /^https?:/i.test(img.getAttribute('src'));
        });
        var kept = 0, online = 0;
        var cache = {};
        var list = imgs.slice(0, MAX_PICTURES);
        online += imgs.length - list.length;
        var i = 0;
        function one(img) {
            var src = img.getAttribute('src');
            var p = cache[src];
            if (!p) {
                var ctl = typeof AbortController === 'function' ? new AbortController() : null;
                p = cache[src] = withTimeout(fetch(src, { credentials: 'omit', cache: 'force-cache', signal: ctl ? ctl.signal : undefined }), 20000, ctl)
                    .then(function (r) {
                        if (!r.ok) throw new Error('HTTP ' + r.status);
                        return r.blob();
                    }).then(function (b) {
                        if (!/^image\//i.test(b.type || '')) throw new Error('not a picture');
                        if (b.size > MAX_PICTURE_BYTES) throw new Error('too big');
                        return blobToDataUrl(b);
                    });
            }
            return p.then(function (data) {
                img.setAttribute('data-tn-online', src);
                img.setAttribute('src', data);
                kept++;
            }, function () { online++; });
        }
        function worker() {
            if (i >= list.length) return Promise.resolve();
            var img = list[i++];
            return one(img).then(worker);
        }
        var workers = [];
        for (var w = 0; w < 4; w++) workers.push(worker());
        return Promise.all(workers).then(function () { return { kept: kept, online: online }; });
    }

    function picturesOn() {
        try { return localStorage.getItem(PICTURES_KEY) !== '0'; } catch (err) { return true; }
    }

    // ---------------------------------------------------------------------
    // Downloading a page through the wiki's own page API
    // ---------------------------------------------------------------------
    function apiGet(params) {
        var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        return withTimeout(fetch(API + '?' + q + '&origin=*', { credentials: 'omit', cache: 'no-store', signal: ctl ? ctl.signal : undefined }), 25000, ctl)
            .catch(function (err) {
                if (err && err.kind) throw err;
                throw Object.assign(new Error(String(err && err.message || err)), { kind: 'unreachable' });
            })
            .then(function (r) {
                if (r.status >= 500) throw Object.assign(new Error('HTTP ' + r.status), { kind: 'unreachable' });
                return r.text();
            })
            .then(function (text) {
                var data;
                try { data = JSON.parse(text); }
                catch (err) { throw Object.assign(new Error('not the page API (bot check page?)'), { kind: 'blocked' }); }
                return data;
            });
    }

    function parsePage(title) {
        return apiGet({ action: 'parse', format: 'json', formatversion: '2', prop: 'text|displaytitle',
                        redirects: '1', disableeditsection: '1', page: title.replace(/ /g, '_') });
    }

    // A name that isn't a page title yet (a search word): ask the wiki for its best match.
    function bestMatch(title) {
        return apiGet({ action: 'opensearch', format: 'json', limit: '1', namespace: '0', search: title })
            .then(function (data) { return data && data[1] && data[1][0] ? String(data[1][0]) : ''; });
    }

    function downloadPage(name) {
        var asked = normTitle(name);
        if (!asked) return Promise.reject(Object.assign(new Error('no page name'), { kind: 'noname' }));
        function tryTitle(t) {
            return parsePage(t).then(function (data) {
                if (data && data.error) {
                    if (data.error.code === 'missingtitle' || data.error.code === 'invalidtitle') return null;
                    throw Object.assign(new Error(data.error.info || data.error.code), { kind: 'api' });
                }
                if (!data || !data.parse) throw Object.assign(new Error('empty answer'), { kind: 'api' });
                return data.parse;
            });
        }
        return tryTitle(asked).then(function (parsed) {
            if (parsed) return parsed;
            return bestMatch(asked).then(function (t) {
                if (!t || keyOf(t) === keyOf(asked)) throw Object.assign(new Error('no such page'), { kind: 'missing' });
                return tryTitle(t).then(function (p2) {
                    if (!p2) throw Object.assign(new Error('no such page'), { kind: 'missing' });
                    return p2;
                });
            });
        }).then(function (parsed) {
            var html = typeof parsed.text === 'string' ? parsed.text : (parsed.text && parsed.text['*']) || '';
            var title = normTitle(parsed.title || asked);
            var aliases = [keyOf(asked)];
            (parsed.redirects || []).forEach(function (r) { if (r && r.from) aliases.push(keyOf(r.from)); });
            return { title: title, html: html, aliases: aliases };
        });
    }

    function finishRecord(title, html, aliases, source, baseHref) {
        var doc = parseHtml(html);
        cleanInto(doc.body, baseHref || pageUrl(title));
        var pics = picturesOn() ? embedPictures(doc) : Promise.resolve({
            kept: 0, online: doc.querySelectorAll('img[src^="http"]').length });
        var key = keyOf(title);
        // Keep the names an earlier save of this page answered to (an update keeps "anno" for "Anno Dorna").
        var before = store.get(key).catch(function () { return null; });
        return Promise.all([pics, before]).then(function (got) {
            var p = got[0], old = got[1];
            var out = doc.body.innerHTML;
            var uniq = [];
            (aliases || []).concat(old && old.aliases || []).forEach(function (a) { if (a && a !== key && uniq.indexOf(a) < 0) uniq.push(a); });
            var rec = { key: key, title: title, html: out, savedAt: Date.now(), source: source,
                        aliases: uniq, size: out.length, pictures: p.kept, picturesOnline: p.online };
            return store.put(rec).then(function () { return reloadIndex(); }).then(function () { return rec; });
        });
    }

    function savePage(name) {
        return downloadPage(name).then(function (pg) {
            return finishRecord(pg.title, pg.html, pg.aliases, 'wiki');
        }).then(function (rec) {
            debug('Saved "' + rec.title + '" (' + rec.size + ' chars, ' + rec.pictures + ' pictures kept, ' + rec.picturesOnline + ' online only)');
            return rec;
        });
    }

    // A page saved from a normal web browser ("Save page as", HTML only).
    function importHtml(text, fileName) {
        var doc = new DOMParser().parseFromString(String(text || ''), 'text/html');
        var canon = doc.querySelector('link[rel="canonical"][href]');
        var baseTag = doc.querySelector('base[href]');
        var baseHref = canon ? canon.getAttribute('href') : (baseTag ? baseTag.getAttribute('href') : WIKI_BASE);
        try { baseHref = new URL(baseHref, WIKI_BASE).href; } catch (err) { baseHref = WIKI_BASE; }
        var content = doc.querySelector('#mw-content-text .mw-parser-output') || doc.querySelector('#mw-content-text')
            || doc.querySelector('.mw-parser-output') || doc.querySelector('main') || doc.body;
        var head = doc.querySelector('#firstHeading');
        var title = normTitle(head && head.textContent)
            || normTitle(titleFromUrl(baseHref))
            || normTitle(String(doc.title || '').replace(/\s+[-\u2013\u2014|]\s+.*$/, ''))
            || normTitle(String(fileName || '').replace(/\.[^.]+$/, ''));
        if (!content || !title) return Promise.reject(Object.assign(new Error('no page in that file'), { kind: 'badfile' }));
        var html = content.innerHTML;
        if (!String(html).replace(/<[^>]*>/g, '').trim()) return Promise.reject(Object.assign(new Error('the page in that file is empty'), { kind: 'badfile' }));
        var aliases = [];
        var fromName = keyOf(String(fileName || '').replace(/\.[^.]+$/, '').replace(/\s+[-\u2013\u2014|]\s+.*$/, ''));
        if (fromName) aliases.push(fromName);
        return finishRecord(title, html, aliases, 'import', baseHref).then(function (rec) {
            debug('Imported "' + rec.title + '" from a file');
            return rec;
        });
    }

    function removePage(title) {
        var e = findSaved(title);
        if (!e) return Promise.resolve(false);
        return store.del(e.key).then(reloadIndex).then(function () { debug('Deleted saved "' + e.title + '"'); return true; });
    }

    // Whether the wiki answers at all. Any answer counts (even its bot check page);
    // no answer within PROBE_MS, or no network, counts as down.
    var wikiState = { down: false, checkedAt: 0 };
    function probeWiki() {
        if (navigator && navigator.onLine === false) {
            wikiState = { down: true, checkedAt: Date.now() };
            return Promise.resolve(false);
        }
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        return withTimeout(fetch(HOME, { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: ctl ? ctl.signal : undefined }), PROBE_MS, ctl)
            .then(function () { return true; }, function () { return false; })
            .then(function (up) {
                wikiState = { down: !up, checkedAt: Date.now() };
                if (!up) debug('The wiki did not answer');
                return up;
            });
    }

    function errorText(err, name) {
        var kind = err && err.kind;
        var page = name ? '“' + name + '”' : 'that page';
        if (kind === 'noname') return 'Type the name of a wiki page first (like Anno or Gabilani).';
        if (kind === 'missing') return 'The wiki has no page called ' + page + '.';
        if (kind === 'blocked') return 'The wiki sent its “checking your browser” page instead of ' + page + ', so it couldn\'t be saved from inside the game right now. Try again later, or open the page in a web browser, save it there (Save page as > Web page, HTML only) and use Import file.';
        if (kind === 'unreachable') return 'The wiki didn\'t answer, so ' + page + ' couldn\'t be saved. Try again once it\'s back.';
        if (kind === 'badfile') return 'That file has no wiki page in it. Save the page from a web browser as “Web page, HTML only” and import that.';
        if (err && /quota/i.test(String(err.name || err.message))) return 'There\'s no room left to save ' + page + ' on this device. Delete a saved page or turn off Save pictures too.';
        return 'Couldn\'t save ' + page + ' (' + String(err && err.message || err) + ').';
    }

    function fmtDate(ms) {
        try { return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
        catch (err) { return new Date(ms).toDateString(); }
    }
    function fmtSize(n) {
        if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
        return Math.max(1, Math.round(n / 1024)) + ' KB';
    }

    // ---------------------------------------------------------------------
    // How saved pages look (dark)
    // ---------------------------------------------------------------------
    var VIEW_CSS = ''
        + 'html,body{margin:0;background:#1b2130;color:#e6eaf2;font:16px/1.55 Lato,"Segoe UI",Roboto,sans-serif;}'
        + 'body{padding:0 1em 2.5em;}'
        + '.tnNote{position:sticky;top:0;z-index:5;margin:0 -1em 0.8em;padding:0.5em 1em;background:#262f44;color:#b9c3d6;font-size:0.85em;border-bottom:1px solid #34405a;}'
        + '.tnNote a{color:#00F5EF;cursor:pointer;text-decoration:underline;}'
        + 'h1.tnTitle{font-size:1.8em;font-weight:normal;margin:0.2em 0 0.4em;border-bottom:1px solid #34405a;padding-bottom:0.2em;}'
        + 'h1,h2,h3,h4,h5,h6{color:#f2f4f8;font-weight:bold;}'
        + 'h2{font-size:1.4em;border-bottom:1px solid #34405a;padding-bottom:0.15em;margin-top:1.2em;}'
        + 'a{color:#7fd4ff;}a:visited{color:#c9a7ff;}a.new{color:#ff8f8f;}'
        + 'a.tnSavedLink{color:#7dffb0;}'
        + 'img{max-width:100%;height:auto;}'
        + 'img.tnBroken{display:none;}'
        + '.tnNoPic{display:inline-block;padding:0.3em 0.6em;margin:0.2em;border:1px dashed #4a5878;border-radius:0.3em;color:#9aa6bd;font-size:0.85em;}'
        + 'table{border-collapse:collapse;max-width:100%;}'
        + 'th,td{border:1px solid #3a4660;padding:0.3em 0.5em;vertical-align:top;}'
        + 'th{background:#262f44;}'
        + '.infobox,.wikitable,.toc,.navbox,.thumbinner,.mw-references-wrap{background:#222a3c;border:1px solid #3a4660;}'
        + '.infobox{float:right;clear:right;margin:0 0 1em 1em;max-width:22em;font-size:0.92em;}'
        + '@media (max-width:640px){.infobox{float:none;margin:0 0 1em;max-width:none;width:100%;}}'
        + '.thumb.tright,.floatright{float:right;clear:right;margin:0.3em 0 0.8em 1em;}'
        + '.thumb.tleft,.floatleft{float:left;clear:left;margin:0.3em 1em 0.8em 0;}'
        + '.thumbinner{padding:0.3em;}.thumbcaption{font-size:0.85em;color:#b9c3d6;}'
        + '.toc{display:inline-block;padding:0.5em 1em;}.toc ul{list-style:none;padding-left:1em;}.toctitle h2{border:0;margin:0;font-size:1em;}'
        + 'pre,code{background:#11161f;color:#e6eaf2;padding:0.1em 0.3em;border-radius:0.2em;}'
        + 'pre{padding:0.6em;overflow:auto;}'
        + 'blockquote{border-left:3px solid #4a5878;margin-left:0;padding-left:1em;color:#c7cfdd;}'
        + 'hr{border:0;border-top:1px solid #34405a;}';

    // ---------------------------------------------------------------------
    // Wiki overlay
    // ---------------------------------------------------------------------
    var current = null;   // the open overlay's controller

    function closeWiki() {
        var root = document.getElementById("tnWiki");
        if (root) root.remove();
        current = null;
    }

    function ensureStyle() {
        if (document.getElementById("tnWikiStyle")) return;
        var style = document.createElement("style");
        style.id = "tnWikiStyle";
        style.textContent = "#tnWiki{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:var(--backgroundColor,#3D5174);color:var(--textColor,#fff);font-family:Lato,sans-serif;}"
            + "#tnWikiBar{display:flex;flex-wrap:wrap;align-items:center;gap:0.45em;padding:0.55em 0.7em;background:var(--foregroundColorB,#2C3649);box-shadow:0 0.2em 0.4em 0 var(--shadowColor,#202735);}"
            + "#tnWiki button{flex:0 0 auto;min-width:4.6em;height:2.4em;padding:0 0.8em;border:none;border-radius:0.3125em;background:var(--foregroundColorA,#333E52);color:var(--textColor,#fff);font:inherit;font-weight:bold;cursor:pointer;box-shadow:0 0.2em 0.4em 0 var(--shadowColor,#202735);}"
            + "#tnWiki button:hover,#tnWiki button:active{background:var(--highlightColor,#8D31B0);}"
            + "#tnWiki button[disabled]{opacity:0.5;cursor:default;}"
            + "#tnWiki button.tnHasSaved{background:#1f6f5c;}"
            + "#tnWiki button[hidden]{display:none;}"
            + "#tnWiki input[type=text]{flex:1 1 8em;min-width:0;height:2.4em;padding:0 0.75em;font:inherit;color:var(--textColor,#fff);background:var(--shadowColorSemiTransparent,rgba(32,39,53,.35));border:0.15em solid var(--foregroundColorA,#333E52);border-radius:0.3125em;outline:none;}"
            + "#tnWiki input[type=text]:hover,#tnWiki input[type=text]:focus{background:var(--foregroundColorA,#333E52);border-color:var(--focusColor,#00F5EF);}"
            + "#tnWikiNote{padding:0.45em 0.8em;background:#4a3a1c;color:#ffe2a8;font-size:0.9em;}"
            + "#tnWikiNote[hidden]{display:none;}"
            + "#tnWikiNote a{color:#00F5EF;cursor:pointer;text-decoration:underline;margin-left:0.4em;}"
            + "#tnWikiBody{flex:1;position:relative;min-height:0;}"
            + "#tnWikiFrame,#tnWikiSaved{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff;}"
            + "#tnWikiSaved{background:#1b2130;}"
            + "#tnWikiFrame[hidden],#tnWikiSaved[hidden]{display:none;}"
            + "#tnWikiPanel{position:absolute;inset:0;overflow:auto;background:#1b2130;color:#e6eaf2;padding:0.9em 1em 2em;box-sizing:border-box;}"
            + "#tnWikiPanel[hidden]{display:none;}"
            + "#tnWikiPanel h2{margin:0 0 0.5em;font-size:1.25em;}"
            + "#tnWikiPanel .tnRow{display:flex;flex-wrap:wrap;align-items:center;gap:0.5em;margin:0 0 0.6em;}"
            + "#tnWikiPanel label{display:inline-flex;align-items:center;gap:0.4em;cursor:pointer;}"
            + "#tnWikiPanel .tnHint{color:#9aa6bd;font-size:0.85em;margin:0 0 0.8em;}"
            + "#tnWikiPanel .tnStatus{min-height:1.3em;margin:0.2em 0 0.8em;color:#b9e8ff;}"
            + "#tnWikiPanel .tnStatus.tnBad{color:#ffb4b4;}"
            + "#tnWikiPanel ul{list-style:none;margin:0;padding:0;}"
            + "#tnWikiPanel li{display:flex;flex-wrap:wrap;align-items:center;gap:0.5em;padding:0.55em 0;border-top:1px solid #2e3850;}"
            + "#tnWikiPanel li .tnName{flex:1 1 10em;min-width:0;}"
            + "#tnWikiPanel li .tnName b{display:block;cursor:pointer;color:#7dffb0;}"
            + "#tnWikiPanel li .tnName small{color:#9aa6bd;}"
            + "#tnWikiPanel li button{min-width:0;height:2.1em;font-size:0.9em;}"
            + "#tnWikiPanel .tnEmpty{color:#9aa6bd;padding:0.6em 0;}"
            // Info section in the left sidebar
            + "#" + SECTION_ID + "{clear:both;padding-top:0.6em;}"
            + "#" + SECTION_ID + " .tnInfoButtons{clear:both;padding-top:0.3em;}"
            + "#" + SECTION_ID + " .optionCategory{cursor:pointer;user-select:none;}"
            + "#" + SECTION_ID + " .optionCategory:active{background:var(--highlightColor,#8D31B0);}"
            // Codex sidebar buttons
            + "#" + CODEX_SECTION_ID + "{clear:both;padding-top:0.5em;}"
            + "#" + CODEX_SECTION_ID + " .optionCategory{cursor:pointer;user-select:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}"
            + "#" + CODEX_SECTION_ID + " .optionCategory:active{background:var(--highlightColor,#8D31B0);}"
            // Floating fallback when the sidebar is hidden
            + "#" + SECTION_ID + ".tnInfoFloating{position:fixed;left:0.8em;top:4.5em;z-index:50;width:11em;padding:0.6em;"
            + "background:var(--foregroundColorB,#2C3649);border-radius:0.4em;box-shadow:0 0.2em 0.4em 0 var(--shadowColor,#202735);}";
        document.head.appendChild(style);
    }

    // Opens the overlay on a live wiki address, or on a saved page with { saved: 'Title' }.
    function openWiki(url, opts) {
        if (!enabled()) return;
        opts = opts || {};
        closeWiki();
        ensureStyle();
        var root = document.createElement("div");
        root.id = "tnWiki";
        root.innerHTML = ''
            + '<div id="tnWikiBar">'
            + '<button type="button" data-wiki="back">Back</button>'
            + '<button type="button" data-wiki="forward">Forward</button>'
            + '<button type="button" data-wiki="home">Home</button>'
            + '<input data-wiki="query" type="text" placeholder="Search the wiki"'
            + ' autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search">'
            + '<button type="button" data-wiki="go">Search</button>'
            + '<button type="button" data-wiki="savedcopy" hidden title="Show the copy of this page saved on this device.">Saved copy</button>'
            + '<button type="button" data-wiki="save" title="Keep a page on this device for when the wiki is down.">Save</button>'
            + '<button type="button" data-wiki="saved" title="Pages saved on this device.">Saved</button>'
            + '<button type="button" data-wiki="close">Close</button>'
            + '</div>'
            + '<div id="tnWikiNote" data-wiki="note" hidden></div>'
            + '<div id="tnWikiBody">'
            + '<iframe id="tnWikiFrame" data-wiki="frame"></iframe>'
            + '<iframe id="tnWikiSaved" data-wiki="savedframe" sandbox="allow-same-origin" hidden title="Saved wiki page"></iframe>'
            + '<div id="tnWikiPanel" data-wiki="panel" hidden>'
            + '<h2 data-wiki="panelhead">Saved pages</h2>'
            + '<p class="tnHint">Saved pages stay on this device and open here when the wiki is down or busy. Type a page\'s name as the wiki writes it (like Anno or Zheng Shi Station).</p>'
            + '<div class="tnRow"><input data-wiki="savename" type="text" placeholder="Page to save"'
            + ' autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">'
            + '<button type="button" data-wiki="savenow">Save page</button></div>'
            + '<div class="tnRow"><label><input data-wiki="pictures" type="checkbox"> Save pictures too</label>'
            + '<button type="button" data-wiki="import" title="Add a wiki page you saved from a web browser (Save page as > Web page, HTML only).">Import file</button>'
            + '<input data-wiki="file" type="file" accept=".html,.htm,text/html" hidden>'
            + '<button type="button" data-wiki="updateall">Update all</button>'
            + '<button type="button" data-wiki="panelclose">Back to page</button></div>'
            + '<div class="tnStatus" data-wiki="status" role="status" aria-live="polite"></div>'
            + '<ul data-wiki="list"></ul>'
            + '</div>'
            + '</div>';
        document.body.appendChild(root);
        var $ = function (name) { return root.querySelector('[data-wiki=' + name + ']'); };
        var frame = $('frame'), savedFrame = $('savedframe'), panel = $('panel');
        var query = $('query'), note = $('note'), saveName = $('savename'), statusEl = $('status');
        var listEl = $('list'), fileInput = $('file'), pictures = $('pictures');
        var savedCopyBtn = $('savedcopy');
        pictures.checked = picturesOn();

        // History: { live: url } or { saved: key, frag }
        var stack = [];
        var at = -1;
        var busy = false;

        function setNote(html) {
            if (!html) { note.hidden = true; note.innerHTML = ''; return; }
            note.innerHTML = html;
            note.hidden = false;
        }
        function setStatus(text, bad) {
            statusEl.textContent = text || '';
            statusEl.className = 'tnStatus' + (bad ? ' tnBad' : '');
        }
        function entryTitle(entry) {
            if (!entry) return '';
            if (entry.saved) { var e = findSaved(entry.saved); return e ? e.title : ''; }
            if (entry.live === HOME) return 'Main Page';
            return titleFromUrl(entry.live);
        }
        function updateSavedCopyButton() {
            var entry = stack[at];
            var e = entry && entry.live ? findSaved(entryTitle(entry)) : null;
            savedCopyBtn.hidden = !e;
            savedCopyBtn.className = e ? 'tnHasSaved' : '';
            if (e) savedCopyBtn.title = 'Show the copy of “' + e.title + '” saved on ' + fmtDate(e.savedAt) + '.';
        }

        function showLive(url) {
            panel.hidden = true;
            savedFrame.hidden = true;
            frame.hidden = false;
            if (frame.getAttribute('src') !== url) frame.setAttribute('src', url);
            setNote('');
            updateSavedCopyButton();
            var title = titleFromUrl(url) || (url === HOME ? 'Main Page' : '');
            var e = findSaved(title);
            var myAt = at;
            // If the wiki is down, show the saved copy by itself; if no copy, point to Saved.
            probeWiki().then(function (up) {
                if (up || !root.isConnected || at !== myAt || !stack[at] || !stack[at].live) return;
                if (e) {
                    stack[at] = { saved: e.key, frag: fragmentOf(url), auto: true };
                    showSaved(e.key, fragmentOf(url), 'The wiki didn\'t answer, so this is your saved copy.');
                } else {
                    setNote('The wiki didn\'t answer. Pages you\'ve saved are under <a data-wiki-note="saved">Saved</a>.');
                }
            });
        }

        function renderSaved(rec, frag, why) {
            var d = savedFrame.contentDocument;
            if (!d || !d.body) return false;
            d.head.innerHTML = '<meta charset="utf-8"><base href="' + esc(pageUrl(rec.title)) + '"><style>' + VIEW_CSS + '</style>';
            var bits = [];
            if (why) bits.push(esc(why));
            bits.push('Saved copy from ' + esc(fmtDate(rec.savedAt)) + (rec.source === 'import' ? ' (imported)' : '') + '.');
            bits.push('<a data-tn-act="live">Open the live page</a>');
            d.body.innerHTML = '<div class="tnNote">' + bits.join(' ') + '</div>'
                + '<h1 class="tnTitle">' + esc(rec.title) + '</h1>'
                + '<div class="mw-parser-output">' + rec.html + '</div>';
            // Mark links to pages that are saved too.
            Array.prototype.slice.call(d.querySelectorAll('a[href]')).forEach(function (a) {
                var t = titleFromUrl(a.getAttribute('href'));
                if (t && findSaved(t)) a.classList.add('tnSavedLink');
            });
            // Pictures that weren't kept and can't load right now.
            Array.prototype.slice.call(d.querySelectorAll('img')).forEach(function (img) {
                function broken() {
                    if (img.classList.contains('tnBroken')) return;
                    img.classList.add('tnBroken');
                    var s = d.createElement('span');
                    s.className = 'tnNoPic';
                    s.textContent = 'Picture' + (img.getAttribute('alt') ? ': ' + img.getAttribute('alt') : '') + ' (needs the wiki)';
                    if (img.parentNode) img.parentNode.insertBefore(s, img.nextSibling);
                }
                img.addEventListener('error', broken);
                if (img.complete && img.naturalWidth === 0 && /^https?:/i.test(img.getAttribute('src') || '') && wikiState.down) broken();
            });
            if (!d.__tnWired) {
                d.__tnWired = true;
                d.addEventListener('click', onSavedClick);
                d.addEventListener('keydown', function (event) { event.stopPropagation(); if (event.key === 'Escape' || event.key === 'Esc') closeWiki(); });
            }
            var target = frag ? (d.getElementById(frag) || d.getElementById(decodeURIComponent(frag))) : null;
            try {
                if (target && target.scrollIntoView) target.scrollIntoView();
                else if (savedFrame.contentWindow && savedFrame.contentWindow.scrollTo) savedFrame.contentWindow.scrollTo(0, 0);
            } catch (err) {}
            return true;
        }

        function showSaved(key, frag, why) {
            panel.hidden = true;
            frame.hidden = true;
            savedFrame.hidden = false;
            savedCopyBtn.hidden = true;
            setNote('');
            return store.get(key).then(function (rec) {
                if (!root.isConnected) return;
                if (!rec) { setNote('That saved page is gone. It may have been deleted.'); return; }
                function draw() {
                    if (!renderSaved(rec, frag, why)) {
                        // The frame's document isn't ready yet; try once it loads.
                        savedFrame.addEventListener('load', function once() {
                            savedFrame.removeEventListener('load', once);
                            renderSaved(rec, frag, why);
                        });
                        savedFrame.setAttribute('src', 'about:blank');
                    }
                }
                draw();
                debug('Showing saved "' + rec.title + '"');
            });
        }

        function show(entry) {
            if (entry.saved) showSaved(entry.saved, entry.frag);
            else showLive(entry.live);
        }
        function push(entry) {
            stack = stack.slice(0, at + 1);
            stack.push(entry);
            at = stack.length - 1;
            show(entry);
        }
        function go(url) {
            var cur = stack[at];
            if (cur && cur.live === url) { frame.setAttribute('src', url); showLive(url); return; }
            push({ live: url });
        }
        function goSaved(key, frag) { push({ saved: key, frag: frag || '' }); }

        function step(dir) {
            if (!panel.hidden) { panel.hidden = true; return; }
            var cur = stack[at];
            if (cur && cur.live) {
                try {
                    frame.contentWindow.history.go(dir);
                    return;
                } catch (err) {}
            }
            var next = at + dir;
            if (next < 0 || next >= stack.length) return;
            at = next;
            show(stack[at]);
        }

        function onSavedClick(event) {
            var a = event.target && event.target.closest ? event.target.closest('a') : null;
            if (!a) return;
            event.preventDefault();
            event.stopPropagation();
            if (a.getAttribute('data-tn-act') === 'live') {
                var cur = stack[at];
                var e = cur && cur.saved ? findSaved(cur.saved) : null;
                go(e ? pageUrl(e.title) + (cur.frag ? '#' + cur.frag : '') : HOME);
                return;
            }
            var href = a.getAttribute('href') || '';
            if (href.charAt(0) === '#') {
                var d = savedFrame.contentDocument;
                var id = href.slice(1);
                var t = d && (d.getElementById(id) || d.getElementById(decodeURIComponent(id)));
                if (t && t.scrollIntoView) t.scrollIntoView();
                return;
            }
            var title = titleFromUrl(href);
            var saved = title ? findSaved(title) : null;
            if (saved) { goSaved(saved.key, fragmentOf(href)); return; }
            if (/^https?:/i.test(href)) go(href);
        }

        // --- Saved pages panel ---
        function renderList() {
            $('panelhead').textContent = 'Saved pages (' + savedIndex.length + ')';
            $('updateall').disabled = busy || !savedIndex.some(function (e) { return e.source === 'wiki'; });
            if (!savedIndex.length) {
                listEl.innerHTML = '<li class="tnEmpty">Nothing saved yet.</li>';
                return;
            }
            listEl.innerHTML = savedIndex.map(function (e) {
                var info = 'Saved ' + fmtDate(e.savedAt) + ' · ' + fmtSize(e.size)
                    + (e.source === 'import' ? ' · imported' : '')
                    + (e.pictures ? ' · ' + e.pictures + ' picture' + (e.pictures === 1 ? '' : 's') + ' kept' : '')
                    + (e.picturesOnline ? ' · ' + e.picturesOnline + ' picture' + (e.picturesOnline === 1 ? '' : 's') + ' need the wiki' : '');
                return '<li data-key="' + esc(e.key) + '"><span class="tnName"><b data-act="open">' + esc(e.title) + '</b><small>' + esc(info) + '</small></span>'
                    + '<button type="button" data-act="open">Open</button>'
                    + (e.source === 'wiki' ? '<button type="button" data-act="update"' + (busy ? ' disabled' : '') + '>Update</button>' : '')
                    + '<button type="button" data-act="delete">Delete</button></li>';
            }).join('');
        }
        function openPanel(prefill) {
            panel.hidden = false;
            if (prefill != null) saveName.value = prefill;
            setStatus(busy ? statusEl.textContent : '');
            reloadIndex().then(renderList);
            renderList();
        }
        function doSave(name, label) {
            if (busy) return Promise.resolve();
            name = normTitle(name);
            if (!name) { setStatus(errorText({ kind: 'noname' }), true); return Promise.resolve(); }
            busy = true;
            setStatus((label || 'Saving') + ' “' + name + '”…');
            renderList();
            return savePage(name).then(function (rec) {
                busy = false;
                var pics = rec.pictures || rec.picturesOnline
                    ? ' ' + (rec.pictures ? rec.pictures + ' picture' + (rec.pictures === 1 ? '' : 's') + ' kept' : 'No pictures kept')
                      + (rec.picturesOnline ? ', ' + rec.picturesOnline + ' still need the wiki' : '') + '.'
                    : '';
                setStatus('Saved “' + rec.title + '”.' + pics);
                renderList();
                updateSavedCopyButton();
                return rec;
            }, function (err) {
                busy = false;
                setStatus(errorText(err, name), true);
                renderList();
                debug('Save failed for "' + name + '": ' + (err && err.kind) + ' ' + (err && err.message));
                return null;
            });
        }
        function updateAll() {
            var names = savedIndex.filter(function (e) { return e.source === 'wiki'; }).map(function (e) { return e.title; });
            var done = 0, failed = [];
            function next() {
                if (!names.length) {
                    setStatus('Updated ' + done + ' page' + (done === 1 ? '' : 's') + '.' + (failed.length ? ' Couldn\'t update: ' + failed.join(', ') + '.' : ''), failed.length > 0);
                    return;
                }
                var n = names.shift();
                return doSave(n, 'Updating').then(function (rec) { if (rec) done++; else failed.push(n); return next(); });
            }
            return next();
        }
        var deleteArmed = null;
        listEl.addEventListener('click', function (event) {
            var btn = event.target.closest ? event.target.closest('[data-act]') : null;
            var li = event.target.closest ? event.target.closest('li[data-key]') : null;
            if (!btn || !li) return;
            var key = li.getAttribute('data-key');
            var e = findSaved(key) || savedIndex.filter(function (x) { return x.key === key; })[0];
            if (!e) return;
            var act = btn.getAttribute('data-act');
            if (act === 'open') { goSaved(e.key, ''); return; }
            if (act === 'update') { doSave(e.title, 'Updating'); return; }
            if (act === 'delete') {
                if (deleteArmed !== e.key) {
                    deleteArmed = e.key;
                    btn.textContent = 'Tap again to delete';
                    setTimeout(function () { if (deleteArmed === e.key) { deleteArmed = null; renderList(); } }, 4000);
                    return;
                }
                deleteArmed = null;
                removePage(e.key).then(function () {
                    setStatus('Deleted “' + e.title + '”.');
                    renderList();
                    updateSavedCopyButton();
                });
            }
        });
        $('savenow').onclick = function () { doSave(saveName.value); };
        $('updateall').onclick = function () { if (!busy) updateAll(); };
        $('panelclose').onclick = function () { panel.hidden = true; };
        pictures.onchange = function () {
            try { localStorage.setItem(PICTURES_KEY, pictures.checked ? '1' : '0'); } catch (err) {}
        };
        $('import').onclick = function () { fileInput.value = ''; fileInput.click(); };
        fileInput.onchange = function () {
            var f = fileInput.files && fileInput.files[0];
            if (!f) return;
            busy = true;
            setStatus('Importing ' + f.name + '…');
            var read = typeof f.text === 'function' ? f.text() : new Promise(function (resolve, reject) {
                var fr = new FileReader();
                fr.onload = function () { resolve(String(fr.result)); };
                fr.onerror = function () { reject(fr.error); };
                fr.readAsText(f);
            });
            read.then(function (text) { return importHtml(text, f.name); }).then(function (rec) {
                busy = false;
                setStatus('Imported “' + rec.title + '”.');
                renderList();
                updateSavedCopyButton();
            }, function (err) {
                busy = false;
                setStatus(errorText(err), true);
                renderList();
            });
        };

        // --- Bar ---
        $('back').onclick = function () { step(-1); };
        $('forward').onclick = function () { step(1); };
        $('home').onclick = function () { go(HOME); };
        $('go').onclick = function () {
            var text = query.value.trim();
            if (!text) { go(HOME); return; }
            var e = findSaved(text);
            if (e && (wikiState.down || navigator.onLine === false)) { goSaved(e.key, ''); return; }
            go(SEARCH + encodeURIComponent(text));
        };
        savedCopyBtn.onclick = function () {
            var cur = stack[at];
            var e = cur ? findSaved(entryTitle(cur)) : null;
            if (e) goSaved(e.key, cur && cur.live ? fragmentOf(cur.live) : '');
        };
        $('save').onclick = function () {
            var t = entryTitle(stack[at]);
            if (!t) { var q = query.value.trim(); if (q) t = normTitle(q); }
            openPanel(t || '');
            try { saveName.focus({ preventScroll: true }); } catch (err) {}
        };
        $('saved').onclick = function () { if (panel.hidden) openPanel(null); else panel.hidden = true; };
        $('close').onclick = closeWiki;
        note.addEventListener('click', function (event) {
            if (event.target && event.target.getAttribute && event.target.getAttribute('data-wiki-note') === 'saved') openPanel(null);
        });

        // Keys pressed in the wiki stay in the wiki. Without this, every letter typed in the
        // search box also reached the game's keyboard shortcuts, which took the box out of
        // focus, so only one letter went in per tap.
        var lastKeyAt = 0;
        ["keydown", "keyup", "keypress"].forEach(function (type) {
            root.addEventListener(type, function (event) {
                event.stopPropagation();
                if (event.target === query) lastKeyAt = Date.now();
                if (type !== "keydown") return;
                if (event.key === "Escape" || event.key === "Esc") {
                    event.preventDefault();
                    if (!panel.hidden) panel.hidden = true;
                    else closeWiki();
                } else if (event.key === "Enter" && event.target === query) {
                    event.preventDefault();
                    $('go').click();
                } else if (event.key === "Enter" && event.target === saveName) {
                    event.preventDefault();
                    $('savenow').click();
                }
            });
        });
        // Android's on-screen keyboard sends text through "input" events; keep those in too.
        [query, saveName].forEach(function (box) {
            box.addEventListener("input", function (event) {
                event.stopPropagation();
                if (box === query) lastKeyAt = Date.now();
            });
        });

        // Backup: if something still pulls focus out of the box right after a letter, and you
        // didn't tap anywhere, put it back so you can keep typing.
        var lastPointerAt = 0;
        root.addEventListener("pointerdown", function () { lastPointerAt = Date.now(); }, true);
        query.addEventListener("blur", function () {
            var typedAt = lastKeyAt;
            setTimeout(function () {
                if (!root.isConnected) return;
                var active = document.activeElement;
                if (active === query || active === frame || active === savedFrame) return;   // still typing, or reading the page
                if (active && active !== document.body && root.contains(active)) return; // a wiki button
                if (Date.now() - typedAt > 600) return;                    // not right after a letter
                if (lastPointerAt >= typedAt) return;                      // you tapped somewhere
                try { query.focus({ preventScroll: true }); } catch (err) { query.focus(); }
                debug('Search box focus restored after typing');
            }, 0);
        });

        current = {
            root: root,
            closePanel: function () { if (panel.hidden) return false; panel.hidden = true; return true; },
            openPanel: openPanel,
            goSaved: goSaved,
            go: go,
            state: function () { return { stack: stack.slice(), at: at, panel: !panel.hidden, busy: busy }; }
        };

        // First page
        if (opts.saved) {
            var first = findSaved(opts.saved);
            if (first) push({ saved: first.key, frag: opts.frag || '' });
            else push({ live: url || HOME });
        } else {
            push({ live: url || HOME });
        }
        if (opts.panel) openPanel(opts.prefill || null);
        debug('Wiki opened');
    }

    // Android Back closes the Saved panel first, then the wiki overlay, before the game sees it.
    document.addEventListener('backbutton', function (event) {
        if (!document.getElementById("tnWiki")) return;
        if (event && event.preventDefault) event.preventDefault();
        if (event && event.stopImmediatePropagation) event.stopImmediatePropagation();
        if (current && current.closePanel()) return;
        closeWiki();
    }, true);
    // ---------------------------------------------------------------------
    // "Info" section in the main menu's left sidebar
    // ---------------------------------------------------------------------
    // Shared button list, so other mods (like the Changelog) can live here too.
    var infoButtons = [];
    var infoApi = window.tnInfo || {};
    infoApi.addButton = function (spec) {
        if (!spec || !spec.id) return;
        infoButtons = infoButtons.filter(function (b) { return b.id !== spec.id; });
        infoButtons.push(spec);
        infoButtons.sort(function (a, b) { return (a.order || 50) - (b.order || 50); });
        infoApi.refresh();
    };
    infoApi.removeButton = function (id) {
        infoButtons = infoButtons.filter(function (b) { return b.id !== id; });
        infoApi.refresh();
    };
    infoApi.refresh = function () { removeSection(); schedule(); };
    // Buttons other mods queued before this file loaded.
    (infoApi.pending || []).forEach(function (spec) { infoButtons.push(spec); });
    delete infoApi.pending;
    window.tnInfo = infoApi;

    infoApi.addButton({
        id: 'wiki', label: 'Wiki', order: 10,
        title: 'Browse the Trials in Tainted Space wiki.',
        visible: function () { return enabled(); },
        onClick: function () { openWiki(HOME); }
    });
    function mainMenuShowing() {
        try { return !!(window.ui && ui.state && ui.state.mainElement === MAIN_MENU); }
        catch (err) { return false; }
    }

    function buildSection(floating) {
        var section = document.createElement('div');
        section.id = SECTION_ID;
        if (floating) section.className = 'tnInfoFloating';
        // Same header markup as the game's own sidebar headers.
        var head = document.createElement('div');
        head.className = 'headerText';
        head.textContent = 'Info';
        var line = document.createElement('div');
        line.className = 'headerLine head';
        var buttons = document.createElement('div');
        buttons.className = 'tnInfoButtons';
        infoButtons.forEach(function (spec) {
            try { if (typeof spec.visible === 'function' && !spec.visible()) return; } catch (err) { return; }
            var btn = document.createElement('div');
            btn.className = 'optionCategory';
            btn.id = 'tnInfo_' + spec.id;
            btn.setAttribute('role', 'button');
            btn.setAttribute('tabindex', '0');
            if (spec.title) btn.title = spec.title;
            var label = document.createElement('span');
            var text = typeof spec.label === 'function' ? spec.label() : spec.label;
            label.innerHTML = String(text == null ? spec.id : text);
            btn.appendChild(label);
            function run(event) {
                event.preventDefault();
                event.stopPropagation();
                try { spec.onClick(); } catch (err) { debug('ERROR in ' + spec.id + ': ' + err); }
            }
            btn.addEventListener('click', run);
            btn.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') run(event);
            });
            buttons.appendChild(btn);
        });
        section.appendChild(head);
        section.appendChild(line);
        section.appendChild(buttons);
        return section;
    }

    function removeSection() {
        var old = document.getElementById(SECTION_ID);
        if (old) old.remove();
    }

    function syncSection() {
        var anyVisible = infoButtons.some(function (b) {
            try { return typeof b.visible !== 'function' || b.visible(); } catch (err) { return false; }
        });
        if (!anyVisible || !mainMenuShowing()) { removeSection(); return; }
        // Ensure the style sheet exists even before the wiki has been opened once.
        ensureStyle();
        var host = document.querySelector('.leftSideBar .sidebarDetailsContainer');
        var existing = document.getElementById(SECTION_ID);
        if (host) {
            if (existing && existing.parentElement === host && host.lastElementChild === existing) return;
            if (existing) existing.remove();
            host.appendChild(buildSection(false));
            debug('Info section added to the sidebar');
        } else {
            if (existing && existing.classList.contains('tnInfoFloating')) return;
            if (existing) existing.remove();
            document.body.appendChild(buildSection(true));
            debug('Sidebar not found; floating Info panel used');
        }
    }

    // ---------------------------------------------------------------------
    // Wiki buttons in the Codex (left sidebar, under the "Codex" header)
    // ---------------------------------------------------------------------
    function visible(el) {
        try { return !!(el && el.getClientRects().length && el.offsetParent !== null); }
        catch (err) { return false; }
    }

    // The sidebar header the game draws on every Codex screen ("Codex", "Codex: Database"...).
    function codexHeader() {
        var heads = document.querySelectorAll('.sidebarDetailsContainer > .headerText');
        for (var i = 0; i < heads.length; i++) {
            var text = (heads[i].textContent || '').trim();
            if (/^Codex(?!: Mail)/.test(text) && visible(heads[i])) return heads[i];
        }
        return null;
    }

    function codexShowing() {
        try { if (window.ui && ui.state && ui.state.mainElement === CODEX_SCREEN) return true; }
        catch (err) {}
        return !!codexHeader();
    }

    function codexEntry() {
        try { return ui.state.codexEntry ? String(ui.state.codexEntry) : ''; }
        catch (err) { return ''; }
    }

    function codexHost() {
        var head = codexHeader();
        if (head) return head.parentElement;
        var boxes = document.querySelectorAll('.leftSideBar .sidebarDetailsContainer');
        for (var i = 0; i < boxes.length; i++) if (visible(boxes[i])) return boxes[i];
        return null;
    }

    function codexButton(id, text, tip, onClick) {
        var btn = document.createElement('div');
        btn.className = 'optionCategory';
        btn.id = id;
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.title = tip;
        var label = document.createElement('span');
        label.textContent = text;
        btn.appendChild(label);
        function run(event) {
            event.preventDefault();
            event.stopPropagation();
            try { onClick(); } catch (err) { debug('ERROR in Codex button: ' + err); }
        }
        btn.addEventListener('click', run);
        btn.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') run(event);
        });
        return btn;
    }

    function buildCodexSection(entry) {
        var section = document.createElement('div');
        section.id = CODEX_SECTION_ID;
        section.setAttribute('data-entry', entry);
        section.appendChild(codexButton('tnCodexWiki_home', 'Wiki',
            'Open the Trials in Tainted Space wiki.',
            function () { openWiki(HOME); }));
        if (entry) {
            section.appendChild(codexButton('tnCodexWiki_entry', 'Look up: ' + entry,
                'Look up “' + entry + '” on the Trials in Tainted Space wiki.',
                function () { openWiki(targetUrl(entry)); }));
        }
        return section;
    }

    function removeCodexSection() {
        var old = document.getElementById(CODEX_SECTION_ID);
        if (old) old.remove();
    }

    // Right after the header line, so the game's own redraws leave it above the entry list.
    function placeCodexSection(host, entry) {
        var headerLine = null;
        for (var c = host.firstElementChild; c; c = c.nextElementSibling) {
            if (c.classList && c.classList.contains('headerLine')) { headerLine = c; break; }
        }
        var existing = document.getElementById(CODEX_SECTION_ID);
        if (existing && existing.parentElement === host && existing.getAttribute('data-entry') === entry
            && (!headerLine || existing.previousElementSibling === headerLine)) return false;
        if (existing) existing.remove();
        var section = buildCodexSection(entry);
        if (headerLine && headerLine.nextSibling) host.insertBefore(section, headerLine.nextSibling);
        else host.appendChild(section);
        return true;
    }

    // Bottom-menu fallback, only when there's no sidebar to use.
    var codexBottomShowing = false;
    function addCodexBottomButton(entry) {
        try {
            var buttons = ui.state.buttons;
            if (buttons && buttons[CODEX_SLOT]) return;   // something already uses this slot
            var body = entry
                ? 'Look up “' + entry + '” on the Trials in Tainted Space wiki.'
                : 'Open the Trials in Tainted Space wiki.';
            ui.addButton(CODEX_SLOT, 'Wiki', function () { openWiki(targetUrl(entry)); }, 'Wiki', body);
            codexBottomShowing = true;
        } catch (err) { debug('ERROR adding the Codex menu button: ' + err); }
    }
    function removeCodexBottomButton() {
        if (!codexBottomShowing) return;
        codexBottomShowing = false;
        try {
            var b = ui.state.buttons && ui.state.buttons[CODEX_SLOT];
            if (b && b.title === 'Wiki' && typeof ui.removeButton === 'function') ui.removeButton(CODEX_SLOT);
        } catch (err) {}
    }

    var codexLastKey = null;
    function syncCodex() {
        var showing = codexShowing();
        if (!enabled() || !showing) {
            removeCodexSection();
            if (!showing) codexBottomShowing = false;   // the game cleared its own menu
            else removeCodexBottomButton();
            codexLastKey = null;
            return;
        }
        ensureStyle();
        var entry = codexEntry();
        var host = codexHost();
        var key;
        if (host) {
            removeCodexBottomButton();
            placeCodexSection(host, entry);
            key = 'side|' + entry;
            if (key !== codexLastKey) debug('Codex Wiki button shown' + (entry ? ' (Look up: ' + entry + ')' : ''));
        } else {
            removeCodexSection();
            addCodexBottomButton(entry);
            key = 'bottom|' + entry;
            if (key !== codexLastKey) debug('No Codex sidebar; Wiki button added to the Codex menu');
        }
        codexLastKey = key;
    }

    // For troubleshooting: TnWikiBrowser.status() (also written to the debug log).
    function status() {
        var head = codexHeader();
        var st = {
            enabled: enabled(),
            mainElement: (window.ui && ui.state) ? ui.state.mainElement : 'no ui',
            codexShowing: codexShowing(),
            codexHeader: head ? head.textContent : null,
            codexHost: !!codexHost(),
            codexButtons: !!document.getElementById(CODEX_SECTION_ID),
            codexBottomButton: codexBottomShowing,
            infoSection: !!document.getElementById(SECTION_ID),
            savedPages: savedIndex.length,
            savedIn: store.kind(),
            wikiDown: wikiState.down
        };
        debug('status ' + JSON.stringify(st));
        return st;
    }

    var scheduled = false;
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        setTimeout(function () {
            scheduled = false;
            try { syncSection(); } catch (err) { debug('ERROR ' + err); }
            try { syncCodex(); } catch (err) { debug('ERROR in Codex buttons: ' + err); }
        }, 0);
    }

    function disableUI() {
        closeWiki();
        infoApi.refresh();
    }
    function enableUI() {
        schedule();
    }
    // Turns a search word or a wiki link into the page to show.
    function targetUrl(what) {
        var text = String(what == null ? '' : what).trim();
        if (!text) return HOME;
        if (/^https?:\/\//i.test(text)) return text;
        return SEARCH + encodeURIComponent(text);
    }
    window.TnWikiBrowser = function (what) {
        if (!enabled()) return false;
        openWiki(targetUrl(what));
        return true;
    };
    window.TnWikiBrowser.version = '3.3';
    // Saved pages, for other mods and for troubleshooting.
    window.TnWikiBrowser.offline = {
        save: function (title) { return savePage(title); },                 // Promise<record>
        importHtml: function (text, fileName) { return importHtml(text, fileName); },
        list: function () { return reloadIndex().then(function (l) { return l.slice(); }); },
        has: function (title) { return !!findSaved(title); },
        get: function (title) { var e = findSaved(title); return e ? store.get(e.key) : Promise.resolve(null); },
        remove: function (title) { return removePage(title); },
        open: function (title) {                                                // true if it's saved
            if (!enabled()) return false;
            var e = findSaved(title);
            if (!e) return false;
            openWiki(pageUrl(e.title), { saved: e.key });
            return true;
        },
        panel: function (prefill) { if (!enabled()) return false; openWiki(HOME, { panel: true, prefill: prefill || '' }); return true; },
        probe: function () { return probeWiki(); },
        _titleFromUrl: titleFromUrl,
        _state: function () { return current ? current.state() : null; }
    };
    window.TnWikiBrowser.status = function () { return status(); };
    window.tnWikiEnabled = function () { return enabled(); };

    // Redraw the Info section whenever the game draws the main menu.
    function hook(tries) {
        tries = tries || 0;
        if (!window.ui || typeof ui.generateMainMenuButtons !== "function") {
            if (tries < 300) setTimeout(function () { hook(tries + 1); }, 400);
            return;
        }
        if (ui.generateMainMenuButtons.__tnWiki) return;
        var original = ui.generateMainMenuButtons;
        var wrapped = function () {
            var result = original.apply(this, arguments);
            schedule();
            return result;
        };
        wrapped.__tnWiki = true;
        ui.generateMainMenuButtons = wrapped;
        debug('Main menu hook ready');
    }

    function start() {
        if (!document.body) return;
        reloadIndex();
        // React may redraw the sidebar at any time; put the section back if it disappears,
        // and remove it when you leave the main menu.
        new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
        setInterval(schedule, 800);
        schedule();
        setTimeout(function () { debug('Loaded v3.3 (Info and Codex buttons, ' + savedIndex.length + ' saved pages in ' + store.kind() + ')'); }, 4000);
    }

    waitForModMenu();
    hook();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
