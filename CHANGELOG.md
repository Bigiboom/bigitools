# Journal des changements

## 1.0.21 (27 décembre 2026)

- BigiUI 1.0.21 inclus.
- Guide : celui choisi dans BigiTools passe devant les guides intégrés à BigiUI. Les changements faits par le Conseiller se voient de nouveau en jeu après /reload.
- Quête passée dans l'application : le jeu ne la redemande plus.
- Guides intégrés remis à jour, surtout ceux des métiers.

## 1.0.20 (27 décembre 2026)

- BigiUI 1.0.20 inclus.
- Barre de vie ennemie : un effet sur la durée raté ne laisse plus la vie grisée.

## 1.0.19 (27 décembre 2026)

Version de corrections, sans nouvelle fonction.

- BigiUI 1.0.19 inclus.
- Carte : plus de fond vide au changement de zoom, plus de repères qui clignotent. La carte d'une grotte ne s'ouvre et ne se ferme plus sans arrêt à l'entrée, et la croix la ferme pour de bon.
- Chemins : nouveau calcul sur des cartes en trois dimensions, tirées de Polestar 0.5.1. Il tient compte des étages, des rampes et des toits. Les trajets sont mesurés dans le sens de la marche.
- Flèche et feu follet : la hauteur suit le sol des maisons, des tours et des villes. Un bâtiment placé devant la lumière la cache.
- Pierre de foyer : le trajet conseillé part de la bonne salle, y compris à Fossoyeuse.
- Guide : une étape laissée en route se reprend, une quête répétable reprise est de nouveau à faire, et le numéro d'étape est le même à l'écran, en jeu et pour le Conseiller.
- Hôtel des ventes : le prix d'une confirmation affiche ses pièces. Une enchère absurde ne fausse plus les marges.
- Réglages : les voix choisies ne sont plus effacées quand la page s'ouvre pendant un redémarrage du moteur.
- Addons : « Tout mettre à jour » dit ce qui a été fait, reporté ou manqué.
- Minicarte : l'anneau revient quand elle reprend sa taille.
- Installation : l'addon LayerSwap n'est plus mis de côté.
- Application : mémoire rendue après un calcul de chemin abandonné, reprise après une coupure du réseau, fermeture sûre pendant le remplacement d'un addon.

## 1.0.18 (26 décembre 2026)

- BigiUI 1.0.18 inclus.
- Barre de vie ennemie : un effet sur la durée raté ou résisté n'est plus compté dans les dégâts à venir.

## 1.0.17 (26 décembre 2026)

- BigiUI 1.0.17 inclus.
- Flèche et feu follet : dans une tour à rampe, la distance baisse jusqu'en haut. La 1.0.16 pouvait se croire un étage plus bas.
- Flèche et feu follet : après une entrée dans un bâtiment, le trajet repart de la porte au lieu de viser à travers le mur.
- Flèche : « Sur place » ne s'affiche plus un étage sous la cible.

## 1.0.16 (26 décembre 2026)

- BigiUI 1.0.16 inclus : feu follet arrêté par les murs, recharges du jeu cachées après un rechargement en combat, suivi des quêtes et cadre du familier à leur place à toutes les tailles, infobulles de la banque et de l'équipement corrigées.
- Flèche : l'étage du joueur est suivi. Le chemin ne part plus du toit ni de l'autre côté d'un mur, et reste juste après une chute.
- Flèche : le tracé à pied s'efface quand la pierre de foyer est conseillée. Un personnage mort est mené à son corps.
- Guide : lancer un sort ne change plus l'itinéraire conseillé.

## 1.0.15 (25 décembre 2026)

- BigiUI 1.0.15 inclus : objets des sacs utilisables au clic, alertes de sorts centrées à toutes les tailles, vue du ciel de la carte à sa place, feu follet qui ne coupe plus à travers les murs.
- Carte : les repères ne clignotent plus à chaque mise à jour en direct.
- Flèche : le calcul d'un long trajet ne fige plus l'image. Les cartes sont lues par petites tranches et ne sont plus relues en boucle.

## 1.0.14 (25 décembre 2026)

- BigiUI 1.0.14 inclus : roue ouverte tant que la touche est tenue, marques sur les objets que le personnage ne peut pas utiliser, barre pendant un changement de spécialisation, page pour l'addon LayerSwap (installé à part).
- Données du jeu : une erreur passagère du serveur pendant le téléchargement est réessayée au lieu d'interrompre l'installation.

## 1.0.13 (25 décembre 2026)

- BigiUI 1.0.13 inclus : encyclopédie du jeu sans l'application, pêche à une touche, suivi des donjons, ensembles d'équipement, sorts au clic, sorts et recettes à apprendre, petites aides.
- Installation : les données de l'encyclopédie (dossier `BIGILUA_Encyclopedie`) sont posées avec BigiUI, et ajoutées aux installations existantes.

## 1.0.12 (25 décembre 2026)

- BigiUI 1.0.12 inclus : un feu follet montre la route de la prochaine étape, aux couleurs du thème. Un seul réglage change la taille de toute l'interface.
- Installation : les hauteurs du terrain de BigiUI (dossiers `BIGILUA_Relief_…`) sont posées avec lui, et ajoutées aux installations existantes.

## 1.0.11 (24 décembre 2026)

- BigiUI 1.0.11 inclus : guides de niveau et de métier dans le jeu, sans l'application, traînée au sol vers la prochaine étape, aura des objets de quête, dégâts à venir sur la vie ennemie, cadres de groupe et de raid plus lisibles, ajout direct à la roue, petites aides.
- Addon : le chemin de la flèche est transmis à BigiUI même carte fermée, avec la hauteur du sol. Elle s'efface quand un guide de BigiUI est suivi.

## 1.0.10 (24 décembre 2026)

- BigiUI 1.0.10 inclus : les onglets de la page Personnage (Compétences, Réputations, Honneur, Monnaies) répondent de nouveau au clic. Lignes et boutons du marchand, du maître et des collections actifs sur toute leur surface.

## 1.0.9 (24 décembre 2026)

- Addons : une installation ou un retrait coupé plusieurs fois de suite ne perd plus aucun dossier.
- Données en direct : rien n'est enregistré tant que le personnage en jeu n'est pas identifié.
- Questions posées en jeu et captures : la réponse utilise le personnage qui joue, pas celui affiché dans l'app.
- Import en échec (disque plein, fichier occupé) : l'app le dit, garde la date du dernier relevé lu et réessaie seule.
- Fichiers : une écriture impossible ne touche plus au fichier d'origine.
- Données du jeu : un téléchargement coupé ne mélange plus deux versions, il reprend au lancement suivant.
- Rapport de bug : les pseudos sont masqués même si le moteur est en panne. L'envoi attend la liste complète.
- Messages privés : un message destiné à un homonyme d'un autre royaume n'est plus attribué au hasard. Plus de message affiché deux fois.
- Sacs : un objet lié et le même objet vendable ont chacun leur conseil. Plus de vente à l'hôtel des ventes conseillée quand tous les exemplaires sont liés.
- Groupe : « inconnu » pour un coéquipier qui ne transmet pas ses quêtes, à la place de « pas prise ».
- Quête répétable rendue puis reprise aussitôt : elle reste dans le journal.
- Sans internet : « mise à jour non vérifiée » à la place de « à jour ».
- Addons : un retrait ou une mise à jour refusé parce que le jeu est ouvert laisse l'addon entier, sans message trompeur, et ne bloque plus les autres addons.
- Addons : une version posée à la main n'est jamais effacée par une reprise. Au besoin, elle est gardée à côté dans le dossier AddOns, sous « .Nom.ecarte-… ».
- Addons en plusieurs dossiers : une mise à jour manquée ne laisse plus deux versions mélangées.
- Rapport de bug : si le moteur ne démarre pas, un rapport réduit peut être copié après un aperçu exact. L'envoi reste refusé.
- Conseiller : pour un personnage pas encore enregistré, les données d'un autre ne sont plus utilisées.
- Import en échec : les essais suivants sont espacés, et repris aussitôt que le fichier change.
- Données du jeu : une coupure de courant pendant le téléchargement ne laisse plus de table vide.
- BigiUI 1.0.9 inclus : clic droit avec Maj, achats et courrier plus sûrs, roue et compteur en combat, décors repeints. Si le jeu est ouvert pendant la mise à jour, le quitter puis le relancer.

## 1.0.8 (24 décembre 2026)

- Carte : choisir une zone, une quête ou un résultat de recherche arrête le suivi du personnage, la vue ne revient plus aussitôt en arrière. Le panneau de droite montre toujours la zone affichée.
- Carte : « Aller au plus proche » compare toutes les zones du continent.
- Quête sur la carte : la zone de la quête s'ouvre quand tous ses objectifs s'y trouvent.
- Équipement conseillé : plus de main gauche proposée avec une arme à deux mains. Un objet en sac d'un niveau trop haut indique son niveau.
- Plan de métier : les fontes et les poudres qui rendent plusieurs objets sont comptées justes. Tous les achats du total sont affichés. Rang 300 : « métier au maximum ».
- Récolte : niveau de chaque zone, zones dangereuses signalées, zones de départ de l'autre camp proposées en dernier.
- Guide : choix entre deux quêtes, l'étape revient si l'autre quête est abandonnée.
- Radar de groupes : « dm me », « cod » ou « stocks » n'alertent plus sans une vraie recherche de groupe.
- Courrier : les jours restants sont ceux d'aujourd'hui, dans l'inventaire comme pour le Conseiller. La vue de tous les personnages compte le courrier à part.
- Recherche d'une quête ou d'un objet : accents, majuscules et apostrophes sans importance. Toutes les quêtes du personnage sont examinées.
- Bilan de session : la vie affichée avant une mort est celle du personnage, plus celle du monstre. Chaque session garde sa zone. Les journaux de combat encore présents sont relus une fois.
- Conseiller : le modèle choisi dans les Réglages vaut dès le message suivant. Les questions posées en jeu ne chassent plus les conversations de l'app.
- Position en direct : vie et niveau suivis même quand le jeu ne donne pas de position.
- Objectif de métier : proposé seulement quand un métier est enregistré.
- Capture d'écran au format TGA : un message explique quel format choisir dans le jeu.
- Plan de métier et marges : les composants vendus par lot chez le marchand (fioles, fils, flèches) sont comptés à leur vrai prix. La base du jeu est reconstruite une fois au premier lancement.
- « Mode donjon » s'ouvre pour toutes les instances, dont les Paluns, le Bastion Krol'dok, la Prison d'Alcaz et le Sommet d'Hyjal.
- Personnage tout juste connecté, boîte aux lettres vide, capture impossible sur un disque plein : un message clair à la place d'une erreur.
- BigiUI 1.0.8 inclus : clics perdus sur les pages plein écran, menus de sorts (portails, auras, postures), grimoire vide au premier appui.

## 1.0.7 (24 décembre 2026)

- Démarrage sans internet ou disque plein : l'app s'ouvre et ne reconstruit plus sa base en boucle.
- Addons : une version plus récente posée hors de BigiTools n'est plus remplacée. Une version restaurée n'est plus remise à jour d'office. Un module retiré par son auteur est rangé avec les sauvegardes. Un module devenu un addon à part reste en place.
- Retour à l'ancienne interface : l'addon BigiTools reste en place, les autres addons d'origine sont tous retrouvés, même après une coupure.
- Coupure pendant l'installation de BigiUI : l'app le dit et reprend dès que le jeu est fermé, sans être relancée. Les addons activés ou désactivés par personnage sont gardés, même si une partie a été jouée entre-temps. Le journal de reprise a une copie de secours.
- Addons : un site qui ne répond pas ne bloque plus la vérification pendant plusieurs minutes. Le retrait d'un addon coupé en route est repris. Disque plein : message clair.
- Plusieurs personnages : le guide pas à pas, les quêtes de donjon et le bandeau « En cours » suivent toujours le personnage affiché. Chaque personnage garde son guide en marche ou arrêté.
- Guide de donjon : gardé quand l'app est fermée puis rouverte.
- Question posée en jeu sans réponse (Claude absent, arrêt) : le jeu est prévenu et les questions suivantes partent.
- Conseiller : la question et le début de la réponse sont gardés si l'app est fermée en cours de route.
- Hotfixes : un ancien message officiel supprimé ne bloque plus les suivants.
- Base du jeu reconstruite : le moteur attend la fin d'une mise à jour d'addons avant de redémarrer.
- Sacs : un objet déjà lié n'est plus conseillé à l'hôtel des ventes ni compté à son prix.
- Tableau de bord : un personnage renommé n'est plus compté deux fois. Bouton « Retirer » pour un personnage supprimé ou transféré.
- Bilan de session : expérience juste après un passage de niveau, butins identiques ramassés d'un coup tous comptés.
- Guide : une quête terminée puis abandonnée est proposée à nouveau.
- /reload juste après une action, ou en combat : sacs, or et quêtes sont bien enregistrés.
- Mise à jour de l'addon BigiTools coupée en cours de route : l'addon revient au lancement suivant.
- Retour à l'ancienne interface : l'addon BigiTools le plus récent est gardé en entier, sans mélange avec une ancienne version.
- Reprise après une coupure : si une liste d'addons est occupée par un autre programme, les choix sont gardés et remis au lancement suivant.
- Addons : une version publiée plus tard mais de numéro inférieur n'est jamais installée automatiquement. Elle reste proposée dans la liste.
- Position en direct : jamais celle d'un autre personnage de même classe et de même niveau.
- Sacs : l'app sait quel exemplaire est lié, même après un déplacement. L'infobulle donne les deux conseils quand un exemplaire est lié et l'autre non.
- Prix : chaque personnage a ceux de l'hôtel des ventes de son type de serveur (PvP, PvE, RP).
- Messages privés : ceux d'un personnage encore inconnu ne vont plus chez un homonyme. Un même mot reçu puis envoyé compte deux fois.
- Personnage renommé : son objectif et ses notes suivent.
- Guide de donjon : suivre une autre quête ne marque plus la précédente comme rendue.
- Guide pas à pas : l'app indique quand la flèche en jeu suit déjà un autre guide de la suite.
- Copie du GPS refusée par Windows : signalée, sans son de réussite.
- Conseiller : une question n'est plus envoyée si le personnage affiché n'a pas pu être enregistré.
- Base du jeu en retard sur le client : signalée avec sa version exacte. Nouvel essai de téléchargement automatique.
- Disque plein : les fichiers de l'addon restent entiers et l'échec est signalé.
- Rapport de bug : les noms de personnages courts ou écrits sans majuscule sont masqués aussi.
- Cartes de marche : refaites quand elles changent, y compris après une mise à jour du jeu.
- Personnages : nom complet reconnu partout, noms accentués et plusieurs comptes compris. Le Conseiller refuse un nom inconnu au lieu de répondre sur un autre personnage.
- Dossier d'une autre version de World of Warcraft refusé avec une explication.
- Guides : environ 340 créatures de plus portent leur nom français.
- Personnages au même prénom : un message privé n'est rattaché à l'un d'eux que si le jeu ou l'heure de jeu le prouve. Un personnage retiré de l'app garde les siens.
- Conseiller : sacs justes après un tri ou un ramassage, sans attendre le /reload. Une relecture forcée ne ramène plus un ancien contenu.
- Quêtes : une variante devenue impossible n'est plus proposée. Une quête répétable reprise reste au journal.
- Addons : « 2.1.0 (1.60.1) » est lu comme la version 2.1.0. Archives avec des noms en toutes langues acceptées, archive incomplète refusée.
- Installation de BigiUI interrompue : si un fichier est occupé, l'app réessaie seule. Aucun autre addon n'est posé avant la fin.
- Dossier BIGILUA effacé à la main : l'ancienne interface peut toujours être remise.
- Messages privés : une conversation ouverte ne montre plus ceux d'un contact au nom voisin (« Ana » et « Mariana »).
- Vendre mon stock : une seule enchère à un prix absurde ne fixe plus le prix conseillé.
- Bilan de session : deux personnages joués tour à tour dans la même soirée ont chacun leur temps, leur butin et leurs messages. Les bilans existants sont refaits au premier lancement.
- « Comment l'obtenir » : les composants vendus par un marchand comptent à son prix quand il est le moins cher.
- Mac : intégration des hotfixes possible quand Claude vient de npm ou de nvm.
- Premier lancement : une étape en cours ne peut plus être relancée par erreur.
- Icône de BigiTools dans la liste des add-ons du jeu.
- BigiUI 1.0.6 : interface essayée dans le vrai jeu. Réglages propres à chaque personnage, portraits stables, hôtel des ventes habillé, écran d'absence.
- Récolte : le thorium, le vrai-argent et le sombrefer ne sont plus confondus avec l'or, l'argent et le fer.
- Pierre de foyer liée à Cabestan, Camp Taurajo ou Baie-du-Butin : l'itinéraire part de la bonne auberge.
- Flèche en jeu : après un grand détour, le vrai chemin est recalculé en approchant de la cible, au lieu d'une ligne droite.
- Guide : la liste d'un maître des portails ne remplace plus celle du maître de classe.
- Guide : « Fait » valide l'étape affichée, même quand une quête passe avant les achats.
- Recherche : majuscules accentuées et apostrophes sans importance ; « armure en mailles » ne donne plus une boîte aux lettres ; une zone inconnue est signalée.
- Bouton « Cibler » : de retour après « Arrêter ».
- Addons : une version bêta plus récente, ou la version finale, est proposée.
- Messages privés de WIM rattachés à leur personnage, même sans dossier de journaux.

## 1.0.6 (24 décembre 2026)

- Version Windows installée : une bibliothèque manquait pour lire les fichiers du jeu. Le relief de la carte se prépare en une minute environ au lieu d'un quart d'heure ou plus, et le personnage en 3D, les images et les sons du jeu sont disponibles.
- L'installeur ne peut plus être construit sans cette bibliothèque.

## 1.0.5 (24 décembre 2026)

- Carte vide après une nouvelle installation : corrigé. Juste après une mise à jour de WoW, l'app ne lisait plus les fichiers du jeu et téléchargeait le relief image par image. Le relief complet se prépare de nouveau en une minute environ. La vue du personnage en 3D et les sons du jeu étaient touchés aussi.
- Fichiers du jeu illisibles : le téléchargement de secours démarre tout de suite, sans attente.

## 1.0.4 (23 décembre 2026)

- Retour à l'ancienne interface coupé en cours de route : les réglages d'une partie jouée entre-temps sont gardés même si l'horloge du PC a changé, et leur dossier est toujours annoncé. TradeSkillMaster est bien réactivé.
- Base du jeu incomplète depuis une ancienne version : détectée, puis complétée au lancement.
- Mac : l'autorisation d'enregistrer l'écran, nécessaire à la liaison en direct, est expliquée dans l'app. Un autre World of Warcraft ouvert ne bloque plus l'installation de BigiUI. Sauvegardes d'addons dans le dossier de l'app. Claude Code installé par nvm est trouvé.
- BigiUI 1.0.4 : menu Pause en combat, barres d'incantation ennemies, métamorphose temporaire.

## 1.0.3 (23 décembre 2026)

- Liaison en direct : les sacs et les quêtes du personnage en jeu ne s'écrivent plus sur la fiche d'un autre personnage affiché dans l'app.
- Premier téléchargement de la base coupé : signalé, puis repris au lancement suivant. Sans internet, l'assistant laisse continuer et donne accès à BigiUI.
- Retour à l'ancienne interface coupé en cours de route : les réglages d'une partie jouée entre-temps sont gardés à côté, et le message dit ce qui est en place.
- Retirer un addon dont un fichier est bloqué : l'addon reste entier, sans sauvegarde à moitié faite.
- Installation de l'addon BigiTools : tout ou rien, même après une coupure.
- Vendre mon stock : un prix par hôtel des ventes. Courrier contre remboursement non compté.
- Plusieurs comptes : l'historique de WIM et le thème de BigiUI restent ceux de chaque compte.
- « Tout vérifier » peut être relancé. Niveau absent affiché « ? ».
- BigiUI 1.0.3 : lettres identiques distinguées, sorts de véhicule visibles, réglages utilisables après une ouverture en combat.

## 1.0.2 (23 décembre 2026)

- Premier personnage affiché même pendant la construction de la base du jeu.
- « Tout installer » : chaque étape en échec est expliquée. Sans l'addon BigiTools, l'assistant le signale au lieu d'annoncer que tout est prêt.
- TSM : un addon qui en dépend le réactive avec lui. « Revenir à mon ancienne interface » garde le choix fait pour chaque personnage.
- Conseiller : la question repart d'elle-même quand Claude Code a effacé la conversation, avec le dossier du personnage.
- Base du jeu vide ou abîmée : reconstruite. Nouvelle base prête mais pas encore installée : indiqué dans Réglages et dans « État ».
- Client anglais : le butin retrouve son prix. Métiers réunis quand la langue du jeu a changé.
- Relief de la carte : disque plein signalé, la suite reprend au lancement suivant.
- Installation : changer de client du jeu retire les boutons du client précédent.
- BigiUI 1.0.2 : cadres de raid sans superposition en combat, bon sort avec Maj, Ctrl ou Alt selon la posture, sorts à glisser depuis le grimoire ouvert, attribution du maître du butin, confirmations protégées du double clic.

## 1.0.1 (23 décembre 2026)

- Premier personnage affiché dès le `/reload` ou la déconnexion, sans relancer BigiTools.
- « Tout installer » : BigiUI est proposé avant la base du jeu, plus longue à construire.
- Prix TSM : l'addon de l'application TSM reste en place, désactivé en jeu. Prix trop anciens signalés dans « Vérifier l'installation ».
- Dossier du jeu trouvé sur n'importe quel disque grâce à Battle.net.
- Clients anglais et allemand : classe, métiers et messages du journal de chat reconnus.
- Conseiller : une conversation effacée par Claude Code repart d'elle-même ; message clair quand Claude Code n'est pas connecté.
- Liaison en direct : une page web nommée « World of Warcraft » n'est plus prise pour le jeu.
- Base du jeu abîmée : mise de côté, puis reconstruite. Base incomplète signalée.
- Personnages désignés par leur prénom, ou par leur nom quand plusieurs ont le même prénom.
- Page Addons lisible sur un écran de portable.
- Relief de la carte : arrêt après trois essais quand le disque est plein.
- BigiUI 1.0.1 : sorts à glisser sur les lames, rangs de raid par groupe, doubles clics sans effet sur les suppressions et les paiements.

## 1.0.0 (23 décembre 2026)

- Un seul installeur pour BigiTools et l'interface BigiUI 1.0.0.
- Installation de BigiUI sans choix à faire : tout le dossier AddOns est mis de côté, rien n'est supprimé.
- Page Addons, « Anciens addons » : chaque addon mis de côté peut revenir dans le jeu, avec ceux dont il dépend.
- Prix de l'hôtel des ventes : seule l'application TradeSkillMaster est nécessaire. Son addon en jeu est désactivé avec BigiUI, même s'il est réinstallé par l'application TSM.
- Conseiller : connaît les addons mis de côté.
- « Signaler un bug » : version et erreurs de BigiUI jointes au rapport.
- Page Addons : « Retirer » enlève tous les dossiers d'un addon.
- Correctif : réponse du Conseiller sans clignotement pendant l'écriture.

## 0.20.0 (23 décembre 2026)

- Nouvelle apparence, commune avec BigiUI : un décor et une couleur par page, boutons inclinés, titres fins, icônes au trait, messages privés en bulles.
- Cinq thèmes : Givre, Encre, Braise, Brume et Légende. Par défaut, l'application reprend le thème choisi dans BigiUI. Réglages, « Thème ».
- Liaison en direct : anneau de points autour de la minicarte à la place du bloc de pixels, qui reste au choix dans le menu de l'addon.
- Position en direct 16 fois plus fine, déplacement régulier sur la carte, 30 images par seconde sur un second écran.
- Carte du guide : plus de recadrages répétés quand le personnage s'éloigne de l'étape.
- Flèche du guide : dessin confié à BigiUI quand il est installé.

## 0.19.0 (23 décembre 2026)

- Compatibilité BigiUI : chemin, zone de chasse et arrivée du guide affichés sur sa carte ; messages privés de sa messagerie lus par l'application.
- En jeu : flèche, bouton « Cibler » et alerte du radar ne se recouvrent plus à leur place d'origine.
- Installation de BigiUI depuis l'application : BigiTools et BigiUI mis en place en un geste. Réglages copiés, ancien dossier AddOns gardé, historique de WIM repris.
- Bouton « Revenir à mon ancienne interface ». Toute opération interrompue ou en échec remet le jeu dans son état d'avant.
- BigiUI et l'addon BigiTools mis à jour ensemble au lancement de l'application, jeu fermé.

## 0.18.0 (22 décembre 2026)

- En jeu : destination du guide entourée et tracée sur la carte des vols.
- Guides : textes restés en anglais traduits ; destination correctement nommée lors d'un détour.
- Conseil garder ou vendre identique dans toutes les pages ; composants d'un métier appris et munitions conservés.
- Plans de métier : outils et patrons inclus dans le coût, recettes introuvables évitées.
- Améliorations d'équipement : niveau et réputation requis pris en compte.
- Aucun autre addon requis : base de quêtes complète (QuestieDB), plans et butin de donjon (Dungeon Journal, par Exehn) récupérés et tenus à jour par l'application. TradeSkillMaster reste conseillé pour les prix.
- Première installation : étapes Questie et Dungeon Journal supprimées.
- Fiche objet : lisible sans TradeSkillMaster ; prix marchand affiché seulement si un marchand vend l'objet.
- Recherche par nom : nom exact en premier.
- Correctif : page vide après un changement d'onglet automatique, fenêtre visible mais inactive.
- Barre d'état : date des prix TradeSkillMaster.
- Personnage connecté en jeu sélectionné automatiquement.
- Guide : carte cadrée sur le trajet dès l'ouverture, sans plein écran.
- Guide : état de la flèche en jeu affiché en permanence ; rappel « /reload » corrigé pour un premier guide.

## 0.17.0 (22 décembre 2026)

### Performances
Mesures sur une même machine, liaison en direct active et guide en cours.
- Mémoire de l'application : 0,9 Go au lieu de 1,8 Go.
- Processeur, page Conseiller : 10 % d'un cœur au lieu de 48 %.
- Démarrage : 2,5 s de calcul au lieu de 41 s, chemins conservés d'une session à l'autre.
- Correctif : mémoire non libérée après le calcul d'un trajet.
- Session Claude ouverte à la saisie d'une question et fermée après 10 minutes d'inactivité.
- Addon : affichage de la liaison en direct allégé.

### Fiabilité
- Redémarrage automatique du moteur après un arrêt inattendu.
- Mises à jour, réglages et base de données protégés contre les interruptions.
- Base de données illisible : conservée à part, puis reconstruite.
- Prix de l'hôtel des ventes associés à la bonne faction.
- Faction des Skyborne prise en compte dans les donjons et sur la carte.
- Addon : contenu de la banque, trousseau et tarifs des maîtres de métier enregistrés correctement.
- Addon : quêtes, réputations et compétences conservées sous un titre replié.
- Addon : métiers consultés chez un autre joueur ignorés.

### Interface
- Toutes les pages accessibles dans une fenêtre réduite.
- Navigation au clavier.
- Messages d'erreur avec nouvel essai ; pages vides expliquées.
- Nouveau réglage « Liaison en direct ».
- Nettoyage des anciennes sauvegardes d'addons, sur confirmation.
- Format de date unifié.

Addon 0.17.0 : mise à jour depuis l'application, puis `/reload` en jeu.

## 0.16.0 (21 décembre 2026)
- Cartes de marche livrées avec BigiTools : calcul des chemins dans l'application et en jeu sans aucun addon tiers installé.
- Licence du projet : GPL-3.0-or-later (cartes de Leffe et de Polestar, GPL-3). Crédits dans `engine/data/nav/CREDITS.md`.
- Calcul de secours de l'application : masques de marche tirés des mêmes cartes.

## 0.15.0 (21 décembre 2026)
- Flèche : trajet le plus rapide calculé en jeu depuis la position du joueur (vols connus, bateaux, zeppelins, dirigeables, portails, pierre de foyer selon sa recharge, téléportations de mage).
- Trajets au sol entre maîtres de vol, quais et cibles des étapes calculés par l'application sur les vrais chemins ; liaisons impossibles au sol écartées.
- Chemin à pied en jeu au-delà de 3,2 km (réseau des points de passage, mêmes longueurs que l'application).
- Zones de chasse : flèche vers le point d'apparition le plus proche, points affichés sur la minicarte et la grande carte.
- Tracé sur la grande carte compatible avec OpenMap.
- Vitesse réelle de la monture mesurée en jeu et utilisée pour le choix du trajet.
- Premier calcul de chemin plus rapide en jeu ; cartes de marche chargées pendant l'écran de chargement.
- Mémoire du calcul en jeu divisée par trois (67 Mo au lieu de 237 pour un trajet de 5 km) ; continent quitté libéré.
- Détour hors de la zone de recherche : passage automatique par le réseau des points de passage.
- Pas de calcul pendant un vol ni pour une pierre de foyer ; nouveaux essais espacés après un échec.
- Tracé de la grande carte : vue manette d'OpenMap prise en charge, tracé masqué dans sa vue de combat.
- Téléportations de mage proposées seulement avec une rune de téléportation dans les sacs.
- Correctif : erreur en boucle de la flèche à la fin d'un calcul au-delà de 3,2 km.
- Addon 0.15.0 : relancer le jeu après la mise à jour (nouveaux fichiers de cartes).

## 0.14.3 (21 décembre 2026)
- Interface, addon, consignes des guides et messages : ton neutre, textes courts, consignes à l'infinitif.
- Explications regroupées dans des bulles d'aide « ? ».

## 0.14.2 (21 décembre 2026)
- README, journal des versions et commentaires du code raccourcis.

## 0.14.1 (21 décembre 2026)
- Tests et exemples : persos inventés uniquement.
- Contrôle bloquant des données du joueur avant chaque construction et chaque envoi sur GitHub.

## 0.14.0 (21 décembre 2026)
- Guide suivi en jeu : flèche et consignes, chargés au /reload.
- Chemin à pied calculé en jeu depuis la position du joueur (cartes de marche de Polestar requises).
- Chemin tracé sur la minicarte et la grande carte (`/bigitools minicarte`, `/bigitools carte`).
- Flèche « Anneau », rotation adoucie ; `/bigitools chemin`.
- Onglet Guide : rappel « /reload » tant que le jeu suit un autre guide.
- Direct : jusqu'à 10 images par seconde.
- Itinéraires à pied sur les cartes à étages de Polestar (murailles, sentiers, crêtes).

## 0.13.12 (18 décembre 2026)
- « Signaler un bug » : capture jointe, pseudos masqués, messages privés floutés.

## 0.13.11 (18 décembre 2026)
- « Signaler un bug » en un clic, sans compte GitHub.

## 0.13.10 (18 décembre 2026)
- Guide repris en cours de route au bon endroit.
- Longs trajets par les vrais chemins (tunnels, cols) ; vols indiqués.
- Contrôle automatique des 578 guides avant chaque version.

## 0.13.9 (18 décembre 2026)
- 758 quêtes de Forever rétablies dans la base (6 124 quêtes).
- Quêtes filtrées par classe et race ; quêtes trop tôt déplacées.
- Pastille d'état de BigiTools dans la barre du bas.

## 0.13.8 (18 décembre 2026)
- Assistant : sorts et talents de Forever tirés du client (32 000 sorts).

## 0.13.7 (18 décembre 2026)
- Guides relus contre la base du jeu : bons PNJ, quêtes préalables, quêtes indisponibles gardées de côté.

## 0.13.6 (17 décembre 2026)
- Rendus de quête détectés avec un journal aux titres repliés.

## 0.13.5 (17 décembre 2026)
- Zones de chasse sur la carte ; quête rendue validée sans /reload ; bouton « Recommencer ».

## 0.13.4 (17 décembre 2026)
- Progression des quêtes partagée en groupe.

## 0.13.3 (17 décembre 2026)
- Points de vol connus relevés chez le maître de vol ; tous les bateaux, zeppelins et portails.
- Métiers et sorts appris en direct.

## 0.13.2 (17 décembre 2026)
- Métiers : objectif, coût total et achats ordonnés avant le guide.

## 0.13.1 (17 décembre 2026)
- Bouton « Signaler un bug » ; guides de métier : farmer ou acheter à l'HV.

## 0.13.0 (17 décembre 2026)
- Onglet Guide : 576 guides RestedXP et Polestar en français, suivis d'après l'état réel du perso.

## 0.12.10 (17 décembre 2026)
- Carte : positions interpolées entre deux relevés.

## 0.12.9 (17 décembre 2026)
- 288 grottes, cartes tirées de la minicarte du jeu.

## 0.12.8 (17 décembre 2026)
- Grottes : chargement visible, grottes à plusieurs niveaux.

## 0.12.7 (17 décembre 2026)
- Carte : 38 grottes et mines.

## 0.12.6 (17 décembre 2026)
- Position dans les donjons retrouvée sur la minicarte.

## 0.12.5 (17 décembre 2026)
- Carte de donjon ouverte à l'entrée de l'instance.

## 0.12.4 (17 décembre 2026)
- Cartes de donjon : 38 donjons et raids, étage par étage.

## 0.12.3 (17 décembre 2026)
- Groupe en direct sur la carte ; carte en plein écran.

## 0.12.2 (16 décembre 2026)
- Outils du Conseiller rétablis dans l'installeur et le zip Mac ; suivi du perso sur la carte.

## 0.12.1 (16 décembre 2026)
- Version Mac (puce M et Intel) ; mode tactile.

## 0.12.0 (16 décembre 2026)
- Sacs et quêtes en direct ; menu de l'addon ; bloc de pixels déplaçable.

## 0.11.0 (16 décembre 2026)
- Infobulle d'objet en jeu avec prix et conseil ; prix TSM d'abord ; `/bt` pour questionner le Conseiller.

## 0.10.4 (16 décembre 2026)
- Installeur Windows et mises à jour automatiques ; Node.js intégré.

## 0.10.3 (16 décembre 2026)
- Revue complète : MP de WIM, prix HV des objets à suffixe, BiS, stabilité.

## 0.10.2 (16 décembre 2026)
- Points de vol et quêtes tirés du client du jeu.

## 0.10.1 (16 décembre 2026)
- Sécurité : le Conseiller ne lit que des sites de jeu ; textes d'autres joueurs traités comme des données.

## 0.10.0 (16 décembre 2026)
- Listes BiS, sacs, hôtel des ventes, sessions, compte, objectifs, radar de groupes, mode donjon, look « Ardoise ».

## 0.9.8 (16 décembre 2026)
- Onglet Accès : 37 donjons et raids, clés et harmonisations.

## 0.9.7 (15 décembre 2026)
- Installation de Questie et QuestieDB en un clic.

## 0.9.6 (15 décembre 2026)
- Sécurité : hotfixes traités comme des données ; installation d'addon soumise à confirmation.

## 0.9.5 (15 décembre 2026)
- Première version publique.
