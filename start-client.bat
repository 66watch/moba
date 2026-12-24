@echo off
cd /d "%~dp0"
echo === Запуск клиента ===
call npm run dev:client
pause