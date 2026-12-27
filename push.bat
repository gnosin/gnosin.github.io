@echo off
rem Tests, commit and push in one step. How to use it: scripts/push.mjs.
rem Keep this file ASCII with CRLF line endings, like preview.bat.
node "%~dp0scripts\push.mjs" %*
