// Deux factions, deux hôtels des ventes : chacun son prix. Courrier contre remboursement : pas encore à soi. Persos inventés.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { TMP, cleanup } from "./env.mjs";

process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow-deux-camps");
fs.mkdirSync(process.env.BIGITOOLS_WOW_DIR, { recursive: true });
const { openPlayerDB } = await import("../src/db.js");
const ID = 10620, lien = `|cffffffff|Hitem:${ID}::::::::38:::::|h[Minerai de thorium]|h|r`, db = openPlayerDB(), heure = Math.floor(Date.now() / 1000);
const jour = Math.floor((Date.now() - Date.UTC(2020, 0, 1)) / 86400e3) - 1;
for (const [cle, camp, n, prix, courrier] of [["Rouge-Essai", "Horde", 1, 10000, [{ sender: "X", cod: 50000, items: [{ link: lien, count: 7 }] }, { sender: "Y", cod: 0, items: [{ link: lien, count: 2 }] }]], ["Bleu-Essai", "Alliance", 1, 100000, []]]) {
  db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(cle, cle.split("-")[0], "Essai", "Guerrier", "Humain", camp, 38, heure,
    JSON.stringify({ class: "Guerrier", classFile: "WARRIOR", level: 38, faction: camp, quests: [], skills: [], professions: {}, reputations: [], ts: { identity: heure, bags: heure, mail: heure }, bags: { 0: { size: 16, items: { 1: { link: lien, count: n } } } }, mail: courrier }));
  db.prepare("INSERT OR REPLACE INTO ah_latest (ah, item_key, item_id, price, last_day) VALUES (?,?,?,?,?)").run(`PvP ${camp}`, String(ID), ID, prix, jour);
  db.prepare("INSERT OR REPLACE INTO ah_price (ah, item_key, item_id, day, low, high, available) VALUES (?,?,?,?,?,?,?)").run(`PvP ${camp}`, String(ID), ID, jour, prix, prix, 5);
}
db.close();
const [INV, MK] = await Promise.all(["inventory", "market"].map((m) => import(`../src/${m}.js`)));
after(cleanup);

test("vendre mon stock : un prix par hôtel des ventes", () => {
  const l = MK.stockToSell().rows.filter((r) => r.id === ID);
  assert.deepEqual(l.map((r) => [r.market, r.count, r.price]).sort(), [["PvP Alliance", 1, 100000], ["PvP Horde", 3, 10000]]);
});
test("courrier contre remboursement : ni compté ni valorisé", () => {
  const n = (INV.accountHoldings().get(ID) || []).filter((h) => h.char === "Rouge-Essai").reduce((s, h) => s + h.count, 0);
  assert.equal(n, 3);
});
