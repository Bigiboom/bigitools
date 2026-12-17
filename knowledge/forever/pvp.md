# JcJ (PvP) : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : Dans Forever, le rang JcJ vient des **Rank Points** (RP), pas de l'honneur ; il **ne se dégrade pas**. L'honneur sert seulement à acheter de l'équipement. Il n'y a **ni arène classée ni cote** : le « Bloodmaster's Ring » des Rives Claires est une chaîne de quêtes **PvE** contre des ogres, pas du JcJ. Ne présente jamais le système de Classic (classement hebdo, dégradation) comme valable. Pour la classe du joueur, renvoie aussi à sa fiche `knowledge\classes\<classe>.md`.

## 0. En-tête
- Date : **15/12/2026**. Client 1.60.1. Complète la section 11 de `knowledge\forever\systemes.md` (mêmes faits, plus de détails ; écarts signalés en section 12).
- Légende : [V2] 2 sources ou plus · [1S] une source · [≠] désaccord · [D] déduit · [Classic] non confirmé pour Forever.
- Sources lues : article Blizzard « How PvP Progression in WoW Forever Works » (7/10/2026, via WebFetch) ; Warcraft Tavern /forever/guides/pvp/, /pvp-ranks-honor/, /pvp-vendors/ ; Warcraft Tavern news (vidéo honneur, Ring of Blood) ; warcraft.wiki.gg « Bloodmaster's Ring (5) » ; ConquestCapped AV (2/12, **vend des services : prudence**) ; résultats de recherche Icy Veins, games.gg, allthings.how, Gfinity, MassivelyOP, forum Blizzard hotfixes (titres) ; addon local `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\PvP.lua` et `PvPRewards.lua` (noms FR des BG) ; fiches de classe locales.
- Inaccessibles (403) : Icy Veins (pages PvP), Magic Game World (guide Bloodmaster's Ring), Wowhead. Non lus faute de budget : pages Method JcJ, YouTube, Reddit.
- Non trouvé : noms FR des rangs Forever, montant du plafond hebdomadaire de RP, valeurs exactes de l'honneur par kill.

## 1. Ce qui change par rapport à Classic (à retenir d'abord)
| Sujet | Classic | Forever |
|---|---|---|
| Rang | Classement hebdo contre les autres, dégradation | **14 rangs, barre qui monte seulement, aucune dégradation** [V2] |
| Monnaies | Honneur = rang | **Honneur** (équipement) et **Rank Points** (rang) séparés [V2] |
| Source de rang | Kills d'honneur | Victoires de BG, quêtes JcJ, parcours de saison, événements (Gurubashi) ; pas les kills normaux [V2] |
| Plafond | Aucun | **Plafond hebdomadaire de RP qui monte chaque semaine** (valeur non publiée) [V2] |
| Équipement | Sets de rang | Set bleu (niv. 55, sans rang) puis version épique par **Emboldened Seal** à rang requis [V2] |
| BG | 3 (WSG, AB, AV) | 4 : **+ Darkspear Islands** ; BG mélangés entre rulesets [V2] |
| Arènes | Aucune | Aucune arène classée ; duels et Gurubashi pour le « petit JcJ » [V2] |
| Saisons | Aucune | **Parcours hebdomadaire « Field of Honor »** par saison [V2] |

## 2. Honneur : gains, plafond, usage
- Gagné par : kills de joueurs, victoires de BG, quêtes JcJ, remise de Marks of Honor (quêtes répétables chez les Brigadiers Généraux / Warbringers). [V2 Warcraft Tavern + Blizzard]
- Cibles **grises** : aucun honneur. [1S Warcraft Tavern]
- Honneur équilibré entre BG pour que la Vallée d'Alterac ne soit pas le seul choix rentable (Blizzard). [V2]
- Semaines « holiday » : gains accrus dans le BG mis en avant (honneur et RP). [1S Blizzard]
- **Plafond d'honneur** : 25 000 (Warcraft Tavern, rankedboost) contre 15 000 (extrait Icy Veins) ; l'article Blizzard ne cite aucun plafond. **[≠]** Retenir 25 000 par défaut, à vérifier en jeu (onglet Monnaies).
- Perk Legacy « For Great Honor » : +10 % d'honneur (voir systemes.md). [V2]
- Honneur visible dans l'onglet Monnaies ; rang et RP dans l'onglet **Joueur contre joueur** du panneau personnage (C). [V2]

## 3. Rank Points et rangs (14, sans dégradation)
- RP : **100 par victoire de BG, 25 par défaite**, identique dans chaque BG. [1S Warcraft Tavern]
- RP aussi par : quêtes JcJ, parcours de saison, BG « de la semaine », événements JcJ du monde (Gurubashi). [V2]
- **Total pour le rang 14 : 24 750 RP** (somme des paliers). Warcraft Tavern parle de « 251 victoires », mais 24 750 / 100 = 248 : chiffre approximatif. [V2 pour 24 750]
- **Plafond hebdomadaire** : le plafond de RP monte chaque semaine (l'addon affiche « Cap increase this week »). Montant non trouvé. L'addon lit la progression comme une faction à paliers (ID 2800). [V2]
- **Alterac Valley et RP** : ConquestCapped (2/12) dit « AV ne donne aucun RP » (honneur, marques, réputation seulement) ; un résumé de recherche parle d'un bug signalé depuis le 13/11 sans réponse. Warcraft Tavern liste les RP « de tous les BG » sans exception. **[≠]**

### Tableau des rangs (Warcraft Tavern, [V2] avec systemes.md)
Palier = RP à gagner pour passer ce rang. Noms FR : non trouvés.
| Rang | Horde | Alliance | Palier RP | Récompense |
|---|---|---|---|---|
| 1 | Scout | Private | 750 | Tabard |
| 2 | Grunt | Corporal | 900 | Bijou JcJ (Insignia) |
| 3 | Sergeant | Sergeant | 1 050 | Cape |
| 4 | Senior Sergeant | Master Sergeant | 1 200 | Collier (Insignia) |
| 5 | First Sergeant | Sergeant Major | 1 350 | Potions de combat |
| 6 | Stone Guard | Knight | 1 500 | Tabard (Stone Guard's Herald / Knight's Colors) |
| 7 | Blood Guard | Knight-Lieutenant | 1 650 | Étendard de bataille |
| 8 | Legionnaire | Knight-Captain | 1 800 | Jeton épique poignets / ceinture |
| 9 | Centurion | Knight-Champion | 1 950 | Jeton épique bottes |
| 10 | Champion | Lieutenant Commander | 2 100 | Jeton épique gants |
| 11 | Lieutenant General | Commander | 2 350 | **Montures** |
| 12 | General | Marshal | 2 500 | Jeton épique jambes / épaules |
| 13 | Warlord | Field Marshal | 2 650 | Jeton épique torse / casque |
| 14 | High Warlord | Grand Marshal | 3 000 | Armes épiques |
- Les noms de rang servent de **titres** (Warcraft Tavern : « Titles : the rank titles »). [1S] Pas d'autre titre JcJ trouvé.
- Legacy JcJ : 12 points (rangs 3, 7, 10, 13, 14 = 5 ; Exalté avec les 4 factions de BG de son camp = 4 ; semaines 4, 7, 10 du parcours = 3). [V2 addon + wiki]

## 4. Récompenses : équipement, montures, objets
### Set « Premier » bleu, niveau 55, sans rang [1S Warcraft Tavern]
| Pièce | Coût |
|---|---|
| Casque | 15 Marks AV + 9 000 honneur |
| Épaules | 10 Marks AB + 6 350 honneur |
| Ceinture | 10 Marks AB + 6 000 honneur |
| Jambes | 15 Marks WSG + 9 000 honneur |
| Bottes | 10 Marks AV + 7 500 honneur |
| Gants | 15 Marks WSG + 7 500 honneur |
| Poignets | 10 Marks WSG + 4 500 honneur |
| Torse | 15 Marks AB + 9 350 honneur |
- Au 60 : pièce bleue + **Emboldened Seal** (rang requis, 1 200 à 2 650 honneur selon le rang) = pièce épique. [V2]
- Chamans : 3 sets (soin, mêlée, distance). [V2]
- Rang 2 : insigne 1 po 50 + 5 250 honneur. Rang 3 : cape 10 Marks AB + 4 500 honneur. Rang 4 : insigne 10 Marks Darkspear + 7 500 honneur. [1S]
- Rang 5 : Combat Healing/Mana Potion, 10 pa chacune. Rang 6 : 4 po. Rang 7 : étendard 5 po. [1S]
- **Rang 11 : montures « Black War »** à 100 po. [1S Warcraft Tavern]
- Rang 14 : armes, tomes, Barricade (bouclier) : 10 à 20 Marks + 10 500 à 22 500 honneur. [1S]
- Marks of Honor : 3 par victoire, 1 par défaite ; pile de 30. Une marque par BG (WSG, AB, AV, Darkspear). [V2]

### Vendeurs
- Alliance : Champion's Hall (Vieille ville), Hurlevent, 76.0 / 66.2. Horde : Hall of Legends, Orgrimmar, 40.6 / 68.5. Neutre : Dalaran (Underbelly), 16.1 / 70.6 (carte des Alterac). [1S Warcraft Tavern]
- Horde à Orgrimmar : Stone Guard Zarg (nourriture), Sergeant Thunderhorn (armes), Brave Stonehide (accessoires), Lady Palanseer (armures), Raider Bork (montures), First Sergeant Hola'mahi (composants). [1S]
- Alliance à Hurlevent : Lt Jackspring (composants), M. Sgt Biggins (accessoires), Capt. Dirgehammer (armures), Sgt Maj Clate (nourriture), Lt Karter (montures), Capt. O'Neal (armes). [1S]

## 5. Parcours de saison « Field of Honor » [V2 principe]
- PNJ : **Wizzik Dustfizz**, Gadgetzan (Tanaris), niveau 60. Parcours hebdomadaire, les semaines passées restent ouvertes pour rattraper. [V2 addon + Warcraft Tavern]
- Semaines 1 à 3 : 300 honneur + 500 RP chacune. Semaines 4, 7, 10 : 1 point Legacy chacune. [V2 addon + wiki]
- Thèmes (Warcraft Tavern) : S1 duels ; S2-3 Warsong ; S4-5 Arathi ; S6-7 Darkspear Islands ; S8 arène de Gurubashi ; S9 Alterac ; S10 Gadgetzan. Récompenses des semaines 4 à 10 : inconnues. [1S]
- Les tâches Legacy restent disponibles aux saisons suivantes. [V2 Blizzard]

## 6. Champs de bataille
Noms FR de l'addon [V2] ; Darkspear : FR non confirmé.
| BG | Niveau | Format | Objectif | Particularités |
|---|---|---|---|---|
| Goulet des Chanteguerres (Warsong Gulch) | 10-60 | 10c10 | 3 captures de drapeau | Capture = **180 honneur** depuis le 10/12 (80 avant). Pas de monture dans les salles de départ (17/11). Plainsrunning ne se cumule plus en préparation, saute au port du drapeau (5/11) |
| Bassin Arathi (Arathi Basin) | 20-60 | 15c15 | Tenir les bases, premier à 2 000 | Honneur passif en tenant des bases. Mort dans la mine : plus de retour aux Rives Claires (16/11) |
| Îles Sombrelances (**Darkspear Islands**, nouveau) | 30-60 | 15c15 | 4 bases + drapeau central à ramener dans une base tenue | Style Œil du cyclone ; requins dans l'eau ; tenir les 4 bases renvoie l'ennemi au départ ; marque propre |
| Vallée d'Alterac (Alterac Valley) | 51-60 (addon) / 50 (Warcraft Tavern) **[≠]** | 40c40 | Tuer le commandant ennemi (version 1.12) | Refonte du 25/11 (section 11) |
- Tranches : 10-19, 20-29, 30-39, 40-49, 50-59, et 60 seul ; en AV, 51+ jusqu'à 60 ensemble. [V2]
- **Files** : maîtres de guerre en capitale (Hurlevent, Forgefer, Darnassus, Orgrimmar, Fossoyeuse, Pitons-du-Tonnerre, Dalaran) ; points de file **en extérieur** : Mor'shan Base Camp (Horde) et Silverwing Grove (Alliance) pour WSG ; Hammerfall (Horde) et Refuge Pointe (Alliance) pour AB. On peut rôder en file sans être renvoyé. [1S Warcraft Tavern]
- **Rulesets** : les BG mélangent Normal, PvP, RP et RP-PvP ; pas Hardcore. [V2 Blizzard]
- Coordonnées des maîtres de guerre : voir Warcraft Tavern /forever/guides/pvp/ (Hurlevent 80.9/38.2 ; Forgefer 69.8/90.7 ; Orgrimmar 78.8/28.8 ; Fossoyeuse 56.9/89.9 ; Dalaran 17.4/68.8). [1S]

### Réputations de BG
| Camp | WSG | AB | Darkspear | AV |
|---|---|---|---|---|
| Alliance | Silverwing Sentinels | League of Arathor | Theramore Expeditionary Force | Stormpike Guard |
| Horde | Warsong Outriders | The Defilers | Darkspear Raiders | Frostwolf Clan |
- PNJ de réputation : WSG Alliance Illyana Moonblaze (Ashenvale 61.6/83.8) ; WSG Horde Kelm Hargunth (Les Tarides 46.7/8.4) ; AB Alliance l'auteur Hawke (Hautes-terres d'Arathi 46.0/45.6) ; AB Horde Rutherford Twing (73.6/29.8) ; Darkspear Alliance Bryanna Embreeze (Tarides 63.5/58.8) ; Darkspear Horde Creeg Bothunk (65.1/34.5) ; AV Alliance Thanthaldis Snowgleam (Alterac 39.6/81.6) ; AV Horde Jekyll Flandring (62.8/59.6). [1S Warcraft Tavern]
- **Darkspear** (addon, 4 versions de chaque objet selon le niveau) : Amical = sceaux ; Honoré = cape, anneaux, collier ; Révéré = armes ; Exalté = gants + tabard de bataille (5 po). [V2]
- **AV** : Exalté = **42 000** de réputation (3 000 Amical, 6 000 Honoré, 12 000 Révéré, 21 000 Exalté). Objectifs : tours, bunkers, cimetières, mines (équipe entière) ; Balinda ~125, Vanndar 350 (chiffres Horde, **avant le nerf du 25/11**) ; quêtes uniques ~1 000 + 850 (chaîne d'insignes). Monture épique d'AV : 800 po dans le BG, ~200 po aux intendants extérieurs. [1S ConquestCapped, prudence] Exalté avec un camp d'AV donne 1 point Legacy. [V2 addon + site]
- Monture de BG à Exalté : Horn of the Frostwolf Howler / Stormpike Battle Charger. [1S]
- Les 4 BG d'un camp à Exalté = 4 points Legacy. [V2]
- **Marks AV** : 3 par victoire, 1 par défaite, 30 max (2/12). [1S]

## 7. JcJ sauvage et royaumes PvP
- **Rulesets** : PvP et RP-PvP = drapeau actif presque partout ; Normal, RP, Hardcore = non marqué, on s'active à la demande. [V2 Warcraft Tavern + systemes.md]
- **PvP** : un compte = une seule faction sur ce ruleset ; équilibrage des factions « à la Season of Discovery » prévu ; pas de transfert entre rulesets. [1S officiel]
- Attaque possible contre tout joueur adverse, quel que soit le niveau ; Hit Chance et dégâts réduits contre une cible de niveau supérieur, mais des kills à +7/+9 niveaux restent possibles. [1S]
- Honneur sauf sur cibles grises. **Pas de RP sur les kills normaux.** [V2]
- **Population** : zones engorgées réduites le 9/11 (plus fortement en PvP). **Monstres d'extérieur +20 % de dégâts** depuis le 1/12 (effet sur le JcJ sauvage : combats plus longs contre PNJ). [V2]
- **Arène de Gurubashi (Strangleronce)** : événement de monde donnant des **RP** et des objets de coffre ; combat entre membres du même camp permis, tout le monde est hostile sauf groupe ; rendre 12 objets contre une récompense (addon). [V2 Warcraft Tavern + addon]
- **Objectifs du monde, tours, type Halaa** : **aucun trouvé** pour Forever. Pas de bannière de zone contrôlée repérée. [D, absence de preuve]
- **Sacs** : joueurs JcJ et non-JcJ ne peuvent pas s'échanger les sacs d'un même sac partagé. [1S Warcraft Tavern]
- **World buffs** : s'appliquent dans les 6 capitales depuis le 9/12 ; tombent à l'entrée d'un raid. Voir systemes.md section 12.

## 8. Arènes, duels et Bloodmaster's Ring
- **Arènes et JcJ classé** : aucune arène, aucun classement dans Forever (un guide : « no arena and no rated PvP » ; un autre : pas de Rated PvP au lancement). [V2 résumés Gfinity/allthings, non relus]
- **Duels** : semaine 1 du parcours Field of Honor = duels (donne honneur + RP). [1S Warcraft Tavern] Le duel reste la seule forme de combat 1c1 organisée.
- **Bloodmaster's Ring (Rives Claires / Riverglades)** : **PvE, pas JcJ**. [V2 wiki + Warcraft Tavern]
  - Nouvelle version du Ring of Blood ; chaîne de quêtes **Horde** (Magic Game World) niveaux 41 à 45 ; départ avec Bolder'ok, combats d'arène contre des ogres puis un élite de niveau 45 (Chub'chob, Bloodmaster de Bolder'ok). [1S Magic Game World via recherche, page 403]
  - « Bloodmaster's Ring (5) » : élite niveau 43 (requis 36), PNJ Jezap Jinglesprocket, objectif tuer **Mog'thar** dans l'arène, 4 450 XP, +150 réputation Bolder'ok Clan ; suit « Bloodmaster's Ring (4) » et mène à « Our Ogre Friend ». [1S warcraft.wiki.gg]
  - Récompense finale (Clugfist) au choix : Bloodmaster's Ring, Bloodsport Band, Ogre Horn Ring. [1S]
  - Variantes futures annoncées : Amphitheater of Anguish. [1S Warcraft Tavern]
  - Voir le contenu neuf : `knowledge\forever\contenu-neuf.md`.

## 9. Sections par classe : JcJ
Résumé de ce que disent les fiches de classe ; les détails (talents, sorts) restent dans `knowledge\classes\*.md`. Classements Timesaver : site de boost, **prudence**, données de leurs propres joueurs.

| Classe | Rang JcJ (Timesaver) | Build JcJ | Rôle en BG | Atouts / pièges |
|---|---|---|---|---|
| Guerrier | Fureur S, Armes C (WT : Armes favori) **[≠]** | Aucun chiffré | Mêlée, drapeau possible | **Retouche 15/12 US, 16/12 EU** : Mortal Strike 150 %, Spearing Strike (démonte, plus fort contre boucliers), Enrage double effet, Iron Will 15 % pour 3 pts. Statut live non confirmé. Improved Shield Bash silence 3 s, Berserker Rage retire Peur et Sap |
| Paladin | Sacré A, Vindicte A (meilleur en duel qu'en BG) | Sacré 31/7/13 (aussi build JcJ selon Timesaver) | Soigneur Sacré ; Vindicte burst | Voix de la vérité (6 s immunité silence), Marteau de la justice, Repentir 6 s, Foi inflexible. **Bouclier divin : -50 % de dégâts infligés** (nerf) [1S bêta]. Drapeau : bon porteur (WT) |
| Prêtre | Disc A, Sacré A, Ombre A (S -> A le 8/12) | Ombre 18/0/33 (Timesaver 5/12) ou 14/3/34 | Milieu de carte, **pas de drapeau** | VE, Silence sur le soigneur au moment du kill, Dispel dans les deux sens, SW:D seulement si ça tue, WotF |
| Mage | Givre A, Arcanes A, Feu C | 20/0/31 (Leprestore, provisoire) | Burst à distance, contrôle | **Frigid Power dissipable** (1/12). WotF utile. Counterspell, Frost Nova |
| Démoniste | Affli A, Démo A (S -> A le 8/12), Destruction B | Affli 35/11/5 (le plus joué) ; Démo 20/31/0 | Dégâts sur la durée, peur | Felhunter contre lanceurs, Voidwalker contre mêlée ; Amplify Curse + Curse of Exhaustion contre la mêlée ; Soul Link contre l'ouverture d'un voleur ; Orc Shatter Curse retire vos malédictions ; tuer le Totem de séisme avant de Fear |
| Druide | Féral S, Resto A, Équilibre A (C avant le 8/12) | Féral 9/32/10 ; Équilibre 33/0/18 ; Resto 21/0/30 | **Porteur de drapeau** (WT), soin, burst | Formes cassent ralentissements/Polymorph, Feral Charge interrompt, Bash 4 s, Overgrowth, Barkskin en forme. Pas de silence |
| Chasseur | Non classé | BM 31/16/4 (Wowhead) | Distance | **Nerfé le 4/12** contre le burst. Hawk sans portée minimale, tir explosif 50 m+ (MM, Hawk Eye), Intimidation (étourdit 3 s), pas d'interruption propre |
| Voleur | Non classé | ≈16/14/21 avec Cold Blood + Preparation (Wowhead 24/11) | Furtivité forte en AB (embuscades) ; bon porteur | **Death Mark dissipable** (malédiction) ; Quick Getaway (Finesse) ; **ne peut pas rester invisible en portant le drapeau** |
| Chaman | Élémentaire A (ConquestCapped, vendeur) | Warcraft Tavern 0/10/41 (bêta, Restauration) | Soutien, totems | Aucun contrôle dur ; Earthbind, Frost Shock ; Purge. Orc conseillé (Hardiness, Shatter Curse) |

> ⚠ Hotfix du 15/12 : la retouche du guerrier est confirmée en ligne (Mortal Strike 150 % des dégâts de l'arme ; Spearing Strike génère 15 rage, recharge 15 s, plus fort contre les absorptions Physiques ; Enrage 30 % de 2-10 % après un coup subi et 100 % de 5-25 % après un critique subi ; Iron Will 3 points, 5/10/15 %). Mêmes jours : Paladin, Prêtre et Chaman soigneurs renforcés (voir `knowledge\hotfixes.md`).
> ⚠ Hotfix du 16/12 : Enrage (Fureur) corrigé : le bonus après un coup critique subi n'était pas le bon.
- **Matchups** : trop peu de données chiffrées trouvées, aucune table de matchups. Repères tirés des fiches : mage Givre vs prêtre (dissiper Frost Nova) ; démo/affli vs voleur (Soul Link) ; orc vs démoniste (Shatter Curse) ; mort-vivant vs peur/charme/sommeil. [1S chacun]
- **Drapeau en WSG** (Warcraft Tavern) : druides, paladins, voleurs ; races à mobilité (Windshaper Skyborne, Tauren). Les classes furtives perdent l'invisibilité en portant le drapeau. [1S]
- Races JcJ souvent citées : Mort-vivant (WotF), Humain (Will to Survive, retire les étourdissements), Orc, Tauren. [V2 fiches de classe]

## 10. Consommables et ingénierie en JcJ
- **Potions de rang** : Combat Healing / Mana Potion (rang 5, 10 pa). [1S]
- **Soins des consommables +25 %** (hotfix 1/12) pour contrer le burst : potions de soin, Healthstones, bandages concernés [D, détail non lu]. [V2 Blizzard via systemes.md]
- **Endurance** : 15 PV par point depuis le 1/12 ; bijou JcJ (rang 2) pour sortir des contrôles. [V2]
- **Ingénierie** : jugée forte au 60 pour le JcJ (explosifs, Sapper en forme druide selon Method) dans les fiches paladin, mage, druide. [1S chacune] Pas de liste d'objets d'ingénierie JcJ Forever lue : **non vérifié**. [Classic : Goblin Sappers, grenades, Mithril Mines]
- **Flasques, élixirs, nourriture de bien-être** : coût d'un set ~40 à 44 po (Timesaver 15/12, prudence). [1S]
- **Alchimie** : potions utilisables en forme (druide) ; potions d'immunité [Classic, non confirmé].

## 11. Hotfixes JcJ jusqu'au 15/12/2026
| Date | Changement |
|---|---|
| 5/11 | Plainsrunning (Tauren/Éolide) ne se cumule plus en préparation, saute au port du drapeau |
| 9/11 | Mur invisible retiré sur le toit de la base Alliance de WSG ; zones engorgées réduites |
| 16/11 | Mort dans la mine d'AB : plus de retour aux Rives Claires |
| 17/11 | Pas de monture dans les salles de départ de WSG ; quêtes de la bataille d'Alterac au niveau 58 |
| 25/11 | **Refonte d'Alterac** : honneur et réputation du kill du Général nettement réduits, réputation des objectifs (tours, cimetières, mines) augmentée, bonus de partie longue dès 20 min (60 avant), Généraux, Warmasters et Lieutenants renforcés (PV et dégâts), objets de quête envoyés par courrier ; Weaponmaster se réapplique après une mort en BG |
| 26/11 | Suite des réglages d'AV (réputation des Lieutenants relevée) [1S recherche] |
| 1/12 | Endurance 15 PV/point, soins des consommables +25 %, Frigid Power dissipable, monstres d'extérieur +20 % |
| 2/12 | AV : 3 Marks par victoire, 1 par défaite (source ConquestCapped) |
| 4/12 | Nerf chasseur |
| 7/12 | Retouches de classes (voleur : plafond Death Mark +50 %, Righteous Fury +80 % menace) |
| 10/12 | **Capture de drapeau WSG = 180 honneur** |
| 12/12 | Annonce : guerriers renforcés en JcJ, appliqué le 15/12 US / 16/12 EU |
| 14/12 | Rien de JcJ trouvé |
- Pas de hotfix JcJ du 9 au 14/12 dans les titres vus du forum Blizzard. [1S]

## 12. Contradictions et points non vérifiés
- **Plafond d'honneur** : 25 000 (Warcraft Tavern) contre 15 000 (Icy Veins) ; Blizzard n'en cite pas. **[≠]**
- **AV et RP** : « aucun RP » (ConquestCapped) contre « RP de tous les BG » (Warcraft Tavern). **[≠]**
- **Niveau d'AV** : 51 (addon) ou 50 (Warcraft Tavern). **[≠]**
- **Rang 2** : « bijou JcJ » (Blizzard) = « Insignia » (Warcraft Tavern). Même chose [D].
- **Rang 14** : « armes épiques » (Blizzard) ; Warcraft Tavern ajoute tomes et Barricade. Cohérent.
- **Systemes.md** : n'avait pas le plafond hebdomadaire croissant (confirmé par Blizzard et l'addon), ni les coûts du set Premier, ni les noms de rang. Aucune contradiction sur le reste. systemes.md écrit « tabard » pour les rangs 1 et 6 : confirmé.
- Non trouvés : montant du plafond hebdomadaire de RP, honneur par kill, noms FR des rangs et des PNJ, récompenses des semaines 4 à 10 du parcours, détail des 3 sets de chaman, matchups chiffrés, objets d'ingénierie JcJ, page officielle Bloodmaster's Ring (le guide Magic Game World est en 403).
- Le résumé de recherche indiquait « Bloodmaster's Ring = quête **Horde** » : à confirmer côté Alliance (les Rives Claires ont aussi du contenu Alliance dans contenu-neuf.md).

## 13. URL consultées
- https://worldofwarcraft.blizzard.com/en-us/news/24303316/how-pvp-progression-in-world-of-warcraft-forever-works : 7/10/2026
- https://www.warcrafttavern.com/forever/guides/pvp/ : vu 15/12/2026 (hotfixes du 14/12 cités)
- https://www.warcrafttavern.com/forever/guides/pvp-ranks-honor/ : vu 15/12/2026
- https://www.warcrafttavern.com/forever/guides/pvp-vendors/ : vu 15/12/2026
- https://www.warcrafttavern.com/forever/news/new-wow-forever-video-honor-rewards-battlegrounds/
- https://www.warcrafttavern.com/forever/news/ring-of-blood-in-wow-forever-shown-in-new-official-video/
- https://warcraft.wiki.gg/wiki/Bloodmaster's_Ring_(5)
- https://conquestcapped.com/guides/wow-forever/alterac-valley-reputation/ : 2/12/2026 (vendeur)
- Résultats de recherche seulement (non relus) : icy-veins.com/wow-forever/pvp-rank-system, games.gg (guide PvP, AV reputation), allthings.how, gfinityesports.com, massivelyop.com (20/11 et 27/11), gameleap.com (AV), forum Blizzard hotfixes 25/11 et 9/12, magicgameworld.com/?p=149921 (403)
- Fiches locales : `knowledge\forever\systemes.md`, `knowledge\classes\*.md`
- Addon : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\PvP.lua` et `PvPRewards.lua`
