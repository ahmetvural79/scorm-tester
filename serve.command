#!/bin/bash
# SCORM Tester'ı yerelde aç (çift tıkla — macOS).
# Servis çalışanı + paket oynatımı http://localhost gerektirir; file:// çalışmaz.
cd "$(dirname "$0")" || exit 1
PORT=8000
URL="http://localhost:$PORT/"

open "$URL" 2>/dev/null || true

if command -v python3 >/dev/null 2>&1; then
  echo "SCORM Tester → $URL   (durdurmak için Ctrl+C)"
  exec python3 -m http.server "$PORT"
elif command -v node >/dev/null 2>&1; then
  echo "SCORM Tester → $URL   (durdurmak için Ctrl+C)"
  exec npx --yes serve -l "$PORT" .
else
  echo "python3 veya node bulunamadı. Birini kurup tekrar dene."
  read -r _
fi
