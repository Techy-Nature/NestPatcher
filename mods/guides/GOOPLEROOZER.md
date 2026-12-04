# Goopleroozer (Modv3.2)

`TN_Goopleroozer_v3.2.mod` + `TN_Goopleroozer_v3.2.js` stop the Goopleroozer (the ball of goo
Corellah Dova traps Feruze in) from just falling apart when you win the Corellah Dova fight. If
it's still standing when Corellah goes down, it rolls off into the Gyre on Dhaal with Feruze still
inside. You can meet it on the streets, beat it, and then free Feruze, recruit the goo as crew, or
both. It works on desktop and Android.

It updates the Feruze Crew mod to **v3.2** (`TN_FeruzeCrew_v3.2.js`), so Feruze knows what
happened to her and can be hired once she's out.

## Installing

1. Copy these three files into `mods/TITS-Mods/`:
   - `TN_Goopleroozer_v3.2.mod`
   - `TN_Goopleroozer_v3.2.js`
   - `TN_FeruzeCrew_v3.2.js`
2. Delete the old `TN_FeruzeCrew_v2.8.js` from `mods/TITS-Mods/`. Keep `TN_FeruzeCrew_v2.8.mod`,
   it didn't change.
3. Open `enabled.txt` and make the Feruze lines read like this, in this order:
   ```
   TN_FeruzeCrew_v2.8.mod
   TN_FeruzeCrew_v3.2.js
   TN_Goopleroozer_v3.2.mod
   TN_Goopleroozer_v3.2.js
   ```
4. Re-patch the game the way you usually do (NestPatcher on desktop, the Android patcher on a phone).
5. Load your save. **TN Mod Settings** now has a **Goopleroozer** entry. It's on by default.

## Making it escape (new playthrough, or a save before the fight)

1. Go through the Farrow quest on Dhaal as normal, up to the fight with Corellah Dova.
2. Partway through, Corellah wraps Feruze in the **Goopleroozer**. It shows up as its own enemy.
3. **Don't attack the Goopleroozer.** Hit Corellah instead, with damage or teases, until she's down.
   The goo only escapes if it's still standing when she falls. If you break it open first, Feruze
   is freed in the fight the way the game normally does it.
4. Win. The victory scene changes: the goo rolls down a maintenance chute with Feruze inside. If
   your cousin is there, they fire Feruze on the spot and walk out (if you and Feruze have a kid,
   your cousin sends the pod to your nursery on Tavros first). The rest of the scene and its
   choices are the game's own.

## Meeting it on the streets

1. Walk around the Gyre on Dhaal (the Mean Streets and the streets around them). The goo is one
   of the random street encounters there.
2. The first meeting comes up more often than the others, so it shouldn't take long. If you want
   it to keep showing up often, turn on **Meet it more often** in TN Mod Settings > Goopleroozer.
3. It fights you. It's weak to teases, likes to roll over you and knock you down, and while Feruze
   is inside, her fist sometimes swings out of it at you (she apologises). Losing gets you an
   engulfing scene and sends you on your way. You can fight it again next time you run into it.

## After you beat it

| Choice | What happens |
|---|---|
| **Free Feruze** | You pull Feruze out and the goo falls apart for good. Feruze then offers to join your crew for free (button **Hire Her**), or you can say **Not Now** and find her later at the Crash Landing bar, where she still joins for free. |
| **Recruit It** | The goo joins your crew. If Feruze is still inside, she comes too, stuck in it, until you free her. Needs a free crew slot. |
| **Leave It** | It oozes back down a drain. You'll run into it again. |

If you freed Feruze earlier (or it was empty to begin with), the first choice is **Break It Up**
instead, which just ends it.

## The goo on your ship

Find it under **Crew** on your ship. Its menu has:

- **Talk:** what it is, what it thinks of Corellah, and what it thinks of Feruze.
- **Play:** a sex scene (needs some lust). There are versions for taurs, nagas and goos, and one
  where Feruze, still inside, gets dragged into it.
- **Free Feruze:** still there after the goo joins your crew, for as long as she's inside it. The
  goo lets her go and stays on your crew. Feruze can then join you too (Hire Her) if you have room.
- **Send Away:** it goes back to the Gyre, friendly. When you meet it there again you can take it
  back aboard, free Feruze if she's still inside, or leave it.

## Old saves

If your save is already past the Corellah Dova fight, the goo fell apart before you installed this.
Open **TN Mod Settings > Goopleroozer** and press one of:

- **Old save: let it loose, with Feruze inside.** Only shows if Feruze isn't on your crew. The
  game treats it as if the goo caught up with her later. While she's inside, she's gone from the
  Crash Landing.
- **Old save: let it loose, empty.** Use this one if Feruze is already on your crew. You get the
  goo without her.

Then go walk the Gyre.

## Flags (for the save editor)

| Flag | Meaning |
|---|---|
| `TN_GOOP_STATE` | blank = never escaped, 1 = loose and hostile, 2 = gone, 3 = on your crew, 4 = back in the Gyre, friendly |
| `TN_GOOP_FERUZE` | 1 = Feruze is inside it |
| `TN_FERUZE_RESCUED` | 1 = you freed Feruze from it (she joins for free) |
| `TN_GOOP_OFTEN` | 1 = meet it more often |
| `TN_GOOP_WINS` / `TN_GOOP_LOSSES` | street fights won and lost |

## Removing the mod

Before you remove it, free Feruze if she's still inside the goo. Otherwise she stays hidden from
the Crash Landing until you put the mod back or clear `TN_GOOP_FERUZE` in the save editor. A goo on
your crew just disappears from the Crew list while the mod is gone, and comes back with it.
