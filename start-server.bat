@echo off
title LuxeAuto 3D Showroom Server
echo ========================================================
echo   Starting LuxeAuto 3D Showroom Server...
echo ========================================================
echo.

cd /d "%~dp0"

if exist "2020_ferrari_812_gts.zip" (
    if not exist "Ferrari 812\scene.gltf" (
        if not exist "Ferrari 812\2020_ferrari_812_gts.glb" (
            echo Auto-extracting Ferrari 3D model archive...
            if not exist "Ferrari 812" mkdir "Ferrari 812"
            tar -xf "2020_ferrari_812_gts.zip" -C "Ferrari 812" 2>nul
            if %errorlevel% neq 0 (
                powershell -Command "Expand-Archive -Path '2020_ferrari_812_gts.zip' -DestinationPath 'Ferrari 812' -Force" 2>nul
            )
        )
    )
)

if exist "mclaren_p1__www.vecarz.com.zip" (
    if not exist "mclaren_p1__www.vecarz.com\scene.gltf" (
        if not exist "mclaren_p1__www.vecarz.com\mclaren_p1.glb" (
            echo Auto-extracting McLaren 3D model archive...
            if not exist "mclaren_p1__www.vecarz.com" mkdir "mclaren_p1__www.vecarz.com"
            tar -xf "mclaren_p1__www.vecarz.com.zip" -C "mclaren_p1__www.vecarz.com" 2>nul
            if %errorlevel% neq 0 (
                powershell -Command "Expand-Archive -Path 'mclaren_p1__www.vecarz.com.zip' -DestinationPath 'mclaren_p1__www.vecarz.com' -Force" 2>nul
            )
        )
    )
)

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo Found Python. Launching local server on port 8000...
    start http://localhost:8000/index.html
    python -m http.server 8000
    goto end
)

where npx >nul 2>nul
if %errorlevel% equ 0 (
    echo Found Node.js. Launching local server on port 8000...
    start http://localhost:8000/index.html
    npx serve . -l 8000
    goto end
)

echo Python and Node.js were not detected in PATH.
echo Launching native Windows PowerShell local server...
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"

:end
