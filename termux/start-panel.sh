#!/data/data/com.termux/files/usr/bin/bash
# Starts the NestPatcher control panel (the GUI Patcher) in Termux and opens it in your browser,
# so you can make a Linux AppImage or a signed macOS app of desktop TiTS from a phone or tablet.
#
#   bash termux/start-panel.sh                       start the panel
#   bash termux/start-panel.sh ~/storage/downloads/TiTS-0.9.169-win.zip
#                                                    first unzip that desktop game into Termux's
#                                                    home, then start the panel
#
# Run it from anywhere; it finds the repo from where this file is. Needs: pkg install nodejs unzip
# Settings and the default nestmods folder go in ~/NestPatcher-panel (NESTPATCHER_HOME changes it).
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
PANEL_HOME="${NESTPATCHER_HOME:-$HOME/NestPatcher-panel}"

if ! command -v node > /dev/null 2>&1; then
    echo "STOP: Node.js is missing. Install it with:  pkg install nodejs"
    exit 1
fi
if [ ! -f "$REPO/src/main.js" ] || [ ! -f "$REPO/loader/install.js" ]; then
    echo "STOP: $REPO doesn't look like the NestPatcher repo (src/main.js or loader/install.js missing)."
    echo "Update it first:  cd \"$REPO\" && git pull"
    exit 1
fi

if [ -n "$1" ]; then
    if [ ! -f "$1" ]; then echo "STOP: no file at $1"; exit 1; fi
    if ! command -v unzip > /dev/null 2>&1; then echo "STOP: unzip is missing. Install it with:  pkg install unzip"; exit 1; fi
    name="$(basename "$1")"; name="${name%.zip}"
    # Termux's own home, never shared storage or an SD card: those drop files the game needs
    # (snapshot_blob.bin, v8_context_snapshot.bin) and the Linux build's program permissions.
    dest="$HOME/$name"
    if [ -e "$dest" ]; then
        echo "$dest is already there, so it is used as it is. (Delete it first for a fresh copy.)"
    else
        echo "Unzipping $1 into $dest ..."
        mkdir -p "$dest"
        unzip -q "$1" -d "$dest"
    fi
    res="$(find "$dest" -maxdepth 3 -type d -name resources | head -n 1)"
    if [ -n "$res" ]; then
        echo ""
        echo "Game folder (paste it into the panel's Setup tab if it isn't listed):"
        echo "  $(dirname "$res")"
        echo ""
    else
        echo "WARNING: no resources folder found in $dest. Is that the desktop (Windows or Linux) TiTS zip?"
    fi
fi

mkdir -p "$PANEL_HOME"
export NESTPATCHER_HOME="$PANEL_HOME"
export NESTPATCHER_KIND="${NESTPATCHER_KIND:-linux}"
export NESTPATCHER_TERMUX_PANEL=1
echo "Starting the NestPatcher panel. If no browser opens, copy the http://127.0.0.1 line below into one."
exec node "$REPO/src/main.js" --gui
