# Sidewinder Cloak

A **Cloak** button for the Sidewinder's Fly menu. Cloaked, most ships can't find you on the way; ships with high sensors and high systems still can. Rescue requests and distress calls still come in exactly as before.

Files: `TN_SidewinderCloak_v3.5.mod` + `TN_SidewinderCloak_v3.5.js` (both in `nestmods`), and their two lines at the end of `enabled.txt`.

## Using it

1. Fly the **Sidewinder** (your starting ship). Other ships don't get the button.
2. On the ship, press **Fly**. The Choose Destination menu has **Cloak: OFF** in the slot after Hunt.
3. Press it. It reads **Cloak: ON**, and the menu says your cloak is on.
4. Pick a destination as usual. The cloak stays on for every flight until you press **Cloak: ON** again to turn it off. It's saved in your save.

## How it works

On each flight (not to Tavros), the game rolls 1 in 10 for a hostile ship. The cloak doesn't change that roll or which ship the game picks. It decides whether that ship finds you:

- **Sees through:** a ship whose sensors **and** systems are both at the level (50 by default) finds you as if you weren't cloaked.
- **Every other ship** finds you only on a slip: 1 in 50 by default. Otherwise it drifts past, you fly on, and the arrival text opens with a line about the contact that missed you.

Ships the game can send at you in 0.9.169 and 0.9.170 (sensors / systems):

| Ship | Sensors / systems | Sees through at 50? |
| --- | --- | --- |
| Gabilani pirate (Gruss) | 10 / 40 | No |
| Slyveren pirate (Star Viper) | 50 / 35 | No |
| Cyberpunk pirate (K7) | 55 / 75 | **Yes** |
| Jumper Interceptor (Ova'LEK) | 60 / 20 | No |
| Dahnahys (Crimson Tide) | 60 / 20 | No |
| Space leviathan | 55 / 35 | No |
| Pyrotech (modified Z7) | 20 / 15 | No |
| Tyros (space race) | no ship stats | No |

The mod reads these from the game itself where it can, so a game update that changes a ship is picked up.

## What it leaves alone

- **Rescue requests and distress calls**: Fall of the Phoenix, Rescue Kiro, the Ice Queen, Kiro's distress call, Kashima, the Event Whorizon. The game checks for these after the ship roll; a ship that drifts past never takes a message's place, so they come in as often as before.
- **Hunt**: hunting means you go looking for pirates, so they still find you.
- **Scripted fights and events**: the first Pyrotech attack on Tarkus, egg hatching, crew toys, Anno's maid outfit and the like.
- **Paige's navigation**: her safe routes still skip the hostile ship roll most of the time.

## Settings

Options > **TN Mod Settings** (or **Android Mods**) > **Sidewinder Cloak**:

- **On/off switch**: off removes the button and the cloak (the saved Cloak: ON waits until it's back on).
- **Ships that see through**: sensors and systems 30+ up to 80+ (default 50). At 30, the Star Viper and the leviathan see through too; at 60 or more, nothing in the game does.
- **Other ships find you**: Never, 1 in 100, 1 in 50 (default), 1 in 20, 1 in 10.
- **This save**: whether you're flying the Sidewinder, its sensors and systems, the cloak's state, and **Turn Cloak Off**.
- **Ships**: the table above, with what each does at your level.

## Removing the mod

Nothing to undo. The save keeps a flag (`TN_SIDEWINDER_CLOAK`) that nothing else reads.
