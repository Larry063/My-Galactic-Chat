@echo off
set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\user\bin\git.exe"

REM Try alternate path if first one fails (sometimes it's in a different subfolder strucutre in User installs)
if not exist "%GIT_PATH%" (
    set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\bin\git.exe"
)
if not exist "%GIT_PATH%" (
    set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd\git.exe"
)

echo Using Git at: %GIT_PATH%

"%GIT_PATH%" init
if %errorlevel% neq 0 (
    echo Git init successfully (or already initialized)
)

echo node_modules/ > .gitignore
echo .next/ >> .gitignore
echo .env.local >> .gitignore
echo .DS_Store >> .gitignore

"%GIT_PATH%" add .
"%GIT_PATH%" commit -m "Initial commit of Galactic Chat"

echo.
echo ==========================================
echo Git Repository Initialized!
echo Now you need to push this to GitHub.
echo ==========================================
pause
