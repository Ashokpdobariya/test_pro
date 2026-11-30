#!/usr/bin/env bash
# Desktop ane Ubuntu Applications menu ma KhataDesk no icon banavva mate

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DESKTOP_DIR="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
APP_MENU_DIR="$HOME/.local/share/applications"

mkdir -p "$APP_MENU_DIR"

DESKTOP_FILE_CONTENT="[Desktop Entry]
Version=1.0
Type=Application
Name=KhataDesk
Comment=Local Khatabook Application
Exec="$ROOT_DIR/run_ubuntu.sh"
Path=$ROOT_DIR
Icon=accessories-calculator
Terminal=false
Categories=Office;Finance;
StartupNotify=true
"

# Save to ~/.local/share/applications so it appears in Ubuntu App Launcher
echo "$DESKTOP_FILE_CONTENT" > "$APP_MENU_DIR/KhataDesk.desktop"
chmod +x "$APP_MENU_DIR/KhataDesk.desktop"

# Save to Desktop if Desktop folder exists
if [ -d "$DESKTOP_DIR" ]; then
    echo "$DESKTOP_FILE_CONTENT" > "$DESKTOP_DIR/KhataDesk.desktop"
    chmod +x "$DESKTOP_DIR/KhataDesk.desktop"
    # Ubuntu GNOME mate desktop icon ne 'Allow Launching' (trusted) mark karvu
    if command -v gio &> /dev/null; then
        gio set "$DESKTOP_DIR/KhataDesk.desktop" metadata::trusted true 2>/dev/null || true
    fi
    echo "Desktop par KhataDesk icon banyo! ($DESKTOP_DIR/KhataDesk.desktop)"
fi

echo "Ubuntu Applications Menu ma pan KhataDesk add thai gayu chhe."
