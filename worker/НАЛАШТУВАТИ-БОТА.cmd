@echo off
chcp 65001 >nul
echo Налаштування бота Lampa Актори...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-secrets.ps1"
echo.
pause
