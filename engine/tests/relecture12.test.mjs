// Défauts trouvés à la douzième relecture : chaque essai échoue sur le code d'avant la correction. Personnages, messages et prix inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path";
import { TMP, cleanup } from "./env.mjs"; after(cleanup);
const W = process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow12"), AH = path.join(W, "Interface/AddOns/TradeSkillMaster_AppHelper"), now = Math.floor(Date.now() / 1000), jour = Math.floor((Date.now() - Date.UTC(2020, 0, 1)) / 86400e3) - 1;
fs.mkdirSync(AH, { recursive: true }); fs.mkdirSync(path.join(W, "Logs"), { recursive: true });
const { openPlayerDB } = await import("../src/db.js"), { DatabaseSync } = await import("node:sqlite"), db = openPlayerDB();
const G = new DatabaseSync(path.join(TMP, "game.db"), { readOnly: true });
// trois objets vendables ; une recette dont un composant est vendu par un marchand
const [seule, gonflee, hausse] = [10620, 2589, 2592], lien = (i) => `|cff1eff00|Hitem:${i}::::::::38:::::|h[x]|h|r`;
const { recipes } = JSON.parse(JSON.stringify((await import("../src/professions.js")).recipesData()));
const pnj = (id) => { const r = G.prepare("SELECT buy_price p, data FROM item WHERE id = ?").get(id); return r?.p > 0 && (JSON.parse(r.data || "{}").vendors || []).length ? r.p : 0; };
const recette = recipes.find((r) => r.creates && r.reagents.length > 1 && r.reagents.some((x) => pnj(x.id)) && r.reagents.some((x) => !pnj(x.id)) && r.reagents.every((x) => ![seule, gonflee, hausse].includes(x.id)));
const fil = recette.reagents.find((x) => pnj(x.id));
const L = (k, s, f, rows) => `select(2, ...).LoadData("${k}","${s}",[[return {downloadTime=${now},fields={${f.map((x) => `"${x}"`).join(",")}},data={${rows.map((r) => `{${r.map((v, i) => (i ? v.toString(32) : v)).join(",")}}`).join(",")}}}]])\n`;
fs.writeFileSync(path.join(AH, "AppData.lua"), L("AUCTIONDB_NON_COMMODITY_DATA", "PvP-Horde", ["itemString", "minBuyout", "numAuctions", "marketValueRecent"], [[seule, 5000000, 1, 10000], [gonflee, 5000000, 1, 5000000], [hausse, 19000, 12, 20000]])
  + L("AUCTIONDB_NON_COMMODITY_SCAN_STAT", "PvP-Horde", ["itemString", "marketValue"], [[seule, 10000], [gonflee, 5000000], [hausse, 10000]])
  + L("AUCTIONDB_REGION_STAT", "EU", ["itemString", "regionMarketValue"], [[gonflee, 10000], [hausse, 10000]]) + L("AUCTIONDB_REGION_SALE", "EU", ["itemString", "regionSale", "regionSoldPerDay", "regionSalePercent"], [[seule, 10000, 20000, 300], [gonflee, 10000, 20000, 300], [hausse, 10000, 20000, 300]]));
for (const x of recette.reagents) if (x !== fil) db.prepare("INSERT OR REPLACE INTO ah_latest (ah, item_key, item_id, price, last_day) VALUES (?,?,?,?,?)").run("PvP Horde", String(x.id), x.id, 500, jour);
for (const n of ["Alpha", "Beta"]) db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(`${n}-Essai`, n, "Essai", "Guerrier", "Orc", "Horde", 38, now,
  JSON.stringify({ name: n, class: "Guerrier", classFile: "WARRIOR", level: 38, faction: "Horde", quests: [], skills: [], professions: {}, reputations: [], ts: { identity: now, bags: now }, bags: { 0: { size: 16, items: n === "Alpha" ? { 1: { link: lien(seule), count: 1 }, 2: { link: lien(gonflee), count: 1 }, 3: { link: lien(hausse), count: 1 } } : {} } } }));
const mp = db.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES ('Essai','Alpha',?,?,1,?,?,'Alpha-Essai')");
for (const c of ["Ana", "Mariana", "L_o", "Leo"]) mp.run(c, now - 100, c, c === "Leo" ? "gain de 50 %" : `mot de ${c}`);
// soirée : Alpha, Beta, Alpha, dans un seul journal (le jeu le garde d'un personnage à l'autre)
const d0 = new Date(Date.now() - 864e5); d0.setHours(12, 0, 0, 0); const h = (min) => new Date(d0.getTime() + min * 6e4), p2 = (n) => String(n).padStart(2, "0"), hms = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
const suite = (n, a, b) => Array.from({ length: b - a + 1 }, (_, i) => { const d = h(a + i); return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} ${hms(d)}.0000  SWING_DAMAGE,Player-1-${n},"${n}-Essai-JcJ-EU",0x511,0x0,Creature-0-1,"Loup",0x10a48,0x0,100,100,-1,1,0,0,0,nil,nil,nil\n`; }).join("");
const combat = path.join(W, "Logs/WoWCombatLog-1.txt"); fs.writeFileSync(combat, suite("Alpha", 0, 20) + suite("Beta", 30, 90) + suite("Alpha", 100, 110));
const dit = (min, s) => `${h(min).getMonth() + 1}/${h(min).getDate()} ${hms(h(min))}.0000  ${s}\n`;
fs.writeFileSync(path.join(W, "Logs/WoWChatLog.txt"), dit(60, "Vous recevez le butin : [Objet Essai].") + dit(61, "Zed chuchote : pour Beta"));
// base laissée par la version d'avant : une seule plage pour Alpha, journal déjà lu, butin et message de Beta rangés chez Alpha
const s = (m) => Math.floor(h(m) / 1000), st = fs.statSync(combat);
db.prepare("INSERT INTO play_session VALUES ('Alpha-Essai', ?, ?, 'combat', 'WoWCombatLog-1.txt', '{}')").run(s(0), s(110)); db.prepare("INSERT INTO play_session VALUES ('Beta-Essai', ?, ?, 'combat', 'WoWCombatLog-1.txt', '{}')").run(s(30), s(90));
db.prepare("INSERT INTO log_file VALUES ('WoWCombatLog-1.txt', ?, ?, ?)").run(Math.round(st.mtimeMs), st.size, st.size);
db.prepare("INSERT INTO loot (char_key, t, item_id, name, count, rang) VALUES ('Alpha-Essai', ?, NULL, 'Ancien butin', 1, 0)").run(s(45));
db.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg, char_key) VALUES ('journal', '', 'Zoe', ?, 1, 'Zoe', 'ancien pour Beta', 'Alpha-Essai')").run(s(46));
db.close();
const [K, MK, LG, OB] = await Promise.all(["knowledge", "market", "logs", "obtain"].map((m) => import(`../src/${m}.js`)));

test("messages privés : la conversation ouverte ne montre que ce contact ; le Conseiller cherche toujours une partie du nom", () => {
  const qui = (o) => K.whispers(o).map((x) => x.contact).sort();
  assert.deepEqual(qui({ contact: "Ana", exact: true }), ["Ana"]); assert.deepEqual(qui({ contact: "ana" }), ["Ana", "Mariana"]);
  assert.deepEqual(qui({ contact: "L_o" }), ["L_o"]); assert.deepEqual(qui({ text: "50 %" }), ["Leo"]); assert.deepEqual(qui({ text: "%" }), ["Leo"]);
  assert.match(fs.readFileSync(new URL("../../app/renderer/app.js", import.meta.url), "utf8"), /call\("whispers", \{ contact: mpContact \|\| undefined, exact: true/);
});

test("vendre mon stock : une enchère isolée à cinquante fois le prix n'est pas suivie, une vraie hausse l'est", () => {
  const prix = Object.fromEntries(MK.stockToSell().rows.map((r) => [r.id, r.price]));
  assert.deepEqual(prix, { [seule]: 10000, [gonflee]: 10000, [hausse]: 18999 });
});

test("sessions : un personnage rejoué dans la même soirée ne prend pas le temps ni le butin de l'autre, base d'avant corrigée", async () => {
  await LG.ingestLogs(); const P = K.dbs().P, un = (q) => P.prepare(q).all().map((r) => Object.values(r).join(" "));
  assert.deepEqual(un("SELECT char_key, (end - start) / 60 FROM play_session ORDER BY start"), ["Alpha-Essai 20", "Beta-Essai 60", "Alpha-Essai 10"]);
  assert.deepEqual(un("SELECT name, char_key FROM loot ORDER BY t"), ["Ancien butin Beta-Essai", "Objet Essai Beta-Essai"]);
  assert.deepEqual(un("SELECT msg, char_key FROM whisper WHERE realm = 'journal' ORDER BY t"), ["ancien pour Beta Beta-Essai", "pour Beta Beta-Essai"]);
  assert.equal(P.prepare("SELECT COUNT(*) n FROM whisper WHERE realm = 'Essai' AND char_key = 'Alpha-Essai'").get().n, 4);
  assert.equal((await LG.ingestLogs()).files, 0); // une seule fois
});

test("comment l'obtenir : composant au prix du marchand quand il est le moins cher", () => {
  const f = OB.howToGet(recette.creates, "Alpha-Essai").sources.find((x) => x.type === "fabrication" && x.reagents.some((r) => r.id === fil.id));
  assert.equal(f.reagents.find((r) => r.id === fil.id).unit, pnj(fil.id)); assert.ok(f.cost > 0);
});

test("Mac : le moteur reçoit le même chemin de recherche que le Conseiller", () => {
  assert.match(fs.readFileSync(new URL("../../app/main.js", import.meta.url), "utf8"), /\{ \.\.\.c\.env, BIGITOOLS_CLAUDE: c\.exe \}/);
});
