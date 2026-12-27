// Itinéraires et plans de quête pour la carte et le Conseiller.
// - Moyens de déplacement : à pied ou à monture, vols (points de vol et liaisons du client Forever ; ceux que le perso
//   connaît si l'addon les a relevés), zeppelins et bateaux, pierre de foyer, téléportations de mage.
// - Le plus rapide est trouvé par un plus court chemin (Dijkstra) en secondes estimées.
// - Positions en coordonnées du monde du jeu (x vers le nord, y vers l'ouest), par continent (0 Royaumes de l'Est, 1 Kalimdor).
import { dbs, knownTaxi } from "./knowledge.js";
import { groundDists, hasPaths } from "./pathing.js";
import { questObjectives } from "./lua.js";
import { gatherPoints } from "./gather.js";
import fs from "node:fs";
import path from "node:path";
import { DATA_DIR } from "./paths.js";
import { saveFile } from "./files.js";
import { signature } from "./pathcache.js";
import crypto from "node:crypto";
// startedBy / finishedBy : tableau [pnj, objets, objets du sac], ou table Lua clairsemée ({"3": [...]})
const byQ = (v) => (Array.isArray(v) ? [v[0] || [], v[1] || []] : v && typeof v === "object" ? [v[1] || v["1"] || [], v[2] || v["2"] || []] : [[], []]);

const jparse = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const HORDE_RACES = new Set(["Orc", "Scourge", "Tauren", "Troll", "Goblin", "BloodElf"]);

// ---------------------------------------------------------------- positions
// % d'une carte de zone -> monde. uimap : ID de carte (addon, app) ; area : ID de zone (Questie)
export function toWorld({ uimap, area, x, y }) {
  const { G } = dbs();
  const r = uimap ? G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?").get(Number(uimap))
    : G.prepare("SELECT * FROM uimap_area WHERE area_id = ?").get(Number(area));
  if (!r || x == null || y == null) return null;
  const zone = G.prepare("SELECT name FROM uimap WHERE id = ?").get(r.uimap_id)?.name;
  return { cont: r.map_id, wx: r.max_x - (y / 100) * (r.max_x - r.min_x), wy: r.max_y - (x / 100) * (r.max_y - r.min_y), uimap: r.uimap_id, zone, x: +Number(x).toFixed(1), y: +Number(y).toFixed(1) };
}
// Monde -> % de la zone qui contient le point (la plus petite), pour dire « Gangrebois 51.2, 82.4 »
export function toZone(cont, wx, wy, prefer) {
  const { G } = dbs();
  const rows = G.prepare("SELECT a.*, u.name FROM uimap_area a JOIN uimap u ON u.id = a.uimap_id WHERE a.map_id = ? AND u.type = 3 AND ? BETWEEN a.min_x AND a.max_x AND ? BETWEEN a.min_y AND a.max_y").all(cont, wx, wy);
  rows.sort((a, b) => (a.max_x - a.min_x) * (a.max_y - a.min_y) - (b.max_x - b.min_x) * (b.max_y - b.min_y));
  // zone donnée (la carte du guide) d'abord : les rectangles se chevauchent (Cabestan tombe aussi dans celui de Durotar)
  const r = (prefer && rows.find((x) => x.uimap_id === Number(prefer))) || rows[0];
  if (!r) return null;
  return { uimap: r.uimap_id, zone: r.name, x: +(((r.max_y - wy) / (r.max_y - r.min_y)) * 100).toFixed(1), y: +(((r.max_x - wx) / (r.max_x - r.min_x)) * 100).toFixed(1) };
}
const dist = (a, b) => Math.hypot(a.wx - b.wx, a.wy - b.wy);
const npcPoints = (id) => {
  const d = jparse(dbs().G.prepare("SELECT data FROM npc WHERE id = ?").get(id)?.data);
  return Object.entries(d?.spawns || {}).flatMap(([z, pts]) => (pts || []).filter((p) => p[0] >= 0).map((p) => toWorld({ area: Number(z), x: p[0], y: p[1] }))).filter(Boolean);
};
const objPoints = (id) => {
  const d = jparse(dbs().G.prepare("SELECT data FROM object WHERE id = ?").get(id)?.data);
  return Object.entries(d?.spawns || {}).flatMap(([z, pts]) => (pts || []).filter((p) => p[0] >= 0).map((p) => toWorld({ area: Number(z), x: p[0], y: p[1] }))).filter(Boolean);
};

// ---------------------------------------------------------------- transports et portails de Forever
// Table de Polestar (GPL-3) convertie par engine/tools/transports-build.mjs : quais exacts, durées, faction, portails (objet, race, PNJ).
const TRANSPORTS = (() => { try { return JSON.parse(fs.readFileSync(new URL("../data/transports.json", import.meta.url), "utf8")); } catch { return { transports: [], portals: [] }; } })();
const T_KIND = { boat: ["Bateau", "Quai", "bateau"], zeppelin: ["Zeppelin", "Tour des zeppelins", "zeppelin"], airship: ["Dirigeable", "Quai des dirigeables", "dirigeable"], tram: ["Tram", "Tram", "tram"] };
// Points d'arrivée des téléportations de mage (sorts du perso), approximés au centre de la capitale
export const TELEPORTS = [
  { spell: "Téléportation : Orgrimmar", uimap: 1454 }, { spell: "Téléportation : Fossoyeuse", uimap: 1458 },
  { spell: "Téléportation : Thunder Bluff", uimap: 1456 }, { spell: "Téléportation : Hurlevent", uimap: 1453 },
  { spell: "Téléportation : Forgefer", uimap: 1455 }, { spell: "Téléportation : Darnassus", uimap: 1457 },
];

// ---------------------------------------------------------------- itinéraire le plus rapide
// from / to : { cont, wx, wy } (toWorld). Renvoie les étapes, le temps total et le tracé pour la carte.
const LEGS = new Map(); // liaisons à pied déjà mesurées
export function route(charKey, from, to) {
  const { G, P } = dbs();
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  const horde = d.faction ? d.faction === "Horde" : HORDE_RACES.has(d.raceFile); // Skyborne : la faction, pas la race
  const warnings = [];
  const level = d.level || 1;
  // vitesses en mètres (yards) par seconde : course 7 ; monture 60 % dès 40, 100 % au 60 si elle est connue (on suppose 60 %)
  const ground = Number(d.mountSpeed) >= 7 ? Number(d.mountSpeed) : level >= 40 ? 11.2 : 7; // vitesse mesurée en jeu sur monture
  const FLY = 30;
  const nodes = [];
  const add = (n) => { nodes.push(n); return nodes.length - 1; };
  const start = add({ ...from, name: "Position actuelle", kind: "start" });
  const end = add({ ...to, name: to.name || "Destination", kind: "end" });
  // Points de vol de sa faction (connus d'après l'addon si relevés)
  const known = knownTaxi(d);
  // La carte d'un maître de vol ne montre que son continent : l'autre reste inconnu tant qu'elle n'y a pas été ouverte.
  const releves = new Set(known ? G.prepare("SELECT id, continent_id c FROM taxi_node").all().filter((t) => known.has(t.id)).map((t) => t.c) : []);
  if ([from.cont, to.cont].some((c) => (c === 0 || c === 1) && !releves.has(c))) warnings.push("Points de vol connus pas encore relevés (ouvrir la carte d'un maître de vol en jeu, sur chaque continent, puis /reload) : l'itinéraire les suppose tous connus.");
  const taxi = new Map();
  for (const t of G.prepare("SELECT * FROM taxi_node WHERE continent_id IN (0, 1) AND (flags & 1024) != 0").all()) {
    if (!(t.flags & (horde ? 2 : 1)) || /^(zz|Quest Path|Chemin de quête|Transport)/i.test(t.name)) continue; // points de vol réels de sa faction
    if (releves.has(t.continent_id) && !known.has(t.id)) continue;
    taxi.set(t.id, add({ cont: t.continent_id, wx: t.x, wy: t.y, name: t.name.replace(/,.*$/, ""), full: t.name, kind: "taxi", taxi: t.id }));
  }
  const edges = nodes.map(() => []);
  const link = (a, b, secs, mode, extra = {}) => edges[a].push({ to: b, secs, mode, ...extra });
  // vols : liaisons directes du client entre deux points connus (Dijkstra enchaîne les correspondances)
  for (const p of G.prepare("SELECT from_node, to_node FROM taxi_path").all()) {
    const a = taxi.get(p.from_node), b = taxi.get(p.to_node);
    if (a == null || b == null) continue;
    link(a, b, (dist(nodes[a], nodes[b]) * 1.15) / FLY + 8, "vol");
  }
  // bateaux, zeppelins, dirigeables, tram (ceux de la faction du joueur) ; portails (à sens unique : objet, race ou PNJ si demandé)
  const areaName = (id) => (id ? G.prepare("SELECT name FROM area WHERE id = ?").get(id)?.name : null);
  const endName = (e) => areaName(e.area) || toZone(e.cont, e.wx, e.wy, e.uimap)?.zone || e.name;
  for (const t of TRANSPORTS.transports) {
    if ((t.faction === 1 && horde) || (t.faction === 2 && !horde)) continue;
    const [kindFr, dockFr, mode] = T_KIND[t.kind] || ["Transport", "Quai", "bateau"];
    const na = endName(t.a), nb = endName(t.b);
    const a = add({ cont: t.a.cont, wx: t.a.wx, wy: t.a.wy, uimap: t.a.uimap, name: `${dockFr} (${na})`, kind: "dock" });
    const b = add({ cont: t.b.cont, wx: t.b.wx, wy: t.b.wy, uimap: t.b.uimap, name: `${dockFr} (${nb})`, kind: "dock" });
    edges.push([], []);
    const wait = (t.ab + t.ba + (t.waitA || 0) + (t.waitB || 0)) / 2; // attente moyenne : la moitié d'un tour
    link(a, b, t.ab + wait, mode, { line: `${kindFr} ${na} ↔ ${nb}` });
    link(b, a, t.ba + wait, mode, { line: `${kindFr} ${na} ↔ ${nb}` });
  }
  const hasItem = (id) => Object.values(d.bags || {}).some((bg) => (bg?.items || []).some((it) => Number(it?.id) === Number(id)));
  for (const p of TRANSPORTS.portals) {
    if ((p.faction === 1 && horde) || (p.faction === 2 && !horde)) continue;
    if (p.race && p.race !== d.raceFile && !(p.race === "Skyborne" && /Skyborne/.test(d.raceFile || ""))) continue;
    if (p.item && !hasItem(p.item)) continue;
    const a = add({ cont: p.a.cont, wx: p.a.wx, wy: p.a.wy, uimap: p.a.uimap, name: p.npc ? p.npc : `Portail (${endName(p.a)})`, kind: "dock" });
    const b = add({ cont: p.b.cont, wx: p.b.wx, wy: p.b.wy, uimap: p.b.uimap, name: endName(p.b), kind: "dock" });
    edges.push([], []);
    link(a, b, (p.seconds || 5) + 5, "portail", { line: p.npc ? `Téléportation par ${p.npc}` : `Portail vers ${endName(p.b)}` });
  }
  while (edges.length < nodes.length) edges.push([]);
  // pierre de foyer : vers l'auberge du lieu de rappel (recharge d'une heure : on ne sait pas si elle est prête)
  const inn = bindInn(d.bind, horde);
  if (inn && !(inn.cont === from.cont && dist(inn, from) < 600)) { // déjà à côté de l'auberge : la pierre ne fait rien gagner
    const i = add({ ...inn, name: `Auberge (${d.bind})`, kind: "inn" });
    edges.push([]);
    link(start, i, 30, "foyer");
  }
  // téléportations de mage connues
  const spells = new Set((d.spells || []).map((s) => s.name));
  for (const t of TELEPORTS) {
    if (!spells.has(t.spell)) continue;
    const r = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?").get(t.uimap);
    if (!r) continue;
    const i = add({ cont: r.map_id, wx: (r.min_x + r.max_x) / 2, wy: (r.min_y + r.max_y) / 2, name: t.spell.replace("Téléportation : ", ""), kind: "tp" });
    edges.push([]);
    link(start, i, 15, "téléportation", { spell: t.spell });
  }
  // à pied ou à monture entre deux points du même continent (détours compris : × 1,3)
  // îles sans pont : Teldrassil (avec Darnassus et Rut'theran) ne se rejoint pas à pied depuis le reste de Kalimdor
  const ISLANDS = new Set([1438, 1457]);
  const isle = nodes.map((n) => { const u = n.uimap || toZone(n.cont, n.wx, n.wy)?.uimap; return ISLANDS.has(Number(u)) ? Number(u === 1457 ? 1438 : u) : 0; });
  // départ et arrivée : distance PAR LES CHEMINS (cartes de marche : tunnels, cols, sans traverser les montagnes) vers les points
  // les plus proches (maîtres de vol, quais, auberge) ; sans cartes de marche, le vol d'oiseau × 1,3 comme avant.
  const blk = (n) => [32 - n.wy / 533.33333, 32 - n.wx / 533.33333];
  // liens calculés par les chemins : « a>b » ; ceux qui restent (trop loin pour la région, pas de cartes) gardent le vol d'oiseau
  const real = new Set();
  const viaPaths = (origin, cands, dir) => {
    cands = cands.filter((i) => i !== origin && nodes[i].cont === nodes[origin].cont && isle[i] === isle[origin]);
    if (!cands.length) return;
    let r = null;
    try { r = hasPaths(nodes[origin].cont) ? groundDists(nodes[origin].cont, blk(nodes[origin]), cands.map((i) => blk(nodes[i])), { horde, rebours: dir === "to" }) : null; } catch { r = null; }
    if (!r) return; // région trop grande ou pas de cartes de marche : estimation à vol d'oiseau
    cands.forEach((i, k) => {
      const [a, b] = dir === "from" ? [origin, i] : [i, origin];
      real.add(`${a}>${b}`);
      if (!(r[k].yards < Infinity)) return; // injoignable par les chemins (autre côté d'une chaîne de montagnes, île…)
      link(a, b, r[k].yards / ground, "sol", { settle: r[k].settle, pts: r[k].pts });
    });
  };
  const nearest = (origin, pool) => pool.filter((i) => nodes[i].cont === nodes[origin].cont).sort((x, y) => dist(nodes[x], nodes[origin]) - dist(nodes[y], nodes[origin])).slice(0, 10);
  const idx = nodes.map((_, i) => i);
  viaPaths(start, [...nearest(start, idx.filter((i) => i !== start && i !== end)), end], "from"); // et tout à monture, sans vol
  viaPaths(end, nearest(end, idx.filter((i) => i !== start && i !== end)), "to");
  for (let a = 0; a < nodes.length; a++) for (let b = 0; b < nodes.length; b++) {
    if (a === b || nodes[a].cont !== nodes[b].cont || b === start || a === end) continue;
    if (isle[a] !== isle[b]) continue; // la mer entre les deux
    if (real.has(`${a}>${b}`)) continue; // déjà calculé par les chemins (ou injoignable par eux)
    link(a, b, (dist(nodes[a], nodes[b]) * 1.3) / ground, "sol", { estimated: true });
  }
  // plus court chemin. Les liaisons à pied entre deux étapes (quai -> maître de vol…) sont d'abord estimées à vol d'oiseau : celles du
  // trajet retenu sont mesurées par les vrais chemins, et on recommence jusqu'à ce que tout le trajet soit mesuré.
  let best, prev;
  const solve = () => {
  best = nodes.map(() => Infinity); prev = nodes.map(() => null);
  best[start] = 0;
  const done = new Set();
  while (true) {
    let u = -1;
    for (let i = 0; i < nodes.length; i++) if (!done.has(i) && best[i] < Infinity && (u < 0 || best[i] < best[u])) u = i;
    if (u < 0 || u === end) break;
    done.add(u);
    for (const e of edges[u]) {
      if (e.mode === "sol" && prev[u]?.e.mode === "sol") continue; // deux marches de suite : la marche directe existe déjà (pas d'arrêt inutile)
      const t = best[u] + e.secs;
      if (t < best[e.to]) { best[e.to] = t; prev[e.to] = { from: u, e }; }
    }
  }
  };
  for (let turn = 0; turn < 25; turn++) {
    solve();
    const guess = [];
    for (let v = end; prev[v]; v = prev[v].from) if (prev[v].e.estimated && !prev[v].e.checked) guess.push([prev[v].from, v, prev[v].e]);
    // longueur exacte des marches retenues (passages raides écartés) : si elle change nettement, le trajet est rejugé
    let moved = false;
    for (let v = end; prev[v]; v = prev[v].from) { const e = prev[v].e; if (!e.settle || e.settled) continue; e.settled = true; const s = e.settle() / ground; if (Math.abs(s - e.secs) > e.secs * 0.1) moved = true; e.secs = s; }
    if (!guess.length && !moved) break;
    for (const [a, b, e] of guess) {
      e.checked = true;
      const key = `${nodes[a].cont}:${[nodes[a], nodes[b]].map((n) => `${Math.round(n.wx)},${Math.round(n.wy)}`).join(">")}:${horde}`;
      if (!LEGS.has(key)) { if (LEGS.size > 500) LEGS.clear(); let r = null; try { r = hasPaths(nodes[a].cont) ? groundDists(nodes[a].cont, blk(nodes[a]), [blk(nodes[b])], { horde })?.[0] : null; } catch { /* estimation gardée */ } LEGS.set(key, r); }
      const r = LEGS.get(key);
      if (r) Object.assign(e, { secs: r.yards / ground, pts: r.pts, settle: r.settle, estimated: false });
    }
  }
  if (best[end] === Infinity) return { error: "Aucun chemin trouvé (destination sur une île ou un continent sans liaison connue).", warnings };
  const legs = [];
  for (let v = end; prev[v]; v = prev[v].from) legs.unshift({ a: nodes[prev[v].from], b: nodes[v], ...prev[v].e });
  // vols successifs = un seul vol avec correspondances
  const merged = [];
  for (const l of legs) {
    const last = merged[merged.length - 1];
    if (last && last.mode === "vol" && l.mode === "vol") { last.b = l.b; last.secs += l.secs; last.via.push(l.a.name); }
    else merged.push({ ...l, via: [] });
  }
  // dernier bout à pied de quelques mètres (arrivée pile au point de vol) : inutile
  while (merged.length > 1 && merged[merged.length - 1].mode === "sol" && merged[merged.length - 1].secs < 12) merged.pop();
  if (merged.some((l) => l.mode === "foyer")) warnings.push("Pierre de foyer : vérifier qu'elle est rechargée (1 h).");
  if (merged.some((l) => l.mode === "sol" && l.estimated && l.secs > 600)) warnings.push("Long trajet au sol estimé à vol d'oiseau : vérifier le relief (montagnes, falaises) sur la carte.");
  const fmtPlace = (n) => { if (n.zone && n.x != null) return `${n.zone} ${n.x}, ${n.y}`; const z = toZone(n.cont, n.wx, n.wy, n.uimap); return z ? `${z.zone} ${z.x}, ${z.y}` : ""; };
  const steps = merged.map((l) => ({
    mode: l.mode, secs: Math.round(l.secs),
    from: { name: l.a.name, cont: l.a.cont, wx: l.a.wx, wy: l.a.wy, place: fmtPlace(l.a) },
    to: { name: l.b.name, cont: l.b.cont, wx: l.b.wx, wy: l.b.wy, place: fmtPlace(l.b) },
    pts: (typeof l.pts === "function" ? l.pts() : l.pts) || null, // tracé par les chemins (blocs du continent), pour la carte
    text: l.mode === "vol" ? `Prendre le vol à ${l.a.name} pour ${l.b.name}${l.via.length ? ` (correspondance${l.via.length > 1 ? "s" : ""} : ${l.via.join(", ")})` : ""}`
      : ["zeppelin", "bateau", "dirigeable", "tram"].includes(l.mode) ? `${l.line} : de ${l.a.name} à ${l.b.name}`
      : l.mode === "portail" ? `${l.line}`
      : l.mode === "foyer" ? `Pierre de foyer vers ${l.b.name}`
      : l.mode === "téléportation" ? `${l.spell}`
      : `${level >= 40 ? "À monture" : "À pied"} jusqu'à ${l.b.kind === "end" ? l.b.name : l.b.name} (${fmtPlace(l.b)})`,
  }));
  return { from, to, total: Math.round(best[end]), totalText: fmtTime(best[end]), steps, warnings };
}
export const fmtTime = (s) => (s < 90 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`);

// Auberge du lieu de rappel : l'aubergiste de la zone dont fait partie le lieu de la pierre de foyer
// Réseau de trajets d'un perso pour la flèche en jeu (guideplan.js -> Steps.lua S.Via) : mêmes points, liaisons et temps que route(),
// sans le départ, l'arrivée ni les marches (calculées en jeu : vol d'oiseau × 1,3 à la vitesse du perso).
// n : points { c, X, Y, n, k, i, t } (k : vol, quai, portail, auberge, tp ; i : île ; t : point de vol du jeu) ; e : liaisons [de, vers, secondes, mode, texte] (1 = 1er point)
export function network(d, { ground = true } = {}) {
  const { G } = dbs();
  const horde = d.faction ? d.faction === "Horde" : HORDE_RACES.has(d.raceFile);
  const known = knownTaxi(d);
  const ISLANDS = new Set([1438, 1457]);
  const nodes = [], edges = [];
  const r1 = (v) => Math.round(v * 10) / 10;
  const add = (c, wx, wy, n, k, uimap) => {
    const u = uimap || toZone(c, wx, wy)?.uimap;
    nodes.push({ c, X: r1(wx), Y: r1(wy), n, k, i: ISLANDS.has(Number(u)) ? 1 : undefined });
    return nodes.length;
  };
  const taxi = new Map();
  for (const t of G.prepare("SELECT * FROM taxi_node WHERE continent_id IN (0, 1) AND (flags & 1024) != 0").all()) {
    if (!(t.flags & (horde ? 2 : 1)) || /^(zz|Quest Path|Chemin de quête|Transport)/i.test(t.name)) continue;
    if (known && !known.has(t.id)) continue;
    taxi.set(t.id, add(t.continent_id, t.x, t.y, t.name.replace(/,.*$/, ""), "vol"));
    nodes[nodes.length - 1].t = t.id;
  }
  for (const p of G.prepare("SELECT from_node, to_node FROM taxi_path").all()) {
    const a = taxi.get(p.from_node), b = taxi.get(p.to_node);
    if (a == null || b == null) continue;
    const A = nodes[a - 1], B = nodes[b - 1];
    edges.push([a, b, Math.round((Math.hypot(A.X - B.X, A.Y - B.Y) * 1.15) / 30 + 8), "vol"]);
  }
  const areaName = (id) => (id ? G.prepare("SELECT name FROM area WHERE id = ?").get(id)?.name : null);
  const endName = (e) => areaName(e.area) || toZone(e.cont, e.wx, e.wy, e.uimap)?.zone || e.name;
  for (const t of TRANSPORTS.transports) {
    if ((t.faction === 1 && horde) || (t.faction === 2 && !horde)) continue;
    const [kindFr, dockFr, mode] = T_KIND[t.kind] || ["Transport", "Quai", "bateau"];
    const na = endName(t.a), nb = endName(t.b);
    const a = add(t.a.cont, t.a.wx, t.a.wy, `${dockFr}, ${na}`, "quai", t.a.uimap), b = add(t.b.cont, t.b.wx, t.b.wy, `${dockFr}, ${nb}`, "quai", t.b.uimap);
    const wait = (t.ab + t.ba + (t.waitA || 0) + (t.waitB || 0)) / 2;
    edges.push([a, b, Math.round(t.ab + wait), mode, `${kindFr} pour ${nb}`], [b, a, Math.round(t.ba + wait), mode, `${kindFr} pour ${na}`]);
  }
  const hasItem = (id) => Object.values(d.bags || {}).some((bg) => (bg?.items || []).some((it) => Number(it?.id) === Number(id)));
  for (const p of TRANSPORTS.portals) {
    if ((p.faction === 1 && horde) || (p.faction === 2 && !horde)) continue;
    if (p.race && p.race !== d.raceFile && !(p.race === "Skyborne" && /Skyborne/.test(d.raceFile || ""))) continue;
    if (p.item && !hasItem(p.item)) continue;
    const a = add(p.a.cont, p.a.wx, p.a.wy, p.npc ? p.npc : `Portail, ${endName(p.a)}`, "portail", p.a.uimap), b = add(p.b.cont, p.b.wx, p.b.wy, endName(p.b), "portail", p.b.uimap);
    edges.push([a, b, (p.seconds || 5) + 5, "portail", p.npc ? `Téléportation par ${p.npc}` : `Portail vers ${endName(p.b)}`]);
  }
  const inn = bindInn(d.bind, horde);
  const hs = inn ? add(inn.cont, inn.wx, inn.wy, d.bind, "auberge", inn.uimap) : undefined;
  const spells = new Set((d.spells || []).map((x) => x.name));
  const tp = [];
  for (const t of TELEPORTS) {
    if (!spells.has(t.spell)) continue;
    const r = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = ?").get(t.uimap);
    if (r) tp.push([add(r.map_id, (r.min_x + r.max_x) / 2, (r.min_y + r.max_y) / 2, t.spell.replace("Téléportation : ", ""), "tp", t.uimap), t.spell]);
  }
  // île de Teldrassil (avec Darnassus) : rectangle du monde, pour dire en jeu si un point est sur l'île
  const isle = G.prepare("SELECT * FROM uimap_area WHERE uimap_id = 1438").get();
  return { n: nodes, e: edges, hs, tp, isle: isle ? [isle.map_id, r1(isle.min_x), r1(isle.min_y), r1(isle.max_x), r1(isle.max_y)] : undefined, g: ground ? groundPairs(nodes, horde) : undefined };
}
// Vrais trajets au sol (cartes de marche : cols, tunnels, jamais à travers les montagnes) entre les points du réseau d'un même continent :
// à plat [a, b, mètres, …] (-1 = injoignable au sol ; b vers a n'est donné que s'il diffère : une falaise ne se passe que dans un sens). Gardé sur disque paire par paire : un point de vol découvert ne fait
// calculer que ses propres trajets.
const NETG = path.join(DATA_DIR, "pathing", "reseau");
const blkOf = (n) => [32 - n.Y / 533.33333, 32 - n.X / 533.33333];
const pairFile = (horde) => path.join(NETG, `paires-${horde ? "horde" : "alliance"}-${signature()}.json`);
// Trajets mesurés avec d'autres cartes ou un autre calcul : plus jamais lus, retirés une fois par lancement.
let trie = false;
function trieReseau() {
  if (trie) return;
  trie = true;
  try { for (const f of fs.readdirSync(NETG)) if (/^cibles-|^(paires|vers)-.*\.json$/.test(f) && (f.startsWith("cibles-") || !f.includes(signature()))) fs.rmSync(path.join(NETG, f), { force: true }); } catch { /* dossier absent */ }
}
const PAIRS = new Map(); // faction -> { "continent:X,Y>X,Y": mètres }
function pairsOf(horde) {
  if (!PAIRS.has(horde)) { let o = {}; try { o = JSON.parse(fs.readFileSync(pairFile(horde), "utf8")); } catch { /* premier calcul */ } PAIRS.set(horde, o && typeof o === "object" ? o : {}); }
  return PAIRS.get(horde);
}
const pairKey = (a, b) => `${a.c}:${Math.round(a.X)},${Math.round(a.Y)}>${Math.round(b.X)},${Math.round(b.Y)}`;
const voisins = (nodes, a) => nodes.filter((n, i) => i !== a && n.c === nodes[a].c && (n.i || 0) === (nodes[a].i || 0));
function measure(nodes, a, horde) { // trajets manquants du point a ; vrai s'il y a eu un calcul
  const P = pairsOf(horde), l = voisins(nodes, a).filter((n) => P[pairKey(nodes[a], n)] === undefined);
  if (!l.length || !hasPaths(nodes[a].c)) return false;
  let r = null;
  try { r = groundDists(nodes[a].c, blkOf(nodes[a]), l.map(blkOf), { horde }); } catch { r = null; }
  if (r) l.forEach((n, k) => { P[pairKey(nodes[a], n)] = r[k].yards < Infinity ? Math.round(r[k].yards) : -1; });
  return !!r;
}
function savePairs(horde) { try { fs.mkdirSync(NETG, { recursive: true }); saveFile(pairFile(horde), JSON.stringify(pairsOf(horde))); trieReseau(); } catch { /* recalculé la prochaine fois */ } }
function groundPairs(nodes, horde) {
  const P = pairsOf(horde), out = [];
  let neuf = false;
  for (let a = 0; a < nodes.length; a++) if (measure(nodes, a, horde)) neuf = true;
  for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
    if (nodes[b].c !== nodes[a].c || (nodes[b].i || 0) !== (nodes[a].i || 0)) continue;
    const m = P[pairKey(nodes[a], nodes[b])], r = P[pairKey(nodes[b], nodes[a])];
    if (m !== undefined) out.push(a + 1, b + 1, m);
    if (r !== undefined && r !== m) out.push(b + 1, a + 1, r);
  }
  if (neuf) savePairs(horde);
  return out;
}
// À attendre avant network() : le premier calcul prend une minute, l'application garde la main entre deux points.
export async function groundReady(d) {
  const { n: nodes } = network(d, { ground: false }), horde = d.faction ? d.faction === "Horde" : HORDE_RACES.has(d.raceFile);
  let neuf = false;
  for (let a = 0; a < nodes.length; a++) if (measure(nodes, a, horde)) { neuf = true; await new Promise((ok) => setTimeout(ok, 20)); }
  if (neuf) savePairs(horde);
}
// Vrais trajets au sol des points du réseau vers la cible d'une étape, sur son continent : [point, mètres, …] (-1 = injoignable).
// Gardés sur disque par réseau (data\pathing\reseau\vers-<calcul>-<réseau>.json) : chaque cible n'est calculée qu'une fois.
const TGT = new Map();
let tgtFile = null, tgtDirty = 0;
function tgtLoad(net, horde) {
  const f = path.join(NETG, `vers-${signature()}-${crypto.createHash("sha1").update(JSON.stringify([net.n.map((n) => [n.c, n.X, n.Y]), horde ? 1 : 0])).digest("hex").slice(0, 16)}.json`);
  if (f === tgtFile) return;
  saveTargetCache();
  TGT.clear();
  tgtFile = f;
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(f, "utf8")))) TGT.set(k, v); } catch { /* premier calcul */ }
}
export function saveTargetCache() {
  if (!tgtFile || !tgtDirty) return;
  try { fs.mkdirSync(NETG, { recursive: true }); saveFile(tgtFile, JSON.stringify(Object.fromEntries(TGT))); tgtDirty = 0; } catch { /* au prochain coup */ }
}
export function targetGround(net, to, horde) {
  tgtLoad(net, horde);
  const k = [to.c, Math.round(to.X), Math.round(to.Y)].join(":");
  if (TGT.has(k)) return TGT.get(k) || undefined;
  let out;
  const idx = net.n.map((n, i) => i).filter((i) => net.n[i].c === to.c);
  if (idx.length && hasPaths(to.c)) {
    let r = null;
    try { r = groundDists(to.c, blkOf(to), idx.map((i) => blkOf(net.n[i])), { horde, rebours: true }); } catch { r = null; }
    if (r) out = idx.flatMap((i, j) => [i + 1, r[j].yards < Infinity ? Math.round(r[j].yards) : -1]);
  }
  TGT.set(k, out || null);
  if (++tgtDirty >= 10) saveTargetCache();
  return out;
}

// passages entre continents de la faction (bateaux, zeppelins, dirigeables), pour la flèche en jeu (guideplan.js)
export function crossings(horde) {
  const { G } = dbs();
  const name = (e) => (e.area ? G.prepare("SELECT name FROM area WHERE id = ?").get(e.area)?.name : null) || e.name;
  const end = (e) => ({ c: e.cont, X: Math.round(e.wx * 10) / 10, Y: Math.round(e.wy * 10) / 10, n: name(e) });
  return TRANSPORTS.transports.filter((t) => t.a.cont !== t.b.cont && t.faction & (horde ? 2 : 1)).map((t) => {
    const [k, d] = T_KIND[t.kind] || ["Transport", "Quai"];
    return { k, d, a: end(t.a), b: end(t.b), ab: t.ab, ba: t.ba, wa: t.waitA, wb: t.waitB };
  });
}
export const innOf = (bind, horde) => bindInn(bind, horde);
// lieu (area) → aubergiste, dans les zones qui en ont plusieurs : La Croisée, Cabestan, Camp Taurajo, Baie-du-Butin, Grom'gol
const AUBERGES = { 380: 3934, 392: 6791, 378: 7714, 35: 6807, 117: 5814 };
function bindInn(bind, horde) {
  if (!bind) return null;
  const { G } = dbs();
  const area = G.prepare("SELECT * FROM area WHERE name = ?").get(bind);
  if (!area) return null;
  const zones = [area.id, area.parent_id].filter(Boolean), auberges = [];
  for (const n of G.prepare("SELECT id, friendly, data FROM npc WHERE subname LIKE 'Aubergiste%'").all()) {
    if (n.friendly && !n.friendly.includes(horde ? "H" : "A")) continue;
    const sp = jparse(n.data)?.spawns || {};
    for (const z of zones) if (sp[z]?.[0]) { const w = toWorld({ area: z, x: sp[z][0][0], y: sp[z][0][1] }); if (w) auberges.push({ ...w, npc: n.id }); break; }
  }
  if (auberges.length < 2) return auberges[0] || null;
  // plusieurs auberges dans la zone : celle du lieu nommé, connue ou repérée par son point de vol. Lieu inconnu : pas de pierre proposée.
  const sue = auberges.find((w) => w.npc === AUBERGES[area.id]);
  if (sue) return sue;
  const vol = G.prepare("SELECT continent_id c, x, y FROM taxi_node WHERE name = ?1 OR name LIKE ?1 || ',%'").get(bind);
  if (!vol) return null;
  const loin = (w) => (w.cont === vol.c ? Math.hypot(w.wx - vol.x, w.wy - vol.y) : Infinity);
  const la = auberges.sort((a, b) => loin(a) - loin(b))[0];
  return loin(la) < 500 ? la : null;
}

// ---------------------------------------------------------------- plan d'une quête : où la prendre, la faire, la rendre
export function questPlan(charKey, questID) {
  const { G, P } = dbs();
  const q = G.prepare("SELECT id, name, level, data FROM quest WHERE id = ?").get(Number(questID));
  const qd = jparse(q?.data) || {};
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  const inLog = (d.quests || []).find((x) => x.id === Number(questID));
  const title = q?.name || inLog?.title || `Quête ${questID}`;
  const pts = (list, kind, label, npc) => list.map((p) => ({ ...p, kind, label, ...(npc ? { npc } : {}) })); // zone et % d'origine (Questie) gardés
  const named = (table, id) => G.prepare(`SELECT name FROM ${table} WHERE id = ?`).get(id)?.name || `#${id}`;
  const take = [], doit = [], ret = [];
  const [sNpc, sObj] = byQ(qd.startedBy);
  for (const id of sNpc || []) take.push(...pts(npcPoints(id).slice(0, 2), "prendre", named("npc", id), id));
  for (const id of sObj || []) take.push(...pts(objPoints(id).slice(0, 2), "prendre", named("object", id)));
  const [creatures, objects, items] = questObjectives(qd.objectives);
  for (const [id] of (creatures || []).filter(Array.isArray)) doit.push(...pts(npcPoints(id).slice(0, 40), "faire", named("npc", id)));
  for (const [id] of (objects || []).filter(Array.isArray)) doit.push(...pts(objPoints(id).slice(0, 40), "faire", named("object", id)));
  for (const [id] of (items || []).filter(Array.isArray)) {
    const it = jparse(G.prepare("SELECT data FROM item WHERE id = ?").get(id)?.data) || {};
    for (const n of (it.npcDrops || []).slice(0, 6)) doit.push(...pts(npcPoints(n).slice(0, 20), "faire", `${named("npc", n)} (butin : ${named("item", id)})`));
    for (const o of (it.objectDrops || []).slice(0, 6)) doit.push(...pts(objPoints(o).slice(0, 20), "faire", `${named("object", o)} (${named("item", id)})`));
  }
  const [eNpc, eObj] = byQ(qd.finishedBy);
  for (const id of eNpc || []) ret.push(...pts(npcPoints(id).slice(0, 2), "rendre", named("npc", id), id));
  for (const id of eObj || []) ret.push(...pts(objPoints(id).slice(0, 2), "rendre", named("object", id)));
  // prochaine étape pour ce perso
  const finies = Array.isArray(d.completedQuests) ? d.completedQuests : Object.values(d.completedQuests || {});
  const rendue = !inLog && !(Number(qd.specialFlags) & 1) && finies.some((x) => Number(x) === Number(questID)); // 1 : quête répétable
  const status = rendue ? "rendue" : !inLog ? "à prendre" : inLog.complete ? "à rendre" : "en cours";
  const next = rendue ? null : status === "à prendre" ? "prendre" : status === "à rendre" ? "rendre" : "faire";
  return { id: Number(questID), title, level: q?.level ?? inLog?.level ?? null, req: qd.requiredLevel || null, status, next, take, doit, ret,
    objectives: inLog?.objectives?.map((o) => o.text) || null, known: !!q };
}

// Point d'arrivée de l'étape : le point de l'étape le plus proche du perso (pour « faire » : centre du groupe le plus proche)
export function stepTarget(plan, from) {
  const list = plan[{ prendre: "take", faire: "doit", rendre: "ret" }[plan.next]] || [];
  if (!list.length) return null;
  const same = list.filter((p) => !from || p.cont === from.cont);
  const pool = same.length ? same : list;
  const near = from ? pool.slice().sort((a, b) => dist(a, from) - dist(b, from))[0] : pool[0];
  if (plan.next !== "faire") return near;
  const cluster = pool.filter((p) => p.label === near.label && dist(p, near) < 400);
  // une vraie apparition, celle du milieu du groupe : la moyenne seule tombe parfois dans un mur ou un ravin
  const milieu = { wx: cluster.reduce((s, p) => s + p.wx, 0) / cluster.length, wy: cluster.reduce((s, p) => s + p.wy, 0) / cluster.length };
  return { ...cluster.sort((a, b) => Math.hypot(a.wx - milieu.wx, a.wy - milieu.wy) - Math.hypot(b.wx - milieu.wx, b.wy - milieu.wy))[0] };
}

// ---------------------------------------------------------------- ce que la carte du Conseiller affiche
// demande : { quete?: id, lieu?: { zone (nom ou ID de carte), x, y, nom }, itineraire?: bool (défaut vrai) }
export function mapPlan(charKey, req = {}) {
  const { G, P } = dbs();
  const d = jparse(P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  // position : celle donnée par l'app (en direct), sinon la liaison en direct récente (data\live.json), sinon le dernier /reload
  const live = req.depuis ? null : liveState(charKey, d);
  const me = req.depuis ? toWorld(req.depuis)
    : live ? toWorld({ uimap: live.mapID, x: live.x, y: live.y })
    : d.position?.mapID ? toWorld({ uimap: d.position.mapID, x: d.position.x, y: d.position.y }) : null;
  const out = { me, points: [], route: null, quest: null, warnings: [] };
  let target = null;
  if (req.quete) {
    const plan = questPlan(charKey, req.quete);
    if (live && live.quest === Number(req.quete) && live.questDone) req = { ...req, termine: true }; // liaison en direct
    if (req.termine && plan.next && plan.next !== "rendre") { plan.next = "rendre"; plan.status = "à rendre"; } // vu terminé en direct
    out.quest = { id: plan.id, title: plan.title, level: plan.level, req: plan.req, status: plan.status, next: plan.next, objectives: plan.objectives };
    out.points.push(...plan.take, ...plan.doit, ...plan.ret);
    target = stepTarget(plan, me);
    if (!out.points.length) out.warnings.push("Quête absente de la base (probablement propre à Forever) : pas de position connue.");
  }
  if (req.lieu) {
    let uimap = Number(req.lieu.zone) || null;
    if (!uimap && req.lieu.zone) uimap = zoneByName(req.lieu.zone);
    const p = uimap && toWorld({ uimap, x: Number(req.lieu.x), y: Number(req.lieu.y) });
    if (p) { target = { ...p, kind: "lieu", label: req.lieu.nom || "Ici" }; out.points.push(target); }
    else out.warnings.push(`Lieu introuvable : ${req.lieu.zone} ${req.lieu.x}, ${req.lieu.y}`);
  }
  // récolte : nœuds de minerai ou d'herbe de la meilleure zone (ou de la zone demandée), trajet vers le plus proche
  if (req.noeuds) {
    const g = gatherPoints(charKey, req.noeuds);
    out.gather = { prof: g.plan.prof, skill: g.plan.skill, zone: g.zone?.zone, chosen: g.plan.chosen, zones: g.plan.zones?.slice(0, 5), note: g.plan.note, error: g.plan.error };
    out.points.push(...g.points);
    if (g.points.length && !target) {
      const near = me ? g.points.slice().sort((a, b) => Math.hypot(a.wx - me.wx, a.wy - me.wy) - Math.hypot(b.wx - me.wx, b.wy - me.wy))[0] : g.points[0];
      target = { ...near, kind: "lieu", label: `${near.label} (${g.zone.zone})` };
    }
  }
  if (target && me && req.itineraire !== false) {
    out.route = route(charKey, me, { ...target, name: target.label });
    if (out.route?.warnings) out.warnings.push(...out.route.warnings);
  }
  out.target = target;
  return out;
}

// Liaison en direct (écrite par l'app dans data\live.json) : récente (< 1 min) et de ce perso, reconnu par son empreinte (page 8 de
// l'addon, même calcul que liveHash). Addon d'avant : classe et niveau, si aucun autre personnage ne correspond.
const empreinte = (s) => { let h = 7; for (const b of Buffer.from(String(s))) h = (h * 31 + b) % 16777213; return h; };
function liveState(charKey, d) {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "live.json"), "utf8"));
    if (Date.now() - (s.savedAt || 0) > 60000 || s.x == null) return null;
    const qui = s.pages?.[8]?.who;
    if (qui) return qui === empreinte(charKey) ? s : null;
    if (s.identite) return null; // personnage pas encore annoncé par l'addon
    const pareil = (x) => !(x.classFile && s.classFile && s.classFile !== x.classFile) && !(x.level && Math.abs((s.level || 0) - x.level) > 1);
    if (!pareil(d)) return null;
    return dbs().P.prepare("SELECT data FROM character WHERE key != ?").all(charKey).some((r) => pareil(jparse(r.data) || {})) ? null : s;
  } catch { return null; }
}

// Position du perso dans le repère monde (en direct si la liaison est récente, sinon au dernier /reload)
export function playerWorld(charKey) {
  const d = jparse(dbs().P.prepare("SELECT data FROM character WHERE key = ?").get(charKey)?.data) || {};
  const live = liveState(charKey, d);
  return live ? toWorld({ uimap: live.mapID, x: live.x, y: live.y })
    : d.position?.mapID ? toWorld({ uimap: d.position.mapID, x: d.position.x, y: d.position.y }) : null;
}

// Zone par son nom, tolérant : apostrophes typographiques (la base écrit « Maleterres de l’ouest »), majuscules, _ des liens,
// accents. D'abord le nom exact, puis une zone (type 3) qui le contient.
const normZone = (s) => String(s || "").replace(/_/g, " ").replace(/[’‘`´]/g, "'").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
let ZONES = null;
export function zoneByName(name) {
  if (!ZONES) ZONES = dbs().G.prepare("SELECT id, name, type FROM uimap").all().map((r) => ({ ...r, n: normZone(r.name) }));
  const q = normZone(name);
  if (!q) return null;
  return (ZONES.find((z) => z.n === q && z.type === 3) || ZONES.find((z) => z.n === q) || ZONES.find((z) => z.type === 3 && z.n.includes(q)) || ZONES.find((z) => z.type === 3 && q.includes(z.n)))?.id ?? null;
}
