# Chaman (Shaman) — WoW: Forever 1.60.x

> Fiche pour l'assistant. Règle n°1 : **ne jamais répondre de mémoire « Classic »**. Beaucoup de choses vraies en Vanilla sont fausses ici.

## 0. En-tête

- Rédigée le **15 décembre 2026**. Patch en jeu : **1.60.1** (d'après Method).
- Patchs et hotfixs pris en compte :
  - Deep dive officiel Mage/Chaman (pré-lancement, date non affichée sur la page) — **en partie périmé**, voir plus bas.
  - Notes de développement du **2 nov. 2026** (veille de sortie), relayées par Warcraft Tavern le 4 nov.
  - Hotfix du **10-12 nov.** (Stormstrike, Mental Dexterity, Maelstrom, imbues + totems).
  - Correctifs Windfury Totem des 13, 16, 17 nov. et **1er déc.**
  - Retouches de classes annoncées le **4 déc.**, appliquées au chaman le **7 déc.** (journal officiel des hotfixs, mis à jour le 15 déc.).
- Légende de fiabilité : **[V2]** = vérifié sur 2 sources ou plus ; **[1S]** = une seule source ; **[D]** = déduit ; **[?]** = contradiction, voir le détail.
- Sources bloquées pendant la rédaction (403) : Wowhead Forever, Icy Veins, Mobalytics. Le contenu Mobalytics n'est cité que via une reprise (kami-labs). Les ID de sorts viennent de Method et ConquestCapped (liens vers Wowhead), pas d'une lecture directe de Wowhead.
- Tout guide daté d'avant le **2 nov. 2026** décrit une version bêta : Lava Burst, Stormstrike à 6 s, Totemic Projection, Riptide avec soin direct… **à ignorer**.

## 1. Différences Forever vs Classic qui piègent (section clé)

### Totems
- **Les objets totems restent obligatoires** (Totem de terre / feu / eau / air dans les sacs, pas en banque). Sauter une quête de totem bloque tous les totems de cet élément. [V2] (ConquestCapped 25 nov., Warcraft Tavern)
- Totems de buff persistants : **5 min** (Classic : 2 min). GCD des totems **1 s** (Classic : 1,5 s). [V2] (Blizzard deep dive, ConquestCapped)
- **Windfury, Grace of Air, Strength of Earth et Flametongue Totem touchent tout le raid** (portée 30 m). Totems de mana, soin et Tremor : groupe proche seulement. [V2] (ConquestCapped resto, Warcraft Tavern)
- **Windfury Totem n'est plus un enchantement d'arme** : c'est un buff (20 % de chance d'attaque supplémentaire). [V2]
- **Depuis le hotfix du 12 nov. : imbue d'arme + totem d'arme se cumulent** (Windfury Weapon + Windfury Totem sur soi = OK). Le deep dive disait l'inverse : **périmé**. [V2] (journal Blizzard, Warcraft Tavern totems)
- Windfury Totem et Flametongue Totem ne se cumulent pas entre eux dans un groupe. Le **totem twisting n'existe plus**. [V2]
- **Tranquil Air Totem supprimé.** [V2]
- **Nouveaux sorts de totems** :
  - Call of the Elements (niv. 20) : barre de 4 totems préprogrammés, posés en un sort (incantation 3 s). [V2]
  - 2e et 3e barres : Call of the Ancestors et Call of the Spirits. **Niveaux [?]** : Method + ConquestCapped + wiki disent Ancestors 30 / Spirits 40 ; le deep dive disait Spirits 30 / Ancestors 40. Retenir 30 et 40, nom à vérifier en jeu.
  - Totemic Recall (niv. 20) : détruit tes totems et rend 25 % de leur mana. [V2]
  - **Totemic Call (niv. 22)** : téléporte tes totems sur toi, CD 30 s. C'est l'ancien « Totemic Projection » du deep dive, renommé le 2 nov. [V2] (notes 2 nov. via Warcraft Tavern, Method, ConquestCapped)
- Interface de suivi des totems : clic droit pour en renvoyer un. [1S] (deep dive)

### Fire Nova
- **Fire Nova Totem n'existe plus.** Remplacé par le **sort Fire Nova** (niv. 12) : explosion de feu **centrée sur ton totem de feu actif**, réutilisable sans reposer de totem. [V2] (deep dive, ConquestCapped, Method)
- Donc : **pas de totem de feu posé = pas de Fire Nova**. Et sans la quête Call of Fire, pas de totem de feu. [D]
- La menace de Fire Nova va au chaman, pas au totem (utile pour tanker les packs). [1S] (Method)
- Cooldown exact : **non trouvé**.

### Élémentaire
- **Lava Burst n'existe pas.** Retiré le 2 nov., remplacé par **Call of Thunder** (+5 % crit sur Lightning Bolt et Chain Lightning). [V2] (notes 2 nov. via Warcraft Tavern, ConquestCapped, guided.news, kami-labs). Les guides d'octobre et le deep dive le mentionnent encore : **périmés**.
- Depuis le **7 déc.** : Call of Thunder réduit aussi de **50 % le coût en mana** de Lightning Bolt et Chain Lightning. [V2] (forum Blizzard 4 déc., journal hotfix, Warcraft Tavern)
- **« Lightning Mastery » ne désigne PAS le talent Classic.** Dans Forever, c'est l'ancien Elemental Mastery renommé : talent final (niv. 40), 15 s pendant lesquelles Lightning Bolt est plus rapide et Chain Lightning n'a plus de CD. **CD 2 min depuis le 7 déc.** (3 min avant). [V2]
- L'ancien talent Lightning Mastery de Classic (temps d'incantation) s'appelle **Elemental Alacrity** (3 points). [1S] (deep dive)
- Nouveaux : Lightning Overload (10/20/30 % de double sort), Earthbound (Earthbind Totem immobilise 5 s), Elemental Reach. [V2]
- Lightning Bolt : 2,5 s dès le rang 4 (Classic 3 s), dégâts de base revus. Chain Lightning : **2,5 s** (le deep dive disait 2 s, corrigé le 2 nov.), dégâts ≈145 % d'un Lightning Bolt, coût ≈225 %. [1S] (notes 2 nov. via Warcraft Tavern)
- Dégâts des horions remis aux valeurs Classic. [1S]

### Amélioration
- **Two-Handed Axes and Maces est de base** (plus un talent). Arme 2 mains possible dès le début. [V2] (deep dive, ConquestCapped talents)
- **Pas de double arme (dual wield).** [1S] (ConquestCapped enh) — même règle qu'en Classic, mais l'IA a tendance à l'oublier.
- **Shield Specialization supprimé.** Le bouclier reste équipable (tank de donjons bas niveau). [V2]
- **Stormstrike** : talent à **16 points** (niv. 25), plus au 31. 100 % dégâts d'arme, **CD 8 s**. Augmente de 20 % ton prochain Lightning Bolt / Chain Lightning / Earth Shock. [V2]
  - Historique : 150 % / 6 s le 2 nov., revenu à 100 % / 8 s le 12 nov.
- **Rage of the Farseer** (talent 31 pts, niv. 40) : +30 % vitesse d'attaque, 25 s, CD 3 min. **Pas de Bloodlust/Heroism.** [V2] (deep dive, ConquestCapped). Method le décrit comme « attaque et incantation » : [?].
- **Maelstrom Weapon** : charges via la mêlée ; à 5 charges, Lightning Bolt instantané et gratuit. 6 à 10 activations/min selon le rang. **Depuis le 7 déc.** : +1/3/5/7/9 % toucher des sorts et +3/6/9/12/15 % dégâts de Lightning Bolt par charge. [V2]
- **Mental Dexterity** : 33/66/100 % de l'Intelligence en puissance d'attaque (réduit le 12 nov.). [V2]
- **Blizzard (6 nov.) : la Force doit rester la meilleure stat de l'Amélioration.** Ne pas conseiller d'équipement de tissu / sorts. [1S officielle]
- **Improved Ghost Wolf** : rang 1 = utilisable en intérieur, -1 s ; rang 2 = **instantané**. Déplacé en **4e rangée** le 2 nov. (n'est plus accessible en « dip » facile). [V2]
- Ancestral Knowledge donne de l'Intelligence, Toughness de l'Endurance, Flurry 6→30 % depuis le 2 nov. (valeur post-12 nov. non reconfirmée). [V2 / 1S pour Flurry]

### Restauration
- **Riptide** (talent 31 pts, niv. 40) : **soin sur la durée uniquement** (plus de soin direct depuis le 2 nov.), CD 12 s, +25 % Chain Heal sur la cible. [V2]
> ⚠ Hotfix du 15/12 : Riptide : recharge 8 s (12 s), 20 % de la puissance des sorts par tick (10 %), premier tick dès l'application, bonus à Chain Heal 50 % (25 %).
- **Water Shield** existe (talent 11 pts, niv. 20). **Earth Shield n'existe pas.** [V2]
- **Mana Tide Totem** au palier 16 pts (niv. 25). Mindfulness = régénération pendant l'incantation. [V2]
> ⚠ Hotfix du 15/12 : Mana Tide Totem (tous rangs) accorde 25 % de Mana en plus.
- Pas de dissipation de magie amicale. [1S]

### Général
- Talents dès le niveau 10, paliers « médaille d'or » à 11, 16, 21 et 31 points. **Double spécialisation au niveau 40.** [V2]
- Imbues d'arme : **60 min** (Classic 5 min), cumulables avec pierres à aiguiser / huiles. [V2]
- Talents « Legacy » (compte) : jusqu'à 5 points de talent en avance, bonus de leveling. [V2] (Warcraft Tavern, Method)
- Aucun contrôle dur (pas de Hex). [1S]
- Changements majeurs des talents chaman évoqués pour **début 2027** (interview Kris Zierhut du 6 nov., non officialisé par un patch). [V2]

## 2. Leveling (joueur Horde niveau 16)

### Spé : Amélioration
- Consensus : **Amélioration** = la plus rapide et la plus simple. [V2] (Method 24 nov., ConquestCapped 26 nov., Warcraft Tavern, Mobalytics via kami-labs)
- Élémentaire : jouable mais manque de mana. Restauration : mauvaise en solo, attendre la double spé au 40. [V2]
- Variante ConquestCapped : talents de mana Restauration jusqu'au 30, puis respé Amélioration. Les autres guides vont droit en Amélioration. [?] Les deux marchent ; la voie directe est plus simple.

### Build de talents (ordre Mobalytics, repris par kami-labs le 12 nov.) [1S indirecte]
| Niveaux | Talents (EN / FR d'après ConquestCapped FR) |
|---|---|
| 10-19 | Thundering Strikes 5 (Frappe foudroyante), Mental Dexterity 3 (Dextérité mentale), Ancestral Knowledge 2 (Connaissance ancestrale) |
| 20-29 | Shamanistic Focus 1 (Focalisation chamanique), Elemental Weapons 3 (Armes élémentaires), Ancestral Knowledge +1, **Stormstrike au 25**, Improved Ghost Wolf 2 (Loup fantôme amélioré), Flurry 2 (Rafale) |
| 30-39 | Improved Stormstrike 2 (Frappe-tempête amélioré), puis Restauration : Tidal Focus 5 (Focalisation des flots), Mindfulness 3 (Pleine conscience) |
| 40-49 | Mental Quickness 2 (Rapidité mentale), Flurry +1, Maelstrom Weapon 4 (Arme du Maelström), Totemic Focus 2 (Focalisation totémique), Water Shield (Bouclier d'eau) |
| 50-60 | Maelstrom Weapon 5, Rage of the Farseer (Rage long-voyante), Spirit Weapons (Armes spirituelles), Flurry, Ancestral Knowledge, Concussion 4 (Commotion) |

> ⚠ Hotfix du 15/12 : Tidal Focus réduit maintenant le coût en mana des soins de 2/4/6/8/10 % (1/2/3/4/5 % avant). Purification réduit aussi l'incantation de Healing Wave et Chain Heal de 0,1/0,2/0,3/0,4/0,5 s.

- Au niveau 16 : 7 points (+ points Legacy éventuels) → Thundering Strikes 5/5 puis Mental Dexterity. [D]
- Method : prendre Improved Ghost Wolf 2/2 juste après Stormstrike. [1S]
- **Noms FR** : une seule source (ConquestCapped FR, 13 déc.), Wowhead FR inaccessible. Douteux : la page nomme Stormstrike « Courroux naturel » mais Improved Stormstrike « Frappe-tempête amélioré ». **À vérifier en jeu.**

### Rotation de leveling [V2] (Method, ConquestCapped)
1. Poser Searing Totem (Magma Totem sur plusieurs mobs à partir du 26).
2. Flame Shock, puis mêlée.
3. Earth Shock quand dispo (interrompt aussi) ; Frost Shock si le mob fuit.
4. Fire Nova sur les packs (le totem de feu doit être posé).
5. Dès le 25 : Stormstrike à chaque CD. Dès le 40 : Lightning Bolt à 5 charges de Maelstrom.

### Arme et équipement
- Avant le 30 : **Rockbiter Weapon** (meilleur que Flametongue/Frostbrand à ces niveaux). 2 mains ou 1 main + bouclier. [V2]
- Au 30 : 2 mains lente + **Windfury Weapon**. [V2]
- Ramasser la Force et la puissance d'attaque (consigne Blizzard 6 nov.). [1S officielle]
- Armes repères Horde (Method) : Smite's Mighty Hammer (Deadmines 18+), Corpsemaker (Razorfen Kraul 29+), Ravager (SM Armurerie 37), The Chief's Enforcer (Zul'Farrak 45). [1S]

### Quêtes de classe Horde [V2 sauf mention]
| Niv. | Quête | Où | Récompense |
|---|---|---|---|
| 4 | Call of Earth | Canaga Earthcaller (Vallée des Épreuves, Durotar ; orc/troll) ou Seer Ravenfeather (Mulgore ; tauren) | Totem de terre + Stoneskin Totem |
| 10 | Call of Fire | Démarre chez un maître chaman → Kranal Fiss (Tarides), Telf Joolam (Durotar) | Totem de feu + Searing Totem + relique **Totem of Charged Flames** (ajout Forever) [1S] |
| 20 | Call of Water | Islen Waterseer (Tarides) ; étapes Tarides, Hillsbrad (Tarren Mill), Ashenvale, Silverpine | Totem d'eau + Healing Stream Totem |
| 30 | Call of Air | Prate Cloudseer (Mille Pointes) | Totem d'air, ouvre la suite d'arme |
| 30-40 | Elemental Aid → Eyes on the Sky → Storm, Earth, and Fire → Heed My Call → **The Tempest's Weapons** | Charlga Razorflank (Kraal de Tranchebauge), Prate/Rau (Mille Pointes), 20 Twisted Totems (Marécage d'Âprefange, Marais des Chagrins, Terres ingrates, Désolace), Bath'rah (Montagnes d'Alterac) | Au choix : **Rage of the Storm** (2M masse 3,60, +16 For, +10 % Stormstrike), Lightning's Grasp (élé), Tidebringer's Claw (resto) + bouclier Elementalist's Guard |

- Chaîne d'arme : LFCarry (21 nov.) et ExpCarry (4 déc.) concordent sur les quêtes et les récompenses ; ils divergent sur le PNJ de retour (Bath'rah direct vs Rau Cliffrunner). [?]
- Chaman **Windshaper Skyborne** : départ sur Zephras Isle, trajet de quêtes différent : **non trouvé** en détail.
- Le joueur est 16 : vérifier qu'il a bien fait **Call of Fire** (sinon pas de Searing Totem ni Fire Nova). Prochaine étape : Call of Water au 20. [D]
- Loup fantôme : appris **au niveau 20 chez le maître**, pas de quête. [V2]

## 3. Sorts clés par niveau (ID Wowhead Forever)

Source des ID : Method (liste complète) ; ID identiques chez ConquestCapped quand ils sont cités → [V2] sauf mention. URL : `https://www.wowhead.com/forever/spell=ID`.

| Niv. | Sort | ID |
|---|---|---|
| 1 | Lightning Bolt (Éclair) / Healing Wave / Rockbiter Weapon | 403 / 331 / 8017 |
| 4 | Earth Shock (Horion de terre) / Stoneskin Totem (quête) | 8042 / 8071 |
| 6 | Earthbind Totem | 2484 |
| 8 | Lightning Shield / Stoneclaw Totem | 324 / 5730 |
| 10 | Flame Shock (Horion de flammes) / Searing Totem (quête) / Strength of Earth Totem / Flametongue Weapon | 8050 / 3599 / 8075 / 8024 |
| 12 | **Fire Nova (sort Forever)** / Purge / Ancestral Spirit | 408341 / 370 / 2008 |
| 16 | Cure Poison | 526 |
| 18 | Tremor Totem | 8143 |
| 20 | Ghost Wolf / Frost Shock / Lesser Healing Wave / Frostbrand Weapon / Healing Stream Totem (quête) | 2645 / 8056 / 8004 / 8033 / 5394 |
| 20 | **Call of the Elements / Totemic Recall** (Forever) | 66842 / 36936 |
| 20 | Water Shield (talent) | 408510 [1S] |
| 22 | **Totemic Call** (Forever) / Poison Cleansing Totem / Cure Disease | 437009 / 8166 / 2870 |
| 25 | Stormstrike (talent) / Mana Tide Totem (talent) | 17364 [1S] / 16190 |
| 26 | Magma Totem / Mana Spring Totem | 8190 / 5675 |
| 28 | Flametongue Totem / Fire Resistance Totem | 8227 / 8184 |
| 30 | Windfury Weapon / Grounding Totem / Astral Recall / Reincarnation / Call of the Ancestors | 8232 / 8177 / 556 / 20608 / 66843 |
| 32 | Chain Lightning / Windfury Totem | 421 / 8512 |
| 40 | Chain Heal / Call of the Spirits / Rage of the Farseer / Lightning Mastery / Riptide | 1064 / 66844 / 425336 [1S] / 16166 [1S] / 408521 |
| 42 | Grace of Air Totem | 8835 |

- Armure de mailles au 40. [1S] (wiki, édité le 3 nov.)
- Rangs 60 via livre (tome) : Flame Shock r6, Healing Wave r10, Strength of Earth r5, Grace of Air r3. [1S]

## 4. Au niveau 60

### Amélioration (DPS mêlée)
- **Stats** : toucher 8 % d'abord (17 % max pour les sorts) > Force > Intelligence > Crit = Agilité. [V2 sur « toucher d'abord »] (Method 3 déc., ConquestCapped)
  - [?] Method leveling (24 nov.) dit Agilité > Force : contredit la consigne Blizzard du 6 nov. et le guide 60 du même site. Ne pas suivre.
  - Expertise 6,5 % : [1S] (Warcraft Tavern, données bêta).
- **Priorité** [V2] (Method 3 déc., ConquestCapped) : Flame Shock + Searing/Magma Totem → Stormstrike au CD → Lightning Bolt à 5 Maelstrom → Earth Shock → Fire Nova. En AoE, Fire Nova passe avant Stormstrike.
- Totems : Windfury Totem + Strength of Earth ; Grace of Air si un 2e chaman. Rage of the Farseer dans les fenêtres de burst.
- **Builds 60 [?]** :
  - ConquestCapped (13 déc.) : raid **17/32/2** (Flurry 5, Maelstrom 3, Ancestral Knowledge 3, Tidal Focus 2, Reverberation 3…) ; 17/34/0 si 8 % de toucher en équipement ; 17/26/8 en donjon. La page se contredit elle-même (17/33/1 dans l'historique).
  - Warcraft Tavern (bêta) : 8/35/8.
  - Method : build « standard » ou « toucher + mana » (Tidal Focus + Mindfulness), points exacts non lisibles.

### Élémentaire (DPS distance)
- Avis : faible en monocible de raid (rang D chez ConquestCapped), bon en AoE et en PvP. [1S] Le buff mana du 7 déc. peut changer ça.
- **Stats** : toucher des sorts **17 %** > puissance des sorts > Hâte > Crit > Intelligence > MP5 > Esprit. [V2 sur « toucher d'abord »] (Method 8 déc., ConquestCapped)
- **Monocible** [V2] (Method 8 déc., Warcraft Tavern) : Searing Totem → Flame Shock maintenu → Lightning Mastery + racial → Lightning Bolt en boucle. Chain Lightning hors Lightning Mastery : trop cher en mana (avis Method, antérieur ou égal au 8 déc.).
- **AoE** : Magma Totem → Fire Nova au CD → Lightning Mastery + racial → Chain Lightning en boucle pendant la fenêtre.
- Build : Warcraft Tavern 35/5/11 (Lightning Overload, Call of Thunder, Elemental Fury, Lightning Mastery, Mindfulness, Water Shield). Kami-labs : le build le plus joué en raid (Warcraft Logs, 13 déc.) n'est pas lisible en texte. [1S]

### Restauration (soigneur)
- Un des deux meilleurs soigneurs du jeu selon ConquestCapped. [1S]
- **Stats** : puissance de soin > Crit (recharge Water Shield) > Intelligence > MP5 > Esprit. Toucher inutile. [V2] (Method 3 déc., ConquestCapped)
- Rotation : Water Shield + totems → Riptide sur la cible principale → Chain Heal sur 3+ cibles groupées (prioriser la cible Riptide) → Healing Wave → Lesser Healing Wave en urgence. Nature's Swiftness (CD 3 min) pour un soin instantané. [V2]
- Build : Warcraft Tavern 0/10/41 (bêta). [1S]

### PvP (peu couvert)
- Élémentaire rang A en PvP selon ConquestCapped. [1S]
- Orc conseillé en PvP (Hardiness, Shatter Curse). [V2] (Method, Warcraft Tavern)
- Aucun contrôle dur ; Earthbind/Earthbound et Frost Shock comme ralentissements ; Purge pour retirer les buffs ennemis. [1S]

## 5. Pièges et conseils pratiques

- **Races Horde** : Orc, Tauren, Troll, **Windshaper Skyborne** (nouvelle race Horde, départ Zephras Isle). [V2]
  - Skyborne : Wind Blessed = **+1 % Hâte** selon l'article Blizzard (pré-lancement), **+2 %** selon Method / Warcraft Tavern / guided.news (patch plus récent). [?] Retenir 2 % (sources postérieures).
  - Method liste « Skyborne (Alliance) » comme race chaman : **faux**, seuls les Windshaper (Horde) peuvent être chamans. Alliance : nain uniquement.
  - Achat séparé requis pour les Skyborne : [1S] (résumé de recherche, non lu sur page officielle).
  - Racials revus : Blood Fury CD 2 min, Berserking 15 s, Tauren Endurance +5 % PV, Plainsrunning (vitesse hors monture). [1S] (guided.news)
- **Métiers** : Travail du cuir + Dépeçage (cuir jusqu'au 40) ; **Cuisine** indispensable (buff de nourriture = +5 % XP sur les kills, 15 min) ; Secourisme pour économiser la mana. [V2] (Method, ConquestCapped)
- **Feu de camp** toutes les heures ; Cozy Sleeping Bag = +3 % XP 2 h (longue chaîne). [1S] (Method)
- Talents Legacy pour le leveling : **Thrill of Adventure** (PV et mana après les kills, hors instance) ou **Talented** (points de talent plus tôt). [V2]
- Consommables : potions de mana (sources), Major Mana Potion et Demonic Rune dans les simulations élé. Liste détaillée : **non trouvée** (icônes non lisibles chez Method).
- Donjons : les quêtes donnent moitié moins de bonus d'XP qu'en Classic, les mobs moins d'XP. [1S] (ConquestCapped)
- L'Amélioration peut tanker les donjons de leveling : 1 main + bouclier, Rockbiter Weapon, Spirit Weapons, Fire Nova, Earth Shock. [V2]
- Astral Recall (niv. 30) : 2e pierre de foyer, CD 15 min. [1S] (Warcraft Tavern)
- L'aspect lumineux du Loup fantôme est temporaire selon un designer (Icy Veins, titre seul lu). [1S]

## 6. Points non vérifiés / contradictoires (résumé pour l'assistant)

- Niveaux de Call of the Ancestors / Call of the Spirits (30/40, ordre des noms incertain).
- Valeur de Flurry après le 12 nov. (30 % au 2 nov., pas reconfirmé).
- Rage of the Farseer : vitesse d'attaque seule (2 sources) ou attaque + incantation (Method).
- Build 60 Amélioration : trois propositions différentes, aucune n'est officielle.
- Noms français des talents : une seule source, incohérente sur Stormstrike.
- Cooldown de Fire Nova : non trouvé.
- Sorties d'Icy Veins et Mobalytics non lues directement (blocage 403).

## 7. URL consultées (date vue sur la page)

- https://news.blizzard.com/en-us/article/24302097/world-of-warcraft-forever-class-deep-dives-mage-and-shaman — pas de date affichée (pré-lancement, en partie périmé)
- https://news.blizzard.com/en-us/article/24302071/wow-forever-meet-the-new-skyborne — pas de date affichée
- https://worldofwarcraft.blizzard.com/en-us/news/24315281/ — journal des hotfixs Forever, 15 déc. 2026
- https://us.forums.blizzard.com/en/wow/t/class-tuning-incoming-%E2%80%93-december-4-7/2438971 — 4 déc. 2026
- https://us.forums.blizzard.com/en/wow/t/class-tuning-incoming-november-10/2404092/1 — 6 nov. 2026
- https://us.forums.blizzard.com/en/wow/t/2403040/9 — hotfixs du 12 nov. 2026
- https://www.warcrafttavern.com/forever/news/wow-forever-pre-launch-class-changes-bug-fixes/ — 4 nov. 2026 (notes du 2 nov.)
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 — 4 déc. 2026
- https://www.warcrafttavern.com/forever/guides/shaman-leveling/ — pas de date (bêta niv. 30)
- https://www.warcrafttavern.com/forever/guides/shaman/ — pas de date (bêta)
- https://www.warcrafttavern.com/forever/guides/shaman-totems/ — pas de date
- https://www.warcrafttavern.com/forever/guides/elemental-shaman/ — pas de date (pré-60)
- https://www.method.gg/wow-forever/wow-forever-shaman-leveling-guide-and-talents — 24 nov. 2026
- https://www.method.gg/wow-forever/all-class-spells/shaman — pas de date
- https://www.method.gg/wow-forever/class-guides/enhancement-shaman — 3 déc. 2026 (patch 1.60.1)
- https://www.method.gg/wow-forever/class-guides/enhancement-shaman/talents — 3 déc. 2026
- https://www.method.gg/wow-forever/class-guides/enhancement-shaman/rotation-and-playstyle — 3 déc. 2026
- https://www.method.gg/wow-forever/class-guides/elemental-shaman — 8 déc. 2026
- https://www.method.gg/wow-forever/class-guides/elemental-shaman/rotation-and-playstyle — 8 déc. 2026
- https://www.method.gg/wow-forever/class-guides/restoration-shaman — 3 déc. 2026
- https://conquestcapped.com/guides/wow-forever/wow-forever-shaman-leveling/ — 26 nov. 2026
- https://conquestcapped.com/guides/wow-forever/wow-forever-shaman-talents/ — 21 nov. 2026
- https://conquestcapped.com/guides/wow-forever/wow-forever-shaman-totem-quests/ — 25 nov. 2026
- https://conquestcapped.com/guides/wow-forever/wow-forever-shaman-abilities/ — date non relevée
- https://conquestcapped.com/guides/wow-forever/wow-forever-enhancement-shaman-guide/ — 5 déc. 2026 (mentionne le 7 déc.)
- https://conquestcapped.com/guides/wow-forever/wow-forever-elemental-shaman-guide/ — 5 déc. 2026 (idem)
- https://conquestcapped.com/guides/wow-forever/wow-forever-restoration-shaman-guide/ — date non relevée
- https://conquestcapped.com/guides/fr/wow-forever/wow-forever-enhancement-shaman-talents/ — 13 déc. 2026
- https://kami-labs.fr/wow-forever/build-chaman-amelioration-leveling-wow-forever/ — 12 nov. 2026 (reprend Mobalytics)
- https://kami-labs.fr/en/wow-forever/build-chaman-elementaire-wow-forever/ — publié 14 sept., données jusqu'au 13 déc. 2026
- https://kami-labs.fr/en/wow-forever/reponse-blizzard-chamans-wow-forever/ — 7 nov. 2026
- https://guided.news/en/news/wow-forever-elemental-mastery-beta-build-class-race-changes/ — 7 nov. 2026
- https://guided.news/en/news/wow-forever-elemental-mastery-mage-shaman-overhauls/ — 3 nov. 2026
- https://www.dtgre.com/2026/11/wow-forever-lava-burst-missing-call-of-thunder.html — 4 nov. 2026 (aucune source citée)
- https://lfcarry.com/guides/wow-forever-shaman-weapon-quest — 21 nov. 2026
- https://expcarry.com/wow-forever-tempests-weapons-quest — 4 déc. 2026
- https://warcraft.wiki.gg/wiki/Shaman_abilities_(Forever) — édité le 3 nov. 2026 (avant sortie)
- Bloquées (403, non lues) : wowhead.com/forever/*, icy-veins.com/wow-forever/*, mobalytics.gg/wow-forever/*
