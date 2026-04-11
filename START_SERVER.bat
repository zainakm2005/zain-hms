@echo off
cd /d "%~dp0\backend"
echo Starting Zain Hospital Management System...
echo.
set "VENV_PY=%~dp0.venv\Scripts\python.exe"
set "SYS_PY=C:\Users\ZAIN\AppData\Local\Programs\Python\Python311\python.exe"

if exist "%VENV_PY%" (
    set "PYTHON_BIN=%VENV_PY%"
) else (
    set "PYTHON_BIN=%SYS_PY%"
)

echo Python path: %PYTHON_BIN%
echo.
"%PYTHON_BIN%" app.py
pause
