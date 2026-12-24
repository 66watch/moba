@echo off
cd /d "%~dp0"
echo === Проверка типов ===
call npm run typecheck
if errorlevel 1 (
    echo Ошибка типов! Сервер не запущен.
    pause
    exit /b 1
)
echo === Запуск сервера ===
call npm run dev:server
pause