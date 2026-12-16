# Stratégies de boss des donjons Classic : WoW Forever : fiche vérifiée

> **Consigne pour l'assistant** : aucune source (DBM Forever, Method, Warcraft Tavern, Blizzard) ne documente de changement de mécanique de boss dans les donjons Classic de Forever. Le plus probable [D] : mécaniques = Classic, avec butin refondu, XP, dégâts +10 % (50+) et hotfixes. Réponds « mécaniques Classic, aucun changement trouvé » et cite les vrais changements listés en section 1. Ne jamais inventer un changement. Les stratégies ci-dessous sont des conseils pratiques ; l'étiquette dit d'où vient chaque fait.

## 0. En-tête : date, légende, sources

- Date : **15 décembre 2026**. Hotfixes lus jusqu'au **14/12** (Blizzard « WoW: Forever Hotfixes », posts du 6/11 au 14/12).
- Légende : **[V2]** 2 sources ou plus · **[1S]** une source · **[≠]** désaccord · **[D]** déduit · **[Classic]** info Classic non confirmée pour Forever. Étiquettes de source ajoutées : **[DBM]** module DBM installé (preuve que la rencontre existe dans Forever + sorts suivis) · **[Method]** guide Method (écrit pour Forever, mais ne dit jamais « changé ») · **[WT]** Warcraft Tavern (page « Forever » **copiée de Classic** pour tous les donjons 50+ : « instance non accessible en bêta ») · **[Blizzard]** hotfix officiel · **[mém.]** connaissance Classic de l'agent, non vérifiée Forever.
- Noms FR de sorts : tooltip `https://nether.wowhead.com/forever/fr/tooltip/spell/<ID>` (vérifié). Noms FR de boss : repris des fiches existantes ; sinon « FR non trouvé ».
- **Source locale lue** : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\DBM-Party-Vanilla\` (révision r275, 13/12/2026) et `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\DBM-Party-Forever\`.
- Sources bloquées : Mobalytics (403), Icy Veins, Wowhead pages (403 habituel). Method n'a **pas de page** pour les donjons Classic 44+ (ZF, Maraudon, ST, BRD, DM, LBRS, UBRS, Scholomance, Stratholme).
- Fiches liées : `knowledge\donjons\donjons-13-35.md`, `knowledge\donjons\donjons-30-50.md`, `knowledge\donjons\donjons-45-60.md`.

## 1. Ce que DBM prouve, et ce que changé veut dire (lire d'abord)

### 1.1 Ce que contiennent les modules DBM Forever [DBM]
- Les boss Classic de Forever sont gérés par `DBM-Party-Vanilla` (dossiers `Classic\` et `Shared\`), **avec la logique de Classic Era** : mêmes sorts, mêmes IDs. Beaucoup de timers sont des « AI timers » (durée 180 s bidon) : **DBM n'a aucun timing mesuré pour Forever**.
- `DBM-Party-Forever` ne couvre que les **nouveaux** donjons (Drowned City, Krol'dok, Alcaz, Blackmaw, Shaper's Terrace) : 34 « scaffolds », sans timers ni alertes (README : « custom boss timers and warnings are not yet implemented »). Hors sujet ici.
- Chaque boss Classic reçoit un **ID de rencontre propre à Forever** (ex. Mortemines 2741-2747, Brassenoire 2910-2916, Amnennar 2785, Drakkisath 3069, Mineur Johnson 3676). Cela prouve que le journal de donjon Forever recense la rencontre ; **cela ne prouve aucun changement**.
- **Rencontres ajoutées côté Forever (IDs 3758-3761)** : Theldren (BRD, 3758), Isalien (Hache-Tripes, 3759), Jarien et Sothos (Stratholme, 3760), Mor Grayhoof (LBRS, 3761). Ce sont les boss d'événement du « Dungeon Set 2 / Tier 0.5 » de Classic, **déjà décrits** dans `donjons-45-60.md` ; ils n'ont **aucun sort suivi** par DBM [DBM].
- Autres rencontres Forever dans DBM : Lord Valthalak (UBRS, 3070), Pyrogarde Brasier-vif (3062), Rend (3063), La Bête (3068), Drakkisath (3069). Les 8 rencontres du Temple englouti ont des IDs 3582-3589 avec la note DBM « à vérifier, peut venir d'une version SoD du raid » : **ne pas en tirer de conclusion** [DBM].
- **Absents du chargement Forever** : Postmaster Malown a un module DBM « standard » seulement (Forever ne le charge pas) ; les modules SoD (Demon Fall Canyon, Karazhan Crypts) sont réservés à Classic Era. Malown **existe quand même** dans Forever selon allthings.how (19 boss de Stratholme) [1S].
- Commentaire DBM sur Thermaplugg : « à retester pour voir si Forever reprend les changements de Classic Era » [DBM]. Method décrit pourtant la version Classic (Bombes ambulantes, Repousser au loin) [Method].

### 1.2 Changements Forever réels, applicables aux boss Classic [V2 sauf mention]
| Changement | Détail | Source |
|---|---|---|
| XP | XP de donjon ×1,5 le 9/11 ; monstres gris = 0 XP pour tout le groupe (13/11) | [Blizzard] |
| Dégâts 50+ | Dégâts ennemis des donjons de niveau 50+ **+10 %** le 1/12 | [Blizzard] |
| Limite d'entrée | 5 entrées/heure (au lieu de 10) depuis le 20/11 | [Blizzard] |
| Butin | Refonte : « des centaines » d'objets nouveaux, plans de camp, patrons Forever sur les boss ; butin lié = présents au kill (7/12) | [Blizzard] + FG |
| Menace | **Les knockbacks font aussi baisser la menace** : retaunt après War Stomp d'Ironaya (cité comme règle Forever par Method pour Uldaman). Valable aussi pour Repousser de Thermaplugg et Uppercut [Method, 1S] | [Method] |
| UBRS | 17/11 : santé et dégâts « nettement trop bas » corrigés (retour à la difficulté voulue) ; **10/12** : Rend, Brasier-vif, Valthalak deviennent **élites**, les Gardes d'élite chromatiques réapparaissent avec Drakkisath | [Blizzard] |
| Stratholme | 9/11 : plus de monture dedans ; 9/12 : Dathrohan se transforme toujours à 40 % PV, **Premium Grimm Tobacco** fait apparaître Ezra Grimm ; 1/12 : Timmy et Ramstein réapparaissent, portes selon le combat de Rivendare, butin de Jarien et Sothos au groupe ; 3/12 : Rivendare ouvre la herse extérieure à sa mort/reset ; 13/11 : Balnazzar compte pour Master Spelunker | [Blizzard] |
| Mortemines | 13/11 : Sneed s'éjecte bien si la Déchiqueteuse est étourdie à 0 % | [Blizzard] |
| Autres | Maraudon (6/11) : Esprit de Zaetar apparaît après Theradras ; Uldaman (23/11) : Sentinelle d'obsidienne lâche son butin ; Brassenoire (25/11) : Autel des profondeurs ; Temple englouti : 16/11 statues d'Atal'alarion, 25/11 Avatar d'Hakkar ; BRD (9/11) : portes du trône + Cœur de la montagne ; Hache-Tripes (1/12) : Immol'thar et Tsu'zee respawn ; Scholomance (1/12) : Cliquettripes respawn ; Hache-Tripes Nord (7/12) : coffre du tribut non vendable | [Blizzard] |
| Legacy | Défis « Novice / Experienced / Master Spelunker » : finir le **dernier boss** de chaque donjon d'une tranche (15-25, 26-45, 46-60) = 1 point Legacy par tranche, compte de compte. Boss requis confirmés seulement pour RFC (Bazzalan), Cavernes (Mutanus), Ombrecroc (Arugal), Stratholme (Balnazzar compte) | [1S] WT + boostshops (prudence : leprestore, kingboost, overgear, skycoach vendent des boosts) |
| Boss « Legacy » ou défi spécial | Aucun boss de donjon Classic ajouté ou retiré trouvé. Les seuls « ajouts » sont les boss d'événement D2 (section 1.1) | [D] |
| PV des boss | **Aucune source ne donne les PV Forever** des boss Classic | — |

### 1.3 Comment lire les sections suivantes
- « **Changé dans Forever** » = ce qui est prouvé (butin, hotfix, règle). Si rien : « Aucun changement de mécanique trouvé ».
- Stratégies = pratiques et sûres pour des mécaniques Classic ; elles restent valides tant qu'aucun changement n'est trouvé.

## 2. Gouffre de Ragefeu / Ragefire Chasm (13-18)

- **Changé** : butin refait, patrons de gants ; aucun changement de mécanique trouvé [V2 WT + Method]. DBM : 4 boss, IDs 2732-2735 [DBM].
- **Oggleflint (Lorgnesilex)** : seul sort = Enchaînement (Cleave) ; tuer d'abord les trogg autour [Method]. Tank dos au groupe.
- **Taragaman l'Affameur** : Nova de feu (11970, mêlée) + Uppercut (18072, projette le tank) [DBM + Method]. Tank au centre de la plateforme, jamais dos à la lave. Soigneurs et DPS distance hors mêlée.
- **Jergosh l'Invocateur** : Malédiction de faiblesse (18267) + Immolation (20800) [DBM]. Tuer Jergosh avant ses deux adds [Method] ; interrompre/dissiper Immolation. Dispel malédiction si possible.
- **Bazzalan** (dernier boss, valide Novice Spelunker [1S]) : Poison (744, dissiper) et Coup pernicieux [DBM + Method]. Tuer le boss rapidement puis les adds [Method] ; ordre inverse de Jergosh.
- Piège : packs patrouilleurs, les tirer avant le boss [Method].

## 3. Cavernes des Lamentations / Wailing Caverns (15-24)

- **Changé** : butin (Cape d'Ermite, Kaléidoscope), set druide Embrace of the Viper, plans de camp (Anacondra, Serpentis) ; mécaniques = Classic [V2 WT + Method]. IDs 585-592 [DBM].
- **Dame Anacondra / Seigneur Cobrahn / Seigneur Pythas / Seigneur Serpentis** : même kit druide du Croc : **Léthargie druidique (8040, sommeil 15 s)**, Toucher guérisseur (23381), Éclair. Cobrahn : Poison + forme serpent à ~50 % ; Pythas : Fracas du tonnerre (8150) [DBM + Method].
  - **Rôles** : un interrupteur désigné sur Léthargie **avant** Toucher guérisseur ; Léthargie peut viser le soigneur [Method]. Tuer les adds (pythons, Druide du Croc, Shambler) d'abord, avec étourdissements.
  - Anacondra : Aura d'épines, la tirer seule [Method].
- **Kresh** : tortue, armure élevée, Morsure forte ; lanceurs avantagés [Method].
- **Skum** : Éclairs en série (6254, distance) ; s'écarter [Method + DBM].
- **Verdan l'Immortel** : Lianes avides (8142) = enracinement + dégâts ; soigneur au max sur le tank, DPS à distance [Method + DBM].
- **Mutanus le Dévoreur** : à faire en dernier, escorte du Disciple de Naralex ; 2 vagues puis le boss ; Fracas du tonnerre (stun 2 s), Terrifier (7399, peur 4 s), **Cauchemar de Naralex (7967, interrompre)** [Method + DBM]. Valide Novice Spelunker [1S].
- Rare **Dragon féerique déviant** : tuer d'abord les 2 Druides du Croc [Method].

## 4. Les Mortemines / The Deadmines (17-26)

- **Changé** : butin et plans de camp ; **13/11 hotfix** Sneed ; aucun changement de mécanique trouvé [V2 WT + Blizzard]. IDs 2741-2747 + Mineur Johnson 3676 [DBM].
- **Rhahk'Zor** : Frappe de Rhahk'Zor (6304, étourdit 3 s) [DBM + Method]. Tuer les 2 guetteurs d'abord ou les contrôler (Polymorph).
- **Mineur Johnson** (rare) : Perce-armure (12097) sur le tank [DBM + Method].
- **Sneed et sa Déchiqueteuse** : Terrifier (7399), Désarmement (6713) sur le tank, Douleur distrayante [Method + DBM]. À la chute de la machine Sneed sort (Éjecte Sneed, 5141) ; stun correct depuis le 13/11. Reprise de menace nécessaire (nouveau tank possible).
- **Gilnid** : seul sort **Métal en fusion (5213)** : 30 dégâts de Feu/3 s + ralentissement 50 % + vitesse d'attaque −54 % [tooltip Forever]. Bénédiction de liberté retire le ralentissement [Method].
- **M. Châtiment** : **Martèlement violent (6432)** = étourdit et change d'arme ; tuer les 2 Gardes noirs d'abord (leurs étourdissements en phase 1 tuent) [Method].
- **Macaron** : Cuisine de Macaron (5174, soin 111-129 PV, interruptible) + Éclaboussure d'acide [Method + DBM].
- **Capitaine Vertepeau** : Enchaînement + Harpon empoisonné (5208, dissiper poison) ; tuer le Compagnon (peu de PV) puis le boss [Method + DBM].
- **Edwin VanCleef** : Rosser (3391) et **Alliés de VanCleef (5200)** à 50 % : 2 adds de plus. **Étourdir VanCleef juste au passage sous 50 % l'empêche d'invoquer** [Method]. Tuer les 2 premiers adds vite.
- Piège : Vertepeau se tire facilement par accident ; VanCleef est inaccessible tant que Vertepeau vit.

## 5. Donjon d'Ombrecroc / Shadowfang Keep (20-30)

- **Changé** : butin (Sabre de flamme froide, Parchemin du sabre, Talisman…), plans de camp ; Arugal valide Novice Spelunker [1S] ; mécaniques Classic [V2 WT + Method]. IDs 2748-2755 [DBM].
- **Rethiltripe** : Drain d'âme (étourdit) ; tuer les adds d'abord [Method].
- **Tranchegriffe le Boucher** (optionnel) : Drain du boucher ; tuer les adds [Method].
- **Baron d'Argelaine** : **Voile de l'ombre (7068)** : soins reçus −75 % pendant 15 s [tooltip]. Interrompre (cast 1,5 s) ou dissiper la malédiction ; garder des étourdissements [Method].
- **Commandant Printeval** : Marteau de justice, Soins, **Bouclier divin (10 s)** [Method]. Tuer le Garde gémissant en premier (silences).
- **Odo l'Aveugle** : tuer les 2 chauves-souris (désarment) ; **Rage hurlante cumulative** : plus le combat dure, plus il est dangereux [Method].
- **Capitaine Ligemort** (rare) : Enchaînement, Brise-jarret [Method].
- **Fenrus le Dévoreur** : Bave toxique (7125, dissiper poison) ; à sa mort, adds du Vide d'Arugal [Method + DBM].
- **Maître-loup Nandos** : Appel d'un worg pâle (7487) / d'une Horreur lupine (7489) / d'un worg écumant (7488) ; 4 loups gardes ; tuer les adds puis lui [DBM + Method].
- **Archimage Arugal** : Éclair du Vide (tank cassant la ligne de vue), **Malédiction d'Arugal (7621)** : transforme en Glouton d'Ombrecroc et contrôle 10 s ; Port de l'ombre (7587) ; Horion du tonnerre [tooltip + Method]. Taunt/CC le joueur possédé ; résistance Ombre utile [mém.].

## 6. Profondeurs de Brassenoire / Blackfathom Deeps (24-32)

- **Changé** : butin ; Lorgus Jett a maintenant du butin ; plan Fishing Rack (Gelihast) ; hotfixes 9/11 (mort) et 25/11 (autel) ; mécaniques Classic [V2]. IDs 2910-2916 [DBM].
- **Ghamoo-Ra** : Piétiner (5568) ; armure énorme, réduction d'armure (Sunder, Faerie Fire), lanceurs OK [Method].
- **Dame Sarevess** : 2 adds naga à tuer d'abord ; Éclair fourchu (devant : tank dos au groupe), Nova de givre, **Lenteur (246)** [Method + DBM]. CC un add.
- **Gelihast** : Filet (6533, 10 s, baisse de menace) ; nettoyer les murlocs, tirer par 1-2 [Method + DBM].
- **Seigneur du Crépuscule Kelris** : Éclair mental sur le tank, **Sommeil (8399)** sur un joueur (soigneur possible) ; ligne de vue sur le mur d'entrée contre les lanceurs [Method + DBM].
- **Vieux Serra'kis** : aucun sort, la difficulté est l'apnée [Method].
- **Aku'mai** : 4 braziers à cliquer **un à la fois** ; **Nuage empoisonné (3815)** : sortir ; **Rage frénétique (3490)** : +75 % vitesse d'attaque [Method + DBM]. Tank seul en soin.

## 7. Prison de Stormwind / Stormwind Stockade (24-32)

- **Changé** : butin entièrement neuf sur presque tous les boss ; mécaniques Classic [1S WT]. IDs 2756-2760 [DBM]. Horde : accès difficile.
- **Targorr le Terrifiant** : Thrash, enrage à 20 % ; plusieurs salles possibles, vérifier avant de tirer [Method].
- **Kam Furie-du-fond** : Heurt de bouclier (stun 2 s), Blocage amélioré (+75 % blocage, 6 s) [Method].
- **Hamhock** : Chaîne d'éclairs en spam (interrompre/étourdir), Furie sanguinaire (6742, dissiper) [Method + DBM].
- **Dextren Ward** : Cri d'intimidation (peur de zone) : le tirer où la peur ne te mène pas aux autres couloirs ; Totem de séisme annule [Method].
- **Bazil Thredd** : **Bombe fumigène (7964)** : étourdit toute la mêlée 4 s, recharge ~15,8 s [DBM + Method]. Distance hors zone ; si le tank est étourdi, il tape le suivant en menace.
- **Bruegal Ironknuckle** (rare) : aucune capacité.

## 8. Gnomeregan (29-38)

- **Changé** : butin (bouclier irradié, ceinture, Thermaplugg Medal…), schéma Battery Pack ; 13/11 Techbot ; mécaniques Classic [V2]. IDs 2768-2772 [DBM]. « Mechanical Menagerie » (FG) = probable reste SoD [≠].
- **Grubbis** : événement avec Emi Shortfuse ; Chomper (crocolisque) apparaît avec lui ; un seul cible à la fois, pas de cleave [Method].
- **Retombée visqueuse** : **Salve toxique (21687)** ; dégâts nature non réductibles par l'armure ; étourdir, Cri/Rugissement démoralisant [Method + DBM]. Immunisé givre [mém.].
- **Électrocuteur 6000** : Chaîne d'éclairs (11085), **Mégavolt (11082, frontal)**, Horion (11084) sur le tank [Method + DBM]. Tank dos au groupe, groupe étalé. Interruptions possibles selon DBM (alerte « kickcast ») ; la fiche existante disait non interruptible [≠]. Lâche la Clé de l'atelier.
- **Disperseur de foule 9-60** : Frappe en arc (8374), Faucher la foule (10887, repousse), Piétinement ; tank dos à un mur dans un couloir (pas de corniche) ; distance sur les côtés [Method + DBM].
- **Ambassadeur Sombrefer** (rare) : Boule de feu, Serviteur ardent, Bouclier de feu II [Method].
- **Mekgénieur Thermaplugg** : **Repousser au loin (10101) = tank perd sa menace** ; Bombes ambulantes des piliers (appuyer sur les boutons les arrête) [Method + DBM]. Un DPS distance (mage/chasseur) coupe les piliers ; Protection du paladin sur qui prend l'aggro. Plus de bombes à 50 % puis 20 % [Classic, existant].

## 9. Kraal de Tranchebauge / Razorfen Kraul (29-38)

- **Changé** : butin (coiffe de géomancien, Quilboar Blaster…), plan Arcane Salvager ; mécaniques Classic [V2]. IDs 2773-2778 [DBM].
- **Roogug** : Éclair + **Invocation d'un Grondeur de terre (8270)**, présent au début ; tuer le Grondeur, CC possible [Method + DBM]. Lâche la Fiole de Phlogiston.
- **Aggem Malépine** : Invocation de l'esprit du sanglier (8286, reprendre la menace) + **Salve de guérison (14900, interrompre)** [DBM + Method].
- **Nécrorateur Jargba** : Trait de l'ombre + **Emprise (14515)** sur un joueur (la peur de se faire mind-contrôler : ne pas lancer d'AoE) [DBM + Method]. Tuer le Groundshaker en priorité.
- **Seigneur Brusquebroche** : 2 Spearhides (Barrage tournoyant 8259), Fracas du tonnerre ; boss d'abord, adds contrôlés [Method + DBM].
- **Implorateur Halmgar** (rare) : Éclair, Totem de lien terrestre, Grondeur ; tank sur le Grondeur [Method].
- **Agathelos le Déchaîné** : Charge furieuse, Rage (8269 : +60 % vitesse) ; **Feinte de mort : continuer à frapper** [mém.] ; soins du tank en continu [Method].
- **Chasseur aveugle** (rare) : Explosion sonique (silence), Dévastation (stun 2 s) [Method].
- **Charlga Trancheflanc** : Chaîne d'éclairs (8292) 3 cibles, Renouveau, **Pureté (8361)** : invulnérable ~2 s, ses buffs/DoT sont dissipés ; Aiguille de mana (8358) [Method + DBM]. La tirer en ligne de vue pour la faire descendre ; éviter DoT/affaiblissements juste avant la Pureté.

## 10. Monastère écarlate / Scarlet Monastery (30-46)

**Forever = version à 4 ailes « ancienne »** (DBM charge `ScarletMonastery_Old`) [DBM]. Changé : butin (casques cuir/maille, Bandeau de lumière écarlate…), bonus de set 4-6 pièces sur la Chaîne de la Croisade écarlate ; **aucun changement de mécanique** trouvé [V2 WT + Method]. Clé écarlate : ouvre aussi **plusieurs portes de Stratholme** [Method].

### 10.1 Cimetière (30-38)
- **Interrogateur Vishas** : **Immolation (9034)** DoT sur le tank ; un add à tuer d'abord ; groupes voisins dangereux [Method + DBM].
- **Mage de sang Thalnos** : **Dards de flammes (8814)** zone au sol, **Nova de feu (12470)**, Trait d'ombre interruptible [Method + DBM]. Distance loin de la Nova.
- Rares : **Azshir** (Terrifier, Appel de la tombe = malédiction à retardement, Aspiration d'âme) ; **Champion mort** (Enchaînement) ; **Échine-de-fer** (Malédiction de faiblesse, Nuage empoisonné) [Method].

### 10.2 Bibliothèque (33-41)
- **Maître-chien Loksey** : 3 chiens élites ; Cri de guerre + Furie sanguinaire (6742) ; CC/cleave les chiens [Method + DBM].
- **Arcaniste Doan** : **Détonation (9435, 5 s d'incantation)** gros dégâts à tous ceux en ligne de vue ; **Silence (8988, 10 s)** ; Explosion arcanique ; Bulle arcanique 8 s (ne rien dépenser) [Method + DBM]. Contre Détonation : courir au bord de la salle, ou se mettre derrière l'encadrement/un pilier (ligne de vue). Lâche la Clé écarlate.

### 10.3 Armurerie (36-44)
- **Hérode** : Enchaînement + **Tourbillon (8989)** : canalisé 10 s, **immunisé à la magie pendant** ; crier « Blades of Light! » [tooltip + Method]. Mêlée sort de portée, lanceurs en haut de l'escalier, pas de magie pendant le spin ; à sa mort des **Stagiaires écarlates** arrivent par la porte : AoE ou racine [Method]. Enrage à bas PV (8269) [DBM].

### 10.4 Cathédrale (38-46)
- **Grand Inquisiteur Fairbanks** (optionnel) : Soins (interrompre), Malédiction de sang (dissiper), Mot de pouvoir : Bouclier, Sommeil [Method + DBM].
- **Commandant Mograine** : Marteau de la justice (long stun du tank), **Bouclier divin 10 s** (−50 % dégâts : ne rien dépenser) ; **nettoyer toute l'église avant**, les restants rejoignent [Method].
- **Grand Inquisiteuse Whitemane** : Châtiment, Bouclier, **Sommeil profond (9256, 10 s, tout le groupe)** à bas PV et **ressuscite Mograine** pleine vie (phase 3) [tooltip + Method + DBM]. Tuer Whitemane en premier en phase 3, puis Mograine [Method]. Garder un défensif.

## 11. Souilles de Tranchebauge / Razorfen Downs (37-46)

- **Changé** : butin (Chaîne de l'abomination, Colonne du Porte-froid…), nouvelle quête The Coldbringer's Eye ; hotfix 17/11 Agamaggan's Blood déplacé dehors ; mécaniques Classic [V2]. IDs 2780-2785 [DBM].
- **Tuten'kash** : gong de l'Appeleur (2 vagues puis le boss) ; Poison virulent (dissiper) ; **Jet de rets (12252)** racine 10 s devant lui ; **Malédiction de Tuten'kash (12255)** : prévoir mage ou druide [Method + DBM]. Tank dos au groupe.
- **Mordresh Œil-de-feu** : Nova de feu (12470), **Boule de feu (12466, interrompre)** ; squelettes (peu de PV) d'abord [Method + DBM].
- **Pestegueule le Pourrissant** : **seulement si l'escorte de Belnistrasz est acceptée** (dernière vague) ; **Puanteur pourrie (12946) : dissipation rapide**, Toucher de Flétrissure (11442, drain de mana + dégâts à ceux qui l'attaquent) [Method + DBM]. Tous doivent avoir fini 3523 avant l'escorte (3525).
- **Glouton** : Nuage de maladie (mêlée), enrage à 30 % [Method].
- **Groinfendu** (rare) : Emprise (7645, domine un joueur 10 s : le contrôler, ne pas le tuer), Soins (interrompre) [Method + DBM].
- **Amnennar le Porte-froid** : **Colère d'Amnennar (13009)** repousse le tank ; **Nova de givre** puis il s'éloigne et lance Boule de givre ; **3 Spectres de givre, deux fois** (13322 = Éclair de givre des spectres) [Method + DBM]. Tuer les adds au spawn ; distance hors de la Nova ; dissiper l'enracinement. Interrompre l'Éclair de givre [DBM].

## 12. Uldaman (41-51)

- **Changé** : Sentinelle d'obsidienne a maintenant du butin (hotfix 23/11), butin refait ; **knockbacks = baisse de menace** [Method] ; mécaniques Classic sinon. IDs 547-554 et 1887 [DBM]. Niveaux boss 40-47 (saut de niveau à mi-donjon) [Method].
- **Revelosh** : Éclair, **Chaîne d'éclairs (16006)** ; 2 Rongeurs à tuer après lui s'ils ne sont pas CC [Method + DBM]. Lâche l'Arbre de Tsol.
- **Les Nains perdus** (Horde seulement [Method]) : Baelog (Tir), Eric (Interception), Olaf (Heurt de bouclier = stun 2 s) ; CC Baelog, étourdir/CC Eric, grouper contre le tank [Method]. Coffre = Médaillon de Gni'kiv.
- **Ironaya** (Bâton de Préhistoria requis) : Repousser, **Piétinement de guerre (11876, repousse, baisse la menace)**, Frappe en arc (8374) [Method + DBM]. Dos au mur, soigneurs/DPS hors mêlée, retaunt immédiat.
- **Sentinelle d'obsidienne** : **Obsidienne brisée (10072)**, adds ; immunisée aux DoT, Renvoi (9941) [Method + DBM].
- **Ancien gardien des pierres** : **Tempêtes de sable (10132)** silence + ralentissement ; immunisé aux DoT ; fatal avec des trash voisins [Method + DBM].
- **Galgann Marteau-de-feu** : Nova de feu (11969), **Pointe de flamme et Lanière de flamme (6725/3356, interrompre)**, Amplification des flammes (dissiper) ; CC les 2 géologues [Method + DBM].
- **Grimlok** : Furie sanguinaire, Rétrécissement, Éclair, Chaîne d'éclairs ; **tuer le Basilic Jadespine en premier** (**Léthargie cristalline 3636**, stun 15 s) ; défensif sur Furie [Method + DBM].
- **Archaedas** : Tremblement de terre (6524, stun 2 s) ; **à 20 %** : Réveiller les Gardiens terrestres (10252) + Garde du caveau (10258) [Method + DBM]. Astuce : un distant tire Archaedas vers la salle précédente (Aspect du guépard), pour finir de 20 % à 0 avant les adds. Utile si niveau ≤ 44.

## 13. Zul'Farrak (44-54)

- **Changé** : butin sur la plupart des boss ; entrée limitée à 5 joueurs [1S Kami] ; 13/11 voleurs ; **pas de page Method**, **WT = Classic** [V2]. IDs 593-600 [DBM].
- **Antu'sul** : **Totem de Poignée de terre (8376)**, **Gardien de soin (4971)**, Vague de guérison (11895/15982, interrompre) ; tuer les serviteurs (11894) [DBM]. Cibles à priorité : Gardien de soin, serviteurs.
- **Theka le Martyr** : **Métamorphose de Theka (11089)** en scarabée (immunité physique temporaire) + **Peste fièvreuse (8600, maladie)** [DBM + mém.].
- **Sorcier-docteur Zum'rah** : **Garde de Zum'rah (11086)** : zombies sortent des tombes, **Vague de guérison (12491)** et **Salve de Traits de l'ombre (15245)** : interrompre [DBM].
- **Hydromancienne Velratha** : Vague de guérison à interrompre [DBM].
- **Gahz'rilla** (gong + maillet) : **Geler sur place (11836)**, **Heurtoir (11902)** [DBM + tooltip].
- **Événement pyramide** : Nekrum Mâchetripes + Prêtre des ombres Sezz'ziz : **Renouveau (8362) et Soins (12039) à interrompre**, **Cri psychique (13704)** ; se battent ensemble, **combat gagné quand les deux sont morts** [DBM]. Sergent Bly en bas des marches.
- **Chef Ukorz + Ruuzlu** : Enrage (8269) [DBM].

## 14. Maraudon (46-55)

- **Changé** : Putridus Wall (Vylelangue), butin ; 6/11 Esprit de Zaetar corrigé ; **mécaniques Classic**, WT = Classic [V2]. IDs 422-429 [DBM].
- **Noxxion** : **Invocation de Rejets (21707)** + Uppercut (10966) ; réduire les adds en AoE ; Uppercut sur le tank [DBM].
- **Razorlash** (cour) : aucune alerte DBM (boss simple) [DBM].
- **Seigneur Vylelangue** : **Bombe fumigène (7964)**, recharge ~14,6 s, quasi dès l'engagement [DBM] ; adds satyres.
- **Celebras le Maudit** : **Sarments (12747)**, **Éclair du courroux (21807, interrompre)**, Forces corrompues (21968) [DBM].
- **Landslide / Glissement de terrain** : **Piétinement (5568, ~13,4 s)**, **Repousser (11130, ~15,9 s)**, **Invocation des épineux (21808)** : canalisé 8 s, étourdit [DBM + tooltip]. Tank dos au mur.
- **Artisan Gizlock** : **Fusil-dragon des gobelins (21833, ~20,7 s)** ; rester tous sur lui pour que ses autres sorts ne partent pas [DBM].
- **Grippe-charogne** : Morsure fatale (16495) [DBM].
- **Princesse Theradras** : **Regard repoussant (21869, peur 8 s, recharge ~27-51 s)**, **Rocher (21832)**, **Champ dévasté (21909, ~22-44 s) : mêlée COURT** (alerte « justrun » pour la mêlée) [DBM]. Soigneurs/distance : repositionnement ; tank qui reprend la menace après le repoussement.

## 15. Temple d'Atal'Hakkar / Temple englouti / Sunken Temple (50-60)

- **Changé** : butin ; hotfixes 16/11 et 25/11 ; **IDs de rencontre 3582-3589** (DBM : « peut être une version SoD, à vérifier »). Rien d'autre [DBM]. Ordre réel = Classic [V2]. WT = Classic.
- **Atal'alarion** : allumer les statues dans le bon ordre (corrigé le 16/11) ; peu de mécaniques [DBM : aucune alerte]. Mêlée à découvert.
- **Six trolls des balcons** (Balafreur, Hukku, Loro, Mijan, Zolo, Zul'Lor) : tous morts avant Jammal'an.
- **Jammal'an le Prophète + Ogom le Misérable** : Jammal'an : **Maléfice de Jammal'an (12479, fenêtre 10 s puis débuff)**, Totem de Poignée de terre (8376), Vague de guérison (12492), Choc de flammes (12468) ; Ogom : Trait de l'ombre (12471, interrompre), Mot de l'ombre : Douleur, Malédiction de faiblesse [DBM]. Interrompre Vague de guérison ; décurser, dissiper.
- **Morphaz / Hazzas / Tisserand / Fauche-rêve** (dragons verts) : **Battement d'aile (12882)** et **Souffle d'acide (12884)** sur le tank ; **PV partagés possibles par paire** (non vérifié, repris de SoD [1S]). Reculer pour le souffle [DBM].
- **Ombre d'Eranikus** : **Léthargie profonde (12890, endort)**, Souffle d'acide (12533), Piétinement de guerre (24375) [DBM]. Dissiper la magie du sommeil, tank qui reprend la menace.
- **Avatar d'Hakkar** (optionnel) : **Malédiction des langages (12889)**, **Rendre fou (12888)** [DBM]. Corrigé le 25/11 pour l'apparition.

## 16. Profondeurs de Rochenoire / Blackrock Depths (52-60)

- **Changé** : portes de la salle du trône après wipe + Cœur de la montagne rebouclable (9/11) ; dégâts ennemis +10 % (1/12) ; **Theldren (Anneau de la Loi) = rencontre Forever, 3758, aucun sort suivi** [DBM]. DBM ne suit **aucune capacité** dans BRD : seulement les rencontres (IDs 227-245, Anneau de la Loi 230, Les Sept 243) [DBM]. Tout le reste = [mém.] sans source Forever.
- **Anneau de la Loi** : un champion tiré au hasard parmi Gorosh, Grizzle, Anub'shiah, Éviscérateur, Ok'thor, Hedrum ; l'événement finit à la mort du champion [DBM]. **Theldren** (Bannière de provocation) : optionnel ; événement D2 [1S].
- **Gerstahn** : lâche la clé de prison [mém.] ; **Roccor** : chaman ; **Grebmar** (avec chiens) ; **Pyromancien Blé-du-savoir** ; **Gardien Stilgiss** (+ Verek) ; **Fineous Sombrevire** ; **Incendius** ; **Bael'Gar** ; **Phalanx** (Salve de Boules de feu, Fracas du tonnerre, Coup puissant) ; **Plugger Spazzring** ; **Ambassadeur Flamelash** (esprits ardents qui explosent) ; **Magmus** ; **Empereur Dagran Thaurissan + Moira** (Main de Thaurissan, Avatar de flamme ; deux cibles) ; **Les Sept (Anger'rel…)**. Détail des mécaniques : [mém., non vérifié].
- Conseil : ne pas tuer Theldren sans avoir lu la quête D2 ; garder le tank du groupe pour l'Anneau (hasard).

## 17. Hache-Tripes / Dire Maul (54-60)

- **Changé** : butin ; 1/12 Immol'thar/Tsu'zee respawn ; 7/12 coffre du tribut non vendable ; **Isalien (événement D2) = rencontre Forever 3759, aucun sort suivi** ; aucun changement de mécanique trouvé [DBM]. IDs 343-368 [DBM].
- **Est** :
  - **Zevrim Sabot-de-Ronce** : **Sacrifice (22651)**, un joueur est sacrifié ; le groupe attaque l'élémentaire ; tank sur le boss [DBM, mém.].
  - **Hydrogénos** : élémentaire d'eau ; AoE sur les adds. **Lethtendris** : Pimgib (diablotin) d'abord. **Alzzin le Modeleur** : se transforme (formes) ; boss final.
- **Ouest** : **Tendris Crochebois** (forme tréant), **Magistère Kalendris** (garde de pylône), **Illyanna Corvichêne**, **Immol'thar** (barrière tombée quand les 5 pylônes sont éteints), **Prince Tortheldrin** [mém.].
- **Nord** : **Garde Mol'dar, Kreeg, Garde Fengus, Garde Slip'kik, Capitaine Kromcrabouille, Cho'Rush, Roi Gordok** ; la **course au tribut** (laisser vivants les gardes) est Classic ; Forever : buffs disparaissent à la mort (3/12), buff de Fengus /2 (23/11), coffre non vendable et lié (7/12) [1S/V2, voir `donjons-45-60.md`].
- **Piège** : le **compteur d'instances est partagé** entre Est et Nord [1S].

## 18. Pic Rochenoire inférieur / Lower Blackrock Spire (55-60)

- **Changé** : 20/11 pilier rebelle ; **Mor Grayhoof (événement D2) = rencontre 3761**, aucun sort suivi ; 25/11 crédit « Valthalak Laid to Rest » ; dégâts +10 % (1/12) [DBM + Blizzard]. IDs 267-275 [DBM]. DBM : aucune capacité suivie.
- Boss : Haut-seigneur Omokk, Chasseur des ombres Voshgajin, Maître de guerre Voone, Mère Fileuse (Smolderweb), Intendant Zigris, Halycon, Gizrul le Lent, Seigneur Wyrmthalak, Urok Hurleruine (invoqué), Bête (UBRS) [mém.].
- Pas de stratégie vérifiée Forever. Mécaniques Classic.

## 19. Pic Rochenoire supérieur / Upper Blackrock Spire (59-60)

- **Changé** : **17/11 : santé/dégâts remontés** ; **10/12 : Rend, Pyrogarde Brasier-vif et Valthalak élites** ; Drakkisath et ses **gardes chromatiques réapparaissent après un wipe** [Blizzard]. Aucun autre changement trouvé. IDs : Brasier-vif 3062, Rend 3063, La Bête 3068, Drakkisath 3069, Valthalak 3070 [DBM].
- **Pyrogarde Brasier-vif** : 7 runes à activer, il se libère après ~60 s ; il est élite depuis le 10/12 [DBM + Blizzard].
- **Rend Blackhand** : combat avec **Gyth** (dragon) ; DBM : minuteur de début de combat 94,6 s après l'arrivée des vagues [DBM]. Rend élite : prévoir un vrai groupe de 5.
- **La Bête** : **Rugissement terrifiant (14100, peur 5 s)** ; Totem de Tremblement de terre ou Chaman Wards [DBM + tooltip].
- **Général Drakkisath** : **Déflagration (16805)** : 3000 dégâts de Feu en 10 s + panique, flammes à proximité [DBM + tooltip]. Dissiper/éloigner la cible ; gardes chromatiques à tuer en CC.
- **Lord Valthalak** (événement, brasier, quêtes D2) : **Invocation d'un assassin spectral (27249)** ; élite depuis le 10/12 [DBM + Blizzard].
- Pièges : après un wipe sur Drakkisath, les gardes reviennent [Blizzard].

## 20. Stratholme (58-60) : Vive (« Live ») et Morte (« Undead »)

- **Changé** : voir 1.2. En plus, la **herse** de Rivendare s'ouvre à sa mort (3/12) ; **Dathrohan se transforme toujours à 40 %** (9/12) ; **Ezra Grimm** apparaît avec le Premium Grimm Tobacco (9/12) ; **Jarien et Sothos (3760)** : butin au groupe (1/12) [Blizzard]. 19 boss recensés [1S allthings]. IDs 472-484 [DBM]. WT = Classic.
- **Vive (Live)** :
  - **Timmy le Cruel** : **Enrager (8599)** ; tank-and-spank [DBM + WT]. **Ramstein** : voir Morte.
  - **Postmaster Malown** (après 3 boîtes) : 3 facteurs morts-vivants (Wailing Dead) ; dissiper peur, tuer les adds ; non suivi par DBM Forever [WT].
  - **Cannon Master Willey** : adds ; canons utilisables ; **Invocation d'un fusilier cramoisi (17279)** ; garder les soigneurs en retrait [WT + DBM].
  - **Archiviste Galford** : **Vents brûlants (17293)** sur un joueur, **Nova de feu (17366)** ; étaler le groupe [DBM + WT].
  - **Dathrohan / Balnazzar** : Dathrohan tank-and-spank, se transforme à 40 % ; **Domination (17405, 15 s, niveau ≤ 25 seulement)**, **Cri psychique (13704)**, **Sommeil profond** dissipable [DBM + WT]. Valide Master Spelunker [Blizzard].
  - **Jarien et Sothos** (brasero de convocation) : tank-and-spank, Mortal Strike [WT].
  - **Commandant Malor / Malor le Zélé** : Onde de choc (12734), Salve de Traits de l'ombre (15245, interrompre) [DBM].
  - **Hearthsinger Forresten** (rare) : **Berceuse enchantée (16798, interrompre)**, Tir multiple [DBM + WT].
  - **L'Impardonné** (The Unforgiven) : adds non élite, les tuer avant [WT].
- **Morte (Undead)** :
  - **Nerub'enkan** : **Ranimer un Scarabée mort-vivant (17235)**, Perce-armure (6016) ; Toiles englobantes [DBM + WT].
  - **Baronne Anastari** : **Possession (17244)** : ramener la cible à ≤ 50 % puis soigner ; **Malédiction de la Banshee (16867)**, **Silence (18327)** [DBM + WT]. DPS garde ses cooldowns jusqu'à fin de la possession.
  - **Maleki le Pâle** : **Tombeau de glace (16869, étourdit 10 s)**, interrompre Drain de vie/Boule de givre [DBM + WT].
  - **Magistrat Barthilas** : **Coup puissant (14099)** + Faucher la foule (10887) ; dos au mur ; lâche la Clé de la ville [DBM + WT].
  - **Ramstein l'Engloutisseur** : **Mise KO (17307, étourdit 6 s, renverse)**, Piétinement ; autre cible après ; taunt prêt [DBM + WT].
  - **Baron Rivendare** : **Pacte mortel (17471, toutes les 12 s)**, **Réanimation morbide (17473)**, Aura impie, Frappe mortelle ; la porte se ferme à l'engagement ; DPS gère les squelettes, pas le tank [DBM + WT]. Lâche Deathcharger (monture).
  - Rares : **Stonespine** (Déchirure), **Skul**, **Forgerons** (fêtes si clic sur patron).
- Clé écarlate : ouvre des portes de Stratholme [Method].

## 21. Scholomance (58-60)

- **Changé** : 1/12 Cliquettripes respawn ; dégâts +10 % ; mécaniques = Classic [Blizzard + DBM]. IDs 2801-2813 (nouveaux pour Forever) [DBM]. **13 boss** [DBM].
- **Gandling** : **Portail de l'ombre (17950)** : téléporte un joueur dans une salle (6 destinations) ; Voile de l'ombre [DBM + tooltip]. Tuer tous les 6 boss annexes (Malicia, Krastinov, Polkelt, Voracien, Alexei Barov, Dame Illucia Barov) pour le faire venir ; **Alexei : Voile de l'ombre (17820)** [DBM].
- Autres : **Kirtonos le Héraut** (à convoquer), **Janice Barov, Rattlegore, Marduk Blackpool, Vectus, Ras Murmegivre** : pas de sort suivi [DBM]. Rattlegore corrigé le 1/12. Détails [mém.].

## 22. Contradictions et points non vérifiés

- **Aucune source n'indique les PV Forever** des boss Classic, ni un buff/nerf de mécanique. Si un joueur affirme « tel boss a changé », vérifier en jeu (journal de donjon) ou demander ses sources.
- **Électrocuteur 6000** : interruptible selon DBM, non interruptible selon la fiche existante [≠] ; à tester.
- **Temple englouti** : IDs de rencontre 3582-3589 « peut-être un raid SoD » selon DBM ; PV partagés Tisserand/Fauche-rêve non confirmés [1S].
- **Postmaster Malown** : présent (19 boss, allthings) mais module DBM absent de Forever [1S].
- **Zul'Farrak** limité à 5 joueurs : source unique (Kami) [1S].
- **Mortemines, Brassenoire, Prison** : « inchangé » = dire de Warcraft Tavern, qui copie Classic pour tout 50+.
- **BRD, Hache-Tripes, LBRS, UBRS, Scholomance** : stratégies courtes ou [mém.] ; pas de guide Forever, Method n'a pas de page.
- Spell IDs : les timers DBM sont des « AI timers » (180 s fictifs) : aucun timing fiable.
- Hotfixes hors dungeons lus mais non listés ici (raids, Darkhaven…).
- Sources de boosts (prudence) : leprestore, kingboost, overgear, skycoach, epiccarry, frostyboost, neonsect, boostroom, grindout, dving, conquestcapped, rankedboost.

## 23. URL consultées

- `https://method.gg/wow-forever/dungeons` et pages `/the-deadmines`, `/ragefire-chasm`, `/shadowfang-keep`, `/blackfathom-deeps`, `/the-stockade`, `/wailing-caverns`, `/gnomeregan`, `/razorfen-kraul`, `/razorfen-downs`, `/uldaman`, `/scarlet-monastery-graveyard`, `/-library`, `/-armory`, `/-cathedral` (toutes sous `https://www.method.gg/wow-forever/dungeons/`).
- `https://www.warcrafttavern.com/forever/guides/stratholme-living/` et `/stratholme-undead/` (copies de Classic).
- `https://allthings.how/wow-forever-stratholme/`.
- `https://worldofwarcraft.blizzard.com/en-us/news/24315281` (hotfixes Forever 6/11 au 14/12).
- `https://nether.wowhead.com/forever/fr/tooltip/spell/<ID>` (noms et effets de sorts).
- DBM local : `C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\DBM-Party-Vanilla\README.md`, `...\CHANGELOG.md`, `...\Classic\...`, `...\Shared\...`.
- Recherches web (Legacy Spelunker) : warcraft.wiki.gg/wiki/Legacy_challenge (page vide), boutiques de boost (prudence).
