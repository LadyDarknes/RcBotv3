@echo off
cd /d "%~dp0"

git add .

git commit -m "auto up1" 
git push

echo İşlem tamamlandı.
pause
