# Voleur (Rogue) : WoW Forever 1.60.x

> Fiche pour l'assistant. **Règle n°1 : ne pas répondre de mémoire avec du WoW Classic.** Forever a refait les trois arbres de talents. Il y a même eu une refonte du voleur deux jours avant la sortie (commentaire de l'auteur Wowhead, 11/11/2026). Les guides et annonces de la bêta (septembre-octobre 2026) sont donc **périmés** sur plusieurs points clés (Venom, Mutilate, Thousand Cuts).

## 0. En-tête

- **Rédigée le** : 15/12/2026.
- **Patchs pris en compte** : 1.60.1 (sortie le 04/11/2026), hotfixes des 16/11, 01/12 et 03/12, retouches de classes des 04 et 07/12 (notes Blizzard datées du 07/12), hotfixes du 10/12 (rien sur le voleur).
- **Légende** : **[V2]** = vérifié sur au moins 2 sources · **[1S]** = 1 seule source · **[D]** = déduit · **[!]** = sources en désaccord · **[PÉRIMÉ]** = info d'avant la refonte ou d'avant les buffs.
- **Sources principales et date de mise à jour vue** :
  - Wowhead Forever (warstry) : leveling Combat du 02/12, aperçus des 3 spés du 05/12, stats du 02/12, rotation du 17/11, talents Combat du 24/11.
  - Icy Veins (Sellin) : leveling Combat du 30/11, aperçu Assassinat du 12/12, talents Assassinat du 09/12 (révisé le 12/12), stats Assassinat du 04/11, quêtes de classe du 18/11.
  - Method : leveling du 14/11, talents Assassinat et Finesse du 10/12.
  - Warcraft Tavern : guides leveling, voleur et poisons non datés (bêta + mises à jour partielles), article tuning du 04/12.
  - Blizzard : forum Kaivax (notes du 07/12, publiées le 08/12), deep dive voleur du 07/10 (**bêta, périmé en partie**).
  - warcraft.wiki.gg : pages éditées entre le 03/11 et le 08/12.
- **Non accessibles (erreur 403)** : Mobalytics, toutes les pages. Wowhead FR (noms français), bloqué en fin de recherche. Les noms français ci-dessous ne sont donc pas vérifiés.

## 1. Différences Forever / Classic qui piègent (section prioritaire)

### Mécaniques de base
- **Énergie** : régénération continue façon Wrath, plus de « ticks » toutes les 2 s. **[V2]** (Wowhead, WT, Icy « 10 énergie/s »)
- **Points de combo** : ils restent sur la cible quand on change de cible, tant qu'on n'en génère pas sur une autre. **[V2]** (Wowhead, Icy)
- **Attaque ratée** : rend la majorité de l'énergie. **[V2]** (Wowhead guide + réponse de l'auteur)
- **Haches à une main** : le voleur peut les équiper. **[V2]** (Blizzard, Wowhead, WT)
- **Assommer (Sap)** : ne fait plus sortir du camouflage. Hotfix du 01/12 : Sap ne fait plus monter la compétence d'arme. **[V2]**
- **Feinte** : réduction de menace doublée. **[V2]** (Blizzard, Wowhead)
- **Exposer l'armure** : vaut 5 Fracasser armure et **n'empêche plus** le Fracasser du guerrier. **[V2]** (Blizzard, Wowhead)
- **Endurance** : 15 PV par point au-delà de 20 (avant : 10). Hotfix du 01/12, tous les personnages. **[1S]** (WT) Le guide stats de Wowhead dit encore 10 : **[PÉRIMÉ]**.

### Poisons (très différents)
- **Débloqués au niveau 20 par une chaîne de quêtes de classe**, comme en Classic, mais **les quêtes ont changé** (voir §3.4). **[V2]**
- Les poisons **scalent avec la puissance d'attaque** et **peuvent faire des critiques** (+150 %, comme les sorts). **[V2]** (Wowhead, WT)
- Ils **se cumulent avec les pierres à aiguiser / à lester et la Totem Furie-des-vents**. En Classic, il fallait choisir. **[V2]** (Blizzard, Wowhead, WT)
- Plus de charges par application. Le talent Improved Poisons donne 50 % de chances de ne pas consommer de charge. **[V2]**
- Les poisons utilisent le **toucher des sorts** : leur cap est à 17 %. **[1S]** (Wowhead stats)
- Le rang d'un poison augmente ses dégâts, pas sa chance d'application. Deadly Poison a 30 % de base à tous les rangs. **[1S]** (WT)
- **Buffs du 07/12** : Poison mortel +35 % de dégâts, Poison instantané +20 %. **[V2]** (forum Blizzard, WT, Icy)
- La compétence Poisons monte jusqu'à 5 × le niveau du personnage, maximum 300. **[1S]** (WT)
- Possibles nouveaux poisons : les données du sort Venom sur Wowhead citent « Occult Poison I/II » et « Venomhide Poison ». WT les disait seulement « rumeur » pendant la bêta. **Obtention : non trouvée.** **[1S]**

### Talents : refonte totale
- **Mutilate** est le **talent ultime d'Assassinat** (rang 7, 31e point), avec **Venom en prérequis**. Il coûte 60 énergie, frappe des deux mains et donne 2 points de combo. Il a des rangs à acheter chez le maître (rang 3 au 60). **[V2]** (wiki, allthings, Wowhead)
  - Valeurs actuelles (07/12) : 100 % des dégâts de l'arme, **+50 % contre une cible empoisonnée**. Avant : 90 % et +20 %. **[V2]**
  - **[!] Dagues obligatoires ?** Oui selon le deep dive Blizzard (bêta), WT, Icy (« deux dagues requises ») et Method. Les pages Wowhead et wiki du sort citent seulement « arme en main droite + main gauche ». En pratique, jouer **2 dagues**.
- **Venom** **[!] PÉRIMÉ côté bêta** :
  - **Version actuelle** : passif d'Assassinat, rang 5 (20 points). **Shank** augmente alors les dégâts des poisons de 30 % et leur chance d'application de 20 % pendant 6 s. **[V2]** (wiki, allthings 08/11, Wowhead 05/12)
  - **Version bêta, fausse aujourd'hui** : finisher à 25 énergie, talent ultime à 31 points (deep dive Blizzard du 07/10, kami-labs). **Ne pas la citer.**
- **Shank** (nouveau sort de base, niveau 24) : frappe avec l'arme de main gauche pour 50 % de ses dégâts. Coût 5 énergie, recharge 10 s, ne peut pas rater, rend 15 énergie au rang 1 et 25 au rang 2 (niveau 44). **À utiliser dès qu'il est disponible.** **[V2]** (wiki, Wowhead)
- **Poised** (nouveau passif, niveau 18) : hors combat et énergie pleine, la prochaine technique coûte 10 énergie de moins. Le talent Composure ajoute −5/−10. **[V2]** (Wowhead, wiki)
- **Finesse : talent ultime = Death Mark**, pas Thousand Cuts. C'est un finisher à 25 énergie, 20 m, recharge 10 s. Il stocke 12 à 60 % des dégâts infligés (Garrot et Rupture comptent double) et les relâche au bout de 6 s, avec un plafond. Plafond +50 % le 07/12. Prérequis : Preparation. C'est une **malédiction dissipable en JcJ**. **[V2]** (wiki, Wowhead, allthings)
  - Thousand Cuts était le talent ultime de la bêta : **[PÉRIMÉ]**. Il apparaît encore dans WT leveling et dans un paragraphe de l'aperçu Finesse de Wowhead.
- **Hack and Slash** (Combat) remplace toutes les spécialisations d'arme : haches et épées 5 % d'attaque supplémentaire, dagues et armes de pugilat +5 % de critique, masses 15 % d'armure ignorée. **Plus besoin de respé en changeant d'arme.** **[V2]**
- **Talents supprimés** : Sleight of Hand, Deadliness (Blizzard, **[1S]**), Murder (**[!]** : WT dit « retiré », Blizzard bêta dit « modifié ». Absent de la liste du wiki du 05/11, donc **[D] retiré**). Improved Sap devient Dirty Tricks.
- **Renommages** : Improved Sinister Strike devient **Efficient Strikes**. Improved Eviscerate devient **Coup de Grace** et passe en Combat. Improved Backstab devient **Puncturing Wounds**. **[V2]** Attention : Icy Veins écrit encore « Improved Sinister Strike ».
- **Autres nouveautés** : Blood Splatter (Rupture +6 s, Garrot +9 s), Boot Knife, Flash of Steel, Flawless Execution, Quick Getaway (Sap sur 2 cibles), Dirty Deeds (Garrot sans être de dos), Quietus et Cutthroat (bêta, **non revus**). **[V2]** sauf mention contraire.
- **Double spécialisation au niveau 40** **[1S]** (WT). **Monture au 40** **[1S]** (Wowhead).
- **Points Legacy** (méta-progression) : le talent « Talented » donne des points de talent dès le niveau 5 (il faut 5 points dans Well Rested). « Thrill of Adventure » rend 5 % des PV après un kill. **[V2]** (Wowhead, WT « talents jusqu'à 5 niveaux plus tôt »)

## 2. Retouches des 4 et 7 décembre 2026 (notes Blizzard du 07/12)
- Général : Éviscération +11 %, **Garrot +18 %**, Rupture +18 %, Poison mortel +35 %, Poison instantané +20 %. **[V2]**
  - WT oublie Garrot et liste Rupture deux fois. Icy et le forum Blizzard listent bien Garrot.
- Assassinat : Mutilate 90 → 100 % arme, bonus sur cible empoisonnée 20 → 50 %. **[V2]**
- Combat : Aggression 5/10/15 % → **10/20/30 %** sur Éviscération et Attaque pernicieuse. **[V2]** Le forum la classe sous « Assassination », mais c'est un talent Combat (wiki, Icy).
- Finesse : Hémorragie 100 → 145 % arme (210 % avec dague). Bonus de Hémorragie à Rupture/Garrot 15 → 40 %. Boot Knife réduit aussi le prochain finisher de 10 énergie. Plafond de Death Mark +50 %. **[V2]**
- **[!] Date exacte** : Blizzard annonçait « le 4 et le 7 » sans préciser quelle modif tombait quel jour. Les notes publiées sont datées du 07/12.
- Hotfix du 03/12 : Relentless Strikes ne compte plus toujours comme 5/5 (bug). Preparation réinitialise bien Shank. **[1S]** (WT)
- **Guides antérieurs au 07/12 = chiffres périmés** : talents Combat Wowhead (24/11), stats Icy (04/11), leveling Method (14/11), allthings (08/11, Mutilate à 90/20 %).

## 3. Leveling (le joueur : voleur Horde niveau 18)

### 3.1 Spé recommandée : **Combat** **[V2]** (Wowhead, Icy, Method, games.gg)
- Pourquoi : très solide grâce à Deflection, Riposte (désarme 6 s, hors temps de recharge global, peu chère), Evasion et Gouge. Ne dépend ni des poisons ni des saignements. Blade Flurry donne du cleave. Accepte toute arme via Hack and Slash.
- Assassinat = **la pire spé pour monter** (Wowhead) : pas de bon générateur avant Mutilate, qui n'arrive qu'à 31 points. **[V2]** (Wowhead, WT « pas recommandé pour débuter »)
- Finesse : à envisager en groupe ou avec une bonne dague (Method) **[1S]**.

### 3.2 Ordre des talents Combat (Wowhead, 02/12), total 16/35/0 au 60
| Niv. | Talent | Niv. | Talent |
|---|---|---|---|
| 10-11 | Efficient Strikes 2/2 | 33-34 | Dual Wield Specialization 2/2 |
| 12-13 | Remorseless Attacks 2/2 (Assa.) | 35 | Flawless Execution |
| 14-16 | Coup de Grace 3/3 | 36 | Hack and Slash 1/5 |
| 17-18 | Precision 2/3 | 37-41 | Flash of Steel 5/5 |
| 19-21 | Deflection 3/3 | 42 | **Adrenaline Rush** |
| 22 | **Riposte** | 43-46 | Hack and Slash 5/5 |
| 23-24 | Composure 2/2 | 47-49 | Malice 3/5 (Assa.) |
| 25 | Precision 3/3 | 50-52 | Improved Slice and Dice 3/3 |
| 26 | Endurance 1/2 | 53-54 | Malice 5/5 |
| 27-28 | Weapon Expertise 2/2 | 55-56 | Vigor 2/2 |
| 29-31 | Aggression 3/3 | 57-58 | Lethality 2/2 |
| 32 | **Blade Flurry** | 59-60 | Ruthlessness 1, **Cold Blood** |

- **Conseil Wowhead** : au niveau 20, refaire ses talents pour prendre **Riposte tout de suite** et remettre Remorseless Attacks ensuite. Icy confirme le palier « Riposte au 20, Blade Flurry au 30, Adrenaline Rush au 40 ». **[V2]**
- Pour le joueur (niveau 18, 9 points) : Efficient Strikes 2, Remorseless 2, Coup de Grace 3, Precision 2. Au 20, respé vers Deflection 3/3 + Riposte. **[D]** (d'après Wowhead)
- Combat ne prend **pas** Composure s'il ne joue pas autour de Poised (commentaire de joueur). L'auteur Wowhead le garde. **[1S]**

### 3.3 Armes à viser (Horde)
- **Blade of Cunning** : quête de classe au niveau 10, chez le maître voleur. **[V2]** (Icy, Method)
- **Meteor Shard** (dague, Ombrecroc, 24-26) et **Toxic Revenger** (Gnomeregan, 28-30) : **[1S]** (Method)
- **Serrated Raptor Claw** (Horde, 26-30) : **[1S]** (Method). Lieu exact peu clair.
- **Ruby-Adorned Blade** (épée, ~30) via **The Eye of Bhossca** (Monastère écarlate). Il faut d'abord **Horn of Xelthos**, une quête niveau 20 qui commence dans la boîte de dépôt près du village de Pyrewood (Forêt des Pins-Argentés), se fait **en solo** dans Ombrecroc et donne la **Pyrewood Signet Ring**. Les deux sont accessibles à la Horde. Il faut 75 en crochetage et quasiment 3 points dans Master of Deception au niveau 20. **[V2]** (Icy, Method, Wowhead)
- Combat : arme **lente** en main droite pour Attaque pernicieuse et Riposte. **[1S]** (Icy) Arme la plus rapide en main gauche (Shank tape en main gauche) : **[D]**.
- Formateurs d'armes Horde : épées chez Archibald (Fossoyeuse), pugilat chez Sayoc (Orgrimmar), masses chez Ansekhwa (Les Pitons-du-Tonnerre). Dagues et haches sont connues d'office. **[1S]** (WT)

### 3.4 Quête des poisons (Horde) : **niveau 20**, viser 21-22 **[V2]** (Icy, WT, wiki)
1. **The Shattered Salute** : Shenthul, Faille de l'ombre (Cleft of Shadow), Orgrimmar. Faire `/salute` en le ciblant. Si rien ne se passe, abandonner puis reprendre la quête.
2. **Deep Cover** : Taskmaster Fizzule, Tourbières de Boue (nord-est des Tarides, près d'un grand arbre). Tirer **2 fois au Flare Gun** à distance, puis `/salute`. En cas d'erreur il attaque et tue vite.
3. **Mission: Possible But Not Probable** : tour de la Venture Co. Voler à la tire la clé du contremaître Silixiz, tuer les mobs désignés (Embuscade, Rupture, Éviscération). **Grand Foreman Puzik Gallywix** est un élite de niveau 23. Prendre sa tête et crocheter le coffret. Cela donne le malus **Touch of Zanzil**. Retour chez Shenthul : on apprend la recette **Thistle Tea**.
4. **Hinott's Assistance** (2 parties) : Serge Hinott à Tarren Mill (Contreforts de Hautebrande). Il soigne Touch of Zanzil et **apprend Poisons**. Le Poison instantané est donné par la chaîne (WT).
- **[!] Crochetage requis** : 75 (Icy, Method) ou 80 conseillé (WT). Monter à 80 par sécurité.
- Poison niveau 21 côté Horde selon le wiki. La chaîne Horde est **plus dure** que l'Alliance (WT).
- Déblocage des poisons : Instant et Crippling au 20, Mind-numbing au 24, **Deadly au 30**, Wound au 32. Recettes chez le maître voleur, composants chez les Shady Dealers. **[V2]** (WT, wiki)
- **En leveling : Poison instantané sur les deux armes.** Les mobs meurent trop vite pour Deadly. **[V2]** (Wowhead guide + auteur)

### 3.5 Rotation leveling Combat **[V2]** (Wowhead, Icy)
- Ouvrir camouflé : Coup bas (niveau 26), sinon Garrot ou Embuscade. Commencer **énergie pleine** (bonus de Poised).
- Riposte dès que possible, Attaque pernicieuse jusqu'à 5 points, Éviscération (ou Débiter s'il reste un autre mob).
- **Shank dès qu'il est prêt** (niveau 24), sans plafonner l'énergie.
- En difficulté : Gouge, s'éloigner, laisser l'énergie remonter (ou bander), puis revenir. Evasion souvent, Disparition en urgence.

## 4. Sorts clés par niveau (maître de classe)
Sources : tableau Wowhead (02/12), WT, wiki (05/11). **[V2]** sauf mention contraire. IDs : seuls ceux marqués ✓ ont été lus sur Wowhead Forever ou le wiki. Les autres : **ID non vérifié** (Wowhead a bloqué la récolte, ne pas supposer l'ID Classic).

| Niv. | Sorts | Note |
|---|---|---|
| 1 | Stealth, Sinister Strike, Eviscerate | |
| 4 | Pick Pocket, Backstab | |
| 6 | Gouge | |
| 8 | Evasion | |
| 10 | Slice and Dice, Sprint, Sap, Dual Wield | quête Blade of Cunning |
| 12 | Kick, Parry | |
| 14 | Expose Armor, Garrote | |
| 16 | Feint, Pick Lock | Icy : quête de crochetage au 15 [1S] |
| 18 | Ambush, **Poised** (nouveau) | [!] WT : Embuscade au 20 |
| 20 | Rupture, quête Poisons | [!] WT : Distract au 20 |
| 22 | Vanish, Distract | |
| 24 | **Shank** (nouveau) ✓ spell=1329283 (rang 2 : 1329549, wiki) ; Detect Traps | |
| 26 | Cheap Shot | |
| 30 | Kidney Shot, Disarm Trap ; Rite of Cunning (Ravenholdt) | |
| 34 | Blind | |
| 40 | Safe Fall ; double spé [1S] | |
| 50 | Chaîne « A Simple Request » (Ravenholdt) : les **3 récompenses** sont données dans Forever | [1S] Icy |

- Talents avec ID : Mutilate ✓ 399956 (deuxième ID 1241584, wiki). Venom ✓ 1310703 (wiki ; Wowhead l'affiche comme le buff). Death Mark ✓ 1316709 (wiki).
- Wowhead classe ces sorts en « optionnels » pour économiser l'or : Backstab, Expose Armor, Garrote, Feint, Ambush, Rupture. Un commentaire très approuvé conteste ce choix pour Coup bas, Kidney Shot, Blind et Distract : **les acheter**.

## 5. Niveau 60 (PvE)
### Classement des spés
- **Assassinat (Mutilate)** : meilleure spé monocible actuelle (Wowhead 05/12). « Parmi les meilleurs DPS mêlée » avant les raids (Icy 12/12). Encore plus forte depuis les buffs du 07/12. **[V2]** Point faible : les cibles immunisées à la nature. Selon Icy, aucun boss de raid n'est immunisé aux poisons **[1S]**.
- **Combat** : pas de dépendance aux poisons ni aux saignements, seul vrai cleave (Blade Flurry). Les variantes « Combat Venom » et « deep Combat » se valent, la variante Backstab est un cran en dessous (Wowhead). **[1S]**
- **Finesse** : spé saignements et Death Mark, la plus complexe. Faible contre les immunités aux saignements. **[V2]**
- Les raids Forever ont ouvert le **09/12** (WT). Blizzard prévoit d'autres retouches.

### Builds
- **Assassinat Mutilate 31/19/1** (Icy, 09-12/12) : 2 dagues. Venom, Improved Poisons, Seal Fate, Malice, Lethality, puis Precision et Puncturing Wounds en Combat, Opportunity 1 en Finesse. **[1S]** pour la répartition exacte. Method propose aussi « Mutilate » et « Combat Venom » **[V2]** pour l'existence des deux builds.
- **Combat Sinister Strike 16/35/0** (Wowhead) : même arbre que le leveling final. Variantes Backstab (dague en main droite + masse en main gauche) et Venom (sans Adrenaline Rush). **[1S]**
- **Finesse** (Method 10/12) : « Deathmark » (Rupture à 3 points, Garrot 100 % du temps) ou « Hemo Seal Fate » (contre les résistances aux saignements). **[1S]**

### Priorité de stats [!]
- Wowhead (Combat, 02/12) : toucher 8 % (cap des techniques), expertise 6,5 %, compétence d'arme 308, toucher 17 % (cap poisons), puis agilité > critique = hâte > force > PA > endurance.
- Icy (Assassinat, 04/11, **antérieur aux buffs**) : expertise 6,5 % > toucher 8 % > agilité > dégâts de l'arme > critique.
- Points communs : 8 % de toucher et 6,5 % d'expertise d'abord. Le toucher au-delà de 8 % reste utile (poisons) jusqu'à 17 %, puis 27 % (attaques blanches en ambidextrie). **[V2]**
- 1 agi = 1 PA, 29 agi = 1 % de critique. La hâte **n'accélère pas l'énergie**, seulement les attaques blanches (donc plus de procs de poison). **[1S]** (Wowhead)

### Rotation simple
- **Toutes spés** : garder **Débiter (Slice and Dice) actif en permanence**, en le lançant avec le moins de points possible. Shank dès qu'il est prêt. Thistle Tea après Adrenaline Rush ou sous recharges. **[V2]**
- **Poisons** : Instant en main droite, Deadly en main gauche. Inverser si les charges de Deadly tombent. **[1S]** (Wowhead) Assassinat : au moins une arme sous Deadly (bonus de Mutilate). **[V2]**
- **Combat** : (potion) Blade Flurry → Attaque pernicieuse → Disparition + Garrot → Shank → Débiter → Adrenaline Rush + raciale → Attaque pernicieuse jusqu'à 5 → Cold Blood + Éviscération. Ensuite Débiter > Attaque pernicieuse > Éviscération avec le surplus. Éviscération bat toujours Rupture (auteur Wowhead). **[1S]**
- **Assassinat** : Mutilate pour générer (Attaque pernicieuse pour le dernier point si besoin), Débiter, Éviscération. Shank = mini-recharge Venom de 6 s. **[V2]** (Wowhead, WT)
- **Finesse** : Hémorragie et Garrot pour générer. Finishers Débiter, Rupture, Death Mark. Ghostly Strike et Disparition pour réutiliser Garrot. **[V2]** (Wowhead, Method)

### JcJ (peu documenté)
- Wowhead (24/11) : build hybride ≈16/14/21 avec Cold Blood + Preparation. **[1S]**
- WT : Finesse forte en contrôle (Quick Getaway : 2 cibles sous Sap + vitesse). **[1S]**
- Death Mark est dissipable comme une malédiction. **[1S]**

## 6. Pièges et conseils pratiques
- **Races Horde [!]** : WT dit Orc « de loin le meilleur » (Blood Fury +10 % PA, Hardiness). Wowhead (05/12) dit Mort-vivant ou Skyborne (Touch of the Grave, Wind Blessed +2 % de hâte). Icy (12/12) dit Mort-vivant pour l'Assassinat. **Troll = le meilleur pour monter** (régénération massive, Wowhead). Le joueur a déjà sa race : ne pas pousser un reroll. Les écarts sont faibles.
- **Métiers** : en montant, Dépeçage + Travail du cuir (équipement), ou deux métiers de récolte pour l'or (sorts, sacs, monture au 40). Au 60 : Ingénierie + Travail du cuir. **Secourisme indispensable** (bandages sous Blind ou Gouge). Cuisine utile. **[V2]** (Wowhead, Icy, WT)
- **Consommables en leveling** : Elixir of Minor Agility, Coyote Steak, **Thistle Tea**, Poison instantané et Coarse Sharpening Stone **en même temps** (ils se cumulent). **[1S]** (Wowhead)
- **Camps** (Camping) : Camp Chair (+2 % de critique), Sharpening Wheel (force), Lodestone (PA). Camp Tent pour le repos. **[1S]** (Wowhead)
> ⚠ Hotfix du 17/12 : le buff de la Camp Chair (+2 % crit) ne se cumulait pas correctement avec Leader of the Pack (Chef de la meute) et Moonkin Aura (Aura de sélénien) ; corrigé.
- **Touch of Zanzil** (pendant la quête des poisons) : se soigne par la fin de la chaîne, une dissipation de poison, un Anti-Venom (Secourisme) ou en le laissant expirer. Le laisser expirer tue le personnage : **ne jamais le faire en Hardcore**. **[V2]**
- Gallywix (élite 23) : y aller avec Evasion, tous les consommables et Disparition prête. Visez le niveau 22. **[V2]**
- Les guides de **bêta** (deep dive Blizzard du 07/10, kami-labs, wow.gg FR de septembre) décrivent Venom en finisher et Mutilate à 21 points : **faux aujourd'hui**.
- Le **toucher en leveling** n'est pas crucial : une attaque ratée rend la majorité de l'énergie (auteur Wowhead). **[1S]**

### Noms français (NON VÉRIFIÉS sur Wowhead FR, 403)
- Noms tirés de wow.gg/fr (bêta, septembre) et conquestcapped FR. Correspondances **[D]** : Mutilate = Mutilation. Eviscerate = Éviscération. Garrote = Garrot. Cheap Shot = Coup bas. Kidney Shot = Coup aux reins. Kick = Coup de pied. Gouge = Coup paralysant. Sap = Assommer. Blind = Aveuglement. Vanish = Disparition. Evasion = Esquive. Cold Blood = Sang-froid. Seal Fate = Sceau du destin. Sinister Strike = Frappe sournoise. Backstab = Attaque sournoise. Instant Poison = Poison instantané.
- Nouveaux talents (conquestcapped, **[D]**) : Death Mark = Marque de mort, Hack and Slash = Taillader et trancher, Flash of Steel = L'éclat de l'acier, Blade Flurry = Déluge de lames, Adrenaline Rush = Poussée d'adrénaline. **[!] Venom** : « Toxine » (conquestcapped) ou « Venin » (kami-labs). Shank : « Surin » probable, non confirmé.
- **Dans le doute, citer le nom anglais.**

## 7. URL consultées (date de mise à jour vue)
- https://www.wowhead.com/forever/guide/classes/rogue/combat/dps-leveling-tips (02/12/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/combat/overview-pve-dps (05/12/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/combat/talent-builds-pve-dps (24/11/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/combat/stat-priority-pve-dps (02/12/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/combat/rotation-cooldowns-pve-dps (17/11/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/assassination/overview-pve-dps (05/12/2026)
- https://www.wowhead.com/forever/guide/classes/rogue/subtlety/overview-pve-dps (05/12/2026)
- https://www.wowhead.com/forever/spell=1310703 (Venom), https://www.wowhead.com/forever/spell=1329283 (Shank), https://www.wowhead.com/forever/spell=1329/mutilate (pas de date)
- https://www.icy-veins.com/wow-forever/combat-rogue-leveling (30/11/2026)
- https://www.icy-veins.com/wow-forever/assassination-rogue-melee-dps-pve-guide (12/12/2026)
- https://www.icy-veins.com/wow-forever/assassination-rogue-melee-dps-pve-spec-builds-talents (09/12/2026, changelog 12/12)
- https://www.icy-veins.com/wow-forever/assassination-rogue-melee-dps-pve-stat-priority (04/11/2026)
- https://www.icy-veins.com/wow-forever/rogue-class-quests (18/11/2026)
- https://www.method.gg/wow-forever/wow-forever-rogue-leveling-guide-and-talents (14/11/2026)
- https://www.method.gg/wow-forever/class-guides/assassination-rogue/talents (10/12/2026)
- https://www.method.gg/wow-forever/class-guides/subtlety-rogue/talents (10/12/2026)
- https://www.warcrafttavern.com/forever/guides/rogue-leveling/ (non daté)
- https://www.warcrafttavern.com/forever/guides/rogue/ (non daté)
- https://www.warcrafttavern.com/forever/guides/poisons/ (non daté)
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 (04/12/2026)
- https://www.warcrafttavern.com/forever/news/class-fixes-tastyfish-schools-wow-forever-hotfixes-for-december-3/ (04/12/2026)
- https://www.warcrafttavern.com/forever/news/stamina-now-grants-more-health-per-point-wow-forever-hotfixes-for-december-1/ (01/12/2026)
- https://us.forums.blizzard.com/en/wow/t/2403040/20 (notes du 07/12, publiées le 08/12/2026)
- https://us.forums.blizzard.com/en/wow/t/2403040/23 (notes du 10/12 : rien sur le voleur)
- https://worldofwarcraft.blizzard.com/en-us/news/24310968/world-of-warcraft-forever-class-deep-dives-rogue-and-warlock (07/10/2026, **bêta**)
- https://news.blizzard.com/en-us/article/24315749/hotfixes (11/12/2026 : ne concerne pas Forever)
- https://warcraft.wiki.gg/wiki/Rogue_abilities_(Forever) (05/11/2026)
- https://warcraft.wiki.gg/wiki/Venom (03/11/2026), https://warcraft.wiki.gg/wiki/Mutilate (08/12/2026), https://warcraft.wiki.gg/wiki/Shank (17/11/2026), https://warcraft.wiki.gg/wiki/Death_Mark (non relevé, contient le hotfix du 07/12)
- https://allthings.how/every-rogue-talent-in-wow-forever-and-what-it-does/ (08/11/2026)
- https://conquestcapped.com/guides/fr/wow-forever/wow-forever-rogue-talents/ (17/11/2026)
- https://wow.gg/fr/guides/rogue-assassination-forever-overview (19/09/2026, bêta)
- Bloqués (403) : https://mobalytics.gg/wow-forever/classes/rogue-leveling-guide, https://mobalytics.gg/wow-forever/classes/combat-rogue-leveling-guide, Wowhead FR.
