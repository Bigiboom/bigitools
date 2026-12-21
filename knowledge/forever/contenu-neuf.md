# Contenu neuf de WoW Forever (zones, villes, PNJ, quêtes) : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : tout ce qui suit **n'existe pas dans Classic**. Zones neuves en monde ouvert : **Rives claires / Riverglades** (Royaumes de l'Est, ~36-44, contestée, ~150 quêtes), **Mont Hyjal** (Kalimdor, 55-60, accès à pied par Darkwhisper Gorge depuis Long-guet), **Shen'dralas** (Kalimdor, sud-est de Désolace, niveau contesté), **Île de Zéphras / Zephras Isle** (départ des Skyborne, 1-12). Hubs Rives claires : **Fort-Lointain / Farholde Keep** (Alliance), **Rog'mar** (Horde), **Bolder'ok** (ogres alliés Horde), **port de Poudremèche / Powderfuse Port** (neutre, bateau pour Tanaris, **marché noir de Mister Graphed**). Le joueur est Horde : pour lui, entrée par le bateau Tanaris → Poudremèche, ou par Kargath / Stonard, puis point de vol de Rog'mar. Coordonnées « carte » = pourcentages de la carte de zone (format /way). Zul'Mashar n'est **pas** un ajout Forever (zone Classic des Maleterres de l'Est).

---

## 0. En-tête : date, légende, sources

- **Date de rédaction** : 15 décembre 2026. Jeu : client 1.60.1.
- **Légende** : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit par moi · **[Classic]** info Classic non confirmée pour Forever.
- **Source locale n°1 (prioritaire, à jour au 9/12)** : guide RestedXP Forever du joueur (`C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\RXPGuides\Guides\forever\RestedXP-Skyborne.lua`), sections « 38-40 Riverglades I (Standalone) », « 44-46 Riverglades II (Standalone) » (Alliance), « 40-42 Riverglades I » et « 43-44 Riverglades II » (Horde), sections Île de Zéphras, et routes 1-60 des deux factions. Noms de quêtes, ID, PNJ (ID), monstres, enchaînements : tirés de là.
- **Autres données locales** : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\RXPGuides\DB\forever\flightData.lua`, `...\RXPGuides\DB\forever\db.lua`, `...\RXPGuides\DB\forever\rares.lua` (aucune zone neuve dedans), `...\RXPGuides\DB\forever\dangerousMobs.lua` (copie TBC, rien sur les zones neuves) ; ForeverGuides : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Travel.lua`, `...\ForeverGuides\Data\Instances.lua`, `...\ForeverGuides\Data\Rares.lua` (données au 25/11), `...\ForeverGuides\Data\FlightPoints.lua`, `...\ForeverGuides\Data\Mounts.lua`, `...\ForeverGuides\Data\SearchIndex.lua`, `...\ForeverGuides\Data\Changelog.lua`.
- **Coordonnées [D]** : le guide RXP donne des coordonnées monde (`.goto 2548/0,Y,X`). Je les ai converties en % de carte en calant sur les deux points de vol connus (Fort-Lointain 60,6 81,6 ; Rog'mar 59,6 45,1). Contrôle : Scaldaron calculé 31,5 73,2 contre 31,4 72,8 dans Rares.lua ; Poing-Serré / Clugfist calculé 64,5 14,7 contre 64,5 14,8 chez ConquestCapped ; Poudremèche calculé ~77 53 contre « 78, 51 » chez gamewave. Marge ~±1.
- **Hotfixes lus** : 11/11 (Rives claires, Shen'dralas), 19/11 (via games.gg), 2/12 (Hyjal), 10/12 (Rives claires, Felblood Scar). Forum Blizzard « WoW: Forever Hotfixes » lu seulement en partie (page du 10/12).
- **Sources web lues** : warcraft.wiki.gg (pages Riverglades, Powderfuse Port, Zephras Isle, Shen'dralas, Bandarion Keep, WoW Forever, Azeroth Commerce Authority) ; Warcraft Tavern (accès Rives claires ; zones BlizzCon 13/09 ; hotfix 11/11) ; games.gg (Rives claires, 01/12 ; Mont Hyjal, 12/12) ; Method (Gardiens d'Hyjal, 10/12) ; gamewave.fr (accès Rives claires 25/09 ; marché noir 30/09) ; kami-labs.fr (marché noir, 26/09, bêta) ; pcgames.de (bilan des quêtes, 29/10) ; résultats de recherche Icy Veins, Exputer.
- **Sources vendeuses d'or / boost (chiffres à prendre avec prudence)** : conquestcapped (réputations des Rives claires, Hyjal), expcarry, epiccarry, kingboost, leprestore, timesaver, overgear, boostroom, wowcarry, buyboost.
- **Source NON fiable à ignorer** : gfinityesports.com, « Riverglades Zone & Leveling Guide » (11/11) : contenu inventé (hubs « Riverwatch Outpost », « Mudspire Enclave », donjon « The Ancient Weir »…). Rien de cela n'existe dans les données du jeu.
- **Inaccessibles** : playnews.gg (403), Icy Veins (403), PC Gamer (article tronqué). Budget de recherche web épuisé en fin de rédaction : Tidegear Coast, Three Corners et Skywatcher Plateau n'ont pas pu être recoupés sur le web.

---

## 1. Ce qui change par rapport à Classic (vue d'ensemble du monde ouvert)

| Ajout | Type | Niveau | Où | Statut |
|---|---|---|---|---|
| Rives claires / Riverglades | Zone neuve, contestée | ~36-44 [≠] | Sud-est des Royaumes de l'Est, est des Terres Ingrates et des Steppes Ardentes | [V2] |
| Mont Hyjal | Zone neuve (« zone de fin de leveling ») | 55-60 | Kalimdor, au sud de Berceau-de-l'Hiver | [V2] |
| Shen'dralas | Zone neuve | 35-45 selon le wiki, 55-60 selon ForeverGuides [≠] | Kalimdor, sud-est de Désolace, entre Féralas et Mulgore | [V2] pour l'existence |
| Île de Zéphras / Zephras Isle | Zone de départ Skyborne | 1-12 | Skywall (plan élémentaire de l'Air) | [V2] |
| Dalaran | Ville rendue jouable + donjon | Donjon 28-35 | Montagnes d'Alterac | [V2] |
| Plateau de Skywatcher (Skywatcher Plateau) | Sous-zone neuve, tour d'aéronef | — | Nord-ouest de Mulgore | [V2] (local) |
| Bandarion Keep | Sous-zone neuve (paladins réprouvés) | — | Ouest de Tirisfal, 21,5 48,0 | [1S] wiki + guide RXP |
| Tidegear Coast | Point de vol Alliance | — | Dun Morogh, ~19,0 15,2 | [1S] ForeverGuides (position « estimée ») |
| Camp de l'Azeroth Commerce Authority | Service | — | Three Corners, Carmines | [1S] wiki |
| Durotar Supply and Logistics | Service (Horde) | — | Ouest de La Croisée, Tarides | [1S] wiki |
| Darkspear Islands | Champ de bataille neuf | — | Durotar | [1S] wiki |
| Plus de 1 000 quêtes neuves | Quêtes | 1-60 | Partout (voir section 9) | [V2] |

- Donjons neufs (détail dans les fiches donjons, ici seulement l'emplacement) : Hall of Thanes, Ruins of Lordaeron, Excavation Site: Wetlands, City of Dalaran, The Drowned City, Krol'dok Stronghold, Alcaz Prison, Blackmaw Hold, Shaper's Terrace ; raids Barrow Deeps (10) et Hyjal Summit (20), ouverts le 9/12 [V2]. Voir section 12.
- **Zul'Mashar** : ruines trolls du nord-est des Maleterres de l'Est. Existe dans Classic. Le guide RXP Forever l'utilise pour la quête Classic de l'Infiltratrice Hameya (« Infiltrator Hameya patrols around the graves of Zul'Mashar »). Aucun ajout Forever trouvé [D]. **Ce n'est ni un donjon ni une zone neuve.**

---

## 2. Rives claires (Riverglades) : identité, niveaux, factions

- **Noms** : EN Riverglades · FR **Rives claires** (gamewave, playnews, kami-labs « la Rive Claire ») · DE Flusslande. uiMapID **2548** [V2].
- **Situation** : sud-est des Royaumes de l'Est. Voisins : Carmines (sud-ouest), Terres Ingrates (nord-ouest), Steppes Ardentes (ouest), Marais des Chagrins (sud), Tanaris par la mer [V2].
- **Statut** : contestée (PvP), les deux factions y questent [V2].
- **Niveaux [≠]** :
  - 35-45 : wiki (page de zone), Blizzard selon les sites FR.
  - 36-44 : client en jeu (sites FR), ForeverGuides, games.gg.
  - 33-54 : wiki (page générale WoW Forever).
  - Quêtes réelles : ~36 à ~47 (games.gg, ConquestCapped). Gnolls de l'entrée de Carmines : 36-38. Twilight's Shroud : ~44-46 (games.gg).
  - Guide RXP : Alliance partie I 38-40, partie II 44-46 (« atteindre au moins 43 avant la partie 2 ») ; Horde partie I 40-42, partie II 43-44.
- **Nombre de quêtes** : « plus de 150 » (Blizzard, cité par plusieurs sites) [V2]. Le guide RXP en contient **152 distinctes** pour les deux factions [D].
- **Dirigeants (wiki)** : Alliance Demar Brant · Horde Krom'rosh · neutre Melbin Powderfuse [1S].
- **Factions en présence** : Confrérie du Cheval (Alliance), Horde de Rog'mar, ogres de Bolder'ok (alliés de la Horde), gobelins de Poudremèche (Cartel Gentepression), Marteau du Crépuscule (ennemi des deux) [V2].
- **Histoire (wiki)** : ancien territoire de Hurlevent. La Horde a rasé Sunnyglade pendant la Première Guerre. Fort-Lointain, sur une île côtière, a tenu un siège. Aujourd'hui le Marteau du Crépuscule fouille les grottes sous Sunnyglade, et le clan Bolder'ok a quitté le Crépuscule pour s'allier à la Horde [1S].
- **Particularité** : seule zone de WoW avec des bras morts (méandres abandonnés) : trois le long de la rivière principale (wiki) [1S].

---

## 3. Rives claires : accès (Horde et Alliance), bateau, points de vol

### Accès Horde (le joueur)
1. **Bateau** : port de Gentepression (Steamwheedle Port, côte est de Tanaris, à l'est de Gadgetzan) → **port de Poudremèche** (Powderfuse Port). Traversée ~75 s, cycle ~271 s (~4,5 min) (ForeverGuides, chronométré) [V2 pour la liaison, 1S pour les durées]. Puis route vers Rog'mar à cheval.
2. **À pied par Stonard** : Marais des Chagrins → Redridge Pass (games.gg). Le wiki confirme Redridge Pass au sud de Bristle Hills [V2].
3. **À pied par les Terres Ingrates** : depuis Kargath (prendre le point de vol en passant), sortie au nord de Twilight's Shroud (wiki, gamewave) [V2].
4. **Quêtes d'envoi** : « Report to Rog'mar » (ID 95141, à rendre à Krom'rosh) et « Finding Tan'jani » (ID 95143, à rendre à Tan'jani) [1S RXP]. games.gg : « Report to Rog'mar » est donnée par le **Commandant Aggro'gosh au camp de Grom'gol** (Strangleronce), dès le niveau 36 [1S].
- Warcraft Tavern : la Horde a un long détour, l'Alliance arrive beaucoup plus vite [1S].

### Accès Alliance
1. **Depuis Lakeshire (Carmines)** : route vers le nord, au panneau du carrefour (vers les Steppes Ardentes) prendre à droite « Riverglades » → Bristle Hills → route vers le sud jusqu'à Fort-Lointain [V2].
2. **Par le Marais des Chagrins** : plage du nord-est du marais, longer la côte vers le nord (RXP, gamewave) [V2].
3. **Bateau de Tanaris** : utilisable par tous [V2].
4. **Quête d'envoi** : « The Riverglades Report » (ID 95315), rendue à Demar Brant [1S RXP].

### Points de vol
| Point de vol | Faction | Maître de vol | Coordonnées | Liaisons |
|---|---|---|---|---|
| Fort-Lointain / Farholde Keep | Alliance | Gretchen Mayberry (ID 257087) | 60,6 81,6 | Lakeshire, Morgan's Vigil, Thelsamar [V2 : games.gg + ForeverGuides] |
| Rog'mar | Horde | Grakna (ID 255993) | 59,6 45,1 | Stonard, Kargath, Flame Crest, Hammerfall [1S games.gg] |
| Port de Poudremèche | — | Maîtres de vol présents mais **aucune route** | — | [1S games.gg] ; un créateur n'y a trouvé aucun point de vol [≠] |
- Durées (ForeverGuides, estimées) : Fort-Lointain → Lakeshire ~122 s, → Morgan's Vigil ~115 s, → Thelsamar ~162 s [1S].
- Il faut avoir visité le point de vol une fois : premier trajet à pied ou en bateau [V2].
- Fichier RXP `flightData.lua` : nœuds « Rog'mar, Riverglades » (ID 3203, Horde) et « Farhold Keep, Riverglades » (ID 3276, Alliance), sans liaisons renseignées [1S].

### Pierre de foyer / auberges
- Fort-Lointain : Barracks Master Harlan (ID 257595) lie la pierre de foyer [1S RXP].
- Poudremèche : Innkeeper Zizplink (ID 255894) [V2 : RXP + wiki].
- Rog'mar : auberge (games.gg) [1S].
- Sous-zones RXP : Farholde Keep = 16724, Powderfuse Port = 16727, Twilight's Shroud = 17809 [1S].

---

## 4. Rives claires : carte des sous-zones et hubs

Liste du wiki : Ashwood's Fall, Bolder'ok, Bristle Hills, Eastwind Shore, Elbrim's Farm, Farholde Keep (avec Farholde Blacksmith), Forlorn Pit, The Forbidding Sea, Krol'dok Stronghold, Meadowsbrook, Powderfuse Port, Rog'mar, Southern Watch, Sunnyglade, Terral's Watch, Turner's Logging Camp, Twilight's Shroud, Wheeler's Grange, Windstead ; caché : Bloodmaster's Ring [1S].

| Lieu (EN / FR) | Camp | Position approx. [D] | Contenu |
|---|---|---|---|
| Farholde Keep / Fort-Lointain | Alliance | 60-67, 79-86 (île du sud-est) | Capitale alliée, chapelle, caserne, forgeron, point de vol |
| Wheeler's Grange | Alliance | ~55 73 | Ferme de chevaux de Benjy Wheeler |
| Terral's Watch | Alliance | ~59,5 64 | Tour de Watcher Cornelius (plaines sauvages) |
| Turner's Logging Camp | Alliance | ~41 63 | Scierie de Halligan Turner |
| Southern Watch | Alliance | ~38-40 75 | Avant-poste de Cedric Dalton, réparation |
| Meadowsbrook | Alliance | ouest de Rog'mar | Fermes (cibles des quêtes Horde) |
| Sunnyglade / Sonnengrund (DE) | Marteau du Crépuscule | ~47-49, 44-51 | Ruines, tour de mage, grottes rituelles |
| Rog'mar | Horde | ~58-60, 44-48 (centre) | Capitale hordeuse, point de vol, auberge |
| Bolder'ok | Horde (ogres) | ~64-69, 12-21 (nord) | Clugfist / Poing-Serré, arène Bloodmaster's Ring |
| Da'grosh | Horde | ouest, devant Twilight's Shroud | Chaîne Da'grosh / Crag'rog (games.gg) [1S] |
| Powderfuse Port / port de Poudremèche | Neutre | ~76-80, 51-55 (côte est) | Auberge, bateau, marché noir, arène (fermée) |
| Windstead | Pirates Eastsea | ~82 43 | Raiders et barils de poudre |
| Twilight's Shroud | Marteau du Crépuscule | ~26-31, 36-49 (ouest) | Zone élite ~44-46 |
| Bristle Hills | Gnolls Redridge | ~16-28, 60-73 (ouest) | Entrée alliée depuis Lakeshire, Snargl |
| Nid des Cinderscale | Dragonnets | ~30 69-73 (sud-ouest) | Gelinda Coppergleam, Scaldaron |
| Krol'dok Stronghold / Bastion Krol'dok | Donjon | entrée 37,5 37,3 | Donjon 40-47 (voir section 12) |

---

## 5. Rives claires : PNJ importants par hub

### Fort-Lointain (Alliance) [1S RXP sauf mention]
| PNJ (ID) | Rôle | Coord. [D] |
|---|---|---|
| Demar Brant (257558) | Chef ; quêtes principales (étage) | 66,6 81,1 |
| Ashe Amberhall (257591) | Quêtes (Curious Trinkets, Scraps of Knowledge, A Small Favor, Tome of Twilight) | 66,7 81,1 |
| Sister Rowland (262031) | Chapelle (Bats in the Belfry, Keeping the Light On, In Memoriam, Something's in the Water) | 61,8 83,2 |
| Marla Bell (272437) | Vend la Holy Candle (5 pour 35 pa, 30 pa remboursées par la quête) | 62,2 86,0 |
| Barracks Master Harlan (257595) | Lie la pierre de foyer | 64,6 84,1 |
| Cassandra Wheeler (259863) | Love Thy Neighbor | 64,6 82,9 |
| Ember Bladewhisper (260080) | Stuff 'Em and Stick 'Em, The Sharpest of Blades | 66,1 79,6 |
| Bertrand Ironbrow (260070) | Foreman's Plight, High Stakes | 63,4 80,6 |
| Brother Lowley (263613) | Wound Dressings, Doctor's Orderly, Clerical Quarantine | 65,5 79,0 |
| Tessa Dawnbright (263089) | Apple of My Eye, Fit for a Princess, Stepped Out, Her World | 63,8 82,2 |
| Wheatley (259859) | Rendu de WANTED: Ghostmaw | 63,6 85,0 |
| Christina Von Stavern (271006) | Nourriture et boisson | 64,7 82,9 |
| Gretchen Mayberry (257087) | Maître de vol | 60,6 81,5 |
| Martha Vaulecoup (FR, nom EN non trouvé) | Vend les Plans : marteau de guerre en mithril, 75 pa | ConquestCapped [1S, vendeur] |

### Autres hubs Alliance [1S RXP]
- **Wheeler's Grange** : Benjy Wheeler (258317), 54,9 73,0.
- **Terral's Watch** : Watcher Cornelius (259352), 59,5 63,9.
- **Turner's Logging Camp** : Halligan Turner (256438), 41,1 62,9 ; Curly (258935) et Hurley (258963), au bord de l'eau ~41-46, 64-71.
- **Southern Watch** : Cedric Dalton (259353), 39,6 74,6 ; Goren Grayfellow (272435, vendeur et réparation), 37,7 76,0 ; Scout Bolain (260026), 23,7 67,8.
- **Twilight's Shroud** : Sergeant Riftan (258023), 30,7 49,1 ; Marshal Ryan (257250), 26,2 40,8.
- **Sunnyglade** : Apprentice Claire (256831), en cage sous terre, 47,7 47,4.

### Rog'mar (Horde) [1S RXP]
| PNJ (ID) | Rôle | Coord. [D] |
|---|---|---|
| Krom'rosh (256418) | Chef ; quêtes principales | 59,4 45,6 |
| Tan'jani (263190) | Fetch 'n' Fletch, On the Other Side, Stick 'Em, rendu de WANTED: Ghostmaw | 58,1 45,3 |
| Grakna (255993) | Maître de vol | 59,6 45,1 |
| Kreza Darkthorn (256657) | Borrowed Blades, Bristle Hills Bandits, **vendeur et réparation** | 59,9 46,0 |
| Neza Bloodsnout (258031) | Chaîne des chasseurs (plumes, grands félins, Ombassa), gnolls ; on peut sauter sur le toit de son bâtiment pour gagner du temps | 60,5 47,9 |
| Gorg (256655) | A Serving of Strength | 58,6 44,6 |
| Tran'gul (256710) | Chaîne du Crépuscule (Encroaching Twilight → Land of Giants) | 59,5 44,0 |
| Panneaux WANTED | Scoutmaster Vargas, Ghostmaw | ~59-60 47 |
| Sleebo Fizzlespout (263367) | Gobelin isolé à l'est : Gaseous Gold, Rock 'em and Sock 'em | 68,1 48,6 |

### Bolder'ok (ogres, Horde) [1S RXP sauf mention]
| PNJ (ID) | Rôle | Coord. [D] |
|---|---|---|
| Clugfist / **Poing-Serré** (FR, ConquestCapped) (255829) | Chef ; Land of Giants, Might Makes Right, Unworthy Champion, Bloodmaster's Ring | 64,5 14,7 |
| Jezap Jinglesprocket (257062) | Gobelin de l'arène **Bloodmaster's Ring** | 65,6 21,4 |
| Gobam (257058) | Ogre de la chaîne du sanglier (A Boar's Delight) | 67,0 17,2 |
| Na'zok (256728) | Drive Them Back, Paletusk Harvesting | 70,7 28,1 |
| Hamur | Vend les Plans : marteau de guerre en mithril (Forge 190), 75 pa | ConquestCapped [1S, vendeur] |
| Dunston Willis (259057) | Prisonnier alliance dans une grotte | 68,7 12,5 |

### Port de Poudremèche (neutre) [RXP + wiki]
| PNJ (ID) | Rôle | Coord. [D] |
|---|---|---|
| Melbin Powderfuse | Maître ingénieur gobelin, propriétaire, **dispense une formation** (wiki) [1S] | — |
| Innkeeper Zizplink (255894) | Aubergiste ; Goes Down Smooth → Drink Up! | 78,8 54,0 |
| Friz Frazzlespark (255897) | Chaîne des contrebandiers, Frazzlespark's Crate, I Know a Guy | 77,1 52,9 |
| Wharfmaster Whizzbuzz (259961) | Pirates Eastsea, Saltwater Savages, WANTED: Old Rot-Chum | 79,4 52,7 |
| Argo Brinewhistle (260231) | Terrors From the Deep → The Monster Surfaces | 79,9 52,5 |
| Fimbo Greasemitz (259962) | A Taste of the Sea, WANTED: Trapclaw | 79,0 54,2 |
| Gray Dawnbright (263120) | Client de l'auberge (Stepped Out, Her World) | 78,9 54,2 |
| Jasper Geartoggle (260540) | Not My Circus | 76,0 52,6 |
| Gritta Chumwater (260487) | Vend Fresh Chum (80 pa) | 78,4 55,0 |
| Krikshank (260560) | Vend Expired Poison (15 pa) | 76,8 51,1 |
| Kor'gar (260565) | Vend Goblin Degreaser (40 pa), dans un bâtiment | 77,6 51,0 |
| Jazzle Cheapshot | Patron de l'arène : « pas encore de combats » (wiki) [1S] | — |
| **Mister Graphed** | Marché noir, prix fixes (section 8) | ~78 51 |
| **Madam Swyndle** | Hôtel des ventes du marché noir (section 8) | ~78 51 |
| Captain Bentcoin (260390), Captain Haynes (260391) | Sur un navire au large | ~91 40 |

---

## 6. Rives claires : chaînes de quêtes et récompenses

Ordre = celui du guide RXP. Les quêtes partagées par les deux factions ont parfois un ID différent selon la faction.

### 6a. Alliance, partie I (38-43)
1. **Chapelle de Fort-Lointain (Sister Rowland)** : Bats in the Belfry (tuer Roosting Duskbat dans le donjon) → Keeping the Light On (acheter 5 Holy Candle) → In Memoriam (poser les bougies). Récompense de In Memoriam : **Warding Candle** / Bougie de protection (ConquestCapped) [1S, vendeur].
2. **Demar Brant** : My Kingdom for a Horse → Wheeler's Grange ; Saving Sunnyglade ; plus tard Out in the Field, Saving Marshal Ryan, The Western Front.
3. **Wheeler's Grange (Benjy Wheeler)** : Foal Play (botte de foin, indice) → Coyote Huntin' (Plains Coyote + Sootfur dans une petite grotte ~54 86) ; Freshwater Fiends (Mudfin Oracle/Warrior) ; Wheeler's Fleeing Steeds → Rescue Roundup (escorter le Lost Horse, tuer les Coyote Prowler).
4. **Terral's Watch (Watcher Cornelius)** : A Fur Trade, Hunting the Hunters (Rog'mar Poacher), A Feast for Buzzards (Picked Carcass) → Song of the Strider → **King of the Wild Plains** : utiliser le Tallstrider Call pour invoquer **Ombassa** (élite, attaque tout de suite, invocation toutes les 5 min). Suite : Preventative Measures, Rog'mar Supplies, A Few Furs for Friz, In Need of Relief.
5. **Sunnyglade** : Fuzzle (259158) : Biting the Hand (Twilight Finger Bone), puis Biting the Hand 2 = escorte jusqu'au trésor ; à la fin **Fuzzle devient hostile** et invoque 2 Redridge Thugs. Fuzzle n'est pas toujours là : revenir plus tard. Apprentice Claire (sous terre, par un trou) : Indiscriminate Purge + Abominable Magics (Crystal Catalyst sur ritualistes, brutes et cercles rituels ; les cercles donnent plus) → **Cut Off the Heads** (Chogg'Zac élite + Zac) → An Unsettling Discovery. **Ne pas attaquer Clubtoe** : ça active le PvP. Butin du Crépuscule : Field Marshal's Log → quête Field Marshal's Log.
6. **Turner's Logging Camp** : Love Thy Neighbor (de Cassandra Wheeler) → Halligan Turner : Unsavory Plant Food, Stolen Saws, From Seed to Sprout ; Curly : If a Tree Falls, and No One Hears... → Hurley : Helping Hands (escorte, Jumbo Crawfish).
7. **Fort-Lointain, autres** : Ember Bladewhisper : Stuff 'Em and Stick 'Em → The Sharpest of Blades (8 Solid Sharpening Stone, métier ou HV) ; Brother Lowley : Wound Dressings (**20 Mageweave Cloth**, lâché par les camps du Crépuscule) → Doctor's Orderly (bander des Wounded Soldier, 5 s de recharge) → Clerical Quarantine → Something's in the Water → Upstream Contamination ; Tessa Dawnbright : Apple of My Eye → Fit for a Princess → Stepped Out (vers Poudremèche) ; Bertrand Ironbrow : Foreman's Plight → High Stakes.
8. **Southern Watch et ouest** : Cedric Dalton : Gnoll Infestation, Snargl's Snout (**Snargl** élite, dans sa grotte ~16 73), Southern Watch Gnoll Report ; Scout Bolain : The Lost Scout ; Gelinda Coppergleam (~30 69) : Clear 'em Out, Proof of Profit (Cinderscale) ; **Scaldaron** (élite rare) lâche Head of Scaldaron → quête « Scaldaron » / « Hail the Dragonslayer ».
- Récompenses citées (ConquestCapped [1S, vendeur]) : Unbalanced Fighting Stick / Bâton de combat déséquilibré (Snargl's Snout) ; Crocskin Waders (WANTED: Ghostmaw) ; **Farholde Keep Tabard** / Tabard du donjon de Fort-Lointain (récompense de quête).

### 6b. Alliance, partie II (43-46)
1. **Poudremèche** : voir 6d (chaînes neutres). Lier la pierre de foyer chez Zizplink.
2. **Bolder'ok** : In Need of Relief → **An Ogre's Captive** (Gronok the Butcher, clé) → **Dunston Checks Out** (escorter Dunston Willis hors de Bolder'ok). Récompenses : Prisoner Handwraps, Bolder'ok Loincloth ou **Dunston's Ogre Duster** (masse bleue à une main, 29,8 DPS) [V2 : games.gg + ConquestCapped]. games.gg : « trois objets bleus » au choix.
3. **Camps de Rog'mar** (côté Alliance) : WANTED: Blademaster Kaijo (élite, ~60 33) → **Bladewind / Lame-vent** (épée 2M bleue) ou Bladewhisper's Namesake ; Rog'mar Supplies (caisses) ; Preventative Measures ; **Krek the Noxious** (élite rare, cascade ~59 28) ; The Rog'mar Situation → **Orc Bone Bow** [1S, vendeur pour les récompenses].
4. **Twilight's Shroud (Sergeant Riftan, 43-46)** : No Soldier Left Behind (libérer les Farholde Scouts), Carving a Path (Twilight Fanatic, Corrupter, Champion → Twilight Key), A Miner Problem (Ogre Miner, Twilight Subjugator dans la grotte) → **Bring Me His Head** (**Overlord Kilgar**, élite 46) → News to Farholde, Twilight Mementos. Marshal Ryan : Saving Marshal Ryan → Dying Wish. Récompenses : **Farholde Bastion / Bastion de Fort-Lointain** (bouclier) ou **Twilight Overlord Drape** (Bring Me His Head) ; **Twilight Mine Light** (casque en tissu, A Miner Problem) [1S, vendeur].
   - Pièges : les **Twilight Corrupter** posent un débuff de **-30 à toutes les caractéristiques principales pendant 30 min** ; des **Twilight Enforcer élites** patrouillent (leur « Smash » a été fortement réduit le 11/11) [V2 RXP + hotfix].
5. **Clôture** (Demar Brant, Ashe Amberhall) : Delivering Closure, **Eye of Mugg**, The Twilight Threat, Tome of Twilight → mènent au **Bastion Krol'dok** (section 12). Eye of Mugg : 11 500 XP et choix entre **Rock on Stick**, **Bigger Rock on Bigger Stick**, **Stick No Rock** (armes bleues) (games.gg) [1S].
- ConquestCapped : 75 quêtes de la Confrérie du Cheval, 6 925 de réputation au total (dont 600 pour les 4 quêtes du Bastion Krol'dok) ; la réputation plafonne à **Amical** [1S, vendeur]. Pauldron of Order (épaulières en plaques) via « Marteau funeste » [1S, vendeur].

### 6c. Horde (40-44)
1. **Arrivée à Rog'mar** : Krom'rosh : A Message in Blood (Meadowsbrook Farmhand) + Food for the Taking (Seed Satchels près des écuries) → A Gift From Our Enemies (Gorg) → A Serving of Strength (Hearty Stew sur les Rog'mar Trainee) ; Show Them How It's Done (Farholde Priest + Farholde Scout, camps alliés PNJ).
2. **Tan'jani** : Fetch 'n' Fletch (Wood Bundles chez les bûcherons de Turner) → Stick 'Em (Makeshift Stickin' Spear sur un Freshwater Crocolisk, puis fuir ; un seul croco suffit) ; On the Other Side (mène vers Féralas / Terres Ingrates) ; WANTED: Ghostmaw.
3. **Kreza Darkthorn** : Borrowed Blades (Turner's Mill Lumberjack, Woodworker's Axes) → The Goblin Trader (vers Poudremèche) ; Bristle Hills Bandits (gnolls).
4. **Neza Bloodsnout (chaîne du chasseur)** : Feathers for Fletching (Low Plains Buzzard), A Feast for Buzzards → Song of the Strider → Poison Tips (Glade Viper) → A Hunter's Quiver (Wildplains Patriarch / Huntress, Prized Lion Hide) ; King of the Wild Plains (Ombassa, comme côté Alliance) ; puis Gnoll Infestation + Snargl's Snout.
5. **Sleebo Fizzlespout** : Gaseous Gold (Marsh Gas Vents) → Rock 'em and Sock 'em (vaincre le robot **G45-B4G**).
6. **Tran'gul → Sunnyglade** : Encroaching Twilight + Twilight Missives → Digging for Answers → **Clubtoe** (ogre, sous terre ~47,7 47,4) : Sickening Lights + The Purple Ones (via un Twilight Brute) → **Twilight No More!** (**Chogg'Zac**, élite 41, groupe conseillé) → Spread the Word → **Land of Giants** (vers Bolder'ok). Fuzzle : Biting the Hand (×2, escorte facultative).
7. **Bolder'ok, Clugfist / Poing-Serré** : Might Makes Right + Unworthy Champion (Twilight Mauler, Twilight Firecaller, Rotflesh Mushrooms, **Klunk** → Skullbasher) → Bloodmaster's Ring + Clugfist's Decree. Na'zok : Drive Them Back, Paletusk Harvesting (10 Chunks of Boar Meat).
8. **Arène Bloodmaster's Ring** (Jezap Jinglesprocket, ~65,5 20) : Pay to Play (**1 po**) puis combats en solo ou en groupe. Le monstre disparaît si on sort de l'arène, ou si on le fait fuir ou le kite dehors.

| Combat | Adversaire | Mécanique notée |
|---|---|---|
| 1 | Buzzbeak | Swoop : étourdissement 2 s |
| 2 | Kronk | — |
| 3 | Bonegnaw | Head Butt (étourdissement 2 s), Rabies (-50 % de régénération de vie) |
| 4 | Mog'thar | Lanceur de sorts, Shrink (-Force, -Endurance) |
| Intermède | Our Ogre Friend → Gobam : A Boar's Delight (Freshly Picked Berries, Swineherd's Staff sur les Young Paletusks, Riverweeds) → A Treat for a Friend | — |
| 5 | Snufflesnout | — |
| 6 (final) | **Chub'chob** | **Élite, 16 000 PV**, groupe conseillé ; contrôle et kite possibles |

- **Récompense finale (anneau épique au choix, niveau d'objet 45)** : **Bloodmaster's Ring** / Anneau de maître du sang (lanceurs de sorts et soigneurs), **Bloodsport Band** / Bague de combat à mort (mêlée et chasseurs), **Ogre Horn Ring** / Anneau de corne ogre (tanks) [V2 : games.gg + ConquestCapped].
- Autres récompenses Bolder'ok (ConquestCapped [1S, vendeur]) : Jom-jom's Gabbar (dague) ou Clobrok's Block Rock (collier) via « La fuite de Jom-jom » ; **Thud Hammer** (masse 2M, 35,6 DPS) via la chaîne Da'grosh / Crag'rog ; Plans : marteau de guerre en mithril via la chaîne Gavetripes / Hamur.
- **Da'grosh** (games.gg [1S]) : chaînes de Da'grosh et Crag'rog, finissent sur Overlord Kilgar et **Executioner Morg** (46 ; dégâts réduits le 11/11).
- ConquestCapped : clan Bolder'ok = 26 quêtes, 4 160 de réputation, dont 2 390 pour l'arène ; plafond Amical [1S, vendeur].

### 6d. Chaînes neutres de Poudremèche (deux factions, ~38-45)
- **Wharfmaster Whizzbuzz** : Saltwater Savages (Murloc Warrior / Oracle, côte sud ~74 76) ; Unfriendly Competition (Eastsea Buccaneer / Musketeer → Smuggled Goods) → **Unchecked Expansion** + **A Blast Ye Scurvy Dogs!** (Eastsea Raider / Bombardier, barils de poudre autour de Windstead) → **Admiral Lamora** (sur son navire ~90 30 ; il patrouille tout le premier pont ; Lamora's Key → coffre de l'amiral au fond du navire) + **See Ya, Scallywags!** (munitions de canon au 2e pont : utiliser la touche Interagir depuis le 1er pont).
- **WANTED: Old Rot-Chum** (élite 42, côte sud ~77 73, Rot-Covered Harpoon) ; **WANTED: Trapclaw** (crabe, patrouille ~84 51).
- **Argo Brinewhistle** : Terrors From the Deep (cliquer le Tanning Rack derrière le bateau) → It Takes Guts (Beast Entrails sur n'importe quelle bête) → **The Monster Surfaces** (Fresh Wreckage, ~74 73 → **Monstrous Threshadon**, Sea Monster's Head). Récompense : **Bottle of Powderfuse Port** (dague de lanceur de sorts) (games.gg) [1S].
- **Fimbo Greasemitz** : A Taste of the Sea (Sand / Shore Crawler Meat + Saltwater Murloc Eye) → recette **Briny Seafood Stew** (+14 aux dégâts des sorts, +5 % d'XP des monstres) (games.gg) [1S].
- **Friz Frazzlespark** : Frazzlespark's Crate (envoyée à Krom'rosh côté Horde, à Demar Brant côté Alliance) ; Smuggler's Paradise → Smuggler's Special (Captain Bentcoin, navire ~91 40) → Smuggler's Bargain (Captain Haynes) → **Shipping and Handling** (bateau vers Tanaris : Wharfmaster Steamfizzle → Tazzik → Fizbuz Mithril → Tazzik's Dues = **duel contre Tazzik** → Consolation Prize, à rendre à Friz) ; I Know a Guy (vers Strangleronce) ; From Port to Port.
- **Innkeeper Zizplink** : Goes Down Smooth → Drink Up! (Gray Dawnbright) → Her World.
- **Gelinda Coppergleam** (nid Cinderscale, ~30 69, chemin de montagne) : Clear 'em Out + Proof of Profit (Cinderscale Whelp / Warrior, Rubic Draconia).

---

## 7. Rives claires : monstres, élites et rares

### Rares (ForeverGuides, Rares.lua, données au 25/11) [1S sauf mention]
| Rare | Coord. | Notes |
|---|---|---|
| **Scaldaron** | 31,4 72,8 (nid Cinderscale) | Élite rare 43 ; lâche Head of Scaldaron (début de quête) ; « très bons bleus et verts » ; réapparition très longue [V2 : RXP + games.gg] |
| Reginald Holmsby | 46,2 82,2 | — |
| Kargra the Blind | 26,6 47,6 (Twilight's Shroud) | — |
| Mad Marrius | 45,6 55,8 | — |
| Twilight Forgemaster | 28,2 44,8 | Mark of Flames : +50 de dégâts subis (au lieu de 1 000) depuis le hotfix du 11/11 [V2] |
| Gul'gash | 70,2 32,4 | Élite rare 49, trop haut pour la zone (games.gg) |
| Mosh'gra | 62,4 35,4 | Butin rare ajouté au hotfix du 19/11 (games.gg) |
| Krek the Noxious | ~59,4 28,1 (cascade, nord) | Élite rare 42, cible alliée ; butin corrigé le 6/11 (games.gg) [V2 RXP] |

### Élites nommés (quêtes)
Ghostmaw (crocodile élite 42, n'importe où sur la rivière, souvent entre Rog'mar et Wheeler's Grange), Ombassa (invoqué), Snargl (élite 40, Bristle Hills), Chogg'Zac (élite 41, Sunnyglade), Blademaster Kaijo, Scoutmaster Vargas (~75 34), Old Rot-Chum (élite 42), Admiral Lamora, Monstrous Threshadon, Gronok the Butcher, Overlord Kilgar (élite 46), Executioner Morg (46), Chub'chob (élite, arène) [V2 : RXP + games.gg].

### Familles de monstres
- **Bêtes** : Plains Coyote / Coyote Prowler / Sootfur ; Low Plains Buzzard ; Roving Tallstrider ; Wildplains Patriarch / Huntress (lions) ; Glade Viper ; Freshwater Crocolisk ; Jumbo Crawfish ; Sand / Shore Crawler ; Mature / Young Paletusks (sangliers) ; Roosting Duskbat ; Cinderscale Whelp / Warrior (dragonnets) [1S RXP].
- **Humanoïdes** : gnolls Redridge (Brute, Mystic, Trapper, Scout) ; murlocs Mudfin et Saltwater ; pirates Eastsea (Buccaneer, Musketeer, Raider, Bombardier) ; Marteau du Crépuscule (Neophyte, Raider, Shadowmancer, Ritualist, Fanatic, Corrupter, Champion, Enforcer élite, Mauler, Firecaller, Subjugator, Empowered Brute) ; ogres (Ogre Miner, Rog'mar Trainee) ; PNJ hostiles selon la faction (Meadowsbrook Farmhand, Turner's Mill Lumberjack, Farholde Priest / Scout pour la Horde ; Rog'mar Poacher pour l'Alliance) ; Harvest Sentry (golems) [1S RXP].
- Hotfix 10/12 : le soin « Drink Healing Potion » du **Murloc Tideskimmer** est réduit et prend 1,5 s d'incantation [1S forum Blizzard].
- Hotfix 11/11 : dégâts de plusieurs monstres réduits (Twilight Enforcer « Smash », Executioner Morg) [V2].

---

## 8. Marché noir de Mister Graphed (port de Poudremèche)

- **Où** : port de Poudremèche (Rives claires), maison / tente rayée rouge et crème vers **78, 51** [V2 : gamewave + recherche ; mes calculs placent le port à ~77 53].
- **Mister Graphed** : gobelin niveau 60, « Agent of the Black Market ». **Vendeur à prix fixes**, stock fixe selon gamewave [V2].
- **Madam Swyndle** : **hôtel des ventes du marché noir** (lots apparus par Blizzard en rotation, le plus offrant gagne, durée variable) [V2].
- **Ouvert aux deux factions** [D] (ville neutre).

| Objet chez Mister Graphed | Prix | Statut |
|---|---|---|
| Black Lotus / Lotus noir | 50 po | [V2] ; agit comme plafond du prix entre joueurs |
| Arcane Crystal / Cristal arcanique | 50 po | [V2] |
| Pristine Hide | 20 po | [1S kami-labs, bêta] |
| Pristine Scale | 50 po | [1S kami-labs, bêta] |
| **Gift of Galloping / Don du galop** | 150 po | [V2] : +10 % vitesse de monture, cumulable, 360 h réelles (15 jours), épique, niveau 60, lié quand ramassé, unique (10) |
| Pyrite | 5 po (revente PNJ 1 pa) | [1S, résumé de recherche] |
- La page 1 de son stock n'a jamais été publiée. Composants de minage, d'herboristerie et de dépeçage également (gamewave) [1S].
- **Lots vus chez Madam Swyndle (bêta, ~22/09)** : Deathcharger's Reins (monture du Baron) 3 000 po ; Vest of Elements, Devout Crown, Beaststalker's Pants, Shadowcraft Spaulders 400 po chacun ; Tabard of Frost et Cat Carrier (Black Tabby) 100 po [1S kami-labs].
- **Limites** : données de bêta, **aucune confirmation après le lancement** du stock actuel [≠ possible]. Une source dit que les réductions de réputation (Gadgetzan) ne s'appliquaient pas chez Graphed en bêta [1S].

---

## 9. Quêtes neuves dans les anciennes zones (« plus de 1 000 quêtes »)

- **Total officiel** : « plus de 1 000 nouvelles quêtes » sur 1-60 [V2].
- **Répartition connue** :
  - Rives claires : plus de 150 [V2].
  - Bêta jusqu'au niveau 30 : ~200 quêtes neuves comptées par un joueur (ArmJitsu, Reddit). **Surtout dans les zones de départ et les Paluns (Wetlands)**. Bois de la Pénombre, Orneval et Contreforts d'Hillsbrad : peu de changements [V2 : pcgames.de + Icy Veins].
  - Le reste se répartirait entre Rives claires, Shen'dralas et Mont Hyjal (Blizzard selon pcgames.de) [1S].
- **Ce que montre le guide RXP du joueur** (route de speedrun, **non exhaustive**) : 455 quêtes d'ID ≥ 78000 ; Rives claires 152 ; Île de Zéphras 137 ; le reste réparti ainsi [D] :

| Zone (où la quête est prise ou rendue) | Quêtes neuves vues dans le guide | Exemples |
|---|---|---|
| Paluns (Wetlands) | ~32, **le plus gros bloc hors zones neuves** | Dragonmaw (Death to the Dragonmaw, Forced Disarmament, Carnage), Highland Hides, Prehistoric Prism, Bloom of the Heavens, Hearts / Accessories / Sentiments of the Lost, Crocs of the Sky, quêtes du donjon Excavation Site (Open the Maw, Elder Knowledge, Earthen Echo) |
| Strangleronce (STV) | ~21 | Zimmix's Great Escape, The Cook in the Cage, Where's the Key?, The Gurubashi Legends of Old, Locating the Lost City + Enemies in the Water (vers The Drowned City), Partial Mystical Notes |
| Fossoyeuse / Tirisfal / Ruines de Lordaeron | ~14 + 5 | Crest of Lordaeron, The New Plague, Unending Torment (×5), Bandarion Keep, The Argent Emissary |
| Marche de l'Ouest | ~13 | Field to Clear, Pigments for Paints, Wrongly Blamed, Justly Corrected |
| Hurlevent | ~11 | A Green Sample, Power Overwhelming (Dalaran), Vahlarriel's Vengeance |
| Désolace (via Les Pitons-du-Tonnerre) | ~8 | Buying Friendship: Gelkis, Carved Centaur Totems, The Broodmother, A Darker Truth, Defending the Dead |
| Hautes-terres d'Arathi | ~8 | The Giant in the Den, Ward Restocking, Master of Disguise, Silky Sutures |
| Silverpine / Hillsbrad / Alterac (Dalaran) | ~7 + 5 + 4 | The Offering Stone, The Tortured Soul, Watching the Roads, Key to the City, Blood in the Streets, The Grave Knight |
| Bois de la Pénombre | ~6 | Famille Valor : Ira's Dagger, The Valor Family, Merrick's Bow, Grant's Shield, Silvia's Sword |
| Carmines | ~5 | Alther's Mill, WANTED: Incinerator Gar'im, Blackrock Blockade |
| Marais des Chagrins | ~4 | This Light of Mine, Lost in Transit, Taking the Bait Back, Blood of My Blood |
| Mille Pointes | — | Stolen Freewind Supplies, Stop the Screeching |
| Féralas / Azshara | — | Saving a Sentinel, Gettin' Buzzed, Slay the Spitelash, Home on the Range, Sisters In Duty |
| Ironforge / Dun Morogh (Hall of Thanes) | ~10 | Old Ironforge Incursion, The Restless Dead, An Ancient Grudge, The Treaty of Understanding |

- Les quêtes de chaman « Call of Water / Call of Air » ont de nouveaux ID (refonte) [1S RXP].
- Les ID 79xxx et 88xxx viennent de Season of Discovery, repris dans Forever [D].
- **Désolace** : Blizzard « prolonge les histoires des centaures et leurs récompenses de faction » (Icy Veins) [1S].

---

## 10. Mont Hyjal : accès, niveau, hubs, quêtes, réputations

- **Noms** : EN Mount Hyjal · FR Mont Hyjal (nom Cataclysm, FR Forever non vérifié) · DE Berg Hyjal. uiMapID **2482** [V2].
- **Niveau** : **55-60** [V2]. Quêtes 56-60, beaucoup demandent le niveau 54 [1S games.gg].
- **Accès (Alliance et Horde, même route)** : voler jusqu'à **Long-guet (Everlook)**, Berceau-de-l'Hiver → descendre vers le sud par **Darkwhisper Gorge** (FR non vérifié) (niveau 60, démons élites) → tunnel vers **Tainted Foothills**. Pas de portail ni de bateau. **Pas d'attunement** [V2]. Arriver 57-58 aide [1S].
  - Quête utile : **Shroud of the Winter Wilds** (Evie Whirlbrew, Long-guet) : 5 Chillwind Chimaera Fur + 5 Winterspring Owl Feathers → Potion of Winterspring Shrouding pour passer les démons de la gorge (pas une invisibilité) [1S games.gg].
  - Ingénieurs : Dimensional Transporter – Mt. Hyjal [1S].
  - Hotfix 2/12 : les mages peuvent se téléporter de Mont Hyjal vers Theramore [1S].
- **Points de vol (neutres)** [V2 : games.gg + ForeverGuides] :
  - **Bluebell**, Tainted Foothills, 55,1 82,5 → Long-guet.
  - **Fayran Elthas**, Summit of Eternity, 68,6 44,1 → seulement Tainted Foothills.
- **Sous-zones** : Tainted Foothills (entrée, sud-est), Felblood Scar (camp de cultistes gangrenés), Shrine of Aviana (harpies, arbres corrompus), Elderwild (camps de survivants des deux factions), Malorne's Retreat (furbolgs de Barkskin Burrow), Mourning's Rest (ruines mortes-vivantes, dieux sauvages), Cradle of Tranquility (lac à l'ouest), Dae'gun (ruines démoniaques, quêtes élites), **Summit of Eternity** (Nordrassil, auberge, forge), Nordrassil Lodge [1S games.gg].
- **PNJ** [1S games.gg sauf mention] :
  - Sebelia : aubergiste, Summit of Eternity, 70,8 51,4.
  - **Rhylin Stonethorn** : intendant des Gardiens d'Hyjal, 70,6 51,2 [V2 : Method + games.gg].
  - Aisarra Nightmeadow : vend les patrons de métier des Gardiens d'Hyjal [1S Method].
  - Ketharas (~73 82, Tainted Foothills), Kaylaena (Shrine of Aviana), Tiala Whitemane (Summit), Jereman (~41 45, invoqué avec la Crow Effigy), Brerufa (contact de Barkskin Burrow), Dala Fairmaw (vendeuse de Barkskin Burrow, 21,0 78,6).
- **Chaînes de quêtes** [1S games.gg] :
  - **Courrier de Sebelia** (56) : Mending Communications → Unfrozen Deliveries (4 Missing Mail sur les Ice Thistle Yetis près de Long-guet) → Top of the Post : **Hyjal Postal Satchel** (sac 18 places, lié quand ramassé) + **Hyjal Postal Clasp** (bijou : +5 % de vitesse de course et de nage, +10 résistance Nature, +10 résistance Givre).
  - **Pacte Blackthorne** (59-60) : The Staff of the Mountain → Paying Back the Pact (retirer les protections de 10 membres avec le bâton) → Ve'han's Fall (**Ve'han Talongrasp**, élite, Nordrassil Lodge) → Work Well Done : au choix Wild Wristguards, Ring of Nature's Cycles, Ketharas' Linked Belt, Horn of Ve'han, Hermit's Pauldron.
  - Return to Jereman (60) : Jereman's Bauble + 150 de réputation.
  - Open Season (58) : Scented Runewood Brooch (sauvetage de la Barkskin Matriarch).
  - The Bounty of Nature (56, Ketharas) : 2 Hyjal Venison Cuts + 6 Scarlet Dart Tubers.
  - Crate Expectations (Kaylaena, livraison chronométrée) ; Western Post, Feathers in Flight, Blight No More, Final Death (Elderwild) ; Challenger of the Gods, The Gods of the Summit, The Capricious Corvid (Method).
- **Réputation : Guardians of Hyjal** (FR Cataclysm « Gardiens d'Hyjal », non vérifié pour Forever) :
  - Quêtes de la zone : 650 au total (150 chacune pour Paying Back the Pact, Ve'han's Fall, Work Well Done, Return to Jereman ; 50 pour Challenger of the Gods) [V2] ; 200 pour The Gods of the Summit [1S Method].
  - Raid Hyjal Summit : trash jusqu'à Amical, **275 par boss** [1S Method].
  - Paliers : Amical 3 000, Honoré 9 000 cumulés, Révéré 21 000, Exalté 42 000 [1S Method].
  - Récompenses : Révéré **Rousing Seed Pod** 10 po (permet d'équiper une 2e pièce du set d'artisanat) ; Exalté **Guardians of Hyjal Tabard** 25 po ; à Amical, patrons de jambières de sets d'artisanat par classe et spé (ex. Plans: Legplates Of Glory, Pattern: Grovekeeper Leggings, Pattern: Manaflare Pants, Pattern: Demonheart Leggings) [1S Method].
  - Talent Legacy « Diplomat » : +10 % de réputation [1S Method].
- **Réputation : Barkskin Burrow** (furbolgs) : départ **Hostile** ; Balance Through Strength (9 Deadwood Den Guardians, +400) ; **Beads for Brerufa** répétable (8 Deadwood Tribal Beads, +150). Boutique de Dala Fairmaw payée en Deadwood Tribal Beads : Amical Recipe: Sweetpaw Jam (5) ; Honoré Barkskin Satchel (15), Formula: Enchant Gloves - Lotus Claw (10), Pattern: Mooncloth Reagent Bag (10) ; Révéré Barkskin Baubles, Burrow Barricade (10), Bear Poking Stick, Wisepaw Totem (20) ; Exalté Defender of the Barkskin (25), Recipe: Alchemist's Stone (10) [1S games.gg].
- **Rares Hyjal** (ForeverGuides) [1S] : Death Wailer 23,6 54,8 ; Legion Hulk 62,8 39,2 ; Jezerelle the Swaying 47,6 32,4 ; Overseer Myoleth 51,0 73,0 ; Pexmit 59,6 49,2.
- **Hotfix 10/12** : Felblood Scar, l'Ashen Acolyte ne lance plus Shadow Bolt en boucle à portée max [1S].
- **Raids** : Hyjal Summit (20 joueurs, 13 boss, entrée 89,5 32,7 près du Summit) et The Barrow Deeps (10 joueurs, entrée 70,6 62,2 ; reliée au Mont Hyjal, à Berceau-de-l'Hiver et à Blackmaw Hold) ; niveau 60, sans attunement, ouverts le 9/12 [V2]. « The Wild King Must Die » ne donnait aucune récompense au 10/12 [1S]. Détails dans les fiches raids.

---

## 11. Île de Zéphras, Plateau de Skywatcher, Dalaran (arrivée des Skyborne)

- **Île de Zéphras / Zephras Isle** : zone de départ des Skyborne, 1-12, île volante de Skywall (plan de l'Air), sanctuaire (pas de PvP), uiMapID **2521** [V2].
  - Villages : Thendal Village (départ, nord-ouest), **Valanaar** (ville principale et quais, pointe sud), Shen'dar Village, Falaath Village, Shrine of Akir [1S wiki].
  - Sous-zones : Bandit Hideout, East / West Pylon Watchtower, Fairweather Stables, Gustberry Lowlands, Nightclaw Cavern, Ruins of Ban'aethal, Sanctum of Storms, Shadowgale Forest, Shen'dar Highlands, Shriekling Den, Windfield Orchard, Windsong Lake… [V2 : wiki + RXP].
  - **Tout le monde peut la visiter** ; finir la campagne demande au minimum le **Skyborne Heroic Pack** (payant) [V2].
  - Rares (ForeverGuides) [1S] : Den'dralass 61,2 37,2 ; Slydris 50,2 51,0 ; The Lost One 52,0 46,4 ; Fernfeather (10) 53,8 78,8 ; Tel'daeor the Stormspeaker 66,0 53,8 ; Mystmane 60,2 36,8 ; Snapbeak the Quick (9, élite) 34,2 60,0 ; Galemender Delanea (11) 62,4 62,0.
  - Réputations Skyborne : **High Order** (Alliance) et **Windshapers** (Horde) ; Nightclaw Druids aussi listée [1S SearchIndex].
- **Liaisons aériennes depuis Valanaar** [V2 : wiki + RXP + ForeverGuides] :
  - **Horde** : quai ouest → **Plateau de Skywatcher (Skywatcher Plateau)**, nord-ouest de Mulgore. Cycle ~352 s (~6 min).
  - **Alliance** : quai est → nord de **Dalaran** (Montagnes d'Alterac). Cycle ~359 s ; RXP : « cycle de 6 minutes, ne pas sauter trop tôt ».
  - Type de vaisseau : « airship » (wiki, RXP), « zeppelin » (RXP, ForeverGuides), « skycutter » (un guide) [≠ sur le nom, même liaison].
- **Plateau de Skywatcher (Mulgore)** : sous-zone 17045, en haut d'un chemin au nord-ouest de Mulgore (DE Himmelsschauerplateau ; FR [client] : 2787 = Cercle terrestre). PNJ : **Muln Earthfury** (259118) et **Alaana Stormwalker** (259119). Quêtes : Welcome to Azeroth (95350), Child of Nature (94911), rendu de « Earthen Echo » (98823, chaîne de l'Excavation Site des Paluns). À pied : Les Pitons-du-Tonnerre ~42 s, Bloodhoof ~134 s [1S ForeverGuides, estimé]. Faction neuve **Earthen Ring** (2787) [1S SearchIndex].
- **Dalaran (Alterac)** : ville jouable, avec le **Skyborne Portal to Stormwind** (réservé aux Skyborne selon ForeverGuides) [1S] ; Archmage Ansirem Runeweaver donne Child of Nature ; quêtes Key to the City, An Alarming Request, Blood in the Streets, The Grave Knight, Starving Arcane, Heart of Disruption ; donjon City of Dalaran (28-35) ; réputation **Kirin Tor** (2740) [V2 pour la ville, 1S pour le reste]. Rare Lyn the Ignored 21,5 68,2 (Alterac) [1S].

---

## 12. Donjons et raids neufs : emplacement des entrées (monde ouvert)

Coordonnées ForeverGuides (Instances.lua), niveaux [V2] sauf mention. Détails des boss : voir les fiches donjons.

| Instance | Niveau | Zone, entrée | Boss (ForeverGuides) |
|---|---|---|---|
| Hall of Thanes | 13-20 | Sous Ironforge, 43,5 52,0 (carte d'Ironforge) + portail | Faldrim Anvilmar, Plunder, Durgen Dirgehammer |
| Ruins of Lordaeron | 15-22 | Au-dessus de la Fossoyeuse, Tirisfal 64,4 67,5 | Witherfang, The Baron, The Abandoned, Bjork, Rath'mael, Viktor the Vile |
| Excavation Site: Wetlands | 26-33 | Paluns 47,8 56,3 (pierre de rencontre 53,8 65,7) | Saltspine, Shadetooth, Highland Horror, Relic Guardian |
| City of Dalaran | 28-35 | Alterac 15,0 66,0 | Atrexis the Grave Knight, Arcane Anomaly, Fel Ancient, Shade of the Archmage… |
| The Drowned City | 35-42 | Large de Strangleronce 21,3 27,8 (pierre 21,8 27,8) | Zul'Alai, Var'Taka, Captain Dreadrise, Min'loth the Serpent, Gill, Umbra |
| **Krol'dok Stronghold / Bastion Krol'dok** (DE Feste Krol'dok) | 40-47 [≠ 40-45 selon le wiki de zone et games.gg] | **Rives claires 37,5 37,3** | Slavecrusher Grox, Twilight Commander Zarmok, Handler Ashka, Nar'gurk, Overseer Mugg, Bossman Toof, Kroog |
| Alcaz Prison | 48-55 | Île d'Alcaz, Marécage d'Âprefange 75,3 14,1 | Overseer Wrex, Tidemistress Ca'zass, Katerina the Cleaner, The Questioner, Blazeroar, Zarla Ober |
| Blackmaw Hold | 55-60 | Azshara 38,6 33,2 | Withermaw, Impaan the Imprisoner, Elder Shaman Bloodmane… |
| Shaper's Terrace | 58-60 | Un'Goro 48,1 6,1 (à ~20 s de Marshal's Refuge) | Titanosaur, Thunderhoof, Venomridge, Direhorn Matriarch… |
| The Barrow Deeps (raid 10) | 60 | Mont Hyjal 70,6 62,2 | Deepscar Matriarch, Elder Tangleclaw, Khalith the Dreadspinner, Amethrax, Del'lynar Songwood, Ravus and Darlissa, Sonya Darkhallow |
| Hyjal Summit (raid 20) | 60 | Mont Hyjal 89,5 32,7 | Bandalar, Ancient of Decay… The Wild King |

- Gfinity cite un donjon « The Ancient Weir » dans les Rives claires : **inventé**, à ignorer.

---

## 13. Shen'dralas et autres ajouts du monde ouvert

- **Shen'dralas** (zone exclusive Forever, patch 1.60.1) [V2 pour l'existence] :
  - Lieu : sud-est de Désolace, entre Féralas et Mulgore. Accès **à pied par la Valley of Bones** (FR non vérifié) en Désolace [V2].
  - Niveau [≠] : 35-45 (wiki) ; 55-60 (ForeverGuides, contour de carte « placeholder ») ; 40-45 ou 45-53 (Exputer) ; non confirmé par Blizzard (Overgear).
  - Neutre et contestée. Affiliations : Shen'dralar (Prince Tortheldrin), clan Magram, tribu Bristleback (FR non vérifié). Hubs : Bristleback Retreat (43), Evenshade Overlook, Outcast Hideaway ; sous-zones Magram Front, Shen'dralas, Valley of Bones [1S wiki].
  - Quêtes citées : Bristleback Retreat (43, niveau 35 requis, Orgrul → Hagiak, 3 600 XP, +500 réputation Magram), Bone Raising (40), Corrupting Tears (42), Long-Term Solutions (43), Mountain of Bones (42) ; liens avec Maraudon et Razorfen Downs [1S].
  - Hotfix 11/11 : on peut de nouveau monter à cheval dans les lieux nommés de Shen'dralas [V2].
  - Absente du guide RXP du joueur [D].
- **Bandarion Keep** (Tirisfal ouest, 21,5 48,0) : ancien Dawn's Watch, **paladins réprouvés** dirigés par Danitha Morr ; maîtresse paladin Hilda the Breaker, écurie, forge ; pas d'auberge ni de banque. Quêtes : « Bandarion Keep » (96899, ~niveau 11, guide Mort-vivant RXP), A Righteous Cause, A Second Home [V2 : wiki + RXP].
- **Tidegear Coast** : point de vol Alliance en Dun Morogh, ~19,0 15,2 (position « estimée ») [1S ForeverGuides].
- **Azeroth Commerce Authority** (Alliance) au camp de Three Corners (Carmines) et **Durotar Supply and Logistics** (Horde) à l'ouest de La Croisée : on y échange des caisses de butin contre de la réputation et du **Merchant's Favor** [1S wiki]. Le barème de réputation du wiki vient de Season of Discovery : non vérifié pour Forever [Classic/SoD].
- **Darkspear Islands** : nouveau champ de bataille (Durotar) ; réputations neuves Theramore Expeditionary Force (2799) et Darkspear Raiders (2798) [1S].
- **Pix Xizzix** (Baie-du-Butin) : quêtes hebdomadaires au niveau 60 + échange des **Tarnished Undermine Reals** [1S wiki].
- **Bibliothèques** : Garion Wendell (Hurlevent) et Owen Thadd (Fossoyeuse), quêtes de livres [1S wiki].
- **Campement** : débloqué vers le niveau 5 auprès d'un aventurier près du hub principal de la zone de départ [1S wiki].
- **Maîtres de classe** : double spécialisation au niveau 40 (50 po) [1S wiki].
- **Maîtres de métier** : ajoutés dans les zones de départ, à Alterac, à Zéphras et dans les Rives claires (wiki + changelog ForeverGuides) [V2].
- **Rares neufs dans les zones de départ** (ForeverGuides) [1S] : Tirisfal (Blightsculler 18,1 55,4 ; Coldrasp 19,8 65,3 ; Decrepit Harvester 53,7 56,7 ; The Condemned One 65,9 46,6), Teldrassil (Wrathvine 56,4 67,6 ; Nightscreech 46,4 33,6), Mulgore (Stormherald Ukta 60,0 58,2 ; Thornstarter Igleg 59,2 30,6 ; Snarlsnout 33,2 63,6), Dun Morogh (Ghostfang 74,8 63,4), Elwynn (Elder Finseer 78,6 56,2 ; Matriarch Bristlefur 60,0 81,0), Durotar (Dustwind Eggtender 51,4 19,2 ; Shal'ma 63,6 95,6).

---

## 14. Réputations neuves (liste)

Liste du fichier ForeverGuides SearchIndex.lua (ID de faction), FR quand trouvé [1S sauf mention] :

| Faction (EN) | FR | Où | Camp |
|---|---|---|---|
| Brotherhood of the Horse (2826) | Confrérie du Cheval [V2] | Rives claires | Alliance |
| Bolder'ok Clan (2782) | Clan Bolder'ok [V2] | Rives claires | Horde |
| Powderfuse (2827) | FR [client] : 2827 = Poudremèche (« Poudremèche » pour le port) | Rives claires | Neutre ; paliers Amical, Honoré et Révéré visibles selon expcarry [1S, vendeur], aucune source fiable sur le gain |
| Guardians of Hyjal (2765) | FR [client] : 2765 = Gardiens et gardiennes d’Hyjal pour Forever | Mont Hyjal | Neutre |
| Barkskin Burrow (2747) | FR [client] : 2747 = Terrier des Peau-d’écorce | Mont Hyjal | Neutre (départ Hostile) |
| High Order (2779) / Windshapers (2778) | FR [client] : 2779 = Ordre suprême, 2778 = Sculpte-vents | Zéphras (Skyborne) | Alliance / Horde |
| Nightclaw Druids (2758) | FR [client] : 2758 = Druides et druidesses de la Noctegriffe | Zéphras ? [D] | — |
| Earthen Ring (2787) | FR [client] : 2787 = Cercle terrestre | Skywatcher ? [D] | — |
| Kirin Tor (2740) | FR [client] : 2740 = Kirin Tor | Dalaran | — |
| Cenarion Scouts (2719), The Watchers (2819) | FR [client] : 2719 = Éclaireurs et éclaireuses du Cercle cénarien, 2819 = Les Guetteurs | Non localisé | — |
| Theramore Expeditionary Force (2799) / Darkspear Raiders (2798) | FR [client] : 2799 = Troupe d’intervention de Theramore, 2798 = Chevaucheurs et chevaucheuses sombrelances | Champ de bataille Darkspear Islands [D] | Alliance / Horde |
- Rives claires : réputation **uniquement par les quêtes** (10 à 500 par quête, jusqu'à 1 500 pour le dernier combat de l'arène), pas de monstres, pas de répétable, **aucun intendant ni objet lié à un palier**, plafond Amical (ConquestCapped [1S, vendeur]) ; WowCarry confirme l'absence d'intendant pour Bolder'ok [V2 sur ce point, deux vendeurs]. Les boosters vendent pourtant « Exalté » pour la Confrérie du Cheval [≠].

---

## 15. Montures neuves (monde ouvert et boutique)

Source : ForeverGuides Mounts.lua (noms et icônes tirés des données Forever ; « vendeurs, prix et lieux de l'ère Classic, pas tous vérifiés dans Forever ») [1S sauf mention]. Prix : 200000 cuivres = 20 po ; 2000000 = 200 po.

| Monture | Niveau | Source |
|---|---|---|
| Empyrean / Stormy / Umber Galestrider | 40 | Vendeur PNJ 265756 (20 po), quête « Your First Riding Galestrider » (Skyborne) |
| Regal Galestrider | 40 | Inconnue |
| Swift Empyrean / Stormy / Umber Galestrider | 60 | PNJ 265756, 200 po |
| Swift Regal Galestrider | 60 | Inconnue |
| Reins of the Striped Dawnsaber (ID 274706) | 40 | Lelanai (Darnassus), quête « Your First Feline Friend » |
| Black Skeletal Horse (276063) | 40 | Zachariah Post (Fossoyeuse), quête « A Steed in Death as They Were in Life » |
| White Kodo (275993) | 40 | Harb Clawhoof (Mulgore) |
| Lavender Kodo | 40 | Inconnue |
| Ochre Skeletal Warhorse | 60 | Zachariah Post, 200 po |
| Reins of the Pack Kodo | 60 | Réputation **Azeroth Commerce Authority, Exalté** ; vendeurs PNJ 256400 / 256736 |
| Reins of the Spectral Bear | 60 | Récompense Legacy à **55 points Legacy** [V2 : wiki + ForeverGuides] |
| Cerulean Prideclaw, Veteran Adventurer's Loyal Companion | 40-60 | **Packs Skyborne** (boutique) [V2] |
| Crimson Rooster, Dark / Green / Purple Skeletal Horse, Swift Spectral Tiger, Spectral Wolf Pack, Verdant Sea Turtle | 60 | Source inconnue |
- **Quêtes « première monture » au niveau 40**, par race (ID) : Your First Riding Wolf (96994, orc), Your First Riding Raptor (96989, troll), A Steed in Death as They Were in Life (96997, mort-vivant), Your First Riding Ram (97017), Your First Mechanostrider (97046), Your First Feline Friend (95511), Your First Riding Galestrider (96996) [1S].
- **Monte** : apprenti (montures 60 %) au niveau 40 pour 90 po ; compagnon (épiques) au niveau 60 pour 900 po [1S wiki ; games.gg confirme « Apprentice Riding at level 40 »].
- **Marché noir** : Deathcharger's Reins vue aux enchères à 3 000 po en bêta (section 8).

---

## 16. Pièges et conseils pratiques (monde ouvert neuf)

- **Horde dans les Rives claires** : sans le point de vol de Rog'mar, le trajet est long. Le plus simple : bateau Tanaris → Poudremèche, puis à cheval vers Rog'mar (~59 45). Prendre le point de vol de Kargath en passant si on vient des Terres Ingrates [V2].
- **PvP** : zone contestée. Les quêtes Horde envoient tuer des PNJ alliés (Farholde Priest / Scout, Meadowsbrook Farmhand) et inversement (Rog'mar Poacher, Trainee) : on croise l'autre faction. Côté Alliance, attaquer Clubtoe (ogre de la Horde) active le PvP [V2 RXP].
- **Élites à grouper** : Ombassa (invocation toutes les 5 min), Chogg'Zac, Snargl, Ghostmaw, Old Rot-Chum, Blademaster Kaijo, Krek, Overlord Kilgar, Scaldaron (très difficile), Chub'chob (16 000 PV) [V2].
- **Twilight Corrupter** : débuff -30 aux caractéristiques pendant 30 min. Tuer vite ou éviter [1S RXP].
- **Achats de quête** : 5 Holy Candle (35 pa, 30 remboursées), Fresh Chum 80 pa, Expired Poison 15 pa, Goblin Degreaser 40 pa, Pay to Play 1 po ; 20 Mageweave Cloth (Wound Dressings) ; 8 Solid Sharpening Stone (The Sharpest of Blades) [1S RXP].
- **Fuzzle** (Sunnyglade) part et revient : repasser plus tard ; à la fin de l'escorte il devient hostile [1S RXP].
- **Mont Hyjal** : Darkwhisper Gorge est pleine d'élites niveau 60. Prendre la potion de Long-guet ou arriver 57-58 ; le point de vol de Bluebell ne fonctionne qu'après un passage à pied [V2].
- **Skyborne** : sans pack payant, on visite Zéphras mais on ne finit pas la campagne [V2].
- **Gfinity** : guide des Rives claires faux de bout en bout. Ne jamais le citer.

---

## 17. Contradictions et points non vérifiés

- **Niveau des Rives claires** [≠] : 35-45 (wiki de zone, Blizzard) / 36-44 (client, ForeverGuides, games.gg) / 33-54 (wiki général). Quêtes réelles ~36-47.
- **Niveau du Bastion Krol'dok** [≠] : 40-47 (ForeverGuides, wiki général) contre 40-45 (wiki de zone, games.gg). Gfinity / précoces : 40-55.
- **Shen'dralas** [≠] : 35-45 / 40-45 / 45-53 / 55-60. Non tranché.
- **Point de vol à Poudremèche** [≠] : maîtres de vol sans routes (games.gg) ; aucun point de vol (un créateur) ; « point de vol Alliance » (un résumé de recherche).
- **Nom du vaisseau de Valanaar** [≠] : airship, zeppelin ou skycutter selon les sources (même liaison).
- **Marché noir** : tout vient de la bêta (septembre). Stock et prix après le lancement non confirmés. Pyrite à 5 po : une seule mention.
- **Réputations des Rives claires** : plafond Amical et absence d'intendant selon des vendeurs (ConquestCapped, WowCarry) ; « Exalté » vendu par des boosters. Réputation Powderfuse : système de gain inconnu.
- **Récompenses des quêtes des Rives claires** : beaucoup viennent de ConquestCapped (vendeur d'or) ; seules l'anneau de l'arène, Dunston's Ogre Duster et les armes d'Eye of Mugg sont recoupées avec games.gg.
- **Coordonnées des PNJ des Rives claires** [D] : calculées depuis les coordonnées monde de RXP (±1).
- **Rares** : liste ForeverGuides au 25/11 ; niveaux souvent absents (l=0).
- **Martha Vaulecoup, Hamur, Poing-Serré** : noms FR / EN tirés de ConquestCapped ; Clugfist = Poing-Serré recoupé par la position.
- **Montures** : sources de plusieurs montures inconnues ; prix ForeverGuides possiblement Classic.
- **Tidegear Coast, Three Corners, Skywatcher Plateau** : pas recoupés sur le web (budget de recherche épuisé).
- **Noms FR non trouvés** : Powderfuse (faction), Twilight's Shroud, Sunnyglade, Wheeler's Grange, Bolder'ok, Tainted Foothills, Summit of Eternity, Skywatcher Plateau, Barrow Deeps, Shen'dralas, la plupart des quêtes.

---

## 18. URL consultées

- https://warcraft.wiki.gg/wiki/Riverglades
- https://warcraft.wiki.gg/wiki/Powderfuse_Port
- https://warcraft.wiki.gg/wiki/Zephras_Isle
- https://warcraft.wiki.gg/wiki/Shen'dralas
- https://warcraft.wiki.gg/wiki/Bandarion_Keep
- https://warcraft.wiki.gg/wiki/WoW_Forever
- https://warcraft.wiki.gg/wiki/Azeroth_Commerce_Authority
- https://warcraft.wiki.gg/wiki/Tidegear_Coast (404)
- https://www.warcrafttavern.com/forever/guides/how-to-get-to-the-riverglades/
- https://www.warcrafttavern.com/forever/news/all-new-zones-areas-in-wow-forever-revealed-at-blizzcon/
- https://www.warcrafttavern.com/forever/news/riverglades-mob-nerfs-wow-forever-hotfixes-for-november-11/
- https://games.gg/world-of-warcraft/guides/wow-forever-riverglades-leveling-guide-how-to-get-there-and-quests/
- https://games.gg/world-of-warcraft/guides/wow-forever-mount-hyjal-guide-level-quests-rewards-and-raids/
- https://www.method.gg/wow-forever/guardians-of-hyjal-reputation-guide-and-all-item-rewards-in-wow-forever
- https://gamewave.fr/world-of-warcraft-forever/wow-forever-comment-se-rendre-dans-la-zone-des-rives-claires-riverglades/
- https://gamewave.fr/world-of-warcraft-forever/wow-forever-ou-se-trouve-le-marche-noir/
- https://kami-labs.fr/wow-forever/marche-noir-wow-forever-riverglades/
- https://conquestcapped.com/guides/fr/wow-forever/wow-forever-riverglades-reputations/ (vendeur d'or)
- https://www.pcgames.de/World-of-Warcraft-Spiel-42971/News/neue-Quests-Fan-zieht-erste-Bilanz-1558254/
- https://us.forums.blizzard.com/en/wow/t/2403040/23 (hotfixes Forever, 10/12)
- https://www.gfinityesports.com/article/world-of-warcraft-forever-riverglades-zone-leveling-guide (non fiable, contenu inventé)
- https://www.pcgamer.com/games/world-of-warcraft/world-of-warcraft-forever-players-find-black-market-npc-who-sells-a-15-day-movement-speed-buff-and-other-rare-items-that-nobody-can-afford-yet/ (tronqué)
- https://www.playnews.gg/guides/nouvelles-zones-wow-forever-a-quel-niveau-aller-aux-rives-claires-a-hyjal-a-zephras (403)
- https://www.icy-veins.com/wow-forever/news/this-quest-makes-the-run-to-mount-hyjal-in-wow-forever-much-easier/ (403)
- Vus seulement en résultats de recherche : icy-veins.com (200 quêtes de bêta), exputer.com (zones), overgear.com, expcarry.com, wowcarry.com (vendeurs).
