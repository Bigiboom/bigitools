// Jeu neuf : le premier personnage, créé après l'ouverture de l'app, est vu sans la relancer. Base du jeu tronquée : mise de côté.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const T = fs.mkdtempSync(path.join(os.tmpdir(), "bigitools-neuf-")), SRC = fileURLToPath(new URL("../src/", import.meta.url));
process.on("exit", () => { try { fs.rmSync(T, { recursive: true, force: true }); } catch { /* fichier encore tenu */ } });

test("premier personnage vu sans relancer l'app", { timeout: 40000 }, async () => {
  const jeu = path.join(T, "_forever_"), data = path.join(T, "data"); fs.mkdirSync(path.join(jeu, "Interface", "AddOns"), { recursive: true }); fs.mkdirSync(data);
  const p = spawn(process.execPath, ["--no-warnings", path.join(SRC, "service.js")], { env: { ...process.env, BIGITOOLS_WOW_DIR: jeu, BIGITOOLS_DATA: data, BIGITOOLS_SUIVI: "300", BIGITOOLS_OFFLINE: "1" } });
  try {
    let recu = ""; const attend = async (re) => { for (let i = 0; i < 300; i++) { if (re.test(recu)) return; await new Promise((r) => setTimeout(r, 100)); } assert.fail(`rien reçu pour ${re} : ${recu.slice(-600)}`); };
    p.stdout.on("data", (d) => { recu += d; }); p.stderr.on("data", (d) => { recu += d; });
    await attend(/"event":"ready"/);
    const sv = path.join(jeu, "WTF", "Account", "COMPTE", "SavedVariables"); fs.mkdirSync(sv, { recursive: true });
    fs.writeFileSync(path.join(sv, "BigiTools.lua"), `BigiToolsDB = { ["chars"] = { ["Essai-Royaume"] = { ["name"] = "Essai", ["quests"] = { { ["id"] = 1, ["title"] = "Quête", ["level"] = 1 } }, ["class"] = "Mage", ["classFile"] = "MAGE", ["level"] = 1, ["updated"] = 1790000000 } } }\n`);
    await attend(/"event":"updated"/);
    p.stdin.write(JSON.stringify({ id: 7, method: "characters", params: {} }) + "\n");
    await attend(/"id":7.*Essai/);
    p.stdin.write(JSON.stringify({ id: 8, method: "character", params: { key: "Essai-Royaume" } }) + "\n");
    await attend(/"id":8,"result":\{.*"name":"Essai"/); // fiche lisible avant la construction de la base du jeu
  } finally { p.kill(); }
});

test("base du jeu tronquée : mise de côté, message clair", () => {
  const data = path.join(T, "data2"); fs.mkdirSync(data);
  const code = `import { DatabaseSync } from "node:sqlite"; import fs from "node:fs"; const f = process.env.BIGITOOLS_DATA + "/game.db";
const d = new DatabaseSync(f); d.exec("CREATE TABLE a (b TEXT); CREATE TABLE quest (id INTEGER)"); for (let i = 0; i < 200; i++) d.prepare("INSERT INTO a VALUES (?)").run("x".repeat(400)); d.close();
const { openGameDB } = await import(${JSON.stringify(new URL("../src/db.js", import.meta.url).href)}); openGameDB({ readOnly: true }).close(); fs.truncateSync(f, 9000);
try { openGameDB({ readOnly: true }); console.log("ouverte"); } catch (e) { console.log(e.message, fs.existsSync(f), fs.existsSync(f + ".abimee")); }`;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, BIGITOOLS_DATA: data } });
  assert.match(r.stdout, /absente.* false true/, r.stdout + r.stderr);
  fs.writeFileSync(path.join(data, "game.db"), "");
  const vide = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", `const { gameDBSaine } = await import(${JSON.stringify(new URL("../src/db.js", import.meta.url).href)}); console.log(gameDBSaine());`], { encoding: "utf8", env: { ...process.env, BIGITOOLS_DATA: data } });
  assert.match(vide.stdout, /^false/, "fichier vide");
});
