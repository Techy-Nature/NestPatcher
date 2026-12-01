# TN_TITSI (Modv3.1) - NestPatcher mod (TiTS 0.9.169). Desktop and Android.
# Brands the patched game as TITSI (TITS Improvements):
#   - The title screen shows TITSI / TITS Improvements under the game's logo. The
#     logo, Fenoxo's credit line and the age warning stay as they are.
#   - The window title (desktop) is "TITSI (TITS Improvements)".
#   - The Credits screen gets a "TITSI (TITS Improvements)" section after the
#     game's own developers, guest writers, artists, coders and mentions, with
#     Nest and Claude. Every original credit and backer list stays as it was.
# Saves are not touched: the game's save storage keeps its own name, so your saves
# and imports work exactly as before.
# The Android app name (the label under the icon) is not in the game files. Run
# TN_AppName_v3.1.py before packing the APK; see TITSI.md.
# @@x@@ is a NestPatcher wildcard, so each block matches the PC and Android builds.
# Written by Claude at TechyNest's behest. Checked against the 0.9.169 desktop files.

# TITSI part 1 of 4: the title under the logo on the title screen
Rep [main.js]:
@@t@@+="</button>",@@t@@+=""!==@@e@@?textify(
W:
@@t@@+="</button>",@@t@@+='<div class="titsiTitle" style="text-align:center;margin:0.3em 0 0.6em 0;"><div style="font-size:2.4em;font-weight:900;letter-spacing:0.12em;line-height:1.1;">TITSI</div><div style="font-size:1.1em;opacity:0.85;">TITS Improvements</div></div>',@@t@@+=""!==@@e@@?textify(

# TITSI part 2 of 4: the TITSI team for the Credits screen (Nest and Claude)
Rep [main.js]:
JSON.parse('{"developers":[{"name":"Fenoxo","desc":"Lord Smutfiend"
W:
JSON.parse('{"titsiTeam":[{"name":"Nest (Techy-Nest)","desc":"Made TITSI (TITS Improvements): the TN mod pack and NestPatcher.","linkText":"Techy-Nature on GitHub","linkUri":"https://github.com/Techy-Nature/NestPatcher","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2Ij4gPHJlY3Qgd2lkdGg9IjI1NiIgaGVpZ2h0PSIyNTYiIHJ4PSI0OCIgZmlsbD0iIzFiMWQyNCIvPiA8ZWxsaXBzZSBjeD0iMTI4IiBjeT0iMTQwIiByeD0iODgiIHJ5PSIyMiIgZmlsbD0iI2E4NzQzZiIvPiA8ZWxsaXBzZSBjeD0iMTI4IiBjeT0iMTQwIiByeD0iNjgiIHJ5PSIxMyIgZmlsbD0iIzNlMjcxNCIvPiA8Y2xpcFBhdGggaWQ9InZhbmUiPjxwYXRoIGQ9Ik0xNzAsMTUwIEMxNTYsMTEyIDE3Niw3MCAyMTQsNDAgQzIyNCw4MiAyMDgsMTI0IDE3MCwxNTAgWiIvPjwvY2xpcFBhdGg+IDxwYXRoIGQ9Ik0xNzAsMTUwIEMxNTYsMTEyIDE3Niw3MCAyMTQsNDAgQzIyNCw4MiAyMDgsMTI0IDE3MCwxNTAgWiIgZmlsbD0iI2M5OGY1NSIvPiA8cGF0aCBkPSJNMTUxLjcsMTE0LjggTDIwNy43LDEzNi44IE0xNTcuOCw5OS40IEwyMTMuOCwxMjEuNCBNMTY0LjAsODQuMCBMMjIwLjAsMTA2LjAgTTE3MC4yLDY4LjYgTDIyNi4yLDkwLjYgTTE3Ni4zLDUzLjIgTDIzMi4zLDc1LjIiIGNsaXAtcGF0aD0idXJsKCN2YW5lKSIgc3Ryb2tlPSIjMTExMTExIiBzdHJva2Utd2lkdGg9IjciIGZpbGw9Im5vbmUiLz4gPHBhdGggZD0iTTE3MSwxNTIgTDIwOSw1MCIgc3Ryb2tlPSIjZWFkN2I1IiBzdHJva2Utd2lkdGg9IjMuNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWxsPSJub25lIi8+IDxwYXRoIGQ9Ik00MCwxNDAgQzQyLDE5OCA4NCwyMjIgMTI4LDIyMiBDMTcyLDIyMiAyMTQsMTk4IDIxNiwxNDAgQzIwMCwxNTYgMTY4LDE2MiAxMjgsMTYyIEM4OCwxNjIgNTYsMTU2IDQwLDE0MCBaIiBmaWxsPSIjN2E0YzIyIi8+IDxwYXRoIGQ9Ik01NCwxNzIgQzkyLDE4OCAxNTAsMTkyIDIwNCwxNjYgTTYyLDE5NCBDMTAwLDIwOCAxNTgsMjA4IDE5NCwxOTAgTTkyLDIxMiBDMTIwLDIxOCAxNDYsMjE2IDE2OCwyMTAiIHN0cm9rZT0iI2I4ODU0YSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz4gPHBhdGggZD0iTTY4LDE2MCBDOTYsMTc2IDExNiwxOTYgMTE2LDIxNiBNMTg4LDE2MCBDMTY2LDE4MCAxNTIsMTk2IDE1MCwyMTQgTTEyMCwxNjQgQzEzOCwxNzggMTU0LDE4NCAxNzYsMTgyIiBzdHJva2U9IiM0ZTMwMTUiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWxsPSJub25lIi8+IDxwYXRoIGQ9Ik00MCwxNDAgQzU2LDE1NiA4OCwxNjIgMTI4LDE2MiBDMTY4LDE2MiAyMDAsMTU2IDIxNiwxNDAiIHN0cm9rZT0iI2I4ODU0YSIgc3Ryb2tlLXdpZHRoPSI3IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz4gPHBhdGggZD0iTTMwLDEyOCBMNjYsMTUwIE00NCwxNTggTDI0LDE1MCBNMjI2LDEyOCBMMTkyLDE1MiBNMjE0LDE1OCBMMjM0LDE1MCBNOTYsMTI0IEw4MCwxMTQiIHN0cm9rZT0iIzlhNjczNSIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiLz4gPC9zdmc+"},{"name":"Claude (Anthropic)","desc":"Helped Nest write, fix and test the TITSI mods and NestPatcher.","img":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2Ij48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgcng9IjQ4IiBmaWxsPSIjMWIxZDI0Ii8+PHBhdGggZD0iTTEyOCAzNCBDMTM2IDkyIDE2NCAxMjAgMjIyIDEyOCBDMTY0IDEzNiAxMzYgMTY0IDEyOCAyMjIgQzEyMCAxNjQgOTIgMTM2IDM0IDEyOCBDOTIgMTIwIDEyMCA5MiAxMjggMzQgWiIgZmlsbD0iI2Q5Nzc1NyIvPjxwYXRoIGQ9Ik0xOTAgNDQgQzE5MyA2MCAyMDAgNjcgMjE2IDcwIEMyMDAgNzMgMTkzIDgwIDE5MCA5NiBDMTg3IDgwIDE4MCA3MyAxNjQgNzAgQzE4MCA2NyAxODcgNjAgMTkwIDQ0IFoiIGZpbGw9IiNmMGM5YTgiLz48L3N2Zz4="}],"developers":[{"name":"Fenoxo","desc":"Lord Smutfiend"

# TITSI part 3 of 4: show that team after the game's own credits, before the backers
Rep [main.js]:
this.renderDeveloperType("Notable Mentions","notableMentions"),@@l@@.createElement("br",null)
W:
this.renderDeveloperType("Notable Mentions","notableMentions"),@@l@@.createElement("br",null),this.renderDeveloperType("TITSI (TITS Improvements)","titsiTeam"),@@l@@.createElement("br",null)

# TITSI part 4 of 4: the window title (desktop) and page title
Add Javascript:
(function () {
  var name = "TITSI (TITS Improvements)";
  function setTitle() { if (document.title !== name) document.title = name; }
  setTitle();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setTitle);
  window.addEventListener("load", setTitle);
})();
