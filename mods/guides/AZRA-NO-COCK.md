# Azra No Cock

Once Steele is Azra's stud, Steele can ask Azra to give up her cock and balls. She keeps her
pussy, and she can grow them back later. Files: `TN_AzraNoCock_v3.1.mod`,
`TN_AzraNoCock_v3.1.js` and `TN_AzraNoCockBusts.js` (all three go in `enabled.txt`).

## When you can ask

All of these have to be true:

1. Azra is on your crew and you chose to be her stud (not the professional route).
2. You've had sex with her at least once.
3. The mod is switched on (it is by default).

## Taking it away

1. Go to Azra on your ship.
2. Press **Her Cock** in her crew menu (the button after **Wear Jumpsuit** / **Wear Armor**).
3. She talks it over with you. Your answer depends on whether Steele is nice, mischievous or hard.
4. Press **Do It** to go ahead, or **Not Now** to leave it. You can ask again any time.
5. **Do It** takes the night. In the morning her cock and balls are gone, and the button now
   reads **Regrow It**.

## Getting it back

1. Press **Regrow It** in her crew menu.
2. Press **Regrow It** again to have her grow back the exact cock and balls she had, or **Not Now**
   to keep things as they are.

## What changes while she has no cock

- **Appearance**, her **Her Sex** talk, the shower, tribbing, **Rawdogging**, **Get Pampered** and
  the night she climbs into your bed all describe her without one.
- **Eat Her Out** takes the **Give Blowjob** spot in her sex menu.
- **Hyper Docking**, **Mom-Dom** and the shower's **Thighs & Frot** are greyed out, since they're
  written around her cock.
- She sits out the tentacle-feeder event on your ship.
- Scenes from before she's your stud (expeditions, fights) aren't changed. She has her cock then.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Azra No Cock**.

- **On / Off:** off hides **Her Cock**. If she already has no cock, she stays that way, **Regrow It**
  still shows, and her scenes still describe her body as it is.
- **Pictures:** the game's nude pictures of Azra show her cock, so while she has none the mod
  shows Nest's edited nude art of her without one instead (from `TN_AzraNoCockBusts.js`), and a
  pregnant, lactating version once she's visibly pregnant. Switch it to **Clothed** to show her
  clothed picture instead. Without `TN_AzraNoCockBusts.js` her clothed picture is used.

## Before you remove the mod

Press **Regrow It** first. Her body is stored in your save, so if you remove the mod while she has no
cock, she stays without one and the game's own scenes will talk about a cock she doesn't have.

## For modders

- `flags.TN_AZRA_NOCOCK` is `1` while she has no cock from this mod.
- `flags.TN_AZRA_NOCOCK_BODY` holds her cocks and balls as JSON, for Regrow It.
- `flags.TN_AZRA_NOCOCK_TIMES` counts how many times she's taken the serum.
- `window.tnAzraNC.on()` tells you whether she's de-cocked right now.
- Her nude busts become `AZRA_NC_NUDE` and `AZRA_NC_PREG_NUDE`, shown through the game's
  custom-bust feature (`flags.artistOverrides` / `flags.pathOverrides`). Your own custom art for
  those names wins.
- Her scene text is rewritten through `window.output`, only while `on()` is true.
