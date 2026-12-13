# Perma-Stretched

Overdo the Easy Fit cream and your stretching sticks. Your holes take more, tighten back up at half
the speed, and keep part of every stretch for good, so it builds up the bigger you go.

File: `TN_PermaStretched_v3.3.js` (last line of `enabled.txt`). No `.mod` file, nothing to delete.
Checked against TiTS 0.9.170.

## How to get it

1. Get some jars of **Easy Fit** cream.
2. Use 6 jars on the same kind of hole within **4 hours** of game time.
   - 6 on your pussy (any of them, or a tail cunt) gives **Perma-Stretched Hole**.
   - 6 on your ass gives **Perma-Stretched Star**.
   - Get both and they merge into one perk, **Perma-Stretched**.
3. Doses only count toward the hole they went on: 3 on your pussy and 3 on your ass gives nothing.
4. The 4th and 5th dose warn you that the cream is soaking in, in case you want to stop.
5. Every Easy Fit application counts, also the ones a scene gives you.

The jar's own description now ends with a warning about this, so players can find it.

## What it does

For the holes your perk covers:

| Effect | How much |
|---|---|
| Capacity | 20% more |
| Recovery from stretching | half the normal speed |
| Each stretch | half a step of looseness stays for good |

A stretch is the game's own stretch, when something bigger than you can take goes in. Each one
raises that hole's minimum looseness by 0.5, never past how loose it is right then or the game's
max of 5. It stacks, so it builds up over time. The event log tells you when a hole keeps some
of a stretch.

## Settings

**Android Mods** or **Options > TN Mod Settings** > **Perma-Stretched** shows:

- which perk you have,
- your Easy Fit doses in the last 4 hours, for pussy and ass,
- how much looseness each hole has locked in,
- **Remove (perk name)**: takes the perk away and gives back the looseness it locked in. Your
  holes then tighten up at the normal speed.

Use **Remove** before you take the mod out. Otherwise the perk and the locked-in looseness stay in
your save, but nothing more gets locked in.

The Android switch turns it all off (no counting, no effects, no jar warning). Your perk and what
it locked in stay in the save.

## Flags

- `TN_PS_VDOSES`, `TN_PS_ADOSES`: dose times (game minutes) for pussy and ass.
- `TN_PS_LOCKED`: looseness locked in per hole, for example `a:1.5;v0:0.5`.
