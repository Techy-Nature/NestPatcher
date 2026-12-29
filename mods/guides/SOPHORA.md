# Sophora's Voice (Modv3.4)

Sophora's story, built from William's plans for her (his forum post and his two Sophora docs):
Vanika is afraid of her, a doctor builds a portable voice restorer, and you beat Sophora in the
Jumpers' own quarters and give her voice back. Then she tells her story, can join your crew, and
Crew Party can take her into fights as an Assassin or Mercenary with her moves against Steele.

Files: `TN_Sophora_v3.5.mod` + `TN_Sophora_v3.5.js` (both lines in `enabled.txt`), plus
`TN_CrewParty_v3.3.js` (same name) for her party moves. Checked headless on TiTS 0.9.169 only.

## What it needs

- The Shock Hopper (Vanika) beaten and the Ops Deck open on Zheng Shi.
- At least one fight with Sophora.
- Sophora not killed. The game's **Kill Her** marks her killed for every Steele, but only a Hard
  Steele does it; anyone else can't, and she walks away. The mod works out which from Steele's
  personality the first time it sees that flag. If it guessed wrong, change it on the settings page.
- Choosing **She's Crazy** after beating her doesn't block anything: she stops hunting you, but
  you can still go looking for her.

## The quest

1. **Jumper HQ:** a new button at Command Access on the Ops Deck (the room with the Jumper flag).
   Talk to **Vanika**. She goes quiet, won't talk about Sophora, and plainly has no hold on her.
2. **A doctor:** ask one of three about Sophora's voice with their **Sophora** button:
   - **Dr. Byron McAllister**, Xenogen lab on Myrellion: 5,000 credits.
   - **Dr. Bianca Ketria**, wherever you find Bianca (clinic or out in the wilds): 2,500 credits.
   - **Dr. Charles Rewell**, Ketria Clinic on Tavros: 5,000 credits.
   **Build It** pays, and the restorer is ready two days later. Go back for it (**Restorer**).
3. **Call Her Out:** back at Jumper HQ, in front of Vanika and her Jumpers. Win the fight and you
   use the restorer on the spot: her voice comes back. Lose and Vanika stops it ("Not in my
   house!"); try again any time. From then on Vanika is paranoid for good, and Sophora stops
   hunting you.
4. **One-on-one:** half a day after the showdown, Sophora is back at Jumper HQ (a night's sleep also
   brings her codex message, but you don't need it). Until then her button there is greyed out. **Talk**
   covers Herself, Zheng Shi, Why Me, The Emails, The Fleet, The Five Gangs, Vanika Now and Her
   Body. **Join Me** opens once you've heard about the fleet. With Zheng Shi Rematch, **Vanika Now**
   follows what you did with Vanika after her fight (collared, let go or freed); see
   `ZHENG-REMATCH.md` section 5.

## Quest Helper

With Quest Helper on, Sophora has her own block on **Codex > Log > Companions** once you've
fought her: each step above with a hint, then the optional cure. She's on **Next Steps** and in
**Search** too. **Hints: Exact** adds the doctors and prices, the hours left on the restorer and
until she'll meet you, and which cures are done.

About save flags: the game writes `SOPHORA_MET` when she first attacks you, `SOPHORA_VICTORY` when
you beat her and `SOPHORA_DEFEAT` when she beats you. Only the ones that happened are in your save,
so a missing one is normal. The mod's own `TN_SOPH_SAMPLE` only shows up once a Bubble Buddy is
filled.

## On your crew

Her crew menu: **Talk**, **Spar** (once a day), **Ride Her**, **Take Me** (after the cum cure),
**Appearance**, **Send Away** (she waits at Jumper HQ; **Come Aboard** brings her back).

## The cure (optional)

Talk > **Her Body** tells you why she can only get aroused in a fight and why her cum is addictive.
To fix either or both:

1. Have a **Bubble Buddy**.
2. Beat a bored Jumper in Zheng Shi's mines (or the foundry). They jump you there at random
   while you walk around; the game never puts them on the Ops Deck. **Bubble Her** sits next to
   **Blow Her** on the victory menu: it uses one Bubble Buddy and keeps her load.
   Or, if **L.D.C.** wears your collar (Zheng Shi Rematch), **Bubble L.D.C.** in his pets' menu
   (Foundry or ship) fills the Bubble Buddy from him, no fight needed. It shows only while she
   still needs a sample, and greyed out until you carry a Bubble Buddy.
3. With Sophora on your crew, take the sample to the same doctor who built the restorer
   (**Soph's Cure**): **Both**, **Arousal** or **Her Cum**, 3,000 credits each.

Before the cum cure she keeps her load off you ("Not you. Never you."). After it, **Take Me**
opens. After the arousal cure, she doesn't need a fight first.

### Bored Jumpers without the fight (optional)

Settings > **Bored Jumpers don't fight** (off to start, saved with your game). When a bored Jumper
jumps you in the mines, she offers to skip the fight instead:

- **Have Fun** goes straight to the game's own victory menu (every win scene, plus Bubble Her
  and Double Dick when those mods are on), as if you'd beaten her with lust.
- **Fight Her** starts the game's normal fight.
- **Leave** walks off.

The slave-suit and pregnant Jumper encounters stay as the game wrote them. After Zheng Shi
Rematch's truce (you freed the pets), Jumpers leave you alone; with this setting on, the friendly
ones still come by, so their win scenes and Bubble Her stay reachable.

## Crew Party

Sophora joins Crew Party as an **Assassin** (her moves from the Steele fight, by level, no picks)
plus **Mercenary** for her level-up picks, at Steele's level when she first comes along.

## Also added from the docs

- **Running from her:** Run in a fight with Sophora now plays the docs' scenes. She can catch you
  (damage, and a cuff scene if it drops you), or you get away with one of six escapes (Zheng Shi,
  Mhen'ga, Tarkus, Myrellion's surface and deep caves, Dhaal). The harder she's hurt, tripped or
  blinded, the better your odds.
- **The third email:** the game sends it with no text; it now has the docs' text.

## Settings

Options > **Android Mods** / **TN Mod Settings** > **Sophora's Voice**: switch, where you are in the
quest, (once Kill Her was chosen) **She walked away**, and **Bored Jumpers don't fight** (above).

## Removing the mod

Send Sophora away first. Without the mod she goes back to the game's own state.
