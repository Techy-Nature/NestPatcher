# HeatRutCycle

A J'ejune Pharmaceutical pill that gives Steele, or someone in your crew, the natural heat and rut
cycle that the Dreadscale Behemoths have on Phaedra. File: `TN_HeatRutCycle_v3.3.js` (no `.mod`; delete an older `TN_HeatRutCycle_v3.2.js`).

## Getting it

Every J'ejune vending machine sells the **HeatRutCycle pill** (inventory name **HeatRut**) for
1,500 credits:

- Tavros merchant deck, between the lifts and the red light district
- Flahne's office, Esbeth, Mhen'ga
- the bar on Myrellion
- Ellie's shop, New Texas
- Uveto

Since Modv3.5 (Nest's ask) two more places sell it. Each prices it like the rest of its stock:

- **Lerris's TamaniCorp shop** on Tavros (**Lerris** > **Shop**): 1,800 credits (her shop adds 20%).
- Every **adult ("XXX") vending machine**: 1,875 credits (those machines add 25%). They're on the
  Tavros merchant deck by Beth's, in the back of Burt's on Mhen'ga, in the bar on Tarkus, by the
  stocks on New Texas, in the room where Fazian performs on Myrellion, in the lounge on Uveto
  Station, and by the gloryhole stall on Canadia Station.

With the Supply And Demand perk, the game takes 5% off at all of them, as it does for anything else.

## Using it

1. Open your inventory and use **HeatRut**.
2. Pick what to do. Each pack does one of these, then it's used up:
   - **Take It** (the pink pill): you get the game's own **Heat Cycle** perk if you have a
     pussy and **Rut Cycle** perk if you have a cock (both if you're a herm). These are the
     same perks the behemoth crystal gives. You go into heat and/or rut right away.
   - **Give Name** (aboard your ship): a crew member with a pussy and/or a cock goes into heat
     and/or rut now, and on the same schedule after that. Bess-13 / Ben-14 (a robot) and Gianna
     (a grown AI) aren't offered it.
   - **Stop Mine** / **Stop Name** (the blue pill): ends that cycle, and any heat or rut it
     caused.
   - **More Crew** / **Prev Crew** page through a big crew. **Back** puts the pack away.

## The cycle

| Pace | Heat | Rut |
|---|---|---|
| **Behemoth** (default) | 3 days, every 20 days | 3 days, every 24 days |
| **Monthly** | 3 days, every 28 days | 3 days, every 28 days |
| **Weekly** | 2 days, every 7 days | 2 days, every 7 days |

- Steele's cycle is the game's own: the game counts the days, deepens a heat that comes while
  you're still in heat, and skips heat while every womb is full.
- Heat raises fertility and rut raises virility and cum, as in the base game. For crew, that
  means your chance of knocking them up goes up while they're in heat, and their chance of
  knocking you up goes up while they're in rut. The event log tells you when it starts and ends.
- A crew member who's pregnant or on birth control skips their heat until they can have one.
  Crew who leave the ship wait and pick up again when they're back.
- Losing your pussy or your cock ends that half of the cycle, as the perk's text says. Take
  another pill if you grow one back.

## Sterilex

In the base game, a dose of Sterilex makes the behemoth's Heat Cycle perk disappear for good the
next day. With **Sterilex pauses the cycle** on (the default), a cycle from this pill just waits
while Sterilex works, then carries on. Sterilex still ends a heat or rut you're in right now.

Your rut goes by the same rule as Breeder's Bliss: it starts whenever your seed can breed, and
only waits while it can't (Sterilex without Priapin, for example). Birth control for your womb,
like a Synthetic Womb set to birth control, doesn't hold back your rut. Since it's the game's own
Rut status, scenes that check for rut (like meeting Roxy on Uveto for the first time) see it the
same way they see Breeder's Bliss.
Turn the setting off for the game's own rule.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **HeatRutCycle**:

- **Pace**: Behemoth, Monthly or Weekly. Applies at everyone's next heat or rut.
- **Sterilex pause**: On or Off.
- **On the cycle** lists you and each crew member, and when the next heat or rut comes.

Settings are saved on this device. Switching the mod off stops the machines selling it and
pauses crew cycles. Steele's perks are the game's own, so they keep going as the game wrote them,
even if you remove the mod.

## For modders

- Flags: `TN_HRC_HEAT` / `TN_HRC_RUT` (1 = Steele's perk is the pill's), `TN_HRC_TAKEN` (packs
  taken), `TN_HRC_CREW` (`key:nextHeat:heatEnd:nextRut:rutEnd` in game minutes, `;` between crew).
- `window.tnHeatRut.inHeat(key)`, `.inRut(key)` and `.crewCycling(key)` take a `chars` key.
- Crew heat is the game's `Heat` status (`createHeatStatus`) and rut its `Rut` status, so any
  pregnancy check that reads `fertility()` or `cumQuality()` sees them.
