@echo off
REM Quest 3: Translate PDF (Korean → English). Source = merged PDF from merged_docs; output = RPA_KOREA_TRANSLATED.
cd /d "%~dp0.."
if not exist .env (
  echo Copy .env.example to .env and set RPA_KOREA_TRANSLATED or RPA_KOREA_TRANSILATED.
  copy .env.example .env
  echo Edit .env and run this script again.
  pause
  exit /b 1
)
echo Translating PDF (Korean → English)...
call npm run translate
pause
