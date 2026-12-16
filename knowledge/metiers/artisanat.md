# Métiers d'artisanat : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : dans Forever, les métiers d'artisanat ne sont **plus ceux de Classic**. Plus de 600 recettes nouvelles ou modifiées, des **stations de fabrication de campement** obligatoires pour le haut niveau (Forge magistrale, Métier à tisser, Machine à coudre, Laboratoire d'alchimie, Forge arcanique, Établi d'anarchiste), une monnaie **Merchant's Favor** qui vend la majorité des nouvelles recettes, des **potions de soins passées au Secourisme**, des **reliques craftées par les enchanteurs**, des spécialisations d'ingénierie à **renouveler toutes les 2 semaines**. Il n'y a **ni Joaillerie ni Calligraphie**. Les recettes Hyjal/raid (300+) demandent l'**Essence malléable de la nature**, dont la source n'est pas confirmée. Pour la rentabilité (marges, prix HV, recharges qui rapportent) : **ne refais pas l'analyse**, renvoie à `knowledge\farm-or.md` et vérifie les prix du jour avec l'outil `prix`. Les composants des recettes de réputation ont été **baissés le 8/12** et 25 recettes d'alchimie le **11/12** : si un coût te paraît élevé, il date peut-être d'avant.

---

## 0. En-tête (date, légende, sources)

- Rédigée le **15 décembre 2026**. Hotfixes lus du 5/11 au **14/12/2026** (fil Blizzard « WoW: Forever Hotfixes », intégral).
- **Légende** : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit · **[Classic]** info de Classic non confirmée pour Forever · **[FG]** donnée locale de l'addon ForeverGuides, générée depuis le client 1.60.1 (compte comme une source ; [V2] si le web confirme).
- **Données locales lues** (`C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\`) :
  - `ForeverGuides_Recipes\Recipes_*.lua` : 2 040 recettes des 6 métiers (sources, composants, stations, recharges), **données du 11/11/2026** (donc avant les hotfixes du 8/12 et du 11/12).
  - `ForeverGuides_Professions\Routes_*.lua` : routes 1-300, **données du 2/10/2026 (bêta)**, à recouper.
  - `ForeverGuides_Professions\VendorData.lua` (25/11/2026) : vendeurs, coordonnées, prix, **stock limité**.
  - `ForeverGuides\Data\LegacyTrees.lua` (arbre Legacy « Professions ») ; `Polestar_frFR\Names.lua` (noms français officiels des objets, client 1.60.1).
  - Pas de guide de métier RestedXP pour Forever (seulement Herbalism/Mining/Skinning en version Classic).
- **Sources web lues (dates)** : fil hotfixes Blizzard US (5/11 → 14/12) ; Warcraft Tavern (Professions Overview, Alchemy, Blacksmithing, Enchanting, Leatherworking, Engineering Specializations, hotfixes du 8/12 ; pages issues de la bêta, non datées) ; warcraft.wiki.gg (Forever alchemy recipes, Forever engineering schematics, Forever blacksmithing plans, Forever leatherworking patterns, Forever tailoring patterns, Forever enchanting formulas ; tables souvent sans source) ; wow-professions.com/forever (guides 1-300 des 6 métiers, Armorsmith, Weaponsmith, Camping, Merchant's Favor ; non datés, « © 2026 ») ; Kami-Labs (recharges, 24/11/2026) ; Wowhead Classic FR (noms de spécialisations).
- **Sources bloquées ou vides** : warcraft.wiki.gg « Forever <métier> techniques » n'existe **que pour la récolte** (herboristerie, minage) : il n'y a **pas de « techniques » pour les métiers d'artisanat** [D, pages 404 + aucune mention ailleurs]. Mobalytics (403). Wowhead /forever/ (recherche vide), pages Legacy du wiki (404). Recherche web épuisée en fin de travail : Hyjal Summit / Barrow Deeps (recettes de raid) non recherchés à fond.

---

## 1. Ce qui change pour tous les métiers d'artisanat (Forever ≠ Classic)

### 1.1 Liste des métiers et règles de base
- Métiers principaux d'artisanat : **Alchimie, Forge, Enchantement, Ingénierie, Travail du cuir, Couture**. Secondaires : Cuisine, Secourisme, Pêche [V2 : Warcraft Tavern + FG]. **Pas de Joaillerie ni de Calligraphie** (voir section 8).
- Plafond **300**, rangs Apprenti (75) / Compagnon (150) / Expert (225) / Artisan (300) [V2].
- **Apprenti sans niveau requis**. Compagnon : niveau 10, compétence 50, 5 pa. Expert : niveau 20, compétence 125, 50 pa. Artisan : niveau 35, compétence 200, 5 po [V2 sur niveaux et compétences (FG + wow-professions) ; 1S sur les prix].
- Métiers dans **leur propre fenêtre** (touche K), recherche et filtres, suivi des recettes dans l'objectif ; **emplacement dédié au sac de composants** (en plus des 5 sacs) [1S Warcraft Tavern].
- Désapprendre : croix rouge sur la barre de compétence ; on repart de 1 [1S].
- Nouvelles zones de maîtres : **Île de Zephras** (Valanaar, Shen'dar Village : Apprenti/Compagnon pour les deux factions), **Montagnes d'Alterac / Dalaran** (maîtres Alliance jusqu'à Expert), **Rives Claires (Riverglades)**, **Mont Hyjal** [V2 FG + wow-professions].
- Gnomes : **plus de +15 en Ingénierie** ; le racial réduit de 20 % l'échec des gadgets [V2].

### 1.2 Talents Legacy liés aux métiers (arbre « Professions »)
| Talent (EN) | Rangs | Effet connu |
|---|---|---|
| Working Overtime | 5 | + chance de point de compétence sur tout métier [V2]. Les guides 1-300 comptent moins de fabrications avec lui |
| Dedicated Study (requiert 10 points dans l'arbre) | 1 | Une fois par jour : quelques points dans ton métier le plus bas, **ou** des essences élémentaires si tes 5 métiers sont à 300 [≠ : « 3 essences » (Warcraft Tavern) / « 2-4 essences, recharge 23 h » (fiche farm-or)] |
| Bartering | 2 | FR non trouvé, effet non trouvé (probablement prix marchands) [D] |
| Performance Bonus | 3 | Effet non trouvé |
| Bountiful Harvest | 5 | Récolte : jusqu'à +100 % de matériaux Scarce [V2 fiche farm-or] |
| Master Chef (5), Luremaster (2) | | Cuisine, pêche |
- Rangs et place dans l'arbre : [FG]. Noms FR : non trouvés.
- **Défis Legacy** : atteindre **150, 225 et 300** dans un métier = **1 point Legacy chacun** [V2 : wiki alchimie + wiki travail du cuir ; généralisé aux autres métiers [D]]. wow-professions conseille de monter l'ingénierie à 150 rien que pour ces points.

### 1.3 Campement : objets de métier et stations de fabrication
Chaque métier fabrique 3 objets de camp. Le palier 1 s'apprend chez le maître ; les paliers 2 et 3 viennent d'un **plan lâché par un boss**. Chaque palier donne aussi le bonus du palier 1. Bonus de camp : s'asseoir ~1 min près du feu, durée 1 h ; ne se cumulent pas avec le buff de classe équivalent et sont un peu plus faibles. Poser un objet lance 1 h de recharge sur tous tes objets de camp. N'importe qui au camp peut utiliser la station posée par un autre [V2 sauf mention].

| Métier | Palier 1 (20) | Palier 2 (140) | Palier 3 (300) |
|---|---|---|---|
| Alchimie | Puits de mana [Mana Well] : régén. mana (≈ Bénédiction de sagesse) | Fermenteur [Fermenter] : Rath'mael, Ruines de Lordaeron [V2] | Laboratoire d'alchimie [Alchemy Laboratory] : Ras Frostwhisper, Scholomance [1S] ; composants 1 Index de liche + 1 Fiole de cristal + 2 Feuillerêve |
| Forge | Meule à aiguiser [Sharpening Wheel] : Force (≈ Totem de Force de la terre) | Enclume [Anvil] : Gilnid, Mortemines [V2] | Forge magistrale [Master Forge] : seigneur golem Argelmach, Profondeurs de Rochenoire [1S] ; 1 Cœur de golem + 5 Barres de thorium + 2 Cuirs robustes |
| Enchantement | Luth enchanté [Enchanted Lute] : armure + stats (≈ Marque du fauve) | Récupérateur arcanique [Arcane Salvager] : améliore le désenchantement ; Shade of the Archmage (Dalaran) [V2], aussi Rath'mael et Charlga Razorflank [FG] | Forge arcanique [Arcane Forge] : Nanaya, Shaper's Terrace [1S] ; 1 Étincelle d'invention + 2 Grands éclats brillants + 4 Essences éternelles supérieures |
| Ingénierie | Robot vendeur de composants [Reagent Bot] : vend composants de classe et fournitures | Robot réparateur [Repair Bot] : Sneed, Mortemines [V2] | Établi d'anarchiste [Anarchist's Workbench] : Ezra Grimm, Stratholme [1S] ; 1 Essence d'anarchie + 2 Rouages en thorium |
| Travail du cuir | Tente du camp [Camp Tent] : XP reposé jusqu'à 5 % d'un niveau, 1 fois/h [V2] | Râtelier de tannage [Tanning Rack] : Razorclaw the Butcher, Donjon d'Ombrecroc ; **125** depuis le 6/11 [V2] | Machine à coudre [Sewing Machine] : Vectus, Scholomance [1S] ; 1 Moteur de la non-mort + 5 Cuirs robustes + 1 Fil runique ; posable seulement à 300 [1S] |
| Couture | Bannière de faction [Faction Banner] : Esprit (≈ Esprit divin) | Rouet [Spinning Wheel] : Unstable Sentinel, Dalaran [V2] | Métier à tisser [Loom] : baronne Anastari, Stratholme [1S] ; 1 Cris en bouteille + 4 Rouleaux d'étoffe runique + 4 Bois simple |

- Les composants des paliers 3 (Cœur de golem, Étincelle d'invention, Essence d'anarchie, Cris en bouteille, Moteur de la non-mort, Index de liche) ont été **ramenés de ~2,50 po à ~50 pa chez le marchand** le 7/12 (patch caché) [1S, voir farm-or].
- **Stations obligatoires (nombre de recettes)** [FG] : Laboratoire d'alchimie 10 (tous les flacons, Pierre des alchimistes) ; Fermenteur 5 (Huile d'ombre, Huile de givre, Carburant de fusée gobelin, Teinture viridienne, Teinture fantôme) ; **Forge magistrale 65** (dont Déchireuse en arcanite, Arcanite Champion, sets Thorium enchanté/enrichi, tout l'Hyjal) ; Enclume noire 20 (Dark Iron, inchangé) ; Forge arcanique 10 (reliques 300, Baguette brillante) ; Forge noire 4 (Cœurs de la Montagne) ; Établi d'anarchiste 19 ; Râtelier de tannage 48 ; **Machine à coudre 91** ; Rouet 74 ; **Métier à tisser 43** (dont Habit de vraie foi, Robe de l'archimage, Bottomless Bag) ; Puits de lune 1 (Étoffe lunaire).
- Conséquence [D] : à 300, sans camp équipé (ou sans ami qui pose la station), une grande partie des recettes de fin de jeu est **infabricable**.
- Feux de camp : Basique (3 objets), Compagnon (5, Cuisine 90, plan Lord Serpentis, Cavernes des Lamentations), Expert (10, appris à 200, posable à 220, plan Slavecrusher Grox, Bastion Krol'dok) [1S].

### 1.4 Merchant's Favor, réputations, certifications
- **Merchant's Favor** (« MF ») : monnaie par personnage, gagnée en remplissant des **Waylaid Crates** et des **Craftsman's Writs** [V2].
- Factions : **Administration commerciale d'Azeroth** [Azeroth Commerce Authority] (Alliance, Trois-Chemins, Les Carmines) et **Transports logistiques Durotar** [Durotar Supply and Logistics] (Horde, à l'ouest de la Croisée, Tarides) [V2, noms FR : client]. Les deux vendent les mêmes recettes.
- Vendeurs de recettes (Alliance / Horde) [V2 FG + wow-professions] :

| Métier | Alliance | Horde | Recettes |
|---|---|---|---|
| Alchimie | Nina Surefire | Apothicaire Durelle [Apothecary Durelle] | 28-29 |
| Forge | Stondry Darkhammer | Gor'mak | 61-63 |
| Enchantement | Alynsia | Beneris | 39-42 |
| Ingénierie | Fritz Fizzle | Fizzlefuse | 26-28 |
| Travail du cuir | Daniel Stitchsong | Pawani | 81 |
| Couture | Mivin Shadowweave | Jim'bek | 67 |

- Prix par paliers : 30, 45, 60, 90, 120, 180, 240, 270, 360 MF selon le niveau ; 120 MF ≈ Amical, 180-240 MF ≈ Honoré (wiki alchimie) [1S sur la réputation exacte]. **Les armures et armes de ces recettes sont liées quand ramassées** : pour toi seulement [1S].
- **Certification** de chaque métier : 300 de compétence, **1 000 MF**, titre de compte (« the Alchemist », « The Leatherworker »…) [V2].
- Autres récompenses MF : monture Reins of the Pack Kodo 6 000 MF (Exalté), mascotte 1 500 MF (Révéré), tabard 200 MF (Exalté) [1S].
- **Hotfix 8/12** : « le coût de fabrication de **beaucoup de recettes de réputation** a été fortement réduit » (sans liste) [V2]. Les composants cités ici pour ces recettes (données du 11/11) peuvent être trop élevés.
- **Craftsman's Writs** (8/12) : quêtes **à faire une seule fois** (plus journalières). Compagnon 175 réputation, jusqu'à 1 po ; Expert (niv. 20) 225 rép., jusqu'à 2,5 po ; Artisan (niv. 35) 300 rép., jusqu'à 6 po. Nouvelles quêtes « You're Hired! » et « Special Deliveries » chez Dokimi (Horde) / Marcy Baker (Alliance) [V2].
- Autres réputations qui vendent des recettes [FG] : Gelkis/Magram (Désolace, contre des Totems de centaure sculptés), Grumegueule (Meilosh, Gangrebois), Aube d'argent (3 intendants), Confrérie du thorium (Lokhtos Darkbargainer, PRN), Zandalar (Rin'wosho, Strangleronce), Cercle cénarien (Mishta, Silithus), Shen'dralar (Hache-tripes), **Mont Hyjal** (Dala Fairmaw, Aisarra Nightmeadow, Pexmit).

### 1.5 Nouveaux matériaux de Forever
| Matériau (FR [EN]) | Origine | Utilisé par |
|---|---|---|
| Barre de thorium lourd [Heavy Thorium Bar] | Minage 300, Mont Hyjal | 42 recettes (Forge, Ingé, Alchimie) [FG] |
| Barre de légionite [Legionite Bar] | Transmutation : légionite (Alchimie 275, 47 h) = 1 Thorium lourd + 1 Gangrecristal | 22 recettes Forge/Ingé [FG] |
| Barre d'azerothium [Azerothium Bar] | Minage 275 | 14 recettes [FG] |
| Gangrecristal [Fel Crystal] | Marché noir 50 po max [V2 farm-or] | Légionite, enchantement |
| Lotus mortifère [Death Lotus], Sauge démoniaque [Demonsage], Hantefeuille [Marefoil] | Herboristerie 300 / enchantement Lotus Claw | Flacons naturels, Pile rechargeable |
| Essence malléable de la nature [Malleable Essence of Nature] (épique) | **Source non confirmée**. Le désenchantement d'objets de raid fabriqués en donnait jusqu'au 11/12 [V2 hotfix] ; probablement butin de raid [D] | **97 recettes** des 5 métiers d'objets, dont toutes les recettes Hyjal [FG] |
| Cuir / Peau / Écaille immaculés [Pristine Leather/Hide/Scale] | Dépeçage, bonus rare | 126 / 46 / 16 recettes [V2] |
| Granule de magie [Mote of Magic] | Vendeurs d'enchantement seulement | Enchantement 1-20 [1S] |
| Matériaux **Scarce** : Lichen à volants [Frilled Lichen], Chaperose [Rosecap], Stranglevigne [Stranglevine] (herbes) ; Pyrite, Bauxite (FR non trouvés), Pechblende [Pitchblende] (minerais) | Bonus de récolte | Teintures céruléenne / magenta / viridienne, Acide sulfurique, Papier de verre [Sandpaper] (Ingé 130 : 2 Bauxite + 1 Rouleau de lin) [FG] |
- Les teintures Forever sont partout : Teinture céruléenne dans **131 recettes**, magenta 65, viridienne 15 ; Acide sulfurique 45 ; Papier de verre 27 [FG]. L'alchimiste les fabrique (40, 120, 215).

### 1.6 Recharges des métiers d'artisanat
| Recette | Métier, compétence | Recharge |
|---|---|---|
| Transmutation : Fer → Or ; Mithril → Vrai-argent | Alchimie 225 | **1 h** chacune, non partagées [V2] |
| Transmutation : Arcanite ; Transmutation : légionite | Alchimie 275 | 47 h [V2] ; recharge commune ou non : **non tranché** [≠] |
| 8 transmutations d'essences (Air→Feu, Feu→Terre, Terre→Eau, Eau→Air, Non-mort→Eau, Eau→Non-mort, Vie→Terre, Terre→Vie) | Alchimie 275 | 23 h [V2] |
| Transmutation : Feu élémentaire | Alchimie 300 | 10 min [V2] |
| Écaille d'Onyxia raffinée [Refined Scale of Onyxia] | Alchimie 315 | 2 h [FG] |
| **Étoffe lunaire** [Mooncloth] (2 Gangrétoffe, au Puits de lune) | Couture **230** (250 en Classic) | **95 h** [V2] |
| Sel de Fonderoc raffiné via **Tamis à sel** [Salt Shaker] (objet fabriqué par un ingénieur 250) | Travail du cuir 250 | **71 h** [V2 ; Warcraft Tavern dit « tous les 3 jours »] |
- Valeur de ces recharges : voir farm-or section 3.

### 1.7 Recettes de fin de jeu au Mont Hyjal (toutes professions)
- **Aisarra Nightmeadow** (Mont Hyjal) vend **~92 recettes à 300** [FG] : Forge 20 (sets Glory / Justice), Travail du cuir 36 (Grimstitch, Grovekeeper, Spiritcaller), Couture 16 (Conviction, Demonheart, Manaflare), plus enchantement/ingénierie non comptés. Composants typiques : 3-5 **Essences malléables de la nature** + Arcanite/Thorium lourd/Étoffe lunaire. Prix et réputation requise : non trouvés.
- **Dala Fairmaw** (Mont Hyjal, 21.0, 78.6) [FG] : Pierre des alchimistes, Enchant Gloves - Lotus Claw, Sac de composants en étoffe lunaire ; paiement en objet « Stammesperlen der Totenwaldfelle » (nom allemand du client ; perles tribales des furbolgs ; EN/FR non trouvés).
- **Pexmit** (Mont Hyjal, « difficile à trouver ») [FG + 1S] : Miséricorde audacieuse [Bold Dirk] (Forge 270, 10 po), Transporteur dimensionnel vers le mont Hyjal (Ingé 300, 10 po), Crispins en étoffe runique (Couture 250), Tooled Leather Armor (255), Supple Scorpid Vest (270).
- Faction locale : **Gardiens et gardiennes d'Hyjal** (nom FR client) ; lien avec ces vendeurs non confirmé.
- 20/11 : la forge et l'enclume de Toron Rockhoof (Summit of Eternity) sont réparées et utilisables [V2 hotfix].

---

## 2. Alchimie

### 2.1 Alchimie : changements Forever vs Classic
- **Potions de soins retirées** (Mineure → Majeure) : elles passent au **Secourisme** [V2 : wiki + Warcraft Tavern + Icy Veins]. À la place, l'alchimiste fait des **Potions de soins décolorées** [Discolored Healing Potion] (Mineure 50, Inférieure 85, normale 135, Supérieure 175, Excellente 230, Majeure 250) avec un **Œil de murloc** [FG + wiki]. Les potions de soins ne servent donc plus à monter l'alchimie.
- 4 fioles : vide, plombée, de cristal, **imprégnée** [Imbued Vial] (nouvelle, plus chère) [V2].
- **69 à 72 recettes nouvelles** [≠ : 69 Overgear, 72 FG]. Familles nouvelles : élixirs de Mageblood/Clerc/Esprit/Intelligence par rangs, potions **Mender's** (soins), **Spellblasting** (sorts), **Frenzy** (physique), élixirs de groupe de fin (Grizzly, Ruse, Baleine, Sages, Férocité, Chouette, Phalange, Puissance de la nature, Régénération maudite) [V2].
- Nouveaux élixirs 1-15 : Élixir des arcanes mineur [Minor Arcane Elixir] (puissance des sorts) et Elixir of Minor Force [V2]. Rage Potion utilisable par les druides [1S].
- **Teintures et acide** : Teinture céruléenne (40), Acide sulfurique (40), Teinture magenta (120), Teinture viridienne (215), toutes au maître, avec les herbes/minerais Scarce [V2 FG + wiki].
- **Flacons** : recettes vendues par **Pix Xizzix** (Baie-du-Butin) [FG] ; plus besoin d'aller à Scholomance, il faut un **Laboratoire d'alchimie** posé au camp [V2]. 4 **flacons naturels** nouveaux à 300 (Justesse, Agression, Précision, Rapidité naturelles : 1 Lotus mortifère + 12-18 Sauge démoniaque ou Hantefeuille + herbe + Fiole imprégnée), utilisables seulement au Mont Hyjal, Hyjal Summit et Barrow Deeps [1S farm-or].
- Recettes **sans source connue** (probablement raid/Hyjal) [1S wiki] : Jar of Nightmarish Mojo, Flask of Restless Dreams, Flask of Everlasting Nightmares (250) ; Elixir of Alacrity, Elixir of the Honey Badger, Elixir of Ancient Knowledge, Elixir of the Ironside, Elixir of the Mage-Lord, Flask of Unyielding Sorrow, Flask of Madness (315). Elixir of Coalesced Regret (90, vendeur), Insulating Gniodine (200, vendeur).
- Objets de camp : Puits de mana (20), Fermenteur (140, nécessaire pour Huile d'ombre, Huile de givre, Carburant de fusée gobelin, Teinture viridienne, Teinture fantôme), Laboratoire d'alchimie (300) [V2].
- Outil : Pierre philosophale (225, Pestlezugg, 80 pa) pour les transmutations [V2].
- Certification Alchimie : 1 000 MF, titre « the Alchemist » [V2].

### 2.2 Alchimie : maîtres (Horde et Alliance)
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Whuut (Orgrimmar), Doctor Martin Felben (Fossoyeuse), Kray (Les Pitons-du-Tonnerre), Miao'zan (Sen'jin), Carolai Anise (Brill) | Tel'Athir (Hurlevent), Vosur Brakthel (Forgefer), Milla Fairancora (Darnassus), Alchemist Mallory (Elwynn), Cyndra Kindwhisper (Dolanaar) | Île de Zephras : Iaadaria Bitterwind ou Valiena Swiftgale (Valanaar), Nyassa Swiftdraught (Shen'dar) |
| Compagnon | Yelmak, Doctor Marsh, Bena Winterhoof | Lilyssia Nightbreeze, Tally Berryfizz, Sylvanna Forestmoon | |
| Expert | **Doctor Herbert Halsey**, Fossoyeuse (47.8, 73.3) ; Rogvar enseigne aussi l'Expert [FG] | **Ainethil**, Darnassus (54.9, 24.0) ; Linzy Blackbolt / Patricia Egan, Alterac (18.4, 62.4) [FG] | Master Mycologist Shurome, Gangrebois [1S] |
| Artisan | **Rogvar**, Pierrêche, Marais des Chagrins (48.5, 55.8) | **Kylanna Windwhisper**, Forteresse de Plumelune, Féralas (32.6, 43.8) | Shurome (Gangrebois) parle même sous 200 : on peut monter 150-300 à côté de lui [1S, « Blizzard peut corriger »] |
Sources : [V2] FG + wow-professions sauf mention.

### 2.3 Alchimie : montée 1-300 recommandée
Route ForeverGuides [FG, bêta 2/10 ; nombres indicatifs] :
| Paliers | Recette (FR [EN]) | Nb | Composants par fabrication |
|---|---|---|---|
| 1-10 | Élixir des arcanes mineur [Minor Arcane Elixir] | 9 | 1 Pacifique, 1 Fiole vide (ou Elixir of Minor Force : 1 Feuillargent) |
| 10-55 | Elixir de défense mineure | 45 | 1 Feuillargent, 1 Pacifique, 1 Fiole vide |
| 55-65 | Potion de mana mineure | 10 | 1 Mage royal, 1 Pacifique, 1 Fiole vide |
| 65-90 | Elixir de Robustesse mineure | 27 | 2 Terrestrine, 1 Pacifique, 1 Fiole vide |
| 90-120 | Elixir de Sagesse | 30 | 1 Mage royal, 2 Églantine, 1 Fiole vide |
| 120-130 | Potion de mana inférieure | 10 | 1 Mage royal, 1 Doulourante, 1 Fiole vide (passer Expert à 125, niv. 20) |
| 130-150 | Huile de feu | 20 | 2 Lutjan de nagefeu, 1 Fiole vide (donne 2 huiles) |
| 150-165 | Élixir de puissance du feu | 15 | 2 Huile de feu, 1 Sang-royal, 1 Fiole plombée |
| 165-195 | Potion de mana | 36 | 1 Doulourante, 1 Sang-royal, 1 Fiole plombée |
| 195-230 | Potion de protection contre la Nature (recette à acheter, **liée**, stock limité) | 48 | 1 Vietérule, 1 Doulourante, 1 Fiole plombée |
| 230-240 | Potion de mana supérieure | 20 | 1 Moustache de Khadgar, 1 Dorépine, 1 Fiole plombée |
| 240-265 | Breuvage de détection des morts-vivants | 35 | 1 Larmes d'Arthas, 1 Fiole de cristal |
| 265-290 | Potion de mana excellente (recette Ulthir / Algernon, limitée) | 25 | **depuis le 11/12 : 1 Soleillette, 1 Aveuglette**, 1 Fiole de cristal |
| 290-300 | Potion de frénésie majeure (240 MF) | 17 | **depuis le 11/12 : 2 Fleur de peste**, 2 Aveuglette, **1 Fiole de cristal** |
- Alternatives FG : 130-165 en Potions de mana inférieures (42) ; 275-290 en Élixir de défense supérieure (17 ; la recette s'appelle « Elixir of Superior Defense » mais apprend Greater Defense, bug [1S]) ou Elixir de Puissance de l'ombre (27).
- Route wow-professions [1S, ≠ après 195] : 195-235 Nature Protection ; 235-240 Élixir d'Intelligence supérieure ; 240-250 et 260-265 Élixir d'Agilité supérieure ; 250-260 Huile de pierre-écaille (47 Anguilles) ; **265-300 Élixir de défense supérieure (44)** ou 280-300 Potion de pierre supérieure. Alternative 225-240 : transmutations Fer→Or / Mithril→Vrai-argent (1 h de recharge, ~7 h).
- Courses (wow-professions) : 1-150 ≈ 83 Pacifique, 55 Feuillargent, 55 Mage royal, 46 Terrestrine, 60 Églantine, 10 Doulourante, 40 Lutjan de nagefeu, 155 Fioles vides ; 150-225 ≈ 71 Doulourante, 51 Sang-royal, 36 Vietérule, 90 Fioles plombées ; 225-300 ≈ 31 Vietérule, 31 Doulourante, 63 Soleillette, 19 Dorépine, 47 Anguilles pierre-écaille, 80 Fioles plombées, 70 Fioles de cristal [1S].
- Conseils : Herboristerie en second métier ; Working Overtime réduit les fabrications après 225 [V2]. Noms FR des herbes : usuels Classic, non revérifiés dans le client [Classic].

### 2.4 Alchimie : recettes rares et où les obtenir
- **Vendeurs à stock limité** [FG, coordonnées] : Potion de libre action (150 ; Kor'geld, Orgrimmar 56.0, 34.1 / Ulthir, Darnassus 55.8, 24.5 / Soolie Berryfizz, Forgefer 66.2, 54.5 ; 18 pa) · Potion de protection contre la Nature (190 ; Glyx Brewright, Baie-du-Butin 28.1, 78.1 ; Pestlezugg, Gadgetzan 50.9, 27.0 ; Logannas Plumelune / Bronk Camp Mojache ; 20 pa) · Elixir de Puissance de l'ombre (250 ; Maria Lumere, Hurlevent / Algernon, Fossoyeuse 51.7, 74.7) · Potion de mana excellente (260 ; Ulthir / Algernon, 1,2 po) · Élixir de défense supérieure (265 ; Kor'geld / Soolie, 1,3 po) · Transmutation Eau → Air (275 ; Magnus Frostwake, Maleterres de l'Ouest 68.1, 77.6) · Potion de rage (60), Grande potion de rage (175), Huile d'ombre, Huile de givre, potions de protection Feu/Givre/Sacré/Ombre.
- **Non limités** : Pierre philosophale 80 pa et **Transmutation : Arcanite 5 po** (Pestlezugg, Gadgetzan 50.9, 27.0) ; Potion de mana majeure (295, Magnus Frostwake, 3 po) ; Transmutation Air → Feu (Aube d'argent, 1,5 po).
- **Flacons de raid** (Titans, Sagesse distillée, Pouvoir suprême, Résistance chromatique, Pétrification) : **Pix Xizzix**, Baie-du-Butin [FG] ; prix non trouvé. Le même PNJ donne la quête hebdomadaire d'or (farm-or).
- **Merchant's Favor** (Nina Surefire / Apothicaire Durelle) : 45 MF (Élixir d'Esprit inférieur, Mageblood inférieur, Intelligence inférieure, Clerc inférieur, Arcanes inférieur, Mender's, Spellblasting, Frenzy) ; 120 MF (Esprit supérieur, Mageblood supérieur, Clerc supérieur, Robustesse supérieure, Potion de feu draconique, Disorienting Smog [Alliance seulement d'après FG]) ; 180 MF (Phalange, Brume caustique, Ruse, Férocité, Sages, Baleine, Sang envenimé, Chouette, Soigneur majeure, Purge élémentaire, Puissance de la nature, Régénération maudite, Explosion de sorts majeure) ; 240 MF (Frénésie majeure, **Élixir du grizzly**) [V2 FG + wiki].
- **Butin** : nouvelles recettes 15-145 sur des monstres de zone (0,1-1 %) [FG] ; Elixir des Sages (Écarlates, Maleterres de l'Est ~2 %), Elixir de la Mangouste (Satyres Legashi/Jadefeu ~4 %), Élixir de puissance sacrée (Sombrefer, Gorge des Vents brûlants ~1,6-1,9 %), Potion de rage puissante (Blackrock, Steppes ardentes 1,9 %), Potion de rejuvénation majeure (Cœur du Magma 3 %) [FG].
- **Fermenteur** : plan sur Rath'mael (Ruines de Lordaeron) [V2]. **Transmutation : légionite** : butin (Felguard Sentinel selon farm-or) [≠ : « Drop » wiki / « unknown » FG].
- **Réputation** : Gelkis Exalté / Magram Honoré (Explosion de sorts supérieure 185, Frénésie supérieure 190, contre Totems de centaure sculptés) ; Zandalar (Rin'wosho : Mageblood, Sommeil sans rêve supérieur, Potion de vive action, Sang de troll majeur) ; Grumegueule (Terre → Eau) ; Confrérie du thorium (Feu élémentaire) ; **Pierre des alchimistes** : Dala Fairmaw, Mont Hyjal [FG].

### 2.5 Alchimie : meilleures recettes (équipement et or)
- **Or** : recharges (Arcanite, Légionite, Terre → Vie, Air → Eau) et flacons → chiffres et marges dans farm-or section 3. Ne pas refaire.
- **Raid** (Hyjal Summit, Barrow Deeps, Onyxia ouverts le 9/12) : Flacons des Titans / Pouvoir suprême / Sagesse distillée ; flacons naturels pour Hyjal ; élixirs de groupe Forever (Grizzly : Force + critique ; Ruse : Agilité + Intelligence, « parfait pour chasseur Précision » [1S]) ; Mangouste, Arcanes supérieur, Puissance de l'ombre.
- Depuis le 11/12 : élixirs **1 h** au lieu de 30 min, donc moitié moins d'élixirs consommés par raid [V2] → demande en baisse [D].

### 2.6 Alchimie : hotfixes
- **11/12** [V2] : élixirs de stats de 30 min → **1 h** ; Winterfall Firewater et Distilled Firewater 20 → 30 min. Flacon des Titans 20 Gromsang (30) + 6 Huile de pierre-écaille (10) ; Sagesse distillée 20 Feuillerêve + 6 Calot de glace ; Pouvoir suprême 20 Feuillerêve + 6 Sauge-argent ; Résistance chromatique 20 Calot de glace + 6 Sauge-argent. Réduits aussi : Mageblood supérieur (2 Aveuglette, 1 Larmes d'Arthas), Phalange (2 Soleillette), Férocité (2 Gromsang), Ruse (1 Gromsang), Grizzly (2 Gromsang), Baleine (2 Feuillerêve), Sages et Chouette (3 Feuillerêve, **Fiole de cristal** au lieu d'imprégnée), Puissance de l'ombre (2 Champignon fantôme), Arcanes supérieur (2 Feuillerêve), Puissance de la nature (3 Sansam doré, 1 Soleillette), Régénération maudite (1 Feuillerêve), Esprit supérieur et Clerc supérieur (2 Larmes d'Arthas), Robustesse supérieure (3 Soleillette), Distilled Firewater (1 Gromsang), Mana majeure (2 Feuillerêve, 1 Calot de glace), Mana excellente (1 Soleillette, 1 Aveuglette), Rage puissante (2 Gromsang), Soigneur majeure (2 Feuillerêve, Fiole de cristal), Frénésie majeure (2 Fleur de peste, Fiole de cristal), Explosion de sorts majeure (Fiole de cristal). Note des développeurs : garder la récolte, l'alchimie et les donjons de fin « utiles ».
- 11/12 : caisses Damaged Undermine Supply Crate : plus de matériaux, Death Lotus et Dark Rune, plus d'anguilles ni de cuir de diablosaure [V2].
- 10/11 : prix de revente de l'Élixir des arcanes mineur 25 → 5 pc ; « Recipe: Elixir of Greater Firepower » renommée « Recipe: Elixir of Holy Power » [1S].

---

## 3. Forge (armurier, fabricant d'armes)

### 3.1 Forge : changements Forever vs Classic
- **Centaines de plans nouveaux**, beaucoup pour les hybrides en maille et plaques ; recettes Classic revues et renforcées pour être utiles en montant [1S Warcraft Tavern]. 197 recettes nouvelles sur 447 [FG].
- Sets Merchant's Favor par rôle (préfixes Acolyte's, Crusader's, Guard's, Protector's, Veteran's en maille 45-125 ; Justicar's, Officer's, Prefect's, Sentinel's, Warder's en plaques 175-250), avec **Cuir immaculé** et gemmes/poussières [FG].
- Marteaux améliorés : Marteau de forgeron fêlé (110, 30 MF), **Marteau de forgeron en mithril** (195, 60 MF), **Marteau de forgeron en arcanite** (270, 90 MF) [FG].
- Pierres à aiguiser et silex à aiguiser se cumulent avec poisons, Arme Furie-des-vents et Totem Furie-des-vents [1S].
- **Forge magistrale** obligatoire pour 65 recettes (dont Déchireuse en arcanite, Arcanite Champion, sets Thorium enchanté et enrichi, tout l'Hyjal) [FG].
- Bâtonnets (argent, or, vrai-argent, arcanite) et clés toujours fabriqués par la Forge pour les enchanteurs [V2].
- Matériaux 300 : Thorium lourd, Azerothium, Légionite [V2].
- Bengus Deepforge et Saru Steelfury ne sont **plus qu'Expert** : l'Artisan se prend uniquement chez Brikk Keencraft (Baie-du-Butin) [V2 FG + wow-professions].

### 3.2 Forge : maîtres
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Ug'thok (Orgrimmar), Basil Frye (Fossoyeuse), Thrag Stonehoof (Pitons), Dwukk (Razor Hill), Angus Hammerhand (Tirisfal) | Dane Lindgren (Hurlevent), Groum Stonebeard (Forgefer), Smith Argus (Comté-de-l'Or), Tognus Flintfire (Kharanos), Delfrum Flintbeard (Auberdine) ; **pas de maître à Darnassus** | Zephras : Daeann Steelwind (Valanaar), Aedi Thriceforged (Shen'dar) |
| Compagnon | Snarl (Orgrimmar), James Van Brunt (Fossoyeuse), Karn Stonehoof (Pitons) | Therum Deepforge (Hurlevent), Rotgath Stonebeard (Forgefer) | Daeann Steelwind |
| Expert | **Saru Steelfury**, Orgrimmar (82.3, 23.0) | **Bengus Deepforge**, Forgefer (52.5, 41.5) ; Alard Schmied, Alterac (19.8, 63.4) [FG] | |
| Artisan | — | — | **Brikk Keencraft**, Baie-du-Butin (29.0, 75.6), seul Artisan |
- Les maîtres Compagnon n'apprennent pas les Brassards en fer émeraude [1S]. Marteau de forgeron : vendeurs à côté des maîtres (Angus Hammerhand n'en vend pas) [1S].

### 3.3 Forge : montée 1-300 recommandée
Route ForeverGuides [FG, bêta] :
| Paliers | Recette | Nb | Composants |
|---|---|---|---|
| 1-25 | Pierre à aiguiser brute | 30 | 1 Pierre brute |
| 25-50 | Silex à aiguiser brut | 30 | 2 Pierres brutes (en garder 10) |
| 50-67 (jusqu'à 90 depuis le 10/11) | Silex à aiguiser grossier | 36 | 2 Pierres grossières (en garder pour les brassards) |
| 67-75 | Gantelets runiques en cuivre | 8 | 8 Barres de cuivre, 2 Silex bruts |
| 75-95 | Ceinture runique en cuivre (apprise à 80 d'après FG) | 23 | 10 Barres de cuivre ; alternative 75-80 : 5 Bâtonnets en argent |
| 95-125 | Brassards guillochés en bronze (+ 100-112 Silex à aiguiser lourd ×20) | 18 | 5 Barres de bronze, 2 Silex grossiers |
| 125-140 | Epée courte en bronze | 24 | 5 Bronze, 4 Flux faible, 2 Cuir moyen |
| 140-170 | Marteau de guerre en bronze | 39 | 8 Bronze, 1 Flux puissant, 1 Cuir moyen |
| 170-175 | Brassards en fer émeraude | 9 | 6 Barres de fer, 1 Teinture verte |
| 175-180 | Silex à aiguiser solide | 8 | 4 Pierres solides |
| 180-195 | Brassards en écailles dorées | 20 | 5 Barres d'acier, 2 Silex lourds (Alliance : en garder 6 pour une quête d'armurier) |
| 195-210 | Gantelets lourds en mithril | 21 | 6 Mithril, 4 Tisse-mage |
| 210-215 | Heaume en plaques d'acier | 7 | 14 Acier, 1 Silex solide |
| 215-225 | Cuirasse lourde en mithril (ou Eperons en mithril, plan au HV) | 10 | 16 Mithril |
| 225-230 | Pierre à aiguiser dense | 5 | 1 Pierre dense |
| 230-240 | Bottes lourdes en mithril | 16 | 14 Mithril, 4 Cuir épais |
| 240-255 | Ceinture radieuse (plan à acheter) | 15 | 10 Thorium, 2 Cœur de feu |
| 255-270 | Hachette ornée en thorium (Magnus Frostwake, 1,6 po) | 15 | 20 Thorium, 2 Grande opale, 2 Silex denses, 4 Cuir robuste |
| 270-290 | Bottes impériales en plaques (quête) | 20 | 34 Thorium, 1 Rubis étoilé, 1 Aigue-marine |
| 290-300 | Jambières impériales en plaques (quête) | 10 | 44 Thorium, 2 Rubis étoilés |
- Route wow-professions [1S, ≠ en milieu de route] : 75-84 Silex grossiers ×60, 84-95 Jambières grossières en bronze, 126-140 Bottes/Gantelets en bronze argenté, **140-175 Brassards en fer émeraude ×40**, 195-210 Mithril Plate Pants ×17 ; 210-245 Eperons en mithril (plan HV, le moins cher) ou Heavy Mithril ; 255-270 Brassards impériaux en plaques ×17 ; 270-300 au choix Jambières en thorium (plan HV, 108 Cristaux de pouvoir rouges), Radiant Boots/Leggings (128 Cœurs de feu) ou Impérial.
- **Quêtes impériales** : Derotain Mudsipper, Tanaris, niveau 50 ; « A Blue Light Bargain » (7652) débloque Brassards (7655), Ceinture (7653), Bottes (7654), Jambières (7658) ; 20 Barres de thorium par quête [1S, identique à Classic].
- Minimum 240-300 : ~870 Barres de thorium [1S]. Le thorium ne vaut presque rien sur l'HV de l'auteur (PvP Horde EU) (farm-or) → route impériale peu chère [D].

### 3.4 Forge : spécialisations armurier / fabricant d'armes
- FR : **Fabricant d'armures** [Armorsmith], **Fabricant d'armes** [Weaponsmith] (Wowhead FR) ; maîtres haches / marteaux / épées : FR non vérifié.
- Conditions : **niveau 40 et Forge 200** [1S wow-professions ; Warcraft Tavern : non vérifié en bêta]. Choix permanent : changer = désapprendre la Forge [1S].
- **Armurier** : parler à Myolor Sunderfury (Forgefer) ou Krathok Moltenfist (Orgrimmar), option « armurier », puis quête **The Art of the Armorsmith** (5283) chez Grumnus Steelshaper (A) / Okothos Ironrager (H) : 4 Heaumes ornés en mithril, 2 Bottes ornées en mithril, 1 Cuirasse ornée en mithril (achetables) [1S, = Classic]. Plans « orné » via la chaîne de l'Ordre du mithril (Hank the Hammer, Hurlevent / Aturk the Anvil, Orgrimmar ; Forge 185 ; Galvan the Ancient, Strangleronce ; Trenton Lighthammer, Gadgetzan, Forge 210) [1S, = Classic].
- **Fabricant d'armes** : quête **The Way of the Weaponsmith** (5302) chez Borgosh Corebender (H) / Ironus Coldsteel (A) : 4 Moonsteel Broadsword, 4 Massive Iron Axe, 2 Heavy Mithril Axe, 2 Big Black Mace [1S, = Classic]. Maîtres à Long-guet (Berceau-de-l'Hiver) : Kilram (haches, quête 5306, Vosh'gajin, Pic Rochenoire inf.), Lilith the Lithe (marteaux, 5305, Crimson Hammersmith, Stratholme), Seril Scourgebane (épées, 5307, Black Guard Swordsmith, Stratholme) [1S, = Classic].
- Recettes réservées [FG] : Armurier 18 (Dark Iron Plate, Demon Forged Breastplate, Dawnbringer Shoulders, Fiery Plate Gauntlets, Dark Iron Bracers/Boots/Gauntlets/Helm/Leggings, Fiery Chain Girdle/Shoulders, Whitesoul Helm, Enchanted Thorium Breastplate/Helm/Leggings, Lionheart Helm, Stronghold Gauntlets, Titanic Leggings) ; Fabricant d'armes 5 (Dark Iron Pulverizer, Dark Iron Sunderer, Black Amnesty, Blackfury, Heartseeker) ; Épées 7 (Blazing Rapier, Corruption, Arcanite Champion, Blackguard, Dark Iron Reaver, Frostguard, Sageblade) ; Marteaux 6 (Enchanted Battlehammer, Serenity, Ebon Hand, Hammer of the Titans, Masterwork Stormhammer, Persuader) ; Haches 5 (Dawn's Edge, Annihilator, **Déchireuse en arcanite**, Dark Iron Destroyer, Nightfall).
- Spécialisation Forever par quêtes : à vérifier en jeu (un joueur rapporte une spécialisation donnée automatiquement, forum Blizzard) [≠].

### 3.5 Forge : recettes rares et où les obtenir
- **Limitées** [FG] : Moonsteel Broadsword (Zarena Cromwind, Baie-du-Butin 28.3, 75.5), Massive Iron Axe (Vharr, Grom'gol 32.4, 27.9 / Jaquilina Dramet, camp Nesingwary 35.8, 10.7), Golden Scale Coif (Krinkle Goodsteel, Gadgetzan), Mithril Plate Bracers (Harggan, Hinterlands 13.4, 44.1 / Gharash, Pierrêche 45.5, 51.4).
- Magnus Frostwake (Maleterres de l'Ouest, 68.1, 77.6) : Ebon Shiv 1 po, **Hachette ornée en thorium 1,6 po**, Huge Thorium Battleaxe 2 po [FG].
- **Merchant's Favor** (Stondry Darkhammer / Gor'mak) : sets maille et plaques (30-90 MF), marteaux, **Ceste en thorium** et **Plombée en thorium** (250, 90 MF ; Thorium lourd + Azerothium), **set Thorium enrichi** (casque, cuirasse, jambières ; 300, 120 MF ; Légionite + Thorium lourd + Azerothium + essences), **Glaive en légionite** (300, 120 MF) [V2 FG + wow-professions].
- **Hyjal** : Aisarra Nightmeadow (20 plans Glory / Justice, 300) ; Pexmit : Miséricorde audacieuse (270, 10 po) [FG].
- **Silithus** : Vargus vend Clutchlord's et Goregasher's Grips/Support/Stompers (285-295) [FG].
- **Île de Zephras** : Vayn Moongaze, sets Azure/Cloudy Skyforged (50-60) ; Archmage Alvareaux (Alterac) et Sutara Plainstalker (Mulgore) : casques/épaulières Skyforged (175) [FG].
- **Désolace** (centaures) : Iron Morningstar (165), Hard Gold Gauntlet (175) [FG].
- **Butin** : Blessed Plate (8 plans liés, ~2 % sur monstres d'Azshara, Gorge des Vents brûlants, Gangrebois, Berceau-de-l'Hiver, Maleterres, Mont Hyjal) [1S] ; recettes 300 sans source : Azerothium Legplates, Depleted Thorium Sabatons, Evergreen Shield, Forest Defender's Axe, Greenhammer, Heavy Thorium Gauntlets, Ironwood Blade (Essence malléable + Légionite + Thorium lourd) ; Bagh Nakh, Breastplate of Salvation, Champion's Legplates (Légionite) ; Martyr's Legplates, Stalwart Helm, Stormcarver [V2 wiki + FG, source inconnue].
- Réputations Classic inchangées : Confrérie du thorium (Lokhtos, 14 plans Dark Iron), Aube d'argent (Dawnbringer, Girdle/Gloves of the Dawn), Zandalar (Bloodsoul, Darksoul), AQ20 (Andorov) [FG].

### 3.6 Forge : meilleures recettes
- Équipement : Glaive en légionite, set Thorium enrichi, plans Hyjal, Arcanite Reaper (Forge magistrale), sets MF pour l'équipement en montant (liés).
- Or : bâtonnets pour enchanteurs, pierres/silex, barres d'arcanite (via un alchimiste). Analyse de marge : farm-or.

### 3.7 Forge : hotfixes
- 10/11 : Silex à aiguiser grossier donne des points jusqu'à **90** (au lieu de 75) ; prix de revente marchand des armures fabriquées réduit [V2].
- 17/11 : la quête « The Old Ways » donne la recette Orcish War Leggings via un objet ; Bronze Mace lié quand équipé ; Writ Golden Scale Gauntlets corrigé [V2].
- 20/11 : forge et enclume de Toron Rockhoof (Summit of Eternity) utilisables [V2].
- 8/12 : coût des recettes de réputation réduit [V2].

---

## 4. Enchantement

### 4.1 Enchantement : changements Forever vs Classic
- 75 recettes nouvelles sur 227 [FG].
- **Granule de magie** [Mote of Magic] : nouveau composant 1-20, vendu seulement par les vendeurs d'enchantement (zones de départ : seulement Zephras et Tirisfal) ; Bâtonnet runique en cuivre = 1 Bâtonnet en cuivre + 1 Granule [V2 FG + wow-professions].
- Nouveaux enchantements bas niveau : Bracer et Chest - Inferior Stamina [V2].
- **Baguettes** : Novice's Practice Wand dès 1 ; Lesser et Greater Magic Wand avec puissance des sorts dès le niveau 5 [1S] ; Dreambough Wand (215), Lesser/Greater Eternal Wand (245/275), Torch of Light (300), **Baguette brillante** (275, 180 MF) [FG].
- **L'enchanteur fabrique des reliques** (librams, idoles, totems), des bâtons et des objets de main gauche : nouveauté totale [V2]. Exemples : Mystic Mushroom, Polished Driftwood Icon, Tenets of the Silver Hand (130, 45 MF) ; Bâton scintillant, Soulstaff, Orbe de clairvoyance mystique, Orb of Souls (140, 45 MF) ; Libram of Invocation, Talons of Wrath, Totem of Ancestral Protection, Dreamstaff, Radiant Staff, Truesilver Conduit, Twisting Essence Jar (210-220, 120 MF) ; **reliques 300** : Libram inébranlable, Idole des ours jumeaux, Totem d'urgence, Idole de rapidité, Libram of Infusion (source : objet, inconnue) ; Idole du Rêve, Libram de la sainte rapidité, Totem du tonnerre (240 MF) [FG]. Reliques 320 (raid ?) sans source : Idol of Feline Ferocity, Idol of Sidereal Wrath, Idol of Ursin Power, Libram of Righteousness/Sanctity/the Exorcist, Totem of Flowing Magma/Pyroclastic Thunder/Thunderous Strikes, Lodestone of Retaliation, Speedstone, Tear of the Dreamer, Enchanted Mushroom/Prayer Tome/Stopwatch/Totem, Ruby-Encrusted Broach [1S wiki].
- **Enchantements de collier** : Force, Puissance des sorts, Puissance de soins, Agilité, Déviation (210, 120 MF) [V2].
- Enchantements d'arme **Revelation, Recovery, Insight** (140, 45 MF) [V2].
- **Enchant Gloves - Lotus Claw** (295, Dala Fairmaw, Hyjal) : permet de récolter le Lotus mortifère au Mont Hyjal [V2 FG + farm-or].
- **Curios** Cœurs de la Montagne (Dormant / Frozen / Molten, 265, 240 MF ; Forge noire requise) [FG].
- Enchantements 300 nouveaux (240 MF) : 2H Mighty Healing Power, 2H Mighty Spell Power, **2H Spellblasting**, Bracer Greater Spellpower, Superior Deflection, Superior Intellect, Cloak Agility, Gloves Natural Power, Gloves Superior Strength, Off-Hand Wisdom [FG]. Sans source connue : Gloves Holy/Arcane Power, Off-Hand Excellent Spirit / Superior Intellect, Shield Critical Strike / Excellent Stamina, Bracer Superior Agility (295), 2H Grand Arcanist/Inquisitor/Crusader/Sorcerer (280). Butin : Enchant Cloak - Dodge, Scroll: Wrath of the Swarm. Vendeur : Sigil of Flowing Waters, Magnificant Trollshine, Enchant Shield - Law of Nature, Enchanted Repellent [1S wiki].
- **Désenchantement** dans la fenêtre des métiers (pas le grimoire) ; il donne des points de compétence surtout avant 20 [1S]. **Récupérateur arcanique** : meilleur désenchantement [V2].

### 4.2 Enchantement : maîtres
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Jhag (Orgrimmar), Malcomb Wynn (Fossoyeuse), Mot Dawnstrider (Pitons), Pa'zula (Sen'jin), Vance Undergloom (Brill) | Betty Quin (Hurlevent), Thonys Pillarstone (Forgefer), Lalina Summermoon (Darnassus), Alanna Raveneye (Teldrassil) | Zephras : Eaysaa Brightgust (Valanaar), Nasalanna Windsinger (Shen'dar) |
| Compagnon | Godan (Orgrimmar), Lavinia Crowe (Fossoyeuse), Teg Dawnstrider (Pitons) | Lucan Cordell (Hurlevent), Gimble Thistlefuzz (Forgefer), Taladan (Darnassus) | |
| Expert | **Hgarth**, Retraite du Roc-Soleil, Serres-Rocheuses (49.2, 57.2) | **Kitta Firewind**, Tour d'Azora, Elwynn (64.9, 70.7) ; Vanessa Sellers, Dalaran/Alterac (16.6, 62.6) ; Melanie Sable, Rives Claires [1S] | |
| Artisan | — | — | **Annora**, Uldaman (Terres ingrates), seule Artisan ; apparaît après avoir tué les monstres de sa zone ; entrée arrière ; groupe conseillé au niveau 35 ; ~12 po pour toutes ses recettes [V2 sur le lieu, 1S sur le reste] |

### 4.3 Enchantement : montée 1-300 recommandée
Route ForeverGuides [FG, bêta] (alternative wow-professions entre parenthèses [1S]) :
| Paliers | Recette | Nb | Composants |
|---|---|---|---|
| 1-2 | Bâtonnet runique en cuivre | 1 | 1 Bâtonnet en cuivre, 1 Granule de magie |
| 2-20 | Enchant Bracer - Inferior Stamina | 18 | 1 Granule |
| 20-70 | Enchant Chest - Inferior Stamina (ou Bracer - Minor Deflect, Essence de magie inférieure) | 50 | 1 Poussière étrange |
| 70-100 | Enchant Bracer - Minor Stamina | 30 | 2 Poussière étrange |
| 100-130 | Enchant Cloak - Minor Protection (+ Bâtonnet runique en argent à 109) | 41 | 2 Poussière étrange |
| 130-150 | Enchant Boots - Minor Stamina (formule) ou Bracer - Lesser Stamina (Poussière d'âme) | 20 | 4 Poussière étrange |
| 150-151 | Bâtonnet runique en or | 1 | Bâtonnet en or, Perle irisée, Essence astrale supérieure, Poussière d'âme |
| 151-165 | Huile de mana mineure (formule 30 pa) | 16 | 1 Poussière d'âme, 2 Graine d'érable, 1 Fiole plombée |
| 165-200 | Enchant Boots - Lesser Agility (ou 185-200 Bracer - Strength, Poussière de vision) | 47 | 1 Poussière d'âme |
| 200-201 | Bâtonnet runique en vrai-argent | 1 | Bâtonnet en vrai-argent, Perle noire, Essence mystique supérieure, Poussière de vision |
| 201-220 | Huile de sorcier inférieure (formule 40 pa) | 25 | 1 Poussière de vision, 2 Graine de Strangleronce, 1 Fiole plombée |
| 220-235 | Cloak - Greater Defense, Gloves - Agility, Boots - Stamina | 15 | 1-2 Poussière de vision |
| 235-250 | Enchant Chest - Superior Stamina (wow-prof : 225-250 Gloves - Agility ×37) | 20 | 3 Poussière de vision |
| 250-265 | Huile de mana inférieure (formule Kania, Silithus, 1 po) | 20 | 1 Poussière de rêve, 1 Lotus pourpre, 1 Fiole de cristal |
| 265-295 | Enchant Shield - Greater Stamina (formule **liée**, Mythrin'dir Darnassus / Daniel Bartlett Fossoyeuse, limitée) (wow-prof : 275-295 Huile de sorcier, 78 Poudre d'illusion) | 34 | 6 Poussière de rêve |
| 295-300 | Enchant Cloak - Superior Defense (Lorelae Wintersong, Reflet-de-Lune) + Bâtonnet runique en arcanite (même vendeuse, 2,2 po) | 5 | 8 Poudre d'illusion |
- Courses (wow-professions, ordre de grandeur) : 20 Granules, ~256 Poussière étrange, ~61 Poussière d'âme, ~68 Poussière de vision, ~104 Poussière de rêve, 26 Lotus pourpre, ~88 Poudre d'illusion, + bâtonnets fabriqués par un forgeron [1S].

### 4.4 Enchantement : recettes rares et où les obtenir
- **Limitées** [FG] : Bracer - Lesser Deflection (Micha Yance, Moulin-de-Tarren 48.9, 55.0 / Keena, Trépas-d'Orgrim 74.1, 32.7), Bracer - Deflection (Banalash, Pierrêche / Mythrin'dir, Darnassus), Shield - Greater Stamina, **Chest - Major Stamina** (Qia, Long-guet 61.2, 37.2), **Cloak - Superior Defense** et **Bâtonnet runique en arcanite** (Lorelae Wintersong, Reflet-de-Lune 48.2, 40.1).
- **Kania** (Fort cénarien, Silithus 52.0, 39.7) : Huile de mana inférieure 1 po, Huile de sorcier 2 po, Cloak - Greater Fire/Nature Resistance 10 po [FG].
- **Merchant's Favor** (Alynsia / Beneris) : 39-42 recettes (reliques, bâtons, colliers, enchantements 300, Baguette brillante). **Enchant Boots - Speed** (280, 180 MF) n'apparaît que chez **Beneris (Horde)** dans FG [1S] ; lié quand ramassé depuis le 16/11 [V2].
- **Hyjal** : Lotus Claw (Dala Fairmaw). Réputations Classic : Aube d'argent (Bracer Mana Regeneration 3 po, Healing Power 6 po), Grumegueule (Agility 2H et arme), Confrérie du thorium, Zandalar (Huiles brillantes). Centaures : Bracer - Lesser Agility (140), **Bracer - Lesser Healing Power** (205) [FG].

### 4.5 Enchantement : meilleures recettes
- Or : **reliques 300** (Libram inébranlable, Idole des ours jumeaux, Totem d'urgence, Idole de rapidité) très rentables d'après un outil de vendeur d'or, voir farm-or section 3 [1S]. Le désenchantement de l'abondance de verts est la base [D].
- Équipement : 2H Spellblasting / Mighty Spell Power, colliers, Bracer Superior Intellect, Lotus Claw pour farmer le Lotus mortifère.

### 4.6 Enchantement : hotfixes
- 10/11 : Récupérateur arcanique demande le **Bâtonnet runique en or** (au lieu du vrai-argent) et applique bien son bonus aux enchanteurs de bas niveau ; Boots/Bracer - Lesser Spirit donnent bien de l'Esprit (au lieu de Résistance) [V2].
- 16/11 : Formula: Enchant Boots - Speed (réputation) lié quand ramassé [1S, fil Blizzard].
- 25/11 : Revelation ne tire plus son proc pour chaque cible d'un sort de zone (une fois par vague) et n'affecte plus toute la durée des sorts canalisés [V2].
- 9/12 : Bracer - Lesser Deflection et Necklace - Deflection donnent bien +5 Défense (au lieu de +2) [V2].
- 11/12 : désenchanter un objet de raid fabriqué **ne donne plus d'Essence malléable de la nature** [V2].

---

## 5. Ingénierie (gnome, gobelin)

### 5.1 Ingénierie : changements Forever vs Classic
- 77 recettes nouvelles sur 247 [FG]. Nouvelle gamme **SAF-T** et **EZ-Thro** de 25 à 300 (bombes, dynamites, grenades, pièces, transporteurs) **utilisable par tous**, donc l'ingénieur fabrique pour les autres [1S]. Nombreuses sacoches de bombes (Satchel of Copper/Bronze/Iron/Dark Iron Bombs).
- Lunettes pour chaque type d'armure : Bent (cuir), Dented (plaques), Floppy (tissu), Stuckbutton (maille) (200, 180 MF) ; ceintures-gadgets Clanking Cord, Gizmo Girdle, Whimsical Waistwrap (175, 180 MF) [FG].
- Outils et gadgets nouveaux : **Couteau de l'armée gnome** [Gnomish Army Knife] (250, 270 MF ; outil multi-métiers [D]), **Cape d'urgence de terrain** (225, 270 MF), **Plumerang** [Loot-A-Rang] (275, 270 MF), Compact Critter Carrier (225), SAF-T Disposable Parachute (250), **Planeur gobelin ultraléger**, **Camoufleur 52** [Stealthman 52], **Pouletisateur gnome** (300, 360 MF), Ultrasafe Rechargeable Battery (300, 360 MF ; Pechblende + Lotus mortifère) [FG].
- Transport à 300 : **Transporteur dimensionnel vers le mont Hyjal** (Pexmit, 10 po), EZ and SAF Field Transporter: Mt. Hyjal, EZ-Thro Field Transporter: Gadgetzan, SAF-T Emergency Ripper: Everlook, SAF-T Teleport, SAF-T Nitro Boosts [FG].
- Fin de jeu (Établi d'anarchiste) : Hyper Deluxe Sniper Rifle Mk XVII, SAF-T Ultra Precision Scope, Swiftfeather Arrow, Swiftstrike Shot (300) [FG].
- **Tamis à sel** [Salt Shaker] fabriqué par l'ingénieur 250, non lié : c'est l'outil du travail du cuir [1S Kami-Labs].
- Gnome : plus de +15 en Ingénierie [V2].

### 5.2 Ingénierie : maîtres
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Thund (Orgrimmar, Vallée de l'Honneur), Graham Van Talen (Fossoyeuse), Mukdrak (Razor Hill), Twizwick Sprocketgrind (Mulgore, difficile d'accès) | Sprite Jumpsprocket (Hurlevent), Jemma Quikswitch (Forgefer), Bronk Guzzlegear (Dépôt de Steelgrill), Jenna Lemkenilli (Auberdine) | Zephras : Strange Hermit (Shadowgale Forest) |
| Compagnon | Nogg (Orgrimmar), Franklin Lloyd (Fossoyeuse) | Lilliam Sparkspindle (Hurlevent), Trixie Quikswitch (Forgefer), Finbus Geargrind (Bois de la Pénombre) | |
| Expert | **Roxxik**, Orgrimmar (76.2, 25.2) | **Springspindle Fizzlegear**, Forgefer (68.5, 43.5) | |
| Artisan | — | — | **Buzzek Bracketswing**, Gadgetzan (52.3, 27.7) [V2] ; Kaylaena Springwhisper, Mont Hyjal [1S] |
- La Bombe explosive (238) s'apprend chez l'Artisan, pas l'Expert [1S].

### 5.3 Ingénierie : montée 1-300 recommandée
Route ForeverGuides [FG, bêta] (wow-professions [1S] proche, avec Big Bronze Bomb 145-170 et Obus en thorium 285-300) :
| Paliers | Recette | Nb | Composants |
|---|---|---|---|
| 1-30 | Poudre d'explosion basique | 60 | 1 Pierre brute (tout garder) |
| 30-50 | Poignée de boulons en cuivre | 30 | 1 Barre de cuivre (garder) |
| 50-51 | Clé plate [Arclight Spanner] | 1 | 6 Cuivre (outil à garder) |
| 51-75 | Bombe grossière en cuivre | 30 | 1 Cuivre, 1 Boulons, 2 Poudre basique, 1 Lin |
| 75-90 | Poudre d'explosion grossière | 60 | 1 Pierre grossière |
| 90-100 | Dynamite grossière | 20 | 3 Poudre grossière, 1 Lin |
| 100-105 | Contact en argent | 5 | 1 Argent (ou Flying Tiger Goggles) |
| 105-125 | Tube en bronze | 25 | 2 Bronze, 1 Flux faible |
| 125-135 | Lunette standard | 10 | 1 Tube en bronze, 1 Agate mousse |
| 135-140 | Poudre d'explosion majeure | 30 | 1 Pierre lourde (garder pour les moutons) |
| 140-150 | Bidule bourdonnant en bronze | 17 | 2 Bronze, 1 Laine |
| 150-160 | Structure en bronze | 15 | 2 Bronze, 1 Cuir moyen, 1 Laine |
| 160-175 | Mouton explosif | 15 | Structure, Bidule, 2 Poudre majeure, 2 Laine (en garder 5 pour la spé gobeline) |
| 175-194 | Poudre noire solide | 60 | 2 Pierres solides |
| 194-195 | Micro-ajusteur gyromatique | 2 | 4 Acier |
| 195-200 | Tube en mithril | 6 | 3 Mithril |
| 200-215 | Déclencheur instable | 20 | 1 Mithril, 1 Tisse-mage, 1 Poudre solide |
| 215-238 | Caisse en mithril | 40 | 3 Mithril |
| 238-250 | Bombe explosive | 20 | 2 Caisses, 1 Déclencheur, 2 Poudre solide |
| 250-260 | Poudre d'explosion dense | 30 | 2 Pierres denses |
| 260-285 | Rouage en thorium (schéma Sovik, Orgrimmar 75.5, 25.4 / Gearcutter Cogspinner, Forgefer 67.8, 42.5 ; 1,2 po, **limité**) | 35 | 3 Thorium, 1 Étoffe runique |
| 285-300 | Tube en thorium (schéma **lié**, Xizzer Fizzbolt, Long-guet 60.8, 38.6, ou Kor'gar, Rives Claires 77.0, 51.6 ; 1,6 po, limité) ou Obus en thorium (schéma HV) | 20 | 6 Thorium |
- Pour seulement les points Legacy de 150 : 36 Pierres lourdes et 90 Barres de bronze suffisent [1S].

### 5.4 Ingénierie : spécialisations gnome / gobelin
FR : **Ingénierie des gnomes** / **Ingénierie des gobelins** (libellés client). Sources : Warcraft Tavern [1S] sauf mention.
- Conditions : **niveau 30 et Ingénierie 200** [V2].
- Quête de départ chez Tinkerwiz (Tarides 62.7, 36.3), Lilliam Sparkspindle (Hurlevent 54.8, 7.6), Springspindle Fizzlegear (Forgefer 68.5, 43.5) ou Graham Van Talen (Fossoyeuse 75.6, 74.6).
- **Gnome** : serment chez Tinkmaster Overspark (Forgefer 69.6, 50.3, Alliance) ou **Oglethorpe Obnoticus (Baie-du-Butin 28.4, 76.4, Horde)** ; « Show Your Work » : 6 Tubes en mithril, 1 Lunette précise, 2 Mannequins de cible perfectionnés.
- **Gobelin** : serment chez **Nixx Sprocketspring (Gadgetzan 52.5, 27.3)** ; « Show Your Work » : 20 Grosses bombes en fer, 20 Dynamites solides, 5 Moutons explosifs.
- **Nouveauté Forever : renouvellement toutes les 2 semaines pour 2 po** chez le maître (gnome : Oglethorpe ou Tinkmaster ; gobelin : Nixx ou Vazario Linkgrease, Cabestan 62.6, 36.2). Le **Renewal Gift** peut contenir : gnome = Caisse/Tube en mithril, Déclencheur instable, schémas Catseye Ultra Goggles, Lil' Smoky, Parachute Cloak ; gobelin = Grosse bombe en fer, Bombe explosive, Mithril Frag Bomb, schémas Goblin Land Mine, Large Seaforium Charge, Pet Bombling. Hotfix 23/11 : les Renewal Gifts n'apparaissent plus « cassés ».
- Schémas exclusifs gnome : Gnomish Mind Control Cap, Gnomish Goggles, Gnomish Rocket Boots, Gnomish Harm Prevention Belt, Ultrasafe Transporter: Gadgetzan, World Enlarger, Gnomish Death Ray, **Coq de combat gnome**, Gnomish Net-o-Matic Projector, Gnomish Shrink Ray, Lil' Smoky, Plans: Inlaid Mithril Cylinder.
- Schémas exclusifs gobelin : Goblin Rocket Helmet, Goblin Construction Helmet, Goblin Mining Helmet, Goblin Rocket Boots, Dimensional Ripper - Everlook, Goblin Dragon Gun, Goblin Bomb Dispenser, Goblin Mortar (+ The Mortar: Reloaded), The Big One, Goblin Sapper Charge, Pet Bombling, Recipe: Goblin Rocket Fuel.
- Seuls 3 objets exigent la spé pour **l'utiliser** : Ultrasafe Transporter: Gadgetzan, World Enlarger (gnome), Dimensional Ripper - Everlook (gobelin). Les objets liés demandent la spé seulement pour les fabriquer. Le racial gnome réduit l'échec des gadgets [V2].
- Changer de spé = désapprendre l'ingénierie. Second choix : lire *Soothsaying for Dummies* (maison au nord de Steamwheedle Port, 65.4, 18.6) à 200.
- FG ne marque que 3 recettes comme spécialisées (World Enlarger, Alarm-O-Bot, Goblin Jumper Cables XL) : données incomplètes [≠].

### 5.5 Ingénierie : recettes rares et où les obtenir
- **Limitées** [FG] : feux d'artifice (150), Ice Deflector (Rizz Loosebolt, Alterac), Goblin Jumper Cables (Kzixx, Zixil, Veenix), Accurate Scope et Truesilver Transformer (Mazk Snipeshot, Baie-du-Butin), **Mechanical Dragonling** (Gnaz Blunderflame, Strangleronce 51.0, 35.2), Gnomish Cloaking Device (Zan Shivsproket, Alterac 86.0, 80.0), EZ-Thro Dynamite II (Blizrik Buckshot, Gadgetzan ; Fizzix Boomshot, Rives Claires), Deadly Scope (Knaz Blunderflame / Yuka Screwspigot), Deepdive Helmet (Jubie Gadgetspring, Azshara), Mithril Mechanical Dragonling (Ruppo Zipcoil, Hinterlands), **Xizzer Fizzbolt** (Long-guet 60.8, 38.6) : Gyrofreeze Ice Reflector (revendu depuis le 8/12), Masterwork Target Dummy, Thorium Tube, Powerful Seaforium Charge, Delicate Arcanite Converter.
- **Merchant's Favor** (Fritz Fizzle / Fizzlefuse) : 26-28 schémas SAF-T/EZ-Thro, lunettes, gadgets, transporteurs (45 à 360 MF).
- **Centaures** (Désolace) : Hoof-Shaped Foot Pedal (140), Centaur Banner Deployment Device (190) [FG].

### 5.6 Ingénierie : meilleures recettes
- Utilitaire : Transporteur vers Hyjal, Planeur gobelin, Cape d'urgence, Plumerang, Couteau de l'armée gnome, bombes SAF-T pour tous ; réparations et composants au camp (robots).
- PvP : Grenades en thorium (260), gadgets gnomes/gobelins.
- Or : Tamis à sel à vendre aux travailleurs du cuir [D] ; marges : farm-or.

### 5.7 Ingénierie : hotfixes
- 10/11 : prix marchand des Grenades en fer 5 pa → 1 pa 25 pc ; Swiftstrike Shot et Swiftfeather Arrow **non liés** [V2].
- 23/11 : Renewal Gifts gnome/gobelin corrigés ; « The Mortar: Reloaded » s'apprend avec Goblin Mortar [V2].
- 1/12 : SAF-T Tabs et SAF-T Copper Bomb demandent de l'étoffe de lin (au lieu d'une Cape en lin) [V2].
- 8/12 : Schematic: Gyrofreeze Ice Reflector de nouveau en vente chez Xizzer Fizzbolt [V2].

---

## 6. Travail du cuir

### 6.1 Travail du cuir : changements Forever vs Classic
- **270 recettes nouvelles sur 512** [FG] : nombreuses pièces liées quand ramassées, quelques recettes de Season of Discovery [1S wiki].
- **Spécialisation obligatoire à 225 pour continuer vers 300** [1S Warcraft Tavern] ; niveau 40 [1S wow-professions]. **Résistances retirées** des pièces de spécialisation [1S].
- Dragonscale par rôle : vert = soigneur, bleu = lanceur de sorts, noir = dégâts physiques [1S].
- **Renforts d'armure Forever** : Forceful (physique) / Mystic (lanceurs) en Medium (80), Heavy (135), Thick (185), Rugged (235) ; Wild Leather Armor Kit (300) [V2].
- Sets Merchant's Favor : Brawler's, Defender's, Stormrider's, Totemic, Trapper's, Wisdom's (60-125, 30 MF) ; Mender's, Prowler's, Skirmisher's, Skulker's, Skycaller's, Stalker's, Warden's en cuir et maille (150-250, 60-90 MF) [FG].
- **Râtelier de tannage** requis pour 48 recettes (dès 125) ; **Machine à coudre** requise pour 91 recettes (dont Devilsaur Leggings, Living Breastplate, Stormshroud Gloves, Timbermaw) [FG]. Personne ne peut poser une Machine à coudre avant 300, même achetée [1S].
- **Sel de Fonderoc raffiné** via Tamis à sel (250, 71 h) : composant des Peaux robustes traitées [V2].
- **Cuir / Peau / Écaille immaculés** dans 126 / 46 / 16 recettes [V2].
- Sacs : Light Leather Reagent Bag (30, Saenorion, Darnassus) [FG].
- Molten (Molten Belt, Molten Helm) : absents selon Warcraft Tavern, présents chez Lokhtos selon FG [≠].

### 6.2 Travail du cuir : maîtres
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Kamari (Orgrimmar), Dan Golthas (Fossoyeuse), Mak (Pitons), Chaw Stronghide (Sabot-de-Sang), Shelene Rhobart (Tirisfal) | Randal Worth (Hurlevent), Gretta Finespindle (Forgefer), Darianna (Darnassus), Adele Fielder (Elwynn), Nadyia Maneweaver (Teldrassil) | Zephras : Emerii Tallgust (Valanaar), Indari Sunseam (Shen'dar) |
| Compagnon | Karolek (Orgrimmar), Arthur Moore (Fossoyeuse), Tarn (Pitons) | Simon Tanner (Hurlevent), Fimble Finespindle (Forgefer), Faldron (Darnassus) | Emerii Tallgust |
| Expert | **Una**, Les Pitons-du-Tonnerre (41.5, 42.6) | **Telonis**, Darnassus (64.4, 21.5) ; Caryssia Moonhunter, Féralas (89.4, 46.6), tous rangs [FG] | |
| Artisan | **Hahrana Ironhide**, Camp Mojache, Féralas (74.4, 43.1) | **Drakk Stonehand**, Nid-de-l'Aigle, Hinterlands (13.4, 43.5) | |

### 6.3 Travail du cuir : montée 1-300 recommandée
Route ForeverGuides [FG, bêta] :
| Paliers | Recette | Nb | Composants |
|---|---|---|---|
| 1-30 | Cuir léger (à partir de Restes de cuir abîmés) | 33 | 3 Restes |
| 30-45 | Renfort d'armure léger | 24 | 1 Cuir léger |
| 45-75 | Gants en cuir estampé | 31 | 3 Cuir léger, 2 Fil grossier |
| 75-80 | Cuir moyen | 8 | 4 Cuir léger |
| 80-90 | Peau moyenne traitée (garder les 25) | 10 | 1 Peau moyenne, 1 Sel |
| 90-100 | Ceinture élégante en cuir | 19 | 6 Cuir léger, 2 Fil grossier |
| 100-115 | Cape noire en cuir | 16 | 8 Cuir moyen, 1 Fil fin, 1 Teinture grise |
| 115-125 | Ceinture noire en cuir | 10 | 1 Ceinture élégante, 1 Peau moyenne traitée, 2 Fil fin, 1 Teinture grise |
| 125-130 | Cuir lourd | 7 | 5 Cuir moyen |
| 130-140 | Peau lourde traitée | 20 | 1 Peau lourde, 3 Sel |
| 140-155 | Gants d'homme des collines en cuir | 20 | 14 Cuir moyen, 4 Fil fin |
| 155-165 | Epaulières barbares | 10 | 8 Cuir lourd, 1 Peau lourde traitée, 2 Fil fin |
| 165-195 | Gants de gardien | 36 | 4 Cuir lourd, 1 Peau lourde traitée, 1 Fil de soie |
| 195-210 | Bandeau de la nuit | 21 | 5 Cuir épais, 2 Fil de soie |
| 210-225 | Pantalon de la nuit | 15 | 14 Cuir épais, 4 Fil de soie |
| 225-235 | Bottes de la nuit | 12 | 16 Cuir épais, 2 Fil de soie épais |
| 235-265 | Gantelets corrompus en cuir (Leonard Porter, Maleterres de l'Ouest 43.1, 84.3 / Werg Thickblade, Tirisfal 83.3, 69.7 ; 1,2 po, **lié et limité**) | 36 | 8 Cuir robuste, 1 Teinture noire, 1 Fil runique |
| 265-300 | Bandeau runique en cuir (Jase Farlane, Chapelle de l'Espoir de Lumière 70.9, 48.1 ; 2,2 po, limité) | 53 | 14 Cuir robuste, 10 Étoffe runique, 1 Fil runique |
- Alternatives : 285-300 Epaulières en écailles de scorpide épaisses, Wicked Leather Armor ou Tooled Leather Pants [FG] ; wow-professions [1S] : **235-265 Chaussures en suédine bleue** (recette HV, sorts propres à Forever), 205-235 Pantalon de la nuit ×36, Barbaric Harness 175-185.

### 6.4 Travail du cuir : spécialisations
- FR (client) : **Travail du cuir d'écailles de dragon**, **Travail du cuir élémentaire**, **Travail du cuir tribal**.
- Quêtes Forever : non documentées. En Classic : Peter Galen (Azshara, écailles de dragon), Brumn Winterhoof (Hautes-terres d'Arathi, élémentaire), Caryssia Moonhunter (Féralas, tribal) [Classic].
- Recettes réservées [FG] : Écailles de dragon 11 (Green/Blue/Black/Red Dragonscale, Black Dragonscale Boots, Chromatic Cloak/Gauntlets) ; Élémentaire 15 (Living, Volcanic, Stormshroud, Storm Gauntlets, Invulnerable Mail, Molten Belt/Helm, Shifting Cloak) ; Tribal 19 (Chimeric, Ironfeather, Wildthorn Mail, Frostsaber, Warbear, Devilsaur Gauntlets/Leggings, Helm of the Great Chief, Corehound, Hide of the Wild). Seul le tribal apprend le Chimeric Vest [1S].

### 6.5 Travail du cuir : recettes rares et où les obtenir
- **Limitées** [FG] : Gem-studded Leather Belt et Shadowskin Gloves (Rikqiz, Baie-du-Butin), Murloc Scale Bracers, Green Whelp Bracers, Turtle Scale Gloves, Nightscape Shoulders (Jangdor Swiftstrider, Camp Mojache / Nioma, Hinterlands / Pratt McGrubben, Plumelune), Green Dragonscale Breastplate (Masat T'andr, Marais des Chagrins 26.5, 31.5), Chimeric Gloves et **Blue Dragonscale Breastplate** (Blimo Gadgetspring, Azshara 45.2, 90.8), Living Shoulders, Ironfeather Shoulders (Gigget Zipcoil), Frostsaber Boots (Qia), **Stormshroud Pants** (Leonard Porter / Werg Thickblade ; revendu depuis le 8/12), Heavy Scorpid Bracers/Helm (Zannok Hidepiercer, Silithus 82.0, 17.7), **Devilsaur Gauntlets** (Nergal, Un'Goro 43.3, 7.7), Runic Leather Headband.
- **Merchant's Favor** (Daniel Stitchsong / Pawani) : 81 patrons (sets, renforts Thick/Rugged).
- **Hyjal** : Aisarra Nightmeadow 36 patrons 300 (Grimstitch, Grovekeeper, Spiritcaller) ; Pexmit : Tooled Leather Armor (255), Supple Scorpid Vest (270) [FG].
- **Silithus 285-295** : Bileblister, Broodwatcher's, Hivethrasher's, Scalegut (griffes, ceintures, bottes), « vendeur » [1S wiki].
- Sans source : Blue Suede Bracers/Hat, Tooled Leather Epaulets/Pants, Charged/Supple Scorpid Boots/Sabatons, Winter Boots, Elderwild Pants/Waistcord, Eternity Pauldrons, Mourning Handguards, Outlaw's Collar, Tranquil Wristguards [1S wiki].
- Zephras (Vayn Moongaze) : 24 patrons Gustwoven/Windraveled (50-60) ; Oma Finespindle (Forgefer) : ceintures de rôle (150) [FG].
- Réputations Classic : Grumegueule (Timbermaw), Aube d'argent (Dawn Treaders, Golden Mantle of the Dawn), Confrérie du thorium (Corehound, Lava/Molten), Zandalar (Blood Tiger, Primal Batskin) [FG].

### 6.6 Travail du cuir : meilleures recettes
- Or : recharge du Sel de Fonderoc raffiné ; Timbermaw Tunic, Living Crown, Stormshroud Armor, Gantelets en écailles de dragon vert (marges dans farm-or) [1S].
- Équipement : Devilsaur (tribal), sets Hyjal, renforts Rugged Forceful/Mystic.

### 6.7 Travail du cuir : hotfixes
- 6/11 : Râtelier de tannage requis à **125** (au lieu de 140), points de compétence abaissés de 15 [V2].
- 10/11 : prix de revente marchand des armures fabriquées réduit [V2].
- 23/11 : Pattern: Centaur Hoofwarmers apprenable [V2].
- 8/12 : Pattern: Stormshroud Pants de nouveau chez Leonard Porter et Werg Thickblade ; coût des recettes de réputation réduit [V2].

---

## 7. Couture

### 7.1 Couture : changements Forever vs Classic
- 178 recettes nouvelles sur 417 [FG]. **Pas de spécialisation** (comme Classic) [V2 : aucune source, aucun marqueur FG].
- **Étoffe lunaire dès 230** (250 en Classic), recharge **95 h**, au **Puits de lune**, recette Qia (Long-guet, 2 po) [V2].
- **Sacs plus chers et revus** (11/11) : Sac rouge en tisse-mage 5 rouleaux, **14 cases** ; Green Silk Pack 5 rouleaux, 12 cases ; Black Silk Pack 6 rouleaux, 12 cases ; Green et Red Woolen Bag 5 rouleaux, 10 cases [V2].
- **Sacs de composants** (emplacement dédié) : Linen (5), Woolen (70), Silk (125, centaures), **Mageweave (190, 60 MF)**, **Runecloth Reagent Bag (215, 60 MF)**, **Sac de composants en étoffe lunaire** (255, Dala Fairmaw), **Sac de composants sans fond** (300, Cuirs/Peaux/Écailles immaculés) [FG].
- Sets Merchant's Favor : Flame, Pearly, Pristine, Shadow, Shining, Silky (60-125, 30 MF) ; Handwraps, Nether- shoulders/cuffs, Waistcords, Sandals (165-235, 60-90 MF) [FG].
- **Rouet** requis pour 74 recettes (dès 125) ; **Métier à tisser** pour 43 (dès 285 : Runed Stygian, Swarmtender/Venomspew, Argent Shoulders, Mantle of the Timbermaw, Belt/Robe of the Archmage, Robe of the Void, Habit de vraie foi, Bottomless Bag, tout l'Hyjal). Le Métier à tisser ne se fabrique qu'à 300 : il faut un camp où un couturier l'a posé [V2].
- Bannière de faction (camp, 20) : buff d'Esprit [V2].

### 7.2 Couture : maîtres
| Rang | Horde | Alliance | Neutre |
|---|---|---|---|
| Apprenti | Snang (Orgrimmar), Victor Ward (Fossoyeuse), Vhan (Pitons) | Lawrence Schneider (Hurlevent), Uthrar Threx (Forgefer), Trianna (Darnassus) | Zephras : Othesia Evengale (Valanaar), Taleen Shimmerthread (Shen'dar) |
| Compagnon | Magar (Orgrimmar), Rhiannon Davis (Fossoyeuse), Tepa (Pitons) | Sellandus (Hurlevent), Jormund Stonebrow (Forgefer), Me'lynn (Darnassus) | |
| Expert | **Josef Gregorian**, Fossoyeuse (70.8, 30.7) | **Georgio Bolero**, Hurlevent (53.1, 81.3) ; Charles Worth, Alterac (17.6, 60.2) [FG] | |
| Artisan | **Daryl Stack**, Moulin-de-Tarren (63.7, 20.8), tous rangs | **Timothy Worthington**, Theramore (66.2, 51.8), tous rangs | |
- Fil runique : vendeur ; l'Alliance ne peut pas l'acheter à Theramore, le prendre avant [1S].

### 7.3 Couture : montée 1-300 recommandée
Route ForeverGuides [FG, bêta] :
| Paliers | Recette | Nb | Composants |
|---|---|---|---|
| 1-30 | Rouleau d'étoffe en lin | 30 | 2 Lin |
| 30-55 | Ceinture en lin | 28 | 1 Rouleau de lin, 1 Fil grossier |
| 55-80 | Rouleau d'étoffe de laine | 45 | 3 Laine |
| 80-95 | Cape en laine | 22 | 1 Rouleau de laine, 1 Fil fin |
| 95-100 | Épaulières à double couture en laine | 5 | 3 Rouleaux de laine, 2 Fil fin |
| 100-120 | Rouleau d'étoffe de soie | 54 | 4 Soie |
| 120-140 | Gants de méditation | 29 | 4 Rouleaux de laine, 3 Fil fin, 1 Elixir de Sagesse |
| 140-150 | Rouleau de tisse-mage | 23 | 5 Tisse-mage |
| 150-170 | Gilet cramoisi en soie | 20 | 4 Rouleaux de soie, 2 Teinture rouge, 2 Fil fin |
| 170-190 | Culotte cramoisie en soie | 26 | 4 Rouleaux de soie, 2 Teinture rouge, 2 Fil de soie |
| 190-215 | Gants noirs en tisse-mage | 38 | 2 Rouleaux de tisse-mage, 2 Fil de soie épais |
| 215-225 | Sac en tisse-mage | 26 | 4 Rouleaux de tisse-mage, 2 Fil de soie |
| 225-240 | Ceinture en étoffe runique (225 dans Forever) | 24 | 3 Rouleaux d'étoffe runique, 1 Fil runique |
| 240-265 | Gants en étoffe runique (Qia, 1,6 po, lié, limité) | 43 | 4 Rouleaux runiques, 4 Cuir robuste, 1 Fil runique |
| 265-290 | Crispins en étoffe runique (Pexmit, Hyjal ; ou quête Horde « Threading a Solution », Kal'tinzan, Elderwild, niv. 54) | 60 | 5 Rouleaux runiques, 1 Soie d'araignée de Fer, 1 Fil runique |
| 290-300 | Bottes en étoffe lunaire (quête « Sacred Cloth », Meilosh, Grumegueule Amical, +2 Étoffes lunaires) | 15 | 6 Rouleaux runiques, 4 Étoffe lunaire, 2 Perle noire, 1 Fil runique |
- Alternative FG : 225-250 Sac de composants en étoffe runique ×40 (60 MF, lié).
- Route wow-professions [1S, ≠] : 125-140 Small Silk Pack ×15 ; 185-200 Black Mageweave Leggings ; 215-225 **Sac rouge en tisse-mage** ×17 (préféré : utile) ; 250-280 Crispins ×39 ; 280-300 Runecloth Shoulders ou Wizardweave Turban (HV). Cercle cénarien (Mishta, Silithus) : 285-290 Gloves (Amical), 290-295 Cord (Honoré), 295-300 Footpads (Honoré).

### 7.4 Couture : recettes rares et où les obtenir
- **Limitées** [FG] : Icy Cloak (Micha Yance / Ghok'kah), Black Swashbuckler's Shirt (Narkk, Baie-du-Butin), Crimson Silk Robe (Vizzklick, Gadgetzan), Orange Martial Shirt, Lavender et Pink Mageweave Shirt, Tuxedo Shirt, Admiral's Hat (Cowardly Crosby, Strangleronce 27.0, 82.5), **Runecloth Robe / Cloak / Boots** (Darnall, Reflet-de-Lune 51.5, 33.2), **Runecloth Bag et Runecloth Gloves** (Qia), **Felcloth Pants** (Lorelae Wintersong).
- Non limités : **Étoffe lunaire** (Qia, 2 po), Sac d'herbes cénarien (Mishta, 2 po ; visible depuis le 7/12), Enchanted Runecloth Bag (Kania), Soul Pouch (Vizzklick), **Sacoche de Cénarius** (Mishta, 5 po), Sylvan Crown/Shoulders/Vest (Mishta, 5 po), Gaea's Embrace (9 po) [FG].
- **Silithus** (Mishta, Cercle cénarien) : **Swarmtender's** et **Venomspew** Gloves/Cord/Footpads (285-295) ; Souliers de couve-colonie (Swarmtender's Footpads) cités comme très rentables (farm-or) [1S].
- **Hyjal** : Aisarra Nightmeadow 16 patrons (Conviction, Demonheart, Manaflare) ; Pexmit : Crispins ; Dala Fairmaw : Sac de composants en étoffe lunaire [FG].
- **Essence malléable** (source inconnue) : Cloak of Earth and Sky, Fel Cape, Mana-infused Cord, Rime-encrusted Boots, Robes of Fiery Devastation (300) [FG].
- Réputations Classic : Aube d'argent, Grumegueule, Confrérie du thorium (Flarecore), Zandalar (Bloodvine), Shen'dralar (Robe en étoffe lunaire) [FG].

### 7.5 Couture : meilleures recettes
- Or : **Étoffe lunaire** (recharge 95 h ; marge dans farm-or), sacs, Swarmtender's Footpads. Ne pas refaire l'analyse.
- Équipement : Bloodvine, Flarecore, sets Hyjal, Habit de vraie foi / Robe de l'archimage (Métier à tisser requis).

### 7.6 Couture : hotfixes
- 11/11 : sacs revus (voir 7.1) [V2].
- 10/11 : prix de revente marchand des armures fabriquées réduit [V2].
- 7/12 : Pattern: Cenarion Herb Bag visible chez Mishta [V2].
- 8/12 : **Mooncloth Boots** s'apprend en finissant « Sacred Cloth » ; si la recette manque, parler à **Meilosh avec Couture > 240** pour la réapprendre ; correctif des caisses de Laine/Soie/Tisse-mage/Étoffe runique (Waylaid Crates) [V2].

---

## 8. Joaillerie et Calligraphie : absentes de Forever

- **N'existent pas dans Forever** [V2 : Warcraft Tavern liste 6 métiers d'artisanat + 2 secondaires ; commentaire de lecteur « Jewelcrafting won't exist » ; les données du client (ForeverGuides) ne connaissent que 12 métiers : alchimie, forge, cuisine, enchantement, ingénierie, secourisme, pêche, herboristerie, travail du cuir, minage, dépeçage, couture].
- Les gemmes restent des composants (Forge, Ingénierie, Enchantement) ; les reliques sont faites par l'Enchantement (section 4.1).

---

## 9. Hotfixes métiers : chronologie complète (5/11 → 14/12/2026)

| Date | Changement |
|---|---|
| 5/11 | Vendeurs de fournitures de Zephras vendent les sacs de métier apprenti |
| 6/11 | Râtelier de tannage 140 → 125 |
| 9/11 | Waylaid Crates et Craftsman's Writs tombent de nouveau en donjon ; Pouch of Violet Dust prolonge bien le bonus de camp |
| 10/11 | Élixir des arcanes mineur 5 pc ; recette Holy Power renommée ; Silex grossier jusqu'à 90 ; Kit feu de camp compagnon : Cuisine 90 ; Récupérateur arcanique = Bâtonnet runique en or + bonus bas niveau ; Lesser Spirit corrigés ; Grenade en fer moins chère ; munitions Swift non liées ; revente des armures fabriquées réduite |
| 11/11 | Sacs de couture : plus de rouleaux, plus de cases |
| 16/11 | Fishing Rack ; Formula: Enchant Boots - Speed liée quand ramassée |
| 17/11 | The Old Ways → Orcish War Leggings ; Bronze Mace lié quand équipé ; Writ Golden Scale Gauntlets ; Cozy Sleeping Bag |
| 19/11 | Seed Hybridizer réactivé (échec possible, graines Scarce interdites) |
| 20/11 | Forge de Toron Rockhoof (Summit of Eternity) utilisable |
| 23/11 | Renewal Gifts gnome/gobelin ; Mortar: Reloaded ; Centaur Hoofwarmers |
| 25/11 | Revelation : un proc par vague, pas toute la canalisation |
| 1/12 | SAF-T Tabs / SAF-T Copper Bomb : étoffe de lin |
| 7/12 | Cenarion Herb Bag visible ; patch caché : composants d'objets de camp à ~50 pa (farm-or) |
| 8/12 | **Recettes de réputation moins chères** ; Writs uniques et mieux payés ; Gyrofreeze et Stormshroud Pants revendus ; Mooncloth Boots via « Sacred Cloth » |
| 9/12 | Lesser Deflection / Necklace Deflection +5 Défense |
| 11/12 | **Alchimie** : 4 flacons et ~21 élixirs/potions moins chers, élixirs 1 h ; DE d'objets de raid fabriqués sans Essence malléable ; caisses Undermine améliorées |
| 14/12 | Rien sur les métiers |
Source : fil Blizzard « WoW: Forever Hotfixes » [V2 avec Warcraft Tavern pour le 8/12 et le 11/12 ; 1S sinon].

---

## 10. Contradictions et points non vérifiés

- **Techniques** : le mot n'existe sur le wiki que pour la récolte ; aucune « technique » d'artisanat trouvée [D].
- **Essence malléable de la nature** : source (raid ? Hyjal ?) non trouvée ; elle bloque ~97 recettes. À vérifier en jeu ou sur Wowhead Forever.
- **Aisarra Nightmeadow, Dala Fairmaw, Pexmit** : prix, réputation requise et position exacte (sauf Dala 21.0, 78.6) non trouvés.
- **Spécialisations de Forge et de Travail du cuir** : les guides recopient les quêtes de Classic ; un joueur rapporte une spécialisation donnée automatiquement. Warcraft Tavern dit la spé du cuir **obligatoire** à 225 pour continuer (non confirmé ailleurs) [≠].
- **Molten Belt/Helm** : absents (Warcraft Tavern, bêta) vs vendus par Lokhtos (FG, 11/11) [≠].
- **Arcanite / Légionite** : recharge commune ou séparée non tranchée [≠]. Source de la recette Légionite : butin (wiki, farm-or) vs inconnue (FG).
- **Dedicated Study** : « 3 essences » vs « 2-4 essences, 23 h » [≠].
- **Routes 1-300** : ForeverGuides vient de la bêta (2/10) ; wow-professions diffère après 195 (alchimie) et au milieu (forge, cuir, couture). Les deux sont indicatives.
- **Composants** des recettes de réputation et de Merchant's Favor : listes du 11/11, **avant** la baisse du 8/12.
- **Bartering, Performance Bonus** : effets non trouvés ; noms FR des talents Legacy non trouvés.
- **Kaylaena Springwhisper** (Artisan ingénierie, Hyjal), **Master Mycologist Shurome** (Artisan alchimie, Gangrebois), **Melanie Sable** (Expert enchantement, Rives Claires) : une seule source chacun.
- Plans des objets de camp de palier 3 (Ras Frostwhisper, Argelmach, Nanaya, Ezra Grimm, Vectus, Anastari) : une seule source (wow-professions) ; cohérents avec leurs composants [D].
- Recettes de raid 315-320 (alchimie, enchantement) : listées par le wiki sans source.
- Noms FR des herbes et minerais Classic : usuels, non revérifiés un par un dans le client [Classic].
- Prix des recettes : prix marchand sans remise de réputation (FG).

---

## 11. URL consultées

- https://us.forums.blizzard.com/en/wow/t/2403040 (WoW: Forever Hotfixes, 5/11 → 14/12/2026)
- https://www.warcrafttavern.com/forever/guides/professions/
- https://www.warcrafttavern.com/forever/guides/alchemy/
- https://www.warcrafttavern.com/forever/guides/blacksmithing/
- https://www.warcrafttavern.com/forever/guides/enchanting/
- https://www.warcrafttavern.com/forever/guides/leatherworking/
- https://www.warcrafttavern.com/forever/guides/engineering-specializations/
- https://www.warcrafttavern.com/forever/news/craftsmans-writs-pet-adjustments-wow-forever-hotfixes-for-december-8/
- https://warcraft.wiki.gg/wiki/Forever_alchemy_recipes
- https://warcraft.wiki.gg/wiki/Forever_engineering_schematics
- https://warcraft.wiki.gg/wiki/Forever_blacksmithing_plans
- https://warcraft.wiki.gg/wiki/Forever_leatherworking_patterns
- https://warcraft.wiki.gg/wiki/Forever_tailoring_patterns
- https://warcraft.wiki.gg/wiki/Forever_enchanting_formulas
- https://www.wow-professions.com/forever/alchemy-leveling-guide
- https://www.wow-professions.com/forever/blacksmithing-leveling-guide
- https://www.wow-professions.com/forever/enchanting-leveling-guide
- https://www.wow-professions.com/forever/engineering-leveling-guide
- https://www.wow-professions.com/forever/leatherworking-leveling-guide
- https://www.wow-professions.com/forever/tailoring-leveling-guide
- https://www.wow-professions.com/forever/armorsmith-specialization
- https://www.wow-professions.com/forever/weaponsmith-specialization
- https://www.wow-professions.com/forever/camping-guide
- https://www.wow-professions.com/forever/merchants-favor-durotar-supply-azeroth-commerce
- https://kami-labs.fr/wow-forever/temps-de-recharge-metiers-wow-forever/ (24/11/2026)
- https://www.wowhead.com/classic/fr/spell=9787 , https://www.wowhead.com/classic/fr/spell=9788 , https://www.wowhead.com/classic/fr/spell=10660 (noms FR des spécialisations)
- Résultats de recherche seulement (non ouverts) : mobalytics.gg (403), icy-veins.com/wow-forever (alchimie, camping), overgear.com, gamertagmythras.com, destructoid.com.
- Inaccessibles : warcraft.wiki.gg « Forever_alchemy_techniques », « Forever_blacksmithing_recipes » et autres « _recipes » sauf alchimie (404), « Legacy_talents » et « Legacy_system » (404) ; Wowhead Forever (recherche vide) ; Wowhead FR spells 17039-17041, 10656, 10658, 20219, 20222 (boucle de redirection).
- Fiche liée : `knowledge\farm-or.md` (rentabilité, prix HV, recharges qui rapportent).
