# Mod Settings Search

A search box at the top of the mod settings list, so you can find a mod or one of its settings
without scrolling through every card.

File: `TN_ModSettingsSearch_v3.4.js` (in `enabled.txt`, after the two menu files). It changes no game
files and saves nothing.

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

## Notes

- Searching ignores capital letters. Every word has to match somewhere in the same mod.
- Settings are read from what the page would show right now, so a setting that only appears after
  you turn another one on is found only once it shows.
- On desktop, typing in the box doesn't trigger the game's keyboard shortcuts.

## For other mods

Nothing to do: any mod registered with `registerModMenu({ id, name, description, getHtml, ... })` is
searched automatically. `window.tnModSettingsSearch.refresh()` sets the box up again if a mod builds
its own list panel later.
