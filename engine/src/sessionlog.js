// Journal des vraies parties pour l'onglet Guide (local ; les dernières lignes ne partent que si le joueur envoie un rapport de bug) : ce que le guide affichait, et ce que le joueur a
// réellement fait (quêtes prises, rendues, retirées : reçues en direct par la bande de pixels). Relu par tests/rejouer-sessions.mjs,
// qui repère chaque écart (le joueur rend une quête que le guide ne montrait pas, il montre une quête déjà rendue…).
// Un fichier par jour : data\sessions\guide-AAAA-MM-JJ.jsonl, une ligne par événement. Gardé 30 jours.
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";

const DIR = path.join(DATA_DIR, "sessions");
const lastShown = new Map(); // perso -> signature de la dernière étape notée (on ne note que les changements)
let pruned = false;

function append(ev) {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const day = new Date(ev.t).toISOString().slice(0, 10);
    fs.appendFileSync(path.join(DIR, `guide-${day}.jsonl`), JSON.stringify(ev) + "\n");
    if (!pruned) {
      pruned = true;
      const limit = Date.now() - 30 * 86400e3;
      for (const f of fs.readdirSync(DIR)) { const m = /^guide-(\d{4}-\d{2}-\d{2})\.jsonl$/.exec(f); if (m && Date.parse(m[1]) < limit) fs.rmSync(path.join(DIR, f), { force: true }); }
    }
  } catch { /* disque plein ou verrouillé : le jeu passe avant le journal */ }
}

// étape affichée par l'onglet Guide (appelé après chaque calcul de l'app)
export function logShown({ key, d, pos, mapID }) {
  if (!key || !d || d.none || d.error) return { ok: true };
  const lines = (d.lines || []).map((l) => ({ text: l.text, quest: l.quest || null, act: l.act || null }));
  const sig = `${d.guideId}|${d.step}|${lines.map((l) => l.text).join("|")}`;
  if (lastShown.get(key) === sig) return { ok: true };
  lastShown.set(key, sig);
  append({ t: Date.now(), key, kind: "affiche", guide: d.guideId, step: d.step, finished: !!d.finished, lines, mapID: mapID ?? null, pos: pos || null });
  return { ok: true };
}

// ce que le joueur a fait en jeu (direct) : quêtes prises, rendues, retirées du journal
export function logDone({ key, taken = [], turned = [], removed = [] }) {
  const t = Date.now();
  for (const q of turned) append({ t, key, kind: "rendue", quest: Number(q) });
  for (const q of taken) append({ t, key, kind: "prise", quest: Number(q) });
  for (const q of removed) append({ t, key, kind: "retiree", quest: Number(q) });
}

export const SESSIONS_DIR = DIR;
