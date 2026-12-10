# DevTools

Tools for modders: see mod errors and type JavaScript into the running game. Both halves only work
while **Debug Mode** is on, so players who never turn it on never see them.

The desktop half (`TN_DevTools_v3.2.mod`) is by **jfmherokiller** (NestPatcher PR 118). The Debug
Mode gate and the Android half (`DEVToolsAndroid_v3.2.js`) were added on top of it.

## Turn on Debug Mode

- **Windows, Linux, Mac:** Options > **TN Mod Settings** > **Debug Mode** (top of the list).
- **Android:** Options > **Android Mods** > **Debug Mode**.

On both, Debug Mode also shows the floating **TN DEBUG** button (bottom right): the TN mods' own log
lines, with a button to copy them for a bug report.

It's off by default and saved on that computer or phone, not in your save file.

## Desktop: `TN_DevTools_v3.2.mod`

Desktop only. It patches the launcher's `main.js`, which Android doesn't have, so it ships with a
`#` in front of it in `enabled.txt`. To use it:

1. Remove the `#` in front of `TN_DevTools_v3.2.mod` in `enabled.txt`.
2. Patch again, then restart TiTS.
3. Turn on Debug Mode, as above.

With Debug Mode on:

- **When the game starts:** Chromium's DevTools open in their own window, next to the game.
- **F12:** closes that window, or opens it again.

With Debug Mode off, nothing opens and F12 does nothing. If you turn Debug Mode on mid-game, press
F12 to open DevTools (no restart needed). Ctrl+Shift+I (Cmd+Opt+I on a Mac) still opens DevTools
the way Electron always did.

## Android: `DEVToolsAndroid_v3.2.js`

On in `enabled.txt` by default; it stays hidden until Debug Mode is on. Needs `AndroidModMenu_v2.9.js`.

With Debug Mode on, a small **DEV** button sits in the top left corner, in the empty strip above the
stats sidebar, across the screen from **TN DEBUG** (bottom right). Tap it for the console, which opens
just right of the sidebar, so it covers neither the stats nor the TN DEBUG log:

- Every console message (log, info, warn, error) and every uncaught error since the game started,
  including the ones from before you opened it. Errors are red, warnings yellow.
- A box at the bottom to type JavaScript. **Run** (or Enter on a keyboard) runs it and shows the
  result, like the DevTools Console. Try `pc.inventory.maxSlots` or `flags.TN_INV_MULT`.
- **Clear**, **Copy** (copies the whole log, for a bug report) and **Close**.

It keeps the last 500 lines. On desktop the `.js` does nothing, because you have the real DevTools.

## Careful

What you type runs in your game for real. Changing `pc` or `flags` changes your character and your
save once you save. Make a backup save first if you're experimenting.
