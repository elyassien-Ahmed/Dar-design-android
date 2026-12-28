@echo off
title DAR Design Studio - Android & PC Server
cd /d "%~dp0"
echo Starting DAR Design Studio...
start "" "http://localhost:8080"
python server.py
pause
