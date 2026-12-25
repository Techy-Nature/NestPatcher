# TITSI scene shorthand

A quick way to write TiTS scenes without spelling out the code. You write the scene in plain prose with a few short tags, and Claude turns it into mod code that branches the way the game does: body type, genitals, personality, class, pronouns, size and fit, partners, and random variety.

The living copy of this sheet is the Claude Doc "TITSI scene shorthand cheat sheet". This file is the copy that ships with the mods.

## How to use it

1. **Start with a header.** One line each, all optional:
   - `#scene Anno hug` names the scene (it becomes the function and button name).
   - `#who HS` says who is on screen (bust, name and author line). `HS` is Hand So; any other name works too.
   - `#vary body gen pers` asks Claude to add those branches on its own wherever the text would change, even where you didn't tag them. Options: `body`, `gen`, `pers`, `class`, `preg`, `beak`, `huskar`, `all`.
   - `#gate cock` (or `pussy`, `any`, `taur ok`, `no goo`) says who may see the scene.
2. **Write the scene as prose.** Each paragraph is a paragraph in game.
3. **Write speech as `Name: words`.** `PC: words` is Steele. Claude adds the curly quotes, italics and varied "says" lines.
4. **Drop a `{tag}` wherever the text depends on Steele or the partner.** Word tags like `{cock}` become the game's own words. Branch tags like `{b: ... | ... | ...}` pick one option.
5. **Split options with `|`, in the order the tables show.** Leave an option empty to say nothing in that case: `{g: Your {cock} twitches. | | | }`.
6. **Not sure which tag?** Write `{? what you mean}`, like `{? something about her tail if she has one}`, and Claude picks the right code.
7. **Notes to Claude go after `//`.** They never show in game.
8. **Send it.** Claude expands it to the game's parser tags inside the text wherever the game can do it, and to a line of JavaScript only where it can't (class, three-way pronoun words, cock fit, Hand So's voices).

Two rules keep it clean:

- Curly braces `{ }` are shorthand. The game never uses them, so they can't clash.
- Square brackets pass straight through. If you already know a game tag, `[pc.cockHead]` works as is.

## Core tags: Steele's words, names and pronouns

Any of the game's own `pc` words works in braces. A capital first letter capitalizes the word for the start of a sentence: `{Cock}` gives "Cock", `{cock}` gives "cock".

| You write | Becomes | Notes |
|---|---|---|
| `{cock}` `{cocks}` `{pussy}` `{clit}` `{balls}` | `[pc.cock]` etc. | Game picks the right word for Steele's parts |
| `{ass}` `{asshole}` `{butt}` `{hips}` `{thighs}` | `[pc.ass]` etc. | |
| `{chest}` `{breasts}` `{nipples}` `{belly}` | `[pc.chest]` etc. | `{chest}` works on flat chests too |
| `{lips}` `{tongue}` `{face}` `{hair}` `{ears}` | `[pc.lips]` etc. | Real Beaks already turns `{lips}` into beak text |
| `{legs}` `{feet}` `{crotch}` `{skin}` | `[pc.legs]` etc. | |
| `{fur}` | `[pc.skinFurScales]` | skin, fur, scales or feathers |
| `{hole}` | `[pc.vagOrAss]` | pussy if Steele has one, else ass |
| `{head}` | `[pc.cockHead]` | |
| `{knot}` `{cum}` `{cumcolor}` `{girlcum}` `{milk}` | `[pc.knot]` `[pc.cum]` `[pc.cumColor]` `[pc.girlCum]` `[pc.milk]` | |
| `{each cock}` | `[pc.eachCock]` | "each of your cocks" or "your cock" |
| `{biggest}` | `[pc.cockBiggest]` | |
| `{strap}` | `[pc.cockOrStrapon]` | cock, or a hardlight strap-on if none |
| `{leg/s}` | `[pc.legOrLegs]` | "leg" for naga and goo, "legs" otherwise |
| `{undies}` | `[pc.lowerGarments]` | |
| `{race}` | `[pc.raceShort]` | |
| `{name}` | `[pc.name]` | Steele's first name |
| `{anno.cock}`, `{anno.name}`, `{syri.hair}` | `[anno.cock]` etc. | Any partner the game has an object for |

**Pronouns and titles.** These follow Steele Pronouns: he for masculine Steele, she for feminine, they in between, with the verbs fixed for "they".

| You write | Becomes | Gives |
|---|---|---|
| `{he}` `{him}` `{his}` `{hers}` | `[pc.heShe]` `[pc.himHer]` `[pc.hisHer]` `[pc.hisHers]` | he/she/they and so on |
| `{boy}` `{guy}` `{man}` | `[pc.boyGirl]` `[pc.guyGirl]` `[pc.manWoman]` | |
| `{mr}` `{mister}` `{sir}` `{master}` `{daddy}` | `[pc.Mr]` `[pc.mister]` `[pc.sir]` `[pc.master]` `[pc.daddy]` | Mx., mir, moddy for "they" Steele |
| `{mf: masc \| fem}` | `[pc.mf\|masc\|fem]` | two-way word of your own |
| `{mf: masc \| fem \| they}` | `byPron("masc", "fem", "they")` | three-way word of your own (JS helper below) |

## Branch tags: body, genitals, personality, class, race, pregnancy

Each branch tag lists its options in a fixed order. In `{b: ...}`, a body you leave out uses the biped text. In a yes-or-no tag, leave the second option out to say nothing when it's no.

| You write | Becomes | Order |
|---|---|---|
| `{b: biped \| taur \| naga \| goo}` | `[pc.isTaur\|taur\|[pc.isNaga\|naga\|[pc.isGoo\|goo\|biped]]]` | goo and naga fall back to biped if left out |
| `{taur: yes \| no}` `{naga: ...}` `{goo: ...}` `{drider: ...}` | `[pc.isTaur\|yes\|no]` etc. | one body only |
| `{g: cock \| pussy \| both \| neither}` | `[pc.cockVagBothNeither\|cock\|pussy\|both\|neither]` | |
| `{c: has cock \| no cock}` | `[pc.hasCock\|...\|...]` | |
| `{v: has pussy \| no pussy}` | `[pc.hasVagina\|...\|...]` | |
| `{cocks: two or more \| one}` `{balls: ...}` `{knotted: ...}` `{herm: ...}` | `[pc.hasCocks\|...]` `[pc.hasBalls\|...]` `[pc.hasKnot\|...]` `[pc.isHerm\|...]` | |
| `{p: kind \| mischievous \| hard}` | `[pc.isNice\|kind\|[pc.isMischievous\|mischievous\|hard]]` | Steele's personality |
| `{cl: smuggler \| merc \| tech \| psionic}` | `byClass({smuggler: "...", merc: "...", tech: "...", psionic: "..."})` | JS helper below |
| `{cl tech: line}` | `byClass({tech: "line"})` | one class only, nothing for the rest |
| `{beak: has beak \| no beak}` `{muzzle: ...}` `{wings: ...}` `{tail: ...}` `{horns: ...}` | `[pc.hasBeak\|...]` `[pc.hasMuzzle\|...]` `[pc.hasWings\|...]` `[pc.hasTail\|...]` `[pc.hasHorns\|...]` | |
| `{preg: pregnant \| not}` | `[pc.isPregnant\|...\|...]` | |
| `{showing: belly shows \| doesn't}` | `showing("...", "...")` | pregnant with belly 10 or more, the game's own test; JS helper |
| `{nude: ...}` `{lact: ...}` `{bimbo: ...}` `{bro: ...}` `{treated: ...}` `{robot: ...}` | `[pc.isNude\|...]` `[pc.isLactating\|...]` `[pc.isBimbo\|...]` `[pc.isBro\|...]` `[pc.isTreated\|...]` `[pc.isRobot\|...]` | |

Branches nest, so `{b: {g: ... | ... | ... | ...} | taur text | naga text}` works.

## Variety tags: random lines, size and fit, partners, places and flags

**Random variety.** These change every time the scene plays.

| You write | Becomes | Notes |
|---|---|---|
| `{~ moans \| gasps \| whimpers}` | `[rand\|moans\|gasps\|whimpers]` | |
| `{~ moans}` | `[rand\|moans\|groans\|whimpers\|gasps]` | one word alone: Claude adds fitting synonyms |
| `{~3 1: common \| rare}` | `[rand\|common\|common\|common\|rare]` | weights: Claude repeats each option that many times |

**Size and fit.** Numbers are inches, or the game's cup letters.

| You write | Becomes | Order |
|---|---|---|
| `{len 8 14: under 8 \| 8 to 14 \| 14 up \| no cock}` | `[pc.cockRange 0 8 14\|...\|...\|...\|...]` | biggest cock; hardlight counts as 9 |
| `{cup A C DD: A-B \| C-D \| DD up \| flat}` | `[pc.cupRange A C DD\|...\|...\|...\|...]` | |
| `{tall 74: 74 in. or more \| shorter}` | `[pc.isHeight 74\|...\|...]` | |
| `{height 60 72: under 5' \| 5' to 6' \| 6' up}` | `[pc.heightRange 0 60 72\|...\|...\|...]` | |
| `{bellysize 10 20: small \| round \| huge}` | `[pc.bellyRange 0 10 20\|...\|...\|...]` | |
| `{fits anno: fits \| too big \| no cock}` | `fits(anno.vaginalCapacity(), ...)` | uses the game's cockThatFits; JS helper |
| `{fits anno.ass: ...}` | `fits(anno.analCapacity(), ...)` | |

**Partner state.** Any yes-or-no method the game has on a partner works with this pattern: `{npc.method: yes | no}` becomes `[npc.method|yes|no]`.

| You write | Becomes |
|---|---|
| `{anno.huskar: huskar \| ausar}` | `[anno.isHuskar\|huskar\|ausar]` |
| `{anno.preg: pregnant \| not}` | `[anno.isPregnant\|pregnant\|not]` |
| `{anno.crew: on crew \| not}` | `[anno.isCrew\|on crew\|not]` |
| `{syri.cock: has one \| none}` | `[syri.hasCock\|has one\|none]` |

**Places, time, crew and flags.**

| You write | Becomes |
|---|---|
| `{night: day \| night}` | `[dayNight\|day\|night]` (night is 7 PM to 6 AM) |
| `{ship: aboard \| elsewhere}` | `[inShip\|aboard\|elsewhere]` |
| `{public: crowd \| private}` | `[inPublic\|crowd\|private]` |
| `{planet uveto: here \| elsewhere}` | `[inPlanet uveto\|here\|elsewhere]` |
| `{crew anno kaede: Anno \| Kaede \| nobody}` | `[randCrew anno kaede\|Anno\|Kaede\|nobody]` |
| `{crew 3: 3 or more \| fewer}` | `[crewRange 3\|3 or more\|fewer]` |
| `{silly: silly \| normal}` | `[silly\|silly\|normal]` |
| `{f NAME: set \| not set}` | `[flags.NAME\|set\|not set]` |
| `{f NAME 1 2: 1 \| 2 up \| else}` | `[flags.NAME 1 2\|1\|2 up\|else]` |

## Many voices: Hand So and other plural speakers

Hand So speaks with many voices at once. These speech lines say how her voices are moving. They work for any plural speaker: use their name or short name in place of `HS`.

| You write | Means | Becomes |
|---|---|---|
| `HS: words` | all her voices together, in step | `q("words")` with a calm said-line |
| `HS~: words` | voices out of step, sliding apart | `q("words")` plus a random "her voices fall out of step" line |
| `HS!: words` | every voice at once, loud | `<b>` + `q("words")` + `</b>` with a chorus line |
| `HS(one): words` or `HS1: words` | one voice alone, the rest quiet | `q("words")` with a "single voice" line |
| `HS(name): words` | a named sub-voice, like `HS(small)` | `q("words")` tagged with that voice |
| `HS>>: a + b + c` | overlapping fragments | `q("a")`, `q("b")`, `q("c")` run together with an "all at once" line |
| `HS...: words` | voices finding each other again | `q("words")` with a "her voices come back into step" line |

Hand So's own state:

| You write | Becomes | Order |
|---|---|---|
| `{hs.body: none \| own \| bought}` | `[flags.TN_HANDSO_BODY 1 2\|own\|bought\|none]` | none = screen only, own = her soft body, bought = Dane Crew body |
| `{hs.has body: has a body \| screen only}` | `[flags.TN_HANDSO_BODY\|has a body\|screen only]` | |
| `{hs.pilot: flies the Sonata \| doesn't}` | `[flags.TN_HANDSO_PILOT\|flies the Sonata\|doesn't]` | |

Steele's own headmates (Insanity mod): `HM(name): words` or `HM(protector): words` becomes the Insanity mod's coloured headmate line for that name or role.

## Helpers Claude adds once per mod file

```js
function q(t) { return "<i>“" + t + "”</i>"; }
function byClass(o) {
    var k = ["smuggler", "merc", "tech", "psionic"][pc.characterClass];
    return (o && o[k] !== undefined) ? o[k] : "";
}
function byPron(m, f, n) {
    var p = (window.tnSteelePronouns && window.tnSteelePronouns.pick) ? window.tnSteelePronouns.pick() : null;
    if (p === "n") return n;
    if (p === "f") return f;
    if (p === "m") return m;
    return pc.mf(m, f);
}
function showing(yes, no) {
    return (pc.isPregnant() && pc.bellyRating() >= 10) ? yes : no;
}
function fits(cap, yes, no, none) {
    if (!pc.hasCock()) return none || "";
    return pc.cockThatFits(cap) >= 0 ? yes : no;
}
```

## Examples

Both examples were run through the game's own text parser (0.9.169, headless, with Nest's save), with and without Hand So's body and as two classes.

### Example 1: a hug with Anno

You write:

```
#scene Anno hug
#vary body
PC: {p: Hey, you. | Miss me? | Get over here.}
Anno pulls you into a hug, {b: her arms tight around your shoulders | pressing her cheek to your flank | while your coils loop around her ankles}.
Anno: {anno.huskar: You're so warm. | Mmm, you smell nice.} {~ Missed you, [pc.name]. | Don't let go yet. | Stay a minute.}
{g: Your {cock} stirs against her hip. | Heat pools between your thighs. | Your {cock} stiffens as your {pussy} grows slick. | }
```

It becomes:

```js
output("\n\nYou [rand|smile|grin] at her. " + q("[pc.isNice|Hey, you.|[pc.isMischievous|Miss me?|Get over here.]]"));
output("\n\nAnno pulls you into a hug, [pc.isTaur|pressing her cheek to your flank|[pc.isNaga|while your coils loop around her ankles|her arms tight around your shoulders]].");
output("\n\n[rand|She murmurs|She sighs happily|She says into your shoulder], " + q("[anno.isHuskar|You’re so warm.|Mmm, you smell nice.] [rand|Missed you, [pc.name].|Don’t let go yet.|Stay a minute.]"));
output("[pc.cockVagBothNeither|\n\nYour [pc.cock] stirs against her hip.|\n\nHeat pools between your thighs.|\n\nYour [pc.cock] stiffens as your [pc.pussy] grows slick.|]");
```

### Example 2: Hand So on the crew

You write:

```
#scene Hand So crew talk
#who HS
HS: Captain. We have been thinking.
HS~: About the ship. About you. About... no. About the ship.
HS(small): Can we ask about your {b: legs | legs? All four of them | tail}?
HS!: WE ARE NOT CURIOUS.
HS...: We are a little curious.
{hs.has body: She folds her new hands in her lap, waiting. | Her screen flickers through a dozen faces before it settles on one.}
{cl tech: You catch yourself wondering how her voices share one processor.}
```

It becomes:

```js
showBust("HAND_SO");
showName("HAND\nSO");
author("Neston");
output("\n\n" + q("Captain. We have been thinking.") + " Her voices move together, calm and even.");
output("\n\n" + q("About the ship. About you. About... no. About the ship.") + " [rand|Her many voices fall out of step, each finishing a different sentence.|The chorus splinters, a dozen voices tripping over each other.|Her voices drift apart, then scramble to catch up.]");
output("\n\n" + q("Can we ask about your [pc.isTaur|legs? All four of them|[pc.isNaga|tail|legs]]?") + " asks one small voice, alone.");
output("\n\n<b>" + q("WE ARE NOT CURIOUS.") + "</b> [rand|Every voice speaks at once, loud enough to rattle the panel.|The whole chorus answers in one burst.]");
output("\n\n" + q("We are a little curious.") + " [rand|Her voices find each other again.|The chorus settles back into one.]");
output("\n\n[flags.TN_HANDSO_BODY|She folds her new hands in her lap, waiting.|Her screen flickers through a dozen faces before it settles on one.]");
output(byClass({ tech: "\n\nYou catch yourself wondering how her voices share one processor." }));
```
