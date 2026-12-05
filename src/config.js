// What makes each single-file download different: its name, version, settings file and the
// system it is meant for. src/build.js sets KIND in each generated patcher; when running from
// src/ directly, NESTPATCHER_KIND picks one (default: linux).
"use strict";
const KIND = process.env.NESTPATCHER_KIND || "linux";

const CLI_VERSION = "2.0";
const GUI_VERSION = "0.16";
const MAC_VERSION = "2.0";
const ANDROID_VERSION = "2.0";
const CREDIT = "Based on KittyPatcher by LibraKitty (the original Windows patcher).";

// file: the download's name. settings: no version in it, so a newer patcher keeps your saved
// folders (and the Python patchers' settings files keep working).
const VARIANTS = {
    linux: { file: "NestPatcher_TiTS_Linux_v" + CLI_VERSION + ".js", version: CLI_VERSION, platform: "linux",
        label: "Linux", settings: "NestPatcher_TiTS_Linux.settings.json" },
    windows: { file: "NestPatcher_TiTS_Windows_v" + CLI_VERSION + ".js", version: CLI_VERSION, platform: "windows",
        label: "Windows 10/11", settings: "NestPatcher_TiTS_Windows.settings.json" },
    gui: { file: "NestPatcher_TiTS_GUI_v" + GUI_VERSION + ".js", version: GUI_VERSION, platform: null,
        label: "GUI", settings: "NestPatcher_TiTS_GUI.settings.json" },
    mac: { file: "NestPatcher_TiTS_Mac_v" + MAC_VERSION + ".js", version: MAC_VERSION, platform: "mac",
        label: "macOS", settings: "NestPatcher_TiTS_Mac.settings.json" },
    android: { file: "NestPatcher_TiTS_Android_v" + ANDROID_VERSION + ".js", version: ANDROID_VERSION, platform: "android",
        label: "Android (Termux)", settings: "NestPatcher_TiTS_Android.settings.json" },
};

const v = VARIANTS[KIND];
if (!v) throw new Error("Unknown NESTPATCHER_KIND " + KIND + " (one of " + Object.keys(VARIANTS).join(", ") + ")");
module.exports = {
    KIND, VARIANTS, CREDIT,
    TOOL_NAME: v.file, TOOL_VERSION: v.version, PLATFORM_DEFAULT: v.platform, PLATFORM_LABEL: v.label,
    SETTINGS_NAME: v.settings,
};
