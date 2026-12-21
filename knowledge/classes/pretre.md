# Prêtre : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Le prêtre a été refondu : Pénitence, Prayer of Mending, Shadow Word: Death, Devouring Plague et Fear Ward pour tous, Shadowform différente, sorts raciaux nouveaux (Divine Grace, Chastise, Dark Sacrifice…), trois arbres de talents redessinés. Ne réponds jamais de mémoire Classic sur les talents, les valeurs ou les builds. Si un point manque ici, dis « non vérifié pour Forever ». Les retouches soigneurs annoncées le 12/12 (Soul Warding, Penance, Power Infusion) n'étaient **pas encore confirmées en jeu** au 15/12.

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie le 4/11/2026, niveau max 60, 51 points de talent, premier point au niveau 10).
- Légende : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit · **[Classic]** info de Classic non confirmée pour Forever.
- **Patchs et hotfixes pris en compte** (post Blizzard « WoW: Forever Hotfixes », lu en entier le 15/12, sections du 5/11 au 14/12) :
  - 9, 10, 11, 13, 16, 17, 23/11 : correctifs prêtre (voir §2).
  - 1/12 : prêtre (Spirit of Redemption, Shadow Focus) + changements généraux (Endurance, nourriture, +20 % dégâts des monstres extérieurs).
  - 3/12 et 4/12 : **rien pour le prêtre**.
  - 7/12 (posté le 8/12) : **buff Ombre** (Shadow Weaving, Improved Mind Flay) + talents « de début de développement » retirés.
  - 8, 9, 10/12 : rien pour le prêtre (Healthstone +25 % le 8/12).
  - 11/12 (posté le 12/12) : **Power Word: Shield renforcé aux bas rangs**.
  - 12/12 : retouches des soigneurs **annoncées** (Discipline) pour la maintenance de la semaine suivante (15/12). **Absentes du post de hotfix au 14/12** : non confirmées en jeu.
  - 14/12 : rien pour le prêtre. Rien trouvé daté du 15/12.
- **Sources principales et leur date** :
  - Blizzard, « Class Deep Dives — Priest and Warrior » : 30/09 (**bêta**, plusieurs valeurs ont changé depuis).
  - Post de hotfix Blizzard (US) : lu le 15/12.
  - Données locales de l'addon ForeverGuides : arbres de talents du **24/11** (textes du client), sorts du 13/11, races du site forever-guides.com. Les textes de talents peuvent précéder les hotfixes du 7/12 et du 12/12.
  - Metabot : comparatif Forever/Classic tiré du client 1.60.1.71346 (sans date).
  - Wowhead Forever (fiches de sorts lisibles cette fois, sans infobulle : seulement coûts, recharges et valeurs brutes).
  - Method : Ombre (Amaxagon, 4/12), Sacré (Shive, 2/12), leveling (5/12). Pas de guide Discipline Method (404).
  - Warcraft Tavern (Cyradys) : guides Discipline, Sacré, Ombre (sans date, images de talents « October 15 patch »), leveling (**écrit pour la bêta 1-30**), page classe ; article du 12/12 sur les soigneurs.
  - Timesaver.gg : guides Discipline (15/12), Sacré (15/12), Ombre (15/12), PvP (12/12), leveling (8/12), macros (5/12). **Vend de l'or et des boosts** : prudence.
  - Conquestcapped : quêtes de classe (26/11), raciaux prêtre (26/11). **Vend de l'or et des boosts** : prudence.
  - warcraft.wiki.gg : « Priest abilities (Forever) » (modifiée le 3/11), « Priest racial abilities » (16/10, ne sépare pas Classic et Forever).
- **Inaccessibles** : Icy Veins et Mobalytics (403), Destructoid (403), Wowhead /fr/ (404). La recherche web a été épuisée en cours de rédaction : pas de source francophone lue (kami-labs prêtre introuvable).
- **Noms français** : aucune source FR lue cette session. Les noms FR de la section 14 sont ceux du client Classic/WotLK, donnés **de mémoire, non vérifiés**. Les nouveaux sorts sans nom FR connu sont marqués « FR non trouvé ».

## 1. Pièges Forever vs Classic (section la plus importante)

### Sorts devenus communs à tous les prêtres
- **Fear Ward** : appris au maître au **niveau 20 par tous les prêtres** (plus réservé aux Nains) **[V2]** Blizzard, warcraft.wiki, Warcraft Tavern, Conquestcapped.
  - Dure **3 min**, recharge **3 min** (Classic : 10 min / 30 s) **[V2]** Metabot, Conquestcapped.
  - Ne fait plus sortir de Shadowform (hotfix 9/11).
- **Devouring Plague** : appris au **niveau 20 par tous** (plus réservé aux Morts-vivants) **[V2]** Blizzard, warcraft.wiki, Warcraft Tavern, Conquestcapped.
  - Recharge **24 s** (Classic : 3 min) **[V2]** Metabot, Wowhead.
  - Rang 6 : 106 par tick toutes les 3 s pendant 24 s (848 au total), soigne le prêtre, 985 mana, 30 m, coefficient 0,1 par tick **[V2]** Metabot, Wowhead.
- **Divine Spirit** (Esprit divin) : n'est plus un talent, appris au maître dès le **niveau 30** **[V2]** Blizzard, warcraft.wiki, Timesaver, données de l'addon (rangs 30/40/50/60).
  - Dure 1 h. Rang 4 : +40 Esprit [1S Metabot].
- **Shadow Word: Death** (Mot de l'ombre : Mort) : nouveau sort de maître, **niveau 32** **[V2]** Blizzard, warcraft.wiki, Method, Warcraft Tavern. Rangs 32, 40, 48, 56 (données de l'addon).
  - Instantané, 30 m, **recharge 18 s**, 340 mana (rang 4) **[V2]** Metabot, Wowhead.
  - Rang 4 : 434-462 dégâts d'Ombre [1S Metabot] ; Wowhead : base 448, coefficient 0,429.
  - **Si la cible survit, le prêtre perd 30 % de ses PV max** **[V2]** Metabot, Timesaver, Wowhead (valeur 30). La bêta disait 10 % et 15 s : périmé.
- **Lightwell** : n'est plus un talent, devient un sort de maître [≠] : Metabot dit « trainer ability » ; l'addon le place aux niveaux 40/50/60 (catalogue) ou 50/60 (liste d'apprentissage). Aucun guide ne l'utilise.
- **Holy Fire** : sort de maître au niveau 20, plus un talent **[V2]** addon, Warcraft Tavern.

### Talents nouveaux qui changent la classe (détails §3)
- **Penance** (Pénitence) : talent Discipline à **21 points (niveau 30)**. Canalisé 2 s (un tick immédiat puis chaque seconde), **recharge 12 s**, 36 m. Soigne un allié ou blesse un ennemi **[V2]** Blizzard, Metabot, Wowhead.
  - Rang 1 : 42 dégâts ou 126 soins par tick, 150 mana [1S Metabot]. Rang 4 (niveau 60) : 92 dégâts ou 425 soins par tick, 385 mana **[V2]** Metabot, Wowhead (385 mana, 12 s).
> ⚠ Hotfix du 15/12 : les points de soin de base de Penance sont +100 % : les soins chiffrés ci-dessus sont d'avant.
  - Rangs suivants chez le maître : 40, 50, 60 **[V2]** Metabot, addon.
  - **Soins de base +100 % annoncés le 12/12** pour le 15/12 (non confirmé en jeu).
- **Prayer of Mending** (Prière de guérison) : talent Sacré à **31 points (niveau 40)**, remplace Lightwell **[V2]**.
  - Se pose sur une cible, la soigne au prochain dégât subi ou soin direct reçu, puis saute sur un membre du groupe/raid à 20 m. **5 sauts**, 30 s par saut, un seul actif par prêtre. **Recharge 10 s**, 40 m.
  - Rang 1 : 172 soins, 210 mana ; rang 3 (niveau 60) : 413 soins, 390 mana, coefficient 0,429 **[V2]** Metabot, Wowhead, addon. Rangs 50 et 60 chez le maître.
- **Holy Binding** (FR non trouvé) : talent Sacré (rangée 4). **Flash Heal sur un allié vous soigne de 50 % du montant**, sans menace **[V2]** Metabot, Warcraft Tavern, Method. Remplace le « Binding Heal » de la bêta.
- **Devouring Contagion** (FR non trouvé) : talent Ombre (rangée 5, 2 points). Rang 2 : coût de Devouring Plague **-50 %**. Une cible qui meurt avec la Peste la transmet à un ennemi proche (10 m au rang 2, 5 m au rang 1) pour la durée restante **[V2]** addon, Wowhead, Metabot. Nombre de cibles : voir §13 [≠].
- **Early Demise** (FR non trouvé) : Ombre, 2 points, +30 % de critique à Shadow Word: Death sous 20 % de vie **[V2]** addon, Metabot.
- **Divine Aegis** (Égide divine), **Renewed Hope**, **Soul Warding**, **Twin Disciplines**, **Power in Light**, **Holy Precision**, **Litany of Light**, **Improved Mind Flay**, **Dark Inspiration** : détails en §3.

### Talents supprimés **[V2]** Metabot, Blizzard (bêta), absence dans les arbres du client (addon)
- **Unbreakable Will** (fusionné dans Silent Resolve), **Improved Power Word: Fortitude** (remplacé par Holy Precision), **Divine Spirit** (devenu sort), **Force of Will** (remplacé par Divine Aegis), **Lightwell** (remplacé par Prayer of Mending), **Improved Prayer of Healing** (bêta Blizzard), **Shadow Affinity**, **Improved Fade**, **Improved Vampiric Embrace** (remplacé par Devouring Contagion).

### Sorts modifiés qui piègent
- **Shadowform** (Forme d'Ombre) **[V2]** addon, Metabot, Blizzard :
  - +10 % de dégâts d'Ombre (Classic : 15 %), **-50 % de coût en mana des sorts d'Ombre**, **+100 % au bonus de dégâts critiques des sorts d'Ombre**, -15 % de dégâts physiques subis, **pas de sorts de soin**.
  - Tous les sorts non-soins sont lançables en forme : Power Word: Shield (Method), Fear Ward (fix 9/11), Confounding Flash (fix 11/11), Chastise (fix 23/11).
- **Les DoT peuvent critiquer** (Method Ombre) et **les DoT/HoT se recalculent en cours d'effet** au lieu d'être figés au lancement (Warcraft Tavern) **[1S chacun]**.
- **Les DoT « taguent » le monstre instantanément** : Shadow Word: Pain gagne les courses au tag [1S Method].
- **Mind Flay** (Fouet mental) : talent Ombre rangée 3 (niveau 20), rangs suivants au maître (28, 36, 44, 52, 60). Rang 6 : 130 par seconde pendant 3 s (390), 205 mana, **20 m**, ralentit de **50 %**, coefficient 0,167 par tick **[V2]** Metabot, Wowhead.
- **Vampiric Embrace** (Étreinte vampirique) : dure **30 s**, recharge **30 s**, 40 mana, 30 m **[V2]** Metabot, Wowhead.
  - **Soigne le groupe de 10 % des dégâts d'Ombre** du prêtre (20 % avant le hotfix du 16/11) ; le prêtre lui-même reçoit +100 % (donc 20 %). Dev : « aucun changement pour le prêtre en solo » **[V2]** hotfix 16/11, Wowhead (valeurs 10 et 100). Les textes de l'addon (20 %) sont périmés.
- **Shadow Weaving** : ne profite plus qu'au prêtre lanceur. 3 points, 100 % de chance, **+3 % de dégâts d'Ombre par cumul** (hotfix 7/12, avant 2 %), 5 cumuls, 15 s **[V2]** hotfix, Blizzard, addon.
- **Power Word: Shield** (Mot de pouvoir : Bouclier) :
  - Rang 10 : 928 absorbés, 500 mana, recharge 4 s, dure 30 s, coefficient 0,1 [V2 Metabot, Wowhead] ; Weakened Soul 15 s [1S Metabot].
  - **Hotfix 11/12** : base des rangs 1-6 **+30 %**, rang 7 +20 %, rang 8 +15 %, rang 9 +7 %, rang 10 inchangé. But : aider le leveling **[V2]** post Blizzard, Warcraft Tavern.
- **Smite** (Châtiment) : rang 8 à 160-180 dégâts (Classic 371-415) ; **Holy Fire** rang 8 : 184-232 + 75 sur 10 s (Classic 355-449) [1S Metabot]. Valeurs de base seulement : coefficients Forever non vérifiés.
- **Autres baisses de base au rang max** [1S Metabot] : Mind Blast 472-498, Shadow Word: Pain 762 sur 18 s, Renew 830 sur 15 s, Flash Heal 757-893, Heal 611-691, Greater Heal 1853-2067, Prayer of Healing (rang 5) 631-667, Holy Nova 174-200.
- **Prayer of Healing** : portée 40 m [1S Metabot] ; **soigne le groupe de la cible** (et ses familiers), plus celui du prêtre [1S Blizzard bêta].
- **Renew** : plusieurs prêtres peuvent avoir chacun leur Renew sur la même cible [1S Blizzard bêta].
- **Fade** (Oubli) : réduction de menace doublée (Blizzard bêta) ; rang 6 : 4 100 de menace, 10 s [1S Metabot].
- **Power Word: Fortitude** et **Prayer of Fortitude** : durée **1 h** ; rang 6 : +70 Endurance [1S Metabot]. Avec le hotfix du 1/12 (15 PV par point d'Endurance au-delà de 20), le buff vaut plus qu'avant.
- **Power Infusion** (Infusion de puissance) : +20 % de dégâts **et** de soins pendant 15 s, recharge 3 min, 20 % du mana de base, 30 m **[V2]** Wowhead, addon.
> ⚠ Hotfix du 15/12 : Power Infusion s'applique maintenant toujours aussi au prêtre, et Power Word: Shield en profite.
- **Coût total de la formation** prêtre : non trouvé.

### Changements généraux qui touchent le prêtre
- Hotfix 1/12 **[V2]** : 15 PV par point d'Endurance au-delà de 20 ; nourriture, bandages, potions de soin +25 % ; **boissons +25 % de mana** ; **monstres extérieurs +20 % de dégâts** ; donjons 50+ : ennemis +10 % de dégâts.
- 8/12 : Healthstone +25 % (tous rangs).
- 20/11 : **5 instances par heure** (au lieu de 10).
- Stats Forever : le critique et le toucher s'appliquent à tous les types d'attaque, la Hâte est une stat secondaire qui aide peu le prêtre ; les premières baguettes donnent de la puissance des sorts [1S Warcraft Tavern].
- Talents « Legacy » : le talent **Talented** permet d'obtenir certains talents jusqu'à 5 niveaux plus tôt [1S Warcraft Tavern]. **The Quick and the Dead** réduit le coût de Divine Spirit et rend Shadowform gratuite (fix 13/11 et 25/11) **[V2]** hotfixes.

## 2. Hotfixes et retouches prêtre (chronologie complète jusqu'au 15/12)

| Date | Changement | Source |
|---|---|---|
| 9/11 | Shadowform ne se rompt plus en lançant Fear Ward. Power Infusion persiste correctement sur un allié | Hotfix Blizzard |
| 10/11 | L'enchantement Revelation ne se déclenche plus sur les soins de Vampiric Embrace. Holy Nova correctement désappris si on retire le talent | Hotfix |
| 11/11 | Confounding Flash (Gnome) utilisable en Shadowform. Twilight Focus fonctionne en Shadowform | Hotfix |
| 13/11 | The Quick and the Dead réduit bien le coût de Divine Spirit | Hotfix |
| 16/11 | Dark Inspiration ne se cumule plus entre plusieurs prêtres Ombre du même groupe. **Vampiric Embrace : 10 % des dégâts d'Ombre (était 20 %)**, +100 % pour le prêtre | Hotfix |
| 17/11 | Les prêtres Ombre peuvent tenir une Night Watchman's Torch | Hotfix |
| 23/11 | Mind Vision ne déclenche plus d'effets. Dark Inspiration donne le bon % d'Esprit quand Mind Flay l'active. Chastise utilisable en Shadowform | Hotfix |
| 25/11 | The Quick and the Dead rend bien Shadowform gratuite | Hotfix |
| 1/12 | Soulstone se déclenche pour un prêtre avec Spirit of Redemption. **Shadow Focus augmente aussi les chances de toucher de Mana Burn** | Hotfix |
| 3/12, 4/12 | Rien pour le prêtre | Hotfix, Warcraft Tavern |
| 7/12 | **Shadow Weaving : 3 % par cumul (était 2 %)**. **Improved Mind Flay : +18/25 % de dégâts par tick suivant (était 10/20 %)**. Des talents prêtre et chasseur « du début du développement » n'étaient plus censés être accessibles : corrigé (lesquels : non précisé) | Hotfix, Warcraft Tavern, Timesaver |
| 11/12 | **Power Word: Shield** : rangs 1-6 +30 %, rang 7 +20 %, rang 8 +15 %, rang 9 +7 %, rang 10 inchangé | Hotfix (posté le 12/12) |
| 12/12 (annonce) | **Soul Warding : réduction de coût de PW:S 60 % (était 15 %)**. **Penance : soins de base +100 %**. **Power Infusion s'applique toujours aussi au prêtre** en plus de sa cible. **Power Word: Shield profite de Power Infusion**. Sacré et Ombre : rien | Kaivax cité par Warcraft Tavern (12/12) ; Timesaver (Discipline) |
| 14/12 | Rien pour le prêtre | Hotfix |
| 15/12 | Maintenance prévue pour les retouches du 12/12. **Aucune confirmation lue** (ni post de hotfix, ni Wowhead : Soul Warding y affiche encore -15 %) | — |

> ⚠ Hotfix du 15/12 : confirmé par le post officiel. Soul Warding : réduction de mana de PW:S 60 % (15 %). Penance : soins de base +100 %. Power Infusion s'applique toujours aussi au prêtre. PW:S profite de Power Infusion.

- Contexte soigneurs (Warcraft Tavern, 12/12) : **le prêtre Sacré « démarre très fort »** avec le druide Restauration ; Discipline, Paladin Sacré et Chaman Restauration étaient « sur le banc » d'où les buffs.

## 3. Talents Forever (les trois arbres, valeurs au rang max)

Source des positions et des textes : arbres du client dans l'addon ForeverGuides (24/11), recoupés avec Metabot et Blizzard (bêta). Valeurs corrigées des hotfixes quand il y en a. Rangée N = (N-1)×5 points dépensés. Premier point au niveau 10 : rangée 3 dès le niveau 20, rangée 4 dès 25, rangée 5 dès 30, rangée 6 dès 35, rangée 7 dès 40 **[D]**. Paliers « médaille d'or » à 11, 16, 21 et 31 points (Blizzard).

### Discipline
| Rangée | Talent | Pts | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Power in Light | 5 | Smite et Penance +10 % de dégâts sur une cible sous votre Holy Fire (Metabot ajoute « ou Shadow Word: Pain » [≠]) | Nouveau |
| 1 | Wand Specialization | 2 | Baguettes +25 % (13 % / 25 %) | 5 → 2 points |
| 1 | Twin Disciplines | 5 | +5 % de dégâts et soins des sorts instantanés | Nouveau |
| 2 | Silent Resolve | 3 | Menace des sorts Sacrés -30 %, durée des étourdissements, peurs et silences subis -15 % | Absorbe Unbreakable Will |
| 2 | Holy Precision | 3 | +18 % de toucher des sorts Sacrés (6 % par point) | Nouveau, remplace Imp. PW:F |
| 2 | Mental Strength | 5 | +15 % d'Intelligence (au lieu du mana) | Remonté en rangée 2 |
| 2 | Martyrdom | 2 | 100 % de chance de Focused Casting 6 s après un critique de mêlée/distance subi (pas de recul, +20 % de résistance aux interruptions) | Modifié |
| 3 | Mental Agility | 3 | Coût de Smite, Holy Fire et des sorts instantanés -10 % | 5 → 3 points |
| 3 | Inner Focus | 1 | Prochain sort gratuit et +25 % de critique (s'il n'est pas périodique) | Inchangé |
| 3 | Improved Power Word: Shield | 3 | Absorption de PW:S +20 % | Modifié |
| 3 | Meditation | 3 | **50 %** de la régénération de mana continue pendant l'incantation | Plus fort |
| 4 | Improved Inner Fire | 3 | Armure d'Inner Fire +45 % et +12 charges | Modifié |
| 4 | Improved Mana Burn | 2 | Incantation de Mana Burn -1 s | Modifié |
| 4 | Soul Warding (16 pts) | 1 | Recharge de PW:S -4 s (donc 0) et coût -15 % (**60 % annoncé le 12/12**). Prérequis : Imp. PW:S | Nouveau |
| 5 | **Penance** (21 pts) | 1 | Voir §1. Appris au niveau 30 | Nouveau |
| 5 | Renewed Hope | 5 | Flash Heal, Lesser Heal, Heal, Greater Heal et Penance : +10 % de critique sur une cible sous Weakened Soul, et réduisent Weakened Soul de 5 s. Prérequis : Soul Warding | Nouveau, remplace Divine Spirit |
| 6 | Divine Aegis | 3 | Les soins critiques posent un bouclier de 15 % du soin pendant 12 s (plafond 1 200 selon Metabot), ne se cumule pas | Nouveau, remplace Force of Will |
| 7 | Power Infusion | 1 | +20 % de dégâts et soins, 15 s, recharge 3 min. **Annonce 12/12 : s'applique aussi au prêtre, et PW:S en profite** | Prérequis changé |

> ⚠ Hotfix du 15/12 : Soul Warding vaut bien −60 % de mana sur PW:S (et non −15 %). Penance : soins de base +100 %. Power Infusion : s'applique toujours aussi au prêtre ; PW:S en profite (confirmé).

### Sacré
| Rangée | Talent | Pts | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Twilight Focus | 3 | 70 % de chance d'éviter l'interruption due aux dégâts sur **tous** les sorts | Ex-Healing Focus, 2 → 3 points |
| 1 | Improved Renew | 3 | Renew +15 % | Inchangé |
| 1 | Holy Specialization | 5 | +5 % de critique des sorts Sacrés | Inchangé |
| 2 | Spell Warding | 5 | -10 % de dégâts des sorts subis | Inchangé |
| 2 | Divine Fury | 5 | Smite, Holy Fire, Heal, Greater Heal : -0,5 s d'incantation | Inchangé |
| 3 | Holy Nova (11 pts) | 1 | AoE de soins et de dégâts autour du prêtre, **sans menace**. Rang 1 : 26-30 dégâts, 50-57 soins | Modifié |
| 3 | Blessed Recovery | 3 | Après un critique subi **ou un coup de plus de 30 % des PV max** : soigne 25 % des dégâts sur 6 s | Modifié |
| 3 | Inspiration | 3 | Les soins critiques non périodiques : armure de la cible +25 % pendant 15 s | Modifié |
| 4 | Holy Reach | 2 | Portée de Smite/Holy Fire et rayon de Prayer of Healing/Holy Nova +20 % | Inchangé |
| 4 | Improved Healing | 3 | Coût de Lesser Heal, Heal, Greater Heal, **Penance et Prayer of Mending** -15 % | Modifié |
| 4 | Searing Light | 2 | +5 % de dégâts Sacrés, et 10 % de chance par tick de Holy Fire de rendre la prochaine Holy Nova gratuite | Refait |
| 4 | Holy Binding (16 pts) | 1 | Flash Heal sur un allié vous soigne de 50 % du montant, sans menace | Nouveau |
| 5 | Litany of Light | 2 | Rend 10 % du coût de base d'un soin si le soin précédent était **un sort différent** | Nouveau |
| 5 | Spirit of Redemption | 1 | Forme d'esprit 15 s à la mort, soins gratuits | Inchangé (fix Soulstone 1/12) |
| 5 | Spiritual Guidance | 5 | Soins +25 % de l'Esprit total, dégâts +8 % de l'Esprit | Part « dégâts » réduite |
| 6 | Spiritual Healing | 3 | Soins +10 % | 5 → 3 points |
| 7 | **Prayer of Mending** (31 pts) | 1 | Voir §1. Prérequis : Spirit of Redemption | Nouveau, remplace Lightwell |

### Ombre
| Rangée | Talent | Pts | Effet au max | Statut |
|---|---|---|---|---|
| 1 | Shadow Focus | 5 | **+5 % de toucher** des sorts d'Ombre (et de Mana Burn depuis le 1/12) | Toucher au lieu de résistance |
| 1 | Blackout | 5 | 10 % de chance d'étourdir 3 s avec les sorts d'Ombre | Déplacé |
| 1 | Spirit Tap | 5 | Après un kill non trivial (ou la mort d'une cible sous Vampiric Embrace) : Esprit +100 % pendant 15 s et 50 % de régénération en incantation | Modifié |
| 2 | Improved Mind Blast | 5 | Recharge de Mind Blast -2,5 s | Remonté |
| 2 | Improved Shadow Word: Pain | 2 | +6 s de durée | Déplacé |
| 2 | Shadow Reach | 2 | Portée des sorts d'Ombre offensifs +20 % | 3 → 2 points |
| 3 | Improved Psychic Scream | 2 | Recharge de Psychic Scream -4 s. Prérequis : Blackout | Déplacé |
| 3 | Mind Flay (11 pts) | 1 | Voir §1 | Modifié |
| 3 | Improved Mind Flay | 2 | Chaque tick de Mind Flay fait plus de dégâts que le précédent : **18 % / 25 %** depuis le 7/12 ; plus de portée, ralentissement réduit | Nouveau. Valeurs [≠] voir §13 |
| 4 | Dark Inspiration | 5 | Après Mind Blast ou un Mind Flay canalisé en entier : **+15 % d'Esprit pour vous et votre groupe** pendant 10 s [V2 Metabot, Wowhead valeur 15] | Nouveau |
| 4 | Vampiric Embrace (16 pts) | 1 | Voir §1 | Modifié |
| 4 | Shadow Weaving | 3 | Voir §1 (3 %/cumul, 5 cumuls, personnel) | 5 → 3 points |
| 5 | Silence | 1 | Silence 5 s, interrompt 3 s. Ne demande plus Imp. Psychic Scream | Modifié |
| 5 | Devouring Contagion | 2 | Voir §1 | Nouveau, remplace Imp. VE |
| 6 | Early Demise | 2 | SW:D +30 % de critique sous 20 % de vie | Nouveau |
| 6 | Darkness | 5 | +10 % de dégâts d'Ombre | Inchangé |
| 7 | **Shadowform** (31 pts) | 1 | Voir §1 | Refait |

## 4. Races et sorts raciaux

### Races jouables prêtre **[V2]** addon (RaceClasses), Warcraft Tavern, Timesaver
- Alliance : Humain, Nain, Elfe de la nuit, **Gnome (nouveau en Forever)**.
- Horde : **Mort-vivant, Troll**. Pas d'Orc, de Tauren ni de Skyborne prêtre.

### Sorts raciaux : un au niveau 10, un au niveau 20, appris par quête (§5) **[V2]** Blizzard, warcraft.wiki, Warcraft Tavern, Conquestcapped
| Race | Niv. 10 | Niv. 20 |
|---|---|---|
| Humain | **Divine Grace** (nouveau) : soin instantané d'un allié sous 50 % de vie, retire Weakened Soul, pas sur soi. Rang 7 (niveau 58) : 1269-1497, 40 m, **recharge 10 min** | Feedback (inchangé) : 15 s, brûle le mana des lanceurs qui vous ciblent. Rang 5 : 230 mana, 105 mana brûlés, recharge 3 min |
| Nain | Desperate Prayer : auto-soin instantané gratuit, recharge 10 min. Rang 7 : 1269-1497 | **Chastise** (nouveau) : dégâts Sacrés + **immobilise 2 s**, humanoïdes seulement, très peu de menace, recharge 2 min, 20 m. Rang 5 : 272-306 (Metabot) / 289 (Wowhead), 225 mana |
| Elfe de la nuit | Starshards (refait) : recharge **30 s**, canalisé 6 s. Rang 7 : 1 800 dégâts d'Arcane | Elune's Grace (refait) : -50 % de chances d'être touché en mêlée et à distance pendant 15 s ou 3 coups ratés, 3 % du mana de base, recharge 5 min |
| Gnome | **Confounding Flash** (nouveau) : désoriente jusqu'à 5 ennemis à 8 m pendant 3 s, rompu par les dégâts, incantation 0,5 s, recharge 2 min | **Contingency Plan** (nouveau) : protection de 30 s sur un allié ; sous 35 % de vie il reçoit un bouclier et un soin sur 15 s. Instantané, gratuit, 30 m, **recharge 10 min**, un par cible |
| Mort-vivant | Touch of Weakness (inchangé) | **Dark Sacrifice** (nouveau) : convertit vos PV en mana pendant 15 s, bonus selon l'Esprit, recharge 10 min. Rang 5 (60) : 1 600 PV → 1 600 mana (Wowhead : 320 mana toutes les 3 s) |
| Troll | Hex of Weakness (inchangé) : -PA de mêlée, **-20 % de soins reçus**, 2 min, 30 m | Shadowguard (inchangé) : 3 charges, 10 min, dégâts d'Ombre aux attaquants |

- Recharges : Blizzard (bêta) donnait 5 min pour Divine Grace et Contingency Plan ; Metabot, Wowhead et Conquestcapped donnent **10 min** (retenu).
- Les rangs suivent les paliers des données de l'addon (ex. Divine Grace 10/18/26/34/42/50/58, Chastise et Contingency Plan 20/30/40/50/60, Dark Sacrifice 20/30/40/50/60).

### Raciaux passifs/actifs Forever (données forever-guides.com dans l'addon) [1S]
- **Mort-vivant** : Will of the Forsaken retire Charme, Peur, Sommeil (plus d'immunité de 5 s) ; **Cannibalize rend 35 % des PV ET du mana en 10 s** ; Touch of the Grave : 5 % de chance de drainer jusqu'à 5 % des PV max.
- **Troll** : Berserking = +10 % de vitesse d'attaque et d'incantation 10 s (plus de bonus à bas PV) ; Rapid Regeneration (nouveau) : 50 % des PV en peu de temps.
- **Humain** : Will to Survive (nouveau, retire les étourdissements) ; The Human Spirit +5 % Esprit ; Sword Specialization = +2 % de critique avec une épée.
- **Nain** : Stoneform modifié ; Mace Specialization = +1 % de critique avec une masse ; Big Game Hunter +5 % contre les Bêtes.
- **Gnome** : **Eureka!** (nouveau) : 3 prochains sorts moins chers et +10 % de dégâts/soins ; Expansive Mind = +5 % de mana max.
- **Elfe de la nuit** : Elune's Light (nouveau) : +10 % de critique 15 s.

### Quelle race ?
| Source | Ombre | Soin |
|---|---|---|
| Method Ombre (4/12) | S : Mort-vivant, Elfe de la nuit ; A : Troll, Humain ; B : Gnome, Nain. Horde : « Mort-vivant simule le plus haut, écart marginal » | — |
| Method Sacré (2/12) | — | Humain (Alliance), Mort-vivant (Horde) |
| Warcraft Tavern (page classe) | Mort-vivant le plus fort côté Horde (taux de Touch of the Grave) ; Troll affaibli car la Hâte compte peu | — |
| Warcraft Tavern (guide Ombre) | Troll (Beast Slaying contre les boss Bêtes), puis Mort-vivant | — |
| Warcraft Tavern (Disc, Sacré) | — | Horde : Mort-vivant (Dark Sacrifice pour le mana) ; Troll « n'apporte presque rien » au soin. Alliance : Gnome ou Humain |
- Consensus : **Mort-vivant est le meilleur choix Horde**, écarts faibles **[V2]**.

## 5. Quêtes de classe

Source : Conquestcapped (26/11, **vendeur d'or**), recoupée par warcraft.wiki (sorts par quête), Method (Woestave) et l'addon (maîtres).

### Horde
| Niv. | Quête (ID) | Donneur | Récompense |
|---|---|---|---|
| 5 | Garments of Darkness (5650), Mort-vivant | Dark Cleric Beryl, Brill (taverne Gallows' End, 61,6 / 52,2 selon l'addon) | Acolyte's Sacrificial Robes. Test : soigner un garde blessé avec Lesser Heal rang 2 et lui mettre Power Word: Fortitude |
| 5 | Garments of Spirituality (5648), Troll | Tai'jin, Razor Hill (caserne, 54,3 / 42,9) | Juju Hex Robes (même test) |
| 10 | Touch of Weakness (5658), Mort-vivant | Aelthalyste, Undercity (War Quarter, 49,0 / 18,3) | Sort Touch of Weakness. Parler au PNJ suffit |
| 10 | Hex of Weakness (5652), Troll | Ur'kyo, Orgrimmar | Sort Hex of Weakness |
| 20 | Dark Sacrifice (5644), Mort-vivant | Aelthalyste, Undercity | Sort Dark Sacrifice (refait). Parler au PNJ |
| 20 | Shadowguard (5642), Troll | Ur'kyo, Orgrimmar | Sort Shadowguard |

### Alliance
- Niveau 5 : Garments of the Light (Humain, Nain, Gnome), Garments of the Moon (Elfe de la nuit).
- Niveau 10 : Divine Grace (Laurena, Hurlevent), Desperate Prayer (Rohan, Forgefer), Confounding Flash (Mims, Forgefer), Starshards (Alathea, Darnassus ; quête « Returning Home » selon warcraft.wiki).
- Niveau 20 : Feedback (Laurena ; quête « Arcane Feedback » selon warcraft.wiki), Chastise (Rohan), Contingency Plan (Mims), Elune's Grace (Alathea).

### Toutes races
- **Niveau 50, Blood of Morphaz (8257)** : Ogtinc à Azshara (tout maître prêtre y envoie). Quatre Healthy Courser Glands (coursiers de Gangrebois) + Ichor of Undeath, puis Blood of Morphaz sur Morphaz au Temple englouti, rendu à Greta Mosshoof (Gangrebois). Récompense au choix : **Blessed Prayer Beads, Woestave ou Circle of Hope**. Method appelle la chaîne « Cenarion Aid » et dit que **Woestave** (baguette Ombre) tient jusqu'aux donjons 60 **[V2]**.
- **Niveau 60, Benediction** : A Warning (7621) et The Balance of Light and Shadow (7622), Eris Havenfire (Maleterres de l'Est). Demande l'Eye of Divinity (Majordomo, Molten Core) et l'Eye of Shadow (Kazzak). **Molten Core n'est pas ouvert** (raids du 9/12 : Barrow Deeps, Hyjal Summit, Onyxia) : chaîne **impossible pour l'instant** [1S Conquestcapped].
- Maîtres prêtres Horde (addon) : Undercity War Quarter (Aelthalyste, Father Lankester 49,4 / 15,9, Father Lazarus 47,6 / 18,9) ; Deathknell (Dark Cleric Duesten 31,1 / 66,0) ; Brill (Beryl) ; Pitons-du-Tonnerre, Pools of Vision (Father Cobb, Malakai Cross, Miles Welsh) ; Razor Hill (Tai'jin) ; Camp Narache (Seer Ravenfeather).

## 6. Leveling 1-60

### Quelle spé ? Consensus : **Discipline (baguette) jusqu'à 39, Ombre à partir de 40** **[V2]** Method (5/12), Timesaver (8/12)
- Pourquoi : Mind Flay ne vient qu'en rangée 3 et Shadowform demande 31 points (niveau 40). Avant, l'Ombre est lente : « ne brille pas avant ~28 » (Warcraft Tavern, bêta).
- Shadowform divise par deux le coût des sorts d'Ombre : moins de repos (Timesaver).
- Method : build « orienté soin » jusqu'à 39 puis Ombre. Les dégâts chutent vers 35-39 en build soin.
- Sacré pur en solo : déconseillé (tuer est lent) ; pertinent si on fait surtout des donjons (Warcraft Tavern).
- Un prêtre Ombre peut soigner les donjons jusqu'au 60, avec un peu moins d'efficacité en mana (Method).
- Double spécialisation : disponible au niveau 40 [Classic/1S, vu pour le mage] : garder Ombre + Soin.

### Build Discipline 10-39 : 23/0/7 (Timesaver, 8/12)
| Niv. | Point |
|---|---|
| 10-11 | Wand Specialization 2/2 |
| 12-16 | Spirit Tap 5/5 (Ombre) |
| 17-19 | Twin Disciplines 3/5 |
| 20 | Holy Precision 1/3 |
| 21-22 | Twin Disciplines 5/5 |
| 23-24 | Mental Strength 2/5 |
| 25 | Inner Focus 1/1 |
| 26-28 | Meditation 3/3 |
| 29-31 | Mental Agility 3/3 |
| 32-34 | Improved Power Word: Shield 3/3 |
| 35 | Penance 1/1 |
| 36-37 | Improved Shadow Word: Pain 2/2 (Ombre) |
| 38 | Soul Warding 1/1 |
| 39 | Renewed Hope 1/5 |
- Remarque [D] : Penance est accessible dès 30 (21 points) si on la priorise ; Timesaver la prend à 35.

### Build Ombre 40-60 : 17/0/34 (Timesaver, 8/12)
- Respécialiser au niveau 40 et prendre Shadowform avec le 31e point Ombre.
- Discipline 17 : Wand Specialization 2, Twin Disciplines 5, Mental Strength 3, Mental Agility 3, Inner Focus 1, Meditation 3.
- Ombre 34 : Shadow Focus 4, Spirit Tap 5, Imp. Shadow Word: Pain 2, Shadow Reach 2, Mind Flay 1, Improved Mind Flay 2, Dark Inspiration 5, Vampiric Embrace 1, Shadow Weaving 3, Silence 1, Devouring Contagion 2, Darkness 5, Shadowform 1.
- Ordre après 40 : Wand Spec (41-42), Twin Disciplines (43-47), Mental Strength (48-50), Inner Focus (51), Meditation (52-54), Mental Agility (55-57), Dark Inspiration 4-5 (58-59), Shadow Focus 4/5 (60).
- **Attention, incohérence du guide** : sa fiche Ombre commence l'ordre au niveau 10 en Ombre. Retenir : Discipline jusqu'à 39, Ombre à 40.

### Rotation de leveling
- **1-9** (Method) : Smite en pré-incantation, Shadow Word: Pain dès 4 (sécurise le tag), Smite, puis mêlée ou baguette.
- **10-39** (Method, Timesaver) :
  1. Power Word: Shield sur soi avant le pull (réduit le recul d'incantation et de baguette).
  2. Mind Blast en pré-incantation (Holy Fire seulement pour tirer un monstre qui ne vient pas : incantation longue).
  3. Shadow Word: Pain si le monstre vit assez longtemps.
  4. Penance dès qu'elle est disponible (30-35+), en dégâts ou en auto-soin.
  5. Baguette jusqu'à la mort ; Shadow Word: Death pour finir dès 32.
- **40-60, Ombre** (Method, Timesaver) :
  1. PW:S sur soi.
  2. Mind Blast, Shadow Word: Pain, Devouring Plague.
  3. Shadow Word: Death et Mind Blast en recharge (SW:D surtout en exécution : rate = -30 % PV).
  4. Mind Flay en remplissage, **canalisé jusqu'au bout** (Improved Mind Flay charge les derniers ticks).
  5. Vampiric Embrace si besoin de soins ; baguette quand le mana baisse.
- **Plusieurs monstres** (Timesaver) : SW:P sur chaque cible, Devouring Plague sur la cible principale, **tuer d'abord la cible sous Peste** (Devouring Contagion la transmet), Mind Flay tant que le bouclier tient. Method liste « pas d'AoE » comme faiblesse.

### Mana
- Baguette = dégâts gratuits : arme principale jusqu'à Shadowform. Viser Lesser Magic Wand (5, Enchantement), Greater Magic Wand (13, Enchantement), Gravestone Scepter (18, quête de Blackfathom), Lesser Mystic Wand (26) **[V2]** Method, Timesaver, Warcraft Tavern.
- Spirit Tap après chaque kill, Meditation, Mental Agility (-10 % sur Smite, Holy Fire et instantanés), Shadowform (-50 %), Devouring Contagion (-50 % sur la Peste).
- Dark Sacrifice (Mort-vivant) et Cannibalize (35 % PV et mana) pour réduire les pauses [D].
- Boissons : +25 % depuis le 1/12. Garder des boissons de son niveau avant les donjons (Method).
- Nourriture cuisinée : buff d'XP (Warcraft Tavern). Tente de camp : 5 % d'XP reposée ; Cozy Sleeping Bag : zone reposée + 3 % d'XP (Method).
- Ne pas monter tous les rangs de sorts si on veut la monture au 40 sur un serveur neuf (Method).

### Équipement de leveling
- Petites améliorations peu chères (Method) : Double-Stitched Woolen Shoulders (17), Witching Stave (17), Twisted Nether Wand (37), Dreamweave Vest (40), Red Mageweave Headband (43).
- Après 40 : verts « of Shadow Wrath » ou bleus puissance des sorts + Intelligence/Esprit (Method).
- Baguettes de quête : Charred Wand (19, Hillsbrad), Wand of Mana Concentration (27, Dalaran), Dancing Flame (26, Arathi), Sizzle Stick (15, Lamentations). Philanthropist's Ring : +10 puissance des sorts contre 20 Library Books (Warcraft Tavern).
- Métiers de leveling : Enchantement (baguettes, désenchantement) + Couture (stuff lié, Heavy Linen Gloves à désenchanter) **[V2]** Method, Timesaver, Warcraft Tavern.

## 7. Sorts clés par niveau

Sources : liste d'apprentissage et catalogue de sorts de l'addon (client), recoupés par warcraft.wiki, Method et Timesaver. IDs Wowhead Forever lisibles : `https://www.wowhead.com/forever/spell=ID`.

| Niv. | Sorts |
|---|---|
| 1 | Smite, Lesser Heal, Power Word: Fortitude |
| 4 | Shadow Word: Pain (rangs 4/10/18/26/34/42/50/58) |
| 6 | Power Word: Shield (rangs tous les 6 niveaux jusqu'à 60), Smite rang 2 |
| 8 | Renew, Fade |
| 10 | Mind Blast (rangs tous les 6 niveaux jusqu'à 58), Resurrection, **sort racial niv. 10 (quête)** |
| 12 | Inner Fire |
| 14 | Psychic Scream, Cure Disease |
| 16 | Heal |
| 18 | Dispel Magic |
| 20 | Flash Heal, **Holy Fire**, **Devouring Plague**, **Fear Ward**, Mind Soothe, Shackle Undead, **sort racial niv. 20 (quête)** ; talents Mind Flay / Holy Nova / Inner Focus |
| 22 | Mind Vision |
| 24 | Mana Burn |
| 25 | Talents Soul Warding / Holy Binding / Vampiric Embrace (16 points) |
| 30 | Prayer of Healing, Mind Control, Shadow Protection, **Divine Spirit** ; talents **Penance**, Silence |
| 32 | **Shadow Word: Death**, Abolish Disease |
| 34 | Levitate |
| 40 | Greater Heal, Penance rang 2 ; talents **Shadowform**, **Prayer of Mending**, Power Infusion |
| 48 | Prayer of Fortitude, SW:D rang 3 |
| 50 | Penance rang 3, Prayer of Mending rang 2 |
| 56 | SW:D rang 4, Prayer of Shadow Protection |
| 58 | Divine Grace rang 7 (Humain), Mind Blast rang 9 |
| 60 | Penance rang 4, Prayer of Mending rang 3, Prayer of Spirit, Mind Flay rang 6, Devouring Plague rang 6 |

- IDs vérifiés sur Wowhead Forever (15/12) : Penance rang 4 = 1316995, Prayer of Mending rang 3 = 1240827, Shadow Word: Death rang 4 = 1309636, Devouring Plague rang 6 = 19280, Mind Flay rang 6 = 18807, Power Word: Shield rang 10 = 10901, Power Infusion = 10060, Vampiric Embrace = 15286, Chastise rang 5 = 1277335, Dark Sacrifice rang 5 = 1277328, Contingency Plan rang 5 = 1277640, Devouring Contagion = 1309950, Holy Binding = 1328569, Dark Inspiration = 1326159, Improved Mind Flay = 1225139, Soul Warding = 402000.
- Autres IDs du client (addon) : Penance rang 1 = 402174, Prayer of Mending rang 1 = 401859, Shadow Word: Death rang 1 = 1309595, Divine Grace rang 1 = 1277370, Confounding Flash = 1277455, Shadowform = 15473.
- Incohérence Timesaver : SW:D « appris à 32 » dans le texte, « 34 » dans son tableau. Le client dit **32**.

## 8. Niveau 60 : soin en raid et en donjon (Sacré et Discipline)

### Quelle spé ?
- **Sacré** : Timesaver A en soin ; Warcraft Tavern (12/12) : « démarre très fort ». Spé de raid par défaut **[V2]**.
- **Discipline** : Timesaver B ; « sur le banc » avant les buffs annoncés le 12/12 (Soul Warding 60 %, Penance x2, Power Infusion sur soi). Forte en donjon (boucliers, Penance) **[V2]**.
- Les raids ont ouvert le 9/12 : **aucun classement réel de soigneurs trouvé**.

### Builds Sacré
- **Raid « Deep Holy »** : Method 16/35/0 (détail partiel : Meditation, Inner Focus, Twin Disciplines, Silent Resolve, Mental Strength côté Discipline ; pas d'Imp. PW:S, Soul Warding ni Mental Agility pour ne pas voler la menace du tank). Variantes : 2 points de Mental Strength vers Twilight Focus sur les combats à AoE ; 1 point de Holy Reach vers Mental Strength 5/5 si pas besoin de rayon.
- **Raid Timesaver 17/34/0** (15/12) :
  - Discipline : Twin Disciplines 5, Mental Strength 5, Mental Agility 3, Inner Focus 1, Meditation 3.
  - Sacré : Twilight Focus 2, Improved Renew 3, Holy Specialization 5, Divine Fury 5, Inspiration 3, Improved Healing 3, Holy Binding 1, Litany of Light 2, Spirit of Redemption 1, Spiritual Guidance 5, Spiritual Healing 3, Prayer of Mending 1.
- Warcraft Tavern : 18/33/0 (Improved Renew, Holy Binding, Spiritual Guidance, Litany of Light, Spiritual Healing, Prayer of Mending, Meditation).
- **Donjon / raid 10 hybride 21/30/0** (Method et Timesaver) :
  - Timesaver : Discipline Twin Disciplines 5, Mental Strength 5, Mental Agility 3, Inner Focus 1, Imp. PW:S 3, Meditation 3, Penance 1 ; Sacré Improved Renew 3, Holy Specialization 5, Divine Fury 5, Inspiration 3, Improved Healing 3, Holy Binding 1, Litany of Light 2, Spirit of Redemption 1, Spiritual Guidance 4, Spiritual Healing 3.
  - Method : Soul Warding + Penance + Imp. PW:S 3/3 côté Discipline, Spiritual Guidance 5/5 et Litany of Light 2/2 côté Sacré.
- Talents Legacy au 60 (Method) : arbre Resourcefulness (Reagent Economy, Permanence, Gourmand ; The Quick and the Dead, Reinforce ; Diplomat pour la réputation).

### Builds Discipline
- **Raid Timesaver 31/20/0** (= chiffre de Warcraft Tavern) : Discipline Twin Disciplines 5, Mental Strength 5, Mental Agility 3, Inner Focus 1, Imp. PW:S 3, Meditation 3, Soul Warding 1, Penance 1, Renewed Hope 5, Divine Aegis 3, Power Infusion 1 ; Sacré Improved Renew 3, Holy Specialization 5, Divine Fury 5, Blessed Recovery 1, Inspiration 3, Improved Healing 3.
- **Donjon Timesaver 33/18/0** : comme ci-dessus avec Wand Spec 2, Holy Precision 1, Mental Agility 2 ; Sacré Improved Renew 1, Holy Specialization 5, Divine Fury 5, Holy Nova 1, Inspiration 3, Improved Healing 3.
- Warcraft Tavern : Holy Precision et Twilight Focus en options (Holy Precision sert à ne pas rater Dispel Magic offensif).

### Jouer le soin (Method Sacré, 2/12)
- **Trois habitudes** : Prayer of Mending dès qu'elle revient, **alterner les sorts** pour Litany of Light, **annuler les incantations** pour garder la règle des 5 s.
- **Raid** :
  1. Prayer of Mending sur le tank actif toutes les 10 s (« meilleurs soins par mana et par seconde du kit »).
  2. PW:S en prévision des pics.
  3. Inner Focus + Prayer of Healing avant un gros dégât de groupe (0 mana, +25 % de critique).
  4. Flash Heal + Holy Binding quand vous êtes aussi bas.
  5. Greater Heal et Heal de rang bas, en alternance avec Renew et Prayer of Mending (Inspiration, Litany of Light).
- **Donjon** : Prayer of Mending (en groupe de 5, chaque saut tombe sur un membre), Greater Heal (rang bas ou max) sur le tank, PW:S, Dispel Magic offensif dans les creux.
- **Placement de Prayer of Mending** : sur le tank 2 s avant le pull en raid ; en donjon, après que le tank a pris l'aggro. **Pas de Renew ni de PW:S avant le pull** : les ticks prennent l'aggro.
- **Rangs bas** (Method) : Greater Heal rang 1 sur le tank principal ; Heal rang 2 ou 4 pour les petits soins de raid.
- **Mana** : Meditation (50 % en combat) ; pré-incanter un Greater Heal sur le tank puis l'annuler s'il est inutile (une incantation annulée ne coûte rien et ne casse pas les 5 s) ; ne pas lancer deux fois le même soin d'affilée.
- **Cooldowns** : Fade dès qu'un add vous prend ; Fear Ward sur les tanks et la mêlée ; en Spirit of Redemption : Prayer of Healing, Prayer of Mending, Greater Heal au rang max.
- **Discipline, tank** (Warcraft Tavern, Timesaver) : Renew, PW:S (aussi avant le pull, sur le tank), **Penance en recharge**, Flash Heal en urgence, Greater Heal comme soin principal (Heal avant 40), rang bas si surplus. Prayer of Healing seulement si 4-5 membres blessés.
- Timesaver Sacré (leveling) : Holy Nova seulement quand Searing Light la rend gratuite.

### Stats (soin) [≠ entre sources]
| Source | Ordre |
|---|---|
| Method Sacré (2/12) | Puissance de soins ≥ Esprit > MP5 > Intelligence > Endurance > Critique |
| Timesaver Sacré (15/12) | Puissance de soins > Intelligence > MP5 > Esprit > Critique > Endurance |
| Timesaver Discipline (15/12) | Puissance de soins > Intelligence > Esprit > Critique > Dégâts des sorts > Endurance |
| Warcraft Tavern (Disc, Sacré) | Puissance de soins > Intelligence > MP5 > Esprit > Critique |
- Consensus : **puissance de soins d'abord**. Esprit plus haut chez Method car Spiritual Guidance convertit 25 % de l'Esprit en soins. Le critique monte en Discipline (Divine Aegis, Renewed Hope, Inspiration) [D].
- Les soins ne ratent pas : le toucher ne sert pas au soin (Timesaver). Holy Precision sert au Dispel Magic offensif (Warcraft Tavern).

### Pré-raid BiS Sacré (Method, 2/12, marqué « en cours »)
| Emplacement | Objet | Source |
|---|---|---|
| Tête | Mooncloth Circlet | Couture (BoE) |
| Cou | Animated Chain Necklace | Stratholme mort-vivant, Ramstein |
| Épaules | Mooncloth Shoulders | Couture (BoE) |
| Dos | Hide of the Wild | Travail du cuir (BoE) |
| Torse | Truefaith Vestments | Couture (BoP) |
| Poignets | Dryad's Wrist Bindings | Sentinelles d'Aile-argent / Voltigeurs Chanteguerre, exalté |
| Mains | Hands of the Exalted Herald | Blackrock Depths, Princesse Moira |
| Taille | Penitent's Cinch | Pix Xizzix (Tarnished Undermine Real) |
| Jambes | Padre's Trousers | Dire Maul Ouest, Illyanna Ravenoak |
| Pieds | Swarmtender's Footpads | Couture (Cercle cénarien honoré, BoE) |
| Anneaux | Warden's Signet of Resolve (The Watchers, exalté) ; Fordring's Seal (chaîne « In Dreams ») | |
| Bijoux | Darkmoon Card: Blue Dragon (Foire de Sombrelune) ; Royal Seal of Eldre'Thalas (quête « Holy Bologna », Dire Maul) | |
| Arme 1M | Gift of the Elven Magi | Stratholme vivant, Dathrohan |
| Main gauche | Lei of the Lifegiver | Garde Foudrepique / Clan Loup-de-givre, exalté |
| Arme 2M | Glowing Brightwood Staff | Butin du monde (BoE) |
| Baguette | Bonecreeper Stylus | Scholomance, Gandling |
- Prix BoE (Timesaver, 15/12) : ~639 po US Alliance, 665 po US Horde, 850 po EU Horde.
- Nouveaux épiques 55-60 jugés prometteurs par Timesaver (score de stats, **pas un gain garanti**) : Shackles of Lost Sisters (poignets), Belt of Restorative Gales, Halo of Conviction (tête), Astraea's Promise (source non confirmée).
- **BiS de raid : non disponible** (raids ouverts le 9/12).

### Enchantements soin (Method Sacré)
- Arme : Healing Power (alt. Mighty Spirit, 2M Major Intellect). Tête et jambes : Prophetic Aura (alt. Arcanum of Focus, Lesser Arcanum of Resilience). Épaules : Zandalar Signet of Serenity (alt. Chromatic/Flame Mantle of the Dawn). Dos : Subtlety. Torse : Greater Stats. Poignets : Healing Power (alt. Mana Regeneration, Superior Spirit). Mains : Healing Power. Pieds : Minor Speed (alt. Spirit).

### Consommables soin
- Method : Flask of Distilled Wisdom (alt. Natural Swiftness, Chromatic Resistance), Mageblood Elixir, Elixir of the Sages, Major Mana Potion, potions de protection, Magic Resistance Potion, Nightfin Soup, Runn Tum Tuber Surprise, Brilliant Mana Oil, Demonic Rune, Dark Rune, Juju Ember, Kreeg's Stout Beatdown, Gordok Green Grog.
- Timesaver : Flask of Distilled Wisdom, Greater Mageblood Elixir, Brilliant Mana Oil ≈ 38-40 po le lot (15/12 ; huile introuvable à l'hôtel des ventes).
- Une seule potion par combat [Classic/1S, vu pour le mage].

## 9. Niveau 60 : Ombre PvE

### Builds
- **Raid Timesaver 15/3/33** (15/12) : Discipline Twin Disciplines 5, Silent Resolve 3, Mental Strength 4, Meditation 3 ; Sacré Twilight Focus 3 ; Ombre Shadow Focus 5, Improved Mind Blast 4, Imp. SW:P 2, Shadow Reach 2, Mind Flay 1, Improved Mind Flay 2, Dark Inspiration 5, Vampiric Embrace 1, Shadow Weaving 3, Devouring Contagion 2, Darkness 5, Shadowform 1.
- **Donjon Timesaver 13/0/38** : Discipline Twin Disciplines 5, Silent Resolve 3, Mental Strength 2, Meditation 3 ; Ombre comme le raid + Spirit Tap 5, sans Twilight Focus.
- **Warcraft Tavern 14/3/34** : obligatoires Mind Flay, Improved Mind Flay, Vampiric Embrace, Shadow Weaving, Shadowform. Options : Silence (niche), Inner Focus, Devouring Contagion, Early Demise, Mental Strength, Spirit Tap, Holy Precision (pour Dispel Magic).
- **Method (4/12)** : build général sans répartition chiffrée lisible. Options : Silent Resolve et Meditation (retirables si pas de souci de menace ou de mana), Twilight Focus (« gain de DPS notable » sur les combats à AoE), Shadow Reach 1 point (+1 en option), Silence (raids 10, donjons), Imp. PW:S (si on remplace des soins).

### Rotation (Method, 4/12)
- **Cible unique** :
  1. Mind Blast en pré-incantation.
  2. Shadow Word: Pain s'il reste moins de 3 s.
  3. Devouring Plague.
  4. Mind Blast.
  5. Shadow Word: Death.
  6. Mind Flay.
- **Cleave** : idem, SW:P aussi sur la cible secondaire, Devouring Plague **sur la cible qui va mourir le plus tôt** (Contagion).
- Si un monstre meurt avant de rentabiliser un DoT : Mind Flay et SW:D plutôt que Mind Blast.
- Vampiric Embrace : quand les soins comptent ; pour le DPS seul, après les DoT et quand Mind Blast/SW:D sont en recharge (Method). Warcraft Tavern : VE à 100 % de présence.
- PW:S lançable sans quitter Shadowform (Method). Pas de cooldown de DPS propre (Warcraft Tavern).
- Warcraft Tavern AoE : SW:P sur toutes les cibles (« le plus important »), Mind Blast et SW:D en recharge sous 4 cibles. Ne pas garder la Peste juste pour la propager.

### Stats Ombre
| Source | Ordre |
|---|---|
| Method (4/12) | Toucher (cap) > Dégâts des sorts > Critique > Intelligence > Esprit |
| Timesaver (15/12) | Toucher (17 %) > Critique > Dégâts des sorts/Ombre > Intelligence > Esprit > Endurance |
| Warcraft Tavern | Toucher > Puissance des sorts/Ombre > Critique > Intelligence > Esprit |
- **Plafond de toucher : 17 % contre un boss** [V2 faible] : Timesaver, et l'auteur de Warcraft Tavern en commentaire (« le 1 % de raté incompressible a été retiré en Forever »). Shadow Focus 5/5 donne 5 % : il en reste 12 % à trouver sur l'équipement (Timesaver). Method ne donne pas de chiffre.
- **Le critique vaut plus qu'en Classic** : DoT qui critiquent + Shadowform à +100 % de dégâts critiques (Method).
- Ne pas chercher l'Esprit (Warcraft Tavern).

### Pré-raid BiS Ombre (Method, 4/12)
| Emplacement | Objet | Source |
|---|---|---|
| Tête | Virtuous Cowl | Chaîne T0.5, partie 4 |
| Cou | Nacreous Shell Necklace | Stratholme vivant, Cannonmaster Wiley |
| Épaules | Virtuous Mantle | T0.5, partie 3 |
| Dos | Arcanoweave Cloak | 75 Tarnished Undermine Reals |
| Torse | Robe of Winter Night | Couture (BoE) |
| Poignets | Virtuous Wraps | T0.5, partie 1 |
| Mains | Virtuous Hands | T0.5, partie 2 |
| Taille | Belt of the Archmage | Couture |
| Jambes | Virtuous Leggings | T0.5, partie 3 |
| Pieds | Virtuous Sandals | T0.5, partie 3 |
| Anneaux | **Eye of Orgrimmar** (quête « The Princess Saved », Horde) ; Don Mauricio's Band of Domination (Scholomance, Gandling) | |
| Bijoux | Weakness Analyzer (125 Tarnished Undermine Reals) ; **Eye of the Beast** (quête « For The Horde! ») | |
| Arme 1M | Mindfang | Arathi Basin exalté |
| Main gauche | Tome of Shadow Force | Alterac Valley exalté |
| Arme 2M | Ironbark Staff | Arathi Basin exalté |
- BoE Ombre (Felcloth Gloves + Belt of the Archmage) : ~505-622 po selon région (Timesaver, 15/12).
- Nouveaux épiques prometteurs (Timesaver, score de stats, **pas garanti**) : Moonwake Bands, Leggings of Overwhelming Power, Mirewoven Mitts, Shriekstep Slippers, Astral Veil, King's Covenant, Dreamless Sky Epaulets, Shawl of the Seventh Vision, Dream's Divide.
- BiS de raid et sets : « en cours » chez Method.

### Enchantements et consommables Ombre (Method, « en cours », bêta et datamining)
- Enchantements : 2M Mighty Spell Power ou 1M Revelation ; tête et jambes Arcanum of Focus ; épaules Chromatic Mantle of the Dawn ; dos Greater Resistance ou Subtlety ; torse Greater Stats ou Mystic Rugged Armor Kit ; poignets Greater Spellpower ; pieds Speed ; collier Spell Power.
- Consommables : Flask of Supreme Power ; Cerebral Cortex Compound (Terres foudroyées) ; Greater Arcane Elixir, Elixir of Shadow Power, Greater Mageblood Elixir ; Elixir of Greater Fortitude ; Major Spellblasting Potion, Major Mana Potion, Potion of Elemental Purging, Dragonfire Potion ; potions de protection, Free Action, Limited Invulnerability ; Baked Salmon, Lobster Stew ; Wizard Oil.
- Lot minimal Timesaver (Elixir of Shadow Power + Wizard Oil + Major Mana Potion) : ~4,7-5 po.
- Métiers Ombre : Ingénierie (raid), Couture (BoP possibles) [Method] ; Warcraft Tavern : Couture, Enchantement, Ingénierie.
- Apport au raid : Fortitude, Divine Spirit, Shadow Protection, Fear Ward, Dark Inspiration (mana du groupe), soins de VE. Faiblesse : DPS possiblement bas « selon l'équilibrage » (Method).

## 10. PvP (Ombre surtout)

- Timesaver : Discipline A, Sacré A, Ombre A en PvP (Ombre S → A le 8/12).
- **Build Timesaver 18/0/33** (5/12) : Discipline Twin Disciplines 5, Silent Resolve 3, Mental Strength 3, Martyrdom 2, Mental Agility 3, Inner Focus 1, Meditation 1 ; Ombre Shadow Focus 3, Blackout 5, Improved Mind Blast 3, Imp. SW:P 2, Shadow Reach 2, Improved Psychic Scream 2, Mind Flay 1, Dark Inspiration 1, Vampiric Embrace 1, Shadow Weaving 3, Silence 1, Devouring Contagion 1, Early Demise 2, Darkness 5, Shadowform 1.
- Variante 14/3/34 (Twilight Focus 3 pour résister au recul).
- Champs de bataille : milieu de carte, **ne pas porter le drapeau** (pas de mobilité). VE sur la cible, Silence sur le soigneur ennemi au moment du kill, Dispel Magic dans les deux sens.
- Duels : Psychic Scream + étourdissements de Blackout ; contre un mage Givre, dissiper Frost Nova sur soi ; Inner Focus sur le gros sort ; **SW:D seulement s'il tue** (sinon -30 % PV).
- Raciaux utiles : Will of the Forsaken (retire peur/charme/sommeil), Hex of Weakness (-20 % de soins reçus), Shadowguard, Chastise, Confounding Flash, Feedback (« peu d'impact » selon Warcraft Tavern).
- Équipement le plus porté en PvP (Timesaver) : Spellweaver's Turban, Nacreous Shell Necklace, Premier Satin Shoulderpads, Arcanoweave Cloak, Robe of Winter Night, Virtuous Wraps, Felcloth Gloves, Virtuous Cord, Leggings of Torment, Virtuous Slippers, Eye of Orgrimmar, Don Mauricio's Band, Weakness Analyzer, Eye of the Beast, Scepter of the Unholy, Tome of Shadow Force, Ritssyn's Wand of Bad Mojo.
- Peu de données PvP Sacré/Discipline : **non vérifié** au-delà de la note.

## 11. Macros

Sources : Timesaver (5/12), Method Ombre (4/12), modèles génériques de l'addon ForeverGuides.

```
#showtooltip Power Word: Shield
/cast [@mouseover,help,nodead][@player] Power Word: Shield
```
(Method : bouclier sur la souris, sinon sur soi.)

```
#showtooltip Flash Heal
/cancelaura Shadowform
/cast [@mouseover,help,nodead][] Flash Heal
```
(Timesaver : sort de Shadowform pour soigner. Pensez au coût pour revenir en forme.)

```
#showtooltip Penance
/cast [@mouseover,exists,nodead][] Penance
```
(Soin sur un allié ou dégâts sur un ennemi sous la souris.)

```
#showtooltip Prayer of Mending
/cast [@mouseover,help,nodead][] Prayer of Mending
```

```
#showtooltip Dispel Magic
/cast [mod:shift,@player][@mouseover,exists,nodead][] Dispel Magic
```

```
#showtooltip Silence
/stopcasting
/cast [@focus,harm,nodead][] Silence
```

```
#showtooltip Shadow Word: Pain
/cast [@mouseover,harm,nodead][] Shadow Word: Pain
```

```
#showtooltip Fear Ward
/cast [mod:shift,@player][@mouseover,help,nodead][] Fear Ward
```

```
#showtooltip Power Infusion
/cast [mod:shift,@player][@mouseover,help,nodead][] Power Infusion
```

```
#showtooltip
/cast Inner Focus
/use 13
/use 14
/cast [harm] Mind Blast; Greater Heal
```

```
#showtooltip Fade
/stopcasting
/cast Fade
```

```
#showtooltip
/cast [mod:shift] Divine Spirit; [mod:alt] Shadow Protection; Power Word: Fortitude
```
(Un seul bouton pour les trois buffs.)

- Autres de Timesaver : Abolish Disease, Mind Control et Shackle Undead sur focus, SW:D sur focus, Dispel Magic sur focus, Psychic Scream avec /stopcasting, Levitate (Maj = soi).
- Modèles ForeverGuides : rang bas avec Maj (`/cast [mod:shift] <rang bas>; <rang max>`), baguette sans couper (`/cast !Shoot`), soin Alt = soi.
- Annuler un soin inutile (Method) : touche avec `/stopcasting`, ou un léger pas.
- Activer le soin sur la souris : Options > Combat ; Click Casting dans les raccourcis (Warcraft Tavern).
- Addons cités par Method : Leatrix Plus, Forever Auras (fork de WeakAuras pour Forever).

## 12. Farm d'or adapté au prêtre

**Aucune source dédiée au farm d'or du prêtre n'a été trouvée.** Ce qui suit est **[D]**, construit à partir des mécaniques vérifiées.
- **Ombre au 40+** : Shadowform (-50 % de mana) + Devouring Contagion (la Peste saute d'un monstre mort au suivant) + SW:P multi-cibles = farm de petits groupes de monstres humanoïdes (tissu) ou de mobs à composants. Tuer la cible sous Peste en premier.
- **Limite** : les monstres extérieurs font **+20 % de dégâts** depuis le 1/12 et le prêtre n'a ni AoE forte ni mobilité : pas de gros pulls façon mage.
- **Donjons en solo** : 5 instances par heure (20/11) ; aucune méthode prêtre vérifiée.
- **Métiers** :
  - Enchantement : baguettes à vendre au lancement des serveurs (Method), désenchantement.
  - Couture : Robe of Winter Night, Belt of the Archmage, Felcloth Gloves, Mooncloth Circlet/Shoulders, Truefaith Vestments (BoP) sont des pièces pré-raid recherchées (Method, Timesaver). Leur rentabilité n'est pas vérifiée.
  - Herboristerie et Alchimie recommandées pour le soin (Method Sacré).
- **Monnaie Undermine** : certaines pièces BiS s'achètent en Tarnished Undermine Reals (Arcanoweave Cloak 75, Weakness Analyzer 125, Penitent's Cinch).
- Les quêtes de niveau 48+ donnent de l'or en plus (hotfix 10/11).

## 13. Pièges et conseils pratiques

- **Ne pas conseiller** :
  - Le build Ombre 5/0/46 de Classic ou Improved Fade, Shadow Affinity, Force of Will, Unbreakable Will, Improved Vampiric Embrace : ces talents n'existent plus.
  - Lightwell comme talent, ou Divine Spirit comme talent : ce sont des sorts de maître.
  - « Fear Ward = Nain » ou « Devouring Plague = Mort-vivant » : tous les prêtres les ont au 20.
  - Desperate Prayer pour un Humain : en Forever, l'Humain a **Divine Grace** (Desperate Prayer est nain seulement).
  - Elune's Grace « 20 % » : c'est 50 % en Forever.
  - Les chiffres de VE « 20 % » des textes de l'addon : 10 % depuis le 16/11.
  - Les chiffres de bêta de SW:D (10 % de contrecoup, 15 s) : c'est 30 % et 18 s.
- **SW:D** : ne l'utiliser que pour achever (sous 20 % avec Early Demise) ; un échec coûte 30 % des PV.
- **Mind Flay** : le canaliser jusqu'au bout (les derniers ticks font le plus de dégâts).
- **Shadowform** : pas de soins. PW:S, Fear Ward, Chastise, Confounding Flash restent lançables.
- **Soin** : pas de Renew/PW:S avant le pull (menace). Alterner les soins (Litany of Light). Annuler les soins inutiles.
- **Psychic Scream** peut attirer d'autres monstres ; **Shackle Undead** casse si la cible prend des dégâts (Warcraft Tavern).
- **Arme** : principale source de puissance des sorts ; l'améliorer souvent et former la compétence d'arme avant d'en changer de type (Warcraft Tavern). Armes : dagues, masses 1M, bâtons, baguettes. Pas de bouclier.
- **Hâte** : aide peu le prêtre (Warcraft Tavern) ; ne pas la privilégier.
- **Retouches du 12/12** : vérifier en jeu (infobulle de Soul Warding : 15 % ou 60 % ?) avant d'affirmer qu'elles sont actives.

## 14. Noms français (non vérifiés)

Noms du client Classic/WotLK donnés **de mémoire, aucune source FR lue cette session**. À confirmer avant de les présenter comme sûrs.

| Anglais | Français (Classic/WotLK, mémoire) |
|---|---|
| Power Word: Shield / Fortitude | Mot de pouvoir : Bouclier / Robustesse |
| Shadow Word: Pain / Death | Mot de l'ombre : Douleur / Mort |
| Smite, Holy Fire, Holy Nova | Châtiment, Flammes sacrées, Nova sacrée |
| Mind Blast, Mind Flay, Shadowform | Attaque mentale, Fouet mental, Forme d'Ombre |
| Vampiric Embrace, Power Infusion | Étreinte vampirique, Infusion de puissance |
| Lesser Heal, Heal, Greater Heal, Flash Heal | Soins inférieurs, Soins, Soins supérieurs, Soins rapides |
| Renew, Prayer of Healing | Rénovation, Prière de soins |
| Penance, Prayer of Mending, Divine Aegis | Pénitence, Prière de guérison, Égide divine |
| Devouring Plague, Divine Spirit, Psychic Scream | Peste dévorante, Esprit divin, Cri psychique |
- FR non trouvé (sorts propres à Forever) : Holy Binding, Devouring Contagion, Early Demise, Twin Disciplines, Power in Light, Holy Precision, Litany of Light, Dark Inspiration, Improved Mind Flay, Divine Grace, Chastise (Forever), Contingency Plan, Confounding Flash, Dark Sacrifice.

## 15. Contradictions et points non vérifiés

- **Retouches du 12/12** (Soul Warding 60 %, Penance soins x2, Power Infusion sur soi + PW:S) : annoncées pour le 15/12, **absentes du post de hotfix au 14/12** ; Wowhead affiche encore Soul Warding à -15 %. Timesaver Discipline écrit à tort que « PW:S ne profite plus de PI » ; Blizzard dit l'inverse (PW:S **profite** de PI).
> ⚠ Hotfix du 15/12 : les retouches sont confirmées dans le post officiel du 15/12 (Soul Warding 60 %, Penance +100 %, Power Infusion sur soi, PW:S profite de PI). Le point « absentes du post du 14/12 » est résolu.
- **Improved Mind Flay** : hotfix 7/12 « 18/25 % par tick suivant » ; Wowhead (valeurs de rang 18 et 35) et Metabot (« 35 % ») donnent 35 % au rang 2. Le texte de l'addon (24/11) parle encore de 10/20 % avec portée et ralentissement. Timesaver relève la même incohérence.
- **Devouring Contagion** : « saute sur un ennemi proche » (addon, Blizzard) contre « se propage à 2 ennemis » (Metabot). Wowhead a un 3e effet de valeur 2, sans explication.
- **Power in Light** : bonus contre la cible sous Holy Fire (addon, Blizzard) ou « Holy Fire ou SW:P » (Metabot).
- **Valeurs de Penance rang 1** : 42 dégâts / 126 soins (Metabot) contre 81 / 184 dans le texte du talent de l'addon (probablement affiché pour un autre niveau ou rang).
- **Lightwell** : sort de maître (Metabot) ; niveau 40 ou 50 selon le fichier de l'addon ; aucun guide ne s'en sert.
- **Liste d'apprentissage de l'addon** (14/11) : elle marque encore Fear Ward « Nain », Devouring Plague « Mort-vivant », Desperate Prayer « Nain et Humain » et Divine Spirit au 40 : vestiges Classic contredits par Blizzard, warcraft.wiki, Warcraft Tavern et le catalogue de sorts du même addon.
- **Divine Grace / Contingency Plan** : recharge 5 min (Blizzard bêta) contre 10 min (Metabot, Wowhead, Conquestcapped).
- **Holy Binding / Binding Heal** : la bêta annonçait Binding Heal (soin double à 1,5 s) ; en jeu c'est Holy Binding (passif). Renewed Hope cite encore « Binding Heal » dans son texte. Le correctif du 7/12 sur des « talents de début de développement » ne précise pas lesquels.
- **Ordres de stats** : voir tableaux §8 et §9.
- **Plafond de toucher 17 %** : seulement Timesaver et un commentaire d'auteur Warcraft Tavern.
- **Touch of the Grave** : 5 % de chance, jusqu'à 5 % des PV (données forever-guides) ; la fiche mage cite d'autres valeurs (20 % ou 30 %, recharge 15 s, Method/Gamingcy) : non tranché.
- **Warcraft Tavern leveling** écrit pour la bêta 1-30 ; ses niveaux de talents (« Binding Heal 25 ») sont périmés.
- Non trouvés : coût total de formation, classement réel des soigneurs et DPS au 60, BiS de raid, guide de farm d'or prêtre, noms FR sourcés, détail PvP Sacré/Discipline.

## 16. URL consultées (date vue sur la page)

- https://us.forums.blizzard.com/en/wow/t/2403040 : post « WoW: Forever Hotfixes », sections du 5/11 au 14/12, lu le 15/12
- https://us.forums.blizzard.com/en/wow/t/2403040/20 : hotfix du 7/12 (posté le 8/12)
- https://us.forums.blizzard.com/en/wow/p/31138095 : hotfix du 1/12
- https://us.forums.blizzard.com/en/wow/p/31293259 : hotfix du 11/12 (posté le 12/12)
- https://eu.forums.blizzard.com/en/wow/t/639885/14 : hotfix du 23/11
- https://worldofwarcraft.blizzard.com/en-us/news/24301514/world-of-warcraft-forever-class-deep-dives-priest-and-warrior : 30/09 (bêta)
- https://www.warcrafttavern.com/forever/news/healer-tuning-warrior-buffs-coming-to-wow-forever/ : 12/12
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12
- https://www.warcrafttavern.com/forever/news/class-fixes-tastyfish-schools-wow-forever-hotfixes-for-december-3/ : 4/12 (rien pour le prêtre)
- https://www.warcrafttavern.com/forever/guides/priest/ : sans date
- https://www.warcrafttavern.com/forever/guides/priest-leveling/ : sans date (bêta 1-30)
- https://www.warcrafttavern.com/forever/guides/discipline-priest/ : sans date (« October 15 patch »)
- https://www.warcrafttavern.com/forever/guides/holy-priest/ : sans date
- https://www.warcrafttavern.com/forever/guides/shadow-priest/ : sans date (« October 15 patch »)
- https://metabot.gg/en/wow-forever/changes/priest : client 1.60.1.71346, sans date
- https://warcraft.wiki.gg/wiki/Priest_abilities_(Forever) : modifiée le 3/11
- https://warcraft.wiki.gg/wiki/Priest_racial_abilities : modifiée le 16/10 (ne distingue pas Classic/Forever)
- https://www.method.gg/wow-forever/wow-forever-priest-leveling-guide-and-talents : 5/12
- https://www.method.gg/wow-forever/class-guides/shadow-priest (et /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables, /races-professions-and-other, /interface-addons-and-macros) : 4/12
- https://www.method.gg/wow-forever/class-guides/holy-priest (et /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 2/12
- https://www.method.gg/wow-forever/class-guides/discipline-priest : 404
- https://timesaver.gg/guides/wow-forever/priest : 8/12, vérifié le 15/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/discipline : 15/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/holy : 15/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/shadow : 15/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/shadow/pvp : 12/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/leveling : 8/12 (vendeur)
- https://timesaver.gg/guides/wow-forever/priest/macros : 5/12 (vendeur)
- https://conquestcapped.com/guides/wow-forever/priest-class-quests/ : 26/11 (vendeur)
- https://conquestcapped.com/guides/wow-forever/wow-forever-priest-racials/ : 26/11 (vendeur)
- Wowhead Forever, fiches de sorts lues le 15/12 : spell=1316995, 1328569, 1326159, 1309636, 1277328, 1277640, 10060, 15286, 18807, 19280, 1277335, 1240827, 10901, 402000, 1225139, 1309950
- Données locales : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\TalentTrees.lua` (24/11), `Spells_PRIEST.lua` (13/11), `Abilities_PRIEST.lua` (14/11), `RaceInfo.lua`, `RaceClasses.lua`, `Trainers.lua`, `Macros.lua`
- Bloqués : mobalytics.gg/wow-forever/* (403), icy-veins.com/wow-forever/* (non lu, 403 habituel), destructoid.com (403), wowhead.com/fr/forever/* (404), kami-labs prêtre (404)
