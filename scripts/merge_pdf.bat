@echo off
REM Quest 2: Merge all extracted PDFs (from RPA_OUTPUT_DIR) into one file in RPA_MERGED_DOCS.
cd /d "%~dp0.."
if not exist .env (
  echo Copy .env.example to .env and set RPA_MERGED_DOCS or RPA_MARGED_DOCS.
  copy .env.example .env
  echo Edit .env and run this script again.
  pause
  exit /b 1
)
echo Merging PDFs...
call npm run merge
pause
