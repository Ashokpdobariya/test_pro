#!/usr/bin/env bash
# KhataDesk chalu karva mate script

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

if [ -x "$ROOT_DIR/venv/bin/python" ]; then
    exec "$ROOT_DIR/venv/bin/python" "$ROOT_DIR/app.py"
fi

if command -v python3 &> /dev/null; then
    echo "venv malyu nahi, system python3 thi chalavi rahya chhe..."
    python3 -m pip install -r requirements.txt --user 2>/dev/null || true
    exec python3 "$ROOT_DIR/app.py"
else
    echo "ERROR: Python3 nathi. Pehla './setup_ubuntu.sh' chalavo."
    exit 1
fi
