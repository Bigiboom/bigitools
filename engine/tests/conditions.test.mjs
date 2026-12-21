// Conditions des guides, une par une, dans les deux sens (vraie / fausse). Ajouté le 18/12/2026 après le test de solidité :
// la moitié des bugs glissés dans ces conditions passaient sans qu'aucun test ne les voie (docs/MUTANTS.md).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { loadChars, cleanup } from "./env.mjs";

await loadChars();
const sim = await import("./sim/joueur.mjs");
const E = await import("../src/guides.js");
const { psWhen, charState, shown, xpReached } = E.__test;
after(cleanup);

// numéros de quête qui n’existent pas dans le jeu (une vraie chaîne de quêtes fausserait le test : la suite prouve la quête d’avant rendue)
// perso de test : niveau 30, 5 po, réputation Orgrimmar 6 (Honoré), pierre liée à Orgrimmar, une quête en cours et une rendue
const p = new sim.Joueur({ key: "Cond", faction: "Horde", race: "Orc", cls: "WARRIOR", level: 30 });
p.char.money = 50000; p.live.money = 50000;
p.char.reputations = [{ id: 76, reaction: 6 }];
p.char.bind = "Orgrimmar";
p.char.quests = [{ id: 990001, complete: true, objectives: [{ have: 1, need: 1, done: true }] }, { id: 990002, complete: false, objectives: [{ have: 0, need: 3, done: false }] }];
p.char.completedQuests = [990003];
p.char.bags[0].items = [{ id: 6948, count: 1, slot: 1 }, { id: 2589, count: 20, slot: 2 }];
p.save();
const C = () => charState("Cond", { level: 30, money: 50000, xpFrac: 0.5 });
const G = sim.loadGuide("h--1-6-durotar");

test("Polestar « niveau » : >= <= > < =, dans les deux sens", () => {
  const c = C();
  for (const [op, n, want] of [[">=", 30, true], [">=", 31, false], ["<=", 30, true], ["<=", 29, false], [">", 29, true], [">", 30, false], ["<", 31, true], ["<", 30, false], ["=", 30, true], ["=", 31, false]])
    assert.equal(psWhen({ k: "level", op, n }, c, G), want, `niveau 30 ${op} ${n}`);
});

test("Polestar « argent »", () => {
  const c = C();
  assert.equal(psWhen({ k: "money", op: ">=", n: 50000 }, c, G), true);
  assert.equal(psWhen({ k: "money", op: ">=", n: 50001 }, c, G), false);
  assert.equal(psWhen({ k: "money", op: "<", n: 50000 }, c, G), false);
});

test("Polestar : quêtes en cours, terminées, rendues, disponibles", () => {
  const c = C();
  assert.equal(psWhen({ k: "onquest", q: [990002] }, c, G), true);
  assert.equal(psWhen({ k: "onquest", q: [990003] }, c, G), false);
  assert.equal(psWhen({ k: "complete", q: [990001] }, c, G), true);
  assert.equal(psWhen({ k: "complete", q: [990002] }, c, G), false);
  assert.equal(psWhen({ k: "turnedin", q: [990003] }, c, G), true);
  assert.equal(psWhen({ k: "turnedin", q: [990001] }, c, G), false);
  assert.equal(psWhen({ k: "available", q: [990004], minLevel: 30 }, c, G), true);
  assert.equal(psWhen({ k: "available", q: [990004], minLevel: 31 }, c, G), false);
  assert.equal(psWhen({ k: "available", q: [990003] }, c, G), false);
});

test("Polestar : objet en sac, réputation, pierre de foyer liée", () => {
  const c = C();
  assert.equal(psWhen({ k: "has", item: 2589, n: 20 }, c, G), true);
  assert.equal(psWhen({ k: "has", item: 2589, n: 21 }, c, G), false);
  assert.equal(psWhen({ k: "rep", faction: 76, standing: 6 }, c, G), true);
  assert.equal(psWhen({ k: "rep", faction: 76, standing: 7 }, c, G), false);
  assert.equal(psWhen({ k: "rep", faction: 530, standing: 4 }, c, G), false);
});

test("Polestar : recharge de la pierre de foyer (1 h) et conditions inconnues", () => {
  const c = C();
  c.s.hsAt = Date.now() - 10 * 60e3;
  assert.equal(psWhen({ k: "cooldown", item: 6948 }, c, G), true, "utilisée il y a 10 min : en recharge");
  c.s.hsAt = Date.now() - 2 * 3600e3;
  assert.equal(psWhen({ k: "cooldown", item: 6948 }, c, G), false, "il y a 2 h : prête");
  assert.equal(psWhen({ k: "buff", spell: 1 }, c, G), null, "inconnu = on ne sait pas (jamais de saut)");
  assert.equal(psWhen({ k: "dungeon" }, c, G), null);
});

test("Polestar « repère fait » : validé, ou passé parce que derrière toi", () => {
  const c = C();
  const g = { id: "g", steps: [{ label: "A" }, { label: "B" }] };
  c.behindDone = new Set();
  assert.equal(psWhen({ k: "done", label: "B" }, c, g), false);
  c.behindDone.add(1);
  assert.equal(psWhen({ k: "done", label: "B" }, c, g), true);
  assert.equal(psWhen({ k: "done", label: "Z" }, c, g), false, "repère inconnu");
  const c2 = C(); c2.behindDone = new Set(); c2.s.completed.add("g:0");
  assert.equal(psWhen({ k: "done", label: "A" }, c2, g), true);
});

test("RestedXP « passe si » : niveau max, argent, réputation, quêtes", () => {
  const c = C();
  const st = (actions) => ({ cond: [], actions, tags: {}, gotos: [] });
  assert.equal(shown(st([{ t: "maxlevel", level: 29 }]), c, G), "skip", "niveau 30 > max 29");
  assert.equal(shown(st([{ t: "maxlevel", level: 30 }]), c, G), true);
  assert.equal(shown(st([{ t: "money", op: "<", gold: 6 }]), c, G), "skip", "5 po < 6 po : passe");
  assert.equal(shown(st([{ t: "money", op: "<", gold: 5 }]), c, G), true);
  assert.equal(shown(st([{ t: "reputation", faction: 76, standing: 6 }]), c, G), "skip");
  assert.equal(shown(st([{ t: "reputation", faction: 76, standing: 7 }]), c, G), true);
  assert.equal(shown(st([{ t: "isOnQuest", ids: [990002] }]), c, G), true);
  assert.equal(shown(st([{ t: "isOnQuest", ids: [990009] }]), c, G), false);
  assert.equal(shown(st([{ t: "isQuestTurnedIn", ids: [990003] }]), c, G), true);
  assert.equal(shown(st([{ t: "isQuestTurnedIn", ids: [990001] }]), c, G), false);
  assert.equal(shown(st([{ t: "isQuestComplete", ids: [990001] }]), c, G), true);
  assert.equal(shown(st([{ t: "isQuestComplete", ids: [990002] }]), c, G), false);
  assert.equal(shown(st([{ t: "itemcount", item: 2589, count: 20 }]), c, G), true);
  assert.equal(shown(st([{ t: "itemcount", item: 2589, count: 21 }]), c, G), false);
  assert.equal(shown(st([{ t: "itemcount", item: 2589, count: 21, op: "<" }]), c, G), true);
});

test("Niveau atteint (xpReached) : niveau, fraction, points, « à N XP du niveau suivant »", () => {
  const c = C(); // niveau 30, 50 % (charState lit le direct : xpFrac 0.5)
  assert.equal(xpReached(c, { level: 30 }), true);
  assert.equal(xpReached(c, { level: 31 }), false);
  assert.equal(xpReached(c, { level: 30, xp: 0.4 }), true);
  assert.equal(xpReached(c, { level: 30, xp: 0.6 }), false);
  assert.equal(xpReached(c, { level: 29, xp: 0.9 }), true, "niveau au-dessus");
});
