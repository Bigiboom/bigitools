// Contexte joint à un rapport de bug : quêtes en cours avec leurs objectifs, et dernières lignes du journal de partie (étapes
// affichées par le guide, quêtes prises / rendues / retirées, position). Jamais le nom du perso ni le royaume.
import fs from "node:fs";
import path from "node:path";
import { dbs, questInfo } from "./knowledge.js";
import { SESSIONS_DIR } from "./sessionlog.js";
import { WOW_DIR } from "./paths.js";

const MAX_EVENTS = 60;
const name = (id) => { const n = questInfo(Number(id))?.name; return n ? `« ${n} » (${id})` : `quête ${id}`; };
const hour = (t) => new Date(t).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });

// BigiUI : version chargée et erreurs notées à la dernière session (BIGILUA_DB.journal, écrit par le jeu à la déconnexion ou au
// /reload). Seules ces lignes sortent du fichier, qui contient aussi les messages privés.
export function bigiuiErreurs(wowDir = WOW_DIR) {
  const base = path.join(wowDir, "WTF", "Account");
  let f = null;
  try { for (const c of fs.readdirSync(base)) { const p = path.join(base, c, "SavedVariables", "BIGILUA.lua"), st = fs.statSync(p, { throwIfNoEntry: false }); if (st && (!f || st.mtimeMs > f.t)) f = { p, t: st.mtimeMs }; } } catch { /* pas de compte */ }
  if (!f) return null;
  try {
    const bloc = /^\["journal"\] = \{\r?\n([\s\S]*?)^\},/m.exec(fs.readFileSync(f.p, "utf8"))?.[1] || "";
    const l = bloc.split(/\r?\n/).map((x) => /^"(\d\d:\d\d:\d\d .*)",?(?: -- \[\d+\])?$/.exec(x)?.[1]?.replace(/\\n/g, " ").replace(/\\(["\\])/g, "$1")).filter(Boolean);
    return { version: /version : (\S+?),/.exec(l.find((x) => / version : /.test(x)) || "")?.[1] || "?", session: hour(f.t), erreurs: l.filter((x) => /^\S+ ERREUR /.test(x)).slice(-15).map((x) => x.slice(0, 400)) };
  } catch { return null; }
}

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
    return `${hour(e.t)} guide ${e.guide} étape ${e.step >= 0 ? Number(e.step) + 1 : "achats"} : ${(e.lines || []).map((x) => x.text).join(" | ")} [carte ${e.mapID ?? "?"}${pos}]`;
  }) };
}
