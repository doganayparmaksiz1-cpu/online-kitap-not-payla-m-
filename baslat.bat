@echo off
echo ==========================================
echo Online Kitap ve Not Paylasim Sistemi Baslatiliyor...
echo ==========================================

echo.
echo [1/5] Server bagimliliklari yukleniyor...
cd server
call npm install
if %errorlevel% neq 0 (
    echo Server bagimliliklari yuklenemedi!
    pause
    exit /b
)

echo.
echo [2/5] Server baslatiliyor...
start "Server (Backend)" cmd /c "node index.js & pause"

echo.
echo [3/5] Client hazirlaniyor...
cd ../client

echo.
echo [4/5] Surum uyumsuzlugu duzeltiliyor (Tailwind v3 yukleniyor)...
echo Bu islem hatali surumleri silip dogrusunu yukleyecek...
call npm install -D tailwindcss@3.4.17 postcss autoprefixer
call npm install react-router-dom axios framer-motion lucide-react

echo.
echo [5/5] Client (Site) baslatiliyor...
echo Site birazdan tarayicinizda acilacak...
call npm run dev

pause
