# Consignes communes pour écrire une fiche de savoir BigiTools

Ces fiches sont la base de savoir d'un assistant IA (« le Conseiller ») pour un joueur de **World of Warcraft: Forever**.
Le Conseiller les lit au lieu de chercher sur le web : plus la fiche est complète et fiable, moins il dépense de recherche à chaque question.

## Le jeu
- WoW Forever : jeu officiel Blizzard sorti le **4 novembre 2026**, client 1.60.1, niveau max 60, 51 points de talent au 60. Basé sur Classic/Vanilla **avec beaucoup de changements** : classes refondues (talents, sorts), nouvelles zones (Rives Claires / Riverglades 35-45, Mont Hyjal…), nouveaux donjons (Bastion Krol'dok, Shaper's Terrace, Blackmaw Hold, The Drowned City…), raids ouverts le 9/12 (Barrow Deeps 10, Hyjal Summit 20, Onyxia 40), systèmes nouveaux (talents Legacy, campement, Merchant's Favor, Waylaid Crates, Craftsman's Writs, caisses Undermine, marché noir…), XP de donjon réduite, 5 instances/heure, règle anti-boost à +12 niveaux, +20 % de dégâts des monstres extérieurs (1/12).
- Nous sommes le **15 décembre 2026**. Hotfixes à lire jusqu'à aujourd'hui (forum Blizzard « WoW: Forever Hotfixes », Warcraft Tavern news, patchbot, hotfixly).
- Le joueur est francophone, côté Horde (mais la fiche couvre les deux factions).

## Ce qu'on attend
- **Tout** savoir sur le sujet : sois exhaustif. Mieux vaut une fiche longue et structurée qu'un résumé. Pas de remplissage, pas de phrases creuses : des faits.
- **Forever ≠ Classic** : la section la plus importante est toujours « ce qui change par rapport à Classic ». Ne présente jamais une info Classic comme valable dans Forever sans le dire.
- Chaque fait porte une étiquette : **[V2]** vérifié par 2 sources ou plus · **[1S]** une seule source · **[≠]** sources en désaccord (donne les deux versions) · **[D]** déduit par toi · **[Classic]** info de Classic non confirmée pour Forever.
- **Noms** : donne le nom anglais exact, et le nom français quand tu le trouves (wowhead.com/fr, warcraft.wiki.gg, judgehype, millenium, sites FR) ; n'invente jamais une traduction (écris « FR non trouvé »).
- **Chiffres** (valeurs de sorts, talents, niveaux, coordonnées, taux de drop, prix) : uniquement sourcés. N'invente rien.
- Signale les sources qui vendent de l'or ou des boosts (conquestcapped, iggm, timesaver, leprestore, 2upskill, rankedboost, u4gm…) : leurs chiffres sont à prendre avec prudence.
- Sources utiles : Blizzard (blog, forums, notes de patch), Warcraft Tavern (/forever/), Method (/wow-forever/), warcraft.wiki.gg, Wowhead (/forever/ ; souvent 403 : essaie quand même, et les pages /fr/), Icy Veins (/wow-forever/ ; souvent 403), games.gg, kami-labs.fr, gamewave.fr, judgehype, Reddit (r/classicwow, r/wowforever s'il existe), YouTube (titres et descriptions), forever-guides.com, metabot, timesaver (avec prudence).

## Format du fichier (Markdown, UTF-8, en français)
- Titre `# <Sujet> : WoW Forever : fiche vérifiée`, puis une ligne `> **Consigne pour l'assistant** : …` (ce qu'il doit retenir en priorité).
- Sections de niveau 2 `## N. Titre`, avec des **mots-clés clairs dans les titres** : l'assistant lit une section en cherchant un mot du titre (ex. « talents », « leveling », « 60 », « pièges », « donjons », « boss », « butin », « quêtes », « hotfix »). Une section = un sujet.
- Section 0 « En-tête » : date, légende, patchs/hotfixes pris en compte, sources lues avec leur date, sources inaccessibles (403).
- Section finale « Contradictions et points non vérifiés », puis « URL consultées ».
- Listes et tableaux, phrases courtes. Pas de blabla.
- Écris le fichier avec l'outil Write au chemin demandé. Ne touche à **aucun autre fichier**.

## À la fin
Rends un compte rendu court (10 lignes max) : chemin du fichier, nombre de sections, ce qui est solide, ce qui manque, sources bloquées.
