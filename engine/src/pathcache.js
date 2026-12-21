// Chemins des plans de guide gardés sur disque (data\pathing\plans.json) : un chemin entre deux points fixes ne change qu'avec les
// cartes ou le calcul lui-même. La signature couvre les deux : fichier d'une autre version = ignoré, puis remplacé.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DATA_DIR } from "./paths.js";

const FILE = path.join(DATA_DIR, "pathing", "plans.json");
const MAX = { walks: 4000, funnels: 800 };
const SOURCES = ["./navgrid.js", "./pathing.js", "../data/sorties.json", "../data/trails-0.bin", "../data/trails-1.bin", "../data/nav/nav5-0.json", "../data/nav/nav5-1.json", "../data/nav/nav5-2991.json"];
let sig = null;
function signature() {
  if (sig) return sig;
  const h = crypto.createHash("sha1");
  for (const f of SOURCES) { try { h.update(fs.readFileSync(new URL(f, import.meta.url))); } catch { h.update(`absent ${f}`); } }
  return (sig = h.digest("hex").slice(0, 16));
}

const C = { walks: new Map(), funnels: new Map() };
let loaded = false, dirty = false;
function load() {
  if (loaded) return;
  loaded = true;
  try {
    const j = JSON.parse(fs.readFileSync(FILE, "utf8"));
    if (j.sig === signature()) for (const k of Object.keys(C)) for (const [a, v] of j[k]) C[k].set(a, v);
  } catch { /* premier calcul, ou fichier abîmé : refait */ }
}
// undefined = pas encore calculé ; remis en fin de liste à chaque lecture (les plus anciens partent en premier)
export function getPath(kind, key) {
  load();
  const m = C[kind], v = m.get(key);
  if (v !== undefined) { m.delete(key); m.set(key, v); }
  return v;
}
export function setPath(kind, key, value) {
  load();
  const m = C[kind];
  m.set(key, value);
  if (value !== null) dirty = true;
  while (m.size > MAX[kind]) m.delete(m.keys().next().value);
}
export function savePaths() {
  if (!dirty) return;
  const keep = (m) => [...m].filter(([, v]) => v !== null); // un échec n'est pas gardé : le relief peut manquer un jour et arriver le lendemain
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ sig: signature(), walks: keep(C.walks), funnels: keep(C.funnels) }));
    fs.renameSync(tmp, FILE);
    dirty = false;
  } catch { /* au prochain plan */ }
}
// mémoire rendue entre deux plans
export function dropPaths() { savePaths(); if (dirty) return; for (const m of Object.values(C)) m.clear(); loaded = false; }
