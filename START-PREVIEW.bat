@echo off
cd /d "%~dp0"
echo Portfolio preview: http://localhost:8765/
echo Open this URL in your browser. Press Ctrl+C here to stop the server.
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8765 --bind 127.0.0.1 --directory "src\main\resources\static"
) else (
  python -m http.server 8765 --bind 127.0.0.1 --directory "src\main\resources\static"
)
pause
