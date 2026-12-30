# Mod Settings Search

A search box at the top of the mod settings list, so you can find a mod or one of its settings
without scrolling through every card.

It is built into the mod menus themselves: `AndroidModMenu_v2.9.js` on Android and
`TN_Desktop_Menu_v2.9.js` on desktop. It goes in when the list is drawn, so it is always there,
with or without the `CORE` folder. It changes no game files and saves nothing.

`CORE/TN_ModSettingsSearch_v3.4.js`, which used to add it, now does nothing and can be kept or
deleted.

## Where it is

- **Desktop:** Options > **TN Mod Settings**.
- **Android:** Options > **Android Mods**.

The box sits in the header, under the title, and stays at the top while you scroll.

## Using it

1. Open the mod list and type in **Search mods and settings…**.
2. The list keeps only mods that match every word you typed. It looks at:
   - the mod's name,
   - its author and description,
   - every word on its settings page (switch names, button names, notes, menu choices).
3. Mods whose name matches come first. The others show a short **In its settings:** box with up to
   three matching lines, so you can see why they are there.
4. The count beside the box says how many mods match, like "3 of 41".
5. Press **Enter** to open the top result, or tap **Settings →** on any card.
6. The settings page scrolls to the first setting that matches and outlines it.
7. **← All mods** takes you back to the list with your search still in place. **Clear** empties it.
   Closing the menu clears it too.

Debug Mode and the quick-switch cards at the top of the list are searched by their own text.

## Core mods

Noah's five Core libraries (TN Events, TN MenuKit, TN Items, TN BodyTF, TN Mind) have no settings,
so they used to have no card in the list and searching never found them. Each one that loaded has a
card named **Core: …** (for example **Core: TN Events**), with a short page saying what it does, that
it is always on, and the version that loaded. Search **core** or **noah** to list them.

When any of them didn't load, a box at the top of the list says which ones are missing. The fix:
put the `CORE` folder inside `nestmods` and patch again with NestPatcher 2.6 or newer (Android app
1.6 or newer, Termux script v2.1 or newer). Older patchers skip the `CORE` folder.

## If the box doesn't show

With Debug Mode on, the TN DEBUG log shows **[Mod Search] loaded (built into the mod menu)** when
the game starts and **[Mod Search] search ready, N mods listed** each time the list opens. No box
means the build has a menu file from before this change: copy `AndroidModMenu_v2.9.js` and
`TN_Desktop_Menu_v2.9.js` into `nestmods` and repatch.

## Notes

- Searching ignores capital letters. Every word has to match somewhere in the same mod.
- Settings are read from what the page would show right now, so a setting that only appears after
  you turn another one on is found only once it shows.
- On desktop, typing in the box doesn't trigger the game's keyboard shortcuts.

## For other mods

Nothing to do: any mod registered with `registerModMenu({ id, name, description, getHtml, ... })` is
searched automatically. The search code is one block, the same in both menu files (between the
`Mod search` comments); `tests/test_core_mods.js` checks that the two copies match, so change both.
