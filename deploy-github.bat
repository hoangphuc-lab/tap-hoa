@echo off
chcp 65001 >nul
echo ==========================================
echo  DEPLOY TAP HOA LEN GITHUB
echo ==========================================
echo.

cd /d "%~dp0"

echo [1/5] Dang cau hinh Git...
git config user.email "hoangphuc.dt1@gmail.com"
git config user.name "Hoang Phuc"

echo.
echo [2/5] Dang them file...
git add dist -f
git add .

echo.
echo [3/5] Dang commit...
git commit -m "Deploy to GitHub Pages" --allow-empty

echo.
echo [4/5] Dang push len GitHub...
git push origin main

echo.
echo [5/5] Hoan tat!
echo.
echo ==========================================
echo  TRUY CAP WEBSITE:
echo  https://hoangphuc-tab.github.io/tap-hoa
echo ==========================================
echo.
pause
