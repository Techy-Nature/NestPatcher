# TN_QuestHelper (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Codex > Log helpers: a Companions section (crew questlines with "next step" hints), a
# Next Steps page and a Search page over Codex entries, quest log and companion hints.
# Needs TN_QuestHelper_v3.2.js (pages, data and settings). Without the .js both blocks do
# nothing extra and the Log screen is the game's own.
# @@x@@ is a NestPatcher wildcard (one JS identifier), so the blocks survive minifier renames.
#
#   1. The Log screen's menu (Hide Completed / Back) also asks window.tnQuestHelper for its
#      buttons (Companions, Next Steps, Search) before the Back button.
#   2. The end of displayQuestLog appends the Companions section before the "Jump to" list
#      is built, so companion headers show up in it.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# QuestHelper part 1 of 2: Log screen buttons
Rep [main.js]:
"Show log entries for all active and completed quests."),addButton(14,"Back",(function(){return ui.codexBack()})),!0}
W:
"Show log entries for all active and completed quests."),window.tnQuestHelper&&window.tnQuestHelper.logButtons(o,t),addButton(14,"Back",(function(){return ui.codexBack()})),!0}

# QuestHelper part 2 of 2: Companions section at the end of the quest log
Rep [main.js]:
@@b@@("","".concat(@@c@@+=".")),@@d@@()}output("\n\n"),@@ts@@()}
W:
@@b@@("","".concat(@@c@@+=".")),@@d@@()}output("\n\n"),window.tnQuestHelper&&window.tnQuestHelper.logSection(e,t),@@ts@@()}
