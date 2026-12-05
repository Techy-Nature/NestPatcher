# NestPatcher engine in JavaScript

A port of the patch-building part of `src/engine.py`, for the in-memory loader (Electron main
process) and for writing patched files where the game can't be patched in place (Android, macOS).
It reads the same `nestmods` folder (`enabled.txt`, `.mod`, `.js`, `backup/`) and produces
byte-identical output to the Python patcher.

| File | What it is |
|---|---|
| `engine.js` | `build({app, mods})` works out every patched file in memory (no writes); `writeToDisk(result)` writes them like the Python patcher (backups, rollback). |
| `cli.js` | `node loader/cli.js --app <resources/app> --mods <nestmods> [--dry-run \| --out <dir> \| --write] [--no-validate]` |
| `compare.js` | Parity check against a game folder the Python patcher patched: `node loader/compare.js <vanilla app> <mods> <python-patched app>` |
| `DESIGN.md` | How the in-memory loader works, decisions, status (work in progress). |
| `poc-loader.js` | The proof-of-concept loader (one test replacement). |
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
