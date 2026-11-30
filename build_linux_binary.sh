#!/usr/bin/env bash
# Ubuntu/Linux mate standalone executable binary (dist/KhataDesk/KhataDesk) banavva mate

set -e
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

PY="python3"
if [ -x "$ROOT_DIR/venv/bin/python" ]; then
    PY="$ROOT_DIR/venv/bin/python"
fi

"$PY" -m pip install flask pywebview fpdf2 uharfbuzz pyinstaller
"$PY" -m PyInstaller --noconfirm --onedir --windowed --name KhataDesk \
    --add-data "static:static" \
    --add-data "fonts:fonts" \
    --add-data "authentication/login.html:authentication" \
    --collect-all uharfbuzz app.py

echo ""
echo "Taiyar! File: dist/KhataDesk/KhataDesk"
