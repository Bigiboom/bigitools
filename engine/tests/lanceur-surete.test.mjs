// Sûreté du lanceur : pause du moteur, échange d'addons coupé au milieu, paquet BigiUI, mises à jour. Faux jeu, faux réseau.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { spawn, execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { TMP, cleanup } from "./env.mjs";
import { creePause } from "../src/pause.js";
import { prepare } from "../../app/outils/paquet-bigiui.mjs";

after(cleanup);
const require = createRequire(import.meta.url), ICI = path.dirname(fileURLToPath(import.meta.url)), MOTEUR = path.join(ICI, "..", "src"), APP = path.join(ICI, "..", "..", "app");
const pauseMoteur = require("../../app/pause-moteur.js"), ipc = require("../../app/bigiui-ipc.js");
const FAUX = pathToFileURL(path.join(ICI, "fixtures", "coupure", "faux-reseau.mjs")).href, WIN = process.platform === "win32";
const ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); };
const addon = (d, n, v) => { ecrit(path.join(d, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n## Version: ${v}\n\nA.lua\nB.lua\n`); for (const f of ["A", "B"]) ecrit(path.join(d, n, `${f}.lua`), `-- ${v}\n`); };
const attend = (ms) => new Promise((r) => setTimeout(r, ms));
let nb = 0;
function monde() {
  const d = path.join(TMP, `monde-${++nb}`), jeu = path.join(d, "_forever_"), ad = path.join(jeu, "Interface", "AddOns"), neuf = path.join(d, "neuf");
  ecrit(path.join(jeu, ".flavor.info"), "Product Flavor!STRING:0\nwowf\n");
  for (const n of ["QuestieDB", "QuestieDB_Plus"]) { addon(ad, n, "v1"); addon(neuf, n, "v2"); }
  fs.mkdirSync(path.join(d, "data"), { recursive: true });
  const zip = path.join(d, "x.zip");
  execFileSync(WIN ? path.join(process.env.SystemRoot, "System32", "tar.exe") : "bsdtar", ["-a", "-cf", zip, "-C", neuf, "QuestieDB", "QuestieDB_Plus"]);
  return { d, jeu, ad, bk: path.join(d, "sauvegardes"), env: { ...process.env, BIGITOOLS_DATA: path.join(d, "data"), BIGITOOLS_WOW_DIR: jeu, BIGITOOLS_BACKUPS: path.join(d, "sauvegardes"), FAUX_ZIP: zip, BIGITOOLS_HOTFIX: "0" } };
}
const versions = (m) => ["QuestieDB", "QuestieDB_Plus"].map((n) => { const f = (x) => { try { return fs.readFileSync(path.join(m.ad, n, x), "utf8"); } catch { return ""; } }; const v = /Version: (\S+)/.exec(f(`${n}.toc`))?.[1] || "absent"; return f("A.lua") === `-- ${v}\n` && f("B.lua") === `-- ${v}\n` ? v : "abîmé"; }).join();

test("pause : attend les travaux, refuse les nouveaux, reprend les différés ; délai dépassé = refus", async () => {
  const P = creePause(); let fini = false, n = 0;
  P.suit("addons", attend(120).then(() => { fini = true; }));
  const p = P.pause(5000);
  assert.throws(() => P.refuse(), /réessayer/);
  assert.equal(P.differe("relevé", () => n++), true); P.differe("relevé", () => n++);
  assert.deepEqual(await p, { ok: true }); assert.equal(fini, true); assert.equal(n, 0);
  P.reprise(); assert.equal(n, 1); P.refuse();
  P.suit("base du jeu", attend(300)); P.suit("raté", Promise.reject(new Error("x"))).catch(() => {});
  const r = await P.pause(80);
  assert.equal(r.ok, false); assert.ok(r.travaux.includes("base du jeu")); assert.equal(P.active, false, "le moteur a repris");
});

// vrai moteur, avec un téléchargement d'addon lent
async function moteur(m, delai) {
  const proc = spawn(process.execPath, ["--no-warnings", "--import", FAUX, path.join(MOTEUR, "service.js")], { env: { ...m.env, FAUX_DELAI: String(delai) }, stdio: ["pipe", "pipe", "ignore"] });
  const att = new Map(); let id = 0, pret; const debut = new Promise((r) => (pret = r));
  readline.createInterface({ input: proc.stdout }).on("line", (l) => { const r = JSON.parse(l); if (r.event === "ready") pret(); if (att.has(r.id)) { const [ok, ko] = att.get(r.id); r.error ? ko(new Error(r.error)) : ok(r.result); } });
  const dem = (method, params = {}) => new Promise((ok, ko) => { att.set(++id, [ok, ko]); proc.stdin.write(JSON.stringify({ id, method, params }) + "\n"); });
  await debut; return { proc, dem };
}
test("moteur réel : arrêt demandé pendant une mise à jour d'addon = attendu, addon complet", { skip: !WIN }, async () => {
  const m = monde(), { proc, dem } = await moteur(m, 1200);
  let installe = null; dem("addonInstall", { ref: "questiedb" }).then((r) => (installe = r), (e) => (installe = e));
  await attend(200);
  const arret = pauseMoteur(proc, dem, { delai: 20000 });
  await attend(100); await assert.rejects(dem("addonInstall", { ref: "questiedb" }), /réessayer/);
  assert.equal(proc.exitCode, null);
  await arret;
  assert.equal(installe?.ok, true, String(installe)); assert.equal(versions(m), "v2,v2"); assert.equal(proc.exitCode, 0, "fermé seul, pas tué");
});
test("moteur réel : travail trop long = refus clair, moteur et mise à jour continuent", { skip: !WIN }, async () => {
  const m = monde(), { proc, dem } = await moteur(m, 1500);
  const inst = dem("addonInstall", { ref: "questiedb" });
  await attend(200);
  await assert.rejects(pauseMoteur(proc, dem, { delai: 300 }), /termine un travail en cours \(.*addons.*Rien n'a été changé/);
  assert.equal((await inst).ok, true); assert.equal(versions(m), "v2,v2"); assert.equal(await dem("ping"), true);
  await pauseMoteur(proc, dem, { delai: 20000 }); assert.equal(proc.exitCode, 0);
});
test("moteur muet : refus, jamais d'arrêt forcé", async () => {
  const appels = []; const proc = { exitCode: null, kill() { appels.push("kill"); }, once() {}, stdin: { end() { appels.push("end"); } } };
  await assert.rejects(pauseMoteur(proc, (q) => { appels.push(q); return new Promise(() => {}); }, { delai: 30, marge: 30 }), /Rien n'a été changé/);
  assert.deepEqual(appels, ["pause", "reprise"]);
});

for (const autre of [false, true]) test(`échange d'addons coupé à chaque point${autre ? ", sauvegarde sur un autre disque" : ""} : anciens ou nouveaux, jamais un mélange`, { skip: !WIN }, async () => {
  const code = `const A = await import(${JSON.stringify(pathToFileURL(path.join(MOTEUR, "addons.js")).href)}); if (process.argv[1] === "repare") A.repareEchange(); else await A.install("questiedb");`;
  const joue = (m, plus, ...a) => spawnSync(process.execPath, ["--no-warnings", "--import", FAUX, "--input-type=module", "-e", code, ...a], { env: { ...m.env, ...plus }, encoding: "utf8" });
  const base = monde(), cpt = path.join(base.d, "n"), un = joue(base, { COUPE_A: "9999", COMPTE_POINTS: cpt, ...(autre ? { AUTRE_DISQUE: "1" } : {}) });
  assert.equal(un.status, 0, un.stderr); assert.equal(versions(base), "v2,v2");
  const total = Number(fs.readFileSync(cpt, "utf8")), vus = new Set(); assert.ok(total >= 8);
  await Promise.all(Array.from({ length: 6 }, async (_, t) => { for (let k = 1 + t; k <= total; k += 6) {
    const m = monde(), lanceA = (plus, ...a) => new Promise((ok) => { const p = spawn(process.execPath, ["--no-warnings", "--import", FAUX, "--input-type=module", "-e", code, ...a], { env: { ...m.env, ...plus }, stdio: "ignore" }); p.on("exit", ok); });
    assert.equal(await lanceA({ COUPE_A: String(k), COMPTE_POINTS: cpt + k, ...(autre ? { AUTRE_DISQUE: "1" } : {}) }), 42);
    vus.add(versions(m));
    assert.equal(await lanceA({}, "repare"), 0);
    assert.match(versions(m), /^(v1,v1|v2,v2)$/, `point ${k}`);
    assert.ok(!fs.existsSync(path.join(m.d, "data", "addons-echange.json")));
  } }));
  assert.ok([...vus].some((v) => !/^(v1,v1|v2,v2)$/.test(v)), "l'essai passe bien par des états cassés avant réparation");
});

// ------------------------------------------------------------------ app
function fausseApp(root, wowDir, pause) {
  const h = {}, recu = [];
  const b = ipc({ app: { on() {}, quit() {} }, ipcMain: { handle: (c, f) => (h[c] = (p) => f(null, p)) }, shell: {}, root, wowDir, candidats: [], send: (...a) => recu.push(a), pause, attente: 0 });
  return { h, recu, b };
}
const racine = (d, ou, v) => { addon(path.join(d, "addon"), "BigiTools", "1.0.0"); fs.cpSync(MOTEUR, path.join(d, "engine", "src"), { recursive: true }); if (ou) addon(path.join(d, ...ou), "BIGILUA", v); return d; };
test("app : occupée pendant toute l'opération, pause refusée = rien ne bouge", async () => {
  const m = monde(), root = racine(path.join(m.d, "app"), ["bigiui"], "1.0.0"); let libere;
  const a = fausseApp(root, m.jeu, () => new Promise((ok) => (libere = () => ok(() => {}))));
  await a.b.lancement(); assert.equal(a.b.occupe(), false);
  const p = a.h["bigiui:installe"]({ dir: m.jeu, cles: [] });
  assert.equal(a.b.occupe(), true); assert.match((await a.h["bigiui:installe"]({ dir: m.jeu })).error, /déjà en cours/);
  while (!libere) await attend(5);
  // contrôle du lancement pendant l'opération : le journal en cours n'est pas pris pour une coupure
  const etat = path.join(m.jeu, "Interface", "BigiUI-installation.json"); ecrit(etat, JSON.stringify({ encours: { temporaires: [], echanges: [] } }));
  await a.b.auLancement(); assert.deepEqual(a.recu.filter(([c]) => c === "bigiui:info"), []); assert.ok(fs.existsSync(etat)); fs.rmSync(etat);
  libere();
  assert.equal((await p).ok, true); assert.equal(a.b.occupe(), false);
  const m2 = monde(), c = fausseApp(root, m2.jeu, async () => { throw new Error("BigiTools termine un travail en cours."); });
  assert.match((await c.h["bigiui:installe"]({ dir: m2.jeu, cles: [] })).error, /travail en cours/); assert.equal(versions(m2), "v1,v1"); assert.equal(c.b.occupe(), false);
  // vraie coupure : reprise et annoncée au lancement
  const m3 = monde(); ecrit(path.join(m3.jeu, "Interface", "BigiUI-installation.json"), JSON.stringify({ encours: { temporaires: [], echanges: [] } }));
  const d = fausseApp(root, m3.jeu, async () => () => {}); await d.b.lancement(); assert.deepEqual(d.recu, [["bigiui:info", { type: "reprise", resultat: { resultat: "annulee", quoi: "mise à jour" } }]]);
});
test("app : redémarrage pour mise à jour et fermeture refusés pendant l'opération", async () => {
  const s = fs.readFileSync(path.join(APP, "main.js"), "utf8").replace(/\r/g, "");
  const f = /ipcMain\.handle\("app:update:install", async \(\) => \{([\s\S]*?)\n\}\);/.exec(s)[1].replace(/\r/g, "");
  const joue = async (occupe) => { const vu = []; const r = await new (Object.getPrototypeOf(async () => {}).constructor)("bigiui", "send", "INSTALLED", "process", "appUpdate", "app", "require", "finMoteur", f)({ occupe: () => occupe }, (...x) => vu.push(x), true, { platform: "win32" }, { state: "ready" }, {}, () => ({ autoUpdater: { quitAndInstall: () => vu.push("redémarre") } }), async () => vu.push("moteur fermé")); return [r, vu]; };
  assert.deepEqual(await joue(true), [false, [["bigiui:info", { type: "refus" }]]]); assert.deepEqual(await joue(false), [true, ["moteur fermé", "redémarre"]]);
  // fermeture : le moteur finit son écriture, l'application n'attend que lui
  const code = s.slice(s.indexOf("function finMoteur()"), s.indexOf('app.on("window-all-closed"'));
  const ferme = (occupe, lent, relance = false) => {
    const vu = []; let quitte, fin; const svc = { exitCode: null, once: (_, f) => { fin = f; }, stdin: { end: () => vu.push("entrée fermée") }, kill: () => vu.push("tué") };
    const app = { on: (_, f) => { quitte = f; }, relaunch: () => vu.push("relance"), quit: () => { vu.push("quit"); quitte({ preventDefault: () => vu.push("retenu") }); } };
    new Function("bigiui", "app", "svc", "svcTicks", "pool", "killWorker", "relance", code)({ occupe: () => occupe }, app, svc, lent ? 5 : 0, {}, () => {}, relance);
    quitte({ preventDefault: () => vu.push("retenu") }); return { vu, fin: () => fin() };
  };
  const a = ferme(false); assert.deepEqual(a.vu, ["retenu", "entrée fermée"]); a.fin(); await new Promise((r) => setTimeout(r, 10)); assert.deepEqual(a.vu, ["retenu", "entrée fermée", "quit"]);
  assert.deepEqual(ferme(true).vu, []);
  const r = ferme(false, false, true); r.fin(); await new Promise((ok) => setTimeout(ok, 10)); assert.deepEqual(r.vu.slice(2), ["relance", "quit"], "icône cliquée pendant la fermeture");
  const b = ferme(false, true); await new Promise((r) => setTimeout(r, 30)); assert.ok(b.vu.includes("tué") && b.vu.at(-1) === "quit", "moteur figé : arrêté");
});
test("app : paquet absent = rien à proposer ; dépôt voisin = jamais de mise à jour automatique", async () => {
  const lit = (m) => /Version: (\S+)/.exec(fs.readFileSync(path.join(m.ad, "BIGILUA", "BIGILUA.toc"), "utf8"))[1], rien = async () => () => {};
  const m = monde(), sans = fausseApp(racine(path.join(m.d, "sans")), m.jeu, rien);
  assert.equal((await sans.h["bigiui:etat"]()).livre, null);
  const dep = path.join(m.d, "depots"), dev = racine(path.join(dep, "BigiTools")); addon(path.join(dep, "BIGILUA", "addon"), "BIGILUA", "1.0.0");
  assert.equal(ipc.trouve(dev).voisin, true);
  const a = fausseApp(dev, m.jeu, rien); await a.b.lancement(); assert.equal((await a.h["bigiui:installe"]({ dir: m.jeu, cles: [] })).ok, true, "à la main : possible");
  addon(path.join(dep, "BIGILUA", "addon"), "BIGILUA", "2.0.0");
  const b = fausseApp(dev, m.jeu, rien); await b.b.lancement(); assert.equal(lit(m), "1.0.0");
  addon(path.join(dev, "app", "paquet-bigiui"), "BIGILUA", "3.0.0"); assert.equal(ipc.trouve(dev).voisin, false);
  const c = fausseApp(dev, m.jeu, rien); await c.b.lancement(); assert.equal(lit(m), "3.0.0", "paquet préparé : mise à jour automatique");
});

test("app : changement du dossier du jeu refusé pendant l'opération", async () => {
  const s = fs.readFileSync(path.join(APP, "main.js"), "utf8").replace(/\r/g, ""), f = /ipcMain\.handle\("setup:chooseWow", async \(\) => \{([\s\S]*?)\n\}\);/.exec(s)[1];
  const joue = async (suite) => { // suite : réponses successives de occupe()
    const vu = [], AF = Object.getPrototypeOf(async () => {}).constructor, reg = {};
    const r = await new AF("bigiui", "dialog", "win", "isWowDir", "path", "settings", "writeJSON", "SETTINGS_FILE", "app", "setTimeout", f)({ occupe: () => (suite.length > 1 ? suite.shift() : suite[0]) }, { showOpenDialog: async () => ({ filePaths: ["C:/Jeu"] }) }, null, () => true, path, reg, () => vu.push("réglage"), "", { relaunch: () => vu.push("relance"), exit: () => vu.push("sortie") }, (g) => { vu.push("attend"); g(); });
    return [r.ok, vu];
  };
  assert.deepEqual(await joue([true]), [false, []]); assert.deepEqual(await joue([false]), [true, ["réglage", "attend", "relance", "sortie"]]);
  assert.deepEqual(await joue([false, true, false]), [true, ["réglage", "attend", "attend", "relance", "sortie"]], "opération lancée entre-temps : attendue");
});
test("contrôle perso d'un dossier : base utilisée si présente, avertissement si absente, refus si illisible", () => {
  const d = path.join(TMP, "perso"), cible = path.join(d, "paquet"), data = path.join(d, "data"), base = path.join(data, "bigitools.db"); fs.mkdirSync(data, { recursive: true });
  const joue = () => spawnSync(process.execPath, ["--no-warnings", path.join(ICI, "..", "tools", "controle-perso.mjs"), "--dossier", cible], { encoding: "utf8", env: { ...process.env, BIGITOOLS_DATA: data } });
  ecrit(path.join(cible, "A.lua"), "-- merci à Zorblaxien\n");
  let r = joue(); assert.equal(r.status, 0, r.stderr); assert.match(r.stderr, /ATTENTION.*absente.*NON cherchés/);
  const { DatabaseSync } = require("node:sqlite"), db = new DatabaseSync(base); db.exec("CREATE TABLE character (key TEXT, name TEXT, realm TEXT, data TEXT)"); db.close();
  assert.equal(joue().status, 1, "base vide : liste incomplète");
  const db2 = new DatabaseSync(base); db2.prepare("INSERT INTO character VALUES (?, ?, ?, '{}')").run("Zorblaxien-Essai", "Zorblaxien", ""); db2.close();
  r = joue(); assert.equal(r.status, 1); assert.match(r.stderr, /A\.lua:1.*nom de perso/);
  ecrit(path.join(cible, "A.lua"), "-- propre\n"); r = joue(); assert.equal(r.status, 0, r.stderr); assert.equal(r.stderr, ""); assert.match(r.stdout, /1 perso/);
  fs.writeFileSync(base, "abîmée"); assert.equal(joue().status, 1);
});

// ------------------------------------------------------------------ paquet
test("paquet BigiUI : dépôt local propre accepté ; modifié, incomplet, données perso ou commit inconnu = construction arrêtée", { timeout: 120000 }, () => {
  const d = path.join(TMP, "paquet"), depot = path.join(d, "BigiUI"), app = path.join(d, "app"), g = (...a) => execFileSync("git", ["-C", depot, "-c", "user.name=essai", "-c", "user.email=essai@exemple.invalid", ...a], { stdio: ["ignore", "pipe", "ignore"] });
  const fixe = JSON.parse(fs.readFileSync(path.join(APP, "bigiui.json"), "utf8")), muet = { app, local: depot, log() {} }, reste = () => fs.existsSync(path.join(app, "paquet-bigiui"));
  addon(path.join(depot, "addon"), "BIGILUA", "9.9.9"); ecrit(path.join(depot, "LICENSE"), "licence\n"); ecrit(path.join(app, "bigiui.json"), JSON.stringify(fixe));
  g("init", "-q"); const valide = () => { g("add", "-A"); g("commit", "-qm", "essai"); };
  valide(); const s = prepare(muet); assert.equal(s.version, "9.9.9"); assert.equal(s.local, true); assert.ok(fs.existsSync(path.join(app, "paquet-bigiui", "BIGILUA", "B.lua")));
  addon(path.join(depot, "addon"), "BIGILUA_Relief_EK", "1.0.0"); valide(); prepare(muet); assert.ok(fs.existsSync(path.join(app, "paquet-bigiui", "BIGILUA_Relief_EK", "BIGILUA_Relief_EK.toc")), "relief embarqué");
  addon(path.join(depot, "addon"), "BIGILUA_Encyclopedie", "1.0.0"); valide(); prepare(muet); assert.ok(fs.existsSync(path.join(app, "paquet-bigiui", "BIGILUA_Encyclopedie", "BIGILUA_Encyclopedie.toc")), "encyclopédie embarquée");
  ecrit(path.join(depot, "addon/BIGILUA/A.lua"), "-- en cours\n"); assert.throws(() => prepare(muet), /non validées/); assert.equal(reste(), false, "l'ancien paquet ne reste pas");
  ecrit(path.join(depot, "addon/BIGILUA/A.lua"), `-- C:/Users/${path.basename(process.env.USERPROFILE || process.env.HOME)}/essai\n`); valide(); assert.throws(() => prepare(muet), /construction arrêtée[\s\S]*A\.lua/); assert.equal(reste(), false);
  ecrit(path.join(depot, "addon/BIGILUA/A.lua"), "-- propre\n"); fs.writeFileSync(path.join(depot, "addon/BIGILUA/image.tga"), Buffer.concat([Buffer.from([0, 1, 2, 0]), Buffer.from(`Users\\${path.basename(process.env.USERPROFILE || process.env.HOME)}`), Buffer.from([0, 0])])); valide(); assert.throws(() => prepare(muet), /construction arrêtée/, "chemin caché dans une image");
  fs.rmSync(path.join(depot, "addon/BIGILUA/image.tga")); fs.rmSync(path.join(depot, "addon/BIGILUA/B.lua")); valide(); assert.throws(() => prepare(muet), /incomplet : B\.lua/);
  for (const [faux, re] of [[{ commit: "v1.0" }, /commit complet/], [{ commit: "0".repeat(40) }, /introuvable/]]) { ecrit(path.join(app, "bigiui.json"), JSON.stringify({ ...fixe, ...faux })); assert.throws(() => prepare({ app, local: "", log() {} }), re); assert.equal(reste(), false); }
  const conf = JSON.parse(fs.readFileSync(path.join(APP, "package.json"), "utf8")).build;
  assert.equal(conf.beforePack, "./outils/avant-paquet.mjs"); for (const f of ["bigiui-ipc.js", "pause-moteur.js"]) assert.ok(conf.files.includes(f));
});
