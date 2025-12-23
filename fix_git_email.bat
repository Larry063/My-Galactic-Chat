@echo off
set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd\git.exe"

echo ========================================================
echo  Fixing Git Identity for Vercel
echo ========================================================
echo.
echo The error happened because Git is using your work email:
echo LikDing_Cheah@jabil.com
echo.
echo But your GitHub account (Larry063) probably uses a personal email.
echo Vercel needs them to match!
echo.

set /p GITEMAIL="Please enter your GitHub Email Address: "
set /p GITNAME="Please enter your GitHub Username (e.g., Larry063): "

echo.
echo Setting configuration...
"%GIT_PATH%" config user.email "%GITEMAIL%"
"%GIT_PATH%" config user.name "%GITNAME%"

echo.
echo Fixing the last commit...
"%GIT_PATH%" commit --amend --reset-author --no-edit

echo.
echo Pushing changes (force update)...
"%GIT_PATH%" push origin main --force

echo.
echo Done! Check Vercel now.
pause
