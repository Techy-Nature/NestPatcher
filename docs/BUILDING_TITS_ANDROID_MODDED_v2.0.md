# Building a Modded TiTS Android APK with NestPatcher

For the **NestPatcher Android patcher 2.0** (`NestPatcher_TiTS_Android_v2.0.js`, part of the Patchers_v2.0 release) and the **NestPatcher Android app 1.0**.

> **Easier way:** the NestPatcher Android app's **Game APK** tab builds, signs and installs a modded TiTS from the original APK by itself, with no Termux, no unpacking and no signing key to manage. See [Guide_Android_App_v1.0.md](Guide_Android_App_v1.0.md). This guide is the manual Termux way. NestPatcher is based on KittyPatcher by LibraKitty, but it is not KittyPatcher: don't use both on the same game.

This guide takes the game you extracted with [EXTRACTING_TITS_ANDROID_APK_v2.0.md](EXTRACTING_TITS_ANDROID_APK_v2.0.md), patches your mods into it, packs it back into an APK, signs it, and installs it. Everything happens on the phone, in **Termux**. Signing runs in **Debian through `proot-distro`**, because Termux's own Java crashes on some Android 16 phones.

Keep your TiTS APK private. This is for patching your own copy.

**One folder everywhere.** Every command in this guide uses the same project folder:

| Where | The project folder is |
|---|---|
| Termux | `~/storage/shared/git.gay-repos/TITS-Modding` |
| Files app / NestPatcher app | `/storage/emulated/0/git.gay-repos/TITS-Modding` |
| Debian (after the bind login in step 11) | `/work` |

---

## 1. Project layout

```text
TITS-Modding/
├── TITS-Patcher/
│   ├── NestPatcher_TiTS_Android_v2.0.js
│   ├── apksigner.jar
│   └── nest-android.jks        ← your signing key. Never share or upload it.
├── original/
│   └── TiTS.apk                ← untouched
├── extracted/
│   └── apk/assets/www/         ← the unpacked game NestPatcher edits
├── mods/
│   ├── enabled.txt             ← load order
│   ├── *.mod, *.js             ← your mods
│   ├── backup/                 ← clean copies of the game files (made by the patcher)
│   └── logs/                   ← ModPatchLog.txt, SourceSearch.txt
├── output/                     ← built APKs
└── notes/
```

- The patcher must be **one folder below** the project (`TITS-Modding/TITS-Patcher/`). It treats the folder above its own as the project.
- On Android the mods folder is `mods`. (`nestmods` is the PC patchers' name.)
- Inside the game, NestPatcher writes its files to `assets/www/mods/nest/` (`nest-inline.js` plus your `.js` mods). If it finds KittyPatcher's old `mods/kitty/` folder, it removes it.

Go to the project folder in Termux:

```bash
cd ~/storage/shared/git.gay-repos/TITS-Modding
```

If `~/storage/shared` doesn't exist yet, run `termux-setup-storage` and tap **Allow**.

---

## 2. Install the Termux tools (one time)

In normal Termux:

```bash
pkg update
pkg install nodejs unzip zip aapt apksigner proot-distro
```

Check them:

```bash
node --version
which zipalign
```

- `nodejs` runs NestPatcher (since 2.0 it is a Node.js script; Python is no longer needed). It also checks every patched file for JavaScript mistakes before it writes anything.
- Only for the optional TITSI app name tool in step 9: `pkg install python`.
- `aapt` brings `zipalign`. `apksigner` brings `apksigner.jar`.

Copy `apksigner.jar` into the patcher folder so Debian can see it later:

```bash
cp $PREFIX/share/java/apksigner.jar TITS-Patcher/apksigner.jar
ls -lh TITS-Patcher/apksigner.jar
```

If `cp` says the file isn't there, find it with `find $PREFIX -name apksigner.jar` and copy that path instead.

---

## 3. Extract the original APK

Follow [EXTRACTING_TITS_ANDROID_APK_v2.0.md](EXTRACTING_TITS_ANDROID_APK_v2.0.md). The short version:

```bash
rm -rf extracted/apk
mkdir -p extracted/apk
unzip -q original/*.apk -d extracted/apk
ls -lh extracted/apk/assets/www/index.html
```

---

## 4. Get NestPatcher

1. On GitHub, open **Techy-Nature/NestPatcher → Releases** and open the newest **Patchers_v…** release (Patchers_v2.0 right now).
2. Download `NestPatcher_TiTS_Android_v2.0.js`.
3. Move it into `TITS-Modding/TITS-Patcher/` with the Files app.
4. Delete any older patcher from that folder (`KittyPatcher_TiTS_Android.py`, `NestPatcher_TiTS_Android_v1.6.py`, …) so you can't run the wrong one.
5. Check:

   ```bash
   ls TITS-Patcher/
   ```

**Prefer an app to Termux?** The **NestPatcher Android app** (`NestPatcher_Android_App_v1.0.apk`, same release) patches the unpacked game with buttons instead of commands (step 6B). Its **Game APK** tab goes further: it builds, signs and installs a modded TiTS from the original APK by itself, with no Termux and no unpacking at all. See [Guide_Android_App_v1.0.md](Guide_Android_App_v1.0.md).

---

## 5. Add mods

1. Put your `.mod` and `.js` files in `mods/`.
2. Put the pack's `enabled.txt` in `mods/` too. It lists which mods load, in order. Put `#` in front of a line to turn that mod off.

Rules the patcher enforces:

- Every name in `enabled.txt` must exist in `mods/`, or it **stops** and names the missing file. (Since 1.6, a name whose capital letters differ from the file still works.)
- Two versions of the same mod turned on at once (for example `TN_Holoboard_v2.8.mod` and `TN_Holoboard_v2.9.mod`) also **stops** it. Keep only the newest.
- No `enabled.txt` at all means every `.mod` and `.js` in `mods/` loads.
- `.mod` files hold patch blocks (`Replace [main.js]:` / `With:`, or `Rep` / `W:`, and `Add Javascript:`). Lines starting with `#` are notes. `.js` files are plain JavaScript only.

---

## 6A. Test, then patch (Termux)

From `TITS-Modding`:

1. **Test** (changes nothing in the game):

   ```bash
   node TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js --dry-run
   ```

   A good test ends like:

   ```text
   VALID content_tavros.<hash>.js
   VALID runtime/TN_Changelog_v3.2.js
   ...
   DRY RUN: <number> replacements, <number> runtime files; no changes made.
   ```

2. If you see **STOP**, **MISS** or **INVALID JavaScript**, nothing was changed. Fix or turn off that mod and test again. (See step 18.)
3. When the test is clean, **patch**:

   ```bash
   node TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js
   ```

   It ends with:

   ```text
   DONE: <number> replacements; <number> runtime scripts; validation passed
   ```

4. Check the game loads NestPatcher's files:

   ```bash
   grep -n "mods/nest" extracted/apk/assets/www/index.html
   ls extracted/apk/assets/www/mods/nest/
   ```

`--fresh` is still accepted, but it's the default now, so you don't need to type it.

## 6B. Test, then patch (NestPatcher app)

1. Install `NestPatcher_Android_App_v1.0.apk` (full steps in [Guide_Android_App_v1.0.md](Guide_Android_App_v1.0.md)).
2. **Mods** tab: **Pick** your `TITS-Modding` folder (the app uses its `mods` folder).
3. **Game folder** tab: **Pick** the same `TITS-Modding` folder (the app finds `extracted/apk/assets/www`).
4. Tap **Check only**. If the log is clean, tap **Patch**.
5. Go back to Termux for step 9.

---

## 7. How backups work

- The first real patch saves clean copies of the game files it touches (and `index.html`) in `mods/backup/`. Every later patch starts from those clean copies, so turning a mod off really removes it, and you don't need to extract again after changing mods.
- If a write fails partway, the game files are put back.
- **After a TiTS update** (new APK, extracted again), the patcher (1.6 or newer) sees that `mods/backup` belongs to the old version. It moves it to `mods/backup-old-<date>`, keeps the clean copies of files the update didn't change, and makes fresh ones. Delete the old folder once the game works. You don't need to move `mods/backup` yourself any more.
- If `mods/backup` was ever made from an already-modded game, no patch can fix it: move it aside, extract the untouched APK again, and patch.
- There is no `--rebackup` option. It was removed so clean copies can't be overwritten with modded ones.

---

## 8. Search the game code (for writing mods)

Read-only:

```bash
node TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js --find "author(\"Wsan\")" "flags.MET_STELLA"
```

Results go to `mods/logs/SourceSearch.txt`.

---

## 9. Build an unsigned APK

**TITSI app name and icon (optional).** To have the app show up as **TITSI** with the TITSI icon, run this first. It writes a renamed `AndroidManifest.xml` and `resources.arsc`, plus the icon pictures, into `extracted/apk` and lists them in `extracted/apk/TITSI-files.txt` (see `TITSI.md` in the mod pack):

```bash
python mods/TN_AppName_v3.1.py
```

Start from a fresh copy of the original APK, then put the patched `assets/www` into it, plus the app name and icon files.

**Don't rebuild the APK from the `extracted/apk` folder** (for example with NestSigner's **Unzipped folder** signing). Some of the game's files have names that differ only by capital letters, like `res/hq.xml` and `res/HQ.xml`. Phone storage can't hold both, so one of them is missing from `extracted/apk`. An APK packed from that folder installs fine but closes right after the TiTS logo on some phones. The steps below only add `assets/www` and the TITSI files to a copy of the original, so every other file stays as it was:

```bash
rm -f output/TiTS-Nest-unsigned.apk
cp original/*.apk output/TiTS-Nest-unsigned.apk

cd extracted/apk
zip -q -r -u ../../output/TiTS-Nest-unsigned.apk assets/www
zip -q -0 ../../output/TiTS-Nest-unsigned.apk -@ < TITSI-files.txt
cd ../..
```

The second `zip` line needs `TITSI-files.txt`, which the tool writes. Not using the TITSI name and icon? Leave that line out. Keep the `-0`: Android won't install an APK whose `resources.arsc` is compressed.

Check the patched files are inside:

```bash
unzip -p output/TiTS-Nest-unsigned.apk assets/www/index.html | grep "mods/nest"
unzip -l output/TiTS-Nest-unsigned.apk | grep "assets/www/mods/nest"
```

Check that no file of the original went missing. This prints nothing when the APK is complete; any name it prints is missing from your APK, so start step 9 again:

```bash
comm -23 <(unzip -Z1 original/*.apk | sort) <(unzip -Z1 output/TiTS-Nest-unsigned.apk | sort)
```

---

## 10. Align the APK

Termux's `zipalign` doesn't need `-p`/`-P`:

```bash
rm -f output/TiTS-Nest-aligned.apk
zipalign -f -v 4 output/TiTS-Nest-unsigned.apk output/TiTS-Nest-aligned.apk
zipalign -c -v 4 output/TiTS-Nest-aligned.apk
```

Never change an APK after it's signed. That breaks the signature.

---

## 11. Enter Debian with the project at `/work`

### Install Debian (one time)

In normal Termux:

```bash
proot-distro install debian
```

### Log in with the project bound to `/work`

Run this in **normal Termux** (not inside Debian: if your prompt says `root@localhost`, type `exit` first):

```bash
cd ~/storage/shared/git.gay-repos/TITS-Modding
ls -lh TITS-Patcher/apksigner.jar output/TiTS-Nest-aligned.apk
proot-distro login debian --bind /storage/emulated/0/git.gay-repos/TITS-Modding:/work --work-dir /work
```

Inside Debian, check the bind worked **before signing**:

```bash
pwd
ls -lh TITS-Patcher/apksigner.jar output/TiTS-Nest-aligned.apk
```

`pwd` **must print `/work`**, and `ls` must find both files. If not, type `exit` and run the login again from Termux.

Why the bind line looks like that:

- It uses the folder's **real path** (`/storage/emulated/0/...`). `~/storage/shared` is only a Termux shortcut, and proot often can't bind a shortcut: that's the `can't sanitize binding` error.
- It has **no `$`**. Some Markdown viewers add a `\` before `$` when you copy, which breaks the command.
- If you ever move the project folder, change the path after `--bind` to match.

### Reinstalling Debian from scratch

Your key and `apksigner.jar` live in `TITS-Modding/TITS-Patcher/`, not inside Debian, so a reinstall doesn't touch them. In normal Termux:

```bash
ls -lh ~/storage/shared/git.gay-repos/TITS-Modding/TITS-Patcher/nest-android.jks
pkg update
pkg upgrade proot-distro
proot-distro reset debian
```

(If Debian isn't installed, use `proot-distro install debian` instead of `reset`.) Test a plain `proot-distro login debian`, type `exit`, then do the bind login above and step 12 again: a new Debian has no Java.

---

## 12. Install Java inside Debian (one time)

Inside Debian:

```bash
apt update
apt install -y default-jdk-headless
java -version
```

`default-jdk-headless` installs whatever Java your Debian ships. Naming a version (like `openjdk-21-jdk-headless`) can fail with `Unable to locate package`. Java 17 or newer works.

---

## 13. Your signing key

**Already have `kitty-android.jks` from the KittyPatcher days?** Keep using that key, or Android won't accept the new build as an update. Just rename the file once (in normal Termux):

```bash
mv ~/storage/shared/git.gay-repos/TITS-Modding/TITS-Patcher/kitty-android.jks ~/storage/shared/git.gay-repos/TITS-Modding/TITS-Patcher/nest-android.jks
```

The key inside doesn't change, so nothing else does. (If you moved it with the extraction guide, it's already renamed.)

**No key yet?** Make one, **once**, inside Debian at `/work`:

```bash
keytool -genkeypair -keystore TITS-Patcher/nest-android.jks -alias nest -keyalg RSA -keysize 2048 -validity 10000
```

Pick a password and remember it. Back up `nest-android.jks` somewhere private. Don't make a new key for each build, and don't use the NestPatcher app's own key for TiTS.

---

## 14. Sign the APK

Inside Debian, at `/work`:

```bash
rm -f output/TiTS-Nest-Modded.apk
java -jar TITS-Patcher/apksigner.jar sign --ks TITS-Patcher/nest-android.jks --out output/TiTS-Nest-Modded.apk output/TiTS-Nest-aligned.apk
```

Type the keystore password when asked. Your keystore holds one key, so `apksigner` picks it by itself (old key alias `kitty`, new one `nest`). If it ever asks which key, add `--ks-key-alias kitty` (or `nest`).

---

## 15. Check the signature

Still in Debian:

```bash
java -jar TITS-Patcher/apksigner.jar verify --verbose --print-certs output/TiTS-Nest-Modded.apk
```

It should say `Verifies`. Then leave Debian:

```bash
exit
```

---

## 16. Install it

The finished APK is `TITS-Modding/output/TiTS-Nest-Modded.apk`.

**Updating a modded TiTS you signed with the same key before:** just tap the APK and **Update**. Saves stay.

**First modded install (over the official TiTS):** your key isn't the TiTS developer's, so Android won't install over the official app.

1. Export every save you care about, and check the files are outside the app (for example in Downloads).
2. Keep the original APK backed up (it's in `original/`).
3. Uninstall the official TiTS.
4. Install `TiTS-Nest-Modded.apk`.
5. Import your saves.

---

## 17. Short rebuild loop (after changing mods)

Same TiTS version, mods changed. **Normal Termux:**

```bash
cd ~/storage/shared/git.gay-repos/TITS-Modding

node TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js --dry-run
node TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js

rm -f output/TiTS-Nest-unsigned.apk output/TiTS-Nest-aligned.apk output/TiTS-Nest-Modded.apk
cp original/*.apk output/TiTS-Nest-unsigned.apk

cd extracted/apk
zip -q -r -u ../../output/TiTS-Nest-unsigned.apk assets/www
zip -q -0 ../../output/TiTS-Nest-unsigned.apk -@ < TITSI-files.txt
cd ../..
comm -23 <(unzip -Z1 original/*.apk | sort) <(unzip -Z1 output/TiTS-Nest-unsigned.apk | sort)

zipalign -f -v 4 output/TiTS-Nest-unsigned.apk output/TiTS-Nest-aligned.apk
zipalign -c -v 4 output/TiTS-Nest-aligned.apk

proot-distro login debian --bind /storage/emulated/0/git.gay-repos/TITS-Modding:/work --work-dir /work
```

(The `comm` line should print nothing; a name it prints is missing from the APK. The TITSI app name and icon stay in `extracted/apk` between rebuilds; run `python mods/TN_AppName_v3.1.py` again only after you unpack a new APK. Only run the second `node` line if the first one is clean. Using the app? Do its Check only and Patch instead of the two `node` lines.)

**Debian** (your prompt now says `root@localhost`):

```bash
pwd
ls -lh TITS-Patcher/apksigner.jar TITS-Patcher/nest-android.jks output/TiTS-Nest-aligned.apk

java -jar TITS-Patcher/apksigner.jar sign --ks TITS-Patcher/nest-android.jks --out output/TiTS-Nest-Modded.apk output/TiTS-Nest-aligned.apk
java -jar TITS-Patcher/apksigner.jar verify --verbose --print-certs output/TiTS-Nest-Modded.apk

exit
```

If `pwd` isn't `/work` or a file is missing, stop and fix that first. Then install `output/TiTS-Nest-Modded.apk`.

---

## 18. Common problems

| Message or problem | Fix |
|---|---|
| `Game folder not found: .../extracted/apk/assets/www` | The patcher isn't one folder below the project, or the game isn't extracted. It must be `TITS-Modding/TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js`, and `TITS-Modding/extracted/apk/assets/www/index.html` must exist. |
| `STOP: Missing enabled files: …` | A name in `enabled.txt` isn't in `mods/`. Fix the spelling, add the file, or put `#` in front of the line. |
| `STOP: two versions of the same mod are turned on` | Keep only the newest version in `enabled.txt`. |
| `MISS <mod> -> content_x.js` then `STOP` | That mod's find text isn't in this TiTS version (usually after a TiTS update). Turn it off or get a newer version. |
| `STOP: unsafe needle (N)` | The find text is in the game more than 8 times. Make it longer. |
| `INVALID JavaScript in …` | The patched result has a syntax error. Nothing was written. Send `mods/logs/ModPatchLog.txt` and the mod. Don't use `--skip-validation` to hide it. |
| `STOP: Node.js is required` | `pkg install nodejs` in Termux, then `node --version`. |
| `STOP: the extracted game was already patched, but … has no clean backup` | `mods/backup` was deleted after a patch, so there's no clean copy left. Don't delete `mods/backup` by hand; a TiTS update moves it aside on its own. Unpack the APK again (step 3: `rm -rf extracted/apk`, `mkdir -p extracted/apk`, `unzip -q original/*.apk -d extracted/apk`) and patch. |
| Stops for a long time at `Retrying N dependent replacements` | The Android patcher from before 2026-11-28 searched the whole game for every missing patch, up to four times. Get the newest `NestPatcher_TiTS_Android_v2.0.js`; it shows progress and stops as soon as a pass finds nothing new. A big N usually means the game was already patched (row above). |
| `NOTE: the backups … are from a different TiTS version` | Normal after a TiTS update. A real patch moves them to `mods/backup-old-<date>` and makes new ones. |
| `unrecognized arguments: --rebackup` | That option was removed on purpose. See step 7. |
| The app installs, shows the TiTS logo for a moment and closes. A crash log says `Resources$NotFoundException` … `File res/….xml` | The APK is missing one of the game's files. It was packed from an unzipped folder on phone storage, which drops files whose names differ only by capital letters. Build it again with step 9 (a copy of the original APK plus `assets/www`), run its "no file went missing" check, then align and sign the APK file. |
| `can't sanitize binding`, `can't chdir("/work")` or `Unable to access jarfile` | The Debian bind failed. `exit` to Termux, `cd ~/storage/shared/git.gay-repos/TITS-Modding`, and run the exact login line from step 11. |
| `apksigner.jar: No such file or directory` | In Termux: `cp $PREFIX/share/java/apksigner.jar ~/storage/shared/git.gay-repos/TITS-Modding/TITS-Patcher/`. Inside Debian, `$PREFIX` doesn't exist, so don't copy from there. |
| Java aborts mentioning `PerfettoTrace` | Termux's Java crashes on some Android 16 phones. Sign inside Debian (steps 11 to 15). |
| `zipalign` rejects `-P` or `-p` | Use `zipalign -f -v 4 in.apk out.apk` and check with `zipalign -c -v 4 out.apk`. |
| Android says the app conflicts with the installed one | It's signed with a different key. Use the same `nest-android.jks` every time. For the first switch from official TiTS, export saves, uninstall, install, import. |
| A vanilla scene crashes after recruiting a modded character | Don't assume the save is broken. A mod may have swapped a real game character for a plain object that lacks methods like `lactationQ()`. Mods should wrap the game's real character instead. |

---

## 19. Final checklist

```text
[ ] Original APK in original/, saves exported
[ ] Patcher is TITS-Modding/TITS-Patcher/NestPatcher_TiTS_Android_v2.0.js (no old KittyPatcher next to it)
[ ] Test (--dry-run or the app's Test my mods) has no STOP / MISS / INVALID
[ ] Real patch ends with DONE … validation passed
[ ] extracted/apk/assets/www/index.html loads mods/nest
[ ] output/TiTS-Nest-unsigned.apk contains assets/www/mods/nest
[ ] zipalign -c passes
[ ] Signed with your same nest-android.jks (ex kitty-android.jks) inside Debian at /work
[ ] apksigner verify passes
[ ] Installed output/TiTS-Nest-Modded.apk
```
