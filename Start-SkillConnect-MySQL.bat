@echo off
title SkillConnect MySQL Launcher
echo Launching SkillConnect (MySQL Backend + React Frontend)...
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\start-mysql.ps1"
echo.
echo You can close this window once the other windows are running.
pause
