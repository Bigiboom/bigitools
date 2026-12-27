// Défauts trouvés à la seizième relecture (coupures, écritures, identité en direct, messages privés) . Les essais échouent sur le code d'avant (199fa11), sauf trois des quatre
// « addons : … coupé à chaque étape » (retrait sur un autre disque, remplacement) : ils y passaient déjà et gardent ce comportement. Personnages inventés.
import test, { after } from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { TMP, cleanup } from "./env.mjs"; after(cleanup);
const W = process.env.BIGITOOLS_WOW_DIR = path.join(TMP, "wow16"), SAUVE = process.env.BIGITOOLS_BACKUPS = path.join(TMP, "sauve16"), AD = path.join(W, "Interface", "AddOns"); fs.mkdirSync(AD, { recursive: true });
const lit = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8"), ecrit = (f, t) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); }, src = (m) => new URL(`../src/${m}.js`, import.meta.url).href;
const A = await import(src("addons")), F = await import(src("files"));
const ING = await import(src("ingest")), LG = await import(src("logs")), K = await import(src("knowledge")), { P } = K.dbs();

// tout est chargé avant le premier essai : une attente entre deux essais fermerait la base
// ------------------------------------------------------------------ interface : vrai app.js, écran factice
const { ecran, dors } = await import("./fixtures/faux-ecran.mjs"), { liveHash } = await import("../../app/renderer/livecodec.js");
const UN = "Kiara-Un", DEUX = "Lioren-Deux", appels = [], envois = [], perso = (k) => ({ key: k, name: k.split("-")[0], realm: k.split("-")[1], class: "Mage", classFile: "MAGE", level: k === UN ? 20 : 12, updated: "2026-12-24T00:00:00Z" });
let fichiers = [], bugPanne = false, vueSacs = null; const rapports = [];
const E = await ecran({ ls: { "bt.invView": "grille" },
  moteur: async (m, a) => {
    appels.push([m, a]);
    switch (m) {
      case "characters": return [perso(UN), perso(DEUX)]; case "character": return perso(a.key);
      case "rawCharacter": return { ...perso(a.key), race: "Orc", xp: { cur: 1, max: 2 }, money: 1, position: { mapID: 50, x: 10, y: 10 }, bags: vueSacs?.bags, mail: [{ sender: "Zorvane", items: [] }] };
      case "status": return { files: fichiers, markets: [], game: { quests: 1, spells: 1, schema: 7, expected: 7 } };
      case "liveOverlay": return { changed: false }; case "screenFacts": return { text: `faits de ${a.key}` }; case "zoneName": return "Île";
      case "goalStatus": return { label: `objectif de ${a.key}` }; case "brief": return `dossier de ${a.key}`;
      case "contacts": case "bugNoms": if (bugPanne) throw new Error("moteur arrêté"); return m === "contacts" ? { contacts: [{ contact: "Ysolde Parti" }] } : { noms: ["Ysolde Parti", "Bromir"], entiers: ["Les Ours"] };
      case "bugContext": return { quests: [], events: ["12:00 parle à Ysolde"] };
      case "inventoryView": return { rows: vueSacs?.rows || [], totals: { ah: 0, vendor: 0, sellHv: 0, sellPnj: 0 }, space: { bags: { size: 0, used: 0, free: 0 }, bank: null }, recorded: {} };
      case "mapZones": return [{ id: 50, name: "Île", type: 3, cont: 1, rect: [1, 1, 2, 2] }]; case "mapWorld": return { period: 100, height: 60, conts: { 1: { ox: 0, oy: 0, k: 1 } } };
      case "guideSuggest": return { best: null, list: [] }; case "guideState": return { none: true, text: "Aucun guide" }; case "caves": case "mapCats": case "guideList": case "dungeonMaps": case "sessions": case "dungeonList": return [];
      default: return null;
    }
  },
  conv: { load: async () => ({}), save: async () => true }, chat: { send: async (p) => { envois.push(p); return { ok: true }; }, stop: async () => 0 } });
after(() => { setTimeout(() => process.exit(process.exitCode || 0), 300); assert.deepEqual(E.erreurs, []); });

// ------------------------------------------------------------------ addons : coupures à répétition
// Coupure simulée : au n-ième changement du disque, plus aucune écriture ne passe (même celles des « catch »). Une suppression peut s'arrêter à moitié.
const VRAI = { ...fs }, MUETS = ["renameSync", "rmSync", "copyFileSync", "writeFileSync", "mkdirSync", "openSync"];
function avec({ coupe = 0, tenu = null, autreDisque = false }, f) {
  let n = 0, mort = false; const stop = () => { mort = true; throw Object.assign(new Error("coupure"), { code: "COUPURE" }); }, erreur = (code) => { throw Object.assign(new Error(code), { code }); };
  for (const m of MUETS) fs[m] = (a, ...r) => {
    if (mort) stop(); if (m === "openSync" || m === "mkdirSync") return VRAI[m](a, ...r);
    const la = VRAI.existsSync(a); if (la && ++n === coupe) stop();
    if (tenu && m !== "writeFileSync" && path.resolve(String(a)) === tenu && la) erreur("EBUSY");
    if (m === "renameSync" && autreDisque && String(a).startsWith(SAUVE) !== String(r[0]).startsWith(SAUVE)) erreur("EXDEV");
    if (m === "rmSync" && la && VRAI.statSync(a).isDirectory() && ++n === coupe) { for (const x of VRAI.readdirSync(a).slice(0, 1)) VRAI.rmSync(path.join(a, x), { recursive: true }); stop(); }
    const x = VRAI[m](a, ...r); if (la && ++n === coupe) stop(); return x;
  };
  const attente = Atomics.wait; Atomics.wait = () => "timed-out"; // les nouveaux essais de renommage, sans les pauses
  try { f(); return { mort, n }; } catch (e) { return { mort, n, e }; } finally { Atomics.wait = attente; for (const m of MUETS) fs[m] = VRAI[m]; }
}
const NOMS = ["Aa", "Aa_B", "Aa_C"], entier = (d, v) => ["A.lua", "B.lua", "Z.lua"].every((f) => { try { return fs.readFileSync(path.join(d, f), "utf8") === v; } catch { return false; } });
const pose = (d, n, v) => { ecrit(path.join(d, n, `${n}.toc`), `## Interface: 16001\n## Title: ${n}\n## Version: ${v}\n## X-Curse-Project-ID: 1016\n`); for (const f of ["A", "B", "Z"]) ecrit(path.join(d, n, `${f}.lua`), v); };
const copies = (n) => [path.join(AD, n), ...(fs.existsSync(SAUVE) ? fs.readdirSync(SAUVE).flatMap((j) => fs.readdirSync(path.join(SAUVE, j)).filter((x) => x === n || x.startsWith(`${n}-`)).map((x) => path.join(SAUVE, j, x))) : [])];
const remetAZero = () => { for (const d of [AD, SAUVE]) fs.rmSync(d, { recursive: true, force: true }); for (const f of fs.readdirSync(TMP).filter((x) => /^addons-echange/.test(x))) fs.rmSync(path.join(TMP, f)); for (const n of NOMS) pose(AD, n, "1.0"); };
const ACTIONS = { retrait: () => A.uninstall("cf-1016"), remplacement: () => { const s = path.join(SAUVE, "WoW-addons-backup-2026-01-01", "Aa"); pose(path.dirname(s), "Aa", "0.9"); A.restoreBackup(s); } };
for (const [nom, action] of Object.entries(ACTIONS)) for (const autreDisque of [false, true]) test(`addons : ${nom} coupé à chaque étape${autreDisque ? ", autre disque" : ""}, puis reprise coupée encore et encore : rien n'est perdu`, () => {
  remetAZero(); const total = avec({ autreDisque }, action); assert.equal(total.e, undefined); assert.ok(total.n > 8, String(total.n)); let coupees = 0;
  for (const tenu of [null, path.join(AD, "Aa"), path.join(AD, "Aa_B")]) for (let k = 1; k <= total.n; k++) {
    remetAZero(); const r = avec({ coupe: k, autreDisque }, action); if (!r.mort) continue;
    const ici = `coupure ${k}, tenu ${tenu && path.basename(tenu)}`, sauf = (q) => { for (const n of NOMS) assert.ok(copies(n).some((d) => entier(d, "1.0")), `${n} perdu, ${ici}, ${q}`); }; sauf("départ");
    if (tenu) for (let t = 0; t < 3; t++) { avec({ tenu, autreDisque }, () => A.repareEchange()); sauf(`dossier tenu, essai ${t}`); }
    for (let j = 1; ; j++) { const p = avec({ coupe: j, autreDisque }, () => A.repareEchange()); sauf(`reprise ${j}`); if (!p.mort) { assert.equal(p.e, undefined, `${ici} : ${p.e?.message}`); break; } coupees++; assert.ok(j < 200); }
    const la = NOMS.map((n) => entier(path.join(AD, n), "1.0")), fait = nom === "retrait" ? NOMS.every((n) => !fs.existsSync(path.join(AD, n))) : entier(path.join(AD, "Aa"), "0.9") && la[1] && la[2];
    assert.ok(fait || la.every(Boolean), `mélange, ${ici} : ${la}`); assert.ok(!fs.readdirSync(TMP).some((x) => /^addons-echange.*\.json$/.test(x)));
  }
  assert.ok(coupees > 20, `${coupees} reprises coupées`);
});
test("addons : retour en arrière impossible sur le moment (dossier tenu) : le journal reste, la reprise suivante remet tout", () => {
  remetAZero(); const ren = fs.renameSync; // Aa_C tenu : le retrait échoue ; puis Aa ne peut pas revenir
  fs.renameSync = (a, b) => { if (/Aa_C$/.test(a) || (String(a).startsWith(SAUVE) && /AddOns[\\/]Aa$/.test(b))) throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); return ren(a, b); };
  const cp = fs.copyFileSync; fs.copyFileSync = (a, b) => { if (/Aa_C|\.Aa\.reprise|AddOns[\\/]Aa[\\/]/.test(a + b)) throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); return cp(a, b); };
  try { assert.throws(() => A.uninstall("cf-1016"), /non remis en place/); } finally { fs.renameSync = ren; fs.copyFileSync = cp; }
  assert.ok(entier(path.join(AD, "Aa_B"), "1.0")); assert.ok(!entier(path.join(AD, "Aa"), "1.0")); assert.deepEqual(A.repareEchange(), ["Aa"]); assert.ok(NOMS.every((n) => entier(path.join(AD, n), "1.0")));
});

// ------------------------------------------------------------------ écritures et téléchargements
const enfant = (code, env = {}, ...a) => spawnSync(process.execPath, ["--no-warnings", "--input-type=module", "-e", code, ...a], { env: { ...process.env, ...env }, encoding: "utf8" });
const fonction = (s, nom) => { const i = s.indexOf(`function ${nom}(`), d = s.slice(Math.max(0, i - 6), i) === "async " ? i - 6 : i; assert.ok(i >= 0, nom); return s.slice(d, s.indexOf("\n}", i) + 2).replace(/\r/g, ""); }, APP = lit("app/renderer/app.js"), MAIN = lit("app/main.js");
const joue = (portee, code) => new Function(...Object.keys(portee), code)(...Object.values(portee));
test("écriture : renommage toujours refusé puis disque plein, l'original n'est jamais touché et l'échec est rendu", () => {
  const f = path.join(TMP, "ecrit16.json"), appMain = joue({ fs, process }, `${fonction(MAIN, "saveFile")}\nreturn saveFile;`);
  for (const save of [F.saveFile, appMain]) {
    save(f, "original"); const o = { renameSync: fs.renameSync, writeFileSync: fs.writeFileSync };
    fs.renameSync = () => { throw Object.assign(new Error("EPERM"), { code: "EPERM" }); }; fs.writeFileSync = (g, d) => { if (g !== f) return o.writeFileSync(g, d); o.writeFileSync(g, "or"); throw Object.assign(new Error("ENOSPC"), { code: "ENOSPC" }); };
    try { assert.throws(() => save(f, "nouveau contenu"), /EPERM/); } finally { Object.assign(fs, o); }
    assert.equal(fs.readFileSync(f, "utf8"), "original"); assert.deepEqual(fs.readdirSync(TMP).filter((x) => /^ecrit16.*tmp$/.test(x)), []);
    let refus = 3; fs.renameSync = (...x) => { if (refus-- > 0) throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); return o.renameSync(...x); }; // tenu un instant seulement
    try { save(f, "suivant"); } finally { Object.assign(fs, o); } assert.equal(fs.readFileSync(f, "utf8"), "suivant");
  }
  // aucune autre écriture directe par-dessus un fichier gardé
  for (const [m, motif] of [["bigiui", /fs\.copyFileSync/], ["guides", /fs\.writeFileSync/], ["travel", /fs\.writeFileSync/], ["pathing", /fs\.writeFileSync/], ["dungeon-journal", /fs\.writeFileSync/]]) assert.doesNotMatch(lit(`engine/src/${m}.js`), motif, m);
  assert.match(MAIN, /const backup = [^\n]*saveFile\(f \+ "\.bak"/);
});
test("données du jeu : téléchargement ou bascule coupés, jamais un mélange de deux versions", () => {
  const d = path.join(TMP, "sources16"), env = { BIGITOOLS_DATA: d }, raw = path.join(d, "raw");
  const code = `import fs from "node:fs"; const [v, quoi, n] = process.argv.slice(1); let k = 0; const coupe = (q) => { if (quoi === q && ++k === Number(n)) process.exit(42); };
    globalThis.fetch = async (u) => { coupe("reseau"); if (quoi === "panne" && ++k >= Number(n)) return new Response("<html>", { status: 503 }); return new Response("ID,V\\n1," + v + "\\n"); };
    const ren = fs.renameSync; fs.renameSync = (a, b) => { const bascule = !/\\.tmp$/.test(a); if (bascule) coupe("bascule"); return ren(a, b); };
    const G = await import(${JSON.stringify(src("gamedata"))}); if (quoi === "reprise") G.termineSources?.(); else await G.downloadSources(null); console.log(G.sourcesCompletes());`;
  const versions = () => [...new Set(["questie", "wago"].flatMap((s) => fs.readdirSync(path.join(raw, s)).map((f) => fs.readFileSync(path.join(raw, s, f), "utf8").trim().slice(-1))))].join("");
  assert.equal(enfant(code, env, "1", "").stdout.trim(), "true"); assert.equal(versions(), "1"); const garde = path.join(raw, "wago", "Autre.csv"); ecrit(garde, "ID,V\n1,1\n");
  assert.equal(enfant(code, env, "2", "reseau", "20").status, 42); assert.equal(versions(), "1", "arrêt pendant le téléchargement");
  assert.equal(enfant(code, env, "2", "panne", "30").status, 1); assert.equal(versions(), "1", "serveur en panne"); assert.ok(!fs.existsSync(path.join(raw, ".nouveau")));
  assert.equal(enfant(code, env, "2", "bascule", "12").status, 42, "arrêt pendant la bascule"); assert.equal(enfant(code, env, "2", "bascule", "7").status, 42); fs.rmSync(garde);
  assert.equal(enfant(code, env, "2", "reprise").stdout.trim(), "true"); assert.equal(versions(), "2", "bascule terminée au lancement suivant"); assert.ok(!fs.existsSync(path.join(raw, ".nouveau")));
  assert.match(lit("engine/src/service.js"), /termineSources\(\);[^\n]*\n[^\n]*\nUP\.swapPendingGameDB/); assert.match(lit("engine/src/gamedata.js").replace(/\r/g, ""), /function buildGameDB\([^\n]*\n  termineSources\(\);/);
});
test("paquet de données : remplacement coupé entre les deux renommages, la copie d'avant revient", () => {
  const d = path.join(TMP, "paquets16"); ecrit(path.join(d, "packs", "questiedb.ancien", "QuestieDB_Forever.toc"), "## Version: 1\n");
  const r = enfant(`const P = await import(${JSON.stringify(src("packs"))}); await P.refreshPack("questiedb"); console.log(P.packDir("questiedb"));`, { BIGITOOLS_DATA: d, BIGITOOLS_OFFLINE: "1" });
  assert.equal(r.stdout.trim(), path.join(d, "packs", "questiedb"), r.stderr);
});

// ------------------------------------------------------------------ relevés et messages privés
const compte = (n, f, t) => ecrit(path.join(W, "WTF/Account", n, "SavedVariables", f), t), T0 = 1790000000;
const releve = (n, cle, plus = "") => compte(n, "BigiTools.lua", `BigiToolsDB = { ["chars"] = { ["${cle}"] = { ["name"] = "${cle.split("-")[0]}", ["realm"] = "${cle.split("-")[1]}", ["class"] = "Mage", ["classFile"] = "MAGE", ["level"] = 20, ["updated"] = ${T0}${plus} } } }\n`);
const wim = (royaume, qui, ...l) => compte("1", "WIM.lua", `WIM3_History = { ["${royaume}"] = { ["${qui}"] = { ["Voisin"] = { ${l.map(([t, m]) => `{ ["type"] = 1, ["time"] = ${t}, ["msg"] = "${m}", ["inbound"] = true, ["from"] = "Voisin" }`).join(", ")} } } } }`);
const PLEIN = `CREATE TRIGGER plein BEFORE INSERT ON character WHEN NEW.key LIKE 'Bloc%' BEGIN SELECT RAISE(FAIL, 'database or disk is full'); END`;
test("import : l'échec d'un compte n'est pas caché par la réussite d'un autre, et sa date reste celle du dernier import réussi", () => {
  const f = path.join(W, "WTF/Account/1/SavedVariables/BigiTools.lua"); releve("1", "Bloc-Un"); releve("2", "Libre-Un"); P.exec(PLEIN);
  let r = ING.ingestAll({ db: P, log: null })["BigiTools.lua"]; assert.match(r.error, /disk is full/); assert.equal(r.lus, 1); assert.deepEqual(r.echecs.map((e) => e.file), [f]); assert.equal(ING.etatImport(P, f), null);
  P.exec("DROP TRIGGER plein"); r = ING.ingestAll({ db: P, log: null })["BigiTools.lua"]; assert.equal(r.error, undefined); assert.equal(r.lus, 1); assert.ok(ING.etatImport(P, f).mtime);
});
test("moteur : disque plein pendant l'import, aucun « updated » pour ce relevé, l'échec est annoncé et daté", { timeout: 60000 }, async () => {
  const { spawn } = await import("node:child_process"), jeu = path.join(TMP, "jeu16"), data = path.join(TMP, "data16"), sv = path.join(jeu, "WTF/Account/1/SavedVariables/BigiTools.lua"); fs.mkdirSync(data); fs.mkdirSync(path.join(jeu, "Interface/AddOns"), { recursive: true });
  ecrit(sv, fs.readFileSync(path.join(W, "WTF/Account/1/SavedVariables/BigiTools.lua"), "utf8")); const env = { BIGITOOLS_DATA: data, BIGITOOLS_WOW_DIR: jeu, BIGITOOLS_OFFLINE: "1", BIGITOOLS_SUIVI: "300" };
  assert.equal(enfant(`const D = await import(${JSON.stringify(src("db"))}); const d = D.openPlayerDB(); d.exec(${JSON.stringify(PLEIN)}); d.close();`, env).status, 0);
  const p = spawn(process.execPath, ["--no-warnings", new URL("../src/service.js", import.meta.url).pathname.slice(1)], { env: { ...process.env, ...env } }); let recu = "";
  const attend = async (re) => { for (let i = 0; i < 300; i++) { const m = re.exec(recu); if (m) return m; await new Promise((r) => setTimeout(r, 100)); } assert.fail(`rien reçu pour ${re} : ${recu.slice(-600)}`); };
  try {
    p.stdout.on("data", (d) => { recu += d; }); await attend(/"event":"ready"/); p.stdin.write('{"id":7,"method":"status","params":{}}\n');
    const l = JSON.parse((await attend(/^\{"id":7.*$/m))[0]).result?.files.find((x) => x.file === "BigiTools.lua"); assert.match(l.echec, /disk is full/); assert.equal(l.lu, null);
    assert.match(recu, /"event":"importRate"/); assert.doesNotMatch(recu, /"event":"updated","data":\{"BigiTools\.lua"/);
  } finally { p.kill(); }
});
const chez = (m) => P.prepare("SELECT char_key k FROM whisper WHERE msg = ?").all(m).map((r) => r.k), oublie = () => { P.exec("DELETE FROM whisper; DELETE FROM character; DELETE FROM char_event; DELETE FROM section_history; DELETE FROM ingest_state"); fs.rmSync(path.join(W, "WTF"), { recursive: true, force: true }); };
const relit = () => { ING.ingestAll({ db: P, log: null, force: true }); LG.attributeAll(); };
test("messages privés : ancien personnage sans serveur connu, le message d'un homonyme d'un autre royaume attend", () => {
  oublie(); releve("1", "Kiara-Deux"); wim("Un", "Kiara", [T0, "pour Un"]); P.prepare("INSERT INTO char_event (char_key, t, kind, data) VALUES ('Kiara-Deux', ?, 'x', '{}')").run(T0); // connecté à la même heure : pas une preuve non plus
  relit(); assert.deepEqual(chez("pour Un"), [null]);
  releve("1", "Kiara-Deux", `, ["serveur"] = "Un"`); relit(); assert.deepEqual(chez("pour Un"), ["Kiara-Deux"], "serveur enfin connu");
  releve("1", "Kiara-Deux", `, ["serveur"] = "Trois"`); relit(); assert.deepEqual(chez("pour Un"), [null], "autre serveur");
  releve("1", "Kiara-Deux"); fs.mkdirSync(path.join(W, "WTF/Account/1/93/Kiara-Deux"), { recursive: true }); relit(); assert.deepEqual(chez("pour Un"), ["Kiara-Deux"], "seule Kiara du jeu");
});
test("messages privés : journal du jeu lu avant WIM, le même message n'est montré qu'une fois", () => {
  oublie(); const j = P.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg) VALUES ('journal', '', ?, ?, 1, ?, ?)"), n = (m) => P.prepare("SELECT count(*) n FROM whisper WHERE msg = ?").get(m).n;
  j.run("Voisin-Un", T0 + 1, "Voisin-Un", "salut"); j.run("Voisin", T0 + 2, "Voisin", "salut"); j.run("Autre", T0, "Autre", "salut"); j.run("Voisin", T0 + 60, "Voisin", "salut");
  wim("Un", "Kiara", [T0, "salut"]); ING.ingestAll({ db: P, log: null }); assert.equal(n("salut"), 4, "un pour un : WIM remplace une ligne, les autres messages restent"); relit(); assert.equal(n("salut"), 4, "relu : rien de plus retiré");
  // doublon laissé par une version précédente : retiré à la première lecture
  oublie(); P.prepare("INSERT INTO whisper (realm, character, contact, t, inbound, sender, msg) VALUES ('Un', 'Kiara', 'Voisin', ?, 1, 'Voisin', 'encore')").run(T0); j.run("Voisin", T0 + 1, "Voisin", "encore"); wim("Un", "Kiara", [T0, "encore"]); ING.ingestAll({ db: P, log: null }); assert.equal(n("encore"), 1);
});
test("direct : quête répétable rendue puis reprise dans le même lot, elle reste au journal", async () => {
  const { liveOverlay } = await import(src("liveoverlay")), pose = (d) => P.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, level, updated, data) VALUES ('Kiara-Un','Kiara','Un','Mage',20,1,?)").run(JSON.stringify({ classFile: "MAGE", level: 20, quests: [{ id: 77, title: "Q", complete: true, objectives: [] }], ...d })), etat = () => JSON.parse(P.prepare("SELECT data FROM character WHERE key = 'Kiara-Un'").get().data);
  const lot = { key: "Kiara-Un", level: 20, classFile: "MAGE", identite: true, turned: [77], removed: [], questsAll: false };
  pose({}); liveOverlay({ ...lot, quests: [{ id: 77, done: 0, obj: [[0, 5]] }] }); assert.deepEqual([etat().quests.map((q) => [q.id, q.complete]), etat().completedQuests], [[[77, false]], []]);
  pose({}); liveOverlay({ ...lot, quests: [{ id: 77, done: 1, obj: [[5, 5]] }] }); assert.deepEqual(etat().completedQuests, [77], "journal relevé juste avant qu'elle en sorte : rendue");
  pose({ quests: [], completedQuests: [77] }); liveOverlay({ ...lot, turned: [], quests: [{ id: 77, done: 1, obj: [[5, 5]] }] }); assert.deepEqual(etat().completedQuests, [], "reprise avec les objets déjà en sac : à rendre");
  pose({}); liveOverlay({ ...lot, quests: [] }); assert.deepEqual(etat().quests, [], "rendue seulement");
});
test("objet lié : fiche d'un objet dont tous les exemplaires sont liés, jamais « Vendre à l'HV »", async () => {
  const INV = await import(src("inventory")), id = K.dbs().G.prepare("SELECT id FROM item WHERE class = 4 AND quality = 2 AND sell_price > 0 LIMIT 1").get().id, sac = (...l) => ({ 0: { size: 16, items: l.map((b, i) => ({ id, count: 1, slot: i + 1, ...(b && { bound: true }) })) } }), fiche = (bags) => { P.prepare("INSERT OR REPLACE INTO character (key, name, realm, class, level, updated, data) VALUES ('Kiara-Un','Kiara','Un','Mage',20,1,?)").run(JSON.stringify({ level: 20, class: "Mage", quests: [], bags })); INV.invalidateHoldings(); return INV.itemMarket(id, "Kiara-Un"); };
  assert.equal(fiche(sac(true, true)).verdict, "pnj"); assert.equal(fiche(sac(true, true)).lie, true); assert.equal(fiche(sac(true, false)).lie, undefined);
});


// ------------------------------------------------------------------ direct, questions et rapports, vus de l'interface
let seq = 0;
const image = (page, plus = {}, o = {}) => { E.joue("globalThis").__st = { version: 4, page, mapID: 50, x: 100, y: 200, facing: 63, level: 20, classID: 8, hp: 90, mp: 80, quest: 0, seq: seq++ % 256, ...o, ...plus }; E.joue("liveApply(__st)"); };
const annonce = (k, o) => image(8, { pageVals: { who: liveHash(k), plan: 0 } }, o), sac = (item, o) => image(5, { records: [{ type: 1, bag: 0, slot: 1, item, count: 1 }] }, o), choisit = async (k) => { E.joue(`state.key=${JSON.stringify(k)}`); await E.joue("loadChar()"); await dors(100); };
const ecritures = () => appels.filter(([m]) => m === "liveOverlay").map(([, a]) => [a.key, a.bags?.[0]?.slots?.[1]?.[0]]), coupure = (ms) => E.joue(`LIVE.at = Date.now() - ${ms}`);
test("direct : nouveau personnage de même classe et de même niveau, rien n'est écrit avant son annonce ; le personnage connu, lui, est suivi", async () => {
  await choisit(UN); appels.length = 0; const seul = "state.chars = state.chars.filter((c) => c.key === 'Kiara-Un')"; E.joue(seul);
  sac(111); await dors(2400); sac(112); await dors(2300); assert.deepEqual(ecritures(), [], "pas encore annoncé"); assert.equal(E.joue("livePos()"), null, "ni affiché chez l'autre");
  annonce("Nouvelle-Trois"); sac(113); await dors(2300); assert.deepEqual(ecritures(), [], "annoncé, inconnu de l'app");
  coupure(20000); annonce(UN); sac(222); await dors(2300); assert.deepEqual(ecritures(), [[UN, 222]], "seul personnage connu, annoncé");
  coupure(200); sac(223); await dors(2300); assert.deepEqual(ecritures().at(-1), [UN, 223], "suite normale, sans attendre une autre annonce");
  // changement rapide : signal coupé trois secondes seulement, même classe
  coupure(3000); const n = ecritures().length; sac(333); await dors(2300); assert.equal(ecritures().length, n, "identité à confirmer"); annonce("Nouvelle-Trois"); await dors(2300); assert.equal(ecritures().length, n, "ce sac n'était pas le sien");
  coupure(3000); annonce(UN); sac(224); await dors(2300); assert.deepEqual(ecritures().at(-1), [UN, 224]);
  await E.joue("loadChars()"); await dors(100);
});
const question = (texte, id) => { const o = [...Buffer.from(texte)], total = Math.ceil(o.length / 9); for (let p = 0; p < total; p++) image(4, { pageVals: { mId: id, mTotal: total, mPart: p, ...Object.fromEntries(Array.from({ length: 9 }, (_, k) => [`b${k}`, o[p * 9 + k] || 0])) } }, { level: 12 }); };
const repond = async () => { E.dit("chat.onDone", { result: "ok", durationMs: 10 }); E.dit("chat.onExit", { code: 0 }); await dors(100); };
test("question en jeu : le dossier et la position sont ceux du personnage qui la pose, pas de celui affiché", async () => {
  coupure(20000); annonce(DEUX, { level: 12 }); await dors(200); await choisit(UN); assert.equal(E.joue("state.key"), UN); appels.length = envois.length = 0;
  question("Où est la banque ?", 5); await dors(900); assert.equal(envois.length, 1); const p = envois[0]; assert.equal(p.charKey, DEUX); assert.match(p.prompt, /dossier de Lioren-Deux/); assert.match(p.context, /Lioren-Deux \(.*niveau 12/); assert.match(p.context, /EN DIRECT/); assert.match(p.context, /objectif de Lioren-Deux/);
  assert.doesNotMatch(p.prompt + p.context, /Kiara/); assert.deepEqual(appels.filter(([m]) => m === "screenFacts").map(([, a]) => a.key), [DEUX]); await repond();
  // capture du jeu : même règle
  E.dit("G.onScreen", { name: "x.jpg", at: Date.now(), facts: { mapID: 50, x: 1, y: 1, level: 12 } }); await dors(900); assert.equal(envois.at(-1).charKey, DEUX); assert.doesNotMatch(envois.at(-1).prompt, /Niveau en direct/); await repond();
  // personnage pas encore enregistré : aucun dossier d'un autre
  annonce("Nouvelle-Trois", { level: 12 }); question("Et la forge ?", 6); await dors(900); const q = envois.at(-1); assert.match(q.question, /forge/); assert.equal(q.charKey, null); assert.match(q.context, /pas encore enregistré/); assert.doesNotMatch(q.prompt + q.context, /Kiara|Lioren|dossier de/); await repond();
  await E.joue(`sendPrompt("Question tapée dans l'app")`); await dors(200); assert.equal(envois.at(-1).charKey, UN); await repond(); E.joue("LIVE.state = null");
});
test("barre d'état : import en échec dit, avec la date du dernier relevé lu ; hors ligne, jamais « à jour ✓ »", async () => {
  const h = (n) => new Date(Date.now() - n * 3600e3).toISOString(), ligne = (k) => E.joue(`verRows().find((r) => r.key === "${k}")`), pastille = () => { E.joue("verPaint()"); return E.el("#st-ver").textContent; };
  fichiers = [{ file: "BigiTools.lua", modified: h(0), lu: h(50), echec: "database or disk is full" }, { file: "BigiTools.lua", modified: h(72), lu: h(72) }]; await E.joue("refreshStatus()"); await dors(50);
  assert.match(E.el("#st-data").innerHTML, /warn.*import en échec/); assert.match(E.el("#st-data").title, /Disque plein/); assert.equal(ligne("sv").ok, false); assert.match(ligne("sv").text, /import en échec.*Disque plein/); assert.doesNotMatch(ligne("sv").text, /à l'instant/); assert.match(pastille(), /à voir/);
  fichiers = [{ file: "BigiTools.lua", modified: h(1), lu: h(1) }]; E.dit("G.onService", { event: "importRate", data: [] }); await dors(100); assert.equal(ligne("sv").ok, true); assert.doesNotMatch(E.el("#st-data").innerHTML, /échec|warn/);
  E.joue(`VER.setup = VER.bigiui = null; VER.appv = { version: "1.0.9", installed: true }; VER.app = { state: "error", error: "réseau injoignable" }`); assert.equal(pastille(), "État : mise à jour non vérifiée"); assert.match(ligne("app").text, /non vérifiée/);
  E.joue(`VER.app = { state: "uptodate" }`); assert.equal(pastille(), "État : à jour ✓");
});
test("sacs en grille : même objet lié et non lié, chacun son conseil", async () => {
  vueSacs = { bags: { 0: { size: 2, items: [{ id: 900, slot: 1, count: 1, bound: true }, { id: 900, slot: 2, count: 1, bound: false }] } }, rows: [{ id: 900, lie: true, count: 1, verdict: "pnj", why: "", others: [] }, { id: 900, lie: false, count: 1, verdict: "hv", why: "", others: [] }] };
  await choisit(UN); const b = E.el("#inv-body"); let cases = []; b.querySelectorAll = (q) => { if (q !== ".bag .slot[data-tt]") return []; cases = [...b.innerHTML.matchAll(/class="slot [^"]*" data-tt="([^"]+)"( data-lie="1")?/g)].map((m) => ({ dataset: { tt: m[1], ...(m[2] && { lie: "1" }) }, c: [], classList: { add(...x) { cases[this.i].c.push(...x); } } })); cases.forEach((x, i) => { x.classList.i = i; }); return cases; };
  E.joue(`invTab = "bags"; invView = "grille"`); await E.joue("renderInventory()"); await dors(50); assert.deepEqual(cases.map((x) => x.c), [["vm", "v-pnj"], ["vm", "v-hv"]]); vueSacs = null; b.querySelectorAll = () => [];
});
test("progression du groupe : membre sans réponse « inconnu », jamais « pas prise »", () => {
  E.joue(`LIVE.party = [new Map(), new Map([[5, { st: 0, obj: [] }]]), new Map([[7, { st: 0, obj: [] }]])]; LIVE.partyAt = Date.now(); LIVE.groupNames = { 0: "Alba", 1: "Boris", 2: "Cyra" }; LIVE.pages = { 6: { gN: 3, at: Date.now() } }`);
  const t = E.joue("qgParty({ quest: 7, act: 'accept' })"); assert.match(t, /Alba : inconnu/); assert.match(t, /Boris : pas prise/); assert.match(t, /Cyra : prise/); E.joue("LIVE.party = []; LIVE.pages = {}; LIVE.groupNames = {}");
});
test("rapport de bug : moteur en panne, pseudos locaux masqués tout de suite et envoi refusé tant que la liste manque", async () => {
  await choisit(UN); const envoye = [], copie = []; Object.assign(globalThis, { __envoye: envoye, __copie: copie }); bugPanne = true; const bt = E.el("#bug-txt"); bt.value = "Kiara et Zorvane bloqués";
  E.joue("bugMask = nameMask([]); if (typeof bugConnus !== 'undefined') bugConnus = null"); const G = globalThis.bigitools; G.bug = { info: async () => ({ version: "1" }), capture: async () => ({ ok: false }), send: async (r) => { envoye.push(r); return { ok: true }; }, copy: async (t) => { copie.push(t); } };
  E.el("#bug-send").joue("click"); await dors(150); E.el("#bug-copy").joue("click"); await dors(150); assert.deepEqual([envoye, copie], [[], []]); assert.equal(bt.value, "Kiara et Zorvane bloqués", "le texte reste"); assert.doesNotMatch(await E.joue(`bugReport("Kiara et Zorvane")`), /Kiara|Zorvane/);
  bugPanne = false; E.el("#bug-send").joue("click"); await dors(150); assert.equal(envoye.length, 1); assert.doesNotMatch(JSON.stringify(envoye), /Kiara|Zorvane|Ysolde/);
  bugPanne = true; bt.value = "Bromir des Les Ours bloqué"; E.el("#bug-copy").joue("click"); await dors(150); assert.equal(copie.length, 1, "liste déjà connue : une panne ensuite n'empêche pas le rapport"); assert.doesNotMatch(copie[0], /Bromir|Les Ours/); bugPanne = false;
});
test("rapport de bug : contacts, expéditeurs et guildes de tous les personnages du compte", () => {
  P.exec("DELETE FROM character"); P.prepare("INSERT INTO character (key, name, realm, class, level, updated, data) VALUES ('Mira-Un','Mira','Un','Mage',5,1,?)").run(JSON.stringify({ mail: [{ sender: "Torvald" }], guild: { name: "Les Ours" } }));
  const s = lit("engine/src/service.js").replace(/\r/g, ""), i = s.indexOf("  bugNoms: () => {"), r = joue({ K, AMI_BNET: ING.AMI_BNET }, `return ({ ${s.slice(i, s.indexOf("\n  },", i) + 4)} }).bugNoms();`); assert.ok(r.noms.includes("Torvald") && r.noms.includes("Mira-Un")); assert.ok(r.entiers.includes("Les Ours"));
});
