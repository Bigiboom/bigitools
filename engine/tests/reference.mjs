// Test de référence : pour un échantillon fixe de guides, ce que le joueur VOIT à l'écran en suivant le guide (étape, consignes
// mot pour mot, carte visée, notes), enregistré une fois et comparé ensuite. Tout changement du moteur qui change l'affichage est
// signalé : voulu -> on met la référence à jour (--maj) en relisant la différence ; pas voulu -> c'est un bug.
// Usage : node tests/reference.mjs            compare (code 1 si différence)
//         node tests/reference.mjs --maj      enregistre la référence actuelle (après avoir relu les différences)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REF = path.join(HERE, "reference");
const MAJ = process.argv.includes("--maj");

const env = await import("./env.mjs");
await env.loadChars();
const sim = await import("./sim/joueur.mjs");
const E = await import("../src/guides.js");

// échantillon fixe : guides de montée de niveau (Horde, Alliance, RXP, Polestar), classe, métier, réputation, Hyjal
const ids = sim.allGuideIds();
const pick = (cat, every) => ids.filter((g) => g.category === cat).map((g) => g.id).sort().filter((_, k) => k % every === 0);
const SAMPLE = [...new Set(["ps-50-60-mount-hyjal", "h--1-6-durotar", "a--1-6-northshire", ...pick("Leveling", 9), ...pick("Class", 12), ...pick("Professions", 6), ...pick("Reputation", 8)])];

const ROUTES = new Set(["ps-50-60-mount-hyjal", "h--1-6-durotar", "a--1-6-northshire"]);
async function play(id) {
  const g = sim.loadGuide(id), ch = sim.pickCharFor(g, id), key = `REF-${id}`.slice(0, 60);
  const p = new sim.Joueur({ key, ...ch, level: sim.Joueur.startLevel(g, id) });
  p.prerequisitesOf(g); p.carryOver(g); p.save();
  E.guideStart({ key, guide: id }); p.toCapital();
  const seen = [];
  let last = "", same = 0;
  for (let k = 0; k < g.steps.length * 4 + 40; k++) {
    // trajets (itinéraire complet) sur quelques guides : plus lents, mais aucun autre test ne les calcule
    const r = ROUTES.has(id) ? await E.guideState({ key, pos: p.pos, live: p.live, noRoute: false, now: p.tick() }) : await p.state();
    if (r.none || r.finished || r.switched || r.guideId !== id) break;
    // les prix de l'hôtel des ventes changent d'un jour à l'autre : montants retirés (« ≈ 3 pa 78 pc à l'HV » -> « ≈ … à l'HV »)
    const noPrice = (t) => String(t).replace(/(\d+ (po|pa|pc)\s*)+/g, "… ").replace(/… +/g, "… ");
    const view = { step: r.step, lignes: r.lines.map((l) => noPrice(l.text) + (l.progress ? ` ${l.progress.have}/${l.progress.need}` : "")), carte: r.target?.uimap ?? null,
      en_chemin: (r.also || []).map((a) => a.text), notes: (r.notes || []).map((n) => n.slice(0, 160)), pourquoi: r.why || "",
      ...(ROUTES.has(id) ? { trajet: Array.isArray(r.travel?.steps) ? r.travel.steps : r.travel ?? null } : {}) };
    const sig = JSON.stringify(view);
    if (sig !== last) { seen.push(view); last = sig; same = 0; } else if (++same > 3) { E.guideMark({ key, guide: id, step: r.step }); continue; }
    p.moveTo(r); p.doStep(r, id); if (r.manual) await p.leave(r, g);
  }
  return seen;
}

fs.mkdirSync(REF, { recursive: true });
let diffs = 0;
for (const id of SAMPLE) {
  const got = await play(id);
  const f = path.join(REF, `${id}.json`);
  if (MAJ || !fs.existsSync(f)) { fs.writeFileSync(f, JSON.stringify(got, null, 1)); continue; }
  const want = JSON.parse(fs.readFileSync(f, "utf8"));
  const n = Math.max(want.length, got.length);
  for (let i = 0; i < n; i++) {
    if (JSON.stringify(want[i]) === JSON.stringify(got[i])) continue;
    diffs++;
    console.log(`✖ ${id}, ${i + 1}e écran :\n  avant : ${JSON.stringify(want[i])?.slice(0, 300)}\n  après : ${JSON.stringify(got[i])?.slice(0, 300)}`);
    break; // la première différence suffit : la suite en découle
  }
}
await env.cleanup();
console.log(MAJ ? `Référence enregistrée : ${SAMPLE.length} guides (${REF})` : `${SAMPLE.length} guides comparés à la référence, ${diffs} différence(s).`);
process.exitCode = diffs ? 1 : 0;
