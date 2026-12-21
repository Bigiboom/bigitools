# Donjons de haut niveau (45-60) : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : dans Forever, les donjons rapportent peu d'XP en monstres (60 % de Classic Era) mais beaucoup en **quêtes de donjon** : toujours prendre les quêtes avant d'entrer. **5 entrées par heure et par donjon** (texte officiel). Règle anti-boost : aucune XP si un membre a plus de 12 niveaux de plus que le monstre. Trois donjons de la tranche sont **nouveaux** (Prison d'Alcaz 48-53 officiel, Repaire des Noiregueules 55-60, Terrasse du Façonneur 58-60) ; la cité Submergée (35-40) est résumée hors tranche. Leurs mécaniques viennent des guides Forever (Method, Warcraft Tavern), pas de Classic. UBRS = instance de **10 joueurs**. Le Repaire des Noiregueules n'est plus un farm d'or (hotfix 16/11, sanctions 17/11). Les stratégies de boss des donjons Classic sont marquées [Classic] tant qu'aucune source Forever ne les confirme. Le joueur est Horde : donne d'abord la version Horde des quêtes.

---

## 0. En-tête : date, légende, sources

- **Date** : 15 décembre 2026. Client 1.60.1.
- **Légende** : [V2] vérifié par 2 sources ou plus · [1S] une seule source · [≠] sources en désaccord · [D] déduit · [Classic] info de Classic non confirmée pour Forever.
- **Sources locales lues (installées chez le joueur, 13-15/12/2026)** :
  - ForeverGuides (base forever-guides.com) : `Data\Instances.lua` (boss, niveaux, entrées), `Data\Access.lua` (clés), `ForeverGuides_InstanceData\InstanceQuests_*.lua` et `InstanceLoot_*.lua` (quêtes avec PNJ, coordonnées, XP, réputation ; butin avec taux mesurés ; données du 08/12). Les objets marqués « provisoires » dans cette base sont signalés « non confirmé ».
  - ForeverDungeonJournal 3.0.10 (Exehn, 15/12) : `Data\Dungeons.lua`, `DungeonEntrances.lua`, `Localization\Content_NewDungeons.lua` (noms FR des nouveaux donjons). Données « vérifiées en jeu et contre Icy Veins, warcraft.wiki.gg, QuestieDB Forever, Polestar ».
  - Polestar_frFR `Names.lua` : noms FR des quêtes, PNJ et objets tirés des tables du client 1.60.1 (sert pour les noms FR).
  - DBM-Party-Forever `localization.fr.lua` : noms FR des boss des nouveaux donjons.
  - RestedXP Forever `RestedXP-Skyborne.lua` (guides « Dungeon Quests » A et H, 50-60) et `Classic-Attunements.lua` (clé UBRS, clé Scholomance, clé BRD).
  - Fiches sœurs déjà vérifiées : `farm-or.md`, `farm-aoe.md`, `leveling-zones.md` (règles d'instance, hotfixes de farm).
- **Règle d'étiquetage des données d'addon** : une info présente dans ForeverGuides **et** ForeverDungeonJournal (deux bases indépendantes) = [V2] ; une seule = [1S].
- **Coordonnées** : format carte de zone (x, y), tirées des addons ; les guides RestedXP utilisent des coordonnées monde non converties ici.
- **Hotfixes pris en compte** : fil officiel Blizzard « WoW: Forever Hotfixes » lu du 6/11 au 14/12/2026 (forum us.forums.blizzard.com, version brute, et page news 24315281), post Kaivax du 14/11 (règle des 12 niveaux), post du 17/11 (abus du Repaire des Noiregueules), tableau des niveaux de Kaivax (15/09).
- **Sources web lues** (nov.-déc. 2026) : Warcraft Tavern (guides donjons et news de hotfix), Method (guides des nouveaux donjons 19/11-30/11, Sceau d'ascension 30/11, sets de donjon 7/12, XP de donjon 14/11), warcraft.wiki.gg, wow.gg/fr (MAJ 17-26/11), gamewave.fr (12-28/11), kami-labs.fr (données du client 1.60.1 build 71037, collecte du 23/11, via wowforevertalents.com), games.gg, guided.news, outof.games, allthings.how. Détail en fin de fiche.
- **Inaccessibles** : icy-veins.com/wow-forever (403), mobalytics.gg (403), metaforge.app (403), wowhead.com/forever/fr (pages objet en boucle de redirection, catégories introuvables), pcgamer (vide), kami-labs Prison d'Alcaz / Temple englouti / BRD (404). **Non consultés** (quota de recherche épuisé) : Reddit, YouTube, Judgehype, Millenium, forever-guides.com.
- **Vendeurs d'or ou de boost repérés** (jamais utilisés seuls pour un fait) : conquestcapped, lfcarry, expcarry, epiccarry, gladiatorboost, skycoach, blazingboost, gameboost, leprestore, noping, timesaver, overgear, boostroom, frostyboost, ssegold ; prudence : rankedboost, magicgameworld, gamertagmythras, gamingcy.

---

## 1. Règles Forever communes à tous les donjons (pièges)

| Règle | Détail | Étiquette |
|---|---|---|
| Limite d'instances | Hotfix officiel 20/11 : « reset and enter **each dungeon** a maximum of 5 times per hour (was 10) » : la limite est **par donjon** [V2 officiel + outof.games + guided.news]. Les fiches farm parlent de « 5 par heure et par compte » [≠ : le texte officiel dit par donjon]. Hache-tripes Est et Nord partagent un compteur [1S]. Seul un chef de groupe **hors** de l'instance peut la réinitialiser [1S]. | [V2]/[≠] |
| Recherche de groupe | L'outil ne fait **pas** de matchmaking automatique et **ne téléporte pas** ; groupes formés seulement entre royaumes de même type (Normal/PvP). 20/11 : bug qui affichait trop peu de groupes corrigé. | [1S Tavern + games.gg ; correctif officiel] |
| Pierres de rencontre | **N'invoquent pas**. Seul le Rituel d'invocation du démoniste fonctionne (démoniste + 2 membres sur place). | [1S Tavern] |
| Butin | Tables refondues avec objets aux stats uniques ; apparence débloquée pour chaque joueur éligible ; monnaie **Tarnished Undermine Real** en donjon ; défis Legacy « Novice / Experienced / Master Spelunker » (1 point Legacy). « Un bleu garanti par boss » : **non vérifié**. | [1S Tavern] |
| Buffs mondiaux | Depuis le 9/12, Warchief's Blessing, Might of Stormwind et Rallying Cry s'appliquent dans toutes les capitales. | [V2] |
| XP des monstres | 60 % des valeurs de Classic Era (depuis le 8-9/11 ; 40 % avant). Monstres gris : 0 XP (13/11). | [V2] |
| XP des quêtes de donjon | Nettement supérieure à une quête normale (bonus réduit de moitié en bêta, reste supérieur). Refaire un donjon sans quêtes rapporte peu. | [V2]/[1S] |
| Anti-boost | Aucune XP pour le groupe si un membre a **plus de 12 niveaux** de plus que le monstre (depuis le 15/11). | [V2] |
| Dégâts des monstres | 1/12 : monstres extérieurs +20 % ; **donjons 50+ : +10 %**. Endurance = 15 PV/point ; nourriture, potions, bandages +25 %. | [V2] |
| Butin lié des boss | Depuis le 7/12 : les objets liés quand ramassés des boss (dont le coffre du tribut de Hache-tripes) sont réservés aux joueurs **présents au kill** : fini la vente d'instances nettoyées. | [V2] |
| Pas de modes | Pas d'héroïque ni de mythique. | [1S] |
| Waylaid Crates / Craftsman's Writs | 9/11 : bug corrigé, ils tombent bien en donjon. 8/12 : les Writs deviennent des quêtes **uniques** (plus journalières), plus de réputation et d'or (Artisan jusqu'à 6 po ; Expert niv. 20, Artisan niv. 35), un peu plus fréquents ; nouvelles quêtes « You're Hired! » et « Special Deliveries ». | [V2 officiel] |
| XP de quête (détail) | Bêta 1/10 : bonus des quêtes de donjon divisé par 2 mais encore plus du double de Classic ; 8/10 : XP monstres +20 % ; 9/11 : +50 %. La règle des 12 niveaux ne touche que l'XP des monstres selon guided.news (le post officiel ne parle pas des quêtes) ; 12 niveaux pile donnent encore de l'XP. | [V2 Method + officiel ; 1S guided.news] |
| Composants de donjon 60 | Patch caché du 7/12 : Golem Heart, Maker's Spark (Terrasse du Façonneur), Essence of Anarchy, Bottled Screams, Undeath Engine, Lich's Index Finger passent de ~2,50 po à ~50 pa chez le marchand. | [1S] |
| Quête hebdo Pix Xizzix | Baie-du-Butin (28.4, 75.8), niveau 60 : « In Demand » (d'abord Hache-tripes : « Ancient Elven Curiosities », quête 96076 ; puis « Blackrock Legal Records » : Drakkisath, Wyrmthalak, Thaurissan). Récompense : Undermine Satchel. | [V2]/[≠] |

---

## 2. Tableau récapitulatif des donjons 45-60

Niveaux = outil de recherche de groupe du jeu (ForeverGuides + leveling-zones.md) [V2]. « Niv. min » = niveau minimum indiqué par ForeverGuides [1S].

| Donjon FR | EN | Niveaux | Niv. min | Joueurs | Entrée (zone, x, y) | Clé / accès | Nouveau ? |
|---|---|---|---|---|---|---|---|
| Prison d'Alcaz | Alcaz Prison | **48-53 officiel** / 48-55 [≠] | 48 | 5 | Marécage d'Âprefange, île d'Alcaz (75.3, 14.1), à la nage | aucune à l'entrée ; Porte-clés de surveillant à l'intérieur | **Oui** |
| Temple d'Atal'Hakkar (Temple englouti) | Sunken Temple | 50-60 (Tavern) / 50-55 (Method) ; outil de groupe 45 [≠] | 45 | 5 | Marais des Chagrins (69.9, 53.6), sous l'eau du bassin des Larmes | aucune | Non |
| Profondeurs de Rochenoire | Blackrock Depths (BRD) | 52-60 | 48 | 5 | Mont Rochenoire : Gorge des Vents brûlants (34.8, 85.3) ou Steppes ardentes (29.4, 38.3) | Clé ombreforge, Clé de la prison (optionnelles) | Non |
| Hache-Tripes Est | Dire Maul East | 54-60 (Method : 58-60) | 54 | 5 | Féralas (64.8, 30.2) ; ruines d'Eldre'Thalas (59.0, 45.0) | aucune | Non |
| Hache-Tripes Ouest | Dire Maul West | 56-60 | 54 | 5 | Féralas (60.3, 30.2) | Clé en croissant | Non |
| Hache-Tripes Nord | Dire Maul North | 56-60 | 54 | 5 | Féralas (62.5, 24.9) | Clé en croissant | Non |
| Pic Rochenoire inférieur | Lower Blackrock Spire (LBRS) | 55-60 | 53 (accès 48) | 5 ? (kami-labs : tout le Pic est une instance de **10**) [≠] | Mont Rochenoire, rebord supérieur | aucune | Non |
| Repaire des Noiregueules | Blackmaw Hold | 55-60 [V2 officiel] | 55 | 5 | Azshara nord-ouest (38.6, 33.2), tunnel furbolg | aucune ; Grumegueules neutre pour certaines quêtes | **Oui** |
| Stratholme | Stratholme | 58-60 | 55 | 5 (une seule instance, 2 entrées) | Maleterres de l'Est : grande porte (26.5-27.7, 10.4) ; entrée de service (41.5-41.6, 17.1-17.7) | Clé de la ville (optionnelle) | Non |
| Scholomance | Scholomance | 58-60 | 57 | 5 | Maleterres de l'Ouest, Caer Darrow (69.7, 73.2) | Clé squelette (porte) | Non |
| Terrasse du Façonneur | Shaper's Terrace | 58-60 [V2 officiel] | 60 dans l'outil de groupe, **pas de verrou prouvé** | 5 | Cratère d'Un'Goro (48.1, 6.1), colline au-dessus du refuge des Marshal | aucune ; cristaux d'Un'Goro pour invoquer 5 boss (§15) | **Oui** |
| Pic Rochenoire supérieur | Upper Blackrock Spire (UBRS) | 59-60 | 53 | **10** [V2 : ForeverGuides, kami-labs, Tavern, Method] | Mont Rochenoire, via LBRS | Sceau d'ascension | Non |
| La cité Submergée | The Drowned City | **35-40 officiel** / 35-42 [≠] | 35 | 5 | Large de Strangleronce, ouest de Grom'gol (21.3, 27.8), **sous l'eau** | aucune | **Oui** (hors tranche, §14) |

- Noms FR des nouveaux donjons : « Prison d'Alcaz », « Repaire des Noiregueules », « La terrasse du Façonneur », « La cité Submergée » (ForeverDungeonJournal, frFR) [1S] ; mêmes noms dans leveling-zones.md (Blizzard FR) [V2].
- **Pas d'objet « Médaillon de Sceau de Rochenoire »** : la clé de l'UBRS est le **Sceau d'ascension** (Seal of Ascension, objet 12344). La « clé de Hache-tripes » est la **Clé en croissant** (Crescent Key, 18249). Clé de Stratholme = **Clé de la ville** (Key to the City, 12382). Clé de Scholomance = **Clé squelette** (Skeleton Key, 13704). Clé de BRD = **Clé ombreforge** (Shadowforge Key, 11000) [V2 noms FR : Polestar frFR + RXP].
- Autres donjons à cheval sur la tranche, non détaillés ici : Zul'Farrak (44-54), Maraudon (46-55), Uldaman (41-51), Bastion Krol'dok (**40-45 officiel**, 40-47 Tavern) [V2].
- **Pas d'autre nouveau donjon 45-60 en jeu** : Blizzard liste 9 nouveaux donjons, dont seulement Alcaz, Noiregueules et Terrasse dans la tranche [V2 officiel]. Repérés dans les fichiers du client mais **non confirmés** : Manoir Mantebrume (Manor Mistmantle, Bois de la Pénombre) et Taverne de la Demi-Pinte (Half-Pint Tavern, 2 boss) [1S kami-labs bêta + Tavern].
- **Niveaux officiels des nouveaux donjons** (Kaivax 15/09 + article Blizzard) : Cité submergée 35-40, Krol'dok 40-45, Alcaz 48-53, Noiregueules 55-60, Terrasse 58-60. Les sites fans et les addons donnent des plafonds plus hauts [≠].

---

## 3. Prison d'Alcaz (Alcaz Prison) : 48-53/55, NOUVEAU

### Fiche
- Niveaux : **48-53 officiel** (Kaivax, forum Blizzard 15/09 ; article Blizzard « Explore the New Dungeons ») ; 48-55 chez Warcraft Tavern, Icy Veins et les addons [≠]. Boss final niveau 51 selon le wiki. 5 joueurs [V2].
- Entrée : **île d'Alcaz, nord-est du Marécage d'Âprefange (75.3, 14.1)** ; Tavern/wiki/wow.gg disent (75, 15), gamewave (74, 14) [V2]. Depuis le quai, monter vers la prison au nord de l'île ; le portail est dans la cave du bâtiment [1S FDJ].
  - Horde : depuis Brackenwall ou Cabestan, puis **à la nage**. Alliance : bateau Menethil → Theramore, puis à la nage [1S guides Tavern/Method].
- Histoire : prison réputée détenir des prisonniers de haut rang, dont le roi Varian Wrynn ; Confrérie défias et nagas s'y font la guerre [1S FDJ].
- **Clé interne** : **Overseer's Keyring / Porte-clés de surveillant**, sur Wrex : ouvre la partie droite fermée [V2 guides].
- Durée : 25-35 min [1S Method].
- Hotfixes officiels : **9/11** « tuer Zarla Ober donne enfin du butin » (bug de lancement) ; **9/12** « The Man in the Iron Chains » se rend à Mason Connery **à l'entrée** de la prison [V2 officiel + leveling-zones.md].

### Boss (5 combats) [V2 guides + addons]
Attention : les addons listent 6 boss ; **Zarla Ober et Blazeroar sont un seul combat** en 2 phases [V2]. Ordre Method : Ca'zass → Wrex → l'Interrogateur → Katerina → Zarla (l'ordre varie selon les sources).

| # | Boss EN | FR | Mécaniques (Method, Tavern) | Butin |
|---|---|---|---|---|
| 1 | Tidemistress Ca'zass (+ 2 Strashaz Enchantresses) | Maîtresse des marées Ca'zass | Salve d'éclairs de givre **à interrompre**, Métamorphose, Nova de givre, Blizzard | Cloak of the Tidemistress (toucher), Seascale Bracers, Tidesong Wand (51 DPS) ; Ca'zass's Head (quête) |
| 2 | Overseer Wrex | Surveillant Wrex | **Patrouille dans 3 salles** et ramène tout ce qui vit : nettoyer avant de le tirer. Frappe mortelle | Grips of Control (plaques, 12 End, 12 Int, 5 mana/5 s), Wrex's Pinky Ring, Alcaz Willcrusher ; **Porte-clés de surveillant** |
| 3 | The Questioner | L'Interrogateur | Pourfendre, Drain de vie (interrompre/dissiper). **Piège : ne pas le tuer avant d'avoir accepté « The Man in the Iron Chains »** | **Girdle of Extracted Answers** (renvoi de dégâts, paladin prot), **Fingerbreaker Stamp** (bijou tank), Defias Enforcer's Shoulderpads ; Ornate Shackle Key |
| 4 | Katerina the Cleaner (+ 2 Chaplains soigneurs, à tuer d'abord) | Katerina la Nettoyeuse | Poison mortel à dissiper ; Garrot grave = DoT tant que la cible n'est pas soignée au-dessus de 90 % [1S] | **Cutthroat Chestguard** (mailles, 20 End, 1 % toucher, 32 PA), Katerina's Shanker, Sentimental Locket |
| 5 | **Zarla Ober** → forme dragon **Blazeroar** | Zarla Ober / Rugiflamme | Phase humaine jusqu'à 30 % : Boule de feu non interruptible, Choc de flammes ; **utiliser les piliers** (ligne de vue). Phase dragon : Searing Scales (dégâts de groupe continus), souffle frontal, Thrash, **peur 4 s** (Totem de séisme) | Zarla's Snack Pouch (bijou lanceur), Beastbond Robe, Defias Enforcer's Legguards ; **Journal de Zarla** (quête) |

- Taux ForeverGuides : 27-42 % par objet de boss (entrées non confirmées) [1S].
- Monstres : set **Defias Enforcer's** (cuir), Chaplain's Mitre, Compound Gloves, Spaulders of Containment, Iron-Wrought Cuffs, Mark of Captivity, Enchantresses' Spire, Escape Plan [V2 FG + FDJ].

### Quêtes Horde [V2 Tavern + Method + wiki + FG]
1. **The Missing Kor'kron** (95283) : **Eitrigg, Orgrimmar** → **The Elite of the Elite** (95284) → **Right Place, Wrong Time** (95285) : Sergeant Ulka, **île d'Alcaz (70.3, 19.0)**. (ForeverGuides donne Nazeer Bloodpike comme donneur de 95284 [≠].)
2. Chez Ulka (niveau 53, req. 48) : **A Little Payback** (96332, 9 700 XP, Orgrimmar +75 ; Marshdweller's Pants, Naga Scale Spaulders ou gantelets de faction), **Blood Red Bandanas / Foulards rouge sang** (96334, rendu à Eitrigg ; Bloodsplattered Bandana ou Makeshift Belt), **No Orc Left Behind / Tous les Orcs présents à l'appel** (95309, 12 100 XP).
3. Dans le donjon, Commandant Folkar : **The Honor of the Kor'kron / L'honneur des Kor'krons** (95454) → **Bad News for Folkar** (96369) → **Thrall Needs to Know** (95483, Thrall 30.9, 37.4) : Courier's Clasp, Dustwallow Dirk ou Fatebound Buckler ; Orgrimmar +100.
- XP totale Horde ≈ 62 800 [1S Method, tableau jugé incohérent].

### Quêtes Alliance [V2]
- **Our Man in Theramore** (95194, Mathias Shaw, Hurlevent 78.4, 70.8) → **Watch Yer Back** (95196) → **The Return of the King?** (95198), Sully McCleary, Theramore.
- **The Secret Prison / La prison secrète** (95262) → Somber News (95263) ; **A Bit of Wet Work / Une tâche un peu salissante** (96381, 11 550 XP). Fin : **Shaw Needs to Know** (Courier's Clasp, Dustwallow Dirk ou Fatebound Buckler).
- **The Dragon's Journal / Le journal du dragon** (96772, req. 46) : Archimage Lan'dalock, entrée du Fort pourpre, Dalaran (Alterac 15.4, 73.9) ; Journal de Zarla ; 14 400 XP, 80 pa, Kirin Tor +300, Hurlevent +150.
- XP totale Alliance ≈ 57 600 [1S Method].

### Chaîne « secrète » deux factions [V2 Tavern + FG ; jouet V2 Tavern + gamewave]
- **The Man in the Iron Chains / L'homme aux chaînes de fer** (96335, niveau requis 53) : Mason Connery, dans le donjon (et à l'entrée depuis le 9/12). Demande le **Porte-clés de surveillant** (Wrex) et l'**Ornate Shackle Key** (l'Interrogateur). Récompense : Document Box.
- **More Valuable Than Gold** (96337) : coffre à l'auberge de **Ruisselune, Marche de l'Ouest (43.4, 67.9)**.
- **State Secrets** : Nazgrel, Orgrimmar (32.4, 36.0) (H, 96376) / Renzik « The Shiv », Hurlevent (A, 96377) : Document Box contre un **Fractured Insignia** (un par personnage). **6 Fractured Insignias = jouet Alcaz Operative Insignia** (transformation en agent défias).
- Réputation : rien de plus trouvé.

---

## 4. Temple d'Atal'Hakkar / Temple englouti (Sunken Temple) : 50-60

### Fiche
- Niveaux 50-60 ; niveau min 45 ; 5 joueurs [V2].
- Entrée : Marais des Chagrins **(69.9, 53.6)**, au fond du bassin des Larmes (nager, entrée sous l'eau) [V2 FG + FDJ ; position Classic].
- Aucune clé.
- Farm d'or : draconiens du temple, 60-80 po/h (mage AoE), « pull de rebord douteux » [V2 farm-aoe.md].

### Changements Forever
- La liste des addons (Atal'alarion, Avatar, Ombre d'Eranikus, Hazzas, Morphaz, Tisserand, Fauche-rêve, Jammal'an ; nouveaux identifiants de rencontre 3582-3589) est **l'ordre du journal de donjon, pas l'ordre du run** : allthings.how donne exactement cette liste avec la mention « not in run order » [V2].
- Ordre réel = celui de Classic (plusieurs guides concordent ; FDJ aussi) : voir tableau [V2].
- Hotfixes officiels : **16/11** les statues d'Atal'alarion ne se bloquent plus si on les active dans le mauvais ordre ; **25/11** l'Avatar d'Hakkar apparaît de nouveau correctement [V2 officiel].
- Possible changement non vérifié (peut-être repris de Season of Discovery) : PV partagés entre Tisserand et Fauche-rêve, Morphaz et Hazzas engagés ensemble [1S résumé de guide].
- Le guide Warcraft Tavern est « basé sur Classic (instance non accessible en bêta) » : stratégies = [Classic].

### Boss dans l'ordre (déroulé ForeverDungeonJournal / Classic)
| # | Boss EN (FR) | Niv. | Rôle / stratégie | Butin notable (taux FG) |
|---|---|---|---|---|
| 1 | **Atal'alarion** (Atal'alarion) | 50 | Invoqué au cercle de statues du niveau supérieur : allumer les statues dans le bon ordre (quête Secret of the Circle). [Classic] ordre : statues S, N, SO, SE, O, NE. | Darkwater Bracers 38 %, Atal'alarion's Tusk Ring 37 %, Headspike 18 % ; Putrid Vine (quête druide) |
| 2 | **Six gardiens trolls** (balcons) : Gasher (Balafreur), Hukku, Loro, Mijan, Zolo, Zul'Lor | 51-52 | Tous doivent mourir pour faire tomber la barrière de Jammal'an. Lâchent les **Plumes vaudou** des quêtes de classe. Table commune : set Atal'ai (épaules, torse, gants). | Atal'ai Spaulders/Breastplate/Gloves |
| 3 | **Jammal'an le Prophète** + **Ogom le Misérable** | 54 / 53 | Combattus ensemble. Jammal'an : contrôle mental, hex, soins [Classic]. Lâche la Tête de Jammal'an. | Vestments/Kilt/Gloves of the Atal'ai Prophet (~27-30 %) ; Ogom : Fist of the Damned, Blade of the Wretched, Eater of the Dead |
| 4 | **Morphaz** & **Hazzas** (dragons verts) | 52 / 53 | Les deux doivent mourir. Morphaz lâche les objets des quêtes de classe chasseur, voleur, prêtre, mage. | Nightfall Drape, Dawnspire Cord, Smoldering Claw (~8 % chacun) |
| 5 | **Fauche-rêve** (Dreamscythe) & **Tisserand** (Weaver) | 53 / 51 | Après Jammal'an, combattus ensemble. | idem + Bloodfire Talons, Firebreather, Drakefang Butcher, Drakeclaw Band, Drakestone (~8-10 %, non confirmés) |
| 6 | **Ombre d'Eranikus** (Shade of Eranikus) | 55 | Boss final, dans son repaire en bas. Lâche l'**Essence d'Eranikus** (lance la quête 3373). | Dragon's Eye 32 %, Horns of Eranikus 31 %, Crest of Supremacy 29 %, Rod of Corrosion 26 %, Dire Nail 16 %, **Tooth of Eranikus** 14 %, Dragon's Call (épique) 0,2 % |
| opt. | **Avatar d'Hakkar** | 55 | Invoqué à l'autel central avec l'**Œuf d'Hakkar rempli** (quête The God Hakkar) : remplir l'œuf sur les Gardiens du sang hakkari. | Might of Hakkar 14 %, Spire of Hakkar 14 %, Windscale Sarong, Featherskin Cape, Warrior's Embrace, Bloodshot Greaves (~26-30 %), Embrace of the Wind Serpent (épique) — taux non confirmés |

- Butin des monstres : Soulcatcher Halo, Mindseye Circle, Stinging Bow, Winter's Bite, Stealthblade, Ragehammer, Deathblow, Bludgeon of the Grinning Dog, etc. (non confirmés) [1S FG].
- Recette : Blueprint: Fishing Hut (Jammal'an) [1S FG] (plan de campement Forever [D]).

### Quêtes (ordre conseillé : prendre tout avant d'entrer)
Toutes ont des prérequis [V2 RXP + FG].

**Horde**
| Quête EN / FR | ID | Niv. (req.) | Donneur et lieu | Chaîne avant | Récompense |
|---|---|---|---|---|---|
| The Temple of Atal'Hakkar / Le temple d'Atal'Hakkar | 1445 | 50 (38) | Fel'Zerul, Pierrêche, Marais des Chagrins (48.0, 55.0) | **Pool of Tears** (1424, 10 artefacts atal'ai au bassin) → **The Atal'ai Exile** (1429) → l'Exilé atal'ai, Hinterlands (33.6, 75.2) → **Return to Fel'Zerul** (1444) | 20 **Fétiches d'Hakkar** (trolls, même ceux du temple extérieur). 10 600 XP, Guardian Talisman |
| The Sunken Temple / Le Temple englouti | 3380 | 51 | Sorcier-docteur Uzer'i, camp Mojache, Féralas (74.4, 43.5) | — | → Marvon Rivetseeker, Tanaris (52.7, 45.9) ; 6 550 XP |
| Zapper Fuel / Carburant de baguette | 4146 | 52 (47) | Liv Rizzlefix, Cabestan (62.4, 38.6) | **Larion and Muigin** (4145, Larion, Un'Goro 45.4, 8.6 : tuer 5 de chaque Pétale-de-sang) → **Marvon's Workshop** (4147) | 5 Brumes atal'ai (vers, rôdeurs, limons du temple) → Larion, Un'Goro (45.5, 8.7) ; 9 200 XP |

**Alliance**
| Quête | ID | Donneur | Chaîne avant | Récompense |
|---|---|---|---|---|
| Into The Temple of Atal'Hakkar / Dans le temple d'Atal'Hakkar | 1475 | Brohann Caskbelly, Hurlevent (66.8, 43.4) | In Search of The Temple (1448) → To The Hinterlands (1449) → Gryphon Master Talonaxe (1450) → Rhapsody Shindigger (1451) → Rhapsody's Kalimdor Kocktail (1452) → Rhapsody's Tale (1469) | 10 Tablettes atal'ai (celles du temple extérieur comptent) ; 13 850 XP, Guardian Talisman |
| The Sunken Temple | 3445 | Angelas Moonbreeze, Féralas (31.8, 45.6) | — | → Marvon Rivetseeker |
| Haze of Evil / Brouillard maléfique | 4143 | Gregan Brewspewer, Féralas (45.0, 25.4) | Muigin and Larion (4141, Muigin Un'Goro 43.0, 9.4) → A Visit to Gregan (4142) | 5 Brumes atal'ai → Muigin ; 75 pa |

**Deux factions**
| Quête EN / FR | ID | Niv. | Donneur | Objectif | Récompense |
|---|---|---|---|---|---|
| The Stone Circle / Le Cercle de pierres | 3444 | 51 (46) | Marvon Rivetseeker, Tanaris (52.6, 45.8) | aller au cercle de pierres du marais (prérequis : 3380 ou 3445) | ouvre 3446 et 3447 |
| Into the Depths / Dans les profondeurs | 3446 | 51 | Marvon | trouver l'Autel d'Hakkar au sous-sol | 9 550 XP |
| Secret of the Circle / Le secret du cercle | 3447 | 51 | Marvon | allumer les statues → Atal'alarion | 11 900 XP, Urne hakkari |
| Jammal'an the Prophet / Jammal'an le Prophète | 1446 | 53 (38) | l'Exilé atal'ai, Hinterlands (33.6, 75.2) | Tête de Jammal'an | 12 750 XP ; Rainstrider Leggings, Helm of Exile ou Leggings of Freedom and Sorrow |
| The God Hakkar / Le dieu Hakkar | 3528 | 53 (40) | Yeh'kinya, Port de Vapeurfreins, Tanaris (67.0, 22.4) | prérequis The Ancient Egg (4787, l'œuf antique, Hinterlands). Remplir l'Œuf d'Hakkar, invoquer l'Avatar | 15 400 XP, 2 po 40 ; Avenguard Helm, Lifeforce Dirk, Gemburst Circlet, Shapeshifter's Helm. Suite : The Lost Tablets of Mosh'aru (5065) → LBRS |
| The Essence of Eranikus / L'Essence d'Eranikus | 3373 | 55 (44) | objet Essence d'Eranikus (Ombre d'Eranikus) | rendre à la Fontaine des essences, dans le temple | **Chained Essence of Eranikus** (bijou, renvoi de dégâts nature) |

**Quêtes de classe (niveau 52, req. 50)** [V2 RXP + FG + FDJ] — récompenses bleues de valeur :
| Classe | Chaîne | Objet à rapporter | Récompense au choix |
|---|---|---|---|
| Chaman (H) | Elemental Mastery (8410, Beram Skychaser, Pitons 22.2, 19.0) → Spirit Totem (8412, Bath'rah, Alterac 80.4, 66.8) → **Da Voodoo** (8413) | 2 ambre, 2 bleues, 2 vertes Plumes vaudou (6 trolls des balcons) | Azurite Fists, Enamored Water Spirit, Wildstaff |
| Guerrier (2 factions) | A Troubled Spirit (8417) → Warrior Kinship (8423, 7 Sangliers infernaux) → War on the Shadowsworn (8424) → **Voodoo Feathers** (8425), Héros déchu de la Horde, Marais des Chagrins (34.2, 66.0) | Plumes vaudou | Fury Visor, Diamond Flask, Razorsteel Shoulders |
| Démoniste | An Imp's Request (8419) ou Hot and Itchy (8420) → The Wrong Stuff (8421) → **Trolls of a Feather** (8422), Impsy, Gangrebois (41.4, 44.8) | Plumes vaudou | Soul Harvester, Abyss Shard, Robes of Servitude |
| Paladin (A) | Chillwind Point (8415) → Dispelling Evil (8414) → Inert Scourgestones (8416) → **Forging the Mightstone** (8418) | Plumes vaudou | Lightforged Blade, Sanctified Orb, Chivalrous Signet, Holy Mightstone |
| Chasseur | The Hunter's Charm (8151) → Courser Antlers (8153) → Wavethrashing (8231) → **The Green Drake** (8232), Ogtinc, Azshara (42.4, 42.6) | Dent de Morphaz | Hunting Spear, Devilsaur Eye, Devilsaur Tooth |
| Mage | Magecraft (8250) → Magic Dust (8251) → The Siren's Coral (8252) → **Destroy Morphaz** (8253), Archimage Xylem, Azshara (29.2, 40.2) | Éclat arcanique (Morphaz) | Glacial Spike, Arcane Crystal Pendant, Fire Ruby |
> ⚠ Hotfix du 17/12 : Archimage Xylem ne propose plus la quête « Craftsman's Writ: Potion of Demonslaying » (elle vient du Writ lui-même). Cette chaîne de quêtes de mage n'est pas touchée.
| Prêtre | Cenarion Aid (8254) → Of Coursers We Know (8255) → The Ichor of Undeath (8256) → **Blood of Morphaz** (8257) | Sang de Morphaz → **Greta Mosshoof, Gangrebois (51.1, 82.2)**, pas Ogtinc | Blessed Prayer Beads, Woestave, Circle of Hope |
| Voleur | A Simple Request (8233) → Sealed Azure Bag (8234) → Encoded Fragments (8235) → **The Azure Key** (8236) | Clé d'azur (Morphaz) → Lord Jorach Ravenholdt (Alterac 86.0, 78.9) | Ebon Mask, Whisperwalk Boots, Duskbat Drape |
| Druide | Torwa Pathfinder (9063) → Bloodpetal Poison (9052) → Toxic Test (9051) → **A Better Ingredient** (9053), Torwa, Un'Goro (71.6, 76.0) | Liane putride (Atal'alarion) | Grizzled Pelt, Forest's Embrace, Moonshadow Stave |

### Conseils de groupe [Classic]
- Plumes vaudou : il en faut 6 par joueur concerné (2 de chaque couleur) ; elles tombent des 6 trolls des balcons.
- Ne pas tuer les dragons avant Jammal'an : la barrière des dragons tombe après lui.
- L'Avatar d'Hakkar exige d'avoir rempli l'œuf : un joueur porte l'œuf, le groupe tue les Gardiens du sang qui apparaissent.

---

## 5. Profondeurs de Rochenoire (Blackrock Depths, BRD) : 52-60

### Fiche
- Niveaux 52-60, niveau min 48 (ForeverGuides : niveau d'accès 42 [≠ interne]) ; 5 joueurs [V2].
- Entrée : Mont Rochenoire, accessible depuis la **Gorge des Vents brûlants (34.8, 85.3)** ou les **Steppes ardentes (29.4, 38.3)**. Descendre la chaîne depuis le rebord du Pic et suivre le chemin bas jusqu'au portail des Profondeurs [V2 FG + FDJ].
- Hotfixes officiels du **9/11** : les portes de la salle du trône se rouvrent après un wipe sur Thaurissan ; le Cœur de la montagne peut être ramassé plus d'une fois. Aucun autre changement trouvé ; kami-labs ne marque pas BRD « modifié » [V2].
- Clés (toutes optionnelles) [V2 FG Access + RXP] :
  - **Clé ombreforge** (Shadowforge Key, 11000) : quête **Dark Iron Legacy / Héritage Sombrefer** (3801 puis 3802). Parler au fantôme de Franclorn Forgewright **en étant mort**, sur la statue à l'entrée du Mont Rochenoire ; tuer Fineous Darkvire pour le marteau Ironfel, le poser sur le monument de Franclorn près de l'Anneau de la Loi. Ouvre des raccourcis dans BRD. 9 450 XP.
  - **Clé de la prison** (Prison Cell Key, 11140) : sur la Grande interrogatrice Gerstahn ; ouvre les cellules (quêtes Gor'shak, Windsor).
  - **Clé de la Chambre des visions / Coffres-reliques** : Relic Coffer Keys (tombent dans BRD) pour les 12 casiers du Coffre noir → Watchman Doomgrip → Coffre secret [1S FDJ].
- Harmonisation Cœur du Magma : **Attunement to the Core** (7848), Lothos Riftwaker, Mont Rochenoire : prendre le Fragment du Cœur près du portail du Cœur du Magma, au fond de BRD [V2 RXP + FDJ]. Le Cœur du Magma n'est pas listé parmi les raids ouverts au 9/12 (Barrow Deeps, Hyjal Summit, Onyxia) [D : utilité actuelle à vérifier].

### Boss dans l'ordre (route classique) [V2 FG + FDJ ; mécaniques Classic]
| Zone | Boss EN (FR) | Niv. | Note | Butin notable (taux FG) |
|---|---|---|---|---|
| Bloc de détention | High Interrogator Gerstahn (Grande interrogatrice Gerstahn) | 52 | Lâche la Clé de la prison | Kentic Amice 28 % |
| Anneau supérieur | Lord Roccor (Seigneur Roccor) | 51 | optionnel | Earthslag Shoulders, Stoneshell Guard, Idol of Ferocity |
| Anneau supérieur | Houndmaster Grebmar (Maître-chien Grebmar) | 52 | avec ses chiens | Fleetfoot Greaves 43 % |
| Anneau de la Loi | 1 champion au hasard parmi Gorosh le Derviche, Grison (Grizzle), Éviscérateur, Ok'thor le Briseur, Anub'shiah, Hedrum le Rampant | 53-56 | Événement d'arène | pièces **Savage Gladiator** ; Gorosh : Savage Gladiator Chain (épique) |
| Anneau de la Loi | Theldren (événement « 0,5 », Bannière de provocation) | 60 | optionnel | Shroud of Arcane Mastery, Lefty's Brass Knuckle, Malgen's Long Bow |
| Sanctuaire de Thaurissan | Pyromancer Loregrain (Pyromancien Blé-du-savoir) | 52 | | Flamestrider Robes, Pyric Caduceus |
| Coffre noir | Warder Stilgiss (Gardien Stilgiss) + Verek | 56 | après les 6 Gardiens sombres | Boreal Mantle, Chillsteel Girdle, Arbiter's Blade |
| Salle de l'artisanat | Fineous Darkvire (Fineous Sombrevire) | 54 | lâche Ironfel | Chief Architect's Monocle |
| Forge noire | Lord Incendius (Seigneur Incendius) | 55 | Enclume noire | brassards 12 % chacun |
| Route de Sombrefer | Bael'Gar | 54 | géant de feu | Lavacrest Leggings 36 %, Force of Magma |
| Garnison ouest | General Angerforge (Général Forgehargne) | 57 | appelle des renforts à bas PV | Angerforge's Battle Axe, Royal Decorated Armor, Force of Will 6 % |
| Manufacture | Golem Lord Argelmach (Seigneur golem Argelmach) | 57 | | Omnicast Boots, Luminary Kilt, **Naglering** 10 %, **Second Wind** 9 %, Blueprint: Master Forge |
| Gueule-de-Bière (Grim Guzzler) | Hurley Blackbreath (Hurley Soufflenoir), Phalanx (Phalange), Ribbly Screwspigot, Plugger Spazzring | 55 | Casser les 3 fûts de Tonnebière pour Hurley ; Plugger devient hostile si on vole sa bière | Hurley's Tankard, **Ragefury Eyepatch** 8 %, Plans: Dark Iron Plate 12 % (Ribbly) |
| Chambre de l'enchantement | Ambassador Flamelash (Ambassadeur Cinglefouet) | 57 | empêcher les Esprits brûlants de l'atteindre | Cape of the Fire Salamander, Molten Fists, Burst of Knowledge 9 %, Blueprint: Molten Foundry |
| Tombe des invocateurs | **Les Sept** | 57 | parler à Doom'rel ; 7 esprits l'un après l'autre ; coffre des Sept | Legplates of the Eternal Guardian 47 %, Deathdealer Breastplate, Wraith Scythe |
| Porte du Siège impérial | Magmus | 57 | les braseros crachent du feu tant qu'il vit | Lavastone Hammer, Golem Skull Helm |
| Siège impérial | Princess Moira Bronzebeard (Princesse Moira Barbe-de-Bronze) | 58 | **ne pas la tuer** si quête Royal Rescue / Fate of the Kingdom ; elle soigne l'Empereur | Hands of the Exalted Herald, High Priestess Boots |
| Siège impérial | **Emperor Dagran Thaurissan** (Empereur Dagran Thaurissan) | 59 | boss final | **Hand of Justice** 16 %, Robes of the Royal Crown, Thaurissan's Royal Scepter, Dreadforge Retaliator, Emperor's Seal, Wristguards of Renown, Ironfoe (épique) 0,6 % |
| rare | Panzor the Invincible | 57 | remplace parfois les gardes de la garnison ouest | Shalehusk Boots, Rock Golem Bulwark |

- Coffre secret (Black Vault) : 12 casiers + Watchman Doomgrip [1S FDJ].
- Butin de monstres (non confirmé) : Ribsplitter, The Judge's Gavel, Spire of the Stoneshaper, Braincage, Blisterbane Wrap, Black Steel Bindings, Magma Forged Band… [1S FG].

### Quêtes Horde [V2 RXP + FG + FDJ]
| Quête EN / FR | ID | Niv. (req.) | Donneur et lieu | Chaîne / objectif | Récompense |
|---|---|---|---|---|---|
| KILL ON SIGHT: Dark Iron Dwarves / TUER A VUE : nains Sombrefer | 4081 | 52 (48) | Affiche « WANTED », Kargath, Terres ingrates (3.8, 47.5) | 10 Gardiens Rage-enclume (Anvilrage) | 9 950 XP |
| KILL ON SIGHT: High Ranking Dark Iron Officials | 4082 | 54 (50) | Affiche, Kargath | suite de 4081 ; Médecins, Soldats, Officiers Rage-enclume | 10 650 XP |
| Grark Lorkrub (4122) → Precarious Predicament (4121, escorte de Grark, Steppes ardentes 40.0, 34.6) → **Operation: Death to Angerforge** | 4132 | 58 (52) | Warlord Goretooth, Kargath (5.8, 47.5) | tuer le Général Forgehargne | **Conqueror's Medallion** ou Conqueror's Pendant ; Orgrimmar +150 ; 15 500 XP |
| Disharmony of Flame / Discordance des flammes | 3906 | 52 | Thunderheart, Kargath (3.4, 48.2) | tuer le Grand seigneur Pyron (extérieur, Mont Rochenoire) | ouvre 3907, 3981, 7201 |
| Disharmony of Fire / Discordance des flammes | 3907 | 56 (48) | Thunderheart | tuer Incendius, rapporter la Tablette de Kurniya | Sunborne Cape, Nightfall Gloves, Crypt Demon Bracers, Stalwart Clutch ; 13 500 XP |
| The Last Element / Le dernier élément | 7201 | 54 (48) | Shadowmage Vivian Lagrave, Kargath (3.0, 47.6) | 10 Essences des éléments (élémentaires et golems) | Lagrave's Seal ou Dark Iron Signet ; 10 100 XP |
| Commander Gor'shak (3981) → What Is Going On? (3982, défendre Gor'shak, cellule ouverte avec la Clé de la prison) → What Is Going On? (4001, Thrall) → The Eastern Kingdoms (4002) → **The Royal Rescue / Un sauvetage royal** | 4003 | 59 (48) | Thrall, Orgrimmar (32.0, 37.8) | tuer Thaurissan **sans tuer Moira**, lui parler | → The Princess Saved? (4004) : **Thrall's Resolve** ou **Eye of Orgrimmar** |
| The Rise of the Machines (4061 → 4062 → 4063) | 4063 | 58 (52) | Hierophant Theodora Mulvadania, Kargath (3.0, 47.8) puis Lotwil Veriatus, Terres ingrates (25.8, 45.0) | 4061 : 10 éclats d'élémentaire fracturés (extérieur) ; 4063 : tête d'Argelmach + 10 noyaux élémentaires intacts | Azure Moon Amice, Raincaster Drape, Basaltscale Armor, Lavaplate Gauntlets |
| Vivian Lagrave (4133, Apothicaire Zinge, Fossoyeuse) → **Lost Thunderbrew Recipe** | 4134 | 55 (50) | Vivian Lagrave, Kargath | casser les fûts, tuer Hurley, recette | Swiftstrike Cudgel, Limb Cleaver, Ragnar's Favorite Hat |

### Quêtes Alliance [V2]
- **Kharan Mighthammer** (4341, Roi Magni, Forgefer 39.4, 55.8 ; prérequis The Smoldering Ruins of Thaurissan 3702/3701, Historien royal Archesonus) → Kharan's Tale (4342) → The Bearer of Bad News (4361) → **The Fate of the Kingdom** (4362) → The Princess's Surprise (4363) : **Magni's Will** ou **Songstone of Ironforge**.
- **Marshal Windsor** (4241, chaîne The True Masters 4182-4224 depuis Helendis Riverhorn, Steppes ardentes 85.4, 68.8) → Abandoned Hope (4242) → A Crumpled Up Note (4264, objet dans BRD) → A Shred of Hope (4282) → **Jail Break! / Évasion !** (4322, escorte de Windsor ; Blade of Reckoning ou Skilled Fighting Blade, Hurlevent +150) → Stormwind Rendezvous (6402) → The Great Masquerade (6403) → The Dragon's Eye (6501) → **Drakefire Amulet** (6502, harmonisation Onyxia).
- Overmaster Pyron (4262) → **Incendius!** (4263, Jalinda Sprig, Steppes ardentes 85.4, 70.0) : mêmes récompenses que Disharmony of Fire.
- **The Good Stuff / Du beau matériel** (4286, Oralius, Steppes ardentes 84.4, 68.4) : 20 Dark Iron Fanny Packs → A Dingy Fanny Pack.
- Ragnar Thunderbrew (4128) → **Hurley Blackbreath** (4126, Ragnar Thunderbrew, Kharanos 46.8, 52.4).

### Quêtes deux factions
- **The Heart of the Mountain / Le Cœur de la montagne** (4123) : Maxwort Uberglint, Steppes ardentes (65.2, 23.8) ; dans le coffre du Coffre noir après les Gardiens sombres. 10 450 XP.
- **A Taste of Flame / Un goût de flammes** (4024, 58, req. 52) : Cyrus Therepentous, Steppes ardentes (94.8, 31.6) ; prérequis 4022 (chaîne de la Gorge des Vents brûlants, Velarok Windblade 3441-3481) ou 4023. Tuer Bael'Gar, utiliser la Mue altérée sur ses restes. Shaleskin Cape, Wyrmhide Spaulders, Valconian Sash.
- **Ribbly Screwspigot** (4136) : Yuka Screwspigot, Steppes ardentes (66.0, 22.0) (intro 4324, Yorba Screwspigot, Tanaris). Rancor Boots, Penance Spaulders, Splintsteel Armor.
- **The Love Potion / Le philtre d'amour** (4201, dans BRD) : Maîtresse Nagmara ; 4 Sang-royal, 10 Veines d'argent géantes (géants des falaises d'Azshara), fiole remplie aux sources chaudes de Golakka (Un'Goro).
- **The Spectral Chalice / Le Calice spectral** (4083) : Gloom'rel avant les Sept ; Minage 230 ; 2 Rubis étoilés, 20 barres d'or, 10 barres de vrai-argent → apprend Fondre le sombrefer.
- **A Binding Contract** (7604) : forgerons, Lokhtos Darkbargainer (Gueule-de-Bière) avec un Lingot de Sulfuron → Plans: Sulfuron Hammer.
- Nouvelle quête Forever : **Fragment of the Firelands** (97197, Horde, 55, req. 46) : Alaana Stormwalker, Mulgore (33.3, 22.5) ; Cercle cénarien +300 ; 14 800 XP [1S FG]. Objectif non trouvé.

### Conseils et farm
- Route complète longue : souvent découpée (prison + anneau + Incendius ; puis Gueule-de-Bière ; puis Empereur) [Classic].
- Farm solo [1S, chiffres de vendeurs d'or, voir farm-or.md] : voleur vol à la tire 45-55 po/h (70-100 avec les coffres-reliques) ; druide farouche 5 boss 50-60 po/h.

---

## 6. Hache-Tripes Est (Dire Maul East) : 54-60

### Fiche
- Niveaux 54-60, 5 joueurs [V2]. Entrée Féralas (64.8, 30.2) ; FDJ donne le centre des ruines d'Eldre'Thalas (59.0, 45.0) [V2/≠ point de repère].
- Pas de clé. **Pusillin** porte la **Clé en croissant** (100 %) qui ouvre Ouest et Nord [V2].
- **Compteur d'instances partagé avec Hache-Tripes Nord** [1S].
- Hache-Tripes : 3 ailes séparées dans l'outil de groupe (niveau 54) ; 19 boss, mêmes noms que Classic [1S kami-labs, client].
- Taux de la Clé en croissant sur Pusillin : 100 % (ForeverGuides) contre ~69 % (kami-labs) [≠]. Les clés gordok existent toujours (Clé des menottes, de la porte intérieure, de la cour) [V2].

### Boss dans l'ordre [V2 FG + FDJ]
| # | Boss EN (FR) | Niv. | Note | Butin notable |
|---|---|---|---|---|
| 1 | **Pusillin** | 57 | diablotin à poursuivre à travers l'aile en lui parlant ; il combat à la fin | **Clé en croissant** (100 %), Recipe: Runn Tum Tuber Surprise (83 %) |
| 2 | Zevrim Thornhoof (Zevrim Sabot-de-Ronce) | 57 | autel sacrificiel | Satyr's Bow 19 %, Fervent Helm 10 % |
| 3 | Hydrospawn (Hydrogénos) | 57 | élémentaire d'eau sous le pont | Tempest Talisman 19 %, Waterspout Boots, Waveslicer |
| 4 | Lethtendris (+ Pimgib) | 57 | lâche le Filet de Lethtendris | Quel'dorai Channeling Rod 9 %, Lethtendris's Wand, Band of Vigor |
| 5 | **Alzzin the Wildshaper** (Alzzin le Modeleur) | 58 | boss final | ~19 % chacun : Ring of Demonic Potency, Ring of Demonic Guile, Energized Chestplate, Gloves of Restoration, Shadewood Cloak, Razor Gauntlets, Merciful Greaves… |
| événement | Isalien | — | Brasero des quêtes « Dungeon Set 2 » (D2) | morceau de l'amulette de Valthalak |

### Quêtes [V2]
| Quête EN / FR | ID | Niv. (req.) | Donneur | Récompense |
|---|---|---|---|---|
| Camp Mojache (intro H) / Le camp Mojache | 7492 | 57 | crieurs des capitales | → Talo Thornhoof, camp Mojache (76.1, 43.8) |
| **Lethtendris's Web** (H) / Le filet de Lethtendris | 7489 | 57 (54) | Talo Thornhoof, camp Mojache (76.0, 43.8) | Lorespinner, Warpwood Bracers, Satyrhide Armbands ; 20 200 XP |
| Lethtendris's Web (A) | 7488 | 57 (54) | Latronicus Moonspear, bastion de Feathermoon (30.4, 46.0) | idem |
| **Pusillin and the Elder Azj'Tordin** / Pusillin et l'Ancien Azj'Tordin | 7441 | 58 (54) | Azj'Tordin, pavillon de Lariss, Féralas (76.8, 37.4) | Spry Boots, Sprinter's Sword, Incanter's Pantaloons ; 20 750 XP |
| A Reliquary of Purity (5527) → **Shards of the Felvine** / Fragment de la Gangrevigne | 5526 | 60 (56) | Rabine Saturna, Reflet-de-Lune (51.6, 44.4) | Milli's Shield ou Milli's Lexicon ; 22 200 XP |
| Arcane Refreshment (mage) | 7463 | 60 | Gardien du savoir Lydros (Athenaeum, Ouest) | Conjure Water rang 7 |
| Nouveau Forever : **In Demand - Ancient Elven Curiosities** | 96076 | 60 | Pix Xizzix, Baie-du-Butin (28.4, 75.8) | hebdo, Undermine Satchel [V2 farm-or] |
| Nouveau Forever : Maerion's Misery (97009) → Blind Vengeance (97010) | — | 59 | Maerion Thaelemaches, carte 2482 (63.3, 25.9) [1S] | Thaelemaches' Talisman ; 12 Felhound Spike (zone non identifiée, carte 2482 = celle de Barrow Deeps [D]) |

### Farm
- Jardin (Claque-fouets, 54) : 28 à 100 po/h selon Herboristerie [≠] (mage AoE, voir farm-aoe.md). « 3 boss + livres » 60-90 po/h (prêtre Ombre) [1S vendeur d'or].
- Les livres de classe (Ouest/Nord) donnent un **Sceau royal d'Eldre'Thalas** (anneau/bijou de classe) [V2].

---

## 7. Hache-Tripes Ouest (Dire Maul West) : 56-60

### Fiche
- Niveaux 56-60 [V2]. Entrée Féralas (60.3, 30.2). **Clé en croissant requise** (Pusillin) [V2]. Note FDJ : Clé en croissant consommée ? Non : clé réutilisable [Classic].

- Hotfix officiel **1/12** : Immol'thar et Tsu'zee réapparaissent correctement après une réinitialisation [V2].

### Boss [V2 FG + FDJ]
| Boss EN (FR) | Niv. | Note | Butin notable |
|---|---|---|---|
| Tendris Warpwood (Tendris Crochebois) | 60 | tréant des Jardins de la capitale ; libère l'Esprit équin ancien (paladin) | Tanglemoss Leggings, Petrified Bark Shield, Warpwood Binding ; Blueprint: Seed Hybridizer |
| Tsu'zee (rare, camouflée) | 59 | | Brightspark Gloves, Murmuring Ring |
| Magister Kalendris (Magistère Kalendris) | 60 | gardien d'un pylône | **Mindtap Talisman** 9 %, Amplifying Cloak, Elder Magus Pendant |
| Illyanna Ravenoak (Illyanna Corvichêne) + ourse Ferra | 60 | gardienne d'un pylône | Force Imbued Gauntlets, Well Balanced Axe, Gauntlets of Accuracy |
| **Immol'thar** | 61 | champ de force tombé quand les 5 pylônes sont coupés (tuer leurs gardiens) | Cloak of the Cosmos 20 %, **Quickdraw Gloves** 26 %, Vigilance Charm 9 %, Blade of the New Moon, Evil Eye Pendant… |
| Lord Hel'nurath (Seigneur Hel'nurath) | 62 | invoqué par les démonistes (Destrier de l'effroi) | Fel Hardened Bracers, Xorothian Firestick, Diabolic Mantle |
| **Prince Tortheldrin** | 61 | boss final, Athenaeum ; près de lui le coffre avec le **Gantelet de puissance gordok** | Eldritch Reinforced Legplates, **Mind Carver** 20 %, Distracting Dagger, Bracers of the Eclipse… |

### Quêtes [V2]
- **The Madness Within / Folie intérieure** (7461, 60, req. 56) : Ancienne de Shen'dralar, dans le donjon (cour). Gardiens des 5 pylônes → Immol'thar → Tortheldrin → **The Treasure of the Shen'dralar** (7877 H / 7462 A) : coffre sous l'escalier de la bibliothèque ; Bonecrusher, Backwood Helm, Sedge Boots.
- **Elven Legends / Légendes elfiques** (H 7481 : Sage Korolusk, camp Mojache 74.4, 44.0 ; A 7482 : Scholar Runethorn, Feathermoon 31.0, 44.2) : examiner les restes de Telmius Dreamseeker près de Lydros, Athenaeum. **Débloque les librams** (Rapidité 7483, Focalisation 7484, Protection 7485 : Arcanum de tête, répétables). 19 700 XP.
- Livres de classe (Codex of Defense, Garona, Harnessing Shadows, Holy Bologna, Frost Shock and You, The Arcanist's Cookbook, The Emerald Dream, The Greatest Race of Hunters, The Light and How To Swing It ; IDs 7498-7506) : tombent dans Hache-Tripes, à rendre aux Gardiens du savoir Javon, Kildrath, Mykos → **Sceau royal d'Eldre'Thalas**.
- Nostro's Compendium (7507, rare) → The Forging of Quel'Serrar (Onyxia).
- **Unfinished Gordok Business / Affaires inachevées chez les Gordok** (7703) : donnée par Kromcrush (Nord) une fois roi ; objet dans le coffre près de Tortheldrin. Gordok's Handguards/Gauntlets/Gloves/Handwraps.
- Fragments of the Past (A, 5247) : remplir la fiole au bassin d'Eldreth Row.
- Quêtes de monture : Dreadsteed of Xoroth (démoniste, 7631, rituel dans la prison d'Immol'thar après sa mort) ; Ancient Equine Spirit (paladin A, 7643, après Tendris).
- Démoniste : The Prison's Bindings (7581, Daio le Décrépit, Terres foudroyées 34.1, 50.1).

---

## 8. Hache-Tripes Nord (Dire Maul North) et course au tribut : 56-60

### Fiche
- Niveaux 56-60 [V2]. Entrée Féralas (62.5, 24.9). **Clé en croissant requise** [V2].
- Compteur d'instances partagé avec l'Est [1S].

### Boss [V2]
| Boss EN (FR) | Niv. | Note | Butin |
|---|---|---|---|
| Guard Mol'dar (Garde Mol'dar) | 59 | entrée | Clé des menottes gordok 14 %, Clé de la porte intérieure 48 % |
| Stomper Kreeg (Kreeg le Marteleur) | 59 | brasseur ivre ; après le tribut il vend les breuvages gordok | Kreeg's Mug |
| Guard Fengus (Garde Fengus) | 59 | cour | Clé de la cour gordok (1 %) |
| Guard Slip'kik (Garde Slip'kik) | 59 | derrière le piège ; la **tenue d'ogre gordok** permet de passer | |
| Captain Kromcrush (Capitaine Kromcrabouille) | 61 | avec la tenue d'ogre, on peut lui parler au lieu de le combattre | Monstrous Glaive, Mugger's Belt |
| Cho'Rush the Observer (Cho'Rush l'Observateur) | 60 | combattu avec le roi | |
| **King Gordok (Roi Gordok)** | 62 | le tuer fait de vous le nouveau roi ; coffre du tribut (Mizzle le Rusé) | Crown of the Ogre King, Band of the Ogre King, Barbarous Blade, Leggings of Destruction, Harmonious Gauntlets… (~24 % chacun) |

### Course au tribut : règles [V2 sauf mention]
- Principe Classic : tuer le roi en laissant **vivants** les gardes (Mol'dar, Fengus, Slip'kik) et Kromcrush → le coffre du tribut est plus riche, et chaque garde vivant donne un buff (Fengus, Mol'dar, Slip'kik) + buffs de Kreeg [Classic].
- **Forever** :
  - 23/11 : buff de Fengus divisé par 2 [1S farm-or].
  - 3/12 : les buffs du tribut **disparaissent à la mort** [1S].
  - 7/12 : objets liés des boss et coffre du tribut **réservés aux présents au kill** ; le coffre du tribut **ne peut plus être vendu** [V2].
  - Rapport non confirmé (28/11) : le coffre perd un objet bleu par garde ou Kromcrush réinitialisé [1S].
  - Coffre : base de butin dérivée de Classic, « à vérifier en jeu » selon FDJ [1S].
  - Les détails du tribut (Kromcrush, buffs de 2 h, un objet par garde épargné) ne viennent que de guides Classic ou de sites de boost : savoir **[Classic]**.
- Butin du coffre (FG) : Treant's Bane (épique), Cyclone Spaulders, Elemental Plate Girdle, Counterattack Lodestone, Rod of the Ogre Magi, Gordok Bracers of Power, Redoubt Cloak, Mindsurge Robe, Ogre Forged Hauberk… [1S].

### Quêtes [V2]
- **Free Knot! / Libérez Knot !** (5525) : Clé des menottes gordok (ogres) pour libérer Knot Thimblejack ; sa cache donne du butin.
- **The Gordok Ogre Suit / La tenue d'ogre gordok** (5518) : 4 rouleaux d'étoffe runique, 8 cuirs robustes, 2 fils runiques, 1 Tannin d'ogre (panier au niveau supérieur). **Faire les tenues et apprendre le patron avant de libérer Knot** (il part).
- The Gordok Taste Test (5528) : Kreeg → Gordok Green Grog, Kreeg's Stout Beatdown.
- Unfinished Gordok Business (7703), Elven Legends, livres de classe : voir §7.

### Farm
- Tribut solo chasseur : 55-90 po/h [1S vendeur d'or]. Cour (Mastiffs gordok + Dépeçage) en mage : bon [V2 farm-aoe].

---

## 9. Pic Rochenoire inférieur (Lower Blackrock Spire, LBRS) : 55-60

### Fiche
- Niveaux 55-60, niveau min 53 ; 5 joueurs [V2]. Entrée : Mont Rochenoire, monter au rebord supérieur jusqu'au portail du Pic (Gorge des Vents brûlants 34.8, 84.0) [V2].
- Aucune clé. C'est ici qu'on obtient le **Sceau d'ascension** (UBRS) [V2].
- **Structure Forever** : kami-labs (données client) décrit le Pic Rochenoire comme **une seule instance de 10 joueurs**, que l'outil de groupe découpe en 2 ailes (inférieure et supérieure, niveau 53 ; accès dès 48), 14 boss. Aucune source ne dit explicitement « LBRS à 5 » ; ForeverGuides indique 5 pour LBRS [≠]. À vérifier en jeu.

### Boss dans l'ordre [V2 FG + FDJ]
| # | Boss EN (FR) | Niv. | Note | Butin notable (taux FG) |
|---|---|---|---|---|
| rares | Spirestone Butcher, Battle Lord, Lord Magus (Boucher / Seigneur de guerre / Seigneur magus Pierre-du-pic) | 57-58 | avant Omokk | Butcher's Apron 59 %, Swiftdart Battleboots 56 %, Magus Ring 48 % |
| 1 | **Highlord Omokk** (Généralissime Omokk) | 59 | rebord, ville de Hordemar | **Gemme de Pierre-du-pic** 28 % (sceau), Boots of Elements, Plate of the Shaman King |
| 2 | Shadow Hunter Vosh'gajin (Chasseresse des ombres Vosh'gajin) | 58 | | Trueaim Gauntlets 36 %, Doomshot, Blackcrow, Riphook |
| 3 | **War Master Voone** (Maître de guerre Voone) | 59 | Mok'Doom | **Gemme de Brûlépine** 35 %, Flightblade Throwing Axe 91 %, Beaststalker's Gloves |
| ev. | Mor Grayhoof | — | brasero D2 dans la salle de Voone | |
| 4 | Mother Smolderweb (Matriarche Couveuse) | 59 | tunnels des araignées ; se faire empoisonner pour Mother's Milk | **Smolderweb's Eye** 12 %, Venomspitter 1 % |
| rare | Crystal Fang (Croc cristallin) | 60 | tunnels | Fang of the Crystal Spider 15 % |
| opt. | Urok Doomhowl (Urok Hurleruine) | 60 | invoqué au tas de tributs avec la tête d'Omokk + une pique, vagues d'ogres | Rosewine Circle |
| rare | Bannok Grimaxe | 59 | près de l'entrepôt | **Plans: Arcanite Reaper** 8 % |
| 5 | Quartermaster Zigris (Intendant Zigris) | 59 | entrepôt | Plans: Annihilator 14 %, Hands of Power |
| 6 | Halycon → Gizrul the Slavener (Gizrul l'esclavagiste) | 59-60 | Gizrul arrive peu après la mort d'Halycon | Halycon's Spiked Collar ; Gizrul : Wolfshear Leggings, Rhombeard Protector |
| rare | Ghok Bashguud | 59 | pont vers Wyrmthalak | Armswake Cloak 39 % |
| rare | Burning Felguard (Gangregarde ardent) | — | invoqué par les Démonistes Scarshield | Demonskin Gloves, Phase Blade |
| 7 | **Overlord Wyrmthalak** (Seigneur Wyrmthalak) | 60 | final ; appelle 2 vétérans à bas PV | **Gemme de Hache-sang** 41 %, Trindlehaven Staff, Reiver Claws, Beaststalker's Mantle, Heart of the Scale 2 %, Mark of the Dragon Lord (épique) 1 % ; **Ordres du général Drakkisath** (A) |

### Harmonisation UBRS : Sceau d'ascension (Seal of Ascension) [V2 RXP Classic-Attunements + FDJ + FG]
1. Tuer des monstres du Pic jusqu'à obtenir un **Sceau d'ascension sans ornement** (Unadorned Seal of Ascension).
2. Le donner à **Vaelan** (Infiltré Scarshield), sur une plate-forme à gauche en entrant dans la ville de Hordemar : **Seal of Ascension** (4742, niveau 60, req. 57, 16 200 XP).
3. Rapporter les **3 gemmes** : Pierre-du-pic (Omokk ~28 %), Brûlépine (Voone ~35 %), Hache-sang (Wyrmthalak ~41 %). RXP estime ~30 % par gemme : **plusieurs passages** probables.
4. **Seal of Ascension** (4743) : ouvrir le **Cadeau de Vaelan** → Sceau d'ascension non forgé + Orbe d'énergie draconique.
5. **Marécage d'Âprefange, antre d'Emberstrife (54.4, 84.2)** : groupe de 3 minimum (tank + soigneur conseillés). Poser le sceau non forgé au sol, frapper Emberstrife sous 10 %, utiliser l'Orbe pour le contrôler, lancer Flammes du vol noir sur le sceau ; ramasser le **Sceau d'ascension forgé**.
6. Retour à Vaelan → **Sceau d'ascension** (objet 12344), ouvre la porte de l'UBRS.
- **Forever : toujours requis, chaîne identique à Classic** (quête de l'Infiltré au niveau 57, 3 gemmes, Sceau non décoré sur les monstres du LBRS, Emberstrife à 3 minimum) [V2 Method 30/11 + Tavern]. Nom FR de l'objet de départ : « Sceau d'ascension non décoré » (kami-labs) ; clé : « Sceau d'ascension » [V2 kami-labs + Polestar frFR].

### Quêtes Horde [V2]
- **Warlord's Command / Ordre du chef de guerre** (4903, 60, req. 55) : parler à Warlord Goretooth, Kargath (3.0, 47.6) pour recevoir l'ordre (objet à cliquer). Tuer Omokk, Voone, Wyrmthalak + Documents importants Rochenoire. Récompense : Wyrmthalak's Shackles, Omokk's Girth Restrainer, Halycon's Muzzle, Vosh'gajin's Strand, Voone's Vice Grips. Suite : **Eitrigg's Wisdom** (4941) → **For The Horde!** (4974, UBRS).
- Operative Bijou (4981, Lexlort, Kargath 5.8, 47.4) → Bijou's Belongings (4982) → **Bijou's Reconnaissance Report** (4983) : Freewind Gloves ou Seapost Girdle.
- **The Pack Mistress / La maîtresse de meute** (4724) : Galamav the Marksman, Kargath (5.8, 47.4) ; tuer Halycon. Astoria Robes, Traphook Jerkin, Jadescale Breastplate.
- Nouveau Forever : **Blood and Thunder** (98325, Warlord Goretooth) [1S FG], contenu non trouvé.

### Quêtes Alliance [V2]
- Bijou's Belongings (5001) → Message to Maxwell (5002) → **Maxwell's Mission** (5081, Maréchal Maxwell, Steppes ardentes 84.6, 68.8) : mêmes récompenses que Warlord's Command.
- **Put Her Down / Abattez-la** (4701, Helendis Riverhorn 85.4, 68.8) : Halycon.
- General Drakkisath's Command (5089, objet sur Wyrmthalak) → General Drakkisath's Demise (UBRS).

### Quêtes deux factions [V2]
- **Kibler's Exotic Pets** (4729) et **En-Ay-Es-Tee-Why** (4862) : Kibler, Crête des flammes, Steppes ardentes (65.8, 22.0) → Worg Carrier / Smolderweb Carrier (mascottes).
- **Mother's Milk / Le lait matriarcal** (4866) : John le Loqueteux (65.0, 23.6) ; se faire empoisonner par la Matriarche et le rejoindre empoisonné → Ragged John's Neverending Cup.
- **Urok Doomhowl** (4867) : Warosh, dans le donjon → Prismcharm.
- **The Final Tablets** (4788) : Prospecteur Ironboot, Tanaris (66.8, 24.0) ; tablettes 5 et 6 de Mosh'aru (zone des trolls).
- Snakestone of the Shadow Huntress (5306, Kilram, Long-guet 61.3, 37.1) → Plans: Dawn's Edge.
- Set D2 (« An Earnest Proposition », « Just Compensation », 89xx) : Deliana (Forgefer 43.5, 52.6) / Mokvar (Orgrimmar 35.0, 38.3) [V2 addons ; Forever : à confirmer].

---

## 10. Pic Rochenoire supérieur (Upper Blackrock Spire, UBRS) : 59-60

### Fiche
- Niveaux 59-60. **Instance de 10 joueurs** [V2 : ForeverGuides, kami-labs, Warcraft Tavern « 10-man instance », Method « 10-man dungeon/raid » 7/12].
- Hotfixes officiels :
  - **17/11** : PV et dégâts de l'UBRS étaient « nettement plus bas que prévu » → relevés ; il faut de nouveau « un groupe complet de joueurs appliqués ».
  - 20/11 : pilier qui piégeait les joueurs corrigé.
  - 25/11 : crédit Legacy « Lord Valthalak Laid to Rest » corrigé.
  - **10/12** : Rend, le Pyrogarde Prophète ardent et Valthalak passent **élites** ; les Gardes d'élite chromatiques réapparaissent avec Drakkisath (wipe = ils reviennent).
- **Set de donjon 0.5 (D2)** présent ; un nouveau PNJ propre à Forever, **Executor Asharell**, est l'un des boss de l'étape 4 (emplacement non précisé) [1S Method 7/12].
- Entrée : par le portail du Pic, à travers le LBRS jusqu'à la porte scellée. **Sceau d'ascension requis** (un seul porteur suffit pour ouvrir la porte en Classic) [Classic].

### Boss dans l'ordre [V2]
| # | Boss EN (FR) | Niv. | Note | Butin notable (taux FG) |
|---|---|---|---|---|
| 1 | **Pyroguard Emberseer** (Pyrogarde Prophète ardent) | 60 | Salle des liens : tuer les Geôliers Main-noire puis activer l'autel. Lâche l'**Œil de Prophète ardent** (quête de Hydraxis) | Gauntlets of Elements 18 %, **Truestrike Shoulders** 11 %, Wildfire Cape, Flaming Band, Emberfury Talisman |
| 2 | Solakar Flamewreath (Solakar Voluteflamme) | 60 | Volière : toucher la Flamme du père, tenir les vagues de dragonnets | Dustfeather Sash, Crystallized Girdle… |
| rare | Jed Runewatcher | 59 | parfois dans le hall avant le Stade | **Briarwood Reed** (Pipeau de bruyère), Starfire Tiara, Serpentine Skuller (~30 %) |
| 3 | Goraluk Anvilcrack | 61 | forgeron ; Pique tachée de sang (The Demon Forge) | Mastersmith's Hammer |
| 4 | **Warchief Rend Blackhand** (Chef de guerre Rend Main-noire) + **Gyth** | 62 | Stade : vagues de l'arène, puis Gyth ; Rend saute quand le dragon est bas | Rend : **Dal'Rend's Sacred Charge / Tribal Guardian**, Eye of Rend, Battleborn Armbraces, Blackhand Doomsaw, Felstriker (épique) 2 % ; Gyth : Chromatic Carapace (épique), Dragoneye Coif |
| 5 | **The Beast** (La Bête) | 62 | molosse du magma ; boules de feu, peur | Lightforge Spaulders, Ironweave Boots, Tristam Legguards, Blademaster Leggings… ; dépecer → Finkle Einhorn |
| 6 | **General Drakkisath** (Général Drakkisath) | 62 | final, avec 2 Gardes d'élite chromatiques ; garde la Marque de Drakkisath | torses du set D1 (Valor, Lightforge, Beaststalker's, Elements, Wildheart, Shadowcraft, Magister's, Devout, Dreadmist), Tooth of Gnarr, Painweaver Band, Spellweaver's Turban, Tome of the Lost, Draconic Infused Emblem, Blackblade of Shahram (épique) 1 % |
| ev. | Lord Valthalak (Seigneur Valthalak) | 62 | Brasero d'appel (quêtes D2) | Ironweave Cowl, Staff of Command, Shroud of Domination, Rune Band of Wizardry, Pendant of Celerity, Handguards of Savagery |

### Quêtes Horde [V2]
- **For The Horde! / Pour la Horde !** (4974) : Thrall (32.0, 37.8) après Eitrigg's Wisdom ; tête de Rend. 26 600 XP. Suite harmonisation Onyxia : What the Wind Carries (6566) → The Champion of the Horde (6567, Rexxar) → The Testament of Rexxar (6568) → **Oculus Illusions** (6569, Myranda la Mégère, Maleterres de l'Ouest 50.8, 77.8 : 20 yeux de draconide noir dans l'UBRS) → Emberstrife's Den → **Blood of the Black Dragon Champion** (6602, Rexxar) : **Drakefire Amulet**.
- Vivian Lagrave and the Darkstone Tablet (4769) → **The Darkstone Tablet** (4768, Kargath) : tablette au sol dans la Volière. Swiftfoot Treads ou Blinkstrike Armguards.
- Nouveau/SoD : **End of the Dark Horde** (84377), commence sur la Tête de Rend Blackhand [1S FG].

### Quêtes Alliance [V2]
- **General Drakkisath's Demise** (5102, Maréchal Maxwell) : Mark of Tyranny, Eye of the Beast, **Blackhand's Breadth**.
- **Drakefire Amulet** (6502, Haleh, Mazthoril, Long-guet 54.4, 51.2) : sang de Drakkisath (harmonisation Onyxia ; Onyxia ouverte le 9/12 [V2]).
- Mayara Brightwing (4766) → **Doomrigger's Clasp** (4764, coffre de Doomrigger dans la Volière) → Delivery to Ridgewell (4765) : Swiftfoot Treads ou Blinkstrike Armguards.

### Quêtes deux factions [V2]
- **Duc Hydraxis** (Azshara) : Poisoned Water (6804, Maleterres) + Stormers and Rumblers (6805, Silithus) → **Eye of the Emberseer** (6821) → Hydraxiens (accès aux runes du Cœur du Magma).
- Tinkee Steamboil (Steppes ardentes 65.2, 23.8) : Broodling Essence (4726) → Felnok Steelspring (4808) → Chillwind Horns (4809) → Return to Tinkee (4810) → Tinkee Steamboil (4907) → **Egg Freezing** (4734) → **Egg Collection** (4735, 8 œufs dans la Volière) → Leonid Barthalomew (5522) → Betina Bigglezink (5531) → **Dawn's Gambit** (Scholomance).
- **Blackhand's Command** (7761) : lettre de l'Intendant Scarshield (couloir hors du portail du Pic) ; toucher la Marque de Drakkisath → raccourci de l'Orbe de commandement vers le Repaire de l'Aile noire [Classic : raid non ouvert au 9/12].
- **The Matron Protectorate** (5160) : Awbee (dragonne bleue blessée après Rend) → Haleh (Long-guet) → Wrath of the Blue Flight (5161/5162) → Catalogue of the Wayward (5164) : torse/jambes chromatiques.
- **The Demon Forge** (5127, Lorax, Long-guet 63.8, 73.8) : forgeron 270.
- **Finkle Einhorn, At Your Service!** (5047) : sur le cadavre dépecé de la Bête → Malyfous Darkhammer (Long-guet).

---

## 11. Repaire des Noiregueules (Blackmaw Hold) : 55-60, NOUVEAU

### Fiche
- Niveaux **55-60** [V2 officiel + guides] ; boss final 57 selon le wiki ; quêtes dès 45. Les développeurs le disent « confortable au niveau 60 » [1S podcast cité par Tavern]. 5 joueurs.
- Entrée : **nord-ouest d'Azshara, par un tunnel de furbolgs** : (38.6-38.7, 33.2-33.4) [V2 addons + Tavern + wow.gg + gamewave]. Le portail lui-même est sur la carte du Berceau-de-l'Hiver (66.6, 84.4) [1S Tavern]. Vols : pointe de Talrendis (A), Valormok (H) [1S Method].
- **Aucune clé ni harmonisation** [V2]. Plusieurs quêtes demandent **Grumegueules (Timbermaw) neutre** [V2].
- Taille : « plus grand que les Profondeurs de Rochenoire », non linéaire, plusieurs routes [1S podcast officiel via Tavern]. Tour complet 50-70 min [1S Method]. games.gg le relie au raid Barrow Deeps par des souterrains [1S, non vérifié].
- Hotfixes officiels :
  - 6/11 : monstres qui décrochaient du combat (corrigé).
  - **16/11** : un gros groupe de non-élites donnait le butin d'un élite → corrigé ; **17/11** : « a couple hundred » comptes verrouillés, or retiré, gros abuseurs suspendus ; ceux qui ont seulement fait le donjon ne sont pas sanctionnés [V2 officiel + farm-or.md].
  - 1/12 : distance de laisse corrigée pour les monstres de la partie extérieure.
  - 4/12 : la Purge de Bloodmane n'enlève plus les buffs des joueurs.

### Boss : ordre et mécaniques (Method, recoupé Tavern) [V2]
| # | Boss EN | FR | Mécaniques | Butin (stats FDJ) |
|---|---|---|---|---|
| 1 | Impaan the Imprisoner | Diablaan l'Enfermeur | « Imps!! » : 3 diablotins donnent **99 % de réduction de dégâts** au boss → tuer les adds d'abord. Traits de l'ombre interruptibles | Robes of Dark Summons (1,8 % toucher, +21 SP), Flameslash Crescent (hache 2M), Impish Chain Hood (+34 PA) |
| 2 | Bonesnout the Unbroken | Muflos l'Indompté | 4 charges de Profane Bulwark (100 % de réduction) : **tuer les 4 Legashi Ritualists** (−25 % chacun). Piétinement (étourdit 2 s), Trample | Tuskblade Halberd, **Lucky Shovelnose Tuft** (bijou +5 % esquive 15 s), Spike Crested Bracers ; Défenses de l'Indompté (quête) |
| 3 | Withermaw | Flétrigueule | **Peur de groupe 8 s** (Intimidating Roar), Asticots (à tuer en zone), Mutiler sur le tank, maladies | Bloodfur Bulwark (bouclier +2 % blocage), Cloak of the Fleshborer, Withering Grips ; Griffes du Grand ours (quête) |
| 4 | Elder Shaman Bloodmane | Ancien chaman crin-de-sang | Tuer les Devotees d'abord ; 2 Esprits farouches ; Chaîne d'éclairs interruptible ; Purge (n'enlève plus vos buffs depuis le 4/12) | Veilpiercer Girdle (+9 déf.), Shamanic Wristguards, Bloody Claws of Attack ; Totem rituel noiregueule ; Reliquaire de Tyr ~1,9 % |
| 5 | **Clawbert + Blackmaw Behemoth** | Griffebert + Béhémoth noiregueule | **Tuer Griffebert en premier** : le Béhémoth le dévore, remonte à 100 % ; Rugissement bestial devient Rugissement du tonnerre (étourdit 3 s, interruptible) + Éclair | **Behemoth Bones** (bijou +34 PA, soin 480-530 soi + allié), Trousers of the Ebon Giant (+21 SP), Blackmaw Chain Belt |
| 6 | Unbound Spirit | Esprit délié | Parler à l'Ancien Bramblesnap pour lancer l'événement ; **détruire le bon Totem profane** (celui que Bramblesnap canalise) ; des adds éthérés attaquent Bramblesnap | Cowl of Dark Ambition, Burnished Pridescales, Flamebreak Talisman |
| 7 | **Varrox Bleakhoof** (final) | Varrox Mornesabot | Nightmare Detonation puis Crimson Wrest (attire un joueur au boss) → explosion + flaque persistante : **tank au bord de la salle**. Peur et Salve de traits de l'ombre interruptibles. Sa mort valide le défi Legacy | **Horns of Varrox** (+48 PA), Bleak Eye Shoulderplates, Scalding Flamehoof (bijou vitesse) ; Marque de Xavius ~0,2 % |

- **Clawbert manquait** dans les addons ; Withermaw et Bonesnout sont sur **deux routes différentes** [V2].
- Rares [V2] : Moontouched Wanderer (Vagabond frôlelune : Claymore of Two Moons, Lunarlight Robe), Gortek the Apprentice (Gortek l'apprenti : Fist of Revelation, Apprentice's Protective Treads), Tunnelweb Matriarch (Matriarche tissetunnel, camouflée : Tunnelweb Pincer, Octofinger Gauntlets), Mopes (Broie-du-noir : Staff of Sorrow, Sad-Sack Sandals), Sabella No-Eyes (aveuglée, 20 % de chances de toucher : Truesight Rifle, Furbolg Rib Protector).
- Monstres : **Plans: Breastplate of Salvation** (forge 300), **Pattern: Timbermaw Tunic** (cuir 300) [V2] ; Schematic: EZ and SAF Field Transporter: Mt. Hyjal (ingé 300) [1S wiki] ; Grove Subjugator's Blade (+68 SP), Satyr's Touch, Tormented Cuffs, Den Champion's Binding, Demon Worshipper's Necklace [V2 addons].
- Chaque boss et rare lâche une **Blackmaw Pouch** [V2 Method + Tavern].
- Taux des objets de quête : kami-labs d'après wowforevertalents.com, 319 à 584 kills [1S].

### Quêtes [V2 FG + FDJ + guides sauf mention]
| Quête EN / FR | ID | Faction | Niv. (req.) | Donneur et lieu | Objectif | Récompense |
|---|---|---|---|---|---|---|
| Beneath Nordrassil (prérequis) | 92346 | H | 55 (45) | Jediga, Azshara (22.4, 51.5) | → Nara Wildmane | 550 XP |
| **Get to the Roots of It / Remonter jusqu'aux racines** | 92343 | H | 55 (45) | Nara Wildmane, Mont des Anciens, Pitons-du-Tonnerre (75.6, 31.0) | 10 Coiffes racinaires de Nordrassil (lootables par tout le groupe) | Pitons +150 ; 11 300 XP |
| Beneath Nordrassil → Get to the Roots of It | 92345 → 92344 | A | 55 (45) | Commandant Truesong, Azshara (11.8, 78.3) → Mathrengyl Bearwalker, Darnassus (35.4, 8.4) | idem | Darnassus +150 |
| **Blackmaw Magic / Magie noiregueule** | 97198 | H | 59 (52) | **Muln Earthfury (Muln Rageterre), Mulgore (33.3, 22.5)** | Totem rituel noiregueule (Bloodmane) | 90 pa, **Cercle terrestre +300**, Pitons +150 ; 16 100 XP |
| Blackmaw Magic | 97173 | A | 59 (52) | Archimage Timear, Dalaran (Alterac 15.5, 74.0) | idem | 90 pa, Kirin Tor +300, Darnassus +150 |
| **Claws That Rend, Tusks that Gore / Les griffes qui pourfendent…** | 92069 | 2 | 58 (45) | Ogtinc, Azshara (42.4, 42.7) | Griffes du Grand ours (Flétrigueule) + Défenses de l'Indompté (Muflos) : **faire les deux routes** | Great Bear Claw, Staff of Wild Beasts ou Wild Malleus ; Grumegueules +150 ; 12 400 XP |
| **A Lost Memento / Un souvenir perdu** | 92070 | 2 | 55 (47) | Collier de charmes ornés de plumes (satyres, diablotins ; **un seul joueur le reçoit**) | Unele, Ursolan, Azshara (43.2-43.4, 17.4-18.2) | Nama's Cherished Necklace ; **Grumegueules neutre** |
| **The Twin Bears / Les ours jumeaux** | 92066 | 2 | 55 (47-55) | Gardien du savoir Nok, Azshara (41.4, 20) | ? | Guidance of Ursoc ou Wisdom of Ursol (capes) [1S wiki] ; Grumegueules +150 ; neutre |
| **Blackmaw Reclamation / Récupération de l'héritage…** | 92065 | 2 | 60 (47) | Gardien de la porte Rageroar, Azshara (42.2-42.4, 20.2) | fin de la chaîne « La menace legashi » | **Ouroboros Ring, Eagle's Head Signet, Malefactor's End ou Engraved Band** ; neutre |
| **Blackmaw Pouches / Bourses noiregueules** | 97327 | 2 | 60 (55) | Ekkal, Azshara (41.9-42, 38.8-38.9) | Blackmaw Pouches | Grumegueules +150 ; **répétable** après le premier rendu (farm de réputation) [1S Tavern] |
| Feeding Time! | ? | 2 | — | Flesh-Eating Lasher, dans le donjon | répétable | herbes + chance du familier **Wilted Lashling** [1S Tavern] |
| The Reliquary of Tyr | 99187 | paladin H | 58 (50) | Knight of Mourning, Tirisfal (quête 93030) | Reliquaire de Tyr (Bloodmane, ~1,9 %) | [1S Method + FG] |

> ⚠ Hotfix du 18/12 : l'objet de la quête « The Reliquary of Tyr » peut être ramassé par plusieurs joueurs du même groupe.

- Chaîne de zone avant Blackmaw Reclamation (Rageroar) : Master Feardred (86777), Thinning Their Forces (86792), Later, Satyr (86796) → Return to Rageroar (86797) → Timbermaw Reinforcements (86798) → Chieftain Bloodmaw (87346) → Blackmaw Counter-Offensive (86814) [1S FG].
- Le PNJ Furze (Grumegueules) a une quête pour les joueurs **Amicaux** (1/12) [1S officiel].
- XP totale : Horde 88 800, Alliance 85 500 [1S Method].

### Farm
- Butin d'or massif **corrigé le 16/11** : ne pas le présenter comme farm d'or. Intérêt restant : Blackmaw Pouches, réputation Grumegueules répétable, recettes de métier, herbes (Feeding Time!) [V2 faits ; rentabilité non vérifiée].

---

## 12. Stratholme (vivante et morte) : 58-60

### Fiche
- Niveaux 58-60, niveau min 55, 5 joueurs [V2]. ForeverGuides la traite comme **une seule instance** à deux côtés ; ForeverDungeonJournal la sépare en « Living » et « Undead » [≠ présentation ; même ID d'instance 329].
- Entrées Maleterres de l'Est : **grande porte (27.7, 10.4)** côté vivant ; **entrée de service (41.6, 17.1)** côté mort-vivant [V2].
- **Clé de la ville** (Key to the City, 12382) : optionnelle (porte de service et boîtes aux lettres) ; tombe sur le Magistrat Barthilas [V2 FG + Classic].
- **Une seule instance** de 5 joueurs, 19 boss (outil de groupe 55) [1S kami-labs, données client] ; Tavern : « techniquement la même instance », mais liste encore Main Gate et Service Gate séparément ; le hotfix du 3/12 (« Baron Rivendare ouvre la herse extérieure à sa mort ou au reset ») va dans le sens d'un parcours continu [D]. Conclusion : fusion probable, à vérifier en jeu.
- Hotfixes officiels :
  - 9/11 : on ne peut plus monter sa monture dans l'instance.
  - 13/11 : Balnazzar compte pour le défi Master Spelunker.
  - 1/12 : Timmy et Ramstein réapparaissent correctement ; les portes réagissent au combat de Rivendare ; le butin de Jarien et Sothos va à tout le groupe.
  - 3/12 : Rivendare ouvre la herse extérieure à sa mort ou au reset.
  - **9/12** : Ezra Grimm apparaît de façon fiable avec le **Tabac de première qualité de Grimm** ; Dathrohan se transforme toujours en Balnazzar à 40 % [V2 officiel + farm-or.md].
- Taux de butin mesurés en live par kami-labs (ex. Lame runique du baron Rivendare 0,1 %) [1S].

### Côté vivant (écarlate) [V2]
| Boss EN (FR) | Niv. | Note | Butin notable (taux FG) |
|---|---|---|---|
| Skul (Krân), rare | 58 | près de l'entrée | Skul's Ghastly Touch, Fingerbone Claws |
| Hearthsinger Forresten (Chanteloge Forrestin), rare | 57 | maison de la rue des Fêtes | Piccolo of the Flaming Fire, Songbird Blouse |
| Ezra Grimm (événement) | 61 | magasin de tabac (quête The Great Fras Siabi) | Luxurious Smoking Jacket, Essence of Anarchy, Blueprint: Anarchist's Workbench |
| The Unforgiven (Le Condamné) | 57 | place après la porte | Wailing Nightbane Pauldrons, Soul Breaker |
| Timmy the Cruel (Timmy le Cruel) | 58 | place des Croisés, une fois le Fléau tué | Grimgore Noose, Vambraces of the Sadist |
| Malor the Zealous (Malor le Zélé) | 60 | Bastion écarlate ; coffre de Malor = Médaillon de foi | |
| Postmaster Malown (Postier Malown) | 60 | 3 boîtes aux lettres ouvertes avec la Clé de la ville | set Postmaster (Band, Seal, Treads…) |
| Crimson Hammersmith (Forgeur de marteaux cramoisi) | 60 | plans au sol derrière la barricade | Moitié inférieure Advanced Armorsmithing vol. II |
| Cannon Master Willey (Maître canonnier Willey) | 60 | rue du Marché | Cannonball Runner, Master Cannoneer Boots, Shadowcraft Spaulders, Willey's Portable Howitzer |
| Archivist Galford (Archiviste Galford) | 60 | Archives écarlates ; brûler les archives ensuite | Foresight Girdle, Archivist Cape, Tome of Knowledge |
| **Balnazzar** (Grand croisé Dathrohan) | 62 | final, salle des Lumières ; lâche la Tête de Balnazzar | Crown of Tyranny, **Star of Mystaria**, Gift of the Elven Magi, Hammer of the Grand Crusader, Demonshear, Book of the Dead (épique) |
| Jarien & Sothos (événement D2) | — | brasero après Balnazzar | Amulet of the Redeemed, Legplates of Vigilance… |

### Côté mort-vivant (Fléau) [V2]
| Boss EN (FR) | Niv. | Note | Butin notable |
|---|---|---|---|
| Stonespine (Échine-de-pierre), rare | 60 | | Verdant Footpads, Stoneskin Gargoyle Cape |
| **Baroness Anastari** (Baronne Anastari) | 59 | ziggourat ; contrôle mental | Banshee Finger, Anastari Heirloom, Wail of the Banshee, Blueprint: Loom |
| Black Guard Swordsmith | — | plans près de l'escalier d'Anastari | Moitié inférieure Advanced Armorsmithing vol. III |
| Nerub'enkan | 60 | ziggourat | Husk of Nerub'enkan, Beaststalker's Boots, Eye of Arachnida |
| Maleki the Pallid (Maleki le Blafard) | 61 | ziggourat ; Pierre runique nécrotique (quête paladin) | Skull of Burning Shadows, Devout Sandals |
| Magistrate Barthilas (Magistrat Barthilas) | 58 | court vers la porte du Baron ; Clé de la ville | Peacemaker, Royal Tribunal Cloak |
| Ramstein the Gorger (Ramstein Grandgosier) | 61 | après les 3 ziggourats | **Ramstein's Lightning Bolts**, Gauntlets of Valor, Band of Flesh, Crest of Retribution (Écu de vindicte, renvoi) |
| **Baron Rivendare** (Baron Vaillefendre) | 62 | final ; **45 min** pour sauver Ysida Harmon | **Cape of the Black Baron**, **Seal of Rivendare**, Robes of the Exalted, Ritssyn's Wand of Bad Mojo, jambes D1, Skullforge Reaver, Bonescraper, Runeblade (épique) 0,1 % |

### Quêtes [V2 FG + FDJ + RXP]
| Quête EN / FR | ID | Faction | Donneur et lieu | Objectif | Récompense |
|---|---|---|---|---|---|
| The Archivist / L'archiviste | 5251 | 2 | Duc Nicholas Zverenhoff, Chapelle de l'Espoir de Lumière (73.7, 50.8) | tuer Galford, brûler les archives | 1 po 80 ; ouvre 5262 |
| The Truth Comes Crashing Down | 5262 | 2 | Tête de Balnazzar (rendre 5251 d'abord) | → Zverenhoff | → **Above and Beyond** (5263, tuer Rivendare) → Lord Maxwell Tyrosus (5264) → The Argent Hold (5265) : arme/bouclier de l'Aube d'argent |
| The Flesh Does Not Lie / La chair ne ment pas | 5212 | 2 | Betina Bigglezink, Chapelle (73.7, 50.5) | 20 échantillons de chair pestiférée | → The Active Agent (5213) : Seal of the Dawn / Rune of the Dawn |
| The Great Fras Siabi / Le grand Ezra Grimm | 5214 | 2 | Smokey LaRue, Chapelle (72.8, 49.2) | boîte de tabac, tuer Ezra Grimm | Smokey's Lighter |
| Houses of the Holy / Les demeures du Sacré | 5243 | 2 | Leonid Barthalomew (73.9, 49.0) | 5 eaux bénites (caisses, certaines piégées) | Crown/Band of the Penitent |
| The Restless Souls / Âmes tourmentées | 5281 → 5282 | 2 | Gardien Alen (71.8, 54.4) → Egan (Maleterres de l'Est 10.9, 27.2) | Spectres de citoyens | Testament of Hope |
| Of Love and Family / De l'amour et de la famille | 5848 | 2 | Artiste Renfray, Caer Darrow (65.6, 75.4) | tableau caché derrière la peinture des deux lunes (salle de Galford, **avant de brûler**) | → Tirion Fordring ; chaîne Tirion : Demon Dogs, Blood Tinged Skies, Carrion Grubbage → Redemption → Of Forgotten Memories → Of Lost Honor → Of Love and Family (5846) |
| The Medallion of Faith (5122) → Aurius' Reckoning (5125) | 5125 | 2 | Aurius, dans Stratholme (chapelle) | donner le Médaillon de foi (coffre de Malor) avant le Baron | Will of the Martyr / Blood of the Martyr |
| Menethil's Gift / Le cadeau de Menethil | 5463 | 2 | Leonid Barthalomew | rune au sol de la salle du Baron après sa mort | suite 5464 → 5465 → La Liche Ras Murmegivre (Scholomance) |
| Dead Man's Plea / La supplique du mort | 8945 | 2 | Anthion Harmon, Maleterres de l'Est (26.1, 11.3) | sauver Ysida (Baron en < 45 min) ; Révélateur de fantômes | **Ysida's Satchel** (D2) |
| **Ramstein** | 6163 | **H** | Nathanos Blightcaller, ferme Marris (22.2, 64.3) | tête de Ramstein | **Royal Seal of Alexis** ou Elemental Circle ; prérequis chaîne de Nathanos : The Champion of the Banshee Queen (5961, Sylvanas) → To Kill With Purpose (6022), Un-Life's Little Annoyances (6042), The Ranger Lord's Behest (6133) → Duskwing (6135), The Corpulent One (6136) |
| A Wee Bit O' Necromancy (paladin, quête SoD/Forever) | 84330 | 2 | Orthas (24.8, 68.0) | Pierre runique nécrotique de Maleki → cadavre de nain près de l'Undercroft | Hammer of the Fallen Thane [1S] |

### Farm
- Orbes de piété ~4 po à l'HV [farm-or.md]. Côté mort-vivant : chaîne de mobs denses pour paladin prot [D].

---

## 13. Scholomance : 58-60

### Fiche
- Niveaux 58-60, niveau min 57, 5 joueurs [V2]. Entrée **Maleterres de l'Ouest, Caer Darrow (69.7, 73.2)** : porte de la crypte au fond du donjon de Caer Darrow [V2].
- **Clé squelette** : ouvre la porte. FDJ : « la clé n'est pas obligatoire pour entrer, seulement pour ouvrir la porte ; la plupart du temps elle est ouverte, et on peut mourir à côté et ressusciter à l'intérieur » [1S]. ForeverGuides : Clé squelette **confirmée** dans Forever [1S]. Warcraft Tavern la dit requise (chaîne Classic au niveau 55 : 15 po, 2 barres de thorium, Araj) mais son guide est basé sur Classic ; kami-labs ne cite comme clé que la **Clé de la Chambre des visions** (Cliquettripes, 9,5 %) [≠]. Aucune confirmation officielle : à vérifier en jeu.
- 14 boss, les mêmes qu'en Classic ; outil de groupe 57 [1S kami-labs]. Hotfix officiel 1/12 : Cliquettripes réapparaît correctement après un reset [V2].

### Chaîne de la Clé squelette [V2 RXP Classic-Attunements + FG Access + FDJ]
**Horde** (niveau 50 pour commencer, 55 ensuite) :
1. **A Call to Arms: The Plaguelands!** (5093, Kriegsrufer Gorlach, Orgrimmar 37.6, 75.4 ; ou 5094/5095 dans les autres capitales).
2. **Scarlet Diversions / Diversions écarlates** (5096) : Grand exécuteur Derrington, le Rempart (Tirisfal 83.1, 68.9).
3. **All Along the Watchtowers / Tout au long des tours de guet** (5098) : marquer les 4 tours.
4. **Scholomance** (838) → Apothicaire Dithers (83.3, 69.2).
5. **Skeletal Fragments / Fragments de squelette** (964) : fragments sur Bourreaux et Acolytes squelettes (Maleterres de l'Ouest).
6. **Mold Rhymes With... / Moisissure rime avec…** (5514) → Krinkle Goodsteel, Gadgetzan (51.5, 28.8).
7. **Fire Plume Forged / Forgée dans la Fournaise** (5802).
8. **Araj's Scarab / Le Scarabée d'Araj** (5804) : tuer **Araj l'Invocateur** (Andorhal).
9. **The Key to Scholomance / La clé de Scholomance** (5511) → **Clé squelette** ; Fossoyeuse +200.

**Alliance** : Crier Goodman (5066) → Commandant Ashlam Valorfist, Camp du Noroît (42.7, 84.0) : Clear the Way (5092) → All Along the Watchtowers (5097) → Scholomance (5533) → Alchimiste Arbington : Skeletal Fragments (5537) → Mold Rhymes With... (5538) → Fire Plume Forged (5801) → Araj's Scarab (5803) → The Key to Scholomance (5505) ; Hurlevent +200.

### Boss (ordre ForeverGuides) [V2]
| Boss EN (FR) | Niv. | Note | Butin notable (taux FG) |
|---|---|---|---|
| **Kirtonos the Herald** (Kirtonos le Héraut) | 60 | invoqué au porche avec le **Sang des innocents** (brasero) | Windreaver Greaves, Frightalon, Boots of Valor, Gravestone War Axe (~18 %) |
| **Jandice Barov** | 61 | Hall des secrets ; se divise en illusions ; Sac des horreurs de Krastinov | Dreadmist Mantle, Barovian Family Sword, Phantasmal Cloak |
| Rattlegore (Cliquettripes) | 61 | Grand ossuaire | Shadowcraft Boots, Bone Ring Helm, Frightskull Shaft |
| Marduk Blackpool (Marduk Noirétang) + Vectus | 58/60 | Salle d'observation ; Gambit de l'aube retourne les élèves contre Vectus | Blueprint: Sewing Machine (Vectus) |
| **Ras Frostwhisper** (Ras Murmegivre) | 62 | caveau des Barov ; Souvenir lié pour le rendre humain (quête) | Frostbite Girdle, Freezing Lich Robes, Boneclenched Gauntlets, Death's Clutch, Spellbound Tome, Alanna's Embrace (épique) ; Blueprint: Alchemy Laboratory |
| Instructor Malicia, Doctor Theolen Krastinov, Lorekeeper Polkelt, The Ravenian (Le Voracien), Lord Alexei Barov, Lady Illucia Barov | 60 | 6 salles latérales ; **tous** à tuer pour faire venir Gandling. Krastinov : brûler les restes Sarkhoff | Krastinov : Blueprint: Plague Doctor's Laboratory ; Alexei/Illucia : actes Barov, Bloodmail/Deathbone/Necropile/Cadaverous |
| **Darkmaster Gandling** (Sombre Maître Gandling) | 61 | bureau du directeur ; téléporte des joueurs dans les salles latérales | casques D1 (Beaststalker's, Magister's, Valor, Dreadmist, Devout, Wildheart, Shadowcraft), Tombstone Breastplate, Witchblade, Bonecreeper Stylus, Silent Fang, Don Mauricio's Band, **Headmaster's Charge** (épique) 2 % |
| ev. | Kormok (brasero D2, salle de Ras) ; Chevalier de la mort Ravassombre (Death Knight Darkreaver, montures paladin/chaman) | 60-62 | | Kormok : Blade of Necromancy, Hammer of Divine Might… |

### Quêtes [V2]
| Quête EN / FR | ID | Faction | Donneur | Objectif | Récompense |
|---|---|---|---|---|---|
| **Barov Family Fortune** / Fortune de la famille Barov | 5341 (H) / 5343 (A) | | H : **Alexi Barov, le Rempart (Tirisfal 83.0, 71.4)** ; A : Weldon Barov, Camp du Noroît (43.4, 83.4) | 4 actes : Southshore (1re grande salle), Tarren Mill (avant les jeunes dragons), Brill (près de Ras), Caer Darrow (Alexei) | 1 po 80 ; suite The Last Barov (tuer le frère rival) |
| Doctor Theolen Krastinov, the Butcher (5382) → Krastinov's Bag of Horrors (5515) → **Kirtonos the Herald** (5384) | | 2 | Eva Sarkhoff, Caer Darrow (70.2, 73.8) | Krastinov + restes ; sac sur Jandice ; Sang des innocents au porche | Spectral Essence (indispensable pour voir Ras/Marduke), Penelope's Rose ou Mirah's Song |
| The Human, Ras Frostwhisper (5461) → The Dying… (5462, Stratholme) → Menethil's Gift (5463-5464) → Soulbound Keepsake (5465) → **The Lich, Ras Frostwhisper** | 5466 | 2 | Magistrat Marduke, Caer Darrow (70.4, 74.0) | Souvenir lié sur Ras, tuer, tête humaine | Darrowshire Strongguard, Warblade of Caer Darrow, Crown of Caer Darrow, Darrowspike |
| **Plagued Hatchlings** / Portée contaminée | 5529 | 2 | Betina Bigglezink, Chapelle (73.7, 50.5) | 20 jeunes dragons pestiférés | 90 pa ; puis Healthy Dragon Scale (5582, répétable) |
| **Dawn's Gambit** / Le gambit de l'aube | 4771 | 2 | Betina Bigglezink (après la chaîne Tinkee, §10) | poser le Gambit dans la salle d'observation, tuer Vectus | Windreaper, Dancing Sliver |
| Imp Delivery (démoniste) | 7629 | 2 | Gorzeeki Wildeyes, Steppes ardentes (12.4, 31.4) | labo d'alchimie (salle de Ras) | chaîne Dreadsteed |
| The Darkreaver Menace (chaman) | 8258 (H) / **97169 (A, Forever)** | | H : Sagorne Creststrider, Orgrimmar (38.3, 36.0) ; A : **Eldrun Stormbreaker, Cavernes abandonnées, Forgefer** | Clairvoyant au sous-sol du Grand ossuaire, tuer Ravassombre | Skyfury Helm, Skyfury Gauntlets [V2 / 97169 1S FDJ] |
| Judgment and Redemption (paladin A, monture) | 7647 | A | Lord Grayson Shadowbreaker | idem | Charger |

---

## 14. La cité Submergée (The Drowned City) : 35-40/42, NOUVEAU (hors tranche)

Résumé car demandé ; donjon de niveau 35-40 (officiel) / 35-42 (Tavern, wiki, addons) [≠].
- Nom FR : « La cité Submergée » (kami-labs, gamewave, FDJ, leveling-zones) contre « La Cité engloutie » (wow.gg/fr) [≠, 4 contre 1].
- Entrée : large de Strangleronce, **ouest de Grom'gol, au-delà du Récif infâme (21.4, 27.9), sous l'eau** ; pierre de rencontre (21.8, 27.8). Respiration aquatique conseillée [V2]. Cité troll gurubashi I'lalai, donjon **à ciel ouvert**, tempête avant le boss final [1S FDJ].
- Boss (ordre Method/Tavern) [V2] : **Zul'Alai** (37, s'enrage près de la mort) → **Var'Taka** (38, chef naga) → *Élémentaire primitif* (optionnel, sous l'eau, invoqué en tuant les Undying Offerings) → **Capitaine Lèveffroi** (Captain Dreadrise) → **Moelle impérissable** (Deathless Marrow : vagues de Guardians/Sorcerers/Watchers, chaque add tué = +20 % de dégâts subis par le boss [1S]) → **Min'loth le Serpent** (40 : phase troll, puis serpent à 1 % qui repart à 100 % ; Salve de traits de poison, peur). Cliquer les **Perles luisantes** après Var'Taka et Dreadrise pour lever la barrière. Rares : Umbra, Gill, « Pyromancer » Braxton.
- Les addons appellent à tort « Deathless Guardians » le boss : ce sont les adds de **Deathless Marrow** [V2].
- **Hotfixes officiels (le donjon le plus patché)** : 6/11 portail réparé ; **9/11** −30 % de dégâts non voulus retirés, Deathless Marrow (PV des créatures −25 %, Boule de feu −25 %, Charge −50 %, Heurt de bouclier ~2× moins fréquent) ; **13/11** trash réapparaît après **2 h** (1 h avant) ; 16/11 Dreadrise de nouveau sensible aux étourdissements, Abyssal Bubble ne bloque/esquive/pare plus, Braxton réagit au combat.
- Quêtes Horde : Kin'weelay, Grom'gol (32.2, 27.7) : The Vile Reef / Le Récif infâme (629) → The Gurubashi Legends of Old (95748) → Locating the Lost City (95770) → **The Drowned City** (95775 : calques des 4 Tablettes d'I'lalai) → A Tale Spun Around the Fire (96078, Maître Gadrin, Sen'jin). Commandant Aggro'gosh (32.1, 28.8) : Enemies in the Water (95773) → **The Only Good Brinescale...** (95776, tuer Var'Taka). **Ancient Gurubashi Idol / L'idole des anciens Gurubashi** (96774, Mazu'kon, Mulgore 32.5, 20.5 : Cercle terrestre +300, Sombrelances +150) [V2].
- Deux factions : Krazek, Baie-du-Butin (26.9, 77.2) : **Shady Saltseers** (95789) et **The Saltseer Captain** (95791) [V2].
- Alliance : Loremaster Dibbs, Southshore (50.4, 57.1) : Take Two With Water (95787), Magics of the Drowned City (95788) → The Web of Magic (95798) / Findings for the Explorer's League (95799) ; Archimage Timear : Ancient Gurubashi Secrets (97130) [V2].

---

## 15. Terrasse du Façonneur (Shaper's Terrace) : 58-60, NOUVEAU

### Fiche
- Nom FR : « La terrasse du Façonneur » [V2 gamewave, wow.gg/fr, kami-labs, FDJ].
- Niveaux **58-60** [V2 officiel] ; le wiki affiche 55-60 mais écrit « prévu pour 58-60 » ; wow.gg recommande 57-60. 5 joueurs.
- **Aucune quête, clé ni harmonisation requise** [V2 Method, Tavern, wow.gg, wiki]. Le « niveau 60 » de ForeverGuides et kami-labs est le niveau d'affichage de l'outil de groupe, **pas** un verrou d'entrée prouvé [V2/D].
- Entrée : au-dessus du **refuge des Marshal**, près du Pylône de cristal nord : instance en **(48.1, 6.1)** [V2 Tavern + addons ; gamewave (48, 6) après une montée en (55, 8)]. Autres valeurs : wow.gg (53, 7) = début du sentier, wiki (56, 12) [≠]. Vol : refuge des Marshal, sinon Gadgetzan.
- **Non linéaire, ordre libre**, 20-30 min [1S Method]. Boss requis selon le wiki : Cinder, Snowtalon, Bolt, Vitrix et Nanaya ; les autres sont optionnels [1S].

### Mécanique des cristaux (spécificité Forever) [V2 Tavern, gamewave, wow.gg, Method]
- **15 cristaux d'une couleur** posés sur un **Archival Panel** invoquent un boss ; les cristaux sont consommés [1S wow.gg] :
  - rouge → **Cinder** ; bleu → **Snowtalon** (panneau derrière la cascade) ; vert → **Vitrix** (Regrowth Vestibule) ; jaune → **Bolt** (près de Venomridge).
- **Nanaya** (final) s'invoque au **Pillar of Assimilation** une fois les 4 panneaux activés [V2].
- Les cristaux se ramassent dans tout Un'Goro (pylônes) ; une partie se trouve dans le donjon. Method conseille d'en apporter **au moins 10 de chaque couleur** [1S].

### Boss : mécaniques (Method + Tavern) [V2] et butin [V2 addons + guides]
| Boss EN | FR | Mécaniques | Butin |
|---|---|---|---|
| Titanosaur | Titanosaure | peur de zone (**Totem de séisme**), Coup puissant (renverse) | Titanosaur Scale Pendant, Gargantuan Wristguards, Deeproar Cord ; 2 objets par kill |
| Izha'Rel & Tor'Rel (« Ravasaur Hunters » dans les addons, non élites) | Ravasaures chasseurs | **tuer Tor'Rel (feu) d'abord** ; Serres ardentes à dissiper ; adds à bas PV | Talon of Tor'Rel, Frostfang Mail Vest, Raptorscale Bulwark |
| Venomridge | Crête-venin | Salve de traits de poison sur tout le groupe (**Totem de purification du poison**), Tendon Rip | Venomvessel Ring, Spiderchitin Wrap, Octoclaw Chain Boots |
| Thunderhoof | Sabot-Tonnerre | éclairs interruptibles, Chaîne d'éclairs, Nuage de foudre (**sortir le boss du nuage**) | **Hammer of Thundering Hooves** (2M, 53,9 DPS, +24 For), Dinofrill Casque, Deep Jungle Rifle |
| Direhorn Matriarch | Matriarche navrecorne | Perforation qui se cumule sur le tank, coup de queue derrière, **charge les joueurs à plus de 8 m** : rester au contact | Regal Direhorn Drape (+18 PA, +12 SP), Scaleguard Scimitar, Tooth of the Matriarch |
| Cinder (rouge) | Braise | **Conflagration neutralise le tank, la menace passe au 2e** ; résistance au feu utile | Heartflame Gauntlets (+18 Sacré), Cinderedge Crescent |
| Snowtalon (bleu) + King Op (rare, même butin) | Serre-neigeuse / Roi Op | Nova de givre, Hurlement/Cône de froid ; **le sortir de sa grotte** | **Crownroar Chestplate** (plaques, +40 soins), Albinofur Grips |
| Bolt (jaune) | Fulguro | Chaîne d'éclairs instantanée, Coup de tonnerre à dissiper ; distances écartées | Sparklance Wand (64,1 DPS), Bolt's Charged Eyeball (bijou) |
| Vitrix (vert) | Vitrix | **Poison Shock** (gros dégâts instantanés tank ; « peut tuer le groupe » selon Tavern), Leech Poison. **Nerf officiel 19/11** | peut donner les 6 objets de Cinder/Snowtalon/Bolt |
| **Nanaya** (final) | Nanaya | prend **2 des 4 couleurs** à chaque combat : vert = flaques de poison, rouge = Vague explosive, jaune = Chaîne d'éclairs, bleu = Blizzard [1S Method] ; + Cri sonique (cône frontal), Heurt puissant (étourdit 2 s) | Nanaya's Control Spire (bâton lanceur), Legplates of Reinforced Crystal, Leggings of Curation, **Maker's Spark**, **Blueprint: Arcane Forge** (enchanteur 300, plan de campement) |

- Monstres : **Pattern: Blue Dragonscale Helm** (cuir 300), Recipe: Prehistoric Pulled Raptor (cuisine 275) [1S wiki], Shaper's Robe, Predator's Shroud, Ancient Mattock, Pylon Poker, Predaceous Band, Pauldrons of the Stone Guardian… [V2].
- Hotfixes officiels : **9/11** Vitrix, Snowtalon et Cinder lâchent enfin leur butin et des composants de dépeçage de haut niveau ; Cinder apparaît correctement après le panneau. **19/11** nerf du Poison Shock de Vitrix. **7/12** (patch caché) Maker's Spark ~2,50 po → ~50 pa chez le marchand [1S farm-or].
> ⚠ Hotfix du 15/12 : Snowtalon, Cinder, Bolt et Vitrix lâchent maintenant des Tarnished Undermine Reals à leur mort.
- Pré-raid BiS : aucune source fiable ne classe ces objets ; un vendeur de boost affirme qu'une liste pré-raid sans la Terrasse est incomplète (avis, pas un fait).

### Quêtes (niveau 60, req. 55, 17 650 XP chacune) [V2 Tavern, wow.gg/fr, gamewave, Method, FG ; récompenses 1S wiki]
| Quête EN / FR | ID | Faction | Donneur et lieu | Objectif | Récompense |
|---|---|---|---|---|---|
| **Crystalline Elements / Éléments cristallins** | 95928 | H | Mayena Earthseeker (Mayena Chercheterre), Mulgore (34.8-34.9, 22.0-22.2) | cristaux humide, chargé, nocif et ardent dans la Terrasse | Crystalline Pauldrons ou Potent Treads ; Orgrimmar +50, Cercle terrestre +100 |
| **Essence of Seeping Slimes / Essence de gelées suintantes** | 97049 | H | Chimiste Fuely, Fossoyeuse (47.5, 73.0) | 8 essences, fosses à goudron du sud | Reinforced Muck Protectors ou Slime-Resistant Shroud ; Fossoyeuse +100, Orgrimmar +50 |
| **The Dark Crystal / Le cristal ténébreux** | 95926 | H | Maître apothicaire Faranell, Fossoyeuse (48.4-48.7, 69.3) | fragment près de l'Achromatic Crystal | Beastslayer's Trident, Crystal-Infused Cleaver ou Faintly Glowing Orb |
| Panic at the Digsite / Panique sur le site de fouilles | 95924 | A | Conservateur Thorius, Hall des explorateurs, Forgefer (71.4, 15.2-16.2) | 6 Ravasaur Matriarch, 9 Ironhide Ravasaur, Venomridge | Diemetradon Scale Spaulders ou Ravasaur Hide Footpads |
| Mapping the Way Forward / La voie à suivre | 95925 | A | Conservateur Thorius | 5 lieux à cartographier (2 demandent cristaux vert et bleu) | Beastslayer's Trident, Crystal-Infused Cleaver ou Faintly Glowing Orb |
| Digestible Research / Recherche digeste | 95790 | A [≠ FG : 2 factions] | Torn Field Journal, à l'entrée ; rendu à Thorius | 15 pages de journal | Expeditionary Legplates ou Lost Researcher's Hood |

---

## 16. Pré-raid : butin notable par emplacement (rappel)

Taux de ForeverGuides (mesurés ou repris) ; « [Classic] BiS » = réputation de BiS pré-raid en Classic, non confirmée pour Forever (classes et talents refondus).

| Objet EN (FR) | Source | Usage [Classic] |
|---|---|---|
| Hand of Justice (Main de justice) | Thaurissan, BRD (16 %) | bijou mêlée |
| Blackhand's Breadth (Plaque de Blackhand) / Mark of Tyranny / Eye of the Beast | quête General Drakkisath's Demise (A) | bijoux |
| Briarwood Reed (Pipeau de bruyère) | Jed Runewatcher, UBRS (rare) | bijou lanceur |
| Truestrike Shoulders (Épaulières de précision) | Emberseer, UBRS (11 %) | épaules physiques |
| Cape of the Black Baron (Cape du baron noir) | Rivendare (15 %) | cape physique |
| Royal Seal of Eldre'Thalas | livres de classe, Hache-Tripes | anneau/bijou de classe |
| Naglering, Second Wind | Argelmach, BRD | tank / lanceur |
| Mind Carver, Quickdraw Gloves, Mindtap Talisman, Cloak of the Cosmos | Hache-Tripes Ouest | lanceurs / chasseurs |
| Crown of the Ogre King, Barbarous Blade | Roi Gordok | |
| Tooth of Eranikus | Ombre d'Eranikus (14 %) | dague lanceur |
| Set D1 (Valor, Magister's, Dreadmist, Devout, Wildheart, Shadowcraft, Beaststalker's, Elements, Lightforge) | Gandling (tête), Drakkisath (torse), Rivendare (jambes), autres boss | set de donjon |

Nouveaux objets Forever à surveiller (niv. 54-58) : Behemoth Bones, Lucky Shovelnose Tuft, Horns of Varrox, Cowl of Dark Ambition (Repaire des Noiregueules) ; Hammer of Thundering Hooves, Crownroar Chestplate, Regal Direhorn Drape (Terrasse) ; Cutthroat Chestguard, Girdle of Extracted Answers (Prison d'Alcaz) [V2 existence, valeur relative D].

---

## 17. Contradictions et points non vérifiés

- **Niveaux des nouveaux donjons** : officiels (Alcaz 48-53, Cité submergée 35-40, Krol'dok 40-45) contre sites fans et addons (48-55, 35-42, 40-47) [≠]. Retenir l'officiel pour conseiller, l'outil de groupe pour chercher un groupe.
- **Limite d'instances** : texte officiel « 5 par heure **par donjon** » contre « 5 par heure par compte » dans les fiches farm [≠].
- **Pic Rochenoire** : UBRS à 10 = [V2] ; LBRS à 5 (ForeverGuides) ou partie d'une instance de 10 (kami-labs) [≠].
- **Stratholme** : une instance (kami-labs, indice du hotfix 3/12) ou deux entrées séparées (Tavern, FDJ) [≠ / fusion probable].
- **Clé squelette** : requise (Tavern, Classic) ou non indispensable (FDJ, porte souvent ouverte) [≠].
- **Clé en croissant** : 100 % (ForeverGuides) contre ~69 % (kami-labs) sur Pusillin [≠].
- **Terrasse du Façonneur** : niveau 60 dans l'outil de groupe, **pas de verrou** confirmé [D]. « Ravasaur Hunters » des addons = Izha'Rel & Tor'Rel : déduction très probable (mêmes objets) [D].
- **Prison d'Alcaz** : ordre des boss variable selon les sources ; Horde : premier donneur Eitrigg (guides) ou Nazeer Bloodpike (ForeverGuides) [≠].
- **Temple d'Atal'Hakkar** : PV partagés entre dragons, possible héritage de Season of Discovery [1S non vérifié].
- « Un objet bleu garanti par boss » : lu dans un résumé, **pas retrouvé** sur la page [non vérifié].
- Mécaniques des boss des donjons Classic : non confirmées pour Forever [Classic] ; les guides Tavern des donjons Classic sont « basés sur Classic ».
- Détails du tribut (buffs 2 h, un objet par garde épargné) : [Classic].
- Quêtes Forever sans objectif connu : Bad News for Folkar, The Twin Bears, The Reliquary of Tyr (détail), Blood and Thunder (LBRS, 98325), Fragment of the Firelands (BRD, 97197), Maerion's Misery / Blind Vengeance (HT Est), End of the Dark Horde (84377).
- Noms FR des quêtes Forever : partiels (wow.gg/fr, gamewave) ; absents des tables FR du client lues par Polestar.
- **Pré-raid BiS propre à Forever** : aucune liste fiable trouvée ; la section 16 reprend la réputation Classic.
- Farms d'or en donjon : chiffres surtout issus de vendeurs d'or (voir farm-or.md).
- Donjons non confirmés repérés dans le client : Manoir Mantebrume, Taverne de la Demi-Pinte.

---

## 18. URL consultées

**Officielles**
- https://us.forums.blizzard.com/en/wow/raw/2403040 (fil des hotfixes Forever, lu du 6/11 au 14/12)
- https://worldofwarcraft.blizzard.com/en-us/news/24315281/wow-forever-hotfixes-november-20-2026 (page de hotfixes continue)
- https://us.forums.blizzard.com/en/wow/raw/2416343/1 (règle des 12 niveaux, Kaivax, 14/11)
- https://us.forums.blizzard.com/en/wow/t/actions-for-blackmaw-hold-abuse-november-17/2419757
- https://eu.forums.blizzard.com/en/wow/t/628618/1 (tableau des niveaux, Kaivax, 15/09)
- https://news.blizzard.com/en-us/article/24301455/explore-the-new-dungeons-of-world-of-warcraft-forever

**Guides et wiki**
- Warcraft Tavern : https://www.warcrafttavern.com/forever/guides/dungeons/ · /guides/type/dungeons/ · /guides/stratholme/ · /guides/scholomance-quests/ · /guides/sunken-temple/ · /guides/upper-blackrock-spire/ · /guides/blackmaw-hold/ · /guides/shapers-terrace/ · /guides/shapers-terrace-quests/ · /guides/alcaz-island-prison/ · /guides/alcaz-island-prison-quests/ · /guides/the-drowned-city/ · /news/blackmaw-hold-dungeon-in-wow-forever-is-bigger-than-blackrock-depths/ · /news/world-buffs-in-all-cities-wow-forever-hotfixes-for-december-9/ · /news/class-fixes-tastyfish-schools-wow-forever-hotfixes-for-december-3/ · /news/player-population-reduction-in-zones-wow-forever-hotfixes-for-november-9/ · /news/dungeon-kill-experience-changed-again-in-wow-forever/
- Method : https://www.method.gg/wow-forever/dungeons/blackmaw-hold · /dungeons/shapers-terrace · /dungeons/alcaz-prison · /dungeons/the-drowned-city · https://www.method.gg/wow-forever/how-to-get-the-seal-of-ascension-for-upper-blackrock-spire-in-wow-forever · /wow-forever-dungeon-xp-explained-and-all-dungeons-by-level · /dungeon-tier-sets-and-full-tier-dungeon-set-quest-chain-guide-in-wow-forever · /how-to-get-gold-for-your-first-mount-in-wow-forever-best-gold-tips-and-farms
- warcraft.wiki.gg : /wiki/Blackmaw_Hold_(instance) · /wiki/Blackmaw_Hold · /wiki/Shaper%27s_Terrace_(instance) · /wiki/Alcaz_Prison · /wiki/The_Drowned_City
- wow.gg/fr : /guides/blackmaw-hold · /guides/alcaz-prison · /guides/the-shapers-terrace · /guides/the-drowned-city
- gamewave.fr : pages Repaire des Noiregueules (14/11), Prison d'Alcaz (12/11), Terrasse du Façonneur (28/11)
- kami-labs.fr : https://kami-labs.fr/donjons-raids-wow-forever/ · https://kami-labs.fr/en/donjons-raids-wow-forever/ · /pic-blackrock-wow-forever/ · /stratholme-wow-forever/ · /hache-tripes-wow-forever/ · /scholomance-wow-forever/ · /terrasse-du-faconneur… · /repaire-des-noiregueules… · /la-cite-engloutie…
- games.gg : https://games.gg/news/world-of-warcraft-forever-december-1-2026-hotfixes/ · /world-of-warcraft/guides/wow-forever-no-xp-in-dungeons-why-grey-mobs-give-your-group-nothing/ · /world-of-warcraft/guides/wow-forever-dire-maul-north-guide/ (26/09, savoir Classic) · /world-of-warcraft/guides/wow-forever-dungeons-guide/ (17/09, périmé)
- https://guided.news/en/news/wow-forever-pvp-vendors-quest-disabled/ · https://outof.games/news/10339-world-of-warcraft-forever-hotfixes-address-rogue-and-warlock-issues-plus-dungeon-reset-changes/ · https://allthings.how/wow-forever-sunken-temple/ · https://www.wowhead.com/forever/fr/zone=1477

**Bloquées ou vides** : icy-veins.com/wow-forever (403, dont blackmaw-hold-guide) · mobalytics.gg (403) · metaforge.app (403) · wowhead.com/forever/fr/item=12382, 13704, 18249 et classic/fr/item=12382 (boucle de redirection) · wowhead.com/forever/guide/dungeons-overview-locations-details (vide) · wowhead.com/forever/fr/zones/dungeons (introuvable) · kami-labs.fr/prison-dalcaz-wow-forever/, /temple-englouti-wow-forever/, /profondeurs-de-rochenoire-wow-forever/ (404) · pcgamer.com (vide).

**Sources locales** (chemins complets)
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Instances.lua
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Access.lua
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides_InstanceData\InstanceQuests_1.lua (et _2, _3) ; InstanceLoot_1.lua (et _2)
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Data\Dungeons.lua ; DungeonEntrances.lua ; C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Localization\Content_NewDungeons.lua
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\Polestar_frFR\Names.lua
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\DBM-Party-Forever\localization.fr.lua
- C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\RXPGuides\Guides\forever\RestedXP-Skyborne.lua ; C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\RXPGuides\Guides\Classic-Attunements.lua
- knowledge\farm-or.md ; knowledge\farm-aoe.md ; knowledge\leveling-zones.md
