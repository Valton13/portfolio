#!/usr/bin/env bash
# Regenerates public/resume.pdf from scripts/resume.html using headless Chromium.
# Usage: npm run resume   (from the project root)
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
  --no-pdf-header-footer \
  --print-to-pdf="${ROOT}/public/resume.pdf" \
  "file://${ROOT}/scripts/resume.html" >/dev/null 2>&1

echo "Wrote ${ROOT}/public/resume.pdf"
