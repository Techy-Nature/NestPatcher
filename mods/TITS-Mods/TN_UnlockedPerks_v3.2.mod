# TN_UnlockedPerks (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Lifts the level-up limits, like the old Flash save-editor days:
#   - Both abilities: take both Special Abilities at every level instead of one of two.
#   - All classes: the Abilities tab lists every class's abilities (your own class first),
#     and the Perks tab every class's perks, granted at their level like your own.
#     Perks that several classes share (Second Attack, Heroic Reserves...) show once.
#   - Class attacks: the class-locked attacks (Headbutt, Paralyzing Shock, Flash Grenade,
#     Pocket Sand, Force Darts) for every class, and Desperation, Die Another Day and
#     Unnatural Reserves trigger for any class that has them.
#   - The Stats > Perks list shows perks from other classes (the game only listed your own).
# Needs TN_UnlockedPerks_v3.2.js (settings: TN Mod Settings / Android Mods > Unlocked Perks,
# saved on this device for every save; Both abilities on to start, the rest off).
# Without the .js every block falls back to the game's own behaviour.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# UnlockedPerks part 1 of 10: the list of choosable abilities
Rep [main.js]:
{key:"getClassAbilities",value:function(@@e@@){return(0,@@Hy@@.Z)(this,@@im@@).filter((function(@@t@@){return!@@t@@.autoGained&&@@t@@.classLimit===@@e@@}))}}
W:
{key:"getClassAbilities",value:function(@@e@@){var tnL=(0,@@Hy@@.Z)(this,@@im@@);return window.tnUP?window.tnUP.abilities(tnL,@@e@@):tnL.filter((function(@@t@@){return!@@t@@.autoGained&&@@t@@.classLimit===@@e@@}))}}

# UnlockedPerks part 2 of 10: the other ability of a level isn't greyed out
Rep [main.js]:
if(@@o@@.some((function(@@t@@){return @@t@@.levelLimit===@@e@@.levelLimit&&@@t@@.perkName!==@@e@@.perkName})))return!0}return @@e@@.levelLimit>this.character.level}
W:
if(!(window.tnUP&&window.tnUP.both())&&@@o@@.some((function(@@t@@){return @@t@@.levelLimit===@@e@@.levelLimit&&@@t@@.perkName!==@@e@@.perkName})))return!0}return @@e@@.levelLimit>this.character.level}

# UnlockedPerks part 3 of 10: picking a second ability at the same level adds it (a second tap un-picks)
Rep [main.js]:
if(!@@o@@.some((function(@@t@@){return @@t@@.levelLimit===@@e@@.levelLimit}))){var @@a@@=this.state.newAbilities;
W:
if(window.tnUP&&window.tnUP.both()){if(!@@o@@.some((function(@@t@@){return @@t@@.perkName===@@e@@.perkName})))this.setState({newAbilities:window.tnUP.toggle(this.state.newAbilities,@@e@@)})}else if(!@@o@@.some((function(@@t@@){return @@t@@.levelLimit===@@e@@.levelLimit}))){var @@a@@=this.state.newAbilities;

# UnlockedPerks part 4 of 10: Accept - extra picks don't push the class perk count below 0,
# and other classes' perks are granted at their level
Rep [main.js]:
@@t@@.applyTo(@@e@@.character),@@e@@.character.unclaimedClassPerks--})),@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&@@t@@.classLimit===@@e@@.character.characterClass&&
W:
@@t@@.applyTo(@@e@@.character),@@e@@.character.unclaimedClassPerks=window.tnUP?Math.max(0,@@e@@.character.unclaimedClassPerks-1):@@e@@.character.unclaimedClassPerks-1})),@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&(window.tnUP?window.tnUP.classOk(@@t@@,@@e@@.character,@@fm@@.perkList):@@t@@.classLimit===@@e@@.character.characterClass)&&

# UnlockedPerks part 5 of 10: the "Perks Gained" list on the level-up screen
Rep [main.js]:
{key:"newAbilitiesUnlocked",value:function(){var @@e@@=this,@@t@@=@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&@@t@@.classLimit===@@e@@.character.characterClass&&
W:
{key:"newAbilitiesUnlocked",value:function(){var @@e@@=this,@@t@@=@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&(window.tnUP?window.tnUP.classOk(@@t@@,@@e@@.character,@@fm@@.perkList):@@t@@.classLimit===@@e@@.character.characterClass)&&

# UnlockedPerks part 6 of 10: the Perks tab lists every class's perks
Rep [main.js]:
{key:"perks",get:function(){var @@e@@=this;return groupBy(@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&@@t@@.classLimit===@@e@@.character.characterClass})),"levelLimit")}}
W:
{key:"perks",get:function(){var @@e@@=this;return groupBy(@@fm@@.perkList.filter((function(@@t@@){return @@t@@.autoGained&&(window.tnUP?window.tnUP.classOk(@@t@@,@@e@@.character,@@fm@@.perkList):@@t@@.classLimit===@@e@@.character.characterClass)})),"levelLimit")}}

# UnlockedPerks part 7 of 10: class-locked attacks (Headbutt, P. Shock, F. Grenade, P. Sand, Force Darts)
Rep [main.js]:
(-1===this.RequiresClass||@@e@@.characterClass===this.RequiresClass)
W:
(-1===this.RequiresClass||@@e@@.characterClass===this.RequiresClass||!!(window.tnUP&&window.tnUP.attacks(@@e@@)))

# UnlockedPerks part 8 of 10: Desperation and Die Another Day for any class with the perk
Rep [main.js]:
if((pc.characterClass===GLOBAL.CLASS_SMUGGLER?(pc.hasPerk("Desperation")
W:
if(((window.tnUP?window.tnUP.isClass(pc,GLOBAL.CLASS_SMUGGLER):pc.characterClass===GLOBAL.CLASS_SMUGGLER)&&(pc.hasPerk("Desperation")

# UnlockedPerks part 9 of 10: Unnatural Reserves for any class with the perk
# (the Smuggler/Psionic either-or becomes two separate checks; the result was unused)
Rep [main.js]:
):pc.characterClass===GLOBAL.CLASS_PSIONIC&&pc.hasPerk("Unnatural Reserves")&&
W:
),(window.tnUP?window.tnUP.isClass(pc,GLOBAL.CLASS_PSIONIC):pc.characterClass===GLOBAL.CLASS_PSIONIC)&&pc.hasPerk("Unnatural Reserves")&&

# UnlockedPerks part 10 of 10: Stats > Perks shows owned perks from other classes
Rep [main.js]:
{key:"classPerks",get:function(){var @@e@@=this,@@t@@=@@fm@@.perkList.filter((function(@@t@@){return @@t@@.classLimit===@@e@@.props.characterClass}));
W:
{key:"classPerks",get:function(){var @@e@@=this,@@t@@=@@fm@@.perkList.filter((function(@@t@@){return window.tnUP?window.tnUP.sheetOk(@@t@@,@@e@@.props.characterClass,@@fm@@.perkList):@@t@@.classLimit===@@e@@.props.characterClass}));
