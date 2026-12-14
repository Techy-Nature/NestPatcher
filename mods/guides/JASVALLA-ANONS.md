# Jasvalla at Anon's

Moves the dzaan in the blue-black armor out of the Tavros lift and into **Anon's Bar and Board**.

File: `TN_JasvallaAnonsBar_v3.3.js` (last line of `enabled.txt`). No `.mod` file, nothing to delete.
Checked against TiTS 0.9.169 and 0.9.170.

## Who she is

Jasvalla, a dzaan alpha from the base game. Once you've met Flahne, the game stands her in the
Tavros lift until you talk to her. Every deck's lift shares one description, so she shows on the
hangar, merchant, residential and nursery levels alike. Her **Dzaan** (or **Brown Girl**) button
starts her whole storyline: she stalks you on Mhen'ga, Myrellion and Zheng Shi, and it ends with
her apartment on the residential deck or with Penny putting her in jail.

## What the mod does

- The lift no longer shows her line or her button.
- She waits in Anon's Bar and Board instead, by the west door, with her button in a free slot
  (slot 7 on the grid, the one after the bar's regulars, when it's free).
- The game's rules still apply: you need to have met Flahne and not met her yet, her button needs
  genitals, and **Approach** needs the **Codex: Dzaan** article read.
- Her first scene is the game's own, with the lift parts rewritten for the bar: she leads you into
  Anon's quieter back room instead of the turbolift, and you end up in **Anon's Back End**
  afterwards instead of on the Merchant Deck. Her lift picture is skipped, since it shows the lift.
- Her later scenes say you first met her "in Anon's back room" instead of "in Tavros's lifts".
- The rest of her storyline is the game's own, unchanged.

If you already met her, she's already gone from the lift, so the mod changes nothing.

## Settings

**Options > TN Mod Settings** (desktop) or **Android Mods** (Android) > **Jasvalla at Anon's**:

- **Where she waits: Anon's Bar** (default).
- **Tavros lift**: the game's own.
- **Nowhere**: she never shows up, so her storyline never starts.

The setting is saved on this device. On Android, turning the mod off in Android Mods puts her back
in the lift.

## Install

1. Copy `TN_JasvallaAnonsBar_v3.3.js` into your `nestmods` folder.
2. Copy the new `enabled.txt` over the old one (it adds `TN_JasvallaAnonsBar_v3.3.js` as the last line).
3. Re-patch the game with NestPatcher.
4. Go to Anon's Bar and Board on Tavros. If you haven't met her yet, she's by the door.

## Removing it

Delete the file and its line in `enabled.txt`, then re-patch. She goes back to the lift if you
haven't met her yet. The only thing the mod saves is `TN_JASVALLA_ANON` (so her later lines know
where you met her); without the mod the game ignores it.
