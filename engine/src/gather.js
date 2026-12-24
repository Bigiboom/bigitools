// Métiers de récolte : où miner, où cueillir, d'après le niveau du perso et les positions des nœuds (base Questie Forever).
// Niveau requis par nœud : seuils de Classic (absents des données du client, ils sont côté serveur) — à confirmer en jeu.
// Couleurs de récolte (Classic) : orange jusqu'à requis + 25, jaune jusqu'à + 50, vert jusqu'à + 100, puis gris.
import { dbs } from "./knowledge.js";
import { toWorld } from "./travel.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

// objets du jeu (IDs Questie) par type de nœud ; couleur d'affichage sur la carte
export const NODES = {
  Minage: [
    { key: "cuivre", name: "Filon de cuivre", req: 1, ids: [1731, 2055, 3763], color: "#d9783b" },
    { key: "etain", name: "Filon d'étain", req: 65, ids: [1732, 2054, 3764, 103711], color: "#b8b8b0" },
    { key: "incendicite", name: "Filon d'incendicite", req: 65, ids: [1610, 1667], color: "#ff5a3c" },
    { key: "argent", name: "Filon d'argent", req: 75, ids: [1733, 105569], color: "#e8eef5" },
    { key: "pierre-de-sang", name: "Gisement de pierre de sang inférieure", req: 75, ids: [2653], color: "#c0303a" },
    { key: "fer", name: "Gisement de fer", req: 125, ids: [1735], color: "#9c8f80" },
    { key: "or", name: "Filon d'or", req: 155, ids: [1734, 73941], color: "#ffd100" },
    { key: "mithril", name: "Gisement de mithril", req: 175, ids: [2040, 123310], color: "#7fd6c8" },
    { key: "vrai-argent", name: "Gisement de vrai-argent", req: 230, ids: [2047, 123309], color: "#c9d8ff" },
    { key: "sombrefer", name: "Gisement de sombrefer", req: 230, ids: [165658], color: "#6b4c8a" },
    { key: "thorium", name: "Petit filon de thorium", req: 245, ids: [324], color: "#5fbf6a" },
    { key: "thorium-riche", name: "Riche filon de thorium", req: 275, ids: [175404, 177388], color: "#2fa86a" },
  ],
  Herboristerie: [
    { key: "pacifique", name: "Pacifique", req: 1, ids: [1618, 3724] }, { key: "feuillargent", name: "Feuillargent", req: 1, ids: [1617, 3725] },
    { key: "terrestrine", name: "Terrestrine", req: 15, ids: [1619, 3726] }, { key: "mage-royal", name: "Mage royal", req: 50, ids: [1620, 3727] },
    { key: "eglantine", name: "Eglantine", req: 70, ids: [1621, 3729] }, { key: "etouffante", name: "Etouffante", req: 85, ids: [2045] },
    { key: "doulourante", name: "Doulourante", req: 100, ids: [1622, 3730] }, { key: "acierite", name: "Aciérite sauvage", req: 115, ids: [1623] },
    { key: "tombeline", name: "Tombeline", req: 120, ids: [1628] }, { key: "sang-royal", name: "Sang-royal", req: 125, ids: [1624] },
    { key: "vieterule", name: "Vietérule", req: 150, ids: [2041] }, { key: "palerette", name: "Pâlerette", req: 160, ids: [2042] },
    { key: "dorepine", name: "Dorépine", req: 170, ids: [2046] }, { key: "moustache", name: "Moustache de Khadgar", req: 185, ids: [2043] },
    { key: "hivernale", name: "Hivernale", req: 195, ids: [2044] }, { key: "fleur-de-feu", name: "Fleur de feu", req: 205, ids: [2866] },
    { key: "lotus-pourpre", name: "Lotus pourpre", req: 210, ids: [142140, 180165] }, { key: "larmes", name: "Larmes d'Arthas", req: 220, ids: [142141, 176642] },
    { key: "soleillette", name: "Soleillette", req: 230, ids: [142142, 176636, 180164] }, { key: "aveuglette", name: "Aveuglette", req: 235, ids: [142143] },
    { key: "champignon", name: "Champignon fantôme", req: 245, ids: [142144] }, { key: "gromsang", name: "Gromsang", req: 250, ids: [142145, 176637] },
    { key: "sansam", name: "Sansam doré", req: 260, ids: [176583, 176638, 180167] }, { key: "feuillereve", name: "Feuillerêve", req: 270, ids: [176584, 176639, 180168] },
    { key: "sauge", name: "Sauge-argent des montagnes", req: 280, ids: [176586, 176640, 180166] }, { key: "fleur-de-peste", name: "Fleur de peste", req: 285, ids: [176587, 176641] },
    { key: "calot", name: "Calot de glace", req: 290, ids: [176588] }, { key: "lotus-noir", name: "Lotus noir", req: 300, ids: [176589] },
  ],
};
const HERB_COLORS = ["#7ee07a", "#a6f05a", "#4fd1a0", "#c8e65a", "#5ad6e0", "#e0d15a"];
NODES.Herboristerie.forEach((n, i) => { n.color ||= HERB_COLORS[i % HERB_COLORS.length]; });

const colorAt = (req, skill) => (skill < req ? "trop haut" : skill < req + 25 ? "orange" : skill < req + 50 ? "jaune" : skill < req + 100 ? "vert" : "gris");
const findNode = (prof, q) => {
  const plat = (x) => String(x || "").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const s = plat(q), l = NODES[prof] || [], mots = ` ${s.replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (!s) return undefined;
  // le nom exact d'abord ; dans une phrase, la clé la plus longue en mots entiers (« thorium » contient « or », « vrai-argent » contient « argent »)
  return l.find((n) => n.key === s || plat(n.name) === s) || l.filter((n) => mots.includes(` ${n.key.replace(/-/g, " ")} `)).sort((a, b) => b.key.length - a.key.length)[0] || l.find((n) => plat(n.name).includes(s));
};
export const profOf = (s) => {
  const t = String(s || "").toLowerCase();
  return /min|filon|gisement/.test(t) ? "Minage" : /herb|plante|fleur|cueill/.test(t) ? "Herboristerie" : /d[ée]pe/.test(t) ? "Dépeçage" : null;
};

// Positions d'un type de nœud : { areaId: [[x, y], ...] }
function spawnsOf(node) {
  const { G } = dbs();
  const out = {};
  for (const id of node.ids) {
    const d = jparse(G.prepare("SELECT data FROM object WHERE id = ?").get(id)?.data);
    for (const [z, pts] of Object.entries(d?.spawns || {})) (out[z] ||= []).push(...(pts || []).filter((p) => p[0] >= 0));
  }
  return out;
}
const areaName = (id) => dbs().G.prepare("SELECT name FROM area WHERE id = ?").get(Number(id))?.name || `zone ${id}`;
// Niveau d'une zone : la table du jeu ne le donne pas (0 partout). C'est celui de ses créatures hostiles : du 10e au 90e centile.
let AREA_LEVELS = null;
function areaLevels(id) {
  if (!AREA_LEVELS) {
    const by = new Map();
    for (const r of dbs().G.prepare("SELECT min_level, data FROM npc WHERE min_level > 0 AND (friendly IS NULL OR friendly = '')").all())
      for (const [z, pts] of Object.entries(jparse(r.data)?.spawns || {})) { if (!by.has(z)) by.set(z, []); const l = by.get(z); for (let i = 0; i < Math.min(pts?.length || 0, 30); i++) l.push(r.min_level); }
    AREA_LEVELS = new Map([...by].filter(([, l]) => l.length >= 50).map(([z, l]) => { l.sort((a, b) => a - b); const at = (q) => l[Math.floor(l.length * q)]; return [z, { min: at(0.1), mid: at(0.5), max: at(0.9) }]; }));
  }
  return AREA_LEVELS.get(String(id)) || null;
}
// Zones de départ et de premiers niveaux de l'autre camp : gardes et villages ennemis, proposées en dernier
const HOME = { Alliance: [12, 1, 141, 40, 38, 148, 44, 10], Horde: [14, 215, 85, 130, 17] };
const plain = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").toLowerCase();

// Conseil : quels nœuds récolter à ce niveau et où (zones les plus denses en nœuds utiles)
export function gatherPlan(charKey, prof, { noeud, zone } = {}) {
  const { P } = dbs();
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  prof = NODES[prof] ? prof : profOf(prof) || prof;
  const sk = (d.skills || []).filter((s) => s.name === prof).sort((a, b) => b.rank - a.rank)[0];
  if (prof === "Dépeçage") {
    const r = sk?.rank || 0;
    const maxLvl = r < 100 ? Math.floor(r / 10) + 10 : Math.floor(r / 5);
    return { prof, skill: r, max: sk?.max || null, note: `Avec ${r} en Dépeçage : bêtes dépeçables jusqu'au niveau ${maxLvl} (règle de Classic : niveau × 5 au-delà du niveau 20). Les points montent mieux sur les bêtes proches de ce niveau.` };
  }
  if (!NODES[prof]) return { error: `Métier de récolte inconnu : ${prof} (Minage, Herboristerie, Dépeçage).` };
  const learned = !!sk;
  const skill = Math.max(1, sk?.rank ?? 0); // pas appris : conseils pour débuter (niveau 1)
  const level = d.level || 1;
  const nodes = NODES[prof].map((n) => ({ ...n, color2: colorAt(n.req, skill) }));
  const chosen = noeud ? [findNode(prof, noeud)].filter(Boolean)
    : nodes.filter((n) => ["orange", "jaune"].includes(n.color2)).slice(-3).concat(nodes.filter((n) => n.color2 === "vert").slice(-1));
  // Zones : nombre de nœuds choisis, niveau de la zone (pour éviter une zone trop dangereuse)
  const byZone = new Map();
  for (const n of chosen) {
    for (const [z, pts] of Object.entries(spawnsOf(n))) {
      const e = byZone.get(z) || { area: Number(z), name: areaName(z), level: areaLevels(z), count: 0, nodes: {} };
      e.count += pts.length;
      e.nodes[n.name] = (e.nodes[n.name] || 0) + pts.length;
      byZone.set(z, e);
    }
  }
  let zones = [...byZone.values()].filter((z) => z.count >= 5);
  if (zone) zones = zones.filter((z) => plain(z.name).includes(plain(zone)));
  // trop dangereuse : la moitié des créatures dépasse le niveau du perso de plus de 5
  const enemy = HOME[d.faction === "Horde" ? "Alliance" : d.faction === "Alliance" ? "Horde" : ""] || [];
  zones.forEach((z) => { z.danger = !!z.level && z.level.mid > level + 5; z.enemy = enemy.includes(z.area); });
  zones.sort((a, b) => (a.danger + a.enemy - b.danger - b.enemy) || b.count - a.count);
  return {
    prof, skill: sk?.rank ?? 0, learned, max: sk?.max ?? null, level,
    nodes: nodes.map((n) => ({ name: n.name, req: n.req, couleur: n.color2 })).filter((n) => n.couleur !== "trop haut" || n.req <= skill + 25),
    chosen: chosen.map((n) => n.name),
    zones: zones.slice(0, 8).map((z) => ({ zone: z.name, area: z.area, niveau: z.level ? `${z.level.min}-${z.level.max}` : null, noeuds: z.count, detail: z.nodes, dangereuse: z.danger, zone_ennemie: z.enemy })),
    note: (learned ? "" : `${prof} pas encore appris : voir un maître de ${prof.toLowerCase()} (en ville). `) + "Niveaux requis et couleurs : règles de Classic (non publiés pour Forever) ; positions : base Questie Forever.",
  };
}

// Points à afficher sur la carte : les nœuds choisis, dans la zone demandée ou la meilleure zone
export function gatherPoints(charKey, req) {
  const plan = gatherPlan(charKey, req.metier, req);
  if (plan.error || !plan.zones?.length) return { plan, points: [] };
  const want = plan.zones[0];
  const points = [];
  for (const name of plan.chosen) {
    const n = NODES[plan.prof].find((x) => x.name === name);
    const pts = spawnsOf(n)[want.area] || [];
    for (const p of pts.slice(0, 250)) {
      const w = toWorld({ area: want.area, x: p[0], y: p[1] });
      if (w) points.push({ ...w, kind: "noeud", label: n.name, color: n.color });
    }
  }
  return { plan, zone: want, points };
}
