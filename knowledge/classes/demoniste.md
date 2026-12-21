# Démoniste : WoW Forever (1.60.1) : fiche vérifiée

> **Consigne pour l'assistant** : Forever n'est PAS WoW Classic. Les « Curses » de dégâts sont devenues des **Banes** (Plaies), Curse of Shadow n'existe plus, les pierres de feu/sort sont des huiles d'arme, Life Tap dépend de l'Esprit, les démons montent avec l'équipement, les DoT font des critiques et les 3 arbres de talents sont refaits (Wrack, Bane of Havoc, Incinerate, Demonic Pact…). Ne réponds jamais de mémoire Classic sur les talents, les valeurs ou les builds. Si un point manque ici, dis « non vérifié pour Forever ».

## 0. En-tête

- Rédigée le 15/12/2026. Client 1.60.1 (sortie le 4/11/2026, niveau max 60, 51 points de talent, premier point au niveau 10).
- Légende : **[V2]** 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord · **[D]** déduit par moi · **[Classic]** info Classic non confirmée pour Forever.
- **Hotfixes pris en compte** : tout le fil Blizzard « WoW: Forever Hotfixes » (message récapitulatif mis à jour jusqu'au **14/12**, lu en entier le 15/12). Détail daté en section 3.
  - Concernent le démoniste : 6/11, 9/11, 10/11, 13/11, 20/11, 23/11, 25/11, 1/12, 3/12, 7/12, 8/12 (publié le 9/12 : familiers), 11/12 (Drain Life).
  - **Retouches de classes des 4 et 7/12 : rien pour le démoniste** [V2 : article Warcraft Tavern du 4/12 + Timesaver « la dernière retouche n'a aucun changement démoniste », vérifié après le 11/12].
  - 12/12 (soigneurs, guerriers) et 14/12 : rien pour le démoniste [1S, fil Blizzard].
- **Données locales** : addon ForeverGuides (`C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\`) : arbres de talents extraits du client au 24/11 (`TalentTrees.lua`), liste des sorts au 14/11 (`Abilities_WARLOCK.lua`). Fiable pour la structure des arbres et les textes d'infobulle à cette date ; ne contient pas les hotfixes postérieurs.
- **Sources lues et leur date** :
  - Blizzard : « Class Deep Dives — Rogue and Warlock » (7/10, bêta) ; fil des hotfixes (jusqu'au 14/12).
  - Warcraft Tavern (Zephan) : guide classe (11/11), Affliction (11/11), Démonologie (1/11), Destruction (3/11), leveling (sans date, cite Wrack d'après le 10/11) ; actus hotfixes 6/11, 4/12, 9/12.
  - Method (Roguery) : leveling (10/12) ; guides 60 Affliction / Démonologie / Destruction (29/11).
  - Metabot : comparatif Forever/Classic tiré du client 1.60.1.71346 (sans date).
  - Timesaver.gg (vendeur de services, prudence) : vue d'ensemble (8/12), PvP Démo (8/12), PvP Affli (5/12), vérifiés après le 11/12.
  - warcraft.wiki.gg « Warlock abilities (Forever) » (19/10). Kami-labs (FR, build Démo, données WCL du 13/12). Conquestcapped FR (vendeur ; sorts 7/11, talents 30/11) : utilisé surtout pour les noms français. allthings.how (11/11).
- **Bloqués (403)** : Icy Veins, fiches de sorts Wowhead (`/forever/spell=`, `/forever/fr/`). Pas lus : Mobalytics. **Recherche web épuisée** en fin de travail : pas de classement DPS réel (logs) vérifié.
- **Guides périmés** : tout texte d'avant le 10/11 décrit l'ancien Wrack (+X % aux DoT) et l'ancien Soul Siphon. Tout texte d'avant le 8/12 ignore les +25 % PV des familiers et −20 % de leurs dégâts en mêlée. Les guides Warcraft Tavern 60 datent de début novembre.

## 1. Pièges Forever vs Classic (section la plus importante)

### Malédictions → Plaies (Banes) [V2 Blizzard, Warcraft Tavern, Metabot]
- **Curse of Agony** devient **Bane of Agony** (Plaie d'agonie) ; **Curse of Doom** devient **Bane of Doom** (Plaie funeste). FR [V2 Kami-labs, Conquestcapped].
- **Une seule Plaie par démoniste sur une cible**, mais on peut avoir **une Plaie ET une Malédiction** à soi sur la même cible.
- **Curse of Shadow supprimée.** **Curse of the Elements** (Malédiction des éléments) touche maintenant **toutes les écoles magiques** (Arcane, Nature, Sacré inclus).
  - Rangs : 20, 30, 40, 50 [V2 Metabot, Warcraft Tavern, wiki]. Rang 1 : −30 résistances, +4 % de dégâts magiques subis ; rang 3 (40) : +8 % ; rang 4 (50) : −75 résistances, +10 % [1S Metabot ; 8 % au rang 3 par WT].
- **Curse of Recklessness** : ne fait plus que baisser l'armure (−505 au rang max, contre 2 640 en Classic) et empêcher la fuite. **N'augmente plus les dégâts de la cible** [V2 WT, Metabot]. Elle annule la Peur : ne jamais la poser sur une cible qu'on veut apeurer.
- **Curse of Exhaustion** : talent Affliction, **ralentit de 30 %** pendant 12 s (10 % en Classic) [V2].
- **Curse of Tongues** : −60 % de vitesse d'incantation au rang max [1S WT].
- **Amplify Curse** : +50 % à la prochaine Curse of Weakness **ou Bane of Agony** (toute la durée), +20 % à la prochaine Curse of Exhaustion. Recharge 3 min, **hors temps global** [V2 addon, WT].

### Sorts ajoutés (talents)
- **Wrack** (FR probable « Calvaire » [D, cité sans équivalent anglais par Conquestcapped]) : talent Affliction de 31 points, demande Siphon Life [V2].
  - Canalisation de 6 s, dégâts d'Ombre chaque seconde (25/s dans l'infobulle du client au 24/11).
  - **Pendant la canalisation, Corruption, Siphon Life et Bane of Agony sur la cible tickent 100 % plus vite** (durée inchangée : Agony dure toujours 24 s mais tick deux fois plus souvent) [V2 hotfix 10/11, addon].
  - Version bêta/lancement (« +10 % aux DoT pendant 6 s ») **supprimée le 10/11**, et dégâts de Wrack −30 % le même jour.
- **Bane of Havoc** (FR « Plaie de tumulte » [1S Conquestcapped]) : talent Destruction de 21 points (palier « médaille d'or »), dispo vers le **niveau 30** [V2].
  - 5 min. **15 % de tous vos dégâts faits aux autres cibles sont aussi infligés à la cible maudite.** Une seule cible à la fois. Occupe votre emplacement de Plaie (pas d'Agony/Doom sur la même cible).
  - Hotfix 10/11 : déclenche maintenant le temps global. Hotfix 1/12 : corrigé quand on change de cible ou que la cible disparaît.
- **Incinerate** (Incinérer [1S Conquestcapped]) : talent Destruction de 31 points, demande Bane of Havoc, **niveau 40** [V2].
  - 2,5 s d'incantation, 30 m. +25 % de dégâts si la cible a votre Immolate.
  - Rangs 2 et 3 aux niveaux 50 et 60 ; rang 3 : 201-233 Feu, 325 mana [1S Metabot]. Rang 1 : 90-104 (Metabot) ou 100-114 (infobulle addon) [≠ mineur].
  - Hotfix 9/11 : n'est plus accessible aux autres spés. Hotfix 23/11 : Intensity marche enfin dessus.
- **Conflagrate** : n'est plus le talent de 31 points de Classic : palier de 16 points, **niveau 25** [V2]. Rangs 1 (25) et 2 (32) ajoutés ; rang 2 : 107-137 Feu, recharge 10 s [1S Metabot]. Rang au 60 : 251-313 [1S Metabot].
- **Shadowburn** : talent de 11 points (**niveau 20**). Nouveau : rend un Fragment d'âme si une cible qui donne XP/honneur meurt dans les **8 s** (5 s en Classic) ; portée 30 m [V2 addon, Metabot].
- **Decimation, Demonic Brand, Demonic Pact, Soul Harvest, Pandemic, Malevolence…** : voir section 2.

### Supprimé [V2 Blizzard, Metabot]
- **Curse of Shadow**, **Dark Pact** (Pacte noir).
- Talents retirés : Improved Curse of Weakness, Improved Drain Life, Improved Drain Mana, Improved Curse of Exhaustion, Improved Healthstone, Fel Intellect, Fel Stamina, Improved Subjugate Demon (ex-Improved Enslave), Improved Firestone, Improved Spellstone, Improved Firebolt, Improved Lash of Pain, Devastation, Apocalypse, Improved Immolate, Emberstorm.
- **Pierres de rencontre** : n'invoquent plus. **Ritual of Summoning est le seul moyen d'invoquer** un joueur [V2 Method, WT].

### Sorts de base modifiés
- **Life Tap** (Connexion) : dépend de l'**Esprit**, plus de la puissance des sorts [V2 Blizzard, WT]. Rang max : 424 PV convertis + 1 mana par point d'Esprit (1,2 avec Improved Life Tap 2/2) [1S WT]. Ne compte pas comme dépense de mana (la régén d'Esprit continue) [1S WT]. Au niveau 6, un tap coûte environ un tiers de la vie [1S WT].
- **Drain Soul** (Siphon d'âme) : chaque tick a une chance croissante de donner un Fragment, jusqu'à être garanti [1S Blizzard] ; WT précise que la chance par tick reste faible et qu'un **kill pendant la canalisation donne toujours un fragment** [1S]. Méthode : Drain Soul rang 1 pour achever.
- **Firestone / Spellstone** : ne sont plus des mains gauches. Ce sont des **huiles d'arme cumulables avec les autres enchantements temporaires (ex. huile de sorcier)** [V2 Blizzard, WT].
  - Firestone : + dégâts de Feu et + critique. Spellstone : + dégâts d'Ombre et + hâte [V2].
- **Drain Life** : hotfix 11/12, rangs 1-4 +20 %, rang 5 +9 %, rang 6 inchangé (aide au leveling, rien au 60) [1S Blizzard].
- **Fear** : portée **20 m** dans Forever [1S WT].
- **DoT** : peuvent faire des **coups critiques** (×1,5 de base ; ×2 avec Pandemic) [V2 Blizzard, WT, Method]. Dégâts **recalculés à chaque tick** (plus besoin de « snapshot » : un buff lancé après la pose profite aux DoT déjà en place) [1S WT]. **Plus de limite de 16 débuffs** [1S WT].
- **Valeurs de base** du client (rang max) [1S Metabot] : Shadow Bolt 253-283 (482-538 en Classic), Immolate 158 + 275 sur 15 s, Corruption 438 sur 18 s, Searing Pain 105-123, Soul Fire 383-479, Bane of Doom 1 742 (3 200), Shadowburn 251-281. **Ne pas en conclure que le démoniste est nerfé** : les coefficients et le scaling Forever ne sont pas vérifiés [D].
- **Talents** : premiers points au 10 ; paliers « médaille d'or » à 11, 16, 21 et 31 points. Respé chez le maître de classe d'une capitale. **Double spé au 40** [V2 Blizzard, WT]. Le talent d'héritage « Talented » (système Legacy) débloque les talents jusqu'à 5 niveaux plus tôt [1S WT].

### Démons (résumé, détail en section 4)
- **Les démons montent avec vos stats d'équipement** (le volet personnage montre ce qu'ils récupèrent) [V2 Blizzard, WT]. Kami-labs (bêta) : le familier passerait de ~7 % à ~35 % de vos dégâts [1S].
- **Les AoE de boss ne font que 50 % aux démons** [1S WT].
- **Incubus** ajouté (identique à la Succube, nom générique « Sayaad ») [V2].
- **Demonic Sacrifice** refait : buff de **2 h**, effets différents (section 4).
- Bouton « Stay » remplacé par **Move To** (on clique où envoyer le démon) [1S WT].

### Races (Forever)
- Démoniste possible en **Humain, Gnome, Orc, Mort-vivant et Troll (nouveau)** [V2 addon, Metabot, Method].
- Racials refaits (détail en section 5).

### Hotfix général du 1/12 (toutes classes) [V2]
- 1 point d'Endurance au-delà de 20 = **15 PV** (au lieu de 10). Nourriture, bandages, potions de soin +25 %. Boissons +25 % de mana.
- **Monstres extérieurs +20 % de dégâts**, donjons 50+ +10 %.
- Le 8/12, en compensation : familiers +25 % PV, Health Funnel +25 %, **Healthstones +25 %** (tous rangs) [V2 Blizzard, WT].

## 2. Talents Forever (les 3 arbres, valeurs au rang max)

Source principale : infobulles du client au 24/11 (addon ForeverGuides), recoupées avec Blizzard, Metabot et Warcraft Tavern. Niveau d'accès sans le bonus Legacy : rang 1 (0 pt) dès 10, rang 2 (5 pts) dès 15, rang 3 dès 20, rang 4 dès 25, rang 5 dès 30, rang 6 dès 35, rang 7 dès 40.

### Affliction
| Rang | Talent (FR si trouvé) | Pts | Effet au max |
|---|---|---|---|
| 1 | Improved Life Tap | 2 | +20 % de mana par Life Tap |
| 1 | Suppression | 5 | **+5 % de toucher**, −20 % de menace (refait) |
| 1 | Improved Corruption | 5 | Corruption −2 s (instantanée) et +10 % de dégâts |
| 2 | Grim Reach | 2 | Allonge la portée des DoT et de Fear (texte absent du client) [≠ voir §15] |
| 2 | Soul Harvest (Récolte d'âmes [1S]) | 2 | Tuer une cible sous Drain Soul : +100 % de régén de mana 10 s et 100 % de régén pendant l'incantation |
| 2 | Improved Drains | 3 | +20 % à Drain Life, Drain Soul et Wrack |
| 3 | Improved Bane of Agony | 2 | +10 % de dégâts d'Agony |
| 3 | Fel Concentration (Concentration corrompue [1S]) | 3 | 70 % de résistance au recul sur Drain Life, Drain Mana, Drain Soul, Wrack |
| 3 | Amplify Curse | 1 | voir §1 |
| 3 | Pandemic (Pandémie [V2]) | 3 | +100 % au bonus de critique de Corruption, Agony, Doom, Drain Soul, Drain Life, Siphon Life, Wrack (crit ×2) |
| 4 | Malevolence (Malveillance [1S]) | 5 | +5 % de critique des sorts d'Ombre |
| 4 | Nightfall | 2 | 4 % de chance (Corruption, Drain Soul, Drain Life, Wrack) de rendre le prochain Shadow Bolt instantané |
| 4 | Curse of Exhaustion | 1 | 16 pts, demande Amplify Curse ; −30 % de vitesse 12 s |
| 5 | Siphon Life (Siphon de vie) | 1 | DoT qui soigne, 30 s |
| 5 | Soul Siphon | 3 | Drain Life, Drain Soul, Wrack : +4/8/12 % par DoT parmi **Corruption, Siphon Life, Bane of Agony** (max 36 %) [V2 hotfix 10/11] |
| 6 | Shadow Mastery | 5 | + dégâts d'Ombre : **5 % (client) ou 10 % (WT)** [≠] |
| 7 | Wrack | 1 | voir §1 ; demande Siphon Life |

### Démonologie
| Rang | Talent | Pts | Effet au max |
|---|---|---|---|
| 1 | Improved Health Funnel (Captation de vie améliorée [1S]) | 2 | +40 % de transfert, −30 % de coût en vie, −100 % de menace, utilisable quelle que soit la vie du démon |
| 1 | Improved Imp | 3 | Firebolt +30 %, Fire Shield +30 % (n'affecte plus Blood Pact) |
| 1 | Demonic Embrace | 5 | +15 % d'Endurance (ne baisse plus l'Esprit) |
| 1 | Unholy Power | 5 | +10 % de dégâts du démon (Imp, Voidwalker, Sayaad, Felhunter) |
| 2 | Demonic Aegis | 2 | Demon Skin / Demon Armor +30 % |
| 2 | Improved Voidwalker | 3 | Torment, Consume Shadows, Sacrifice, Suffering +30 % (inchangé) |
| 2 | Fel Vitality (Vitalité corrompue [1S]) | 3 | Démon +15 % PV et mana, **vous +15 % de mana max** |
| 2 | Demonic Energies (Énergie démoniaque [1S]) | 2 | Soigne le démon de 15 % de vos dégâts de sorts ; le démon reçoit 100 % du mana de vos Life Tap |
| 3 | Improved Sayaad | 3 | Lash of Pain et Soothing Kiss +30 %, Seduction et Lesser Invisibility +30 % de durée |
| 3 | Demonic Sacrifice (Sacrifice démoniaque) | 1 | 11 pts ; buff de 2 h (section 4) |
| 3 | Master Summoner | 2 | Invocations −4 s et −40 % de mana |
| 4 | Decimation | 2 | Recharge de Soul Fire −90 %. Shadow Bolt ou Searing Pain sur une cible **sous 35 %** : elle prend +6 % de dégâts, et 10 s de Soul Fire −40 % d'incantation **sans Fragment** |
| 4 | Fel Domination | 1 | 16 pts, demande Master Summoner 2/2 ; prochaine invocation −6 s et −50 % mana ; recharge 5 min (15 min en Classic) [Metabot] |
| 4 | Demonic Brand (Marque démoniaque [1S]) | 3 | Searing Pain −50 % de menace et marque 10 s : les 6 prochaines attaques du démon font des dégâts Feu/Ombre en plus (~65-68 au 60 + 7,8 % de la PdS d'Ombre) et beaucoup de menace pour un démon tank |
| 5 | Improved Felhunter | 3 | Tainted Blood, soin de Devour Magic, Paranoia +30 % ; Spell Lock −6 s |
| 5 | Soul Link (Lien spirituel) | 1 | 21 pts, demande Demonic Sacrifice ; **30 % des dégâts subis passent au démon, +3 % de dégâts pour vous deux** |
| 5 | Demonic Knowledge (Connaissance démoniaque) | 3 | Vous et le démon : + PdS égale à **100 % de votre niveau** (60 au 60) tant qu'un démon est invoqué (33 % en bêta) |
| 6 | Master Demonologist (Maître démonologue) | 5 | Bonus selon le démon actif (section 4) |
| 7 | Demonic Pact (Pacte démoniaque) | 1 | Demande Soul Link. Invoquer un **autre** démon n'annule plus Demonic Sacrifice (ré-invoquer le démon sacrifié l'annule) |

### Destruction
| Rang | Talent | Pts | Effet au max |
|---|---|---|---|
| 1 | Destructive Reach | 2 | +20 % de portée de **tous** les sorts de dégâts |
| 1 | Improved Shadow Bolt | 5 | Un crit de Shadow Bolt : la cible prend **+20 % de dégâts d'Ombre de VOS attaques** 12 s. **Plus de charges**, les autres ne le consomment plus |
| 1 | Bane | 5 | Shadow Bolt, Immolate, Incinerate −0,5 s ; Soul Fire −2 s |
| 2 | Molten Skin (Peau de la fournaise [V2]) | 5 | −10 % de tous les dégâts subis |
| 2 | Cataclysm | 3 | −10 % de mana sur les sorts de Destruction |
| 2 | Aftermath | 5 | Impact d'Immolate +50 % ; Conflagrate hébète (−50 % vitesse, 5 s) |
| 3 | Ruin (Ruine) | 5 | +100 % au bonus de crit des sorts de Destruction |
| 3 | Shadowburn (Brûlure de l'ombre) | 1 | 11 pts (voir §1) |
| 4 | Intensity | 3 | 70 % de résistance au recul sur **tous** les sorts de Destruction |
| 4 | Agonizing Flames (Flammes déchirantes [1S]) | 3 | Searing Pain +10 % de crit ; **+10 % de dégâts de tous les sorts de Destruction** |
| 4 | Conflagrate (Conflagration) | 1 | 16 pts |
| 5 | Pyroclasm | 2 | Demande Intensity 3/3 ; Soul Fire 26 % d'étourdir 3 s ; Rain of Fire et Hellfire 26 % sur la durée |
| 5 | Bane of Havoc | 1 | 21 pts (voir §1) |
| 5 | Fire and Brimstone (Feu et soufre [V2]) | 3 | Demande Conflagrate ; +25 % de crit de Conflagrate |
| 6 | Shadow and Flame (Ombre et flammes [V2]) | 5 | Conflagrate : + dégâts d'Ombre 20 s ; Shadowburn : + dégâts de Feu 20 s ; Conflagrate **ne consomme plus Immolate** et Shadowburn **rend son Fragment** (100 % à 5/5). Valeur du bonus : **20 %** (WT, Metabot, Conquestcapped) ou **10 %** (infobulle client 24/11) [≠] |
| 7 | Incinerate | 1 | Demande Bane of Havoc (voir §1) |

## 3. Hotfixes et retouches (chronologique, jusqu'au 15/12)

Source : fil Blizzard « WoW: Forever Hotfixes » [1S officiel], recoupé quand indiqué.
- **6/11** [V2 WT] : Voidwalker **+~40 PV de base** à tous les niveaux. Soul Siphon ne fait plus augmenter Wrack par lui-même. Racial Orc **Command** : certains sorts de démon en profitaient trop (corrigé, les familiers d'orc tapent un peu moins).
  - Annonce du 6/11 (Kaivax) : « les Voidwalkers ne sont pas aussi solides comme tanks que voulu ; l'objectif est une efficacité proche de Classic Era » [1S WT].
- **9/11** : finir la quête « Summon Felsteed » donne bien la monte apprenti (sinon invoquer le Felsteed une fois la donne). Incinerate n'est plus accessible aux autres spés.
- **10/11** [V2 allthings.how] : Imp, Voidwalker, Incubus, Succubus **+~15 % de PV de base** ; Firebolt de l'Imp plus fort aux rangs 1-4. Son du fouet de la Succube corrigé. **Refonte de Wrack et de Soul Siphon** (voir §1-2). Bane of Havoc déclenche le temps global.
- **13/11** : Siphon Life rang 1 ne se lance plus sous silence.
- **20/11** : exploit corrigé (Demonic Aegis « figé » dans Demon Armor puis talent retiré) ; Demonic Aegis et Demon Skin sont retirés quand on désapprend les talents.
- **23/11** : Intensity fonctionne sur Incinerate.
- **25/11** : les familiers avaient 0 % de crit en mêlée (corrigé). Succube/Incube avaient 5 % de crit de trop (corrigé). **Monte compagnon (Journeyman Riding) donnée par la quête « Dreadsteed of Xoroth »** ; ceux qui l'ont déjà finie la reçoivent gratuitement auprès de **Zevrost** (Cleft of Shadow, Orgrimmar, Horde) ou **Ursula Deline** (Slaughtered Lamb, Hurlevent, Alliance).
- **1/12** : Succube/Incube : crit des sorts corrigé. Wrack ne se remet plus sur les barres à chaque changement de spé. Demonic Sacrifice n'est plus perdu à la connexion avec un démon actif via Demonic Pact. Bane of Havoc corrigé (changement de cible, cible disparue). Soulstone marche avec Esprit de rédemption. Le Magician's Cord (Undermine Reals) est disponible aux démonistes. + changements généraux (§1).
- **3/12** : Demonic Aegis ne fait plus tomber Demon Skin / Demon Armor à l'entrée ou sortie d'instance.
- **4/12 et 7/12 (retouches de classes)** : aucun changement démoniste [V2].
- **7/12** : Draconic Infused Emblem ne se déclenche plus sur les transferts nuls de Soul Link. Potion of Demon Slaying corrigée.
- **8/12 (publié le 9/12, « familiers »)** [V2 Blizzard, WT, Kami-labs] :
  - **Tous les familiers : PV de base +25 %, scaling de PV +25 %, dégâts d'attaque auto −20 %** (correction d'un bug qui leur donnait trop de dégâts).
  - **Health Funnel +25 %**. Healthstones +25 % (tous rangs).
  - Monte apprenti parfois pas apprise avec la monture du 40 : invoquer la monture de classe la donne si les quêtes sont faites.
  - Touch of the Grave (Mort-vivant) : 4 % des PV max en dégâts (au lieu de 5 %), soin +25 %.
- **11/12** : Drain Life rangs 1-4 +20 %, rang 5 +9 %. Élixirs de 30 min → 1 h ; flacons moins chers à fabriquer (Supreme Power : 20 Dreamfoil + 6 Mountain Silversage). Buffs mondiaux (Warchief's Blessing, etc.) actifs dans toutes les capitales, plus dans les zones de départ orc/humaine.
- **14/12** : rien pour le démoniste ; butin de raid légèrement amélioré.

## 4. Démons (familiers) : rôles, sorts, Sacrifice

### Rôles [V2 WT, Method]
| Démon | Niveau | Rôle |
|---|---|---|
| Imp (Diablotin) | 1, quête | Dégâts à distance faibles après 10 ; **Blood Pact** (Endurance au groupe) ; gardé en Démo Feu ou Destro « version Imp » |
| Voidwalker (Marcheur du Vide) | 10, quête | **Tank** ; Sacrifice = gros bouclier d'urgence (le démon disparaît) |
| Succubus / Incubus (Sayaad) | 20, quête | **Plus gros dégâts** ; Seduction (humanoïde, jusqu'à 15 s). Démon de leveling standard dès 20 |
| Felhunter (Chasseur corrompu) | 30, quête | Spell Lock (interruption), Devour Magic (dissipe, enlève un Polymorph allié) ; PvP et donjons à lanceurs |
| Infernal (Inferno) | 50 | Temporaire, réactif ; inutile en leveling [1S WT]. Wiki : lié à la quête « Kroshius' Infernal Core » [≠ trainer ou quête] |
| Doomguard (Ritual of Doom) | 60 | Temporaire, réactif, risqué [1S WT] |

### Sorts des démons (grimoires chez le maître des démons) [V2 wiki, WT]
- Imp : Firebolt (1), Blood Pact (4), Phase Shift (12), Fire Shield (14).
- Voidwalker : Torment (10), Sacrifice (16), Consume Shadows (18), Suffering (24).
- Sayaad : Lash of Pain (20), Soothing Kiss (22), Seduction (26), Lesser Invisibility (32).
- Felhunter : Devour Magic (30), Tainted Blood (32), Spell Lock (36), Paranoia (42).
- **Torment** : la menace monte pendant les 5 niveaux suivant chaque nouveau rang puis plafonne. **Acheter chaque rang dès qu'il sort**, sinon le Voidwalker perd l'aggro [1S WT].

### Demonic Sacrifice (2 h, annulé si on invoque un démon, sauf Demonic Pact) [V2 addon, WT, Timesaver]
| Démon sacrifié | Buff |
|---|---|
| Imp | **+15 % de dégâts d'Ombre** (« Burning Shadow ») |
| Sayaad | **+15 % de dégâts de Feu** |
| Voidwalker | 2 % du mana max toutes les 4 s |
| Felhunter | 3 % de la vie max toutes les 4 s |

### Master Demonologist 5/5 (vous et le démon, tant qu'il est actif) [V2]
- Imp : +10 % de dégâts de Feu. Sayaad : +10 % d'Ombre. Voidwalker : −10 % de dégâts physiques subis. Felhunter : −10 % de dégâts magiques subis.
- **Combo Démo** : Sacrifice (15 %) + Master Demonologist (10 %) + Soul Link (3 %) ≈ **+30 % sur une école** [1S WT]. Imp sacrifié + Sayaad dehors = Ombre ; Sayaad sacrifié + Imp dehors = Feu.

### État des démons après hotfixes [V2]
- Voidwalker : +40 PV (6/11), +15 % (10/11), +25 % PV de base et de scaling (8/12) → tank nettement plus solide qu'au lancement.
- Tous : −20 % de dégâts en mêlée le 8/12 (le Sayaad tape moins fort qu'avant le 8/12) [D : impact exact non chiffré].
- Pratique : assigner Attaque et Suivre à des touches faciles ; Move To pour sortir le démon des zones de boss [1S WT].

## 5. Leveling 1-60

### Choix de spé
- **Affliction recommandée** (Method 10/12, WT, Timesaver) [V2]. DoT instantanés, peu de pauses, drain-tank dès 30.
- **Démonologie** : forte à partir de **Demonic Brand** (le Sayaad tient l'aggro sur 2-3 mobs). WT : jouer Affli jusqu'au 27, puis respé tout en Démo [1S].
- **Destruction** : la plus faible en autonomie (boit plus souvent), la meilleure en donjon et la seule avec une AoE qui monte (Rain of Fire 20, Hellfire 30, Bane of Havoc) [V2].

### Build Affliction sans respé (Warcraft Tavern, final 41/7/3)
| Niveaux | Points |
|---|---|
| 10-17 | Improved Corruption 5/5, puis Suppression 3/5 |
| 18-24 | Unholy Power 5/5, Demonic Energies 2/2 (arrivée du Sayaad) |
| 25-30 | Improved Drains 3/3, Amplify Curse, Improved Bane of Agony 2/2 (prêt pour le drain-tank au 30) |
| 31-40 | Suppression 5/5, Pandemic 3/3, Improved Life Tap 1/2, Siphon Life (37), Soul Siphon 3/3 |
| 41-47 | Improved Life Tap 2/2, Shadow Mastery 5/5, **Wrack au 47** |
| 48-60 | Malevolence 5/5, Fel Concentration 3/3, Nightfall 2/2, Improved Shadow Bolt 3/5 |
- Variante : respé au 40 tout en Affli (31 pts) pour avoir Wrack dès 40, puis reprendre Unholy Power et Demonic Energies (41-47) [1S WT].
- Options : Fel Concentration plus tôt si Drain Life est souvent repoussé ; Grim Reach, Curse of Exhaustion, Demonic Embrace sur serveur PvP.
- **Method (10/12)** commence autrement : Suppression 4, Improved Corruption 5, Improved Life Tap 1, Pandemic, Fel Concentration 3, Nightfall 2, Malevolence 2, Soul Siphon, Shadow Mastery 5, Malevolence, Siphon Life, Improved Life Tap, Improved Drains 3 ; **au 46** Démo : Unholy Power 5, Demonic Energies 2, Fel Vitality 3 ; fin : Improved Bane of Agony, Grim Reach, Suppression 5/5.
- **Timesaver (4/12)** : final 39/12/0 (Affli sans Amplify Curse ni Wrack ; Démo Unholy Power 5, Fel Vitality 3, Demonic Energies 2, Master Summoner 2).
- Pas de build unique officiel : 3 ordres différents [V2 sur l'idée : Corruption instantanée + Suppression d'abord].

### Build Démonologie (WT, final 20/31/0)
- 10-26 : comme l'Affli (Improved Corruption, Suppression, Unholy Power, Demonic Energies).
- **Respé au 27** (18 points, premier niveau où Demonic Brand 3/3 est possible) : Unholy Power 5, Demonic Energies 2, Fel Vitality 3, Master Summoner 2, Improved Sayaad 3, Demonic Brand 3.
- 28-40 : Demonic Sacrifice, Soul Link, Demonic Knowledge 3, Demonic Embrace 1, Fel Domination, Master Demonologist 5, **Demonic Pact au 40**.
- 41-60 : Affli 20 pts (Improved Corruption 5, Improved Life Tap 2, Suppression 5, Improved Drains 3, Pandemic 3, Malevolence 2).
- Au 40 : sacrifier l'Imp (Ombre +15 %), puis invoquer le Sayaad.
- Method démarre Démo dès 10 (Suppression 4, Unholy Power 5, Fel Vitality, Demonic Energies 2, Master Summoner 2, Demonic Aegis…) et Demonic Brand 3 **au 29**.

### Build Destruction (WT, final 17/3/31)
- 10-20 : Bane 5, Cataclysm 3, Aftermath 2, **Shadowburn au 20**.
- 21-25 : Aftermath 5, Ruin 1, **Conflagrate au 25**.
- 26-30 : Ruin 3, Agonizing Flames 3.
- 31-40 : Bane of Havoc, Fire and Brimstone 3, Shadow and Flame 5, **Incinerate au 40**.
- 41-60 : Suppression 5, Improved Life Tap 2, Improved Corruption 5, Improved Imp 3, Amplify Curse, Pandemic 3, Malevolence 1.
- Method met d'abord Suppression 4, donc Shadowburn au 24 et Conflagrate au 29.

### Démon par niveau [V2 Method, WT]
- 1-10 Imp ; 10-20 **Voidwalker** ; dès 20 **Sayaad** (meilleurs dégâts) ; revenir au Voidwalker sur les mobs qui frappent fort ou les gros packs. Felhunter : quête facultative sauf PvP (Method) ; WT la classe « Essential » dans sa liste [≠ sur la priorité].

### Rotation de leveling
- **1-10** [V2] : envoyer le démon ; **Bane of Agony pour tirer** (monte lentement, le démon garde l'aggro, et marque le mob) ; Corruption ; Immolate si le mob vit assez ; **baguette** (ou Shadow Bolt). Vendre le stuff de départ pour acheter Immolate au 1 (10 pc) [1S Method].
- **Affli 10-29** : DoT puis baguette. **Dès 30 : Drain Life en remplissage** (Life Tap d'abord si vie pleine).
- **Drain-tank** [V2 Method, WT] : DoT, Sayaad qui tape, se laisser frapper, Drain Life pour se soigner, Life Tap pour le mana, re-Drain Life. Possible dès 20, **rentable vers 30** (rangs de Drain Life + Soul Siphon + Improved Drains). Le buff du 11/12 rend Drain Life bas rang meilleur.
- **Règles vie/mana** [1S WT] : plus de vie que de mana → Life Tap ; plus de mana que de vie → Drain Life ; les deux hauts (avec Wrack) → Wrack.
- **2 mobs** : DoT + Fear sur le premier, tuer le second avec le démon ; pas de Shadow Bolt ni d'impact d'Immolate sur le mob apeuré (casse la Peur). Macro focus : voir section 12.
- **Démo** : Searing Pain sur la cible du démon (marque), Agony, Corruption, Immolate sur les gros, Drain Life. **Jamais Searing Pain avant Demonic Brand** (vole l'aggro). Soul Fire gratuit sous Decimation.
- **Destro** : Immolate, Conflagrate (25+), Shadow Bolt (puis Incinerate au 40), **Shadowburn pour achever** (fragment rendu). Life Tap entre les packs, baguette à court de mana.
- Attention [D] : avec les **+20 % de dégâts des monstres extérieurs (1/12)**, le drain-tank de 3 mobs est plus risqué qu'au lancement ; garder le Voidwalker pour les mobs élites.

### Races (leveling et général)
| Race | Racials Forever | Avis |
|---|---|---|
| Humain | Will to Survive (retire les étourdissements), Ruthless +1 % crit (toutes armes), Human Spirit +10 % Esprit (Life Tap) | Method : **S** (meilleur DPS 60 Affli) |
| Orc | Blood Fury **+10 % PdS** 15 s / 2 min (boost aussi les DoT en cours), **Command +5 % dégâts du démon**, Shatter Curse (retire Malédictions et Plaies, immunité 8 s, −5 % dégâts magiques), Hardiness (−20 % de durée d'étourdissement) | Method : **A** ; au 60 très légèrement devant le Mort-vivant |
| Mort-vivant | Will of the Forsaken (Peur, Charme, Sommeil), **Cannibalize rend aussi du mana**, Touch of the Grave (vol de vie), Underwater Breathing | Method : **B** ; meilleur choix PvP (WT) ; plus régulier que l'Orc (Method) |
| Gnome | Eureka! (8 s / 2 min : sorts non périodiques +10 % et −10 % de mana), Expansive Mind +5 % de mana, Escape Artist | B ; quasi inutile en Affli (DoT non concernés) |
| Troll (nouveau) | Berserking +10 % vitesse d'incantation 15 s (pas les DoT ni les canalisations), Rapid Regeneration (canalisation : 50 % de la vie en 6 s, s'interrompt), Beast Slaying +5 %, Regeneration | Method : **C** ; utile Life Tap puis Rapid Regeneration |
- Sources : Metabot, Warcraft Tavern, Method [V2 sur les effets]. Écarts de DPS faibles (« à 10 DPS près », Method).
- **Touch of the Grave** [≠] : 20 % de chance, 5 % des PV max (Metabot) contre 30 % de chance, recharge 15 s (WT). Depuis le 8/12 : 4 % des PV max. Ne s'active plus sur une cible sous contrôle cassable (1/12).

### Métiers [V2 Method, WT]
- Leveling : **Couture + Enchantement**. Couture : pièces liées en Ombre (Filigreed Shadow Gown pour l'Affli) ou Feu (Filigreed Flame Gown pour Destro/Démo) [1S Method] ; certains patrons s'achètent en Merchant's Favor [1S WT]. Enchantement : baguettes Lesser/Greater Magic Wand, bâtons et mains gauches réservés aux enchanteurs.
- **Premiers secours** très utile : bandage pendant qu'un mob est apeuré puis Life Tap ; fabrique aussi potions de soin et remèdes poison/maladie/saignement (le démoniste n'a aucune purge) [1S WT].
- Au 60 : **Ingénierie + Couture = le plus de dégâts** (WT, Method : abandonner Enchantement pour Ingénierie).
- Camps : chaque métier donne un buff de camp (Couture : Esprit = plus de Life Tap ; Dépeçage : +2 % crit) [1S WT].

### Armes de leveling (Method 10/12, WT)
- Baguettes : Lesser Magic Wand (5, enchant., 11,3 DPS), Greater Magic Wand (13, 17,5 DPS), Cookie's Stirring Rod (17, Mortemines), **Gravestone Scepter** (22, quête Blackfathom Villainy, 29 DPS), Dancing Flame (26, quête Horde), Wand of Mana Concentration (27, Dalaran), Necrotic Wand (30, Monastère écarlate), Twisted Nether Wand (37), White Obsidian Wand (39), Peacekeeper Wand (43), Wand of Biting Cold (51, quête), baguettes Eternal (49, 55).
- Bâtons : Makeshift Stormcaller (7, Horde) / Apprentice's Spellstaff (7, Alliance), Darkwood Staff (13, Horde), Staff of Orgrimmar (16, quête RFC), Emberstone Staff (17), **Staff of Soran'ruk** (quête de classe, +34 Ombre/Feu), Staff of the Shade (Kraal de Tranchebauge, rare, +37 Ombre), Rod of the Sleepwalker (24), Spine of the Devourer (28), Illusionary Rod (34), Greatstaff of the Necrokhans (38), Zum'rah's Vexing Cane (43), **Soul Harvester** (50, quête), Nanaya's Control Spire (58, Shaper's Terrace). Staff of Jordan = BiS jusqu'au 60 (BoE monde, cher).
- Armes : un bâton ou une arme à une main « porte-stats » ; la PdS compte, pas les dégâts [V2].

### Consommables de leveling
- Nourriture « Well Fed » = **+5 % d'XP** des kills (et PdS pour certaines, ex. Sagefish Delight +7) [V2]. Healthstone toujours sur soi. Minor Spellblasting Potion pour les mauvais pulls (Method). Élixirs Lesser Arcane / Lesser Mageblood (25+), Arcane / Shadow Power / Mageblood (40+), Greater Arcane (47+) [1S WT].
- Repos : tente de camp (+5 % XP reposée), Cozy Sleeping Bag (+1 %/min, 3 cumuls) [1S Method].

## 6. Sorts clés par niveau

Niveaux du maître : addon (client 14/11), Warcraft Tavern, wiki, Conquestcapped [V2 sauf mention]. FR : Conquestcapped [1S] sauf mention.

| Niv. | Sort (FR) | Note |
|---|---|---|
| 1 | Shadow Bolt (Trait de l'ombre), Demon Skin (Peau de démon), Immolate (Immolation), Summon Imp (quête) | |
| 4 | Corruption, Curse of Weakness (Malédiction de faiblesse) | |
| 6 | Life Tap (Connexion) | |
| 8 | Bane of Agony (Plaie d'agonie), Fear (Peur) | |
| 10 | Drain Soul (Siphon d'âme), Create Healthstone, Summon Voidwalker (quête) | Premier talent |
| 12 | Health Funnel (Captation de vie) | |
| 14 | Drain Life (Drain de vie), Curse of Recklessness (Malédiction de témérité) | |
| 16 | Unending Breath (Respiration interminable) | |
| 18 | Searing Pain (Douleur brûlante), Create Soulstone | |
| 20 | Demon Armor (Armure démoniaque), Rain of Fire (Pluie de feu), Ritual of Summoning (Rituel d'invocation), Curse of the Elements r1, Sayaad (quête) ; talent Shadowburn | Palier clé |
> ⚠ Hotfix du 17/12 : la canalisation de Rain of Fire ne profite plus de la Hâte (correction d'un bug).
| 22 | Eye of Kilrogg | |
| 24 | Drain Mana, Sense Demons | |
| 25 | Talents Conflagrate, Demonic Brand, Decimation, Curse of Exhaustion | |
| 26 | Curse of Tongues (Malédiction des langages), Detect (Lesser) Invisibility | |
| 28 | Banish (Bannir), Create Firestone | |
| 30 | Hellfire (Flammes infernales), Subjugate Demon (ex-Enslave), Felhunter (quête) ; talents Siphon Life, Bane of Havoc, Soul Link | |
| 32 | Shadow Ward (Gardien de l'ombre) | Curse of the Elements r2 au 30 selon Metabot (32 selon l'addon) [≠] |
| 36 | Create Spellstone | |
| 40 | Howl of Terror (Hurlement de terreur), **Felsteed (quête)**, double spé ; talents Wrack, Incinerate, Demonic Pact | Curse of the Elements r3 (+8 %) |
| 42 | Death Coil (Voile mortel) | |
| 48 | Soul Fire (Feu de l'âme) | |
| 50 | Inferno, Incinerate r2, Curse of the Elements r4 | |
| 60 | Bane of Doom (Plaie funeste), Ritual of Doom, **Dreadsteed (quête)**, Incinerate r3 | Portal of Summoning au 60 (Metabot, Conquestcapped) : rôle exact non vérifié |

- Rangs (addon, client 14/11) : Shadow Bolt 1/6/12/20/28/36/44/52/60/60 ; Immolate 1/10/20/30/40/50/60/60 ; Corruption 4/14/24/34/44/54/60 ; Bane of Agony 8/18/28/38/48/58 ; Life Tap 6/16/26/36/46/56 ; Drain Life 14/22/30/38/46/54 ; Drain Soul 10/24/38/52 ; Searing Pain 18/26/34/42/50/58 ; Fear 8/32/56 ; Health Funnel 12/20/28/36/44/52/60 ; Demon Armor 20/30/40/50/60 ; Rain of Fire 20/34/46/58 ; Hellfire 30/42/54 ; Shadow Ward 32/42/52/60 ; Siphon Life 30(talent)/38/48/58 ; Death Coil 42/50/58 ; Soul Fire 48/56 ; Banish 28/48 ; Howl of Terror 40/54.
- Pierres : Healthstone 10/22/34/46/58, Soulstone 18/30/40/50/60, Firestone 28/36/46/56, Spellstone 36/48/60 [1S addon].
- **IDs Wowhead Forever non vérifiés** (403). IDs vus dans le client (addon) : Bane of Havoc 1225228, Wrack 1316697, Incinerate (talent) 412758, Conflagrate 1293817, Curse of the Elements 440892, Malevolence 1310949, Pandemic 427712, Demonic Brand 1293695, Decimation 440870, Demonic Pact 425464, Demonic Knowledge 412732, Soul Harvest 437032, Improved Drains 403511, Demonic Energies 1225214, Demonic Aegis 1235316, Molten Skin 1225220, Shadow and Flame 426316, Fire and Brimstone 412751. Lien : `https://www.wowhead.com/forever/spell=ID` [D].

## 7. Quêtes de classe (démons, monture, objets)

| Niv. | Quête | Récompense | Avis |
|---|---|---|---|
| 1 | Quête de zone de départ | Summon Imp | Obligatoire |
| 10 | Humain « Gakin's Summons » (Comté-de-l'Or) ; Gnome « The Slaughtered Lamb » (Forgefer, selon WT) ; Orc/Troll « Gan'rul's Summons » (Razor Hill) ; Mort-vivant « Halgar's Summons » (Brill) | Voidwalker | Essentielle. **Horde : faire la version Fossoyeuse**, celle d'Orgrimmar envoie dans Skull Rock (dangereux) [V2 Method, WT] |
| 20 | « Devourer of Souls » (Hurlevent / Orgrimmar / Fossoyeuse) | Succubus + **Small Soul Pouch** | Essentielle. Chaîne Horde de 8 quêtes, Tarides et Serres-Rocheuses : prendre les points de vol avant [1S WT] |
| 20 | « What Is Love? » (Hurlevent), « Love Hurts » (Orgrimmar), « Hearts of the Lovers » (Fossoyeuse) | Incubus | Facultative (identique à la Succube) |
| 25 | « The Orb of Soran'ruk » (Doan Karhan, Tarides) : fragments de BFD et du Donjon d'Ombrecroc | Staff (+34 Ombre/Feu, 14 End.) ou Orb (+9, soin sur 30 s) of Soran'ruk | Conseillée |
| 30 | « Seeking Strahad » (maître de classe) | Felhunter | Longue, partout en Azeroth ; utile surtout en PvP |
| 31 | « In Search of Menara Voidrender » | Enchanted Gold Bloodrobe | **À sauter** (trop faible) [1S Method] |
| 35 | « The Orb of Orahil » (Menara Voidrender, Cabestan) | Felhas Ruby → Orb/Staff of Dar'Orahil ; Infus Emerald → Orb/Staff of Noh'Orahil | Conseillée. Orbes : soin +25 % depuis le 8/12 |
| 40 | « Summon Felsteed » (maître de classe ; Strahad Farsan à Cabestan/Ratchet) | Felsteed **+ monte apprenti gratuite (économise 100 po)** | Essentielle [V2 Method, hotfixes 9/11 et 8/12] |
| 50 | « An Imp's Request » (chaîne, Temple englouti) | **Soul Harvester** (bâton, tient jusqu'au 60) + arme/bijou/plastron | Conseillée [1S Method] |
| 54 | « Harnessing Shadows » (livre en Hache-tripes ou HV) | **Royal Seal of Eldre'thalas** (bijou pré-raid BiS) | Conseillée [V2 Method, BiS Method] |
| 60 | « Dreadsteed of Xoroth » (Mor'zul Bloodbringer, rituel à Hache-tripes Ouest) | Dreadsteed **+ monte compagnon (Journeyman Riding) gratuite** | Énorme économie (la monte 60 coûte ~1 000 po) [1S Blizzard 25/11]. Plusieurs démonistes ayant la quête peuvent la finir dans le même rituel [1S Conquestcapped] |
| 50-60 | Inferno (« Kroshius' Infernal Core ») et Ritual of Doom (« Suppression ») | Infernal, Doomguard | Le wiki les lie à ces quêtes ; l'addon et WT les donnent chez le maître [≠] |

- Si la monte manque malgré la quête faite : invoquer la monture de classe la donne (hotfix 8/12) ; pour le Dreadsteed, parler à Zevrost (Orgrimmar) ou Ursula Deline (Hurlevent).
> ⚠ Hotfix du 18/12 : si la monte apprenti manque après la quête du 40, elle est aussi enseignée gratuitement par Zevrost (Cleft of Shadow, Orgrimmar, Horde) ou Ursula Deline (Slaughtered Lamb, Hurlevent, Alliance).

## 8. Niveau 60 (PvE)

### Quelle spé ?
- Timesaver (8/12) : Affliction **A** DPS (« meilleure en raid »), Démonologie **A**, Destruction **B** [1S, vendeur, sans logs publiés].
- Method (29/11) : le build **Wrack** est « parmi les plus forts en mono-cible du jeu » depuis les buffs [1S].
- Warcraft Tavern : Wrack > SM/Ruin en Affli ; Démo Feu et Ombre à ~3 % l'une de l'autre en pré-BiS ; Destro « Sayaad » 14/4/33 la meilleure version Destro [1S].
- Kami-labs : simulation Démo à ~1 000 DPS en équipement de donjon ; build Démo le plus joué du top 100 Warcraft Logs = 25,6 % (relevé du 13/12) [1S]. **Aucun classement DPS réel vérifié** (raids ouverts le 9/12).

### Toucher et stats
- **Plafond de toucher contre un boss : 17 %** [V2 Warcraft Tavern, Method]. Contre un mob de son niveau : 4 % suffisent (Suppression 4-5/5) [1S WT].
- Le démon utilise votre % de toucher et de crit (WT) : le toucher compte plus en Démo.

| Spé / source | Priorité |
|---|---|
| Affli Method (29/11) | Toucher 17 % > Dégâts des sorts > Dégâts d'Ombre > Pénétration (jusqu'à 0 résistance) > Crit > Intelligence > Hâte > MP5 > Esprit |
| Affli WT (11/11) | PdS / Ombre > Crit > Toucher (cap) > Hâte > Pénétration > Intelligence > Esprit. La hâte ne touche ni les ticks ni Wrack |
| Démo Method | Toucher 17 % > PdS > Feu ou Ombre (selon build) > Pénétration > Crit > Hâte > Intelligence |
| Démo WT (1/11) | PdS / école du build > Toucher (cap) > Crit > Hâte > Pénétration > Intelligence > Esprit |
| Destro Method | Toucher 17 % > Pénétration > PdS > Hâte > Feu > Ombre > Crit > Intelligence |
| Destro WT (3/11, simulations) | PdS / Feu > Crit > Toucher (cap) > Hâte > Pénétration > Intelligence > Esprit. 1 % crit ≈ 8,8 PdS ; 1 % toucher ≈ 8,6 ; 1 pénétration ≈ 1,6 PdS ; Feu ≈ 2/3 d'une PdS, Ombre ≈ 1/3 |
- Consensus : **toucher jusqu'à 17 %, puis puissance des sorts**. Désaccord sur le crit [≠]. **Pénétration des sorts** (nouvelle stat) : 10 fois moins efficace sur les DoT [1S WT].

### Builds 60 (codes décodés du calculateur Warcraft Tavern)
- **Affliction « Wrack » 35/11/5** (= build JcJ le plus joué selon Timesaver) :
  - Affli : Suppression 5, Improved Corruption 5, Improved Life Tap 2, Improved Bane of Agony 2, Amplify Curse, Pandemic 3, Malevolence 5, Nightfall 2, Siphon Life, Soul Siphon 3, Shadow Mastery 5, Wrack.
  - Démo : Demonic Embrace 5, Demonic Aegis 2, Fel Vitality 3, Demonic Sacrifice. Destro : Improved Shadow Bolt 5.
  - **On sacrifie l'Imp et on joue sans démon.**
- **Affliction « SM/Ruin » 30/0/21** : Affli comme ci-dessus sans Wrack/Soul Siphon (Improved Bane of Agony 1) ; Destro : Improved Shadow Bolt 5, Bane 5, Cataclysm 3, Ruin 5, Agonizing Flames 3. Shadow Bolt en remplissage, Sayaad dehors. Moins de DPS, mais **mieux en donjon** (on ne peut pas canaliser en bougeant).
- **Démonologie 2/31/18** (deux versions) :
  - Commun : Suppression 1, Improved Corruption 1 ; Unholy Power 5, Fel Vitality 3, Demonic Energies 2, Demonic Sacrifice, Master Summoner 2, Decimation 2, Demonic Brand 3, Demonic Knowledge 3, Soul Link, Master Demonologist 5, Demonic Pact ; Bane 5, Ruin 5, Agonizing Flames 3.
  - **Feu** : + Improved Imp 3, Aftermath 5. Sacrifier le Sayaad, garder l'Imp. Searing Pain en remplissage, Soul Fire en exécution, Major Firestone.
  - **Ombre** : + Improved Sayaad 3, Improved Shadow Bolt 5. Sacrifier l'Imp, garder le Sayaad. Shadow Bolt en remplissage, Major Spellstone.
  - Feu devant sur les combats de plus d'une minute et en donjon (Hellfire et Rain of Fire sont du Feu).
- **Destruction « Sayaad » 14/4/33** : Affli : Improved Life Tap 2, Suppression 5, Improved Corruption 3, Amplify Curse, Pandemic 3 ; Démo : Unholy Power 4 ; Destro : Bane 5, Cataclysm 3, Aftermath 5, Ruin 5, Shadowburn, Agonizing Flames 3, Conflagrate, Bane of Havoc, Fire and Brimstone 3, Shadow and Flame 5, Incinerate.
  - Version Imp 14/6/31 (Aftermath 3, Unholy Power 2, Improved Imp 3, Demonic Energies 1) : un peu moins de DPS mais l'Imp tape à distance et donne Blood Pact.
  - Version Sacrifice 7/11/33 (sans démon, Sayaad sacrifié) : moins de DPS.

### Rotations (priorités ; on lance le premier sort « dû »)
- **Affli Wrack** (WT) : 1) Bane of Agony avec Amplify Curse dès qu'il est prêt (pas de Doom dans ce build : Wrack ne l'accélère pas) ; 2) Malédiction assignée ; 3) Corruption ; 4) Siphon Life ; 5) Shadow Bolt **seulement sur proc Nightfall** ; 6) Life Tap sous ~40 % de mana, en fin de canalisation ; 7) **Wrack** (on peut le couper dès qu'un sort au-dessus est dû).
  - Method (29/11) : Malédiction, procs Nightfall, Amplify Curse, Agony, Corruption, Siphon Life, Immolate, Shadow Bolt ou Wrack, Life Tap sous 30 %. **Pas de rafraîchissement anticipé** (pas de fenêtre pandemic façon retail) : laisser expirer puis reposer.
- **Affli SM/Ruin** : Doom si ≥ 1 min de combat restant (sinon Amplify + Agony), Malédiction, Corruption, Siphon Life, Immolate (Shadow Bolt avant si Improved Shadow Bolt manque), Shadow Bolt.
- **Démo Feu** (WT) : Searing Pain si la marque manque ; Plaie (Doom si ≥ 1 min) ; Malédiction ; Immolate ; **Soul Fire sous Decimation** (recharge ~6 s) ; Corruption ; Life Tap (aussi quand l'Imp n'a plus de mana) ; Searing Pain.
- **Démo Ombre** : Plaie ; Malédiction ; Searing Pain si la marque manque (10 s ou 6 attaques) ; Immolate ; Corruption ; Shadow Bolt. Pas de Soul Fire, même sous Decimation (WT).
  - Method propose une variante « Execute » : à 35 %, sacrifier la Succube, Fel Domination, Imp, puis Searing Pain + Soul Fire [1S].
- **Destro** (WT, Method) : Plaie (Doom si ≥ 1 min, sinon Amplify + Agony) ; Malédiction ; Immolate ; Corruption ; **Conflagrate et Shadowburn dès qu'ils sont prêts** (10 s et 15 s ; ne pas les garder) ; Life Tap ; **Incinerate**. Ouverture : Soul Fire pré-incanté (WT) ou Incinerate (Method). Garder 2 fragments.
  - **2 cibles** : Bane of Havoc sur la seconde (elle prend 15 % de tout ce que vous faites à la première).
- **AoE donjon** (toutes spés) : Malédiction sur la cible principale ; Agony (ou Havoc) sur les mobs qui arrivent ; **Hellfire** dès 3 mobs collés au tank ; Rain of Fire à distance si c'est dangereux. Hellfire brûle votre vie et peut voler l'aggro : Limited Invulnerability Potion en réserve [1S WT]. Method Destro : Corruption et Agony sur jusqu'à 10 cibles si elles vivent plus de 15 s.
- **Mana** : Life Tap = source principale en raid, les soigneurs remontent la vie. Finir le combat mana vide : plus de Life Tap à moins d'une minute de la fin (Method, WT) [V2].
- **Cooldowns** : DoT recalculés à chaque tick → en Wrack, cooldowns dès que les 3 DoT tournent ; avec Doom, dans les 15 dernières secondes avant l'explosion [1S WT].
- **Avant le boss** (Method) : démon voulu invoqué (et l'autre sacrifié), Soul Link, Demon Armor, pierre sur l'arme, Soulstone sur un soigneur, Healthstone, se répartir les malédictions entre démonistes.
- Malédiction de raid : **Elements** si plus de lanceurs, **Recklessness** si plus de mêlée (WT).

## 9. Équipement pré-raid (Method, 29/11) [1S]

BiS de raid : « en cours » chez Method (pas de liste publiée). Pré-raid commun aux 3 spés sauf mention :
| Emplacement | Objet | Source |
|---|---|---|
| Tête | Spellweaver's Turban | Général Drakkisath (UBRS) |
| Cou | Dark Advisor's Pendant | Vectus (Scholomance) |
| Épaules | Rugged Mantle of the Timbermaw | Couture |
| Dos | Arcanoweave Cloak | Tarnished Undermine Real |
| Torse | Robe of the Void | Couture |
| Poignets | Dryad's Wrist Bindings (Affli/Démo) ; Sublime Wristguards (Destro) | Exalté Warsong Outriders / Silverwing ; Hache-tripes (gardes) |
| Mains | Felcloth Gloves (Affli/Démo) ; Inferno Gloves (Destro) | Couture |
| Taille | Belt of the Archmage | Couture |
| Jambes | Outrider's Silk Leggings (Affli/Démo) ; Skyshroud Leggings (Destro) | Exalté Outriders/Sentinels ; Omokk (LBRS) |
| Pieds | Master's Boots of Shadow Wrath (Affli/Démo) ; Kayser's Boots of Precision (Destro) | Monde ; War Master Voone (LBRS) |
| Anneaux | Songstone of Ironforge ; Don Mauricio's Band of Domination | Quête The Princess's Surprise (BRD) ; Gandling (Scholo) |
| Bijoux | **Royal Seal of Eldre'thalas** ; Weakness Analyzer | Quête Harnessing Shadows ; Tarnished Undermine Real |
| Arme | Ironbark Staff, ou Blade of the New Moon + Tome of Shadow Force (Affli/Démo) ; Elemental Mage Staff (Destro) | Exalté Arathor/Défilers ; Immol'thar (Hache-tripes) ; BoE monde |
| Baguette (Destro) | Bonecreeper Stylus | Gandling (Scholo) |
- Alternatives : Crimson Felt Hat (Barthilas, Strat), Nacreous Shell Necklace, Mantle of the Timbermaw, Spritecaster Cape, Robe of Winter Night, Tearfall Bracers of Shadow Wrath, Hands of Power, Black Waistcord, Leggings of Torment (Valthalak), Omnicast Boots, Channeler's Ring, Maiden's Circle, Briarwood Reed, Eye of the Beast, Grove Subjugator's Blade, Obsidian Bauble.
- Le butin de raid a été un peu amélioré le 14/12 [1S Blizzard].

## 10. Consommables et enchantements au 60

- **Flacon** : Flask of Supreme Power ; Method dit « Flask of Natural Aggression » meilleur à Hyjal Summit et Barrow Deeps [1S, non expliqué]. Recette du Supreme Power moins chère depuis le 11/12.
- **Élixirs** (cumulables, Method) : **Elixir of Shadow Power + Greater Arcane Elixir** en priorité ; les élixirs de stats durent **1 h** depuis le 11/12.
- **Potions** : Major Spellblasting Potion (dégâts) ; Living Action Potion, Major Rejuvenation Potion (survie) ; Major Mana Potion ; Limited Invulnerability Potion (Hellfire) [Method, WT, Kami-labs].
- **Demonic Rune** : vie → mana hors temps global [1S Method].
- **Nourriture** : Baked Salmon ou Lobster Stew [1S Method].
- **Arme** : Major/Greater **Firestone** (Feu) ou **Spellstone** (Ombre), cumulables avec une huile de sorcier [V2 Blizzard, WT].
- **Enchantements** (Method, « en cours ») : arme Spellblasting (2M) ou Spell Power ; tête Hoodoo Hex ; épaules Power of the Scourge ; dos Subtlety (ou Greater Resistance) ; torse Major Intellect (ou Greater Stats) ; poignets Greater Spellpower (ou Superior Intellect) ; mains Shadow Power ; jambes Mystic Thick Armor Kit ; pieds Minor Speed (ou Greater Stamina) ; collier Spell Power.

## 11. PvP

- Timesaver (8/12, classement par K/D sur ses propres données, prudence) : **Affliction A et Démonologie A** (la Démo est passée de S à A le 8/12), Destruction B. Le top 25 Affli gagne 74 % des champs de bataille contre 64 % pour la Démo [1S].
- **Affli 35/11/5** (build Wrack ci-dessus) : build le plus joué (31 % du top 100) ; variante 40/11/0 (22 %) [1S Timesaver].
- **Démo 20/31/0** [1S Timesaver] : Affli 20 (Improved Corruption 5, Grim Reach 2, Improved Drains 3, Fel Concentration 3, Amplify Curse, Pandemic 3, Nightfall 2, Curse of Exhaustion) ; Démo 31 (Demonic Embrace 5, Demonic Aegis 2, Improved Voidwalker 3, Fel Vitality 3, Demonic Energies 2, Demonic Sacrifice, Master Summoner 2, Fel Domination, Demonic Brand 1, Improved Felhunter 3, Soul Link, Demonic Knowledge 1, Master Demonologist 5, Demonic Pact). Le split le plus joué est **2/31/18 « DS/Ruin »** (26 %) ; autres : 7/33/11, 21/30/0 « SL/SL » (Siphon Life + Soul Link sans Pact).
  - Sacrifier l'Imp et jouer **Felhunter** (−10 % dégâts magiques, Spell Lock, Devour Magic) contre lanceurs/soigneurs ; Voidwalker (−10 % physique) contre la mêlée.
- Outils : **Amplify Curse + Curse of Exhaustion** (30 % rendu 20 % plus fort, soit ~36 % [D]) contre la mêlée ; Fear (pas de DoT sur la cible à contrôler), Death Coil quand ils arrivent ou qu'une Peur casse ; Howl of Terror ; Shadow Ward ; Soul Link encaisse l'ouverture d'un voleur.
- Contres : Orc **Shatter Curse** retire vos Plaies et Malédictions ; Mort-vivant WotF casse la Peur ; tuer le Totem de séisme avant de Fear (Timesaver).
- Race PvP : Mort-vivant (WotF) et Humain (Will to Survive) [V2 WT, Method].
- Stats PvP Démo (Timesaver) : Endurance en tête (Demonic Embrace). Équipement PvP : non classé de façon fiable.

## 12. Macros

Sources : Method (Affli), Warcraft Tavern, Timesaver, addon ForeverGuides. Noms anglais du client anglais ; en client français, remplacer par le nom FR exact du sort.
- **Attaque du démon** : `#showtooltip` / `/petattack` (Method ajoute `/petpassive` pour un démon qui n'attaque que sur ordre).
- **Démon : attaquer / suivre** : `/petattack [nomod]` puis `/petfollow [mod:shift]` (addon).
- **Amplify + Agony** : `#showtooltip` / `/cast Amplify Curse` / `/cast Bane of Agony` (Amplify est hors temps global).
- **Drain Life sans se couper** : `#showtooltip Drain Life` / `/cast [nochanneling:Drain Life] Drain Life` (Method).
- **DoT au survol** : `/cast [@mouseover,exists] Corruption` (Method).
- **DoT sur le focus avec Maj** : `/cast [mod:shift,@focus] Corruption; Corruption` (WT ; même chose avec Bane of Havoc en Destro).
- **Peur sur le focus** : `#showtooltip Fear` / `/cast [@focus] Fear` (Timesaver ; idem Death Coil).
- **Séquence de DoT** : `#showtooltip` / `/castsequence reset=target Corruption, Bane of Agony` (addon).
- **Baguette sans l'arrêter** : `#showtooltip` / `/cast !Shoot` (addon).
- Contrôle au survol/focus : `/cast [@mouseover,harm,nodead][@focus,harm,nodead][] Fear` (addon, gabarit générique) [D pour Fear/Banish].

## 13. Faire de l'or en démoniste

Fiches générales (prix, HV, farms) : `knowledge\farm-or.md` et `knowledge\farm-aoe.md`. Vérifier les prix du jour avant tout conseil.
- **Économies propres au démoniste** [V2/1S Blizzard] : monte apprenti gratuite au 40 (Felsteed, −100 po) ; **monte compagnon gratuite avec le Dreadsteed** (−~1 000 po, le plus gros gain « d'or » de la classe).
- **Peu de frais** : Life Tap remplace l'eau, Drain Life la nourriture ; Healthstones gratuites [V2].
- **Farm mono-cible en drain-tank** (Affli) : tuer des mobs à butin (cuir, étoffe, matières) sans pause. Le démoniste n'a pas de farm AoE Forever publié [1S fiche farm-aoe].
- Pistes chiffrées (sources vendeuses, prudence) : Maraudon intérieur en Affliction ~45 po/h ; Maraudon 3-4 derniers boss 20-55 po/h ; Hache-tripes Est (satyres, diablotins) 14-28 po/h [1S/≠, voir les deux fiches farm].
- **AoE** : seule la Destruction a une AoE qui monte (Hellfire au contact, coûteuse en vie ; Rain of Fire ; Bane of Havoc). Les farms AoE de mage de Classic ne se transposent pas [V2].
- **Invocations** : le Rituel d'invocation est le seul moyen d'invoquer (pierres de rencontre désactivées) [V2] → service d'invocation payant possible [D, rien de sourcé sur les tarifs].
- **Limite** : 5 instances par heure [V2].

## 14. Pièges courants (à rappeler au joueur)

- Chercher « Curse of Agony / Curse of Doom » : ce sont des **Plaies** ; on ne peut pas mettre Agony et Doom (ni Havoc) ensemble sur une cible, mais on peut ajouter une Malédiction.
- Mettre **Curse of Recklessness** pour les dégâts : elle ne fait plus que −armure ; et elle **casse la Peur**.
- Chercher **Curse of Shadow** : supprimée, Elements couvre toutes les écoles.
- Prendre l'Improved Shadow Bolt pour un debuff de raid : il ne profite plus qu'à **vos** dégâts d'Ombre.
- Rafraîchir un DoT avant la fin : perte de ticks (pas de fenêtre pandemic) [V2 Method, WT].
- Lancer Searing Pain en Démo **avant Demonic Brand** : vole l'aggro au démon.
- Ré-invoquer **le démon sacrifié** avec Demonic Pact : annule le buff (invoquer un autre démon le garde).
- Croire Wrack « +X % aux DoT » (guides d'avant le 10/11) : il **accélère** les ticks pendant la canalisation et n'agit que sur sa cible.
- Haste en Affli Wrack : vaut très peu (ni ticks ni Wrack) [V2 WT, Method].
- Oublier les **Fragments d'âme** : achever au Drain Soul rang 1 ; garder 2-3 fragments pour l'invocation ; le sac à âmes va dans l'emplacement de sac de composants [1S WT].
- Torment pas à jour : le Voidwalker lâche l'aggro en fin de palier de 10 niveaux.
- Life Tap au niveau 6 : ~1/3 de la vie par tap ; avec +20 % de dégâts des monstres extérieurs (1/12), ne pas tapper avant un pull.
- Gnome Affli : Eureka! ne touche pas les DoT. Troll : Berserking ne touche ni DoT ni canalisations.
- Guides de bêta : valeurs de Demonic Knowledge (33 %), Improved Felhunter (10 % / 2 s), Wrack et Soul Siphon périmées.
- Health Funnel : avec Improved Health Funnel, utilisable même démon à pleine vie, sans menace.

## 15. Contradictions et points non vérifiés

- **Shadow and Flame** : 20 % (Metabot client 1.60.1.71346, Warcraft Tavern, Conquestcapped) contre 10 % (infobulle client 24/11 dans l'addon, 2 %/point). 20 % plus probable (3 sources), mais l'infobulle de l'addon est plus récente : **à vérifier en jeu**.
- **Shadow Mastery** : 5 % (infobulle client, et Blizzard « bonus réduit ») contre 10 % (WT, « 2 % par point »).
- **Grim Reach** : Blizzard (bêta, 7/10) le dit supprimé et remplacé par « Malediction » (+5 % de dégâts périodiques) ; le client 24/11, WT, Timesaver et le wiki le listent en jeu. Retenu : **Grim Reach existe**, Malediction non.
- **Fel Domination** : −6 s (infobulle) ou −5,5 s (Metabot).
- **Curse of the Elements** : rangs 20/30/40/50 (Metabot, WT, wiki, Conquestcapped) contre 32/46/60 (liste de l'addon, probablement héritée de Classic).
- **Improved Drains** : touche Wrack (Blizzard, client) ; Metabot écrit Drain Mana.
- **Touch of the Grave** : 20 % / 5 % (Metabot) contre 30 % / recharge 15 s (WT) ; 4 % depuis le 8/12.
- **Inferno / Ritual of Doom** : maître (addon, WT, Conquestcapped) ou quêtes (wiki).
- **Felhunter** : « à sauter sauf PvP » (Method) contre « Essential » dans le tableau de Method lui-même ; WT neutre.
- **Portal of Summoning** (60, Metabot et Conquestcapped) : fonction et intérêt non vérifiés.
- Ordre de talents de leveling : 3 versions (WT, Method, Timesaver), aucune officielle.
- Non trouvés : classement DPS réel au 60, BiS de raid, valeurs de Wrack au rang max, noms FR de la plupart des nouveaux talents (Wrack, Grim Reach, Malevolence officielle, Decimation, Demonic Aegis, Improved Sayaad…), IDs Wowhead Forever (403).

## 16. URL consultées (date vue sur la page)

- https://us.forums.blizzard.com/en/wow/t/2403040 (lu en JSON : récapitulatif des hotfixes du 5/11 au 14/12 et messages jusqu'au 15/12)
- https://us.forums.blizzard.com/en/wow/p/31138095 : hotfix du 1/12
- https://worldofwarcraft.blizzard.com/en-us/news/24310968 : Class Deep Dives Rogue & Warlock (7/10, bêta)
- https://www.warcrafttavern.com/forever/news/voidwalker-health-increased-wow-forever-hotfixes-for-november-6/ : 7/11
- https://www.warcrafttavern.com/forever/news/class-tuning-coming-for-shamans-warlocks-hunter-pets-in-wow-forever/ : 6/11
- https://warcrafttavern.com/forever/news/hunter-nerfs-rogue-buffs-wow-forever-class-tuning-for-december-4-7 : 4/12
- https://www.warcrafttavern.com/forever/news/craftsmans-writs-pet-adjustments-wow-forever-hotfixes-for-december-8/ : 9/12
- https://www.warcrafttavern.com/forever/guides/warlock/ : 11/11
- https://www.warcrafttavern.com/forever/guides/warlock-leveling/ : sans date (post-10/11)
- https://www.warcrafttavern.com/forever/guides/affliction-warlock/ : 11/11
- https://www.warcrafttavern.com/forever/guides/demonology-warlock/ : 1/11
- https://www.warcrafttavern.com/forever/guides/destruction-warlock/ : 3/11
- https://www.method.gg/wow-forever/wow-forever-warlock-leveling-guide-and-talents : 10/12
- https://www.method.gg/wow-forever/class-guides/affliction-warlock (+ /talents, /rotation-and-playstyle, /bis-gear-and-stats, /enchants-and-consumables, /interface-addons-and-macros, /races-professions-and-other) : 29/11
- https://www.method.gg/wow-forever/class-guides/demonology-warlock (mêmes sous-pages) : 29/11
- https://www.method.gg/wow-forever/class-guides/destruction-warlock (mêmes sous-pages) : 29/11
- https://metabot.gg/en/wow-forever/changes/warlock : client 1.60.1.71346, sans date
- https://warcraft.wiki.gg/wiki/Warlock_abilities_(Forever) : modifiée le 19/10
- https://allthings.how/wow-forever-class-tuning-november-10/ : 11/11
- https://timesaver.gg/guides/wow-forever/warlock : 8/12 (vérifié après le 9/12)
- https://timesaver.gg/guides/wow-forever/warlock/demonology/pvp : 8/12 (vérifié après le 11/12)
- https://timesaver.gg/guides/wow-forever/warlock/affliction/pvp : 5/12 (vérifié après le 11/12)
- https://kami-labs.fr/wow-forever/build-demoniste-demonologie-wow-forever/ (+ affliction, destruction) : publié 14/9, données du 13/12
- https://conquestcapped.com/guides/fr/wow-forever/wow-forever-warlock-abilities/ : 7/11 (vendeur ; noms FR)
- https://conquestcapped.com/guides/fr/wow-forever/wow-forever-warlock-talents/ : 30/11 (vendeur ; noms FR)
- Données locales : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\ForeverGuides\Data\TalentTrees.lua` (24/11), `Abilities_WARLOCK.lua` (14/11), `Spells_WARLOCK.lua` (9/11), `Macros.lua`, `Mounts.lua`, `RaceClasses.lua`
- Bloqués (403) : icy-veins.com/wow-forever/*, wowhead.com/forever/spell=* et /forever/fr/*.
