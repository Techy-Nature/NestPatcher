#!/usr/bin/env node
// Builds TN_SaveEditorPage_v#.#.js: start-5's TiTS save editor as one offline page
// that the Save Editor mod (TN_Save_Editor_v3.5.js and later) opens inside the game
// when start-5's site can't be reached.
//
// Usage:
//   git clone https://github.com/start-5/tits.js-save-editor
//   node mods/tools/build_save_editor_page.js tits.js-save-editor [mods/TITS-Mods/TN_SaveEditorPage_v3.5.js]
//
// Needs Node 18+ and npm (Termux: pkg install nodejs git). It runs `npm ci` in the
// editor's folder if node_modules is missing, builds the editor with Vite as one
// classic script (no modules, no extra files: fonts are inlined), and writes the page
// into a .js file that sets window.TN_SAVE_EDITOR_PAGE. The editor is MIT licensed
// (Copyright (c) 2025 start-5); the notice goes into the file.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function die(msg) { console.error('build_save_editor_page: ' + msg); process.exit(1); }

const repo = path.resolve(process.argv[2] || '');
const out = path.resolve(process.argv[3] || path.join(__dirname, '..', 'TITS-Mods', 'TN_SaveEditorPage_v3.5.js'));
const editor = path.join(repo, 'editor');
if (!process.argv[2] || !fs.existsSync(path.join(editor, 'package.json'))) {
  die('give the path of a tits.js-save-editor checkout (the folder that has editor/package.json).');
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = (cmd, args) => execFileSync(cmd, args, { cwd: editor, stdio: 'inherit' });

if (!fs.existsSync(path.join(editor, 'node_modules', 'vite'))) run(npm, ['ci']);

const OUT_DIR = 'out-tn-offline';
const configFile = path.join(editor, 'vite.tn-offline.config.mjs');
fs.writeFileSync(configFile, [
  "import { mergeConfig } from 'vite';",
  "import base from './vite.config.ts';",
  'export default mergeConfig(base, {',
  "  base: './',",
  '  build: {',
  "    outDir: '" + OUT_DIR + "',",
  '    emptyOutDir: true,',
  '    assetsInlineLimit: () => true,',
  '    cssCodeSplit: false,',
  '    modulePreload: false,',
  '    chunkSizeWarningLimit: 100000,',
  "    rollupOptions: { output: { format: 'iife', name: 'TnSaveEditor', inlineDynamicImports: true } },",
  '  },',
  '});',
  '',
].join('\n'));
try {
  run(npx, ['vite', 'build', '--config', configFile]);
} finally {
  try { fs.unlinkSync(configFile); } catch (err) {}
}

const dist = path.join(editor, OUT_DIR);
const assets = path.join(dist, 'assets');
const files = fs.existsSync(assets) ? fs.readdirSync(assets) : [];
const jsFiles = files.filter(f => /\.js$/.test(f));
const cssFiles = files.filter(f => /\.css$/.test(f));
if (jsFiles.length !== 1) die('expected one script from the build, got ' + jsFiles.length + ': ' + jsFiles.join(', '));
const leftovers = files.filter(f => !/\.(js|css|ico)$/.test(f));
if (leftovers.length) die('these files were not inlined: ' + leftovers.join(', '));

let js = fs.readFileSync(path.join(assets, jsFiles[0]), 'utf8');
let css = cssFiles.map(f => fs.readFileSync(path.join(assets, f), 'utf8')).join('\n');
if (/<!--/.test(js)) die('the script has "<!--" in it; it can\'t go inline safely.');
// The tabs were separate files; Vite still works out the old file's address for each
// one (from the page's address) though nothing is fetched. On a page with no proper
// address that throws, so leave it out.
js = js.replace(/new URL\("assets\/[^"]+\.js",document\.baseURI\)\.href/g, '""');
js = js.replace(/<\/(script)/gi, '<\\/$1');
css = css.replace(/<\/(style)/gi, '<\\/$1');
if (/url\(\s*["']?(?!data:|#)[^)]*\)/.test(css.replace(/url\(\s*["']?data:[^)]*\)/g, ''))) {
  die('the styles still point at a file; every font and picture should be inlined.');
}

// The editor's own page, without its links to files: styles in the head, the script
// at the end of the body (it is no longer a module, so it must run after #app exists).
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
html = html.replace(/<script\b[^>]*>\s*<\/script>\s*/gi, '')
  .replace(/<link\b[^>]*rel="(?:stylesheet|shortcut icon|icon|modulepreload)"[^>]*>\s*/gi, '');
if (/<script|<link\b[^>]*href=/i.test(html)) die('the page still links to a file: ' + html);
html = html.replace(/<\/head>/i, '<style>\n' + css + '\n</style>\n</head>')
  .replace(/<\/body>/i, '<script>\n' + js + '\n</script>\n</body>');

let version = '', commit = '', built = new Date().toISOString().slice(0, 10);
try { version = JSON.parse(fs.readFileSync(path.join(editor, 'package.json'), 'utf8')).version || ''; } catch (err) {}
try {
  commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo }).toString().trim();
} catch (err) {}
let commitDate = '';
try {
  commitDate = execFileSync('git', ['log', '-1', '--format=%cs'], { cwd: repo }).toString().trim();
} catch (err) {}
let license = '';
try { license = fs.readFileSync(path.join(repo, 'LICENSE'), 'utf8').trim(); } catch (err) {}
if (!/MIT License/.test(license)) die('could not read the editor\'s MIT LICENSE file; not bundling it.');

// Escape "<" and the two JS-only line breaks so the file is safe however the patcher
// puts it into the game's page.
const literal = s => JSON.stringify(s).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const name = path.basename(out);
const body = [
  '// ' + name + ' — start-5\'s TiTS save editor, built into the game',
  '//',
  '// Data for the Save Editor mod (TN_Save_Editor_v3.5.js). When start-5\'s site',
  '// (https://start-5.github.io/tits.js-save-editor/) can\'t be reached, the mod opens',
  '// this copy instead, so the editor works offline and on networks that block the site.',
  '// It does nothing by itself.',
  '//',
  '// Built with mods/tools/build_save_editor_page.js from',
  '// https://github.com/start-5/tits.js-save-editor' + (commit ? ' at ' + commit : '') + (commitDate ? ' (' + commitDate + ')' : '') + '.',
  '// To update it, clone that repository again and run the script.',
  '//',
  '// The editor\'s licence:',
  license.split(/\r?\n/).map(l => ('// ' + l).replace(/\s+$/, '')).join('\n'),
  '(function () {',
  "  'use strict';",
  '  window.TN_SAVE_EDITOR_PAGE = {',
  '    version: ' + JSON.stringify(version) + ',',
  '    commit: ' + JSON.stringify(commit) + ',',
  '    commitDate: ' + JSON.stringify(commitDate) + ',',
  '    built: ' + JSON.stringify(built) + ',',
  '    html: ' + literal(html),
  '  };',
  '})();',
  '',
].join('\n');
fs.writeFileSync(out, body);
fs.rmSync(dist, { recursive: true, force: true });
console.log('Wrote ' + out + ' (' + Math.round(body.length / 1024) + ' KB), editor ' + (version || '?') + (commit ? ' @ ' + commit.slice(0, 7) : ''));
