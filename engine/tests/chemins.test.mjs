// Itinéraires à pied de l'app (engine/src/nav3d.js) : murailles, étages, ascenseurs, montagnes, îles.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadChars, cleanup } from "./env.mjs";

await loadChars();
after(cleanup);
const P = await import("../src/pathing.js"), N = await import("../src/nav3d.js");
const B = P.worldToBlock;
const near = (pts, [x, y]) => Math.min(...pts.slice(1).map(([bx, by], i) => { const [ax, ay] = pts[i], vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - k * vx, y - ay - k * vy); })) * 533.33;
const GATE = [31.553, 28.5], MAGE = B(2443.6, -1582.83), QUARTIER = [31.77, 28.66], LIFTS = [[31.646, 29.009], [31.549, 29.105], [31.453, 29.007]];

test("cartes livrées : trois continents, sans rien lire dans le dossier du jeu", () => {
  for (const c of [0, 1, 2991]) assert.ok(P.hasPaths(c), `carte ${c}`);
  assert.equal(P.hasPaths(389), false, "donjon : pas de carte");
  assert.ok(!/WOW_DIR|paths\.js/.test(fs.readFileSync(new URL("../src/nav3d.js", import.meta.url), "utf8")));
  for (const f of ["LICENSE", "CREDITS.md"]) assert.ok(fs.existsSync(new URL(`../data/nav3d/${f}`, import.meta.url)), f);
});
test("Fossoyeuse (sous terre) : on sort par l'ascenseur et le portail, pas par la muraille", async () => {
  for (const [a, b] of [[QUARTIER, MAGE], [MAGE, QUARTIER]]) {
    const r = await P.walkPath(0, a, b, { horde: true });
    assert.ok(near(r.points, GATE) < 12, `portail à ${near(r.points, GATE).toFixed(0)} m du tracé`);
    assert.ok(LIFTS.some((l) => near(r.points, l) < 15), "par un des trois ascenseurs");
  }
});
test("déjà à Fossoyeuse, maître de vol de la ville : on ne sort pas", async () => {
  assert.ok(near((await P.walkPath(0, QUARTIER, B(1567.1, 266.4), { horde: true })).points, GATE) > 100);
});
test("Forgefer (sous la montagne) -> Kharanos : par la grande porte", async () => {
  const r = await P.walkPath(0, B(-4840, -1030), B(-5600, -480), { horde: false });
  assert.ok(near(r.points, B(-5035, -825)) < 60, `porte à ${near(r.points, B(-5035, -825)).toFixed(0)} m`);
});
const long = (c, a, b, horde = true) => P.groundDists(c, a, [b], { horde })[0];
test("longs trajets : contournent les montagnes, sans détour absurde", () => {
  assert.ok(near(long(1, B(6750, -4650), B(7990, -2575)).pts(), B(6890, -2300)) < 250, "Long-Guet -> Reflet-de-Lune : tunnel des Grumegueules");
  assert.ok(long(1, B(-1200, 30), B(-440, -2650)).yards < 4800, "Thunder Bluff -> la Croisée");
  assert.ok(long(0, B(-3793, -782), B(-3260, -2720), false).yards < 5000, "Paluns : port de Menethil -> l'est, par la route"); // 18 km avec l'ancien calcul
});
test("île de Zéphras", async () => {
  const r = await P.walkPath(2991, B(3295, 1914), B(3199, 2061), {});
  assert.ok(r && r.meters > 170 && r.meters < 600, `${r?.meters} m`);
});
test("pas d'escalier : terrain dégagé = presque une ligne droite", async () => {
  const a = [34.75, 28.1], b = [34.62, 28.32], r = await P.walkPath(0, a, b, {}), d = Math.hypot(a[0] - b[0], a[1] - b[1]) * 533.33;
  assert.ok(r.meters < d * 1.15, `${r.meters} m pour ${d.toFixed(0)} à vol d'oiseau`);
});
test("sans chemin à pied ou hors des cartes : rien n'est inventé", async () => {
  assert.equal(await P.walkPath(1, B(9945, 2600), B(8700, 950), { horde: false }), null, "Darnassus -> Rut'theran : portail");
  assert.equal(await P.walkPath(0, MAGE, B(90000, 90000), {}), null); assert.equal(await P.walkPath(389, MAGE, MAGE, {}), null);
  const l = P.groundDists(1, B(9945, 2600), [B(9950, 2500), B(8700, 950)], { horde: false });
  assert.ok(l[0].yards < 300); assert.equal(l[1].yards, Infinity); assert.equal(l[1].pts(), null); assert.equal(l[1].settle(), Infinity);
});
test("distances annoncées d'avance : celles des chemins tracés ensuite, à 8 % près", () => {
  for (const [c, a, b] of [[0, [1719, -818], [[-440, -580], [2443, -1582], [1595, 200]]], [1, [339, -4706], [[-450, -2650], [1600, -4400], [-2350, -1900]]]])
    for (const r of P.groundDists(c, B(...a), b.map((p) => B(...p)), { horde: true })) assert.ok(Math.abs(r.yards - r.settle()) < r.yards * .08 + 5, `${r.yards.toFixed(0)} annoncés, ${r.settle()} tracés`);
});
test("mémoire rendue après usage ; le calcul suivant repart, un trajet gardé se trace encore", async () => {
  const r = long(0, B(1719, -818), B(-440, -580)); assert.ok(P.pathsIdle(-1));
  await P.releasePaths(); assert.equal(P.pathsIdle(-1), false, "déjà rendue");
  const t = r.pts(); assert.ok(t.length > 5); assert.equal(r.pts(), t, "tracé une seule fois");
  const fin = P.releasePaths(); assert.ok(long(0, B(1719, -818), B(1595, 200)).yards > 1000, "demandé pendant le rendu"); await fin;
  assert.ok(long(0, B(1719, -818), B(1595, 200)).yards > 1000);
});
