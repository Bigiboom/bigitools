# BigiTools

Compagnon pour **World of Warcraft: Forever** (Windows, Mac) : application de bureau, addon en jeu et conseiller IA reposant sur Claude Code.

## Installation

**Windows** : installeur `BigiTools-Setup-<version>.exe` de la [dernière version](https://github.com/Bigiboom/bigitools/releases/latest). Installeur non signé : « Informations complémentaires », puis « Exécuter quand même ». Mises à jour automatiques.

**Mac** (macOS 13 ou plus récent, version encore jamais essayée en jeu) : `BigiTools-<version>-mac-arm64.zip` (Apple Silicon) ou `-mac-x64.zip` (Intel). Copier `BigiTools.app` dans Applications, puis exécuter une fois :
```
xattr -cr /Applications/BigiTools.app
```
À refaire après chaque mise à jour. Pour la liaison en direct, macOS demande l'autorisation d'enregistrer l'écran : l'accorder, puis relancer l'application.

**BigiUI** : l'application installe aussi l'interface [BigiUI](https://github.com/Bigiboom/BigiUI) (premier lancement, ou Réglages, « Interface BigiUI »). Les autres addons présents sont mis de côté dans `Interface\AddOns.old-<date>`, sans suppression. LayerSwap reste en place s'il est déjà installé, car la page Layer de BigiUI en dépend. TSM reste aussi, désactivé en jeu. Chacun peut revenir depuis la page Addons (« Anciens addons »), et l'ancienne interface complète depuis les Réglages. DBM est compatible.

**Depuis les sources** : `npm install`, puis `npm start` (Node.js 22.13 ou plus).

Le premier lancement configure le dossier du jeu, l'addon et la base de données du jeu.

## Prérequis

- World of Warcraft: Forever.
- [Claude Code](https://claude.com/claude-code), connecté à un compte Claude, pour le conseiller.
- Recommandé : l'[application TradeSkillMaster](https://tradeskillmaster.com/download) pour ordinateur, source des prix de l'hôtel des ventes. L'application a besoin de son addon pour écrire les prix : à installer depuis TSM. Avec BigiUI, il reste désactivé et rien ne s'affiche en jeu.

Aucun autre addon n'est nécessaire.

## Fonctionnalités

- Conseiller IA informé des personnages, du jeu et des correctifs : trajets, prix, BiS, donjons, métiers.
- 578 guides pas à pas, dans l'application et en jeu : flèche, consignes, chemin sur la minicarte et la carte.
- Fiches personnage et compte, sacs et banque avec prix, hôtel des ventes, accès aux donjons et raids, messages privés.
- Carte en relief générée à partir des fichiers du jeu.
- Interface BigiUI : installation, mise à jour et retour en arrière en un clic.
- Gestionnaire d'addons : anciens addons remis à la demande, mises à jour CurseForge et GitHub, sauvegarde avant remplacement.
- Radar de groupes et mode donjon en jeu.

## Liaison en direct

L'addon affiche un anneau de points autour de la minicarte (ou un bloc de pixels, au choix), lu par l'application par capture d'écran. Aucune donnée n'est envoyée au jeu. Usage en zone grise au regard des conditions d'utilisation de Blizzard. Désactivation : `/bigitools direct`.

## Confidentialité

Toutes les données restent sur la machine (`%APPDATA%\BigiTools` sous Windows). Les questions au conseiller passent par Claude Code. Les fichiers de Blizzard sont extraits de l'installation du jeu et jamais distribués.

## Crédits et licences

Code sous licence GPL-3.0-or-later ([LICENSE](LICENSE)), sauf :
- `vendor/wow.export` : [wow.export](https://github.com/Kruithne/wow.export), MIT.
- `engine/data/guides/rxp/` et leurs traductions : [RestedXP](https://github.com/RestedXP/RXPGuides), CC BY-NC-SA 4.0, usage non commercial.
- `engine/data/guides/polestar/` et leurs traductions : Polestar, GPL-3.
- `engine/data/nav3d/` et `addon/BigiTools/Nav3D/` : cartes et moteur de marche de [Polestar](https://github.com/fitzforge/polestar), avec des portions de [Shortest Path Forever](https://github.com/cjber/shortest-path-forever) (Cillian Berragan), GPL-3.0-or-later (`engine/data/nav3d/CREDITS.md`).
- `engine/data/donjons.json` : entrées des donjons, d'après [QuestieDB](https://github.com/Questie/QuestieDB), GPL-3.
- `engine/data/donjons-journal.json` : identifiants des quêtes, boss et butins de donjon, relevés dans [Dungeon Journal](https://www.curseforge.com/wow/addons/dungeonjournal), par Exehn.
- `engine/data/caves.json` et liste des tuiles de minicarte : [OpenMap](https://www.curseforge.com/wow/addons/openmap), MIT, © 2026 OpenMap contributors (`engine/data/caves.LICENSE`).
- XP des quêtes et DPS des armes : EG Link (Efficient Games), CC BY 4.0.

Téléchargés à la source par l'application, sans copie dans ce dépôt :
- quêtes, PNJ et objets : [QuestieDB](https://github.com/Questie/QuestieDB), GPL-3 ;
- plans de donjon et position des boss : [Dungeon Journal](https://www.curseforge.com/wow/addons/dungeonjournal), par Exehn ;
- tables du client : [wago.tools](https://wago.tools/).

World of Warcraft est une marque de Blizzard Entertainment. Projet de fan, sans lien avec Blizzard.
