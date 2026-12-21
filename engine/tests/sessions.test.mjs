// Journal de tes parties : le direct écrit bien les quêtes prises / rendues, et l'analyseur repère les écarts.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadChars, cleanup } from "./env.mjs";

await loadChars();
const LO = await import("../src/liveoverlay.js");
const SL = await import("../src/sessionlog.js");
const R = await import("./rejouer-sessions.mjs");
after(cleanup);

test("Le direct note les quêtes prises et rendues dans le journal de session", () => {
  const before = R.readSessions(SL.SESSIONS_DIR).length;
  LO.liveOverlay({ key: "Testeur-Alpha", level: 57, classFile: "MAGE", quests: [{ id: 99901, done: false, obj: [[0, 1]] }], turned: [99902] });
  const evs = R.readSessions(SL.SESSIONS_DIR).slice(before);
  assert.ok(evs.some((e) => e.kind === "prise" && e.quest === 99901), JSON.stringify(evs));
  assert.ok(evs.some((e) => e.kind === "rendue" && e.quest === 99902), JSON.stringify(evs));
});

test("L'analyseur repère : quête du guide rendue sans être montrée, quête déjà rendue encore montrée", async () => {
  const t0 = Date.now();
  // Hyjal : 96830 est prise à l'étape 7 du guide ; le guide montrait l'étape 0 (intro) -> écart
  const evs = [
    { t: t0, key: "K", kind: "affiche", guide: "ps-50-60-mount-hyjal", step: 0, lines: [{ text: "Prendre le vol pour Everlook", quest: null, act: "fly" }] },
    { t: t0 + 1000, key: "K", kind: "prise", quest: 96830 },
    { t: t0 + 2000, key: "K", kind: "rendue", quest: 92612 },
    { t: t0 + 60000, key: "K", kind: "affiche", guide: "ps-50-60-mount-hyjal", step: 51, lines: [{ text: "Rendre « De l'aide de Reflet-de-Lune »", quest: 92612, act: "turnin" }] },
  ];
  const res = await R.analyse(evs);
  assert.ok(res.some((r) => r.kind === "prise-pas-montree" && r.quest === 96830), JSON.stringify(res));
  assert.ok(res.some((r) => r.kind === "montre-deja-rendue" && r.quest === 92612), JSON.stringify(res));
});

test("Pas d'écart quand le guide montrait bien la quête", async () => {
  const t0 = Date.now();
  const res = await R.analyse([
    { t: t0, key: "K", kind: "affiche", guide: "ps-50-60-mount-hyjal", step: 51, lines: [{ text: "Rendre « De l'aide de Reflet-de-Lune »", quest: 92612, act: "turnin" }] },
    { t: t0 + 5000, key: "K", kind: "rendue", quest: 92612 },
  ]);
  assert.deepEqual(res, []);
});
