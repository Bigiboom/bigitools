// Rejoue le journal de tes vraies parties (data\sessions\guide-*.jsonl, écrit par l'app) et repère chaque écart entre ce que le
// guide affichait et ce que tu as réellement fait en jeu. Lecture seule. Rapport : data\sessions\rapport.md (reste sur ton PC).
// Usage : node tests/rejouer-sessions.mjs [dossier des sessions]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");

// étapes de chaque guide où l'on prend / rend chaque quête (guides tels que le moteur les joue, corrigés)
const QG = new Map();
async function questsOf(guideId) {
  if (!QG.has(guideId)) {
    const FIX = await import("../src/guidefix.js");
    const dir = guideId.startsWith("ps-") ? "polestar" : guideId.startsWith("bt-") ? "bt" : "rxp";
    let g = null;
    try { g = FIX.fixGuide(JSON.parse(fs.readFileSync(path.join(ROOT, "engine", "data", "guides", dir, `${guideId}.json`), "utf8"))); } catch { /* guide inconnu */ }
    const m = { accept: new Map(), turnin: new Map() };
    g?.steps.forEach((st, i) => { for (const a of st.actions) if (a.id && (a.t === "accept" || a.t === "turnin") && !m[a.t].has(a.id)) m[a.t].set(a.id, i); });
    QG.set(guideId, m);
  }
  return QG.get(guideId);
}

// événements -> écarts
export async function analyse(events) {
  const out = [];
  const byKey = new Map();
  for (const ev of events.sort((a, b) => a.t - b.t)) { if (!byKey.has(ev.key)) byKey.set(ev.key, []); byKey.get(ev.key).push(ev); }
  for (const [key, evs] of byKey) {
    let shown = null;
    const taken = new Set(), turned = new Set();
    for (const ev of evs) {
      if (ev.kind === "affiche") {
        // déjà fait mais encore montré (laisser 20 s au direct pour arriver)
        for (const l of ev.lines || []) {
          if (!l.quest) continue;
          const tq = [...turned].find((x) => x.q === l.quest && ev.t - x.t > 20000);
          if (l.act === "turnin" && tq) out.push({ key, t: ev.t, kind: "montre-deja-rendue", guide: ev.guide, step: ev.step, quest: l.quest, text: l.text });
          const pq = [...taken].find((x) => x.q === l.quest && ev.t - x.t > 20000);
          if (l.act === "accept" && (pq || tq)) out.push({ key, t: ev.t, kind: "montre-deja-prise", guide: ev.guide, step: ev.step, quest: l.quest, text: l.text });
        }
        if (shown && shown.guide === ev.guide && ev.step < shown.step) out.push({ key, t: ev.t, kind: "retour-arriere", guide: ev.guide, step: ev.step, from: shown.step, text: (ev.lines || []).map((l) => l.text).join(" | ") });
        shown = ev;
        continue;
      }
      if (ev.kind === "rendue") turned.add({ q: ev.quest, t: ev.t });
      if (ev.kind === "prise") taken.add({ q: ev.quest, t: ev.t });
      if (!shown || (ev.kind !== "rendue" && ev.kind !== "prise")) continue;
      // tu as fait une quête DU guide qu'il ne te montrait pas à ce moment-là
      const m = await questsOf(shown.guide);
      const at = (ev.kind === "rendue" ? m.turnin : m.accept).get(ev.quest);
      if (at == null) continue; // quête hors de ce guide : rien à dire
      const onScreen = (shown.lines || []).some((l) => l.quest === ev.quest);
      if (!onScreen) out.push({ key, t: ev.t, kind: ev.kind === "rendue" ? "rendue-pas-montree" : "prise-pas-montree", guide: shown.guide, step: shown.step, questStep: at, quest: ev.quest,
        text: `le guide montrait l'étape ${shown.step} : ${(shown.lines || []).map((l) => l.text).join(" | ").slice(0, 120)}` });
    }
  }
  return out;
}

export function readSessions(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^guide-.*\.jsonl$/.test(f)).flatMap((f) => fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || path.join(ROOT, "data", "sessions");
  const evs = readSessions(dir);
  const res = await analyse(evs);
  const NAMES = { "rendue-pas-montree": "Quête du guide rendue alors qu'il montrait autre chose", "prise-pas-montree": "Quête du guide prise alors qu'il montrait autre chose",
    "montre-deja-rendue": "Montre une quête déjà rendue", "montre-deja-prise": "Montre une quête déjà prise", "retour-arriere": "Retour en arrière" };
  const kinds = {};
  for (const r of res) (kinds[r.kind] ||= []).push(r);
  const shownN = evs.filter((e) => e.kind === "affiche").length, doneN = evs.filter((e) => e.kind !== "affiche").length;
  const L = [`# Tes parties rejouées (${new Date().toLocaleString("fr-FR")})`, "", `${shownN} étapes affichées, ${doneN} quêtes prises/rendues/retirées, ${res.length} écarts.`, "",
    "Un écart n'est pas toujours une faute : tu peux faire une quête hors du guide exprès. Ce qui compte : les écarts qui se répètent.", ""];
  for (const [k, v] of Object.entries(kinds)) {
    L.push(`## ${NAMES[k] || k} (${v.length})`, "");
    for (const r of v.slice(0, 60)) L.push(`- ${new Date(r.t).toLocaleString("fr-FR")} ${r.key} ${r.guide} étape ${r.step}${r.questStep != null ? ` (quête à l'étape ${r.questStep})` : ""}${r.quest ? ` quête ${r.quest}` : ""} : ${r.text}`);
    L.push("");
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "rapport.md"), L.join("\n"));
  console.log(`${shownN} étapes affichées, ${doneN} actions de quête, ${res.length} écarts. Rapport : ${path.join(dir, "rapport.md")}`);
}
