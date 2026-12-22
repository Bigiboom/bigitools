// Tableau de bord du compte : tous les persos d'un coup d'œil, et ce qui demande une action.
//  - repos estimé MAINTENANT (il monte hors ligne : 5 % d'un niveau par 8 h en auberge, 4 fois moins ailleurs ; plafond 150 %) ;
//  - recharges de métier prêtes, verrous de raid et de donjon de la semaine, courrier qui expire, place, durabilité ;
//  - « qui sait quoi » : recette, quête rendue, réputation ou objet, sur quel perso.
import { dbs, listCharacters, findItem, parseLink, currentProfessions } from "./knowledge.js";

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const STANDING = { 1: "Haï", 2: "Hostile", 3: "Inamical", 4: "Neutre", 5: "Amical", 6: "Honoré", 7: "Révéré", 8: "Exalté" };

function restedNow(d, now) {
  const xp = d.xp || {};
  if (!xp.max || (d.level || 0) >= 60) return null;
  const at = d.ts?.identity || d.updated || now;
  const hours = Math.max(0, (now - at) / 3600);
  const inn = !!d.position?.resting;
  const gain = xp.max * 0.05 * (hours / 8) * (inn ? 1 : 0.25);
  const cap = Math.max(xp.max * 1.5, xp.rested || 0); // le jeu va au-delà de 150 % pour certains persos : son relevé fait foi
  const value = Math.min(cap, (xp.rested || 0) + gain);
  return { value: Math.round(value), pctOfLevel: Math.round((value / xp.max) * 100), full: value >= cap - 1, inn, recordedAt: at };
}

export function accountDashboard() {
  const now = Math.floor(Date.now() / 1000);
  const { P } = dbs();
  const chars = [];
  for (const c of listCharacters()) {
    const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(c.key)?.data) || {};
    const rested = restedNow(d, now);
    const mailAt = d.ts?.mail || null;
    const mails = (Array.isArray(d.mail) ? d.mail : []).map((m) => ({ ...m, daysNow: m.daysLeft != null && mailAt ? m.daysLeft - (now - mailAt) / 86400 : m.daysLeft }));
    const soon = mails.filter((m) => (m.items?.length || m.money) && m.daysNow != null && m.daysNow > 0).sort((a, b) => a.daysNow - b.daysNow)[0] || null;
    const bags = Object.entries(d.bags || {}).filter(([k]) => Number(k) !== -2).reduce((s, [, b]) => ({ size: s.size + (b?.size || 0), used: s.used + Object.values(b?.items || {}).length }), { size: 0, used: 0 });
    const dura = Object.values(d.durability || {}).filter((x) => Array.isArray(x) && x[1]).map((x) => x[0] / x[1]);
    const minDura = dura.length ? Math.round(Math.min(...dura) * 100) : null;
    const cds = (d.cooldowns || []).map((x) => ({ ...x, ready: !x.readyAt || x.readyAt <= now, inH: x.readyAt > now ? Math.round((x.readyAt - now) / 360) / 10 : 0 }));
    const locks = (d.lockouts || []).filter((l) => l.resetAt && l.resetAt > now).map((l) => ({ ...l, inH: Math.round((l.resetAt - now) / 3600) }));
    const todo = [];
    if (rested?.full) todo.push({ level: "info", text: `repos au maximum (${rested.pctOfLevel} %) : ce perso ne gagne plus de repos` });
    else if (rested && rested.pctOfLevel >= 100) todo.push({ level: "info", text: `repos : ${rested.pctOfLevel} % d'un niveau d'XP doublée` });
    for (const x of cds.filter((x) => x.ready)) todo.push({ level: "go", text: `${x.name} prête (${x.prof})` });
    if (soon && soon.daysNow <= 3) todo.push({ level: "warn", text: `courrier « ${soon.subject} » expire dans ${Math.max(0, Math.round(soon.daysNow * 10) / 10)} j` });
    if (bags.size && bags.size - bags.used <= 3) todo.push({ level: "warn", text: `sacs presque pleins (${bags.size - bags.used} places)` });
    if (minDura != null && minDura <= 25) todo.push({ level: "warn", text: `équipement abîmé (${minDura} %) : passe chez un réparateur` });
    if (!d.ts?.bank) todo.push({ level: "info", text: "banque jamais ouverte : son contenu est inconnu" });
    chars.push({ key: c.key, name: c.name, cls: c.class, level: c.level, faction: c.faction, money: d.money || 0, zone: d.position?.zone || null,
      xpPct: d.xp?.max ? Math.round((d.xp.cur / d.xp.max) * 1000) / 10 : null, rested, bags: { free: bags.size - bags.used, size: bags.size },
      mail: { count: mails.length, soon: soon ? { subject: soon.subject, sender: soon.sender, days: Math.round(soon.daysNow * 10) / 10 } : null },
      minDura, cooldowns: cds, lockouts: locks, cooldownsKnown: d.ts?.cooldowns != null, lockoutsKnown: d.ts?.lockouts != null,
      lastSeen: c.updated, todo });
  }
  // persos à jouer en priorité pour leur repos : beaucoup de repos et pas encore 60
  const restPick = chars.filter((c) => c.rested && c.rested.pctOfLevel >= 50 && c.level >= 10).sort((a, b) => b.rested.pctOfLevel - a.rested.pctOfLevel || b.level - a.level)[0] || null;
  return { now: new Date(now * 1000).toISOString(), chars, totalMoney: chars.reduce((s, c) => s + c.money, 0), restPick: restPick && { key: restPick.key, pct: restPick.rested.pctOfLevel } };
}

// « qui sait quoi » : une recherche, réponse par perso
export function whoKnows(query) {
  const q = String(query || "").trim();
  if (q.length < 2) return { query: q, hits: [] };
  const needle = q.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const has = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().includes(needle);
  const { P, G } = dbs();
  const out = [];
  // quêtes dont le nom correspond : rendues par quels persos
  const quests = G.prepare("SELECT id, name FROM quest WHERE name LIKE ? LIMIT 30").all(`%${q}%`);
  for (const c of P.prepare("SELECT key, data FROM character").all()) {
    const d = jparse(c.data) || {};
    for (const [prof, p] of Object.entries(currentProfessions(d))) for (const r of p.recipes || []) if (has(r.name)) out.push({ char: c.key, kind: "recette", what: r.name, detail: prof, id: r.itemID || null });
    const done = new Set(Array.isArray(d.completedQuests) ? d.completedQuests : Object.values(d.completedQuests || {}));
    const log = new Map((d.quests || []).map((x) => [x.id, x]));
    for (const qq of quests) {
      if (done.has(qq.id)) out.push({ char: c.key, kind: "quête", what: qq.name, detail: "rendue", questId: qq.id });
      else if (log.has(qq.id)) out.push({ char: c.key, kind: "quête", what: qq.name, detail: log.get(qq.id).complete ? "à rendre" : "en cours", questId: qq.id });
    }
    for (const r of Array.isArray(d.reputations) ? d.reputations : Object.values(d.reputations || {})) if (has(r.name)) out.push({ char: c.key, kind: "réputation", what: r.name, detail: `${STANDING[r.reaction] || "?"}${r.max ? ` ${r.value - r.min}/${r.max - r.min}` : ""}` });
  }
  for (const h of findItem(q).hits.slice(0, 40)) out.push({ char: h.character, kind: "objet", what: h.name, detail: `${h.count} · ${h.place}`, id: h.id });
  return { query: q, hits: out };
}
