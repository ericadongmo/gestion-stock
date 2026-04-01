@echo off
echo ========================================
echo Gestion Stock - Demarrage
echo ========================================
echo.

echo Verification de Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installe
    pause
    exit /b 1
)

echo.
echo Demarrage du serveur et du client...
echo.
echo Pour acceder a l'application:
echo   http://localhost:3000
echo.
echo Pour acceder au serveur API:
echo   http://localhost:5000
echo.
echo Appuyez sur Ctrl+C pour arreter
echo.

npm run dev:full
