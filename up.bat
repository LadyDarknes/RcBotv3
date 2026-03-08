@echo off
cd /d "%~dp0"

echo --- Yerel hafıza (memory.json) geçici olarak saklanıyor ---
git stash push data/memory.json

echo --- Güncellemeler GitHub'dan çekiliyor ---
git pull --rebase

echo --- Hafıza dosyası geri yükleniyor ---
git stash pop

set /p n=Commit Mesajı Gir: 
echo --- Değişiklikler ekleniyor ---
git add .

echo --- Commit atılıyor ---
git commit -m "%n%" 

echo --- Push ediliyor ---
git push

echo --- İşlem tamamlandı ---
pause