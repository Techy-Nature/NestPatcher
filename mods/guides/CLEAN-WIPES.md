# CleanWipes

A J'ejune Pharmaceutical pack of five cleaning wipes that takes the mess off Steele when there's no
shower handy. File: `TN_CleanWipes_v3.1.js` (no `.mod`).

## Getting them

Every J'ejune vending machine sells **FreshStart wipes** (inventory name **Wipes**) for
150 credits a pack. Each pack holds five wipes.

- Tavros merchant deck, between the lifts and the red light district
- Flahne's office, Esbeth, Mhen'ga
- the bar on Myrellion
- Ellie's shop, New Texas
- Uveto

## Using them

1. Open your inventory and use **Wipes** (outside a fight).
2. One wipe takes off every one of these you have, the same way the game's shower does:

| Status | What it is |
|---|---|
| **Cum Soaked** | covered in cum |
| **Pussy Drenched** | covered in girlcum |
| **Milk Bathed** | covered in breastmilk |
| **Sweaty** | covered in sweat |
| **Roehm Slimed** | slug slime from a roehm hug |
| **Mare Musk** | smelling like a horny mare (you can turn this one off) |

3. The text tells you what came off and how many wipes are left in the pack. The pack stays in
   your inventory until its fifth wipe is used.

- Nothing to wipe off? It says so and you keep the wipe.
- Wiping down takes 5 minutes.
- It leaves alone what you put on on purpose: massage oils, perfume, pheromones, Liferoot pollen,
  candy stripes, body paint and lipstick. Cum inside you stays inside you.
- The game has no plain "dirty" status. Sweaty is the closest, and the wipes take it off.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **CleanWipes**:

- **Mare Musk**: On (the default) wipes the Mare Musk scent off too. Off leaves it on you; a
  shower still washes it off.
- **Your wipes** shows how many packs you carry and how many wipes are left in the open one.

Settings are saved on this device. Switching the mod off stops the machines selling them, and the
wipes do nothing until it's back on.

## For modders

- Flags: `TN_WIPES_LEFT` (wipes left in the open pack; missing = none open), `TN_WIPES_USED`
  (every wipe used).
- `window.tnCleanWipes.messOn(creature)` lists the statuses a wipe would take off right now.
