# Making a mod (Modv3.2 and the mod loader)

How to write a TN-style mod, test it, and make a new build with it, for Android and desktop. The
loader is by **Noah (jfmherokiller)**, NestPatcher PR 135. Players' steps are in
[`INSTALL-Modv3.2.md`](INSTALL-Modv3.2.md).

The loader and NestPatcher use the same engine, so a mod that works in one works in the other.

Writing a scene's text? [`SHORTHAND.md`](SHORTHAND.md) is a short way to write it with all the variations (body, genitals, personality, class, pronouns, Hand So's voices) and the game code each tag becomes.

## 1. Pick the kind of file

| File | What it does |
|---|---|
| `.mod` | Changes the game's own code: finds exact text in a game file and swaps it for yours. |
| `.js` | A script that runs next to the game. Best for new menus, buttons, scenes and settings. |

One mod can have both, with the same name: `TN_MyMod_v3.2.mod` and `TN_MyMod_v3.2.js`. The mod
list shows them as one row with a box for each.

## 2. Name it

- `TN_MyMod_v3.2.mod` / `TN_MyMod_v3.2.js`. The `_v3.2` is the pack version the file last changed
  in.
- When you change a file in a later pack, rename it (`_v3.3`) and delete the old one. If two
  versions of one mod are both on, the build stops and names them.

## 3. Write a `.mod`

```
# Notes start with #.
Replace [main.js]:
exact game text to find
With:
your new text
```

- `Rep` and `W:` are short for `Replace` and `With:`.
- `[main.js]` finds the hashed file too (`main.0077a16c.js`).
- `Add Javascript:` (no `With:`) adds code that runs in the game.
- `@@name@@` matches a function name that differs between PC and Android. See
  [Writing mods](../../README.md#writing-mods) in the main README.

What the engine checks:

- **Not found:** a `MISS` line, and nothing is built. Copy the text from the 0.9.169 game files.
- **Found more than 8 times:** `STOP: unsafe needle`. Make the text longer so it's unique. Only
  the first match is changed.
- **Text another mod added:** fine. Missed replacements are tried again (up to 4 rounds), after
  the other mods are in.
- **Broken JavaScript:** `INVALID JavaScript in ...`, and nothing is built.

## 4. Write a `.js`

- `.js` files load after the game's own scripts, in **alphabetical order of file name**, not
  `enabled.txt` order. Don't count on another mod having loaded: check for what you need, and try
  again later if it isn't there yet (`CrewSize_v3.2.js` checks once a second).
- Keep everything inside `(function () { ... })();` so your names don't clash with the game's.
- Save settings that belong to one save game in `flags.TN_MYMOD_...`, and settings for the whole
  phone or computer in `localStorage`.

### Wrapping a game function

Many mods wrap a game function (`output`, `clearOutput`, `showShop`, a `ui` or `pc` method) to
see or change what it does. Other mods may wrap the same one, before or after yours. Do it with
`tnWrap`, which every build made with a NestPatcher newer than 2.3 (patcher, mod list, Android) has:

```js
function hook() {
    if (typeof window.tnWrap !== "function") return false;
    return window.tnWrap(window, "output", "__tnMyMod", function (orig) {
        return function (text) {
            // ... your part ...
            return orig.apply(this, arguments);
        };
    });
}
var timer = setInterval(function () { if (hook()) clearInterval(timer); }, 1000);
```

`tnWrap(owner, key, mark, make)` wraps `owner[key]` once: it looks for `mark` on the function and
on every function under it, so calling it again (every second, after another mod wrapped on top,
after a save loads) never adds a second layer. It sets `mark` and `__tnOriginal` on your
wrapper. `tnWrapped(fn, mark)` is the check on its own.

Doing it by hand (to support older builds as well), follow both rules:

1. Set `wrapper.__tnOriginal = orig` on your wrapper, so other mods can see what is under it.
2. Before wrapping again, look for your mark on the **whole** chain, not just the top function:
   ```js
   function tnWrapped(fn, mark) {
       for (var f = fn, i = 0; f && i < 500; f = f.__tnOriginal, i++) if (f[mark]) return true;
       return false;
   }
   if (!tnWrapped(window.output, "__tnMyMod")) { /* wrap */ }
   ```

Why: a mod that re-checks on a timer and only looks at the top (`if (!window.output.__tnMyMod)`)
sees another mod's wrapper there, wraps again, and that mod does the same. Each second adds a
layer, and after half an hour or so one line of text runs through thousands of them and the game
stops with **Maximum call stack size exceeded**. Builds from NestPatcher newer than 2.3 notice a function that
is replaced 15 times in a minute, keep the version it has, ignore later replacements for the
session and write a warning (console and the TN debug log, details in `window.tnWrapGuard`). That
stops the crash, but your mod's newest wrapper may be the one ignored, so don't rely on it.

### A settings page

Pages show in Options > **TN Mod Settings** (desktop) and **Android Mods** (Android). Only add one
while a TN menu is running:

```js
(function () {
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: "MyMod",
            name: "My Mod",
            author: "Your name",
            description: "One line about what it does.",
            getHtml: function () {
                return "What the setting does.\n" +
                    '<button type="button" data-mod-act="on">On</button>' +
                    '<button type="button" data-mod-act="off">Off</button>';
            },
            onAct: function (act) {
                if (typeof flags === "undefined") return false;
                flags.TN_MYMOD_ON = act === "on" ? 1 : 0;
                return true;
            }
        });
        return true;
    }
    var timer = setInterval(function () { if (register()) clearInterval(timer); }, 1000);
})();
```

- `onBind(root)` runs after the page is drawn, for checkboxes and other inputs (see
  `CrewSize_v3.2.js`).
- **Android on/off switch:** add `supportsToggle: true`, and check
  `window.isTnModEnabled("MyMod")` before your mod does anything. Desktop has no switches.
- **Debug log:** `window.tnDebugLog("MyMod: ...")` writes to the **TN DEBUG** button while Debug
  Mode is on. Check it exists first. See [`DEVTOOLS.md`](DEVTOOLS.md) for the console.

## 5. Add it to the pack

1. Put the file(s) in `mods/TITS-Mods/`.
2. Add one line per file to `enabled.txt`. For a `.mod`, put it **after** any mod whose text it
   changes, since `.mod` files apply in that order.
3. **Desktop-only mods** (ones that patch the launcher's `main.js`): add the line with `# ` in front
   and a note, like `TN_DevTools_v3.2.mod`, so Android builds don't stop with a `MISS`.
4. Write a short guide in `mods/guides/` (`MY-MOD.md`), and a bullet in
   [`changelog.md`](../../changelog.md) (how to write one: [`MARKDOWN-CHANGELOG-GUIDE.md`](MARKDOWN-CHANGELOG-GUIDE.md)).

## 6. Test it

### Quick check, without starting the game

Any computer, or Termux with `pkg install nodejs`. Run in the NestPatcher folder:

```
node loader/cli.js --app "<game folder>/resources/app" --mods "<your nestmods folder>"
```

It builds every mod in `enabled.txt` in memory and changes nothing. Look for `MISS`, `STOP` or
`INVALID`, then `DRY RUN: no changes made.` Add `-v` to see every `OK` line.

For the **Android** game files, unzip only the game's web folder from the untouched APK, into
Termux's home:

```
unzip -q ~/storage/downloads/TiTS-backer-0.9.169-android.apk 'assets/www/*' -d ~/tits-www
node loader/cli.js --app ~/tits-www/assets/www --mods "<your nestmods folder>"
```

If your mods folder has a `backup` folder, the check uses the game files in it instead. Point
`--mods` at a folder without one (copy just the `.mod` / `.js` files, the `CORE` folder and `enabled.txt`).

### In the game

- **Desktop with the loader:** copy the file into the game's `nestmods` folder and start the game
  (or press **Ctrl+Shift+M**). Tick it and press **Play with selected mods**. A changed file
  always gets a fresh build, so there's nothing to clear. In a Mac app or an AppImage (or any game
  whose folder you can't change), press **Import mods** on the list and pick your file instead;
  import it again after each change.
- **Android with the loader:** on the mod list, **Import mods**, pick your file, tick it, play. No
  new APK needed.
- Turn on **Debug Mode** to see your log lines and errors.

## 7. Make a new build

### Android: a new APK with your mods inside

**The easy way:** the NestPatcher Android app's **Game APK** tab. Put your mods in the mod list
the app uses, pick the untouched TiTS APK, tap **Build the modded game**, then **Save a copy** to
share it. Its key is under **Signing key**; export it and keep it.

**In Termux** (first time: `termux-setup-storage`, then `pkg install nodejs openjdk-17 apksigner git`):

1. Update the repo:

   ```
   cd ~/NestPatcher && git pull
   ```

2. Run the quick check above, so a `MISS` shows now and not on a phone.
3. Build from the **untouched** APK, every time. Not from an earlier `-mods.apk`:

   ```
   node loader/android/make_apk.js ~/storage/downloads/TiTS-backer-0.9.169-android.apk --mods ~/storage/shared/TITSModding/mods --out ~/storage/downloads/TiTS-0.9.169-Modv3.2.apk
   ```

   `--mods` is your mods folder (its `.mod` / `.js` files and `enabled.txt` go in). `--out` names
   the new APK; leave it out to get `<original>-mods.apk` next to the original.
4. Check the end of what it prints. A `STOP:` line means no APK was made.
5. **Same key, every build.** It signs with `~/.nestpatcher/android.keystore`. With the same key,
   a new build installs over the old one and the saves stay. With another key, players must
   uninstall first and lose their saves. Keep a copy of that file somewhere safe. The app's
   **Export key** / **Import key** use the same kind of file, so you can build with either.

Never unzip the APK and zip it again by hand: files whose names differ only in capital letters
get lost, and the game closes after its logo. The app and `make_apk.js` copy the original files
byte for byte.

### Desktop: your own copy

There's no build step. The loader builds from the `nestmods` folder when the game starts, so a new
or changed mod is picked up on the next start.

### Desktop: a copy to share

**Mac app or AppImage on a phone or tablet:** the NestPatcher Android app's **Game Mac App**
and **Game AppImage** tabs. Pick your mods folder on **Mods**, pick the unzipped Windows TiTS
folder (or a Windows build you already made), and build. The finished build goes in your mods
folder, in `NestPatched`, or a folder you pick. No Termux. Steps:
[Guide_Android_App_v1.0.md](../../docs/Guide_Android_App_v1.0.md), section 5.

The Windows copy, by hand:

1. **Unzip the untouched TiTS 0.9.169 zip** into a new, empty folder. On a computer: its own
   drive. In Termux: in the home folder (`~`), **never** on shared storage or an SD card, which
   drops `snapshot_blob.bin`, `v8_context_snapshot.bin` and `resources.pak`, and then the game
   can't start.
2. Make `nestmods` in the game folder and copy in your `.mod` / `.js` files, the `CORE` folder and `enabled.txt`.
   **Not** a `backup` folder: it belongs to one game copy.
3. Install the loader, with NestPatcher 2.3 (`NestPatcher_v2.4.exe` or
   `NestPatcher_v2.4-x86_64.AppImage`):

   ```
   NestPatcher_v2.4.exe --install-loader --game "<game folder>" --mods "<game folder>/nestmods"
   ```

   In Termux, or anywhere with Node.js and the repo: `node loader/install.js "<game folder>"`.

   The mods folder is stored as `../../nestmods`, so it still works wherever players unzip it.
4. Check it:

   ```
   node loader/cli.js --app "<game folder>/resources/app" --mods "<game folder>/nestmods"
   ```

5. Zip the whole game folder. Check the zip still has `snapshot_blob.bin`,
   `v8_context_snapshot.bin` and `resources.pak` next to the TiTS program.
6. Have one desktop player try it before sharing it widely.

**Mac app or Linux AppImage:** after step 3, use NestPatcher's panel instead of zipping: **Make Mac app**
(signed for you) or **Make AppImage** on the **2. Patch** tab. Your mods go inside the app with the mod
list. On an Android tablet, start the panel in Termux with `bash termux/start-panel.sh <the TiTS zip>`.
Steps: [Guide_Export_Mac_AppImage_v2.0.md](../../docs/Guide_Export_Mac_AppImage_v2.0.md), sections
"With the mod list inside the game" and "On an Android tablet or phone (Termux)".

### After a TiTS update

Rebuild from the new untouched game. Desktop: install the loader again (`--install-loader` or `install.js`), since an update replaces
`package.json`. A `MISS` after an update means that patch's text changed in the new game: find the
new text and fix the `.mod`.
