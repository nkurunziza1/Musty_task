#!/usr/bin/env bash
# One-click run on macOS. Ensure .env is configured first.
set -e
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "No .env found. Copying .env.example to .env."
  cp .env.example .env
  echo "Edit .env (set RPA_BASE_URL and RPA_SEARCH_ADDRESS), then run this script again."
  exit 1
fi

npm start
