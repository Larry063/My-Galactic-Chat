@echo off
set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd\git.exe"

echo Pulling remote changes...
"%GIT_PATH%" pull origin main --rebase
if %errorlevel% neq 0 (
    echo Pull failed (maybe conflict or unrelated histories). Trying to allow unrelated histories...
    "%GIT_PATH%" pull origin main --allow-unrelated-histories
)

echo Pushing again...
"%GIT_PATH%" push origin main

pause
