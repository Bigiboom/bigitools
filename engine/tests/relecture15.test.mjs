// Défauts trouvés à la quinzième relecture (prix par lot, mode donjon, personnage pas encore relevé) : chaque essai échoue sur le code d'avant. Personnages inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { cleanup } from "./env.mjs"; after(cleanup);
const { openPlayerDB } = await import("../src/db.js"), { buildGameDB } = await import("../src/gamedata.js");
// base du jeu reconstruite avec le code du jour, avant toute lecture
await buildGameDB(() => {});
const [AC, DM, BIS, OB, KN, GD] = await Promise.all(["acces", "dungeonmode", "bis", "obtain", "knowledge", "gamedata"].map((m) => import(`../src/${m}.js`)));
const lit = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
{ const db = openPlayerDB(), pose = (n, d) => db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(`${n}-Essai`, n, "Essai", d.class ?? null, d.race ?? null, "Horde", d.level ?? null, 1, JSON.stringify({ name: n, faction: "Horde", quests: [], skills: [], professions: {}, completedQuests: [], bags: {}, ts: {}, ...d }));
  pose("Alpha", { class: "Mage", classFile: "MAGE", race: "Orc", level: 40 }); pose("Vide", {}); db.close(); }

test("marchand : prix à l'unité pour les calculs, prix du lot à l'affichage", () => {
  const { G } = KN.dbs(), p = (id) => G.prepare("SELECT buy_price p FROM item WHERE id = ?").get(id).p;
  assert.equal(p(3371), 4); assert.equal(p(2512), 0.05); assert.ok(GD.GAMEDATA_SCHEMA >= 7);
  assert.match(OB.howToGet(3371, "Alpha-Essai").sources.find((s) => s.type === "marchand").summary, /\(20 pc les 5\)/);
  assert.equal(KN.money(0.05), "1 pc"); assert.equal(KN.money(636.4), "6 pa 36 pc");
});
test("mode donjon : chaque instance qui a le bouton s'ouvre par son nom affiché", async () => {
  const l = AC.accessOverview().instances; for (const i of l) { assert.ok(i.donjon, i.nom); assert.equal((await DM.dungeonMode("Alpha-Essai", i.donjon)).error, undefined, i.nom); }
  assert.equal((await DM.dungeonMode("Alpha-Essai", "Bastion Krol'dok")).error, undefined); assert.match(lit("app/renderer/app.js"), /openDungeonMode\(i\.donjon\)/);
});
test("personnage pas encore relevé : message clair, rien d'« undefined »", async () => {
  for (const r of [await BIS.bisForChar("Vide-Essai"), await BIS.upgradesForChar("Vide-Essai")]) assert.match(r.error, /pas encore enregistré/);
  assert.doesNotMatch(KN.brief("Vide-Essai"), /undefined|null/); assert.match(KN.brief("Vide-Essai"), /pas encore relevé/);
});
test("capture en jeu sur un disque plein : le joueur est prévenu", () => {
  const s = lit("app/main.js"), f = s.slice(s.indexOf("const facts = decodeBar(mk)")); assert.match(f.slice(0, 400), /try \{[^\n]*writeFileSync[^\n]*\n\s*catch \{ send\("screen:plein"\)/);
});
