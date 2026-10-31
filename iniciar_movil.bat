@echo off
title BoxControl - App Movil (Expo)
color 0E
echo =========================================================
echo    BOXCONTROL - GUANTE DORADO CLUB DE BOXEO
echo    App Movil del Socio (React Native + Expo)
echo    Grupo 4: Chachalo, Jiron, Paredes
echo =========================================================
echo.
cd /d "%~dp0mobile-app"
if not exist node_modules (
  echo Instalando dependencias...
  call npm install
)
echo Iniciando Expo. Escanea el QR con Expo Go o presiona "a" para Android...
npm start
pause
