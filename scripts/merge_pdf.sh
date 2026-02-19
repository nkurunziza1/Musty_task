#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "No .env found. Copying .env.example to .env."
  cp .env.example .env
  echo "Edit .env (set RPA_MERGED_DOCS or RPA_MARGED_DOCS), then run this script again."
  exit 1
fi

echo "Merging PDFs..."
npm run merge
