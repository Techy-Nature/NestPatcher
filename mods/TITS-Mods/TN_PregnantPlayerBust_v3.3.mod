Name: Pregnant Player Bust (gallery slots)
Author: TN
# TN_PregnantPlayerBust (Modv3.3) - NestPatcher mod (TiTS 0.9.169 / 0.9.170). Desktop and Android.
# Adds two more pages to Steele's own Gallery (tap Steele's portrait, then the arrows):
#   Gallery (Clothed), Gallery (Nude), Gallery (Pregnant), Gallery (Pregnant, Nude).
# Each pregnant page takes a Custom image (Custom > Upload), the same way the game's own
# clothed and nude pages do. TN_PregnantPlayerBust_v3.3.js then shows those pictures once
# Steele's pregnant belly shows.
# Needs TN_PregnantPlayerBust_v3.3.js. Without the .js file (or with the mod switched off)
# Steele's Gallery keeps the game's two pages; the other patches only add the two
# pregnant names to the game's own PC lists, so they change nothing on their own.
# @@x@@ is a NestPatcher wildcard, so the blocks match the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 and 0.9.170 desktop files.

# PregnantPlayerBust part 1 of 7: the pregnant pages belong to Steele (so Custom > Upload shows)
Replace [main.js]:
if(["PC","PC_NUDE"].includes(@@t@@))return"PC";
With:
if(["PC","PC_NUDE","PC_PREG","PC_PREG_NUDE"].includes(@@t@@))return"PC";

# PregnantPlayerBust part 2 of 7: Steele's Gallery lists the pregnant pages too
Replace [main.js]:
@@s@@=["PC","PC_NUDE"],@@r@@=this.props.busts&&1===this.props.busts.length&&@@s@@.includes(this.props.busts[0])?@@s@@:this.props.busts
With:
@@s@@="function"==typeof window.tnPregBustGalleryList?window.tnPregBustGalleryList(["PC","PC_NUDE"]):["PC","PC_NUDE"],@@r@@=this.props.busts&&1===this.props.busts.length&&@@s@@.includes(this.props.busts[0])?@@s@@:this.props.busts

# PregnantPlayerBust part 3 of 7: the Gallery's own page list (arrows) lists them too
Replace [main.js]:
key:"busts",get:function(){var @@e@@=["PC","PC_NUDE"];return(this.props.busts&&1===this.props.busts.length&&@@e@@.includes(this.props.busts[0])?@@e@@:this.props.busts)||[]}
With:
key:"busts",get:function(){var @@e@@="function"==typeof window.tnPregBustGalleryList?window.tnPregBustGalleryList(["PC","PC_NUDE"]):["PC","PC_NUDE"];return(this.props.busts&&1===this.props.busts.length&&@@e@@.includes(this.props.busts[0])?@@e@@:this.props.busts)||[]}

# PregnantPlayerBust part 4 of 7: page titles
Replace [main.js]:
case"PC_NUDE":@@t@@+=" (Nude)"}
With:
case"PC_NUDE":@@t@@+=" (Nude)";break;case"PC_PREG":@@t@@+=" (Pregnant)";break;case"PC_PREG_NUDE":@@t@@+=" (Pregnant, Nude)"}

# PregnantPlayerBust part 5 of 7: no "Default" art choice on the pregnant pages, like Steele's own pages
Replace [main.js]:
key:"bustDefaultOption",get:function(){var @@a@@,@@b@@,@@c@@=this;if(this.ignoreOption)return null;if(["PC","PC_NUDE"].includes(this.busts[this.state.currentIndex]))return null;
With:
key:"bustDefaultOption",get:function(){var @@a@@,@@b@@,@@c@@=this;if(this.ignoreOption)return null;if(["PC","PC_NUDE","PC_PREG","PC_PREG_NUDE"].includes(this.busts[this.state.currentIndex]))return null;

# PregnantPlayerBust part 6 of 7: no "Alternate" art choice on the pregnant pages either
Replace [main.js]:
key:"bustAlternateOption",get:function(){var @@a@@,@@b@@,@@c@@=this;if(this.ignoreOption)return null;if(["PC","PC_NUDE"].includes(this.busts[this.state.currentIndex]))return null;
With:
key:"bustAlternateOption",get:function(){var @@a@@,@@b@@,@@c@@=this;if(this.ignoreOption)return null;if(["PC","PC_NUDE","PC_PREG","PC_PREG_NUDE"].includes(this.busts[this.state.currentIndex]))return null;

# PregnantPlayerBust part 7 of 7: the pregnant portrait gets the same "bust_PC" class as Steele's own portrait
Replace [main.js]:
return"playerBust".concat(["PC","PC_NUDE"].includes(@@s@@)?" bust_PC":"")
With:
return"playerBust".concat(["PC","PC_NUDE","PC_PREG","PC_PREG_NUDE"].includes(@@s@@)?" bust_PC":"")
