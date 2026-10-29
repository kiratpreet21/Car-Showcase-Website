@echo off
title LuxeAuto 3D McLaren Extractor
echo ========================================================
echo   Extracting mclaren_p1__www.vecarz.com.zip...
echo ========================================================
echo.

cd /d "%~dp0"

if not exist "mclaren_p1__www.vecarz.com.zip" (
    echo Error: mclaren_p1__www.vecarz.com.zip not found in this folder!
    pause
    exit /b
)

if not exist "mclaren_p1__www.vecarz.com" mkdir "mclaren_p1__www.vecarz.com"

echo Extracting files into "mclaren_p1__www.vecarz.com" folder...
tar -xf "mclaren_p1__www.vecarz.com.zip" -C "mclaren_p1__www.vecarz.com" 2>nul
if %errorlevel% equ 0 (
    echo Extraction completed successfully with tar!
    goto done
)

powershell -Command "Expand-Archive -Path 'mclaren_p1__www.vecarz.com.zip' -DestinationPath 'mclaren_p1__www.vecarz.com' -Force"
if %errorlevel% equ 0 (
    echo Extraction completed successfully with PowerShell!
    goto done
)

echo Extraction failed. Please right-click mclaren_p1__www.vecarz.com.zip and click 'Extract All'.
pause
exit /b

:done
echo.
echo 3D McLaren model is extracted and ready in "mclaren_p1__www.vecarz.com" folder!
echo You can run start-server.bat to view the 3D Showroom.
pause
