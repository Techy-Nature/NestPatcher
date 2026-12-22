# Preferences Addition

Characters get sexual preferences of their own. For now that's Dane: he's into women only.
A Steele who isn't his type is a friend to him, never a lover, and he's happy to be their
wingman instead.

Files: `TN_PreferencesAddition_v3.4.mod` + `TN_PreferencesAddition_v3.4.js` (in `enabled.txt`
right after `TN_DanePups_v3.3.js`). The crew gates need `TN_Events_v3.4.mod` +
`TN_Events_v3.4.js`; the settings page uses `TN_MenuKit_v3.4.js` when it's there.

## Dane's type

Dane is into Steele only when all four are true:

- no cock at all (one is enough to rule Steele out),
- a pussy,
- breasts of A-cup or more,
- femininity 62 or higher.

It's checked every time, so if Steele's body changes to his type, everything opens again, and
if it changes away, it closes again.

## What changes when Steele isn't his type

| Where | What happens |
| --- | --- |
| Zheng Shi bar, **Flirt** or **Please Him** | Dane says no in his own words (about the cock, the missing pussy, the flat chest or the rugged look), says you're a friend, and offers to be your wingman. **Wingman** then takes that button's place. |
| Zheng Shi bar, **Wingman** | One of three scenes: Dane works the bar for you and talks you up. A little lust, a little time, no sex. |
| Ship, Dane's crew **Sex** | His no once, in the galley. After that the button greys out and says why. |
| Ship, **Talk > Changed Mind** | He tells you that you did you both a favor. Nothing is set. |
| Ship, **Spar > Bet** | Greyed out: "Loser buys the drinks. That's the bet." **Just Spar** works as before. |
| Ship, **Talk > Pups?** (Dane's Pups) | Greyed out. He isn't having pups with a friend. |
| Mhen'ga probe fight, if you lose | He takes the probe and leaves without sex. The quest log reads "Did not engage" (the game's own flag), and later lines that ask whether he beat you say he didn't. A setting puts the game's scene back. |
| Halloween centaur costume, herm Steele | **Your Vagina** greys out (it's Dane's scene); **Your Penis** stays. A setting turns this off. |

## What stays as it was

- Anything you've already done with Dane: his sex flags, Codex lines, Gallery replays and any
  pregnancy by him (Dane's Pups) carry on as normal. Nothing is undone.
- The Halloween mare costume path, Estallia's Court **Myr Orgy**, Flashback Visor lines and
  scenes started from other mods aren't gated.
- Dane's Wingman's dating mod and his non-sex crew talks are untouched.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Preferences Addition**:

- the mod's own switch (off = the game's Dane in every scene),
- **Mhen’ga fight loss** (on to start): he leaves you be instead of fucking you,
- **Halloween party** (on to start): the herm costume's Dane scene greys out.

The two checkboxes are saved with each save, so they show once a save is loaded.

The page also shows whether your Steele is Dane's type right now, and what rules them out.

## Removing the mod

Nothing needs undoing first. The only flags it sets are its own `TN_PREF_DANE_*` notes and, after
a gated Mhen'ga loss, the game's `DIDNT_ENGAGE_RIVAL_ON_MHENGA`, which stays as it is.

## For modders

`window.tnPrefs.daneInto()` is true when Steele is Dane's type, `daneBlocks()` is true when the
mod is on and Steele isn't, and `daneMissing()` lists what rules Steele out (`cock`, `pussy`,
`tits`, `fem`).
