# Équipement BiS par spécialisation : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : pour une question « quel stuff / quel BiS pour ma spé », lis d'abord la section de la classe (titre = nom FR / EN), puis le tableau **Pré-raid** (listes de **Method**, publiées, avec sources) et le tableau **Raid** (Barrow Deeps, Hyjal Summit, Onyxia, Tier 1) qui est une **sélection [D] déduite des statistiques** : **aucun site n'a publié de BiS de raid au 15/12/2026** (Method : « Work in Progress »), sauf la Restauration druide. Ne présente jamais le tableau Raid comme un classement officiel. Les objets sont vérifiés dans Forever (API tooltip wowhead /forever/) : un nom marqué **[absent base]** n'existe pas ou a été renommé. Priorité du Horde : prendre l'équivalent Horde quand Method cite une faction (voir « Contradictions »).

## 0. En-tête

- Date : **15 décembre 2026**. Client 1.60.1. Raids ouverts le 9/12 ; hotfix 10/12 (dégâts de mêlée des ennemis −25 % à Barrow Deeps et Hyjal) et 14/12 (butin des 3 raids amélioré) **[1S Blizzard, via fiches classes]**.
- Légende : **[V2]** vérifié par 2 sources ou plus · **[1S]** une source · **[≠]** désaccord · **[D]** déduit par moi · **[Classic]** non confirmé pour Forever.
- Étiquettes utilisées ici :
  - **Existence de l'objet, ID, stats** : [V2] (API tooltip wowhead /forever/ + addons locaux ForeverDungeonJournal / GearQuestForever).
  - **Pré-raid** : [1S] Method (method.gg/wow-forever, pages « BiS Gear & Stats », lues le 15/12), recoupé avec les fiches classes locales quand elles existent.
  - **Raid** : [D] (ma sélection, voir méthode en section 1).
- Noms : le nom français vient de la base locale du jeu (`data\game.db`) ou de l'addon Polestar_frFR ; sinon écrit « FR non trouvé » (les nouveaux objets Forever, dont presque tout le butin de raid, n'ont pas de traduction publiée). Aucune traduction inventée.
- Sources lues : Method (pages BiS par spé, 15/12) ; fiches classes `knowledge\classes\*.md` ; addon local `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\Raids.lua` (tables de butin des 3 raids), `...\Systems\TierSets.lua` et `...\Systems\Tier1Quests.lua` (sets T0.5 / Tier 1, quêtes de jetons) ; API `nether.wowhead.com/forever/tooltip/item/<ID>` (stats de tous les objets de raid et de Tier 1).
- Non consultées / inaccessibles : Warcraft Tavern et timesaver.gg (non relus pour cette fiche : les classements de stats sont dans les fiches classes) ; pages wowhead.com/forever/guide (403 attendu, non testées) ; Method **Discipline prêtre** : page 404 ; Method **Subtlety / Assassination voleur** : une seule page « build dague » utilisée pour les deux ; les listes locales `AtlasLootClassic_BiS` sont des BiS **Classic Phase 0**, non utilisées (cf. 348 objets sur 603 supprimés).

## 1. Méthode et limites (à lire avant d'utiliser les tableaux)

- **Pré-raid** = tel que publié par Method, sans réordonnancement. Colonne « Alternative » = alternative Method quand la page en donne une (voir page source).
- **Raid** = pour chaque emplacement, l'objet de raid (Barrow Deeps, Hyjal Summit, Onyxia, Tier 1) que je juge le meilleur selon : type d'armure autorisé, stats principales de la spé, bonus d'équipement (toucher, critique, puissance des sorts / de soins). Ce n'est pas une simulation. **Beaucoup d'objets de raid sont à peine au-dessus du pré-raid** (ilvl 65-75 contre 60-66) : un objet marqué « pré-raid conservé » signifie qu'aucun objet de raid ne le bat clairement.
- Toutes les statistiques de raid viennent des tooltips Forever lus le 15/12. Des objets peuvent être modifiés par hotfix.
- Les bijoux pré-raid cités par Method sont conservés en raid quand aucun bijou de raid n'est meilleur. Les bijoux de raid de la liste (Seed of Eternity, The Hanging Thread, Prism of Duality…) sont des alternatives de niche.
- Le butin de raid est lié quand ramassé ; plusieurs objets sont « Unique-Equipped » (anneaux, bijoux).
- Les Tarnished Undermine Reals (Reals) sont la monnaie du système de caisses Undermine : voir `knowledge\forever\systemes.md`.

## 2. Pré-raid : sources d'équipement (T0.5, artisanat, réputations, quêtes)

| Source | Ce que c'est dans Forever | Étiquette |
|---|---|---|
| **Chaîne T0.5** (4 parties, « Part 1 à 4 ») | Quêtes de classe : Part 1 = poignets, Part 2 = mains (et ceinture pour paladin), Part 3 = épaules/jambes/pieds, Part 4 = tête/torse (selon la classe). Sets : Battlegear of Heroism (guerrier), Soulforge (paladin), Beastmaster (chasseur), Darkmantle (voleur), Virtuous (prêtre), The Five Thunders (chaman), Sorcerer's (mage), Deathmist (démoniste), Feralheart (druide). | [1S] Method (répartition des parties) ; noms de sets [V2] TierSets.lua |
| **Tarnished Undermine Reals** | Monnaie de caisses Undermine ; vendeur (Pix Xizzix) : Howler's Furs et Arcanoweave Cloak 75, Valiant's Waistguard et Weakness Analyzer 125, etc. Les prix 75/125 sont ceux des pages Method. | [1S] Method |
| **Artisanat** | Forge : Lionheart Helm, Persuader, Stalwart Helm, Whitesoul Helm, Breastplate of Salvation, Legionite Glaive. Travail du cuir : Timbermaw Tunic, Devilsaur, Black Dragonscale Helm, Dawn Armor, Living Crown. Couture : Robe of the Archmage, Belt of the Archmage, Robe of the Void, Mooncloth. | [1S] Method |
| **Réputations** | Vallée d'Alterac exalté (Stormpike / Frostwolf) : Don Julio's Band, The Unstoppable Force, Therazane's Touch, Lei of the Lifegiver, Tome of Shadow Force. Bassin d'Arathi exalté : Ironbark Staff, Mindfang. Warsong Outriders / Silverwing Sentinels exalté : Dryad's Wrist Bindings, Outrider's Silk Leggings. The Watchers exalté : Warden's Signet of Resolve. | [1S] Method |
| **Donjons** | Pic Rochenoire (UBRS/LBRS), Stratholme, Scholomance, Dire Maul, Profondeurs de Rochenoire, Blackmaw Hold, Shaper's Terrace (voir `knowledge\donjons\donjons-45-60.md`). | [V2] |
| **Quêtes** | « In Dreams » (Mark of Fordring, Fordring's Seal), « Work Well Done » (Horn of Ve'han / Nacreous Shell Necklace, Mont Hyjal), « The Princess Saved » (Thrall's Resolve / Eye of Orgrimmar, Horde), « For The Horde! » (Blackhand's Breadth, Eye of the Beast). | [1S] Method |

> ⚠ Hotfix du 16/12 : « In Dreams » (Maleterres de l'Ouest) fiabilisée : Taelan disparaît dès la fin, Tirion environ 1 min après ; la quête peut aussi se rendre à Tirion dans les Maleterres de l'Est s'il est absent ; son marqueur s'affiche bien là où il termine l'événement. Histoire et difficulté inchangées.

## 3. Tier 1 Forever : jetons « Corrupted » (raids)

- **Format [V2]** (Tier1Quests.lua + tooltips) : chaque raid donne un **jeton « Corrupted … of the Warden / Sentinel / Harbinger »** selon la classe. Il faut ensuite parler à **Loren Ravenlock** (Mont Hyjal, carte 2482, coordonnées 0,686 / 0,476) pour lancer la quête qui transforme le jeton en pièce de classe.
- **Groupes de classes** : Warden = chasseur, mage, druide · Sentinel = paladin, voleur, prêtre · Harbinger = guerrier, chaman, démoniste.
- **Jetons connus** :
  - Tête : Corrupted Helm of the … : **Onyxia**. Quête « The Eyes of the Spire » (Eye of Blackhand, Eye of Drakkisath, Pic Rochenoire supérieur).
  - Épaules : Corrupted Pauldrons of the … : **Kathris la Hantée** (Hyjal Summit). Quête « The Weight of the World » (Mantle of the Grand Crusader, Shattered Pauldron of Rivendare, Stratholme).
  - Torse : Corrupted Chestguard of the … : **Le roi sauvage** (Hyjal Summit). Quête « Heart of Flesh, Heart of Stone » (Direhorn Matriarch's Heart, Stone Heart of the Watcher, Shaper's Terrace).
  - Pieds : Corrupted Boots of the … : **Pisteur Mortebrise** (Hyjal Summit). Quête « The Path of Frost » (Everfrost Sample, Gandling's Signet Ring, Scholomance).
  - Mains et jambes : jetons **Corrupted Gloves / Leggings of the …** (IDs 279034-279039) existent mais **absents des tables de butin locales** **[1S]**. Les 5 « Corrupted … Shard » de Barrow Deeps (Froidhurle, Khalith, Puits du chagrin, Griffe-nouée, Améthrax ; ~90 % de chance de drop) portent « Combine all shards found within the Barrow Deeps into something new ». Method indique que les Grovekeeper Handguards et Legguards (druide) sont de l'**artisanat (Travail du cuir)** [1S]. **Non vérifié** pour les autres classes.
- **Sets Tier 1 (6 pièces, bonus à 2/3/4/5 pièces, tous ilvl 65)** [V2 tooltips] :

| Set (rôle) | Classe | Bonus |
|---|---|---|
| Battlegear of Glory (mêlée) | Guerrier | 2 : vitesse d'attaque/incantation +1 % · 3 : Cri d'intimidation −30 s · 4 : +36 PA vs humanoïdes et +24 PA · 5 : Rage sanguinaire −30 s |
| Battleplate of Glory (tank) | Guerrier | 2 : Défense +7 · 3 : Cri de défi −300 s · 4 : −1,2 % d'esquive/parade subies par la cible · 5 : Dernier rempart −60 s |
| Justice Battlegear (mêlée) | Paladin | 2 : vitesse +1 % · 3 : Marteau de la justice −5 s · 4 : +36 PA vs mort-vivants et +24 PA · 5 : Jugement −0,5 s |
| Justice Armor (soigneur) | Paladin | 2 : Esprit +10 · 3 : Bénédiction de protection −30 s · 4 : +26 soins / +9 dégâts · 5 : Horion sacré −1 s |
| Justice Battleplate (tank) | Paladin | 2 : Défense +7 · 3 : Renvoi des morts-vivants −1,5 s d'incantation · 4 : −1,2 % esquive/parade subies · 5 : Entrave (Forbearance) −10 s |
| Wildstalker Armor | Chasseur | 2 : vitesse +1 % · 3 : pièges −3 s · 4 : +36 PA vs bêtes et +24 PA · 5 : Visée, Tir multiple, Strider Kick −1 s |
| Grimstitch Armor | Voleur | 2 : toucher +1 % · 3 : Aiguillon rénal −3 s · 4 : +36 PA vs humanoïdes et +24 PA · 5 : Éviscération et Death Mark −5 énergie |
| Vestments of Conviction (soigneur) | Prêtre | 2 : Esprit +10 · 3 : Gardien de la peur −60 s · 4 : +26 soins / +9 dégâts · 5 : Penance et Prière de guérison −1 s |
| Raiments of Conviction (caster) | Prêtre | 2 : toucher +1 % · 3 : Entraves des morts-vivants +10 s · 4 : +21 dégâts vs morts-vivants et +14 puissance des sorts · 5 : Mot de l'ombre : Mort −3 s |
| The Spiritcaller (soigneur) | Chaman | 2 : Esprit +10 · 3 : rayon des totems Feu/Eau +10 m · 4 : +26 soins / +9 dégâts · 5 : Riptide −1 s |
| The Spiritcaller's Rage (mêlée) | Chaman | 2 : vitesse +1 % · 3 : rayon des totems Air/Terre +10 m · 4 : +36 PA vs élémentaires et +24 PA · 5 : Stormstrike −0,5 s |
| The Spiritcaller's Storm (caster) | Chaman | 2 : toucher +1 % · 3 : Totem d'entrave −2 s · 4 : +21 dégâts vs élémentaires et +14 puissance des sorts · 5 : Lightning Mastery −30 s |
| Manaflare Regalia | Mage | 2 : toucher +1 % · 3 : Contresort −5 s · 4 : +21 vs élémentaires, +14 puissance · 5 : Arcane Power −60 s, Combustion jusqu'à 4 critiques, +5 % de déclenchement de Fingers of Frost |
| Demonheart Raiment | Démoniste | 2 : toucher +1 % · 3 : Bannissement −1,5 s · 4 : +21 vs démons, +14 puissance · 5 : Life Tap rend 20 % de mana en plus sans coût de vie |
| Grovekeeper Raiment (soigneur) | Druide | 2 : Esprit +10 · 3 : Renaissance +15 m et −50 % mana · 4 : +26 soins / +9 dégâts · 5 : Prompte guérison −3 s |
| Grovekeeper Rage (tank) | Druide | 2 : Défense +7 · 3 : Rugissement provocateur −300 s · 4 : −1,2 % esquive/parade subies · 5 : Écorce −20 s |
| Grovekeeper Eclipse (caster) | Druide | 2 : toucher +1 % · 3 : Sarments −15 s · 4 : +21 vs démons, +14 puissance · 5 : Essaim d'insectes +4 s |
| Grovekeeper Ferocity (mêlée) | Druide | 2 : vitesse +1 % · 3 : Hibernation utilisable en félin · 4 : +36 PA vs démons et +24 PA · 5 : Shifting Power −1 s |

- Les noms FR des sorts de bonus ci-dessus sont **mes traductions [D]** (pas de source FR trouvée).

## 4. Raids ouverts et butin source

- **Barrow Deeps (10)** : Froidhurle, Khalith la Tisseffroi, Puits du chagrin, Ancien Griffe-nouée, Améthrax (+ Ravus et Darlissa, Del'lynar Chantebois, Sonya Sanctombre : aucun butin listé localement).
- **Hyjal Summit (20)** : Bandalar, Vieux Sombrerôdeur, Ancien Minderel, Conseil des Épines, Anara Noroît, Pisteur Mortebrise, Nythus le Ligerêve, Le roi sauvage, Sylvestris Chandelaube, Ancien de la putréfaction, Bataillon perdu dans le temps, Kathris la Hantée, Gharalis l'Abyssal.
- **Onyxia (40)** : Onyxia (jeton de tête + butin : Vis'kag, Deathbringer, Matron's Call, Shard of the Scale, Ring of Binding, Eskhandar's Collar, Sapphiron Drape…).
- Détail des boss et mécaniques : `knowledge\donjons\raids.md`.
- Les objets de raid sont uniquement des **épiques « Forever »** (ilvl 62 à 75) ; plusieurs objets Classic reviennent (Eskhandar's, Onyxia) avec leurs anciens IDs.


## 5. Guerrier / Warrior

### Fureur / Fury

**Pré-raid** — source : Method 14/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Lionheart Helm / Heaume Coeur-de-lion (#12640) | Forge (Blacksmithing) |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Dark Warder's Pauldrons / Espauliers du Sombre gardien (#22241) | Warder Stilgiss, Profondeurs de Rochenoire |  |
| Dos | Howler's Furs / Fourrure du hurleur (#272414) | 75 Tarnished Undermine Reals |  |
| Torse | Timbermaw Tunic / Tunique grumegueule (#252484) | Travail du cuir |  |
| Poignets | Battleborn Armbraces / Bracières du champ d'honneur (#12936) | Warchief Rend Blackhand, Pic Rochenoire supérieur |  |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Valiant's Waistguard / Sangle des vaillants (#272403) | 125 Tarnished Undermine Reals |  |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Furbolg Berserker's Boots / FR non trouvé (#287033) | Blackmaw Hold (trash) |  |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté |  |
| Bijou 1 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, Pic Rochenoire inférieur |  |
| Bijou 2 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire (For The Horde! / Drakkisath) |  |
| Arme | Persuader / Eloquente (#22384) | Forge (Blacksmithing) |  |
| Main gauche / bouclier | Flurry Axe / Rafaleuse (#871) | Butin du monde (BoE) |  |
| Distance / relique | Bloodseeker / Sanguinaire (#19107) | Victoire en Vallée d'Alterac / butin du monde |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Battlegear of Glory** : Helm of Glory (#280904) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Greathelm of the Colossus / FR non trouvé (#278258) |
| Cou | Riptide Pendant / FR non trouvé (#278933) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Battlegear of Glory** : Shoulders of Glory (#280903) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Drake Root Pauldrons / FR non trouvé (#278394) |
| Dos | Cloak of the Unerring / FR non trouvé (#278412) | Pisteur Mortebrise (Tracker Stillwind), Hyjal Summit | Eskhandar's Pelt / Fourrure d'Eskhandar (#18204) |
| Torse | **Tier 1 – Battlegear of Glory** : Breastplate of Glory (#280902) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Dynastic Breastplate / FR non trouvé (#279486) |
| Poignets | Bracers of Royal Authority / FR non trouvé (#278549) | Onyxia (Repaire d'Onyxia, raid 40) | Bearclaw Bracers / FR non trouvé (#278322) |
| Mains | **Tier 1 – Battlegear of Glory** : Gauntlets of Glory (#280899) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Great-Horn Gauntlets / FR non trouvé (#278537) |
| Taille | Shattering Star Girdle / FR non trouvé (#278303) | Anara Noroît (Anara Chillwind), Hyjal Summit | Girdle of the Drowned / FR non trouvé (#278424) |
| Jambes | **Tier 1 – Battlegear of Glory** : Legplates of Glory (#280901) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Undertow Legplates / FR non trouvé (#278932) |
| Pieds | **Tier 1 – Battlegear of Glory** : Greaves of Glory (#280900) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Rootbreaker Boots / FR non trouvé (#278214) |
| Anneau 1 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Gloomrunner's Ring / FR non trouvé (#278426) |
| Bijoux | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* + Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Vis'kag the Bloodletter / Vis'kag le Saigneur (#17075) | Onyxia (Repaire d'Onyxia, raid 40) | Dreadmire Hatchet / FR non trouvé (#278227) |
| Main gauche / bouclier | Amalgamation Splitter / FR non trouvé (#280207) | Le roi sauvage (The Wild King), Hyjal Summit | Sacred Glade Talwar / FR non trouvé (#278447) ; Eskhandar's Left Claw / Griffe gauche d'Eskhandar (#18202) |
| Distance / relique | Featherstorm Longbow / FR non trouvé (#278219) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Dragonslayer's Javelin / FR non trouvé (#228165) |

### Armes / Arms

**Pré-raid** — source : Method 14/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Lionheart Helm / Heaume Coeur-de-lion (#12640) | Forge (Blacksmithing) |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Dark Warder's Pauldrons / Espauliers du Sombre gardien (#22241) | Warder Stilgiss, Profondeurs de Rochenoire |  |
| Dos | Howler's Furs / Fourrure du hurleur (#272414) | 75 Tarnished Undermine Reals |  |
| Torse | Timbermaw Tunic / Tunique grumegueule (#252484) | Travail du cuir |  |
| Poignets | Vambraces of the Sadist / Protège-bras du sadique (#13400) | Timmy the Cruel, Stratholme | Battleborn Armbraces / Bracières du champ d'honneur (#12936) |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Valiant's Waistguard / Sangle des vaillants (#272403) | 125 Tarnished Undermine Reals |  |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Battleboots of Heroism / Bottes de guerre d’héroïsme (#226857) | Chaîne T0.5 (partie 3) | Furbolg Berserker's Boots / FR non trouvé (#287033) |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté |  |
| Bijou 1 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, Pic Rochenoire inférieur |  |
| Bijou 2 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire (For The Horde! / Drakkisath) |  |
| Arme (2M) | Destiny / Destin (#647) | Butin du monde (BoE) | The Unstoppable Force / La Force irrésistible (#19323) ; Blackblade of Shahram / Lame noire de Shahram (#12592) ; Demonshear / Fléau démoniaque (#13348) |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Bloodseeker / Sanguinaire (#19107) | Victoire en Vallée d'Alterac | Satyr's Bow / Arc du satyre (#18323) ; Blackcrow / Corbeau noir (#12651) ; Deep Jungle Rifle / FR non trouvé (#280020) |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Battlegear of Glory** : Helm of Glory (#280904) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Greathelm of the Colossus / FR non trouvé (#278258) |
| Cou | Riptide Pendant / FR non trouvé (#278933) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Battlegear of Glory** : Shoulders of Glory (#280903) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Drake Root Pauldrons / FR non trouvé (#278394) |
| Dos | Cloak of the Unerring / FR non trouvé (#278412) | Pisteur Mortebrise (Tracker Stillwind), Hyjal Summit | Eskhandar's Pelt / Fourrure d'Eskhandar (#18204) |
| Torse | **Tier 1 – Battlegear of Glory** : Breastplate of Glory (#280902) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Dynastic Breastplate / FR non trouvé (#279486) |
| Poignets | Bracers of Royal Authority / FR non trouvé (#278549) | Onyxia (Repaire d'Onyxia, raid 40) | Bearclaw Bracers / FR non trouvé (#278322) |
| Mains | **Tier 1 – Battlegear of Glory** : Gauntlets of Glory (#280899) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Great-Horn Gauntlets / FR non trouvé (#278537) |
| Taille | Shattering Star Girdle / FR non trouvé (#278303) | Anara Noroît (Anara Chillwind), Hyjal Summit | Girdle of the Drowned / FR non trouvé (#278424) |
| Jambes | **Tier 1 – Battlegear of Glory** : Legplates of Glory (#280901) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Undertow Legplates / FR non trouvé (#278932) |
| Pieds | **Tier 1 – Battlegear of Glory** : Greaves of Glory (#280900) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Rootbreaker Boots / FR non trouvé (#278214) |
| Anneau 1 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Gloomrunner's Ring / FR non trouvé (#278426) |
| Bijoux | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* + Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme (2M) | Wyr'raendor, the Rotcleaver / FR non trouvé (#278217) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | Abysswalker Greathammer / FR non trouvé (#280206) ; Hexcalibur / FR non trouvé (#278661) |
| Distance / relique | Featherstorm Longbow / FR non trouvé (#278219) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Dragonslayer's Javelin / FR non trouvé (#228165) |

### Protection

**Pré-raid** — source : Method 14/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Lionheart Helm / Heaume Coeur-de-lion (#12640) | Forge (Blacksmithing) |  |
| Cou | Horn of Ve'han / Corne de Ve’han (#275736) | Quête « Work Well Done », Mont Hyjal |  |
| Épaules | Pauldrons of Heroism / Espauliers d’héroïsme (#226867) | Chaîne T0.5 (partie 3) |  |
| Dos | Stalwart Cloak / Cape infrangible (#272415) | 75 Tarnished Undermine Reals |  |
| Torse | Breastplate of Heroism / Cuirasse d’héroïsme (#226862) | Chaîne T0.5 (partie 4) |  |
| Poignets | Wristguards of Heroism / Garde-poignets d’héroïsme (#226865) | Chaîne T0.5 (partie 1) |  |
| Mains | Handguards of Heroism / Garde-mains d’héroïsme (#226870) | Chaîne T0.5 (partie 2) |  |
| Taille | Valiant's Waistguard / Sangle des vaillants (#272403) | 125 Tarnished Undermine Reals |  |
| Jambes | Handcrafted Mastersmith Leggings / Jambières de maître forgeron (#13498) | Goraluk Anvilcrack, Pic Rochenoire supérieur |  |
| Pieds | Sabatons of Heroism / Solerets d’héroïsme (#226871) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté |  |
| Bijou 1 | Adaptive Combat Assistant / Assistant de combat adaptatif (#272437) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête Codex of Defense (Dire Maul) |  |
| Arme | Ironfoe / Hostefer (#11684) | Emperor Dagran Thaurissan, Profondeurs de Rochenoire |  |
| Main gauche / bouclier | The Immovable Object / L'Objet inébranlable (#19321) | Vallée d'Alterac, exalté |  |
| Distance / relique | Carapace Spine Crossbow / Arbalète en écaille centrale de carapace (#18738) | Nerub'enkan, Stratholme |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Battleplate of Glory** : Greathelm of Glory (#280910) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Helm of the Unbreakable / FR non trouvé (#278315) |
| Cou | Great Bear's Mark / FR non trouvé (#278323) | Ancien Minderel (Elder Minderel), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Battleplate of Glory** : Pauldrons of Glory (#280909) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Thundercrest Pauldrons / FR non trouvé (#278297) |
| Dos | Regent's Veil / FR non trouvé (#278550) | Onyxia (Repaire d'Onyxia, raid 40) | Cloak of the Unerring / FR non trouvé (#278412) |
| Torse | **Tier 1 – Battleplate of Glory** : Chestguard of Glory (#280908) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Ironoak Breastplate / FR non trouvé (#278207) |
| Poignets | Vambraces of Bound Spirit / FR non trouvé (#278445) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Dream Prison Shackles / FR non trouvé (#278507) |
| Mains | **Tier 1 – Battleplate of Glory** : Handguards of Glory (#280905) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Chillhowl's Dominion / FR non trouvé (#279493) |
| Taille | Belt of Fallen Kingdoms / FR non trouvé (#278513) | Bandalar (Bandalar), Hyjal Summit | Rootbound Girdle / FR non trouvé (#278240) |
| Jambes | **Tier 1 – Battleplate of Glory** : Legguards of Glory (#280907) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Talusguard Legplates / FR non trouvé (#278920) |
| Pieds | **Tier 1 – Battleplate of Glory** : Sabatons of Glory (#280906) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Monolith Sabatons / FR non trouvé (#278439) |
| Anneau 1 | Basaltus' Seal / FR non trouvé (#278269) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Ring of Binding / Anneau de lien (#18813) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Seed of Eternity / FR non trouvé (#278208) (situationnel) | Bandalar (Bandalar), Hyjal Summit | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* |
| Arme | Sacred Glade Talwar / FR non trouvé (#278447) | Conseil des Épines (Council of Thorns), Hyjal Summit | Dreadmire Hatchet / FR non trouvé (#278227) |
| Main gauche / bouclier | Bulwark of Lost Seasons / FR non trouvé (#278216) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | Crystalline Rampart / FR non trouvé (#278658) |


## 6. Paladin

### Vindicte / Retribution

**Pré-raid** — source : Method 9/11 + 14/12 (page recoupée).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Stalwart Helm / Heaume infrangible (#250599) | Forge (Blacksmithing, BoE) | Helm of the Executioner / Heaume de l'Exécuteur (#22411) (Baron Rivendare, Stratholme) |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Quête « Work Well Done », Mont Hyjal |  |
| Épaules | Soulforge Spaulders / Spallières d’Âmeforge (#226969) | Chaîne T0.5 (partie 3) | Truestrike Shoulders / Epaulières de précision (#12927) (Pyroguard Emberseer, UBRS) |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Soulforge Breastplate / Cuirasse d’Âmeforge (#226973) | Chaîne T0.5 (partie 4) | Furbolg Rib Protector / FR non trouvé (#280084) (Sabella No-Eyes, Blackmaw Hold) |
| Poignets | Soulforge Bracers / Brassards d’Âmeforge (#226970) | Chaîne T0.5 (partie 1) | Battleborn Armbraces / Bracières du champ d'honneur (#12936) (Rend Blackhand, UBRS) |
| Mains | Soulforge Gauntlets / Gantelets d’Âmeforge (#226975) | Chaîne T0.5 (partie 2) | Heartflame Gauntlets / FR non trouvé (#280028) (Cinder et Vitrix, Shaper's Terrace) |
| Taille | Soulforge Belt / Ceinture d’Âmeforge (#226971) | Chaîne T0.5 (partie 2) | Vindicator's Belt / Ceinture de redresseur de torts (#272404) (100 Tarnished Undermine Reals) |
| Jambes | Handcrafted Mastersmith Leggings / Jambières de maître forgeron (#13498) | Goraluk Anvilcrack, UBRS |  |
| Pieds | Soulforge Warboots / Bottes de guerre d’Âmeforge (#226974) | Chaîne T0.5 (partie 3) | Furbolg Berserker's Boots / FR non trouvé (#287033) (Blackmaw Hold, trash) |
| Anneau 1 | Don Julio's Band / Anneau de Don Julio (#19325) | Stormpike / Frostwolf, exalté |  |
| Anneau 2 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Bijou 1 | Adaptive Combat Assistant / Assistant de combat adaptatif (#272437) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire |  |
| Arme | Destiny / Destin (#647) | Butin du monde (BoE) | Blackhand Doomsaw / Massacreuse Blackhand (#12583) (Rend Blackhand, UBRS) |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Libram of Fervor / Libram de ferveur (#23203) | Butin du monde (BoE) | Libram of Law / Libram de législation (#272435) (50 Tarnished Undermine Reals) |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Justice Battlegear** : Justice Crown (#280930) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Helm of the Empty Vessel / FR non trouvé (#278432) |
| Cou | Riptide Pendant / FR non trouvé (#278933) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Gorget of Remorse / FR non trouvé (#278475) |
| Épaules | **Tier 1 – Justice Battlegear** : Justice Spaulders (#280929) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Pauldrons of Zin-Azshari / FR non trouvé (#278526) |
| Dos | Cloak of the Unerring / FR non trouvé (#278412) | Pisteur Mortebrise (Tracker Stillwind), Hyjal Summit | Eskhandar's Pelt / Fourrure d'Eskhandar (#18204) |
| Torse | **Tier 1 – Justice Battlegear** : Justice Breastplate (#280928) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Convergence Plate / FR non trouvé (#278500) |
| Poignets | Bracers of Royal Authority / FR non trouvé (#278549) | Onyxia (Repaire d'Onyxia, raid 40) | Dawnbloom Bracers / FR non trouvé (#278545) |
| Mains | **Tier 1 – Justice Battlegear** : Justice Gauntlets (#280925) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Starbreaker Gauntlets / FR non trouvé (#278496) |
| Taille | Shattering Star Girdle / FR non trouvé (#278303) | Anara Noroît (Anara Chillwind), Hyjal Summit | Girdle of the Drowned / FR non trouvé (#278424) |
| Jambes | **Tier 1 – Justice Battlegear** : Justice Leggings (#280927) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Undertow Legplates / FR non trouvé (#278932) |
| Pieds | **Tier 1 – Justice Battlegear** : Justice Greaves (#280926) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Rootbreaker Boots / FR non trouvé (#278214) |
| Anneau 1 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* ou Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme (2M) | Hexcalibur / FR non trouvé (#278661) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Wyr'raendor, the Rotcleaver / FR non trouvé (#278217) ; Abysswalker Greathammer / FR non trouvé (#280206) |

### Sacré / Holy

**Pré-raid** — source : Method (page « Realistic »).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Whitesoul Helm / Heaume d'âme blanche (#12633) | Forge (Blacksmithing) | Living Crown / Couronne vivante (#252561) (Travail du cuir) |
| Cou | Animated Chain Necklace / Chaîne de cou animée (#18723) | Ramstein, Stratholme | Jeweled Amulet of Cainwyn / Amulette de Cainwyn (#1443) (butin du monde, BoE) |
| Épaules | Premier Luminous Shoulders / Épaulières de qualité lumineuses (#272855) | JcJ |  |
| Dos | Drape of Recovery / Drapé de récupération (#272413) | 75 Tarnished Undermine Reals | Hide of the Wild / Peau du Fauve (#18510) (Travail du cuir) |
| Torse | Crownroar Chestplate / FR non trouvé (#280027) | Shaper's Terrace | Breastplate of Salvation / Cuirasse du salut (#250601) (Forge) |
| Poignets | Loomguard Armbraces / Bracières en faisceaux renforcés (#13969) | Scholomance |  |
| Mains | Premier Luminous Gauntlets / Gantelets de qualité lumineux (#273363) | JcJ |  |
| Taille | Whipvine Cord / Corde de vigne-fouet (#18327) | Dire Maul | Sash of Mercy / Echarpe de miséricorde (#14553) (butin du monde, BoE) |
| Jambes | Padre's Trousers / Pantalon du Padre (#18386) | Dire Maul Ouest, Illyanna Ravenoak | Martyr's Legplates / Cuissards de martyr (#250600) (Forge) |
| Pieds | Verdant Footpads / Bottes verdoyantes (#13954) | Stratholme |  |
| Anneau 1 | Fordring's Seal / Sceau de Fordring (#16058) | Chaîne « In Dreams » |  |
| Anneau 2 | Band of Mending / Anneau de guérison (#22334) | Grand Crusader Dathrohan, Stratholme | Warden's Signet of Resolve / Chevalière de détermination de garde (#275983) (The Watchers, exalté) |
| Bijou 1 | Serenity Field / Champ de sérénité (#272439) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Second Wind / Second souffle (#11819) | Profondeurs de Rochenoire |  |
| Arme | Hammer of the Grand Crusader / Marteau du Grand croisé (#18717) | Stratholme |  |
| Main gauche / bouclier | — | (pas de bouclier cité par Method) |  |
| Distance / relique | Libram of Economy / Libram d’économie (#272436) | 50 Tarnished Undermine Reals | Libram of Infusion / Libram d’imprégnation (#279248) (Enchantement) |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Justice Armor** : Justice Headpiece (#280936) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Crown of Vigilance / FR non trouvé (#278451) |
| Cou | Whisperchain Amulet / FR non trouvé (#278453) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Shockseed Amulet / FR non trouvé (#278546) |
| Épaules | **Tier 1 – Justice Armor** : Justice Epaulets (#280935) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Gravesilk Mantle / FR non trouvé (#278942) |
| Dos | Shroud of Vitality / FR non trouvé (#278317) | Ancien Minderel (Elder Minderel), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | **Tier 1 – Justice Armor** : Justice Tunic (#280934) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Aerieguard Breastplate / FR non trouvé (#278296) |
| Poignets | Dawnbloom Bracers / FR non trouvé (#278545) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Spiritbound Wristguards / FR non trouvé (#278257) |
| Mains | **Tier 1 – Justice Armor** : Justice Gloves (#280931) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Gauntlets of Lunar Resolve / FR non trouvé (#278310) |
| Taille | Girdle of Living Granite / FR non trouvé (#278268) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Girdle of Soothing Winds / FR non trouvé (#278295) |
| Jambes | **Tier 1 – Justice Armor** : Justice Legplates (#280933) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Legplates of Mourning / FR non trouvé (#278474) |
| Pieds | **Tier 1 – Justice Armor** : Justice Treads (#280932) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Fallen Grove Sabatons / FR non trouvé (#278253) |
| Anneau 1 | Astraea's Promise / FR non trouvé (#278498) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Darkened Apotheosis Signet / FR non trouvé (#280213) |
| Anneau 2 | Votive Ring / FR non trouvé (#278519) | Bandalar (Bandalar), Hyjal Summit | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Serenity Field / Champ de sérénité (#272439) *(pré-raid conservé)* + Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) (dégâts) |
| Arme | Matron's Call / FR non trouvé (#278551) | Onyxia (Repaire d'Onyxia, raid 40) | Gallowsbough / FR non trouvé (#278664) |
| Main gauche / bouclier | Crystalline Rampart / FR non trouvé (#278658) | Améthrax (Amethrax), Barrow Deeps |  |

### Protection

**Pré-raid** — source : Method 1/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Stalwart Helm / Heaume infrangible (#250599) | Forge (Blacksmithing) |  |
| Cou | Horn of Ve'han / Corne de Ve’han (#275736) | Quête « Work Well Done », Mont Hyjal |  |
| Épaules | Stockade Pauldrons / Espauliers de la prison (#14552) | Butin (BoE) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Deathbone Chestplate / Pansière des ossements (#14624) | Scholomance (set Deathbone) |  |
| Poignets | Warder's Wristguards / Garde-poignets de grand gardien (#250583) | Forge |  |
| Mains | Deathbone Gauntlets / Gantelets des ossements (#14622) | Scholomance (set Deathbone) |  |
| Taille | Deathbone Girdle / Ceinturon des ossements (#14620) | Scholomance (set Deathbone) |  |
| Jambes | Deathbone Legguards / Jambières des ossements (#14623) | Scholomance (set Deathbone) |  |
| Pieds | Deathbone Sabatons / Bottes des ossements (#14621) | Scholomance (set Deathbone) |  |
| Anneau 1 | Ring of Awareness / Anneau de vigilance (#272409) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) | Darkmaster Gandling, Scholomance |  |
| Bijou 1 | Adaptive Combat Assistant / Assistant de combat adaptatif (#272437) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête Codex of Defense |  |
| Arme | Flurry Axe / Rafaleuse (#871) | Butin du monde (BoE) |  |
| Main gauche / bouclier | Draconian Deflector / Déflecteur draconien (#12602) | General Drakkisath, UBRS |  |
| Distance / relique | Libram of Law / Libram de législation (#272435) | 50 Tarnished Undermine Reals |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Justice Battleplate** : Justice Greathelm (#280937) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Helm of the Unbreakable / FR non trouvé (#278315) |
| Cou | Great Bear's Mark / FR non trouvé (#278323) | Ancien Minderel (Elder Minderel), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Justice Battleplate** : Justice Pauldrons (#280942) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Thundercrest Pauldrons / FR non trouvé (#278297) |
| Dos | Regent's Veil / FR non trouvé (#278550) | Onyxia (Repaire d'Onyxia, raid 40) | Cloak of the Unerring / FR non trouvé (#278412) |
| Torse | **Tier 1 – Justice Battleplate** : Justice Chestguard (#280941) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Ironoak Breastplate / FR non trouvé (#278207) |
| Poignets | Vambraces of Bound Spirit / FR non trouvé (#278445) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Dream Prison Shackles / FR non trouvé (#278507) |
| Mains | **Tier 1 – Justice Battleplate** : Justice Handguards (#280938) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Suffocating Gauntlets / FR non trouvé (#278418) |
| Taille | Belt of Fallen Kingdoms / FR non trouvé (#278513) | Bandalar (Bandalar), Hyjal Summit | Rootbound Girdle / FR non trouvé (#278240) |
| Jambes | **Tier 1 – Justice Battleplate** : Justice Legguards (#280940) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Legguards of the Last Stand / FR non trouvé (#278267) |
| Pieds | **Tier 1 – Justice Battleplate** : Justice Sabatons (#280939) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Monolith Sabatons / FR non trouvé (#278439) |
| Anneau 1 | Basaltus' Seal / FR non trouvé (#278269) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Ring of Binding / Anneau de lien (#18813) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Seed of Eternity / FR non trouvé (#278208) (situationnel) | Bandalar (Bandalar), Hyjal Summit | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* |
| Arme | Sacred Glade Talwar / FR non trouvé (#278447) | Conseil des Épines (Council of Thorns), Hyjal Summit | Deepscar Knucklebreaker / FR non trouvé (#278555) |
| Main gauche / bouclier | Bulwark of Lost Seasons / FR non trouvé (#278216) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | Crystalline Rampart / FR non trouvé (#278658) |


## 7. Chasseur / Hunter

### Maîtrise des bêtes / Beast Mastery

**Pré-raid** — source : Method (page chasseur).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Black Dragonscale Helm / Heaume en écailles de dragon noir (#252605) | Travail du cuir |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Stratholme Militia Shoulderguard / Garde-épaules de la milice de Stratholme (#18742) | Stratholme / BoE |  |
| Dos | Cape of the Black Baron / Cape du baron noir (#13340) | Baron Rivendare, Stratholme |  |
| Torse | Dawn Armor / Armure de l’aube (#252483) | Travail du cuir |  |
| Poignets | Beastmaster's Bindings / Manchettes de belluaire (#226885) | Chaîne T0.5 (partie 1) |  |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Marksman's Girdle / Ceinturon de tireur d'élite (#22232) | Urok Doomhowl, Pic Rochenoire |  |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Windreaver Greaves / Bottes du Déchirevent (#13967) | Kirtonos, Scholomance |  |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté (+75 po) |  |
| Bijou 1 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire |  |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS |  |
| Arme | Legionite Glaive / Glaive en légionite (#250619) | Forge (Blacksmithing) |  |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Bloodseeker / Sanguinaire (#19107) | Butin du monde (BoE) |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Crown of the Crescent Hunt / FR non trouvé (#278302) | Anara Noroît (Anara Chillwind), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Helm (#280898) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Wildstalker Armor** : Wildstalker's Spaulders (#280897) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Spaulders of the King's Hunt / FR non trouvé (#278410) |
| Dos | Omenfur Pelt / FR non trouvé (#278962) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Phantom Commander Cloak / FR non trouvé (#278259) |
| Torse | **Tier 1 – Wildstalker Armor** : Wildstalker's Breastplate (#280896) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Cuirass of the Broken Oath / FR non trouvé (#278275) |
| Poignets | Kindred Bands / FR non trouvé (#278499) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Sky-Shorn Bracers / FR non trouvé (#278473) |
| Mains | Longwatch Handguards / FR non trouvé (#278205) | Bandalar (Bandalar), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Gauntlets (#280893) |
| Taille | Belt of Endless Marches / FR non trouvé (#278256) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Moonsplitter Cord / FR non trouvé (#278308) |
| Jambes | Leggings of Borrowed Flesh / FR non trouvé (#278436) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Legguards (#280895) |
| Pieds | Pulsewalker Boots / FR non trouvé (#278919) | Améthrax (Amethrax), Barrow Deeps | **Tier 1 – Wildstalker Armor** : Wildstalker's Greaves (#280894) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Anneau 2 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Ring of Root and Star / FR non trouvé (#278506) |
| Bijoux | Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Strataspike / FR non trouvé (#278614) | Améthrax (Amethrax), Barrow Deeps | Blackmaw Chopper / FR non trouvé (#278669) |
| Distance / relique | Featherstorm Longbow / FR non trouvé (#278219) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Crystalstring Hornbow / FR non trouvé (#278666) |

### Précision / Marksmanship

**Pré-raid** — source : Method (page chasseur).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Black Dragonscale Helm / Heaume en écailles de dragon noir (#252605) | Travail du cuir |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Stratholme Militia Shoulderguard / Garde-épaules de la milice de Stratholme (#18742) | Stratholme / BoE |  |
| Dos | Cape of the Black Baron / Cape du baron noir (#13340) | Baron Rivendare, Stratholme |  |
| Torse | Dawn Armor / Armure de l’aube (#252483) | Travail du cuir |  |
| Poignets | Beastmaster's Bindings / Manchettes de belluaire (#226885) | Chaîne T0.5 (partie 1) |  |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Marksman's Girdle / Ceinturon de tireur d'élite (#22232) | Urok Doomhowl, Pic Rochenoire |  |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Windreaver Greaves / Bottes du Déchirevent (#13967) | Kirtonos, Scholomance |  |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté (+75 po) |  |
| Bijou 1 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire |  |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS |  |
| Arme | Legionite Glaive / Glaive en légionite (#250619) | Forge (Blacksmithing) |  |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Bloodseeker / Sanguinaire (#19107) | Butin du monde (BoE) |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Crown of the Crescent Hunt / FR non trouvé (#278302) | Anara Noroît (Anara Chillwind), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Helm (#280898) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Wildstalker Armor** : Wildstalker's Spaulders (#280897) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Spaulders of the King's Hunt / FR non trouvé (#278410) |
| Dos | Omenfur Pelt / FR non trouvé (#278962) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Phantom Commander Cloak / FR non trouvé (#278259) |
| Torse | **Tier 1 – Wildstalker Armor** : Wildstalker's Breastplate (#280896) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Cuirass of the Broken Oath / FR non trouvé (#278275) |
| Poignets | Kindred Bands / FR non trouvé (#278499) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Sky-Shorn Bracers / FR non trouvé (#278473) |
| Mains | Longwatch Handguards / FR non trouvé (#278205) | Bandalar (Bandalar), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Gauntlets (#280893) |
| Taille | Belt of Endless Marches / FR non trouvé (#278256) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Moonsplitter Cord / FR non trouvé (#278308) |
| Jambes | Leggings of Borrowed Flesh / FR non trouvé (#278436) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Legguards (#280895) |
| Pieds | Pulsewalker Boots / FR non trouvé (#278919) | Améthrax (Amethrax), Barrow Deeps | **Tier 1 – Wildstalker Armor** : Wildstalker's Greaves (#280894) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Anneau 2 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Ring of Root and Star / FR non trouvé (#278506) |
| Bijoux | Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Strataspike / FR non trouvé (#278614) | Améthrax (Amethrax), Barrow Deeps | Blackmaw Chopper / FR non trouvé (#278669) |
| Distance / relique | Featherstorm Longbow / FR non trouvé (#278219) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Crystalstring Hornbow / FR non trouvé (#278666) |

### Survie / Survival

**Pré-raid** — source : Method (page chasseur).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Black Dragonscale Helm / Heaume en écailles de dragon noir (#252605) | Travail du cuir |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Stratholme Militia Shoulderguard / Garde-épaules de la milice de Stratholme (#18742) | Stratholme / BoE |  |
| Dos | Cape of the Black Baron / Cape du baron noir (#13340) | Baron Rivendare, Stratholme |  |
| Torse | Dawn Armor / Armure de l’aube (#252483) | Travail du cuir |  |
| Poignets | Beastmaster's Bindings / Manchettes de belluaire (#226885) | Chaîne T0.5 (partie 1) |  |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Marksman's Girdle / Ceinturon de tireur d'élite (#22232) | Urok Doomhowl, Pic Rochenoire |  |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Windreaver Greaves / Bottes du Déchirevent (#13967) | Kirtonos, Scholomance |  |
| Anneau 1 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté (+75 po) |  |
| Bijou 1 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire |  |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS |  |
| Arme | Teebu's Blazing Longsword / Epée flamboyante de Teebu (#1728) | Butin du monde (BoE) |  |
| Main gauche / bouclier | Distracting Dagger / Dague de distraction (#18392) | Prince Tortheldrin, Dire Maul |  |
| Distance / relique | Bloodseeker / Sanguinaire (#19107) | Butin du monde (BoE) |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Crown of the Crescent Hunt / FR non trouvé (#278302) | Anara Noroît (Anara Chillwind), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Helm (#280898) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Wildstalker Armor** : Wildstalker's Spaulders (#280897) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Spaulders of the King's Hunt / FR non trouvé (#278410) |
| Dos | Omenfur Pelt / FR non trouvé (#278962) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Phantom Commander Cloak / FR non trouvé (#278259) |
| Torse | **Tier 1 – Wildstalker Armor** : Wildstalker's Breastplate (#280896) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Cuirass of the Broken Oath / FR non trouvé (#278275) |
| Poignets | Kindred Bands / FR non trouvé (#278499) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Sky-Shorn Bracers / FR non trouvé (#278473) |
| Mains | Longwatch Handguards / FR non trouvé (#278205) | Bandalar (Bandalar), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Gauntlets (#280893) |
| Taille | Belt of Endless Marches / FR non trouvé (#278256) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Moonsplitter Cord / FR non trouvé (#278308) |
| Jambes | Leggings of Borrowed Flesh / FR non trouvé (#278436) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | **Tier 1 – Wildstalker Armor** : Wildstalker's Legguards (#280895) |
| Pieds | Pulsewalker Boots / FR non trouvé (#278919) | Améthrax (Amethrax), Barrow Deeps | **Tier 1 – Wildstalker Armor** : Wildstalker's Greaves (#280894) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Anneau 2 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Ring of Root and Star / FR non trouvé (#278506) |
| Bijoux | Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Strataspike / FR non trouvé (#278614) | Améthrax (Amethrax), Barrow Deeps | Blackmaw Chopper / FR non trouvé (#278669) |
| Main gauche / bouclier | Amalgamation Splitter / FR non trouvé (#280207) | Le roi sauvage (The Wild King), Hyjal Summit |  |
| Distance / relique | Featherstorm Longbow / FR non trouvé (#278219) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Crystalstring Hornbow / FR non trouvé (#278666) |


## 8. Voleur / Rogue

### Combat

**Pré-raid** — source : Method (page Sinister Strike).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Darkmantle Cap / Coiffe Sombremante (#226829) | Chaîne T0.5 (partie 4) | Shadowcraft Cap / Cagoule Sombreruse (#16707) (Darkmaster Gandling, Scholomance) |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » | Beads of Ogre Might / Perles de puissance ogre (#22150) (quête Dire Maul) |
| Épaules | Darkmantle Spaulders / Spallières Sombremante (#226826) | Chaîne T0.5 (partie 3) | Shadowcraft Spaulders / Spallières Sombreruse (#16708) (Cannon Master Willey, Stratholme) |
| Dos | Howler's Furs / Fourrure du hurleur (#272414) | 75 Tarnished Undermine Reals | Cape of the Black Baron / Cape du baron noir (#13340) |
| Torse | Dawn Armor / Armure de l’aube (#252483) | Travail du cuir |  |
| Poignets | Darkmantle Bracers / Brassards Sombremante (#226830) | Chaîne T0.5 (partie 1) | Shadowcraft Bracers / Brassards Sombreruse (#16710) (Scholomance, BoE) |
| Mains | Devilsaur Gauntlets / Gantelets diablosaures (#15063) | Travail du cuir |  |
| Taille | Assassin's Waistguard / Sangle d’assassin (#272395) | 75 Tarnished Undermine Reals [Method : « Vendor »] | Shadowcraft Belt / Ceinture Sombreruse (#16713) (Quartermaster Zigris, Pic Rochenoire) |
| Jambes | Devilsaur Leggings / Jambières diablosaures (#15062) | Travail du cuir |  |
| Pieds | Darkmantle Footpads / Souliers Sombremante (#226831) | Chaîne T0.5 (partie 3) | Shadowcraft Boots / Bottes Sombreruse (#16711) (Rattlegore, Scholomance) |
| Anneau 1 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté | Blackstone Ring / Anneau de noirepierre (#17713) (Princess Theradras, Maraudon) |
| Anneau 2 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | Tarnished Undermine Reals | Tarnished Elven Ring / Anneau elfique terni (#18500) (Gordok Tribute, Dire Maul) |
| Bijou 1 | Hand of Justice / Main de justice (#11815) | Emperor Dagran Thaurissan, Profondeurs de Rochenoire | Blackhand's Breadth / Plaque de Blackhand (#13965) |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS | Behemoth Bones / FR non trouvé (#280065) (Blackmaw Behemoth, Blackmaw Hold) |
| Arme | Persuader / Eloquente (#22384) | Forge (Blacksmithing) | Talon of Tor'rel / FR non trouvé (#280012) (Tor'Rel, Shaper's Terrace) |
| Main gauche / bouclier | Flurry Axe / Rafaleuse (#871) | Butin du monde (BoE) | Heartseeker / Crève-coeur (#12783) (Forge) |
| Distance / relique | Satyr's Bow / Arc du satyre (#18323) | Zevrim Thornhoof, Dire Maul | Deep Jungle Rifle / FR non trouvé (#280020) (Thunderhoof, Shaper's Terrace) |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grimstitch Armor** : Grimstitch Mask (#280877) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Mask of Festering Madness / FR non trouvé (#278237) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Grimstitch Armor** : Grimstitch Spaulders (#280876) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Twin Fang Mantle / FR non trouvé (#278660) |
| Dos | Phantom Commander Cloak / FR non trouvé (#278259) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Omenfur Pelt / FR non trouvé (#278962) |
| Torse | **Tier 1 – Grimstitch Armor** : Grimstitch Chestpiece (#280879) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Tunic of the Restless / FR non trouvé (#278449) |
| Poignets | Bands of the Abyss / FR non trouvé (#278435) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Stillwind's Bindings / FR non trouvé (#278502) |
| Mains | **Tier 1 – Grimstitch Armor** : Grimstitch Gloves (#280875) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Godhunter Grips / FR non trouvé (#278390) |
| Taille | Moonsplitter Cord / FR non trouvé (#278308) | Anara Noroît (Anara Chillwind), Hyjal Summit | Winterhide Cinch / FR non trouvé (#278616) |
| Jambes | **Tier 1 – Grimstitch Armor** : Grimstitch Pants (#280872) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Nightsaber Leggings / FR non trouvé (#279488) |
| Pieds | **Tier 1 – Grimstitch Armor** : Grimstitch Boots (#280878) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Stillwater Striders / FR non trouvé (#278930) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Ring of Last Light / FR non trouvé (#278311) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Bijoux | Hand of Justice / Main de justice (#11815) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Vis'kag the Bloodletter / Vis'kag le Saigneur (#17075) | Onyxia (Repaire d'Onyxia, raid 40) | Rumination / FR non trouvé (#278218) |
| Main gauche / bouclier | Eskhandar's Left Claw / Griffe gauche d'Eskhandar (#18202) | Bandalar (Bandalar), Hyjal Summit | Stormwraith's Talon / FR non trouvé (#278220) ; Amalgamation Splitter / FR non trouvé (#280207) |
| Distance / relique | Wraithfang Knives / FR non trouvé (#278260) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Dragonslayer's Javelin / FR non trouvé (#228165) |

### Assassinat / Assassination

**Pré-raid** — source : Method (page build dague / Backstab).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Darkmantle Cap / Coiffe Sombremante (#226829) | Chaîne T0.5 (partie 4) | Shadowcraft Cap / Cagoule Sombreruse (#16707) |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » | Beads of Ogre Might / Perles de puissance ogre (#22150) |
| Épaules | Stormshroud Shoulders / Epaulières tempétueuses (#15058) | Travail du cuir | Darkmantle Spaulders / Spallières Sombremante (#226826) |
| Dos | Howler's Furs / Fourrure du hurleur (#272414) | 75 Tarnished Undermine Reals |  |
| Torse | Darkmantle Tunic / Tunique Sombremante (#226825) | Chaîne T0.5 (partie 4) |  |
| Poignets | Darkmantle Bracers / Brassards Sombremante (#226830) | Chaîne T0.5 (partie 1) |  |
| Mains | Stormshroud Gloves / Gants tempétueux (#21278) | Travail du cuir |  |
| Taille | Assassin's Waistguard / Sangle d’assassin (#272395) | 75 Tarnished Undermine Reals |  |
| Jambes | Stormshroud Pants / Pantalon tempétueux (#15057) | Travail du cuir |  |
| Pieds | Darkmantle Footpads / Souliers Sombremante (#226831) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté |  |
| Anneau 2 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Bijou 1 | Hand of Justice / Main de justice (#11815) | Emperor Dagran Thaurissan, BRD |  |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS |  |
| Arme | Felstriker / Trucidante (#12590) | Blackhand, Pic Rochenoire supérieur |  |
| Main gauche / bouclier | Distracting Dagger / Dague de distraction (#18392) | Prince Tortheldrin, Dire Maul |  |
| Distance / relique | Satyr's Bow / Arc du satyre (#18323) | Zevrim Thornhoof, Dire Maul |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grimstitch Armor** : Grimstitch Mask (#280877) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Mask of Festering Madness / FR non trouvé (#278237) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Grimstitch Armor** : Grimstitch Spaulders (#280876) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Twin Fang Mantle / FR non trouvé (#278660) |
| Dos | Phantom Commander Cloak / FR non trouvé (#278259) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Omenfur Pelt / FR non trouvé (#278962) |
| Torse | **Tier 1 – Grimstitch Armor** : Grimstitch Chestpiece (#280879) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Tunic of the Restless / FR non trouvé (#278449) |
| Poignets | Bands of the Abyss / FR non trouvé (#278435) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Stillwind's Bindings / FR non trouvé (#278502) |
| Mains | **Tier 1 – Grimstitch Armor** : Grimstitch Gloves (#280875) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Godhunter Grips / FR non trouvé (#278390) |
| Taille | Moonsplitter Cord / FR non trouvé (#278308) | Anara Noroît (Anara Chillwind), Hyjal Summit | Winterhide Cinch / FR non trouvé (#278616) |
| Jambes | **Tier 1 – Grimstitch Armor** : Grimstitch Pants (#280872) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Nightsaber Leggings / FR non trouvé (#279488) |
| Pieds | **Tier 1 – Grimstitch Armor** : Grimstitch Boots (#280878) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Stillwater Striders / FR non trouvé (#278930) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Ring of Last Light / FR non trouvé (#278311) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Bijoux | Hand of Justice / Main de justice (#11815) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Secare'alas, Edge of Shattering Skies / FR non trouvé (#278461) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Felstriker / Trucidante (#12590) *(pré-raid conservé)* |
| Main gauche / bouclier | Deceit / FR non trouvé (#228162) | Onyxia (Repaire d'Onyxia, raid 40) | Distracting Dagger / Dague de distraction (#18392) *(pré-raid conservé)* |
| Distance / relique | Wraithfang Knives / FR non trouvé (#278260) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Dragonslayer's Javelin / FR non trouvé (#228165) |

### Finesse / Subtlety

**Pré-raid** — source : Method (page build dague / Backstab).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Darkmantle Cap / Coiffe Sombremante (#226829) | Chaîne T0.5 (partie 4) | Shadowcraft Cap / Cagoule Sombreruse (#16707) |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » | Beads of Ogre Might / Perles de puissance ogre (#22150) |
| Épaules | Stormshroud Shoulders / Epaulières tempétueuses (#15058) | Travail du cuir | Darkmantle Spaulders / Spallières Sombremante (#226826) |
| Dos | Howler's Furs / Fourrure du hurleur (#272414) | 75 Tarnished Undermine Reals |  |
| Torse | Darkmantle Tunic / Tunique Sombremante (#226825) | Chaîne T0.5 (partie 4) |  |
| Poignets | Darkmantle Bracers / Brassards Sombremante (#226830) | Chaîne T0.5 (partie 1) |  |
| Mains | Stormshroud Gloves / Gants tempétueux (#21278) | Travail du cuir |  |
| Taille | Assassin's Waistguard / Sangle d’assassin (#272395) | 75 Tarnished Undermine Reals |  |
| Jambes | Stormshroud Pants / Pantalon tempétueux (#15057) | Travail du cuir |  |
| Pieds | Darkmantle Footpads / Souliers Sombremante (#226831) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté |  |
| Anneau 2 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | 75 Tarnished Undermine Reals |  |
| Bijou 1 | Hand of Justice / Main de justice (#11815) | Emperor Dagran Thaurissan, BRD |  |
| Bijou 2 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, UBRS |  |
| Arme | Felstriker / Trucidante (#12590) | Blackhand, Pic Rochenoire supérieur |  |
| Main gauche / bouclier | Distracting Dagger / Dague de distraction (#18392) | Prince Tortheldrin, Dire Maul |  |
| Distance / relique | Satyr's Bow / Arc du satyre (#18323) | Zevrim Thornhoof, Dire Maul |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grimstitch Armor** : Grimstitch Mask (#280877) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Mask of Festering Madness / FR non trouvé (#278237) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Grimstitch Armor** : Grimstitch Spaulders (#280876) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Twin Fang Mantle / FR non trouvé (#278660) |
| Dos | Phantom Commander Cloak / FR non trouvé (#278259) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Omenfur Pelt / FR non trouvé (#278962) |
| Torse | **Tier 1 – Grimstitch Armor** : Grimstitch Chestpiece (#280879) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Tunic of the Restless / FR non trouvé (#278449) |
| Poignets | Bands of the Abyss / FR non trouvé (#278435) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Stillwind's Bindings / FR non trouvé (#278502) |
| Mains | **Tier 1 – Grimstitch Armor** : Grimstitch Gloves (#280875) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Godhunter Grips / FR non trouvé (#278390) |
| Taille | Moonsplitter Cord / FR non trouvé (#278308) | Anara Noroît (Anara Chillwind), Hyjal Summit | Winterhide Cinch / FR non trouvé (#278616) |
| Jambes | **Tier 1 – Grimstitch Armor** : Grimstitch Pants (#280872) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Nightsaber Leggings / FR non trouvé (#279488) |
| Pieds | **Tier 1 – Grimstitch Armor** : Grimstitch Boots (#280878) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Stillwater Striders / FR non trouvé (#278930) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Ring of Last Light / FR non trouvé (#278311) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Bijoux | Hand of Justice / Main de justice (#11815) *(pré-raid conservé)* + Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Secare'alas, Edge of Shattering Skies / FR non trouvé (#278461) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Felstriker / Trucidante (#12590) *(pré-raid conservé)* |
| Main gauche / bouclier | Deceit / FR non trouvé (#228162) | Onyxia (Repaire d'Onyxia, raid 40) | Distracting Dagger / Dague de distraction (#18392) *(pré-raid conservé)* |
| Distance / relique | Wraithfang Knives / FR non trouvé (#278260) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Dragonslayer's Javelin / FR non trouvé (#228165) |


## 9. Prêtre / Priest

### Sacré / Holy

**Pré-raid** — source : Method 2/12 (« en cours »).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Mooncloth Circlet / Diadème en étoffe lunaire (#14140) | Couture (BoE) | Living Crown / Couronne vivante (#252561) |
| Cou | Animated Chain Necklace / Chaîne de cou animée (#18723) | Ramstein, Stratholme |  |
| Épaules | Mooncloth Shoulders / Epaulières en étoffe lunaire (#14139) | Couture (BoE) |  |
| Dos | Hide of the Wild / Peau du Fauve (#18510) | Travail du cuir (BoE) |  |
| Torse | Truefaith Vestments / Habit de vraie foi (#14154) | Couture (BoP) |  |
| Poignets | Dryad's Wrist Bindings / Manchettes de dryade (#19597) | Sentinelles d'Aile-argent / Voltigeurs Chanteguerre, exalté |  |
| Mains | Hands of the Exalted Herald / Gants du héraut exalté (#12554) | Princesse Moira, Profondeurs de Rochenoire |  |
| Taille | Penitent's Cinch / Cordelière de pénitence (#272394) | Pix Xizzix (Tarnished Undermine Reals) |  |
| Jambes | Padre's Trousers / Pantalon du Padre (#18386) | Illyanna Ravenoak, Dire Maul Ouest |  |
| Pieds | Swarmtender's Footpads / Souliers de couve-colonie (#275609) | Couture (Cercle cénarien honoré, BoE) |  |
| Anneau 1 | Warden's Signet of Resolve / Chevalière de détermination de garde (#275983) | The Watchers, exalté |  |
| Anneau 2 | Fordring's Seal / Sceau de Fordring (#16058) | Chaîne « In Dreams » |  |
| Bijou 1 | Darkmoon Card: Blue Dragon / Carte de Sombrelune : Dragon bleu (#19288) | Foire de Sombrelune |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Holy Bologna », Dire Maul |  |
| Arme | Gift of the Elven Magi / Don des magi elfes (#13360) | Dathrohan, Stratholme | Glowing Brightwood Staff / Bâton des bois luminescent (#812) (2M, butin du monde BoE) |
| Main gauche / bouclier | Lei of the Lifegiver / Lei du Donneur de vie (#19312) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Vestments of Conviction** : Halo of Conviction (#280918) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Headdress of Enduring Faith / FR non trouvé (#278318) |
| Cou | Whisperchain Amulet / FR non trouvé (#278453) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Shockseed Amulet / FR non trouvé (#278546) |
| Épaules | **Tier 1 – Vestments of Conviction** : Pauldrons of Conviction (#280917) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Shoulders of the First Priestess / FR non trouvé (#279487) |
| Dos | Shroud of Vitality / FR non trouvé (#278317) | Ancien Minderel (Elder Minderel), Hyjal Summit | Sapphiron Drape / Drapé de Saphiron (#17078) |
| Torse | **Tier 1 – Vestments of Conviction** : Robes of Conviction (#280912) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Robe of Unseen Whispers / FR non trouvé (#278420) |
| Poignets | Shackles of Lost Sisters / FR non trouvé (#278505) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Specterskin Bracers / FR non trouvé (#278434) |
| Mains | **Tier 1 – Vestments of Conviction** : Handguards of Conviction (#280913) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Last Seer's Handwraps / FR non trouvé (#278508) |
| Taille | Belt of Restorative Gales / FR non trouvé (#278272) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Stagspeaker Sash / FR non trouvé (#279491) |
| Jambes | **Tier 1 – Vestments of Conviction** : Leggings of Conviction (#280915) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Moonwoven Leggings / FR non trouvé (#278203) |
| Pieds | **Tier 1 – Vestments of Conviction** : Boots of Conviction (#280914) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Blackthorne Boots / FR non trouvé (#278501) |
| Anneau 1 | Astraea's Promise / FR non trouvé (#278498) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Darkened Apotheosis Signet / FR non trouvé (#280213) |
| Anneau 2 | Votive Ring / FR non trouvé (#278519) | Bandalar (Bandalar), Hyjal Summit | Band of the Bound Wyrm / FR non trouvé (#278395) |
| Bijoux | Darkmoon Card: Blue Dragon / Carte de Sombrelune : Dragon bleu (#19288) *(pré-raid conservé)* + Serenity Field / Champ de sérénité (#272439) *(pré-raid conservé)* | voir tableau pré-raid | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* |
| Arme | Matron's Call / FR non trouvé (#278551) | Onyxia (Repaire d'Onyxia, raid 40) | Gallowsbough / FR non trouvé (#278664) ; Twisted Bough of the World Tree / FR non trouvé (#266151) |
| Main gauche / bouclier | Despair's End / FR non trouvé (#278405) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ancient Cornerstone Grimoire / Ancien Grimoire de Cornerstone (#17067) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Discipline

**Pré-raid** — source : [D] Method n'a pas de page Discipline (404) : liste Sacré reprise.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Mooncloth Circlet / Diadème en étoffe lunaire (#14140) | Couture (BoE) | Living Crown / Couronne vivante (#252561) |
| Cou | Animated Chain Necklace / Chaîne de cou animée (#18723) | Ramstein, Stratholme |  |
| Épaules | Mooncloth Shoulders / Epaulières en étoffe lunaire (#14139) | Couture (BoE) |  |
| Dos | Hide of the Wild / Peau du Fauve (#18510) | Travail du cuir (BoE) |  |
| Torse | Truefaith Vestments / Habit de vraie foi (#14154) | Couture (BoP) |  |
| Poignets | Dryad's Wrist Bindings / Manchettes de dryade (#19597) | Sentinelles d'Aile-argent / Voltigeurs Chanteguerre, exalté |  |
| Mains | Hands of the Exalted Herald / Gants du héraut exalté (#12554) | Princesse Moira, Profondeurs de Rochenoire |  |
| Taille | Penitent's Cinch / Cordelière de pénitence (#272394) | Pix Xizzix (Tarnished Undermine Reals) |  |
| Jambes | Padre's Trousers / Pantalon du Padre (#18386) | Illyanna Ravenoak, Dire Maul Ouest |  |
| Pieds | Swarmtender's Footpads / Souliers de couve-colonie (#275609) | Couture (Cercle cénarien honoré, BoE) |  |
| Anneau 1 | Warden's Signet of Resolve / Chevalière de détermination de garde (#275983) | The Watchers, exalté |  |
| Anneau 2 | Fordring's Seal / Sceau de Fordring (#16058) | Chaîne « In Dreams » |  |
| Bijou 1 | Darkmoon Card: Blue Dragon / Carte de Sombrelune : Dragon bleu (#19288) | Foire de Sombrelune |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Holy Bologna », Dire Maul |  |
| Arme | Gift of the Elven Magi / Don des magi elfes (#13360) | Dathrohan, Stratholme | Glowing Brightwood Staff / Bâton des bois luminescent (#812) (2M, butin du monde BoE) |
| Main gauche / bouclier | Lei of the Lifegiver / Lei du Donneur de vie (#19312) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Vestments of Conviction** : Halo of Conviction (#280918) | jeton Corrupted Helm of the Sentinel (Onyxia) puis quête de Loren Ravenlock | Headdress of Enduring Faith / FR non trouvé (#278318) |
| Cou | Whisperchain Amulet / FR non trouvé (#278453) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Shockseed Amulet / FR non trouvé (#278546) |
| Épaules | **Tier 1 – Vestments of Conviction** : Pauldrons of Conviction (#280917) | jeton Corrupted Pauldrons of the Sentinel (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Shoulders of the First Priestess / FR non trouvé (#279487) |
| Dos | Shroud of Vitality / FR non trouvé (#278317) | Ancien Minderel (Elder Minderel), Hyjal Summit | Sapphiron Drape / Drapé de Saphiron (#17078) |
| Torse | **Tier 1 – Vestments of Conviction** : Robes of Conviction (#280912) | jeton Corrupted Chestguard of the Sentinel (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Robe of Unseen Whispers / FR non trouvé (#278420) |
| Poignets | Shackles of Lost Sisters / FR non trouvé (#278505) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Specterskin Bracers / FR non trouvé (#278434) |
| Mains | **Tier 1 – Vestments of Conviction** : Handguards of Conviction (#280913) | jeton Corrupted Gloves of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Last Seer's Handwraps / FR non trouvé (#278508) |
| Taille | Belt of Restorative Gales / FR non trouvé (#278272) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Stagspeaker Sash / FR non trouvé (#279491) |
| Jambes | **Tier 1 – Vestments of Conviction** : Leggings of Conviction (#280915) | jeton Corrupted Leggings of the Sentinel (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Moonwoven Leggings / FR non trouvé (#278203) |
| Pieds | **Tier 1 – Vestments of Conviction** : Boots of Conviction (#280914) | jeton Corrupted Boots of the Sentinel (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Blackthorne Boots / FR non trouvé (#278501) |
| Anneau 1 | Astraea's Promise / FR non trouvé (#278498) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Darkened Apotheosis Signet / FR non trouvé (#280213) |
| Anneau 2 | Votive Ring / FR non trouvé (#278519) | Bandalar (Bandalar), Hyjal Summit | Band of the Bound Wyrm / FR non trouvé (#278395) |
| Bijoux | Darkmoon Card: Blue Dragon / Carte de Sombrelune : Dragon bleu (#19288) *(pré-raid conservé)* + Serenity Field / Champ de sérénité (#272439) *(pré-raid conservé)* | voir tableau pré-raid | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* |
| Arme | Matron's Call / FR non trouvé (#278551) | Onyxia (Repaire d'Onyxia, raid 40) | Gallowsbough / FR non trouvé (#278664) ; Twisted Bough of the World Tree / FR non trouvé (#266151) |
| Main gauche / bouclier | Despair's End / FR non trouvé (#278405) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ancient Cornerstone Grimoire / Ancien Grimoire de Cornerstone (#17067) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Ombre / Shadow

**Pré-raid** — source : Method 4/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Virtuous Cowl / Capuche vertueuse (#226957) | Chaîne T0.5 (partie 4) |  |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Cannonmaster Wiley, Stratholme |  |
| Épaules | Virtuous Mantle / Mantelet vertueux (#226951) | Chaîne T0.5 (partie 3) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Robe of Winter Night / Robe de la nuit hivernale (#14136) | Couture (BoE) |  |
| Poignets | Virtuous Wraps / Couvre-bras vertueux (#226953) | Chaîne T0.5 (partie 1) |  |
| Mains | Virtuous Hands / Mains vertueuses (#226958) | Chaîne T0.5 (partie 2) |  |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture |  |
| Jambes | Virtuous Leggings / Jambières vertueuses (#226956) | Chaîne T0.5 (partie 3) |  |
| Pieds | Virtuous Sandals / Sandales vertueuses (#226952) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Eye of Orgrimmar / Oeil d'Orgrimmar (#12545) | Quête « The Princess Saved » (Horde) | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) | Darkmaster Gandling, Scholomance |  |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Eye of the Beast / Oeil de la Bête (#13968) | Quête « For The Horde! » |  |
| Arme | Mindfang / Croc de l'esprit (#20214) | Bassin d'Arathi, exalté | Ironbark Staff / Bâton d'écorcefer (#20220) (2M, Arathi exalté) |
| Main gauche / bouclier | Tome of Shadow Force / Tome de force d'ombre (#19309) | Vallée d'Alterac, exalté |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance | [D] baguette non citée par Method pour l'Ombre |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Shawl of the Seventh Vision / FR non trouvé (#279484) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Raiments of Conviction** : Crown of Conviction (#280924) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | Dreamless Sky Epaulets / FR non trouvé (#278441) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | **Tier 1 – Raiments of Conviction** : Mantle of Conviction (#280923) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Sapphiron Drape / Drapé de Saphiron (#17078) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Raiments of Conviction** : Garb of Conviction (#280919) |
| Poignets | Moonwake Bands / FR non trouvé (#278210) | Bandalar (Bandalar), Hyjal Summit | Shackles of Lost Sisters / FR non trouvé (#278505) (soin) |
| Mains | Mirewoven Mitts / FR non trouvé (#278413) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | **Tier 1 – Raiments of Conviction** : Gloves of Conviction (#280920) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Leggings of Overwhelming Power / FR non trouvé (#279495) | Puits du chagrin (Well of Sorrow), Barrow Deeps | **Tier 1 – Raiments of Conviction** : Pants of Conviction (#280922) |
> ⚠ Hotfix du 17/12 : le Pattern: Pants of Conviction acheté avec un Seal of Armorsmithing demande d'avoir fini la quête « Friendly Advice » (avant : la spécialisation Gants débloquée plus tard).
| Pieds | Shriekstep Slippers / FR non trouvé (#278463) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | **Tier 1 – Raiments of Conviction** : Treads of Conviction (#280921) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Key to the Kingdom / FR non trouvé (#228166) |
| Main gauche / bouclier | Ancient Cornerstone Grimoire / Ancien Grimoire de Cornerstone (#17067) | Onyxia (Repaire d'Onyxia, raid 40) | Despair's End / FR non trouvé (#278405) |
| Distance / relique | Wand of Forgotten Wails / FR non trouvé (#278226) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |


## 10. Chaman / Shaman

### Élémentaire / Elemental

**Pré-raid** — source : Method (page Élémentaire).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Coif of the Five Thunders / Coiffe des Cinq tonnerres (#227002) | Chaîne T0.5 chaman |  |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Cannon Master Willey, Stratholme |  |
| Épaules | Pauldrons of the Five Thunders / Espauliers des Cinq tonnerres (#227003) | Chaîne T0.5 chaman |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Vest of the Five Thunders / Gilet des Cinq tonnerres (#227004) | Chaîne T0.5 chaman |  |
| Poignets | Bindings of the Five Thunders / Manchettes des Cinq tonnerres (#227001) | Chaîne T0.5 chaman |  |
| Mains | Gauntlets of the Five Thunders / Gantelets des Cinq tonnerres (#227006) | Chaîne T0.5 chaman |  |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture | Ban'thok Sash / Echarpe de Ban'thok (#11662) (moins cher) |
| Jambes | Ironfeather Leggings / Jambières en plumacier (#252486) | Travail du cuir | Skyshroud Leggings / Pantalon du voile céleste (#13170) (moins cher) |
| Pieds | Slippers of the Five Thunders / Mules des Cinq tonnerres (#227007) | Chaîne T0.5 chaman |  |
| Anneau 1 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) | Lord Valthalak, UBRS |  |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Frost Shock and You » |  |
| Arme | Hand of Edward the Odd / Main d'Edward l'étrange (#2243) | Butin du monde | Mastersmith's Hammer / Marteau du maître-forgeron (#18048) (moins cher) |
| Main gauche / bouclier | Therazane's Touch / Toucher de Therazane (#19315) | Stormpike / Frostwolf, exalté | Obsidian Bauble / FR non trouvé (#18316) (moins cher) |
| Distance / relique | Totem of the Storm / Totem de l'orage (#23199) | Butin du monde |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Headdress (#280963) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Helm of the Murkwatch / FR non trouvé (#278417) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Mantle (#280962) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Skyhowl Spaulder / FR non trouvé (#278959) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Embrace (#280961) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Breastplate of the Drowned Moon / FR non trouvé (#278931) |
| Poignets | Vambraces of Echoing Stone / FR non trouvé (#279494) | Améthrax (Amethrax), Barrow Deeps | Stormroot Bindings / FR non trouvé (#278213) |
| Mains | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Gloves (#280958) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Thunderwake Handguards / FR non trouvé (#278510) |
| Taille | Waistband of Ala'ro / FR non trouvé (#278320) | Ancien Minderel (Elder Minderel), Hyjal Summit | Starcaller Cord / FR non trouvé (#279489) |
| Jambes | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Kilt (#280960) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Leggings of Ancient Council / FR non trouvé (#278443) |
| Pieds | **Tier 1 – The Spiritcaller's Storm** : Spiritcaller Boots (#280959) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Phasewalkers / FR non trouvé (#278301) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Totem of Elders / FR non trouvé (#278963) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Totem of the Storm / Totem de l'orage (#23199) *(pré-raid conservé)* |

### Amélioration / Enhancement

**Pré-raid** — source : Method (page Amélioration).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Face of the Five Thunders / Visage des Cinq tonnerres (#227021) | Chaîne T0.5 chaman |  |
| Cou | Mark of Fordring / Marque de Fordring (#15411) | Quête « In Dreams » |  |
| Épaules | Spaulders of the Five Thunders / Spallières des Cinq tonnerres (#227019) | Chaîne T0.5 chaman |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Chain of the Five Thunders / Anneaux des Cinq tonnerres (#227024) | Chaîne T0.5 chaman |  |
| Poignets | Bands of the Five Thunders / Poignets des Cinq tonnerres (#227017) | Chaîne T0.5 chaman |  |
| Mains | Fists of the Five Thunders / Poings des Cinq tonnerres (#227022) | Chaîne T0.5 chaman |  |
| Taille | Girdle of the Five Thunders / Ceinturon des Cinq tonnerres (#227018) | Couture |  |
| Jambes | Pristine Scorpid Leggings / Jambières en écailles de scorpide immaculées (#252606) | Travail du cuir |  |
| Pieds | Bloodmail Boots / Bottes en mailles sanglantes (#14616) | Trash, Scholomance |  |
| Anneau 1 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Don Julio's Band / Anneau de Don Julio (#19325) | Stormpike / Frostwolf, exalté |  |
| Bijou 1 | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) | Overlord Wyrmthalak, LBRS |  |
| Bijou 2 | Hand of Justice / Main de justice (#11815) | Emperor Dagran Thaurissan, BRD |  |
| Arme | The Unstoppable Force / La Force irrésistible (#19323) | Stormpike / Frostwolf, exalté |  |
| Main gauche / bouclier | — | (arme à deux mains ; Method ne cite pas d'arme en main gauche) |  |
| Distance / relique | Totem of Rage / Totem de rage (#22395) | Magmus, Profondeurs de Rochenoire |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Crown of the Crescent Hunt / FR non trouvé (#278302) | Anara Noroît (Anara Chillwind), Hyjal Summit | **Tier 1 – The Spiritcaller's Rage** : Spiritcaller Crown (#280957) |
| Cou | Riptide Pendant / FR non trouvé (#278933) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Gorget of Remorse / FR non trouvé (#278475) |
| Épaules | **Tier 1 – The Spiritcaller's Rage** : Spiritcaller Spaulders (#280956) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Spaulders of the King's Hunt / FR non trouvé (#278410) |
| Dos | Phantom Commander Cloak / FR non trouvé (#278259) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Cloak of the Unerring / FR non trouvé (#278412) |
| Torse | **Tier 1 – The Spiritcaller's Rage** : Spiritcaller Armor (#280955) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Chain of the Dark Elder / FR non trouvé (#278314) |
| Poignets | Kindred Bands / FR non trouvé (#278499) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Sky-Shorn Bracers / FR non trouvé (#278473) |
| Mains | Longwatch Handguards / FR non trouvé (#278205) | Bandalar (Bandalar), Hyjal Summit | Starbreaker Gauntlets / FR non trouvé (#278496) |
| Taille | Warbelt of the Wildlord / FR non trouvé (#279497) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Belt of Faded Steps / FR non trouvé (#278416) |
| Jambes | Leggings of Borrowed Flesh / FR non trouvé (#278436) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Legguards of Bitter Cold / FR non trouvé (#278611) |
| Pieds | Pulsewalker Boots / FR non trouvé (#278919) | Améthrax (Amethrax), Barrow Deeps | **Tier 1 – The Spiritcaller's Rage** : Spiritcaller Treads (#280953) |
| Anneau 1 | Ring of Last Light / FR non trouvé (#278311) | Anara Noroît (Anara Chillwind), Hyjal Summit | Gloomrunner's Ring / FR non trouvé (#278426) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Bijoux | Heart of Wyrmthalak / Coeur de Wyrmthalak (#22321) *(pré-raid conservé)* + Hand of Justice / Main de justice (#11815) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Blackmaw Chopper / FR non trouvé (#278669) | Ancien Griffe-nouée (Elder Tangleclaw), Barrow Deeps | Abysswalker Greathammer / FR non trouvé (#280206) ; Wyr'raendor, the Rotcleaver / FR non trouvé (#278217) |
| Distance / relique | Totem of The Undergrove / FR non trouvé (#278440) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Totem of Rage / Totem de rage (#22395) *(pré-raid conservé)* |

### Restauration / Restoration

**Pré-raid** — source : Method (page Restauration).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Living Crown / Couronne vivante (#252561) | Travail du cuir |  |
| Cou | Jeweled Amulet of Cainwyn / Amulette de Cainwyn (#1443) | Butin du monde |  |
| Épaules | Mantle of the Five Thunders / Mantelet des Cinq tonnerres (#227011) | Chaîne T0.5 chaman |  |
| Dos | Hide of the Wild / Peau du Fauve (#18510) | Travail du cuir |  |
| Torse | Tunic of the Five Thunders / Tunique des Cinq tonnerres (#227016) | Chaîne T0.5 chaman |  |
| Poignets | Bracers of the Five Thunders / Brassards des Cinq tonnerres (#227009) | Chaîne T0.5 chaman |  |
| Mains | Grasp of the Five Thunders / Emprise des Cinq tonnerres (#227014) | Chaîne T0.5 chaman |  |
| Taille | Sash of the Five Thunders / Écharpe des Cinq tonnerres (#227010) | Chaîne T0.5 chaman |  |
| Jambes | Legplates of the Chromatic Defier / Cuissardes des duellistes chromatiques (#12945) | Quête |  |
| Pieds | Greaves of the Five Thunders / Grèves des Cinq tonnerres (#227015) | Chaîne T0.5 chaman |  |
| Anneau 1 | Band of Mending / Anneau de guérison (#22334) | Dathrohan, Stratholme |  |
| Anneau 2 | Fordring's Seal / Sceau de Fordring (#16058) | Chaîne « In Dreams » |  |
| Bijou 1 | Burst of Knowledge / Bijou de connaissance (#11832) | Ambassador Flamelash, BRD |  |
| Bijou 2 | Serenity Field / Champ de sérénité (#272439) | 125 Tarnished Undermine Reals |  |
| Arme | Gift of the Elven Magi / Don des magi elfes (#13360) | Balnazzar, Stratholme |  |
| Main gauche / bouclier | Lei of the Lifegiver / Lei du Donneur de vie (#19312) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Totem of Tides / Totem de renaissance (#22345) | Isalien, Dire Maul Est |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – The Spiritcaller** : Spiritcaller Helmet (#280951) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Phantomspeaker Mask / FR non trouvé (#278450) |
| Cou | Whisperchain Amulet / FR non trouvé (#278453) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Shockseed Amulet / FR non trouvé (#278546) |
| Épaules | **Tier 1 – The Spiritcaller** : Spiritcaller Epaulets (#280944) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Gravesilk Mantle / FR non trouvé (#278942) |
| Dos | Shroud of Vitality / FR non trouvé (#278317) | Ancien Minderel (Elder Minderel), Hyjal Summit | Sapphiron Drape / Drapé de Saphiron (#17078) |
| Torse | **Tier 1 – The Spiritcaller** : Spiritcaller Breastplate (#280950) | jeton Corrupted Chestguard of the Harbinger (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Gloomhide Chestguard / FR non trouvé (#278422) |
| Poignets | Spiritbound Wristguards / FR non trouvé (#278257) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Snowdrift Bindings / FR non trouvé (#278321) |
| Mains | **Tier 1 – The Spiritcaller** : Spiritcaller Gauntlets (#280949) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Soulwake Gauntlets / FR non trouvé (#278438) |
| Taille | Girdle of Soothing Winds / FR non trouvé (#278295) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Waistband of Ala'ro / FR non trouvé (#278320) |
| Jambes | **Tier 1 – The Spiritcaller** : Spiritcaller Pants (#280947) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Starfall Leggings / FR non trouvé (#278309) |
| Pieds | **Tier 1 – The Spiritcaller** : Spiritcaller Greaves (#280945) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Boots of Gentle Rain / FR non trouvé (#279492) |
| Anneau 1 | Astraea's Promise / FR non trouvé (#278498) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Darkened Apotheosis Signet / FR non trouvé (#280213) |
| Anneau 2 | Votive Ring / FR non trouvé (#278519) | Bandalar (Bandalar), Hyjal Summit | Band of the Bound Wyrm / FR non trouvé (#278395) |
| Bijoux | Serenity Field / Champ de sérénité (#272439) *(pré-raid conservé)* + Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* | voir tableau pré-raid | Burst of Knowledge / Bijou de connaissance (#11832) *(pré-raid conservé)* |
| Arme | Matron's Call / FR non trouvé (#278551) | Onyxia (Repaire d'Onyxia, raid 40) | Gallowsbough / FR non trouvé (#278664) ; Twisted Bough of the World Tree / FR non trouvé (#266151) |
| Main gauche / bouclier | Despair's End / FR non trouvé (#278405) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ancient Cornerstone Grimoire / Ancien Grimoire de Cornerstone (#17067) |
| Distance / relique | Totem of Tides / Totem de renaissance (#22345) *(pré-raid conservé)* | voir tableau pré-raid |  |


## 11. Mage

### Arcanes / Arcane

**Pré-raid** — source : Method (page Arcanes, patch 1.60.1).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Sorcerer's Crown / Couronne du sorcier (#226935) | Chaîne T0.5 (partie 4) |  |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Cannonmaster Wiley, Stratholme |  |
| Épaules | Sorcerer's Mantle / Mantelet du sorcier (#226936) | Chaîne T0.5 (partie 3) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Robe of the Archmage / Robe de l'archimage (#14152) | Couture (BoP) |  |
| Poignets | Sorcerer's Bindings / Manchettes du sorcier (#226929) | Chaîne T0.5 (partie 1) |  |
| Mains | Sorcerer's Gauntlets / Gantelets du sorcier (#226930) | Chaîne T0.5 (partie 2) |  |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture (BoE) |  |
| Jambes | Sorcerer's Leggings / Jambières du sorcier (#226933) | Chaîne T0.5 (partie 3) |  |
| Pieds | Sorcerer's Sandals / Sandales du sorcier (#226931) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) | Lord Valthalak, UBRS |  |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Eye of the Beast / Oeil de la Bête (#13968) | Chaîne « For The Horde! » (Drakkisath) |  |
| Arme | Sageblade / Lame feuille-de-saule (#22383) | Forge (Blacksmithing, BoE) |  |
| Main gauche / bouclier | Therazane's Touch / Toucher de Therazane (#19315) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Manaflare Regalia** : Manaflare Crown (#280455) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Crown of the Hollow Queen / FR non trouvé (#278615) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Manaflare Regalia** : Manaflare Mantle (#280454) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Dreamless Sky Epaulets / FR non trouvé (#278441) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Robes (#280450) |
| Poignets | Moonwake Bands / FR non trouvé (#278210) | Bandalar (Bandalar), Hyjal Summit | Manaflow Bracers / FR non trouvé (#278928) |
| Mains | **Tier 1 – Manaflare Regalia** : Manaflare Gloves (#280451) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Moonscribe Trousers / FR non trouvé (#278520) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Pants (#280453) |
| Pieds | **Tier 1 – Manaflare Regalia** : Manaflare Boots (#280452) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Footwraps of the Fallen Watch / FR non trouvé (#278254) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Feu / Fire

**Pré-raid** — source : Method (page Feu).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Sorcerer's Crown / Couronne du sorcier (#226935) | Chaîne T0.5 (partie 4) |  |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Cannonmaster Wiley, Stratholme |  |
| Épaules | Sorcerer's Mantle / Mantelet du sorcier (#226936) | Chaîne T0.5 (partie 3) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Robe of the Archmage / Robe de l'archimage (#14152) | Couture (BoP) |  |
| Poignets | Sorcerer's Bindings / Manchettes du sorcier (#226929) | Chaîne T0.5 (partie 1) |  |
| Mains | Sorcerer's Gauntlets / Gantelets du sorcier (#226930) | Chaîne T0.5 (partie 2) |  |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture (BoE) |  |
| Jambes | Sorcerer's Leggings / Jambières du sorcier (#226933) | Chaîne T0.5 (partie 3) |  |
| Pieds | Sorcerer's Sandals / Sandales du sorcier (#226931) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) | Lord Valthalak, UBRS |  |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Eye of the Beast / Oeil de la Bête (#13968) | Chaîne « For The Horde! » (Drakkisath) |  |
| Arme | Sageblade / Lame feuille-de-saule (#22383) | Forge (Blacksmithing, BoE) |  |
| Main gauche / bouclier | Tome of Fiery Arcana / Tome de l'arcane ardente (#19311) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Manaflare Regalia** : Manaflare Crown (#280455) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Crown of the Hollow Queen / FR non trouvé (#278615) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Manaflare Regalia** : Manaflare Mantle (#280454) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Dreamless Sky Epaulets / FR non trouvé (#278441) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Robes (#280450) |
| Poignets | Black Court Bindings / FR non trouvé (#279047) | Onyxia (Repaire d'Onyxia, raid 40) | Moonwake Bands / FR non trouvé (#278210) |
| Mains | **Tier 1 – Manaflare Regalia** : Manaflare Gloves (#280451) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Moonscribe Trousers / FR non trouvé (#278520) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Pants (#280453) |
| Pieds | **Tier 1 – Manaflare Regalia** : Manaflare Boots (#280452) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Footwraps of the Fallen Watch / FR non trouvé (#278254) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Givre / Frost

**Pré-raid** — source : Method (page Givre).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Sorcerer's Crown / Couronne du sorcier (#226935) | Chaîne T0.5 (partie 4) |  |
| Cou | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) | Cannonmaster Wiley, Stratholme |  |
| Épaules | Sorcerer's Mantle / Mantelet du sorcier (#226936) | Chaîne T0.5 (partie 3) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Robe of the Archmage / Robe de l'archimage (#14152) | Couture (BoP) |  |
| Poignets | Sorcerer's Bindings / Manchettes du sorcier (#226929) | Chaîne T0.5 (partie 1) |  |
| Mains | Sorcerer's Gauntlets / Gantelets du sorcier (#226930) | Chaîne T0.5 (partie 2) |  |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture (BoE) |  |
| Jambes | Sorcerer's Leggings / Jambières du sorcier (#226933) | Chaîne T0.5 (partie 3) |  |
| Pieds | Sorcerer's Sandals / Sandales du sorcier (#226931) | Chaîne T0.5 (partie 3) |  |
| Anneau 1 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals |  |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) | Lord Valthalak, UBRS |  |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Eye of the Beast / Oeil de la Bête (#13968) | Chaîne « For The Horde! » (Drakkisath) |  |
| Arme | Sageblade / Lame feuille-de-saule (#22383) | Forge (Blacksmithing, BoE) |  |
| Main gauche / bouclier | Tome of the Ice Lord / Tome du Seigneur de glace (#19310) | Stormpike / Frostwolf, exalté |  |
| Distance / relique | Wand of Biting Cold / Baguette du froid mordant (#19108) | Vallée d'Alterac (Hero of the Stormpike / Frostwolf) |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Manaflare Regalia** : Manaflare Crown (#280455) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Crown of the Hollow Queen / FR non trouvé (#278615) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | Frozen Shoulderpads / FR non trouvé (#278312) | Ancien Minderel (Elder Minderel), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Mantle (#280454) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Robes (#280450) |
| Poignets | Manaflow Bracers / FR non trouvé (#278928) | Puits du chagrin (Well of Sorrow), Barrow Deeps | Moonwake Bands / FR non trouvé (#278210) |
| Mains | **Tier 1 – Manaflare Regalia** : Manaflare Gloves (#280451) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Moonscribe Trousers / FR non trouvé (#278520) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | **Tier 1 – Manaflare Regalia** : Manaflare Pants (#280453) |
| Pieds | **Tier 1 – Manaflare Regalia** : Manaflare Boots (#280452) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Footwraps of the Fallen Watch / FR non trouvé (#278254) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |


## 12. Démoniste / Warlock

### Affliction

**Pré-raid** — source : Method (page Affliction).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Spellweaver's Turban / Turban de tisse-sort (#22267) | General Drakkisath, UBRS | Crimson Felt Hat / Chapeau de feutre cramoisi (#18727) (Barthilas, Stratholme) |
| Cou | Dark Advisor's Pendant / Pendentif du Noir conseiller (#18691) | Vectus, Scholomance | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) |
| Épaules | Rugged Mantle of the Timbermaw / Mantelet robuste des Grumegueules (#227808) | Couture | Mantle of the Timbermaw / Mantelet des Grumegueules (#19050) |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals | Spritecaster Cape / Cape de l'esprit follet (#11623) (Houndmaster Grebmar, BRD) |
| Torse | Robe of the Void / Robe du Vide (#14153) | Couture | Robe of Winter Night / Robe de la nuit hivernale (#14136) |
| Poignets | Dryad's Wrist Bindings / Manchettes de dryade (#19597) | Warsong Outriders / Silverwing Sentinels, exalté | Tearfall Bracers of Shadow Wrath / base « Brassards des larmes » (#13409, suffixe aléatoire) [absent base sous ce nom exact] (The Unforgiven, Stratholme) |
| Mains | Felcloth Gloves / Gants en gangrétoffe (#18407) | Couture | Hands of Power / Mains de puissance (#13253) (Quartermaster Zigris, UBRS) |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture | Black Waistcord / Corde cintrée noire (#254087) |
| Jambes | Outrider's Silk Leggings / Jambière de voltigeur en soie (#237820) | Warsong Outriders / Silverwing Sentinels, exalté | Leggings of Torment / Jambières de tourment (#22342) (Lord Valthalak, UBRS) |
| Pieds | Master's Boots of Shadow Wrath / base « Bottes de maître » (#10247, suffixe aléatoire) [absent base sous ce nom exact] | Butin du monde | Omnicast Boots / Bottes de concentration (#11822) (Golem Lord Argelmach, BRD) |
| Anneau 1 | Songstone of Ironforge / Pierre chantante d'Ironforge (#12543) | Quête « The Princess's Surprise » (BRD) | Channeler's Ring / Anneau de canaliste (#272406) |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) | Darkmaster Gandling, Scholomance | Maiden's Circle / Anneau de damoiselle (#13001) (BoE) |
| Bijou 1 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Harnessing Shadows » | Briarwood Reed / Pipeau de bruyère (#12930) (Jed Runewatcher, UBRS) |
| Bijou 2 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals | Eye of the Beast / Oeil de la Bête (#13968) |
| Arme | Ironbark Staff / Bâton d'écorcefer (#20220) | League of Arathor / Defilers, exalté | Blade of the New Moon / Lame de la Nouvelle lune (#18372) + Tome of Shadow Force / Tome de force d'ombre (#19309) (variante 1M + main gauche) |
| Main gauche / bouclier | Tome of Shadow Force / Tome de force d'ombre (#19309) | Vallée d'Alterac, exalté (ou Immol'thar : Blade of the New Moon) | Obsidian Bauble / FR non trouvé (#18316) (Pusillin, Dire Maul) |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance | [D] Method AFF ne cite pas de baguette |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Shawl of the Seventh Vision / FR non trouvé (#279484) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Skullcap (#280887) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Demonheart Raiment** : Demonheart Spaulders (#280882) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Dreamless Sky Epaulets / FR non trouvé (#278441) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Robes (#280883) |
| Poignets | Moonwake Bands / FR non trouvé (#278210) | Bandalar (Bandalar), Hyjal Summit | Black Court Bindings / FR non trouvé (#279047) (Feu) |
| Mains | **Tier 1 – Demonheart Raiment** : Demonheart Gloves (#280888) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Leggings of Overwhelming Power / FR non trouvé (#279495) | Puits du chagrin (Well of Sorrow), Barrow Deeps | **Tier 1 – Demonheart Raiment** : Demonheart Leggings (#280886) |
| Pieds | Shriekstep Slippers / FR non trouvé (#278463) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Boots (#280889) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Démonologie / Demonology

**Pré-raid** — source : [D] Method : seule la page Affliction a une liste ; reprise pour Démonologie.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Spellweaver's Turban / Turban de tisse-sort (#22267) | General Drakkisath, UBRS | Crimson Felt Hat / Chapeau de feutre cramoisi (#18727) (Barthilas, Stratholme) |
| Cou | Dark Advisor's Pendant / Pendentif du Noir conseiller (#18691) | Vectus, Scholomance | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) |
| Épaules | Rugged Mantle of the Timbermaw / Mantelet robuste des Grumegueules (#227808) | Couture | Mantle of the Timbermaw / Mantelet des Grumegueules (#19050) |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals | Spritecaster Cape / Cape de l'esprit follet (#11623) (Houndmaster Grebmar, BRD) |
| Torse | Robe of the Void / Robe du Vide (#14153) | Couture | Robe of Winter Night / Robe de la nuit hivernale (#14136) |
| Poignets | Dryad's Wrist Bindings / Manchettes de dryade (#19597) | Warsong Outriders / Silverwing Sentinels, exalté | Tearfall Bracers of Shadow Wrath / base « Brassards des larmes » (#13409, suffixe aléatoire) [absent base sous ce nom exact] (The Unforgiven, Stratholme) |
| Mains | Felcloth Gloves / Gants en gangrétoffe (#18407) | Couture | Hands of Power / Mains de puissance (#13253) (Quartermaster Zigris, UBRS) |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture | Black Waistcord / Corde cintrée noire (#254087) |
| Jambes | Outrider's Silk Leggings / Jambière de voltigeur en soie (#237820) | Warsong Outriders / Silverwing Sentinels, exalté | Leggings of Torment / Jambières de tourment (#22342) (Lord Valthalak, UBRS) |
| Pieds | Master's Boots of Shadow Wrath / base « Bottes de maître » (#10247, suffixe aléatoire) [absent base sous ce nom exact] | Butin du monde | Omnicast Boots / Bottes de concentration (#11822) (Golem Lord Argelmach, BRD) |
| Anneau 1 | Songstone of Ironforge / Pierre chantante d'Ironforge (#12543) | Quête « The Princess's Surprise » (BRD) | Channeler's Ring / Anneau de canaliste (#272406) |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) | Darkmaster Gandling, Scholomance | Maiden's Circle / Anneau de damoiselle (#13001) (BoE) |
| Bijou 1 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Harnessing Shadows » | Briarwood Reed / Pipeau de bruyère (#12930) (Jed Runewatcher, UBRS) |
| Bijou 2 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals | Eye of the Beast / Oeil de la Bête (#13968) |
| Arme | Ironbark Staff / Bâton d'écorcefer (#20220) | League of Arathor / Defilers, exalté | Blade of the New Moon / Lame de la Nouvelle lune (#18372) + Tome of Shadow Force / Tome de force d'ombre (#19309) (variante 1M + main gauche) |
| Main gauche / bouclier | Tome of Shadow Force / Tome de force d'ombre (#19309) | Vallée d'Alterac, exalté (ou Immol'thar : Blade of the New Moon) | Obsidian Bauble / FR non trouvé (#18316) (Pusillin, Dire Maul) |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance | [D] Method AFF ne cite pas de baguette |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Shawl of the Seventh Vision / FR non trouvé (#279484) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Skullcap (#280887) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Demonheart Raiment** : Demonheart Spaulders (#280882) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Dreamless Sky Epaulets / FR non trouvé (#278441) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Robes (#280883) |
| Poignets | Moonwake Bands / FR non trouvé (#278210) | Bandalar (Bandalar), Hyjal Summit | Black Court Bindings / FR non trouvé (#279047) (Feu) |
| Mains | **Tier 1 – Demonheart Raiment** : Demonheart Gloves (#280888) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | Leggings of Overwhelming Power / FR non trouvé (#279495) | Puits du chagrin (Well of Sorrow), Barrow Deeps | **Tier 1 – Demonheart Raiment** : Demonheart Leggings (#280886) |
| Pieds | Shriekstep Slippers / FR non trouvé (#278463) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Boots (#280889) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |

### Destruction

**Pré-raid** — source : Method 29/11 (fiche démoniste).

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Spellweaver's Turban / Turban de tisse-sort (#22267) | General Drakkisath, UBRS | Crimson Felt Hat / Chapeau de feutre cramoisi (#18727) (Barthilas, Stratholme) |
| Cou | Dark Advisor's Pendant / Pendentif du Noir conseiller (#18691) | Vectus, Scholomance | Nacreous Shell Necklace / Collier de coquillages nacrés (#22403) |
| Épaules | Rugged Mantle of the Timbermaw / Mantelet robuste des Grumegueules (#227808) | Couture | Mantle of the Timbermaw / Mantelet des Grumegueules (#19050) |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals | Spritecaster Cape / Cape de l'esprit follet (#11623) (Houndmaster Grebmar, BRD) |
| Torse | Robe of the Void / Robe du Vide (#14153) | Couture | Robe of Winter Night / Robe de la nuit hivernale (#14136) |
| Poignets | Sublime Wristguards / Garde-poignets sublimes (#18497) | Hache-tripes (gardes), Dire Maul | Dryad's Wrist Bindings / Manchettes de dryade (#19597) |
| Mains | Inferno Gloves / Gants d'Inferno (#18408) | Couture | Felcloth Gloves / Gants en gangrétoffe (#18407) |
| Taille | Belt of the Archmage / Ceinture de l'archimage (#18405) | Couture | Black Waistcord / Corde cintrée noire (#254087) |
| Jambes | Skyshroud Leggings / Pantalon du voile céleste (#13170) | Omokk, Pic Rochenoire inférieur | Outrider's Silk Leggings / Jambière de voltigeur en soie (#237820) |
| Pieds | Kayser's Boots of Precision / Bottes de précision de Kayser (#22231) | War Master Voone, LBRS | Master's Boots of Shadow Wrath / base « Bottes de maître » (#10247, suffixe aléatoire) [absent base sous ce nom exact] |
| Anneau 1 | Songstone of Ironforge / Pierre chantante d'Ironforge (#12543) | Quête « The Princess's Surprise » (BRD) | Channeler's Ring / Anneau de canaliste (#272406) |
| Anneau 2 | Don Mauricio's Band of Domination / Anneau de domination de Don Mauricio (#22433) | Darkmaster Gandling, Scholomance | Maiden's Circle / Anneau de damoiselle (#13001) (BoE) |
| Bijou 1 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête « Harnessing Shadows » | Briarwood Reed / Pipeau de bruyère (#12930) (Jed Runewatcher, UBRS) |
| Bijou 2 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals | Eye of the Beast / Oeil de la Bête (#13968) |
| Arme | Elemental Mage Staff / Bâton de mage élémentaire (#944) | Butin du monde (BoE) | Ironbark Staff / Bâton d'écorcefer (#20220) |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Bonecreeper Stylus / Stylet d'os (#13938) | Darkmaster Gandling, Scholomance |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Demonheart Raiment** : Demonheart Skullcap (#280887) | jeton Corrupted Helm of the Harbinger (Onyxia) puis quête de Loren Ravenlock | Crown of the Hollow Queen / FR non trouvé (#278615) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Demonheart Raiment** : Demonheart Spaulders (#280882) | jeton Corrupted Pauldrons of the Harbinger (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Dreamless Sky Epaulets / FR non trouvé (#278441) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | Robe of Withered Boughs / FR non trouvé (#278236) | Ancien de la putréfaction (Ancient of Decay), Hyjal Summit | **Tier 1 – Demonheart Raiment** : Demonheart Robes (#280883) |
| Poignets | Black Court Bindings / FR non trouvé (#279047) | Onyxia (Repaire d'Onyxia, raid 40) | Moonwake Bands / FR non trouvé (#278210) |
| Mains | **Tier 1 – Demonheart Raiment** : Demonheart Gloves (#280888) | jeton Corrupted Gloves of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Mirewoven Mitts / FR non trouvé (#278413) |
| Taille | Cincture of Possession / FR non trouvé (#278428) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Webwoven Sash / FR non trouvé (#278659) |
| Jambes | **Tier 1 – Demonheart Raiment** : Demonheart Leggings (#280886) | jeton Corrupted Leggings of the Harbinger (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Dreadspun Legwraps / FR non trouvé (#278934) |
| Pieds | **Tier 1 – Demonheart Raiment** : Demonheart Boots (#280889) | jeton Corrupted Boots of the Harbinger (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Footwraps of the Fallen Watch / FR non trouvé (#278254) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Gallowsbough / FR non trouvé (#278664) |
| Distance / relique | Wand of Pale Light / FR non trouvé (#278305) | Anara Noroît (Anara Chillwind), Hyjal Summit | Sorrow's Reflection / FR non trouvé (#278667) |


## 13. Druide / Druid

### Équilibre / Balance

**Pré-raid** — source : Method 30/11.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Feralheart Cowl / Capuche Cœur-Farouche (#226773) | Chaîne T0.5 druide (caster) | Spellweaver's Turban / Turban de tisse-sort (#22267) |
| Cou | — | [non précisé par Method] |  |
| Épaules | Feralheart Spaulders / Spallières Cœur-Farouche (#226778) | Chaîne T0.5 druide (caster) |  |
| Dos | Arcanoweave Cloak / Cape en tisse-arcane (#272411) | 75 Tarnished Undermine Reals |  |
| Torse | Feralheart Vest / Gilet Cœur-Farouche (#226776) | Chaîne T0.5 druide (caster) | Robes of Dark Summons / FR non trouvé (#280057) (Blackmaw Hold) |
| Poignets | Mighty Armsplints of Magic / base « Brachiales de la puissance » (#10147, suffixe aléatoire) [absent base sous ce nom exact] | [source non vérifiée] |  |
| Mains | Feralheart Hands / Mains Cœur-Farouche (#226777) | Chaîne T0.5 druide (caster) |  |
| Taille | Feralheart Sash / Écharpe Cœur-Farouche (#226772) | Chaîne T0.5 druide (caster) |  |
| Jambes | Ironfeather Leggings / Jambières en plumacier (#252486) | Travail du cuir |  |
| Pieds | Feralheart Galoshes / Galoches Cœur-Farouche (#226774) | Chaîne T0.5 druide (caster) |  |
| Anneau 1 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) | Lord Valthalak, UBRS |  |
| Anneau 2 | Channeler's Ring / Anneau de canaliste (#272406) | 75 Tarnished Undermine Reals | Eye of Orgrimmar / Oeil d'Orgrimmar (#12545) (Horde) |
| Bijou 1 | Weakness Analyzer / Analyseur de faiblesse (#272438) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Eye of the Beast / Oeil de la Bête (#13968) | Chaîne « For The Horde! » |  |
| Arme | Headmaster's Charge / Charge du maître (#13937) | Scholomance | Staff of Sorrow / FR non trouvé (#280082) (Blackmaw Hold) |
| Main gauche / bouclier | Orb of the Darkmoon / Orbe de Sombrelune (#19426) | Foire de Sombrelune [D : main gauche tenue ?] | Nanaya's Control Spire / FR non trouvé (#280023) (Shaper's Terrace) |
| Distance / relique | Swarming Idol / Idole grouillante (#272430) | 50 Tarnished Undermine Reals |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Cowl (#280998) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Starsong Circlet / FR non trouvé (#278457) |
| Cou | Shockseed Amulet / FR non trouvé (#278546) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Whisperchain Amulet / FR non trouvé (#278453) |
| Épaules | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Shoulderpads (#280999) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Mantle of Malignant Ascension / FR non trouvé (#279482) |
| Dos | Astral Veil / FR non trouvé (#278539) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Decayer's Drape / FR non trouvé (#278270) |
| Torse | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Vest (#281000) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Starshaper Vestments / FR non trouvé (#278307) |
| Poignets | Dreamsap Wristguards / FR non trouvé (#278542) | Ancien Minderel (Elder Minderel), Hyjal Summit | Moonwake Bands / FR non trouvé (#278210) |
| Mains | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Grips (#281003) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Gloves of Unbound Thought / FR non trouvé (#279485) |
| Taille | Wildkeeper's Cord / FR non trouvé (#278204) | Bandalar (Bandalar), Hyjal Summit | Moonsplitter Cord / FR non trouvé (#278308) |
| Jambes | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Trousers (#281001) | jeton Corrupted Leggings of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Cabochon-Stitched Leggings / FR non trouvé (#278663) |
| Pieds | **Tier 1 – Grovekeeper Eclipse** : Grovekeeper Stompers (#281002) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Summitrider Footpads / FR non trouvé (#278274) |
| Anneau 1 | Band of the Bound Wyrm / FR non trouvé (#278395) | Nythus le Ligerêve (Nythus the Dreambound), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Anneau 2 | Rune Band of Wizardry / Anneau runique de sorcellerie (#22339) *(pré-raid conservé)* | voir tableau pré-raid | Purified Loop / FR non trouvé (#278927) |
| Bijoux | Weakness Analyzer / Analyseur de faiblesse (#272438) *(pré-raid conservé)* + Eye of the Beast / Oeil de la Bête (#13968) *(pré-raid conservé)* | voir tableau pré-raid | Prism of Duality / FR non trouvé (#278304) |
| Arme | Soulrip Staff / FR non trouvé (#278229) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Twisted Bough of the World Tree / FR non trouvé (#266151) |
| Distance / relique | Swarming Idol / Idole grouillante (#272430) *(pré-raid conservé)* | voir tableau pré-raid |  |

### Combat farouche, félin / Feral Cat

**Pré-raid** — source : Method 2/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Feralheart Cap / Coiffe Cœur-Farouche (#226792) | Chaîne T0.5 druide (félin) |  |
| Cou | Amulet of the Darkmoon / Amulette de la Sombrelune (#19491) | Foire de Sombrelune [1S Method] |  |
| Épaules | Feralheart Epaulets / Épaulettes Cœur-Farouche (#226790) | Chaîne T0.5 druide (félin) | Darkspear Pauldrons / Espauliers sombrelances (#272105) (Darkspear Raiders, exalté) |
| Dos | Cape of the Black Baron / Cape du baron noir (#13340) | Baron Rivendare, Stratholme |  |
| Torse | Timbermaw Tunic / Tunique grumegueule (#252484) | Travail du cuir | Dawn Armor / Armure de l’aube (#252483) |
| Poignets | Feralheart Bands / Poignets Cœur-Farouche (#226788) | Chaîne T0.5 druide (félin) |  |
| Mains | Timbermaw Brawlers / Batailleurs grumegueules (#19049) | Travail du cuir | Devilsaur Gauntlets / Gantelets diablosaures (#15063) |
| Taille | Shifter's Belt / Ceinture de transfert (#272396) | Tarnished Undermine Reals |  |
| Jambes | Warbear Woolies / Jambières de l'ours de guerre (#15065) | Travail du cuir | Devilsaur Leggings / Jambières diablosaures (#15062) |
| Pieds | Feralheart Walkers / Brodequins Cœur-Farouche (#226794) | Chaîne T0.5 druide (félin) | Swiftwalker Boots / Bottes du marcheur vif (#12553) |
| Anneau 1 | Don Julio's Band / Anneau de Don Julio (#19325) | Vallée d'Alterac, exalté (Method cite Foudrepique, Alliance ; équivalent Horde : même anneau [D]) |  |
| Anneau 2 | Cutthroat's Signet / Chevalière de coupe-gorge (#272408) | Tarnished Undermine Reals |  |
| Bijou 1 | Blackhand's Breadth / Plaque de Blackhand (#13965) | Chaîne de quêtes du Pic Rochenoire | Hand of Justice / Main de justice (#11815) |
| Bijou 2 | Behemoth Bones / FR non trouvé (#280065) | Blackmaw Behemoth, Blackmaw Hold | Eye of Rend / Oeil de Rend (#12587) |
| Arme | The Unstoppable Force / La Force irrésistible (#19323) | Stormpike / Frostwolf, exalté | Ice Barbed Spear / Lance de glace barbelée (#19106) |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Idol of the Dream / Idole du Rêve (#220606) | Enchantement |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Antlers (#280992) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Mask of Festering Madness / FR non trouvé (#278237) |
| Cou | Skywarden Pendant / FR non trouvé (#278298) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Eskhandar's Collar / Collier d'Eskhandar (#18205) |
| Épaules | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Mantle (#280993) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Twin Fang Mantle / FR non trouvé (#278660) |
| Dos | Phantom Commander Cloak / FR non trouvé (#278259) | Bataillon perdu dans le temps (Time-Lost Battalion), Hyjal Summit | Omenfur Pelt / FR non trouvé (#278962) |
| Torse | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Leathers (#280994) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Vest of the Lightless Sky / FR non trouvé (#278509) |
| Poignets | Bands of the Abyss / FR non trouvé (#278435) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Stillwind's Bindings / FR non trouvé (#278502) |
| Mains | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Mitts (#280997) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Godhunter Grips / FR non trouvé (#278390) |
| Taille | Moonsplitter Cord / FR non trouvé (#278308) | Anara Noroît (Anara Chillwind), Hyjal Summit | Winterhide Cinch / FR non trouvé (#278616) |
| Jambes | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Kilt (#280995) | jeton Corrupted Leggings of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Nightsaber Leggings / FR non trouvé (#279488) |
| Pieds | **Tier 1 – Grovekeeper Ferocity** : Grovekeeper Sandals (#280996) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Stillwater Striders / FR non trouvé (#278930) |
| Anneau 1 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Ring of Last Light / FR non trouvé (#278311) |
| Anneau 2 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Nighthunt Signet / FR non trouvé (#278547) |
| Bijoux | Blackhand's Breadth / Plaque de Blackhand (#13965) *(pré-raid conservé)* + Behemoth Bones / FR non trouvé (#280065) *(pré-raid conservé)* | voir tableau pré-raid | The Hanging Thread / FR non trouvé (#278939) |
| Arme | Sorlandris, Branch of a Thousand Shapes / FR non trouvé (#278477) | Le roi sauvage (The Wild King), Hyjal Summit | Strataspike / FR non trouvé (#278614) |
| Distance / relique | Idol of the Dream / Idole du Rêve (#220606) *(pré-raid conservé)* | voir tableau pré-raid |  |

### Combat farouche, ours / Feral Bear

**Pré-raid** — source : Method 11/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Feralheart Faceguard / Ventaille Cœur-Farouche (#226801) | Chaîne T0.5 druide (tank) |  |
| Cou | Horn of Ve'han / Corne de Ve’han (#275736) | Quête « Work Well Done », Mont Hyjal |  |
| Épaules | Feralheart Pauldrons / Espauliers Cœur-Farouche (#226798) | Chaîne T0.5 druide (tank) |  |
| Dos | Cloak of Warding / Cape de sauvegarde (#18413) | Couture / hôtel des ventes |  |
| Torse | Feralheart Armor / Armure Cœur-Farouche (#226804) | Chaîne T0.5 druide (tank) |  |
| Poignets | Feralheart Wristguards / Garde-poignets Cœur-Farouche (#226796) | Chaîne T0.5 druide (tank) |  |
| Mains | Feralheart Grips / Poignes Cœur-Farouche (#226802) | Chaîne T0.5 druide (tank) |  |
| Taille | Feralheart Waistguard / Sangle Cœur-Farouche (#226797) | Chaîne T0.5 druide (tank) |  |
| Jambes | Feralheart Legguards / Garde-jambes Cœur-Farouche (#226799) | Chaîne T0.5 druide (tank) |  |
| Pieds | Feralheart Treads / Bottines Cœur-Farouche (#226803) | Chaîne T0.5 druide (tank) |  |
| Anneau 1 | Thrall's Resolve / Résolution de Thrall (#12544) | Quête « The Princess Saved » (Horde) | Ouroboros Ring / FR non trouvé (#260216) (Alliance) |
| Anneau 2 | Ring of Protection / Anneau de protection (#15855) | Quête « Hidden Treasures », Maleterres de l'Est |  |
| Bijou 1 | Glimmering Mithril Insignia / Insigne rougeoyant en mithril (#10418) | Forge |  |
| Bijou 2 | Adaptive Combat Assistant / Assistant de combat adaptatif (#272437) | 125 Tarnished Undermine Reals |  |
| Arme | Unyielding Maul / Maillet inflexible (#18531) | Coffre du tribut de Hache-tripes (Dire Maul) |  |
| Main gauche / bouclier | — | (arme à deux mains) |  |
| Distance / relique | Idol of Brutality / Idole de brutalité (#23198) | Magistrate Barthilas, Stratholme |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé.

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grovekeeper Rage** : Grovekeeper Headdress (#280986) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Roostkeeper's Visage / FR non trouvé (#278273) |
| Cou | Great Bear's Mark / FR non trouvé (#278323) | Ancien Minderel (Elder Minderel), Hyjal Summit | Gorget of Remorse / FR non trouvé (#278475) |
| Épaules | **Tier 1 – Grovekeeper Rage** : Grovekeeper Spaulders (#280987) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Mantle of the Greatstag / FR non trouvé (#278212) |
| Dos | Regent's Veil / FR non trouvé (#278550) | Onyxia (Repaire d'Onyxia, raid 40) | Omenfur Pelt / FR non trouvé (#278962) |
| Torse | **Tier 1 – Grovekeeper Rage** : Grovekeeper Armor (#280988) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Dreambound Husk / FR non trouvé (#278429) |
| Poignets | Astral Bindings / FR non trouvé (#278300) | Anara Noroît (Anara Chillwind), Hyjal Summit | Dreamsap Wristguards / FR non trouvé (#278542) |
| Mains | **Tier 1 – Grovekeeper Rage** : Grovekeeper Gauntlets (#280991) | jeton Corrupted Gloves of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Gloves of Bitter Service / FR non trouvé (#278464) |
| Taille | Winterhide Cinch / FR non trouvé (#278616) | Froidhurle (Chillhowl), Barrow Deeps | Cord of Ancient Burden / FR non trouvé (#278497) |
| Jambes | **Tier 1 – Grovekeeper Rage** : Grovekeeper Leggings (#280989) | jeton Corrupted Leggings of the Warden (source du jeton non localisée [1S]) puis quête de Loren Ravenlock | Greatbear Legguards / FR non trouvé (#278958) |
| Pieds | **Tier 1 – Grovekeeper Rage** : Grovekeeper Treads (#280990) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Ashleaf Treads / FR non trouvé (#278409) |
| Anneau 1 | Ring of Root and Star / FR non trouvé (#278506) | Conseil des Épines (Council of Thorns), Hyjal Summit | Basaltus' Seal / FR non trouvé (#278269) |
| Anneau 2 | Gloomrunner's Ring / FR non trouvé (#278426) | Vieux Sombrerôdeur (Old Gloomlurker), Hyjal Summit | Ring of Violet Diamonds / FR non trouvé (#278921) |
| Bijoux | Adaptive Combat Assistant / Assistant de combat adaptatif (#272437) *(pré-raid conservé)* + Seed of Eternity / FR non trouvé (#278208) | voir tableau pré-raid ; Bandalar (Bandalar), Hyjal Summit | Glimmering Mithril Insignia / Insigne rougeoyant en mithril (#10418) *(pré-raid conservé)* |
| Arme | Halberd of Regret / FR non trouvé (#278228) | Gharalis l’Abyssal (Gharalis the Abyssal), Hyjal Summit | Worldspine Maul / FR non trouvé (#278427) |
| Distance / relique | Idol of Brutality / Idole de brutalité (#23198) *(pré-raid conservé)* | voir tableau pré-raid |  |

### Restauration / Restoration

**Pré-raid** — source : Method 13/12.

| Emplacement | Objet (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | Living Crown / Couronne vivante (#252561) | Travail du cuir |  |
| Cou | Animated Chain Necklace / Chaîne de cou animée (#18723) | Ramstein, Stratholme |  |
| Épaules | Mooncloth Shoulders / Epaulières en étoffe lunaire (#14139) | Couture |  |
| Dos | Hide of the Wild / Peau du Fauve (#18510) | Travail du cuir |  |
| Torse | Robes of the Exalted / Robe de l'exalté (#13346) | Baron Rivendare, Stratholme |  |
| Poignets | Dryad's Wrist Bindings / Manchettes de dryade (#19597) | Chanteguerre / Aile-argent, exalté |  |
| Mains | Feralheart Gauntlets / Gantelets Cœur-Farouche (#226784) | Chaîne T0.5 druide (soigneur) |  |
| Taille | Sash of Mercy / Echarpe de miséricorde (#14553) | Butin du monde (BoE) |  |
| Jambes | Feralheart Pants / Pantalon Cœur-Farouche (#226787) | Chaîne T0.5 druide (soigneur) |  |
| Pieds | Feralheart Sandals / Sandales Cœur-Farouche (#226781) | Chaîne T0.5 druide (soigneur) |  |
| Anneau 1 | Fordring's Seal / Sceau de Fordring (#16058) | Chaîne « In Dreams » |  |
| Anneau 2 | Blessed Band of Light / Bague de Lumière bénie (#272407) | Tarnished Undermine Reals |  |
| Bijou 1 | Serenity Field / Champ de sérénité (#272439) | 125 Tarnished Undermine Reals |  |
| Bijou 2 | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) | Quête (Dire Maul) |  |
| Arme | Gift of the Elven Magi / Don des magi elfes (#13360) | Dathrohan, Stratholme | Glowing Brightwood Staff / Bâton des bois luminescent (#812) (2M) |
| Main gauche / bouclier | Lei of the Lifegiver / Lei du Donneur de vie (#19312) | Frostwolf, exalté (Horde) |  |
| Distance / relique | Idol of Swiftness / Idole de rapidité (#279250) | Enchantement |  |

**Raid (Barrow Deeps / Hyjal Summit / Onyxia + Tier 1) [D]** — sélection déduite par moi des statistiques des tooltips Forever (nether.wowhead.com/forever, ilvl 65-75) ; aucune liste de BiS de raid publiée par Method pour cette spé sauf Restauration druide (voir note).

| Emplacement | Choix (EN / FR, ID) | Source | Alternative |
|---|---|---|---|
| Tête | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Cover (#280977) | jeton Corrupted Helm of the Warden (Onyxia) puis quête de Loren Ravenlock | Moonmist Mask / FR non trouvé (#278929) |
| Cou | Whisperchain Amulet / FR non trouvé (#278453) | Kathris la Hantée (Kathris the Haunted), Hyjal Summit | Shockseed Amulet / FR non trouvé (#278546) |
| Épaules | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Pauldrons (#280976) | jeton Corrupted Pauldrons of the Warden (Kathris la Hantée, Hyjal Summit) puis quête de Loren Ravenlock | Sunken Spaulders / FR non trouvé (#278442) |
| Dos | Shroud of Vitality / FR non trouvé (#278317) | Ancien Minderel (Elder Minderel), Hyjal Summit | Sapphiron Drape / Drapé de Saphiron (#17078) |
| Torse | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Chestguard (#280974) | jeton Corrupted Chestguard of the Warden (Le roi sauvage, Hyjal Summit) puis quête de Loren Ravenlock | Echoesworn Brigandine / FR non trouvé (#278255) |
| Poignets | Dreamsap Wristguards / FR non trouvé (#278542) | Ancien Minderel (Elder Minderel), Hyjal Summit | Sporebloom Bracers / FR non trouvé (#278250) |
| Mains | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Handguards (#280965) (Grovekeeper Handguards, Travail du cuir) | Travail du cuir (pièce fabriquée) [1S Method] | Hands of the Ancestors / FR non trouvé (#278947) |
| Taille | Belt of Restorative Gales / FR non trouvé (#278272) | Sylvestris Chandelaube (Sylvestris Dusksong), Hyjal Summit | Stagspeaker Sash / FR non trouvé (#279491) |
| Jambes | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Legguards (#280971) (Grovekeeper Legguards, Travail du cuir) | Travail du cuir (pièce fabriquée) [1S Method] | Chaps of Faded Reverie / FR non trouvé (#278408) |
| Pieds | **Tier 1 – Grovekeeper Raiment** : Grovekeeper Boots (#280967) | jeton Corrupted Boots of the Warden (Pisteur Mortebrise, Hyjal Summit) puis quête de Loren Ravenlock | Summitrider Footpads / FR non trouvé (#278274) |
| Anneau 1 | Votive Ring / FR non trouvé (#278519) | Bandalar (Bandalar), Hyjal Summit | Darkened Apotheosis Signet / FR non trouvé (#280213) |
| Anneau 2 | Warden's Signet of Resolve / Chevalière de détermination de garde (#275983) *(pré-raid conservé)* | voir tableau pré-raid | Astraea's Promise / FR non trouvé (#278498) |
| Bijoux | Darkmoon Card: Blue Dragon / Carte de Sombrelune : Dragon bleu (#19288) *(pré-raid conservé)* + Serenity Field / Champ de sérénité (#272439) *(pré-raid conservé)* | voir tableau pré-raid | Royal Seal of Eldre'thalas / Sceau royal d'Eldre'Thalas (#18473) *(pré-raid conservé)* |
| Arme | Gallowsbough / FR non trouvé (#278664) | Khalith la Tisseffroi (Khalith the Dreadspinner), Barrow Deeps | Twisted Bough of the World Tree / FR non trouvé (#266151) ; Matron's Call / FR non trouvé (#278551) |
| Distance / relique | Idol of Swiftness / Idole de rapidité (#279250) *(pré-raid conservé)* | voir tableau pré-raid |  |

## 14. Contradictions et points non vérifiés

- **BiS de raid** : aucun site n'en publie (Method « Work in Progress » sur toutes les pages sauf Restauration druide ; AtlasLoot local : « Loot will be updated asap »). Les tableaux « Raid » sont **[D]** : à confirmer en jeu et à mettre à jour dès que Method publie.
- **Discipline prêtre** : pas de page Method (404). Liste = Sacré **[D]**. À vérifier.
- **Assassinat et Finesse (voleur)** : liste « dague / Backstab » de Method reprise pour les deux **[D]** ; Combat suit la page « Sinister Strike ».
- **Démonologie** : liste Affliction reprise **[D]** (Method n'a de liste que pour Affliction et, via la fiche locale, Destruction).
- **Chasseur** : Method donne un même stuff BM/MM (Legionite Glaive) ; Survie utilise Teebu's Blazing Longsword + Distracting Dagger. Les trois pages se recoupent mais aucune ne précise la pondération par spé.
- **Faction** : Method cite des objets de réputation Alliance ou Horde selon la page. Don Julio's Band = Vallée d'Alterac exalté (les deux factions, fiche guerrier). Eye of Orgrimmar et Thrall's Resolve = Horde. Therazane's Touch / Lei of the Lifegiver = « Stormpike / Frostwolf » (prendre la réputation de sa faction). La fiche druide signale des pièces Method côté Alliance (Don Julio's, Stormpike) : l'équivalent Horde n'est pas confirmé **[1S]**.
- **Cohérence avec les fiches classes** : les listes pré-raid reprennent celles des fiches `knowledge\classes\*.md` (guerrier, démoniste, druide, prêtre, paladin), sans contradiction. Paladin Protection et druide (ours, félin, Équilibre, Restauration) viennent **uniquement** de ces fiches (pages Method non relues) ; Équilibre : cou non précisé par Method.
- **Objets absents ou à suffixe aléatoire** : « Master's Boots of Shadow Wrath », « Tearfall Bracers of Shadow Wrath », « Mighty Armsplints of Magic » ne sont pas résolus sous ce nom exact (objets de monde à suffixe aléatoire ; la base de l'objet existe). Aucun autre objet cité n'est marqué [absent base] après vérification Forever.
- **Mains et jambes de Tier 1** : source des jetons non localisée (voir section 3).
- **Orb of the Darkmoon** (druide Équilibre, main gauche) : emplacement exact non confirmé [D].
- **Pas de source croisée** pour les prix en Reals (75/125) autres que Method.
- **Objets modifiés** : Method précise que ses listes ont été faites sur le patch 1.60.1 ; un hotfix peut changer des stats (14/12 : butin de raid « amélioré » sans détail).

## 15. URL consultées

- https://www.method.gg/wow-forever/class-guides/combat-rogue/bis-gear-and-stats (15/12)
- https://www.method.gg/wow-forever/class-guides/subtlety-rogue/bis-gear-and-stats (15/12 ; contenu = build dague)
- https://www.method.gg/wow-forever/class-guides/arcane-mage/bis-gear-and-stats, /fire-mage/, /frost-mage/ (15/12)
- https://www.method.gg/wow-forever/class-guides/beast-mastery-hunter/, /survival-hunter/, /marksmanship-hunter/ (15/12)
- https://www.method.gg/wow-forever/class-guides/elemental-shaman/, /enhancement-shaman/, /restoration-shaman/ (15/12)
- https://www.method.gg/wow-forever/class-guides/retribution-paladin/, /holy-paladin/ (15/12)
- https://www.method.gg/wow-forever/class-guides/affliction-warlock/ (15/12)
- https://www.method.gg/wow-forever/class-guides/discipline-priest/bis-gear-and-stats : 404
- https://nether.wowhead.com/forever/tooltip/item/<ID> (stats et existence de ~850 objets, 15/12)
- Addons locaux : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\Raids.lua`, `...\TierSets.lua`, `...\Tier1Quests.lua`, `...\GearQuestForever\_generated\Data.ForeverAudit.generated.lua`, `...\Polestar_frFR\Names.lua`
- Fiches locales : guerrier, paladin, druide, démoniste, prêtre (`knowledge\classes\`)
