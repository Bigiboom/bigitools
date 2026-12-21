# Chasseur (Hunter) — WoW: Forever 1.60.x

> Fiche lue par l'assistant. **Règle n°1 : ne pas répondre avec les infos de WoW Classic 1.12.** Forever a changé les talents, les familiers, les cooldowns et l'équilibrage. En cas de doute, dire « à vérifier » plutôt que réciter Classic.
> Profil type visé : chasseresse trolle (Horde) niv. 38, arbalète, objectif 60.

## 1. En-tête

- **Rédigé le** : 15 décembre 2026. **Patch** : 1.60.1 (Wowhead).
- **Correctifs intégrés** : hotfixes Blizzard des 9, 10, 11, 25 nov., 4, 7, 8 et 10 déc. 2026.
- **Légende** : **[V2]** = vérifié sur au moins 2 sources. **[1S]** = une seule source. **[D]** = déduit. **[C]** = contradiction entre sources (les deux versions sont données).
- **Sources principales** (date de mise à jour vue sur la page) :
  - Blizzard, fil des hotfixes Forever (entrées du 9 nov. au 11 déc. 2026).
  - Blizzard, « Class Deep Dives — Hunter and Druid » (30 sept. 2026, **bêta**).
  - Wowhead Forever (Docoda) : leveling BM (04/12), rotation BM (04/12), talents BM (06/12), stats BM (13/12), familiers (19/11).
  - Icy Veins (Impakt) : leveling BM (16/11), guides BM et MM (11/12, page conso), rotation et talents MM (04/11), quêtes de classe (18/11), familiers (19/11).
  - Method (Celz) : leveling (28/11), MM (29/11).
  - Mobalytics (Kargoz) : leveling BM 1-60 (indiqué 04/12, mais contenu écrit en bêta, cf. §6).
  - Warcraft Tavern : news réglages 4-7 déc. (04/12), hotfix 8 déc. (09/12), deep dive (30/09), guides classe/leveling/familiers (non datés).
- **Périmé possible** : tout guide daté d'avant le **4 déc. 2026** (nerf de l'Arcane Shot, de Lone Wolf et de Volley). Concerne surtout Icy Veins (rotation/talents MM du 04/11, leveling du 16/11) et Method (28-29/11).

## 2. Différences Forever vs Classic (les pièges)

### Tirs et cooldowns
- **Aimed Shot (Visée) baseline au niv. 20** pour tous, ce n'est plus un talent MM. [V2] (Blizzard, WT deep dive, Method, Mobalytics)
- **Multi-Shot partage son cooldown avec Aimed Shot.** On ne fait jamais les deux en mono-cible : Aimed en mono, Multi dès 2 cibles. [V2] (Blizzard, Icy Veins, Mobalytics)
- **Arcane Shot ne partage plus son CD avec Aimed Shot**, mais **partage son CD avec Summon Hawk** (talent BM). [V2]
- **Strider Kick** (talent Survie) partage le CD Aimed/Multi depuis le 4 déc. [V2] (Blizzard, WT)
- Multi-Shot : CD de 6 s selon Mobalytics [1S]. D'après la table de Wowhead, Multi-Shot n'a **qu'un rang, appris au 18** (pas de rangs supérieurs). [D]
- **Zone morte** : toujours là, 8 mètres. Rien de neuf. [V2] (Blizzard, WT, Mobalytics)
- Les attaques à distance ne subissent ni coup érafle (glancing) ni esquive ni parade : très bon contre les monstres de niveau supérieur. [V2] (Wowhead, Mobalytics)

### Pièges
- **Posables en combat.** CD de 30 s. [V2]
- [C] **Partage du CD** : Blizzard (bêta) et Mobalytics disent que les pièges de **Givre et de Feu ont des CD séparés** (on peut poser Freezing Trap puis Immolation Trap dans le même combat). Icy Veins (rotation MM, 04/11) dit qu'un piège met **tous** les pièges en CD 30 s. Tester en jeu.
- Entrapment (Survie) se déclenche toujours (la durée monte avec les points). [1S Blizzard bêta]
- Hotfix 10 déc. : Explosive Trap touchait mal et ne déclenchait pas Entrapment (corrigé). [1S Blizzard]

### Familiers (le plus gros changement)
- **Les familiers héritent des stats du chasseur** : 100 % de son crit et 10 % de sa PA. [V2] (WT, Mobalytics) Plus 30 % de son armure et 2 PV par point d'Endurance. [1S Mobalytics, testé en bêta] Ils héritent aussi de sa hâte. [1S, réponse de l'auteur Wowhead]
- Depuis le 8 déc. : le familier prend son toucher **sur le toucher à distance du chasseur**. [V2] (Blizzard, WT)
- **Les buffs de joueurs n'augmentent plus les stats du familier** (pas de parchemins, pas de buffs de groupe sur le familier). [V2] (Blizzard, Mobalytics)
- **Focus en régénération continue** (plus par paliers). [1S WT]
- Chaque famille a une **technique unique** (Ours : Balayage, Rapace : Mine!, Sanglier : Charge, Crocilisque : Démembrer = -50 % soins, Hyène : Déchirure du tendon, Raptor : Saignement « Savage Rend », Gorille : Thunderstomp, Loup : Hurlement furieux, Charognard : Cri démoralisant, Tortue : Shell Shield, etc.). [V2] (Blizzard, Wowhead, Icy Veins)
- **Nouvelle famille : Renard (Fox)**, technique « Trickster's Dance » (esquive + vitesse d'attaque 12 s). Pas de Griffe, donc moins bon. [V2]
- Hibou renommé **Rapace (Bird of Prey)**. [V2]
- **Griffe (Claw)** est le vrai consommateur de Focus. Familles qui l'ont : Chat, Raptor, Charognard, Rapace, Scorpide, Crabe, Ours. Un familier sans Griffe perd beaucoup de dégâts. [V2] (Wowhead, Icy Veins) Le **Sanglier n'a pas Griffe**. [V2]
- [C] **Modificateur de dégâts par famille** : Wowhead et games.gg disent Chat et Raptor = x1,10, les autres x1,0. Icy Veins (19/11) dit qu'il n'y a plus de modificateur par famille. Tous s'accordent : à DPS égal, la vitesse d'attaque est normalisée.
- Nouvelle commande **« Pet Move »** (envoyer le familier à un endroit). [1S Mobalytics]
- Apprentissage des techniques : **comme en Classic**. On apprivoise une bête qui connaît le rang voulu, on l'utilise jusqu'au message « vous avez appris », puis on l'enseigne via Beast Training. Les passifs (Natural Armor, Great Stamina, résistances) et Growl viennent du maître des familiers. [V2] (Wowhead, Icy Veins) Maximum 300 points d'entraînement au 60, fidélité 6. [1S Wowhead]
- Il faut **un emplacement d'écurie libre** pour apprivoiser un familier « professeur ». [V2] (Icy Veins, commentaire Wowhead)
- Humeur : content +25 % dégâts, malheureux -25 %. Mort et renvoi font baisser l'humeur. [V2]
- Hotfix 8 déc. : PV de base des familiers +25 %, PV par niveau +25 %, dégâts d'attaque auto -20 % (correction d'un bug), Mend Pet +25 % de soins. [V2] (Blizzard, WT)

### Talents et sorts nouveaux
- **Summon Hawk** (talent BM, 16 pts, niv. 25 au plus tôt) : dégâts instantanés + un faucon qui attaque 18 s, **2 faucons max**. Partage le CD de l'Arcane Shot. [V2]
- **Lone Wolf** (talent MM, 11 pts) : **+15 %** de dégâts sans familier (était 20 % avant le 4 déc.). [V2]
- **Sniper Shot** (talent MM 31 pts) : tir lent, portée de base 45 m, +10 m aux 3 tirs suivants. [C] Blizzard (bêta) : incantation 4 s, CD 15 s. Icy Veins écrit « CD de 4 s ». Faire confiance à Blizzard, vérifier l'infobulle.
- **Trueshot Aura** remontée dans l'arbre MM (21 pts), ne donne que de la PA à distance. [V2]
- **Careful Aim** (MM) : jusqu'à 100 % de l'Intelligence convertie en PA. L'Intelligence devient une stat de dégâts. [V2] (Blizzard, Wowhead, Icy Veins)
- **Improved Tracking** (Survie) remplace Monster/Humanoid Slaying : bonus de dégâts contre le type traqué. [V2]
- Survie redevient une spé **mêlée** (Strider Kick, Lacerating Strikes, Predator's Edge). [V2]
- Talents rendus baseline : Improved Eyes of the Beast, Improved Hunter's Mark. [1S Blizzard bêta]
- Scorpid Sting : -2 % de chances de toucher (au lieu de -Force/Agi). [V2] (Blizzard, WT deep dive)
- Disengage : réduction de menace **doublée**. [V2] (Blizzard, Mobalytics)
- Aspect of the Beast donne aussi de la PA de mêlée et a maintenant 4 rangs. [V2/D] (Blizzard + table Wowhead)
- Nouveau sort entraînable « Lacerate » (4 rangs au 60) listé par Wowhead. [1S, rôle exact non trouvé]

### Équilibrage récent (à jour au 15/12)
- 4 déc. : Arcane Shot **-30 %**, Summon Hawk **-25 %**, Hunter's Mark max 90 PA distance (était 143), Trueshot Aura max 90 (était 100), Lone Wolf 15 %, **Volley CD 30 s**. [V2] (Blizzard, WT)
- 8 déc. : Blizzard dit que la baisse du faucon était « trop forte » et la corrige partiellement. Chiffre non donné. [V2]
- 7 déc. : des talents chasseur « de début de développement » accessibles par erreur ont été retirés, points remboursés. Lesquels : **non trouvé**. Si un joueur dit « mon talent a disparu », c'est probablement ça.
- 10 nov. : Arcane Shot et Summon Hawk coûtent 11 % du mana de base. [1S Blizzard]

### Ce qui n'a PAS changé (vérifié)
- **Munitions toujours obligatoires** (flèches pour arcs ET arbalètes, balles pour fusils), carquois/giberne dans un emplacement de sac. [V2] (Wowhead, WT, Mobalytics) Bonus de hâte des carquois : seulement une page wiki communautaire qui recopie les valeurs Classic (10 à 15 %). **Non vérifié pour Forever.**
- Armure de mailles : à apprendre au **niveau 40 chez le maître de classe**. [1S, réponse de l'auteur Wowhead]
- Familier au niv. 10 via la quête de classe (3 bêtes à apprivoiser). [V2]

## 3. Leveling (niv. 38 → 60)

### Spé : Maîtrise des bêtes (BM), consensus total
- Wowhead, Icy Veins, Method, Mobalytics, WT : **BM est la meilleure spé de leveling**. Le familier tanke et fait une grosse part des dégâts, Summon Hawk ajoute des dégâts, Bestial Wrath au 40. [V2]
- MM : bons dégâts mais plus dur pour la menace, et Lone Wolf déconseillé en leveling (WT). Survie : la plus exigeante (Wowhead conseille de jouer BM jusqu'au 32 même si on vise Survie).
- **Double spé au niv. 40** : on peut garder BM pour leveler et monter une 2e spé. Respé uniquement chez le maître de classe d'une capitale. [V2] (Blizzard, Method)
- Système « Legacy » : peut débloquer jusqu'à 5 points de talent en avance. [1S WT]

### Build BM, ordre Wowhead (MAJ 04/12) — nom EN / FR (FR vérifié sur Wowhead FR)
| Niv. | Talent | Points |
|---|---|---|
| 10-14 | Deadly Aspects / Aspects mortels | 5/5 |
| 15-16 | Focused Fire / Feu focalisé | 2/2 |
| 17-19 | Endurance Training / Entraînement à l'Endurance | 3/5 |
| 20 | Bestial Swiftness / Rapidité bestiale | 1/1 |
| 21-24, 26 | Unleashed Fury / Fureur libérée | 5/5 |
| 25 | Summon Hawk / Invocation de faucon | 1/1 |
| 27-29, 33-34 | Ferocity / Ferocité | 5/5 |
| 30 | Intimidation / Intimidation | 1/1 |
| 31-32 | Bestial Discipline / Discipline bestiale | 2/2 |
| 35-39 | Frenzy / Frénésie | 5/5 |
| 40 | Bestial Wrath / Courroux bestial | 1/1 |
| 41-45 | Lethal Attacks / Attaques mortelles (MM) | 5/5 |
| 46-50 | Careful Aim / Visée minutieuse (MM) | 5/5 |
| 51-53 | Improved Stings / Morsures et piqûres améliorées (MM) | 3/3 |
| 54-55 | Rapid Killing / Tueur rapide (MM) | 2/2 |
| 56 | Trueshot Aura / Aura de précision (MM) | 1/1 |
| 57-60 | Improved Tracking (Survie, nom FR non trouvé) | 4/5 |

- **Au niv. 38**, la joueuse devrait avoir : Deadly Aspects 5, Focused Fire 2, Endurance Training 3, Bestial Swiftness 1, Unleashed Fury 5, Summon Hawk 1, Ferocity 5, Intimidation 1, Bestial Discipline 2, Frenzy 4 (29 points). Prochains : Frenzy 5/5 (39), **Bestial Wrath (40)**.
- Variante (Icy Veins, Method, Mobalytics) : mettre les 3 points du haut de l'arbre dans **Pathfinding / Science des chemins** (+vitesse en Aspect du guépard) et **Improved Revive Pet / Ressusciter le familier amélioré** au lieu d'Endurance Training. Wowhead dit que les trois sont valables.
- Après 31 BM : Icy et Method font aussi Lethal Attacks puis Careful Aim. [V2] Ensuite ça diverge (Efficiency, Trueshot Aura, Mortal Shots, Hawk Eye, Endurance Training).
- **Ne pas suivre le build Mobalytics tel quel** : des commentaires signalent qu'il est invalide (pas assez de points dans les 2 premières rangées) et il prend Lone Wolf en BM, ce qui est inutile avec un familier.

### Rotation de leveling BM (après le 4 déc.)
1. Envoyer le familier, lui laisser 1-2 coups pour la menace.
2. Hunter's Mark sur les cibles qui valent le coup.
3. Serpent Sting si la cible vit assez longtemps.
4. Summon Hawk : garder **2 faucons**. Arcane Shot seulement un tour sur trois (Wowhead) ou si le mana est plein (Icy). Avec le nerf de l'Arcane Shot (-30 %), le faucon passe avant.
5. Aimed Shot sur cible solide ; Multi-Shot dès 2 cibles (CD partagé).
6. Bestial Wrath + Rapid Fire sur élites ou situations dures. Intimidation = étourdissement 3 s + grosse menace pour le familier.
7. Perte de menace : Disengage, puis Intimidation, Feign Death en dernier recours.
- Mobalytics : Immolation Trap est très rentable en mana. Poser en même temps qu'un Raptor Strike.
- AoE : Multi-Shot, Explosive Trap, Volley (CD 30 s maintenant). Le familier tient mal la menace en AoE : tuer un par un.

### Familier pour leveler
- **Premier choix : Chat ou Raptor** (Griffe + Morsure + Dash, plus gros dégâts). [V2] (Wowhead, Icy Veins) **Charognard** : bonne alternative grâce au Cri démoralisant. [1S Wowhead]
- Alternatives citées : Ours (Balayage = petite AoE pour tenir la menace, Griffe + Morsure) [1S Icy Veins], Sanglier (Charge) [Mobalytics + commentaire Wowhead], Crocilisque pour le PvP sauvage (Démembrer) [1S Mobalytics].
- **Où apprivoiser vers 35-41 (Horde)**, d'après games.gg (MAJ 12/12) [1S] :
  - Raptors 35-41 : **Marécage d'Âprefange** (Dustwallow Marsh) : Bloodfen Raptor, Razormaw, Scytheclaw ; rare Dart (38).
  - Raptors 30-41 : **Vallée de Strangleronce** (Lashtail Raptor, Jungle Stalker). Raptors 30-37 : **Hautes-terres d'Arathi**.
  - Chats : Vallée de Strangleronce (Elder Stranglethorn Tiger, Kurzen War Panther/Tiger, listés comme apprivoisables par outof.games, niveaux non donnés). [D]
- **Dash** (rang 1, familier niv. 30) : à apprendre en apprivoisant un Kurzen War Tiger (Strangleronce), Spot (Âprefange) ou Sandstrider (Désolace). [1S games.gg ; Method confirme que Dash s'apprend « sur le terrain »]
- Mettre à jour Griffe et Morsure **environ tous les 10 niveaux** en apprivoisant une bête plus haute. [V2] (Wowhead, Icy Veins)
- Icy Veins conseille Désolace / Âprefange vers 38, donjons Monastère écarlate et « The Drowned City ». [1S]

## 4. Sorts clés par niveau (30-60)

Rangs d'après la table « Abilities to Train » de Wowhead (04/12). L'ID est celui du lien Wowhead (rang 1 sauf mention) : `wowhead.com/forever/spell=ID`.

| Niv. | À apprendre | ID |
|---|---|---|
| 30 | Feign Death | 5384 |
| 30 | Mongoose Bite r. | 1495 |
| 32 | Flare ; Hunter's Mark rangs suivants à 40/58 | 1543 / 1130 |
| 34 | Explosive Trap (r1), puis 44, 54 | 13813 |
| 36 | Aimed Shot, Arcane Shot, Mend Pet, Immolation Trap (rangs) | 19434 / 3044 / 136 / 13795 |
| 38 | Aspect of the Hawk, Wing Clip (rangs) | 13165 / 2974 |
| 40 | **Volley** (r1), Freezing Trap r2, Aspect of the Pack, Hunter's Mark, Raptor Strike, **mailles** | 1510 / 1499 / 13159 |
| 42 | Serpent Sting | 1978 |
| 44 | Aimed, Arcane, Explosive Trap, Mongoose Bite, Mend Pet | — |
| 46 | Scare Beast r3, Immolation Trap | 1513 |
| 48 | Disengage r3, Aspect of the Hawk | 781 |
| 50 | Volley r2, Serpent Sting, résistances du familier r4, Thunderstomp r4 (désormais entraînable) | — |
| 52 | Aimed, Arcane, Mend Pet | — |
| 54 | Explosive Trap r3, Counterattack r4 | — |
| 56 | Aspect of the Wild r2, Viper Sting r3, Immolation Trap r5 | 20043 / 3034 |
| 58 | Volley r3, Hunter's Mark r4, Mongoose Bite r4, Serpent Sting, Sniper Shot r3 (si talent) | 1310785 |
| 60 | Aimed r6, Arcane r8, Freezing Trap r3, Tranquilizing Shot, Summon Hawk r4, Trueshot Aura r5, Mend Pet r7 | 19801 / 1293241 / 1299346 |

- Avant 30, déjà acquis normalement : Rapid Fire (26, ID 3045), Frost Trap (28, ID 13809), Aspect of the Cheetah (20, ID 5118), Multi-Shot (18, ID 2643, rang unique), Scorpid Sting (22, ID 3043), Concussive Shot (8, ID 5116).
- Talents : Summon Hawk 1293241, Bestial Wrath 19574, Intimidation 19577, Lone Wolf 415370, Careful Aim 1223984, Lethal Attacks 19426, Mortal Shots 19485.
- Trueshot Aura : se prend en talent, puis ses rangs s'achètent au maître (32, 40, 50, 60). [1S Wowhead]
- Optionnels si l'or manque : traques, Aspect of the Monkey, Eagle Eye, Flare. [1S Wowhead]
- Quête de classe niv. 50 « The Hunter's Charm » (Azshara puis Temple englouti, boss Morphaz) : donne Devilsaur Eye, Devilsaur Tooth et Hunting Spear, sans choix. [1S Icy Veins]

## 5. Au niveau 60

### Spés PvE
- **BM et MM** sont toutes deux fortes. Aucune source fiable n'en désigne une meilleure en raid. Pas de tier list solide trouvée.
- **BM raid (Wowhead 06/12)** : 31/20/0. BM : Deadly Aspects 5, Focused Fire 2, Endurance Training 3, Bestial Swiftness 1, Unleashed Fury 5, Summon Hawk 1, Ferocity 5, Intimidation 1, Bestial Discipline 2, Frenzy 5, Bestial Wrath 1. MM : Lethal Attacks 5, Careful Aim 5, Improved Stings 3, Rapid Killing 2, Trueshot Aura 1, Mortal Shots 4.
- **MM Lone Wolf (Icy 04/11, avant nerf)** : 5/41/5, sans familier, meilleure AoE. Après le 4 déc., Lone Wolf ne vaut plus que +15 % : l'écart avec la version « avec familier » a baissé. [D]
- MM avec familier (Icy) : 16/31/4, avec Summon Hawk et Unleashed Fury.
- Bestial Wrath : +50 % de dégâts du familier, 18 s, immunité aux contrôles, CD 2 min. [V2] (Icy Veins, Mobalytics)

### Priorité de stats
- Wowhead (13/12) : **% toucher jusqu'à 8 %** > % crit > % hâte > Agilité > Intelligence > PA > Esprit > Endurance.
- [C] Seuil de toucher : **8 %** (Wowhead 13/12) contre **9 %** (Warcraft Tavern, non daté). Préférer 8 %, la source est plus récente.
- 1 Agi = 2 PA distance ; 53 Agi = 1 % crit au 60 ; 14 PA = 1 DPS. [V2] (Wowhead, WT)
- L'Intelligence compte grâce à Careful Aim (1 Int = 1 PA). [V2]
- Crit = valeur double : le familier hérite de 100 % du crit. [V2]
- Toutes les sources : **l'arme à distance est la stat n°1** (dégâts de l'arme = base d'Aimed Shot et des autres tirs).

### Rotation simple (mono-cible)
- **BM** (Wowhead 04/12) : Hunter's Mark > Serpent Sting > Summon Hawk (2 actifs) > Arcane Shot un tour sur trois > Aimed Shot. CD : Rapid Fire + Bestial Wrath ensemble, avec bijou et Berserking.
- **MM** (Icy 04/11, **avant nerf**) : Hunter's Mark > Sniper Shot > Aimed Shot > Serpent Sting > Arcane Shot > Immolation Trap. Multi-cibles : Multi-Shot, Explosive Trap, Volley (CD 30 s depuis le 4 déc.).
- Rapid Fire : CD de base 5 min (Icy Veins) ; Rapid Killing le réduit (-1 min selon Mobalytics). [1S chacun]

### PvP
- Wowhead : Summon Hawk n'a **pas de portée minimale**, donc il reste utilisable dans la zone morte contre un joueur de mêlée. Build PvP BM 31/16/4 avec Improved Concussive Shot.
- Icy : MM + Hawk Eye 3/3 = tir explosif à plus de 50 m. Familiers rapides = meilleure interruption des incantations (Broken Tooth et Ta'shkal, vitesse 1,0).
- Le chasseur n'a ni étourdissement ni interruption en propre (Blizzard). Intimidation (via le familier) étourdit quand même 3 s.
- Les dégâts ont été baissés le 4 déc. précisément pour réduire le burst en PvP.

## 6. Pièges et conseils pratiques

- **Arbalète** : utilise des **flèches** et un carquois, comme un arc [D, logique Classic, non contredite]. Prendre la meilleure flèche du vendeur à chaque passage en ville.
- **Grosses armes à viser** : Master Hunter's Bow (quête « Big Game Hunter », Strangleronce, faisable tôt mais prévue pour le 43) [V2 Icy + Mobalytics] ; Verdant Keeper's Aim (quête de Maraudon) [1S Mobalytics]. Ce sont des arcs : apprendre la compétence Arcs à Orgrimmar (WT). Fusils à Thunder Bluff, arbalètes à Undercity.
- **Troll** : Berserking (+10 % de vitesse d'attaque 15 s), Beast Slaying (+5 % contre les bêtes), Régénération, Rapid Regeneration. [V2] (WT, Wowhead) **Plus de spécialisation Arc** dans les listes Forever [V2 : WT, Wowhead, Mobalytics]. Mobalytics classe le Troll « S » pour leveler à la Horde.
- [C] **Orc** : bonus « Command » +5 % de dégâts du familier (Icy Veins 11/12, Wowhead 05/12, Icy le recommande pour BM) contre trait « Savage » (crit) chez Warcraft Tavern, non daté. Préférer la version Icy/Wowhead, plus récente. Ne pas pousser un changement de race : le Troll est très bon.
- **Skyborne** (nouvelle race, 2 factions) : +2 % de hâte, conseillée en MM Lone Wolf par Icy Veins. [1S]
- **Métiers** : Dépeçage + Travail du cuir, consensus de 4 sources. Le cuir donne des bleus liés quand ramassés (Dark Leather Boots, Trapper's Leather Belt). Ingénierie plus tard pour les lunettes de visée et les munitions.
- **Feu de camp** : les métiers donnent des buffs de camp (Dépeçage = +2 % crit selon WT). S'asseoir aux feux des autres joueurs. Camp Tent = un peu de repos. [V2]
- **Cozy Sleeping Bag** (quête vers 14, « This Must Be The Place ») : +1 % d'XP cumulable 3 fois, 2 h. [V2] (Icy Veins, Method)
- **Nourriture XP** : +5 % d'XP par mob avec la bonne nourriture. [1S Wowhead] Garder de la nourriture que le familier mange aussi (le pain de mage marche si le familier mange du pain).
- **Places dans les sacs** : munitions, carquois et nourriture du familier prennent beaucoup de place. Plusieurs sources le signalent.
- **Familier mort = gros temps perdu** (Revive Pet long, humeur à remonter). Soigner tôt avec Mend Pet (boosté de 25 % le 8 déc.).
- **Feign Death** : retire le chasseur du combat, **pas le familier**.
- **Aspect du guépard** : étourdi (hébété) si on prend un coup.
- **Laisse (leash)** : un tir toutes les 7-8 s garde un monstre accroché très loin. [1S Mobalytics, testé en bêta]
- **Beast Lore** ne montre plus les techniques du familier visé dans Forever. [1S, développeur Wowhead]
- **Mobalytics (Kargoz)** : date affichée 04/12 mais contenu bêta (changelog : 9 oct. ; Lone Wolf encore à 20 %). Bon pour les mécaniques, pas pour les chiffres.

## 7. Points non vérifiés ou contradictoires (résumé)

- CD partagé ou séparé entre pièges de Givre et de Feu (Blizzard/Mobalytics contre Icy Veins).
- Modificateur x1,1 Chat/Raptor (Wowhead, games.gg) contre « aucun modificateur » (Icy Veins).
- Seuil de toucher 8 % (Wowhead) contre 9 % (WT).
- CD de Sniper Shot : 15 s (Blizzard bêta) contre 4 s (Icy Veins).
- Racial Orc : Command (pet +5 %) contre Savage (crit).
- Hâte des carquois dans Forever : non vérifiée.
- Talents retirés le 7 déc. : lesquels, non trouvé.
- Ampleur de la correction du faucon le 8 déc. : chiffre non donné.
- Lieux d'apprivoisement : une seule source (games.gg) ; les données du Hunter Pet Tool de Wowhead n'ont pas pu être lues.
- Noms FR manquants : Improved Tracking, Lone Wolf, Sniper Shot et la plupart des sorts de base (Wowhead FR a bloqué les requêtes). Ne pas inventer de nom FR.

## 8. URL consultées (date vue sur la page)

- https://us.forums.blizzard.com/en/wow/t/2403040 — hotfixes Forever, entrées 9 nov. → 11 déc. 2026
- https://news.blizzard.com/en-us/article/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid — 30/09/2026 (date via WT), bêta
- https://www.warcrafttavern.com/forever/news/powershifting-is-back-sort-of-hunter-druid-deep-dive-for-wow-forever/ — 30/09/2026
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 — 04/12/2026
- https://www.warcrafttavern.com/forever/news/craftsmans-writs-pet-adjustments-wow-forever-hotfixes-for-december-8/ — 09/12/2026
- https://warcrafttavern.com/forever/guides/hunter/ — non daté
- https://www.warcrafttavern.com/forever/guides/hunter-leveling/ — non daté
- https://www.warcrafttavern.com/forever/guides/hunter-pets/ — non daté (mentionne la bêta)
- https://www.wowhead.com/forever/guide/classes/hunter/beast-mastery/dps-leveling-tips — 04/12/2026
- https://www.wowhead.com/forever/guide/classes/hunter/best-pets-and-pet-management-guide — 19/11/2026
- https://www.wowhead.com/forever/guide/classes/hunter/beast-mastery/rotation-cooldowns-pve-dps — 04/12/2026
- https://www.wowhead.com/forever/guide/classes/hunter/beast-mastery/talent-builds-pve-dps — 06/12/2026
- https://www.wowhead.com/forever/guide/classes/hunter/beast-mastery/stat-priority-pve-dps — 13/12/2026
- https://www.wowhead.com/forever/guide/classes/rogue/combat/overview-pve-dps — 05/12/2026 (liste des raciaux Troll/Orc)
- https://www.wowhead.com/forever/fr/spell=… — noms FR des talents BM/MM (15/12/2026)
- https://www.icy-veins.com/wow-forever/beast-mastery-hunter-leveling — 16/11/2026
- https://www.icy-veins.com/wow-forever/hunter-class-overview — 04/11/2026
- https://www.icy-veins.com/wow-forever/beast-mastery-hunter-ranged-dps-pve-guide — 11/12/2026
- https://www.icy-veins.com/wow-forever/marksmanship-hunter-ranged-dps-pve-guide — 11/12/2026
- https://www.icy-veins.com/wow-forever/marksmanship-hunter-ranged-dps-pve-rotation-cooldowns-abilities — 04/11/2026
- https://www.icy-veins.com/wow-forever/marksmanship-hunter-ranged-dps-pve-spec-builds-talents — 04/11/2026
- https://www.icy-veins.com/wow-forever/hunter-class-quests — 18/11/2026
- https://www.icy-veins.com/wow-forever/hunter-pets-guide — 19/11/2026
- https://www.method.gg/wow-forever/wow-forever-hunter-leveling-guide-and-talents — 28/11/2026
- https://www.method.gg/wow-forever/class-guides/marksmanship-hunter — 29/11/2026
- https://mobalytics.gg/wow-forever/classes/1-60-beast-mastery-hunter-leveling-guide — affiché 04/12/2026, changelog 09/10/2026
- https://games.gg/world-of-warcraft/guides/wow-forever-raptor-pet-guide/ — 12/12/2026
- https://outof.games/realms/forever/creatures/family/2-cat/ — non daté (liste sans niveaux)
- https://github-wiki-see.page/m/classic-hunter/forever-hunter/wiki/Ammo-and-Quivers — 16/09/2026 (valeurs Classic, non fiables pour Forever)
