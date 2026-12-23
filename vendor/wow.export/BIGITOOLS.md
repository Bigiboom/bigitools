# wow.export dans BigiTools

Copie de [wow.export](https://github.com/Kruithne/wow.export) (licence MIT, voir `LICENSE`), version 0.2.21,
commit `UPSTREAM_COMMIT`. Elle sert à afficher le personnage en 3D dans l'onglet Personnage, à partir des
fichiers du jeu installé sur le PC du joueur (aucun fichier de Blizzard n'est distribué).

## Ce qui a été retiré
`src/images/showcase`, `src/help_docs`, les deux GIF de chargement : inutiles ici, 90 Mo.

## Correctifs (`bigitools.patch`)
- `src/js/mmap.js` : le module natif `mmap.node` est compilé pour NW.js. Remplacé par une version en JS pur
  (le fichier est lu en mémoire au lieu d'être projeté, même interface).
- `src/js/constants.js` : `INSTALL_PATH` lu dans `window.WEX_ROOT` (sous Electron, `process.execPath` pointe vers
  l'exe de BigiTools).
- `src/js/xml.js` : `export { parse_xml }` (syntaxe module ES, gérée par leur outil de build) remplacé par `module.exports`.
- `src/js/generics.js` : `redraw()` attendait deux `requestAnimationFrame`. Aucune image n'est dessinée quand la
  fenêtre est cachée (derrière le jeu) : le chargement restait bloqué. Délai maximum de 100 ms ajouté.
- `src/js/casc/casc-source-local.js` : seul l'index le plus récent de chaque groupe est lu. Après une mise à jour du jeu, les anciens
  index restent à côté des nouveaux et désignent des données périmées : l'ouverture des fichiers du jeu échouait.
- `src/js/mmap.js` expose aussi `stats()` (nombre et taille des fichiers gardés en mémoire), pour le diagnostic.
- `src/default_config.jsonc` : `allowCacheCollection` à `false`. wow.export envoie sinon des données de cache à son
  serveur. La cale le force aussi dans le fichier de réglages.

## Cale
`bigitools-shim.js` est chargé en preload du `<webview>` : il fournit l'objet global `nw` attendu par wow.export.

## Mettre à jour
1. Cloner wow.export au commit voulu.
2. `git apply bigitools.patch`, corriger à la main si besoin.
3. `npm install --no-save --ignore-scripts vue webp-wasm` (versions de leur `package.json`).
4. Recopier ici `src` (sans les exclusions ci-dessus), `node_modules`, `LICENSE`, `LEGAL`, `package.json`.

## Dépendances
`package.json` ne garde que celles utilisées à l'exécution (`vue`, `webp-wasm`). `adm-zip` (tiré de git), `rcedit` et
`bun-types` ne servent qu'au build de wow.export : les retirer évite qu'une installation échoue sans git.
- `src/images/ui-grouploot-dice-up.png` : texture de Blizzard retirée (référence CSS neutralisée), BigiTools ne distribue aucun fichier du jeu.
