@echo off
rem double-click to start the GraphQL Workshop, "start.cmd stop" stops it again
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
pause
