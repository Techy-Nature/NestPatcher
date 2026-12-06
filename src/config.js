// What makes each single-file download different: its name, version, settings file and the
// system it is meant for. src/build.js sets KIND in each generated patcher; when running from
// src/ directly, NESTPATCHER_KIND picks one (default: linux).
"use strict";
const KIND = process.env.NESTPATCHER_KIND || "linux";

const VERSION = "2.0";
const ANDROID_VERSION = "2.0";
const CREDIT = "Based on KittyPatcher by LibraKitty (the original Windows patcher).";

// file: the bundled script's name (inside the native program; the Termux download itself).
// settings: no version in it, so a newer patcher keeps your saved folders. oldSettings: files of
// earlier NestPatchers this one reads when it has none of its own yet (the Python GUI's too).
const VARIANTS = {
    windows: { file: "NestPatcher_Windows_v" + VERSION + ".js", version: VERSION, platform: "windows",
        label: "Windows 10/11", settings: "NestPatcher_TiTS_Windows.settings.json",
        oldSettings: ["NestPatcher_TiTS_GUI.settings.json"] },
    linux: { file: "NestPatcher_Linux_v" + VERSION + ".js", version: VERSION, platform: "linux",
        label: "Linux", settings: "NestPatcher_TiTS_Linux.settings.json",
        oldSettings: ["NestPatcher_TiTS_GUI.settings.json"] },
    mac: { file: "NestPatcher_Mac_v" + VERSION + ".js", version: VERSION, platform: "mac",
        label: "macOS", settings: "NestPatcher_TiTS_Mac.settings.json",
        oldSettings: ["NestPatcher_TiTS_GUI.settings.json"] },
    android: { file: "NestPatcher_TiTS_Android_v" + ANDROID_VERSION + ".js", version: ANDROID_VERSION, platform: "android",
        label: "Android (Termux)", settings: "NestPatcher_TiTS_Android.settings.json", oldSettings: [] },
};

const v = VARIANTS[KIND];
if (!v) throw new Error("Unknown NESTPATCHER_KIND " + KIND + " (one of " + Object.keys(VARIANTS).join(", ") + ")");
module.exports = {
    KIND, VARIANTS, CREDIT,
    TOOL_NAME: v.file, TOOL_VERSION: v.version, PLATFORM_DEFAULT: v.platform, PLATFORM_LABEL: v.label,
    SETTINGS_NAME: v.settings, OLD_SETTINGS: v.oldSettings,
};
