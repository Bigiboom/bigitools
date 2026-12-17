// Correcteur de guides : chaque guide (RestedXP ou Polestar) est relu contre la base du jeu (Questie Forever) au chargement,
// sur une copie ; les fichiers d'origine ne changent pas. Les numéros d'étape restent les mêmes (la progression enregistrée
// « guide:étape » reste valable) : seules des actions sont corrigées ou déplacées d'une étape à une autre.
//
// 1. Donneur / receveur : celui du guide s'il est confirmé par la base, sinon celui de la base (RestedXP met le PNJ ciblé de l'étape
//    pour toutes ses quêtes : « Kebok » pour une quête de Krazek). Si ce PNJ n'est pas là où l'étape t'emmène, son lieu est ajouté.
// 2. Quête prise avant sa quête préalable (rendue plus loin dans le même guide) : la prise est déplacée juste après ce rendu,
//    si aucune étape de la quête ne vient entre les deux.
// 3. Étape vidée par ces déplacements (plus rien à y faire) : marquée « vidée », le guide ne t'y envoie plus.
// Le reste (niveau requis pas atteint, quête préalable faite dans un autre guide, objectif « en chemin » pas fini au moment du rendu)
// se juge pendant le jeu, d'après ton perso : voir guides.js (notYet, « Finis d'abord »).
import { dbs } from "./knowledge.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const QC = new Map();
function quest(id) {
  if (!QC.has(id)) { const r = dbs().G.prepare("SELECT data FROM quest WHERE id = ?").get(id); QC.set(id, r ? jparse(r.data) || {} : null); }
  return QC.get(id);
}
// startedBy / finishedBy : [pnj, objets, objets de sac] (liste) ou { "1": …, "2": …, "3": … } (table Lua)
const part = (v, k) => { const x = Array.isArray(v) ? v[k] : v?.[String(k + 1)]; return (Array.isArray(x) ? x : x && typeof x === "object" ? Object.values(x) : []).flat().map(Number).filter(Boolean); };
const NPCID = new Map();
function npcIdByName(name) {
  if (!name) return null;
  if (!NPCID.has(name)) NPCID.set(name, dbs().G.prepare("SELECT id FROM npc WHERE name_en = ? OR name = ? LIMIT 1").get(name, name)?.id ?? null);
  return NPCID.get(name);
}
const RECT = new Map();
function rectOfArea(area) {
  if (!RECT.has(area)) RECT.set(area, dbs().G.prepare("SELECT * FROM uimap_area WHERE area_id = ?").get(Number(area)) || null);
  return RECT.get(area);
}
// points d'apparition d'un PNJ, en coordonnées du monde (comme les lieux des guides : cont, X, Y)
function spawns(npc) {
  const d = jparse(dbs().G.prepare("SELECT data FROM npc WHERE id = ?").get(npc)?.data);
  const out = [];
  for (const [area, pts] of Object.entries(d?.spawns || {})) {
    const r = rectOfArea(area);
    if (!r) continue;
    for (const p of pts || []) if (p?.[0] >= 0) out.push({ map: r.uimap_id, cont: r.map_id, X: r.max_x - (p[1] / 100) * (r.max_x - r.min_x), Y: r.max_y - (p[0] / 100) * (r.max_y - r.min_y), pct: [p[0], p[1]] });
  }
  return out;
}
const dist = (a, b) => (a && b && a.cont === b.cont ? Math.hypot(a.X - b.X, a.Y - b.Y) : Infinity);
// lieu de l'étape : son premier point de passage (pas un simple « passer par »), sinon le lieu d'une de ses actions
const stepLoc = (st) => st.gotos?.find((g) => !g.pass && g.X != null) || st.actions.find((a) => a.at)?.at || null;

export function fixGuide(src) {
  const g = structuredClone(src);
  const fixes = [];
  const steps = g.steps || [];
  // 2. prise avant la quête préalable rendue plus loin
  const turnAt = new Map(); // quête -> premières étapes où elle est rendue
  steps.forEach((st, i) => st.actions.forEach((a) => { if (a.t === "turnin" && a.id && !turnAt.has(a.id)) turnAt.set(a.id, i); }));
  const usedAt = (id, from, to) => steps.slice(from, to + 1).some((st) => st.actions.some((a) => a.id === id && (a.t === "complete" || a.t === "turnin")));
  const turnedBefore = (p, i) => (turnAt.get(p) ?? Infinity) < i;
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i];
    for (let k = st.actions.length - 1; k >= 0; k--) {
      const a = st.actions[k];
      if (a.t !== "accept" || !a.id || a.moved) continue;
      const q = quest(a.id);
      if (!q) continue;
      const pre = [...((q.preQuestSingle || []).length === 1 ? q.preQuestSingle : []), ...(q.preQuestGroup || [])].map(Number).filter((x) => x && x !== a.id);
      const late = pre.filter((p) => !turnedBefore(p, i) && (turnAt.get(p) ?? -1) >= i).map((p) => turnAt.get(p));
      if (!late.length) continue;
      const j = Math.max(...late);
      if (j === i) { // rendu dans la même étape, mais après la prise : on remet la prise après le rendu
        const tk = st.actions.findIndex((x, n) => n > k && x.t === "turnin" && pre.includes(x.id));
        if (tk > k) { st.actions.splice(k, 1); st.actions.splice(tk, 0, { ...a, moved: { from: i, why: "pre" } }); fixes.push({ kind: "ordre", step: i, quest: a.id, to: i }); }
        continue;
      }
      if (usedAt(a.id, i, j)) { fixes.push({ kind: "ordre-impossible", step: i, quest: a.id, to: j }); continue; }
      st.actions.splice(k, 1);
      const dst = steps[j].actions, tk = dst.findIndex((x) => x.t === "turnin" && pre.includes(x.id));
      dst.splice(tk >= 0 ? tk + 1 : dst.length, 0, { ...a, cond: a.cond ?? null, moved: { from: i, why: "pre" } });
      fixes.push({ kind: "ordre", step: i, quest: a.id, to: j });
    }
  }
  // 1. donneur / receveur d'après la base
  steps.forEach((st, i) => {
    const targets = st.actions.filter((a) => a.t === "target").flatMap((a) => a.names || [a.name]).map(npcIdByName).filter(Boolean);
    const loc = stepLoc(st);
    for (const a of st.actions) {
      if ((a.t !== "accept" && a.t !== "turnin") || !a.id) continue;
      const q = quest(a.id);
      if (!q) continue;
      const field = a.t === "accept" ? q.startedBy : q.finishedBy;
      const npcs = part(field, 0), others = part(field, 1).length + part(field, 2).length;
      if (!npcs.length) { if (others && a.npc) { fixes.push({ kind: "pnj", step: i, quest: a.id, from: a.npc, to: "objet" }); delete a.npc; delete a.npcName; } continue; }
      if (a.npc && npcs.includes(Number(a.npc))) continue; // le guide a raison
      // une des cibles de l'étape donne bien cette quête (étape à plusieurs PNJ) : on la lie à celle-là
      const tgt = targets.find((t) => npcs.includes(t));
      const pick = tgt || (() => { // sinon le PNJ de la base le plus proche du lieu de l'étape
        let best = npcs[0], bd = Infinity;
        for (const n of npcs.slice(0, 6)) for (const s of spawns(n)) { const d = dist(s, loc); if (d < bd) { bd = d; best = n; } }
        return best;
      })();
      const was = a.npc || targets[0] || null;
      a.npc = pick; delete a.npcName;
      if (was && Number(was) !== pick) fixes.push({ kind: "pnj", step: i, quest: a.id, from: was, to: pick });
      // ce PNJ n'est pas là où l'étape t'emmène : son lieu (le point d'apparition le plus proche de l'étape)
      if (!a.at) {
        const sp = spawns(pick);
        let best = null, bd = Infinity;
        for (const s of sp) { const d = loc ? dist(s, loc) : 0; if (d < bd) { bd = d; best = s; } }
        if (best && (!loc || bd > 40)) a.at = { map: best.map, cont: best.cont, X: best.X, Y: best.Y, pct: best.pct, r: null };
      }
    }
  });
  // quêtes préalables que le guide fait rendre AVANT la prise (guide et base d'accord) : seules celles-là servent en jeu à dire
  // « pas encore disponible » (la base se trompe parfois : une quête rendue avant sa « quête préalable » dans un guide joué)
  const turnFirst = new Map();
  steps.forEach((st, i) => st.actions.forEach((a) => { if (a.t === "turnin" && a.id && !turnFirst.has(a.id)) turnFirst.set(a.id, i); }));
  steps.forEach((st, i) => {
    for (const a of st.actions) {
      if (a.t !== "accept" || !a.id) continue;
      const q = quest(a.id);
      const pre = [...((q?.preQuestSingle || []).length === 1 ? q.preQuestSingle : []), ...(q?.preQuestGroup || [])].map(Number).filter((x) => x && x !== a.id);
      const agreed = pre.filter((p) => (turnFirst.get(p) ?? Infinity) <= i);
      if (agreed.length) a.preInGuide = agreed;
    }
  });
  // 3. étapes vidées par les déplacements
  steps.forEach((st, i) => {
    const moved = fixes.some((f) => f.kind === "ordre" && f.step === i && f.to !== i);
    if (moved && !st.actions.some((a) => !["target", "goto", "note"].includes(a.t))) { st.emptied = true; fixes.push({ kind: "vidée", step: i }); }
  });
  g.fixes = fixes;
  return g;
}
