@echo off
chcp 65001 >nul
setlocal
set "APP_URL=file:///%~dp0index.html"
set "APP_URL=%APP_URL:\=/%"

where msedge >nul 2>nul
if %ERRORLEVEL%==0 (
  start "" msedge --app="%APP_URL%" --window-size=1440,900
  exit /b 0
)

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
  start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%" --window-size=1440,900
  exit /b 0
)

if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
  start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app="%APP_URL%" --window-size=1440,900
  exit /b 0
)

if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
  start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app="%APP_URL%" --window-size=1440,900
  exit /b 0
)

if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" (
  start "" "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" --app="%APP_URL%" --window-size=1440,900
  exit /b 0
)

start "" "%~dp0index.html"
exit /b 0
