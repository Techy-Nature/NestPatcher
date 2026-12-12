# Bianca’s Family (TN_BiancaFamily_v3.3.js)

Bianca can have Steele’s children once the two of you are lovers. Needs Bianca Extras
(`TN_BiancaExtras_v3.0.mod` and `TN_BiancaExtras_v3.2.js`). Checked against TiTS 0.9.169.

## Files

- Copy `TN_BiancaFamily_v3.3.js` into `nestmods`.
- Copy `enabled.txt` (it adds the line `TN_BiancaFamily_v3.3.js` under the Bianca Clinic lines).
- Nothing to delete.

## How it works

1. **Become her lover** the usual Bianca Extras way (Confess, at 100% familiarity and 20 nights
   on your ship). That sets the game’s own `BIANCA_LOVER` flag.
2. **Ask her: Children?** The button is in her bar booth menu (the first free slot from 9 to 13,
   usually 9) and in her apartment after dinner (slot 5). She talks about Dian and their three
   kids, remembers what you told her when she asked whether you wanted kids, and tells you she’ll
   raise any children at home herself.
   - **Yes, Let’s**: she stops taking her contraceptive.
   - **Not Yet**: nothing changes. Ask again any time.
3. **Trying.** She can get pregnant only from Steele’s own cock finishing inside her pussy:
   - your ship: Missionary, Doggystyle, Cowgirl, Int. Doggy
   - her apartment: Missionary, Foxxy-Style
   - Double Dick (ship or apartment), and the Anno/Kase threesomes when it’s your cock in her
   The chance is the same as Azra’s Family: 20% plus 15% per point of cum quality, up to 85%.
   Nothing happens if Steele is infertile or firing blanks (the game’s own cum quality is 0 then).
   15% chance of twins. Not possible for 30 days after a birth.
4. **Her news.** About two weeks in she knows (she’s a doctor), and tells you the next time you
   meet her: at the bar, in the wild (Spend Time) or at her apartment.
5. **Pregnant.** From a third of the way along, her belly shows at the start of those bedroom
   scenes. In the wild she keeps working, a little slower.
6. **Birth.** Off-screen at term (120 days unless you change it). A log line tells you, and she
   tells you all about it the next time you meet. The kits live with her in her apartment (#156,
   West Walkway, Residential Deck, Tavros). They count toward the game’s “sired” stats but are
   not put in the Tavros nursery, because Bianca raises them herself.
7. **Family** (replaces Children? once she’s agreed): how she’s doing, **The Kits** once you
   have some, and **Take a Break** / **Try Again** (she goes back on, or off, her contraceptive).

Also:
- Codex > Log > Roaming Encounters > Bianca gets a Family line (and a Children with her line).
- The Pregnancy list mod (`Pregnancy_v2.9.js`) lists her pregnancy, with pause, advance and birth.

## Settings

Options > TN Mod Settings (Android Mods) > **Bianca’s Family**:
- Status for the loaded save.
- **Pregnancy length**: 60, 90, 120, 180 or 270 days (this device; applies to the next pregnancy).
- **Testing** (changes your save): Skip Talk: She Agrees, Make Her Pregnant, Skip 14 Days,
  Give Birth Now.
- Switch it off: no new pregnancies and no Children?/Family buttons. A pregnancy under way isn’t
  checked while it’s off; if its due date passed meanwhile, she gives birth right after you switch
  it back on.

## Saves

Everything is saved in flags starting `TN_BF_`. Removing the mod leaves them in the save, harmless.
The game gives each loaded character its own copy of its functions, so the mod wraps the live
Bianca and checks again every second (the same fix as PRs 165 to 168).
