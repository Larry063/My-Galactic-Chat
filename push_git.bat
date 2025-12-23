@echo off
set "GIT_PATH=C:\Users\4275630\AppData\Local\Programs\Git\cmd\git.exe"

"%GIT_PATH%" remote add origin https://github.com/Larry063/My-Galactic-Chat.git
"%GIT_PATH%" branch -M main
echo Pushing to GitHub... (This might open a login popup)
"%GIT_PATH%" push -u origin main

pause
