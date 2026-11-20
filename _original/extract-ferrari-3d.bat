@echo off
title LuxeAuto 3D Ferrari Extractor
echo ========================================================
echo   Extracting 2020_ferrari_812_gts.zip...
echo ========================================================
echo.

cd /d "%~dp0"

if not exist "2020_ferrari_812_gts.zip" (
    echo Error: 2020_ferrari_812_gts.zip not found in this folder!
    pause
    exit /b
)

if not exist "Ferrari 812" mkdir "Ferrari 812"

echo Extracting files into "Ferrari 812" folder...
tar -xf "2020_ferrari_812_gts.zip" -C "Ferrari 812" 2>nul
if %errorlevel% equ 0 (
    echo Extraction completed successfully with tar!
    goto done
)

powershell -Command "Expand-Archive -Path '2020_ferrari_812_gts.zip' -DestinationPath 'Ferrari 812' -Force"
if %errorlevel% equ 0 (
    echo Extraction completed successfully with PowerShell!
    goto done
)

echo Extraction failed. Please right-click 2020_ferrari_812_gts.zip and click 'Extract All'.
pause
exit /b

:done
echo.
echo 3D Ferrari model is extracted and ready in "Ferrari 812" folder!
echo You can run start-server.bat to view the 3D Showroom.
pause
