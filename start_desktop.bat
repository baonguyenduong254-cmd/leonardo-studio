@echo off
cd /d "%~dp0"
set "PATH=%~dp0.runtime\node;%PATH%"
npm start
