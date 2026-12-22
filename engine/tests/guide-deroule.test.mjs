// Scénarios de l'onglet Guide (suite) : un déroulé par défaut corrigé.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { loadChars, cleanup } from "./env.mjs";

await loadChars();
const sim = await import("./sim/joueur.mjs");
const E = await import("../src/guides.js");
after(cleanup);

// Le guide d'Hyjal envoie à Reflet-de-Lune (étapes 49-51) : en sortant d'Hyjal, l'intro « Prends le vol pour Everlook » (cachée par
// sa condition « pas dans Hyjal », jamais validée) revenait à l'écran. Une étape sans quête derrière la progression ne revient plus.
test("Hyjal : l'intro ne revient pas quand le guide envoie hors d'Hyjal", async () => {
  const p = new sim.Joueur({ key: "Hy", faction: "Horde", race: "Scourge", cls: "MAGE", level: 58 });
  E.guideStart({ key: "Hy", guide: "ps-50-60-mount-hyjal" });
  E.guideGoto({ key: "Hy", step: 49 }); // étapes 0 à 48 derrière lui
  p.char.position = { mapID: 1450, x: 50, y: 40 }; p.save(); p.toCapital(); // à Reflet-de-Lune
  p.char.position = { mapID: 1450, x: 50, y: 40 }; p.save();
  p.live.mapID = 1450;
  const r = await p.state();
  assert.ok(r.step >= 49, `étape ${r.step} : ${r.lines.map((l) => l.text).join(" | ")}`);
  assert.doesNotMatch(r.lines.map((l) => l.text).join(" "), /Everlook|Long-Guet/);
});

// Étape de vol : le joueur reste au maître de vol, s'envole, atterrit ailleurs -> l'étape passe (aussi en fin de guide).
for (const [id, step, dest] of [["a--39-40-alterac-arathi", 246, 1437], ["a--40-41-desolace", 47, null]]) {
  test(`Vol validé après l'atterrissage : ${id} étape ${step}`, async () => {
    const key = `V${step}`;
    const p = new sim.Joueur({ key, faction: "Alliance", race: "Human", cls: "WARRIOR", level: 41 });
    E.guideStart({ key, guide: id }); E.guideGoto({ key, step });
    let r = await p.state();
    assert.equal(r.step, step);
    p.pos = { cont: r.target.cont, bx: r.target.bx, by: r.target.by }; p.live.mapID = r.target.uimap;
    for (let k = 0; k < 3; k++) r = await p.state({ now: p.tick(5000) });
    assert.equal(r.step, step, "pas validée avant le départ");
    p.live.mapID = dest ?? undefined; p.pos = { ...p.pos, bx: p.pos.bx - 3 };
    for (let k = 0; k < 2; k++) r = await p.state({ now: p.tick(5000) });
    assert.ok(r.switched || r.finished || r.guideId !== id || r.step > step, `toujours à l'étape ${r.step}`);
  });
}

// « Utilise Bocal en céramique » restait seul affiché pour une quête que le joueur n'avait pas (Loch Modan, chasseur, étape 34).
test("Objet d'une quête absente du journal : pas d'« Utilise … » seul à l'écran", async () => {
  const p = new sim.Joueur({ key: "Lm", faction: "Alliance", race: "Dwarf", cls: "HUNTER", level: 12 });
  E.guideStart({ key: "Lm", guide: "a--11-13-loch-modan-hunter" });
  E.guideGoto({ key: "Lm", step: 34 });
  const r = await p.state();
  assert.doesNotMatch(r.lines.map((l) => l.text).join(" | "), /Bocal en céramique/);
});

test("Détour vers des monstres : la destination porte leur nom, pas celui du marchand de l'étape", async () => {
  const P = (await import("../src/knowledge.js")).dbs().P, now = Math.floor(Date.now() / 1000);
  const d = { class: "Guerrier", classFile: "WARRIOR", raceFile: "Orc", race: "Orc", faction: "Horde", level: 1, money: 0, completedQuests: [4641], bags: {}, spells: [], skills: [], ts: {},
    quests: [{ id: 788, title: "La dent tranchante", level: 2, objectives: [{ type: "monster", text: "Sanglier tacheté : 0/10", have: 0, need: 10, done: false }] }], position: { mapID: 1411, x: 43, y: 69 } };
  P.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run("Testeur-Durotar", "Testeur", "Durotar", d.class, d.race, d.faction, 1, now, JSON.stringify(d));
  E.guideStart({ key: "Testeur-Durotar", guide: "h--1-6-durotar" });
  const s = await E.guideState({ key: "Testeur-Durotar" });
  assert.match(s.lines[0].text, /Sanglier tacheté/);
  assert.equal(s.target.label, "Sanglier tacheté");
  assert.equal(s.target.npc, undefined);
});

test("Objectif rattaché à un PNJ technique du jeu : texte de la quête, pas « DNT KILL CREDIT »", async () => {
  const p = new sim.Joueur({ key: "Zeph", faction: "Alliance", race: "Human", cls: "MAGE", level: 5 });
  const g = sim.loadGuide("ps-alliance-skyborne-01-zephras-isle");
  const step = g.steps.findIndex((s) => s.actions.some((a) => a.t === "complete" && a.quest === 92643));
  assert.ok(step > 0);
  p.char.quests.push({ id: 92643, title: "Le transfuge", level: 5, objectives: [] }); p.save();
  E.guideStart({ key: "Zeph", guide: g.id }); E.guideGoto({ key: "Zeph", step });
  const txt = JSON.stringify((await p.state()).lines);
  assert.doesNotMatch(txt, /DNT|KILL CREDIT/i);
});
