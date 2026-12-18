# Mage : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Ne réponds jamais de mémoire Classic/Vanilla sur les talents, les valeurs ou les builds du mage. Si un point manque ici, dis « non vérifié pour Forever ».

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie de Forever le 4/11/2026, niveau max 60, 51 points de talent au 60).
- Légende de fiabilité : **[V2]** = vérifié par 2 sources ou plus · **[1S]** = une seule source · **[D]** = déduit (pas écrit tel quel dans une source).
- Patchs et hotfixes pris en compte :
  - Notes de dev d'avant le lancement (citées par Warcraft Tavern, 4/11/2026).
  - Hotfix du 1/12/2026 (forum Blizzard) : **concerne le mage**.
  - Hotfix du 3/12 et retouches de classes des 4 et 7/12 : **aucun changement pour le mage** (vérifié dans l'article Warcraft Tavern du 4/12, dans wow.gg et dans le post Blizzard du 7/12).
  - Hotfix du 11/12 (posté le 12/12, forum Blizzard) : **concerne le mage** (boucliers).
  - Retouches des soigneurs et guerriers annoncées le 12/12 : rien pour le mage.
  - Rien trouvé pour le 14 ou le 15/12.
- **Sources inaccessibles** (erreur 403) : Icy Veins, Mobalytics, les fiches de sorts Wowhead. Le corps des guides Wowhead ne s'affiche pas (seuls l'auteur et la date sont lisibles). Leur contenu n'a donc **pas** été vérifié.
- Guides lus et leur date de mise à jour :
  - Method (Celz) : 29/11 (leveling), 2/12 (spés 60).
  - Timesaver.gg : 15/12, contrôlé après les hotfixes du 12/12.
  - Gamingcy : 10/12.
  - Kami-labs : 12/11 (build de leveling, ordre repris de Mobalytics).
  - Leprestore : 5/11.
  - Warcraft Tavern (guides) : pas de date affichée. Certains passages datent clairement de la bêta (ex. « Arcane Focus » cité alors que ce talent est supprimé).
  - Metabot : comparatif Forever/Classic extrait des données du client 1.60.1.
  - warcraft.wiki.gg : page modifiée le 12/12.
- **Guides périmés** : tout texte d'avant le 4/11 (bêta) peut être faux. C'est le cas de Gfinity (28/10) et des articles Kami-labs de septembre. Tout guide d'avant le 1/12 ignore les correctifs de Fingers of Frost et de Blizzard. Tout guide d'avant le 12/12 ignore le buff des boucliers.

## 1. Pièges Forever vs Classic (section la plus importante)

### Sorts ajoutés
- **Frostfire Bolt** (Éclair de givrefeu) **[V2]** : sort de maître, appris au **niveau 40**. Rangs 2 et 3 aux niveaux 50 et 60 (Metabot).
  - Compte comme Feu ET Givre : il profite des talents des deux écoles.
  - Utilise le meilleur bonus de dégâts (Feu ou Givre) de la cible et frappe sa résistance la plus faible des deux.
  - Incantation de 3 s, dégâts sur la durée, ralentissement de 40 %.
  - Rang 3 : 270-314 dégâts, plus 57 sur 9 s. C'est faible en valeur de base [1S Metabot].
  - Il est central dans le build Feu « Frostfire + Shatter » (Method).
- **Ice Lance** (Javelot de glace) **[V2]** : talent Givre de rang 3 (« 11 points »), donc disponible vers le **niveau 20**. Les rangs suivants s'apprennent chez le maître : 28, 34, 42, 48 et 56.
  - Instantané, +300 % de dégâts sur une cible gelée.
  - **Temps de recharge de 8 s, partagé avec Fire Blast** (notes de dev d'avant le lancement, Method, Leprestore). Ce n'est PAS le Javelot de glace spammable de Wrath.
  - Sur une cible non gelée, il ne fait que le quart de ses dégâts [1S Gamingcy].
- **Fingers of Frost** (Doigts de givre) **[V2]** : talent Givre de rang 5, 2 points. Les effets de Froid ont une chance de faire traiter la cible comme gelée par **les 2 prochains sorts**. La chance est de 15 % au rang 2 [1S Metabot].
- **Arcane Blast** (Déflagration des arcanes) **[V2]** : talent Arcanes de rang 3, ce n'est plus un sort de maître. Il s'empile jusqu'à 4 fois.
  - Chaque cumul ajoute **12 % de l'Intelligence en puissance des sorts** et **+100 % au coût en mana**. Durée 18 s (notes de dev d'avant le lancement et Metabot).
  - Les guides de bêta donnaient 15 %, 175 % et 8 s : c'est périmé.
- **Arcane Wrath** (pas de traduction française trouvée) **[V2]** : nouveau talent Arcanes de rang 4. Nuke dont les dégâts montent avec le **mana maximum** (+5 % du mana max en puissance des sorts). Incantation de 3,5 s, recharge de 6 s [1S Metabot].
> ⚠ Hotfix du 17/12 : Arcane Wrath profite maintenant du racial gnome Eureka! et du talent Arcane Subtlety (Subtilité des arcanes). Counterspell profite aussi d'Arcane Subtlety.
- **Missile Barrage** (Barrage de projectiles) **[V2]** : talent Arcanes de **rang 2** (et non 16 points comme l'écrivent les guides de bêta).
  - Les sorts Arcane Blast (40 %), Fireball, Frostbolt, Frostfire Bolt et Arcane Wrath (20 %) peuvent le déclencher.
  - Effet : le prochain Arcane Missiles est gratuit et deux fois plus rapide.
- **Heating Up** (pas de traduction française fiable ; Kami-labs écrit « Bonne série », un nom de bêta) **[V2]** : talent Feu de rang 4, demande Pyroblast.
  - Chaque coup critique direct de Fireball, Frostfire Bolt, Fire Blast ou Scorch réduit de 25 % l'incantation du prochain Pyroblast, jusqu'à 3 cumuls.
  - Pyroblast devient un sort de rotation, plus seulement d'ouverture.
- **Teleport: Dalaran** **[V2]** : appris au niveau 50. warcraft.wiki le classe Alliance et son maître est inconnu (« ??? ») : **non vérifié pour la Horde**.
- **Comprehend Scroll** (niveau 6, mini-métier « Comprehension ») **[V2]** : le mage déchiffre des parchemins lâchés par les monstres. En cas d'échec, il est transformé en mouton (Warcraft Tavern).
- **Study** (niveau 20, « Research ») **[1S]** : Warcraft Tavern parle d'un « Bundle of Scrolls » à fabriquer une fois par heure dans une bibliothèque.

### Supprimé
- **Detect Magic** **[V2]**.
- **Arcane Focus** **[V2]** : fusionné dans **Precision** (arbre Givre, 3 points, 2/4/6 % de toucher pour **toutes** les écoles).
- **Piercing Ice** **[V2]** : remplacé par Frost Channeling.
- Frost Blast et ses macros ont aussi été retirés (notes de dev d'avant le lancement).

### Nerfs qui piègent
- **Blizzard et le kiting** **[V2]** :
  - Le ralentissement maximal d'Improved Blizzard passe de **65 % à 40 %** (Warcraft Tavern, Gfinity, Kami-labs). Sans le talent, Blizzard ne ralentit pas.
  - Permafrost n'ajoute plus que 10 % [1S Kami-labs, bêta].
  - **Cone of Cold** dure 6 s au lieu de 8 et ralentit de 40 % au lieu de 50 % (Metabot, Kami-labs ; durée réduite confirmée par Warcraft Tavern et Gfinity).
  - But annoncé par Blizzard : freiner le farm et le boost en kiting de masse.
- **Pénalité de rang bas** (downranking) **[V2]** : un Blizzard d'un rang appris **plus de 12 niveaux** sous le niveau du mage a moins de chances de déclencher Arcane Concentration, Frostbite et Fingers of Frost. Pour les autres sorts, la pénalité a été retirée avant le lancement.
- **Hotfix du 1/12** **[V2]** :
  - Fingers of Frost ne se jette plus une fois par cible touchée, mais **une fois par vague de Blizzard**.
  - Blizzard ne déclenche plus Clearcasting aux rangs bas, et ne le jette plus deux fois au rang max.
  - Frostfire Bolt ne profite plus deux fois des cumuls d'Arcane Blast.
  - Un Pyroblast lancé juste après un autre ne garde plus le bonus de Heating Up.
  - En JcJ, **Frigid Power** devient magique et peut être dissipé. C'est très probablement le buff de dégâts Givre d'Ice Barrier [D, à confirmer].
- **Dégâts de base** [1S Metabot] : au rang max, Fireball perd 29 %, Pyroblast 27 %, Scorch 30 % et Frostbolt 11 %.
  - Ne pas conclure « Feu nul » : selon Kami-labs, Pyroblast prend 100 % de la puissance des sorts, et Blizzard a « monté les dégâts des classes ». Les coefficients de Forever ne sont pas vérifiés.

### Talents et sorts modifiés (utile au conseil)
- **Ice Barrier** **[V2]** : en plus du bouclier, **+15 % de dégâts Givre pendant 1 min**, et +5 % de plus tant que le bouclier tient. C'est un buff de DPS à entretenir.
  - Hotfix du 11/12 : bouclier +20 % aux rangs 1 et 2, +10 % au rang 3, rang 4 inchangé.
  - Le même jour : Mana Shield +20 % aux rangs 1 à 4 (+8 % au rang 5) ; Fire Ward et Frost Ward +30 % aux rangs 1 à 3 (+15 % au rang 4).
  - But : faciliter le leveling sans renforcer le niveau 60.
- **Winter's Chill** (Froid hivernal) **[V2]** : retravaillé. Frostbolt et un Ice Lance renforcé par Fingers of Frost posent des cumuls (max 5). Chaque cumul donne **+20 % de dégâts au prochain Cone of Cold** (+7 % de la puissance des sorts). Il ne donne plus de critique Givre.
> ⚠ Hotfix du 14 décembre 2026 : la chance de poser Winter's Chill avec Frostbolt dépend du temps d'incantation par rapport au maximum du sort : Frostbolt de 1 s = 40 % avec Improved Frostbolt ; Frostbolt de 1,5 s = 50 % sans. Le temps moyen pour 5 cumuls doit égaler 5 Frostbolts de rang max, quel que soit le rang lancé.
- **Shatter** (Fracasser) **[V2]** : 3 rangs au lieu de 5, jusqu'à +50 % de critique sur une cible gelée. Une cible seulement ralentie ne compte pas comme gelée.
- **Arcane Meditation** **[V2]** : 50 % de régénération de mana en incantation (15 % dans Classic).
- **Mage Armor** **[V2]** : 50 % (30 % dans Classic).
- **Arcane Mind** **[V2]** : donne de l'Intelligence au lieu du mana max, et +100 % de dégâts critiques aux Arcanes (Warcraft Tavern).
- **Arcane Resilience** **[1S]** : 3 rangs, armure jusqu'à 75 % de l'Intelligence (notes de dev d'avant le lancement).
- **Ignite** **[V2]** : le débuff est **personnel à chaque mage**, il n'est plus partagé. Improved Scorch l'est aussi.
- **Incineration** **[V2]** : 5 points, +10 % de critique (Fire Blast, Scorch, Ice Lance).
- **Critical Mass** **[1S]** : 3 points, 6 %.
- **Combustion** **[V2]** : prend fin après 4 critiques (3 dans Classic).
- **Fire Power** **[V2]** : +3 % de dégâts Feu par effet de Feu présent sur la cible, jusqu'à 12 % (Method).
- **Improved Fire Blast** **[V2]** : 2 points, recharge -2 s, +15 m de portée.
- **Improved Fireball** s'appelle maintenant **Accelerant**. Il réduit aussi l'incantation d'Arcane Wrath (jusqu'à 0,5 s).
- **Ice Block** **[V2]** : passe au rang 4 (16 points, dispo vers 25-26).
- **Cold Snap** **[V2]** : passe au rang 5 (20 points, vers 30).
- **Arcane Intellect** **[V2]** : dure 1 h.
- **Coût total de la formation** du 1 au 60 : environ 206 à 207 po [1S, notes de dev].
- **Double spécialisation** : disponible au niveau 40 (Warcraft Tavern) pour 50 po [1S Gamingcy].
- **Hotfix général du 1/12 (toutes classes)** **[V2]** :
  - 1 point d'Endurance au-delà de 20 donne 15 PV au lieu de 10.
  - Nourriture, bandages et potions de soin : +25 %. Boissons : +25 % de mana.
  - **Monstres extérieurs : +20 % de dégâts.** Donjons 50+ : +10 % de dégâts ennemis.
- **Races nouvelles pour le mage** : Orc, et High Order Skyborne (Alliance) **[V2]**.

## 2. Leveling (pour le mage 55 et le mage 1)

### Spé : **Givre**, consensus des 6 guides lus **[V2]**
- Pourquoi : survie, contrôle (gel et ralentissement), dégâts en rafale grâce à Ice Lance et Fingers of Frost.
- Arcanes : plus de dégâts en solo selon Method, mais très dépendant de la chance et du mana (Warcraft Tavern).
- Feu : le moins gourmand en mana, mais il ne devient fort qu'à haut niveau avec beaucoup de critique.
- Avec la double spé (dès 40), garder le build de leveling en seconde spé.

### Build Givre par paliers (synthèse Method, Kami-labs/Mobalytics, Timesaver, Gamingcy)
Noms en anglais, suivis du français quand Kami-labs (site francophone) l'a donné.

| Niveaux | Points | Remarque |
|---|---|---|
| 10-14 | Improved Frostbolt / Éclair de givre amélioré 5/5 | -0,5 s d'incantation. Premier choix de tous les guides |
| 15-19 | Precision / Précision 3/3 + Frostbite / Morsure de givre 2/3 | Gamingcy saute Precision : minoritaire |
| 20 | Ice Lance / Javelot de glace 1/1 | Indispensable |
| 21-29 | Ice Shards / Éclats de glace 5/5, Shatter / Fracasser 3/3, Ice Block / Bloc de glace 1/1 | L'ordre varie selon le guide |
| 30-39 | Fingers of Frost / Doigts de givre 2/2, Cold Snap / Morsure du froid 1/1, Winter's Chill / Froid hivernal, Improved Cone of Cold / Cône de froid amélioré | Variante survie (Timesaver, Leprestore) : Permafrost / Gel prolongé et Arctic Reach plutôt que Winter's Chill |
| 40 | Ice Barrier / Barrière de glace 1/1 | Bouclier et +15 % de Givre |
| 41-49 | Frost Channeling / Canalisation du givre 3/3, compléter Frostbite et Improved Cone of Cold, Improved Blizzard / Blizzard amélioré (seulement pour l'AoE) | |
| 50-60 | Arcanes : Improved Channeling / Canalisation améliorée 5/5, Arcane Concentration / Concentration des arcanes 5/5, Missile Barrage / Barrage de projectiles 2/2, Arcane Subtlety / Subtilité des arcanes 2/2, puis Arcane Blast et Arcane Meditation (Method) | Method commence les Arcanes dès 43 |

- **Build final de leveling 18/0/33** (Timesaver, contrôlé le 12/12) :
  - Arcanes : Improved Channeling 5, Arcane Subtlety 2, Arcane Concentration 5, Missile Barrage 2, Arcane Blast 1, Arcane Meditation 3.
  - Givre : Improved Frostbolt 5, Precision 3, Ice Shards 5, Frostbite 3, Permafrost 3, Frost Channeling 3, Ice Lance 1, Arctic Reach 2, Ice Block 1, Shatter 3, Cold Snap 1, Fingers of Frost 2, Ice Barrier 1.
  - Les autres guides divergent : 12/0/39 pour Kami-labs/Mobalytics, 10/0/41 pour Leprestore. Pas de build unique « officiel ».
- **Mage 55** : il a 46 points. Si le Givre est déjà complet (Ice Barrier, Fingers of Frost, Shatter), mettre les points restants dans les Arcanes, en priorité Arcane Concentration puis Missile Barrage.
- Option à 12-13 niveaux (Method) : Wand Specialization avec une bonne baguette, pour un perso riche ou un reroll. On respécialise ensuite.

### Techniques
- **Cible unique**, de 20 à 60 :
  1. Frostbolt en pré-incantation, puis un deuxième.
  2. Frost Nova quand le monstre arrive au contact.
  3. Reculer, puis Ice Lance sur la cible gelée.
  4. Finir à Fire Blast ou à la baguette.
- Ice Lance n'a d'intérêt que sur une cible gelée : Frost Nova, un déclenchement de Frostbite ou une charge de Fingers of Frost.
- **Proc à exploiter** (Method, Timesaver) : un Ice Lance sur une cible gelée donne 2 charges de Fingers of Frost. On enchaîne alors Frostbolt, Frostbolt et Ice Lance.
- **Kite** : Frostbolt de rang 1 comme ralentissement bon marché, Frost Nova puis Blink. Pour engager, Fire Blast ou Counterspell.
- **AoE** : viable vers **26** (Cone of Cold) [V2 Gamingcy, Timesaver]. Avant ça, Flamestrike (16), Arcane Explosion (14) et Blizzard (20) servent en groupe.
  - Packs de 4 à 6 monstres de mêlée de votre niveau ou moins. **Pas de lanceurs de sorts, pas de monstres de niveau supérieur.**
  - Avec les nerfs de ralentissement et les +20 % de dégâts des monstres extérieurs, le kite de masse façon Classic est plus risqué [D].
  - Séquence : Ice Barrier, rassembler le pack, Frost Nova, Blink, Blizzard, Cone of Cold, finir à Arcane Explosion ou Ice Lance. Cold Snap permet une seconde Nova ou un second Cone.
- **Ennemis immunisés au Givre** : passer à Fireball, Fire Blast et Arcane Missiles, ou à Frostfire Bolt (il frappe la résistance la plus faible).
- **Limite de donjons** : 5 instances par heure [1S Gamingcy].
- **Repos** : feu de camp (Cooking 1) et tente (Leatherworking 20). La tente donne 5 % d'un niveau en XP reposée, une fois par heure (Kami-labs).

## 3. Sorts clés par niveau (focus 40-60)

**IDs Wowhead** : la fiche Wowhead des sorts renvoie une erreur 403, donc **aucun ID Forever n'est vérifié**.
- Les IDs indiqués « (Classic) » sont ceux du rang max dans Classic Era. Wowhead Forever semble réutiliser la base Classic : la page `/forever/` du Pyroblast rang 8 (18809) existe. C'est **[D]**, à confirmer.
- Format du lien : `https://www.wowhead.com/forever/spell=ID`. Pour les sorts propres à Forever, l'ID n'a **pas été trouvé**.

| Niv. | Sort (FR) | Note |
|---|---|---|
| 1-10 | Frost Armor, Arcane Intellect, Fireball, Frostbolt (4), Fire Blast (6), Comprehend Scroll (6), Polymorph (8), Arcane Missiles (8), Frost Nova (10) | |
| 20 | Blizzard, Blink, Evocation, Mana Shield, Fire Ward, téléportations ; talent Ice Lance | Palier clé |
| 22-30 | Scorch, Frost Ward (22), Counterspell (24), **Cone of Cold (26)**, Ice Lance rang 2 (28), Ice Armor (30) | |
| 34 | Mage Armor / Armure du mage | 50 % de régénération (voir §1) |
| 40 | **Frostfire Bolt / Éclair de givrefeu**, portails, talent Ice Barrier, double spé | |
| 42-48 | Ice Lance rangs 4 et 5, Mage Armor rang 2 (46), Conjure Mana Citrine (48) | |
| 50 | Frostfire Bolt rang 2, Teleport: Dalaran (faction ?), Arcane Blast rang 4 | |
| 54 | Arcane Explosion rang 6 (10202, Classic), Fire Blast rang 7 (10199, Classic), Frost Nova rang 4 (10230, Classic) | |
| 56 | Ice Lance rang 6, Arcane Intellect rang 5, Arcane Brilliance (livre « Tome of Arcane Brilliance », comme dans Classic) | |
| 58 | Conjure Mana Ruby (10054, Classic), Ice Barrier rang 4 (13033, Classic), Mage Armor rang 3 (22783, Classic), Cone of Cold rang 5 (10161, Classic), Scorch rang 7 (10207, Classic) | |
| 60 | Frostbolt rang 11 (25304, Classic), Fireball rang 12 (25306, Classic), Pyroblast rang 8 (18809), Frostfire Bolt rang 3, Arcane Blast rang 5, Blast Wave rang 5 (13021, Classic) ; Polymorph Pig et Turtle (objets) | |

- Sources : niveaux des sorts de maître [V2] warcraft.wiki et Warcraft Tavern ; rangs des nouveaux sorts [1S] Metabot.
- Autres IDs Classic utiles **[D]** : Blizzard rang 6 (10187), Flamestrike rang 6 (10216), Arcane Missiles rang 8 (25345), Evocation (12051), Ice Block (11958), Cold Snap (12472), Arcane Power (12042), Presence of Mind (12043), Combustion (11129), Counterspell (2139), Blink (1953), Polymorph rang 4 (12826).

## 4. Niveau 60 (PvE)

### Quelle spé ?
- **Feu et Arcanes** sont devant pour le DPS en raid. Timesaver met Feu A, Arcanes A, Givre C, et précise que c'est une estimation tirée des talents, pas de journaux de combat du 60.
- Method : le Givre fait en général moins de dégâts bruts que les deux autres spés, mais reste le plus solide défensivement.
- Warcraft Tavern : Forever a rendu le Givre compétitif en PvE.
- Les raids ont ouvert le 9/12 : **aucun classement réel n'a encore été trouvé**. Mobalytics (Feu en S, 1/11) et Icy Veins n'étaient pas lisibles.

### Priorité des stats (diverge selon la source)
| Source | Ordre |
|---|---|
| Method Givre (2/12) | Toucher > Puissance des sorts > Critique > Hâte > Intelligence > Pénétration > Esprit |
| Method Feu (2/12) | Toucher > Puissance des sorts > Critique > Hâte > Pénétration > Intelligence > Esprit |
| Method Arcanes (2/12) | Toucher > Puissance des sorts > Critique > Pénétration > Hâte > Intelligence > Esprit |
| Timesaver Givre (15/12) | Toucher > Critique > Puissance des sorts > Intelligence > Esprit > Endurance. Marqué « non confirmé » |
| Warcraft Tavern (sans date) | Puissance des sorts > Hâte > Critique > Intelligence > Esprit > Endurance. Marqué « à déterminer » |

- Consensus : **le toucher d'abord** (Method, Timesaver). Precision 3/3 donne 6 %.
- **Plafond de toucher contre un boss de raid : non confirmé pour Forever.** Timesaver avance 17 % à titre provisoire. Ne pas affirmer le chiffre de Classic.

### Builds (noms des builds Method ; listes partielles côté Method)
- **Arcanes, « Arcane / Pyroblast »** (Method) :
  - Arcanes : Arcane Concentration 5, Missile Barrage 2, Arcane Meditation 3, Arcane Mind 5, Arcane Impact 3, Arcane Instability 3, Arcane Blast, Arcane Wrath, Presence of Mind, Arcane Power.
  - Feu : Ignite 5, Improved Fire Blast 2, Accelerant 2, Incineration 5, Heating Up et Pyroblast.
  - Givre : Precision 3.
  - Variante « Pure Arcane » : Accelerant 5, sans branche Pyroblast.
  - Timesaver donne 35/5/11, Mobalytics 37/3/11 (vu seulement dans un extrait de recherche).
- **Feu** : deux builds chez Method.
  - « Fireball / Arcane » : Critical Mass, Combustion, Master of Elements 3, Improved Scorch 3, Fire Power 3, plus Arcane Blast.
  - « Frostfire + Shatter » : Ice Shards 5, Frostbite 2, Shatter 3, Ice Lance, Fingers of Frost 2, Improved Scorch 3.
  - Timesaver donne 18/31/2.
- **Givre raid 18/0/33** (Timesaver) :
  - Arcanes : Wand Spec 2, Arcane Resilience 3, Arcane Subtlety 2, Magic Absorption 2, Arcane Concentration 5, Arcane Geometry 1, Arcane Meditation 3.
  - Givre : Improved Frostbolt 5, Precision 3, Ice Shards 5, Frost Channeling 2, Ice Lance, Arctic Reach 2, Shatter 3, Improved Cone of Cold 3, Cold Snap, Fingers of Frost 2, Winter's Chill 5, Ice Barrier.
  - Method appelle l'équivalent « CoC + Meditation ».

### Rotations simples (Method, 2/12)
- **Givre** :
  1. Garder Ice Barrier actif si le combat dure plus de 25 s.
  2. Mana Ruby sous 80 % de mana, Evocation sous 20 %.
  3. Ice Lance avec 2 charges de Fingers of Frost (ou 1 si un Frostbolt est déjà en vol).
  4. Variante CoC : Cone of Cold à 5 cumuls de Winter's Chill.
  > ⚠ Hotfix du 14 décembre 2026 : Winter's Chill avec Frostbolt dépend désormais du temps d'incantation (40 % pour 1 s avec Improved Frostbolt) ; 5 cumuls en moyenne = 5 Frostbolts de rang max, quel que soit le rang.
  5. Arcane Missiles sur Missile Barrage.
  6. Frostbolt en remplissage.
- **Arcanes, version simple** :
  1. Arcane Power.
  2. Pyroblast à 3 Heating Up et 4 Arcane Blast.
  3. Fire Blast.
  4. Arcane Missiles sur Missile Barrage.
  5. Presence of Mind pour Arcane Wrath ou Pyroblast.
  6. Arcane Wrath à 4 cumuls.
  7. Arcane Blast en remplissage si le mana le permet.
  8. Baguette.
- **Feu, « Fireball / Arcane »** :
  1. Combustion à 5 cumuls de Fire Vulnerability, avec racial et potion.
  2. Pyroblast à 3 Heating Up.
  3. Scorch pour entretenir les 5 cumuls de Fire Vulnerability.
  4. Fire Blast.
  5. Arcane Missiles sur Missile Barrage.
  6. Rafraîchir Arcane Blast.
  7. Fireball.
- **AoE** :
  - Givre : Flamestrike (attention à la menace), Blizzard, Cone of Cold avec Winter's Chill, Arcane Explosion.
  - Arcanes : Arcane Explosion en boucle.

### Consommables au 60 (Method ; Timesaver confirme les 3 premiers)
- Flask of Supreme Power, Greater Arcane Elixir, Major Mana Potion.
- Mana Ruby, Greater Mageblood Elixir, Elixir of Sages, Elixir of Greater Fortitude. Les élixirs se cumulent tous (Method).
- Major Spellblasting Potion. Attention : **une seule potion par combat**, donc mana ou DPS (Warcraft Tavern).
- Brilliant Wizard Oil, Baked Salmon, Scroll of Imbue Greater Frost.
- Enchantements (Method) : Arcanum of Focus (tête et jambes), Enchant Bracer - Greater Spellpower, Enchant Weapon - Revelation, Enchant 2h - Spellblasting, Necklace - Spell Power.
- Coût d'un set flasque, élixir et potion : environ 40 à 44 po (Timesaver, 15/12).

### PvP
- Timesaver : Givre A et Arcanes A en JcJ, Feu C.
- Leprestore propose un build JcJ provisoire 20/0/31 (Improved Counterspell, Arcane Resilience, Permafrost, Improved Frost Nova).
- Frigid Power peut maintenant être dissipé (1/12). Will of the Forsaken (Mort-vivant) est utile contre la peur, le charme et le sommeil.
- Peu de données : **non vérifié** au-delà de ces points.

## 5. Pièges et conseils pratiques

- **Races Horde (le joueur est mort-vivant, le choix est fait)** :
  - Warcraft Tavern : Orc le meilleur en PvE (Blood Fury +10 % de puissance des sorts), puis Troll, puis Mort-vivant (plutôt JcJ).
  - Method Givre : Troll S, Mort-vivant A, Orc B. Les écarts sont faibles.
  - Touch of the Grave (Mort-vivant) : 20 % de chance de drainer 5 % des PV max, recharge 15 s selon Method ; 30 % selon Gamingcy. **Les sources se contredisent.**
- **Métiers** [V2 Method, Warcraft Tavern, Kami-labs, Leprestore] :
  - Tailoring et Enchanting en priorité. Tailoring fait l'équipement de leveling avec puissance des sorts. En Forever, Enchanting fabrique aussi des bâtons et des mains gauches.
  - Alternatives : Alchemy et Herbalism (potions), Engineering et Mining (utilitaire JcJ).
  - Secondaires : Cooking (buff d'XP dans la nourriture, camp), First Aid.
- **Mana** :
  - Gemme de mana avant le combat (une charge). Evocation.
  - Les boissons rendent 25 % de plus depuis le 1/12.
  - Mage Armor en donjon et en raid, Frost Armor ou Ice Armor en solo (Warcraft Tavern).
- **Toucher en leveling** : Precision 3/3 (6 %) suffit contre les monstres de votre niveau (Timesaver).
- **Ice Barrier en permanence** : c'est un gain de DPS (+15 % de Givre), pas seulement un bouclier.
- **Ne pas conseiller** :
  - Le farm « Blizzard rang 1 en kite » de Classic : le ralentissement est nerfé et la pénalité de rang bas sur les déclenchements est maintenue.
  - Ice Lance en spam : recharge de 8 s.
  - Les builds 0/0/51 ou « Elemental Precision » de Classic.
- Scrolls de mage (Comprehend Scroll) : Frog Familiar, Imbue Spark, Lesser Flame, Confuse Beast… (Warcraft Tavern). Leurs effets exacts ne sont pas vérifiés.

## 6. Contradictions et points non vérifiés

- Arcane Blast : incantation de **1,5 s** selon Metabot (données du client 1.60.1), **2,5 s** selon Gfinity et Warcraft Tavern (bêta). Metabot est plus probable.
- Missile Barrage : rang 2 (notes de dev et Metabot) contre 16 points (Gfinity, bêta). Rang 2 retenu.
- Rang 1 d'Ice Lance au niveau 20 (talent) ; Timesaver écrit « 28 », qui correspond au rang 2.
- Ice Barrier : « dès 40 » ou « niveau 46 » chez Timesaver ; 46 correspond au rang 2.
- Human Ruthless : 1 % de critique (Method, Warcraft Tavern) contre 2 % (Leprestore).
- Nom de Heating Up : Warcraft Tavern écrit parfois « Hot Streak », Kami-labs « Bonne série ». Le nom en jeu est Heating Up.
- Non trouvés : IDs Wowhead propres à Forever, contenu Icy Veins et Mobalytics (403), traduction française d'Arcane Wrath et de Heating Up, plafond de toucher au 60, faction de Teleport: Dalaran, classement DPS réel au 60.

## 7. URL consultées (date vue sur la page)

- https://us.forums.blizzard.com/en/wow/p/31138095 : hotfix du 1/12/2026
- https://us.forums.blizzard.com/en/wow/t/2403040/20 : hotfix du 7/12 (posté le 8/12)
- https://us.forums.blizzard.com/en/wow/p/31293259 : hotfix du 11/12 (posté le 12/12)
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12
- https://wow.gg/guides/wow-forever-class-tuning-04-07-12-26 : 4/12
- https://www.warcrafttavern.com/forever/news/class-fixes-tastyfish-schools-wow-forever-hotfixes-for-december-3/ : 4/12
- https://www.warcrafttavern.com/forever/news/healer-tuning-warrior-buffs-coming-to-wow-forever/ : 12/12
- https://www.warcrafttavern.com/forever/news/wow-forever-pre-launch-class-changes-bug-fixes/ : 4/11 (cite les notes de dev Blizzard)
- https://www.warcrafttavern.com/forever/news/scrolls-totems-mage-shaman-deep-dive-for-wow-forever/ : sans date (bêta)
- https://www.warcrafttavern.com/forever/guides/mage/ : sans date
- https://www.warcrafttavern.com/forever/guides/mage-leveling/ : sans date
- https://www.warcrafttavern.com/forever/guides/frost-mage/ : sans date
- https://www.method.gg/wow-forever/wow-forever-mage-leveling-guide-and-talents : 29/11
- https://www.method.gg/wow-forever/class-guides/frost-mage (et /talents, /rotation-and-playstyle, /enchants-and-consumables, /races-professions-and-other) : 2/12
- https://www.method.gg/wow-forever/class-guides/fire-mage (et /talents, /rotation-and-playstyle) : 2/12
- https://www.method.gg/wow-forever/class-guides/arcane-mage (et /talents, /rotation-and-playstyle) : 2/12
- https://timesaver.gg/guides/wow-forever/mage : 4/12 (contrôlé le 12/12)
- https://timesaver.gg/guides/wow-forever/mage/frost : 15/12 (contrôlé le 12/12)
- https://metabot.gg/en/wow-forever/changes/mage : client 1.60.1.71346, sans date
- https://warcraft.wiki.gg/wiki/Mage_abilities_(Forever) : modifiée le 12/12
- https://gamingcy.com/blog/wow-forever-mage-leveling-guide : 10/12
- https://kami-labs.fr/en/wow-forever/build-mage-givre-leveling-wow-forever/ (et la version française) : 12/11
- https://kami-labs.fr/en/wow-forever/mage-wow-forever-sorts-et-talents-modifies/ (et la version française) : 26/09 (bêta)
- https://leprestore.com/guides/world-of-warcraft-forever/wow-forever-frost-mage-guide-best-builds-race-professions/ : 5/11
- https://www.gfinityesports.com/article/world-of-warcraft-forever-mage-class-guide-specs-builds : 28/10 (bêta)
- https://www.wowhead.com/forever/guide=34898 (Givre, Porom, 18/11) et https://www.wowhead.com/forever/guide/classes/mage/fire/overview-pve-dps (Feu, Foolipe, 5/12) : seuls l'en-tête et la date sont lisibles
- Bloqués (403) : icy-veins.com/wow-forever/* et mobalytics.gg/wow-forever/*. Les fiches de sorts Wowhead `/forever/spell=` ont aussi renvoyé 403, sauf la page de l'ID 428878 (Balefire Bolt) lue plus tôt.
