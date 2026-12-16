// Récompenses d'une quête et de la fin de sa chaîne : pour montrer dès la première quête ce qu'on gagne au bout.
// Index inverse construit une fois : objet.questRewards -> quête -> objets ; quêtes débloquées : prérequis inverses.
import fs from "node:fs";
import { dbs } from "./knowledge.js";
import { journal } from "./dungeon-journal.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
let IDX = null, idxG = null;
function index() {
  const { G } = dbs();
  if (IDX && idxG === G) return IDX;
  const rewards = new Map(), unlocks = new Map();
  for (const r of G.prepare("SELECT id, data FROM item WHERE data LIKE '%questRewards%'").all()) {
    for (const q of jparse(r.data)?.questRewards || []) (rewards.get(q) || rewards.set(q, []).get(q)).push(r.id);
  }
  for (const r of G.prepare("SELECT id, data FROM quest WHERE data LIKE '%preQuest%'").all()) {
    const d = jparse(r.data) || {};
    for (const p of [...(d.preQuestSingle || []), ...(d.preQuestGroup || [])]) (unlocks.get(p) || unlocks.set(p, []).get(p)).push(r.id);
  }
  // liens que QuestieDB ne connaît pas (contenu neuf de Forever) : chaînes de Dungeon Journal et de notre fichier d'accès
  const link = (a, b) => { if (!a || !b || a === b) return; const l = unlocks.get(a) || unlocks.set(a, []).get(a); if (!l.includes(b)) l.push(b); };
  try { for (const [q, pre] of Object.entries(journal()?.chains || {})) { const ids = [...pre, Number(q)]; for (let i = 1; i < ids.length; i++) link(ids[i - 1], ids[i]); } } catch {}
  try {
    const A = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
    for (const a of A.acces) { const qs = a.etapes.map((e) => [].concat(e.q ?? [])[0]).filter(Boolean); for (let i = 1; i < qs.length; i++) link(qs[i - 1], qs[i]); }
  } catch {}
  IDX = { rewards, unlocks }; idxG = G;
  return IDX;
}

function itemsOf(qid) {
  const { G } = dbs();
  const row = G.prepare("SELECT id, name, quality, ilvl, req_level, inv_type FROM item WHERE id = ?");
  return (index().rewards.get(qid) || []).map((id) => row.get(id)).filter(Boolean)
    .map((i) => ({ id: i.id, name: i.name, quality: i.quality, ilvl: i.ilvl, req: i.req_level, gear: (i.inv_type || 0) > 0 }));
}

export function questRewards(qid) {
  qid = Number(qid);
  const { G } = dbs();
  const q = G.prepare("SELECT id, name, data FROM quest WHERE id = ?").get(qid);
  if (!q) return null;
  // suite de la chaîne : nextQuestInChain, sinon la seule quête que celle-ci débloque
  const chain = [];
  let cur = qid;
  const seen = new Set([qid]);
  for (let i = 0; i < 25; i++) {
    const d = jparse(G.prepare("SELECT data FROM quest WHERE id = ?").get(cur)?.data) || {};
    let nx = d.nextQuestInChain || null;
    if (!nx) { const u = index().unlocks.get(cur) || []; if (u.length === 1) nx = u[0]; }
    if (!nx || seen.has(nx)) break;
    seen.add(nx);
    const r = G.prepare("SELECT id, name FROM quest WHERE id = ?").get(nx);
    if (!r) break;
    chain.push({ id: r.id, name: r.name });
    cur = nx;
  }
  const last = chain[chain.length - 1] || null;
  // la meilleure récompense en chemin (souvent la dernière ; sinon la plus haute qualité)
  const along = chain.map((c) => ({ ...c, items: itemsOf(c.id) })).filter((c) => c.items.length);
  return { id: qid, name: q.name, rewards: itemsOf(qid), chain, final: last ? { ...last, items: itemsOf(last.id) } : null,
    best: along.sort((a, b) => Math.max(...b.items.map((x) => x.quality ?? 0)) - Math.max(...a.items.map((x) => x.quality ?? 0)))[0] || null,
    unlocks: (index().unlocks.get(qid) || []).slice(0, 8).map((id) => ({ id, name: G.prepare("SELECT name FROM quest WHERE id = ?").get(id)?.name })) };
}
