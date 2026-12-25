# Essai de l'installeur sur une machine Windows neuve (voir .github/workflows/essai-windows.yml). Réservé à GitHub : installe pour de vrai.
param([string]$Tag, [string]$Avant)
$ErrorActionPreference = 'Stop'
if (-not $env:GITHUB_ACTIONS) { throw 'Réservé aux machines de GitHub.' }
$T = "$env:RUNNER_TEMP\essai"; New-Item -ItemType Directory -Force $T | Out-Null
$exe = "$env:LOCALAPPDATA\Programs\bigitools-app\BigiTools.exe"
$fautes = 0
function Verifie($quoi, $ok) { if ($ok) { "OK     $quoi" } else { "ECHEC  $quoi"; $script:fautes++ } }
function Ecrit($f, $t) { New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null; [IO.File]::WriteAllText($f, $t) }
function Installe($t) { # attend aussi la fin d'une installation lancée par l'app elle-même
  $d = "$T\telecharge-$t"; gh release download $t -R $env:GITHUB_REPOSITORY -p 'BigiTools-Setup-*.exe' -D $d
  Start-Process (Get-Item "$d\*.exe").FullName -ArgumentList '/S' -Wait
  $script:exe = (Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Depth 2 -Filter BigiTools.exe | Select-Object -First 1).FullName
}
# Lance l'app installée avec son profil normal, exécute des clics, photographie la fenêtre, puis la ferme.
function Lance($nom, $js = '', $attente = 6000, $debut = 12000) {
  $env:BIGITOOLS_SNAPSHOT = "$T\$nom.png"; $env:BIGITOOLS_JS = $js; $env:BIGITOOLS_WAIT = $attente; $env:BIGITOOLS_DELAY = $debut
  $p = Start-Process $exe -PassThru -RedirectStandardOutput "$T\$nom.log" -RedirectStandardError "$T\$nom.err.log"
  if (-not $p.WaitForExit(420000)) { $p.Kill(); "ECHEC  $nom : ne se ferme pas"; $script:fautes++ }
  Start-Sleep 3
}
function Attend { foreach ($i in 1..60) { if (-not (Get-Process -Name 'BigiTools*','Un_*','old-uninstaller*' -ErrorAction SilentlyContinue) -and (Test-Path "$(Split-Path $exe)\resources\payload\engine\src\service.js")) { return }; Start-Sleep 2 } }
$jeu = 'D:\Jeux été\World of Warcraft\_forever_'; $A = "$jeu\Interface\AddOns"
if (-not (Test-Path D:\)) { $jeu = 'C:\Jeux été\World of Warcraft\_forever_'; $A = "$jeu\Interface\AddOns" }

'--- 1. Installation, aucun jeu sur la machine'
Installe $Tag
$v = $Tag.TrimStart('v')
Verifie "programme installé en $v" ($exe -and (Get-Item $exe).VersionInfo.ProductVersion -like "$v*")
foreach ($m in 'vendor\wow.export\node_modules\vue\dist\vue.cjs.js','vendor\wow.export\node_modules\webp-wasm\package.json') { Verifie "bibliothèque du lecteur présente : $(Split-Path $m -Leaf)" (Test-Path "$(Split-Path $exe)\resources\payload\$m") }
Lance '1-sans-jeu' "document.querySelector('#setup-all').click()"
Verifie 'fenêtre photographiée sans jeu' (Test-Path "$T\1-sans-jeu.png")

'--- 2. Jeu présent avec des addons, premier lancement, tout installer'
Ecrit "$jeu\.flavor.info" "Product Flavor!STRING:0`nwowf`n"
foreach ($n in 'DBM-Core','DBM-GUI','Details','ElvUI','WIM','TradeSkillMaster','TradeSkillMaster_AppHelper') {
  $dep = if ($n -eq 'TradeSkillMaster_AppHelper') { "## Dependency: TradeSkillMaster`n" } else { '' }
  Ecrit "$A\$n\$n.toc" "## Interface: 16001`n## Title: $n`n## Version: 1.0`n${dep}Code.lua`n"; Ecrit "$A\$n\Code.lua" "-- $n`n"
}
Ecrit "$jeu\WTF\Account\COMPTE\Royaume\Testeur\AddOns.txt" "Details: enabled`r`n"
$profil = "$env:APPDATA\BigiTools"
$s = "$profil\settings.json"; $r = if (Test-Path $s) { Get-Content $s -Raw | ConvertFrom-Json -AsHashtable } else { @{} }
$r['wowDir'] = $jeu.Replace('\', '/'); Ecrit $s ($r | ConvertTo-Json -Depth 9)
Lance '2-accueil'
Lance '3-installe' "document.querySelector('#setup-all').click()|||0|||document.querySelector('#bigiui [data-a=installe]')?.click()|||0|||document.querySelector('#bigiui [data-a=ferme]')?.click()|||0|||0|||0|||0|||0|||0|||0" 15000
Verifie 'base du jeu construite' (Test-Path "$profil\data\game.db")
$noms = (Get-ChildItem $A -Directory).Name
"Dossier AddOns : $($noms -join ', ')"
Verifie 'BigiTools et BigiUI installés' (('BigiTools' -in $noms) -and ('BIGILUA' -in $noms))
Verifie 'relief et encyclopédie de BigiUI installés' ('BIGILUA_Relief_Kalimdor' -in $noms -and 'BIGILUA_Relief_EK' -in $noms -and 'BIGILUA_Encyclopedie' -in $noms)
Verifie 'autres addons mis de côté' (-not ('ElvUI' -in $noms) -and (Test-Path "$jeu\Interface\AddOns.old-*\ElvUI"))
Verifie 'TSM gardé, désactivé' ((Get-Content "$A\TradeSkillMaster\TradeSkillMaster.toc" -Raw -ErrorAction SilentlyContinue) -match 'DefaultState: disabled' -and (Get-Content "$jeu\WTF\Account\COMPTE\Royaume\Testeur\AddOns.txt" -Raw) -match 'TradeSkillMaster: disabled')

'--- 3. Retour de DBM par la page Addons'
Lance '4-anciens' "document.querySelector('#setup').hidden=true;document.querySelector('#tabs [data-view=addons]').click()|||document.querySelector('#addon-anciens').click()|||document.querySelector('#bigiui [data-cle=DBM-Core]').click()"
Verifie 'DBM revenu, complet' ((Test-Path "$A\DBM-Core") -and (Test-Path "$A\DBM-GUI"))
foreach ($vue in 'quests','map','addons','settings') { Lance "5-page-$vue" "document.querySelector('#setup').hidden=true;document.querySelector('#tabs [data-view=$vue]')?.click()" 4000 9000 }

"--- 3 bis. Première connexion pendant que l'app est ouverte"
$sv = "$jeu\WTF\Account\COMPTE\SavedVariables"
$tache = Start-Job { param($sv) Start-Sleep 25; New-Item -ItemType Directory -Force $sv | Out-Null; [IO.File]::WriteAllText("$sv\BigiTools.lua", 'BigiToolsDB = { ["chars"] = { ["Essai-Royaume"] = { ["name"] = "Essai", ["realm"] = "Royaume", ["class"] = "Mage", ["classFile"] = "MAGE", ["level"] = 1, ["faction"] = "Horde", ["updated"] = 1790000000 } } }') } -ArgumentList $sv
Lance '5-premier-perso' "document.querySelector('#setup').hidden=true" 5000 55000
Receive-Job $tache -Wait
Verifie 'personnage enregistré sans relancer' ([bool](Get-ChildItem "$profil\data\bigitools.db*" | Where-Object { [Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($_.FullName)).Contains('Essai-Royaume') }))

'--- 4. Désinstallation : le jeu et les réglages restent'
$un = Get-ChildItem (Split-Path $exe) -Filter 'Uninstall*.exe' | Select-Object -First 1
Start-Process $un.FullName -ArgumentList '/S' -Wait; Start-Sleep 8
Verifie 'programme retiré' (-not (Test-Path $exe))
Verifie 'addons gardés' (Test-Path "$A\BIGILUA")

if ($Avant) {
  "--- 5. Mise à jour automatique depuis $Avant"
  Remove-Item $profil -Recurse -Force -ErrorAction SilentlyContinue
  Installe $Avant
  "installé : $((Get-Item $exe).VersionInfo.ProductVersion)"
  Lance '6-mise-a-jour' '' 1000 150000
  foreach ($i in 1..24) { Start-Sleep 5; $ici = (Get-Item $exe -ErrorAction SilentlyContinue).VersionInfo.ProductVersion; if ($ici -and $ici -notlike "$($Avant.TrimStart('v'))*") { break } }
  "après fermeture : $ici"
  Verifie "mise à jour installée" ($ici -and $ici -notlike "$($Avant.TrimStart('v'))*")
  Attend; Start-Sleep 5; Lance '7-apres-mise-a-jour'
  Verifie "l'app mise à jour s'ouvre" (Test-Path "$T\7-apres-mise-a-jour.png")
}
Get-ChildItem $T -Filter '*.log' | Where-Object Length | ForEach-Object { "== $($_.Name)"; Get-Content $_ -Tail 12 }
Remove-Item "$T\telecharge-*" -Recurse -Force
if ($fautes) { throw "$fautes échec(s)" }
