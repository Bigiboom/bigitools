// Distances groupées contre vrai tracé : elles décident entre marcher et prendre un vol. Cas relevés à l'audit du 27/12/2026.
import test from "node:test";
import assert from "node:assert/strict";
import * as N from "../src/nav3d.js";

const b = (p) => N.versBloc(...p);
// départ, cible, puis de quoi dépasser les six cibles qui faisaient passer le moteur en calcul approché
const CAS = [
  ["Sombrivage, Bosquet des anciens vers Aynasha", 1, false, [4999, 73], [4391, -67], [[4990, 60], [4980, 90], [5010, 70], [4950, 80], [4910, 78], [4830, 68], [4750, 58]]],
  // deux sols superposés : l'auberge du Fort cénarien était annoncée hors d'atteinte
  ["Silithus, auberge du Fort cénarien", 1, false, [-7144, 1378], [-6868, 722], [[-7100, 1370], [-6845, 724], [-6900, 800], [-7000, 1000], [-6950, 900], [-6848, 756], [-6860, 700]]],
];
for (const [nom, c, horde, de, vers, autres] of CAS) test(`distance groupée égale au tracé : ${nom}`, () => {
  assert.ok(N.pret(c), "cartes lisibles");
  const seul = N.chemin(c, b(de), b(vers), { horde }).meters, r = N.distances(c, b(de), [b(vers), ...autres.map(b)], { horde });
  assert.equal(r.length, autres.length + 1);
  assert.ok(Math.abs(r[0] - seul) < .25 * seul, `groupe ${Math.round(r[0])} m, tracé ${seul} m`);
});
test("distances : l'ordre des cibles proches et lointaines est gardé", () => {
  const de = [4999, 73], l = [[-7000, -3700], [4980, 90], [1600, -4400], [4750, 58]].map(b), r = N.distances(1, b(de), l, { horde: true });
  assert.ok(r[1] < 100 && r[3] < 500 && r[0] > 9000 && r[2] > 3000, JSON.stringify(r));
});
