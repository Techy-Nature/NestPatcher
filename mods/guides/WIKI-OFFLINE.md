# Wiki Browser: offline pages

Keeps chosen TiTS wiki pages on your device, so they still open when the wiki is busy or down.
The saved pages show right inside the Wiki Browser.

File: `WikiBrowser_v3.3.js` (same line in `enabled.txt` as before). Delete `WikiBrowser_v3.2.js`.
Checked headless against TiTS 0.9.169 and 0.9.170 (not yet in the game itself).

## Saving a page

1. Open the Wiki Browser (sidebar **Info** > **Wiki**, or a Codex **Wiki** button).
2. Go to the page you want, then press **Save** in the top bar.
3. The Saved panel opens with the page's name filled in. Fix the name if it's wrong, then press
   **Save page**.

You can also type any page name there (for example `Anno Dorna`) without opening it first.

**Save pictures too** keeps the page's pictures as well (up to 60 per page). Leave it off to save
space; the pictures then only show while the wiki is up.

The game can't see which page the wiki frame is showing after you click links inside it, so the
name box guesses from the last search or page you opened. Check it before saving.

## If saving says the wiki blocked it

The wiki has a bot check, and it may stop the game from downloading pages. When that happens:

1. Open the page in a normal web browser on the same device.
2. Save it as a web page (**Save page as...** on desktop, **Download page** on Android).
3. In the Wiki Browser, press **Saved** > **Import file** and pick that `.html` file.

Imported pages work the same as saved ones, minus **Update** (import the file again instead).

## Reading saved pages

- **Saved** lists your pages with their size and save date. **Open** shows the page.
- Saved pages open in a dark reader view inside the Wiki Browser. Links to other saved pages stay
  offline (green links); other links open the live wiki.
- **Open the live page** at the top of a saved page goes back to the wiki.
- When you open a page and the wiki doesn't answer, the browser shows your saved copy on its own.
- **Saved copy** in the top bar shows whenever the page you're on has a saved copy.

## Keeping pages fresh

- **Update** next to a page downloads it again.
- **Update all** does every page saved from the wiki.
- **Delete** asks you to tap it a second time first.

## Where they're kept

In the game's own storage on this device (IndexedDB, or localStorage if that's not available).
They stay through repatches, like your game saves. Removing the mod leaves them there unused;
putting it back brings them back.
