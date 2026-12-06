# Python reference

The Python code NestPatcher used before the Node.js port (see `docs/NODE_PORT.md`), kept for
comparison and parity checks. Nothing here is built or shipped any more.

- `android/`: the Android app 0.10's Python glue (`nest_android.py`, run by Chaquopy) and its
  Kotlin activity. App 1.0 replaced both with a WebView page running `loader/engine.js`.
- `tests/`: Python tests whose subject moved here.
