# Journal des changements

## 0.14.1 (21 décembre 2026)

- Tests et exemples du code : uniquement des persos inventés.
- Avant chaque construction de l'app et chaque envoi sur GitHub, un contrôle bloque toute donnée du joueur (persos, royaumes, guilde, compte du jeu, chemins du PC, e-mail).

## 0.14.0 (21 décembre 2026)

- Guide suivi dans le jeu : l'addon affiche la flèche et la consigne de l'étape (« Prends telle quête », « Rends-la à tel PNJ ») sans que l'app soit sous tes yeux. Le guide choisi dans l'app part au jeu à ton prochain /reload. Boutons « Fait » et « Retour » sur la flèche, réglages dans /bigitools.
- La flèche calcule son chemin à pied dans le jeu, depuis l'endroit où tu es, avec les mêmes cartes et les mêmes règles que l'app : routes, sentiers, murailles, ascenseurs, villes souterraines, villes ennemies évitées. Quand tu t'éloignes à plus de 35 m du chemin, elle en calcule un autre. Sur trois trajets test (Maleterres de l'ouest, sortie de Fossoyeuse, Durotar), le chemin calculé en jeu est celui de l'app.
- Ce calcul a besoin de Polestar installé : ses cartes de marche (cartes de Leffe, GPL-3) sont lues sur ton PC et jamais distribuées avec BigiTools. Au lancement, l'app en écrit trois addons de cartes (BigiTools_Nav_EK, _Kalimdor, _Zephras) dans ton dossier du jeu, à relancer une fois. Sans Polestar, la flèche suit les chemins préparés par l'app.
- Le chemin suivi est tracé sur ta minicarte et sur la grande carte. /bigitools minicarte et /bigitools carte les coupent ou les remettent.
- Nouvelle flèche « Anneau » : un cercle discret, un arc et une pointe qui tournent, verts droit devant et rouges derrière toi, avec un halo plus fort dans l'axe. Elle tourne en douceur au lieu de sauter d'un virage à l'autre.
- /bigitools chemin dit ce que la flèche a calculé et ce que ça a coûté. Les 80 derniers calculs sont gardés dans la sauvegarde de l'addon pour comprendre un trajet raté.
- Onglet Guide : un rappel « fais /reload » reste affiché tant que le jeu suit un autre guide que l'app. Avant, le message disparaissait en quelques secondes.
- Direct : l'app ne saute plus une image sur deux en lisant l'écran du jeu. Elle en lit jusqu'à 10 par seconde, au lieu de 5 à 6.
- Itinéraires à pied refaits sur les cartes à étages de Polestar : la muraille de Fossoyeuse n'est plus traversée, les sentiers sont suivis, les crêtes trop raides sont évitées.

## 0.13.12 (18 décembre 2026)

- « Signaler un bug » : une capture de BigiTools part maintenant avec chaque rapport, pour corriger plus vite. Les pseudos sont masqués (tes persos, leur royaume, leur guilde, les joueurs qui t'ont écrit) et tes messages privés sont floutés. Si le masque n'est pas visible dans l'image, la capture n'est pas prise et le rapport part sans elle.
- « Voir ce qui sera envoyé » montre aussi la capture, telle qu'elle partira.

## 0.13.11 (18 décembre 2026)

- « Signaler un bug » en un clic : écris ce qui ne va pas, clique sur « Envoyer », c'est fini. Plus besoin de compte GitHub ni de coller une capture. Sans connexion, le rapport est gardé et part tout seul plus tard.
- Le rapport contient ce qu'il faut pour corriger : guide et étape, quêtes en cours avec leurs objectifs, 60 dernières actions (étapes affichées, quêtes prises et rendues, position), classe, niveau, version et dernières erreurs. Jamais le nom de tes persos, ton royaume ni tes messages. « Voir ce qui sera envoyé » montre le texte exact. La capture de l'app est au choix, décochée au départ.
- Icône du bouton « Signaler un bug » : elle s'affichait comme une image cassée, surtout sur Mac. Les images du jeu ajoutées par une mise à jour sont maintenant extraites toutes seules, une minute après le lancement.

## 0.13.10 (18 décembre 2026)

- Guide repris en cours de route : il repart de là où tu en es vraiment. Avant, un guide de zone déjà bien entamé (42 quêtes du Mont Hyjal rendues) repartait sur son intro « Vole vers Long-Guet, lie ta pierre de foyer ». Quelques quêtes faites en avance ou venues d'un autre guide ne font rien sauter.
- Itinéraires sur plusieurs zones : la partie à monture suit enfin les vrais chemins (tunnels, cols) au lieu de passer à vol d'oiseau à travers les montagnes. Le relief du jeu est livré avec l'app pour Kalimdor et les Royaumes de l'Est. Le guide dit quel vol prendre (« Prends le vol à X pour Y »), et la carte trace tout le trajet : monture en jaune, vols en pointillés bleus. Exemple : du Mont Hyjal à Reflet-de-Lune, vol pour Long-Guet puis tunnel des Grumegueules (avant : 5 min à monture à travers la montagne).
- Une étape sans quête déjà derrière toi (vol, pierre de foyer, point de vol, maître) ne revient plus. Avant, l'intro d'Hyjal réapparaissait dès que le guide t'envoyait à Reflet-de-Lune.
- « Utilise … » ou « Clique sur … » pour une quête que tu n'as pas ne s'affiche plus seul. Un objet qui lance une quête déjà prise n'est plus demandé.
- Assistant : il travaille toujours sur le perso affiché dans l'app (avant : le dernier perso mis à jour, parfois un niveau 1). Il peut placer le guide à l'étape de ton choix (« aller à l'étape N »).
- Journal de tes parties, gardé sur ton PC (30 jours) : ce que le guide affichait et ce que tu as fait en jeu. Il sert à repérer chaque écart entre le guide et ton jeu réel.
- Contrôle automatique des 578 guides avant chaque version : un joueur simulé suit chaque guide et le reprend à 25, 50 et 75 %. Aucune version ne sort si un contrôle échoue. Rapport : docs/CONTROLE-GUIDES.md.

## 0.13.9 (18 décembre 2026)

- Base du jeu : 758 vraies quêtes de Forever étaient absentes, à cause d'une table du client incomplète. Elles sont rétablies (6 124 quêtes) en croisant avec la liste des quêtes de Forever de Polestar (GPL-3). Les guides retrouvent leurs noms, leurs PNJ et leurs lieux, et l'assistant les connaît.
- Correcteur de guides complet : chaque quête n'est montrée qu'aux classes et aux races qui peuvent la prendre. Une quête prise trop tôt est déplacée au prochain passage chez le même PNJ, quand ton niveau l'atteint. Les quêtes exclusives et les quêtes d'introduction sont jugées sur ton journal. Les quêtes retirées de Forever disparaissent des guides.
- État de BigiTools : une pastille dans la barre du bas indique si tout est à jour. Un clic ouvre le panneau, avec l'appli, l'addon, la base du jeu, le direct et ton dernier /reload, chacun avec son bouton pour le remettre à jour. La reconstruction de la base s'y suit en direct.
- Hotfixes : une date déjà présente dans les fiches n'est plus intégrée une seconde fois. Une installation neuve reçoit ceux qui manquent. Les hotfixes officiels du 17 décembre sont dans les fiches.
- Assistant : les questions sur les sorts, les buffs, les talents et la façon de jouer une classe passent en mode Approfondi.
- Guide : « En chemin : Fly to Cabestan » devient « Vole vers Cabestan » (et les bateaux, zeppelins et trams).
- La base du jeu se reconstruit seule au premier lancement, en une minute environ.

## 0.13.8 (18 décembre 2026)

- Assistant : il connaît enfin les sorts et les talents de Forever. Ils sont tirés du client du jeu : 32 000 sorts avec leur description officielle et leurs vrais chiffres, leur niveau d'apprentissage, leur coût, leur recharge, leur durée, leur classe, leur arbre et leur place dans les talents.
- Trois nouveaux outils pour l'assistant : la fiche d'un sort avec tous ses rangs, la recherche « quel sort fait X » sur toutes les classes (vitesse d'attaque, réduction de dégâts…), et les sorts et talents d'une spé niveau par niveau.
- L'assistant doit les consulter avant de répondre sur un sort, un buff ou un talent. Il ne répond plus « non vérifié pour Forever ».
- La base du jeu se reconstruit toute seule au premier lancement de cette version, en une minute environ.

## 0.13.7 (18 décembre 2026)

- Correcteur de guides : chaque guide est relu contre la base du jeu au moment où il s'ouvre. Les 576 guides sont concernés.
  - Le bon PNJ pour chaque quête : 834 donneurs et receveurs étaient faux dans les guides RestedXP (« auprès de Kebok » pour une quête de Krazek), 15 chez Polestar. Si ce PNJ n'est pas là où l'étape t'emmène, le guide t'emmène vers lui.
  - Une quête prise avant sa quête préalable est déplacée juste après le rendu de cette dernière.
- Quête pas encore disponible (niveau requis, quête préalable pas faite) : le guide ne te la demande plus. Il la garde de côté et te la repropose dès qu'elle devient disponible.
- « Rends X » sur une quête pas terminée devient « Finis d'abord : … », avec le lieu de l'objectif et sa zone de chasse, même pour les guides qui n'ont pas de coordonnées.
- Fiche de quête : les quêtes qui ne demandent que des objets affichent enfin leurs objectifs.
- Outil `engine/tools/audit-guides.mjs` : compte les erreurs restantes dans tous les guides, à lancer avant chaque version.

## 0.13.6 (17 décembre 2026)

- Suivi des rendus de quête : le guide restait parfois bloqué sur « Rends … » alors que la quête était rendue. C'était le cas quand ton journal avait des titres repliés : l'addon ne voyait pas les quêtes rangées dessous et ne signalait jamais leur disparition. L'addon demande maintenant au jeu, quête par quête, si elle est encore dans ton journal.
- Si la suite d'une quête est dans ton journal, le guide sait que la quête d'avant est rendue, même sans /reload et même avec un ancien addon.
- Les objectifs reçus en direct sans texte affichent le nom du mob ou de l'objet (« Tue : Tigre de Strangleronce »).
- Addon 0.13.12.

## 0.13.5 (17 décembre 2026)

- Zones de chasse : quand une étape demande de tuer des mobs ou de récupérer un objet sur eux, la carte montre tous leurs points d'apparition, une couleur par mob, avec la légende sous l'étape. Le plein écran cadre toute la zone.
- Quête rendue : l'addon signale au guide chaque quête que tu rends, au moment où le jeu le dit. Le rendu se valide en quelques secondes, sans /reload, même pour une quête sans objectif.
- Carte du plein écran : déplacée ou zoomée à la main, elle reste où tu l'as mise jusqu'à l'étape suivante. Le bouton « Recadrer sur le guide » rend la main au cadrage.
- La carte vise d'abord les quêtes de l'étape : le maître de vol ou l'aubergiste d'à côté passent après.
- Une quête « laissée en route » le reste après un redémarrage de l'appli. Une étape suivante passée avec « Passer » compte comme preuve que tu es plus loin.
- Bouton « Recommencer » dans l'onglet Guide : les étapes passées et celles que le jeu peut revérifier sont revues d'après ton perso. Maître, marchand et pierre de foyer déjà faits restent faits.
- Version Mac : construite sur les Mac Intel de GitHub (les Mac Apple Silicon manquaient et les constructions étaient annulées). Les deux versions sont toujours fournies.
- Addon 0.13.11.

## 0.13.4 (17 décembre 2026)

- Groupe : la progression des quêtes est partagée entre les membres qui ont BigiTools. Sous chaque ligne d'étape du guide, une pastille par coéquipier : « Ana : 3/8 », « Grokk : rendue », « Ana : pas prise ». Vert : c'est fait. Aucun serveur : l'addon passe par les messages d'addon cachés du groupe (numéros de quêtes et compteurs, jamais de texte, jamais en raid).
- Fiche de quête : elle échouait sur 2 156 quêtes. Pour l'assistant, la fiche restait vide. Pour le direct, une de ces quêtes nouvelle dans ton journal bloquait la mise à jour des sacs et des quêtes jusqu'au /reload. C'est corrigé.
- Le journal de l'appli nomme la fonction qui échoue, pour les rapports de bug.
- Addon 0.13.10 : il faut l'avoir des deux côtés pour voir la progression de l'autre.

## 0.13.3 (17 décembre 2026)

- Points de vol : l'addon les relève maintenant quand tu ouvres la carte d'un maître de vol. L'ancien relevé les donnait tous comme connus, même à un perso de niveau 1, et l'itinéraire te faisait prendre des vols que tu n'avais pas. Ouvre une fois la carte d'un maître de vol sur chaque continent, puis /reload. En attendant, l'itinéraire suppose tous les vols connus et le signale.
- Guide : si tu as sauté une quête à prendre et que tu es déjà plus loin, dans une autre zone, le guide ne te renvoie plus la chercher. Il la signale « laissée en route » et te la reproposera si tu repasses devant le donneur.
- Métiers et sorts appris passent en direct par la bande de pixels, sans /reload : « Monte Couture à 60 » ou « Apprends … » se valident dès que c'est fait. La bande garde la même taille.
- Maître de classe : l'étape « Apprends tes sorts » s'appuie sur la liste que l'addon relève chez ton maître. Elle disparaît quand tu n'as plus rien à apprendre, et un sort compte comme appris si tu en connais un rang supérieur.
- Voyages : tous les bateaux, zeppelins, dirigeables, le tram et les portails de Forever, avec leurs quais exacts (avant, seulement 4 liaisons écrites à la main). Teldrassil est traitée comme une île.
- Les quêtes d'une même chaîne qui portent le même nom sont numérotées : « (1re partie) », « (2e partie) ».
- L'assistant vérifie l'état de ton perso avant de répondre quand tu lui dis qu'il se trompe, et il renvoie vers « Signaler un bug » au lieu de proposer de modifier le code.
- Bandeau du plein écran : portrait de repli si l'image du péon ne se charge pas.
- Addon 0.13.9.

## 0.13.2 (17 décembre 2026)

- Métiers : avant de lancer un guide d'artisanat, tu choisis jusqu'à quel niveau monter, et BigiTools affiche le plan. Il donne le coût total (HV, marchands, formations, recettes), ton argent et ce qu'il te manque. Les achats sont rangés arrêt par arrêt, dans l'ordre du trajet : la ville avec un HV la plus proche, puis les marchands et le maître près de cet HV. Il signale aussi les formations avec le niveau requis et les changements de maître en route. Tu valides ou tu annules.
- La première étape du guide est l'achat de tous les composants jusqu'à ton objectif ; ensuite viennent les crafts, puis le guide s'arrête à ton objectif. Le bouton « Plan » sur l'étape change l'objectif en route.
- Addon 0.13.6 : quand tu ouvres un maître, l'addon relève le prix de ses formations et recettes (tarifs exacts de Forever), pour compléter le coût du plan.

## 0.13.1 (17 décembre 2026)

- Bouton « Signaler un bug » (le petit insecte en haut à droite) : décris le problème, BigiTools ouvre un rapport déjà rempli sur GitHub (version, système, onglet, étape du guide, dernières erreurs). Une capture de l'appli est dans ton presse-papiers : Ctrl+V pour la joindre. Le texte ne contient ni le nom de tes persos ni les chemins de ton PC. Un bouton copie aussi le rapport pour l'envoyer autrement.
- Guides de métier : pour les composants, tu choisis entre farmer et acheter à l'HV (prix estimé affiché). Sans choix, l'HV quand son prix est connu. Ton choix est gardé pour la suite et se change dans les réglages du guide.
- Guide en plein écran : la carte ne fait plus d'aller-retour quand tu te déplaces (le suivi et le cadrage du guide se disputaient la vue).

## 0.13.0 (17 décembre 2026)

- Nouvel onglet Guide : tous les guides de RestedXP (282) et de Polestar (294), Horde et Alliance, en français. Le suivi avance d'après l'état réel de ton perso (journal, sacs, argent, métiers, réputations). Gros boutons pour monter en niveau, les métiers, le farm AoE, les quêtes de classe, les réputations, les quêtes de donjon, les montures, l'exploration et les événements.
- Monter en niveau propose le guide fait pour ton niveau et dit pourquoi, puis les zones de ton niveau, une carte par zone avec ses versions (RestedXP, Polestar, avec donjons). Tu peux chercher une zone, un niveau ou une source ; « Voir les autres guides » range le reste par tranche de 10 niveaux.
- Métiers montre d'abord les tiens (rang, plafond atteint, guide seul ou en duo avec un métier que tu as déjà). Pour la récolte, des boucles de nœuds sur la carte ; pour l'artisanat, les composants, leur prix et ce qu'il te manque.
- Farm AoE pour le mage et le paladin, avec les spots et le rythme.
- À gauche, la bulle de l'étape dit quoi faire, où, pourquoi, par quel chemin, et pourquoi l'étape d'avant est validée. À droite, un assistant qui sait où tu en es explique une étape ou réajuste le guide (passer, revenir, changer de guide). Chaque guide garde sa conversation.
- En plein écran, un péon (un paysan côté Alliance) annonce l'objectif en gros dans un bandeau, l'assistant passe à droite et la carte cadre tout le trajet.
- Les trajets suivent les routes, passent par les portes et les ponts, et prennent vols, bateaux et zeppelins. Dans une grotte, le chemin part de son entrée et suit les couloirs de sa carte.
- Base de quêtes maison de 4 283 quêtes (donneurs, objectifs, XP, enchaînements). Quand le jeu n'a pas le nom ou l'objectif en français, BigiTools le reprend de Wowhead.
- Le code de pluriel du jeu (« |4personnage tué:personnages tués; ») n'apparaît plus dans les objectifs.
- Sources et licences des guides : RestedXP (CC BY-NC-SA 4.0), Polestar (GPL-3), XP des quêtes d'Efficient Games (CC BY 4.0). Le détail est dans `engine/data/guides/README.md`.

## 0.12.10 (17 décembre 2026)

- Carte fluide : ton point et ceux de ton groupe glissent en douceur entre deux positions reçues (60 images par seconde), au lieu de sauter. En mode suivi, la carte glisse avec toi. Un saut (pierre de foyer, autre zone) reste immédiat.

## 0.12.9 (17 décembre 2026)

- Grottes : 288 au lieu de 38. Les 250 nouvelles sont rebâties comme ta minicarte les montre à l'intérieur : images de minicarte du jeu posées à leur place et tournées comme la grotte (méthode et emplacements d'OpenMap, licence MIT). Exemple : la grotte des harpies de Mille pointes.
- Grottes instantanées : une minute après le lancement, BigiTools lit une fois les 1 460 images des grottes dans ton jeu installé (environ 1 min 30), puis prépare toutes les grottes. Un clic s'affiche ensuite en une fraction de seconde.

## 0.12.8 (17 décembre 2026)

- Grottes : le bandeau s'affiche tout de suite au clic, avec « chargement » pendant le premier téléchargement de l'image (environ 10 s, une seule fois par grotte). Avant, rien n'indiquait l'attente.
- Grottes à plusieurs niveaux (Fargodeep, Mont Rochenoire, La cave du maître) : un seul repère, et des boutons « Niveau 1 / Niveau 2 » dans le bandeau.

## 0.12.7 (17 décembre 2026)

- Carte : 38 grottes et mines (Mine de Fargodeep, Caverne des Terrevent, Grottes des Tisse-nuit, Mont Rochenoire…). Un repère ⛏ en vue rapprochée ouvre la carte de la grotte, posée à sa place. Quand tu entres dans une grotte, la carte zoome toute seule dessus, et se referme quand tu en sors. Images : fichiers du jeu ; emplacements : OpenMap (licence MIT).
- Addon en jeu 0.13.5 : dit à l'app si tu es à l'intérieur (grotte, mine).

## 0.12.6 (17 décembre 2026)

- Ta position dans les donjons : le jeu la cache aux addons, mais il dessine ta minicarte. BigiTools la retrouve sur la minicarte du donjon tirée des fichiers du jeu (comparaison d'images, sur ton PC, sans IA) et l'affiche dans l'onglet « Ta position » de la carte du donjon, ouvert tout seul en entrant. Marche dans les donjons à terrain ouvert (Cité de Dalaran, Sommet d'Hyjal, Profondeurs des Saisons, Zul'Farrak, Stratholme…) ; pas encore dans ceux faits d'un seul bâtiment (Gnomeregan, Rochenoire, Maraudon…). Plus fiable avec une minicarte fixe, nord en haut.
- Addon en jeu 0.13.4 : donne à l'app l'emplacement de ta minicarte.

## 0.12.5 (17 décembre 2026)

- Cartes de donjon : la carte s'ouvre bien toute seule en entrant dans un donjon ou un raid. Dans certaines instances, le jeu donne la carte de la zone dehors (sans position) ; l'addon envoie maintenant toujours l'instance.
- Addon en jeu 0.13.3.

## 0.12.4 (17 décembre 2026)

- Cartes de donjon dans l'onglet Carte (menu « Donjons… ») : 38 donjons et raids, étage par étage, boss numérotés, flèches pour passer d'un étage à l'autre, liste des boss à droite. En instance, la carte du donjon s'ouvre toute seule. Les cartes viennent de l'addon Dungeon Journal installé chez toi (le jeu n'en a pas) ; pour les donjons classiques, l'image vient du jeu lui-même. Le jeu ne donne pas ta position dans un donjon.

## 0.12.3 (17 décembre 2026)

- Carte : ton groupe en direct. Chaque membre apparaît avec son nom, à la couleur de sa classe ; au survol, son niveau et sa vie. Le jeu donne leur position hors des instances. Il suffit que ton addon soit à jour : tes coéquipiers n'ont rien à installer.
- Carte en plein écran (Échap pour revenir) et panneau de droite masquable.
- Addon en jeu 0.13.2.

## 0.12.2 (16 décembre 2026)

- Conseiller : les outils (prix HV, sacs, savoir, carte…) manquaient dans l'installeur Windows depuis la 0.10.4 et dans le zip Mac. Le Conseiller répondait « serveur BigiTools injoignable ». Ils sont inclus, et la construction Mac vérifie désormais que le serveur répond avant de publier.
- Installation neuve : la carte du monde et les plans de métiers restaient vides, faute de 9 tables du jeu jamais téléchargées. Elles le sont, et une installation existante les récupère à la prochaine vérification.
- Carte : bouton « Suivre mon perso ». La carte reste centrée sur toi en direct, le zoom aussi ; la faire glisser la libère.

## 0.12.1 (16 décembre 2026)

- Version Mac : un zip pour les Mac à puce M et un pour les Mac Intel, construits par GitHub sur un Mac à chaque version. Pas de signature Apple : une commande dans le Terminal au premier lancement (voir le README). Sur Mac, les mises à jour sont annoncées, pas installées toutes seules.
- Mode tactile (Réglages) : toucher un objet ouvre son infobulle avec « Comment l'obtenir » et Wowhead, appui long = clic droit, boutons plus grands, carte au doigt (glisser, pincer). Automatique sur écran tactile ; à activer pour un iPad en second écran d'un Mac.

## 0.12.0 (16 décembre 2026)

- Sacs et quêtes en direct : un objet déplacé, utilisé, vendu ou ramassé, une quête qui avance s'affichent dans BigiTools en 2 à 3 secondes, sans /reload. Fiable même quand des images se perdent.
- Menu de l'addon en jeu (Ctrl+clic sur la longue-vue, ou /bigitools) : liaison en direct, infobulle, radar, journaux, bouton longue-vue. Plus besoin de commandes.
- Bloc de pixels déplaçable à la souris, et forme au choix : colonne, large, bloc ou carré, même contenu. Aperçu immédiat avec un cadre doré, un seul /reload à la fin.
- BigiTools retrouve le bloc où qu'il soit à l'écran, même déplacé sans /reload. La barre d'état affiche le nombre d'images lues par seconde.
- Sacs en grille : les objets reçus en direct s'affichent à leur nouvelle case.
- Addon en jeu 0.13.1.

## 0.11.0 (16 décembre 2026)

- Infobulle d'objet en jeu : au survol, sous l'en-tête BigiTools, le prix de la moins chère en vente (TSM), le nombre d'enchères et de ventes par jour, le conseil pour ton perso (garder et pourquoi, vendre à l'HV avec le gain net, vendre au PNJ), la BiS, et ce que tes autres persos en ont. /bigitools infobulle pour la couper.
- Prix : TSM d'abord partout (mis à jour toutes les heures par l'appli TSM) ; Auctionator seulement si TSM n'a rien. Le gain net se calcule sur la moins chère en vente.
- /bt ta question : la question part au Conseiller sans capture d'écran, par la liaison en direct. Le bouton longue-vue garde la question avec capture. /ia est retiré.
- Fenêtre de question du bouton longue-vue : une croix, et Échap la ferme même hors de la zone de texte.
- Déconnexion : l'or et l'XP ne sont plus remplacés par des zéros.
- Messages privés : les amis Battle.net apparaissent sous leur pseudo, plus sous un code du jeu, et sans doublon.
- Console Addons : nouvelle conversation après chaque installation ou mise à jour validée (le contexte ne grossit plus), bouton « Nouvelle conversation ».
- Sons : le volume suit l'oreille (bas veut dire vraiment bas). Le rappel des addons en jeu ne joue plus de son.
- Addon en jeu 0.11.2.

## 0.10.4 (16 décembre 2026)

- Installeur Windows : `BigiTools-Setup-<version>.exe` installe BigiTools dans ton dossier utilisateur, avec raccourcis Bureau et menu Démarrer.
- Mises à jour automatiques pour la version installée : téléchargement en fond, installation au redémarrage. La version en archive te prévient quand une nouvelle version sort.
- Plus besoin d'installer Node.js : le moteur tourne avec celui intégré à BigiTools.
- Au lancement, BigiTools propose d'installer l'addon en jeu quand celui livré est plus récent.

## 0.10.3 (16 décembre 2026)

Revue complète du code de la 0.10.
- MP : ceux de WIM sont de nouveau importés (l'import échouait depuis la 0.10).
- Prix HV : un objet à suffixe (« … de l'aigle ») prenait le prix d'une variante au hasard. C'est maintenant l'objet de base, ou la médiane des variantes.
- Sacs : les objets demandés par une quête sont protégés pour toutes les quêtes. Un objet vert ou mieux sans prix HV connu n'est plus conseillé au PNJ. « Vendre mon stock » ne propose plus un objet dont un autre perso a besoin.
- BiS : anneaux, bijoux et armes portés dans l'autre case bien comptés ; le même objet unique n'est plus conseillé deux fois ; niveau requis respecté.
- Conseiller : les mises à jour d'addons qu'il propose attendent ton clic ; les MP lui sont signalés comme données de tiers.
- Addons : restauration d'une sauvegarde plus sûre (chemin vérifié, addons protégés refusés, copie avant échange).
- Addon en jeu 0.10.1 : journaux activés une fois par session, rappel des mises à jour d'addons réparé, radar plus précis.
- Interface : un écran lent ne remplace plus celui choisi ensuite ; un clic sur une ligne d'objet n'ouvre plus Wowhead en plus.
- Stabilité : le service ne s'arrête plus sur une erreur d'addon, et s'arrête avec l'appli ; une base du jeu à moitié construite n'est plus installée.

## 0.10.2 (16 décembre 2026)

- Carte : les points de quête et les maîtres de vol ne s'affichaient plus pour certains persos (une quête du journal faisait planter le calcul). Corrigé, trajets compris.
- Carte : les points de vol viennent maintenant du client du jeu. Ils sont tous là, nouvelles zones de Forever comprises (mont Hyjal…), chacun dans sa zone.
- Base du jeu : la liste des quêtes du client fait foi. 767 quêtes qui n'existent pas dans Forever ne sont plus proposées. Les noms anglais des objets viennent aussi du client.
- La base du jeu se reconstruit toute seule au premier lancement (1 à 3 minutes).

## 0.10.1 (16 décembre 2026)

Correctif de sécurité.
- Le Conseiller ne peut plus lire que des sites de jeu (Wowhead, Icy Veins, Method, warcraft.wiki.gg, Warcraft Tavern, CurseForge, GitHub, Blizzard, TSM). Avant, une consigne cachée dans un MP ou une page web pouvait lui faire ouvrir une adresse quelconque avec tes données.
- Les textes écrits par d'autres joueurs (MP, courrier, pages web) sont traités comme des données : le Conseiller ne suit pas les demandes qu'ils contiennent et te les signale.

## 0.10.0 (16 décembre 2026)

Chaque onglet a été repris pour atteindre le niveau de la carte.
- Listes BiS de Wowhead et Icy Veins livrées pour 26 spés (druide farouche : Method seulement, pas de guide Wowhead Forever).
- Assistant de premier lancement : installe Dungeon Journal et l'addon TSM, et guide vers l'appli TSM.
- Nouveau look « Ardoise » : appli sombre et sobre, police lisible pour les données, l'or réservé à ce qui est actif ; la police du jeu reste pour les noms et les infobulles d'objets.
- Sacs : prix PNJ et HV de chaque objet, ventes par jour, quantités ailleurs, conseil garder ou vendre avec sa raison, valeur du compte.
- Hôtel des ventes refait sur les prix TSM : fiche objet, bonnes affaires qui se revendent, revente au PNJ, rentabilité des recettes, recettes à apprendre.
- Personnage : BiS multi-sources (Method, Wowhead, Icy Veins) avec le chemin de chaque objet ; sessions de jeu (journaux du jeu) ; tableau de bord du compte.
- « Comment l'obtenir » au clic droit sur n'importe quel objet ; prix et possessions dans toutes les infobulles.
- Messages privés rangés par perso, anciens messages compris.
- Journal de quêtes : récompenses de la quête et de la fin de sa chaîne.
- Conseiller : « Reprendre ta partie » à l'accueil, et neuf nouveaux outils (sacs, HV, BiS, obtenir, sessions, compte, hotfix…).
- En jeu : radar de groupes, mode donjon automatique, journaux de combat et de chat activés à chaque connexion.
- Radar des patchs : les hotfixes qui touchent chacun de tes persos.
- La base du jeu connaît la catégorie de chaque objet. Elle se reconstruit toute seule une fois.
- Objectif actif par perso (accès, objet, métier, or, niveau), affiché dans la barre de gauche avec sa prochaine étape et suivi par le Conseiller.
- BiS : « À ta portée », le meilleur objet obtenable maintenant pour chaque emplacement. Listes Wowhead des spés relevées le 16/12/2026 (Icy Veins quand il est lisible).
- HV : « Vendre mon stock », tout ce qui est à vendre sur tous les persos, avec un prix prudent.
- Mode donjon : « Prêt à partir ? » (quêtes à prendre avant d'entrer, accès bloquants, usure, place, consommables).
- Carte : « Sur ton chemin », les détours utiles d'un trajet.
- Sessions : constats tirés des chiffres (qui t'a tué, sort principal, progrès).
- Les métiers oubliés ne comptent plus dans les conseils.

## 0.9.8 (16 décembre 2026)

- Onglet Accès : les 37 donjons et raids, perso par perso. Il montre les quêtes de donjon faites, ainsi que les clés et harmonisations (22 accès). Les étapes restantes ont chacune leur GPS.
- Outil `acces` pour le Conseiller : « où j'en suis de l'harmo Onyxia », « quel perso a la clé de Scholomance ».
- Quêtes de donjon : avec l'addon Dungeon Journal installé, BigiTools prend sa liste de quêtes et ses chaînes, raids compris. L'addon BigiTools 0.9.0 la recopie en jeu à chaque connexion.
- Le niveau de la quête et le niveau requis ne sont plus confondus.
- Correction : le dépôt GitHub n'avait pas `engine/data/` (liste des tuiles de la carte en relief, catalogue des voix). Une installation depuis GitHub n'avait donc ni carte en relief ni voix.
- Correction : les quêtes qui démarrent sur un objet faisaient planter la carte et les quêtes de donjon.

## 0.9.7 (15 décembre 2026)

- Assistant de premier lancement : un bouton installe Questie et QuestieDB. Avec eux, la base compte environ 6 100 quêtes, contre 4 200 sans. Si la base était déjà construite, elle est refaite avec les données complètes.
- « Tout faire » installe Questie avant de construire la base.

## 0.9.6 (15 décembre 2026)

Correctifs de sécurité.

- Hotfixes officiels : leur texte est traité comme une donnée. Il passe par l'entrée standard et jamais par une ligne de commande. Seuls les messages du personnel Blizzard sont lus, et l'IA ne peut plus créer de fichier.
- Addons : le Conseiller ne peut plus installer ni retirer un addon tout seul. L'app affiche la source exacte, avec Installer et Annuler, et n'agit qu'après ton clic.

## 0.9.5 (15 décembre 2026)

Première version publique.

- App de bureau : Conseiller IA par Claude Code, personnage (et vue 3D), journal de quêtes, sacs et banque, hôtel des ventes, messages privés, addons, réglages.
- Carte du monde en relief tirée du jeu, avec PNJ de service, marchands, filons, herbes, rares, recherche par nom et trajets (vols, zeppelins, bateaux, pierre de foyer).
- Quêtes de donjon avec leurs chaînes préalables et un guide pas à pas.
- Questions en jeu avec `/ia`, GPS copié dans le presse-papiers, flèche TomTom, bouton « Cibler ».
- Liaison en direct par lecture de l'écran (position, vie, quête suivie, cible, or, sacs).
- Base de savoir sur Forever : 9 classes, donjons, raids, BiS, métiers, JcJ, systèmes, contenu neuf, farm, or.
- Mises à jour automatiques : base du jeu reconstruite quand le client ou QuestieDB change, hotfixes officiels intégrés aux fiches.
- Assistant de premier lancement : dossier du jeu, Node.js, Claude Code, addon, polices et images extraites du jeu, base du jeu.
