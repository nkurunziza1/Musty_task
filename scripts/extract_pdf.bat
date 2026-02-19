@echo off
REM One-click run on Windows. Ensure .env is configured first.
cd /d "%~dp0.."
if not exist .env (
  echo Copy .env.example to .env and set RPA_BASE_URL and RPA_SEARCH_ADDRESS.
  copy .env.example .env
  echo Edit .env and run this script again.
  pause
  exit /b 1
)
call npm start
pause
