/* TN Quest Helper for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   Adds to Codex > Log (the quest log):

   - Companions: one block per crew companion you've met, with the game's own quest entries
     that belong to them and the next step of their questline. Also at the bottom of the log.
   - Next Steps: one list of everything open: the game's side quests in progress and each
     companion's next step. The "where do I go next" page.
   - Search: type to search Codex entries (unlocked ones), the quest log and companion hints.
     Click a Codex result to open it.
   - Hint detail (Options > Android Mods / TN Mod Settings > "Quest Helper", per save):
     vague hints by default; "exact" adds the flags, thresholds, timers and costs, and lists
     companions you haven't met yet.

   Needs TN_QuestHelper_v3.2.mod for the Log buttons and section. The mod menu panel works
   without it. Other mods can add companions: window.tnQuestHelper.addCompanion(entry), same
   shape as the entries in COMPANIONS below. */
(function () {
    "use strict";
    if (window.tnQuestHelper) return;

    var MOD_ID = "TN_QuestHelper";

    function dbg(msg) {
        try { console.info("[TN] [Quest Helper] " + msg); } catch (e) {}
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Quest Helper] " + msg); } catch (e) {}
    }
    function modOn() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function F() { return window.flags; }
    // Run fn, return fallback if it throws. Every data predicate goes through this.
    function P(fn, fallback) { try { return fn(); } catch (err) { return fallback; } }

    function exactHints() { return !!P(function () { return F().TN_QH_EXACT; }, false); }
    function setExact(on) {
        var f = F();
        if (!f) return;
        if (on) f.TN_QH_EXACT = 1; else delete f.TN_QH_EXACT;
    }

    function esc(s) {
        return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
    function plain(html) {
        return String(html == null ? "" : html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    }
    // Game text may hold parser tags like [rival.name]; resolve them when the parser is there.
    function parsed(text) {
        return P(function () { return window.ui.parse(text); }, text);
    }

    // -----------------------------------------------------------------------------------
    // Companion data. Step order matters: the next step is the first one not done and not
    // skipped. gate() false = not available yet (shown as "later"). ending: true = an
    // alternative ending, listed only when it applies. All hint text original.
    // -----------------------------------------------------------------------------------
    // Batch 1: full questlines, plus Ula (questline character, not crew) (research and evidence: modding/special_ideas/quest-helper/companions.md).
    // Hint text is original; the game source decided every flag and threshold.
    function ulaGone() {
        return flags.ULA_SAVED === undefined && flags.ULA_LEAVE_TIMER !== undefined && flags.ULA_LEAVE_TIMER + 7200 <= GetGameTimestamp();
    }
    var COMPANIONS = [

    {
      id: "kiro",
      name: "Kiro",
      where: "Distress",
      met: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] === 1 || flags.KIRO_BAR_MET !== undefined; },
      crew: function () { return typeof kiro !== "undefined" && kiro.isCrew(); },
      quests: [["Distress", "A Leaf-Shaped Ship"], ["Distress", "A Leaf on the Wind"], ["Canadia", "Kally’s Picardine"]],
      steps: [
        { title: "Answer the leaf-shaped ship's distress call",
          // evidence: Syri.38814.js:170668 (travel event while flag undefined), 146816 (quest status)
          done: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] === 1; },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] === -1; },
          vague: "Keep flying between worlds; an early random message asks for help from a stranded ship. Go aboard and help its captain out of a very swollen predicament.",
          exact: "Random travel event while flags[\"RESCUE KIRO FROM BLUEBALLS\"] is undefined. Relieve her with sex, or fix the milker (Tech Specialist, high Intelligence). Leaving or ignoring sets the flag to -1 and closes her whole arc. Taking her pistol/cutlass costs 10 starting trust (30 instead of 40)." },
        { title: "Run into her at a bar",
          // evidence: Syri.38814.js:156116
          done: function () { return flags.KIRO_BAR_MET !== undefined; },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] !== 1; },
          vague: "The pirate you saved now drinks in spaceport bars. Wander into a few of them.",
          exact: "Roaming bar encounter (wiki: Anon's on Tavros, Burt's on Mhen'ga, The Mess on Tarkus, Golden Peak on Myrellion). First meeting sets flags.KIRO_BAR_MET; answering her Codex question honestly gives +5 trust (wiki)." },
        { title: "Earn her trust and get intimate",
          // evidence: Syri.38814.js:164322 (kirodatemeet mail: trust >= 75 and sexed), 156195 (kiro.sexed)
          done: function () { return flags.KIRO_MET_KALLY !== undefined || flags.KQ_START !== undefined || flags.KIRO_RECRUITED === 1 || (typeof kiro !== "undefined" && flags["RESCUE KIRO FROM BLUEBALLS"] === 1 && kiro.sexed() && kiro.trust() >= 75); },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] !== 1; },
          vague: "Spend time with her: play wingman honestly, drink fair, and share a bed. Once she trusts you enough, watch your inbox.",
          exact: function () { return "Now: trust " + kiro.trust() + "/75, " + (kiro.sexed() ? "slept together" : "not slept together yet") + ". " +
          "Need kiro.trust() >= 75 and kiro.sexed(); then each mail check has a 1-in-10 chance to send the 'kirodatemeet' email (Kiro must be roaming or available on crew). Trust: +5 Play It Straight, +5 fair drinking loss, +5 Codex answer; -5 Embellish."; } },
        { title: "Visit her sister's bar on Canadia",
          // evidence: Syri.38814.js:155242, 170728 (flags.KIRO_MET_KALLY); 161608 (kirodatemeet unlocks Canadia)
          done: function () { return flags.KIRO_MET_KALLY !== undefined; },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] !== 1 || flags.KQ_START !== undefined || flags.KIRO_RECRUITED === 1; },
          vague: "Her email gives you coordinates to a station bar run by family. Go, and back her up during an awkward reunion.",
          exact: "Reading 'kirodatemeet' unlocks Canadia Station; land there to trigger the reunion (sets flags.KIRO_MET_KALLY). The lewd boast choice costs 40 trust (wiki); be helpful instead." },
        { title: "Settle the picardine secret",
          // evidence: Syri.38814.js:145945 (Kally's Picardine quest), 170674 (distress blocked while 0/1/2)
          done: function () { return [3, -1, -2].includes(flags.KIRO_KALLY_PICARDINE_QUEST); },
          skip: function () { return flags.KIRO_MET_KALLY === undefined || flags.KQ_START !== undefined || flags.KIRO_RECRUITED === 1; },
          vague: "Ask the bar owner how she afforded her bar, then ask Kiro about the gem. Decide whether the truth comes out.",
          exact: "flags.KIRO_KALLY_PICARDINE_QUEST: 0 known, 1/2 asked Kiro, 3 Kally thanked her (best), -1 kept secret, -2 Kally keeps it quiet. While it sits at 0/1/2, Kiro's later distress call cannot fire. The 3 ending is needed for the sister threesome line." },
        { title: "Max her trust and reach level 9",
          // evidence: Syri.38814.js:170674
          done: function () { return flags.KQ_START !== undefined || flags.KIRO_RECRUITED === 1; },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] !== 1; },
          vague: "Once she trusts you completely and you are experienced enough, keep travelling; she will need you again.",
          exact: function () { return "Now: trust " + kiro.trust() + "/100, level " + pc.level + "/9. " + "kiro.trust() >= 100, pc.level >= 9, Tarkus unlocked (flags.UNLOCKED_JUNKYARD_PLANET), picardine quest not mid-way, Kiro roaming. Then each flight has a 1-in-4 random-event roll that can pick her distress call (sets flags.KQ_START)."; } },
        { title: "Rescue her from her captor",
          // evidence: Syri.38814.js:146858 (A Leaf on the Wind), 162886-162908 (TF timers)
          done: function () { return flags.KQ_RESCUED !== undefined; },
          skip: function () { return flags.KQ_START === undefined && flags.KIRO_RECRUITED === 1; },
          vague: "Fly to the coordinates in her garbled message right away; the longer you wait, the more she is changed.",
          exact: "Ship moves to deep-space room 'KQ N32'. Bimbo changes start 12 h after flags.KQ_START and step every 6 h up to 48 h (flags.KQ_LAST_HOUR_TF). Defeat or buy her off Doctor Po (credits or Platinum 190); sets flags.KQ_RESCUED." },
        { title: "Bring her aboard",
          // evidence: Syri.38814.js:278052 (KIRO_RECRUITED/KIRO_ONBOARD), 146892 (quest complete)
          done: function () { return flags.KIRO_RECRUITED === 1; },
          skip: function () { return flags["RESCUE KIRO FROM BLUEBALLS"] !== 1; },
          vague: "After the rescue, ask her to fly with you. If she wants space first, you can invite her again later.",
          exact: "flags.KIRO_RECRUITED = 1 (crew when flags.KIRO_ONBOARD === 1). You may also take her ship, the Blade (flags.KIRO_SHIP_LOOTED). Rescued Kiro's trust reads as 100." },
        { title: "(optional) Bring the step-sisters together",
          // evidence: Syri.38814.js:156140, 159608 (KIRO_3SOME_REACTION / threesome gate)
          done: function () { return flags.KIRO_3SOME_REACTION !== undefined; },
          skip: function () { return flags.KIRO_MET_KALLY === undefined || flags.KIRO_KALLY_PICARDINE_QUEST === -1 || flags.KIRO_KALLY_PICARDINE_QUEST === -2; },
          vague: "Their reunion left some tension. Nudge it along at the Canadia bar, then talk to both afterwards.",
          exact: "Needs picardine ending 3, sexual tension >= 3 (wiki: 'She's Hot', 'Push Her', Kally's kiss, sending the selfie, catching Kally), the glory-hole event, then talks with both. A bad reaction (-1) removes both from the game." },
        { title: "(optional) Reunite her with Paige",
          // evidence: Syri.38814.js:148930 (PAIGE_KIRO_THREESOMES)
          done: function () { return flags.PAIGE_KIRO_THREESOMES !== undefined; },
          skip: function () { return flags.SEXED_PAIGE === undefined; },
          vague: "Kiro and a certain yoga teacher on Tavros go way back. Mention one to the other.",
          exact: "Paige's story finished (PAIGE_TALK_SELF >= 4), flags.SEXED_PAIGE set, kiro.trust() >= 75, Paige on crew or home on Tavros 17:00-09:00; talk to Kiro about Paige." }
      ]
    },
    {
      id: "reaha",
      name: "Reaha",
      where: "Tavros",
      met: function () { return flags.REAHA_IS_CREW !== undefined || flags.REAHA_BOUGHT !== undefined; },
      crew: function () { return typeof reaha !== "undefined" && reaha.isCrew(); },
      quests: [["Other", "Reforged Reaha"]],
      steps: [
        { title: "Buy out her contract",
          // evidence: Syri.38814.js:148071 (REAHA_BOUGHT), 20808 (isCrew = REAHA_IS_CREW === 1)
          done: function () { return flags.REAHA_IS_CREW !== undefined; },
          vague: "A busty cow-girl works off a debt in a Tavros brothel. Ask the madam what her contract would cost.",
          exact: "Beth's brothel on Tavros: ask about her contract and pay 5,000 credits (sets flags.REAHA_BOUGHT, flags.REAHA_IS_CREW = 1)." },
        { title: "Wean her off the patches",
          // evidence: Syri.38814.js:127775 (cure check on waking aboard), 20966 (REAHA_ADDICTION_CURED)
          done: function () { return flags.REAHA_ADDICTION_CURED !== undefined; },
          skip: function () { return typeof reaha !== "undefined" && reaha.booted(); },
          vague: "Her drug habit can be broken with daily care. Offer her therapy, keep her spirits up, and let her rest aboard.",
          exact: "Addiction therapy once per day (wiki: the talk opens after landing on New Texas with her aboard). When reaha.confidence() >= 75 and reaha.addiction() <= 0, sleeping on the ship triggers the cure (flags.REAHA_ADDICTION_CURED)." },
        { title: "Let her pay off her debt",
          // evidence: Syri.38814.js:20996 (curedInDebt = REAHA_DEBT_FREED !== 1)
          done: function () { return flags.REAHA_DEBT_FREED !== undefined; },
          skip: function () { return flags.REAHA_ADDICTION_CURED === undefined || (typeof reaha !== "undefined" && reaha.booted()); },
          vague: "Once clean, she earns money aboard. Give it time and she will come to you about her freedom.",
          exact: "Cured Reaha pays weekly from milk sales or whoring; at 5,000 credits repaid she asks to be freed. Free crew (REAHA_DEBT_FREED = 1), keep as debt slave (-1, low confidence only), or let her leave (REAHA_BOOTED)." },
        { title: "Suggest a security job",
          // evidence: Syri.38814.js:147323 (REAHA_TALK_SECURITY), 147331 (MET_MILODAN_FUTAZON hint)
          done: function () { return flags.REAHA_TALK_SECURITY === 1 || flags.REAHA_AMAZON !== undefined; },
          skip: function () { return flags.REAHA_ADDICTION_CURED === undefined || (typeof reaha !== "undefined" && reaha.booted()); },
          vague: "She has military training going to waste. After you have met a towering amazon on Uveto, bring up her job.",
          exact: "Her Job > Security needs flags.MET_MILODAN_FUTAZON. Result 1 (interested) needs Ramis, Azra or hellhound Syri on crew, or an amazonian PC; otherwise 2 (uncertain) and you must come back with one." },
        { title: "Ask Dr. Lessau for help",
          // evidence: Syri.38814.js:147337
          done: function () { return flags.LESSAU_TLK_REAHA !== undefined; },
          skip: function () { return flags.REAHA_TALK_SECURITY !== 1 && flags.REAHA_AMAZON === undefined; },
          vague: "A Steele-affiliated scientist on Uveto may know of a trial that could rebuild her body.",
          exact: "Talk to Dr. Lessau (Steele Biomedical, Uveto) about Reaha (flags.LESSAU_TLK_REAHA); he hands you a blood extractor." },
        { title: "Draw blood from a mutated amazon",
          // evidence: Syri.38814.js:147339, 147341
          done: function () { return flags.MILODAN_BRUISER_FLUIDS !== undefined; },
          skip: function () { return flags.LESSAU_TLK_REAHA === undefined; },
          vague: "The sample has to come from one of Uveto's bigger, stranger amazons, not an ordinary one.",
          exact: "Defeat a Milodan Bruiser on Uveto and use the extractor (flags.MILODAN_BRUISER_FLUIDS; key item 'Vial of Milodan Bruiser Blood')." },
        { title: "Start the trial research",
          // evidence: Syri.38814.js:147368, 163749 (mail after 10080 min)
          done: function () { return flags.REAHA_TALK_CLINICAL_TRIALS_TS !== undefined || flags.REAHA_AMAZON !== undefined; },
          skip: function () { return flags.MILODAN_BRUISER_FLUIDS === undefined; },
          vague: "Hand the sample to the doctor, then talk Reaha into signing up for his trial.",
          exact: "Give the vial to Lessau, then discuss clinical trials with Reaha (sets flags.REAHA_TALK_CLINICAL_TRIALS_TS). 7 days later Lessau mails 'lessau_pale_flame'." },
        { title: "Take her to the clinic",
          // evidence: Syri.38814.js:147356-147375, 20815 (REAHA_AMAZON)
          done: function () { return flags.REAHA_AMAZON !== undefined; },
          skip: function () { return flags.REAHA_TALK_CLINICAL_TRIALS_TS === undefined; },
          vague: "When the doctor writes that the serum is ready, bring Reaha to Uveto with you.",
          exact: "After reading 'lessau_pale_flame', visit Lessau with Reaha on crew; she becomes an amazon (flags.REAHA_AMAZON) and can then work Security for a bigger payout." }
      ]
    },
    {
      id: "paige",
      name: "Paige",
      where: "Tavros",
      met: function () { return flags.MET_PAIGE !== undefined; },
      crew: function () { return typeof paige !== "undefined" && paige.isCrew(); },
      quests: [],
      steps: [
        { title: "Join her yoga class",
          // evidence: Syri.38814.js:19627 (short name uses MET_PAIGE)
          done: function () { return flags.MET_PAIGE !== undefined; },
          vague: "A yoga studio on Tavros runs daytime classes. Sign up.",
          exact: "Yoga studio on Tavros, 9:00-16:59. First class sets flags.MET_PAIGE." },
        { title: "Learn her story and grow close",
          // evidence: Syri.38814.js:148924 (SEXED_PAIGE)
          done: function () { return flags.SEXED_PAIGE !== undefined; },
          skip: function () { return flags.MET_PAIGE === undefined; },
          vague: "Keep coming to class until she invites you home, then visit evenings and hear her out, one piece a night.",
          exact: "After 3 classes she unlocks her apartment (17:00-23:59). One story talk per day, only if you did yoga that day or bring Honey Wine; after the 4th part your next visit leads to sex (flags.SEXED_PAIGE). Progress is in PAIGE_YOGA / PAIGE_TALK_SELF (CockvineAzraQuest module)." },
        { title: "Pay for her new eyes",
          // evidence: Syri.38814.js:19656 (isRecruited = PAIGE_CREW !== undefined)
          done: function () { return flags.PAIGE_CREW !== undefined; },
          skip: function () { return flags.SEXED_PAIGE === undefined; },
          vague: "Ask about her eyes. The surgery costs a fortune, but you are the Steele heir.",
          exact: "Talk > Her Eyes (story >= part 3); Offer needs 500,000 credits, story >= 4 and SEXED_PAIGE. She recovers for about 3 days, then joins (flags.PAIGE_CREW; 1 = aboard, 0 = back home)." },
        { title: "(optional) Reunite her with Kiro",
          // evidence: Syri.38814.js:148930
          done: function () { return flags.PAIGE_KIRO_THREESOMES !== undefined; },
          skip: function () { return flags.KIRO_BAR_MET === undefined && flags.KIRO_RECRUITED === undefined; },
          vague: "Her oldest friend is a kui-tan pirate. If you know Kiro well, mention Paige to her.",
          exact: "Kiro's trust >= 75 and Paige's story finished; talk to Kiro about Paige to unlock their talks and threesome." }
      ]
    },
    {
      id: "kase",
      name: "Kase",
      where: "Mhen'ga",
      met: function () { return flags.KASE_INTRO !== undefined || flags.SATELLITE_QUEST !== undefined; },
      crew: function () { return typeof kase !== "undefined" && kase.isCrew(); },
      quests: [["Mhen'ga", "Pyrite Satellite Recovery"]],
      steps: [
        { title: "Take the Pyrite satellite job",
          // evidence: Syri.38814.js:143338 (SATELLITE_QUEST)
          done: function () { return flags.SATELLITE_QUEST !== undefined && flags.SATELLITE_QUEST !== -1; },
          skip: function () { return flags.SATELLITE_QUEST === -1 || flags.SATELLITE_QUEST === -2; },
          gate: function () { return pc.level >= 2; },
          vague: "Once you have a little experience, a nervous corporate rep waits at the edge of Mhen'ga's jungle with a job.",
          exact: "pc.level >= 2: the Pyrite rep at the jungle entrance offers the job (flags.SATELLITE_QUEST = 1). Refusing (-1) or losing the drive (-2) closes Kase's arc." },
        { title: "Return the hard drive",
          // evidence: Syri.38814.js:143355-143361
          done: function () { return flags.SATELLITE_QUEST === 2; },
          skip: function () { return flags.SATELLITE_QUEST === -1 || flags.SATELLITE_QUEST === -2; },
          vague: "Find the crashed satellite in the jungle, beat whoever else wants its data, and bring the drive back.",
          exact: "Key item 'Satellite Hard Drive' -> return to the rep (flags.SATELLITE_QUEST = 2). A gryvain agent may contest it." },
        { title: "Find him at Burt's within a week",
          // evidence: Syri.38814.js:149916-149919 (KASE_INTRO, leaves after KASE_TIMER + 10080)
          done: function () { return flags.KASE_INTRO !== undefined; },
          skip: function () { return flags.SATELLITE_QUEST !== 2; },
          vague: "The injured rep is drowning his sorrows in Esbeth's mead hall. Do not leave it too long.",
          exact: "Approach him at Burt's (sets flags.KASE_INTRO and flags.KASE_TIMER). He leaves Mhen'ga for good 7 days (10080 min) after that if not hired." },
        { title: "Hire him",
          // evidence: Syri.38814.js:149918, 149921 (kase.isRecruited = KASE_CREW !== undefined)
          done: function () { return flags.KASE_CREW !== undefined; },
          skip: function () { return flags.KASE_INTRO === undefined || (flags.KASE_TIMER !== undefined && flags.KASE_TIMER + 10080 <= GetGameTimestamp()); },
          vague: "Offer him a way out of his contract: pay it, or bring him into the family company.",
          exact: "Buy his contract for 5,000 credits, or (Anno on crew) hire him into Steele Tech (flags.KASE_STEELETECH). Sets flags.KASE_CREW = 1." },
        { title: "(optional) Let his arm heal",
          // evidence: Syri.38814.js:129714 (KASE_HEALED)
          done: function () { return flags.KASE_HEALED !== undefined; },
          skip: function () { return flags.KASE_CREW === undefined; },
          vague: "His arm is in a sling. Check on it after about a week.",
          exact: "Ask about his arm once 7 days have passed since KASE_TIMER (sets flags.KASE_HEALED); unlocks the overworked-Kase help event (also needs Steele Tech hire + sex)." }
      ]
    },
    {
      id: "syri",
      name: "Syri",
      where: "Mhen'ga",
      met: function () { return flags.MET_SYRI !== undefined; },
      crew: function () { return typeof syri !== "undefined" && syri.isCrew(); },
      quests: [["Uveto", "SyriQuest"], ["Uveto", "SyriQuest2"], ["Other", "Puppyslutmas"]],
      steps: [
        { title: "Meet the gamer in Burt's",
          // evidence: Syri.38814.js:24781 (MET_SYRI)
          done: function () { return flags.MET_SYRI !== undefined; },
          vague: "An ausar takes bets on her shooter game in Esbeth's mead hall.",
          exact: "Burt's Badass Mead Hall on Mhen'ga; first meeting sets flags.MET_SYRI." },
        { title: "Become friends with benefits",
          // evidence: Syri.38814.js:24841 (friendsWithBenefits = SYRI_TALKS !== undefined)
          done: function () { return flags.SYRI_TALKS !== undefined; },
          skip: function () { return flags.MET_SYRI === undefined; },
          vague: "Win her over through her bets, then catch her in the morning and agree to be her friend.",
          exact: "After the bet-yourself scenes she is around 0:00-11:59; Talk and say yes when she asks about friendship (flags.SYRI_TALKS). Saying no resets it." },
        { title: "Get a keepsake from her",
          // evidence: Syri.38814.js:128843-128845 (landing event), 183422 (panty key item name)
          done: function () { return flags.SYRIQUEST_STATE !== undefined || pc.hasKeyItem("Panties - Syri's - Sky blue, silky, and extra crotch room."); },
          skip: function () { return flags.SYRI_TALKS === undefined; },
          vague: "Keep landing on Mhen'ga; sooner or later she drops by your ship and leaves something behind.",
          exact: "Landing event on Mhen'ga (1-in-5 per landing) while fuckbuddies; if Anno is crew, her Anno x Syri reunion must have happened first. Gives her panties key item." },
        { title: "Follow her to Uveto and hear her plan",
          // evidence: Syri.38814.js:24957-24960 (questRunning: level 9 + panties + fuckbuddy)
          done: function () { return flags.SYRIQUEST_STATE !== undefined && flags.SYRIQUEST_STATE >= 3; },
          skip: function () { return flags.SYRIQUEST_STATE === -1; },
          gate: function () { return pc.level >= 9; },
          vague: "At higher level she quits Mhen'ga. Look for her at Uveto's Irestead, then hear her out about an old commander.",
          exact: "pc.level >= 9 with her panties: Burt tells you she left (SYRIQUEST_STATE 0); bump into her on Uveto and accept her plan (state 3). Refusing twice sets -1 and blocks recruitment." },
        { title: "Infiltrate the Akkadi facility",
          // evidence: Syri.38814.js:24964 (questSuccess: SYRIQUEST_STATE >= 21), 145631 (21/22/23 outcomes)
          done: function () { return flags.SYRIQUEST_STATE !== undefined && flags.SYRIQUEST_STATE >= 21; },
          skip: function () { return flags.SYRIQUEST_STATE === -1; },
          vague: "Meet her east of the space elevator, pass the job interview, sneak aboard, and find Valden.",
          exact: "Dungeon run; ends with Valden killed (21 lied / 22 told) or freed (23). Any of these completes SyriQuest." },
        { title: "Cheer for her at the tournament",
          // evidence: Syri.38814.js:24908-24922 (SYRI_GAMING / SYRI_QUEST_TWO / SYRI_SUPPORT / SYRI_CHEER)
          done: function () { return flags.SYRI_QUEST_TWO !== undefined; },
          skip: function () { return flags.SYRIQUEST_STATE === undefined || flags.SYRIQUEST_STATE < 21; },
          vague: "She enters a big gaming event. Back her up, and do not be shy about dressing for it.",
          exact: "Her Gaming button starts SyriQuest2 (flags.SYRI_GAMING). Agree to support her (SYRI_SUPPORT) and wear the cheer outfit (SYRI_CHEER), or she loses and goes back to Mhen'ga. Then visit her after 3 days." },
        { title: "Invite her aboard",
          // evidence: Syri.38814.js:24831 (isCrew = SYRI_CREWMEMBER === 1), 24908 (SYRI_QUEST_TWO 2 = back at Burt's)
          done: function () { return flags.SYRI_CREWMEMBER !== undefined; },
          skip: function () { return flags.SYRI_QUEST_TWO === 2; },
          vague: "After the tournament she has offers. Make yours.",
          exact: "Pick 'How 'Bout Me?' (flags.SYRI_QUEST_TWO = 1, flags.SYRI_CREWMEMBER = 1). 'Nope', no support or no outfit sends her back to Burt's (SYRI_QUEST_TWO = 2)." },
        { title: "(optional) Become her lover",
          // evidence: Syri.38814.js:24861
          done: function () { return flags.SYRIQUEST_POST_GAME_TALK_LOVE === 1; },
          skip: function () { return flags.SYRIQUEST_POST_GAME_TALK_LOVE === 2 || flags.SYRIQUEST_STATE === undefined || flags.SYRIQUEST_STATE < 21; },
          vague: "After the Valden affair she wants to talk about what you two are.",
          exact: "Love talk after SyriQuest; answer that you love her too (flags.SYRIQUEST_POST_GAME_TALK_LOVE = 1)." },
        { title: "(optional) Fix her hormones at the vet",
          // evidence: Syri.38814.js:24871-24886 (SYRI_GENEFIX 1 = organs, 2 = hellhound)
          done: function () { return flags.SYRI_GENEFIX !== undefined; },
          skip: function () { return flags.SYRI_CREWMEMBER !== 1; },
          vague: "Her body still carries the experiment's after-effects. Dr. Lessau on Uveto could help once you've done him a favour.",
          exact: "Wiki: after the 'Get Help' choice or the Hellhound talk (or Event Whorizon), and after the Deepsea facility job, ask Lessau for 'Syri Help'; return a week later with her. SYRI_GENEFIX 1 = organs only, 2 = hellhound." }
      ]
    },
    {
      id: "azra",
      name: "Azra",
      where: "Tavros",
      met: function () { return typeof azra !== "undefined" && azra.isRecruited(); },
      crew: function () { return typeof azra !== "undefined" && azra.isCrew(); },
      quests: [["Mhen'ga", "Azra’s Expedition"], ["Tarkus", "Azra’s Expedition"], ["Myrellion", "Azra’s Expedition"]],
      steps: [
        { title: "Accept the scientist's offer",
          // evidence: Syri.38814.js:155783 (azra.isRecruited), 155788 (AZRA_ONBOARD)
          done: function () { return typeof azra !== "undefined" && azra.isRecruited(); },
          vague: "After your first week, a tall suula scientist approaches you in a Tavros elevator looking for a ship.",
          exact: "Elevator encounter on Tavros from day 8 (days >= 8). Accept now or later (she waits in the hangar). Sets AZRA_RECRUITED (read via azra.isRecruited)." },
        { title: "Mhen'ga expedition",
          // evidence: Syri.38814.js:142856-142900 (AZRA_MHENGAED 1/-1, AZRA_EXP_FAILED)
          done: function () { return flags.AZRA_MHENGAED === 1 || flags.AZRA_MHENGAED === -1; },
          skip: function () { return typeof azra === "undefined" || !azra.isRecruited(); },
          vague: "With her aboard, land on Mhen'ga and offer to escort her into the jungle for flower samples.",
          exact: "Talk > Expeditions while docked on Mhen'ga. Beat the naleen brothers and deal with a nine-tailed zil. A loss sets AZRA_EXP_FAILED (retry allowed). Ending: welcome her advances (1) or stay professional (-1)." },
        { title: "Tarkus expedition",
          // evidence: Syri.38814.js:143451-143466 (AZRA_TARKUSED)
          done: function () { return flags.AZRA_TARKUSED !== undefined; },
          skip: function () { return flags.AZRA_MHENGAED === undefined || flags.AZRA_MHENGAED === 0 || (flags.TARKUS_DESTROYED !== undefined && flags.AZRA_TARKUSED === undefined); },
          vague: "Next she wants three kinds of fungus and husks from the junk planet. Dock there and offer again.",
          exact: "Docked on Tarkus with AZRA_MHENGAED === 1 (or professional route). Collect Motherhusks, Slutshrooms, Spunkshrooms past a double goo, a raskvel broodmother and a sydian matriarch. Impossible if Tarkus was destroyed." },
        { title: "Myrellion expedition",
          // evidence: Syri.38814.js:164244 (AZRA_MYRELLIONED + follow-up mails)
          done: function () { return flags.AZRA_MYRELLIONED !== undefined; },
          skip: function () { return flags.AZRA_TARKUSED === undefined; },
          vague: "Her last trip is to the ant world's deep caves. Dock there and ask her.",
          exact: "Docked on Myrellion after Tarkus (backer feature flag h7 is on in 0.9.169). Sets flags.AZRA_MYRELLIONED; the QUEST.SIDE Myrellion entry is a stub that never shows." },
        { title: "(optional) Wait for her tentacle research",
          // evidence: Syri.38814.js:164247 (mail at AZRA_MYRELLIONED + 34560), 1326 (azra.tentacleChamberAvailable)
          done: function () { return typeof azra !== "undefined" && azra.tentacleChamberAvailable(); },
          skip: function () { return flags.AZRA_MYRELLIONED === undefined; },
          vague: "Her Myrellion samples need weeks of work. Check your mail now and then.",
          exact: "Mails at +14 days ('azra_post_myrquest') and +24 days ('azra_post_myrquest_tentacle_unlock') after AZRA_MYRELLIONED; the lab's tentacle chamber then opens." }
      ]
    },
    {
      id: "penny",
      name: "Penny",
      where: "Mhen'ga",
      met: function () { return flags.MET_PENNY !== undefined; },
      crew: function () { return typeof penny !== "undefined" && penny.isCrew(); },
      quests: [["Mhen'ga", "Penny’s Zil Problem"], ["Mhen'ga", "Penny’s Recruitment"], ["Mhen'ga", "The Pump-King"]],
      steps: [
        { title: "Visit the U.G.C. office",
          // evidence: Syri.38814.js:143054
          done: function () { return flags.MET_PENNY !== undefined; },
          vague: "Esbeth has a small peacekeeper office run by a fennec-eared officer.",
          exact: "U.G.C. office in Esbeth, Mhen'ga (flags.MET_PENNY)." },
        { title: "Handle her zil prisoners",
          // evidence: Syri.38814.js:143056 (ZIL_PROBLEM_DEALT_WITH)
          done: function () { return flags.ZIL_PROBLEM_DEALT_WITH !== undefined; },
          skip: function () { return flags.MET_PENNY === undefined; },
          vague: "She has two rutting prisoners she can't question. Offer to calm them down, one way or another.",
          exact: "Fight them or let them have you; any outcome sets flags.ZIL_PROBLEM_DEALT_WITH." },
        { title: "Get close to her",
          // evidence: Syri.38814.js:150216 (SEXED_PENNY)
          done: function () { return flags.SEXED_PENNY !== undefined; },
          skip: function () { return flags.ZIL_PROBLEM_DEALT_WITH === undefined; },
          vague: "Talk with her about herself and let things get personal.",
          exact: "Have sex with her once (flags.SEXED_PENNY); she starts treating you as her mate and her girlfriend menu opens." },
        { title: "Ask her to join and find the oxonium",
          // evidence: Syri.38814.js:142995-143020 (PENNY_CREW_ASKED 1/2/3)
          done: function () { return flags.PENNY_CREW_ASKED >= 3 || flags.PENNY_CUMSLUT_RECRUITED !== undefined || flags.PENNY_BIMBO_RECRUITED !== undefined; },
          skip: function () { return flags.SEXED_PENNY === undefined || flags.PENNY_IS_A_CUMSLUT !== undefined || flags.PENNY_BADGER_BIMBO !== undefined; },
          vague: "Talk about her goals first, then ask her aboard. Her debt is the obstacle; help her stake a claim deep in the jungle.",
          exact: "Girlfriend menu: Goals talk, then Recruit Her (PENNY_CREW_ASKED 1/2). Wiki suggests level 7+. Clear zil, Venus traps and MaxCorp mining bots in the cave without calling backup (3 = excavated). Not available if she is a cum-slut or bimbo." },
        { title: "Bring her aboard",
          // evidence: Syri.38814.js:150171 (penny.isRecruited: PENNY_CREW_ASKED 4 or alt flags)
          done: function () { return typeof penny !== "undefined" && penny.isRecruited(); },
          skip: function () { return flags.MET_PENNY === undefined; },
          vague: "Back in Esbeth, make her the offer again.",
          exact: "Recruit after the cave (PENNY_CREW_ASKED 3.5 -> 4). Cum-slut or bimbo Penny joins through her own alternate offer instead (PENNY_CUMSLUT_RECRUITED / PENNY_BIMBO_RECRUITED)." }
      ]
    },
    {
      id: "amber",
      name: "Amber",
      where: "Mhen'ga",
      met: function () { return flags.AMBER_INTRO === 1 || flags.DRYAD_MET !== undefined; },
      crew: function () { return typeof amber !== "undefined" && amber.isCrew(); },
      quests: [["Mhen'ga", "Cure Amber"]],
      steps: [
        { title: "Meet the deer-taur in the jungle",
          // evidence: Syri.38814.js:150332 (DRYAD_MET), 1281 (AMBER_INTRO)
          done: function () { return flags.DRYAD_MET !== undefined || flags.DRYAD_FUCKED !== undefined; },
          vague: "A pent-up deer-taur roams Mhen'ga's jungle looking for relief.",
          exact: "Random jungle encounter on Mhen'ga (more likely with mare musk, cum-soaked, or a very wet vagina, per wiki)." },
        { title: "Help her out five times",
          // evidence: Syri.38814.js:150373 (DRYAD_FUCKED)
          done: function () { return flags.DRYAD_FUCKED >= 5; },
          skip: function () { return flags.AMBER_CREWMEMBER !== undefined; },
          vague: "Keep answering her requests until she knows you well.",
          exact: "flags.DRYAD_FUCKED >= 5 enables the 'Come With' option." },
        { title: "Make your ship taur-friendly",
          // evidence: Syri.38814.js:175401 (key item name)
          done: function () { return flags.AMBER_CREWMEMBER !== undefined || pc.hasKeyItem("Taur-centric Ship Equipment"); },
          vague: "Your ship isn't built for someone with four legs. Find someone who sells fittings for taurs.",
          exact: "Key item 'Taur-centric Ship Equipment' (wiki: from Urbolg or Tanis)." },
        { title: "Invite her aboard",
          // evidence: Syri.38814.js:1301 (isRecruited = AMBER_CREWMEMBER !== undefined)
          done: function () { return flags.AMBER_CREWMEMBER !== undefined; },
          vague: "Next time you meet her, ask her to come with you.",
          exact: "'Come With' in her encounter menu; any answer except No in the scene recruits her (flags.AMBER_CREWMEMBER = 1)." },
        { title: "Ask about a cure",
          // evidence: Syri.38814.js:142908-142940 (AMBER_CURED stages)
          done: function () { return flags.AMBER_CURED >= 1; },
          skip: function () { return flags.AMBER_CREWMEMBER === undefined || (typeof amber !== "undefined" && amber.dumbfuckDoses() >= 3); },
          vague: "Her condition may not be permanent. Talk to her about it aboard.",
          exact: "Crew talk about curing her (AMBER_CURED = 1; also unlocks Uveto). Three or more Dumbfuck doses make her uncurable." },
        { title: "Consult Dr. Lessau",
          // evidence: Syri.38814.js:142929
          done: function () { return flags.AMBER_CURED >= 2; },
          skip: function () { return flags.AMBER_CURED === undefined || (typeof amber !== "undefined" && amber.dumbfuckDoses() >= 3); },
          vague: "Ask Steele Tech's lab on Uveto. He will point you elsewhere.",
          exact: "Talk to Dr. Lessau on Uveto (AMBER_CURED = 2)." },
        { title: "Enlist a gabilani scientist",
          // evidence: Syri.38814.js:142935 (LUMI_HAS_MET)
          done: function () { return flags.AMBER_CURED >= 3; },
          skip: function () { return flags.AMBER_CURED === undefined || flags.AMBER_CURED < 2; },
          vague: "An independent scientist on Tarkus might take the job, for a price.",
          exact: "Talk to Lumi on Tarkus (AMBER_CURED = 3). Price recorded in AMBER_CURE_COST (wiki: 20,000 or 15,000 base, discounts for Lessau's data and a threesome)." },
        { title: "Collect taur samples and pay",
          // evidence: Syri.38814.js:142958-142965 (AMBER_CURE_SAMPLES >= 3)
          done: function () { return flags.AMBER_CURED >= 4; },
          skip: function () { return flags.AMBER_CURED === undefined || flags.AMBER_CURED < 3; },
          vague: "She needs genetic material from at least three different taurs. Bring it back to her.",
          exact: "At least 3 entries in flags.AMBER_CURE_SAMPLES (wiki: Aina, Edan, Ellie, Haley, Tanis, Sylvie...), return to Lumi and pay (AMBER_CURED = 4)." },
        { title: "Deliver the cure",
          // evidence: Syri.38814.js:142913 (complete at AMBER_CURED >= 5), 142979 (AMBER_CURE_EMAIL)
          done: function () { return flags.AMBER_CURED >= 5; },
          skip: function () { return flags.AMBER_CURED === undefined || flags.AMBER_CURED < 4; },
          vague: "Wait for the scientist's email, then go back to Tarkus.",
          exact: "After Lumi's 'amber_cure_ready' mail, return to Tarkus (AMBER_CURED = 5). The change shows over the next few days." }
      ]
    },
    {
      id: "anno",
      name: "Anno",
      where: "Tarkus",
      met: function () { return flags.MET_ANNO !== undefined; },
      crew: function () { return typeof anno !== "undefined" && anno.isCrew(); },
      quests: [["Tarkus", "The Ghost Deck"]],
      steps: [
        { title: "Visit the Steele Tech shop",
          // evidence: Syri.38814.js:150781
          done: function () { return flags.MET_ANNO !== undefined; },
          vague: "Your family company keeps an outpost shop on the junk planet. Say hello.",
          exact: "Steele Tech store aboard the Nova on Tarkus (flags.MET_ANNO)." },
        { title: "Get close to her",
          // evidence: Syri.38814.js:150824 (ANNO_SEXED)
          done: function () { return flags.ANNO_SEXED > 0 || flags.ANNO_MISSION_OFFER !== undefined || flags.ANNO_CREWMEMBER !== undefined; },
          skip: function () { return flags.TARKUS_DESTROYED !== undefined; },
          vague: "She's friendly and bored. Flirt and see where it goes.",
          exact: "Have sex with her at least once (flags.ANNO_SEXED > 0); without it, asking her to join just gets a polite no." },
        { title: "Ask her to join; take her mystery job",
          // evidence: Syri.38814.js:143826-143833 (ANNO_MISSION_OFFER)
          done: function () { return flags.ANNO_MISSION_OFFER >= 2 || flags.ANNO_CREWMEMBER !== undefined; },
          skip: function () { return flags.TARKUS_DESTROYED !== undefined; },
          vague: "Talk about leaving with you. She can't just quit, but she has a risky idea; agree when you're ready.",
          exact: "Talk > Join Crew sets ANNO_MISSION_OFFER = 1; accepting her plan sets 2 and moves you to the Deck 13 airlock." },
        { title: "Clear Deck 13",
          // evidence: Syri.38814.js:143834-143846 (DECK13_COMPLETE, DECK13_GRAY_PRIME_DECISION)
          done: function () { return flags.DECK13_COMPLETE !== undefined || flags.ANNO_CREWMEMBER !== undefined; },
          skip: function () { return flags.TARKUS_DESTROYED !== undefined; },
          vague: "Explore the sealed deck with her and decide what to do about what lives there.",
          exact: "Dungeon; ending choice stored in DECK13_GRAY_PRIME_DECISION (1 bodies, 2 gray goo, 3 killed). Completion sets ANNO_MISSION_OFFER = 3." },
        { title: "Bring her aboard",
          // evidence: Syri.38814.js:150798 (ANNO_CREWMEMBER), 126959 (TARKUS_DESTROYED)
          done: function () { return flags.ANNO_CREWMEMBER !== undefined; },
          vague: "Once corporate signs off, ask again at her shop. If the planet was lost, she will beg to come anyway.",
          exact: "Join Crew after Deck 13 (ANNO_CREWMEMBER = 1). If Tarkus was destroyed, a separate path lets her join directly." },
        { title: "(optional) Reunite the sisters",
          // evidence: Syri.38814.js:128843 (ANNOxSYRI_EVENT)
          done: function () { return flags.ANNOxSYRI_EVENT !== undefined; },
          skip: function () { return flags.MET_SYRI === undefined || flags.ANNO_CREWMEMBER === undefined; },
          vague: "She has a sister working in Esbeth. Land on Mhen'ga with Anno aboard.",
          exact: "First Mhen'ga landing with Anno on crew while Syri still works at Burt's (wiki)." }
      ]
    },
    {
      id: "shekka",
      name: "Shekka",
      where: "Tarkus",
      met: function () { return flags.MET_SHEKKA !== undefined; },
      crew: function () { return typeof shekka !== "undefined" && shekka.isCrew(); },
      quests: [["Tarkus", "Shekka’s Project"]],
      steps: [
        { title: "Meet the raskvel mechanic",
          // evidence: Syri.38814.js:150868
          done: function () { return flags.MET_SHEKKA !== undefined; },
          vague: "A tinkerer with enormous pierced ears runs a repair stall on Tarkus.",
          exact: "Shekka's shop in Novahome, Tarkus (flags.MET_SHEKKA)." },
        { title: "Hear out her plan, and get intimate",
          // evidence: Syri.38814.js:164262 (SHEKKA_REPEAT_TALKED, SHEKKA_TALKED_PLAN, TIMES_SEXED_SHEKKA, Myrellion coords)
          done: function () { return flags.SHEKKA_TALKED_PLAN !== undefined && flags.SHEKKA_REPEAT_TALKED !== undefined && flags.TIMES_SEXED_SHEKKA !== undefined; },
          skip: function () { return flags.SHEKKA_ISSUES !== undefined; },
          vague: "Talk to her more than once, including about her plans for her people, and share a bed.",
          exact: "Needs flags.SHEKKA_TALKED_PLAN, flags.SHEKKA_REPEAT_TALKED and flags.TIMES_SEXED_SHEKKA (wiki omits the sex requirement; source checks it)." },
        { title: "Get her email",
          // evidence: Syri.38814.js:164263 (shekkaFollowerIntroMail), 144056
          done: function () { return flags.SHEKKA_ISSUES !== undefined; },
          skip: function () { return flags.TARKUS_DESTROYED !== undefined; },
          gate: function () { return typeof myrellionCoordinatesUnlocked === "function" && myrellionCoordinatesUnlocked(); },
          vague: "Finish the Tarkus chapter of your father's trail; a message from her follows. Then go see her.",
          exact: "After Myrellion's coordinates unlock, the 'Can We Talk?' mail arrives (not while in the Widget Warehouse). Visit her to sign on (SHEKKA_ISSUES 1 -> 2)." },
        { title: "Fund her fertility project",
          // evidence: Syri.38814.js:144065-144081 (SHEKKA_ISSUES 5/6, Shekka_Pay_CD)
          done: function () { return flags.SHEKKA_ISSUES >= 6; },
          skip: function () { return flags.SHEKKA_ISSUES === undefined; },
          vague: "Her research needs money in stages. Pay, wait for the next data set, pay again.",
          exact: "Three payments with a 16 h cooldown between them (wiki: 5,000 / 20,000 / 10,000 credits; amounts not checked in source)." },
        { title: "Collect the cure",
          // evidence: Syri.38814.js:144081 (SHEKKA_ISSUES >= 7 complete)
          done: function () { return flags.SHEKKA_ISSUES >= 7; },
          skip: function () { return flags.SHEKKA_ISSUES === undefined || flags.SHEKKA_ISSUES < 6; },
          vague: "Give her lab time to finish, then visit.",
          exact: "When the Shekka_Cure_CD status ends, visit her (SHEKKA_ISSUES = 7, starts SHEKKA_CURE_TIMER)." },
        { title: "Wait for results, then invite her",
          // evidence: Syri.38814.js:164266-164275 (mails at +10080/+20080/+24080 min), 150881 (shekka.isRecruited)
          done: function () { return typeof shekka !== "undefined" && shekka.isRecruited(); },
          skip: function () { return flags.SHEKKA_ISSUES === undefined || flags.SHEKKA_ISSUES < 7; },
          vague: "Over the next couple of weeks she will send updates. After the last one she is free to travel.",
          exact: "Mails ~7, ~14 and ~16.7 days after SHEKKA_CURE_TIMER; after 'shekkaFollowerUnlockEmail' talk to her to recruit (SHEKKA_RECRUITED = 1)." }
      ]
    },
    {
      // Not crew: Ula's questline is the Warg'ii Hold siege on Uveto, and its middle-road
      // ending leads to Eitan. Evidence: CockvineAzraQuest.86476.js (ulaBonus 46557,
      // korgiTranslateProgress 46641, Ula room 46791-46799, Eitan 37362-37625),
      // Dahlia.20150.js (hold door 74660, exterior 75516), Syri.38814.js (quest "Warg'ii Hold"
      // 145794, siege 291580-293006, prisoner decision 290669-290708).
      id: "ula",
      name: "Ula",
      where: "Uveto",
      recruit: "Korgonne princess of Korg\u2019ii Hold. She doesn\u2019t join your crew; her questline is the hold\u2019s war.",
      met: function () { return flags.ULA_SAVED !== undefined || flags.MET_ULA !== undefined || flags.ULA_LEAVE_TIMER !== undefined; },
      quests: [["Uveto", "Warg\u2019ii Hold"]],
      steps: [
        { title: "Help the freezing korgonne",
          // evidence: CockvineAzraQuest.86476.js:46557-46575 (ulaBonus), 39889 (ULA_LEAVE_TIMER), 39991-40033 (ULA_SAVED)
          done: function () { return flags.ULA_SAVED !== undefined; },
          skip: function () { return ulaGone(); },
          vague: "Uveto's wilderness caves sometimes shelter someone half-frozen. Bring something warm you can spare, and don't wait too long once you've found her.",
          exact: function () {
              var caves = { "UVIP R36": "Hidden Cave", "UVIP D22": "Snowbank Cave", "UVIP J18": "Ice-Hewn Cavern", "UVGR K20": "Small Hollow" };
              var t = "1 in 5 on entering a Uveto cave; she stays in that cave (flags.ULA_CAVE).";
              if (flags.ULA_CAVE !== undefined) t += " Yours: " + (caves[flags.ULA_CAVE] || flags.ULA_CAVE) + ".";
              t += " Give a Heat Belt or Arctic Warfare Belt, an Insulated Coat, or a Thermal Pack (ULA_SAVED 1-3).";
              if (flags.ULA_LEAVE_TIMER !== undefined) {
                  var left = flags.ULA_LEAVE_TIMER + 7200 - GetGameTimestamp();
                  t += " She leaves for good in about " + Math.max(0, Math.round(left / 60)) + " h (5 days after you first talked to her).";
              } else t += " After you first talk to her she stays 5 days; then the questline is gone.";
              return t;
          } },
        { title: "Find Korg'ii Hold",
          // evidence: Dahlia.20150.js:75516-75530 (Awoo button needs ULA_SAVED), 74671 (ENTERED_KORGI_HOLD); Syri.38814.js:154786 (secret code)
          done: function () { return flags.ENTERED_KORGI_HOLD !== undefined; },
          skip: function () { return ulaGone(); },
          vague: "She told you how to find her home: a sparkling wall of ore riddled with holes, and a special way to knock.",
          exact: "Sparkling Holes (KORGII B14), north of UVIP J10 on Uveto. Secret code (also in the Codex log): one \u201cawoo\u201d into the top hole, third from the right." },
        { title: "Get to know the hold",
          // evidence: CockvineAzraQuest.86476.js:46641-46770 (korgiTranslateProgress = 4 per topic, max 100); Dahlia.20150.js:74660 (>= 60 starts the war)
          done: function () { return flags.WARGII_PROGRESS !== undefined || flags.WARGII_SETUP !== undefined || window.korgiTranslateProgress() >= 60; },
          skip: function () { return ulaGone(); },
          vague: "Spend time in Korg'ii Hold: talk with Ula and the other korgonne about their lives and work. Your Codex learns their language as you go.",
          exact: function () {
              var p = flags.WARGII_PROGRESS === undefined ? Math.round(window.korgiTranslateProgress()) : 100;
              return "Korgonne data collection must reach 60% (now " + p + "%; shown in the Korgonne Codex entry). Each talk topic with Ula, Tuuva, Heidrun, Maja, Nenne, Kiona, Lund or Dreghan (and a few sex scenes) is worth 4%. At 100% the Codex can also translate them properly.";
          } },
        { title: "Answer Ula's summons",
          // evidence: Dahlia.20150.js:74660 (level 9, Ula not visibly pregnant), Syri.38814.js:292980-293000 (WARGII_SETUP, start in her room)
          done: function () { return flags.WARGII_PROGRESS !== undefined; },
          skip: function () { return ulaGone(); },
          gate: function () { return pc.level >= 9 && (typeof window.ulaPregBelly !== "function" || window.ulaPregBelly() === 0); },
          vague: "Once you're experienced enough, the door guards will tell you Ula wants to see you. Go to her room.",
          exact: "On entering the hold with 60%+ data, level 9+ and Ula not visibly pregnant, the guards send you to her (WARGII_SETUP). Entering her room (KORGII T14) starts the quest (WARGII_PROGRESS 1)." },
        { title: "Agree to help her",
          // evidence: Syri.38814.js:291560-291596 (Help sets WARGII_ULA_PROMISED; Double Nope sets -1 and the doom timer)
          done: function () { return flags.WARGII_ULA_PROMISED !== undefined || flags.WARGII_PROGRESS >= 2; },
          skip: function () { return flags.WARGII_PROGRESS <= -1 || ulaGone(); },
          vague: "She's afraid for her father and her people. Say yes. Refusing can't be taken back.",
          exact: "\u201cHelp\u201d (Nice +2). \u201cDouble Nope\u201d sets WARGII_PROGRESS -1: after your next ride on the Uveto space elevator the hold falls to Pyrite (-2) and the questline ends." },
        { title: "Shadow the chieftain, then race home",
          // evidence: Syri.38814.js:291598-291705 (tracking, ambush, Warn Hold / Save Chief, both -> WARGII_PROGRESS 2)
          done: function () { return flags.WARGII_PROGRESS >= 2; },
          skip: function () { return flags.WARGII_PROGRESS <= -1 || ulaGone(); },
          vague: "Follow her father's party into the snow. When it goes wrong, choose between him and the hold. Either way, the fight comes home.",
          exact: "Tundra tracking scene, then \u201cWarn Hold\u201d or \u201cSave Chief\u201d. Both end at the burning hold (WARGII_PROGRESS 2)." },
        { title: "Retake Korg'ii Hold",
          // evidence: Syri.38814.js:293006 (wargiiScore), 292907 (War Alpha in the chief's bedroom), 290725-290760 (reward by score), 292955 (no-retreat ring)
          done: function () { return flags.WAR_ALPHA_DEFEAT_METHOD !== undefined || flags.WARGII_PROGRESS >= 3; },
          skip: function () { return flags.WARGII_PROGRESS <= -1 || ulaGone(); },
          vague: "Fight room to room and free the korgonne you've befriended along the way. Try not to run from fights. Their leader is in the chieftain's bedroom.",
          exact: function () {
              var t = "Beat the War Alpha in the chieftain's bedroom.";
              var sc = P(function () { return Math.round(window.wargiiScore()); }, null);
              if (sc !== null) t += " Influence now " + sc + "% (quest log): +10 per rescued korgonne (Nenne, Tuuva, Heidrun, Lund, Maja, Kiona, Dreghan), +5 for Maja's animals, +3 per win, -5 per retreat.";
              return t + " 50%+ and 90%+ raise the reward afterwards; never retreating earns a ring from Ula later (Signet of Bravery).";
          } },
        { title: "Decide the prisoners' fate",
          // evidence: Syri.38814.js:290669-290708 (Mercy 0 / Harshness 1 / Middle 2, WARGII_PROGRESS 3)
          done: function () { return flags.WARGII_PROGRESS >= 3; },
          skip: function () { return flags.WARGII_PROGRESS <= -1 || ulaGone(); },
          vague: "After the battle Ula asks what to do with the captured milodan: mercy, harshness, or something in between.",
          exact: "Mercy releases them, Harshness enslaves them, Middle imprisons them for a while (WARGII_MILO_SOLUTION 0/1/2). Only Middle leads on to the prisoner request and Eitan." },
        { title: "Help the Chieftess with her prisoners",
          // evidence: CockvineAzraQuest.86476.js:46799 (MILO_SOLUTION 2, 10080 min after WARGII_OVER_TIMESTAMP), 37440-37465 (Help -> key item)
          done: function () { return pc.hasKeyItem("Token of Ula's Favor") || flags.EITAN_PRISONER_NEGOTIATIONS !== undefined; },
          skip: function () { return flags.WARGII_MILO_SOLUTION !== 2; },
          gate: function () { return flags.WARGII_OVER_TIMESTAMP === undefined || GetGameTimestamp() - flags.WARGII_OVER_TIMESTAMP > 10080; },
          vague: "About a week after the war, Ula is brooding on her throne over the unruly prisoners. Offer your help.",
          exact: "7 days after the siege ends, visit her throne room; \u201cHelp\u201d gives the key item Token of Ula's Favor (\u201cNot Now\u201d leaves a \u201cHelp W Milo\u201d button)." },
        { title: "Win over the War Alpha",
          // evidence: CockvineAzraQuest.86476.js:46502 (Show Token), 37552-37625 (requests by stage), 37428-37438 (stages 5/8/10 via Ula), 37374 (freed > 10)
          done: function () { return flags.EITAN_PRISONER_NEGOTIATIONS > 10; },
          skip: function () { return flags.WARGII_MILO_SOLUTION !== 2; },
          vague: "Show the token to the chained milodan leader in the mines, and do what he asks. Some of his requests have to go through Ula.",
          exact: function () {
              var n = flags.EITAN_PRISONER_NEGOTIATIONS;
              var need = { 1: "bring him food (not a Healing Poultice)", 2: "bring him food again", 3: "wear something sexy",
                  4: "bring alcohol", 5: "ask Ula: \u201cAir For Milo\u201d", 6: "bring medicine (not a Healing Poultice)",
                  7: "bring an undershirt", 8: "ask Ula: \u201cWater\u201d", 9: "visit him in the mines again", 10: "ask Ula for an \u201cAudience\u201d" };
              if (n === undefined) return "Bottom level of the hold (the mines): \u201cShow Token\u201d to the War Alpha. 10 requests in a row free his tribe (EITAN_PRISONER_NEGOTIATIONS > 10).";
              return "Request " + n + " of 10: " + (need[n] || "talk to him") + ".";
          } },
        { title: "Visit his tribe",
          // evidence: Dahlia.20150.js:77700-77710 (Coastal Approach north opens when freed), 79530 (Eitan's Tribe); CockvineAzraQuest.86476.js:38433 (Recruit)
          done: function () { return flags.EITAN_CREW !== undefined; },
          skip: function () { return flags.WARGII_MILO_SOLUTION !== 2; },
          vague: "With his people free, find their camp on Uveto's coast. Their leader, Eitan, may be willing to come aboard.",
          exact: "Eitan's Tribe, north of Coastal Approach (UVGR O34) on Uveto; \u201cRecruit\u201d (flags.EITAN_CREW)." },
        { title: "The hold has fallen", ending: true,
          // evidence: Dahlia.20150.js:75516-75522 (-1 + doom timer -> -2)
          done: function () { return true; },
          skip: function () { return !(flags.WARGII_PROGRESS <= -1); },
          vague: "You turned Ula down. Korg'ii Hold is lost; nothing more to do here.",
          exact: "WARGII_PROGRESS -1 / -2." },
        { title: "She left before you could help", ending: true,
          done: function () { return true; },
          skip: function () { return !ulaGone(); },
          vague: "The korgonne in the cave moved on. Korg'ii Hold stays hidden from you; nothing more to do here.",
          exact: "ULA_LEAVE_TIMER + 5 days passed without ULA_SAVED (CockvineAzraQuest.86476.js:46563)." }
      ]
    },
        // Status only (no step data yet): met/crew and where to find them.
        { id: "celise", name: "Celise", where: "Tavros", recruit: "The goo girl from the start of the game; she waits on Tavros if you didn’t take her.",
            met: function () { return flags.RECRUITED_CELISE > 0; },
            crew: function () { return typeof celise !== "undefined" && celise.isCrew(); } },
        { id: "ardia", name: "Ardia", where: "Zheng Shi", recruit: "A dzaan girl at the Zhèng Shi forge who may leave with you.",
            met: function () { return flags.ARDIA_CREW !== undefined; },
            crew: function () { return typeof ardia !== "undefined" && ardia.isCrew(); } },
        { id: "bess", name: "Bess-13", where: "Tarkus", recruit: "A synthetic companion you can find and activate on Tarkus.",
            met: function () { return flags.BESS_LOCATION !== undefined; },
            crew: function () { return typeof bess !== "undefined" && bess.isCrew(); } },
        { id: "diz", name: "Deziere", where: null, recruit: "Can join your crew.",
            met: function () { return false; },
            crew: function () { return typeof diz !== "undefined" && diz.isCrew(); } },
        { id: "eitan", name: "Eitan", where: "Uveto", recruit: "The milodan War Alpha from Ula’s questline (see Ula): choose the middle road for the prisoners and win him over.",
            met: function () { return flags.EITAN_PRISONER_NEGOTIATIONS !== undefined; },
            crew: function () { return typeof eitan !== "undefined" && eitan.isCrew(); } },
        { id: "gianna", name: "Gianna", where: "New Texas", recruit: "A companion droid on New Texas.",
            met: function () { return flags.GIANNA_RECRUITMENT !== undefined; },
            crew: function () { return typeof gianna !== "undefined" && gianna.isCrew(); } },
        { id: "gooarmor", name: "Nova (goo armor)", where: "Tarkus", recruit: "The gray goo from the Deck 13 job on Tarkus.",
            met: function () { return false; },
            crew: function () { return typeof gooarmor !== "undefined" && gooarmor.isCrew(); },
            quests: [["Tarkus", "The Ghost Deck"]] },
        { id: "mitzi", name: "Mitzi", where: null, recruit: "Can join your crew.",
            met: function () { return false; },
            crew: function () { return typeof mitzi !== "undefined" && mitzi.isCrew(); } },
        { id: "olympia", name: "Olympia", where: null, recruit: "Can join your crew.",
            met: function () { return false; },
            crew: function () { return typeof olympia !== "undefined" && olympia.isCrew(); } },
        { id: "paulette", name: "Paulette", where: "Tarkus", recruit: "Tied to the Mad Rask Mek on Tarkus.",
            met: function () { return flags.PAULETTE_MET_TS !== undefined; },
            crew: function () { return typeof paulette !== "undefined" && paulette.isCrew(); },
            quests: [["Tarkus", "The Mad Rask Mek"]] },
        { id: "pexiga", name: "Pexiga", where: "Tarkus", recruit: "Comes aboard with Yammi once her uplift on Tarkus is done.",
            met: function () { return false; },
            crew: function () { return typeof pexiga !== "undefined" && pexiga.isCrew(); },
            quests: [["Tarkus", "Pexiga Uplift"]] },
        { id: "pippa", name: "Pippa", where: null, recruit: "Can join your crew.",
            met: function () { return flags.PIPPA_RECRUITED !== undefined; },
            crew: function () { return typeof pippa !== "undefined" && pippa.isCrew(); } },
        { id: "ramis", name: "Ramis", where: "Tavros", recruit: "Drinks at Anon’s bar on Tavros.",
            met: function () { return flags.RAMIS_ONBOARD !== undefined; },
            crew: function () { return typeof ramis !== "undefined" && ramis.isCrew(); } },
        { id: "sam", name: "Sam", where: null, recruit: "Can join your crew.",
            met: function () { return false; },
            crew: function () { return typeof sam !== "undefined" && sam.isCrew(); } },
        { id: "sera", name: "Sera", where: "Tavros", recruit: "Runs the Dark Chrysalis on Tavros.",
            met: function () { return flags.SERA_CREWMEMBER !== undefined; },
            crew: function () { return typeof sera !== "undefined" && sera.isCrew(); },
            quests: [["Tavros", "The Bitchening"], ["Tavros", "Disco 3000"], ["Tavros", "Tainted Love"]] },
        { id: "slyv", name: "Slyveren slave", where: "Zheng Shi", recruit: "Tied to the slavebreaker on Zhèng Shi.",
            met: function () { return false; },
            crew: function () { return typeof slyv !== "undefined" && slyv.isCrew(); },
            quests: [["Zheng Shi", "Subjugating The Space Pirate"]] },
        { id: "tika", name: "Tika", where: "Tarkus", recruit: "Can travel with you for a while.",
            met: function () { return flags.MET_TIKA !== undefined; },
            crew: function () { return typeof tika !== "undefined" && tika.isCrew(); } },
        { id: "varmintpet", name: "Varmint", where: "New Texas", recruit: "Catch varmints for the New Texas wrangling job and keep one.",
            met: function () { return false; },
            crew: function () { return typeof varmintpet !== "undefined" && varmintpet.isCrew(); },
            quests: [["New Texas", "Varmint Wranglin’"]] },
        { id: "wulfe", name: "Siegwulfe", where: null, recruit: "Bought as a product, then placed aboard.",
            met: function () { return false; },
            crew: function () { return typeof wulfe !== "undefined" && wulfe.isCrew(); } },
        { id: "yammi", name: "Yammi", where: null, recruit: "Can join your crew as the ship’s cook.",
            met: function () { return flags.YAMMI_IS_CREW !== undefined; },
            crew: function () { return typeof yammi !== "undefined" && yammi.isCrew(); } },
        { id: "zp", name: "Zero Plus", where: "Dhaal", recruit: "Tied to The E.G.G. on Dhaal.",
            met: function () { return false; },
            crew: function () { return typeof zp !== "undefined" && zp.isCrew(); },
            quests: [["Dhaal", "The E.G.G."]] }
    ];

    function addCompanion(entry) {
        if (!entry || !entry.id || !entry.name) return false;
        for (var i = 0; i < COMPANIONS.length; i++) {
            if (COMPANIONS[i].id === entry.id) { COMPANIONS[i] = entry; return true; }
        }
        COMPANIONS.push(entry);
        return true;
    }

    // -----------------------------------------------------------------------------------
    // The game's quest registry (window.QUEST): MAIN = Map(location -> fn),
    // SIDE = Map(location -> Map(name -> fn)); fn() = {status, text, title}.
    // status: 0 none, 1 in progress, 2 failed, 3 complete.
    // -----------------------------------------------------------------------------------
    var BULLETS = ["\u2609", "\u2610", "\u2612", "\uD83D\uDDF9"];
    function bullet(status) { return '<span class="status_bullet">' + (BULLETS[status] || BULLETS[0]) + "</span> "; }

    function locName(key) {
        var names = { "Tavros": "Tavros Station", "FIRST-14": "F.I.R.S.T-14", "Mhen'ga": "Mhen\u2019ga", "Zheng Shi": "Zh\u00e8ng Shi Station",
            "Phaedra": "Phaedra II", "Uveto": "Uveto VII", "Canadia": "Canadia Station", "Gastigoth": "Gastigoth Station",
            "Breedwell": "Breedwell Centre", "Distress": "Distress Calls" };
        return names[key] || key;
    }
    function locUnlocked(key) {
        return P(function () { return typeof window.isLocationUnlocked === "function" ? !!window.isLocationUnlocked(key) : true; }, true);
    }

    function sideQuest(loc, name) {
        var Q = window.QUEST;
        var fn = P(function () { return Q.SIDE.get(loc).get(name); }, null);
        if (typeof fn !== "function") return null;
        var r = P(fn, null);
        if (!r) return null;
        return { loc: loc, name: name, title: r.title || name, status: Number(r.status) || 0, text: r.text || "" };
    }
    function allQuests() {
        var out = [];
        var Q = window.QUEST;
        if (!Q) return out;
        P(function () {
            Q.MAIN.forEach(function (fn, loc) {
                var r = P(fn, null);
                if (r) out.push({ loc: loc, name: "Main Mission", title: "Main Mission: " + locName(loc), status: Number(r.status) || 0, text: r.text || "", main: true });
            });
        });
        P(function () {
            Q.SIDE.forEach(function (map, loc) {
                map.forEach(function (fn, name) {
                    var r = P(fn, null);
                    if (r) out.push({ loc: loc, name: name, title: r.title || name, status: Number(r.status) || 0, text: r.text || "" });
                });
            });
        });
        return out;
    }

    // -----------------------------------------------------------------------------------
    // Companion evaluation
    // -----------------------------------------------------------------------------------
    function evalCompanion(c) {
        var r = { c: c, met: !!P(c.met || function () { return false; }, false), crew: !!P(c.crew || function () { return false; }, false),
            quests: [], steps: [], next: null, done: 0, total: 0 };
        if (r.crew) r.met = true;
        (c.quests || []).forEach(function (q) {
            var s = sideQuest(q[0], q[1]);
            if (s) { r.quests.push(s); if (s.status > 0) r.met = true; }
        });
        (c.steps || []).forEach(function (s) {
            var st = { s: s, done: P(s.done, null), skip: s.skip ? !!P(s.skip, false) : false, gate: s.gate ? P(s.gate, true) : true };
            if (st.skip) { r.steps.push(st); return; }
            r.total++;
            if (st.done === true) r.done++;
            else if (!r.next) r.next = st;
            r.steps.push(st);
        });
        return r;
    }
    function companions() { return COMPANIONS.map(evalCompanion); }
    function finished(r) { return r.total > 0 && !r.next && r.quests.every(function (q) { return q.status !== 1; }); }

    function hintHtml(st) {
        var s = st.s;
        var h = esc(s.vague || "");
        var ex = typeof s.exact === "function" ? P(s.exact, "") : s.exact;
        if (exactHints() && ex) h += (h ? "<br>" : "") + "<i>Exact:</i> " + esc(ex);
        if (st.done === null) h += " <i>(couldn\u2019t check this step)</i>";
        else if (st.gate === false) h += " <i>(not available yet)</i>";
        return h;
    }
    function nextLine(r) {
        if (r.next) return "<b>Next: " + esc(r.next.s.title) + "</b> \u2014 " + hintHtml(r.next);
        if (r.total > 0) return "<b>Questline complete.</b>";
        if (!r.crew) return esc(r.c.recruit || "Can join your crew.");
        return "";
    }
    function statusText(r) {
        if (r.crew) return "On your crew";
        if (r.met) return "Met";
        return "Not met yet" + (r.c.where ? " (" + esc(locName(r.c.where)) + ")" : "");
    }

    function companionBlock(r, jump) {
        var h = "";
        var title = jump && typeof window.codexLogAddJumpToEntry === "function"
            ? P(function () { return window.codexLogAddJumpToEntry(r.c.name, false, "side"); }, "<b><u>" + esc(r.c.name) + "</u></b>")
            : "<b><u>" + esc(r.c.name) + "</u></b>";
        h += title + "<ul>";
        h += "<li><b>Status:</b> " + statusText(r) + (r.total ? " \u2014 " + r.done + "/" + r.total + " steps" : "") + "</li>";
        r.quests.forEach(function (q) {
            if (q.status > 0) h += "<li>" + bullet(q.status) + "<b>" + esc(plain(q.title)) + "</b> (quest log, " + esc(locName(q.loc)) + ")</li>";
        });
        var nl = nextLine(r);
        if (nl) h += "<li>" + nl + "</li>";
        if (exactHints() && r.steps.length) {
            h += "<li><b>Steps:</b><ul>";
            r.steps.forEach(function (st) {
                if (st.s.ending && st.skip) return;  // alternative endings only show when they happen
                var mark = st.done === true ? 3 : st === r.next ? 1 : 0;
                h += "<li>" + bullet(mark) + esc(st.s.title) + (st.skip && st.done !== true ? " <i>(not on your path right now)</i>" : "") + "</li>";
            });
            h += "</ul></li>";
        }
        h += "</ul>";
        return h;
    }

    function visible(r, view, showAll) {
        if (!r.met && !exactHints()) return false;
        if (!showAll && finished(r)) return false;
        if (view && view !== "All" && view !== "Companions") {
            if (r.c.where === view) return true;
            return r.quests.some(function (q) { return q.loc === view; });
        }
        return true;
    }

    // -----------------------------------------------------------------------------------
    // Pages
    // -----------------------------------------------------------------------------------
    function out(html) { window.output(html); }
    function backToLog() {
        P(function () { window.displayQuestLog(P(function () { return F().TOGGLE_MENU_LOG; }, "All") || "All"); });
    }
    function pageStart(title) {
        P(function () { window.ui.state.codexFilter = "Quest Log"; });
        window.clearOutput();
        out(P(function () { return window.header("<u>" + title + "</u>", false); }, "<h2>" + title + "</h2>"));
        window.clearMenu();
        pageButtons(title);
    }
    // Buttons 10-12 switch pages; the Log screen gets these too (13/14 stay the game's there).
    function pageTabs(current) {
        var btn = function (slot, name, fn, tip) {
            if (current === name) window.addDisabledButton(slot, name);
            else window.addButton(slot, name, fn, name, tip);
        };
        btn(10, "Companions", showCompanions, "Your crew companions and the next step of each questline.");
        btn(11, "Next Steps", showNextSteps, "Everything open: side quests in progress and companion next steps.");
        btn(12, "Search", showSearch, "Search Codex entries, the quest log and companion hints.");
    }
    function pageButtons(current) {
        pageTabs(current);
        window.addButton(13, exactHints() ? "Hints: Exact" : "Hints: Vague", function () {
            setExact(!exactHints());
            if (current === "Search") showSearch(); else if (current === "Next Steps") showNextSteps(); else showCompanions();
        }, "Hint Detail", "Vague hints only, or the exact flags, thresholds and timers too (also lists companions you haven\u2019t met).");
        window.addButton(14, "Back", backToLog);
    }

    function showCompanions() {
        pageStart("Companions");
        // Other mods can add their own buttons (slots 0-9) here: window.tnQuestHelper.companionButtons.push(fn).
        (P(function () { return window.tnQuestHelper.companionButtons; }, null) || []).forEach(function (fn) { P(fn); });
        var list = companions().filter(function (r) { return visible(r, "All", true); });
        if (!list.length) { out("\n\nNo companions logged yet."); return; }
        list.sort(function (a, b) { return (b.crew - a.crew) || (b.met - a.met) || a.c.name.localeCompare(b.c.name); });
        list.forEach(function (r) { out("\n" + companionBlock(r, false)); });
    }

    function nextStepItems() {
        var items = [];
        allQuests().forEach(function (q) {
            if (q.status === 1 && (q.main || locUnlocked(q.loc))) items.push({ group: q.main ? "Main Mission" : "Side Missions", title: plain(q.title), where: q.main ? "" : locName(q.loc), html: q.text, game: true });
        });
        companions().forEach(function (r) {
            if (!r.met && !exactHints()) return;
            if (!r.next) return;
            items.push({ group: "Companions", title: r.c.name + ": " + r.next.s.title, where: r.c.where ? locName(r.c.where) : "", html: hintHtml(r.next) });
        });
        return items;
    }
    function itemsHtml(items) {
        var groups = ["Main Mission", "Side Missions", "Companions"];
        var h = "";
        groups.forEach(function (g) {
            var list = items.filter(function (i) { return i.group === g; });
            if (!list.length) return;
            h += "\n\n" + P(function () { return window.blockHeader(g, false); }, "<b>" + g + "</b>") + "<ul>";
            list.forEach(function (i) {
                h += "<li>" + bullet(1) + "<b>" + esc(i.title) + "</b>" + (i.where ? " (" + esc(i.where) + ")" : "") +
                    (i.html ? "<br>" + (i.game ? parsed(i.html) : i.html) : "") + "</li>";
            });
            h += "</ul>";
        });
        return h;
    }
    function showNextSteps() {
        pageStart("Next Steps");
        var items = nextStepItems();
        out(items.length ? itemsHtml(items) : "\n\nNothing open right now.");
    }

    // --- Search ---------------------------------------------------------------------------
    function gameRequire() {
        var chunks = window.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        try { chunks.push([["tn-questhelper-" + Date.now()], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    var codexStore = null;
    function codex() {
        if (codexStore) return codexStore;
        var req = gameRequire();
        if (!req) return null;
        var ok = function (x) { return x && x.CODEXTREE && typeof x.entryUnlocked === "function"; };
        var m = P(function () { return req(86165); }, null);
        if (m) Object.keys(m).some(function (k) { var v = P(function () { return m[k]; }, null); if (ok(v)) { codexStore = v; return true; } return false; });
        if (!codexStore && req.c) {
            Object.keys(req.c).some(function (id) {
                var ex = P(function () { return req.c[id].exports; }, null);
                return ex && Object.keys(ex).some(function (k) { var v = P(function () { return ex[k]; }, null); if (ok(v)) { codexStore = v; return true; } return false; });
            });
        }
        return codexStore;
    }
    function codexEntries() {
        var dI = codex();
        if (!dI) return [];
        var res = [];
        var cats = P(function () { return dI.CODEXCATEGORIES; }, []) || [];
        Object.keys(dI.CODEXTREE).forEach(function (type) {
            var walk = function (node, path) {
                Object.keys(node).forEach(function (k) {
                    var v = node[k];
                    if (v && v.functor) { if (P(function () { return dI.entryUnlocked(k); }, false)) res.push({ name: k, path: path.join(" / ") }); }
                    else if (v && typeof v === "object") walk(v, path.concat(k));
                });
            };
            walk(dI.CODEXTREE[type], [cats[type] || ""]);
        });
        return res;
    }
    function openCodex(name) {
        P(function () { window.ui.codexDatabaseFunction(); });
        P(function () { window.setCodexEntry(name); });
    }

    var lastQuery = "";
    function search(q) {
        q = String(q || "").toLowerCase().trim();
        if (q.length < 2) return [];
        var hit = function (s) { return String(s || "").toLowerCase().indexOf(q) !== -1; };
        var res = [];
        codexEntries().forEach(function (e) {
            if (hit(e.name) || hit(e.path)) res.push({ kind: "Codex", title: e.name, sub: e.path, codex: e.name });
        });
        allQuests().forEach(function (qq) {
            if (qq.status <= 0) return;
            if (!qq.main && !locUnlocked(qq.loc)) return;
            var text = plain(parsed(qq.text));
            if (hit(qq.title) || hit(text) || hit(locName(qq.loc))) res.push({ kind: "Quest", title: plain(qq.title), sub: locName(qq.loc), text: text, status: qq.status });
        });
        companions().forEach(function (r) {
            if (!r.met && !exactHints()) return;
            var stepHit = r.steps.filter(function (st) { return hit(st.s.title) || hit(st.s.vague) || (exactHints() && hit(st.s.exact)); });
            if (hit(r.c.name) || stepHit.length) res.push({ kind: "Companion", title: r.c.name, sub: statusText(r), html: nextLine(r) });
        });
        return res;
    }
    function resultsHtml(q) {
        if (String(q || "").trim().length < 2) return "<i>Type at least two letters.</i>";
        var res = search(q);
        if (!res.length) return "<i>No matches.</i>";
        var h = "<i>" + res.length + " match" + (res.length === 1 ? "" : "es") + ".</i><ul>";
        res.slice(0, 150).forEach(function (r, i) {
            var t = esc(r.title);
            if (r.codex) t = '<a href="#" data-tn-qh-codex="' + i + '">' + t + "</a>";
            h += "<li><b>[" + r.kind + "]</b> " + (r.status ? bullet(r.status) : "") + "<b>" + t + "</b>" + (r.sub ? " \u2014 " + esc(r.sub) : "");
            if (r.text) h += "<br>" + esc(r.text.length > 300 ? r.text.slice(0, 300) + "\u2026" : r.text);
            if (r.html) h += "<br>" + r.html;
            h += "</li>";
        });
        h += "</ul>";
        resultsCache = res;
        return h;
    }
    var resultsCache = [];
    function bindSearch(tries) {
        var input = document.getElementById("tnQhSearch");
        var box = document.getElementById("tnQhResults");
        if (!input || !box) { if ((tries || 0) < 20) setTimeout(function () { bindSearch((tries || 0) + 1); }, 50); return; }
        if (input.__tnBound) return;
        input.__tnBound = true;
        var run = function () { lastQuery = input.value; box.innerHTML = resultsHtml(lastQuery); };
        var timer = null;
        input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 150); });
        // keep the game's keyboard shortcuts out of the text box
        ["keydown", "keyup", "keypress"].forEach(function (ev) { input.addEventListener(ev, function (e) { e.stopPropagation(); }); });
        box.addEventListener("click", function (e) {
            var a = e.target && e.target.closest ? e.target.closest("[data-tn-qh-codex]") : null;
            if (!a) return;
            e.preventDefault();
            var r = resultsCache[Number(a.getAttribute("data-tn-qh-codex"))];
            if (r && r.codex) openCodex(r.codex);
        });
        input.value = lastQuery;
        if (lastQuery) run();
        P(function () { input.focus(); });
    }
    function showSearch() {
        pageStart("Search");
        out("\n\nSearches unlocked Codex entries, the quest log and companion hints." +
            '\n\n<input id="tnQhSearch" type="text" placeholder="Search..." style="width:100%;max-width:520px;font-size:1.1em;padding:0.3em;" autocomplete="off">' +
            '\n\n<div id="tnQhResults"><i>Type at least two letters.</i></div>');
        setTimeout(function () { bindSearch(0); }, 0);
    }

    // -----------------------------------------------------------------------------------
    // Hooks called by TN_QuestHelper_v3.2.mod
    // -----------------------------------------------------------------------------------
    function logButtons(view, showAll) {
        if (!modOn()) return;
        P(function () { pageTabs(null); });
    }
    function logSection(view, showAll) {
        if (!modOn()) return;
        P(function () {
            if (view === "Other") return;
            var list = companions().filter(function (r) { return visible(r, view, showAll !== 0); });
            if (!list.length) return;
            out(P(function () { return window.blockHeader("Companions", false); }, "<b>Companions</b>"));
            list.forEach(function (r) { out("\n" + companionBlock(r, true)); });
            out("\n\n");
        });
    }

    // -----------------------------------------------------------------------------------
    // Mod menu
    // -----------------------------------------------------------------------------------
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return;
        if (window.registerModMenu.__tnQuestHelper) return;
        window.registerModMenu({
            id: MOD_ID,
            name: "Quest Helper",
            author: "Techy-Nest",
            description: "Codex > Log: companion questlines, a Next Steps list and search.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                if (!F()) return "Load a game first: the hint setting is saved in your save file.";
                var html = "Adds Companions, Next Steps and Search to Codex > Log. Hint detail is saved per save file." +
                    '\n\n<label style="display:flex;align-items:center;gap:0.6em;font-weight:bold;cursor:pointer;"><input type="checkbox" data-tn-qh-exact="1"' + (exactHints() ? " checked" : "") +
                    "><span>Exact hints (flags, thresholds, timers; lists companions you haven\u2019t met)</span></label>";
                var items = P(nextStepItems, []);
                html += "\n\n<b>Next steps</b>" + (items.length ? itemsHtml(items) : "\nNothing open right now.");
                return html;
            },
            onBind: function (root) {
                var box = root && root.querySelector ? root.querySelector("[data-tn-qh-exact]") : null;
                if (box) box.addEventListener("change", function () { setExact(box.checked); });
            },
            onAct: function () { return true; }
        });
        window.registerModMenu.__tnQuestHelper = true;
    }

    window.tnQuestHelper = {
        companionButtons: [],
        logButtons: logButtons, logSection: logSection,
        showCompanions: showCompanions, showNextSteps: showNextSteps, showSearch: showSearch,
        addCompanion: addCompanion, companions: companions, search: search, nextSteps: nextStepItems,
        exact: exactHints, setExact: setExact, data: COMPANIONS
    };

    function tick() {
        try { register(); } catch (err) { dbg("menu: " + (err && err.message || err)); }
    }
    var timer = setInterval(function () { tick(); if (window.registerModMenu && window.registerModMenu.__tnQuestHelper) clearInterval(timer); }, 1000);
    tick();
})();
