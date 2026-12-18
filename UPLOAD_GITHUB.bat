@echo off
title Upload BOLO Sinau ke GitHub
cd /d "%~dp0"

echo ==========================================
echo    UPLOAD OTOMATIS KE GITHUB (BOLO SINAU)
echo ==========================================
echo.
set /p pesan="Ketik catatan update (atau langsung Enter): "
if "%pesan%"=="" set pesan=Update BOLO Sinau %date%

echo.
echo [1/3] Menyiapkan semua file...
git add .

echo [2/3] Menyimpan perubahan...
git commit -m "%pesan%"

echo [3/3] Mengirim ke GitHub...
git push

echo.
echo ==========================================
echo SELESAI! Kalau tidak ada error, cek GitHub.
echo ==========================================
pause