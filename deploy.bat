@echo off
set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd\git.exe"

echo Adding changes...
"%GIT_PATH%" add .
echo Committing...
"%GIT_PATH%" commit -m "Update persona to Larry"
echo Pushing to GitHub...
"%GIT_PATH%" push origin main

echo.
echo Deployment triggered! Vercel will update in a few minutes.
pause
