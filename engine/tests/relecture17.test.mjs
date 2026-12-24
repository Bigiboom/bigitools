// Défauts trouvés en relisant les corrections de la 1.0.9 (retour en arrière des addons, rapport de bug sans moteur, personnage pas encore enregistré,
// imports en échec). Sauf mention contraire dans son nom, chaque essai échoue sur le code d'avant (3a37706). Personnages et addons inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { TMP, cleanup } from "./env.mjs"; after(cleanup);
const W = process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow17"), SAUVE = process.env.BIGITOOLS_BACKUPS = path.join(TMP, "sauve17"), AD = path.join(W, "Interface", "AddOns"); fs.mkdirSync(AD, { recursive: true });
const lit = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8").replace(/\r/g, ""), src = (m) => new URL(`../src/${m}.js`, import.meta.url).href, joue = (portee, code) => new Function(...Object.keys(portee), code)(...Object.values(portee));
const fonction = (s, nom) => { const i = s.indexOf(`function ${nom}(`); assert.ok(i >= 0, nom); return s.slice(i, s.indexOf("\n}", i) + 2); };
// addons.js avec son échange interne accessible : copie à part, mêmes modules voisins
const copie = path.join(TMP, "addons17.mjs"); fs.writeFileSync(copie, `${lit("engine/src/addons.js").replace(/(from |import\()"\.\/([\w-]+)\.js"/g, (_, a, m) => `${a}"${src(m)}"`).replace(/import\.meta\.url/g, JSON.stringify(src("addons")))}\nexport { swapIn };\n`);
const A = await import(`file:///${copie.replace(/\\/g, "/")}`), K = await import(src("knowledge")), { ecran, dors } = await import("./fixtures/faux-ecran.mjs");

// ------------------------------------------------------------------ interface : vrai app.js, moteur en panne
const appelsMoteur = []; let panne = true;
const E = await ecran({ moteur: async (m) => { appelsMoteur.push(m); if (panne) throw new Error("Moteur arrêté."); if (m === "bugNoms") return { noms: ["Ysolde"], entiers: [] }; if (m === "bugContext") return { quests: [], events: [] }; if (m === "characters") return []; return null; },
  conv: { load: async () => ({}), save: async () => true }, chat: { send: async () => ({ ok: true }), stop: async () => 0 } });
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 300); });

// ------------------------------------------------------------------ addons
const FICHIERS = ["A.lua", "B.lua", "M.ttf", "Z.lua"], pose = (d, n, v) => { fs.mkdirSync(path.join(d, n), { recursive: true }); fs.writeFileSync(path.join(d, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n## Version: ${v}\n`); for (const f of FICHIERS) fs.writeFileSync(path.join(d, n, f), v); };
const version = (d) => { const l = new Set(FICHIERS.map((f) => { try { return fs.readFileSync(path.join(d, f), "utf8"); } catch { return "manque"; } })); return [...l].join("+"); }, enPlace = (n) => version(path.join(AD, n)), partout = (n) => [AD, ...(fs.existsSync(SAUVE) ? fs.readdirSync(SAUVE).map((j) => path.join(SAUVE, j)) : [])].flatMap((d) => fs.readdirSync(d).filter((x) => x.replace(/^\./, "").split(/[.-]/)[0] === n).map((x) => version(path.join(d, x)))).sort();
const journal = () => fs.readdirSync(TMP).filter((x) => /^addons-echange.*\.json$/.test(x)), vide = () => { for (const d of [AD, SAUVE]) fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(AD, { recursive: true }); for (const f of journal()) fs.rmSync(path.join(TMP, f)); };
const ancienne = (n, v) => { const d = path.join(SAUVE, "WoW-addons-backup-2026-01-01"); pose(d, n, v); return path.join(d, n); }, refus = (code) => Object.assign(new Error(code), { code });
// change le disque le temps de f ; sans les pauses entre deux essais de renommage
function disque(faux, f) { const o = { renameSync: fs.renameSync, rmSync: fs.rmSync, copyFileSync: fs.copyFileSync }, a = Atomics.wait; Atomics.wait = () => "timed-out"; Object.assign(fs, faux(o)); try { return f(); } finally { Object.assign(fs, o); Atomics.wait = a; } }
// le jeu tient Aa\M.ttf : le dossier ne se renomme pas, ce fichier ne s'efface pas et ne se réécrit pas
const TENU = path.join(AD, "Aa", "M.ttf"), jeuOuvert = (o) => ({
  renameSync: (a, b) => { if (String(a) === path.join(AD, "Aa") && fs.existsSync(TENU)) throw refus("EBUSY"); return o.renameSync(a, b); },
  rmSync: (d, ...r) => { if (String(d) !== path.join(AD, "Aa") || !fs.existsSync(TENU)) return o.rmSync(d, ...r); for (const f of fs.readdirSync(d)) if (f !== "M.ttf") o.rmSync(path.join(d, f)); throw refus("EBUSY"); },
  copyFileSync: (a, b) => { if (String(b) === TENU && fs.existsSync(TENU)) throw refus("EBUSY"); return o.copyFileSync(a, b); } });
test("retrait d'un addon tenu par le jeu : il reste entier, sans journal ni faux message ; un autre addon n'est pas bloqué ; la version posée ensuite à la main reste", () => {
  vide(); pose(AD, "Aa", "1.0"); pose(AD, "Cc", "0.6"); const c = ancienne("Cc", "0.5");
  disque(jeuOuvert, () => {
    assert.throws(() => A.uninstall("Aa"), (e) => /utilisé par un autre programme/.test(e.message) && !/non remis/.test(e.message)); assert.equal(enPlace("Aa"), "1.0"); assert.deepEqual(journal(), []);
    assert.equal(A.restoreBackup(c).ok, true); assert.equal(enPlace("Cc"), "0.5");
  });
  fs.rmSync(path.join(AD, "Aa"), { recursive: true }); pose(AD, "Aa", "2.0"); assert.deepEqual(A.repareEchange(), []); assert.equal(enPlace("Aa"), "2.0"); assert.equal(enPlace("Cc"), "0.5"); assert.deepEqual(journal(), []);
});
test("journal déjà en attente : seul l'addon concerné est bloqué ; une version plus récente posée à la main est gardée à côté", () => {
  vide(); pose(AD, "Cc", "0.6"); const c = ancienne("Cc", "0.5"), a = ancienne("Aa", "1.0"), aa = ancienne("Aa-1766000000000", "0.9"); pose(AD, "Aa", "2.0");
  const attente = path.join(TMP, "addons-echange.json"); fs.writeFileSync(attente, JSON.stringify({ dossier: AD, etapes: [{ f: "Aa", ready: path.join(AD, ".Aa.installation"), retire: true, backup: a, etape: "retrait" }] })); // laissé par la 1.0.9
  disque(jeuOuvert, () => {
    assert.equal(A.restoreBackup(c).ok, true); assert.equal(enPlace("Cc"), "0.5"); assert.ok(fs.existsSync(attente)); assert.throws(() => A.restoreBackup(aa), /reste à remettre en place/); assert.equal(enPlace("Aa"), "2.0");
  });
  A.repareEchange(); assert.deepEqual(journal(), []); assert.ok(partout("Aa").includes("2.0"), "2.0 perdue"); assert.equal(enPlace("Aa"), "1.0"); assert.equal(fs.readdirSync(AD).filter((x) => /^\.Aa\.ecarte-\d+$/.test(x)).length, 1);
});
const deux = () => { vide(); const stage = new Map(); for (const n of ["Aa", "Bb"]) { pose(AD, n, "1.0"); pose(AD, `.${n}.installation`, "2.0"); stage.set(n, path.join(AD, `.${n}.installation`)); } return stage; };
const bloqueBb = (o, a) => { if (String(a) === path.join(AD, "Bb")) throw refus("EBUSY"); };
test("remplacement de deux dossiers, retour en arrière manqué : la reprise remet les deux, jamais un mélange de versions", () => {
  const stage = deux(); let pris = false;
  disque((o) => ({ renameSync: (a, b) => { bloqueBb(o, a); if (pris && String(a) === path.join(AD, "Aa")) throw refus("EBUSY"); o.renameSync(a, b); if (String(b) === path.join(AD, "Aa")) pris = true; }, rmSync: (d, ...r) => { bloqueBb(o, d); return o.rmSync(d, ...r); } }),
    () => assert.throws(() => A.swapIn(stage), /Aa non remis en place/));
  for (const d of stage.values()) fs.rmSync(d, { recursive: true, force: true }); // comme les « finally » de l'installation
  assert.equal(journal().length, 1); assert.equal(enPlace("Aa"), "2.0"); assert.deepEqual(A.repareEchange(), ["Aa"]); assert.deepEqual([enPlace("Aa"), enPlace("Bb")], ["1.0", "1.0"]); assert.deepEqual(journal(), []);
  assert.deepEqual(fs.readdirSync(AD).sort(), ["Aa", "Bb"], "la version posée par l'échange est reconnue, rien ne traîne");
});
test("retour en arrière : un dossier occupé un court instant est remis tout de suite", () => {
  const stage = deux(); let refuse = 3;
  disque((o) => ({ renameSync: (a, b) => { bloqueBb(o, a); if (String(a).startsWith(SAUVE) && refuse-- > 0) throw refus("EPERM"); return o.renameSync(a, b); }, rmSync: (d, ...r) => { bloqueBb(o, d); return o.rmSync(d, ...r); }, copyFileSync: (a, b) => { if (String(a).startsWith(SAUVE)) throw refus("EPERM"); return o.copyFileSync(a, b); } }),
    () => assert.throws(() => A.swapIn(stage), (e) => !/non remis/.test(e.message)));
  assert.deepEqual([enPlace("Aa"), enPlace("Bb"), journal()], ["1.0", "1.0", []]);
});

// ------------------------------------------------------------------ rapport de bug, moteur jamais démarré
test("rapport de bug sans moteur : envoi refusé, copie d'un rapport réduit après aperçu exact", async () => {
  const envoye = [], copies = [], G = globalThis.bigitools; G.bug = { info: async () => ({ version: "1.2.3", installed: true, platform: "win32", os: "10", arch: "x64" }), capture: async () => ({ ok: true, masked: true, thumb: "data:x" }), send: async (r) => { envoye.push(r); return { ok: true }; }, copy: async (t) => { copies.push(t.replaceAll("Marcel", "<compte>")); }, apercu: async (t) => t.replaceAll("Marcel", "<compte>") };
  E.joue(`state.chars = [{ key: "Kiara-Un", name: "Kiara", realm: "Un" }]; state.key = "Kiara-Un"; BUG_ERRS.length = 0; bugErr("interface : Cannot read properties of undefined (reading 'Bromir') (app.js:12)"); bugErr("moteur search : database is locked"); bugErr("interface : Bromir is not defined"); bugErr("interface : ENOENT: no such file or directory, open 'C:\\\\Users\\\\Marcel\\\\x.json'"); bugErr("interface : open D:/Jeux/Marcel/x.json"); bugErr("moteur contacts : Kiara inconnu de Torvald")`);
  const txt = E.el("#bug-txt"), prev = () => E.el("#bug-prev").textContent, clic = async (id) => { E.el(id).joue("click"); await dors(200); }; txt.value = "Kiara bloquée, C:\\Users\\Marcel\\jeu, compte Marcel";
  await clic("#bug-send"); assert.deepEqual([envoye, copies], [[], []]);
  await clic("#bug-copy"); assert.deepEqual(copies, [], "premier clic : aperçu seulement"); const vu = prev(); assert.equal(E.el("#bug-avert").hidden, false); assert.match(E.el("#bug-avert").textContent, /envoi impossible/); assert.equal(E.el("#bug-thumb").hidden, true); assert.equal(E.el("#bug-det").open, true);
  await clic("#bug-copy"); assert.deepEqual(copies, [], "double-clic : rien n'est copié sans relecture"); await dors(900);
  await clic("#bug-copy"); assert.deepEqual(copies, [vu], "copié : exactement l'aperçu"); assert.deepEqual(envoye, []);
  assert.match(vu, /bloquée/); assert.match(vu, /BigiTools 1\.2\.3/); assert.match(vu, /Cannot read properties of undefined/); assert.match(vu, /database is locked/); assert.match(vu, /no such file or directory/); assert.match(vu, /3 lignes laissées de côté/);
  assert.doesNotMatch(vu, /Marcel|Kiara|Bromir|Torvald|Jeux|Quêtes en cours|Dernières actions|Onglet|Personnage|capture impossible/);
  txt.value = "Autre texte"; txt.joue("input"); assert.equal(E.el("#bug-avert").hidden, true); await clic("#bug-copy"); assert.equal(copies.length, 1, "texte changé : nouvel aperçu d'abord"); assert.match(prev(), /Autre texte/);
  panne = false; txt.joue("input"); await clic("#bug-copy"); assert.equal(copies.length, 2); assert.match(copies[1], /Quêtes en cours/, "moteur revenu : rapport complet");
});

// ------------------------------------------------------------------ personnage qui joue, pas encore enregistré
test("personnage pas encore enregistré : « aucun » écrit pour les outils du Conseiller, jamais un autre personnage à sa place", () => {
  const s = lit("app/main.js"), i = s.indexOf("  if (charKey"), bloc = s.slice(i, s.indexOf("  let route = null;", i)), F = process.env.BIGITOOLS_SHOWN; let plein = false;
  const note = (charKey) => joue({ charKey, SHOWN_FILE: F, disque: String, writeJSON: (f, o) => { if (plein) throw new Error("plein"); fs.writeFileSync(f, JSON.stringify(o)); }, readJSON: (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } } }, `${bloc}\nreturn null;`);
  const { P } = K.dbs(); P.exec("DELETE FROM character"); for (const [k, u] of [["Kiara-Un", 1], ["Lioren-Deux", 2]]) P.prepare("INSERT INTO character (key, name, realm, class, level, updated, data) VALUES (?, ?, ?, 'Mage', 5, ?, '{}')").run(k, k.split("-")[0], k.split("-")[1], u);
  note("Kiara-Un"); assert.equal(K.resolveChar(), "Kiara-Un"); note(undefined); assert.equal(K.resolveChar(), "Kiara-Un", "rien d'indiqué : inchangé");
  plein = true; assert.match(note(null).error, /Question non envoyée/); plein = false; assert.equal(note(null), null);
  assert.equal(K.resolveChar(), null); assert.equal(K.resolveChar("Personne-Trois"), null); assert.throws(() => K.charNomme(""), /pas encore enregistré/); assert.equal(K.charNomme("Lioren"), "Lioren-Deux", "nommé : toujours possible");
  plein = true; assert.equal(note(null), null, "déjà écrit"); assert.match(note("Kiara-Un").error, /Question non envoyée/); plein = false; note("Kiara-Un"); assert.equal(K.resolveChar(), "Kiara-Un");
  const faits = joue({ K: { screenFacts: (_, k) => k, resolveChar: () => "Lioren-Deux" } }, `return ({ ${/^  screenFacts: .*$/m.exec(lit("engine/src/service.js"))[0]}\n }).screenFacts;`); assert.equal(faits({ facts: {}, key: null }), null); assert.equal(faits({ facts: {}, key: "Lioren-Deux" }), "Lioren-Deux");
});

// ------------------------------------------------------------------ imports et téléchargements
test("import en échec : nouveaux essais de plus en plus espacés, annoncé une fois, repris vite dès que le fichier change", () => {
  const s = lit("engine/src/service.js"), envois = [], delais = []; let echecs = [{ file: "WIM.lua", error: "illisible" }], date = 1;
  const run = joue({ PAUSE: { differe: () => false }, ingestAll: () => ({ "WIM.lua": { lus: 0, echecs } }), send: (e) => envois.push(e), setTimeout: (_, d) => delais.push(d), clearTimeout() {}, relit() {}, path, mtimeOf: () => date, INV: {}, runLogs() {}, runNeeds() {}, needsDone: true, planAll() {}, planMark: new Set([1]), planGuide: new Map() },
    `${/^let lastIngestAt = .*$/m.exec(s)[0]}\nconst importsRates = new Map();\n${fonction(s, "runIngest")}\nreturn runIngest;`);
  for (let i = 0; i < 8; i++) run(); assert.deepEqual(delais, [1, 2, 4, 8, 16, 30, 30, 30].map((m) => m * 60000)); assert.equal(envois.length, 1);
  date = 2; run(); assert.equal(delais.at(-1), 60000); assert.equal(envois.length, 2); echecs = []; run(); assert.equal(delais.length, 9); assert.deepEqual(envois.at(-1).data, []); run(); assert.equal(envois.length, 3);
});
test("données du jeu : chaque table est écrite sur le disque pour de bon avant le marqueur « complet »", () => {
  const code = `import fs from "node:fs"; globalThis.fetch = async () => new Response("ID,V\\n1,1\\n"); let sur = 0, tables = 0, vu = null; const o = { f: fs.fsyncSync, r: fs.renameSync };
    fs.fsyncSync = (d) => { sur++; return o.f(d); }; fs.renameSync = (a, b) => { if (/\\.nouveau.*\\.tmp$/.test(a)) { if (/complet$/.test(b)) vu = [tables, sur - 1]; else tables++; } return o.r(a, b); };
    const G = await import(${JSON.stringify(src("gamedata"))}); await G.downloadSources(null); console.log(JSON.stringify(vu));`;
  const r = spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", code], { env: { ...process.env, BIGITOOLS_DATA: path.join(TMP, "sources17") }, encoding: "utf8" }), [tables, surs] = JSON.parse(r.stdout || "[0,0]"); assert.ok(tables > 20, r.stderr); assert.equal(surs, tables);
});
test("import : une erreur qui arrête tout le relevé est retentée, de plus en plus espacée", () => {
  const s = lit("engine/src/service.js"), delais = []; const attends = (f, d) => { delais.push(d); if (d === 2000) f(); return 1; };
  joue({ send() {}, runIngest: () => { throw new Error("database is locked"); }, setTimeout: attends, clearTimeout() {} }, `let timer = null, reessai = null, tours = 0;\n${/^const relit = .*$/m.exec(s)[0]}\nreturn relit;`)();
  assert.deepEqual(delais, [2000, 60000]);
});
