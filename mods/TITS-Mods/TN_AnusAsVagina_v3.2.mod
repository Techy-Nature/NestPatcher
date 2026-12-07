# TN_AnusAsVagina (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# If you have no vagina, your anus stands in for one: every scene, sex menu option and
# check that needs a vagina accepts your ass instead. With real vaginas it can join them as an
# extra one (and be bred like one); the pregnancy stays with the ass if you grow or lose one.
#   - pc.hasVagina() is true and pc.vaginas[0] is your ass (same looseness, wetness,
#     capacity), so vaginal scenes open up and run without errors.
#   - Stretching and virginity go to your anus. Vaginal cum stays vaginal: you can get
#     pregnant through it exactly like through a vagina (switchable: ass-only cum).
#   - Text ([pc.vagina], [pc.pussy], [pc.cunt]...) describes your asshole (switchable).
#   - Your gender, pronouns, Appearance screen, saves and transformatives all
#     keep seeing your real genitals: a vagina TF still grows a real vagina. With "Also with
#     real vaginas" off the stand-in steps aside as soon as you have one.
#   - Clit text names your prostate (taint without a cock), womb text a belly; optional
#     natural lube (minimum wetness).
#   - Heat (switch, on): heat and the Heat Cycle perk work with the stand-in, so the ass can
#     go into heat (fertility, lust and tease bonuses) like a pussy, from scenes, the Heat
#     Cycle perk and heat items (Breeder's Bliss, Soak overdose, Laquine Ears).
# Needs TN_AnusAsVagina_v3.2.js (settings: TN Mod Settings / Android Mods > Anus as Vagina,
# saved per save). Without the .js every block falls back to the game's own behaviour.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# AnusAsVagina part 1 of 16: the PC's vaginas and defaultVaginaIndex read through window.tnAV (the virtual vagina is the anus)
Rep [main.js]:
@@e@@.cocks=[],@@e@@.vaginas=[],@@e@@.ass=new @@T@@.@@CR@@(!1),
W:
@@e@@.cocks=[],Object.defineProperty(@@e@@,"vaginas",{enumerable:!0,configurable:!0,get:function(){return window.tnAV?window.tnAV.vags(this):this._tnVag},set:function(tnV){this._tnVag=tnV}}),Object.defineProperty(@@e@@,"defaultVaginaIndex",{enumerable:!0,configurable:!0,get:function(){return window.tnAV?window.tnAV.dvi(this):this._tnDVI},set:function(tnV){this._tnDVI=tnV}}),@@e@@.vaginas=[],@@e@@.ass=new @@T@@.@@CR@@(!1),

# AnusAsVagina part 2 of 16: stretching and virginity: a "vaginal" stretch on the stand-in stretches the anus (anal text, anal virginity)
Rep [main.js]:
if(-1===@@e@@)@@o@@=this.analCapacity(),@@a@@=this.ass;else{
W:
if(window.tnAV&&window.tnAV.isStandIn(this,@@e@@)&&(@@e@@=-1),-1===@@e@@)@@o@@=this.analCapacity(),@@a@@=this.ass;else{

# AnusAsVagina part 3 of 16: with "Womb pregnancy" off, cum in the stand-in goes to the ass instead
# (anal fill, anal pregnancy only); on (default) it is vaginal cum and can make you pregnant.
# Only the stand-in's own slot is redirected: cum in a real vagina stays where it is.
Rep [main.js]:
var @@n@@=@@e@@?Math.max(@@e@@.cumQ(),@@o@@?1e5:0):0;if(window.mimbraneFeed("vagina"),this.loadIn(@@e@@,@@t@@,@@n@@)
W:
if(window.tnAV&&window.tnAV.analOnly(this,@@t@@))return this.loadInAss(@@e@@,@@o@@);var @@n@@=@@e@@?Math.max(@@e@@.cumQ(),@@o@@?1e5:0):0;if(window.mimbraneFeed("vagina"),this.loadIn(@@e@@,@@t@@,@@n@@)


# AnusAsVagina part 4 of 16: text: [pc.vagina], [pc.pussy], [pc.cunt] and friends describe the anus
Rep [main.js]:
{key:"anyVaginaDescript",value:function(@@e@@){
W:
{key:"anyVaginaDescript",value:function(@@e@@){if(window.tnAV){var tnT=window.tnAV.text(this,@@e@@,!1);if(null!=tnT)return tnT}

# AnusAsVagina part 5 of 16: text: the noun forms ([pc.vaginaNoun], [pc.pussySimple]...) describe the anus
Rep [main.js]:
{key:"vaginaNoun2",value:function(@@e@@){
W:
{key:"vaginaNoun2",value:function(@@e@@){if(window.tnAV){var tnT=window.tnAV.text(this,@@e@@,arguments.length>1&&!0===arguments[1]);if(null!=tnT)return tnT}

# AnusAsVagina part 6 of 16: saving writes the real genitals
Rep [main.js]:
{key:"getSaveObject",value:function(){this.preSave();var @@t@@={};
W:
{key:"getSaveObject",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(tnAVf,this,arguments);this.preSave();var @@t@@={};

# AnusAsVagina part 7 of 16: loading reads the real genitals
Rep [main.js]:
{key:"loadSaveObject",value:function(@@e@@){var @@t@@=@@e@@;for(var @@o@@ in(
W:
{key:"loadSaveObject",value:function tnAVf(@@e@@){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(tnAVf,this,arguments);var @@t@@=@@e@@;for(var @@o@@ in(

# AnusAsVagina part 8 of 16: items (transformatives) see the real genitals, so a vagina TF still grows a real one
Rep [main.js]:
var @@o@@=@@e@@.useFunction(@@t@@,this._owner);
W:
var @@o@@=window.tnAV?window.tnAV.real(@@e@@.useFunction,@@e@@,[@@t@@,this._owner]):@@e@@.useFunction(@@t@@,this._owner);

# AnusAsVagina part 9 of 16: the Appearance screen describes the real genitals
Rep [main.js]:
function @@sL@@(@@e@@){var @@t@@="";window.creature=@@e@@;var @@o@@=@@e@@===pc;
W:
function @@sL@@(@@e@@){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(@@sL@@,this,arguments);var @@t@@="";window.creature=@@e@@;var @@o@@=@@e@@===pc;

# AnusAsVagina part 10 of 16: these Creature methods run on the real genitals
# (gender, pronouns, femininity, genital TFs, status ticks; heat too while "Heat" is off)
Rep [main.js]:
{key:"isMale",value:function(){
W:
{key:"isMale",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"isFemale",value:function(){
W:
{key:"isFemale",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"isHerm",value:function(){return thi
W:
{key:"isHerm",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);return thi
Rep [main.js]:
{key:"sex",value:function(){
W:
{key:"sex",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"rawmf",value:function(){
W:
{key:"rawmf",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"rawmfn",value:function(){
W:
{key:"rawmfn",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"femininityMax",value:function(){
W:
{key:"femininityMax",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"femininityMin",value:function(){
W:
{key:"femininityMin",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"canHeat",value:function(){
W:
{key:"canHeat",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this)&&!window.tnAV.heatOn())return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"resetDefaultGenitalia",value:function(){
W:
{key:"resetDefaultGenitalia",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"createVagina",value:function(){
W:
{key:"createVagina",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"removeVagina",value:function(){
W:
{key:"removeVagina",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"removeVaginas",value:function(){
W:
{key:"removeVaginas",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"removeJunk",value:function(@@p0@@,@@p1@@,@@p2@@){
W:
{key:"removeJunk",value:function tnAVf(@@p0@@,@@p1@@,@@p2@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"shiftVagina",value:function(){
W:
{key:"shiftVagina",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"copyVagina",value:function(@@p0@@,@@p1@@){
W:
{key:"copyVagina",value:function tnAVf(@@p0@@,@@p1@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"setNewVaginaValues",value:function(){
W:
{key:"setNewVaginaValues",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"validate",value:function(){Array
W:
{key:"validate",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);Array
Rep [main.js]:
{key:"updateVaginaStretch",value:function(@@p0@@,@@p1@@){
W:
{key:"updateVaginaStretch",value:function tnAVf(@@p0@@,@@p1@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"updateStatusEffects",value:function(@@p0@@,@@p1@@){
W:
{key:"updateStatusEffects",value:function tnAVf(@@p0@@,@@p1@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"createVaginaLockedMessage",value:function(){
W:
{key:"createVaginaLockedMessage",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"vaginaTypeUnlocked",value:function(@@p0@@,@@p1@@){
W:
{key:"vaginaTypeUnlocked",value:function tnAVf(@@p0@@,@@p1@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);

# AnusAsVagina part 11 of 16: clit text for the stand-in names your prostate (or taint)
# with "Describe it as your asshole" on. [pc.clit], [pc.clitNoun], [pc.clits]...
Rep [main.js]:
{key:"clitsDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:-1,@@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];
W:
{key:"clitsDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:-1,@@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(window.tnAV){var tnT=window.tnAV.clitText(this,@@e@@,@@t@@);if(null!=tnT)return tnT}
Rep [main.js]:
{key:"clitDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:-1,@@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];
W:
{key:"clitDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:-1,@@t@@=arguments.length>1&&void 0!==arguments[1]&&arguments[1];if(window.tnAV){var tnT=window.tnAV.clitText(this,@@e@@,@@t@@);if(null!=tnT)return tnT}

# AnusAsVagina part 12 of 16: womb text ([pc.womb]) for a pregnancy carried in the stand-in
Rep [main.js]:
{key:"wombDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0,@@t@@=[];
W:
{key:"wombDescript",value:function(){var @@e@@=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0,@@t@@=[];if(window.tnAV){var tnT=window.tnAV.wombText(this,@@e@@);if(null!=tnT)return tnT}

# AnusAsVagina part 13 of 16: natural lube: the stand-in's wetness gets the minimum set in the
# menu (0 = off). Vagina/ass wetness() ends here; only the PC's ass is touched.
Rep [main.js]:
"AdjiteSolidRingPiercing"===this.clitPiercing.getClassName()&&(@@t@@+=.15),Math.max(0,@@t@@)}},{key:"looseness"
W:
"AdjiteSolidRingPiercing"===this.clitPiercing.getClassName()&&(@@t@@+=.15),window.tnAV?window.tnAV.wet(this,Math.max(0,@@t@@)):Math.max(0,@@t@@)}},{key:"looseness"

# AnusAsVagina part 14 of 16: heat: the status tick ends Heat when you have no vagina (it runs on
# the real genitals); with "Heat" on (default) the stand-in counts, so heat lasts its time
# (and "every vagina is pregnant", which ends heat, is counted with the stand-in too)
Rep [main.js]:
case"Heat":(!this.hasVagina()||this.fertility()<=0)&&(@@g@@=!0),@@o@@&&@@g@@?AddLogEvent("You feel a little more calm and rational now that <b>your heat has ended.</b>","passive",@@E@@):this.isFullyWombPregnant()&&@@p@@.push(this.clearHeat);
W:
case"Heat":(!(this.hasVagina()||window.tnAV&&window.tnAV.heatHere(this))||this.fertility()<=0)&&(@@g@@=!0),@@o@@&&@@g@@?AddLogEvent("You feel a little more calm and rational now that <b>your heat has ended.</b>","passive",@@E@@):(window.tnAV&&window.tnAV.heatHere(this)?window.tnAV.unheld(this.isFullyWombPregnant,this):this.isFullyWombPregnant())&&@@p@@.push(this.clearHeat);

# AnusAsVagina part 15 of 16: the Heat Cycle perk: with "Heat" on it sees the stand-in (cycles
# continue, a pregnancy in it pauses them); off, it sees your real genitals like the rest
Rep [main.js]:
{key:"updateHeatPerk",value:function(@@e@@,@@t@@){
W:
{key:"updateHeatPerk",value:function tnAVf(@@e@@,@@t@@){if(window.tnAV&&window.tnAV.need(this)&&!window.tnAV.heatOn())return window.tnAV.real(tnAVf,this,arguments);

# AnusAsVagina part 16 of 16: Laquine Ears (its effects run in the status tick, on the real
# genitals): with "Heat" on, the two heat effects may also pick a vagina-less PC's stand-in.
# (Breeder's Bliss is handled in the .js: with "Heat" on it runs with the stand-in visible.)
Rep [main.js]:
@@e@@.hasVagina()&&!@@e@@.isFullyWombPregnant()&&@@e@@.fertility()>0&&@@n@@.push(12),
W:
(window.tnAV&&window.tnAV.heatHere(@@e@@)?!window.tnAV.unheld(@@e@@.isFullyWombPregnant,@@e@@):@@e@@.hasVagina()&&!@@e@@.isFullyWombPregnant())&&@@e@@.fertility()>0&&@@n@@.push(12),
Rep [main.js]:
@@e@@.hasVagina()&&!@@e@@.isFullyWombPregnant()&&@@e@@.fertility()>0&&!@@e@@.inHeat()&&@@r@@.push(7)
W:
(window.tnAV&&window.tnAV.heatHere(@@e@@)?!window.tnAV.unheld(@@e@@.isFullyWombPregnant,@@e@@):@@e@@.hasVagina()&&!@@e@@.isFullyWombPregnant())&&@@e@@.fertility()>0&&!@@e@@.inHeat()&&@@r@@.push(7)
