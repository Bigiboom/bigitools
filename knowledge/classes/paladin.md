# Paladin : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Le paladin est la classe la plus refondue : Frappe sacrée et Sceau de fureur dès le niveau 6-10, Consécration à 4 cibles pour tous au 20, le Jugement ne consomme plus le sceau, bénédictions d'1 h, Bénédiction du sanctuaire supprimée, arbres de talents réécrits. **Côté Horde, le paladin existe : Mort-vivant uniquement.** Ne réponds jamais de mémoire Classic sur les talents, les valeurs ou les builds. Si un point manque ici, dis « non vérifié pour Forever ». Pour le farm AoE du paladin, renvoie à `knowledge\farm-aoe.md` (section 3), ne le refais pas.

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie le 4/11/2026, niveau max 60, 51 points de talent, premier point au niveau 10).
- Légende : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit · **[Classic]** info Classic non confirmée pour Forever · **[client]** lu dans les données du client extraites par l'addon ForeverGuides (voir plus bas).
- **Noms français** : ceux des nouveaux sorts et talents viennent de l'article officiel Blizzard en français (ou de Kami-labs quand c'est indiqué). Ceux des sorts anciens (Marteau de la justice, Bénédiction de puissance, Aura de dévotion, Renvoi des morts-vivants…) sont les noms de Classic en français, **non revérifiés dans le client Forever** [Classic].
- **Données locales lues** (addon ForeverGuides, `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\`) :
  - `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\TalentTrees.lua` : arbres de talents du client, données du 24/11/2026 (rangs, points requis, prérequis, textes). Certains textes ne sont qu'un nom (pas de valeur).
  - `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Spells_PALADIN.lua` : catalogue des sorts par rang avec ID et niveau, données du 13/11/2026.
  - `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\RaceClasses.lua` et `RaceInfo.lua` : combinaisons race/classe (Mort-vivant paladin = nouveau).
  - `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Macros.lua` et `Mounts.lua`.
  - Limite : le fichier des maîtres de classe de l'addon est basé sur Classic 1.12 et dit lui-même « maître Forever (Horde) non confirmé ».
- **Hotfixes et annonces pris en compte** (détail en section 2) : 9, 10, 11, 13, 19 et 25/11 ; 1/12 (général) ; 3/12 (posté le 4/12) ; réglages annoncés le 4/12 et appliqués le 7/12 ; 8/12 ; 11/12 (posté le 12/12, rien pour le paladin) ; réglages des soigneurs annoncés le 12/12 **pour la maintenance du 15/12** (mise en ligne non confirmée au moment de la rédaction). Rien trouvé d'autre pour les 14-15/12.
- **Sources inaccessibles** : Icy Veins (403 : seuls des extraits de recherche ont été lus), Wowhead (non tenté pour les fiches de sorts, 403 habituel). Les sous-pages « talents » de Method ne donnent **pas** les points exacts.
- **Budget de recherche web épuisé en fin de travail** : la partie JcJ et quelques valeurs (Bouclier divin, Frappe sacrée) n'ont pas pu être recoupées davantage.
- **Guides lus et leur date** :
  - Blizzard, « Class Deep Dives — Paladin » : 15/10 (bêta, valeurs parfois dépassées).
  - Warcraft Tavern, « All Changes to Paladins » : 21/9 (bêta). « Seal Twisting & Shockadins » : 15/10 (bêta). Guide leveling : sans date, écrit pour la bêta niveau 30.
  - Metabot, comparatif Forever/Classic extrait du client 1.60.1.71346 (sans date).
  - warcraft.wiki.gg « Paladin abilities (Forever) » : modifiée le 19/11.
  - Method : leveling 14/11 ; Vindicte 9/11 ; Sacré 30/11 ; Protection 1/12.
  - Timesaver.gg (vend des boosts et de l'or : prudence) : paladin 4/12 (vérifié 9/12) ; Vindicte et Sacré 15/12 (vérifiés 12/12) ; races 9/12 ; macros 5/12 ; tier-list JcJ 15/12.
  - Conquestcapped (vend de l'or : prudence), quêtes de classe : 27/11.
  - Hotfixly (compilation des hotfixes paladin) : jusqu'au 8/12.
  - Kami-labs (FR) : build Vindicte (14/9, contenu mêlé de données plus récentes).
  - Gamewave (FR) : Cape de la tempête divine, 12/10 (bêta).
- **Guides périmés** : tout texte d'avant le 4/11 (bêta) peut être faux (ex. Rempart de templier à 21 points, Bouclier sacré qui exige le Rempart, Champion de la Lumière à 30 %). Tout guide d'avant le 7/12 ignore la menace de Fureur vertueuse à 80 % et le Sceau de fureur à 100 % d'absorption.

## 1. Pièges Forever vs Classic (section la plus importante)

### Races et faction
- **Le paladin est jouable côté Horde, uniquement en Mort-vivant (Forsaken)** **[V2]** (données client ForeverGuides, Metabot, Warcraft Tavern, Timesaver, Method).
  - Alliance : Humain et Nain. **Pas** de Gnome, Elfe de la nuit, High Order Skyborne.
  - Horde : Mort-vivant seulement. **Pas** d'Orc, Tauren, Troll, Windshaper Skyborne. Il n'y a pas d'Elfe de sang dans Forever.
  - Le Mort-vivant paladin a son propre fief : **Bandarion Keep**, dans le Bois des Murmures (Whispering Wood, FR non trouvé), clairières de Tirisfal **[V2]** (Warcraft Tavern, Conquestcapped, addon).
  - Il n'y a **pas** de maître paladin à Orgrimmar ni aux Pitons-du-Tonnerre **[1S wiki]**.

### Sorts ajoutés ou rendus de base
- **Frappe sacrée** (Holy Strike, ID 679) **[V2]** : sort de maître appris au **niveau 6**, 8 rangs (6, 12, 20, 28, 36, 44, 52, 60) **[client]**.
  - Instantané, dégâts Sacré (ignore l'armure) basés sur l'arme.
  - Rang 8 : 50 % des dégâts de l'arme + 81 à 105 Sacré, 20 mana, **recharge 10 s** [1S Metabot, client 1.60.1]. La bêta donnait 12 s et d'autres valeurs [≠, voir §13].
  - C'est le bouton principal de toutes les spés, avec le Jugement.
- **Sceau de fureur** (Seal of Fury, ID 1311649) **[V2]** : sceau de tank, appris au **niveau 10**, 7 rangs (10, 18, 26, 34, 42, 50, 58) **[client]**.
  - Chaque coup de mêlée ajoute des dégâts Sacré fixes. Avec un bouclier, ces dégâts se transforment en bouclier d'absorption (non cumulable).
  - Son Jugement (« Jugement de fureur ») inflige des dégâts Sacré et **provoque** la cible (c'est la provocation du paladin), à 10 m de portée.
  - Rang 7 : +29 Sacré par coup ; Jugement 120 à 130 Sacré, provocation 3 s ; 200 mana [1S Metabot]. Method confirme une « fixation de 3 s » [V2 pour les 3 s].
  - **7/12** : dégâts du sceau, de son Jugement et de Bouclier sacré −18 % environ ; l'absorption passe de **50 % à 100 %** des dégâts infligés [V2 : forum Blizzard + Warcraft Tavern + hotfixly].
- **Consécration** (Consecration, ID 26573) **[V2]** : apprise par **tous** les paladins au **niveau 20** (plus un talent). Rangs 20, 30, 40, 50, 60 **[client + Timesaver]**.
  - **Limitée à 4 cibles** : dégâts modérés aux 4 premiers ennemis entrés dans la zone, très faibles sur les autres.
  - Rang 5 (ID 20924) : 312 dégâts en 8 s sur les 4 premières cibles, 96 sur les autres (Classic : 384 sur toutes). 9,5 % de puissance des sorts par tick (Classic 4,2 %), seule la part « 4 premières cibles » semble profiter de la puissance des sorts **[V2 : Blizzard, Warcraft Tavern, Metabot]**.
  - Hotfix du 9/11 : les ennemis dans la Consécration ne perdent plus le bonus de dégâts après la disparition d'autres ennemis [1S hotfixly].
  - Détail farm : voir `knowledge\farm-aoe.md`, section 3.
- **Bénédiction des rois** (Blessing of Kings, ID 20217) **[V2]** : n'est plus un talent, sort de maître au **niveau 20**. Grande Bénédiction des rois au 60.
- **Voix de la vérité** (Voice of Truth, ID 1310897) **[V2 : client + Metabot]** : sort au niveau 20. Immunité au silence et aux interruptions pendant 6 s, recharge 3 min. La bêta en faisait un talent Sacré : ce n'est plus le cas.
- **Monture du 40 Horde** : Summon Warhorse version Forsaken (ID 1279399, cheval squelette) ; **Summon Forsaken Charger** (ID 1296534) au 60 [V2 : client + Conquestcapped + wiki].

### Supprimé
- **Bénédiction du sanctuaire** (Blessing of Sanctuary) et sa version Grande **[V2 : Blizzard, Metabot, pcgames via fiche farm]**.
- **Bénédiction de lumière** et **Bénédiction de salut** (Salvation), et leurs versions Grandes : absentes des sorts de maître [V2 : Metabot + catalogue client sans ces sorts]. Blizzard (bêta) annonçait un « Salut » hors bénédiction et un « Salut collectif » (Mass Salvation) « pas encore en jeu » : **non trouvé en jeu** [≠].
- **Aura de sainteté** (Sanctity Aura) **[V2]**.
- Talents supprimés **[V2 Blizzard + Metabot]** : Aura de concentration améliorée, Aura de dévotion améliorée, Bénédiction de puissance améliorée, Bénédiction de sagesse améliorée (bonus rendu de base), Sceau du Croisé amélioré (bonus rendu de base), Aura de vindicte améliorée (bonus rendu de base), Imposition des mains améliorée, Jugement durable, Spécialisation Arme à une main (remplacée par Credo de fer).
- **Alternance des sceaux** (seal twisting) de base : supprimée. Elle revient seulement via le talent final de Vindicte, **Courroux descellé** **[V2]**.

### Changements de base qui piègent
- **Le Jugement ne consomme plus le sceau** **[V2]**. On garde le même sceau et on juge à chaque recharge.
  - Il est hors temps global [1S Method leveling].
  - Depuis le 11/11, le Jugement compte comme une **attaque à distance** (toucher à distance, ne déclenche plus les effets de mêlée) [1S hotfixly, d'après le post Blizzard]. Le 13/11, le Jugement d'autorité redéclenche les effets au toucher.
  - Les débuffs de Jugement (sauf Justice) durent **40 s** (10 s en Classic) [1S Warcraft Tavern, bêta]. Depuis le 25/11, les attaques les rafraîchissent quand il reste moins de 20 s [V2 : hotfixly + extrait du post Blizzard].
  - Jugement du Croisé : +15 % de base (ancien talent rendu de base) [1S Warcraft Tavern].
- **Bénédictions de 5 min et Grandes bénédictions : 1 h** **[V2 : Warcraft Tavern + Metabot]**.
  - Bénédiction de puissance rang 7 : **133 PA** (185 en Classic, 218 avec le talent). Nerf d'environ 39 % [V2 : Warcraft Tavern + Metabot].
  - Bénédiction de sagesse rang 6 : **40 mana / 5 s** (+20 % de base, ancien talent intégré) [V2].
- **Auras de résistance** (feu, givre, ombre) : touchent **tout le raid** à 30 m [V2]. Les autres auras restent au groupe.
- **Aura de vindicte : +50 % de dégâts de base** [V2]. Elle monte avec la puissance des sorts selon la fiche farm [1S].
- **Fureur vertueuse** (Righteous Fury) :
  - Apprise au **niveau 10** [V2 : client + Metabot + Method] (16 selon le guide bêta de Warcraft Tavern [≠]).
  - Bonus de menace : **80 %** depuis le 7/12 (33 % avant) [V2 : forum Blizzard + Warcraft Tavern].
- **Imposition des mains** (Lay on Hands) : recharge **20 min** au lieu d'1 h [V2]. Metabot indique aussi « rend 550 mana, draine le reste » [1S, formulation floue].
- **Bouclier divin** (Divine Shield) : version WotLK, **−50 % de dégâts infligés** pendant l'effet (Classic : −100 % de vitesse d'attaque) [1S Warcraft Tavern, bêta]. Gros nerf en JcJ.
- **Colère divine** (Holy Wrath) : étourdit morts-vivants et démons 2 s [1S Warcraft Tavern, bêta].
- **Valeurs de base réduites** (ratios inchangés) : Exorcisme, Lumière sacrée, Éclair lumineux, Marteau de courroux, Jugement d'autorité. Sceau de piété légèrement augmenté [1S Warcraft Tavern ; Metabot confirme −6 % sur Exorcisme et Marteau de courroux].
- **Exorcisme** : peut critiquer depuis le 25/11 (bug corrigé) [V2].
- **Hotfix général du 1/12 (toutes classes)** [V2] : 1 Endurance au-delà de 20 = 15 PV (10 avant) ; nourriture, bandages, potions de soin +25 % ; boissons +25 % de mana ; **monstres extérieurs +20 % de dégâts** ; donjons 50+ : +10 %.
- **Double spécialisation** : niveau 40, 50 po chez un maître paladin [1S Method].
- **Mailles dès le niveau 1, plaques au 40** (maître de classe) [client].

### Talents : ce qui a changé (détail en §3)
- Arbres de 7 rangées, talent final à 31 points (Vigile de Lumière, Serment du bouclier, Courroux descellé) [client].
- **Horion sacré** (Holy Shock) : talent à **21 points** (31 en Classic), recharge **10 s** (30 s en Classic) [V2].
- **Rempart de templier** (Templar's Bulwark) : talent à **11 points** dans le client (la bêta le mettait à 21) [V2 : client + ordre Timesaver].
- **Bouclier sacré** (Holy Shield) : talent à 21 points. **Dans le client, il n'exige plus le Rempart de templier** (la bêta et la fiche farm disent le contraire) [≠, voir §13].
- **Sceau d'autorité** (Seal of Command) : talent Vindicte à 11 points (31 en Classic) [V2].

## 2. Hotfixes et réglages paladin (journal complet trouvé)

| Date | Changement | Source |
|---|---|---|
| 6/11 | Quête « Rediscovering the Light » : on pouvait parfois ne pas soigner les PNJ (corrigé) | [1S wiki] |
| 9/11 | Consécration : les ennemis dedans ne perdent plus le bonus de dégâts. Gestionnaire de recharges : sceaux affichés correctement | [1S hotfixly] |
| 10/11 | Redoute visible dans le gestionnaire de recharges | [1S hotfixly] |
| 11/11 | Jugement = attaque à distance. « Unsealed Fury » (Courroux descellé) ne crée plus d'écho sur les attaques de Totem Furie-des-vents | [V2 : hotfixly + extrait forum] |
| 13/11 | Jugement d'autorité : déclenche les effets au toucher, compte comme attaque de mêlée | [1S hotfixly] |
| 19/11 | **Spécialisation Arme à deux mains augmente TOUS les dégâts Sacré** avec une arme à deux mains | [V2 : wow.gg + GameLeap + Icy Veins] |
| 25/11 | Jugements rafraîchis par les attaques sous 20 s. Exorcisme peut critiquer. **Oath of Light dure 60 min**. Charger : donne aussi la monte Compagnon | [V2] |
| 1/12 | Général : Endurance 15 PV/point, soins consommables +25 %, monstres extérieurs +20 % de dégâts | [V2 forum Blizzard] |
| 3/12 (posté 4/12) | Œil pour œil frappe l'attaquant et non la cible actuelle ; ne se déclenche plus sur un soin critique sur la durée. Jugement sanctifié ne rend plus trop de mana avec Bénédiction | [V2 forum Blizzard + hotfixly] |
| 4/12 annoncé, 7/12 appliqué | Fureur vertueuse : menace **80 %** (33 %). Sceau de fureur, Jugement de fureur, Bouclier sacré : **−18 %** de dégâts. Sceau de fureur : absorption **100 %** (50 %). Fureur vertueuse améliorée : **4/8/12 %** de dégâts subis en moins (3/6/9 %). Horion sacré : soin de base **+20 %**. Oath of Light : **+50 %** environ | [V2 forum Blizzard 7/12 + Warcraft Tavern + hotfixly] |
| 8/12 | Paladins qui n'apprenaient pas la monte Apprenti avec la monture de classe du 40 : la monter après les quêtes donne la compétence | [1S hotfixly] |
| 11/12 (posté 12/12) | Rien pour le paladin (boucliers de mage, prêtre, démoniste) | [V2] |
| 12/12 annoncé, **maintenance du 15/12** | **Horion sacré : soin de base +100 %**. **Oath of Light** : bonus à Horion sacré 600 au 60 (345 avant, +74 %), bonus à Éclair lumineux 350 (175, +100 %), **plus de coût en mana**. **Imprégnation de lumière** : plus de charges, −1 s sur Lumière sacrée pendant toute la durée de 15 s. **Éblouissement** : rend **70 %** du coût de base (50 %). **Vigile de Lumière** : −20 % de mana | [V2 : Warcraft Tavern + Icy Veins + Kami-labs (extraits)]. **Mise en ligne non confirmée** |

> ⚠ Hotfix du 15/12 : mise en ligne confirmée par le post officiel, valeurs identiques à la ligne ci-dessus (Horion sacré +100 % ; Oath of Light : bonus à Horion sacré +74 % = 600 au 60 (345), bonus à Éclair lumineux +100 % = 350 (175), plus de mana ; Imprégnation de lumière sans charges, −1 s sur Lumière sacrée pendant 15 s ; Éblouissement 70 % ; Vigile de Lumière −20 % de mana).

- Rien sur Consécration, Rétribution (Reckoning), Bouclier divin ou Frappe sacrée dans les hotfixes trouvés.

## 3. Talents Forever (arbres complets du client)

Source principale : arbres du client 1.60.1 (ForeverGuides, 24/11) **[client]**, valeurs complétées par Metabot (client 1.60.1.71346) et Blizzard. Noms FR : article officiel Blizzard en français (news.blizzard.com/fr-fr/article/24302099), sinon « FR non trouvé ». « Pts » = points requis dans l'arbre.

### Sacré (Holy) : 17 talents
| Pts | Talent (EN / FR) | Rangs | Effet au rang max |
|---|---|---|---|
| 0 | Spiritual Focus / Focalisation spirituelle | 5 | Réduit le recul des sorts (valeur non affichée) ; s'applique aussi à Vigile de Lumière [1S Blizzard] |
| 0 | Divine Strength / Force divine [client] | 5 | +10 % de Force |
| 5 | Healing Light / Lumière réparatrice | 3 | +12 % aux soins de Lumière sacrée, Éclair lumineux et Horion sacré |
| 5 | Reverence / Révérence | 2 | 30 % de la régénération de mana continue pendant l'incantation [V2 Blizzard + Metabot] |
| 5 | Improved Seals / Sceaux améliorés | 5 | Améliore **tous** les sceaux et jugements (valeur non trouvée) |
| 5 | Purifying Power / Puissance purificatrice | 2 | Épuration et Purification −20 % de mana ; recharge d'Exorcisme et Colère divine −33 % |
| 10 | Divine Favor / Faveur divine | 1 | Prochain Éclair lumineux, Lumière sacrée ou Horion sacré : 100 % de critique |
| 10 | Illumination / Éblouissement | 5 | Critique de soin (y compris Vigile de Lumière) : rend 50 % du coût de base (**70 % à partir du 15/12**). Exige Révérence 2/2 |
| 10 | Holy Conduit / Conduit sacré | 2 | Consécration, Colère divine, Exorcisme, Marteau de courroux : −40 % de mana |
| 15 | Divine Precision / Précision divine | 2 | +8 % de toucher des sorts Sacré, −20 % de durée des silences [1S Metabot ; la bêta disait 18 % ≠] |
| 15 | Infusion of Light / Imprégnation de lumière | 2 | Critique d'Horion sacré ou d'Éclair lumineux : prochaine Lumière sacrée −1 s d'incantation dans les 15 s (15/12 : plus de charges) |
| 15 | Oath of Light / Serment de lumière [client] | 1 | Serment d'1 h sur un allié : augmente les soins reçus de vos Lumière sacrée, Éclair lumineux et Horion sacré. Remplace Bénédiction de sagesse améliorée. Voir §2 pour les valeurs |
| 20 | Consecrated Ground / Terre consacrée | 2 | Sorts Sacré +10 % de dégâts sur les 4 premiers ennemis entrés dans votre Consécration |
| 20 | Holy Shock / Horion sacré | 1 | Rang 1 (niveau 30) : 129-139 dégâts ou 132-142 soins, 160 mana, 20 m [1S Metabot]. Rang 4 (56) : 334-362 dégâts ou 369-399 soins. Recharge 10 s |
| 20 | Boundless Light / Lumière illimitée [client] | 2 | +30 % de critique d'Horion sacré sur les alliés **sans** votre Oath of Light [1S Metabot]. Exige Horion sacré |
| 25 | Holy Power / Puissance sacrée | 5 | +15 % de critique pour Horion sacré et Frappe sacrée, +5 % pour les autres sorts |
| 30 | Light's Vigil / Vigile de Lumière | 1 | Voir ci-dessous. Exige Horion sacré |

> ⚠ Hotfix du 15/12 : Horion sacré : soin de base +100 % (le rang 1 et le rang 4 chiffrés ci-dessus sont d'avant). Oath of Light : bonus Horion sacré 600 / Éclair lumineux 350 au 60, sans coût en mana. Imprégnation de lumière : plus de charges. Éblouissement : 70 %. Vigile de Lumière : −20 % de mana.

- **Vigile de Lumière** **[V2]** : incantation 1,5 s, dure 30 s, recharge 6 s, 40 m. Le prochain Horion sacré sur la cible ne déclenche pas sa recharge.
  - Sur un ennemi : dégâts Sacré en plus, 75 % du coût rendu.
  - Sur un allié : soigne **tout son groupe** (rang 3 : 684 à 724 [1S Metabot]). Un seul Vigile actif par groupe.
  - Rangs : talent au 40, puis 50 et 60 [client + Timesaver]. Rang 3 : 1 340 mana [1S Metabot], −20 % au 15/12.
  - C'est le **seul soin de groupe** du paladin : à traiter comme un temps de recharge (Method).

### Protection : 16 talents
| Pts | Talent (EN / FR) | Rangs | Effet au rang max |
|---|---|---|---|
| 0 | Divine Intellect / Intelligence divine [client] | 5 | +10 % d'Intelligence |
| 0 | Redoubt / Redoute | 5 | Coup de mêlée subi : 10 % de chance d'avoir +20 % de blocage, 10 s ou 5 blocages. Plus besoin d'un critique |
| 5 | Precision / Précision | 3 | +3 % de toucher, **sorts et attaques** |
| 5 | Guardian's Favor / Faveur du Gardien [client] | 2 | Bénédiction de protection −2 min de recharge ; Bénédiction de liberté +6 s |
| 5 | Sacred Duty / Devoir sacré | 2 | +4 % d'Endurance ; Bouclier divin, Protection divine et Rempart de templier −60 s de recharge ; Longanimité −10 s [Metabot] |
| 10 | Templar's Bulwark / Rempart de templier | 1 | Bouclier d'absorption = **100 % des PV max pendant 8 s**. Applique Longanimité 1 min. Recharge 5 min (4 min avec Devoir sacré) |
| 10 | Improved Hammer of Justice / Marteau de la justice amélioré [client] | 3 | Marteau de la justice −15 s de recharge |
| 10 | Shield Specialization / Spécialisation Bouclier | 2 | Un blocage rend **6 %** du mana max, une fois toutes les 3 s [Blizzard] ; **4 %** selon Timesaver [≠]. Exige Redoute 5/5 |
| 10 | Toughness / Résistance | 5 | +10 % d'armure des objets |
| 15 | Swift Judgement / Jugement rapide | 1 | Termine la recharge du Jugement, le prochain Jugement ne coûte rien. Recharge 1 min [Blizzard]. Exige Rempart de templier |
| 15 | Improved Righteous Fury / Fureur vertueuse améliorée | 3 | Dégâts subis −4/8/12 % sous Fureur vertueuse (depuis le 7/12). Ne donne plus de menace |
| 15 | Anticipation / Anticipation | 5 | +20 Défense (10 en Classic) |
| 20 | Stoicism / Stoïcisme [client] | 2 | Durée des étourdissements et charmes subis −20 % [1S Metabot] |
| 20 | Holy Shield / Bouclier sacré | 1 | +30 % de blocage 10 s, 4 charges, dégâts Sacré à chaque blocage, +20 % de menace sur ces dégâts. Rangs 30, 40, 50, 60 : 62 / 90 / 125 / 181 dégâts par blocage [1S Metabot], puis −18 % le 7/12 |
| 20 | Reckoning / Rétribution | 5 | 40 % de chance d'attaque en plus après un blocage, 100 % après un critique subi. Max 1 fois / 1,5 s. Les cumuls s'affichent en buff |
| 25 | Iron Creed / Credo de fer | 3 | Frappe sacrée +30 % de menace ; sous Fureur vertueuse, Frappe sacrée donne −6 % de dégâts subis 6 s [1S Metabot ; bêta : 15 %/10 % ≠] |
| 30 | Shieldsworn / Serment du bouclier [client] | 1 | Frappe sacrée −4 s de recharge (donc 6 s), frappe avec le bouclier et déclenche Bouclier sacré et Spécialisation Bouclier sans consommer leurs charges ni recharges ; permet de bloquer les sorts 6 s [V2 : Metabot + Method]. Exige Bouclier sacré |

### Vindicte (Retribution) : 18 talents
| Pts | Talent (EN / FR) | Rangs | Effet au rang max |
|---|---|---|---|
| 0 | Deflection / Déviation | 5 | +5 % de parade |
| 0 | Benediction / Bénédiction | 5 | −10 % de mana sur **tous** les sorts et techniques instantanés |
| 5 | Improved Judgement / Jugement amélioré [client] | 2 | Jugement −2 s de recharge |
| 5 | Conviction / Conviction | 3 | Critique de mêlée (+6 % au max selon Method Sacré [1S]) |
| 5 | Sanctified Judgement / Jugement sanctifié | 3 | 100 % de chance de rendre 60 % du coût du sceau jugé |
| 10 | Vindication / Justification | 3 | Les coups de mêlée peuvent réduire la PA de la cible et vous donner +3 % de PA, 30 s |
| 10 | Unyielding Faith / Foi inflexible | 2 | Peur et désorientation subies −30 % |
| 10 | Seal of Command / Sceau d'autorité | 1 | Chance de dégâts Sacré = 70 % des dégâts de l'arme. Jugement : 69-73 Sacré au rang 1, doublés sur cible étourdie ou neutralisée. Rangs 20, 30, 40, 50, 60 |
| 10 | Pursuit of Justice / Poursuite de la justice | 2 | **+15 % de vitesse** (8 % en Classic), aussi à cheval, non cumulable |
| 15 | Eye for an Eye / Œil pour œil | 2 | Tous les critiques subis (plus seulement les sorts) renvoient 10 % (30 % en Classic). Max 50 % de vos PV |
| 15 | Sacred Arbiter / Sentence sacrée (FR [1S] Kami-labs) | 1 | Frappe sacrée +20 % de dégâts et rafraîchit tous les Jugements sur la cible (même ceux des autres paladins) |
| 15 | Two-Handed Weapon Specialization / Spécialisation Arme 2M [client] | 3 | +6 % de dégâts avec une arme à deux mains ; **tous les dégâts Sacré** depuis le 19/11 |
| 20 | Turn Evil / Renvoi du mal (FR [1S] Kami-labs) | 2 | Renvoi des morts-vivants −1 s d'incantation, −10 s de recharge, touche aussi les démons [1S Metabot] |
| 20 | Repentance / Repentir | 1 | Neutralise un humanoïde jusqu'à 6 s, brisé par les dégâts |
| 20 | Vengeance / Vengeance | 3 | Après un critique direct : +3 % de dégâts physiques et Sacré, 30 s, 3 cumuls (9 %). Exige Sceau d'autorité |
| 25 | Champion of the Light / Champion de la lumière | 5 | Dégâts des sorts augmentés d'un % de l'Intelligence : **60 %** et Marteau de courroux −1 s [1S Metabot] ; **30 %** selon Blizzard et Warcraft Tavern (bêta) [≠] |
| 30 | Unsealed Wrath / Courroux descellé | 1 | Sceaux −20 % de mana. Remplacer un sceau (autorité, piété, fureur, justice) laisse un « écho » : la prochaine attaque applique aussi l'ancien sceau. Metabot : cumuls jusqu'à 3, 15 s. Exige Repentir |

- **Talents absents du client** malgré l'article bêta de Blizzard : Instrument of Law, Improved Seal of Fury (existe en passif dans le catalogue client, ID 1314103, sans place dans l'arbre), One-Handed Weapon Specialization (passif ID 20196 dans le catalogue). Ne pas les conseiller [D].
- **Talents Legacy** (système Forever, hors arbre) : Method conseille Permanence et Reagent Economy au paladin Sacré [1S].

## 4. Races par faction et raciaux

| Race | Faction | Raciaux Forever utiles au paladin | Pour quelle spé |
|---|---|---|---|
| Humain | Alliance | Ruthless +1 % de critique ; The Human Spirit +10 % d'Esprit ; Perception ; **Will to Survive** (retire tous les étourdissements, nouveau) | Vindicte (surtout JcJ), tank |
| Nain | Alliance | **Stoneform** (retire saignements, poisons, maladies, −10 % de dégâts physiques 8 s) ; **Artisan's Precision** +1 % de toucher ; Big Game Hunter +5 % contre les bêtes ; Find Treasure | Tank préféré (Timesaver) |
| **Mort-vivant** | **Horde (seul choix)** | **Will of the Forsaken** (retire charme, peur, sommeil) ; Cannibalize (7 % PV et mana toutes les 2 s pendant 10 s, sur cadavre humanoïde ou mort-vivant) ; Underwater Breathing ; **Touch of the Grave** (vol de vie) | Utile dans les 3 spés (Timesaver) |

- Sources : Timesaver (9/12), Metabot, Warcraft Tavern, données client [V2 pour la liste des raciaux].
- **Touch of the Grave** [≠] : 20 % de chance, draine jusqu'à 4-5 % des PV max, recharge 15 s (Timesaver, Metabot) ; **5 %** de chance selon Warcraft Tavern.
- Method classe Humain, Nain (Alliance) et Mort-vivant (Horde) comme recommandés dans les 3 spés, sans hiérarchie. L'écart entre races est faible et le choix est définitif (Timesaver).

## 5. Quêtes de classe

### Horde (Mort-vivant)
| Niv. | Quête (EN, FR non trouvé) | Donneur / lieu | Récompense | Fiabilité |
|---|---|---|---|---|
| 1 | A Difficult Path (optionnelle) | Deathknell | Mène à la suivante | [1S wiki] |
| 2 | **Rediscovering the Light** | **Aramis Hammerhand**, chapelle de Deathknell, Tirisfal **31.1, 66.4** | **Lumière sacrée** (apprise dès l'acceptation), 90 XP, +50 Undercity | [V2 wiki + Method « Holy Light au 2 »] |
| 4 | Coming to Terms, Continue Your Training | Deathknell | Suite de la chaîne | [1S wiki] |
| 12 | **A Lesson in Divinity** (ID 94427) | **Danitha Morr**, Bandarion Keep (Bois des Murmures, Tirisfal) | **Rédemption** | [V2 wiki + Conquestcapped] |
| 18 | Diplomatic Incident (ID 91858) | Danitha Morr | Ouvre la chaîne de l'arme | [1S Conquestcapped] |
| 20 | **A Moon-Kissed Blade** (ID 95036) | Danitha Morr ; Ott forge la lame à Tarren Mill | **Wolfsbane** (épée à deux mains). Mêmes matériaux de donjon que l'Alliance (Mortemines, Ombrecroc, entrée de Brassenoire) ; tuer **Old Fire-Eye** (élite 25, PNJ 259897) | [V2 Conquestcapped + Warcraft Tavern + Method] |
| 40 | Summon Warhorse (quête « A Paladin's Steed » selon le wiki) | Donneur non confirmé | Destrier des Réprouvés (squelette), monte Apprenti (8/12) | [V2 nom du sort ; quête 1S wiki] |
| 60 | Chaîne du Charger, dernière quête **Justice and Retribution** (ID 97185) | Étapes non confirmées | **Summon Forsaken Charger** + monte Compagnon (depuis le 25/11 ; ceux qui l'ont finie avant l'apprennent gratuitement chez Danitha Morr) | [V2 wiki + Conquestcapped] |

> ⚠ Hotfix du 18/12 : un paladin réprouvé sans la monte apprenti après sa quête de classe du 40 peut l'apprendre gratuitement chez Danitha Morr (Bandarion Keep).

- Maîtres paladins Horde : Aramis Hammerhand (Deathknell), Garen Largo (Fossoyeuse, maître de capitale) [1S wiki]. Warcraft Tavern cite des maîtres à Deathknell, Brill, Bandarion Keep et au quartier de guerre de Fossoyeuse [1S]. **Positions exactes non vérifiées** hors Aramis.
- **Piège Horde** : la chaîne du niveau 50 « Forging the Mightstone » (Temple englouti) est **impossible pour un Mort-vivant**, tous les PNJ (dès Chillwind Point) sont hostiles à la Horde. Pas de Lightforged Blade, Sanctified Orb ni Chivalrous Signet [V2 : Icy Veins (extrait) + Destructoid (extrait) + Conquestcapped]. Oubli selon Icy Veins, aucun correctif trouvé.
- Icy Veins mentionne une quête de classe haut niveau pour Mort-vivant dans **Blackmaw Hold** (nouveau donjon) [1S, détails non trouvés].

### Alliance (Humain, Nain)
| Niv. | Quête | Donneur | Récompense |
|---|---|---|---|
| 12 | The Tome of Divinity (1641) | Maître paladin | Rédemption |
| 20 | The Tome of Valor (1649) | Maître paladin ; défendre Daphne Stilwell (Marche de l'Ouest) ; Jordan Stilwell forge l'arme devant Forgefer | Verigan's Fist (2 mains) |
| 40 | The Tome of Nobility (1661) | Duthorian Rall, Cathédrale de la Lumière, Hurlevent | Summon Warhorse |
| 50 | Chillwind Point (8415) puis Forging the Mightstone (8418) | Commander Ashlam Valorfist, Chillwind Camp | Lightforged Blade (Vindicte), Sanctified Orb ou Chivalrous Signet (Sacré) ; Holy Mightstone |
| 60 | Lord Grayson Shadowbreaker (7638) → Judgment and Redemption (7647) | Lord Grayson Shadowbreaker, Hurlevent | Summon Charger + monte Compagnon (25/11). Budget ~350 po + matériaux |

> ⚠ Hotfix du 18/12 : un paladin de l'Alliance sans la monte apprenti après sa quête de classe du 40 peut l'apprendre gratuitement chez Lord Grayson Shadowbreaker (cathédrale de Hurlevent).

- Source : Conquestcapped (27/11) [1S pour les détails], recoupé avec warcraft.wiki pour les noms [V2 pour les noms].
- **Cape de la tempête divine** (Cloak of the Divine Storm, objet 277205) : chaîne de Delgren le Purificateur (Orneval), Katherine la Pure et Ursula Deline (Hurlevent), 14 Sel d'invocateur (orcs des Carmines), 12 Granule de Mannoroth (Canyon de la Malechute), cercle en 89, 77. **Alliance seulement en bêta** (Gamewave), niveau 22 (Icy Veins) ou 30 (Gamewave) [≠]. Effet non trouvé. Disponibilité Horde **non vérifiée**.

## 6. Leveling 1-60

### Spé conseillée
- **Vindicte** : consensus Method, Timesaver, Warcraft Tavern **[V2]**. Talents d'économie de mana tôt, bons dégâts.
- **Protection** : alternative solide, surtout pour tanker les donjons et l'AoE (Timesaver, Warcraft Tavern). Farm AoE : voir `knowledge\farm-aoe.md` section 3.
- **Sacré** : lent en solo. Monter en Vindicte puis passer Sacré pour les donjons (Timesaver).
- **Double spé au 40** : garder Protection ou Sacré en seconde spé (Method).
- **Prendre Poursuite de la justice tôt** (+15 % de vitesse, aussi à cheval : 75 % avec la première monture) [V2 Method + Timesaver].

### Build Vindicte 12/8/31 : ordre point par point (Timesaver, vérifié 9/12)
| Niveaux | Talent |
|---|---|
| 10-14 | Bénédiction 5/5 |
| 15-17 | Conviction 3/3 |
| 18-19 | Jugement sanctifié 2/3 |
| 20 | **Sceau d'autorité** 1/1 |
| 21-22 | Poursuite de la justice 2/2 |
| 23 | Jugement sanctifié 3/3 |
| 24 | Improved Judgement 1/2 |
| 25-27 | Two-Handed Weapon Specialization 3/3 |
| 28 | Sentence sacrée (Sacred Arbiter) 1/1 |
| 29 | Improved Judgement 2/2 |
| 30-32 | Vengeance 3/3 |
| 33 | Repentir 1/1 |
| 34 | Déviation 1/5 |
| 35-39 | Champion de la lumière 5/5 |
| 40 | **Courroux descellé** 1/1 |
| 41-45 | Divine Strength 5/5 (Sacré) |
| 46-47 | Révérence 2/2 |
| 48-52 | Sceaux améliorés 5/5 |
| 53-57 | Divine Intellect 5/5 (Protection) |
| 58-60 | Précision 3/3 |

- Method (14/11) suit à peu près le même ordre : Bénédiction, Jugement sanctifié, Improved Judgement, Poursuite de la justice, Sceau d'autorité, Conviction, Sentence sacrée, 2 mains, Vengeance, Champion de la lumière, Foi inflexible 1, Courroux descellé, puis Sacré (Divine Strength, Sceaux améliorés, Conduit sacré) et Précision.
- **Variante Method** : après Poursuite de la justice (vers 21), aller en Sacré (Divine Strength, Sceaux améliorés, Conduit sacré) avec Sceau de piété au lieu d'autorité ; tous les talents de mana vers 32 ; revenir en Vindicte ensuite.

### Build Protection 0/32/19 : ordre (Timesaver)
- 10-14 Bénédiction 5 ; 15-17 Jugement sanctifié 3 ; 18-19 Conviction 2 ; 20-21 Poursuite de la justice 2 ; 22-26 Redoute 5 ; 27-29 Précision 3 ; 30-31 Guardian's Favor 2 ; **32 Rempart de templier** ; 33-34 Spécialisation Bouclier 2 ; 35-36 Résistance 2 ; 37 Jugement rapide ; 38-40 Fureur vertueuse améliorée 3 ; 41 Résistance 3 ; **42 Bouclier sacré** ; 43-47 Rétribution 5 ; 48-50 Credo de fer 3 ; 51 Devoir sacré 1 ; **52 Shieldsworn** ; 53-54 Improved Judgement 2 ; 55 Justification 1 ; 56 Sentence sacrée ; 57-58 Justification 3 ; 59 Conviction 3 ; 60 Devoir sacré 2.
- Variante « tank d'abord » 7/31/13 (Timesaver) : Divine Strength 5, Révérence 2 ; Protection avec Divine Intellect 5 ; Vindicte Déviation 5, Bénédiction 3, Conviction 3, Poursuite 2.

### Rotation de leveling
- **1-10** [V2 Method + Warcraft Tavern] : Sceau de piété actif → Jugement à l'approche → Frappe sacrée (dès 6). Jugement et Frappe sacrée à chaque recharge.
- **Vindicte dès 20** : Sceau d'autorité avant le pull (arme lente à deux mains, vitesse ≥ 3,0). Sceau de piété avant 20, avec une arme rapide, une arme à une main + bouclier, ou beaucoup de puissance des sorts [V2 Timesaver + Warcraft Tavern].
  - Ouvrir au **Marteau de la justice** : le Jugement d'autorité fait double dégâts sur cible étourdie [V2].
  - Jugement + Frappe sacrée **ensemble** à chaque recharge : moins de pertes de mana (Timesaver dit 5 s de régénération pleine retrouvée [1S]).
  - Bénédiction de puissance + Aura de vindicte.
  - Dès 40 : à 3 cumuls de Courroux descellé, un coup sous Sceau de piété puis retour au Sceau d'autorité (Method, Timesaver).
  - Marteau de courroux sous 20 % de PV dès 44. Exorcisme sur morts-vivants et démons.
- **Protection** : Sceau de fureur avant le pull, Jugement, Consécration au contact, Frappe sacrée.
- **Consécration en solo** : coûteuse, à garder pour 2+ ennemis ou si le mana le permet.
- **Pas de tir à distance ni de bonne AoE en Vindicte** : tirer 1-2 monstres à la fois (Timesaver).
- **Survie** : se soigner à fond entre les pulls, **boire** pour le mana plutôt que manger ; garder Imposition des mains et Bouclier divin pour les urgences ; les buffs de camp ne se cumulent pas avec les buffs de classe identiques (ex. Lodestone du Minage et Bénédiction de puissance) [1S Timesaver].
- **Mana** : Benediction, Jugement sanctifié et Conduit sacré règlent l'essentiel (Method).
- Soins personnels faibles sans équipement de soin : la pièce « Acolyte's Silvered Chain Helm » (Forge, 20) est conseillée pour la survie (Method) [1S].

### Armes de leveling (Method, 14/11) [1S]
- Forsaken Greataxe (15, Horde), Ironforge Greathammer (16, Alliance), **Wolfsbane (20, Horde, quête)**, Verigan's Fist (20, Alliance, quête), Crested Scepter (24), Debt Collector (26), Heavehammer (31), Bonebiter (34, Alliance), Soulsplatter Mace (35), Ravager (37), Rhahk'Zor's Hammer, Scepter of the Abandoned, **The Stitcher (Horde seulement)**.
- Vindicte : armes lentes et lourdes. Protection : armes rapides (plus de coups de Sceau de fureur). Sacré : une main avec puissance des sorts.

### Métiers [V2 Method + Warcraft Tavern + Timesaver]
- **Forge (Blacksmithing)** : seule source de mailles avec puissance des sorts hors butin, équipement des 3 spés. **Minage** pour l'alimenter.
- Ingénierie : forte au 60 (JcJ, explosifs).
- Cuisine (buff d'XP de la nourriture), feu de camp, Cozy Sleeping Bag (+3 % d'XP), Camp Tent.

## 7. Sorts clés par niveau (IDs du client)

- IDs lus dans les données du client (ForeverGuides, 13/11) **[client]**. Lien : `https://www.wowhead.com/forever/spell=ID` (non testé, Wowhead renvoie souvent 403).
- Niveaux recoupés avec warcraft.wiki (19/11) et Timesaver (4/12) **[V2]** sauf mention.

| Niv. | Sorts (EN / FR, ID du rang 1) |
|---|---|
| 1 | Devotion Aura / Aura de dévotion (465), Seal of Righteousness / Sceau de piété (20154), Holy Light / Lumière sacrée (635 ; **Horde : niveau 2 par quête**) |
| 4 | Blessing of Might / Bénédiction de puissance (19740), Judgement / Jugement (20271) |
| 6 | **Holy Strike / Frappe sacrée (679)**, Divine Protection / Protection divine (498), Seal of the Crusader / Sceau du Croisé (21082) |
| 8 | Hammer of Justice / Marteau de la justice (853), Purify / Purification (1152) |
| 10 | **Seal of Fury / Sceau de fureur (1311649)**, Righteous Fury / Fureur vertueuse (25780), Lay on Hands / Imposition des mains (633), Blessing of Protection / Bénédiction de protection (1022) |
| 12 | Redemption / Rédemption (7328, quête) |
| 14 | Blessing of Wisdom / Bénédiction de sagesse (19742) |
| 16 | Retribution Aura / Aura de vindicte (7294) |
| 18 | Blessing of Freedom / Bénédiction de liberté (1044) |
| 20 | **Consecration / Consécration (26573)**, **Blessing of Kings / Bénédiction des rois (20217)**, Exorcism / Exorcisme (879), Flash of Light / Éclair lumineux (19750), Voice of Truth / Voix de la vérité (1310897), Sense Undead (5502) ; talent Sceau d'autorité (20375) |
| 22 | Concentration Aura / Aura de concentration (19746), Seal of Justice (20164) |
| 24 | Turn Undead / Renvoi des morts-vivants (2878) |
| 28 | Shadow Resistance Aura (19876) |
| 30 | Divine Intervention / Intervention divine (19752), Seal of Light / Sceau de lumière (20165) ; talents Horion sacré (1311606) et Bouclier sacré (20925) au plus tôt |
| 32 | Frost Resistance Aura (19888) |
| 34 | Divine Shield / Bouclier divin (642) (32 selon le guide bêta de Warcraft Tavern [≠]) |
| 36 | Fire Resistance Aura (19891) |
| 38 | Seal of Wisdom / Sceau de sagesse (20166) |
| 40 | Summon Warhorse (13819 ; version Forsaken 1279399), plaques, double spé ; talent Vigile de Lumière (1310911) au plus tôt |
| 42 | Cleanse / Épuration (4987) |
| 44 | Hammer of Wrath / Marteau de courroux (24275) |
| 46 | Blessing of Sacrifice / Bénédiction de sacrifice (6940) |
| 50 | Holy Wrath / Colère divine (2812), Divine Shield rang 2 (1020), Lay on Hands rang 3 (10310) |
| 52 | Greater Blessing of Might (25782) |
| 54 | Greater Blessing of Wisdom (25894) |
| 60 | Greater Blessing of Kings (25898), Summon Charger (23214, quête) |

- **Rangs max au 60 (IDs client)** : Holy Light r9 25292 · Flash of Light r6 19943 (58) · Holy Strike r8 10333 · Seal of Righteousness r8 20293 (58) · Seal of Fury r7 20423 (58) · Seal of Command r5 20920 · Consecration r5 20924 · Exorcism r6 10314 · Hammer of Wrath r3 24239 · Holy Wrath r2 10318 · Holy Shock r4 20930 (56) · Holy Shield r4 1239570 · Light's Vigil r3 1311595 · Blessing of Might r7 25291 · Blessing of Wisdom r6 25290 · Devotion Aura r7 10293 · Retribution Aura r5 10301 (56) · Hammer of Justice r4 10308 (54) · Seal of the Crusader r6 20308 (52) · Seal of Light r4 20349 · Seal of Wisdom r3 20357 (58) · Redemption r5 20773 · Turn Undead r3 10326 (52) · Blessing of Sacrifice r2 20729 (54) · Blessing of Protection r3 10278 (38) · Greater Blessing of Might r2 25916 · Greater Blessing of Wisdom r2 25918.
- **Hammer of the Righteous** (ID 407632, niveau 40) existe dans les données du client et chez Metabot (« appris au 40 »), mais **aucun guide ni maître ne le cite**. Ne pas le conseiller [≠].
- La boîte à outils est presque complète au 20, sauf Marteau de courroux (Method).

## 8. Niveau 60 : quelle spé, PvE

- **Classements** (estimations, pas de journaux de combat publics trouvés) :
  - Timesaver (4/12) : Vindicte **A** (DPS), Protection **B** (tanks), Sacré **C** (soigneurs).
  - Method Sacré (30/11) : « actuellement sous-réglé ». Les buffs des 7/12 et 15/12 visent justement le Sacré.
- Raids ouverts le 9/12 : aucun classement réel trouvé.

### Protection (tank)
- **Builds Timesaver** [1S] :
  - **Donjons 0/32/19** : Redoute 5, Précision 3, Guardian's Favor 2, Devoir sacré 2, Rempart de templier 1, Spécialisation Bouclier 2, Résistance 3, Jugement rapide 1, Fureur vertueuse améliorée 3, Bouclier sacré 1, Rétribution 5, Credo de fer 3, Shieldsworn 1 / Déviation 5, Improved Judgement 2, Conviction 3, Jugement sanctifié 3, Justification 3, Poursuite de la justice 2, Sentence sacrée 1.
  - **Raid 0/35/16** : comme ci-dessus sans Guardian's Favor ni Justification, avec **Anticipation 5/5** ; Vindicte : Déviation 5, Improved Judgement 2, Conviction 3, Jugement sanctifié 3, Poursuite 2, Sentence sacrée 1.
- **Builds Method** (1/12, points non détaillés) : « Standard Prot : Sacred Arbiter » ; « Standard Prot : Improved Seals » ; « Improved Seals and Pursuit of Justice » ; « Shock Prot » (Horion sacré + Bouclier sacré + Terre consacrée, Précision divine, Puissance purificatrice ; le moins économe en mana).
  - Non négociables selon Method : Précision, Jugement rapide, Fureur vertueuse améliorée. Anticipation 5/5 pour atteindre 440 de Défense.
- **Rotation (Method, 1/12)** :
  - Avant le pull : Fureur vertueuse (plus de 5 min restantes), Aura de vindicte, Sceau de fureur.
  - Ouverture : Sceau de fureur → Bouclier sacré → Horion sacré (si pris) → Jugement à 10 m → Jugement rapide (si pas besoin de provoquer dans la minute) → Frappe sacrée → Consécration.
  - Cible unique : Bouclier sacré dès dispo > garder Sceau de fureur (ne jamais le laisser tomber après 30 s) > Jugement > Frappe sacrée > Consécration.
  - AoE : Consécration > Bouclier sacré > Sceau de fureur > Jugement (si pas de souci de provocation) > Horion sacré > Frappe sacrée. Au-delà de 4 cibles, Jugement et Frappe sacrée sur les ennemis hors des 4 (ils ont un débuff de Consécration sur la barre de vie).
  - Avec Shieldsworn : Bouclier sacré **avant** Frappe sacrée (Timesaver).
  - Templar's Bulwark avant un gros pull (Timesaver).
- **Sceau selon le rôle** : tank actif = Sceau de fureur (le Jugement provoque). **Tank inactif = Sceau de piété**, sinon le Jugement arrache le boss à l'autre tank. Seul paladin du groupe = Sceau de sagesse pour le Jugement de sagesse.
- **Techniques** (Method) :
  - « Bubble taunt » : Bouclier divin + Jugement (fixation 3 s), Jugement rapide pour relancer avant la fin, annuler la bulle par macro si besoin. Attention : la bulle réduit vos dégâts de 50 % (§1).
  - Bouclier divin retire aussi les débuffs cumulés (macro lancer puis annuler).
  - « Reck bombs » : accumuler 4 cumuls de Rétribution sur des monstres avant le boss, puis 5 attaques avec 5 procs de sceau.
- **Pas d'interruption en Protection** ; les lanceurs de sorts ne vous frappent pas, donc pas de mana par blocage contre eux (Timesaver).
- **Stats** [≠] :
  - Method : Défense (440) > Endurance > Toucher (8 %) > Expertise > Puissance des sorts > Chance de blocage > Critique > Valeur de blocage.
  - Timesaver : Endurance > Puissance des sorts > Toucher (8 %) > Défense (440) > Armure > Expertise (6,5 %).
  - **440 de Défense = immunité aux critiques des boss** (Method ; l'immunité aux coups écrasants n'est peut-être pas atteignable).

### Vindicte (DPS)
- **Build raid et donjon 12/8/31 (Timesaver, 15/12)** : Divine Strength 5, Sceaux améliorés 5, Conduit sacré 2 / Divine Intellect 5, Précision 3 / Bénédiction 5, Improved Judgement 2, Conviction 3, Jugement sanctifié 3, Foi inflexible 1, Sceau d'autorité 1, Poursuite 2, Sentence sacrée 1, 2 mains 3, Repentir 1, Vengeance 3, Champion de la lumière 5, Courroux descellé 1.
- **Builds Method** (9/11) : « Deep Retribution DPS » (2 mains, Courroux descellé ; Champion de la lumière favorise quand même l'Intelligence et la puissance des sorts) et « Holy Shock DPS » (Horion sacré, Terre consacrée, Champion de la lumière 3/5, full puissance des sorts). Non négociables : Précision divine et Précision (toucher gratuit).
- **Rotation Deep Ret (Method)** :
  1. Sceau d'autorité, toujours actif.
  2. Jugement dès dispo.
  3. Marteau de courroux sous 20 %.
  4. Frappe sacrée dès dispo.
  5. Exorcisme sur mort-vivant ou démon.
  6. À **3 cumuls de Courroux descellé** : Sceau de piété pour appliquer l'effet, puis retour au Sceau d'autorité.
  7. Consécration si le mana le permet. En AoE, Consécration en tête.
  - Timesaver ajoute : Sceau du Croisé d'abord sur une cible qui vit longtemps (son Jugement dure 40 s et se rafraîchit).
- **Rotation Holy Shock DPS (Method)** : Sceau de piété > Jugement > Horion sacré > Frappe sacrée > Consécration > Marteau de courroux (< 20 %) > Exorcisme (mort-vivant, démon).
- **Simulation Kami-labs** (sans date fiable) : ~1 064 DPS sur 120 s ; dégâts surtout Sceau de piété 21 %, mêlée 15 %, Jugement de piété 14 %, Frappe sacrée 11 %, Sceau de fureur 11 %, Consécration 10 % [1S]. Indique que des builds mélangent Sceau de fureur et Courroux descellé.
- **Stats** [≠] :
  - Method : Toucher (8 %) > Expertise (6,5 %) > Puissance des sorts > Force = PA > Intelligence > Critique.
  - Timesaver : trois ordres différents sur la même page (dégâts d'arme en tête dans l'un, toucher dans les autres). Peu fiable.
  - L'Intelligence compte dès Champion de la lumière (35). 1 Force = 2 PA (Timesaver).

### Sacré (soin)
- **Build raid 31/7/13 (Timesaver, 15/12)** : Focalisation spirituelle 5, Lumière réparatrice 3, Révérence 2, Puissance purificatrice 1, Faveur divine 1, Éblouissement 5, Précision divine 2, Imprégnation de lumière 2, Oath of Light 1, Horion sacré 1, Boundless Light 2, Puissance sacrée 5, Vigile de Lumière 1 / Divine Intellect 5, Devoir sacré 2 / Bénédiction 5, Conviction 3, Jugement sanctifié 3, Poursuite 2. Timesaver dit que c'est aussi le build JcJ.
- Builds de leveling/donjon Timesaver : 31/8/12 et 34/5/12 (avec Terre consacrée et Conduit sacré).
- Talents clés selon Method : Lumière réparatrice (obligatoire), Révérence, Éblouissement 5/5, Puissance sacrée, Divine Intellect (le seul talent Protection indispensable), Conviction (critique pour Éblouissement).
- **Avant le combat** : choisir l'aura, Oath of Light sur le tank, Sceau de lumière ou de sagesse, Jugement en premier temps global (Method).
- **Priorité de soin (Method)** :
  1. **Éclair lumineux** : sort principal, 1,5 s, économe.
  2. Lumière sacrée avec Imprégnation de lumière.
  3. Horion sacré : en mouvement, en urgence ou pour déclencher Vigile de Lumière (« très sous-réglé » avant les buffs du 7/12 et du 15/12 : à réévaluer).
  4. Lumière sacrée sans Imprégnation : urgences seulement.
  - Groupe (Timesaver) : Vigile de Lumière sur un blessé → Horion sacré sur lui (soigne son groupe) → Éclair lumineux sur le reste.
  - Faveur divine pour une grosse Lumière sacrée (critique garanti = remboursement d'Éblouissement).
- **Mana** : règle des 5 secondes ; finir le combat à sec sans tomber à court ; **ne pas miser sur les rangs bas** (Blizzard veut s'en éloigner, Method).
- **Auras et bénédictions** (Method) : Aura de dévotion par défaut ; Aura de concentration en JcJ ou pour les lanceurs ; auras de résistance pour tout le raid (un seul paladin suffit). Grande Bénédiction des rois sûre pour tous ; à deux paladins : Rois + bénédiction propre à la spé.
- **Stats** [V2 sur le haut de la liste] : Puissance de soin > Intelligence > Critique > Mp5 > Esprit > Hâte (Method) ; Timesaver idem sans Mp5 ni Hâte. Le toucher ne sert pas aux soins.

### Plafonds de toucher (Method, Vindicte et Protection) [1S]
| Niveau cible | Toucher mêlée | Toucher sorts |
|---|---|---|
| 60 | 5 % | 4 % |
| 61 | 5,5 % | 6 % |
| 62 | 6 % | 11 % |
| 63 (boss) | **8 %** | **17 %** |
- Expertise : plafond « mou » 6,5 % (supprime l'esquive), plafond dur 14 % (supprime la parade) [1S Method].

## 9. Équipement pré-raid (BiS si disponible)

- **Aucun BiS de raid publié** : Method marque toutes les listes de raid « en cours ». Timesaver classe des épiques de raid par score de stats, sources « non confirmées » pour la plupart.
- **Protection, pré-raid (Method, 1/12)** : Stalwart Helm (Forge) · Horn of Ve'han (quête Work Well Done, Mont Hyjal) · Stockade Pauldrons (BoE) · Arcanoweave Cloak (75 Tarnished Undermine Real) · set **Deathbone** de Scholomance (torse, mains, ceinture, jambes, pieds) · Warder's Wristguards (Forge) · Ring of Awareness (75 Reals) · Don Mauricio's Band of Domination (Gandling) · Adaptive Combat Assistant (125 Reals) · **Sanctified Orb (quête Mightstone : impossible en Horde)** · Flurry Axe (BoE) · Draconian Deflector (Drakkisath) · Libram of Law (50 Reals).
- **Vindicte, pré-raid (Method, 9/11)** :
  - Avec set T0.5 **Soulforge** : Stalwart Helm, Nacreous Shell Necklace, Soulforge (épaules, torse, poignets, mains, ceinture, pieds), Handcrafted Mastersmith Leggings (Goraluk), Arcanoweave Cloak, Don Julio's Band (exalté Stormpike/Frostwolf), Channeler's Ring, Adaptive Combat Assistant, Blackhand's Breadth, **Destiny** (BoE), Libram of Fervor.
  - Sans Soulforge : Helm of the Executioner (Rivendare), Truestrike Shoulders, Furbolg Rib Protector (Blackmaw Hold), Battleborn Armbraces, Vindicator's Belt (100 Reals), Furbolg Berserker's Boots, **Blackhand Doomsaw** (Rend), Libram of Law…
- **Sacré, pré-raid (Method, 30/11)** :
  - Réaliste : Whitesoul Helm (Forge), Animated Chain Necklace, Premier Luminous Shoulders/Gauntlets (JcJ), Drape of Recovery (75 Reals), Crownroar Chestplate (Shaper's Terrace), Loomguard Armbraces, Whipvine Cord, Padre's Trousers, Verdant Footpads, Fordring's Seal, Band of Mending, Serenity Field (125 Reals), Second Wind, **Hammer of the Grand Crusader** (Stratholme), Libram of Economy.
  - Cher : Living Crown, Hide of the Wild, Breastplate of Salvation, Martyr's Legplates, Sash of Mercy, Libram of Infusion…
- **Monnaie « Tarnished Undermine Real »** : nouveau système Forever (caisses Undermine), source des capes, anneaux, bijoux et librams ci-dessus [V2 Method sur 3 pages].
- Timesaver (15/12) cite les combos BoE Lionheart Helm + Dawn Armor (Vindicte, 665-714 po) et Stalwart Helm + Sageblade (Protection, 946-1 126 po) : **site vendeur d'or**, prix indicatifs.

## 10. Consommables et enchantements au 60

- **Protection (Method)** : Flask of Supreme Power ou Flask of the Titans ; Elixir of the Phalanx, Greater Defense, Greater Arcane, Holy Power, Mongoose, Sages, Gift of Arthas, Juju Might, Winterfall Firewater, Greater Mageblood ; huiles (Frost, Shadow, Wizard) ; Baked Salmon, Savory Turtle Stew, Rumsey Rum Black Label, Dragonbreath Chili ; potions Major Spellblasting, Greater Stoneshield, Major Mana, Major Healing, Free Action ; Goblin Sapper Charge, Advanced Target Dummy ; Dark Rune, Demonic Rune.
  - Enchantements : Arcanum of Rapidity (tête), Deflection ou Spell Power (cou), Minor Agility (cape), Greater Stats (torse), Superior Deflection (poignets), Holy Power (mains), Mystic Rugged Armor Kit (jambes), Stamina (pieds), **Crusader** (arme), Lesser Block (bouclier).
  - Timesaver : Flask of the Titans + Elixir of the Phalanx + Greater Arcane Elixir, ~37-40 po.
- **Vindicte (Method)** : Flask of Supreme Power ou Natural Precision ; Grizzly, Greater Arcane, Holy Power, Mongoose, Owl, Sages, Juju Might, Winterfall Firewater, Greater Mageblood ; Brilliant Wizard Oil ; Baked Salmon, Dragonbreath Chili ; Major Spellblasting, Major Frenzy, Major Mana, Free Action ; Dark/Demonic Rune.
  - Mongoose et Owl donnent tous deux 2 % de critique : cumul non confirmé.
  - Enchantements : Lesser Arcanum of Voracity (tête, jambes), Strength ou Spell Power (cou), Minor Agility (cape), Greater Stats (torse), Superior Strength (poignets), Greater Strength ou Holy Power (mains), Greater Agility (pieds), **Crusader** (Deep Ret) ou **Spellblasting** (Shock).
- **Sacré (Method)** : Flask of Distilled Wisdom ou Greater Cleric's Elixir ; Major Mana Potion ou Major Mender's Potion ; Sunrise Omelette, Specklefin Feast, Grand Lobster Banquet ; Sage's Tea ; Brilliant Mana Oil (Timesaver) ou Brilliant Wizard Oil (Method).
  - Enchantements : Healing Power (arme, cou, poignets, mains), Critical Strike (bouclier), Arcanum of Focus (tête, jambes), Chromatic Mantle of the Dawn (épaules), Greater Resistance (cape), Major Intellect (torse), Mystic Rugged Armor Kit (pieds).
- **Une seule potion par combat** dans Forever (Warcraft Tavern, fiche mage) [1S].
- Les listes de Method sont marquées « en cours » : à vérifier en jeu.

## 11. JcJ (PvP)

- **Classement Timesaver (15/12, données d'échelle du 13/12)** : **Sacré A** (« le soigneur le plus solide en JcJ », Vigile de Lumière et Horion sacré) ; **Vindicte A** (rafale, Marteau de la justice, Repentir, Bouclier divin ; « meilleur en duel qu'en champ de bataille ») ; Protection non classée.
- Kami-labs : Vindicte forte en « petit JcJ » [1S].
- **Build** : Timesaver donne le 31/7/13 Sacré comme build JcJ ; aucun build JcJ Vindicte détaillé trouvé.
- **Outils et changements utiles** :
  - Voix de la vérité (6 s d'immunité aux silences et interruptions, 3 min) : de base au 20.
  - Repentir 6 s (humanoïdes), Marteau de la justice (−15 s avec le talent).
  - Foi inflexible (−30 % peur/désorientation), Stoicism (−20 % étourdissements et charmes), Précision divine (−20 % silences).
  - Guardian's Favor : Bénédiction de liberté +6 s.
  - Œil pour œil corrigé le 3/12 (frappe bien l'attaquant).
  - **Bouclier divin divise vos dégâts par deux** [1S bêta] : ce n'est plus un « bubble » offensif.
  - Mort-vivant : Will of the Forsaken contre peur, charme, sommeil.
- Données JcJ limitées : **non vérifié** au-delà de ces points (recherche web épuisée).

## 12. Macros

- Sources : Timesaver (5/12, vérifié 9/12) et addon ForeverGuides (`C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\Macros.lua`). Syntaxe `@mouseover` du client moderne.
- **Frappe sacrée + attaque auto** :
  ```
  #showtooltip Holy Strike
  /startattack
  /cast Holy Strike
  ```
- **Jugement, Maj = Jugement rapide** :
  ```
  #showtooltip
  /startattack
  /cast [mod:shift] Swift Judgement; Judgement
  ```
- **Alternance des sceaux pour Courroux descellé (Maj = piété)** :
  ```
  #showtooltip
  /cast [mod:shift] Seal of Righteousness; Seal of Command
  ```
- **Bijoux + Frappe sacrée** :
  ```
  #showtooltip Holy Strike
  /use 13
  /use 14
  /startattack
  /cast Holy Strike
  ```
- **Bouclier divin, réappuyer pour l'annuler** :
  ```
  #showtooltip Divine Shield
  /stopcasting
  /cancelaura Divine Shield
  /cast Divine Shield
  ```
- **Soins au survol** (remplacer le sort par Flash of Light, Light's Vigil…) :
  ```
  #showtooltip Holy Light
  /cast [@mouseover,help,nodead][] Holy Light
  ```
- **Horion sacré : soin ou dégâts au survol** :
  ```
  #showtooltip Holy Shock
  /cast [@mouseover,help,nodead][@mouseover,harm,nodead][] Holy Shock
  ```
- **Faveur divine + Lumière sacrée** :
  ```
  #showtooltip Holy Light
  /cast Divine Favor
  /cast [@mouseover,help,nodead][] Holy Light
  ```
- **Épuration, Maj = sur soi** :
  ```
  #showtooltip Cleanse
  /cast [mod:shift,@player] Cleanse; [@mouseover,help,nodead][] Cleanse
  ```
- **Bénédictions au survol (Rois ; Maj = Puissance ; Ctrl = Sagesse)** :
  ```
  #showtooltip
  /cast [mod:shift,@mouseover,help,nodead][mod:shift] Blessing of Might; [mod:ctrl,@mouseover,help,nodead][mod:ctrl] Blessing of Wisdom; [@mouseover,help,nodead][] Blessing of Kings
  ```
- **Imposition des mains, Maj = sur soi** :
  ```
  #showtooltip Lay on Hands
  /cast [mod:shift,@player] Lay on Hands; [@mouseover,help,nodead][] Lay on Hands
  ```
- **Rempart de templier (coupe l'incantation)** :
  ```
  #showtooltip Templar's Bulwark
  /stopcasting
  /cast Templar's Bulwark
  ```
- **Focalisation JcJ** : `/cast [@focus,harm,nodead] Hammer of Justice; Hammer of Justice` (idem Repentance, Turn Undead).
- Client en français : remplacer les noms anglais par les noms FR du jeu (ex. Frappe sacrée, Jugement, Sceau d'autorité, Sceau de piété). Noms FR des nouveaux sorts **non vérifiés en jeu** sauf ceux de l'article Blizzard FR.

## 13. Pièges et conseils pratiques

- **Ne pas conseiller** :
  - Le farm Consécration « tout le Monastère » de Classic : 4 cibles, renvoyer à la fiche farm (section 3).
  - Bénédiction du sanctuaire, Bénédiction de salut ou de lumière : n'existent plus.
  - Le seal twisting de Classic : remplacé par Courroux descellé (talent 31 points).
  - Rejuger pour « relancer » un sceau : le Jugement ne consomme plus le sceau.
  - La quête Mightstone (50) à un Mort-vivant : PNJ hostiles.
  - Un build trouvé avant le 4/11 (bêta) : talents déplacés depuis.
  - Le rang bas comme stratégie de mana pour le Sacré : Blizzard veut s'en éloigner.
- **Tank** : en Sceau de fureur, chaque Jugement est une provocation. En tank secondaire, passer en Sceau de piété.
- **Fureur vertueuse à 80 %** depuis le 7/12 : la menace n'est plus un problème majeur ; vérifier qu'elle est active (durée longue, Method demande plus de 5 min avant un pull).
- **Bénédictions d'1 h** : on bénit tout le groupe une fois. Les Grandes bénédictions aussi 1 h.
- **Bénédiction de puissance nerfée** (133 PA) : la Bénédiction des rois (10 % de stats) devient souvent le meilleur choix [D].
- **Imposition des mains toutes les 20 min** : à utiliser librement en leveling.
- **Rempart de templier** : 100 % des PV en bouclier 8 s, mais applique Longanimité (pas de Bouclier divin ni de Protection divine pendant 1 min).
- **Horde** : Lumière sacrée s'apprend par quête au niveau 2 (Rediscovering the Light). Son débuff rend les soins de lumière douloureux pendant la quête.
- **Monture du 40** : si la monte Apprenti ne s'apprend pas, monter la monture de classe après les quêtes (corrigé le 8/12).
- **Limite de 5 instances par heure**, XP de donjon réduite, règle anti-boost à +12 niveaux : voir la fiche farm, section 1.
- **Monstres extérieurs +20 % de dégâts** depuis le 1/12 : le paladin au contact en souffre ; boire et se soigner entre les pulls.

## 14. Contradictions et points non vérifiés

- **Bouclier sacré exige-t-il le Rempart de templier ?** Oui selon Blizzard (bêta) et la fiche farm ; **non** dans l'arbre du client (seul Shieldsworn exige Bouclier sacré ; Jugement rapide exige le Rempart). Le client est plus probable.
- **Rempart de templier** : 21 points (Blizzard bêta, fiche farm) contre **11 points** (client + ordre Timesaver). 11 retenu.
- **Spécialisation Bouclier** : 6 % du mana max par blocage (Blizzard) contre 4 % (Timesaver).
- **Frappe sacrée** : recharge 10 s et 50 % arme + 81-105 au rang 8 (Metabot, client) contre 12 s et 40 % arme + 108 (Warcraft Tavern, bêta). Metabot retenu.
- **Champion de la lumière** : 60 % de l'Intelligence + Marteau de courroux −1 s (Metabot) contre 30 % (Blizzard, Warcraft Tavern bêta).
- **Précision divine** : 8 % (Metabot) contre « jusqu'à 18 % » (bêta).
- **Credo de fer** : 30 % de menace et 6 % de réduction (Metabot) contre 15 % et 10 % (bêta).
- **Bouclier sacré, dégâts par blocage** : 62/90/125/181 par rang (Metabot) ; texte client 110 ; fiche farm 75. Tous avant le −18 % du 7/12.
- **Touch of the Grave** : 20 % de chance (Timesaver, Metabot) contre 5 % (Warcraft Tavern).
- **Fureur vertueuse** : niveau 10 (client, Metabot, Method) contre 16 (Warcraft Tavern bêta).
- **Bouclier divin** : niveau 34 (client, wiki) contre 32 (Warcraft Tavern bêta). Effet « −50 % de dégâts » : une seule source (bêta).
- **Salut / Salut collectif** : annoncé par Blizzard en bêta, absent des données client.
- **Hammer of the Righteous** : présent dans les données, cité par aucun guide.
- **Cape de la tempête divine** : niveau 22 ou 30, Alliance seulement en bêta, effet inconnu.
- **Réglages du 15/12** (Horion sacré +100 %, Oath of Light, Imprégnation, Éblouissement 70 %, Vigile −20 %) : annoncés, mise en ligne non confirmée.
> ⚠ Hotfix du 15/12 : désormais confirmés par le post officiel de hotfixes du 15/12.
- **Effets non chiffrés** : Focalisation spirituelle, Sceaux améliorés, Oath of Light (valeur de base), Boundless Light (client), Conviction (valeur par rang).
- **Non trouvés** : noms FR de Divine Strength, Divine Intellect, Guardian's Favor, Improved Judgement, Stoicism, Shieldsworn, Boundless Light, Two-Handed Weapon Specialization (version Forever) ; positions des maîtres Horde hors Aramis Hammerhand ; étapes des chaînes Warhorse et Charger Horde ; quête Blackmaw Hold ; build JcJ Vindicte ; BiS de raid ; journaux de combat au 60.
- **Méthode** : Timesaver et Conquestcapped vendent de l'or ou des boosts. Leurs builds concordent avec Method sur l'essentiel, mais leurs prix et classements sont indicatifs.

## 15. URL consultées (date vue sur la page)

- https://worldofwarcraft.blizzard.com/en-us/news/24302099/ : Class Deep Dives Paladin, 15/10 (bêta)
- https://news.blizzard.com/fr-fr/article/24302099 : même article en français (noms FR)
- https://us.forums.blizzard.com/en/wow/p/31138095 : hotfix du 1/12
- https://us.forums.blizzard.com/en/wow/p/31171534 : hotfix du 3/12 (posté le 4/12)
- https://us.forums.blizzard.com/en/wow/t/2403040/20 : hotfix du 7/12 (posté le 8/12)
- https://us.forums.blizzard.com/en/wow/p/31293259 : hotfix du 11/12 (posté le 12/12)
- https://hotfixly.com/classes/paladin/ : journal paladin 9/11 → 8/12
- https://wow.gg/guides/wow-forever-hotfixes-19-11-26 : hotfix du 19/11
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12
- https://www.warcrafttavern.com/forever/news/healer-tuning-warrior-buffs-coming-to-wow-forever/ : 12/12
- https://www.warcrafttavern.com/forever/news/all-changes-to-paladins-in-wow-forever/ : 21/9 (bêta)
- https://www.warcrafttavern.com/forever/news/seal-twisting-shockadins-paladin-deep-dive-for-wow-forever/ : 15/10 (bêta)
- https://www.warcrafttavern.com/forever/guides/paladin-leveling/ : sans date (bêta niveau 30)
- https://www.warcrafttavern.com/forever/guides/undead-paladin/ : sans date
- https://metabot.gg/en/wow-forever/changes/paladin : client 1.60.1.71346
- https://warcraft.wiki.gg/wiki/Paladin_abilities_(Forever) : modifiée le 19/11
- https://warcraft.wiki.gg/wiki/Rediscovering_the_Light : sans date (ajoutée 1.60.1)
- https://warcraft.wiki.gg/wiki/Paladin_quests et https://warcraft.wiki.gg/wiki/Paladin_trainer : peu de contenu Forever
- https://www.method.gg/wow-forever/wow-forever-paladin-leveling-guide-and-talents : 14/11
- https://www.method.gg/wow-forever/class-guides/protection-paladin (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 1/12
- https://www.method.gg/wow-forever/class-guides/retribution-paladin (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 9/11
- https://www.method.gg/wow-forever/class-guides/holy-paladin (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables) : 30/11
- https://timesaver.gg/guides/wow-forever/paladin : 4/12 (vérifié 9/12)
- https://timesaver.gg/guides/wow-forever/paladin/leveling : 4/12
- https://timesaver.gg/guides/wow-forever/paladin/protection : sans date précise (après le 7/12)
- https://timesaver.gg/guides/wow-forever/paladin/retribution : 15/12
- https://timesaver.gg/guides/wow-forever/paladin/holy : 15/12
- https://timesaver.gg/guides/wow-forever/paladin/races : 9/12
- https://timesaver.gg/guides/wow-forever/paladin/macros : 5/12
- https://timesaver.gg/guides/wow-forever/tier-list/pvp : 15/12
- https://conquestcapped.com/guides/wow-forever/paladin-class-quests/ : 27/11
- https://kami-labs.fr/wow-forever/build-paladin-vindicte-wow-forever/ : 14/9 (contenu mis à jour plus tard)
- https://gamewave.fr/world-of-warcraft-forever/wow-forever-la-cape-de-la-tempete-divine-de-paladin-comment-l-obtenir/ : 12/10 (bêta)
- Extraits de recherche seulement (pages en 403 ou non ouvertes) : icy-veins.com/wow-forever/news/undead-paladins-are-locked-out-of-three-rare-items-in-wow-forever/, icy-veins.com/wow-forever/paladin-class-quests, icy-veins.com/wow-forever/news/wow-forever-class-tuning-incoming-next-reset/, destructoid (Sunken Temple et Mort-vivant), kami-labs.fr/en/wow-forever/soigneurs-wow-forever-buffs-paladin-chaman/, games.gg (réglages de décembre), gameleap (19/11).
- Bloqués (403) : icy-veins.com/wow-forever/*.
