// Itinéraire à pied : cas signalés par des joueurs. Cartes de navigation de Polestar (navgrid.js) lues sur ce PC ; sautés s'il n'y en a pas.
// 20/12/2026 : de Fossoyeuse à l'Âtre, le tracé sortait à travers la muraille, ignorait le chemin de terre et montait en escalier.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, loadChars, cleanup } from "./env.mjs";

await loadChars();
const P = await import("../src/pathing.js");
after(cleanup);
const { nav } = await import("../src/navgrid.js");
const skip = !(nav(0) && nav(1)) && "pas de cartes de navigation ici";
const skipT = !fs.existsSync(path.join(TMP, "pathing", "v2_0_31_28.bin")) && "pas de carte du terrain ici";
const LIFTS = [[31.646, 29.009], [31.549, 29.105], [31.453, 29.007]];
const B = (X, Y) => P.worldToBlock(X, Y);
const near = (pts, [x, y]) => Math.min(...pts.slice(1).map(([bx, by], i) => { const [ax, ay] = pts[i], vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - k * vx, y - ay - k * vy); })) * 533.33;
const GATE = [31.553, 28.5], MAGE = P.worldToBlock(2443.6, -1582.83), QUARTIER = [31.77, 28.66];

test("Fossoyeuse (sous terre) : on sort par l'ascenseur et le portail, pas par la muraille", { skip }, async () => {
  const r = await P.walkPath(0, QUARTIER, MAGE, { from: 1458, to: 1422 });
  assert.ok(near(r.points, GATE) < 5, `portail à ${near(r.points, GATE).toFixed(0)} m du tracé`);
  assert.ok(LIFTS.some((l) => near(r.points, l) < 15), "par un des trois ascenseurs");
  const back = await P.walkPath(0, MAGE, QUARTIER, { from: 1422, to: 1458 });
  assert.ok(near(back.points, GATE) < 5, "au retour aussi");
});
test("déjà à Fossoyeuse, maître de vol de la ville : on ne sort pas", { skip }, async () => {
  const r = await P.walkPath(0, QUARTIER, P.worldToBlock(1567.1, 266.4), { from: 1458, to: null });
  assert.ok(near(r.points, GATE) > 100, "ne passe pas par le portail");
});
test("dans les ruines, en surface : la muraille arrête, le portail laisse passer", { skip }, async () => {
  const r = await P.walkPath(0, [31.85, 28.65], [32.1, 28.45], {});
  assert.ok(near(r.points, GATE) < 12, `portail à ${near(r.points, GATE).toFixed(0)} m du tracé`);
});
test("Maleterres de l'Ouest : route puis chemin de terre vers l'Âtre", { skip }, async () => {
  const r = await P.walkPath(0, [31.553, 28.49], MAGE, {});
  assert.ok(r.roadShare >= 80, `${r.roadShare} % sur route ou sentier`);
  assert.ok(near(r.points, [30 + 1.4 + 960 / 256, 26 + 0.7 + 380 / 256]) < 25, "suit le chemin de terre");
});
test("Fossoyeuse vers l'ouest : par les égouts", { skip }, async () => {
  const r = await P.walkPath(0, QUARTIER, B(505, 1535), { from: 1458, to: 1421 });
  assert.ok(near(r.points, GATE) > 60, "pas par le portail");
  assert.ok(near(r.points, [30.78, 28.96]) < 60, "sort par le tunnel ouest");
});
test("Forgefer (sous la montagne) -> Kharanos : par la grande porte", { skip }, async () => {
  const r = await P.walkPath(0, B(-4840, -1030), B(-5600, -480), { from: 1455, to: 1426, horde: false });
  assert.ok(near(r.points, B(-5035, -825)) < 60, `porte à ${near(r.points, B(-5035, -825)).toFixed(0)} m`);
});
// longs voyages : le 20/12/2026 ils coupaient encore à travers les montagnes (Fossoyeuse -> Âtre annoncé 2 km au lieu de 3,4)
const long = (c, a, b, from, to) => P.groundDists(c, a, [b], { horde: true, maps: { from, to: [to] } })[0];
test("longs trajets : contournent les montagnes", { skip }, () => {
  assert.ok(long(0, QUARTIER, MAGE, 1458, 1422).settle() > 3000, "Fossoyeuse -> Âtre");
  const reflet = long(1, B(6750, -4650), B(7990, -2575), 1452, 1450);
  assert.ok(near(reflet.pts(), B(6890, -2300)) < 250, "Long-Guet -> Reflet-de-Lune : tunnel des Grumegueules");
});
test("long trajet : jamais d'escalade (Thunder Bluff -> la Croisée par la sortie de Mulgore, pas par la crête nord)", { skip }, () => {
  const r = long(1, B(-1200, 30), B(-440, -2650), 1456, 1413), pts = r.pts();
  assert.ok(near(pts, B(-2370, -900)) < 200, `sortie est à ${near(pts, B(-2370, -900)).toFixed(0)} m`);
  assert.ok(near(pts, B(-300, 60)) > 600, "pas par la crête");
});
test("île de Zéphras : ses cartes sont lues aussi", { skip: !nav(2991) && "pas de carte de l'île ici" }, async () => {
  const r = await P.walkPath(2991, B(3295, 1914), B(3199, 2061), { from: 2521, to: 2521 });
  assert.ok(r && r.meters > 170 && r.meters < 600, `${r?.meters} m`);
});
test("sans Polestar : le calcul de secours connaît la muraille et les sentiers", { skip: skipT }, async () => {
  const r = await P._terrainPath(0, QUARTIER, MAGE, { from: 1458, to: 1422 });
  assert.ok(near(r.points, GATE) < 5 && r.roadShare >= 80, `${r.roadShare} % sur route`);
});
test("pas d'escalier : terrain dégagé = ligne droite", { skip }, async () => {
  const a = [34.75, 28.1], b = [34.62, 28.32], r = await P.walkPath(0, a, b, {});
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]) * 533.33;
  assert.ok(r.points.length <= 8 && r.meters < d * 1.15, `${r.points.length} points, ${r.meters} m pour ${d.toFixed(0)} à vol d'oiseau`);
});
test("sentiers et murailles livrés avec l'app", () => {
  for (const c of [0, 1]) assert.ok(fs.statSync(new URL(`../data/trails-${c}.bin`, import.meta.url)).size > 5000);
});

// 21/12/2026 : flèche en jeu « à travers la map » depuis La Barricade. Le plan n'avait qu'un chemin depuis le spot de farm
// d'avant (à 751 m de lui) : la flèche filait tout droit. Arbre de tous les chemins vers la cible (navgrid.funnel).
test("arbre de chemins vers une cible : depuis La Barricade, une branche qui suit le chemin de l'app", { skip }, async () => {
  const f = P.funnelPath(0, MAGE, { horde: true, radius: 1200, spacing: 160, extra: [B(1873.1, -1552.7)] });
  assert.ok(f && f.length > 100, "arbre calculé");
  assert.ok(f.every((n, i) => n.p < i), "un parent toujours avant ses enfants");
  const [tx, ty] = [2443.6, -1582.83], me = [1719, -818], at = (i) => (i < 0 ? [tx, ty] : [f[i].x, f[i].y]);
  const dist = ([x, y], i) => { const [ax, ay] = at(i), [bx, by] = at(f[i].p), vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - k * vx, y - ay - k * vy); };
  let e = 0;
  f.forEach((_, i) => { if (dist(me, i) < dist(me, e)) e = i; });
  assert.ok(dist(me, e) < 30, `La Barricade à ${dist(me, e).toFixed(0)} m de l'arbre`);
  // la branche suivie depuis La Barricade (à partir du bout du tronçon le plus proche) : chaque point à moins de 40 m du chemin de l'app
  const app = await P.walkPath(0, B(...me), MAGE, { horde: true });
  const off = []; for (let i = f[e].p; i >= 0; i = f[i].p) { const b = B(f[i].x, f[i].y), m = near(app.points, b); if (m > 40) off.push(Math.round(m)); }
  assert.deepEqual(off, [], "branche fidèle au chemin de l'app");
});
