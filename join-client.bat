@echo off
setlocal
if not exist out mkdir out
javac -d out -sourcepath src src\admincraft\*.java src\admincraft\ai\*.java || exit /b 1
set PLAYER=%~1
if "%PLAYER%"=="" set PLAYER=Player
set HOST=%~2
if "%HOST%"=="" set HOST=127.0.0.1
set PORT=%~3
if "%PORT%"=="" set PORT=25570
java -cp out admincraft.AdminCraft --client %PLAYER% %HOST% %PORT%
