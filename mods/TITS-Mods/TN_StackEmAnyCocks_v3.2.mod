Name: Stack 'Em: Any Three Cocks
Author: Neston
# v3.2 (2026-12-04): Zheng Shi's Rat's Raiders "Stack 'Em" scene (after you beat the rat trio)
#   used to need three cocks longer than 12 inches each. Now any three cocks will do, of any
#   size. The scene itself already uses your first three cocks whatever their size, so nothing
#   else changes. Also rewords the three lines that talked about "well-endowed" and "sizeable"
#   dicks so they fit a Steele with small ones.
#   This is the only cock-count check in the game's wild encounters. For the other female
#   enemies, see TN_WildDoubleDick_v3.2.js. The needles skip minified names, so they should
#   match PC and Android.

Replace [content_zhengshi.js]:
.value.cLength()>12&&++
With:
.value&&++

Replace [content_zhengshi.js]:
You’ve probably got the length to make it work!
With:
You’ve got the dicks to make it work!

Replace [content_zhengshi.js]:
 three well-endowed dicks. There are 
With:
 three dicks. There are 

Replace [content_zhengshi.js]:
You need three sizeable dicks swinging
With:
You need three dicks swinging
