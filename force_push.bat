@echo off
set "PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd;%PATH%"
echo Force pushing to GitHub...
git push -u origin main --force
if %errorlevel% neq 0 (
    echo Force push failed!
    pause
    exit /b %errorlevel%
)
echo Force push successful!
pause
