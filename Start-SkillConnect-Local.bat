@echo off
title SkillConnect Local Launcher
echo Launching SkillConnect (Backend + Frontend) without MySQL password...
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\start-local.ps1"
echo.
echo You can close this window once the other windows are open.
pause
