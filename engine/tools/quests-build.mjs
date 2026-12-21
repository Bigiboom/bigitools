// Base de quêtes BigiTools : chaque quête des guides, avec ce que dit la base du jeu (QuestieDB Forever + client), ce que disent les
// guides (RestedXP, Polestar : donneur, finisseur, XP, lieux, nombre à tuer), et le contrôle d'ALIGNEMENT entre les deux :
// quête inconnue, PNJ introuvable, point du guide loin du PNJ, objectif sans texte français, explication pas assez précise.
// Sorties : engine/data/quests/quests.json (base), docs/ALIGNEMENT-GUIDES.md (rapport), engine/data/quests/alignement.json (détail).
// Usage : node engine/tools/quests-build.mjs
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const GD = path.join(ROOT, "engine/data/guides");
const OUT = path.join(ROOT, "engine/data/quests");
const G = new DatabaseSync(path.join(ROOT, "data/game.db"), { readOnly: true });
const jp = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
// tables Lua de QuestieDB : tableau (0..n-1) ou objet à trous (« 1 »..« n ») ; at(v, i) = i-ème case (0 = première)
const at = (v, i) => (Array.isArray(v) ? v[i] : v && typeof v === "object" ? v[String(i + 1)] : undefined);
const list = (v) => (Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : []);

// ------------------------------------------------------------------ positions
const rectByUimap = new Map(G.prepare("SELECT * FROM uimap_area").all().map((r) => [r.uimap_id, r]));
const uimapByArea = new Map();
// la plus petite carte de la zone gagne, mais sur un vrai continent (0, 1, Zephras) avant les cartes d'instance ou de phase
for (const r of G.prepare("SELECT * FROM uimap_area ORDER BY (map_id IN (0, 1, 2991)) ASC, (max_x-min_x)*(max_y-min_y) DESC").all()) uimapByArea.set(r.area_id, r);
const fromPct = (r, x, y) => (r ? { cont: r.map_id, X: r.max_x - (y / 100) * (r.max_x - r.min_x), Y: r.max_y - (x / 100) * (r.max_y - r.min_y) } : null);
const dist = (a, b) => (a && b && a.cont === b.cont ? Math.hypot(a.X - b.X, a.Y - b.Y) : Infinity);
const npcQ = G.prepare("SELECT id, name, name_en, data FROM npc WHERE id = ?");
const objQ = G.prepare("SELECT id, name, name_en, data FROM object WHERE id = ?");
const NPC = new Map();
function npc(id) {
  if (NPC.has(id)) return NPC.get(id);
  const r = npcQ.get(id);
  let v = null;
  if (r) {
    const d = jp(r.data) || {};
    const spawns = [];
    // apparitions : { zone: [[x, y]…] } ou, dans la base « baked », un tableau sans zone (la zone est alors zoneID)
    const sp = Array.isArray(d.spawns) ? { [d.zoneID]: d.spawns.flat() } : d.spawns || {};
    for (const [area, pts] of Object.entries(sp)) for (const p of pts || []) { if (!Array.isArray(p)) continue; const [x, y] = p; const w = fromPct(uimapByArea.get(Number(area)), x, y); if (w) spawns.push(w); }
    v = { id, fr: r.name, en: r.name_en, spawns };
  }
  NPC.set(id, v); return v;
}
const npcByEn = new Map();
for (const r of G.prepare("SELECT id, name_en FROM npc WHERE name_en IS NOT NULL").all()) if (!npcByEn.has(r.name_en)) npcByEn.set(r.name_en, r.id);

// ------------------------------------------------------------------ guides
const quests = new Map();
const Qx = (id) => { if (!quests.has(id)) quests.set(id, { id, guides: [], at: { accept: [], turnin: [] }, ps: {} }); return quests.get(id); };
const issues = [];
const flag = (type, g, i, quest, detail) => issues.push({ type, guide: g, step: i, quest, detail });
for (const src of ["rxp", "polestar"]) {
  for (const f of fs.readdirSync(path.join(GD, src)).filter((f) => f.endsWith(".json") && f !== "index.json")) {
    const g = JSON.parse(fs.readFileSync(path.join(GD, src, f), "utf8"));
    g.steps.forEach((st, i) => {
      const go = [...(st.gotos || [])].reverse().find((x) => !x.pass && x.X != null) || st.gotos?.find((x) => x.X != null);
      const stepAt = go ? { cont: go.cont, X: go.X, Y: go.Y } : null;
      const targets = st.actions.filter((a) => a.t === "target").flatMap((a) => a.names || [a.name]).filter(Boolean);
      for (const a of st.actions) {
        if (!["accept", "turnin", "complete", "collect"].includes(a.t)) continue;
        const qid = a.t === "collect" ? a.quest : a.id;
        if (!qid) continue;
        const q = Qx(qid);
        if (q.guides.length < 40) q.guides.push(`${g.id}#${i}:${a.t}`);
        const at = a.at ? { cont: a.at.cont, X: a.at.X, Y: a.at.Y } : stepAt;
        if ((a.t === "accept" || a.t === "turnin") && at) q.at[a.t].push({ ...at, g: g.id, i, targets, npc: a.npc || null });
        if (src === "polestar") {
          if (a.t === "accept") Object.assign(q.ps, { xp: a.xp ?? q.ps.xp, giver: a.npc ?? q.ps.giver, giverObj: a.object ?? q.ps.giverObj, qlvl: a.qlvl ?? q.ps.qlvl, minLevel: a.minLevel ?? q.ps.minLevel });
          if (a.t === "turnin") Object.assign(q.ps, { ender: a.npc ?? q.ps.ender, enderObj: a.object ?? q.ps.enderObj });
          if (a.t === "complete" && a.count) (q.ps.counts ||= {})[a.obj || 1] = a.count;
          if (a.spotsPacked && a.t === "complete") (q.ps.spots ||= {})[a.obj || 1] = a.spotsPacked;
        }
      }
    });
  }
}

// ------------------------------------------------------------------ base du jeu + contrôle d'alignement
const qQ = G.prepare("SELECT id, name, name_en, level, req_level, zone_id, objectives_fr, data FROM quest WHERE id = ?");
const base = {};
let n = 0;
// XP pleine relevée en jeu (EG Link, CC BY 4.0 : outil eglink-build.mjs)
const XP = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, "xp.json"), "utf8")).xp; } catch { return {}; } })();
const NOMS = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, "noms-fr.json"), "utf8")); } catch { return {}; } })();
for (const q of quests.values()) {
  const r = qQ.get(q.id);
  const [g0, i0] = (q.guides[0] || "").split(/[#:]/);
  if (!r) {
    flag("quete_inconnue", g0, Number(i0), q.id, "absente de la base du jeu (QuestieDB Forever + client)");
    // gardée quand même : ce que les guides en disent (nom français Wowhead, XP relevée, donneur et finisseur Polestar)
    const nf = NOMS[q.id];
    base[q.id] = { nom: nf?.nom || null, nom_en: null, niveau: q.ps.qlvl ?? null, requis: q.ps.minLevel ?? null, xp: XP[q.id] ?? q.ps.xp ?? null, hors_base: true,
      donneurs: q.ps.giver ? [{ id: q.ps.giver }] : [], finisseurs: q.ps.ender ? [{ id: q.ps.ender }] : [], comptes: q.ps.counts || null, guides: q.guides };
    continue;
  }
  const d = jp(r.data) || {};
  const objs = jp(r.objectives_fr) || [];
  const givers = list(at(d.startedBy, 0)).map(npc).filter(Boolean);
  const giverObjs = list(at(d.startedBy, 1)).map((id) => objQ.get(id)).filter(Boolean);
  const enders = list(at(d.finishedBy, 0)).map(npc).filter(Boolean);
  const enderObjs = list(at(d.finishedBy, 1)).map((id) => objQ.get(id)).filter(Boolean);
  const item = list(at(d.startedBy, 2))[0] || null;
  // nom identique en anglais : souvent un nom propre (« Milly Osworth ») ; confirmé par la fiche française Wowhead -> pas un défaut
  const nfr = NOMS[q.id]?.nom;
  if ((!r.name || r.name === r.name_en) && !nfr) flag("nom_non_traduit", g0, Number(i0), q.id, `nom de quête seulement en anglais : « ${r.name_en} »`);
  if (!objs.length && !NOMS[q.id]?.texte && list(d.objectives).some((o) => list(o).length)) flag("objectif_sans_texte_fr", g0, Number(i0), q.id, "objectifs sans texte français");
  // le guide fait prendre / rendre la quête là où est le PNJ ?
  for (const [kind, list, who, objsW] of [["accept", q.at.accept, givers, giverObjs], ["turnin", q.at.turnin, enders, enderObjs]]) {
    for (const p of list) {
      if (!who.length && !objsW.length) { if (!(kind === "accept" && item)) flag(kind === "accept" ? "donneur_inconnu" : "finisseur_inconnu", p.g, p.i, q.id, "la base ne dit pas qui donne / reprend la quête"); continue; }
      const spawns = who.flatMap((w) => w.spawns);
      if (!spawns.length) continue;
      const dm = Math.min(...spawns.map((s) => dist(s, p)));
      if (dm === Infinity) flag("mauvais_continent", p.g, p.i, q.id, `le point du guide n'est sur le continent d'aucun lieu de ${who.map((w) => w.fr).join(" / ")}`);
      else if (dm > 80) flag(kind === "accept" ? "point_loin_du_donneur" : "point_loin_du_finisseur", p.g, p.i, q.id, `${Math.round(dm)} m entre le point du guide et ${who.map((w) => w.fr).join(" / ")}`);
      // la cible nommée par le guide est-elle le bon PNJ ?
      if (p.targets.length && !p.targets.some((t) => who.some((w) => w.en === t))) {
        const other = p.targets.map((t) => npcByEn.get(t)).filter(Boolean);
        if (other.length) flag("cible_differente", p.g, p.i, q.id, `le guide vise « ${p.targets.join(", ")} », la base dit ${who.map((w) => `« ${w.en} »`).join(" / ")}`);
      }
    }
  }
  base[q.id] = {
    nom: r.name && r.name !== r.name_en ? r.name : nfr || r.name, nom_en: r.name_en, niveau: r.level, requis: r.req_level, xp: XP[q.id] ?? q.ps.xp ?? null, zone: r.zone_id,
    donneurs: givers.map((w) => ({ id: w.id, nom: w.fr, lieux: w.spawns.length })), objets_donneurs: giverObjs.map((o) => ({ id: o.id, nom: o.name })), objet_depart: item,
    finisseurs: enders.map((w) => ({ id: w.id, nom: w.fr, lieux: w.spawns.length })), objets_finisseurs: enderObjs.map((o) => ({ id: o.id, nom: o.name })),
    objectifs: objs, comptes: q.ps.counts || null, races: d.requiredRaces || null, classes: d.requiredClasses || null,
    avant: { une_de: list(d.preQuestSingle), toutes: list(d.preQuestGroup) }, suite: d.nextQuestInChain || null, pistes: list(d.breadcrumbs),
    guides: q.guides,
    // lieux où les guides font prendre / rendre la quête (dédoublonnés à 30 m près) : { continent, X, Y } du monde
    lieux_guides: Object.fromEntries(["accept", "turnin"].map((k) => {
      const out = [];
      for (const p of q.at[k]) if (!out.some((o) => o.c === p.cont && Math.hypot(o.X - p.X, o.Y - p.Y) < 30)) out.push({ c: p.cont, X: Math.round(p.X), Y: Math.round(p.Y) });
      return [k === "accept" ? "prise" : "rendu", out.slice(0, 6)];
    })),
  };
  n++;
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "quests.json"), JSON.stringify(base));
fs.writeFileSync(path.join(OUT, "alignement.json"), JSON.stringify(issues, null, 1));
fs.writeFileSync(path.join(OUT, "README.md"), `# Base de quêtes BigiTools

Construite par \`engine/tools/quests-build.mjs\` à partir de la base du jeu (QuestieDB Forever, client), des guides RestedXP (CC BY-NC-SA 4.0)
et Polestar (GPL-3 ; faits : donneurs, nombres), et l'XP relevée en jeu par EG Link (Efficient Games, https://efficient.games, CC BY 4.0, \`xp.json\`).
Une entrée par quête citée dans un guide.
`);

// ------------------------------------------------------------------ rapport
const byType = {};
for (const x of issues) (byType[x.type] ||= []).push(x);
const LBL = { quete_inconnue: "Quête absente de la base du jeu", nom_non_traduit: "Nom de quête seulement en anglais", objectif_sans_texte_fr: "Objectif sans texte français",
  donneur_inconnu: "Donneur inconnu de la base", finisseur_inconnu: "Finisseur inconnu de la base", point_loin_du_donneur: "Point du guide à plus de 80 m du donneur",
  point_loin_du_finisseur: "Point du guide à plus de 80 m du finisseur", cible_differente: "Le guide vise un autre PNJ que la base",
  mauvais_continent: "Point du guide sur un autre continent que le PNJ" };
let md = `# Alignement guides ↔ base de quêtes (${new Date().toISOString().slice(0, 10)})\n\n${quests.size} quêtes citées dans les guides, ${n} trouvées dans la base du jeu.\n\n| Type | Nombre |\n|---|---|\n`;
for (const [t, arr] of Object.entries(byType).sort((a, b) => b[1].length - a[1].length)) md += `| ${LBL[t] || t} | ${arr.length} |\n`;
for (const [t, arr] of Object.entries(byType)) {
  md += `\n## ${LBL[t] || t} (${arr.length})\n\n`;
  for (const x of arr.slice(0, 25)) md += `- ${x.guide} étape ${x.step}, quête ${x.quest} : ${x.detail}\n`;
  if (arr.length > 25) md += `- … ${arr.length - 25} de plus dans engine/data/quests/alignement.json\n`;
}
fs.writeFileSync(path.join(ROOT, "docs/ALIGNEMENT-GUIDES.md"), md);
console.log(`${quests.size} quêtes, ${n} dans la base ; problèmes :`, Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, v.length])));
