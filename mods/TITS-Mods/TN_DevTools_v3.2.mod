# TN_DevTools (Modv3.2) - NestPatcher mod (TiTS 0.9.166 to 0.9.169). Desktop only (Windows,
# Linux, Mac): it patches the desktop launcher's main.js, which the Android game doesn't
# have, so leave it off (#) on Android, like TN_LauncherFixes. On Android, use
# DEVToolsAndroid_v3.2.js instead (a console panel inside the game).
# Opens Chromium's DevTools in their own window, separate from the game. It only works
# while Debug Mode is on: Options > TN Mod Settings > Debug Mode (TN Desktop Menu, the
# copy from Modv3.2 or later). With Debug Mode off, nothing opens and F12 does nothing.
#   - Debug Mode on when the game starts: DevTools open in their own window.
#   - F12 toggles that window (closes it, or opens it again while Debug Mode is on).
#     Ctrl+Shift+I (Cmd+Opt+I on a Mac) still opens DevTools the way Electron always did.
# Handy for modding: the Console shows mod errors, and you can type things like
# pc.inventory.maxSlots or flags.TN_INV_MULT there.
# Turn it off by putting # in front of TN_DevTools_v3.2.mod in enabled.txt and patching again.
# By jfmherokiller (NestPatcher PR 118). Debug Mode gate added for TechyNest.
# Checked against the 0.9.166 and 0.9.169 desktop files.

# DevTools part 1 of 1: DevTools in a separate window, only while Debug Mode is on; F12 toggles them
Replace [main.js]:
    win.loadURL(`${PROTO_SCHEME}://${APP_BASE_HOST}/index.html`);
With:
    win.loadURL(`${PROTO_SCHEME}://${APP_BASE_HOST}/index.html`);

	// TN DevTools: only while Debug Mode is on (Options > TN Mod Settings > Debug Mode).
	// The setting lives in the game page, so ask the page each time.
	{
		const tnWin = win;
		const tnAlive = () => !!(tnWin && !tnWin.isDestroyed());
		// true / false, or null while the TN menu hasn't started yet.
		const tnDebugOn = () => tnAlive()
			? tnWin.webContents.executeJavaScript(
				"(function(){try{return typeof window.isTnDebugEnabled==='function'?!!window.isTnDebugEnabled():null;}catch(e){return false;}})()", true)
				.then((v) => (v === null ? null : v === true), () => false)
			: Promise.resolve(false);
		const tnOpen = () => { if (tnAlive() && !tnWin.webContents.isDevToolsOpened()) tnWin.webContents.openDevTools({ mode: "detach" }); };
		// At start: wait for the TN menu (up to 20 seconds), then open DevTools if Debug Mode is on.
		tnWin.webContents.on("did-finish-load", () =>
		{
			let tries = 0;
			const check = () =>
			{
				tnDebugOn().then((on) =>
				{
					if (on === true) tnOpen();
					else if (on === null && ++tries < 20) setTimeout(check, 1000);
				});
			};
			setTimeout(check, 500);
		});
		tnWin.webContents.on("before-input-event", (event, input) =>
		{
			if (input.type !== "keyDown" || input.key !== "F12" || input.isAutoRepeat) return;
			event.preventDefault();
			if (tnWin.webContents.isDevToolsOpened()) { tnWin.webContents.closeDevTools(); return; }
			tnDebugOn().then((on) => { if (on === true) tnOpen(); });
		});
	}
