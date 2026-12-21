# Base de quêtes BigiTools

Construite par `engine/tools/quests-build.mjs` à partir de la base du jeu (QuestieDB Forever, client), des guides RestedXP (CC BY-NC-SA 4.0)
et Polestar (GPL-3 ; faits : donneurs, nombres), et l'XP relevée en jeu par EG Link (Efficient Games, https://efficient.games, CC BY 4.0, `xp.json`).
Une entrée par quête citée dans un guide.

`forever-ids.json` : numéros des quêtes qui existent dans WoW Forever, tirés de Polestar_QuestDB (Polestar, GPL-3), par
`engine/tools/forever-quests-build.mjs`. Numéros seulement : sert à garder dans la base du jeu les quêtes que la table QuestV2 du
client omet, et à repérer dans les guides les quêtes qui n'existent plus dans Forever.
