@echo off
title Unduh Paket Audio AI - BOLO Sinau
cd /d "%~dp0"

where python >nul 2>&1
if %errorlevel%==0 (
    python build_audio.py
) else (
    py build_audio.py
)
pause