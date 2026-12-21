// Recherche de la position du joueur dans la minicarte du donjon, en arrière-plan (la recherche complète prend quelques secondes)
import { makeTracker } from "./mmtrack.js";
let tr = null;
onmessage = (e) => {
  const m = e.data;
  if (m.type === "init") { tr = makeTracker({ data: m.data, w: m.w, h: m.h }); postMessage({ type: "ready", inst: m.inst }); }
  else if (m.type === "locate" && tr) {
    const t = Date.now();
    const r = tr.locate({ data: m.data, w: m.w, h: m.h }, m.cx, m.cy, m.r);
    postMessage({ type: "pos", inst: m.inst, r, score: tr.score, ms: Date.now() - t });
  }
};
