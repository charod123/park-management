@echo off
net stop nginx
echo Kill nginx process...
taskkill /F /IM nginx.exe > nul
