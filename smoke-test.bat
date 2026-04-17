@echo off
setlocal
if not exist out mkdir out
javac -d out -sourcepath src src\admincraft\*.java src\admincraft\ai\*.java || exit /b 1
java -cp out admincraft.AdminCraft --smoke-test
