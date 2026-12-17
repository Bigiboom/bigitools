# Guides de BigiTools : sources et licences

| Dossier / fichier | Contenu | Source | Licence |
|---|---|---|---|
| `rxp/` | 282 guides (montée 1-60 Horde, Alliance, Skyborne ; variantes avec donjons ; quêtes de donjon ; mage AoE) convertis et modifiés | RestedXP, addon RXPGuides (dossier `Guides/forever`) | CC BY-NC-SA 4.0 (`rxp/LICENSE`) : crédit à RestedXP, pas d'usage commercial, même licence |
| `polestar/` | 294 guides (montée, métiers, quêtes de classe, réputations, montures et collection, exploration, événements) convertis | Polestar (Polestar_Guides, _Horde, _Alliance) | GPL-3 (`polestar/LICENSE`) ; faits de tiers listés dans `polestar/NOTICES.txt` |
| `bt/` | guides de farm AoE (mage, paladin) | BigiTools, fiche `knowledge/farm-aoe.md` | MIT (comme BigiTools) |
| `fr.json` | traductions françaises des textes des guides | traduites par BigiTools (Claude) depuis les guides ci-dessus | même licence que le guide d'origine de chaque texte |
| `objets-fr.json` | noms français des objets du monde (coffres, plans…) que la base du jeu n'a pas | infobulles Wowhead Forever | noms du jeu (Blizzard) |
| `lieux-en.json` | noms anglais des lieux, pour traduire les panneaux (« Boat to Auberdine ») | repères des guides Polestar | noms du jeu (Blizzard) |
| `stats.json` | rythme estimé de chaque guide (XP/h, durée) | calculé par BigiTools ; XP des quêtes : EG Link (Efficient Games, CC BY 4.0) | MIT pour le calcul ; crédit Efficient Games pour l'XP |

Modifications par rapport aux guides d'origine : format JSON, textes traduits en français, conditions relues pour le suiveur de BigiTools
(qui tient compte de l'état réel du perso : journal, sacs, argent, métiers, réputations, équipement).

Outils : `engine/tools/guides-build.mjs` (RestedXP), `guides-build-polestar.mjs`, `farm-build.mjs`, `guides-i18n.mjs` (traduction), `guides-stats.mjs`.
`../transports.json` : bateaux, zeppelins, dirigeables, tram et portails de Forever (quais, durées, faction), repris de Polestar (Nav/TravelData.lua), GPL-3 comme les guides Polestar ; outil `engine/tools/transports-build.mjs`.

ForeverGuides (tous droits réservés) n'est PAS repris ici. Les cartes de marche Polestar_Nav et la table des sous-zones de ForeverFishing sont lues sur le PC du joueur, jamais copiées ici.
