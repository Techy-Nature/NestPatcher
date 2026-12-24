# Fly (Modv3.4)

`TN_Fly_v3.0.mod` + `TN_Fly_v3.3.js` let Steele fly to any outdoor spot they've already found
on the planet they're on, with wings or any hoverboard. Both files have to be in
`enabled.txt`. It works on desktop and Android.

## Who can fly

- **Wings:** any kind of wings Steele has (not shark fins or tentacle "wings"). 5 energy a flight.
- **Any hoverboard:** the pink hoverboard, Anno's Holoboard (any color, or bare steel) or a board from another mod, carried in your inventory. No energy. The take-off scene names the board you carry. With two or more, each flight picks one at random.
- **Both:** pick how you go under the map (see below).

Without wings or a hoverboard, the Fly buttons don't show.

## Flying somewhere

1. Stand somewhere outdoors on the normal game screen (not in a scene or a fight).
2. Tap the tiny **wings** button on the left edge of the minimap, halfway down. The big map opens, titled **Fly**.
   If you open the big map the usual way instead, press the round **Fly** button floating over
   the bottom of it to switch it into Fly mode.
3. Tap an outdoor spot you've found. Indoor rooms, caves and places you haven't found yet
   can't be picked.
4. Press the round **Take off** button floating over the bottom of the map. It's greyed out until
   you've picked a spot you can land on (hover over it, or tap it, to see why).
5. Read the take-off scene and press **Next** to land there.

## Keyboard shortcut: F

On a keyboard, **F** does what the wings buttons do:

1. On the normal game screen, **F** opens the big map in Fly mode (like the tiny wings button).
2. On a big map you opened the usual way, **F** switches it into Fly mode (like the floating **Fly** button).
3. In Fly mode, **F** takes off for the spot you picked (like the **Take off** button). If you
   haven't picked a spot you can land on, a note says why and the map stays open.

The game uses **F** too: it presses the 14th button on the bottom bar (the one in the F spot)
and, with cheats on, **Teleport** on the big map. When that button is there, **F** goes to the
game instead. In Fly mode, **F** always takes off.

**F** does nothing while you type in a text box (a name, a note, the save editor), with Ctrl,
Shift, Alt or Cmd held down, or while you hold the key down.

## Wings or hoverboard

With both, the map shows two buttons under it:

| Choice | What happens | Energy |
|---|---|---|
| **Use Wings** (default) | Steele hops on the hoverboard for a running start, springs off it, stows it and flies with their wings. | 5 |
| **Use Hoverboard** | Steele rides the hoverboard the whole way. | 0 |

The choice is saved in the `TN_FLY_WITH` flag (`wings` or `hoverboard`), so the save editor can
change it too.

## When a button is greyed out

The minimap button dims and the floating button turns grey. Hover over it (desktop) or tap
it (Android) to see why:

- You're indoors, in a cave, aboard your ship, in a scene or a fight, or on another screen.
- You're on **Dhaal** (too much air traffic) or **Phaedra** (the Evermind's anti-air guns).
- You're on **Uveto** and a storm is on (see below).
- You don't have 5 energy left for wings.
- You're stuck in a web, or too heavy to get off the ground (the hoverboard still works then).

## Uveto

- **Storms:** while the game's storm is on (your codex warns of a coming storm, and it lasts
  a few hours) or during a sudden blizzard, you can't fly on Uveto. Fly works again once
  the skies clear. Uveto Station isn't affected.
- **The tundra:** the open Icy Tundra and Frozen Tundra squares around Irestead and in the
  Glacial Rift count as outdoors, so you can take off from them and land on them. Caves,
  camps and other dark grey squares out there with no stripes stay indoors. The striped grey
  squares right next to town are outdoors, as before.

## Turning it off

Android Mods (Android) or TN Mod Settings (desktop) > **Fly**.
