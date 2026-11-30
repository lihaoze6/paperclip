@echo off
setlocal
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0Connect-Paperclip.ps1" %*
if errorlevel 1 (
    echo.
    echo Paperclip tunnel failed. Read the error above before closing this window.
    pause
    exit /b 1
)
