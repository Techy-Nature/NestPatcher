# Python reference

The Python code NestPatcher used before 2.0 (the Node.js port, see `docs/NODE_PORT.md`), kept for
comparison and parity checks. Nothing here is built, tested by CI or shipped any more, except that
`loader/difftest.js` runs the old engine to compare it with `loader/engine.js`.

- `patchers/`: the last Python downloads (CLI 1.13, GUI 0.15, Mac 1.9, Android 1.6) and their
  `.bat` / `.sh` helpers.
- `src/`: their sources (`engine.py`, `cli.py`, `gui.py`, `mac.py`, `export.py`, `build.py`).
- `tests/`: their tests (each has a Node.js port in `tests/`, except `test_titsi_icon.py` and the
  Android app harness).
- `packaging/`: `build_bundles.sh`, which bundled Python and Node.js into the old GUI zip and
  AppImage; `launcher/`: the old Windows `.exe` launcher (C).
- `android/`: the Android app 0.10's Python glue (`nest_android.py`, run by Chaquopy) and its
  Kotlin activity.
- `loader/make_apk.py`: the first version of `loader/android/make_apk.js`.
- `mods/TN_AppName_v3.1.py`: the TITSI app-name tool, replaced by `mods/TITS-Mods/TN_AppName_v3.2.cjs`
  (byte-identical output on the 0.9.169 APK).
