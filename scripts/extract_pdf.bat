@echo off
REM Quest 1: Extract PDFs from the target website (crawl). PDFs saved to RPA_OUTPUT_DIR.
cd /d "%~dp0.."
if not exist .env (
  echo Copy .env.example to .env and set RPA_BASE_URL.
  copy .env.example .env
  echo Edit .env and run this script again.
  pause
  exit /b 1
)
echo Extracting PDFs from target site...
call npm run crawl
pause
