// Audit de tous les guides contre la base du jeu (Questie Forever) : donneur et receveur de chaque quête, niveau requis,
// quête préalable rendue plus loin dans le guide, quêtes absentes de la base. À lancer avant chaque version :
//   node engine/tools/audit-guides.mjs [--brut]   (guides corrigés par défaut ; --brut : d'origine ; BIGITOOLS_DATA = dossier de game.db)
// Le moteur corrige déjà ces erreurs en jeu (donneur d'après la base, quête pas encore disponible cachée) ; l'audit les compte.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DATA = process.env.BIGITOOLS_DATA || path.join(ROOT, "data");
const G = new DatabaseSync(path.join(DATA, "game.db"), { readOnly: true });
const qrow = G.prepare("SELECT req_level, level, data FROM quest WHERE id = ?");
const npcEn = G.prepare("SELECT id FROM npc WHERE name_en = ?");
const qc = new Map();
const Q = (id) => { if (!qc.has(id)) { const r = qrow.get(id); qc.set(id, r ? { req: r.req_level, lvl: r.level, d: JSON.parse(r.data || "{}") } : null); } return qc.get(id); };
const npcsOf = (x) => (Array.isArray(x) ? (x[0] || []) : x?.["1"] || []).flat().map(Number);
const RAW = process.argv.includes("--brut"); // --brut : les guides d'origine, sans le correcteur
process.env.BIGITOOLS_DATA ||= DATA;
const { fixGuide, estimateLevels } = await import(new URL("../src/guidefix.js", import.meta.url));
const stats = {}; const ex = {};
const bump = (src, k, s) => { (stats[src] ||= {})[k] = (stats[src][k] || 0) + 1; ((ex[src] ||= {})[k] ||= []).length < 4 && ex[src][k].push(s); };
for (const dir of ["rxp", "polestar"]) {
  for (const f of fs.readdirSync(`${ROOT}/engine/data/guides/${dir}`)) {
    if (!f.endsWith(".json")) continue;
    const raw = JSON.parse(fs.readFileSync(`${ROOT}/engine/data/guides/${dir}/${f}`, "utf8"));
    const g = RAW || !Array.isArray(raw.steps) ? raw : fixGuide(raw); // par défaut : le guide tel que le moteur le joue (corrigé)
    if (!Array.isArray(g.steps) || (g.category && g.category !== "Leveling" && dir === "polestar")) continue;
    const src = dir;
    let lvl = g.minLevel || Number((f.match(/--(\d+)-/) || [])[1]) || 1;
    const accepted = new Set(), turned = new Set();
    const laterTurn = new Map();
    g.steps.forEach((st, i) => st.actions.forEach((a) => { if (a.t === "turnin" && a.id) laterTurn.set(a.id, Math.max(laterTurn.get(a.id) || -1, i)); }));
    const est = estimateLevels(g);
    g.steps.forEach((st, i) => {
      if (st.emptied) return;
      const target = st.actions.find((a) => a.t === "target")?.name;
      const tid = target ? npcEn.get(target)?.id : null;
      for (const a of st.actions) {
        if (a.t === "xp" && a.level) lvl = Math.max(lvl, Math.floor(a.level));
        if (!a.id || !["accept", "turnin"].includes(a.t)) continue;
        bump(src, a.t + " total", "");
        const q = Q(a.id);
        if (!q) { bump(src, a.t + " : quête absente de la base", `${f}:${i} q${a.id}`); continue; }
        const tag = `${f}:${i} q${a.id}`;
        if (a.t === "accept") {
          const starters = npcsOf(q.d.startedBy);
          const gnpc = a.npc || tid;
          if (gnpc && starters.length && !starters.includes(Number(gnpc))) bump(src, "accept : mauvais donneur", `${tag} guide=${gnpc} base=${starters.slice(0, 3)}`);
          const lv = Math.max(a.minLevel || 0, est[i] || 0);
          if (q.req && q.req > lv) bump(src, "accept : niveau requis > niveau estimé (géré en jeu : cachée jusqu'au niveau)", `${tag} requis ${q.req} estimé ${lv}`);
          if ((q.d.requiredRaces || q.d.requiredClasses) && !a.restricted && !RAW) bump(src, "accept : classe/race requise non appliquée", tag);
          const pre = [...((q.d.preQuestSingle || []).length === 1 ? q.d.preQuestSingle : []), ...(q.d.preQuestGroup || [])].map(Number);
          for (const p of pre) if (!turned.has(p) && (laterTurn.get(p) ?? -1) > i) bump(src, "accept : préalable rendu PLUS TARD dans le guide", `${tag} préalable q${p}`);
          accepted.add(a.id);
        } else {
          const enders = npcsOf(q.d.finishedBy);
          const gnpc = a.npc || tid;
          if (gnpc && enders.length && !enders.includes(Number(gnpc))) bump(src, "turnin : mauvais receveur", `${tag} guide=${gnpc} base=${enders.slice(0, 3)}`);
          turned.add(a.id);
        }
      }
    });
  }
}
for (const [src, s] of Object.entries(stats)) {
  console.log(`\n== ${src}`);
  for (const [k, n] of Object.entries(s).sort()) console.log(`  ${k} : ${n}${ex[src][k]?.[0] ? "   ex. " + ex[src][k].filter(Boolean).slice(0, 2).join(" ; ") : ""}`);
}
