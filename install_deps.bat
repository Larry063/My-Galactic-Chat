@echo off
set "PATH=C:\Users\4275630\Downloads\node-v24.12.0-win-x64;%PATH%"
echo Installing dependencies...
npm install react-syntax-highlighter html-to-image file-saver
npm install -D @types/react-syntax-highlighter @types/file-saver
echo Done.
pause
