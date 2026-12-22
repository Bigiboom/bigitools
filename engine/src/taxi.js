// Points de vol cités par les guides (noms anglais, ville ou zone) -> identifiant du jeu : [Alliance, Horde], ou un seul numéro.
// La base du jeu ne contient que les noms de la langue du client.
const NODES = {
  "stormwind": 2, "stormwind city": 2, "elwynn": 2, "sentinel hill": 4, "westfall": 4, "lakeshire": 5, "redridge": 5, "ironforge": 6, "dun morogh": 6,
  "menethil": 7, "menethil harbor": 7, "wetlands": 7, "thelsamar": 8, "loch modan": 8, "sepulcher": 10, "silverpine": 10, "undercity": 11, "tirisfal": 11,
  "darkshire": 12, "duskwood": 12, "tarren mill": 13, "southshore": 14, "hillsbrad": [14, 13], "refuge pointe": 16, "hammerfall": 17, "arathi": [16, 17],
  "booty bay": [19, 18], "grom'gol": 20, "stranglethorn": [19, 20], "kargath": 21, "badlands": 21, "thunder bluff": 22, "mulgore": 22, "orgrimmar": 23,
  "durotar": 23, "crossroads": 25, "auberdine": 26, "darkshore": 26, "rut'theran": 27, "rut'theran village": 27, "teldrassil": 27, "darnassus": 27,
  "astranaar": 28, "ashenvale": [28, 61], "sun rock": 29, "sun rock retreat": 29, "stonetalon": [33, 29], "stonetalon peak": 33, "freewind": 30, "freewind post": 30,
  "thousand needles": 30, "thalanaar": 31, "theramore": 32, "dustwallow": [32, 55], "nijel's point": 37, "shadowprey": 38, "shadowprey village": 38,
  "desolace": [37, 38], "gadgetzan": [39, 40], "tanaris": [39, 40], "feathermoon": 41, "camp mojache": 42, "feralas": [41, 42], "aerie peak": 43,
  "hinterlands": [43, 76], "valormok": 44, "azshara": [64, 44], "nethergarde": 45, "nethergarde keep": 45, "blasted lands": 45, "bloodvenom": 48,
  "bloodvenom post": 48, "felwood": [65, 48], "moonglade": [49, 69], "everlook": [52, 53], "winterspring": [52, 53], "brackenwall": 55,
  "brackenwall village": 55, "stonard": 56, "swamp of sorrows": 56, "zoram'gar": 58, "zoram'gar outpost": 58, "splintertree": 61, "splintertree post": 61,
  "talrendis point": 64, "talonbranch": 65, "talonbranch glade": 65, "chillwind": 66, "chillwind camp": 66, "western plaguelands": 66,
  "light's hope": [67, 68], "light's hope chapel": [67, 68], "eastern plaguelands": [67, 68], "flame crest": 70, "morgan's vigil": 71,
  "burning steppes": [71, 70], "cenarion hold": [73, 72], "silithus": [73, 72], "thorium point": [74, 75], "searing gorge": [74, 75],
  "revantusk": 76, "revantusk village": 76, "camp taurajo": 77, "camp t": 77, "marshal's refuge": 79, "un'goro": 79, "un'goro crater": 79, "ratchet": 80,
  "summit of eternity": 559, "tainted foothills": 3242, "rog'mar": 3203, "farholde keep": 3276,
};
// horde : true, false, ou null (faction inconnue : seulement les noms sans ambiguïté)
export function taxiId(en, horde = null) {
  const v = NODES[String(en || "").trim().toLowerCase().replace(/^the /, "").replace(/’/g, "'")];
  if (!Array.isArray(v)) return v ?? null;
  return horde == null ? null : v[horde ? 1 : 0];
}
export const _taxiNames = NODES; // tests
