#!/usr/bin/env powershell
# ZAIN HOSPITAL MANAGEMENT SYSTEM - STARTUP SCRIPT

$projectPath = "c:\Users\ZAIN\Desktop\zain hms"
Set-Location $projectPath

Write-Host ""
Write-Host "Zain Hospital Management System - Startup" -ForegroundColor Cyan
Write-Host "Project Location: $projectPath" -ForegroundColor Yellow
Write-Host ""

Write-Host "Checking Python installation..." -ForegroundColor Yellow
$venvPython = Join-Path $projectPath ".venv\Scripts\python.exe"
$systemPython = "C:\Users\ZAIN\AppData\Local\Programs\Python\Python311\python.exe"

if (Test-Path $venvPython) {
    $pythonPath = $venvPython
    Write-Host "Using virtualenv Python: $pythonPath" -ForegroundColor Green
} elseif (Test-Path $systemPython) {
    $pythonPath = $systemPython
    Write-Host "Virtualenv not found, using system Python: $pythonPath" -ForegroundColor Yellow
} else {
    Write-Host "Python not found (neither .venv nor system path)." -ForegroundColor Red
    exit 1
}

& $pythonPath --version
Write-Host ""

Write-Host "Checking Flask installation..." -ForegroundColor Yellow
$flaskCheck = & $pythonPath -m flask --version 2>&1
if (-not $?) {
    Write-Host "Flask not found. Installing backend requirements..." -ForegroundColor Yellow
    & $pythonPath -m pip install -r "$projectPath\backend\requirements.txt"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install backend requirements." -ForegroundColor Red
        exit 1
    }
}
Write-Host "Flask is available." -ForegroundColor Green
Write-Host ""

Write-Host "Starting Flask backend on http://localhost:5000" -ForegroundColor Green
Write-Host "Press CTRL+C to stop." -ForegroundColor Yellow
Write-Host ""

Set-Location "$projectPath\backend"
& $pythonPath app.py
