// Fil de calcul des chemins des plans (pathjobs.js) : le service continue de répondre pendant ce temps, et la mémoire des cartes
// (plusieurs centaines de Mo) est rendue d'un coup à la fermeture du fil.
import { parentPort } from "node:worker_threads";
import { funnelPath, walkPath } from "./pathing.js";

const JOBS = {
  walk: async ([cont, from, to, opt]) => { const w = await walkPath(cont, from, to, opt); return w && { points: w.points, meters: w.meters, cut: w.cut || undefined }; },
  funnel: ([cont, to, opt]) => { const f = funnelPath(cont, to, opt); return f && f.length ? f.flatMap((n) => [n.x, n.y, n.p + 1]) : null; },
};
export const runJob = (kind, args) => JOBS[kind](args);
// une demande à la fois, dans l'ordre d'arrivée
let chain = Promise.resolve();
parentPort?.on("message", ({ id, kind, args }) => {
  chain = chain.then(async () => {
    try { parentPort.postMessage({ id, value: await runJob(kind, args) }); }
    catch (e) { parentPort.postMessage({ id, error: String(e?.message || e) }); }
  });
});
