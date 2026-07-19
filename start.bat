@echo off
title OSINT Intelligence Suite
echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║        OSINT INTELLIGENCE SUITE              ║
echo  ╚══════════════════════════════════════════════╝
echo.

:: ── Buscar Node.js ──
set NODE_EXE=
for %%p in (
  "C:\Program Files\nodejs\node.exe"
  "C:\Program Files (x86)\nodejs\node.exe"
  "%LOCALAPPDATA%\Programs\nodejs\node.exe"
  "%APPDATA%\nvm\current\node.exe"
) do (
  if exist %%p set NODE_EXE=%%p
)

:: Intentar desde PATH
where node >nul 2>&1 && set NODE_EXE=node

if "%NODE_EXE%"=="" (
  echo  [ERROR] Node.js no está instalado o no se encuentra.
  echo.
  echo  Por favor instala Node.js desde: https://nodejs.org
  echo  Versión recomendada: Node.js 20 LTS o superior
  echo.
  echo  Si ya lo tienes descargado en tu carpeta Descargas,
  echo  ejecuta primero el instalador .msi y luego vuelve a abrir este archivo.
  echo.
  pause
  exit /b 1
)

echo  [OK] Node.js encontrado: %NODE_EXE%

:: ── Crear .env si no existe ──
if not exist .env (
  if exist .env.example (
    copy .env.example .env >nul
    echo  [INFO] .env creado. Puedes editarlo para agregar API keys (opcional).
  )
)

:: ── Instalar dependencias si no existen ──
if not exist node_modules (
  echo  [INFO] Instalando dependencias (primera vez, puede tardar 1-2 min)...
  "%NODE_EXE%" "%~dp0\node_modules\.bin\npm" install 2>nul || npm install
  echo.
)

echo  [INFO] Iniciando servidor en http://localhost:3000
echo  [INFO] Presiona Ctrl+C para detener el servidor
echo.

:: Abrir navegador con retraso
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

"%NODE_EXE%" "%~dp0\backend\server.js"
pause
