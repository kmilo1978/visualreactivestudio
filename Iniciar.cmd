@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd (
  echo Ejecuta npm ci y npm run build en esta carpeta antes de iniciar.
  pause
  exit /b 1
)
call npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort --open
if errorlevel 1 pause
