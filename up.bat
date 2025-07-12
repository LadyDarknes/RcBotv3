@echo off
cd /d "%~dp0"

echo --- Güncellemeler çekiliyor---
git pull --rebase

echo --- Değişiklikler ekleniyor ---
git add .

echo --- Commit atılıyor ---
git commit -m "Bir kodda gördüm çok havalıydı aq yapasım geldi"

echo --- Push ediliyor ---
git push

echo --- İşlem tamamlandı ---
pause
