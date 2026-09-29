@echo off
title Finexa AI Launcher

:: Navigate to script directory
cd /d "%~dp0"

echo ===================================================
echo   FINEXA AI - STARTING PLATFORM SERVICES
echo ===================================================
echo.

if exist "%~dp0.venv\Scripts\python.exe" (
  set "PYEXE=%~dp0.venv\Scripts\python.exe"
) else (
  set "PYEXE=python"
)
if exist "%LOCALAPPDATA%\Programs\nodejs" (
  set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
)

:: 1. Launch FastAPI Backend
echo [1/2] Starting Backend API (FastAPI) on port 8000...
start "Finexa Backend (FastAPI)" /D "%~dp0." cmd /k ""%PYEXE%" -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload"

:: 2. Launch Vite React Frontend
echo [2/2] Starting Frontend UI (Vite) on port 5173...
start "Finexa Frontend (Vite React)" /D "%~dp0frontend" cmd /k "npm run dev"


echo.
echo ===================================================
echo   Services are starting up!
echo   - Backend API : http://127.0.0.1:8000/docs
echo   - Frontend UI : http://127.0.0.1:5173/
echo ===================================================
echo.
echo Waiting 4 seconds for servers to initialize...
timeout /t 4 /nobreak >nul

echo Opening browser at http://127.0.0.1:5173/ ...
start http://127.0.0.1:5173/
