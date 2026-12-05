# In-memory loader and the patch engine in JavaScript

- **The in-memory loader** (`loader.js`) runs inside TiTS's own Electron process. It shows a mod
  list in the game window, builds the chosen mods in memory, and starts the game with them. The
  game folder is never changed. Design: `DESIGN.md`.
- **The engine** (`engine.js`) is a port of the patch-building part of `src/engine.py`. The loader
  uses it, and it can also write patched files where the game can't be patched in place (Android,
  macOS). It reads the same `nestmods` folder (`enabled.txt`, `.mod`, `.js`, `backup/`) and
  produces byte-identical output to the Python patcher.

## Using the loader (desktop)

```
node loader/install.js <game folder> [--mods <nestmods folder>]    # default: <game folder>/nestmods
node loader/install.js <game folder> --uninstall
```

Then start the game as usual:
- The mod list appears in the game window, ticked as in `enabled.txt` (later: as you last chose).
- "Play with selected mods" builds the selection once, in about 20 s, and caches it. After that it
  starts instantly.
- "Play without mods" runs the clean game.

How it handles your files:
- To change mods, restart the game; TiTS doesn't allow leaving its page.
- Mods are applied in `enabled.txt` order, whatever you tick.
- The cache keeps the last 4 builds in `<user data>/tn-loader/`.
- An already patched game folder is fine: the loader starts from the patcher's clean backups in
  `nestmods/backup`.
- A game update replaces `package.json`, so run `install.js` again afterwards.

| File | What it is |
|---|---|
| `loader.js` | The in-memory loader (installed as `resources/app/tn-loader/loader.js`). |
| `build-worker.js` | Runs a build in a worker thread and stores it in the cache, so the game window stays responsive. |
| `install.js` | Installs/uninstalls the loader in a game folder (changes only package.json `"main"`). |
| `engine.js` | `build({app, mods})` works out every patched file in memory (no writes); `writeToDisk(result)` writes them like the Python patcher (backups, rollback). |
| `cli.js` | `node loader/cli.js --app <resources/app> --mods <nestmods> [--dry-run \| --out <dir> \| --write] [--no-validate]` |
| `compare.js` | Parity check against a game folder the Python patcher patched: `node loader/compare.js <vanilla app> <mods> <python-patched app>` |
| `DESIGN.md` | How the loader works, decisions, status. |
| `difftest.js` | Runs the Python engine functions and the JS ones on awkward inputs (CRLF, BOM, comments, odd headers, Unicode spaces, wildcards, `enabled.txt` capitalisation) and compares. `node loader/difftest.js` |

## Port notes

- Text is read as Python does: invalid UTF-8 becomes U+FFFD, `\r\n`/`\r` become `\n`, and BOMs
  are kept except where Python uses `utf-8-sig` (`.mod` files, `enabled.txt`).
- `strip()`, `\s` and the header regexes use Python's whitespace set, not JavaScript's.
- `@@name@@` wildcards become named groups and `\k<name>` back-references.
- Syntax validation uses `vm.compileFunction` with the CommonJS wrapper (what `node --check`
  does), in process, without a temp file.
- Not ported: game/process detection, AppImage/asar unpacking, exports, the GUI. Those stay
  in the Python tools.

## Speed

The Python patcher takes about 2 minutes for the full pack (975 replacements). The JS build takes
about 16 s:
- Each replacement scans its file once, not three times.
- Wildcard needles are found from their longest fixed text, with the regex tried only at the few
  positions a match can start (`scanAnchored`). `NEST_SCAN_CHECK=1` checks every such scan
  against the plain regex scan.
- The remaining time is mostly V8 copying the 42 MB main bundle after each edit.

## Verified (TiTS 0.9.169)

- `main`'s mod list: 919 replacements and 72 files, all byte-identical to the Python patcher.
- `local`'s mod list: 975 replacements and 72 files, all byte-identical.
- `--write` output was identical to the Python patcher's.
- `difftest.js` passed all 8 groups.
- `NEST_SCAN_CHECK` found no mismatch.
