// Objectif actif d'un perso, partagé entre les onglets et le Conseiller : une seule prochaine étape à la fois.
// Types : « acces » (id du fichier d'accès), « objet » (id d'objet : BiS ou autre), « metier » (métier + niveau visé),
// « or » (somme visée), « niveau » (niveau visé).
import fs from "node:fs";
import { dbs, resolveChar } from "./knowledge.js";
import { evalAccess, charData } from "./acces.js";
import { howToGet } from "./obtain.js";
import { skillPlan } from "./professions.js";
import { stockToSell, crafts } from "./market.js";
import { resumeFor } from "./resume.js";

const DATA = JSON.parse(fs.readFileSync(new URL("../data/acces.json", import.meta.url), "utf8"));
const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const po = (c) => `${String(Math.round((c || 0) / 100) / 100).replace(".", ",")} po`;

function ensure() { dbs().P.exec("CREATE TABLE IF NOT EXISTS goal (char_key TEXT PRIMARY KEY, kind TEXT, target TEXT, label TEXT, t INTEGER)"); }

export function getGoal(charKey) {
  ensure();
  const key = resolveChar(charKey);
  const g = key && dbs().P.prepare("SELECT * FROM goal WHERE char_key = ?").get(key);
  return g ? { key, kind: g.kind, target: g.target, label: g.label, since: new Date(g.t * 1000).toISOString() } : null;
}
export function setGoal(charKey, { kind, target, label }) {
  ensure();
  const key = resolveChar(charKey);
  if (!key || !kind || target == null) return { error: "Objectif incomplet." };
  if (kind === "metier" && !/^[^:]+:\d+$/.test(String(target))) return { error: "Métier non enregistré. L'ouvrir une fois en jeu." };
  dbs().P.prepare("INSERT OR REPLACE INTO goal VALUES (?, ?, ?, ?, ?)").run(key, kind, String(target), label || null, Math.floor(Date.now() / 1000));
  return goalStatus(key);
}
export function clearGoal(charKey) { ensure(); dbs().P.prepare("DELETE FROM goal WHERE char_key = ?").run(resolveChar(charKey)); return { ok: true }; }

// état de l'objectif et prochaine étape unique : { done, progress: "x/y", next: { text, place } }
export function goalStatus(charKey) {
  const g = getGoal(charKey);
  if (!g) return null;
  const key = g.key;
  const d = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
  let st = { done: false, progress: null, next: null };
  try {
    if (g.kind === "acces") {
      const a = DATA.acces.find((x) => x.id === g.target);
      const r = a && evalAccess(a, charData(key), true);
      if (r) st = { done: r.statut === "acquis", progress: `${r.fait}/${r.total}`, next: r.prochaine ? { text: r.prochaine.texte, place: r.prochaine.place } : null, label: g.label || r.nom };
    } else if (g.kind === "objet") {
      const h = howToGet(Number(g.target), key);
      h.sources ||= [];
      const mine = (h.held || []).filter((x) => x.char === key);
      if (mine.length) st = { done: true, progress: null, next: { text: `possédé (${mine.map((x) => x.where).join(", ")})${mine.some((x) => x.where !== "équipé") ? " : à équiper" : ""}` }, label: g.label || h.name };
      else {
        const pick = h.sources.find((s) => s.type === "quête" && s.next?.status && s.next.status !== "niveau trop bas") || h.sources.find((s) => s.type === "hv" && s.min && s.min <= (d.money || 0))
          || h.sources.find((s) => s.type === "fabrication" && s.known) || h.sources.find((s) => s.type === "donjon") || h.sources.find((s) => s.type === "marchand") || h.sources[0];
        const n = pick?.type === "quête" && pick.next ? { text: `${pick.next.status === "à rendre" ? "Rendre" : pick.next.status === "en cours" ? "Finir" : "Prendre"} « ${pick.next.name} »`, place: pick.next.place }
          : pick?.type === "donjon" ? { text: pick.summary + (pick.access?.some((a) => a.obligatoire && a.statut !== "acquis") ? " (accès à finir d'abord)" : ""), place: pick.mobs?.[0]?.place || null }
          : pick?.type === "marchand" ? { text: pick.summary, place: pick.vendors?.[0]?.place || null }
          : pick ? { text: pick.summary } : null;
        st = { done: false, progress: pick?.type === "quête" ? `${pick.done}/${pick.total}` : null, next: n, label: g.label || h.name };
      }
    } else if (g.kind === "metier") {
      const [prof, to] = String(g.target).split(":");
      const p = skillPlan(key, prof, Number(to) || undefined);
      if (p.error) st = { done: false, next: { text: p.error } };
      else if (!p.steps.length) st = { done: p.from >= (Number(to) || p.max), progress: `${p.from}/${to || p.max}`, next: { text: p.note || "objectif atteint" } };
      else { const s0 = p.steps[0]; st = { done: false, progress: `${p.from}/${p.to}`, next: { text: s0.recipe ? `${s0.crafts} × ${s0.recipe.name} (${s0.from} → ${s0.to})${s0.recipe.known === false ? " : recette à apprendre" : ""}` : s0.note }, label: g.label || `${prof} ${to}` }; }
    } else if (g.kind === "or") {
      const target = Number(g.target) || 0, have = d.money || 0;
      if (have >= target) st = { done: true, progress: `${po(have)} / ${po(target)}`, next: { text: "objectif atteint" } };
      else {
        const s = stockToSell(), c = crafts({ key, mode: "known", limit: 3 });
        const best = s.rows[0], cr = c.rows?.[0];
        st = { done: false, progress: `${po(have)} / ${po(target)}`, label: g.label || `${po(target)}`,
          next: { text: best ? `vendre ${best.count} × ${best.name} à l'HV (≈ ${po(best.total)}) ; stock total ≈ ${po(s.total)}${cr && cr.margin > 0 ? ` ; recette rentable : ${cr.name} (+${po(cr.margin)})` : ""}` : "rien à vendre : voir les bonnes affaires de l'HV" } };
      }
    } else if (g.kind === "niveau") {
      const target = Number(g.target) || 60;
      if ((d.level || 1) >= target) st = { done: true, progress: `${d.level}/${target}`, next: { text: "objectif atteint" } };
      else {
        const r = resumeFor(key);
        const n = r.ready[0] ? { text: `rendre « ${r.ready[0].title} »`, place: r.ready[0].to } : r.almost[0] ? { text: `finir « ${r.almost[0].title} » (${r.almost[0].pct} %)` }
          : r.here[0] ? { text: `prendre « ${r.here[0].name} »`, place: r.here[0].from } : { text: "demander un plan au Conseiller" };
        st = { done: false, progress: `${d.level} (${d.xp?.max ? Math.round((d.xp.cur / d.xp.max) * 100) : "?"} %) / ${target}`, next: n, label: g.label || `niveau ${target}` };
      }
    }
  } catch (e) { st = { done: false, next: { text: `calcul impossible : ${e.message}` } }; }
  return { ...g, ...st, label: st.label || g.label };
}
