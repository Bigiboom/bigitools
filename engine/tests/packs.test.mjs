// BigiTools seul : tout ce qui vient d'autres projets est embarqué ou téléchargé, aucun addon tiers lu.
import "./env.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const vide = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-test-"));
process.env.BIGITOOLS_WOW_DIR = vide;
process.env.BIGITOOLS_DATA = path.join(vide, "data");
process.env.BIGITOOLS_OFFLINE = "1";
const DJ = await import("../src/dungeon-journal.js"), P = await import("../src/packs.js"), M = await import("../src/dungeonmaps.js");

test("donjons : quêtes, boss et butin sans addon", () => {
  const j = DJ.journal();
  assert.ok(Object.keys(j.pages).length >= 40);
  assert.ok(DJ.pagesFor("The Deadmines")[0].bosses.some((b) => b.loot.length > 3));
  assert.ok(DJ.pagesFor("Onyxia's Lair").length, "raids compris");
});
test("copie en jeu : retenue seulement si plus récente que le relevé livré", () => {
  const page = { "The Deadmines": { quests: [{ id: 1 }], bosses: [{ name: "x", loot: [] }] } };
  fs.writeFileSync(DJ.JOURNAL_FILE, JSON.stringify({ version: "1.0.0", pages: page, chains: {} }));
  assert.ok(Object.keys(DJ.journal().pages).length > 1);
  fs.writeFileSync(DJ.JOURNAL_FILE, JSON.stringify({ version: "99.0.0", pages: page, chains: {}, t: 1 }));
  fs.utimesSync(DJ.JOURNAL_FILE, new Date(), new Date(Date.now() + 5000));
  assert.equal(Object.keys(DJ.journal().pages).length, 1);
});
test("plans absents et hors ligne : message, aucune erreur", async () => {
  assert.equal(P.packDir("journal"), null);
  assert.deepEqual(await P.refreshPack("journal"), { changed: false });
  assert.deepEqual(M.dungeonMaps().list, []);
});
test("plans : aucun chemin hors du dossier Media", () => {
  const A = "Interface\\\\AddOns\\\\ForeverDungeonJournal\\\\";
  assert.equal(P.mediaPath(A + "Media\\\\MapPatches\\\\TheDeadmines1_1.blp"), "Media/MapPatches/TheDeadmines1_1.blp");
  for (const p of ["Media\\\\..\\\\..\\\\secret.blp", "..\\\\x.blp", "Media\\\\C:\\\\x.blp", "Media/../../x.tga", "Core\\\\Journal.lua"]) assert.equal(P.mediaPath(A + p), null, p);
});
test("la copie de BigiTools passe avant l'addon installé", () => {
  const put = (d) => { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "QuestieDB_Forever.toc"), "## Version: 1\n"); };
  const addon = path.join(vide, "Interface", "AddOns", "QuestieDB"), own = path.join(vide, "data", "packs", "questiedb");
  put(addon); assert.equal(P.packDir("questiedb"), path.join(vide, "Interface", "AddOns", "QuestieDB"));
  put(own); assert.equal(path.resolve(P.packDir("questiedb")), own);
});
