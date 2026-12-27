// Suit un guide avec le joueur simulé en faisant tourner le moteur de l'app ET l'addon côte à côte (mêmes positions, même heure).
// Renvoie les étapes où les deux ne montrent pas la même chose.
import { Addon } from "./addon.mjs";
const sim = await import("./joueur.mjs");
const E = await import("../../src/guides.js");
const { guidePlan } = await import("../../src/guideplan.js");

export async function accord(id, { routes = false, max = Infinity, from = null, passer = 0 } = {}) {
  const g = sim.loadGuide(id), ch = sim.pickCharFor(g, id), key = `J${passer || ""}-${id}`.slice(0, 60);
  const p = new sim.Joueur({ key, ...ch, level: sim.Joueur.startLevel(g, id) });
  p.prerequisitesOf(g); p.carryOver(g); p.save();
  E.guideStart({ key, guide: id });
  p.toCapital();
  if (from != null) E.guideGoto({ key, step: from });
  // passer : nombre de quêtes passées en entier dans l'app avant le départ (une sur deux, dans l'ordre du guide)
  if (passer) {
    const v = await guidePlan({ key, pos: p.pos, live: p.live, routes: false });
    const qs = [...new Set(v.cur.steps.flatMap((s) => (s.hid ? [] : s.a || []).filter((a) => a.t === "accept").map((a) => a.q)))].filter((_, i) => i % 2).slice(0, passer);
    if (qs.length < Math.min(passer, 3)) throw new Error("pas assez de quêtes à passer");
    for (const quest of qs) E.guideSkip({ key, quest });
  }
  const A = new Addon();
  A.sync(p, p.clock);
  const plan = await guidePlan({ key, pos: p.pos, live: p.live, routes });
  if (!A.load(plan)) throw new Error("plan non chargé");
  const res = { id, steps: g.steps.length, compared: 0, shown: 0, diffs: [], targetDiffs: [] };
  let jeu = null;
  // chaque fois que l'app calcule l'étape, l'addon la calcule aussi avec les mêmes données
  const state0 = p.state.bind(p);
  p.state = async (x = {}) => { const now = x.now ?? p.tick(); const trace = {}; const r = await state0({ ...x, now, trace }); A.sync(p, now, [...trace.C.done, ...trace.C.s.gone]); jeu = A.tick(now, p.pos); return r; };
  let last = -1, same = 0;
  for (let k = 0; k < Math.min(max, g.steps.length * 4 + 50); k++) {
    const r = await p.state();
    if (r.none || r.finished || r.switched || r.guideId !== id) { if (jeu && !jeu.end && jeu.guide === id) res.diffs.push({ app: "fin", jeu: jeu.i, lines: jeu.lines }); break; }
    res.compared++;
    const a = r.lines.map((l) => l.text);
    if (jeu.i !== r.step || jeu.guide !== id) res.diffs.push({ app: r.step, jeu: jeu.end || jeu.i, appLines: a, lines: jeu.lines });
    else if (r.target && (!jeu.target || Math.hypot(jeu.target.X - r.target.X, jeu.target.Y - r.target.Y) > 5)) res.targetDiffs.push({ step: r.step, app: [r.target.X | 0, r.target.Y | 0], jeu: jeu.target && [jeu.target.X | 0, jeu.target.Y | 0], lines: a });
    if (r.step !== last) { last = r.step; same = 0; res.shown++; }
    else if (++same > 3) { E.guideMark({ key, guide: id, step: r.step }); A.run("BigiToolsSteps.Done()"); same = 0; continue; }
    p.moveTo(r);
    if (p.pos) await p.state({ now: p.tick(1000) });
    p.doStep(r, id);
    if (r.manual) await p.leave(r, g);
  }
  return res;
}
