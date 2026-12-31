# Insanity & Plurapack

Steele's journey is rough, and until now none of it stuck. This mod adds an insanity meter
(0 to 100) that rises with the worst things that happen to Steele and falls with rest, real
food, care and therapy. High insanity brings PTSD, then depression and the Dark PTSD Brain,
then OSDD-1b and finally DID, with headmates Steele can get to know through **Plurapack** in the
Codex. Leave it to climb too far, too often, and it ends the run.

Files, in this order at the end of `enabled.txt`:

- `TN_InsanityNames_v3.4.js` (the headmate name list; swap this one file for a new list)
- `TN_InsanityText_v3.4.js` (every line of scene text)
- `TN_Insanity_v3.4.mod`
- `TN_Insanity_v3.4.js`

It needs the PR 240 libraries (`TN_Events`, `TN_Mind`, `TN_MenuKit`) and the mod menu. Plurapack
lives in **Codex > Extras**, which comes from Dane Crew's Codex hook.

## What raises it

| What happens | Insanity |
| --- | --- |
| Losing a fight | +2 (settings: +1, +2 or +3) |
| Losing the Phoenix (Saendra's fight) and getting knocked out | +5 |
| Getting pregnant from a fight you lost | +1.5 |
| Finding the crew in the ZilTraps on Penny's Oxonium job | +1.5 |
| Freeing the smuggler, who runs right back in | +0.5 |
| Azra's captors pumping you full of venom (end of her Myrellion quests) | +1.5 |
| Tarkus being destroyed | +3 |
| The nuke going off on Myrellion | +3 |
| The gabilani vacationers on Tarkus making Steele their LG-BT's hood ornament (after losing to them) | +5, every time |

The one-time events count once per save. The hood ornament counts every time it happens, on top of
the points for losing the fight. Anything that already happened before you installed
the mod is left out.

## What lowers it

- **Mitch's Coping sessions**, Canadia Station (see below).
- **Real food:** eating a food item while Steele isn't *Well Fed* takes off 4 and makes them
  Well Fed for a day. Eating again 12 hours or more after the last meal that counted takes off 1.
  A snack inside those 12 hours does nothing and doesn't restart the clock.
- **Sex, aftercare and a long sleep:** sleeping within four hours of an orgasm (that wasn't from
  a fight you lost) takes off 2, once a day. A month of that is about 60.
- **Maternity leave:** two weeks or more of Briget's maternity wait at the nursery halves it.

## Mitch's therapy

Talk to Mitch on Canadia Station and press **Coping**. One session a day, one hour each.

1. **Vent** (first): Steele talks, Mitch listens and takes notes. Unlocks the rest.
2. **Breathing**: 5-5-7 breathing and box breathing.
3. **Grounding**: 5-4-3-2-1 and meditation.
4. **Visualize**: building a happy place to go back to.
5. **CBT**: catching the Dark PTSD Brain's lines and checking them for evidence.
6. **DBT** (last): only once all four are learned and insanity is still 50 or more.
7. **Check In** and **Plural Talk** (once Steele knows about their headmates) for later visits.

A first session of each takes off 4 to 8. Repeats take off 2. Learned skills matter: they cut
sleep paralysis short, ground Steele in flashbacks, and let Coping Managers do their job.

## The stages

- **50, PTSD:** flashbacks, now and then, to the fights Steele lost and the scenes that raised
  insanity.
- **70, depression and the Dark PTSD Brain:** every step takes 4 to 5 minutes longer, getting
  out of bed is hard, and 1 wake-up in 6 is sleep paralysis. Without Mitch's skills it's an extra
  hour of panic. With them, Steele breathes and visualizes in 10-minute rounds and is up within
  30 minutes, shaking at first. The Dark PTSD Brain talks to Steele in grey, and it knows their
  personality. Steele sometimes answers out loud, and people (and crewmates) notice.
- **85, OSDD-1b:** memories get walled off.
- **88:** a headmate forms. Steele gets a five-hour splitting headache that makes every step
  slow. Sleeping it off at the nursery is a good idea.
- **95, DID:** sleeping on the ship can cost 1 to 5 days, and Steele may wake on another
  planet. The crew says Steele went by another name. Sleeping at the nursery never does this, and
  Tavros or Dhaal make it less likely the ship goes anywhere. The first time this happens Steele
  finds out about their headmates, and Plurapack opens.

Each time insanity climbs back past 88 after dropping below 85, another headmate forms. Steele can
have ten. **The eleventh time is a bad end.**

## Headmates and Plurapack

The first headmate is the opposite sex of Steele (random for herms and the sexless). Steele only
meets them after they've already fronted, so whether they have a name is chance: half do, the
other half ask Steele to pick one. From the second on, Steele knows what to look for and can call
them out: **Their Name** gets the name they already have, or Steele picks one with them. (The
**Headmate names** setting can switch to: the first arrives named, Steele names every later one.)
Names come from Neston's lists in `TN_InsanityNames_v3.4.js`.

Each headmate has one role:

| Role | Logo | Default colour |
| --- | --- | --- |
| Protector | shield | copper |
| Distractor/Coping Manager | + | pale green |
| Happiness-Holder | happy face | orange |
| Fear-Holder | 💨 | lavender |
| Anger-Holder | anger sign | red |
| Void-Holder | dark hole | bluish grey |
| Depression-Holder | tear drop | blue |
| Sexuanaut | heart | bright pink |
| Avenger | hammer | teal |
| Dissonaut | dashed ring | ice blue |

Voices show as `|=` *italics with* **bold** `=|` in the headmate's colour. The Dark PTSD Brain is
always grey or black.

**Plurapack** (Codex > Extras) lists everyone with their logo. Buttons:

- **Anyone?** asks if anyone is there.
- Each headmate: **Name?**, **Role?**, **Fun?**, **Triggers?** Their sleep front trigger is always
  there; Steele learns three co-con triggers (a food, a piece of clothing, and a place or person).
- **Front Req.** picks where the ship goes the next time someone else fronts.
- **Directions** picks melee or ranged, per planet, for a Protector fronting in a fight.

## Fronting in fights

Once Steele has a Protector, a fight can trigger them. Below 85 Steele watches it happen; the
Protector follows Plurapack's directions for that planet, and the other attack buttons are locked
(Run never is). A Coping Manager halves the chance if Steele has learned breathing or grounding,
and makes it likelier if they haven't. After the fight, **Take Back** control or let the Protector
**Get Safe** (to the ship bedroom, or the nursery bedroom on Tavros).

## The bad end

The eleventh headmate tips Steele over. Their crew (or Briget) takes them to a mental health
centre. The medication can't be mailed across the galaxy, so Steele stays home; the crew moves
on, lovers stay. Steele's cousin takes over Steele Tech, then Uncle Max, and the news reports a
mining accident: 300 dead, 50 hurt. Steele takes an anti-anxiety pill (and box-breathes, if Mitch
taught them), and finally moves back to Terra as the nursery becomes an office.

## Settings

Options > **TN Mod Settings > Insanity & Plurapack**:

- **Stat panel row** (on by default): an **INS** bar and number beside **TAINT** on the left
  panel, paired like PHY | INT (in the full-width panel it gets its own INSANITY row under TAINT).
  Tap it to see the number out of 100. Off puts Taint back the way it was.
- **Status icon** shows the meter as a status with its number.
- **Lost fight**: +1, +2 or +3.
- **Dark PTSD Brain**, **Flashbacks**: Normal, Rare or Off.
- **Lost time**: Normal or Rare.
- **Depression slows steps**.
- **Headmate names**: First by chance, call out the rest (default), or First comes named, you name
  the rest.
- **Dark PTSD Brain colour**: grey, dark grey or black.
- **Headmate colours** for each headmate in this save.
- Testing buttons (+10, -10, Set 0, Form Headmate, Paralysis Next Wake, Lost Time Next Sleep,
  Reset All). These change the save.

Turning the mod off stops everything rising, falling or happening. The save keeps its numbers.
**Reset All** before removing the mod clears the status and its save data.
