@echo off
set "GIT_PATH=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"

if not exist "%GIT_PATH%" (
    echo Git not found at expected location.
    exit /b 1
)

"%GIT_PATH%" init
echo node_modules/ > .gitignore
echo .next/ >> .gitignore
echo .env.local >> .gitignore
echo .DS_Store >> .gitignore
"%GIT_PATH%" add .
"%GIT_PATH%" commit -m "Initial commit of Galactic Chat"
echo "Git repository initialized and committed successfully!"
pause
