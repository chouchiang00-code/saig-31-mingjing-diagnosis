@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
pushd "%~dp0" || exit /b 1
set "SAIG_API_KEY="
set "PORT=8131"
if not exist "网页源文件\server.js" goto offline
where.exe node.exe >nul 2>nul
if errorlevel 1 goto offline
node.exe -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)" >nul 2>nul
if errorlevel 1 goto offline
if /I "%~1"=="--check" goto check
echo 正在启动明径。请保留本窗口，使用结束后按 Ctrl+C 退出。
node.exe "网页源文件\server.js" --open
if errorlevel 1 goto offline
goto done
:check
node.exe --test "网页源文件\test\core.test.cjs"
set "RESULT=%ERRORLEVEL%"
popd
exit /b %RESULT%
:offline
if /I "%~1"=="--check" exit /b 2
if not exist "01_双击打开企业AI诊断.html" goto missing
echo 将打开离线网页。报告可用 Ctrl+P 另存为 PDF。
start "" "01_双击打开企业AI诊断.html"
goto done
:missing
echo 没有找到网页文件。请将整个交付文件夹复制到本机后重试。
pause
:done
popd
endlocal
