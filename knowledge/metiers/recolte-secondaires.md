# Métiers de récolte et secondaires : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : Herboristerie, Minage, Dépeçage, Pêche, Cuisine, Secourisme. Points à retenir en priorité. (1) La montée 1-300 se fait **comme dans Classic** (mêmes paliers de maître, mêmes zones), avec trois écarts. Les herbes restent jaunes 15 points de plus. Les **potions de soins sont passées au Secourisme**. La Cuisine donne **+5 % d'XP sur les monstres tués** (pas sur les quêtes, rien au 60). (2) Le contenu neuf du 300 se trouve au **Mont Hyjal** : Hantefeuille (Marefoil), Sauge démoniaque (Demonsage), Lotus mortifère (Death Lotus), Minerai de thorium lourd (Heavy Thorium). (3) Chaque récolte peut donner un matériau **Scarce** en bonus (voir les tableaux). (4) Chaque métier a 3 **objets de camp** (section 2). (5) Pour la rentabilité, renvoie à la fiche « or » (`knowledge\farm-or.md`) : ne la refais pas ici. (6) Il n'y a **pas d'Archéologie** dans Forever. « Excavation Site: Wetlands » est un donjon.

---

## 0. En-tête

- Rédigée le **15 décembre 2026**. Hotfixes lus jusqu'au **14 décembre 2026** (fil cumulatif Blizzard « WoW: Forever Hotfixes », du 5/11 au 14/12).
- **Légende** :
  - **[V2]** : vérifié par 2 sources ou plus.
  - **[1S]** : une seule source.
  - **[≠]** : sources en désaccord.
  - **[D]** : déduit.
  - **[Classic]** : info de Classic non confirmée pour Forever.
  - **[L]** : données locales des addons installés (ForeverGuides, ForeverFishing, AtlasLoot Forever, Polestar). Ce sont des extraits du client 1.60.1 (bêta, puis builds de novembre). Ils comptent comme une source.
- **Noms français** : tirés de la base Polestar frFR (noms extraits du client 1.60.1) ou de gamewave.fr. Si le français est absent, c'est noté « FR non trouvé ».
- **Sources lues** :
  - Blizzard, fil cumulatif des hotfixes (5/11 au 14/12/2026).
  - warcraft.wiki.gg :
    - pages « Forever herbalism techniques » (modifiée le 20/11) et « Forever mining techniques » ;
    - objets Marefoil, Pristine Leather, Fel Hide (Forever) et Heavy Thorium Bar ;
    - pages Forever cooking recipes et Excavation Site: Wetlands.
  - Warcraft Tavern, guides /forever/ :
    - Herbalism, Mining, Skinning, Fishing et Fishing Leveling ;
    - Cooking et Cooking Leveling, First Aid et First Aid Leveling ;
    - Professions, Camping, Camping Objects & Buffs, Legacy ;
    - news du 13/09 et du 15/09.
  - wow-professions.com : pages herbalism-changes et mining-changes.
  - method.gg : routes de minage (20/11).
  - gamewave.fr : Lotus mortifère (15/11).
  - allthings.how : matériaux Scarce (8/11).
  - mein-mmo.de : XP de la cuisine (28/09).
  - rankedboost : buffs de nourriture. ⚠️ Site qui vend des boosts.
- **Données locales lues** (toutes dans `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\`) :
  - `ForeverGuides_Professions` : routes 1-300 et maîtres, données du 2/10/2026.
  - `ForeverGuides_Recipes` : recettes, au 11/11/2026.
  - `ForeverGuides_Gathering` : positions des nœuds.
  - `ForeverGuides_Fishing` et `ForeverFishing` : données au 25/11/2026.
  - `AtlasLootClassic` : données Forever.
  - `ForeverGuides\Data\LegacyTrees.lua`.
  - `RXPGuides\Guides\Herbalism.lua`, `Mining.lua`, `Skinning.lua` : guides 1-450 de l'époque WotLK, utiles seulement pour les zones 1-300.
- **Sources bloquées (403)** : icy-veins.com (cooking, article XP), mobalytics.gg, epiccarry.com (seul l'extrait de recherche a été lu).
- **Quota de recherche web épuisé** en fin de travail. Restent non vérifiés : le nom exact des poissons rares de la Cabane de pêche et les chiffres exacts des bonus de camp.

---

## 1. Ce qui change par rapport à Classic (tous métiers de récolte et secondaires)

| Changement | Détail | Étiquette |
|---|---|---|
| Fenêtre de métiers | Fenêtre séparée (touche **K**), comme le WoW moderne. Filtre « Has skill up », case « Track Recipe » (liste de composants dans le suivi de quêtes). Les métiers de récolte ont aussi un menu d'artisanat (objets de camp). | [V2] |
| Maîtres débutants | Chaque zone de départ a un **Junior Trainer** (Herboristerie, Minage…) qui enseigne **jusqu'à 75 seulement**, sans fonte. Une quête de zone de départ propose un métier de récolte et donne **+2 points**. | [V2] |
| Nœuds de départ | **Wilted Peacebloom / Stunted Silverleaf** (herbes) et **Poor Copper Vein** (minerai) dans les zones de départ. **Chunk of Amber** à Teldrassil : les Elfes de la nuit peuvent miner. Ces petits nœuds font monter jusqu'à 20. | [1S] |
| Couleurs des herbes | La transition jaune → vert est repoussée de **15 points** (ex. Pacifique : vert à 65 au lieu de 50). Les herbes basses rapportent donc des points plus longtemps. Pas de changement constaté pour les minerais. | [V2] (wiki + [L]) ; minerais [D] |
| Matériaux **Scarce** | Chaque nœud ou dépouille peut donner en bonus un matériau rare (non garanti, pas de nœud dédié). Herboristerie : Frilled Lichen, Rosecap, Stranglevine. Minage : Pyrite, Bauxite, Pitchblende. Dépeçage : Pristine Leather, Pristine Hide, Pristine Scale. | [V2] |
| Graines | Les herbes donnent des **graines** (4 rangs) à planter dans la Serre (Greenhouse). | [V2] |
| Nouvelles herbes / minerais / cuirs au 300 | Hantefeuille (Marefoil), Sauge démoniaque (Demonsage), Lotus mortifère (Death Lotus). Minerai de thorium lourd (Heavy Thorium Ore). Barres d'azerothium (Azerothium) et de légionite (Legionite). Gangrepeau (Fel Hide), Gangrecuir (Fel Leather). | [V2] |
| Un seul joueur par nœud | Un seul personnage à la fois peut interagir avec un nœud. | [V2] |
| Réapparition dynamique | Les veines réapparaissent plus vite s'il y a plus de joueurs autour. Les points de spawn se mélangent (fer ↔ or, mithril avec fer et or). | [1S] (Warcraft Tavern) |
| Piles | Le minerai s'empile par **20** (10 dans Classic). | [1S] |
| Pister | Pister les herbes et Découverte de gisements ne marchent **pas ensemble**. Les deux sont **coupés à la mort** (à relancer). | [V2] |
| Campement | Chaque métier a 3 objets de camp à poser autour d'un feu de camp. Ils remplacent les buffs de classe (section 2). | [V2] |
| Talents Legacy | Talents de compte liés aux métiers (section 3). | [V2] |
| Secourisme | Gagne les **potions de soins** (de Mineure à Majeure, retirées de l'Alchimie) et des **curatifs** neufs (cataplasmes, garrots). | [V2] |
| Cuisine | **Toute nourriture cuisinée « Well Fed » donne +5 % d'XP sur les monstres tués.** Beaucoup de recettes sont rééquilibrées pour une seule caractéristique. Ajouts : thés (puissance de soins), smoothies (Esprit), plats du 60. | [V2] |
| Pêche | Poissons « gonflés » (Bloated, verts) et rares (bleus) via le Rack et la Cabane de pêche. Couteau de chef. Concours de Strangleronce avec **plusieurs gagnants**. | [V2] |
| Soins des consommables | Depuis le **1/12** : soins des bandages, nourritures et potions **+25 %**, mana des boissons **+25 %**. | [V2] |
| Archéologie | **Absente.** Aucune source ne la mentionne. « Excavation Site: Wetlands » est un donjon 26-32 (5 joueurs). | [D] |

---

## 2. Campement (camping) : objets de camp de chaque métier

Le campement est un système, pas un métier.

### Règles

| Règle | Détail | Étiquette |
|---|---|---|
| Feu de camp | Il faut la **Cuisine** : Basic Campfire, Cuisine 1. Outil : **Flint and Tinder** (marchand de fournitures générales), plus 1 **Simple Wood**. | [V2] |
| Pose du feu | Il brûle environ **10 min**. Recharge de pose : **5 min**. | [1S] |
| Capacité | Basic : **3** objets. Journeyman : **5**. Expert : **10**. | [V2] |
| Objets de camp | **Un seul objet par personnage**, avec **1 h** de recharge. Plusieurs joueurs peuvent poser leurs objets au même camp et partager les effets. Un objet de rang supérieur du même métier se pose par-dessus un inférieur, sans tenir compte de la recharge. | [1S] |
| Camp Benefits | **S'asseoir (/sit) 1 min** dans le rayon (compte à rebours « Welcoming Campfire »). Les effets se cumulent dans l'aura **Camp Benefits**. Se rasseoir ajoute les objets posés entre-temps. Durée exacte non trouvée. Le « Pouch of Violet Dust » ajoute 1 h (hotfix 9/11). | [V2] (Warcraft Tavern + hotfix) |
| Buffs de classe | Les buffs de camp **ne se cumulent pas** avec le buff de classe équivalent et sont un peu plus faibles. Exemple : l'objet de camp équivalent à Bénédiction des rois donne 8 % contre 10 %. | [1S] |
| Cozy Sleeping Bag | Aura « Well-Rested », cumulable avec les buffs de camp. Depuis le 17/11 : aura « Resting » visible, impossible de dormir monté, pose à des endroits précis. | [V2] |
| Recettes de rang 1 | Maître du métier ou quête de départ **« Camping 101: <métier> »**. Les rangs 2 et 3 viennent de **plans (Blueprint)** lâchés en donjon, échangeables à l'HV. | [V2] |

> ⚠ Hotfix du 18/12 : le buff de camp n'est plus perdu quand on reçoit le buff similaire. Il passe à 0 tant que l'autre est actif, puis reprend quand l'autre expire ou est annulé.

### Objets par métier

Source : Warcraft Tavern, wiki et [L]. Noms FR : client (Polestar).

| Métier | Rang 1 | Rang 2 | Rang 3 |
|---|---|---|---|
| **Herboristerie** | **Incense Candle** / Bougie d'encens. Comp. 20 : 1 Pacifique + 1 Feuillargent. Buff Intelligence (≈ Intelligence des arcanes, non cumulable). | **Greenhouse** / Serre. Comp. 140 : 2 Simple Wood + 1 Larmes d'Arthas + 1 Lotus pourpre. Plan sur **Shadetooth**, Excavation Site: Wetlands. Fait **pousser des herbes à partir de graines**, et donne aussi le buff de la bougie. | **Seed Hybridizer** / Hybrideur de graines. Comp. 300 : 4 Sauge-argent des montagnes + 1 Fiole de cristal + 2 Étoffe runique. Plan sur **Tendris Warpwood**, Haches-Tripes Ouest. Multiplie ou combine les graines vers le rang supérieur. |
| **Minage** | **Lodestone** / Magnétite. Comp. 20 : 1 Pierre brute + 1 Barre de cuivre. Puissance d'attaque en mêlée (≈ Bénédiction de puissance, non cumulable). | **Rock Garden** / Jardin de pierres. Comp. 140 : 2 Pierre lourde + 1 Minerai de fer + 1 Barre d'argent. Plan sur le **Relic Guardian**, Excavation Site: Wetlands. **Fait apparaître peu à peu un nœud de minerai commun**, et donne aussi le buff Lodestone. | **Molten Foundry** / Fonderie en fusion. Comp. 300 : 5 Barre de thorium + 2 Pierre dense + 1 Barre de vrai-argent. Plan sur **l'ambassadeur Cinglefouet (Ambassador Flamelash)**, Profondeurs de Rochenoire. **Obligatoire pour fondre le thorium lourd.** |
| **Dépeçage** | **Camp Chair** / Chaise du camp. Comp. 20 : 3 Cuir léger + 2 Simple Wood. +2 % de critique (≈ Aura de sélénien / Chef de la meute), on s'assoit dessus. | **Field Guide** / Guide de terrain. Comp. 140 : 3 Cuir moyen + 2 Écaille de murloc gluante + 1 Fil fin. Plan sur **Dame Anacondra**, Cavernes des Lamentations. +2 % crit et **Pistage des bêtes**. | **Trapper's Workbench** / Établi de trappeur. Comp. 300 : 2 Simple Wood + 4 Cuir lourd + 1 Barre de fer. Plan sur **The Beast** (Pic de Rochenoire supérieur) ou **Houndmaster Loksey** (Monastère écarlate, Bibliothèque). +2 % crit et un piège (effet exact inconnu). |
| **Pêche** | **Fish Bowl** / Bocal à poisson. Comp. 20 : 1 Petit poisson brillant cru + 1 Fiole vide. Toutes caractéristiques (≈ Rois, non cumulable). | **Fishing Rack** / Râtelier de pêche. Comp. 140 : 2 Simple Wood + 1 Fiole de cristal + 2 Truite à tête de mithril crue. Plan sur **Gelihast**, Profondeurs de Brassenoire, ou pêché dans les bancs. Buff de **1 h** : poissons **Bloated** (verts, à ouvrir, contiennent par ex. des gemmes) + leurre au clic (**Camper's Lure**, +60 pendant 5 min). | **Fishing Hut** / Hutte de pêche. Comp. 300 : 5 Simple Wood + 2 Rouleau d'étoffe runique + 1 **Seasonal Fish Steaks**. Plan sur **Jammal'an le Prophète**, Temple d'Atal'Hakkar. Poissons **rares (bleus)** + leurres. |
| **Cuisine** | **Basic Campfire** / Feu de camp basique. Comp. 1 : 1 Simple Wood. | **Journeyman Campfire**. Recette et pose à comp. **90** (pose à 140 avant le hotfix du 10/11) : 1 Star Wood. Plan sur **Lord Serpentis**, Cavernes des Lamentations. 5 objets. | **Expert Campfire**. Comp. 200 [L/wiki] ou 220 [Warcraft Tavern] [≠] : 1 Thick Logs. Plan sur **Slavecrusher Grox**, Bastion Krol'dok. 10 objets. |
| Cuisine (extras) | **Cookie's Feast**, comp. 140 : 2 Viande mystère + 1 Viande de kodo lourde + 1 Épices apaisantes. Plan sur **Cookie**, Mortemines. Festin d'Endurance. | **Iron Oven**, comp. 300 : 10 Simple Flour + 5 Eau de source + 4 Épices apaisantes. Plan sur **Quartermaster Zigris**, Pic de Rochenoire inférieur. Station requise par certaines recettes. | |
| **Secourisme** | **First Aid Kit**, comp. 20 : 3 Bandage en lin + 1 Eau de source. Endurance (≈ Mot de pouvoir : Robustesse, non cumulable). | **Toxin Study**, comp. 140 : 1 Anti-venin + 2 Bandage en tisse-mage + 2 Simple Wood. Plan sur **le commandant Springvale**, Donjon d'Ombrecroc. Fournit potions de soins et anti-venin. | **Plague Doctor's Laboratory**, comp. 300 : 2 Simple Wood + 2 Anti-venin puissant + 5 Bandage épais en étoffe runique. Plan sur **le docteur Theolen Krastinov**, Scholomance. Fournit potions de soins et cataplasmes. |

- Les objets de rang 2 et 3 donnent aussi le buff du rang 1 [V2 pour l'Herboristerie et le Minage].
- Les chiffres exacts des buffs ne sont pas publiés, sauf le +2 % crit du Dépeçage [1S].

---

## 3. Talents Legacy liés aux métiers (système de compte, touche Y)

Source : `LegacyTrees.lua` [L] pour les rangs. « Seuil » = points à dépenser dans l'arbre avant d'y accéder.

| Talent (FR client si connu) | Arbre | Rangs | Seuil | Effet | Étiquette |
|---|---|---|---|---|---|
| **Working Overtime** (DE « Überstunden », FR non trouvé) | Métiers | 5 | 0 | **+4 %** de chance de gagner un point dans n'importe quel métier, Pêche comprise (4 % au rang 1, sans doute 4 %/rang). | [V2] ; échelle [D] |
| **Bountiful Harvest** | Métiers | 5 | 0 | **+20/40/60/80/100 %** de matériaux Scarce en Herboristerie, Minage et Dépeçage. | [V2] |
| **Luremaster** | Métiers | 2 | 5 | Avec un leurre actif, **25 %** (rang 1) puis **50 %** (rang 2) de chance d'un poisson en plus. | [V2] |
| **Master Chef** | Métiers | 5 | 5 | Les recettes de Cuisine ont 10 % de chance de produire un exemplaire en plus. | [1S] |
| **Dedicated Study** | Métiers | 1 | 10 | +1 point dans le métier le plus bas, 1 fois par jour (incantation 25 s, recharge 23 h). Si les 2 métiers principaux et les 3 secondaires sont à 300 : **2-4** essences élémentaires (Warcraft Tavern Legacy) ou **3** (autres pages Warcraft Tavern) [≠]. Déconseillé pour un métier de récolte. | [V2] sauf le nombre d'essences |
| Bartering | Métiers | 2 | 5 | −5 % sur le prix des marchands. | [1S] |
| Performance Bonus | Métiers | 3 | 5 | 5 % de chance de doubler la Merchant's Favor (caisses). | [1S] |
| **Field Guide** (talent, à ne pas confondre avec l'objet de Dépeçage) | Aventure | 3 | 5 | −8 % de recharge sur la pose des objets de camp. | [1S] |
| **Field Medicine** | Aventure | 2 | 5 | Raccourcit le débuff « Récemment bandé » (monde ouvert seulement). | [1S] |
| **Gourmand** | Progression | 3 | 0 | Durée des buffs de nourriture +33 %. | [1S] |
| Permanence | Progression | 2 | 5 | Durée des buffs de camp allongée. | [1S] |
| Reagent Economy | Progression | 1 | 10 | Fabriquer les objets de camp de base sans composants. | [1S] |

- Les points Legacy viennent des défis Legacy. Le premier vient du **niveau 25** ou d'un métier **non récolte à 150**. Les métiers de récolte ne donnent **pas** de défi Legacy (seuls 150/225/300 en Alchimie, Forge, Enchantement, Ingénierie, Travail du cuir, Couture) [1S]. Plafond de 16 points au lancement [1S].

---

## 4. Herboristerie (Herbalism)

### 4.1 Changements Forever (herboristerie)

- **Nouvelles herbes au 300, toutes au Mont Hyjal** [V2] :

| Herbe EN / FR | Comp. | Où | Notes |
|---|---|---|---|
| **Marefoil** / Hantefeuille | 300 (seuils 300/325/365/400 selon le wiki ; inconnus selon AtlasLoot) | **Mont Hyjal** : version rare et lumineuse de Feuillerêve, qui donne aussi du Feuillerêve [1S] | Flacons Natural Precision et Natural Swiftness ; Ingénierie Stealthman 52. Prix de vente au marchand 1 pa 50 pc. |
| **Demonsage** / Sauge démoniaque | 300 | **Mont Hyjal** : version rare et lumineuse de Sauge-argent des montagnes [1S] | Flacons Natural Accuracy et Natural Aggression. |
| **Death Lotus** / Lotus mortifère | pas de nœud | **Mont Hyjal**, en bonus seulement | Flacons naturels (ex. Natural Swiftness = 1 Lotus mortifère + 18 Hantefeuille + 6 Calot de glace + 1 Fiole imprégnée [1S]). Enchantement Natural Power. Un réactif par enchantement Lotus Claw. |

- ⚠️ Le tableau du wiki, mal découpé, place aussi Hantefeuille dans les Steppes ardentes, les Maleterres de l'Est, Silithus et Berceau-de-l'Hiver. C'est la ligne du Lotus noir. **La fiche « or » reprend cette erreur** (section 4) : Hantefeuille n'existe qu'au Mont Hyjal [V2 : page wiki de l'objet, wow-professions, gamewave, extrait epiccarry].
- **Obtenir du Lotus mortifère** [≠] :
  - Enchantement de gants **Lotus Claw** (Griffe du lotus). Il donne une chance sur **n'importe quelle herbe de Hyjal** [V2 : gamewave, wow-professions].
  - Sans l'enchantement : seulement depuis Sauge démoniaque ou Hantefeuille, rarement (gamewave). AtlasLoot [L] le liste aussi en bonus de la Sauge-argent des montagnes.
  - Taux relevés avec l'enchantement : 7,1 % sur Hantefeuille (2/28), 9,2 % sur Sauge démoniaque (7/76). Échantillons minuscules [1S].
  - **Marchand** : Mister Graphed, marché noir, Port de Poudremèche (Rives Claires), **50 po pièce sans limite** [V2, voir la fiche « or »]. Caisses **Damaged Undermine Supply Crate** depuis le 11/12 [V2].
- **Enchantement Lotus Claw** (Enchantement **295**) [L AtlasLoot] :
  - Composants : 2 Petit éclat brillant + 4 Essence éternelle inférieure + 12 Poudre d'illusion + **1 Lotus mortifère**.
  - Formule : réputation **Barkskin Burrow** (furbolgs de Hyjal) à **Honoré** [L]. Vendue par **Dala Fairmaw** (Mont Hyjal) pour **10 Deadwood Tribal Beads**, lâchées par les furbolgs Deadwood de Hyjal [1S, extrait epiccarry].
  - Il faut porter les gants enchantés au moment de cueillir.
- **Lotus noir** aussi présent sur les sommets de Hyjal [1S gamewave].
> ⚠ Hotfix du 17/12 : nombre moyen d'herbes par filon +100 % (hors ressources rares et ressources spéciales de zone ou de quête). Les herbes de haut niveau (Gromsang, Sansam doré, Feuillerêve, Sauge-argent des montagnes, Fleur de peste, Calot de glace, Lotus noir, Sauge démoniaque, Marefoil) ont 1 à 3 % de chance de contenir 1 Lotus noir en bonus.
- **Matériaux Scarce de l'herboristerie** [V2] :

| Scarce EN / FR | Rang | Sur quelles herbes (AtlasLoot [L] + wiki) | Utilité |
|---|---|---|---|
| Frilled Lichen / Lichen à volants | 1 | Terrestrine, Mage royal, Églantine, Étouffante, Doulourante, Aciérite sauvage, Tombeline, Sang-royal | Teintures (Alchimie), Enchantement : 2 recettes [1S] |
| Rosecap / Chaperose | 2 | Vietérule, Pâlerette, Dorépine, Moustache de Khadgar, Hivernale, Fleur de feu, Lotus pourpre, Larmes d'Arthas | 2 recettes |
| Stranglevine / Stranglevigne | 3 | Soleillette, Aveuglette, Champignon fantôme, Gromsang, Sansam doré, Feuillerêve, Sauge-argent des montagnes, Fleur de peste, Calot de glace, Lotus noir, Hantefeuille, Sauge démoniaque | 2 recettes |

  - Le wiki indique « aucun Scarce » pour Tombeline et Larmes d'Arthas, AtlasLoot en donne [≠ mineur]. Pacifique et Feuillargent : jamais de Scarce.
  - Bonus classiques conservés : Mage royal et Églantine → **Chardonnier** (Swiftthistle, 20-40 %). Lotus pourpre → **Sauvageonne** (Wildvine, 10 %) [V2].
- **Graines** (Herb Seeds) [V2] :
  - 4 rangs : Commonplace, Uncommon, Unusual, Scarce.
  - FR du client : Graines de plantes communes (268415), inhabituelles (268416), singulières (268417), peu courantes (268418). La correspondance EN ↔ FR des rangs 2-4 est douteuse dans les données.
  - Herbes du rang 1 (Pacifique, Feuillargent, Terrestrine) → Commonplace. Herbes moyennes → Uncommon puis Unusual. Herbes de 170+ → Scarce [L].
  - On les **plante dans la Serre (Greenhouse)**, qui donne des herbes avec le temps. On les **combine dans l'Hybrideur** pour passer au rang suivant.
  - Hotfix **19/11** : Hybrideur réactivé, valeurs ajustées, **risque d'échec**, et les **Scarce Herb Seeds ne passent plus dans l'Hybrideur**.
  - Durée de pousse et rendement : non trouvés.
- **Tauren : Cultivation** (Culture). Duplique une herbe au sol. Le double se cueille sans Herboristerie, mais l'original l'exige. Une fois par herbe. Recharge de 15 min [1S].
  - Hotfixes : 9/11 (recharge seulement après la fin de l'incantation), 17/11 (Mage royal), 19/11 (fiabilité sur les herbes à son niveau, Lotus pourpre).
- **Sacs d'herbes** (emplacement de sac de composants, les herbes y vont en priorité) [1S wiki] :
  - **Apprentice's Herb Pouch** : 4 places, **nouveau**, marchands, 25 pc.
  - Herb Pouch / Bourse d'herbes : 12 places, 10 pa.
  - **Cenarion Herb Bag** / Sac d'herbes cénarien : 26 places, Couture **230** (plus bas que Classic). Patron chez **Mishta**, visible depuis le hotfix du 7/12.
  - Satchel of Cenarius : 32 places, Couture 255.
- **Graverobber's Shovel** : lâchée par Dextren Ward (Prison de Hurlevent), 10 utilisations. Récolte de la Tombeline sur les tombes (cimetière de Raven Hill, cimetière du Monastère écarlate). Peut réveiller une goule [1S].

### 4.2 Maîtres (herboristerie)

Données locales ForeverGuides [L], au 2/10.

- Apprenti (→75), dès le niveau 1 :
  - Horde : Zor'la (Vallée des Épreuves, 42.6, 67.4) ; Garan Sunstrider (Mulgore, 43.9, 78.1) ; Florence Nightshade (Deathknell, 32.4, 65.2).
  - Alliance : Nancy Songflower (Comté-du-Nord, 52.4, 43.8) ; Emrys Flintbeard (Dun Morogh, 28.8, 66.6) ; Eleyna Duskbreeze (Sombrevallon, 59.8, 41.4).
- Compagnon (comp. 50 → 150), Expert (125 → 225), Artisan (**200** → 300) : **mêmes maîtres de capitale** pour les trois rangs.
  - Horde : **Jandi** (Orgrimmar, Vallée de l'Honneur, 55.6, 39.6) ; **Komin Winterhoof** (Les Pitons-du-Tonnerre, 49.8, 39.8) ; **Martha Alliestar** (Fossoyeuse, Apothicarium, 54.8, 50.2).
  - Alliance : **Tannysa** (Hurlevent, Quartier des mages, 54.3, 84.0) ; **Reyna Stonebranch** (Forgefer, 55.6, 58.0) ; **Firodren Mooncaller** (Darnassus, 48, 68).
- Niveaux de personnage requis, d'après Warcraft Tavern : 10/20/35 pour Compagnon/Expert/Artisan [1S]. ForeverGuides n'en indique pas pour la récolte.

### 4.3 Seuils de couleur (Forever) et ce que chaque palier permet de cueillir

Seuils orange / jaune / vert / gris. Sources : wiki + AtlasLoot [L], identiques [V2]. Le niveau de zone indique où on les trouve.

| Herbe EN / FR | O / J / V / G | Où (niveaux) |
|---|---|---|
| Peacebloom / Pacifique | 1 / 25 / 65 / 100 | zones 1-10 |
| Silverleaf / Feuillargent | 1 / 25 / 65 / 100 | 1-10 (arbres) |
| Earthroot / Terrestrine | 15 / 40 / 80 / 115 | 1-10 (collines) |
| Mageroyal / Mage royal | 50 / 75 / 115 / 150 | 10-25 |
| Briarthorn / Églantine | 70 / 95 / 135 / 170 | 10-25 |
| Stranglekelp / Étouffante | 85 / 110 / 150 / 185 | sous l'eau, 25-45 |
| Bruiseweed / Doulourante | 100 / 125 / 165 / 200 | 25-45 |
| Wild Steelbloom / Aciérite sauvage | 115 / 140 / 180 / 215 | 25-45 (falaises) |
| Grave Moss / Tombeline | 120 / 145 / 185 / 220 | cimetières, cryptes |
| Kingsblood / Sang-royal | 125 / 150 / 190 / 225 | 25+ |
| Liferoot / Vietérule | 150 / 175 / 215 / 250 | près de l'eau |
| Fadeleaf / Pâlerette | 160 / 185 / 225 / 260 | 35+ (arbres) |
| Goldthorn / Dorépine | 170 / 195 / 235 / 270 | 35+ |
| Khadgar's Whisker / Moustache de Khadgar | 185 / 210 / 250 / 285 | 35+ |
| Wintersbite / Hivernale | 195 / 220 / 260 / 295 | Montagnes d'Alterac |
| Firebloom / Fleur de feu | 205 / 230 / 270 / 305 | Terres ingrates, Terres foudroyées, Gorge des Vents brûlants, Tanaris |
| Purple Lotus / Lotus pourpre | 210 / 235 / 275 / 310 | ruines, 35+ |
| Arthas' Tears / Larmes d'Arthas | 220 / 245 / 285 / 320 | Maleterres, Gangrebois |
| Sungrass / Soleillette | 230 / 255 / 295 / 330 | 35+ |
| Blindweed / Aveuglette | 235 / 260 / 300 / 335 | Marais des Chagrins, Un'Goro |
| Ghost Mushroom / Champignon fantôme | 245 / 270 / 310 / 345 | grottes (Hinterlands) |
| Gromsblood / Gromsang | 250 / 275 / 315 / 350 | Orneval, Terres foudroyées, Désolace, Gangrebois |
| Golden Sansam / Sansam doré | 260 / 285 / 325 / 360 | 45+ |
| Dreamfoil / Feuillerêve | 270 / **290** (wiki) ou 295 ([L]) / 335-340 / 370 [≠ mineur] | 45+ |
| Mountain Silversage / Sauge-argent des montagnes | 280 / 305 / 345 / 380 | 45+ |
| Plaguebloom / Fleur de peste | 285 / 310 / 350 / 385 | Maleterres, Gangrebois |
| Icecap / Calot de glace | 290 / 315 / 355 / 390 | Berceau-de-l'Hiver |
| Black Lotus / Lotus noir | 300 / 325 / 365 / 400 | Steppes ardentes, Maleterres de l'Est, Silithus, Berceau-de-l'Hiver, sommets de Hyjal [1S] |
| Marefoil / Hantefeuille, Demonsage / Sauge démoniaque | 300 | Mont Hyjal |

### 4.4 Montée 1-300 recommandée (Horde et Alliance)

Sources : ForeverGuides [L], Warcraft Tavern et RXP [Classic]. **Rives Claires** (Riverglades, 35-45, zone neuve) : d'après les nœuds [L], on y trouve Aciérite sauvage, Sang-royal, Vietérule, Moustache de Khadgar, Étouffante et Dorépine. Bonne alternative 115-200 pour les deux factions, non citée par les guides [D].

| Comp. | Herbe à viser | Horde | Alliance |
|---|---|---|---|
| 1-50 | Pacifique, Feuillargent, Terrestrine dès 15 | Clairières de Tirisfal (Brill, RXP 1-70) ; Durotar ; Mulgore. **Île de Zephras** (zone neuve de départ, très dense en Pacifique/Feuillargent [L]) | Forêt d'Elwynn (RXP 1-70) ; Dun Morogh ; Teldrassil ; Île de Zephras |
| 50 | Apprendre Compagnon | maître de capitale | idem |
| 50-70 | Mage royal (orange jusqu'à 75) | Forêt des Pins-Argentés ; Tarides à l'ouest de la Croisée | Sombrivage ; Marche de l'Ouest (côte, Mortemines) |
| 70-100 | Églantine (+ Étouffante dès 85) | Serres-Rocheuses ; Pins-Argentés (RXP 70-115) | Sombrivage ; est du Loch Modan ; lac des Carmines (RXP 70-150) |
| 100-115 | Doulourante | Serres-Rocheuses ; Contreforts de Hautebrande ; sud des Tarides (Champ des Géants) | Orneval (lac Mystral) ; côte est du Loch Modan |
| 115-125 | Aciérite sauvage, Tombeline (120) | Hautes-terres d'Arathi (bords de montagne) ; nord de Strangleronce ; Mille-Pointes | idem + Paluns |
| 125 | Apprendre Expert | | |
| 125-150 | Sang-royal | Strangleronce ; plus calme : Orneval, Serres-Rocheuses, Hautebrande (RXP 115-150) | Strangleronce ; Paluns ; Orneval |
| 150-160 | Sang-royal (jaune) + Vietérule | Strangleronce (Vietérule près de l'eau) | idem |
| 160-185 | Pâlerette, Dorépine (170) | **Marais des Chagrins** (RXP 150-225, deux factions) ; cap de Strangleronce | idem |
| 185-200 | Moustache de Khadgar | Hinterlands ; Marais des Chagrins ; Strangleronce | idem |
| 200 | Apprendre **Artisan** (maître normal) | | |
| 205-230 | Fleur de feu, Lotus pourpre (210) | **Gorge des Vents brûlants** (bassins de lave) ; Tanaris ; Terres foudroyées | idem |
| 230-250 | Soleillette | Hinterlands ; Gangrebois ; Féralas | idem |
| 250-270 | Gromsang | Gangrebois (grande boucle) ; Désolace (Mannoroc Coven) ; Terres foudroyées | idem |
| 270-285 | Feuillerêve | Azshara ; Cratère d'Un'Goro ; Maleterres | idem |
| 285-300 | Fleur de peste ; Calot de glace dès 290 | Maleterres ou Gangrebois ; Berceau-de-l'Hiver | idem |
| 300 | Hantefeuille, Sauge démoniaque, Lotus mortifère | **Mont Hyjal** | idem |

- Astuce Forever : tant qu'une herbe basse rapporte des points (vert 15 points plus tard que dans Classic), on peut rester plus longtemps dans une zone [D].

### 4.5 Équipement et bonus (herboristerie)

| Objet | Bonus | Source | Étiquette |
|---|---|---|---|
| **Thé de dorépine** (Goldthorn Tea) | **+15 Herboristerie** pendant 15 min ; donne aussi le +5 % d'XP de la nourriture [1S] | Cuisine. Recette du maître **Henry Stern** (Kraal de Tranchebauge) [1S]. Seuil orange 175 [L] ; le wiki indique « Cuisine (215) » [≠] | bonus [V2] |
| Apothecary Gloves | +2 | Horde, quêtes | [1S] |
| Herbalist's Gloves | +5 | Travail du cuir 110 | [1S] |
| Bog Pickers | +5 | Mirelow (Paluns) | [1S] |
| Enchant Gloves – Herbalism / Advanced Herbalism | +2 / +5 | Enchantement 145 / 225 | [1S] |
| Enchant Gloves – Lotus Claw | chance de Lotus mortifère à Hyjal | Enchantement 295 | [V2] |

- Rentabilité des herbes et des flacons : voir la fiche « or », sections 3 et 4. Hotfix du 11/12 : les flacons demandent moins d'herbes. **Ne pas stocker d'herbes en masse.**

---

## 5. Minage (Mining)

### 5.1 Changements Forever (minage)

- **Nouveau minerai** : **Heavy Thorium Ore** / Minerai de thorium lourd, dans les **Heavy Thorium Veins**, **uniquement au Mont Hyjal**, mêlées aux veines de thorium riche [V2].
  - Il faut **275** pour miner à Hyjal (seuls thorium riche et lourd y existent) et **300** pour le thorium lourd [V2].
  - Gemmes du filon : **Torbernite** et **Gangrecristal** (Fel Crystal) [1S wiki].
- **Nouvelles barres** [V2] :

| Barre EN / FR | Fonte | Usage |
|---|---|---|
| **Heavy Thorium Bar** / Barre de thorium lourd | Comp. 300 (300/300/308/315), 1 minerai = 1 barre, **à la Fonderie en fusion** (objet de camp) ou aux forges spéciales des donjons | Forge (sets Justice, Glory, armes Ironwood…), Ingénierie (Hyper Deluxe Sniper Rifle Mk XVII, munitions), **Transmutation : légionite** |
| **Azerothium Bar** / Barre d'azerothium | Comp. **275**, 2 Pechblende + 1 Charbon, à une forge ordinaire. Fait monter dès 275 | Forge, Ingénierie |
| **Legionite Bar** / Barre de légionite | **Alchimie** : transmutation 1 Barre de thorium lourd + 1 Gangrecristal, recharge 47 h | Forge (Glaive en légionite…), Ingénierie |

- **Matériaux Scarce du minage** [V2] :
  - **Pyrite** (rang 1, sur cuivre, étain, argent et fer) : 15 recettes (Alchimie, Enchantement, Ingénierie, Couture).
  - **Bauxite** (rang 2, sur mithril) : 2 recettes.
  - **Pitchblende** / Pechblende (rang 3, sur thorium, vrai-argent et sombrefer) : 2 recettes, dont la Barre d'azerothium.
  - FR de Pyrite et Bauxite : non trouvé.
- **Rock Garden** : fait apparaître un nœud commun près du camp (section 2).
- **Molten Foundry** : obligatoire pour fondre le thorium lourd.
- Le **20/11**, Toron Rockhoof (Summit of Eternity, Hyjal) a réparé sa forge et son enclume : utilisables pour la forge et la fonte [V2 hotfix]. Rien ne dit si elle remplace la Fonderie pour le thorium lourd.
- **Comportement des nœuds** [1S Warcraft Tavern] :
  - Réapparition plus rapide s'il y a plus de joueurs.
  - Points de spawn mélangés (fer ↔ or, mithril avec fer et or).
  - Une veine se mine plusieurs fois jusqu'à épuisement, mais un seul point de compétence (au premier coup).
  - Un seul joueur par nœud [V2].
- **Spectral Iron Ore** (Shen'dralas, zone 55-60) : pistable depuis le 17/11, apparition augmentée [V2 hotfix]. Lié à une quête [D].
- Seuils des minerais **inchangés par rapport à Classic** [D, comparaison] :

| Minerai EN / FR | O / J / V / G | Gemmes (wiki) |
|---|---|---|
| Copper / Minerai de cuivre | 1 / 25 / 50 / 100 | Malachite, Œil de tigre, Ombregemme |
| Tin / Minerai d'étain | 65 / 90 / 115 / 165 | Agate mousse, Ombregemme, Jade, Pierre de lune inférieure |
| Incendicite | 65 | |
| Silver / Minerai d'argent | 75 / 100 / 125 / 175 | |
| Lesser Bloodstone | 75 | |
| Iron / Minerai de fer | 125 / 150 / 175 / 225 | Jade, Pierre de lune inférieure, Citrine, Aigue-marine |
| Gold / Minerai d'or | 155 (orange jusqu'à 180) [L] | |
| Mithril / Minerai de mithril | 175 / 200 / 225 / 275 | Citrine, Aigue-marine, Rubis étoilé, Vitriol noir |
| Truesilver / Minerai de vrai-argent | 230 / 255 / 280 / 330 | |
| Dark Iron / Minerai de sombrefer | 230 / 255 / 280 / 330 | Steppes ardentes, Gorge des Vents brûlants. Fonte à la Forge noire (8 minerais) |
| Small Thorium | 245 / 270 / 295 / 345 | Rubis étoilé, Saphir bleu, Grande opale, Diamant d'Azeroth |
| Rich Thorium | 275 / 300 / 325 / 375 (dès 270 avec +5) | + Cristal des arcanes, Énorme émeraude |
| Heavy Thorium | 300 | Torbernite, Gangrecristal |

### 5.2 Maîtres (minage)

[L]. Compagnon 50, Expert 125, Artisan **200**, chez les mêmes maîtres.

- Horde : **Makaru** (Orgrimmar, 73.0, 26.4) ; **Brek Stonehoof** (Les Pitons-du-Tonnerre, 34.6, 57.6) ; **Brom Killian** (Fossoyeuse, 56.0, 37.0) ; **Krunn** (Durotar, Tranchecolline, 51.8, 40.8).
- Alliance : **Gelman Stonehand** (Hurlevent, 59.1, 37.7) ; **Geofram Bouldertoe** (Forgefer, 50.4, 26.0) ; **Yarr Hammerstone** (Dun Morogh, 50.0, 50.2) ; **Kurdram Stonehammer** (Sombrivage, 38.2, 41.0).
- Apprentis de départ : Norzsh (Vallée des Épreuves, 40.6, 68) ; Vartha Rockmane (Mulgore, 43.9, 78.4) ; Walter Mason (Deathknell, 32.2, 65.8) ; Kelsey Fargo (Comté-du-Nord, 47.2, 32.6) ; Sally Swiftwrench (Dun Morogh, 28.8, 67.8) ; Fanorran Stilloak (Sombrevallon, 58.2, 41.6).
- **Pioche de mineur** obligatoire (marchands de fournitures) [V2].

### 5.3 Montée 1-300 recommandée (Horde et Alliance)

Sources : [L], Warcraft Tavern, method.gg, RXP [Classic]. La fonte rapporte des points jusqu'à ~185 environ (cuivre jusqu'à 70, étain 75, bronze vert dès 90 et gris à 115, argent 125, fer 140, or ~185). Au-delà, la fonte ne fait plus monter [L].

| Comp. | Minerai | Horde | Alliance |
|---|---|---|---|
| 1-65 | Cuivre (+ fonte) | Durotar (RXP) ; Mulgore ; Tirisfal ; **Île de Zephras** (meilleure zone de cuivre selon method.gg, accessible sans acheter la race Skyborne) | Elwynn (RXP) ; Dun Morogh ; Elfes de la nuit à Sombrivage ; Zephras |
| 65-125 | Étain (orange jusqu'à 90) + argent dès 75 + bronze | Tarides (autour de la Croisée et des crêtes) ; Mille-Pointes (depuis le grand ascenseur) | Carmines (RXP) ; Loch Modan ; Marche de l'Ouest ; grottes à incendicite (Paluns) et à pierre de sang (Arathi) |
| 125 | Apprendre Expert | | |
| 125-175 | Fer, or dès 155 | Hautes-terres d'Arathi (RXP, deux factions) ; Mille-Pointes (Shimmering Flats) ; Désolace ; Terres ingrates ; **Rives Claires** (beaucoup de fer [L], route de fer citée par method.gg) | idem |
| 175-225 | Mithril | **Hinterlands** (le plus de dépôts, en grande partie hors zones d'élites [method.gg] ; RXP deux factions) ; Terres ingrates (est et sud) ; Gorge des Vents brûlants (bord) ; Azshara ; Tanaris | idem |
| 200 | Apprendre Artisan | | |
| 225-245 | Mithril + vrai-argent (230) ; sombrefer (230) | Tanaris (RXP) ; Gorge des Vents brûlants / Steppes ardentes (sombrefer) | idem |
| 245-275 | Petit thorium | Cratère d'Un'Goro (anneau extérieur et montagne centrale, RXP) ; Steppes ardentes ; Maleterres de l'Est (bords de zone) ; Berceau-de-l'Hiver ; Silithus ; Haches-Tripes Est | idem |
| 275-300 | Thorium riche | Un'Goro (RXP) ; **Steppes ardentes** (mithril, sombrefer, petit et riche thorium dans une seule boucle) ; **Mont Hyjal** (dès 275, « la zone de thorium la plus forte » selon method.gg) | idem |
| 300 | **Thorium lourd** | **Mont Hyjal** : Mourning's Rest (les Fleshflayer Raveners infligent une maladie ralentissante), Cradle of Tranquillity (calme, peu de veines), Dae'Gun (sud calme ; centre dense avec Doomguards et le rare Legion Hulk) | idem |

- Hearthglen (Maleterres de l'Ouest) : environ 2 nœuds de minerai par couche toutes les ~5 min [1S, guide d'or].
- Les donjons Maraudon et Uldaman se font en solo pour le mithril à haut niveau [1S].

### 5.4 Équipement (minage)

| Objet | Bonus | Source |
|---|---|---|
| Miner's Cape | +2 Minage | Miner Johnson, Mortemines |
| Goblin Mining Helmet | +5 | Ingénierie 205 |
| Enchant Gloves – Mining / Advanced Mining | +2 / +5 | Enchantement 145 / 215 |
| **Rockslicer** | 30 utilisations, mine cuivre, étain, argent et fer **sans le métier** | Rhahk'Zor, Mortemines [1S] |
| Smelting Pants | vitesse de fonte (non détaillé) | Gilnid, Mortemines [1S] |

- Rentabilité du thorium, de l'Arcanite et de la Légionite : fiche « or », sections 3 et 4. Le thorium brut se vend très peu ; sa valeur passe par les transmutations.

---

## 6. Dépeçage (Skinning)

### 6.1 Changements Forever (dépeçage)

- **Matériaux Scarce : les cuirs Pristine** (immaculés), qualité Peu commune, en bonus sur les dépouilles, de plus en plus rares avec le rang [V2] :

| EN / FR | Rang | Recettes | Notes |
|---|---|---|---|
| **Pristine Leather** / Cuir immaculé (249427) | 1 | **126** (Forge, Travail du cuir, Couture) | Ex. : Bottes/Gants/Écharpe immaculés, Brawler's Leather Hood (+8 Agi, +10 End), Bottomless Reagent Bag |
| **Pristine Hide** / Peau immaculée (249428) | 2 | **46** (Ingénierie, Travail du cuir, Couture) | |
| **Pristine Scale** / Écaille immaculée (249429) | 3 | **16** (Ingénierie, Travail du cuir, Couture) | |

  - Tranches de niveau des monstres par rang : **non publiées**. Vu en bêta : Pristine Leather sur les sangliers de la Marche de l'Ouest, les worgens des Pins-Argentés, les Tarides et le Loch Modan [1S]. Ne pas confondre avec la « Peau de la Bête en parfait état » de Classic.
  - Bountiful Harvest augmente le taux de 20 %/rang.
- **Gangrepeau** (Fel Hide, 248824) et **Gangrecuir** (Fel Leather, 248825) : cuirs neufs de Forever obtenus en dépeçant des bêtes. Créatures exactes inconnues ; probablement des bêtes corrompues 50-60 [D]. La Gangrepeau sert à 8 recettes de Travail du cuir (Elderwild Pants, Eternity Pauldrons, kits d'armure Rugged…) [1S wiki].
- **Hotfixes** :
  - 9/11 : Vitrix, Snowtalon et Cinder (Shaper's Terrace) donnent des matériaux de dépeçage de plus haut niveau.
  - 17/11 : quelques créatures normalement non dépeçables ne le sont plus.
  - 6/11 : la quête « Rough Wolf Pelts » s'annule si on désapprend le Dépeçage.
- Le couteau à dépecer reste nécessaire, mais **dans les sacs** suffit [1S].
- Règle Classic conservée (niveau max du monstre dépeçable) : jusqu'à 100, comp. ÷ 10 + 10 ; au-delà, comp. ÷ 5. Exemple : comp. 300 = monstre de niveau 60 [L].

### 6.2 Maîtres (dépeçage)

[L]. Compagnon 50, Expert 125, Artisan 200.

- Horde : **Thuwd** (Orgrimmar, Vallée de l'Honneur, 63.2, 45.2) ; **Dranh** (Camp Taurajo, Tarides, 45.1, 59.1, juste sur la route) ; **Kulleg Stonehorn** (Féralas, Camp Mojache, 74.5, 43.0).
- Alliance : **Balthus Stoneflayer** (Forgefer, près de la Grande Forge, 39.8, 33.0) ; un maître à Comté-de-l'Or (nom absent des données).

### 6.3 Montée 1-300 recommandée (Horde et Alliance)

Sources : [L], Warcraft Tavern, RXP [Classic].

| Comp. | Niveau des bêtes | Horde | Alliance |
|---|---|---|---|
| 1-25 | ~5 | chiens autour de Brill ; sangliers et scorpides près de Sen'jin ; loups et trotteurs près du village Sabot-de-Sang ; Île de Zephras | sangliers de Comté-de-l'Or ; yétis au sud de Kharanos ; sabres de nuit à Dolanaar ; Zephras |
| 25-75 | ~10 | worgens des Pins-Argentés ; bêtes du nord de Durotar (RXP 1-75) ; loups de Mulgore | ours du camp de bûcherons d'Eastvale ; loups de Dun Morogh ; chats et ours de Sombrivage ; Elwynn (RXP 1-75) |
| 75-125 | 13-20 | trotteurs et raptors autour de la Croisée, Tarides (RXP 75-165) | sangliers de la Marche de l'Ouest ; ours et crocilisques autour de Thelsamar (RXP Loch Modan 75-125) |
| 100-150 | 20-28 | sangliers et faucons-tonnerre près de Taurajo ; ours et lions des montagnes de Hautebrande | dragonnets et sangliers des Carmines ; crocilisques et raptors des Paluns (Bluegill Marsh, chantier de Whelgar) ; Paluns (RXP 140-155) |
| 150-180 | 28-34 | yétis et lions d'Alterac et de Hautebrande ; Mille-Pointes (RXP 165-205) ; raptors d'Arathi | Arathi (RXP 155-205) ; Shimmering Flats (tortues, basilics) |
| 180-220 | 34-38 | raptors, panthères et tigres autour du camp de Nesingwary (Strangleronce) ; Marécage d'Âprefange ; Désolace (kodos, scorpides, hyènes) ; **Rives Claires (Ridgelands)** | idem |
| 220-250 | 38-45 | raptors et gorilles autour de l'arène de Gurubashi ; Marais des Chagrins ; Terres ingrates ; loups de Féralas (RXP Féralas 205-280) | idem |
| 250-275 | 45-50 | loups et griffons des Hinterlands ; cerfs et hippogriffes d'Azshara ; singes, yétis et hippogriffes de Féralas | idem |
| 275-300 | 50+ | gorilles et jaguars de l'île de Jaguero (sud-est de Baie-du-Butin) ; Berceau-de-l'Hiver (sabres-de-givre, yétis) ; Un'Goro (RXP 280-300) ; Maleterres ; Steppes ardentes | idem |

### 6.4 Équipement (dépeçage)

| Objet | Bonus | Étiquette |
|---|---|---|
| Enchant Gloves – Skinning | +5 | [1S] |
| Enchant Gloves – Advanced Skinning | +10 (n'existe pas dans Classic) | [1S] |
| Keen Skinning Knife | +3, sert de couteau | [1S] |
| Cartilage Shapers | +4 | [1S] |

- Spots et rendement (chauves-souris pestiférées, scorpides de Silithus, sabres-de-givre, cerfs de Hyjal, draconiens noirs) : voir la fiche « or », sections 4 et 5. Le cuir de diablosaure s'est effondré.

---

## 7. Pêche (Fishing)

### 7.1 Changements Forever (pêche)

- **Poissons gonflés (Bloated, verts)** grâce au **Fishing Rack** : buff de 1 h, ouvrables (gemmes, objets). **Poissons rares (bleus)** grâce à la **Fishing Hut** [V2].
  - Hotfixes : 10/11 (le Rack ne donnait pas toujours les leurres) ; **16/11** (le Rack donne des leurres **à tout le monde** ; chance de poisson gonflé augmentée, butin revu).
- **Couteau de chef** (Chef's Knife, 273636) : niveau 35 et Pêche 275, chez un fournisseur de pêche. Prépare les **Filets de poisson de saison** (Seasonal Fish Steaks) à partir de Perche d'été crue ou de Calmar d'hiver cru. C'est un composant de la Hutte [V2 : ForeverFishing + Warcraft Tavern].
- **Fantaileron** (Whimsyfin, nouveau) : bancs à l'**est du lac Everstill (Carmines)**. Recette **Savory Whimsyfin Delight** en Cuisine 85 : 1 poisson + 1 Épices douces = 2 portions. Recette lâchée par les monstres des Carmines (dont Great Goretusk). Transformation amusante, comme le Délice déviant : orc pirate ou ninja selon ForeverFishing, murloc ou ogre selon Warcraft Tavern [≠].
- **Nouveaux maîtres neutres** [L ForeverFishing] :
  - **Baelann Swiftcurrent** (Valanaar, Île de Zephras, 63.2, 75.8 ; vend une canne).
  - **Fenn Fairweather** (Shen'dar Village, Zephras, 45.0, 48.4).
  - **Krix** (Port de Poudremèche, Rives Claires, 79.2, 54.8).
  - **Myizz Luckycatch** (Baie-du-Butin, 27.6, 77.0).
- **Nouveaux objets** [L ForeverFishing] :
  - **Ravaged Fishing Pole** (+15 ; niveau 20, Pêche 50) : rare **Lord Angler**, Marécage d'Âprefange.
  - **Camper's Lure** (+60, 5 min) : Rack ou Hutte.
  - **Wide-Brimmed Fishing Hat** (leurre +25 pendant 10 min, recharge 10 min) : source non vérifiée.
  - **Shiny Silver Coin** (+30 pendant 30 min) : quête Alliance **« Bottles and Baubles »** de Lee Brown (Elwynn). Rapporter 6 Shiny Junk des camps murlocs de la rive sud du lac de Cristal.
  - « "Secret" Bait » (+25, 10 min) : source inconnue.
- **Concours de pêche de Strangleronce** (section 7.5) : plusieurs gagnants.
- **Pas de quête journalière de pêche** trouvée dans Forever [D] (le guide RXP « Fishing Daily Quests » concerne Northrend).

### 7.2 Paliers et maîtres (pêche)

Sources : [L] ForeverGuides + ForeverFishing, Warcraft Tavern [V2].

| Rang | Plafond | Condition | Où |
|---|---|---|---|
| Apprenti | 75 | — | tout maître de pêche |
| Compagnon | 150 | comp. 50, niveau 10 | tout maître de pêche |
| Expert | 225 | comp. 125, niveau 20 | **livre « Expert Fishing – The Bass and You »**, vendu par **le vieux Heming** (Old Man Heming), Happy Bobber, bas de Baie-du-Butin (27.4, 77.0), ou à l'HV |
| Artisan | 300 | comp. 225, niveau 35 | **quête « Nat Pagle, Angler Extreme »** (FR : « Nat Pagle, pêcheur de l'extrême »). **Nat Pagle** est sur l'îlot au sud-ouest de Theramore, Marécage d'Âprefange (58.6, 60.0) |

- Poissons de la quête Nat Pagle [V2 : ForeverFishing + ForeverGuides] :
  - **Ahi de Feralas** (Feralas Ahi) : rivière Verdantis, Féralas (62, 51).
  - **Mahi Mahi de Brumejonc** (Misty Reed Mahi Mahi) : côte sud-est du Marais des Chagrins (90, 72).
  - **Frappeur Sar'theris** (Sar'theris Striker) : côte ouest de Désolace (25, 77).
  - **Sailfin bleu de la Côte sauvage** (Savage Coast Blue Sailfin) : côte ouest de Strangleronce (33, 32).
  - Prévoir des **Verroteries** (Bright Baubles) [1S].
- Maîtres Horde : **Lumak** (Orgrimmar, 69.8, 29.6) ; **Kah Mistrunner** (Les Pitons-du-Tonnerre, 56.0, 46.8) ; **Armand Cromwell** (Fossoyeuse, 80.8, 31.2) ; Clyde Kellen (lac de Brightwater, Tirisfal, 67.2, 51.0) ; Uthan Stillwater (Sabot-de-Sang, 44.6, 60.6) ; Lau'Tiki (Sen'jin, 53.2, 81.6) ; **Katoom the Angler** (Revantusk, Hinterlands, 80.2, 81.4) ; Kil'Hiwana (Orneval, sud de Brassenoire, 10.8, 33.6) ; Lui'Mala (Shadowprey, Désolace, 22.6, 72.6).
- Maîtres Alliance : Lee Brown (lac de Cristal, Elwynn, 47.6, 62.2) ; Arnold Leland (canaux de Hurlevent, 55.0, 69.6) ; Grimnur Stonebrand (Forgefer, 48.4, 6.4) ; Astaia (Darnassus, 47.6, 56.6) ; Androl Oakhand (Rut'theran, 55.8, 93.6) ; Paxton Ganter (Dun Morogh, 35.6, 40.4) ; Warg Deepwater (Loch Modan, 40.6, 39.6) ; Matthew Hooper (Comté-du-Lac, 26.8, 50.4) ; Harold Riggs (Menethil, 8.2, 58.6) ; Donald Rabonne (Austrivage, 50.6, 61.0) ; Brannock (Feathermoon, 32.2, 41.6).

### 7.3 Montée 1-300 recommandée (pêche)

Chaque prise compte, quelle que soit la difficulté de l'eau. Le bonus de compétence évite que le poisson s'échappe mais ne saute pas de rang.

| Comp. | Horde | Alliance | Poissons utiles en Cuisine |
|---|---|---|---|
| 1-75 | eaux de départ : Durotar (côte : Maquereau ; intérieur : Petit poisson brillant), Mulgore, Tirisfal ; Zephras | Elwynn, Dun Morogh, Teldrassil ; Zephras | Petit poisson brillant cru, Maquereau Peau-glissante cru |
| 75-150 | **Orgrimmar** ou **Les Pitons-du-Tonnerre** (éviter Fossoyeuse, trop de déchets) ; Tarides et Pins-Argentés (débris flottants) | **Hurlevent** ou **Darnassus** (une partie de l'eau de Forgefer ne se pêche pas) ; Sombrivage, Loch Modan, Marche de l'Ouest | Vivaneau à longue mâchoire |
| 150-225 | Marécage d'Âprefange (lacs intérieurs, pratique pour la quête Nat Pagle) ou Strangleronce. Si trop de fuites : Orneval, Serres-Rocheuses, Arathi, Désolace, **Rives Claires** | Âprefange, Strangleronce ; Paluns, Arathi | Poisson-chat moustachu, Truite à tête de mithril (Âprefange) |
| 225-300 | Féralas (eau douce, **pas le lac Jademir**), Hinterlands, Tanaris, Un'Goro, Gangrebois, Maleterres de l'Ouest. Avec un leurre : les eaux hautes demandent ~300 de compétence effective | idem | Saumon écaille-du-soleil (jour), Vivaneau nageoire-de-nuit (nuit), Ouïe-rouge |

- Bancs : débris flottants (1-75 : Sombrivage, Loch Modan, Tarides, Marche de l'Ouest, Pins-Argentés) ; épaves (75-300 selon la zone) avec étoffes en rouleau, cuir, coffres [1S Warcraft Tavern].

### 7.4 Équipement, leurres, nourriture (pêche)

| Type | Objet | Bonus | Source |
|---|---|---|---|
| Canne | Blump Family Fishing Pole | +3 | Alliance, quête « The Family and the Fishing Pole » (Gubber Blump, Auberdine, niveau 10 : 6 Mérous de Sombrivage) |
| Canne | Strong Fishing Pole | +5 | fournisseurs de pêche (stock limité) |
| Canne | Ravaged Fishing Pole | +15 | Lord Angler (Âprefange) — **nouveau** |
| Canne | Big Iron Fishing Pole | +20 | casiers à crustacés sous l'eau au large de Shadowprey (Désolace) |
| Canne | **Nat Pagle's Extreme Angler FC-5000** | +25 | **Horde**, quête « Snapjaws, Mon! » de Katoom the Angler (Revantusk, Hinterlands), niveau 44 : 15 Saltwater Snapjaws au nord du village |
| Canne | **Canne à pêche en arcanite** | +35 | gagnant du concours de Strangleronce |
| Leurre | Verroterie brillante (Shiny Bauble) / Asticots (Nightcrawlers) / Verroterie (Bright Baubles) / Attracteur aquadynamique | +25 / +50 / +75 / +100 | fournisseurs ; l'Attracteur vient de l'Ingénierie 150 |
| Leurre | Aquadynamic Fish Lens | +50 | Alliance, quêtes « Gaffer Jacks » et « Electropellers » (Wizbang Cranktoggle, Auberdine) : 20 lentilles |
| Leurre | Flesh Eating Worm | +75 | Rotted Ones (Bois de la Pénombre) |
| Équipement | Lucky Fishing Hat ; Nat Pagle's Extreme Anglin' Boots ; High Test Eternium Fishing Line (enchantement permanent de canne, Pêche 150) | +5 chacun | poissons rares du concours (voir 7.5) |
| Enchantement | Enchant Gloves – Fishing | +2 | Enchantement 145 |
| Nourriture | Loch Frenzy Delight / Fillet of Frenzy / **Bristle Whisker Catfish** (retravaillé pour la pêche) / Rockscale Cod / Filet of Redgill / **Spinefin Halibut** (niveau 45, Cuisine 210, ou acheté aux marchands de poisson) | +3 / +5 / +8 / +12 / +18 / +18, 15 min (manger 10 s) | Cuisine |

### 7.5 Concours de pêche de Strangleronce (Stranglethorn Fishing Extravaganza)

[V2 sauf mention]

- **Chaque dimanche, de 14 h à 16 h, heure du serveur.** Pas d'inscription.
  - L'addon ForeverGuides note que l'horaire n'a « pas été vérifié pour Forever » [L]. Warcraft Tavern et ForeverFishing donnent cet horaire.
- Pêcher dans les **bancs de Courbines** (School of Tastyfish) le long de la côte de Strangleronce, hors de Baie-du-Butin. Le bouchon doit tomber dans le banc.
- Rapporter **40 Courbines** (Speckled Tastyfish) à **Riggle Bassbait**, sur le quai central de Baie-du-Butin.
- **Plusieurs gagnants par ensemble de règles (ruleset)**, augmentés « fortement » le 13/11. Le chiffre de **250** gagnants par ensemble de règles vient de ForeverFishing [1S].
- Récompenses :
  - **Canne à pêche en arcanite** (+35).
  - **Extravagant Extravaganza Coin**, à échanger chez **Jang** (Baie-du-Butin) contre Hook of the Master Angler (forme de poisson), **Surfer Shoes** (marche sur l'eau), Master Angler's Fishing Hat, Empty Fish Bucket ou Bitter Baitling.
- Poissons rares, à rendre à **Fishbot 5000** à côté de Riggle :
  - Keefer's Angelfish → Lucky Fishing Hat.
  - Brownell's Blue Striped Racer → Nat Pagle's Extreme Anglin' Boots.
  - Dezian Queenfish → High Test Eternium Fishing Line.
- **Hotfix du 3/12** : les bancs continuent d'apparaître jusqu'à la fin de l'événement, même après l'annonce des gagnants. On peut donc continuer à chercher les poissons rares. L'apprenti de Riggle rachète les Courbines par 5.
- Préparation : Pêche 150 minimum (225 + leurre conseillés), sacs vides, pierre de foyer à Baie-du-Butin.

### 7.6 Poissons selon l'heure et la saison (pêche)

- Vivaneau nageoire-de-nuit : surtout la nuit.
- Saumon écaille-du-soleil : le jour.
- Anguille de pierre-écaille (Stonescale Eel) : aube, crépuscule, nuit.
- Calmar d'hiver (Winter Squid) et Perche d'été (Summer Bass) : saisonniers, avec un chevauchement au printemps et en automne [1S ForeverFishing].
- Rentabilité de la pêche (coffres, perles, Essence d'eau avec la Hutte dans les bassins d'Azshara, Rives Claires et Mithril Bound Trunk) : fiche « or », section 4.

---

## 8. Cuisine (Cooking)

### 8.1 Changements Forever (cuisine)

- **Buff d'XP** : **toute nourriture cuisinée « Well Fed » donne +5 % d'XP sur les monstres tués** pendant sa durée [V2 : Warcraft Tavern, mein-mmo, wiki].
  - **Pas sur l'XP de quête.** Rien au **niveau 60** [1S].
  - Gain estimé : ~3 niveaux sur 1-60 en ne tuant que des monstres, 1 à 1,5 niveau en jeu normal avec beaucoup de quêtes [1S mein-mmo].
  - Un seul Well Fed à la fois. Durée de 15 à 30 min selon le plat [1S wiki], +33 % avec Gourmand.
  - Se cumule avec le sac de couchage et les buffs de camp [1S].
  - Exceptions : les plats « à l'ancienne » comme Dirge's Kickin' Chimaerok Chops n'ont pas le bonus d'XP [1S, site vendeur].
- **Recettes rééquilibrées** [V2] :
  - La plupart des plats ne donnent plus qu'une seule caractéristique principale.
  - Vivaneau à longue mâchoire et Sagerelle fumée (Smoked Sagefish) → puissance d'attaque ou de sorts.
  - Poisson-chat moustachu → bonus de Pêche.
  - Soupe nageoire-de-nuit (Nightfin Soup) : +22 aux sorts au lieu de la régénération de mana.
  - Calmar grillé (Grilled Squid) : +1 % crit au lieu de l'Agilité [1S].
- **Hotfixes cuisine** :
  - 10/11 : Journeyman Campfire posable à Cuisine 90.
  - **23/11** : Boiled Clams, Clam Chowder, Goblin Deviled Clams, Giant Clam Scorcho, Undermine Clam Chowder et Clam Linguine donnent les bons bonus Well Fed et passent dans la catégorie « Stamina Food ». Soupe d'ailerons de murloc (Murloc Fin Soup) montée au palier supérieur.
  - **1/12** : Pincer Bites et Skywall Souffle demandent des Épices douces au lieu de Simple Flour ; Skywall Souffle ne demande plus qu'1 Petit œuf. Le Plated Armorfish n'est plus multiplié par la forme d'ours. **Soins de la nourriture +25 %, mana des boissons +25 %.**
  - 8/12 : soins de plusieurs nourritures et boissons de marchand +25 % (Whipper Root Tuber, biscuits de manne, Tea with Sugar…).
- **Cookie's Stirring Rod** (Cookie, Mortemines) : cuisson 25 % plus rapide [1S].

### 8.2 Paliers et maîtres (cuisine)

[V2 : [L] + Warcraft Tavern]

| Rang | Plafond | Condition | Où |
|---|---|---|---|
| Apprenti | 75 | niveau 5 | tout maître |
| Compagnon | 150 | comp. 50, niveau 10 | tout maître |
| Expert | 225 | comp. 125, niveau 20 | **Expert Cookbook** (16072) : **Wulan**, village Shadowprey, Désolace (26.2, 69.8) pour la **Horde** ; **Shandrina**, lac Falathim, Orneval (49.6, 67.0) pour l'**Alliance** ; ou HV |
| Artisan | 300 | comp. 225, niveau 35 | quête **« Clamlette Surprise »** (FR : « Surprise de palourdes ») de **Dirge Quikcleave**, auberge de Gadgetzan, Tanaris (52.6, 28.1). À rapporter : **12 Œufs géants, 10 Chairs de palourde relevée (Zesty Clam Meat), 20 Fromages d'Alterac (Alterac Swiss)**. Le fromage s'achète chez Innkeeper Pala (Les Pitons-du-Tonnerre) côté Horde, Ben Trias (Hurlevent) côté Alliance. Tout réunir **avant** de prendre la quête |

- Maîtres Horde : **Zamja** (Orgrimmar) ; **Aska Mistrunner** (Les Pitons-du-Tonnerre) ; **Eunice Burch** (Fossoyeuse) ; Cook Torka (Tranchecolline) ; Pyall Silentstride (Sabot-de-Sang) ; William Pickman (Brill).
- Maîtres Alliance : **Stephen Ryback** (Hurlevent) ; **Daryl Riknussun** (Forgefer) ; **Alegorn** (Darnassus) ; Tomas (Comté-de-l'Or) ; Gremlock Pilsnor (Kharanos) ; Zarrin (Dolanaar).

### 8.3 Montée 1-300 recommandée (cuisine)

Deux routes vérifiées. Le poisson coûte souvent moins cher que la viande à l'HV.

**Route A (Warcraft Tavern)**

| Comp. | Recette × quantité | Recette chez (Horde / Alliance) |
|---|---|---|
| 1-50 | Slitherskin Mackerel ×55 | Zansoa (Durotar), Martine Tramblay (Tirisfal) / Tansy Puddlefizz (Forgefer), Nessa Shadowsong (Teldrassil), Kriggon Talsone (Marche de l'Ouest) |
| 50-100 | Longjaw Mud Snapper ×60 | Naal Mistrunner (Les Pitons-du-Tonnerre), Lizbeth Cromwell (Fossoyeuse), Harn Longcast (Mulgore), Killian Sanatha (Pins-Argentés) / Tansy Puddlefizz, Tharynn Bouden (Comté-de-l'Or), Khara Deepwater (Loch Modan), Nyoma (Teldrassil) |
| 100-150 | Bristle Whisker Catfish ×60 | Naal ou Sewa Mistrunner, Ronald Burch (Fossoyeuse), Derak Nightfall (Moulin-de-Tarren), Kilxx (Cabestan), **Gritta Chumwater (Rives Claires)** / Catherine Leland (Hurlevent), Lindea Rabonne (Austrivage), Kilxx, Gritta Chumwater |
| 150-175 | Goblin Deviled Clams ×30 (Chair de palourde acidulée + Épices fortes) | tout maître (palourdes des Paluns) |
| 175-225 | Mithril Head Trout ×60 | Shankys (Orgrimmar), Lizbeth Cromwell, Wik'Tar (Orneval), Wulan (Désolace), Kelsey Yance (Baie-du-Butin) / Tansy Puddlefizz, Stuart Fleming (Paluns), Lindea Rabonne, Heldan Galesong (Sombrivage), Kelsey Yance |
| 225-300 | Filet of Redgill ×150 | Kelsey Yance, Baie-du-Butin (deux factions) |

**Route B (ForeverGuides [L])**

- 1-50 : Petit poisson brillant ×55.
- 50-100 : Vivaneau ×55.
- 100-150 : Poisson-chat ×55. Crab Cakes jusqu'à 130 ou omelette ensuite.
- 150-175 : **Curiously Tasty Omelet** ×25 (Œuf de raptor + Épices fortes). Recette chez Keena (Trépas-d'Orgrim, Arathi) / Kendor Kabonka (Hurlevent).
- 175-225 : Mithril Head Trout ×51.
- 225-275 : **Spotted Yellowtail** ×65. Recette chez **Gikkix**, Port de Steamwheedle, Tanaris (66.6, 22.1).
- 275-300 : **Poached Sunscale Salmon** ×35 (même marchand).

**Autres options** :

- 1-50 : Charred Wolf Meat, Herb Baked Egg, Roasted Boar Meat ; Scorpid Surprise (Horde).
- 50-150 : Boiled Clams, Coyote Steak, Crab Cake, Dry Pork Ribs, Smoked Sagefish, **Savory Whimsyfin Delight** (85).
- 150-225 : Lean Wolf Steak, Hot Lion Chops, Rockscale Cod, Barbecued Buzzard Wing, Roast Raptor, Soothing Turtle Bisque, Spider Sausage.
- 225-300 : **Plated Armorfish**, Tender Wolf Steak (chez Dirge), Grilled Squid, Nightfin Soup, Baked Salmon, Lobster Stew, Smoked Desert Dumplings, et les plats neufs de 275 (8.4).

### 8.4 Recettes neuves de Forever utiles (cuisine)

Comp. = seuil orange. Composants : [L]. Effets : rankedboost (⚠️ site vendeur) quand rien d'autre n'existe.

| Recette | Comp. | Composants | Effet connu | Source |
|---|---|---|---|---|
| **Thé de dorépine** (Goldthorn Tea, ancien mais modifié) | 175 [L] / 215 [wiki] [≠] | 1 Dorépine + 1 Eau de source | **+15 Herboristerie, 15 min** (+5 % XP) | maître (Henry Stern, Kraal de Tranchebauge) [1S] |
| Peace Tea | 25 | Eau de source + 2 Pacifique | thé de soins (puissance de soins) [1S] | butin |
| Royal Tea | 100 | Lait glacé + 2 Mage royal | idem | butin |
| Root Tea | 125 | Jus de melon + 2 Vietérule | idem | butin |
| Triage Tea | 180 | Nectar sucré + 2 Pâlerette | idem | ? |
| Sunny Tea | 200 | Jus de lune-baie + 2 Soleillette | idem | ? |
| **Sage's Tea** | 250 | Rosée de belle-de-jour + 2 Sauge-argent des montagnes | **+44 soins**, 15 min, niveau 45 [1S] | ? |
| Venomous / Slimy / Mrrggl Smrrthle / Calcified / Spicy / **Wicked Smoothie** | 25 / 100 / 125 / 180 / 200 / 250 | boisson + épices + partie de monstre | **Esprit**. Wicked Smoothie : **+20 Esprit** [1S] | **Merchant's Favor** (30 / 30 / 30 / 60 / 60 / 90) : PNJ de l'Azeroth Commerce Authority |
| Skywall Souffle | 25 | 1 Petit œuf + Épices douces (depuis le 1/12) | Endurance | quête |
| Tasty Raptor Bites | 25 | Œuf de raptor + 4 Épices douces | Intelligence | butin |
| Pincer Bites | 35 | Pince de rampant + Épices douces (depuis le 1/12) | divers | ? |
| Breakfast Omelette | 75 | Petit œuf + 4 Épices douces | Endurance | butin |
| Twice-Spiced Raptor Slice | 75 | Chair de raptor + 2 Épices douces | Intelligence | quête |
| Critter Cookie | 80 | 5 Simple Flour | pour les mascottes [D] | ? |
| **Savory Whimsyfin Delight** | 85 | Fantaileron + Épices douces | transformation | butin (Carmines) |
| Bear Brisket | 175 | 2 Viande de gros ours + 3 Épices fortes | Force | butin |
| Giant Scrambled Eggs | 175 | 2 Œuf géant + 4 Épices fortes | Endurance | ? |
| Raging Raptor Ribs | 180 | 2 Chair de raptor + 3 Épices fortes | Intelligence | ? |
| Plain Ol' Paletusk | 185 | 2 Viande de sanglier + Épices douces | Force | marchand |
| Briny Seafood Stew | 200 | 2 Œil de murloc + Chair de crabe tendre + Épices fortes | puissance des sorts | ? |
| **Spinefin Halibut** | 210 | Flétan épineux cru | **+18 Pêche** | maître |
| **Plated Armorfish** | 225 | Panzerfisch cru (Raw Plated Armorfish) + Épices apaisantes | **+150 armure** (niveau 35), plus multiplié en forme d'ours depuis le 1/12 [1S] | ? |
| Raptor Rouladen / Savory Stag Sliders | 225 | 2 viandes + 3-4 Épices fortes | Int. / Force | ? |
| **Steaming Stag Steak** | 275 | 3 Viande de cerf + 4 Épices apaisantes | **+20 Force** (niveau 45) [1S] | ? |
| **Swiftstrike Steak** | 275 | 3 Viande de tigre + 2 Épices apaisantes | **+20 Agilité** [1S] | ? |
| **Flank au Poivre** | 275 | 3 Viande de loup rouge + 3 Épices apaisantes | **+20 Agilité** [1S] | ? |
| **Soaring Pamplona** | 275 | 3 Aile de busard + 3 Épices apaisantes | **+20 Intelligence** [1S] | ? |
| **Savory Turtle Stew** | 275 | 3 Viande de tortue + 3 Épices apaisantes | **+20 Endurance** [1S] | ? |
| Bat Hachee / Prehistoric Pulled Raptor | 275 | 3 ailes de chauve-souris ou chairs de raptor + épices | Intelligence | ? |
| Bear Bruscitti | 275 | 3 Viande de gros ours + 3 Épices apaisantes | Force | ? |
| Clam Linguine | 275 | 3 Chair de palourde relevée + 4 Épices apaisantes | Endurance (depuis le 23/11) | ? |
| Sweetpaw Jam | 275 | 3 Hyjal Berries + 1 Épices apaisantes | divers | réputation **Barkskin Burrow, Amical** (Hyjal) [L] |
| Grand Lobster Banquet / Specklefin Feast | 280 | — | festins | ? |
| Darkclaw Bisque / Smoked Redgill | 300 | — | — | marchand |
| Cleansing Stew | — | Viande de cerf + Œuf géant | — | ? |
> ⚠ Hotfix du 17/12 : Soaring Pamplona, Bat Hachee, Savory Turtle Stew, Flank au Poivre, Bear Bruscitti, Swiftstrike Steak, Prehistoric Pulled Raptor et Clam Linguine (recettes) se vendent 5 argent et ne sont plus Liées quand ramassées (colonne « Source » à revoir).

> ⚠ Hotfix du 16/12 : les Hyjal Berries (Sweetpaw Jam) peuvent maintenant tomber des Hyjal Bears et des furbolgs Deadwood du coin.

- **Meilleure nourriture au 60** [1S, site vendeur] :
  - Force : Smoked Desert Dumplings ou Steaming Stag Steak (+20).
  - Agilité : Swiftstrike Steak ou Flank au Poivre (+20).
  - Puissance d'attaque : Mightfish Steak (+40).
  - Sorts : Lobster Stew ou Baked Salmon (+28).
  - Soins : Sage's Tea (+44).
  - Endurance : Dirge's Kickin' Chimaerok Chops (+25).
  - Critique : Grilled Squid ou Hot Smoked Bass (+1 %).
  - Tank : Plated Armorfish (+150 armure).
- Rentabilité de la nourriture : non étudiée ici (fiche « or »).

---

## 9. Secourisme (First Aid)

### 9.1 Changements Forever (secourisme)

- **Les potions de soins passent de l'Alchimie au Secourisme** [V2] :

| Potion EN / FR | Comp. (O/J/V/G) [L] | Composants | Recette |
|---|---|---|---|
| Minor Healing Potion / Potion de soins mineure | 1 / 55 / 75 / 95 | Fiole vide + Épices douces + Pacifique | maître |
| Lesser Healing Potion | 55 / 85 / 105 / 125 | Fiole vide + 2 Épices douces + Églantine | maître |
| Healing Potion | 110 / 135 / 155 / 175 | Fiole plombée + Épices fortes + Doulourante | maître |
| Greater Healing Potion | 155 / 175 / 195 / 215 | Fiole plombée + 3 Épices fortes + Vietérule | **Manuel** : butin des Syndicate Mercenary (Arathi) ou HV |
| Superior Healing Potion / Potion de soins supérieure | 215 / 230 / 250 / 270 | Fiole de cristal + Épices apaisantes + Soleillette | **Manuel** : butin des Gordunni Shaman (Féralas) ou HV |
| Major Healing Potion | 275 / 290 / 310 / 330 | Fiole de cristal + 3 Épices apaisantes + Sansam doré | **Manuel** : **Pexmit, Mont Hyjal**, ou HV |

- **Curatifs neufs** (FR client) [L ; noms V2]. Les curatifs anti-saignement et anti-maladie **ne s'utilisent pas en combat** [1S].
  - Simple Poultice / Cataplasme simple (90).
  - Woolen Tourniquet / Garrot en laine (120).
  - Clever Poultice / Cataplasme rusé (140).
  - Leather Tourniquet (200).
  - Superior Poultice / Cataplasme excellent (210).
  - **Potent Anti-Venom** (215).
  - Surgical Tourniquet (265).
  - Powerful Poultice / Cataplasme puissant (280).
  - Les anti-venins de Classic restent : Anti-Venom 80, Strong 130, Powerful 300.
- Les bandages s'appliquent aux autres joueurs et aux familiers.
- **+25 % de soins sur les bandages et les potions depuis le 1/12** [V2].
- Talent Legacy **Field Medicine** : « Récemment bandé » plus court.

### 9.2 Paliers et maîtres (secourisme)

[V2]

| Rang | Plafond | Condition | Où |
|---|---|---|---|
| Apprenti | 75 | — | tout maître |
| Compagnon | 150 | comp. 50, niveau 10 | maître de capitale |
| Expert | 225 | comp. 125 | **livre « Expert First Aid – Under Wraps »** : **Balai Lok'Wein**, Brackenwall, Marécage d'Âprefange (36.4, 30.4) pour la **Horde** ; **Deneb Walker**, Donjon de Stromgarde, Arathi (27.1, 58.8, zone contestée) pour l'**Alliance**. Ils vendent aussi les manuels Heavy Silk Bandage et Mageweave Bandage |
| Artisan | 300 | comp. 225, niveau 35 | **quête « Triage »** : **Doctor Gregory Victor**, Trépas-d'Orgrim, Arathi (73.4, 36.8) pour la **Horde** ; **Doctor Gustaf VanHowzen**, île de Theramore (67.6, 48.8) pour l'**Alliance**. Soigner 15 blessés avec le Triage Bandage avant que 6 meurent (priorité : Critically, puis Badly, puis Injured). Le même docteur enseigne ensuite Heavy Mageweave (240), Runecloth (260) et Heavy Runecloth (290) |

- Maîtres Horde : **Arnok** (Orgrimmar, 34.0, 84.4) ; **Mary Edras** (Fossoyeuse, 73.6, 55.6) ; **Pand Stonebinder** (Les Pitons-du-Tonnerre, 29.6, 21.4) ; Rawrk (Tranchecolline, 54, 42) ; Vira Younghoof (Sabot-de-Sang, 46.1, 63.9) ; Nurse Neela (Brill, 61.8, 52.8).
- Maîtres Alliance : **Shaina Fuller** (Hurlevent, 52.8, 45.0) ; **Nissa Firestone** (Forgefer, 54.8, 58.6) ; **Dannelor** (Darnassus, 51.6, 12.6) ; Michelle Belle, Thamner Pol, Byancie.
- Neutres, Île de Zephras : Melasa Fairmend (Valanaar, 63.1, 72.6) ; Naleeia Tattermend (Shen'dar, 43.1, 46.3).

### 9.3 Montée 1-300 recommandée (secourisme)

Route bandages (Warcraft Tavern) :

| Comp. | Recette × quantité |
|---|---|
| 1-40 | Linen Bandage ×50 |
| 40-80 | Heavy Linen Bandage ×60 (Compagnon à 50) |
| 80-115 | Wool Bandage ×50 |
| 115-150 | Heavy Wool Bandage ×50 |
| 150-180 | Silk Bandage ×45 (livre Expert) |
| 180-210 | Heavy Silk Bandage ×45 (manuel) |
| 210-240 | Mageweave Bandage ×50 (manuel ; quête Triage à 225) |
| 240-260 | Heavy Mageweave Bandage ×30 |
| 260-290 | Runecloth Bandage ×45 |
| 290-300 | Heavy Runecloth Bandage ×15 |

- Étoffes nécessaires : ~170 lin, 150 laine, 135 soie, 110 tisse-mage, 75 étoffe runique.

Route potions (moins d'étoffe, plus d'herbes : intéressante avec l'Herboristerie) :

| Comp. | Recette × quantité |
|---|---|
| 1-55 | Minor Healing Potion ×55 |
| 55-110 | Lesser Healing Potion ×60 |
| 110-155 | Healing Potion ×60 |
| 155-180 | Greater Healing Potion ×25-30 |
| 180-215 | Heavy Silk Bandage ×50 |
| 215-240 | Superior Healing Potion ×30 |
| 240-260 | Heavy Mageweave Bandage ×30 |
| 260-275 | Runecloth Bandage ×25 |
| 275-300 | Major Healing Potion ×30 (manuel de Pexmit) ou Runecloth puis Heavy Runecloth Bandage sans manuel |

- Herbes : ~55 Pacifique, 60 Églantine, 60 Doulourante, 30 Vietérule, 30 Soleillette, 30 Sansam doré.
- Fioles : 115 vides, 90 plombées, 60 de cristal.
- Épices : 175 douces, 150 fortes, 120 apaisantes.

---

## 10. Archéologie et nouveaux métiers

- **Pas d'Archéologie dans Forever** [D] : aucune source ne la mentionne. Les métiers de Forever sont ceux de Classic.
- Les seuls « nouveaux systèmes » proches sont :
  - le **Campement** (section 2) ;
  - les **Craftsman's Writs** et **Waylaid Crates** (artisanat et réputation ; voir la fiche « or ») ;
  - les talents Legacy (section 3).
- « Excavation Site: Wetlands » est un **donjon** de niveau 26-32 (5 joueurs, Paluns, 53.4, 65.3, par le chantier de Whelgar ; boss : Saltspine, Shadetooth, Relic Guardian). Il lâche les plans **Greenhouse** (Shadetooth) et **Rock Garden** (Relic Guardian) [V2].

---

## 11. Hotfixes des métiers de récolte et secondaires (jusqu'au 14/12/2026)

| Date | Hotfix |
|---|---|
| 5/11 | Épices douces revendues 1 pc (au lieu de 2). |
| 6/11 | « Rough Wolf Pelts » s'annule si on désapprend le Dépeçage. Tanning Rack (Travail du cuir) à 125. |
| 9/11 | Waylaid Crates et Writs retombent en donjon. Cultivation : recharge après l'incantation. Pouch of Violet Dust : +1 h de Camp Benefits. Shaper's Terrace : matériaux de dépeçage de plus haut niveau. |
| 10/11 | **Journeyman Campfire posable à Cuisine 90.** Le Rack de pêche donne mieux ses leurres. |
| 13/11 | **Concours de Strangleronce : beaucoup plus de gagnants par ensemble de règles.** Les tas de bois des Rives Claires ne se pillent plus hors quête. |
| 16/11 | **Rack de pêche : leurres pour tous, plus de poissons gonflés.** |
| 17/11 | Cultivation sur Mage royal corrigée. Fleurs de la quête « Her World » plus pistées hors quête. Quelques créatures non dépeçables corrigées. « Step One: Rock » pisté par Découverte de gisements. Spectral Iron Ore (Shen'dralas) pistable, apparition augmentée. Cozy Sleeping Bag (aura de repos, pas monté). |
| 19/11 | **Hybrideur de graines réactivé, risque d'échec, les graines Scarce ne s'hybrident plus.** Cultivation plus fiable, Lotus pourpre corrigé. |
| 20/11 | Forge et enclume de Toron Rockhoof (Summit of Eternity, Hyjal) utilisables (forge, fonte). |
| 23/11 | Plats aux palourdes : bons Well Fed, catégorie Endurance. Murloc Fin Soup au palier supérieur. |
| 1/12 | **Soins des bandages, nourritures et potions +25 %, mana des boissons +25 %.** Pincer Bites et Skywall Souffle modifiés. Plated Armorfish plus multiplié en forme d'ours. |
| 3/12 | Les bancs de Courbines restent jusqu'à la fin du concours. |
| 7/12 | Patron Cenarion Herb Bag visible chez Mishta. |
| 8/12 | Writs : quêtes uniques, plus de réputation et d'or. Soins de nourritures de marchand +25 %. |
| 11/12 | **Flacons et élixirs : moins d'herbes** (détail dans la fiche « or »). Élixirs de 30 min → 1 h. **Damaged Undermine Supply Crate** : plus d'herbes de raid, contient du **Lotus mortifère** et de la Rune noire ; plus de Calmar d'hiver, d'Anguille de pierre-écaille, de cuir de diablosaure ni d'Énorme émeraude. Note des développeurs : garder la récolte et l'Alchimie « significatives ». |
| 14/12 | Rien pour ces métiers. |

---

## 12. Pièges et conseils (métiers de récolte)

- **Tracking coupé à la mort** : relancer Pister les herbes ou Découverte de gisements. On ne peut pas pister les deux (macro ou addon pour alterner).
- **Un seul joueur par nœud** : ne pas « voler » un nœud déjà ciblé. En zone peuplée (Hyjal), la réapparition est plus rapide, mais la concurrence aussi.
- **Hyjal** : il faut 275 en Minage et 300 pour le thorium lourd. Les nouvelles herbes ne se cueillent qu'à 300. Monstres 55-60, élites et Doomguards au centre de Dae'Gun. Maladie ralentissante à Mourning's Rest.
- **Thorium lourd** : on ne peut pas le fondre sans **Fonderie en fusion** (plan sur l'ambassadeur Cinglefouet, PRN) ni sans une forge de donjon spéciale.
- **Lotus mortifère** : ne pas le payer plus de 50 po (prix fixe chez Mister Graphed). Il faut un Lotus mortifère pour fabriquer l'enchantement Lotus Claw.
- **Graines Scarce** : ne passent plus dans l'Hybrideur (19/11).
- **Ne pas stocker d'herbes de raid** : les développeurs ont réduit les coûts des flacons et annoncent d'autres ajustements.
- **XP de cuisine** : +5 % seulement sur les monstres. Inutile au 60, faible en jeu orienté quêtes. Utile surtout pour le grind ou l'AoE.
- **Achats de livres** : prendre le livre Expert (Pêche, Cuisine, Secourisme) **avant** d'atteindre le plafond de 150 pour ne pas perdre de points.
- **Quête Nat Pagle** : aller pêcher les 4 poissons dans la foulée. Prévoir des Verroteries, les eaux sont difficiles à 225.
- **Données locales ForeverGuides** : routes générées le 2/10/2026 (bêta). Elles ne citent pas Zephras, les Rives Claires ni Hyjal pour la récolte. Les zones neuves sont dans les positions de nœuds, pas dans les routes.

---

## 13. Contradictions et points non vérifiés

- **Lieux de Hantefeuille (Marefoil)** :
  - Mont Hyjal seulement : page wiki de l'objet, wow-professions, gamewave, extrait epiccarry [V2].
  - Le tableau du wiki « Forever herbalism techniques », mal découpé, lui attribue les zones du Lotus noir. **La fiche `knowledge\farm-or.md` (section 4) reprend cette erreur : à corriger.**
- **Source du Lotus mortifère** :
  - n'importe quelle herbe de Hyjal avec Lotus Claw (gamewave, wow-professions) ;
  - Hantefeuille et Sauge démoniaque seulement sans l'enchantement (gamewave) ;
  - aussi la Sauge-argent des montagnes (AtlasLoot [L]).
  - Taux exacts non fiables (échantillons de 28 et 76 cueillettes).
- **Formule Lotus Claw** : réputation Barkskin Burrow Honoré (AtlasLoot [L]) ou Dala Fairmaw pour 10 Deadwood Tribal Beads (extrait epiccarry, page en 403). Probablement compatibles (vendeur de la faction) [D].
- **Thé de dorépine** : seuil 175 [L] ou 215 [wiki]. Le bonus +15 Herboristerie est [V2].
- **Expert Campfire** : comp. 200 [L, wiki] ou 220 [Warcraft Tavern]. **Journeyman Campfire** : 90 depuis le hotfix du 10/11 ; la page Camping de Warcraft Tavern dit encore 140 (périmée).
- **Dedicated Study au 300** : 2-4 ou 3 essences élémentaires.
- **Transformation de Savory Whimsyfin Delight** : orc pirate ou ninja (ForeverFishing) ou murloc ou ogre (Warcraft Tavern).
- **Quête Nat Pagle** : ForeverFishing et Warcraft Tavern la donnent pour Forever. La base de quêtes de ForeverGuides la marque « absente de la liste de quêtes Forever » (id 6607), peut-être un autre ID dans Forever. À confirmer en jeu.
- **Horaire du concours de Strangleronce** : dimanche 14-16 h, heure du serveur (ForeverFishing, Warcraft Tavern). ForeverGuides le dit « non vérifié pour Forever ». Nombre de gagnants (250 par ensemble de règles) [1S].
- **Non trouvé** :
  - durée exacte et valeurs chiffrées des buffs de camp ;
  - durée de pousse et rendement des graines ;
  - niveaux des monstres qui donnent chaque cuir Pristine, et taux des Scarce ;
  - noms des poissons rares de la Hutte ;
  - effets des thés autres que Sage's Tea ;
  - source de Gangrepeau et Gangrecuir ;
  - FR de Pyrite, Bauxite, Working Overtime ;
  - présence d'une quête journalière de pêche ou de cuisine propre à Forever.
- Les chiffres de nourriture du 60 viennent de rankedboost (vendeur de boosts) : à recouper en jeu.

---

## 14. URL consultées

- https://news.blizzard.com/en-us/article/24315281/wow-forever-hotfixes-december-11-2026 (fil cumulatif 5/11 au 14/12)
- https://warcraft.wiki.gg/wiki/Forever_herbalism_techniques
- https://warcraft.wiki.gg/wiki/Forever_mining_techniques
- https://warcraft.wiki.gg/wiki/Marefoil
- https://warcraft.wiki.gg/wiki/Pristine_Leather
- https://warcraft.wiki.gg/wiki/Fel_Hide_(Forever)
- https://warcraft.wiki.gg/wiki/Heavy_Thorium_Bar
- https://warcraft.wiki.gg/wiki/Forever_cooking_recipes
- https://warcraft.wiki.gg/wiki/Excavation_Site:_Wetlands
- https://www.warcrafttavern.com/forever/guides/herbalism/
- https://www.warcrafttavern.com/forever/guides/mining/
- https://www.warcrafttavern.com/forever/guides/skinning/
- https://www.warcrafttavern.com/forever/guides/fishing/
- https://www.warcrafttavern.com/forever/guides/fishing-leveling/
- https://www.warcrafttavern.com/forever/guides/cooking/
- https://www.warcrafttavern.com/forever/guides/cooking-leveling/
- https://www.warcrafttavern.com/forever/guides/first-aid/
- https://www.warcrafttavern.com/forever/guides/first-aid-leveling/
- https://www.warcrafttavern.com/forever/guides/professions/
- https://www.warcrafttavern.com/forever/guides/camping/
- https://www.warcrafttavern.com/forever/guides/camping-objects-buffs/
- https://www.warcrafttavern.com/forever/guides/legacy/
- https://www.warcrafttavern.com/forever/news/cooked-food-provides-an-xp-buff-in-world-of-warcraft-forever (13/09/2026)
- https://www.warcrafttavern.com/forever/news/new-cooking-recipes-for-world-of-warcraft-forever/ (15/09/2026)
- https://www.wow-professions.com/forever/herbalism-changes
- https://www.wow-professions.com/forever/mining-changes
- https://www.method.gg/wow-forever/mining-and-ore-farming-routes-in-wow-forever-best-mithril-thorium-and-heavy-thorium-farming-routes (20/11/2026)
- https://gamewave.fr/world-of-warcraft-forever/wow-forever-lotus-mortifere-comment-en-obtenir/ (15/11/2026)
- https://allthings.how/wow-forever-scarce-materials/ (8/11/2026)
- https://mein-mmo.de/wow-forever-kochen-bringt-bonus-xp/ (28/09/2026)
- https://rankedboost.com/world-of-warcraft/forever/buffs/food/ (⚠️ vend des boosts)
- Bloquées (403) : https://www.icy-veins.com/wow-forever/cooking ; https://www.icy-veins.com/wow-forever/news/crafted-food-in-wow-forever-gives-you-5-more-xp-from-kills/ ; https://mobalytics.gg/wow-forever/guides/cooking-profession-guide ; https://epiccarry.com/blogs/death-lotus/ (extrait de recherche seulement)
- Données locales : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides_Professions\`, `...\ForeverGuides_Recipes\`, `...\ForeverGuides_Gathering\`, `...\ForeverGuides_Fishing\`, `...\ForeverFishing\GuideData.lua`, `...\AtlasLootClassic\Advanced\SkillData_Herbalism.lua`, `...\AtlasLootClassic_Factions\data.lua`, `...\ForeverGuides\Data\LegacyTrees.lua`, `...\Polestar_frFR\Names.lua`, `...\RXPGuides\Guides\Herbalism.lua`, `Mining.lua`, `Skinning.lua`
