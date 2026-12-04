# TN_DevTools (Modv3.2) - NestPatcher mod (TiTS 0.9.166 to 0.9.169). Desktop only (Windows,
# Linux, Mac): it patches the desktop launcher's main.js, which the Android game doesn't
# have, so leave it off (#) on Android, like TN_LauncherFixes.
# Opens Chromium's DevTools in their own window, separate from the game:
#   - automatically when the game starts, and
#   - F12 toggles that window (closes it, or opens it again). Ctrl+Shift+I (Cmd+Opt+I on a
#     Mac) still opens DevTools the way Electron always did.
# Handy for modding: the Console shows mod errors, and you can type things like
# pc.inventory.maxSlots or flags.TN_INV_MULT there.
# Turn it off by putting # in front of TN_DevTools_v3.2.mod in enabled.txt and patching again.
# Written by Claude at TechyNest's behest. Checked against the 0.9.166 and 0.9.169 desktop files.

# DevTools part 1 of 1: open DevTools in a separate window, F12 toggles it
Replace [main.js]:
    win.loadURL(`${PROTO_SCHEME}://${APP_BASE_HOST}/index.html`);
With:
    win.loadURL(`${PROTO_SCHEME}://${APP_BASE_HOST}/index.html`);

	// TN DevTools: DevTools in their own window at start; F12 toggles them.
	win.webContents.openDevTools({ mode: "detach" });
	win.webContents.on("before-input-event", (event, input) =>
	{
		if (input.type !== "keyDown" || input.key !== "F12" || input.isAutoRepeat) return;
		event.preventDefault();
		if (win.webContents.isDevToolsOpened()) win.webContents.closeDevTools();
		else win.webContents.openDevTools({ mode: "detach" });
	});
