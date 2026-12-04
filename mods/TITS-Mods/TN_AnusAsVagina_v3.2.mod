# TN_AnusAsVagina (Modv3.2) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# If you have no vagina, your anus stands in for one: every scene, sex menu option and
# check that needs a vagina accepts your ass instead.
#   - pc.hasVagina() is true and pc.vaginas[0] is your ass (same looseness, wetness,
#     capacity), so vaginal scenes open up and run without errors.
#   - Stretching and virginity go to your anus; cum goes to your ass (anal fill, and anal
#     pregnancy where the father can do that). No womb pregnancy without a real vagina.
#   - Text ([pc.vagina], [pc.pussy], [pc.cunt]...) describes your asshole (switchable).
#   - Your gender, pronouns, Appearance screen, saves, pregnancies and transformatives all
#     keep seeing your real genitals: a vagina TF still grows a real vagina, and as soon as
#     you have one the stand-in steps aside.
# Needs TN_AnusAsVagina_v3.2.js (settings: TN Mod Settings / Android Mods > Anus as Vagina,
# saved per save). Without the .js every block falls back to the game's own behaviour.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# AnusAsVagina part 1 of 10: the PC's vaginas and defaultVaginaIndex read through window.tnAV (the virtual vagina is the anus)
Rep [main.js]:
@@e@@.cocks=[],@@e@@.vaginas=[],@@e@@.ass=new @@T@@.@@CR@@(!1),
W:
@@e@@.cocks=[],Object.defineProperty(@@e@@,"vaginas",{enumerable:!0,configurable:!0,get:function(){return window.tnAV?window.tnAV.vags(this):this._tnVag},set:function(tnV){this._tnVag=tnV}}),Object.defineProperty(@@e@@,"defaultVaginaIndex",{enumerable:!0,configurable:!0,get:function(){return window.tnAV?window.tnAV.dvi(this):this._tnDVI},set:function(tnV){this._tnDVI=tnV}}),@@e@@.vaginas=[],@@e@@.ass=new @@T@@.@@CR@@(!1),

# AnusAsVagina part 2 of 10: stretching and virginity: a "vaginal" stretch on the stand-in stretches the anus (anal text, anal virginity)
Rep [main.js]:
if(-1===@@e@@)@@o@@=this.analCapacity(),@@a@@=this.ass;else{
W:
if(window.tnAV&&window.tnAV.need(this)&&@@e@@>=0&&(@@e@@=-1),-1===@@e@@)@@o@@=this.analCapacity(),@@a@@=this.ass;else{

# AnusAsVagina part 3 of 10: cum in the stand-in goes to the ass (anal fill, anal pregnancy where the father allows it)
Rep [main.js]:
var @@n@@=@@e@@?Math.max(@@e@@.cumQ(),@@o@@?1e5:0):0;if(window.mimbraneFeed("vagina"),
W:
if(window.tnAV&&window.tnAV.need(this))return this.loadInAss(@@e@@,@@o@@);var @@n@@=@@e@@?Math.max(@@e@@.cumQ(),@@o@@?1e5:0):0;if(window.mimbraneFeed("vagina"),

# AnusAsVagina part 4 of 10: text: [pc.vagina], [pc.pussy], [pc.cunt] and friends describe the anus
Rep [main.js]:
{key:"anyVaginaDescript",value:function(@@e@@){
W:
{key:"anyVaginaDescript",value:function(@@e@@){if(window.tnAV){var tnT=window.tnAV.text(this,@@e@@,!1);if(null!=tnT)return tnT}

# AnusAsVagina part 5 of 10: text: the noun forms ([pc.vaginaNoun], [pc.pussySimple]...) describe the anus
Rep [main.js]:
{key:"vaginaNoun2",value:function(@@e@@){
W:
{key:"vaginaNoun2",value:function(@@e@@){if(window.tnAV){var tnT=window.tnAV.text(this,@@e@@,arguments.length>1&&!0===arguments[1]);if(null!=tnT)return tnT}

# AnusAsVagina part 6 of 10: saving writes the real genitals
Rep [main.js]:
{key:"getSaveObject",value:function(){this.preSave();var @@t@@={};
W:
{key:"getSaveObject",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(tnAVf,this,arguments);this.preSave();var @@t@@={};

# AnusAsVagina part 7 of 10: loading reads the real genitals
Rep [main.js]:
{key:"loadSaveObject",value:function(@@e@@){var @@t@@=@@e@@;for(var @@o@@ in(
W:
{key:"loadSaveObject",value:function tnAVf(@@e@@){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(tnAVf,this,arguments);var @@t@@=@@e@@;for(var @@o@@ in(

# AnusAsVagina part 8 of 10: items (transformatives) see the real genitals, so a vagina TF still grows a real one
Rep [main.js]:
var @@o@@=@@e@@.useFunction(@@t@@,this._owner);
W:
var @@o@@=window.tnAV?window.tnAV.real(@@e@@.useFunction,@@e@@,[@@t@@,this._owner]):@@e@@.useFunction(@@t@@,this._owner);

# AnusAsVagina part 9 of 10: the Appearance screen describes the real genitals
Rep [main.js]:
function @@sL@@(@@e@@){var @@t@@="";window.creature=@@e@@;var @@o@@=@@e@@===pc;
W:
function @@sL@@(@@e@@){if(window.tnAV&&window.tnAV.need(window.pc))return window.tnAV.real(@@sL@@,this,arguments);var @@t@@="";window.creature=@@e@@;var @@o@@=@@e@@===pc;

# AnusAsVagina part 10 of 10: these Creature methods run on the real genitals
# (gender, pronouns, femininity, heat, genital TFs, pregnancy, status ticks)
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
{key:"canHeat",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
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
{key:"isPregnant",value:function(){var @@v1@@
W:
{key:"isPregnant",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);var @@v1@@
Rep [main.js]:
{key:"isFullyWombPregnant",value:function(){
W:
{key:"isFullyWombPregnant",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"totalWombPregnancies",value:function(){
W:
{key:"totalWombPregnancies",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"findEmptyPregnancySlot",value:function(@@p0@@){
W:
{key:"findEmptyPregnancySlot",value:function tnAVf(@@p0@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"findUsedPregnancySlot",value:function(@@p0@@){
W:
{key:"findUsedPregnancySlot",value:function tnAVf(@@p0@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"tryKnockUp",value:function(@@p0@@){var @@v1@@=argu
W:
{key:"tryKnockUp",value:function tnAVf(@@p0@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);var @@v1@@=argu
Rep [main.js]:
{key:"createVaginaLockedMessage",value:function(){
W:
{key:"createVaginaLockedMessage",value:function tnAVf(){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
Rep [main.js]:
{key:"vaginaTypeUnlocked",value:function(@@p0@@,@@p1@@){
W:
{key:"vaginaTypeUnlocked",value:function tnAVf(@@p0@@,@@p1@@){if(window.tnAV&&window.tnAV.need(this))return window.tnAV.real(tnAVf,this,arguments);
