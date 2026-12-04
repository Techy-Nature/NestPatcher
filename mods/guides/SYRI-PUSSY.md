# Syri's Pussy

Once Syri is Steele's lover, you can talk to her about getting a pussy as well as her cock. She
likes her dick as it is, so she says no at first. She only gets one if Steele hears her out and
talks her round. If she agrees, Steele BioMed fits one in an afternoon (no heat, no pups), and
she can have it taken out again later. Files: `TN_SyriPussy_v3.2.mod` and
`TN_SyriPussy_v3.2.js` (both go in `enabled.txt`).

## When you can ask

Syri has to be your **lover**: after her quest, pick **Love?** in her Talk menu at the Freezer on
Uveto and answer **Love Her Too**. (If you picked Hold On There, the option doesn't show.)

## Where the button is

- **On your ship** (she's crew): Syri > **Talk** > **A Pussy?**
- **The Freezer on Uveto:** Syri > **Talk** > **A Pussy?**
- **Burt's on Mhen'ga:** Syri's menu > **A Pussy?**

## Talking her round

1. Press **A Pussy?**. She says no: she likes her dick.
2. Press **Hear Her Out** (or **Drop It** to leave her as she is).
3. She tells you what's really bothering her. Ease all three worries, in any order:
   - **As Well As:** she keeps her dick; this would be an addition.
   - **No Heat:** Steele BioMed can switch off her heat and fertility from the start.
   - **Not Forever:** if she hates it, it comes back out.
4. **Encourage Her** unlocks once all three are done. She decides she wants to try it.
5. **Book It** (free) takes her to the clinic, then the reveal. **Not Yet** lets her sleep on
   it; you'll have to talk her round again next time.

**Drop It** is there at every step. Asking again later starts from her "no" again.

## Afterwards

- Her **Appearance** (ship, Burt's, the Freezer) describes her pussy behind her balls.
- The button reads **Her Pussy**: **How Is It?** (a short chat) or **Go Back?** > **Remove It**
  (she has it taken out; her cock and balls stay) or **Keep It**.
- The game's own sex scenes still play as usual; they just don't mention it.
- If you gave her the Cunt Sleeve from the Akkadi base, the clinic copies her old pussy from it,
  birthmark and all.

## Sex scenes

From the day after she has it fitted (doctor's orders: "no breaking it in till tomorrow"), her
**sex menu** on your ship, at Burt's and at the Freezer gets these buttons at the end. Before then
they show greyed out.

1. **Eat Her Out:** any Steele. Go down on her; she still counts as a virgin afterwards.
2. **Her First Time:** needs a cock that fits her. A slow, gentle scene that takes her virginity.
3. After her first time, that button becomes **Fuck Her Pussy** (regular sex), and
   **She Rides You** shows up next to it. Neither works for a tauric Steele; Fuck Her Pussy has a
   taur version (from behind).
4. **Scissor:** needs a pussy of your own. Not for a tauric Steele.

On your ship, **Next** goes back to the main menu. At Burt's and the Freezer, it goes to the
game's own wake-up scene, the same as her other scenes there. If she has her pussy taken out and
fitted again, she's a virgin again.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Syri's Pussy**: **On / Off**. Off hides
**A Pussy?**. If she already has one, she keeps it, and **Her Pussy** (with Go Back?) and the
sex scenes stay.

**Remove the mod only after Go Back? > Remove It:** her body change is saved in your save.

## For modders

- `flags.TN_SYRI_PUSSY` is `1` while she has the pussy from this mod.
- `flags.TN_SYRI_PUSSY_ASKED` is `1` once you've brought it up.
- `flags.TN_SYRI_PUSSY_TIMES` counts how many times it's been fitted.
- `flags.TN_SYRI_PUSSY_BODY` holds her old numbers for Remove It.
- `flags.TN_SYRI_PUSSY_DAY` is the day it was fitted (sex unlocks the day after).
- `flags.TN_SYRI_PUSSY_ORAL` and `flags.TN_SYRI_PUSSY_SEX` count her pussy scenes; the sex scenes
  also add to the game's `FUCKED_SYRI_COUNT`. Her virginity is the game's own
  `syri.vaginalVirgin`.
- Hooks: `window.tnSyriPussy.crewSex(i)` (end of `window.SyriCrewSexMenu`) and
  `window.tnSyriPussy.burtsSex(i, wakeUp)` (end of `window.syriSexMenu`) add the buttons from
  slot `i` on.
