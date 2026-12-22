// Décodage de la bande de pixels de l'addon (Live.lua), sans DOM : utilisé par l'app et par les tests.
// v3 : 2 colonnes de cases, page de 88 bits, compteur 4 bits, somme de contrôle 8 bits.
// v4 : même largeur, 3 bits par case (couleurs), page de 480 bits, compteur 8, somme de contrôle 16 ; page 5 = flux d'enregistrements
//      (cases de sac et quêtes qui ont changé, renvoyées en entier une fois par minute).

export const LIVE_HEAD = [["version", 4], ["page", 4], ["mapID", 16], ["x", 10], ["y", 10], ["facing", 6], ["level", 7], ["classID", 4], ["hp", 7], ["mp", 7],
  ["combat", 1], ["dead", 1], ["mounted", 1], ["taxi", 1], ["quest", 20], ["questDone", 1]];
export const LIVE_PAGES = {
  1: [["money", 32], ["xp", 10], ["rested", 8], ["bagFree", 8], ["bagTotal", 8], ["durability", 7], ["indoors", 1]],
  2: [["oQuest", 20], ["oCount", 3], ["o1have", 8], ["o1need", 8], ["o2have", 8], ["o2need", 8], ["o3have", 8], ["o3need", 8], ["o4have", 8], ["o4need", 8]],
  3: [["tNpc", 24], ["tLevel", 7], ["tClass", 3], ["tHp", 7], ["tReaction", 2], ["tPlayer", 1]],
  // 4 : question tapée en jeu avec /bt, envoyée par morceaux de 9 octets (chaque morceau deux fois)
  4: [["mId", 6], ["mPart", 5], ["mTotal", 5], ...Array.from({ length: 9 }, (_, k) => [`b${k}`, 8])],
  // 6 : le groupe (v4) : nombre, puis pour chacun des 4 : carte, x, y (millièmes ; 1023 = inconnu, en instance), classe, niveau, vie %, mort
  6: [["gN", 3], ...[1, 2, 3, 4].flatMap((k) => [[`g${k}map`, 16], [`g${k}x`, 10], [`g${k}y`, 10], [`g${k}class`, 4], [`g${k}level`, 7], [`g${k}hp`, 7], [`g${k}dead`, 1]])],
  // 7 : nom d'un membre du groupe : place (0 = party1), longueur, 24 octets UTF-8
  7: [["nSlot", 2], ["nLen", 5], ...Array.from({ length: 24 }, (_, k) => [`n${k}`, 8])],
  // 8 : perso connecté et guide chargé en jeu (empreintes liveHash ; 0 = aucun)
  8: [["who", 24], ["plan", 24]],
};
export const liveHash = (s) => { let h = 7; for (const b of new TextEncoder().encode(s)) h = (h * 31 + b) % 16777213; return h; };
// Enregistrements de la page 5 (v4) : type sur 3 bits, puis ses champs. Type 0 = fin.
//   1 case de sac : sac 4 (0 à 5 ; 15 = trousseau), case 6, objet 20 (0 = vide), quantité 10
//   2 taille d'un sac : sac 4, places 6
//   3 quête : ID 20, terminée 1, nombre d'objectifs 3, puis par objectif : fait 8, requis 8
//   4 quête retirée du journal : ID 20
//   5 début d'un envoi complet : quoi 1 (0 sacs, 1 quêtes), génération 4
//   6 fin d'un envoi complet : quoi 1, génération 4, nettoyage permis 1 (0 si des quêtes sont cachées sous un titre replié)
export const LIVE_RECORDS = {
  1: [["bag", 4], ["slot", 6], ["item", 20], ["count", 10]],
  2: [["bag", 4], ["size", 6]],
  4: [["quest", 20]],
  5: [["what", 1], ["gen", 4]],
  6: [["what", 1], ["gen", 4], ["prune", 1]],
};
export const LIVE_FORMATS = {
  3: { cols: 2, payload: 88, seq: 4, check: 8, bpc: 1 },  // petit : 1 bit par case (noir ou blanc)
  4: { cols: [2, 4, 8, 15], payload: 480, seq: 8, check: 16, bpc: 3 }, // grand : 3 bits par case ; forme au choix (colonnes)
};
const headBits = LIVE_HEAD.reduce((s, f) => s + f[1], 0);
export const liveNbits = (v) => headBits + LIVE_FORMATS[v].payload + LIVE_FORMATS[v].seq + LIVE_FORMATS[v].check;
export const LIVE_CLASS = { 1: "WARRIOR", 2: "PALADIN", 3: "HUNTER", 4: "ROGUE", 5: "PRIEST", 6: "DEATHKNIGHT", 7: "SHAMAN", 8: "MAGE", 9: "WARLOCK", 10: "MONK", 11: "DRUID" };

// Couleurs du marqueur, tolérantes : le flux vidéo de la capture bave sur les couleurs (FFDE5D pour un jaune pur)
export const liveKind = ([r, g, b]) => r > 140 && b > 140 && g < Math.min(r, b) - 80 ? "M" : g > 140 && b > 140 && r < Math.min(g, b) - 80 ? "C" : r > 140 && g > 140 && b < Math.min(r, g) - 80 ? "Y" : null;

// bits -> état (en-tête, base, page) pour la version v ; null si la somme de contrôle ne colle pas
export function liveParse(bits, v = 3) {
  const F = LIVE_FORMATS[v];
  if (!F || bits.length < liveNbits(v)) return null;
  const st = {};
  let i = 0, sum = 0;
  const read = (n) => { let x = 0; for (let k = 0; k < n; k++) x = x * 2 + bits[i++]; return x; };
  for (const [name, n] of LIVE_HEAD) { st[name] = read(n); sum += st[name]; }
  if (st.version !== v) return null;
  // page : ses champs, puis des zéros jusqu'à la fin de la charge (la somme de contrôle se fait champ par champ, comme dans l'addon)
  const start = i, end = start + F.payload;
  const pageVals = {};
  let records = null;
  if (v >= 4 && st.page === 5) {
    records = [];
    while (i + 3 <= end) {
      const type = read(3);
      if (type === 0) break;
      sum += type;
      const rec = { type };
      if (type === 3) {
        rec.quest = read(20); rec.done = read(1); rec.n = read(3);
        sum += rec.quest + rec.done + rec.n;
        rec.obj = [];
        for (let k = 0; k < rec.n; k++) { const have = read(8), need = read(8); sum += have + need; rec.obj.push([have, need]); }
      } else if (type === 7) { // étendu : 0 = rang de métier, 1 = sort appris
        rec.sub = read(2); sum += rec.sub;
        if (rec.sub === 0) { rec.skill = read(12); rec.rank = read(9); rec.max = read(9); sum += rec.skill + rec.rank + rec.max; }
        else if (rec.sub === 1) { rec.spell = read(21); sum += rec.spell; }
        else if (rec.sub === 2) { // quête d'un membre du groupe
          rec.slot = read(2); rec.quest = read(20); rec.st = read(2); rec.n = read(3);
          sum += rec.slot + rec.quest + rec.st + rec.n;
          rec.obj = [];
          for (let k = 0; k < rec.n; k++) { const have = read(8), need = read(8); sum += have + need; rec.obj.push([have, need]); }
        } else { // 3 : quoi 0 = place du groupe remise à zéro ; 1 = le joueur vient de rendre une quête
          rec.slot = read(2); rec.pad = read(2); sum += rec.slot + rec.pad;
          if (rec.pad === 1) { rec.quest = read(20); sum += rec.quest; } else if (rec.pad !== 0) return null;
        }
      } else if (LIVE_RECORDS[type]) {
        for (const [name, n] of LIVE_RECORDS[type]) { rec[name] = read(n); sum += rec[name]; }
      } else return null; // type inconnu : image mal lue
      if (i > end) return null;
      records.push(rec);
    }
  } else {
    for (const [name, n] of LIVE_PAGES[st.page] || []) { pageVals[name] = read(n); sum += pageVals[name]; }
  }
  let rest = 0;
  while (i < end) rest += bits[i++];
  st.seq = read(F.seq); sum += st.seq;
  st.checksum = read(F.check);
  if (rest !== 0 || sum % 2 ** F.check !== st.checksum) return null;
  st.pageVals = pageVals;
  if (records) st.records = records;
  return st;
}

// Colonne verticale au bord droit : cases lues de haut en bas, colonne par colonne, de gauche à droite.
// data = zone du bord droit de l'image (w × h). La taille d'une case est mesurée sur l'image (capture réduite ou agrandie).
// Essaie le format v4 (6 colonnes) puis v3 (2 colonnes) : la somme de contrôle tranche.
// Lecture des cases avec des réglages donnés (version, coin, taille d'une case) ; null si la somme de contrôle ne colle pas
function readWith(px, w, h, v, xl, y0, bh, bw, cols) {
  const nbits = liveNbits(v), bpc = LIVE_FORMATS[v].bpc, cellsN = Math.ceil(nbits / bpc), rows = Math.ceil((4 + cellsN + 1) / cols);
  const bits = [];
  for (let i = 4; i < 4 + cellsN; i++) {
    const col = Math.floor(i / rows), row = i % rows;
    const sx = Math.min(w - 1, Math.max(0, Math.round(xl + (col + 0.5) * bw))), sy = Math.round(y0 + (row + 0.5) * bh);
    if (sy >= h || sy < 0) return null;
    const [r, g, b] = px(sx, sy);
    if (bpc === 1) bits.push((r + g + b) / 3 > 127 ? 1 : 0);
    else bits.push(r > 127 ? 1 : 0, g > 127 ? 1 : 0, b > 127 ? 1 : 0);
  }
  if (bits.length < nbits) return null;
  bits.length = nbits;
  const st = liveParse(bits, v);
  if (st) st.hint = { v, xl, y0, bh, bw, cols };
  return st;
}

// Lecture express à un endroit connu (coin haut gauche du marqueur, taille d'une case) : toutes les formes, sans tâtonner
export function liveReadAt(data, w, h, x, y, cell) {
  const px = (xx, yy) => { const i = (yy * w + xx) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  for (const v of [4, 3]) {
    const list = Array.isArray(LIVE_FORMATS[v].cols) ? LIVE_FORMATS[v].cols : [LIVE_FORMATS[v].cols];
    for (const cols of list) for (const k of [1, 0.98, 1.02, 0.96, 1.04]) { const st = readWith(px, w, h, v, x, y, cell * k, cell * k, cols); if (st) return st; }
  }
  return null;
}

// hint : réglages de la dernière image réussie (st.hint) ; essayés d'abord, la recherche complète seulement s'ils échouent
export function liveDecodeV(data, w, h, hint) {
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  if (hint?.v) { const st = readWith(px, w, h, hint.v, hint.xl, hint.y0, hint.bh, hint.bw, hint.cols || 2); if (st) return st; }
  const colsFor = (v) => { const c = LIVE_FORMATS[v].cols; const list = Array.isArray(c) ? c : [c]; return hint?.cols && list.includes(hint.cols) ? [hint.cols, ...list.filter((x) => x !== hint.cols)] : list; };
  const k = (x, y) => liveKind(px(x, y));
  const tried = new Set();
  for (let x = w - 1; x >= 0; x--) {
    for (let y = 0; y < Math.min(h, 140); y++) {
      if (k(x, y) !== "M" || (y > 0 && k(x, y - 1) === "M")) continue;
      // suite verticale magenta → cyan → jaune → magenta (petits trous tolérés : bavure du flux vidéo)
      const seq = [];
      let yy = y, last = null, gap = 0;
      while (yy < h && seq.length < 4 && gap < 8) {
        const c = k(x, yy);
        if (c && c !== last) { seq.push([c, yy]); last = c; gap = 0; } else if (!c) gap++; else gap = 0;
        yy++;
      }
      if (seq.map((s) => s[0]).join("") !== "MCYM") continue;
      // colonne de gauche de la bande (série magenta horizontale)
      let xl = x, xr = x;
      while (xl > 0 && k(xl - 1, y) === "M") xl--;
      while (xr < w - 1 && k(xr + 1, y) === "M") xr++;
      const key = `${xl}:${y}`;
      if (tried.has(key)) continue;
      tried.add(key);
      const est = (seq[3][1] - y) / 3;
      if (est < 1 || est > 14) continue;
      for (const v of [4, 3]) {
        // hauteur exacte d'une case : on essaie autour de l'estimation, la somme de contrôle tranche
        // pas de 0,5 % sur ±12 % : sur une longue colonne (plus de 100 lignes), une petite erreur sur la hauteur d'une case
        // s'accumule jusqu'à décaler la lecture du bas (capture réduite) ; la somme de contrôle tranche
        for (let f = 0; f <= 48; f++) {
          const bh = est * (1 + (f % 2 ? 1 : -1) * Math.ceil(f / 2) * 0.005);
          for (const y0 of [y, y - bh * 0.25, y + bh * 0.25]) {
            for (const bw of [xr - xl + 1, bh]) {
              for (const cols of colsFor(v)) { const st = readWith(px, w, h, v, xl, y0, bh, bw, cols); if (st) return st; }
            }
          }
        }
      }
    }
  }
  return null;
}

// Repère le bloc n'importe où dans l'image (déplacé dans le menu de l'addon, emplacement pas encore connu de l'app) :
// renvoie les coins haut gauche probables (marqueur magenta, puis cyan, jaune, magenta en dessous), à lire ensuite avec liveDecodeV.
export function liveFind(data, w, h) {
  const kind = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return null; const i = (y * w + x) * 4; return liveKind([data[i], data[i + 1], data[i + 2]]); };
  // longueur d'une suite verticale de pixels de la même couleur à partir de (x, y)
  const run = (x, y, k) => { let n = 0; while (n < 20 && kind(x, y + n) === k) n++; return n; };
  const out = [];
  for (let y = 1; y < h - 8; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (kind(x, y) !== "M" || kind(x, y - 1) === "M" || kind(x - 1, y) === "M") continue; // coin haut gauche d'un carré magenta
      const a = run(x + 1, y, "M"); // un pixel à droite du bord : moins sensible au flou
      if (a < 2 || a > 16 || kind(x + 1, y) !== "M") continue;
      // carrés cyan, jaune puis magenta en dessous, de hauteur voisine (flou du bord toléré : 0 à 2 pixels de transition)
      let yy = y + a, ok = true;
      for (const k of ["C", "Y", "M"]) {
        let skip = 0; while (skip < 3 && kind(x + 1, yy) !== k) { yy++; skip++; }
        const n = run(x + 1, yy, k);
        if (n < Math.max(1, a * 0.5) || n > a * 1.6 + 2) { ok = false; break; }
        yy += n;
      }
      if (!ok) continue;
      out.push({ x, y, cell: a });
      if (out.length >= 40) return out;
      x += a * 2;
    }
  }
  return out;
}

// Ancienne bande horizontale en haut à gauche (addon d'avant, format v3) : gardée en secours
export function liveDecode(data, w, h) {
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const kind = liveKind;
  const nbits = liveNbits(3);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < Math.min(w, 200); x++) {
      if (kind(px(x, y)) !== "M") continue;
      let run = 0;
      while (x + run < w && kind(px(x + run, y)) === "M") run++;
      if (run < 1 || run > 12) continue;
      let x2 = x + run;
      while (x2 < w && kind(px(x2, y)) !== "M") x2++;
      if (x2 >= w) continue;
      let bw = (x2 - x) / 3;
      if (bw < 1 || bw > 12) continue;
      const at = (q) => kind(px(Math.min(w - 1, Math.round(x + (q + 0.5) * bw)), y));
      if (at(1) !== "C" || at(2) !== "Y") continue;
      const guess = Math.round(x + (4 + nbits) * bw);
      const span = Math.ceil((4 + nbits) * bw * 0.1) + 3;
      for (let e = Math.max(x + 1, guess - span); e < Math.min(w, guess + span); e++) {
        if (kind(px(e, y)) === "Y" && kind(px(e - 1, y)) !== "Y") { bw = (e - x) / (4 + nbits); break; }
      }
      const bits = [];
      for (let i = 0; i < nbits; i++) {
        const sx = Math.round(x + (4 + i + 0.5) * bw);
        if (sx >= w) return null;
        const [r, g, b] = px(sx, y);
        bits.push((r + g + b) / 3 > 127 ? 1 : 0);
      }
      const st = liveParse(bits, 3);
      if (st) return st;
    }
  }
  return null;
}
