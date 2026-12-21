# BigiTools

Compagnon pour **World of Warcraft: Forever** (Windows, Mac) : app de bureau, addon en jeu, Conseiller IA via ton Claude Code.

## Installation

**Windows** : `BigiTools-Setup-<version>.exe` dans la [dernière version](https://github.com/Bigiboom/bigitools/releases/latest). Installeur non signé : « Informations complémentaires », puis « Exécuter quand même ». Mises à jour automatiques.

**Mac** : `BigiTools-<version>-mac-arm64.zip` (puce M) ou `-mac-x64.zip` (Intel). Glisse `BigiTools.app` dans Applications, puis une fois dans le Terminal :
```
xattr -cr /Applications/BigiTools.app
```

**Depuis le code** : `npm install` puis `npm start` (Node.js 22.13+).

Au premier lancement, l'assistant règle le dossier du jeu, l'addon et la base du jeu.

## Il te faut

- World of Warcraft: Forever.
- [Claude Code](https://claude.com/claude-code) connecté à ton compte Claude (pour le Conseiller).
- Conseillés : Questie + QuestieDB, Dungeon Journal, TomTom, Auctionator ou [TSM](https://tradeskillmaster.com/download). Polestar pour le chemin calculé en jeu.

## Fonctions

- Conseiller : connaît tes persos, le jeu et ses patchs ; trajets, prix, BiS, donjons, métiers.
- 578 guides pas à pas, dans l'app et en jeu : flèche, consignes, chemin sur la minicarte et la carte.
- Fiches perso et compte, sacs et banque avec prix, hôtel des ventes, accès aux donjons et raids, messages privés.
- Carte en relief tirée de tes fichiers du jeu.
- Gestionnaire d'addons : mises à jour CurseForge et GitHub, sauvegarde avant remplacement.
- Radar de groupes et mode donjon en jeu.

## Liaison en direct

L'addon affiche une colonne de carrés au bord de l'écran ; l'app la lit par capture, sans rien envoyer au jeu. Zone grise vis-à-vis des conditions de Blizzard. `/bigitools direct` la coupe.

## Vie privée

Tout reste sur ton PC (`%APPDATA%\BigiTools` sous Windows). Le Conseiller envoie tes questions à Claude par ton Claude Code. Les fichiers de Blizzard sont extraits de ton jeu, jamais distribués.

## Crédits et licences

Code : MIT ([LICENSE](LICENSE)), sauf :
- `vendor/wow.export` : [wow.export](https://github.com/Kruithne/wow.export), MIT.
- `engine/data/guides/rxp/` et leurs traductions : [RestedXP](https://github.com/RestedXP/RXPGuides), CC BY-NC-SA 4.0, pas d'usage commercial.
- `engine/data/guides/polestar/` et leurs traductions : Polestar, GPL-3.
- `engine/data/caves.json` et liste des tuiles de minicarte : [OpenMap](https://www.curseforge.com/wow/addons/openmap), MIT, © 2026 OpenMap contributors (`engine/data/caves.LICENSE`).
- XP des quêtes et DPS des armes : EG Link (Efficient Games), CC BY 4.0.

Lus sur le PC du joueur, jamais copiés ici : Questie / QuestieDB, Dungeon Journal, cartes de marche de Polestar (cartes de Leffe). Tables du client : [wago.tools](https://wago.tools/).

World of Warcraft est une marque de Blizzard Entertainment. Projet de fan, sans lien avec Blizzard.
