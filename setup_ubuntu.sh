#!/usr/bin/env bash
# KhataDesk - Ubuntu / Linux mate one-click setup script
# Aa script venv (virtual environment) aa folder ma (venv/) banavse ane jaruri system/python libraries install karse.

set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

echo "============================================================"
echo "  KhataDesk - Ubuntu Setup"
echo "============================================================"

# Check Python 3
if ! command -v python3 &> /dev/null; then
    echo "ERROR: python3 malyu nahi. Pehla 'sudo apt update && sudo apt install -y python3 python3-venv python3-pip' chalavo."
    exit 1
fi

echo "== System dependencies check thai rahi chhe (python3-venv, WebKitGTK for pywebview) =="
if command -v apt-get &> /dev/null; then
    echo "NOTE: Jo niche sudo password puche to enter karo (venv ane desktop window mate jaruri packages):"
    sudo apt-get update -qq || true
    # python3-venv + GTK/WebKit2 libraries (pywebview ni alag window mate)
    sudo apt-get install -y python3-venv python3-pip python3-gi python3-gi-cairo gir1.2-gtk-3.0 gir1.2-webkit2-4.1 || \
    sudo apt-get install -y python3-venv python3-pip python3-gi python3-gi-cairo gir1.2-gtk-3.0 gir1.2-webkit2-4.0 || true
fi

# Create virtual environment inside folder (just like runtime\python on Windows)
if [ ! -d "$ROOT_DIR/venv" ]; then
    echo "== Virtual Environment (venv/) bani rahyu chhe =="
    python3 -m venv --system-site-packages "$ROOT_DIR/venv"
fi

VENV_PY="$ROOT_DIR/venv/bin/python"
VENV_PIP="$ROOT_DIR/venv/bin/pip"

echo "== pip upgrade ane Python libraries (flask, pywebview, fpdf2, uharfbuzz) install thai rahi chhe =="
"$VENV_PY" -m pip install --upgrade pip --quiet
"$VENV_PIP" install -r "$ROOT_DIR/requirements.txt"

# Verify imports
"$VENV_PY" -c "import flask, fpdf, uharfbuzz" || {
    echo "ERROR: Required Python libraries import na thai."
    exit 1
}

if ! "$VENV_PY" -c "import webview" 2>/dev/null; then
    echo "Chetavani: pywebview load na thayu - app tamara default browser ma khulse (je pan saras chale chhe)."
fi

# Make run_ubuntu.sh and make_desktop_icon.sh executable
chmod +x "$ROOT_DIR/run_ubuntu.sh" "$ROOT_DIR/make_desktop_icon.sh"

# Create Desktop & Application Menu shortcuts
bash "$ROOT_DIR/make_desktop_icon.sh"

echo ""
echo "============================================================"
echo "  Setup purn! Have Desktop par 'KhataDesk' icon par"
echo "  double-click kari ne athva './run_ubuntu.sh' thi app chalavo."
echo "============================================================"
