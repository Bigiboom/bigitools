// « Reprendre ma partie » : à l'ouverture de l'app ou au changement de perso, où il en était et ce qui l'attend.
//  - où : zone, dernière session (durée, monstres tués, butin, morts) ;
//  - quêtes à rendre (avec le PNJ et le lieu) et presque finies ;
//  - ce qui demande une action : alertes du tableau de bord (recharges, courrier, place, usure), repos, vente des sacs ;
//  - « pendant que le joueur est là » : 3 quêtes à prendre dans sa zone, prérequis remplis, à son niveau, avec leur récompense
//    (ou celle de la fin de leur chaîne) : la récompense est toujours montrée.
import { dbs, resolveChar } from "./knowledge.js";
import { charState, questInfo, raceOK, classOK, placeOf, by, fermee } from "./dungeons.js";
import { accountDashboard } from "./account.js";
import { inventoryView } from "./inventory.js";
import { questRewards } from "./questrewards.js";
import { sessions } from "./logs.js";
import { patchRadar } from "./patchradar.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };

function objectivesProgress(q) {
  const ob = q.objectives || [];
  if (!ob.length) return q.complete ? 1 : 0;
  let sum = 0;
  for (const o of ob) {
    const m = /(\d+)\s*\/\s*(\d+)\s*$/.exec(o.text || "");
    sum += o.done ? 1 : m ? Math.min(1, Number(m[1]) / Math.max(1, Number(m[2]))) : 0;
  }
  return sum / ob.length;
}

export function resumeFor(charKey) {
  const key = resolveChar(charKey);
  const { P, G } = dbs();
  const row = key && P.prepare("SELECT data, updated FROM character WHERE key = ?").get(key);
  if (!row) return { error: "Perso introuvable." };
  const d = jparse(row.data) || {};
  const st = charState(key);
  const lvl = d.level || 1;

  // quêtes du journal : à rendre, presque finies
  const log = (d.quests || []).filter((q) => q.id);
  const placeFor = (qid, end) => { const qi = questInfo(qid); if (!qi) return null; const [n, o] = by(end ? qi.qd.finishedBy : qi.qd.startedBy); return placeOf("npc", n) || placeOf("object", o); };
  const ready = log.filter((q) => q.complete).map((q) => ({ id: q.id, title: q.title, level: q.level, to: placeFor(q.id, true) }));
  const almost = log.filter((q) => !q.complete && !q.failed).map((q) => ({ id: q.id, title: q.title, level: q.level, pct: Math.round(objectivesProgress(q) * 100) }))
    .filter((q) => q.pct >= 50).sort((a, b) => b.pct - a.pct).slice(0, 5);

  // alertes et repos (tableau de bord du compte)
  const acct = accountDashboard().chars.find((c) => c.key === key) || null;

  // ce que rapporterait la vente des sacs
  let sell = null;
  try { const v = inventoryView(key, "bags"); sell = { hv: v.totals.sellHv, pnj: v.totals.sellPnj, nHv: v.rows.filter((r) => r.verdict === "hv").length, nPnj: v.rows.filter((r) => r.verdict === "pnj").length }; } catch { /* pas de sacs */ }

  // dernière session (journaux du jeu)
  let last = null;
  try { const s = sessions(key, { limit: 1 })[0]; if (s) last = { start: s.start, minutes: s.minutes, zone: s.zone, kills: s.killsTotal, loot: s.lootValue, deaths: s.deaths.length, dps: s.combat.dps }; } catch { /* pas de journal */ }

  // pendant que le joueur est là : quêtes à prendre dans la zone actuelle
  const areas = d.position?.mapID ? G.prepare("SELECT area_id FROM uimap_area WHERE uimap_id = ?").all(d.position.mapID).map((r) => r.area_id) : [];
  const here = pickableQuests(key, areas, 3);

  // hotfixes récents qui touchent ce perso
  let patches = [];
  try { patches = (patchRadar({ sections: 2 }).chars.find((c) => c.key === key)?.hits || []).slice(0, 6); } catch { /* journal absent */ }

  return { key, name: d.name, level: lvl, patches, xpPct: d.xp?.max ? Math.round((d.xp.cur / d.xp.max) * 1000) / 10 : null,
    zone: d.position?.zone || null, subzone: d.position?.subzone || null, updated: row.updated ? new Date(row.updated * 1000).toISOString() : null,
    last, ready, almost, questCount: log.length, rested: acct?.rested || null, todo: acct?.todo || [], sell, here };
}

// quêtes prenables dans des zones (ids de zone) : pas faites, pas dans le journal, à son niveau, prérequis remplis,
// lancées par un PNJ ou un objet au sol ; classées par récompense (équipement, fin de chaîne) puis proximité de niveau
export function pickableQuests(charKey, areas, n = 3) {
  const key = resolveChar(charKey);
  const { P, G } = dbs();
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(key)?.data) || {};
  if (!areas?.length) return [];
  const st = charState(key), lvl = d.level || 1;
  const inLog = new Set((d.quests || []).map((q) => q.id));
  const ids = G.prepare(`SELECT id FROM quest WHERE zone_id IN (${areas.map(() => "?").join(",")})`).all(...areas).map((r) => r.id);
  const cands = [];
  for (const id of ids) {
    if (st.done.has(id) || inLog.has(id)) continue;
    const q = questInfo(id);
    if (!q || !raceOK(q.qd, st) || !classOK(q.qd, st)) continue;
    if ((q.req || 0) > lvl || !q.level || q.level < lvl - 5 || q.level > lvl + 4) continue;
    const single = (q.qd.preQuestSingle || []).filter(Boolean), group = (q.qd.preQuestGroup || []).filter(Boolean);
    if (single.length && !single.some((p) => st.done.has(p))) continue;
    if (group.length && !group.every((p) => st.done.has(p))) continue;
    if (fermee(q.qd, st.done, inLog)) continue;
    const [nn, oo] = by(q.qd.startedBy);
    if (!nn.length && !oo.length) continue;
    const from = placeOf("npc", nn) || placeOf("object", oo);
    const rw = questRewards(id);
    const gear = [...(rw?.rewards || []), ...(rw?.best?.items || [])].filter((x) => x.gear);
    const bestQ = Math.max(0, ...gear.map((x) => x.quality ?? 0));
    cands.push({ id, name: q.name, level: q.level, from, rewards: rw?.rewards || [], chainBest: rw?.best && rw.best.id !== id ? rw.best : null, chainLen: rw?.chain?.length || 0,
      score: bestQ * 10 + (rw?.chain?.length ? 3 : 0) - Math.abs(q.level - lvl) });
  }
  return cands.sort((a, b) => b.score - a.score).slice(0, n);
}
