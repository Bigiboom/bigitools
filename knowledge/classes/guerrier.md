# Guerrier : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Le guerrier de Forever a une rage normalisée par la vitesse de l'arme, des arbres de talents refondus (Spearing Strike, Bloodthrill, Weaponmaster, Reckless Swings, Vanguard, Bastion…), Victory Rush et Tactical Mastery de base, et Thunder Clap utilisable en posture défensive. Ne réponds jamais de mémoire Classic sur les talents, les valeurs ou les builds. **Retouche du 15/12 (US) / 16/12 (EU) annoncée mais pas confirmée en jeu** au moment de la rédaction (voir §3). Si un point manque ici, dis « non vérifié pour Forever ».

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie le 4/11/2026, niveau max 60, 51 points de talent, 5 points par rangée, premier talent au niveau 10).
- Légende : **[V2]** 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit · **[Classic]** info Classic non confirmée pour Forever · **[A]** données de l'addon ForeverGuides installé (extraites du client, voir dates ci-dessous) · **[FR-client]** nom français lu dans le cache du client français de l'auteur (fichier SavedVariables de ForeverAuras, généré par le jeu).
- Patchs et hotfixes pris en compte (post Blizzard « WoW: Forever Hotfixes », dernière section datée du **14/12**) :
  - Hotfixes guerrier des 6, 9, 10, 13, 16, 23 et 25/11.
  - 1/12 : changements généraux (Endurance, consommables, +20 % de dégâts des monstres extérieurs). Rien de spécifique au guerrier.
  - 3/12, 4/12, 7/12 : **rien pour le guerrier** (Warcraft Tavern 4/12, Timesaver « Warrior is not in this round »).
  - 10/12 : raids Barrow Deeps et Hyjal Summit, dégâts de mêlée de tous les ennemis −25 % (concerne les tanks).
  - 12/12 : **retouche guerrier annoncée** pour la maintenance du 15/12 (US) et du 16/12 (EU). Aucune confirmation « live » trouvée.
  - 14/12 : butin des 3 raids amélioré. Rien de spécifique au guerrier.
- **Données locales** (addon ForeverGuides, `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\`) :
  - `TalentTrees.lua` (données du 24/11) : arbres, rangs, prérequis. **Attention** : certains textes de talents y sont restés à la valeur bêta (Spearing Strike 40/80 %, Bloodthirst 35 %, Defiance 15 %, 2H Spec 1-3 %). Les sources de décembre donnent d'autres valeurs (voir §2 et §15).
  - `Spells_WARRIOR.lua` (7/11) : sorts, rangs, niveaux, IDs Forever.
  - `TrainerCosts.lua` (7/10) : prix des sorts, marqués « données Forever » mais « non confirmés en jeu ».
  - `Trainers.lua` : position des maîtres d'armes **issue de Classic 1.12**, non vérifiée pour Forever.
  - `Builds.lua` : 3 builds de leveling (auteur « Wosande ») avec ordre des points, décodés au §4.
  - `Macros.lua`, `MacroSystem.lua` : macros guerrier.
- Guides lus et leur date :
  - Method (Babyhoof) : leveling 14/11 ; Arms, Fury, Protection 14/12 (patch 1.60.1).
  - Metabot : comparatif Forever/Classic, client 1.60.1.71346 (sans date).
  - classicwowforever.com (page guerrier) : 12/12 (build 1.60.1.71037).
  - Warcraft Tavern (Passion) : guides guerrier, leveling, Arms, Fury, Protection. **Sans date**, certains passages datent de la bêta (ex. talent Toughness cité alors qu'il est supprimé).
  - Timesaver : 4/12, contrôlé le 12/12. **Site de boost** : prudence.
  - warcraft.wiki.gg « Warrior abilities (Forever) » : modifiée le 4/11.
  - Blizzard « Class Deep Dives: Priest and Warrior » : 30/09 (**bêta**).
  - Kami-labs (FR) : 30/09 (**bêta**), utile surtout pour des noms français.
  - theclick.gg (Legacy of Valor) : 10/12.
- **Sources inaccessibles** : recherche web épuisée en cours de travail (quota de session). Corps des guides Wowhead illisible (seuls titre, auteur, date). Icy Veins et Mobalytics non lus (403 constaté pour d'autres fiches). Pages de sorts Wowhead `/fr/forever/` : 404.
- **Guides périmés** : tout texte d'avant le 4/11 (bêta) peut être faux. Tout guide d'avant le 16/11 ignore les correctifs Fury (Unbridled Wrath, Flurry, Reckless Swings avec Heroic Strike/Cleave). Tout guide d'avant le 16/12 ignore le buff de Mortal Strike, Spearing Strike, Enrage et Iron Will.

## 1. Changements Forever vs Classic (section la plus importante)

### Rage (mécanique refondue)
- **Rage normalisée par la vitesse de l'arme**, plus par les dégâts **[V2]** (Blizzard bêta, Warcraft Tavern, Timesaver). Thunderfury donne autant de rage qu'une épée de départ de même vitesse (WT).
- Coups critiques : **+75 % de rage** par rapport à un coup normal **[1S Blizzard bêta]**.
- Rage sur dégâts subis : l'armure ne réduit plus la rage gagnée (calcul comme si l'armure valait toujours 50 % de réduction). Les absorptions (Power Word: Shield…) ne la réduisent plus non plus **[1S Blizzard bêta]**.
- Ressenti : génération de rage **très basse comparée à Classic** (WT) ; Kami-labs (bêta) estimait ~15 rage par coup au 60 contre 23 à 46 en Vanilla. Les chiffres exacts ne sont pas vérifiés au 60.
- Conséquence : pas de rage « gratuite » grâce à une grosse arme lente. Une arme lente reste meilleure pour les techniques instantanées (dégâts de l'arme), pas pour la rage **[D]**.

### Sorts ajoutés ou rendus de base
- **Tactical Mastery / Maîtrise tactique [FR-client]** : passif de base appris au **niveau 14** chez le maître (15 pa [A]). Garde **10 rage** au changement de posture **[V2]** (Blizzard, Metabot, wiki, cwf).
- **Victory Rush / Ivresse de la victoire [FR-client]** : appris au **niveau 20** (40 pa [A]). Instantané, sans coût en rage (Method), dégâts selon la PA, **soigne 10 % des PV max**, recharge **30 s**, utilisable 20 s après avoir tué un ennemi non négligeable (qui donne XP ou honneur) **[V2]** (Blizzard, Metabot, Kami). ID Forever 402927 [A].
- **Slam / Heurtoir [FR-client]** : nouveau **rang 1 au niveau 20** (ID 1240193 [A]) : 15 rage, incantation 1,5 s, **recharge 15 s**, dégâts de l'arme +16 **[1S Metabot]**. Les rangs 2-5 (30, 38, 46, 54) ont aussi une recharge **[V2]** (Metabot, cwf).
- **Improved Shield Block**, **Improved Taunt**, **Improved Battle Shout**, **Improved Demoralizing Shout** : intégrés de base (talents supprimés) **[V2]** (Blizzard bêta, Metabot).

### Sorts modifiés
| Sort (FR) | Forever | Classic | Fiabilité |
|---|---|---|---|
| Thunder Clap / Coup de tonnerre | Recharge **6 s** (4 s), monte avec la PA, **utilisable en posture défensive**, menace réduite. Rang 6 : 103 dégâts, −20 % de vitesse d'attaque 30 s | Combat seulement | [V2] Blizzard, Metabot, WT |
| Battle Shout / Cri de guerre | Durée **3 min** (2 min), bonus de PA **réduit** (rang 7 : 139 PA selon Metabot) | 2 min | Réduction [V2], valeur [1S] |
| Demoralizing Shout / Cri démoralisant | Durée **45 s** (30 s). Rang 5 : −196 PA | 30 s | [1S Metabot] |
| Rend / Pourfendre | Forte progression avec la PA | sans PA | [1S Blizzard bêta] |
| Sunder Armor / Fracasser armure | Utilisable même sous un Expose Armor plus fort. Menace selon la PA | bloqué par Expose Armor | [V2] Blizzard, fiche voleur (Blizzard/Wowhead) |
| Revenge / Vengeance | Rang 6 : 138-168 (81-99) ; 25 % de la PA (22,5 % en défensive) | | Dégâts [1S Metabot] ; PA [1S cwf, données du jeu] |
| Shield Slam / Heurt de bouclier | Rang 1 : 421-439 ; rang 4 : **640-670** (342-358) ; 50 % de chance de dissiper 1 effet magique ; plus de valeur de blocage | | [V2] Metabot, addon |
| Shield Block / Maîtrise du blocage | Bloque **2 attaques**, dure **7 s** (5 s), +75 % de blocage | 1 attaque, 5 s | [V2] Metabot, Kami, cwf |
| Shield Wall / Mur protecteur | Recharge **15 min** (30), dure 12 s, −60 % de dégâts | 30 min | [V2] Metabot, Kami, Method |
| Retaliation / Représailles | Recharge **15 min** (30) | 30 min | [V2] Blizzard, Metabot |
| Recklessness, Retaliation, Shield Wall | **Ne partagent plus de recharge** | recharge commune | [1S Blizzard bêta] |
| Taunt / Provocation | Recharge 8 s (10) | 10 s | [1S Metabot] |
| Berserker Rage / Rage berserker | Niveau **30** (32), dure 10 s. Retire Sap depuis le 13/11 | 32 | [V2] Metabot, Blizzard |
| Bloodthirst / Sanguinaire | **Ne soigne plus**. 45 % de la PA +30, **+10 % de vitesse 10 s**, 30 rage, recharge 6 s | soin | Voir §2 [≠ 35/45 %] |
| Death Wish / Souhait mortel | +20 % de dégâts physiques, immunité à la peur, **+5 % de dégâts subis** (au lieu de −20 % armure/résistances), 30 s, 10 rage, recharge 3 min | | [V2] Metabot, cwf, Blizzard |
| Concussion Blow / Bourrasque | 10 rage (15), étourdit 5 s | 15 rage | [V2] Metabot, addon |
| Charge | Inutilisable en combat (comme Classic). En posture défensive seulement avec le talent Vanguard | | [V2] |
| Mortal Strike / Frappe mortelle | Dégâts de l'arme +85 (rang 1), −50 % de soins 10 s. **150 % des dégâts de l'arme à partir du 15-16/12** | | [V2] addon, Blizzard |

### Talents supprimés
- **Toughness** (armure +10 %), **Improved Shield Block**, **Improved Taunt**, **One-Handed Weapon Specialization** **[V2]** (Metabot, Blizzard bêta).
- **Axe, Mace, Sword et Polearm Specialization** : remplacés par **Weaponmaster** **[V2]**.
- **Improved Demoralizing Shout**, **Improved Battle Shout**, **Improved Cleave** **[1S Metabot]** (Improved Cleave cité « modifié » en bêta par Blizzard, absent de l'arbre final de l'addon **[A]**).
- Les talents bêta « Boundless Rage », « Raging Blows », « Precision » de Blizzard (30/09) **n'existent pas** dans l'arbre final [A] : ne pas les conseiller.

### Divers classe
- Armures : tissu, cuir, mailles dès le niveau 1 ; **plaques au 40** chez le maître **[V2]** (WT, addon). Pas de malus à porter plus léger, seulement moins d'armure (WT).
- **Ambidextrie au 20** chez le maître ; **armes d'hast seulement à partir du 20** **[V2]** (WT, addon).
- Toutes armes sauf baguettes, boucliers compris (WT).
- Les Skyborne (nouvelles races) démarrent avec beaucoup plus de compétences d'armes (WT) **[1S]**.
- Double spécialisation au **niveau 40** **[V2]** (WT leveling, Blizzard bêta). Les talents se changent chez un maître de classe en capitale (Blizzard bêta).
- Les sorts appris ne s'ajoutent plus seuls aux barres d'action (cwf) **[1S]**.
- Le toucher et le critique s'appliquent à tous les types d'attaque ; les bonus de compétence d'arme sont remplacés par l'**Expertise** (WT) **[1S]**.
- **Hotfix général du 1/12** : 1 point d'Endurance au-delà de 20 = 15 PV (10 avant) ; nourriture, bandages et potions de soin +25 % ; **monstres extérieurs +20 % de dégâts** ; donjons 50+ +10 % **[V2]**.

## 2. Talents Forever : les 3 arbres avec valeurs

Arbres lus dans l'addon **[A]** (24/11), valeurs recoupées avec Metabot, cwf (12/12) et Blizzard. « Rangée » = tier (rangée 1 = 0 point requis, +5 points par rangée). Nom français : **[FR-client]** si lu dans le cache du jeu, sinon nom de Kami-labs (bêta, 30/09) **[FR-Kami]**, sinon « FR non trouvé ».

### Armes (Arms)
| Rang. | Talent EN | FR | Pts | Effet au rang max | Statut |
|---|---|---|---|---|---|
| 1 | Improved Heroic Strike | Frappe héroïque améliorée [client] | 3 | Heroic Strike −3 rage | inchangé |
| 1 | Deflection | Déviation [client] | 5 | +5 % de parade | inchangé |
| 1 | Improved Rend | Pourfendre amélioré [client] | 3 | Rend +35 % (12/23/35) | modifié |
| 2 | Improved Charge | Charge améliorée [client] | 2 | Charge +6 rage | inchangé |
| 2 | Improved Tactical Mastery | Maîtrise tactique améliorée [FR-Kami] | 3 | +5/10/15 rage gardée, soit **25 au total** avec le passif [V2 cwf, Kami ; Blizzard bêta disait 3 par point] | 3 rangs (5 dans Classic) |
| 2 | Improved Overpower | Fulgurance améliorée [FR-Kami] | 2 | Overpower +50 % de critique | déplacé (rangée 3 → 2) |
| 3 | Anger Management | Maîtrise de la Rage [client] | 1 | 1 rage / 3 s en combat, perte de rage hors combat −30 %. Requiert Improved Tactical Mastery 3/3 | modifié |
| 3 | Deep Wounds | Blessures profondes [client] | 3 | Critiques : saignement de 60 % des dégâts moyens de l'arme en 12 s. Requiert Improved Rend 3/3 | inchangé |
| 4 | **Spearing Strike** | **Frappe transperçante** [FR-client] | 1 | Voir encadré | **nouveau** |
| 4 | Two-Handed Weapon Specialization | Spécialisation Arme 2M [client] | 3 | **[≠]** +6 % (2/4/6, cwf 12/12) ou +3 % (1/2/3, addon) | 3 rangs (5 dans Classic) |
| 4 | Impale | Empaler [client] | 2 | +20 % au bonus de dégâts critiques des techniques. Requiert Deep Wounds 3/3 | modifié |
| 5 | **Bloodthrill** | Exaltation sanguinaire [FR-Kami] | 2 | Coups de main droite sur une cible sous Rend : 10/20 % de chance d'activer Overpower (6 s) [V2 Metabot, cwf] | **nouveau** |
| 5 | Sweeping Strikes | **Attaques circulaires** [FR-client] | 1 | Les 5 prochaines attaques touchent une cible proche de plus. Depuis le 10/11, ne perd plus de charges sans 2e cible | inchangé |
| 5 | **Weaponmaster** | Maître d'armes [FR-Kami] | 5 | Hache/hast : +5 % crit ; masse/bâton : ignore 15 % de l'armure ; épée : 5 % d'attaque supplémentaire | **nouveau** |
| 6 | Improved Slam | Heurtoir amélioré [FR-Kami] | 2 | Incantation et GCD de Slam −0,5 s, Slam ne retarde plus le swing, recharge réduite **[≠]** (−3 s addon, −2,5/−5 s cwf) | déplacé de Fureur |
| 6 | Improved Hamstring | Brise-genou amélioré [client] | 3 | 15 % de chance d'immobiliser 5 s | inchangé |
| 7 | Mortal Strike | **Frappe mortelle** [FR-client] | 1 | Requiert Sweeping Strikes | voir §1 et §3 |

**Spearing Strike / Frappe transperçante** (ID 1310222 [A]) :
- Instantané, recharge **20 s**, portée de mêlée [V2 cwf, Kami].
- Dégâts : **75 % de l'arme +75 % contre Géants, Draconiens et cibles montées** [V2 Metabot, cwf : « 40 %+80 % avant le 2/11 »]. L'addon et Kami affichent encore 40 %+80 % (périmé).
- Démonte la cible [V2 Metabot, Blizzard bêta].
- Requiert la **posture de combat** ; plus besoin d'arme à deux mains depuis le 1/10 [1S cwf].
- **Avant le 15-16/12 : coûte 15 rage. Après : génère 15 rage**, et le bonus s'applique aussi contre une cible sous absorption physique (Ice Barrier, Mana Shield, Power Word: Shield, Templar's Bulwark) [V2 Blizzard, WT, wow.gg].

### Fureur (Fury)
| Rang. | Talent EN | FR | Pts | Effet au rang max | Statut |
|---|---|---|---|---|---|
| 1 | Booming Voice | Voix tonitruante [client] | 5 | Cris +50 % de zone, −25 % de rage (cwf : Piercing Howl −25 %) | modifié |
| 1 | Cruelty | Cruauté [client] | 5 | +5 % de critique en mêlée | inchangé |
| 2 | **Lingering Rage** | Rage rémanente [client] | 5 | La rage commence à baisser 10 s plus tard hors combat (2/4/6/8/10) | **nouveau** |
| 2 | Unbridled Wrath | Colère déchaînée [FR-Kami] | 5 | 60 % de chance de +1 rage par coup d'arme (2 avec une arme à deux mains selon Blizzard bêta et Kami, non confirmé à la sortie). Depuis le 16/11, marche aussi avec Heroic Strike et Cleave | modifié |
| 3 | **Furious Precision** | Précision furieuse [client] | 3 | +10 % de toucher de la main gauche (4/7/10) | **nouveau** |
| 3 | Piercing Howl | **Hurlement perçant** [FR-client] | 1 | Hébète les ennemis proches : −50 % de vitesse 6 s | inchangé |
| 3 | Blood Craze | Folie sanguinaire [client] | 3 | Rend 3 % des PV en 6 s après un critique subi ou un coup de plus de 20 % des PV max. Son soin ne crée plus de menace (cwf) | modifié |
| 3 | Enrage | Enrager [client] | 5 | **Jusqu'au 15-16/12** : 30 % de chance, après un coup subi, de +10 % de dégâts physiques 12 s. **Après** : voir §3 | modifié |
| 4 | Dual Wield Specialization | Spécialisation Ambidextrie [FR-Kami] | 5 | Main gauche +25 % de dégâts et +50 % de rage (rage non confirmée par cwf) | modifié |
| 4 | **Reckless Swings** | Frappes téméraires [client] | 1 | Coûte 25 % des PV de base : les 4 prochains swings en 8 s donnent chacun +5 rage, recharge 15 s [V2 Metabot, cwf]. Active Gore Drinker | **nouveau** |
| 4 | Improved Execute | Exécution améliorée [client] | 2 | Execute −5 rage (−3/−5) | modifié |
| 5 | Improved Berserker Rage | Rage berserker améliorée [FR-Kami] | 2 | Berserker Rage donne 10 rage et 100 % de chance de retirer les ralentissements | modifié |
| 5 | Death Wish | **Souhait mortel** [FR-client] | 1 | Voir §1 | modifié |
| 5 | **Gore Drinker** | Tripes désaltérantes [client] | 2 | Après Enrage, Berserker Rage, Bloodrage, Death Wish, Reckless Swings ou Bloodthirst : les 3 prochaines attaques rendent 1 % des PV max chacune. Requiert Blood Craze 3/3 ; soin sans menace | **nouveau** |
| 5 | Improved Intercept | Interception améliorée [client] | 2 | Intercept −10 s de recharge | inchangé |
| 6 | **Improved Whirlwind** | Tourbillon amélioré [client] | 2 | +30 % de dégâts sur l'ennemi le plus proche (15/30) ; **[≠]** −2 s de recharge (Metabot) ou −0,5 s d'« incantation » (cwf) | **nouveau** |
| 6 | Flurry | Rafale [FR-Kami] | 3 | +30 % de vitesse d'attaque pour 3 swings après un critique (10/20/30, cwf). Ne requiert plus Death Wish. Depuis le 16/11, Heroic Strike et Cleave ne consomment plus ses charges | 3 rangs (5 dans Classic) |
| 7 | Bloodthirst | **Sanguinaire** [FR-client] | 1 | Requiert Death Wish. **[≠]** 45 % de la PA +30 (Metabot, cwf : « relevé de 35 % le 2/10 ») contre 35 % (addon, Kami bêta) | modifié |

> ⚠ Hotfix du 16/12 : correction d'un bug : le talent Enrage (Fureur) ne donnait pas le bon bonus de dégâts après un coup critique subi.

### Protection
| Rang. | Talent EN | FR | Pts | Effet au rang max | Statut |
|---|---|---|---|---|---|
| 1 | Improved Bloodrage | Rage sanguinaire améliorée [client] | 2 | Toute la rage de Bloodrage +50 % | modifié |
| 1 | Shield Specialization | Spécialisation Bouclier [FR-Kami] | 5 | +5 % de blocage ; 100 % de chance de +5 rage par blocage | modifié |
| 1 | **Iron Will** | Volonté de fer [client] | 5 → **3** | **Jusqu'au 15-16/12** : peurs et étourdissements −15 % (3/6/9/12/15, 5 points). **Après** : 3 points, 5/10/15 % | **nouveau** à cet endroit |
| 2 | Anticipation | FR non trouvé | 5 | **+20 en Défense** (double de Classic) | modifié |
| 2 | Improved Revenge | Vengeance améliorée [client] | 3 | Revenge +60 % de dégâts (plus d'étourdissement) | modifié |
| 2 | Improved Thunder Clap | Coup de tonnerre amélioré [FR-Kami] | 3 | Thunder Clap −6 rage | déplacé d'Armes |
| 3 | Last Stand | **Dernier rempart** [FR-client] | 1 | +30 % des PV max pendant 20 s (perdus ensuite). Recharge 3 min (Method) | inchangé |
| 3 | **Master of Defense** | Maîtrise de la défense [FR-Kami] | 2 | 100 % de chance de +5 rage sur esquive ou parade avec un bouclier. Requiert Shield Specialization 5/5 | **nouveau** |
| 3 | Improved Disarm | Désarmement amélioré [client] | 3 | Disarm −20 s de recharge | modifié |
| 3 | Defiance | Défi [client] | 3 | Menace en défensive avec un bouclier : **[≠]** +20 % (7/13/20, Metabot et cwf) ou +15 % (addon) | modifié |
| 4 | Improved Sunder Armor | Fracasser armure amélioré [client] | 3 | Sunder −3 rage | inchangé |
| 4 | **Vanguard** | Avant-garde [FR-Kami] | 1 | Charge utilisable en posture défensive | **nouveau** |
| 4 | Improved Shield Bash | Coup de bouclier amélioré [client] | 2 | 100 % de chance de réduire au silence 3 s | déplacé |
| 5 | Improved Shield Wall | Mur protecteur amélioré [FR-Kami] | 2 | Recharge de Shield Wall −11 min (−5,5/−11), donc **4 min** | modifié |
| 5 | Concussion Blow | **Bourrasque** [FR-client] | 1 | Étourdit 5 s, 10 rage | coût réduit |
| 5 | **Focused Rage** | Rage focalisée [FR-Kami] | 3 | Techniques offensives −3 rage | **nouveau** |
| 6 | **Bastion** | Bastion [FR-Kami] | 5 | +10 % de tous les dégâts avec un bouclier | **nouveau** |
| 7 | Shield Slam | **Heurt de bouclier** [FR-client] | 1 | Requiert Concussion Blow | dégâts relevés |

> ⚠ Hotfix du 18/12 : Iron Will (Volonté de fer) ne réduisait pas les peurs et étourdissements ; corrigé.

### Talents Legacy (compte)
- Pool unique de **16 points** pour les 3 arbres Legacy (professions, aventure, progression), partagé par le compte **[A]** (lecture client du 9/10).
- Method (Arms, Fury, Protection, 14/12) recommande **Gourmand** (3 rangs) et **Permanence** (2 rangs) : « économisent de l'or et de la rage en combat » **[1S Method]**. Leur effet exact n'est **pas vérifié**.

## 3. Hotfixes et retouches du guerrier (chronologie jusqu'au 15/12)

| Date | Changement | Source |
|---|---|---|
| 2/10 (bêta) | Bloodthirst 35 → 45 % de la PA | [1S cwf] |
| 2/11 (avant sortie) | Spearing Strike 40 %+80 % → 75 %+75 % ; Bloodthrill 5 rangs (4-20 %) → 2 rangs (10/20 %) | [1S cwf ; valeurs finales V2 avec Metabot] |
| 6/11 | Infobulle de Reckless Swings : mentionne Gore Drinker | [1S Blizzard] |
| 9/11 | Thunder Clap n'affiche plus sa durée sur la cible dans le Cooldown Manager | [1S Blizzard] |
| 10/11 | Sweeping Strikes ne perd plus de charges sans 2e cible | [V2 Blizzard] |
| 13/11 | Berserker Rage retire bien Sap | [V2 Blizzard, cwf] |
| 16/11 | Quête **Legacy of Valor** de nouveau proposée par le Revered Champion ; Unbridled Wrath et Reckless Swings se déclenchent avec Heroic Strike et Cleave ; Flurry n'est plus consommé par Heroic Strike/Cleave | [V2 Blizzard, theclick] |
| 23/11 | Mortal Strike inutilisable sans le talent (reste dans le grimoire) | [V2 Blizzard, cwf] |
| 25/11 | Weaponmaster se réapplique après une mort en champ de bataille | [1S Blizzard] |
| 1/12 | Général : Endurance 15 PV/pt, soins des consommables +25 %, monstres extérieurs +20 %, donjons 50+ +10 % | [V2 Blizzard] |
| 4/12 et 7/12 | Retouches de classes **sans le guerrier**. À noter pour les tanks : Righteous Fury du paladin +80 % de menace (33 % avant), menace du druide ours baissée | [V2 WT, Blizzard] |
| 10/12 | Barrow Deeps et Hyjal Summit : dégâts de mêlée de tous les ennemis −25 % | [1S Blizzard] |
| 12/12 | **Annonce** (Kaivax) pour la maintenance du **15/12 US / 16/12 EU** : voir ci-dessous | [V2 Blizzard, WT, wow.gg] |
| 14/12 | Butin des raids Barrow Deeps, Hyjal Summit, Onyxia amélioré | [1S Blizzard] |

**Retouche annoncée le 12/12** (but de Blizzard : « remonter le guerrier, surtout en JcJ ») **[V2]** :
- Armes : **Mortal Strike 150 % des dégâts de l'arme** (100 % avant).
- Armes : **Spearing Strike génère 15 rage** (coûtait 15 rage) ; bonus aussi contre les cibles sous absorption physique.
- Fureur : **Enrage** a deux effets de 12 s :
  - 30 % de chance après tout coup subi : +2/4/6/8/10 % de dégâts physiques.
  - 100 % de chance après un **critique subi** : +5/10/15/20/25 %.
  - Le plus faible n'écrase le plus fort que s'il reste moins de 3 s au plus fort.
- Protection : **Iron Will** passe à 3 points (5/10/15 %).
- **Statut** : non confirmé « live » (aucun post Blizzard du 15/12 trouvé). En Europe, prévu le **16/12**. Vérifier l'infobulle en jeu.
> ⚠ Hotfix du 16/12 : Blizzard corrige Enrage, qui ne donnait pas le bon bonus de dégâts après un coup critique subi.

## 4. Leveling 1-60

### Quelle spé ? (pas de consensus)
| Source | Recommandation |
|---|---|
| Method (14/11) | **Protection en solo**, **Armes en groupe** (idéalement avec un soigneur) |
| Timesaver (4/12, site de boost) | **Protection les 35-40 premiers niveaux** ; Armes et Fureur seulement en groupe |
| Warcraft Tavern | Armes = choix traditionnel ; Fureur faible jusqu'à ~30 ; Protection = AoE solide, peu de pertes de PV |
| Addon ForeverGuides (Wosande) | 3 builds : Armes 32/19/0, Fureur 11/40/0, Protection 5/15/31 |

- Consensus **[V2]** : le guerrier est l'une des classes **les plus dures à monter en solo** (peu de soins, mêlée seulement, pas de contrôle). Method : « faiblesse face aux monstres de plus haut niveau à cause de la table d'attaque de Forever ».
- Avec le +20 % de dégâts des monstres extérieurs (1/12), la Protection en solo devient encore plus logique **[D]**.
- Double spé dès 40 : garder une spé de leveling/farm (Protection) et une spé DPS de groupe **[D]**.

### Builds de leveling décodés (addon ForeverGuides, « Wosande », données talents du 24/11) [A]
Points par niveau (le niveau N donne le point N−9).

**Protection 5/15/31** (solo) :
| Niveaux | Points |
|---|---|
| 10-14 | Shield Specialization 5/5 |
| 15-17 | Improved Revenge 3/3 |
| 18-19 | Improved Thunder Clap 2/3 |
| 20-21 | Master of Defense 2/2 |
| 22 | Last Stand 1/1 |
| 23 | Improved Thunder Clap 3/3 |
| 24 | Defiance 1/3 |
| 25 | Vanguard 1/1 |
| 26-27 | Defiance 3/3 |
| 28-29 | Improved Bloodrage 2/2 |
| 30 | Concussion Blow 1/1 |
| 31-33 | Focused Rage 3/3 |
| 34 | Improved Shield Wall 1/2 |
| 35-39 | Bastion 5/5 |
| 40 | Shield Slam |
| 41-45 | Fureur : Cruelty 5/5 |
| 46-50 | Fureur : Lingering Rage 5/5 |
| 51-55 | Fureur : Enrage 5/5 |
| 56-58 | Armes : Improved Rend 3/3 |
| 59-60 | Armes : Deflection 2/5 |

- Variante Timesaver **10/10/31** : Protection sans Defiance ni Improved Shield Wall mais avec Anticipation 4/5 ; Armes Deflection 5, Improved Rend 3, Improved Charge 2 ; Fureur Cruelty 5, Unbridled Wrath 5 (dernier point au 60).
- Variante WT : 1/15/35. Method : Shield Specialization → Improved Thunder Clap → Improved Bloodrage → au 20 Master of Defense et Improved Revenge → Vanguard → Bastion et Focused Rage.

**Armes 32/19/0** (groupe, arme à deux mains) :
| Niveaux | Points |
|---|---|
| 10-12 | Improved Rend 3/3 |
| 13-14 | Deflection 2/5 |
| 15-16 | Improved Overpower 2/2 |
| 17-18 | Improved Charge 2/2 |
| 19 | Deflection 3/5 |
| 20-22 | Deep Wounds 3/3 |
| 23-24 | Deflection 5/5 |
| 25 | Spearing Strike |
| 26-28 | Two-Handed Weapon Specialization 3/3 |
| 29 | Impale 1/2 |
| 30 | Sweeping Strikes |
| 31-32 | Bloodthrill 2/2 |
| 33 | Impale 2/2 |
| 34 | Weaponmaster 1/5 |
| 35 | Improved Slam 1/2 |
| 36-39 | Weaponmaster 5/5 |
| 40 | Mortal Strike |
| 41 | Improved Slam 2/2 |
| 42-46 | Fureur : Cruelty 5/5 |
| 47-51 | Fureur : Unbridled Wrath 5/5 |
| 52-56 | Fureur : Enrage 5/5 |
| 57 | Fureur : Piercing Howl |
| 58 | Fureur : Reckless Swings |
| 59-60 | Fureur : Lingering Rage 2/5 |

- Ordre Method (Armes) : Improved Rend → Tactical Mastery et Deep Wounds → Bloodthrill et Sweeping Strikes → Weaponmaster → Mortal Strike → Fureur (Unbridled Wrath, puis Enrage).
- WT : Improved Tactical Mastery peut remplacer Deflection, mais Anger Management devient alors difficile à placer.

**Fureur 11/40/0** (ambidextrie) :
| Niveaux | Points |
|---|---|
| 10-14 | Cruelty 5/5 |
| 15-19 | Unbridled Wrath 5/5 |
| 20-21 | Enrage 2/5 |
| 22-24 | Blood Craze 3/3 |
| 25 | Reckless Swings |
| 26-29 | Dual Wield Specialization 4/5 |
| 30 | Death Wish |
| 31-32 | Gore Drinker 2/2 |
| 33 | Dual Wield Specialization 5/5 |
| 34 | Enrage 3/5 |
| 35-37 | Flurry 3/3 |
| 38-39 | Improved Whirlwind 2/2 |
| 40 | Bloodthirst |
| 41-42 | Enrage 5/5 |
| 43-45 | Furious Precision 3/3 |
| 46-50 | Armes : Deflection 5/5 |
| 51-52 | Improved Execute 2/2 |
| 53-54 | Improved Berserker Rage 2/2 |
| 55-56 | Armes : Improved Overpower 2/2 |
| 57-59 | Armes : Improved Tactical Mastery 3/3 |
| 60 | Armes : Anger Management |

- WT : Fureur prend beaucoup de dégâts et demande des pauses ; on peut déplacer un point d'Enrage vers Piercing Howl pour kiter.

### Armes de leveling (Method, 14/11) [1S Method]
Les armes font **95 à 100 % des dégâts** du guerrier en leveling.
| Arme | Type | Niv. | Faction | Source |
|---|---|---|---|---|
| Thur'Grims Axe (ou autre récompense) | 1M | 10 | Les deux | Quête de classe niveau 10 |
| Axe of Orgrimmar | Hache 2M | 14 | Horde | « Hidden Enemies », Gouffre de Ragefeu |
| Ironforge Greathammer | Masse 2M | 14 | Alliance | « Old Ironforge Incursion », Hall of Thanes |
| Forsaken Greataxe | Hache 2M | 18 | Horde | « The Wrath of Rath'mael », Ruines de Lordaeron |
| Heavehammer | Masse 2M | 27 | Les deux | Titan Relic, Excavation Site (Wetlands) |
| Whirlwind Axe (Hache de tourbillon [FR-client]) | Hache 2M | voir §6 | Les deux | Quête de classe (Cyclonian) |
| Masons Fraternity Ring | Anneau | 44 | Les deux | Divinomatic Rod, Zul'Farrak |
| Highborne Research Tablet | Bijou | 50 | Alliance | « Your Final Reward », Azshara |

- Old Guard Retaliator (Revancharde de vieux garde [FR-client]) au 55+ : voir §6.
- WT : préférer les armes **lentes et lourdes** (techniques instantanées : Mortal Strike, Whirlwind). Arms préfère les dégâts de l'arme à la DPS.
- Une nouvelle catégorie d'arme doit être apprise **et montée** avant de toucher correctement (WT).

### Postures en leveling
- **Combat** : neutre (Charge, Overpower, Retaliation, Spearing Strike, Thunder Clap).
- **Défensive** : moins de dégâts subis et infligés, plus de menace. Thunder Clap y est utilisable dans Forever. Shield Block ne marche qu'avec une arme à une main et un bouclier.
- **Berserker** (30) : plus de critique, plus de dégâts subis. Whirlwind, Intercept, Recklessness, Berserker Rage et Pummel y sont liés.
- Changer de posture vide la rage au-delà de 10 (25 avec Improved Tactical Mastery 3/3).
- Sources : WT (guide et leveling), Blizzard. **[V2]**

### Rotations de leveling (WT, Method)
- **Avant le 20** : Battle Shout, Charge, Rend (si la cible survit), Heroic Strike avec la rage restante. Thunder Clap sur cooldown contre un groupe. Hamstring pour kiter.
- **Armes** : Battle Shout, Charge, Overpower, Mortal Strike, Rend, Spearing Strike (géants/draconiens), Slam (avec Improved Slam), Heroic Strike.
- **Fureur** : Battle Shout, Charge, Bloodthirst, Whirlwind, Overpower (en combat ou si le changement ne coûte pas de rage), Heroic Strike.
- **Protection** : Battle Shout, Charge (défensive avec Vanguard), Shield Slam, Revenge, Rend, Thunder Clap sur cooldown, Heroic Strike.
- **Gestion de rage** (Method) : en début de combat, Rend et 1-2 Sunder. **Garder de la rage quand la cible est presque morte** pour le monstre suivant. C'est la compétence clé.
- Victory Rush après chaque mort : soin gratuit de 10 % [D, d'après ses valeurs].
- **Utiliser les gros cooldowns souvent** (Retaliation, Intimidating Shout, Shield Wall) pour tirer plus large (WT) : 15 min de recharge seulement.
- AoE : Sweeping Strikes, Improved Thunder Clap, Whirlwind (36) ; Whirlwind seul est décevant, il faut plusieurs monstres (Method).

### Repos, camp, limites
- Camps (compétence 20 requise) : Blacksmithing → Sharpening Wheel (Force) ; Mining → Lodestone (PA) ; Skinning → Camp Chair (+2 % crit) ; Leatherworking → tente (+5 % d'XP reposée) [1S Method].
> ⚠ Hotfix du 17/12 : le buff de la Camp Chair (+2 % crit) ne se cumulait pas correctement avec Leader of the Pack (Chef de la meute) et Moonkin Aura (Aura de sélénien) ; corrigé.
- Cozy Sleeping Bag : +1 % d'XP par sac pendant 2 h, cumulable 3 fois, survit à la mort [1S Method].
- Nourriture de Cuisine : buff d'XP (WT).
- Donjons : 5 instances par heure (Blizzard 20/11).

## 5. Sorts par niveau, coûts et maîtres

### Sorts par niveau (Forever)
Niveaux et rangs : addon **[A]** (client 7/11) + wiki + WT **[V2]**. Coût en pièces d'argent (pa) / or (po) : addon, « données Forever, non confirmées en jeu ». Noms FR : **[FR-client]**.

| Niv. | Sorts (rang) | Coût unitaire |
|---|---|---|
| 1 | Posture de combat, Frappe héroïque (1), Cri de guerre (1) | — / 10 pc |
| 4 | Charge (1), Pourfendre (1) | 1 pa |
| 6 | Coup de tonnerre (1) ; Parade (wiki) | 1 pa |
| 8 | Brise-genou (1), Frappe héroïque (2) | 2 pa |
| 10 | Rage sanguinaire, Pourfendre (2). **Quête** : Posture défensive, Provocation, Fracasser armure (1) | 6 pa |
| 12 | Cri de guerre (2), Fulgurance (1), Coup de bouclier (1) | 10 pa |
| 14 | Cri démoralisant (1), Vengeance (1), **Maîtrise tactique** | 15 pa |
| 16 | Frappe héroïque (3), Coup railleur (1), Maîtrise du blocage | 20 pa |
| 18 | Désarmement, Coup de tonnerre (2) | 30 pa |
| 20 | Enchaînement (1), Pourfendre (3), Représailles, **Heurtoir (1)**, **Ivresse de la victoire** ; Ambidextrie ; armes d'hast | 40 pa |
| 22 | Cri de guerre (3), Cri d'intimidation, Fracasser armure (2) | 60 pa |
| 24 | Cri démoralisant (2), Exécution (1), Frappe héroïque (4), Vengeance (2) | 80 pa |
| 26 | Cri de défi, Charge (2), Coup railleur (2) | 1 po |
| 28 | Fulgurance (2), Mur protecteur, Coup de tonnerre (3) | 1,1 po |
| 30 | Rage berserker (1,4 po), Enchaînement (2), Pourfendre (4), Heurtoir (2). **Quête** : Posture berserker, Interception (1) | 1,2 po |
| 32 | Cri de guerre (4), Exécution (2), Brise-genou (2), Frappe héroïque (5), Coup de bouclier (2) | 1,4 po |
| 34 | Cri démoralisant (3), Vengeance (3), Fracasser armure (3) | 1,6 po |
| 36 | Coup railleur (3), **Tourbillon** | 1,8 po |
| 38 | Volée de coups (1), Heurtoir (3), Coup de tonnerre (4) | 2 po |
| 40 | Enchaînement (3), Exécution (3), Frappe héroïque (6), Pourfendre (5) ; **plaques** ; double spé ; talents Frappe mortelle / Sanguinaire / Heurt de bouclier (1) | 2,2 po |
| 42 | Cri de guerre (5), Interception (2) | 3,2 po |
| 44 | Cri démoralisant (4), Fulgurance (3), Vengeance (4) | 3,4 po |
| 46 | Charge (3), Coup railleur (4), Heurtoir (4), Fracasser armure (4) | 3,6 po |
| 48 | Exécution (4), Frappe héroïque (7), Coup de tonnerre (5) ; Frappe mortelle / Sanguinaire / Heurt de bouclier (2) à 20 pa | 4 po |
| 50 | Enchaînement (4), **Témérité**, Pourfendre (6) | 4,2 po |
| 52 | Cri de guerre (6), Interception (3), Coup de bouclier (3) | 5,4 po |
| 54 | Cri démoralisant (5), Brise-genou (3), Vengeance (5), Heurtoir (5) ; Frappe mortelle / Sanguinaire / Heurt de bouclier (3) à 28 pa | 5,6 po |
| 56 | Exécution (5), Frappe héroïque (8), Coup railleur (5) | 5,8 po |
| 58 | Volée de coups (2), Fracasser armure (5), Coup de tonnerre (6) | 6 po |
| 60 | Enchaînement (5), Fulgurance (4), Pourfendre (7) à 6,2 po ; Frappe mortelle / Sanguinaire / Heurt de bouclier (4) à 31 pa ; Cri de guerre (7), Frappe héroïque (9), Vengeance (6) sans prix chez le maître | — |

- Les rangs 60 sans prix (Cri de guerre 7, Frappe héroïque 9, Vengeance 6) étaient des livres en Classic (AQ). Source dans Forever **non vérifiée** [Classic].
- **Coût total** de la formation 1-60 : **~201 po** (somme des prix de l'addon) **[A]** ; cwf parle de 206-207 po pour « tous les sorts de classe » **[1S]**. Ambidextrie : 40 pa ; plaques : 2,2 po (prix addon, propres au guerrier).

### IDs Forever (pour liens `https://www.wowhead.com/forever/spell=ID`) [A]
- Nouveaux : Tactical Mastery 1310185, Victory Rush 402927, Slam rang 1 1240193, Spearing Strike 1310222, Bloodthrill 1289682, Weaponmaster 1290261, Reckless Swings 1329555, Lingering Rage 1323964, Furious Precision 1323963, Gore Drinker 1323967, Improved Whirlwind 1310315, Vanguard 1310317, Master of Defense 1310316.
- Rangs max (mêmes IDs que Classic) : Mortal Strike 21553, Bloodthirst 23894, Shield Slam 23925, Execute 20662, Heroic Strike 25286, Cleave 20569, Overpower 11585, Rend 11574, Sunder Armor 11597, Thunder Clap 11581, Revenge 25288, Battle Shout 25289, Whirlwind 1680, Shield Wall 871, Last Stand 12975, Recklessness 1719, Pummel 6554, Intercept 20617, Charge 11578.

### Maîtres de classe
Positions de l'addon = **données Classic 1.12, non vérifiées pour Forever** **[A]** ; liste des villes recoupée avec WT **[V2]**.
- **Horde** : Orgrimmar, Hall of the Brave (Grezz Ragefist, Sorek) ; Thunder Bluff, Hunter Rise (Ker, Sark, Torm Ragetotem) ; Undercity, War Quarter (Angela Curthas, Baltus Fowler) ; Vallée des épreuves (Frang) ; Razor Hill (Tarshaw Jaggedscar) ; Camp Narache (Harutt Thunderhorn) ; Bloodhoof Village (Krang Stonehoof) ; Deathknell (Dannal Stern) ; Brill (Austil de Mon) ; Stonard (Malosh).
- **Alliance** : Stormwind (Old Town / Command Center), Ironforge (Hall of Arms), Darnassus (Warrior's Terrace), Northshire, Goldshire, Coldridge/Anvilmar, Kharanos, Shadowglen, Dolanaar, Theramore, Aerie Peak (WT).
- **Neutre, nouveau** : Zephras Isle (Thendal Village, Shen'dar Village, Valanaar) **[1S WT]**.
- Maîtres d'armes (WT, Horde) : Hanashi et Sayoc (Orgrimmar : haches 1M, épées 2M, poings, bâtons, arcs) ; Ansekhwa (Thunder Bluff : masses, fusils) ; Archibald (Undercity : épées 1M, dagues, armes d'hast, arbalètes). **[≠]** WT se contredit entre ses deux pages pour certaines armes : vérifier en jeu.

## 6. Quêtes de classe

| Niv. | Quête | Faction / lieu | Récompense | Fiabilité |
|---|---|---|---|---|
| 10 | **Posture défensive** : « Bartleby's Mug » (Humain, Elwynn), « Vejrek » (Nain/Gnome, Dun Morogh), « Vorlus Vilehoof » (Elfe de la nuit, Teldrassil), « Path of Defense » / La voie de la défense (Orc, Troll, Tauren, Tarides, Veteran Uzzek), « Ulag the Cleaver » (Mort-vivant, Tirisfal), « The Skybreaker Bulwark » (Skyborne, nom cité par WT) | Zone de départ de la race | **Posture défensive, Provocation, Fracasser armure**. Suite : quête de collecte qui donne une arme à une main au choix | [V2] wiki, Method, WT |
| 20-30 | **Armure de classe** : « Brutal Armor » → Brutal Hauberk (Horde : Speak with Ruga, Trial at the Field of Giants, Speak with Thun'grim) ; « Fire Hardened Mail » → Fire Hardened Hauberk (Alliance : Yorus Barleybrew, The Rethban Gauntlet, The Shieldsmith). Puis gantelets, jambières, casque | Les deux | Pièces de mailles | Noms [V2 WT, wiki] ; étapes [Classic] |
| 30 | **Posture berserker** : « The Islander » → **« The Affray »** (Fray Island, près de Ratchet : petite vague de monstres) | Neutre | **Posture berserker + Interception** | [V2] wiki, WT ; Method ne cite que la posture |
| 30+ | **Arme Tourbillon** (« Whirlwind Weapon ») : « The Windwatcher » → Cyclonian (Cyclonien), Essence of the Exile, The Summoning, dans les **Alterac Mountains** | Neutre | Whirlwind Axe, Sword ou Warhammer | Chaîne [V2] ; niveau [≠] (voir §15). Method : « extrêmement difficile au 30 », composants à l'HV ou aide d'un haut niveau |
| 52 | Temple englouti : A Troubled Spirit, Warrior Kinship, War on the Shadowsworn, Voodoo Feathers | Neutre | Fury Visor, Diamond Flask ou Razorsteel Shoulders | [Classic] |
| 55+ | **Legacy of Valor** (voir ci-dessous) | Neutre | **Old Guard Retaliator** | [V2 existence : Blizzard 16/11 ; détails 1S theclick] |
| 60 | Codex of Defense (Dire Maul) | Neutre | Royal Seal of Eldre'thalas (bijou tank pré-raid) | [V2] wiki, Method |

**Legacy of Valor** (theclick.gg, 10/12) **[1S]** :
1. Guerrier niveau 55 ou plus. Aucune spé requise.
2. Steppes ardentes, Blackrock Stronghold (~41, 33) : tuer des orcs jusqu'au buff **Rhythm of War** (pas de nombre fixe connu).
3. Aller au nord à l'**Altar of Reverence** (~39.6, 28), faire **/salute**. Le **Revered Champion** apparaît, parle puis attaque : se soigner avant.
4. Après sa mort, accepter Legacy of Valor et revenir à l'autel.
5. Récompense : **Old Guard Retaliator**, hache 2M réservée au guerrier, niveau d'objet 57, 145-218, vitesse 3,70 (49,1 DPS), +6 Endurance, +2 Haches à deux mains ; après un kill qui donne XP ou honneur, la prochaine attaque est critique. Pas de « Rune of the First Warrior » (contenu Season of Discovery).

- Chaîne T0.5 « Heroism » : existe dans Forever (Method la cite pour le pré-raid tank et Arms) **[1S]**.

## 7. Niveau 60 : spés et rotations

### Quelle spé ?
| Source | Armes | Fureur | Protection |
|---|---|---|---|
| Timesaver (4/12, **site de boost**, avant le buff du 15-16/12) | DPS C, JcJ C (34/15/2) | DPS **A**, JcJ **S** (11/40/0) | Tank **A** (10/10/31) |
| Method (14/12) | DPS mono-cible régulier + cleave via Sweeping Strikes ; dépend du Windfury Totem et du stuff | Cleave soutenu, bon mono-cible, très fort en Exécution | Meilleurs CD du rôle, bonne menace mono-cible, **AoE de menace faible** |
| WT | Préféré en JcJ | DPS raid, beaucoup de menace | Tank bouclier |

- **Aucun classement de DPS réel** trouvé depuis l'ouverture des raids (9/12). Le buff de Mortal Strike (+50 % des dégâts de l'arme) peut remonter Armes **[D]**.
- Builds de raid : WT Armes **32/17/2**, Fureur **18/33/0**, Protection **5/15/31** (« défensif ») ou **3/16/32** (« offensif ») ; Method ne donne pas les points.

### Fureur (raid)
- Talents clés (Method) : Death Wish, Flurry, Bloodthirst ; en Armes Deep Wounds, Impale, Improved Overpower (pour danser entre postures). Legacy : Gourmand, Permanence.
- WT (18/33/0) : Cruelty, Unbridled Wrath, Furious Precision, Enrage, Dual Wield Specialization, Reckless Swings, Death Wish, Improved Whirlwind, Flurry, Bloodthirst, puis Armes. Garder Spearing Strike contre géants/draconiens, sinon le point va dans Enrage 4/5.
- **Rotation Method (14/12)** :
  1. Battle Shout.
  2. Execute (cible sous 20 %).
  3. Overpower si le proc expire dans moins de 2 s.
  4. Bloodthirst.
  5. Whirlwind.
  6. Overpower sur proc.
  7. Sunder Armor si on vous le demande.
  8. Au-dessus de 60 rage : Heroic Strike (Cleave sur plusieurs cibles).
- Utilitaires par ordre d'importance si demandés : Sunder Armor > Demoralizing Shout > Thunder Clap.
- Cooldowns (WT) : **Recklessness** = « le plus fort cooldown de DPS du jeu », avec Death Wish. Bloodrage librement.
- Piège : un Heroic Strike qui retarde Bloodthirst ou Whirlwind d'1-2 s est une erreur (WT).

### Armes (raid)
- Build « Standard Arms » (Method) : Mortal Strike, Sweeping Strikes, Bloodthrill au cœur. WT 32/17/2 : Improved Rend, Improved Heroic Strike, Improved Overpower, rangées 4 et 5 complètes, Mortal Strike, Improved Slam 2/2 (1 point suffit pour que Slam ne gêne plus le swing), puis Fureur.
- **Mono-cible (Method)** :
  1. Battle Shout.
  2. Rend sur la cible.
  3. Overpower sur proc.
  4. Mortal Strike.
  5. Slam.
  6. Sunder Armor si demandé.
  7. Au-dessus de 60 rage : Heroic Strike.
- **Cleave (Method)** : Battle Shout, Rend sur la cible principale, Sweeping Strikes, Overpower, Mortal Strike, Cleave au-dessus de 60 rage, Whirlwind (danse en Berserker), Slam.
- Bloodthrill ne se cumule pas : dépenser le proc tout de suite (Overpower recharge 5 s). Sweeping Strikes : 5 attaques, les attaques blanches les consomment, placer Mortal Strike/Overpower dedans.
- Un seul Rend utile : plusieurs Rend n'augmentent pas les procs de Bloodthrill (WT).
- **Après le 15-16/12** : Spearing Strike génère 15 rage ; l'utiliser sur cooldown en posture de combat devient logique **[D]**.

### Protection (tank)
- Build raid (Method) : saute Improved Thunder Clap, Improved Sunder Armor, Improved Shield Bash et Improved Charge ; plus de points en Armes pour Impale et Deep Wounds. Build donjon : plus de Fureur (Enrage, utile quand plusieurs monstres frappent) et utilitaires Protection.
- WT 5/15/31 : Shield Specialization, Improved Revenge 3, Anticipation 5, Master of Defense, Defiance, Vanguard, Last Stand, Concussion Blow, Focused Rage, Bastion, Shield Slam ; Deflection en Armes ; 15 points en Fureur.
- **Avant le pull** : Bloodrage à 10 s, Battle Shout (sauf s'il dure encore).
- **Mono-cible (Method)** :
  1. Shield Block (hors GCD, dès qu'il est prêt).
  2. Revenge.
  3. Shield Slam.
  4. Sunder Armor si moins de 5 cumuls ou moins de 5 s restantes.
  5. Battle Shout si moins de 5 s.
  6. Thunder Clap si le débuff a moins de 5 s.
  7. Demoralizing Shout si moins de 5 s.
  8. Sunder Armor.
  9. Heroic Strike au-dessus de 40 rage.
  - Rend remplace l'étape 8 si vous avez de l'avance de menace.
- **AoE (Method)** : Shield Block, **Thunder Clap**, Revenge, Shield Slam, Sunder (5 cumuls), Battle Shout, Demoralizing Shout, Cleave au-dessus de 50 rage.
- **Cooldowns** : Retaliation (15 min) en posture de combat en courant, puis défensive au contact (le buff reste). Recklessness pareil, mais prévenir les soigneurs. Shield Wall 15 min, **4 min** avec Improved Shield Wall 2/2. Last Stand +30 % de PV 20 s, recharge 3 min : s'en servir souvent.
- Pièges (WT) : famine de rage contre des monstres qui frappent peu ou en magie ; ne jamais laisser tomber Sunder/Thunder Clap/Demo ; Intercept impose la posture berserker et vide la rage ; Protection est faible hors tanking (prévoir une 2e spé DPS).
- Concurrence : depuis le 7/12, Righteous Fury du paladin donne +80 % de menace ; la menace du druide ours a baissé **[V2]**.

### JcJ
- WT : Armes favori en JcJ (Mortal Strike, Improved Hamstring, Spearing Strike). Timesaver : Fureur S, Armes C. **[≠]**
- La retouche du 15-16/12 vise justement le JcJ : Mortal Strike +50 %, Spearing Strike contre les boucliers (Ice Barrier, Power Word: Shield, Mana Shield, Templar's Bulwark), Iron Will 15 % pour 3 points **[V2 Blizzard]**.
- Outils : Spearing Strike démonte la cible ; Improved Hamstring immobilise 5 s (15 %) ; Piercing Howl ; Concussion Blow ; Improved Shield Bash (silence 3 s) ; Berserker Rage (peur, Sap depuis le 13/11) ; Death Wish (immunité à la peur, mais +5 % de dégâts subis).
- Hotfix 1/12 JcJ : Endurance revalorisée contre le burst **[V2]**.
- Aucun build JcJ chiffré trouvé : **non vérifié**.

## 8. Stats prioritaires et caps

| Source (date) | Spé | Ordre |
|---|---|---|
| Method (14/12) | Fureur | **Toucher jusqu'à 8 %** > Critique > Hâte > Force > Agilité > Toucher au-delà de 8 % > Endurance |
| Method (14/12) | Armes | Toucher jusqu'à 8 % (cap « dur ») > Critique > Hâte > Force > Agilité > Endurance |
| Method (14/12) | Protection | Endurance > **Expertise jusqu'à 6,5 %** (cap « mou ») > **Toucher jusqu'à 8 %** > **Défense jusqu'à 440** > Armure > Critique > Agilité > Force > Expertise et Défense au-delà > Parade > Esquive |
| WT leveling | Leveling | DPS de l'arme (Armes : dégâts de l'arme) > Force/PA > Endurance > Agilité > Armure |
| WT (sans date) | 60 | « à déterminer » ; Force = 2 PA ; toucher et critique importants (un raté ne donne ni dégâts ni rage) |

- **Toucher 8 % = 80 de score de toucher** **[V2]** (Method ×3 ; fiche voleur : Wowhead 8 %).
- Expertise 6,5 % [V2 Method Protection + fiche voleur (Wowhead)]. Défense 440 [1S Method].
- Method : l'ordre est une préférence. Une pièce « moins bonne » sur le papier peut gagner si son budget de stats total est plus élevé.
- Toucher au-delà de 8 % en Fureur : encore utile pour les attaques blanches en ambidextrie **[D]**, cohérent avec Method qui le place 6e.
- Commentaire de lecteur WT (non vérifié) : l'Agilité pourrait battre la Force à cause de la rage normalisée. **Non vérifié**.

## 9. Équipement : pré-raid BiS et butin des raids Forever

### Pré-raid BiS Fureur (Method, 14/12) [1S Method]
| Emplacement | Objet | Source |
|---|---|---|
| Tête | Lionheart Helm | Blacksmithing |
| Cou | Mark of Fordring | Quête « In Dreams » |
| Épaules | Dark Warder's Pauldrons | Warder Stilgiss, Profondeurs de Rochenoire |
| Dos | Howler's Furs | 75 Tarnished Undermine Reals |
| Torse | Timbermaw Tunic | Leatherworking |
| Poignets | Battleborn Armbraces | Warchief Rend Blackhand, Pic Rochenoire supérieur |
| Mains | Devilsaur Gauntlets | Leatherworking |
| Taille | Valiant's Waistguard | 125 Tarnished Undermine Reals |
| Jambes | Devilsaur Leggings | Leatherworking |
| Pieds | Furbolg Berserker's Boots | Blackmaw Hold (trash) |
| Anneau 1 | Cutthroat's Signet | 75 Tarnished Undermine Reals |
| Anneau 2 | Don Julio's Band | Vallée d'Alterac, exalté |
| Bijou 1 | Heart of Wyrmthalak | Overlord Wyrmthalak, Pic Rochenoire inférieur |
| Bijou 2 | Blackhand's Breadth | Chaîne du Pic Rochenoire |
| Main droite | Persuader | Blacksmithing |
| Main gauche | Flurry Axe | Butin mondial |
| Distance | Bloodseeker | Victoire en Vallée d'Alterac |

### Pré-raid BiS Armes (Method, 14/12) : différences avec Fureur
- Poignets : Vambraces of the Sadist (Timmy the Cruel, Stratholme).
- Pieds : Battleboots of Heroism (chaîne T0.5, partie 3).
- **Arme** : Destiny (butin mondial). Alternatives : The Unstoppable Force, Blackblade of Shahram, Demonshear. Distance : Bloodseeker (alt. Satyr's Bow, Blackcrow, Deep Jungle Rifle).

### Pré-raid BiS Protection (Method, 14/12)
| Emplacement | Objet (ID) | Source |
|---|---|---|
| Tête | Lionheart Helm (12640) | Blacksmithing |
| Cou | Horn of Ve'han (275736) | Quête « Work Well Done » |
| Épaules | Pauldrons of Heroism (226867) | T0.5, partie 3 |
| Dos | Stalwart Cloak (272415) | 75 Tarnished Undermine Reals |
| Torse | Breastplate of Heroism (21997) | T0.5, partie 4 |
| Poignets | Wristguards of Heroism (226865) | T0.5, partie 1 |
| Mains | Handguards of Heroism (226870) | T0.5, partie 2 |
| Taille | Valiant's Waistguard (272403) | 125 Tarnished Undermine Reals |
| Jambes | Handcrafted Mastersmith Leggings (13498) | Goraluk Anvilcrack, Pic Rochenoire supérieur |
| Pieds | Sabatons of Heroism (226871) | T0.5, partie 3 |
| Anneaux | Cutthroat's Signet (272408) ; Don Julio's Band (19325) | Undermine Reals ; AV exalté |
| Bijoux | Adaptive Combat Assistant (272437) ; Royal Seal of Eldre'thalas (18466) | 125 Undermine Reals ; quête Codex of Defense |
| Arme | Ironfoe (11684) | Emperor Dagran Thaurissan, Profondeurs de Rochenoire |
| Bouclier | The Immovable Object (19321) | Vallée d'Alterac, exalté |
| Distance | Carapace Spine Crossbow (18738) | Nerub'enkan, Stratholme |

- Les nombres 75 / 125 à côté des Undermine Reals sont très probablement des prix **[D]**.
- Bastion Krol'dok : pièces de plaques « Krol'dok » liées quand équipées (fiche farm-or) **[1S]**.

### Raids Forever (ouverts le 9/12) : BiS **non établi**
- Method : sections BiS de raid, sets et bijoux « Work In Progress » au 14/12. AtlasLoot local : « Loot will be updated asap ».
- Butin utilisable par un guerrier, d'après l'addon local ForeverDungeonJournal (`C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\Raids.lua`) **[A, noms seuls, stats non lues]** :
  - **Barrow Deeps (10)** : Chillhowl (Deepwell Armguards, Chillhowl's Dominion, Deepscar Knucklebreaker, Eskhandar's Pelt) ; Khalith the Dreadspinner (Venomclasp Gauntlets, Broodweaver's Sabatons, The Hanging Thread) ; Amethrax (Talusguard Legplates, Strataspike, **Crystalline Rampart** bouclier) ; Elder Tangleclaw (Blackmaw Chopper hache 2M, The Tangleclaw, Earthshaker Sabatons, Crown of the Blackmaw) ; Well of Sorrow (Undertow Legplates, **Hexcalibur** épée 2M, Riptide Pendant, Purified Loop). Autres boss : Ravus and Darlissa, Del'lynar Songwood, Sonya Darkhallow.
  - **Hyjal Summit (20)** : Bandalar (Ironoak Breastplate, Rootbreaker Boots, Belt of Fallen Kingdoms, Dreampiercer, Eskhandar's Left Claw) ; Time-Lost Battalion (Legguards of the Last Stand, Greathelm of the Colossus, Pauldrons of Zin-Azshari, Girdle of Living Granite, Rumination) ; Old Gloomlurker (Dreadmire Hatchet, Patient Terror Pauldrons, Suffocating Gauntlets) ; Elder Minderel (Helm of the Unbreakable, Beastbreaker, Great Bear's Mark) ; Council of Thorns (Vanguard Greathelm, Sacred Glade Talwar) ; The Wild King (Worldspine Maul, Amalgamation Splitter, Wild God's Favor/Blessing) ; Ancient of Decay (**Bulwark of Lost Seasons** bouclier, Wyr'raendor the Rotcleaver hache 2M, Dynastic Breastplate) ; Sylvestris Dusksong (Aerieguard Breastplate, Eskhandar's Right Claw, Stormwraith's Talon) ; Gharalis the Abyssal (Abysswalker Greathammer, Halberd of Regret, Helm of the Empty Vessel) ; Anara Chillwind (Convergence Plate, Eventide Blade) ; Tracker Stillwind (Yjn'raathma Sword of the Still Wind, Crown of Vigilance, Legplates of Predatory Instinct) ; Nythus the Dreambound ; Kathris the Haunted.
  - **Onyxia (40)** : Deathbringer, Vis'kag the Bloodletter, Shard of the Scale, Sapphiron Drape, Eskhandar's Collar, Bracers of Royal Authority, Ring of Binding. Quête de la tête : Onyxia Blood Talisman, Dragonslayer's Signet, Onyxia Tooth Pendant.
- Hotfix 10/12 : dégâts de mêlée des ennemis −25 % à Barrow Deeps et Hyjal ; 14/12 : butin des 3 raids amélioré **[1S Blizzard]**.

## 10. Consommables et enchantements (Method, 14/12) [1S Method]

### Fureur / Armes (DPS)
- **Flasque** : Flask of Natural Aggression (alt. Flask of the Titans).
- **Nourriture** : Bear Bruscitti, Steaming Stag Steak (alt. Grilled Squid).
- **Arme** : Elemental Sharpening Stone (alt. Dense Weightstone, Dense Sharpening Stone).
- **Élixirs** : Juju Power (alt. Elixir of Greater Strength) ; Elixir of the Mongoose (alt. Elixir of Greater Agility) ; Elixir of the Phalanx (alt. Elixir of Greater Fortitude / Greater Defense) ; Troll's Blood Elixir.
- **Alcool** : Rumsey Rum Black Label (alt. Gordok Green Grog). **Terres foudroyées** : R.O.I.D.S. (alt. Ground Scorpok Assay).
- **Combat** : Mighty Rage Potion (alt. Great Rage Potion), Major Discolored Healing Potion (alt. Major Healing Potion), Free Action Potion, Magic Resistance Potion, Major Healthstone (alt. Whipper Root Tuber), Goblin Sapper Charge, Dense Dynamite (alt. Saf-T Clever Dynamite).
- **Enchantements** : arme Crusader ; tête et jambes **Lesser Arcanum of Voracity** ; cou Strength (alt. Agility) ; dos Agility ; torse Greater Stats ; poignets Superior Strength ; mains Superior Strength ; pieds Minor Speed.

### Protection
- **Flasque** : Flask of the Titans, Flask of Natural Precision, Flask of Natural Accuracy.
- **Nourriture** : Clam Linguine ou Savory Turtle Stew (alt. Undermine Clam Chowder, Spider Sausage, Bear Bruscitti).
- Mêmes pierres et élixirs que DPS ; Terres foudroyées : Lung Juice Cocktail, Ground Scorpok Assay, R.O.I.D.S. ; alcool aussi Rumsey Rum Dark.
- **Combat** : Greater Stoneshield Potion (alt. Lesser), Mighty Rage Potion, Major Discolored Healing Potion, Free Action, Magic Resistance, Major Healthstone, Sapper, Dense Dynamite.
- **Enchantements** : arme Crusader ; tête et jambes **Lesser Arcanum of Constitution** ; cou Agility ; dos Agility ; torse Greater Stats ; poignets Superior Stamina ; mains Superior Agility ; pieds Speed.

### À savoir
- Les alternatives sont souvent moins chères : vérifier les prix du serveur (Method).
- Hotfix 11/12 : élixirs et flasques d'Alchimie modifiés, consommables de raid moins chers **[1S Blizzard]**.
- Une seule potion par combat (WT, cité dans la fiche mage) **[1S]** : rage ou soin, il faut choisir.
- Leveling : nourriture de Cuisine pour le buff d'XP, potions de soin, élixirs pour les combats durs ; aucun composant de sort (WT).

## 11. Macros

Numéros de posture : 1 = combat, 2 = défensive, 3 = berserker.

```
#showtooltip
/startattack
/cast Frappe héroïque
```
- Lance l'auto-attaque même sans rage pour la technique (Method, addon). Remplacer par n'importe quelle technique.

```
#showtooltip
/cast [nocombat] Charge; Interception
```
- Charge hors combat, Interception en combat (addon).

```
#showtooltip Charge
/dismount
/startattack
/cast Charge
```
- Charge depuis la monture (addon). Charge marche seulement en posture de combat (ou défensive avec Vanguard) et hors combat.

```
#showtooltip Fulgurance
/cast [nostance:1] Posture de combat; Fulgurance
```
- 1er appui : posture de combat ; 2e appui : Overpower (addon).

```
#showtooltip Exécution
/startattack
/cast [stance:2] Posture de combat
/cast [mod:shift,@mouseover,harm,nodead] Exécution; Exécution
```
- Sort de la défensive pour Exécuter ; Maj = cible sous la souris. Le changement peut manger le 1er appui (addon).

```
#showtooltip
/cast [stance:3] Volée de coups; [stance:1/2] Coup de bouclier
```
- Interruption selon la posture (addon). Variante focus : `/cast [mod:shift,@focus][] Volée de coups`.

```
#showtooltip
/cast [mod:shift] Enchaînement; Frappe héroïque
```
- Frappe héroïque, Maj = Enchaînement (addon).

```
#showtooltip
/cast [mod:shift] Cri démoralisant; Cri de guerre
```
- Cri de guerre, Maj = Cri démoralisant (addon).

```
#showtooltip Fracasser armure
/cast [@mouseover] Fracasser armure
```
- Sunder sur la cible sous la souris sans la cibler. Marche aussi pour Provocation et Coup railleur (Method).

- **Piège Vanguard** (Method) : le talent ajoute un rang caché de Charge, qui casse les macros où « Charge » est tapé. Solution : **Maj+clic sur Charge dans le grimoire** pour l'insérer dans la macro.
- Les macros utilisent les noms français du client français ([FR-client]).
- Addons conseillés (Method) : compteur de menace **obligatoire** (Details ou ThreatClassic2), DBM ou BigWigs, Plater ou Platynator. Le Cooldown Manager intégré a un swing timer.

## 12. Races

| Source | Alliance | Horde |
|---|---|---|
| Method DPS (14/12) | Elfe de la nuit, Humain | Skyborne (Windshaper), Mort-vivant |
| Method Protection (14/12) | Elfe de la nuit, Nain | Orc, Tauren |
| WT | Humain (Ruthless crit, Esprit utile en Armes) ; Nain (Stoneform −10 % de dégâts physiques, très bon tank) ; Elfe de la nuit (Elune's Light, Quickness, Shadowmeld = vidage de menace) ; Gnome (Eureka faible) ; High Order Skyborne (peu d'intérêt) | Orc (Blood Fury +10 % PA, Hardiness) ; Tauren (War Stomp, Endurance, **Plainsrunning** « exceptionnel ») ; Troll (Berserking = plus de rage) ; Windshaper Skyborne (vitesse pour revenir au contact) ; Mort-vivant (Touch of the Grave, « pas très fort ») |

- Les 10 races peuvent être guerrier, dont les deux Skyborne **[V2]** (addon, Timesaver).
- WT : choix Horde « pas encore tranché », « pas de mauvais choix ». Kami (bêta) : Berserking du troll plafonné à 10 % de vitesse (30 % dans Classic) **[1S bêta]**.

## 13. Métiers et farm d'or

### Métiers
- **Leveling** (Method) : **Mining + Blacksmithing** (pierres à aiguiser = bonus plat de dégâts, fort à bas niveau ; Mining passif en quêtant) ; Skinning pour l'or facile (monture du 40) et la chaise de camp (+2 % crit). First Aid en secondaire.
- WT : Blacksmithing « fortement recommandé » (nouvelles recettes de leveling, beaucoup liées quand ramassées, pièces avec Défense) ; Engineering « choix sûr » (bijoux et utilitaires).
- **Au 60** (Method, 3 spés) : **Engineering, Mining, First Aid**.

### Farm d'or (détails et prix : fiche « farm-or » et « farm-aoe » de BigiTools)
- Le guerrier n'a **pas d'AoE massive** façon mage **[V2 fiche farm-aoe]**.
- **Bastion Krol'dok** au 60 en solo : 31 Fureur / 20 Protection, une main + bouclier, ~1 h, 45-55 po/h annoncés, packs moyens. **Pas de méga-pull** (bug de pathing, sanction possible). Dangers : Centurion Krol'dok (+50 % de dégâts physiques subis), Lieutenant du Crépuscule (désarme), Péon du Crépuscule (fuit). **[1S, vendeur d'or]**
- **Maraudon**, 3-4 derniers boss : 20-55 po/h annoncés **[1S, vendeur d'or]**.
- **Hearthglen** en extérieur : pas de limite d'instance **[1S]**.
- **Interdit / mort** : Blackmaw Hold (butin coupé le 16/11, ~200 comptes sanctionnés le 17/11) **[V2]**.
- Atouts Forever pour le farm Protection : Thunder Clap en défensive (6 s, monte avec la PA), Victory Rush 10 %, Gore Drinker, Shield Block 2 attaques **[V2]**.
- Les po/h viennent souvent de sites qui vendent de l'or : vérifier les prix du jour avant de conseiller.

## 14. Pièges courants

- **Ne pas conseiller les builds de Classic** (Deep Wounds/Impale 31/20/0 avec Axe Specialization, Improved Shield Block, Toughness…) : ces talents ont disparu ou changé.
- **Toughness n'existe plus** : WT le cite encore dans ses guides (périmé).
- Les talents bêta « Raging Blows », « Boundless Rage », « Precision », « Rage infinie » n'existent pas dans l'arbre final.
- **Rage normalisée** : une arme rapide ne donne pas plus de rage par seconde « gratuitement » au-delà de la normalisation ; ne pas acheter une arme pour sa rage **[D]**.
- **Changer de posture vide la rage** au-delà de 10 (25 avec Improved Tactical Mastery 3/3). Intercept impose la posture berserker et fait perdre la rage en trop.
- **Ne pas vider sa rage sur un monstre presque mort** : la garder pour le suivant (Method, WT).
- **Ne pas garder les gros cooldowns** (Retaliation, Shield Wall : 15 min seulement) : les utiliser à chaque pack difficile (WT).
- **Spearing Strike** : jusqu'au 15-16/12, seulement contre géants, draconiens et montés (WT). Après, il génère de la rage : à reconsidérer.
- **Mortal Strike sans talent** : inutilisable depuis le 23/11 même s'il reste dans le grimoire.
- **Macros avec Charge** cassées par Vanguard : insérer Charge par Maj+clic.
- **Shield Block** demande une arme à une main + bouclier et la posture défensive.
- **Death Wish et posture berserker** augmentent les dégâts subis : dangereux en solo.
- Heroic Strike ou Cleave en file d'attente désactive la fenêtre de file des sorts (cwf, 1/10, bêta) **[1S]** : non confirmé depuis.
- **Pas de BiS de raid fiable** au 15/12 : ne pas inventer de liste.
- Le joueur est en Europe (francophone) : la retouche du 15/12 arrive le **16/12** sur les serveurs EU **[D]**.

## 15. Contradictions et points non vérifiés

- **Spearing Strike** : 75 %+75 % (Metabot, cwf 12/12) contre 40 %+80 % (addon 24/11, Kami 30/09). cwf date le changement au 2/11 : **75/75 retenu**.
- **Bloodthirst** : 45 % de la PA (Metabot, cwf) contre 35 % (addon, Kami bêta). cwf : relevé le 2/10 → **45 % retenu**.
- **Defiance** : 20 % au rang 3 (Metabot, cwf) contre 15 % (addon). **20 % probable**.
- **Two-Handed Weapon Specialization** : 2/4/6 % (cwf) contre 1/2/3 % (addon). Non tranché.
- **Improved Slam** : recharge −3 s (addon, Kami) contre −2,5/−5 s (cwf). Slam rang 1 : recharge 15 s (Metabot) ; cwf parle de « 15 s, était 18 ».
- **Improved Whirlwind** : −2 s de recharge (Metabot) contre −0,5 s d'incantation (cwf).
- **Improved Tactical Mastery** : 5/10/15 (cwf ; Kami « +15, 25 au total ») contre « 3 par point jusqu'à 25 » (Blizzard bêta, encore 5 rangs). Final 3 rangs, 25 au total retenu.
- **Iron Will** : cwf parle d'un « hotfix du 11/12 », mais le post Blizzard du 11/12 n'a rien sur le guerrier. C'est la retouche annoncée le 12/12 pour le 15-16/12.
- **Enrage (après retouche)** : cwf écrit à un endroit « jusqu'à 10 %/25 % en hotfix live le 11/12 » : même confusion. Les valeurs Blizzard sont 2-10 % (30 %) et 5-25 % (100 % sur critique).
- **Retouche du 15/12 (US) / 16/12 (EU)** : aucune confirmation « live » trouvée au 15/12.
- **The Affray** : récompense Posture berserker + Interception (wiki, WT) ; Method ne cite que la posture.
- **Niveau de la chaîne Whirlwind** : Method et WT disent quête de niveau 30 ; le wiki (données Classic) indique Cyclonian 37 et Whirlwind Weapon 40. Niveau requis de la Whirlwind Axe non vérifié.
- **Whirlwind frappe aussi de la main gauche** : affirmé dans la fiche farm-aoe [V2] ; c'était l'effet du talent bêta « Raging Blows », absent de l'arbre final. **À vérifier en jeu**.
- **Unbridled Wrath** : « 2 rage avec une arme à deux mains » (Blizzard bêta, Kami bêta) ; l'infobulle de l'addon dit seulement 1 rage.
- **Rage par coup au 60** : aucune mesure fiable (Kami : estimation bêta).
- **Coût total de formation** : ~201 po (addon) contre 206-207 po (cwf).
- **Spé de leveling** : Protection (Method solo, Timesaver) contre Armes (WT, Method en groupe).
- **JcJ** : Armes favori (WT) contre Fureur S / Armes C (Timesaver).
- **Maîtres d'armes** : WT donne des listes différentes sur ses deux pages.
- Non trouvés : noms français des talents passifs (hors ceux de Kami bêta), effets de Gourmand et Permanence, stats des objets des raids Forever, BiS de raid, classement DPS réel, cap de toucher des sorts/spéciaux au-delà de 8 %, contenu Icy Veins/Mobalytics/Wowhead.

## 16. URL consultées (date vue sur la page)

- https://worldofwarcraft.blizzard.com/en-us/news/24315281 : post Blizzard « WoW: Forever Hotfixes », sections du 5/11 au 14/12
- https://us.forums.blizzard.com/en/wow/t/wow-forever-class-tuning-incoming-december-15/2447984/2 : annonce Kaivax du 12/12
- https://worldofwarcraft.blizzard.com/news/24301514 : Class Deep Dives Priest and Warrior, 30/09 (bêta)
- https://www.warcrafttavern.com/forever/news/healer-tuning-warrior-buffs-coming-to-wow-forever/ : 12/12
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12 (rien pour le guerrier)
- https://wow.gg/guides/wow-forever-warrior-tuning-15-16-12-26 : 12/12
- https://metabot.gg/en/wow-forever/changes/warrior : client 1.60.1.71346, sans date
- https://classicwowforever.com/class-changes/warrior/ : 12/12
- https://warcraft.wiki.gg/wiki/Warrior_abilities_(Forever) : modifiée le 4/11
- https://warcraft.wiki.gg/wiki/Warrior_quests : sans date (surtout Classic/Retail)
- https://www.theclick.gg/wow-forever-legacy-of-valor-quest/ : 10/12
- https://www.method.gg/wow-forever/wow-forever-warrior-leveling-guide-and-talents : 14/11
- https://www.method.gg/wow-forever/class-guides/fury-warrior (et /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 14/12
- https://www.method.gg/wow-forever/class-guides/arms-warrior (et /talents, /rotation-and-playstyle, /bis-gear-and-stats) : 14/12
- https://www.method.gg/wow-forever/class-guides/protection-warrior (et /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables, /interface-addons-and-macros) : 14/12
- https://www.warcrafttavern.com/forever/guides/warrior/ : sans date
- https://www.warcrafttavern.com/forever/guides/warrior-leveling/ : sans date
- https://www.warcrafttavern.com/forever/guides/arms-warrior/ , /fury-warrior/ , /protection-warrior/ : sans date
- https://timesaver.gg/guides/wow-forever/warrior : 4/12, contrôlé le 12/12 (**site de boost**)
- https://kami-labs.fr/wow-forever/guerrier-wow-forever-sorts-et-talents-modifies/ : 30/09 (bêta)
- https://www.wowhead.com/forever/guide/classes/warrior/fury/stat-priority-pve-dps : Babyhoof, 10/12 (corps illisible)
- Échecs : https://www.wowhead.com/fr/forever/spell=1310222 (404), https://www.wowhead.com/forever/guide/classes/warrior/protection/stat-priority-tank (404). Recherche web épuisée (quota de session) avant d'avoir trouvé : classement DPS, stats des objets de raid, Icy Veins.
- Données locales : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\` (TalentTrees, Spells_WARRIOR, Abilities_WARRIOR, TrainerCosts, Trainers, Builds, Macros, MacroSystem, LegacyTrees, Weapons, RaceClasses) ; `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverDungeonJournal\Systems\Raids.lua` (butin des raids) ; `C:\Program Files (x86)\World of Warcraft\_forever_\WTF\Account\<compte>\SavedVariables\ForeverAurasOptions.lua` (noms FR des sorts, cache du client).
