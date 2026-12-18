@echo off
rem Met en ligne le relais des rapports de bug, puis y range la cle GitHub copiee dans le presse-papiers (jamais affichee).
cd /d "%~dp0"
title Relais des rapports de bug BigiTools
echo.
echo  1. Valide ton e-mail Cloudflare (lien recu par mail).
echo  2. Sur la page GitHub : Generate token, puis copie la cle.
echo  3. Reviens ici et appuie sur une touche. Chrome s'ouvrira : clique sur Allow.
echo.
pause
powershell -NoProfile -Command "if (([string](Get-Clipboard -Raw)).Trim() -notmatch '^github_pat_\w+$') { exit 1 }" || (echo ARRET : le presse-papiers ne contient pas la cle GitHub. Copie-la puis relance ce fichier. & goto fin)
call npx --yes wrangler@4 whoami | findstr /i /c:"You are logged in" >nul || call npx --yes wrangler@4 login || (echo ARRET : connexion Cloudflare refusee. & goto fin)
call npx --yes wrangler@4 deploy > "%~dp0deploiement.log" 2>&1 || (type "%~dp0deploiement.log" & echo ARRET : mise en ligne impossible. & goto fin)
type "%~dp0deploiement.log"
powershell -NoProfile -Command "([string](Get-Clipboard -Raw)).Trim() | npx --yes wrangler@4 secret put GITHUB_TOKEN; if ($LASTEXITCODE) { exit 1 }; Set-Clipboard -Value ' '" || (echo ARRET : cle non enregistree. & goto fin)
echo.
echo  C'EST BON : relais en ligne, cle rangee chez Cloudflare, presse-papiers vide.
:fin
echo.
pause
