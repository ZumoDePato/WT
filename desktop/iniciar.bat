@echo off
cd /d "%~dp0"
if not exist node_modules ( echo Instalando Electron la primera vez... & call npm install )
call npm start
