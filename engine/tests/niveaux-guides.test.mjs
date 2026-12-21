// Niveaux annoncés des guides (20/12/2026 : « Marais des Chagrins, niv. 41-400 » dans l'onglet Guide, et conseillé jusqu'au niveau 60).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { loadChars, cleanup } from "./env.mjs";

await loadChars();
const E = await import("../src/guides.js");
after(cleanup);

test("tous les guides annoncent des niveaux possibles (1 à 60, dans l'ordre)", () => {
  const bad = E.catalog().filter((g) => (g.minLevel != null && !(g.minLevel >= 1 && g.minLevel <= 60)) || (g.maxLevel != null && !(g.maxLevel >= (g.minLevel ?? 1) && g.maxLevel <= 60)));
  assert.deepEqual(bad.map((g) => `${g.id} : ${g.minLevel}-${g.maxLevel}`), []);
});
test("Marais des Chagrins : niveau 41, dans la liste comme dans le titre", () => {
  for (const id of ["h--41-400-41-41-swamp-of-sorrows", "h-avec-donjons--41-400-41-41-swamp-of-sorrows"]) {
    const g = E.catalog().find((x) => x.id === id);
    assert.deepEqual([g.minLevel, g.maxLevel], [41, 41]);
    assert.match(E.__plan.titleOf(E.__plan.guide(id)), /\(niv\. 41-41\)$/);
  }
});
