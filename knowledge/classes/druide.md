# Druide : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Le druide est l'une des classes les plus refondues : **pas de Tiger's Fury, pas de Mangle, pas de Berserk, pas de powershift « Classic »**, Lacerate est un talent, Swiftmend ne consomme plus le HoT, Wrath fait très peu de dégâts, les arbres de talents ont été réécrits (et l'arbre Équilibre retouché le 25/11). Ne réponds jamais de mémoire Classic sur les talents, les valeurs ou les builds. Si un point manque ici, dis « non vérifié pour Forever ».

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie de Forever le 4/11/2026, niveau max 60, 51 points de talent au 60).
- Légende : **[V2]** 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord (les deux versions sont données) · **[D]** déduit par moi · **[Classic]** info de Classic non confirmée pour Forever.
- **Sources primaires utilisées** :
  - Article officiel Blizzard « Class Deep Dives — Hunter and Druid » (30/09/2026, **bêta** : une partie est périmée, voir §1).
  - Notes de dev d'avant le lancement (Kaivax, « updated November 2 », citées par Warcraft Tavern le 4/11).
  - Fil officiel « WoW: Forever Hotfixes » (forum US), lu en entier du 5/11 au 14/12.
  - Données locales de l'addon ForeverGuides : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\TalentTrees.lua`, `Spells_DRUID.lua`, `Abilities_DRUID.lua` (données client du 14 et 24/11/2026), `RaceInfo.lua`, `Macros.lua`.
  - Infobulles Wowhead Forever (API `nether.wowhead.com/forever/tooltip/spell/ID`, lisible ; version FR via `/forever/fr/`) : valeurs actuelles des sorts et **noms français officiels**.
- **Hotfixes pris en compte** (détail §2) : 5, 6, 9, 10, 11, 13, 16, 23, 25/11 ; 1 et 7/12 concernent le druide. 12, 17, 19, 20/11 et 3, 4, 8, 9, 10, 11, 14/12 : **aucun changement druide** (vérifié dans chaque post). Rien trouvé pour le 15/12.
  - Les « retouches de classes des 4 et 7/12 » annoncées le 4/12 : la partie druide est **appliquée le 7/12** (post Blizzard du 8/12).
  - Retouches des soigneurs annoncées le 12/12 : **le druide Restauration n'est pas buffé** (Blizzard le juge déjà « very strong »).
- **Guides lus et date** :
  - Method : tank ours (Perseis) 11/12 ; Félin DPS (Aprikat) 2/12 ; Équilibre 30/11 ; Restauration (BirraGzeeZ) 13/12 ; leveling 29/11.
  - Timesaver.gg : druide 4/12 (contrôlé 8/12) ; Féral 15/12 ; Équilibre 15/12 ; Restauration (builds contrôlés 4-5/12) ; leveling 4/12 (contrôlé 12/12) ; macros 5/12 ; métiers 5/12 ; races 4/12. **Timesaver vend de l'or et du boost** : prudence sur ses chiffres.
  - Warcraft Tavern (guides druide, leveling, féral, équilibre, resto, formes, quêtes) : **pas de date**, beaucoup de passages de bêta (ex. « Improved Wrath », « Gift of the Earthmother »).
  - Metabot (comparatif Forever/Classic, client 1.60.1.71346) ; warcraft.wiki.gg « Druid abilities (Forever) » (modifiée le 8/12) ; Kami-labs (Berserk 31/10, Équilibre 26/11).
- **Sources inaccessibles (403)** : Icy Veins, Mobalytics, playnews.gg. Non lues.
- **Recherche web interrompue** : quota de recherches atteint en fin de travail. Pas de recherche dédiée au farm d'or du druide ni au JcJ détaillé (voir §17 et §13).

## 1. Ce qui change par rapport à Classic (section la plus importante)

### Supprimé (n'existe pas dans Forever)
- **Tiger's Fury** (Fureur du tigre) **[V2]** : retiré, remplacé par le talent Shifting Power (article Blizzard 30/09 ; ForeverGuides : « Tiger's Fury removed »). Attention : la page macros de Timesaver contient encore une macro Tiger's Fury (§15).
- **Mangle** **[V2]** : jamais ajouté. Blizzard a choisi Primal Bite « over Mangle » (30/09). Hotfix 9/11 : l'Idol of Ferocity ne mentionne plus Mangle.
- **Berserk** **[V2]** : présent en bêta (talent 31 points), **retiré avant le lancement** (notes de dev 2/11, datamine 30/10). Hotfix 9/11 : le Cooldown Manager n'affiche plus Berserk. Le sort existe encore dans les fichiers (ID 417141) mais n'est pas obtenable [D].
  - King of the Jungle (fichiers : « Tiger's Fury now grants 60 Energy ») : talent de SoD, absent de l'arbre Forever [D].
- **Talents de bêta retirés avant le lancement** **[V2]** : Improved Shifting Power, Gift of the Earthmother (remplacé par Bloom). **Moonfury** retiré le 25/11 (remplacé par Dreamstate).
- **Talents Classic retirés** **[V2]** : Natural Weapons (fondu dans Naturalist), Improved Thorns, Omen of Clarity (devient de base), Nature's Grasp (de base), Feral Aggression (bonus de Demoralizing Roar de base), Primal Fury (fondu dans Blood Frenzy), Faerie Fire (Feral) (Faerie Fire normale utilisable en forme), Improved Mark of the Wild et Improved Enrage (de base), Improved Shred (devient Shredding Attacks).
- **Frenzied Regeneration** : un seul rang (36) **[V2]** (ForeverGuides, Wowhead).
- **Tree of Life** : n'existe pas **[1S WT]**.

### Ajouté
- **Lacerate** (Lacérer) **[V2]** : **talent** Féral rang 4 (15 points), rang 1 au **niveau 25**. Rangs suivants chez le maître : 34, 42, 50, 58. Ce n'est PAS un sort de base au 42 (article de bêta périmé).
  - 15 Rage, forme d'ours. Saignement sur 15 s : 20 / 30 / 50 / 60 / 75 dégâts selon le rang (Wowhead).
  - **+20 % des dégâts de l'arme par cumul déjà présent** (10 % avant le 7/12). 5 cumuls max. Menace élevée.
  - Menace depuis le 7/12 : multiplicateur 1,5 sur la partie arme (était 3,33), 2,3 sur le saignement (était 3,33).
- **Primal Bite** (Morsure primordiale) **[V2]** : talent Féral rang 7 (30 points), demande Leader of the Pack. Rang 1 au 40, rangs 2 et 3 chez le maître aux **50 et 60**.
  - 20 Rage, recharge 6 s, forme d'ours. 100 % des dégâts de l'arme + 42 / 62 / 77. Menace élevée (multiplicateur 2,1 depuis le 7/12, était 3).
  - ForeverGuides (données du 24/11) écrit « +26 » au rang 1 ; Wowhead et Metabot donnent 42 [≠, 42 retenu].
- **Shifting Power** (Puissance fluctuante) **[V2]** : talent Féral rang 7 (30 points), demande Predatory Discipline. Forme de félin.
  - Convertit du mana en **40 Énergie** instantanément. Coût : **55 % du mana de base**. Recharge **8 s** (la réduction d'Improved Shifting Power a été intégrée).
  - Son coût baisse avec les réductions de coût de métamorphose (Natural Shapeshifter, idoles).
  - C'est le « powershift » de Forever : le powershift Classic (sortir/rentrer en félin pour Furor + 40 Énergie) ne marche plus (voir Furor §3).
- **Predatory Discipline** (Discipline prédatrice) **[V2]** : talent Féral rang 4. Ferocious Bite ne consomme plus l'Énergie en trop, mais inflige quand même les dégâts bonus liés à cette Énergie.
- **Poised** (En garde) **[V2]** : passif appris au **32**. À Énergie max et hors combat, la prochaine technique coûte 10 Énergie de moins.
- **Ferocious Bite rang 1 au niveau 24** (nouveau) **[V2]**. Les anciens rangs passent d'un cran (32, 40, 48, 56, 60).
- **Revive** (Ressusciter) **[V2]** : résurrection hors combat, niveau **12**. Rangs 24, 36, 48, 60. Incantation 10 s, 75 % du mana de base. Rang 5 : 750 PV et 1 000 mana.
- **Insect Swarm** (Essaim d'insectes) passe dans l'arbre **Équilibre** (rang 4, 16 points, dispo dès le niveau 20) **[V2]**. Rangs suivants chez le maître : 30, 40, 50, 60.
- **Eclipse**, **Genesis**, **Nature's Majesty**, **Nature's Splendor**, **Overgrowth** (nouvelle version), **Dreamstate**, **Natural Instinct**, **Rend and Tear**, **Natural Reaction**, **Bloom**, **Living Spirit**, **Wild Growth** : nouveaux talents (§3).
- **Wild Growth** (Croissance sauvage) **[V2]** : talent Restauration rang 7. Rang 1 au 40, rangs 2 et 3 aux 50 et 60 (chez le maître).
- **Armes d'hast (polearms)** utilisables dès le niveau 20 **[V2]**.
- **Double spécialisation** au niveau 40 pour 50 po **[1S Method]**.

### Mécaniques de forme modifiées **[V2]** (article Blizzard 30/09, WT)
- **Potions et la plupart des consommables utilisables en forme** sans la quitter (bandages, nourriture, boissons aussi). Potions de rage et Thistle Tea utilisables par le druide.
- Bombes d'ingénierie : toujours interdites en forme, sauf les nouvelles SAF-T et EZ-Thro. Method (tank) dit que les Goblin Sapper Charges marchent en forme [1S].
- **Enchantements d'arme, pierres à aiguiser/lester, Crusader, Totem Furie-des-vents fonctionnent en forme.**
- **Les dégâts des attaques en forme dépendent du DPS de l'arme équipée.** L'arme compte donc pour un féral (contrairement à Classic).
  - Vitesse normalisée : 1,0 s dans une forme, 2,5 s dans l'autre. Method : félin = DPS de l'arme × 1, ours = DPS de l'arme × 2,5 [V2 Method tank + Method félin]. WT écrit l'inverse (1,0 en ours) [≠ : Method plus cohérent avec Classic].
- La plupart des portes et objets s'utilisent en forme. Raciaux utilisables en forme : Shadowmeld, War Stomp, Walk on Air.
- **Menace des formes d'ours : +115 %** (au lieu de +50 %), pour compenser la suppression de Blessing of Salvation **[1S notes de dev 2/11]**.

### Sorts de base modifiés **[V2]** (Blizzard 30/09, notes 2/11, Metabot, Wowhead)
- **Omen of Clarity** (Augure de clarté) : **de base au 20** pour tous. Wrath ne consomme pas Clearcasting ; les techniques gratuites non plus. Double chance en Moonkin Form.
- **Nature's Grasp** (Emprise de la nature) : de base au **10**, utilisable en forme et en intérieur. Recharge 1 min.
- **Faerie Fire** (Lucioles) : utilisable en ours et en félin, **gratuit**, recharge 6 s. Rang 4 : -505 armure, 40 s.
- **Entangling Roots** (Sarments) : utilisable en **intérieur**. Les racines venant de procs ont des rendements décroissants (2/11).
- **Hurricane** (Ouragan) : **plus de recharge**. Rang 3 : 134 dégâts/s pendant 10 s, 1 495 mana.
- **Barkskin** (Écorce) : utilisable **en forme**, **gratuit** ; -20 % de dégâts physiques 15 s, recharge 1 min.
- **Thorns** (Épines) : profite de la puissance des sorts.
- **Wrath** (Colère) : **beaucoup moins cher, beaucoup moins de dégâts** (rang 8 : 92-102 dégâts pour 120 mana, au lieu de 236-264 pour 180 dans Classic).
- **Starfire** (Feu stellaire) : dégâts de base +40 % (2/11). Rang 7 : 510-597, 3,5 s, 340 mana.
- **Moonfire** (Éclat lunaire) rang 10 : 136-157 + 240 sur 12 s.
- **Mark of the Wild / Gift of the Wild** : durée **1 h** ; rang 7 : +385 armure, +16 caractéristiques, +27 résistances.
- **Regrowth** (Rétablissement) : coût en mana fortement réduit (rang 9 : 525 mana au lieu de 880).
- **Rejuvenation** : soins un peu baissés (rang 11 : 776 sur 12 s). Les HoT peuvent **critiquer** et s'empilent entre druides [1S WT].
- **Swiftmend** (Prompte guérison) : **ne consomme plus** Rejuvenation ou Regrowth (notes 2/11, hotfix 6/11). Il faut que le HoT soit le vôtre.
- **Claw** (Griffe) : 140 % de l'arme + 115 au rang 5. **Shred** (Lambeau) : 200 % + 80. **Ravage** : 435 % + 98. Rip, Rake, Ferocious Bite, Pounce : base et coefficient de PA +25 % environ (2/11).
- **Rake** (Griffure) rang 4 : 76 + 126 sur 9 s. **Rip** (Déchirure) rang 6 à 5 points : 1 071 sur 12 s. **Ferocious Bite** rang 6 : 969-1 045 à 5 points, +3,3 dégâts par Énergie en trop.
- **Swipe** (Balayage) : seulement en ours, 3 cibles, profite davantage de la PA.
- **Demoralizing Roar** : aussi efficace que Demoralizing Shout (identique au 60). Rang 5 : -193 PA (Metabot) ou -207 (Wowhead) [≠].
- **Enrage** : 10 Rage immédiate + 20 sur 10 s ; -27 % d'armure de base en ours, -16 % en ours redoutable.
- **Frenzied Regeneration** : jusqu'à 10 Rage/s convertie, **1 Rage = 1 % des PV max**, 10 s, recharge 3 min. Jusqu'à 100 % des PV si assez de Rage.
- **Growl** : recharge 8 s (comme Taunt). **Cower** : réduction de menace doublée.
- **Innervate** : +400 % de régénération de mana et 100 % de la régénération continue en incantation, 20 s, recharge 6 min.
- **Teleport: Moonglade** : appris au 10 (quête). Sert de second Foyer ; Reflet-de-Lune a des maîtres de vol des deux factions [1S WT].
- **Coût total de la formation 1-60** : environ 206-207 po pour toutes les classes [1S notes 2/11].

## 2. Hotfixes et retouches du druide (chronologie complète)

Source : fil officiel « WoW: Forever Hotfixes » (forum US), sauf mention. Toutes les entrées druide trouvées sont listées.

| Date | Changement |
|---|---|
| 2/11 (notes avant lancement) | Lacerate devient talent ; FB rang 1 au 24 ; menace ours +115 % ; Poised ; Shred 200 %, Claw 140 %, Ravage 435 % ; Rip/Rake/FB/Pounce +25 % ; Starfire +40 % ; Genesis 2-10 % ; Rend and Tear 3-15 % ; Naturalist 2-10 % et réduit Wild Growth ; Berserk, Gift of the Earthmother retirés ; Bloom ajouté ; Wild Growth 3 s d'incantation ; Heart of the Wild et Furor échangent d'arbre |
| 5/11 | Lotheluum Starbreeze (Zephras Isle) entraîne bien les druides |
| 6/11 | Bloom soigne correctement ; infobulles corrigées (Bear Form, Ravage, Swiftmend ne « consomme » pas) ; Shadowmeld ne donne plus accès à Ravage/Pounce |
| 9/11 | Cooldown Manager : plus de Berserk, Lacerate affiché ; Idol of Ferocity ne cite plus Mangle ; Feral Charge (Cat) met en combat tout de suite ; Natural Instinct s'applique à Lacerate et Pounce ; débuff d'étourdissement de Pounce visible |
| 10/11 | Omen of Clarity marche après changement de spé ; **Nature's Swiftness rend aussi Wild Growth instantané** |
| 11/11 | **Rend and Tear marche sur le saignement de Pounce** |
| 13/11 | Wild Growth ne se lance plus en mouvement ; **coefficient de soin de Wild Growth 6,6 % (était 3,3 %)** |
| 16/11 | Les rangs de Wild Growth partagent la recharge ; Genesis augmente le saignement de Pounce |
| 23/11 | Bonus 4 pièces **Feralheart** (T0.5) : 4 Énergie par seconde pendant 5 s, corrigé |
| **25/11** | **Refonte Équilibre** : Improved Wrath → **Starlight Wrath** (réduit aussi Starfire de 0,1-0,5 s) ; Improved Moonfire → **Moon and Stars** (Starfire 50/100 % sans recul) ; **Improved Starfire 2 points, 8/15 % d'étourdir 3 s** (talents remis à zéro pour qui avait 3+ points) ; **Eclipse +7/13/20 % de crit à Wrath** en permanence ; **Moonfury → Dreamstate** ; **Moonkin Form +10 % de dégâts Arcane et Nature** ; Hurricane frappe sa dernière vague ; Genesis augmente Hurricane et Tranquility |
| 25/11 (Legacy) | The Quick and the Dead rend bien Moonkin Form et Travel Form gratuites |
| 1/12 | Demoralizing Roar « tape » les cibles pour le druide ; Feral Charge (Cat) ne casse plus Prowl si pas de chemin ou pas de ligne de vue ; Plated Armorfish n'a plus son armure multipliée par les formes d'ours |
| 1/12 (toutes classes) | 1 Endurance au-delà de 20 = 15 PV (était 10) ; nourriture, bandages, potions de soin +25 % ; boissons +25 % de mana ; **monstres extérieurs +20 % de dégâts** ; donjons 50+ : ennemis +10 % de dégâts |
| **7/12 (ours)** | **Natural Reaction : esquive 2/4/6/8/10 %** (était 1-5 %) ; **Thick Hide : armure par niveau 1/2/3** (était 0,66/1,33/2) ; **Lacerate : 20 % de l'arme par cumul** (était 10 %) ; menace : **Maul ×1,2** (était 1,75), **Lacerate arme ×1,5** (3,33), **Lacerate saignement ×2,3** (3,33), **Primal Bite ×2,1** (3) |
| 7/12 (objet) | Whitemane's Chapeau réduit bien l'incantation de Revive |
| 12/12 | Buff des soigneurs annoncé : **pas le druide** (déjà jugé fort) [V2 WT + post] |

- Lecture du 7/12 **[D]** : l'ours fait plus de dégâts avec Lacerate mais génère **moins de menace par point de dégât** ; il encaisse mieux (esquive, armure). Blizzard n'a pas publié de note de dev pour ce lot.

## 3. Talents : les trois arbres (valeurs Forever)

- Valeurs au rang max, d'après ForeverGuides (client 24/11), Wowhead (actuel) et les hotfixes. Noms FR = noms Wowhead FR du client Forever.
- Rang = ligne de l'arbre (5 points par ligne). 51 points au 60. Les talents commencent au niveau 10 (5 niveaux plus tôt avec le talent Legacy « Talented »).

### Équilibre (Balance) — 16 talents
| Ligne | Talent (FR) | Rangs | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Starlight Wrath (Colère stellaire) | 5 | Wrath et Starfire -0,5 s ; Wrath -50 % de mana | Modifié 25/11 [V2] |
| 1 | Genesis (Genèse) | 5 | Dégâts et soins périodiques +10 % | Nouveau [≠ : 2/4/6/8/10 % selon notes 2/11, Metabot, Timesaver ; ForeverGuides et Wowhead affichent encore 1-5 %] |
| 2 | Moonglow (Lueur de la lune) | 3 | -25 % de mana des sorts **de dégâts** (plus les soins) | Modifié [V2] |
| 2 | Moon and Stars (Lune et étoiles) | 2 | Moonfire +10 % dégâts et crit ; Starfire 100 % sans recul quand on prend des coups | Modifié 25/11 [V2] |
| 2 | Nature's Majesty (Majesté de la nature) | 2 | +4 % de crit sorts et mêlée | Nouveau [V2] |
| 2 | Nature's Reach (Allonge de la Nature) | 2 | Portée des sorts offensifs d'Équilibre +20 %, **toucher +4 %** | Modifié [V2] |
| 3 | Improved Entangling Roots (Sarments améliorés) | 3 | Dégâts des Sarments +75 % ; la cible encaisse +75 % de dégâts avant que ça casse | Refait [V2] |
| 3 | Nature's Splendor (Splendeur de la nature) | 1 | Moonfire et Rejuvenation +3 s, Regrowth +6 s, Insect Swarm +2 s. Demande Nature's Majesty | Nouveau [V2] |
| 4 | Insect Swarm (Essaim d'insectes) | 1 | 48 dégâts Nature sur 12 s (rang 1), -2 % de toucher de la cible | Déplacé de Resto [V2] |
| 4 | Vengeance | 5 | Bonus de dégâts critiques Arcane/Nature +100 % | Modifié [V2] |
| 5 | Improved Starfire (Feu stellaire amélioré) | 2 | Starfire : 15 % de chances d'étourdir 3 s | Refait 25/11 [V2] |
| 5 | Overgrowth (Lacis) | 2 | +2 cibles sous Sarments en même temps (3 au total) | Nouveau rôle [V2] |
| 5 | Nature's Grace (Grâce de la nature) | 1 | Crit non périodique : +10 % de vitesse d'incantation et -10 % de GCD, 3 s | Modifié [V2] |
| 5 | Eclipse (Éclipse) | 3 | Wrath +20 % de crit en permanence ; chaque Wrath réduit les **2 prochains Starfire** de 0,5 s ; 4 charges max ; 15 s | Nouveau, retouché 25/11 [V2] |
| 6 | Dreamstate (État de rêve) | 5 | Innervate lancé sur un autre : vous recevez aussi 100 % de l'effet | Nouveau 25/11 (remplace Moonfury) [V2] |
| 7 | Moonkin Form (Forme de sélénien) | 1 | +10 % dégâts Arcane/Nature ; Omen of Clarity ×2 ; armure des objets +360 % ; **+3 % de crit (tous types) au groupe/raid à 45 m**, exclusif avec Leader of the Pack ; tous les sorts non-soins utilisables ; 35 % du mana de base | Modifié [V2] |

### Combat farouche (Feral Combat) — 20 talents
| Ligne | Talent (FR) | Rangs | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Ferocity (Férocité) | 5 | -5 Rage/Énergie : Maul, Primal Bite, Swipe, Claw, Rake | Modifié [V2] |
| 1 | Furor (Fureur) | 5 | 100 % de chances de +10 Rage en passant ours. En passant félin : rend 100 % de l'Énergie qu'on avait en félin + 10 Énergie par seconde passée hors ours, plafond 100. **Passer en ours vide l'Énergie stockée** (anti « bear-weaving ») | Refait, déplacé de Resto [V2 Wowhead rang 1 + Timesaver + Blizzard 30/09] |
| 2 | Feral Swiftness (Célérité farouche) | 2 | Vitesse en félin +30 % (aussi en intérieur) ; esquive +4 % **en permanence** | Modifié [V2] |
| 2 | Feral Instinct (Instinct farouche) | 3 | Swipe +30 % ; discrétion en Prowl +3 niveaux. **Ne donne plus de menace** | Modifié [V2] |
| 2 | Brutal Impact (Impact brutal) | 2 | Étourdissement de Bash et Pounce +1 s ; recharge de Bash -30 s | Modifié [V2] |
| 2 | Thick Hide (Peau épaisse) | 3 | En ours, félin, ours redoutable ou sélénien : +3 armure de base par niveau (depuis le 7/12) + armure par point de Défense au-delà de 5×niveau, multipliée par la forme. La Défense sert donc au druide tank | Refait [V2] |
| 3 | Shredding Attacks (Attaques lacérantes) | 3 | Shred -18 Énergie ; Lacerate -3 Rage | Ex-Improved Shred [1S ForeverGuides ; Wowhead affiche « 6 et 6 » au rang 1, ≠] |
| 3 | Savage Fury (Furie sauvage) | 2 | Claw, Rake, Shred, Maul, Swipe +10 % | Modifié [1S ForeverGuides ; Wowhead affiche 20 %, ≠] |
| 3 | Feral Charge (Charge farouche) | 1 | Ours : 5 Rage, 8-25 m, recharge 15 s, immobilise et **interrompt** 4 s. Félin : bond derrière la cible, recharge 30 s, sans interruption | Modifié [V2] |
| 3 | Sharpened Claws (Griffes aiguisées) | 2 | +6 % de crit en ours et félin | 2 points au lieu de 3 [V2 ; Wowhead rang 1 « 2 % », ≠ mineur] |
| 4 | Predatory Strikes (Frappes de prédateur) | 3 | PA en mêlée +150 % du niveau (ours et félin) | Déplacé [V2] |
| 4 | Lacerate (Lacérer) | 1 | Voir §1. Rang 1 au 25 | Nouveau [V2] |
| 4 | Predatory Discipline (Discipline prédatrice) | 1 | FB ne consomme plus l'Énergie en trop mais garde le bonus | Nouveau [V2] |
| 4 | Blood Frenzy (Frénésie sanglante) | 2 | Ours : 100 % de chances de +5 Rage sur crit. Félin : 100 % de chances d'un point de combo en plus sur crit d'une technique qui en génère | Fusion Primal Fury + Blood Frenzy [V2] |
| 5 | Leader of the Pack (Chef de la meute) | 1 | En ours ou félin : +3 % de crit (tous types, sorts compris) au groupe/raid à 45 m. Exclusif avec Moonkin Form | Modifié [V2] |
| 5 | Natural Instinct (Instinct naturel) | 2 | Bonus de dégâts critiques en mêlée +20 % | Nouveau [V2] ; Wowhead et Metabot ajoutent « soins des sorts +25 % de l'Intelligence » (absent de ForeverGuides 24/11) [≠] |
| 6 | Rend and Tear (Pourfendre et déchirer) | 5 | Dégâts de mêlée sur cible qui saigne +15 % (3 % par rang) | Nouveau [V2 notes 2/11, Metabot, Timesaver ; ForeverGuides dit 2-10 %, ≠] |
| 6 | Natural Reaction (Réaction naturelle) | 5 | Esquive +10 % (depuis 7/12) ; 100 % de chances de +5 Rage à chaque esquive | Nouveau [V2] |
| 7 | Primal Bite (Morsure primordiale) | 1 | Voir §1. Demande Leader of the Pack | Nouveau [V2] |
| 7 | Shifting Power (Puissance fluctuante) | 1 | Voir §1. Demande Predatory Discipline | Nouveau [V2] |

### Restauration — 16 talents
| Ligne | Talent (FR) | Rangs | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Nature's Focus (Focalisation de la nature) | 5 | 70 % de chances de ne pas subir de recul sur les sorts Arcane et Nature | Modifié [V2] |
| 1 | Heart of the Wild (Cœur de fauve) | 5 | Intelligence +10 % ; Endurance +20 % en ours ; Force +10 % en félin | Déplacé de Féral, réduit [V2 Wowhead + Blizzard] |
| 2 | Naturalist (Naturaliste) | 5 | Healing Touch et Wild Growth -0,5 s ; **tous les dégâts +10 %** | Ex-Improved Healing Touch [V2 notes 2/11, Timesaver, Method ; ForeverGuides 1-5 %, ≠] |
| 2 | Reflection (Renvoi) | 3 | 50 % de la régénération de mana continue en incantation | Fortement buffé [V2] |
| 2 | Natural Shapeshifter (Changeforme naturel) | 3 | Coût des métamorphoses -30 % (réduit aussi Shifting Power) | Déplacé d'Équilibre [V2] |
| 3 | Subtlety (Discrétion) | 3 | Menace des sorts Nature et Arcane -30 % (pas seulement les soins) | Modifié [V2] |
| 3 | Gift of Nature (Don de la Nature) | 5 | Soins +10 % | Déplacé [V2] |
| 3 | Bloom (Floraison) | 1 | Quand Rejuvenation ou Regrowth expire, soin = 100 % de votre Esprit (50 % si dissipé) | Nouveau [V2] |
| 4 | Tranquil Spirit (Tranquillité de l'esprit) | 5 | Healing Touch et Tranquility -10 % de mana | Inchangé [V2] |
| 4 | Improved Rejuvenation (Récupération améliorée) | 3 | Rejuvenation +15 % | Déplacé [V2] |
| 4 | Swiftmend (Prompte guérison) | 1 | Soin instantané = toute la partie périodique d'un de vos HoT ; **ne le consomme pas** ; recharge 15 s ; 20 % du mana de base | Déplacé, refait [V2] |
| 5 | Nature's Swiftness (Rapidité de la nature) | 1 | Prochain sort Nature instantané (Wild Growth compris depuis 10/11), recharge 3 min | Inchangé [V2] |
| 5 | Living Spirit (Esprit vif) | 3 | Esprit +15 % | Nouveau [V2] |
| 5 | Improved Tranquility (Tranquillité améliorée) | 2 | Menace de Tranquility -100 %, recharge -60 % (5 min → 2 min) | Modifié [V2] |
| 6 | Improved Regrowth (Rétablissement amélioré) | 5 | Crit de Regrowth +50 %. Demande Improved Rejuvenation | Modifié [V2] |
| 7 | Wild Growth (Croissance sauvage) | 1 | Soigne la cible et son groupe (43,5 m) sur 7 s, fort au début puis dégressif. Incantation 3 s, recharge 6 s. Rang 1 : 336 (550 mana) ; rang 2 (50) : 493 (755 mana) ; rang 3 (60) : 769 (1 050 mana) | Nouveau [V2] |

- Prérequis lus sur warcraft.wiki **[1S, lecture incertaine]** : Vengeance ← Moon and Stars ; Blood Frenzy ← Sharpened Claws ; Predatory Discipline ← Savage Fury ; Rend and Tear ← Predatory Strikes ; Nature's Swiftness ← Naturalist ; Wild Growth ← Living Spirit. Timesaver écrit que Lacerate demande 2 points de Savage Fury [≠].
- Nature's Swiftness liste aussi « Nourish » et « Starsurge » dans ses sorts affectés (Wowhead) : sorts **absents du jeu** à ce jour [D, ne pas en parler comme d'acquis].

## 4. Formes (coûts, effets, déblocage)

| Forme (FR) | Niveau | Obtention | Coût | Effet (Wowhead, niveau 60) |
|---|---|---|---|---|
| Bear Form (Forme d'ours) | 10 | Quête (§5) | 55 % du mana de base | PA +120, armure des objets +180 %, PV +560 |
| Aquatic Form (Forme aquatique) | 16 | Quête | 20 % | Nage +50 %, respiration sous l'eau |
| Cat Form (Forme de félin) | 20 | **Quête** (nouveau : Classic l'apprenait chez le maître) | 55 % | PA +12 plus l'Agilité ; Prowl, Dash, combos |
| Travel Form (Forme de voyage) | 30 | Maître | 20 % | Vitesse +40 %, extérieur seulement, interaction avec les objets possible |
| Dire Bear Form (Forme d'ours redoutable) | 40 | Maître | 55 % | PA +210, armure des objets +360 % (×4,6), PV +1 560 |
| Moonkin Form (Forme de sélénien) | 40 (talent 31e point Équilibre) | Talent | 35 % | Voir §3 |

- Toute métamorphose libère du Polymorph et des effets de ralentissement **[V2]**.
- **Feline Grace** (40) : réduit les dégâts de chute en félin. **Track Humanoids** (32) en félin.
- Apparences **[1S WT]** : variantes d'ours, félin et sélénien par race au barbier ; Skyborne : forme de voyage guépard ou oiseau. **Serpent Form** (félin en serpent) : set complet de 5 pièces **Embrace of the Viper** des Cavernes des lamentations (Lady Anacondra, Lord Serpentis, Lord Cobrahn, Lord Pythas, et Gloves of the Fang lié quand équipé sur les Druid of the Fang). Purement cosmétique, pas de transmog.
- Furor et changement de forme : en Forever, repasser en félin rend l'Énergie qu'on avait (Furor 5/5), mais passer en ours la vide (§3).
- Talent Legacy **The Quick and the Dead** : Moonkin Form et Travel Form gratuites (hotfix 25/11) [1S].

## 5. Quêtes de classe

Point commun : **Teleport: Moonglade** (Téléportation : Reflet-de-Lune), appris au 10, est le chemin le plus court vers Dendrite Starblaze (Reflet-de-Lune, Havrenuit, 56.2, 30.5, à l'étage du bâtiment face à l'arrivée).

### Niveau 10 : Forme d'ours (+ Growl, Maul) et Teleport: Moonglade
- **Elfe de la nuit / Tauren** **[V2]** : « Heeding the Call » chez le maître (Darnassus / Pitons-du-Tonnerre), puis Reflet-de-Lune. warcraft.wiki indique la chaîne « Body and Heart » (comme Classic : Grand esprit de l'ours à Reflet-de-Lune, puis épreuve contre Lunaclaw) [Classic, détails Forever non vérifiés].
  - Maîtres de départ : Mathrengyl Bearwalker, Enclave cénarienne, Darnassus (35.2, 8.3) ; **Turak Runetotem, Hauteurs des Anciens, Pitons-du-Tonnerre (76.6, 27.6)**.
- **Skyborne (deux factions)** **[1S WT]** : « The Great Ursera Spirit » auprès de Lotheluum Starbreeze, Valanaar, Zephras Isle (64.0, 75.1), puis l'esprit Urs'endris sur une île à l'est (69.8, 61.7) ; « Strength and Mercy » : vaincre Ur'endra dans une grotte des Shen'dar Highlands (vers 53.9, 65.4), retour à Urs'endris.
  - Teleport: Moonglade pour Skyborne : quête « Moonglade » (94914) chez Sheldras Moontree, Parc de Hurlevent (36.0, 67.3) côté Alliance ; (94913) chez Turak Runetotem côté Horde.
  - Réputation liée : **Nightclaw Druids** (Zephras Isle, intendant Vayn Moongaze vers 64, 36) : recettes niveau 10 et cosmétiques, sans intérêt de puissance [1S WT].

### Niveau 14 : Cure Poison — niveau 16 : Forme aquatique (chaînes imbriquées) **[V2 WT + warcraft.wiki]**
Les deux quêtes se prennent ensemble chez le maître. Côté Horde (Turak Runetotem, Pitons-du-Tonnerre, 76.5, 27.6) :
1. « A Lesson to Learn » (27) et « Lessons Anew » (6126) → Dendrite Starblaze, Reflet-de-Lune.
2. « Trial of the Lake » (28) : plonger dans le lac Elune'ara, trouver un Shrine Bauble (dure 5 min, fissures bouillonnantes pour l'air), l'utiliser au Sanctuaire de Remulos (nord-ouest). Rendre à Tajarri (36.6, 40.2).
3. « Trial of the Sea Lion » (30) : coffrets étranges à la **Forêt des Pins-Argentés (29.6, 29.5)** et au fond du lac du **Bourbier (Sludge Fen), Tarides (56.7, 8.3)**. Assembler les deux moitiés de pendentif au Sanctuaire de Remulos.
4. « The Principal Source » (6127) : remplir l'échantillonneur au bassin vert du Pic de Brumeffroi / Dreadmist Peak, Tarides (48.4, 19.0). Rendre à Tonga Runetotem, La Croisée (52.2, 31.9).
5. « Gathering the Cure » (6128) : 5 Terrestrine (Earthroot) + 5 Cornes de kodo (Lost Barrens Kodo, à l'ouest de La Croisée).
6. « Curing the Sick » (6129) : soigner 10 gazelles malades autour de La Croisée avec le baume.
7. Retour à Turak : « Aquatic Form » (31) et « Power over Poison » (6130).
- Côté Alliance : même structure depuis Mathrengyl Bearwalker ; coffrets en Marche de l'Ouest (18.0, 33.1) et Sombrivage (48.9, 11.3) ; échantillon à la grotte naga des Chutes de Cliffspring (54.9, 33.2) ; Alanndarian Nightsong, Auberdine ; 12 Lunar Fungus au camp de sélénien (43.1, 50.5) ; 10 cerfs malades.
- Récompense signalée : **Idol of Shifting Tides** (réduit le coût des métamorphoses) [1S WT, non vérifié].

### Niveau 20 : Forme de félin (+ Claw, Prowl, Rip) — **nouvelle quête Forever** **[V2 WT + warcraft.wiki + Wowhead]**
1. « The Great Cat Spirit » (Horde 98340 / Alliance 98393) chez son maître (Turak Runetotem / Mathrengyl Bearwalker) → Dendrite Starblaze, Reflet-de-Lune (56.2, 30.5).
2. Esprit du grand félin / Avatar of Saeyleenan au sud de Reflet-de-Lune (44.0, 73.5) [≠ : un guide place l'esprit vers 55, 75].
3. **Stormrage Barrow Den** (est de Reflet-de-Lune, 71.8, 61.9) : cliquer la statue de l'entrée pour le buff « Feline Blessing of the Silent Shadow » (passer sans être vu), récupérer **Relic of the Claw** (après le pont), **Relic of the Fang** (petite salle en contrebas) et **Relic of the Silent Shadow** (salle centrale sous le pont).
4. Rendre à l'esprit, puis « Blessings of the Great… Cat Spirit » à Dendrite Starblaze.
5. « Back to Thunder Bluff » (5932) / « Back to Darnassus » (5931) : maîtres de vol spéciaux de Havrenuit (44, 45), retour au maître : Cat Form, Claw, Prowl, Rip.
- [≠] La page WT nomme certaines étapes « Great Windborne Cat Spirit » (variante Skyborne) ; les autres sources donnent « Great Cat Spirit » pour tous.

### Autres
- **Gift of the Wild** (50) : livre « Gift of the Wild » [1S warcraft.wiki], comme dans Classic.
- **Grizzled Pelt** (plastron féral) : « quête de classe druide niveau 50 » selon Method [1S, chaîne non trouvée].
- **T0.5 « Feralheart »** : chaîne de quêtes en 4 parties (pré-raid de toutes les spés, §14) [V2 Method].

## 6. Leveling 1-60

### Spé recommandée : **Féral (félin + ours)** — consensus **[V2]** (Method, Timesaver, WT)
- Pourquoi : se soigne entre les packs, très mobile (Feral Swiftness, Travel Form au 30), peut tanker les donjons.
- Équilibre : viable mais limité par le mana ; AoE faible avant Hurricane (40). Timesaver : « fair alternative ».
- Restauration : le plus lent en solo. Prendre la Resto en seconde spé au 40 (50 po) pour soigner en donjon.
- 1-10 : Wrath + Moonfire + Thorns, finir en mêlée quand le mana manque ; Rejuvenation pour se soigner.
- 10-19 : lent tant que le félin n'est pas là [V2]. Ours : Wrath ×2, Moonfire, ours au contact, Enrage, Demoralizing Roar, Maul. Pour plusieurs monstres : Swipe (dès 16).
- Équipement avant 20 : de la puissance des sorts monte aussi les dégâts de Thorns [1S Timesaver].

### Build Féral 7/34/10 par niveau (Timesaver, contrôlé le 12/12) [1S, le seul ordre niveau par niveau trouvé]
| Niveaux | Points |
|---|---|
| 10-14 | Furor 5/5 |
| 15-16 | Feral Swiftness 2/2 |
| 17-19 | Feral Instinct 3/3 |
| 20 | Feral Charge 1/1 |
| 21-22 | Sharpened Claws 2/2 |
| 23-24 | Shredding Attacks 2/3 |
| 25 | Predatory Discipline 1/1 |
| 26-28 | Predatory Strikes 3/3 |
| 29 | Blood Frenzy 1/2 |
| 30 | Leader of the Pack 1/1 |
| 31-32 | Natural Instinct 2/2 |
| 33 | Blood Frenzy 2/2 |
| 34 | Shredding Attacks 3/3 |
| 35-39 | Rend and Tear 5/5 |
| 40 | Shifting Power 1/1 |
| 41-45 | Heart of the Wild 5/5 (Resto) |
| 46-50 | Naturalist 5/5 (Resto) |
| 51-55 | Genesis 5/5 (Équilibre) |
| 56-57 | Nature's Majesty 2/2 |
| 58-59 | Savage Fury 2/2 |
| 60 | Ferocity 1/5 |

- Variantes :
  - Method (29/11) : ordre Ferocity → Feral Swiftness → Leader of the Pack → Predatory Strikes → Shifting Power, puis Genesis, Nature's Majesty, Nature's Reach, Heart of the Wild. Méthode « hybride » pour tanker les donjons : Feral Instinct, Thick Hide, Rend and Tear, Lacerate, Primal Bite.
  - WT : build hybride 9/37/5 sans Shredding Attacks.
  - **Critique [D]** : le build Timesaver met Furor 5/5 en premier ; Method (tank) juge Furor quasi inutile au 60. Au 10-14, Furor sert surtout à entrer en ours avec de la Rage. Option défendable : Ferocity d'abord (Method).
- Équilibre en leveling : 31/0/13 au 53 (Timesaver) : Starlight Wrath 5, Genesis 5, Moonglow 3, Moon and Stars 2, Nature's Majesty 2, Nature's Reach 2, Nature's Splendor 1, Insect Swarm 1, Vengeance 5, Nature's Grace 1, Eclipse 3, Moonkin Form 1 ; Resto : Nature's Focus 5, Naturalist 5, Reflection 3. WT conseille Overgrowth 2/2 pour rooter 3 monstres.
- Restauration en leveling : 11/0/40 (Timesaver).
- Talents Legacy (leveling) : **Well Rested 5/5** et **Talented 5/5** (talents 5 niveaux plus tôt) [V2 Method + Timesaver] ; Timesaver conseille Gourmand d'abord si on a 5 points ou moins.

### Rotations de leveling
- **Félin 20-30** (Method) : Prowl, Shred de dos (sinon Claw), Faerie Fire, Rake, Claw jusqu'aux combos ; Rip si la cible vit longtemps, sinon Ferocious Bite. Feral Charge (Cat) pour aller au contact, Feral Charge (Bear) pour interrompre un lanceur.
- **Félin 30-60** (Method, Timesaver, WT) :
  1. Prowl (optionnel en enchaînant), ouverture **Ravage** (dès 32) ou **Pounce** si l'étourdissement est utile.
  2. Faerie Fire. Rake si la cible vit 6 s ou plus.
  3. Claw de face (le plus souvent en solo), Shred de dos ou sur Clearcasting.
  4. Rip à 5 combos si la cible vit 6 s+ ; Ferocious Bite à 3+ combos sur une cible presque morte (WT : 4-5 combos et 70+ Énergie).
  5. **Shifting Power sous 50 Énergie**, sans en abuser : il vide le mana dont on a besoin pour se soigner.
  6. Ne pas poser de saignements sur une cible qui va mourir ou qui y est immunisée.
- **Plusieurs monstres** : Shifting Power sous 50 Énergie, Rake sur chaque cible, Rip à 5 combos sur la plus solide ; gros pack : passer ours et Swipe (3 cibles).
- **Équilibre** : Wrath pour engager, Insect Swarm, Moonfire, puis 1 Wrath + 2 Starfire (Eclipse). Sarments sur ce qui arrive au contact, boire entre les combats. Mana bas : enchaîner Wrath (-50 % avec Starlight Wrath).
- **Contrôle** : Entangling Roots ou Nature's Grasp sur un 2e monstre ; Hibernate (bêtes et draconiens, 40 s max au rang 3) ; Soothe Animal pour passer.
- Entre les combats : Rejuvenation, Regrowth, Healing Touch. Garder Mark of the Wild et Thorns (10 min).

### Zones (WT) et repos
- Zones par niveau : voir la fiche `knowledge\leveling-zones.md`.
- Maîtres druides Horde : Pitons-du-Tonnerre, Mulgore, Féralas, Reflet-de-Lune, Zephras Isle. **Aucun maître Horde dans les Royaumes de l'Est** [1S WT] : Teleport: Moonglade règle ce problème.
- Camp : Camp Tent (Travail du cuir, jusqu'à +5 % d'XP reposée), Lodestone (Minage, PA de mêlée en ours et félin), Fish Bowl (Pêche) [1S Method]. Certains buffs de camp ne se cumulent pas avec Leader of the Pack ou Moonkin Form [1S WT].
> ⚠ Hotfix du 17/12 : Leader of the Pack (Chef de la meute) et Moonkin Aura (Aura de sélénien) ne se cumulaient plus correctement avec le buff de la Camp Chair ; corrigé (vérifier en jeu pour les autres buffs de camp).
- Monstres extérieurs +20 % de dégâts depuis le 1/12 : tirer un par un, Barkskin et Frenzied Regeneration sans hésiter en solo.

## 7. Sorts clés par niveau

Source principale : ForeverGuides (`Abilities_DRUID.lua`, `Spells_DRUID.lua`) recoupé avec warcraft.wiki et Timesaver **[V2]**. IDs = IDs Forever lus dans ForeverGuides et vérifiés sur Wowhead `/forever/spell=ID`.

| Niv. | Sorts (FR) | Note |
|---|---|---|
| 1 | Wrath (Colère, 5176), Healing Touch (Toucher guérisseur, 5185), Mark of the Wild (Marque du fauve, 1126) | |
| 4 | Moonfire (Éclat lunaire, 8921), Rejuvenation (Récupération, 774) | |
| 6 | Thorns (Épines, 467), Wrath r2 | |
| 8 | Entangling Roots (Sarments, 339), Healing Touch r2 | |
| 10 | **Bear Form** (quête), Growl, Maul, Demoralizing Roar, **Nature's Grasp**, **Teleport: Moonglade** (quête) | Talents à partir du 10 |
| 12 | Regrowth (Rétablissement), Enrage, **Revive** (Ressusciter, 437138) | |
| 14 | Bash (Sonner), Cure Poison (quête) | |
| 16 | Swipe (Balayage), **Aquatic Form** (quête) | |
| 18 | Faerie Fire (Lucioles), Hibernate, Maul r2 | |
| 20 | **Cat Form** + Claw, Prowl, Rip (quête), Shred, Starfire, **Omen of Clarity**, Rebirth, armes d'hast ; talents Feral Charge, Insect Swarm | Gros palier |
| 22 | Soothe Animal | |
| 24 | Rake (Griffure), **Ferocious Bite r1** (1328618), Remove Curse | |
| 25 | Talents : **Lacerate**, Swiftmend | |
| 26 | Dash (Célérité), Abolish Poison | |
| 28 | Challenging Roar, Cower | |
| 30 | **Travel Form**, Tranquility, Insect Swarm r2 ; talents Leader of the Pack, Nature's Swiftness | |
| 32 | Ravage, **Poised** (En garde, 1328829), Track Humanoids, FB r2 | |
| 34 | Lacerate r2 | |
| 36 | Frenzied Regeneration (rang unique), Pounce (Traquenard) | |
| 40 | **Dire Bear Form**, Hurricane, **Innervate**, Feline Grace, Prowl r2, monture ; talents Moonkin Form, **Primal Bite**, **Shifting Power**, **Wild Growth** ; double spé | |
| 42 | Lacerate r3 | |
| 44 | Barkskin (Écorce, 22812) | |
| 46 | Bash r3, Dash r2 | |
| 50 | **Gift of the Wild** (livre), Primal Bite r2, Wild Growth r2, Lacerate r4, Hurricane r2 | |
| 58 | Lacerate r5, Moonfire r10, Claw r5, Ravage r4, Maul r7, Roots r6, Hibernate r3 | |
| 60 | Rip r6, FB r6 (31018), Healing Touch r11 (25297), Rejuvenation r11 (25299), Regrowth r9, Starfire r7 (25298), Insect Swarm r5, Hurricane r3, Tranquility r4, Rebirth r5, Revive r5, Mark of the Wild r7, Gift of the Wild r2, **Primal Bite r3, Wild Growth r3**, Prowl r3 | |

- Rangs du maître aux niveaux pairs à partir de 4 [V2].
- Écarts : Timesaver met Wrath au « 6 » (rang 2) et Insect Swarm au « 30 » (rang 2) ; ForeverGuides : Wrath au 1, Insect Swarm talent dès le 20. Tableau ci-dessus = ForeverGuides.

## 8. Niveau 60 : Ours tank (PvE)

### Build
- Method (Perseis, 11/12) : « Main Bear Spec » (raid, tient les combats mono-cible, multi-cibles et changement de tank) et « Single Target Only » (troque Feral Instinct, Blood Frenzy et Primal Bite contre des points d'Équilibre ; pas comme spé principale). Points exacts non publiés en texte.
  - Arguments : Lacerate à 5 cumuls (100 % de l'arme) rend Primal Bite moins indispensable ; Ferocity et Blood Frenzy moins utiles car la Rage est quasi illimitée sur boss ; **Furor « talent mort »** ; Thick Hide meilleur que dans Classic car l'équipement de Défense est facile à avoir ; **Natural Reaction devenu rentable** depuis le 7/12.
- Timesaver : variante tank = remplacer Furor, Shredding Attacks et Blood Frenzy par Thick Hide, Feral Instinct, Lacerate et Primal Bite (pas de répartition complète).
- Mobalytics (non lu, cité par recherche) : 7/34/10 ; Rankedboost : 0/41/10 [vendeur].

### Rotation mono-cible (Method, 11/12)
1. Lacerate si 5 cumuls et 3 s ou moins restantes.
2. Faerie Fire si l'armure n'est pas réduite (ou Curse of Recklessness, Dust Cloud d'un autre).
3. **Primal Bite dès qu'il est prêt** (la plus grosse technique grâce à sa partie fixe).
4. Demoralizing Roar s'il manque une réduction de PA.
5. Lacerate en remplissage (les cumuls montent naturellement).
6. Maul au-dessus de 35 Rage.
- 2 cibles : pareil, Lacerate en alternant les cibles. **3+ cibles** : Faerie Fire sur la principale, Demoralizing Roar, **Swipe** en remplissage, Maul au-dessus de 35 Rage.
- Ouverture : 10 s avant, Dire Bear Form (option : Wolfshead Helm et Enraged Idol pour l'Enrage, puis remettre l'équipement), Enrage. Au pull : Maul en file, Faerie Fire, Feral Charge ; option Mighty Rage Potion ou Greater Stoneshield Potion.
- Taunt : Growl (8 s) ; Challenging Roar (10 min). Le félin peut utiliser Cower pour baisser sa menace.

### Défensifs
- **Barkskin** utilisable en ours : seul vrai réducteur de dégâts ; Method conseille de l'utiliser tôt et souvent.
- **Frenzied Regeneration** : soin en % des PV, utile en donjon et en solo ; pas un sauvetage sur un mécanisme de raid.
- Pas de parade ni de blocage (comme Classic) ; l'esquive vient de l'Agilité, Feral Swiftness, Natural Reaction, Quickness (Elfe de la nuit).

### Stats ours (Method, 11/12)
| Stat | Plafond | Effet |
|---|---|---|
| Toucher | 8 % (plafond dur) | 0 % d'échec |
| Expertise | 6,5 % (esquive de la cible) ; 14 % (parade) | |
| Défense | 440 (plafond mou) | 0 % de chances d'être critiqué |
| Armure | 75 % de réduction max | Armure des objets ×4,6 en ours redoutable |

- Offensif : Expertise > Toucher > Critique > Force ; Hâte « ok ». Défensif : Endurance et Armure fortes, Défense « très bonne », Agilité « ok », Esquive revalorisée.
- Poids EP Method : Expertise +1 % 20,2 ; Toucher +1 % 6,82 ; Crit +1 % 5,24 ; Hâte +1 % 4,41 ; DPS arme 3,16 ; Esquive +1 % 1,78 ; Défense 1,58 ; Endurance 0,87 ; Agilité 0,56 ; Force 0,49 ; PA 0,22 ; Armure 0,21.
- Conversions : 1 Force = 2 PA ; 1 Agilité = 0,05 % crit, 0,05 % esquive, 2 armure ; 1 Endurance = 10 PV (15 au-delà de 20 depuis le 1/12) ; 14 PA = +1 DPS d'arme. Compétence « Feral Combat » existe sur des objets (0,04 % par point) [1S].
- WT : plafond de toucher **9 %**, Défense 440 [≠ sur le toucher].

## 9. Niveau 60 : Félin DPS (PvE)

### Builds
- **Timesaver raid 9/32/10** (5/12) : Équilibre : Genesis 5, Nature's Majesty 2, Nature's Reach 2 ; Féral : Ferocity 5, Furor 3, Feral Swiftness 2, Shredding Attacks 3, Savage Fury 2, Feral Charge 1, Sharpened Claws 2, Predatory Strikes 3, Predatory Discipline 1, Blood Frenzy 2, Leader of the Pack 1, Natural Instinct 2, Rend and Tear 4, Shifting Power 1 ; Resto : Heart of the Wild 5, Naturalist 5. Passage du build de leveling : +4 Ferocity, +2 Nature's Reach, -3 Feral Instinct, -2 Furor, -1 Rend and Tear.
- **Method (2/12)** : « Mono Cat » (Shredding Attacks, Blood Frenzy, Predatory Discipline ; Shred comme générateur) et « Cat/Bear Hybrid » (Lacerate, Primal Bite, Feral Instinct, Thick Hide au lieu de Shredding Attacks, Blood Frenzy et Furor ; ~95 % d'efficacité dans les deux rôles selon l'auteur). Picks fixes des deux : Genesis, Nature's Majesty, Nature's Reach, Heart of the Wild, Naturalist.
- WT : hybride 9/37/5.

### Rotation (Method « Mono Cat », 2/12)
1. Garder Faerie Fire.
2. Ferocious Bite à 4-5 combos si Rip a encore 3 s+ et si l'Énergie suffit.
3. **Shifting Power dès que prêt, sans dépasser le plafond (≤ 55 Énergie)**.
4. Shred sur Clearcasting (Omen).
5. Entretenir Rip, idéalement 5 combos (4 combos acceptable : même coefficient de PA).
6. Entretenir Rake sans jamais écraser un Rake actif.
7. Énergie en trop : Shred (Claw si impossible d'être de dos). Rester de dos (moins de parade et de frappes en cône).
- Seuils Method : FB 4 combos à 75 Énergie (45 avec Clearcasting) ; FB 5 combos à 70 (40) ; Rip si 3 s+ restantes. Hybride : FB 4 combos 90, 5 combos 70 (35), Claw comme générateur, Shred seulement sur Omen.
- AoE : Shifting Power sous 55, Rip à 5 combos sur les cibles prioritaires, Rake sur un maximum de cibles, Shred/Claw ensuite. Peu de vrai cleave.
- Timesaver ajoute l'ouverture Ravage/Pounce depuis Prowl.

### Stats félin
- Timesaver (15/12) : Critique > Toucher (8 %) > Expertise (6,5 %) > Hâte > DPS d'arme > Agilité/Force > PA > Intelligence > Endurance. Le crit nourrit Blood Frenzy et Natural Instinct.
- WT : Toucher > Expertise > Crit > Hâte > Agilité > Force > PA ; plafond toucher 9 % [≠].
- Conversions Method : 1 Force = 2 PA ; 1 Agilité = 1 PA ; 20 Agilité = 1 % crit ; 10 score de toucher = 1 % ; 10 expertise = 1 % d'esquive en moins ; 10 hâte = 1 % ; 1 Intelligence = 15 mana (sert à Shifting Power).
- **Nature's Reach (+4 % de toucher) s'applique-t-il aux attaques du félin ?** Method et WT le comptent ; Timesaver conseille d'avoir le toucher par l'équipement tant que ce n'est pas confirmé [≠].

## 10. Niveau 60 : Équilibre (PvE)

### Builds
- **Timesaver raid 35/0/16** (5/12) : cœur Équilibre (Starlight Wrath 5, Genesis 5, Moonglow 3, Moon and Stars 2, Nature's Majesty 2, Nature's Reach 2, Nature's Splendor 1, Insect Swarm 1, Vengeance 5, Nature's Grace 1, Eclipse 3, Moonkin Form 1) + Dreamstate 4 ; Resto : Nature's Focus 5, Naturalist 5, Reflection 3, Subtlety 3.
- Variante donjon « contrôle » 38/0/13 : Improved Entangling Roots 3, Overgrowth 2, Improved Starfire 2 au lieu de Dreamstate et Subtlety.
- Method (30/11) : « Core Build » + 7 points libres (Improved Starfire, Overgrowth, Dreamstate, Heart of the Wild, Subtlety). Heart of the Wild 5/5 ≈ +0,5 % de DPS. Nature's Focus inutile sans recul. Prendre tous les talents qui augmentent les dégâts.
- WT : 41/0/10 (bêta, noms anciens).

### Rotation (Method 30/11, Timesaver 15/12)
- Pré-pull : Read Leyline à -5 s (High Order Skyborne) ; 2 Wrath à -3 s. Moonkin Form avant le pull.
- Mono-cible : (Elune's Light si Elfe de la nuit) → Moonfire si absent → Insect Swarm si absent → **Starfire si Eclipse active** → sinon Wrath. Rythme 1 Wrath / 2 Starfire.
- 2-3 cibles : DoT sur toutes, Starfire/Wrath sur la principale. 4-5 cibles : DoT puis **Hurricane**. 6+ : Hurricane.
- Version économe (Method) : ne lancer Starfire que sur Omen of Clarity ; environ -10 % de dégâts, pour les longs combats ou si on doit Rebirth.
- Les DoT suivent vos buffs en temps réel dans Forever, pas de « snapshot » [1S WT]. Ne pas rafraîchir trop tôt.
- Mouvement : Cat Form + Dash pour revenir plus vite.

### Stats Équilibre
| Source | Ordre |
|---|---|
| Method (30/11) | Pénétration des sorts (≥ 6 points sinon rien) > Toucher (jusqu'à **17 %**) > Hâte > Puissance des sorts > Crit > Dégâts Arcane > Dégâts Nature > Intelligence > Mp5 > Esprit |
| Timesaver (15/12, provisoire) | Toucher 17 % (Nature's Reach en donne 4, donc 13 % via l'équipement) > Puissance des sorts > Pénétration > Crit > Hâte > Intelligence > Esprit > Endurance |
| WT | Puissance des sorts d'abord ; crit précieux (Nature's Grace) ; hâte moins utile (n'accélère pas les DoT) |

- Consensus : **toucher jusqu'à 17 % contre les boss** [V2].
- 1 Intelligence = 15 mana ; 60 Intelligence = 1 % crit des sorts [1S Timesaver].

## 11. Niveau 60 : Restauration (PvE)

### Builds
- **Timesaver raid 18/0/33** (5/12) : Équilibre : Starlight Wrath 5, Genesis 5, Moonglow 2, Nature's Majesty 2, Nature's Reach 2, Nature's Splendor 1, Insect Swarm 1 ; Resto : Heart of the Wild 5, Naturalist 5, Reflection 3, Gift of Nature 5, Bloom 1, Improved Rejuvenation 3, Swiftmend 1, Nature's Swiftness 1, Living Spirit 3, Improved Regrowth 5, Wild Growth 1.
- Variante 21/0/30 (Nature's Grace pour des Regrowth accélérés, sans Wild Growth) quand d'autres soigneurs couvrent les dégâts de groupe.
- Method (13/12) : arbre Resto profond + Genesis, Nature's Majesty, Nature's Splendor, Moonglow. Saute Subtlety (sauf en 5). Prend Improved Tranquility (recharge 2 min). Alternative : Starlight Wrath 2 points pour « pêcher » des Omen avec Wrath.
- WT : 13/0/38.

### Priorités de soin
- Principe : les HoT doivent être posés **avant** les dégâts [V2].
- Tank : Rejuvenation (et Thorns) avant le pull → Regrowth si Rejuvenation ne suffit pas → Swiftmend en urgence → Healing Touch (rang bas pour économiser) [Timesaver] ; Method : Healing Touch est le soin mono-cible principal, mais « faible et cher ».
- Groupe : Rejuvenation avant les dégâts → **Wild Growth dès 3 blessés** (idéalement sur Omen) → Regrowth et Swiftmend sur les pics → Nature's Swiftness + Healing Touch (ou Wild Growth instantané) sur le plus bas.
- **Swiftmend ne consomme pas** le HoT (Timesaver écrit l'inverse : erreur, corrigée par Blizzard le 6/11).
- **Bloom** : se déclenche à l'expiration ; Method : Rejuvenation **rang 1** quand le mana est bas, pour garder le HoT et le Bloom à bas prix ; rang 8 pour l'efficacité ; rang max sur un tank qui prend cher.
- Clearcasting : le dépenser sur Regrowth max, Wild Growth, Tranquility. Entre les packs, Wrath rang 1 ou mêlée pour pêcher des Omen (Method). Attention : les sorts de rang bas peuvent avoir moins de chances de déclencher l'Omen [1S Method, non vérifié].
- Tranquility : faible dans Forever, recharge de dernier recours (Timesaver) ; utile avec Wild Growth (WT).
- Pas de dissipation de magie ni de maladie (Method) ; Remove Curse et Abolish Poison seulement.

### Stats Resto
| Source | Ordre |
|---|---|
| Method (13/12) | Puissance des soins > Intelligence > Esprit > Mp5 > Crit > Hâte |
| Timesaver | Puissance des soins > Crit (les HoT critiquent) > Hâte (GCD jusqu'à 1 s) > Esprit (Bloom, Living Spirit, Reflection) > Intelligence > Mp5 > Endurance |
| WT | Puissance des soins > Esprit > Hâte > Crit > Intelligence |
- La hâte n'accélère pas les ticks des HoT [V2 Method + WT].

## 12. Stats prioritaires : synthèse rapide
| Rôle | Priorité courte | Plafonds |
|---|---|---|
| Ours | Endurance/Armure/Défense pour survivre ; Expertise > Toucher > Crit > Force pour la menace | Toucher 8 % [≠ 9 %], Expertise 6,5 / 14 %, Défense 440 |
| Félin | Crit ≈ Toucher > Expertise > Hâte > DPS d'arme > Agilité/Force | Toucher 8 % [≠ 9 %], Expertise 6,5 % |
| Équilibre | Toucher > Puissance des sorts > (Pénétration) > Crit > Hâte | Toucher 17 % |
| Resto | Puissance des soins > Intelligence/Esprit > Mp5/Crit | — |
| Leveling | Féral : DPS d'arme, Agilité, Force, PA ; Équilibre/Resto : Esprit et puissance des sorts | — |

## 13. JcJ (PvP)

- Classement Timesaver (8/12) : **Féral S**, Restauration A, Équilibre A (était C avant le 8/12).
- Builds cités : Féral 9/32/10 « autour de Shifting Power, Feral Charge, Leader of the Pack et Furor » ; Équilibre 33/0/18 ; Resto 21/0/30. Pages JcJ détaillées non lues.
- Atouts [V2] : formes qui libèrent des ralentissements et du Polymorph, Feral Charge (interruption en ours), Bash (4 s, +1 s avec Brutal Impact), Pounce, Improved Starfire (étourdissement 3 s sans rendements décroissants selon Method), Overgrowth (3 cibles rootées), Sarments en intérieur, Barkskin en forme, potions en forme, War Stomp en forme (Tauren).
- Faiblesses [V2] : pas d'interruption hors ours, pas de silence ; contrôle peu fiable ; Équilibre limité par le mana.
- Racines venant de procs : rendements décroissants (2/11).
- Macros focus JcJ : §15.
- **Non vérifié** au-delà : pas de guide JcJ druide Forever lu en entier.

## 14. Équipement : pré-raid et BiS

- **T0.5 « Feralheart »** : chaîne de quêtes en 4 parties, pièces différentes selon la spé (bonus 6 pièces). Method l'estime à ~700 po pour l'Équilibre. Bonus 4 pièces corrigé le 23/11 (4 Énergie/s pendant 5 s) [V2].
- Tarnished Undermine Real (vendeur) : beaucoup d'idoles et bijoux pré-raid y sont (Swarming Idol 50, Idol of Synthesis 50, Weakness Analyzer 125, Serenity Field 125, Howling Idol, Shifter's Belt, Arcanoweave Cloak 75…) [1S Method].

### Ours (Method, 11/12)
Tête Feralheart Faceguard ; cou Horn of Vehan (quête « Work Well Done », Mont Hyjal) ; épaules Feralheart Pauldrons ; dos Cloak of Warding (Couture/HV) ; torse Feralheart Armor ; poignets Feralheart Wristguards ; mains Feralheart Grips ; taille Feralheart Waistguard ; jambes Feralheart Legguards ; pieds Feralheart Treads ; anneaux **Thrall's Resolve** (Horde, « The Princess Saved ») / Ouroboros Ring (Alliance) et Ring of Protection (« Hidden Treasures », Maleterres de l'Est) ; arme **Unyielding Maul** (coffre du tribut de Hache-tripes) ; idole Idol of Brutality (Magistrat Barthilas, Stratholme) ; bijoux Glimmering Mithril Insignia (Forge) et Adaptive Combat Assistant (Tarnished Undermine Real). BiS de raid : « en cours ».

### Félin (Method, 2/12)
Tête Feralheart Cap ; cou Amulet of the Darkmoon ; épaules Feralheart Epaulets ; dos Cape of the Black Baron (Baron Rivendare) ; torse **Timbermaw Tunic** (Travail du cuir) ; poignets Feralheart Bands ; mains **Timbermaw Brawlers** (TdC) ; taille Shifter's Belt (Reals) ; jambes **Warbear Woolies** (TdC) ; pieds Feralheart Walkers ; anneaux Don Julio's Band (Garde Foudrepique exalté, Alliance) et Cutthroat's Signet (Reals) ; arme The Unstoppable Force (Foudrepique exalté) ; idole Idol of the Dream (Enchantement) ; bijoux Blackhand's Breadth et **Behemoth Bones** (Blackmaw Behemoth, Blackmaw Hold).
- Alternatives : Eye of Rend, Darkspear Pauldrons (Darkspear Raiders exalté), Grizzled Pelt (quête druide 50), Devilsaur Gauntlets/Leggings, Swiftwalker Boots, Hand of Justice, Ice Barbed Spear…
- Timesaver : Dawn Armor, Timbermaw Brawlers, Might of the Timbermaw, Warbear Woolies (achetables, ~386-430 po au 15/12).
- **Pour un Horde, plusieurs pièces Method sont Alliance (Don Julio's, Stormpike)** : chercher l'équivalent Frostwolf/Horde [D].

### Équilibre (Method, 30/11)
T0.5 (Feralheart Cowl, Spaulders, Vest, Hands, Sash, Galoshes) + Orb of the Darkmoon, Arcanoweave Cloak, Mighty Armsplints of Magic, **Ironfeather Leggings** (TdC), Rune Band of Wizardry, Channeler's Ring / Eye of Orgrimmar (Horde), Eye of the Beast, Weakness Analyzer, **Headmaster's Charge** (Scholomance), Swarming Idol. Alternatives longues sur la page (Spellweaver's Turban, Robes of Dark Summons (Blackmaw Hold), Nanaya's Control Spire (Shaper's Terrace), Staff of Sorrow (Blackmaw Hold)…). Arme 2 mains seulement avec Spellblasting.

### Restauration (Method, 13/12)
- Pré-raid : Living Crown (TdC), Animated Chain Necklace (Ramstein, Stratholme), Mooncloth Shoulders, Hide of the Wild (TdC), Robes of the Exalted (Baron), Dryad's Wrist Bindings (Chanteguerres), Feralheart Gauntlets/Pants/Sandals, Sash of Mercy, Fordring's Seal, Blessed Band of Light (Reals), Serenity Field (Reals), Royal Seal of Eldre'Thalas, Gift of the Elven Magi (Dathrohan), Lei of the Lifegiver (Frostwolf exalté pour la Horde), Glowing Brightwood Staff, **Idol of Swiftness** (Enchantement).
- **BiS de raid (Method, seul BiS de raid druide publié)** : Grovekeeper Cover (Onyxia), Grovekeeper Pauldrons (Kathris, Hyjal Summit), Shroud of Vitality (Elder Minderel, Hyjal), Grovekeeper Chestguard (The Wild King, Hyjal), Belt of Restorative Gales (Sylvestris Dusksong, Hyjal), Grovekeeper Handguards et Legguards (TdC), Votive Ring (Bandalar, Hyjal), Warden's Signet of Resolve (The Watchers exalté), Matron's Call (Onyxia), Gallowsbough (Khalith, Barrow Deeps), Darkmoon Card: Blue Dragon.
- **Pièces Grovekeeper fabriquées : une seule équipée à la fois** ; deux avec le Rousing Seed Pod (Guardians of Hyjal, Révéré) [V2 Method + Timesaver].
- Timesaver publie des « candidats » épiques 60 par score de stats (15/12), **non confirmés** comme améliorations (Thaloruun, Crown of the Wild King ; Omenfur Pelt ; Strataspike ; Auroral Epaulets ; Footpads of the Sisterhood…) : 224 sources sur 414 confirmées.

## 15. Consommables, enchantements, macros

### Consommables
- **Ours** (Method, ordre de valeur) : Greater Stoneshield Potion, Flask of the Titans, Elixir of the Phalanx, Major Healthstone, Elixir of the Mongoose (ou Cunning), Lung Juice Cocktail, Savory Turtle Stew, Rumsey Rum Black Label, Juju Power, Gift of Arthas, Dense Weightstone, Juju Might, Dragonbreath Chili.
- **Félin** (Method) : Steaming Stag Steak / Swiftstrike Steak ; Dense Sharpening Stone ou Dense Weightstone ; Elixir of the Grizzly ; Elixir of the Mongoose ; Juju Might ; Flask of Natural Aggression (ou Titans) ; Goblin Sapper Charge, EZ-Thro Dynamite ; Mighty Rage Potion, Major Frenzy Potion ; Manual Crowd Pummeler ; Dark/Demonic Rune, Major Mana Potion ; **Thistle Tea** ; Ground Scorpok Assay, R.O.I.D.S.
- **Équilibre** (Method) : Flask of Supreme Power ; Greater Arcane Elixir, Elixir of Nature Power, Greater Mageblood, Elixir of Sages ; Major Spellblasting Potion, Major Mana Potion ; Baked Salmon ; Brilliant Wizard Oil ; runes. Coût flasque + élixir + potion ≈ 41-44 po (Timesaver, 15/12).
- **Resto** (Method) : Flask of Distilled Wisdom ; Greater Cleric's Elixir, Greater Mageblood, Elixir of Sages ; Major Rejuvenation/Mana/Mender's Potion ; Sage's Tea ; Brilliant Mana Oil. ≈ 40-42 po le set (Timesaver).
- **Rappel** : en Forever, potions et consommables s'utilisent **en forme** ; élixirs 1 h depuis le 11/12 (voir `knowledge\farm-or.md`).

### Enchantements (Method)
- Ours : arme Recovery (ou 2H Strength / Superior Impact) ; tête Lesser Arcanum of Voracity (Endurance) ; cou Deflection ; épaules Chromatic Mantle of the Dawn ; dos Superior Defense ; torse, mains, jambes **Wild Leather Armor Kit** ; poignets Superior Deflection ; pieds Speed. **Bug possible** : l'armure des kits serait multipliée par la forme d'ours ; ça peut être corrigé [1S].
- Félin : tête et jambes Lesser Arcanum of Voracity ; cou Agility ; dos Lesser Agility ; poignets Greater Agility ; mains Superior Strength/Agility ; pieds Greater Agility ; arme **Crusader** (marche en forme) ; torse Forceful Rugged Armor Kit / Greater Stats. Leveling (Timesaver) : Enchant Weapon - Recovery, Forceful Heavy Armor Kit.
- Équilibre : 2H Spellblasting ou Weapon Spell Power ; Arcanum of Focus (tête, jambes) ; cou Spell Power ; poignets Greater Spellpower ; mains Arcane Power ; pieds Speed.
- Resto : 2H Mighty Healing Power / Weapon Insight ; Lesser Arcane Amalgamation ; cou et poignets et mains Healing Power ; torse Major Intellect ; pieds Spirit.

### Macros (Method, Timesaver, ForeverGuides) — testées par les guides, pas par moi
```
#showtooltip Dire Bear Form
/cast [noform:1] Dire Bear Form
```
(ours sans ressortir de la forme)
```
#showtooltip
/startattack
/cast [form:1] Lacerate; [form:3] Shred; Wrath
```
(une touche, une technique par forme ; remplacer les sorts)
```
#showtooltip
/cast [swimming] Aquatic Form; [outdoors] Travel Form; Cat Form
```
(forme de déplacement automatique)
```
#showtooltip
/cast [@focus,harm,nodead] Growl; [@mouseover,harm,nodead] Growl; Growl
```
```
#showtooltip Prowl
/cast [noform:3] Cat Form; !Prowl
```
```
#showtooltip
/cast [stealth,mod:shift] Ravage; [stealth] Pounce; Shred
```
```
#showtooltip Shifting Power
/cast [noform:3] Cat Form; Shifting Power
```
```
#showtooltip Lacerate
/startattack
/cast [mod:shift] Maul
/cast Lacerate
```
```
#showtooltip Healing Touch
/cancelform
/cast Nature's Swiftness
/cast [@mouseover,help,nodead][] Healing Touch
```
```
#showtooltip
/cancelform
/cast [mod:shift,@mouseover,help,nodead][mod:shift] Wild Growth; [@mouseover,help,nodead][] Swiftmend
```
```
#showtooltip Innervate
/cancelform [noform:5]
/cast [@mouseover,help,nodead][@player] Innervate
```
```
#showtooltip Entangling Roots
/cancelform [noform:5]
/cast [@focus,harm,nodead] Entangling Roots; Entangling Roots
```
- Numéros de forme : 1 = ours, 2 = aquatique, 3 = félin, 4 = voyage, 5 = sélénien (si appris dans cet ordre) [Classic, à vérifier en jeu : les numéros dépendent des formes connues].
- **Piège** : Timesaver propose une macro « Tiger's Fury + bijoux » : **Tiger's Fury n'existe pas dans Forever**. Remplacer par `/use 13` `/use 14` seuls.
- Method tank : macro « Easy Weapon Enhancement » (`/use [equipped:Polearms]Dense Sharpening Stone;Dense Weightstone` puis `/use 16` et `/click StaticPopup1Button1`).

## 16. Races et métiers

### Races (le joueur est Horde)
| Race | Raciaux utiles (ForeverGuides, Timesaver) | Pour |
|---|---|---|
| **Tauren** (Horde) | War Stomp (5 cibles, 8 m, 2 s, **utilisable en forme**) ; Endurance **+5 % PV et +1 % toucher** ; Plainsrunning (+2 % de vitesse toutes les 5 s en mouvement, jusqu'à +60 %, marche en Prowl selon Method) ; Cultivation | Tank ours, JcJ (Method, Timesaver, WT) |
| **Windshaper Skyborne** (Horde, nouveau) | Wind Blessed +2 % de hâte (mêlée, distance, sorts) ; Skysight (+15 % de vitesse 30 s, ×2 près d'une convergence) ; Elemental Insight (+5 % contre élémentaires) ; Walk on Air | Équilibre, Resto, félin DPS en PvE (Timesaver « top pick Horde ») ; Method tank : pour viser les classements |
| Night Elf (Alliance) | Elune's Light (+10 % de crit 15 s) ; Quickness (+1 % esquive, +2 % vitesse) ; Shadowmeld | Tout (Method, Timesaver) |
| High Order Skyborne (Alliance) | Read Leyline (+50 % régén PV/mana 15 s, ×2 près d'une ligne tellurique) ; Wind Blessed | Resto, Équilibre |
- Écarts faibles selon WT. [≠] Timesaver étiquette Windshaper « Weak » et « Top pick » sur la même page.

### Métiers
- **Travail du cuir** : choix n°1 de Timesaver pour toutes les spés (6 pièces félin, 6 Équilibre, 7 Resto du pré-raid) ; Skycaller's Leather Bracers (225) et Mender's Leather Gauntlets (250) liés au ramassage ; Wolfshead Helm pour le leveling féral (WT).
- **Dépeçage + Travail du cuir** en leveling ; **Dépeçage + Herboristerie** pour l'or pur (la forme de voyage aide à récolter) [V2].
- **Alchimie au 60** (potions utilisables en forme, flasques) ; **Ingénierie** pour le JcJ et le tank (Sapper en forme selon Method).
- **Enchantement** : idoles et bijoux (Idol of the Dream, Idol of Swiftness) [1S Method].
- Secondaires : Cuisine (buffs, camp), Secourisme (soigne poisons… et surtout saignements et maladies que le druide ne peut pas dissiper) [1S WT].

## 17. Farm d'or adapté au druide

Pas de recherche web dédiée (quota atteint). Synthèse des sources lues et de la fiche `knowledge\farm-or.md` :
- **Récolte en Travel Form** (instantanée, +40 %, interaction sans quitter la forme) : Herboristerie + Dépeçage [V2]. Cerfs du Mont Hyjal en Dépeçage : ~30-60 po/h annoncés [V2 dans farm-or].
- **Donjons en solo, ours** (farm-or, chiffres de vendeurs d'or [1S]) : Maraudon (3-4 derniers boss) 20-55 po/h ; Profondeurs de Rochenoire, 5 boss en ours, 50-60 po/h avec Enchantement. Limite de **5 instances par heure**.
- **Pas d'AoE de farm efficace** : Swipe touche 3 cibles ; Hurricane coûte 1 495 mana par canalisation au rang 3 [V2]. Ne pas conseiller le « mass pull » façon guerrier/mage.
- Les monstres extérieurs font +20 % de dégâts depuis le 1/12 : le farm en ours avec Frenzied Regeneration reste sûr [D].
- Toujours vérifier les prix du jour avec l'outil `prix` avant de conseiller un farm (règle de farm-or).
- Note : la fiche `knowledge\farm-aoe.md` mentionne « en Berserk, Mangle touche 3 cibles » : **faux dans Forever** (ni Berserk ni Mangle).

## 18. Pièges courants et conseils

- **Ne jamais conseiller** : Tiger's Fury, Mangle, Berserk, Faerie Fire (Feral), le powershift Classic (Furor ne donne plus 40 Énergie), Improved Wrath/Improved Moonfire/Moonfury (anciens noms ou talents), Gift of the Earthmother, Improved Shifting Power, Tree of Life.
- **Lacerate n'est pas de base** : il faut le talent (25). Primal Bite et Shifting Power sont au rang 7 : on ne peut avoir les deux qu'avec un build très féral.
- **Swiftmend ne consomme pas le HoT** et ne marche que sur VOS HoT.
- **Wrath fait peu de dégâts** : c'est un sort de remplissage bon marché et le « chargeur » d'Eclipse, plus un nuke.
- **Passer en ours vide l'Énergie du félin** (Furor) : pas de « bear-weave ».
- **Shifting Power coûte 55 % du mana de base** : en solo, garder du mana pour se soigner.
- **Le DPS de l'arme compte** pour le féral (dégâts de forme normalisés sur l'arme) : changer d'arme en montant. Enchantements et pierres d'arme marchent en forme.
- **Thick Hide valorise la Défense** : un ours doit viser 440 de Défense en raid (Method).
- **Ne pas spammer Healing Touch rang max** en Resto : cher, faible (Method). Utiliser les HoT et les rangs bas.
- **HoT crits et Bloom** : Nature's Splendor allonge les HoT, donc retarde Bloom (Method : « mauvaise synergie mais à prendre quand même »).
- **Talents remis à zéro le 25/11** pour les druides avec 3+ points dans Improved Starfire : vérifier ses talents si le perso n'a pas été joué depuis.
- **Les guides sont souvent périmés** : tout guide d'avant le 25/11 a une Équilibre fausse ; tout guide d'avant le 7/12 sous-estime l'ours (Natural Reaction, Thick Hide, Lacerate). Les pages WT ne sont pas datées et gardent des noms de bêta.
- **Pas de dissipation de magie ni de maladie** ; pas d'interruption hors ours (Feral Charge) ; pas de parade ni de blocage en ours.
- **Gift of the Wild** demande un réactif (Wild Thornroot) ; **Rebirth** une graine (talent Legacy Reagent Economy pour s'en passer) [V2 Method].
- Leader of the Pack et Moonkin Form ne se cumulent pas (3 % de crit au total).
- Horde : aucun maître druide dans les Royaumes de l'Est [1S WT] ; Teleport: Moonglade pour s'entraîner.

## 19. Contradictions et points non vérifiés

- **Genesis** : 2/4/6/8/10 % (notes 2/11, Metabot, Timesaver, Method resto) contre 1-5 % (ForeverGuides 24/11, infobulle Wowhead rang 1). 10 % retenu.
- **Rend and Tear** : 15 % au max (notes 2/11, Metabot, Timesaver) ; ForeverGuides 10 % ; infobulle Wowhead « 20 % ». 15 % retenu.
- **Naturalist** : +10 % de dégâts (notes 2/11, Timesaver, Method) contre +5 % (ForeverGuides). 10 % retenu.
- **Savage Fury** : 5/10 % (ForeverGuides) contre « 20 % » (infobulle Wowhead). Non tranché.
- **Shredding Attacks** : Lacerate -1/-2/-3 Rage (ForeverGuides) contre « -6 » (infobulle Wowhead rang 1). Non tranché.
- **Natural Instinct** : bonus « soins +25 % de l'Intelligence » présent chez Wowhead et Metabot, absent de ForeverGuides.
- **Primal Bite rang 1** : +26 (ForeverGuides) contre +42 (Wowhead, Metabot). 42 retenu.
- **Thick Hide** : l'infobulle Wowhead affiche « 180 armure par niveau » (valeur mal rendue) ; le hotfix du 7/12 dit 1/2/3. Hotfix retenu.
- **Demoralizing Roar rang 5** : -193 PA (Metabot) ou -207 (Wowhead).
- **Vitesse d'attaque des formes** : félin 1,0 s / ours 2,5 s (Method) contre l'inverse (WT).
- **Plafond de toucher mêlée** : 8 % (Method, Timesaver) contre 9 % (WT). Nature's Reach s'applique-t-il au félin : non confirmé.
- **Quête du félin** : coordonnées de l'esprit 44.0, 73.5 (WT) ou ~55, 75 (autre guide) ; noms « Great Cat Spirit » / « Great Windborne Cat Spirit ».
- **Prérequis de Lacerate** (Savage Fury selon Timesaver) : non confirmé.
- **Method resto** : « Wild Growth recharge réduite à 2,5 s » avec Naturalist : non retrouvé ailleurs (Naturalist réduit l'**incantation**, pas la recharge) [≠, probablement une erreur].
- **Method tank (races)** parle d'Elune's Light « avec Berserk » : texte périmé.
- **Non trouvés** : chaîne complète de la quête d'ours Elfe/Tauren dans Forever (supposée identique à Classic), Grizzled Pelt (quête 50), Idol of Shifting Tides (récompense aquatique), BiS de raid ours/félin/Équilibre confirmés, guides JcJ détaillés, chiffres de farm propres au druide, noms FR de King of the Jungle et Improved Shifting Power (sans objet).

## 20. URL consultées (date vue sur la page)

- https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid : 30/09/2026 (bêta)
- https://www.warcrafttavern.com/forever/news/powershifting-is-back-sort-of-hunter-druid-deep-dive-for-wow-forever/ : 30/09
- https://www.warcrafttavern.com/forever/news/wow-forever-pre-launch-class-changes-bug-fixes/ : 4/11 (notes Kaivax « updated November 2 »)
- https://us.forums.blizzard.com/en/wow/t/2403040/1 (et /2 à /25 ; p/30831545, p/31066529, p/31138095, p/31293259) : hotfixes du 5/11 au 14/12
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12
- https://www.warcrafttavern.com/forever/news/class-fixes-tastyfish-schools-wow-forever-hotfixes-for-december-3/ : 4/12 (rien pour le druide)
- https://www.warcrafttavern.com/forever/news/healer-tuning-warrior-buffs-coming-to-wow-forever/ : 12/12
- https://kami-labs.fr/en/wow-forever/druide-equilibre-wow-forever-nouveaux-talents/ : 26/11
- https://kami-labs.fr/en/wow-forever/berserk-druide-farouche-wow-forever/ : 31/10 (datamine)
- https://metabot.gg/en/wow-forever/changes/druid : client 1.60.1.71346, sans date
- https://warcraft.wiki.gg/wiki/Druid_abilities_(Forever) : modifiée le 8/12
- https://nether.wowhead.com/forever/tooltip/spell/ID et /forever/fr/tooltip/spell/ID : infobulles actuelles (lues le 15/12)
- https://www.wowhead.com/forever/spell=17003/heart-of-the-wild : 15/12
- https://www.warcrafttavern.com/forever/guides/druid/ , /druid-leveling/ , /feral-druid/ , /balance-druid/ , /restoration-druid/ , /druid-forms/ , /druid-cat-form-quests/ , /druid-aquatic-form-cure-poison-quests/ , /skyborne-druid-quests/ , /nightclaw-druids-reputation/ : sans date
- https://www.method.gg/wow-forever/wow-forever-druid-leveling-guide-and-talents : 29/11
- https://www.method.gg/wow-forever/class-guides/feral-tank-druid/talents (+ /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables, /interface-addons-and-macros, /races-professions-and-other) : 11/12
- https://www.method.gg/wow-forever/class-guides/feral-dps-druid/talents (+ /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 2/12
- https://www.method.gg/wow-forever/class-guides/balance-druid (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 30/11
- https://www.method.gg/wow-forever/class-guides/restoration-druid (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 13/12
- https://timesaver.gg/guides/wow-forever/druid : 4/12 (contrôlé 8/12) — vendeur d'or
- https://timesaver.gg/guides/wow-forever/druid/feral : 15/12
- https://timesaver.gg/guides/wow-forever/druid/balance : 15/12
- https://timesaver.gg/guides/wow-forever/druid/restoration : builds 4-5/12
- https://timesaver.gg/guides/wow-forever/druid/leveling : 4/12 (contrôlé 12/12)
- https://timesaver.gg/guides/wow-forever/druid/macros : 5/12
- https://timesaver.gg/guides/wow-forever/druid/professions : 5/12
- https://timesaver.gg/guides/wow-forever/druid/races : 4/12
- Données locales : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\TalentTrees.lua` (24/11), `Spells_DRUID.lua` (24/11), `Abilities_DRUID.lua` (14/11), `RaceInfo.lua`, `Macros.lua`, `CHANGELOG.md`
- Bloqués (403) : icy-veins.com/wow-forever/*, mobalytics.gg/wow-forever/*, playnews.gg
