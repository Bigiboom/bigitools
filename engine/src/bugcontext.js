// Contexte joint à un rapport de bug : quêtes en cours avec leurs objectifs, et dernières lignes du journal de partie (étapes
// affichées par le guide, quêtes prises / rendues / retirées, position). Jamais le nom du perso ni le royaume.
import fs from "node:fs";
import path from "node:path";
import { dbs, questInfo } from "./knowledge.js";
import { SESSIONS_DIR } from "./sessionlog.js";

const MAX_EVENTS = 60;
const name = (id) => { const n = questInfo(Number(id))?.name; return n ? `« ${n} » (${id})` : `quête ${id}`; };
const hour = (t) => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function bugContext({ key } = {}) {
  if (!key) return { quests: [], events: [] };
  const row = dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(key);
  const d = row ? JSON.parse(row.data) : {};
  const quests = (Array.isArray(d.quests) ? d.quests : []).filter((q) => q?.id).map((q) => {
    const obj = (Array.isArray(q.objectives) ? q.objectives : []).map((o) => `${o.text || `${o.have ?? "?"}/${o.need ?? "?"}`}${o.done ? " (fait)" : ""}`).join(" ; ");
    return `${name(q.id)} : ${q.complete ? "terminée, à rendre" : obj || "en cours"}`;
  });
  const events = [];
  let files = [];
  try { files = fs.readdirSync(SESSIONS_DIR).filter((f) => /^guide-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f)).sort().slice(-2); } catch { /* aucune partie notée */ }
  for (const f of files) for (const l of fs.readFileSync(path.join(SESSIONS_DIR, f), "utf8").split("\n")) {
    let e; try { e = JSON.parse(l); } catch { continue; } // ligne vide, ou coupée par un arrêt
    if (e.key === key) events.push(e);
  }
  events.sort((a, b) => a.t - b.t);
  const VERB = { prise: "prise", rendue: "rendue", retiree: "retirée du journal" };
  return { quests, events: events.slice(-MAX_EVENTS).map((e) => {
    if (e.kind !== "affiche") return `${hour(e.t)} ${VERB[e.kind] || e.kind} : ${name(e.quest)}`;
    const pos = e.pos ? `, position ${Number(e.pos.bx).toFixed(2)} / ${Number(e.pos.by).toFixed(2)} (continent ${e.pos.cont})` : "";
    return `${hour(e.t)} guide ${e.guide} étape ${e.step} : ${(e.lines || []).map((x) => x.text).join(" | ")} [carte ${e.mapID ?? "?"}${pos}]`;
  }) };
}
