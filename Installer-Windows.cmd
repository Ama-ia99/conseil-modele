@echo off
rem Installe le widget "conseil de modele" dans Claude Code. A relancer si le dossier change de place.
cd /d "%~dp0"
call claude plugin marketplace remove mods-perso >nul 2>&1
call claude plugin marketplace add "%CD%"
call claude plugin install conseil-modele@mods-perso
pause
