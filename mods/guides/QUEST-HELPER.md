# Quest Helper

Codex > Log gets three new pages: **Companions**, **Next Steps** and **Search**. Files:
`TN_QuestHelper_v3.2.mod` + `TN_QuestHelper_v3.2.js`.

## Companions

One block per crew companion you've met: whether they're on your crew, the game's own quest
entries that belong to them (for example Kiro's distress call or Azra's expeditions), and the
**next step** of their questline with a hint. The same blocks also appear at the bottom of the
quest log ("All", or the location where you meet them) and in its **Jump to** list.

Companions without a multi-step questline only show whether you've met or recruited them.

## Next Steps

One list of everything open: the main mission and side quests the game has "in progress", and
each companion's next step. Use it when you don't know where to go next.

## Search

Type at least two letters. Searches the Codex entries you've unlocked (click one to open it),
the quest log (only quests you've started) and the companion hints. The game's keyboard shortcuts
are off while the search box has focus.

## Hint detail

Button **Hints: Vague / Exact** on these pages, or Options > **Android Mods** / **TN Mod
Settings** > **Quest Helper**.

- **Vague** (default): where to go and roughly what to do, light on spoilers.
- **Exact**: adds the real requirements (flags, affection thresholds, timers, costs), the full
  step list of each companion, and companions you haven't met yet.

Saved in your save file (flag `TN_QH_EXACT`). The mod menu page also shows the Next Steps list.

## Coverage

Step-by-step hints: **Kiro** (her whole questline, from the distress call to the rescue and the
optional threesomes; exact mode shows her current trust and your level), **Reaha**, **Paige**,
**Kase**, **Syri**, **Azra**, **Penny**, **Amber**, **Anno** and **Shekka**. **Ula** too: she
doesn't join your crew, but her questline is Korg'ii Hold's war on Uveto, from finding her freezing
in a cave to the siege and, if you pick the middle road for the prisoners, winning over Eitan
(exact mode shows how long she'll wait in her cave, your korgonne data %, the battle influence and
which of Eitan's requests is next). **Sophora** too, from Sophora's Voice (`TN_Sophora_v3.5.js`): her
whole voice quest and the optional cure, once you've fought her. Every other crew
member (Celise, Ardia, Bess, Sera, Pexiga, Yammi, Zero Plus, ...) shows met/crew status and where
to find them; their steps follow in later versions. Other mods can add their
own companions with `window.tnQuestHelper.addCompanion(entry)` (same shape as the built-in data).

## Turning it off

Android: switch **Quest Helper** off. Desktop: put `#` in front of both `TN_QuestHelper_v3.2`
lines in `enabled.txt` and patch again. The mod only reads the game's state and stores one flag,
so saves are unaffected either way.
