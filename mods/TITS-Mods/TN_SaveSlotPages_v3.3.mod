Name: Save Slot Pages (second page of save slots)
Author: TN
# TN_SaveSlotPages (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Adds a second page of 14 save slots (Slots 15-28) to the Save Game and Load Game menus.
# Switch pages with the Previous Page / Next Page buttons in the menu's left column, under
# Save Slot Notice (part 9 below; the .js file draws them).
# The left column's player preview drops its minimap on this screen (part 10), so it no longer
# spills over the buttons at the bottom or jumps when a save loads.
# Slots 1-14 are the game's own slots and stay exactly where they are. Slots 15-28 are stored
# the same way the game stores its own (TITS_Slot_14 to TITS_Slot_27, next to the others).
# Needs TN_SaveSlotPages_v3.3.js. Without the .js file every patch below falls back to the
# game's own code, so nothing changes.
# Removing the mod: the game then lists all 28 slots in one long list, and they all still work.
# @@x@@ is a NestPatcher wildcard, so the blocks match the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.
# Part 1 uses a wildcard for the game's save helper name too, since that name can differ between builds.

# SaveSlotPages part 1 of 10: the slot list the menu reads has room for slots 15-28
Replace [main.js]:
@@M@@(@@B@@,JSON.stringify(@@o@@),!1);case 9:@@t@@(@@o@@);case 10:
With:
@@M@@(@@B@@,JSON.stringify(@@o@@),!1);case 9:"function"==typeof window.tnSlotPagesPad&&(@@o@@=window.tnSlotPagesPad(@@o@@));@@t@@(@@o@@);case 10:

# SaveSlotPages part 2 of 10: saving to slot 15-28 keeps the slot list in order
Replace [main.js]:
"string"==typeof(@@u@@=@@t@@.sent)&&@@u@@.length>0&&(@@u@@=JSON.parse(@@u@@)),@@l@@="".concat(@@N@@,"_").concat(@@o@@),@@u@@[@@o@@]=@@i@@
With:
"string"==typeof(@@u@@=@@t@@.sent)&&@@u@@.length>0&&(@@u@@=JSON.parse(@@u@@)),"function"==typeof window.tnSlotPagesPad&&(@@u@@=window.tnSlotPagesPad(@@u@@)),@@l@@="".concat(@@N@@,"_").concat(@@o@@),@@u@@[@@o@@]=@@i@@

# SaveSlotPages part 3 of 10: deleting slot 15-28 keeps the slot list in order too
Replace [main.js]:
return"string"==typeof(@@a@@=@@e@@.sent)&&@@a@@.length>0&&(@@a@@=JSON.parse(@@a@@)),@@n@@="".concat(@@N@@,"_").concat(@@t@@),@@e@@.next=8,@@H@@(@@n@@);case 8:if(!@@a@@){@@e@@.next=12;break}return @@a@@[@@t@@]=@@o@@
With:
return"string"==typeof(@@a@@=@@e@@.sent)&&@@a@@.length>0&&(@@a@@=JSON.parse(@@a@@)),@@n@@="".concat(@@N@@,"_").concat(@@t@@),@@e@@.next=8,@@H@@(@@n@@);case 8:if(!@@a@@){@@e@@.next=12;break}return"function"==typeof window.tnSlotPagesPad&&(@@a@@=window.tnSlotPagesPad(@@a@@)),@@a@@[@@t@@]=@@o@@

# SaveSlotPages part 4 of 10: rebuilding the slot list (after an import) reads slots 15-28 too
Replace [main.js]:
"Refreshing ".concat(@@t@@?"autosave":"save"," summary data.")),@@e@@.next=4,Promise.all((0,@@l@@.Z)(Array(14).keys())
With:
"Refreshing ".concat(@@t@@?"autosave":"save"," summary data.")),@@e@@.next=4,Promise.all((0,@@l@@.Z)(Array(@@t@@?14:"function"==typeof window.tnSlotPagesTotal?window.tnSlotPagesTotal():14).keys())

# SaveSlotPages part 5 of 10: the menu shows one page of slots, numbered 1-14 or 15-28
Replace [main.js]:
this.props.saveData.map((function(@@t@@,@@o@@){return @@l@@.createElement(@@zc@@,(0,@@lh@@.Z)({},@@t@@,{key:@@o@@,displayIdx:@@o@@,
With:
("function"==typeof window.tnSlotPagesView?window.tnSlotPagesView(this.props.saveData):this.props.saveData).map((function(@@t@@,@@o@@){return @@l@@.createElement(@@zc@@,(0,@@lh@@.Z)({},@@t@@,{key:@@o@@,displayIdx:@@o@@+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0),

# SaveSlotPages part 6 of 10: keyboard/controller browsing (left/right) picks the slot on the page shown
Replace [main.js]:
document.getElementById("gameSaveSlot_".concat(@@l@@));if(@@c@@){if(@@c@@.disabled)return this.handleSaveLoadClick(@@l@@-1)
With:
document.getElementById("gameSaveSlot_".concat(@@l@@+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0)));if(@@c@@){if(@@c@@.disabled)return this.handleSaveLoadClick(@@l@@-1+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0))

# SaveSlotPages part 7 of 10: keyboard/controller browsing (up/down), same fix
Replace [main.js]:
document.getElementById("gameSaveSlot_".concat(@@l@@));if(@@c@@){if(@@c@@.disabled)return this.handleSaveLoadClick(@@l@@-1)
With:
document.getElementById("gameSaveSlot_".concat(@@l@@+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0)));if(@@c@@){if(@@c@@.disabled)return this.handleSaveLoadClick(@@l@@-1+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0))

# SaveSlotPages part 8 of 10: the keyboard/controller Save/Delete keys act on the slot on the page shown
Replace [main.js]:
@@a@@.deleteSlot={id:"gameSaveSlotDelete_".concat(@@u@@)},@@a@@.actionSlot={id:"gameSaveSlot_".concat(@@u@@)}
With:
@@a@@.deleteSlot={id:"gameSaveSlotDelete_".concat(@@u@@+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0))},@@a@@.actionSlot={id:"gameSaveSlot_".concat(@@u@@+("function"==typeof window.tnSlotPagesOffset?window.tnSlotPagesOffset():0))}

# SaveSlotPages part 9 of 10: Previous Page / Next Page in the Save/Load menu's left column,
# under Save Slot Notice and above Export Global Data. Hidden for Autosaves and cloud saves.
Replace [main.js]:
@@T@@.push(@@l@@.createElement("div",{key:"exp-global",onClick:function(){return window.ui.showGlobalDataExport()},id:"globalDataExport"
With:
"function"==typeof window.tnSlotPagesSidebar&&@@T@@.push.apply(@@T@@,window.tnSlotPagesSidebar(@@l@@)),@@T@@.push(@@l@@.createElement("div",{key:"exp-global",onClick:function(){return window.ui.showGlobalDataExport()},id:"globalDataExport"

# SaveSlotPages part 10 of 10: no minimap in the Save/Load menu's player preview (left column).
# The map spilled over the Esc / F1 buttons at the bottom and jumped when a save loaded.
# The System and Planet lines stay. Switched off, the game's minimap is back.
Replace [main.js]:
@@l@@.createElement(@@M@@,{microView:!0,preview:!0,activeRoom:@@q@@,roomName:@@U@@,planetName:@@Z@@,systemName:@@z@@}),
With:
("function"==typeof window.tnSlotPagesHideMap&&window.tnSlotPagesHideMap()?null:@@l@@.createElement(@@M@@,{microView:!0,preview:!0,activeRoom:@@q@@,roomName:@@U@@,planetName:@@Z@@,systemName:@@z@@})),
