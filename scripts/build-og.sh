#!/usr/bin/env bash
# Regenerates the 1200x630 social share image public/og.png from scripts/og.html.
# Usage: npm run og   (from the project root)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CHROME="${CHROME_BIN:-$(command -v chromium || command -v chromium-browser || command -v google-chrome || command -v google-chrome-stable || true)}"

if [[ -z "${CHROME}" ]]; then
  echo "error: Chromium/Chrome not found. Set CHROME_BIN to the browser binary." >&2
  exit 1
fi

"${CHROME}" \
  --headless=new \
  --no-sandbox \
  --disable-gpu \
  --hide-scrollbars \
  --window-size=1200,630 \
  --screenshot="${ROOT}/public/og.png" \
  "file://${ROOT}/scripts/og.html" >/dev/null 2>&1

echo "Wrote ${ROOT}/public/og.png"
