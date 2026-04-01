@echo off
echo ========================================
echo  Gestion Stock - Installation Complete
echo ========================================
echo.

echo [1/4] Verification de Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installe
    echo Telecharger depuis https://nodejs.org (version 18 ou plus)
    pause
    exit /b 1
)
echo OK - Node.js: 
node --version

echo.
echo [2/4] Installation des dependances...
npm install --legacy-peer-deps --no-audit --no-fund
cd server && npm install --legacy-peer-deps --no-audit --no-fund && cd ..
cd client && npm install --legacy-peer-deps --no-audit --no-fund && cd ..

echo.
echo [3/4] Creation des tables MySQL...
echo ATTENTION: MySQL doit etre demarre et configure dans server/.env
cd server && npm run migrate && cd ..

echo.
echo [4/4] Initialisation des donnees (comptes + articles demo)...
cd server && npm run seed && cd ..

echo.
echo ========================================
echo  Installation terminee avec succes!
echo ========================================
echo.
echo Pour demarrer l'application:
echo   npm run dev:full
echo.
echo Acces:
echo   Frontend : http://localhost:3000
echo   API      : http://localhost:5000
echo.
echo Comptes par defaut:
echo   admin   / admin123
echo   vendeur / admin123
echo.
pause