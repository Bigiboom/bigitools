// Après une mise à jour de WoW, les anciens index restent à côté des nouveaux : seul le plus récent de chaque groupe doit être lu.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import Module, { createRequire } from "node:module";
test("fichiers du jeu : seul l'index le plus récent de chaque groupe est lu", async () => {
  const vrai = Module._load, rien = new Proxy(class {}, { get: (c, k) => (k in c ? c[k] : async () => {}) });
  Module._load = (nom, ...a) => (/^\.{1,2}\/(?!.*vendor)/.test(nom) ? rien : vrai(nom, ...a)); // seule la lecture du dossier est essayée ici
  let C; try { C = createRequire(import.meta.url).call(null, "../../vendor/wow.export/src/js/casc/casc-source-local.js"); } finally { Module._load = vrai; }
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "index-")), lus = [];
  for (const n of ["00000001a0.idx", "00000001a2.idx", "00000001a1.idx", "0A00000186.idx", "0a000000ff.idx", "0f0000017f.idx", "data.000", "shmem", "autre.idx"]) fs.writeFileSync(path.join(d, n), "");
  await C.prototype.loadIndexes.call({ storageDir: d, localIndexes: new Map(), parseIndex: async (f) => { lus.push(path.basename(f)); } });
  fs.rmSync(d, { recursive: true });
  assert.deepEqual(lus.sort(), ["00000001a2.idx", "0A00000186.idx", "0f0000017f.idx"]);
});
test("installeur : construction refusée si une bibliothèque du lecteur manque", async () => {
  const { exigeBibliotheques, REQUIS } = await import("../../app/outils/avant-paquet.mjs"), d = fs.mkdtempSync(path.join(os.tmpdir(), "biblio-")), racine = new URL(`file:///${d.replace(/\\/g, "/").replace(/^\//, "")}/`);
  for (const f of REQUIS) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), ""); }
  exigeBibliotheques(racine); fs.rmSync(path.join(d, REQUIS[0])); assert.throws(() => exigeBibliotheques(racine), /vue\.cjs\.js/); fs.rmSync(d, { recursive: true });
});
