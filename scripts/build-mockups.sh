#!/usr/bin/env bash
# Regenerates the clearly-labelled sample UI mockup used on the Smart Document
# Redactor case-study page. All data in the mockup is fake.
# Usage: npm run mockups   (from the project root)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CHROME="${CHROME_BIN:-$(command -v chromium || command -v chromium-browser || command -v google-chrome || command -v google-chrome-stable || true)}"

if [[ -z "${CHROME}" ]]; then
  echo "error: Chromium/Chrome not found. Set CHROME_BIN to the browser binary." >&2
  exit 1
fi

mkdir -p "${ROOT}/public/screenshots"

"${CHROME}" \
  --headless=new \
  --no-sandbox \
  --disable-gpu \
  --hide-scrollbars \
  --window-size=1280,800 \
  --screenshot="${ROOT}/public/screenshots/redactor-sample.png" \
  "file://${ROOT}/scripts/mockups/redactor-mockup.html" >/dev/null 2>&1

echo "Wrote ${ROOT}/public/screenshots/redactor-sample.png"
