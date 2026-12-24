// Défauts trouvés à la quatorzième relecture (courrier, recherche, Conseiller, bilan de session) : chaque essai échoue sur le code d'avant. Personnages et journaux inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { PassThrough } from "node:stream"; import { EventEmitter } from "node:events";
import { TMP, cleanup } from "./env.mjs"; after(cleanup);
const W = process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow14"), now = Math.floor(Date.now() / 1000); fs.mkdirSync(path.join(W, "Logs"), { recursive: true });
const { openPlayerDB } = await import("../src/db.js"), { DatabaseSync } = await import("node:sqlite"), G = new DatabaseSync(path.join(TMP, "game.db"), { readOnly: true });
const [K, AC, INV, GO, LG] = await Promise.all(["knowledge", "account", "inventory", "goal", "logs"].map((m) => import(`../src/${m}.js`))), lit = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");
const lien = (id, n) => `|cffffffff|Hitem:${id}::::::::60:::::|h[${n}]|h|r`;
const morts = G.prepare("SELECT id, name FROM quest WHERE name LIKE '%mort%' ORDER BY rowid").all(), derniere = morts.at(-1);
const majuscule = G.prepare("SELECT id, name FROM quest WHERE name LIKE 'É%'").get(), courbe = G.prepare("SELECT id, name FROM quest WHERE name LIKE '%’%' AND length(name) > 12").get();
{ const db = openPlayerDB(); for (const n of ["Alpha", "Beta"]) db.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, race, faction, level, updated, data) VALUES (?,?,?,?,?,?,?,?,?)").run(`${n}-Essai`, n, "Essai", "Guerrier", "Orc", "Horde", 40, now,
  JSON.stringify({ name: n, class: "Guerrier", classFile: "WARRIOR", level: 40, faction: "Horde", quests: [], skills: [], professions: {}, reputations: [], completedQuests: [derniere.id, majuscule.id, courbe.id], bags: {}, ts: { identity: now, bags: now, mail: now - 10 * 86400 },
    mail: n === "Alpha" ? [{ subject: "Colis", sender: "Zoe", daysLeft: 12, items: [{ id: 2592, count: 200, link: lien(2592, "Sac d’orge") }] }] : [] })); db.close(); }

test("courrier : le Conseiller voit les jours restants d'aujourd'hui, pas ceux du relevé", () => { const j = K.getCharacter("Alpha-Essai", ["mail"]).mail[0].daysLeft; assert.ok(Math.abs(j - 2) < 0.2, String(j)); });
test("qui sait quoi : la limite porte sur les quêtes du perso ; accents, majuscules et apostrophes sans importance", () => {
  assert.ok(morts.length > 30); const trouve = (q, id) => AC.whoKnows(q).hits.some((h) => h.questId === id);
  assert.ok(trouve("mort", derniere.id)); assert.ok(trouve(majuscule.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), majuscule.id)); assert.ok(trouve(courbe.name.replace(/’/g, "'"), courbe.id));
  assert.equal(K.findItem("sac d'orge").total, 200);
});
test("tous les personnages : le courrier n'est plus compté dans les sacs", () => { const c = INV.accountOverview().chars.find((x) => x.name === "Alpha"); assert.equal(c.bags, 0); assert.ok(c.mail > 0); });
test("objectif de métier sans métier : refusé", () => { assert.match(GO.setGoal("Alpha-Essai", { kind: "metier", target: ":300" }).error, /Métier non enregistré/); assert.equal(GO.setGoal("Alpha-Essai", { kind: "metier", target: "Forge:300" }).error, undefined); });
test("bilan : la vie au moment du coup est celle du joueur ; chaque session a sa zone", async () => {
  const d0 = new Date(Date.now() - 864e5), p2 = (n) => String(n).padStart(2, "0"), L = (m, s, x) => `${d0.getMonth() + 1}/${d0.getDate()}/${d0.getFullYear()} 12:${p2(m)}:${p2(s)}.0000  ${x}\n`;
  const J = (n) => `Player-1-${n},"${n}-Essai-JcJ-EU",0x511,0x80000000`, M = `Creature-0-1-1-1-1-1,"Loup",0xa48,0x80000000`, bloc = (g, v) => `${g},0000000000000000,${v},900,1,0,1,0,0,0,1,0,0,0,1.0,1.0,1420,1.0,7`;
  const coup = (m, s, n, vie) => L(m, s, `SWING_DAMAGE,${M},${J(n)},${bloc("Creature-0-1-1-1-1-1", 777)},9,12,-1,1,0,0,0,nil,nil,nil`) + L(m, s, `SWING_DAMAGE_LANDED,${M},${J(n)},${bloc(`Player-1-${n}`, vie)},9,12,-1,1,0,0,0,nil,nil,nil`);
  fs.writeFileSync(path.join(W, "Logs/WoWCombatLog-1.txt"), L(0, 0, `ZONE_CHANGE,1,"Durotar",0`) + coup(0, 5, "Alpha", 120) + coup(0, 6, "Alpha", 60) + L(0, 7, `UNIT_DIED,0000000000000000,nil,0x80000000,0x80000000,${J("Alpha")},0`)
    + L(5, 0, `ZONE_CHANGE,0,"Elwynn",0`) + coup(5, 5, "Beta", 300));
  await LG.ingestLogs(); const db = openPlayerDB(), S = db.prepare("SELECT char_key k, data FROM play_session ORDER BY start").all().map((r) => ({ k: r.k, ...JSON.parse(r.data) })); db.close();
  assert.deepEqual(S.map((s) => [s.char, s.zone]), [["Alpha-Essai", "Durotar"], ["Beta-Essai", "Elwynn"]]); assert.deepEqual(S[0].deaths[0].recap.map((r) => r.hp), [120, 60]);
});
test("Conseiller : le modèle choisi dans les Réglages vaut dès le message suivant de la même conversation", async () => {
  const s = lit("app/main.js"), cut = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); assert.ok(i >= 0 && j > 0, a); return s.slice(i, j); }, lances = [], settings = { model: "opus" };
  const spawn = (e, a) => { lances.push(a[a.indexOf("--model") + 1] + (a.includes("--resume") ? " reprise" : "")); const p = new EventEmitter(); for (const k of ["stdin", "stdout", "stderr"]) p[k] = new PassThrough(); p.kill = () => {}; return p; };
  const { worker } = new Function("spawn", "readline", "settings", "path", "MCP_FILE", "AGENT_DIR", "win", "claudeCmd", `${cut("const MODES = {", "// Mode Auto")}${cut("const pool = {}", 'ipcMain.handle("chat:prewarm"')};return { worker }`)(spawn, await import("node:readline"), settings, path, "m", "a", null, () => ({ exe: "x", pre: [], env: {} }));
  const w = worker("main", null, "approfondi"); w.session = "S1"; w.busy = false; assert.equal(worker("main", "S1", "approfondi"), w); settings.model = "haiku"; assert.notEqual(worker("main", "S1", "approfondi"), w); assert.deepEqual(lances, ["opus", "haiku reprise"]);
});
