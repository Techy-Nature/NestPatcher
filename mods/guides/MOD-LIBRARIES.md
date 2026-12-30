# Mod libraries (Modv3.4)

Five small library mods that hold machinery several content mods need: game hooks as events,
save-safe items with a vendor catalog, body transformation, a mind meter with an inner voice, and
settings-page rows. A library has no settings of its own (just a short **Core:** info page in the mod
list) and does nothing until
a mod uses it; every name, flag, text and item it works with is passed in by the mod using it.

Load them before the mods that use them, in this order (`enabled.txt`):

```
TN_Events_v3.4.mod
TN_Events_v3.4.js
TN_MenuKit_v3.4.js
TN_Items_v3.4.js
TN_BodyTF_v3.4.js
TN_Mind_v3.4.js
<your mod>.js
```

The `.mod` order above is the order the game is patched in. The `.js` files themselves are loaded
in name order (the loader sorts them), so a mod whose name sorts before `TN_Events_v3.4.js` (for
example `TN_Badger_v3.3.js`) runs before `window.tnEvents` exists. Look for the libraries once the
game is ready (inside the wait-for-game loop most mods already have), not at the top of the file.

### Core: always on

The five libraries are **Core**, together with `TN_ModSettingsSearch_v3.4.js` (it used to add the
search bar on TN Mod Settings; the search is built into the mod menus now and this file does nothing). Whenever their files are in the mods folder or its `CORE` folder, NestPatcher (PC, Android app and
Termux) and the mod list when the game starts (desktop and Android loader) always load them, first
and in the order above, with the search bar after them:

- In every mod list they show ticked and greyed out with a **Core** tag, and can't be unticked.
  **All off** / **None** leaves them on.
- An `enabled.txt` that leaves one out, or puts `#` in front of it, still loads it, and saving
  the list writes them back in.
- Any `_vX.Y` version counts. With two versions of one in the folder, only the newest loads.
- Each has a short **Core:** page in TN Mod Settings / Android Mods (added by the menus' search),
  so searching finds them: what it does, that it is always on, and the version that loaded. A
  library has no settings of its own, so the page has nothing to change. When any of them didn't
  load, the top of the mod list says which, and that the `CORE` folder needs to go in `nestmods`
  before patching again with NestPatcher 2.6 or newer.

### The CORE folder

The six Core files live in their own folder, `CORE`, inside the mods folder (`nestmods/CORE` on a
player's copy, `mods/TITS-Mods/CORE` in this repo), so copying mods into `nestmods` never leaves two
copies of a Core mod side by side:

```
nestmods/
├── CORE/
│   ├── TN_Events_v3.4.mod
│   ├── TN_Events_v3.4.js
│   ├── TN_MenuKit_v3.4.js
│   ├── TN_Items_v3.4.js
│   ├── TN_BodyTF_v3.4.js
│   ├── TN_Mind_v3.4.js
│   └── TN_ModSettingsSearch_v3.4.js
├── enabled.txt
└── (every other mod)
```

- Every patcher and mod list reads `CORE` (any capitalisation) as part of the mods folder, under
  the files' own names, so `enabled.txt` and the mod lists don't change.
- When `CORE` has a Core mod, any copy of it left in the main folder is **left out** and named in
  the log and above the mod list ("the CORE folder has this Core mod, so you can delete this
  copy"). That covers the same name and any other version, like an old `TN_Items_v3.2.js`.
- A file named like a copy of a Core mod, such as `TN_Events_v3.3 (1).js`, `TN_Mind_v3.3 - Copy.js`
  or `Copy of TN_Items_v3.4.js`, is always left out with the same kind of note, wherever it is.
- Without a `CORE` folder, Core files in the main folder still load as before.
- Desktop builds (Mac app, AppImage, Windows zip) carry the folder as `nestmods/CORE`. APK builds
  bundle the Core files with the other mods.

The core list lives in `CORE_LIBS` in `loader/engine.js`. A new library is only core once it's
added there and the patcher is rebuilt.

Every library guards against loading twice and has `version: "3.3"`. BodyTF, Items and Mind use
`window.tnEvents` when it's there (checked with `typeof`) and load without errors when it isn't;
the libraries never call each other or any content mod directly. The full API is in the header
comment of each `.js`.

## TN_Events (`TN_Events_v3.4.mod` + `.js`, `window.tnEvents`)

**Purpose:** owns the game hooks, so content mods listen instead of each patching the game.
Without the `.js` every hook falls back to the game's own behaviour; without the `.mod` the bus
loads but the game emits nothing.

**API:** `on(name, fn, {priority, owner})` (lower priority runs first, default 50), `off(name, fn)`,
`emit(name, ...args)` (returns the results), `queueWake(textOrFn)`, `vendorMenuSeen(vendorId)`.

| Event | Arguments | Listener returns |
|---|---|---|
| `appearance` | `(creature, isPc)` | text; all results are concatenated, in priority order |
| `combatStart` | `(combatOutput)` | - (print through the given function) |
| `combatWin`, `combatLoss`, `fly` | - | - |
| `sleep` | - | - (once per night: deduped by game time, 4 hours) |
| `wake` | - | `true` to take over the screen (first wins) |
| `shopList` | `(vendorId, list)` | - (push classes into / remove them from the Buy list) |
| `vendorMenu` | `(vendorId, addButtonAt, back)` | - |
| `button` | `(slot, caption, fn)` | `null`, `{title, text}` (disable with this tooltip) or `{caption, fn}` (replace); first non-null wins |

- **Wake-up queue:** `queueWake("text")` keeps the text in the save (`flags.TN_EVENTS_WAKE`) and
  shows it at the start of the next `mainGameMenu()`, consecutive texts on one screen with a Next
  button. `queueWake(fn)` runs `fn()` there instead (in memory, current save only); return `true`
  if it took the screen. Then the `wake` listeners run. Use it for anything that happens in
  your sleep: it never lands mid-scene, including crew sleep-withs.
- **Vendor slot:** `addButtonAt(caption, fn, tipTitle, tip)` uses the one slot reserved next to
  the vendor's Buy button. **Only one button fits: the first listener to call it wins** (lowest
  priority value, then load order); later calls return `false`. Put several things behind one
  button (a catalog) rather than competing for the slot.
- **Button decisions** are applied as given: the safety rules (never slot 14, never exits) belong
  to the listener (TN_Mind's locks follow them).

```js
tnEvents.on("combatWin", function () { output("\n\nNice shot."); }, { owner: "MyMod" });
tnEvents.on("sleep", function () { tnEvents.queueWake("You dream of the sea."); });
```

**Hooks (.mod, 11 blocks):** Appearance
after the face paragraph; Jade's Buy list and menu (Tavros); combat start (round 1), victory,
both defeat paths; start of `sleepHeal()`; start of `mainGameMenu()`; flight arrival; start of
`ui.addButton`. **Flags:** `TN_EVENTS_WAKE`, `TN_EVENTS_LAST_SLEEP`. **Used by:** TN_Items,
TN_BodyTF, TN_Mind.

## TN_MenuKit (`TN_MenuKit_v3.4.js`, `window.tnMenuKit`)

**Purpose:** settings pages for TN_Desktop_Menu / AndroidModMenu. Both menus pull every
`<button data-mod-act>` into one row at the bottom, so settings are checkboxes and dropdowns
that stay next to their labels; buttons are for actions. Every helper returns HTML without
newlines (the page body is `white-space:pre-line`).

**API:** `ensureStyle()` (the kit's stylesheet) or `ensureStyle(id, css)`, `page(html)`,
`status(html)`, `heading(text)`, `check(key, on, label, note)`, `choose(key, label, [[value,
text], ...], current, note)`, `sub(name, on, html)` / `setSub(root, name, on)` (an indented group
that greys out), `actions(text)`, `bind(root, handlers)`, `esc(text)`.
Three more for pages that change as you click: `text(html)` (plain page text, `\n` becomes a
line break), `redraw(root, html, rebind)` (swaps the kit block in `root` for a freshly drawn one,
so notes and greyed rows update without the menu redrawing; call it from your `bind` handler with
`getHtml()` and your `onBind`), and `cycleTo(act, get, want, max)` (for a setting that only has a
"next value" action: calls `act()` until `get()` equals `want`).

Most of our own mods (42 settings pages) use the kit when it is loaded and keep their older
On/Off buttons when it isn't, so they still work without the libraries.

```js
getHtml: function () {
    tnMenuKit.ensureStyle();
    return tnMenuKit.page(tnMenuKit.heading("Voice") + tnMenuKit.check("on", flags.TN_X !== 0, "Voice on", "Comments in fights."));
},
onBind: function (root) { tnMenuKit.bind(root, { on: function (checked) { flags.TN_X = checked ? 1 : 0; } }); }
```

**Flags/hooks:** none. Checkbox colours are `!important` (the desktop menu styles inputs by ID).

## TN_Items (`TN_Items_v3.4.js`, `window.tnItems`)

**Purpose:** custom item classes registered with the game's class registry
(`Serialization.RegisteredClasses`) so saves holding them load, plus a vendor catalog.

**API:** `ready()`, `parts()`, `gameRequire()`, `registerClass(cls, C)`, `get(cls)`,
`defineConsumable(spec)`, `defineWearable(spec)`, `give(cls, label)`, `catalog.vendor(id, cfg)`,
`catalog.add(entry)`, `catalog.open(vendor, back)`.

- `defineConsumable({className, shortName, longName, description, tooltip, price, stackSize,
  icon, reusable, refuse, use(pc)})`: `use` returns `false` (not used; the game adds Next),
  `true` (used; one is removed unless `reusable`) or `"menu"` (used, it set its own buttons).
- `defineWearable({className, slot: "ARMOR"|"ACCESSORY", ..., stats, resist, locked(item)})`:
  `locked` returning true makes the worn item non-removable.
- Both return the class, or `null` while the game isn't ready: retry on a timer until it
  works. A class already registered under `className` is reused, never replaced.
- Catalog: `catalog.vendor("jade", {caption, tip, intro(hasAny), onShow(), shopkeeper()})` (vendor
  ids with a hook: `"jade"`, Tavros), then
  `catalog.add({vendor, series, id, name, level, stock() -> [classes], tooltip, priceLine,
  visible()})`. The vendor's reserved button (`vendorMenu`) opens series -> entry -> `showShop`
  with the entry's stock; entries above the player's level or not `visible()` are hidden.
  Catalogued classes are kept out of the Buy list (`shopList`); if the vendor hook never ran,
  the Buy list gets them instead.

```js
var C = tnItems.defineConsumable({ className: "TnMyPill", shortName: "MyPill", longName: "a blue pill",
    description: "a blue pill", tooltip: "Blue.", price: 100,
    use: function (pc) { output("You feel blue."); return true; } });
```

**Flags:** none. **Hooks:** `vendorMenu`, `shopList` via tnEvents.

### Jade's Specials (`TN_JadeCatalog_v3.3.js`, `window.tnJadeCatalog`)

Sets up Jade's catalog once for every mod that sells at her shop on Tavros: one **Specials** button
next to Buy, then the series (Mammals, Birds, Dragons, Extra limbs), then the items in that series
by name, then a small shop with that one item. A mod lists an item with
`tnJadeCatalog.add({series, id, name, stock() -> [class], tooltip, priceLine, visible()})`.
Badger Jerky, Chocolate Bear Cake, Moonseed, Ember Seed, Storm Seed, Gryphonix, Draconilum,
Quadrarm and the three Quad pops use it. Each of those mods waits up to 10 seconds for it and,
if it never answers (TN_JadeCatalog, TN_Items or TN_Events missing), puts its item back in Jade's
Buy list the old way. The items themselves, their effects and their save names are unchanged.

## TN_BodyTF (`TN_BodyTF_v3.4.js`, `window.tnBodyTF`)

**Purpose:** move the body toward a target a few parts at a time, through the game's own
`...Unlocked()` checks, with a snapshot to revert to and two-tone markings.

**API:** `owner(id, {snapshotFlag, markingsFlag, active()})`, `step(pc, target, max, ownerId)` ->
`{messages, blocked, complete}`, `isComplete(pc, target, ownerId)`, `snapshot(pc, ownerId)`,
`hasSnapshot(ownerId)`, `revert(pc, ownerId)`, `markings(ownerId)`, `markingsLine(pc, ownerId)`,
`buildSteps(pc, t)`, `stepToward(v, range, min)`, `PARTS`, `util`.

- A target is `{parts: [...], text: {...}}`. 19 part kinds: `ears`, `tail`, `skin`, `fur`,
  `face`, `eyes`, `arms`, `legs`, `hair`, `scales`, `wings`, `horns`, `antennae`, `beard`,
  `tongue`, `markings`, `build` (`tallness`/`tone`/`thickness` ranges, a third of the gap per
  step), `cock`, `vagina`. Types and flags are GLOBAL names (`"TYPE_VULPINE"`).
- Text: `text.ears(pc, t, extra)` per part, or one function `(part, pc, t, extra)`. Missing text
  falls back to a plain line. It leaves parasite tails and tail genitals alone.

```js
tnBodyTF.owner("mymod", { snapshotFlag: "TN_MYMOD_SNAP", markingsFlag: "TN_MYMOD_MARKS" });
tnBodyTF.snapshot(pc, "mymod");
var r = tnBodyTF.step(pc, { parts: [{ part: "ears", type: "TYPE_LAPINE", flags: [] }] }, 2, "mymod");
output(r.messages.join("\n\n"));
```

**Flags:** caller-named (defaults `TN_BODYTF_SNAPSHOT_<owner>`, `TN_BODYTF_MARKINGS_<owner>`).
**Hooks:** `appearance` (priority 10, the markings line for every owner whose `active()` is
true).

## TN_Mind (`TN_Mind_v3.4.js`, `window.tnMind`)

**Purpose:** the machinery for a second mind growing in Steele's head (a parasite, an implant, an
imprint, a curse): a meter, a voice that comments, choice locks and end states.

**API:**

- `meter({flag, min, max, milestoneFlag, tiers, hints})` -> `get/set/add`, `tier()`, `hint()`
  (faint ... overwhelming), `milestone({25: text, ...})` (each level once), `pushBack(pc,
  {dayFlag})` (once a game day, willpower roll).
- `register(id, cfg)` -> a mind with `stage()` (low / high at `highAt`+ / final),
  `line(trigger)`, `say(trigger)` (blue italic aside), `chatter(trigger, outFn, ambient)` (chatter
  rate from `cfg.rate()`). Voice cards: `lines[trigger]` is a list or `{low, high, final}`.
- Choice locks (`cfg.locks`, via the `button` event): disables choices whose handler only calls
  the card's forbidden leaning (`addHard(` / `addNice(` / `addMischievous(`). Always: never slot
  14, never exits (Leave/Back/Next/Run/Fight/Continue/...), never mixed handlers, so a scene
  keeps a way out.
- End states: `warnScene({text, onHold, onPurge, onLetGo, ...})` (Hold On / Purge / Let Go),
  `finalScene({pc, final, statsFlag, before})` / `applyFinal` (perk, stats, personality with the
  real change stored) and `undoFinal(pc, statsFlag, perk)` (exact reverse), `takeover({pages, n,
  pc, before})` (pages, then `badEnd`).
- Helpers: `willpowerChance`, `chance`, `pick`, `aside`, `line`, `safeToLock`, `leaningLock`.

```js
var m = tnMind.meter({ flag: "TN_MYMOD_HOLD", milestoneFlag: "TN_MYMOD_SEEN" });
m.add(5);
var text = m.milestone({ 25: "Something stirs.", 50: "It speaks now." });
```

**Flags:** caller-named. **Hooks:** `button` via tnEvents (minds with `locks`).
