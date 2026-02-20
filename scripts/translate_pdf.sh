#!/usr/bin/env bash
# Quest 3: Translate PDF (Korean → English). Source = merged PDF from merged_docs; output = RPA_KOREA_TRANSLATED.
set -e
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "No .env found. Copying .env.example to .env."
  cp .env.example .env
  echo "Edit .env (set RPA_KOREA_TRANSLATED / RPA_KOREA_TRANSILATED), then run this script again."
  exit 1
fi

echo "Translating PDF (Korean → English)..."
npm run translate
