// « Rentabiliser ce déplacement » : sur un trajet calculé (travel.js mapPlan), au plus 3 détours utiles, toujours avec le gain :
// quête à rendre dans une zone traversée, quête qui rapporte à prendre à l'arrivée, boîte aux lettres si un courrier expire.
import { dbs, resolveChar } from "./knowledge.js";
import { zoneByName } from "./travel.js";
import { resumeFor, pickableQuests } from "./resume.js";

const zoneOfPlace = (place) => { const m = /^(.*?)\s+[\d.]+,\s*[\d.]+$/.exec(String(place || "")); return m ? m[1].trim() : null; };

export function detoursFor(charKey, plan) {
  const key = resolveChar(charKey);
  if (!key || !plan?.target) return [];
  const { G } = dbs();
  // zones traversées : départ, chaque étape, arrivée
  const uimaps = new Set([plan.me?.uimap, plan.target?.uimap].filter(Boolean));
  for (const s of plan.route?.steps || []) for (const p of [s.from?.place, s.to?.place]) { const z = zoneOfPlace(p); const u = z && zoneByName(z); if (u) uimaps.add(u); }
  const out = [];
  const r = resumeFor(key);
  for (const q of r.ready || []) {
    if (q.to?.uimap && uimaps.has(q.to.uimap)) out.push({ kind: "rendre", text: `Rendre « ${q.title} » à ${q.to.name}`, why: "quête terminée, sur ton chemin", place: q.to, questId: q.id });
  }
  // à l'arrivée : une quête qui rapporte quelque chose
  const areas = plan.target?.uimap ? G.prepare("SELECT area_id FROM uimap_area WHERE uimap_id = ?").all(plan.target.uimap).map((x) => x.area_id) : [];
  for (const h of pickableQuests(key, areas, 2)) {
    const gain = h.rewards.length ? h.rewards.map((x) => x.name).join(", ") : h.chainBest ? `au bout de ${h.chainLen} quête(s) : ${h.chainBest.items.map((x) => x.name).join(", ")}` : null;
    if (!gain) continue;
    out.push({ kind: "prendre", text: `Prendre « ${h.name} »${h.from?.name ? ` (${h.from.name})` : ""}`, why: gain, place: h.from, questId: h.id });
  }
  // courrier qui expire : passer à une boîte aux lettres
  const soon = (r.todo || []).find((t) => /courrier/.test(t.text));
  if (soon) out.push({ kind: "courrier", text: "Passer à une boîte aux lettres", why: soon.text, place: null });
  return out.slice(0, 3);
}
