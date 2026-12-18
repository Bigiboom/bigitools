# BigiTools

Compagnon de jeu pour **World of Warcraft: Forever**, sur Windows et Mac. Une app de bureau, un addon en jeu et un Conseiller IA qui connaît tes persos, le jeu et ses patchs.

Pour l'IA, BigiTools passe par **ta propre installation de Claude Code** : tu utilises ton compte Claude, rien ne part ailleurs.

## Installation sur Windows

1. Télécharge `BigiTools-Setup-<version>.exe` dans la [dernière version](https://github.com/Bigiboom/bigitools/releases/latest).
2. Lance-le. BigiTools s'installe dans ton dossier utilisateur (pas besoin d'être administrateur), avec un raccourci sur le Bureau et dans le menu Démarrer.
3. Au premier lancement, un assistant fait le reste : dossier du jeu, addon, polices et images de ton jeu, base du jeu, puis il propose Questie, Dungeon Journal et TSM.

Windows peut afficher « Windows a protégé votre ordinateur » : l'installeur n'est pas signé (un certificat de signature est payant). Clique « Informations complémentaires », puis « Exécuter quand même ».

Les mises à jour se font toutes seules : BigiTools télécharge la nouvelle version en fond et te propose de redémarrer pour l'installer. Tes données restent dans `%APPDATA%\BigiTools`.

## Installation avec Claude Code

Tu as déjà Claude Code ? Ouvre un terminal, tape `claude`, puis colle ce message. Il installe BigiTools, ou le met à jour s'il est déjà là.

```text
Installe ou mets à jour BigiTools pour moi : https://github.com/Bigiboom/bigitools

1. Regarde mon système (Windows ou Mac).
2. Windows : récupère la dernière release avec
   https://api.github.com/repos/Bigiboom/bigitools/releases/latest,
   télécharge « BigiTools-Setup-*.exe » et lance-le. Il installe ou met à jour
   BigiTools ; mes données sont dans %APPDATA%\BigiTools et ne bougent pas.
3. Mac : vérifie Node.js avec « node --version » (22.13 ou plus ; sinon
   demande-moi avant « brew install node »), clone le dépôt dans ~/BigiTools
   (ou fais « git pull » s'il existe), puis « npm install » et « npm start ».
   Préviens-moi que macOS demandera l'autorisation « Enregistrement de l'écran ».
4. Dis-moi ce que tu as fait. Au premier lancement, l'assistant de BigiTools
   termine l'installation : dossier du jeu, addon, polices, base du jeu,
   et propose Questie, Dungeon Journal et TSM.
```

Pas encore Claude Code ? Il te le faut de toute façon pour le Conseiller : [claude.com/claude-code](https://claude.com/claude-code). Installe-le, tape `claude` dans un terminal pour te connecter, puis colle le message.

## Ce que ça fait

### Le Conseiller
Un assistant de jeu qui connaît tes persos, Forever et ses patchs. Il passe par ton Claude Code.
- Il lit tes persos : équipement, talents, sacs, banque, courrier, quêtes, métiers, réputations, or, position.
- Il s'appuie sur une base de savoir propre à Forever, en 25 fiches. On y trouve les 9 classes, tous les donjons, les raids et le BiS par spé. S'y ajoutent les métiers, le farm d'XP et d'or, le JcJ, le contenu neuf et les systèmes (héritage, campement, réputations).
- Il trace le trajet le plus rapide (vols, zeppelins, bateaux, pierre de foyer, téléportations) et ouvre une carte à côté du chat.
- Il trouve le plus proche : boîte aux lettres, aubergiste, maître de métier, vendeur, forge, monstre rare, PNJ ou monstre par son nom.
- Il donne les quêtes d'un donjon avec leurs chaînes préalables, les plans de montée de métier au moindre coût et les zones de récolte.
- Il sait où en est chaque perso pour entrer dans un donjon ou un raid : clé, harmonisation, prochaine étape.
- Il connaît les prix de l'hôtel des ventes (TSM et Auctionator) et te dit comment gagner de l'or : bonnes affaires qui se revendent, revente au PNJ, recettes rentables, ce qu'il faut vendre dans tes sacs.
- Il connaît ta BiS et le chemin de chaque objet, tes sessions de jeu (DPS, morts expliquées, butin à l'heure) et ce que les derniers hotfixes changent pour toi.
- Il retient ce que tu lui apprends (préférences, corrections) dans une fiche joueur, d'une session à l'autre.
- Tu peux coller une capture d'écran dans le chat. Trois modes : Auto, Rapide, Approfondi.

### Dans le jeu (addon BigiTools)
- L'addon enregistre l'état de chaque perso, relu par l'app à chaque `/reload` ou déconnexion.
- Radar de groupes : quand quelqu'un cherche du monde pour un donjon dont ton perso a besoin (quêtes, clé, objet BiS), une alerte s'affiche avec un bouton pour lui chuchoter. C'est toi qui envoies.
- Mode donjon : en entrant dans une instance, l'app ouvre tout seule ses boss, le butin qui t'intéresse, tes quêtes et tes accès.
- `/bt ta question` : la question part au Conseiller, sans capture d'écran (elle passe par la liaison en direct). Le bouton longue-vue de la minicarte envoie la question avec une capture d'écran. La réponse arrive dans l'app, puis Entrée, Ctrl+V, Entrée en jeu pour la réponse courte ou le GPS.
- Le GPS de la réponse est copié dans ton presse-papiers. Entrée, Ctrl+V, Entrée : une flèche TomTom pointe l'endroit, et un bouton « Cibler » prend le PNJ en cible.
- Deux voix au choix (péon, paysan, orc, humain, en français ou en anglais) : une quand ta question arrive, une quand la réponse est prête.
- Liaison en direct : voir plus bas.
- `/bigitools addons` liste en jeu les addons à mettre à jour.

### Les onglets de l'app
- Un objectif par perso (une clé, un objet, un métier, une somme d'or, un niveau) reste affiché à gauche avec sa prochaine étape.
- Personnage, en quatre vues :
  - Équipement : fiche façon jeu, durabilité, vue 3D.
  - BiS : pré-raid et raid de ta spé (détectée d'après tes talents), d'après Method, Wowhead et Icy Veins, avec ce que tu portes, ce que tu as en sac et le chemin de chaque objet.
  - Sessions : le bilan de chaque session, tiré des journaux du jeu : monstres tués et butin à l'heure, DPS, sorts, et chaque mort avec ses 10 dernières secondes.
  - Compte : tous tes persos (repos estimé, recharges de métier, verrous de la semaine, courrier qui expire, alertes) et « qui sait quoi » (recette, quête, réputation, objet).
- Journal de quêtes : ton journal, et une vue Donjons avec les quêtes de chaque donjon, leurs chaînes préalables et un guide pas à pas.
- Accès : un tableau des 37 donjons et raids de Forever, perso par perso. Pour chaque case, les quêtes de donjon faites et l'état des clés et harmonisations (Amulette drakefeu, Sceau d'ascension, Broche des Gardiennes, Clé squelette…). Un clic montre les étapes restantes, avec le GPS de chacune.
- Carte : monde en relief tiré de tes fichiers du jeu. Quêtes, maîtres de vol, services, maîtres, marchands, forges, filons, herbes, monstres rares, recherche par nom, trajet en un clic.
- Sacs et banque : chaque objet avec son prix PNJ et HV, ses ventes par jour, ce que tu en as ailleurs, et un conseil (garder, vendre au PNJ, vendre à l'HV) toujours accompagné de sa raison. La valeur de tes sacs, de ta banque et de tout le compte.
- Hôtel des ventes : prix TSM de ton serveur et de la région (à jour toutes les heures sans passer à l'HV) et tes scans Auctionator. Fiche complète d'un objet, bonnes affaires filtrées par ce qui se vend vraiment (faux bons plans signalés), revente au PNJ, rentabilité de tes recettes, recettes à apprendre.
- Messages privés : tes conversations, par perso et par contact.
- Addons : un gestionnaire complet. Il vérifie les mises à jour toutes les 6 heures (CurseForge et GitHub) et peut les installer seul. Il propose le top 50 des addons Forever, installe un addon depuis un lien et sauvegarde toujours l'ancienne version avant de la remplacer. Un assistant IA dédié aide à trouver ou réparer un addon, et il demande ta confirmation avant toute installation.
- Réglages : voix, modèle du mode Approfondi, mises à jour automatiques des addons, fiche joueur, vérification de l'installation.
- La barre de gauche liste tous tes persos. Les objets, quêtes, PNJ et sorts cités ouvrent leur page Wowhead.

### En arrière-plan
- Les données du jeu sont relues à chaque `/reload`.
- Quand le client du jeu ou QuestieDB change, BigiTools reconstruit sa base (quêtes, PNJ, objets).
- Les hotfixes officiels de Blizzard sont lus, résumés et reportés dans les fiches de savoir.

## Il te faut

- World of Warcraft: Forever installé.
- Rien d'autre à installer avec l'installeur Windows ou le zip Mac : le moteur tourne avec le Node.js intégré à BigiTools. Depuis le code : [Node.js](https://nodejs.org/) 22.13 ou plus récent.
- [Claude Code](https://claude.com/claude-code), connecté à ton compte Claude : ouvre un terminal, tape `claude` et suis la connexion. Un abonnement Claude est nécessaire pour le Conseiller.
- Conseillé : les addons Questie (avec QuestieDB), Dungeon Journal, TomTom et Auctionator. Avec Dungeon Journal, la liste des quêtes de chaque donjon et raid est la sienne, plus complète. L'assistant de premier lancement installe Questie, QuestieDB et Dungeon Journal en un clic : sans eux, la base de quêtes est moins complète.
- Conseillé pour l'hôtel des ventes : [TradeSkillMaster](https://tradeskillmaster.com/download), l'addon et son appli Windows (compte TSM gratuit). L'appli met à jour les prix de ton serveur toutes les heures, sans que tu passes à l'HV. L'assistant installe l'addon et ouvre la page de l'appli. Sans TSM, les prix viennent de tes scans Auctionator.
- Les listes BiS de Wowhead et Icy Veins sont livrées avec BigiTools : l'emplacement et le numéro de chaque objet, avec le lien et la date du guide d'origine.
- Optionnel : une clé [TypeSafe](https://typesafe.ai) dans la variable `TYPESAFE_API_KEY`. Le mode Auto choisit alors entre réponse rapide et réflexion approfondie avec un petit modèle de tri. Sans clé, le tri se fait par mots-clés.

## Installation à la main

### Windows, avec l'archive (sans installation)

1. Télécharge `BigiTools-<version>-windows.zip` dans l'onglet Releases et décompresse-la où tu veux.
2. Lance `Lancer BigiTools.cmd`. Cette version ne se met pas à jour toute seule : elle te prévient quand une nouvelle version sort.
3. L'assistant de premier lancement vérifie tout. Il installe l'addon, extrait les polices et images de ton jeu et construit la base du jeu (une à trois minutes).

### Windows ou Mac, depuis le code

```
git clone <adresse de ce dépôt>
cd BigiTools
npm install
npm start
```

`npm install` installe l'app, le moteur et le module 3D. Pour fabriquer l'exécutable : `npm run package:win` ou `npm run package:mac`.

## Mac

Chaque version contient un zip Mac, construit par GitHub sur un Mac : `BigiTools-<version>-mac-arm64.zip` pour les Mac à puce M, `-mac-x64.zip` pour les Mac Intel.

1. Télécharge le zip qui correspond à ton Mac, ouvre-le et glisse `BigiTools.app` dans Applications.
2. L'app n'a pas de signature Apple (elle coûte 99 $ par an). macOS la bloque donc au premier lancement. Ouvre le Terminal et tape une seule fois :
   ```
   xattr -cr /Applications/BigiTools.app
   ```
3. Lance BigiTools. Pour la liaison en direct, macOS demandera l'autorisation « Enregistrement de l'écran ».

Ce qui change par rapport à Windows :

- Pas d'installation automatique des mises à jour : BigiTools te prévient quand une nouvelle version sort, tu remplaces l'app par la nouvelle.
- Dossier du jeu cherché dans `/Applications/World of Warcraft/_forever_`, sinon l'assistant te le demande.
- La version Mac est construite et lancée sur un Mac de GitHub à chaque version, mais pas encore testée avec le jeu sur un vrai Mac. Si quelque chose casse, utilise le bouton « Signaler un bug » (insecte, en haut de l'app).
- Un iPad en second écran (Sidecar) marche avec le mode tactile : Réglages, « Mode tactile », Activé.

## Liaison en direct

L'addon affiche une colonne de petits carrés noirs et blancs au bord droit de l'écran, en haut. L'app la lit par capture d'écran, sur ton PC, sans IA : position, orientation, vie, mana, quête suivie, cible, or, sacs. Rien n'est envoyé au jeu.

C'est une lecture de l'écran, pas une modification du jeu. Ça reste une zone grise vis-à-vis des conditions d'utilisation de Blizzard. `/bigitools direct` en jeu coupe ou remet la colonne.

## Données et vie privée

- Tout reste sur ton ordinateur : persos, prix, conversations, base du jeu. Sous Windows, dans `%APPDATA%\BigiTools`.
- Le Conseiller envoie tes questions et les données utiles de ton perso à Claude, par ta session Claude Code.
- Les fichiers de Blizzard (polices, images, terrain, voix) sont extraits de ton propre jeu au premier lancement. Ce dépôt n'en contient aucun.

## Mises à jour automatiques

Toutes les 6 heures, BigiTools regarde :

- Le client du jeu ou QuestieDB a changé ? BigiTools reconstruit sa base, sans IA.
- Blizzard a publié des hotfixes sur le fil officiel « WoW: Forever Hotfixes » ? Un seul appel Claude (modèle Sonnet) les résume dans `knowledge/hotfixes.md`. Il signale aussi les passages des fiches devenus faux.

## Organisation du dépôt

- `app/` : l'app de bureau (Electron), avec la fenêtre, l'interface et la capture de la liaison en direct.
- `engine/` : le moteur local. Base du jeu, carte, trajets, métiers, serveur MCP du Conseiller.
- `agent/` : les consignes du Conseiller.
- `knowledge/` : la base de savoir sur Forever, en Markdown.
- `addon/BigiTools/` : l'addon en jeu.
- `vendor/wow.export/` : copie adaptée de [wow.export](https://github.com/Kruithne/wow.export) (MIT), pour la 3D et la lecture des fichiers du jeu.

## Sources et crédits

- Quêtes, PNJ et objets : [Questie / QuestieDB](https://github.com/Questie/QuestieDB), lus depuis l'addon installé.
- Tables du client : [wago.tools](https://wago.tools/).
- Lecture des fichiers du jeu et vue 3D : [wow.export](https://github.com/Kruithne/wow.export), licence MIT.
- Liste des tuiles de minicarte, emplacement des cartes de grottes et de mines, et assemblage des grottes d'après les images de minicarte du jeu (`engine/data/caves.json`) : reprises du projet [OpenMap](https://www.curseforge.com/wow/addons/openmap), licence MIT, © 2026 OpenMap contributors (texte de la licence dans `engine/data/caves.LICENSE`). Les images viennent des fichiers du jeu.
- Cartes de donjon : lues dans l'addon Dungeon Journal installé chez le joueur, au moment de l'affichage (rien n'est copié). Ta position en donjon : retrouvée sur ta minicarte, d'après la minicarte du donjon dans les fichiers du jeu.
- La base de savoir résume des sources publiques (Blizzard, Warcraft Tavern, Method, warcraft.wiki.gg, Wowhead) et les données d'addons installés chez l'auteur (ForeverGuides, RestedXP, Polestar, DBM). Chaque fait porte son niveau de fiabilité et ses sources.
- Guides de l'onglet Guide (`engine/data/guides/`) :
  - [RestedXP](https://github.com/RestedXP/RXPGuides) (addon RXPGuides) : 282 guides convertis et traduits, licence CC BY-NC-SA 4.0. Merci à l'équipe RestedXP. Pas d'usage commercial.
  - Polestar (Polestar_Guides, _Horde, _Alliance) : 294 guides convertis et traduits, licence GPL-3. Merci à ses auteurs.
  - Les traductions françaises gardent la licence du guide d'origine. Détail et outils : `engine/data/guides/README.md`.
- XP des quêtes et DPS des armes : EG Link (Efficient Games), licence CC BY 4.0. Noms français manquants : infobulles Wowhead.
- Trajets à pied : les cartes de marche de Polestar (Polestar_Nav) sont lues sur le PC du joueur, au moment du calcul ; rien n'est copié dans ce dépôt.
- World of Warcraft est une marque de Blizzard Entertainment. BigiTools est un projet de fan, sans lien avec Blizzard.

## Licence

MIT, voir [LICENSE](LICENSE), sauf :
- `vendor/wow.export` : sa propre licence MIT ;
- `engine/data/guides/rxp/` et les traductions de ces guides : CC BY-NC-SA 4.0 (RestedXP) ;
- `engine/data/guides/polestar/` et les traductions de ces guides : GPL-3 (Polestar).
