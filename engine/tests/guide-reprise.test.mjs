// Scénarios de l'onglet Guide : un par défaut corrigé.
// Lancer : npm test (dossier engine)
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { loadChars, showChar, cleanup } from "./env.mjs";

const HYJAL = "ps-50-60-mount-hyjal";
const MOONGLADE_MAP = 1450;
const INTRO = /Long-Guet|Everlook|Vizzie/i;

await loadChars();
const K = await import("../src/knowledge.js");
const TR = await import("../src/travel.js");
const GUIDES = await import("../src/guides.js");
const guidePos = (key) => { const w = TR.playerWorld(key); return w ? { cont: w.cont, bx: 32 - w.wy / 533.33333, by: 32 - w.wx / 533.33333 } : null; };
const state = (key) => GUIDES.guideState({ key, pos: guidePos(key), noRoute: true });
const texts = (st) => (st.lines || []).map((l) => l.text).join(" | ");
after(cleanup);

test("Guide de zone déjà bien entamé, lancé hors de la zone : pas d'intro, une étape d'Hyjal", async () => {
  GUIDES.guideStart({ key: "Testeur-Alpha", guide: HYJAL });
  const st = await state("Testeur-Alpha");
  assert.ok(!st.none && !st.finished, "le guide doit avoir une étape");
  assert.doesNotMatch(texts(st), INTRO, `étape ${st.step} : ${texts(st)}`);
  // ses quêtes d'Hyjal se suivent jusqu'à l'étape 48 ; la suite du guide : rendre « De l'aide de Reflet-de-Lune » (terminée dans
  // son journal) à Reflet-de-Lune. Ni l'intro, ni le point de vol de Jacinth (étape 13, quêtes déjà rendues) ne doivent bloquer.
  assert.equal(st.step, 51, `étape ${st.step} : ${texts(st)}`);
  assert.match(texts(st), /Rendre « De l.aide de Reflet-de-Lune »/);
  assert.equal(st.target?.uimap, MOONGLADE_MAP);
});

// Contre-épreuve : un perso qui n'a jamais rien fait à Hyjal garde l'intro (le chemin d'accès est utile).
test("Guide de zone jamais commencé, lancé hors de la zone : l'intro reste", async () => {
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(process.env.BIGITOOLS_DATA + "/bigitools.db");
  const r = db.prepare("SELECT data FROM character WHERE key = 'Testeur-Alpha'").get();
  const d = JSON.parse(r.data);
  d.completedQuests = []; d.quests = []; d.bind = "Orgrimmar";
  db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) SELECT 'Testeur-Neuf', name, realm, class, race, faction, level, updated, ? FROM character WHERE key = 'Testeur-Alpha'").run(JSON.stringify(d));
  db.close();
  GUIDES.guideStart({ key: "Testeur-Neuf", guide: HYJAL });
  const st = await state("Testeur-Neuf");
  assert.match(texts(st), INTRO, `étape ${st.step} : ${texts(st)}`);
});

test("Sans perso précisé : le perso affiché dans l'app, pas le dernier joué", () => {
  showChar("Testeur-Alpha");
  assert.equal(K.resolveChar(), "Testeur-Alpha");
  assert.equal(K.resolveChar("Beta"), "Testeur-Beta", "un perso nommé reste prioritaire");
});

// L'assistant ne pouvait pas placer le guide à l'étape N : « revenir » efface la progression, il ne déplace pas.
test("Aller à l'étape N : les étapes d'avant sont validées, l'étape N s'affiche", async () => {
  GUIDES.guideStart({ key: "Testeur-Neuf", guide: HYJAL });
  const before = await state("Testeur-Neuf");
  const target = before.step + 12;
  const r = GUIDES.guideGoto({ key: "Testeur-Neuf", step: target });
  assert.ok(r.ok, JSON.stringify(r));
  const st = await state("Testeur-Neuf");
  assert.ok(st.step >= target, `étape affichée ${st.step}, attendue >= ${target}`);
});
