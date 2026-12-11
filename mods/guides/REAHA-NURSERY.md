# Reaha's Nursery Job

In the game, a cured Reaha who leaves the crew can move to your nursery on Tavros Station. The
Nursery Computer lists her as "Milk-giver", but in the cafeteria she only cooks. The computer also
lists Yammi as "Head Chef", yet Yammi never actually comes. This mod gives Reaha the milk job and
lets Yammi take over the kitchen and live with her.

Files: `TN_ReahaNursery_v3.3.mod` + `TN_ReahaNursery_v3.3.js`. Both go in your mods folder and in
`enabled.txt` (at the end). Then build again.

Everything at the nursery is caregiving only: pumped milk, bottles and cooking.

## Reaha

1. Cure Reaha's addiction and visit your nursery on Tavros once.
2. Her crew menu > **Nursery Job**. She asks whether she'd still see you.
3. **Send Her** and she leaves the crew to run the nursery's milk bank. **Not Yet** keeps her
   aboard.

Where to find her:

| When | Where | Her menu |
|---|---|---|
| 9 AM to 5 PM, once a child lives at the nursery | Nursery Cafeteria, at the milk bank | Her Work, Help Feed, Roommate, Rejoin Crew |
| Other times | Nursery Foyer | Rejoin Crew, Her Work, Her Place |

- **Help Feed**: you and Reaha give bottles to two of your babies. Needs a child under two years
  old at the nursery.
- **Roommate** and **Her Place** show while Yammi lives there too. Her Place is the quarters they
  share. If Yammi is off shift, she feeds you dinner (a little energy back).
- **Rejoin Crew** brings her back aboard.

## Yammi

1. Visit your nursery on Tavros once.
2. Her crew menu > **Nursery Cook**. **Send Her** and she leaves the crew (her pexiga goes with
   her, as when the game evicts her) and moves in with Reaha.

From 7 AM to 7 PM she runs the Nursery Cafeteria kitchen: **Her Kitchen**, **Grab a Bite** (a
little energy back, once a day), **Roommate**, **Rejoin Crew**. At night the kitchen is closed.

While she lives at the nursery:
- She isn't at Iced Teats on New Texas.
- Her Codex entry says "(At Tavros Station)".
- The Nursery Computer's staff list shows her as Head Chef (the game's own entry).
- The cafeteria no longer says she's in the kitchen when she's really on New Texas.

## Turning it off

Android: Mod Menu > Reaha's Nursery Job switch. With it off (or the files removed), the game's own
scenes come back: Reaha stays at the nursery and cooks again, and Yammi shows at Iced Teats, where
you can ask her back aboard.

## Flags in your save

- `TN_YAMMI_NURSERY`: 1 while Yammi lives at the nursery.
- `TN_YAMMI_NURSERY_BITE`: the last day Yammi fed you.
- `TN_REAHA_NURSERY_SINCE`: the day Reaha started at the milk bank.

Reaha uses the game's own nursery state (`REAHA_IS_CREW` = 4), so no extra flag is needed for her.
