@echo off
setlocal
cd /d "%~dp0"
where git >nul 2>nul || (echo Git for Windows is required. & pause & exit /b 1)
set "repo=%TEMP%\gunar-xtrapex-%RANDOM%-%RANDOM%"
git clone --depth 1 --branch main --no-checkout https://github.com/gunarteam/gunarteam.github.io.git "%repo%" || goto fail
git -C "%repo%" read-tree HEAD || goto fail
git -C "%repo%" cat-file -e HEAD:index.html || goto fail
git -C "%repo%" cat-file -e HEAD:xtrapex 2>nul && (echo The remote folder already exists. No changes made. & pause & exit /b 1)
mkdir "%repo%\xtrapex" || goto fail
for %%F in (foyer.webp ward.png The-House-of-Silence-Apple-Silicon.zip The-House-of-Silence-Windows.exe The-Tenth-Ward-Apple-Silicon.zip The-Tenth-Ward-Windows.exe) do (
 copy /b "xtrapex\%%F" "%repo%\xtrapex\%%F" >nul || goto fail
)
git -C "%repo%" add -f -- xtrapex || goto fail
git -C "%repo%" diff --cached --stat
choice /M "Publish these six files to gunarteam.github.io"
if errorlevel 2 exit /b 0
git -C "%repo%" commit -m "Add missing Xtrapex game downloads and images" || goto fail
git -C "%repo%" push origin HEAD:main || goto fail
echo Uploaded. Wait for GitHub Pages deployment.
pause
exit /b 0
:fail
echo Upload failed. Check Git credentials and the error above.
pause
exit /b 1
