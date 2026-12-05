# Hide Nude Pictures

One switch that hides nude pictures, for playing where other people can see the screen. File:
`TN_HideNudity_v3.2.js`. It is **off** until you turn it on, so the game looks the same as before.

## Where the switch is

- **Options > TN Mod Settings** (desktop) or **Options > Android Mods**: the **Hide Nude Pictures**
  row sits right under Debug Mode at the top. One tap turns it on or off.
- **Ctrl+Shift+H** on a computer turns it on or off from anywhere in the game (not while you're
  typing in a box).
- The full settings page is in the same menu, under **Hide Nude Pictures**.

The switch is saved on this device, not in your save file, so it applies to every save and to a new
game, and you don't need a game loaded to change it.

## What it hides while it's on

| Picture | What shows instead |
|---|---|
| Nude character pictures (busts), including topless and cum-covered versions | The clothed picture of the same character, by the same artist when there is one. A nude picture with no clothed version shows the game's plain grey default picture. |
| Your Steele | The clothed picture, never the nude one. This also covers Nude Player Image and a custom nude picture you uploaded. |
| Scene pictures (the game's inline CG art) | The game's plain default picture. All of them are hidden, because almost all are sex scenes. |
| Ship posters: Squirrel Girl and Steele Tech | Nothing: they have no nudity, so they keep their own art in Decorations and on your ship. |
| Other ship posters: Juice (C), Mindfuck, Bullstud, Kally, Kiro, Obedience and the three Zaibatsu posters | The game's plain default picture, unless you show one on the settings page. |
| Amber's model of your ship | Nothing: it uses your ship's picture, which is never hidden. |
| Scene videos (4 in 0.9.169) | An empty video box. Their Gallery thumbnail shows the plain default picture. |
| Mod pictures added the game's custom-picture way (Azra No Cock's edited art, the Shelly and Azra pregnancy pictures) | The character's clothed picture. |

The same swaps apply in the Gallery and in fights. Turning the switch off brings every picture back
on the next page.

## Settings page

- **What it hides**: **Nude pictures** (the default) or **Every character picture**, which turns
  every NPC picture into the plain default picture, nude or not. Steele keeps the clothed one.
- **Recent pictures**: the last 12 pictures the game showed, each with a **Hide** button. Use it for
  a character whose normal picture is already bare (some creatures have no clothed art). Hidden ones
  show the plain default picture while the switch is on; **Show again** undoes it.
- **Posters**: a **Show poster** or **Hide poster** button for each ship poster. Squirrel Girl and
  Steele Tech start shown; the others start hidden. Saved on this device.

## What it can't hide

- The words of a scene. Only pictures change.
- A picture you open yourself from the Gallery's **Custom** slot.
- Pictures a mod draws in its own window without the game's picture list. The Sex Gallery mod may
  keep an old portrait until you reload.
- Custom nude pictures during fights.
- Characters whose normal picture is bare until you hide them under Recent pictures.

## Console

`tnHideNudity.status()`, `tnHideNudity.set(true | false)`, `tnHideNudity.toggle()`,
`tnHideNudity.level("nude" | "all")`, `tnHideNudity.hide("name", true | false)`,
`tnHideNudity.map("BIANCA_NUDE")` (shows which picture would show instead), `tnHideNudity.posters()` (the posters and whether each is shown), `tnHideNudity.poster("name", true | false)`.
