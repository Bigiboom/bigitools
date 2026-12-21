# Donjons de bas niveau (13-35) : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : dans Forever, l'XP de donjon vient **des quêtes**, pas des monstres (60 % de Classic Era, 0 XP si le monstre est gris, 0 XP si un membre a plus de 12 niveaux d'écart). Avant de conseiller un donjon, vérifie : niveau du joueur, quêtes à prendre **avant** (voir le tableau de chaque section, colonne « Chaîne avant »), accès de la faction (le joueur est Horde). 4 donjons de cette tranche sont **nouveaux** (Salle des Thanes, Ruines de Lordaeron, Excavations des Paluns, Cité de Dalaran). Les autres sont « inchangés sauf le butin et les récompenses » selon Warcraft Tavern. Coordonnées = carte du client Forever (voir section 0, piège des cartes de ville).

---

## 0. En-tête : date, légende, sources

- **Date** : 15 décembre 2026. Hotfixes lus jusqu'au post cumulatif Blizzard « WoW: Forever Hotfixes – December 14, 2026 » (publié le 15/12).
- **Légende** : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit par moi · **[Classic]** info de Classic non confirmée pour Forever.
- **Sources locales lues (addons installés chez le joueur)** :
  - ForeverGuides (`Data\Instances.lua`, `DungeonAssets.lua`, `Access.lua`) + ForeverGuides_InstanceData (quêtes, butin avec taux, données du 8/12). Abrégé **FG**.
  - Polestar Codex (`Dungeons1.lua`, faits extraits du client 1.60.1 + Questie) et Polestar_frFR (`Names.lua`, **noms français tirés des tables du client 1.60.1**). Abrégé **Polestar**.
  - ForeverDungeonJournal 3.0.10 (15/12, recoupé avec Icy Veins, warcraft.wiki.gg, QuestieDB). Abrégé **FDJ**.
  - RestedXP Forever (`RestedXP-Skyborne.lua`, guides « Dungeon Quests » A et H, 9/12). Abrégé **RXP**.
- **Sources web lues** : Method (pages des 4 nouveaux donjons, mises à jour 14-19/11) ; Warcraft Tavern (index des donjons + pages RFC, Mortemines, Cavernes, Ombrecroc, Brassenoire, Prison, Kraal, Gnomeregan ; pages sans date, © 2026) ; post cumulatif de hotfixes Blizzard (15/12) ; fiches BigiTools existantes `leveling-zones.md` et `farm-aoe.md` (règles d'XP et de lockout).
- **Non consulté / bloqué** : Icy Veins et Wowhead non lus directement (pas tenté : budget de recherche web épuisé en cours de travail). Le budget de recherche web de la session a été épuisé : pas de vérification web des stratégies de boss classiques au-delà de Warcraft Tavern.
- **Piège des coordonnées** : les cartes de Stormwind, Ironforge, Undercity et Alterac du client Forever **ne collent pas** avec celles de Classic Era. Exemple : Gardien Thelwater = 51.3, 68.7 (FG et Polestar, carte Forever) contre 41, 58 (guides Classic / Warcraft Tavern). Dans cette fiche, les coordonnées viennent de FG et Polestar (carte Forever) sauf mention.
- **Noms FR** : noms du client FR Forever (Polestar_frFR). Attention : le client écrit « Prison de **Stormwind** » et « Excavations : les Paluns ». « FR non trouvé » = absent des tables.

---

## 1. Règles Forever communes aux donjons (XP, lockout, butin, Legacy)

| Règle | Détail | Date | Étiquette |
|---|---|---|---|
| XP des monstres de donjon | 60 % des valeurs de Classic Era (hausse de +50 % le 9/11 ; avant : 40 %) | 9/11 | [V2] |
| Monstres gris | 0 XP pour tout le groupe si le monstre est trivial (gris) | 13/11 | [V2] |
| Règle anti-boost | 0 XP au groupe si le membre le plus haut a **plus de 12 niveaux** de plus que le monstre | 15/11 | [V2] (fiche leveling) |
| Quêtes de donjon | Elles portent l'XP : plusieurs milliers d'XP chacune (ex. 9 400 XP par quête de Dalaran). Bonus réduit de moitié en bêta (1/10) | — | [V2] |
| Refaire le donjon | Une fois les quêtes faites, rapporte « nettement moins » qu'une quête en extérieur | — | [1S] Warcraft Tavern |
| Lockout | **5 entrées/réinitialisations par heure** (au lieu de 10) | 20/11 | [V2] |
| Réinitialisation | Tout le monde sort, clic droit sur le portrait | — | [1S] WT |
| Difficulté | Une seule difficulté, pas d'héroïque ni de mythique | — | [V2] |
| Dégâts des monstres | +10 % seulement dans les donjons 50+ (1/12). Les +20 % du 1/12 visent les monstres **extérieurs** | 1/12 | [V2] |
| Butin lié quand ramassé | Réservé aux joueurs présents au kill du boss | 7/12 | [1S] Blizzard |
| Transmogrification | Chaque objet qui tombe débloque l'apparence pour **tous** les ramasseurs éligibles | — | [1S] WT |
| Monnaie | « Tarnished Undermine Real » (FR non trouvé) tombe avec le butin, s'échange contre des récompenses | — | [1S] WT |
| Caisses égarées / Craftsman's Writs | Tombent aussi en donjon (bug corrigé) | 9/11 | [1S] Blizzard |
| Legacy | Défis « Novice / Experienced / Master Spelunker » : 1 point Legacy par défi, en finissant chaque donjon une fois | — | [1S] WT |
| Butin refondu | « Des centaines » d'objets nouveaux dans les vieux donjons ; IDs ≥ 250 000 marqués **[nouveau]** dans cette fiche [D] | — | [V2] WT + FG |
| Aubergistes | Répondent mieux sur les donjons | 14/12 | [1S] Blizzard |

Boss qui valident « Novice Spelunker » (WT) : Gouffre de Ragefeu → **Bazzalan** ; Cavernes → **Mutanus** ; Ombrecroc → **Arugal** [1S]. Non trouvé pour les autres donjons de la tranche.

---

## 2. Tableau récapitulatif : niveaux, entrée, accès Horde

Niveaux : fourchette de l'outil de groupe (FG + Warcraft Tavern + Polestar) [V2]. « Entrée mini » = champ `ml` de FG [1S].

| Niveaux | Donjon FR / EN | Lieu | Entrée (zone x, y) | Nouveau | Quêtes Horde | Entrée mini |
|---|---|---|---|---|---|---|
| 13-18 | Gouffre de Ragefeu / Ragefire Chasm | Orgrimmar, Cleft of Shadow | 52.0, 49.5 (Polestar) ; 52.8, 49.6 (WT) ; 53.0, 48.9 (FG) [V2] | non | 8 | 10 [V2] |
| 13-20 | La salle des Thanes / Hall of Thanes | Sous Ironforge (Vieux Forgefer) | Ironforge 28.3, 47.6 (Polestar ; FG « portail » 27.9, 47.7) ; FG cite aussi 43.5, 52.0 [≠] | **oui** | 1 (2 selon FDJ) | — |
| 15-22 | Ruines de Lordaeron / Ruins of Lordaeron | Au-dessus d'Undercity, Tirisfal | Tirisfal 63.2, 67.5 (Polestar) ; 64.4, 67.5 (FG) ; accès aussi « via Undercity » (FG) | **oui** | 10 | 15 |
| 15-24 | Cavernes des Lamentations / Wailing Caverns | Tarides, oasis des Lamentations | 46.0, 36.3 (WT, FG) ; 46.6, 35.7 (Polestar) [V2] | non | 9 | 10 |
| 17-26 | Mortemines / The Deadmines | Marche de l'Ouest, Ruisselune | ~42, 72 (WT) ; 41.9, 72.8 (Polestar) ; FG 38.2, 77.5 [≠] | non | 0 | 10 |
| 20-30 | Donjon d'Ombrecroc / Shadowfang Keep | Pins-Argentés, nord de Bois-du-Bûcher | 45.0, 67.9 (Polestar) ; 44.7, 67.8 (FG) ; 44.5, 68 (WT) [V2] | non | 3 + classe | 11 |
| 24-32 | Profondeurs de Brassenoire / Blackfathom Deeps | Orneval, rivage de Zoram | 15.1, 13.2 (Polestar) ; 14.5, 14.6 (WT) ; 16.5, 11.0 (FG) [V2 à ~2 près] | non | 7 | 15 |
| 24-32 | Prison de Stormwind (« Prison de Hurlevent » dans l'usage FR) / Stormwind Stockade | Stormwind, quartier des canaux | Stormwind 50.8, 67.0 (Polestar, carte Forever) ; 42, 58 (WT, carte Classic) [≠] | non | 0 (accès Horde « difficile ou impossible », WT) | 15 |
| 26-33 | Excavations : les Paluns / Excavation Site: Wetlands | Les Paluns, près de Dun Algaz | 50.7, 61.1 (Polestar) ; 47.8, 56.3 (FG) [≠] ; pierre de rencontre 53.8, 65.7 (FG) | **oui** | 3 (+1 suite) | 26 |
| 28-35 | Cité de Dalaran / City of Dalaran | Montagnes d'Alterac | Égouts, côté ouest : Alterac 8.8, 59.6 (Polestar) / 8.5, 59.3 (FG « accès extérieur ») ; entrée Alliance 14.7, 63.0 (Polestar) / 15.0, 66.0 (FG) [≠] | **oui** | 4 + chaîne d'accès | 28 |
| 29-38 | Kraal de Tranchebauge / Razorfen Kraul | Sud des Tarides | 42.5, 90.0 (Polestar) ; 43, 90 (WT) ; 42.7, 90.0 (FG) [V2] | non | 4 + classe | 25 |
| 29-38 | Gnomeregan | Dun Morogh, nord-ouest | 22.0, 38.7 (Polestar) ; ~24, 40 (WT) ; 24.3, 39.3 (FG) [V2 à ~2 près] | non | 4 (+anneau) | 19 |

Hors fiche mais dans la tranche : Monastère écarlate – Cimetière (30-38) et la Cité submergée (35-42) : voir leurs fiches.

Ordre conseillé côté Horde [D] : Ragefeu (13-16) → Ruines de Lordaeron (15-20) → Cavernes (17-22) → Ombrecroc (22-27) → Brassenoire (24-28) → Excavations (28-31) → Dalaran (30-33) → Kraal (30-34) → Gnomeregan (32-35, avec le transpondeur gobelin).

---

## 3. Gouffre de Ragefeu / Ragefire Chasm (13-18)

### Niveaux, entrée, accès
- Niveaux 13-18, entrée mini 10, trash 13-15 élite, boss 16 élite [V2 WT + FG].
- Entrée : Orgrimmar, Faille de l'Ombre (Cleft of Shadow), ~52-53, 49 [V2]. Aucune clé.
- Premier donjon Horde. L'Alliance peut entrer mais n'a aucune quête ; son équivalent est la salle des Thanes [1S WT].

### Changements Forever
- Butin refait : objets nouveaux (Barbaric Crossbow, Trogg Scepter, Chasm Walkers…) et **patrons/plans d'artisanat** de gants sur les boss (voir section 16) [V2 FG + WT pour les objets ; 1S FG pour les patrons].
- Récompense de quête nouvelle : Garrison Cuffs (Crispins de la garnison) [V2].
- Legacy : tuer **Bazzalan** fait avancer « Novice Spelunker » [1S WT].

### Boss dans l'ordre (stratégie WT [1S], butin FG [1S] avec taux)
- **Oggleflint / Lorgnesilex** (16, 2 adds) : salle à droite après l'entrée, avec le cadavre de Maur Totem-sinistre (quête). Tuer les 2 adds d'abord. Butin : Barbaric Crossbow (Arbalète de barbarie), Trogg Scepter (Sceptre trogg), Bone Knuckles (Coup de poing osseux) [nouveaux].
- **Taragaman the Hungerer / Taragaman l'Affameur** (16) : plateforme au centre de la grande caverne de lave. Son Uppercut projette : ne pas se placer dos à la lave. Butin : Subterranean Cape (Cape souterraine) 34,8 %, Crystalline Cuffs (Crispins cristallins) 32,9 %, Cursed Felblade (Lame corrompue maudite) 17,6 %. Cœur = quête « Slaying the Beast ».
- **Jergosh the Invoker / Jergosh l'Invocateur** (16, 2 adds) : fond du niveau inférieur. Adds d'abord, interrompre Immolation. Butin : Robe of Evocation (Robe d'évocation) 36,4 %, Cavedweller Bracers (Brassards cavernicoles) 37,3 %, Chanting Blade (Lame chantante) 17,7 %.
- **Bazzalan** (FR non trouvé) (16, démon, 2 adds) : tout au bout, niveau supérieur. Adds d'abord, dissiper Poison mortel. Butin : Searing Dagger (Dague incendiaire), Chasm Walkers (Brodequins du gouffre), Satyrskin Cloak (Cape en peau de Satyre) [nouveaux].
- Raccourci : derrière Jergosh, monter sur le muret bas pour rejoindre Bazzalan sans revenir sur ses pas [1S WT].

### Quêtes (toutes Horde, niveau mini 9) [V2 Polestar + FG + RXP]
| ID | Quête EN / FR | Niv. | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 5723 | Testing an Enemy's Strength / Tester la force de l'ennemi | 15 | Rahauro, Thunder Bluff (Elder Rise) 70.6, 30.4 | Rahauro | — | 7 pa | 2 150 |
| 5722 | Searching for the Lost Satchel / À la recherche de la sacoche perdue | 16 | Rahauro, Thunder Bluff 70.6, 30.4 | cadavre de Maur Grimtotem (dans RFC) | — | suite 5724 | 1 800 |
| 5724 | Returning the Lost Satchel / Rapporter la sacoche perdue | 16 | Sacoche Grimtotem (dans RFC, salle d'Oggleflint) | Rahauro | 5722 | au choix Featherbead Bracers (Brassards de plumes perlées), Savannah Bracers (Brassards de la savane), Garrison Cuffs (Crispins de la garnison) [nouveau] | 2 950 |
| 5725 | The Power to Destroy... / Le pouvoir de détruire... | 16 | Varimathras, Undercity (Quartier royal) 56.2, 92.2 | Varimathras | — | au choix Ghastly Trousers, Dredgemire Leggings, Gargoyle Leggings | 2 950 |
| 5761 | Slaying the Beast / Tuer la bête | 16 | Neeru Fireblade, Orgrimmar 49.5, 50.4 | Neeru | — | 8 pa | 2 350 |
| 5728 | Hidden Enemies / Ennemis cachés | 16 | Thrall, Orgrimmar 31.8, 37.8 | Thrall | 5726 → 5727 | 8 pa | 2 350 |
| 5730 | Hidden Enemies (fin) | 16 | Neeru Fireblade | Thrall | 5729 | au choix Axe / Kris / Staff / Hammer of Orgrimmar (Hache, Kris, Bâton, Marteau d'Orgrimmar) | 1 450 |

- **Chaîne « Hidden Enemies » complète** : 5726 (niv. 12, Thrall : tuer la Lame ardente à Roc-du-Crâne, Durotar, pour l'Insigne de lieutenant) → 5727 (parler à Neeru) → 5728 (tuer Bazzalan et Jergosh dans RFC) → 5729 (Thrall → Neeru) → 5730 (Neeru → Thrall, arme) [V2 RXP + Polestar].
- Objectifs : 5723 = 8 troggs Ragefire + 8 chamans [1S Polestar] ; 5725 = Spells of Shadow + Incantations from the Nether sur les Lame ardente [V2].
- Trajet RXP : la quête de Varimathras demande un aller-retour en zeppelin vers Undercity ; RXP dit qu'on peut sauter les quêtes à long trajet [1S].

### Conseils de groupe
- Packs serrés : tirer avec la ligne de vue, contrôle de foule [1S WT].
- Faire RFC au 13-15 pour toucher l'XP des monstres (règle des gris) [D].

---

## 4. La salle des Thanes / Hall of Thanes (13-20) : NOUVEAU

### Niveaux, entrée, accès
- Niveaux 13-20 (FG, Method, WT) ; Polestar dit 13-18 [≠ mineur]. 4 boss. Linéaire [V2].
- Lieu : Vieux Forgefer (Old Ironforge), zone scellée **sous le Haut trône** de Magni à Ironforge [V2 Method + FDJ].
- Accès Alliance : descendre par la salle du roi Magni dans le Vieux Forgefer (RXP), entrée Ironforge ~28, 48 [V2 Polestar + FG « portail »].
- Accès **Horde** : à pied depuis Undercity (Pins-Argentés → Hillsbrad → Arathi → Paluns → Loch Modan → Dun Morogh) puis à travers Ironforge. Method a entendu parler d'une quête Horde secrète qui ouvrirait un téléporteur, **pas trouvée** [1S]. Pour un Horde de 13-18, c'est irréaliste [D].
- Ennemis : morts-vivants nains, Sombrefer, gardiens élémentaires [1S Method].

### Changements Forever
Donjon entièrement nouveau : boss, butin, quêtes. Aucun hotfix spécifique trouvé.

### Boss dans l'ordre (Method [1S], butin FG + Method [V2])
1. **Faldrim Anvilmar / Faldrim Courbenclume** (16) : patrouille autour de sa tombe parmi des nains morts-vivants. Risque : le tirer avec le trash, dégager une zone d'abord. Sorts : Attaque mentale, Malédiction d'Anvilmar (Anvilmar's Curse). Butin : Ephemeral Choker (Sautoir éphémère, cou), Aetherwisp Bracers (Brassards brindecieux, tissu), Spiritwraith Drape (Drapé spectresprit, dos).
2. **Magmatus** (FR non trouvé ; Polestar l'appelle « Infurnus », DE « Infurnus » [≠]) (16, élémentaire de feu) : avec un Invocateur Sombrefer. Tuer l'invocateur qui patrouille avant. Le groupe tue l'invocateur pendant que le tank éloigne Magmatus. Sorts : Nova de feu (instantané, autour de lui), Combustion (cible au hasard). Butin : Kindlegem Girdle (Ceinturon avive-gemme, mailles), Flamefist Grips (Poignes poing-de-flammes, cuir), Fang of Magmatus (Croc de Magmatus, dague).
3. **Plunder / Pillage** (16, gardien élémentaire) : patrouille dans son couloir. Seul sort : Repousser au loin. Le tank le colle dans un coin pour ne projeter personne dans un pack. Butin : Golemheart Stave (Canne cœur-de-golem), Golemguard Chest (Plastron de garde golem, mailles), Treads of the Protector Golem (Bottines du golem protecteur, mailles).
4. **Durgen Dirgehammer / Durgen Mornemartel** (16, boss de fin) : avec 2 Golems de pierre inférieurs, entouré de Pillards Sombrefer à nettoyer avant. Patrouille de part et d'autre de sa plateforme. Sorts : Peur (8 s), Pourfendre (44 dégâts toutes les 3 s sur le tank). Method : tuer Durgen vite, puis les golems ; wow.gg : tuer les golems d'abord [≠]. Butin : Durgen's Crescent Axe (Hache-croissant de Durgen), Direhammer Leggings (cuir), Robes of the Disgraced Thane (Robe de thane déshonoré). Tête = quête 96393.

Trash dangereux [1S Method] : Ingénieur Sombrefer (bombes sur la position au début de l'incantation : bouger), Pillard Sombrefer (lames empoisonnées), Invocateur Sombrefer (Boule de feu + élémentaire de feu, interruptible, à tirer hors ligne de vue), Golem de pierre inférieur (rapide, impossible à semer). Dernier pack avant Durgen : 1 golem + 1 pillard + 1 invocateur (mage : Métamorphose sur l'invocateur).

### Quêtes
| ID | Quête EN / FR | Niv. (mini) | Fac. | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|---|
| 96391 | Underground Map / La carte souterraine | 15 (9) | A | objet Dark Iron Map, sur les Espions Sombrefer, Dun Morogh ~77, 60 | Terre-voyant Farsen | — | 7 pa, rép. Ironforge + Exilés de Gnomeregan | 1 050 |
| 96393 | Old Ironforge Incursion / Incursion dans le Vieux Forgefer | 16 (9) | A | Earthseer Farsen (Terre-voyant Farsen), Dun Morogh 64.8, 58.4 | Roi Magni Bronzebeard, Ironforge 39.3, 55.9 (Polestar) / 42.6, 51.9 (FG) | 96391 | au choix Calibrated Blunderbuss (Tromblon calibré), Ironforge Greathammer (Grand marteau de Forgefer), Deepblaze (Cœur-de-brasier) ; 8 pa | 3 200 |
| 96394 | The Restless Dead / Les morts sans repos | 15 (10) | A [≠ Method : les deux factions] | Afadra Dunwall (Afadra Mur-de-Dun), haut du Vieux Forgefer, Ironforge 33.2, 47.9 | Afadra | — | au choix Dusty Belt (Ceinture poussiéreuse), Cryptwalker Bracers ; 7 pa | 2 300 |
| 96403 | Important Heirlooms / Précieux héritages | 15 (10) | A (Polestar, Method) [≠ FDJ, FG : les deux] | Thom Filch, près du pont / de l'entrée du caveau, Ironforge 32.3, 44.8 | Thom Filch | — | au choix Dwarven Tome (Tome nain), Tomb Robber's Gloves ; 7 pa ; rép. Gadgetzan | 2 950 |
| 96395 | An Ancient Grudge / Une rancune ancestrale | 15 (10) | A+H | Ghostly Attendant (Domestique fantomatique), dans le donjon après la 1re salle | même PNJ | — | au choix Catacomb Cloak (Cape des catacombes), Deepgrave Trousers | 2 300 |
| 98423 | The Treaty of Understanding / Le traité d'entente | 16 (9) | A | tablette dans un caveau du Reliquaire des rois (salle de Durgen) | Roi Magni | — | 16 pa ; rép. Ironforge + Gnomeregan | 2 550 |

- Objectifs : 96394 = 15 Apparitions enragées + 10 Âmes tourmentées ; 96403 = 8 héritages nains au sol (il y en a beaucoup à la fin) [V2 RXP + FDJ].
- Total XP : Alliance ~13 300, Horde ~4 600 (Method) [1S].
- RXP : sortie la plus rapide = couloir droit depuis la salle du boss de fin [1S].
- XP en [≠] : FDJ donne 3 570-4 930 XP par quête (valeurs plus hautes) ; Method et Polestar 2 300-3 200.

---

## 5. Ruines de Lordaeron / Ruins of Lordaeron (15-22) : NOUVEAU

### Niveaux, entrée, accès
- Niveaux 15-22 [V2 FG + Method + WT]. Toutes les quêtes demandent le niveau 15 depuis le 4/11 [V2 fiche leveling].
- Lieu : ruines de la capitale au-dessus d'Undercity, Tirisfal. Entrée Tirisfal ~63-64, 67.5 ; accès aussi depuis Undercity (FG : carte Undercity 72.2, 11.5) [V2].
- **Horde** : sur place (Undercity). Orcs/trolls : zeppelin d'Orgrimmar vers Tirisfal ; Taurens/Skyborne : zeppelins de Mulgore [1S Method].
- **Alliance** : bateau Stormwind → Auberdine → Menethil → Southshore, puis à pied ; Skyborne : portail de Stormwind vers Dalaran. RXP : en entrant dans Undercity on est **marqué JcJ** automatiquement [1S].
- Capitaine de Lordaeron (rare) : amical pour l'Alliance, **seule la Horde** peut le tuer [1S FDJ].

### Changements Forever / hotfixes
- Donjon entièrement nouveau.
- 6/11 : la Tête d'abomination (The Baron) propose « Unending Torment » à la Horde dès 15 (au lieu de 16) [V2 Blizzard].
- 10/12 : **Peste des goules (Ghoul Plague) affaiblie** [V2 Blizzard].

### Boss (Method [1S] pour la stratégie ; butin FG + Method [V2])
1. **Witherfang / Croc-Flétri** (17) : patrouille dans l'allée des Rois (Kings Alley) avec 2 adds. Poison de sangsue sur le tank. Nettoyer son trajet, tuer le boss puis les adds. Butin : Atrophic Girdle (Ceinturon atrophique, mailles), Segmented Spider Leg (Patte d'araignée segmentée, bâton), Witherbite Bracers (cuir). Lâche « Highly Toxic Strain » (quête Horde 95216).
2. **The Baron** (17) : gardé par des squelettes soldats et mages (packs de 3). Grosses frappes ; **Knockout** retire presque la moitié des PV du tank et l'étourdit : garder le tank plein. Étourdissable. Butin : Meathook Slicer (Tranchoir grancrochet, dague), Abomination Bones (Os d'abomination, plastron mailles), Leftover Abomination Skin (tissu). Lâche la Tête d'abomination (quête Horde) et « Head of the Baron » (quête Alliance 95250). Nom [≠] : le PNJ s'appelle « The Baron », la rencontre du journal s'appelle « The Butcher » (FR rencontre « Le Boucher », PNJ « Le baron »).
3. **Viktor the Vile / Viktor le Vil** (19, **optionnel**) : cliquer la cheminée de la maison au sud-ouest du belvédère de Lordamere (Lordamere Overlook) → 5 vagues d'adds, Viktor à la 6e. Frappe fort, Poison de sangsue ; économiser le mana. Butin : Vileblood Scimitar (Cimeterre vilsang), Bloodied Chestwraps (cuir), Vilewalkers (mailles).
4. **The Abandoned / L'Abandonné** (18, déclenché) : la statue de la place du Marché tremble quand on arrive depuis le belvédère ; 3 vagues d'adds puis le boss à la 4e. Nova de givre, Drain de vie sur le tank (l'étourdir au début du Drain), Refroidi sur les mêlées. Butin : Scepter of the Abandoned (Sceptre de l'Abandonné), Grip of Fear (Poigne de la peur, mailles), Rotmender's Leggings (tissu).
5. **Bjork** (19, FR non trouvé) : patrouille au centre. Bouclier anti-magie très court (~3 s). Ne pas le tirer avec les goules voisines (très dangereuses). Butin : Corpse Chopper (Coupe-cadavre, hache 2M), Bonerust Leggings (mailles), Tuskwrap Belt (tissu).
6. **Rath'mael** (20, boss de fin) : Choc de flammes au sol (sortir), étourdissable pour l'empêcher d'incanter, facile. Butin : Mirror of Rath'mael (bouclier), Coldspire Staff (Bâton flèchefroide), Rotmender's Treads (tissu), Plan : fermenteur et Plan : récupérateur arcanique (camp) [nouveaux]. FDJ et guides varient sur son butin [≠].
- Rare : **Lordaeron Captain / Capitaine de Lordaeron** (19) : Haunting Blade (Lame de hantise), Phantom Armor (Armure fantôme).
- Trash : araignées rapides de l'allée des Rois, Banshees hurlantes, **Golem de chair** (recul, patrouille au belvédère), **Monstruosité vivante**, **goules en packs de 3-4** (tuer la Goule déguenillée d'abord) [1S Method].
- Écu de Lordaeron (Crest) : apparaît à un endroit au hasard parmi ~5 : derrière une porte près du Baron, une salle sur le trajet de Bjork, au bout des chemins de toits (gargouilles), étages des tours [V2 Method + FDJ].

### Quêtes Horde (6 quêtes, ~28 900 XP selon Method)
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 92422 | The Wrath of Rath'mael / La colère de Rath'mael | 22 (15) | Deathguard Kristof (Nécrogarde Kristof), Brill, Tirisfal 65.1, 60.2 | Kristof | **356 + 99156** | au choix Forsaken Greataxe (Bardiche des Réprouvés), Gnarled Necromancer's Staff (Bâton noueux de nécromancien) ; rép. Undercity | 4 600 |
| 92401 | A Frightened Request / Une requête apeurée | 22 (15) | Tabitha Heartweaver (Tabitha Tissecœur), le Sépulcre, Pins-Argentés 44.5, 42.9 | Tabitha | — | au choix Edward's Knife (Couteau d'Edward), Tabitha's Cuffs (Crispins de Tabitha) | 4 600 |
| 92421 | Light's Justice / Justice de la Lumière | 22 (15) | Morbin Lightbane (Morbin Plaie-lumineuse), Undercity 57.9, 89.5 | Morbin | — | au choix The Stitcher (La Raccommodeuse), Spare Part Bindings ; 45 pa | 4 600 |
| 95216 | The New Plague / La peste nouvelle | 22 (15) | Theodore Griffs, Undercity 46.5, 71.6 | Griffs | **447 → 450 → 451** | au choix Plaguefang (Croc-de-peste), Blight Gloves (Gants chancreux) | 5 450 |
| 97288 | Unending Torment / Tourment interminable | 21 (15) | objet Abominable Head (sur The Baron) | Maître apothicaire Faranell, Undercity 48.7, 69.3 | — | suite 97289 → 97290 (au choix Monstrous Cleaver, Grave Shroud, Slain Baron's Signet) → 97291 → 97292 | 3 450 + 4 × 1 650 |
| 95204 | Crest of Lordaeron / Écu de Lordaeron | 22 (15) | objet Crest of Lordaeron (au sol, au hasard) | Oran Snakewrithe, Undercity 73.3, 32.8 | — | Small Sack of Gems (Petit sac de gemmes) | 5 450 |

**Chaînes à faire avant (Horde)** [V2 RXP + Polestar] :
- **Rear Guard Patrol** : 356 (niv. 11, Deathguard Linnea / Garde noir Linnea, Brill 65.4, 60.2 : 8 Horreurs sanglantes + 8 Esprits errants) → **99156** (niv. 13 : tuer **Riptear**, élite 13, et rapporter son cœur) → 92422.
- **A Recipe For Death** : 447 (Apothicaire Renferrel, le Sépulcre 42.8, 40.9 : cœurs d'ours + sang d'araignée) → 450 (Faranell, Undercity : livre d'Apothecary Berard dans une bibliothèque, Pins-Argentés ~43, 73 ; « à faire en groupe ») → 451 (Renferrel : mousse de Lake Skulker, Lake Creeper, Hardened Tumor des Vile Fins) → 95216.
- **Unending Torment** (suite) : 97289 parler à l'Abomination inachevée (Undercity 45.9, 61.8) ; 97291 = acheter **Toxic Skullcap** à Tawny Grisette (Undercity, quartier marchand, elle se déplace) + **Essence of Agony** à Ezekiel Graves + ramasser **Blisterweed** dans le pot derrière Martha Alliestar ; 97292 = utiliser le Sérum sifflant sur le ver à l'étage [1S RXP].
- 92421 : 25 membres intacts sur les morts-vivants : tuer tout le donjon [1S RXP].

### Quêtes Alliance (4 quêtes, ~22 500 XP selon Method)
| ID | Quête EN / FR | Niv. (mini) | Donneur | Rendu | Récompenses | XP |
|---|---|---|---|---|---|---|
| 95250 | Abominable Creatures / Abominables créatures | 21 (15) | Captain Truman, juste à l'entrée (à gauche) | Truman (dans le donjon : revenir en **fantôme**, pas de résurrection à l'ange, conseil RXP) | au choix Monstrous Cleaver (Fendoir monstrueux), Grave Shroud (Voile sépulcral), Slain Baron's Signet | 3 900 |
| 95195 | Bloodied Insignia / Insigne ensanglanté | 22 (15) | objet sur les squelettes | Général Marcus Jonathan, Stormwind 69.1, 82.7 | au choix Duty Bound Leggings, Remembrance Armor ; 45 pa | 6 200 |
| 95189 | Crest of Lordaeron / Écu de Lordaeron | 22 (15) | objet au sol (au hasard) | Dame Dena Kennedy, Stormwind 69.2, 29.4 | Small Sack of Gems | 6 200 |
| 92415 → 95161 | Remember That I Love You / N'oublie pas que je t'aime | 22 (15) | Blood-Stained Parchment, papier froissé près de Rath'mael (cimetière) | Directrice Nightingale, Stormwind 56.2, 54.2 → Avette Fellwood, Sombre-Comté 72.9, 44.3 | 95161 : Tarnished Locket (Médaillon terni) | 6 200 + 180 |

---

## 6. Cavernes des Lamentations / Wailing Caverns (15-24)

### Niveaux, entrée, accès
- 15-24, entrée mini 10 [V2]. Entrée : oasis des Lamentations, Tarides 46.0, 36.3 : entrer dans la caverne des Brumes, descendre jusqu'au bassin du portail. Élites dans la caverne extérieure [V2 WT + FG].
- Nalpak et Ebru (quêtes neutres) sont dans une **grotte cachée au-dessus de l'entrée** (46.0, 35.7) [V2].

### Changements Forever
- Butin refait : Cloak of Hermitic Bliss (Kresh), Snake Eye Kaleidoscope, Skum's Bucket, Slither Cord [V2].
- Set druide **Embrace of the Viper** (FR non trouvé) : bonus de set, la forme de félin devient un serpent [1S WT].
- Plans de camp : Field Guide (Anacondra), **Journeyman Campfire** (Serpentis) [V2 FG + WT].
- Legacy : **Mutanus** valide « Novice Spelunker » [1S WT].

### Boss (WT [1S], butin FG)
1. **Lady Anacondra / Dame Anacondra** (20) : cercle rituel sur les corniches. Interrompre Sommeil, Éclair, Toucher guérisseur. Butin : Serpent's Shoulders 43 %, Belt of the Fang 9,6 %, Snakeskin Bag 4,7 %, Snake Eye Kaleidoscope (Kaléidoscope d'œil de serpent) [nouveau], Plan : guide de terrain.
2. **Lord Cobrahn / Seigneur Cobrahn** (20) : tuer les 3 pythons d'abord ; interrompre ; forme de serpent à 50 % (Poison). Butin : Robe of the Moccasin 54,7 %, Cobrahn's Grasp 18 %, Leggings of the Fang 17,5 %.
3. **Kresh** (20) : tortue qui patrouille dans le ruisseau ; armure élevée, avantage aux lanceurs. Butin : Worn Turtle Shell Shield 66,7 %, Kresh's Back 13,5 %, Cloak of Hermitic Bliss [nouveau].
4. **Lord Pythas / Seigneur Pythas** (21) : avec un Druide du Croc et un Shambler ; interrompre. Butin : Armor of the Fang 55 %, Stinging Viper 29,6 %, Slither Cord [nouveau].
5. **Skum** (21) : de dos au groupe, s'écarter (Éclair en chaîne, interruptible), immunisé Nature. Butin : Glowing Lizardscale Cloak 45,5 %, Tail Spike 46,6 %, Skum's Bucket [nouveau].
6. **Lord Serpentis / Seigneur Serpentis** (21) : avec un Venomwing ; interrompre Toucher guérisseur et Sommeil. Butin : Savage Trodders 23 %, Footpads of the Fang 21 %, Serpent Gloves 19 %, Venomstrike 16,8 %, **Plan : feu de camp de compagnon**.
7. **Verdan the Everliving / Verdan l'Immortel** (21) : Lianes agrippantes = racine 10 s + étourdissement 2 s à 10 m : distance à plus de 10 m. Butin : Seedcloud Buckler 39 %, Living Root 37,8 %, Sporid Cape 19,6 %.
8. **Mutanus the Devourer / Mutanus le Dévoreur** (22) : après les 4 seigneurs du Croc (Anacondra, Cobrahn, Pythas, Serpentis), parler au **Disciple de Naralex** à l'entrée et l'escorter. Vagues : 7 limons + 3 serpents, puis Mutanus sort de l'eau. Tank loin du disciple, interrompre « Naralex's Nightmare », Terrify sur les non-tanks. Butin : Deep Fathom Ring 30,6 %, Slime-encrusted Pads 29,6 %, Mutant Scale Breastplate 22,4 %, **Glowing Shard 67,9 %** (quête).
- Rare : **Deviate Faerie Dragon / Dragon féérique déviant** (20), juste après Skum : Firebelcher, Feyscale Cloak.

### Quêtes [V2 Polestar + FG + RXP + FDJ]
| ID | Quête EN / FR | Niv. (mini) | Fac. | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|---|
| 914 | Leaders of the Fang / Les druides du Croc | 22 (10) | H | Nara Wildmane (Nara Crin-Sauvage), Thunder Bluff 75.7, 31.2 | Nara | **886 → 870 → 877 → 880 → 1489 → 1490** | au choix Wingblade (Lame ailée), Crescent Staff (Bâton au croissant), Hammerbone [nouveau] ; rép. Thunder Bluff | 4 300 |
| 962 | Serpentbloom / Fleur de serpent | 18 (14) | H | Apothecary Zamah (Apothicaire Zamah), Thunder Bluff 22.9, 20.9 (Pools of Vision) | Zamah | — | au choix Apothecary Gloves, Heat Resistant Mitts, Safety Boots | 3 300 |
| 1486 | Deviate Hides / Les peaux communes | 17 (13) | A+H | Nalpak, grotte au-dessus de l'entrée 46.0, 35.7 | Nalpak | — | Deviate Hide Pack (sac) ou Slick Deviate Leggings ; 18 pa | 3 100 |
| 1487 | Deviate Eradication / L'éradication des Déviants | 21 (15) | A+H | Ebru, même grotte | Ebru | — | au choix Pattern: Deviate Scale Belt, Dagmire Gauntlets, Sizzle Stick ; 25 pa | 4 000 |
| 1491 | Smart Drinks / Les potions d'intelligence | 18 (13) | A+H | Mebok Mizzyrix, Cabestan 62.3, 37.7 | Mebok | **865 Raptor Horns** | 10 pa | 2 650 |
| 959 | Trouble at the Docks / Fuite de porto aux docks | 18 (14) | A+H | Crane Operator Bigglefuzz (Grutier Bigglefuzz), Cabestan 63.0, 37.6 | Bigglefuzz | — | 10 pa | 2 650 |
| 6981 | The Glowing Shard / L'Éclat luminescent | 26 (15) | A+H | objet Glowing Shard (Mutanus) | Falla Sagewind, Tarides 48.2, 32.8 (au-dessus de l'entrée) ; passer d'abord par Sputtervalve à Cabestan | — | suite 3369 (H) / 3370 (A) « In Nightmares » → Hamuul | 5 150 |

- Chaîne de 914 : 886 The Barrens Oases (Hamuul, Thunder Bluff 78.3, 28.7) → 870 The Forgotten Pools (Tonga Runetotem, Croisée 52.2, 31.9 : plonger à la fissure) → 877 The Stagnant Oasis (fissure de l'oasis stagnante) → 880 Altered Beings (carapaces de Snapjaw) → 1489 Hamuul Runetotem → 1490 Nara Wildmane → 914 [V2].
- 914 demande les **4 gemmes** (Cobrahn, Anacondra, Pythas, Serpentis) [V2 Polestar + RXP].
- Serpentbloom (10) et Deviate Hides (20) : pas assez pour tout le groupe en un passage ; RXP conseille 3 joueurs max par run. Herboristes : Découverte des herbes les montre [1S RXP].
- Mad Magglish (99-Year-Old Port, quête 959) : long délai de réapparition, sauter s'il n'est pas là [1S RXP].

### Farm
- Peaux de déviant et Cuir : rien de chiffré trouvé pour Forever.

---

## 7. Mortemines / The Deadmines (17-26)

### Niveaux, entrée, accès
- 17-26, entrée mini 10 [V2]. Entrer dans la Planque défias, le grand bâtiment au sud-ouest de Ruisselune (~42, 72), descendre le dédale de la mine jusqu'au portail [V2 WT + RXP].
- Horde : zone Alliance, aucune quête Horde (sauf paladin Horde) ; WT juge le trajet « peut valoir le coup » pour le butin [1S].

### Changements Forever
- « Inchangé sauf les récompenses et une quête ajoutée » [1S WT].
- **Quête nouvelle** : Destruction in Deadmines (Alba Fairmoon) [V2].
- Butin nouveau : Ogre Loincloth (Rhahk'Zor), Bandsaw Wristbands (Sneed), Goblin Hammer (Gilnid), First Mate Band (Smite), Lookie's Spyglass (Macaron, bijou), patrons de gants et de chaperons ; plans de camp **Repair Bot** (Sneed), **Anvil** (Gilnid), **Cookie's Feast** (Macaron) [V2 FG + WT].
- 13/11 : Sneed s'éjecte correctement si la Déchiqueteuse est étourdie à 0 % [1S Blizzard].

### Boss (WT [1S], butin FG)
1. **Rhahk'Zor** (19) + 2 Guetteurs défias élites : tuer les guetteurs d'abord. Butin : Rhahk'Zor's Hammer 72,9 %, Rockslicer 3,9 %, Ogre Loincloth (Pagne ogre) [nouveau].
2. **Miner Johnson / Mineur Johnson** (19, rare) : couloir à gauche après Rhahk'Zor. Gold-plated Buckler 40 %, Miner's Cape 56 %.
3. **Sneed's Shredder puis Sneed** (20) : nettoyer les Sculpteurs gobelins (ils lâchent le bois de la quête paladin). Quand la machine tombe, Sneed a une nouvelle table de menace et Désarme. Butin Déchiqueteuse : Buzzer Blade 52 %, Buzz Saw 9,5 %, Dull Sawblade [nouveau] ; Sneed : Gold-flecked Gloves 67 %, Taskmaster Axe 27,6 %, Bandsaw Wristbands [nouveau], Plan : robot réparateur.
4. **Gilnid** (20) : nettoyer la salle ; Métal en fusion réduit fortement la menace du tank. Butin : Smelting Pants 57 %, Lavishly Jeweled Ring 37 %, Goblin Hammer [nouveau], Plan : enclume.
5. **Mr. Smite / M. Châtiment** (20) + 2 Gardes noirs camouflés : 3 phases, phase 2 ambidextre qui tape fort : garder les défensifs. Butin : Thief's Blade 38 %, Smite's Reaver 37 %, Smite's Mighty Hammer 18,6 %, First Mate Band [nouveau].
6. **Captain Greenskin / Capitaine Vertepeau** (20) + élites : très facile à tirer par accident. Butin : Emberstone Staff 38 %, Impaling Harpoon 28 %, Blackened Defias Belt 26,6 %.
7. **Edwin VanCleef** (21) : Greenskin doit être mort avant. 2 Gardes noirs + 2 de plus à mi-vie (VanCleef's Allies). Butin : Cape of the Brotherhood 23 %, Corsair's Overshirt 23 %, Cruel Barb 15,7 %, Blackened Defias Armor 14,7 %, **An Unsent Letter 56 %** (quête).
8. **Cookie / Macaron** (20, optionnel) : sur le bateau, à gauche après Smite. Interrompre sa cuisine (soin). Cookie's Stirring Rod (baguette) 33 %, Cookie's Tenderizer 55 %, Lookie's Spyglass [nouveau], Plan : festin de Macaron.

### Quêtes (toutes Alliance) [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 166 | The Defias Brotherhood / La Confrérie défias | 22 (14) | Gryan Stoutmantle, Colline des Sentinelles 56.2, 47.5 | Gryan | **65 → 132 → 135 → 141 → 142 → 155** | au choix Tunic / Staff / Chausses of Westfall (« de la marche de l'Ouest ») | 6 200 |
| 214 | Red Silk Bandanas / Les masques rouges en soie | 17 (14) | Scout Riell (Éclaireur Riell), tour de la Colline 56.6, 47.3 | Riell | même chaîne (après 155) | au choix Solid Shortblade, Scrimshaw Dagger, Piercing Axe, Monastic Hammer [nouveau] | 2 950 |
| 168 | Collecting Memories / À la recherche de Cartes du Syndicat des Mineurs | 18 (14) | Wilder Thistlenettle (Wilder Crispechardon), Stormwind, quartier des Nains 70.2, 40.9 | Wilder | — | au choix Dusty Mining Gloves, Tunneler's Boots, Worn Miner's Waistcord [nouveau] | 1 350 |
| 167 | Oh Brother... / Adieu mon frère… | 20 (15) | Wilder Thistlenettle | Wilder | — | au choix Miner's Revenge, Miner's Workgloves, Miner's Workboots [nouveaux] | 1 550 |
| 2040 | Underground Assault / Assaut souterrain | 20 (15) | Shoni the Shilent (Shoni la Silencieuse), Stormwind 62.5, 34.1 | Shoni | 2041 Speak with Shoni (Gnoarn) | au choix Polar Gauntlets, Sable Wand, Bravo's Armbands, Dreamer's Leggings | 3 700 |
| 373 | The Unsent Letter / La lettre non envoyée | 22 (16) | objet sur VanCleef | Baros Alexston, Stormwind 57.6, 47.8 | — | 7 pa ; ouvre la chaîne de la Prison (389) | 2 050 |
| 92753 | Destruction in Deadmines / Destruction dans les Mortemines | 18 (9) | objet Extra-Destructive Explosives / Alba Fairmoon (Alba Lunepâle), auberge de la Colline 52.4, 53.1 | Alba Fairmoon (Westfall 38.6, 83.7 selon FG et Polestar ; « auberge de la Colline » selon FDJ [≠]) | **chaîne Alba : 92742 → 92744 → 92745 → 92747 → 92748 → 92749 → 92750 → 92751 → 92752** | 10 pa | 2 700 |

- Chaîne 65-155 (classique) : Gryan → Wiley the Black (Lakeshire, Carmines 21.4, 45.3) → Gryan → Mathias Shaw (Stormwind, SI:7) → Gryan → tuer le **Messager défias** (patrouille Ruisselune–carrière–mine de Jangolode, réapparition 4-5 min) → escorte du **Traître défias** jusqu'à la mine → 166 + 214 [V2 RXP + Polestar].
- Chaîne Alba (nouvelle, niv. 12-18) : Testing the Wells (puits) → Murloc Gills → The State of the Mines → Moonbrook Espionage → Explosive Consultation (Sprite Jumpsprocket, Stormwind) → A Dynamite Plan → Detonation at a Distance (Renseignements de Stormwind / Jasper Fel) ×2 → Explosive Consultation (retour Alba) → Destruction in Deadmines [V2 FG + Polestar].
- 167 et 168 se font **hors du donjon** (tunnels avant le portail : contremaître Thistlenettle et mineurs morts-vivants) [V2 RXP + FDJ].

---

## 8. Donjon d'Ombrecroc / Shadowfang Keep (20-30)

### Niveaux, entrée, accès
- 20-30, entrée mini 11 [V2]. Entrée : Pins-Argentés, montagnes au nord de Bois-du-Bûcher ~45, 68 [V2].
- Horde : à pied depuis Undercity ou vol du Sépulcre. Alliance : par Hillsbrad (ou Dalaran pour les Skyborne) [1S WT].

### Changements Forever
- Butin nouveau : Blade of Silverlaine, **Coldflame Saber** et **Scroll of the Saber** (Baron d'Argelaine), Worgenbane Talisman (Printeval, bijou), Cell Keeper's Claws (Rethiltripe, arme de pugilat), Half-Eaten Boots (Fenrus), Worgpelt Leggings (Nandos), Blindwatcher's Sight (Odo) [V2 FG + WT, Coldflame Saber et Scroll : 1S FG].
- Plans de camp : **Tanning Rack** (Tranchegriffe, 7,51 % selon une source, ~1/900 selon une autre [≠] ; aussi vendu par Happy Camper aux portes d'Orgrimmar/Ironforge), **Toxin Study** (Printeval) [V2].
- **Black Tome** sur la table près d'Arugal : sert à invoquer Lyn l'Ignoré à Dalaran (voir section 12) [V2 Method + WT + Polestar].
- 4 quêtes de classe passent ici (voir section 15) [1S WT].
- Legacy : **Arugal** valide « Novice Spelunker » [1S WT].

### Boss (WT [1S], butin FG)
1. **Rethilgore / Rethiltripe** (20) : tuer les adds (2 worgs + 1 Whitescalp). Volonté vacillante, Drain d'âme. Sa mort ouvre la porte de la cour. Butin : Rugged Spaulders 89,5 %, Sorcerer Collar, Cell Keeper's Claws [nouveaux].
2. **Razorclaw the Butcher / Tranchegriffe le Boucher** (22, optionnel, cuisine) : contournable par l'escalier de la cour. Bloody Apron 43,5 %, Butcher's Slicer 42 %, Butcher's Cleaver 9,8 %, Plan : chevalet de tannage.
3. **Baron Silverlaine / Baron d'Argelaine** (24) : nettoyer la salle à manger ; interrompre/décurser Voile des ombres (−75 % de soins reçus). Baron's Scepter 40 %, Silverlaine's Family Seal 19,5 %, Blade of Silverlaine, Coldflame Saber, Scroll of the Saber [nouveaux].
4. **Commander Springvale / Commandant Printeval** (24) : tirer les fantômes par petits groupes, tuer le Gardien gémissant (silence). Bouclier divin à 30 %. Arced War Axe 35 %, Commander's Crest 29 %, Worgenbane Talisman [nouveau], Plan : étude des toxines.
5. **Odo the Blindwatcher / Odo l'Aveugle** (24) : tuer chauve-souris et Suceur de sang ; interrompre Rage hurlante (cumul). Girdle of the Blindwatcher 61 %, Odo's Ley Staff 35 %, Blindwatcher's Sight [nouveau].
6. **Deathsworn Captain / Capitaine Ligemort** (25, rare, passerelle au-dessus de la cour) : Enchaînement, de dos au groupe. Haunting Blade 57,7 %, Phantom Armor 35 %.
7. **Fenrus the Devourer / Fenrus le Dévoreur** (25) : à sa mort apparaissent les Marcheurs du Vide d'Arugal : AoE. Fenrus' Hide 74 %, Black Wolf Bracers 17 %, Half-Eaten Boots [nouveau].
8. **Wolf Master Nandos / Maître-loup Nandos** (25) : 4 loups, il vient quand le dernier meurt et en rappelle. Feline Mantle 57 %, Wolfmaster Cape 38,6 %, Worgpelt Leggings [nouveau].
9. **Archmage Arugal / Archimage Arugal** (24-26) : tuer les 3 worgens de la salle. Téléportation, contrôle mental, Éclair du Vide non interruptible ; malédiction non dissipable : contrôler les joueurs possédés. Résistance à l'ombre utile. Robes of Arugal 35 %, Belt of Arugal 34 %, Meteor Shard 17,6 %.

### Quêtes
| ID | Quête EN / FR | Niv. (mini) | Fac. | Donneur @ lieu | Rendu | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 1098 | Deathstalkers in Shadowfang / Des Traqueurs noirs à Ombrecroc | 25 (18) | H | High Executor Hadrec (Grand exécuteur Hadrec), le Sépulcre 43.3, 40.9 | Traqueur noir Vincent, **dans le donjon** (cour) | au choix Ghostly Mantle, Tanned Shoulderpads [nouveau], Bronzed Shoulderguards [nouveau] ; 18 pa | 5 350 |
| 1014 | Arugal Must Die / Arugal doit mourir | 27 (18) | H | Dalar Dawnweaver, le Sépulcre 44.1, 39.8 | Dalar | **Seal of Sylvanas (Sceau de Sylvanas)** ; FDJ : Intelligence des Arcanes listée en « récompense apprise » [1S] | 8 850 |
| 1013 | The Book of Ur / Le Livre d'Ur | 26 (16) | H | Keeper Bel'dugur (Gardien Bel'dugur), Apothicarium d'Undercity 53.5, 53.8 | Bel'dugur | au choix Steel-clasped Bracers, Grizzled Boots, Tattered Mittens [nouveau] | 5 600 |

- Le Livre d'Ur : sur l'étagère de la salle de Fenrus [V2 RXP + FDJ].
- Alliance : aucune quête de donjon hors classes [V2].

---

## 9. Profondeurs de Brassenoire / Blackfathom Deeps (24-32)

### Niveaux, entrée, accès
- 24-32, entrée mini 15 [V2]. Nord-ouest d'Orneval, ruines englouties du rivage de Zoram ~15, 13 ; nager par le bassin puis grotte sinueuse pleine de nagas élites [V2].
- Avant-poste Horde de Zoram'gar à côté (Je'neu Sancrea 11.5, 34.3) [V2].

### Changements Forever
- « Inchangé sauf des mises à jour du butin » [1S WT].
- Butin nouveau : Spiked Shell Band (Ghamoo-ra), Cursed Murloc Eye (Gelihast, bijou), **Lorgus Jett** a maintenant du butin (Fallenroot Longbow, Twilight Maul, Treacherous Treads), Twilight Lord Girdle (Kelris) ; plan de camp **Fishing Rack** (Gelihast) [V2 FG + WT].
- 9/11 : bug qui empêchait de libérer l'esprit après une mort corrigé. 25/11 : l'**Autel des profondeurs** redevient utilisable après 3 s [1S Blizzard]. (L'autel au bout téléporte à l'entrée, RXP [1S].)

### Boss (WT [1S], butin FG)
1. **Ghamoo-ra / Ghamoo-Ra** (25) : tortue, de dos ; replacer après Piétinement ; étourdissable. Ghamoo-ra's Bind 56 %, Tortoise Armor 37 %, Spiked Shell Band [nouveau].
2. **Lady Sarevess / Dame Sarevess** (25) : tanker les 3, contrôler un add ; s'écarter (Éclair fourchu). Darkwater Talwar 38,8 %, Naga Battle Gloves 37 %, Naga Heartpiercer 19,6 %.
3. **Gelihast** (26, optionnel) : adds un par un ; Filet réduit la menace. La pierre derrière lui donne la Bénédiction de Brassenoire. Reef Axe 47 %, Algae Fists 44 %, Murloc Skin Bag 10,7 %, Cursed Murloc Eye [nouveau], Plan : râtelier de pêche.
4. **Lorgus Jett** (26, quête Horde) : facile ; Bouclier de foudre : attention mêlées. Fallenroot Longbow, Twilight Maul, Treacherous Treads [nouveaux].
5. **Baron Aquanis** (28, optionnel, quête Horde) : apparaît quand on ramasse la Pierre des profondeurs (Fathom Stone, quête 6921). Lâche le Globe d'eau étrange 92,8 % (quête 6922).
6. **Twilight Lord Kelris / Seigneur du Crépuscule Kelris** (27) : loin du groupe ; prêt à provoquer si le tank dort ; dissiper la magie. Rod of the Sleepwalker 49,6 %, Gaze Dreamer Pants 33,5 %, Twilight Lord Girdle [nouveau]. Tête = quêtes 1200/6561.
7. **Old Serra'kis / Vieux Serra'kis** (26, optionnel) : sous l'eau, gérer l'apnée et ses soins. Glowing Thresher Cape 39 %, Bands 33,6 %, Bite 21 %.
8. **Aku'mai** (28) : sortir du Nuage de poison, garder étourdissements/contrôles pour Rage frénétique (+75 % vitesse d'attaque 5 s). Moss Cinch 38,6 %, Leech Pants 35,8 %, Strike of the Hydra 20,2 %.

### Quêtes Horde [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 6562 | Trouble in the Deeps / Problèmes dans les profondeurs | 22 (17) | Tsunaman, Serres-Rocheuses 47.3, 64.2 | Je'neu Sancrea, Zoram'gar 11.5, 34.3 | — (optionnelle) | — | 440 |
| 6563 | The Essence of Aku'Mai / L'Essence d'Aku'Mai | 22 (17) | Je'neu Sancrea | Je'neu | 6562 (optionnelle) | 14 pa | 1 750 |
| 6564 → 6565 | Allegiance to the Old Gods / Allégeance aux Dieux très anciens | 22 → 26 (17) | Damp Note (Prêtresse des marées de Brassenoire) | Je'neu | — | 6565 : au choix Band of the Fist, Chestnut Mantle ; 40 pa | 1 300 + 6 300 |
| 6921 | Amongst the Ruins / Parmi les ruines | 27 (21) | Je'neu | Je'neu | — | 45 pa | 6 550 |
| 6922 | Baron Aquanis / FR non trouvé | 30 (21) | Strange Water Globe (Aquanis) | Je'neu | 6921 en cours | au choix Outlaw Sabre, Witch's Finger, Dreamer's Chestguard [nouveau] | 7 250 |
| 6561 | Blackfathom Villainy / L'infamie de Brassenoire | 27 (18) | Argent Guard Thaelrid (Garde d'argent Thaelrid), dans le donjon | Bashana Runetotem, Thunder Bluff 70.6, 33.8 | — | au choix Gravestone Scepter, Arctic Buckler, Dark Ritual Leggings [nouveau], Cultist's Armguards [nouveau] ; 65 pa | 7 850 |

- 6563 : 20 Saphirs d'Aku'mai sur les parois (dans la grotte avant le portail et dedans) [V2]. 6565 : tuer Lorgus Jett [V2].

### Quêtes Alliance [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Récompenses | XP |
|---|---|---|---|---|---|---|
| 971 | Knowledge in the Deeps / La connaissance des profondeurs | 23 (18) | Gerrig Bonegrip, Forlorn Cavern, Ironforge 50.5, 5.8 | Gerrig | Sustaining Ring | 6 550 |
| 3765 → 1275 | The Corruption Abroad (optionnelle, Argos Nightwhisper, Stormwind) → Researching the Corruption / Recherches sur la corruption | 24 (18) | Gershala Nightwhisper, Auberdine 38.3, 43.1 | Gershala | au choix Beetle Clasps, Prelacy Cape, Staghide Armguards [nouveau] ; 35 pa | 2 400 |
| 1198 → 1200 | In Search of Thaelrid → Blackfathom Villainy | 24 → 27 (18) | Dawnwatcher Shaedlass (Veilleur de l'aube Shaedlass), Darnassus 55.5, 24.6 | Thaelrid (dans le donjon) → Dawnwatcher Selgorm, Darnassus 55.9, 24.4 | 1200 : mêmes choix que 6561 ; 65 pa | 5 700 + 7 850 |
| 1199 | Twilight Falls / Le crépuscule descend | 25 (20) | Argent Guard Manados, Darnassus 55.2, 23.9 | Manados | au choix Nimbus Boots, Heartwood Girdle, Silvered Gauntlets [nouveau] | 6 050 |

- Piège : rendre « In Search of Thaelrid » **avant** d'accepter « Blackfathom Villainy », sinon la première est perdue [1S FDJ].
- Manuscrit de Lorgalis (971) : coffre en fer piqué sous l'eau, alcôve nord juste après la salle de Ghamoo-ra [V2 FDJ + RXP].

---

## 10. Prison de Stormwind (Prison de Hurlevent) / Stormwind Stockade (24-32)

### Niveaux, entrée, accès
- 24-32, entrée mini 15 [V2]. Stormwind, quartier des canaux près du quartier des Mages. Coordonnées : 50.8, 67.0 sur la carte Forever (Polestar) ; Gardien Thelwater à côté 51.3, 68.7 (Polestar + FG) [V2] ; WT donne 42, 58 (carte Classic) [≠].
- **Horde : accès « difficile ou impossible »** à ce niveau [1S WT]. Toutes les quêtes sont Alliance.

### Changements Forever
- « Pas beaucoup changé sauf du butin » [1S WT]. Mais d'après FG, presque tous les boss ont un **butin entièrement nouveau** (Targorr, Hamhock, Dextren, Thredd n'avaient rien de notable en Classic) [D d'après FG].
- Farm paladin documenté : Prisonniers défias (23-24 élites), ~60-70 po/h dès 40 avec le set Krol'dok (voir `farm-aoe.md`) [V2].

### Boss (WT [1S], butin FG)
- **Targorr the Dread / Targorr le Terrifiant** (24) : tuer les adds. Blackrock Harness, Executioner Mantle, Dark Horde Band [nouveaux]. Tête = quête 386.
- **Kam Deepfury / Kam Furie-du-fond** (27) : Heurt de bouclier (étourdit). Kam's Walking Stick 0,9 %, Demolition Girdle, Bridgebreaker Bindings [nouveaux].
- **Hamhock** (28) : tuer les 2 adds, interrompre Chaîne d'éclairs, purger Furie sanguinaire. Hamhock's Cleaver, Ogre Grips, Repurposed Rack [nouveaux].
- **Dextren Ward** (26) : adds d'abord, Cri d'intimidation. Graverobber's Shovel, Boneslicer, Nightskulker Ring [nouveaux]. Main = quête 377.
- **Bazil Thredd** (29) : nettoyer la salle. Debt Collector, Defias Jailbreakers, Red Wool Cloak, Concealed Hand Crossbow [nouveaux]. Tête = 391.
- **Bruegal Ironknuckle** (26, rare) : Jimmied Handcuffs 56 %, Prison Shank 19 %, Iron Knuckles 17,5 %.
- Forme en T : les deux ailes dans l'ordre voulu ; des élites défias voisins rejoignent souvent Targorr, Kam et Dextren [1S WT].

### Quêtes (Alliance) [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Récompenses | XP |
|---|---|---|---|---|---|
| 386 | What Comes Around... / Ce qui se passait ailleurs… | 25 (22) | Guard Berton (Garde Berton), Lakeshire 21.2, 46.7 | au choix Hardened Root Staff, Lucine Longsword, Ursine Hammer [nouveau] | 4 200 |
| 377 | Crime and Punishment / Crime et Châtiments | 26 (22) | Councilman Millstipe (Conseiller Millstipe), Sombre-Comté 71.9, 47.6 | au choix Ambassador's Boots, Darkshire Mail Leggings, Town Clerk's Mittens [nouveau] | 4 400 |
| 387 | Quell the Uprising / Écraser la rébellion | 26 (22) | Warden Thelwater (Gardien Thelwater), devant la prison | 40 pa | 5 550 |
| 388 | The Color of Blood / La couleur du Sang | 26 (22) | Nikova Raskol, Vieille ville (elle se déplace) | 40 pa | 5 550 |
| 378 | The Fury Runs Deep / Fureur dans les Profondeurs | 27 (22) | Motley Garmason, Dun Modr, Paluns 49.6, 18.1 | au choix Headbasher, Belt of Vindication, Magistrate's Pantaloons [nouveau] | 5 750 |
| 391 | The Stockade Riots / Les Émeutes de la Prison | 29 (16) | Warden Thelwater | 25 pa | 4 950 |

- 378 demande d'abord **303 The Dark Iron War** (Motley, tuer 15 nains + 5 de chaque type de Sombrefer) [V2].
- 391 vient de la Lettre de VanCleef : 373 → 389 Bazil Thredd → 391, puis la longue chaîne de Stormwind (392 The Curious Visitor → 393 → 350 → 2745 → 2746 Items of Some Consequence (3 Étoffes de soie + pommes de Clara) → 434 The Attack! (combat contre Lord Gregor Lescovar et Marzon) → 394 → 395 → 396 An Audience with the King, Dame Katrana Prestor) [V2 RXP + Polestar].

---

## 11. Excavations : les Paluns / Excavation Site: Wetlands (26-33) : NOUVEAU

### Niveaux, entrée, accès
- 26-33 (FG, Method, WT) ; 26-31 en bêta (semaine 3) [V2]. 4 boss dont 3 avec butin, 20-35 min [1S Method].
- Site titan « figé dans le temps » au-dessus de l'excavation de Whelgar ; zones : Marais perdu, Fourré du Traqueur, Site du Gardien, Site de fouilles perdu [1S FDJ].
- Entrée : près de l'entrée de Dun Algaz, au pied de la montagne, marquée par une **pierre de rencontre** [1S Method]. Coordonnées [≠] : 50.7, 61.1 (Polestar) ; 47.8, 56.3 (FG) ; pierre de rencontre 53.8, 65.7 (FG). L'Agent Traqueur noir (quête Horde) se tient à l'entrée [V2].
- **Horde** : départ de Trépas-d'Orgrim (Hammerfall, Arathi), trajet plus long ; suivre le chemin vers le pont de Thandol puis monter [V2 Method + RXP].

### Changements Forever / hotfixes
- Donjon entièrement nouveau.
- 1/12 : effet de **Muculet Rot** (Pourriture musculaire, trash) réduit [1S Blizzard].

### Boss (Method [1S], butin FG + Method [V2])
1. **Saltspine / Seléchine** (28, crocilisque blanc) : patrouille au bord du lac. **Tempête de poussière** réduit fortement la menace du tank ; Morsure fatale, Déchirure de tendon. Ne pas le tirer avec d'autres monstres. Butin : Glinteye Slippers (tissu), Saltscale Girdle (mailles), Supple Bellyskin Leggings (cuir).
2. **Shadetooth / Dent-Sombre** (29, raptor violet géant) : patrouille tout le chemin des raptors avec 2 Chasseurs du fourré. **Rugissement terrifiant** peut faire fuir dans les packs cachés des hautes herbes : Totem de séisme ou Gardien de peur sur le tank, sinon nettoyer les packs cachés avant. Pourfendre 77 dégâts/3 s sur le tank. Enrage à 20 % (+30 % vitesse d'attaque). Butin : Raptorclaw Greaves (mailles), Garb of Florid Feathers (cuir), Raptor's Gaze (main gauche), Plan : serre.
3. **Highland Horror / Horreur des hautes-terres** (28 selon Polestar, boss de quête Alliance, sans butin) : Sarments, Régénération sauvage ; attention aux limons autour. Lâche le Horrible Rootcore (quête 95646). Méthode d'apparition non documentée.
4. **Relic Guardian / Gardien des reliques** (31, boss de fin) : s'active au **panneau de contrôle titan** à côté de lui. Niveau plus haut : ratés et esquives, menace instable. Coup de tonnerre (ralentit l'attaque), Frappe en arc (frontal, le tourner), Repousser au loin (baisse de menace), Choc martial (recul + étourdissement, distance conseillée). Étourdissable et ralentissable : on peut le kiter (Trait de choc, Totem de lien terrestre). Butin : Reliquary Mantle (mailles), Golemsight Long Gun (fusil), Ring of Power Regulation (anneau), **Titan Relic** (quête), Plan : jardin de pierres.

Trash [1S Method] : Jeunes Dents-déchirantes par 3 (un par un, pas d'AoE) ; Rôdeurs des marais (Pourriture musculaire : −Esprit/−Endurance) ; Chasseur/Matriarche du fourré (Infected Wound : maladie à dissiper ; Rend Flesh) ; **Rôdeurs invisibles dans les hautes herbes** par 3 ; Saboteur Gueule-de-dragon (bombes de zone), Gardien Gueule-de-dragon (Frappe mortelle −50 % soins, Filet 10 s) ; Thaumaturge (Immolation, Malédiction de faiblesse, tuer son élémentaire d'abord) ; araignées (poison).

### Quêtes Horde
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 95663 → 95682 | Dragonmaw Rumors (Rumeurs sur les Gueules-de-Dragon) → Open the Maw (Gueule-de-bois) | 31 (24) | Zaruk, Trépas-d'Orgrim, Arathi 74.4, 35.6 | Agent Traqueur noir, devant le donjon (Paluns 51.4, 59.2 selon Polestar/FG) | — | 95682 : Bloody Map + au choix Dirt-Heavy Bracers, Knife-Polishing Rag | 550 + 6 950 |
| 95697 | Changing Tastes / Goûts changeants | 31 (24) | Borstan, The Drag, Orgrimmar 57.1, 53.4 | Borstan | — | Twice-Spiced Raptor Slice + sa recette + au choix Satchel of Potions, Serrated Raptor Claw | 6 950 |
| 95664 → 98823 | Elder Knowledge (Le savoir des anciens) → Earthen Echo (Écho terrestre) | 31 (24) | objet Titan Relic (Gardien des reliques) | Bashana Runetotem, Thunder Bluff 70.6, 33.8 → Muln Earthfury (Muln Rageterre), Skywatcher Plateau, Mulgore 33.3, 22.5 | — | 98823 : au choix Furs of the Earthen Ring, Heavehammer, Healer's Staff ; 60 pa | 1 400 + 6 950 |

- 95682 : 2 Saboteurs + 4 Gardiens Gueule-de-dragon + la Dépêche (sur les Thaumaturges) ; 95697 : 4 viandes de raptor du Fourré du Traqueur [V2].
- Total Horde ~15 300 XP (Method) [1S].

### Quêtes Alliance
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|
| 95646 | Horrors in the Highland / Horreurs dans les hautes-terres | 31 (24) | Rethiel the Greenwarden (Rethiel le Gouverneur vert), Paluns 56.2, 40.5 | Rethiel | **463 → 276 → 277 → 275** | au choix Hornbeam Heft, Ironwood Destroyer, Curl of Life | 6 150 |
| 95647 → 95809 | Lost in the Thicket Things (Perdu dans les fourrés) → Heartwoven (Cœur tressé) | 31 (24) | Caitlin Grassman, Menethil 11.8, 58.7 | Ardin Grassman (dans le donjon) → Caitlin | 95737 Seeking Caitlin (Llana, Astranaar) optionnelle | potions + Satchel of Potions | 4 900 + 6 150 |
| 95772 → 95795 | Songblade Search (À la recherche de Lame-chantante) → Fallen in the Fen (Chute dans les marais) | 31 (24) | Dorin Songblade, Lakeshire 25.6, 46.6 | Daewyn Songblade (dans le donjon) → Dorin | — | au choix Songblade Stabilizer, Daewyn's Girdle | 6 150 × 2 |
| 98815 | Highland Hides / Cuir des hautes-terres | 28 (24) | James Halloran, Menethil 8.4, 55.8 | Halloran | **484 Young Crocolisk Skins** | 12 pa | 1 150 |
| 95810 → 98824 | Lost Relic Carry (La relique égarée) → Prehistoric Prism (Prisme préhistorique) | 31 (24) | objet Titan Relic | Prospecteur Whelgar 38.7, 52.3 → Grand Explorateur Magellas, Ironforge 69.7, 18.6 | — | au choix Explorer's League Dustcover, Heavehammer, Healer's Staff ; 60 pa | 1 250 + 6 150 |

- Chaîne du Gouverneur vert : 463 (Premier officier Fitzsimmons, Menethil) → 276 Tramping Paws (gnolls Mosshide) → 277 Fire Taboo (silex) → 275 Blisters on the Land (12 Rampants des marais, camouflés le long des ruisseaux) → 95646 [V2 RXP + Polestar].
- 98815 : 4 peaux de raptor du fourré ; si besoin, entrer dans les hautes herbes en fin de donjon fait apparaître des raptors [1S RXP].

---

## 12. Cité de Dalaran / City of Dalaran (28-35) : NOUVEAU

### Niveaux, entrée, accès
- 28-35 (FG, Polestar, WT, Icy Veins via recherche) ; Method affiche aussi 26-33 ; Gamer Guides 28-33 [≠]. 30-40 min. 8 boss + 1 secret [1S Method] (9 rencontres dans FG/Polestar en comptant l'Âme en peine de mana).
- La ville de Dalaran restaurée devient un donjon à 5 ; on entre par les **égouts** et le Ventre (Underbelly), puis les rues jusqu'à la Citadelle pourpre [V2 FDJ + Method].
- **Ne pas entrer dans Dalaran** : l'entrée est une bouche d'égout à l'extérieur, côté ouest/nord-ouest, au bord du lac Lordamere [V2 RXP + Method].
- Clé : **Dalaran Sewer Key** (Clé des égouts de Dalaran, item 277507) [V2 FG + Polestar].
  - **Horde** : la clé est donnée par l'Image de l'archimage Modera avec **Heart of Disruption (96984)** : garder cette quête dans le journal jusqu'à être entré. **Une clé ouvre la grille pour tout le groupe** [1S Polestar]. Ouvrir la grille avec la clé puis suivre le tuyau [1S RXP].
  - **Alliance** : peut entrer par le tuyau d'égout de la taverne « Cantrips & Crows » sans clé, ou par la grille avec la quête Heart of Disruption en cours [1S Polestar] ; Method dit que la clé est requise [≠].
- Raccourci retour (RXP) : rentrer dans le portail et quitter le groupe téléporte à Moulin-de-Tarren après 60 s [1S].
- Sanctuaire des Saccage-soleil inaccessible (bêta) [1S Method].

### Chaîne d'accès Horde (attunement) [V2 RXP + Polestar + Method + FG Access]
Tout part de **Magus Wordeen Voidglare** (Mage Wordeen Voidglare, FR non trouvé), Moulin-de-Tarren, Hillsbrad 61.5, 20.8 (même lieu affiché Alterac 60.3, 82.8 sur la carte Forever) :
1. **544 Prison Break In** (L'invasion de la prison, niv. 33, mini 30) : tuer Ricter, Alina, Dermot (4 Bloodstones) et **Kegan Darkmar** au 2e étage du bâtiment ouest ; tuer d'abord la **Gardienne Belamoore**.
2. **93680 Key to the City** (FR non trouvé) : coffre au sol dans le bâtiment ouest (Clé crasseuse). Optionnelle : **556 Stone Tokens** (Keeper Bel'varil : Jetons de pierre sur tous les humanoïdes de Dalaran). Attention aux **Gardes-boucliers** : Violent Shield Effect renvoie 85 dégâts par coup en mêlée pendant 8 s.
3. **545 Dalaran Patrols** (Les patrouilles de Dalaran) : Invocateurs + Esclaves élémentaires. Optionnelle : **557 Bracers of Binding** (Bel'varil).
4. **92434 Blood in the Streets** (FR non trouvé) : aller voir l'Image de l'archimage Modera au bord du lac.
5. **96984 Heart of Disruption** (FR non trouvé) : donne la clé ; à rendre à Wordeen. Suite **97287 Shrewd Negotiations** → Archimage Celindra (Alterac) [1S RXP].
- 556 et 557 ne sont **pas requises** pour l'accès [1S FDJ].
- Niveau mini des étapes : 30 [V2].

### Accès Alliance
- **92432 An Alarming Request** (FR non trouvé, niv. 33, mini 30) : Emissary Jacques (Émissaire Jacques), hôtel de ville de Southshore, Hillsbrad 48.4, 60.2 → Image de l'archimage Modera : Pins-Argentés 68.6, 45.2 (FG, Polestar) = Alterac 14.3, 59.6 (FG Access) → donne **92458 Heart of Disruption** et **92457 Starving Arcane** [V2].

### Trash important [1S Method]
- Presque tous les dégâts, même de mêlée, sont **arcaniques** : les tanks guerrier/paladin bloquent beaucoup moins.
- Mages déchus (Éclair de givre, tirer en ligne de vue), Nécromanciens du Kirin Tor (Relever les morts + Frénésie impie +75 % vitesse d'attaque 20 s), Rémanents chercheurs (détectent le camouflage), Rémanents saturés (mêlée arcanique imblocable), Phantasmes (champ de renvoi des sorts), Sentinelles fragmentées (frontal), Fantômes de mana (Brûlure de mana : interrompre ou apporter de l'eau).

### Boss (Method [1S] sauf mention ; butin FG [1S], ~30-37 % par objet)
1. **Atrexis the Grave Knight / Atrexis le Chevalier de la tombe** (29) : cercle rituel du Ventre, patrouille avec 3 Nécromanciens (en tuer 2 avant). Désarmement, Relever les morts, Frénésie impie. Gros dégâts sur le tank. Butin : Bonebinder's Signet, Graveweave Bindings, Gravespike Repeater (arbalète).
2. **Lyn the Ignored / Lyn l'Ignoré** (secret, élite rare) : invoqué au cercle d'invocation du Ventre, petite salle après Atrexis, avec le **Tome of Dalaran**. Relever les morts en boucle, Salve d'Éclairs de l'ombre (tout le monde), Malédiction d'épines sur le tank (décurser). Butin : Bonepile Gaze, Cartilage Shapers, Tendonscraper Dagger.
   - **Tome of Dalaran** [V2 Method + Polestar] : finir Ombrecroc (ou entrer dans une instance nettoyée), prendre le **Black Tome** sur la table près d'Arugal (en haut de l'escalier derrière lui), aller à **Moulin-d'Ambre (Ambermill, Pins-Argentés)**, hôtel de ville, utiliser le tome sur le **Leyline Focus** (cristal bleu à côté de l'archimage Ataeric).
3. **Arcane Anomaly / Anomalie arcanique** (30) : terrasse ronde (Krasus Landing). Éclair arcanique ~500 dégâts sur le tank ; **Focal Blast** : rayon canalisé 3 s qui balaie (horaire ou anti-horaire) : survivre et continuer.
4. **Arcanic Enigma** (nom affiché par DBM et FDJ ; FG/Polestar : Mana Elemental / Élémentaire de mana [≠]) (30) : jardin, rive sud. Commence avec 2 Fantômes de mana : interrompre/étourdir leur Brûlure de mana. Manamorph (métamorphose, dissipable, sans effet sur un druide félin), Silence de zone (les distances l'évitent), Manalings en continu : équilibrer adds et boss. Butin : Drape of Shifting Energy, Violet Sorcerer's Robes, Wand of Mana Concentration. Quête Alliance 92489.
5. **Unstable Sentinel / Sentinelle instable** (31) : quartier marchand (Magus Commerce Exchange), avec des Tomes en colère (les tuer avant). Frappe en arc frontale (tourner le boss), **Malfunction** = AoE pulsée à 25 m (les distances l'évitent ; l'étourdir avant l'incantation l'empêche). Butin : Guardian's Dualblade, Unstable Crystalline Shoulderpads, Refractory Scaleguards, Plan : rouet 10 %. Noyaux de sentinelles = quête 96988.
6. **Fel Ancient / Ancien gangrené** (32) : centre de la ville, parmi des Tréants imprégnés. **Parler à Grindle Firespark** pour lever les barrières. Entrave (racine 10 s avec dégâts : Bénédiction de liberté), Fel Timbers (flaques vertes : sortir). Après le kill, cliquer la Plante gangrenée (quête 92456). Butin : Felbough Arm, Blightleaf Rope, Garb of Fallen Felbark.
7. **Mana Devourer / Dévoreur de mana** (31) : près du Fort pourpre. Nettoyer toute la salle avant (tout ce qui vit rejoint). Drain de vitalité (DoT arcane sur la cible), **Débiliter** (dégâts à tous + 200 mana volés à chacun) : le tuer vite. Butin : Slitherwrap Girdle, Spine of the Devourer, Manascale Treads.
8. **Mana Wraith / Âme en peine de mana** : rencontre listée par FG et Polestar, sans butin ni stratégie publiée.
9. **Shade of the Archmage / Ombre de l'archimage** (33, fin) : parler à l'archimage Modera près de la Citadelle pour le portail vers le **Salon pourpre** ; entrer fait apparaître l'Ombre (copie de l'Ombre d'Aran de Karazhan selon Method). Éclair arcanique très fort sur le tank ; **Bounding Mana** : sphère lancée qui revient à sa position puis Explosion des arcanes à 20 m : éloigner l'Ombre de l'endroit du lancer et **ne pas rester dans l'axe** (FDJ). À 0 mana : Métamorphose de groupe puis Évocation. **Réinitialise si quelqu'un quitte la salle** (FDJ). Butin : Ponderous Orb, Archmagister's Faceted Pendant, Violet Sorcerer's Mantle, Plan : récupérateur arcanique 7 %.
- Ordre : Atrexis (+ Lyn) dans les égouts, puis les boss de la ville **dans n'importe quel ordre**, puis l'Ombre [1S résumé de recherche].

### Hotfixes
- 19/11 : l'Ombre de l'archimage ne disparaît plus en entrant en combat [V2 Blizzard + wowhead].
- 1/12 : le levier de la grille d'égout ne devient plus inactif [1S Blizzard].

### Quêtes Horde (4 × 9 400 XP, niv. 33, mini 24) [V2 Polestar + FG + Method]
| ID | Quête EN / FR | Donneur @ lieu | Rendu | Objectif | Récompenses |
|---|---|---|---|---|---|
| 96984 | Heart of Disruption | Image de l'archimage Modera (Pins-Argentés 68.6, 45.2) | Mage Wordeen Voidglare, Moulin-de-Tarren | Arcane Mote sur l'Ombre de l'archimage | au choix Battle Spaulders, Enchanted Sandals, Striking Staff (bleus) |
| 96986 | The Grave Knight / Le Chevalier de la tombe | Melisara, Moulin-de-Tarren (Hillsbrad 62.4, 20.4) | Melisara | tuer Atrexis | au choix Gravewalker Boots, Undead Knight's Bracers ; 1 po |
| 96987 | Opportunistic Education / Éducation opportuniste | Rexxie Copperclutch, dans le donjon près de l'entrée des égouts | Rexxie | « The Founding of Dalaran » contre le mur du fond de la bibliothèque de l'Enclave argentée, après la salle des portails (monter par l'échelle du tuyau est) | au choix Solid Gold Band, Larcenist's Belt |
| 96988 | Source of Power / Source de pouvoir | Docteur Martin Felben, Apothicarium d'Undercity 46.2, 73.8 | Felben | 6 Noyaux de sentinelle fêlés (Sentinelles fragmentées) | au choix Unstable Power Core, Construct Cloak |

### Quêtes Alliance (4 × 9 400 XP) [V2]
| ID | Quête EN / FR | Donneur @ lieu | Objectif | Récompenses |
|---|---|---|---|---|
| 92458 | Heart of Disruption | Image de l'archimage Modera | Arcane Mote (Ombre) | au choix Spellguard Pauldrons, Renewing Footpads, Defender of Dalaran |
| 92457 | Starving Arcane (FR : Arcanes affamées [client]) | Image de l'archimage Modera | 8 Rémanents chercheurs + 8 saturés + 8 Échos de mana ; souvent **pas assez en un passage** | au choix Fallen Guard's Pendant, Arcane Infused Rod |
| 92489 | Power Overwhelming / Puissance accablante | Grand sorcier Andromath, Stormwind 48.8, 87.6 | tuer l'Arcanic Enigma | au choix Violet Sash, Runebound Gloves ; 1 po |
| 92456 | A Green Sample / Un échantillon vert | Shylamiir, Stormwind 31.2, 62.8 | Fel Infused Blossom (plante après l'Ancien gangrené) | au choix Vine Pruner's Cloak, Thorn Protecting Girdle |

---

## 13. Kraal de Tranchebauge / Razorfen Kraul (29-38)

### Niveaux, entrée, accès
- 29-38, entrée mini 25 (FG `ml`) [1S]. Sud-ouest des Tarides ~42.5-43, 90 [V2].

### Changements Forever
- « Essentiellement inchangé sauf butin et récompenses » [1S WT].
- Butin nouveau : Geomancer Headdress, Thornweaver Drape, Roogug's Severed Head (Roogug), Death Prophet Spine, Thorncursed Grips (Aggem), Quillord Mail Leggings (Ramtusk), Quilrager Throwing Axe (Agathelos) ; récompense nouvelle **Quilboar Blaster** (quêtes 1101/1102) et Boar Signet (1144) ; plan de camp **Arcane Salvager** (Charlga) [V2 FG + WT/Polestar].

### Boss (WT [1S], butin FG)
1. **Roogug** (28, FR non trouvé) : marquer le Voyant Tête-de-mort et le tuer d'abord. Lâche le **Vial of Phlogiston** (quêtes de guerrier).
2. **Aggem Thorncurse / Aggem Malépine** (30) : tuer vite les esprits de sanglier, garder la menace. Thornspike 47,9 %, Death Prophet Spine [nouveau].
3. **Death Speaker Jargba / Nécrorateur Jargba** (30) : Acolyte → Groundshaker → Jargba ; rester au contact (sinon Traits de l'ombre), soigneurs loin (étourdissement, Domination). Death Speaker Mantle 43,6 %, Robes 42,8 %, Scepter 10 %.
4. **Overlord Ramtusk / Seigneur Brusquebroche** (32) : tuer les Spearhides d'abord ; mêlées s'écartent pendant leur tourbillon. Tusken Helm 62 %, Corpsemaker 33,8 %, Quillord Mail Leggings [nouveau].
5. **Earthcaller Halmgar / Implorateur de la terre Halmgar** (32, rare, plateau après Ramtusk) : tuer le Grondeur de pierre, détruire les totems, interrompre Éclair. Wind Spirit Staff 48,8 %, Whisperwind Headdress 45 %.
6. **Agathelos the Raging / Agathelos le Déchaîné** (33) : tuer le Voyant + 2 Gardiens du sceau pour le libérer. Potions/pierres de soins pour le tank. **Feinte de mort** : continuer à frapper. Ferine Leggings 62 %, Swinetusk Shank 33,5 %, Quilrager Throwing Axe [nouveau].
7. **Blind Hunter / Chasseur aveugle** (32, rare, fond de la grotte des chauves-souris) : éloigner des lanceurs (Explosion sonique : silence). Nightstalker Bow 33 %, Batwing Mantle 32,7 %, Stygian Bone Amulet 27 %.
8. **Charlga Razorflank / Charlga Trancheflanc** (33) : tanker à mi-rampe devant sa hutte, la reprendre quand elle se téléporte. Éviter DoTs/affaiblissements (Purity les dissipe et la rend invulnérable). Agamaggan's Clutch 35,6 %, Heart of Agamaggan 33,4 %, Pronged Reaver 17,8 %, Small Scroll 45 % (quête Horde 6522), Plan : récupérateur arcanique.

### Quêtes [V2 Polestar + FG + RXP]
| ID | Quête EN / FR | Niv. (mini) | Fac. | Donneur @ lieu | Rendu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|---|---|
| 1102 | A Vengeful Fate / Un destin funeste | 34 (29) | H | Auld Stonespire (Stonespire le Vieil), Thunder Bluff 36.1, 59.9 | Auld | — | Quilboar Blaster [nouveau] + au choix Berylline Pads, Marbled Buckler, Stonefist Girdle | 8 500 |
| 1109 | Going, Going, Guano! / Corvée de guano | 33 (**30**) | H | Maître apothicaire Faranell, Undercity 48.7, 69.3 | Faranell | — | — | 6 950 |
| 6522 → 6521 | An Unholy Alliance / Une alliance impie | 36 (28) | H | Small Scroll (Charlga) | Varimathras, Undercity 56.2, 92.2 | — | 6521 (tuer l'ambassadeur Malcin) : au choix Skullbreaker, Nail Spitter, Zealot's Robe… | 5 900 (+7 350) |
| 1221 | Blueleaf Tubers / Racines de Feuillebleue | 26 (20) | A+H | Mebok Mizzyrix, Cabestan 62.3, 37.7 | Mebok | — | A Small Container of Gems | 5 000 |
| 1144 | Willix the Importer / Willix l'Importateur | 30 (22) | A+H | Willix, dans le donjon | Willix | — | au choix Monkey Ring, Tiger Band, Snake Hoop, Boar Signet [nouveau] | 7 250 |
| 1101 | The Crone of the Kraul / La mégère du Kraal | 34 (29) | A | Falfindel Waywarder, Thalanaar, Féralas 89.5, 46.1 | Falfindel | **1100 Lonebrow's Journal** (journal près du cadavre au pied du Grand ascenseur, Mille pointes ~30, 24) | comme 1102 | 7 950 |
| 1142 | Mortality Wanes / Le déclin et la mort | 30 (25) | A | Heralath Fallowbrook, dans le donjon | Treshala Fallowbrook, Darnassus 69.4, 67.4 | — | au choix Mourning Shawl, Lancer Boots, Sentinel's Boots [nouveau] | 7 250 |

- **Blueleaf Tubers** : ramasser à côté de Mebok la Caisse percée, le Bâton de commandement et le Manuel du propriétaire. Dans le donjon : première à gauche, au bout de la liane descendre chez les Agam'ar, les tuer, invoquer le Rat-taupe (Caisse : 5 charges), le faire creuser avec le Bâton, ramasser 6 racines [V2 RXP + FDJ].
- **Willix** : rester collé à lui pendant l'escorte, sinon la quête peut échouer [1S RXP].
- Guano : sur les Chauves-souris du Kraul [V2].

---

## 14. Gnomeregan (29-38)

### Niveaux, entrée, accès
- 29-38, entrée mini 19 (FG) [1S]. Nord-ouest de Dun Morogh ~22-24, 39 ; descendre par l'ascenseur dans les tunnels extérieurs [V2].
- **Horde** : quête 2842 (Sovik, Orgrimmar) → 2843 à Baie-du-Butin → **Goblin Transponder (Transpondeur gobelin)** = téléportation à l'entrée [V2 WT + FDJ + Polestar].
- **Porte de derrière** (atelier) : **Workshop Key (Clé de l'atelier)** sur l'Électrocuteur 6000 (100 %) ; porte au nord de la carte extérieure [V2].

### Changements Forever
- « Surtout inchangé, seuls le butin et les récompenses changent » [1S WT].
- Butin nouveau : Irradiated Shield, Skullduggery Belt (Grubbis), Thermaplugg Medal of Honor (Disperseur), schéma 9-60 Battery Pack [V2].
- 13/11 : réapparition de Techbot raccourcie pour sa quête [1S Blizzard].
- FG liste une rencontre « Mechanical Menagerie » (sorts 43xxxx, données de Season of Discovery) sans ordre ni butin : **probablement un reste de données SoD**, absent de WT et Polestar [D] [≠].

### Boss (WT [1S], butin FG)
1. **Grubbis** (32, FR non trouvé) : parler à **Blastmaster Emi Shortfuse** près de l'entrée (premier embranchement à gauche) pour lancer l'événement. Garder le familier Chomper et le tuer d'abord ; étourdissables. Grubbis Paws 8,8 %, Irradiated Shield, Skullduggery Belt [nouveaux].
2. **Viscous Fallout / Retombée visqueuse** (30) : immunisé Givre. Acidic Walkers 60,8 %, Hydrocane 18,8 %, Toxic Revenger 17,5 %.
3. **Electrocutioner 6000 / Électrocuteur 6000** (32) : Mégavolt et Éclair en chaîne non interruptibles : tank à portée max de mêlée, joueurs écartés. Spidertank Oilrag 41 %, Lagnut 31 %, Leg 16 %, **Workshop Key**.
4. **Crowd Pummeler 9-60 / Disperseur de foule 9-60** (32) : Frappe en arc + piétinement : dos au mur, soigneurs à distance. Gnomebot Operating Boots 65 %, Manual Crowd Pummeler 32,6 %, Thermaplugg Medal of Honor [nouveau].
5. **Dark Iron Ambassador / Ambassadeur Sombrefer** (33, rare) : tuer les Serviteurs ardents, interrompre Boule de feu. Emissary Cuffs 43 %, Glass Shooter 32,5 %, Royal Diplomatic Scepter 21 %.
6. **Mekgineer Thermaplugg / Mekgénieur Thermojoncteur** (34) : Bombes ambulantes, Repousser au loin (remet la menace à zéro : reprovoquer), plus de bombes à 50 % puis 20 %. Un distant appuie sur les boutons des piliers pour stopper les bombes. Central Core 31,8 %, Charged Gear 32 %, Left Arm 18 %, Electromagnetic Gigaflux Reactivator 9,5 %.

### Quêtes Horde [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Rendu | Récompenses | XP |
|---|---|---|---|---|---|---|
| 2841 | Rig Wars / Guerre des plates-formes | 35 (25) | Nogg, Orgrimmar (vallée de l'Honneur) 75.7, 25.2 | Nogg | au choix Civinad Robes, Triprunner Dungarees, Dual Reinforced Leggings | 8 446 |
| 2842 → 2843 | Chief Engineer Scooty → Gnomer-gooooone! (Gnomer-paaarti !) | 35 (20-25) | Sovik, Orgrimmar 75.4, 25.3 | Scooty, Baie-du-Butin 27.5, 77.4 | **Goblin Transponder** (téléport) | 280 |
| 2904 | A Fine Mess / Une jolie pagaille | 30 (20) | Kernobee (dans le donjon, Dortoir, apparition au hasard) | Scooty | au choix Fire-welded Bracers, Fairywing Mantle, Technician's Bracers [nouveau] | 5 800 |
| 2945 → 2949 → 2950 | Grime-Encrusted Ring → Return of the Ring → Nogg's Ring Redo | 34-35 (28) | Anneau sali (Agents Sombrefer, ~12 %) → Décapeur 5200 (Zone propre) | Nogg | Nogg's Gold Ring (il faut une **Barre d'argent** + une **Agate mousse**, à l'HV) | 6 400 + 6 400 + 2 750 |

- 2841 : tuer Thermaplugg (Combinaison du coffre) puis ouvrir son coffre au nord de la salle [V2].
- Sparklematic 5200 (Le Décapeur 5200 !, 2951 et variantes) : objet sale (Grime-Encrusted Object, sur gnomes et troggs ; Grubbis listé) → boîte cadeau ; coûte 3 pa [V2 Polestar].

### Quêtes Alliance [V2]
| ID | Quête EN / FR | Niv. (mini) | Donneur @ lieu | Chaîne avant | Récompenses | XP |
|---|---|---|---|---|---|---|
| 2922 | Save Techbot's Brain! / Sauver le cerveau de Techbot ! | 26 (20) | Maître-artisan Overspark, Ironforge 69.2, 50.3 | 2923 (Frère Sarno, Stormwind) | 20 pa | 4 750 |
| 2926 → 2962 | Gnogaine → The Only Cure is More Green Glow | 27-30 (20) | Ozzie Togglevolt, Kharanos 45.9, 49.3 | 2927 The Day After (Gnoarn, Ironforge) | 22 + 25 pa | 3 950 + 4 400 |
| 2928 | Gyrodrillmatic Excavationators | 30 (20) | Shoni la Silencieuse, Stormwind 62.5, 34.1 | — | au choix Shoni's Disarming Tool, Shilly Mitts, Operator's Gloves | 4 400 |
| 2924 | Essential Artificials / Les cerveaux mécaniques | 30 (24) | Klockmort Spannerspan, Ironforge 68.1, 46.3 | 2925 (Mathiel, Darnassus) | 55 pa | 5 500 |
| 2930 | Data Rescue / Sauvetage de données | 30 (25) | Maître mécanicien Castpipe, Ironforge 69.9, 48.2 | 2931 (Gaxim Rustfizzle, Serres-Rocheuses) | Mechanic's Pipehammer + Repairman's Cape | 6 550 |
| 2929 | The Grand Betrayal / La grande trahison | 35 (25) | Grand Bricoleur Mekkatorque, Ironforge 69.0, 49.1 | — | comme 2841 | 6 200 |
| 2947 → 2948 | Return of the Ring → Gnome Improvement | 34-35 (28) | Décapeur → Talvash del Kissel, Ironforge 36.1, 3.8 | 2945 | Talvash's Gold Ring | 4 850 + 2 750 |

- Cartes perforées (2930) : blanche sur troggs/gnomes → 3005-A (dehors) → jaune → 3005-B (Zone propre) → bleue → 3005-C (plateforme de l'Électrocuteur) → rouge → 3005-D [1S RXP].
- 2962 : la fiole doit être utilisée sur un limon **vivant**, plusieurs essais ; rendre dans les 2 h [V2 RXP + FDJ].

---

## 15. Quêtes de classe qui passent par ces donjons

| Classe | Quête | Donjons concernés | Détail | Étiquette |
|---|---|---|---|---|
| Paladin Alliance (humain, nain) | The Test of Righteousness (Le test de droiture) 1654 → 1806, Jordan Stilwell, Dun Morogh 52.5, 36.8 | Mortemines, Ombrecroc, Brassenoire | Bois de chêne blanc (Sculpteurs gobelins, Mortemines), Marteau de Jordan (objet dans la cour d'Ombrecroc), Gemme de Kor corrompue (Sorcières de mer dans BFD ou prêtresses/oracles à l'entrée ; purifiée par Thundris Windweaver à Auberdine), minerai de Jordan (Loch Modan). Récompense : **Verigan's Fist (Poing de Verigan)** | [V2 FDJ + Polestar] |
| Paladin Horde (mort-vivant, tauren) | Chaîne Lumina Windsinger (Lumina Chantelevent) : 91858 → … → 95034 → **95036 A Moon-Kissed Blade** → 95111 → 95125 → 95126 The Moonsilver Blade → 95140 Old Fire-Eye | Mortemines, Ombrecroc, Brassenoire | Bois de chêne blanc (Sculpteurs gobelins, Mortemines), **Lingot d'argent enchanté** sur une table dans la salle d'Arugal après sa mort, Gemme de Kor purifiée (après « Seeking the Kor Gem » d'Ulric Frostveil à Zoram'gar, qui la purifie). Départ : Danitha Morr, Tirisfal 22.0, 44.7 ; Lumina au Sépulcre 43.3, 41.0 | [V2 FDJ + FG] |
| Démoniste | The Orb of Soran'ruk (L'Orbe de Soran'ruk) 1740, Doan Karhan, Tarides 49.3, 57.2 | Ombrecroc, Brassenoire | 3 fragments + 1 grand fragment ; Orb ou Staff of Soran'ruk | [V2] |
| Voleur | The Horn of Xelthos (La Corne de Xelthos) 78261 → 78307 | Ombrecroc | Lettre de « C » au niveau 20 en capitale ; Dead Drop près de Bois-du-Bûcher 47.1, 71.0 ; **en solo, hors groupe** ; garder une place de sac. Récompense : Pyrewood Signet Ring | [1S FDJ + Polestar] |
| Chaman | Call of Air → Elemental Aid (79360 H / 96264 A) | Kraal | Tattered Note sur Charlga | [1S Polestar] |
| Guerrier | Fire Hardened Mail (A) / Brutal Armor (H) | Kraal | Vial of Phlogiston sur Roogug | [V2] |

---

## 16. Butin : patrons d'artisanat et plans de camp (nouveautés Forever)

- **Patrons et plans de gants/chaperons/jambières** (nouveaux sets craftés : « Brawler's / Trapper's / Defender's / Totemic / Stormrider's / Wisdom's Leather », « Filigreed … Gown/Leggings/Circlet », « Guard's / Protector's / Acolyte's / Veteran's / Crusader's (Silvered Chain) ») tombent sur presque tous les boss de RFC, Mortemines, Brassenoire, Prison, Kraal ; Ombrecroc : Plans : heaume de vétéran en anneaux argentés (Fenrus). FG liste aussi des **casques en cuir craftés** comme butin direct [1S FG, non recoupé].
- **Plans de camp (Blueprint)** [V2 FG + WT/wiki pour certains] :
  | Plan | Boss |
  |---|---|
  | Field Guide (guide de terrain) | Dame Anacondra (Cavernes) |
  | Journeyman Campfire (feu de camp de compagnon) | Seigneur Serpentis (Cavernes) ; une source cite aussi les Mortemines [≠] |
  | Repair Bot (robot réparateur) | Sneed (Mortemines) |
  | Anvil (enclume) | Gilnid (Mortemines) |
  | Cookie's Feast (festin de Macaron) | Macaron (Mortemines) |
  | Tanning Rack (chevalet de tannage) | Tranchegriffe (Ombrecroc) ; aussi vendu par Happy Camper |
  | Toxin Study (étude des toxines) | Commandant Printeval (Ombrecroc) |
  | Fishing Rack (râtelier de pêche) | Gelihast (Brassenoire) |
  | Fermenter (fermenteur) | Rath'mael (Ruines de Lordaeron) |
  | Arcane Salvager (récupérateur arcanique) | Rath'mael ; Charlga (Kraal) ; Ombre de l'archimage 7 % (Dalaran) |
  | Greenhouse (serre) | Dent-Sombre (Excavations) |
  | Rock Garden (jardin de pierres) | Gardien des reliques (Excavations) |
  | Spinning Wheel (rouet) | Sentinelle instable 10 % (Dalaran) |
- Schéma d'ingénierie nouveau : 9-60 Battery Pack (Disperseur de foule, Gnomeregan) [V2].

---

## 17. Conseils pour un joueur Horde (pièges)

- **Prendre les chaînes avant d'entrer**, sinon on perd des milliers d'XP : Hidden Enemies (RFC), Rear Guard Patrol + Riptear et A Recipe For Death (Ruines), les oasis de Tonga (Cavernes), l'attunement de Wordeen (Dalaran) [D d'après les sections].
- Mortemines, Prison, salle des Thanes : **rien ou presque pour la Horde** (0 à 2 quêtes) ; accès dangereux en zone Alliance [V2].
- Dalaran : **la clé n'est donnée qu'à la fin de la chaîne** (Heart of Disruption) ; une seule clé suffit pour le groupe [1S Polestar].
- Gnomeregan : faire 2842/2843 pour le transpondeur avant tout [V2].
- Les quêtes partagées par un joueur trop haut ne contournent pas la règle des 12 niveaux pour l'XP des monstres ; un groupe de raid ne valide pas les objectifs de quête [V2 fiche leveling].
- 5 entrées/heure : un groupe qui enchaîne Ruines + reset + Cavernes peut buter sur le plafond en farm, pas en leveling normal [D].

---

## 18. Contradictions et points non vérifiés

- **Coordonnées des villes** : cartes Forever ≠ Classic Era (Stormwind, Ironforge, Undercity, Alterac). Ex. Prison : 50.8, 67 (Polestar) contre 42, 58 (WT). Toujours préférer les valeurs FG/Polestar.
- **Entrées** en désaccord : Mortemines (FG 38.2, 77.5 contre ~42, 72), Excavations (50.7, 61.1 contre 47.8, 56.3), Salle des Thanes (28, 48 contre 43.5, 52), Dalaran (deux entrées 8.8, 59.6 et 14.7, 63 / 15.0, 66).
- **Niveaux** : Dalaran 28-35 (FG, Polestar, WT) contre 26-33 (Method) et 28-33 (Gamer Guides) ; Salle des Thanes 13-20 contre 13-18 (Polestar).
- **XP des quêtes** : valeurs de cette fiche = Polestar/Method. FG donne souvent moins (ex. 166 : 2 600 contre 6 200), FDJ plus (Salle des Thanes 3 570-4 930). La valeur réelle varie aussi avec le niveau du joueur [D].
- **Faction des quêtes de la salle des Thanes** : Important Heirlooms et The Restless Dead « Alliance » (Polestar) contre « les deux » (FDJ, FG, Method pour Restless Dead).
- **Noms de boss** : « Magmatus » contre « Infurnus » (salle des Thanes) ; « The Baron » contre « The Butcher » (Ruines) ; « Arcanic Enigma » contre « Mana Elemental » (Dalaran) ; Grindle Firespark/Modera : orthographe Method approximative.
- **Durgen** : tuer le boss d'abord (Method) ou les golems d'abord (wow.gg).
- **Clé de Dalaran côté Alliance** : requise (Method) contre accès sans clé par le tuyau de Cantrips & Crows (Polestar).
- **Mechanical Menagerie** (Gnomeregan) dans FG : probablement un reste de Season of Discovery, non confirmé.
- **Heart of the Void (78916/78917)** et The Mad King (80324/80325) apparaissent dans les données FG/Polestar sans donneur : probablement des restes SoD, ignorés ici [D].
- **Highland Horror** : déclenchement inconnu.
- **Legacy Spelunker** : boss requis connus seulement pour RFC, Cavernes, Ombrecroc.
- Stratégies des boss classiques : une seule source web (Warcraft Tavern) ; mécaniques supposées identiques à Classic [Classic] sauf mention.
- Taux de drop : FG uniquement (données communautaires) [1S].
- Recherche web arrêtée par le plafond de la session : Icy Veins, Wowhead et les forums Blizzard (notes de bêta sur les Mortemines/Cavernes « pour retrouver la sensation d'origine ») non lus en détail.

---

## 19. URL consultées

- https://www.method.gg/wow-forever/dungeons/city-of-dalaran (mise à jour 19/11/2026)
- https://www.method.gg/wow-forever/dungeons/hall-of-thanes (17/11/2026)
- https://www.method.gg/wow-forever/dungeons/ruins-of-lordaeron (17/11/2026)
- https://www.method.gg/wow-forever/dungeons/excavation-site-wetlands (14/11/2026)
- https://www.warcrafttavern.com/forever/guides/dungeons/ (sans date, © 2026)
- https://www.warcrafttavern.com/forever/guides/ragefire-chasm/
- https://www.warcrafttavern.com/forever/guides/the-deadmines/
- https://www.warcrafttavern.com/forever/guides/wailing-caverns/
- https://www.warcrafttavern.com/forever/guides/shadowfang-keep/
- https://www.warcrafttavern.com/forever/guides/blackfathom-deeps/
- https://www.warcrafttavern.com/forever/guides/the-stockade-dungeon-map-location-bosses/
- https://www.warcrafttavern.com/forever/guides/razorfen-kraul/
- https://www.warcrafttavern.com/forever/guides/gnomeregan/
- https://worldofwarcraft.blizzard.com/en-us/news/24315281/ (hotfixes cumulés, 15/12/2026)
- Résultats de recherche (titres/extraits seulement) : wowhead blue tracker hotfixes 14/12, shacknews (bêta semaine 3), wow.gg, gamer-guides, warcraft.wiki.gg (Blueprint: Tanning Rack, Journeyman Campfire Kit), mmogah/conquestcapped/expcarry (**vendeurs de boost/or : prudence**).
- Locaux : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Instances.lua`, `...\ForeverGuides_InstanceData\InstanceQuests_*.lua`, `...\InstanceLoot_*.lua`, `...\Polestar_Codex\Dungeons1.lua`, `...\Polestar_frFR\Names.lua`, `...\ForeverDungeonJournal\Data\Dungeons.lua`, `...\RXPGuides\Guides\forever\RestedXP-Skyborne.lua`.
