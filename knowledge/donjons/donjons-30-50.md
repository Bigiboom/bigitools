# Donjons de niveau moyen (30-50) : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : dans Forever, presque tous les donjons de cette tranche sont **décalés vers le haut** (ex. Monastère écarlate 30-46, Uldaman 41-51, Zul'Farrak 44-54, Maraudon 46-55) et **4 nouveaux donjons** s'y glissent : Cité de Dalaran (28-35), La cité Submergée (35-42), Bastion Krol'dok (40-47), Prison d'Alcaz (48-55). Les boss classiques gardent leur butin Classic **plus** des objets ajoutés (ID ≥ 250000) et des recettes d'artisanat Forever. Les quêtes classiques rapportent environ 2,4 fois l'XP de Classic (selon 2 bases Forever). Règles officielles : **5 entrées max par heure et par donjon** (20/11), **XP des monstres nulle si un membre du groupe a plus de 12 niveaux d'écart avec le monstre** (13-15/11), butin BoP réservé aux présents au kill (7/12). Pour un joueur Horde : la clé de Dalaran (Sewer Key) passe par une chaîne à Moulin-de-Tarren ; la clé de Krol'dok (raccourci) se forge à Rog'mar. Coordonnées = pourcentage de la carte de zone (x, y).

---

## 0. En-tête : date, légende, sources

- **Date** : 15 décembre 2026. Client 1.60.1.
- **Légende** : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit · **[Classic]** info de Classic non confirmée pour Forever.
- **Sources locales lues (installées chez le joueur, données Forever générées)** :
  - ForeverGuides `Data\Instances.lua`, `Access.lua`, `DungeonAssets.lua` (données « build 1.60.1.70291, récupérées 2026-10-07 »).
  - ForeverGuides_InstanceData `InstanceQuests_1-3.lua`, `InstanceLoot_1-2.lua` (fichiers du 8/12/2026).
  - ForeverGuides_Itemsets `Data1-2.lua`, `Meta.lua` (sets et bonus).
  - ForeverDungeonJournal (addon « DungeonJournal » 3.0.10) `Data\Dungeons.lua`, `Bosses.lua`, `QuestChains.lua`, `QuestUpdates.lua`, `Breadcrumbs.lua`, `DungeonEntrances.lua`, `Localization\Content_Verified.lua` + `Content_NewDungeons.lua` (noms FR) (fichiers du 15/12/2026).
  - Polestar_Codex `Dungeons1.lua` (sources : QuestieDB Forever, tables client Forever 1.60.1.70888, hotfix rows) et Polestar_QuestDB `Npcs.lua`, `Quests.lua` (coordonnées PNJ Forever).
  - RXPGuides Forever `Guides\forever\RestedXP-Skyborne.lua` (guides de quêtes de donjon Horde 108-115 et Alliance 07-15).
  - DBM-Party-Forever : modules vides pour les nouveaux donjons (aucune mécanique codée) → pas exploitable pour les stratégies.
- **Sources web** (liste complète section 22) : page officielle Blizzard « WoW: Forever Hotfixes » (couvre du 5/11 au **14/12/2026**, lue intégralement), Warcraft Tavern (guides de chaque donjon + news XP), Method (Krol'dok, set), warcraft.wiki.gg (Krol'dok), kami-labs.fr (noms FR client, relevés du 14 au 23/11), guided.news, games.gg, player.one, Shacknews (bêta), gamer-guides.com (SM), wow.gg/fr.
- **Hotfixes pris en compte** : tous ceux de la page officielle jusqu'au 14/12/2026 (aucun hotfix donjon trouvé pour le 15/12).
- **Sources inaccessibles** : icy-veins.com (403 partout), destructoid, massivelyop (403) ; pcgamer (corps vide) ; wowhead.com/forever/fr (page sans contenu) ; forum bêta 2360696 (404). Non consultés faute de quota : Reddit, YouTube, judgehype, millenium, forever-guides.
- **Ce que les sources ne donnent pas** : chiffres de farm (or/h, XP/h) propres à Forever ; mécaniques Forever modifiées des boss classiques (aucune signalée).

---

## 1. Vue d'ensemble : tableau des donjons 30-50 (niveaux, entrée, clé)

Niveaux = fourchette Forever (ForeverGuides `Instances.lua`, recoupée par Polestar et ForeverDungeonJournal) **[V2]**. « Niv. mini » = champ `rl` de ForeverGuides, sens exact non documenté **[1S]**.

| Donjon (FR / EN) | Niveaux | Niv. mini | Zone, entrée (x, y) | Clé / accès | Nouveau ? |
|---|---|---|---|---|---|
| Excavations : les Paluns / Excavation Site: Wetlands | 26-33 | 26 | Les Paluns 47.8, 56.3 (pierre de rencontre 53.8, 65.7) | aucune | Oui |
| Cité de Dalaran / City of Dalaran | 28-35 | 28 | Alterac, égouts 8.5, 59.3 ; autre point 15.0, 66.0 | Horde : Dalaran Sewer Key (chaîne) | Oui |
| Gnomeregan | 29-38 | 25 | Dun Morogh 24.3, 39.3 | Workshop Key (porte arrière, optionnel) | Non (décalé) |
| Kraal de Tranchebauge / Razorfen Kraul | 29-38 | 24 | Tarides 42.7, 90.0 | aucune | Non (décalé) |
| Monastère écarlate – Cimetière / SM Graveyard | 30-38 | 30 | Tirisfal 82.6, 33.8 (portes ≈ 85, 31) | aucune | Non |
| Monastère écarlate – Bibliothèque / SM Library | 33-41 | 30 | idem | aucune | Non |
| La cité Submergée / The Drowned City | 35-42 | 35 | Strangleronce 21.3, 27.8 (sous l'eau) | aucune | Oui |
| Monastère écarlate – Armurerie / SM Armory | 36-44 | 30 | idem | Clé écarlate | Non |
| Souilles de Tranchebauge / Razorfen Downs | 37-46 | 34 | Tarides 49.0, 93.9 | aucune | Non |
| Monastère écarlate – Cathédrale / SM Cathedral | 38-46 | 30 | idem | Clé écarlate | Non |
| Bastion Krol'dok / Krol'dok Stronghold | 40-47 | 40 | Rives Claires 37.5, 37.3 | Krol'dok Compound Key (raccourci, optionnel) | Oui |
| Uldaman | 41-51 | 35 | Terres ingrates 44.6, 12.1 (avant) / ≈ 67.8, 44.4 (arrière) | Staff of Prehistoria (porte d'Ironaya, intérieur) | Non |
| Zul'Farrak | 44-54 | 42 | Tanaris 38.7, 20.0 | Mallet of Zul'Farrak (boss optionnel Gahz'rilla) | Non |
| Maraudon | 46-55 | 42 | Désolace 29.1, 62.5 | Sceptre de Celebras (raccourci, optionnel) | Non |
| Prison d'Alcaz / Alcaz Prison | 48-55 | 48 | Marécage d'Âprefange 75.3, 14.1 (île d'Alcaz) | aucune connue | Oui |
| Temple englouti / Sunken Temple | 50-60 | 45 | Marais des Chagrins 69.9, 53.6 | – | Non (hors tranche, voir fiche 50-60) |

**Fourchettes officielles Blizzard des nouveaux donjons** (annonce de septembre, via Warcraft Tavern 15/09) : Excavations 24-29 · Dalaran 28-33 · cité Submergée 35-40 · Krol'dok 40-45 (corrigé, d'abord annoncé 40-55) · Alcaz 48-53. Les fourchettes du tableau (données addons = Warcraft Tavern) sont plus larges de 2 niveaux en haut **[≠ : les deux sont « vraies », Blizzard = niveau conseillé, addons/WT = plage utile]**. Kami (client) : SM groupe dès 30 (accès dès 20), Souilles groupe dès 34 (accès 35), Uldaman groupe dès 35, ZF accès 39 / groupe 42, Maraudon groupe 42 **[1S]**.

Écarts de coordonnées entre sources (toujours < 3 points) : Polestar donne SM 85.2, 31.3 ; RFD 49.8, 93.0 ; ZF 39.8, 21.8 ; Maraudon 31.0, 60.8 ; Krol'dok 37.5, 38.2 ; cité Submergée 21.6, 27.7 ; Alcaz 75.4, 13.9 ; Dalaran 8.8, 59.6 (Horde) et 14.7, 63.0 (Alliance) **[≠ mineur]**.

---

## 2. Règles générales des donjons dans Forever (XP, verrous, groupe)

- **Limite d'entrées** : « Players can now reset and enter **each dungeon** a maximum of **5 times per hour** (was 10) » **[Blizzard hotfix 20/11 ; lecture « par donjon » confirmée par player.one → V2]**. Ce n'est donc pas une limite globale de 5 instances : changer de donjon remet un compteur à part.
- **Règle anti-boost** :
  - Hotfix 13/11 : « Killing enemies in dungeons now awards zero experience to all party members if the level of the enemy is trivial to the level of one or more of the party members » **[Blizzard]**.
  - Effet de bord immédiat : aux Souilles, des monstres niv. 34 ne donnaient plus d'XP à des groupes 37-46 (Warcraft Tavern 14/11).
  - Assouplissement (Kaivax, forum, 14 ou 15/11) : l'XP n'est annulée que si un joueur a **plus de 12 niveaux** au-dessus de l'ennemi ; ne s'applique pas aux instances déjà ouvertes **[1S Warcraft Tavern ; absent de la page hotfix ; Icy Veins écrit « 12 or more » → ≠ mineur]**.
- **XP des monstres en donjon** :
  - Avant sortie (Kris Zierhut, Blizzard) : XP des monstres « brought way down », XP des quêtes de donjon « much, much, much higher » (Warcraft Tavern 14/09).
  - Bêta semaine 3 : quêtes de donjon « 50 % less extra experience beyond normal quest values » (Shacknews 02/10).
  - Hotfix 9/11 : « Experience rewarded for all enemy kills in dungeons increased by 50 % » **[Blizzard]**.
  - Niveau final par rapport à Classic **[≠]** : 60 % de Classic (guided.news : 40 % → 60 %) contre « 36 % of the original Classic rate » (games.gg). Blizzard ne donne pas de pourcentage. Donnée bêta : un élite de donjon = 36 XP (forum joueurs).
- **Butin** : hotfix 7/12 : le butin BoP des boss n'est attribuable qu'aux joueurs **présents au kill** (anti-vente de butin / carry) **[Blizzard]**.
- **Difficulté** : hotfix 1/12 : PV des joueurs ≈ +25 % en leveling ; dégâts des ennemis **+10 % dans les donjons 50+** seulement (les donjons de cette fiche ne sont pas touchés, Alcaz 48-55 incertain) **[Blizzard]**.
- **Divers officiels** : Waylaid Crates et Craftsman's Writs tombent bien en donjon (9/11) ; objets de quête lâchés par les monstres partagés dans le groupe (9/11) ; quêtes de donjon hebdomadaires de **Pix Xizzix** (13/11, renouvelées au reset hebdo) **[Blizzard]**.
- **LFG / pierres** (Warcraft Tavern, non daté, **[1S]**) : l'outil LFG ne groupe pas automatiquement et ne téléporte pas ; les pierres de rencontre n'invoquent pas (rituel du démoniste possible) ; une seule difficulté ; transmog débloqué pour tous les ramasseurs éligibles ; monnaie Tarnished Undermine Real ; Legacy Points via les défis Spelunker.
- **XP des quêtes de donjon** : les 2 bases Forever (ForeverGuides, Polestar) donnent des valeurs ≈ 2,4× Classic. Ex. Into The Scarlet Monastery : 12 250 (ForeverGuides) / 12 617 (Polestar) contre 5 150 dans les valeurs de repli de ForeverDungeonJournal (valeurs Classic probables) **[≠ ; Forever plus élevé V2]**. Dans cette fiche, l'XP indiquée est celle de ForeverGuides sauf mention. gamer-guides constate aussi en jeu des rendus ≈ 2 à 2,4× l'XP « de base » listée (ex. Past Due listée 2 850) → cohérent **[V2 sur le multiplicateur]**.
- **Les donjons « réhaussés »** : Gnomeregan et le Kraal passent à 29-38, Souilles 37-46, Uldaman 41-51, ZF 44-54, Maraudon 46-55 **[V2 : ForeverGuides + Polestar + ForeverDungeonJournal]**.
- **Butin** : chaque boss classique a reçu des objets nouveaux (ID ≥ 250000) et des recettes Forever (« Plans: … Chain Helm », « Pattern: … Leather Helm/Shoes », « Pattern: Filigreed … Circlet », « Pattern: … Cord/Gloves »), et des **plans de campement** (« Blueprint: … ») **[V2 : ForeverDungeonJournal + Polestar]**.
- **Nouvelle réputation** : Kirin Tor (faction 2740) donnée par les quêtes de Dalaran, Alcaz, cité Submergée, SM (Past Due), ZF, Souilles ; Brotherhood of the Horse (2826) par les quêtes Alliance de Krol'dok ; Earthen Ring (2787) par des quêtes Horde (Mazu'kon, Sutara Plainstalker, Olana Brighthoof) **[V2]**.
- DBM-Party-Forever est installé mais ses modules des nouveaux donjons ne contiennent aucune alerte **[1S, constaté localement]**.
- **Exploits** : aucun exploit de reset/skip ni bannissement trouvé pour ces donjons. Mesures anti-farm officielles : 10 → 5 entrées/h/donjon (20/11), XP nulle à +12 niveaux (13-15/11), réapparition du trash de la cité Submergée 1 h → 2 h (13/11), BoP réservé aux présents (7/12).

---

## 3. Monastère écarlate (Scarlet Monastery) : généralités, Clé écarlate

- **Ailes** : Cimetière 30-38, Bibliothèque 33-41, Armurerie 36-44, Cathédrale 38-46 **[V2]**.
- **Entrée** : Clairières de Tirisfal, monastère au nord-est. 82.6, 33.8 (ForeverGuides) ; portes d'ailes selon Polestar : Cimetière 84.9, 30.7 · Bibliothèque 85.3, 32.1 · Armurerie 85.6, 31.6 · Cathédrale 85.3, 30.7 **[1S chacune]**.
- **Clé écarlate (The Scarlet Key, objet 7146)** : dans le **coffre de Doan (Doan's Strongbox)** derrière l'Arcaniste Doan, fin de la Bibliothèque. Ouvre l'Armurerie **et** la Cathédrale **[V2 : ForeverGuides Access + Polestar + FDJ]**. Une seule personne suffit pour ouvrir la porte **[Classic]**.
- **Changements Forever (web)** : Warcraft Tavern : « pas beaucoup changé sauf butin et récompenses ». gamer-guides : casques en cuir « new in Forever » (Brawler's, Totemic, Trapper's Leather Helm) ; Scarlet Leggings (niv. 39, +21 For, +10 End) sur Herod et Mograine. Icy Veins (403, titre et extrait seulement) : « Turning SM Junk Loot Into Real Gear » : pièces écarlates passées en qualité rare, drops de Fairbanks avec soins ou PA, 5 boss avec nouveaux drops **[1S non lu]**. **Aucun hotfix Blizzard sur le Monastère** jusqu'au 14/12.
- **Ordre conseillé (RXP Horde)** : commencer par la Bibliothèque pour récupérer la clé, puis Armurerie et Cathédrale **[1S]**.
- **Set « Chain of the Scarlet Crusade »** (maille, niv. 30, 6 pièces, butin des trash + Herod) : Forever a **ajouté des bonus 4, 5 et 6 pièces** **[1S ForeverGuides_Itemsets]** :
  - 2 p : +10 résistance à l'Ombre · 3 p : +30 PA contre les morts-vivants · 4 p : « Enraging Light » (texte non trouvé) · 5 p : +1 % toucher · 6 p : « Scarlet Guardian » (texte non trouvé).
  - Pièces : Scarlet Belt (Armurerie : Scarlet Defender/Myrmidon), Scarlet Boots (trash toutes ailes), Scarlet Chestpiece (Scarlet Champion, Cathédrale), Scarlet Gauntlets (Scarlet Centurion, Cathédrale), Scarlet Leggings (Herod 13 %, aussi Mograine), Scarlet Wristguards (trash Cimetière).
- **Butin trash rare commun aux ailes** (Classic) : Sunblaze Coif, Cobalt Crusher, Sliverblade, Steelclaw Reaver, Resplendent Guardian, Mark of Kern, Watchman Pauldrons, Beguiler Robes, Chesterfall Musket, Bloodspiller, The Butcher, Tainted Pierce, Fight Club, Archon Chestpiece, Warchief Kilt, Ruthless Shiv, Windweaver Staff, Swampchill Fetish **[FDJ, 1S]**.
- Polestar liste aussi en optionnel : **Scorn** (niv. 34), un **Large Solid Chest** (contient l'objet 217266) et un **Scarlet Banner** (objet) **[1S, non vérifié]**.
- **Quêtes valables pour tout le Monastère** :

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (lieu, x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Into The Scarlet Monastery / Au monastère écarlate | 1048 | 42 (33) | H | Varimathras, Fossoyeuse, Quartier royal 56.2, 92.2 | Tuer Whitemane, Mograine, Herod et Loksey | au choix : Sword of Omen, Prophetic Cane, Dragon's Blood Necklace | 12 250 **[≠ FDJ 5 150]** |
| In the Name of the Light / Au nom de la Lumière | 1053 | 40 (34) | A | Raleigh le Dévot, Austrivage (Hautebrande) 51.4, 58.5 | idem (4 boss) | au choix : Sword of Serenity, Bonebiter, Black Menace, Orb of Lorica ; Hurlevent +200, Alliance/Darnassus/Forgefer/Gnomeregan +50 | 15 300 (Polestar 15 759) **[≠ FDJ 4 700]** |
| Hearts of Zeal / Des cœurs zélés | 1113 | 33 (30) | H | Maître apothicaire Faranell, Fossoyeuse 48.7, 69.3 | 20 Hearts of Zeal (tout humanoïde écarlate) | – | 7 850 **[≠ FDJ 3 300]** |

  - **Chaîne avant In the Name of the Light (Alliance)** : Brother Anton / Frère Anton (6141, optionnel, Frère Crowley, cathédrale de Hurlevent 52.5, 43.4) → Down the Scarlet Path / Sur le chemin écarlate (261, Frère Anton, Combe de Nijel, Désolace 66.5, 7.8 : tuer 30 Undead Ravagers en Désolace, 3 000 XP, 45 pa) → Down the Scarlet Path (1052, lettre à Raleigh, 1 550 XP) → 1053 **[V2 : FDJ + ForeverGuides + RXP]**.
  - **Chaîne avant Hearts of Zeal (Horde)** : Going, Going, Guano! / Corvée de guano (1109, Kraal de Tranchebauge) **[V2]**.

---

## 4. Monastère écarlate – Cimetière (Scarlet Monastery: Graveyard)

- **Niveaux** 30-38 **[V2]**. Pas de clé.
- **Changements Forever** : nouveaux objets sur les boss (Painwalker Buckler, Trapper's Leather Helm, Polished Skullcap) ; recettes Forever (plans de casques en maille, patrons de casques en cuir, patrons de « Filigreed … Circlet ») sur tous les boss et rares **[V2 FDJ + Polestar]**.

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|---|
| 1 | Interrogateur Vishas / Interrogator Vishas | 32 | Chambre d'expiation. Peur de zone (Psychic Scream ?) à mi-vie **[Classic]**. Donne l'anneau de Vorrel. | Torturing Poker, Bloody Brass Knuckles, **Painwalker Buckler** (Forever), **Trapper's Leather Helm** (Forever) |
| R | Azshir le Sans-sommeil / Azshir the Sleepless | 33 | Rare. Silence + drain **[Classic]** | Blighted Leggings, Necrotic Wand, Ghostshard Talisman |
| R | Champion mort / Fallen Champion | 33 | Rare **[1S]** | Embalmed Shroud, Ebon Vise, Morbid Dawn |
| R | Échine-de-fer / Ironspine | 33 | Rare, poison **[Classic]** | Ironspine's Ribcage, Ironspine's Fist, Ironspine's Eye |
| 2 | Mage de sang Thalnos / Bloodmage Thalnos | 34 | Boss final (tombe d'honneur). Nova de feu, interrompre les sorts **[Classic]** | Orb of the Forgotten Seer, Bloodmage Mantle, **Polished Skullcap** (Forever), Pattern: Defender's Leather Kilt |

Les 3 rares sont dans un même groupe de spawn (`rg=1`) : un seul apparaît **[1S ForeverGuides]**.

### Quêtes (en plus de la section 3)

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur | Détail | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Vorrel's Revenge / La vengeance de Vorrel | 1051 | 33 (25) | H | Vorrel Sengutz, **dans** le Cimetière | Tuer Nancy Vishas (Alterac, maison ≈ 31.4, 32.3 **[1S]**), anneau à Monika Sengutz, Moulin-de-Tarren (Hautebrande 62.6, 19.0) | Vorrel's Boots + au choix Mantle of Woe / Grimsteel Cape ; Fossoyeuse +150 | 3 300 |
| Test of Lore → Final Passage / Le dernier voyage | 1160 → 6628 → 1394 | 36 (25) | H | Parqual Fintallas, Fossoyeuse 57.6, 65.3 | Longue chaîne de Dorn Plainstalker (Mille pointes 53.9, 41.6) : Test of Faith 1149, Endurance 1150, Strength 1151, Lore 1152/1154/6627/1159/1160/6628. Le livre « Beginnings of the Undead Threat » est dans la Bibliothèque **[Classic]** | Windstorm Hammer / Dancing Flame | 4 200 |
| The Eye of Bhossca (voleur) | 78699 | 35 (25) | Les deux | Dead Drop, Bois-du-Bûcher (Forêt des Pins-Argentés 47.1, 71.1) | **Seul, hors groupe**. Porter le Scarlet Initiate's Uniform dans chaque aile (furtivité ou attaque l'enlève). Suite de The Horn of Xelthos (78261/78307) et The Eye of Bhossca (78676) | Ruby-Adorned Blade | 6 900 |

---

## 5. Monastère écarlate – Bibliothèque (Scarlet Monastery: Library)

- **Niveaux** 33-41 **[V2]**. Pas de clé. **La Clé écarlate tombe ici** (coffre de Doan).
- **Changements Forever** : Houndmaster Boomerang + Blueprint: Trapper's Workbench (Loksey), Spellsever Crossbow + Library Walkers (Doan), nouvelle quête Alliance **Past Due** (Kirin Tor) **[V2]**.

### Boss

| # | Boss | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|---|
| 1 | Maître-chien Loksey / Houndmaster Loksey | 34 | Cloître du chasseur. Arrive avec ses chiens ; « Bloodlust » **[Classic]**. Tuer les chiens en AoE | Dog Training Gloves, Dog Whistle, Loksey's Training Stick, **Houndmaster Boomerang**, **Blueprint: Trapper's Workbench** |
| 2 | Arcaniste Doan / Arcanist Doan | 37 | Athenaeum. À ~50 % : bouclier + **Détonation** arcanique en zone : **s'éloigner à plus de 10 m** quand il incante **[Classic]** | Hypnotic Blade, Illusionary Rod, Mantle of Doan, Robe of Doan, **Spellsever Crossbow**, **Library Walkers** ; **The Scarlet Key** (coffre) |

### Quêtes

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (x, y) | Où trouver l'objet | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Mythology of the Titans / Mythologie des Titans | 1050 | 38 (28) | A | Bibliothécaire Mae Paledust, Hall des explorateurs, Forgefer 74.8, 12.3 | Livre vert posé au sol dans la bibliothèque | Explorers' League Commendation | 8 900 **[≠ FDJ 3 550]** |
| **Past Due / Retard de retour** (nouveau) | 96800 | 38 (30) | A | Magus Olvek, Dalaran (Alterac 9.6, 62.8) | « The Lost Magic of the Runemasters » sur une table à droite de la salle de Doan | au choix Salve and Salvation / Knucklebound Thimble ; 45 pa ; Kirin Tor +100 | 6 750 |
| Compendium of the Fallen / Compendium des Déchus | 1049 | 38 (28) | H | Sage Truthseeker, Pitons-du-Tonnerre 34.6, 47.2 | Étagère du mur gauche, juste avant le dernier virage vers Doan. **Interdit aux Morts-vivants** | au choix Vile Protector, Forcestone Buckler, Omega Orb | 8 450 **[≠ FDJ 3 550]** |
| Rituals of Power (mage) | 1951 | 40 (30) | Les deux | Magus Tirth, Salines (Mille pointes 78.2, 75.7) | Étagère du dernier couloir avant Doan ; rendre à Tabetha (Âprefange 45.9, 57.1). Chaîne : Journey to the Marsh 1947 → Hidden Secrets 1949 → Get the Scoop 1950 | (suite de la chaîne mage) | 6 300 |
| Final Passage (Horde, étape en Bibliothèque) | 1394 | voir section 4 | H | | | | |

---

## 6. Monastère écarlate – Armurerie (Scarlet Monastery: Armory)

- **Niveaux** 36-44 **[V2]**. **Clé écarlate obligatoire** (porte).
- **Changements Forever** : Herod donne en plus **Band of Crimson Light** (anneau) ; recettes Forever (bottes : Officer's/Sentinel's/Warder's/Prefect's/Justicar's Boots, etc.) ; « Manual: Surgical Tourniquet » sur les trash **[V2]**.

### Boss

| Boss | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|
| Hérode / Herod (the Scarlet Champion) | 40 | Salle des champions. **Tourbillon (Whirlwind)** : le tank tient, les autres s'écartent ; enrage à bas PV **[Classic]**. **À sa mort, une vague de Scarlet Trainees** déferle : AoE ou fuir **[V2 FDJ + Classic]** | Herod's Shoulder, Raging Berserker's Helm, Ravager, Scarlet Leggings, **Band of Crimson Light** (Forever) |

### Quêtes
- Into The Scarlet Monastery (H) / In the Name of the Light (A) : Herod (section 3).
- Hearts of Zeal (H) : tout humanoïde écarlate en route.

---

## 7. Monastère écarlate – Cathédrale (Scarlet Monastery: Cathedral)

- **Niveaux** 38-46 **[V2]**. **Clé écarlate obligatoire**.
- **Changements Forever** : pas d'objet nouveau signalé sur les 3 boss (table marquée « incomplète » par FDJ) ; nouvelle chaîne paladin Alliance (Aeonas) **[1S FDJ]**.

### Boss dans l'ordre

| # | Boss | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|---|
| (opt.) | Grand Inquisiteur Fairbanks / High Inquisitor Fairbanks | 40 | Caché derrière la salle de l'autel, porte au fond de la chapelle **[1S FDJ]** | Inquisitor's Shawl, Branded Leather Bracers, Dusty Mail Boots |
| 1 | Commandant écarlate Mograine / Scarlet Commander Mograine | 42 | À l'autel. Tank sur lui ; Bouclier divin, Marteau de la justice **[Classic]** | Aegis of the Scarlet Commander, Gauntlets of Divinity, Mograine's Might, Scarlet Leggings |
| 2 | Grand Inquisiteur Whitemane / High Inquisitor Whitemane | 42 | Arrive quand Mograine meurt ; **Sommeil profond** sur le groupe puis **ressuscite Mograine** à ~50 % : garder du contrôle/interruption et du DPS pour finir les deux **[Classic, confirmé « resurrects him » FDJ]** | Triune Amulet, Whitemane's Chapeau, Hand of Righteousness |

### Quêtes
- Into The Scarlet Monastery / In the Name of the Light / Hearts of Zeal (section 3).
- **Chaîne paladin Alliance (nouvelle dans Forever, issue de Season of Discovery)** **[1S FDJ + Polestar]** :
  - A Brother In Need (79946, niv. 40, min 35) : Katherine la Pure, cathédrale de Hurlevent 48.6, 49.1 → trouver **Aeonas** dans la chambre du fond de la Cathédrale. Bien écouter tout le dialogue de Katherine sur Aeonas avant de partir (sinon blocage rapporté).
  - By The Light's Grace (79963) : soigner Aeonas (jusqu'à pleine vie, rapport joueurs).
  - Aeonas the Vindicated (79970) : récompense **Pauldrons of Vindication** ; la chaîne continue jusqu'à « Materials of Significance » (Maraudon, BRD).
  - Préalables : chaîne de l'orbe étrange de Sombrivage (A Strange Artifact 78088 → Advice From Stormwind 78089 → A Second Opinion 78090 → Earning Your Salt 78091 → It Must Be Destroyed 78092 → Return to Delgren 78093 → Battle at the Mannoroc Coven 96438 → The Broken Hammer 79939 → A Lost Brother 79940 → Orders from the Grand Crusader 79945).

---

## 8. Cité de Dalaran (City of Dalaran) – nouveau donjon

- **Nom FR** : « Cité de Dalaran » **[V2 addon FDJ + Kami]**. EN : City of Dalaran. Noms FR des boss (Kami, via Wowhead FR) = ceux du tableau ; clé = « Clé des égouts de Dalaran ».
- **Niveaux** 28-35, niv. mini 28 **[V2 addons + Warcraft Tavern]** ; Blizzard annonce **28-33** **[≠]**. 5 joueurs.
- **Hotfixes** : 19/11 : « Shade of the Archmage should no longer despawn immediately upon entering combat » ; 1/12 : le levier de la grille des égouts ne reste plus inactif longtemps **[Blizzard]**.
- **Raccourci** : à gauche après le pont, une **porte verrouillée** saute la majeure partie du donjon **[1S Warcraft Tavern]**.
- **Bonus Horde** : Heart of Disruption ouvre aussi le **Dalaran non instancié** (gardes neutres pour la Horde) **[1S web]** ; la Horde entre côté **Sépulcre** (Forêt des Pins-Argentés ≈ 69.3, 45.6, rive du lac), là où se tient l'Image de Modera (68.6, 45.2 sur la carte des Pins-Argentés) **[V2 web + Polestar]**.
- **Concept** : la ville des mages restaurée devient un donjon. On entre par les **égouts** et les **Entrailles (Underbelly)**, puis on traverse les rues jusqu'à la **Citadelle pourpre** **[1S FDJ]**.
- **Entrée** : Montagnes d'Alterac, bord du lac Lordamere. Grille des égouts ≈ 8.5, 59.3 (FDJ, Polestar 8.8, 59.6) ; ForeverGuides indique aussi 15.0, 66.0 ; Polestar donne l'accès Alliance 14.7, 63.0 **[≠ mineur]**.
- **Accès / clé** :
  - **Horde** : la grille exige la **Dalaran Sewer Key** (objet 277507), donnée à l'acceptation de **Heart of Disruption** (96984). **Garder la quête dans le journal jusqu'à être entré**. Une seule clé ouvre pour le groupe **[V2 Polestar + FDJ + RXP]**.
  - **Alliance** : peut entrer **sans clé** par le tuyau d'égout de la boutique **Cantrips & Crows**, ou par la grille en ayant la clé de sa quête Heart of Disruption (92458) **[1S Polestar]**.
- **Ordre physique** (RXP Horde) **[D]** : égouts → Entrailles (Rexxie Copperclutch près de l'entrée ; Atrexis au cercle rituel ; Lyn dans la petite salle après Atrexis) → tuyau est + échelle vers la ville → rues (Anomalie arcanique, Ancien gangrené, Dévoreur de mana, Énigme arcanique, Sentinelle instable) → parler au PNJ au sommet de la Citadelle pourpre pour entrer dans le **Salon pourpre** → Ombre de l'archimage.
- **Astuce de sortie Horde (RXP)** : re-entrer dans le portail puis quitter le groupe : téléportation à Moulin-de-Tarren après 60 s **[1S]**.

### Boss

| Boss (FR / EN) | Niv. | Stratégie (sources locales) | Butin (taux ForeverGuides) |
|---|---|---|---|
| Atrexis le Chevalier de la tombe / Atrexis the Grave Knight | 29 | Cercle rituel des Entrailles, entouré de nécromanciens du Kirin Tor et de squelettes qui se relèvent. **Désarme** **[1S FDJ]** | Bonebinder's Signet 35 %, Graveweave Bindings 36 %, Gravespike Repeater 29 % |
| Lyn l'Ignoré / Lyn the Ignored (caché) | – | Boss secret, invoqué avec le **Tome of Dalaran** au cercle d'invocation des Entrailles. Le tome : prendre le **Black Tome** sur la table en haut des escaliers derrière Arugal (Donjon d'Ombrecroc), l'utiliser sur l'**Ambermill Leyline Focus** (cristal bleu près de l'archimage Ataeric, mairie d'Ambermill) **[1S Polestar]** | Bonepile Gaze 35 %, Cartilage Shapers 35 %, Tendonscraper Dagger 30 % |
| Anomalie arcanique / Arcane Anomaly | 30 | Terrasse ronde dans les rues. Arcane Bolt + **Focal Blast = rayon frontal qui tourne : tout le groupe derrière lui** **[V2 FDJ + Warcraft Tavern]** | Ephemeral Grips 33 %, Runemender's Seal 35 %, Mana-Warped Chain Shirt 32 % |
| Ancien gangrené / Fel Ancient | 32 | Tréant gangrené au milieu de Suffused Treants. Après la mort : ramasser la **Fel Infused Blossom** (quête A) **[1S FDJ]** | Felbough Arm 28 %, Blightleaf Rope 36 %, Garb of Fallen Felbark 36 % |
| Dévoreur de mana / Mana Devourer | 31 | – | Slitherwrap Girdle 33 %, Spine of the Devourer 32 %, Manascale Treads 35 % |
| Énigme arcanique / Arcanic Enigma (élémentaire de mana) | 30 | Cible de la quête A « Power Overwhelming » | Drape of Shifting Energy 37 %, **Violet Sorcerer's Robes** 33 %, Wand of Mana Concentration 30 % |
| Sentinelle instable / Unstable Sentinel | 31 | Golem arcanique près du Magus Commerce Exchange, avec des Angry Tomes. **Malfunction touche tout le monde à 25 m** **[1S FDJ]** | Guardian's Dualblade 36 %, Unstable Crystalline Shoulderpads 33 %, Refractory Scaleguards 30 %, Blueprint: Spinning Wheel 10 % |
| Âme en peine de mana / Mana Wraith | – | Rencontre sans butin listé ; Warcraft Tavern ne la compte pas (8 boss), Kami oui (9) **[≠]** | – |
| Ombre de l'archimage / Shade of the Archmage (final) | 33 | Salon pourpre de la Citadelle. **Bounding Mana** = projectile qui rebondit : ne pas se tenir dans la ligne de la cible ; **Polymorph de masse** sur le groupe (prévoir de quoi briser le contrôle : bijou PvP, Volonté des Réprouvés…) ; **Evocation** quand elle n'a plus de mana = fenêtre de DPS ; **se réinitialise si quelqu'un quitte la salle** **[V2 FDJ + Warcraft Tavern]** | Ponderous Orb 32 %, Archmagister's Faceted Pendant 32 %, **Violet Sorcerer's Mantle** 33 %, Blueprint: Arcane Salvager 7 %, Arcane Mote (quête) |

- **Set « Violet Sorcerer's Vestments »** (tissu, niv. 27, 5 pièces) **[1S Itemsets]** : Mantle (Ombre de l'archimage), Robes (Énigme arcanique), Leggings, Sandals, Wraps (trash : Dark Caster, Kirin Tor Necromancer, Fallen Mage). Bonus : 2 p +5 résistance Arcanes · 3 p +10 Esprit · 4 p « Violet Meditation » (texte non trouvé) · 5 p chance, quand un sort inflige des dégâts, d'invoquer un élémentaire arcanique qui combat pour vous.
- **Trash** : Guardian's Emblem, Construct's Grips (Fragmented Sentry), Arcane Remnant Leggings, Roused Nature Footwraps, Suffused Bindings, Tattered Kirin Tor Cloak, City Guard's Tarnished Blade.

### Quêtes Horde (chaîne d'accès)

| Ordre | Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif | Récompense / XP |
|---|---|---|---|---|---|---|
| 1 | Prison Break In / L'invasion de la prison | 544 | 34 (30) | Magus Wordeen Voidglare (FR : Toisevide), Moulin-de-Tarren (Hautebrande 61.5, 20.8) | Camp d'internement de Lordamere : 4 traîtres réprouvés, artefacts de pierre de sang (Darkmar au 2ᵉ étage, tuer Belamoore avant) | 3 300 XP, 65 pa |
| 1 bis | Key to the City / Clé de la ville | 93680 | 33 (30) | même PNJ | Clé crasseuse au sol dans le bâtiment ouest du camp | – |
| opt. | Stone Tokens → Bracers of Binding | 556 → 557 | – | Keeper Bel'varil, Moulin-de-Tarren 61.5, 20.9 | Humanoïdes du camp | optionnel, pas requis |
| 2 | Dalaran Patrols / Les patrouilles de Dalaran | 545 | 35 (30) | Voidglare | 6 invocateurs + esclaves élémentaires (Alterac) | 2 050 XP, 25 pa |
| 3 | Blood in the Streets / Du sang dans les rues | 92434 | 34 (30) | Voidglare | Trouver l'entrée par la rive du lac Lordamere → Image de l'archimage Modera | 270 XP |
| 4 | **Heart of Disruption / Cœur de la perturbation** | 96984 | 33 (30) | Image de l'archimage Modera, rive du lac (≈ Alterac 14.3, 59.6) | **Donne la Dalaran Sewer Key**. Arcane Mote sur l'Ombre de l'archimage. Rendre à Voidglare | au choix Battle Spaulders, Enchanted Sandals, Striking Staff ; 9 400 XP |
| 5 | Shrewd Negotiations | 97287 | – | Voidglare | Parler à l'archimage Celindra (Alterac 14.2, 60.0) | FR non trouvé |

Autres quêtes Horde :

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|
| The Grave Knight / Le Chevalier de la tombe | 96986 | 33 (24) | Melisara, Moulin-de-Tarren 62.5, 20.6 | Tuer Atrexis | 1 po ; Gravewalker Boots / Undead Knight's Bracers | 9 400 |
| Opportunistic Education / Éducation opportuniste | 96987 | 33 (24) | Rexxie Copperclutch (FR : Pincentime), **dans** le donjon près de l'entrée des égouts | « The Founding of Dalaran » : grande bibliothèque ronde, quartier nord-ouest (bibliothèque de la Silver Enclave, après la salle des portails) | 2 objets (noms non résolus) | 9 400 |
| Source of Power / Source de pouvoir | 96988 | 33 (24) | Docteur Martin Felben, Fossoyeuse 46.5, 74.1 | 6 Cracked Sentry Cores sur les constructs (peut demander 2 passages) | Unstable Power Core / Construct Cloak | 9 400 |

### Quêtes Alliance

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|
| An Alarming Request / Une requête alarmante | 92432 | 33 (30) | Émissaire Jacques, Austrivage (Hautebrande 48.3, 60.0) | Aller voir l'Image de Modera | – | 650 |
| Heart of Disruption / Cœur de la perturbation | 92458 | 33 (30) | Image de Modera | Arcane Mote (Ombre de l'archimage) ; donne aussi la Sewer Key | Spellguard Pauldrons / Renewing Footpads / Defender of Dalaran ; Kirin Tor +100 | 9 400 |
| Starving Arcane / Arcanes affamées | 92457 | 33 (24) | Image de Modera | 8 Seeking Remnants, 8 Saturated Remnants, 8 Mana Echoes (souvent **pas assez de mobs en 1 passage**) | Fallen Guard's Pendant / Arcane Infused Rod ; Kirin Tor +100 | 9 400 |
| Power Overwhelming / Puissance accablante | 92489 | 33 (24) | Grand sorcier Andromath, tour des mages de Hurlevent 48.8, 87.6 | Tuer Arcanic Enigma | 1 po ; Violet Sash / Runebound Gloves | 9 400 |
| A Green Sample / Un échantillon vert | 92456 | 33 (24) | Shylamiir, Hurlevent 31.3, 62.9 | Fel Infused Blossom (au sol après l'Ancien gangrené) | Vine Pruner's Cloak / Thorn Protecting Girdle | 9 400 (≠ FDJ 3 950) |

### Conseils de groupe
- Prendre toutes les quêtes avant (chaîne Horde longue : prévoir le camp de Lordamere à 30-34).
- Starving Arcane et Source of Power peuvent demander un 2ᵉ passage : les abandonner si le groupe ne refait pas.
- Ombre de l'archimage : personne ne sort de la salle pendant le combat.

---

## 9. La cité Submergée (The Drowned City) – nouveau donjon

- **Nom FR** : « La cité Submergée » **[V2 addon FDJ + Kami (infobulle client FR)]** ; wow.gg/fr écrit « La Cité engloutie » **[≠, moins fiable]**. EN : The Drowned City (ville troll gurubashi d'**I'lalai**).
- **Niveaux** 35-42, niv. mini 35 **[V2 addons + Warcraft Tavern]** ; Blizzard : **35-40** **[≠]**.
- **Entrée** : au large de la Vallée de Strangleronce, à l'ouest de Grom'gol, **sous l'eau** (plonger, grotte Sunken Hollow) : 21.3, 27.8 ; pierre de rencontre 21.8, 27.8 **[V2 ForeverGuides + FDJ + Warcraft Tavern 21.4, 27.9]**. Aucune clé. Dedans : cliquer des **Glowing Pearls** pour ouvrir la barrière ouest **[1S WT]**. Respiration aquatique utile **[1S WT]**.
- **Hotfixes** **[Blizzard]** :
  - 6/11 : portail d'instance réparé ; monstres qui se désengageaient corrigés.
  - 9/11 : les créatures faisaient ≈ 30 % de dégâts de trop : corrigé. Deathless Marrow allégé : PV des créatures −25 %, Fireball du Deathless Sorcerer −25 %, Charge du Deathless Watcher −50 %, Shield Slam du Deathless Guardian ≈ 2× moins fréquent.
  - 13/11 : le trash réapparaît **2 h** après sa mort (au lieu d'1 h) → anti-farm.
  - 16/11 : Capitaine Lèveffroi n'est plus insensible aux étourdissements ; Abyssal Bubble ne bloque/esquive/pare plus ; « Pyromancer » Braxton répond bien au combat.
- **Concept** : donjon **en plein air**, trolls et nagas dans les rues, épave de navire pirate, **la météo tourne en tempête avant le combat final** **[1S FDJ]**. Les aperçus de la BlizzCon appelaient le 2ᵉ boss « Zin'aka » **[1S FDJ]**.

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Stratégie (local) | Butin |
|---|---|---|---|---|
| 1 | Zul'Alai | 37 | Troll mort-vivant. **Monstrous Slam** (étourdit 3 s), **Rotted Strike** (à dissiper). **Sous 30 % : Undying Oath** (régénère, attaque plus vite) : garder les CD pour le finir vite **[V2 FDJ + WT]** | Bloodslash Axe, Oathbound Bracers, Berserker Shackles |
| 2 | Var'Taka | 38 | Chef naga (quête Horde). **2 prêtresses soigneuses (niv. 37) à interrompre ou contrôler** ; Cleave (tank face ailleurs) ; **Harpoon** qui attire un joueur **[1S WT]** | Harpoon of Command, Brinebelly Leggings, Priestess Cloak |
| 3 | Capitaine Lèveffroi / Captain Dreadrise | 38 | **Bulle de noyade (Embrine) sur un joueur : la détruire** ; **Waterbolt Volley à interrompre** ; étourdissable depuis le 16/11 **[1S WT + Blizzard]** | Dreadfrost Saber, Frosty Blunderbuss, Briny Sash |
| 4 | Moelle impérissable / Deathless Marrow (39) + adds Deathless Guardians/Sorcerers/Watchers | 39 | **Vagues de 3 nagas** ; **chaque add tué augmente de 20 % les dégâts subis par le boss** → tuer les adds d'abord, **Guardians en priorité** (étourdissements). Allégé le 9/11 **[V2 WT + Blizzard]** | (voir ligne suivante) |
| 5 | Élémentaire primitif / Primeval Elemental | 38 | Apparaît après la mort des trolls **Undying Offering** **[1S WT]** | Robe of the Drowned, Waterlogged Burial Shroud, Heart of the Primeval (bijou) |
| 6 | Min'loth le Serpent / Min'loth the Serpent (final) | 40 | Sorcier-docteur gurubashi, sous la tempête. **2 phases** ; en **forme de serpent** : **Poison Bolt Volley** sur tout le groupe (soins de groupe, dissipation poison) + **Fear** (totem de séisme, Volonté des Réprouvés) **[1S WT]** | Maw of Min'loth (bouclier), Serpentbane Crown, Ritual-Binder's Gloves ; **Ancient Gurubashi Idol** (« le prêtre le plus puissant ») **[D]** |
| R | Gill | 38 | Rare | Gill's Gills (bijou), Tidebound Dagger |
| R | Umbra | – | Rare | Deep-Dweller's Grips, Umbral Scaled Belt |
| R | « Pyromancien » Braxton / "Pyromancer" Braxton | – | Rare | Pyromancer's Baton, Flamestarter's Signet |

Butin par boss : ForeverGuides (index par ordre de boss) ; 3 objets par boss, **26,7 à 42,5 %** chacun (taux bêta Wowhead via Kami) **[V2 sur les objets]**. Les rares sont absents du relevé client de Kami **[≠]**. **Linken's Boots of Iron** : 0,3-1,5 % sur les 6 boss, pas rentable à farmer (Kami). Trash : Depth-Risen Leggings, Deep Flora Bindings, Deathcrawler's Chest, Skin-Flayed Footguards, Waterlogged Shoulderpads, Risen Sentry's Links, Corroded Handguards, Touch of the Depths, Sword of Dismemberment, Resurged Axe.

### Tablettes d'I'lalai (quêtes de calque, Horde et Alliance)
1. Première : en bas des escaliers après le 1ᵉʳ boss, à gauche.
2. Deuxième : à côté de Var'Taka.
3. Troisième : dans la zone du capitaine Lèveffroi.
4. Quatrième : à côté de Min'loth. **[V2 FDJ + QuestUpdates]**

### Quêtes Horde

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Préalables | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| The Drowned City / La cité Submergée | 95775 | 40 (30) | Kin'weelay, camp Grom'gol (STV 32.2, 27.7) | The Vile Reef 629 → The Gurubashi Legends of Old 95748 → Locating the Lost City 95770 | Calques des 4 tablettes | – (suite) | 8 450 |
| A Tale Spun Around the Fire | 96078 | 40 (30) | Kin'weelay | 95775 | Apporter les calques à Maître Gadrin, Sen'jin (Durotar 55.9, 74.8) | au choix Ceremonial Mallet / Sacrificial Sword / I'lalai Flayer ; 35 pa | 2 350 |
| The Only Good Brinescale... / Le seul bon Écaille-de-mer… | 95776 | 38 (30) | Commandant Aggro'gosh, Grom'gol 32.1, 28.8 | Enemies in the Water 95773 **et** Locating the Lost City 95770 rendues | Tuer Var'Taka | 1 po 30 ; Tidesoaked Leggings / Naga Priestess's Mantle | 9 500 |
| Ancient Gurubashi Idol / L'idole des anciens Gurubashi | 96774 | 40 (30) | Mazu'kon, nord-ouest de Mulgore 32.5, 20.6 | – | Idole sur « le prêtre le plus puissant » | 1 po ; Earthen Ring +300, Sombrelances +150 | 8 800 |

Chaîne préalable : The Vile Reef / Le Récif infâme (629, Kin'weelay, 2 850 XP) → The Gurubashi Legends of Old (95748, 3 150 XP, 50 pa) → Locating the Lost City / À la recherche de la cité perdue (95770, explorer le Récif infâme, 3 150 XP, 50 pa) + Enemies in the Water / Des adversaires sous les flots (95773, 10 Brinescale Tridents, Aggro'gosh, 2 850 XP).

### Quêtes Alliance

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|
| Take Two With Water / Cap sur les eaux troubles | 95787 | 40 (30) | Maître des traditions Dibbs, Austrivage (Hautebrande 50.4, 57.1) | Calques des 4 tablettes | 1 po 50 | 8 450 |
| Magics of the Drowned City / Les magies de la cité Submergée | 95788 | 40 (30) | Dibbs | 5 I'lalai Fetishes (trolls) | – | 8 450 |
| Findings for the Explorer's League | 95799 | 40 (30) | Dibbs | Traductions à l'historien Karnik, Forgefer 77.1, 11.7 | Ancient Voodoo Pouch / Intrepid Explorer's Chainmail ; 35 pa ; Hurlevent +75, Forgefer +50 | 2 350 |
| The Web of Magic | 95798 | 40 (30) | Dibbs | Fétiche à Abra Cadabra, Dalaran (Alterac 12.1, 70.6) | Rune-Etched Epaulets / Apprentice Sorcerer's Slacks ; 35 pa ; Hurlevent +75 | 2 350 |
| Ancient Gurubashi Secrets / Les secrets des anciens Gurubashi | 97130 | 40 (34) | Archimage Timear, Dalaran, ancien emplacement du Fort pourpre (Alterac 15.5, 74.0) | Idole gurubashi | 50 pa ; Kirin Tor +300, Hurlevent +150 | 10 450 |

Chaîne préalable Alliance : The Second Rebellion 203 + Bad Medicine 204 (Sergent Yohwa, camp rebelle STV 37.9, 3.3) → Kurzen's Mystery 207 → Troll Witchery 205 (Frère Nimetz 37.8, 3.5) → An Acquaintance in Southshore 95786 (vers Dibbs) **[V2 Polestar + ForeverGuides]**.

### Quêtes neutres (Baie-du-Butin)

| Quête (EN / FR) | ID | Niv. (min) | Donneur | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|
| Shady Saltseers / Sel-augures véreux | 95789 | 40 (33-34) | Krazek, Baie-du-Butin (STV 26.9, 77.2) | 10 Voodoo-Infused Artifacts (pirates sel-augures) | 1 po ; Rusted Troll War Belt / Saltseer's Helm ; Baie-du-Butin +100, Cabestan/Gadgetzan/Long-guet +50 | 10 450 |
| The Saltseer Captain / Le capitaine sel-augure | 95791 | 40 (33-34) | Krazek | Capitaine Lèveffroi + 3 Saltseer Coroners | Mutinous Cuffs / South Seas Shroud ; mêmes réputations | 10 450 |

---

## 10. Souilles de Tranchebauge (Razorfen Downs)

- **Niveaux** 37-46 (niv. mini 34) **[V2]**. Pas de clé.
- **Entrée** : sud des Tarides, 49.0, 93.9 (ForeverGuides) / 49.8, 93.0 (Polestar). Le labyrinthe de ronces extérieur contient Myriam Moonsinger et l'ambassadeur Malcin.
- **Changements Forever** : nouveaux objets Decaying Flesh Bands (Pestegueule), Abomination Chain (Glouton), Coldbringer Spine (Amnennar), Purified Ring (choix des quêtes Bring the End / Bring the Light), Cultist's Chestguard (choix d'An Unholy Alliance) ; nouvelle quête **The Coldbringer's Eye** (les deux factions) **[V2]**.

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|---|
| 1 | Tuten'kash | 40 | Araignée. **Sonner le gong** sur la Spirale des épines pour l'invoquer (vagues d'araignées avant lui) **[V2 FDJ + Classic]**. Poison/toile **[Classic]** | Silky Spider Cape, Carapace of Tuten'kash, Arachnid Gloves |
| 2 | Pestegueule le Pourrissant / Plaguemaw the Rotting | 40 | Apparaît pendant l'événement de l'idole (quête 3525) **[1S Polestar]** | Swine Fists, Plaguerot Sprig, **Decaying Flesh Bands** |
| 3 | Mordresh Œil-de-feu / Mordresh Fire Eye | 39 | Salle au tas d'os et aux crânes flottants. Lanceur de feu : interrompre **[Classic]** | Mordresh's Lifeless Skull, Glowing Eye of Mordresh, Deathmage Sash |
| R | Groinfendu / Ragglesnout | 37-40 | Rare près du sommet | X'caliboar, Savage Boar's Guard, Boar Champion's Belt |
| 4 | Glouton / Glutton | 40 | Sur le chemin après Mordresh. Enrage à bas PV **[Classic]** | Glutton's Cleaver, Fleshhide Shoulders, **Abomination Chain** |
| 5 | Amnennar le Porte-froid / Amnennar the Coldbringer (final) | 41 | Sommet. Nova de givre, invoque des **Frozen Spectres** à certains seuils : les tuer vite **[Classic]** | Robes of the Lich, Icemetal Barbute, Deathchill Armor, Bonefingers, Coldrage Dagger, **Coldbringer Spine** ; Skull of the Coldbringer (quête H) |

### Quêtes

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| A Host of Evil / L'hôte du mal | 6626 | 35 (28) | Les deux | Myriam Moonsinger, labyrinthe extérieur (Tarides 49.0, 95.0) | 8 Razorfen Battleguard, 8 Thornweavers, 8 Death's Head Cultists **dehors** | 75 pa | 8 200 |
| Scourge of the Downs / Le Fléau des Souilles | 3523 | 37 (32) | Les deux | Belnistrasz, **dans** le donjon | Lui parler / rendre la pierre de vœu | – | 675 |
| Extinguishing the Idol / L'extinction de l'idole | 3525 | 37 (32) | Les deux | Belnistrasz | **Escorte** jusqu'à l'idole et protéger pendant le rituel (vagues de morts-vivants), puis cliquer le brasero. **Tout le groupe doit avoir fini 3523 avant de lancer** | Dragonclaw Ring | 10 100 **[≠ FDJ 4 250]** |
| Bring the End / L'anéantissement | 3341 | 42 (37) | H | Andrew Brownell, Fossoyeuse 74.0, 33.0 | Crâne d'Amnennar | Amberglow Talisman / **Purified Ring** (+ Vanquisher's Sword listé en plus) | 9 050 (Polestar 9 321) |
| Bring the Light / Apportez la Lumière | 3636 | 42 (39) | A | Archevêque Benedictus, Hurlevent 50.2, 45.6 | Tuer Amnennar | idem | 10 200 (Polestar 10 506) |
| An Unholy Alliance / Une alliance impie | 6522 → 6521 | 36 (28) | H | Petit parchemin sur Charlga Razorflank (Kraal) → Varimathras | Tête de l'ambassadeur Malcin, dans les tentes du labyrinthe **avant** le portail | Skullbreaker / Nail Spitter / Zealot's Robe / **Cultist's Chestguard** ; 20 pa | 7 350 |
| **The Coldbringer's Eye** (nouveau) | 96773 (A) / 97196 (H) | 41 (34) | A / H | A : Archimage Lan'dalock, Dalaran (Alterac 15.3, 73.9) ; H : Sutara Plainstalker, Mulgore 34.5, 23.0 | Objet « The Coldbringer's Eye » | 55 pa ; H : Pitons-du-Tonnerre +150, Earthen Ring +300 | 8 600 |

- **Web** : Warcraft Tavern : « not much is different », butin et récompenses mis à jour, boss identiques à Classic. Hotfix 17/11 : **Agamaggan's Blood** n'est plus une quête de donjon, elle se fait dans la zone élite **à l'extérieur** des Souilles **[Blizzard]**. C'est ici que les joueurs ont constaté l'XP nulle après le hotfix anti-boost du 13/11 (monstres niv. 34 trop bas pour des 46).

### Conseils
- Faire A Host of Evil et la tête de Malcin dehors avant d'entrer.
- Avec un joueur de 47+ dans le groupe, les trash les plus bas (34-35) peuvent ne plus donner d'XP à personne (règle des +12 niveaux) **[D]**.
- Escorte de Belnistrasz : un tank sur les vagues, ne pas laisser Belnistrasz mourir (échec).

---

## 11. Bastion Krol'dok (Krol'dok Stronghold) – nouveau donjon, Rives Claires

- **Nom FR** : « Bastion Krol'dok », zone « Rives claires » **[V2 addon FDJ + Kami]**. EN : Krol'dok Stronghold.
- **Niveaux** 40-47 (addons, Warcraft Tavern) ; **40-45** pour Blizzard (corrigé, d'abord annoncé 40-55), warcraft.wiki.gg et Method **[≠ ; 40-45 = officiel]**.
- **Entrée** : Rives Claires (Riverglades, carte 2548) 37.5, 37.3 **[V2 ForeverGuides + FDJ ; WT 37.5, 37.5 ; wiki 39, 39]** ; grotte à l'ouest des portes du fort ; « nord des Rives Claires, sur la colline au-dessus de Sunnyglade » **[1S FDJ]**. **Monture utilisable à l'intérieur** **[1S WT]**.
- **Pas de clé pour entrer** ; les quêtes sont derrière de **longues chaînes** (voir plus bas). XP totale des quêtes du donjon : **Alliance 54 300, Horde 37 350** ; durée d'un clear : **40-50 min** **[1S Method 19/11]**.
- **Hotfixes** : aucun sur l'instance ; seulement dans la zone (ex. 25/11 : « Smash » du Twilight Enforcer fortement réduit) **[Blizzard]**.
- **Krol'dok Ogre Key** : lâchée par Mugg (≈ 9 % selon un guide brésilien), **fonction inconnue** **[1S]**.
- **Concept** : forteresse d'ogres (outrunners qui enlèvent des voyageurs), ateliers, campements, passages intérieurs gardés, chants étranges la nuit (Marteau du crépuscule) **[1S FDJ]**.
- **Krol'dok Compound Key (objet 267089)** **[V2 Polestar + FDJ]** :
  - **Tunk**, près de la forge à côté de la Marchande de guerre Ashka, lâche le **Krol'dok Moulding** (qui lance la quête Krol'dok Moulding : 94973 H → Kreza Darkthorn ; 94980 A → Alphonse Dumas ; 3 300 XP, 55 pa).
  - Puis **Key Ingredients** (94974 H : Kreza Darkthorn, Rog'mar 59.8, 46.0 ; 94981 A : Alphonse Dumas, Fort de Farholde 64.4, 82.0) : apporter **4 Thick Leather + 12 Iron Bars** → la clé. 3 300 XP, 55 pa.
  - Effet : ouvre le passage vers la **zone haute** = **raccourci vers le dernier boss**. Optionnel.

### Stratégies des boss (Warcraft Tavern + Method + wiki + guided.news concordent sur noms et ordre ; mécaniques surtout WT/Method)

1. **Grox** : **Force Compliance** appelle les **Redridge Prisoners** → nettoyer la zone des prisonniers avant le pull ; **Bloodlust** ; **Knockdown** 2 s sur le tank.
2. **Zarmok** : **patrouille**. **Rending Whirl** = dégâts de zone sur la mêlée (moins de mêlée = plus facile), charges, **Enrage à 30 %** (garder les CD).
3. **Ashka** : loups **Snarlfang** et **Terrorhowl**. **« Command: Kill! »** fixe un loup sur un joueur au hasard (Bénédiction de protection retire la fixation) ; **Fear de groupe** → nettoyer les **Twilight Peons** autour avant, sinon le Fear les fait venir. **Tuer les loups d'abord**.
4. **Nar'gurk** : adds **Twilight Warlocks** et **Shadowhide Curseweavers**. **Convert** = contrôle mental d'un joueur jusqu'à ce qu'il tombe à 50 % PV **[V2 WT + Method]** ; **Shadow Bolt Volley** (interrompre). Les adds tués avant un wipe ne reviennent pas.
5. **Boss Kof / Bossman Toof** (optionnel) : épreuve d'endurance sur **deux ponts** ; se déclenche en engageant 2 Centurions ; des **Brutes arrivent en continu** ; **2 chamans lui lancent Bloodlust : les tuer en premier**.
6. **Overlord Mugg** (final) : gardé par 2 Centurions. **Mugg's Fury** = change d'arme (masses puis maillets) ; **Crushing Slam** = saute sur un joueur à distance + repoussement → les distances s'écartent les uns des autres. Ouvrir avec Cri démoralisant / Rugissement démoralisant + Coup de tonnerre.

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Butin (taux de drop ForeverGuides) |
|---|---|---|---|
| 1 | Brise-esclave Grox / Slavecrusher Grox | 42 | Resistance Breaker Spaulder (maille) 29 %, Chain of Binding (ceinture maille) 36 %, Slavecrusher Scepter (masse 1M) 35 %, Blueprint: Expert Campfire |
| 2 | Commandant du Crépuscule Zarmok / Twilight Commander Zarmok | 43 | Zarmok's Plated Signet 33 %, Shadowlight Athame (dague MP) 32 %, Shadecaster's Leggings (tissu) 33 % |
| 3 | Marchande de guerre Ashka / War Handler Ashka (« Handler Ashka ») | 43 | Bloodied Gutslicer (épée 2M) 40 %, War Handler's Gaze (casque cuir) 33 %, Worgbinder's Treads (bottes plaque) 27 % |
| 4 | Nar'gurk | 44 | Chain of the Corruptor (cou) 36 %, **Krol'dok Warplate Chest** 27 %, **Krol'dok Warplate Helmet** 30 % ; Tome of Twilight (quête) |
| 5 | Suzerain Mugg / Overlord Mugg (« Overseer Mugg ») – final | 45 | Emblem of Slamming (bijou) 20 %, Mugg's Jabber 22 % et Mugg's Crosser 24 % (pugilats 1M), Strongly Scented Hood (tissu) 29 % ; Eye of Mugg (quête) |
| opt. | Boss Kof / Bossman Toof | 42 | Toofbreaker (masse 1M) 33 %, Big-Belly Belt (tissu) 34 %, Band of Bossman 33 % |
| R | Kroog | 41 | Rare : Black Horn Necklace, Kroog's Backscratcher |
| PNJ | Tunk | – | Krol'dok Moulding (clé) |
| PNJ | Zalfan Moonshadow | – | Bien-né du Marteau du crépuscule, après Tunk, sur le chemin du pont (quête Alliance) |

Noms : « **War Handler Ashka** » et « **Overlord Mugg** » sont les bons (FDJ, DBM, WT, Method, wiki) ; ForeverGuides écrit « Handler » / « Overseer » (données anciennes) **[V2]**. Ordre web : Grox → Zarmok → Ashka → Nar'gurk → Toof → Mugg. Bloodied Gutslicer : Ashka (ForeverGuides, FDJ, wiki, Method) vs Zarmok (WT) **[≠, Ashka majoritaire]**. Noms FR client (Kami) : Brise-esclave Grox, Commandant du Crépuscule Zarmok, Nar'gurk ; Ashka, Mugg et Toof non confirmés par Kami (FDJ : « Marchande de guerre Ashka », « Suzerain Mugg », « Boss Kof » **[1S]**).

- **Trash** : Ogre Magi's Mantle, **Krol'dok Warplate Pauldrons / Gauntlets / Legplates**, Outrider's Gloves, Stretched Footpads, Twilight Enforcer's Legs, Guise of Battle, Supreme Smasher, Shadow-Seer Orb.

### Set « Krol'dok Battlegear » (plaque, niv. 40, 5 pièces) **[1S ForeverGuides_Itemsets ; pièces V2 avec FDJ]**
| Pièce | Source |
|---|---|
| Krol'dok Warplate Helmet | Nar'gurk (30 %) |
| Krol'dok Warplate Chest | Nar'gurk (27 %) |
| Krol'dok Warplate Pauldrons | trash |
| Krol'dok Warplate Legplates | trash |
| Krol'dok Warplate Gauntlets | trash |

Liaisons : casque et torse (Nar'gurk) **liés quand ramassés** ; épaulières, jambières, gantelets (trash) **liés quand équipés** → achetables à l'HV **[V2 Method + wiki]**. Niveau requis 40-41, niveau d'objet 45-46 **[1S Kami]**. Nom FR du set : « Tenue de combat de Krol'dok » (provenance non établie) **[1S]**.

Bonus **[V2 ForeverGuides + Kami (infobulle client EN 13/11) ; Method concorde sans valeurs]** :
- 2 p : **+100 armure**.
- 3 p : **+5 défense**.
- 4 p (« Krol'dok Resolve ») : **chance, en bloquant, de se soigner de 14 à 23** (ForeverGuides : 18 ; une capture : 14-22) ; **soin doublé dans les Bastions (Strongholds) et les villes**.
- 5 p (« **Ogre Dominance** ») : **subir des dégâts a une forte chance de donner +1 Endurance pendant 30 s, cumulable 20 fois (temps de recharge 3 s)**.
- **Transformation en ogre à 20 cumuls** : rapportée par des joueurs, **absente de l'infobulle** ; Method la dit purement cosmétique **[1S]**.
- Usage : set de **tank guerrier/paladin** 40-50 **[D]**.

### Quêtes

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (x, y Rives Claires) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Eye of Mugg / L'œil de Mugg | 94968 | 45 (40) | H | Krom'rosh, Rog'mar 59.3, 45.6 | Eye of Mugg (Mugg) | 1 po 30 ; au choix Rock on Stick / Bigger Rock on Bigger Stick / Stick No Rock | 11 500 |
| Tome of Twilight / Tome du Crépuscule | 94972 | 44 (39) | H | Tran'gul, Rog'mar 59.5, 44.1 | Tome of Twilight (Nar'gurk) | Indoctrinated Choker / Convert's Bindings | 11 050 |
| A Token of Vengeance / Un gage de vengeance | 94975 | 42 (38) | H | Da'grosh, Twilight's Shroud 33.4, 38.0 | 15 Cultist Ears (Marteau du crépuscule) | Semblance of Twilight | 8 200 |
| Eye of Mugg / L'œil de Mugg | 94982 | 45 (40) | A | Commandant Demar Brant, Fort de Farholde 66.6, 81.0 | Eye of Mugg | 1 po 30 ; mêmes armes au choix ; Brotherhood of the Horse +150 | 11 500 |
| Tome of Twilight / Tome du Crépuscule | 94984 | 44 (39) | A | Ashe Amberhall, Fort de Farholde 66.7, 81.1 | Tuer Nar'gurk, Tome | Twilight Initiate's Belt / Torn Cultist Cloak ; BotH +150 | 11 050 |
| Twilight Mementos / Souvenirs du Crépuscule | 94983 | 42 (38) | A | Sergent Riftan, Farholde Lookouts 30.6, 49.1 | 8 Twilight Bangles | BotH +150 | 10 200 |
| Curios of Curiosity | 94998 | 42 (38) | A | Ashe Amberhall → Melanie Sable 66.2, 83.2 | Satchel of Mementos | Curio-Adorned Necklace ; 55 pa ; BotH +100 | 3 450 |
| Vengeance of the Highborne / La vengeance des Bien-nés | 96771 | 45 (37) | A | Ranath Nightstride, auberge de Dalaran (Alterac 17.8, 66.0) | Tuer Zalfan Moonshadow | 65 pa ; Kirin Tor +250, BotH +150 | 11 500 |
| Krol'dok Moulding + Key Ingredients | 94973/94974 (H), 94980/94981 (A) | 41 (38) | – | voir plus haut | Clé du raccourci | Krol'dok Compound Key | 3 300 + 3 300 |

**Chaînes préalables** **[V2 ForeverGuides + Polestar]** :
- **Horde (Eye of Mugg, Tome of Twilight)** : A Message in Blood 93786 + Food for the Taking 93787 (Krom'rosh) → Show Them How It's Done 94483 → Encroaching Twilight 94672 + Twilight Missives 94680 (Tran'gul) → Digging for Answers 94727 (Clubtoe 49.9, 47.1) → The Purple Ones 95417/95601 + Sickening Lights 95602 → Twilight No More! 95427 → Spread the Word 95418 → Land of Giants 95420 (Clugfist 64.4, 14.7) → Might Makes Right 95424 + Unworthy Champion 95425 → Clugfist's Decree 95428 → The Wayward Warrior 94744 (vers Da'grosh) → Carving a Path 94745 + Break Their Chains 94748 → Bring Me His Head 94768 → **It Is Time, Brother...** 95278 (Da'grosh → Krom'rosh) → 94968 / 94972. A Token of Vengeance 94975 s'ouvre après 94745/94748/94768.
- **Alliance** : Scraps of Knowledge 94879 (Ashe Amberhall) → The Western Front 94886 (Demar Brant → Sergent Riftan) → No Soldier Left Behind 94888 + Carving a Path 94889 → **Bring Me His Head 94890** → Eye of Mugg 94982 + Twilight Mementos 94983 (→ Lingering Essence 94997 → Curios of Curiosity 94998). Tome of Twilight 94984 : Curious Trinkets 94881 → A Small Favor 94907.

---

## 12. Uldaman

- **Niveaux** 41-51 (niv. mini 35) **[V2]**.
- **Entrée** : Terres ingrates. Entrée avant (site de fouilles nord) : 44.6, 12.1 (ForeverGuides) ; Polestar donne aussi 35.2, 11.0 et une entrée à 67.8, 44.4 (porte arrière, est) **[1S]**.
- **Staff of Prehistoria** : nécessaire pour ouvrir la salle d'**Ironaya** (autel). Combiner le **Shaft of Tsol** (Revelosh) et le **Gni'kiv Medallion** (coffre de Baelog). Une seule personne du groupe suffit **[V2 RXP + FDJ]**.
- **Changements Forever** : Obsidian Sentinel a maintenant une **table de butin** (Rock Sentinel Slicer, Dark Golem Breastplate, White Obsidian Wand, Axe of Lingering Dread) ; Ironaya donne Axe of Inevitable Ruin ; l'Ancien gardien des pierres Sandstorm Staff ; Archaedas Stone Keeper Spire ; nouvelles récompenses de quêtes (Guardian Staff, Restorer's Fine Gloves, Excavator Gauntlets, Doomcaller's Pants, Fists of Impending Doom, Charged Leather Bracers, Medal of Valor, 5 Greater Mender's Potion) **[V2 FDJ + Polestar]**.
- **Hotfix 23/11** : « The Obsidian Sentinel drops loot as intended » (avant, sa nouvelle table ne tombait pas) **[Blizzard]**. Warcraft Tavern : même plan et mêmes boss que Classic.

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|---|
| 1 | Revelosh | 40 | Grotte avant la salle d'Ironaya. Lanceur de foudre : interrompre **[Classic]** | Revelosh's Spaulders/Armguards/Boots/Gloves (enchantements aléatoires) ; **Shaft of Tsol** |
| 2 | Les nains perdus / The Lost Dwarves (Baelog, Eric « le Rapide », Olaf) | 41 | **Horde uniquement** (amicaux pour l'Alliance). Combat à 3 dans la Fouille 2 : contrôler/tuer Baelog (archer) en premier **[Classic]** | Baelog's Shortbow, Nordic Longshank, Worn Running Boots, Horned Viking Helmet, Battered Viking Shield, Olaf's All Purpose Shield |
| 3 | Ironaya | 40 | Salle des cartes, ouverte au **Staff of Prehistoria**. Coup qui projette (knock-up), Arcing Smash **[Classic]** | Stoneweaver Leggings, Ironaya's Bracers, Ironshod Bludgeon, **Axe of Inevitable Ruin** |
| 4 | Sentinelle d'obsidienne / Obsidian Sentinel | 42 | Près de l'entrée arrière, après Ironaya. Crée des **Obsidian Shards** : les tuer **[Classic]**. Donne l'Obsidian Power Source (quête mage) | **Rock Sentinel Slicer, Dark Golem Breastplate, White Obsidian Wand, Axe of Lingering Dread** (tout nouveau) |
| 5 | Ancien Gardien des pierres / Ancient Stone Keeper | 44 | Temple Hall. Tempêtes de sable mobiles : les éviter **[Classic]** | Cragfists, Rockshard Pauldrons, **Sandstorm Staff** |
| 6 | Galgann Martel-de-Feu / Galgann Firehammer | 45 | Fouille 3, après les nains Ombreforge. Nova de feu / Amplify flames **[Classic]** | Emberscale Cape, Flameseer Mantle, Galgann's Firehammer, Galgann's Fireblaster |
| 7 | Grimelok / Grimlok | 45 | Chef trogg dans la Chambre forte de pierre. Donne le **saphir** du collier | Grimlok's Tribal Vestments, Oilskin Leggings, Grimlok's Charge |
| 8 | Archaedas (final) | 47 | Chambre de Khaz'Mul ; **activer l'autel** pour le réveiller. Réveille des **gardiens de terre/de pierre** par vagues : un DPS dédié aux adds, le tank garde Archaedas **[Classic]**. Donne la source d'énergie du collier | Archaedic Stone, The Rockpounder, Stoneslayer, **Stone Keeper Spire** |

> ⚠ Hotfix du 15/12 : correction du bonus 4 pièces de Rock Sentinel Slicer (butin de la Sentinelle d'obsidienne, ligne 4), qui ne s'activait pas.

Butin trash notable (Classic) : Pendulum of Doom, Papal Fez, Legguards of the Vault, Beacon of Hope, Miner's Hat of the Deep, Ginn-su Sword, Stonevault Bonebreaker, Monolithic Bow, Shadowforge Bushmaster, Digmaster 5000, The Jackhammer, The Shoveler, Annealed Blade, Obsidian Cleaver, Earthen Rod, Excavator's Brand, Stonevault Shiv, Spaulders of a Lost Age, Skullplate Bracers, Energy Cloak, Adventurer's Pith Helmet, Spirewind Fetter, Unearthed Bands.

### Objets de quête : où ?
- Rubis du collier : Shadowforge Stash dans la salle de Galgann (ouvrir fait venir 2 ennemis). Saphir : Grimlok. Topaze : urne (Conspicuous Urn) dans la salle de Baelog/Olaf/Eric. Source d'énergie : Archaedas **[V2 FDJ + RXP]**.
- Tablet of Ryun'eh : Sealed Hall avant le portail (Terres ingrates ≈ 39.3, 18.8, coffre). Trésor Stoutarm : fin du hall commun nord (≈ 35.6, 23.5). Trésor Garrett : hall commun sud (≈ 34.2, 18.6). Urnes d'Agmond : de part et d'autre de la porte et sous les tentes avant la Fouille 1. Champignons magenta : près des feux, surtout dehors. Power Stones : nains Ombreforge dehors **[1S FDJ QuestUpdates]**.
- Discs of Norgannon : salle des cartes au-delà d'Archaedas ; parler d'abord au Stone Watcher.

### Quêtes Horde

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif / note | Récompense | XP |
|---|---|---|---|---|---|---|
| Badlands Reagent Run → Uldaman Reagent Run / Rechercher les composants à Uldaman | 2258 → 2202 | 39 → 42 (36) | Jarkal Mossmeld, Kargath (Terres ingrates 2.4, 46.2) | 12 Magenta Fungus Caps | 5 Greater Mender's Potion ; 55 pa | 6 750 |
| Reclaimed Treasures / Des trésors à recouvrer | 2342 | 43 (33) | Patrick Garrett, Fossoyeuse 62.5, 48.5 | Trésor de famille (hall commun sud, dehors) | 60 pa | 7 000 |
| Necklace Recovery → Take 2 → Translating the Journal (×2) → Find the Gems and Power Source → Deliver the Gems → Take 3 | 2283 → 2284 → 2318/2338 → 2339 → 2340 → 2341 | 41-44 (37) | Dran Droffers, Orgrimmar 59.4, 36.8 ; Jarkal Mossmeld | Collier brisé (drop dehors) → restes du paladin (dedans) → 3 gemmes + source | 2341 : Sombrelances +100 ; argent | 4 800 / 4 800 / 6 750 / 7 300 / 1 850 / 5 600 |
| Solution to Doom / La solution à la malédiction | 709 | 40 (30) | Theldurin l'Égaré, Terres ingrates 51.2, 76.7 | Tablet of Ryun'eh | Doomsayer's Robe / Doomcaller's Pants / Fists of Impending Doom | 6 150 |
| Power Stones / Les pierres de puissance | 2418 | 36 (30) | Rigglefuzz, Terres ingrates 42.4, 52.9 | 8 Dentrium + 8 An'Alleum | Energized Stone Circle / Duracin Bracers / Everlast Boots / Charged Leather Bracers | 3 500 |
| The Platinum Discs / Les Disques de platine | 2278 → 2280 → 2440 | 47 (40) | Disques de Norgannon (dedans) → Sage Truthseeker → Bena Winterhoof, PdT 46.7, 33.5 | Choix : Superior Healing Potion / Greater Mana Potion / Thawpelt Sack | 8 200 + 5 250 |

### Quêtes Alliance

| Quête (EN / FR) | ID | Niv. (min) | Donneur (x, y) | Objectif / note | Récompense | XP |
|---|---|---|---|---|---|---|
| The Lost Dwarves → The Hidden Chamber / Les nains perdus → La Chambre secrète | 2398 → 2240 | 40 (35) | Prospecteur Stormpike (FR : Foudrepique), Forgefer 74.6, 11.9 → Baelog (dedans) | Journal de Baelog, chambre secrète | Dwarven Charge / Explorer's League Lodestar / Guardian Staff | 6 850 |
| A Sign of Hope → Amulet of Secrets → Prospect of Faith → Passing Word of a Threat → An Ambassador of Evil → The Lost Tablets of Will | 720 → 721 → 722 → 723/724 → 725/726 → 762 → 1139 | 35-45 (35) | Carte froissée (Terres ingrates 53.0, 34.1) → Prospecteur Ryedol 53.4, 43.4 → Hammertoe Grez (fouille, dehors) 37.8, 10.6 → … → Conseiller Belgrum, Forgefer 77.2, 10.1 | Amulette d'Hammertoe (Magregan Deepshadow, dehors) ; Tablet of Will (dedans) | 1139 : Medal of Courage / Medal of Valor ; 1 po 30 | 1139 : 10 250 |
| Ironband Wants You! → Find Agmond → Murdaloc → Agmond's Fate | 707 → 738 → 739 → 704 | 37-42 (30) | Prospecteur Stormpike → Prospecteur Ironband, Loch Modan 65.9, 65.6 | 4 Carved Stone Urns (dehors) | Prospector Gloves / Restorer's Fine Gloves / Excavator Gauntlets | 5 000 |
| Badlands Reagent Run → Uldaman Reagent Run | 2500 → 17 | 39 → 42 (38) | Ghak Healtouch, Thelsamar 37.0, 49.3 | 12 Magenta Fungus Caps | 5 Greater Mender's Potion ; 55 pa | 6 050 |
| Reclaimed Treasures | 1360 | 43 (33) | Krom Stoutarm, Forgefer 74.4, 9.7 | Coffre du hall commun nord (dehors) | 60 pa | 6 300 |
| The Shattered Necklace → Lore for a Price → Back to Uldaman → Find the Gems → Restoring the Necklace (×2) | 2198 → 2199 → 2200 → 2201 → 2204 → 2361 | 41-44 (37) | Collier brisé (drop) → Talvash del Kissel, Forgefer 36.1, 3.8 (5 barres d'argent pour 2199) | Gemmes + source d'énergie | 2361 : Talvash's Enhancing Necklace ; Gnomeregan +200 | 5 800 / 2 450 / 4 450 / 6 300 / 1 650 / 5 600 |
| Solution to Doom, Power Stones | 709, 2418 | – | comme Horde | | | |
| The Platinum Discs | 2278 → 2279 → 2439 | 47 (40) | → Grand explorateur Magellas, Forgefer 69.7, 18.6 → Dinita Stonemantle 34.1, 60.5 | Mêmes choix | 8 200 + 5 250 |

### Quête de classe
- **Power in Uldaman / L'Énergie d'Uldaman (mage, 1956)** : Tabetha (Âprefange 45.9, 57.1). Obsidian Power Source sur la Sentinelle d'obsidienne. Chaîne : Return to the Marsh 1953 → The Infernal Orb 1954 → The Exorcism 1955 → 1956 → Mana Surges (Celestial Orb / Celestial Stave). XP 7 800.

---

## 13. Zul'Farrak

- **Niveaux** 44-54 (niv. mini 42) **[V2]**.
- **Entrée** : Tanaris nord-ouest, 38.7, 20.0 (ForeverGuides) / 39.8, 21.8 (Polestar). **Aucune clé pour entrer**.
- **Mallet of Zul'Farrak (objet 9240)** : sert à sonner le gong près du bassin sacré pour invoquer **Gahz'rilla** (optionnel) ; un seul maillet suffit pour le groupe. **Qiaga la Gardienne** (élite), au sommet de l'**Autel de Zul** (Hinterlands ≈ 48.9, 68.4), lâche le **Sacred Mallet** ; l'utiliser sur l'autel tout en haut de **Jintha'Alor** le transforme en Mallet of Zul'Farrak. Les deux lieux sont pleins d'élites **[V2 Polestar + RXP]**.
- **Changements Forever** : nouveaux butins sur Theka, Zum'rah, Nekrum, Sergent Bly, Velratha, Gahz'rilla, Ruuzlu et les rares ; nouvelles quêtes **The Witch Doctor's Head** (A) et **Zum'rah's Head** (H) ; récompenses ajoutées (Dank Shoulderpads, Magister Cowl) **[V2]**.
- **Taille du groupe** : Forever **limite l'entrée à 5 joueurs** (Classic acceptait un raid de 10) **[1S Kami, non confirmé Blizzard]**.
- **Hotfix 13/11** : les voleurs entraient dans la mauvaise version de ZF pendant « The Talisman of Kazdor » : corrigé **[Blizzard]**.
- Le guide Warcraft Tavern de ZF est **basé sur Classic** (instance fermée en bêta) : peu de vérification indépendante des mécaniques Forever.

### Boss (ordre habituel)

| Boss (FR / EN) | Niv. | Stratégie courte | Butin notable |
|---|---|---|---|
| Antu'sul | 48 | Fosse aux basilics (Sul'lithuz). **Tuer ses serviteurs quand il les appelle** **[1S FDJ]** | Vice Grips, The Hand of Antu'sul, Lifeblood Amulet, **Sang'thraze the Deflector** ; Spellshock Leggings (très rare) |
| Theka le Martyr / Theka the Martyr | 46 | Troll mort-vivant ; se transforme en scarabée (immunité physique temporaire) **[Classic]**. Première tablette Mosh'aru, Tablette de Theka (quête H) | **Theka's Last Breath** (bijou), **Sacrificial Chain Vest**, **Sandfury Pauldrons** |
| Sorcier-docteur Zum'rah / Witch Doctor Zum'rah | 46 | Cimetière : **des zombies sortent des tombes** quand on le tire ; tirer loin des tombes, tuer les adds en AoE **[V2 FDJ + Classic]** | Zum'rah's Vexing Cane, Jumanza Grips, **Blood Ritual Ring** |
| Hydromancienne Velratha / Hydromancer Velratha | 46 | Patrouille près du bassin et du gong. Tiare des abysses, 2ᵉ tablette Mosh'aru | **Deep Ritual Girdle, Zealot Plate, Wall of Water** |
| Gahz'rilla (optionnel) | 46 | Gong + Mallet. **Gel** de zone, Gahz'rilla Slam (projette en l'air) **[Classic]** | Gahz'rilla Fang, Gahz'rilla Scale Armor, **Hydra Leather Legs** ; écaille (quête) |
| Événement de la pyramide : Sergent Bly, Nekrum Mâchetripes, Prêtre des ombres Sezz'ziz | 45-47 | Libérer les prisonniers (Bly et sa bande) en haut des marches ; **vagues de trolls** sur l'escalier ; Nekrum + Sezz'ziz descendent à la fin. Puis parler à **Weegli Blastfuse** (ouvre la porte) et défier Bly pour la Divino-matic Rod **[V2 FDJ + Classic]** | Bly : **Arch of the Covenant, Farraki Kris, The Desert Rose** (bijou) ; Nekrum : **Undying Headdress, Desert Ziggurat Drape, Gutcutter Hatchet** ; Sezz'ziz : Bad Mojo Mask, Jinxed Hoodoo Skin/Kilt, Diabolic Skiver |
| Chef Ukorz Scalpessable + Ruuzlu / Chief Ukorz Sandscalp + Ruuzlu (final) | 48 / 46 | Sommet du temple, **un seul combat** contre les deux **[1S FDJ]** | Ukorz : Big Bad Pauldrons, The Chief's Enforcer, Ripsaw, Embrace of the Lycan, **Jang'thraze the Protector** ; Ruuzlu : **Sandfury Guillotine, Peacekeeper Wand**, Bloodletter Scalpel (très rare) |
| Rares : Sandarr Ravadune, Âme en peine poudreuse (Dustwraith), Zerillis | 45 | Dunes extérieures / pyramide | Sandarr : **Sandarr's Shoulders, Bloodsand Belt** ; Zerillis : **Dune Hacker**, Sandstalker Ankleguards ; Dustwraith : Desertwalker Cane, Mutilator |

- **Sul'thraze the Lasher** (épée 2M épique) = Jang'thraze (Ukorz) + Sang'thraze (Antu'sul) **[V2]**.

### Quêtes

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Gahz'rilla | 2770 | 50 (40) | Les deux | Wizzle Brassbolts, Salines (Mille pointes 78.0, 77.1) ; A : intro The Brassbolts Brothers 2769 (Klockmort Spannerspan, Forgefer 68.1, 46.3) | Gahz'rilla's Electrified Scale | Carrot on a Stick ; 75 pa | 14 200 (Polestar 14 626) |
| Tiara of the Deep / La tiare des abysses | 2846 | 46 (40) | Les deux | Tabetha, Âprefange 45.9, 57.1 (intro Tabetha's Task 2861 via les maîtres mages) | Tiare (Velratha) | Gemshale Pauldrons / **Dank Shoulderpads** + Spellshifter Rod ; 65 pa | 12 100 |
| Divino-matic Rod / Le bâtonnet divino-matic | 2768 | 47 (40) | Les deux | Ingénieur en chef Bilgewhizzle, Gadgetzan (Tanaris 52.3, 28.4) | Bâtonnet (Sergent Bly) | Masons Fraternity Ring / Engineer's Guild Headpiece / **Magister Cowl** ; Gadgetzan +200 | 12 600 |
| Scarab Shells / Les carapaces de scarabées | 2865 | 45 (40) | Les deux | Tran'rek, Gadgetzan 51.5, 26.7 (intro Tran'rek 2864 : Krazek, Baie-du-Butin) | 5 Uncracked Scarab Shells (salle de scarabées, chemin de droite) | 65 pa | 7 800 |
| Troll Temper / Agent durcissant troll | 3042 | 45 (40) | Les deux | Trenton Lighthammer, Gadgetzan 51.4, 28.7 | 20 Troll Temper (trolls Sandfury) | 1 po 95 | 7 800 |
| The Prophecy of Mosh'aru / La prophétie de Mosh'aru | 3527 | 47 (40) | Les deux | Yeh'kinya, Port Gentepression (Tanaris 66.9, 22.4) ; préalable **Screecher Spirits** 3520 (Féralas) | 1ʳᵉ tablette (Theka) + 2ᵉ (Velratha) | suite : The Ancient Egg 4787 → The God Hakkar | 10 500 |
| Nekrum's Medallion / Médaillon de Nekrum | 2991 | 47 (40) | A | Thadius Grimshade (FR : Sinissombre), Terres foudroyées 66.9, 19.5 ; chaîne Witherbark Cages 2988 → The Altar of Zul 2989 → Thadius Grimshade 2990 (Maître des griffons Talonaxe, Aerie Peak 9.6, 44.5) | Médaillon (Nekrum) | 70 pa ; suite The Divination 2992 | 10 500 |
| The Spider God / Le dieu-araignée | 2936 | 45 (40) | H | Maître Gadrin, Sen'jin (Durotar 55.9, 74.8) ; chaîne Venom Bottles 2933 → Undamaged Venom Sac 2934 → Consult Master Gadrin 2935 (Apothicaire Lydon, Moulin-de-Tarren) | Lire la Tablette de Theka | – | 9 700 |
| **The Witch Doctor's Head** (nouveau) | 96770 | 46 (39) | A | Archimage Lan'dalock, Dalaran (Alterac 15.3, 73.9) | Tête de Zum'rah | 1 po 30 ; Kirin Tor +300 | 10 100 |
| **Zum'rah's Head** (nouveau) | 96775 | 46 (42) | H | Mazu'kon, Mulgore 32.5, 20.6 | Tête de Zum'rah | 65 pa ; Sombrelances +150, Earthen Ring +300 | 10 100 |
| A Lesson in Literacy (mage) | 82084 | 45 (42) | Les deux | Garion Wendell (Hurlevent) / Owen Thadd (Fossoyeuse) | 8 Farraki Papyrus (zombies des tombes de ZF) + plume d'hibou (Hinterlands) + 5 Zukk'ash Resin (Féralas) | Personal Spellbook | 3 900 |
| The Talisman of Kazdor (voleur) | 80411 | 50 (45) | Les deux | Fahrad, manoir de Ravenholdt (Alterac 84.5, 80.3) | **Seul**, talisman dans ZF. Après Fool Me Twice 80526 | 1 po 04 | – |

---

## 14. Maraudon

- **Niveaux** 46-55 (niv. mini 42) **[V2]**.
- **Entrée** : Désolace, 29.1, 62.5 (ForeverGuides) / 31.0, 60.8 (Polestar). Grottes extérieures orange et violette, puis portail.
- **Sceptre de Celebras (Scepter of Celebras, objet 17191)** : ouvre un **portail depuis l'emplacement du premier khan (grottes extérieures) vers les Chutes du Chant de la Terre (intérieur)** ; tout le groupe le prend. Optionnel **[V2 Polestar + ForeverGuides]**.
  - Chaîne : **Legends of Maraudon / Légendes de Maraudon** (7044, niv. 49, min 41, Cavindra à l'entrée orange, Désolace 31.9, 63.8) : Celebrian Rod (Noxxion) + Celebrian Diamond (Seigneur Vylelangue) → tuer Celebras le Maudit → parler à Celebras le Racheté → **The Scepter of Celebras / Le sceptre de Celebras** (7046) : l'assister pendant son rituel (≈ 34 s, RXP), puis lui reparler → sceptre. XP 6 650 + 11 100.
- **Changements Forever** : Putridus Wall (bouclier) ajouté à Vylelangue ; nouvelles quêtes **Rot and Regret** (Shen'dralas) et **An'she's Radiance** (H) ; reste du butin = Classic **[V2]**.
- **Hotfix 6/11** : l'Esprit de Zaetar n'apparaissait pas après la Princesse Theradras : corrigé **[Blizzard]**. Guide Warcraft Tavern basé sur Classic (fermé en bêta).

### Boss dans l'ordre

| # | Boss (FR / EN) | Niv. | Aile | Stratégie courte | Butin notable |
|---|---|---|---|---|---|
| 1 | Noxcion / Noxxion | 48 | Orange | Se divise en petits adds (tuer en AoE), nuage de poison **[Classic]**. Celebrian Rod | Heart of Noxxion (bijou), Noxxion's Shackles, Noxious Shooter |
| 2 | Tranchefouet / Razorlash | 48 | Orange, patrouille | – | Vinerot Sandals, Phytoskin Spaulders, Chloromesh Girdle, Brusslehide Leggings |
| 3 | Seigneur Vylelangue / Lord Vyletongue | 47 | Violette | Saute/se téléporte, adds satyres **[Classic]**. Celebrian Diamond | Satyr's Lash, Infernal Trickster Leggings, Satyrmane Sash, **Putridus Wall** |
| R | Meshlok le Moissonneur | 48 | Violette | Rare | Bloomsprout Headpiece, Nature's Embrace, Fungus Shroud Armor |
| opt. | Maraudos, Veng (khans) | 46-47 | extérieur | Optionnels **[1S Polestar]** | – |
| 4 | Celebras le Maudit / Celebras the Cursed | 49 | Grotte maléfique (jonction) | Enchevêtrement, invoque des arbres **[Classic]** | Claw of Celebras, Grovekeeper's Drape, Soothsayer's Headdress |
| 5 | Glissement de terrain / Landslide | 50 | Caverne Foulspore | Knockback + invoque des élémentaires de terre : le combattre dos à un mur **[Classic]** | Fist of Stone, Rockgrip Gauntlets, Cloud Stone, Helm of the Mountain |
| 6 | Artisan Gizlock / Tinkerer Gizlock | 50 | Caverne Foulspore | Gobelin, bombes et fusil **[Classic]** | Megashot Rifle, Gizlock's Hypertech Buckler, Inventor's Focal Sword |
| 7 | Grippe-charogne / Rotgrip | 50 | Cascade sous Theradras | Crocodile dans l'eau. Le **geyser** de ses bassins donne la Vial of Earth Song Water (quête Rot and Regret) | Rotgrip Mantle, Albino Crocscale Boots, Gatorbite Axe |
| 8 | Princesse Theradras (final) | 51 | Chutes du Chant de la Terre | **Repousse (knockback)**, Dust Field, lance des rochers : tank dos au mur, soigneurs à distance **[Classic]**. L'**Esprit de Zaetar** apparaît à sa mort | Blackstone Ring, Bracers of the Stone Princess, Gemshard Heart, Eye of Theradras, Princess Theradras' Scepter, Charstone Dirk, Elemental Rockridge Leggings, **Blade of Eternal Darkness** (épique) |

### Quêtes

| Quête (EN / FR) | ID | Niv. (min) | Faction | Donneur (x, y) | Objectif | Récompense | XP |
|---|---|---|---|---|---|---|---|
| Shadowshard Fragments / Fragments d'Ombréclat | 7068 (H) / 7070 (A) | 42 (39) | H / A | H : Uthel'nay, Orgrimmar 38.9, 86.1 ; A : Archimage Tervosh, Theramore 66.4, 49.3 | 10 fragments (élémentaires des grottes violettes, **faisable dehors**) | Zealous / Prodigious Shadowshard Pendant | 6 750 |
| Vyletongue Corruption / La corruption de Vylelangue | 7029 (H) / 7041 (A) | 47 (41) | H / A | H : Vark Battlescar, Proie-de-l'Ombre 23.1, 70.2 ; A : Talendria, Combe de Nijel 68.4, 9.0 | Remplir la fiole au bassin de cristal orange (dehors), soigner 8 plantes (Noxxious Scion) côté orange | Woodseed Hoop / Sagebrush Girdle / Branchclaw Gauntlets | 10 250 |
| Twisted Evils / Forces maléfiques retorses | 7028 | 47 (41) | Les deux | Saule (Willow), Désolace 62.1, 39.5 | 25 Theradric Crystal Carvings (tous les mobs) | Acumen Robes / Sprightring Helm / Relentless Chain / Hulkstone Pauldrons | 10 250 |
| The Pariah's Instructions / Les instructions du paria | 7067 | 48 (39) | Les deux | Centaure paria, sud de la Désolace (≈ 47.4, 87.0, se déplace) | Amulet of Union (Mara) | Mark of the Chosen ; 1 po 40 | 10 650 |
| Legends of Maraudon → The Scepter of Celebras | 7044 → 7046 | 49 (41) | Les deux | Cavindra | voir plus haut | Scepter of Celebras | 6 650 + 11 100 |
| Corruption of Earth and Seed / Corruption de la terre et de la graine | 7064 (H) / 7065 (A) | 51 (45) | H / A | H : Selendra, près de Proie-de-l'Ombre 26.9, 77.7 ; A : Gardien Marandis, Combe de Nijel 63.8, 10.6 | Tuer Theradras | Thrash Blade / Resurgence Rod / Verdant Keeper's Aim | 11 900 |
| Seed of Life / Graine de vie | 7066 | 51 (39) | Les deux | Esprit de Zaetar (après Theradras) | Graine à Gardien Remulos, Reflet-de-Lune 36.1, 41.8 | 1 po 50 | 11 900 |
| **Rot and Regret** (nouveau) | 93404 | 49 (35) | Les deux | Woodwyrd, Forlorn Gardens, Shen'dralas (sud de la Désolace ; carte 2652, 69.5, 71.9) | Vial of Earth Song Water (geyser des bassins de Grippe-charogne), puis l'utiliser sur l'arbre en feu à côté de Woodwyrd (pas sur lui) | Overgrown Cuffs / Thornplated Cord | 11 100 |
| **An'she's Radiance** (nouveau) | 96776 | 51 (43) | H | Olana Brighthoof, plateau des Guetteurs (Mulgore 32.6, 24.1) | Cristal « An'she's Radiance » | 75 pa (FDJ) **[≠ ForeverGuides 1 po 37]** ; Earthen Ring +300, Pitons-du-Tonnerre +200 | 11 900 |
| Materials of Significance (paladin) | 81790 | 53 (45) | A | (fin de la chaîne Aeonas) | Maraudon + BRD | 1 po 67 | – |

> ⚠ Hotfix du 18/12 : les Fragments d'Ombréclat (Shadowshard Fragments) tombent maintenant pour tous les membres du groupe.

- **Chaîne préalable de Rot and Regret** : Strange Pylons 92914 → Fragments of the Pylons 96010 → Powering the Pylons 96018 (Mordent Evenshade) → A Brief History Lesson 93016 → Meeting the Magister 93394 → Forlorn Gardens 93341 (Mithera) → Word of the Woods 93594 (niv. 43) → 93404. Suite : Passing the Blame 93601 → Agamaggan's Blood 93604 (Kog'thug the Brave) **[V2 FDJ + ForeverGuides]**.

---

## 15. Prison d'Alcaz (Alcaz Prison) – nouveau donjon

- **Nom FR** : « Prison d'Alcaz » **[V2 addon FDJ + Kami]**.
- **Niveaux** 48-55 (addons, WT) ; Blizzard **48-53** **[≠]**.
- **Entrée** : île d'Alcaz, Marécage d'Âprefange 75.3, 14.1 **[V2 ; WT ≈ 75, 15]**, au **sous-sol d'un bâtiment** de l'île. **Overseer's Keyring (FR : Porte-clés de surveillant)**, lâché par Wrex, **ouvre l'aile droite** **[1S WT]**.
- **Hotfixes** : 9/11 : « Defeating Zarla Ober will now drop loot » ; 9/12 : « The Man in the Iron Chains » se rend à Mason Connery **à l'entrée**, après avoir libéré le prisonnier **[Blizzard]**. Le hotfix « +10 % dégâts des ennemis en donjon 50+ » (1/12) touche peut-être Alcaz (boss 50-53) **[D, non précisé]**.
- **Concept** : prison longtemps inaccessible, réputée détenir des prisonniers de haut rang (dont le roi **Varian Wrynn**) ; à l'intérieur, la **Confrérie défias et les nagas** sont en guerre **[1S FDJ]**.

### Boss dans l'ordre

| # | Boss | Niv. | Butin (taux ForeverGuides) |
|---|---|---|---|
| 1 | Overseer Wrex | 50 | Grips of Control (gants plaque, 12 End/12 Int, 5 mana/5 s) 33 %, Wrex's Pinky Ring 33 %, Alcaz Willcrusher (masse 2M) 32 % |
| 2 | Tidemistress Ca'zass | 50 | Tidesong Wand (51 DPS givre) 33 %, Seascale Bracers 30 %, Cloak of the Tidemistress 33 % ; Ca'zass's Head (quête) |
| 3 | Katerina the Cleaner | 52 | Cutthroat Chestguard (maille, +1 % toucher, +32 PA) 42 %, Katerina's Shanker 27 %, Sentimental Locket 31 % |
| 4 | The Questioner | 51 | Girdle of Extracted Answers 30 %, Fingerbreaker Stamp (bijou) 38 %, **Defias Enforcer's Shoulderpads** 32 % ; Ornate Shackle Key (quête) |
| 5 | Blazeroar (final, avec Zarla Ober) | 53 | Zarla's Snack Pouch (bijou), Beastbond Robe, **Defias Enforcer's Legguards** 34 % ; Zarla's Journal (quête) |

Ordre = ForeverGuides/Polestar ; l'ordre et le « vrai » boss final **diffèrent selon les guides web** **[≠]**.

**Noms FR** (Kami, liste client via Wowhandbook) : Surveillant Wrex, Maîtresse des marées Ca'zass, Katerina la Nettoyeuse, L'Interrogateur, **Rugiflamme** (Blazeroar) ; Zarla Ober FR non confirmé **[1S]**.

**Stratégies** (Warcraft Tavern **[1S]**) :
- **Wrex** : patrouille, le tirer seul.
- **Ca'zass** : Frostbolt Volley, Polymorph, Blizzard ; **2 Enchantresses à interrompre**.
- **Katerina** : **tuer d'abord ses 2 prêtres** ; elle **se téléporte dans le dos** d'un joueur et l'attaque.
- **The Questioner** : **Drain Life à interrompre** ; lié à la chaîne de Mason Connery (Ornate Shackle Key).
- **Zarla Ober → Blazeroar** (dragon) : **souffle frontal** (personne devant sauf le tank) ; **Fear de zone** (totem de séisme / Volonté des Réprouvés).
- Sites vendeurs (expcarry, boostroom) disent la liste des boss « non confirmée » : à ignorer.
- **Set « Defias Enforcer's Garb »** (cuir, niv. 48, 5 pièces) : Mask, Chest, Prowlers (trash), Shoulderpads (The Questioner), Legguards (Blazeroar). Bonus : 2 p +10 résistance au Feu · 3 p +15 Endurance · 4 p Épées +1 · 5 p « Defias Juggernaut » (texte non trouvé) **[1S Itemsets]**.
- **Trash** : Compound Gloves, Chaplain's Mitre, Spaulders of Containment, Iron-Wrought Cuffs, Mark of Captivity, Enchantresses' Spire (Strashaz Enchantress), Escape Plan (fusil).

### Quêtes (toutes niv. 53, min 48 sauf mention)

| Quête | ID | Faction | Donneur (x, y) | Objectif | Récompense / XP |
|---|---|---|---|---|---|
| Our Man in Theramore → Watch Yer Back → The Return of the King? | 95194 → 95196 → 95198 | A | Maître Mathias Shaw, Hurlevent 78.3, 70.9 → Sully McCleary, Theramore 63.4, 42.3 | Chaîne d'accès | 1 300 XP chacune |
| The Secret Prison | 95262 | A | Sully McCleary | Tuer Blazeroar | 14 400 XP ; 1 po 39 |
| Somber News | 95263 | A | (dedans) → Sully McCleary | | 2 850 XP ; Hurlevent +75 |
| A Bit of Wet Work | 96381 | A | Sully McCleary | 15 Strashaz Soldiers, 8 Strashaz Enchantresses, tête de Ca'zass | Theramore Defender's Gauntlets / Marshdweller's Pants / Naga Scale Spaulders ; 80 pa ; 11 550 XP |
| The Dragon's Journal | 96772 (min 46) | A | Archimage Lan'dalock, entrée du Fort pourpre, Dalaran (Alterac 15.3, 73.9) | Zarla's Journal (Blazeroar) | 80 pa (ForeverGuides 1 po 67) ; Kirin Tor +300, Hurlevent +150 ; 14 400 XP |
| The Elite of the Elite → Right Place, Wrong Time | 95284 → 95285 | H | Nazeer Bloodpike → Sergent Ulka, Âprefange 70.3, 18.9 | Chaîne d'accès | 1 300 XP chacune |
| No Orc Left Behind → The Honor of the Kor'kron → Bad News for Folkar / Thrall Needs to Know | 95309 → 95454 → 96369 / 95483 | H | Sergent Ulka | Tuer Katerina, puis Blazeroar ; rapport à Thrall (Orgrimmar 31.8, 37.8) | 12 100 + 12 100 XP ; Thrall : Dustwallow Dirk / Fatebound Buckler / Courier's Clasp ; Orgrimmar +100 |
| A Little Payback | 96332 | H | Sergent Ulka | 15 Strashaz Soldiers, 8 Enchantresses, tête de Ca'zass | Kor'kron Battle Gauntlets / Marshdweller's Pants / Naga Scale Spaulders ; 80 pa ; 9 700 XP |
| Blood Red Bandanas | 96334 | H | Sergent Ulka → Eitrigg, Orgrimmar 34.3, 39.1 | 8 Blood Red Bandanas | Bloodsplattered Bandana / Makeshift Belt ; 9 700 XP |
| The Man in the Iron Chains → More Valuable Than Gold → State Secrets | 96335 → 96337 → 96376 (H) / 96377 (A) | Les deux | Mason Connery (prisonnier, dedans) | Ornate Shackle Key (The Questioner) → coffre de Connery (Marche de l'Ouest 43.4, 67.9) → Document Box à Nazgrel (Orgrimmar 32.4, 36.0) ou Renzik (Hurlevent) | 2 850 + 11 550 + 6 746 XP |

---

## 16. Excavations : les Paluns (Excavation Site: Wetlands) – nouveau, 26-33 (bas de tranche)

- **Nom FR** : « Excavations : les Paluns » **[1S addon FDJ]** (l'adresse de la page Kami emploie « site de fouilles des Paluns » **[≠ possible]**). Niveaux 26-33 (addons, WT) ; Blizzard 24-29 ; notes de bêta 26-31 **[≠]**.
- **Web** : entrée 48.1, 56.5, chemin à gauche de Thelgen Rock (WT). Stratégies WT : **Saltspine** (FR Seléchine) Tendon Rip, Dust Storm ; **Shadetooth** (FR Dent-Sombre) **Fear de zone + Enrage, le combat le plus dur** ; **Highland Horror** (FR Horreur des hautes-terres) racines de zone, **Wild Regeneration à interrompre** ; **Relic Guardian** (FR Gardien des reliques) réveillé par l'**Archival Panel**, Thunderclap + repoussement. Hotfix 1/12 : effet « Muculet Rot » réduit **[Blizzard]**.
- **Entrée** : Les Paluns 47.8, 56.3, pierre de rencontre 53.8, 65.7 (ForeverGuides) ; Polestar 50.7, 61.1. Au-dessus du site de fouilles de Whelgar ; zones : Marais perdu, Fourré des traqueurs, Site du gardien, Site de fouilles perdu.
- **Boss** : Salzrücken/**Saltspine** (28, crocilisque blanc : Glinteye Slippers, Supple Bellyskin Leggings, Saltscale Girdle) → **Shadetooth** (29, grand raptor violet : Raptorclaw Greaves, Garb of Florid Feathers, Raptor's Gaze, Blueprint: Greenhouse) → **Highland Horror** (optionnel, cœur de racine pour la quête A) → **Relic Guardian** (31, final, construct titan : Reliquary Mantle, Golemsight Long Gun, Ring of Power Regulation, **Titan Relic**, Blueprint: Rock Garden) **[V2]**.
- **Quêtes H** : Dragonmaw Rumors (Zaruk, Trépas-d'Orgrim) → Open the Maw 95682 (agent de la Mort, devant le donjon ; 2 Saboteurs, 4 Warders, Dragonmaw Dispatch ; 6 950 XP) ; Changing Tastes 95697 (Borstan, Orgrimmar ; 4 Thicket Raptor Meat ; 6 950 XP) ; Titan Relic → Elder Knowledge 95664 (Bashana Runetotem, PdT) → Earthen Echo 98823 (Muln Earthfury, plateau des Guetteurs).
- **Quêtes A** : Highland Hides 98815 (James Halloran, Menethil) ; Songblade Search 95772 → Fallen in the Fen 95795 (Dorin Songblade, Lakeshire) ; Horrors in the Highland 95646 (Rethiel the Greenwarden) ; Heartwoven 95809 ; Titan Relic → Lost Relic Carry 95810 (Prospecteur Whelgar) → Prehistoric Prism 98824 (Magellas).
- Détail complet : voir la fiche 15-30 si elle existe.

---

## 17. Autres donjons qui touchent la tranche (renvoi)

| Donjon | Niveaux Forever | Remarque |
|---|---|---|
| Gnomeregan | 29-38 | Décalé vers le haut. Workshop Key (porte arrière). Boss : Grubbis 32, Viscous Fallout 30, Electrocutioner 6000 32, Crowd Pummeler 9-60 32, Mekgineer Thermaplugg 34, Dark Iron Ambassador 33 (rare), **Mechanical Menagerie** (rencontre listée) **[1S ForeverGuides]** |
| Kraal de Tranchebauge / Razorfen Kraul | 29-38 | Roogug 28, Aggem Thorncurse 30, Death Speaker Jargba 30, Overlord Ramtusk 32, Agathelos 33, Charlga Razorflank 33 (Petit parchemin → quête Une alliance impie) |
| Temple englouti / Sunken Temple | 50-60 | Voir fiche 50-60 |

---

## 18. Itinéraire conseillé Horde 30-50 (ordre des donjons) [D]

Déduit des niveaux Forever et des guides RXP (sous-groupe « 30-50 » Horde : 108 Excavation, 109 Dalaran, 110 Souilles, 111 Monastère, 112 Uldaman, 113 ZF, 114 Maraudon) :

1. **28-33** : Cité de Dalaran (faire la chaîne de Moulin-de-Tarren à 30-34) ; Excavations des Paluns.
2. **30-38** : Monastère Cimetière → Bibliothèque (clé).
3. **35-42** : cité Submergée (chaîne de Kin'weelay à Grom'gol, très rentable en XP : 8 450 + 9 500 + 8 800 + 10 450 ×2).
4. **37-44** : Armurerie, Cathédrale, Souilles de Tranchebauge.
5. **40-47** : Bastion Krol'dok (chaîne de Rog'mar obligatoire pour les 2 grosses quêtes).
6. **42-50** : Uldaman (nombreuses quêtes), Zul'Farrak.
7. **46-55** : Maraudon ; **48-55** : Prison d'Alcaz.

---

## 19. Farm dans les donjons 30-50

- **Aucun chiffre or/h ou XP/h propre à Forever trouvé** (ni en local ni sur le web) pour SM, ZF, Maraudon.
- **Freins officiels** : 5 entrées/heure **par donjon** (on peut alterner deux donjons) ; trash de la cité Submergée qui revient après 2 h ; XP nulle si un membre a plus de 12 niveaux au-dessus des monstres (pas de « boost » d'un bas niveau) ; BoP réservé aux présents au kill **[Blizzard]**.
- **Mage AoE** : RankedBoost (**site de boost, prudence**) dit le « room kiting » mort dans Forever (ralentissements de mage affaiblis, Nova de givre cassée par Blizzard) et conseille ZF en **duo mage + tank** sur de petits packs d'humanoïdes **[1S, extrait de recherche seulement]**.
- Points connus de Classic à vérifier **[Classic]** : Cathédrale/Armurerie du Monastère (packs d'humanoïdes, étoffe de tisse-mage), Maraudon (Theradras : Blade of Eternal Darkness), ZF (escalier de la pyramide).
- **Farm ciblé d'objets** : set Krol'dok (3 pièces BoE sur trash → valeur à l'HV pour les tanks), set Violet Sorcerer (Dalaran), set Defias Enforcer (Alcaz), Linken's Boots of Iron (cité Submergée, 0,3-1,5 % : non rentable).

---

## 20. Pièges et points d'attention

- **Morts-vivants** : ne peuvent pas prendre Compendium of the Fallen (Bibliothèque).
- **Horde à Uldaman** : les Nains perdus sont hostiles (boss) ; pour l'Alliance, Baelog est un donneur de quête.
- **Dalaran (Horde)** : sans la Sewer Key (quête Heart of Disruption dans le journal), la grille ne s'ouvre pas.
- **Extinguishing the Idol** : tout le groupe doit avoir rendu Scourge of the Downs avant de lancer l'escorte.
- **Starving Arcane** (A) et **Source of Power** (H) : souvent pas finissables en 1 passage.
- **Rot and Regret** : la quête est rattachée à Maraudon mais déverrouille une suite côté Tranchebauge/Kog'thug.
- **Mallet de ZF** : Qiaga et Jintha'Alor = zones d'élites ; inutile si quelqu'un du groupe a déjà le maillet.
- **Quêtes de voleur** (Eye of Bhossca, Talisman of Kazdor) : **seul**, hors groupe.
- **Règle des +12 niveaux** : un joueur trop haut dans le groupe annule l'XP des monstres pour **tout le groupe**, pas seulement pour lui.
- **Agamaggan's Blood** : n'est plus une quête de donjon (17/11), à faire dehors.
- **Alcaz** : sans l'Overseer's Keyring (Wrex), l'aile droite reste fermée.

---

## 21. Contradictions et points non vérifiés

- **XP des quêtes classiques** **[≠]** : ForeverGuides + Polestar (≈ 2,4× Classic, ex. 12 250 / 12 617) contre les valeurs de repli de ForeverDungeonJournal (≈ Classic, ex. 5 150). Les valeurs Forever sont probablement les premières ; l'addon FDJ lit l'XP réelle en jeu quand le client la donne.
- **Niveaux des nouveaux donjons** : addons + Warcraft Tavern (Dalaran 28-35, Submergée 35-42, Krol'dok 40-47, Alcaz 48-55, Excavations 26-33) vs Blizzard (28-33, 35-40, 40-45, 48-53, 24-29).
- **XP des monstres en donjon par rapport à Classic** : 60 % (guided.news) vs 36 % (games.gg) ; Blizzard ne chiffre pas.
- **Règle anti-boost** : « more than 12 » (citation Kaivax) vs « 12 or more » (Icy Veins) ; date du post 14 ou 15/11 ; absente de la page hotfix.
- **Nombre de boss de Dalaran** : 8 (WT) vs 9 avec Mana Wraith (Kami, addons).
- **Nom FR cité Submergée** : « La cité Submergée » (client via Kami + addon) vs « La Cité engloutie » (wow.gg/fr).
- **Bloodied Gutslicer** : Ashka (majorité) vs Zarmok (WT).
- **Set Krol'dok 4 p** : soin 18 (ForeverGuides) vs 14-23 (infobulle) ; transformation en ogre non officielle.
- **Krol'dok Ogre Key** (Mugg) : fonction inconnue.
- **Taille de groupe ZF limitée à 5** : Kami seul.
- **Noms de boss** : Ashka « Handler » vs « War Handler » ; Mugg « Overseer » vs « Overlord » (tranché : War Handler / Overlord) ; Dalaran « Mana Elemental » (ForeverGuides) = « Arcanic Enigma » (FDJ, quête) ; cité Submergée « Deathless Guardians » (ForeverGuides) vs « Deathless Marrow » (FDJ).
- **Récompense en argent** : An'she's Radiance 75 pa (FDJ) vs 1 po 37 (ForeverGuides) ; The Dragon's Journal 80 pa (FDJ) vs 1 po 67 (ForeverGuides).
- **Coordonnées d'entrée** : écarts de 1 à 3 points entre ForeverGuides et Polestar (section 1).
- **Noms FR** : Cité de Dalaran, La cité Submergée, Bastion Krol'dok, Prison d'Alcaz confirmés par Kami (client FR) ; « Excavations : les Paluns » seulement par l'addon. Noms FR des ailes du Monastère (Cimetière, Bibliothèque, Armurerie, Cathédrale) = noms Classic, non revérifiés en ligne.
- **Stratégies des boss classiques** : tirées de Classic **[Classic]** ; aucune source n'indique de mécanique changée (WT : « not much is different »), mais aucune ne le confirme boss par boss.
- **Stratégies des nouveaux donjons** : surtout Warcraft Tavern (+ Method pour Krol'dok) ; Alcaz et Excavations = une seule source.
- **Bonus 4 p du set Violet Sorcerer, 5 p du set Defias Enforcer, 4 p et 6 p du set Chain of the Scarlet Crusade** : textes non trouvés.
- **Icy Veins (403)** sur le butin du Monastère : lu seulement via l'extrait de recherche.
- **Champ « niv. mini » (rl)** de ForeverGuides : sens exact non documenté.

---

## 22. URL consultées

Lues avec succès (dates = date de la page) :
- https://news.blizzard.com/en-us/article/24315281/wow-forever-hotfixes-december-14-2026 (hotfixes officiels 5/11 → 14/12/2026)
- https://www.warcrafttavern.com/forever/guides/dungeons/
- https://www.warcrafttavern.com/forever/guides/scarlet-monastery/
- https://www.warcrafttavern.com/forever/guides/razorfen-downs/
- https://www.warcrafttavern.com/forever/guides/uldaman/
- https://www.warcrafttavern.com/forever/guides/zulfarrak/
- https://www.warcrafttavern.com/forever/guides/maraudon/
- https://www.warcrafttavern.com/forever/guides/kroldok-stronghold/
- https://www.warcrafttavern.com/forever/guides/the-drowned-city/
- https://www.warcrafttavern.com/forever/guides/city-of-dalaran/
- https://www.warcrafttavern.com/forever/guides/alcaz-island-prison/
- https://www.warcrafttavern.com/forever/guides/excavation-site-wetlands/
- https://www.warcrafttavern.com/forever/news/dungeon-mob-xp-drastically-lowered-in-wow-forever/ (14/09)
- https://www.warcrafttavern.com/forever/news/kroldok-stronghold-dungeon-level-range-corrected/ (15/09)
- https://www.warcrafttavern.com/forever/news/experience-from-dungeon-kills-increased-in-wow-forever/ (08/11)
- https://www.warcrafttavern.com/forever/news/wow-forever-players-reporting-dungeons-giving-no-exp-after-recent-change/ (14/11)
- https://www.warcrafttavern.com/forever/news/dungeon-kill-experience-changed-again-in-wow-forever/ (15/11)
- https://www.method.gg/wow-forever/dungeons/kroldok-stronghold (19/11)
- https://www.method.gg/wow-forever/how-to-transform-into-an-orge-in-wow-forever-kroldok-battlegear-set (20/11)
- https://warcraft.wiki.gg/wiki/Krol'dok_Stronghold (06/12)
- https://kami-labs.fr/donjons-raids-wow-forever/ (23/11) ; https://kami-labs.fr/cite-de-dalaran-wow-forever/ (23/11) ; https://kami-labs.fr/wow-forever/guide-cite-submergee-wow-forever/ (14/11) ; https://kami-labs.fr/en/zul-farrak-wow-forever/ (23/11) ; https://kami-labs.fr/en/wow-forever/set-krol-dok-transformation-ogre-wow-forever/ (14/11) ; pages Kami Bastion Krol'dok, Prison d'Alcaz, Paluns (18-22/11)
- https://guided.news/en/news/wow-forever-dungeon-xp-boost-group-fix/ (09-10/11) ; https://guided.news/en/news/wow-forever-kroldok-stronghold-ogre-fortress-summit/ (13-20/11)
- https://games.gg/news/world-of-warcraft-forever-dungeon-monster-xp/ (10/11)
- https://www.player.one/wow-forever-halves-hourly-dungeon-resets-5-nerfs-stormshroud-energy-gains-fixes-rogue-warlock-164590 (23/11)
- https://www.shacknews.com/article/150896/world-of-warcraft-forever-week-3-beta (02/10)
- https://gamer-guides.com/warcraft-forever/scarlet-monastery-guide/ (14/10, maj 27/11)
- https://wow.gg/fr/guides/the-drowned-city (13-17/11)
- https://us.forums.blizzard.com/en/wow/t/2359222 (23/09, fil de joueurs)

Vues seulement en extrait de recherche : icy-veins.com (butin SM), wccftech.com (BlizzCon), rankedboost.com (farm mage, **site de boost**).

Bloquées / vides : icy-veins.com (403), destructoid.com (403), massivelyop.com (403), pcgamer.com (corps vide), wowhead.com/forever/fr (sans contenu), us.forums.blizzard.com/…/2360696 (404).

Sites vendeurs d'or/boost repérés, **non utilisés comme source** : conquestcapped, expcarry, blazingboost, lfcarry, epiccarry, kingboost, skycoach, leprestore, boostroom, ssegold, timesaver.gg, gameboost, buyboost, accountshark, noping, rankedboost.

Fichiers locaux : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Instances.lua`, `…\ForeverGuides\Data\Access.lua`, `…\ForeverGuides_InstanceData\InstanceQuests_1.lua` (à `_3`), `…\ForeverGuides_InstanceData\InstanceLoot_1.lua` (et `_2`), `…\ForeverGuides_Itemsets\Data2.lua`, `…\ForeverGuides_Itemsets\Meta.lua`, `…\ForeverDungeonJournal\Data\Dungeons.lua`, `…\ForeverDungeonJournal\Data\QuestUpdates.lua`, `…\ForeverDungeonJournal\Localization\Content_Verified.lua`, `…\Polestar_Codex\Dungeons1.lua`, `…\Polestar_QuestDB\Npcs.lua`, `…\RXPGuides\Guides\forever\RestedXP-Skyborne.lua` (préfixe : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\`).
