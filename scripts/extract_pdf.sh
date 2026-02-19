#!/usr/bin/env bash
# Quest 1: Extract PDFs from the target website (crawl). PDFs are saved to RPA_OUTPUT_DIR.
set -e
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "No .env found. Copying .env.example to .env."
  cp .env.example .env
  echo "Edit .env (set RPA_BASE_URL), then run this script again."
  exit 1
fi

echo "Extracting PDFs from target site..."
npm run crawl
