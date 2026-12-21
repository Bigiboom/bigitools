// Chemins des plans calculés dans un fil à part (pathworker.js), ouvert à la demande et fermé après 15 s sans travail.
// Fil impossible à ouvrir ou arrêté en route : même calcul, ici.
import { Worker } from "node:worker_threads";

const IDLE = 15000;
let worker = null, idle = null, seq = 0, broken = false;
const wait = new Map();
async function here(kind, args) { return (await import("./pathworker.js")).runJob(kind, args); }
function lost(w) { // fil arrêté : les demandes en attente sont refaites ici
  if (worker !== w) return;
  worker = null; broken = true;
  const left = [...wait.values()];
  wait.clear();
  for (const j of left) here(j.kind, j.args).then(j.ok, j.ko);
}
function open() {
  const w = new Worker(new URL("./pathworker.js", import.meta.url));
  w.on("message", ({ id, value, error }) => {
    const j = wait.get(id);
    if (!j) return;
    wait.delete(id);
    if (error) j.ko(new Error(error)); else j.ok(value);
    if (!wait.size) rest();
  });
  w.on("error", () => lost(w));
  w.on("exit", () => lost(w));
  return (worker = w);
}
function rest() { // plus rien à calculer : n'empêche pas le programme de se fermer, puis rend sa mémoire
  worker?.unref();
  clearTimeout(idle);
  idle = setTimeout(() => { if (wait.size || !worker) return; const w = worker; worker = null; w.terminate(); }, IDLE);
  idle.unref();
}
export function pathJob(kind, args) {
  if (broken) return here(kind, args);
  clearTimeout(idle);
  let w;
  try { w = worker || open(); } catch { broken = true; return here(kind, args); }
  w.ref();
  return new Promise((ok, ko) => { const id = ++seq; wait.set(id, { ok, ko, kind, args }); w.postMessage({ id, kind, args }); });
}
